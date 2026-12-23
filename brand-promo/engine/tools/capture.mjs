// Promo engine · capture tool (portable: Windows / macOS / Linux / WSL). Run from the engine folder:
//   node tools/capture.mjs doctor                                   check everything on a new computer
//   node tools/capture.mjs new --project D:/promo_projects/20261205_xx    start a film project (then add --project to every command below)
//   node tools/capture.mjs still  --t 0.4,3.2                       PNG stills  -> out/stills/
//   node tools/capture.mjs sheet  --from 0 --to 12 --n 24 --cols 6  contact sheet of the live film -> out/sheet_*.jpg
//   node tools/capture.mjs video  [--workers 2] [--out out/film_noaudio.mp4]
//   node tools/capture.mjs mux    --video out/film_noaudio.mp4 --audio audio/music.wav --out out/film.mp4
//   node tools/capture.mjs cuts   --video out/film.mp4 [--b0 0.174 --bpm 120]   every hard cut must sit on the 16th grid
//   node tools/capture.mjs review --video out/film.mp4 [--fps 4 --per 24] --out out/review   contact sheets of a finished mp4
//   node tools/capture.mjs credits                                  images used by scenes vs film/img/credits.json -> end-credit list
//   node tools/capture.mjs seq    --src footage.mp4 --start 9 --dur 1.5 --name launch [--width 1920]   -> film/img/seq/launch/
//   node tools/capture.mjs webtext --url https://… [--out research/raw/x.txt]   page title / h1 / publish time / text via real Chrome
//   node tools/capture.mjs webshot --url https://… --out assets/x.png [--w 1920 --h 1080 --scale 2 --scroll 0 --css "…"]
// Env: FFMPEG=path (else ffmpeg on PATH, else the ffmpeg-static package), PROMO_GPU=auto|on|off, PROMO_PROJECT=project folder, PYTHON=interpreter.
import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENGINE = path.resolve(HERE, '..');
const require = createRequire(path.join(ENGINE, 'package.json'));
if (!process.env.PUPPETEER_CACHE_DIR) process.env.PUPPETEER_CACHE_DIR = path.join(ENGINE, '.browser');   // same place as .puppeteerrc.cjs
const argv = process.argv.slice(2);
const mode = argv[0];
const opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 && i + 1 < argv.length ? argv[i + 1] : d; };
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
// --project <folder>: a film project made by `new` (film/, music/, audio/, research/, out/). Without it: the engine's own demo film.
const PROJECT = opt('project', process.env.PROMO_PROJECT || null);
const ROOT = path.resolve(PROJECT ? path.join(PROJECT, 'film') : opt('film', path.join(ENGINE, 'film')));
const OUTROOT = path.resolve(PROJECT ? path.join(PROJECT, 'out') : path.join(ENGINE, 'out'));
const SHARED_FONTS = path.join(ENGINE, 'film', 'fonts');
const W = 1920, H = 1080, FPS = 30;

