# -*- coding: utf-8 -*-
"""生成 step1-knowledge-map.md 与 step2-guide.html。运行：python3 build.py"""
import html
from data import SOURCES, ING, WHERE, WHERE_LONG, SECTIONS, DISHES, PANTRY, TROUBLE, MYTHS, STOVES

E = html.escape
SRC_NO = {k: i + 1 for i, k in enumerate(SOURCES)}
SEC = {s["id"]: s for s in SECTIONS}


def src_line(k):
    a, y, t, j, v, url, note = SOURCES[k]
    yr = f"（{y}）" if y else ""
    vol = f"，{v}" if v else ""
    link = url if url else "（无可靠链接）"
    return a, yr, t, j, vol, link, note


# ======================================================================
# Markdown（Step 1）
# ======================================================================
def md_cite(keys):
    return "".join(f"[{SRC_NO[k]}]" for k in keys)


def md():
    o = []
    w = o.append
    w("# 中餐技法知识地图（Step 1）\n")
    w("> 按**技法**而非菜名组织。每条科学结论后的方括号数字对应文末来源；标 **⚠未核实** 的内容是本次检索没能用可靠来源证实的说法（经验做法、流行解释或只核实到二手来源）。\n")
    w("> 你在提示里留下了 `[gas / electric / induction]`、`[a wok / a flat skillet]`、`[a rice cooker / steamer / none]` 三个未填的占位符，所以下面按所有组合分别给出建议。\n")
    w("\n## 0. 炉具与锅具对照\n")
    w("| 你的设备 | 怎么做 | 说明 |\n|---|---|---|")
    for a, b, c in STOVES:
        w(f"| {a} | {b} | {c} |")
    w(f"\n家用燃气灶输出数据见 {md_cite(['applianceBTU'])}；餐厅猛火灶 >100,000 BTU/h 仅见二手报道 {md_cite(['lopezalt2022'])} ⚠未核实。\n")
    w("\n**哪里买**：" + "；".join(f"**{WHERE[k]}** = {WHERE_LONG[k].split('：',1)[-1]}" for k in WHERE) + "。\n")
    for s in SECTIONS:
        w(f"\n## {s['no']}. {s['name']}（{s['en']}）\n")
        w("**要点**\n")
        for p in s["points"]:
            w(f"- {p}")
        w("\n**科学原理**\n")
        for t, c, ok in s["science"]:
            w(f"- {t} {md_cite(c)}{'' if ok else ' **⚠未核实/证据不足**'}")
        for d in [d for d in DISHES if d["sec"] == s["id"]]:
            w(f"\n### {d['name']}（{d['en']}，{d['serves']}）\n")
            w("| 中文名 | 美国标签英文名 | 用量 | 哪里买 | 替代 |\n|---|---|---|---|---|")
            for k, amt in d["ings"]:
                zh, en, wh, sub = ING[k]
                w(f"| {zh} | {en} | {amt} | {WHERE[wh]} | {sub} |")
    w("\n## 常见迷思与未核实说法\n")
    w("| 说法 | 结论 | 来源 | 状态 |\n|---|---|---|---|")
    for a, b, c, st in MYTHS:
        w(f"| {a} | {b} | {md_cite(c)} | {st} |")
    w("\n## 来源\n")
    for k in SOURCES:
        a, yr, t, j, vol, link, note = src_line(k)
        w(f"{SRC_NO[k]}. {a}{yr}. *{t}*. {j}{vol}. {link} —— {note}")
    return "\n".join(o) + "\n"


# ======================================================================
# SVG 图
# ======================================================================
def fig(svg, cap, cites):
    c = " ".join(f'<a class="cite" href="#src-{k}">[{SRC_NO[k]}]</a>' for k in cites)
    return f'<figure class="dg"><div class="scroll">{svg}</div><figcaption>{cap} {c}</figcaption></figure>'


def svg_ruler():
    X = lambda t: 50 + t * (900 / 220)
    ticks = "".join(
        f'<line x1="{X(t)}" y1="262" x2="{X(t)}" y2="270" class="ax"/><text x="{X(t)}" y="290" text-anchor="middle" class="sm">{t}°C</text>'
        for t in range(0, 221, 20))
    def band(t0, t1, y, cls, label, h=26, side="r"):
        tx = f'x="{X(t1)+8}"' if side == "r" else f'x="{X(t0)-8}" text-anchor="end"'
        return (f'<rect x="{X(t0)}" y="{y}" width="{X(t1)-X(t0)}" height="{h}" rx="5" class="{cls}"/>'
                f'<text {tx} y="{y+18}" class="lbl">{label}</text>')
    s = f'''<svg viewBox="0 0 1000 300" role="img" aria-label="厨房温度尺">
<defs><linearGradient id="mg" x1="0" x2="1"><stop offset="0" class="g0"/><stop offset="1" class="g1"/></linearGradient></defs>
<line x1="{X(0)}" y1="262" x2="{X(220)}" y2="262" class="ax"/>{ticks}
{band(30, 50, 20, "f-scal", "肌原纤维蛋白 30–50°C")}
{band(53, 63, 52, "f-scal2", "胶原 53–63°C")}
{band(55, 95, 84, "f-rice st", "淀粉糊化 ≈55°C 起（随淀粉而异）", side="l")}
<rect x="{X(80)}" y="128" width="{X(220)-X(80)}" height="26" rx="5" fill="url(#mg)"/>
<text x="{X(82)}" y="146" class="lbl on">美拉德：100°C 以下很慢 → 干燥高温表面迅速</text>
<rect x="{X(160)}" y="160" width="{X(180)-X(160)}" height="26" rx="5" class="f-soy"/>
<text x="{X(158)}" y="178" text-anchor="end" class="lbl">蔗糖焦糖化 ≈160–180°C</text>
<circle cx="{X(110)}" cy="200" r="6" class="f-soy"/><text x="{X(110)+10}" y="205" class="sm">果糖 ≈110°C</text>
<circle cx="{X(155)}" cy="200" r="6" class="f-soy"/><text x="{X(155)+10}" y="205" class="sm">葡萄糖 ≈150–160°C</text>
<line x1="{X(100)}" y1="14" x2="{X(100)}" y2="262" class="boil"/>
<text x="{X(100)+6}" y="236" class="lbl chili">100°C：水沸点 = 蒸汽与湿表面的上限</text>
<text x="{X(220)}" y="252" text-anchor="end" class="sm">→ 炒锅表面远高于 100°C（取决于火力）</text>
</svg>'''
    return s


