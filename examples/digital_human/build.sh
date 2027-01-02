#!/usr/bin/env bash
# 2D 数字人全屏样片：稿 → 配音 → 生成口型权重 → 渲染 → 合成 → QC
# 本样片只有内置字幕、没有 D.text 大字，readcheck 无字可验，故不跑。
set -euo pipefail
cd "$(dirname "$0")"

export PYTHONPATH="$(cd ../.. && pwd)${PYTHONPATH:+:$PYTHONPATH}"
PVK="python3 -m pvk.cli"
BG="#20201e"

$PVK tts lines.json --out work/audio --voice zh-CN-XiaoxiaoNeural --speed 1.0 --srt sample.srt
$PVK audit work/audio/timeline.json
python3 make_scene.py .
$PVK render . --out work/frames --timeline work/audio/timeline.json --bg "$BG" --wait 1500 --workers 2
$PVK compose --frames work/frames/frames --voice work/audio/voice.wav \
    --out sample.mp4 --timeline work/audio/timeline.json
$PVK qc sample.mp4 --frames-out work/qc
