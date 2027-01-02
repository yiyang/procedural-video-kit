# -*- coding: utf-8 -*-
"""数字人场景生成器 v6（benchmark 驱动版）
   v5 基线测出：多跳过渡被压扁（单帧步进 0.9+/跳变帧成百）、口型滞后 0.12s、眨眼表写死、
   数字英文直接跳过。v6 改回单跳直接交叉淡入 + 0.04s 提前量；微笑开口用微笑半开做一段独立 cue；
   眨眼按片长与停顿程序化排；文本前端补数字/百分号/小数/英文缩写读法。
   逐帧权重混合（口型 0.16s、带微笑 0.30s）；三态眨眼；句首轻挑眉；呼吸/微晃/点头保持小尺度"""
import json, os, re, sys
from collections import Counter
from pypinyin import lazy_pinyin, Style

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else HERE
tl_path = os.path.join(DIR, "work", "audio", "timeline.json")
if not os.path.exists(tl_path):
    tl_path = os.path.join(DIR, "audio", "timeline.json")
tl = json.load(open(tl_path, encoding="utf-8"))
meta = json.load(open(os.path.join(DIR, "assets", "meta.json"), encoding="utf-8"))

STATES = ["closed", "micro", "half", "mid", "wide", "round", "round_small", "flat", "smile", "smile_open"]
PY_INITIALS = ["zh", "ch", "sh", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "r", "z", "c", "s", "y", "w"]
DIGIT_CN = "零一二三四五六七八九"
LETTER_PY = {
    "A": ["ei"], "B": ["bi"], "C": ["xi"], "D": ["di"], "E": ["yi"], "F": ["ai", "fu"],
    "G": ["ji"], "H": ["ai", "chi"], "I": ["ai"], "J": ["jie"], "K": ["kai"], "L": ["ai", "le"],
    "M": ["ai", "mu"], "N": ["en"], "O": ["ou"], "P": ["pi"], "Q": ["qiu"], "R": ["a", "er"],
    "S": ["ai", "si"], "T": ["ti"], "U": ["you"], "V": ["wei"], "W": ["da", "bu", "liu"],
    "X": ["ai", "ke", "si"], "Y": ["wai"], "Z": ["zei"],
}

def int_to_cn(n):
    if n == 0:
        return "零"
    if n > 9999:
        return "".join(DIGIT_CN[int(c)] for c in str(n))
    units = ["", "十", "百", "千"]
    s = ""; zero = False; sn = str(n)
    for i, ch in enumerate(sn):
        d = int(ch); pos = len(sn) - 1 - i
        if d == 0:
            zero = True; continue
        if zero and s:
            s += "零"
        zero = False
        if d == 1 and pos == 1 and not s:
            s += "十"
        else:
            s += DIGIT_CN[d] + units[pos]
    return s

def num_to_han(s):
    if "." in s:
        ip, fp = s.split(".", 1)
        return int_to_cn(int(ip)) + "点" + "".join(DIGIT_CN[int(c)] for c in fp if c.isdigit())
    if len(s) == 4 and (s.startswith("19") or s.startswith("20")):
        return "".join(DIGIT_CN[int(c)] for c in s)
    return int_to_cn(int(s))

def split_py(py):
    for ini in PY_INITIALS:
        if py.startswith(ini) and len(py) > len(ini):
            return ini, py[len(ini):]
    return "", py

def han_syl(ch):
    if not ("\u4e00" <= ch <= "\u9fff"):
        return None
    ini = lazy_pinyin(ch, style=Style.INITIALS)[0]
    fin = lazy_pinyin(ch, style=Style.FINALS)[0].replace("v", "ü")
    return (ini, fin, ch) if fin else None

def token_syllables(tok):
    """把 token 拆成音节表 [(ini, fin, char 或 None), ...]：数字/小数/百分号/英文缩写先转成读法"""
    out = []; i = 0; n = len(tok)
    while i < n:
        ch = tok[i]
        if ch.isdigit():
            j = i
            while j < n and (tok[j].isdigit() or tok[j] == "."):
                j += 1
            pct = False
            if j < n and tok[j] == "%":
                pct = True; j += 1
            s = tok[i:j].rstrip("%"); i = j
            if pct:
                out += [han_syl(c) for c in "百分之"]
            out += [han_syl(c) for c in num_to_han(s)]
        elif ("A" <= ch <= "Z") or ("a" <= ch <= "z"):
            for py in LETTER_PY.get(ch.upper(), []):
                ini, fin = split_py(py)
                out.append((ini, fin, None))
            i += 1
        else:
            if "\u4e00" <= ch <= "\u9fff":
                out.append(han_syl(ch))
            i += 1
    return [s for s in out if s and s[1]]

