---
name: voiceover-video
description: "口播视频流水线：找素材 → 一份稿子 → 逐句配音 → 精确时间轴 → 矢量信息画面 → 竖屏成片。面向知识讲解、财经科普、历史地理类口播，画面由代码绘制（Canvas / SVG / Three.js），真实影像用 yt-dlp / B 站接口取，不调用图像生成模型、不消耗积分。配音可选 edge-tts（免费）或火山引擎 Seed TTS 3.0（带字词级对齐与情绪）。也覆盖影视解读（静音解说 + 反应镜头）与程序化配乐。当用户要做口播视频、知识类短视频、财经/数据解读、历史地图推演、影视解读、静音解说、要「别做成 PPT」「字幕别糊」「数字别画错」「素材要用真实的」，或已有稿子要变成带配音和字幕的 MP4 时使用。触发词：口播、口播视频、知识视频、财经科普、数据动画、历史地图、路线推演、影视解读、静音解读、TTS 配音、火山 TTS、字幕、竖屏 9:16、信息图、零积分、不生成图片、找素材、yt-dlp、纪录片片段、配乐、MV。"
---

# 口播视频（voiceover-video）

**这就是一套把稿子变成片子的流水线，不是审美标准答案。** 用户当次提的任何风格要求优先于本文件的默认值。

平台默认 9:16 / 1080×1920。这是发布约束，不是风格旋钮——不要因为"稿子气质不同"就自发改成 16:9。

> **高审美画面**：需要辉光/玻璃拟态/渐变/粒子/海报落版时，用 `PVK.fx.*`（见 `docs/fx.md`），纯 Canvas 2D 无需 GPU，向后兼容。


## 0. 三条最容易做反的事

1. **先配音，后配画。** 幕边界一律用 `TIMELINE.lines[i].start`，不写死秒数。反了就会音画错位，改一个语速整份场景代码失效。见 [`docs/tts-first.md`](docs/tts-first.md)。
2. **稿子密度决定成片密度。** 画面"单薄"的根因几乎总是稿子稀——先改写成一句一个论点的独立口播稿，动效只是放大器。
3. **静音解读必须逐句切镜头。** 说谁就切谁的反应（马国成说话 → 切隆科多的表情）。只把原片静音压两行字，等于没解读。见 [`docs/commentary.md`](docs/commentary.md)。

## 1. 开工顺序

```
pvk doctor                       # 环境五项：ffmpeg / chromium / tts / 字体 / WebGL
# 素材：yt-dlp 自己取（仓库不附带抓取实现）
# yt-dlp "https://www.bilibili.com/video/BV..." -o work/clips/ep.mp4   # B 站机房 IP 会 412，用 web 接口
pvk lines script.md --out lines.json   # 或直接手写 lines.json
pvk tts lines.json --out work/audio --backend volc --speed 1.12 --srt work/cut.srt
pvk audit work/audio/timeline.json     # 零 FAIL 才渲
pvk render . --out work/frames --timeline work/audio/timeline.json --bg "#F4EEE2"
pvk compose --frames work/frames/frames --voice work/audio/voice.wav --out out.mp4
pvk qc out.mp4
```

顺序不能跳。时间轴决定字幕和画面卡点；体检不过就渲，等于把返工往后推。

素材优先级：**现成影像 → 高清历史照片 → 自绘图解**。绝不为了让画面"丰富"去生成写实图片；生成的历史场景一眼假，而且破坏"档案"这个承诺。

## 2. 稿子：先写成"能念的"，再谈画面

- **一句一行，≤ 22 字。** 超了就拆句，不要靠加速语音硬塞。
- **每句自带语速语调**（`rate` / `pitch` 逐句不同）。全片一个 rate = 机器朗读。
- 数字口语化：`99.5%` → `九成九`，`0.5%` → `半个点`，`2034` → `二零三四年`。念出来才顺。
- 首句 ≤ 14 字，用「数字反差 / 反常识断言 / 场景代入 / 悬念」开场。禁"今天我们来聊聊"。
- 机构全名拆短句：一句只放一个专有名词，别让三个全名挤在一口气里。
- 保留 1~2 句作者判断（"我把它一条条拆开看""这里要划一条线，别说过头"），这是稿子有人味的地方。
- **一句一个视觉论点。** 23 句就该撑起 23 个画面单位。超过 8 秒的长句必须拆成 2~3 拍，否则画面会空转。

