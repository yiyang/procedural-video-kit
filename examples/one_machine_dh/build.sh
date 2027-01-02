#!/usr/bin/env bash
# 一器一理（B-52）＋ 晓晓数字人画中画：一条命令重跑
set -euo pipefail
cd "$(dirname "$0")"

export PYTHONPATH="$(cd ../.. && pwd)${PYTHONPATH:+:$PYTHONPATH}"
PVK="python3 -m pvk.cli"
BG="#07131d"

$PVK tts lines.json --out work/audio --voice zh-CN-XiaoxiaoNeural --speed 1.05 --srt sample.srt
$PVK audit work/audio/timeline.json
python3 ../../tools/dh_pip.py --timeline work/audio/timeline.json --scene . \
    --cx 916 --cy 290 --r 104 --ring "#ffcf82"
$PVK readcheck . --timeline work/audio/timeline.json --bg "$BG" --wait 1500
$PVK render . --out work/frames --timeline work/audio/timeline.json --bg "$BG" --wait 1500 --workers 2
$PVK compose --frames work/frames/frames --voice work/audio/voice.wav \
    --out sample.mp4 --timeline work/audio/timeline.json
$PVK qc sample.mp4 --frames-out work/qc
