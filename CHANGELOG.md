# 更新记录

## 0.4.0 — 2D 数字人（晓晓口播 · 全屏 / 画中画）

- **新增 2D 数字人全屏模板**：`examples/digital_human/`（`make_scene.py`、`scene.js`、9 口型 + 3 表情贴片资产、`meta.json`、8.64 秒晓晓 1.0 样片 `sample.mp4`、`sample.srt`、`build.sh`）。一张 1248×1664 底图＋12 张贴片，按 `timeline.json` 做单跳交叉淡入口型（0.16 秒 / 微笑 0.30 秒，提前 0.04 秒）、`smile_open` 微笑起声、程序化三态眨眼（约 16 次/分）、句首轻点头/轻挑眉与呼吸微晃；数字、小数、百分号、年份、英文缩写先转读法再分音节。纯 Canvas 2D，不跑扩散模型。
- **新增画中画接入器 `tools/dh_pip.py`**：用同一套口径生成该期 weights，把贴片复制到 `<场景>/assets/dh/`，在 `scene.js` 顶部写幂等 `DH_PIP` 标注块并用 `PVK.layer()` 挂在字幕之上；支持 `--cx/--cy/--r`、`--ring/--ring-w`、`--crop`、`--base`、`--off`。默认用 `base_studio.png` 素色影棚底，人物轮廓内 9px 羽化防止嘴区露旧背景。
- **新增一器一理＋数字人画中画样片**：`examples/one_machine_dh/`（19.5 秒 B-52，晓晓 1.05，右上 208px 小圆），`sample.mp4` / `sample.srt` / `build.sh` / `assets/dh/` 随模板入仓；原 `examples/one_machine/` 不动。
- **适配边界**：底图是女像，只用于晓晓女声栏目（一器一理、小窗引述、一期一瞥、一期一画、回味金曲·随笔版）；男声栏目不要直接挂。v6 自动记分卡五份稿子全过线（单帧步进 max 0.38 / 跳变帧 0 / 同步 corr 0.57~0.66 / 口型命中 89~97% / 滞后中位 0.058s / 眨眼 13.9~16.7 次/分 / 静音张嘴 0~0.7% / 贴片边界违规 0）。
- **benchmark 入仓**：`examples/digital_human/bench/` 带 `bench.py`、`criteria.json`、四份留出稿（保留文稿/时间轴/场景，音频不入库、首次运行自动重配）、v5 基线与 v6 五份报告；`run_all.sh` 可整套复测。
- **文档**：新增 [`docs/digital-human.md`](docs/digital-human.md)；SKILL.md 新增 §3.8、§10 坑表三条与 §11 数字人验收项；README 补文档与样片索引。`pyproject.toml` 升 0.4.0，新增可选依赖 `dh = ["pypinyin>=0.51"]`、`bench = ["pypinyin>=0.51", "numpy", "pillow>=9"]`；顺带修正 README/SKILL 中「仓库不附带 material.py」的旧说法。

## 0.3.9 — 开源星探竖屏模板 + 运营方法论

- **新增开源星探栏目模板**：并入 `examples/star_scout/`（`scene.js`、`lines.json`、`build.sh`、`music.py`、`cover.py`、`srt.py`、三张真图、`sample.mp4` 59.95s、`sample.srt`、`cover.png`、`口播稿.md`）与 `docs/star-scout.md`。9:16 竖屏三段式（上介绍／中舞台划重点动效／下「划重点」条＋自绘粗白字幕），六页 hook→pain→bench→features→shot→steps；Edge 云健 1.3、128 BPM A 小调电子配乐、人声先 `pan=stereo` 再 `--bgm-db -16`；第一期《Argus》1439 帧、readcheck 83/83、QC pass。用户明确否掉 16:9 横版，定稿为 9:16。
- **新增运营方法论**：`docs/ops-playbook.md` 记复盘框架与发布方法（结构诊断、固定节目单、1 主＋1 副双档制、两周聚焦、选题池查重、验收止损），不记账号后台明细、粉丝画像与具体排期。
- **SKILL.md**：§3.7 补运营方法论摘要、开源星探栏目条、海外新奇第二期《每次只偷一根内存条》进度；§10 坑表补 `D.text` 重置 globalAlpha、readcheck 不认父级 transform、字幕硬拆词三条；description 加开源星探/开源推荐/GitHub Trending 触发词。
- **docs/series.md**：升为十四个系列，新增第 14 节开源星探，补云健 1.3 音色落点、海外新奇第二期档案。
- README 补 `docs/star-scout.md`、`docs/ops-playbook.md` 与星探样片入口；`pyproject.toml` 升 0.3.9。

