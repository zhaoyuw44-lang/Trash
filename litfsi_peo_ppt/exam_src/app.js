// ===================== assembly =====================
const SEC_OF = {}; SECTIONS.forEach(([k, , sl]) => sl.forEach((n) => (SEC_OF[n] = k)));
const SECNAME = Object.fromEntries(SECTIONS.map(([k, n]) => [k, n]));
const BANK = [...LEGACY.map((q) => (GEN[q.id] ? { ...q, gen: GEN[q.id] } : q)), ...NEW].map((q) => ({ ...q, sec: SEC_OF[q.s] }));
const BY_ID = Object.fromEntries(BANK.map((q) => [q.id, q]));
const CONTENT_SLIDES = SECTIONS.flatMap(([, , sl]) => sl);
const kindLabel = { single: "One answer", multi: "Select all", num: "Calculate", order: "Put in order", short: "Explain in your words" };

// ===================== storage =====================
const KEY = "peo-litfsi-mastery-v2";
let store = { box: {}, attempts: [] };
try { const raw = JSON.parse(localStorage.getItem(KEY) || "null"); if (raw && typeof raw === "object") store = { box: raw.box || {}, attempts: raw.attempts || [] }; } catch (e) {}
try { // carry over v1 progress once
  if (!Object.keys(store.box).length) { const old = JSON.parse(localStorage.getItem("peo-litfsi-exam-v1") || "null"); if (old) Object.keys(old).forEach((id) => { if (old[id] && old[id].last && BY_ID[id]) store.box[id] = 1; }); }
} catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const boxOf = (id) => store.box[id] || 0;
const MASTER = 3;
function updateBox(id, ok, hinted) { const b = boxOf(id); store.box[id] = ok ? (hinted ? b : Math.min(MASTER, b + 1)) : 0; save(); }

// ===================== helpers =====================
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const R = { pick: (a) => a[Math.floor(Math.random() * a.length)] };
const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
function shuffledOrder(n) { let o; do { o = shuffle([...Array(n).keys()]); } while (n > 1 && o.every((v, i) => v === i)); return o; }
function parseNum(str) {
  let s = String(str ?? "").trim().replace(/[−–]/g, "-").replace(/,/g, ".").replace(/\s+/g, "");
  const m = s.match(/^([+-]?[\d.]+)(?:[x×*·]10\^?([+-]?\d+))$/i);
  if (m) return parseFloat(m[1]) * Math.pow(10, parseInt(m[2], 10));
  if (/^[+-]?[\d.]+(e[+-]?\d+)?$/i.test(s)) return parseFloat(s);
  return NaN;
}
const pct = (x) => Math.round(x * 100);
const fmtTime = (s) => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), r = s % 60; return `${m}:${String(r).padStart(2, "0")}`; };
const slideTitle = (n) => (SLIDES[n] ? SLIDES[n][0] : `Slide ${n}`);

// ===================== question instances =====================
function makeInst(q) {
  const base = { ...q };
  if (q.gen) Object.assign(base, q.gen(R));
  const inst = { id: q.id, q: base, sel: null, val: "", text: "", order: null, marks: null, touched: false, flagged: false, checked: false, hinted: false };
  if (base.type === "single" || base.type === "multi") { inst.perm = shuffle(base.o.map((_, i) => i)); if (base.type === "multi") inst.sel = []; }
  if (base.type === "order") inst.order = shuffledOrder(base.items.length);
  if (base.type === "short") inst.marks = base.points.map(() => false);
  return inst;
}
function answered(inst) {
  const t = inst.q.type;
  if (t === "single") return inst.sel !== null;
  if (t === "multi") return inst.sel.length > 0;
  if (t === "num") return inst.val.trim() !== "";
  if (t === "order") return inst.touched;
  return inst.text.trim().length > 0;
}
function score(inst) {
  const q = inst.q;
  if (q.type === "single") return inst.sel === q.a ? 1 : 0;
  if (q.type === "multi") { const r = inst.sel.filter((i) => q.a.includes(i)).length, w = inst.sel.filter((i) => !q.a.includes(i)).length; return Math.max(0, (r - w) / q.a.length); }
  if (q.type === "order") return inst.order.filter((v, i) => v === i).length / inst.order.length;
  if (q.type === "num") { const v = parseNum(inst.val); if (!isFinite(v)) return 0; return (q.rel ? Math.abs(v - q.ans) <= q.rel * Math.abs(q.ans) : Math.abs(v - q.ans) <= q.tol) ? 1 : 0; }
  return inst.marks.filter(Boolean).length / inst.marks.length;
}
const grade = (x) => (x >= 0.999 ? "good" : x > 0 ? "part" : "bad");
function correctText(q) {
  if (q.type === "single") return q.o[q.a];
  if (q.type === "multi") return q.a.map((i) => q.o[i]).join(" · ");
  if (q.type === "order") return q.items.map((t, i) => `${i + 1}. ${t}`).join("   ");
  if (q.type === "num") return q.fmt;
  return q.model;
}
function yourText(inst) {
  const q = inst.q;
  if (!answered(inst)) return "— no answer —";
  if (q.type === "single") return q.o[inst.sel];
  if (q.type === "multi") return inst.sel.map((i) => q.o[i]).join(" · ");
  if (q.type === "order") return inst.order.map((v, i) => `${i + 1}. ${q.items[v]}`).join("   ");
  if (q.type === "num") return `${inst.val} ${q.unit || ""}`;
  return inst.text;
}

