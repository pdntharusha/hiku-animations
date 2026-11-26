"""V002 shot plan (The Physicist Who Invented the Speed Bump), timed from words.json.
python plan_bump.py words.json plan.json
Campus road along X (y=0), hall at y=22, hump at x=0, office at x=200, reactor corner at x=240. Camera side -Y.
"""
import sys, json, math
import camkit as CK

FPS = 30
W = json.load(open(sys.argv[1])); words = W["words"]
def cue(phrase, nth=1, lead=2):
    ps = phrase.lower().split(); seen = 0
    for i in range(len(words) - len(ps) + 1):
        if all(words[i + k]["word"].lower().strip(".,!?'’…") == ps[k] for k in range(len(ps))):
            seen += 1
            if seen == nth: return max(1, int(round(words[i]["start"] * FPS)) + 1 - lead)
    raise SystemExit("cue not found: " + phrase)

END = int(math.ceil((words[-1]["end"] + 1.6) * FPS))
OFF, LAB = 200.0, 240.0
AC, BE, SP = "107_arthur-compton", "108_betty-compton", "109_speeder"
TE, TO, DA, OW = "058_teacher", "080_tourist", "077_dad", "068_office-worker"

def cam(a, b, ease="push", roll=0.0): return {"a": a, "b": b, "ease": ease, "roll": roll}
def fs(feet, size, lens, yaw=0.0, height="eye", push=0.07, tilt=0.0):
    p, t = CK.frame_shot(feet, 1.8, size, lens, yaw, height, tilt_bias=tilt)
    a, b = CK.push_in(p, t, lens, amount=push)
    return a, b
shots = []
def shot(start, **kw): shots.append(dict(f0=start, **kw))

# ---- L0 hook: big face, then the bump
a, b = fs((-2.6, -5.3, 0), "ms", 38, yaw=0)
shot(1, id="s01_hook_face", preset="summer", cam=cam(a, b),
     chars=[{"key": AC, "at": [-2.6, -5.3], "poses": [[0, "05"]]}],
     shows=[["nobel", AC]])
a, b = fs((-2.6, -5.3, 0), "ms", 35, yaw=-14, push=0.06)
shot(cue("most"), id="s01b_notebook", preset="summer", glide_in=12, cam=cam(a, b),
     chars=[{"key": AC, "at": [-2.6, -5.3], "poses": [[0, "06"]]}])
shot(cue("is a bump"), id="s02_bump", preset="summer", no_drift=True,
     cam=cam([[3.2, -6.2, 0.55], [0.0, 0.0, 0.25], 28], [[2.9, -5.6, 0.5], [0.0, 0.0, 0.25], 28]),
     cars=[{"id": "sedan", "from": [-9, -2.0], "to": [9, -2.0], "t": [0, 110], "bounce": 1}],
     shows=[["bump", "fx:hump"]], land="bump")
# ---- L1 1953, the university
shot(cue("in 1953"), id="s03_hall", preset="summer", wide_ok=True,
     cam=cam([[0.0, -34, 15], [0.0, 22, 9], 26], [[0.0, -27, 7], [0.0, 22, 10], 26], ease="glide"))
a, b = CK.truck(*CK.frame_shot((-8.4, -5.3, 0), 1.8, "mws", 28, 4)[0:2], 28, 2.8)
shot(cue("arthur compton"), id="s04_walk", preset="summer", glide_in=14, cam=cam(a, b, ease="glide"), no_drift=True,
     chars=[{"key": AC, "at": [-8.4, -5.3], "to": [-5.6, -5.3], "walk": [0, 101], "poses": [[0, "02"]]},
            {"key": TE, "at": [-2.4, 5.4], "to": [-6.0, 5.4], "walk": [0, 130], "poses": [[0, "01"]]}],
     shows=[["compton", AC]])
# ---- L2 Nobel: light bounces off an electron (office)
shot(cue("he'd won"), id="s05_nobel", preset="summer",
     cam=cam([[OFF + 0.3, -2.1, 1.6], [OFF + 0.4, 0.7, 1.35], 28], [[OFF + 0.35, -1.85, 1.58], [OFF + 0.4, 0.7, 1.35], 28]),
     chars=[{"key": AC, "at": [OFF + 1.05, 0.15], "poses": [[0, "02"], [70, "08"]]}],
     fx={"beam": {"from": [OFF - 1.15, 1.25, 1.42], "hit": [OFF + 0.25, 0.6, 1.3], "t": [40, 80], "dir": [0.4, -0.5, 0.35]}},
     shows=[["electrons", "fx:beam"]])
