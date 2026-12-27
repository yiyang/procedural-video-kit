/* star_scout · 开源星探（GitHub 上升最快的明星项目 · 9:16 竖屏）
 *
 * 版式（1080×1920，24fps）照用户 12-27 的定稿意见改的竖屏：
 *   深墨蓝暗场（左上淡紫、右下冷青）＋ 科技网格、漂浮光点、顶边进度条
 *   页眉：项目图标 ＋ Argus ＋ 仓库路径 ｜ 右上「开源星探 / 01 / 06」＋ 熊猫说说 LOGO
 *   上：eyebrow ＋ 粗白大标题（介绍）
 *   中：大圆角舞台，真项目截图 / 卡片 / 数据条 / 功能砖，划重点＋动效（扫描线、高亮框、聚光）
 *   下：「划重点」提示条（重点提示）＋ 居中白粗字幕
 *   页间更快：0.32s 竖向推拉＋运动模糊＋一道掠过光条
 *
 * 换一期：改「本期内容」里的 EP 与 PAGES；真图（仓库页截图、界面截图、图标）扔进 assets/。
 * 每页从哪一句台词开始由 startLine 决定，不写死秒数。
 *
 * 出片（build.sh 一条命令跑完）：
 *   pvk tts lines.json --out work/audio --voice zh-CN-YunjianNeural --speed 1.3 --srt work/cut.srt
 *   pvk readcheck . --timeline work/audio/timeline.json
 *   pvk render . --out work/frames --timeline work/audio/timeline.json --width 1080 --height 1920 --fps 24 --bg "#060B16" --logo on
 *   pvk compose --frames work/frames/frames --voice work/audio/voice_stereo.wav --bgm work/music.wav --bgm-db -16 --out out.mp4 --timeline work/audio/timeline.json
 */

PVK.hideSubtitles(); // 字幕自己画（底部居中粗白，最多两行），关掉内置的免得重影

/* ============================== 本期内容 ============================== */

const EP = {
  name: "Argus",
  repo: "Ray-lea/Argus",
  icon: "assets/argus_logo.png",
  images: ["assets/argus_logo.png", "assets/argus_repo.png", "assets/argus_ui.png"],
  stars: 38630,          // 2026-12-27 GitHub 仓库页
  weekly: 11506,         // 2026-12-27 GitHub Trending 周榜「stars this week」
  starsDate: "12 月 27 日",
};

/* 每页一个对象。startLine = 这一页从 lines.json 的第几句开始（0 起）。
 * layout：hook / pain / bench / features / shot / steps
 * title 的每一行可以是字符串，也可以是 [{t,c}] 的彩色分段。
 * hint = 底部「划重点」条：rich 段 [{t,s}]，s = n / c(青) / w(暖黄)。
 */
const PAGES = [
  {
    key: "hook", layout: "hook", startLine: 0,
    eyebrow: "开源星探 · 第 01 期",
    title: [
      "Windows 自带的",
      "任务管理器，",
      [{ t: "被人", c: "#F4F8FF" }, { t: "重写", c: "#3DD8FF" }, { t: "了", c: "#F4F8FF" }],
    ],
    shot: "assets/argus_repo.png",
    starLabel: "★ GitHub Stars · 截至 12 月 27 日",
    weeklyText: "+11,506 · 本周",
    hint: [
      { t: "两个月 ", s: "n" }, { t: "38,630 星", s: "c" },
      { t: "，本周 ", s: "n" }, { t: "+11,506", s: "w" },
    ],
  },
  {
    key: "pain", layout: "pain", startLine: 3,
    eyebrow: "以前的问题",
    title: ["系统自带的，", "怎么就这么慢"],
    cards: [
      { title: "点一下，卡半天", body: "切换页面、排个序，要等 127 到 871 毫秒。", stat: "871 ms" },
      { title: "冷启动慢半拍", body: "开机后第一次打开，要等将近 3 秒。急着找进程的时候最耽误事。", stat: "≈3 秒" },
      { title: "只留最近 60 秒", body: "CPU 温度、功耗、磁盘健康，全都不显示。", stat: "60 秒" },
    ],
    hint: [
      { t: "切页 ", s: "n" }, { t: "871 ms", s: "w" },
      { t: "，冷启动 ", s: "n" }, { t: "3 秒", s: "w" },
      { t: "，只留 ", s: "n" }, { t: "60 秒", s: "c" },
    ],
  },
  {
    key: "bench", layout: "bench", startLine: 6,
    eyebrow: "同一台空闲电脑上的实测",
    title: ["快多少，", "直接看数"],
    groups: [
      { label: "页面切换与排序", unit: "ms", max: 871,
        rows: [
          { name: "Argus", lo: 28, hi: 52, val: "28–52 ms", mine: true },
          { name: "Windows 任务管理器", lo: 127, hi: 871, val: "127–871 ms", mine: false },
        ] },
      { label: "冷启动", unit: "ms", max: 2970,
        rows: [
          { name: "Argus", lo: 739, hi: 739, val: "739 ms", mine: true },
          { name: "Windows 任务管理器", lo: 2970, hi: 2970, val: "2,970 ms", mine: false },
        ] },
    ],
    history: {
      title: "资源占用历史",
      body: ["默认保留 30 天，", "能回看任意时刻最忙的进程。"],
      big: "30 天",
      note: "系统任务管理器只有最近 60 秒",
    },
    hint: [
      { t: "Argus ", s: "n" }, { t: "28–52 ms", s: "c" },
      { t: "，自带 ", s: "n" }, { t: "127–871 ms", s: "w" },
    ],
  },
  {
    key: "features", layout: "features", startLine: 10,
    eyebrow: "它凭什么",
    title: ["跑得快，", "眼睛还多"],
    tiles: [
      { icon: "file",  title: "拖进窗口查占用", body: "文件删不掉？拖进去，立刻知道哪个进程占着。" },
      { icon: "port",  title: "端口能查也能断", body: "谁占了端口一眼看到，还能直接断开连接。" },
      { icon: "gauge", title: "硬件状态全看见", body: "CPU 温度、功耗、磁盘 SMART，全都看得到。" },
      { icon: "chip",  title: "MCP 只读查询", body: "本机 AI 客户端可只读查它，默认关闭。" },
    ],
    hint: [
      { t: "拖入查占用 · 端口能查能断 · ", s: "n" },
      { t: "MCP 只读默认关", s: "c" },
    ],
  },
  {
    key: "shot", layout: "shot", startLine: 12,
    eyebrow: "界面实拍",
    title: ["界面长这样，", "曲线随刷新率在动"],
    shot: "assets/argus_ui.png",
    caption: "图源：Ray-lea/Argus 仓库 README · 界面截图 v0.9.1",
    hint: [
      { t: "五条曲线 ", s: "c" }, { t: "跟着屏幕刷新率在动", s: "n" },
    ],
  },
  {
    key: "steps", layout: "steps", startLine: 14,
    eyebrow: "去哪拿",
    title: ["两步，", "装上就能用"],
    steps: [
      { title: "去 GitHub 下载", body: "搜 Ray-lea/Argus，Releases 里下载安装版或免安装版。Windows 10 / 11，x64 和 ARM64 都支持。" },
      { title: "替掉系统任务管理器", body: "装完直接接管 Ctrl+Shift+Esc。右键能设优先级、开效率模式，写成规则长期生效。" },
    ],
    hint: [
      { t: "开源", s: "c" }, { t: " · ", s: "n" },
      { t: "免费", s: "c" }, { t: " · ", s: "n" },
      { t: "无遥测", s: "c" },
    ],
  },
];

/* ============================== 版式常量 ============================== */

const W = 1080, H = 1920, M = 56;
const FONT_SANS = '"Noto Sans CJK SC", "Noto Sans SC", "PingFang SC", sans-serif';
const FONT_MONO = '"DejaVu Sans Mono", "Noto Sans Mono", "Menlo", monospace';

const COL = {
  bg: "#060B16",
  ink: "#F4F8FF",
  body: "#B9C7DB",
  dim: "rgba(170,192,224,0.62)",
  cyan: "#3DD8FF",
  warm: "#FFC46B",
  red: "#FF6E84",
  card: "rgba(15,29,52,0.72)",
  cardLine: "rgba(118,186,255,0.17)",
  pill: "rgba(16,34,60,0.62)",
  pillLine: "rgba(132,198,255,0.26)",
  barTrack: "rgba(255,255,255,0.06)",
  barMine: "#3DD8FF",
  barOther: "#52627A",
};

