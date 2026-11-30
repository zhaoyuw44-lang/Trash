"""Original SVG illustrations for the cooking deck (icons, step diagrams, opener art, troubleshooting pairs).
Writes SVG files to the folder given as argv[1]. No <text>: labels are added as slide text."""
import os, sys

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

INK = "#221A14"; SOY = "#7A4A22"; SOYL = "#C08A5A"; CHILI = "#C3132B"; CHILID = "#7E0E1E"
SCAL = "#2E7D32"; SCALL = "#83B884"; CREAM = "#F3ECE0"; PAPER = "#FBF8F3"; STEEL = "#56606B"
STEELL = "#A7B1BC"; WATER = "#4A90C2"; WATERL = "#9CC7E6"; MEAT = "#E7A29A"; MEATD = "#8C3A33"
POT = "#F2D58C"; POTD = "#D9BC6E"; FAT = "#FFF4E0"; LEAF = "#5FA35F"; BLK = "#2B2B2B"; AMBER = "#D9A441"
S = f'stroke="{INK}" stroke-width="2" stroke-linejoin="round"'


def svg(w, h, body, label):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" '
            f'role="img" aria-label="{label}">{body}</svg>')


def save(name, w, h, body, label):
    open(os.path.join(OUT, name + ".svg"), "w", encoding="utf-8").write(svg(w, h, body, label))


# ------------------------------------------------------------------ icons 96x96
def bottle(body_c, cap_c, label_c, tall=1.0):
    t = int(20 * tall)
    return (f'<rect x="38" y="{8}" width="20" height="12" rx="3" fill="{cap_c}" {S}/>'
            f'<path d="M40 20 h16 v{6+t//4} q14 6 14 22 v34 q0 6 -6 6 h-32 q-6 0 -6 -6 v-34 q0 -16 14 -22 z" fill="{body_c}" {S}/>'
            f'<rect x="32" y="52" width="32" height="22" rx="3" fill="{label_c}" {S}/>')


