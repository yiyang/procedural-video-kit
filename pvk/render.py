"""Render a scene to a frame sequence.

The only contract a renderer must satisfy is `window.renderFrame(t)` drawing the
complete picture for time *t* (seconds). Because each frame is computed from
scratch and never from the previous frame, frames are independent: you can
render out of order, re-render a single shot, or split the range across
processes without touching the timeline.
"""

from __future__ import annotations

import base64
import json
import os
import shutil
import socket
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ASSETS = Path(__file__).resolve().parent.parent / "assets"
TEMPLATES = Path(__file__).resolve().parent.parent / "templates"
RUNTIME = Path(__file__).resolve().parent.parent / "runtime"
VENDOR = Path(__file__).resolve().parent.parent / "vendor"


def find_chromium() -> str | None:
    for cand in (
        os.environ.get("PVK_CHROMIUM"),
        "/usr/local/bin/chromium",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
        "/usr/bin/google-chrome",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ):
        if cand and Path(cand).exists():
            return cand
    return None


class _QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(directory: Path, name: str = "index.html") -> tuple[ThreadingHTTPServer, str]:
    handler = lambda *a, **kw: _QuietHandler(*a, directory=str(directory), **kw)
    srv = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/{name}"


def prepare(
    scene_dir: Path,
    out_dir: Path,
    backend: str,
    width: int,
    height: int,
    fps: int,
    bg: str,
    theme: dict,
    timeline: dict,
) -> Path:
    build = out_dir / "_build"
    if build.exists():
        shutil.rmtree(build)
    build.mkdir(parents=True)

    tpl = (TEMPLATES / f"{backend}.html").read_text(encoding="utf-8")
    body = (
        tpl.replace("__W__", str(width))
        .replace("__H__", str(height))
        .replace("__FPS__", str(fps))
        .replace("__BG__", json.dumps(bg))
        .replace("__THEME__", json.dumps(theme, ensure_ascii=False))
        .replace("__TIMELINE__", json.dumps(timeline or {}, ensure_ascii=False))
    )
    (build / "index.html").write_text(body, encoding="utf-8")

    shutil.copytree(RUNTIME, build / "runtime", dirs_exist_ok=True)
    shutil.copy(scene_dir / "scene.js", build / "scene.js")

    if backend == "three":
        (build / "vendor").mkdir(exist_ok=True)
        src = scene_dir / "vendor" / "three.min.js"
        if not src.exists():
            src = VENDOR / "three.min.js"
        shutil.copy(src, build / "vendor" / "three.min.js")

    for extra in ("assets", "vendor"):
        d = scene_dir / extra
        if d.exists() and extra != "vendor":
            shutil.copytree(d, build / extra, dirs_exist_ok=True)
    return build



_LOGO_CACHE: dict[tuple[str, int], str] = {}


def _lum(hex_color: str) -> float:
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    try:
        r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    except ValueError:
        return 0.0
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255


def logo_uri(name: str = "logo.png", width: int = 190) -> str:
    """把栏目 LOGO 读成 data URI：不依赖页面资源路径，也不往用户目录里写文件。

    No logo shipped with the repo: `assets/` is the channel's own branding and
    is not public. Drop your own PNG in there (or pass --logo off) — a missing
    file means "render without a logo", not a hard failure.
    """
    key = (name, width)
    if key in _LOGO_CACHE:
        return _LOGO_CACHE[key]
    p = ASSETS / name
    if not p.exists():
        _LOGO_CACHE[key] = ""
        return ""
    b64 = base64.b64encode(p.read_bytes()).decode()
    uri = f"data:image/png;base64,{b64}"
    _LOGO_CACHE[key] = uri
    return uri


def _launch_opts() -> dict:
    chrome = find_chromium()
    opts = {
        "headless": True,
        "args": [
            "--disable-dev-shm-usage",
            "--no-sandbox",
            "--use-gl=angle",
            "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader",
        ],
    }
    if chrome:
        opts["executable_path"] = chrome
    return opts


