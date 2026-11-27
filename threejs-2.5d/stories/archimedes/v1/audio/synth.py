# Original score + SFX for "The Golden Crown" (46.8 s). Pure numpy synthesis (lyre plucks, frame drum, water), no samples.
import numpy as np, wave, json
SR = 48000; DUR = 47.4; N = int(SR * DUR); rng = np.random.default_rng(3)
def t_(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.3):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na); nr = min(n, int(r * SR)); e[-nr:] *= np.linspace(1, 0, nr) ** 2; return e
def pluck(freq, d=1.4, bright=0.6):   # Karplus-Strong lyre
    n = int(SR * d); p = max(2, int(SR / freq)); buf = rng.uniform(-1, 1, p) * bright; out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.995
    return out * env(n, 0.002, 0.35)
def add(dst, src, at, g=1.0):
    i = int(at * SR); j = min(len(dst), i + len(src))
    if 0 <= i < len(dst) and j > i: dst[i:j] += src[:j - i] * g
def lp(x, a=0.05):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y
def noise(d): return rng.uniform(-1, 1, int(SR * d))
music = np.zeros(N); sfx = np.zeros(N)
DOR = [146.83, 164.81, 174.61, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0]   # D dorian (Greek mode flavour)
def phrase(start, end, bpm, density, seed, oct=1.0, g=0.45, step=0.5):
    r = np.random.default_rng(seed); beat = 60 / bpm; t = start; idx = 6
    while t < end:
        if r.random() < density: idx = int(np.clip(idx + r.integers(-2, 3), 0, len(DOR) - 1)); add(music, pluck(DOR[idx] * oct, 1.2), t, g * (0.8 + 0.4 * r.random()))
        t += beat * step
def drone(start, end, f, g=0.1):
    d = end - start; tt = t_(d); x = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt) + 0.25 * np.sin(2 * np.pi * f * 2 * tt)) * env(len(tt), 1.0, 1.0)
    add(music, x * (1 + 0.12 * np.sin(2 * np.pi * 0.25 * tt)), start, g)
def drum(at, g=0.5, f0=90):   # frame drum
    tt = t_(0.35); f = f0 * np.exp(-tt * 4) + 50; ph = 2 * np.pi * np.cumsum(f) / SR; add(music, np.sin(ph) * np.exp(-tt * 9) + noise(0.35) * np.exp(-tt * 40) * 0.25, at, g)