ICONS = {
    "soy_light": ("生抽", bottle("#8A5A2B", CHILI, CREAM)),
    "soy_dark": ("老抽", bottle("#3A2216", SOY, POT)),
    "oyster": ("蚝油", '<rect x="40" y="10" width="16" height="10" rx="3" fill="#D24B2A" ' + S + '/><path d="M36 20 h24 v6 q12 4 12 18 v36 q0 6 -6 6 h-36 q-6 0 -6 -6 v-36 q0 -14 12 -18 z" fill="#5A321C" ' + S + '/><ellipse cx="48" cy="60" rx="16" ry="12" fill="' + POT + '" ' + S + '/>'),
    "vinegar": ("香醋", bottle("#2E1A12", "#C9A227", "#E8D9B0", 1.3)),
    "rice_vinegar": ("米醋", bottle("#EADFC9", STEEL, PAPER, 1.3)),
    "shaoxing": ("料酒", f'<path d="M30 30 q-10 10 -10 28 q0 22 28 28 q28 -6 28 -28 q0 -18 -10 -28 z" fill="#8C5A3C" {S}/><rect x="34" y="18" width="28" height="14" rx="4" fill="{CHILI}" {S}/><rect x="36" y="46" width="24" height="22" fill="{CREAM}" {S}/>'),
    "doubanjiang": ("豆瓣酱", f'<rect x="20" y="30" width="56" height="54" rx="8" fill="#B5321F" {S}/><rect x="18" y="20" width="60" height="14" rx="4" fill="{CHILID}" {S}/><g fill="#7E1A10"><circle cx="34" cy="52" r="4"/><circle cx="52" cy="60" r="4"/><circle cx="64" cy="46" r="4"/><circle cx="42" cy="70" r="4"/></g>'),
    "douchi": ("豆豉", f'<ellipse cx="48" cy="70" rx="34" ry="12" fill="{CREAM}" {S}/>' + "".join(f'<ellipse cx="{x}" cy="{y}" rx="7" ry="5" fill="{BLK}" stroke="#000" stroke-width="1"/>' for x, y in [(34, 62), (48, 58), (62, 62), (40, 52), (56, 50), (48, 66), (30, 70), (66, 70), (48, 44)])),
    "msg": ("味精", f'<rect x="28" y="30" width="40" height="54" rx="6" fill="{PAPER}" {S}/><rect x="26" y="20" width="44" height="12" rx="4" fill="{STEELL}" {S}/>' + "".join(f'<rect x="{x}" y="{y}" width="6" height="6" fill="#FFFFFF" stroke="{STEEL}" stroke-width="1" transform="rotate(20 {x+3} {y+3})"/>' for x, y in [(36, 50), (48, 56), (56, 46), (40, 66), (54, 70)])),
    "salt": ("盐", f'<path d="M30 40 h36 l-4 44 h-28 z" fill="{PAPER}" {S}/><path d="M32 28 q16 -14 32 0 v12 h-32 z" fill="{STEELL}" {S}/><g fill="{INK}"><circle cx="42" cy="22" r="2"/><circle cx="48" cy="20" r="2"/><circle cx="54" cy="22" r="2"/></g>'),
    "sugar": ("糖", "".join(f'<rect x="{x}" y="{y}" width="22" height="22" rx="3" fill="#FFFFFF" {S}/>' for x, y in [(22, 54), (46, 54), (34, 32), (58, 32)])),
    "rock_sugar": ("冰糖", "".join(f'<path d="M{x} {y} l12 -8 l12 8 l-4 14 h-16 z" fill="#F6E7B0" {S}/>' for x, y in [(20, 60), (46, 64), (34, 40), (58, 42)])),
    "star_anise": ("八角", '<g transform="translate(48 50)">' + "".join(f'<path d="M0 0 L-7 -30 Q0 -38 7 -30 Z" fill="{SOY}" stroke="{INK}" stroke-width="1.5" transform="rotate({a})"/>' for a in range(0, 360, 45)) + f'<circle r="6" fill="{SOYL}" stroke="{INK}" stroke-width="1.5"/></g>'),
    "cassia": ("桂皮", f'<path d="M16 60 l56 -30 q10 4 6 14 l-56 30 q-10 -4 -6 -14 z" fill="#9C5A2E" {S}/><path d="M22 66 q-2 -8 6 -12" fill="none" stroke="{INK}" stroke-width="2"/>'),
    "bay": ("香叶", f'<path d="M20 76 Q24 24 76 20 Q72 72 20 76 Z" fill="{LEAF}" {S}/><path d="M20 76 L76 20" stroke="{INK}" stroke-width="1.5"/>'),
    "scallion": ("葱", f'<rect x="24" y="56" width="48" height="16" rx="8" fill="#F4F1E6" {S}/><path d="M66 58 q10 -30 18 -40" fill="none" stroke="{SCAL}" stroke-width="7" stroke-linecap="round"/><path d="M60 58 q4 -34 4 -46" fill="none" stroke="{LEAF}" stroke-width="7" stroke-linecap="round"/><path d="M24 62 l-10 -4 M24 66 l-12 0 M24 70 l-10 4" stroke="{INK}" stroke-width="1.5"/>'),
    "ginger": ("姜", f'<path d="M18 60 q0 -18 16 -16 q4 -16 18 -10 q14 -10 22 6 q12 6 4 20 q-6 14 -24 10 q-10 8 -22 2 q-14 2 -14 -12 z" fill="{POT}" {S}/><path d="M40 50 q4 4 0 8 M60 46 q4 4 0 8" fill="none" stroke="{SOY}" stroke-width="1.5"/>'),
    "garlic": ("蒜", f'<path d="M48 14 q4 10 8 14 q22 10 22 34 q0 22 -30 22 q-30 0 -30 -22 q0 -24 22 -34 q4 -4 8 -14 z" fill="#FAF6EE" {S}/><path d="M48 30 q-8 20 -2 52 M48 30 q10 20 4 52" fill="none" stroke="{STEELL}" stroke-width="1.5"/>'),
    "dried_chili": ("干辣椒", f'<path d="M22 70 Q40 30 76 26 Q80 34 72 38 Q48 46 30 78 Z" fill="{CHILI}" {S}/><path d="M74 28 l8 -10" stroke="{SCAL}" stroke-width="4" stroke-linecap="round"/><path d="M30 58 q14 -14 30 -20" fill="none" stroke="{CHILID}" stroke-width="2"/>'),
    "sichuan_pepper": ("花椒", "".join(f'<circle cx="{x}" cy="{y}" r="9" fill="#9E3B2A" {S}/><path d="M{x-4} {y} q4 -6 8 0" fill="none" stroke="{BLK}" stroke-width="1.5"/>' for x, y in [(36, 56), (54, 50), (46, 70), (62, 68), (30, 74)]) + f'<path d="M54 41 q6 -14 18 -18" fill="none" stroke="{SOY}" stroke-width="2"/>'),
    "chili_flakes": ("辣椒面", f'<ellipse cx="48" cy="70" rx="34" ry="12" fill="{CREAM}" {S}/>' + "".join(f'<rect x="{x}" y="{y}" width="5" height="4" fill="{CHILI}"/>' for x, y in [(30, 64), (40, 60), (52, 58), (62, 64), (46, 68), (36, 70), (58, 70), (48, 52), (42, 56)])),
    "chili_oil": ("辣椒油", f'<rect x="24" y="34" width="48" height="50" rx="8" fill="#C7361F" {S}/><rect x="22" y="22" width="52" height="14" rx="4" fill="{SOY}" {S}/><rect x="24" y="34" width="48" height="16" fill="#E8833A" opacity=".7"/>'),
    "cornstarch": ("淀粉", f'<path d="M24 30 h48 v54 h-48 z" fill="#F7F2E6" {S}/><path d="M24 30 l8 -14 h32 l8 14" fill="#E9DFC9" {S}/><rect x="30" y="46" width="36" height="22" fill="{POT}" {S}/>'),
    "oil": ("食用油", bottle("#F0C94A", SCAL, PAPER, 1.4)),
    "sesame_oil": ("香油", f'<rect x="40" y="16" width="16" height="10" rx="3" fill="{CHILI}" {S}/><path d="M38 26 h20 v8 q10 4 10 16 v30 q0 6 -6 6 h-28 q-6 0 -6 -6 v-30 q0 -12 10 -16 z" fill="#B5732A" {S}/><rect x="34" y="56" width="28" height="16" fill="{CREAM}" {S}/>'),
    "white_pepper": ("白胡椒", f'<rect x="32" y="34" width="32" height="50" rx="6" fill="{PAPER}" {S}/><path d="M32 34 q16 -18 32 0" fill="{STEELL}" {S}/>'),
    "stock": ("鸡汤", f'<path d="M26 26 h44 v58 h-44 z" fill="#F6E7B0" {S}/><path d="M26 26 l10 -12 h24 l10 12" fill="#E9D58C" {S}/><path d="M38 52 q10 -12 20 0 q-2 12 -10 12 q-8 0 -10 -12 z" fill="{SOYL}" {S}/>'),
    "egg": ("鸡蛋", f'<ellipse cx="38" cy="56" rx="18" ry="24" fill="#F4E3C8" {S}/><ellipse cx="62" cy="60" rx="16" ry="21" fill="#FBF3E4" {S}/>'),
    "tofu": ("豆腐", f'<path d="M20 44 l28 -14 l28 14 v26 l-28 14 l-28 -14 z" fill="#FBF6EA" {S}/><path d="M20 44 l28 14 l28 -14 M48 58 v26" fill="none" stroke="{INK}" stroke-width="2"/>'),
    "beef": ("牛肉", f'<path d="M14 56 q4 -24 36 -26 q34 0 34 22 q0 22 -36 24 q-36 2 -34 -20 z" fill="#C2414A" {S}/><path d="M28 50 q12 -8 24 2 q10 6 20 -2" fill="none" stroke="#F3D5D0" stroke-width="3"/>'),
    "chicken": ("鸡肉", f'<path d="M22 60 q0 -26 30 -30 q30 0 30 24 q0 22 -28 24 q-32 2 -32 -18 z" fill="#F2C7A8" {S}/><path d="M36 54 q14 -6 28 2" fill="none" stroke="#D99C7A" stroke-width="3"/>'),
    "pork_belly": ("五花肉", f'<rect x="16" y="28" width="64" height="44" rx="4" fill="{FAT}" {S}/><rect x="16" y="28" width="64" height="8" fill="#D9A27A" {S}/><rect x="16" y="44" width="64" height="8" fill="{MEAT}"/><rect x="16" y="60" width="64" height="8" fill="{MEAT}"/>'),
    "ground_meat": ("肉末", f'<ellipse cx="48" cy="58" rx="34" ry="20" fill="{MEAT}" {S}/>' + "".join(f'<path d="M{x} {y} q4 -4 8 0" fill="none" stroke="{MEATD}" stroke-width="2"/>' for x, y in [(30, 54), (44, 50), (58, 56), (38, 64), (54, 66), (66, 50)])),
    "ribs": ("排骨", "".join(f'<rect x="{x}" y="34" width="16" height="36" rx="4" fill="{MEAT}" {S}/><rect x="{x+5}" y="26" width="6" height="52" rx="3" fill="{FAT}" {S}/>' for x in (18, 40, 62))),
    "fish": ("鱼", f'<path d="M14 50 q24 -24 52 -6 l16 -12 v36 l-16 -12 q-28 18 -52 -6 z" fill="{STEELL}" {S}/><circle cx="28" cy="46" r="3" fill="{INK}"/><path d="M44 40 q4 10 0 20" fill="none" stroke="{STEEL}" stroke-width="2"/>'),
    "potato": ("土豆", f'<path d="M18 52 q-2 -24 30 -26 q32 2 32 26 q0 24 -32 24 q-30 0 -30 -24 z" fill="#D9B26A" {S}/><g fill="{SOY}"><circle cx="36" cy="44" r="2"/><circle cx="58" cy="52" r="2"/><circle cx="46" cy="62" r="2"/></g>'),
    "cucumber": ("黄瓜", f'<rect x="12" y="38" width="72" height="22" rx="11" fill="{SCAL}" {S}/>' + "".join(f'<circle cx="{x}" cy="{y}" r="1.6" fill="{SCALL}"/>' for x, y in [(24, 44), (36, 52), (48, 44), (60, 52), (72, 46)])),
    "tomato": ("番茄", f'<circle cx="48" cy="54" r="28" fill="#D7372B" {S}/><path d="M48 26 l-10 -6 m10 6 l10 -6 m-10 6 l0 -10" stroke="{SCAL}" stroke-width="4" stroke-linecap="round"/>'),
    "green_beans": ("四季豆", "".join(f'<path d="M14 {y} q34 -12 68 0" fill="none" stroke="{SCAL}" stroke-width="9" stroke-linecap="round"/>' for y in (40, 56, 72))),
    "bok_choy": ("青菜", f'<path d="M40 84 q-24 -20 -18 -54 q14 -10 22 6 z" fill="{LEAF}" {S}/><path d="M56 84 q24 -20 18 -54 q-14 -10 -22 6 z" fill="{SCAL}" {S}/><path d="M40 84 q8 -40 8 -64 q0 24 8 64 z" fill="#E6F0D8" {S}/>'),
    "broccoli": ("西兰花", f'<rect x="42" y="56" width="12" height="28" fill="{SCALL}" {S}/>' + "".join(f'<circle cx="{x}" cy="{y}" r="14" fill="{SCAL}" {S}/>' for x, y in [(32, 48), (48, 38), (64, 48), (48, 54)])),
    "napa": ("大白菜", f'<path d="M30 86 q-14 -40 4 -70 q14 -6 28 0 q18 30 4 70 z" fill="#E9F2D8" {S}/><path d="M34 22 q14 -10 28 0 q4 20 -2 30 q-12 6 -24 0 q-6 -10 -2 -30 z" fill="{SCALL}" {S}/>'),
    "shiitake": ("香菇", f'<path d="M16 50 q0 -26 32 -26 q32 0 32 26 z" fill="#7A4A22" {S}/><rect x="42" y="50" width="12" height="28" rx="4" fill="#E9DFC9" {S}/>'),
    "wood_ear": ("木耳", f'<path d="M20 56 q-4 -30 28 -32 q34 2 28 30 q-6 24 -26 18 q-6 -10 -14 0 q-14 -2 -16 -16 z" fill="#2E2420" {S}/><path d="M34 46 q14 -8 28 2" fill="none" stroke="#5A4A44" stroke-width="2"/>'),
    "peanuts": ("花生", "".join(f'<path d="M{x} {y} q-10 -4 -6 -14 q6 -8 14 0 q8 -8 14 0 q4 10 -6 14 q-8 6 -16 0 z" fill="#E0B07A" {S}/>' for x, y in [(30, 52), (54, 72), (60, 46)])),
    "flour": ("面粉", f'<path d="M26 30 q22 -10 44 0 l6 54 h-56 z" fill="#FBF8F3" {S}/><path d="M34 52 q14 -10 28 0 q-6 14 -14 14 q-8 0 -14 -14 z" fill="{POT}" {S}/>'),
    "yeast": ("酵母", f'<rect x="22" y="28" width="52" height="56" rx="4" fill="#E8C44A" {S}/><path d="M22 36 h52" stroke="{INK}" stroke-width="2"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="#FFFFFF" stroke="{INK}" stroke-width="1.5"/>' for x, y in [(38, 56), (52, 62), (46, 72), (60, 50)])),
    "rice": ("米饭", f'<path d="M14 46 h68 q-4 34 -34 34 q-30 0 -34 -34 z" fill="#F7F2E6" {S}/><path d="M18 46 q30 -26 60 0" fill="#FFFFFF" {S}/><rect x="18" y="56" width="60" height="6" fill="{WATER}" opacity=".6"/>'),
    "carrot": ("胡萝卜", f'<path d="M22 72 L70 28 q10 2 8 12 L30 82 q-10 0 -8 -10 z" fill="#E77A2A" {S}/><path d="M72 30 l12 -14 M74 32 l14 -4" stroke="{SCAL}" stroke-width="4" stroke-linecap="round"/>'),
    "lettuce": ("生菜", f'<circle cx="48" cy="54" r="30" fill="{SCALL}" {S}/><path d="M30 46 q18 -14 36 0 M26 60 q22 -10 44 0" fill="none" stroke="{SCAL}" stroke-width="3"/>'),
    "water": ("水", f'<path d="M48 14 q24 34 24 50 a24 24 0 0 1 -48 0 q0 -16 24 -50 z" fill="{WATERL}" {S}/>'),
    "baking_soda": ("小苏打", f'<rect x="24" y="24" width="48" height="60" rx="4" fill="#F2A23A" {S}/><rect x="30" y="40" width="36" height="26" fill="#FFFFFF" {S}/>'),
    "ham": ("火腿", "".join(f'<rect x="{x}" y="{y}" width="16" height="16" rx="2" fill="#E88A8A" {S}/>' for x, y in [(24, 50), (44, 56), (64, 48), (36, 32), (54, 34)])),
    "peas": ("杂菜丁", "".join(f'<circle cx="{x}" cy="{y}" r="7" fill="{LEAF}" {S}/>' for x, y in [(30, 50), (46, 44), (62, 52), (38, 66)]) + "".join(f'<rect x="{x}" y="{y}" width="12" height="12" fill="#E77A2A" {S}/>' for x, y in [(52, 62), (24, 34), (66, 34)])),
    "leek": ("蒜苗", f'<path d="M20 80 L70 20" stroke="{SCAL}" stroke-width="10" stroke-linecap="round"/><path d="M28 80 L76 30" stroke="{LEAF}" stroke-width="8" stroke-linecap="round"/><path d="M14 86 l14 -14" stroke="#F4F1E6" stroke-width="10" stroke-linecap="round"/>'),
}

