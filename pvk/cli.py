"""Command line: one verb per pipeline step."""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

from . import audit as audit_mod
from . import compose as compose_mod
from . import render as render_mod
from . import tts as tts_mod

try:
    from . import material as mat_mod
except ImportError:  # yt-dlp / pillow not installed, or a trimmed checkout
    mat_mod = None


def _need_material() -> int:
    if mat_mod is None:
        print("素材抓取不可用：需要 pip install yt-dlp pillow，且仓库里要有 pvk/material.py。",
              file=sys.stderr)
        return 1
    return 0


def cmd_fetch(a) -> int:
    if (r := _need_material()):
        return r
    if a.list:
        return mat_mod.list_formats(a.url, a.cookies)
    return mat_mod.fetch(a.url, a.out, a.max_h, a.cookies, a.format)


def cmd_frames(a) -> int:
    if (r := _need_material()):
        return r
    return mat_mod.frames(a.video, a.out, a.crop, a.start, a.dur, a.rate, a.limit, a.width)


def cmd_sheet(a) -> int:
    if (r := _need_material()):
        return r
    return mat_mod.sheet(a.folder, a.out, a.cols, a.cell, a.every)


def cmd_bili(a) -> int:
    if (r := _need_material()):
        return r
    if a.query:
        return mat_mod.bili_search(a.query, a.page, a.limit)
    return mat_mod.bili_fetch(a.bvid, a.out, a.max_h, a.page, a.sessdata, a.quality, a.audio)


def cmd_compare(a) -> int:
    if (r := _need_material()):
        return r
    return mat_mod.compare(a.frames, a.video, a.every, a.limit, a.fps)


def cmd_doctor(a) -> int:
    print("procedural-video-kit · doctor")
    ok = True

    def line(name, value, good=True):
        nonlocal ok
        ok = ok and good
        print(f"  {'OK ' if good else 'X  '} {name:<14} {value}")

    import shutil
    ff = shutil.which("ffmpeg")
    line("ffmpeg", ff or "missing", bool(ff))
    if ff:
        enc = subprocess.run(["ffmpeg", "-hide_banner", "-encoders"], capture_output=True, text=True).stdout
        h264 = "libx264" in enc or "libopenh264" in enc
        line("h264 enc", "libx264" if "libx264" in enc else ("libopenh264" if "libopenh264" in enc else "MISSING"), h264)

    chrome = render_mod.find_chromium()
    line("chromium", chrome or "missing -> set PVK_CHROMIUM", bool(chrome))
    try:
        import playwright  # noqa
        line("playwright", "ok")
    except Exception:
        line("playwright", "pip install playwright && playwright install chromium", False)

    try:
        import edge_tts  # noqa
        line("edge-tts", "ok (free neural voices)")
    except Exception:
        line("edge-tts", "pip install edge-tts", False)

    import os as _os
    line("tts default", "edge-tts (free, block mode)")
    has_key = bool(_os.environ.get("VOLC_API_KEY") or _os.environ.get("PVK_VOLC_API_KEY"))
    line("volc tts", "key set (optional; only when asked)" if has_key
         else "no key (optional; only when asked)", True)

    for name, path in (("blender", shutil.which("blender")),
                       ("blender", "/opt/blender/blender")):
        if path and Path(path).exists():
            v = subprocess.run([path, "-b", "--version"], capture_output=True, text=True).stdout.split("\n")[0]
            line("blender", v)
            break
    else:
        print("  -   blender       not found (only needed for the blender backend)")

    ytd = shutil.which("yt-dlp")
    line("yt-dlp", ytd or "pip install -U yt-dlp  (素材抓取)", bool(ytd))

    fonts = Path("/usr/share/fonts/opentype/noto")
    line("CJK font", "noto" if fonts.exists() else "check --font flag", True)
    print("\nready" if ok else "\nfix the X items above")
    return 0 if ok else 1


def cmd_tts(a) -> int:
    tl = tts_mod.build(
        a.lines, a.out, voice=a.voice, backend=a.backend, speed=a.speed,
        head=a.head, gap_min=a.gap_min, gap_max=a.gap_max, cps=a.cps, fps=a.fps,
        api_key=a.api_key, emotion=a.emotion,
        unit=a.unit, block_chars=a.block_chars, block_gap=a.block_gap,
    )
    if a.srt:
        tts_mod.make_srt(tl, a.srt, per_line=a.per_line)
        print(f"srt -> {a.srt}")
    return 0


def cmd_audit(a) -> int:
    # None means "use audit.DEFAULTS", so the gate has one source of truth
    # instead of argparse shipping a second, silently stale copy of it.
    res = audit_mod.audit(a.timeline, per_line=a.per_line, max_chars=a.max_chars,
                          min_rate=a.min_rate, max_rate=a.max_rate)
    return audit_mod.report(res)


