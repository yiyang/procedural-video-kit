"""火山引擎 Seed TTS 3.0 backend.

Why a second backend at all: edge-tts is free and good enough for drafts, but
its voices are recognisably "edge", and it has no emotion control. Seed TTS 3.0
sounds like a person reading, supports per-line emotion, and — the part that
matters for this pipeline — returns **word-level alignment** in the same
streaming response, so no forced alignment pass is needed afterwards.

Endpoint (per voice, streaming, NDJSON over HTTP):

    POST https://voice.cn-beijing.volces.com/api/v3/text-to-speech/{VOICE}/streaming
    X-Api-Key: <key>
    {"text": ..., "model_id": "doubao-seed-tts-3.0",
     "voice_settings": {"speed": 1.15, "emotion": "..."},
     "enable_subtitle": true}

Each response line is a JSON object. Lines carrying `"audio"` hold base64 audio
chunks; lines with `"event": "alignment"` hold `words[]` with `word`,
`startTime`, `endTime` — **already in seconds**, not ticks. Checking for
`"subtitle"` or reading `offset`/`duration` are both wrong and silently yield
an empty cue list, which then degrades every downstream beat to sentence
granularity.

The key is read from `VOLC_API_KEY` (or `PVK_VOLC_API_KEY`) and never written
into a file by this module.
"""

from __future__ import annotations

import base64
import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

VOLC_HOST = "https://voice.cn-beijing.volces.com"
VOLC_MODEL = "doubao-seed-tts-3.0"

# Seed TTS 3.0 voices. IDs MUST match the official 音色列表 exactly — a
# guessed/legacy ID returns HTTP 403 which looks like "not authorised" but
# really means "voice does not exist". Opening TTS 3.0 grants ALL 3.0 voices;
# there is no per-voice authorisation. Verify at:
#   https://www.volcengine.com/docs/doubao-voice/voice-list-3-0-1
VOLC_VOICES = {
    # 通用场景
    "multi_male_m191_v3_uranus_bigtts": "云舟·男声沉稳解说（默认）",
    "multi_female_tuanzi_v3_uranus_bigtts": "团子·女声",
    "multi_female_zhixingnv_v3_uranus_bigtts": "知性女声",
    "multi_female_wenrouxiaoya_v3_uranus_bigtts": "温柔小雅·女声",
    "multi_male_youyoujunzi_v3_uranus_bigtts": "悠悠君子·男声",
    "multi_female_wenroushunv_v3_uranus_bigtts": "温柔淑女·女声",
    "multi_male_yangguangqingnian_v3_uranus_bigtts": "阳光青年·男声",
    # 视频配音 / 陪聊（吐槽对话好用）
    "multi_female_qiaopinv_v3_uranus_bigtts": "俏皮女声",
    "multi_female_liuchangnv_v3_uranus_bigtts": "流畅女声",
    "multi_female_chunribu_v3_uranus_bigtts": "春日部姐姐·女声",
    "multi_male_kailangdidi_v3_uranus_bigtts": "开朗弟弟·男声",
}

VOLC_EMOTIONS = ("happy", "sad", "angry", "surprised", "fearful", "disgusted", "calm", "serious")


def api_key(explicit: str | None = None) -> str:
    key = explicit or os.environ.get("VOLC_API_KEY") or os.environ.get("PVK_VOLC_API_KEY")
    if not key:
        raise SystemExit(
            "火山 TTS 需要 API Key：export VOLC_API_KEY=... （或传 --api-key）。\n"
            "开通入口：火山引擎控制台 → 语音技术 → 语音合成（大模型版）。"
        )
    return key


def endpoint(voice: str) -> str:
    return f"{VOLC_HOST}/api/v3/text-to-speech/{voice}/streaming"


