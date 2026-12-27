#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 timeline.json 重出干净 SRT：一句一条、不拆英文词、不留断行。

用法：python3 examples/star_scout/srt.py
输出：work/star_scout_ep01.srt
"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
TL = HERE / "work" / "audio" / "timeline.json"
OUT = HERE / "work" / "star_scout_ep01.srt"


def ts(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000))
    h, ms = divmod(ms, 3600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main() -> None:
    tl = json.loads(TL.read_text(encoding="utf-8"))
    lines = tl["lines"]
    total = float(tl["total"])
    out = []
    for i, ln in enumerate(lines):
        start = float(ln["start"])
        end = float(lines[i + 1]["start"]) if i + 1 < len(lines) else total
        text = " ".join(str(ln["text"]).split())
        out.append(f"{i + 1}\n{ts(start)} --> {ts(end)}\n{text}\n")
    OUT.write_text("\n".join(out), encoding="utf-8")
    print(f"srt -> {OUT}  ({len(lines)} entries)")


if __name__ == "__main__":
    main()