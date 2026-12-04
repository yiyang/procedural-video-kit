"""Frames + voice (+ optional bed music) → MP4."""

from __future__ import annotations

import json
import subprocess
from pathlib import Path


def _has_encoder(name: str) -> bool:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-encoders"], capture_output=True, text=True)
    return name in r.stdout


def compose(
    frames_dir: str | Path,
    voice: str | Path,
    out: str | Path,
    fps: int = 24,
    timeline: str | Path | None = None,
    total: float | None = None,
    bgm: str | Path | None = None,
    bgm_db: float = -26,
    crf: int = 18,
    pattern: str = "f%05d.jpg",
    start: int = 0,
) -> Path:
    frames_dir = Path(frames_dir)
    voice = Path(voice)
    out = Path(out)

    if total is None and timeline:
        total = json.loads(Path(timeline).read_text(encoding="utf-8")).get("total")
    if total is None:
        n = len(list(frames_dir.glob("*.jpg")))
        total = n / fps

    # A single missing frame makes ffmpeg's image2 demuxer stop silently, so
    # the film comes out short with no error. Check the sequence first.
    if "%" in pattern:
        want = int(round(total * fps))
        gap = [i for i in range(start, start + want) if not (frames_dir / (pattern % i)).exists()]
        if gap:
            head = ", ".join(str(i) for i in gap[:6])
            tail = "" if len(gap) <= 6 else f" ... (+{len(gap) - 6} more)"
            raise SystemExit(
                f"{len(gap)} frame(s) missing under {frames_dir} starting at {head}{tail}; "
                f"re-render those before composing."
            )

    cmd = ["ffmpeg", "-y", "-v", "error",
           "-framerate", str(fps), "-start_number", str(start),
           "-i", str(frames_dir / pattern),
           "-i", str(voice)]
    if bgm:
        cmd += ["-i", str(bgm)]

    cmd += ["-map", "0:v"]
    if bgm:
        cmd += [
            "-filter_complex",
            f"[2:a]volume={bgm_db}dB[bed];[1:a][bed]amix=inputs=2:duration=first:dropout_transition=0[aout]",
            "-map", "[aout]",
        ]
    else:
        cmd += ["-map", "1:a"]
    cmd += [
        "-c:v", "libx264", "-preset", "medium", "-crf", str(crf),
        "-pix_fmt", "yuv420p", "-r", str(fps),
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-t", f"{total:.3f}",
        "-movflags", "+faststart",
        str(out),
    ]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr[-1200:])
    print(f"composed -> {out}  {total:.2f}s")
    return out
