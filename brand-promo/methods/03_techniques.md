# 03 Techniques (24 proven moves)

> Paths are relative to `cases/`. A scene file looks like `scene({ id, t0, t1, z, build(el, S), draw(lt, t, S) })`, where lt = seconds since the scene started; the picture must be a pure function of t.
> To use a technique, open its source first and copy it, then change the material and timing — far more reliable than writing from scratch.

## Openings
**1. Frame-0 logo with a new real picture behind it every beat** — the standard brand-film opening.
Logo **centred and fixed by default** (a corner lockup was sent back with "put the emblem in the middle"), with a small scale punch on every cut; if the guidelines forbid it on busy photos, put it on a solid brand-colour plate (a round plate for a round emblem); from 0.674 a new real photo / footage clip every beat (0.5 s), cutting faster and faster, landing on the 2.674 downbeat.
`05_grok/film/scenes/s01_open.js`, `06_spacex/film/scenes/s01_open.js`

**2. Founder "from child to today" age flash** — opening for a person / founder story.
Measure each photo's face centre and face height first (`06_spacex/film/img/musk/faces.json`, made with `engine/tools/faces.py`), then scale so **the face sits in the same place at the same size** (FACE = 960,455, 400 px tall) — it looks like one person growing up on the spot. Put a blurred, enlarged copy of the same photo behind narrow portraits and feather the edges so no card edge shows. Write only the year the source states (if unsure, "1990s", "c. 2000"), large, bottom left.
`06_spacex/film/scenes/s01_open.js`

## Impact / brand reveal
**3. Word-lock flash** — "the whole world is reporting on it" in 2 seconds.
16 cards × 0.125 s, alternating white and black; **real press headlines** (outlet + date, verbatim), with the brand name inside each headline replaced by the official logo and **pinned at the same spot in the centre of the frame** (the old rising line under the cards is retired, see below).
`06_spacex/film/scenes/s02_flash.js`, `04_deepseek/film/scenes/s02_wordlock.js`
- Bilingual films: **group the cards by language (first one language, then the other)** — never alternate languages card by card; the small caption on a name card follows its group. If a headline is still too long at the smallest size, shift the whole block left so the key word stays pinned at the centre.
- **No rising line under the cards** (and no other "rising" animation such as a growing candlestick chart): the client asked for none in future films.
- When the brand's **English name is not widely known** (people only use the local-language name), use only local-language headlines in the flash and pin that name; the brand reveal also builds the local-language name, with the English name as small text.

**4. Logo built letter by letter + one line of identity** — the mark slams in; on the next beat the wordmark reveals one letter per 16th note, then a one-line fact such as "FOUNDED IN 2002".
`06_spacex/film/scenes/s03_found.js`

**5. Whole screen in brand colour + logo jumping up in size** — a brand hit (both reference films have one). The screen suddenly turns brand colour and the logo jumps one size up every half beat.
`04_deepseek/film/scenes/s03_04_brand.js`

**5b. Status barrage** — for when the brief is "stress their standing, make it hit hard" (universities, institutions). 8 s = 4 bars, one number slammed per downbeat: two world ranks (the first centred, sliding into the left half before beat 3, the second slamming into the right half) → a full-screen "#1 IN ASIA" → a subject #1 over a darkened photo → a subject barrage, one per 8th note, ending with the total slammed in. Every slam = scale-down + screen shake + one white frame. After the climax, a three-row "rank stack" (one row per beat + the white logo) can replace the long logo hold.
- **No slot-machine digits**: rolling numbers flash unsourced ranks like #2 or #9 on screen; slam the real number in directly.
- Use only the **latest edition** of each ranking and print the full ranking name and year on screen ("U.S. News Best Global Universities 2026–2027"); check every "#1" subject on the publisher's own page, and keep numbers that only appear on the subject's own website off screen.

## Telling the story
**6. A quote, one word per beat** — a founder's own words hit hardest. Each word pops in on the beat with easeOutBack; the last beat adds "— Name, occasion year".
`06_spacex/film/scenes/s04_f1.js`, `s07_dip.js`

**7. Three failures in a row** — FLIGHT 1 / 2 / 3, one bar each: title slams in → picture → "FAILED", bigger every time (300 → 400 → 520 px) with a shake; **a single white flash frame** before the third; the second uses inverted colours (black on white) to avoid repetition.
`06_spacex/film/scenes/s05_fails.js`

**8. Crossing out the chances** — "we could afford three tries": three boxes crossed out one per beat, a fourth box appears + the quote.
`06_spacex/film/scenes/s06_chances.js`

**9. The quiet section: a very dark photo + a quote** — where the music is quietest. Behind the black, a portrait at brightness 0.26, half saturation, slowly pushing in; the quote one word per beat. (Pure black for more than 2 s gets marked as dragging by reviewers.)
`06_spacex/film/scenes/s07_dip.js`

**10. Build-up bar: the picture emerges from the dark** — in the bar before a drop, the next shot's photo is already there behind the text, dark, its brightness rising with the snare roll; on the drop it goes fully bright. **Create the text element after the photo (later DOM elements sit on top).**
`06_spacex/film/scenes/s08_fate.js`