# Official Seed TTS 3.0 dialect codes (中文方言 17 种). Pass as `language_code`.
# Verified on the official HTTP endpoint: speaking the SAME text with
# `language_code="zh-CN-x-dongbei"` yields audibly different audio vs baseline —
# the voice itself takes on the accent, not just the written words.
VOLC_DIALECTS = {
    "dongbei": "zh-CN-x-dongbei", "beijing": "zh-CN-x-beijing",
    "shanghai": "zh-CN-x-shanghai", "sichuan": "zh-CN-x-sichuan",
    "henan": "zh-CN-x-henan", "shaanxi": "zh-CN-x-shaanxi",
    "shandong": "zh-CN-x-shandong", "tianjin": "zh-CN-x-tianjin",
    "tangshan": "zh-CN-x-tangshan", "nanjing": "zh-CN-x-nanjing",
    "hubei": "zh-CN-x-hubei", "changsha": "zh-CN-x-changsha",
    "nanchang": "zh-CN-x-nanchang", "minnan": "zh-CN-x-minnan",
    "kejia": "zh-CN-x-kejia", "taiwan": "zh-CN-x-taiwan", "yue": "yue",
}


def synth(
    text: str,
    voice: str,
    key: str,
    speed: float = 1.0,
    emotion: str | None = None,
    language_code: str | None = None,
    dialect_boost: bool = False,
    model: str = VOLC_MODEL,
    timeout: int = 120,
    retries: int = 3,
) -> tuple[bytes, list[dict]]:
    """One line → (audio bytes, alignment groups).

    Each group is `{"text", "start", "end", "words": [{"w","s","e"}]}` with
    times in seconds relative to the start of this clip. volc splits a line
    into groups at punctuation; words inside a group are contiguous.

    `language_code` — e.g. `VOLC_DIALECTS["dongbei"]` — makes the VOICE speak
    with that accent (independent of the written text). `dialect_boost` turns
    the accent up a notch; it needs an `emotion`/instruction to boost against.
    """
    vs: dict = {"speed": speed}
    if emotion:
        vs["emotion"] = emotion
    if dialect_boost:
        vs["dialect_boost"] = True
    body_obj: dict = {
        "text": text,
        "model_id": model,
        "voice_settings": vs,
        "enable_subtitle": True,
        # Lets a script embed `<#0.5#>` pause marks and emotion tags inline.
        "enable_inline_tag": True,
    }
    if language_code:
        body_obj["language_code"] = language_code
    body = json.dumps(body_obj).encode("utf-8")

    last = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(
                endpoint(voice), data=body,
                headers={"X-Api-Key": key, "Content-Type": "application/json"})
            audio = bytearray()
            groups: list[dict] = []
            with urllib.request.urlopen(req, timeout=timeout) as r:
                for raw in r:
                    raw = raw.strip()
                    if not raw:
                        continue
                    try:
                        d = json.loads(raw)
                    except ValueError:
                        continue  # keep-alive / partial line
                    if "audio" in d and d["audio"]:
                        audio += base64.b64decode(d["audio"])
                    elif d.get("event") == "alignment":
                        ws = d.get("words") or []
                        groups.append({
                            "text": d.get("text", ""),
                            "start": ws[0].get("startTime", 0) if ws else 0,
                            "end": ws[-1].get("endTime", 0) if ws else 0,
                            "words": [{"w": w.get("word"), "s": w.get("startTime"),
                                       "e": w.get("endTime")} for w in ws],
                        })
            if audio:
                return bytes(audio), groups
            last = RuntimeError("empty audio in response")
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:300]
            last = RuntimeError(f"HTTP {e.code}: {detail}")
            if e.code in (401, 403):
                break  # bad key: retrying will not help
        except Exception as e:  # network hiccups are common and transient
            last = e
        time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"volc tts failed for {text[:20]!r}: {last}")


def to_cues(groups: list[dict]) -> list[dict]:
    """Flatten alignment groups into the `[{t, d, w}]` shape the kit expects.

    Punctuation comes back as zero-length words; keep them out of the cue list
    so `PVK.wordAt` never lands on a mark with d=0.
    """
    cues: list[dict] = []
    for g in groups:
        for w in g.get("words") or []:
            s, e = w.get("s") or 0, w.get("e") or 0
            token = (w.get("w") or "").strip()
            if not token or e - s <= 0:
                continue
            cues.append({"t": round(float(s), 3), "d": round(float(e - s), 3), "w": token})
    return cues


def write_sidecar(dst: Path, groups: list[dict]) -> None:
    dst.write_text(json.dumps({"groups": groups, "words": to_cues(groups)},
                              ensure_ascii=False, separators=(",", ":")),
                   encoding="utf-8")
