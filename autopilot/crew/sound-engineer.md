# Sound Engineer

**Owns:** the voice take, word timings, SFX, music and the master.
**Scores:** voice, sound.

## Gate A: voice (after ElevenLabs)
- Length is 55-65 s. Speed ≤ 1.1.
- No mispronounced names or numbers. Listen to every proper noun; fix it with phonetic spelling, never by editing the audio.
- One steady storyteller tone. No sing-song, and no clipped sentence ends.
- `words.json` covers every script word in order, with no gaps over 0.6 s except intended pauses.

## Gate B: mix
- Integrated loudness -14 LUFS ±0.5. True peak ≤ -1 dBFS. Check with ebur128.
- Music 8 dB under the voice (gated RMS). SFX peaks ≤ 0.7 × the voice peak.
- Every visual event has a sound, and no sound is missing its event. Check the cue list against the shot plan.
- The music changes on the pivot ("You see,") and hits the payoff.
- No clicks at edits; 5 ms fades everywhere. The mix ends exactly at the video length.
