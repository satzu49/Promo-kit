// Claude promo — core: timing, easing, palette, spark mark, scene registry, renderFrame(t).
// Every frame is a pure function of t (seconds). No CSS transitions / animations, no rAF.
'use strict';
const W = 1920, H = 1080, FPS = 30, BPM = 120, BEAT = 60 / BPM, DUR = 38.0;
const b2s = (b) => b * BEAT;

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

// ---------------------------------------------------------------- palette (Claude-inspired, unofficial)
const C = {
  slate: '#141413', char: '#1F1E1C', char2: '#2A2926', ivory: '#FAF9F5', paper: '#F3F0E8', oat: '#E9E4D8',
  clay: '#D97757', clayDeep: '#C2613F', ember: '#F0A07A', kraft: '#D4A27F', sky: '#6A9BCC', olive: '#788C5D',
  ink: '#1A1915', mute: '#8A867C', line: '#D8D2C4', hl: 'rgba(217,119,87,0.28)',
};
const F = {
  serif: "'Newsreader', Georgia, serif",
  sans: "'DM Sans', system-ui, sans-serif",
  mono: "'JetBrains Mono', monospace",
  hand: "'Caveat', cursive",
  zh: "'LXGW WenKai', sans-serif",
};

// ---------------------------------------------------------------- the spark (original stylised homage, not the official logo)
const SPARK_LEN = [0.653, 0.71, 0.924, 0.841, 0.656, 0.785, 0.802, 0.681, 0.899, 0.663, 0.769, 0.816];
const SPARK_JIT = [-0.97, 1.22, 3.33, 6.39, -3.02, 2.08, 2.75, -2.9, -6.98, 6.63, -2.82, -2.6];
// returns an SVG path 'd' for the spark centred at (cx,cy), radius R.
// grow: number or array(12) of 0..1+ ; rot in degrees ; w0/w1 base/tip half-widths as fraction of R
function sparkD(cx, cy, R, grow = 1, rot = 0, w0 = 0.085, w1 = 0.045) {
  let d = '';
  for (let k = 0; k < 12; k++) {
    const g = Array.isArray(grow) ? grow[k] : grow;
    const L = R * SPARK_LEN[k] * g;
    if (L < 0.5) continue;
    const a = (rot + k * 30 + SPARK_JIT[k]) * Math.PI / 180;
    const ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
    const ww0 = R * w0, ww1 = Math.min(R * w1, L * 0.5);
    const tx = cx + ux * L, ty = cy + uy * L;
    d += `M${(cx + px * ww0).toFixed(2)},${(cy + py * ww0).toFixed(2)}` +
      `L${(tx + px * ww1).toFixed(2)},${(ty + py * ww1).toFixed(2)}` +
      `A${ww1.toFixed(2)},${ww1.toFixed(2)} 0 0 0 ${(tx - px * ww1).toFixed(2)},${(ty - py * ww1).toFixed(2)}` +
      `L${(cx - px * ww0).toFixed(2)},${(cy - py * ww0).toFixed(2)}Z`;
  }
  return d;
}
function sparkTips(cx, cy, R, grow = 1, rot = 0) {
  const out = [];
  for (let k = 0; k < 12; k++) {
    const g = Array.isArray(grow) ? grow[k] : grow;
    const a = (rot + k * 30 + SPARK_JIT[k]) * Math.PI / 180;
    out.push([cx + Math.cos(a) * R * SPARK_LEN[k] * g, cy + Math.sin(a) * R * SPARK_LEN[k] * g]);
  }
  return out;
}
// small inline SVG string for use inside HTML (icons, chips)
function sparkSVG(size, color = C.clay, rot = 0) {
  const r = size / 2;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="display:block"><path d="${sparkD(r, r, r * 0.98, 1, rot)}" fill="${color}"/></svg>`;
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
  await document.fonts.load(`400 40px 'Newsreader'`); await document.fonts.load(`italic 400 40px 'Newsreader'`);
  await document.fonts.load(`500 40px 'DM Sans'`); await document.fonts.load(`400 40px 'JetBrains Mono'`);
  await document.fonts.load(`400 40px 'Caveat'`);
  await document.fonts.ready;
  SCENES.sort((a, b) => (a.z || 0) - (b.z || 0));
  for (const s of SCENES) {
    s.el = h('div', { class: 'scene', 'data-id': s.id }, STAGE);
    s.el.style.zIndex = String(s.z || 0);
    try { s.build && s.build(s.el, s); } catch (e) { console.error(`[scene] ${s.id} build FAILED ${e.stack}`); window.__error = String(e); }
    s.el.style.display = 'none';
  }
  window.__ready = true;
}
function renderFrame(t) {
  for (const s of SCENES) {
    const on = t >= s.t0 && t < s.t1;
    if (!on) { if (s.el.style.display !== 'none') s.el.style.display = 'none'; continue; }
    if (s.el.style.display === 'none') s.el.style.display = '';
    try { s.draw(t - s.t0, t, s); } catch (e) { console.error(`[scene] ${s.id} draw FAILED t=${t} ${e.stack}`); window.__error = String(e); }
  }
  return true;
}
window.renderFrame = renderFrame;
window.addEventListener('load', async () => {
  await boot();
  const q = new URLSearchParams(location.search);
  if (q.has('t')) renderFrame(parseFloat(q.get('t')));
});
