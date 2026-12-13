# -*- coding: utf-8 -*-
"""素材获取：yt-dlp 取片、抽帧、裁切、接触表。

这一层只解决"真实影像从哪来、怎么变成能用的静帧/片段"，
不参与时间轴与合成——那还是 tts/render/compose 的活。
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
from pathlib import Path


# ----------------------------------------------------------------- yt-dlp
def _ydl_opts(out: Path, max_h: int, fmt_extra: str, cookies: str | None) -> dict:
    fmt = (f"bestvideo[height<=?{max_h}][vcodec^=avc]+bestaudio/"
           f"best[height<=?{max_h}]/best") if max_h else "bestvideo+bestaudio/best"
    if fmt_extra:
        fmt = f"{fmt_extra} / {fmt}"
    o = {
        "format": fmt,
        "merge_output_format": "mp4",
        "outtmpl": str(out / "%(id)s.%(ext)s"),
        "quiet": True,
        "no_warnings": False,
        "noprogress": True,
        "retries": 5,
        "fragment_retries": 10,
        "concurrent_fragment_downloads": 4,
    }
    if cookies:
        o["cookiefile"] = cookies
    return o


def list_formats(url: str, cookies: str | None = None) -> int:
    """先探天花板，再决定下载哪一档。匿名站点常常只开到 480p。"""
    try:
        import yt_dlp
    except ImportError:
        print("pip install -U yt-dlp", file=sys.stderr)
        return 1
    with yt_dlp.YoutubeDL({"quiet": True, "cookiefile": cookies} if cookies else {"quiet": True}) as y:
        info = y.extract_info(url, download=False)
    rows = []
    for f in info.get("formats", []):
        if f.get("vcodec") in (None, "none"):
            continue
        rows.append((f.get("height") or 0, f.get("width") or 0, f.get("ext"),
                     f.get("vcodec", "")[:14], f.get("format_id")))
    rows.sort(key=lambda r: (-r[0], r[1]))
    print(f"{info.get('title','')}  [{info.get('duration')}s]")
    print(f"{'H':>5} {'W':>5} {'ext':<5} {'codec':<15} id")
    seen = set()
    for h, w, ext, codec, fid in rows:
        k = (h, w)
        if k in seen:
            continue
        seen.add(k)
        print(f"{h:>5} {w:>5} {ext:<5} {codec:<15} {fid}")
    return 0


def fetch(url: str, out: str = "work/clips", max_h: int = 480,
          cookies: str | None = None, fmt_extra: str = "") -> int:
    try:
        import yt_dlp
    except ImportError:
        print("pip install -U yt-dlp", file=sys.stderr)
        return 1
    d = Path(out)
    d.mkdir(parents=True, exist_ok=True)
    opts = _ydl_opts(d, max_h, fmt_extra, cookies)
    with yt_dlp.YoutubeDL(opts) as y:
        info = y.extract_info(url, download=True)
        path = y.prepare_filename(info)
    got = sorted(d.glob(Path(path).stem + ".*"))
    # 合并后扩展名可能变 mp4
    real = str(Path(path).with_suffix(".mp4")) if Path(path).with_suffix(".mp4").exists() else path
    meta = {
        "url": url, "id": info.get("id"), "title": info.get("title"),
        "duration": info.get("duration"), "file": real,
        "request_height_cap": max_h, "uploader": info.get("uploader"),
        "webpage": info.get("webpage_url"),
    }
    (d / f"{info.get('id')}.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2))
    for f in got:
        if f.exists():
            print(f"  {f}  {f.stat().st_size // 1024} KB")
    print(f"  meta -> {d / (str(info.get('id')) + '.json')}")
    return 0


# ----------------------------------------------------------------- ffmpeg
def probe(video: str) -> dict:
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                        "-show_entries", "stream=width,height,r_frame_rate,duration,nb_frames",
                        "-of", "json", video], capture_output=True, text=True)
    s = json.loads(r.stdout or "{}").get("streams", [{}])[0]
    num, _, den = (s.get("r_frame_rate") or "0/1").partition("/")
    fps = float(num) / float(den or 1)
    return {"w": s.get("width"), "h": s.get("height"), "fps": round(fps, 3),
            "dur": float(s.get("duration") or 0), "frames": s.get("nb_frames")}


def frames(video: str, out: str = "work/clips/A", crop: str | None = None,
           start: float = 0, dur: float = 12, rate: float = 0, limit: int = 0,
           width: int = 0) -> int:
    """按时间窗抽帧。rate=0 时跟随源帧率；crop 形如 W:H:X:Y。"""
    d = Path(out)
    d.mkdir(parents=True, exist_ok=True)
    vf = []
    if crop:
        w, h, x, y = [int(v) for v in crop.split(":")]
        vf.append(f"crop={w}:{h}:{x}:{y}")
    if width:
        vf.append(f"scale={width}:-2")
    if rate:
        vf.append(f"fps={rate}")
    cmd = ["ffmpeg", "-y", "-v", "error"]
    if start:
        cmd += ["-ss", f"{start}"]
    if dur:
        cmd += ["-t", f"{dur}"]
    cmd += ["-i", video]
    if vf:
        cmd += ["-vf", ",".join(vf)]
    if limit:
        cmd += ["-frames:v", str(limit)]
    cmd += [str(d / "f%05d.jpg"), "-q:v", "3"]
    subprocess.run(cmd, check=True)
    n = len(list(d.glob("*.jpg")))
    print(f"  {n} frames -> {d}")
    return 0


def sheet(folder: str, out: str = "work/sheet.jpg", cols: int = 6, cell: int = 300,
          every: int = 1) -> int:
    """接触表：一眼看完一段素材，挑镜头用这个，别逐帧翻。"""
    from PIL import Image
    fs = sorted(Path(folder).glob("*.jpg"))[::max(1, every)]
    if not fs:
        print("  no jpg", file=sys.stderr)
        return 1
    im0 = Image.open(fs[0])
    ch = int(cell * im0.height / im0.width)
    rows = (len(fs) + cols - 1) // cols
    sh = Image.new("RGB", (cols * cell, rows * ch), "black")
    for i, f in enumerate(fs):
        sh.paste(Image.open(f).resize((cell, ch), Image.LANCZOS),
                 ((i % cols) * cell, (i // cols) * ch))
    sh.save(out, quality=88)
    print(f"  {len(fs)} cells -> {out}")
    return 0


# ----------------------------------------------------------------- B 站 API
# yt-dlp 直接抓网页版会撞 412（IP 风控），匿名也拿不到 1080p。
# 走 web 接口 + buvid cookie 稳定，playurl 给到 480p；要更高需 SESSDATA。
_BUA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
_BUVID = ("buvid3=198BA8EC-830B-728A-1419-F3EFB916F54505681infoc; "
          "buvid4=518DF212-17AA-9908-4BEA-66CB8EE39EEA05681-026120707-chECy5pkp0wMaWZp1SNAmQ==")


def _bget(url: str, sessdata: str | None = None) -> dict:
    import urllib.request
    ck = _BUVID + (f"; SESSDATA={sessdata}" if sessdata else "")
    req = urllib.request.Request(url, headers={
        "User-Agent": _BUA, "Referer": "https://www.bilibili.com/",
        "Origin": "https://www.bilibili.com", "Cookie": ck})
    return json.load(urllib.request.urlopen(req, timeout=30))


def bili_search(q: str, page: int = 1, limit: int = 12) -> int:
    import re, urllib.parse
    u = ("https://api.bilibili.com/x/web-interface/search/type?search_type=video"
         f"&keyword={urllib.parse.quote(q)}&page={page}")
    d = _bget(u)
    if d.get("code") != 0:
        print("ERR", d.get("message"), file=sys.stderr)
        return 1
    for v in (d["data"].get("result") or [])[:limit]:
        t = re.sub(r"<[^>]+>", "", v.get("title", ""))
        print(f"{v.get('bvid')}\t{v.get('duration')}\t{v.get('play')}\t{v.get('author','')[:16]}\t{t[:56]}")
    return 0


def bili_fetch(bv: str, out: str = "work/clips", max_h: int = 480,
               page: int = 1, sessdata: str | None = None, quality: int = 80,
               audio: bool = True) -> int:
    """取 B 站正片：pagelist → playurl(fnval=4048) → 挑 avc → yt-dlp 带 Referer 下载。

    max_h=480 是匿名上限；传 --sessdata 才能拿到 720/1080（而且要 fnval 里带 4k）。
    quality 是 B 站 QN 序号，80=1080P，64=720P，32=480P。

    audio=True 时一并取 DASH 音轨并合并。**这一步不能省**：匿名 playurl 的
    video 流是纯视频，下载下来是个哑片，要原剧对白/音效就必须单独取
    dash.audio（id 30280）再 `-c copy` 合流。
    """
    ql = {1080: 80, 720: 64, 480: 32}.get(max_h, quality)
    pl = _bget(f"https://api.bilibili.com/x/player/pagelist?bvid={bv}", sessdata)
    pages = pl.get("data") or []
    if not pages:
        print("NO PAGE", pl.get("message"), file=sys.stderr)
        return 1
    cid = pages[min(page, len(pages)) - 1]["cid"]
    pu = _bget(f"https://api.bilibili.com/x/player/playurl?bvid={bv}&cid={cid}"
               f"&fnval=4048&fnver=0&fourk=1", sessdata)
    data = pu.get("data") or {}
    vs = [v for v in (data.get("dash", {}).get("video") or []) if v.get("codecs", "").startswith("avc")
          and (v.get("height") or 0) <= max_h]
    if not vs:
        print("NO VIDEO STREAM (need cookies?)", json.dumps(pu)[:220], file=sys.stderr)
        return 1
    vs.sort(key=lambda v: (abs(int(v["id"]) - ql), -(v.get("bandwidth") or 0)))
    v = vs[0]
    print(f"  page {page}/{len(pages)}  {v.get('width')}x{v.get('height')}  "
          f"{v.get('codecs')}  {v.get('bandwidth', 0) // 1024} kbps")
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    p = Path(out)
    hdr = ["--add-header", "Referer:https://www.bilibili.com/",
           "--add-header", f"User-Agent:{_BUA}"]

    def _dl(url: str, dst: Path) -> bool:
        r = subprocess.run(
            ["yt-dlp", "--no-warnings", "-q", "--no-part", "--no-check-certificates",
             *hdr, "-o", str(dst), url], capture_output=True, text=True, timeout=1800)
        if r.returncode:
            print("  yt-dlp failed:", r.stderr[-300:], file=sys.stderr)
            return False
        return dst.exists()

    if not _dl(v["baseUrl"], p):
        return 1

    # 音轨：dash.audio 里 id 30280 是 m4a。取不到就保留哑片并明说，
    # 免得后面合成时才发现没有原声。
    if audio:
        aus = data.get("dash", {}).get("audio") or []
        if aus:
            aus.sort(key=lambda a: -(a.get("bandwidth") or 0))
            a_path = p.with_suffix(".audio.m4s")
            if _dl(aus[0]["baseUrl"], a_path):
                merged = p.with_name(p.stem + "_带原声" + p.suffix)
                m = subprocess.run(
                    ["ffmpeg", "-y", "-v", "error", "-i", str(p), "-i", str(a_path),
                     "-map", "0:v", "-map", "1:a", "-c", "copy", str(merged)],
                    capture_output=True, text=True)
                if m.returncode == 0:
                    print(f"  + audio  -> {merged}")
                    p = merged
                else:
                    print("  audio merge failed:", m.stderr[-200:], file=sys.stderr)
                a_path.unlink(missing_ok=True)
        else:
            print("  note: no DASH audio in this response; the file has no sound")

    if p.exists():
        print(f"  {p}  {p.stat().st_size // 1024} KB  {probe(str(p))}")
        (p.parent / f"{bv}.json").write_text(json.dumps(
            {"bvid": bv, "page": page, "title": pages[min(page, len(pages)) - 1].get("part"),
             "file": str(p), "height": v.get("height"), "dur": pages[0].get("duration")},
            ensure_ascii=False, indent=2))
    return 0


# ----------------------------------------------------------------- 回归比对
def compare(frames_dir: str, video: str, every: int = 300, limit: int = 12, fps: float = 0) -> int:
    """抽若干帧，把重渲帧与成品对应帧比 PSNR，判断"是否真的复现"。

    PSNR > 30dB 视为同一画面（压缩/色差造成的小差异）；
    20~30dB 是构图一致但元素有出入；< 20dB 基本是两个画面。
    """
    import numpy as np
    from PIL import Image
    fs = sorted(Path(frames_dir).glob("*.jpg"))
    if not fs:
        print("no frames", file=sys.stderr)
        return 1
    info = probe(video)
    # 帧序列的 fps 未必等于成片的 fps（常见 24 渲、30 封装），必须分开传。
    fps = fps or 24
    sample = fs[::max(1, every)][:limit]
    print(f"{'frame':>7} {'t':>7} {'psnr':>7}   (frames @{fps:g}fps, video @{info['fps']:g}fps)")
    bad = 0
    for f in sample:
        k = int(f.stem[1:])
        tmp = Path("/tmp") / f"_cmp_{k}.png"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{k / fps:.4f}",
                        "-i", video, "-frames:v", "1", str(tmp)], check=True)
        a = np.asarray(Image.open(f).convert("RGB"), dtype=np.float64)
        b = Image.open(tmp).convert("RGB")
        if b.size != (a.shape[1], a.shape[0]):
            b = b.resize((a.shape[1], a.shape[0]), Image.LANCZOS)
        b = np.asarray(b, dtype=np.float64)
        mse = float(((a - b) ** 2).mean())
        psnr = 99.0 if mse <= 1e-9 else 10 * np.log10(255.0 ** 2 / mse)
        flag = "" if psnr > 30 else ("  ~" if psnr > 20 else "  XX")
        print(f"{k:>7} {k / fps:>7.2f} {psnr:>7.1f}{flag}")
        if psnr <= 20:
            bad += 1
        tmp.unlink(missing_ok=True)
    print(f"  {bad} frame(s) below 20dB" if bad else "  all sampled frames match")
    return 0 if bad == 0 else 2