**语速倍率一次定完。** 财经/知识类默认 `--speed 1.12~1.15`。改倍率会让缓存失效、时间轴重算，别在渲到一半时改。

## 3. 素材：先取现成，再自绘

三条底线：

- **B 站用 `yt-dlp` 直抓网页会 412**（机房 IP 风控，加 UA 没用），得走 web 接口：pagelist → playurl → 挑 avc。匿名上限 480p，带 `SESSDATA` 才到 1080p。**匿名 playurl 的视频流没有音轨**，要原声得另外取 `dash.audio`（id 30280）再合流，否则下下来是哑片。
- 仓库不附带抓取实现（`pvk/material.py`），要素材直接用 `yt-dlp`。
- **抽帧用 `ffmpeg -vf crop=W:H:X:Y`，挑镜头先拼接触表。** 接触表一眼看完，别逐帧翻；抽帧前先确认一帧的裁切框，整段再抽。
- **电视台带不整幅铺。** 台标/竖排栏目名/二维码/字幕条躲不开，改做档案照片卡：裁主体 → 底部渐变压黑 → 角标块盖二维码 → 去色偏冷统一质感。

镜头在片里要有出处：档案影像配一行来源小字，生成内容不许冒充档案。

## 3.5 栏目 LOGO

`assets/logo.png` 是「熊猫说说」白色透明版，`pvk render` 默认就叠在右上角（190px，距边 60/54，不透明度 .94）：

- `--logo auto`：新场景（canvas/svg/three）开，`--backend html` 复现旧片时关——旧页面自己画了，叠两层会出双 logo。
- `--logo on/off` 强制开关，`--logo-w` 改宽度。
- canvas 后端是读画布像素，所以 LOGO 画进画布；svg/three 是截页面，叠 DOM。两种都已验过。
- **亮底用深墨版**：`--logo-tone auto` 按 `--bg` 亮度自动选（≥0.55 用 `logo_dark.png`），白版放浅色底上等于没有。

LOGO 不压正文：放右上角，标题区自己避开；首帧满显时也在。

## 4. 画面：三种语法，按内容挑

| 内容 | 图元 | 动势 |
|---|---|---|
| 对比、份额、排名 | `FIG.bars` | 条逐条生长，数值右对齐 |
| 趋势、成本曲线、时间序列 | `FIG.line` | 折线从左走到右，游标点跟随 |
| 一个要砸进脑子的数 | `FIG.kpi` | 数字滚动到终值 |
| 地点、路线、疆域推演 | `FIG.geo.proj / graticule / route / place` | 路线生长，地点依次点亮 |
| 机制、步骤、因果 | `FIG.diagram.flow` | 节点依次亮，箭头逐段画出 |
| 层级、地基式论点 | `FIG.diagram.layers` | 自下而上叠 |
| 年代、阶段 | `FIG.diagram.timeline` | 轴线拉出，刻度交替上下 |

**克制的标准**：一屏一个论点。同屏可读元素 ≤ 5，文字层级 ≤ 3，动效 ≤ 2 种。装饰性粒子、飘字、随机闪烁一律删。

做数据墙/卡片墙时元素数可以放宽到 8~10，代价是必须有统一的底板、描边和字号阶梯。密度靠"一句一个论点"和"常驻信息带"（章节进度条、滚动 ticker 走 `layer:"under"`），不靠加装饰。

**每幕要有持续动势。** 折线生长、数字滚动、元素分批浮现、镜头微推——四选一，不许"淡入一次就静止"。每 8~12 秒必须有画面变化，全片一个构图拍到底就是 PPT。

## 5. 三条不能犯的

1. **不做 PPT 风格。** 禁标题页、要点页、项目符号、整屏色块。正片是连续影像流 + 底部跟读字幕。
2. **首帧第 0 帧满显。** 栏目标签 + 主题，不淡入、不过曝、LOGO 不压正文。
3. **尾帧只给内容和余味，满显定格到最后一帧。** 严禁出现 `9:16` `30s` `1080P` `样片` 这类制作规格字样。
4. 字幕基线 ≥ 0.82H（避开 App 底部 UI）；亮底用深字 + 浅色描边，深底反过来。**别用描边粗到糊成一团**，`subStrokeWidth` 控制在 2~3。

