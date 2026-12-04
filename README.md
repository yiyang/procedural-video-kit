# procedural-video-kit

**把一份口播稿，变成一条信息看得清的视频。全程由代码绘制，不调用任何图像生成模型。**

面向知识、财经、历史地理类的竖屏口播：句子一句句配音、时间轴精确到毫秒、画面用 SVG / Canvas / Three.js 现算，最后用 ffmpeg 合成。没有积分，没有 API key，没有"再生成一版"的运气成分。

```
稿子 ──► 逐句配音 ──► 精确时间轴 ──► 逐帧画面 ──► MP4 + SRT
         edge-tts        timeline.json     canvas/svg/three     ffmpeg
```

## 为什么不用 AI 生图

三条硬理由，跟审美无关：

1. **数字会画错。** 一张折线图里 4.2% 被画成 42%，观众当场失去信任。代码画的图，数值就是数值。
2. **文字会糊。** 图表标题、坐标轴、时间标注，要的是可读的真文本，不是"看起来像字"的笔画。矢量文本随便放大都清晰。
3. **边界会错。** 历史地图上一条国界错位，不是画质问题，是立场问题。地图数据必须是你自己提供的、核对过的数据源，不能让模型凭空补。

代价也要说清楚：这套东西**画不出写实照片**。需要实景照片时，自己去拿有授权的素材，放进 `assets/`。

## 三种画面语法

口播片的画面，九成落在三类里。都做成了可直接调用的图元：

| 语法 | 用途 | 图元 |
|---|---|---|
| `FIG.chart` | 财经、数据、对比 | 横向对比条、折线生长、KPI 大数字滚动 |
| `FIG.geo` | 历史、地理、路线 | 等距圆柱投影、经纬网、路线生长、地点标注 |
| `FIG.diagram` | 知识、机制、结构 | 横向流程、分层结构、时间轴 |

三者都只调用一个绘图协议（`rect / line / circle / poly / text`），所以同一段场景代码，换后端就换渲染方式：

- `canvas` — 默认。最快，纯 2D，适合绝大多数信息画面。
- `svg` — 输出矢量帧，放大不虚，适合需要印刷级清晰度的图。
- `three` — 真 3D，只在"必须靠空间关系才讲得清"时用（透镜、轨道、几何体）。
- `blender` — 离线渲染，用于需要真实光照/材质的镜头。**状态：实验性，本仓库未在 CI 中验证。**

## 五分钟跑通

```bash
git clone https://github.com/yiyang/procedural-video-kit && cd procedural-video-kit
pip install -e ".[dev]"          # edge-tts + playwright
playwright install chromium      # 只装浏览器，不用 key

pvk doctor                       # 检查 ffmpeg / chromium / 字体 / tts
cd examples/hello && ./build.sh  # 12 句 → 38 秒成片
```

`build.sh` 会依次跑：配音 → 体检 → 渲帧 → 合成 → 质检。输出在 `examples/hello/work/hello.mp4`。

示例成片（12 句，38 秒，1080×1920）：[hello.mp4](https://aka.doubaocdn.com/s/uVCY20rilY)

## 写一条自己的片子

**1. 稿子拆句。** 一句一行，每句 ≤ 22 字。字幕一行 ≤ 14 字。超了就拆，不要缩字号。

```bash
pvk lines script.md --out lines.json       # 按标点自动切
```

`lines.json` 每行可以带不同的语速语调，这是"不像机器朗读"的关键：

```json
[{ "text": "三档价格，其实是一张成本结构图。", "rate": "+6%", "pitch": "+0Hz" },
 { "text": "最便宜那档，看着最划算。", "rate": "-3%", "pitch": "-1Hz" }]
```

**2. 配音 + 时间轴。** 逐句合成，句间留呼吸，全局倍率一次调完：

```bash
pvk tts lines.json --out work/audio --speed 1.15 --srt work/cut.srt
```

**3. 体检。** 这一步拦掉的是"听起来累"的片子，不是错别字：

```bash
pvk audit work/audio/timeline.json
```

零 FAIL 才往下走。检查项：语速 3.6–6.2 字/秒、单句 ≤ 22 字、字幕 ≤ 2 行、句间留白 0.10–0.70s。超过 6.5 字/秒不要硬加速，去砍字。

**4. 画面。** 一个目录，一个 `scene.js`：

```js
PVK.scene({ from: 0, to: 8, draw(D, t, u) {
  D.text("三档价格", 92, 880, { size: 124, weight: 700 });
  FIG.bars(D, { x: 92, y: 620, w: 896, h: 420 },
    [{ label: "基础档", value: 1 }, { label: "标准档", value: 5 }, { label: "旗舰档", value: 12 }],
    { prog: PVK.at(t, 0.3, 1.8), fmt: v => v + "×" });
}});
```

只写"每一帧长什么样"，不写"从上一帧怎么过渡过来"——所有动画都是 `t` 的函数。

**5. 出片。**

```bash
pvk render . --out work/frames --timeline work/audio/timeline.json --bg "#F4EEE2"
pvk compose --frames work/frames/frames --voice work/audio/voice.wav --out out.mp4
pvk qc out.mp4
```

## 设计约束（这些数字是验收标准，不是建议）

| 项 | 值 | 为什么 |
|---|---|---|
| 单句 | ≤ 22 字 | 超过就听不完一口气 |
| 字幕 | ≤ 14 字/行，≤ 2 行 | 手机竖屏可读上限 |
| 语速 | 3.6–6.2 字/秒 | 低于 3.6 犯困，高于 6.5 听不懂 |
| 句间停顿 | 0.10–0.70s | 太短像机器，太长像卡带 |
| 首帧 | 第 0 帧满显 | 不能淡入，观众会划走 |
| 尾帧 | 定格到最后一帧 | 落款消失像片子断了 |
| 字幕基线 | ≥ 0.82 H | 避开 App 底部 UI |
| 画面变化 | 每 8–12s 一次 | 一个构图到底就是 PPT |

## 逐帧确定性

每一帧都由 `renderFrame(t)` 从零重算，不依赖上一帧。这件事的好处不是洁癖：

- 任意一帧可以单独重渲（`pvk render --list 3588-3849`），改一幕不用重跑全片；
- 帧可以乱序、可以并行，多进程不打架；
- 同一份代码在任何机器上出同一个画面。

## 它不做什么

- 不做音频剪辑、不做语音转写、不做字幕对齐已有视频——那是另一类工具。
- 不生成写实画面、不找人声克隆、不生成配乐。
- 不内置任何国界/行政区数据。`FIG.geo` 只画投影和经纬网，地图数据请自备并自行核对。

## 目录

```
pvk/            Python 流水线：tts · audit · render · compose · qc
runtime/        kit.js（帧时钟 + 绘图协议 + 字幕）+ figures.js（三种画面语法）
templates/      canvas / svg / three 三种薄壳
blender/        bpy 场景模板（实验性）
examples/hello  12 句、5 幕的完整示例
```

## License

MIT。欢迎 PR，尤其是新的图元语法和真实的使用案例。
