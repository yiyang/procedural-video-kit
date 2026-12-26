/* 一器一理 · 样片（B-52）
 *
 * 版式语法：
 *   深蓝工程图底 + 细网格；左上栏目标签；20 秒内五幕；
 *   开场先放一张真实照片（标图源），其余全部是 Canvas 2D 蓝图矢量：
 *   俯视轮廓、尺寸线、四个双联吊舱逐台点亮、机翼油箱灌油、1952→2050 时间线。
 *   底部字幕用 PVK 内置画家，右上角 LOGO 由 pvk render 自动叠。
 *
 * 出片：
 *   bash build.sh
 */

PVK.theme({
  subSize: 50,
  subColor: "#f3ead8",
  subStroke: "rgba(7,19,29,0.95)",
  subStrokeWidth: 3,
  subBaseline: 1670,
});

const W = 1080, H = 1920;
const C = {
  bg: "#07131d",
  ink: "#f3ead8",
  line: "#cfe6f2",
  soft: "rgba(207,230,242,0.62)",
  dim: "rgba(207,230,242,0.34)",
  faint: "rgba(207,230,242,0.12)",
  steel: "#8fb8cc",
  body: "#1c4b68",
  bodyHi: "#2f6f92",
  amber: "#ffb35c",
  amberHi: "#ffd79a",
};

const FONT_SANS = '"Noto Sans CJK SC", "PingFang SC", sans-serif';
const FONT_SERIF = '"Noto Serif CJK SC", "Songti SC", serif';
const FONT_MONO = '"Noto Sans Mono", "DejaVu Sans Mono", monospace';

const TL = window.TIMELINE;
const L = (i) => (TL.lines[i] ? TL.lines[i].start : 1e9);

const PHOTO = new Image();
PHOTO.src = "assets/b52_usaf.jpg";

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => clamp((t - a) / (b - a));

function roundRect(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/* 底：深蓝 + 径向渐亮 + 90px 网格 */
function drawPlate(c, t) {
  c.save();
  c.fillStyle = C.bg;
  c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 880, 80, 540, 880, 1150);
  g.addColorStop(0, "rgba(26,77,108,0.30)");
  g.addColorStop(0.58, "rgba(10,31,45,0.10)");
  g.addColorStop(1, "rgba(2,8,13,0.58)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = "rgba(180,220,238,0.055)";
  c.lineWidth = 1;
  for (let x = 60; x < W; x += 90) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke();
  }
  for (let y = 90; y < H; y += 90) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
  }
  c.restore();
}

function drawHeader(D) {
  D.rect(88, 94, 6, 34, { fill: C.amber, radius: 1 });
  D.text("熊猫说说 · 一器一理", 110, 124, {
    size: 30, weight: 600, color: C.amber, family: FONT_SANS, letterSpacing: 1,
  });
  D.line(88, 162, 500, 162, { color: "rgba(207,230,242,0.30)", width: 1.5 });
}

function cornerMarks(c, x, y, w, h, a = 0.9) {
  c.save();
  c.strokeStyle = `rgba(255,205,130,${a})`;
  c.lineWidth = 3;
  const k = 26;
  c.beginPath();
  c.moveTo(x + k, y); c.lineTo(x, y); c.lineTo(x, y + k);
  c.moveTo(x + w - k, y); c.lineTo(x + w, y); c.lineTo(x + w, y + k);
  c.moveTo(x + k, y + h); c.lineTo(x, y + h); c.lineTo(x, y + h - k);
  c.moveTo(x + w - k, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w, y + h - k);
  c.stroke();
  c.restore();
}

function drawPhoto(D, t) {
  const c = D.ctx;
  const x = 88, y = 430, w = 904, h = 604;
  const im = PHOTO;
  c.save();
  c.shadowColor = "rgba(0,0,0,0.55)";
  c.shadowBlur = 34;
  c.shadowOffsetY = 14;
  c.fillStyle = "#07131d";
  roundRect(c, x, y, w, h, 16);
  c.fill();
  c.restore();
  c.save();
  roundRect(c, x, y, w, h, 16);
  c.clip();
  if (im.complete && im.naturalWidth) {
    const zoom = 1.04 - 0.04 * ease(t / 2.6);
    const sw = im.naturalWidth / zoom, sh = im.naturalHeight / zoom;
    const sx = (im.naturalWidth - sw) * 0.48, sy = (im.naturalHeight - sh) * 0.45;
    c.drawImage(im, sx, sy, sw, sh, x, y, w, h);
  }
  const shade = c.createLinearGradient(0, y, 0, y + h);
  shade.addColorStop(0, "rgba(5,16,25,0.08)");
  shade.addColorStop(1, "rgba(5,16,25,0.42)");
  c.fillStyle = shade;
  c.fillRect(x, y, w, h);
  c.restore();
  c.save();
  c.strokeStyle = "rgba(207,230,242,0.44)";
  c.lineWidth = 2.4;
  roundRect(c, x, y, w, h, 16);
  c.stroke();
  c.restore();
  cornerMarks(c, x, y, w, h, 0.9);
  // 图源与照片说明走 read:false，不参与验读
  D.text("U.S. Air Force / Gerald R. Willis", x + 20, y + h - 22, {
    size: 22, color: "rgba(243,234,216,0.86)", family: FONT_MONO, read: false,
  });
}

