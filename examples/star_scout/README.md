# 开源星探 · star_scout 样片模板（9:16 竖屏）

第一期《Argus》完整可复现样片：1080×1920 / 24fps / 59.95 秒 / 17 句 / 六页，Edge 云健 1.3（约 6.57 字/秒），程序化 128 BPM 电子科技风配乐。完整版式、换期流程与踩坑见 [`docs/star-scout.md`](../../docs/star-scout.md)。

## 文件

- `scene.js` — 六页场景（`hook / pain / bench / features / shot / steps`）；换期只改顶部 `EP` 与 `PAGES`。
- `lines.json` — 本期 17 句口播稿。
- `build.sh` — 一条命令：tts → audit → srt → readcheck → render → music → compose → qc → cover。
- `music.py` / `cover.py` / `srt.py` — 程序化配乐、3:4 封面、整词不断句 SRT。
- `assets/` — 三张真实素材（仓库页截图、README 界面图、项目图标）。
- `sample.mp4` / `sample.srt` / `cover.png` / `口播稿.md` — 本期成片与交付物。

## 运行

```bash
cd examples/star_scout
bash build.sh          # 输出 work/star_scout_ep01.mp4、work/cover_3x4.png
```

`work/` 是产物目录，不入库。换期步骤与 six-layout 参数见 [`docs/star-scout.md`](../../docs/star-scout.md)。
