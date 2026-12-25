"""Text → per-line audio → exact timeline.

Voice is deliberately pluggable. `edge` uses Microsoft Edge's free neural
voices (no key, no credits); `silent` synthesises timing only, so the whole
render pipeline can be exercised offline in CI without a single API call.
"""

from __future__ import annotations

import asyncio
import json
import math
import os
import re
import shutil
import subprocess
import time
import wave
from pathlib import Path

SR = 48000
CJK = re.compile(r"[\u3400-\u9fff]")


# ------------------------------------------------------------------ utilities
def _run(cmd: list[str]) -> None:
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(f"{cmd[0]} failed: {r.stderr[-800:]}")


def to_wav(src: str | Path, dst: str | Path) -> float:
    """Decode anything ffmpeg understands into 48k mono s16 wav. Returns seconds."""
    _run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", str(SR), "-ac", "1", "-f", "wav", str(dst)])
    with wave.open(str(dst), "rb") as w:
        return w.getnframes() / w.getframerate()


def read_samples(path: str | Path) -> bytes:
    with wave.open(str(path), "rb") as w:
        return w.readframes(w.getnframes())


def silence(seconds: float) -> bytes:
    n = int(max(seconds, 0) * SR)
    return b"\x00\x00" * n


def count_units(text: str) -> float:
    """Speech weight: CJK counts 1, latin words ~ half, digits ~ half."""
    n = 0.0
    for ch in text:
        if CJK.match(ch):
            n += 1
        elif ch.isalnum():
            n += 0.5
        elif ch in "，,、；;：:":
            n += 0.6
        elif ch in "。.！!？?":
            n += 0.8
    return max(n, 0.5)


def has_speech(text: str) -> bool:
    return bool(re.search(r"[0-9A-Za-z\u3400-\u9fff]", text))


def normalize_rate(rate: str | float | int | None, speed: float = 1.0) -> str:
    """Accepts '+30%' / 30 / None and applies a global speed multiplier."""
    if rate is None:
        base = 0.0
    elif isinstance(rate, str):
        base = float(rate.strip().rstrip("%")) if rate.strip() else 0.0
    else:
        base = float(rate)
    v = ((1 + base / 100.0) * speed - 1) * 100
    v = max(-50, min(100, round(v)))
    return f"{v:+d}%"


def normalize_pitch(p: str | float | int | None) -> str:
    if p is None:
        return "+0Hz"
    if isinstance(p, str):
        return p if p.endswith("Hz") else f"{p}Hz"
    return f"{p:+d}Hz"


# ------------------------------------------------------------------ synthesis
async def _edge_save(text: str, voice: str, rate: str, pitch: str, dst: Path) -> list[dict]:
    """Synthesise one line, keeping the per-word timing edge-tts streams.

    edge-tts defaults to `boundary="SentenceBoundary"`, so a plain `save()`
    hands back audio with no cue points inside the line: every later stage
    can only see "this sentence starts at 12.4s", never which syllable lands
    at 12.9s. Subtitles then get folded by guessed width and scene beats get
    rounded to the sentence — the coarse granularity shows up much later as
    chopped English words and sentences split apart to fit pacing.
    """
    import edge_tts

    last = None
    for attempt in range(4):
        try:
            words: list[dict] = []
            buf = bytearray()
            c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
            async for ch in c.stream():
                if ch["type"] == "audio":
                    buf += ch["data"]
                elif ch["type"] == "WordBoundary":
                    # offset/duration arrive in 100ns ticks, measured from the
                    # start of this clip's own audio.
                    words.append({
                        "t": round(ch["offset"] / 1e7, 3),
                        "d": round(ch["duration"] / 1e7, 3),
                        "w": ch["text"],
                    })
            if buf:
                dst.write_bytes(bytes(buf))
                return words
        except Exception as e:  # network hiccups are common and transient
            last = e
            await asyncio.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"edge tts failed for {text[:20]!r}: {last}")


def load_lines(path: str | Path, default_voice: str) -> list[dict]:
    raw = json.loads(Path(path).read_text(encoding="utf-8"))
    out = []
    for i, item in enumerate(raw):
        if isinstance(item, str):
            d = {"text": item}
        elif isinstance(item, (list, tuple)):
            d = {"text": item[0], "rate": item[1] if len(item) > 1 else None,
                 "pitch": item[2] if len(item) > 2 else None}
        else:
            d = dict(item)
        d.setdefault("voice", default_voice)
        d["i"] = i
        out.append(d)
    return out


