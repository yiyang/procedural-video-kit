/* window_quote · 小窗引述
 *
 * 版式（照着 2026-12-26 那段抖音录屏量的，1.875 倍放大到 1080×1920）：
 *   左上蓝竖条 + 来源名
 *   三行大标题，末行蓝字强调
 *   macOS 风格圆角窗口：白标题栏（站点名 + 绿黄红三个圆角方块）＋ 内容区硬切翻页
 *   底部大白粗字幕，前面挂一个蓝色大引号
 *
 * 内容全部由 t 推出来，没有逐帧状态。换一期只改下面「本期内容」一段和 assets/。
 * 窗口里一页可以是：网页截图（img）、实拍/档案照片（img）、yt-dlp 抓来切成帧的视频（frames）。
 *
 * 出片：
 *   pvk tts lines.json --out work/audio --voice zh-CN-XiaoxiaoNeural --speed 1.0 --srt work/cut.srt
 *   pvk readcheck . --timeline work/audio/timeline.json
 *   pvk render . --out work/frames --timeline work/audio/timeline.json
 *   pvk compose --frames work/frames/frames --voice work/audio/voice.wav --out out.mp4 --timeline work/audio/timeline.json
 */

PVK.hideSubtitles(); // 字幕自己画（左侧带蓝色引号），关掉内置的免得重影

/* ============================== 本期内容 ============================== */

const CHIP_TEXT = "NASA 历史档案";

const HEADLINE = [
  { text: "阿波罗八号回头时", color: "#F8F8F8" },
  { text: "拍下了人类第一张", color: "#F8F8F8" },
  { text: "《地球升起》", color: "#2E57FF" },
];

// 窗口里翻的页。t0/t1 用口播时间轴定，不写死秒数。
function pagePlan() {
  const L = (i) => {
    const l = window.TIMELINE && window.TIMELINE.lines && window.TIMELINE.lines[i];
    return l ? l.start : 1e9;
  };
  return [
    { t0: 0,   t1: L(1), site: "NASA.GOV", kind: "img",
      src: "assets/shot_apollo8.png", fx: 0.15, fy: 0.0 },
    { t0: L(1), t1: L(2), site: "NASA.GOV", kind: "img",
      src: "assets/shot_earthrise_article.png", fx: 0.15, fy: 0.0 },
    { t0: L(2), t1: L(3), site: "NASA.GOV", kind: "img",
      src: "assets/as08-14-2383_large.jpg", fx: 0.5, fy: 0.5 },
    { t0: L(3), t1: L(4), site: "NASA SVS", kind: "frames",
      prefix: "assets/frames/f", from: 1, n: 105, fps: 24 },
    { t0: L(4), t1: 1e9, site: "SCIENCE.NASA.GOV", kind: "img",
      src: "assets/shot_earthrise_res.png", fx: 0.15, fy: 0.0 },
  ];
}

/* ============================== 版式常量 ============================== */

const W = 1080, H = 1920;
const M = 44; // 左右留白

const COL = {
  ink: "#F8F8F8",
  accent: "#2E57FF",
  chipBar: "#2B62D3",
  chipText: "rgba(255,255,255,0.80)",
  barBg: "#F3F3F3",
  bodyBg: "#FAFAFA",
  site: "#111111",
  green: "#00E089",
  yellow: "#F5CE55",
  red: "#FA4E56",
};

const FONT_SANS = '"Noto Sans CJK SC", "Noto Sans SC", "PingFang SC", sans-serif';
const FONT_MONO = '"DejaVu Sans Mono", "Noto Sans Mono", "Menlo", monospace';

const CHIP = { x: M, y: 158, barW: 10, barH: 46, gap: 16, size: 32 };
const HEAD = { x: M, top: 300, size: 84, lineH: 100 };
const WIN = { x: M, y: 610, w: W - M * 2, h: 820, r: 26, bar: 78 };
const CONTENT = { x: WIN.x, y: WIN.y + WIN.bar, w: WIN.w, h: WIN.h - WIN.bar };
const SUB = { quoteX: 58, textX: 132, baseline: 1612, size: 58, maxW: W - 132 - M };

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

let PAGES = null;
let FRAMES = null;
function initPages() {
  if (PAGES) return;
  PAGES = pagePlan();
  FRAMES = new Map();
  PAGES.forEach((p) => {
    if (p.kind === "img") preload(p.src);
    if (p.kind === "frames") {
      const arr = [];
      for (let i = 0; i < p.n; i++) {
        const src = p.prefix + String(p.from + i).padStart(5, "0") + ".jpg";
        arr.push(preload(src));
      }
      FRAMES.set(p, arr);
    }
  });
}

/* ============================== 小工具 ============================== */

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitSize(D, str, maxW, base, weight) {
  const c = D.ctx;
  c.save();
  c.font = weight + " " + base + "px " + FONT_SANS;
  const w = c.measureText(str).width;
  c.restore();
  return w <= maxW ? base : Math.max(40, Math.floor((base * maxW) / w));
}

/* 把图「铺满」内容区并保持比例：fx/fy 决定多出来的部分留哪边（0 靠左/上，0.5 居中）。 */
function drawCover(ctx, img, x, y, w, h, fx, fy) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const s = Math.max(w / iw, h / ih);
  const sw = w / s;
  const sh = h / s;
  const sx = Math.max(0, Math.min(iw - sw, (iw - sw) * (fx == null ? 0.5 : fx)));
  const sy = Math.max(0, Math.min(ih - sh, (ih - sh) * (fy == null ? 0.5 : fy)));
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/* ============================== 各区块 ============================== */

