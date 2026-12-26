# 一器一理 · 样片（B-52）

一器一理栏目的最小可复现模板：真实照片开场 + 深蓝工程图底 + Canvas 2D 蓝图矢量。
19.51 秒、6 句、1080×1920 / 24fps，Edge `zh-CN-XiaoxiaoNeural` 1.05，整稿 block。

## 一条命令

```bash
./build.sh
```

依次跑 `pvk tts` → `pvk audit` → `pvk readcheck` → `pvk render` → `pvk compose` → `pvk qc`，
输出 `sample.mp4`、`sample.srt`，封面是 `cover.png`（3:4，来自第 6 期 B-52 正片封面）。

## 五幕在讲什么

1. 真实照片 + 片名（照片：`assets/b52_usaf.jpg`，U.S. Air Force / Gerald R. Willis，公有领域）
2. 俯视轮廓 + 机长 48.5 米 / 翼展 56.4 米尺寸线
3. 四个双联吊舱、八台发动机逐台点亮
4. 机翼整体油箱灌油，142 吨
5. 1952 → 2050s 时间线

其他画面全部是 Canvas 2D 现算，没有位图贴片、没有扩散模型。开场照片说明和图源走 `read:false`；
栏目标签全程常驻；底部字幕走 `PVK.theme` 内置画家；右上角 LOGO 由 `pvk render` 自动叠。

## 文件

- `scene.js`：全部版式与动画（坐标、颜色、波浪灌油、时间线都在这里）
- `lines.json`：6 句稿
- `build.sh`：一条命令重跑
- `cover.png`：3:4 封面；`sample.mp4` / `sample.srt`：当前成片与字幕
- `assets/b52_usaf.jpg`：开场公版照片

## 换一期怎么改

改 `lines.json`、`scene.js` 里 `PHOTO.src` 与五幕文案/数值，换 `assets/` 的照片和 `cover.png`。
所有切入时间都从 `window.TIMELINE.lines[i].start` 取，不写死秒数。
`work/` 是构建产物，已忽略，不入库。

## 本次实测

`audit` 零 FAIL；`readcheck` 12 块全 OK（0 BAD）；468 帧无截尾；
QC 1080×1920 / 24fps，平均 −19.6 dB、峰值 −3.8 dB，通过。