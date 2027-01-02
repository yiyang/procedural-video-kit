# procedural-video-kit

**把一份口播稿，变成一条信息看得清的视频。全程由代码绘制，不调用任何图像生成模型。**

面向知识、财经、历史地理类的竖屏口播：句子一句句配音、时间轴精确到毫秒、画面用 SVG / Canvas / Three.js 现算，最后用 ffmpeg 合成。没有积分，没有 API key，没有"再生成一版"的运气成分。

```
稿子 ──► 逐句配音 ──► 精确时间轴 ──► 逐帧画面 ──► MP4 + SRT
         edge / 火山      timeline.json     canvas/svg/three     ffmpeg
```

**先配音，后配画。** 画面时间全部从时间轴里取，不写死秒数。完整顺序见 [`docs/tts-first.md`](docs/tts-first.md)。

## 配音：两个 backend

| backend | 适用 | 说明 |
|---|---|---|
| `edge`（默认） | 日常与正式交付 | 免费神经语音，零配置；整稿 `--unit block` 一次读（WordBoundary 逐词回填） |
| `volc` | 用户点名时 | 火山引擎 Seed TTS 3.0：音色像真人、支持情绪、同一次流式响应里带**字词级对齐** |
| `silent` | CI / 离线 | 只算时长，不合成 |

```bash
pvk tts lines.json --out work/audio --voice zh-CN-XiaoxiaoNeural --speed 1.12 --srt work/cut.srt
# 默认 backend 是 edge（免费）；只有明确要火山才加：--backend volc --voice multi_male_m191_v3_uranus_bigtts
```

`--unit block` 是默认（edge 与 volc 通用）：把最终稿整篇（或按幕 `act`、`--block-chars`）一次送，句间停顿和呼吸交给模型，再拿字级对齐回填每句——逐句发请求会让每句重新起调。volc 的时间轴多给 `groups`（短语级 cue）和 `spk_end`（最后一个字说完的时刻）；edge 用 WordBoundary 逐词回填。协议细节见 [`docs/volc-tts.md`](docs/volc-tts.md)。

配音交付前过两道闸：`pvk aligncheck work/audio/timeline.json`（字级对齐拼回稿子 + 逐句切 wav 验有声，火山后端必过）和 `pvk readcheck . --timeline work/audio/timeline.json`（屏幕上每块字停够读完）。`pvk asrcheck` 只作参考，别拿 Whisper 小模型回检火山 TTS。

## 其他文档

| 文档 | 内容 |
|---|---|
| [`docs/tts-first.md`](docs/tts-first.md) | 基于 TTS 配画的制作顺序、内容密度怎么来 |
| [`docs/volc-tts.md`](docs/volc-tts.md) | 火山 TTS 协议、音色表、常见错误 |
| [`docs/commentary.md`](docs/commentary.md) | 影视剪辑解说：原声＋解说混剪（定版）＋旧静音解说 |
| [`docs/music.md`](docs/music.md) | numpy 程序化配乐 + 卡点元数据 |
| [`docs/pitfalls.md`](docs/pitfalls.md) | PVK 短板、用法教训、环境差异、检查清单 |
| [`docs/reproduce.md`](docs/reproduce.md) | 复现旧片 |
| [`docs/window-quote.md`](docs/window-quote.md) | 小窗引述模板：992×742 小窗翻页、抓素材、配乐与混音 |
| [`docs/star-scout.md`](docs/star-scout.md) | 开源星探模板：9:16 竖屏三段式、六页结构、科技风配乐、换期流程与坑 |
| [`docs/digital-human.md`](docs/digital-human.md) | 2D 数字人：晓晓女声全屏/画中画、口型权重与适配边界 |
| [`docs/ops-playbook.md`](docs/ops-playbook.md) | 运营复盘与发布方法：结构诊断、双档发布、两周聚焦、选题池与止损线 |
| [`docs/series.md`](docs/series.md) | 在跑的栏目档案：规格、音色、语速、封面、已做清单 |

## 为什么不用 AI 生图

三条硬理由，跟审美无关：

1. **数字会画错。** 一张折线图里 4.2% 被画成 42%，观众当场失去信任。代码画的图，数值就是数值。
2. **文字会糊。** 图表标题、坐标轴、时间标注，要的是可读的真文本，不是"看起来像字"的笔画。矢量文本随便放大都清晰。
3. **边界会错。** 历史地图上一条国界错位，不是画质问题，是立场问题。地图数据必须是你自己提供的、核对过的数据源，不能让模型凭空补。

代价也要说清楚：这套东西**画不出写实照片**。需要真实影像时用 `yt-dlp` 去取现成的纪录片和档案片段，照片用图搜拿原图，自绘只负责地图与图解。

## 素材从哪来

仓库带 `pvk fetch / frames / sheet / bili` 这层封装，也可以直接用 `yt-dlp` + `ffmpeg` 取：

