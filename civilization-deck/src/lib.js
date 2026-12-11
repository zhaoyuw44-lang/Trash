// 渲染库：把结构化的幻灯片规格（slide spec）渲染为可编辑的原生 PowerPoint 形状
// 所有图形均为原生形状/原生图表，可在 PowerPoint 中直接编辑。
const fs = require("fs");
const path = require("path");

const W = 13.333, H = 7.5, MX = 0.6;
const THEME = {
  name: "Civilization Research",
  headFontFace: "Microsoft YaHei",
  bodyFontFace: "Microsoft YaHei",
  colors: {
    dk1: "1F2328", lt1: "FFFFFF", dk2: "3A3F47", lt2: "F1F3F5",
    accent1: "A3392B", accent2: "2E6B66", accent3: "B07A22", accent4: "5E4E8C",
    accent5: "3A6EA5", accent6: "7B8088", hlink: "3A6EA5", folHlink: "5E4E8C",
  },
};
const HEX = THEME.colors;
// 浅色调（用于卡片底色），与主题色同色相
const TINT = {
  accent1: "F6E7E4", accent2: "E3EFEE", accent3: "F6EDDD", accent4: "ECE9F4",
  accent5: "E4EDF6", accent6: "EDEEF0", lt2: "F1F3F5",
};

// 知识状态（Knowledge Status）
const STATUS = {
  WE: { zh: "已较充分研究", en: "Well-established", c: "accent2" },
  ES: { zh: "有实证支持", en: "Empirically Supported", c: "accent5" },
  DB: { zh: "存在学术争议", en: "Debated", c: "accent3" },
  HY: { zh: "理论假设", en: "Hypothesis", c: "accent4" },
  AI: { zh: "本文推论", en: "Author's Inference", c: "accent1" },
  IE: { zh: "证据不足", en: "Insufficient Evidence", c: "accent6" },
};
const STAGES = ["问题", "理念", "结构", "机制", "实践", "结果", "文明意义"];
const STAGES_EN = ["Problem", "Idea", "Structure", "Mechanism", "Praxis", "Results", "Implications"];

// ---------- 文本尺寸估算（用于自动选择字号，避免溢出） ----------
function units(str) {
  let u = 0;
  for (const ch of str) {
    const c = ch.codePointAt(0);
    if (c > 0x2e80 || (c >= 0x2000 && c < 0x2e80)) u += 1.0;            // CJK、全角与符号
    else if (ch === " ") u += 0.3;
    else if (/[A-Z0-9%]/.test(ch)) u += 0.68;
    else u += 0.52;
  }
  return u;
}
function estHeight(text, pt, w, lineH = 1.32, paraGap = 0.25) {
  const em = pt / 72;
  const usable = Math.max(0.3, w - 0.16);
  const paras = String(text).split("\n");
  let lines = 0;
  for (const p of paras) lines += Math.max(1, Math.ceil((units(p) * em) / usable - 0.02));
  return lines * em * lineH + (paras.length - 1) * em * paraGap + 0.1;
}
function fit(text, w, h, max = 16, min = 11, lineH, paraGap) {
  for (let s = max; s >= min; s -= 0.5) if (estHeight(text, s, w, lineH, paraGap) <= h) return s;
  return min;
}
function runsText(runs) { return runs.map((r) => r.text).join(""); }

// ---------- 参考文献注册 ----------
let REFS = {};
function setRefs(r) { REFS = r; }