def svg_browning():
    return '''<svg viewBox="0 0 760 330" role="img" aria-label="美拉德与焦糖化对比">
<rect x="10" y="10" width="360" height="310" rx="12" class="p1"/><rect x="390" y="10" width="360" height="310" rx="12" class="p2"/>
<text x="30" y="44" class="h">美拉德反应</text><text x="410" y="44" class="h">焦糖化</text>
<g class="lbl"><text x="30" y="80">原料：还原糖 + 氨基酸/蛋白</text><text x="30" y="108">条件：表面干燥、温度高</text>
<text x="30" y="136">产物：类黑精（棕色）+ 烤肉/面包香</text><text x="30" y="164">家里：煎肉、煸四季豆、饼皮金黄</text></g>
<g class="lbl"><text x="410" y="80">原料：只有糖（如蔗糖、冰糖）</text><text x="410" y="108">途径：烯二醇 → HMF、糠醛 → 聚合</text>
<text x="410" y="136">香气：cyclotene、furaneol</text><text x="410" y="164">家里：炒糖色、红烧上色</text></g>
<circle cx="70" cy="230" r="22" class="f-rice"/><text x="70" y="236" text-anchor="middle" class="sm on">糖</text>
<text x="104" y="236" class="lbl">+</text>
<rect x="122" y="208" width="60" height="44" rx="8" class="f-scal"/><text x="152" y="236" text-anchor="middle" class="sm on">氨基酸</text>
<text x="196" y="236" class="lbl">→</text><rect x="222" y="208" width="120" height="44" rx="8" class="f-soy"/><text x="282" y="236" text-anchor="middle" class="sm on">褐色 + 香</text>
<circle cx="450" cy="230" r="22" class="f-rice"/><text x="450" y="236" text-anchor="middle" class="sm on">糖</text>
<text x="482" y="236" class="lbl">→ 加热 →</text><rect x="572" y="208" width="150" height="44" rx="8" class="f-soy"/><text x="647" y="236" text-anchor="middle" class="sm on">焦糖色（过头发苦）</text>
<text x="30" y="296" class="sm">100°C 以下也会缓慢进行</text><text x="410" y="296" class="sm">起始温度随糖种类而异（数值见左侧温度尺）</text>
</svg>'''


def svg_starch():
    def gran(cx, cy, r, rings, cls="f-rice"):
        g = f'<circle cx="{cx}" cy="{cy}" r="{r}" class="{cls} st"/>'
        for i in range(1, rings + 1):
            g += f'<circle cx="{cx}" cy="{cy}" r="{r*i/(rings+1):.1f}" class="ring"/>'
        return g
    drops = "".join(f'<circle cx="{x}" cy="{y}" r="3" class="f-water"/>' for x, y in
                    [(220, 120), (240, 160), (205, 175), (255, 100), (230, 200), (262, 190)])
    chains = "".join(f'<path d="M{x} {y} q12 -10 24 0 t24 0" class="chain"/>' for x, y in
                     [(400, 100), (430, 190), (470, 130), (395, 160), (455, 220)])
    retro = "".join(f'<line x1="{x}" y1="{y}" x2="{x+56}" y2="{y}" class="chain"/>' for x, y in
                    [(590, 110), (590, 122), (590, 134), (600, 180), (600, 192), (600, 204)])
    return f'''<svg viewBox="0 0 760 300" role="img" aria-label="淀粉糊化与回生">
<g class="h"><text x="20" y="34">① 生淀粉颗粒</text><text x="200" y="34">② 加热吸水膨胀</text><text x="380" y="34">③ 糊化：变稠变透明</text><text x="570" y="34">④ 冷却：回生</text></g>
{gran(90, 150, 40, 4)}{gran(235, 150, 62, 3)}{drops}
<path d="M360 150 q-6 -70 70 -80 q90 -6 100 70 q6 80 -80 86 q-80 6 -90 -76z" class="f-rice st" opacity=".55"/>{chains}
<rect x="575" y="80" width="170" height="150" rx="14" class="f-rice st"/>{retro}
<circle cx="700" cy="244" r="4" class="f-water"/><circle cx="716" cy="250" r="3" class="f-water"/>
<g class="sm"><text x="20" y="250">有序结晶，冷水中不变</text><text x="200" y="250">约 55°C 起吸水变大</text>
<text x="380" y="262">颗粒瓦解，直链淀粉渗出</text><text x="580" y="270">分子重新排列，变硬、析水</text></g>
<g class="ax"><path d="M148 150 h28"/><path d="M318 150 h28"/><path d="M540 150 h28"/></g>
</svg>'''


