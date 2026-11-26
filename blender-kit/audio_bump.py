"""V002 sound (speed bump): original synthesized bouncy score + cartoon SFX, mixed under the voice.
python audio_bump.py voice.mp3 plan.json words.json out_dir
Rules: music 8 dB under voice (gated RMS), SFX peaks <= 0.7x voice peak, master -14 LUFS, TP <= -1 dBFS.
"""
import sys, json, subprocess, numpy as np, os

SR = 48000
voice_p, plan_p, words_p, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
plan = json.load(open(plan_p)); words = json.load(open(words_p))["words"]
FPS = plan["fps"]; N = int(plan["frames"] / FPS * SR) + SR // 10
rng = np.random.default_rng(7)

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def t_of(word, nth=1):
    k = 0
    for w in words:
        if w["word"].lower() == word.lower():
            k += 1
            if k == nth: return w["start"]
    raise KeyError(word)

def shot_t(sid): return next(s for s in plan["shots"] if s["id"] == sid)["f0"] / FPS

def env(n, a=0.005, r=0.3, sustain=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r) if sustain is None else np.minimum(1, t / a) * np.minimum(1, (n / SR - t) / max(r, 1e-3))
    return e

def lp(x, cut):
    # one-pole low-pass
    a = np.exp(-2 * np.pi * cut / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s = (1 - a) * x[i] + a * s; y[i] = s
    return y

def lp_fast(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / np.sqrt(1 + (f / cut) ** 4); return np.fft.irfft(X, len(x))

def hp_fast(x, cut):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (f / cut) ** 2 / np.sqrt(1 + (f / cut) ** 4); return np.fft.irfft(X, len(x))

def add(buf, x, t, g=1.0):
    i = int(t * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[max(0, i):j] += g * x[max(0, -i):j - i]

def midi(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------- instruments
def bell(f, dur=2.2, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (dur * d)) for k, a, d in
            [(1, 1, .5), (2.76, .35 * bright, .18), (5.4, .15 * bright, .08), (8.9, .06 * bright, .05)])
    return x * np.minimum(1, t / 0.002)

def pluck(f, dur=1.2):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) + 0.1 * np.sin(6 * np.pi * f * t)
    return x * np.exp(-t / 0.35) * np.minimum(1, t / 0.004)

def pad(freqs, dur, warmth=0.5):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.12):
            ph = rng.uniform(0, 6.28)
            x += np.sin(2 * np.pi * (f * 2 ** (det / 12)) * t + ph) + warmth * 0.3 * np.sin(4 * np.pi * f * t + ph)
    x = lp_fast(x, 1800) / (len(freqs) * 3)
    return x * env(n, a=0.8, r=1.2, sustain=True)

def noise(dur): return rng.standard_normal(int(dur * SR))

# ---------------- score (F major, bouncy pizzicato; curious minor for the problem; driving for the race)
music = np.zeros(N)
CH = {"F": [65, 69, 72], "Dm": [62, 65, 69], "Bb": [58, 62, 65], "C": [60, 64, 67], "Gm": [55, 58, 62],
      "Am": [57, 60, 64], "A": [57, 61, 64], "E": [52, 56, 59]}
sections = [
    (0.0, ["F", "Dm", "Bb", "C"], 2.0, 1.0, "bounce"),
    (shot_t("s07_window"), ["Dm", "Gm", "A", "Dm"], 2.2, 0.6, "sparse"),
    (shot_t("s08_whoosh"), ["Dm", "Bb", "C", "A"], 1.4, 0.9, "drive"),
    (shot_t("s10_desk"), ["F", "Am", "Bb", "C"], 2.2, 0.8, "bounce"),
    (shot_t("s12_slow"), ["Dm", "Bb", "Gm", "A"], 1.6, 0.9, "drive"),
    (shot_t("s15_sketch"), ["Bb", "F", "Gm", "C"], 2.2, 0.8, "bounce"),
    (shot_t("s17_build"), ["F", "C", "Dm", "Bb"], 1.8, 1.1, "bounce"),
    (shot_t("s22_aerial"), ["Bb", "C", "F", "F"], 2.0, 1.2, "warm"),
]
end_t = plan["frames"] / FPS
pat = [0, 2, 1, 2, 0, 2, 1, 2]
for si, (t0, chords, bar, br, mode) in enumerate(sections):
    t1 = sections[si + 1][0] if si + 1 < len(sections) else end_t
    t = t0; ci = 0
    while t < t1 - 0.05:
        ch = CH[chords[ci % len(chords)]]; dur = min(bar, t1 - t)
        add(music, pad([midi(m - 12) for m in ch], dur + 0.4), t, 0.32 if mode != "warm" else 0.5)
        steps_ = 8 if mode in ("bounce", "drive") else 4
        for k in range(steps_):
            tk = t + k * bar / steps_
            if tk >= t1 - 0.05: break
            bass = ch[0] - 24 + (7 if k % 2 else 0)
            add(music, pluck(midi(bass), 0.4), tk, 0.36 if mode == "drive" else 0.3)
            if mode != "sparse" or k % 2 == 0:
                m = ch[pat[(k + ci) % 8]] + 12 + (12 if (mode == "warm" and k == 0) else 0)
                add(music, pluck(midi(m), 0.5) * 0.7 + bell(midi(m + 12), 0.5, br) * 0.25, tk + (bar / steps_ / 2 if k % 2 else 0), 0.17)
        t += bar; ci += 1
add(music, pad([midi(m - 12) for m in CH["F"]], 2.6), end_t - 2.6, 0.55)
add(music, bell(midi(89), 1.8, 1.2), end_t - 2.4, 0.3)

# ---------------- SFX
sfx = np.zeros(N)

def whoosh(dur=0.5, up=True):
    n = noise(dur); t = np.arange(len(n)) / SR
    sweep = np.linspace(400, 3000, len(n)) if up else np.linspace(3000, 400, len(n))
    y = hp_fast(lp_fast(n, 3500), 300) * np.sin(np.pi * t / dur) ** 2
    return y * 0.5
def sparkle():
    out_ = np.zeros(int(1.4 * SR))
    for k in range(7):
        b = bell(midi(rng.choice([86, 88, 90, 93, 95, 98])), 0.6, 1.4) * 0.5
        i = int(k * 0.08 * SR); out_[i:i + len(b)] += b[:len(out_) - i]
    return out_
def wind(dur):
    return lp_fast(noise(dur), 600) * (0.6 + 0.4 * np.sin(np.linspace(0, 6, int(dur * SR)))) * env(int(dur * SR), 0.6, 0.8, True)
def fire(dur):
    n = noise(dur); crack = (rng.random(len(n)) > 0.9993) * rng.uniform(0.5, 1.5, len(n))
    return lp_fast(n, 900) * 0.5 + lp_fast(crack, 4000) * 3
def fizz(dur=0.8):
    n = noise(dur); t = np.arange(len(n)) / SR
    return hp_fast(n, 2500) * np.exp(-t / 0.25) * 0.6
def pour(dur):
    n = noise(dur); t = np.arange(len(n)) / SR
    return lp_fast(n, 1500) * (0.4 + 0.3 * np.sin(2 * np.pi * 7 * t)) * env(len(n), 0.05, 0.1, True)
def freeze():
    out_ = np.zeros(int(0.9 * SR))
    for k in range(14):
        c = hp_fast(noise(0.03), 3000) * np.exp(-np.arange(int(0.03 * SR)) / SR / 0.006)
        i = int(rng.uniform(0, 0.5) * SR); out_[i:i + len(c)] += c[:len(out_) - i]
    return out_ + bell(midi(96), 0.9, 1.5) * 0.3
def thud():
    t = np.arange(int(0.4 * SR)) / SR
    return np.sin(2 * np.pi * (70 - 30 * t) * t) * np.exp(-t / 0.09)
def drip():
    t = np.arange(int(0.25 * SR)) / SR; f = 900 + 1400 * t / 0.25
    return np.sin(2 * np.pi * f * t) * np.exp(-t / 0.05) * 0.5
def chirp():
    t = np.arange(int(0.18 * SR)) / SR
    return np.sin(2 * np.pi * (3200 + 900 * np.sin(2 * np.pi * 22 * t)) * t) * np.sin(np.pi * t / 0.18) * 0.35
def steps(n, t0, dt=0.32):
    for k in range(n):
        t = np.arange(int(0.12 * SR)) / SR
        crunch = lp_fast(noise(0.12), 2500) * np.exp(-t / 0.03)
        add(sfx, crunch, t0 + k * dt, 0.5)


def boing(f0=180, f1=520, dur=0.55):
    t = np.arange(int(dur * SR)) / SR; f = f0 + (f1 - f0) * np.sin(np.pi * t / dur) + 30 * np.sin(2 * np.pi * 14 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (dur * 0.6)) * 0.7
def engine(dur, f0=55, f1=110):
    t = np.arange(int(dur * SR)) / SR; f = np.linspace(f0, f1, len(t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.3 + np.sin(2 * ph) * 0.3
    return lp_fast(x, 900) * np.sin(np.pi * t / dur) * 0.6
def zap():
    t = np.arange(int(0.45 * SR)) / SR; f = 2400 * np.exp(-t / 0.12) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2) * 0.4
def click(): return bell(midi(100), 0.25, 1.5) * 0.5
def scribble(dur=1.2):
    x = np.zeros(int(dur * SR))
    for k in range(int(dur * 9)):
        c = hp_fast(lp_fast(noise(0.07), 5000), 1500) * np.sin(np.pi * np.arange(int(0.07 * SR)) / (0.07 * SR))
        i = int(k / 9 * SR + rng.uniform(0, 0.03) * SR); x[i:i + len(c)] += c[:len(x) - i]
    return x * 0.35
def clap(n, t0):
    for k in range(n):
        c = hp_fast(noise(0.05), 900) * np.exp(-np.arange(int(0.05 * SR)) / SR / 0.012)
        add(sfx, c, t0 + rng.uniform(0, 1.6), 0.35)
def splash():
    n = noise(0.6); t = np.arange(len(n)) / SR
    y = lp_fast(n, 2500) * np.exp(-t / 0.15) * 0.7; d = drip(); y[:len(d)] += d; return y
def pop(): 
    t = np.arange(int(0.12 * SR)) / SR; return np.sin(2 * np.pi * (300 + 900 * t / 0.12) * t) * np.exp(-t / 0.04) * 0.6

def crest(sid, cid):
    s = next(x for x in plan["shots"] if x["id"] == sid); c = next(c for c in s["cars"] if c["id"] == cid)
    a, b = c["t"]; x0, x1 = c["from"][0], c["to"][0]
    return (s["f0"] + a + (0 - x0) / (x1 - x0) * (b - a)) / FPS
def loc(sid, lf): return shot_t(sid) + lf / FPS

add(sfx, engine(1.4, 50, 70), loc("s02_bump", 0), 0.3); add(sfx, thud(), crest("s02_bump", "sedan"), 0.5)
add(sfx, zap(), loc("s05_nobel", 40), 0.6); add(sfx, click(), loc("s05_nobel", 60), 0.7)
add(sfx, pad([midi(41), midi(48)], 2.5) * 0.5, loc("s06_reactor", 5), 0.35)
add(sfx, whoosh(0.7), loc("s08_whoosh", 6), 0.9); add(sfx, engine(0.8, 90, 140), loc("s08_whoosh", 0), 0.5)
add(sfx, engine(3.0, 70, 150), loc("s09_race", 0), 0.55); add(sfx, whoosh(0.8), loc("s09_race", 38), 0.7)
add(sfx, boing(400, 700, 0.3), loc("s09_race", 44), 0.35)
add(sfx, scribble(1.6), loc("s11_math", 4), 0.8)
add(sfx, engine(2.5, 40, 50), loc("s12_slow", 0), 0.3); add(sfx, thud(), crest("s12_slow", "slow"), 0.35)
add(sfx, engine(1.4, 90, 170), loc("s13_fast", 0), 0.55); add(sfx, boing(), crest("s13_fast", "speeder"), 0.8)
add(sfx, thud(), loc("s13_fast", 44), 0.9)
add(sfx, boing(260, 900, 0.8), loc("s14_driver", 6), 0.6)
add(sfx, scribble(2.4), loc("s15_sketch", 6), 0.8)
for k in range(3): add(sfx, pop(), loc("s17_build", 12 + k * 11), 0.6)
add(sfx, engine(1.4, 100, 180), loc("s18_speeder", 0), 0.6); add(sfx, boing(150, 800, 0.9), crest("s18_speeder", "speeder"), 0.9)
add(sfx, thud(), loc("s19_hardway", 0), 1.0); add(sfx, click(), loc("s19_hardway", 6), 0.4)
clap(18, loc("s20_hit", 4))
add(sfx, sparkle(), loc("s21_betty", 24), 0.5)
add(sfx, whoosh(1.4), loc("s22_aerial", 0), 0.5)
add(sfx, engine(1.6, 60, 80), loc("s24_coffee", 0), 0.35); add(sfx, boing(), crest("s24_coffee", "cup_car"), 0.6)
add(sfx, splash(), loc("s24_coffee", 40), 0.8)

# ---------------- mix
voice = load(voice_p); v = np.zeros(N); v[:min(N, len(voice))] = voice[:N]
def gated_rms(x):
    b = x[: len(x) // 4800 * 4800].reshape(-1, 4800); r = np.sqrt((b ** 2).mean(1)); r = r[r > r.max() * 0.1]
    return np.sqrt((r ** 2).mean())
vr = gated_rms(v)
music *= (vr * 10 ** (-9 / 20)) / gated_rms(music)
# duck music a further 2 dB under speech
vel = np.convolve(np.abs(v), np.ones(4800) / 4800, "same"); duck = 1 - 0.2 * np.clip(vel / (vel.max() * 0.3), 0, 1)
music *= duck
sfx *= min(1.0, 0.7 * np.abs(v).max() / max(1e-9, np.abs(sfx).max()))
mix = v + music + sfx
for name, x in (("music", music), ("sfx", sfx), ("voice", v), ("premix", mix)):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", os.path.join(out, name + ".wav")],
                   input=x.astype(np.float32).tobytes(), check=True)
# loudnorm two-pass to -14 LUFS, TP -1
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", os.path.join(out, "premix.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
js = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
af = ("loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:"
      "measured_thresh={input_thresh}:offset={target_offset}:linear=true").format(**js)
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(out, "premix.wav"), "-af", af, "-ar", "48000", "-ac", "2", os.path.join(out, "mix.wav")], check=True)
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", os.path.join(out, "mix.wav"), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
print(r[r.rindex("Summary"):])
