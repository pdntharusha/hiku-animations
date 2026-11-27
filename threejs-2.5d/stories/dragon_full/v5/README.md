# Dragon Jar: FULL VIDEO v5 (81 s)

## User feedback on v4 → fixes
1. **Courtiers sit on chairs, and the king sits properly on the throne, with real physics.**
   - Real 3D chairs (legs, cushioned seat, backrest, gold crest), turned toward the aisle.
   - The hip lands exactly on the seat top (`sitDrop` is computed from the card height). The gate checks it: within 3 cm, for all 9 seated characters.
   - Seated characters no longer hop off their seats.
2. **The king shown with glory.**
   - Tall red and gold throne: dragon emblem, gold posts and finials, armrests, cushion.
   - A painted gold mountain screen behind him.
   - 2 attendants holding ceremonial round fans.
   - A warm spotlight on him.
3. **The laugh scene is 4 shots:** the king from a low angle → a track along the seated row → a wide reveal over the jar of the whole court laughing → Zhang alone and sad.
4. **The collision rule is now fully enforced.**
   - Billboard footprints use the circle a card sweeps when it turns.
   - Seated cards have their yaw clamped so they never swing through a chair.
   - 0 collisions across all 2430 frames.

## Process
- Stills were checked before the full render, as the user asked. They caught a silently failed patch (the 4 shots were missing) and 2 over-tight framings.
- Learnings recorded in `../LEARNINGS.md` and memory L165–L169.
