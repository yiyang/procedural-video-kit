# 2D 数字人（晓晓口播 · 全屏 / 画中画）

给晓晓系女声栏目加一张会说话的脸：一张底图＋12 张口型/表情变体贴片，按 `timeline.json` 的口型节奏在 Canvas 2D 里逐帧混合，不跑扩散模型、不接实时驱动服务。适合**一器一理、小窗引述、一期一瞥、一期一画、回味金曲·随笔版**这类晓晓女声栏目；男声栏目（观点片云舟、地图上的战争、小城地图、科普老杨、开源星探、影视剪辑、近代战争、穿越老杨等）不要直接套这张女脸。

当前定版是 v6（2027-01-02）：全屏样片 8.64 秒（`examples/digital_human/`），画中画样片挂在一器一理 B-52 上（`examples/one_machine_dh/`）。全屏与画中画共用同一套 `assets/`、`make_scene.py` 和 `tools/dh_pip.py`。

## 两种用法

### 1. 全屏数字人样片

```bash
cd examples/digital_human
bash build.sh
```

依次走 `pvk tts`（晓晓 1.0，整稿 block）→ `pvk audit` → `make_scene.py` → `pvk render` → `pvk compose` → `pvk qc`，输出 `sample.mp4`、`sample.srt`（样片只有内置字幕、没有 `D.text` 大字，`readcheck` 无字可验，不跑）。`make_scene.py` 需要 `pypinyin`（`pip install -e ".[dh]"`）。

`make_scene.py` 读当前目录的 `audio/timeline.json` 和 `assets/meta.json`，按字词切音节、映射到 10 个口型状态，写出 `scene.js`（内嵌逐帧权重、眨眼/点头/挑眉时刻）与 `cues.json`。`scene.js` 只依赖 `PVK.scene`，每帧按权重做交叉淡入；背景、字幕、呼吸微晃、眨眼、句首轻挑眉、点头都在这一层。

### 2. 画中画挂进任意栏目

```bash
python3 tools/dh_pip.py \
  --timeline <该期>/work/audio/timeline.json \
  --scene    <该期场景目录> \
  --cx 916 --cy 290 --r 104 --ring "#ffcf82"
```

`dh_pip.py` 做三件事：用该期 timeline 调 `examples/digital_human/make_scene.py` 的同一套口径生成 weights；把数字人贴片复制到 `<场景>/assets/dh/`；在 `scene.js` 顶部写 `// ==== DH_PIP_BEGIN ====` 标记块，用 `PVK.layer()` 挂在最上层（字幕之上、LOGO 之下）。幂等，重复跑只替换标记块；`--off` 只写数据不挂载。不传 `--base` 时优先用 `assets/base_studio.png`（抠像＋素色暖灰影棚底），传 `--base` 可换回原实景 `base.png`。

挂完照常 `pvk render` → `pvk compose` → `pvk qc`。24fps 直接采样，30fps 渲染在相邻 24fps 权重间线性插值。

参数：

| 参数 | 默认 | 说明 |
|---|---|---|
| `--cx --cy --r` | 916, 290, 104 | 圆心/半径；默认在右上 LOGO 下方，右缘与 LOGO 齐平 |
| `--ring` / `--ring-w` | `rgba(243,234,216,0.92)` / 3 | 圆环颜色/粗细 |
| `--crop` | `297,307,760` | 源图 1248×1664 的头肩裁切方框（x0,y0,边长） |
| `--base` | 自动 | 默认 `base_studio.png`，没有才退回 `base.png` |
| `--off` | — | 只写数据不挂载 |

## 资产与状态（`examples/digital_human/assets/`）

- 底图 1248×1664：`base.png`（原图，全屏样片用）、`base_studio.png`（抠像＋暖象牙→暖灰径向影棚底，画中画默认）；`base_cut.png` 是抠像中间产物。
- 口型 9 态：`micro / half / wide / round / mid / flat / smile / round_small / smile_open`，同一个嘴区盒子（520,754,306×292），盒内不透明、边羽化，任意两态可直接线性混合；另有 `closed` 走底图。`meta.json` 记录每个贴片的 `file/x/y/w/h`。
- 表情：`eyes_closed.png`、`eyes_half.png` 同眼区盒子做三态眨眼（睁→半闭→闭）；`brow_raise.png` 是句首轻挑眉差异贴片。
- 口型映射：中文用 `pypinyin` 拿声母/韵母；数字、小数、百分号、年份、英文缩写先转读法（三十八点六、百分之、二零二六年、G P U）再按音节分时。`b/p/m` 长音节前插一段 `closed` 做闭唇。

## v6 运动与验收

- 口型切换用单跳直接交叉淡入，0.16 秒（带微笑 0.30 秒），提前 0.04 秒起跑；不压多跳路径。微笑尾巴切最后 0.12 秒为 `smile_open`，先到态再起声。
- 眨眼按片长与句间停顿程序化排（约 16 次/分，优先落停顿）；句首轻点头、轻挑眉；呼吸 5.4 秒、侧晃 11 秒的小尺度微动。
- 自动记分卡（`examples/digital_human/bench/`，v6 五份稿子全过线）：单帧权重步进 max 0.38（阈值 ≤0.45）、跳变帧 0、音画同步 corr 0.57~0.66（≥0.5，|lag|≤1 帧）、口型命中 89~97%（≥85%）、滞后中位 0.058s（≤0.08s）、眨眼 13.9~16.7 次/分（12~20）、静音张嘴 0~0.7%（≤5%）、贴片外圈 alpha 违规 0；全片 65~75% 的帧处于口型过渡态（每口型 cue 内过渡覆盖 96~100%，静音段多为闭唇）。
- 资产约束：口型/表情贴片最外一圈 alpha 必须为 0；素色底上，嘴区贴片伸出人物轮廓的部分必须按 `base_cut.png` alpha 在轮廓内 9px 羽化裁掉（`person_safe`），否则会露旧实景灰块。

## 适配边界

- **声音要和脸对得上**：当前底图是女像，口型节奏按晓晓女声调校；男声栏目不要直接挂，要么不挂，要么换男像底图跑同一套流程（重新生成 12 张变体、重算 `meta.json`、重跑 benchmark）。
- 小圆里脸只占约 90px 宽，适合「有没有活人感」这个量级，不适合当主画面大特写；全屏样片的口型/眼动细节比 PiP 完整。
- 挂之前抽三帧看位置：默认右上 LOGO 下方，不同栏目版式可能撞标题、图注或角标；换位置改 `--cx/--cy/--r` 和 `--ring`。
- 数字人只承担「人在说」这一层，事实、数字、地图仍走 pvk 的代码绘制；不用它替代真实档案影像，也不要把生成的人像当真人记录。

## 文件

- `examples/digital_human/`：全屏样片、运行时 `scene.js`、生成器 `make_scene.py`、资产、`build.sh` 与 `bench/`（记分卡、四份留出稿、v5/v6 报告）
- `examples/one_machine_dh/`：一器一理 B-52 样片＋晓晓画中画（`sample.mp4` / `sample.srt`）
- `tools/dh_pip.py`：画中画接入器（幂等写入/移除 `DH_PIP` 标记块）
