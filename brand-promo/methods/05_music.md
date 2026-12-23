# 05 Music

Two approaches; pick one per film (recommend it in the plan):

| Approach | When | How |
|---|---|---|
| **A Synthesize your own** (default, especially for the story version) | You want control over the emotional curve, the film isn't 38.8 s, or it will be published (no copyright issues) | Write `music/song.py`, then `python ENGINE/music/synth.py music/song.py audio/music.wav` |
| **B The user's own track** | The user supplies music (**the user is responsible for the rights**; a published film needs licensed music) | First `ffmpeg -i bgm.mp3 -ar 48000 audio/bgm.wav`, then `python ENGINE/music/beatgrid.py audio/bgm.wav` to measure tempo, beat phase and which bars are quiet; put BPM / B0 / BAR0 into core.js |

Ready-made score for the classic 38.8 s skeleton: `ENGINE/music/song_gpt_like_38s.py` — synthesized following the structure of the GPT brand film's track (tempo, chord progression, where it gets quiet) with a newly written melody, free to use publicly; beat notes in `music-notes/reference_beat_grid.md`.

## A Synthesizing a track (start from `music/song_spacex_v2.py`)
1. Write the emotional curve first: each section of picture maps to "quiet / driving / drop / full stop / build-up / resolve".
2. One dict per bar: `dict(chord='Am', layers={'kick','clap','hat','bass','arp','pad'}, cut=2400, gap=0, vol=-2)`.
   - Chords default to an Am–Em–F–G loop (C and Dm are also available); `transpose=<semitones>` in SONG shifts the key. Drop bars work best starting on Am, build-up bars on G (G → Am resolves strongest).
   - Layer names and meanings are in the header of `synth.py`. Common combinations:
     - Quiet opening: `ep, pad_soft, tick, shimmer`
     - Driving: `kick, clap, hat, bass, arp, pad`
     - Drop: add `ohat, lead, saw`
     - Full stop (near-bankruptcy / low point): `ep_slow, drone, pad_soft, shimmer`
     - Build-up (the bar before a drop): `roll, riser, revcym, pad, sub` + `gap=BEAT*0.5` (half a beat of silence at the end to hold the breath)
     - End card: `ep_slow, drone, pad_soft`
   - `vol`: make each drop **louder than the last** (first act −3 dB, second drop −1.5, final 0). Don't expect the limiter to create the layering for you.
3. `events`: `(time, 'impact'|'hit', strength)`, aligned with the "slams" in the picture: the frame-0 logo, each FAILED, each explosion, the moment the climax exits the hole, the end card.
4. Synthesis prints the **loudness of every bar**; compare it with the curve: quiet sections 4–8 dB below driving sections, the last drop the loudest.
5. Pickup: `pickup=True` (the first dict is a pickup bar of which only the last 0.674 s is heard), so the phase matches the reference track (02).

## You can't hear it — check with numbers
- The per-bar loudness curve (printed by synth automatically).
- Frequency balance: compare sub / low / mid / high / air bands with a reference track; relative to the low band, stay within 3 dB (an early version with too much low end and too little mid/high was caught exactly this way).
- True peak ≤ −1 dBFS (synth handles this), overall about −14 to −16 LUFS (`ffmpeg -i audio/music.wav -af ebur128=peak=true -f null -`).
- Check every "slam" in the music against the picture cut (within 1 frame).
- **Whether it sounds good is up to the user's ears**: the first time you use synthesized music, make a 20–30 s preview (quiet → driving → full stop → build-up → drop) for the user; do the whole track only after they say it works.

## Delivery
- Mixed into the film (`capture.mjs mux`).
- Also save the whole track as an m4a in the delivery folder's `music-preview/` so the user can listen on its own.
- If the user's own track was used: state the music source in the delivery notes and remind them to confirm the licence before publishing.
