#!/usr/bin/env python3
"""snap.py · 给小窗引述截一张网页源图。

    python3 snap.py https://www.nasa.gov/mission/apollo-8/ assets/shot_apollo8.png
    python3 snap.py <url> <out.png> --w 1280 --h 900 --wait 6000

只做两件事：等页面稳住、把饼干条/弹窗/吸顶导航摘掉，再按视口截图。
图放进 assets/ 后，scene.js 里 pagePlan 的 kind:"img" 用 fx/fy 决定多出来的部分留哪边。
"""

import argparse
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from pvk.render import find_chromium  # noqa: E402

HIDE = """
() => {
  const sels = ['#onetrust-consent-sdk', '[id*="cookie"]', '[class*="cookie"]',
    '[id*="Cookie"]', '[class*="consent"]', '[id*="gdpr"]', 'dialog'];
  sels.forEach(s => document.querySelectorAll(s).forEach(e => e.remove()));
  document.querySelectorAll('header').forEach(h => {
    if (getComputedStyle(h).position === 'fixed') h.style.display = 'none';
  });
}
"""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("url")
    ap.add_argument("out")
    ap.add_argument("--w", type=int, default=1280)
    ap.add_argument("--h", type=int, default=900)
    ap.add_argument("--wait", type=int, default=6000, help="ms after load before shooting")
    a = ap.parse_args()

    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(
            executable_path=find_chromium(),
            headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars",
                  "--force-device-scale-factor=1"],
        )
        pg = b.new_page(viewport={"width": a.w, "height": a.h}, device_scale_factor=1)
        pg.goto(a.url, wait_until="domcontentloaded", timeout=45000)
        pg.wait_for_timeout(a.wait)
        pg.evaluate(HIDE)
        pg.wait_for_timeout(600)
        pg.screenshot(path=str(out))
        print(f"snap -> {out}  ({pg.title()[:60]})")
        b.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())