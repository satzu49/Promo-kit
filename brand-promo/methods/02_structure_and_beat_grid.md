# 02 Structure and beat grid

## The beat grid (every film uses this phase)
- Tempo **120 BPM**: one beat = 0.5 s, one bar (4 beats) = 2 s, an 8th note = 0.25 s, a 16th note = 0.125 s.
- **Beats: 0.174 + 0.5k**; **bar downbeats: 0.674 + 2n** (= 2.674, 4.674 …); **16th grid: 0.174 + 0.125k** (k may be negative; `s16(k)` in core.js is exactly this, `s16(4)` = beat 2 at 0.674).
- This phase was measured on the GPT brand film's original track (with `music/beatgrid.py`; the track itself is not included). The self-synthesized music (`music/synth.py`, with a pickup bar) uses the same phase, so the two kinds of music are interchangeable without touching scene code.
- In `film/core.js`: `beat(k)`, `bar(n)` and `s16(k)` return the times directly.
- Rule: **big section changes on bar downbeats**; ordinary cuts on beats; flashes on 8ths / 16ths; every hard cut on the 16th grid (≤ 34 ms), measured with `cuts`.

## Which skeleton
| Situation | Use |
|---|---|
| Material is achievements, products, impact, history (most companies / products) | **Classic, 38.8 s** (modelled on the GPT brand film) |
| There is a story with ups and downs: failure → comeback, a hard start, several stages, a person growing up | **Story version, 60–75 s** (modelled on SpaceX v2), with self-synthesized music |
| Not sure | Recommend one in the plan with the reason, and let the user decide when approving |

## A. Classic, 38.8 s (the reference track's mood: full from the drum entry at 2.674; slightly quieter 16.7–18.7; winds down from 34.7)
| Time | Section | How (real material) | Case |
|---|---|---|---|
| 0–2.7 | Opening hook | **Frame 0 = the brand logo**; from 0.674 a new real picture every beat (logo stays in a corner or on top), cutting faster and faster, landing on 2.674 | Grok s01, SpaceX s01 (founder age flash) |
| 2.7–4.7 | Word-lock flash | 16 cards × 0.125 s, **brand name pinned at the exact centre** (the logo replaces the brand name inside each headline), cards carry **real press headlines** (outlet + date) (**no** rising line underneath, see 03 item 3) | DeepSeek s02, SpaceX s02 |
| 4.7–6.7 | Brand reveal | Logo arrives / is built one letter per beat + one line of identity ("FOUNDED IN 2002") | SpaceX s03 |
| 6.7–8.7 | Product / first thing | Real interface or real photo; at 7.7 the whole screen turns brand colour and the logo jumps up a size every half beat (brand hit) | DeepSeek s03_04 |
| 8.7–10.7 | Big number | Things double on every 16th note until they fill the screen → at 9.674 a huge number slams in (most of the frame); the number needs an official source | Grok s05 (122 days), DeepSeek s05 (1M) |
| 10.7–16.7 | Three product / story beats | 2 s each: demo, photo, web close-up | |
| 16.7–18.7 | Quiet section | Wall of work 1 → 4 → 16 → 64, or one quote | Grok s09_11, SpaceX v1 s07 |
| 18.7–20.7 | Signature image | The single weightiest real thing (a journal cover, the photo of the first success) | DeepSeek (Nature cover) |
| 20.7–26.7 | Timeline | **From far past to now**, huge years under the line, one node per beat, each with a picture | DeepSeek s11, Grok |
| 26.7–30.7 | Climax | Big word / number slams in → push in → **dive through the hole of a letter / digit** → the hole shows the next section | DeepSeek s12_14 (the o of No.1), SpaceX s12 (the 0 of 09.28) |
| 30.7–32.7 | After the dive | One full-screen real close-up per beat, cutting faster and faster | SpaceX s13 |
| 32.7–36.7 | Slogan | The slogan's exact words, one word per beat; under it an arc-shaped window changes photo every beat | SpaceX s14, Grok |
| 36.7–38.8 | End card | Logo + URL + small source credits; background = the best photo (not plain brand colour again) | SpaceX s15 |

## B. Story version (SpaceX v2: 70.3 s, 34 bars + pickup; bar n starts at 0.674 + 2n)
| Bars | Time | Picture | Music |
|---|---|---|---|
| pickup–2 | 0–6.7 | Frame-0 logo → the founder from child to today (faces aligned); 1 s per childhood photo, then 0.5 → 0.25 s | Quiet electric piano + light ticks; bar 2 rises |
| 3 | 6.7–8.7 | Real press-headline flash | **Drop 1** |
| 4 | 8.7–10.7 | Brand reveal | Driving |
| 5–6 | 10.7–14.7 | The first product + a founder quote (one word per beat) | A little lighter |
| 7–11 | 14.7–24.7 | Three failures, 3–4 s each, "FAILED" bigger every time | Driving, a hit on every FAILED |
| 12–13 | 24.7–28.7 | Three chances crossed out + "the last money" | Drums drop out gradually |
| 14–15 | 28.7–32.7 | Very dark portrait + the quote "That would have been it" | **Everything stops** except electric piano |
| 16 | 32.7–34.7 | "But fate liked us that day.", the rocket emerges from the dark | Snare roll + riser, half a beat of silence at the end |
| 17–20 | 34.7–42.7 | Fourth flight succeeds → comeback milestones | **Drop 2** (adds a melody) |
| 21–23 | 42.7–48.7 | Starlink globe (real orbital data), one launch year per beat, "160+" | Wide, light |
| 24–25 | 48.7–52.7 | Second failure arc: prototypes exploding one after another; the last second shows the founder standing in the wreckage | Dark and heavy, a hit per explosion, **the last second is silent** |
| 26–27 | 52.7–56.7 | 2008.09.28 → 2026.09.28, "Same date. 18 years apart.", dive into the 0 | Suspended → rising |
| 28–32 | 56.7–66.7 | Caught by the tower arms → slogan one word per beat | **Drop 3 (loudest)** |
| 33 | 66.7–70.3 | End card | Resolves |

**Generic story arc for other subjects**: the start (founder / founding) → the first attempts and setbacks → the low point (quietest music, just one quote) → the turn (a build-up bar that holds its breath) → comeback and scale (drop) → a second challenge → the climax (a coincidence / the biggest achievement, dive through a hole) → slogan → end card. Each of the three drops is louder than the last.

## Pacing and hits
- A "hit" every 5–8 s: whole-screen colour change, a big word slamming in, a big number reveal, a dive through a hole, cuts getting faster.
- Dense → sparse → dense → still: opening flash (dense) → middle sections of 2 s each so people can read (sparse) → climax cutting faster and faster (dense) → end card holds 2–3 s (still).
- Frame 0 already has a picture (the logo); never leave an empty black frame (even quiet black sections carry text or a very dark photo).

## Stretching / moving scenes: the time map (no scene code changes)
In `film/timemap.js`, give a scene `[[film time, the scene's own time], …]`:
- Slope 1/2 (2× slower): cuts that sat on 16th notes all land on 8th notes, **still on the beat**; 1/3 likewise.
- 1.5× is only safe for events on 8th notes or slower; any 16th-note detail inside the scene needs that one number changed by hand.
- Piecewise works too: `s08: [[bar(16), 0], [bar(17), 0.5], [bar(18), 1.5], [bar(19), 2.0]]` (first bar 4× slower as a build-up, then 2× slower).
- Slowing things down exposes problems that used to flash by (a caption changing too early, a newly added photo covering text) — **look at the whole-film contact sheet again**.
