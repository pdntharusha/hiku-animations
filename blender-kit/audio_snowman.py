"""V001 sound: original synthesized score + SFX, mixed under the voice.
python audio_snowman.py voice.mp3 plan.json words.json out_dir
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

# ---------------- score (D major, music-box lullaby; minor turn for the frozen middle; warm return)
music = np.zeros(N)
CH = {"D": [62, 66, 69], "Bm": [59, 62, 66], "G": [55, 59, 62], "A": [57, 61, 64], "Em": [52, 55, 59],
      "Dm": [62, 65, 69], "Bb": [58, 62, 65], "Gm": [55, 58, 62], "Am": [57, 60, 64], "F": [53, 57, 60]}
sections = [  # start time, chords, bar length (s), melody brightness
    (0.0, ["D", "Bm", "G", "A"], 2.4, 1.0),
    (shot_t("s04_ring"), ["G", "D", "Em", "A"], 2.4, 1.0),
    (shot_t("s07_field"), ["Dm", "Bb", "Gm", "A"], 2.4, 0.6),
    (shot_t("s11_march"), ["Dm", "Gm", "Bb", "A"], 1.8, 0.5),
    (shot_t("s16_understand"), ["Bm", "G", "Em", "A"], 2.6, 0.7),
    (shot_t("s21_thaw"), ["D", "G", "Bm", "A", "D"], 2.2, 1.1),
]
end_t = plan["frames"] / FPS
melody_pattern = [0, 2, 1, 2, 0, 1, 2, 1]
for si, (t0, chords, bar, br) in enumerate(sections):
    t1 = sections[si + 1][0] if si + 1 < len(sections) else end_t
    t = t0; ci = 0
    while t < t1 - 0.05:
        ch = CH[chords[ci % len(chords)]]; dur = min(bar, t1 - t)
        add(music, pad([midi(m - 12) for m in ch], dur + 0.6), t, 0.55)
        add(music, pluck(midi(ch[0] - 24), 1.6), t, 0.35)
        if not (si == 3):   # the fire/water section is sparse: pulse only
            for k in range(8):
                tk = t + k * bar / 8
                if tk >= t1 - 0.05: break
                m = ch[melody_pattern[(k + ci) % 8]] + 12
                add(music, bell(midi(m), 1.6, br), tk, 0.16 if k % 2 else 0.22)
        else:
            for k in range(4):
                add(music, pluck(midi(ch[0] - 12), 0.5), t + k * bar / 4, 0.25)
        t += bar; ci += 1
# final held chord + tiny music-box sting on the snowflake
add(music, pad([midi(m - 12) for m in CH["D"]], 3.0), t_of("fell") - 0.2, 0.5)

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

add(sfx, wind(shot_t("s04_ring") + 0.5), 0.0, 0.18)                    # winter air
add(sfx, sparkle(), shot_t("s02_scarf") + 0.1, 0.5)
add(sfx, sparkle(), t_of("wished") - 0.05, 0.6)
add(sfx, whoosh(0.9), shot_t("s04_ring") - 0.3, 0.6)
for k in range(5): add(sfx, chirp(), t_of("Birds") + k * 0.21, 0.6)
add(sfx, wind(3.0), shot_t("s08_creep"), 0.25)
add(sfx, freeze(), shot_t("s08_creep") + 1.0, 0.35)
add(sfx, sparkle(), shot_t("s09_scarf_cu"), 0.45)
add(sfx, thud(), shot_t("s10_bram_frown"), 0.6)
steps(5, shot_t("s11_march"))
add(sfx, fire(2.2), shot_t("s12_torch"), 0.35)
add(sfx, fizz(), t_of("out") - 0.1, 0.8)
add(sfx, thud(), t_of("out"), 0.5)
add(sfx, pour(1.4), shot_t("s13_kettle") + 0.3, 0.35)
add(sfx, freeze(), t_of("froze", 2) - 0.05, 0.8)
add(sfx, thud(), t_of("froze", 2) + 0.2, 0.5)
add(sfx, sparkle(), shot_t("s18_lookup"), 0.35)
add(sfx, whoosh(1.2), shot_t("s21_thaw") - 0.2, 0.45)
for k in range(9): add(sfx, drip(), shot_t("s21_thaw") + 0.6 + k * 0.33 + rng.uniform(0, 0.1), 0.45)
for k in range(4): add(sfx, chirp(), shot_t("s22_keepsakes") + 0.4 + k * 0.5, 0.35)
add(sfx, bell(midi(98), 2.4, 1.2), t_of("snowflake") - 0.05, 0.4)

# ---------------- mix
voice = load(voice_p); v = np.zeros(N); v[:min(N, len(voice))] = voice[:N]
def gated_rms(x):
    b = x[: len(x) // 4800 * 4800].reshape(-1, 4800); r = np.sqrt((b ** 2).mean(1)); r = r[r > r.max() * 0.1]
    return np.sqrt((r ** 2).mean())
vr = gated_rms(v)
music *= (vr * 10 ** (-8 / 20)) / gated_rms(music)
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