for k, (label, body) in ICONS.items():
    save("ic-" + k, 96, 96, body, label)

# ------------------------------------------------------------------ helpers for scenes
def pan(cx, cy, w, fill="none"):
    return f'<path d="M{cx-w/2} {cy} q{w/2} {w*0.32} {w} 0" fill="{fill}" stroke="{STEEL}" stroke-width="9" stroke-linecap="round"/>'


def pot(x, y, w, h, water=True):
    b = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{STEELL}" {S}/>'
    b += f'<rect x="{x-12}" y="{y+10}" width="14" height="8" rx="3" fill="{STEEL}"/><rect x="{x+w-2}" y="{y+10}" width="14" height="8" rx="3" fill="{STEEL}"/>'
    if water:
        b += f'<rect x="{x+6}" y="{y+18}" width="{w-12}" height="{h-26}" rx="6" fill="{WATERL}"/>'
    return b


def flame(cx, y, n=3):
    return "".join(f'<path d="M{cx-30+i*30} {y} q10 -34 20 0 z" fill="{CHILI}"/>' for i in range(n))


def bubbles(x, y, w, big=False, n=6):
    r = 9 if big else 4
    return "".join(f'<circle cx="{x+10+i*(w-20)/(n-1):.0f}" cy="{y + (i%2)*10}" r="{r}" fill="#FFFFFF" stroke="{WATER}" stroke-width="2"/>' for i in range(n))


