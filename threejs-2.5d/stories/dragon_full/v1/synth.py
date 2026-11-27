# Original score + SFX for "The Dragon Jar" (81.006 s). Pure numpy synthesis, no samples (no licence issues).
import numpy as np, wave
SR = 48000; DUR = 81.006; N = int(SR * DUR); rng = np.random.default_rng(7)
def t_(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.3):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na); nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr) ** 2; return e
def pluck(freq, d=1.6, bright=0.5):      # Karplus-Strong guzheng-ish pluck
    n = int(SR * d); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p) * bright + rng.uniform(-1, 1, p) * (1 - bright) * 0.3
    out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * env(n, 0.002, 0.4)
def add(dst, src, at, g=1.0):
    i = int(at * SR); j = min(len(dst), i + len(src));
    if i < len(dst) and j > i: dst[i:j] += src[:j - i] * g
def lp(x, a=0.05):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
def noise(d): return rng.uniform(-1, 1, int(SR * d))
music = np.zeros(N); sfx = np.zeros(N)
# --- pentatonic material (D minor-pentatonic flavour: D F G A C)
PENT = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66, 349.23, 392.0, 440.0, 523.25]
def phrase(start, end, bpm, density, seed, oct=1.0, g=0.5):
    r = np.random.default_rng(seed); beat = 60 / bpm; t = start; idx = 4
    while t < end:
        if r.random() < density: idx = int(np.clip(idx + r.integers(-2, 3), 0, len(PENT) - 1)); add(music, pluck(PENT[idx] * oct, 1.4), t, g * (0.8 + 0.4 * r.random()))
        t += beat / 2
def drone(start, end, f, g=0.12):
    d = end - start; tt = t_(d); x = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt) + 0.3 * np.sin(2 * np.pi * f * 2 * tt)) * env(len(tt), 1.5, 1.5)
    add(music, x * (1 + 0.15 * np.sin(2 * np.pi * 0.2 * tt)), start, g)
def woodblock(at, g=0.35):
    tt = t_(0.12); add(music, np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 60) + np.sin(2 * np.pi * 1350 * tt) * np.exp(-tt * 80) * 0.5, at, g)
def taiko(at, g=0.8):
    tt = t_(0.7); f = 70 * np.exp(-tt * 3) + 45; ph = 2 * np.pi * np.cumsum(f) / SR; add(music, (np.sin(ph) * np.exp(-tt * 6) + noise(0.7) * np.exp(-tt * 30) * 0.3), at, g)
