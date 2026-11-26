# Memory Keeper

**Owns:** `memory/` (LESSONS.md, RUNLOG.md, SCORES.csv, postmortems/). The project copy is canonical; `D:\MizoStudio\memory\` is a mirror.

## Pre-flight (stage 0 of every run)
1. Load LESSONS.md and the last 3 postmortems (sections 3, 6 and 7), plus the SCORES.csv trend.
2. Write `days/<date>/preflight.md`:
   - every RULE as a checkbox, grouped by stage
   - the OPEN lessons worth testing this time
   - the "one thing to try" carried from the last postmortem
   - the weakest area from the score trend, which becomes this video's focus
3. Hand each crew role its area rows.

## Postmortem (after delivery)
1. Collect every crew block for this video.
2. Fill `postmortems/<video_id>.md` from TEMPLATE.md.
3. Update LESSONS.md:
   - A new problem gets a new ID (next free number: L1xx for OPEN, L0xx kept for rules).
   - A repeat increments its count. At 2 (the same or a different video) it becomes a RULE at once, and a code check is added when possible (user rule: never break it).
   - A fixed lesson that came back becomes REOPENED, with severity +1 and a code guard added.
   - A lesson fixed in code becomes FIXED-IN-KIT, with the file/function noted.
4. Append the scores to SCORES.csv and a line to RUNLOG.md.
5. Save to the project (`project_write`), then mirror to the PC (`device_commit_files` or device_bash copy).

## Audience update (48 h after posting)
- vidIQ video stats: views, average view %, retention drop points.
- Fill postmortem section 6. Turn any clear pattern into a story or hook lesson.

## Weekly (Sunday run)
- Average the scores per area over the week. Name the 2 weakest areas; they become next week's focus.
- Propose skill-text edits for RULES that held 5 clean videos (`propose_skills`, when the user is present). Otherwise list them for the user.
- Prune: merge duplicate lessons; keep the file under ~150 rows.
