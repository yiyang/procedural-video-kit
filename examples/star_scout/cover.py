#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""《开源星探》封面：3:4 竖版主封面（1080x1440，右上挂熊猫说说 LOGO）。

用法：python3 examples/star_scout/cover.py
底图只用真实素材：assets/argus_ui.png（官方 README 截图）与 assets/argus_logo.png。
背景色从正片抽帧采样校准：底 (6,10,21)，左上淡紫到 (31,33,84)，右下冷青到 (12,52,77)。
（早期 16:9 横版已弃用；栏目定稿为 9:16 竖屏，交付 3:4 封面，不再出无 LOGO 的横版封面。）
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ASSETS = HERE / "assets"
OUT = HERE / "work"
SK_ROOT = HERE.parents[1]

FONT_BLACK = "/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc"
FONT_BOLD = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
FONT_REG = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
FONT_MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"

BG = (6, 10, 21)
INK = (244, 248, 255)
BODY = (185, 199, 219)
CYAN = (61, 216, 255)
WARM = (255, 196, 107)
DIM = (122, 138, 160)


def font(path: str, size: int, index: int = 2) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size, index=index if path.endswith(".ttc") else 0)


def make_bg(W: int, H: int) -> Image.Image:
    """深墨蓝底 + 左上淡紫、右下冷青两团柔光（颜色按正片抽帧校准）。"""
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    img = np.zeros((H, W, 3), dtype=np.float32)
    img[:] = BG
    cx, cy, s = 0.02 * W, -0.02 * H, 0.30 * W
    g = np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * s * s)))
    img += g[..., None] * np.array([28, 25, 68], dtype=np.float32)
    cx, cy, s = 1.00 * W, 1.03 * H, 0.32 * W
    g = np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * s * s)))
    img += g[..., None] * np.array([8, 50, 66], dtype=np.float32)
    v = 1.0 - 0.10 * (((xx / W - 0.5) ** 2 + (yy / H - 0.5) ** 2) * 2.0)
    img *= v[..., None]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")


def rounded_mask(w: int, h: int, radius: int) -> Image.Image:
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), radius=radius, fill=255)
    return m


