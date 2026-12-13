# 复现旧片（`--backend html`）

2025 年那批口播片（ep02–ep14，塔山、平型关、千年铁律、一光年、定价表…）不是这套 canvas 协议做的，而是每集一个自带 `renderFrame(t)` 的 HTML 页面。kit 现在能直接驱动那种页面：

```bash
pvk render work/ep02 --backend html --html work/ep02/render_final.html \
    --out work/regress/ep02 --timeline work/ep02/timeline.json --workers 2

pvk compare work/regress/ep02/frames 塔山阻击战_137s.mp4 --every 300
```

第二条命令把重渲帧与已交付的 MP4 对齐比 PSNR：>30dB 同一画面，20–30dB 构图一致但有出入，<20dB 就是两回事。**别只靠肉眼看抽查图**。

## 前提

- 页面必须暴露 `window.renderFrame(t)`，`t` 单位是秒（旧脚本 `render_frames.py` 也是这个约定）。
- 页面里的 `LOGO.src = 'rtg13/logo.png'` 这类资源用**相对路径**，且要和 HTML 放在同一目录树里——kit 直接以页面所在目录起本地服务，不拷贝、不改写。
- 图片是 JS `new Image()` 创建的，不在 `document.images` 里，等不到 onload。`--wait`（默认 800ms）就是给它们的预热时间；调到 300ms 以下会掉 logo/纹理。

## LOGO 别叠两层

旧页面自己 `drawImage` 了 `rtg13/logo.png`，所以 `--backend html` 下 `--logo auto` 默认**不叠**。要强行加（比如原页面没画）用 `--logo on`。

## 能复用什么

| 资产 | 能否直接复用 |
|---|---|
| `timeline.json`、`lines.json` | 直接，格式一致 |
| `amix`/`voice.wav`、逐句 mp3 | 直接 |
| `.srt` | 直接 |
| `render_final.html` | 直接当场景源码（它本身就是那集的快照） |
| `spot4/`、`ttail/` | 旧抽查帧，拿来当回归基准 |

## 什么会不一样

- JPEG 质量与色彩管理：`--quality` 与旧脚本都取 92，仍可能有 ±1dB 的 PSNR 差。
- 字体：机器上缺字体会回退，`pvk doctor` 里的 CJK font 必须是 OK。
- 若 HTML 之后被人改过，渲出来的就是改后的版本——想严格复现，用当时的 git 快照。

## 不在范围内（验证过效果不好，不做）

像素风精灵表、Blender 场景、音色迁移、花字/人物条动效包装、封面设计系统。这些各有专门工具，硬塞进流水线只会把两边都做糙。
