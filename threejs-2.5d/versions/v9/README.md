# 2.5D test drive v9

## What changed in this version
- **Camera.** The creep is 55 % of the path and the beat snap is 45 % over 8 frames. A small arc orbit (±4.6°) around the look point adds parallax. It stays inside the reference range (L150, don't overdo).
- **Ink.** The depth-ink kernel is thicker (2.3 px) and its threshold is lower.
- **Grade.** Highlights are paler.

## Result
Score **91.2**. Every camera metric is now inside the reference range. Remaining gaps: ink ratio (the refs get about 11 % dark pixels from shade, not only from lines) and highlight saturation (47 % of it comes from the bright blue sky). Both are fixed in v10.