def cross(x, y, s=18):
    return f'<path d="M{x-s} {y-s} L{x+s} {y+s} M{x+s} {y-s} L{x-s} {y+s}" stroke="{CHILI}" stroke-width="6" stroke-linecap="round"/>'


def check(x, y, s=18):
    return f'<path d="M{x-s} {y} L{x-s/3} {y+s*0.7} L{x+s} {y-s*0.8}" fill="none" stroke="{SCAL}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'


def arrow(x1, y1, x2, y2, c=INK):
    import math
    a = math.atan2(y2 - y1, x2 - x1)
    hx1, hy1 = x2 - 14 * math.cos(a - 0.45), y2 - 14 * math.sin(a - 0.45)
    hx2, hy2 = x2 - 14 * math.cos(a + 0.45), y2 - 14 * math.sin(a + 0.45)
    return (f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="4" stroke-linecap="round"/>'
            f'<path d="M{x2} {y2} L{hx1:.1f} {hy1:.1f} L{hx2:.1f} {hy2:.1f} z" fill="{c}"/>')


def bowl(cx, cy, w, fill=CREAM, inner=None):
    b = f'<path d="M{cx-w/2} {cy} h{w} q-6 {w*0.45} {-w/2} {w*0.45} q{-w/2+6} 0 {-w/2} {-w*0.45} z" fill="{fill}" {S}/>'
    if inner:
        b += f'<ellipse cx="{cx}" cy="{cy}" rx="{w/2-4}" ry="8" fill="{inner}"/>'
    return b


def thermo(x, y, h, level, c=CHILI):
    return (f'<rect x="{x}" y="{y}" width="14" height="{h}" rx="7" fill="#FFFFFF" {S}/>'
            f'<rect x="{x+4}" y="{y+h-level}" width="6" height="{level}" fill="{c}"/>'
            f'<circle cx="{x+7}" cy="{y+h+8}" r="12" fill="{c}" {S}/>')


# ------------------------------------------------------------------ step diagrams 380x260
W, H = 380, 260
STEPS = {}