# ---- L3 the reactor lab
shot(cue("he'd run"), id="s06_reactor", preset="golden",
     cam=cam([[LAB + 1.2, -5.8, 1.8], [LAB + 1.2, 0.6, 1.3], 28], [[LAB + 1.25, -5.3, 1.78], [LAB + 1.25, 0.6, 1.3], 28]),
     chars=[{"key": AC, "at": [LAB + 2.6, -0.8], "poses": [[0, "05"]]}])
# ---- L4 the problem outside his window
a, b = fs((OFF + 1.6, 3.3, 0), "ms", 36, yaw=0, push=0.08)
shot(cue("but right"), id="s07_window", preset="summer", cam=cam(a, b),
     chars=[{"key": AC, "at": [OFF + 1.6, 3.3], "poses": [[0, "16"], [60, "12"]]}],
     shows=[["problem", AC]])
# ---- L5 cars racing past the hall
shot(cue("cars"), id="s08_whoosh", preset="summer", kicks=[14],
     cam=cam([[1.5, -5.6, 0.6], [-2.0, 0.0, 0.7], 24], [[1.4, -5.3, 0.6], [-1.4, 0.0, 0.7], 24]),
     cars=[{"id": "sedan2", "from": [-30, -2.0], "to": [26, -2.0], "t": [0, 26]}])
shot(cue("drivers raced"), id="s09_race", preset="summer", kicks=[30],
     cam=cam([[-5.0, -13.5, 1.7], [-9.0, 2.0, 1.4], 28], [[-4.6, -13.0, 1.7], [5.0, 2.0, 1.6], 28], ease="glide"),
     cars=[{"id": "speeder", "from": [-34, 2.0], "to": [30, 2.0], "t": [0, 90]},
           {"id": "taxi", "from": [-48, -2.0], "to": [20, -2.0], "t": [10, 110]}],
     chars=[{"key": SP, "at": [0, 2.0], "ride": "speeder", "seat": [0.0, 0.0, 0.05], "poses": [[0, "04"]], "idle": False},
            {"key": TO, "at": [3.0, 5.4], "poses": [[0, "01"], [44, "11"]], "hops": [44]},
            {"key": TE, "at": [5.2, 5.8], "poses": [[0, "01"], [50, "10"]], "hops": [50]}],
     shows=[["racetrack", SP]])
# ---- L6 notebook math
shot(cue("so compton"), id="s10_desk", preset="summer",
     cam=cam([[OFF - 0.1, -0.9, 1.75], [OFF - 0.4, 2.15, 1.45], 30], [[OFF - 0.15, -0.6, 1.72], [OFF - 0.4, 2.15, 1.45], 30]),
     chars=[{"key": AC, "at": [OFF - 0.4, 2.15], "poses": [[0, "17"]]}],
     fx={"page": "math"})
shot(cue("did the math"), id="s11_math", glide_in=14, preset="summer",
     cam=cam([[OFF - 0.4, 0.62, 1.62], [OFF - 0.4, 1.05, 0.776], 38], [[OFF - 0.4, 0.64, 1.57], [OFF - 0.4, 1.05, 0.776], 38]),
     fx={"page": "math"}, shows=[["math", "fx:page"]])
# ---- L7 slow vs fast (side view of the hump)
shot(cue("hit a hump"), id="s12_slow", preset="summer",
     cam=cam([[0.0, -11.0, 1.3], [0.0, 0.0, 0.6], 32], [[0.4, -10.4, 1.25], [0.4, 0.0, 0.6], 32]),
     cars=[{"id": "slow", "from": [-9, -2.0], "to": [9, -2.0], "t": [0, 85]}],
     shows=[["slowly", "fx:car"]])
shot(cue("hit it fast"), id="s13_fast", glide_in=14, preset="summer", kicks=[22],
     cam=cam([[0.0, -13.0, 1.6], [1.0, 0.0, 1.0], 28], [[0.3, -12.4, 1.7], [1.5, 0.0, 1.2], 28]),
     cars=[{"id": "speeder", "from": [-24, -2.0], "to": [26, -2.0], "t": [0, 40], "jump": 1.4}],
     chars=[{"key": SP, "at": [0, -2.0], "ride": "speeder", "seat": [0.0, 0.0, 0.05], "poses": [[0, "04"], [20, "10"]], "idle": False}],
     fx={"dust": 44}, shows=[["jumps", SP]])
