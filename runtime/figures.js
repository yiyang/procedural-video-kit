/**
 * PVK figures — the three picture grammars that voice-over scripts keep
 * needing. Everything draws through the painter protocol, so the same call
 * produces Canvas pixels or SVG vectors.
 *
 *   FIG.chart.*   money and numbers: bars, trend lines, KPI readouts
 *   FIG.geo.*     place and movement: projection, graticule, routes, marks
 *   FIG.diagram.* knowledge structure: flows, layers, horizontal timelines
 *
 * No GeoJSON borders ship with this repo on purpose: boundary data has
 * licensing and accuracy requirements of its own. Bring your own.
 */
(function (root) {
  const FIG = {};
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  /* ============================================================== chart */

  /**
   * Horizontal comparison bars.
   * items: [{label, value, color?, note?}] — values are already in display
   * units; the bar is normalised against the largest one.
   */
  FIG.bars = function (D, box, items, o) {
    o = o || {};
    const th = o.theme || (root.PVK && root.PVK.state.theme) || {};
    const gap = o.gap || 26;
    const rowH = (box.h - gap * (items.length - 1)) / items.length;
    const labelW = o.labelW || Math.round(box.w * 0.3);
    const max = Math.max(...items.map((i) => Math.abs(i.value)), 0.0001);
    const valueW = o.valueW == null ? 82 : o.valueW;
    const trackW = box.w - labelW - valueW;
    const prog = o.prog == null ? 1 : o.prog;

    items.forEach((it, i) => {
      const y = box.y + i * (rowH + gap);
      const local = clamp01((prog * items.length - i) / 1);
      if (local <= 0) return;
      D.text(it.label, box.x, y + rowH / 2 + (o.labelSize || 26) / 3, {
        size: o.labelSize || 26,
        color: th.ink || "#1b1b1b",
        family: th.fontBody,
        opacity: clamp01(local * 1.6),
      });
      const bx = box.x + labelW;
      D.rect(bx, y + rowH * 0.18, trackW, rowH * 0.64, {
        fill: th.track || "rgba(0,0,0,0.06)",
        opacity: clamp01(local * 1.4),
      });
      const w = (Math.abs(it.value) / max) * trackW * local;
      D.rect(bx, y + rowH * 0.18, w, rowH * 0.64, {
        fill: it.color || th.accent || "#8C2F22",
        opacity: clamp01(local * 1.4),
      });
      if (o.showValue !== false) {
        D.text(o.fmt ? o.fmt(it.value) : String(it.value), box.x + box.w, y + rowH / 2 + (o.valueSize || 30) / 3, {
          size: o.valueSize || 30,
          weight: 600,
          color: th.ink || "#1b1b1b",
          align: "right",
          family: th.fontNum || th.fontBody,
          opacity: clamp01(local * 1.4),
        });
      }
    });
  };

  /**
   * Trend line. `series` is [{values:[…], color?, name?}]; the path is drawn
   * progressively (prog 0→1 walks left to right) so it reads as growth rather
   * than as a static chart appearing.
   */
  FIG.line = function (D, box, series, o) {
    o = o || {};
    const th = o.theme || (root.PVK && root.PVK.state.theme) || {};
    const grid = o.grid == null ? 4 : o.grid;
    const prog = o.prog == null ? 1 : o.prog;
    const pad = { l: o.padLeft || 64, r: 18, t: 18, b: o.padBottom || 40 };
    const pw = box.w - pad.l - pad.r;
    const ph = box.h - pad.t - pad.b;

    const all = series.flatMap((s) => s.values);
    const yMin = o.yMin == null ? Math.min(0, ...all) : o.yMin;
    const yMax = o.yMax == null ? Math.max(...all) : o.yMax;
    const xOf = (i, n) => box.x + pad.l + (n <= 1 ? pw / 2 : (i / (n - 1)) * pw);
    const yOf = (v) => box.y + pad.t + ph - ((v - yMin) / (yMax - yMin || 1)) * ph;

    // graticule
    for (let g = 0; g <= grid; g++) {
      const gy = box.y + pad.t + (g / grid) * ph;
      D.line(box.x + pad.l, gy, box.x + box.w - pad.r, gy, {
        color: th.hair || "rgba(0,0,0,0.12)",
        width: 1,
        opacity: o.gridOpacity == null ? 0.8 : o.gridOpacity,
      });
      if (o.yLabels !== false) {
        const v = yMax - (g / grid) * (yMax - yMin);
        D.text(o.fmtY ? o.fmtY(v) : String(Math.round(v)), box.x + pad.l - 14, gy + 8, {
          size: o.axisSize || 22, color: th.muted || "#8a7d6a", align: "right", family: th.fontNum || th.fontBody,
        });
      }
    }

    series.forEach((s) => {
      const n = s.values.length;
      const upto = prog * (n - 1);
      const pts = [];
      for (let i = 0; i < n; i++) {
        if (i > upto) break;
        if (i === Math.floor(upto) && upto % 1 > 0 && i + 1 < n) {
          const f = upto % 1;
          pts.push([xOf(i, n) + (xOf(i + 1, n) - xOf(i, n)) * f,
                    yOf(s.values[i]) + (yOf(s.values[i + 1]) - yOf(s.values[i])) * f]);
        } else {
          pts.push([xOf(i, n), yOf(s.values[i])]);
        }
      }
      if (pts.length > 1) {
        D.poly(pts, { stroke: s.color || th.accent || "#8C2F22", strokeWidth: o.width || 4, close: false });
      }
      const head = pts[pts.length - 1];
      if (head && o.dot !== false) {
        D.circle(head[0], head[1], o.dotR || 7, { fill: s.color || th.accent || "#8C2F22" });
      }
      if (s.name) {
        const ly = box.y + pad.t + 10 + series.indexOf(s) * 30;
        D.text(s.name, box.x + pad.l + 6, ly, {
          size: 22, color: s.color || th.ink, family: th.fontBody, opacity: 0.9,
        });
      }
    });

    if (o.xLabels) {
      o.xLabels.forEach((lab, i) => {
        D.text(lab, xOf(i, o.xLabels.length), box.y + box.h - 10, {
          size: o.axisSize || 20, color: th.muted || "#8a7d6a", align: "center", family: th.fontNum || th.fontBody,
        });
      });
    }
  };

  /** Big number that counts up. */
  FIG.kpi = function (D, x, y, o) {
    o = o || {};
    const th = o.theme || (root.PVK && root.PVK.state.theme) || {};
    const v = PVK.counter(o.value, o.t, o.start || 0, o.dur || 1.2, o.from);
    D.text((o.prefix || "") + v + (o.suffix || ""), x, y, {
      size: o.size || 96, weight: 700, color: o.color || th.accent || "#8C2F22",
      align: o.align || "left", family: th.fontNum || th.fontTitle,
    });
    if (o.label) {
      D.text(o.label, x, y + (o.labelGap || 46), {
        size: o.labelSize || 26, color: th.muted || "#8a7d6a",
        align: o.align || "left", family: th.fontBody,
      });
    }
  };

  /* ================================================================ geo */

  /**
   * Equirectangular projection inside a box, from lon/lat bounds.
   * Deliberately simple: for a 6-minute explainer nobody needs Web Mercator,
   * and a straight lat/lon grid keeps the math inspectable.
   */
  FIG.proj = function (box, bounds) {
    const [w, e, s, n] = bounds; // west, east, south, north
    const kx = box.w / (e - w);
    const ky = box.h / (n - s);
    const k = Math.min(kx, ky);
    const ox = box.x + (box.w - (e - w) * k) / 2;
    const oy = box.y + (box.h - (n - s) * k) / 2;
    return (lon, lat) => [ox + (lon - w) * k, oy + (n - lat) * k];
  };

  /** Graticule: the only "base map" this kit draws by default. */
  FIG.graticule = function (D, box, bounds, o) {
    o = o || {};
    const th = o.theme || (root.PVK && root.PVK.state.theme) || {};
    const P = FIG.proj(box, bounds);
    const step = o.step || 10;
    const [w, e, s, n] = bounds;
    for (let lon = Math.ceil(w / step) * step; lon <= e; lon += step) {
      const a = P(lon, s), b = P(lon, n);
      D.line(a[0], a[1], b[0], b[1], { color: o.color || th.hair, width: 1, opacity: o.opacity || 0.45 });
    }
    for (let lat = Math.ceil(s / step) * step; lat <= n; lat += step) {
      const a = P(w, lat), b = P(e, lat);
      D.line(a[0], a[1], b[0], b[1], { color: o.color || th.hair, width: 1, opacity: o.opacity || 0.45 });
    }
  };

  /**
   * A route drawn point by point, head advancing with prog.
   * points: [[lon, lat], …] — already ordered the way the story moves.
   */
  FIG.route = function (D, box, bounds, points, o) {
    o = o || {};
    const th = o.theme || (root.PVK && root.PVK.state.theme) || {};
    const P = FIG.proj(box, bounds);
    const xy = points.map((p) => P(p[0], p[1]));
    const total = xy.length - 1;
    const prog = clamp01(o.prog == null ? 1 : o.prog);
    const upto = prog * total;
    const pts = [];
    for (let i = 0; i <= Math.floor(upto) && i < xy.length; i++) pts.push(xy[i]);
    if (upto % 1 > 0 && Math.floor(upto) + 1 < xy.length) {
      const f = upto % 1;
      const a = xy[Math.floor(upto)], b = xy[Math.floor(upto) + 1];
      pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }
    if (pts.length > 1) {
      D.poly(pts, { stroke: o.color || th.accent || "#8C2F22", strokeWidth: o.width || 5, close: false });
    }
    const head = pts[pts.length - 1];
    if (head && o.arrow !== false) {
      D.circle(head[0], head[1], o.headR || 9, { fill: o.color || th.accent || "#8C2F22" });
      D.circle(head[0], head[1], (o.headR || 9) * 2.1, {
        stroke: o.color || th.accent, strokeWidth: 2, opacity: 0.28,
      });
    }
    if (o.marks !== false) {
      xy.forEach((p, i) => {
        const on = i / total <= prog + 0.02;
        if (!on) return;
        D.circle(p[0], p[1], o.markR || 5, {
          fill: o.markColor || th.ink || "#1b1b1b", opacity: 0.85,
        });
      });
    }
    return xy;
  };

  /** A place label with a leader line, appearing when `show` flips true. */
  FIG.place = function (D, x, y, o) {
    o = o || {};
    const th = o.theme || (root.PVK && root.PVK.state.theme) || {};
    const a = o.prog == null ? 1 : clamp01(o.prog);
    if (a <= 0) return;
    D.circle(x, y, o.dotR || 6, { fill: o.color || th.accent, opacity: a });
    const dx = o.dx == null ? 14 : o.dx;
    const dy = o.dy == null ? -18 : o.dy;
    if (o.leader !== false) {
      D.line(x, y, x + dx, y + dy, { color: o.color || th.accent, width: 1.5, opacity: a * 0.8 });
    }
    D.text(o.text, x + dx + (dx > 0 ? 8 : -8), y + dy + 8, {
      size: o.size || 26, color: o.textColor || th.ink, align: dx > 0 ? "left" : "right",
      family: th.fontBody, opacity: a,
    });
  };

  /* ============================================================ diagram */

  /**
   * Horizontal flow: node → node → node, lighting up in sequence.
   * nodes: [{title, sub?}] — arrows and captions come from the theme.
   */
  FIG.flow = function (D, box, nodes, o) {
    o = o || {};
    const th = o.theme || (root.PVK && root.PVK.state.theme) || {};
    const prog = o.prog == null ? 1 : o.prog;
    const n = nodes.length;
    const gap = o.gap || 54;
    const w = (box.w - gap * (n - 1)) / n;
    nodes.forEach((nd, i) => {
      const local = clamp01(prog * (n + 0.5) - i);
      if (local <= 0) return;
      const x = box.x + i * (w + gap);
      D.rect(x, box.y, w, box.h, {
        fill: o.fill || th.card || "rgba(0,0,0,0.04)",
        radius: o.radius || 10,
        opacity: local,
        stroke: o.stroke || th.hair,
        strokeWidth: 1,
      });
      D.text(nd.title, x + w / 2, box.y + box.h * 0.42, {
        size: o.titleSize || 28, weight: 600, align: "center",
        color: o.titleColor || th.ink, family: th.fontTitle || th.fontBody, opacity: local,
      });
      if (nd.sub) {
        D.text(nd.sub, x + w / 2, box.y + box.h * 0.62, {
          size: o.subSize || 20, align: "center", color: th.muted, family: th.fontBody, opacity: local * 0.9,
        });
      }
      if (i < n - 1) {
        const ax = x + w + gap * 0.18;
        const alen = gap * 0.64 * clamp01(prog * (n + 0.5) - i - 0.25);
        if (alen > 0) {
          D.line(ax, box.y + box.h / 2, ax + alen, box.y + box.h / 2, {
            color: o.arrowColor || th.accent, width: 2, opacity: 0.9,
          });
        }
      }
    });
  };

  /** Horizontal timeline: a hairline, dated ticks, labels above/below. */
  FIG.timeline = function (D, box, items, o) {
    o = o || {};
    const th = o.theme || (root.PVK && root.PVK.state.theme) || {};
    const prog = o.prog == null ? 1 : o.prog;
    const y = box.y + box.h / 2;
    const x0 = box.x;
    const span = box.w - (o.padRight || 0);

    D.line(x0, y, x0 + span * clamp01(prog), y, {
      color: o.axisColor || th.hair, width: o.width || 2,
    });

    items.forEach((it, i) => {
      const f = items.length === 1 ? 0.5 : i / (items.length - 1);
      const a = clamp01(prog * items.length - i);
      if (a <= 0) return;
      const x = x0 + span * f;
      D.circle(x, y, o.tickR || 6, { fill: o.tickColor || th.accent, opacity: a });
      const up = i % 2 === 0;
      const ly = up ? y - 26 : y + 44;
      D.text(it.label, x, ly, {
        size: o.size || 24, align: "center", color: th.ink, family: th.fontBody, opacity: a,
      });
      if (it.note) {
        D.text(it.note, x, up ? ly - 30 : ly + 30, {
          size: (o.size || 24) * 0.78, align: "center", color: th.muted,
          family: th.fontBody, opacity: a * 0.85,
        });
      }
    });
  };

  /** Stacked layers — for "underneath all of this sits one rule" beats. */
  FIG.layers = function (D, box, items, o) {
    o = o || {};
    const th = o.theme || (root.PVK && root.PVK.state.theme) || {};
    const prog = o.prog == null ? 1 : o.prog;
    const h = (box.h - (o.gap || 16) * (items.length - 1)) / items.length;
    const skew = o.skew || 26;
    items.forEach((it, i) => {
      const local = clamp01(prog * items.length - i);
      if (local <= 0) return;
      const y = box.y + i * (h + (o.gap || 16));
      const inset = i * skew;
      D.poly(
        [[box.x + inset, y], [box.x + box.w - (items.length - 1 - i) * skew, y],
         [box.x + box.w - (items.length - i) * skew, y + h], [box.x, y + h]],
        { fill: it.color || [th.card, th.card2, th.card3][i % 3] || "rgba(0,0,0,0.05)", opacity: local }
      );
      D.text(it.title, box.x + inset + 24, y + h * 0.56, {
        size: o.size || 26, color: it.textColor || th.ink, family: th.fontTitle || th.fontBody, opacity: local,
      });
      if (it.note) {
        D.text(it.note, box.x + box.w - (items.length - i) * skew - 20, y + h * 0.56, {
          size: (o.size || 26) * 0.78, align: "right", color: th.muted, family: th.fontBody, opacity: local * 0.9,
        });
      }
    });
  };

  root.FIG = FIG;
  if (typeof module !== "undefined" && module.exports) module.exports = FIG;
})(this);