## 6. 画面代码怎么写

只描述"每一帧长什么样"，不写"从上一帧怎么过来"。所有动效是 `t` 的函数：

```js
PVK.scene({ from: 6, to: 14, draw(D, t, u, lt) {
  FIG.bars(D, { x: 92, y: 620, w: 896, h: 420 }, items, {
    prog: PVK.at(lt, 0.3, 1.8, PVK.E.outCubic),   // 幕内时间驱动
  });
}});
```

幕边界绑台词时间，别写死秒数：

```js
const L = i => TIMELINE.lines[i].start;
const E = i => TIMELINE.lines[i].spk_end;     // 说完的时刻，不是文件结束
PVK.scene({ from: L(6), to: L(8), ... });
```

**要更细的卡点就钉在字上**（这正是 TTS 保留字词级对齐的意义）：

```js
const hit = TIMELINE.lines[6].words.find(w => w.w === "便宜").t;
const e = PVK.at(t, hit, 0.5);
```

**幕首不要留空。** 内容若绑在幕内靠后的句子上，开头 3~5 秒会白屏。给 `PVK.at` 一个兜底，或把关键元素绑到幕首句。

**自己画字幕就先关掉内置的**，否则两层会重影：

```js
PVK.hideSubtitles();   // 模板已自动 loadTimeline()，内置字幕画家已经在工作
```

## 7. 配音：两个 backend

| backend | 适用 | 说明 |
|---|---|---|
| `edge` | 草稿、没 key | 免费神经语音，零配置 |
| `volc` | **正式交付** | 火山 Seed TTS 3.0：音色像真人、有情绪、**同一次响应里带字词级对齐** |
| `silent` | CI / 离线 | 只算时长，不合成 |

```bash
export VOLC_API_KEY=...        # 不要写进脚本或提交进仓库
pvk tts lines.json --out work/audio --backend volc \
    --voice multi_male_m191_v3_uranus_bigtts --speed 1.12 --emotion serious \
    --srt work/cut.srt
```

volc 的时间轴多给两样东西：`groups`（按标点切出的短语级 cue）和 `spk_end`（最后一个字说完的时刻）。按 `spk_end` 算句间停顿——神经语音片段尾部垫了静音，用 `end` 算会虚高甚至出负数。

协议细节、音色表、常见错误见 [`docs/volc-tts.md`](docs/volc-tts.md)。自己调接口时最要紧的一条：判断对齐事件要写 `d.get("event") == "alignment"`，`startTime`/`endTime` **单位是秒**（不是 edge 的 100ns tick）。

## 8. 影视解读（静音解说）

不渲代码画面，走剪辑：`ffmpeg` 逐句定格 + ASS 字幕。两条铁律——**一句一镜**、**说谁切谁的反应**。完整流程与模板见 [`docs/commentary.md`](docs/commentary.md)，脚本在 `tools/commentary_build.py`。

## 9. 配乐

需要卡点又不想用生成模型时，用 numpy 程序化合成（古筝/笛/弦乐/鼓，五声调式），并把节拍元数据写出来供画面卡点。见 [`docs/music.md`](docs/music.md)。

## 10. 已踩过的坑

完整清单见 [`docs/pitfalls.md`](docs/pitfalls.md)——含工具本身的短板、用法教训、环境差异（精简 ffmpeg 只有 `libopenh264`、没有 `boxblur`/`eq`）。最常撞的几个：

