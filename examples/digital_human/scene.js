/* 2D 数字人 v6 · 单跳直接交叉淡入 + 0.04s 提前量；微笑半开独立 cue；程序化眨眼；三态眨眼；句首轻挑眉 */
PVK.theme({
  subSize: 50, subColor: "#FFFDF8", subStroke: "rgba(28,22,16,0.92)", subStrokeWidth: 3,
  subBaseline: 1650, subWeight: 600,
});

const W = 1080, H = 1920;
const SRC = { w: 1248, h: 1664 };
const FPS = 24;
const FRAMES = [[["closed", 1.0]], [["closed", 1.0]], [["closed", 0.9996]], [["closed", 0.9392], ["smile", 0.0608]], [["closed", 0.7978], ["smile", 0.2022]], [["closed", 0.6076], ["smile", 0.3924]], [["closed", 0.4006], ["smile", 0.5994]], [["closed", 0.209], ["smile", 0.791]], [["closed", 0.0651], ["smile", 0.9349]], [["smile", 0.9992]], [["smile", 1.0]], [["smile", 1.0]], [["smile", 1.0]], [["smile", 0.9997]], [["smile", 0.8197], ["smile_open", 0.1803]], [["smile", 0.4532], ["smile_open", 0.5468]], [["mid", 0.0051], ["smile", 0.4509], ["smile_open", 0.544]], [["mid", 0.2186], ["smile", 0.3541], ["smile_open", 0.4273]], [["mid", 0.5933], ["smile", 0.1843], ["smile_open", 0.2224]], [["mid", 0.917], ["smile", 0.0376], ["smile_open", 0.0454]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["closed", 0.0143], ["mid", 0.9857]], [["closed", 0.2565], ["mid", 0.7435]], [["closed", 0.636], ["mid", 0.364]], [["closed", 0.9408], ["mid", 0.0592]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 0.9424], ["round", 0.0576]], [["closed", 0.639], ["round", 0.361]], [["closed", 0.2593], ["round", 0.7407]], [["closed", 0.2555], ["micro", 0.0143], ["round", 0.7301]], [["closed", 0.1928], ["micro", 0.2565], ["round", 0.5508]], [["closed", 0.0944], ["micro", 0.636], ["round", 0.2697]], [["closed", 0.0153], ["micro", 0.9408], ["round", 0.0438]], [["closed", 0.0129], ["micro", 0.7938], ["round", 0.1932]], [["closed", 0.0074], ["micro", 0.4557], ["round", 0.5369]], [["closed", 0.002], ["micro", 0.1256], ["round", 0.8724]], [["round", 1.0]], [["closed", 0.0416], ["round", 0.9584]], [["closed", 0.3282], ["round", 0.6718]], [["closed", 0.3015], ["mid", 0.0812], ["round", 0.6173]], [["closed", 0.1957], ["mid", 0.4037], ["round", 0.4006]], [["closed", 0.0726], ["mid", 0.7787], ["round", 0.1487]], [["closed", 0.0671], ["mid", 0.7197], ["round", 0.2132]], [["closed", 0.044], ["mid", 0.4716], ["round", 0.4845]], [["closed", 0.0166], ["mid", 0.1785], ["round", 0.8048]], [["mid", 0.0056], ["round", 0.9938]], [["round", 1.0]], [["round", 1.0]], [["round", 1.0]], [["round", 1.0]], [["half", 0.0576], ["round", 0.9424]], [["half", 0.361], ["round", 0.639]], [["half", 0.7407], ["round", 0.2593]], [["half", 0.6435], ["round", 0.2252], ["round_small", 0.1313]], [["half", 0.3843], ["round", 0.1345], ["round_small", 0.4813]], [["half", 0.1175], ["round", 0.0411], ["round_small", 0.8414]], [["round_small", 1.0]], [["micro", 0.1563], ["round_small", 0.8437]], [["micro", 0.5156], ["round_small", 0.4844]], [["micro", 0.8665], ["round_small", 0.1335]], [["micro", 1.0]], [["micro", 0.898], ["round_small", 0.102]], [["micro", 0.5624], ["round_small", 0.4376]], [["micro", 0.1928], ["round_small", 0.8072]], [["round_small", 0.9987]], [["round_small", 1.0]], [["round_small", 1.0]], [["closed", 0.0689], ["round_small", 0.9311]], [["closed", 0.3822], ["round_small", 0.6178]], [["closed", 0.3625], ["round", 0.0515], ["round_small", 0.5859]], [["closed", 0.2488], ["round", 0.349], ["round_small", 0.4022]], [["closed", 0.1034], ["round", 0.7296], ["round_small", 0.1671]], [["closed", 0.0072], ["round", 0.9813], ["round_small", 0.0116]], [["closed", 0.0485], ["round", 0.9404], ["round_small", 0.0111]], [["closed", 0.333], ["round", 0.6592], ["round_small", 0.0078]], [["closed", 0.7118], ["round", 0.2849], ["round_small", 0.0034]], [["closed", 0.7113], ["round", 0.2847], ["round_small", 0.0034]], [["closed", 0.6661], ["round", 0.2666], ["round_small", 0.0031], ["smile", 0.0642]], [["closed", 0.564], ["round", 0.2257], ["round_small", 0.0027], ["smile", 0.2077]], [["closed", 0.4278], ["round", 0.1712], ["round_small", 0.002], ["smile", 0.399]], [["closed", 0.2805], ["round", 0.1123], ["smile", 0.6059]], [["closed", 0.1449], ["round", 0.058], ["smile", 0.7965]], [["closed", 0.0438], ["round", 0.0175], ["smile", 0.9384]], [["smile", 0.9996]], [["smile", 0.9481], ["smile_open", 0.0515]], [["smile", 0.6507], ["smile_open", 0.349]], [["smile", 0.2703], ["smile_open", 0.7296]], [["round", 0.0759], ["smile", 0.2498], ["smile_open", 0.6742]], [["round", 0.3945], ["smile", 0.1637], ["smile_open", 0.4418]], [["round", 0.7708], ["smile", 0.062], ["smile_open", 0.1673]], [["round", 0.9928], ["smile_open", 0.0053]], [["round", 1.0]], [["round", 0.988], ["flat", 0.012]], [["round", 0.7518], ["flat", 0.2482]], [["round", 0.3731], ["flat", 0.6269]], [["round", 0.064], ["flat", 0.936]], [["flat", 1.0]], [["mid", 0.0178], ["flat", 0.9822]], [["mid", 0.2676], ["flat", 0.7324]], [["mid", 0.648], ["flat", 0.352]], [["mid", 0.947], ["flat", 0.053]], [["mid", 1.0]], [["mid", 0.9753], ["flat", 0.0247]], [["mid", 0.7125], ["flat", 0.2875]], [["mid", 0.3311], ["flat", 0.6689]], [["mid", 0.043], ["flat", 0.957]], [["flat", 1.0]], [["flat", 1.0]], [["flat", 1.0]], [["flat", 1.0]], [["closed", 0.1313], ["flat", 0.8687]], [["closed", 0.4813], ["flat", 0.5187]], [["closed", 0.8414], ["flat", 0.1586]], [["closed", 1.0]], [["closed", 0.9995]], [["closed", 0.8172], ["round", 0.1828]], [["closed", 0.4501], ["round", 0.5499]], [["closed", 0.4637], ["round", 0.5363]], [["closed", 0.6082], ["round", 0.3918]], [["closed", 0.5731], ["half", 0.0576], ["round", 0.3693]], [["closed", 0.3886], ["half", 0.361], ["round", 0.2504]], [["closed", 0.374], ["half", 0.3474], ["round", 0.241], ["flat", 0.0377]], [["closed", 0.2645], ["half", 0.2457], ["round", 0.1704], ["flat", 0.3193]], [["closed", 0.1162], ["half", 0.1079], ["round", 0.0749], ["flat", 0.7011]], [["closed", 0.2063], ["half", 0.0969], ["round", 0.0672], ["flat", 0.6295]], [["closed", 0.503], ["half", 0.0607], ["round", 0.0421], ["flat", 0.3942]], [["closed", 0.4244], ["half", 0.0512], ["mid", 0.1563], ["round", 0.0355], ["flat", 0.3326]], [["closed", 0.2436], ["half", 0.0294], ["mid", 0.5156], ["round", 0.0204], ["flat", 0.191]], [["closed", 0.2296], ["half", 0.0277], ["mid", 0.4859], ["round", 0.0192], ["flat", 0.2376]], [["closed", 0.1557], ["half", 0.0188], ["mid", 0.3295], ["round", 0.013], ["flat", 0.483]], [["closed", 0.0632], ["half", 0.0076], ["mid", 0.1337], ["round", 0.0053], ["flat", 0.7902]], [["closed", 0.0549], ["half", 0.0066], ["mid", 0.2474], ["round", 0.0046], ["flat", 0.6865]], [["closed", 0.0328], ["half", 0.004], ["mid", 0.5506], ["round", 0.0027], ["flat", 0.4099]], [["closed", 0.01], ["mid", 0.8626], ["flat", 0.1253]], [["mid", 1.0]], [["mid", 1.0]], [["micro", 0.0377], ["mid", 0.9623]], [["micro", 0.3193], ["mid", 0.6807]], [["micro", 0.7011], ["mid", 0.2989]], [["micro", 0.9709], ["mid", 0.0291]], [["micro", 1.0]], [["micro", 1.0]], [["micro", 1.0]], [["micro", 1.0]], [["closed", 0.1563], ["micro", 0.8437]], [["closed", 0.5156], ["micro", 0.4844]], [["closed", 0.8665], ["micro", 0.1335]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 0.9753], ["flat", 0.0247]], [["closed", 0.7125], ["flat", 0.2875]], [["closed", 0.3311], ["flat", 0.6689]], [["closed", 0.3308], ["flat", 0.6682]], [["closed", 0.2681], ["half", 0.1903], ["flat", 0.5416]], [["closed", 0.1459], ["half", 0.5593], ["flat", 0.2948]], [["closed", 0.0344], ["half", 0.896], ["flat", 0.0696]], [["half", 1.0]], [["half", 0.8687], ["flat", 0.1313]], [["half", 0.5187], ["flat", 0.4813]], [["half", 0.5212], ["flat", 0.4788]], [["half", 0.624], ["flat", 0.376]], [["half", 0.8043], ["flat", 0.1957]], [["half", 0.9601], ["flat", 0.0399]], [["half", 1.0]], [["half", 0.9188], ["round", 0.0812]], [["half", 0.5963], ["round", 0.4037]], [["half", 0.2213], ["round", 0.7787]], [["half", 0.2212], ["round", 0.7784]], [["half", 0.1808], ["round", 0.6364], ["flat", 0.1828]], [["half", 0.0996], ["round", 0.3505], ["flat", 0.5499]], [["half", 0.0244], ["round", 0.0857], ["flat", 0.8899]], [["flat", 1.0]], [["flat", 1.0]], [["flat", 1.0]], [["round_small", 0.0961], ["flat", 0.9039]], [["round_small", 0.4283], ["flat", 0.5717]], [["round_small", 0.7996], ["flat", 0.2004]], [["round_small", 0.9978], ["flat", 0.0022]], [["round_small", 1.0]], [["round_small", 1.0]], [["closed", 0.0377], ["round_small", 0.9623]], [["closed", 0.3193], ["round_small", 0.6807]], [["closed", 0.7011], ["round_small", 0.2989]], [["closed", 0.9709], ["round_small", 0.0291]], [["closed", 0.97], ["round_small", 0.0291]], [["closed", 0.9068], ["round_small", 0.0272], ["smile", 0.0659]], [["closed", 0.7666], ["round_small", 0.023], ["smile", 0.2104]], [["closed", 0.5804], ["round_small", 0.0174], ["smile", 0.4022]], [["closed", 0.3794], ["round_small", 0.0114], ["smile", 0.6092]], [["closed", 0.1949], ["round_small", 0.0058], ["smile", 0.7992]], [["closed", 0.0582], ["smile", 0.9401]], [["smile", 0.9997]], [["smile", 1.0]], [["smile", 1.0]]];
const BLINKS = [3.68, 8.2];
const NODS = [0.7, 4.138];
const BROWS = [0.7, 4.138];
const BLINK_D = 0.16, BLINK_RAMP = 0.05;
const M = {"size": [1248, 1664], "box": {"x": 520, "y": 754, "w": 306, "h": 292}, "mouths": {"micro": {"file": "micro.png", "x": 520, "y": 754, "w": 306, "h": 292}, "half": {"file": "half.png", "x": 520, "y": 754, "w": 306, "h": 292}, "wide": {"file": "wide.png", "x": 520, "y": 754, "w": 306, "h": 292}, "round": {"file": "round.png", "x": 520, "y": 754, "w": 306, "h": 292}, "mid": {"file": "mid.png", "x": 520, "y": 754, "w": 306, "h": 292}, "flat": {"file": "flat.png", "x": 520, "y": 754, "w": 306, "h": 292}, "smile": {"file": "smile.png", "x": 520, "y": 754, "w": 306, "h": 292}, "round_small": {"file": "round_small.png", "x": 520, "y": 754, "w": 306, "h": 292}, "smile_open": {"file": "smile_open.png", "x": 520, "y": 754, "w": 306, "h": 292}}, "exprs": {"brow_raise": {"file": "brow_raise.png", "x": 480, "y": 600, "w": 447, "h": 200}, "eyes_closed": {"file": "eyes_closed.png", "x": 539, "y": 675, "w": 255, "h": 86}, "eyes_half": {"file": "eyes_half.png", "x": 539, "y": 675, "w": 255, "h": 86}}};