def _render_range(job) -> int:
    """Render one contiguous slice of frames in its own browser.

    Every frame is an absolute function of t, so a slice is independent of
    every other slice: no ordering, no shared state, no seams.
    """
    from playwright.sync_api import sync_playwright

    url, todo, out, width, height, fps, quality, verbose, capture, wait_ms, logo, logo_w = job
    out = Path(out)
    with sync_playwright() as p:
        browser = p.chromium.launch(**_launch_opts())
        page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
        page.goto(url, wait_until="load")
        page.wait_for_function("() => typeof window.renderFrame === 'function'")
        page.evaluate("() => window.renderFrame(0)")
        # 页面里常是用 JS 新建的 Image（LOGO、纹理），不在 document.images 里，
        # 所以不能等 onload，只能给一段固定预热时间。
        page.wait_for_timeout(wait_ms)
        if logo:
            # 两种截法：canvas 是读画布像素（必须画进画布），其它后端是截页面（叠 DOM）。
            page.evaluate("""(a) => {
                const i = new Image(); i.src = a.uri;
                window.__pvkLogo = i;
                if (a.dom) {
                    const el = document.createElement('img');
                    el.src = a.uri;
                    el.style.cssText = 'position:fixed;right:' + a.right + 'px;top:' + a.top +
                        'px;width:' + a.w + 'px;opacity:.94;pointer-events:none;z-index:9999';
                    document.body.appendChild(el);
                }
            }""", {"uri": logo, "w": logo_w, "right": 60, "top": 54, "dom": not capture})
            page.wait_for_timeout(200)
        for i in todo:
            page.evaluate("(t) => window.renderFrame(t)", i / fps)
            if logo and capture:
                page.evaluate("""(a) => {
                    const im = window.__pvkLogo;
                    if (!im || !im.complete) return;
                    const cv = document.querySelector('canvas');
                    const ctx = cv.getContext('2d');
                    const w = a.w, h = w * im.naturalHeight / im.naturalWidth;
                    ctx.save(); ctx.globalAlpha = .94;
                    ctx.drawImage(im, cv.width - a.right - w, a.top, w, h);
                    ctx.restore();
                }""", {"w": logo_w, "right": 60, "top": 54})
            dst = out / f"f{i:05d}.jpg"
            if capture:
                # Pull pixels straight off the canvas: one JS round-trip instead
                # of a full-page compositor screenshot.
                data = page.evaluate("(q) => window.captureFrame(q)", quality / 100)
                dst.write_bytes(base64.b64decode(data.split(",", 1)[1]))
            else:
                page.screenshot(type="jpeg", quality=quality,
                                clip={"x": 0, "y": 0, "width": width, "height": height},
                                path=str(dst))
        browser.close()
    return len(todo)


def _render_parallel(url, todo, frames_dir, width, height, fps, quality, workers, verbose, capture,
                     wait_ms=800, logo="", logo_w=190) -> int:
    """Split the range across processes. Useful only when cores are idle."""
    import multiprocessing as mp
    from concurrent.futures import ProcessPoolExecutor

    ctx = mp.get_context("spawn")
    n = max(2, min(workers, len(todo)))
    chunks = [todo[k::n] for k in range(n)]  # interleaved, so every worker sees the whole timeline
    jobs = [(url, c, str(frames_dir), width, height, fps, quality, False, capture, wait_ms,
             logo, logo_w) for c in chunks if c]
    total = 0
    t0 = time.time()
    with ProcessPoolExecutor(max_workers=len(jobs), mp_context=ctx) as ex:
        for fut in [ex.submit(_render_range, j) for j in jobs]:
            total += fut.result()
            if verbose:
                el = time.time() - t0
                print(f"  {total}/{len(todo)}  {el:.1f}s  {total / el:.1f} fps", flush=True)
    return total


def _coverage(url: str, timeline: dict) -> dict | None:
    """Ask the page which stretches of the timeline no scene covers.

    Catching this before rendering costs one page load. Catching it after
    means scrubbing a finished MP4 for a blank plate, or worse, shipping it:
    a forgotten scene renders as background only, with no error anywhere.
    """
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        browser = p.chromium.launch(**_launch_opts())
        page = browser.new_page()
        page.goto(url, wait_until="load")
        page.wait_for_function("() => typeof window.renderFrame === 'function'")
        res = page.evaluate(
            "(tl) => (window.PVK && PVK.coverage) ? PVK.coverage(tl) : null",
            timeline or {},
        )
        browser.close()
    return res


