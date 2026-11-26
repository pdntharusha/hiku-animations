<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1117,50:a855f7,100:0d1117&height=200&section=header&text=Mizo%20Animations&fontSize=48&fontColor=ffffff&animation=fadeIn&fontAlignY=36&desc=Daily%20automated%20cartoon%20shorts&descAlignY=58&descSize=16" width="100%"/>

<a href="https://git.io/typing-svg"><img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&pause=1000&color=a855f7&center=true&vCenter=true&width=600&lines=Story%20%E2%9C%8D%EF%B8%8F;Voice%20%F0%9F%8E%99%EF%B8%8F;Blender%203D%20%F0%9F%8E%AC;Render%20%E2%86%92%20YouTube%20%F0%9F%9A%80" alt="typing"/></a>

<br/>

<img src="https://img.shields.io/badge/Blender%205.3-e87d0d?style=for-the-badge&logo=blender&logoColor=white"/>
<img src="https://img.shields.io/badge/Python-3776ab?style=for-the-badge&logo=python&logoColor=white"/>
<img src="https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white"/>
<img src="https://img.shields.io/badge/Remotion-0b84f3?style=for-the-badge&logo=react&logoColor=white"/>
<img src="https://img.shields.io/badge/ElevenLabs-000000?style=for-the-badge&logo=elevenlabs&logoColor=white"/>
<img src="https://img.shields.io/badge/Private-6b7280?style=for-the-badge&logo=github&logoColor=white"/>

</div>

Daily automated cartoon shorts: **story → script → ElevenLabs voice → Mizo 2D cast cards → Blender 3D toon world → render → captions + mix → YouTube draft (7:30 PM Asia/Colombo)**. Every video is scored, and the memory files make the next one better ("seen twice = RULE").

## 📁 Folders
| Folder | What |
|---|---|
| `autopilot/` | Plan, reference grammar (measured numbers), genre playbook, asset library docs, crew checklists, learning memory (LESSONS, RUNLOG, SCORES, postmortems) |
| `blender-kit/` | Blender 5.3 Python kit: `mizokit` (toon shading, ink, presets, cards), `render_shots` (plan.json renderer), `camkit` / `plancheck` (pre-render gates), `assetkit` (place/scatter CC0 library models), library downloader + catalog, audio, captions, QA |
| `mizo-cast-tool-v2/` | Canvas2D TypeScript cast tool v2.0.0 (reference-matched faces, 58 expressions): story briefs → 20-pose character cards |
| `mizo-cast-tool/` | Cast tool v1, Figma loader plugins (v1 and v2.1), snowman story brief |
| `ref-tools/` | Reference measurement scripts (camera speed, cuts, edge density, colour) |
| `animated-shorts/` | three.js + Remotion bridge templates, audio synth, style reports |
| `stories/` | Story scripts, character bible, custom cast registry |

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
