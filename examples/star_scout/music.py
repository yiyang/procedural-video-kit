#!/usr/bin/env python3
"""music.py · 开源星探的科技感配乐（程序化合成，不用任何音乐模型）

风格：128 BPM 电子/科技风，A 小调，和弦按六页走（Am → F → C → G → Dm → Am）。
四四拍 kick + 2/4 拍 clap/snare + 16 分 hi-hat（反拍开镲）、16 分 acid 锯齿低音、
16 分拨弦琶音（带左右回声）、和弦铺底、反拍和弦 stab，页边界前有 riser + 军鼓滚奏、
落页有低频 impact。kick 做侧链泵感；人声开口时音乐压低到 0.40、鼓组只压到 0.72，
句间快速回弹，保证节奏一直在推着走又不盖人声。

生成的 work/music.wav 用 `pvk compose --bgm work/music.wav --bgm-db -16` 混进人声下面。

    python3 music.py            # 读 work/audio/timeline.json，写 work/music.wav + work/music_meta.json
"""

import json
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt, iirpeak, lfilter

SR = 48000
HERE = Path(__file__).resolve().parent
BPM = 128.0
BEAT = 60.0 / BPM
S16 = BEAT / 4.0
BAR = BEAT * 4.0

# 每页一个和弦：(名字, 低音 midi, 和弦音 midi)
SECTIONS = [
    ("Am(add9)", 33, [57, 64, 71, 72, 76]),   # A3 E4 B4 C5 E5
    ("Fmaj7",    29, [53, 57, 60, 64, 69]),   # F3 A3 C4 E4 A4
    ("C(add9)",  36, [55, 60, 64, 67, 74]),   # G3 C4 E4 G4 D5
    ("G(add9)",  31, [55, 59, 62, 67, 69]),   # G3 B3 D4 G4 A4
    ("Dm7",      38, [57, 62, 65, 69, 72]),   # A3 D4 F4 A4 C5
    ("Am(add9)", 33, [57, 64, 71, 72, 76]),
]
PAGE_LINES = [3, 3, 4, 2, 2, 3]      # 每页几句，用来把 timeline.lines 切成六段
ENERGY = [1.00, 0.92, 1.00, 0.96, 0.94, 1.00]   # 每页的力度

BASS_PATTERN = [0, 0, 12, 0, 7, 0, 12, 0, 0, 12, 0, 7, 10, 0, 12, 15]
BASS_ACCENT  = [1.0, .55, .90, .55, .85, .55, .90, .55, 1.0, .60, .85, .55, .90, .55, .95, .65]
ARP_PATTERN  = [0, 2, 4, 1, 3, 0, 2, 4, 1, 3, 2, 4, 0, 2, 3, 1]
ARP_ACCENT   = [1.0, .60, .85, .60, .90, .60, .85, .60, .95, .60, .85, .60, .90, .65, .85, .60]

_SOS = {}
_PEAK = {}


def hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def sos_lp(fc):
    key = ("lp", int(fc))
    if key not in _SOS:
        _SOS[key] = butter(2, fc, btype="low", fs=SR, output="sos")
    return _SOS[key]


def sos_bp(lo, hi):
    key = ("bp", int(lo), int(hi))
    if key not in _SOS:
        _SOS[key] = butter(2, [lo, hi], btype="band", fs=SR, output="sos")
    return _SOS[key]


def sos_hp(fc):
    key = ("hp", int(fc))
    if key not in _SOS:
        _SOS[key] = butter(2, fc, btype="high", fs=SR, output="sos")
    return _SOS[key]


def peak_filter(fc, q=5.0):
    fc = min(max(fc, 80.0), SR * 0.42)
    key = (int(fc / 25.0), q)
    if key not in _PEAK:
        _PEAK[key] = iirpeak((key[0] * 25.0) / (SR / 2.0), Q=q)
    return _PEAK[key]


def env_asr(n, attack, release):
    e = np.ones(n, dtype=np.float64)
    na = min(n, max(1, int(attack * SR)))
    nr = min(n, max(1, int(release * SR)))
    e[:na] *= np.sin(0.5 * np.pi * np.arange(na) / na) ** 2
    e[-nr:] *= np.cos(0.5 * np.pi * np.arange(nr) / nr) ** 2
    return e


def add(buf, x, at):
    i = int(round(at * SR))
    if i < 0:
        x = x[-i:]
        i = 0
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[: j - i]


