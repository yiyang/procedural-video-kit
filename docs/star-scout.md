# 开源星探（star_scout 模板 · 9:16 竖屏）

竖屏三段式暗场：每期挑一个 GitHub 上升最快的项目，用 6 页拆「它是什么 → 以前哪不行 → 实测数据 → 凭什么 → 界面实拍 → 两步上手」。2026-12-27 首版按用户发来的 12.77 秒抖音录屏（@EV工具箱 推荐 TailRemote）复刻成 16:9，随后用户定稿改为 **9:16 竖屏**：像「海外猎奇」那样，**上介绍（eyebrow＋大标题）／中舞台展示项目并划重点做动效／下「划重点」提示条＋居中字幕**；中间动效更剧烈、配乐更激烈、语速更快、科技感更强。模板与样片在 `examples/star_scout/`（随模板入仓 `sample.mp4`、`sample.srt`、`cover.png`、`口播稿.md` 与三张真图），第一期《Argus》59.95 秒，1080×1920 / 24fps。

## 版式（1080×1920，canvas）

| 块 | 位置与规格 |
|---|---|
| 底 | `#060B16`，左上淡紫、右下冷青光晕，72px 科技网格缓慢下移＋26 颗上浮光点；顶边 6px 蓝→青进度条＋进度光点 |
| 页眉左 | 项目图标 70px 圆角 18 at (56,52) ＋ 项目名 46px 黑体 ＋ 仓库路径等宽 22px 灰（x=144） |
| 页眉右 | 「开源星探」22px 青 ＋ 页码等宽 `01 / 06` 28px，右对齐 x=792；最右留给 pvk 默认叠的「熊猫说说」LOGO（x≈830~1020, y≈54~120） |
| eyebrow | x=56，基线 y=236，28px 粗体 `#3DD8FF`，带字距 |
| 大标题 | x=56，基线 y=330，92px / 字重 900 / 行高 108；钩子页三行，其余两行；每行可 `[{t,c}]` 局部上色，超 968px 自适应缩字 |
| 舞台 | x=56,y=590,w=968,h=752,r=32；深蓝圆角卡＋点阵＋四角青括号＋内发光＋每 4.6s 斜向扫光；内容裁剪在舞台内 |
| 页内布局 | `hook` 仓库页实拍窗(80,606,920,480)＋扫描线/Star 高亮框/激光线＋数据卡(80,1104,920,218)大数 38,630 滚数＋本周胶囊＋上升柱；`pain` 三张 920×216 ✕ 卡聚光逐条下移；`bench` 两组横条生长＋30 天历史卡（讲到「历史」脉冲）；`features` 2×2 450×338 功能砖＋Canvas 动态图标（文件箭头/端口节点/仪表盘/芯片 MCP），聚光灯先 3 砖后切 MCP；`shot` 真界面窗(76,666,928,580)，镜头在曲线区与进程列表间推拉并带青/暖黄高亮框；`steps` 两张 920×332 数字步骤卡＋版本胶囊＋ Ctrl/Shift/Esc 键帽依次点亮 |
| 「划重点」条 | x=56,y=1366,w=968,h=150,r=24；深蓝卡＋青边＋左侧发光青条；「划重点」24px 青；主句 40px rich（n 灰 / c 青 / w 暖黄） |
| 字幕 | 自绘居中白粗体带深色投影；54px，maxW 940，最多两行（优先在标点后断、左右均衡；仍在 2 行以上才缩字）；单行基线 1634，两行基线 1576/1644；`PVK.hideSubtitles()`；底座留 ~260px 给抖音 UI |
| 转场 | 页间 0.32s 竖向推拉（前后页反向位移）＋`ctx.filter blur` 最高 26px ＋ 一道掠过青白光条；第一页 `INSTANT` 首帧满显 |

## 换一期怎么做

1. **选品**：GitHub Trending 日/周/月榜，挑「故事一句话说得清、有硬数据、有真实界面截图」的项目；Windows / 开发者工具类优先。
2. **抓真实数据**（全部写进片内并标截止日期，不编数）：
   - `curl -sL "https://github.com/trending?since=weekly"` 写进文件，再从仓库 HTML 里抓 stars / forks / releases / contributors。`api.github.com` 共享出口容易被限流，走 `github.com/<owner>/<repo>` 页面内嵌 JSON 更稳。
   - README 的性能表、功能条目逐条抄，口播里的每个数字都能在 README 或仓库页找到。
   - **三张真图**：仓库页截图（`examples/window_quote/snap.py` 拍）、README 界面截图（`docs/images/screenshot-*.png`）、项目图标（`resources/logo.svg` 转 PNG）。不用生成图。