// ---------- 构建器 ----------
class Deck {
  constructor(pres) {
    this.p = pres;
    this.C = pres.SchemeColor;
    this.specs = [];
  }
  defineLayouts() {
    const p = this.p, C = this.C;
    p.defineSlideMaster({
      title: "DARK", background: { color: HEX.dk1 },
      objects: [
        { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.2, w: 11.7, h: 1.6, fontSize: 40, bold: true, color: C.background1, valign: "middle" }, text: "" } },
        { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.9, w: 11.7, h: 1.4, fontSize: 18, color: "C9CDD3", valign: "top" }, text: "" } },
      ],
    });
    p.defineSlideMaster({
      title: "SECTION", background: { color: HEX.dk1 },
      objects: [
        { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.35, w: 8.2, h: 1.1, fontSize: 36, bold: true, color: C.background1, valign: "middle" }, text: "" } },
        { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.5, w: 8.2, h: 0.6, fontSize: 16, color: "C9CDD3", valign: "top" }, text: "" } },
      ],
      slideNumber: { x: 12.3, y: 6.95, w: 0.6, h: 0.35, fontSize: 10, color: "9AA0A8", align: "right" },
    });
    p.defineSlideMaster({
      title: "CONTENT", background: { color: HEX.lt1 },
      margin: [0.5, 0.6, 0.6, 0.6],
      objects: [
        { placeholder: { options: { name: "title", type: "title", x: MX, y: 0.32, w: 9.5, h: 0.85, fontSize: 26, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
      ],
      slideNumber: { x: 12.3, y: 6.95, w: 0.6, h: 0.35, fontSize: 10, color: HEX.accent6, align: "right" },
    });
  }
  add(spec) { this.specs.push(spec); return spec; }

  // 解析 §id§ → 幻灯片编号
  resolve(str) {
    if (typeof str !== "string") return str;
    return str.replace(/§([\w-]+)§/g, (_, id) => {
      const n = this.idx[id];
      if (!n) throw new Error("unknown slide ref " + id);
      return String(n);
    });
  }
  deep(o) {
    if (typeof o === "string") return this.resolve(o);
    if (Array.isArray(o)) return o.map((x) => this.deep(x));
    if (o && typeof o === "object") { const r = {}; for (const k in o) r[k] = this.deep(o[k]); return r; }
    return o;
  }

  // 带 after 字段的页插入到目标页（及其已插入的后继页）之后
  order() {
    const base = this.specs.filter((s) => !s.after);
    this.specs.filter((s) => s.after).forEach((s) => {
      let k = base.findIndex((x) => x.id === s.after);
      if (k < 0) throw new Error("after: unknown id " + s.after);
      while (k + 1 < base.length && base[k + 1]._anchor === s.after) k++;
      s._anchor = s.after;
      base.splice(k + 1, 0, s);
    });
    this.specs = base;
  }
  build() {
    this.order();
    this.idx = {};
    this.specs.forEach((s, i) => { if (s.id) this.idx[s.id] = i + 1; });
    let curSection = null;
    this.specs.forEach((raw, i) => {
      const s = this.deep(raw);
      s._n = i + 1;
      s._prev = this.specs[i - 1];
      s._next = this.specs[i + 1];
      if (s.sectionTitle && s.sectionTitle !== curSection) {
        this.p.addSection({ title: s.sectionTitle });
        curSection = s.sectionTitle;
      }
      const fn = R[s.type];
      if (!fn) throw new Error("no renderer " + s.type);
      const masterName = s.type === "cover" || s.type === "closing" ? "DARK" : s.type === "section" ? "SECTION" : "CONTENT";
      const slide = this.p.addSlide({ masterName, sectionTitle: curSection });
      if (masterName === "CONTENT") {
        slide.addText(s.title, { placeholder: "title" });
        chrome(this, slide, s);
      }
      fn(this, slide, s);
      slide.addNotes(notesText(s));
    });
  }
}

// ---------- 通用元素 ----------
function T(d, slide, text, x, y, w, h, o = {}) {
  const opt = Object.assign({ x, y, w, h, isTextBox: true, fontSize: 14, color: d.C.text1, valign: "top", margin: 0.06, paraSpaceAfter: 2 }, o);
  if (o.fit) {
    const str = Array.isArray(text) ? runsText(text) : text;
    opt.fontSize = fit(str, o.fitW || w, h, o.fit[0], o.fit[1]);
    delete opt.fit; delete opt.fitW;
  }
  slide.addText(text, opt);
  return opt.fontSize;
}
function box(d, slide, x, y, w, h, fill, o = {}) {
  slide.addShape(d.p.shapes.ROUNDED_RECTANGLE, Object.assign({ x, y, w, h, rectRadius: 0.06, fill: { color: fill }, line: { color: fill, width: 0.5 } }, o));
}
function chip(d, slide, code, x, y, small) {
  const st = STATUS[code];
  const w = small ? 1.25 : 2.3, h = small ? 0.26 : 0.3;
  slide.addShape(d.p.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.13, fill: { color: d.C[st.c] || HEX[st.c] }, line: { color: HEX[st.c], width: 0.5 } });
  slide.addText(small ? st.zh : `${st.zh} · ${st.en}`, { x, y, w, h, isTextBox: true, fontSize: small ? 9 : 9.5, bold: true, color: d.C.background1, align: "center", valign: "middle", margin: 0 });
  return w;
}
function arrow(d, slide, x1, y1, x2, y2, color, width = 1.5, o = {}) {
  const flipH = x2 < x1, flipV = y2 < y1;
  slide.addShape(d.p.shapes.LINE, Object.assign({
    x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.0001, h: Math.abs(y2 - y1) || 0.0001,
    flipH, flipV, line: { color: color || HEX.accent6, width, endArrowType: "triangle" },
  }, o));
}
// 页眉进度条（故事地图位置）+ 知识状态标签 + 来源页脚
function chrome(d, slide, s) {
  if (s.stage !== undefined) {
    const x0 = 10.35, y0 = 0.36;
    slide.addText(`${STAGES[s.stage]} · ${STAGES_EN[s.stage]}`, { x: x0, y: y0 - 0.05, w: 2.4, h: 0.25, isTextBox: true, fontSize: 9, color: HEX.accent1, bold: true, margin: 0, align: "right" });
    for (let k = 0; k < 7; k++) {
      const cx = x0 + 0.62 + k * 0.255, act = k === s.stage;
      const r = act ? 0.16 : 0.1;
      slide.addShape(d.p.shapes.OVAL, { x: cx - r / 2 + 0.05, y: y0 + 0.36 - r / 2, w: r, h: r, fill: { color: act ? HEX.accent1 : k < s.stage ? "C9CDD3" : "E6E8EB" }, line: { color: act ? HEX.accent1 : "C9CDD3", width: 0.5 } });
    }
  }
  const st = Array.isArray(s.status) ? s.status : s.status ? [s.status] : [];
  let cx = 12.75;
  st.slice().reverse().forEach((c) => { cx -= 1.25; chip(d, slide, c, cx, 0.92, true); cx -= 0.08; });
  if (s.src && s.src.length) {
    const t = "来源：" + s.src.map((k) => (REFS[k] ? REFS[k].short : k)).join("；") + (s.srcNote ? "。" + s.srcNote : "");
    T(d, slide, t, MX, 6.93, 11.5, 0.4, { fontSize: fit(t, 11.5, 0.4, 9.5, 7.5, 1.2), color: HEX.accent6, valign: "middle", margin: 0 });
  } else if (s.srcNote) {
    T(d, slide, s.srcNote, MX, 6.93, 11.5, 0.4, { fontSize: 9, color: HEX.accent6, valign: "middle", margin: 0 });
  }
}
function lead(d, slide, s, y = 1.3) {
  if (!s.lead) return y;
  const h = estHeight(s.lead, 15, 12.1) + 0.02;
  T(d, slide, s.lead, MX, y, 12.13, h, { fontSize: 15, color: HEX.dk2, italic: false, margin: 0 });
  return y + h + 0.12;
}
const INV = { "高": "F6E7E4", "较高": "F6E7E4", "中": "F1F3F5", "较低": "E3EFEE", "低": "E3EFEE", "极高": "F0D5D0", "极低": "D6E8E6" };
const COLORS = ["accent1", "accent2", "accent5", "accent3", "accent4", "accent6"];

