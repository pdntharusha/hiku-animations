# Mizo reference grammar (measured from 11 reference shorts, 2026-11-25)

The reference films are private study material: never upload, publish or re-share them, and never copy their characters, stories or shots. What we copy is the **film grammar**, as numbers. "You can't copy an opinion, you can copy a number."

All metrics are at 1080-px width. They come from `ref/motion.py`, `ref/analyze.py` and `ref/cuts.py`, run on each film.

## 1. Numbers (median of 11 films, with the range) vs our V001
| Metric | Reference median (range) | V001 | Target for Mizo |
|---|---|---|---|
| Camera moving (% of frames) | 91 % (87-99) | 83 % | 85-95 % |
| Camera speed while moving, median px/f | 10.8 (7.3-26.6) | 3.5 | 8-14 |
| Camera speed p90 px/f | 60 (46-76) | 5.1 | 40-65 (glides between setups) |
| Peak non-cut speed px/f | about 118 | 65 | ≤ 120 (never a teleport) |
| Setups per 60 s film | 24 (14-38) | 23 shots | 20-30 |
| Linking setups | mostly camera glides of 15 f median (6-26 f), plus some hard cuts | hard cuts only | glide 12-24 f into the next setup; hard cuts only for time/place jumps |
| Push-in rate inside a setup | 0.39 %/f | 0.15-0.35 %/f | 0.3-0.5 %/f; pull-outs about 1 in 8 setups |
| Moves seen | push + drift/tilt in ~75 % of setups, pull ~20 %, pure pan rare | push creep | push-in with a slight drift/arc by default |
| Edge density (Canny 540x960) | 0.068 (0.040-0.106) | 0.031 | ≥ 0.06 (dress the world) |
| Mean luma | 0.43 (0.39-0.53) | 0.70 | 0.40-0.50 (darker, contrasty) |
| Mean saturation | 0.46 (0.29-0.68) | 0.26 | 0.40-0.60 |
| Shade hue | blue 214-234° in most films | 24° (warm grey) | 210-240° shadows |
| Loudness | -14.0 LUFS, LRA 1.8-3.2 | -14.0 | same |
| First character face | frame 0 in every film | 0:00 but tiny (3 %) | big face within 0.5 s |

Notes:
- The external breakdown the user shared adds: hops (content jumps) at most 0.4 per 10 s in a polished film; fastest move about 40-53 px/f in their own build; the important word is spoken while the camera is landing or still.
- The reference cuts/10 s above (median 3) counts fast glides too. Real hard cuts are rarer.

## 2. Visual grammar (from the per-second sheets)
- **Characters are big.** The speaking character fills 45-75 % of the frame height in most setups. Head close-ups (head ≈ 35-45 % of frame height) land on punchlines and reactions. Wides with tiny people are short (≤ 1.5 s) and serve scale reveals or crowds.
- **Characters are lit by the scene, not flat.** Faces and clothes take the room's colour (pink cell, warm lantern, blue night), with a soft top-to-bottom gradient, a rim on the light side and a contact shadow. The outline stays dark and constant.
- **Faces:** one feeling per line. Default deadpan or smug (half-lidded eyes, flat mouth). Big meme faces (grit teeth, wide eyes, sweat drop) only at peaks. A sweat drop or anger mark is a frequent accent.
- **Worlds are dense and real-ish.** Textured stone, wood, tile and grass blades; props in every frame (lamps, signs, bins, banners); crowds of extras; foreground objects with depth of field; volumetric light shafts, dust, bloom, haze on the horizon.
- **Light tells time and mood:** low sun and long shadows by day, blue night with warm practicals. The palette switches when the story turns (Pink Prison: blue-grey prison → hot pink cell).
- **Macro inserts** of the key object (paint pouring, a bell, rockets in a cart) are shot close, with texture and DOF, and always come right before or after a character reaction.
- **Diegetic text only:** paint labels, certificates, signs. No explainer labels.
- **The payoff is a big visual event** (explosion, crash, transformation), followed by a 1-2 s close-up reaction on the last word.

## 3. Story grammar
- Line 1 states a strange fact or action, with no intro (for example "...painted pink", "drilled holes", "buried with a bell").
- Escalation: 3-5 beats, each a little bigger. Someone mocks the idea. The mechanism is shown physically.
- A "You see," explanation beat with one everyday analogy.
- A twist or irony on the last word, plus a reaction face.
- About 140-170 words a minute.
- Every named thing is on screen when it is named.

## 4. Hard checks before render (plancheck.py; a fail stops the build)
1. The first setup shows a character face ≥ 25 % of frame height by frame 15.
2. Every noun the plan tags as `shows` is on screen within ±10 f of its word.
3. Camera speed ≤ 120 px/f outside hard cuts; hard cuts ≤ 1 per 10 s.
4. Every setup has a move (push/pull/drift); no still span ≥ 12 f.
5. The key word of each line falls in a camera "land" window (speed < 3 px/f) or at the end of a push.
6. The main speaker is ≥ 40 % of frame height in non-wide setups; any visible character ≥ 8 %.
7. No head or body inside a wall or prop (bounding-box test against set geometry).
8. Wides (subject < 15 %) are ≤ 1.5 s, at most 1 in 4 setups.
9. The meme-face pose is used at most twice, on the peak and the payoff lines only.
10. Each light preset is used for a contiguous story section; a palette switch happens on the twist.
11. Look gates after stills: edge density ≥ 0.06, luma 0.40-0.50, saturation ≥ 0.40, shade hue 200-250°.
12. Narration claims are shown (L117).
