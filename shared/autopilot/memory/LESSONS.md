# Mizo Studio: Lessons (the learning memory)

Read this file before every run. Every crew review and every postmortem writes to it.

## How the file works
Each lesson has:
- an ID
- an area: story, script, voice, cast, anim, camera, color, light, ink, world, assets, sound, captions, render, tools or upload
- the symptom
- the root cause
- the fix
- a status
- a count of how many videos hit it
- the video IDs that hit it

Status lifecycle:
- `OPEN`: seen once and not prevented yet.
- `RULE`: seen twice or more, or severe. It becomes a hard check in the matching crew checklist and the pre-flight list.
- `FIXED-IN-KIT`: the kit code now prevents it automatically. Note the file and function.
- `REOPENED`: a fixed lesson came back. Raise its severity and add a test so it can't slip again.

Severity:
- S1: blocks delivery
- S2: visible to viewers
- S3: polish

Promotion and retirement (user rule, 2026-11-25: "if something goes wrong twice, make it a rule and never break it"):
- **Any problem seen a second time, in the same video or in a different one, becomes a `RULE` immediately.** Where it can be checked by code, it also gets a check in `kit/plancheck.py`, `kit/camkit.py` or `short_qa.py`. A rule with a check is not optional: a failing check stops the build.
- A `RULE` that held for 3 clean videos in a row and has a code guard becomes `FIXED-IN-KIT`.
- A `RULE` that held 5 clean videos is proposed into the skill text at the weekly review.

---

## RULES (hard checks; every run must pass these)

