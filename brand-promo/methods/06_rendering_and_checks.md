# 06 Rendering and checks

## How it works (one sentence)
The film is a web page: `film/index.html` loads `core.js` and the scenes; `renderFrame(t)` draws the picture as it is at t seconds. `tools/capture.mjs` drives a headless Chrome frame by frame through `renderFrame(t)`, takes screenshots, has ffmpeg encode a 30 fps mp4, then mixes in the music. So **every frame must be determined by t alone**.

## First use on a new computer
1. Install Node.js (18+, LTS recommended). Windows: `winget install OpenJS.NodeJS.LTS`; macOS: `brew install node`.
2. In `engine/`, run the installer: Windows `powershell -ExecutionPolicy Bypass -File .\install.ps1`; macOS / Linux `bash install.sh`. It: installs npm dependencies (falls back to a mirror on failure) → downloads a headless Chrome into `engine/.browser` (mirror fallback) → checks Python + numpy + scipy (only needed for synthesized music) → runs the doctor.
3. When `node tools/capture.mjs doctor` is all OK you're ready. Common problems:
   - **Chrome download fails with "no zip archiver"**: yauzl is already a dependency; if it still fails, install unzip.
   - **"browser folder exists but the executable is missing"**: an earlier failed download left an empty folder; delete the whole `engine/.browser` and install again (ask the user to delete it in the file manager, or point PUPPETEER_CACHE_DIR elsewhere).
   - **WebGL2 not available**: try `PROMO_GPU=off` (software rendering — slow but works); under WSL GALLIUM_DRIVER=d3d12 is needed (set automatically).
   - ffmpeg not found: the ffmpeg-static dependency brings one; or install a system ffmpeg, or set `FFMPEG=<path>`.
   - Python without numpy: `python -m pip install --user numpy scipy`; if that isn't possible, create a virtual environment with uv and set `PYTHON=<that python>`.

## A film's project folder (created by `capture.mjs new`)
```
<project>/
  film/index.html  core.js (edit DUR, colours, beat grid)  timemap.js  scenes/ (register in all.js)  img/ (credits.json)  data/
  music/song.py   audio/   research/facts.md   assets/ (raw downloads)   out/ (stills, sheets, mp4, review)
```
Fonts are shared from the engine (`/fonts/...` is redirected automatically), no copying needed. Run all commands inside the project folder with `--project .`.

## Rules and pitfalls for writing scenes
- The picture depends only on t: **no CSS transitions / animations, no requestAnimationFrame, no Math.random()** (use `rng(seed)` / `hash(n)` from core.js).
- **Never name elements S.t0 / S.t1 / S.map / S.o0** on the scene object (they overwrite the scene's own timing and the whole scene disappears).
- **Elements created later sit on top of earlier ones** (DOM order): a translucent panel or photo created later covers the text. If needed, `el.appendChild(text)` to move the text to the top.
- `style.display = ''` wipes an original `display:flex`; write `'flex'` back when showing it.
- Rolling digits need `fontVariantNumeric: 'tabular-nums'`, otherwise a narrow "1" leaves a gap.
- Canvas: `getContext('2d', { willReadFrequently: true })` forces CPU rendering (on GPU canvases `ellipse()` / non-uniform arc fills can vanish and `roundRect` can draw diagonal lines).
- Put clip-path on an outer container and scale the image inside it, so the clip shape doesn't move with the image.
- Downscale huge images first (2560 px wide is enough); create all images in build — the engine waits for them to decode before starting.
- The biggest text in a frame should be really big (titles 200–400 px); small text no smaller than 22 px.
- Chinese line breaks: break after punctuation, never split a number, never start a line with punctuation.
- WebGL scenes (globe, particles) need a GPU; check the render speed with `doctor` first — software rendering can take 1–2 s per frame.

## Stills / rendering
```
node ENGINE/tools/capture.mjs still  --project . --t 0.3,2.8,7.8        # stills (details)
node ENGINE/tools/capture.mjs sheet  --project . --from 0.3 --to 38.5 --n 40 --cols 8 --scale 0.16   # whole-film overview
node ENGINE/tools/capture.mjs video  --project . --workers 2            # 38.8 s ≈ 2.5 min, 70 s ≈ 5 min (GPU)
node ENGINE/tools/capture.mjs mux    --project . --video out/film_noaudio.mp4 --audio audio/music.wav --out out/film_v1.mp4
node ENGINE/tools/capture.mjs cuts   --project . --video out/film_v1.mp4
node ENGINE/tools/capture.mjs review --project . --video out/film_v1.mp4 --out out/review_v1
node ENGINE/tools/capture.mjs credits --project .                      # end-credit list
```
- When looking at images yourself, **look only at downscaled ones** (overview at 0.16×, contact sheets at 0.25×), and single stills for details. Reading too many large images at once overflows the context.
- Rendering is a long job: run it in the background and look when it's done; remind the user not to let the computer sleep.

## Pre-delivery checklist (tick every item)
- [ ] `cuts`: 0 off-grid cuts. (Frames are quantized at 30 fps, so a cut meant for 0.674 shows at 0.700, +26 ms — that's normal; only > 34 ms counts as off.)
- [ ] Frame 0 is the logo; no frame is an empty black screen (quiet sections still have text or a dark photo).
- [ ] Look through the contact sheets end to end: no text covered by a photo, no unloaded images (grey blocks), no visible card edges / black borders, no text running out of frame.
- [ ] Every word, number and date on screen is in facts.md; no decorative numbers, no fake data.
- [ ] The same image ≤ 2–3 times; the logo ≤ 3–4 times.
- [ ] End credits: `node ENGINE/tools/capture.mjs credits --project .` lists every image the scenes use, anything missing from credits.json, and the authors who must be credited (marked * = CC BY / BY-SA; none may be missing).
- [ ] Music: true peak ≤ −1 dB; every "slam" in the music lines up with a picture cut (≤ 1 frame).
- [ ] Length, resolution, frame rate: a quick `ffmpeg -i out/film.mp4` (1920×1080, 30 fps, has an audio track).
