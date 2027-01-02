#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""数字人画中画（PiP）接入器 · 把 2D 数字人头部做成小圆气泡叠进任意 pvk 栏目场景

用法：
  python3 tools/dh_pip.py --timeline <某期 work/audio/timeline.json> --scene <该期场景目录> [--cx 916] [--cy 290] [--r 104] [--ring "#ffcf82"]

做的事：
  1. 用该期 timeline 调 examples/digital_human/make_scene.py 的同一套口径，生成口型逐帧权重 + 眨眼/点头/挑眉时刻；
  2. 把数字人贴片复制到 <scene>/assets/dh/；
  3. 把运行时（含数据）自动注入 <scene>/scene.js 顶部的 DH_PIP 标记块里，并用 PVK.layer 挂在最上层；
     幂等：重复运行只替换标记块，不改 scene.js 其他内容。
成片渲染：照常 pvk render → pvk compose（24/30fps 都行，权重按 24fps 采样后线性插值）。
"""
import argparse, json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
DH_ROOT = os.path.join(REPO, "examples", "digital_human")
ASSETS = os.path.join(DH_ROOT, "assets")
MAKE_SCENE = os.path.join(DH_ROOT, "make_scene.py")

MARK_B = "// ==== DH_PIP_BEGIN ===="
MARK_E = "// ==== DH_PIP_END ===="

RUNTIME = r'''
(function () {
  const META = __META__;
  const FRAMES = __FRAMES__;
  const BLINKS = __BLINKS__;
  const NODS = __NODS__;
  const BROWS = __BROWS__;
  const OPT = __OPT__;
  const FPS0 = 24, BLINK_D = 0.16, BLINK_RAMP = 0.05;
  const ASSETS = "assets/dh/";

  function im(p) { const i = new Image(); i.src = p; return i; }
  const BASE = im(ASSETS + "base.png");
  const MOUTHS = {};
  for (const k in META.mouths) MOUTHS[k] = im(ASSETS + META.mouths[k].file);
  const EYEH = im(ASSETS + META.exprs.eyes_half.file);
  const EYEC = im(ASSETS + META.exprs.eyes_closed.file);
  const BROW = im(ASSETS + META.exprs.brow_raise.file);

  function weightsAt(t) {
    const x = t * FPS0;
    const n = FRAMES.length;
    const i0 = Math.max(0, Math.min(n - 1, Math.floor(x)));
    const i1 = Math.min(n - 1, i0 + 1);
    const f = Math.max(0, Math.min(1, x - i0));
    const out = {};
    for (const it of FRAMES[i0]) out[it[0]] = (out[it[0]] || 0) + it[1] * (1 - f);
    if (f > 0.001) for (const it of FRAMES[i1]) out[it[0]] = (out[it[0]] || 0) + it[1] * f;
    return out;
  }
  function blinkC(t) {
    let a = 0;
    for (const b of BLINKS) {
      const u = t - b;
      if (u >= 0 && u < BLINK_D) a = Math.max(a, Math.min(1, u / BLINK_RAMP, (BLINK_D - u) / BLINK_RAMP));
    }
    return Math.max(0, Math.min(1, a));
  }
  function nodAt(t) {
    let v = 0;
    for (const s of NODS) {
      const u = t - s;
      if (u >= 0 && u < 0.8) v += 0.9 * Math.exp(-u * 7) * Math.sin(u * 11);
    }
    return v;
  }
  function browAt(t) {
    let a = 0;
    for (const s of BROWS) {
      const u = t - s;
      if (u >= 0 && u < 0.7) a = Math.max(a, 0.34 * Math.min(1, u / 0.06) * Math.exp(-Math.max(0, u - 0.06) * 5));
    }
    return a;
  }

  function draw(ctx, t) {
    if (!OPT.on) return;
    const cx = OPT.cx, cy = OPT.cy, r = OPT.r, cr = OPT.crop; // crop=[x0,y0,side]
    const S = 2 * r / cr[2];
    ctx.save();
    // 气泡底影
    if (OPT.shadow) {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r + 1.5, 0, Math.PI * 2);
      ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#0b0b0b"; ctx.fill();
      ctx.restore();
    }
    // 圆形裁切
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.save();
    ctx.translate(cx - r, cy - r);
    ctx.scale(S, S);
    ctx.translate(-cr[0], -cr[1]);
    // 微动：呼吸 / 侧晃 / 点头（幅度与正片一致，按源图坐标）
    const mcx = cr[0] + cr[2] * 0.5, mcy = cr[1] + cr[2] * 0.5;
    const breath = Math.sin((2 * Math.PI * t) / 5.4);
    const sway = Math.sin((2 * Math.PI * t) / 11 + 0.6);
    ctx.translate(mcx + 0.6 * sway, mcy + 0.5 * breath + nodAt(t) * 0.9);
    ctx.rotate(0.0007 * sway);
    ctx.scale(1 + 0.0012 * breath, 1 + 0.0012 * breath);
    ctx.translate(-mcx, -mcy);

    ctx.drawImage(BASE, 0, 0, META.size[0], META.size[1]);

    const ba = browAt(t);
    if (ba > 0.003) {
      ctx.globalAlpha = ba;
      const p = META.exprs.brow_raise;
      ctx.drawImage(BROW, p.x, p.y, p.w, p.h);
      ctx.globalAlpha = 1;
    }

    const mix = weightsAt(t);
    let sum = mix["closed"] || 0;
    for (const st in mix) {
      if (st === "closed") continue;
      const w = mix[st];
      const p = META.mouths[st];
      if (!p || w <= 0.002) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, w / (sum + w)));
      ctx.drawImage(MOUTHS[st], p.x, p.y, p.w, p.h);
      sum += w;
    }
    ctx.globalAlpha = 1;

    const bc = blinkC(t);
    if (bc > 0.003) {
      const ph = META.exprs.eyes_half, pc = META.exprs.eyes_closed;
      if (bc <= 0.5) {
        ctx.globalAlpha = bc * 2;
        ctx.drawImage(EYEH, ph.x, ph.y, ph.w, ph.h);
      } else {
        ctx.globalAlpha = 1;
        ctx.drawImage(EYEH, ph.x, ph.y, ph.w, ph.h);
        ctx.globalAlpha = bc * 2 - 1;
        ctx.drawImage(EYEC, pc.x, pc.y, pc.w, pc.h);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // 圆环
    if (OPT.ringW > 0) {
      ctx.beginPath(); ctx.arc(cx, cy, r - OPT.ringW * 0.5, 0, Math.PI * 2);
      ctx.lineWidth = OPT.ringW; ctx.strokeStyle = OPT.ring; ctx.stroke();
    }
    ctx.restore();
  }

  if (window.PVK && PVK.layer) PVK.layer(function (D, t) { draw(D.ctx, t); });
  window.DH_PIP = { draw: draw, opt: OPT };
})();
'''


def extract(js, pat):
    m = re.search(pat, js, re.S)
    if not m:
        raise SystemExit("解析 make_scene 输出失败: " + pat)
    return json.loads(m.group(1))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timeline", required=True)
    ap.add_argument("--scene", required=True)
    ap.add_argument("--cx", type=float, default=916)
    ap.add_argument("--cy", type=float, default=290)
    ap.add_argument("--r", type=float, default=104)
    ap.add_argument("--ring", default="rgba(243,234,216,0.92)")
    ap.add_argument("--ring-w", type=float, default=3)
    ap.add_argument("--crop", default="297,307,760", help="x0,y0,side（源图 1248x1664 坐标系）")
    ap.add_argument("--base", default=None, help="底图文件（默认优先用 assets/base_studio.png 素色影棚底，没有再用 base.png）")
    ap.add_argument("--off", action="store_true", help="只写数据不挂载（关掉画中画）")
    a = ap.parse_args()

    scene_dir = os.path.abspath(a.scene)
    timeline = os.path.abspath(a.timeline)
    crop = [float(x) for x in a.crop.split(",")]
    assert len(crop) == 3 and crop[2] > 0

    # 1) 用同一套 make_scene 口径生成 FRAMES / BLINKS / NODS / BROWS
    tmp = tempfile.mkdtemp(prefix="dhpip_")
    try:
        os.makedirs(os.path.join(tmp, "audio"))
        shutil.copy(timeline, os.path.join(tmp, "audio", "timeline.json"))
        os.symlink(ASSETS, os.path.join(tmp, "assets"))
        r = subprocess.run([sys.executable, MAKE_SCENE, tmp], capture_output=True, text=True)
        if r.returncode != 0:
            print(r.stdout); print(r.stderr); raise SystemExit("make_scene 失败")
        js = open(os.path.join(tmp, "scene.js"), encoding="utf-8").read()
        frames = extract(js, r"const FRAMES = (\[.*?\]);")
        blinks = extract(js, r"const BLINKS = (\[.*?\]);")
        nods = extract(js, r"const NODS = (\[.*?\]);")
        brows = extract(js, r"const BROWS = (\[.*?\]);")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    meta = json.load(open(os.path.join(ASSETS, "meta.json"), encoding="utf-8"))

    # 2) 复制贴片到 <scene>/assets/dh/
    out_dir = os.path.join(scene_dir, "assets", "dh")
    os.makedirs(out_dir, exist_ok=True)
    studio = os.path.join(ASSETS, "base_studio.png")
    base_src = os.path.abspath(a.base) if a.base else (studio if os.path.exists(studio) else os.path.join(ASSETS, "base.png"))
    shutil.copy(base_src, os.path.join(out_dir, "base.png"))
    for fn in [p["file"] for p in meta["mouths"].values()] + [p["file"] for p in meta["exprs"].values()]:
        shutil.copy(os.path.join(ASSETS, fn), os.path.join(out_dir, fn))

    # 3) 生成运行时并注入 scene.js
    opt = {"cx": a.cx, "cy": a.cy, "r": a.r, "ring": a.ring, "ringW": a.ring_w, "crop": crop,
           "shadow": True, "on": not a.off}
    block = RUNTIME
    block = block.replace("__META__", json.dumps(meta, ensure_ascii=False))
    block = block.replace("__FRAMES__", json.dumps(frames, ensure_ascii=False))
    block = block.replace("__BLINKS__", json.dumps(blinks))
    block = block.replace("__NODS__", json.dumps(nods))
    block = block.replace("__BROWS__", json.dumps(brows))
    block = block.replace("__OPT__", json.dumps(opt, ensure_ascii=False))
    block = MARK_B + "\n" + block.strip() + "\n" + MARK_E + "\n"

    scene_js = os.path.join(scene_dir, "scene.js")
    src = open(scene_js, encoding="utf-8").read()
    src = re.sub(r"// ==== DH_PIP_BEGIN ====.*?// ==== DH_PIP_END ====\n?", "", src, flags=re.S)
    open(scene_js, "w", encoding="utf-8").write(block + src)
    # 备份一份运行时文本，方便排查
    open(os.path.join(out_dir, "dh_pip.js"), "w", encoding="utf-8").write(block)

    print(f"PiP 接入完成：{scene_dir}")
    print(f"  底图 {os.path.basename(base_src)}，贴片 {len(meta['mouths'])+len(meta['exprs'])} 张 → assets/dh/；权重 {len(frames)} 帧；眨眼 {len(blinks)} 次")
    print(f"  圆心 ({a.cx},{a.cy}) 半径 {a.r} 圆环 {a.ring} 裁切 {crop}")
    print("  下一步照常：pvk render . --out work/frames --timeline … → pvk compose → pvk qc")


if __name__ == "__main__":
    main()
