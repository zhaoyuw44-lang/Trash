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
  redguards1966: { file: "redguards1966.jpg", title: "等待接见的红卫兵（天安门广场）", date: "1966年9月15日", author: "孟昭瑞", license: "公有领域标注（Commons，需复核）", source: "Wikimedia Commons" },
  hengsao1966: { file: "hengsao1966.jpg", title: "《人民日报》社论《横扫一切牛鬼蛇神》版面", date: "1966年6月1日（《人民画报》1966年8月转载）", author: "《人民日报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  dazibao1966: { file: "dazibao1966.jpg", title: "工人阅读大字报“向反党反社会主义黑线猛烈开火”", date: "1966年（《人民画报》1966年10月）", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  shrevcom1967: { file: "shrevcom1967.jpg", title: "上海市革命委员会成立时的庆祝人群", date: "1967年（革委会成立于2月24日；《人民画报》1967年11月刊载）", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  medteam1966: { file: "medteam1966.jpg", title: "湖南省巡回医疗队在湘西农村", date: "1966年1月（早于文化大革命）", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  barefoot_manual: { file: "barefoot_manual1969.jpg", title: "《“赤脚医生”手册》封面（上海版初版）", date: "1969年", author: "上海中医学院等编", license: "公有领域标注（Commons，需复核）", source: "Wikimedia Commons" },
  chenyonggui1966: { file: "chenyonggui1966.jpg", title: "大寨大队党支部书记陈永贵与红卫兵", date: "1966年（《人民画报》1966年11月）", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  commune1967: { file: "commune1967.jpg", title: "北京平谷县韩庄人民公社社员补种白薯", date: "1967年（《人民画报》1967年9月）", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  points23: { file: "23points1965.jpg", title: "“二十三条”封面（四清运动纲领性文件）", date: "1965年1月14日", author: "中共中央", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  shiliutiao1966: { file: "shiliutiao1966.jpg", title: "《人民日报》刊载“十六条”", date: "1966年8月8日通过（《人民画报》1966年9月）", author: "《人民日报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  economism1967: { file: "economism1967.jpg", title: "宣传海报《砸烂经济主义》", date: "1967年（《人民画报》1967年3月）", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  pku1966: { file: "pku1966.jpg", title: "北京大学校园内围观大字报的人群（原题：对陆平、彭佩云的批判）", date: "1966年（《人民画报》1966年10月）", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  fuke1967: { file: "fuke1967.jpg", title: "益都县文教局革命造反委员会关于复课闹革命的便函", date: "1967年5月8日", author: "益都县文教局革命造反委员会", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  evergreen1972: { file: "evergreen1972.jpg", title: "帕特·尼克松参观北京四季青人民公社", date: "1972年2月23日", author: "White House Photo Office", license: "Public domain（U.S. NARA 194417）", source: "U.S. National Archives / Wikimedia Commons" },
  lunch1972: { file: "lunch1972.jpg", title: "户外午餐的中国民众", date: "1972年2月24日", author: "Oliver F. Atkins（白宫摄影师）", license: "Public domain（U.S. NARA 194422）", source: "U.S. National Archives / Wikimedia Commons" },
  ballet1972: { file: "ballet1972.jpg", title: "尼克松夫妇在人民大会堂观看芭蕾舞剧《红色娘子军》", date: "1972年2月22日", author: "Byron Schumaker（白宫摄影师）", license: "Public domain（U.S. NARA 194416）", source: "U.S. National Archives / Wikimedia Commons" },
  rdw1972: { file: "rdw1972.jpg", title: "《红色娘子军》演出场景（1972年版）", date: "1972年2月", author: "White House photo by Byron Schumaker", license: "Public domain", source: "Wikimedia Commons" },
  pidou1967: { file: "pidou1967.jpg", title: "上海海港批斗大会", date: "1967年（《人民画报》1967年11月）", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  cemetery: { file: "cemetery.jpg", title: "武斗死者墓群（当代照片）", date: "2011年拍摄", author: "佚名（Commons上传者）", license: "公有领域标注（Commons，需复核）", source: "Wikimedia Commons：File:文革墓群.jpg" },
  pingfan1969: { file: "pingfan1969.jpg", title: "内蒙古巴彦淖尔盟革命委员会第414号平反通知", date: "1969年", author: "巴彦淖尔盟革命委员会", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  restaurant2017: { file: "restaurant2017.jpg", title: "使用文革式口号招揽顾客的餐馆招牌", date: "2017年4月", author: "闫恩铭（Enming Yan）", license: "CC BY-SA 4.0", source: "Wikimedia Commons" },
  workerlead1969: { file: "workerlead1969.jpg", title: "宣传画《工人阶级必须领导一切》", date: "1969年", author: "作者不详", license: "公有领域标注（Commons，需复核）", source: "Wikimedia Commons" },
  pilinpikong: { file: "pilinpikong.jpg", title: "批判孔子的出版物（批林批孔时期）", date: "1970年代（2009年拍摄）", author: "AlexHe34", license: "CC BY-SA 3.0", source: "Wikimedia Commons" },
  fudan1976: { file: "fudan1976.jpg", title: "复旦大学校园内的政治标语", date: "1976年春", author: "Villa Giulia（Commons署名）", license: "公有领域标注（Commons，需复核）", source: "Wikimedia Commons" },
  wingon1966: { file: "wingon1966.jpg", title: "上海永安公司旧招牌被砸掉", date: "1966年（《人民画报》1966年11月）", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  tholing: { file: "tholing.jpg", title: "托林寺（西藏阿里）在文革中被毁的佛像", date: "2011年拍摄（当代照片）", author: "yuen yan", license: "CC BY-SA 2.0", source: "Wikimedia Commons" },
  zhiqing1964: { file: "zhiqing1964.jpg", title: "来到河北昌黎农场的知识青年", date: "1964年（《人民画报》1964年7月）", author: "《人民画报》", license: "公有领域标注（Commons）", source: "Wikimedia Commons" },
  zhiqing1969: { file: "zhiqing1969.jpg", title: "大鹿岛垦荒造林的知识青年在观察林相", date: "1969年", author: "沈楚白", license: "公有领域标注（Commons，需复核）", source: "Wikimedia Commons" },
  xiaxiangzheng: { file: "xiaxiangzheng.jpg", title: "杭州市革委会下乡上山办公室颁发的“赴黑龙江知识青年光荣证”", date: "约1969年（2023年博物馆陈列照片）", author: "CatOnMars（拍摄者）", license: "CC BY-SA 4.0", source: "Wikimedia Commons" },
  tangshan1976: { file: "tangshan1976.jpg", title: "唐山地震后倒塌的建筑", date: "1976年", author: "U.S. NOAA", license: "Public domain（美国政府作品）", source: "Wikimedia Commons" },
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
  require("./c6_imperfect_logic")(d);
  require("./c7_images")(d);
  // 自动生成图像出处清单（仅列实际使用且已获取的图像）
  d.order();
  const used = [];
  d.specs.filter((sp) => ["image", "gallery", "cards"].includes(sp.type)).forEach((sp) => [].concat(sp.img || [], sp.imgs || []).forEach((k) => { if (L.hasImg(k) && !used.find((u) => u.k === k)) used.push({ k, id: sp.id }); }));
  const IM = L.IMGS();
  const credRows = used.map(({ k, id }) => [IM[k].title, IM[k].date, IM[k].author, IM[k].license, IM[k].source, "§" + id + "§"]);
  credRows.push(["推荐档案：中国宣传画收藏", "1949—", "IISH / Stefan Landsberger", "依藏品", "chineseposters.net", "—"], ["推荐档案：《人民画报》《人民日报》数据库", "1950—", "人民画报社；人民日报社", "依数据库", "图书馆订阅数据库", "—"], ["推荐档案：美国国家档案馆尼克松访华照片", "1972", "White House Photo Office", "Public domain", "catalog.archives.gov", "—"]);
  const cred = d.specs.find((sp) => sp.id === "credits");
  cred.colW = [2.85, 2.15, 2.1, 1.95, 2.1, 0.98];
  const per = 11, pages = Math.ceil(credRows.length / per);
  cred.title = `图像出处清单（1/${pages}）`;
  cred.rows = credRows.slice(0, per);
  cred.fontSize = 9.5;
  for (let i = 1; i < pages; i++) d.add(Object.assign({}, cred, { id: "credits" + (i + 1), after: "credits", title: `图像出处清单（${i + 1}/${pages}）`, rows: credRows.slice(i * per, (i + 1) * per) }));
  require("fs").writeFileSync(path.join(__dirname, "..", "data", "image_credits.json"), JSON.stringify(used.map(({ k }) => Object.assign({ key: k }, IM[k])), null, 1));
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
