#!/usr/bin/env python3
"""music.py · 小窗引述的铺底配乐（程序化合成，不用任何音乐模型）

风格：安静的轨道氛围。四个和弦跟着口播换调（Dm → B♭ → F → C → 回到 Dm），
弦乐铺底 + 低音长音 + 每句口播开口时落一颗很轻的钟音。
生成的 work/music.wav 用 `pvk compose --bgm work/music.wav --bgm-db -24` 混进人声下面。

    python3 music.py            # 读 work/audio/timeline.json，写 work/music.wav + work/music_meta.json
"""

import json
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
HERE = Path(__file__).resolve().parent


def hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def env_asr(n, attack, release):
    """sin² 起、sin² 落，中间是 1。"""
    e = np.ones(n, dtype=np.float64)
    na = min(n, max(1, int(attack * SR)))
    nr = min(n, max(1, int(release * SR)))
    e[:na] *= np.sin(0.5 * np.pi * np.arange(na) / na) ** 2
    e[-nr:] *= np.cos(0.5 * np.pi * np.arange(nr) / nr) ** 2
    return e


def add(buf, x, at):
    i = max(0, int(round(at * SR)))
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[: j - i]


def pad_note(m, dur, gain=1.0, att=0.9, rel=1.2):
    n = int((dur + rel) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    # 两根轻微失谐的振荡叠在一起，像一组很轻的弦乐
    w = (np.sin(2 * np.pi * f * t)
         + 0.30 * np.sin(2 * np.pi * 2 * f * t + 0.4)
         + 0.12 * np.sin(2 * np.pi * 3 * f * t + 0.9))
    w += 0.55 * (np.sin(2 * np.pi * f * 1.003 * t + 1.0)
                 + 0.25 * np.sin(2 * np.pi * 2 * f * 1.003 * t + 0.2))
    lfo = 0.88 + 0.12 * np.sin(2 * np.pi * 0.11 * t + m * 0.7)
    return gain * w * lfo * env_asr(n, att, rel)


def bass_note(m, dur, gain=1.0, att=0.5, rel=1.2):
    n = int((dur + rel) * SR)
    t = np.arange(n) / SR
    f = hz(m)
    w = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)
    return gain * w * env_asr(n, att, rel)


def bell(m, dur=3.2, gain=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    w = (np.sin(2 * np.pi * f * t) * np.exp(-t / 1.9)
         + 0.32 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t / 1.1)
         + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.55)
         + 0.05 * np.sin(2 * np.pi * 4.2 * f * t) * np.exp(-t / 0.3))
    na = int(0.006 * SR)
    w[:na] *= np.linspace(0, 1, na)
    return gain * w


def main():
    tl = json.loads((HERE / "work/audio/timeline.json").read_text())
    dur = float(tl["total"])
    starts = [float(l["start"]) for l in tl["lines"]]
    n = int(round(dur * SR))
    t = np.arange(n) / SR

    # 和弦边界跟着句子走：第一句起调，逐句换，末句回到主和弦
    bounds = [0.0] + starts[1:] + [dur]
    chords = [
        ("Dm(add9)", 38, [50, 53, 57, 62, 64]),   # D3 F3 A3 D4 E4
        ("Bbmaj7",   34, [46, 53, 58, 62, 69]),   # Bb2 F3 Bb3 D4 A4
        ("Fmaj9",    41, [48, 57, 60, 64, 67]),   # C3 A3 C4 E4 G4
        ("C(add9)",  36, [43, 52, 55, 60, 62]),   # G2 E3 G3 C4 D4
        ("Dm",       38, [45, 50, 57, 62, 65]),   # A2 D3 A3 D4 F4
    ]
    meta_chords = []

    pad = np.zeros(n)
    bass = np.zeros(n)
    for i, (name, root, notes) in enumerate(chords):
        a, b = bounds[i], bounds[i + 1]
        d = max(0.5, b - a)
        meta_chords.append({"name": name, "from": round(a, 3), "to": round(b, 3)})
        for k, m in enumerate(notes):
            g = 0.115 * (1.0 - 0.10 * k)
            add(pad, pad_note(m, d, gain=g, att=0.7, rel=1.1), a)
        add(bass, bass_note(root, d, gain=0.20, att=0.45, rel=1.1), a)
        add(bass, bass_note(root + 12, d, gain=0.07, att=0.7, rel=1.1), a)

    sos = butter(2, 1500, btype="low", fs=SR, output="sos")
    pad = sosfilt(sos, pad)

    # 每句开口落一颗钟音（D 小调五声里挑，不抢人声）
    bell_notes = [
        (starts[0], 74), (starts[0] + 1.9, 69),
        (starts[1], 77), (starts[1] + 1.9, 69),
        (starts[2], 76), (starts[2] + 1.7, 69),
        (starts[3], 74), (starts[3] + 1.7, 77),
        (starts[4], 81), (starts[4] + 1.7, 74),
    ]
    bells = np.zeros(n)
    for at, m in bell_notes:
        add(bells, bell(m, dur=3.2, gain=0.085), at)

    mix = pad * 0.95 + bass * 0.85 + bells
    # 头 0.25s 淡入，尾 1.8s 淡出
    fi = int(0.25 * SR)
    fo = int(1.8 * SR)
    mix[:fi] *= np.linspace(0, 1, fi) ** 2
    mix[-fo:] *= np.linspace(1, 0, fo) ** 2

    peak = float(np.max(np.abs(mix)))
    mix = mix / peak * 0.70  # -3 dBFS

    # 右声道晚 8ms，给一点宽度（单声道也能听）
    d = int(0.008 * SR)
    right = np.concatenate([np.zeros(d), mix])[:n]
    stereo = np.stack([mix, right], axis=1)
    pcm = (np.clip(stereo, -1, 1) * 32767.0).astype("<i2")

    out = HERE / "work/music.wav"
    with wave.open(str(out), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    meta = {
        "bpm": 66,
        "key": "D minor",
        "duration": round(dur, 3),
        "chords": meta_chords,
        "bells": [{"t": round(a, 3), "midi": m} for a, m in bell_notes],
    }
    (HERE / "work/music_meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2))
    rms = float(np.sqrt(np.mean(mix ** 2)))
    print(f"music -> {out}  {dur:.2f}s  peak {20*np.log10(np.max(np.abs(mix))):.1f} dBFS  rms {20*np.log10(rms):.1f} dBFS")


if __name__ == "__main__":
    main()