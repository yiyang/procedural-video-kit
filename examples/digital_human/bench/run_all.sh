#!/usr/bin/env bash
# 重跑数字人 benchmark 全套：样片 + 四份留出稿
# 用法：bash examples/digital_human/bench/run_all.sh [标签]   标签缺省 v6；报告写到 bench/reports/<标签>_*.json
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHONPATH="$(cd ../.. && pwd)${PYTHONPATH:+:$PYTHONPATH}"
PVK="${PVK:-python3 -m pvk.cli}"
TAG="${1:-v6}"
mkdir -p bench/reports

if [ ! -f work/audio/voice.wav ]; then
  $PVK tts lines.json --out work/audio --voice zh-CN-XiaoxiaoNeural --speed 1.0 --srt sample.srt
fi
python3 make_scene.py . > /dev/null
python3 bench/bench.py . --json "bench/reports/${TAG}_hero.json"

for c in caseA_normal caseB_numbers caseC_questions caseD_fatigue; do
  d="bench/suite/$c"
  if [ ! -f "$d/audio/voice.wav" ]; then
    $PVK tts "$d/lines.json" --out "$d/audio" --voice zh-CN-XiaoxiaoNeural --speed 1.0
  fi
  python3 make_scene.py "$d" > /dev/null
  python3 bench/bench.py "$d" --json "bench/reports/${TAG}_${c}.json"
done
