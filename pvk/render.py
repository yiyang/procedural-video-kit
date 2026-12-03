"""Render a scene to a frame sequence.

The only contract a renderer must satisfy is `window.renderFrame(t)` drawing the
complete picture for time *t* (seconds). Because each frame is computed from
scratch and never from the previous frame, frames are independent: you can
render out of order, re-render a single shot, or split the range across
processes without touching the timeline.
"""

from __future__ import annotations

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
    bg: str = "#101010",
    theme: dict | None = None,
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

    build = prepare(scene_dir, out_dir, backend, width, height, fps, bg, theme or {}, timeline)
    srv, url = serve(build)

    todo = frames if frames else list(range(int(round(total * fps))))
    todo.sort()

    chrome = find_chromium()
    launch = {"headless": True}
    if chrome:
        launch["executable_path"] = chrome
    launch["args"] = [
        "--disable-dev-shm-usage",
        "--no-sandbox",
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
    ]

    t0 = time.time()
    done = 0
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(**launch)
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
            page.goto(url, wait_until="load")
            page.wait_for_function("() => typeof window.renderFrame === 'function'")
            # fonts and any first-paint warm-up
            page.evaluate("() => window.renderFrame(0)")
            page.wait_for_timeout(150)

            for i in todo:
                t = i / fps
                page.evaluate("(t) => window.renderFrame(t)", t)
                dst = frames_dir / f"f{i:05d}.jpg"
                page.screenshot(
                    type="jpeg",
                    quality=quality,
                    clip={"x": 0, "y": 0, "width": width, "height": height},
                    path=str(dst),
                )
                done += 1
                if verbose and done % 200 == 0:
                    el = time.time() - t0
                    print(f"  {done}/{len(todo)}  {el:.1f}s  {done / el:.1f} fps", flush=True)
            browser.close()
    finally:
        srv.shutdown()

    if verbose:
        el = time.time() - t0
        print(f"frames: {done} in {el:.1f}s ({done / max(el, 0.1):.1f} fps) -> {frames_dir}")
    return done