const HEAD = { icon: 70, x: M, y: 52 };
const EYE = { x: M, base: 236, size: 28 };
const TITLE = { x: M, base: 330, size: 92, lh: 108 };
const STAGE = { x: 56, y: 590, w: 968, h: 752, r: 32 };
const HINT = { x: 56, y: 1366, w: 968, h: 150, r: 24 };
const SUB = { maxW: 940, size: 54, base1: 1634, base2: 1576 };

/* ============================== 工具 ============================== */

const MCTX = document.createElement("canvas").getContext("2d");
const NO_LINE_START = "，。、；：！？）》」』”’·…";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;

function measure(family, weight, size, str) {
  MCTX.save();
  MCTX.font = weight + " " + size + "px " + family;
  const w = MCTX.measureText(str).width;
  MCTX.restore();
  return w;
}

function fitSize(family, weight, str, maxW, base) {
  const w = measure(family, weight, base, str);
  return w <= maxW ? base : Math.max(24, Math.floor((base * maxW) / w));
}

function roundPath(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function fillRound(c, x, y, w, h, r, fill, stroke, lw) {
  c.save();
  roundPath(c, x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1.5; c.stroke(); }
  c.restore();
}

function cornerBox(c, x1, y1, x2, y2, L) {
  c.beginPath();
  c.moveTo(x1, y1 + L); c.lineTo(x1, y1); c.lineTo(x1 + L, y1);
  c.moveTo(x2 - L, y1); c.lineTo(x2, y1); c.lineTo(x2, y1 + L);
  c.moveTo(x1, y2 - L); c.lineTo(x1, y2); c.lineTo(x1 + L, y2);
  c.moveTo(x2 - L, y2); c.lineTo(x2, y2); c.lineTo(x2, y2 - L);
  c.stroke();
}

/* 把一段字切成折行的最小单位：英文/数字整词不拆，中文一字一单位 */
function tokenize(text, font) {
  MCTX.save();
  MCTX.font = font;
  const out = [];
  let i = 0;
  const isAlnum = (ch) => /[A-Za-z0-9]/.test(ch);
  const isJoin = (ch) => /[+\-_./]/.test(ch);
  while (i < text.length) {
    const ch = text[i];
    if (isAlnum(ch)) {
      let j = i + 1;
      while (j < text.length && (isAlnum(text[j]) || (isJoin(text[j]) && j + 1 < text.length && isAlnum(text[j + 1])))) j++;
      const t = text.slice(i, j);
      out.push({ t, w: MCTX.measureText(t).width });
      i = j;
    } else {
      out.push({ t: ch, w: MCTX.measureText(ch).width });
      i++;
    }
  }
  MCTX.restore();
  return out;
}

function wrapPlain(text, maxW, size, weight) {
  const toks = tokenize(text, weight + " " + size + "px " + FONT_SANS);
  const lines = [];
  let cur = "", curW = 0;
  for (const tk of toks) {
    if (curW + tk.w > maxW && cur && !NO_LINE_START.includes(tk.t[0])) {
      lines.push(cur.replace(/\s+$/, "")); cur = ""; curW = 0;
    }
    cur += tk.t; curW += tk.w;
  }
  if (cur) lines.push(cur.replace(/\s+$/, ""));
  return lines;
}

/* 卡片正文折行：能两行就优先在标点后断、左右均衡，避免把词拆开或剩一个孤字 */
function wrapBody(text, maxW, size, weight) {
  const toks = tokenize(text, weight + " " + size + "px " + FONT_SANS);
  const total = toks.reduce((s, t) => s + t.w, 0);
  if (total <= maxW) return [text];
  const PUNCT = "，。、；：！？";
  let bestP = null, bestB = null, wl = 0;
  for (let k = 1; k < toks.length; k++) {
    wl += toks[k - 1].w;
    const wr = total - wl;
    if (NO_LINE_START.includes(toks[k].t[0])) continue;
    if (wl > maxW || wr > maxW) continue;
    const prev = toks[k - 1].t;
    const punct = prev.length === 1 && PUNCT.includes(prev);
    const diff = Math.abs(wl - wr);
    if (punct && (!bestP || diff < bestP.diff)) bestP = { k, diff };
    if (!bestB || diff < bestB.diff) bestB = { k, diff };
  }
  const pick = bestP || bestB;
  if (pick) {
    return [
      toks.slice(0, pick.k).map((t) => t.t).join("").trim(),
      toks.slice(pick.k).map((t) => t.t).join("").trim(),
    ];
  }
  return wrapPlain(text, maxW, size, weight);
}

function styleOf(s) {
  if (s === "c") return { color: COL.cyan, weight: 700 };
  if (s === "w") return { color: COL.warm, weight: 700 };
  return { color: COL.body, weight: 500 };
}

function layoutRich(segs, maxW, size) {
  const lines = [];
  let cur = [], curW = 0;
  for (const seg of segs) {
    const st = styleOf(seg.s);
    const toks = tokenize(seg.t, st.weight + " " + size + "px " + FONT_SANS);
    for (const tk of toks) {
      if (curW + tk.w > maxW && cur.length && !NO_LINE_START.includes(tk.t[0])) {
        lines.push(cur); cur = []; curW = 0;
      }
      cur.push({ t: tk.t, w: tk.w, st });
      curW += tk.w;
    }
  }
  if (cur.length) lines.push(cur);
  return lines.map((arr) => {
    const runs = [];
    let x = 0;
    for (const it of arr) {
      const last = runs[runs.length - 1];
      if (last && last.st === it.st) { last.txt += it.t; last.w += it.w; }
      else runs.push({ txt: it.t, x, w: it.w, st: it.st });
      x += it.w;
    }
    return { runs, w: x };
  });
}

function drawRich(D, x, yBase, maxW, size, lineH, segs) {
  const lines = layoutRich(segs, maxW, size);
  lines.forEach((ln, li) => {
    ln.runs.forEach((r) => {
      D.text(r.txt, x + r.x, yBase + li * lineH, {
        size, weight: r.st.weight, color: r.st.color, family: FONT_SANS,
      });
    });
  });
  return lines.length;
}

function drawPills(D, x, y, labels, opt) {
  opt = opt || {};
  const size = opt.size || 26, h = opt.h || 60, pad = opt.pad || 28, gap = opt.gap || 18;
  const c = D.ctx;
  let cx = x;
  labels.forEach((lab) => {
    const tw = measure(FONT_SANS, 600, size, lab);
    const w = tw + pad * 2;
    fillRound(c, cx, y, w, h, h / 2, opt.fill || COL.pill, opt.line || COL.pillLine, 1.5);
    D.text(lab, cx + w / 2, y + h / 2 + size * 0.36, {
      size, weight: 600, color: opt.color || "rgba(232,241,255,0.94)", family: FONT_SANS, align: "center",
      read: opt.read,
    });
    cx += w + gap;
  });
  return cx - gap;
}

/* 进入画面：第一页第 0 帧满显，不走淡入 */
let INSTANT = false;
function enter(lt, delay) {
  if (INSTANT) return { a: 1, dy: 0 };
  const u = PVK.at(lt, delay, 0.45, PVK.E.outCubic);
  return { a: Math.min(1, u * 1.5), dy: (1 - u) * 18 };
}

function easeOutBack(u) {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
}

/* 卡片弹入：带回弹的缩放＋上移（比 enter 更“猛”一点） */
function popIn(lt, delay, dur) {
  dur = dur || 0.44;
  if (INSTANT) return { a: 1, s: 1, dy: 0, u: 1 };
  const raw = clamp((lt - delay) / dur, 0, 1);
  const u = PVK.E.outCubic(raw);
  const s = raw <= 0 ? 0.82 : 0.82 + 0.18 * easeOutBack(raw);
  return { a: Math.min(1, raw * 3.2), s, dy: (1 - u) * 46, u: raw };
}

/* ============================== 时间轴小工具 ============================== */

function lineStart(i) {
  const l = window.TIMELINE && window.TIMELINE.lines && window.TIMELINE.lines[i];
  return l ? l.start : 1e9;
}

/* 某一句里某个词开口的时间（没找到就用 fallback） */
function sayT(lineIdx, needle, fallback) {
  const l = window.TIMELINE && window.TIMELINE.lines && window.TIMELINE.lines[lineIdx];
  if (!l) return fallback;
  const ws = l.words || [];
  for (const w of ws) if (String(w.w).indexOf(needle) >= 0) return w.t;
  return fallback;
}

/* ============================== 图片预热 ============================== */

const IMG = {};
function preload(src) {
  if (!IMG[src]) {
    const im = new Image();
    im.src = src;
    IMG[src] = im;
  }
  return IMG[src];
}

let READY = false;
let P_START = [], P_END = [];
function initPages() {
  if (READY) return;
  PAGES.forEach((p, i) => { P_START[i] = i === 0 ? 0 : lineStart(p.startLine); });
  PAGES.forEach((p, i) => { P_END[i] = i + 1 < PAGES.length ? P_START[i + 1] : 1e9; });
  EP.images.forEach(preload);
  READY = true;
}

/* ============================== 底、页眉、舞台、重点条 ============================== */

function drawBackground(c, t) {
  c.fillStyle = COL.bg;
  c.fillRect(0, 0, W, H);

  // 左上淡紫
  let g = c.createRadialGradient(-30, -40, 0, -30, -40, 920);
  g.addColorStop(0, "rgba(108,88,236,0.40)");
  g.addColorStop(0.42, "rgba(72,66,196,0.14)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);

  // 右下冷青
  g = c.createRadialGradient(1110, 1900, 0, 1110, 1900, 1020);
  g.addColorStop(0, "rgba(34,198,255,0.30)");
  g.addColorStop(0.45, "rgba(18,118,198,0.12)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);

  // 科技网格（缓慢下移）
  const gs = 72;
  const off = (t * 7) % gs;
  c.save();
  c.strokeStyle = "rgba(120,180,255,0.045)";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = -gs; x <= W + gs; x += gs) { c.moveTo(x + 0.5, 0); c.lineTo(x + 0.5, H); }
  for (let y = -gs + off; y <= H + gs; y += gs) { c.moveTo(0, y + 0.5); c.lineTo(W, y + 0.5); }
  c.stroke();
  c.restore();

  // 漂浮光点
  c.save();
  for (let i = 0; i < 26; i++) {
    const bx = (i * 173.3 + 37) % W;
    const sp = 12 + ((i * 29) % 38);
    const y0 = (i * 311.7) % H;
    const y = (((y0 - t * sp) % H) + H) % H;
    const x = bx + Math.sin(t * 0.35 + i * 0.9) * 18;
    const tw = 0.28 + 0.32 * Math.sin(t * 1.6 + i * 1.3);
    const a = Math.max(0.05, tw).toFixed(3);
    c.beginPath();
    c.arc(x, y, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2);
    c.fillStyle = i % 4 === 0 ? "rgba(255,196,107," + a + ")" : "rgba(61,216,255," + a + ")";
    c.fill();
  }
  c.restore();
}

function drawChrome(D, t, idx) {
  const c = D.ctx;
  const total = (window.TIMELINE && window.TIMELINE.total) || 1;
  const p = clamp(t / total, 0, 1);

  // 顶边进度条
  c.fillStyle = "rgba(255,255,255,0.07)";
  c.fillRect(0, 0, W, 6);
  const g = c.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#2F8BFF");
  g.addColorStop(1, "#3DD8FF");
  c.fillStyle = g;
  c.fillRect(0, 0, W * p, 6);
  if (p > 0.001) {
    c.save();
    c.shadowColor = "#3DD8FF"; c.shadowBlur = 16;
    c.beginPath(); c.arc(W * p, 3, 5, 0, Math.PI * 2);
    c.fillStyle = "#9AF1FF"; c.fill();
    c.restore();
  }

  // 左上：项目图标 ＋ 项目名 ＋ 仓库路径
  const im = IMG[EP.icon];
  if (im && im.complete && im.naturalWidth) {
    c.save();
    roundPath(c, HEAD.x, HEAD.y, HEAD.icon, HEAD.icon, 18);
    c.clip();
    c.drawImage(im, HEAD.x, HEAD.y, HEAD.icon, HEAD.icon);
    c.restore();
    c.save();
    roundPath(c, HEAD.x, HEAD.y, HEAD.icon, HEAD.icon, 18);
    c.strokeStyle = "rgba(61,216,255,0.42)";
    c.lineWidth = 2;
    c.stroke();
    c.restore();
  }
  const nx = HEAD.x + HEAD.icon + 20;
  D.text(EP.name, nx, 102, { size: 46, weight: 900, color: COL.ink, family: FONT_SANS });
  const nw = measure(FONT_SANS, 900, 46, EP.name);
  D.text(EP.repo, nx + nw + 18, 104, {
    size: 22, weight: 500, color: "rgba(158,184,220,0.62)", family: FONT_MONO,
  });

  // 右上：栏目名 + 页码（LOGO 由 pvk 默认叠在 x≈830~1020, y≈54~120，这里留空）
  D.text("开源星探", 792, 92, {
    size: 22, weight: 800, color: COL.cyan, family: FONT_SANS, align: "right", letterSpacing: 1,
  });
  const num = String(idx + 1).padStart(2, "0") + " / " + String(PAGES.length).padStart(2, "0");
  D.text(num, 792, 130, {
    size: 26, weight: 500, color: "rgba(190,210,240,0.62)", family: FONT_MONO, align: "right",
  });

  // 分隔线
  c.fillStyle = "rgba(120,180,255,0.14)";
  c.fillRect(M, 166, W - M * 2, 1.5);
  const g2 = c.createLinearGradient(M, 0, M + 88, 0);
  g2.addColorStop(0, "rgba(61,216,255,0.92)");
  g2.addColorStop(1, "rgba(61,216,255,0)");
  c.fillStyle = g2;
  c.fillRect(M, 165.5, 88, 3);
}

function titleLineParts(ln) {
  if (typeof ln === "string") return [{ t: ln, c: COL.ink }];
  if (Array.isArray(ln)) return ln;
  return [{ t: ln.t, c: ln.c || COL.ink }];
}

function drawPageTitle(D, page, lt) {
  const c = D.ctx;
  const e = enter(lt, 0.04);
  c.save();
  c.globalAlpha = e.a;
  D.text(page.eyebrow, EYE.x, EYE.base + e.dy * 0.4, {
    size: EYE.size, weight: 800, color: COL.cyan, family: FONT_SANS, letterSpacing: 2,
  });
  c.restore();

  // 最长一行超宽就整体缩字号（不缩行距）
  let size = TITLE.size;
  const maxW = W - M * 2;
  page.title.forEach((ln) => {
    let w = 0;
    titleLineParts(ln).forEach((p) => { w += measure(FONT_SANS, 900, size, p.t); });
    if (w > maxW) size = Math.floor(size * maxW / w);
  });
  const lh = Math.round(size * 1.17);
  page.title.forEach((ln, i) => {
    const parts = titleLineParts(ln);
    const e2 = enter(lt, 0.10 + i * 0.06);
    let x = TITLE.x;
    c.save();
    c.globalAlpha = e2.a;
    parts.forEach((p) => {
      D.text(p.t, x, TITLE.base + i * lh + e2.dy, {
        size, weight: 900, color: p.c || COL.ink, family: FONT_SANS, letterSpacing: 0.5,
      });
      x += measure(FONT_SANS, 900, size, p.t);
    });
    c.restore();
  });
}

/* 中央舞台：圆角暗卡 ＋ 点阵 ＋ 角落括号 ＋ 缓慢扫光 */
function drawStage(D, lt, fn) {
  const c = D.ctx;
  c.save();
  c.shadowColor = "rgba(0,90,255,0.26)";
  c.shadowBlur = 60;
  c.shadowOffsetY = 18;
  fillRound(c, STAGE.x, STAGE.y, STAGE.w, STAGE.h, STAGE.r, "rgba(8,17,34,0.88)", null, 0);
  c.restore();

  c.save();
  roundPath(c, STAGE.x, STAGE.y, STAGE.w, STAGE.h, STAGE.r);
  c.clip();

  // 内发光
  let g = c.createRadialGradient(STAGE.x + STAGE.w - 60, STAGE.y + 40, 0, STAGE.x + STAGE.w - 60, STAGE.y + 40, 520);
  g.addColorStop(0, "rgba(54,170,255,0.15)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(STAGE.x, STAGE.y, STAGE.w, STAGE.h);
  g = c.createRadialGradient(STAGE.x + 40, STAGE.y + STAGE.h - 40, 0, STAGE.x + 40, STAGE.y + STAGE.h - 40, 520);
  g.addColorStop(0, "rgba(110,80,240,0.13)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(STAGE.x, STAGE.y, STAGE.w, STAGE.h);

  // 点阵（微微明暗呼吸）
  const da = 0.06 + 0.025 * Math.sin(lt * 1.4);
  c.fillStyle = "rgba(120,185,255," + da.toFixed(3) + ")";
  for (let yy = STAGE.y + 28; yy < STAGE.y + STAGE.h - 10; yy += 40) {
    for (let xx = STAGE.x + 28; xx < STAGE.x + STAGE.w - 10; xx += 40) {
      c.beginPath(); c.arc(xx, yy, 1.1, 0, Math.PI * 2); c.fill();
    }
  }

  fn();

  // 舞台内缓慢扫过的斜光
  c.save();
  const sp = 4.6;
  const u = ((lt + 0.7) % sp) / sp;
  const gx = STAGE.x - 260 + u * (STAGE.w + 520);
  const sg = c.createLinearGradient(gx, 0, gx + 170, 0);
  sg.addColorStop(0, "rgba(120,210,255,0)");
  sg.addColorStop(0.5, "rgba(120,210,255,0.055)");
  sg.addColorStop(1, "rgba(120,210,255,0)");
  c.fillStyle = sg;
  c.beginPath();
  c.moveTo(gx, STAGE.y); c.lineTo(gx + 170, STAGE.y); c.lineTo(gx + 60, STAGE.y + STAGE.h); c.lineTo(gx - 110, STAGE.y + STAGE.h);
  c.closePath(); c.fill();
  c.restore();

  c.restore(); // stage clip

  // 边框 ＋ 四角括号
  c.save();
  roundPath(c, STAGE.x, STAGE.y, STAGE.w, STAGE.h, STAGE.r);
  c.strokeStyle = "rgba(106,178,255,0.22)";
  c.lineWidth = 1.6;
  c.stroke();
  c.strokeStyle = "rgba(61,216,255,0.72)";
  c.lineWidth = 3;
  c.lineCap = "round";
  const pad = 12, L = 34;
  cornerBox(c, STAGE.x + pad, STAGE.y + pad, STAGE.x + STAGE.w - pad, STAGE.y + STAGE.h - pad, L);
  c.restore();
}

function drawHintBand(D, page, lt) {
  const c = D.ctx;
  const e = enter(lt, 0.24);
  c.save();
  c.globalAlpha = e.a;
  c.translate(0, e.dy * 0.6);

  c.save();
  c.shadowColor = "rgba(20,110,220,0.25)";
  c.shadowBlur = 30;
  fillRound(c, HINT.x, HINT.y, HINT.w, HINT.h, HINT.r, "rgba(12,27,50,0.88)", "rgba(61,216,255,0.26)", 1.5);
  c.restore();

  // 左侧发光竖条
  c.save();
  c.shadowColor = "rgba(61,216,255,0.65)";
  c.shadowBlur = 14 + 5 * Math.sin(lt * 3.4);
  const g = c.createLinearGradient(0, HINT.y, 0, HINT.y + HINT.h);
  g.addColorStop(0, "#2F8BFF");
  g.addColorStop(1, "#3DD8FF");
  fillRound(c, HINT.x + 14, HINT.y + 24, 7, HINT.h - 48, 3.5, g, null, 0);
  c.restore();

  // 「划重点」标签
  const dx = HINT.x + 42, dy = HINT.y + 43;
  c.save();
  c.translate(dx, dy); c.rotate(Math.PI / 4);
  c.fillStyle = COL.cyan;
  c.fillRect(-6, -6, 12, 12);
  c.restore();
  D.text("划重点", HINT.x + 60, HINT.y + 52, {
    size: 24, weight: 800, color: COL.cyan, family: FONT_SANS, letterSpacing: 2,
  });

  // 重点句
  drawRich(D, HINT.x + 38, HINT.y + 112, HINT.w - 72, 40, 50, page.hint);
  c.restore();
}

/* ============================== 各页 ============================== */

/* ---------- 01 钩子：仓库页真图＋星标聚焦＋大数字＋上升柱 ---------- */
function pageHook(D, page, lt, dur) {
  const c = D.ctx;
  drawPageTitle(D, page, lt);
  const IM = IMG[page.shot];
  const shot = { x: 80, y: 606, w: 920, h: 480, r: 24 };

  drawStage(D, lt, () => {
    if (IM && IM.complete && IM.naturalWidth) {
      const kz = 1.0 + 0.05 * clamp(lt / Math.max(1, dur), 0, 1);
      const sc = (shot.w / IM.naturalWidth) * kz;
      const dw = IM.naturalWidth * sc, dh = IM.naturalHeight * sc;
      const dx = shot.x - (dw - shot.w) / 2;
      const dy = shot.y - 40 * sc;

      c.save();
      roundPath(c, shot.x, shot.y, shot.w, shot.h, shot.r);
      c.clip();
      c.drawImage(IM, dx, dy, dw, dh);

      // 扫描线
      const sp = 2.6;
      const u = ((lt + 0.2) % sp) / sp;
      const sy = shot.y - 70 + u * (shot.h + 140);
      const sg = c.createLinearGradient(0, sy - 74, 0, sy + 4);
      sg.addColorStop(0, "rgba(61,216,255,0)");
      sg.addColorStop(0.78, "rgba(61,216,255,0.15)");
      sg.addColorStop(1, "rgba(61,216,255,0.45)");
      c.fillStyle = sg;
      c.fillRect(shot.x, sy - 74, shot.w, 78);

      // Star 按钮高亮框
      const bx1 = dx + 1196 * sc, by1 = dy + 176 * sc, bx2 = dx + 1344 * sc, by2 = dy + 226 * sc;
      const pulse = 0.5 + 0.5 * Math.sin(lt * 4.4);
      c.save();
      c.fillStyle = "rgba(61,216,255," + (0.08 + 0.09 * pulse).toFixed(3) + ")";
      c.fillRect(bx1, by1, bx2 - bx1, by2 - by1);
      c.strokeStyle = "rgba(61,216,255," + (0.55 + 0.4 * pulse).toFixed(2) + ")";
      c.lineWidth = 3;
      c.lineCap = "round";
      cornerBox(c, bx1 - 6, by1 - 6, bx2 + 6, by2 + 6, 16);
      c.restore();

      const lx = bx2 - 136, ly = by1 - 42;
      fillRound(c, lx, ly, 136, 32, 16, "rgba(8,22,44,0.92)", "rgba(61,216,255,0.6)", 1.3);
      D.text("Star 38.6k ★", lx + 68, ly + 22, {
        size: 19, weight: 700, color: COL.cyan, family: FONT_MONO, align: "center", read: false,
      });

      // 从高亮框向下连到数据卡的激光线（移动光点）
      c.save();
      c.strokeStyle = "rgba(61,216,255,0.28)";
      c.lineWidth = 2;
      c.setLineDash([6, 8]);
      c.beginPath();
      c.moveTo((bx1 + bx2) / 2, by2 + 8);
      c.lineTo((bx1 + bx2) / 2, shot.y + shot.h);
      c.stroke();
      c.restore();
      c.restore();

      // 截图窗边
      c.save();
      roundPath(c, shot.x, shot.y, shot.w, shot.h, shot.r);
      c.strokeStyle = "rgba(160,205,255,0.32)";
      c.lineWidth = 1.6;
      c.stroke();
      c.restore();
    }

    // 数据卡
    const e1 = enter(lt, 0.30);
    c.save();
    c.globalAlpha = e1.a;
    c.translate(0, e1.dy);
    c.save();
    c.shadowColor = "rgba(61,216,255,0.18)";
    c.shadowBlur = 30;
    c.shadowOffsetY = 8;
    fillRound(c, 80, 1104, 920, 218, 24, "rgba(13,29,54,0.95)", "rgba(61,216,255,0.30)", 1.5);
    c.restore();

    D.text(page.starLabel, 112, 1148, {
      size: 24, weight: 600, color: COL.dim, family: FONT_SANS, letterSpacing: 0.5,
    });

    // 本周增量胶囊
    const wpt = measure(FONT_SANS, 800, 30, page.weeklyText);
    const pw = wpt + 44, ph = 56, px = 976 - pw, py = 1122;
    fillRound(c, px, py, pw, ph, ph / 2, "rgba(61,216,255,0.14)", "rgba(61,216,255,0.60)", 1.6);
    D.text(page.weeklyText, px + pw / 2, py + 37, {
      size: 30, weight: 800, color: COL.cyan, family: FONT_SANS, align: "center",
    });

    // 大数字（从 0 滚到 38,630）
    const u = INSTANT ? 1 : PVK.at(lt, 0.42, 1.9, PVK.E.outCubic);
    const val = Math.round(EP.stars * u).toLocaleString("en-US");
    c.save();
    c.shadowColor = "rgba(61,216,255,0.22)";
    c.shadowBlur = 24;
    D.text(val, 108, 1280, {
      size: 112, weight: 900, color: COL.ink, family: FONT_SANS, letterSpacing: 1,
      read: u >= 1,
    });
    c.restore();

    // 小柱状上升图
    const bp = INSTANT ? 1 : clamp((lt - 0.5) / 1.7, 0, 1);
    const nb = 13, bw = 14, bgap = 7, bx0 = 700, by0 = 1282;
    for (let i = 0; i < nb; i++) {
      const hgt = (18 + i * 4.4 + (i % 3) * 7) * bp;
      const col = i === nb - 1 ? COL.cyan : "rgba(61,216,255," + (0.22 + 0.045 * i).toFixed(2) + ")";
      fillRound(c, bx0 + i * (bw + bgap), by0 - hgt, bw, hgt, 5, col, null, 0);
    }
    c.restore();
  });
}

/* ---------- 02 痛点：三张 ✕ 卡片，聚光灯逐条下移 ---------- */
function drawXBadge(c, cx, cy, r, active, lt) {
  c.save();
  if (active) {
    const ring = r + 12 + 5 * Math.sin(lt * 4.5);
    c.beginPath(); c.arc(cx, cy, ring, 0, Math.PI * 2);
    c.strokeStyle = "rgba(255,110,132,0.35)";
    c.lineWidth = 2.5;
    c.stroke();
  }
  c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
  c.fillStyle = active ? "rgba(255,86,112,0.20)" : "rgba(255,86,112,0.12)";
  c.fill();
  c.strokeStyle = active ? "rgba(255,120,140,0.9)" : "rgba(255,98,122,0.5)";
  c.lineWidth = 2.5;
  c.stroke();
  const k = r * 0.36;
  c.strokeStyle = "rgba(255,130,150,0.96)";
  c.lineWidth = 4;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(cx - k, cy - k); c.lineTo(cx + k, cy + k);
  c.moveTo(cx + k, cy - k); c.lineTo(cx - k, cy + k);
  c.stroke();
  c.restore();
}

function pagePain(D, page, lt, dur) {
  const c = D.ctx;
  drawPageTitle(D, page, lt);

  const pS = P_START[1];
  const t2 = Math.max(0.2, lineStart(4) - pS - 0.05);
  const t3 = Math.max(0.2, lineStart(5) - pS - 0.05);
  let active = 0;
  if (lt >= t2) active = 1;
  if (lt >= t3) active = 2;

  drawStage(D, lt, () => {
    page.cards.forEach((card, i) => {
      const y = 614 + i * 234;
      const pop = popIn(lt, 0.10 + i * 0.09, 0.44);
      const act = i === active;
      c.save();
      c.globalAlpha = pop.a * (act ? 1 : 0.64);
      c.translate(540, y + 108);
      c.scale(pop.s, pop.s);
      c.translate(-540, -(y + 108));

      if (act) {
        c.save();
        c.shadowColor = "rgba(255,86,112,0.34)";
        c.shadowBlur = 34;
        c.shadowOffsetY = 6;
        fillRound(c, 80, y, 920, 216, 24, "rgba(23,40,68,0.96)", "rgba(255,112,132,0.72)", 2.2);
        c.restore();
      } else {
        fillRound(c, 80, y, 920, 216, 24, "rgba(14,28,52,0.84)", "rgba(118,186,255,0.16)", 1.4);
      }

      if (act) {
        c.save();
        c.shadowColor = "rgba(255,86,112,0.75)";
        c.shadowBlur = 16;
        fillRound(c, 80, y + 28, 6, 160, 3, COL.red, null, 0);
        c.restore();
      }

      drawXBadge(c, 164, y + 108, 38, act, lt);

      D.text(card.title, 240, y + 84, {
        size: 42, weight: 900, color: act ? COL.ink : "#C8D5E8", family: FONT_SANS,
        read: i === 0 ? false : undefined,
      });
      const lines = wrapBody(card.body, 512, 27, 500);
      lines.forEach((ln, li) => {
        D.text(ln, 240, y + 136 + li * 44, {
          size: 27, weight: 500, color: act ? "#B7C6DB" : "#93A4BC", family: FONT_SANS, read: false,
        });
      });
      D.text(card.stat, 976, y + 116, {
        size: 58, weight: 900, color: act ? COL.warm : "#B9925E", family: FONT_SANS, align: "right",
      });
      c.restore();
    });
  });
}

/* ---------- 03 数据：四根横条＋30 天历史卡 ---------- */
function pageBench(D, page, lt, dur) {
  const c = D.ctx;
  drawPageTitle(D, page, lt);

  const pS = P_START[2];
  const tArg = Math.max(0.15, lineStart(7) - pS + 0.08);
  const tSys = Math.max(0.15, lineStart(8) - pS + 0.08);
  const tCold = Math.max(0.15, sayT(9, "冷启动", lineStart(9)) - pS + 0.05);
  const tHis = Math.max(0.15, sayT(9, "历史", lineStart(9) + 1.5) - pS - 0.10);

  const groupsY = [612, 872];
  const rowsOff = [70, 158];

  drawStage(D, lt, () => {
    page.groups.forEach((grp, gi) => {
      const gy = groupsY[gi];
      const gx = 80, trackW = 560;
      const e0 = enter(lt, 0.12 + gi * 0.08);
      c.save();
      c.globalAlpha = e0.a;
      D.text(grp.label, gx, gy + 28, { size: 31, weight: 800, color: "#DCE8F8", family: FONT_SANS });
      c.fillStyle = "rgba(140,190,255,0.16)";
      c.fillRect(gx, gy + 44, 920, 1.5);
      c.restore();

      grp.rows.forEach((row, ri) => {
        const ry = gy + rowsOff[ri];
        const startT = gi === 0 ? (row.mine ? tArg : tSys) : tCold + ri * 0.12;
        const prog = PVK.at(lt, startT, 0.72, PVK.E.outCubic);
        const ea = enter(lt, 0.20 + gi * 0.08 + ri * 0.05);
        c.save();
        c.globalAlpha = ea.a;
        D.text(row.name, gx, ry, {
          size: 27, weight: row.mine ? 800 : 500,
          color: row.mine ? COL.cyan : "#93A4BC", family: FONT_SANS,
        });

        const bY = ry + 14, bH = 40;
        fillRound(c, gx, bY, trackW, bH, 10, COL.barTrack, "rgba(140,180,240,0.10)", 1);
        const frac = Math.max(0.02, row.hi / grp.max);
        const fullW = Math.max(12, trackW * frac);
        const bw = Math.max(10, fullW * prog);

        c.save();
        roundPath(c, gx, bY, fullW, bH, 10);
        c.clip();
        const gg = c.createLinearGradient(gx, 0, gx + fullW, 0);
        if (row.mine) { gg.addColorStop(0, "#2A8FFF"); gg.addColorStop(1, "#3DD8FF"); }
        else { gg.addColorStop(0, "#3E4C60"); gg.addColorStop(1, "#6B7D98"); }
        c.fillStyle = gg;
        c.fillRect(gx, bY, bw, bH);
        // 扫光
        const shx = gx + ((lt * 0.75 + ri * 0.4) % 1.6) * (bw + 160) - 160;
        const sg = c.createLinearGradient(shx, 0, shx + 90, 0);
        sg.addColorStop(0, "rgba(255,255,255,0)");
        sg.addColorStop(0.5, "rgba(255,255,255,0.32)");
        sg.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = sg;
        c.fillRect(shx, bY, 90, bH);
        c.restore();

        if (prog > 0.55) {
          c.save();
          c.globalAlpha = ea.a * Math.min(1, (prog - 0.55) / 0.3);
          D.text(row.val, 1000, ry + 40, {
            size: 36, weight: 800, color: row.mine ? COL.cyan : "#C7D4E6",
            family: FONT_MONO, align: "right",
          });
          c.restore();
        }
        c.restore();
      });
    });

    // 30 天历史卡：全程在场，讲到“历史”时点亮脉冲
    const hs = page.history;
    const eh = enter(lt, 0.22);
    const hy = 1114, hh = 204;
    const hot = clamp((lt - tHis) / 0.35, 0, 1);
    const beat = hot > 0 ? 0.5 + 0.5 * Math.sin((lt - tHis) * 5.5) : 0;
    c.save();
    c.globalAlpha = eh.a;
    c.translate(0, eh.dy);
    if (hot > 0) {
      c.save();
      c.shadowColor = "rgba(61,216,255," + (0.20 + 0.30 * beat).toFixed(2) + ")";
      c.shadowBlur = 28 + 14 * beat;
      c.shadowOffsetY = 4;
      fillRound(c, 80, hy, 920, hh, 24, "rgba(14,32,58,0.95)",
        "rgba(61,216,255," + (0.30 + 0.5 * hot).toFixed(2) + ")", 1.6 + 1.2 * hot);
      c.restore();
    } else {
      c.save();
      c.shadowColor = "rgba(61,216,255,0.16)";
      c.shadowBlur = 26;
      fillRound(c, 80, hy, 920, hh, 24, "rgba(14,30,54,0.94)", "rgba(61,216,255,0.28)", 1.6);
      c.restore();
    }
    D.text(hs.title, 112, hy + 48, {
      size: 26, weight: 800, color: COL.cyan, family: FONT_SANS, letterSpacing: 0.5,
    });
    hs.body.forEach((ln, li) => {
      D.text(ln, 112, hy + 104 + li * 44, { size: 31, weight: 600, color: COL.ink, family: FONT_SANS });
    });
    D.text(hs.big, 980, hy + 128, {
      size: Math.round(96 * (1 + 0.05 * hot * beat)), weight: 900, color: COL.cyan,
      family: FONT_SANS, align: "right",
    });
    D.text(hs.note, 980, hy + 182, {
      size: 22, weight: 500, color: COL.dim, family: FONT_SANS, align: "right",
    });
    c.restore();
  });
}

/* ---------- 04 本事：2×2 功能砖＋动态图标 ---------- */
function drawTileIcon(c, kind, cx, cy, lt, active, D) {
  const col = active ? COL.cyan : "rgba(168,206,244,0.82)";
  c.save();
  c.strokeStyle = col;
  c.fillStyle = col;
  c.lineWidth = 3.4;
  c.lineCap = "round";
  c.lineJoin = "round";

  if (kind === "file") {
    // 文档
    c.beginPath();
    c.moveTo(cx - 21, cy - 29); c.lineTo(cx + 7, cy - 29); c.lineTo(cx + 21, cy - 15);
    c.lineTo(cx + 21, cy + 29); c.lineTo(cx - 21, cy + 29); c.closePath();
    c.stroke();
    c.beginPath();
    c.moveTo(cx + 7, cy - 29); c.lineTo(cx + 7, cy - 15); c.lineTo(cx + 21, cy - 15);
    c.stroke();
    // 拖入箭头（循环下落）
    const off = ((lt * 0.85) % 1) * 12;
    c.beginPath();
    c.moveTo(cx, cy - 12 + off); c.lineTo(cx, cy + 9 + off);
    c.moveTo(cx - 8, cy + 1 + off); c.lineTo(cx, cy + 9 + off); c.lineTo(cx + 8, cy + 1 + off);
    c.stroke();
  } else if (kind === "port") {
    // 中心节点＋三条连线＋移动数据点
    const nodes = [[cx - 22, cy - 14], [cx + 22, cy - 14], [cx, cy + 22]];
    c.beginPath();
    nodes.forEach(([nx, ny]) => { c.moveTo(cx, cy); c.lineTo(nx, ny); });
    c.stroke();
    c.beginPath(); c.arc(cx, cy, 6, 0, Math.PI * 2); c.fill();
    nodes.forEach(([nx, ny], i) => {
      c.beginPath(); c.arc(nx, ny, 5.5, 0, Math.PI * 2); c.stroke();
      const p = (lt * 1.1 + i * 0.37) % 1;
      c.beginPath();
      c.arc(lerp(cx, nx, p), lerp(cy, ny, p), 3.4, 0, Math.PI * 2);
      c.fill();
    });
  } else if (kind === "gauge") {
    // 仪表盘
    const a0 = Math.PI * 0.78, a1 = Math.PI * 2.22;
    c.beginPath();
    c.arc(cx, cy + 4, 25, a0, a1);
    c.stroke();
    const sw = 0.5 + 0.5 * Math.sin(lt * 1.9);
    const ang = lerp(a0 + 0.3, a1 - 0.3, sw);
    c.beginPath();
    c.moveTo(cx, cy + 4);
    c.lineTo(cx + Math.cos(ang) * 21, cy + 4 + Math.sin(ang) * 21);
    c.lineWidth = 4.4;
    c.stroke();
    c.beginPath(); c.arc(cx, cy + 4, 4.5, 0, Math.PI * 2); c.fill();
  } else if (kind === "chip") {
    // 芯片＋引脚
    fillRound(c, cx - 19, cy - 19, 38, 38, 8, null, col, 3);
    for (let i = -1; i <= 1; i++) {
      const blink = active ? (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(lt * 6 + i * 1.4))) : 0.6;
      c.save();
      c.globalAlpha = c.globalAlpha * blink;
      c.beginPath();
      c.moveTo(cx - 27, cy + i * 11); c.lineTo(cx - 19, cy + i * 11);
      c.moveTo(cx + 19, cy + i * 11); c.lineTo(cx + 27, cy + i * 11);
      c.moveTo(cx + i * 11, cy - 27); c.lineTo(cx + i * 11, cy - 19);
      c.moveTo(cx + i * 11, cy + 19); c.lineTo(cx + i * 11, cy + 27);
      c.stroke();
      c.restore();
    }
    D.text("MCP", cx, cy + 5, {
      size: 15, weight: 800, color: col, family: FONT_MONO, align: "center", read: false,
    });
  }
  c.restore();
}

function pageFeatures(D, page, lt, dur) {
  const c = D.ctx;
  drawPageTitle(D, page, lt);
  const pS = P_START[3];
  const tB = Math.max(0.2, lineStart(11) - pS - 0.05);

  const pos = [
    { x: 80, y: 614 }, { x: 550, y: 614 },
    { x: 80, y: 970 }, { x: 550, y: 970 },
  ];

  drawStage(D, lt, () => {
    page.tiles.forEach((tile, i) => {
      const { x, y } = pos[i];
      const tw = 450, th = 338;
      const pop = popIn(lt, 0.08 + i * 0.075, 0.44);
      const phaseA = i <= 2;
      const phaseB = i === 3;
      const inPhaseB = lt >= tB;
      const act = inPhaseB ? phaseB : phaseA;
      const alpha = pop.a * (act ? 1 : (inPhaseB && phaseA ? 0.40 : 0.58));
      const lift = act ? -5 - 2 * Math.sin(lt * 3.2 + i * 0.8) : 0;

      c.save();
      c.globalAlpha = alpha;
      c.translate(0, pop.dy + lift);
      c.translate(x + tw / 2, y + th / 2);
      c.scale(pop.s, pop.s);
      c.translate(-(x + tw / 2), -(y + th / 2));

      if (act) {
        c.save();
        c.shadowColor = "rgba(61,216,255,0.30)";
        c.shadowBlur = 30;
        c.shadowOffsetY = 6;
        fillRound(c, x, y, tw, th, 24, "rgba(16,34,62,0.96)", "rgba(61,216,255,0.64)", 2);
        c.restore();
        // 扫光
        c.save();
        roundPath(c, x, y, tw, th, 24);
        c.clip();
        const sw = ((lt * 0.55 + i * 0.27) % 1);
        const gx = x - 220 + sw * (tw + 400);
        const sg = c.createLinearGradient(gx, 0, gx + 170, 0);
        sg.addColorStop(0, "rgba(61,216,255,0)");
        sg.addColorStop(0.5, "rgba(61,216,255,0.11)");
        sg.addColorStop(1, "rgba(61,216,255,0)");
        c.fillStyle = sg;
        c.fillRect(gx, y - 20, 170, th + 40);
        c.restore();
      } else {
        fillRound(c, x, y, tw, th, 24, "rgba(13,28,52,0.86)", "rgba(118,186,255,0.16)", 1.4);
      }

      // 图标气泡
      c.save();
      c.beginPath(); c.arc(x + 74, y + 78, 43, 0, Math.PI * 2);
      c.fillStyle = act ? "rgba(61,216,255,0.13)" : "rgba(90,130,180,0.12)";
      c.fill();
      c.strokeStyle = act ? "rgba(61,216,255,0.45)" : "rgba(140,180,230,0.25)";
      c.lineWidth = 2;
      c.stroke();
      c.restore();
      drawTileIcon(c, tile.icon, x + 74, y + 78, lt, act, D);

      D.text(tile.title, x + 32, y + 174, {
        size: 37, weight: 900, color: COL.ink, family: FONT_SANS,
      });
      const lines = wrapBody(tile.body, 388, 26, 500);
      lines.forEach((ln, li) => {
        D.text(ln, x + 32, y + 230 + li * 44, {
          size: 26, weight: 500, color: "#A9B9CF", family: FONT_SANS, read: false,
        });
      });

      // 底部状态细条
      c.fillStyle = act ? COL.cyan : "rgba(120,170,230,0.25)";
      c.fillRect(x + 32, y + th - 22, act ? 110 + 24 * Math.sin(lt * 2.5 + i) : 54, 4);
      c.restore();
    });
  });
}

/* ---------- 05 界面实拍：镜头推拉（曲线↔进程列表）＋高亮框＋扫描线 ---------- */
function interpCrop(lt, keys) {
  if (lt <= keys[0].t) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    if (lt <= keys[i + 1].t) {
      const a = keys[i], b = keys[i + 1];
      const u = PVK.E.inOutCubic(clamp((lt - a.t) / Math.max(0.01, b.t - a.t), 0, 1));
      return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), w: lerp(a.w, b.w, u), h: lerp(a.h, b.h, u) };
    }
  }
  return keys[keys.length - 1];
}

