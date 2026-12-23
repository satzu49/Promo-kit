// Promo engine · core — timing grid, easing, palette, DOM helpers, scene registry, renderFrame(t).
// RULE: every frame is a pure function of t (seconds). No CSS transitions/animations, no requestAnimationFrame,
// no Math.random() at draw time (use rng(seed) / hash(n)). The capture tool seeks t frame by frame.
'use strict';

// ---------------------------------------------------------------- film settings (edit per film)
const W = 1920, H = 1080, FPS = 30;
const BPM = 120, BEAT = 60 / BPM;
const DUR = 12.0;              // film length in seconds — keep in sync with music length (tools/capture.mjs reads it from here)
// beat grid of the music: first beat time + first bar downbeat. GPT reference track: B0 = 0.174, BAR0 = 2.674 (see methods/02).
// Own score from music/synth.py: same phase by default (pickup bar, bars start at 0.674 + 2n).
const B0 = 0.174, BAR0 = 0.674;
const beat = (k) => B0 + BEAT * k;            // k-th beat
const bar = (n) => BAR0 + 4 * BEAT * n;       // downbeat of bar n
const s16 = (k) => B0 + BEAT / 4 * k;         // k-th 16th note (every hard cut must sit on this grid)

// ---------------------------------------------------------------- math / easing
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeInExpo = (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10));
const easeInOutExpo = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t) => t * t * t;
const easeInQuad = (t) => t * t;
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
const easeOutBack = (t, s = 1.7) => { const c3 = s + 1; return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
function bezier(x1, y1, x2, y2) {                       // cubic-bezier(x1,y1,x2,y2)
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (u) => ((ax * u + bx) * u + cx) * u, sy = (u) => ((ay * u + by) * u + cy) * u;
  const dx = (u) => (3 * ax * u + 2 * bx) * u + cx;
  return (x) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 8; i++) { const e = sx(u) - x; const d = dx(u); if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break; u -= e / d; }
    return sy(clamp(u));
  };
}
const SNAP = bezier(0.83, 0, 0.17, 1);      // state-to-state moves
const GLIDE = bezier(0.22, 1, 0.36, 1);     // settle / fade-ins
const spring = (t, tau = 0.12, period = 0.5) => (t <= 0 ? 0 : 1 - Math.exp(-t / tau) * Math.cos(2 * Math.PI * t / period));
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// ---------------------------------------------------------------- palette + fonts (edit per brand: take colours from the brand's own site CSS)
const C = {
  black: '#000000', ink: '#0B0B0D', coal: '#141518', steel: '#2A2C31',
  grey1: '#5E616A', grey2: '#8D9099', grey3: '#BFC2C9', grey4: '#E2E4E8', grey5: '#F3F4F6', white: '#FFFFFF',
  accent: '#4D6BFE',          // brand colour — replace
};
const F = {
  sans: "'Barlow', 'Noto Sans SC', sans-serif",
  cond: "'Barlow Semi Condensed', 'Barlow', 'Noto Sans SC', sans-serif",
  zh: "'Noto Sans SC', 'Barlow', sans-serif",
  dm: "'DM Sans', 'Noto Sans SC', sans-serif",
  mono: "'JetBrains Mono', monospace",
};
const FONT_PRELOAD = [`300 40px 'Barlow'`, `400 40px 'Barlow'`, `500 40px 'Barlow'`, `600 40px 'Barlow'`, `700 40px 'Barlow'`, `600 40px 'Barlow Semi Condensed'`,
  `700 40px 'Barlow Semi Condensed'`, `400 40px 'Noto Sans SC'`, `700 40px 'Noto Sans SC'`, `400 40px 'DM Sans'`, `400 40px 'JetBrains Mono'`];

// ---------------------------------------------------------------- DOM helpers
function h(tag, attrs = {}, parent = null, html = null) {
  const svgTags = /^(svg|path|g|circle|rect|line|polyline|polygon|text|defs|clipPath|mask|linearGradient|radialGradient|stop|filter|feGaussianBlur|feColorMatrix|ellipse|tspan|use)$/;
  const e = svgTags.test(tag) ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else if (k === 'class') e.setAttribute('class', v);
    else e.setAttribute(k, v);
  }
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
const css = (e, o) => { for (const k in o) e.style[k] = o[k]; return e; };
function typed(str, p) { const n = Math.floor(clamp(p) * str.length + 1e-6); return str.slice(0, n); }

