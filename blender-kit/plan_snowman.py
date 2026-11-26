"""V001 shot plan, timed from words.json. python plan_snowman.py words.json plan.json
Each shot starts on a cue word (a visual reaction lands 0-3 f before its word, Animator rule) and runs to
the next shot. Coordinates: snowman at (2,0) on the rise; Bram's field at (-14,-10); camera side is -Y.
"""
import sys, json, math

FPS = 30
W = json.load(open(sys.argv[1]))
words = W["words"]
def cue(phrase, nth=1, lead=2):
    """frame of the first word of `phrase` (nth occurrence), minus `lead` frames."""
    ps = phrase.lower().split(); seen = 0
    for i in range(len(words) - len(ps) + 1):
        if all(words[i + k]["word"].lower().strip("'’") == ps[k].strip("'’") for k in range(len(ps))):
            seen += 1
            if seen == nth: return max(1, int(round(words[i]["start"] * FPS)) + 1 - lead)
    raise SystemExit("cue not found: " + phrase)

END = int(math.ceil((W["words"][-1]["end"] + 1.6) * FPS))
S = (2.0, 0.0)
LILA, LILA0 = "105_lila-noscarf", "101_lila"
BRAM, MIRA, VIL, ROSA = "102_farmer-bram", "103_baker-mira", "104_villager", "106_villager-rosa"
WIN = [[5000, -10]]; RING = [[44, -10]]

def cam(a, b, ease="push", roll=0.0):
    return {"a": a, "b": b, "ease": ease, "roll": roll}

shots = []
def shot(start, **kw): shots.append(dict(f0=start, **kw))

# --- Beat 1: build + wish (winter)
shot(1, id="s01_establish", preset="winter", season=WIN,
     cam=cam([[-6, -26, 11], [1.5, 1, 1.0], 30], [[-3.5, -17, 6.5], [1.8, 0, 1.0], 32]),
     chars=[{"key": LILA0, "at": [0.9, -0.7], "poses": [[0, "03"]], "hops": [20]}],
     fx={"scarf": False})
shot(cue("This year"), id="s02_scarf", preset="winter", season=WIN,
     cam=cam([[1.0, -4.4, 1.15], [1.6, 0, 0.95], 34], [[1.05, -3.9, 1.12], [1.6, 0, 0.95], 36]),
     chars=[{"key": LILA, "at": [0.95, -0.55], "poses": [[0, "02"], [24, "03"]]}],
     fx={"scarf": True, "sparkle": [0, 30]})
shot(cue("and wished"), id="s03_wish", preset="winter", season=WIN,
     cam=cam([[2.9, -3.5, 1.15], [1.5, -0.2, 1.1], 36], [[2.75, -3.1, 1.14], [1.5, -0.2, 1.1], 38], roll=-3),
     chars=[{"key": LILA, "at": [1.25, -0.5], "poses": [[0, "07"]]}],
     fx={"sparkle": [6, 70]})
# --- Beat 2: spring everywhere else
shot(cue("Spring came"), id="s04_ring", preset="spring", season=[[150, -10], [44, -10]], season_ease="glide",
     cam=cam([[0, -78, 66], [0, 6, 0], 30], [[0, -70, 58], [0, 5, 0], 30]),
     fx={})
shot(cue("Flowers"), id="s05_hills", preset="spring", season=RING,
     cam=cam([[-17.5, -21.5, 2.2], [-60, -66, 1.0], 26], [[-17.9, -22.0, 2.25], [-60, -66, 1.2], 27]),
     chars=[{"key": VIL, "at": [-20.6, -24.4], "poses": [[0, "09"]]}],
     fx={})
shot(cue("But in"), id="s06_puzzled", preset="spring", season=RING,
     cam=cam([[0.2, -10.5, 1.7], [0.4, 0, 1.0], 28], [[0.3, -9.6, 1.65], [0.4, 0, 1.0], 29]),
     chars=[{"key": BRAM, "at": [-1.8, -2.2], "poses": [[0, "09"], [30, "16"]]},
            {"key": MIRA, "at": [-0.4, -2.6], "poses": [[0, "09"]]},
            {"key": LILA, "at": [1.3, -0.9], "poses": [[0, "02"]], "hops": [40]}],
     fx={})
# --- Beat 3: midsummer, frozen crops, frost creeps
shot(cue("By midsummer"), id="s07_field", preset="summer", season=RING,
     cam=cam([[-17.5, -17.0, 1.3], [-13, -8.5, 1.2], 31], [[-17.0, -16.2, 1.25], [-13, -8.5, 1.2], 33]),
     chars=[{"key": BRAM, "at": [-14.6, -11.6], "poses": [[0, "12"]]},
            {"key": MIRA, "at": [-13.0, -10.7], "poses": [[0, "11"]]}],
     fx={})