function pageShot(D, page, lt, dur) {
  const c = D.ctx;
  drawPageTitle(D, page, lt);
  const pS = P_START[4];
  const tPan = Math.max(1.2, sayT(12, "下面", pS + 2.6) - pS);
  const tBack = Math.max(tPan + 0.9, lineStart(13) - pS + 0.18);
  const keys = [
    { t: 0.0, x: 40, y: 0, w: 1520, h: 950 },
    { t: Math.max(0.9, tPan - 1.1), x: 70, y: 0, w: 1440, h: 900 },
    { t: tPan, x: 10, y: 190, w: 1240, h: 775 },
    { t: tBack, x: 60, y: 0, w: 1440, h: 900 },
    { t: Math.max(tBack + 0.5, dur), x: 92, y: 10, w: 1360, h: 850 },
  ];
  const crop = interpCrop(lt, keys);
  const phaseB = crop.y > 85;
  const IM = IMG[page.shot];
  const win = { x: 76, y: 666, w: 928, h: 580, r: 24 };

  drawStage(D, lt, () => {
    // 顶部两个高亮标签
    const tags = ["① 五条实时曲线", "② 按应用列进程"];
    let tx = 80;
    tags.forEach((tag, i) => {
      const on = (i === 0 && !phaseB) || (i === 1 && phaseB);
      const fs = 26;
      const w0 = measure(FONT_SANS, 800, fs, tag) + 44;
      fillRound(c, tx, 604, w0, 46, 23,
        on ? "rgba(61,216,255,0.16)" : "rgba(16,30,54,0.7)",
        on ? "rgba(61,216,255,0.72)" : "rgba(118,170,230,0.22)", on ? 2 : 1.3);
      D.text(tag, tx + w0 / 2, 634, {
        size: fs, weight: 800, color: on ? COL.cyan : "#7287A3", family: FONT_SANS, align: "center",
      });
      tx += w0 + 14;
    });
    D.text("README 实拍", 1000, 635, {
      size: 22, weight: 500, color: COL.dim, family: FONT_SANS, align: "right", read: false,
    });

    // 截图窗
    c.save();
    c.shadowColor = "rgba(0,0,0,0.55)";
    c.shadowBlur = 34;
    c.shadowOffsetY = 14;
    fillRound(c, win.x, win.y, win.w, win.h, win.r, "#0c1320", null, 0);
    c.restore();

    if (IM && IM.complete && IM.naturalWidth) {
      c.save();
      roundPath(c, win.x, win.y, win.w, win.h, win.r);
      c.clip();
      c.drawImage(IM, crop.x, crop.y, crop.w, crop.h, win.x, win.y, win.w, win.h);

      const sc = win.w / crop.w;
      const map = (sx, sy) => ({ x: win.x + (sx - crop.x) * sc, y: win.y + (sy - crop.y) * sc });

      // 曲线区高亮框
      const a1 = map(12, 100), b1 = map(1586, 262);
      const pulse = 0.5 + 0.5 * Math.sin(lt * 4.2);
      c.save();
      c.fillStyle = "rgba(61,216,255," + (0.035 + 0.04 * pulse).toFixed(3) + ")";
      c.fillRect(a1.x, a1.y, b1.x - a1.x, b1.y - a1.y);
      c.strokeStyle = "rgba(61,216,255," + (0.5 + 0.4 * pulse).toFixed(2) + ")";
      c.lineWidth = 3.2;
      c.lineCap = "round";
      cornerBox(c, a1.x, a1.y, b1.x, b1.y, 26);
      c.restore();

      // 进程列表高亮框（镜头落到列表时亮起）
      const a2 = map(14, 274), b2 = map(1140, 760);
      const on2 = clamp((crop.y - 40) / 70, 0, 1);
      if (on2 > 0.02) {
        c.save();
        c.globalAlpha = on2;
        c.fillStyle = "rgba(255,196,107," + (0.03 + 0.035 * pulse).toFixed(3) + ")";
        c.fillRect(a2.x, a2.y, b2.x - a2.x, b2.y - a2.y);
        c.strokeStyle = "rgba(255,196,107," + (0.55 + 0.35 * pulse).toFixed(2) + ")";
        c.lineWidth = 3.2;
        c.lineCap = "round";
        cornerBox(c, a2.x, a2.y, b2.x, b2.y, 26);
        c.restore();
      }

      // 扫描线
      const sp = 2.4;
      const u = ((lt + 0.35) % sp) / sp;
      const sy = win.y - 70 + u * (win.h + 140);
      const sg = c.createLinearGradient(0, sy - 80, 0, sy + 4);
      sg.addColorStop(0, "rgba(61,216,255,0)");
      sg.addColorStop(0.75, "rgba(61,216,255,0.11)");
      sg.addColorStop(1, "rgba(61,216,255,0.34)");
      c.fillStyle = sg;
      c.fillRect(win.x, sy - 80, win.w, 84);
      c.restore();

      // 窗边框
      c.save();
      roundPath(c, win.x, win.y, win.w, win.h, win.r);
      c.strokeStyle = "rgba(150,205,255,0.36)";
      c.lineWidth = 2;
      c.stroke();
      c.restore();
    }

    // 图源
    D.text(page.caption, 80, 1298, {
      size: 22, weight: 500, color: "rgba(160,184,218,0.60)", family: FONT_SANS, read: false,
    });
  });
}