// Render a question body. mode: "edit" (answering) or "reveal" (show correctness)
function qBody(inst, mode) {
  const q = inst.q, reveal = mode === "reveal";
  let h = "";
  if (q.fig && FIGS[q.fig]) h += `<div class="fig" role="img" aria-label="Figure from the deck">${FIGS[q.fig]}</div>`;
  if (q.type === "single" || q.type === "multi") {
    h += `<div class="opts" role="group" aria-label="Answer options">` + inst.perm.map((oi, d) => {
      const on = q.type === "single" ? inst.sel === oi : inst.sel.includes(oi);
      let cls = "";
      if (reveal) { const ok = q.type === "single" ? q.a === oi : q.a.includes(oi); if (ok) cls = "right"; else if (on) cls = "wrong"; }
      const key = q.type === "single" ? String.fromCharCode(65 + d) : on ? "✓" : String(d + 1);
      return `<button class="opt ${cls}" data-opt="${oi}" aria-pressed="${on}" ${reveal ? "disabled" : ""}><span class="key">${key}</span><span>${esc(q.o[oi])}</span></button>`;
    }).join("") + `</div>`;
  } else if (q.type === "num") {
    const cls = reveal ? (score(inst) ? "right" : "wrong") : "";
    h += `<div class="numrow"><label class="unit" for="num-${inst.id}">Your answer</label><input id="num-${inst.id}" class="${cls}" data-num inputmode="decimal" autocomplete="off" value="${esc(inst.val)}" placeholder="e.g. 0.25 or 1.3e-4" ${reveal ? "disabled" : ""}><span class="unit">${esc(q.unit || "")}</span></div>`;
  } else if (q.type === "order") {
    h += `<p class="hint">Use the arrows to move each item.</p><ol class="order">` + inst.order.map((v, p) => {
      const cls = reveal ? (v === p ? "right" : "wrong") : "";
      return `<li class="${cls}"><span class="n">${p + 1}</span><span>${esc(q.items[v])}</span><span class="mv"><button data-mv="${p}" data-d="-1" aria-label="Move up" ${p === 0 || reveal ? "disabled" : ""}>↑</button><button data-mv="${p}" data-d="1" aria-label="Move down" ${p === inst.order.length - 1 || reveal ? "disabled" : ""}>↓</button></span></li>`;
    }).join("") + `</ol>`;
  } else {
    h += `<label class="small muted" for="txt-${inst.id}">Write from memory first — you will compare with a model answer.</label><textarea class="txt" id="txt-${inst.id}" data-txt ${reveal ? "disabled" : ""}>${esc(inst.text)}</textarea>`;
  }
  return h;
}
// Self-marking block for "short" items
function markBlock(inst) {
  const q = inst.q;
  return `<div class="model"><b>Model answer</b><p>${esc(q.model)}</p><div class="points"><span class="small muted">Tick each key point your answer covered:</span>` +
    q.points.map((p, i) => `<label class="chk"><input type="checkbox" data-mark="${i}" ${inst.marks[i] ? "checked" : ""}> ${esc(p)}</label>`).join("") + `</div></div>`;
}
// Wire inputs of a rendered question to its instance; onChange is called after any edit
function bindBody(root, inst, onChange) {
  root.querySelectorAll("[data-opt]").forEach((b) => (b.onclick = () => {
    const i = +b.dataset.opt;
    if (inst.q.type === "single") inst.sel = i; else inst.sel = inst.sel.includes(i) ? inst.sel.filter((x) => x !== i) : [...inst.sel, i];
    onChange(true);
  }));
  const num = root.querySelector("[data-num]"); if (num) num.oninput = () => { inst.val = num.value; onChange(false); };
  const txt = root.querySelector("[data-txt]"); if (txt) txt.oninput = () => { inst.text = txt.value; onChange(false); };
  root.querySelectorAll("[data-mv]").forEach((b) => (b.onclick = () => {
    const p = +b.dataset.mv, d = +b.dataset.d; [inst.order[p], inst.order[p + d]] = [inst.order[p + d], inst.order[p]]; inst.touched = true; onChange(true);
    const again = root.querySelector(`[data-mv="${p + d}"][data-d="${d}"]`) || root.querySelector(`[data-mv="${p + d}"]`); if (again && !again.disabled) again.focus();
  }));
  root.querySelectorAll("[data-mark]").forEach((c) => (c.onchange = () => { inst.marks[+c.dataset.mark] = c.checked; onChange(false); }));
}
const qHead = (inst, extra = "") => `<div class="qhead"><span class="chip">${esc(SECNAME[inst.q.sec])}</span><span class="chip slide">Slide ${inst.q.s}</span><span class="chip kind">${kindLabel[inst.q.type]}</span>${extra}</div><p class="stem">${esc(inst.q.q)}</p>`;
const keyIdea = (s) => `<div class="keyidea"><span class="lbl">Key idea · slide ${s} · ${esc(slideTitle(s))}</span><p>${esc(SLIDES[s] ? SLIDES[s][1] : "")}</p></div>`;

