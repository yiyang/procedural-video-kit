#!/usr/bin/env bash
# 小窗引述 · 一条命令从稿子到成片（edge 免费 TTS + 程序化配乐）
set -euo pipefail
cd "$(dirname "$0")"

export PYTHONPATH="$(cd ../.. && pwd)${PYTHONPATH:+:$PYTHONPATH}"
PVK="python3 -m pvk.cli"

$PVK tts lines.json --out work/audio --voice zh-CN-XiaoxiaoNeural --speed 1.0 --srt work/cut.srt
$PVK audit work/audio/timeline.json
$PVK readcheck . --timeline work/audio/timeline.json --wait 1500
$PVK render . --out work/frames --timeline work/audio/timeline.json --bg "#000000" --wait 1500 --workers 2

python3 music.py
# 人声原本是单声道，直接和双声道配乐 amix 会被 ffmpeg 上混时压低 3dB；先无损转双声道
ffmpeg -v error -y -i work/audio/voice.wav -af "pan=stereo|c0=c0|c1=c0" -c:a pcm_s16le work/audio/voice_stereo.wav
$PVK compose --frames work/frames/frames --voice work/audio/voice_stereo.wav \
    --bgm work/music.wav --bgm-db -18 \
    --out work/window_quote_demo.mp4 --timeline work/audio/timeline.json
$PVK qc work/window_quote_demo.mp4 --frames-out work/qc