```bash
yt-dlp "<url>" -o work/clips/ep.mp4                              # 取正片
ffmpeg -ss 310 -t 12 -i work/clips/ep.mp4 -vf "crop=500:330:140:60" \
       -q:v 3 work/clips/A/%03d.jpg                              # 抽帧（先确认一帧的裁切框）
ffmpeg -pattern_type glob -i 'work/clips/A/*.jpg' -vf "scale=300:-1,tile=6x5" \
       -frames:v 1 work/sheet.jpg                                # 接触表挑镜头
```

| 站点 | 匿名 | 登录 | 备注 |
|---|---|---|---|
| B 站 | 480p | 1080p | 机房 IP 直接抓网页会 412；**匿名流没有音轨**，要原声另取 `dash.audio` 合流 |
| 抖音 | 拿不到 | 也要签名 | 缺 `msToken`/`X-Bogus`，人工导出 |
| YouTube 等 | 按站点 | cookies 可提 | `yt-dlp` 直接可用 |

电视台播出带带台标/二维码/字幕条，别整幅铺——裁主体、底部渐变压黑、角标块盖住，做成"档案照片卡"。

## 栏目 LOGO

仓库自带默认的「熊猫说说」LOGO（`assets/logo.png` 白版、`assets/logo_dark.png` 深墨版），`pvk render` 会把它叠在每帧右上角；想换成自己的，用同名 PNG 覆盖即可。文件不存在就干净地不叠，不会报错。

`--logo-tone auto` 按底色亮度自动选，`--logo auto|on|off`、`--logo-w 190` 可调；`--backend html` 复现旧片时默认关，因为旧页面自己会画。

## 素材抓取

`pvk fetch / frames / sheet / bili / compare` 的实现在 `pvk/material.py`，平台差异与用法见 [`docs/materials.md`](docs/materials.md)；没装 `yt-dlp` 时这些子命令会给出明确提示而不是崩溃。

## 复现旧片

2025 年那批 HTML 模板片（ep02–ep14）不用重写画面，直接驱它自己的页面：

```bash
pvk render work/ep02 --backend html --html work/ep02/render_final.html \
    --out work/regress/ep02 --timeline work/ep02/timeline.json
pvk compare work/regress/ep02/frames 旧片.mp4 --every 300      # PSNR 验收
```

见 [`docs/reproduce.md`](docs/reproduce.md)。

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

栏目的最小可复现样片，各带 `build.sh`、`scene.js`、`cover.png`、`sample.mp4`：

- `examples/window_quote/` 小窗引述，21 秒《地球升起》
- `examples/one_machine/` 一器一理，19.5 秒 B-52（真照片 + 蓝图矢量）
- `examples/blueprint_essay/` 观点片，18.7 秒《发布会欠的账》（暗场蓝图 + 大字）
- `examples/star_scout/` 开源星探，59.95 秒《Argus》（9:16 竖屏三段式 + 真截图 + 128 BPM 电子配乐）
- `examples/digital_human/` 2D 数字人，8.64 秒晓晓全屏样片（口型/眨眼/挑眉）
- `examples/one_machine_dh/` 一器一理＋晓晓数字人画中画（19.5 秒 B-52）

## 写一条自己的片子

**1. 稿子拆句。** 一句一行，每句 ≤ 22 字。字幕一行 ≤ 14 字。超了就拆，不要缩字号。

```bash
pvk lines script.md --out lines.json       # 按标点自动切
```

`lines.json` 每行可以带不同的语速语调——只在 `--unit line` 逐句模式下生效；默认整稿模式全片一个 `--speed`：

```json
[{ "text": "三档价格，其实是一张成本结构图。", "rate": "+6%", "pitch": "+0Hz" },
 { "text": "最便宜那档，看着最划算。", "rate": "-3%", "pitch": "-1Hz" }]
```

**2. 配音 + 时间轴。** 默认整稿一次读完（`--unit block`，edge 和 volc 都一样）；多人对话要逐句换音色/语速才加 `--unit line`：

```bash
pvk tts lines.json --out work/audio --speed 1.15 --srt work/cut.srt
# 默认 edge；只有明确要火山才加：--backend volc --voice multi_male_m191_v3_uranus_bigtts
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
pvk/            Python 流水线：tts · volc · audit · render · compose · qc · material
runtime/        kit.js（帧时钟 + 绘图协议 + 字幕 + 覆盖率自检）+ figures.js（三种画面语法）
templates/      canvas / svg / three 三种薄壳
tools/          commentary_build.py（影视解读逐句切镜头）· cover.py（3:4 封面）· dh_pip.py（数字人画中画注入）
blender/        bpy 场景模板（实验性）
examples/hello  12 句、5 幕的完整示例
examples/window_quote   小窗引述模板（21 秒样片）
examples/one_machine    一器一理模板（B-52 样片）
examples/blueprint_essay 观点片模板（《发布会欠的账》样片）
examples/star_scout      开源星探模板（59.95 秒《Argus》竖屏样片）
examples/digital_human   2D 数字人（晓晓全屏样片 + 口型/表情贴片）
examples/one_machine_dh  一器一理＋数字人画中画样片
```

## License

MIT。欢迎 PR，尤其是新的图元语法和真实的使用案例。