# ------------------------------------------------------------------ 鼓组

def kick(gain=1.0):
    n = int(0.34 * SR)
    t = np.arange(n) / SR
    f = 46.0 + 118.0 * np.exp(-t / 0.026)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.135)
    click = np.sin(2 * np.pi * 2100 * t) * np.exp(-t / 0.004) * 0.35
    w = body + click
    na = int(0.0015 * SR)
    w[:na] *= np.linspace(0, 1, na)
    w[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
    return gain * np.tanh(1.25 * w) / np.tanh(1.25)


def clap(gain=1.0, dur=0.24):
    n = int(dur * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(11)
    noise = rng.standard_normal(n)
    bp = sosfilt(sos_bp(950, 5200), noise)
    env = np.zeros(n)
    for off, g in ((0.0, 0.75), (0.011, 0.85), (0.024, 1.0)):
        i = int(off * SR)
        m = n - i
        env[i:] += g * np.exp(-np.arange(m) / SR / 0.055)
    env *= np.exp(-t / 0.12)
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.045) * 0.30
    w = bp * env * 0.85 + tone
    return gain * np.tanh(1.2 * w) / np.tanh(1.2)


def hat_sample(open_=False):
    dur = 0.13 if open_ else 0.035
    n = int(dur * SR)
    t = np.arange(n) / SR
    rng = np.random.default_rng(23 if open_ else 19)
    w = rng.standard_normal(n)
    w = sosfilt(sos_hp(7200), w)
    env = np.exp(-t / (0.045 if open_ else 0.010))
    w *= env * (0.88 + 0.12 * np.sin(2 * np.pi * 9 * t))
    w[: int(0.0008 * SR)] *= np.linspace(0, 1, int(0.0008 * SR))
    return w / (np.max(np.abs(w)) or 1.0)


HAT_C = hat_sample(False)
HAT_O = hat_sample(True)


def riser(dur, gain=1.0, seed=3):
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    rng = np.random.default_rng(seed)
    noise = rng.standard_normal(n)
    w = sosfilt(sos_bp(500, 7500), noise) * (u ** 2.4) * 0.9
    f = 180.0 * 2.0 ** (u * 2.1)
    ph = 2 * np.pi * np.cumsum(f) / SR
    w += 0.32 * np.sin(ph) * (u ** 2.2)
    w += 0.18 * np.sin(2 * ph) * (u ** 2.6)
    fd = int(0.012 * SR)
    w[-fd:] *= np.linspace(1, 0, fd)
    return gain * w


def impact(gain=1.0):
    n = int(0.75 * SR)
    t = np.arange(n) / SR
    f = 40.0 + 70.0 * np.exp(-t / 0.035)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.20)
    rng = np.random.default_rng(29)
    crash = sosfilt(sos_hp(2800), rng.standard_normal(n)) * np.exp(-t / 0.16)
    w = 0.85 * boom + 0.34 * crash
    return gain * w


# ------------------------------------------------------------------ 旋律/和声

def acid_note(m, dur, gain, cutoff):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    saw = 2.0 * ((t * f) % 1.0) - 1.0
    sq = np.where(np.sin(2 * np.pi * f * t) >= 0, 1.0, -1.0)
    osc = 0.62 * saw + 0.38 * sq
    b, a = peak_filter(cutoff, q=4.5)
    res = lfilter(b, a, osc)
    w = 0.58 * osc + 1.15 * res
    env = np.exp(-t / 0.068)
    na = max(1, int(0.0025 * SR))
    env[:na] *= np.linspace(0, 1, na)
    nr = max(1, int(0.008 * SR))
    env[-nr:] *= np.linspace(1, 0, nr)
    return gain * np.tanh(1.5 * w) * env


def pluck_tone(m, dur, gain, cutoff=3400):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    saw = 2.0 * ((t * f) % 1.0) - 1.0
    sq = np.where(np.sin(2 * np.pi * f * t + 0.4) >= 0, 1.0, -1.0)
    tri = 2.0 * np.abs(2.0 * ((t * f * 1.003) % 1.0) - 1.0) - 1.0
    osc = 0.50 * saw + 0.28 * sq + 0.22 * tri
    w = sosfilt(sos_lp(cutoff), osc)
    env = np.exp(-t / 0.072) * (1.0 - np.exp(-t / 0.0012))
    nr = max(1, int(0.006 * SR))
    env[-nr:] *= np.linspace(1, 0, nr)
    return gain * w * env