def tick(at, g=0.12): tt = t_(0.06); add(music, np.sin(2 * np.pi * 1600 * tt) * np.exp(-tt * 90), at, g)
L = json.load(open('timing.json'))['starts'] + [46.8]
# hook: comic chase, 140 bpm
for k, tk in enumerate(np.arange(0.0, L[1], 60 / 140)): drum(tk, 0.5 if k % 2 == 0 else 0.3, 110)
phrase(0.05, L[1] - 0.1, 140, 0.8, 1, 1.0, 0.42)
# palace: regal
drone(L[1], L[2], 73.4, 0.1); phrase(L[1] + 0.05, L[2], 88, 0.55, 2, 1.0, 0.45)
for tk in np.arange(L[1], L[2], 60 / 88 * 2): drum(tk, 0.28, 70)
# goldsmith: sneaky low staccato
phrase(L[2], L[3], 112, 0.65, 3, 0.5, 0.55)
for tk in np.arange(L[2], L[3], 60 / 112): tick(tk, 0.1)
# weighed + sacred: soft swell
drone(L[3], L[5], 98.0, 0.11); drone(L[3] + 2.5, L[5], 146.8, 0.06); phrase(L[3] + 0.1, L[5], 72, 0.4, 4, 2.0, 0.3)
# stuck for days: sparse, low
drone(L[5], L[6], 65.4, 0.08); phrase(L[5] + 0.1, L[6] - 0.3, 52, 0.4, 5, 1.0, 0.35)
# Eureka: bright flourish
for k, f in enumerate([DOR[0], DOR[2], DOR[4], DOR[7], DOR[9], DOR[11]]): add(music, pluck(f * 2, 2.0), L[6] + 0.03 + k * 0.06, 0.55)
# explanation: curious ticking groove
drone(L[7], L[8], 73.4, 0.08); phrase(L[7] + 0.05, L[8], 96, 0.5, 6, 1.0, 0.4)
for tk in np.arange(L[7], L[8], 60 / 96 / 2): tick(tk, 0.08)
# experiment: rising tension
drone(L[8], L[10], 82.4, 0.1)
for k, tk in enumerate(np.arange(L[8], L[10], 0.5)): drum(tk, 0.15 + 0.3 * k / 12, 80)
phrase(L[8] + 0.05, L[10], 104, 0.5, 7, 1.0, 0.38)
# payoff: warm resolution
drone(L[10], 47.3, 73.4, 0.12); drone(L[10] + 0.4, 47.3, 110.0, 0.07)
for k, f in enumerate([DOR[0], DOR[4], DOR[7], DOR[11]]): add(music, pluck(f, 3.0), L[10] + 0.05 + k * 0.15, 0.5)
# ---------------- SFX (frame-accurate: f / 30)
F = lambda f: f / 30
for k in range(26): tt = t_(0.08); add(sfx, lp(noise(0.08), 0.25) * np.exp(-tt * 50), F(4 + k * 6.4), 0.55)          # bare feet slapping the street
for at in (F(40), F(98)): g0 = lp(noise(0.7), 0.06); add(sfx, g0 * env(len(g0), 0.05, 0.4), at, 0.35)                   # crowd gasps
w = lp(noise(1.0), 0.3) - lp(noise(1.0), 0.02); add(sfx, w * env(len(w), 0.1, 0.3), F(302), 0.18)                          # whisper hiss
def clink(at, f=2400, g=0.4): tt = t_(0.5); add(sfx, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.48 * tt)) * np.exp(-tt * 14), at, g)
add(sfx, lp(noise(0.12), 0.1) * np.exp(-t_(0.12) * 30), F(386), 0.7)                                                     # gold bar thumps into the sack
for i in range(6): clink(F(408 + i * 4 + 9), 3000 + i * 170, 0.22)                                                         # silver pellets plink into the crucible
fz = lp(noise(2.0), 0.08); add(sfx, fz * 0.15 * env(len(fz), 0.2, 0.8), F(332), 0.4)                                       # furnace roar under the shop
def creak(at, d=0.35, g=0.25): tt = t_(d); add(sfx, np.sin(2 * np.pi * (260 + 180 * tt / d) * tt) * (np.sin(2 * np.pi * 26 * tt) > 0) * env(len(tt), 0.02, 0.1), at, g)
creak(F(450)); creak(F(880)); creak(F(1130))
def splash(at, d=0.8, g=0.6, br=0.2):
    x = lp(noise(d), br) * np.exp(-t_(d) * 4); add(sfx, x, at, g)
    for k in range(10): tt = t_(0.05); add(sfx, np.sin(2 * np.pi * rng.uniform(900, 1800) * tt) * np.exp(-tt * 70), at + rng.uniform(0.05, d * 0.8), g * 0.25)
def plop(at, f0=420, g=0.6): tt = t_(0.25); f = f0 + 900 * tt; add(sfx, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 18), at, g); splash(at + 0.02, 0.35, g * 0.5, 0.3)
splash(F(738), 1.0, 0.45, 0.12)                                                                                              # lowers into the bath
tr = lp(noise(2.0), 0.35); add(sfx, tr * env(len(tr), 0.2, 0.5), F(772), 0.22)                                              # overflow trickle
splash(F(826), 1.0, 0.85, 0.3)                                                                                               # EUREKA splash
plop(F(1163), 520, 0.55); tr2 = lp(noise(0.5), 0.35); add(sfx, tr2 * env(len(tr2), 0.05, 0.2), F(1163), 0.12)               # gold lump
plop(F(1240), 380, 0.7); tr3 = lp(noise(1.1), 0.35); add(sfx, tr3 * env(len(tr3), 0.05, 0.4), F(1242), 0.25)                # the crown: more spill
add(sfx, lp(noise(0.4), 0.15) * np.sin(np.pi * t_(0.4) / 0.4) ** 2, F(1305), 0.35)                                          # whoosh: caught
gt = t_(2.2); add(sfx, sum(np.sin(2 * np.pi * f * gt) * np.exp(-gt * d) * a for f, d, a in [(110, .9, 1), (220.5, 1.3, .5), (331, 1.8, .3)]) * env(len(gt), 0.01, 1.0), F(1312), 0.5)
splash(F(1364), 0.6, 0.25, 0.12)                                                                                             # contented little slosh
def save(x, fn):
    x = np.clip(x, -1, 1); w = wave.open(fn, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
music /= np.abs(music).max() + 1e-9; sfx /= np.abs(sfx).max() + 1e-9
save(music * 0.9, 'music.wav'); save(sfx * 0.9, 'sfx.wav'); print('ok', len(music) / SR)