// ---------------------------------------------------------------- ffmpeg
function findFfmpeg() {
  if (process.env.FFMPEG && fs.existsSync(process.env.FFMPEG)) return process.env.FFMPEG;
  const probe = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['ffmpeg'], { encoding: 'utf8' });
  if (probe.status === 0 && probe.stdout.trim()) return probe.stdout.trim().split(/\r?\n/)[0];
  try { const p = require('ffmpeg-static'); if (p && fs.existsSync(p)) return p; } catch (e) { /* not installed */ }
  return null;
}
const FFMPEG = findFfmpeg();
const needFfmpeg = () => { if (!FFMPEG) { console.error('ffmpeg not found: install it (see methods/06) or set FFMPEG=/path/to/ffmpeg'); process.exit(2); } };
const run = (args, opts = {}) => new Promise((res, rej) => { const p = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit', ...opts }); p.on('close', (c) => (c ? rej(new Error('ffmpeg failed ' + c)) : res())); });

// ---------------------------------------------------------------- browser
function isWSL() { try { return /microsoft/i.test(fs.readFileSync('/proc/version', 'utf8')); } catch (e) { return false; } }
function browserArgs() {
  const base = ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--font-render-hinting=none',
    '--force-color-profile=srgb', '--disable-gpu-rasterization', '--disable-partial-raster', '--hide-scrollbars', `--window-size=${W},${H}`];
  const g = (process.env.PROMO_GPU || 'auto').toLowerCase();
  if (g === 'off') return [...base, '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  if (process.platform === 'win32') return [...base, '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'];
  if (process.platform === 'darwin') return [...base, '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'];
  if (isWSL()) return [...base, '--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu'];
  return [...base, '--ignore-gpu-blocklist', '--enable-gpu', '--enable-unsafe-swiftshader'];
}
async function launch() {
  const puppeteer = require('puppeteer');
  const env = { ...process.env }; if (isWSL()) env.GALLIUM_DRIVER = env.GALLIUM_DRIVER || 'd3d12';
  return puppeteer.launch({ headless: 'shell', args: browserArgs(), env, protocolTimeout: 600000, acceptInsecureCerts: true });
}
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json' };
function serve(root = ROOT) {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      const rel = decodeURIComponent(req.url.split('?')[0]);
      let p = path.join(root, rel);
      if (!fs.existsSync(p) && rel.startsWith('/fonts/')) p = path.join(SHARED_FONTS, rel.slice(7));     // projects share the engine's fonts
      if (!(p.startsWith(root) || p.startsWith(SHARED_FONTS)) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(p).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
async function open(srv) {
  const browser = await launch();
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  page.on('console', (m) => { const s = m.text(); if (/FAILED|Error|error/.test(s) && !/GPU stall|GL Driver|WebGL/.test(s)) log('[page]', s.slice(0, 500)); });
  page.on('pageerror', (e) => log('[pageerror]', String(e.message).slice(0, 500)));
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.__ready || window.__error', { timeout: 120000, polling: 100 });
  const err = await page.evaluate(() => window.__error || null);
  if (err) log('BUILD ERROR', err);
  const film = await page.evaluate(() => window.FILM || null);
  const client = await page.createCDPSession();
  const shot = async (fmt = 'png', q = 92) => Buffer.from((await client.send('Page.captureScreenshot',
    fmt === 'png' ? { format: 'png', optimizeForSpeed: true, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } }
      : { format: 'jpeg', quality: q, optimizeForSpeed: true, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } })).data, 'base64');
  const seek = async (t) => { await page.evaluate((tt) => window.renderFrame(tt), t); };
  return { browser, page, shot, seek, film };
}

// tile jpg buffers into contact sheets inside the browser (no Python / image library needed)
async function tile(items, cols, scale, outFile, browser) {
  const w = Math.round(W * scale), h = Math.round(H * scale), rows = Math.ceil(items.length / cols);
  const page = await browser.newPage();
  await page.setViewport({ width: cols * (w + 4), height: rows * (h + 4), deviceScaleFactor: 1 });
  const cells = items.map(([buf, label], k) => `<div style="position:absolute;left:${(k % cols) * (w + 4)}px;top:${Math.floor(k / cols) * (h + 4)}px;width:${w}px;height:${h}px">
    <img src="data:image/jpeg;base64,${buf.toString('base64')}" style="width:${w}px;height:${h}px;display:block">
    <div style="position:absolute;left:0;top:0;background:#000;color:#ff0;font:bold 16px monospace;padding:2px 5px">${label}</div></div>`).join('');
  await page.setContent(`<body style="margin:0;background:#000">${cells}</body>`, { waitUntil: 'load' });
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  await page.screenshot({ path: outFile, type: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: cols * (w + 4), height: rows * (h + 4) } });
  await page.close();
}

// ---------------------------------------------------------------- modes
async function still() {
  const ts = opt('t', '0').split(',').map(Number);
  const out = path.resolve(opt('out', path.join(OUTROOT, 'stills')));
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve(); const S = await open(srv);
  for (const t of ts) {
    await S.seek(t);
    const f = path.join(out, `t${t.toFixed(2).padStart(6, '0')}.png`);
    fs.writeFileSync(f, await S.shot('png')); log('wrote', f);
  }
  await S.browser.close(); srv.close();
}

async function sheet() {
  const srv = await serve(); const S = await open(srv);
  const a = +opt('from', 0), b = +opt('to', S.film ? S.film.DUR - 0.05 : 10), n = +opt('n', 24), cols = +opt('cols', 6), sc = +opt('scale', 0.2);
  const out = path.resolve(opt('out', path.join(OUTROOT, `sheet_${a}-${b}.jpg`)));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const items = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? a : a + (b - a) * i / (n - 1);
    await S.seek(t); items.push([await S.shot('jpeg', 80), `${t.toFixed(2)}s`]);
  }
  await tile(items, cols, sc, out, S.browser);
  await S.browser.close(); srv.close(); log('wrote', out);
}