3. **改 `scene.js`**：只动顶部「本期内容」——`EP` 与 `PAGES`（每页 `layout` 为 hook / pain / bench / features / shot / steps 之一，`startLine` 绑到 `lines.json` 的句号；`hint` 是底部划重点 rich 段）。
4. **写 `lines.json`**：17 句上下，全片 60 秒左右；云健 1.3 整稿 block 约 6.5–6.6 字/秒；用 `pvk audit` 守 5.2 beats/s 的红线。
5. **改 `build.sh`**：默认输出 `work/star_scout_ep01.mp4`，换期改输出名与 `lines.json`。
6. **跑一条命令**：`bash examples/star_scout/build.sh`（tts → audit → srt → readcheck → render → music → compose → qc → cover）。出片前照旧核：抽首中尾帧、核期号与封面、`ffprobe` 核时长帧数。
7. **封面**：`cover.py` 只出 3:4 主封面 `work/cover_3x4.png`（1080×1440，右上挂熊猫说说 LOGO，Argus 图标、UI 截图取上半、38,630 与本周胶囊）。16:9 无 LOGO 横版封面已随横版视频一起弃用。

## 配乐与混音

- `music.py`：纯 Python 合成，**128 BPM** 电子/科技风，A 小调，和弦按页 Am→F→C→G→Dm→Am；四四拍 kick、2/4 拍 clap、16 分 hat（反拍开镲＋小节末 32 分碎镲）、16 分 acid 锯齿低音、16 分拨弦琶音（3/16、6/16 回声＋高八度闪点）、和弦铺底、第 3/4/6 页反拍 stab；每个页边界前 0.9s riser＋8 击滚奏、落页 impact；kick 侧链压低 bass/pad/arp/stab。
- 人声闪避：开口时音乐压到 0.40、鼓组只压到 0.74，attack 0.06s / release 0.24s，句间回弹；输出 `work/music.wav`、`work/music_meta.json`。
- 人声是单声道，先 `pan=stereo|c0=c0|c1=c0` 转双声道再 `pvk compose --bgm work/music.wav --bgm-db -16`。
- 第一期成片实测：mean −23.3 dB / peak −4.0 dB；LUFS I −20.8 / TP −3.9（`pvk qc` verdict pass）。

## 第一期实测记录（2026-12-27，Argus，9:16 竖屏版）

- 17 句 / 59.95 秒 / 1439 帧 / 1080×1920 24fps；云健 `zh-CN-YunjianNeural` 1.3，6.57 字/秒；audit FAIL 0 / WARN 0。
- 页边界（startLine=[0,3,6,10,12,14]）：0 / 10.35 / 19.71 / 32.73 / 41.12 / 48.33 / 59.95s。
- readcheck（`--width 1080 --height 1920 --bg "#060B16"`）：83 blocks，83 OK，0 BAD。
- `pvk render --logo on --workers 4`：1439 帧，92.6 秒。
- 抽帧复验：首帧 0、页 2 中段 14.5s、页 3 中段 30s、页 4 两段聚光 33.5s/40s、页 5 两个机位 43.3s/46.5s、页 6 关键帧 53s/59.5s、页间转场 10.4s；无叠字、无截断、尾帧满显。

## 坑（都是这轮踩过的）

- **`D.text` 会重置 `ctx.globalAlpha`**：kit.js 的 `D.text` 用 `o.opacity` 自己设 `globalAlpha`，父层 `c.globalAlpha = 0` 压不住文字（淡入/聚光/转场压暗全失效）。`scene.js` 在 `draw()` 里对 `D.text` 打了一次乘法补丁（读当前 `ctx.globalAlpha` 乘进 `opacity`），既让压暗生效，也让 readcheck 正确跳过聚光外/未入场文字。
- **压暗区字要标 `read:false`**：聚光灯外的标题/正文只在被 highlight 的几秒里算「全亮」，长句停留不够会 BAD；聚光外的正文与首张卡标题标 `read:false`，核心标题/数值/划重点保持默认验读。
- **readcheck 不认父级 transform**：`c.translate(980,…)+c.scale()` 后再 `D.text(align:right)`，它按本地 x=0 判出画。动效字号改字号本身（96→101px），别用 transform 包文字。
- **字幕别硬拆词**：贪心折行会把「冷启动」拆成「冷启/动」、「知道」拆成「知/道」；`wrapSubtitle` 优先在标点后断并左右均衡，字号定 54px 让 17 字长句能在「；」后断。卡片正文用 `wrapBody` 同理，避免「开效/率模式」和「关闭。」孤字。
- **LOGO 位置**：竖屏由 pvk 默认叠在右上（x≈830~1020, y≈54~120），页眉栏目名/页码右对齐到 x=792 给它让位；`render` 用 `--logo on`。
- **Edge 自动 SRT 会拆英文单词**：交付用 `srt.py` 从 `timeline.json` 重出（一句一条、整词不断）。
- **首帧别淡入**：钩子页 `INSTANT` 首帧满显，否则首帧抽检只见空底。
- **不编数字**：所有星数、毫秒数、天数都从仓库页 / README 抄，片内标明「截至 12 月 27 日」。