"""对齐闸：验配音，不绕道找另一个模型猜。

2026-12-22 复盘：拿 Whisper 小模型去回检火山 TTS，同音字会大面积听岔（一次实测近四成），
再逐条写 asr 预期去压，等于把闸门废掉还留个样子。
火山自己返回字级对齐，验它才是直接证据。这一闸只做两件事：

  1. 每行 `words[].w` 按顺序拼回去，去掉标点空白后，必须和该行 `text` 一字不差；
  2. 按 `start`→`spk_end` 从 `voice.wav` 切出每句，说话段 RMS 不得低于 `--min-dbfs`，
     声音时长不得短于 `--min-dur`，确认每句都真有声音，没有静音或截尾。

退出码：0 全过；1 有 FAIL；2 没跑成（找不到 timeline / wav）。
"""

from __future__ import annotations

import json
import math
import re
import wave
from array import array
from pathlib import Path

STRIP = re.compile(r"[\s，。！？；：、（）「」『』“”‘’…—·,.!?;:()\[\]\"'\-–—%％/]")
MIN_DBFS = -45.0
MIN_DUR = 0.15


def norm(s: str) -> str:
    return STRIP.sub("", s).lower()


def _first_diff(a: str, b: str) -> int:
    for k, (x, y) in enumerate(zip(a, b)):
        if x != y:
            return k
    return min(len(a), len(b))


class _Wav:
    def __init__(self, path: Path):
        wf = wave.open(str(path), "rb")
        self.sr = wf.getframerate()
        self.sw = wf.getsampwidth()
        self.ch = wf.getnchannels()
        raw = wf.readframes(wf.getnframes())
        wf.close()
        if self.sw == 1:
            self.samples = [float(b - 128) for b in raw]
            self.scale = 128.0
        elif self.sw == 2:
            self.samples = array("h")
            self.samples.frombytes(raw)
            self.scale = 32768.0
        elif self.sw == 4:
            self.samples = array("i")
            self.samples.frombytes(raw)
            self.scale = 2147483648.0
        else:
            raise SystemExit(f"aligncheck: unsupported sample width {self.sw}")
        if self.ch > 1:
            self.samples = self.samples[:: self.ch]
            self.ch = 1

    def dbfs(self, t0: float, t1: float) -> float | None:
        i0 = max(0, int(round(t0 * self.sr)))
        i1 = min(len(self.samples), int(round(t1 * self.sr)))
        if i1 <= i0:
            return None
        seg = self.samples[i0:i1]
        ms = sum(float(x) * float(x) for x in seg) / len(seg)
        if ms <= 0:
            return -120.0
        return 20.0 * math.log10(math.sqrt(ms) / self.scale + 1e-12)


def check(timeline_path, wav_path=None, min_dbfs: float = MIN_DBFS, min_dur: float = MIN_DUR,
          verbose: bool = False) -> int:
    tp = Path(timeline_path)
    if not tp.exists():
        print(f"aligncheck: NOT CHECKED — 找不到 {tp}")
        return 2
    tl = json.loads(tp.read_text(encoding="utf-8"))
    lines = tl.get("lines") or []
    if not lines:
        print("aligncheck: NOT CHECKED — timeline 里没有 lines")
        return 2

    wp = Path(wav_path) if wav_path else tp.parent / "voice.wav"
    wav = _Wav(wp) if wp.exists() else None

    bad_align = bad_energy = 0
    levels: list[tuple[float, int]] = []
    total_chars = 0
    for idx, ln in enumerate(lines):
        text = str(ln.get("text", ""))
        words = ln.get("words") or []
        wtext = "".join(str(w.get("w", "")) for w in words)
        a, b = norm(text), norm(wtext)
        total_chars += len(a)
        if not words:
            bad_align += 1
            print(f"FAIL  #{idx:<3d} 没有 words（不是火山对齐的 timeline，或这一行漏了对齐）")
        elif a != b:
            bad_align += 1
            k = _first_diff(a, b)
            got = a[k:k + 8] if k < len(a) else "∅"
            heard = b[k:k + 8] if k < len(b) else "∅"
            print(f"FAIL  #{idx:<3d} 对齐不符  稿 {len(a)} 字 / 对齐 {len(b)} 字  第 {k + 1} 字起：稿「{got}」vs 对齐「{heard}」")
        elif verbose:
            print(f"OK    #{idx:<3d} align  {len(a)} 字")

        if wav is None:
            continue
        start = float(ln.get("start", 0.0))
        spk_end = float(ln.get("spk_end", ln.get("end", 0.0)))
        dur = spk_end - start
        db = wav.dbfs(start, spk_end)
        ok = db is not None and db >= min_dbfs and dur >= min_dur
        if not ok:
            bad_energy += 1
            why = "切不出片段" if db is None else (
                f"电平 {db:.1f} dBFS < {min_dbfs:.0f}" if db < min_dbfs else f"有声时长 {dur:.2f}s < {min_dur:.2f}s")
            print(f"FAIL  #{idx:<3d} 没声音  {why}")
        elif db is not None:
            levels.append((db, idx))

    if not bad_align:
        print(f"align  OK — {len(lines)} 句 words 拼回与稿子一字不差（{total_chars} 字）")
    else:
        print(f"align  {len(lines) - bad_align}/{len(lines)} OK，{bad_align} FAIL")

    if wav is None:
        print(f"energy NOT CHECKED — 找不到 {wp}（对齐已验，切片能量没验）")
        return 2 if not bad_align else 1
    if levels:
        lo = min(levels)
        head = "energy OK —" if not bad_energy else "energy"
        print(f"{head} {len(lines) - bad_energy}/{len(lines)} 句有声（≥{min_dbfs:.0f} dBFS、≥{min_dur:.2f}s），"
              f"最低 #{lo[1]} {lo[0]:.1f} dBFS")
    if bad_energy:
        print(f"energy {len(lines) - bad_energy}/{len(lines)} OK，{bad_energy} FAIL")
    return 1 if (bad_align or bad_energy) else 0