// 卡片：标题 + 正文，可选知识状态标签
function card(d, slide, it, x, y, w, h, o = {}) {
  const col = it.color || o.color || "lt2";
  const fill = col === "lt2" ? TINT.lt2 : TINT[col] || col;
  box(d, slide, x, y, w, h, fill);
  let ty = y + 0.1;
  const headColor = col === "lt2" ? HEX.dk1 : HEX[col] || HEX.dk1;
  const sts = [].concat(it.status || []);
  const res = sts.length * 1.3;
  const drawChips = (yy) => sts.forEach((c, k) => chip(d, slide, c, x + w - 1.37 - (sts.length - 1 - k) * 1.3, yy, true));
  if (it.h) {
    const hs = o.hSize || 15;
    let hw = w - 0.24 - res;
    let chipsBelow = false;
    if (hw < 1.6) { hw = w - 0.24; chipsBelow = true; }
    const hh = estHeight(it.h, hs, hw, 1.2);
    T(d, slide, it.h, x + 0.12, ty, hw, hh, { fontSize: hs, bold: true, color: headColor, margin: 0.02 });
    if (chipsBelow) { drawChips(ty + hh + 0.02); ty += 0.3; } else drawChips(y + 0.12);
    ty += hh + 0.04;
  } else if (sts.length) { drawChips(y + 0.1); ty += 0.3; }
  if (it.t) {
    const bh = y + h - ty - 0.08;
    T(d, slide, it.t, x + 0.12, ty, w - 0.24, bh, { fit: [o.max || 16, o.min || 10.5], color: HEX.dk1, margin: 0.02 });
  }
}

// ---------- 渲染器 ----------
const R = {};

R.cover = (d, slide, s) => {
  slide.addText(s.title, { placeholder: "title" });
  slide.addText(s.subtitle, { placeholder: "body" });
  T(d, slide, s.kicker, 0.8, 1.2, 11.7, 0.5, { fontSize: 14, color: HEX.accent3, bold: true, charSpacing: 2 });
  // 母题：七阶段故事地图的点阵
  for (let k = 0; k < 7; k++) {
    slide.addShape(d.p.shapes.OVAL, { x: 0.8 + k * 0.42, y: 5.75, w: 0.22, h: 0.22, fill: { color: k === 6 ? HEX.accent1 : "4A4F57" }, line: { color: "6B7079", width: 0.5 } });
    if (k < 6) slide.addShape(d.p.shapes.LINE, { x: 1.02 + k * 0.42, y: 5.86, w: 0.2, h: 0, line: { color: "6B7079", width: 1 } });
  }
  T(d, slide, s.meta, 0.8, 6.15, 11.7, 0.8, { fontSize: 12, color: "9AA0A8" });
};
R.closing = (d, slide, s) => {
  slide.addText(s.title, { placeholder: "title" });
  slide.addText(s.subtitle, { placeholder: "body" });
  if (s.kicker) T(d, slide, s.kicker, 0.8, 1.2, 11.7, 0.5, { fontSize: 14, color: HEX.accent3, bold: true });
};

R.section = (d, slide, s) => {
  slide.addText(s.title, { placeholder: "title" });
  slide.addText(s.en || "", { placeholder: "body" });
  T(d, slide, s.num, 0.8, 1.2, 4, 1.1, { fontSize: 54, bold: true, color: HEX.accent1, margin: 0 });
  // 本章回答的问题
  if (s.qs) {
    const t = s.qs.map((q, i) => ({ text: q, options: { bullet: { code: "25B8" }, breakLine: i < s.qs.length - 1 } }));
    T(d, slide, t, 0.8, 4.35, 8.0, 2.2, { fontSize: fit(s.qs.join("\n"), 7.6, 2.2, 16, 12), color: "DDE0E4", paraSpaceAfter: 6 });
  }
  // 右侧：故事地图纵向位置
  const x0 = 9.9, y0 = 1.0;
  T(d, slide, "故事地图 · Story Map", x0, y0 - 0.05, 2.8, 0.35, { fontSize: 11, color: "9AA0A8", bold: true });
  STAGES.forEach((st, k) => {
    const y = y0 + 0.5 + k * 0.74, act = k === s.stage;
    slide.addShape(d.p.shapes.ROUNDED_RECTANGLE, { x: x0, y, w: 2.75, h: 0.56, rectRadius: 0.08, fill: { color: act ? HEX.accent1 : "2C3138" }, line: { color: act ? HEX.accent1 : "4A4F57", width: 0.75 } });
    T(d, slide, `${k + 1}  ${st}  ${STAGES_EN[k]}`, x0 + 0.12, y, 2.55, 0.56, { fontSize: 12, bold: act, color: act ? "FFFFFF" : "AEB3BA", valign: "middle", margin: 0 });
    if (k < 6) slide.addShape(d.p.shapes.LINE, { x: x0 + 1.375, y: y + 0.56, w: 0, h: 0.18, line: { color: "4A4F57", width: 1 } });
  });
};

// 卡片网格
R.cards = (d, slide, s) => {
  let y = lead(d, slide, s);
  const items = s.items, n = items.length;
  const cols = s.cols || Math.min(n, 3);
  const rows = Math.ceil(n / cols);
  let x0 = MX, wAll = 12.13;
  if (s.img) { wAll = 12.13 - (s.imgW || 4.2) - 0.3; drawImg(d, slide, s.img, MX + wAll + 0.3, y, s.imgW || 4.2, 6.8 - y); }
  const gap = 0.22;
  const cw = (wAll - gap * (cols - 1)) / cols;
  const ch = (6.8 - y - gap * (rows - 1)) / rows;
  items.forEach((it, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    card(d, slide, Object.assign({ color: s.colorAll || (s.rainbow ? COLORS[i % COLORS.length] : "lt2") }, it), x0 + c * (cw + gap), y + r * (ch + gap), cw, ch, { max: s.max || 17, min: s.min || 10.5, hSize: s.hSize || 16 });
  });
};

