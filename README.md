# Promo film kit (brand-promo)

A method + rendering engine for Claude Code to make **brand / company / product / founder promo films**:
landscape 16:9, 30–75 seconds, cut to music with no voice-over, built only from real material. Tell Claude

> Make a promo film about **X** using **some-source-file.pdf**

and it will: read the material → verify every on-screen fact online → produce a plan + 3 reference frames (and wait for your approval) → render the film frame by frame from a web page and synthesize the music in code → self-check beat sync and sources → deliver the mp4, a cover and delivery notes (and wait for your score).

## Showcase
Two unofficial demo films made with this kit. Picture rendered frame by frame from web pages, music synthesized in code, every cut on the beat. Not affiliated with or endorsed by the companies shown.

| Claude (38 s) | Grok (38.8 s) |
|---|---|
| ![Claude demo film preview](showcase/claude_preview.gif) | ![Grok demo film preview](showcase/grok_preview.gif) |
| [Full film (MP4, 720p)](showcase/claude_promo_unofficial.mp4) | [Full film (MP4, 720p)](showcase/grok_promo_unofficial.mp4) |

Credits and licence for the films: [`showcase/CREDITS.md`](showcase/CREDITS.md).

## Requirements
1. **Claude Code**.
2. **Node.js 18+**: Windows `winget install OpenJS.NodeJS.LTS`; macOS `brew install node`.
3. (Optional) **Python 3 + numpy + scipy**: only needed to synthesize music.
4. Internet access (research, image downloads; the first install downloads about 400 MB — a headless Chrome and dependencies).

## How to use
**Option 1 (recommended)**: open Claude Code in this folder and say the sentence above. `CLAUDE.md` is read automatically; on first use Claude runs the installer (you'll see a few permission prompts).

**Option 2: install as a skill**, then use it from any folder: on Windows run `install-as-skill.ps1`; on macOS / Linux run `bash install-as-skill.sh` (copies the kit to `~/.claude/skills/brand-promo`).

You can also install the engine by hand: in `brand-promo/engine/`, run `powershell -ExecutionPolicy Bypass -File .\install.ps1` on Windows or `bash install.sh` on macOS / Linux; it ends with a health check (`node tools/capture.mjs doctor`).

## Tips
- Ask for a style directly: "follow the structure of the GPT brand film", "give it a failure-and-comeback arc".
- Add requests at any time: "make it all English", "timeline from the past to now", "internal viewing only".
- After watching, give a 1–10 score and say which part you liked and which to change; it makes a v2 and keeps the old version.
- Have your own music? Give Claude the audio file — it measures the beats and cuts to your track (you are responsible for the music rights).
- Don't let the computer sleep or close the lid while rendering.

## What's inside
| Location | What it is |
|---|---|
| `CLAUDE.md` | Entry instructions for Claude |
| `brand-promo/SKILL.md` | Main skill file: workflow, 13 hard rules, common commands |
| `brand-promo/methods/` | 01 workflow, 02 structure and beat grid, 03 techniques (24 moves), 04 facts and assets, 05 music, 06 rendering and checks, 07 review and revisions, 08 delivery, 09 quality bar |
| `brand-promo/templates/` | Plan, fact sheet, image credits, delivery notes, AI reviewer prompt |
| `brand-promo/engine/` | Rendering engine (web page → frame-by-frame screenshots → mp4; Windows / macOS / Linux), music synthesizer, beat measurement, installers, a 12-second demo film |
| `brand-promo/cases/` | Fact sheets and scene source of several demo films + text breakdowns of two reference films |
| `brand-promo/music-notes/` | Beat-grid notes of the reference track (no audio) |

## Third-party content
- **Fonts** (`brand-promo/engine/film/fonts/`): Barlow, Barlow Semi Condensed, DM Sans, Noto Sans CJK SC, JetBrains Mono — all under the SIL Open Font License 1.1; licence files are in the same folder.
- The films in **cases** are **unofficial demo films**, not affiliated with the companies mentioned; all trademarks belong to their owners. The cases contain text and code only: original images, video, logo files, finished films and music are not included, and logo path data has been emptied. The fact sheets quote press headlines and official wording (with sources) purely as a record of fact-checking.
- `cases/06_spacex/film/data/starlink.js` comes from CelesTrak's public satellite orbit data (ephemerides supplied by SpaceX).
- Dependencies downloaded by npm at install time (puppeteer, chrome-headless-shell, ffmpeg-static, yauzl) carry their own licences and are not distributed with this kit.
- For films you make with this kit, you are responsible for the rights to images and music. Published films should use only publicly usable material (officially licensed, public domain, CC licences with the required attribution) and self-synthesized or licensed music.

## License
Code and documentation: MIT (see `LICENSE`). Fonts keep their own SIL Open Font License 1.1. The demo films in `showcase/` are CC BY-SA 4.0 (see `showcase/CREDITS.md`); trademarks shown in them belong to their owners.