def viseme(ini, fin, ch):
    if ch and ch in "啊呀哇哈":
        return "wide"
    if "a" in fin:
        return "mid"
    if fin[:1] == "o" or fin in ("uo", "ong", "iong", "ou", "iu"):
        return "round"
    if fin[:1] in "uü":
        return "round_small"
    if "e" in fin:
        return "half"
    if fin == "i" and ini in ("zh", "ch", "sh", "r", "z", "c", "s"):
        return "micro"
    if fin[:1] == "i":
        return "flat"
    return "micro"

# ---------- 1. 音节 → 口型段 ----------
spans = []
for ln in tl["lines"]:
    for w in ln.get("words", []):
        syls = token_syllables(w["w"])
        if not syls:
            continue
        step = w["d"] / len(syls)
        for k, (ini, fin, ch) in enumerate(syls):
            t0 = round(w["t"] + k * step, 3); t1 = round(w["t"] + (k + 1) * step, 3)
            st = viseme(ini, fin, ch)
            if ini in ("b", "p", "m") and (t1 - t0) > 0.12:
                hold = min(0.10, max(0.075, (t1 - t0) * 0.34))
                spans.append([t0, round(t0 + hold, 3), "closed"]); spans.append([round(t0 + hold, 3), t1, st])
            else:
                spans.append([t0, t1, st])
spans.sort()
for i in range(len(spans) - 1):
    gap = spans[i + 1][0] - spans[i][1]
    if 0 < gap < 0.09:
        spans[i][1] = spans[i + 1][0]
merged = []
for t0, t1, st in spans:
    if merged and merged[-1][2] == st and t0 - merged[-1][1] < 0.02:
        merged[-1] = (merged[-1][0], t1, st)
    else:
        merged.append((t0, t1, st))
full = []; cur = 0.0
for t0, t1, st in merged:
    if t0 > cur + 0.02:
        full.append((round(cur, 3), t0, "closed"))
    full.append((t0, t1, st)); cur = max(cur, t1)
full.append((round(cur, 3), round(tl["total"], 3), "closed"))

# ---------- 2. 微笑时段 ----------
first, last = tl["lines"][0]["start"], tl["lines"][-1]["spk_end"]
smiles = [[0.12, round(first, 3)], [round(last + 0.18, 3), round(tl["total"], 3)]]
for a, b in zip(tl["lines"][:-1], tl["lines"][1:]):
    if b["start"] - a["spk_end"] > 0.5:
        smiles.append([round(a["spk_end"] + 0.14, 3), round(b["start"], 3)])
over = []
for t0, t1, st in full:
    segs = [(t0, t1, st)]
    if st == "closed":
        for s0, s1 in smiles:
            nxt = []
            for a, b, s in segs:
                if s != "closed" or b <= s0 or a >= s1:
                    nxt.append((a, b, s)); continue
                if a < s0: nxt.append((a, s0, "closed"))
                lo, hi = max(a, s0), min(b, s1)
                if hi > lo: nxt.append((lo, hi, "smile"))
                if b > s1: nxt.append((s1, b, "closed"))
            segs = nxt
    over.extend(segs)
final = []
for t0, t1, st in over:
    if t1 - t0 < 1e-3: continue
    if final and final[-1][2] == st and abs(final[-1][1] - t0) < 0.02:
        final[-1] = (final[-1][0], t1, st)
    else:
        final.append((t0, t1, st))

# ---------- 2b. 微笑尾巴切最后 0.10s 为「微笑半开」独立 cue：开口前先到态，笑眼稍眯着起声 ----------
tmp = []; i = 0
while i < len(final):
    t0, t1, st = final[i]
    if (st == "smile" and i + 1 < len(final) and final[i + 1][2] not in ("closed", "smile")
            and abs(final[i + 1][0] - t1) < 0.02 and (t1 - t0) > 0.20):
        cut = round(t1 - 0.12, 3)
        tmp += [(t0, cut, st), (cut, t1, "smile_open")]
        i += 1; continue
    tmp.append((t0, t1, st)); i += 1
final2 = []
for t0, t1, st in tmp:
    if t1 - t0 < 1e-3: continue
    if final2 and final2[-1][2] == st and abs(final2[-1][1] - t0) < 0.02:
        final2[-1] = (final2[-1][0], t1, st)
    else:
        final2.append((t0, t1, st))
final = final2
assert abs(final[0][0]) < 1e-6 and abs(final[-1][1] - tl["total"]) < 1e-3
print("cues", len(final), Counter(c[2] for c in final))