function im(src) { const i = new Image(); i.src = src; return i; }
const BASE = im("assets/base.png");
const MOUTHS = {};
for (const k in M.mouths) { MOUTHS[k] = im("assets/" + M.mouths[k].file); }
const EYEH = im("assets/" + M.exprs.eyes_half.file);
const EYEC = im("assets/" + M.exprs.eyes_closed.file);
const BROW = im("assets/" + M.exprs.brow_raise.file);

function weightsAt(t) {
  const fi = Math.min(FRAMES.length - 1, Math.max(0, Math.round(t * FPS)));
  return FRAMES[fi];
}
function blinkC(t) {
  let a = 0;
  for (const b of BLINKS) {
    const u = t - b;
    if (u >= 0 && u < BLINK_D) a = Math.max(a, Math.min(1, u / BLINK_RAMP, (BLINK_D - u) / BLINK_RAMP));
  }
  return Math.max(0, Math.min(1, a));
}
function nodAt(t) {
  let v = 0;
  for (const s of NODS) {
    const u = t - s;
    if (u >= 0 && u < 0.8) v += 0.9 * Math.exp(-u * 7) * Math.sin(u * 11);
  }
  return v;
}
function browAt(t) {
  let a = 0;
  for (const s of BROWS) {
    const u = t - s;
    if (u >= 0 && u < 0.7) a = Math.max(a, 0.34 * Math.min(1, u / 0.06) * Math.exp(-Math.max(0, u - 0.06) * 5));
  }
  return a;
}

