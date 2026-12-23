---
name: brand-promo
description: Make a brand / company / product / founder promo film (landscape 16:9, 30–75 s, cut to music with no voice-over, built only from real material) — read the user's source file → verify every fact → plan + 3 reference frames for the user to approve → render the film frame by frame from a web page + synthesize the score in code → self-check beat sync and sources → deliver the mp4, a cover and delivery notes. Use when the user says things like "make a promo film about X using file Y", "make a promo / brand film / promo video for X", "do one in the style of the GPT brand film" (in any language).
---

# Brand promo films (brand-promo)

A method + rendering engine distilled from several finished films (unofficial promos on Claude, DeepSeek, Grok, SpaceX and others).
The goal: **one sentence — "make a promo film about X using file Y" — reliably produces a film of the same standard.**
So follow what is written here instead of improvising; when unsure, look at how it was done in `cases/`.

## First use on a computer
Check that `engine/node_modules` and `engine/.browser` exist, then run `node engine/tools/capture.mjs doctor`. If anything is missing, run `engine/install.ps1` (Windows) or `engine/install.sh` (macOS / Linux) — first tell the user: "The first run installs the rendering tools: about 5–10 minutes and ~400 MB of downloads, and you'll see a few permission prompts — please allow them." Fix any failed doctor item with section 1 of `methods/06_rendering_and_checks.md`.

## Read these first (in order, all of them, before starting)
1. `methods/09_quality_bar.md` — what makes a film good and what must be avoided. **Most important.**
2. `methods/01_workflow.md` — the 9-step workflow and the two points where you stop and wait for the user.
3. `methods/02_structure_and_beat_grid.md` — the two section skeletons (38.8 s classic / 60–75 s story) and the beat grid.
4. `methods/03_techniques.md` — 24 proven visual techniques, each pointing to source code in `cases/`.
5. Read the rest when you reach that step: `04_facts_and_assets`, `05_music`, `06_rendering_and_checks`, `07_review_and_revisions`, `08_delivery`.

## Hard rules (breaking any one means the job is not done)
1. **Every word, number and date on screen has a source**, recorded in the project's `research/facts.md` (ID + verbatim text + URL + how it was checked). Never invent numbers; no decorative serial numbers, fake coordinates, fake telemetry or "illustrative data". If two sources disagree on a number, **show neither**.
2. **Frame 0 is the brand logo** (the official vector, unmodified, never cropped or distorted).
3. **Real material only**: official wording, real press headlines (open the original page and check the headline), official / public-domain / CC photos, real web-page close-ups, real data. No AI-generated images, no wireframe placeholders.
4. **No voice-over, no AI narration** — only music and on-screen text.
5. **Every cut lands on the beat**: hard cuts sit on the 16th-note grid (within 34 ms). Measure with the `cuts` command before delivery; deliver only with 0 off-grid cuts.
6. The same image appears at most 2–3 times in the film; the logo at most 3–4 times; one-off "big moves" (e.g. a grid that suddenly multiplies) are used once.
7. No politics, controversies or private life; founder films cover only the public career.
8. End credits list every image / data source; no CC BY / CC BY-SA author may be missing (check against credits.json).
9. **The user's verdict is final.** AI reviewers are only a reference; always tell them to "score strictly".
10. Don't move or rework a section the user praised; if a change is wanted, make a new version and keep the old one for the user to choose.
11. Stop and wait for the user in only two places: ① plan + 3 reference frames; ② scoring the finished film. Everything else: go with your recommendation. **Don't ask what you can infer**; if you must ask, ask everything at once, with a recommended option for each question.
12. Save time: at most 1–2 AI "fresh viewer" reviewers, looking only at downscaled contact sheets; don't send swarms of agents to review the film repeatedly.
13. Assume the film may be published: use only material that can be shown publicly (officially licensed, public domain, CC) and your own synthesized music. Use news screenshots only when the user explicitly says the film is for internal viewing (still record the source), and such a film must not be published.

## Where things are
```
brand-promo/
  SKILL.md             ← you are here
  methods/             ← method docs 01–09
  templates/           ← plan, facts, credits.json, delivery notes, reviewer prompt
  engine/              ← the rendering engine (install once, shared by all films)
    install.ps1 / install.sh  ← run first on a new computer (see methods/06)
    tools/capture.mjs  ← stills / render / mux audio / beat check / contact sheets / web capture / new project
    music/synth.py     ← code-synthesized music; music/song_*.py are example arrangements; music/beatgrid.py measures someone else's track
    film/              ← demo film (also the template for new projects)
  cases/               ← fact sheets and scene source of 4 films + text breakdowns of 2 reference films
  music-notes/         ← beat-grid notes of the reference track (no audio)
```

## Most-used commands (run inside the project folder; ENGINE = absolute path of the engine folder next to this file)
```
node ENGINE/tools/capture.mjs doctor                          # health check on a new computer
node ENGINE/tools/capture.mjs new --project <project folder>   # start a new film
node ENGINE/tools/capture.mjs still  --project . --t 0.3,7.8  # a few stills
node ENGINE/tools/capture.mjs sheet  --project . --from 0 --to 38 --n 40 --cols 8
python ENGINE/music/synth.py music/song.py audio/music.wav    # synthesize the score (prints loudness per bar)
node ENGINE/tools/capture.mjs video  --project . --workers 2
node ENGINE/tools/capture.mjs mux    --project . --video out/film_noaudio.mp4 --audio audio/music.wav --out out/film.mp4
node ENGINE/tools/capture.mjs cuts   --project . --video out/film.mp4           # must report 0 off-grid cuts
node ENGINE/tools/capture.mjs review --project . --video out/film.mp4 --out out/review
node ENGINE/tools/capture.mjs credits --project .                               # authors who must appear in the end credits
node ENGINE/tools/capture.mjs webtext --url <URL> --out research/raw/x.txt       # page won't open / no text: export title, publish time and body via the engine's Chrome
```