/* ---------- 06 步骤：两张数字卡＋Key 帽＋发布版本 ---------- */
function drawKeycaps(c, D, x, y, lt, act) {
  const keys = ["Ctrl", "Shift", "Esc"];
  let kx = x;
  const idx = Math.floor(((lt % 1.8) / 0.6)) % 3;
  keys.forEach((k, i) => {
    const kw = k === "Esc" ? 78 : (k === "Ctrl" ? 86 : 98);
    const lit = act && idx === i;
    c.save();
    if (lit) {
      c.translate(kx + kw / 2, y + 23);
      c.scale(1.07, 1.07);
      c.translate(-(kx + kw / 2), -(y + 23));
      c.shadowColor = "rgba(61,216,255,0.7)";
      c.shadowBlur = 18;
    }
    fillRound(c, kx, y, kw, 46, 10,
      lit ? "rgba(26,62,104,0.96)" : "rgba(18,36,64,0.9)",
      lit ? "rgba(61,216,255,0.88)" : "rgba(120,180,240,0.32)", lit ? 2 : 1.4);
    c.restore();
    D.text(k, kx + kw / 2, y + 31, {
      size: 23, weight: 700, color: lit ? COL.cyan : "#CFE2F5", family: FONT_MONO, align: "center",
    });
    kx += kw;
    if (i < keys.length - 1) {
      D.text("+", kx + 12, y + 31, { size: 22, weight: 700, color: COL.dim, family: FONT_MONO });
      kx += 28;
    }
  });
}

