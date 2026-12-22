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
    subsHidden: false,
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
      // `sec` is a free-form chapter label. The renderer never reads it, but
      // PVK.coverage() groups by it so a missing chapter is easy to spot.
      sec: spec.sec == null ? null : spec.sec,
      name: spec.name || null,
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

  /**
   * Turn the built-in subtitle painter off and draw your own.
   *
   * `PVK.setSubtitles([])` also works, but it reads like "there are no
   * subtitles". When a scene wants word-level karaoke, phrase-level cues from
   * a TTS alignment, or a caption box with its own layout, say so explicitly:
   * the template has already called loadTimeline() by the time scene.js runs,
   * so the two painters will otherwise both draw and ghost on top of each
   * other.
   */
  PVK.hideSubtitles = function () {
    state.subsHidden = true;
    return PVK;
  };

  PVK.loadTimeline = function (tl) {
    if (!tl) return PVK;
    state.timeline = tl;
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

  /* --------------------------------------------------- timeline lookups */

  /**
   * The line being spoken at time t, or null. Timelines from different TTS
   * backends name the index differently (`i` from pvk tts, `idx` from the
   * volc scripts), so accept both.
   */
  PVK.lineAt = function (t, tl) {
    const lines = ((tl || state.timeline) || {}).lines || [];
    for (const l of lines) if (t >= l.start && t < l.end) return l;
    return null;
  };

  /**
   * Word-level cue lookup: returns {line, word, index, u} for the word being
   * spoken at t, where u is 0→1 progress through that word. Use it to drive
   * karaoke-style highlighting or to fire a beat on a specific syllable —
   * this is the whole reason the TTS backends keep per-word alignment.
   */
  PVK.wordAt = function (t, tl) {
    const l = PVK.lineAt(t, tl);
    if (!l || !l.words) return null;
    for (let i = 0; i < l.words.length; i++) {
      const w = l.words[i];
      const s = w.t == null ? w.s : w.t;
      const d = w.d != null ? w.d : Math.max((w.e == null ? s : w.e) - s, 0.001);
      if (t >= s && t < s + d) {
        return { line: l, word: w.w != null ? w.w : w.text, index: i, u: clamp01((t - s) / d) };
      }
    }
    return null;
  };

  /**
   * Sub-phrase cue lookup for backends that group words into phrases
   * (volc `alignment` events). Returns the group covering t, or null.
   */
  PVK.groupAt = function (t, tl) {
    const lines = ((tl || state.timeline) || {}).lines || [];
    for (const l of lines) {
      for (const g of l.groups || []) {
        if (t >= g.start && t < g.end + 0.12) return { line: l, group: g };
      }
    }
    return null;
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
    // 验读器（pvk readcheck）：只记真正画到屏幕上的字框，场景不用另写清单。
    // 字幕不进日志（它的停留由 srt/timeline 说话定，另有 audit 管）；
    // 不想让人读全的字（路牌、片尾小字）传 read:false 跳过计时。
    if (state.recordTexts && !state._inSubs && o.read !== false) {
      try {
        const m = c.measureText(str);
        const w = m.width;
        let x0 = x;
        if (c.textAlign === "center") x0 = x - w / 2;
        else if (c.textAlign === "right" || c.textAlign === "end") x0 = x - w;
        const asc = m.actualBoundingBoxAscent || size * 0.8;
        const desc = m.actualBoundingBoxDescent || size * 0.2;
        state._texts.push({
          text: String(str),
          x0: Math.round(x0), y0: Math.round(y - asc),
          x1: Math.round(x0 + w), y1: Math.round(y + desc),
          a: Math.round((o.opacity == null ? 1 : o.opacity) * 100) / 100,
        });
      } catch (e) {}
    }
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
    if (state.recordTexts && !state._inSubs && o.read !== false) {
      const size = o.size || 48;
      let w = 0;
      for (const ch of String(str)) w += /[\u2E80-\u9FFF\uF900-\uFAFF]/.test(ch) ? size : size * 0.56;
      w += (o.letterSpacing || 0) * Math.max(0, String(str).length - 1);
      let x0 = x;
      if (o.align === "center") x0 = x - w / 2;
      else if (o.align === "right") x0 = x - w;
      state._texts.push({
        text: String(str),
        x0: Math.round(x0), y0: Math.round(y - size * 0.85),
        x1: Math.round(x0 + w), y1: Math.round(y + size * 0.2),
        a: Math.round((o.opacity == null ? 1 : o.opacity) * 100) / 100,
      });
    }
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
    if (state.subsHidden) return;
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
    state._inSubs = true;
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
    state._inSubs = false;
  }

  /** 验读器开关：打开后每帧画过的字框记进 state._texts，PVK.lastTexts() 取。 */
  PVK.recordTexts = function (on) {
    state.recordTexts = on !== false;
    return PVK;
  };
  PVK.lastTexts = function () {
    return state._texts || [];
  };

  PVK.frame = function (t) {
    const D = state.D;
    if (!D) throw new Error("PVK.init() first");
    state._texts = [];
    D.clear(state.bg);

    // Each layer is filtered by its own name. (An earlier version selected
    // "main" as `layer !== "over"`, which also matched "under" — every
    // background was painted twice per frame. Harmless for opaque fills,
    // but it doubles the cost of blurred/gradient backgrounds and makes
    // alpha-blended backgrounds visibly brighter than authored.)
    const pick = (name) =>
      state.scenes.filter((s) => s.layer === name && t >= s.from && t < s.to);

    const run = (list) =>
      list.sort((a, b) => a.order - b.order).forEach((s) => {
        const u = clamp01((t - s.from) / Math.max(s.to - s.from, 0.001));
        s.draw(D, t, u, t - s.from);
      });

    run(pick("under"));
    run(pick("main"));
    drawSubs(D, t);
    run(pick("over"));
    state.layers.forEach((fn) => fn(D, t));
    return PVK;
  };

  /**
   * Self-check before a long render: report timeline stretches that no scene
   * covers. A gap is not always a bug (a deliberate hold is fine), but an
   * accidental hole — a line whose scene you forgot to write — renders as a
   * blank plate and is otherwise only caught by scrubbing the finished MP4.
   *
   * Returns { gaps: [{from, to, dur, lines: [idx...]}], covered, total }.
   * Pass the timeline so holes can be attributed to the line that owns them.
   */
  PVK.coverage = function (tl, opts) {
    opts = opts || {};
    const total = (tl && tl.total) || state.total || 0;
    const eps = opts.eps == null ? 0.05 : opts.eps;
    const spans = state.scenes
      .filter((s) => s.layer !== "under")
      .map((s) => [Math.max(0, s.from), Math.min(total || s.to, s.to)])
      .filter((s) => s[1] > s[0])
      .sort((a, b) => a[0] - b[0]);

    const gaps = [];
    let cursor = 0;
    for (const [a, b] of spans) {
      if (a - cursor > eps) gaps.push([cursor, a]);
      cursor = Math.max(cursor, b);
    }
    if (total && total - cursor > eps) gaps.push([cursor, total]);

    const lines = (tl && tl.lines) || [];
    return {
      total,
      covered: total ? +(total - gaps.reduce((n, g) => n + (g[1] - g[0]), 0)).toFixed(3) : 0,
      gaps: gaps.map(([from, to]) => ({
        from: +from.toFixed(3),
        to: +to.toFixed(3),
        dur: +(to - from).toFixed(3),
        lines: lines
          .filter((l) => l.end > from && l.start < to)
          .map((l) => (l.i == null ? l.idx : l.i)),
      })),
    };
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

  /* ================================================================== fx */
  /* Higher-level visual language. Everything here is OPTIONAL and builds on
   * the six base primitives (rect/line/circle/poly/text), so old scene code
   * is pixel-for-pixel unchanged. These are the Canvas-2D approximations of
   * the "high aesthetic" patterns collected in 审美参考库/: soft glow, glass
   * cards, gradients, particle fields, spring easing, poster layout.
   *
   * Only the canvas painter has getContext effects (shadow/gradient); on SVG
   * these degrade gracefully to plain fills.
   */
  const hasCtx = (D) => !!(D && D.ctx);

  /** parse #rgb / #rrggbb / rgba(...) into [r,g,b]; returns null on failure */
  function rgb(c) {
    if (!c) return null;
    c = String(c).trim();
    if (c[0] === "#") {
      let h = c.slice(1);
      if (h.length === 3) h = h.split("").map((x) => x + x).join("");
      if (h.length !== 6) return null;
      const n = parseInt(h, 16);
      return isNaN(n) ? null : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const m = c.match(/rgba?\(([^)]+)\)/i);
    if (m) {
      const p = m[1].split(",").map((x) => parseFloat(x));
      if (p.length >= 3 && !isNaN(p[0])) return [p[0] | 0, p[1] | 0, p[2] | 0];
    }
    return null;
  }
  const rgba = (c, a) => {
    const v = rgb(c);
    return v ? `rgba(${v[0]},${v[1]},${v[2]},${a})` : c;
  };
  /** mix two colors, u in [0,1] */
  function mix(a, b, u) {
    const A = rgb(a), B = rgb(b);
    if (!A || !B) return u < 0.5 ? a : b;
    return `rgb(${Math.round(lerp(A[0], B[0], u))},${Math.round(lerp(A[1], B[1], u))},${Math.round(lerp(A[2], B[2], u))})`;
  }

  const fx = {};

  /** Curated palette tokens — one accent, neutral text, deep base. */
  fx.palette = {
    midnight: { bg: "#08090f", ink: "#EAF2FF", sub: "#8296B4", accent: "#4AA8FF", warm: "#FFB84D" },
    aurora: { bg: "#070B18", ink: "#EAF6FF", sub: "#8AA0C8", accent: "#3DDC97", warm: "#A56BFF" },
    gold: { bg: "#0A0A0D", ink: "#F7E9C8", sub: "#9C8E72", accent: "#F7E731", warm: "#FF8A3D" },
    cosmic: { bg: "#00001A", ink: "#FDEECC", sub: "#8E93C8", accent: "#FDD755", warm: "#6C7BFF" },
    crimson: { bg: "#0D080A", ink: "#FFEAF0", sub: "#B4879A", accent: "#FF5B6E", warm: "#FFB84D" },
  };

  /** linear gradient fill factory (canvas only). Pass to any `fill:` option. */
  fx.grad = function (D, x0, y0, x1, y1, stops) {
    if (!hasCtx(D)) return stops && stops.length ? stops[stops.length - 1][1] : "#fff";
    const g = D.ctx.createLinearGradient(x0, y0, x1, y1);
    (stops || []).forEach((s) => g.addColorStop(s[0], s[1]));
    return g;
  };

  /**
   * Glassmorphism card: translucent fill + hairline border + soft top sheen.
   * Canvas: real alpha + inner highlight. SVG: flat translucent fill.
   */
  fx.glass = function (D, x, y, w, h, o) {
    o = o || {};
    const r = o.radius == null ? 18 : o.radius;
    const fill = o.fill || "rgba(20,30,50,0.55)";
    const border = o.border || "rgba(160,200,255,0.22)";
    if (hasCtx(D)) {
      const c = D.ctx;
      c.save();
      c.globalAlpha = o.opacity == null ? 1 : o.opacity;
      // soft drop shadow
      c.shadowColor = o.shadow || "rgba(0,0,0,0.45)";
      c.shadowBlur = o.shadowBlur == null ? 28 : o.shadowBlur;
      c.shadowOffsetY = o.shadowY == null ? 10 : o.shadowY;
      roundRectPath(c, x, y, w, h, r);
      c.fillStyle = fill;
      c.fill();
      c.shadowColor = "transparent";
      // hairline border
      c.lineWidth = o.borderWidth || 1.5;
      c.strokeStyle = border;
      c.stroke();
      // top sheen (subtle light from above)
      const g = c.createLinearGradient(x, y, x, y + Math.min(h * 0.6, 120));
      g.addColorStop(0, "rgba(255,255,255,0.10)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      roundRectPath(c, x, y, w, h, r);
      c.fillStyle = g;
      c.fill();
      c.restore();
    } else {
      D.rect(x, y, w, h, { radius: r, fill, stroke: border, strokeWidth: 1.5, opacity: o.opacity });
    }
  };
  function roundRectPath(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  /** Text with soft outer glow. Keeps the stroke for legibility. */
  fx.glowText = function (D, str, x, y, o) {
    o = o || {};
    const col = o.color || "#fff";
    if (hasCtx(D)) {
      const c = D.ctx;
      c.save();
      if (o.glow != null && o.glow !== 0) {
        c.shadowColor = o.glowColor || col;
        c.shadowBlur = o.glow;
        // paint twice for a stronger bloom
        D.text(str, x, y, o);
        D.text(str, x, y, o);
      } else {
        D.text(str, x, y, o);
      }
      c.restore();
    } else {
      D.text(str, x, y, o);
    }
  };

  /** Glowing circle / orb (radial bloom), great for "?" bubbles and nodes. */
  fx.orb = function (D, x, y, r, color, o) {
    o = o || {};
    if (hasCtx(D)) {
      const c = D.ctx;
      c.save();
      c.globalAlpha = o.opacity == null ? 1 : o.opacity;
      const g = c.createRadialGradient(x, y, 0, x, y, r * (o.spread || 1.8));
      g.addColorStop(0, rgba(color, 0.55));
      g.addColorStop(0.5, rgba(color, 0.16));
      g.addColorStop(1, rgba(color, 0));
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r * (o.spread || 1.8), 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    D.circle(x, y, r, { fill: o.core != false ? rgba(color, 0.9) : "transparent", stroke: o.stroke || null, opacity: o.opacity });
  };

  /** Glowing polyline: draws a dim wide pass then a bright thin pass. */
  fx.glowLine = function (D, pts, color, o) {
    o = o || {};
    if (hasCtx(D)) {
      const c = D.ctx;
      c.save();
      c.lineJoin = "round";
      c.lineCap = "round";
      // bloom pass
      c.strokeStyle = rgba(color, 0.25);
      c.lineWidth = (o.width || 3) * 3.2;
      c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.stroke();
      c.restore();
    }
    D.poly(pts, { stroke: color, strokeWidth: o.width || 3, close: false, opacity: o.opacity, dash: o.dash });
  };

  /**
   * Ambient particle field — deterministic from index + time (no stored state),
   * so it is frame-stateless like every other painter. Draw behind content.
   */
  fx.particles = function (D, t, o) {
    o = o || {};
    const n = o.count || 48;
    const w = D.w, h = D.h;
    const col = o.color || "#8FC7FF";
    for (let i = 0; i < n; i++) {
      // pseudo-random but stable positions
      const sx = ((i * 9301 + 49297) % 233280) / 233280;
      const sy = ((i * 4523 + 12345) % 233280) / 233280;
      const sp = 0.2 + ((i * 7717) % 100) / 100 * 0.8;
      const drift = o.drift == null ? 18 : o.drift;
      const x = sx * w + Math.sin(t * sp * 0.5 + i) * drift;
      const y = sy * h + Math.cos(t * sp * 0.37 + i * 1.7) * drift;
      const r = (o.size || 2.4) * (0.6 + ((i * 31) % 7) / 7);
      const a = (o.opacity == null ? 0.5 : o.opacity) * (0.4 + 0.6 * Math.abs(Math.sin(t * sp + i)));
      if (hasCtx(D) && o.glow) {
        D.ctx.save();
        D.ctx.shadowColor = col;
        D.ctx.shadowBlur = 8;
        D.circle(x, y, r, { fill: rgba(col, a) });
        D.ctx.restore();
      } else {
        D.circle(x, y, r, { fill: rgba(col, a) });
      }
    }
  };

  /** Animated number bar (bar-chart-race style): value/label with a growing bar. */
  fx.bar = function (D, x, y, w, label, value, max, color, o) {
    o = o || {};
    const u = o.progress == null ? 1 : clamp01(o.progress);
    const h = o.height || 22;
    D.text(label, x, y - 8, { size: o.labelSize || 24, color: o.labelColor || C_TEXT, family: o.family });
    D.rect(x, y, w, h, { radius: h / 2, fill: "rgba(255,255,255,0.07)" });
    const bw = Math.max(h, w * clamp01(value / (max || 1)) * u);
    const fill = o.gradient
      ? fx.grad(D, x, y, x + bw, y, [[0, rgba(color, 0.55)], [1, color]])
      : color;
    D.rect(x, y, bw, h, { radius: h / 2, fill });
    if (o.showValue !== false) {
      D.text(String(value), x + w + 16, y + h - 3, { size: o.labelSize || 24, color, weight: 700 });
    }
  };
  const C_TEXT = "#EAF2FF";

  /** Poster-style title lockup: one huge keyword + a thin subtitle + rule. */
  fx.poster = function (D, cx, y, big, sub, o) {
    o = o || {};
    const col = o.color || "#fff";
    const size = o.size || 150;
    if (o.glow) fx.glowText(D, big, cx, y, {
      size, weight: o.weight || 800, color: col, align: "center", letterSpacing: o.tracking || 8,
      glow: o.glow, glowColor: o.glowColor || col, family: o.family,
    });
    else D.text(big, cx, y, { size, weight: o.weight || 800, color: col, align: "center", letterSpacing: o.tracking || 8, family: o.family });
    if (sub) {
      const sw = Math.min(o.ruleWidth || 360, visualLen(sub) * (o.subSize || 30) * 1.1);
      D.rect(cx - sw / 2, y + 34, sw * (o.ruleProgress == null ? 1 : o.ruleProgress), 3, { fill: col, radius: 2, opacity: 0.8 });
      D.text(sub, cx, y + 92, { size: o.subSize || 30, color: o.subColor || "#B9C9E0", align: "center", letterSpacing: 4, family: o.family });
    }
  };

  /** Soft vertical vignette to seat subtitles/cards on busy plates. */
  fx.scrim = function (D, x, y, w, h, opacity) {
    if (!hasCtx(D)) return;
    const c = D.ctx;
    c.save();
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "rgba(4,8,16,0)");
    g.addColorStop(1, `rgba(4,8,16,${opacity == null ? 0.75 : opacity})`);
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    c.restore();
  };

  PVK.fx = fx;
  PVK.rgba = rgba;
  PVK.mix = mix;

  /* Extra easing curves used by the fx layer (spring-like feel). */
  E.outElastic = function (u) {
    if (u === 0 || u === 1) return u;
    return Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * (2 * Math.PI) / 3) + 1;
  };
  E.outQuad = (u) => 1 - (1 - u) * (1 - u);
  E.inOutSine = (u) => -(Math.cos(Math.PI * u) - 1) / 2;

  root.PVK = PVK;
  if (typeof module !== "undefined" && module.exports) module.exports = PVK;
})(this);
