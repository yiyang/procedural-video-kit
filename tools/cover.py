#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""3:4 竖版封面（1080x1440）。

用法：
    python3 tools/cover.py work/frames/cover_frame.jpg --out work/cover.png \
        --title "马国成" --sub "静音解读" --tag "雍正王朝"

要点：
- 裁切框必须和正片裁切框一致，否则原片自带的字幕条会残留在封面上
  （这轮踩过：正片改了裁切、封面没改，而且两处变量名不一致导致替换没生效）
- 生成后一定要抽出来读图确认，别只看命令行
"""
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
FONT_BLACK = "/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc"


def font(size: int, black: bool = False) -> ImageFont.FreeTypeFont:
    for p in ([FONT_BLACK, FONT] if black else [FONT]):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("frame", help="底图（正片里最有戏的一帧）")
    ap.add_argument("--out", default="work/cover.png")
    ap.add_argument("--title", required=True)
    ap.add_argument("--sub", default="")
    ap.add_argument("--tag", default="")
    ap.add_argument("--crop", default="", help="源像素 W:H:X:Y，裁掉原片字幕条")
    ap.add_argument("--accent", default="#F5C451")
    ap.add_argument("--panel-y", type=float, default=0.62, help="底部文字区起始位置（0~1）")
    ap.add_argument("--logo", default="", help="栏目 LOGO（默认 assets/logo_dark.png，有就叠在右上角）")
    ap.add_argument("--no-logo", action="store_true", help="不叠栏目 LOGO")
    a = ap.parse_args()

    W, H = 1080, 1440
    src = Image.open(a.frame).convert("RGB")
    if a.crop:
        cw, ch, cx, cy = (int(v) for v in a.crop.split(":"))
        src = src.crop((cx, cy, cx + cw, cy + ch))

    # 等比铺满 3:4，多余部分居中裁掉
    scale = max(W / src.width, H / src.height)
    img = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)
    left = (img.width - W) // 2
    top = (img.height - H) // 2
    img = img.crop((left, top, left + W, top + H))

    # 底部压黑，保证字可读
    grad = Image.new("L", (1, H), 0)
    y0 = int(H * a.panel_y)
    for y in range(H):
        if y < y0:
            grad.putpixel((0, y), 0)
        else:
            u = (y - y0) / max(1, H - y0)
            grad.putpixel((0, y), int(235 * min(1.0, u * 1.6)))
    img = Image.composite(Image.new("RGB", (W, H), (6, 8, 12)), img, grad.resize((W, H)))

    d = ImageDraw.Draw(img)
    if a.tag:
        f = font(40)
        tw = d.textlength(a.tag, font=f)
        d.rounded_rectangle((72, 84, 72 + tw + 56, 84 + 76), radius=14, fill=a.accent)
        d.text((72 + 28, 84 + 14), a.tag, font=f, fill=(10, 12, 16))

    ft = font(168, black=True)
    # 标题自动缩到一行放得下
    while d.textlength(a.title, font=ft) > W - 144 and ft.size > 72:
        ft = font(ft.size - 8, black=True)
    d.text((72, H - 380), a.title, font=ft, fill=(255, 255, 255),
           stroke_width=6, stroke_fill=(0, 0, 0))

    d.rectangle((72, H - 176, 72 + 150, H - 164), fill=a.accent)
    if a.sub:
        fsub = font(64)
        while d.textlength(a.sub, font=fsub) > W - 144 and fsub.size > 34:
            fsub = font(fsub.size - 2)
        d.text((72, H - 140), a.sub, font=fsub, fill=(238, 242, 246))

    # 栏目 LOGO：3:4 封面统一带「熊猫说说」，默认用 assets/logo_dark.png（亮底用墨色版）
    if not a.no_logo:
        lp = Path(a.logo) if a.logo else Path(__file__).resolve().parent.parent / "assets" / "logo_dark.png"
        if lp.exists():
            lg = Image.open(lp).convert("RGBA")
            lw = 220
            lg = lg.resize((lw, round(lg.height * lw / lg.width)), Image.LANCZOS)
            alpha = lg.getchannel("A").point(lambda v: int(v * 0.88))
            lg.putalpha(alpha)
            img.paste(lg, (W - 52 - lg.width, 48), lg)
        else:
            print("logo not found:", lp)

    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    img.save(a.out)
    print("cover ->", a.out)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