// ===================== app shell =====================
let VIEW = "exam";
const main = () => $("#main");
document.querySelectorAll(".tab").forEach((t) => (t.onclick = () => { if (EX && EX.phase === "run" && t.dataset.view !== "exam") { stopTimer(); } VIEW = t.dataset.view; render(); }));
function setTabs() { document.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.view === VIEW))); }
function render() { setTabs(); if (VIEW === "exam" && EX && EX.phase === "run" && !timerId) startTimer(); if (VIEW === "exam") renderExam(); else if (VIEW === "drill") renderDrill(); else renderHistory(); }

// ===================== FINAL EXAM =====================
let EX = null, timerId = null;
function buildFull() {
  const items = [];
  CONTENT_SLIDES.forEach((n) => { const pool = BANK.filter((q) => q.s === n); if (pool.length) items.push(makeInst(R.pick(pool))); });
  return items;
}
function buildSection(k) {
  const pool = BANK.filter((q) => q.sec === k);
  const pick = shuffle(pool).slice(0, Math.min(20, pool.length)).sort((a, b) => a.s - b.s);
  return pick.map(makeInst);
}
function startExam(kind, sec, timed) {
  const items = kind === "full" ? buildFull() : buildSection(sec);
  EX = { kind, sec, items, idx: 0, phase: "run", start: Date.now(), limit: timed ? (kind === "full" ? 75 : 25) * 60 : 0, confirm: false, filter: "all" };
  startTimer(); render(); window.scrollTo(0, 0);
}
function elapsed() { return (Date.now() - EX.start) / 1000; }
function startTimer() { stopTimer(); timerId = setInterval(() => { if (!EX || EX.phase !== "run") return stopTimer(); if (EX.limit && elapsed() >= EX.limit) { submitExam(true); return; } const t = $("#timer"); if (t) paintTimer(t); }, 1000); }
function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }
function paintTimer(el) { if (EX.limit) { const left = EX.limit - elapsed(); el.innerHTML = `time left <b>${fmtTime(left)}</b>`; el.classList.toggle("low", left < 300); } else el.innerHTML = `elapsed <b>${fmtTime(elapsed())}</b>`; }