## 0.3.7 — 内容总则写入 SKILL.md

- SKILL.md 在「在跑的栏目」之前新增 §3.6「内容总则：选题与成片红线（所有板块编辑必读）」，11 节全文落盘：受众与唯一验收标准、选题四问、主号三条主线与板块换皮、标题封面、开头 15 秒、主体三层结构、画面与声音、结尾三件套、红线、交稿自检五问、发布纪律与 T+3 验收（3 秒 70% / 完播 18% / 转发 1% / 每万播放净增 50）。
- 原 §3.6 栏目形态顺延为 §3.7；docs/series.md 的章节引用同步。

## 0.3.6 — 观点片与一器一理样片模板

- 新增 `examples/one_machine/`：一器一理 B-52 样片（19.51 秒、6 句、1080×1920/24fps、Edge 晓晓 1.05），公版 U.S. Air Force 照片开场＋Canvas 2D 蓝图俯视、尺寸线、四个双联吊舱逐台点亮、机翼油箱灌油、1952→2050s 时间线；带 `build.sh`、`scene.js`、`lines.json`、`cover.png`、`sample.mp4`、`sample.srt`、图源 README。readcheck 12/12、QC pass（−19.6 dB / peak −3.8 dB，468 帧）。
- 新增 `examples/blueprint_essay/`：观点片《发布会欠的账》样片（18.72 秒、5 句、1080×1920/24fps、Edge 云健 1.15），暗场蓝图＋大字标题，四段：标题→每一场都说/时间表很短→账本摊开→年底对账；带 `build.sh`、`scene.js`、`lines.json`、`cover.png`、`sample.mp4`、`sample.srt`、README。readcheck 23/23、QC pass（−25.1 dB / peak −5.5 dB，449 帧）。
- 两个 `build.sh` 一条命令跑完 tts→audit→readcheck→render→compose→qc；README、`docs/series.md`、`SKILL.md` 补样片入口。

## 0.3.5 — 小窗引述模板、新栏目与 12-26 新增注意点

- **并入 12-26「小窗引述」模板**：`docs/window-quote.md`＋`examples/window_quote/`（纯黑底、来源名、三行大标题、macOS 风格 992×742 小窗硬切翻页、底部蓝引号白粗字幕；自带 `snap.py`/`music.py`/`scene.js`/`build.sh` 与 21 秒样片《地球升起》）。`work/` 产物不入库。
- **新栏目**：`docs/series.md` 新增第 12 节「小窗引述 / 海外新奇」（当代新奇、社会新闻优先，旧事故题不主动推；样片 21s，正式首期《阿丽亚娜 5 号那 37 秒》2:52、42 句、14 页小窗）和第 13 节「穿越老杨（历史架空·假如）」（重生爽文节奏、优先古代史避开近代、全亚洲 DEM 撑纵深、云扬 1.1、标非史实、敏感真人不点名）。栏目档案同步 12-25~26 进展：观点片 13 期、影视剪辑 ep4~7、地图作战只讲明清以前、小城地图 07/08、科普老杨 14/15、机械原理 6/7、近代战争珍宝岛/海湾战争。
- **SKILL.md**：§3.6 补小窗引述/海外新奇、机械原理、近代战争、穿越老杨四条；影视剪辑补集号与出处逐处核、台词回听、切点补全；观点片与地图作战补选题查重/明清以前；§7 记 edge 各栏目音色实测落点（云健 1.15/1.3/1.35、云扬 1.0/1.1、晓晓 1.05/1.0）；§9 补 12-26 配乐混音口径；§10 坑表新增 7 行；§11 交付清单补集号一致、配乐复验、文字叠压。
- **docs**：`commentary.md` 补 ep4~7 连载进展与集号核对（ep6=第 14 集、ep7=第 15 集）、听岔与切点教训；`music.md` 记 BGM −18~−19dB、侧链/淡出与单声道 `pan=stereo` 防 −3dB；`pitfalls.md` 增第八节；README 补 `window-quote.md` 索引。
- 说明：本轮无代码逻辑改动，全是文档、栏目规格与示例模板入仓。