def paste_shot(canvas: Image.Image, shot_path: Path, box: tuple[int, int, int, int],
               radius: int, valign: str = "center") -> None:
    """把真实截图等比铺进圆角窗，带柔影和一圈青色细边。"""
    x, y, w, h = box
    src = Image.open(shot_path).convert("RGB")
    scale = max(w / src.width, h / src.height)
    src = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)
    l = (src.width - w) // 2
    t = 0 if valign == "top" else (src.height - h) // 2
    src = src.crop((l, t, l + w, t + h))
    mask = rounded_mask(w, h, radius)

    # 柔影
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    sh.paste((0, 0, 0, 200), (x + 6, y + 20), mask)
    sh = sh.filter(ImageFilter.GaussianBlur(max(6, round(w * 0.03))))
    canvas.alpha_composite(sh)
    # 截图
    win = src.convert("RGBA")
    win.putalpha(mask)
    canvas.alpha_composite(win, (x, y))
    # 细边（叠一层透明描边，不直接画在 RGB 上）
    ov = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(ov).rounded_rectangle((x, y, x + w, y + h), radius=radius,
                                         outline=(61, 216, 255, 105), width=max(2, w // 340))
    canvas.alpha_composite(ov)


def pill(d: ImageDraw.ImageDraw, x: int, y: int, text: str, f: ImageFont.FreeTypeFont,
         fg: tuple[int, int, int], tint: tuple[int, int, int], border: tuple[int, int, int] | None = None,
         padx: int | None = None, pady: int | None = None) -> int:
    """实心淡色胶囊（先按底色混出不透明填充色再画，避免 RGBA 透明覆盖问题）。"""
    padx = padx if padx is not None else f.size // 2
    pady = pady if pady is not None else max(8, f.size // 3)
    tw = int(d.textlength(text, font=f))
    h = f.size + pady * 2
    w = tw + padx * 2
    fill = tuple(round(BG[i] * 0.86 + tint[i] * 0.14) for i in range(3))
    d.rounded_rectangle((x, y, x + w, y + h), radius=h // 2, fill=fill,
                        outline=border, width=2 if border else 0)
    # 用 anchor 做视觉垂直居中
    d.text((x + padx, y + h // 2), text, font=f, fill=fg, anchor="lm")
    return x + w


def draw_rich(d: ImageDraw.ImageDraw, x: int, y: int, parts, f: ImageFont.FreeTypeFont) -> int:
    for text, color in parts:
        d.text((x, y), text, font=f, fill=color)
        x += int(d.textlength(text, font=f))
    return x


def build_wide() -> Path:
    S = 2
    W, H = 1920 * S, 1080 * S
    cv = make_bg(W, H).convert("RGBA")
    d = ImageDraw.Draw(cv)

    # 页眉：Argus 图标 + 名字 + 仓库路径；右侧栏目期号
    logo = Image.open(ASSETS / "argus_logo.png").convert("RGBA").resize((60 * S, 60 * S), Image.LANCZOS)
    cv.alpha_composite(logo, (96 * S, 60 * S))
    d = ImageDraw.Draw(cv)
    d.text((172 * S, 91 * S), "Argus", font=font(FONT_BLACK, 38 * S), fill=INK, anchor="lm")
    d.text((306 * S, 93 * S), "Ray-lea/Argus", font=font(FONT_MONO, 22 * S), fill=DIM, anchor="lm")
    ft_tag = font(FONT_BOLD, 26 * S)
    tw = int(d.textlength("开源星探 · 第 01 期", font=ft_tag)) + 52 * S
    pill(d, W - tw - 96 * S, 64 * S, "开源星探 · 第 01 期", ft_tag, CYAN, CYAN,
         border=(38, 120, 150), padx=26 * S, pady=13 * S)

    # 大标题三行（左栏宽 900，按 84px 排，绝不压到右侧截图）
    ft = font(FONT_BLACK, 84 * S)
    d.text((96 * S, 208 * S), "Windows 自带的", font=ft, fill=INK)
    d.text((96 * S, 314 * S), "任务管理器，", font=ft, fill=INK)
    draw_rich(d, 96 * S, 420 * S, [("被人", INK), ("重写", CYAN), ("了", INK)], ft)
    d.text((98 * S, 552 * S), "Rust 写的开源替代，两个月攒下三万八千星", font=font(FONT_BOLD, 33 * S), fill=BODY)

    # 实力数字
    fnum = font(FONT_BLACK, 104 * S)
    d.text((96 * S, 618 * S), "38,630", font=fnum, fill=INK)
    d.text((548 * S, 654 * S), "★ GitHub Stars", font=font(FONT_BOLD, 30 * S), fill=DIM)
    d.text((548 * S, 702 * S), "截至 12 月 27 日", font=font(FONT_REG, 24 * S), fill=DIM)
    x1 = pill(d, 98 * S, 788 * S, "本周 +11,506", font(FONT_BOLD, 28 * S), CYAN, CYAN,
              border=(38, 120, 150), padx=24 * S, pady=13 * S)
    pill(d, x1 + 18 * S, 788 * S, "免费 · 开源 · 无遥测", font(FONT_BOLD, 28 * S), WARM, WARM,
         border=(140, 108, 56), padx=24 * S, pady=13 * S)
    d.text((98 * S, 902 * S), "Windows 任务管理器重做版 · AGPL-3.0 开源", font=font(FONT_REG, 25 * S), fill=DIM)

    # 右侧真实界面截图
    paste_shot(cv, ASSETS / "argus_ui.png", (1020 * S, 196 * S, 806 * S, 610 * S), 26 * S)
    d = ImageDraw.Draw(cv)
    d.text((1020 * S, 834 * S), "界面来自仓库 README 实拍", font=font(FONT_REG, 24 * S), fill=DIM)

    out = cv.convert("RGB").resize((1920, 1080), Image.LANCZOS)
    p = OUT / "cover_16x9.png"
    out.save(p)
    return p


def build_tall() -> Path:
    S = 2
    W, H = 1080 * S, 1440 * S
    cv = make_bg(W, H).convert("RGBA")
    d = ImageDraw.Draw(cv)

    # 左上栏目标签；右上熊猫说说 LOGO（3:4 封面统一挂 LOGO）
    pill(d, 64 * S, 64 * S, "开源星探 · 第 01 期", font(FONT_BOLD, 26 * S), CYAN, CYAN,
         border=(38, 120, 150), padx=24 * S, pady=12 * S)
    plogo = Image.open(SK_ROOT / "assets" / "logo.png").convert("RGBA")
    lw = 240 * S
    plogo = plogo.resize((lw, round(plogo.height * lw / plogo.width)), Image.LANCZOS)
    cv.alpha_composite(plogo, (W - lw - 56 * S, 50 * S))
    d = ImageDraw.Draw(cv)

    # 项目名一行：图标 + Argus + 仓库路径
    logo = Image.open(ASSETS / "argus_logo.png").convert("RGBA").resize((76 * S, 76 * S), Image.LANCZOS)
    cv.alpha_composite(logo, (64 * S, 168 * S))
    d = ImageDraw.Draw(cv)
    fname = font(FONT_BLACK, 56 * S)
    d.text((158 * S, 206 * S), "Argus", font=fname, fill=INK, anchor="lm")
    nx = 158 * S + int(d.textlength("Argus", font=fname)) + 22 * S
    d.text((nx, 210 * S), "Ray-lea/Argus", font=font(FONT_MONO, 23 * S), fill=DIM, anchor="lm")

    # 大标题三行
    ft = font(FONT_BLACK, 116 * S)
    d.text((58 * S, 272 * S), "Windows", font=ft, fill=INK)
    d.text((58 * S, 400 * S), "任务管理器", font=ft, fill=INK)
    d.text((58 * S, 528 * S), "被人", font=ft, fill=INK)
    d.text((58 * S + int(d.textlength("被人", font=ft)), 528 * S), "重写", font=ft, fill=CYAN)
    d.text((58 * S + int(d.textlength("被人重写", font=ft)), 528 * S), "了", font=ft, fill=INK)

    # 副题
    d.text((64 * S, 696 * S), "Rust 写的开源替代 · 两个月 38,630 星", font=font(FONT_BOLD, 31 * S), fill=BODY)

    # 真实界面截图（取界面上半：标题栏 + 五条曲线 + 进程列）
    paste_shot(cv, ASSETS / "argus_ui.png", (64 * S, 770 * S, 952 * S, 430 * S), 26 * S, valign="top")
    d = ImageDraw.Draw(cv)

    # 底部实力数字条
    d.text((64 * S, 1228 * S), "38,630", font=font(FONT_BLACK, 58 * S), fill=INK)
    d.text((66 * S, 1308 * S), "★ GitHub Stars · 截至 12/27", font=font(FONT_BOLD, 22 * S), fill=DIM)
    x1 = pill(d, 396 * S, 1242 * S, "本周 +11,506", font(FONT_BOLD, 26 * S), CYAN, CYAN,
              border=(38, 120, 150), padx=22 * S, pady=12 * S)
    pill(d, x1 + 16 * S, 1242 * S, "免费 · 无遥测", font(FONT_BOLD, 26 * S), WARM, WARM,
         border=(140, 108, 56), padx=22 * S, pady=12 * S)

    out = cv.convert("RGB").resize((1080, 1440), Image.LANCZOS)
    p = OUT / "cover_3x4.png"
    out.save(p)
    return p


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    print(build_tall())