shot(cue("And every morning"), id="s08_creep", preset="summer", season=[[44, -10], [52, -10]], season_ease="push",
     cam=cam([[-30, -62, 28], [-22, -20, 0], 30], [[-29, -58, 26], [-22, -20, 0], 30]),
     fx={})
shot(cue("always from"), id="s09_scarf_cu", preset="summer", season=[[52, -10]],
     cam=cam([[2.0, -2.6, 1.55], [2.0, 0, 1.45], 42], [[2.0, -2.3, 1.53], [2.0, 0, 1.45], 44]),
     fx={"sparkle": [0, 60]})
shot(cue("the hill", 2, lead=-10), id="s10_bram_frown", preset="summer", season=[[52, -10]],
     cam=cam([[-14.6, -15.4, 1.5], [-14.3, -11.6, 1.45], 40], [[-14.6, -14.9, 1.5], [-14.3, -11.6, 1.45], 42]),
     chars=[{"key": BRAM, "at": [-14.4, -11.6], "poses": [[0, "14"]]}],
     fx={}, kicks=[0])
# --- Beat 4: fire, boiling water
shot(cue("They tried fire"), id="s11_march", preset="summer", season=[[52, -10]],
     cam=cam([[0.2, -8.8, 1.15], [0.5, -1, 1.1], 22], [[0.35, -8.1, 1.15], [0.6, -1, 1.1], 23], ease="glide"),
     chars=[{"key": BRAM, "at": [-3.0, -2.6], "to": [0.2, -1.1], "walk": [0, 40], "poses": [[0, "05"]]},
            {"key": MIRA, "at": [-3.9, -3.5], "to": [-0.9, -1.8], "walk": [4, 44], "poses": [[0, "00"]]},
            {"key": LILA, "at": [2.4, -2.1], "poses": [[0, "10"]], "hops": [12]}],
     fx={})
shot(cue("The flame"), id="s12_torch", preset="summer", season=[[52, -10]],
     cam=cam([[0.55, -2.4, 1.05], [1.5, -0.5, 0.95], 40], [[0.62, -2.2, 1.04], [1.5, -0.5, 0.95], 42]),
     fx={"torch": {"at": [1.45, -0.6, 0.78], "out": 30, "tilt": 30}, "sparkle": [0, 40]}, kicks=[30])
shot(cue("They tried boiling"), id="s13_kettle", preset="summer", season=[[52, -10]],
     cam=cam([[4.0, -2.8, 1.35], [2.5, -0.4, 1.0], 34], [[3.9, -2.6, 1.34], [2.5, -0.4, 1.0], 36]),
     fx={"kettle": {"at": [2.85, -0.6, 1.35], "tilt": [0, -55]}})
shot(cue("It froze"), id="s14_icicle", preset="summer", season=[[52, -10]],
     cam=cam([[3.8, -2.6, 1.25], [2.5, -0.4, 0.95], 36], [[3.7, -2.45, 1.24], [2.5, -0.4, 0.95], 39]),
     fx={"kettle": {"at": [2.85, -0.6, 1.35], "tilt": [-55, -55], "steam": False},
         "icicle": {"from": [2.66, -0.6, 1.24], "to": [2.42, -0.45, 0.55], "grow": [0, 8]}}, kicks=[8])
shot(cue("Nothing could"), id="s15_stepback", preset="summer", season=[[52, -10]],
     cam=cam([[0.6, -7.2, 1.4], [1.2, 0, 1.0], 30], [[0.7, -6.5, 1.4], [1.2, 0, 1.0], 31]),
     chars=[{"key": BRAM, "at": [-1.4, -1.8], "poses": [[0, "10"]]},
            {"key": MIRA, "at": [-0.4, -2.4], "poses": [[0, "09"]]},
            {"key": ROSA, "at": [-2.4, -2.9], "poses": [[0, "10"]]},
            {"key": VIL, "at": [3.4, -2.6], "poses": [[0, "10"]]},
            {"key": LILA, "at": [1.3, -1.0], "poses": [[0, "12"]]}],
     fx={"icicle": {"from": [2.66, -0.6, 1.24], "to": [2.42, -0.45, 0.55], "grow": [0, 0]}})
