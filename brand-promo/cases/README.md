# Cases

> All films here are **unofficial demo films** (fan films) that illustrate the method; they are not affiliated with any company mentioned, and all trademarks belong to their owners.
> To keep this shareable, this folder holds **text and code only**: fact sheets, scene source and text breakdowns of reference films. Original images, video, logo files, finished films and music are not included (copyright and trademark reasons). So the `film/` folders can't be rendered as they are — they are there to read; the image paths in the scenes are the file names that were used.

| Folder | What it is | Length / music | Most worth reading |
|---|---|---|---|
| 01_gpt_film_breakdown | Section-by-section text breakdown of OpenAI's ChatGPT brand film (no video) | 38.8 s | The 14-section structure, 8 techniques, measured beat grid |
| 02_claude_fan_film_breakdown | Text breakdown of a Claude promo someone else made (no video) | 38.8 s | Real material only; sections map one-to-one onto the GPT film |
| 03_claude | A small story — helping a bakery open — that strings the product features together | 38 s / music written in code (audio/soundtrack.py) | s02_wordlock, s10_wall, s12_timeline; film/art.js drawing library |
| 04_deepseek | Official release timeline + journal cover + #1 in the app store | 38.8 s | s03_04_brand (whole-screen brand colour), s05_context (big "1M"), s12_14_climax (diving into the o of No.1). **Don't copy the grey bars standing in for body text in s02_wordlock** (breaks the "no wireframe placeholders" rule); for the flash follow 06_spacex/s02_flash.js |
| 05_grok | Adds SpaceX rocket imagery for a more sci-fi feel | 38.8 s | s12_14_climax, s05_days (122 days), s01_open (dive into the o at the opening) |
| 06_spacex | A company film with ups and downs: founder age flash, two failure arcs, real Starlink orbits, a same-date coincidence; all English | v1 38.8 s / v2 70.3 s with synthesized music | Nearly every technique; film/timemap.js (how v2 was stretched), s_starlink.js + data/starlink.js (CelesTrak public orbital data), s12_0928.js; the score is engine/music/song_spacex_v2.py |

Logo path data in core.js has been emptied (`*_D = []`); when you use it, take the SVG from the brand's website header and paste it in.

## DeepSeek film notes
- All facts are in research/facts.md: releases from the official news page, the homepage tagline 「探索未至之境」, brand blue #4D6BFE, the journal cover, #1 in the app store; all 7 flash headlines were checked on the original pages.
- Deliberately left out: the founder's name and photo, market cap, star / user counts, a disputed founding month.
- Changes after review: whole screen in blue + the whale jumping up in 4 steps, a bigger "1M", removing fake details like "thought for 6 s", keeping the o of "No.1" solid before the push-in, full-screen close-ups after the dive.
- Pitfalls: a GitHub page close-up showed a star count (changes over time) → used the README instead; a helper agent added design annotation sizes like "260 × 48" (invented numbers) → removed.

## Grok film notes
- Facts: xAI founded 2023 → Grok on 2023-11-03 → Grok-1 open-sourced on 2024-03-17 (314B) → … → 2026-02-02 "xAI joins SpaceX"; mission "We build AI to understand the universe."; "122 days" (Colossus "Built in 122 days"). A renaming tied to a political decision is **kept off screen**.
- When the official site wouldn't open, official wording came from search excerpts (marked "excerpt" in facts), cross-checked against GitHub / original news articles.
- Images: official SpaceX CC0 + NASA public domain; the end credits once missed a CC BY photographer → `capture.mjs credits` now checks this automatically.
- "Diving into the o + rapid rocket cuts" works best at the climax; a version that moved it to the opening scored lower — don't move a praised section.