PVK.scene({
  from: 0,
  to: window.TIMELINE.total,
  draw(D, t) {
    const c = D.ctx;
    c.fillStyle = "#20201e";
    c.fillRect(0, 0, W, H);

    const breath = Math.sin((2 * Math.PI * t) / 5.4);
    const sway = Math.sin((2 * Math.PI * t) / 11 + 0.6);
    const zoom = 1.1538 * (1 + 0.0012 * breath);
    const ang = 0.0007 * sway;
    const dx = 0.6 * sway, dy = 0.5 * breath + nodAt(t);

    c.save();
    c.translate(W / 2 + dx, H / 2 + dy);
    c.rotate(ang);
    c.scale(zoom, zoom);
    c.translate(-SRC.w / 2, -SRC.h / 2);
    c.drawImage(BASE, 0, 0, SRC.w, SRC.h);

    // 眉：句首轻挑眉，按 alpha 叠（贴片底边已羽化）
    const ba0 = browAt(t);
    if (ba0 > 0.003) {
      c.globalAlpha = ba0;
      c.drawImage(BROW, M.exprs.brow_raise.x, M.exprs.brow_raise.y, M.exprs.brow_raise.w, M.exprs.brow_raise.h);
      c.globalAlpha = 1;
    }

    // 口型：逐帧权重混合（底图=closed）
    const mix = weightsAt(t);
    let S = 0;
    for (const it of mix) if (it[0] === "closed") S = it[1];
    for (const it of mix) {
      const st = it[0], w = it[1];
      if (st === "closed") continue;
      const p = M.mouths[st];
      if (!p) continue;
      const a = w / (S + w);
      c.globalAlpha = Math.max(0, Math.min(1, a));
      c.drawImage(MOUTHS[st], p.x, p.y, p.w, p.h);
      S += w;
    }
    c.globalAlpha = 1;

    // 眼：睁 → 半闭 → 闭 三态
    const bc = blinkC(t);
    if (bc > 0.003) {
      const ph = M.exprs.eyes_half, pc = M.exprs.eyes_closed;
      if (bc <= 0.5) {
        c.globalAlpha = bc * 2;
        c.drawImage(EYEH, ph.x, ph.y, ph.w, ph.h);
      } else {
        c.globalAlpha = 1;
        c.drawImage(EYEH, ph.x, ph.y, ph.w, ph.h);
        c.globalAlpha = bc * 2 - 1;
        c.drawImage(EYEC, pc.x, pc.y, pc.w, pc.h);
      }
      c.globalAlpha = 1;
    }
    c.restore();
  },
});
