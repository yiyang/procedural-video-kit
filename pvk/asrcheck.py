"""逐句转写回检（参考项，不作交付闸门）：配音读出来的字，跟稿子对不对得上。

定位（2026-12-22 修正）：这把只用来排疑、对照，别当火山后端的硬闸。Whisper 小模型去验火山 TTS，
同音字会大面积听岔（一次实测近四成），再逐条写 `asr` 预期去压，等于把闸门废掉。
火山后端的交付闸是 `pvk aligncheck`：自家字级对齐拼回稿子 + 逐句切 wav 验有声。

判定规则借自 lemo-opuscar 的 asr_check（被几个版本捶出来的数）：
  · 每句前后垫 0.6 秒静音再送转写——短句不垫，whisper 十有八九听岔；
  · 中文按字比，数字按值折算（十九=19、三点五=3.5、百分之三十=30%）；
  · 相似度过 0.92 算过；
  · 但数字听成另一个数字、或整个漏掉，直接判失败（一单独出现除外，它常是虚词）；
  · 专名老被听岔的，在 lines.used.json 对应句里写 "asr": "模型听到的写法" 覆盖预期。

切片不用另算：timeline.json 每句自带 start / spk_end，直接按它从 voice.wav 上切。
退出码：0 全过；1 有句对不上；2 没跑成（模型加载不了、找不到 wav 等）。
"""

from __future__ import annotations

import json
import re
import unicodedata
import wave
from collections import Counter
from difflib import SequenceMatcher
from pathlib import Path

CJK = re.compile("[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]")

