# Dragon Jar: learnings log (appended every version, rule L158)

## v1 (first full 81 s cut)
- Big camera jumps glided through the jar. **Kit:** jumps longer than 3.5 m hard-cut.
- Falling tiles kept their ink outline on the roof. **Fix:** ink hull as a child of the tile; tiles fall in world space and land flat.
- Houses rocking on the quake sank into the ground. **Fix:** a house rocks on a bottom corner that stays on the ground.
- Cloning jar materials also cloned the ink hull's BackSide, so the hull painted the jar black. **Fix:** ink hulls are never made DoubleSide.
- The vidIQ voice can only be downloaded from the PC (Blender Python). The device must be signed in before files can be staged.

## v2
- With no depth of field it looked cheap. **Kit:** DOF with automatic focus per shot, plus a warm rim light.
- The same frontal emperor MCU appeared 5 times. **Rule:** every recurring character gets at least 3 different angles.
- The wine cups were closed cylinders, so the wine was hidden. **Check:** containers whose contents matter must be open.
- Single-pass loudnorm undershot (-15.6 LUFS). **Fix:** two-pass loudnorm in `mix.sh`.

## v3 (user review)
- Outline too thick, dot eyes, flat brows, ink-dot hands. **Kit puppet v3:** sclera eyes, tapered brows, 8 mouth shapes, outline ×1.2.
- 3 voice/picture mismatches (L6 shot order, "smirked", "broken"). **Rule L163:** audit voice against picture line by line.

## v4 (user review)
- Characters' lips moved while the narrator spoke. **L159:** no lip flap in narrated stories.
- Hands looked like fingers without a palm. **L160:** wrist + palm + 3 fingers + thumb.
- "The court laughed" showed only the emperor. **L161:** show the group. Added 8 courtiers in front of the dais and a 34-frame pull-back from the emperor CU to the court. The crowd was first placed at the sides, which fall outside a 9:16 frame, so it moved into depth.
- The jar bottom flickered and looked transparent in the cutaway (shadow acne on the inner wall, plus an open lathe base). **L162:** interiors get no shadows and a closed floor.
- **Court layout (user, 0:48):** a royal court must read as a court. The king sits on the throne at the far end of a long hall, and the courtiers kneel in rows on both sides of a centre aisle. The first hall was too small and the dais sat off to the side.
  - **Fix:** the hall is longer (back wall moved from z -8 to -13.2) and the dais and throne are centred at the back.
  - **New puppet poses:** `sit` (robe to the knee, feet below) and `kneel` (legs folded under a pooled robe).
  - The messenger now runs down the aisle along a waypoint path and bows before the throne.
- A throne backrest left at the old position floated in the hall. The NEAR-LENS gate caught it. **Rule:** when a set is moved, move every piece by its owner group, never line by line.

## v5 (user review of v4)
- **Courtiers sit on chairs, not the floor. The king sits properly on the throne (real physics).**
  - Real 3D chairs: legs, cushioned seat, backrest, gold crest. The card stands at the front edge of the seat, so the chair sits behind the body and the feet stay on the floor.
  - `sitDrop` is computed from the card height so the hip lands exactly on the seat top.
  - **The gate checks seated physics:** the hip must be within 3 cm of the seat top, neither in it nor floating, for all 9 seated characters.
- **The user still saw collisions** (the L149 rule was not fully enforced).
  - **Kit fix:** a billboard sweeps a circle as it turns to the camera, so its footprint is now ±w in x and z, not a thin slab.
  - Seated cards have their yaw clamped around the chair's facing (±0.9 rad), so they never swing through the chair.
- **The king should look glorious.**
  - Tall red and gold throne: dragon emblem, gold posts, finials, armrests with knobs, red cushion.
  - A painted gold mountain screen behind him.
  - Two attendants holding round ceremonial fans on poles.
  - A warm spotlight on the throne.
- **The laugh scene is now 4 shots:** the king from a low angle → a track along the seated row → a wide reveal over the jar of the whole court → Zhang alone.
- **Silent patch failure:** a two-line replace failed on whitespace and the shots never changed; the stills check caught it. **Rule:** after every patch, grep that the new lines are in the file. Never trust "ok".
- **The user's process rule:** don't ask, decide; check stills before every full render.

## v6 (user review of v5)
- **Hands with fingers look ugly. Use a ball, a bit bigger.** Hands are now round ball hands (radius 25 px), sphere-shaded with a specular dot. This supersedes the fingered hand from v4: the user's taste wins over "anatomy".
- **Some characters look 2D, but every character must look 3D.** Diagnosis:
  - Clamped seated cards were seen foreshortened (squashed), which reads as flat paper.
  - Card shadows fell on the floor as thin slivers, which also reads as flat paper.
  - The bodies had little form shading.

  Fixes:
  - Cards always face the camera fully. The chair turns with the sitter, so it always stays behind the body and is never seen through it.
  - Soft round contact shadows under the feet replace the card cast shadows.
  - Puppet volume: a deeper form shadow, warm bounce light and specular on the head; torso shading drawn source-atop (far side dark, near side rim).
- **Rule:** a 2.5D card must never be seen at an angle. If something must stay oriented (a chair), it turns with the card, not the other way round.

## v7 (my own review of v6: decided, not asked)
- **Cutaway:** 11 s and 4 green shots in a row. I added a shot for the line "faraway waves rolled through the ground": rings travel across the floor into the jar, seen from a low wide angle. **Rule:** every abstract narration line ("waves", "the shaking") gets its own visual metaphor shot.
- **Messenger:** now leaves a dust trail as he runs ("covered in dust" is shown, not just said).
- **Village:** richer set (2 swaying trees, a well, swinging house lanterns, 6 fleeing villagers, 3 growing cracks). The gate caught both new trees standing inside houses; they were moved.
- **Guards "nobody felt a thing" shot:** a seated courtier's head blocked the frame, so the camera moved into the aisle. **Rule:** after adding cast to a set, re-check every shot's foreground.

## v8 (my own review of v7)
- **Lever shot:** the top-down view read as a "sunburst". It is now shot through the cut with the hero lever pointing at the lens. The first try put the camera within 0.45 m of the jar; the NEAR-LENS gate caught it.
- **Map shot:** the dragon neck in the foreground was too big. It is reduced but kept, because without it the shot loses its meaning ("where the dragon pointed"). **Rule:** a framing fix must not delete what the line is about.
- **Chickens sight gag:** the first two paths collided with a house, the well, each other and a villager (the gate caught all of them). **Rule:** give background animals their own clear lanes, away from the cast's paths.
- **Motion blur across hard cuts double-exposed two shots** (seen at the cut from the village to the map). This was in every version since v8 of the test drives.
  - **Kit fix:** a camera jump over 1 m or 20° between half-frames counts as a cut, and cut frames are not blurred.
  - Only the 52 cut frames were re-rendered, not the whole video. **Rule:** fix a frame-local bug by re-rendering only the affected frames.
- **The chickens are inside the gate-safe lane but out of every camera's view.** A sight gag the camera never sees is wasted. **Rule:** check a gag is actually inside a frame, then frame it or drop it.
