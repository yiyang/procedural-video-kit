/* 观点片 · 样片（《发布会欠的账》）
 *
 * 版式语法：
 *   暗场蓝图（深墨蓝底 + 细网格 + 冷青细线 + 无衬线标题 + 等宽数字）；
 *   琥珀色只给「欠的账」这个核心词；不用纸纹、不用渐变卡片。
 *   20 秒四段：标题 → 每一场都说 / 时间表很短 → 账本摊开 → 年底了，该对账了。
 *   底部字幕走 PVK 内置画家，右上角 LOGO 由 pvk render 自动叠。
 *
 * 出片：
 *   bash build.sh
 */

PVK.theme({
  subSize: 50,
  subColor: "#eaf2f8",
  subStroke: "rgba(7,17,26,0.95)",
  subStrokeWidth: 3,
  subBaseline: 1670,
});

const W = 1080, H = 1920;
const COL = {
  bg: "#07111a",
  ink: "#eaf2f8",
  soft: "rgba(200,225,240,0.62)",
  dim: "rgba(160,205,230,0.34)",
  faint: "rgba(140,195,225,0.14)",
  cyan: "#74d5ef",
  amber: "#ffb070",
  amberHi: "#ffd0a0",
  red: "#ff6b64",
  green: "#7fe0b0",
};
const SANS = '"Noto Sans CJK SC", "PingFang SC", sans-serif';
const MONO = '"Noto Sans Mono", "DejaVu Sans Mono", monospace';

const TL = window.TIMELINE;
const L = (i) => (TL.lines[i] ? TL.lines[i].start : 1e9);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => clamp((t - a) / (b - a));

function drawPlate(c) {
  c.save();
  c.fillStyle = COL.bg;
  c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(520, 760, 100, 520, 960, 1200);
  g.addColorStop(0, "rgba(28,84,116,0.26)");
  g.addColorStop(0.55, "rgba(9,29,43,0.12)");
  g.addColorStop(1, "rgba(2,7,12,0.55)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = "rgba(130,200,230,0.065)";
  c.lineWidth = 1;
  for (let x = 30; x < W; x += 60) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke();
  }
  for (let y = 60; y < H; y += 60) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
  }
  c.restore();
}

function brackets(c, x, y, w, h, col, alpha = 0.85) {
  c.save();
  c.strokeStyle = col;
  c.globalAlpha = alpha;
  c.lineWidth = 2.5;
  const k = 22;
  c.beginPath();
  c.moveTo(x + k, y); c.lineTo(x, y); c.lineTo(x, y + k);
  c.moveTo(x + w - k, y); c.lineTo(x + w, y); c.lineTo(x + w, y + k);
  c.moveTo(x + k, y + h); c.lineTo(x, y + h); c.lineTo(x, y + h - k);
  c.moveTo(x + w - k, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w, y + h - k);
  c.stroke();
  c.restore();
}

function header(D) {
  D.rect(88, 92, 6, 34, { fill: COL.amber, radius: 1 });
  D.text("熊猫说说 · 观点片", 110, 122, {
    size: 30, weight: 600, color: COL.amber, family: SANS, letterSpacing: 1,
  });
  D.line(88, 160, 500, 160, { color: "rgba(160,205,230,0.30)", width: 1.5 });
  D.text("2026 / EP.13 · PROMISE LEDGER", 88, 202, {
    size: 22, color: "rgba(160,205,230,0.56)", family: MONO, letterSpacing: 2, read: false,
  });
}

function tag(D, text, x, y, col, size = 24) {
  D.text(text, x, y, {
    size, weight: 600, color: col, family: MONO, letterSpacing: 1, read: false,
  });
}

/* ============================== 场景 ============================== */