// 机制流程图
R.flow = (d, slide, s) => {
  let y = lead(d, slide, s);
  const n = s.steps.length;
  const gap = 0.34, bw = (12.13 - gap * (n - 1)) / n, bh = s.boxH || 1.55;
  s.steps.forEach((st, i) => {
    const x = MX + i * (bw + gap);
    const col = COLORS[i % 5];
    box(d, slide, x, y, bw, bh, TINT[col]);
    T(d, slide, `${i + 1}`, x + 0.08, y + 0.06, 0.4, 0.3, { fontSize: 11, bold: true, color: HEX[col], margin: 0 });
    T(d, slide, st.h, x + 0.08, y + 0.3, bw - 0.16, 0.45, { fit: [16, 11], bold: true, color: HEX[col], margin: 0 });
    if (st.t) T(d, slide, st.t, x + 0.08, y + 0.74, bw - 0.16, bh - 0.8, { fit: [14, 9.5], color: HEX.dk1, margin: 0 });
    if (i < n - 1) arrow(d, slide, x + bw + 0.03, y + bh / 2, x + bw + gap - 0.03, y + bh / 2, HEX.dk2, 1.75);
  });
  let yb = y + bh + 0.12;
  if (s.loop) {
    // 反馈回路：从最后一个框底部回到第一个框底部
    const xl = MX + (n - 1) * (bw + gap) + bw / 2, xf = MX + bw / 2, yl = y + bh + 0.32;
    slide.addShape(d.p.shapes.LINE, { x: xl, y: y + bh, w: 0, h: 0.32, line: { color: HEX.accent1, width: 1.5, dashType: "dash" } });
    slide.addShape(d.p.shapes.LINE, { x: xf, y: yl, w: xl - xf, h: 0, line: { color: HEX.accent1, width: 1.5, dashType: "dash" } });
    arrow(d, slide, xf, yl, xf, y + bh + 0.02, HEX.accent1, 1.5, {});
    T(d, slide, s.loop, xf + 0.15, yl + 0.03, xl - xf - 0.3, 0.28, { fontSize: 11, color: HEX.accent1, align: "center", margin: 0, bold: true });
    yb = yl + 0.36;
  }
  if (s.below) {
    const m = s.below.length, g = 0.22, cw = (12.13 - g * (m - 1)) / m, chh = 6.8 - yb;
    s.below.forEach((it, i) => card(d, slide, it, MX + i * (cw + g), yb + 0.08, cw, chh - 0.08, { max: s.max || 15.5, min: 10, hSize: 15 }));
  }
};

// “为什么”页：七问
R.why = (d, slide, s) => {
  let y = lead(d, slide, s);
  const qa = s.qa;
  const cols = 4, rows = Math.ceil(qa.length / cols), g = 0.2;
  const cw = (12.13 - g * (cols - 1)) / cols, chh = (6.8 - y - g * (rows - 1)) / rows;
  qa.forEach((it, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const x = MX + c * (cw + g), yy = y + r * (chh + g);
    const col = it.color || (i === qa.length - 1 && s.lastHighlight !== false ? "accent1" : "lt2");
    card(d, slide, { h: it.q, t: it.a, status: it.status, color: col }, x, yy, cw, chh, { max: 15, min: 10, hSize: 14.5 });
  });
};

// 表格（比较矩阵）
R.table = (d, slide, s) => {
  let y = lead(d, slide, s);
  const head = s.head, rows = s.rows;
    const rate = s.rate || {};
  const hdr = head.map((h) => ({ text: h, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 }, align: "left", valign: "middle" } }));
  const body = rows.map((r, ri) => r.map((c, ci) => {
    const txt = String(c);
    const o = { color: HEX.dk1, valign: "middle", fill: { color: ri % 2 ? "FFFFFF" : "F7F8F9" } };
    if (ci === 0 && s.firstBold !== false) { o.bold = true; }
    const rr = (s.invert || []).includes(ci) ? INV : rate;
    for (const k in rr) if (txt.startsWith(k)) { o.fill = { color: rr[k] }; }
    return { text: txt, options: o };
  }));
  const colW = s.colW || head.map(() => 12.13 / head.length);
  const total = colW.reduce((a, b) => a + b, 0);
  const avail = (s.note ? 6.42 : 6.82) - y;
  const all = [head, ...rows];
  const rowsH = (f) => all.map((r, ri) => Math.max(...r.map((c, ci) => estHeight(String(c), f, colW[ci] - 0.1, 1.22, 0.1))) + 0.04);
  let f = s.fontSize ? Math.max(s.fontSize, 14) : 14, hs;
  for (; f >= 8; f -= 0.5) { hs = rowsH(f); if (hs.reduce((a, b) => a + b, 0) <= avail) break; }
  const sum = hs.reduce((a, b) => a + b, 0);
  const k = Math.min(avail / sum, 1.7);
  const rowH = hs.map((h) => +(h * k).toFixed(3));
  hdr.forEach((c) => (c.options.fontSize = f));
  body.forEach((r) => r.forEach((c) => (c.options.fontSize = f)));
  slide.addTable([hdr, ...body], {
    x: MX, y, w: total, colW, fontSize: f, margin: [0.03, 0.06, 0.03, 0.06],
    border: { type: "solid", pt: 0.5, color: "D5D8DC" }, autoPage: false, rowH,
  });
  if (s.note) T(d, slide, s.note, MX, 6.5, 12.13, 0.38, { fontSize: 10.5, color: HEX.accent6, italic: true, margin: 0, valign: "bottom" });
};

