#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""影视解读：静音解说逐句切镜头 + ASS 字幕 + 原声/解说交错。

用法：
    python3 tools/commentary_build.py work/script.json work/clips/原剧_带原声.mp4 \
        --title work/title_overlay.png --out work/out.mp4

script.json：
    {"speed": 1.12,
     "plays": [[0, 11], [11, 37], [37, 101]],      # 原声段 [起, 止]
     "segments": [{"idx": 0, "title": "求情",
                   "lines": [{"t": "他跪下了。", "cam": 23.5}, ...]}]}

为什么逐句成段再 concat：concat 滤镜拼音频会让总时长对不上（踩过：184.9s
的音频拼成 192s 的片子），音画整体错位。逐句成文件 + concat demuxer 不会。
"""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
from pathlib import Path

FONT_DIR = "/usr/share/fonts/opentype/noto"


def run(cmd: list[str], desc: str = "") -> None:
    print(">>>", desc or " ".join(cmd[:3]), flush=True)
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print("ERR", r.stderr[-1500:], file=sys.stderr)
        raise SystemExit(1)


def probe_dur(p: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", str(p)], capture_output=True, text=True)
    return float(r.stdout.strip())


def make_ass(dst_dir: Path, key: str, dur: float, text: str, style: dict) -> Path:
    """金黄大字，按标点手动断行（不要靠 WrapStyle 自动折）。"""
    chars = len(text)
    if chars > style["wrap_at"]:
        mid = chars // 2
        cut = mid
        for p in "，。、？！":
            i = text.find(p, mid - 4)
            if i != -1 and abs(i - mid) < 8:
                cut = i + 1
                break
        disp = text[:cut] + "\\N" + text[cut:]
    else:
        disp = text
    content = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {style['W']}
PlayResY: {style['H']}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,{style['font']},{style['size']},{style['primary']},&H000000FF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,{style['outline']},{style['shadow']},2,60,60,{style['margin_v']},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.05,0:00:{dur:05.2f},Default,,0,0,0,,{disp}
"""
    p = dst_dir / f"ass_{key}.ass"
    p.write_text(content, encoding="utf-8")
    return p


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("source", help="带原声的原剧 mp4")
    ap.add_argument("--title", help="标题层 PNG（透明底，1080x1920）")
    ap.add_argument("--out", default="work/commentary.mp4")
    ap.add_argument("--tmp", default="work/tmp")
    ap.add_argument("--voice", default="multi_male_m191_v3_uranus_bigtts")
    ap.add_argument("--crop", default="852:400:0:0", help="裁掉原片字幕条")
    ap.add_argument("--no-tts", action="store_true", help="跳过配音，只重剪画面")
    a = ap.parse_args()

    cfg = json.loads(Path(a.script).read_text(encoding="utf-8"))
    src = Path(a.source)
    if not src.exists():
        raise SystemExit(f"源片不存在：{src}")

    W, H = 1080, 1920
    VW, VH, VY = 1080, 608, 430
    style = {"W": W, "H": H, "font": "Noto Sans CJK SC", "size": 66,
             "primary": "&H0048DAFF", "outline": 4, "shadow": 2,
             "margin_v": 300, "wrap_at": 16}

    tmp = Path(a.tmp)
    (tmp / "ass").mkdir(parents=True, exist_ok=True)
    vo = tmp / "voice"
    vo.mkdir(exist_ok=True)

    # ---------------------------------------------------------- 配音（逐句）
    meta_path = vo / "meta.json"
    if not a.no_tts:
        sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
        from pvk import volc  # noqa: E402

        key = volc.api_key()
        meta = []
        for seg in cfg["segments"]:
            lines = []
            for li, line in enumerate(seg["lines"]):
                audio, _ = volc.synth(line["t"], a.voice, key, speed=cfg.get("speed", 1.12))
                mp3 = vo / f"s{seg['idx']}_l{li}.mp3"
                wav = vo / f"s{seg['idx']}_l{li}.wav"
                mp3.write_bytes(audio)
                run(["ffmpeg", "-v", "error", "-i", str(mp3), "-ar", "48000", "-ac", "1",
                     str(wav), "-y"], f"tts s{seg['idx']} l{li}")
                lines.append({"text": line["t"], "cam": line["cam"],
                              "wav": str(wav), "dur": round(probe_dur(wav), 3)})
                print(f"  s{seg['idx']} l{li} {lines[-1]['dur']:.2f}s cam={line['cam']}s", flush=True)
            meta.append({"idx": seg["idx"], "lines": lines})
        meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    meta = json.loads(meta_path.read_text(encoding="utf-8"))

    title_inputs = ["-i", a.title] if a.title else []
    title_chain = "[vlaid][1:v]overlay=0:0" if a.title else "null"

    # ---------------------------------------------------------- 原声段
    out_segs: list[str] = []

    def emit_play(s: float, e: float, idx: int) -> None:
        out = str(tmp / f"p{idx:02d}.mp4")
        fc = (f"[0:v]scale={VW}:{VH}:flags=lanczos,setsar=1[vpic];"
              f"color=c=black:s={W}x{H}:r=30[bg];[bg][vpic]overlay=0:{VY}[vlaid];"
              f"{title_chain}[vout]")
        run(["ffmpeg", "-v", "error", "-ss", str(s), "-t", f"{e - s:.3f}", "-i", str(src),
             *title_inputs, "-filter_complex", fc, "-map", "[vout]", "-map", "0:a",
             "-c:v", "libopenh264", "-b:v", "4M", "-pix_fmt", "yuv420p",
             "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-t", f"{e - s:.3f}", out, "-y"],
            f"PLAY {s}-{e}s")
        out_segs.append(out)

    # ---------------------------------------------------------- 解说段
    def emit_talk(seg: dict) -> None:
        subsegs = []
        for li, line in enumerate(seg["lines"]):
            dur = line["dur"]
            frame = str(tmp / f"s{seg['idx']}_l{li}_frame.jpg")
            run(["ffmpeg", "-v", "error", "-ss", str(line["cam"]), "-i", str(src),
                 "-frames:v", "1", "-q:v", "2", frame, "-y"], f"frame cam={line['cam']}s")
            h = hashlib.md5(f"{seg['idx']}|{li}|{line['text']}".encode()).hexdigest()[:8]
            ass = make_ass(tmp / "ass", h, dur, line["text"], style)
            fc = (f"[0:v]{a.crop},scale={VW}:{VH}:flags=lanczos,setsar=1[vpic];"
                  f"color=c=black:s={W}x{H}:r=30[bg];[bg][vpic]overlay=0:{VY}[vlaid];"
                  f"[vlaid]ass={ass}:fontsdir={FONT_DIR}[vsub];"
                  f"{title_chain}[vout]")
            seg_out = str(tmp / f"s{seg['idx']}_l{li}.mp4")
            run(["ffmpeg", "-v", "error", "-loop", "1", "-i", frame, *title_inputs,
                 "-i", line["wav"], "-filter_complex", fc, "-map", "[vout]", "-map", "2:a",
                 "-c:v", "libopenh264", "-b:v", "4M", "-pix_fmt", "yuv420p",
                 "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-t", f"{dur:.3f}", seg_out, "-y"],
                 f"TALK s{seg['idx']} l{li}")
            subsegs.append(seg_out)
        lst = tmp / f"s{seg['idx']}_list.txt"
        lst.write_text("".join(f"file '{p}'\n" for p in subsegs), encoding="utf-8")
        talk = str(tmp / f"talk{seg['idx']}.mp4")
        run(["ffmpeg", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
             "-c", "copy", talk, "-y"], f"TALK seg{seg['idx']} assembled")
        out_segs.append(talk)

    # 原声段与解说段交错：play0 → seg0 → play1 → seg1 → ...
    plays = cfg.get("plays") or []
    for i, (s, e) in enumerate(plays):
        emit_play(s, e, i)
        if i < len(meta):
            emit_talk(meta[i])
    for seg in meta[len(plays):]:
        emit_talk(seg)

    lst = tmp / "final_list.txt"
    lst.write_text("".join(f"file '{p}'\n" for p in out_segs), encoding="utf-8")
    run(["ffmpeg", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
         "-c", "copy", a.out, "-y"], "FINAL CONCAT")
    print("DONE", a.out, "TOTAL", probe_dur(Path(a.out)), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
