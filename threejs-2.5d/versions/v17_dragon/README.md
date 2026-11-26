# v17: Dragon Jar, real glides + softer textures

## What changed in this version
- **Kit.** Setups are now joined by 14-frame glides (refs: about 15–18 frames). The old 6-frame whips counted as hard cuts.
- **Scene.** Softer lattice and floor grout (local contrast was overdone). Exposure is 1.0.
- **compare.py v4.** The nearest-ref set is locked per story (`STORY=dragon`), so versions of one story are scored against the same refs.

## Result (locked refs)
| version | score |
|---|---|
| v16 | 80.9 |
| v17 | **86.7** |

Remaining gaps: detail/texture (2.65 vs 3.0), saturation, fast-move p90, palette correlation 0.48.