def svg_velvet():
    def fibers(x0, y0, contracted):
        g = ""
        for i in range(6):
            y = y0 + i * 14
            if contracted:
                g += f'<path d="M{x0+20} {y} q40 -8 80 0 t80 0" class="fib"/>'
            else:
                g += f'<line x1="{x0}" y1="{y}" x2="{x0+200}" y2="{y}" class="fib"/>'
        return g
    heat = lambda x, y: "".join(f'<path d="M{x+i*50} {y} l0 22" class="heat" marker-end="url(#ah)"/>' for i in range(5))
    return f'''<svg viewBox="0 0 760 320" role="img" aria-label="上浆如何保护肌纤维">
<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" class="f-chili"/></marker></defs>
<text x="20" y="32" class="h">未上浆：直接接触高温</text><text x="400" y="32" class="h">上浆：蛋清 + 淀粉外层</text>
{heat(40, 48)}{heat(420, 48)}
<rect x="30" y="86" width="240" height="96" rx="10" class="f-meat"/>{fibers(40, 100, True)}
<g class="f-water"><circle cx="290" cy="110" r="5"/><circle cx="302" cy="134" r="4"/><circle cx="288" cy="160" r="5"/><circle cx="16" cy="130" r="4"/></g>
<rect x="400" y="78" width="256" height="112" rx="16" class="f-coat"/>
<rect x="410" y="86" width="236" height="96" rx="10" class="f-meat"/>{fibers(428, 100, False)}
<text x="664" y="110" class="sm">凝固外层</text><text x="664" y="130" class="sm">延缓传热</text><text x="664" y="150" class="sm">留住表层汁水</text>
<g class="sm"><text x="30" y="210">肌原纤维蛋白 45–50°C 凝胶化，</text><text x="30" y="230">温度越高收缩越多、挤出水分 [Tornberg]</text>
<text x="410" y="210">外层保护：科普解释，未见同行评审研究</text></g>
<rect x="30" y="252" width="700" height="52" rx="10" class="p2"/>
<text x="46" y="276" class="lbl">小苏打：pH ↑ → 蛋白保水 ↑、蒸煮损失 ↓、硬度 ↓</text>
<text x="46" y="296" class="sm">每 +0.1% 小苏打 pH 约 +0.17；建议 ≤0.3% [Petracci 2014]</text>
</svg>'''


def svg_heat():
    return '''<svg viewBox="0 0 760 340" role="img" aria-label="炒锅与蒸锅的传热">
<defs><marker id="ah2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" class="f-chili"/></marker>
<marker id="ah3" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" class="f-steel"/></marker></defs>
<text x="20" y="32" class="h">炒锅：金属传导 + 热油</text><text x="400" y="32" class="h">蒸锅：蒸汽冷凝放热</text>
<path d="M40 150 q150 120 300 0" class="wok"/><path d="M40 150 q150 112 300 0" class="oil"/>
<g class="f-meat"><rect x="140" y="170" width="26" height="14" rx="4"/><rect x="180" y="178" width="26" height="14" rx="4"/><rect x="222" y="168" width="26" height="14" rx="4"/>
<rect x="170" y="96" width="26" height="14" rx="4" transform="rotate(-20 183 103)"/><rect x="214" y="84" width="26" height="14" rx="4" transform="rotate(15 227 91)"/></g>
<path d="M150 120 q30 -40 70 -10" class="toss" marker-end="url(#ah3)"/>
<g class="f-chili"><path d="M150 290 q10 -30 20 0z"/><path d="M180 296 q12 -40 24 0z"/><path d="M215 290 q10 -30 20 0z"/></g>
<path d="M190 250 v-24" class="heat" marker-end="url(#ah2)"/>
<g class="sm"><text x="20" y="316">接触锅面的食物远高于 100°C → 美拉德</text><text x="20" y="334">颠锅/翻炒：交替接触热锅与空气（约 2.7 次/秒）</text></g>
<rect x="440" y="60" width="260" height="210" rx="14" class="st"/>
<rect x="452" y="210" width="236" height="50" rx="6" class="f-water" opacity=".55"/>
<ellipse cx="570" cy="140" rx="70" ry="14" class="f-rice st"/><path d="M520 136 q50 -24 100 0" class="f-meat"/>
<g class="steam"><path d="M480 204 q-8 -20 0 -40 q8 -20 0 -40"/><path d="M570 204 q-8 -14 0 -28"/><path d="M660 204 q-8 -20 0 -40 q8 -20 0 -40"/></g>
<g class="f-water"><circle cx="540" cy="124" r="3"/><circle cx="560" cy="120" r="3"/><circle cx="590" cy="122" r="3"/><circle cx="610" cy="126" r="3"/></g>
<text x="712" y="128" class="sm">冷凝</text><text x="712" y="146" class="sm">放出潜热</text>
<g class="sm"><text x="400" y="298">水汽化焓 ≈2,257 kJ/kg，冷凝时全部释放</text><text x="400" y="316">温度上限 ≈100°C：快速、均匀、温和</text><text x="400" y="334">不会产生美拉德焦香</text></g>
</svg>'''


