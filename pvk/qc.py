"""Post-render checks that a machine can actually make.

Numbers here are the ones that cause silent failures: wrong duration, clipped
audio, an odd frame at the very start, a black tail. Taste still needs eyes —
`pvk qc` deliberately stops at "is the file well-formed".
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path


def _probe(path: str | Path) -> dict:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)],
        capture_output=True, text=True,
    )
    if r.returncode:
        raise RuntimeError(r.stderr)
    return json.loads(r.stdout)


def _volume(path: str | Path) -> tuple[float, float]:
    r = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(path), "-af", "volumedetect", "-f", "null", "/dev/null"],
        capture_output=True, text=True,
    )
    out = r.stderr
    mean = max_ = None
    for ln in out.splitlines():
        if "mean_volume:" in ln:
            mean = float(ln.split("mean_volume:")[1].split("dB")[0])
        if "max_volume:" in ln:
            max_ = float(ln.split("max_volume:")[1].split("dB")[0])
    return mean, max_


def run(video: str | Path, frames_out: str | Path = "work/qc") -> int:
    video = Path(video)
    frames_out = Path(frames_out)
    frames_out.mkdir(parents=True, exist_ok=True)

    info = _probe(video)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    dur = float(info["format"]["duration"])
    size_mb = int(info["format"]["size"]) / 1e6

    print(f"file      {video.name}  {size_mb:.1f} MB")
    print(f"video     {v['width']}×{v['height']}  {v['r_frame_rate']}  {v['codec_name']}")
    print(f"audio     {(a['codec_name'] + ' ' + str(a.get('sample_rate'))) if a else 'NONE'}")

    mean, maxv = _volume(video)
    print(f"loudness  mean {mean} dB · peak {maxv} dB  {'OK' if maxv <= -0.8 else 'CLIPPING RISK'}")

    # first / middle / last frame, so nobody ships a blank opener or a lost closer
    picks = [0.02, 0.5, max(0.98, 1 - 0.5 / dur)]
    for i, frac in enumerate(picks):
        t = dur * frac
        dst = frames_out / f"qc_{i}_{t:.1f}s.jpg"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.2f}", "-i", str(video),
                        "-frames:v", "1", "-q:v", "3", str(dst)], check=True)
        print(f"  sample  {dst}")

    ok = (a is not None) and (maxv <= -0.8) and (dur > 0)
    print("verdict   " + ("pass" if ok else "inspect the flags above"))
    return 0 if ok else 1