// 原生图表 + 右侧解读卡片
R.chart = (d, slide, s) => {
  let y = lead(d, slide, s);
  const cw = s.side ? 7.6 : 12.13;
  const c = s.chart;
  const data = c.series.map((se) => ({ name: se.name, labels: c.labels, values: se.values }));
  const type = c.type === "line" ? d.p.charts.LINE : d.p.charts.BAR;
  const opts = {
    x: MX, y, w: cw, h: 6.8 - y,
    barDir: c.dir || "col", barGrouping: c.grouping || "clustered",
    chartColors: c.colors || [HEX.accent1, HEX.accent2, HEX.accent5, HEX.accent3],
    showTitle: true, title: c.title, titleFontSize: 13, titleColor: HEX.dk1, titleFontFace: "+mn-lt",
    showLegend: c.series.length > 1, legendPos: "b", legendFontSize: 10, legendFontFace: "+mn-lt", legendColor: HEX.dk2,
    showValue: c.showValue !== false, dataLabelFontSize: 9, dataLabelColor: HEX.dk2, dataLabelFontFace: "+mn-lt",
    dataLabelPosition: c.type === "line" ? "t" : "outEnd", dataLabelFormatCode: c.fmt || "General",
    catAxisLabelColor: HEX.dk2, valAxisLabelColor: HEX.dk2, catAxisLabelFontSize: 10, valAxisLabelFontSize: 10,
    catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: "E3E5E8", size: 0.5 }, catGridLine: { style: "none" },
    showValAxisTitle: !!c.unit, valAxisTitle: c.unit || "", valAxisTitleFontSize: 10, valAxisTitleColor: HEX.dk2, valAxisTitleFontFace: "+mn-lt",
    lineSize: 2, lineDataSymbolSize: 6,
  };
  if (c.min !== undefined) opts.valAxisMinVal = c.min;
  slide.addChart(type, data, opts);
  if (s.side) {
    const n = s.side.length, g = 0.2, x = MX + cw + 0.3, w = 12.13 - cw - 0.3;
    const hh = (6.8 - y - g * (n - 1)) / n;
    s.side.forEach((it, i) => card(d, slide, it, x, y + i * (hh + g), w, hh, { max: 15.5, min: 10, hSize: 15 }));
  }
};

// 大数字
R.stats = (d, slide, s) => {
  let y = lead(d, slide, s);
  const n = s.stats.length, g = 0.25, w = (12.13 - g * (n - 1)) / n, h = s.below ? 2.7 : 3.2;
  s.stats.forEach((st, i) => {
    const x = MX + i * (w + g), col = st.color || COLORS[i % 5];
    box(d, slide, x, y, w, h, TINT[col]);
    T(d, slide, st.v, x + 0.1, y + 0.12, w - 0.2, 0.95, { fit: [40, 18], fitW: w - 0.7, bold: true, color: HEX[col], align: "left", valign: "middle", margin: 0 });
    T(d, slide, st.l, x + 0.1, y + 1.08, w - 0.2, 0.5, { fit: [14, 10], bold: true, color: HEX.dk1, margin: 0 });
    if (st.sub) T(d, slide, st.sub, x + 0.1, y + 1.6, w - 0.2, h - 1.68 - (st.status ? 0.32 : 0), { fit: [13, 9], color: HEX.dk2, margin: 0 });
    if (st.status) chip(d, slide, st.status, x + w - 1.33, y + h - 0.34, true);
  });
  if (s.below) {
    const yb = y + h + 0.25, m = s.below.length, cw = (12.13 - g * (m - 1)) / m;
    s.below.forEach((it, i) => card(d, slide, it, MX + i * (cw + g), yb, cw, 6.8 - yb, { max: 15.5, min: 10, hSize: 15 }));
  }
};

// 时间轴
R.timeline = (d, slide, s) => {
  let y = lead(d, slide, s);
  const ev = s.events, n = ev.length;
  const ax = y + (6.8 - y) / 2;
  slide.addShape(d.p.shapes.LINE, { x: MX, y: ax, w: 12.13, h: 0, line: { color: HEX.dk2, width: 2 } });
  const step = 12.13 / n, bw = Math.min(step * 2 - 0.15, 2.6);
  ev.forEach((e, i) => {
    const cx = MX + step * (i + 0.5), up = i % 2 === 0;
    const col = e.color || (e.hl ? "accent1" : "accent2");
    slide.addShape(d.p.shapes.OVAL, { x: cx - 0.09, y: ax - 0.09, w: 0.18, h: 0.18, fill: { color: HEX[col] }, line: { color: "FFFFFF", width: 1 } });
    const bh = (6.8 - y) / 2 - 0.45;
    const by = up ? ax - 0.3 - bh : ax + 0.3;
    slide.addShape(d.p.shapes.LINE, { x: cx, y: up ? by + bh : ax + 0.09, w: 0, h: up ? ax - 0.09 - (by + bh) : by - ax - 0.09, line: { color: "C9CDD3", width: 0.75 } });
    const bx = Math.max(MX, Math.min(cx - bw / 2, MX + 12.13 - bw));
    box(d, slide, bx, by, bw, bh, TINT[col]);
    T(d, slide, e.y, bx + 0.08, by + 0.05, bw - 0.16, 0.32, { fontSize: 13, bold: true, color: HEX[col], margin: 0 });
    T(d, slide, e.t, bx + 0.08, by + 0.38, bw - 0.16, bh - 0.42, { fit: [14.5, 9.5], color: HEX.dk1, margin: 0 });
  });
};