def svg_umami():
    return '''<svg viewBox="0 0 760 320" role="img" aria-label="鲜味相乘">
<text x="20" y="32" class="h">T1R1「捕蝇草」结构域</text><text x="430" y="32" class="h">相乘效果（示意，非实测值）</text>
<path d="M80 250 q-40 -90 40 -170 l40 60 q-30 50 -10 110z" class="f-scal st"/>
<path d="M300 250 q40 -90 -40 -170 l-40 60 q30 50 10 110z" class="f-scal st"/>
<circle cx="190" cy="240" r="16" class="f-soy"/><text x="190" y="246" text-anchor="middle" class="sm on">铰</text>
<circle cx="190" cy="196" r="20" class="f-chili"/><text x="190" y="202" text-anchor="middle" class="sm on">Glu</text>
<rect x="166" y="112" width="48" height="30" rx="8" class="f-rice st"/><text x="190" y="133" text-anchor="middle" class="sm">IMP</text>
<g class="sm"><text x="20" y="290">谷氨酸 Glu 结合在铰链附近</text><text x="20" y="310">核苷酸 IMP/GMP 结合在开口附近，使受体保持闭合（激活）</text></g>
<g><rect x="450" y="210" width="60" height="40" class="f-chili"/><rect x="540" y="226" width="60" height="24" class="f-rice st"/><rect x="630" y="70" width="60" height="180" class="f-soy"/></g>
<line x1="440" y1="250" x2="710" y2="250" class="ax"/>
<g class="sm" text-anchor="middle"><text x="480" y="272">谷氨酸</text><text x="570" y="272">肌苷酸</text><text x="660" y="272">两者混合</text>
<text x="480" y="290">酱油、豆瓣、味精</text><text x="570" y="290">肉、鱼</text><text x="660" y="290">远超两者之和</text></g>
</svg>'''


def svg_gluten():
    import random
    r = random.Random(7)
    long_net = "".join(f'<path d="M{20+r.randint(0,40)} {70+i*22} q{r.randint(60,90)} {r.randint(-20,20)} {r.randint(150,170)} 0 t{r.randint(150,170)} 0" class="glu"/>' for i in range(8))
    cross = "".join(f'<line x1="{x}" y1="64" x2="{x+r.randint(-20,20)}" y2="236" class="glu thin"/>' for x in range(50, 340, 46))
    gr_small = "".join(f'<circle cx="{r.randint(40,330)}" cy="{r.randint(76,226)}" r="7" class="f-rice st"/>' for _ in range(14))
    short = "".join(f'<path d="M{x} {y} q14 -10 28 0" class="glu"/>' for x, y in [(430+r.randint(0,260), 80+r.randint(0,140)) for _ in range(12)])
    gr_big = "".join(f'<circle cx="{x}" cy="{y}" r="{r.randint(16,22)}" class="f-rice st" opacity=".8"/>' for x, y in
                     [(450, 100), (520, 120), (600, 96), (680, 118), (470, 180), (550, 196), (640, 178), (710, 200)])
    return f'''<svg viewBox="0 0 760 320" role="img" aria-label="冷水面与烫面的面筋网络">
<text x="20" y="40" class="h">冷水面：连续的面筋网络</text><text x="410" y="40" class="h">烫面：淀粉糊化，网络更短更散</text>
<rect x="20" y="56" width="350" height="190" rx="12" class="p1"/><rect x="400" y="56" width="350" height="190" rx="12" class="p2"/>
{gr_small}{long_net}{cross}{gr_big}{short}
<g class="sm"><text x="20" y="276">麦谷蛋白二硫键聚合成弹性骨架 → 筋道、回缩</text><text x="20" y="298">→ 水饺、面条</text>
<text x="400" y="276">热水提高淀粉糊化程度、改变蛋白结构 → 软、可塑</text><text x="400" y="298">→ 葱油饼、蒸饺、锅贴（网络减弱的证据较间接）</text></g>
</svg>'''