# --------------------------------------------------------------- block mode
# 2026-12-19 科普老杨第 11 期复盘：volc 分支逐句调 synth，每句请求只带一句
# 话，模型每句重新起调，前一句的尾音、气息、重音都带不到下一句。实测 66 句
# 句内语速 4.63~8.55 字/秒（均 6.01，句间标准差 0.81），说话段平均电平从
# −28.4 到 −20.2 dB 差 8 dB。修法是换生成单位：把最终稿整篇（或按幕、按块）
# 送一次，停顿和呼吸交给模型，再拿字级对齐回填到每一句。
# 2026-12-25 起 edge 与 volc 的默认都是 --unit block（整稿一气读完）；
# 逐句模式保留为 --unit line，只在多人对话、逐句改语速/音色时显式指定。


def _norm_chars(text: str) -> str:
    """只留念得出来的字符：去标点、去空白。用来跟对齐 token 对字。"""
    return re.sub(r"[^\u3400-\u9fffA-Za-z0-9]", "", text)


def _block_text(block: list[dict]) -> str:
    """把一个块里的句子拼成送给模型的那一段。行尾没有标点的补一个逗号，
    让模型还听得见句界；有标点的原样拼。"""
    out = []
    for j, ln in enumerate(block):
        t = str(ln["text"]).strip()
        if j < len(block) - 1 and t and t[-1] not in "。！？；!?;…，,、：:.":
            t += "，"
        out.append(t)
    return "".join(out)


def _split_blocks(lines: list[dict], block_chars: int = 0) -> list[list[dict]]:
    """一个请求装哪些句子。

    1. 每行都带 ``act`` 字段 → 按幕切（「六幕切六段」）；
    2. ``block_chars`` > 0 → 整行整行地往块里装，不超过这个字数；
    3. 否则整篇一个请求。
    """
    if lines and all(ln.get("act") is not None for ln in lines):
        blocks: list[list[dict]] = []
        cur: list[dict] = []
        cur_act = None
        for ln in lines:
            if cur and ln.get("act") != cur_act:
                blocks.append(cur)
                cur = []
            cur.append(ln)
            cur_act = ln.get("act")
        if cur:
            blocks.append(cur)
        return blocks
    if block_chars and block_chars > 0:
        blocks, cur, n = [], [], 0
        for ln in lines:
            ln_len = len(str(ln["text"]))
            if cur and n + ln_len > block_chars:
                blocks.append(cur)
                cur, n = [], 0
            cur.append(ln)
            n += ln_len
        if cur:
            blocks.append(cur)
        return blocks
    return [list(lines)]


def _even_spans(block: list[dict], dur: float) -> list[list[float]]:
    ws = [max(count_units(str(ln["text"])), 0.5) for ln in block]
    tot = sum(ws) or 1.0
    out, t = [], 0.0
    for w in ws:
        seg = dur * w / tot
        out.append([t, t + seg])
        t += seg
    return out