| ID | Area | Sev | Rule (what to always do) | Why (what went wrong) | Count | Status |
|---|---|---|---|---|---|---|
| L001 | tools | S1 | Never render inside a Blender MCP call. Launch `blender.exe -b --factory-startup --gpu-backend opengl -P script.py` detached (`Popen`, creationflags 0x8) and poll a status JSON. | The render inside the MCP call dropped the socket ("forcibly closed"). | 1 | RULE |
| L002 | tools | S2 | Never return images as base64 in MCP results. Save a small JPG on the PC and `device_stage_files` it. | Base64 wasted tokens and context. | 1 | RULE |
| L003 | render | S1 | Render EEVEE with **`--gpu-backend opengl`** on the GTX 1060. After the first frame, gate on mean luma > 0.15 and alpha ≈ 1, else stop. | Vulkan background renders went black or dark as the resolution rose: 360 px fine, 720 at .24, 1080 at .13, 1440 at .07, plus "Shadow buffer full" spam. OpenGL at 1440×2560 gave .63 (correct). | 1 | RULE |
| L004 | color | S2 | Toon scenes use view transform **Standard** (look None, exposure 0), never AgX or Filmic. | AgX washed the toon emission colours grey-pastel: walls lost their colour and the sky went grey-blue (`fix_gl.png`). | 1 | RULE |
| L005 | render | S1 | Set the output size explicitly (1440×2560 at 100 %), or scale by exactly 4/3 = 1.3333333333333333. | A short 1.3333 scale gives 1439 px and odd-size encode errors. | 1 | RULE |
| L006 | render | S1 | Save `state.json` after every stage and render frames to numbered PNGs, so a crash resumes from the last frame. | Render crashes lost whole passes. | 1 | RULE |
| L007 | tools | S1 | All caches, temp files and renders go to D: or E:, never C: (14 GB free). | Remotion bundles filled the system drive (ENOSPC) in the bridge project. | 1 | RULE |
| L008 | world | S2 | Coplanar surfaces (roads, rugs, decals, snow on ground) are offset 1-2 cm in z. | They z-fought and flickered. | 1 | RULE |
| L009 | light | S2 | Golden/sunset presets are checked on white materials (snow, paper, shirts, teeth). White must stay warm-cream in light and blue-grey in shade, never purple. | The golden preset turned the snow purple in the Snowman story. | 1 | RULE |
| L010 | cast | S2 | Reuse a stock character only if the score is ≥ 0.75 **and** the brief's specificity is < 2. Otherwise generate. | A specific brief ("Farmer Bram ...") was wrongly matched to a stock farmer. | 1 | FIXED-IN-KIT (brief.ts specificity) |
| L011 | cast | S2 | Colour words can be compounds (mustard-yellow, sky blue). Parse up to 3 following words. | Wrong colours were parsed. | 1 | FIXED-IN-KIT (brief.ts colorMentions) |
| L012 | cast | S2 | A pattern or stripe word that belongs to an accessory (scarf, hat, socks) never paints the body. Patterns draw under aprons and overalls. | Lila's scarf stripes landed on her coat; an apron was covered by stripes. | 1 | FIXED-IN-KIT (brief.ts) |
| L013 | cast | S2 | Detect "teen" and "old" before "kid". | A teen was drawn as a small kid. | 1 | FIXED-IN-KIT |
| L014 | cast | S2 | Arm poses that touch the face (mouth, chin, head, salute) are anchored to the head position. | Hands missed the face on tall or short characters. | 1 | FIXED-IN-KIT (variants.ts) |
| L015 | cast | S2 | Headwear never covers the eyes; straps and visors stop above the brow line. | A gladiator helmet hid the eyes; gat straps crossed the face. | 1 | FIXED-IN-KIT |
| L016 | camera | S2 | Every hold creeps 0.15-0.35 %/frame. No static span of 12 f or more. | Flat holds read as freezes in QA. | 1 | RULE |
| L017 | camera | S2 | Before a camera moves, re-check props within 2 m of its new position; a near prop must be recognisable or removed. | Props near the lens became huge cut-off blobs ("green ball" bushes, floating hats). | 1 | RULE |
| L018 | cast | S2 | Rails, sills and fences cross characters at leg height, never through torsos or faces (lens ~2.5 m up). | Balcony rails cut through bodies. | 1 | RULE |
| L019 | light | S2 | No offset outer-copy rim light on characters (characters are flat). | Offset rims turned hats into picture frames. | 1 | RULE |
| L020 | world | S2 | Signs and diegetic text use an unlit material and are never mirrored. Flags must be period-correct and must not read as another nation's. | Side-lit signs went grey and unreadable; a red/yellow flag read as Vietnam's. | 1 | RULE |
| L021 | story | S2 | Any prop that could read as something dark (a single rope means a hanging) is drawn unambiguously (two ropes to a plank). | The verifier read a swing as a hanging. | 1 | RULE |
| L022 | tools | S3 | Figma Starter allows 3 pages. Use Sections inside 2 pages. Load images with the Mizo Cast Image Loader plugin, not uploads. | createPage failed; container→Figma uploads got a 403. | 1 | RULE |
| L023 | tools | S3 | Windows file dialogs: never type a path. Navigate by clicks. Downloads lives at `D:\Downloads`. Explorer is click-only. | Typed paths failed or were blocked. | 1 | RULE |
| L024 | upload | S1 | YouTube publishing needs the user's explicit OK in chat for each video. Drafts and schedules are fine. Never use the DEVIL PUBG channel. | User rule. | - | RULE |
| L105 | light | S1 | Far scenery (mountains, backdrops) gets `visible_shadow = False`. The colour reviewer checks that the lit share of open snow/ground is > 50 % in day shots. | Giant far mountains shadowed the whole village: every surface fell into the toon shade step and the snow went lavender (look passes 1-3 of V001). | 1 | FIXED-IN-KIT (snowman_set mountains) |
| L106 | tools | S1 | After `device_commit_files`, verify the md5 on the PC before launching Blender. Wait ~5 s after writing to outputs before committing. | The commit returned "written", but the PC kept the old file, so a whole look pass rendered stale code. | 1 | RULE |
| L107 | light | S2 | Toon step: ambient 0.04, ramp threshold 0.12, sun energy 1. Low sun (el 9-12°) still lights the ground. | With threshold 0.40, the ground (cos = sin(el)) fell into shade at any el < 24°. | 1 | FIXED-IN-KIT (mizokit) |
| L108 | render | S1 | Ink uses the GPU inverted hull (`hull_ink`), not Freestyle. Measured at 2K on the GTX 1060 with OpenGL: ~1.9 s/frame steady state; the first frame and each light-preset change recompile shaders (~40 s). Plan ≈ 2 s × frames + 40 s × shots. | Early tests read 21-22 s/frame because the samples mixed the compile frame and preset switches; the true steady cost was found by timing consecutive frames (`state_s`/`render_s` in status.json). | 1 | FIXED-IN-KIT (render_shots) |
| L109 | cast | S2 | When a character gives away or gains an item mid-story, build a second card set without or with it (e.g. 105_lila-noscarf) and switch sets on the story beat. | Lila's cards all had the scarf, but she gives it to the snowman in beat 1. | 1 | RULE |
| L110 | anim | S2 | A prop drawn on a card (torch, kettle) can't change state. For prop actions (a flame going out, a pour), cut to a 3D insert shot of the prop, then back to a card pose without it. | Bram's drawn torch flame could not go out. | 1 | RULE |
| L111 | light | S2 | Low sun under 15° gives shadow acne and a fully shaded ground. Golden preset: el 20°, side light (az -70). | The golden test frames had blotchy snowman shading and lavender ground. | 1 | FIXED-IN-KIT (mizokit PRESETS) |
| L112 | voice | S2 | No speech-to-text model is reachable from the container (Hugging Face is blocked). Word timings come from `kit/align.py` (pauses + script, ±80 ms). Prefer the ElevenLabs with-timestamps endpoint when the key is set. | Whisper/HF downloads were refused by the proxy. | 1 | RULE |
| L113 | tools | S2 | The Blender process can't delete files in the connected folder (Access denied). Re-renders go to a new folder (`MIZO_FRAMES=<name>`), never over old frames. | Deleting old preview frames failed. | 1 | RULE |
| L114 | camera | S1 | Portrait frames use sensor fit AUTO, so the 36 mm sensor spans the **height**. Horizontal FOV = 2·atan(10.1/lens): 28 mm ≈ 40°, 22 mm ≈ 49°. Check every character's angle from the camera axis (< ±0.4 × hFOV) before rendering. | In s11 all three characters stood just outside the frame. | 1 | RULE |
| L115 | render | S1 | Before a long render, list the running blender.exe processes. If another render shares the GPU, tell the user the new ETA. Never kill the user's jobs. Nightly runs start when the PC is idle. | The user's own Herobrine render started mid-run and cut our speed from 2.2 to ~9.5 s/frame. | 1 | RULE |
| L116 | upload | S2 | A ~60 MB final can't be sent to Drive by file reference (refused). Keep it in the chat and in `D:\MizoStudio\days\<date>`; Drive uploads of big videos go from the PC. | The V001 Drive upload failed twice. | 1 | OPEN |
| L117 | anim | S1 | Narration claims must be shown. If the line says she picks something up, the shot shows the pick-up. | In V001 s22 the keepsakes stayed on the ground while the caption said "safe in her pocket". | 1 | OPEN |
| L118 | light | S1 | Golden preset: keep snow near white with lavender shade. Warmth goes in the sky, the lit tint (≤ 0.25 saturation) and the rim. Avoid self-shadow acne on round props (twig arms and scarf cast blobs). | In V001 s19-s21 the snow went peach and the snowman split into orange and lavender halves. | 1 | OPEN |
| L119 | camera | S1 | Run `camkit.audit_plan` before every render. A head out of frame is a hard stop. | The V001 audit, run afterwards, flagged exactly the shots the crew criticised (s11, s15, s17, s19). | 1 | FIXED-IN-KIT (render_shots) |
| L120 | story | S2 | The hook shot is at most 2 s and opens on the most striking image (character + object), not a tiny wide. | V001 s01 was a 4.8 s wide with 3 % tall characters (crew hook score 4). | 1 | OPEN |
| L121 | camera | S1 | Camera speed follows the reference grammar: moving 85-95 % of frames, median 8-14 px/f at 1080, glides 40-65 px/f between setups, never above 120. Default every setup to a push-in of 0.3-0.5 %/f with a slight drift/arc. Checked by plancheck C3/C4. | V001 measured 3.5 px/f median (refs 10.8) and 22 hard cuts; the crew and plancheck both flagged it (seen twice). | 2 | RULE |
| L122 | camera | S1 | Link setups in the same place with a camera glide of 12-24 f (`glide_in`); hard-cut only for a place or time jump. At most 1 hard cut per 10 s. | Refs: 282 transitions, median 15 f glides. V001 had 3.6 hard cuts/10 s. | 2 | RULE |
| L123 | camera | S1 | The speaker fills 45-75 % of the frame height. Wides (< 15 %) last ≤ 1.5 s and are at most 1 in 4 setups. A big face appears by frame 15. Checked by plancheck C1/C6/C8. | V001 characters were 4-38 %; out-of-frame and tiny characters were seen in the preview, the crew review and the audit (3x). | 3 | RULE |
| L124 | cast | S1 | Character cards are lit by the scene (`set_card_light`): preset tint, blue shade when the sun is blocked, soft top-light gradient. Never pasted-flat emission. | Refs show faces taking the room light (pink cell, lanterns); V001 cards looked pasted on. | 1 | FIXED-IN-KIT |
| L125 | world | S1 | Look gates on stills: edge density ≥ 0.06, mean luma 0.40-0.50, saturation ≥ 0.40, shade hue 200-250°. Dress every set (props, textures, crowds, foreground with DOF, haze). | V001: edge 0.031, luma 0.70, saturation 0.26, shade hue 24°. Refs: 0.068 / 0.43 / 0.46 / blue. | 1 | RULE |
| L106b | tools | S1 | (seen twice) After every `device_commit_files`, verify the md5 on the PC before running. | A stale file was found once in the look passes and the hash check was needed again later. | 2 | RULE |
| L126 | tools | S2 | The Figma MCP has a Starter-plan call limit. For bulk Figma work use our dev plugin "Mizo Loader v2" (`D:\MizoStudio\figma-plugin-v2`): it fills `img:` boxes and places `board__*.jpg` files on the page "02 · Reference grammar". In file dialogs, select files by click + shift-click (Ctrl+A is blocked; long name lists overflow). | use_figma hit the limit on 2026-11-25. | 1 | RULE |
| L127 | assets | S1 | Third-party 3D/animation assets: only CC0, CC-BY or MIT. Reject NC and ND (the channel is monetised). Read the LICENSE before downloading and record it in `assets/animated/ANIMATED_ASSETS.md`. | GDQuest characters turned out to be CC-BY-NC-SA; Bandai/LAFAN mocap is NC. | 1 | RULE |
| L106c | tools | S1 | (3rd time) A stale file after commit happened again with the plugin ui.html. The md5 verify step is mandatory and caught it. | 2026-11-25, Figma plugin update. | 3 | RULE |
| L128 | assets | S1 | Every library model goes through `assetkit.place`/`scatter`, so its materials become MizoToon (colour or texture atlas kept). Never render a Principled material next to toon sets. | Library packs ship PBR materials that look plastic beside the toon world. | 1 | FIXED-IN-KIT (assetkit.toonify) |
| L129 | ink | S2 | Library props get hull ink with world-space thickness: `t = 0.023·(d/6)^0.6·0.8 m ÷ object world scale`. | Tile kits scaled ×8 had ink shells 8× too thick. | 1 | FIXED-IN-KIT (assetkit.place) |
| L130 | assets | S1 | Real-world scale: tile kits use `PACK_SCALE` (Kenney city ×8), others use `SIZES` by name token (car 1.45 m, tree 7 m, house 7.5 m). Name matching is by whole token, never substring ("street" is not "tree"). | Kenney tiles are 1 unit; substring matching sized a street sign as a 7 m tree. | 1 | FIXED-IN-KIT (assetkit) |
| L131 | render | S2 | Repeated props are instances that share mesh data (`assetkit.place` copies objects, not meshes); masters live in a hidden `_asset_masters` collection. | Memory and scene-build time on the GTX 1060 for 100+ trees. | 1 | FIXED-IN-KIT |
| L132 | world | S1 | Each short picks one row of `GENRE_PLAYBOOK.md`; sets meet its dressing minimums (≥12 midground props, foreground in ~1/3 of shots, far scatter without shadows, one unlabeled sight gag). No genre two days running. | One-video thinking left V001 with a bare world (edge density 0.031). | 1 | RULE |
| L133 | ink | S2 | Weld split vertices (remove doubles 1e-4) on imported kit meshes before the inverted hull, then keep flat shading. | The first street test drew dashed, broken outlines on lamps and buildings. | 1 | FIXED-IN-KIT (assetkit._master) |
| L134 | tools | S2 | Status/progress JSON on the PC is written in place with `with open(...)`; never `os.replace` a temp file in D:\MizoStudio (Access denied, same cause as L113). Nested zips are extracted in memory. | The first library download run died on the status-file rename. | 1 | RULE |
| L135 | tools | S2 | Git commits to pdntharusha/mizo-animations are authored as **Nimesh Tharusha <158186755+pdntharusha@users.noreply.github.com>**, with no Claude author and no Co-Authored-By / Claude-Session lines. | User rule, 2026-11-26: "commit as me". | - | RULE |
| L136 | cast | S1 | v2 cast cards draw an adult only ~1.39 m tall (top of hair at ~740/1000 px from the sole). Scale every card x1.3 (`char["scale"]`) and frame with subject height 1.8 m. | V002 test stills: faces sat at the bottom of every close-up and a 1.35 m car was taller than the people. | 1 | FIXED-IN-KIT (plan_bump default scale) |
| L137 | camera | S1 | Auto-drift for camera speed is an ARC: the camera slides, the target moves only 0.22x as far, capped at 0.45x the camera distance. Never truck the target with the camera on a close-up. | V002 stills b/c: trucking the target pushed Compton half out of every close-up. | 2 | RULE (plan_bump drift loop) |
| L138 | tools | S2 | The commit/stage bridge can rewrite media containers (PNG, WAV): md5 differs while pixels/samples are identical. For media, verify content (pixel or sample diff); md5 stays the check for code and JSON. | V002 pages and mix.wav failed md5 three times with identical content. | 3 | RULE |
| L139 | world | S1 | A story prop must contrast with what it sits on (value/hue): the speed hump is yellow, not asphalt grey. Check every hero prop is readable in a 240 px thumbnail. | V002 first hump was grey on grey road and invisible in every still. | 1 | RULE |
| L140 | world | S2 | Keep street furniture (lamps, poles, trees) out of the lens-to-subject line of hero shots; place lamps off the hero x positions (x = 9 + 18k on Hoyt Drive). | A lamp post stood in front of the hump in s14 and s17. | 2 | RULE |
| L141 | anim | S2 | Car pitch is clamped to +-14 deg; slow-motion jumps (small vx) otherwise rotate the car nose-up toward the lens. Riders use `ride` + `seat` so cards follow the car. | V002 s14/s24 showed a giant wheel instead of the car. | 1 | FIXED-IN-KIT (bump_set.car_pose) |
| L142 | assets | S2 | Library leaf/foliage materials toon to flat green (#5d9e3f); leaf textures read as noisy dark clumps. Decide the leaf colour before creating the toon material (same-name toon is reused). | Trees looked like black scribbles, then white blobs (V002). | 2 | FIXED-IN-KIT (assetkit.toonify) |
| L143 | voice | S2 | No ElevenLabs key on the PC: use vidIQ voiceover with `scriptLines` (one line per sentence). Its per-line start times make the word alignment exact: align each line segment separately. vidIQ audio downloads only from the PC (container egress blocks assets.vidiq.com). | V002: whole-file alignment drifted by 0.5 s at line 2; per-line alignment fixed it. | 1 | RULE |
| L144 | anim | S1 | NO COLLISIONS: a character's limbs, body or feet must never pass into the set (walls, desk, car, ground). Cards keep clear of props by their own width; check every char against nearby props before render. | User, V002 review: arms and legs went inside the environment. | 1 | RULE |
| L145 | voice | S1 | House narrator = vidIQ voice "Liam - Energetic, Social Media Creator" (voiceId TX3LPaxmHKxFdv7VOQHJ). Use it for every video unless the user picks another. | User, V002 review: "the narrator is good, save him". | - | RULE |
| L146 | captions | S2 | No burned-in subtitles for now: the user adds them in DaVinci Resolve. Deliver a clean picture (and a captions file only if asked). | User, V002 review. | - | RULE |
| L147 | story | S1 | Attention FX on story beats: highlight/glow the key object (research paper shine, track flashing yellow 2-3 times, outline pulse) so the viewer always knows where to look. Hook first, then story. | User, V002 review: no eye pickup compared to the references. | 1 | RULE |
| L148 | world | S1 | V002 look verdict from the user: ~1/100 vs the 10 references (cheap boxy set, ugly car, no camera life, static characters, laggy in Blender on the GTX 1060). Direction change: 2.5D: every asset drawn in 2D but painted in 3D perspective, laid out on depth planes so the camera gets real parallax; light enough to preview smoothly and render fast. | User, 2026-11-26. | 1 | RULE (direction) |
| L149 | anim | S1 | **SUPER RULE: nothing collides with anything.** No object may pass into another object, the road, the ground or the camera: characters, vehicles, props or FX. Vehicles are contact-solved: each axle sits on the surface under it (`surfY`/`wheelRest`) and the body pitches between them. Attention FX on objects near contact change colour or glow only, never size, and finish before contact. Gate: `COLLIDE=1 python3 shoot.py` (`window.collide`: tyre rim vs surface, body underside, every solid pair, ground, camera) must report 0 before every render. Keep a negative test proving it catches the old bug. | User, 2026-11-27 01:08: a car tyre went through the speed hump in 2.5D v6 (also covers L144). | 2 | FIXED-IN-KIT (p25/v6 window.collide) |
| L150 | all | S1 | **DON'T OVERDO.** More is not better: camera moves, FX, detail and colour stay inside the reference range. compare.py v2 flags any metric beyond the refs' max as OVERDONE; fix it like a gap. | User, 2026-11-27 01:25: "don't overdo things, that's a rule". | - | RULE (compare.py v2) |
| L151 | story | S1 | Highlight FX sits exactly ON the narrated object's mesh (outline hull + additive glow of the same geometry), never a quad near it. Light semantic colours: green = good, red = bad/danger, yellow = attention, white = neutral. When several objects are shown, give each its own colour by meaning. | User, 2026-11-27: the hump highlight must be exactly on the object. | 2 | RULE |
| L152 | world | S1 | A 3D model must be complete from every side the camera can see: a car needs front (headlights, grille, bumper, plate) and back (tail lights, bumper, plate) faces as well as both sides. No small detail is skipped. | User, 2026-11-27: the 2.5D car had no front/rear design or lights. | 1 | RULE |
| L153 | tools | S1 | Read the private PC rules at the start of every night run: `D:\MizoStudio\private\pc_rules.enc` (AES-256, key file next to it, PC only; never copy to GitHub or the project). | User, 2026-11-27: his own PC rules, kept private. | - | RULE |
| L154 | cast | S1 | THEME DRIVES THE CAST: when the story's setting changes, the characters' costume, hairstyle, headwear, props, behaviour (bows, salutes, role reactions) and the sub-characters (guards, officials, crowd) all change to fit it. A king wears royal dress, never the last story's suit. kit puppet: `costume` suit/robe/dragon_robe/armor, `sleeve`, `hairStyle` topknot, `headwear` scholar/mian/helmet, `beard`, props scroll/halberd/tablet, `pose` bow. | User, 2026-11-27: the dragon-story test used modern suits in a Han palace. | 1 | RULE |
| L155 | world | S1 | Hero creatures and mechanisms are sculpted from profile extrusions, tubes and cones (brow, snout, teeth, horns, whiskers, spines) and sized to read in a mid shot. Boxy primitives do not read as a dragon. | User, 2026-11-27: the dragon heads were boxy and too small. | 1 | RULE |
| L156 | tools | S1 | three.js: compute world positions with `updateWorldMatrix(true, false)` (parents too) before placing dependent objects. Round objects need exact or contact tests in the collision gate (`contacts`); boxes give false alarms. Every new story re-runs the gate: a new story revealed 5 real collisions the street story never had. | v12-v15 dragon test: the toads were placed inside the jar (stale parent matrix); jar-vs-toad box false alarms. | 2 | FIXED-IN-KIT (kit.makeCollide contacts) |
| L157 | color | S1 | Palette rule from the refs: base warm orange/yellow + blue complement; red only as an accent (columns, rug). A red-dominant set scores palette ~0.24. Grade/exposure is per story (`POST.expo/lift/con`); street settings don't transfer indoors. | v12 dragon: red palace scored 80.7 vs 91.6 street. | 1 | RULE |
| L025 | voice | S1 | Never print, log or store the ElevenLabs key. Read `ELEVENLABS_API_KEY` from the environment inside the PC process only. | User rule. | - | RULE |

## OPEN (seen once; watch for them)

| ID | Area | Sev | Symptom | Suspected cause | Next step | Count |
|---|---|---|---|---|---|---|
| L101 (→ L108) | render | S3 | Freestyle costs ~9 s/frame vs ~2.6 s without it at 1440×2560 (Vulkan numbers). | Freestyle runs on the CPU. | Re-time with OpenGL. If still slow, try a compositor outline (depth+normal Sobel) or line-art GP modifier; pick by quality/time. | 1 |
| L102 | render | S3 | The first OpenGL render takes ~45 s of shader compile. | Shader cache is cold. | Render a 64 px warm-up frame first; the cache persists. | 1 |
| L103 (see L107) | light | S2 | The ShaderToRGB toon ramp at 0.3 left every face lit, so the 2-step shading is not visible. | Ramp threshold too low for this sun angle. | The colour/lighting crew tunes the threshold per preset (start 0.45) and checks that ~30-40 % of building faces are in shade. | 1 |
| L104 | cast | S2 | Cast cards still carry soft shading; the rule says flat. | The toon.ts soft k is > 0. | Add a flat mode (k=0) in cast-tool. | 1 |

## Score history
See `SCORES.csv`: one row per video, areas 1-10, written by the Director at the postmortem.

