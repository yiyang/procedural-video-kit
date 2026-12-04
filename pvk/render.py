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


def serve(directory: Path) -> tuple[ThreadingHTTPServer, str]:
    handler = lambda *a, **kw: _QuietHandler(*a, directory=str(directory), **kw)
    srv = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f"http://127.0.0.1:{srv.server_address[1]}/index.html"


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

    url, todo, out, width, height, fps, quality, verbose, capture = job
    out = Path(out)
    with sync_playwright() as p:
        browser = p.chromium.launch(**_launch_opts())
        page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
        page.goto(url, wait_until="load")
        page.wait_for_function("() => typeof window.renderFrame === 'function'")
        page.evaluate("() => window.renderFrame(0)")
        page.wait_for_timeout(120)
        for i in todo:
            page.evaluate("(t) => window.renderFrame(t)", i / fps)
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


def _render_parallel(url, todo, frames_dir, width, height, fps, quality, workers, verbose, capture) -> int:
    """Split the range across processes. Useful only when cores are idle."""
    import multiprocessing as mp
    from concurrent.futures import ProcessPoolExecutor

    ctx = mp.get_context("spawn")
    n = max(2, min(workers, len(todo)))
    chunks = [todo[k::n] for k in range(n)]  # interleaved, so every worker sees the whole timeline
    jobs = [(url, c, str(frames_dir), width, height, fps, quality, False, capture) for c in chunks if c]
    total = 0
    t0 = time.time()
    with ProcessPoolExecutor(max_workers=len(jobs), mp_context=ctx) as ex:
        for fut in [ex.submit(_render_range, j) for j in jobs]:
            total += fut.result()
            if verbose:
                el = time.time() - t0
                print(f"  {total}/{len(todo)}  {el:.1f}s  {total / el:.1f} fps", flush=True)
    return total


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
    build = prepare(scene_dir, out_dir, backend, width, height, fps, bg, theme or {}, timeline)
    srv, url = serve(build)

    todo = frames if frames else list(range(int(round(total * fps))))
    todo.sort()

    t0 = time.time()
    done = 0
    try:
        if workers > 1 and len(todo) > 8:
            done = _render_parallel(url, todo, frames_dir, width, height, fps, quality,
                                    workers, verbose, backend == "canvas")
        else:
            done = _render_range((url, todo, str(frames_dir), width, height, fps, quality, verbose,
                                  backend == "canvas"))
    finally:
        srv.shutdown()

    if verbose:
        el = time.time() - t0
        print(f"frames: {done} in {el:.1f}s ({done / max(el, 0.1):.1f} fps) -> {frames_dir}")
    return done
