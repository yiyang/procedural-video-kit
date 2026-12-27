#!/usr/bin/env bash
# 开源星探 · 一条命令从稿子到成片（9:16 竖屏 1080x1920 24fps，edge 免费 TTS + 程序化科技配乐）
# 竖屏三段式：上介绍（eyebrow+大标题）／中舞台划重点动效／下「划重点」条+居中粗白字幕；
# LOGO 由 pvk 默认叠在右上（x≈830~1020, y≈54~120），render 用 --logo on，不要 --logo off。
set -euo pipefail
cd "$(dirname "$0")"

export PYTHONPATH="$(cd ../.. && pwd)${PYTHONPATH:+:$PYTHONPATH}"
PVK="python3 -m pvk.cli"

$PVK tts lines.json --out work/audio --voice zh-CN-YunjianNeural --speed 1.3 --srt work/cut.srt
$PVK audit work/audio/timeline.json
python3 srt.py
$PVK readcheck . --timeline work/audio/timeline.json --width 1080 --height 1920 --bg "#060B16" --wait 1200
$PVK render . --out work/frames --timeline work/audio/timeline.json --width 1080 --height 1920 \
    --fps 24 --bg "#060B16" --logo on --wait 1500 --workers 4

python3 music.py
# 人声原本是单声道，直接和双声道配乐 amix 会被 ffmpeg 上混时压低 3dB；先无损转双声道
ffmpeg -v error -y -i work/audio/voice.wav -af "pan=stereo|c0=c0|c1=c0" -c:a pcm_s16le work/audio/voice_stereo.wav
$PVK compose --frames work/frames/frames --voice work/audio/voice_stereo.wav \
    --bgm work/music.wav --bgm-db -16 \
    --out work/star_scout_ep01.mp4 --timeline work/audio/timeline.json
$PVK qc work/star_scout_ep01.mp4 --frames-out work/qc

python3 cover.py