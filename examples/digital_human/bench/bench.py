#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""数字人 benchmark · 第一层：自动记分卡

用法：python3 bench.py <版本目录> [--json out.json]
版本目录需含：
  scene.js                 （含 const FRAMES = [...]; const BLINKS = [...];）
  cues.json                （make_scene.py 导出：[[t0,t1,state],...]）
  audio/voice.wav、audio/timeline.json
  assets/meta.json + 贴片 png
所有阈值读同目录 criteria.json；未过阈值的标 FAIL，只作记录。
版本目录的音频可以放在 audio/ 或 work/audio/（示例根目录构建产物在 work/audio/）。"""
import json, os, re, sys, wave
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24
OPEN = {"closed": 0, "smile": 0.05, "micro": 0.15, "flat": 0.28, "round_small": 0.32,
        "half": 0.35, "round": 0.5, "smile_open": 0.55, "mid": 0.62, "wide": 1.0}
NOISE = {"closed", "smile"}          # 不算口型目标的状态


def load_scene(js):
    fr = json.loads(re.search(r"const FRAMES = (\[.*?\]);", js, re.S).group(1))
    m = re.search(r"const BLINKS = \[(.*?)\];", js)
    blinks = [float(x) for x in m.group(1).split(",") if x.strip()] if m else []
    return fr, blinks


def read_wav(path):
    w = wave.open(path)
    sr, n, ch = w.getframerate(), w.getnframes(), w.getnchannels()
    x = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    if ch == 2:
        x = x[::2]
    return x, sr


def rms_env(x, sr, n_frames):
    hop = sr / FPS
    out = []
    for i in range(n_frames):
        a, b = int(i * hop), min(len(x), int((i + 1) * hop))
        out.append(float(np.sqrt(np.mean(x[a:b] ** 2))) if b > a else 0.0)
    return np.array(out)


def corr(a, b):
    if a.std() < 1e-9 or b.std() < 1e-9:
        return 0.0
    return float(((a - a.mean()) / a.std() * (b - b.mean()) / b.std()).mean())


def audio_path(d, name):
    for sub in ("audio", os.path.join("work", "audio")):
        p = os.path.join(d, sub, name)
        if os.path.exists(p):
            return p
    return os.path.join(d, "audio", name)


def measure(d):
    js = open(os.path.join(d, "scene.js"), encoding="utf-8").read()
    FR, BLINKS = load_scene(js)
    tl = json.load(open(audio_path(d, "timeline.json"), encoding="utf-8"))
    meta_path = os.path.join(d, "assets", "meta.json")
    if not os.path.exists(meta_path):
        meta_path = os.path.join(d, "..", "..", "..", "assets", "meta.json")
    meta = json.load(open(meta_path, encoding="utf-8"))
    x, sr = read_wav(audio_path(d, "voice.wav"))
    rms = rms_env(x, sr, len(FR))
    cpath = os.path.join(d, "cues.json")
    cues = json.load(open(cpath, encoding="utf-8")) if os.path.exists(cpath) else None
    NF = len(FR)
    dur = float(tl["total"])
    w = [{k: v for k, v in f} for f in FR]

    # 1) 过渡覆盖
    trans = [max(f.values()) < 0.995 if f else False for f in w]
    per_sec = [sum(trans[i * FPS:(i + 1) * FPS]) for i in range(NF // FPS)]
    # 每秒过渡帧数按「说话帧」折算：只统计说话占 ≥ 半秒的秒，停顿时段不罚
    sil0 = rms < rms.max() * 0.02
    dens = []
    for si in range(NF // FPS):
        sf = int((~sil0[si * FPS:(si + 1) * FPS]).sum())
        if sf >= FPS * 0.5:
            dens.append(sum(trans[si * FPS:(si + 1) * FPS]) * FPS / sf)
    r = {
        "frames": NF, "duration": dur,
        "transition_share": round(sum(trans) / NF, 3),
        "transition_min_per_sec": round(min(dens), 1) if dens else 0,
        "transition_min_raw": min(per_sec) if per_sec else 0,
        "transition_density": [round(v, 1) for v in dens],
        "transition_per_sec": per_sec,
    }

    # 2) 平滑度：单帧权重步进（总变差）
    steps = []
    for i in range(1, NF):
        a, b = w[i - 1], w[i]
        ks = set(a) | set(b)
        steps.append(sum(abs(b.get(k, 0) - a.get(k, 0)) for k in ks) / 2)
    steps = np.array(steps) if steps else np.array([0.0])
    imax = int(steps.argmax()) + 1
    r.update({
        "step_max": round(float(steps.max()), 3),
        "step_max_t": round(imax / FPS, 2),
        "step_p95": round(float(np.percentile(steps, 95)), 3),
        "jump_frames": int((steps > 0.5).sum()),
    })

    # 3) 音画同步：开口度 vs 音频包络
    ap = np.array([sum(OPEN.get(k, 0) * v for k, v in f.items()) for f in w])
    rms_s = np.convolve(rms, np.array([0.25, 0.5, 0.25]), mode="same")  # 3 帧平滑包络（≈0.1s），滤掉 42ms 采样的抖动
    cs = {}
    for lag in range(-4, 5):
        if lag >= 0:
            cs[lag] = corr(ap[lag:], rms_s[:NF - lag])
        else:
            cs[lag] = corr(ap[:lag], rms_s[-lag:])
    best = max(cs, key=lambda k: cs[k])
    r.update({"sync_corr0": round(cs[0], 3), "sync_corr_best": round(cs[best], 3),
              "sync_lag_frames": int(best), "sync_corr_raw": round(corr(ap, rms), 3)})

    # 4) 口型到位：音素起点 → 该状态权重过 0.5 的滞后
    if cues:
        hits, misses = [], []
        for t0, t1, st in cues:
            if st in NOISE:
                continue
            ok = False
            i0 = int(np.ceil(t0 * FPS - 1e-6))
            for i in range(max(0, i0), min(NF, int(np.ceil(t1 * FPS)))):
                if w[i].get(st, 0) >= 0.5:
                    hits.append((i / FPS - t0, t0, st)); ok = True; break
            if not ok:
                misses.append((t0, st))
        lag = np.array([h[0] for h in hits]) if hits else np.array([0.0])
        tot = len(hits) + len(misses)
        r.update({
            "onset_cues": tot,
            "onset_hit_rate": round(len(hits) / tot, 3) if tot else None,
            "onset_lag_median": round(float(np.median(lag)), 3),
            "onset_lag_p95": round(float(np.percentile(lag, 95)), 3),
            "onset_miss_examples": [[round(t, 2), s] for t, s in misses[:5]],
        })
    else:
        r.update({"onset_cues": None})

    # 5) 眨眼
    lines = tl["lines"]
    gaps = []
    for a, b in zip(lines[:-1], lines[1:]):
        if b["start"] - a["spk_end"] >= 0.12:
            gaps.append((a["spk_end"] - 0.08, b["start"] + 0.05))
    if dur - lines[-1]["spk_end"] >= 0.12:
        gaps.append((lines[-1]["spk_end"] - 0.08, dur))
    aligned = sum(1 for t in BLINKS if any(g0 <= t <= g1 for g0, g1 in gaps))
    r.update({
        "blinks": len(BLINKS),
        "blink_rate_per_min": round(len(BLINKS) / dur * 60, 1),
        "blink_gap_aligned": round(aligned / len(BLINKS), 2) if BLINKS else None,
    })

    # 6) 静音中段张嘴（离最近的有声帧超过 0.22s 才算，留起音预备与句尾收口的余量）
    sil = rms < rms.max() * 0.02
    sp = np.where(~sil)[0]
    if len(sp) and sil.any():
        idx = np.arange(NF)
        pos = np.searchsorted(sp, idx)
        dl = np.where(pos > 0, idx - sp[np.clip(pos - 1, 0, len(sp) - 1)], 10 ** 6)
        dr = np.where(pos < len(sp), sp[np.clip(pos, 0, len(sp) - 1)] - idx, 10 ** 6)
        dist = np.minimum(dl, dr)
    else:
        dist = np.zeros(NF)
    core = sil & (dist > 0.22 * FPS)
    so = (ap > 0.15) & core
    r.update({
        "silent_frames": int(core.sum()),
        "silent_open_frames": int(so.sum()),
        "silent_open_share": round(float(so.sum()) / max(1, int(core.sum())), 3),
        "silent_open_times": [round(float(i) / FPS, 2) for i in np.where(so)[0][:12]],
    })

    # 7) 贴片结构：最外一圈 alpha 必须为 0（无缝羽化）
    bad = []
    for grp in ("mouths", "exprs"):
        for k, p in meta.get(grp, {}).items():
            fn = os.path.join(d, "assets", p["file"])
            if not os.path.exists(fn):
                fn = os.path.join(d, "assets", os.path.basename(p["file"]))
            if not os.path.exists(fn):
                bad.append([k, "missing"])
                continue
            al = np.array(Image.open(fn).convert("RGBA"))[:, :, 3]
            edge = max(int(al[0].max()), int(al[-1].max()), int(al[:, 0].max()), int(al[:, -1].max()))
            if edge > 0:
                bad.append([k, int(edge)])
    r.update({"asset_border_violations": bad})

    # 8) 完整性
    r.update({
        "frames_match": abs(NF - round(dur * FPS)) <= 1,
        "audio_peak_db": round(float(20 * np.log10(max(1e-6, np.abs(x).max()))), 1),
    })
    return r


def judge(r, c):
    e = []
    dens = r.get("transition_density") or [0]
    share_ok = sum(1 for v in dens if v >= c["transition_min_per_sec"]) / len(dens)
    if share_ok < c["transition_density_share_min"]:
        e.append("transition_density_share")
    if r["transition_share"] < c["transition_share_min"]:
        e.append("transition_share")
    if r["step_max"] > c["step_max"]:
        e.append("step_max")
    if r["jump_frames"] > c["jump_frames_max"]:
        e.append("jump_frames")
    if r["sync_corr_best"] < c["sync_corr_min"]:
        e.append("sync_corr")
    if abs(r["sync_lag_frames"]) > c["sync_lag_abs_max"]:
        e.append("sync_lag")
    if r.get("onset_cues"):
        if r["onset_hit_rate"] < c["onset_hit_rate_min"]:
            e.append("onset_hit_rate")
        if r["onset_lag_median"] > c["onset_lag_median_max"]:
            e.append("onset_lag_median")
    lo, hi = c["blink_rate_range"]
    if not (lo <= r["blink_rate_per_min"] <= hi):
        e.append("blink_rate")
    if r["silent_open_share"] > c["silent_open_share_max"]:
        e.append("silent_open_share")
    if r["asset_border_violations"]:
        e.append("asset_border")
    if not r["frames_match"]:
        e.append("frames_match")
    return e


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__); sys.exit(2)
    d = os.path.abspath(args[0])
    out = None
    if "--json" in args:
        out = args[args.index("--json") + 1]
    crit = json.load(open(os.path.join(HERE, "criteria.json"), encoding="utf-8"))
    r = measure(d)
    fails = judge(r, crit)
    r["_fail"] = fails
    print(f"== {os.path.basename(d)} ==  帧 {r['frames']}  时长 {r['duration']}s")
    dens = r.get("transition_density") or [0]
    sh = sum(1 for v in dens if v >= crit["transition_min_per_sec"]) / len(dens)
    print(f"过渡覆盖  {r['transition_share']*100:.0f}%  说话秒密度 最低 {r['transition_min_per_sec']} 帧/秒  达标秒占比 {sh*100:.0f}%  (阈值 ≥{crit['transition_min_per_sec']}/秒，≥{crit['transition_density_share_min']*100:.0f}% 的说话秒达标)")
    print(f"单帧步进  max {r['step_max']} @ {r['step_max_t']}s  p95 {r['step_p95']}  跳变帧(>0.5) {r['jump_frames']}  (阈值 ≤{crit['step_max']})")
    print(f"音画同步  corr0 {r['sync_corr0']}  best {r['sync_corr_best']} @ lag {r['sync_lag_frames']:+d} 帧  (阈值 corr≥{crit['sync_corr_min']}, |lag|≤{crit['sync_lag_abs_max']})")
    if r.get("onset_cues"):
        print(f"口型到位  命中率 {r['onset_hit_rate']*100:.0f}% ({r['onset_cues']} 个音)  滞后中位 {r['onset_lag_median']}s  p95 {r['onset_lag_p95']}s  漏 {r['onset_miss_examples']}")
    print(f"眨眼      {r['blinks']} 次 = {r['blink_rate_per_min']}/分  落在停顿 {r['blink_gap_aligned']}  (阈值 {crit['blink_rate_range']})")
    print(f"静音张嘴  {r['silent_open_frames']}/{r['silent_frames']} 帧 = {r['silent_open_share']*100:.1f}%  {r['silent_open_times'][:6]}")
    print(f"贴片边界  违规 {r['asset_border_violations'] or '无'}   峰值 {r['audio_peak_db']} dB")
    print("结论:", "全部过线" if not fails else "未过线 → " + ", ".join(fails))
    if out:
        json.dump(r, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
