// 导出可编辑 SVG：从同一份幻灯片规格中生成机制图、框架图与数据图
// 用法：node src/svg.js  → svg/*.svg
const fs = require("fs");
const path = require("path");
const REFS = require("./refs");
const { HEX, TINT, STAGES, STAGES_EN } = require("./lib");

const specs = [];
const fake = { add: (s) => (specs.push(s), s) };
require("./c1_front_history")(fake);
require("./c2_concepts_revolution_design")(fake);
require("./c3_mechanisms_praxis")(fake);
require("./c4_culture_spirit_methods_data")(fake);
require("./c5_meaning_appendix")(fake, REFS);
require("./c6_imperfect_logic")(fake);
require("./c7_images")(fake);
const { Deck } = require("./lib");
const ord = { specs }; Deck.prototype.order.call(ord); specs.length = 0; specs.push(...ord.specs);
const idx = {}; specs.forEach((s, i) => s.id && (idx[s.id] = i + 1));
const strip = (t) => String(t).replace(/§([\w-]+)§/g, (_, id) => idx[id]);

const OUT = path.join(__dirname, "..", "svg");
fs.mkdirSync(OUT, { recursive: true });
const esc = (t) => strip(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const COLS = ["accent1", "accent2", "accent5", "accent3", "accent4"];
const FONT = "Microsoft YaHei, PingFang SC, Noto Sans CJK SC, sans-serif";

// 简单的中文折行
function wrap(t, maxUnits) {
  const out = []; let line = "", u = 0;
  for (const ch of strip(t)) {
    const w = ch.codePointAt(0) > 0x2e80 ? 1 : 0.55;
    if (u + w > maxUnits) { out.push(line); line = ""; u = 0; }
    line += ch; u += w;
  }
  if (line) out.push(line);
  return out;
}
function text(x, y, t, size, color, maxUnits, weight = "normal", anchor = "start") {
  const lines = maxUnits ? wrap(t, maxUnits) : [strip(t)];
  return `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="#${color}" font-weight="${weight}" text-anchor="${anchor}">` +
    lines.map((l, i) => `<tspan x="${x}" dy="${i ? size * 1.3 : 0}">${esc(l)}</tspan>`).join("") + "</text>";
}
const head = (w, h, title, note) => `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">\n<defs><marker id="ar" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="#${HEX.dk2}"/></marker><marker id="arr" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="#${HEX.accent1}"/></marker></defs>\n<rect width="100%" height="100%" fill="#FFFFFF"/>\n` + text(30, 42, title, 24, HEX.dk1, 0, "bold") + text(30, h - 18, note, 12, HEX.accent6);
const files = [];
function save(name, svg) { fs.writeFileSync(path.join(OUT, name), svg + "\n</svg>\n"); files.push(name); }

function flowSVG(s, name) {
  const n = s.steps.length, W = 1400, gap = 34, bw = (W - 60 - gap * (n - 1)) / n, bh = 150, y = 80;
  let g = head(W, s.loop ? 340 : 290, s.title, "本文绘制 · 可编辑SVG · 来源见演示文稿第 " + (specs.indexOf(s) + 1) + " 页");
  s.steps.forEach((st, i) => {
    const x = 30 + i * (bw + gap), c = COLS[i % 5];
    g += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="#${TINT[c]}"/>`;
    g += text(x + 10, y + 26, `${i + 1}  ${st.h}`, 17, HEX[c], bw / 16, "bold");
    g += text(x + 10, y + 70, st.t || "", 14, HEX.dk1, (bw - 20) / 14);
    if (i < n - 1) g += `<line x1="${x + bw + 3}" y1="${y + bh / 2}" x2="${x + bw + gap - 3}" y2="${y + bh / 2}" stroke="#${HEX.dk2}" stroke-width="2" marker-end="url(#ar)"/>`;
  });
  if (s.loop) {
    const xl = 30 + (n - 1) * (bw + gap) + bw / 2, xf = 30 + bw / 2, yl = y + bh + 40;
    g += `<path d="M${xl},${y + bh} L${xl},${yl} L${xf},${yl} L${xf},${y + bh + 4}" fill="none" stroke="#${HEX.accent1}" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#arr)"/>`;
    g += text((xl + xf) / 2, yl + 24, s.loop, 14, HEX.accent1, 0, "bold", "middle");
  }
  save(name, g);
}
function cycleSVG(s, name) {
  const W = 1000, H = 760, cx = W / 2, cy = 400, rx = 340, ry = 270, n = s.nodes.length;
  let g = head(W, H, s.title, "本文绘制 · 可编辑SVG");
  const pts = s.nodes.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  if (s.arrows !== false) pts.forEach(([px, py], i) => { const [qx, qy] = pts[(i + 1) % n]; const dx = qx - px, dy = qy - py, L = Math.hypot(dx, dy); g += `<line x1="${px + dx / L * 110}" y1="${py + dy / L * 55}" x2="${qx - dx / L * 110}" y2="${qy - dy / L * 55}" stroke="#${HEX.accent6}" stroke-width="2" marker-end="url(#ar)"/>`; });
  if (s.center) { g += `<ellipse cx="${cx}" cy="${cy}" rx="130" ry="60" fill="#${HEX.dk1}"/>` + text(cx, cy + 6, s.center, 16, "FFFFFF", 0, "bold", "middle"); }
  s.nodes.forEach((nd, i) => { const [px, py] = pts[i], c = nd.color || COLS[i % 5]; g += `<rect x="${px - 105}" y="${py - 45}" width="210" height="90" rx="8" fill="#${TINT[c]}" stroke="#${HEX[c]}"/>` + text(px, py - 12, nd.h, 17, HEX[c], 0, "bold", "middle") + text(px, py + 16, nd.t || "", 13, HEX.dk1, 0, "normal", "middle"); });
  save(name, g);
}
function ladderSVG(s, name) {
  const W = 1100, n = s.levels.length, rh = 56, H = 120 + n * (rh + 8);
  let g = head(W, H, s.title, "本文提出的概念性研究工具（借鉴 NASA TRL, Mankins 1995），非公认测量标准");
  s.levels.forEach((lv, i) => { const k = n - 1 - i, w = 600 + 420 * ((k + 1) / n), c = k >= 6 ? "accent2" : k >= 3 ? "accent5" : "accent4", y = 70 + i * (rh + 8); g += `<rect x="30" y="${y}" width="${w}" height="${rh}" rx="6" fill="#${TINT[c]}"/>` + text(44, y + 34, lv.h, 16, HEX[c], 0, "bold") + text(300, y + 34, lv.t, 15, HEX.dk1); });
  save(name, g);
}
function storySVG(s, name) {
  const W = 1500, H = 300, n = 7, gap = 14, w = (W - 60 - gap * 6) / 7;
  let g = head(W, H, s.title, "本文绘制 · 叙事结构：问题→理念→结构→机制→实践→结果→文明意义");
  s.stages.forEach((st, i) => { const x = 30 + i * (w + gap); g += `<path d="M${x},70 L${x + w - 10},70 L${x + w + 8},105 L${x + w - 10},140 L${x},140 L${x + 18},105 z" fill="#${i === 6 ? HEX.accent1 : HEX.dk2}"/>` + text(x + w / 2 + 4, 100, STAGES[i], 17, "FFFFFF", 0, "bold", "middle") + text(x + w / 2 + 4, 122, STAGES_EN[i], 12, "FFFFFF", 0, "normal", "middle"); g += `<rect x="${x}" y="155" width="${w}" height="110" rx="6" fill="#${i === 6 ? TINT.accent1 : TINT.lt2}"/>` + text(x + 10, 182, st.q, 14, HEX.dk1, (w - 20) / 14); });
  save(name, g);
}
function spectrumSVG(s, name) {
  const W = 1400, H = 260, n = s.bands.length, bw = (W - 60) / n;
  let g = head(W, H, s.title, "本文绘制 · 同一实践可横跨多段");
  s.bands.forEach((b, i) => { const x = 30 + i * bw; g += `<rect x="${x}" y="70" width="${bw}" height="56" fill="#${HEX[b.color]}"/>` + text(x + bw / 2, 106, b.h, 18, "FFFFFF", 0, "bold", "middle") + text(x + 10, 155, b.t, 14, HEX.dk2, (bw - 20) / 14); });
  save(name, g);
}
function chartSVG(s, name) {
  const c = s.chart, W = 1000, H = 560, x0 = 90, y0 = 80, pw = W - 140, ph = H - 190;
  const vals = c.series.flatMap((se) => se.values), raw = Math.max(...vals, 0) - Math.min(...vals, 0);
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find((k) => raw / k <= 6);
  const max = Math.ceil(Math.max(...vals, 0) / step) * step, min = Math.floor(Math.min(...vals, 0) / step) * step;
  const sy = (v) => y0 + ph * (max - v) / (max - min || 1);
  let g = head(W, H, c.title, "根据公开数据重绘 · 来源见演示文稿第 " + (specs.indexOf(s) + 1) + " 页与 data/ 目录 CSV");
  for (let v = min; v <= max + 1e-9; v += step) { const yy = sy(v); g += `<line x1="${x0}" y1="${yy}" x2="${x0 + pw}" y2="${yy}" stroke="#E3E5E8"/>` + text(x0 - 10, yy + 4, String(v), 12, HEX.dk2, 0, "normal", "end"); }
  g += `<line x1="${x0}" y1="${sy(0)}" x2="${x0 + pw}" y2="${sy(0)}" stroke="#${HEX.dk2}"/>` + text(30, y0 - 12, c.unit || "", 12, HEX.dk2);
  const m = c.labels.length, ns = c.series.length, slot = pw / m, bw = slot * 0.7 / ns;
  const colors = c.colors || [HEX.accent1, HEX.accent2];
  c.labels.forEach((lab, i) => {
    c.series.forEach((se, j) => { const v = se.values[i], x = x0 + i * slot + slot * 0.15 + j * bw, yt = sy(Math.max(v, 0)), hh = Math.abs(sy(v) - sy(0)); g += `<rect x="${x}" y="${yt}" width="${bw - 2}" height="${hh}" fill="#${colors[j % colors.length]}"/>` + text(x + bw / 2, v >= 0 ? yt - 5 : yt + hh + 14, String(v), 11, HEX.dk2, 0, "normal", "middle"); });
    g += text(x0 + i * slot + slot / 2, y0 + ph + 22, lab, 12, HEX.dk2, 0, "normal", "middle");
  });
  if (ns > 1) c.series.forEach((se, j) => { g += `<rect x="${x0 + j * 160}" y="${H - 70}" width="14" height="14" fill="#${colors[j]}"/>` + text(x0 + j * 160 + 20, H - 58, se.name, 13, HEX.dk2); });
  save(name, g);
}

function argmapSVG(s, name) {
  const W = 1500, H = 560, n = s.cols.length, g = 50, tot = (s.colW || s.cols.map(() => 1)).reduce((a, b) => a + b, 0);
  let g2 = head(W, H, s.title, "本文绘制的论证结构 · 可编辑SVG");
  let x = 30;
  s.cols.forEach((c, ci) => {
    const w = ((W - 60 - g * (n - 1)) * (s.colW ? s.colW[ci] : 1)) / tot, col = c.color || COLS[ci % 5];
    g2 += text(x, 82, c.h, 17, HEX[col], 0, "bold");
    const m = c.items.length, top = 96, gg = 12, hh = (H - 60 - top - gg * (m - 1)) / m;
    c.items.forEach((it, i) => { const y = top + i * (hh + gg); g2 += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="8" fill="#${TINT[col]}"/>` + text(x + 10, y + 24, it.h, 15, HEX[col], (w - 20) / 15, "bold") + text(x + 10, y + 50, it.t, 13, HEX.dk1, (w - 20) / 13); });
    if (ci < n - 1) g2 += `<line x1="${x + w + 6}" y1="${(top + H - 60) / 2}" x2="${x + w + g - 6}" y2="${(top + H - 60) / 2}" stroke="#${HEX.dk2}" stroke-width="2.5" marker-end="url(#ar)"/>`;
    x += w + g;
  });
  save(name, g2);
}
const pick = (pred) => specs.filter(pred);
let fi = 0;
const slug = (s) => String(++fi).padStart(2, "0") + "_" + strip(s.title).replace(/[：:？?，,、（）()“”"\s／/—–\-·]+/g, "_").replace(/_+$/, "").slice(0, 28) + ".svg";
pick((s) => s.type === "storymap").forEach((s) => storySVG(s, slug(s)));
pick((s) => s.type === "argmap").forEach((s) => argmapSVG(s, slug(s)));
pick((s) => s.type === "flow").forEach((s) => flowSVG(s, slug(s)));
pick((s) => s.type === "cycle").forEach((s) => cycleSVG(s, slug(s)));
pick((s) => s.type === "ladder").forEach((s) => ladderSVG(s, slug(s)));
pick((s) => s.type === "spectrum").forEach((s) => spectrumSVG(s, slug(s)));
pick((s) => s.type === "chart").forEach((s) => chartSVG(s, slug(s)));
console.log(files.length, "SVG files →", OUT);

// 数据 CSV
const D = path.join(__dirname, "..", "data");
pick((s) => s.type === "chart").forEach((s, i) => {
  const c = s.chart;
  const rows = [["label", ...c.series.map((x) => x.name)].join(",")].concat(c.labels.map((l, k) => [l, ...c.series.map((x) => x.values[k])].join(",")));
  const meta = `# ${strip(c.title)}\n# 单位: ${c.unit || ""}\n# 来源: ${(s.src || []).map((k) => REFS[k].full).join(" | ")}\n# 核验状态: 见 evidence_appendix.md\n`;
  fs.writeFileSync(path.join(D, `chart${i + 1}_${["gdp", "basic_edu", "higher_edu"][i] || i}.csv`), meta + rows.join("\n") + "\n");
});