## 0.3.4 — 默认后端明确为 edge（12-25）

- **默认值复核**：`pvk tts --backend` 与 `tts.build(backend=)` 本来就默认 `edge`；这次把命令行 help、`pvk doctor` 输出写明「默认 edge（免费，整稿 block）；volc 仅在明确点名时用」。
- **文档统一口径**：SKILL §1/§7、README、`docs/tts-first.md`、`docs/commentary.md`、`docs/volc-tts.md` 的示例命令改为默认 edge（不写 `--backend`），volc 降为可选后端（用户点名才切）。保留火山整稿 block 的既有能力与音色表。
- 说明：edge 默认音色 `zh-CN-YunjianNeural` 是男声；知性女声用 `zh-CN-XiaoxiaoNeural`（一器一理沿用）。edge 与火山语速刻度不同，speed 要实测定。

## 0.3.3 — Edge 也默认整稿一次读（12-25）

- **`--unit block` 支持 `--backend edge`**：`pvk/tts.py` 抽出 `_assemble_block` 供 edge / volc 共用，新增 `_build_block_edge`。edge 整篇一次请求，WordBoundary 逐词 cue 经 `_align_line_spans` 回填每句 `start`/`spk_end`/`words`；块缓存同在 `blocks/`，支持 `act` 按幕、`--block-chars`、`--block-gap`。单音色单语速，逐行 voice/rate/pitch 不生效（多人对话用 `--unit line`）。
- **默认值改了**：`pvk tts --unit` 与 `tts.build(unit=)` 默认从 `line` 改为 `block`（edge 与 volc 一致）；`--unit line` 保留为多人对话/逐句变调的回退。`--backend silent` 传 block 会明确报错。
- **文档**：SKILL §2/§7/§10/§11、README、`docs/tts-first.md`、`docs/volc-tts.md`、`docs/pitfalls.md` 同步「默认整稿」；并并入 runtime `pvk/render.py` 启动参数精简（去掉 swiftshader GL 参数）。
- 实测：edge 3 句默认整稿一轮合成 → `unit: block`、3 句 word 回填、`aligncheck` 对齐与能量全过、`audit` 零 FAIL；重复运行命中缓存；`act` 切两块正常；`--unit line` 回退正常。

## 0.3.2 — 对齐闸 `pvk aligncheck`、readcheck/asrcheck 入仓（12-22）

- **新增 `pvk/aligncheck.py` + `pvk aligncheck`**：火山后端交付闸。逐句把 `words[].w` 拼回去和 `text` 一字不差，再按 `start`→`spk_end` 切 `voice.wav` 验每句有声（RMS ≥ −45 dBFS、≥ 0.15s）。`pvk asrcheck` 降为参考项（12-22 实测 Whisper small 同音字误报近四成，不能当闸门）。
- **并入 12-22「幸运种子」会话的验证器**：`pvk/readcheck.py`（验读：每块字停够 4.5 字/秒 + 1.5 秒垫底，`runtime/kit.js` 的 `PVK.recordTexts()/lastTexts()`、`pvk/cli.py` 子命令）、`docs/music.md` 记 lemo-opuscar 的物理建模拨弦、程序化拟音与 loudnorm 口径（只记数，不搬代码）。
- **SKILL.md**：默认 9:16 补上「用户明示才做横版 16:9，对内片正片与封面不带 LOGO」；开工顺序与 §10.5 改为 aligncheck + readcheck 双闸，asrcheck 标参考；§3.6/§8 影视剪辑补连载规矩（按源片时间向前、干净整集、角标盖水印、只框脸）；§7 记 block 模式已在科普老杨 13/14 期实测；§10 坑表补 3 条、§11 清单同步。
- **docs**：`commentary.md` 加「多期连做」与 3 条坑；`series.md` 补影视剪辑 ep2/ep3，新增第 10 节机械原理、第 11 节近代战争；`pitfalls.md` 加第七节；`volc-tts.md` 记 block 实测。

