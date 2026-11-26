"""Offline word timing without ML models: silence gaps + script text.
python align.py voice.mp3 script.txt words.json
Phrase boundaries (punctuation) are snapped to detected pauses, then words inside a phrase
are spread by syllable weight. Accuracy ~±80 ms: enough for captions and 0-3 f reaction cues.
"""
import sys, json, re, subprocess, numpy as np

def decode(path, sr=16000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768, sr

def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower()) or "a"
    n = len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and len(w) > 3 else 0)
    return max(1, n)

def main(audio, script, out):
    x, sr = decode(audio)
    hop = int(sr * 0.01); n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    thr = np.percentile(db, 95) - 32
    voiced = db > thr
    # speech start/end
    idx = np.where(voiced)[0]; t_start, t_end = idx[0] * 0.01, (idx[-1] + 1) * 0.01
    # gaps >= 90 ms
    gaps = []; i = idx[0]
    while i < idx[-1]:
        if not voiced[i]:
            j = i
            while j < len(voiced) and not voiced[j]: j += 1
            if (j - i) >= 9: gaps.append(((i + j) / 2 * 0.01, (j - i) * 0.01, i * 0.01, j * 0.01))
            i = j
        else: i += 1
    text = open(script, encoding="utf-8").read()
    toks = re.findall(r"[A-Za-z0-9'’]+[.,!?;:…]*|\.\.\.|…", text)
    words = []
    for t in toks:
        if re.fullmatch(r"\.\.\.|…", t):
            if words: words[-1]["p"] += 2.0
            continue
        p = 0.0
        if re.search(r"(\.\.\.|…)$", t): p = 2.0
        elif re.search(r"[.!?]$", t): p = 1.6
        elif re.search(r"[,;:]$", t): p = 0.8
        words.append({"w": re.sub(r"[.,!?;:…]+$", "", t), "raw": t, "s": syl(t), "p": p})
    # expected timeline in "weight units"
    wt = [w["s"] + 0.6 for w in words]; tot = sum(wt) + sum(w["p"] for w in words)
    speech = t_end - t_start
    # boundaries = after words with p>0; snap each to the nearest unused gap in proportional time
    pos = 0.0; bounds = []
    for k, w in enumerate(words):
        pos += wt[k]
        if w["p"] > 0 and k < len(words) - 1:
            bounds.append((k, t_start + (pos + w["p"] / 2) / tot * speech, w["p"]))
        pos += w["p"]
    used = set(); snapped = {}
    for k, te, pw in sorted(bounds, key=lambda b: -b[2]):          # strongest pauses first
        best = None
        for gi, g in enumerate(gaps):
            if gi in used: continue
            d = abs(g[0] - te)
            if d < 1.2 and (best is None or d < best[0]): best = (d, gi)
        if best:
            used.add(best[1]); snapped[k] = gaps[best[1]]
    # keep only monotonic snaps
    order = sorted(snapped.items()); clean = {}; last = -1
    for k, g in order:
        if g[2] > last: clean[k] = g; last = g[3]
    # spans of words between anchors
    anchors = [(-1, (None, None, t_start, t_start))] + sorted(clean.items()) + [(len(words) - 1, (None, None, t_end, t_end))]
    res = []
    for (ka, ga), (kb, gb) in zip(anchors, anchors[1:]):
        seg = list(range(ka + 1, kb + 1))
        if not seg: continue
        s0, s1 = ga[3], gb[2]
        inner = [g for g in gaps if s0 < g[2] and g[3] < s1]
        w_tot = sum(wt[k] for k in seg) + sum(words[k]["p"] for k in seg[:-1])
        tcur = s0; span = s1 - s0
        for k in seg:
            d = wt[k] / w_tot * span
            res.append({"word": words[k]["w"], "text": words[k]["raw"], "start": round(tcur, 3), "end": round(tcur + d, 3)})
            tcur += d + (words[k]["p"] / w_tot * span if k != seg[-1] else 0)
    json.dump({"duration": round(len(x) / sr, 3), "speech": [t_start, t_end], "gaps": len(gaps),
               "snapped": len(clean), "words": res}, open(out, "w"), indent=1)
    print("words", len(res), "gaps", len(gaps), "snapped", len(clean), "of", len(bounds), "dur", round(len(x) / sr, 2))

if __name__ == "__main__":
    main(*sys.argv[1:4])
