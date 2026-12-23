# 07 Review and revisions

## AI review (at most 1–2 reviewers — use sparingly)
1. Make contact sheets with `capture.mjs review` first (2.3–4 frames per second, 24–30 tiles per sheet, each tile 320 px wide).
2. Send one "fresh viewer" agent with `templates/reviewer_prompt.md`: **give it only the contact sheets, not your intentions or the plan**, and tell it to score strictly.
3. Optional: one "compare with the reference film" reviewer (also given the reference film's contact sheets, to compare pacing and hits).
4. Reviewers only see stills and can't hear anything. **For a version that only changed music / pacing, skip the review** and hand it straight to the user.
5. 1–2 px details (satellite dots, thin lines) vanish on contact sheets; when a reviewer says "too dark / too faint", look at a full-size still before deciding.

## Handling review comments
| Comment | What to do |
|---|---|
| Unreadable, looks unfinished, image not loaded, repetition, text covered | Fix it and render again |
| The headline flash is too fast to read | That's the reference films' technique (the flash isn't meant to be read; it conveys "everyone is reporting on it") → usually keep it, mention it in the delivery notes |
| Black screen too long, a section drags | Check the music first: if that's the quietest part of the track, it's deliberate → you can add a very dark photo behind it, but don't cut it |
| Cut a section / reorder (structural) | If it touches a structure the user chose or a section the user praised → **don't change it**; list it in the delivery notes "for you to decide" |

AI scores have generally matched human scores (within 0–0.5), but **the user's score is the final one**.

## Translating user feedback
| The user says | Meaning | What to do |
|---|---|---|
| "Too fast", "the music is too short" | Lots of content, short music | Switch to a longer synthesized track and slow scenes down 2× with the time map (end of 02) |
| "Not enough impact", "not exciting" | That moment isn't big or sudden enough | Bigger type, slams exactly on the beat, whole-screen changes; **not more stuff** |
| "Open with the logo straight away" | Frame 0 is the logo | Change s01 |
| "I love the bit with X" | Protect that section | Don't move it or rework it; if the user suggests moving it → make a new version and keep the old one |
| "OK", "not bad", "good", "leave it like this" | Nearly there | Note the score, ask whether to change anything else; "leave it like this" means stop |
| Extra requests (another language, extra elements, wider material scope) | Do it | Change it right away and note it in the delivery notes under "changes you asked for" |

## Revising
- Every version is a new file: `out/film_v2.mp4` → delivered as `final/<Name>_promo_v2_16x9.mp4`; keep the old ones.
- At most 1–2 rounds. Update the delivery notes afterwards ("What changed in v2" at the top, old content kept below).
- The user supplies a reference film ("make it like this"): break it down first (see how `cases/01_gpt_film_breakdown` and `02_claude_fan_film_breakdown` were done: a 2 fps overview + 8–10 fps on key sections + measured cut points and loudness), list the moves worth borrowing, then revise.