def svg_cuts():
    def box(x, y, w, h, d, cls="f-potato"):
        return (f'<path d="M{x} {y} h{w} l{d} {-d} h{-w}z" class="{cls} top"/>'
                f'<path d="M{x+w} {y} l{d} {-d} v{h} l{-d} {d}z" class="{cls} side"/>'
                f'<rect x="{x}" y="{y}" width="{w}" height="{h}" class="{cls} st"/>')
    u = 12  # 1 cm = 12 单位
    g = ""
    g += box(30, 150, 4 * u, int(0.25 * u) + 1, 30) + '<text x="30" y="200" class="lbl">片 slice</text><text x="30" y="220" class="sm">厚 2–3 mm，3–4 cm 宽</text>'
    for i in range(5):
        g += box(190 + i * 8, 150 - i * 3, 5 * u, 3, 3)
    g += '<text x="190" y="200" class="lbl">丝 shred</text><text x="190" y="220" class="sm">2–3 mm 见方，5–6 cm 长</text>'
    for i, (x, y) in enumerate([(370, 140), (392, 150), (414, 136)]):
        g += box(x, y, int(1.25 * u), int(1.25 * u), 8)
    g += '<text x="370" y="200" class="lbl">丁 dice</text><text x="370" y="220" class="sm">1–1.5 cm 立方</text>'
    g += box(510, 120, 3 * u, 3 * u, 18) + '<text x="510" y="200" class="lbl">块 chunk</text><text x="510" y="220" class="sm">2.5–4 cm</text>'
    g += "".join(f'<circle cx="{660+(i%5)*8}" cy="{150+(i//5)*7}" r="2.2" class="f-potato st"/>' for i in range(15))
    g += '<text x="650" y="200" class="lbl">末 mince</text><text x="650" y="220" class="sm">&lt; 2 mm</text>'
    ruler = '<line x1="30" y1="268" x2="{}" y2="268" class="ax"/>'.format(30 + 6 * u)
    ruler += "".join(f'<line x1="{30+i*u}" y1="262" x2="{30+i*u}" y2="274" class="ax"/>' for i in range(7))
    ruler += f'<text x="{40+6*u}" y="273" class="sm">比例尺：6 cm（每格 1 cm）</text>'
    return f'''<svg viewBox="0 0 760 290" role="img" aria-label="片丝丁块的尺寸">
<text x="20" y="40" class="h">四种基本刀法（按比例绘制，土豆为例）</text>{g}{ruler}
<text x="400" y="273" class="sm">规格为行业惯例，不是科学标准</text></svg>'''


FIGS = {
    "cuts": (svg_cuts, "图：片、丝、丁、块、末的尺寸（按 1 cm = 12 单位比例绘制）。", []),
    "velvet": (svg_velvet, "图：上浆如何保护肌纤维。左右对比为示意。", ["tornberg2005", "petracci2014", "npr2022"]),
    "heat": (svg_heat, "图：炒锅与蒸锅的传热方式。", ["hodge1953", "mcgee2004", "waterdata", "ko2020"]),
    "browning": (svg_browning, "图：美拉德反应与焦糖化的区别；温度区间见页首温度尺。", ["hodge1953", "kroh1994"]),
    "starch": (svg_starch, "图：淀粉颗粒的糊化与回生（示意）。", ["jane1999", "wang2015"]),
    "umami": (svg_umami, "图：鲜味相乘的受体机制与效果示意（柱高非实测数值）。", ["yamaguchi1967", "zhang2008", "kurihara2015"]),
    "gluten": (svg_gluten, "图：冷水面与烫面的面筋网络（示意）。", ["shewry2002", "li2021"]),
}


# ======================================================================
# HTML（Step 2）
# ======================================================================
def cite(keys):
    return "".join(f'<a class="cite" href="#src-{k}">[{SRC_NO[k]}]</a>' for k in keys)


def ing_table(d):
    rows = []
    for k, amt in d["ings"]:
        zh, en, wh, sub = ING[k]
        rows.append(f'<tr><td data-l="中文名"><b>{E(zh)}</b></td><td data-l="英文标签">{E(en)}</td>'
                    f'<td data-l="用量" class="amt">{E(amt)}</td><td data-l="哪里买"><span class="w w-{wh}">{WHERE[wh]}</span></td>'
                    f'<td data-l="替代">{E(sub)}</td></tr>')
    return ('<div class="scroll"><table class="stack"><thead><tr><th>中文名</th><th>英文标签名</th><th>用量</th><th>哪里买</th><th>替代</th></tr></thead><tbody>'
            + "".join(rows) + "</tbody></table></div>")


def dish_html(d):
    steps = []
    for i, (txt, why, cs, ok) in enumerate(d["steps"], 1):
        w = ""
        if why:
            flag = "" if ok else '<span class="uv">经验做法 · 未核实</span>'
            w = f'<p class="why"><b>为什么：</b>{E(why)} {cite(cs)}{flag}</p>'
        steps.append(f'<li><p>{E(txt)}</p>{w}</li>')
    return f'''<article class="dish" id="dish-{d['id']}">
<div class="dish-head"><div><h4>{E(d['name'])}</h4><p class="en">{E(d['en'])} · {E(d['serves'])}</p></div>
<div class="photo" role="img" aria-label="照片占位"><span>你的成品照片<br>your photo of the finished dish</span></div></div>
{ing_table(d)}
<h5>步骤</h5><ol class="steps">{''.join(steps)}</ol></article>'''