| 症状 | 原因与修法 |
|---|---|
| 渲出来全黑 | 裸 `render()` 不合契约，页面必须暴露 `window.renderFrame(t)`；走模板 + `PVK.scene` |
| 字幕重影 | 内置与自定义同时绘制 → `PVK.hideSubtitles()` |
| 卡片被背景盖住 | 背景必须放 `layer:"under"` |
| 漏了 13 秒纯背景、零报错 | 现在 `pvk render` 开渲前会报 `coverage GAP` 并点名是哪一句 |
| 幕序号错位、画面张冠李戴 | 场景数组长度必须等于幕数，多一个就整体偏移 |
| 句间停顿虚高 / 算出负数 | 按 `spk_end` 算，不是 `end` |
| 音频 concat 后时长对不上 | 别用 concat 滤镜拼音频；逐段成文件 + concat demuxer |
| B 站下下来是哑片 | 匿名 playurl 的视频流不带音轨；要原声得另取 `dash.audio`（id 30280）再合流 |
| 封面残留原剧字幕 | 封面裁切框和正片不是同一个，两处都要改并抽帧确认 |
| `crf` / `preset` 报错 | 环境只有 `libopenh264`，用 `-b:v` |
| `boxblur` / `eq` 不存在 | 换 `gblur=sigma=22` + `colorchannelmixer` |
| `rate` 传 float 报 ValueError | edge 必须带符号字符串 `"+30%"` |
| 改 speed 后时长没变 | 缓存键要含 voice+rate+pitch+text，否则复用旧音频 |
| 合成出来只有声音没有画面 | `-map 0:v` 被后加的 `-map 1:a` 顶掉，两条 map 都要写 |
| headless 下 three.js 全黑 | 加 `--use-gl=angle --use-angle=swiftshader`，`preserveDrawingBuffer: true` |
| 函数名 `top()` 报不是函数 | 与 `window.top` 冲突，改名 |
| SVG 后端渲得慢 | 每帧重建 DOM，元素多时改用 canvas |
| `yt-dlp` 抓 B 站报 412 | 机房 IP 风控，加 UA 没用；改走 web 接口（pagelist → playurl → 挑 avc） |
| 抖音 `aweme detail` 一律 403 | 缺 `msToken`/`X-Bogus` 签名；人工导出 |
| 抽完帧发现每张都带二维码 | 抽帧前先裁一帧确认裁切框，整段再抽 |
| 480p 片源放进竖屏变糊 | 别放大铺满，按原比例做卡片，周围留黑；同时压暗加颗粒统一质感 |

## 11. 交付

`MP4 + SRT + 口播稿 md`，外加 3:4 封面（`tools/cover.py`）。交付前必看第 0 帧和最后一帧（抽帧读图，不看命令行输出）。质检项：

- 分辨率 / fps / 时长与时间轴一致
- 峰值 ≤ -1dB，不削波
- 体检零 FAIL，`coverage` 无意外空档
- 首尾帧无规格字样、无黑屏（TTS 头尾静音区要有幕覆盖，`cur()` 处理 `t < L(0)`，见 [`docs/pitfalls.md`](docs/pitfalls.md) 第 12/13 条）
- 遮住字幕抽 3 帧，问"画面讲的是这句吗"
- **对谈片**：男女切换处抽 5~6 帧核对话/字幕/配色三对齐；每个说话人各抽 4~5 句确认上方画面各不相同、呼应台词
- 封面和正片各抽一帧，裁切框都生效

## 12. 复现旧片

旧片（ep02–ep14 那批 HTML 模板片）用 `--backend html` 驱动它自己的页面：

```bash
pvk render work/ep02 --backend html --html work/ep02/render_final.html \
    --out work/regress/ep02 --timeline work/ep02/timeline.json
pvk compare work/regress/ep02/frames 旧片.mp4 --every 300     # PSNR 验收
```

页面需暴露 `renderFrame(t)`；资源用相对路径且与页面同目录；JS `new Image()` 靠 `--wait` 预热（默认 800ms，调低掉 logo）。细节见 [`docs/reproduce.md`](docs/reproduce.md)。

## 13. 边界

- 只做"稿子已有、要成片"这一段。转写已有音频、精剪、加动效包装是别的工具。
- 不生成写实画面。真实影像用 `yt-dlp` 取，照片用图搜；都没有就自绘图解。
- 不内置国界/行政区数据。地图数据自备并核对，政治边界问题不靠模型补。
- `blender` 后端实验性，渲染前先 `pvk doctor` 确认可执行文件存在。
- 像素风精灵表、音色迁移、花字/人物条动效、封面设计系统不在这条流水线里。
