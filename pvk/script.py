"""Split a plain script into speakable lines.

Long paragraphs are the single most common reason a voice-over sounds like
dictation: the synth has no idea where the sentence wants to breathe. This
splits on punctuation, then trims clauses that are still too long for a
subtitle row.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

SPLIT = re.compile(r"(?<=[。！？；!?;\n])")
CLAUSE = re.compile(r"(?<=[，、,:：])")


def split_to_lines(src: str | Path, dst: str | Path, per_line: int = 22,
                   voice: str = "zh-CN-YunjianNeural") -> list[dict]:
    text = Path(src).read_text(encoding="utf-8")
    text = re.sub(r"[#*>`\-]{1,3}", "", text)
    text = re.sub(r"\n{2,}", "\n", text).strip()

    raw: list[str] = []
    for sent in SPLIT.split(text):
        s = sent.strip()
        if not s:
            continue
        if len(s) <= per_line:
            raw.append(s)
            continue
        # still too long: break at commas, keeping the punctuation on the left
        buf = ""
        for clause in CLAUSE.split(s):
            if len(buf) + len(clause) > per_line and buf:
                raw.append(buf.strip())
                buf = clause
            else:
                buf += clause
        if buf.strip():
            raw.append(buf.strip())

    lines = [{"text": t, "rate": "+0%", "pitch": "+0Hz", "voice": voice} for t in raw]
    Path(dst).write_text(json.dumps(lines, ensure_ascii=False, indent=2), encoding="utf-8")
    mean = sum(len(x["text"]) for x in lines) / max(len(lines), 1)
    print(f"{len(lines)} lines · mean {mean:.1f} chars · longest {max(len(x['text']) for x in lines)} -> {dst}")
    return lines