def cmd_render(a) -> int:
    frames = None
    if a.list:
        frames = []
        for part in a.list:
            if "-" in part:
                s, e = part.split("-", 1)
                frames += list(range(int(s), int(e) + 1))
            else:
                frames.append(int(part))
    theme = json.loads(a.theme) if a.theme else {}
    render_mod.render(
        a.scene, a.out, backend=a.backend, width=a.width, height=a.height, fps=a.fps,
        total=a.total, timeline_path=a.timeline, quality=a.quality, frames=frames,
        bg=a.bg, theme=theme, workers=a.workers, verbose=not a.quiet,
        # These five were declared on the parser but never reached render(),
        # so --logo off / --wait / --html silently did nothing.
        html=a.html, wait_ms=a.wait, logo=a.logo, logo_w=a.logo_w, logo_tone=a.logo_tone,
        check=not a.no_check,
    )
    return 0


def cmd_compose(a) -> int:
    compose_mod.compose(a.frames, a.voice, a.out, fps=a.fps, timeline=a.timeline,
                        total=a.total, bgm=a.bgm, bgm_db=a.bgm_db, crf=a.crf,
                        pattern=a.pattern, start=a.start)
    return 0


def cmd_qc(a) -> int:
    from . import qc
    return qc.run(a.video, a.frames_out)


def cmd_readcheck(a) -> int:
    from . import readcheck
    theme = json.loads(a.theme) if a.theme else {}
    return readcheck.check(
        a.scene, backend=a.backend, width=a.width, height=a.height, fps=a.fps,
        total=a.total, timeline_path=a.timeline, bg=a.bg, theme=theme,
        step=a.step, cjk_cps=a.cjk_cps, latin_cps=a.latin_cps, pad=a.pad,
        min_hold=a.min_hold, min_alpha=a.min_alpha, wait_ms=a.wait,
    )


def cmd_aligncheck(a) -> int:
    from . import aligncheck
    return aligncheck.check(
        a.timeline, wav_path=a.wav, min_dbfs=a.min_dbfs, min_dur=a.min_dur, verbose=a.verbose,
    )


def cmd_asrcheck(a) -> int:
    from . import asrcheck
    return asrcheck.run(
        a.timeline, wav=a.wav, lang=a.lang, model=a.model,
        threshold=a.threshold, pad=a.pad,
    )