def _align_line_spans(block: list[dict], cues: list[dict]) -> list[list[float]]:
    """字级对齐 → 每句一个 [起, 止]（秒，相对整块音频开头）。

    逐字匹配，再用 difflib 做模糊兜底：模型偶尔把数字读法写歪一点，
    一个对不上不能把后面所有句子都带偏。整段对不上就按字数比例摊。
    """
    from difflib import SequenceMatcher

    stream: list[tuple[str, float, float]] = []
    for c in cues:
        token = _norm_chars(str(c.get("w") or ""))
        if not token:
            continue
        t0 = float(c.get("t") or 0)
        d = float(c.get("d") or 0)
        n = len(token)
        for j, ch in enumerate(token):
            stream.append((ch, t0 + d * j / n, t0 + d * (j + 1) / n))
    s_text = "".join(ch for ch, _, _ in stream)
    norms = [_norm_chars(str(ln["text"])) for ln in block]
    t_text = "".join(norms)

    t2s: dict[int, int] = {}
    if s_text and t_text:
        for a, b, n in SequenceMatcher(None, t_text, s_text, autojunk=False).get_matching_blocks():
            for k in range(n):
                t2s[a + k] = b + k

    spans: list[list[float] | None] = []
    pos = 0
    for norm in norms:
        idx = [t2s[p] for p in range(pos, pos + len(norm)) if p in t2s]
        pos += len(norm)
        spans.append([stream[min(idx)][1], stream[max(idx)][2]] if idx else None)

    known = [i for i, sp in enumerate(spans) if sp]
    if not known:
        return [[round(a, 3), round(b, 3)] for a, b in _even_spans(block, sum(c["d"] for c in cues) if cues else 0.0)]

    # 对不上的连续几句：用前后已对上的句子夹出来的空档，按字数分
    missing = [i for i in range(len(spans)) if i not in known]
    j = 0
    while j < len(missing):
        k = j
        while k + 1 < len(missing) and missing[k + 1] == missing[k] + 1:
            k += 1
        run = missing[j:k + 1]
        prev_i = next((x for x in range(run[0] - 1, -1, -1) if x in known), None)
        next_i = next((x for x in range(run[-1] + 1, len(spans)) if x in known), None)
        lo = spans[prev_i][1] if prev_i is not None else 0.0
        hi = spans[next_i][0] if next_i is not None else spans[known[-1]][1] + 0.4 * len(run)
        weights = [max(len(norms[x]), 1) for x in run]
        total_w = sum(weights) or 1
        t = lo
        for x, w in zip(run, weights):
            seg = (hi - lo) * w / total_w
            spans[x] = [t, t + seg]
            t += seg
        j = k + 1
    return [[round(sp[0], 3), round(sp[1], 3)] for sp in spans]  # type: ignore[index]


