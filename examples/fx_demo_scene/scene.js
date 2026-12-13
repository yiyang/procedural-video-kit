/* PVK.fx 能力展示：玻璃拟态 / 辉光 / 渐变 / 粒子 / 海报落版 / 动态条
 * 6 秒短片，用于验证升级后的元件库能正常渲染。
 */
const P = PVK.fx.palette.cosmic;
PVK.init({ width: 1080, height: 1920, bg: P.bg, fps: 24 });

PVK.scene({ from: 0, to: 6, draw(D, t) {
  PVK.fx.particles(D, t, { color: P.accent, count: 60, size: 2.6, glow: true, opacity: 0.55 });

  // 海报大字
  const a = PVK.at(t, 0.2, 0.8, PVK.E.outBack);
  D.ctx.save(); D.ctx.globalAlpha = a;
  PVK.fx.poster(D, 540, 520, "PVK.fx", "高审美视觉语言 · 能力展示", {
    color: P.accent, size: 150, glow: 26, subSize: 30, ruleProgress: PVK.at(t, 0.6, 1.0),
  });
  D.ctx.restore();

  // 玻璃卡 + 辉光标题
  const b = PVK.at(t, 1.0, 0.9, PVK.E.outExpo);
  D.ctx.save(); D.ctx.globalAlpha = b;
  PVK.fx.glass(D, 90, 720, 900, 300, { fill: "rgba(18,26,48,0.55)", border: "rgba(253,215,85,0.35)" });
  PVK.fx.glowText(D, "玻璃拟态 · Glass", 130, 800, { size: 46, color: P.ink, glow: 18, glowColor: P.accent, weight: 700 });
  D.text("半透明底 + 发丝边框 + 顶部柔光", 130, 870, { size: 28, color: P.sub });
  D.ctx.restore();

  // 渐变条 + 辉光线
  const g = PVK.fx.grad(D, 120, 1080, 960, 1080, [[0, P.accent], [0.5, P.warm], [1, "#FF5B6E"]]);
  D.rect(120, 1080, 840 * PVK.at(t, 1.6, 1.2), 16, { radius: 8, fill: g });
  PVK.fx.glowLine(D, [[120,1180],[380,1120],[640,1230],[960,1150]], P.accent, { width: 4, progress: 1 });

  // 动态条 (bar race)
  PVK.fx.bar(D, 120, 1360, 640, "acc", 78, 100, P.accent, { progress: PVK.at(t, 2.2, 1.4), labelSize: 26 });
  PVK.fx.bar(D, 120, 1450, 640, "sub", 54, 100, P.warm, { progress: PVK.at(t, 2.6, 1.4), labelSize: 26 });

  // 辉光球
  PVK.fx.orb(D, 880, 1600, 40, P.warm, { opacity: PVK.at(t, 3.0, 0.8) });
  D.ctx.save(); D.ctx.globalAlpha = PVK.at(t, 3.0, 0.8);
  D.text("✓", 880, 1616, { size: 54, color: P.bg, align: "center", weight: 800 });
  D.ctx.restore();

  // scrim + 字幕位
  PVK.fx.scrim(D, 0, 1620, 1080, 300, 0.7);
  D.text("PVK.fx — 向后兼容的 Canvas 2D 高级视觉语言", 540, 1780, { size: 30, color: P.ink, align: "center" });
}});