function renderExam() {
  if (!EX) return renderExamHome();
  if (EX.phase === "run") return renderExamRun();
  if (EX.phase === "mark") return renderExamMark();
  return renderExamReport();
}
function renderExamHome() {
  const n = CONTENT_SLIDES.filter((s) => BANK.some((q) => q.s === s)).length;
  const last = store.attempts[store.attempts.length - 1];
  main().innerHTML = `<section class="panel">
    <h2>Final exam</h2>
    <p class="muted">Answer without hints; everything is graded when you submit. Calculations use fresh numbers every attempt, and open questions are marked by you against model key points.</p>
    <div class="grid2">
      <div class="choice"><h3>Full exam · every slide</h3><p>${n} questions, one drawn from each content slide (2–49), in deck order. Allow about 75 minutes.</p>
        <label class="chk"><input type="checkbox" id="full-timed" checked> 75-minute time limit</label>
        <div><button class="btn primary" id="start-full">Start full exam</button></div></div>
      <div class="choice"><h3>Section exam</h3><p>Up to 20 questions from one section of the deck. Allow about 25 minutes.</p>
        <select id="sec-pick" aria-label="Section">${SECTIONS.map(([k, name]) => `<option value="${k}">${esc(name)} (${BANK.filter((q) => q.sec === k).length})</option>`).join("")}</select>
        <label class="chk"><input type="checkbox" id="sec-timed"> 25-minute time limit</label>
        <div><button class="btn" id="start-sec">Start section exam</button></div></div>
    </div>
    ${last ? `<div class="restudy"><span class="eyebrow">Last attempt · ${new Date(last.t).toLocaleString()} · ${esc(last.label)} · ${last.pct}%</span>
      ${last.weak && last.weak.length ? `<p class="small muted">Slides to restudy: ${last.weak.map((s) => `<b>${s}</b>`).join(", ")}</p>` : `<p class="small muted">No weak slides in your last attempt.</p>`}</div>` : ""}
  </section>`;
  $("#start-full").onclick = () => startExam("full", null, $("#full-timed").checked);
  $("#start-sec").onclick = () => startExam("section", $("#sec-pick").value, $("#sec-timed").checked);
}
function renderExamRun() {
  const inst = EX.items[EX.idx], nAns = EX.items.filter(answered).length, last = EX.idx === EX.items.length - 1;
  main().innerHTML = `
    <div class="bar-sticky">
      <div class="status"><span><b>${esc(EX.kind === "full" ? "Full exam" : SECNAME[EX.sec])}</b></span><span>Q <b>${EX.idx + 1}</b>/${EX.items.length}</span>
        <span class="track" aria-hidden="true"><i style="width:${(nAns / EX.items.length) * 100}%"></i></span><span>answered <b>${nAns}</b></span><span class="timer" id="timer"></span></div>
      <div class="nav" aria-label="Question navigator">${EX.items.map((it, i) => `<button data-go="${i}" class="${answered(it) ? "ans" : ""} ${i === EX.idx ? "cur" : ""} ${it.flagged ? "flag" : ""}" aria-label="Question ${i + 1}${answered(it) ? ", answered" : ""}${it.flagged ? ", flagged" : ""}">${i + 1}</button>`).join("")}</div>
    </div>
    <section class="panel" id="qpanel">
      ${qHead(inst)}
      <div id="qbody">${qBody(inst, "edit")}</div>
      ${EX.confirm ? `<div class="confirm"><span>${EX.items.length - nAns} question${EX.items.length - nAns === 1 ? "" : "s"} unanswered. Submit anyway?</span><span class="grp row"><button class="btn" id="keep">Keep working</button><button class="btn li" id="really">Submit now</button></span></div>` : ""}
      <div class="actions"><div class="grp"><button class="btn" id="prev" ${EX.idx === 0 ? "disabled" : ""}>Previous</button><button class="btn ghost" id="flag">${inst.flagged ? "Unflag" : "Flag for review"}</button></div>
        <div class="grp">${last ? "" : `<button class="btn primary" id="next">Next</button>`}<button class="btn li" id="submit">Submit exam</button></div></div>
    </section>`;
  paintTimer($("#timer"));
  bindBody($("#qbody"), inst, (rerender) => { if (rerender) { const y = window.scrollY; renderExamRun(); window.scrollTo(0, y); } else refreshNav(); });
  document.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => { EX.idx = +b.dataset.go; EX.confirm = false; renderExamRun(); }));
  const on = (id, fn) => { const el = $("#" + id); if (el) el.onclick = fn; };
  on("prev", () => { EX.idx--; EX.confirm = false; renderExamRun(); });
  on("next", () => { EX.idx++; EX.confirm = false; renderExamRun(); });
  on("flag", () => { inst.flagged = !inst.flagged; renderExamRun(); });
  on("submit", () => { if (EX.items.every(answered)) submitExam(false); else { EX.confirm = true; renderExamRun(); } });
  on("keep", () => { EX.confirm = false; const i = EX.items.findIndex((x) => !answered(x)); if (i >= 0) EX.idx = i; renderExamRun(); });
  on("really", () => submitExam(false));
}
function refreshNav() {
  document.querySelectorAll("[data-go]").forEach((b) => { const it = EX.items[+b.dataset.go]; b.classList.toggle("ans", answered(it)); });
  const n = EX.items.filter(answered).length; const tr = $(".track > i"); if (tr) tr.style.width = `${(n / EX.items.length) * 100}%`;
}
function submitExam(timeUp) {
  stopTimer(); EX.used = elapsed(); EX.timeUp = timeUp; EX.confirm = false;
  EX.phase = EX.items.some((it) => it.q.type === "short" && answered(it)) ? "mark" : "report";
  if (EX.phase === "report") finishExam(); else render();
  window.scrollTo(0, 0);
}
function renderExamMark() {
  const shorts = EX.items.filter((it) => it.q.type === "short" && answered(it));
  main().innerHTML = `<section class="panel"><h2>Mark your written answers</h2>
    <p class="muted">${EX.timeUp ? "Time is up. " : ""}For each open question, compare your answer with the model and tick the key points you actually covered. Be strict: a point counts only if your answer states it.</p></section>
    ${shorts.map((it, i) => `<section class="panel" data-si="${i}">${qHead(it)}<div class="yours">${esc(it.text)}</div>${markBlock(it)}</section>`).join("")}
    <div class="actions"><span></span><button class="btn primary" id="tomark">See my results</button></div>`;
  shorts.forEach((it, i) => bindBody($(`[data-si="${i}"]`), it, () => {}));
  $("#tomark").onclick = () => { finishExam(); window.scrollTo(0, 0); };
}
function finishExam() {
  EX.phase = "report";
  EX.items.forEach((it) => { it.sc = score(it); updateBox(it.id, it.sc >= 0.75, false); });
  const tot = EX.items.reduce((a, it) => a + it.sc, 0) / EX.items.length;
  const secs = {}; EX.items.forEach((it) => { const k = it.q.sec; secs[k] = secs[k] || [0, 0]; secs[k][0] += it.sc; secs[k][1]++; });
  const weak = [...new Set(EX.items.filter((it) => it.sc < 0.75).map((it) => it.q.s))].sort((a, b) => a - b);
  EX.result = { pct: pct(tot), secs, weak };
  store.attempts.push({ t: Date.now(), kind: EX.kind, label: EX.kind === "full" ? "Full exam" : SECNAME[EX.sec], pct: pct(tot), n: EX.items.length, mins: Math.round(EX.used / 60), secs: Object.fromEntries(Object.entries(secs).map(([k, v]) => [k, Math.round((v[0] / v[1]) * 100)])), weak });
  save(); render();
}
function renderExamReport() {
  const r = EX.result, prev = store.attempts.filter((a) => a.kind === EX.kind && (EX.kind === "full" || a.label === SECNAME[EX.sec]));
  const before = prev.length > 1 ? prev[prev.length - 2].pct : null;
  const verdict = r.pct >= 85 ? "Mastery level. Keep it there with a drill session every few days." : r.pct >= 65 ? "Solid base. Restudy the slides below, then drill them until they turn green." : "Not yet. Work through the restudy list, drill each section, then retake.";
  const items = EX.items.map((it, i) => ({ it, i })).filter(({ it }) => EX.filter === "all" || it.sc < 0.999);
  main().innerHTML = `<section class="panel">
    <span class="eyebrow">${esc(EX.kind === "full" ? "Full exam" : SECNAME[EX.sec])} · ${EX.items.length} questions · ${Math.round(EX.used / 60)} min${EX.timeUp ? " · time ran out" : ""}</span>
    <div class="score"><span class="big">${r.pct}%</span><span class="muted">${before !== null ? `previous ${before}% · ` : ""}${esc(verdict)}</span></div>
    <div class="breakdown">${SECTIONS.filter(([k]) => r.secs[k]).map(([k, name]) => { const v = r.secs[k], p = pct(v[0] / v[1]); return `<div class="brow"><span>${esc(name)}</span><span class="bar"><i style="width:${p}%"></i></span><span class="v">${p}%</span></div>`; }).join("")}</div>
    <div class="actions"><div class="grp"><button class="btn primary" id="drillweak" ${r.weak.length ? "" : "disabled"}>Drill my weak slides</button><button class="btn" id="retake">Retake with new questions</button></div><button class="btn ghost" id="home">Exam home</button></div>
  </section>
  ${r.weak.length ? `<section class="panel"><h2>Slides to restudy</h2><div class="restudy">${r.weak.map((s) => `<div class="item"><b>Slide ${s} · ${esc(slideTitle(s))}</b><span class="small">${esc(SLIDES[s] ? SLIDES[s][1] : "")}</span></div>`).join("")}</div></section>` : ""}
  <section class="panel"><div class="row between"><h2>Every answer</h2><span class="row"><label class="chk"><input type="radio" name="flt" value="all" ${EX.filter === "all" ? "checked" : ""}> all</label><label class="chk"><input type="radio" name="flt" value="miss" ${EX.filter !== "all" ? "checked" : ""}> missed only</label></span></div>
    <div class="nav">${EX.items.map((it, i) => `<button data-jump="${i}" class="r-${grade(it.sc)}" aria-label="Question ${i + 1}, ${grade(it.sc)}">${i + 1}</button>`).join("")}</div>
    <div class="review">${items.map(({ it, i }) => { const g = grade(it.sc); return `<div class="item" id="rv-${i}">
      <span class="mark ${g}">Q${i + 1} · slide ${it.q.s} · ${g === "good" ? "correct" : g === "part" ? `partly right (${pct(it.sc)}%)` : "missed"}</span>
      <span class="q">${esc(it.q.q)}</span>
      <p><span class="muted">You:</span> ${esc(yourText(it))}</p>
      ${g !== "good" ? `<p><span class="muted">Answer:</span> ${esc(correctText(it.q))}</p>` : ""}
      ${it.q.e ? `<p class="muted">${esc(it.q.e)}</p>` : ""}</div>`; }).join("") || `<p class="muted">Nothing missed.</p>`}</div></section>`;
  $("#retake").onclick = () => startExam(EX.kind, EX.sec, !!EX.limit);
  $("#home").onclick = () => { EX = null; render(); };
  $("#drillweak").onclick = () => { DR = newDrill(new Set(r.weak.map((s) => SEC_OF[s])), r.weak); VIEW = "drill"; render(); };
  document.querySelectorAll('input[name="flt"]').forEach((x) => (x.onchange = () => { EX.filter = x.value; renderExamReport(); }));
  document.querySelectorAll("[data-jump]").forEach((b) => (b.onclick = () => { if (EX.filter !== "all") { EX.filter = "all"; renderExamReport(); } const el = $("#rv-" + b.dataset.jump); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); }));
}