# ---------- 3. 逐帧权重：单跳直接交叉淡入 + 0.04s 提前量 ----------
FPS = 24
NF = int(round(tl["total"] * FPS))
T_MOUTH, T_SMILE = 0.16, 0.30
LEAD = 0.04

EFF = [(max(0.0, a - LEAD), s, a) for a, b, s in final]

def target_at(t):
    # 提前量：在下一段开口前 LEAD 秒就把目标切过去，过渡从 tb-LEAD 起跑
    cur = EFF[0]
    for e0, s, a in EFF:
        if e0 <= t:
            cur = (e0, s, a)
        else:
            break
    return cur[1], cur[2]

def onehot(s):
    return {k: (1.0 if k == s else 0.0) for k in STATES}

def blend(a, b, e):
    return {k: a[k] * (1 - e) + b[k] * e for k in STATES}

def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)

W = onehot(final[0][2]); cue_cur = final[0][2]; active = None
frames = []
for i in range(NF):
    t = i / FPS
    tg, tb = target_at(t)
    if tg != cue_cur:
        T = T_SMILE if (tg == "smile" or (cue_cur == "smile" and tg == "closed")) else T_MOUTH
        active = {"t0": tb - LEAD, "target": tg, "T": T, "W0": dict(W)}
        cue_cur = tg
    if active:
        el = t - active["t0"]
        if el >= active["T"]:
            W = onehot(active["target"]); active = None
        elif el > 0:
            W = blend(active["W0"], onehot(active["target"]), smooth(el / active["T"]))
    frames.append([[s, round(w, 4)] for s, w in W.items() if w > 0.002])