**11. One milestone per beat** — full-screen real photo + bottom-left "date / one-line caption / official quote", one per beat (or per second), photo slowly pushing in.
`06_spacex/film/scenes/s09_rise.js`, `s13_catch.js`

**12. Big number slam** — things double every 16th note until the screen is full, then one huge number slams in and fills most of the frame (the number must be an official quote).
`05_grok/film/scenes/s05_days.js` (122 days), `04_deepseek/film/scenes/s05_context.js` (1M)

**13. Wall of work 1 → 4 → 16 → 64** — quantity impact, splitting on the beat. Use once per film.
`05_grok/film/scenes/s09_11_starship_universe_timeline.js`, `04_deepseek/film/scenes/s09_10_wall_nature.js`, `03_claude/film/scenes/s10_wall.js`

**14. Timeline from far past to now** — slides one node per beat, huge years under the line, each node with a real picture, faster towards the present.
`04_deepseek/film/scenes/s11_timeline.js`, `05_grok/film/scenes/s09_11_starship_universe_timeline.js`

**15. Real data as the picture (WebGL globe)** — Starlink: orbital elements of 10,590 real satellites, positions propagated on the GPU (Kepler + J2), one launch year lit per beat, day / night textures with the night side facing the camera. The caption says "Every dot is a real Starlink satellite"; **if the count disagrees with the official figure, don't show a count**.
`06_spacex/film/scenes/s_starlink.js` + `06_spacex/film/data/starlink.js` (data format in the file header)

**16. Explosion montage + headline strips** — each explosion gets one full-screen shot and one real headline strip (black on white, key words highlighted in reverse); intervals shrink 0.5 → 0.25 → 0.125, ending on the founder standing in the wreckage (music silent for 1 s).
`06_spacex/film/scenes/s11_boom.js`

## Climax
**17. A rolling date tells the coincidence** — a huge "2008.09.28" slams in, the two year digits roll like a slot machine to "26", the caption switches from FALCON 1 to STARSHIP, then "Same date. 18 years apart.". Use tabular figures (tabular-nums) and switch the caption only after the roll finishes.
`06_spacex/film/scenes/s12_0928.js`

**18. Diving through the hole of a letter / digit** — a consistently well-received move.
- **Don't eyeball the hole size**: at build time draw the glyph in the same font on a canvas and scan its counter (ready-made code in the build of `s12_0928.js`); or render a frame and scan the hole's pixel extent.
- Keep the hole solid until the push-in starts, then open the window (a window open all along looks like a grey, unloaded image).
- Move the hole to the centre of the frame before diving (easeInOutCubic, early), otherwise the white strokes pile up on one side and read as a white flash.
- Window clip: Barlow's 0 is a stadium shape — use a rounded rectangle `inset(... round r)` enlarged by 4–8%; a round o uses a circle; for an open graphic mark (the Grok ring) use a circular window aimed at the open half.
- The picture behind the hole stays fixed on screen and slowly pushes in (like a real window), and **its final framing matches the first frame of the next shot exactly**, so the cut is seamless.
`06_spacex/film/scenes/s12_0928.js`, `04_deepseek/film/scenes/s12_14_climax.js`, `05_grok/film/scenes/s01_open.js`

**19. Punch-ins that get faster** — two or three photos alternating, one cut per 16th note, each cut one zoom step bigger (1.05 → 1.35 → 1.7 → 2.3).
`06_spacex/film/scenes/s13_catch.js`

## Endings
**20. Slogan one word per beat + an arc window** — the slogan's exact words slam in one per beat (font size adjusted to word length), then settle on two lines while an arc-shaped window below changes photo every beat. **Put the arc clip on the outer container** (otherwise the arc moves into the text when the photo zooms); tune object-position / vertical offset per photo so it doesn't show only sky.
`06_spacex/film/scenes/s14_slogan.js`

**21. End card** — the best portrait-format photo on the right (left edge feathered into black), logo + URL on the left, small source credits at the bottom in 22 px (use non-breaking spaces inside names so "David / Shankbone" never splits).
`06_spacex/film/scenes/s15_end.js`

## Handling material
**22. Web-page close-ups** — `capture.mjs webshot --scale 2` grabs a 2× image, then crop a detail; a whole white page flashing by reads as an empty frame. Keep changing numbers (stars, followers) out of close-ups. For a "text-free background", use `--css` to make the text transparent, then blur.
`04_deepseek/`

**23. Live-action footage** — `capture.mjs seq` cuts a video into a 30 fps jpg sequence in `film/img/seq/<name>/`; in the scene use `seqImg` + `seqAt(img, lt)`; rendering waits for each frame to decode.
`seqImg` / `seqAt` at the end of `engine/film/core.js`

**24. Stretching a whole film with the time map** — when moving to a longer track, don't touch scene code: slow scenes down 2× with `film/timemap.js` (see the end of 02).
`06_spacex/film/timemap.js`
