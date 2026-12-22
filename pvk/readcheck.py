"""验读闸：屏幕上每一块字，必须停够人能读完的时间。

标准借自 lemo-opuscar 的 readcheck（几个版本捶出来的数，不是拍的）：
    停留 ≥ 中文字数 ÷ 4.5 + 其它非空白字符 ÷ 15 + 1.5 秒，且不低于 1.5 秒。
但量法不抄它的 TEXTS(t) 契约——那要求每个场景自己维护一份文字框清单。
我们的字都经 PVK 的 D.text 画出来，kit.js 在渲帧时顺手把框记下（PVK.lastTexts()），
场景一行都不用改。字幕不进日志：它停多久由 timeline 说话定，audit 另管。

限制（照实说）：打字机效果每帧是半截字，会被当成很多块短命字判 BAD；
这种场景整段出现时，改用「整块字从写完那刻起算」，别直接拿这命令压。
真正不让人读全的字（路牌、片尾小字），画的时候传 `read: false`。

退出码：0 全过；1 有字停不够或从没完整进画；2 没量成（页面没接 PVK 运行时 / 全程没有字）。
"""

from __future__ import annotations

import json
import tempfile
import unicodedata

STEP = 0.04
CJK_CPS = 4.5
LATIN_CPS = 15.0
PAD = 1.5
MIN_HOLD = 1.5
MIN_ALPHA = 0.85


def _is_cjk(ch: str) -> bool:
    o = ord(ch)
    return (
        0x3040 <= o <= 0x30FF      # 假名
        or 0x3400 <= o <= 0x9FFF   # 汉字（含扩展 A）
        or 0xF900 <= o <= 0xFAFF   # 兼容汉字
        or 0xAC00 <= o <= 0xD7AF   # 谚文
    )


def need_time(text: str) -> float:
    cjk = other = 0
    for ch in text:
        if ch.isspace():
            continue
        if _is_cjk(ch):
            cjk += 1
        else:
            other += 1
    return max(MIN_HOLD, cjk / CJK_CPS + other / LATIN_CPS + PAD)


def check(
    scene_dir,
    backend: str = "canvas",
    width: int = 1080,
    height: int = 1920,
    fps: int = 24,
    total: float | None = None,
    timeline_path=None,
    bg: str | None = None,
    theme: dict | None = None,
    step: float = STEP,
    cjk_cps: float = CJK_CPS,
    latin_cps: float = LATIN_CPS,
    pad: float = PAD,
    min_hold: float = MIN_HOLD,
    min_alpha: float = MIN_ALPHA,
    wait_ms: int = 800,
) -> int:
    from pathlib import Path

    from . import render as render_mod

    scene_dir = Path(scene_dir)
    timeline = {}
    if timeline_path and Path(timeline_path).exists():
        timeline = json.loads(Path(timeline_path).read_text(encoding="utf-8"))
    if total is None:
        total = (timeline or {}).get("total")
    if total is None:
        raise SystemExit("readcheck: need --total (seconds) or a --timeline that carries total")

    bg = bg or (theme or {}).get("bg") or "#101010"
    tmp = tempfile.mkdtemp(prefix="pvk_readcheck_")
    srv = None
    try:
        if backend == "html":
            from .render import serve

            page_path = scene_dir / "render_final.html"
            srv, url = serve(page_path.parent, page_path.name)
        else:
            build = render_mod.prepare(scene_dir, Path(tmp), backend, width, height, fps, bg, theme or {}, timeline)
            srv, url = render_mod.serve(build)

        from playwright.sync_api import sync_playwright

        with sync_playwright() as p:
            browser = p.chromium.launch(**render_mod._launch_opts())
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
            page.goto(url, wait_until="load")
            page.wait_for_function("() => typeof window.renderFrame === 'function'")
            page.evaluate("() => window.renderFrame(0)")
            page.wait_for_timeout(wait_ms)
            has = page.evaluate("() => !!(window.PVK && PVK.recordTexts)")
            if not has:
                browser.close()
                print("readcheck: NOT CHECKED — 页面没有接 PVK 运行时（html 后端 / 旧页面没有字框日志）。这不算通过。")
                return 2
            frames = page.evaluate(
                """([dur, step, minA]) => {
                    const out = [];
                    PVK.recordTexts(true);
                    for (let t = 0; t <= dur + 1e-9; t += step) {
                        window.renderFrame(Math.min(t, dur));
                        out.push([Math.round(t * 1000) / 1000,
                            PVK.lastTexts().filter(b => (b.a == null ? 1 : b.a) >= minA)
                                .map(b => [b.text, b.x0, b.y0, b.x1, b.y1])]);
                    }
                    return out;
                }""",
                [float(total), float(step), float(min_alpha)],
            )
            browser.close()
    finally:
        if srv is not None:
            srv.shutdown()

    # —— 聚合：同一块字，只算第一次连续在画面里露全的那一段 ——
    seen: dict[str, dict] = {}
    partial: dict[str, dict] = {}

    def _need(text: str) -> float:
        cjk = other = 0
        for ch in text:
            if ch.isspace():
                continue
            if _is_cjk(ch):
                cjk += 1
            else:
                other += 1
        return max(min_hold, cjk / cjk_cps + other / latin_cps + pad)

    any_text = False
    for t, blocks in frames:
        t2 = min(t + step, float(total))
        vis = set()
        for text, x0, y0, x1, y1 in blocks:
            any_text = True
            key = text
            if not (x0 >= 0 and y0 >= 0 and x1 <= width and y1 <= height):
                partial.setdefault(key, {"text": text, "t0": t})
                continue
            vis.add(key)
            s = seen.get(key)
            if s is None:
                s = seen[key] = {"text": text, "t0": t, "run": 0.0, "done": False}
            if not s["done"]:
                s["run"] = t2 - s["t0"]
        for k, s in seen.items():
            if k not in vis:
                s["done"] = True
    for k in list(partial):
        if k in seen:
            del partial[k]

    if not any_text:
        print("readcheck: NOT CHECKED — 全程没有画过任何字（或全被 min-alpha 滤掉了）。这不算通过。")
        return 2

    bad = 0
    for s in seen.values():
        n = _need(s["text"])
        ok = s["run"] >= n - 1e-6
        if not ok:
            bad += 1
        print(
            f"{'OK ' if ok else 'BAD'}  at {s['t0']:6.2f}s  {len(''.join(s['text'].split())):3d} chars  "
            f"need {n:5.2f}s  got {s['run']:5.2f}s  {json.dumps(s['text'][:28], ensure_ascii=False)}"
        )
    for s in partial.values():
        bad += 1
        print(f"BAD  at {s['t0']:6.2f}s  never fully visible (box outside frame)  {json.dumps(s['text'][:28], ensure_ascii=False)}")

    print(f"readcheck: {len(seen)} blocks, {len(seen) - (bad - len(partial))} OK, {bad} BAD  "
          f"(cjk {cjk_cps}/s, latin {latin_cps}/s, pad {pad}s, min {min_hold}s)")
    return 1 if bad else 0