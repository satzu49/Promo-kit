# 01 Workflow (9 steps, only two stops)

```
0 read the brief → 1 research facts → 2 plan + 3 reference frames ⏸ user approves → 3 music → 4 build scenes → 5 render + self-check → 6 AI review → 7 deliver ⏸ user scores → 8 revise (≤ 2 rounds) → 9 write up lessons
```

## 0 Read the brief (don't ask — infer)
The user usually says one sentence: "Make a promo film about **X** using **file Y**", sometimes with a reference film or a few extra wishes.
1. **Read the user's file from start to finish** (PDF / Word / slides / web page / folder; convert unreadable formats to text first). Note: who the subject is, the few things it is proudest of, whether there is a timeline, whether there is an "ups and downs" story, any slogan / mission statement wording, any numbers.
2. Infer these and write them into the plan's "default settings" — **don't ask separately**:
   - Audience: if not stated, assume the film may be published (all material and music must be publicly usable). Only if the user says internal viewing, relax this to allow news screenshots.
   - Language: follow the brand — Chinese brands mainly in Chinese, other brands in English (see 09).
   - Skeleton: material is mostly achievements / products / impact → **classic, 38.8 s**; there is a "failure → comeback" or multi-stage story → **story version, 60–75 s** (see 02).
   - Music: classic → the self-synthesized arrangement modelled on the GPT brand film's structure (`music/song_gpt_like_38s.py`); story version → synthesize your own; if the user supplies a track, use theirs.
3. Create two folders:
   - **Project folder** (code and assets; keep the path to ASCII letters and digits): `<home>/promo_projects/<date>_<short-name>/`, created with `node ENGINE/tools/capture.mjs new --project <that folder>`.
   - **Delivery folder** (what the user looks at): `Desktop/promo-films/<Name>-promo/`, containing `<Name>_promo_plan.md`, `reference-frames/`, `final/`, `delivery_notes.md` (see 08).
   - Before writing to the Desktop, check the folder still exists (the user may have moved or renamed it); **never overwrite a file the user has edited** — save a new version instead.

## 1 Research facts (the source of everything on screen)
The user's file first, then official sources, then press coverage. Everything goes into `research/facts.md` (format: `templates/facts_template.md`; rules: 04):
- Official logo (the SVG from the website header, untouched), brand colours (website CSS), slogan / mission wording (verbatim).
- Timeline: for each milestone, **date + official wording + URL**.
- 6–16 real press headlines (outlet + date + verbatim headline; open the original page to check it).
- Numbers: only from official or authoritative sources; drop any number two sources disagree on.
- Images: official press images / public domain / CC images (Wikimedia Commons) first, recording author and licence; news screenshots only for films explicitly meant for internal viewing, and still record the source.
- Also write down **what you deliberately leave out** (politics, controversy, private life, conflicting numbers, numbers that change such as follower counts).
- Look for **coincidences and contrasts**: the same date, the same number, the first and the last time — great material for the climax (SpaceX: Falcon 1 and Starship both first reached orbit on 28 September, 18 years apart).
- No internet access: use only the user's file and say "not verified online" in the plan.

## 2 Plan + 3 reference frames ⏸
1. Write `<Name>_promo_plan.md` (`templates/plan_template.md`): one-line storyline, section table (time / picture / on-screen text / fact IDs / music), default settings, **at most 3 decision questions (each with a recommended option and the reason)**.
2. Build the **opening, climax and ending** scenes first (really built in the engine, not mock-ups) and grab one frame of each into `reference-frames/01_opening.png` etc. This also settles colours, fonts and logo usage.
3. Hand the plan and frames to the user and **stop and wait for a reply**. Most of the time the answer is "go with your recommendation"; add any extra requests to the plan straight away.

## 3 Music
See 05. Classic: use the ready-made arrangement (song_gpt_like_38s.py). Story version: write `music/song.py` from the section table, synthesize it, and check that the per-bar loudness follows the emotional curve.
**When switching music approach, or the first time the user hears your synthesized music, make a 20–30 s preview for them to hear before touching the whole film.**

## 4 Build scenes
- One scene file per section, `film/scenes/sNN_name.js`, registered in `scenes/all.js`. How to write them: 06 and the source in `cases/`.
- Order: opening → climax → ending → the middle sections. After each scene, render 2–4 stills and look.
- You may have 1–2 helper agents write unrelated scenes in parallel: give them the fact IDs, beat times, hard rules and which case files to follow; tell them to look only at downscaled contact sheets and reply with a short report.
- Big changes inside a scene land on bar downbeats; smaller ones on beats / 8th / 16th notes.

## 5 Render + self-check
`video` → `mux` → `cuts` (must be 0 off-grid) → `review` for 4 fps contact sheets, and **look through the whole film yourself**. Go through the checklist in 06 item by item.

## 6 AI review (1–2 reviewers, strict)
Send one "fresh viewer" with `templates/reviewer_prompt.md` (contact sheets only; don't tell it your intentions). If useful, add one "compare with the reference film" reviewer.
- Obvious problems (unreadable, looks unfinished, repetition, text fighting the picture): fix them and render again.
- **Structural suggestions** (cut a section, reorder): if they touch a structure the user chose or a section the user praised, don't change it — list it in the delivery notes for the user to decide.
- A version that only changes music / pacing can't be judged from stills — you can skip the review.

## 7 Deliver ⏸
See 08. Then tell the user: where the files are, what this version contains, the AI score and the problems it found (with your view), and ask for a 1–10 score. **Stop and wait.**

## 8 Revise
- Translate the user's words into concrete changes ("too fast" = make it longer / change the music; "not enough impact" = make that one moment bigger and more sudden, not add more stuff).
- Every revision is a new file (v2, v3); keep old versions. At most 1–2 rounds.
- When the user says "that's fine" / "good enough", stop.

## 9 Write up lessons
- Record the film's length, music, AI score and the user's verdict at the end of the project's delivery notes, for later comparison.
- New techniques / pitfalls go into the matching method doc (03 techniques, 06 pitfalls, …) with the date and film name; delete or rewrite rules that turned out wrong.
- The project folder (scene source, facts.md, song.py, delivery notes) can be added to `cases/` for next time.

## Rough timing
- Classic 38.8 s: facts 1–2 h, scenes 2–4 h, rendering about 5 min (GPU).
- Story version, 70 s: about twice that.
- Before long jobs remind the user: don't let the computer sleep (sleep freezes background rendering) and don't close the lid.
