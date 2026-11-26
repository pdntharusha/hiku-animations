# 2.5D test drive v8

## What changed in this version
- **Camera beat snaps.** Each setup creeps slowly (30 % of its path), then makes a fast 10-frame push on its story beat:
  - f34: Compton talks
  - f82: the hump flashes
  - f144: impact
  - f184: laugh
- **Motion blur.** It is used only on fast camera frames: 7 sub-frames over a 0.72-frame shutter. Slow frames stay sharp (refs blur only whips).
- **Grade.** Highlights are paler and the S-curve is softer.
- **Render pipeline.** Split into `pose(f)` and `frame(f)`. The copy pass is raw, so sRGB is not encoded twice.
- **Collisions.** 0 (`collide.json`).

## Result
Score 89.2. `move_speed_median` is now too low (5.7 vs refs 12.9), so the creep needs to be faster. Ink is still thin. Both are fixed in v9.
