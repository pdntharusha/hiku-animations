# v15: Dragon Jar, theme-driven cast + sculpted dragons

## User feedback addressed
- **The cast follows the story theme (L154).** This is a Han court, not modern suits.
  - Emperor: yellow dragon robe (dragon roundel, sea-wave hem, jade buckle) and the **mian crown** (flat board with bead strings).
  - Zhang Heng: blue hanfu robe (wide sleeves, cross collar, sash), topknot, black scholar cap, long beard, scroll.
  - Sub-characters: 2 palace guards (lamellar armour, helmet with plume, halberd) and a court official (green robe, tablet).
  - Behaviour by role: Zhang and the official bow (gongshou); the guards turn and jump when the ball drops; the emperor laughs, then is shocked.
- **Sharp dragons (L155).** Each head is built from a profile extrusion (brow ridge, upturned snout) with fangs, a hinged jaw with teeth, swept-back horns, whiskers, nostrils, spines along a serpent neck, and pupils. Scale is 1.5×.

## Kit updates (in kit.js, reusable for any story)
- Puppet options: `costume` (suit/robe/dragon_robe/armor), `sleeve`, `hairStyle: topknot`, `headwear` (scholar/mian/helmet), `beard: long`, props (scroll/halberd/tablet), `pose: 'bow'`.
- Per-story `POST.expo/lift/con` (exposure, shadow lift, contrast).
- compare.py v3: setting-dependent metrics are compared with the nearest refs by palette.

## Errors found while building
1. Toads were placed inside the jar. A stale parent matrix: `updateMatrixWorld` was used instead of `updateWorldMatrix(true, false)`.
2. The guards stood inside the dais step.
3. The bowing official sank into the floor, and he stood in the ECU camera path.

The collision gate caught all three. It now reports 0.

## Result
Score 84.1 (v13: 82.4).
- The palette swung too blue/green (warm 0.37 vs 0.63).
- f90: a dragon neck near the lens blocks the frame.
- f165: the ECU is too tight.

v16 fixes these.