async function video() {
  needFfmpeg();
  const srv = await serve();
  const probe = await open(srv); const DUR = probe.film ? probe.film.DUR : 10; await probe.browser.close();
  const a = +opt('from', 0), b = +opt('to', DUR), workers = +opt('workers', 2), crf = opt('crf', '14');
  const out = path.resolve(opt('out', path.join(OUTROOT, 'film_noaudio.mp4')));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const f0 = Math.round(a * FPS), f1 = Math.round(b * FPS), N = f1 - f0;
  const segDir = fs.mkdtempSync(path.join(os.tmpdir(), 'promo_vid_'));
  const per = Math.ceil(N / workers), t0 = Date.now(); let done = 0;
  const jobs = [];
  for (let w = 0; w < workers; w++) {
    const s0 = f0 + w * per, s1 = Math.min(f1, s0 + per);
    if (s0 >= s1) continue;
    const seg = path.join(segDir, `seg${w}.mp4`);
    jobs.push((async () => {
      const S = await open(srv);
      const ff = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = s0; f < s1; f++) {
        await S.seek(f / FPS);
        const buf = await S.shot('png');
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
        done++;
        if (done % 60 === 0) { const el = (Date.now() - t0) / 1000; log(`${done}/${N} frames  ${(done / el).toFixed(1)} fps  eta ${((N - done) / (done / el)).toFixed(0)} s`); }
      }
      ff.stdin.end(); await new Promise((r) => ff.on('close', r));
      await S.browser.close(); return seg;
    })());
  }
  const segs = await Promise.all(jobs); srv.close();
  const list = path.join(segDir, 'list.txt');
  fs.writeFileSync(list, segs.map((s) => `file '${s.replace(/\\/g, '/')}'`).join('\n'));
  await run(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out]);
  fs.rmSync(segDir, { recursive: true, force: true });
  log('wrote', out, `${((Date.now() - t0) / 1000).toFixed(0)} s, ${N} frames`);
}

async function mux() {
  needFfmpeg();
  const v = opt('video'), a = opt('audio'), out = path.resolve(opt('out', path.join(OUTROOT, 'film.mp4')));
  await run(['-i', v, '-i', a, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out]);
  log('wrote', out);
}

