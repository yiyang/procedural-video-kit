"""Timing audit — the cheap gate that catches 90% of bad scripts.

Reads the timeline produced by `pvk tts` and checks each line against the
numbers a viewer actually feels: speaking rate, sentence length, subtitle
wrapping, and dead air between lines.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

CJK = re.compile(r"[\u3400-\u9fff]")

# A latin token is read far faster than its glyph count suggests: "AgentCore"
# is 9 characters but three spoken beats. Counting raw length made every
# mixed-script line look like it was delivered at 8 chars/s when the reader
# was actually moving at a normal pace, and made the subtitle wrap test
# reserve nine CJK-widths for one word. So: beats for pacing, display width
# for wrapping, and neither of them is len().
LATIN = re.compile(r"[A-Za-z]+")
DIGIT = re.compile(r"\d+")
PUNCT = "，。！？；：、（）「」『』“”‘’…—·,.!?;:()[]\"'"


def _units(text: str) -> float:
    """Spoken beats: one CJK char = 1, one latin token ~= 0.4 glyphs, one digit = 1."""
    total = 0.0
    i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        if ch in PUNCT or ch.isspace():
            i += 1
            continue
        m = LATIN.match(text, i)
        if m:
            word = m.group()
            total += max(1.0, len(word) * 0.4)
            i = m.end()
            continue
        m = DIGIT.match(text, i)
        if m:
            total += len(m.group())
            i = m.end()
            continue
        total += 1.0
        i += 1
    return total


def _width(text: str) -> float:
    """Subtitle display width: a CJK glyph is two latin cells, a latin char one."""
    return sum(2.0 if CJK.match(c) else 1.0 for c in text)

DEFAULTS = {
    # Recalibrated for spoken-beat units (see _units): three accepted
    # scripts measured 3.40–3.89 mean, 1.97–4.89 extremes. A line under 2.6
    # is a fragment; over 5.2 is the reader rushing. Raw char/s thresholds
    # do not transfer to mixed Chinese/latin copy.
    "min_rate": 2.6,
    "max_rate": 5.2,
    "max_chars": 22,
    "per_line": 14,
    "max_rows": 2,
    "min_gap": 0.10,
    "max_gap": 0.70,
}




def _rows(text: str, per_line: int) -> list[str]:
    if len(text) <= per_line:
        return [text]
    rows, cur = [], ""
    for ch in text:
        cur += ch
        if len(cur) >= per_line or ch in "，。！？；：":
            rows.append(cur)
            cur = ""
    if cur:
        rows.append(cur)
    return rows


def audit(timeline_path: str | Path, **kw) -> dict:
    cfg = dict(DEFAULTS)
    cfg.update({k: v for k, v in kw.items() if v is not None})
    tl = json.loads(Path(timeline_path).read_text(encoding="utf-8"))
    lines = tl["lines"]

    issues: list[dict] = []
    rates = []
    for idx, e in enumerate(lines):
        dur = max(e["end"] - e["start"], 0.001)
        chars = _units(e["text"])
        rate = chars / dur
        rates.append(rate)

        if rate > cfg["max_rate"]:
            issues.append({"level": "FAIL", "line": idx, "kind": "too-fast",
                           "detail": f"{rate:.2f} beats/s", "text": e["text"]})
        elif rate < cfg["min_rate"]:
            issues.append({"level": "WARN", "line": idx, "kind": "too-slow",
                           "detail": f"{rate:.2f} beats/s", "text": e["text"]})

        if chars > cfg["max_chars"]:
            issues.append({"level": "FAIL", "line": idx, "kind": "long-line",
                           "detail": f"{chars:.0f} beats", "text": e["text"]})

        # The renderer wraps on punctuation and merges the overflow into the
        # last row, so a total-length test is the honest one: if two rows of
        # `per_line` cannot hold the line, it really will not fit.
        if _width(e["text"]) > cfg["per_line"] * cfg["max_rows"] * 2:
            issues.append({"level": "WARN", "line": idx, "kind": "subtitle-rows",
                           "detail": "%d w > %dx%d" % (_width(e["text"]), cfg["max_rows"], cfg["per_line"]),
                           "text": e["text"]})

        if idx + 1 < len(lines):
            # Measure the pause from where the voice actually stops. Neural
            # TTS clips carry trailing silence, so `end` (end of file) reports
            # a gap that is not there — and can even come out negative.
            e_end = e.get("spk_end", e["end"])
            gap = lines[idx + 1]["start"] - e_end
            if gap < cfg["min_gap"]:
                issues.append({"level": "WARN", "line": idx, "kind": "no-breath",
                               "detail": f"{gap:.2f}s", "text": e["text"]})
            elif gap > cfg["max_gap"]:
                issues.append({"level": "WARN", "line": idx, "kind": "dead-air",
                               "detail": f"{gap:.2f}s", "text": e["text"]})

    summary = {
        "lines": len(lines),
        "total": tl.get("total"),
        "speech": round(sum(e.get("spk_end", e["end"]) - e["start"] for e in lines), 2),
        "mean_rate": round(sum(rates) / max(len(rates), 1), 2),
        "min_rate": round(min(rates), 2) if rates else 0,
        "max_rate": round(max(rates), 2) if rates else 0,
        "fail": sum(1 for i in issues if i["level"] == "FAIL"),
        "warn": sum(1 for i in issues if i["level"] == "WARN"),
    }
    return {"summary": summary, "issues": issues}


def report(result: dict) -> int:
    s = result["summary"]
    print(f"lines {s['lines']} · total {s['total']}s · speech {s['speech']}s · "
          f"rate {s['mean_rate']} ({s['min_rate']}–{s['max_rate']}) char/s")
    for i in result["issues"]:
        print(f"  [{i['level']}] #{i['line']:03d} {i['kind']:<13} {i['detail']:<14} {i['text'][:34]}")
    print(f"FAIL {s['fail']} · WARN {s['warn']}")
    return 1 if s["fail"] else 0