// ---------------------------------------------------------------- scenes
// scene({ id, t0, t1, z, build(el, S), draw(lt, t, S) }) — lt = seconds since the scene started.
// PITFALL: never store elements as S.t0 / S.t1 / S.map / S.o0 (they are the scene's own timing fields).
// PITFALL: elements created later sit ON TOP of earlier ones (DOM order) — create overlays last.
const SCENES = [];
function scene(def) { SCENES.push(def); return def; }

let STAGE = null;
async function boot() {
  STAGE = document.getElementById('stage');
  for (const f of FONT_PRELOAD) await document.fonts.load(f, '品牌Aa');   // the sample text includes CJK characters so the Chinese font loads too
  await document.fonts.ready;
  SCENES.sort((a, b) => (a.z || 0) - (b.z || 0));
  for (const s of SCENES) {
    s.el = h('div', { class: 'scene', 'data-id': s.id }, STAGE);
    s.el.style.zIndex = String(s.z || 0);
    try { s.build && s.build(s.el, s); } catch (e) { console.error(`[scene] ${s.id} build FAILED ${e.stack}`); window.__error = String(e); }
    s.el.style.display = 'none';
  }
  await Promise.all([...document.images].filter((i) => i.getAttribute('src')).map((i) => i.decode().catch(() => console.error(`[img] FAILED to load ${i.getAttribute('src')}`))));
  window.__ready = true;
}
function renderFrame(t) {
  for (const s of SCENES) {
    const on = t >= s.t0 && t < s.t1;
    if (!on) { if (s.el.style.display !== 'none') s.el.style.display = 'none'; continue; }
    if (s.el.style.display === 'none') s.el.style.display = '';
    const lt = s.map ? mapLt(s.map, t) : t - s.t0;                       // time map (timemap.js): film time -> the scene's own local time
    try { s.draw(lt, (s.o0 ?? s.t0) + lt, s); } catch (e) { console.error(`[scene] ${s.id} draw FAILED t=${t} ${e.stack}`); window.__error = String(e); }
  }
  const p = PENDING.splice(0);                                             // wait for footage frames whose src changed this frame
  return p.length ? Promise.all(p).then(() => true) : true;
}
// piecewise-linear [[filmT, localT], ...]; slopes of 1/2, 1/3 (2x, 3x slower) keep every 16th-grid event on the grid
function mapLt(m, t) {
  if (t <= m[0][0]) return m[0][1];
  for (let i = 1; i < m.length; i++) if (t < m[i][0]) { const [a, la] = m[i - 1], [b, lb] = m[i]; return la + (t - a) * (lb - la) / (b - a); }
  return m[m.length - 1][1];
}
window.renderFrame = renderFrame;
window.FILM = { W, H, FPS, DUR, BPM, B0, BAR0 };
window.addEventListener('load', async () => {
  await boot();
  const q = new URLSearchParams(location.search);
  if (q.has('t')) renderFrame(parseFloat(q.get('t')));
});

// ---------------------------------------------------------------- footage helpers (30 fps jpg sequences in img/seq/<name>/f_001.jpg …, made by tools/capture.mjs seq)
const SEQ_N = {};                                  // fill per film: SEQ_N.launch = 45
function seqImg(parent, name, style = {}) {
  const img = h('img', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', ...style } }, parent);
  img.dataset.seq = name; return img;
}
function seqAt(img, lt, rate = 1) {                // show frame for local time lt; holds the last frame
  const n = SEQ_N[img.dataset.seq]; const i = Math.min(n, Math.max(1, 1 + Math.floor(lt * 30 * rate + 1e-6)));
  const src = `img/seq/${img.dataset.seq}/f_${String(i).padStart(3, '0')}.jpg`;
  if (img.getAttribute('src') !== src) { img.setAttribute('src', src); PENDING.push(img.decode().catch(() => {})); }
}
const PENDING = [];