function pageSteps(D, page, lt, dur) {
  const c = D.ctx;
  drawPageTitle(D, page, lt);
  const pS = P_START[5];
  const tStep2 = Math.max(0.2, lineStart(15) - pS - 0.05);
  const active = lt >= tStep2 ? 1 : 0;
  const ys = [614, 968];

  drawStage(D, lt, () => {
    page.steps.forEach((st, i) => {
      const y = ys[i], x = 80, w = 920, h = 332;
      const pop = popIn(lt, 0.08 + i * 0.10, 0.46);
      const act = i === active;
      c.save();
      c.globalAlpha = pop.a * (act ? 1 : 0.60);
      c.translate(0, pop.dy);
      c.translate(540, y + h / 2);
      c.scale(pop.s, pop.s);
      c.translate(-540, -(y + h / 2));

      if (act) {
        c.save();
        c.shadowColor = "rgba(61,216,255,0.26)";
        c.shadowBlur = 32;
        c.shadowOffsetY = 6;
        fillRound(c, x, y, w, h, 26, "rgba(16,34,62,0.96)", "rgba(61,216,255,0.64)", 2.2);
        c.restore();
        c.save();
        c.shadowColor = "rgba(61,216,255,0.75)";
        c.shadowBlur = 16;
        fillRound(c, x, y + 30, 6, h - 60, 3, COL.cyan, null, 0);
        c.restore();
      } else {
        fillRound(c, x, y, w, h, 26, "rgba(13,28,52,0.86)", "rgba(118,186,255,0.16)", 1.4);
      }

      // 数字徽章
      const bx = 162, by = y + 94;
      const bg = c.createLinearGradient(bx - 46, by - 46, bx + 46, by + 46);
      bg.addColorStop(0, "#3D8BFF");
      bg.addColorStop(1, "#2BC8F5");
      c.save();
      c.shadowColor = act ? "rgba(46,150,255,0.55)" : "rgba(46,150,255,0.2)";
      c.shadowBlur = act ? 22 : 8;
      c.beginPath(); c.arc(bx, by, 46, 0, Math.PI * 2); c.fillStyle = bg; c.fill();
      c.restore();
      if (act) {
        c.save();
        c.beginPath();
        c.arc(bx, by, 56 + 5 * Math.sin(lt * 4), 0, Math.PI * 2);
        c.strokeStyle = "rgba(61,216,255,0.32)";
        c.lineWidth = 2.5;
        c.stroke();
        c.restore();
      }
      D.text(String(i + 1), bx, by + 19, {
        size: 52, weight: 900, color: "#ffffff", family: FONT_SANS, align: "center", read: false,
      });

      D.text(st.title, 236, y + 106, {
        size: 44, weight: 900, color: COL.ink, family: FONT_SANS,
      });

      // 第 1 张卡右上：版本胶囊
      if (i === 0) {
        const tag = "Releases 15 · v0.9.2";
        const tw = measure(FONT_MONO, 700, 22, tag) + 30;
        fillRound(c, 980 - tw, y + 46, tw, 44, 22, "rgba(61,216,255,0.12)", "rgba(61,216,255,0.45)", 1.4);
        D.text(tag, 980 - tw / 2, y + 75, {
          size: 22, weight: 700, color: COL.cyan, family: FONT_MONO, align: "center", read: false,
        });
      }

      // 正文
      const lines = wrapBody(st.body, 718, 28, 500);
      lines.forEach((ln, li) => {
        D.text(ln, 236, y + 166 + li * 46, {
          size: 28, weight: 500, color: "#A9B9CF", family: FONT_SANS,
          read: i === 0 ? false : undefined,
        });
      });

      // 底部小件
      if (i === 0) {
        drawPills(D, 236, y + 252, ["安装版 / 免安装版", "Win 10 / 11 · x64 & ARM64"], {
          size: 22, h: 46, pad: 18, gap: 12, read: false,
        });
      } else {
        drawKeycaps(c, D, 236, y + 252, lt - tStep2, act);
      }
      c.restore();
    });
  });
}