function grayFrames(video, w = 96, h = 54) {
  const r = spawnSync(FFMPEG, ['-loglevel', 'error', '-i', video, '-vf', `scale=${w}:${h},format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 });
  const buf = r.stdout, n = Math.floor(buf.length / (w * h)), frames = [];
  for (let i = 0; i < n; i++) frames.push(buf.subarray(i * w * h, (i + 1) * w * h));
  return frames;
}
async function cuts() {
  needFfmpeg();
  const v = opt('video'), b0 = +opt('b0', 0.174), bpm = +opt('bpm', 120), tol = +opt('tol', 34), fps = +opt('fps', FPS);
  const step = 60 / bpm / 4, frames = grayFrames(v);
  const d = [0];
  for (let i = 1; i < frames.length; i++) { let s = 0; const a = frames[i], p = frames[i - 1]; for (let k = 0; k < a.length; k++) s += Math.abs(a[k] - p[k]); d.push(s / a.length); }
  const cutList = []; for (let i = 1; i < d.length; i++) if (d[i] > 20 && d[i] > 2 * Math.max(d[i - 1], 1)) cutList.push(i / fps);
  let off = 0;
  for (const t of cutList) {
    const k = Math.round((t - b0) / step), nb = b0 + k * step, ms = (t - nb) * 1000;
    if (Math.abs(ms) > tol) { off++; console.log(`OFF-GRID  ${t.toFixed(3)} s  nearest 16th ${nb.toFixed(3)}  ${ms > 0 ? '+' : ''}${ms.toFixed(0)} ms`); }
  }
  console.log(`${frames.length} frames; hard cuts ${cutList.length}; off-grid (>${tol} ms): ${off}`);
  console.log('cut times:', cutList.map((t) => t.toFixed(2)).join(' '));
}

async function review() {
  needFfmpeg();
  const v = opt('video'), fps = +opt('fps', 4), per = +opt('per', 24), cols = +opt('cols', 6), sc = +opt('scale', 0.25);
  const out = path.resolve(opt('out', path.join(OUTROOT, 'review')));
  fs.mkdirSync(out, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'promo_rev_'));
  await run(['-i', v, '-vf', `fps=${fps},scale=${Math.round(W * sc)}:-2`, '-q:v', '3', path.join(tmp, 'f_%04d.jpg')]);
  const fsx = fs.readdirSync(tmp).filter((f) => f.endsWith('.jpg')).sort();
  const browser = await launch();
  for (let s = 0; s < fsx.length; s += per) {
    const ch = fsx.slice(s, s + per).map((f, k) => [fs.readFileSync(path.join(tmp, f)), `${((s + k) / fps + 0.5 / fps).toFixed(2)}s`]);
    const name = path.join(out, `sheet_${String(s / per).padStart(2, '0')}_${(s / fps).toFixed(1)}-${((s + ch.length) / fps).toFixed(1)}s.jpg`);
    await tile(ch, cols, sc, name, browser); log('wrote', name);
  }
  await browser.close(); fs.rmSync(tmp, { recursive: true, force: true });
}

async function seq() {
  needFfmpeg();
  const src = opt('src'), st = opt('start', '0'), dur = opt('dur', '1'), name = opt('name'), w = opt('width', '1920');
  const dir = path.join(ROOT, 'img', 'seq', name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await run(['-ss', st, '-t', dur, '-i', src, '-vf', `fps=30,scale=${w}:-2:flags=lanczos`, '-q:v', '3', path.join(dir, 'f_%03d.jpg')]);
  log(`${name}: ${fs.readdirSync(dir).length} frames -> set SEQ_N.${name} = ${fs.readdirSync(dir).length} in core.js`);
}

async function webshot() {
  const url = opt('url'), out = path.resolve(opt('out', path.join(OUTROOT, 'webshot.png')));
  const w = +opt('w', 1920), hh = +opt('h', 1080), sc = +opt('scale', 1), sy = +opt('scroll', 0), extra = opt('css', '');
  const browser = await launch(); const p = await browser.newPage();
  await p.setViewport({ width: w, height: hh, deviceScaleFactor: sc });
  try { await p.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }); } catch (e) { log('goto warn', e.message); }
  await new Promise((r) => setTimeout(r, 2500));
  if (extra) await p.addStyleTag({ content: extra });
  if (sy) await p.evaluate((y) => window.scrollTo(0, y), sy);
  await new Promise((r) => setTimeout(r, 900));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await p.screenshot({ path: out }); log('wrote', out, await p.title());
  await browser.close();
}

async function newProject() {
  const dst = path.resolve(opt('project') || argv[1] || '');
  if (!dst || fs.existsSync(path.join(dst, 'film', 'index.html'))) { console.error('usage: node tools/capture.mjs new --project <new folder>   (folder must not already contain a film)'); process.exit(64); }
  const cp = (a, b) => fs.cpSync(path.join(ENGINE, a), path.join(dst, b), { recursive: true });
  for (const f of ['index.html', 'core.js', 'timemap.js']) cp(path.join('film', f), path.join('film', f));
  cp(path.join('film', 'scenes'), path.join('film', 'scenes'));
  for (const d of ['film/img', 'film/data', 'audio', 'out', 'research', 'assets']) fs.mkdirSync(path.join(dst, d), { recursive: true });
  fs.mkdirSync(path.join(dst, 'music'), { recursive: true });
  fs.copyFileSync(path.join(ENGINE, 'music', 'song_demo.py'), path.join(dst, 'music', 'song.py'));
  const tpl = path.join(ENGINE, '..', 'templates');
  if (fs.existsSync(path.join(tpl, 'facts_template.md'))) fs.copyFileSync(path.join(tpl, 'facts_template.md'), path.join(dst, 'research', 'facts.md'));
  if (fs.existsSync(path.join(tpl, 'credits_template.json'))) fs.copyFileSync(path.join(tpl, 'credits_template.json'), path.join(dst, 'film', 'img', 'credits.json'));
  log('new project ->', dst);
  console.log(`next:\n  node "${path.join(ENGINE, 'tools', 'capture.mjs')}" still --project "${dst}" --t 0.3,3\n  (fonts come from the engine; scenes/ holds the 3 demo scenes — replace them)`);
}

async function webtext() {
  // read a page's real text with the engine's Chrome (works on many sites that block curl / built-in fetch): title, h1, publish time, body text
  const url = opt('url'), out = opt('out');
  const browser = await launch(); const p = await browser.newPage();
  await p.setViewport({ width: 1366, height: 900 });
  await p.setUserAgent((await browser.userAgent()).replace('HeadlessChrome', 'Chrome'));
  try { await p.goto(url, { waitUntil: 'networkidle2', timeout: 45000 }); } catch (e) { log('goto warn', e.message); }
  await new Promise((r) => setTimeout(r, 2000));
  const r = await p.evaluate(() => {
    const meta = (n) => (document.querySelector(`meta[property="${n}"],meta[name="${n}"]`) || {}).content || '';
    return { url: location.href, title: document.title, h1: [...document.querySelectorAll('h1')].map((e) => e.innerText.trim()).filter(Boolean),
      published: meta('article:published_time') || meta('date') || meta('og:updated_time') || (document.querySelector('time[datetime]') || {}).dateTime || '',
      text: document.body ? document.body.innerText : '' };
  });
  await browser.close();
  const txt = `URL: ${r.url}\nTITLE: ${r.title}\nH1: ${r.h1.join(' | ')}\nPUBLISHED: ${r.published}\n\n${r.text}`;
  if (out) { fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, txt); log('wrote', out, `${r.text.length} chars`); }
  else console.log(txt.slice(0, 6000));
}

async function credits() {
  // every image the scenes use vs film/img/credits.json → what is missing + which authors MUST appear in the end credits
  const sdir = path.join(ROOT, 'scenes'); const used = new Set();
  const jsFiles = [...fs.readdirSync(sdir).filter((x) => x.endsWith('.js')).map((x) => path.join(sdir, x)),
    ...fs.readdirSync(ROOT).filter((x) => x.endsWith('.js') && x !== 'core.js').map((x) => path.join(ROOT, x))];   // scenes + shared config files (e.g. shots.js)
  for (const f of jsFiles) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(/img\/([^'"`\s)]+?\.(?:jpe?g|png|webp|svg))/gi)) if (!m[1].includes('${')) used.add(m[1]);
    for (const m of src.matchAll(/['"]((?:[\w-]+\/)+[\w.-]+)['"]/g)) {           // ids used with a template like img/${id}.jpg
      for (const ext of ['.jpg', '.png']) if (fs.existsSync(path.join(ROOT, 'img', m[1] + ext))) used.add(m[1] + ext);
    }
  }
  const cfiles = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const q = path.join(d, e.name); if (e.isDirectory()) walk(q); else if (e.name === 'credits.json') cfiles.push(q); } };
  walk(path.join(ROOT, 'img'));
  const cr = {};
  for (const cf of cfiles) {
    const base = path.relative(path.join(ROOT, 'img'), path.dirname(cf)).replace(/\\/g, '/');
    let d = JSON.parse(fs.readFileSync(cf, 'utf8')); d = d.images || d;
    const items = Array.isArray(d) ? d.map((x) => [x.file, x]) : Object.entries(d);
    for (const [k, v] of items) cr[k.includes('/') || !base ? k : `${base}/${k}`] = v;
  }
  const missing = [], authors = {};
  for (const u of [...used].sort()) {
    if (u.startsWith('logo/') || u.startsWith('seq/')) continue;
    const v = cr[u] || cr[u.replace(/_c\.(jpg|png)$/, '.$1')];                  // *_c.jpg = a crop of the listed original
    if (!v) { missing.push(u); continue; }
    const who = v.author || v.credit || '?', lic = v.license || '?';
    (authors[who] = authors[who] || new Set()).add(lic);
  }
  console.log(`${used.size} images used by scenes; ${Object.keys(cr).length} entries in credits.json`);
  if (missing.length) console.log('NOT IN credits.json (add them):\n  ' + missing.join('\n  '));
  console.log('\nauthors / sources to list in the end credits (CC BY / BY-SA ones are mandatory):');
  for (const [a, l] of Object.entries(authors).sort()) console.log(`  ${/BY/.test([...l].join()) ? '*' : ' '} ${a}  [${[...l].join(', ')}]`);
}

