#!/usr/bin/env bash
# 一条命令跑完：稿 → 配音 → 时间轴 → 帧 → 成片
set -euo pipefail
cd "$(dirname "$0")"

: "${SPEED:=1.15}"      # 财经/知识类口播的默认节奏
: "${BG:=#F4EEE2}"

PYTHONPATH=../.. python3 -m pvk.cli tts lines.json --out work/audio --srt work/cut.srt --speed "$SPEED"
PYTHONPATH=../.. python3 -m pvk.cli audit work/audio/timeline.json
PYTHONPATH=../.. python3 -m pvk.cli render . --out work/frames --timeline work/audio/timeline.json --bg "$BG"
PYTHONPATH=../.. python3 -m pvk.cli compose --frames work/frames/frames --voice work/audio/voice.wav \
  --out work/hello.mp4 --timeline work/audio/timeline.json
PYTHONPATH=../.. python3 -m pvk.cli qc work/hello.mp4 --frames-out work/qc
