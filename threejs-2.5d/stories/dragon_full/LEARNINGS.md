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
