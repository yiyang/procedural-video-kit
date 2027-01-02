# 一器一理（B-52）＋ 晓晓数字人画中画

在 [`examples/one_machine`](../one_machine/) 的 B-52 样片上，用 `tools/dh_pip.py` 给右上角挂一个 208px 的小圆数字人：19.51 秒、6 句、1080×1920 / 24fps，晓晓 `zh-CN-XiaoxiaoNeural` 1.05。数字人头肩在圆里跟着同一份 `timeline.json` 做口型、眨眼、微笑、点头、挑眉和呼吸微晃，原场景一行业务代码没动。

## 一条命令

```bash
bash build.sh
```

先照常 `pvk tts` → `pvk audit`，再跑 `python3 ../../tools/dh_pip.py --timeline work/audio/timeline.json --scene . --cx 916 --cy 290 --r 104 --ring "#ffcf82"` 注入画中画，之后 `pvk readcheck` → `pvk render` → `pvk compose` → `pvk qc`，输出 `sample.mp4`、`sample.srt`。

## 文件

- `scene.js` — 原一器一理场景＋顶部 `DH_PIP` 注入块（可重复被 `dh_pip.py` 替换）
- `assets/dh/` — 画中画用的底图（`base_studio.png` 素色影棚底）与口型/表情贴片
- `assets/b52_usaf.jpg` — 原一器一理开场公版照片
- `lines.json` / `sample.mp4` / `sample.srt` / `build.sh` — 样片稿、成片、字幕与一条命令

## 调整位置

默认圆心 `(916,290)`、半径 `104`，在右上 LOGO 下方；换栏目时改 `--cx/--cy/--r`，亮底/暗底改 `--ring`；不想挂就 `--off`，或删掉 `scene.js` 顶部 `// ==== DH_PIP_BEGIN ====` 到 `// ==== DH_PIP_END ====` 的块。详细参数与适配边界见 [`docs/digital-human.md`](../../docs/digital-human.md)。