async function doctor() {
  const ok = (b, msg) => console.log(`${b ? '  OK ' : '  !! '} ${msg}`);
  console.log(`engine: ${ENGINE}\nfilm:   ${ROOT}\nplatform: ${process.platform}${isWSL() ? ' (WSL)' : ''}, node ${process.version}`);
  ok(+process.versions.node.split('.')[0] >= 18, 'Node.js >= 18');
  let pup = false; try { require.resolve('puppeteer'); pup = true; } catch (e) { /* */ }
  ok(pup, 'puppeteer installed (npm install in the engine folder)');
  ok(!!FFMPEG, `ffmpeg: ${FFMPEG || 'NOT FOUND'}`);
  const py = [process.env.PYTHON, 'python3', 'python', 'py'].filter(Boolean).map((c) => spawnSync(c, ['-c', 'import numpy, scipy; print(numpy.__version__, scipy.__version__)'], { encoding: 'utf8' })).find((r) => r.status === 0);
  ok(!!py, `Python + numpy + scipy (only needed for music/synth.py)${py ? ': ' + py.stdout.trim() : ''}`);
  if (!pup) return;
  const srv = await serve(); let S;
  try { S = await open(srv); } catch (e) { ok(false, 'browser launch: ' + e.message); srv.close(); return; }
  ok(true, `browser launched (GPU mode ${process.env.PROMO_GPU || 'auto'})`);
  const gl = await S.page.evaluate(() => { const c = document.createElement('canvas'); const g = c.getContext('webgl2'); if (!g) return null; const x = g.getExtension('WEBGL_debug_renderer_info'); return x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'webgl2'; });
  ok(!!gl, `WebGL2: ${gl || 'not available (3D/globe scenes will not work; try PROMO_GPU=off)'}`);
  ok(!!S.film, `film page loaded (DUR ${S.film ? S.film.DUR : '?'} s)`);
  const t0 = Date.now(); for (let i = 0; i < 10; i++) { await S.seek(i * 0.3); await S.shot('png'); }
  ok(true, `render speed ≈ ${(10000 / (Date.now() - t0)).toFixed(1)} frames/s per worker`);
  const tf = path.join(os.tmpdir(), 'promo_doctor.png');
  await S.seek(1.3); fs.writeFileSync(tf, await S.shot('png'));
  ok(true, `test frame -> ${tf}`);
  await S.browser.close(); srv.close();
}

const M = { still, sheet, video, mux, cuts, review, seq, webshot, webtext, credits, doctor, new: newProject };
if (!M[mode]) { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 12).join('\n')); process.exit(64); }
M[mode]().catch((e) => { console.error(e); process.exit(1); });