shot(cue("and so does"), id="s14_driver", glide_in=14, preset="summer", kicks=[8],
     cam=cam([[-0.6, -9.6, 2.2], [-0.2, -2.0, 2.0], 32], [[1.2, -9.4, 2.3], [1.6, -2.0, 2.1], 32], ease="glide"), no_drift=True,
     cars=[{"id": "speeder", "from": [-0.9, -2.0], "to": [2.4, -2.0], "t": [0, 66], "jump": 1.2}],
     chars=[{"key": SP, "at": [0.9, -2.0], "ride": "speeder", "seat": [0.0, 0.0, 0.05], "poses": [[0, "10"], [30, "11"]], "idle": False}],
     shows=[["driver", SP]])
# ---- L8 two designs
shot(cue("he sketched"), id="s15_sketch", preset="summer",
     cam=cam([[OFF - 0.4, 0.66, 1.58], [OFF - 0.4, 1.05, 0.776], 38], [[OFF - 0.4, 0.74, 1.42], [OFF - 0.4, 1.05, 0.776], 38]),
     fx={"page": "humps"}, shows=[["designs", "fx:page"]])
shot(cue("and a double"), id="s16_double", glide_in=14, preset="summer",
     cam=cam([[OFF - 0.7, -0.1, 1.85], [OFF - 0.4, 2.15, 1.6], 40], [[OFF - 0.65, 0.15, 1.83], [OFF - 0.4, 2.15, 1.6], 40]),
     chars=[{"key": AC, "at": [OFF - 0.4, 2.15], "poses": [[0, "06"]]}], fx={"page": "humps"})
# ---- L9 built into Hoyt Drive (spring)
shot(cue("in the spring"), id="s17_build", preset="spring",
     cam=cam([[-1.8, -11.5, 1.9], [-0.6, 0.0, 0.6], 28], [[-1.5, -10.8, 1.85], [-0.4, 0.0, 0.6], 28]),
     chars=[{"key": AC, "at": [-2.7, -5.6], "poses": [[0, "17"], [40, "02"]]}],
     fx={"hump_grow": [10, 46]}, shows=[["hoyt", "fx:hump"]])
# ---- L10 the first speeder
shot(cue("the first speeder"), id="s18_speeder", glide_in=14, preset="spring", kicks=[26],
     cam=cam([[9.5, -7.0, 0.9], [-4.0, 0.0, 1.0], 26], [[9.0, -6.6, 1.0], [0.0, 0.0, 1.6], 26], ease="glide"),
     cars=[{"id": "speeder", "from": [-30, -2.0], "to": [22, -2.0], "t": [0, 44], "jump": 2.2}],
     chars=[{"key": SP, "at": [0, -2.0], "ride": "speeder", "seat": [0.0, 0.0, 0.05], "poses": [[0, "04"], [24, "10"]], "idle": False}],
     shows=[["speeder", SP]])
a, b = fs((14.0, -1.6, 0.5), "ms", 40, yaw=-10, push=0.09)
shot(cue("the hard way"), id="s19_hardway", preset="spring", glide_in=0,
     cars=[{"id": "speeder", "from": [14.0, -1.6], "to": [14.0, -1.6], "t": [0, 1]}],
     cam=cam(a, b),
     chars=[{"key": SP, "at": [14.0, -1.6], "ride": "speeder", "seat": [0.0, 0.0, 0.05], "poses": [[0, "19"]], "idle": False}],
     fx={"dust": 0})
# ---- L11 a hit; Betty loves them
shot(cue("the humps were"), id="s20_hit", preset="spring",
     cam=cam([[-2.5, -12.0, 2.2], [0.0, 0.5, 0.8], 28], [[-2.0, -11.2, 2.1], [0.2, 0.5, 0.8], 28]),
     cars=[{"id": "slow", "from": [-12, -2.0], "to": [6, -2.0], "t": [0, 100], "ease": "brake"},
           {"id": "taxi", "from": [10, 2.0], "to": [-6, 2.0], "t": [0, 100], "ease": "brake"}],
     chars=[{"key": TO, "at": [-3.6, -5.4], "poses": [[0, "03"]], "hops": [8, 30]},
            {"key": DA, "at": [3.4, -5.6], "poses": [[0, "04"]], "hops": [18]}],
     shows=[["hit", TO]])