trans_flags = [max(w for _, w in f) < 0.995 for f in frames]
per_sec = [sum(trans_flags[i * FPS:(i + 1) * FPS]) for i in range(NF // FPS)]
print("帧数", len(frames), "过渡帧", sum(trans_flags), "占", round(100 * sum(trans_flags) / len(frames)), "%")
print("每秒过渡帧数", per_sec, "最低", min(per_sec) if per_sec else 0)

# ---------- 4. 眨眼调度：按片长与句间停顿生成（约 16 次/分，优先落停顿） ----------
def make_blinks(duration, lines):
    target = max(1, int(round(duration * 16 / 60.0)))
    cand = []
    for a, b in zip(lines[:-1], lines[1:]):
        gap = b["start"] - a["spk_end"]
        if gap >= 0.16:
            cand.append(round(a["spk_end"] + min(0.12, gap * 0.45), 2))
    tail = duration - lines[-1]["spk_end"]
    if tail >= 0.16:
        cand.append(round(lines[-1]["spk_end"] + min(0.14, tail * 0.45), 2))
    if len(cand) > target:
        if target == 1:
            cand = [cand[len(cand) // 2]]
        else:
            cand = [cand[round(k * (len(cand) - 1) / (target - 1))] for k in range(target)]
    blinks = list(cand)
    starts = [ln["start"] for ln in lines]
    if len(blinks) < target:
        step = duration / (target * 4)
        for k in range(target * 4):
            if len(blinks) >= target: break
            pos = round(0.6 + k * step * 1.0, 2)
            if pos > duration - 0.25: break
            if blinks and min(abs(pos - b) for b in blinks) < 0.6: continue
            if any(-0.02 <= pos - s < 0.22 for s in starts): continue
            blinks.append(pos)
    return sorted(blinks)

blinks = make_blinks(tl["total"], tl["lines"])
print("眨眼", len(blinks), "次 =", round(len(blinks) / tl["total"] * 60, 1), "/分", blinks[:8])
nods = [round(ln["start"], 3) for ln in tl["lines"]]
brows = [round(ln["start"], 3) for ln in tl["lines"]]

scene = r'''/* 2D 数字人 v6 · 单跳直接交叉淡入 + 0.04s 提前量；微笑半开独立 cue；程序化眨眼；三态眨眼；句首轻挑眉 */
PVK.theme({
  subSize: 50, subColor: "#FFFDF8", subStroke: "rgba(28,22,16,0.92)", subStrokeWidth: 3,
  subBaseline: 1650, subWeight: 600,
});

const W = 1080, H = 1920;
const SRC = { w: 1248, h: 1664 };
const FPS = 24;
const FRAMES = __FRAMES__;
const BLINKS = __BLINKS__;
const NODS = __NODS__;
const BROWS = __BROWS__;
const BLINK_D = 0.16, BLINK_RAMP = 0.05;
const M = __META__;

function im(src) { const i = new Image(); i.src = src; return i; }
const BASE = im("assets/base.png");
const MOUTHS = {};
for (const k in M.mouths) { MOUTHS[k] = im("assets/" + M.mouths[k].file); }
const EYEH = im("assets/" + M.exprs.eyes_half.file);
const EYEC = im("assets/" + M.exprs.eyes_closed.file);
const BROW = im("assets/" + M.exprs.brow_raise.file);

function weightsAt(t) {
  const fi = Math.min(FRAMES.length - 1, Math.max(0, Math.round(t * FPS)));
  return FRAMES[fi];
}
function blinkC(t) {
  let a = 0;
  for (const b of BLINKS) {
    const u = t - b;
    if (u >= 0 && u < BLINK_D) a = Math.max(a, Math.min(1, u / BLINK_RAMP, (BLINK_D - u) / BLINK_RAMP));
  }
  return Math.max(0, Math.min(1, a));
}
function nodAt(t) {
  let v = 0;
  for (const s of NODS) {
    const u = t - s;
    if (u >= 0 && u < 0.8) v += 0.9 * Math.exp(-u * 7) * Math.sin(u * 11);
  }
  return v;
}
function browAt(t) {
  let a = 0;
  for (const s of BROWS) {
    const u = t - s;
    if (u >= 0 && u < 0.7) a = Math.max(a, 0.34 * Math.min(1, u / 0.06) * Math.exp(-Math.max(0, u - 0.06) * 5));
  }
  return a;
}

PVK.scene({
  from: 0,
  to: window.TIMELINE.total,
  draw(D, t) {
    const c = D.ctx;
    c.fillStyle = "#20201e";
    c.fillRect(0, 0, W, H);

    const breath = Math.sin((2 * Math.PI * t) / 5.4);
    const sway = Math.sin((2 * Math.PI * t) / 11 + 0.6);
    const zoom = 1.1538 * (1 + 0.0012 * breath);
    const ang = 0.0007 * sway;
    const dx = 0.6 * sway, dy = 0.5 * breath + nodAt(t);

    c.save();
    c.translate(W / 2 + dx, H / 2 + dy);
    c.rotate(ang);
    c.scale(zoom, zoom);
    c.translate(-SRC.w / 2, -SRC.h / 2);
    c.drawImage(BASE, 0, 0, SRC.w, SRC.h);

    // 眉：句首轻挑眉，按 alpha 叠（贴片底边已羽化）
    const ba0 = browAt(t);
    if (ba0 > 0.003) {
      c.globalAlpha = ba0;
      c.drawImage(BROW, M.exprs.brow_raise.x, M.exprs.brow_raise.y, M.exprs.brow_raise.w, M.exprs.brow_raise.h);
      c.globalAlpha = 1;
    }

    // 口型：逐帧权重混合（底图=closed）
    const mix = weightsAt(t);
    let S = 0;
    for (const it of mix) if (it[0] === "closed") S = it[1];
    for (const it of mix) {
      const st = it[0], w = it[1];
      if (st === "closed") continue;
      const p = M.mouths[st];
      if (!p) continue;
      const a = w / (S + w);
      c.globalAlpha = Math.max(0, Math.min(1, a));
      c.drawImage(MOUTHS[st], p.x, p.y, p.w, p.h);
      S += w;
    }
    c.globalAlpha = 1;

    // 眼：睁 → 半闭 → 闭 三态
    const bc = blinkC(t);
    if (bc > 0.003) {
      const ph = M.exprs.eyes_half, pc = M.exprs.eyes_closed;
      if (bc <= 0.5) {
        c.globalAlpha = bc * 2;
        c.drawImage(EYEH, ph.x, ph.y, ph.w, ph.h);
      } else {
        c.globalAlpha = 1;
        c.drawImage(EYEH, ph.x, ph.y, ph.w, ph.h);
        c.globalAlpha = bc * 2 - 1;
        c.drawImage(EYEC, pc.x, pc.y, pc.w, pc.h);
      }
      c.globalAlpha = 1;
    }
    c.restore();
  },
});
'''
scene = scene.replace("__FRAMES__", json.dumps(frames, ensure_ascii=False))
scene = scene.replace("__BLINKS__", json.dumps(blinks))
scene = scene.replace("__NODS__", json.dumps(nods))
scene = scene.replace("__BROWS__", json.dumps(brows))
scene = scene.replace("__META__", json.dumps(meta, ensure_ascii=False))
open(os.path.join(DIR, "scene.js"), "w", encoding="utf-8").write(scene)
json.dump(final, open(os.path.join(DIR, "cues.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("cues.json written")
print("scene.js written")
