# 配乐：程序化作曲

不调用音乐生成模型，用 numpy 现场合成。好处是**节拍元数据是已知的**——每个音的起点、每拍的时刻都从代码里出来，画面可以精确卡点，而不必先做音频分析。

古风 MV 那一版（《一剑霜寒》，126 秒）就是这么做的：零积分、零 API、一次成型。

## 什么时候用

- 需要卡点的片子（MV、预告、节奏感强的数据快闪）
- 只要一段铺底氛围，不追求旋律性
- 拿不到合适的授权音乐，又不想用生成模型

不适用：需要真实人声、需要复杂编曲的成品主题曲。

## 乐器怎么合成

| 乐器 | 做法 |
|---|---|
| 古筝 | 正弦 + 若干谐波叠加，指数衰减包络（拨弦感） |
| 笛 | 正弦 + 泛音 + 慢速颤音（vibrato），起音有气声噪声 |
| 弦乐铺底 | 锯齿波 + 滑动平均做低通，慢起慢落包络 |
| 鼓 | 扫频正弦（低频下潜）+ 短噪声（鼓皮） |

调式用五声：A 羽调（A C D E G），古风最稳的选法，不容易写出跑调的音。

## 关键：输出节拍元数据

```python
meta = {
    "bpm": 76,
    "beats": [0.0, 0.789, 1.579, ...],   # 每拍绝对时刻
    "notes": [{"t": 0.0, "dur": 0.79, "pitch": 57, "inst": "zheng"}, ...],
    "sections": [{"name": "引子", "from": 0, "to": 12.6}, ...],
}
Path("music_meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2))
```

有了这份元数据，场景代码里就能写：

```js
// 每次鼓点闪一下
const beat = MUSIC.beats.filter(b => b <= t).pop();
const flash = Math.max(0, 1 - (t - beat) / 0.25);
```

这比事后做节拍检测靠谱得多。

## 写代码时的两个坑

1. **格式符**。`f"{idx:02d}"` 写成 `f"{idx:02}"` 会在运行时才炸，一次渲染白跑。把文件名生成单独抽函数，先跑一遍。
2. **别用不存在的滤镜**。模糊背景用 `gblur=sigma=22`，去色用 `colorchannelmixer`，不要假设 `boxblur` / `eq` 在。

## 混音

```bash
pvk compose --frames work/frames/frames --voice work/audio/voice.wav \
    --bgm work/music.wav --bgm-db -24 --out out.mp4
```

口播片 BGM 压在 -26dB 左右，MV 没有旁白就压到 -6dB 以内。`compose` 已带 `normalize=0`，人声不会被 amix 吃掉音量。
