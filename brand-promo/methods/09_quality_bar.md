# 09 Quality bar (read before starting)

> Standards distilled from the films made so far, several rounds of AI review and viewer feedback. Whenever a decision is unclear, come back to this page.

## What a good film looks like
- **Excitement = visual impact**: big words slamming in, a big number revealed, the whole screen changing colour, sudden picture changes, diving through the hole of a letter, photos cutting faster and faster. **Roughly one hit every 5–8 seconds.**
- **Impact ≠ adding more**: piling on sound effects and little animations lowers the rating. Make "that one moment" stronger (bigger, more sudden, landing exactly on the downbeat), not busier.
- **Only real things**: real headlines, real product interfaces, real photos, the real history. No invented stories.
- **Frame one is the brand logo.** Don't tuck it small into a corner or wait until the material has played.
- **Timelines run from the distant past to now**, faster as they approach the present.
- A consistently well-received move: **diving through the hole of a letter / digit + rapid cuts of real pictures**.
- **Pacing needs contrast**: don't cram a lot of content into 38.8 s — it feels rushed all the way through. Use a longer synthesized track with quiet → drop contrasts and let the story set the length (60–75 s is fine).

## Must avoid
- **AI voice-over / narration.** Only music and on-screen text.
- **Unrelated information on screen**: every word and number needs a source in the fact sheet; no decorative serial numbers, made-up model numbers, "design annotation sizes", fake details like "thought for 6 s", leftovers from test footage.
- Wireframe placeholders (grey-bar fake web pages, skeleton charts) — they look unfinished.
- Asking question after question. Recommend, give the reason, and get on with it; if you must ask, ask everything at once with a recommended option each.
- Extravagance: 1–2 AI fresh-viewer reviewers are enough; don't send swarms of agents to review the film over and over.

## Reading the user's feedback
- Users often give a 1–10 score or say things like "OK", "not bad", "nicely done", "good". Roughly: OK ≈ 6, not bad ≈ 6.5–7, nicely done / good ≈ 7+.
- **The user's verdict is final.** Once AI reviewers are told to "score strictly", they usually land within 0–0.5 of a human score.
- A section the user praised: **don't move it**. A praised section often works because of what comes before it; moved elsewhere it loses force. If the user suggests moving it, make a new version and keep the old one for them to choose.
- Requests added midway (another language, extra elements, a wider material scope): do them right away and note them in the delivery notes.

## Defaults (when the user doesn't say)
| Item | Default | Notes |
|---|---|---|
| Audience | Treat as possibly published | Only publicly usable material and self-synthesized music; only if the user explicitly says internal viewing may news screenshots be used (still recording the source), and the film must not be published |
| Format | Landscape 16:9, 1920×1080, 30 fps | |
| Length | Little material: the 38.8 s classic skeleton; lots of story (ups and downs, several stages): 60–75 s story version + synthesized music | See 02 |
| Language | Follow the brand: Chinese brands mainly Chinese (original headlines kept in the original language); other brands can be fully English | If unsure, recommend one in the plan and let the user decide |
| Music | Self-synthesized (`music/synth.py`); if the user supplies a track, use theirs | See 05 |
| Colours | The brand colours from the official website CSS; if none, black and white + one brand accent | |
