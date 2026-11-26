"""Pre-render plan checks from the measured reference grammar (ref/REFERENCE_GRAMMAR.md section 4).
python plancheck.py plan.json words.json  -> prints FAIL/WARN list, exit 1 on any FAIL.
Plan extras understood: shot["shows"] = [[word, char_key_or_"fx:<name>"], ...], shot["wide_ok"]=True,
char["meme"] = True for meme-face poses, shot["land"] = word.
"""
import sys, json, math
import camkit as CK

def cam_at(s, u):
    c = s["cam"]; e = u * u * u * (u * (u * 6 - 15) + 10) if c.get("ease") == "glide" else (1 - (1 - u) ** 3 if c.get("ease") == "burst" else u)
    pos = [a + (b - a) * e for a, b in zip(c["a"][0], c["b"][0])]
    tgt = [a + (b - a) * e for a, b in zip(c["a"][1], c["b"][1])]
    return pos, tgt, c["a"][2] + (c["b"][2] - c["a"][2]) * e

def screen_speed(s, f):
    n = max(1, s["f1"] - s["f0"])
    p0, t0, l0 = cam_at(s, (f - s["f0"]) / n); p1, t1, l1 = cam_at(s, min(1, (f + 1 - s["f0"]) / n))
    pts = [[t0[0] + dx, t0[1] + dy, t0[2] + dz] for dx, dy, dz in ((0, 0, 0), (1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, 1, 0.5))]
    d = []
    for p in pts:
        a = CK.project(p0, t0, l0, p); b = CK.project(p1, t1, l1, p)
        if a and b: d.append(math.hypot((a[0] - b[0]) * 540, (a[1] - b[1]) * 960))
    return sum(d) / len(d) if d else 0.0

def char_share(s, ch, u, ground):
    pos, tgt, lens = cam_at(s, u)
    x0, y0 = ch["at"]; x1, y1 = ch.get("to", ch["at"]); x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u
    h = 1.75 * (0.68 if "lila" in ch["key"] else 1.0); z = ground(x, y)
    a = CK.project(pos, tgt, lens, (x, y, z + h * 0.92)); b = CK.project(pos, tgt, lens, (x, y, z))
    if not a: return 0.0, None
    vis_top = min(1.0, a[1]); vis_bot = max(-1.0, b[1]) if b else -1.0
    return max(0.0, (vis_top - vis_bot) / 2), a

def run(plan, words, ground=lambda x, y: 0.0):
    F, Wn = [], []
    fps = plan.get("fps", 30)
    wf = [(w["word"].lower(), int(round(w["start"] * fps)) + 1) for w in words]
    shots = plan["shots"]
    # 1 big face early
    s0 = shots[0]; ok = False
    for ch in s0.get("chars", []):
        sh, a = char_share(s0, ch, min(1, 15 / max(1, s0["f1"] - s0["f0"])), ground)
        if sh >= 0.25 and a and abs(a[0]) < 0.9: ok = True
    if not ok: F.append("C1 first setup has no character >= 25% of frame height by frame 15")
    hard_cuts = 0; still_run = 0; wides = 0; meme = 0
    for i, s in enumerate(shots):
        n = s["f1"] - s["f0"]
        if i and not s.get("glide_in"): hard_cuts += 1
        # 3/4 speed + stillness
        sp = [screen_speed(s, f) for f in range(s["f0"], s["f1"])]
        if sp and max(sp) > 120: F.append(f"C3 {s['id']}: camera {max(sp):.0f} px/f > 120")
        if sp and max(sp) < 1.0: Wn.append(f"C4 {s['id']}: camera almost static (max {max(sp):.2f} px/f); add push/drift (ref median 10.8 px/f)")
        # 6/8 sizes
        main = (s.get("chars") or [None])[0]
        if main:
            sh, _ = char_share(s, main, 0.5, ground)
            if sh < 0.15:
                wides += 1
                if n > 45 and not s.get("wide_ok"): Wn.append(f"C8 {s['id']}: wide (main {sh:.0%}) lasts {n / fps:.1f}s > 1.5s")
            elif sh < 0.40 and len(s["chars"]) <= 2: Wn.append(f"C6 {s['id']}: speaker only {sh:.0%} of frame height (ref 45-75%)")
        for ch in s.get("chars", []):
            if ch.get("meme"): meme += 1
        # 2 shows
        for word, what in s.get("shows", []):
            hits = [f for w, f in wf if w == word.lower()]
            if not hits: F.append(f"C2 {s['id']}: shows-word '{word}' not in narration"); continue
            f = min(hits, key=lambda q: abs(q - s["f0"]))
            if not (s["f0"] - 10 <= f <= s["f1"] + 10):
                F.append(f"C2 {s['id']}: '{word}' spoken at f{f} outside the shot showing {what}")
    dur = plan["frames"] / fps
    if hard_cuts / dur * 10 > 1.0: Wn.append(f"C3b {hard_cuts} hard cuts = {hard_cuts / dur * 10:.1f}/10s (ref glides 15 f between most setups; target <= 1/10s)")
    if wides > len(shots) / 4: Wn.append(f"C8b {wides}/{len(shots)} setups are wides (max 1 in 4)")
    if meme > 2: F.append(f"C9 meme face used {meme}x (max 2: peak + payoff)")
    # 10 preset contiguity
    seq = [s["preset"] for s in shots]; changes = sum(1 for a, b in zip(seq, seq[1:]) if a != b)
    if changes > 4: Wn.append(f"C10 light preset changes {changes}x; keep sections contiguous")
    return F, Wn

if __name__ == "__main__":
    plan = json.load(open(sys.argv[1])); words = json.load(open(sys.argv[2]))["words"]
    ground = lambda x, y: 0.0
    try:
        import importlib; S = importlib.import_module(plan.get("set_module", "snowman_set")); ground = S.ground_z
    except Exception: pass
    F, W = run(plan, words, ground)
    for m in F: print("FAIL", m)
    for m in W: print("WARN", m)
    print(f"{len(F)} fails, {len(W)} warnings")
    sys.exit(1 if F else 0)
