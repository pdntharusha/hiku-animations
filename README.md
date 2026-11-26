<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1117,50:a855f7,100:0d1117&height=200&section=header&text=Mizo%20Animations&fontSize=48&fontColor=ffffff&animation=fadeIn&fontAlignY=36&desc=Daily%20automated%20cartoon%20shorts&descAlignY=58&descSize=16" width="100%"/>

<a href="https://git.io/typing-svg"><img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&pause=1000&color=a855f7&center=true&vCenter=true&width=600&lines=Story%20%E2%9C%8D%EF%B8%8F;Voice%20%F0%9F%8E%99%EF%B8%8F;three.js%202.5D%20%F0%9F%8E%AC;Render%20%E2%86%92%20YouTube%20%F0%9F%9A%80" alt="typing"/></a>

<br/>

<img src="https://img.shields.io/badge/three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white"/>
<img src="https://img.shields.io/badge/Blender%205.3%20(paused)-e87d0d?style=for-the-badge&logo=blender&logoColor=white"/>
<img src="https://img.shields.io/badge/Python-3776ab?style=for-the-badge&logo=python&logoColor=white"/>
<img src="https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white"/>
<img src="https://img.shields.io/badge/Remotion-0b84f3?style=for-the-badge&logo=react&logoColor=white"/>
<img src="https://img.shields.io/badge/ElevenLabs-000000?style=for-the-badge&logo=elevenlabs&logoColor=white"/>
<img src="https://img.shields.io/badge/Private-6b7280?style=for-the-badge&logo=github&logoColor=white"/>

</div>

Daily automated cartoon shorts. Every video is scored, and the memory files make the next one better ("seen twice = RULE").

> **Current engine (2026-11-27): three.js 2.5D** (`threejs-2.5d/`). The Blender pipeline (`blender/`) is **paused**; it will be optimised later.

## 📁 Folders: which tool makes what
| Folder | Engine | Status | What |
|---|---|---|---|
| `threejs-2.5d/` | **three.js** (WebGL, headless Chrome) | ✅ ACTIVE | 2.5D shorts: painted Canvas2D textures + toon 3D volumes + 2D puppet characters. `versions/v1…vN` (one folder per test drive, never overwritten), `tools/compare.py` (pixel and motion comparison against the 11 references), `HISTORY.csv` (score per version). |
| `blender/` | **Blender 5.3** (Python) | ⏸ PAUSED | `kit/`: mizokit (toon, ink, presets, cards), render_shots, camkit/plancheck gates, assetkit library, audio, captions, QA. Used for V001 and V002. |
| `remotion-3d/` | three.js + Remotion (React) | 📦 archive | Older "bridge short" templates, audio synth, style reports. |
| `shared/` | any engine | ✅ shared | `autopilot/` (plan, reference grammar, crew checklists, **memory**: LESSONS/RUNLOG/SCORES), `mizo-cast-tool(-v2)/` (character cards + Figma plugins), `ref-tools/` (reference measurement), `stories/` (scripts, character bible). |

### How to run a three.js version
```
cd threejs-2.5d/versions/v10      # needs three.module.js (from npm three@0.170) next to scene.js
COLLIDE=1 python3 shoot.py         # gate: must report 0 collisions (rule L149)
python3 shoot.py all clip          # renders 240 PNG frames (headless Chrome)
ffmpeg -framerate 30 -i clip/f_%04d.png -pix_fmt yuv420p out.mp4
python3 ../../tools/compare.py out.mp4 COMPARE.md
```

## 🖥️ On the PC
Everything runs from `D:\MizoStudio` (kit in `D:\MizoStudio\kit`). Render with
`E:\Blender\blender.exe -b --factory-startup --gpu-backend opengl -P script.py` (see `autopilot/memory/LESSONS.md`).
The 3D asset library (91 CC0 packs, 6,703 models) is not in git; rebuild it with `blender-kit/dl_library.py`, `dl_library_wave2.py` and `lib_catalog.py`.

## 🔒 Rules
- Never commit keys. The ElevenLabs key is only in the Windows env var `ELEVENLABS_API_KEY`.
- Private reference videos and frames are never committed or published; only measured numbers are kept.
- Third-party assets: CC0, CC-BY or MIT only.

---

<div align="center">

### 👨‍💻 Author

**Nimesh Tharusha** · [@pdntharusha](https://github.com/pdntharusha) · 📧 pdntharusha@gmail.com



<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1117,50:a855f7,100:0d1117&height=110&section=footer" width="100%"/>

</div>
