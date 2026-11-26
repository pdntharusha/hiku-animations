# 2.5D test drive v7

## What changed in this version
- **Car complete from every side (L152).**
  - Front: 2 headlights, grille with chrome bars, chrome bumper, plate "MZ 55".
  - Back: 2 tail lights (they turn on as brake lights at the hump, f128–170), bumper, plate.
  - Windshield and rear-window glass. Roof and hood use toon shading.
- **Highlight sits ON the object's mesh (L151).** It is an additive glow copy plus a coloured outline hull of the same geometry. The colours carry meaning:
  - The speeding car pulses **red** (bad), 2 pulses.
  - The hump pulses **yellow** (look here), 3 pulses.
  - After the car slows, the hump pulses **green** (good).
- **Post pass: depth ink and colour grade.**
  - Ink: outlines at depth breaks and creases, using the Laplacian of 1/z so flat surfaces get no line.
  - Grade: more saturation in the mid-tones, paler highlights, slightly warmer shadows, a soft S-curve.
- **Hump.** The end caps are closed, so it no longer looks like a hollow arch from the front.
- **Camera.** 4 setups (refs average about 3 cuts per 10 s), slow creep inside each setup (L150, don't overdo).
- **Collisions.** 0 across all 240 frames (`collide.json`).

## Comparison
`COMPARE.md` comes from compare.py v2. New metrics in v2: tone range, highlight hue and saturation, colourfulness, local contrast, OVERDONE flags, version history.

## Lesson from this version
The slow creep made `move_speed_p90` drop to 23 (refs 58). The refs do short, fast pushes on story beats; it is not a slow camera all the time. v8 fixes this.
