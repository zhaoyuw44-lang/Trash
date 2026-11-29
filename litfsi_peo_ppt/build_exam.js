// Builds exam.html from exam_src/ (bank, legacy questions, style, app) and inlines deck SVG figures.
const fs = require("fs");
const src = (f) => fs.readFileSync("exam_src/" + f, "utf8");
const bank = src("bank.js");
const names = JSON.parse(bank.match(/const FIG_NAMES = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
const FIGS = Object.fromEntries(names.map((n) => [n, fs.readFileSync(`svg/${n}.svg`, "utf8").replace(/<svg /, '<svg aria-hidden="true" ')]));
const nQ = (bank.match(/\{ id: "/g) || []).length + (src("legacy_q.js").match(/\{ id: "/g) || []).length;
const html = `<title>PEO–LiTFSI Mastery Exam</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans:wght@400;500;600&family=Literata:opsz,wght@7..72,600;7..72,700&display=swap">
<style>
${src("style.css")}
</style>
<div class="wrap">
  <header>
    <div class="eyebrow">Study companion · LiTFSI in PEO deck (52 slides)</div>
    <h1>PEO–LiTFSI Mastery Exam</h1>
    <p class="lede">${nQ} questions tied to every content slide. Take the <b>final exam</b> to see where you stand, use the <b>mastery drill</b> until every section is green, and track your progress in <b>history</b>. Numbers in calculations change each time, and open questions ask you to explain in your own words.</p>
    <div class="tabs" role="group" aria-label="Sections of the app">
      <button class="tab" id="tab-exam" data-view="exam" aria-pressed="true">Final exam</button>
      <button class="tab" id="tab-drill" data-view="drill" aria-pressed="false">Mastery drill</button>
      <button class="tab" id="tab-history" data-view="history" aria-pressed="false">History</button>
    </div>
  </header>
  <main id="main" aria-live="polite"></main>
  <footer><span>Progress and history are saved in this browser only.</span><span>Keys: <span class="kbd">1–6</span> choose · <span class="kbd">Enter</span> check / next</span></footer>
</div>
<script>
const FIGS = ${JSON.stringify(FIGS)};
${src("legacy_q.js")}
${bank}
${src("app.js")}
</script>
`;
fs.writeFileSync("exam.html", html);
console.log("exam.html", (html.length / 1024).toFixed(0) + " KB", nQ, "questions");
