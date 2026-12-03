/* Example 01 · pricing as a cost-structure diagram
 * 12 spoken lines, five shots, paper-plate layout.
 * Everything is recomputed from t: no frame depends on the frame before it.
 */

const TH = {
  ink: "#1A1611",
  accent: "#8C2F22",
  muted: "#8A7D6A",
  hair: "rgba(26,22,17,0.15)",
  track: "rgba(26,22,17,0.05)",
  card: "rgba(26,22,17,0.035)",
  fontTitle: '"Noto Serif CJK SC", "Songti SC", serif',
  fontBody: '"Noto Sans CJK SC", "PingFang SC", sans-serif',
  fontNum: '"Noto Sans CJK SC", sans-serif',
  // subtitles sit on paper: dark ink with a paper-coloured halo
  subSize: 54,
  subColor: "#1A1611",
  subStroke: "rgba(244,238,226,0.9)",
  subStrokeWidth: 3,
  subWeight: 600,
  subBaseline: 1630,
};

PVK.theme(TH);

const L = (i) => (window.TIMELINE.lines[i] || { start: 1e9 }).start;
const END = window.TIMELINE.total || 42;
const W = 1080;

function header(D, kicker, page) {
  D.text(kicker, 92, 178, {
    size: 24, color: TH.muted, letterSpacing: 3, family: TH.fontBody,
  });
  D.text(page, W - 92, 178, {
    size: 24, color: TH.muted, align: "right", family: TH.fontBody,
  });
  D.line(92, 208, 560, 208, { color: TH.hair, width: 1 });
}

/* ---------------------------------------------------------------- shot 1 */
PVK.scene({
  from: 0,
  to: L(2) - 0.2,
  draw(D, t, u) {
    header(D, "定价 · 成本结构", "01");
    D.text("三档价格", 92, 880, {
      size: 124, weight: 700, color: TH.ink, family: TH.fontTitle,
    });
    D.text("其实是一张成本结构图", 92, 1004, {
      size: 58, color: TH.accent, family: TH.fontTitle,
    });
    // a thin measure line that grows once, then holds
    const w = 360 * PVK.at(t, 1.2, 1.4);
    D.line(92, 1100, 92 + w, 1100, { color: TH.accent, width: 3 });
    D.text("三档 · 同一套机制", 92, 1152, {
      size: 28, color: TH.muted, family: TH.fontBody,
    });
  },
});

/* ---------------------------------------------------------------- shot 2 */
PVK.scene({
  from: L(2) - 0.2,
  to: L(6) - 0.2,
  draw(D, t, u, lt) {
    header(D, "定价 · 成本结构", "02");
    D.text("三档的价差，远大于成本差", 92, 330, {
      size: 54, weight: 600, color: TH.ink, family: TH.fontTitle,
    });
    FIG.bars(
      D,
      { x: 92, y: 620, w: 896, h: 420 },
      [
        { label: "基础档", value: 1 },
        { label: "标准档", value: 5 },
        { label: "旗舰档", value: 12 },
      ],
      {
        prog: PVK.at(lt, 0.3, 1.8, PVK.E.outCubic),
        fmt: (v) => v + "×",
        labelSize: 30, valueSize: 34, gap: 44, valueW: 96,
      }
    );
    D.text("同样一个功能，价格可以差十二倍。", 92, 1200, {
      size: 30, color: TH.muted, family: TH.fontBody,
      opacity: PVK.at(lt, 2.6, 0.8),
    });
  },
});

/* ---------------------------------------------------------------- shot 3 */
PVK.scene({
  from: L(6) - 0.2,
  to: L(8) - 0.2,
  draw(D, t, u, lt) {
    header(D, "定价 · 成本结构", "03");
    D.text("用量越大，两条成本线分得越开", 92, 330, {
      size: 54, weight: 600, color: TH.ink, family: TH.fontTitle,
    });
    FIG.line(
      D,
      { x: 92, y: 560, w: 896, h: 560 },
      [
        { name: "你的时间成本", values: [4, 6, 9, 13, 18, 24], color: TH.accent },
        { name: "平台的服务成本", values: [2, 2.4, 3.1, 3.9, 5.0, 6.2], color: "rgba(26,22,17,0.45)" },
      ],
      {
        prog: PVK.at(lt, 0.4, 2.4, PVK.E.inOutCubic),
        xLabels: ["1 人", "10 人", "100 人", "1 千", "1 万", "10 万"],
        padLeft: 80,
      }
    );
    D.text("差距 4 倍，价格只差 12 倍——中间那份差，卖的是确定性。", 92, 1210, {
      size: 28, color: TH.muted, family: TH.fontBody,
      opacity: PVK.at(lt, 3.0, 0.9),
    });
  },
});

/* ---------------------------------------------------------------- shot 4 */
PVK.scene({
  from: L(8) - 0.2,
  to: L(10) - 0.2,
  draw(D, t, u, lt) {
    header(D, "定价 · 成本结构", "04");
    D.text("三档真正分开的，是这一层", 92, 330, {
      size: 54, weight: 600, color: TH.ink, family: TH.fontTitle,
    });
    FIG.layers(
      D,
      { x: 92, y: 620, w: 780, h: 460 },
      [
        { title: "价格", note: "标在明面上", color: "rgba(140,47,34,0.10)" },
        { title: "服务", note: "写在条款里", color: "rgba(140,47,34,0.18)" },
        { title: "风险由谁承担", note: "从来没人写", color: "rgba(140,47,34,0.30)", textColor: "#F4EEE2" },
      ],
      { prog: PVK.at(lt, 0.2, 1.8), size: 32, gap: 18, skew: 34 }
    );
  },
});

/* ---------------------------------------------------------------- shot 5 */
PVK.scene({
  from: L(10) - 0.2,
  to: END,
  draw(D, t, u, lt) {
    header(D, "定价 · 成本结构", "05");
    D.text("定价从来不是算成本", 92, 760, {
      size: 52, color: TH.muted, family: TH.fontTitle,
      opacity: PVK.at(lt, 0.2, 0.7),
    });
    D.text("是决定，谁替你扛风险", 92, 880, {
      size: 96, weight: 700, color: TH.accent, family: TH.fontTitle,
      opacity: PVK.at(lt, 0.5, 1.0),
    });
    D.line(92, 950, 92 + 300 * PVK.at(lt, 1.2, 1.2), 950, { color: TH.accent, width: 3 });
    D.text("THE PRICE IS A RISK ALLOCATION", 92, 1280, {
      size: 22, color: TH.muted, letterSpacing: 4, family: TH.fontBody,
      opacity: PVK.at(lt, 1.4, 0.8),
    });
  },
});