_DIG = {"零": 0, "〇": 0, "一": 1, "二": 2, "两": 2, "兩": 2, "三": 3, "四": 4,
        "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}
_UNIT = {"十": 10, "百": 100, "千": 1000, "万": 10000, "萬": 10000, "亿": 10 ** 8, "億": 10 ** 8}
_NUM_CHARS = "0-9零〇一二三四五六七八九两兩十百千万萬亿億"

_NUM_RE = re.compile(
    r"(?P<pct>百分之)?"
    rf"(?P<core>[{_NUM_CHARS}]+)"
    r"(?:[点.](?P<frac>[0-9零〇一二三四五六七八九]+))?"
    r"(?P<pcsign>%|％)?"
)


def _cn_int(s: str) -> int:
    if all(c in _DIG for c in s):                      # 二〇二六 → 逐位读
        return int("".join(str(_DIG[c]) for c in s))
    total = section = num = 0
    for ch in s:
        if ch in _DIG:
            num = _DIG[ch]
        elif ch in _UNIT:
            u = _UNIT[ch]
            if u >= 10000:
                section = (section + num) * u
                total += section
                section = num = 0
            else:
                section += (num or 1) * u
                num = 0
    return total + section + num


def _cn_num(core: str, frac: str | None, pct: bool, pcsign: bool) -> str | None:
    """把一段数字文本折成规范值；不是数（比如『一点』的『一』单字）就返回 None。"""
    try:
        if frac is not None:
            ip = int(core) if core.isdigit() else _cn_int(core)
            fd = "".join(str(_DIG[c]) if c in _DIG else c for c in frac)
            v = f"{ip}.{fd}".rstrip("0").rstrip(".")
        else:
            v = str(int(core) if core.isdigit() else _cn_int(core))
    except Exception:
        return None
    if pct or pcsign:
        # 30% 与 百分之三十 同一；0.3 与 百分之三十 不强行折
        return "P" + v
    return v


def fold(text: str) -> tuple[str, Counter]:
    """去标点、折数字，返回（可比字符串, 数字多重集）。"""
    s = unicodedata.normalize("NFKC", text).lower()
    try:   # whisper 的中文常吐繁体（隻/鴨/這），先折回简体再比
        import warnings

        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            from zhconv import convert as _zh
        s = _zh(s, "zh-hans")
    except Exception:
        pass

    def repl(m: re.Match):
        core = m.group("core")
        if len(core) == 1 and core == "一":         # 一 常是词的一部分（一点、一样），单字不当数字
            if not m.group("frac") and not m.group("pct"):
                return m.group(0)
        v = _cn_num(core, m.group("frac"), bool(m.group("pct")), bool(m.group("pcsign")))
        return f"⟦{v}⟧" if v is not None else m.group(0)

    s = _NUM_RE.sub(repl, s)
    nums = Counter(re.findall(r"⟦([^⟦⟧]+)⟧", s))
    keep = [ch for ch in s if not (ch.isspace() or unicodedata.category(ch)[0] in "PS")
            and ch not in "⟦⟧"]
    return "".join(keep), nums


def compare(expected: str, heard: str, threshold: float = 0.92) -> tuple[bool, float, str]:
    e, en = fold(expected)
    h, hn = fold(heard)
    ratio = SequenceMatcher(None, e, h).ratio()

    missing = en - hn
    extra = hn - en
    # 『一』单独听漏不算（虚词），其余数字漏掉/听成别的数字硬失败；
    # 多出一个 1 也不算（『一点』被写成「1点」）
    missing_num = {k: v for k, v in missing.items() if not (k == "1" and v <= 1)}
    extra_num = {k: v for k, v in extra.items() if k != "1"}
    if missing_num:
        return False, ratio, f"数字没听出来: {missing_num}"
    if extra_num:
        return False, ratio, f"听成了别的数字: {extra_num}"
    if ratio < threshold:
        return False, ratio, ""
    return True, ratio, ""


def _ensure_model(model: str | None, lang: str):
    from faster_whisper import WhisperModel

    if not model:
        model = "small" if lang in ("zh", "ja", "ko") else "base.en"
    return WhisperModel(model, device="cpu", compute_type="int8")


def run(timeline_path, wav=None, lang: str = "auto", model: str | None = None,
        threshold: float = 0.92, pad: float = 0.6) -> int:
    tl_path = Path(timeline_path)
    if not tl_path.exists():
        print(f"asrcheck: timeline 不存在 {tl_path}")
        return 2
    tl = json.loads(tl_path.read_text(encoding="utf-8"))
    lines = tl.get("lines") or []
    if not lines:
        print("asrcheck: timeline 里没有 lines")
        return 2

    wav_path = Path(wav) if wav else tl_path.parent / "voice.wav"
    if not wav_path.exists():
        print(f"asrcheck: 找不到 {wav_path}（用 --wav 指定）")
        return 2

    # lines.used.json 里可能有 "asr" 覆盖（模型永远听岔的专名）
    overrides = {}
    used = tl_path.parent / "lines.used.json"
    if used.exists():
        try:
            for i, ln in enumerate(json.loads(used.read_text(encoding="utf-8"))):
                if isinstance(ln, dict) and ln.get("asr"):
                    overrides[i] = str(ln["asr"])
        except Exception:
            pass

    alltext = " ".join(str(l.get("text", "")) for l in lines)
    if lang == "auto":
        lang = "zh" if CJK.search(alltext) else "en"

    try:
        wm = _ensure_model(model, lang)
    except Exception as e:
        print(f"asrcheck: 模型加载失败（{type(e).__name__}: {e}）")
        return 2

    with wave.open(str(wav_path), "rb") as w:
        sr = w.getframerate()
        nch = w.getnchannels()
        sw = w.getsampwidth()
        raw = w.readframes(w.getnframes())
    if sw != 2:
        print(f"asrcheck: 只吃 16-bit wav，{wav_path} 是 {sw * 8}-bit")
        return 2
    import math

    import numpy as np

    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if nch > 1:
        audio = audio.reshape(-1, nch).mean(axis=1)
    if sr != 16000:   # faster-whisper 吃 numpy 时认死 16k，不重采样会被当快放
        from scipy.signal import resample_poly

        g = math.gcd(16000, sr)
        audio = resample_poly(audio, 16000 // g, sr // g).astype(np.float32)
    asr_sr = 16000

    padn = int(round(pad * asr_sr))
    bad = 0
    for k, ln in enumerate(lines):
        i = ln.get("i", k)
        text = str(ln.get("text", ""))
        expected = overrides.get(k, overrides.get(i, text))
        a = int(round(float(ln.get("start", 0)) * asr_sr))
        b = int(round(float(ln.get("spk_end", ln.get("end", 0))) * asr_sr))
        a = max(0, min(a, len(audio) - 1))
        b = max(a + 1, min(b, len(audio)))
        # 前后各垫 pad 秒静音再送转写：短句不垫，十有八九被听岔
        seg = np.concatenate([np.zeros(padn, dtype=np.float32), audio[a:b], np.zeros(padn, dtype=np.float32)])
        try:
            segs, _info = wm.transcribe(seg, language=lang, beam_size=5)
            heard = "".join(s.text for s in segs).strip()
        except Exception as e:
            print(f"FAIL  #{i:<3} 转写出错: {type(e).__name__}: {e}")
            bad += 1
            continue
        ok, ratio, why = compare(expected, heard, threshold)
        if not ok:
            bad += 1
        print(f"{'OK  ' if ok else 'FAIL'}  #{i:<3} {ratio:4.2f}  "
              f"稿={text[:24]!r}  听={heard[:24]!r}" + (f"  ({why})" if why else ""))
        if expected != text and ok:
            print(f"         （按 asr 覆盖判定：{expected!r}）")

    print(f"asrcheck: {len(lines)} lines, {len(lines) - bad} OK, {bad} FAIL  (lang={lang}, threshold={threshold})")
    return 1 if bad else 0