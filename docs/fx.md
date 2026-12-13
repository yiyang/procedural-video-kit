# PVK.fx — 高审美视觉语言（Canvas 2D）

`runtime/kit.js` 末尾挂载的可选高级绘制层。全部基于六个基础原语实现，**不改原语默认行为**，老场景逐像素兼容。主要用于科技感/数据类口播片，把"高级感"从纯矢量提升到接近参考站的质感，且**无需 GPU**（这台云宿主无 GPU 也能跑，实测 1.6 fps 试渲染，全片远快于 WebGL）。

设计灵感来自 `审美参考库/`（Apple/Linear/Stripe/Awwwards 首屏截图的共性：辉光、玻璃、渐变、粒子、弹性动效、海报大字）。

## 配色 token

```js
const P = PVK.fx.palette.cosmic;  // midnight | aurora | gold | cosmic | crimson
// P = { bg, ink, sub, accent, warm }
PVK.init({ bg: P.bg, ... });
```

五套预设，每套 = 深底 + 中性文字 + 单一强调色 + 一个暖色点缀。**一幕只用一种强调色**是从 Linear/Apple 学到的纪律——比五颜六色高级。

## API

### `PVK.fx.grad(D, x0,y0, x1,y1, stops)` → CanvasGradient
线性渐变工厂，结果可直接传给任何 `fill:` 选项。`stops = [[0,color],[0.5,color],[1,color]]`。SVG 后端降级为纯色。

### `PVK.fx.glass(D, x,y,w,h, opts)` — 玻璃拟态卡片
半透明底 + 发丝边框 + 顶部柔光 + 柔和投影。opts: `radius, fill, border, borderWidth, shadow, shadowBlur, shadowY, opacity`。
```js
PVK.fx.glass(D, 90, 720, 900, 300, { fill:"rgba(18,26,48,0.55)", border:"rgba(253,215,85,0.35)" });
```

### `PVK.fx.glowText(D, str, x,y, opts)` — 辉光文字
包一层 `shadowBlur` 并画两遍做 bloom，保留描边保证可读。在普通 text opts 基础上加 `glow`（blur 半径）、`glowColor`。
```js
PVK.fx.glowText(D, "标题", 540, 500, { size:120, color:"#fff", glow:26, glowColor:accent, weight:800 });
```

### `PVK.fx.orb(D, x,y,r, color, opts)` — 辉光球/节点
径向渐变光晕 + 实心核。适合问号球、数据节点、状态点。opts: `spread, core, opacity, stroke`。

### `PVK.fx.glowLine(D, pts, color, opts)` — 辉光线
先画一条暗宽描边做 bloom，再画亮细线。pts 是 `[[x,y],...]`。opts: `width, opacity, dash`。

### `PVK.fx.particles(D, t, opts)` — 粒子氛围衬底
确定性粒子场（位置由 index+time 算出，无状态、逐帧稳定），可做背景/转场。opts: `count, color, size, opacity, glow, drift`。**放在场景最前面画**（衬底）。

### `PVK.fx.bar(D, x,y,w, label, value, max, color, opts)` — 动态条（bar chart race）
标签 + 圆角进度条 + 数值。`opts.progress` 用 `PVK.at()` 驱动可做增长动画，`opts.gradient:true` 开渐变填充。

### `PVK.fx.poster(D, cx,y, big, sub, opts)` — 海报式落版
一个巨幅关键词 + 一条细横线 + 一行小副标。片头/章节标题/落版用，冲击力来自"大字 + 单色 + 留白"。opts: `size, color, glow, tracking, subSize, subColor, ruleWidth, ruleProgress`。

### `PVK.fx.scrim(D, x,y,w,h, opacity)` — 底部压暗
垂直渐变遮罩，让字幕/卡片在复杂底图上可读。Canvas only。

### 辅助
- `PVK.rgba(color, alpha)` / `PVK.mix(a, b, u)` — 颜色处理
- 新缓动：`PVK.E.outElastic`、`PVK.E.outQuad`、`PVK.E.inOutSine`（叠加在原有 outCubic/outBack/outExpo 等之上）

## 向后兼容铁律

1. **绝不修改** `CanvasPainter.prototype.{clear,rect,line,circle,poly,text}` 的默认行为——所有老片依赖它们。
2. fx 全部是**可选调用**，不调用则画面与升级前完全一致。
3. SVG 后端对 ctx 特效（shadow/gradient）做优雅降级，不报错。

## 样板

`examples/fx_demo_scene/scene.js` 是 6 秒完整演示（海报大字/玻璃卡/渐变条/辉光线/动态条/粒子/辉光球/scrim），可直接复制改造。

```bash
python3 -c "from pvk.cli import main; import sys; sys.exit(main(['render','examples/fx_demo_scene','--out','/tmp/fx','--backend','canvas','--total','6','--list','60']))"
```
