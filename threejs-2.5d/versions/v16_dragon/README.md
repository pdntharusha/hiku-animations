# v16: Dragon Jar, framing + near-lens gate

## What changed in this version
- **New kit gate: NEAR-LENS (rule L017 as code).** Any solid within 0.45 m of the camera fails the gate. Negative test: on v15's cameras it catches the dragon neck and ball near the lens at f90–121 (`collide_negative_test_v15camera.json`). v16: 0.
- **Framing.**
  - The emperor shot moved back out of the dragon ring.
  - The ECU now frames the dragon, the ball and the toad together (f165: the ball sits in the toad's mouth).
  - The opening shot no longer cuts Zhang's head.
- **Palette.** Warm red-brown panels and dais, red throne. The window sky goes from blue at the top to warm gold.

## Result
Score 80.9. Visually this is the best dragon version yet.

**Compare-tool weakness found:** v3 picks the 3 nearest refs by palette. When the palette moves, those refs change (now darker ones), so luma reads as "overdone". Next tool version: fix the nearest-ref set per story.

Real gaps: local contrast (the lattice and tile grout are too crisp), cuts per 10 s, fast-move p90.