# hook 0-4.6: tension pluck + drone
drone(0, 4.8, 73.4, 0.10); add(music, pluck(PENT[5], 2.0), 0.05, 0.6); add(music, pluck(PENT[8], 2.0), 0.5, 0.5)
# story A 4.6-28.9: light, curious, 96 bpm
drone(4.6, 34.4, 73.4, 0.08); phrase(4.7, 28.8, 96, 0.55, 1, 1.0, 0.45)
for k in range(int((34.4 - 4.6) / 1.25)): woodblock(4.6 + k * 1.25, 0.18)
# smirk 28.9-34.4: playful staccato
phrase(28.9, 34.3, 120, 0.7, 2, 1.0, 0.4)
# quiet day 34.4-41.6: sparse, high, hush
drone(34.4, 41.4, 98.0, 0.06); phrase(34.5, 38.6, 60, 0.35, 3, 2.0, 0.35)
# nobody felt a thing / court laughs 41.6-52.7: bouncy
drone(41.6, 52.7, 73.4, 0.07); phrase(41.7, 52.6, 108, 0.6, 4, 1.0, 0.42)
for k in range(int((52.7 - 41.6) / 0.555)): woodblock(41.6 + k * 0.555, 0.14 if k % 2 else 0.22)
# you see 52.7-64: mysterious ticking mechanism groove
drone(52.7, 64.0, 65.4, 0.10); phrase(52.8, 63.9, 84, 0.45, 5, 0.5, 0.5)
for k in range(int((64 - 52.7) / 0.357)): woodblock(52.7 + k * 0.357, 0.10)
# messenger + quake 64-72.3: taiko drive
drone(64.0, 72.3, 55.0, 0.12)
for k, tk in enumerate(np.arange(64.0, 72.2, 0.5)): taiko(tk, 0.55 if k % 2 == 0 else 0.35)
# payoff 72.3-81: warm resolution swell
drone(72.3, 81.0, 73.4, 0.13); drone(74.4, 81.0, 110.0, 0.08)
for k, f in enumerate([PENT[0], PENT[3], PENT[5], PENT[7], PENT[9]]): add(music, pluck(f, 3.0), 74.5 + k * 0.18, 0.5)
phrase(76.0, 80.0, 72, 0.5, 6, 1.0, 0.35)
# ---- SFX (frame-accurate: f/30 s)
def clank(at, g=1.0):   # bronze ball into a bronze toad: bright metallic ring + thud
    tt = t_(1.6); x = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * d) * a for f, d, a in [(1180, 4, 1), (1730, 6, .6), (2650, 9, .4), (3920, 12, .25)]); x += np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 25) * 0.8
    add(sfx, x * 0.5, at, g); tb = t_(0.4); add(sfx, (np.sin(2 * np.pi * 1300 * tb) * np.exp(-tb * 20)) * 0.25, at + 0.16, g)   # small bounce
def creak(at, d=0.33, g=0.25): tt = t_(d); add(sfx, np.sin(2 * np.pi * (300 + 200 * tt / d) * tt) * (np.sin(2 * np.pi * 30 * tt) > 0) * env(len(tt), 0.02, 0.1), at, g)
for f in (40 - 10, 1150 - 10, 1870 - 10): creak(f / 30)
clank(53 / 30, 1.0); clank(1163 / 30, 1.0); clank(1883 / 30, 0.8)
for k in range(int((1880 - 1690) / 6)): tt = t_(0.05); add(sfx, np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 90), (1690 + k * 6) / 30, 0.12)   # mechanism rattle
for k in range(10): tt = t_(0.12); add(sfx, lp(noise(0.12), 0.08) * np.exp(-tt * 30), (1920 + k * 8) / 30, 0.9)   # running footsteps
q0, q1 = 2052 / 30, 2169 / 30; rum = lp(lp(noise(q1 - q0 + 0.5), 0.01), 0.02); rum /= np.abs(rum).max() + 1e-9; add(sfx, rum * env(len(rum), 0.4, 0.8), q0, 0.9)
r2 = np.random.default_rng(11)
for k in range(28): tt = t_(0.15); add(sfx, noise(0.15) * np.exp(-tt * 40) * 0.5 + np.sin(2 * np.pi * r2.uniform(500, 900) * tt) * np.exp(-tt * 50) * 0.3, r2.uniform(2075, 2150) / 30, 0.5)   # tiles clatter
gt = t_(5.0); gong = sum(np.sin(2 * np.pi * f * gt) * np.exp(-gt * d) * a for f, d, a in [(98, .6, 1), (196.5, .9, .5), (293, 1.2, .35), (412, 1.6, .2)]); add(sfx, gong * env(len(gt), 0.01, 2.0), 74.48, 0.5)
for f in (40, 1140, 2066): tt = t_(0.5); add(sfx, lp(noise(0.5), 0.15) * np.sin(np.pi * tt / 0.5) ** 2, f / 30 - 0.25, 0.25)   # whoosh into key moments
def save(x, fn):
    x = np.clip(x, -1, 1); w = wave.open(fn, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
music /= np.abs(music).max() + 1e-9; sfx /= np.abs(sfx).max() + 1e-9
save(music * 0.9, 'music.wav'); save(sfx * 0.9, 'sfx.wav'); print('ok', len(music) / SR)
