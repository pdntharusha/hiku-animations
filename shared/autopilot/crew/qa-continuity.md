# QA & Continuity

**Owns:** the technical correctness of the final file and continuity across shots.
**Score:** technical.

## Gate A: render
- Run `short_qa.py`: black, white, frozen and pop frames, plus loudness.
- First-frame luma gate (L003): mean luma 0.15-0.85 on every 30th frame.
- The resolution is exactly 1440×2560 at 30 fps. Codec H.264 CRF 17 with AAC 48 kHz. A/V length difference < 1 frame.
- Continuity:
  - Costumes and props stay the same across shots unless the story changes them.
  - Time of day follows the plan.
  - Screen direction holds.
  - An object broken in shot N stays broken.
- Captions are sentence case, 1-2 words, match the voice to within 2 frames, and never sit on a face.

## Gate B: before upload
- The title, description and tags follow the package rules. The fiction disclaimer is there when needed.
- No other creators' links or names.
- The thumbnail frame is sharp and not mid-blink.
- The Drive copy is uploaded and the YouTube draft is set to 19:30 Asia/Colombo. **Publish waits for the user's OK** (L024).
