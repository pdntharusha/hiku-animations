"""Word-pop captions as a transparent PNG sequence (sentence case, 1-2 words, pop 1.12->1.00 in 3 f).
python captions.py words.json frames out_dir [W H]
"""
import sys, json, os, re
from PIL import Image, ImageDraw, ImageFont

words = json.load(open(sys.argv[1]))["words"]; N = int(sys.argv[2]); out = sys.argv[3]
W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1440, 2560)
FPS = 30; Y = int(H * 1800 / 2560); SIZE = int(H * 92 / 2560); STROKE = max(6, int(H * 8 / 2560))
FONT = "/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"
os.makedirs(out, exist_ok=True)

def font(sz):
    f = ImageFont.truetype(FONT, sz)
    try: f.set_variation_by_name("ExtraBold")
    except Exception: pass
    return f

# group: 1-2 words; break after punctuation; a long word (>8 chars) stands alone
groups = []; cur = []
for w in words:
    cur.append(w)
    txt = w["text"]
    end = bool(re.search(r"[.,!?;:…]$", txt)) or len(cur) == 2 or len(w["word"]) > 8
    if end:
        groups.append(cur); cur = []
if cur: groups.append(cur)
caps = []
for i, g in enumerate(groups):
    s = g[0]["start"]; e = groups[i + 1][0]["start"] if i + 1 < len(groups) else g[-1]["end"] + 0.4
    e = min(e, g[-1]["end"] + 0.45)
    text = " ".join(x["text"] for x in g)
    text = re.sub(r"\.\.\.$|…$", "...", text).rstrip(",;:")
    caps.append((int(round(s * FPS)) + 1, int(round(e * FPS)) + 1, text))

blank = Image.new("RGBA", (W, H), (0, 0, 0, 0))
cache = {}
def draw(text, scale):
    key = (text, round(scale, 3))
    if key in cache: return cache[key]
    f = font(int(SIZE * scale)); im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    bb = d.textbbox((0, 0), text, font=f, stroke_width=STROKE)
    x = (W - (bb[2] - bb[0])) // 2 - bb[0]; y = Y - (bb[3] - bb[1]) // 2 - bb[1]
    d.text((x + 0, y + int(H * 5 / 2560)), text, font=f, fill=(0, 0, 0, 110), stroke_width=STROKE, stroke_fill=(0, 0, 0, 110))
    d.text((x, y), text, font=f, fill=(255, 255, 255, 255), stroke_width=STROKE, stroke_fill=(0, 0, 0, 255))
    cache[key] = im; return im

for fr in range(1, N + 1):
    im = blank
    for s, e, t in caps:
        if s <= fr < e:
            k = fr - s; sc = 1.12 - 0.04 * k if k < 3 else 1.0
            im = draw(t, sc); break
    im.save(os.path.join(out, "c_%05d.png" % fr), optimize=False, compress_level=1)
json.dump(caps, open(os.path.join(out, "captions.json"), "w"), indent=0)
print(len(caps), "captions")