/* 俯视 B-52 蓝图：机首朝上。k 为整体缩放。 */
function drawPlane(c, cx, cy, k, opt = {}) {
  const alpha = opt.alpha == null ? 1 : opt.alpha;
  const prog = opt.prog == null ? 1 : opt.prog; // 轮廓绘制进度
  const a = (v) => clamp((prog - v) / 0.28);

  c.save();
  c.globalAlpha *= alpha;
  c.lineJoin = "round";
  c.lineCap = "round";

  // 机翼
  const wingFill = opt.wingFill || "rgba(28,75,104,0.72)";
  const wing = new Path2D();
  wing.moveTo(cx - 30 * k, cy - 68 * k);
  wing.lineTo(cx - 270 * k, cy + 94 * k);
  wing.lineTo(cx - 252 * k, cy + 142 * k);
  wing.lineTo(cx - 30 * k, cy + 48 * k);
  wing.closePath();
  const wingR = new Path2D();
  wingR.moveTo(cx + 30 * k, cy - 68 * k);
  wingR.lineTo(cx + 270 * k, cy + 94 * k);
  wingR.lineTo(cx + 252 * k, cy + 142 * k);
  wingR.lineTo(cx + 30 * k, cy + 48 * k);
  wingR.closePath();

  // 平尾
  const tail = new Path2D();
  tail.moveTo(cx - 18 * k, cy + 184 * k);
  tail.lineTo(cx - 112 * k, cy + 246 * k);
  tail.lineTo(cx - 100 * k, cy + 270 * k);
  tail.lineTo(cx - 18 * k, cy + 222 * k);
  tail.closePath();
  const tailR = new Path2D();
  tailR.moveTo(cx + 18 * k, cy + 184 * k);
  tailR.lineTo(cx + 112 * k, cy + 246 * k);
  tailR.lineTo(cx + 100 * k, cy + 270 * k);
  tailR.lineTo(cx + 18 * k, cy + 222 * k);
  tailR.closePath();

  c.globalAlpha *= a(0.06);
  c.fillStyle = wingFill;
  c.fill(wing); c.fill(wingR);
  c.strokeStyle = "rgba(207,230,242,0.88)";
  c.lineWidth = 2.6 * k;
  c.stroke(wing); c.stroke(wingR);
  c.fillStyle = "rgba(28,75,104,0.56)";
  c.fill(tail); c.fill(tailR);
  c.stroke(tail); c.stroke(tailR);

  // 机身
  c.globalAlpha = alpha * a(0.0);
  const fus = new Path2D();
  fus.moveTo(cx, cy - 270 * k);
  fus.quadraticCurveTo(cx + 30 * k, cy - 236 * k, cx + 32 * k, cy - 150 * k);
  fus.lineTo(cx + 34 * k, cy + 130 * k);
  fus.quadraticCurveTo(cx + 30 * k, cy + 226 * k, cx, cy + 274 * k);
  fus.quadraticCurveTo(cx - 30 * k, cy + 226 * k, cx - 34 * k, cy + 130 * k);
  fus.lineTo(cx - 32 * k, cy - 150 * k);
  fus.quadraticCurveTo(cx - 30 * k, cy - 236 * k, cx, cy - 270 * k);
  fus.closePath();
  c.fillStyle = "rgba(35,92,124,0.92)";
  c.fill(fus);
  c.strokeStyle = "rgba(207,230,242,0.92)";
  c.lineWidth = 2.8 * k;
  c.stroke(fus);
  // 驾驶舱弧线
  c.beginPath();
  c.moveTo(cx - 14 * k, cy - 212 * k);
  c.quadraticCurveTo(cx, cy - 230 * k, cx + 14 * k, cy - 212 * k);
  c.strokeStyle = "rgba(255,215,154,0.8)";
  c.lineWidth = 2.2 * k;
  c.stroke();

  // 四个双联吊舱：内/外各一对
  const pods = [
    { x: -238, lit: 0.72 }, { x: -136, lit: 0.50 },
    { x: 136, lit: 0.62 }, { x: 238, lit: 0.82 },
  ];
  pods.forEach((p, idx) => {
    const px = cx + p.x * k, py = cy + 70 * k;
    const pw = 44 * k, ph = 116 * k;
    c.save();
    c.globalAlpha = alpha * a(0.28 + idx * 0.05);
    c.fillStyle = opt.podFill || "#15415a";
    roundRect(c, px - pw / 2, py - ph / 2, pw, ph, 18 * k);
    c.fill();
    c.strokeStyle = opt.podStroke || "rgba(207,230,242,0.88)";
    c.lineWidth = 2.4 * k;
    c.stroke();
    // 两个喷口
    const glow = opt.engines ? (0.45 + 0.55 * Math.sin((opt.t || 0) * 3.6 - idx * 0.85) ** 2) : 0;
    for (const dx of [-10 * k, 10 * k]) {
      c.beginPath();
      c.arc(px + dx, py + 45 * k, 7 * k, 0, Math.PI * 2);
      c.fillStyle = opt.engines ? `rgba(255,196,112,${0.45 + 0.5 * glow})` : "rgba(143,184,204,0.55)";
      c.fill();
      if (opt.engines) {
        c.save();
        c.globalAlpha *= 0.45 * glow;
        c.fillStyle = "#ffd79a";
        c.beginPath();
        c.arc(px + dx, py + 45 * k, 13 * k, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }
    c.restore();
  });

  // 竖直尾翼
  c.globalAlpha = alpha * a(0.16);
  c.strokeStyle = "rgba(207,230,242,0.86)";
  c.lineWidth = 2.2 * k;
  c.beginPath();
  c.moveTo(cx, cy + 168 * k);
  c.lineTo(cx, cy + 270 * k);
  c.stroke();

  c.restore();
}

/* 尺寸线 */
function dimV(c, x, y1, y2, alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = "rgba(255,205,130,0.86)";
  c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke();
  for (const y of [y1, y2]) {
    c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x + 12, y); c.stroke();
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y + 16); c.lineTo(x - 8, y + 16); c.closePath();
    c.fillStyle = "rgba(255,205,130,0.86)"; c.fill();
  }
  c.restore();
}
function dimH(c, x1, x2, y, alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = "rgba(255,205,130,0.86)";
  c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
  for (const x of [x1, x2]) {
    c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y + 12); c.stroke();
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y + 8); c.lineTo(x - 14, y - 8); c.closePath();
    c.fillStyle = "rgba(255,205,130,0.86)"; c.fill();
  }
  c.restore();
}