// 概念卡（2×2）
R.concepts = (d, slide, s) => {
  let y = lead(d, slide, s);
  const n = s.items.length, cols = 2, rows = Math.ceil(n / 2), g = 0.22;
  const cw = (12.13 - g) / 2, chh = (6.8 - y - g * (rows - 1)) / rows;
  s.items.forEach((it, i) => {
    const x = MX + (i % 2) * (cw + g), yy = y + Math.floor(i / 2) * (chh + g);
    const own = it.kind === "本文";
    box(d, slide, x, yy, cw, chh, own ? TINT.accent1 : TINT.lt2);
    T(d, slide, [{ text: it.zh, options: { bold: true, color: own ? HEX.accent1 : HEX.dk1, fontSize: 16 } }, { text: "  " + it.en, options: { color: HEX.dk2, fontSize: 12, italic: true } }], x + 0.12, yy + 0.08, cw - 1.7, 0.4, { margin: 0, valign: "middle" });
    const tag = own ? "本文分析性概念" : it.kind === "混合" ? "已有概念·本文延伸" : "已有学术概念";
    box(d, slide, x + cw - 1.55, yy + 0.12, 1.43, 0.28, own ? HEX.accent1 : it.kind === "混合" ? HEX.accent3 : HEX.accent2);
    T(d, slide, tag, x + cw - 1.55, yy + 0.12, 1.43, 0.28, { fontSize: 9, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
    const runs = [];
    [["定义", it.def], ["来源", it.src], ["例子", it.ex], ["争议", it.deb]].forEach(([k, v], j, arr) => {
      if (!v) return;
      runs.push({ text: k + "  ", options: { bold: true, color: own ? HEX.accent1 : HEX.accent2 } });
      runs.push({ text: v, options: { color: HEX.dk1, breakLine: j < arr.length - 1 } });
    });
    T(d, slide, runs, x + 0.12, yy + 0.52, cw - 0.24, chh - 0.58, { fit: [14.5, 9.5], margin: 0, paraSpaceAfter: 3 });
  });
};

// 案例页：十步结构
const CASE_KEYS = ["历史问题", "实践目标", "制度设计", "实施过程", "参与主体", "运行机制", "实证数据", "成果", "局限", "长期影响"];
R.case = (d, slide, s) => {
  let y = lead(d, slide, s);
  const g = 0.22, cw = (12.13 - g) / 2;
  const half = [CASE_KEYS.slice(0, 5), CASE_KEYS.slice(5)];
  const rowH = (6.8 - y - 0.06 * 4) / 5;
  half.forEach((keys, c) => keys.forEach((k, r) => {
    const x = MX + c * (cw + g), yy = y + r * (rowH + 0.06);
    const col = ["成果"].includes(k) ? "accent2" : ["局限"].includes(k) ? "accent1" : ["实证数据"].includes(k) ? "accent5" : "lt2";
    box(d, slide, x, yy, cw, rowH, col === "lt2" ? TINT.lt2 : TINT[col]);
    T(d, slide, k === "局限" ? "缺陷与代价" : k, x + 0.08, yy, 1.05, rowH, { fontSize: 12.5, bold: true, color: col === "lt2" ? HEX.dk2 : HEX[col], valign: "middle", margin: 0 });
    T(d, slide, s.f[k] || "—", x + 1.15, yy, cw - 1.23, rowH, { fit: [14, 9], color: HEX.dk1, valign: "middle", margin: 0.02 });
  }));
};

// 图像页：左侧图像，右侧元数据与解读
function drawImg(d, slide, key, x, y, w, h) {
  const im = IMG[key];
  const file = im && path.join(__dirname, "..", "img", im.file);
  if (im && fs.existsSync(file) && fs.statSync(file).size > 0) {
    const { w: iw, h: ih } = imgSize(file);
    const capH = 0.55;
    const r = Math.min(w / iw, (h - capH) / ih);
    const ww = iw * r, hh = ih * r;
    slide.addImage({ path: file, x: x + (w - ww) / 2, y, w: ww, h: hh, altText: im.title });
    T(d, slide, `${im.title}｜${im.date}｜${im.author}｜${im.license}｜${im.source}`, x, y + hh + 0.05, w, capH, { fit: [9, 7.5], color: HEX.accent6, margin: 0 });
  } else {
    slide.addShape(d.p.shapes.RECTANGLE, { x, y, w, h, fill: { color: "FAFAFB" }, line: { color: "B8BDC4", width: 1, dashType: "dash" } });
    T(d, slide, "档案图像位 · Archival Image Slot", x + 0.15, y + 0.15, w - 0.3, 0.35, { fontSize: 12, bold: true, color: HEX.dk2 });
    const t = (im ? `建议图像：${im.title}（${im.date}，${im.author}）\n来源：${im.source}\n许可：${im.license}` : "") + "\n\n不得以AI生成图像替代；请从所列档案获取原件并保留出处。";
    T(d, slide, t, x + 0.15, y + 0.55, w - 0.3, h - 0.7, { fit: [11, 9], color: HEX.dk2 });
  }
}
function imgSize(file) {
  const b = fs.readFileSync(file);
  if (b[0] === 0x89) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return { w: 4, h: 3 };
}
R.image = (d, slide, s) => {
  let y = lead(d, slide, s);
  const iw = s.imgW || 6.2;
  drawImg(d, slide, s.img, MX, y, iw, 6.8 - y);
  const x = MX + iw + 0.3, w = 12.13 - iw - 0.3;
  const n = s.side.length, g = 0.2, hh = (6.8 - y - g * (n - 1)) / n;
  s.side.forEach((it, i) => card(d, slide, it, x, y + i * (hh + g), w, hh, { max: 15.5, min: 10, hSize: 15 }));
};

// 论证地图：若干列（前提→推理→结论），列间箭头
R.argmap = (d, slide, s) => {
  let y = lead(d, slide, s);
  const cols = s.cols, n = cols.length, g = 0.45;
  const ws = s.colW || cols.map(() => (12.13 - g * (n - 1)) / n);
  let x = MX;
  const yb = 6.8;
  cols.forEach((c, ci) => {
    const w = ws[ci], col = c.color || COLORS[ci % COLORS.length];
    T(d, slide, c.h, x, y, w, 0.32, { fontSize: 13, bold: true, color: HEX[col], margin: 0 });
    const m = c.items.length, gg = 0.14, top = y + 0.38, hh = (yb - top - gg * (m - 1)) / m;
    c.items.forEach((it, i) => card(d, slide, Object.assign({ color: c.fill || "lt2" }, it), x, top + i * (hh + gg), w, hh, { max: it.max || s.max || 13.5, min: 9.5, hSize: 13.5 }));
    if (ci < n - 1) arrow(d, slide, x + w + 0.06, (top + yb) / 2, x + w + g - 0.06, (top + yb) / 2, HEX.dk2, 2.25);
    x += w + g;
  });
};

// 画廊：2–3 张图像并排，下方为解读卡片
R.gallery = (d, slide, s) => {
  let y = lead(d, slide, s);
  const ok = s.imgs.filter(hasImg);
  if (ok.length) s.imgs = ok;
  const n = s.imgs.length, g = 0.25, w = (12.13 - g * (n - 1)) / n;
  const ih = s.below ? (s.imgH || 3.55) : 6.8 - y;
  s.imgs.forEach((k, i) => drawImg(d, slide, k, MX + i * (w + g), y, w, ih));
  if (s.below) {
    const yb = y + ih + 0.12 + (s.capPad || 0), m = s.below.length, cw = (12.13 - g * (m - 1)) / m;
    s.below.forEach((it, i) => card(d, slide, it, MX + i * (cw + g), yb, cw, 6.8 - yb, { max: 14, min: 10, hSize: 14 }));
  }
};

// 阶梯（IRL 等）
R.ladder = (d, slide, s) => {
  let y = lead(d, slide, s);
  const n = s.levels.length, lw = s.side ? 7.4 : 12.13;
  const g = 0.06, hh = (6.8 - y - g * (n - 1)) / n;
  s.levels.forEach((lv, i) => {
    const k = n - 1 - i; // 顶部为最高级
    const yy = y + i * (hh + g);
    const indent = (k / (n - 1)) * 0; const w = lw * (0.55 + 0.45 * ((k + 1) / n));
    const col = k >= 6 ? "accent2" : k >= 3 ? "accent5" : "accent4";
    box(d, slide, MX, yy, w, hh, TINT[col]);
    T(d, slide, lv.h, MX + 0.1, yy, 2.3, hh, { fontSize: 12, bold: true, color: HEX[col], valign: "middle", margin: 0 });
    T(d, slide, lv.t, MX + 2.4, yy, w - 2.5, hh, { fit: [13, 9], color: HEX.dk1, valign: "middle", margin: 0 });
  });
  if (s.side) {
    const x = MX + lw + 0.3, w = 12.13 - lw - 0.3, m = s.side.length, gg = 0.2, h2 = (6.8 - y - gg * (m - 1)) / m;
    s.side.forEach((it, i) => card(d, slide, it, x, y + i * (h2 + gg), w, h2, { max: 15.5, min: 10, hSize: 15 }));
  }
};

// 光谱（如：自愿—动员—强制）
R.spectrum = (d, slide, s) => {
  let y = lead(d, slide, s);
  const n = s.bands.length, bw = 12.13 / n;
  s.bands.forEach((b, i) => {
    const x = MX + i * bw, col = b.color;
    slide.addShape(d.p.shapes.RECTANGLE, { x, y, w: bw, h: 0.55, fill: { color: HEX[col] }, line: { color: "FFFFFF", width: 1 } });
    T(d, slide, b.h, x, y, bw, 0.55, { fontSize: 14, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
    T(d, slide, b.t, x + 0.08, y + 0.62, bw - 0.16, 0.95, { fit: [13.5, 9.5], color: HEX.dk2, margin: 0 });
  });
  const yb = y + 1.7;
  if (s.below) {
    const m = s.below.length, g = 0.22, cw = (12.13 - g * (m - 1)) / m;
    s.below.forEach((it, i) => card(d, slide, it, MX + i * (cw + g), yb, cw, 6.8 - yb, { max: 15.5, min: 10, hSize: 15 }));
  }
};

// 循环图（反馈环）：节点围绕中心
R.cycle = (d, slide, s) => {
  let y = lead(d, slide, s);
  const cwid = s.side ? 6.4 : 12.13;
  const cx = MX + cwid / 2, cy = y + (6.8 - y) / 2;
  const rx = cwid / 2 - 1.15, ry = (6.8 - y) / 2 - 0.5;
  const n = s.nodes.length, bw = 2.1, bh = 0.85;
  if (s.center) {
    slide.addShape(d.p.shapes.OVAL, { x: cx - 1.25, y: cy - 0.6, w: 2.5, h: 1.2, fill: { color: HEX.dk1 }, line: { color: HEX.dk1 } });
    T(d, slide, s.center, cx - 1.0, cy - 0.45, 2.0, 0.9, { fit: [14, 9], bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
  }
  const pts = s.nodes.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  pts.forEach(([px, py], i) => {
    const [qx, qy] = pts[(i + 1) % n];
    const dx = qx - px, dy = qy - py, L = Math.hypot(dx, dy);
    const sx = px + (dx / L) * 0.95, sy = py + (dy / L) * 0.55, ex = qx - (dx / L) * 0.95, ey = qy - (dy / L) * 0.55;
    if (s.arrows !== false) arrow(d, slide, sx, sy, ex, ey, HEX.accent6, 1.5);
  });
  s.nodes.forEach((nd, i) => {
    const [px, py] = pts[i], col = nd.color || COLORS[i % 5];
    box(d, slide, px - bw / 2, py - bh / 2, bw, bh, TINT[col], { line: { color: HEX[col], width: 1 } });
    T(d, slide, nd.h, px - bw / 2 + 0.05, py - bh / 2 + 0.03, bw - 0.1, 0.36, { fit: [13, 10], bold: true, color: HEX[col], align: "center", margin: 0 });
    if (nd.t) T(d, slide, nd.t, px - bw / 2 + 0.05, py - bh / 2 + 0.38, bw - 0.1, bh - 0.42, { fit: [10.5, 8.5], color: HEX.dk1, align: "center", margin: 0 });
  });
  if (s.side) {
    const x = MX + cwid + 0.3, w = 12.13 - cwid - 0.3, m = s.side.length, g = 0.2, h2 = (6.8 - y - g * (m - 1)) / m;
    s.side.forEach((it, i) => card(d, slide, it, x, y + i * (h2 + g), w, h2, { max: 15.5, min: 10, hSize: 15 }));
  }
};

// 演化链：每阶段“解决了什么 / 留下了什么”
R.evolve = (d, slide, s) => {
  let y = lead(d, slide, s);
  const n = s.stages.length, g = 0.25, w = (12.13 - g * (n - 1)) / n;
  const h1 = 0.62, hb = (6.8 - y - h1 - 0.3) / 2;
  s.stages.forEach((st, i) => {
    const x = MX + i * (w + g);
    box(d, slide, x, y, w, h1, HEX.dk2);
    T(d, slide, st.h, x + 0.05, y, w - 0.1, h1, { fit: [13, 9.5], bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
    if (i < n - 1) arrow(d, slide, x + w + 0.02, y + h1 / 2, x + w + g - 0.02, y + h1 / 2, HEX.dk2, 1.5);
    box(d, slide, x, y + h1 + 0.15, w, hb, TINT.accent2);
    T(d, slide, [{ text: "解决\n", options: { bold: true, color: HEX.accent2, fontSize: 10.5 } }, { text: st.solved }], x + 0.06, y + h1 + 0.18, w - 0.12, hb - 0.06, { fit: [13.5, 8.5], color: HEX.dk1, margin: 0 });
    box(d, slide, x, y + h1 + 0.3 + hb, w, hb, TINT.accent1);
    T(d, slide, [{ text: "遗留\n", options: { bold: true, color: HEX.accent1, fontSize: 10.5 } }, { text: st.left }], x + 0.06, y + h1 + 0.33 + hb, w - 0.12, hb - 0.06, { fit: [13.5, 8.5], color: HEX.dk1, margin: 0 });
    if (false) arrow(d, slide, x + w - 0.1, y + h1 + 0.3 + hb + hb / 2, x + w + g + 0.1, y + h1 + 0.15 + hb / 2, "D9A39B", 1, {});
  });
};

// 故事地图
R.storymap = (d, slide, s) => {
  let y = lead(d, slide, s);
  const n = 7, g = 0.18, w = (12.13 - g * (n - 1)) / n;
  s.stages.forEach((st, i) => {
    const x = MX + i * (w + g), col = i === 6 ? "accent1" : COLORS[[1, 2, 4, 3, 5, 0, 0][i] % 6];
    slide.addShape(d.p.shapes.CHEVRON, { x, y, w: w + 0.12, h: 0.75, fill: { color: i === 6 ? HEX.accent1 : HEX.dk2 }, line: { color: "FFFFFF", width: 1 } });
    T(d, slide, `${STAGES[i]}\n${STAGES_EN[i]}`, x + 0.22, y, w - 0.25, 0.75, { fontSize: 11, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0, paraSpaceAfter: 0 });
    box(d, slide, x, y + 0.9, w, 2.15, i === 6 ? TINT.accent1 : TINT.lt2);
    T(d, slide, st.q, x + 0.07, y + 0.95, w - 0.14, 2.05, { fit: [14, 9.5], color: HEX.dk1, margin: 0 });
    box(d, slide, x, y + 3.18, w, 6.8 - y - 3.18, "FFFFFF", { line: { color: "D5D8DC", width: 0.75 } });
    T(d, slide, st.ch, x + 0.07, y + 3.23, w - 0.14, 6.8 - y - 3.28, { fit: [13, 8.5], color: HEX.dk2, margin: 0 });
  });
};

// 测验页（表格变体）
R.quiz = (d, slide, s) => {
  const rows = s.items.map((q, i) => [q.lvl, q.q, q.ref, q.a]);
  R.table(d, slide, Object.assign({}, s, { head: ["类型", "题目", "对应页", "参考答案与解释"], rows, colW: [1.05, 4.1, 0.85, 6.13], fontSize: s.fontSize || 10.5 }));
};

// 参考文献页
R.refs = (d, slide, s) => {
  const keys = s.keys;
  const lines = keys.map((k) => REFS[k].full);
  const half = Math.ceil(lines.length / 2);
  const cols = [lines.slice(0, half), lines.slice(half)];
  cols.forEach((col, c) => {
    const runs = col.map((t, i) => ({ text: t, options: { breakLine: i < col.length - 1 } }));
    T(d, slide, runs, MX + c * 6.18, 1.35, 5.95, 5.45, { fontSize: fit(col.join("\n"), 5.6, 5.3, 12.5, 8, 1.25, 0.6), color: HEX.dk1, paraSpaceAfter: 5, margin: 0 });
  });
};

// ---------- 演讲者备注 ----------
function notesText(s) {
  const n = s.notes || {};
  const out = [];
  const add = (k, v) => { if (v) out.push(`【${k}】${v}`); };
  add("教学目标", n.goal);
  add("零基础讲解", n.talk);
  add("关键术语", n.terms);
  add("数据与图表解读", n.data);
  add("为什么重要", n.why);
  const prev = s._prev ? `上一页「${s._prev.title}」` : "本页为开篇";
  const next = s._next ? `下一页「${s._next.title}」` : "本页为结尾";
  add("前后衔接", (n.link ? n.link + " " : "") + `${prev}；${next}。`);
  add("学术争议与证据局限", n.debate);
  add("可能的听众提问", n.qa);
  if (s.status) {
    const st = (Array.isArray(s.status) ? s.status : [s.status]).map((c) => `${STATUS[c].zh}（${STATUS[c].en}）`).join("、");
    add("本页知识状态", st);
  }
  if (s.src && s.src.length) add("参考文献", s.src.map((k) => (REFS[k] ? REFS[k].full : k)).join(" ｜ "));
  return out.join("\n\n");
}

let IMG = {};
function setImg(m) { IMG = m; }
function hasImg(k) { const im = IMG[k]; if (!im) return false; const f = path.join(__dirname, "..", "img", im.file); return fs.existsSync(f) && fs.statSync(f).size > 0; }

module.exports = { hasImg, IMGS: () => IMG, Deck, THEME, HEX, TINT, STATUS, STAGES, STAGES_EN, setRefs, setImg, fit, estHeight, R, T, box, card, chip, arrow, MX, W, H };