/* ============================== 调度 ============================== */

function drawPageByIndex(D, i, t) {
  const page = PAGES[i];
  if (!page) return;
  const lt = Math.max(0, t - P_START[i]);
  const dur = Math.max(0.1, (P_END[i] || 1e9) - P_START[i]);
  INSTANT = (i === 0);
  switch (page.layout) {
    case "hook": pageHook(D, page, lt, dur); break;
    case "pain": pagePain(D, page, lt, dur); break;
    case "bench": pageBench(D, page, lt, dur); break;
    case "features": pageFeatures(D, page, lt, dur); break;
    case "shot": pageShot(D, page, lt, dur); break;
    case "steps": pageSteps(D, page, lt, dur); break;
  }
  drawHintBand(D, page, lt);
  INSTANT = false;
}

function pageIndexAt(t) {
  for (let i = PAGES.length - 1; i >= 0; i--) {
    if (t >= P_START[i]) return i;
  }
  return 0;
}

/* 字幕折行：优先在标点后断，且左右尽量均衡（避免“冷启/动”这种硬拆） */
function wrapSubtitle(text, maxW, size, weight) {
  const toks = tokenize(text, weight + " " + size + "px " + FONT_SANS);
  const total = toks.reduce((s, t) => s + t.w, 0);
  if (total <= maxW) return [text];
  const PUNCT = "，。、；：！？";
  let best = null, wl = 0;
  for (let k = 1; k < toks.length; k++) {
    wl += toks[k - 1].w;
    const wr = total - wl;
    if (NO_LINE_START.includes(toks[k].t[0])) continue;
    if (wl > maxW || wr > maxW) continue;
    const prev = toks[k - 1].t;
    const punct = prev.length === 1 && PUNCT.includes(prev);
    const score = (punct ? 0 : 1400) + Math.abs(wl - wr);
    if (!best || score < best.score) best = { k, score };
  }
  if (best) {
    const l1 = toks.slice(0, best.k).map((t) => t.t).join("").trim();
    const l2 = toks.slice(best.k).map((t) => t.t).join("").trim();
    return [l1, l2];
  }
  return wrapPlain(text, maxW, size, weight);
}

