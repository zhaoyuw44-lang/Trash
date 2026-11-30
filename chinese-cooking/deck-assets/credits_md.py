import json, os, sys
SD, OUT = sys.argv[1], sys.argv[2]
st = json.load(open(os.path.join(SD, "state.json")))
cands = json.load(open(os.path.join(SD, "..", "cands", "cands.json")))
extra = {c["title"]: c for v in cands.values() for c in v}
ch = json.load(open(os.path.join(os.path.dirname(__file__), "chosen.json")))
L = ["# Photo credits", "", "All photos are from Wikimedia Commons under the licence shown. Files are resized copies (960px; cover 1280px), otherwise unmodified.", "",
     "| File | Commons page | Author | Licence |", "|---|---|---|---|"]
for k, t in ch.items():
    if not os.path.exists(os.path.join(OUT, k + ".jpg")):
        continue
    i = st["info"].get(t) or extra[t]
    L.append(f"| {k}.jpg | [{t}]({i['page']}) | {i['artist']} | {i['license']} |")
open(os.path.join(OUT, "CREDITS.md"), "w").write("\n".join(L) + "\n")
print(len(L) - 6, "rows")
