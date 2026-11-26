# 2.5D test drive v6

**New super rule (L149): nothing collides with anything.** Every render passes the collision checker first.

## Fixes in this version
- **Car rides ON the hump.** Each axle is placed on the road or hump surface under it, and the body pitches between the axles. Before this, the tyres went through the hump.
- **Hump flash.** It now blinks 3 times and finishes before the car arrives (f84–120). It changes colour only, not size, so a growing hump can't push into the tyre.
- **Trees.** Spacing is fixed so their crowns no longer go into each other. The foreground tree moved out of the camera path.
- **Look.** More detail: leaf texture, paving cracks, leaves on the ground, asphalt grain. Thicker ink. Faster whip pans (6 f).

## Collision checker (`window.collide`)
Run it with `COLLIDE=1 python3 shoot.py`. It checks all 240 frames:
1. Tyre rim against the road/hump surface (48 points per tyre)
2. Car underside against the hump
3. Every solid object against every other (character footprint included)
4. Nothing sinks into the ground
5. The camera is never inside a solid

The exit code is non-zero if there is any collision.

**Proof that it works:** `EXTRA='&nocontact'` turns back on the v5 ride, where the wheels ignore the hump. The checker catches it: tyre × hump in 10–15 frames (`collide_negative_test.json`). v6 itself: `collide.json` shows 0 collisions.

Score: see `COMPARE.md`.
