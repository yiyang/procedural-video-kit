#!/usr/bin/env bash
# 观点片 · 样片（《发布会欠的账》）一条命令：稿 → 配音 → 验读 → 渲染 → 合成 → QC
set -euo pipefail
cd "$(dirname "$0")"

export PYTHONPATH="$(cd ../.. && pwd)${PYTHONPATH:+:$PYTHONPATH}"
PVK="python3 -m pvk.cli"
BG="#07111a"

$PVK tts lines.json --out work/audio --voice zh-CN-YunjianNeural --speed 1.15 --srt sample.srt
$PVK audit work/audio/timeline.json
$PVK readcheck . --timeline work/audio/timeline.json --bg "$BG" --wait 1500
$PVK render . --out work/frames --timeline work/audio/timeline.json --bg "$BG" --wait 1500 --workers 2
$PVK compose --frames work/frames/frames --voice work/audio/voice.wav \
    --out sample.mp4 --timeline work/audio/timeline.json
$PVK qc sample.mp4 --frames-out work/qc