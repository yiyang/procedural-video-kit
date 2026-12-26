# 小窗引述（window_quote 模板）

黑底竖屏：左上来源名 → 三行大标题 → 中间一个 macOS 风格圆角小窗，里面硬切翻页展示网页截图 / 档案照片 / 抓来的视频 → 底部蓝引号白粗字幕。2026-12-26 照用户给的一段 11.68 秒抖音录屏（576×1280）复刻并放大到 1080×1920。

模板在 `examples/window_quote/`，自带一支 21 秒样片《地球升起》（阿波罗八号原片 + NASA 页面 + SVS 重建动画）。

## 版式（1080×1920，canvas）

| 块 | 位置与规格 |
|---|---|
| 底 | 纯 `#000000`（不铺纹理） |
| 来源标签 | x=44，y=158；蓝竖条 10×46 `#2B62D3` + 16px 间距 + 32px 600 白 80% |
| 标题 | x=44，首行基线 300，84px / 900 字重 / 行高 100；前两行 `#F8F8F8`，末行强调蓝 `#2E57FF` |
| 小窗 | x=44，y=610，992×820，圆角 26；标题栏 78px `#F3F3F3` |
| 标题栏左 | 站点名 30px / 800 / 等宽 `#111`，x = 窗左 + 28，基线 = 窗顶 + 52 |
| 标题栏右 | 三个 30×30 圆角方块（r=8、2.5px 深色描边、间距 16、右距 26），从左到右绿 `#00E089` 黄 `#F5CE55` 红 `#FA4E56` |
| 内容区 | 992×742（1.337:1），任意图 cover 铺满；页与页硬切，不淡入不推拉 |
| 字幕 | 基线 1612；蓝引号 `“` 136px `#2E57FF` 在 x=58；正文从 x=132 起，58px / 800 白，按宽度（≤904px）自动缩字 |

参照原片的比例换算：原片 576×1280 里窗口宽 536、高 444，标题三行 43~48px，字幕约 36~40px，放大 1.875 倍后落成上面的数。右上角「熊猫说说」LOGO 是 `pvk render` 默认叠的，不占版式。

## 一页怎么配

`scene.js` 顶部的 `pagePlan()` 返回一个数组，每页四样：

- `t0` / `t1`：用 `TIMELINE.lines[i].start` 算，不写死秒数；翻页跟着下一句开口走
- `site`：窗口标题栏左边那一行字（也是 readcheck 里按文本记的一行）
- `kind: "img"`：`src` + `fx` / `fy`（0 靠左/上、0.5 居中，决定 cover 多出来的部分裁哪边）
- `kind: "frames"`：`prefix` `from` `n` `fps`，把 `pvk frames` 切好的一串 JPEG 当动态页，帧号 = ⌊(t − t0) × fps⌋

换内容只改这一段、`CHIP_TEXT`、`HEADLINE` 三处，素材扔 `assets/`。`PVK.hideSubtitles()` 已关掉内置字幕，字幕用 `read:false` 自绘。

## 抓素材的流程

**网页截图**（真实页面，不手绘假页面）：

```bash
python3 snap.py "https://www.nasa.gov/mission/apollo-8/" assets/shot_apollo8.png --wait 6000
```

`snap.py` 是模板带的 50 行小工具：1280×900 视口、等页面稳住、摘掉饼干条/弹窗/吸顶 header 再截。图宽要 ≥ 992，cover 放进去才不糊。

**视频源**（yt-dlp）：

```bash
pvk fetch "<mp4 url>" --out raw/clip            # 打出来的路径就是落盘文件
ffmpeg -i raw/clip.mp4 -vf "fps=1/2,scale=213:-1,tile=8x8" -frames:v 1 sheet.jpg   # 先看接触表挑镜头
pvk frames raw/clip.mp4 --crop 963:720:70:0 --start 11.4 --dur 4.4 --rate 24 --width 992 --out assets/frames
```

- 窗内容固定 992×742。源 1280×720 先裁 `963:720`（与 992:742 同比例）再缩到 992 宽，正好铺满，不裁不糊。
- 106 帧 992×742 JPEG 一共约 2.3MB；`pvk frames` 按 24fps 切，和场景 `fps: 24` 对上。
- 匿名 B 站源最高 480p，放进 992 宽的小窗会软：要么换更清楚的源，要么只当资料照用。
- 抓不到高清源时别硬拉：保留档案颗粒感也行，但别放大到糊成一片。

**图片预热**：`new Image()` 的资源要在 `PVK.scene` 首帧前就 `src=`（`initPages()` 里一口气把页和帧全挂上），渲染加 `--wait 1500`。

## 稿子与配乐

- 一句一行，`pvk tts` 默认 edge 整稿。样片用 `zh-CN-XiaoxiaoNeural` 1.0，5 句 93 字 21.02s，4.71 字/秒。
- 第一句字幕从 t=0 起（垫掉 TTS 0.7s 头静音，首帧满显），其余按 `lines[i].start`。
- 配乐走 `music.py`：读 `timeline.json` 的句首，D 小调 Dm→B♭→F→C→Dm 四个和弦跟句换，弦乐铺底 + 低频长音 + 每句开口一颗轻钟音，输出 `work/music.wav` 与 `music_meta.json`。
- 混音：`--bgm work/music.wav --bgm-db -18`。实测成片 mean −19.3 dB / peak −1.6 dB，qc pass。

**坑（12-26 实测）**：edge 出来的人声 `voice.wav` 是单声道，`work/music.wav` 是双声道；直接 `pvk compose --bgm` 会被 ffmpeg amix 上混时每声道压低 3dB，整片 mean 从 −19.6 掉到 −22.1。先把人声无损转双声道再混：

```bash
ffmpeg -i work/audio/voice.wav -af "pan=stereo|c0=c0|c1=c0" -c:a pcm_s16le work/audio/voice_stereo.wav
pvk compose --frames work/frames/frames --voice work/audio/voice_stereo.wav \
    --bgm work/music.wav --bgm-db -18 --out work/window_quote_demo.mp4 --timeline work/audio/timeline.json
```

## 一条命令跑完

`examples/window_quote/build.sh` 按上面的顺序串好了：tts → audit → readcheck → render → music.py → compose → qc。

## 实测记录（2026-12-26，样片《地球升起》）

- 5 句 / 93 字 / 21.02s / 505 帧 / 1080×1920 24fps；readcheck 7 blocks 7 OK 0 BAD；qc pass。
- asrcheck 参考项 4/5：第 5 句「侧滚」「舷窗」被听成「测滚」「衔窗」，同音字，不作闸门。
- 素材出处：NASA `www.nasa.gov/image-article/earthrise-3/`、`www.nasa.gov/mission/apollo-8/`、`science.nasa.gov/resource/earthrise/` 三页截图；原片 `AS08-14-2383`（images.nasa.gov）；SVS 3936 `earthrise_comp_720p30.mp4`（yt-dlp 抓，切 11.4s 起 4.4 秒）。
- 版式只针对 canvas 后端：`drawWindow()` 直接用 `D.ctx` 做圆角裁切、投影和 `drawImage`。