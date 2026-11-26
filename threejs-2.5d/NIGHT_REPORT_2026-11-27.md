# Night report: 2026-11-27 (01:00–03:40)

## Watch these first
- Street story, best version: `versions/v11/` (score 91.6) → `D:\MizoStudio\days\2026-11-27_p25\look_test_v11.mp4`
- Dragon story (new, harder test), best version: `versions/v19_dragon/` (score 87.7 with the locked dragon refs) → `look_test_v19_dragon.mp4`

## Scores (`HISTORY.csv`; compare.py version noted in each COMPARE.md)
| version | score |
|---|---|
| v5 | 89.1 |
| v6 | 89.4 |
| v7 | 87.1 |
| v8 | 89.2 |
| v9 | 91.2 |
| v10 | 91.5 |
| v11 | 91.6 |
| v12-dragon | 80.7 |
| v13-dragon | 82.4 |
| v15-dragon | 84.1 |
| v16-dragon | 80.9 |
| v17-dragon | 86.7 |
| v18-dragon | 87.7 |
| v19-dragon | 87.7 |

- Street versions v5–v11 were scored with compare v2.
- Dragon versions were scored with v3/v4. From v16 on, the dragon versions use the locked dragon refs, so read them against each other.

## New rules from the user tonight
- **L149** Nothing collides with anything. Enforced by the collision gate.
- **L150** Don't overdo.
- **L151** Highlights sit on the object's own mesh, with meaning-based colours: green = good, red = bad, yellow = attention.
- **L152** A car (or any 3D model) must be complete from every side.
- **L153** Private PC rules are encrypted on the PC and kept off GitHub.
- **L154** The theme drives the cast: costume, hair, headwear, props, behaviour and sub-characters all change with the setting.
- **L155** Sharp, sculpted hero creatures.
- **L156** Correct parent matrices; exact collision tests for round objects.
- **L157** Palette: warm base plus a blue complement, red as an accent only.

## Engine and tool updates
- **kit.js** (shared by all stories):
  - painters and puppet; the puppet theme system (robes, armour, mian crown, scholar cap, topknot, beard, bow pose, props)
  - depth ink and grade post pass with per-story exposure, lift, contrast and saturation
  - motion blur on fast frames only
  - camera rig: creep, 6-frame beat snap, arc, 14-frame glides
  - on-mesh semantic highlights
  - collision and NEAR-LENS gate with exact contact tests
  - shadows
- **compare.py v4:**
  - colour-grade metrics and OVERDONE flags
  - version history
  - setting-dependent metrics compared with the nearest refs, locked per story
  - a private side-by-side sheet (local only, never committed)
- **Repo layout:** `threejs-2.5d/` (active), `blender/` (paused), `remotion-3d/` (archive), `shared/`.

## Errors that the new story revealed (fixed)
- toads placed inside the jar (stale parent matrix)
- a ceiling beam through the columns
- the cat figurine inside a plant
- the ball sinking into the toad's lip (stale constant)
- guards inside the dais step
- the official sinking into the floor and standing in the camera path
- a dragon neck near the lens
- a column ring through a plant
- jar-vs-toad false alarms (box test on round shapes)

## Known gaps / next steps
1. Detail and texture are still below the refs (2.64 vs 3.0 on the dragon story).
2. The street story still runs on its own pre-kit `scene.js`. Port it to `kit.js` so both stories share every improvement.
3. Puppet: more costumes and hairstyles per theme (women's hanfu, children, crowds), and a walk cycle in robes.
4. A third story in another theme (sea, desert, medieval Europe) to keep finding weak spots.
5. Voice (Liam) plus sound, and a full-length 60 s story on the kit.