function drawSubtitle(D, t) {
  const c = D.ctx;
  const lines = (window.TIMELINE && window.TIMELINE.lines) || [];
  let cur = null;
  for (let i = 0; i < lines.length; i++) {
    const start = i === 0 ? 0 : lines[i].start;
    const end = i + 1 < lines.length ? lines[i + 1].start : 1e9;
    if (t >= start && t < end) { cur = lines[i]; break; }
  }
  if (!cur) return;
  const txt = cur.text;

  // 竖屏字幕最多两行：先按 56px 折，超过两行再逐级缩字号
  let size = SUB.size;
  let rows = wrapSubtitle(txt, SUB.maxW, size, 800);
  while (rows.length > 2 && size > 34) {
    size -= 2;
    rows = wrapSubtitle(txt, SUB.maxW, size, 800);
  }
  const lh = Math.round(size * 1.26);
  const base = rows.length === 1 ? SUB.base1 : SUB.base2;

  c.save();
  c.shadowColor = "rgba(0,0,0,0.78)";
  c.shadowBlur = 18;
  c.shadowOffsetY = 4;
  rows.forEach((ln, i) => {
    D.text(ln, W / 2, base + i * lh, {
      size, weight: 800, color: "#FFFFFF", family: FONT_SANS, align: "center", read: false,
    });
  });
  c.restore();
}

