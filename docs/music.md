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

**12-26 多期实测补充**：口播片 BGM 通常压在人声下约 18~19dB（小窗引述 `--bgm-db -18`、机械原理约 19dB），人声起时侧链/自动压低、句间半秒空隙略抬、片尾淡出；加配乐只重混音轨不重渲画面，重验峰值与 LUFS（各期 −23.5~−25.9 LUFS、峰值 −1.1~−6.3 dB）。**edge 人声 `voice.wav` 是单声道，配乐 wav 是双声道**：直接 `pvk compose --bgm` 会因 amix 上混每声道掉 3dB，先把人声 `ffmpeg -af "pan=stereo|c0=c0|c1=c0"` 无损转双声道再混（实测整片 mean 从 −19.6 掉到 −22.1）。配乐几乎听不到时查整轨增益，别只加 `--bgm-db` 到盖过人声（穿越老杨曾整轨 +12dB 才听清）。

## 还没上手的两件：真拨弦与拟音层（2026-12-22 记，来源 lemo-opuscar）

上面古筝是"正弦 + 谐波"假装的拨弦，安静铺底够用，独奏会露馅。lemo-opuscar（github.com/lemomo-ai/lemo-opuscar，代码 MIT）有两个现成法子，真要做古风/古画题材时再取：

- **物理建模拨弦**（`core/audio/pluck.py`，238 行，要 numba，环境已装）：Karplus–Strong 扩展波导，有滑音 `bend`、古琴吟猱 `vib`、琵琶轮指 `trem`、泛音 `harmonic`，乐器含 guqin / pipa / shamisen。例子：`P.pluck('guqin', 'D3', 4, vel=.7, bend=[(0.6, 0), (1.2, 2)], vib=(5, .25, 1.4))`。比自家正弦叠谐波真一档，尤其《一期一画》讲古画配古琴时值得换。
- **程序化拟音 + 事件表**（`core/audio/sfx.py`，139 行，numpy/scipy，无下载）：click / clack / whoosh / thump / paper / noise bed 等一组函数，`add(buffer, sound, at, gain, pan)` 混进去。按画面事件表排——每帧的可见动作配一声，声音贴帧。原则：每个可见动作都有声音；三层（环境 / 拟音 / 音乐），音乐在人声下压；至少两处真静音；用声音做转场（J-cut 提前带入下一场声，L-cut 让上一场声拖过切点）。我们有配乐，没有这一层。
- 采样器 `core/audio/sampler.py`（856 行）：挂 VSCO2 CE / VCSL / FreePats / Karoryfer / Salamander Grand Piano 五个免费库，真钢琴真弦乐，单个库 70–400 MB，要才好下。

混音口径顺带记下：两遍 loudnorm 到 −14 LUFS，再做 4× 过采样限幅到 −1.6 dBFS（AAC 编码会顶出采样间峰值）；ffmpeg 6.x 用 loudnorm 会虚报音频长度，要 7+。自家 `pvk qc` 现在只用 volumedetect 量 mean/max，没进 LUFS 口径，拿这段时照它的口径量。

许可：代码 MIT；Markdown 文档与 STYLE 说明自 2.0 起 CC BY-NC 4.0，作者额外允许创作者拿它做自己的片（含商业片），不许把文档单卖或塞进挣钱的商业产品。