def _assemble_block(
    lines: list[dict],
    blocks: list[list[dict]],
    pieces: list[tuple],
    out_dir: Path,
    voice: str,
    backend: str,
    speed: float,
    head: float,
    fps: int,
    block_gap: float = 0.45,
) -> dict:
    """edge / volc 共用：把整块音频拼成 voice.wav，用字级 cue 回填每句起止。"""
    # 音量：块音频原样拼，块间垫 block_gap；总长按样本数算死，和字级时间同源
    parts = [silence(head)]
    cursor = head
    entries: list[dict] = []
    k = 0
    for bi, blk, text, wav, cues, groups in pieces:
        with wave.open(str(wav), "rb") as w:
            dur = w.getnframes() / w.getframerate()
        block_abs = cursor
        if cues:
            spans = _align_line_spans(blk, cues)
        else:
            print("  warn: 对齐为空，按字数比例估算每句边界", flush=True)
            spans = [[round(a, 3), round(b, 3)] for a, b in _even_spans(blk, dur)]
        g_abs = [(float(g.get("start") or 0), float(g.get("end") or 0), g.get("text", "")) for g in groups]
        for ln, (rs, re_) in zip(blk, spans):
            start, end = block_abs + rs, block_abs + re_
            entry: dict = {
                "i": k,
                "text": ln["text"],
                "speaker": ln.get("speaker"),
                "voice": voice,
                "start": round(start, 3),
                "end": round(end, 3),
                "spk_end": round(end, 3),
                "dur": round(end - start, 3),
                "lead": 0.0,
                "block": bi,
            }
            lw = [{"t": round(block_abs + float(c["t"]), 3), "d": round(float(c["d"]), 3), "w": c["w"]}
                  for c in cues if float(c["t"]) + float(c["d"]) > rs - 0.02 and float(c["t"]) < re_ + 0.02]
            if lw:
                entry["words"] = lw
            mine = []
            for gs, ge, gt in g_abs:
                mid = (gs + ge) / 2
                if rs - 0.05 <= mid <= re_ + 0.05:
                    mine.append({"text": gt, "start": round(block_abs + gs, 3), "end": round(block_abs + ge, 3)})
            entry["groups"] = mine or [{"text": ln["text"], "start": round(start, 3), "end": round(end, 3)}]
            entries.append(entry)
            k += 1
        parts.append(read_samples(wav))
        cursor = block_abs + dur
        if bi < len(pieces) - 1:
            parts.append(silence(block_gap))
            cursor += block_gap

    # 每句的 end 算到下一句开口前（真正的落音在 spk_end）。和逐句模式的
    # 「clip 时长含尾静音」同义：audit 用它算语速，字幕和场景用它收句，
    # 不会因为整段连读、句间没垫静音就判成「太快」。
    for idx, e in enumerate(entries):
        nxt = entries[idx + 1]["start"] if idx + 1 < len(entries) else e["spk_end"]
        e["end"] = round(max(e["spk_end"], nxt), 3)
        e["dur"] = round(e["end"] - e["start"], 3)

    voice_wav = out_dir / "voice.wav"
    with wave.open(str(voice_wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        for p in parts:
            w.writeframes(p)

    total = round(cursor, 3)
    timeline = {
        "voice": voice,
        "backend": backend,
        "unit": "block",
        "speed": speed,
        "fps": fps,
        "head": head,
        "blocks": len(blocks),
        "total": total,
        "voice_end": round(entries[-1]["spk_end"], 3) if entries else 0,
        "lines": entries,
    }
    (out_dir / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_dir / "lines.used.json").write_text(
        json.dumps([{kk: v for kk, v in ln.items() if not kk.startswith("_")} for ln in lines],
                   ensure_ascii=False, indent=2), encoding="utf-8")
    mean = sum(len(e["text"]) for e in entries) / max(sum(e["dur"] for e in entries), 0.01)
    print(f"lines: {len(entries)}  blocks: {len(blocks)}  total: {total:.2f}s  "
          f"rate: {mean:.2f} chars/s  -> {voice_wav}")
    return timeline


def _build_block_volc(
    lines: list[dict],
    out_dir: Path,
    voice: str,
    speed: float,
    emotion: str | None,
    key: str,
    head: float,
    fps: int,
    block_chars: int = 0,
    block_gap: float = 0.45,
) -> dict:
    import hashlib

    from . import volc as volc_mod

    if voice not in volc_mod.VOLC_VOICES:
        raise SystemExit(
            f"volc 音色 ID 不存在：{voice!r}。\n可用音色见 pvk/volc.py 的 VOLC_VOICES，或官方音色表。")
    blocks = _split_blocks(lines, block_chars)
    blocks_dir = out_dir / "blocks"
    blocks_dir.mkdir(exist_ok=True)

    pieces = []
    for bi, blk in enumerate(blocks):
        text = _block_text(blk)
        h = hashlib.md5(f"{voice}|{speed:.3f}|{emotion}|block|{text}".encode()).hexdigest()[:10]
        wav = blocks_dir / f"b{bi:02d}_{h}.wav"
        cue = blocks_dir / f"b{bi:02d}_{h}.words.json"
        fresh = not (wav.exists() and cue.exists())
        if fresh:
            audio, groups = volc_mod.synth(text, voice, key, speed=speed, emotion=emotion)
            mp3 = blocks_dir / f"b{bi:02d}_{h}.mp3"
            mp3.write_bytes(audio)
            to_wav(mp3, wav)
            mp3.unlink(missing_ok=True)
            volc_mod.write_sidecar(cue, groups)
            time.sleep(0.25)  # stay under the per-second rate limit
        side = json.loads(cue.read_text(encoding="utf-8"))
        pieces.append((bi, blk, text, wav, side.get("words") or [], side.get("groups") or []))
        print(f"  block {bi + 1}/{len(blocks)}: {len(blk)} lines, {len(text)} chars, "
              f"{'synthesised' if fresh else 'cached'}", flush=True)

    return _assemble_block(lines, blocks, pieces, out_dir, voice, "volc", speed, head, fps,
                           block_gap=block_gap)


def _build_block_edge(
    lines: list[dict],
    out_dir: Path,
    voice: str,
    speed: float,
    head: float,
    fps: int,
    block_chars: int = 0,
    block_gap: float = 0.45,
) -> dict:
    """edge-tts 的整稿（或按幕/按块）模式：整篇一次请求，WordBoundary 回填每句。

    和 volc 版同构：按 act / block_chars 切块（默认整篇一块），块音频缓存在
    blocks/，再用 _align_line_spans 把逐词 cue 映射回每句。整稿模式只用
    --voice 与 --speed，逐行的 voice / rate / pitch 不生效；多人对话走 --unit line。
    """
    import hashlib

    blocks = _split_blocks(lines, block_chars)
    blocks_dir = out_dir / "blocks"
    blocks_dir.mkdir(exist_ok=True)
    rate = normalize_rate(None, speed)
    pitch = "+0Hz"
    pieces: list[tuple] = []

    async def synth_blocks() -> None:
        for bi, blk in enumerate(blocks):
            text = _block_text(blk)
            h = hashlib.md5(f"{voice}|{rate}|{pitch}|wb-block|{text}".encode()).hexdigest()[:10]
            wav = blocks_dir / f"b{bi:02d}_{h}.wav"
            cue = blocks_dir / f"b{bi:02d}_{h}.words.json"
            fresh = not (wav.exists() and cue.exists())
            if fresh:
                mp3 = blocks_dir / f"b{bi:02d}_{h}.mp3"
                words = await _edge_save(text, voice, rate, pitch, mp3)
                to_wav(mp3, wav)
                mp3.unlink(missing_ok=True)
                cue.write_text(json.dumps(words, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            cues = json.loads(cue.read_text(encoding="utf-8"))
            pieces.append((bi, blk, text, wav, cues, []))
            print(f"  block {bi + 1}/{len(blocks)}: {len(blk)} lines, {len(text)} chars, "
                  f"{'synthesised' if fresh else 'cached'}", flush=True)

    asyncio.run(synth_blocks())
    return _assemble_block(lines, blocks, pieces, out_dir, voice, "edge", speed, head, fps,
                           block_gap=block_gap)


def build(
    lines_path: str | Path,
    out_dir: str | Path,
    voice: str = "zh-CN-YunjianNeural",
    backend: str = "edge",
    speed: float = 1.0,
    head: float = 0.6,
    gap_min: float = 0.22,
    gap_max: float = 0.38,
    cps: float = 5.0,
    fps: int = 24,
    api_key: str | None = None,
    emotion: str | None = None,
    unit: str = "block",
    block_chars: int = 0,
    block_gap: float = 0.45,
) -> dict:
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    lines = load_lines(lines_path, voice)

    # A voice line that is pure punctuation cannot be synthesised — fold it
    # into the neighbour instead of letting the backend error out.
    merged: list[dict] = []
    for ln in lines:
        ln["text"] = str(ln["text"]).strip()
        if not has_speech(ln["text"]):
            if merged:
                merged[-1]["text"] += ln["text"]
            continue
        merged.append(ln)
    lines = merged

    if unit == "block" and backend not in ("volc", "edge"):
        raise SystemExit("--unit block 支持 --backend edge / volc；--backend silent 请用 --unit line")

    clips_dir = out_dir / "lines"
    clips_dir.mkdir(exist_ok=True)

    if backend == "edge":
        import hashlib

        if unit == "block":
            # 整篇（或按幕/按块）一次请求，WordBoundary 逐词 cue 回填每句
            return _build_block_edge(lines, out_dir, voice, speed, head, fps,
                                     block_chars=block_chars, block_gap=block_gap)

        async def all_lines():
            for ln in lines:
                t = ln["text"]
                rate = normalize_rate(ln.get("rate"), speed)
                pitch = normalize_pitch(ln.get("pitch"))
                voice_i = ln.get("voice") or voice
                # Cache key covers the voice AND the prosody: changing speed must
                # invalidate the clip, otherwise the timeline lies about timing.
                key = hashlib.md5(f"{voice_i}|{rate}|{pitch}|wb1|{t}".encode()).hexdigest()[:8]
                mp3 = clips_dir / f"{ln['i']:03d}_{key}.mp3"
                wav = clips_dir / f"{ln['i']:03d}_{key}.wav"
                cue = clips_dir / f"{ln['i']:03d}_{key}.words.json"
                # A wav without its cue file predates word boundaries (or the
                # sidecar was lost). Re-synthesise rather than silently
                # degrading that line to sentence granularity.
                if not (wav.exists() and cue.exists()):
                    words = await _edge_save(t, voice_i, rate, pitch, mp3)
                    to_wav(mp3, wav)
                    mp3.unlink(missing_ok=True)
                    cue.write_text(json.dumps(words, ensure_ascii=False, separators=(",", ":")),
                                   encoding="utf-8")
                    ln["_words"] = words
                else:
                    ln["_words"] = json.loads(cue.read_text(encoding="utf-8"))
                    # keep the cache honest when the cue file is empty
                    if not ln["_words"]:
                        words = await _edge_save(t, voice_i, rate, pitch, mp3)
                        to_wav(mp3, wav)
                        mp3.unlink(missing_ok=True)
                        cue.write_text(json.dumps(words, ensure_ascii=False, separators=(",", ":")),
                                       encoding="utf-8")
                        ln["_words"] = words
                ln["_wav"] = wav
        asyncio.run(all_lines())
    elif backend == "volc":
        import hashlib

        from . import volc as volc_mod

        key = volc_mod.api_key(api_key)
        if unit == "block":
            # 整稿（或按幕/按块）一次请求：停顿、呼吸、句间连读都交给模型
            return _build_block_volc(lines, out_dir, voice, speed, emotion, key,
                                     head, fps, block_chars=block_chars, block_gap=block_gap)
        for ln in lines:
            t = ln["text"]
            # volc takes an absolute speed multiplier, not an edge-style
            # percentage. Fold a per-line `rate` into the same number so both
            # backends accept the same lines.json.
            rate = ln.get("rate")
            mult = speed * (1 + (float(str(rate).strip().rstrip("%")) / 100 if rate else 0))
            voice_i = ln.get("voice") or voice
            # `pvk lines` 会给每行写一个 edge 音色名（zh-CN-YunjianNeural 之类）。
            # 把这个 ID 喂给 volc 会返回 HTTP 403
            # "resource ID is mismatched with speaker related resource"，
            # 看着像 key 没权限，其实是「这个音色在这里不存在」。以 --voice 为准。
            if voice_i not in volc_mod.VOLC_VOICES:
                if voice in volc_mod.VOLC_VOICES:
                    print(f"  warn: 第 {ln['i']} 句的 voice={voice_i!r} 不是 volc 音色，"
                          f"按 --voice 用 {voice}", flush=True)
                    voice_i = voice
                else:
                    raise SystemExit(
                        f"volc 音色 ID 不存在：{voice_i!r}（--voice={voice!r}）。\n"
                        f"可用音色见 pvk/volc.py 的 VOLC_VOICES，或官方音色表。")
            emo = ln.get("emotion") or emotion
            h = hashlib.md5(f"{voice_i}|{mult:.3f}|{emo}|{t}".encode()).hexdigest()[:8]
            mp3 = clips_dir / f"{ln['i']:03d}_{h}.mp3"
            wav = clips_dir / f"{ln['i']:03d}_{h}.wav"
            cue = clips_dir / f"{ln['i']:03d}_{h}.words.json"
            if not (wav.exists() and cue.exists()):
                audio, groups = volc_mod.synth(t, voice_i, key, speed=mult, emotion=emo)
                mp3.write_bytes(audio)
                to_wav(mp3, wav)
                mp3.unlink(missing_ok=True)
                volc_mod.write_sidecar(cue, groups)
            side = json.loads(cue.read_text(encoding="utf-8"))
            ln["_words"] = side.get("words") or []
            ln["_groups"] = side.get("groups") or []
            ln["_wav"] = wav
            time.sleep(0.2)  # stay under the per-second rate limit
    elif backend == "silent":
        for ln in lines:
            dur = count_units(ln["text"]) / cps
            wav = clips_dir / f"{ln['i']:03d}.wav"
            n = int(dur * SR)
            with wave.open(str(wav), "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(SR)
                w.writeframes(b"\x00\x00" * n)
            ln["_wav"] = wav
    else:
        raise SystemExit(f"unknown tts backend: {backend}")

    # ---------------------------------------------------------------- timing
    cursor = head
    entries = []
    for k, ln in enumerate(lines):
        with wave.open(str(ln["_wav"]), "rb") as w:
            dur = w.getnframes() / w.getframerate()
        gap = ln.get("pause")
        if gap is None:
            gap = gap_min + (gap_max - gap_min) * min(1.0, count_units(ln["text"]) / 26)
        start = cursor
        end = start + dur
        cues = ln.get("_words") or []
        groups = ln.get("_groups") or []
        # Neural voices pad the tail of each clip with silence. Measuring the
        # gap from the file end inflates every pause; measure it from where
        # the last word actually ends.
        spk_end = start + (max((c["t"] + c["d"] for c in cues), default=dur))
        entry = {
            "i": k,
            "text": ln["text"],
            "speaker": ln.get("speaker"),
            "voice": ln.get("voice") or voice,
            "start": round(start, 3),
            "end": round(end, 3),
            "spk_end": round(min(spk_end, end), 3),
            "dur": round(dur, 3),
        }
        if cues:
            # Absolute times on the film clock, plus `lead`: how long this
            # line stays silent after its cue starts. A line can begin at
            # 12.4s and not make a sound until 12.5s.
            entry["lead"] = round(cues[0]["t"], 3)
            entry["words"] = [{"t": round(start + c["t"], 3), "d": c["d"], "w": c["w"]} for c in cues]
        if groups:
            # Phrase-level cues (volc splits at punctuation). Scenes that want
            # to caption phrase by phrase read these instead of re-splitting
            # text themselves — the split already matches the voice.
            entry["groups"] = [{
                "text": g.get("text", ""),
                "start": round(start + (g.get("start") or 0), 3),
                "end": round(start + (g.get("end") or 0), 3),
            } for g in groups]
        entries.append(entry)
        cursor = entry["spk_end"] + gap

    # --------------------------------------------------------------- concat
    # Audio is assembled from the same arithmetic that produced the timeline,
    # so sample position and cue position can never drift apart.
    parts = [silence(head)]
    for e, ln in zip(entries, lines):
        # Neural clips carry trailing silence that the timeline arithmetic does
        # not pay for; cut every clip at the exact span [start, next start) so
        # the assembled wav is as long as `total`, sample for sample.
        nxt = entries[e["i"] + 1]["start"] if e["i"] + 1 < len(entries) else cursor
        n_keep = int(round(max(0.0, nxt - e["start"]) * SR))
        clip = read_samples(ln["_wav"])[: n_keep * 2]
        n_have = len(clip) // 2
        if n_have < n_keep:
            clip += b"\x00\x00" * (n_keep - n_have)
        parts.append(clip)
    voice_wav = out_dir / "voice.wav"
    with wave.open(str(voice_wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        for p in parts:
            w.writeframes(p)

    total = round(cursor, 3)
    timeline = {
        "voice": voice,
        "backend": backend,
        "speed": speed,
        "fps": fps,
        "head": head,
        "total": total,
        "voice_end": round(entries[-1]["end"], 3) if entries else 0,
        "lines": entries,
    }
    (out_dir / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_dir / "lines.used.json").write_text(
        json.dumps([{k: v for k, v in ln.items() if not k.startswith("_")} for ln in lines],
                   ensure_ascii=False, indent=2), encoding="utf-8")

    mean = sum(len(e["text"]) for e in entries) / max(sum(e["dur"] for e in entries), 0.01)
    print(f"lines: {len(entries)}  total: {total:.2f}s  speech: {total - head:.2f}s  "
          f"rate: {mean:.2f} chars/s  -> {voice_wav}")
    return timeline


def make_srt(timeline: dict, dst: str | Path, per_line: int = 14) -> Path:
    def ts(x: float) -> str:
        h = int(x // 3600); m = int(x % 3600 // 60); s = int(x % 60); ms = int(round((x - int(x)) * 1000))
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    def wrap(t: str) -> list[str]:
        if len(t) <= per_line:
            return [t]
        cut = max(t.rfind(p, 0, per_line + 1) for p in "，。、；：,.;:")
        if cut < per_line // 2:
            cut = per_line
        head, tail = t[:cut + 1].strip(), t[cut + 1:].strip()
        # A trailing mark with nothing behind it is not a second row — it is a
        # full stop that lost its sentence.
        if tail and all(ch in "，。、；：,.!?;:！？" for ch in tail):
            return [t]
        return [head, tail]

    rows = []
    for e in timeline["lines"]:
        rows.append(f"{e['i'] + 1}\n{ts(e['start'])} --> {ts(e['end'])}\n" + "\n".join(wrap(e["text"])) + "\n")
    Path(dst).write_text("\n".join(rows), encoding="utf-8")
    return Path(dst)