/* ============================== 场景 ============================== */

PVK.scene({
  from: 0,
  to: 1e9,
  draw(D, t) {
    initPages();
    if (!D.__alphaPatched) {
      const origText = D.text.bind(D);
      D.text = function (str, x, y, o) {
        o = o || {};
        const base = D.ctx.globalAlpha;
        const op = Object.assign({}, o);
        op.opacity = base * (op.opacity == null ? 1 : op.opacity);
        origText(str, x, y, op);
      };
      D.__alphaPatched = true;
    }
    const c = D.ctx;
    drawBackground(c, t);

    const idx = pageIndexAt(t);
    drawChrome(D, t, idx);

    // 页间更猛：0.32s 竖向推拉＋运动模糊＋一道掠过光条
    const HD = 0.16;
    let inTrans = false;
    if (idx > 0) {
      const b = P_START[idx];
      if (t >= b - HD && t < b + HD) {
        inTrans = true;
        const p = (t - (b - HD)) / (2 * HD);
        const e = PVK.E.inOutCubic(p);
        const blur = 26 * Math.sin(Math.PI * p);

        c.save();
        c.filter = "blur(" + blur.toFixed(2) + "px)";
        c.translate(0, -H * 0.42 * e);
        drawPageByIndex(D, idx - 1, t);
        c.restore();

        c.save();
        c.filter = "blur(" + blur.toFixed(2) + "px)";
        c.translate(0, H * 0.58 * (1 - e));
        drawPageByIndex(D, idx, t);
        c.restore();

        // 掠过光条
        const ly = (1 - e) * H;
        const lg = c.createLinearGradient(0, ly - 90, 0, ly + 90);
        lg.addColorStop(0, "rgba(61,216,255,0)");
        lg.addColorStop(0.5, "rgba(140,230,255,0.36)");
        lg.addColorStop(1, "rgba(61,216,255,0)");
        c.save();
        c.fillStyle = lg;
        c.fillRect(0, ly - 90, W, 180);
        c.restore();
      }
    }

    if (!inTrans) drawPageByIndex(D, idx, t);

    drawSubtitle(D, t);
  },
});