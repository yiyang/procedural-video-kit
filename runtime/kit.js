/**
 * PVK runtime — one frame clock, one drawing protocol, many backends.
 *
 * A renderer only has to guarantee `PVK.frame(t)` draws the whole picture for
 * time t (seconds) from scratch. Everything else — easings, stagger, subtitle
 * wrapping, safe areas — lives here, so the same scene code renders on Canvas,
 * SVG and (via a thin adapter) Three.js.
 */
(function (root) {
  const PVK = {};

  /* ---------------------------------------------------------------- math */
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const E = {
    linear: (u) => u,
    outCubic: (u) => 1 - Math.pow(1 - u, 3),
    inCubic: (u) => u * u * u,
    inOutCubic: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    outQuint: (u) => 1 - Math.pow(1 - u, 5),
    outBack: (u) => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2),
    outExpo: (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)),
  };

  /** progress of a timed segment, eased */
  function at(t, start, dur, ease) {
    if (dur <= 0) return t >= start ? 1 : 0;
    return (ease || E.outCubic)(clamp01((t - start) / dur));
  }

  /** 0→1→0 envelope, useful for a flash or a pulse */
  function pulse(t, start, dur) {
    const u = clamp01((t - start) / dur);
    return Math.sin(u * Math.PI);
  }

  /* ------------------------------------------------------------- session */
  const state = {
    width: 1080,
    height: 1920,
    fps: 24,
    bg: "#111111",
    theme: {},
    scenes: [],
    subs: [],
    layers: [],
    D: null,
  };

  PVK.state = state;
  PVK.E = E;
  PVK.at = at;
  PVK.pulse = pulse;
  PVK.lerp = lerp;
  PVK.clamp01 = clamp01;

  /** register a scene: draw(D, t, u) where u is local progress in [0,1] */
  PVK.scene = function (spec) {
    state.scenes.push({
      from: spec.from,
      to: spec.to,
      order: spec.order == null ? 0 : spec.order,
      draw: spec.draw,
      layer: spec.layer || "main", // main | under | over
    });
    return PVK;
  };

  /** draw something in screen space, on top of every scene (branding, ticks) */
  PVK.layer = function (fn) {
    state.layers.push(fn);
    return PVK;
  };

  /**
   * Subtitles from a timeline. Each entry: {t0, t1, text, speaker?}
   * Rendered with a stroke so it survives both light and dark plates.
   */
  PVK.setSubtitles = function (subs) {
    state.subs = subs || [];
    return PVK;
  };

  PVK.loadTimeline = function (tl) {
    if (!tl) return PVK;
    if (tl.lines) {
      PVK.setSubtitles(
        tl.lines.map((l) => ({
          t0: l.start,
          t1: l.end + 0.05,
          text: l.text,
          speaker: l.speaker || null,
        }))
      );
    }
    if (tl.total) state.total = tl.total;
    return PVK;
  };

  /* --------------------------------------------------------- text layout */
  const CJK = /[\u3000-\u9fff\uf900-\ufaff]/;

  /** visual width in "character units": latin ~0.55, CJK 1.0 */
  function visualLen(s) {
    let n = 0;
    for (const ch of s) n += CJK.test(ch) ? 1 : 0.55;
    return n;
  }

  /**
   * Wrap a subtitle. Breaks on punctuation first, then on width.
   * Returns at most `maxLines` rows; the last row absorbs the overflow.
   */
  function wrap(text, perLine, maxLines) {
    perLine = perLine || 14;
    maxLines = maxLines || 2;
    const parts = String(text).split(/(?<=[，。！？、；：,.!?;:—])/);
    const rows = [];
    let cur = "";
    const push = () => {
      if (cur.trim()) rows.push(cur.trim());
      cur = "";
    };
    for (const p of parts) {
      if (visualLen(cur + p) > perLine && cur) push();
      if (!cur && visualLen(p) > perLine) {
        // A single over-long clause. Break at a space between words first —
        // hard-chopping "Context Ontology Accelerator" into "Accel/erator"
        // is the kind of thing a viewer reads as a typo. Mid-word only when
        // one token alone cannot fit.
        let buf = "";
        let lastSpace = -1;
        for (const ch of p) {
          if (visualLen(buf + ch) > perLine) {
            let cut = buf.length;
            if (lastSpace > 0 && lastSpace > buf.length * 0.45) cut = lastSpace;
            rows.push(buf.slice(0, cut).trim());
            buf = buf.slice(cut).trim();
            lastSpace = -1;
          }
          buf += ch;
          if (ch === " ") lastSpace = buf.length - 1;
        }
        cur = buf;
        continue;
      }
      cur += p;
    }
    push();
    if (rows.length > maxLines) {
      const head = rows.slice(0, maxLines - 1);
      head.push(rows.slice(maxLines - 1).join(""));
      return head;
    }
    return rows;
  }

  PVK.wrap = wrap;
  PVK.visualLen = visualLen;

  /* ------------------------------------------------------------- painters */

  /** Canvas 2D painter. Stateless: callers redraw everything each frame. */
  function CanvasPainter(ctx, w, h) {
    this.ctx = ctx;
    this.w = w;
    this.h = h;
    this.name = "canvas";
  }
  CanvasPainter.prototype.clear = function (bg) {
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (bg === "transparent" || bg === "none" || bg == null) {
      this.ctx.clearRect(0, 0, this.w, this.h);
    } else {
      this.ctx.fillStyle = bg;
      this.ctx.fillRect(0, 0, this.w, this.h);
    }
    this.ctx.restore();
  };
  CanvasPainter.prototype.rect = function (x, y, w, h, o) {
    o = o || {};
    const c = this.ctx;
    c.save();
    c.globalAlpha = o.opacity == null ? 1 : o.opacity;
    if (o.radius) {
      const r = Math.min(o.radius, w / 2, h / 2);
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
      if (o.fill) {
        c.fillStyle = o.fill;
        c.fill();
      }
      if (o.stroke) {
        c.strokeStyle = o.stroke;
        c.lineWidth = o.strokeWidth || 1;
        c.stroke();
      }
    } else {
      if (o.fill) {
        c.fillStyle = o.fill;
        c.fillRect(x, y, w, h);
      }
      if (o.stroke) {
        c.strokeStyle = o.stroke;
        c.lineWidth = o.strokeWidth || 1;
        c.strokeRect(x, y, w, h);
      }
    }
    c.restore();
  };
  CanvasPainter.prototype.line = function (x1, y1, x2, y2, o) {
    o = o || {};
    const c = this.ctx;
    c.save();
    c.globalAlpha = o.opacity == null ? 1 : o.opacity;
    c.strokeStyle = o.color || "#000";
    c.lineWidth = o.width || 1;
    if (o.dash) c.setLineDash(o.dash);
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
    c.restore();
  };
  CanvasPainter.prototype.circle = function (x, y, r, o) {
    o = o || {};
    const c = this.ctx;
    c.save();
    c.globalAlpha = o.opacity == null ? 1 : o.opacity;
    c.beginPath();
    c.arc(x, y, Math.max(r, 0), 0, Math.PI * 2);
    if (o.fill) {
      c.fillStyle = o.fill;
      c.fill();
    }
    if (o.stroke) {
      c.strokeStyle = o.stroke;
      c.lineWidth = o.strokeWidth || 1;
      c.stroke();
    }
    c.restore();
  };
  CanvasPainter.prototype.poly = function (pts, o) {
    o = o || {};
    const c = this.ctx;
    c.save();
    c.globalAlpha = o.opacity == null ? 1 : o.opacity;
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    if (o.close !== false) c.closePath();
    if (o.fill) {
      c.fillStyle = o.fill;
      c.fill();
    }
    if (o.stroke) {
      c.strokeStyle = o.stroke;
      c.lineWidth = o.strokeWidth || 1;
      c.stroke();
    }
    c.restore();
  };
  CanvasPainter.prototype.text = function (str, x, y, o) {
    o = o || {};
    const c = this.ctx;
    const size = o.size || 48;
    const weight = o.weight || 400;
    const family = o.family || 'system-ui, "Noto Sans CJK SC", sans-serif';
    c.save();
    c.globalAlpha = o.opacity == null ? 1 : o.opacity;
    c.font = `${weight} ${size}px ${family}`;
    c.textAlign = o.align || "left";
    c.textBaseline = o.baseline || "alphabetic";
    if (o.letterSpacing && "letterSpacing" in c) c.letterSpacing = o.letterSpacing + "px";
    if (o.stroke) {
      c.strokeStyle = o.stroke;
      c.lineWidth = o.strokeWidth || Math.max(2, size / 22);
      c.lineJoin = "round";
      c.strokeText(str, x, y);
    }
    c.fillStyle = o.color || "#000";
    c.fillText(str, x, y);
    c.restore();
  };

  /** SVG painter: rebuilds a <g> per frame, so it stays stateless too. */
  function SvgPainter(svg) {
    this.svg = svg;
    this.w = +svg.getAttribute("width");
    this.h = +svg.getAttribute("height");
    this.group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    svg.appendChild(this.group);
    this.name = "svg";
  }
  SvgPainter.prototype._mk = function (tag, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    this.group.appendChild(el);
    return el;
  };
  SvgPainter.prototype.clear = function (bg) {
    this.svg.setAttribute("style", "background:" + bg);
    while (this.group.firstChild) this.group.removeChild(this.group.firstChild);
  };
  SvgPainter.prototype.rect = function (x, y, w, h, o) {
    o = o || {};
    this._mk("rect", {
      x, y, width: w, height: h,
      rx: o.radius || 0,
      fill: o.fill || "none",
      stroke: o.stroke || null,
      "stroke-width": o.strokeWidth || 1,
      opacity: o.opacity == null ? 1 : o.opacity,
    });
  };
  SvgPainter.prototype.line = function (x1, y1, x2, y2, o) {
    o = o || {};
    this._mk("line", {
      x1, y1, x2, y2,
      stroke: o.color || "#000",
      "stroke-width": o.width || 1,
      opacity: o.opacity == null ? 1 : o.opacity,
      "stroke-dasharray": o.dash ? o.dash.join(" ") : null,
    });
  };
  SvgPainter.prototype.circle = function (x, y, r, o) {
    o = o || {};
    this._mk("circle", {
      cx: x, cy: y, r: Math.max(r, 0),
      fill: o.fill || "none",
      stroke: o.stroke || null,
      "stroke-width": o.strokeWidth || 1,
      opacity: o.opacity == null ? 1 : o.opacity,
    });
  };
  SvgPainter.prototype.poly = function (pts, o) {
    o = o || {};
    this._mk("polyline", {
      points: pts.map((p) => p[0] + "," + p[1]).join(" "),
      fill: o.fill || "none",
      stroke: o.stroke || null,
      "stroke-width": o.strokeWidth || 1,
      opacity: o.opacity == null ? 1 : o.opacity,
    });
  };
  SvgPainter.prototype.text = function (str, x, y, o) {
    o = o || {};
    const el = this._mk("text", {
      x, y,
      "font-size": o.size || 48,
      "font-weight": o.weight || 400,
      "font-family": o.family || 'system-ui, "Noto Sans CJK SC", sans-serif',
      "text-anchor": o.align === "center" ? "middle" : o.align === "right" ? "end" : "start",
      fill: o.color || "#000",
      stroke: o.stroke || null,
      "stroke-width": o.stroke ? o.strokeWidth || Math.max(2, (o.size || 48) / 22) : null,
      "paint-order": "stroke",
      opacity: o.opacity == null ? 1 : o.opacity,
      "letter-spacing": o.letterSpacing || null,
    });
    el.textContent = str;
  };

  /* --------------------------------------------------------------- frame */

  PVK.init = function (opts) {
    opts = opts || {};
    Object.assign(state, opts);
    const canvas = document.getElementById("stage");
    const svg = document.getElementById("stage-svg");
    if (canvas) {
      canvas.width = state.width;
      canvas.height = state.height;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      state.D = new CanvasPainter(ctx, state.width, state.height);
    } else if (svg) {
      svg.setAttribute("width", state.width);
      svg.setAttribute("height", state.height);
      svg.setAttribute("viewBox", `0 0 ${state.width} ${state.height}`);
      state.D = new SvgPainter(svg);
    }
    return PVK;
  };

  /** theme tokens: one flat object, colors + type scale, no magic numbers */
  PVK.theme = function (t) {
    Object.assign(state.theme, t || {});
    return PVK;
  };

  function drawSubs(D, t) {
    const sub = state.subs.find((s) => t >= s.t0 && t < s.t1);
    if (!sub) return;
    const th = state.theme;
    const W = state.width;
    const H = state.height;
    const size = th.subSize || 58;
    const perLine = th.subPerLine || 14;
    const base = th.subBaseline || Math.round(H * 0.845);
    const rows = wrap(sub.text, perLine, 2);
    const color = th.subColor || "#F6EFE3";
    const strokeC = th.subStroke || "rgba(20,16,12,0.92)";

    // fade in / out over 90ms so cuts do not pop
    const a = Math.min(
      clamp01((t - sub.t0) / 0.09),
      clamp01((sub.t1 - t) / 0.09),
      1
    );
    rows.forEach((row, i) => {
      const y = base - (rows.length - 1 - i) * (size * 1.28);
      D.text(row, W / 2, y, {
        size,
        weight: th.subWeight || 600,
        family: th.fontBody,
        color,
        align: "center",
        stroke: strokeC,
        strokeWidth: th.subStrokeWidth || Math.max(2, size / 26),
        opacity: a,
      });
    });
    if (sub.speaker && th.showSpeaker !== false) {
      D.text(sub.speaker, W / 2, base - rows.length * (size * 1.28) + 6, {
        size: 24,
        color: th.subSpeakerColor || "#C9A227",
        align: "center",
        opacity: a,
        family: th.fontBody,
      });
    }
  }

  PVK.frame = function (t) {
    const D = state.D;
    if (!D) throw new Error("PVK.init() first");
    D.clear(state.bg);

    const under = state.scenes.filter((s) => s.layer === "under" && t >= s.from && t < s.to);
    const main = state.scenes.filter((s) => s.layer !== "over" && t >= s.from && t < s.to);
    const over = state.scenes.filter((s) => s.layer === "over" && t >= s.from && t < s.to);

    const run = (list) =>
      list.sort((a, b) => a.order - b.order).forEach((s) => {
        const u = clamp01((t - s.from) / Math.max(s.to - s.from, 0.001));
        s.draw(D, t, u, t - s.from);
      });

    run(under);
    run(main);
    drawSubs(D, t);
    run(over);
    state.layers.forEach((fn) => fn(D, t));
    return PVK;
  };

  /* ------------------------------------------------------------- helpers */

  /** left-to-right typing reveal of a string */
  PVK.typed = function (str, t, start, dur) {
    const n = Math.round(clamp01((t - start) / dur) * Array.from(str).length);
    return Array.from(str).slice(0, n).join("");
  };

  /** count-up number with thousands separators */
  PVK.counter = function (to, t, start, dur, from) {
    const u = E.outCubic(clamp01((t - start) / dur));
    const v = lerp(from == null ? 0 : from, to, u);
    return v.toLocaleString("en-US", { maximumFractionDigits: to % 1 ? 1 : 0 });
  };

  /** a gently breathing baseline so nothing ever sits perfectly still */
  PVK.breath = function (t, amp) {
    return Math.sin(t * 0.6) * (amp || 4);
  };

  root.PVK = PVK;
  if (typeof module !== "undefined" && module.exports) module.exports = PVK;
})(this);
