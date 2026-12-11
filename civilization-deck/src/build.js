// 构建入口：node src/build.js  → 输出 超越既定文明_1966-1976研究.pptx
const path = require("path");
const pptxgen = require("pptxgenjs");
const L = require("./lib");
const REFS = require("./refs");

L.setRefs(REFS);
L.setImg({
  shanghai1967: { file: "shanghai1967.jpg", title: "1967年上海造反派庆祝游行", date: "1967年", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  barefoot_who: { file: "barefoot_who.jpg", title: "赤脚医生为生产大队社员针灸", date: "约1970年代（来源未注明）", author: "WHO / D. Henrioud", license: "Attribution", source: "Wikimedia Commons" },
  dfh1_test: { file: "dfh1_test1970.jpg", title: "科研人员在厂房内测试东方红一号卫星", date: "1970年初", author: "国防部第五研究院", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  tazara: { file: "tazara2012.jpg", title: "坦赞铁路沿线由中方修建的道口标志", date: "2012年（当代照片）", author: "David Brossard", license: "CC BY-SA 2.0", source: "Wikimedia Commons" },
  poster_fisher: { file: "poster_fisher.jpg", title: "宣传画《高举毛泽东思想伟大红旗把无产阶级文化大革命进行到底》", date: "1960年代末（以馆藏著录为准）", author: "上海人民美术出版社宣传画组", license: "CC BY 2.0（数字化件）", source: "Thomas Fisher Rare Book Library, University of Toronto / Wikimedia Commons" },
  redflagcanal: { file: "redflagcanal2008.jpg", title: "红旗渠（河南林州）今貌", date: "2008年（当代照片）", author: "Gary Todd", license: "CC0", source: "Wikimedia Commons" },
  posijiu1966: { file: "posijiu1966.jpg", title: "红卫兵砸掉“亨得利”招牌", date: "1966年", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons：File:1966-11 1966年红卫兵砸掉亨得利牌子.jpg" },
});

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.theme = { headFontFace: L.THEME.headFontFace, bodyFontFace: L.THEME.bodyFontFace };
  pres.title = "超越既定文明：1966—1976年中国社会实践研究";
  pres.subject = "人类社会的自我超越、文化革命、民族精神与主动塑造命运的可能性";
  pres.author = "Research Seminar";
  const d = new L.Deck(pres);
  d.defineLayouts();
  require("./c1_front_history")(d);
  require("./c2_concepts_revolution_design")(d);
  require("./c3_mechanisms_praxis")(d);
  require("./c4_culture_spirit_methods_data")(d);
  require("./c5_meaning_appendix")(d, REFS);
  d.build();
  const out = path.join(__dirname, "..", "超越既定文明_1966-1976研究.pptx");
  await pres.writeFile({ fileName: out });
  const skill = process.env.PPTX_SKILL;
  if (skill) {
    const { applyTheme } = require(path.join(skill, "scripts/apply_theme.js"));
    await applyTheme(out, L.THEME);
  } else console.warn("PPTX_SKILL 未设置：跳过主题颜色写入");
  console.log("slides:", d.specs.length, "→", out);
  // 导出幻灯片索引（供 SVG/附录使用）
  require("fs").writeFileSync(path.join(__dirname, "..", "data", "slide_index.json"), JSON.stringify(d.specs.map((s, i) => ({ n: i + 1, id: s.id || null, type: s.type, title: s.title })), null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
