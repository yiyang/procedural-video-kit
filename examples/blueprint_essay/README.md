# 观点片 · 样片（《发布会欠的账》）

观点片栏目的最小可复现模板：暗场蓝图 + 细网格 + 大标题 + 等宽数字 + 单一琥珀强调色。
18.72 秒、5 句、1080×1920 / 24fps，Edge `zh-CN-YunjianNeural` 1.15，整稿 block。

## 一条命令

```bash
./build.sh
```

依次跑 `pvk tts` → `pvk audit` → `pvk readcheck` → `pvk render` → `pvk compose` → `pvk qc`，
输出 `sample.mp4`、`sample.srt`，封面是 `cover.png`（3:4，来自第 13 期正片封面）。

## 四段在讲什么

1. 标题：`2026 / 发布会 / 欠的账`，背后账本格线与三行占位
2. `每一场都说 / 新一代来了` → 三张承诺条；随后切 `时间表很短`：下周、下个月、很快
3. `账本摊开`：三行承诺卡（说秋季推送 / 分批、说全量开放 / 限量、说本周灰度 / 又改）
4. `年底了，该对账了`：借的是预期，还的是版本 + 红色「欠」章

所有画面由 `scene.js` 的 Canvas 2D 现算，没有位图素材、没有扩散模型。
大标题和关键数字走 `D.text`（参与 `readcheck`），英文小标签走 `read:false`；
底部字幕走 `PVK.theme` 内置画家；右上角 LOGO 由 `pvk render` 自动叠。

## 文件

- `scene.js`：全部版式、四段动画与配色
- `lines.json`：5 句稿
- `build.sh`：一条命令重跑
- `cover.png`：3:4 封面；`sample.mp4` / `sample.srt`：当前成片与字幕

## 换一期怎么改

改 `lines.json` 与 `scene.js` 的四段文案、日期和状态标签；配色只动顶部 `COL`。
所有段落切换都从 `window.TIMELINE.lines[i].start` 取，不写死秒数。
`work/` 是构建产物，已忽略，不入库。

## 本次实测

`audit` 零 FAIL；`readcheck` 23 块全 OK（0 BAD）；449 帧无截尾；
QC 1080×1920 / 24fps，平均 −25.1 dB、峰值 −5.5 dB，通过。