def pad_chord(notes, dur, gain=1.0):
    n = int((dur + 0.95) * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for m in notes:
        f = hz(m)
        for det in (-0.0075, 0.0, 0.0085):
            fd = f * (1.0 + det)
            saw = 2.0 * ((t * fd) % 1.0) - 1.0
            out += saw * (0.9 + 0.1 * np.sin(2 * np.pi * 0.17 * t + m * 0.7 + det * 100))
    out = sosfilt(sos_lp(1650), out)
    env = env_asr(n, 0.45, 0.85)
    return gain * out / (len(notes) * 3.0) * env


def stab_chord(notes, gain=1.0):
    dur = 0.26
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for m in notes:
        f = hz(m + 12)
        for det in (-0.006, 0.006):
            fd = f * (1.0 + det)
            out += 2.0 * ((t * fd) % 1.0) - 1.0
    out = sosfilt(sos_lp(2900), out) / (len(notes) * 2.0)
    env = np.exp(-t / 0.06) * (1.0 - np.exp(-t / 0.002))
    nr = max(1, int(0.012 * SR))
    env[-nr:] *= np.linspace(1, 0, nr)
    return gain * out * env


def main():
    tl = json.loads((HERE / "work/audio/timeline.json").read_text())
    dur = float(tl["total"])
    lines = tl["lines"]
    n = int(round(dur * SR))

    # 页边界跟着每页第一句的开口走
    bounds = []
    k = 0
    for c in PAGE_LINES:
        bounds.append(float(lines[k]["start"]) if k < len(lines) else dur)
        k += c
    bounds[0] = 0.0
    bounds.append(dur)

    def sec_at(t):
        for i in range(len(SECTIONS)):
            if bounds[i] <= t < bounds[i + 1]:
                return i
        return len(SECTIONS) - 1

    kick_bus = np.zeros(n)
    snare_bus = np.zeros(n)
    hat_bus = np.zeros(n)
    bass_bus = np.zeros(n)
    arp_bus = np.zeros(n)
    pad_bus = np.zeros(n)
    stab_bus = np.zeros(n)
    fx_bus = np.zeros(n)
    meta_chords = []

    # ---------------- 鼓：四四拍 kick、2/4 拍 clap、16 分 hat ----------------
    KICK = kick(1.0)
    CLAP = clap(1.0)
    beat_i = 0
    b = 0.0
    kicks = []
    while b < dur - 0.03:
        e = ENERGY[sec_at(b)]
        g = (0.95 if beat_i % 4 == 0 else 0.84) * e
        add(kick_bus, KICK * g, b)
        kicks.append(b)
        if beat_i % 4 in (1, 3):
            add(snare_bus, CLAP * 0.68 * e, b)
        b += BEAT
        beat_i += 1

    # 16 分 hi-hat：正拍闭镲、反拍开镲、其余轻点
    b = 0.0
    step = 0
    while b < dur - 0.02:
        e = ENERGY[sec_at(b)]
        k = step % 16
        if k % 4 == 2:
            add(hat_bus, HAT_O * 0.32 * e, b)
        elif k % 4 == 0:
            add(hat_bus, HAT_C * 0.27 * e, b)
        else:
            add(hat_bus, HAT_C * (0.115 if k % 2 == 1 else 0.155) * e, b)
        b += S16
        step += 1
    # 每两小节末尾加一点 32 分小碎镲
    bar_t = 0.0
    bar_i = 0
    while bar_t + BAR <= dur:
        if bar_i % 2 == 1:
            for j in range(4):
                add(hat_bus, HAT_C * (0.07 + 0.028 * j), bar_t + 3 * BEAT + BEAT * 0.5 + j * S16 * 0.5)
        bar_t += BAR
        bar_i += 1

    # ---------------- 和弦铺底 ----------------
    for i, (name, root, notes) in enumerate(SECTIONS):
        a, bnd = bounds[i], bounds[i + 1]
        d = max(0.5, bnd - a)
        meta_chords.append({"name": name, "from": round(a, 3), "to": round(bnd, 3)})
        add(pad_bus, pad_chord(notes, d, gain=0.52 * ENERGY[i]), a)

    # ---------------- acid 16 分低音 ----------------
    b = 0.0
    step = 0
    while b < dur - 0.02:
        si = sec_at(b)
        _, root, notes = SECTIONS[si]
        e = ENERGY[si]
        off = BASS_PATTERN[step % 16]
        acc = BASS_ACCENT[step % 16]
        rel = b - bounds[si]
        cutoff = 420.0 + 240.0 * (0.5 + 0.5 * np.sin(2 * np.pi * rel / (BEAT * 4.0) - 0.6)) + 300.0 * acc
        cut_dur = min(S16 * 0.94, 0.105)
        w = acid_note(root + off, cut_dur, gain=1.18 * acc * e, cutoff=cutoff)
        add(bass_bus, w, b)
        b += S16
        step += 1

    # ---------------- 16 分拨弦琶音（带回声） ----------------
    b = 0.0
    step = 0
    while b < dur - 0.02:
        si = sec_at(b)
        _, root, notes = SECTIONS[si]
        e = ENERGY[si]
        idx = ARP_PATTERN[step % 16]
        acc = ARP_ACCENT[step % 16]
        m = notes[idx % len(notes)] + 12
        g = 0.34 * acc * e
        w = pluck_tone(m, 0.24, gain=g, cutoff=3200 + 600 * np.sin(step * 0.37))
        add(arp_bus, w, b)
        add(arp_bus, w * 0.30, b + 3 * S16)
        add(arp_bus, w * 0.14, b + 6 * S16)
        # 每小节最高音再高八度点一下，增加“科技闪烁”
        if step % 16 == 10:
            add(arp_bus, pluck_tone(m + 12, 0.22, gain=0.19 * e, cutoff=4600), b)
            add(arp_bus, pluck_tone(m + 12, 0.22, gain=0.065 * e, cutoff=4600), b + 3 * S16)
        b += S16
        step += 1

    # ---------------- 反拍和弦 stab（第 3、4、6 页） ----------------
    for si in (2, 3, 5):
        a, bnd = bounds[si], bounds[si + 1]
        _, root, notes = SECTIONS[si]
        st = stab_chord(notes, gain=0.82 * ENERGY[si])
        bt = a + 1.5 * BEAT
        while bt < bnd - 0.08:
            add(stab_bus, st, bt)
            if (round((bt - a) / BEAT) % 4) == 3:
                add(stab_bus, st * 0.65, bt + 0.5 * BEAT)
            bt += 2.0 * BEAT

    # ---------------- 页边界 FX：riser + 滚奏 + impact ----------------
    # 开头一记 impact
    add(fx_bus, impact(gain=0.55), 0.0)
    for bi in range(1, len(bounds) - 1):
        tb = bounds[bi]
        add(fx_bus, riser(0.90, gain=0.46, seed=3 + bi), tb - 0.90)
        add(fx_bus, impact(gain=0.48), tb)
        # 滚奏：页边界前最后一拍，8 个逐渐增强的短 clap
        for j in range(8):
            add(snare_bus, clap(0.22 + 0.035 * j, dur=0.10), tb - BEAT + j * (BEAT / 8.0))
    # 末尾最后半拍再推一下 riser，收尾不空
    add(fx_bus, riser(0.75, gain=0.32, seed=17), dur - 0.78)

    # ---------------- 侧链（kick 泵感） ----------------
    sc = np.ones(n)
    for bt in kicks:
        i0 = int(round(bt * SR))
        L = int(0.30 * SR)
        if i0 >= n:
            continue
        tt = np.arange(min(L, n - i0)) / SR
        pump = 1.0 - 0.46 * np.exp(-tt / 0.090)
        sc[i0:i0 + len(tt)] = np.minimum(sc[i0:i0 + len(tt)], pump)

    # 低音/铺底/琶音/stab 吃侧链；hat/snare 不吃，保持推动力
    bass_bus *= (0.35 + 0.65 * sc)
    pad_bus *= (0.25 + 0.75 * sc)
    arp_bus *= (0.40 + 0.60 * sc)
    stab_bus *= (0.35 + 0.65 * sc)

    # ---------------- 人声闪避 ----------------
    def speech_envelope(depth, attack=0.06, release=0.24):
        d = np.ones(n)
        for l in lines:
            s = float(l["start"])
            e = float(l.get("spk_end", l["end"]))
            i0 = max(0, int((s - 0.06) * SR))
            i1 = min(n, int((s + 0.05) * SR))
            i2 = max(i0, min(n, int((e - 0.01) * SR)))
            i3 = min(n, int((e + release) * SR))
            if i1 > i0:
                d[i0:i1] = np.minimum(d[i0:i1], np.linspace(1.0, depth, i1 - i0))
            if i2 > i1:
                d[i1:i2] = np.minimum(d[i1:i2], depth)
            if i3 > i2:
                d[i2:i3] = np.minimum(d[i2:i3], np.linspace(depth, 1.0, i3 - i2))
        return d

    duck_music = speech_envelope(0.40)
    duck_rhythm = speech_envelope(0.74)

    # 各总线滤镜：去超低频、收紧
    bass_bus = sosfilt(sos_hp(32), bass_bus)
    pad_bus = sosfilt(sos_hp(110), pad_bus)
    arp_bus = sosfilt(sos_hp(220), arp_bus)
    stab_bus = sosfilt(sos_hp(200), stab_bus)

    # ---------------- 混音 ----------------
    music = (1.05 * bass_bus + 1.00 * arp_bus + 0.95 * pad_bus + 0.95 * stab_bus) * duck_music
    rhythm = (1.00 * kick_bus + 0.86 * snare_bus + 0.95 * hat_bus + 1.00 * fx_bus) * duck_rhythm

    # 母带：轻微软削波后归一
    mix = music + rhythm
    mix = np.tanh(mix * 1.15) / np.tanh(1.15)
    peak = float(np.max(np.abs(mix))) or 1.0
    mix = mix / peak * 0.80

    # 宽度：从湿声（铺底/琶音/hat/fx/stab）取 M/S，低频留在中间
    wet = (0.95 * pad_bus + 1.00 * arp_bus + 0.95 * stab_bus) * duck_music + 0.95 * hat_bus * duck_rhythm
    d = int(0.011 * SR)
    wet_d = np.concatenate([np.zeros(d), wet])[:n]
    side = sosfilt(sos_hp(260), wet - wet_d) * 0.16
    # side 也要跟整体峰值缩放一致
    side = side / peak * 0.80
    mix = mix + 0.0  # M
    L = np.clip(mix + side, -1, 1)
    R = np.clip(mix - side, -1, 1)

    # 头 0.08s 淡入（避免爆音）、尾 1.35s 淡出
    fi = int(0.08 * SR)
    fo = int(1.35 * SR)
    fin = np.linspace(0, 1, fi) ** 2
    fout = np.linspace(1, 0, fo) ** 2
    L[:fi] *= fin; R[:fi] *= fin
    L[-fo:] *= fout; R[-fo:] *= fout

    stereo = np.stack([L, R], axis=1)
    pcm = (np.clip(stereo, -1, 1) * 32767.0).astype("<i2")

    out = HERE / "work/music.wav"
    with wave.open(str(out), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    meta = {
        "bpm": BPM,
        "key": "A minor",
        "style": "128 BPM electro/tech: four-on-floor kick, clap on 2/4, 16th hats, acid bass, pluck arp, pad, stabs, risers, sidechain",
        "duration": round(dur, 3),
        "chords": meta_chords,
        "duck": "voice -> music 0.40 / rhythm 0.74, attack 0.06s, release 0.24s",
        "sidechain": "kick -> bass/pad/arp/stab depth 0.46, tau 0.09s",
        "sections": [{"page": i + 1, "from": round(bounds[i], 3), "to": round(bounds[i + 1], 3), "energy": ENERGY[i]}
                     for i in range(len(SECTIONS))],
    }
    (HERE / "work/music_meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2))
    rms = float(np.sqrt(np.mean(mix ** 2)))
    print(f"music -> {out}  {dur:.2f}s  peak {20*np.log10(np.max(np.abs(mix))):.1f} dBFS  rms {20*np.log10(rms):.1f} dBFS")
    for nm, bus in (("kick", kick_bus), ("snare", snare_bus), ("hat", hat_bus), ("bass", bass_bus),
                    ("arp", arp_bus), ("pad", pad_bus), ("stab", stab_bus), ("fx", fx_bus)):
        print(f"  bus {nm:5s} peak {np.max(np.abs(bus)):.2f}  rms {np.sqrt(np.mean(bus**2)):.3f}")


if __name__ == "__main__":
    main()