def cmd_lines(a) -> int:
    """Split a plain script into a lines.json draft — the usual first step."""
    from . import script
    script.split_to_lines(a.text_file, a.out, per_line=a.per_line, voice=a.voice)
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="pvk", description="Procedural video kit: script → timeline → frames → MP4")
    sub = p.add_subparsers(dest="cmd", required=True)

    d = sub.add_parser("doctor", help="check ffmpeg / chromium / playwright / tts / blender")
    d.set_defaults(fn=cmd_doctor)

    fe = sub.add_parser("fetch", help="yt-dlp: probe formats or grab real footage")
    fe.add_argument("url")
    fe.add_argument("--out", default="work/clips")
    fe.add_argument("--max-h", type=int, default=480, help="height cap; anonymous B站 tops out at 480")
    fe.add_argument("--cookies", help="Netscape cookies.txt (SESSDATA etc.) for >480p or gated sites")
    fe.add_argument("--format", default="", help="extra yt-dlp selector tried first, e.g. 'bv*[height<=1080]'")
    fe.add_argument("--list", action="store_true", help="print available heights/codecs and exit")
    fe.set_defaults(fn=cmd_fetch)

    fr = sub.add_parser("frames", help="cut a time window out of a clip as JPEG stills")
    fr.add_argument("video")
    fr.add_argument("--out", default="work/clips/A")
    fr.add_argument("--crop", help="W:H:X:Y in source pixels")
    fr.add_argument("--start", type=float, default=0)
    fr.add_argument("--dur", type=float, default=12)
    fr.add_argument("--rate", type=float, default=0, help="fps of output; 0 = keep source rate")
    fr.add_argument("--limit", type=int, default=0)
    fr.add_argument("--width", type=int, default=0)
    fr.set_defaults(fn=cmd_frames)

    sh = sub.add_parser("sheet", help="contact sheet for a frame folder")
    sh.add_argument("folder")
    sh.add_argument("--out", default="work/sheet.jpg")
    sh.add_argument("--cols", type=int, default=6)
    sh.add_argument("--cell", type=int, default=300)
    sh.add_argument("--every", type=int, default=1)
    sh.set_defaults(fn=cmd_sheet)

    bi = sub.add_parser("bili", help="search or pull bilibili straight from the web API")
    bi.add_argument("bvid", nargs="?", help="BV号；省略则用 --query 搜索")
    bi.add_argument("--query", help="搜索关键词，只列结果不下载")
    bi.add_argument("--out", default="work/clips/dkz.mp4")
    bi.add_argument("--max-h", type=int, default=480)
    bi.add_argument("--page", type=int, default=1, help="分P序号（下载）或搜索页码")
    bi.add_argument("--limit", type=int, default=12)
    bi.add_argument("--quality", type=int, default=80)
    bi.add_argument("--sessdata", help="登录 cookie，只有它能突破 480p")
    bi.add_argument("--no-audio", dest="audio", action="store_false", default=True,
                    help="只要画面（默认会一并取 DASH 音轨并合并，否则下下来是哑片）")
    bi.set_defaults(fn=cmd_bili)

    cp = sub.add_parser("compare", help="re-rendered frames vs shipped MP4 (PSNR)")
    cp.add_argument("frames")
    cp.add_argument("video")
    cp.add_argument("--every", type=int, default=300)
    cp.add_argument("--limit", type=int, default=12)
    cp.add_argument("--fps", type=float, default=24, help="fps the frame sequence was rendered at")
    cp.set_defaults(fn=cmd_compare)

    t = sub.add_parser("tts", help="per-line synthesis + exact timeline")
    t.add_argument("lines", help="lines.json (strings, [text,rate,pitch] tuples, or objects)")
    t.add_argument("--out", default="work/audio")
    t.add_argument("--voice", default="zh-CN-YunjianNeural")
    t.add_argument("--backend", default="edge", choices=["edge", "volc", "silent"],
                   help="默认 edge（免费，整稿 block）；volc 仅在明确点名要火山时用")
    t.add_argument("--speed", type=float, default=1.0, help="global rate multiplier, e.g. 1.15")
    t.add_argument("--head", type=float, default=0.6, help="silence before the first line")
    t.add_argument("--gap-min", type=float, default=0.22)
    t.add_argument("--gap-max", type=float, default=0.38)
    t.add_argument("--cps", type=float, default=5.0, help="chars/s estimate for --backend silent")
    t.add_argument("--fps", type=int, default=24)
    t.add_argument("--srt")
    t.add_argument("--per-line", type=int, default=14, help="subtitle chars per row for the SRT")
    t.add_argument("--api-key", help="volc: API key (default reads $VOLC_API_KEY)")
    t.add_argument("--emotion", help="volc: happy|sad|angry|surprised|fearful|disgusted|calm|serious")
    t.add_argument("--unit", default="block", choices=["line", "block"],
                   help="block（默认，edge/volc 通用）=整稿/按幕/按块一次请求，停顿交给模型; line=逐句请求（多人对话/逐句改语速时用）")
    t.add_argument("--block-chars", type=int, default=0,
                   help="unit=block: 每块字符上限，0=整篇一次；lines 每行带 act 字段时自动按幕切")
    t.add_argument("--block-gap", type=float, default=0.45, help="unit=block: 块与块之间的静音秒数")
    t.set_defaults(fn=cmd_tts)

    au = sub.add_parser("audit", help="rate / length / wrap / gap gate")
    au.add_argument("timeline")
    au.add_argument("--per-line", type=int, default=None)
    au.add_argument("--max-chars", type=int, default=None)
    au.add_argument("--min-rate", type=float, default=None)
    au.add_argument("--max-rate", type=float, default=None)
    au.set_defaults(fn=cmd_audit)

    r = sub.add_parser("render", help="scene.js → JPEG frames")
    r.add_argument("scene", help="directory holding scene.js")
    r.add_argument("--out", default="work/frames")
    r.add_argument("--backend", default="canvas", choices=["canvas", "svg", "three", "html"])
    r.add_argument("--html", help="html backend: page exposing renderFrame(t), default <scene>/render_final.html")
    r.add_argument("--logo", default="auto", choices=["auto", "on", "off"],
                   help="栏目 LOGO：auto=新场景开、html 复现关；on 强制叠加")
    r.add_argument("--logo-w", type=int, default=190)
    r.add_argument("--logo-tone", default="auto", choices=["auto", "light", "dark"],
                   help="auto 按 --bg 亮度选白版或深墨版")
    r.add_argument("--wait", type=int, default=800, help="ms to warm up before the first frame (JS Image assets)")
    r.add_argument("--width", type=int, default=1080)
    r.add_argument("--height", type=int, default=1920)
    r.add_argument("--fps", type=int, default=24)
    r.add_argument("--total", type=float)
    r.add_argument("--timeline")
    r.add_argument("--quality", type=int, default=92)
    r.add_argument("--bg", default=None,
                   help="plate colour; falls back to theme.bg, then #101010")
    r.add_argument("--theme", help="inline JSON theme tokens")
    r.add_argument("--list", nargs="+", help="frame numbers or ranges, e.g. 120 400-430")
    r.add_argument("--workers", type=int, default=1, help="parallel browser processes")
    r.add_argument("--no-check", action="store_true",
                   help="skip the pre-render coverage check (gaps in the timeline)")
    r.add_argument("--quiet", action="store_true")
    r.set_defaults(fn=cmd_render)

    c = sub.add_parser("compose", help="frames + voice → MP4")
    c.add_argument("--frames", default="work/frames/frames")
    c.add_argument("--voice", default="work/audio/voice.wav")
    c.add_argument("--out", default="out.mp4")
    c.add_argument("--timeline")
    c.add_argument("--total", type=float)
    c.add_argument("--fps", type=int, default=24)
    c.add_argument("--bgm")
    c.add_argument("--bgm-db", type=float, default=-26)
    c.add_argument("--crf", type=int, default=18)
    c.add_argument("--pattern", default="f%05d.jpg")
    c.add_argument("--start", type=int, default=0, help="first frame number (blender starts at 1)")
    c.set_defaults(fn=cmd_compose)

    q = sub.add_parser("qc", help="spec / level / sample-frame check")
    q.add_argument("video")
    q.add_argument("--frames-out", default="work/qc")
    q.set_defaults(fn=cmd_qc)

    rc = sub.add_parser("readcheck", help="屏幕上每块字停够读完没有（4.5 字/秒 + 1.5 秒垫底）")
    rc.add_argument("scene", help="directory holding scene.js")
    rc.add_argument("--backend", default="canvas", choices=["canvas", "svg", "html"])
    rc.add_argument("--width", type=int, default=1080)
    rc.add_argument("--height", type=int, default=1920)
    rc.add_argument("--fps", type=int, default=24)
    rc.add_argument("--total", type=float)
    rc.add_argument("--timeline")
    rc.add_argument("--bg", default=None)
    rc.add_argument("--theme")
    rc.add_argument("--step", type=float, default=0.04)
    rc.add_argument("--cjk-cps", type=float, default=4.5)
    rc.add_argument("--latin-cps", type=float, default=15.0)
    rc.add_argument("--pad", type=float, default=1.5)
    rc.add_argument("--min-hold", type=float, default=1.5)
    rc.add_argument("--min-alpha", type=float, default=0.85,
                    help="不透明度低于它的帧不算露面（淡入淡出用）")
    rc.add_argument("--wait", type=int, default=800)
    rc.set_defaults(fn=cmd_readcheck)

    al = sub.add_parser("aligncheck", help="对齐闸：字级对齐拼回=稿子 + 逐句切 voice.wav 验有声（火山后端用这把）")
    al.add_argument("timeline", help="timeline.json（逐句 text / start / spk_end / words）")
    al.add_argument("--wav", help="默认取 timeline 同目录的 voice.wav")
    al.add_argument("--min-dbfs", type=float, default=-45.0, help="说话段 RMS 下限（dBFS）")
    al.add_argument("--min-dur", type=float, default=0.15, help="每句有声时长下限（秒）")
    al.add_argument("--verbose", action="store_true")
    al.set_defaults(fn=cmd_aligncheck)

    ac = sub.add_parser("asrcheck", help="逐句转写回检（参考项，不作火山后端闸门；要 faster-whisper）")
    ac.add_argument("timeline", help="timeline.json（逐句 start / spk_end / text）")
    ac.add_argument("--wav", help="默认取 timeline 同目录的 voice.wav")
    ac.add_argument("--lang", default="auto", help="auto | zh | en | ja | ko")
    ac.add_argument("--model", default=None, help="whisper 模型名或本地目录；默认 zh→small，en→base.en")
    ac.add_argument("--threshold", type=float, default=0.92)
    ac.add_argument("--pad", type=float, default=0.6, help="每句前后垫多长静音再转写")
    ac.set_defaults(fn=cmd_asrcheck)

    ln = sub.add_parser("lines", help="plain script → lines.json draft")
    ln.add_argument("text_file")
    ln.add_argument("--out", default="lines.json")
    ln.add_argument("--per-line", type=int, default=22)
    ln.add_argument("--voice", default="zh-CN-YunjianNeural")
    ln.set_defaults(fn=cmd_lines)
    return p


def main(argv=None) -> int:
    parser = build_parser()
    a = parser.parse_args(argv)
    return a.fn(a)


if __name__ == "__main__":
    sys.exit(main())