def section_html(s):
    sci = "".join(
        f'<li>{E(t)} {cite(c)}{"" if ok else "<span class=uv>未核实 / 证据不足</span>"}</li>' for t, c, ok in s["science"])
    figs = "".join(fig(FIGS[f][0](), FIGS[f][1], FIGS[f][2]) for f in s["figures"])
    dishes = "".join(dish_html(d) for d in DISHES if d["sec"] == s["id"])
    obj = "".join(f"<li>{E(o)}</li>" for o in s["objectives"])
    pts = "".join(f"<li>{E(p)}</li>" for p in s["points"])
    sc = "".join(f"<li>{E(q)}</li>" for q in s["selfcheck"])
    return f'''<section class="tech band" id="{s['id']}">
<div class="wrap">
<header class="tech-head"><p class="no">第 {s['no']} 节</p><h2>{E(s['name'])}</h2><p class="en">{E(s['en'])}</p></header>
<div class="obj"><h3>学习目标</h3><ol>{obj}</ol></div>
<div class="two"><div><h3>要点</h3><ul class="pts">{pts}</ul></div><div><h3>科学原理</h3><ul class="sci">{sci}</ul></div></div>
{figs}
<h3>代表菜</h3>{dishes}
<div class="check"><h3>自测三问</h3><ol>{sc}</ol></div>
</div></section>'''


def pantry_html():
    groups = []
    n = 0
    for role, keys in PANTRY:
        items = []
        for k in keys:
            zh, en, wh, sub = ING[k]
            n += 1
            items.append(f'<li><b>{E(zh)}</b><span>{E(en)}</span><span class="w w-{wh}">{WHERE[wh]}</span></li>')
        groups.append(f'<div class="pg"><h4>{E(role)}</h4><ul>{"".join(items)}</ul></div>')
    return n, "".join(groups)


def trouble_html():
    out = []
    for prob, rows, cs, note in TROUBLE:
        r = "".join(f'<tr><td data-l="原因">{E(a)}</td><td data-l="解决">{E(b)}</td></tr>' for a, b in rows)
        nt = f'<p class="sm-note">{E(note)}</p>' if note else ""
        out.append(f'<div class="tb"><h4>{E(prob)} {cite(cs)}</h4><div class="scroll"><table class="stack"><thead><tr><th>可能原因</th><th>解决办法</th></tr></thead><tbody>{r}</tbody></table></div>{nt}</div>')
    return "".join(out)


def myths_html():
    r = "".join(f'<tr><td data-l="说法">{E(a)}</td><td data-l="结论">{E(b)} {cite(c)}</td><td data-l="状态"><span class="st-{ "ok" if st.startswith("已核实") else "uv"}">{E(st)}</span></td></tr>' for a, b, c, st in MYTHS)
    return f'<div class="scroll"><table class="stack"><thead><tr><th>说法</th><th>结论</th><th>状态</th></tr></thead><tbody>{r}</tbody></table></div>'


def sources_html():
    out = []
    for k in SOURCES:
        a, yr, t, j, vol, link, note = src_line(k)
        lk = f'<a href="{E(link)}">{E(link)}</a>' if link.startswith("http") else E(link)
        out.append(f'<li id="src-{k}">{E(a)}{E(yr)}. <i>{E(t)}</i>. {E(j)}{E(vol)}. {lk} <span class="note">{E(note)}</span></li>')
    return "<ol class='srcs'>" + "".join(out) + "</ol>"