shot(cue("even his wife"), id="s21_betty", preset="spring", glide_in=14,
     cam=cam([[-1.0, -9.8, 1.7], [-1.0, -5.5, 1.25], 32], [[-0.9, -9.2, 1.68], [-0.9, -5.5, 1.25], 32]),
     chars=[{"key": AC, "at": [-1.75, -5.4], "poses": [[0, "02"]]},
            {"key": BE, "at": [-0.25, -5.6], "poses": [[0, "02"], [24, "07"]], "hops": [26]}],
     shows=[["betty", BE]])
# ---- L12 millions, all over the world (aerial, golden)
shot(cue("today"), id="s22_aerial", preset="golden", wide_ok=True,
     cam=cam([[-46, -62, 46], [0, 8, 0], 30], [[-38, -52, 38], [0, 8, 0], 30], ease="glide"),
     cars=[{"id": "sedan", "from": [-60, -2.0], "to": [-30, -2.0], "t": [0, 110]},
           {"id": "van", "from": [50, 2.0], "to": [20, 2.0], "t": [0, 110]},
           {"id": "taxi", "from": [-10, 2.0], "to": [-30, 2.0], "t": [0, 110]}],
     fx={"many": True}, shows=[["millions", "fx:hump"]])
# ---- L13 payoff
a, b = fs((-2.6, -5.3, 0), "ms", 40, yaw=10, push=0.09)
shot(cue("the man who"), id="s23_man", preset="golden", cam=cam(a, b),
     chars=[{"key": AC, "at": [-2.6, -5.3], "poses": [[0, "05"]]}], fx={"many": True})
shot(cue("is the reason"), id="s24_coffee", preset="golden", kicks=[44],
     cam=cam([[-3.0, -9.5, 1.9], [-3.0, -2.0, 1.5], 32], [[3.5, -9.5, 2.0], [3.5, -2.0, 1.6], 32], ease="glide"), no_drift=True,
     cars=[{"id": "cup_car", "from": [-6.5, -2.0], "to": [8.0, -2.0], "t": [0, 100], "jump": 0.45}],
     chars=[{"key": OW, "at": [0.6, -2.0], "ride": "cup_car", "seat": [0.0, 0.0, 0.05], "poses": [[0, "02"], [44, "10"], [74, "13"]], "idle": False}],
     fx={"coffee": {"car": "cup_car", "t": 44}, "many": True}, shows=[["coffee", "fx:cup"]])

for s_ in shots:
    for ch in s_.get("chars", []): ch.setdefault("scale", 1.3)
for i, s in enumerate(shots):
    s["f1"] = (shots[i + 1]["f0"] - 1) if i + 1 < len(shots) else END
# L121: every setup moves. Add a lateral drift/arc until the median screen speed reaches ~9 px/f (cap 30).
import plancheck as PC, statistics
for s in shots:
    if s.get("no_drift"): continue
    def med(): return statistics.median(PC.screen_speed(s, f) for f in range(s["f0"], s["f1"]))
    base = [list(s["cam"]["b"][0]), list(s["cam"]["b"][1])]
    d = 0.0; dist = math.dist(base[0], base[1]); cap = min(6.0, 0.45 * dist)
    while med() < 9.0 and d < cap:                     # arc: camera slides, subject stays near centre
        d += 0.05
        s["cam"]["b"][0] = [base[0][0] + d, base[0][1], base[0][2] + d * 0.06]
        s["cam"]["b"][1] = [base[1][0] + d * 0.22, base[1][1], base[1][2]]
    s["drift"] = round(d, 2)
plan = {"fps": FPS, "frames": END, "samples": 16, "ink": "hull", "shots": shots, "title": "The Physicist Who Invented the Speed Bump"}
json.dump(plan, open(sys.argv[2], "w"), indent=1)
print("shots", len(shots), "frames", END)
for s in shots: print(s["id"], s["f0"], s["f1"], round((s["f1"] - s["f0"] + 1) / FPS, 2))