## 0.3.1 — 影视剪辑解说改为「原声＋解说」混剪定版（12-20 视频剪辑会话）

来源：《大明王朝1566》01《雪夜三思》4:24 定版，一晚三度返工。旧文档是全静音＋逐句定格，已被用户否掉。

- **docs/commentary.md 重写** — 五条规矩（说潜台词、语速 6.3 字/秒、原台词尽量用原声、少定格多动态镜头、是解说不是复述）；结构（原声 14 段 168s / 64% ＋解说 37 句 96s / 36% 交替）；解说词「原声没说出来的才写」对照例；镜头三 mode（运动 / 框选放大 / 定格缓推，37 句只用 6 处定格）；画幅 16:9 整帧 852×480→1080×608 放 y=440，不裁不糊、原字幕留着（含两约束：避开 UP 主旁白字幕段、去掉自加原声字幕）；标题层规格；ASS 样式（金黄 92 号、描边 5 阴影 2、MarginV 300、≤15 字）；音频 loudnorm 两遍 -16 LUFS TP -1.5；制作顺序、帧对齐、交付物、踩坑表；旧静音解说降为退路。
- **SKILL.md** — description 补影视剪辑/原声解说/混剪触发词；§2.5 加混剪语速 6.3 字/秒与音色行（悠悠君子 1.2）；§3.6 加「影视剪辑解说」栏目条；§8 重写为原声＋解说混剪；§10 坑表加三条。
- **docs/pitfalls.md** 新增「六、2026-12-20 影视剪辑」；**docs/series.md** 新增第 9 节影视剪辑解说；README 文档索引更新。

## 0.3.0 — 整稿合成入口 `--unit block`（12-19 科普老杨第 11 期复盘）

反馈来源：11 期逐句合成 78 句再删到 66 句，句子忽快忽慢、每句重新起调。实测 66 句字内语速 4.63~8.55 字/秒（均 6.01，标准差 0.81），说话段平均电平 −28.4 ~ −20.2 dB（差 8 dB）。根因是每次请求只带一句、每句独立采样，以及删句后拿剪接补时长。

- **`pvk/tts.py` 新增整稿模式** — `--unit block`：最终稿整篇一次送 volc（`--block-chars N` 整行整行切块；lines.json 每行带 `act` 自动按幕切；`--block-gap` 默认 0.45s）。响应后用字级 alignment 逐字模糊匹配（difflib 兜底）回填每句 `start`/`spk_end`/`words`/`groups`，`end` 算到下一句开口前；`timeline.json` 记 `unit: "block"`，场景层不用改。整块 wav 与对齐缓存在 `audio/blocks/`。默认仍 `unit=line` 保持向后兼容，非 volc 后端传 block 会明确报错。
- **SKILL.md** — §1 开工命令加 `--unit block`；§2.5 澄清「只合成一次」是一轮定稿、不是整稿一次生成，删句不得拿剪接补；§7 写清逐句断层的实测数据与 block 用法；§10 坑表、§11 交付清单各补一条。
- **docs** — `volc-tts.md` 新增「整稿一次请求」节与三个参数；`tts-first.md` 第 3 步改 `--unit block`；`pitfalls.md` 增设「合成单位」坑；`series.md` 科普老杨节补复盘。

## 0.2.7 — 栏目音色默认改档（十个栏目十把嗓子）

0.2.6 只给了备选没动默认；这一版把默认音色真改过去，不再四个栏目共用云舟：

- 科普老杨：云舟 → 小天（未实测）
- 小城地图：云舟 → 悠悠君子（12-15 实测）
- 地图上的战争：云舟 → 译制片男（未实测）
- 战役复盘：未记 → 悬疑解说（未实测）
- 一期一瞥：温柔淑女 → 流畅女声（实测）
- 留任：观点片 云舟、整首 MV 温柔小雅、随笔 知性女声 calm、一期一画 温柔淑女、古风 擎苍
- 每个栏目仍保留 1~2 个备选；标「未实测」的第一次先出一句确认，不合口味下一期换回。已发的期不动。