function chipText(D, text, cx, cy, size, color = C.amberHi) {
  const w = Math.max(120, text.length * size * 0.78 + 48);
  D.rect(cx - w / 2, cy - size * 0.78, w, size * 1.42, {
    fill: "rgba(7,19,29,0.88)", stroke: "rgba(207,230,242,0.20)", strokeWidth: 1.5, radius: 8,
  });
  D.text(text, cx, cy, {
    size, weight: 600, color, family: FONT_SANS, align: "center",
  });
}

function waveFill(c, path, x0, x1, yTop, yBottom, prog, t) {
  c.save();
  c.clip(path);
  const level = yBottom - (yBottom - yTop) * prog;
  c.fillStyle = "rgba(255,179,92,0.24)";
  c.beginPath();
  c.moveTo(x0, yBottom);
  c.lineTo(x0, level + Math.sin(t * 2.4) * 6);
  for (let x = x0; x <= x1; x += 12) {
    c.lineTo(x, level + Math.sin(x * 0.025 + t * 2.2) * 7);
  }
  c.lineTo(x1, yBottom);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(255,215,154,0.72)";
  c.lineWidth = 2.2;
  c.beginPath();
  for (let x = x0; x <= x1; x += 12) {
    const y = level + Math.sin(x * 0.025 + t * 2.2) * 7;
    if (x === x0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.stroke();
  c.restore();
}

/* ============================== 场景 ============================== */

PVK.scene({
  from: 0,
  to: 1e9,
  draw(D, t) {
    const c = D.ctx;
    drawPlate(c, t);
    drawHeader(D);

    const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5);

    if (t < t1) {
      // 第一幕：真照片 + 片名
      drawPhoto(D, t);
      D.text("B-52", 88, 1290, {
        size: 210, weight: 700, color: C.ink, family: FONT_SERIF,
      });
      D.line(92, 1342, 92 + 300 * ease(t / 1.2), 1342, { color: C.amber, width: 3 });
      D.text("第 06 期", 88, 1452, {
        size: 30, color: C.soft, family: FONT_MONO, letterSpacing: 2,
      });
      // 轻微扫描线
      const sy = 430 + ((t * 190) % 604);
      c.save();
      c.globalAlpha = 0.12;
      c.fillStyle = C.amberHi;
      c.fillRect(88, sy, 904, 2);
      c.restore();
    } else if (t < t2) {
      // 第二幕：俯视轮廓 + 机长/翼展尺寸
      const cy = 900;
      const prog = ease(seg(t, t1, t1 + 0.85));
      drawPlane(c, 540, cy, 0.98, { prog, alpha: 1, engines: false });
      const dimA = ease(seg(t, t1 + 0.25, t1 + 0.7));
      dimV(c, 168, cy - 270, cy + 270, dimA);
      chipText(D, "机长 48.5 米", 168, cy + 10, 28);
      dimH(c, 540 - 270, 540 + 270, cy + 340, dimA);
      chipText(D, "翼展 56.4 米", 540, cy + 340, 28);
    } else if (t < t3) {
      // 第三幕：八台发动机，四个双联吊舱
      const cy = 900;
      drawPlane(c, 540, cy, 0.98, { prog: 1, alpha: 1, engines: true, t });
      D.text("8 台发动机", 540, 440, {
        size: 44, weight: 700, color: C.amberHi, family: FONT_SANS, align: "center",
      });
      D.text("4 个双联吊舱", 540, 1450, {
        size: 40, weight: 600, color: C.line, family: FONT_SANS, align: "center",
      });
      // 引线从文字指向吊舱
      c.save();
      c.strokeStyle = "rgba(255,205,130,0.55)";
      c.lineWidth = 2;
      c.setLineDash([5, 7]);
      c.beginPath(); c.moveTo(466, 466); c.lineTo(407, 892); c.stroke();
      c.restore();
    } else if (t < t4) {
      // 第四幕：机翼整体油箱灌油
      const cy = 900;
      const k = 0.98;
      const prog = ease(seg(t, t3 + 0.15, t3 + 1.9));
      // 先起一份只含机翼的 plane 底图
      drawPlane(c, 540, cy, k, { prog: 1, alpha: 0.55, engines: false });
      const left = new Path2D();
      left.moveTo(540 - 30 * k, cy - 68 * k);
      left.lineTo(540 - 270 * k, cy + 94 * k);
      left.lineTo(540 - 252 * k, cy + 142 * k);
      left.lineTo(540 - 30 * k, cy + 48 * k);
      left.closePath();
      const right = new Path2D();
      right.moveTo(540 + 30 * k, cy - 68 * k);
      right.lineTo(540 + 270 * k, cy + 94 * k);
      right.lineTo(540 + 252 * k, cy + 142 * k);
      right.lineTo(540 + 30 * k, cy + 48 * k);
      right.closePath();
      waveFill(c, left, 540 - 270 * k, 540 - 30 * k, cy - 68 * k, cy + 142 * k, prog, t);
      waveFill(c, right, 540 + 30 * k, 540 + 270 * k, cy - 68 * k, cy + 142 * k, prog, t);
      // 再画一遍机翼描边压住
      c.save();
      c.strokeStyle = "rgba(207,230,242,0.92)";
      c.lineWidth = 2.8;
      c.stroke(left); c.stroke(right);
      c.restore();
      D.text("机翼就是油箱", 88, 420, {
        size: 44, weight: 700, color: C.amberHi, family: FONT_SANS,
      });
      D.text("142 吨", 992, 1450, {
        size: 54, weight: 700, color: C.amberHi, family: FONT_MONO, align: "right",
      });
    } else {
      // 第五幕：1952 → 2050s 时间线
      const cy = 720;
      drawPlane(c, 540, cy, 0.62, { prog: 1, alpha: 0.55, engines: false });
      D.text("1952 → 2050s", 540, 1110, {
        size: 66, weight: 700, color: C.amberHi, family: FONT_MONO, align: "center",
      });
      const x1 = 150, x2 = 930, y = 1220;
      const sg = ease(seg(t, t4 + 0.1, t4 + 1.4));
      c.save();
      c.strokeStyle = "rgba(207,230,242,0.40)";
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
      c.strokeStyle = C.amber;
      c.lineWidth = 4;
      c.beginPath(); c.moveTo(x1, y); c.lineTo(x1 + (x2 - x1) * sg, y); c.stroke();
      c.fillStyle = C.amber;
      c.beginPath(); c.arc(x1 + (x2 - x1) * sg, y, 8, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(207,230,242,0.55)";
      for (let i = 0; i <= 8; i++) {
        const x = x1 + (x2 - x1) * i / 8;
        c.fillRect(x - 1, y + 14, 2, i % 4 === 0 ? 16 : 8);
      }
      c.restore();
      if (t < t5) {
        D.text("七十多年", 540, 1370, {
          size: 44, weight: 600, color: C.line, family: FONT_SANS, align: "center",
        });
      } else {
        D.text("还在飞", 540, 1370, {
          size: 54, weight: 700, color: C.ink, family: FONT_SANS, align: "center",
        });
      }
    }

    // 底部一条极细的进度线（不夺目）
    c.save();
    c.fillStyle = "rgba(255,205,130,0.55)";
    c.fillRect(0, H - 6, W * clamp(t / TL.total), 6);
    c.restore();
  },
});