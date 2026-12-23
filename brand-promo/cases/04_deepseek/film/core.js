// DeepSeek promo — core: timing, easing, palette, spark mark, scene registry, renderFrame(t).
// Every frame is a pure function of t (seconds). No CSS transitions / animations, no rAF.
'use strict';
const W = 1920, H = 1080, FPS = 30, BPM = 120, BEAT = 60 / BPM, DUR = 38.8;
// music grid (GPT reference BGM, measured): beats at 0.174 + 0.5k ; bar downbeats at 2.674 + 2n
const B0 = 0.174, beat = (k) => B0 + 0.5 * k, bar = (n) => 2.674 + 2 * n;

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
// cubic-bezier(x1,y1,x2,y2) solver
function bezier(x1, y1, x2, y2) {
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
const GLIDE = bezier(0.22, 1, 0.36, 1);     // UI settle
const spring = (t, tau = 0.12, period = 0.5) => (t <= 0 ? 0 : 1 - Math.exp(-t / tau) * Math.cos(2 * Math.PI * t / period));
// deterministic hash noise
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// ---------------------------------------------------------------- palette (deepseek.com stylesheet: --ds-color-brand #4d6bfe, --ds-color-brand-deep #3a65c2)
const C = {
  blue: '#4D6BFE', blueDeep: '#3A65C2', blueDark: '#2A3F9E', blueSoft: '#E9EDFF', blueMist: '#C9D3FF',
  ink: '#0F1115', grey1: '#454A57', grey2: '#7B8190', grey3: '#BFC4CF', grey4: '#E3E6EC', grey5: '#F4F5F8',
  white: '#FFFFFF', night: '#0B0F1E',
};
const F = {
  sans: "'DM Sans', 'Noto Sans SC', sans-serif",
  zh: "'DM Sans', 'Noto Sans SC', sans-serif",
  mono: "'JetBrains Mono', monospace",
};
// ---------------------------------------------------------------- official DeepSeek logo (paths copied verbatim from the deepseek.com header SVG, 143×23)
const WHALE_D = '';   // official logo path data removed from the public kit (trademark) — paste the brand's own SVG paths from its website header here
const WHALE_VB = [0.163, 1.75, 26.634, 19.6];            // clip box of the whale inside the header SVG
const WORD_D = [];   // official logo path data removed from the public kit (trademark) — paste the brand's own SVG paths from its website header here
const WORD_VB = [31.5, 1.75, 110.2, 19.6];
// whale only, sized by width (px)
function whaleSVG(w, color = C.blue) {
  const [x, y, vw, vh] = WHALE_VB; const hh = w * vh / vw;
  return `<svg width="${w}" height="${hh}" viewBox="${x} ${y} ${vw} ${vh}" style="display:block;overflow:visible"><path d="${WHALE_D}" fill="${color}"/></svg>`;
}
// full lock-up (whale + "deepseek"), sized by width (px) — the header SVG as-is
function logoSVG(w, color = C.blue) {
  const hh = w * 23 / 143;
  return `<svg width="${w}" height="${hh}" viewBox="0 0 143 23" style="display:block;overflow:visible"><g fill="${color}">${WORD_D.map((d) => `<path d="${d}"/>`).join('')}<path d="${WHALE_D}"/></g></svg>`;
}

// ---------------------------------------------------------------- DOM helpers
function h(tag, attrs = {}, parent = null, html = null) {
  const svgTags = /^(svg|path|g|circle|rect|line|polyline|polygon|text|defs|clipPath|mask|linearGradient|radialGradient|stop|filter|feTurbulence|feDisplacementMap|feGaussianBlur|feColorMatrix|feComposite|ellipse|tspan|use|pattern|image)$/;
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
const px = (v) => `${v.toFixed(2)}px`;
// typed substring with blinking caret
function typed(str, p) { const n = Math.floor(clamp(p) * str.length + 1e-6); return str.slice(0, n); }
const caretOn = (t, rate = 2) => Math.floor(t * rate * 2) % 2 === 0;

// ---------------------------------------------------------------- scenes
const SCENES = [];
function scene(def) { SCENES.push(def); return def; }

let STAGE = null;
async function boot() {
  STAGE = document.getElementById('stage');
  for (const f of [`400 40px 'DM Sans'`, `500 40px 'DM Sans'`, `700 40px 'DM Sans'`, `400 40px 'Noto Sans SC'`, `700 40px 'Noto Sans SC'`, `400 40px 'JetBrains Mono'`]) await document.fonts.load(f, '深度求索DeepSeek');
  await document.fonts.ready;
  SCENES.sort((a, b) => (a.z || 0) - (b.z || 0));
  for (const s of SCENES) {
    s.el = h('div', { class: 'scene', 'data-id': s.id }, STAGE);
    s.el.style.zIndex = String(s.z || 0);
    try { s.build && s.build(s.el, s); } catch (e) { console.error(`[scene] ${s.id} build FAILED ${e.stack}`); window.__error = String(e); }
    s.el.style.display = 'none';
  }
  await Promise.all([...document.images].filter((i) => i.getAttribute('src')).map((i) => i.decode().catch(() => {})));
  window.__ready = true;
}
function renderFrame(t) {
  for (const s of SCENES) {
    const on = t >= s.t0 && t < s.t1;
    if (!on) { if (s.el.style.display !== 'none') s.el.style.display = 'none'; continue; }
    if (s.el.style.display === 'none') s.el.style.display = '';
    try { s.draw(t - s.t0, t, s); } catch (e) { console.error(`[scene] ${s.id} draw FAILED t=${t} ${e.stack}`); window.__error = String(e); }
  }
  // wait until every image whose src changed this frame is decoded (footage sequences)
  const p = PENDING.splice(0);
  return p.length ? Promise.all(p).then(() => true) : true;
}
window.renderFrame = renderFrame;
window.addEventListener('load', async () => {
  await boot();
  const q = new URLSearchParams(location.search);
  if (q.has('t')) renderFrame(parseFloat(q.get('t')));
});

// ---------------------------------------------------------------- footage helpers (30 fps jpg sequences in img/seq/<name>/f_001.jpg …)
const SEQ_N = {};
function seqImg(parent, name, style = {}) {
  const img = h('img', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', ...style } }, parent);
  img.dataset.seq = name; return img;
}
// show frame for local time lt (seconds since the shot started); holds the last frame
function seqAt(img, lt, rate = 1) {
  const n = SEQ_N[img.dataset.seq]; const i = Math.min(n, Math.max(1, 1 + Math.floor(lt * 30 * rate + 1e-6)));
  const src = `img/seq/${img.dataset.seq}/f_${String(i).padStart(3, '0')}.jpg`;
  if (img.getAttribute('src') !== src) { img.setAttribute('src', src); PENDING.push(img.decode().catch(() => {})); }
}
const PENDING = [];
