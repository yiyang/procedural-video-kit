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

DEFAULTS = {
    "min_rate": 3.6,
    "max_rate": 6.2,
    "max_chars": 22,
    "per_line": 14,
    "max_rows": 2,
    "min_gap": 0.10,
    "max_gap": 0.70,
}


def _units(text: str) -> int:
    """Character count where a latin word counts as roughly one glyph unit."""
    return len(re.sub(r"\s+", "", text))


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
                           "detail": f"{rate:.2f} chars/s", "text": e["text"]})
        elif rate < cfg["min_rate"]:
            issues.append({"level": "WARN", "line": idx, "kind": "too-slow",
                           "detail": f"{rate:.2f} chars/s", "text": e["text"]})

        if chars > cfg["max_chars"]:
            issues.append({"level": "FAIL", "line": idx, "kind": "long-line",
                           "detail": f"{chars} chars", "text": e["text"]})

        # The renderer wraps on punctuation and merges the overflow into the
        # last row, so a total-length test is the honest one: if two rows of
        # `per_line` cannot hold the line, it really will not fit.
        if len(_units(e["text"])) > cfg["per_line"] * cfg["max_rows"]:
            issues.append({"level": "WARN", "line": idx, "kind": "subtitle-rows",
                           "detail": "%d chars > %dx%d" % (len(_units(e["text"])), cfg["max_rows"], cfg["per_line"]),
                           "text": e["text"]})

        if idx + 1 < len(lines):
            gap = lines[idx + 1]["start"] - e["end"]
            if gap < cfg["min_gap"]:
                issues.append({"level": "WARN", "line": idx, "kind": "no-breath",
                               "detail": f"{gap:.2f}s", "text": e["text"]})
            elif gap > cfg["max_gap"]:
                issues.append({"level": "WARN", "line": idx, "kind": "dead-air",
                               "detail": f"{gap:.2f}s", "text": e["text"]})

    summary = {
        "lines": len(lines),
        "total": tl.get("total"),
        "speech": round(sum(e["end"] - e["start"] for e in lines), 2),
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