PVK.scene({
  from: 0,
  to: 1e9,
  draw(D, t) {
    const c = D.ctx;
    drawPlate(c);
    header(D);

    const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4);
    const end = TL.total;

    if (t < t1) {
      // 第一幕：标题
      const a = ease(seg(t, 0.05, 0.45));
      // 背后一张斜着铺开的账本网格
      c.save();
      c.globalAlpha = 0.55 * a;
      c.strokeStyle = "rgba(116,213,239,0.45)";
      c.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        const y = 930 + i * 74;
        c.beginPath(); c.moveTo(88, y); c.lineTo(992, y); c.stroke();
      }
      c.beginPath(); c.moveTo(88, 930); c.lineTo(88, 1226); c.stroke();
      c.beginPath(); c.moveTo(992, 930); c.lineTo(992, 1226); c.stroke();
      c.restore();
      brackets(c, 70, 880, 940, 380, COL.cyan, 0.55);

      D.text("2026", 88, 396, {
        size: 52, weight: 700, color: COL.cyan, family: MONO, letterSpacing: 4,
      });
      D.text("发布会", 84, 610, {
        size: 156, weight: 900, color: COL.ink, family: SANS,
      });
      D.text("欠的账", 84, 864, {
        size: 210, weight: 900, color: COL.amber, family: SANS,
      });
      const lw = 820 * ease(seg(t, 0.1, 1.25));
      D.line(88, 910, 88 + lw, 910, { color: COL.amber, width: 5 });
      // 账本上的三行占位短线
      c.save();
      c.globalAlpha = 0.7 * ease(seg(t, 0.5, 1.4));
      c.fillStyle = "rgba(200,225,240,0.20)";
      for (let i = 0; i < 4; i++) {
        c.fillRect(120, 978 + i * 74, 360 + (i % 2) * 120, 12);
        c.fillRect(720, 978 + i * 74, 150, 12);
      }
      c.restore();
      tag(D, "PROMISE LEDGER / 2026", 88, 1320, "rgba(160,205,230,0.62)", 24);
    } else if (t < t3) {
      // 第二幕：每一场都说 → 时间表很短
      if (t < t2) {
        D.text("每一场都说", 88, 470, {
          size: 82, weight: 800, color: COL.ink, family: SANS,
        });
        D.text("新一代", 88, 650, {
          size: 58, weight: 700, color: COL.cyan, family: SANS,
        });
        D.text("来了", 300, 650, {
          size: 58, weight: 700, color: COL.amber, family: SANS,
        });
        // 三条承诺条，随节拍逐条长出来
        for (let i = 0; i < 3; i++) {
          const y = 820 + i * 180;
          const w = 760 * ease(seg(t, t1 + 0.15 + i * 0.35, t1 + 0.75 + i * 0.35));
          D.rect(88, y, 904, 120, {
            fill: "rgba(18,51,72,0.55)", stroke: "rgba(116,213,239,0.34)", strokeWidth: 1.5, radius: 10,
          });
          D.rect(112, y + 30, Math.max(8, w - 48), 16, { fill: "rgba(116,213,239,0.55)", radius: 4 });
          D.rect(112, y + 66, Math.max(8, w * 0.55 - 48), 10, { fill: "rgba(200,225,240,0.20)", radius: 4 });
          c.save();
          c.fillStyle = COL.amber;
          c.beginPath(); c.arc(920, y + 60, 12, 0, Math.PI * 2); c.fill();
          c.restore();
        }
      } else {
        D.text("时间表很短", 88, 470, {
          size: 82, weight: 800, color: COL.ink, family: SANS,
        });
        // 三张时间牌
        const items = [
          { text: "下周", note: "NEXT WEEK", col: COL.cyan, y: 680 },
          { text: "下个月", note: "NEXT MONTH", col: COL.amber, y: 930 },
          { text: "很快", note: "SOON", col: COL.red, y: 1180 },
        ];
        items.forEach((it, i) => {
          const on = ease(seg(t, t2 + 0.12 + i * 0.28, t2 + 0.5 + i * 0.28));
          D.rect(88, it.y, 904, 170, {
            fill: "rgba(14,44,62,0.62)", stroke: "rgba(116,213,239,0.30)", strokeWidth: 1.5, radius: 12,
          });
          D.rect(88, it.y, 10 + 894 * on, 170, {
            fill: "rgba(116,213,239,0.06)", radius: 12,
          });
          D.text(it.text, 126, it.y + 108, {
            size: 72, weight: 800, color: it.col, family: SANS,
          });
          c.save();
          c.globalAlpha = 0.9;
          c.strokeStyle = it.col;
          c.lineWidth = 2;
          c.beginPath(); c.moveTo(760, it.y + 85); c.lineTo(830, it.y + 85); c.stroke();
          c.beginPath(); c.moveTo(820, it.y + 73); c.lineTo(834, it.y + 85); c.lineTo(820, it.y + 97); c.stroke();
          c.restore();
          tag(D, it.note, 560, it.y + 96, "rgba(200,225,240,0.52)", 20);
        });
      }
    } else if (t < t4) {
      // 第三幕：账本摊开
      D.text("账本摊开", 88, 390, {
        size: 82, weight: 800, color: COL.ink, family: SANS,
      });
      brackets(c, 62, 460, 956, 860, COL.cyan, 0.58);
      c.save();
      c.fillStyle = "rgba(15,44,62,0.62)";
      c.fillRect(88, 486, 904, 70);
      c.restore();
      tag(D, "承诺 / 到期 / 结果", 112, 531, "rgba(160,205,230,0.68)", 22);

      const rows = [
        { date: "06.08", what: "说秋季推送", status: "分批", col: COL.amber },
        { date: "09.03", what: "说全量开放", status: "限量", col: COL.cyan },
        { date: "11.10", what: "说本周灰度", status: "又改", col: COL.red },
      ];
      rows.forEach((r, i) => {
        const y = 600 + i * 215;
        const hot = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.4);
        D.rect(88, y, 904, 170, {
          fill: "rgba(11,35,50,0.78)", stroke: "rgba(116,213,239,0.24)", strokeWidth: 1.5, radius: 10,
        });
        D.rect(88, y, 8, 170, { fill: r.col, radius: 4 });
        tag(D, r.date, 128, y + 104, "rgba(160,205,230,0.58)", 28);
        D.text(r.what, 260, y + 108, {
          size: 46, weight: 600, color: COL.ink, family: SANS,
        });
        D.rect(790, y + 50, 154, 70, {
          fill: "rgba(255,107,100,0.06)", stroke: r.col, strokeWidth: 2, radius: 8,
        });
        D.text(r.status, 867, y + 98, {
          size: 32, weight: 700, color: r.col, family: SANS, align: "center",
        });
        c.save();
        c.globalAlpha = 0.25 + 0.35 * hot;
        c.fillStyle = r.col;
        c.beginPath(); c.arc(920, y + 30, 5, 0, Math.PI * 2); c.fill();
        c.restore();
      });
      D.text("很多话还悬着", 88, 1380, {
        size: 46, weight: 600, color: COL.amberHi, family: SANS,
      });
    } else {
      // 第四幕：年底了，该对账了
      D.text("年底了，该对账了", 88, 560, {
        size: 88, weight: 900, color: COL.amber, family: SANS,
      });
      D.line(92, 606, 92 + 620 * ease(seg(t, t4 + 0.1, t4 + 1.0)), 606, {
        color: COL.cyan, width: 3,
      });
      D.text("借的是预期", 88, 768, {
        size: 54, weight: 600, color: COL.ink, family: SANS,
      });
      D.text("还的是版本", 88, 856, {
        size: 54, weight: 600, color: COL.amberHi, family: SANS,
      });

      // 红色「欠」章
      const sx = 790, sy = 1110;
      c.save();
      c.translate(sx, sy);
      c.rotate(-0.13);
      c.strokeStyle = COL.red;
      c.lineWidth = 9;
      c.beginPath(); c.arc(0, 0, 135, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 4;
      c.beginPath(); c.arc(0, 0, 116, 0, Math.PI * 2); c.stroke();
      c.restore();
      D.text("欠", sx - 4, sy + 62, {
        size: 158, weight: 900, color: COL.red, family: SANS, align: "center",
      });
      // 账本底部合计线
      c.save();
      c.globalAlpha = 0.7;
      c.strokeStyle = "rgba(116,213,239,0.45)";
      c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(88, 1320); c.lineTo(992, 1320); c.stroke();
      c.restore();
      tag(D, "DECLARED / DELAYED / CANCELLED / SHIPPED", 88, 1370, "rgba(160,205,230,0.54)", 22);
    }

    // 底部进度细线
    c.save();
    c.fillStyle = "rgba(255,176,112,0.62)";
    c.fillRect(0, H - 6, W * clamp(t / end), 6);
    c.restore();
  },
});