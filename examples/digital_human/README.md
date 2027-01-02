# 2D 数字人 · 晓晓全屏样片（8.64 秒）

一张底图＋12 张口型/表情贴片，按 `timeline.json` 逐帧做权重混合的 Canvas 2D 数字人样片：1080×1920 / 24fps、晓晓 `zh-CN-XiaoxiaoNeural` 1.0、两句“熊猫说说数字主播”自我介绍。完整原理、画中画用法与边界见 [`docs/digital-human.md`](../../docs/digital-human.md)。

## 一条命令

```bash
bash build.sh
```

依次跑 `pvk tts` → `pvk audit` → `make_scene.py` → `pvk render` → `pvk compose` → `pvk qc`，输出 `sample.mp4`、`sample.srt`（样片只有内置字幕、没有 `D.text`，`readcheck` 不跑）。需要 `pypinyin`：`pip install -e ".[dh]"`。

## 文件

- `assets/` — 底图（`base.png` 全屏原图、`base_studio.png` 素色影棚底）、9 个口型贴片、3 个表情贴片与 `meta.json`
- `make_scene.py` — 读 `audio/timeline.json` + `assets/meta.json` 生成 `scene.js` 和 `cues.json`
- `scene.js` — v6 场景（内嵌逐帧权重、眨眼/点头/挑眉）；可被 `tools/dh_pip.py` 复用口径
- `lines.json` / `script.md` — 样片稿
- `sample.mp4` / `sample.srt` — 当前成片与字幕
- `build.sh` — 一条命令重跑
- `bench/` — 自动记分卡、四份留出稿（音频不入库，首次跑会生成）与 v5/v6 报告；见 `bench/README.md`

## 换一期怎么改

改 `lines.json` 或换成自己的稿，重跑 `pvk tts` 后用 `make_scene.py` 生成新的 `scene.js`；换人物就替换 `assets/` 并同步 `meta.json` 的贴片盒与坐标。`work/` 是产物目录，不入库。
