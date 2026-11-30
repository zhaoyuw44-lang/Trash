"""Download chosen Commons photos at 960px (cover 1280px) into argv[2]; argv[1] = state dir. Writes credits.json."""
import json, os, re, sys, time, urllib.request, urllib.error

SD, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
UA = {"User-Agent": "cooking-slides-builder/1.0 (educational use)"}
CHOSEN = json.load(open(os.path.join(os.path.dirname(__file__), "chosen.json")))
st = json.load(open(os.path.join(SD, "state.json")))
cands = json.load(open(os.path.join(SD, "..", "cands", "cands.json")))
extra = {c["title"]: c for v in cands.values() for c in v}


def get(url):
    for i in range(8):
        time.sleep(4)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429:
                print("429, waiting", flush=True); time.sleep(120 * (i + 1)); continue
            raise
    raise RuntimeError("gave up " + url)


credits = {}
for key, title in CHOSEN.items():
    inf = st["info"].get(title) or extra[title]
    w = 1280 if key == "cover" else 960
    url = re.sub(r"/\d+px-", f"/{w}px-", inf["thumb"])
    fp = os.path.join(OUT, key + ".jpg")
    if not os.path.exists(fp) or os.path.getsize(fp) == 0:
        data = get(url)
        assert data[:3] == b"\xff\xd8\xff", "not a JPEG: " + url
        open(fp, "wb").write(data)
        print("got", key, len(data), flush=True)
    credits[key] = {"title": title, "license": inf["license"], "artist": inf["artist"], "page": inf["page"]}
json.dump(credits, open(os.path.join(OUT, "credits.json"), "w"), ensure_ascii=False, indent=1)
print("done", flush=True)