# --- Beat 5: understanding, letting go
shot(cue("Then Lila"), id="s16_understand", preset="summer", season=[[52, -10]],
     cam=cam([[1.05, -2.6, 0.95], [1.15, -0.6, 0.9], 42], [[1.08, -2.3, 0.95], [1.15, -0.6, 0.9], 46]),
     chars=[{"key": LILA, "at": [1.15, -0.6], "poses": [[0, "17"], [22, "09"]]}],
     fx={})
shot(cue("Her wish"), id="s17_cost", preset="summer", season=[[52, -10]],
     cam=cam([[-9, -17, 3.5], [-13, -9, 0.5], 30], [[-11, -16, 3.0], [-13, -9, 0.5], 30], ease="glide"),
     chars=[{"key": BRAM, "at": [-14.6, -11.2], "poses": [[0, "12"]]},
            {"key": ROSA, "at": [-12.6, -11.4], "poses": [[0, "12"]]}],
     fx={})
shot(cue("He wasn't"), id="s18_lookup", preset="summer", season=[[52, -10]],
     cam=cam([[1.5, -1.9, 1.0], [2.0, 0, 1.45], 30], [[1.55, -1.75, 0.98], [2.0, 0, 1.5], 31], roll=4),
     fx={"sparkle": [0, 90]})
shot(cue("keeping her"), id="s19_sad", preset="golden", season=[[52, -10]],
     cam=cam([[1.0, -2.4, 0.95], [1.2, -0.6, 0.9], 44], [[1.02, -2.15, 0.95], [1.2, -0.6, 0.9], 48]),
     chars=[{"key": LILA, "at": [1.2, -0.6], "poses": [[0, "13"]]}],
     fx={})
shot(cue("So she"), id="s20_letgo", preset="golden", season=[[52, -10]],
     cam=cam([[0.6, -3.6, 1.0], [1.6, 0, 0.9], 34], [[0.7, -3.2, 1.0], [1.6, 0, 0.9], 36]),
     chars=[{"key": LILA0, "at": [1.05, -0.65], "poses": [[0, "12"]]}],
     fx={"scarf": False})
# --- Beat 6: thaw, keepsakes, snowflake
shot(cue("Summer returned"), id="s21_thaw", preset="golden", season=[[52, -12], [52, 70]], season_ease="push",
     cam=cam([[-2, -16, 7], [1.5, 0, 0.6], 30], [[-1.5, -13, 5.5], [1.5, 0, 0.6], 30]),
     chars=[{"key": LILA0, "at": [0.8, -1.2], "poses": [[0, "12"], [40, "02"]]},
            {"key": BRAM, "at": [-2.0, -3.0], "poses": [[0, "09"], [30, "08"]]},
            {"key": MIRA, "at": [-0.8, -3.4], "poses": [[0, "09"], [34, "08"]]},
            {"key": ROSA, "at": [3.6, -3.2], "poses": [[0, "08"]]}],
     fx={"scarf": False, "melt": [0, 1]})
shot(cue("Lila kept"), id="s22_keepsakes", preset="summer", season=[[52, 1000]],
     cam=cam([[1.3, -3.4, 0.95], [1.8, -0.3, 0.6], 34], [[1.33, -3.15, 0.93], [1.8, -0.3, 0.6], 36]),
     chars=[{"key": LILA0, "at": [1.45, -1.2], "poses": [[0, "02"]]}],
     fx={"scarf": False, "melt": [1, 1]})
shot(cue("Then from"), id="s23_flake", preset="summer", season=[[52, 1000]],
     cam=cam([[1.1, -3.0, 0.95], [1.1, -0.9, 1.0], 40], [[1.1, -2.75, 0.94], [1.1, -0.9, 1.03], 42]),
     chars=[{"key": LILA0, "at": [1.1, -0.9], "poses": [[0, "01"], [cue("one snowflake") - cue("Then from") + 6, "08"]]}],
     fx={"scarf": False, "melt": [1, 1], "flake": [0, cue("fell") - cue("Then from") + 4, [1.13, -0.95, 1.55]]})

for a, b in zip(shots, shots[1:]): a["f1"] = b["f0"] - 1
shots[-1]["f1"] = END
for s in shots:
    for c in s.get("chars", []):
        if "walk" not in c and "to" in c: c["walk"] = [0, s["f1"] - s["f0"]]
plan = {"fps": FPS, "frames": END, "samples": 12, "ink": "hull", "shots": shots}
json.dump(plan, open(sys.argv[2], "w"), indent=1)
print(len(shots), "shots", END, "frames", round(END / FPS, 2), "s")
for s in shots: print(s["id"], s["f0"], s["f1"], round((s["f1"] - s["f0"] + 1) / FPS, 2))
