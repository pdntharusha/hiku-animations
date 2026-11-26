# Mizo Animations (private)

Daily automated cartoon shorts: **story → script → ElevenLabs voice → Mizo 2D cast cards → Blender 3D toon world → render → captions + mix → YouTube draft (7:30 PM Asia/Colombo)**. Every video is scored, and the memory files make the next one better ("seen twice = RULE").

## Folders
| Folder | What |
|---|---|
| `autopilot/` | Plan, reference grammar (measured numbers), genre playbook, asset library docs, crew checklists, learning memory (LESSONS, RUNLOG, SCORES, postmortems) |
| `blender-kit/` | Blender 5.3 Python kit: `mizokit` (toon shading, ink, presets, cards), `render_shots` (plan.json renderer), `camkit` / `plancheck` (pre-render gates), `assetkit` (place/scatter CC0 library models), library downloader + catalog, audio, captions, QA |
| `mizo-cast-tool-v2/` | Canvas2D TypeScript cast tool v2.0.0 (reference-matched faces, 58 expressions): story briefs → 20-pose character cards |
| `mizo-cast-tool/` | Cast tool v1, Figma loader plugins (v1 and v2.1), snowman story brief |
| `ref-tools/` | Reference measurement scripts (camera speed, cuts, edge density, colour) |
| `animated-shorts/` | three.js + Remotion bridge templates, audio synth, style reports |
| `stories/` | Story scripts, character bible, custom cast registry |

## On the PC
Everything runs from `D:\MizoStudio` (kit in `D:\MizoStudio\kit`). Render with
`E:\Blender\blender.exe -b --factory-startup --gpu-backend opengl -P script.py` (see `autopilot/memory/LESSONS.md`).
The 3D asset library (91 CC0 packs, 6,703 models) is not in git; rebuild it with `blender-kit/dl_library.py`, `dl_library_wave2.py` and `lib_catalog.py`.

## Rules
- Never commit keys. The ElevenLabs key is only in the Windows env var `ELEVENLABS_API_KEY`.
- Private reference videos and frames are never committed or published; only measured numbers are kept.
- Third-party assets: CC0, CC-BY or MIT only.