# 酸辣土豆丝：冲洗表面淀粉
STEPS["tudousi"] = ("冲洗土豆丝：水从浑到清", bowl(100, 120, 150, CREAM, "#E8E2D0") + "".join(f'<line x1="{50+i*10}" y1="{116+(i%3)*3}" x2="{110+i*8}" y2="{106+(i%2)*6}" stroke="{POTD}" stroke-width="3"/>' for i in range(7)) + arrow(190, 130, 230, 130) + bowl(290, 120, 150, CREAM, WATERL) + "".join(f'<line x1="{240+i*10}" y1="{116+(i%3)*3}" x2="{300+i*8}" y2="{106+(i%2)*6}" stroke="{POTD}" stroke-width="3"/>' for i in range(7)) + f'<path d="M80 40 q10 -20 20 0" fill="none" stroke="{WATER}" stroke-width="4"/><path d="M270 40 q10 -20 20 0" fill="none" stroke="{WATER}" stroke-width="4"/>')
# 拍黄瓜：盐拉出水分
STEPS["paihuanggua"] = ("撒盐后水分被拉出", "".join(f'<path d="M{x} {y} l34 -6 l8 26 l-34 8 z" fill="{SCAL}" {S}/><path d="M{x+6} {y+4} l24 -4 l4 16 l-24 4 z" fill="#CFE6B8"/>' for x, y in [(70, 110), (130, 96), (180, 120), (110, 150), (170, 160)]) + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#FFFFFF" stroke="{STEEL}" stroke-width="1"/>' for x, y in [(90, 90), (150, 80), (200, 100), (130, 130), (210, 150)]) + "".join(f'<path d="M{x} {y} q6 10 0 16 q-6 -6 0 -16 z" fill="{WATER}"/>' for x, y in [(112, 190), (160, 205), (220, 196), (250, 150), (60, 160)]) + f'<ellipse cx="160" cy="226" rx="140" ry="14" fill="{WATERL}" opacity=".6"/>')
# 蚝油牛肉：逆纹切
STEPS["haoyou"] = ("逆纹切：刀与肌纤维垂直", f'<rect x="50" y="70" width="280" height="130" rx="18" fill="#C2414A" {S}/>' + "".join(f'<line x1="60" y1="{86+i*16}" x2="320" y2="{86+i*16}" stroke="#F3D5D0" stroke-width="3"/>' for i in range(7)) + f'<rect x="220" y="20" width="22" height="200" fill="{STEELL}" {S} transform="rotate(0)"/><rect x="214" y="10" width="34" height="26" rx="4" fill="{SOY}" {S}/>' + arrow(110, 236, 330, 236, SCAL))
# 水滑鸡片：微沸，不大滚
STEPS["huaji"] = ("水温：微沸 ✓，大滚 ✗", pot(30, 90, 140, 120) + bubbles(40, 120, 120, False, 5) + check(100, 50) + pot(220, 90, 140, 120) + bubbles(230, 116, 120, True, 4) + cross(290, 50) + flame(100, 250) + flame(290, 250))
# 番茄炒蛋：大块嫩蛋，八成熟盛出
STEPS["fanqie"] = ("鸡蛋八成熟（仍湿润）就盛出", pan(130, 120, 220) + "".join(f'<path d="M{x} {y} q14 -22 30 -4 q12 14 -6 22 q-20 6 -24 -18 z" fill="#F7D96A" {S}/>' for x, y in [(60, 122), (100, 132), (140, 124), (178, 116)]) + arrow(250, 130, 300, 130) + bowl(330, 120, 80, CREAM) + f'<path d="M310 112 q10 -12 20 0" fill="#F7D96A" {S}/>')
# 干煸四季豆：起皱焦斑
STEPS["ganbian"] = ("煎到表皮起皱、出现焦斑", f'<path d="M30 80 q160 -40 320 0" fill="none" stroke="{SCAL}" stroke-width="22" stroke-linecap="round"/>' + check(350, 40) + f'<path d="M30 180 q40 -14 80 -6 q40 -16 80 -4 q40 -14 80 -6 q40 -12 80 0" fill="none" stroke="#5E8A3A" stroke-width="22" stroke-linecap="round"/>' + "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5" fill="{SOY}"/>' for x, y in [(70, 176), (130, 172), (200, 176), (260, 170), (320, 176)]) + "".join(f'<path d="M{x} 166 q4 8 0 16" fill="none" stroke="#3E5A26" stroke-width="2"/>' for x in (100, 160, 230, 290)))
# 蒜蓉炒青菜：甩干
STEPS["qingcai"] = ("湿菜下锅变「煮」；甩干再炒", bowl(100, 120, 150, "#FFFFFF") + f'<path d="M40 120 q60 -70 120 0" fill="{SCAL}" {S}/>' + "".join(f'<path d="M{x} {y} q5 9 0 14 q-5 -5 0 -14 z" fill="{WATER}"/>' for x, y in [(60, 90), (90, 70), (130, 80), (150, 100), (110, 150), (80, 160)]) + cross(100, 30) + arrow(185, 130, 225, 130) + bowl(290, 120, 150, "#FFFFFF") + f'<path d="M230 120 q60 -70 120 0" fill="{SCAL}" {S}/>' + check(290, 30))
# 清蒸鱼：垫高让蒸汽流通
STEPS["qingzheng"] = ("鱼架在葱姜上，蒸汽从下面流过", f'<ellipse cx="190" cy="190" rx="160" ry="26" fill="{CREAM}" {S}/>' + "".join(f'<rect x="{x}" y="160" width="16" height="22" rx="4" fill="{POT}" {S}/>' for x in (90, 150, 210, 270)) + f'<path d="M50 150 q120 -70 250 0 l40 -26 v52 l-40 -26 q-130 60 -250 0 z" fill="{STEELL}" {S}/><circle cx="80" cy="140" r="5" fill="{INK}"/>' + "".join(arrow(x, 205, x + 40, 172, WATER) for x in (60, 170, 280)))
# 白切鸡：温度计 165°F
STEPS["baiqie"] = ("探针插大腿最厚处，到 165°F", f'<path d="M80 200 q-30 -60 20 -110 q60 -40 130 -10 q60 40 30 110 q-80 40 -180 10 z" fill="#F2D9B0" {S}/><path d="M250 190 q50 10 70 -20 q10 -20 -10 -30 q-30 10 -60 30 z" fill="#F2D9B0" {S}/>' + f'<line x1="290" y1="40" x2="270" y2="170" stroke="{STEEL}" stroke-width="6"/><circle cx="292" cy="32" r="26" fill="#FFFFFF" {S}/><path d="M292 32 l12 -12" stroke="{CHILI}" stroke-width="4"/>')
# 白灼菜心：45–60 秒保持翠绿
STEPS["caixin"] = ("焯 45–60 秒保持翠绿；久煮变橄榄色", f'<circle cx="80" cy="120" r="56" fill="#FFFFFF" {S}/><path d="M80 120 L80 74 A46 46 0 0 1 120 143 Z" fill="{SCALL}"/><circle cx="80" cy="120" r="5" fill="{INK}"/>' + f'<rect x="170" y="70" width="90" height="100" rx="12" fill="{SCAL}" {S}/>' + check(215, 200) + f'<rect x="280" y="70" width="90" height="100" rx="12" fill="#7D8A3A" {S}/>' + cross(325, 200))
# 红烧肉：炒糖色四阶段
STEPS["hongshaorou"] = ("炒糖色：融化 → 大泡 → 枣红 ✓ → 焦黑 ✗", "".join(f'<circle cx="{50+i*93}" cy="110" r="38" fill="{c}" {S}/>' for i, c in enumerate(["#F6E7B0", "#E2B04A", "#9A4A1E", "#2A1208"])) + bubbles(108, 104, 70, True, 3) + check(236, 190) + cross(329, 190))
# 红烧牛腩：胶原随时间变明胶
STEPS["niurou"] = ("胶原久炖 1.5–2 小时转成明胶", "".join(f'<path d="M30 {80+i*20} q30 -10 60 0 t60 0" fill="none" stroke="#E7D3B8" stroke-width="7"/>' for i in range(4)) + f'<rect x="20" y="60" width="140" height="100" rx="14" fill="none" stroke="{INK}" stroke-width="2"/>' + arrow(175, 110, 215, 110) + f'<rect x="230" y="60" width="140" height="100" rx="14" fill="#F3E2B8" opacity=".85" {S}/>' + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#E7D3B8"/>' for x, y in [(260, 90), (300, 120), (340, 90), (280, 140), (330, 140)]) + f'<circle cx="190" cy="210" r="30" fill="#FFFFFF" {S}/><path d="M190 210 v-20 M190 210 l14 8" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
# 酸辣汤：沸腾中细流淋芡
STEPS["suanla"] = ("汤保持沸腾，淀粉水细流淋入并搅动", pot(90, 120, 200, 110) + bubbles(100, 144, 180, True, 5) + bowl(110, 40, 70, "#FFFFFF", "#F7F2E6") + f'<path d="M140 64 q30 10 40 60" fill="none" stroke="#F7F2E6" stroke-width="7"/><path d="M140 64 q30 10 40 60" fill="none" stroke="{STEELL}" stroke-width="1"/>' + f'<path d="M260 30 L220 150" stroke="{SOY}" stroke-width="8" stroke-linecap="round"/><path d="M200 170 q20 -20 40 0" fill="none" stroke="{INK}" stroke-width="3"/>' + flame(190, 256))
# 蚝油生菜：淀粉会沉底，下锅前再搅
STEPS["shengcai"] = ("淀粉会沉底：下锅前再搅一次", bowl(100, 110, 150, "#FFFFFF", "#D8C3A0") + f'<rect x="45" y="150" width="110" height="14" rx="7" fill="#FFFFFF" stroke="{STEELL}"/>' + cross(100, 30) + arrow(185, 130, 225, 130) + bowl(290, 110, 150, "#FFFFFF", "#E9DDC8") + f'<path d="M290 40 L300 140" stroke="{SOY}" stroke-width="6" stroke-linecap="round"/><path d="M262 150 q28 -20 56 0" fill="none" stroke="{INK}" stroke-width="3"/>' + check(350, 40))
# 饺子：挤干白菜
STEPS["jiaozi"] = ("腌过的白菜包在布里用力挤干", f'<path d="M110 60 q80 -30 160 0 q20 60 -10 110 q-70 30 -140 0 q-30 -50 -10 -110 z" fill="#F7F2E6" {S}/>' + "".join(f'<path d="M{x} {y} q14 -8 28 0" fill="none" stroke="{SCALL}" stroke-width="5"/>' for x, y in [(150, 100), (190, 90), (170, 130), (210, 120)]) + "".join(f'<path d="M{x} {y} q7 12 0 20 q-7 -8 0 -20 z" fill="{WATER}"/>' for x, y in [(150, 196), (190, 210), (230, 196), (175, 230), (215, 236)]) + f'<path d="M70 120 q30 -30 50 0" fill="none" stroke="{INK}" stroke-width="3"/><path d="M310 120 q-30 -30 -50 0" fill="none" stroke="{INK}" stroke-width="3"/>')
# 饺子：点水
STEPS["jiaozi2"] = ("点水：水滚 → 加冷水 → 再滚，重复 2–3 次", "".join(pot(14 + i * 124, 110, 100, 90) + (bubbles(20 + i * 124, 130, 88, True, 3) if i != 1 else "") + "".join(f'<path d="M{34+i*124+j*22} 146 q10 -10 20 0 q-10 8 -20 0 z" fill="#FBF8F3" {S}/>' for j in range(3)) for i in range(3)) + f'<path d="M180 40 q20 20 0 60" fill="none" stroke="{WATER}" stroke-width="6"/><path d="M168 30 h30 v14 h-30 z" fill="{WATERL}" {S}/>' + arrow(118, 170, 136, 170) + arrow(242, 170, 260, 170))
# 葱油饼：抹油酥卷起盘成层
STEPS["congyoubing"] = ("抹油酥、卷起、盘成螺旋 → 煎出层次", f'<rect x="20" y="60" width="150" height="70" rx="8" fill="#F7EBD0" {S}/>' + "".join(f'<circle cx="{x}" cy="{y}" r="4" fill="{SCAL}"/>' for x, y in [(40, 80), (70, 100), (100, 82), (130, 108), (150, 76), (60, 118)]) + arrow(180, 95, 215, 95) + f'<circle cx="290" cy="110" r="66" fill="#F7EBD0" {S}/><path d="M290 110 m0 -10 a10 10 0 1 1 -2 0 m2 -14 a24 24 0 1 1 -4 0 m4 -14 a38 38 0 1 1 -6 0 m6 -14 a52 52 0 1 1 -8 0" fill="none" stroke="{SOYL}" stroke-width="3"/>')
# 馒头：二次醒发程度
STEPS["mantou"] = ("二次醒发：略膨胀即可，不要到两倍大", f'<path d="M20 190 q0 -50 50 -50 q50 0 50 50 z" fill="#FBF8F3" {S}/><path d="M140 190 q0 -70 60 -70 q60 0 60 70 z" fill="#FBF8F3" {S}/>' + check(200, 90) + f'<path d="M270 190 q-4 -90 54 -92 q54 2 50 92 z" fill="#FBF8F3" {S}/><path d="M290 150 q10 -6 20 0 M320 140 q10 -6 20 0" fill="none" stroke="{STEELL}" stroke-width="2"/>' + cross(324, 70) + f'<line x1="10" y1="192" x2="370" y2="192" stroke="{INK}" stroke-width="2"/>')
# 碱水面：烤小苏打
STEPS["jianshui"] = ("小苏打 → 烤 1 小时 → 碳酸钠（戴手套、远离眼睛）", f'<rect x="20" y="110" width="110" height="20" rx="4" fill="{STEELL}" {S}/><path d="M30 110 q45 -30 90 0" fill="#FFFFFF" {S}/>' + arrow(140, 120, 180, 120) + f'<rect x="190" y="50" width="160" height="140" rx="12" fill="{STEEL}" {S}/><rect x="206" y="66" width="128" height="90" rx="8" fill="#F2A23A" opacity=".75"/><rect x="220" y="120" width="100" height="14" fill="{STEELL}"/>' + f'<path d="M300 210 l22 40 h-44 z" fill="#F2C94C" {S}/><rect x="298" y="222" width="4" height="14" fill="{INK}"/><circle cx="300" cy="242" r="2.5" fill="{INK}"/>')
# 米饭：水量比例
STEPS["mifan"] = ("体积比：米 1 : 水 1.1–1.3（美式包装 1:2 偏软）", f'<rect x="40" y="140" width="70" height="80" fill="#F7F2E6" {S}/><rect x="140" y="116" width="70" height="104" fill="{WATERL}" {S}/>' + check(175, 88) + f'<rect x="260" y="60" width="70" height="160" fill="{WATERL}" {S}/>' + cross(295, 32) + f'<line x1="20" y1="220" x2="360" y2="220" stroke="{INK}" stroke-width="2"/>')
# 炒饭：冷饭粒粒分开 vs 新饭成团
STEPS["chaofan"] = ("冷藏饭粒粒分开；热的新饭容易结团", "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5" fill="#FFFFFF" stroke="{INK}" stroke-width="1.5" transform="rotate({(x*7)%60-30} {x} {y})"/>' for x, y in [(40, 80), (70, 100), (100, 76), (60, 130), (100, 120), (130, 100), (40, 150), (80, 160), (120, 150), (140, 70)]) + check(90, 210) + f'<path d="M230 90 q60 -40 110 10 q20 60 -40 80 q-70 10 -80 -40 z" fill="#FFFFFF" {S}/>' + "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5" fill="none" stroke="{STEELL}" stroke-width="1.5"/>' for x, y in [(260, 110), (290, 100), (320, 120), (280, 140), (310, 150)]) + cross(290, 210))
# 麻婆：小火炒出红油
STEPS["mapo"] = ("小火炒豆瓣，油色变红亮", pan(190, 110, 300) + f'<path d="M60 116 q130 70 260 0" fill="#C7361F" opacity=".85"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="6" fill="#7E1A10"/>' for x, y in [(140, 140), (180, 150), (220, 146), (250, 134), (160, 128)]) + f'<path d="M160 230 q8 -18 16 0 z" fill="{CHILI}"/><path d="M204 230 q8 -18 16 0 z" fill="{CHILI}"/>')
# 宫保：辣椒颜色
STEPS["gongbao"] = ("干辣椒炒到深红即可，发黑就苦", "".join(f'<path d="M{30+i*120} 150 Q{60+i*120} 70 {120+i*120} 60 Q{126+i*120} 70 {116+i*120} 76 Q{80+i*120} 90 {44+i*120} 158 Z" fill="{c}" {S}/>' for i, c in enumerate([CHILI, "#7E0E1E", "#1E1210"])) + check(80, 210) + check(200, 210) + cross(320, 210))
# 豉汁排骨：单层铺平
STEPS["chizhi"] = ("排骨单层铺在浅盘里，受热均匀", f'<ellipse cx="190" cy="150" rx="170" ry="60" fill="{CREAM}" {S}/>' + "".join(f'<rect x="{x}" y="{y}" width="34" height="26" rx="8" fill="{MEAT}" {S}/>' for x, y in [(70, 120), (115, 112), (160, 120), (205, 112), (250, 120), (95, 156), (140, 160), (185, 156), (230, 160)]) + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="{BLK}"/>' for x, y in [(90, 130), (130, 124), (175, 132), (220, 124), (265, 132), (155, 170), (200, 168)]) + "".join(f'<path d="M{x} 70 q-8 -16 0 -32 q8 -16 0 -32" fill="none" stroke="{STEEL}" stroke-width="3"/>' for x in (110, 190, 270)))

for k, (label, body) in STEPS.items():
    save("st-" + k, W, H, body, label)

# ------------------------------------------------------------------ opener art 460x200
OW, OH = 460, 230
OPEN = {}
OPEN["knife"] = ("砧板、菜刀与切好的土豆丝", f'<ellipse cx="230" cy="150" rx="210" ry="40" fill="#C9A274" {S}/><ellipse cx="230" cy="140" rx="210" ry="40" fill="#E2BF8E" {S}/>' + "".join(f'<line x1="{120+i*7}" y1="{132+(i%3)*4}" x2="{220+i*6}" y2="{122+(i%2)*5}" stroke="{POTD}" stroke-width="4"/>' for i in range(10)) + f'<path d="M260 60 h130 v60 h-110 q-20 0 -20 -20 z" fill="{STEELL}" {S}/><rect x="390" y="76" width="56" height="26" rx="8" fill="{SOY}" {S}/><circle cx="296" cy="74" r="5" fill="#FFFFFF" {S}/>')
OPEN["velvet"] = ("碗中上浆的肉片：蛋清、淀粉与油", bowl(170, 80, 240, "#FFFFFF", "#F7EBD0") + "".join(f'<path d="M{x} {y} q20 -12 40 0 q-20 10 -40 0 z" fill="{MEAT}" {S}/>' for x, y in [(80, 84), (120, 92), (170, 84), (210, 94), (140, 76)]) + f'<ellipse cx="370" cy="110" rx="40" ry="50" fill="#F4E3C8" {S}/><ellipse cx="370" cy="110" rx="18" ry="20" fill="#F7D96A"/>' + f'<rect x="330" y="20" width="80" height="40" rx="6" fill="#F7F2E6" {S}/>')
OPEN["stirfry"] = ("炒锅在大火上，食材被翻起", pan(230, 110, 360) + "".join(f'<rect x="{x}" y="{y}" width="34" height="18" rx="5" fill="{c}" {S} transform="rotate({r} {x+17} {y+9})"/>' for x, y, c, r in [(170, 120, MEAT, 0), (215, 126, SCAL, 0), (260, 118, MEAT, 0), (190, 40, SCAL, -25), (250, 30, MEAT, 20), (300, 60, CHILI, 10)]) + flame(230, 200, 3) + f'<path d="M40 110 L10 90" stroke="{SOY}" stroke-width="12" stroke-linecap="round"/>')
OPEN["steam"] = ("叠起的竹蒸笼冒着蒸汽", "".join(f'<rect x="130" y="{y}" width="200" height="46" rx="10" fill="#D8B27A" {S}/><line x1="130" y1="{y+23}" x2="330" y2="{y+23}" stroke="{SOY}" stroke-width="2"/>' for y in (100, 146)) + f'<path d="M120 100 q110 -56 220 0 z" fill="#E2C08E" {S}/>' + "".join(f'<path d="M{x} 50 q-10 -16 0 -32 q10 -16 0 -32" fill="none" stroke="{STEELL}" stroke-width="5" stroke-linecap="round"/>' for x in (180, 230, 280)) + f'<ellipse cx="230" cy="196" rx="140" ry="8" fill="{STEELL}"/>')
OPEN["braise"] = ("砂锅里红亮的红烧肉", f'<path d="M80 80 h300 v70 q0 40 -40 40 h-220 q-40 0 -40 -40 z" fill="#5A3324" {S}/><ellipse cx="230" cy="80" rx="150" ry="22" fill="#7A3A1E" {S}/>' + "".join(f'<rect x="{x}" y="66" width="34" height="26" rx="5" fill="#9A4A1E" {S}/><rect x="{x}" y="66" width="34" height="8" fill="#C77A3A"/>' for x in (120, 165, 210, 255, 300)) + f'<path d="M60 96 h22 M378 96 h22" stroke="{INK}" stroke-width="10" stroke-linecap="round"/><path d="M200 40 q-8 -14 0 -28 M260 40 q-8 -14 0 -28" fill="none" stroke="{STEELL}" stroke-width="4"/>')
OPEN["thicken"] = ("勺子把芡汁淋进汤里", pot(120, 90, 220, 100) + f'<rect x="126" y="108" width="208" height="76" rx="6" fill="#C99A5A"/>' + f'<path d="M300 20 L230 90" stroke="{SOY}" stroke-width="10" stroke-linecap="round"/><ellipse cx="226" cy="94" rx="22" ry="10" fill="#F7F2E6" {S}/><path d="M220 104 q4 20 0 40" fill="none" stroke="#F7F2E6" stroke-width="6"/>')
OPEN["dough"] = ("面团、擀面杖和饺子", f'<path d="M40 160 q0 -70 80 -70 q80 0 80 70 z" fill="#FBF3E4" {S}/><rect x="190" y="70" width="230" height="22" rx="11" fill="#C9A274" {S} transform="rotate(-12 305 81)"/>' + "".join(f'<path d="M{x} 170 q30 -50 60 0 q-30 12 -60 0 z" fill="#FBF8F3" {S}/><path d="M{x+10} 162 q20 -30 40 0" fill="none" stroke="{STEELL}" stroke-width="2"/>' for x in (230, 300, 370)))
OPEN["rice"] = ("电饭煲和一碗米饭", f'<rect x="60" y="70" width="170" height="120" rx="40" fill="#F7F2E6" {S}/><path d="M60 100 q85 -60 170 0" fill="#E9E2D4" {S}/><rect x="120" y="140" width="50" height="20" rx="6" fill="{CHILI}" {S}/>' + bowl(340, 120, 160, "#FFFFFF") + f'<path d="M262 120 q78 -60 156 0" fill="#FFFFFF" {S}/><path d="M300 104 l8 -4 M330 96 l8 2 M360 100 l6 6" stroke="{STEELL}" stroke-width="2"/>')
OPEN["flavor"] = ("调料：豆瓣酱、酱油、花椒与辣椒", f'<g transform="translate(20 50) scale(1.4)">{ICONS["doubanjiang"][1]}</g><g transform="translate(140 40) scale(1.5)">{ICONS["soy_light"][1]}</g><g transform="translate(270 70) scale(1.2)">{ICONS["sichuan_pepper"][1]}</g><g transform="translate(350 60) scale(1.2)">{ICONS["dried_chili"][1]}</g>')
for k, (label, body) in OPEN.items():
    save("op-" + k, OW, OH, body, label)

# ------------------------------------------------------------------ troubleshooting pairs 360x130 (left=problem, right=goal)
TR = {}
TR["meat"] = ("肌纤维收缩（问题）与舒展（目标）", f'<rect x="10" y="20" width="160" height="90" rx="12" fill="#C2414A" {S}/>' + "".join(f'<path d="M20 {36+i*16} q20 -10 40 0 t40 0 t40 0 t30 0" fill="none" stroke="#F3D5D0" stroke-width="3"/>' for i in range(5)) + f'<rect x="190" y="20" width="160" height="90" rx="12" fill="#C2414A" {S}/>' + "".join(f'<line x1="200" y1="{36+i*16}" x2="340" y2="{36+i*16}" stroke="#F3D5D0" stroke-width="3"/>' for i in range(5)))
TR["watery"] = ("锅里积水（问题）与干爽焦香（目标）", pan(90, 50, 160) + f'<path d="M24 56 q66 40 132 0" fill="{WATERL}"/>' + "".join(f'<rect x="{x}" y="50" width="20" height="12" rx="3" fill="#F2D9D0" {S}/>' for x in (50, 80, 110)) + pan(270, 50, 160) + "".join(f'<rect x="{x}" y="56" width="20" height="12" rx="3" fill="#9A4A1E" {S}/>' for x in (230, 260, 290)))
TR["thin"] = ("芡汁稀到滴落（问题）与挂勺（目标）", f'<ellipse cx="90" cy="40" rx="50" ry="18" fill="{STEELL}" {S}/><path d="M90 58 v40" stroke="#C99A5A" stroke-width="4"/><circle cx="90" cy="108" r="5" fill="#C99A5A"/><circle cx="90" cy="124" r="4" fill="#C99A5A"/>' + f'<ellipse cx="270" cy="40" rx="50" ry="18" fill="{STEELL}" {S}/><path d="M222 44 q48 30 96 0 q-10 20 -48 22 q-38 -2 -48 -22 z" fill="#B07A3A" {S}/>')
TR["lumpy"] = ("结块（问题）与顺滑（目标）", f'<rect x="10" y="20" width="160" height="90" rx="12" fill="#D8B78A" {S}/>' + "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#F7F2E6" {S}/>' for x, y, r in [(50, 50, 12), (100, 70, 15), (140, 44, 9), (70, 90, 8)]) + f'<rect x="190" y="20" width="160" height="90" rx="12" fill="#C99A5A" {S}/><path d="M200 60 q40 -14 80 0 t60 0" fill="none" stroke="#E2C08E" stroke-width="3"/>')
TR["dumpling"] = ("破皮漏馅（问题）与完整（目标）", f'<path d="M20 90 q70 -110 140 0 q-70 24 -140 0 z" fill="#FBF8F3" {S}/><path d="M70 62 l14 18 l-8 10 l16 6" fill="none" stroke="{CHILI}" stroke-width="3"/><ellipse cx="90" cy="96" rx="16" ry="6" fill="{MEAT}"/>' + f'<path d="M200 90 q70 -110 140 0 q-70 24 -140 0 z" fill="#FBF8F3" {S}/><path d="M220 80 q50 -50 100 0" fill="none" stroke="{STEELL}" stroke-width="2"/>')
TR["rice"] = ("黏成一团（问题）与粒粒分明（目标）", f'<path d="M20 90 q20 -70 70 -60 q60 6 70 60 q-70 30 -140 0 z" fill="#FFFFFF" {S}/><path d="M40 70 q40 -20 90 0" fill="none" stroke="{STEELL}" stroke-width="2"/>' + "".join(f'<ellipse cx="{x}" cy="{y}" rx="9" ry="5" fill="#FFFFFF" stroke="{INK}" stroke-width="1.5" transform="rotate({(x*7)%60-30} {x} {y})"/>' for x, y in [(210, 50), (240, 70), (270, 46), (300, 72), (330, 52), (226, 96), (262, 98), (298, 100), (330, 92)]))
TR["bun"] = ("塌陷起皱（问题）与饱满光滑（目标）", f'<path d="M20 110 q10 -40 70 -40 q60 0 70 40 z" fill="#FBF8F3" {S}/><path d="M40 96 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0" fill="none" stroke="{STEELL}" stroke-width="2"/>' + f'<path d="M200 110 q0 -90 70 -90 q70 0 70 90 z" fill="#FBF8F3" {S}/><path d="M232 50 q14 -10 28 -8" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>')
for k, (label, body) in TR.items():
    save("tr-" + k, 360, 130, body, label)

print(len(ICONS), "icons;", len(STEPS), "steps;", len(OPEN), "openers;", len(TR), "trouble")
