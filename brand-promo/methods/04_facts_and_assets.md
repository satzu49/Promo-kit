# 04 Facts and assets

## The fact sheet research/facts.md (format: templates/facts_template.md)
One row per fact: **ID** (A1, B3 … grouped by topic) | **verbatim text** (foreign-language quotes stay in the original) | **source** (organisation / outlet + date + URL) | **how it was checked** ("opened the original page", "search excerpt, original not opened") | **how solid**.
- Scene code comments name the IDs they use (`// fact B4: ...`); before delivery check every word on screen → it must be findable in facts.md.
- Quoted words are **never altered**; to shorten, use ellipses: "…the last money that we had…".
- Second-hand quotes (a speech as reported by the press) are marked "second-hand" and explained in the delivery notes.
- Numbers that two sources disagree on (e.g. the official "more than 11,000" vs 10,590 in the data): **show neither**; find a way to say it without the number.
- Dates that straddle time zones (2 Aug US time = 3 Aug UTC): show only the month.
- Issue numbers / names in news URLs may be stale; the article body wins.

## Priority: where to look
1. **The user's file** (first, and the most trusted — it is the user's own material).
2. Official: website, press releases / newsroom, official GitHub, official social accounts, annual reports.
3. Original articles from reputable outlets (open the page to check the headline), journal websites.
4. Wikipedia only as a lead; check the actual fact against the original source it cites.
5. Official site unreachable (blocked / anti-bot): use a search-engine excerpt marked "(excerpt)", then cross-check with an original that does open.

## When a page won't open / yields no text (try in order)
1. The built-in web reading tool (WebFetch or similar).
2. `curl -L` (with a browser User-Agent).
3. `node ENGINE/tools/capture.mjs webtext --url <URL> --out research/raw/xx.txt`: opens the page in the engine's own Chrome and exports title, h1, publish time and body text — it gets through many sites that block curl (Cloudflare). To check a headline, look at the exported H1 and PUBLISHED.
4. Search-engine excerpt (marked "excerpt"), cross-checked with an original that does open.
5. Nothing works: use only the user's file and say "not verified online" in the plan.
A story's date is the publish time on the page, not the date in the URL.

## Deliberately left out (record in a "not on screen" section at the end of facts.md)
- Politics, lawsuits, controversies, private life; renamings tied to political decisions, etc.
- Numbers that change (stars, followers, share price, market cap).
- Numbers whose sources disagree, or that have only one weak source.
- Sensitive content in regulated industries (e.g. drug names, patient information).

## Images / footage
Priority:
1. Official media libraries / press-release images / official Flickr (many companies use CC0 or public domain, e.g. SpaceX's official photos are CC0, NASA's are public domain).
2. Wikimedia Commons: searching a category ("Category:…") works best; when large files are rate-limited, use the thumbnail URL form `upload.wikimedia.org/…/thumb/…/3840px-…`.
3. Only for films the user explicitly says are for internal viewing: news screenshots and webcast frames — **still record the source**, store them in `film/img/extra/`, credit the outlet at the end, and never publish such a film.
4. Real web-page close-ups (`capture.mjs webshot --scale 2`).
5. Things you draw in code are only for data visualisation (of real data) or abstract backgrounds — **no fake interfaces, no fake photos**.

Record every image in `film/img/credits.json` (format: templates/credits_template.json): file, title, author, licence, source URL.
- CC BY / CC BY-SA: the author must appear in the end credits, no exceptions (before delivery, check the images used against credits.json with the script, see 06).
- The credits check only sees image paths written out in full (`img/...jpg`); if shots.js builds paths with a helper like `c('name')`, list the used images with your own script and check them against credits.json.
- CC0 / public domain: the organisation name is enough.
- Downscale photos to about 2560 px wide before they enter the project (huge images slow rendering).

## Logo, colours, fonts
- **Logo**: take the SVG from the website header untouched (browser dev tools, or read the page source after `capture.mjs webshot`), and paste the path data into core.js or save it as `film/img/logo/xxx.svg`. White version: if the paths have no colour of their own, set `fill="#ffffff"` on the root svg element; if every path carries its own colour, put `filter: brightness(0) invert(1)` on the `<img>` to turn it all white, or recolour only the wordmark paths and keep the symbol's colours. Never reshape, crop or combine the logo, and never invent an anniversary version.
- **Colours**: the brand colours in the website CSS; the accent colour only highlights individual words, never large backgrounds. If unsure: black and white + one accent colour.
- **Fonts**: the engine ships Barlow / Barlow Semi Condensed (wide display type, a tech / aerospace feel), DM Sans, Noto Sans SC (Chinese), JetBrains Mono (code) — all SIL OFL, free for commercial use. If the brand has its own open-source font, download it into the project's `film/fonts/` and add an @font-face in index.html.
- When the brand has its own visual guidelines (e.g. the logo must appear within the first seconds, certain shapes are reserved for the logo, certain effects or filters are banned), read and follow them, and record them in a "brand rules" section of facts.md.
- **Look for the "incorrect use" list in the visual guidelines first** (e.g. a university emblem). Typical rules: no recolouring (black / reverse-white versions on dark backgrounds are usually allowed), no transparency, no rotation / outline / mirroring, nothing covering it, never on a busy photo. In practice: over photos, put the logo on a solid plate; bring it in with a scale slam only (no fade, no spin); keep the end-card logo on a solid field. A logo downloaded from an image library may not match the standard colour — use the guideline colour.
- Some guidelines say the **reverse (white) version is only a fallback when the colour version cannot be used**: then use the colour logo on a white disc throughout (disc = 1.5 × the logo, i.e. 0.5 × radius clear space), no shadow. Skip calligraphy wordmarks written by political figures; typeset the name instead, and avoid photos where such a plaque is prominent.

## Download tips
- Certificate problems on corporate / proxy networks: run Node with `NODE_OPTIONS=--use-system-ca`; if curl fails on Windows, try `--ssl-no-revoke`.
- Some sites rate-limit (e.g. CelesTrak's regular endpoint serves the same group only once every 2 hours, and a connectivity test counts) — decide what you need before downloading.
