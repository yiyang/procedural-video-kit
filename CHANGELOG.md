# 更新记录

## 0.2.4 — 对谈片实战两修（世界名人传·拿破仑期）

来源：栏目首期「拿破仑·十八岁以前」男女东北话对谈片的两轮返工。配音与对齐逻辑没动，纯场景层修复。

- **`docs/pitfalls.md` 新增第 13 条 + 检查清单项** — 对谈片里若把接话方全写成 `question` 幕，该方说话时上方清一色"发光球+问号"，观感严重失衡。铁律：每个说话人的每一句都按台词配独立图标（皇冠/定位针/一排小人/铁塔/下坠箭头/数字对比/火焰/震动地图……），只改场景代码、不动配音与 timeline。
- **`docs/pitfalls.md` 检查清单补"首尾静音区黑屏 + `cur(t)` 边界"项** — TTS 头尾留白里场景绑 `L(i)` 会导致首/尾帧无幕绘制只剩字幕；`cur(t)` 不处理 `t < L(0)` 会让第 0 帧显示最后一句字幕。修法：`cur()` 开头 `if (t < Ls[0].start) return 0;`；首幕 `from:-1`/尾幕 `to:99999`；首/尾幕时间锚到 `L(i)+0.8` 后满显。
- 两轮均通过成片直接抽帧终验（开头满显、女方各幕图标进片、画中画小人正常、结尾定格无戒断）。

## 0.2.3 — 高审美视觉语言 PVK.fx + 审美参考库

来源：一哥提出"收集高审美素材、基于其修改更快更好"。判断：囤 Three.js 代码改不动（依赖/版本/逐帧管线不兼容），改为建"审美参考库 + 升级自有元件库"。

- **`runtime/kit.js`**：末尾新增 `PVK.fx`（glass 玻璃拟态 / glowText 辉光文字 / orb 辉光球 / glowLine 辉光线 / particles 粒子场 / bar 动态条 / poster 海报落版 / scrim 压暗 / grad 渐变 / palette 五套配色 token / rgba/mix 颜色工具）+ 3 条新缓动。全部基于基础原语、可选调用、六原语默认行为不变 → 老片逐像素兼容。实测 Canvas 2D 渲染正常，无需 GPU。
- **`docs/fx.md`**（新增）：完整 API 说明 + 向后兼容铁律。
- **`examples/fx_demo_scene/`**（新增）：6 秒 fx 能力演示样板。
- **`/workspace/审美参考库/`**：10 张标杆站截图（科技感/信息图/粒子光效/转场节奏四类）+ README 标注每张看点和可借鉴手法，附"迁到 PVK 的落地清单"。

## 0.2.2 — 方言音色 + 实拍衬底（珠海航展东北话版）

来源：珠海航展对谈片二次返工。用户反馈"台词东北话≠音色东北话""画面多少用点航展真图"。

- **`pvk/volc.py`**：`synth()` 新增 `language_code` / `dialect_boost` 参数，新增 `VOLC_DIALECTS` 17 种方言代码表。TTS 3.0 原生支持方言口音（音色本身带口音），实测 `zh-CN-x-dongbei` 生效。
- **`docs/volc-tts.md`**：新增"方言口音"小节，强调方言靠 `language_code` 而非台词文字；方言版片长会变，timeline 必须重生成。
- **`docs/pitfalls.md`**：新增"实拍衬底必须预热"检查项——base64 图在首帧才 `new Image()` 会加载不及导致实拍全丢，需页面加载即预热 + `--wait 3000+`。

## 0.2.1 — 对谈片对齐铁律（文档）

来源：GPT-6.3 技术吐槽对谈版（用户反馈"语音和男女发言没对上，字幕和画面也没对好"）+ 珠海航展东北方言对谈版（按新铁律重做，12/12 切换帧核验全对）。

- **`docs/pitfalls.md` 新增第 12 条 + 检查清单项** — 对谈片里画面 `S(i)` 用 `SEG` 边界、字幕用 `PVK.lineAt` 的 `[start,end)`、`wordAt`/说话人各自取 index，三套 `i` 在句间静音段错位，导致"男的张嘴、字幕是女的词、配色又是第三方"。铁律：同一时刻 `i` 只能有一个来源（`cur(t)`），画面/字幕/说话人/嘴型/配色全部共用；QC 必做男女切换处"张嘴的人 / 字幕的词 / 说话人配色"三对齐抽帧。
- 明确该问题**不在 TTS**（音色实测男 188Hz / 女 270Hz 方向正确）、**不在拼接**（同一套时间算术），而在渲染绑定。

## 0.2.0 — 火山 TTS + TTS 驱动配画 + 一批短板修复

来源：Luna vs DeepSeek 对比片、雍正王朝马国成解读、古风 MV 三条片子的实战复盘。

### 新增

- **`pvk tts --backend volc`** — 火山引擎 Seed TTS 3.0。流式 NDJSON，同一次响应里取音频与字词级对齐（`event == "alignment"`，单位秒）。API Key 读 `VOLC_API_KEY`，不落盘。见 `docs/volc-tts.md`。
- **时间轴新增 `groups` 与 `spk_end`** — `groups` 是短语级 cue（按标点切，与语音换气一致），`spk_end` 是最后一个字说完的时刻。
- **`PVK.coverage()` + 渲染前自检** — 开渲前列出时间轴上没有任何场景覆盖的区间，并点名是哪一句。`--no-check` 关闭。
- **`PVK.hideSubtitles()`** — 明确关掉内置字幕画家（此前只能 `setSubtitles([])`，表意不清）。
- **`PVK.lineAt / wordAt / groupAt`** — 句级 / 字级 / 短语级 cue 查找，让卡点能钉在具体的字上。
- **`PVK.scene` 记录 `sec` / `name`** — 供覆盖率自检按章节归组。
- **`tools/commentary_build.py`** — 影视解读：静音解说逐句切镜头 + ASS 字幕 + 原声/解说交错。
- **`tools/cover.py`** — 3:4 竖版封面，自动裁切、底部压黑、标题自适应缩放。
- **文档** — `docs/tts-first.md`、`docs/volc-tts.md`、`docs/commentary.md`、`docs/music.md`、`docs/pitfalls.md`。

### 修复

- **`under` 层每帧被画两遍** — `main` 的筛选条件 `layer !== "over"` 同时匹配了 `under`。半透明/渐变背景会明显偏亮，且多一倍绘制成本。
- **CLI 五个参数静默无效** — `--logo` `--logo-w` `--logo-tone` `--wait` `--html` 声明了却没传给 `render()`。`--logo off` 之前是空操作。
- **`libopenh264` 下 `crf`/`preset` 报错** — 按编码器分支，openh264 折算成码率。
- **`amix` 默认把音量除以输入数** — 配 BGM 时人声被压约 6dB，已加 `normalize=0`。
- **句间停顿虚高** — 神经语音片段尾部垫静音，按 `end` 算会虚高甚至出负数；`audit` 与排布改用 `spk_end`。
- **SRT 把句号单独甩到第二行** — 尾部只有标点时整句不折行。
- **`pvk bili` 下下来是哑片** — 匿名 playurl 的 video 流无音轨；默认一并取 `dash.audio` 并合流，`--no-audio` 可关。

### 已知短板（未修）

- 场景数组长度与幕数不匹配时不会报错，只会整体偏移一格。
- SVG 后端每帧重建 DOM，元素多时慢。
- 抖音素材拿不到（缺 `msToken` / `X-Bogus` 签名）。
- B 站匿名清晰度天花板 480p。