## 0.2.6 — 音色库补齐到 25 个 + 栏目轮换表（12-19 用户反馈「音色不够多变」）

- **`pvk/volc.py` `VOLC_VOICES` 11 → 25**：按 2026-11-27 官方 TTS 3.0 表补入中文音色（通用场景 小天/心灵鸡汤；有声阅读 悬疑解说/深夜播客/擎苍/儿童绘本/少儿故事；视频配音 TVB女声/译制片男/儒雅逸辰/黑猫侦探社咪仔/亮嗓萌仔/懒音绵宝；陪聊 小何台湾腔）。原 11 个标注「12-15 实测」，新增的标注「官方表，未实测」。之前 SKILL 里写了擎苍却没进字典，这次补上了。
- **SKILL.md §2.5 音色表加「备选」列**：四个栏目共用云舟是单调最大来源；各栏目给 1~2 个备选错开（战役→悬疑解说/译制片男，随笔→深夜播客，古画→悠悠君子，古风→擎苍）。改档只从下一期起，换档后重算字数预算。
- **docs/volc-tts.md 音色表** 按场景分组重写为 25 个；**docs/series.md** 新增「0. 音色轮换」节。

## 0.2.5 — 栏目档案与语速新规（12-15 ~ 12-19 全项目会话采集）

来源：「视频」协作项目 11 个会话在 12-15～12-19 产出的规则与返工教训。前次 0.2.4 之后、只落在运行时目录里的代码修复也在这一版一并入库。

- **SKILL.md §2.5 语速口径改写** — 原文「语速一律 1.0」改为「**不许低于 1.0 压速；快节奏栏目往上调**」：科普老杨 ≥1.1（12-19「从今后都用 1.1 以上」）、观点片 1.1~1.35（12-18「至少 1.1」，第 7 期 1.35 实测 4.55 字/秒）、小城地图 1.2 原生倍速（实测 4.7 字/秒，单句最高 6.25）。补了实测字速表、音色×语速对照表；加速用 volc 原生 `--speed` 重合成，不是后期拉快。
- **SKILL.md §3.6 扩为全套栏目 + 新增 [`docs/series.md`](docs/series.md)** — 回味金曲（整首 MV 版 / 随笔版）、一期一画、观点片、地图上的战争、战役复盘、小城地图、一期一瞥、科普老杨，各有规格、音色、语速、封面与已做清单。触发词补全。
- **「永远不要用扩散模型，包括封面」写入 §3.6 与 §13**（12-17 明令）。
- **金曲随笔版原创化配方**（著作权法第 24 条「适当引用」）：全片 4~6 分钟，开头 8~15 秒原曲，3~4 处引用、总长 ≤ 1 分钟，1000~1400 字原创散文旁白，九成画面自制，标出处与引用时长；「剪 15 秒就安全」是假安全感。
- **docs/pitfalls.md 新增「五、2026-12-15~19 实战追加」** — Noto CJK 默认日文字形（「门」带栓）与简体字族抽离，改字连正片/首尾帧/封面同批重渲；尾静音累积致字幕漂移 7 秒（tts.py 已修）；地形底图提亮、河道三档、箭头合台词与史实、战役选题查重；本地店名核实、别把一座城讲满；小城地图「共同认得的原件」方法论与检查清单追加。
- **`pvk/tts.py`** — 非 volc 音色（`pvk lines` 写死的 edge 名）回退到 `--voice` 并 warn，修 403 `resource ID is mismatched`；逐句音频裁到 `[start, next start)`，总长与时间轴逐样本一致。
- **`templates/three.html`** — swiftshader 软件渲染下 WebGL 画布合成全黑：把 3D 帧转 dataURL 当 2D 画布背景贴上去。
- **`tools/cover.py`** — 封面默认叠栏目 LOGO（`--logo` / `--no-logo`），副标题超宽自动缩字号。
- **`assets/logo_light.png`** 入库。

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
