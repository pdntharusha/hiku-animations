# Mizo Shorts Autopilot: build plan (started 2026-11-24)

Goal: a new story every day, fully produced (story → script → ElevenLabs voice → Mizo cast → Blender 3D world → render → captions and mix). It becomes a YouTube draft that posts at 7:30 PM (Asia/Colombo) after the user replies OK.

## User decisions (2026-11-24)
- **Channel:** a NEW channel, which the user connects in vidIQ. Do not use DEVIL PUBG.
- **Render:** Blender on the user's PC (GTX 1060 6 GB, Blender 5.3 at E:\Blender\blender.exe).
- **Voice:** ElevenLabs on the user's account. The key goes in the Windows environment variable ELEVENLABS_API_KEY.
- **Timing:** build the previous night; ready by morning; posts at 7:30 PM after the user's OK.

## Measured on the PC (2026-11-24)
- An EEVEE test town at 1440x2560 took 9.1 s/frame with Freestyle ink and 2.6 s/frame without it (first frame, shaders compiling).
- A 60 s video is about 1.5-4.5 h of render, which fits overnight.
- Never render inside the Blender MCP call: the socket drops. Launch `blender -b --factory-startup -P script.py` detached and poll a status file.
- PC tools: node D:\node.exe, ffmpeg, git. Free space: D: 257 GB, E: 249 GB, C: only 14 GB, so keep everything on D:\MizoStudio.

## Phase 0 (user)
1. In the Claude desktop app: open this chat → + → Add folder → D:\MizoStudio. This is required so files can move between the PC and the cloud.
2. Add ELEVENLABS_API_KEY as a Windows user environment variable, then restart Blender. Send the voice name or voice id to use.
3. Create the new YouTube channel and connect it in vidIQ with publish rights.
4. At night: the PC must not sleep, the Claude desktop app must be open, and Blender must be open with the MCP add-on server running.

## Phase 1 (Claude): the Blender production kit, on D:\MizoStudio\kit
- `toon.py`: two-step toon materials, palette and recolouring, ink (Freestyle, or a compositor outline as the fast path)
- `world.py`: set builders (town, interior, landscape, cutaway), sky, fog, sun per light preset
- `cards.py`: Mizo cast cards as camera-facing planes with alpha shadows; pose swaps per frame
- `camera.py`: keyed moves from PLAN.md (ease-out bursts, glides, push-ins, rolls, shakes)
- `assets.py`: studio library, Poly Haven fetcher, procedural builders, Meshy fallback
- `render.py`: background renders, resume, stills contact sheet
- `voice.py`: ElevenLabs with timestamps, producing words.json
- `finish.py`: stems, mix, ASS captions, encode, QA
- The cast tool runs on the PC with node, so the character PNGs are drawn locally.
- First full test: the Snowman story re-made in Blender, then compared with the three.js version.

## Phase 2: automation
- A computer-bound scheduled task, nightly at 01:07 Asia/Colombo, runs the mizo-shorts-autopilot skill end to end.
- The finished video is uploaded to Drive and vidIQ. A YouTube draft is set to 19:30. The user gets a push notification and replies OK.
- RUNLOG.md gets one line per day. A weekly stats review steers the story mix.

## Weakness fix list
1. Flat character mode (no soft shading) to match the flat-character rule.
2. Mouth flaps on stressed words.
3. 3/4 and side walk cards.
4. Blender kit (Phase 1).
5. A growing asset library.
6. Automatic look scoring against the measured reports.