def _report_coverage(res: dict | None) -> None:
    if not res:
        return
    gaps = res.get("gaps") or []
    if not gaps:
        print(f"coverage  ok  {res.get('covered')}s / {res.get('total')}s")
        return
    print(f"coverage  {len(gaps)} GAP(S) — no scene draws these stretches:")
    for g in gaps:
        who = ("lines " + ",".join(str(i) for i in g["lines"])) if g["lines"] else "no line"
        print(f"    {g['from']:8.2f}s → {g['to']:8.2f}s  ({g['dur']:.2f}s)  {who}")
    print("    a gap is fine if intentional; otherwise add a scene or widen a neighbour.")
    print("    silence the check with --no-check")


def render(
    scene_dir: str | os.PathLike,
    out_dir: str | os.PathLike,
    backend: str = "canvas",
    width: int = 1080,
    height: int = 1920,
    fps: int = 24,
    total: float | None = None,
    timeline_path: str | os.PathLike | None = None,
    quality: int = 92,
    frames: list[int] | None = None,
    bg: str | None = None,
    theme: dict | None = None,
    workers: int = 1,
    verbose: bool = True,
    html: str | os.PathLike | None = None,
    wait_ms: int = 800,
    logo: str = "auto",
    logo_w: int = 190,
    logo_tone: str = "auto",
    check: bool = True,
) -> int:
    from playwright.sync_api import sync_playwright

    scene_dir = Path(scene_dir)
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    frames_dir = out_dir / "frames"
    frames_dir.mkdir(exist_ok=True)

    timeline = {}
    if timeline_path and Path(timeline_path).exists():
        timeline = json.loads(Path(timeline_path).read_text(encoding="utf-8"))
    if total is None:
        total = (timeline or {}).get("total")
    if total is None:
        raise SystemExit("need --total (seconds) or a --timeline that carries total")

    if bg is None:
        bg = (theme or {}).get("bg") or "#101010"
    if backend == "html":
        # 自带页面：只要页面暴露 renderFrame(t)，就直接截图。
        # 用于复现旧片（HTML 模板渲染器），不要求 PVK 运行时。
        page = Path(html) if html else scene_dir / "render_final.html"
        if not page.exists():
            raise SystemExit(f"html backend needs a page with renderFrame(t): {page}")
        build = page.parent
        srv, url = serve(build, page.name)
        capture = False
    else:
        build = prepare(scene_dir, out_dir, backend, width, height, fps, bg, theme or {}, timeline)
        srv, url = serve(build)
        capture = backend == "canvas"

    use_logo = logo == "on" or (logo == "auto" and backend != "html")
    tone = logo_tone
    if tone == "auto":
        tone = "dark" if _lum(bg) > 0.55 else "light"
    logo_img = logo_uri("logo_dark.png" if tone == "dark" else "logo.png", logo_w) if use_logo else ""

    todo = frames if frames else list(range(int(round(total * fps))))
    todo.sort()

    if check and backend != "html" and verbose:
        try:
            _report_coverage(_coverage(url, timeline))
        except Exception as e:  # never let the self-check block a render
            print(f"coverage  check skipped ({type(e).__name__}: {e})")

    t0 = time.time()
    done = 0
    try:
        if workers > 1 and len(todo) > 8:
            done = _render_parallel(url, todo, frames_dir, width, height, fps, quality,
                                    workers, verbose, capture, wait_ms, logo_img, logo_w)
        else:
            done = _render_range((url, todo, str(frames_dir), width, height, fps, quality, verbose,
                                  capture, wait_ms, logo_img, logo_w))
    finally:
        srv.shutdown()

    if verbose:
        el = time.time() - t0
        print(f"frames: {done} in {el:.1f}s ({done / max(el, 0.1):.1f} fps) -> {frames_dir}")
    return done