CSS = r"""
/* VOICE everyday learning guide, calm and exact
   IDEA a cook's notebook organised around one thing: temperature
   PICTURE a full-width kitchen temperature ruler (protein, starch, Maillard, caramel, 100°C)
   COLOUR white ground, soy-brown ink, chili red accent, scallion green support
   TYPE Noto Sans SC 900 display + Noto Sans SC 400 text
   LAYOUT title across the top, ruler full width beneath; sections stack; phone: single column */
:root{color-scheme:light dark;
--bg:light-dark(#ffffff,#15110e);--ink:light-dark(#221a14,#f2ebe3);--muted:light-dark(#6b5d52,#b9ab9e);
--line:light-dark(#e7ded4,#3a3029);--panel:light-dark(#faf6f1,#1f1915);--panel2:light-dark(#f1f7ef,#18211a);
--chili:light-dark(#c3132b,#ff6b6b);--scal:light-dark(#2e7d32,#7fc883);--scal2:light-dark(#83b884,#4f8a52);
--soy:light-dark(#7a4a22,#d49a62);--rice:light-dark(#f3ece0,#3a332b);--steel:light-dark(#56606b,#a7b1bc);
--water:light-dark(#4a90c2,#79b6e3);--meat:light-dark(#e7a29a,#9b5850);--coat:light-dark(#fbf3d4,#5a5232);--potato:light-dark(#f2d58c,#a98d3e)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "Noto Sans SC",system-ui,sans-serif;overflow-x:clip}
a{color:var(--chili)}
.band{padding-block:clamp(28px,4vw,56px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.wrap{max-width:1080px;margin:0 auto}
.hero{border-bottom:1px solid var(--line)}
.hero h1{font-weight:900;font-size:clamp(32px,5vw,52px);line-height:1.08;letter-spacing:-.02em;margin:0 0 12px}
.lede{font-size:17px;max-width:62ch;margin:0 0 8px}
.meta{color:var(--muted);font-size:14px;margin:0 0 20px}
nav.toc{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}
nav.toc a{border:1px solid var(--line);border-radius:999px;padding:6px 14px;text-decoration:none;color:var(--ink);font-size:14px;background:var(--panel)}
nav.toc a:hover{border-color:var(--chili)}
.scroll{overflow-x:auto}
svg{display:block;width:100%;max-width:960px;min-width:560px;height:auto;font-family:"Noto Sans SC",sans-serif}
.hero svg{max-width:none}
svg .ax{stroke:var(--muted);stroke-width:1.5;fill:none}
svg .sm{font-size:15px;fill:var(--muted)}
svg .lbl{font-size:16px;fill:var(--ink);font-weight:500}
svg .h{font-size:18px;fill:var(--ink);font-weight:700}
svg .on{fill:#1c140f}
svg .chili{fill:var(--chili)}
svg .boil{stroke:var(--chili);stroke-width:2.5;stroke-dasharray:6 5}
svg .f-scal{fill:var(--scal2)}svg .f-scal2{fill:var(--scal)}svg .f-rice{fill:var(--rice)}svg .f-soy{fill:var(--soy)}
svg .f-water{fill:var(--water)}svg .f-meat{fill:var(--meat)}svg .f-coat{fill:var(--coat)}svg .f-chili{fill:var(--chili)}svg .f-steel{fill:var(--steel)}
svg .f-potato{fill:var(--potato)}svg .top{filter:brightness(1.08)}svg .side{filter:brightness(.82)}
svg .st{stroke:var(--ink);stroke-width:1.2;fill-opacity:1}
svg rect.st:not([class*=f-]),svg .st:not([class*=f-]){fill:none}
svg .ring{fill:none;stroke:var(--soy);stroke-width:1}
svg .chain{fill:none;stroke:var(--soy);stroke-width:2.2}
svg .g0{stop-color:var(--soy);stop-opacity:.15}svg .g1{stop-color:var(--soy);stop-opacity:.95}
svg .p1{fill:var(--panel)}svg .p2{fill:var(--panel2)}
svg .fib{stroke:#8c3a33;stroke-width:3;fill:none}
svg .heat{stroke:var(--chili);stroke-width:2.5;fill:none}
svg .wok{fill:none;stroke:var(--steel);stroke-width:9;stroke-linecap:round}
svg .oil{fill:none;stroke:var(--potato);stroke-width:3}
svg .toss{fill:none;stroke:var(--steel);stroke-width:2;stroke-dasharray:4 4}
svg .steam path,svg .steam{fill:none;stroke:var(--steel);stroke-width:2.5;stroke-linecap:round}
svg .glu{fill:none;stroke:var(--soy);stroke-width:2.5}svg .thin{stroke-width:1.2}
figure.dg{margin:24px 0;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--bg)}
figcaption{font-size:14px;color:var(--muted);margin-top:8px}
.tech{border-bottom:1px solid var(--line)}
.tech:nth-of-type(even){background:var(--panel)}
.tech-head .no{color:var(--chili);font-weight:700;margin:0}
.tech-head h2{font-size:clamp(28px,3.6vw,40px);font-weight:900;line-height:1.1;letter-spacing:-.02em;margin:4px 0}
.tech-head .en,.dish .en{color:var(--muted);margin:0}
h3{font-size:20px;margin:24px 0 8px}
h4{font-size:19px;margin:0}
h5{font-size:16px;margin:18px 0 6px}
.obj{margin-top:18px;padding:14px 18px;border-left:4px solid var(--scal);background:var(--panel2);border-radius:0 10px 10px 0}
.obj h3{margin-top:0;font-size:17px}
.obj ol{margin:0;padding-left:1.3em}
.two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px}
ul.pts li,ul.sci li{margin-bottom:8px}
.cite{font-size:12px;vertical-align:super;text-decoration:none;margin-left:1px}
.uv{display:inline-block;margin-left:6px;font-size:12px;padding:0 7px;border-radius:999px;background:light-dark(#fff1d6,#4a3a12);color:light-dark(#7a5200,#ffd27a);border:1px solid light-dark(#f0cf8a,#7a6020)}
.dish{margin:22px 0;padding:18px;border:1px solid var(--line);border-radius:16px;background:var(--bg)}
.dish-head{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:16px;align-items:start;margin-bottom:12px}
.photo{aspect-ratio:4/3;border:2px dashed var(--line);border-radius:12px;display:grid;place-items:center;text-align:center;color:var(--muted);font-size:13px;background:var(--panel)}
table{border-collapse:collapse;width:100%;font-size:14.5px}
th,td{border-bottom:1px solid var(--line);padding:7px 8px;text-align:left;vertical-align:top}
th{font-size:13px;color:var(--muted);font-weight:600}
td.amt{white-space:nowrap}
.w{display:inline-block;font-size:12px;padding:1px 8px;border-radius:999px;white-space:nowrap}
.w-S{background:light-dark(#e6f3e6,#203a22)}.w-A{background:light-dark(#fde5e5,#4a1f22)}.w-SA{background:light-dark(#eee8f8,#2f2a45)}
ol.steps{padding-left:1.4em}
ol.steps li{margin-bottom:10px}
ol.steps p{margin:0}
.why{margin:4px 0 0 !important;font-size:14.5px;color:var(--muted);padding-left:10px;border-left:3px solid var(--soy)}
.check{margin-top:22px;padding:14px 18px;border:1px dashed var(--chili);border-radius:12px}
.check h3{margin-top:0;font-size:17px}
.pgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.pg{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--panel)}
.pg h4{color:var(--chili);font-size:16px;margin-bottom:6px}
.pg ul{list-style:none;margin:0;padding:0}
.pg li{display:flex;flex-direction:column;padding:6px 0;border-top:1px solid var(--line);font-size:14px}
.pg li span:nth-child(2){color:var(--muted);font-size:13px}
.pg li .w{align-self:flex-start;margin-top:2px}
.tgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.tb{border:1px solid var(--line);border-radius:12px;padding:14px;background:var(--bg)}
.tb h4{font-size:17px;margin-bottom:6px}
.sm-note{font-size:13px;color:var(--muted);margin:6px 0 0}
.st-ok{color:var(--scal);font-weight:600}.st-uv{color:light-dark(#8a5a00,#ffd27a);font-weight:600}
ol.srcs li{margin-bottom:8px;font-size:14px;overflow-wrap:anywhere}
.note{color:var(--muted);font-size:13px}
.legend{display:flex;flex-wrap:wrap;gap:10px;font-size:14px;color:var(--muted);margin:10px 0}
@media(max-width:760px){.two,.tgrid{grid-template-columns:minmax(0,1fr)}.pgrid{grid-template-columns:repeat(2,minmax(0,1fr))}.dish-head{grid-template-columns:minmax(0,1fr) 140px}}
@media(max-width:600px){table{font-size:13px}th,td{padding:6px 4px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}.stack td{display:flex;justify-content:space-between;gap:12px;border:0;padding:3px 0}.stack td::before{content:attr(data-l);color:var(--muted);flex:none}.stack td.amt{white-space:normal}.pgrid{grid-template-columns:minmax(0,1fr)}.dish-head{grid-template-columns:minmax(0,1fr)}}
"""


