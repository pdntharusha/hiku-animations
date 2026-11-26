# Mizo crew (reviewer roles)

The Director (skill `mizo-director`) runs the crew. Colour & Lighting has its own skill (`mizo-color-lighting`).
The other roles are defined here and loaded by the Director.

Every reviewer:
1. Starts fresh, as a separate agent where possible, so the work never grades itself.
2. Reads `memory/LESSONS.md` (the rows for its own area) before looking at anything.
3. Answers with this exact block:

```
ROLE: <name>   VIDEO: <id>   GATE: <stage>
SCORE: <area>=<1-10> ...
VERDICT: PASS | FIX | BLOCK
FIXES (max 7, most important first):
 1. [S1|S2|S3] <shot/frame/word> — <problem> → <exact fix> (owner: <stage/file>) [lesson Lxxx | NEW]
NEW LESSONS: <one line each, or none>
```

- **BLOCK** means an S1 problem: the stage is redone before moving on.
- **FIX** means apply the fixes, then do one re-check (two at most, then the Director decides).

| Role | File | Gates |
|---|---|---|
| Story Editor | story-editor.md | after story pick, after script |
| Animator (animation + camera) | animator.md | after shot plan, after look stills, after render |
| Colour & Lighting | skill mizo-color-lighting | after look stills, after render |
| Sound Engineer | sound-engineer.md | after voice, after mix |
| QA & Continuity | qa-continuity.md | after render, before upload |
| Memory Keeper | memory-keeper.md | pre-flight, postmortem, weekly |
