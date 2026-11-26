# three.js 2.5D engine (ACTIVE)

Each test drive has its own folder in `versions/vN/` and is never overwritten. Every version folder contains:

| File | What it is |
|---|---|
| `scene.js` | Everything in the scene: painters (Canvas2D textures), puppet character, 3D builders, camera, FX, collision checker, flatness audit, post pass. |
| `shoot.py` | Headless Chrome renderer. Modes: `COLLIDE=1` (collision gate), `AUDIT=1` (flatness check), frames (PNG). |
| `index.html` | Loads `scene.js`. |
| `frames.jpg` | Contact sheet of the version. |
| `COMPARE.md` | Score against the 11 references (`tools/compare.py`). |
| `README.md` | What changed and why. |
| `collide.json` | Collision report. It must show 0. |

`HISTORY.csv` holds the score and all metrics for every version.