def html_page():
    n_pantry, pantry = pantry_html()
    toc = "".join(f'<a href="#{s["id"]}">{s["no"]} {E(s["name"].split("：")[0])}</a>' for s in SECTIONS)
    toc += '<a href="#pantry">常备食材</a><a href="#trouble">故障排查</a><a href="#myths">迷思</a><a href="#sources">来源</a>'
    stoves = "".join(f'<tr><td data-l="设备"><b>{E(a)}</b></td><td data-l="怎么做">{E(b)}</td><td data-l="说明">{E(c)}</td></tr>' for a, b, c in STOVES)
    legend = "".join(f'<span><span class="w w-{k}">{WHERE[k]}</span> {E(WHERE_LONG[k].split("：",1)[-1])}</span>' for k in WHERE)
    return f'''<title>中餐技法图解</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>{CSS}</style>
<header class="hero band" id="top"><div class="wrap">
<h1>中餐技法图解</h1>
<p class="lede">九类技法、23 道代表菜。几乎每个技法都是在管理同一件事：<b>温度</b>。下面这把温度尺把蛋白变性、淀粉糊化、美拉德、焦糖化和 100°C 的水放在一起。</p>
<p class="meta">每条科学结论都带来源编号；标「未核实」的是经验做法或证据不足的说法。内容来自 Step 1 已核实的知识地图。</p>
{fig(svg_ruler(), "厨房温度尺：蛋白、淀粉、褐变反应与水的沸点。焦糖化具体温度不同资料不一。", ["tornberg2005", "jane1999", "li2021", "hodge1953", "kroh1994", "mcgee2004"])}
<nav class="toc" aria-label="目录">{toc}</nav>
</div></header>
<section class="band" id="setup"><div class="wrap">
<h2>先看你的炉具和锅</h2>
<p>你的提示里炉具、锅、电饭煲三项都还是占位符，所以这里按所有组合给建议。{cite(["applianceBTU"])}</p>
<div class="scroll"><table class="stack"><thead><tr><th>设备</th><th>怎么做</th><th>说明</th></tr></thead><tbody>{stoves}</tbody></table></div>
<div class="legend">{legend}</div>
</div></section>
{''.join(section_html(s) for s in SECTIONS)}
<section class="band" id="pantry"><div class="wrap">
<h2>常备食材：{n_pantry} 样覆盖大部分菜</h2>
<p>按作用分组。买齐这些，本指南 23 道菜里绝大多数只需再买新鲜肉菜。</p>
<div class="pgrid">{pantry}</div>
</div></section>
<section class="band" id="trouble" style="background:var(--panel)"><div class="wrap">
<h2>故障排查</h2>
<div class="tgrid">{trouble_html()}</div>
</div></section>
<section class="band" id="myths"><div class="wrap">
<h2>迷思与未核实说法</h2>{myths_html()}
</div></section>
<section class="band" id="sources" style="background:var(--panel)"><div class="wrap">
<h2>来源</h2>{sources_html()}
</div></section>
'''


if __name__ == "__main__":
    open("step1-knowledge-map.md", "w", encoding="utf-8").write(md())
    open("step2-guide.html", "w", encoding="utf-8").write(html_page())
    print("ok", len(DISHES), "dishes;", len(SOURCES), "sources")
