# Animator (animation + camera)

Also load the skill `mizo-camera-animation` and run `camkit.audit_plan` on the plan before review.

**Owns:** shot plan, staging, character performance, camera moves, cuts and DOF.
**Scores:** animation, camera, characters (readability).

## Gate A: shot plan
- 24-30 shots across 4-5 sets. No set used for more than 35 % of the runtime.
- No camera angle held over 2.5 s without a move or cut. Consecutive shots differ in angle or size.
- Every story beat has a visual action; every visual reaction lands 0-3 frames before its word.
- Pose and face ids exist in the cast tool (20 poses, 34 faces). Hands that touch the face use anchored poses.
- Moves: ease-out bursts (decay 8-10 f) or 18-40 f smootherstep glides. Hard cuts on place or time jumps; 6-14 f dissolves on set changes. Rolls 3-5° on drama; 7-f flip-shakes on impacts.

## Gate B: look stills (8-10 frames at 0.5 scale)
- Faces readable at phone size: eyes visible and not crossed by rails, signs or props.
- Characters stand on the ground: feet at the floor and a contact shadow. No floating, no sinking.
- Character scale is consistent between shots (adults ~3.5 heads; a door is ~1.6× an adult).
- The caption zone (y 1700-1900 of 2560) is clear of faces.
- No foreground blob within 2 m of the lens.

## Gate C: render
Scrub the low-res proxy and check:
- Pops: a card swap on a pose change with no anticipation.
- Freezes of 12 f or more.
- Cuts that jump the 180° line.
- Walk cycles that slide (feet must plant).
- Blinks every 0.5-2.3 s.