// ===================== MASTERY DRILL =====================
let DR = null;
function newDrill(secs, slides) { return { secs, slides: slides || null, cur: null, recent: [], n: 0, right: 0, phase: "pick" }; }
function drillPool() { return BANK.filter((q) => DR.secs.has(q.sec) && (!DR.slides || DR.slides.includes(q.s))); }
function nextDrillItem() {
  const pool = drillPool().filter((q) => boxOf(q.id) < MASTER);
  if (!pool.length) return null;
  const fresh = pool.filter((q) => !DR.recent.includes(q.id));
  const cand = (fresh.length ? fresh : pool);
  const minBox = Math.min(...cand.map((q) => boxOf(q.id)));
  const low = cand.filter((q) => boxOf(q.id) <= minBox + 1);
  return makeInst(R.pick(low));
}
function masteryOf(filter) { const qs = BANK.filter(filter); const m = qs.filter((q) => boxOf(q.id) >= MASTER).length; return { m, n: qs.length, p: qs.length ? m / qs.length : 0 }; }
function renderDrill() {
  if (!DR) DR = newDrill(new Set(SECTIONS.map(([k]) => k)));
  const all = masteryOf(() => true);
  const head = `<section class="panel"><div class="row between"><h2>Mastery drill</h2><span class="chip box">${all.m}/${all.n} mastered · ${pct(all.p)}%</span></div>
    <p class="muted">Spaced repetition: an item is mastered after ${MASTER} correct answers in a row (calculations change numbers each time). A wrong answer sends it back to the start, so weak points come back until they stick.</p>
    <div class="breakdown">${SECTIONS.map(([k, name]) => { const s = masteryOf((q) => q.sec === k); return `<label class="brow"><span class="row"><input type="checkbox" data-sec="${k}" ${DR.secs.has(k) ? "checked" : ""}> ${esc(name)}</span><span class="bar li"><i style="width:${pct(s.p)}%"></i></span><span class="v">${s.m}/${s.n}</span></label>`; }).join("")}</div>
    ${DR.slides ? `<p class="small muted">Focused on your weak slides: ${DR.slides.join(", ")}. <button class="link" id="unfocus">Drill whole sections instead</button></p>` : ""}
  </section>`;
  if (DR.phase === "pick" || !DR.cur) { DR.cur = nextDrillItem(); DR.phase = "answer"; }
  if (!DR.cur) { main().innerHTML = head + `<section class="panel empty"><h2>Everything here is mastered</h2><p>Pick more sections above, or take the full exam to check retention.</p></section>`; bindDrillHead(); return; }
  const it = DR.cur, q = it.q, b = boxOf(it.id);
  let fb = "";
  if (DR.phase === "mark") fb = `<div class="yours">${esc(it.text)}</div>${markBlock(it)}`;
  if (DR.phase === "done") {
    const g = grade(it.sc);
    fb = `<div class="feedback ${g}"><span class="verdict">${g === "good" ? "Correct" : g === "part" ? `Partly right (${pct(it.sc)}%)` : "Not yet"}${it.hinted && it.sc >= 0.75 ? " — used the hint, so it stays at the same level" : ""}</span>
      ${q.type === "short" ? `<p><b>Model answer:</b> ${esc(q.model)}</p>` : g !== "good" ? `<p class="ans">Answer: ${esc(correctText(q))}</p>` : ""}${q.e ? `<p>${esc(q.e)}</p>` : ""}</div>${keyIdea(q.s)}`;
  }
  const hintBlock = it.hinted && DR.phase === "answer" ? keyIdea(q.s) : "";
  const primary = DR.phase === "answer" ? `<button class="btn primary" id="check" ${answered(it) ? "" : "disabled"}>${q.type === "short" ? "Compare with model" : "Check"}</button>`
    : DR.phase === "mark" ? `<button class="btn primary" id="savemark">Save my mark</button>` : `<button class="btn primary" id="dnext">Next question</button>`;
  main().innerHTML = head + `<section class="panel" id="dpanel">
    ${qHead(it, `<span class="chip box">level ${b}/${MASTER}</span>`)}
    <div id="dbody">${qBody(it, DR.phase === "done" && q.type !== "short" ? "reveal" : DR.phase === "answer" ? "edit" : "reveal")}</div>
    ${hintBlock}${fb}
    <div class="actions"><div class="grp">${DR.phase === "answer" && !it.hinted ? `<button class="btn ghost" id="hint">Show the slide's key idea</button>` : ""}<span class="small muted">this session ${DR.right}/${DR.n}</span></div><div class="grp">${primary}</div></div>
  </section>`;
  bindDrillHead();
  bindBody($("#dpanel"), it, (rr) => { if (DR.phase === "answer") { if (rr) renderDrill(); else { const c = $("#check"); if (c) c.disabled = !answered(it); } } });
  const on = (id, fn) => { const el = $("#" + id); if (el) el.onclick = fn; };
  on("hint", () => { it.hinted = true; renderDrill(); });
  on("check", () => { if (!answered(it)) return; if (q.type === "short") { DR.phase = "mark"; renderDrill(); return; } finishDrillItem(); });
  on("savemark", finishDrillItem);
  on("dnext", () => { DR.phase = "pick"; renderDrill(); const p = $("#dpanel"); if (p) p.scrollIntoView({ block: "nearest" }); });
}
function finishDrillItem() {
  const it = DR.cur; it.sc = score(it); const ok = it.sc >= 0.75;
  updateBox(it.id, ok, it.hinted); DR.n++; if (ok) DR.right++;
  DR.recent = [it.id, ...DR.recent].slice(0, 4); DR.phase = "done"; renderDrill();
}
function bindDrillHead() {
  document.querySelectorAll("[data-sec]").forEach((c) => (c.onchange = () => { if (c.checked) DR.secs.add(c.dataset.sec); else DR.secs.delete(c.dataset.sec); DR.slides = null; DR.phase = "pick"; renderDrill(); }));
  const u = $("#unfocus"); if (u) u.onclick = () => { DR.slides = null; DR.phase = "pick"; renderDrill(); };
}

// ===================== HISTORY =====================
function renderHistory() {
  const A = store.attempts;
  const chart = A.length >= 2 ? (() => {
    const W = 640, H = 200, x0 = 40, x1 = 620, y0 = 170, y1 = 16; const X = (i) => x0 + (i / (A.length - 1)) * (x1 - x0), Y = (p) => y0 - (p / 100) * (y0 - y1);
    const pts = A.map((a, i) => `${X(i).toFixed(1)},${Y(a.pct).toFixed(1)}`).join(" ");
    return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Exam scores over time">
      ${[0, 50, 85, 100].map((p) => `<line x1="${x0}" x2="${x1}" y1="${Y(p)}" y2="${Y(p)}" stroke="var(--line)" stroke-width="1" ${p === 85 ? 'stroke-dasharray="5 4"' : ""}/><text x="${x0 - 6}" y="${Y(p) + 4}" font-size="11" text-anchor="end" fill="var(--muted)" font-family="IBM Plex Mono, monospace">${p}</text>`).join("")}
      <text x="${x1}" y="${Y(85) - 5}" font-size="11" text-anchor="end" fill="var(--muted)" font-family="IBM Plex Sans, sans-serif">mastery line 85%</text>
      <polyline points="${pts}" fill="none" stroke="var(--li)" stroke-width="2.5"/>
      ${A.map((a, i) => `<circle cx="${X(i)}" cy="${Y(a.pct)}" r="${i === A.length - 1 ? 5 : 3.5}" fill="${a.kind === "full" ? "var(--li)" : "var(--teal)"}"/>`).join("")}
    </svg><p class="small muted">Violet dots: full exams · teal dots: section exams.</p></div>`;
  })() : "";
  main().innerHTML = `<section class="panel"><h2>Your history</h2>
    ${A.length ? chart + `<div class="tablewrap"><table class="hist"><thead><tr><th>When</th><th>Exam</th><th>Questions</th><th>Time</th><th style="text-align:right">Score</th></tr></thead><tbody>
      ${A.slice().reverse().map((a) => `<tr><td>${esc(new Date(a.t).toLocaleString())}</td><td>${esc(a.label)}</td><td class="num">${a.n}</td><td class="num">${a.mins ?? "–"} min</td><td class="num"><b>${a.pct}%</b></td></tr>`).join("")}</tbody></table></div>`
      : `<div class="empty"><p>No exams yet. Take a section exam or the full exam; every attempt is stored here with its score, time and weak slides.</p></div>`}
  </section>
  <section class="panel"><h2>Mastery by section</h2><div class="breakdown">${SECTIONS.map(([k, name]) => { const s = masteryOf((q) => q.sec === k); return `<div class="brow"><span>${esc(name)}</span><span class="bar li"><i style="width:${pct(s.p)}%"></i></span><span class="v">${s.m}/${s.n}</span></div>`; }).join("")}</div>
    <div class="row" id="resetbox"><button class="link" id="reset1">Reset mastery levels</button><span class="muted">·</span><button class="link" id="reset2">Clear exam history</button></div>
    <p class="small muted">Stored in this browser only.</p></section>`;
  const box = $("#resetbox");
  const ask = (msg, fn) => { box.innerHTML = `<span>${msg}</span><button class="link danger" id="yes">Erase</button><button class="link" id="no">Keep</button>`; $("#yes").onclick = () => { fn(); save(); renderHistory(); }; $("#no").onclick = renderHistory; };
  $("#reset1").onclick = () => ask("Erase all mastery levels?", () => { store.box = {}; });
  $("#reset2").onclick = () => ask("Erase all exam attempts?", () => { store.attempts = []; });
}

// ===================== keys =====================
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = e.target.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT") return;
  if (tag === "INPUT" && e.key !== "Enter") return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 6) { const b = document.querySelectorAll("#main .opt")[n - 1]; if (b && !b.disabled) { b.click(); e.preventDefault(); } return; }
  if (e.key === "Enter" && tag !== "BUTTON") {
    const b = $("#check") || $("#savemark") || $("#dnext") || $("#next");
    if (b && !b.disabled) { b.click(); e.preventDefault(); }
  }
});

render();