function drawChip(D) {
  D.rect(CHIP.x, CHIP.y, CHIP.barW, CHIP.barH, { fill: COL.chipBar, radius: 2 });
  D.text(CHIP_TEXT, CHIP.x + CHIP.barW + CHIP.gap, CHIP.y + 35, {
    size: CHIP.size, weight: 600, color: COL.chipText, family: FONT_SANS, letterSpacing: 1,
  });
}

function drawHeadline(D) {
  HEADLINE.forEach((ln, i) => {
    D.text(ln.text, HEAD.x, HEAD.top + i * HEAD.lineH, {
      size: HEAD.size, weight: 900, color: ln.color, family: FONT_SANS, letterSpacing: 1,
    });
  });
}

function currentPage(t) {
  for (let i = PAGES.length - 1; i >= 0; i--) {
    if (t >= PAGES[i].t0) return PAGES[i];
  }
  return PAGES[0];
}

function drawWindow(D, t) {
  const c = D.ctx;
  const page = currentPage(t);
  if (!c) return; // 只有 canvas 后端支持（本项目就用 canvas）

  c.save();
  // 窗口外轮廓的投影，黑底上给一点台阶
  c.shadowColor = "rgba(0,0,0,0.65)";
  c.shadowBlur = 46;
  c.shadowOffsetY = 16;
  roundRect(c, WIN.x, WIN.y, WIN.w, WIN.h, WIN.r);
  c.fillStyle = COL.bodyBg;
  c.fill();
  c.restore();

  c.save();
  roundRect(c, WIN.x, WIN.y, WIN.w, WIN.h, WIN.r);
  c.clip();

  // 标题栏
  c.fillStyle = COL.barBg;
  c.fillRect(WIN.x, WIN.y, WIN.w, WIN.bar);

  // 左边站点名
  D.text(page.site || "", WIN.x + 28, WIN.y + 52, {
    size: 30, weight: 800, color: COL.site, family: FONT_MONO, letterSpacing: 1,
  });

  // 右边绿黄红三个圆角小方块（顺序照原片：绿在左，红在右）
  const bs = 30, gap = 16, pad = 26;
  let bx = WIN.x + WIN.w - pad - (3 * bs + 2 * gap);
  const by = WIN.y + (WIN.bar - bs) / 2;
  [COL.green, COL.yellow, COL.red].forEach((col) => {
    roundRect(c, bx, by, bs, bs, 8);
    c.fillStyle = col;
    c.fill();
    c.lineWidth = 2.5;
    c.strokeStyle = "rgba(10,10,10,0.9)";
    c.stroke();
    bx += bs + gap;
  });

  // 标题栏下的一道黑线（原片翻页硬切，线把栏和内容隔开）
  c.fillStyle = "rgba(8,8,8,0.9)";
  c.fillRect(WIN.x, CONTENT.y - 2, WIN.w, 2);

  // 内容区
  c.save();
  c.beginPath();
  c.rect(CONTENT.x, CONTENT.y, CONTENT.w, CONTENT.h);
  c.clip();
  c.fillStyle = COL.bodyBg;
  c.fillRect(CONTENT.x, CONTENT.y, CONTENT.w, CONTENT.h);

  if (page.kind === "img") {
    const img = IMG[page.src];
    if (img && img.complete && img.naturalWidth) {
      drawCover(c, img, CONTENT.x, CONTENT.y, CONTENT.w, CONTENT.h, page.fx, page.fy);
    }
  } else if (page.kind === "frames") {
    const arr = (FRAMES && FRAMES.get(page)) || [];
    let idx = Math.floor((t - page.t0) * page.fps);
    idx = Math.max(0, Math.min(arr.length - 1, idx));
    const img = arr[idx];
    if (img && img.complete && img.naturalWidth) {
      c.drawImage(img, CONTENT.x, CONTENT.y, CONTENT.w, CONTENT.h);
    }
  }
  c.restore();

  c.restore(); // window clip
}

function drawSubtitle(D, t) {
  const lines = (window.TIMELINE && window.TIMELINE.lines) || [];
  let cur = null;
  for (let i = 0; i < lines.length; i++) {
    const start = i === 0 ? 0 : lines[i].start; // 首句垫掉 TTS 的头静音，首帧就满显
    const end = i + 1 < lines.length ? lines[i + 1].start : 1e9;
    if (t >= start && t < end) cur = lines[i];
  }
  if (!cur) return;
  const txt = cur.text;
  const size = fitSize(D, txt, SUB.maxW, SUB.size, 800);
  D.text("“", SUB.quoteX, SUB.baseline + 4, {
    size: 136, weight: 900, color: COL.accent, family: FONT_SANS, read: false,
  });
  D.text(txt, SUB.textX, SUB.baseline, {
    size: size, weight: 800, color: "#FFFFFF", family: FONT_SANS, read: false,
  });
}

/* ============================== 场景 ============================== */

PVK.scene({
  from: 0,
  to: 1e9,
  draw(D, t) {
    initPages();
    drawChip(D);
    drawHeadline(D);
    drawWindow(D, t);
    drawSubtitle(D, t);
  },
});