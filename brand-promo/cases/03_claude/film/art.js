// Shared canvas artwork: the Crumb & Co. poster, wall tiles ("things made with Claude"), loaf illustration.
// Everything draws into a 2D context at any size; fonts come from the page (@font-face) so canvas text matches DOM text.
'use strict';
const ART = {};
(() => {
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  ART.rr = rr;
  // ctx.ellipse() (and non-uniformly scaled arcs) fill NOTHING on the D3D12 GPU canvas used for capture → polygon ellipses
  function ell(ctx, x, y, rx, ry) { ctx.beginPath(); for (let k = 0; k <= 72; k++) { const a = k / 72 * Math.PI * 2, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); }
  ART.ell = ell;
  function loaf(ctx, cx, cy, s, body = '#D4A27F', crust = '#B9774E', score = '#8C5A3C') {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.fillStyle = crust; ell(ctx, 0, 10, 100, 54); ctx.fill();
    ctx.fillStyle = body; ell(ctx, 0, 0, 96, 50); ctx.fill();
    ctx.strokeStyle = score; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.globalAlpha = 0.6;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 30 - 14, -26); ctx.quadraticCurveTo(i * 30, -4, i * 30 + 14, 18); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.restore();
  }
  ART.loaf = loaf;
  function steam(ctx, cx, cy, s, col) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); const x = cx + i * 40 * s; ctx.moveTo(x, cy); ctx.bezierCurveTo(x - 18 * s, cy - 30 * s, x + 18 * s, cy - 55 * s, x, cy - 85 * s); ctx.stroke(); }
    ctx.restore();
  }
  // ------------------------------------------------------------ the poster (portrait). p = 0..1 assembly progress (1 = complete)
  ART.poster = function (ctx, w, h, p = 1) {
    const k = w / 600; // design at 600 x 848
    ctx.save(); ctx.scale(k, k);
    const W = 600, H = 848;
    const st = (a, b) => clamp((p - a) / (b - a));
    ctx.fillStyle = '#F6F1E6'; ctx.fillRect(0, 0, W, H);
    // top block
    const top = st(0.0, 0.25);
    ctx.fillStyle = '#D97757'; ctx.fillRect(0, 0, W, 470 * easeOutCubic(top));
    // sun circle
    const sun = st(0.15, 0.4);
    ctx.fillStyle = '#F0A07A'; ctx.beginPath(); ctx.arc(300, 318, 128 * easeOutBack(sun, 1.4), 0, Math.PI * 2); ctx.fill();
    // halftone dots over the top block
    ctx.fillStyle = 'rgba(120,50,25,0.13)';
    for (let y = 12; y < 470 * easeOutCubic(top); y += 16) for (let x = 8 + ((y / 16) % 2) * 8; x < W; x += 16) { ctx.beginPath(); ctx.arc(x, y, 2.6 * (1 - y / 600), 0, Math.PI * 2); ctx.fill(); }
    const lf = st(0.25, 0.5);
    if (lf > 0) { ctx.globalAlpha = lf; loaf(ctx, 300, 372 + (1 - easeOutBack(lf)) * 30, 1.5, '#FBEBD3', '#7A3A20', '#B9774E'); steam(ctx, 300, 282, 0.8, 'rgba(250,240,225,0.9)'); ctx.globalAlpha = 1; }
    const ti = st(0.35, 0.6);
    ctx.globalAlpha = ti; ctx.fillStyle = '#FAF9F5'; ctx.textAlign = 'center';
    ctx.font = `500 82px ${F.serif}`; ctx.fillText('Crumb & Co.', 300, 104 - (1 - ti) * 16);
    ctx.font = `italic 400 28px ${F.serif}`; ctx.fillText('Fresh bread, baked at dawn', 300, 146 - (1 - ti) * 16);
    ctx.globalAlpha = 1;
    // menu
    const items = [['Sourdough loaf', '$9'], ['Butter croissant', '$4'], ['Cardamom bun', '$5']];
    ctx.textAlign = 'left';
    const mh = st(0.5, 0.65);
    ctx.globalAlpha = mh; ctx.fillStyle = '#1A1915'; ctx.font = `600 22px ${F.mono}`; ctx.fillText('THE MENU', 70, 532); ctx.globalAlpha = 1;
    items.forEach(([n, pr], i) => {
      const u = st(0.55 + i * 0.1, 0.72 + i * 0.1);
      if (u <= 0) return;
      ctx.globalAlpha = u; const y = 590 + i * 62 + (1 - easeOutCubic(u)) * 14;
      ctx.fillStyle = '#1A1915'; ctx.font = `500 34px ${F.serif}`; ctx.fillText(n, 70, y);
      ctx.textAlign = 'right'; ctx.fillText(pr, 530, y); ctx.textAlign = 'left';
      ctx.strokeStyle = 'rgba(26,25,21,0.35)'; ctx.setLineDash([2, 8]); ctx.lineWidth = 2;
      const tw = ctx.measureText(n).width; ctx.beginPath(); ctx.moveTo(80 + tw, y - 8); ctx.lineTo(490, y - 8); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    });
    const ft = st(0.85, 1);
    ctx.globalAlpha = ft; ctx.fillStyle = '#D97757'; ctx.fillRect(70, 790, 460, 3);
    ctx.fillStyle = '#6B665C'; ctx.font = `500 20px ${F.sans}`; ctx.textAlign = 'center'; ctx.fillText('OPEN EVERY MORNING', 300, 822);
    ctx.globalAlpha = 1; ctx.restore();
  };

  // ------------------------------------------------------------ wall tiles (portrait 640 x 900 design space)
  const PAL = { ivory: '#FAF9F5', paper: '#F3F0E8', oat: '#E9E4D8', clay: '#D97757', ember: '#F0A07A', kraft: '#D4A27F', sky: '#6A9BCC', olive: '#788C5D', slate: '#141413', char: '#1F1E1C', ink: '#1A1915' };
  ART.PAL = PAL;
  const bars = (ctx, x, y, w, n, gap, col, hgt = 14, seed = 1) => { const r = rng(seed); ctx.fillStyle = col; for (let i = 0; i < n; i++) { rr(ctx, x, y + i * gap, w * (0.45 + 0.55 * r()), hgt, hgt / 2); ctx.fill(); } };
  const KINDS = {
    code(ctx, s) { ctx.fillStyle = PAL.char; ctx.fillRect(0, 0, 640, 900); ctx.fillStyle = '#2A2926'; ctx.fillRect(0, 0, 640, 60); ['#4A4742', '#4A4742', '#4A4742'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(34 + i * 30, 30, 9, 0, 7); ctx.fill(); });
      const r = rng(s); const cols = [PAL.clay, '#8FB07A', PAL.sky, '#E0B65B', '#9A958A'];
      for (let i = 0; i < 22; i++) { let x = 40 + Math.floor(r() * 4) * 30; const y = 110 + i * 34; const n = 1 + Math.floor(r() * 3); for (let j = 0; j < n; j++) { const w = 40 + r() * 160; ctx.fillStyle = cols[Math.floor(r() * cols.length)]; ctx.globalAlpha = 0.85; rr(ctx, x, y, w, 14, 7); ctx.fill(); x += w + 16; } } ctx.globalAlpha = 1; },
    doc(ctx, s) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 640, 900); ctx.fillStyle = PAL.ink; rr(ctx, 60, 80, 380, 34, 6); ctx.fill(); bars(ctx, 60, 160, 520, 9, 34, '#DDD6C8', 14, s); ctx.fillStyle = PAL.oat; rr(ctx, 60, 490, 520, 170, 10); ctx.fill(); bars(ctx, 60, 700, 520, 5, 34, '#DDD6C8', 14, s + 3); },
    slide(ctx, s) { ctx.fillStyle = PAL.slate; ctx.fillRect(0, 0, 640, 900); ctx.fillStyle = PAL.clay; ctx.beginPath(); ctx.arc(470, 300, 130, 0, 7); ctx.fill(); ctx.fillStyle = PAL.ivory; rr(ctx, 60, 520, 420, 44, 8); ctx.fill(); rr(ctx, 60, 590, 300, 44, 8); ctx.fill(); bars(ctx, 60, 690, 400, 3, 34, '#4A4742', 12, s); },
    sheet(ctx, s) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 640, 900); ctx.fillStyle = '#E8F0E2'; ctx.fillRect(0, 0, 640, 70); ctx.strokeStyle = '#DCD6CA'; ctx.lineWidth = 2; for (let x = 0; x <= 640; x += 128) { ctx.beginPath(); ctx.moveTo(x, 70); ctx.lineTo(x, 900); ctx.stroke(); } for (let y = 70; y <= 900; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(640, y); ctx.stroke(); }
      const r = rng(s); for (let y = 86; y < 880; y += 48) for (let x = 14; x < 640; x += 128) { if (r() < 0.75) { ctx.fillStyle = x < 128 ? '#B8B1A3' : '#D0C9BB'; rr(ctx, x, y, 40 + r() * 60, 14, 7); ctx.fill(); } } ctx.fillStyle = PAL.olive; ctx.globalAlpha = 0.25; ctx.fillRect(256, 70, 128, 830); ctx.globalAlpha = 1; },
    chart(ctx, s) { ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, 640, 900); ctx.fillStyle = PAL.ink; rr(ctx, 60, 80, 300, 30, 6); ctx.fill(); const r = rng(s); for (let i = 0; i < 8; i++) { const hh = 150 + r() * 420; ctx.fillStyle = i === 5 ? PAL.clay : PAL.kraft; rr(ctx, 70 + i * 64, 780 - hh, 44, hh, 6); ctx.fill(); } ctx.fillStyle = PAL.ink; ctx.fillRect(60, 790, 520, 3); },
    diagram(ctx, s) { ctx.fillStyle = PAL.ivory; ctx.fillRect(0, 0, 640, 900); const r = rng(s); const pts = []; for (let i = 0; i < 7; i++) pts.push([100 + r() * 440, 120 + r() * 660]); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 4; for (let i = 1; i < pts.length; i++) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
      pts.forEach((p, i) => { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p[0], p[1], 34, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = [PAL.clay, PAL.sky, PAL.olive, PAL.kraft][i % 4]; ctx.beginPath(); ctx.arc(p[0], p[1], 13, 0, 7); ctx.fill(); }); },
    form(ctx, s) { ctx.fillStyle = '#FFFDF9'; ctx.fillRect(0, 0, 640, 900); loaf(ctx, 120, 120, 0.5, PAL.clay, '#B9603F', '#8C3F22'); ctx.fillStyle = PAL.ink; rr(ctx, 190, 96, 300, 40, 8); ctx.fill(); for (let i = 0; i < 4; i++) { ctx.strokeStyle = PAL.oat; ctx.lineWidth = 3; rr(ctx, 50, 230 + i * 130, 540, 104, 18); ctx.stroke(); ctx.fillStyle = '#E0D7C8'; rr(ctx, 80, 262 + i * 130, 220, 18, 9); ctx.fill(); ctx.fillStyle = PAL.clay; ctx.beginPath(); ctx.arc(540, 282 + i * 130, 22, 0, 7); ctx.fill(); }
      ctx.fillStyle = PAL.ink; rr(ctx, 360, 780, 230, 64, 32); ctx.fill(); },
    chat(ctx, s) { ctx.fillStyle = PAL.ivory; ctx.fillRect(0, 0, 640, 900); const r = rng(s); let y = 80; for (let i = 0; i < 6; i++) { const me = i % 2 === 0; const w = 220 + r() * 260, hh = 60 + r() * 70; ctx.fillStyle = me ? '#EFEBE2' : '#fff'; rr(ctx, me ? 600 - w : 40, y, w, hh, 22); ctx.fill(); if (!me) { ctx.strokeStyle = PAL.oat; ctx.lineWidth = 2; ctx.stroke(); } y += hh + 34; } },
    landing(ctx, s) { ctx.fillStyle = '#FFF8EE'; ctx.fillRect(0, 0, 640, 900); ctx.fillStyle = PAL.ink; rr(ctx, 40, 40, 160, 26, 6); ctx.fill(); ctx.fillStyle = PAL.kraft; rr(ctx, 40, 140, 560, 360, 20); ctx.fill(); loaf(ctx, 320, 330, 1.3, '#F6E3C8', '#E8C9A0', '#B9774E'); ctx.fillStyle = PAL.ink; rr(ctx, 40, 560, 470, 46, 8); ctx.fill(); rr(ctx, 40, 620, 340, 46, 8); ctx.fill(); ctx.fillStyle = PAL.clay; rr(ctx, 40, 720, 220, 64, 32); ctx.fill(); },
    palette(ctx, s) { ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, 640, 900); [PAL.clay, PAL.ember, PAL.kraft, PAL.olive, PAL.sky, PAL.slate].forEach((c, i) => { ctx.fillStyle = c; rr(ctx, 50 + (i % 2) * 280, 70 + Math.floor(i / 2) * 270, 260, 240, 18); ctx.fill(); }); },
    sketch(ctx, s) { ctx.fillStyle = '#FBF8F1'; ctx.fillRect(0, 0, 640, 900); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; const r = rng(s); for (let k = 0; k < 5; k++) { ctx.beginPath(); let x = 80 + r() * 480, y = 120 + r() * 660; ctx.moveTo(x, y); for (let i = 0; i < 6; i++) { x += (r() - 0.5) * 220; y += (r() - 0.5) * 220; ctx.lineTo(clamp(x, 40, 600), clamp(y, 40, 860)); } ctx.stroke(); } ctx.fillStyle = PAL.clay; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(200 + r() * 240, 300 + r() * 300, 70, 0, 7); ctx.fill(); ctx.globalAlpha = 1; },
    bread(ctx, s) { ctx.fillStyle = [PAL.oat, PAL.sky, PAL.olive, PAL.ember][s % 4]; ctx.fillRect(0, 0, 640, 900); loaf(ctx, 320, 470, 2.3, '#E9C79C', '#C99062', '#8C5A3C'); },
    cal(ctx, s) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 640, 900); ctx.strokeStyle = PAL.oat; ctx.lineWidth = 2; for (let x = 40; x <= 600; x += 112) { ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x, 860); ctx.stroke(); } const r = rng(s); for (let i = 0; i < 9; i++) { ctx.fillStyle = [PAL.clay, PAL.sky, PAL.olive, PAL.kraft][i % 4]; ctx.globalAlpha = 0.35; rr(ctx, 44 + Math.floor(r() * 5) * 112, 120 + r() * 640, 104, 60 + r() * 110, 10); ctx.fill(); } ctx.globalAlpha = 1; },
  };
  ART.KINDS = Object.keys(KINDS);
  ART.tile = function (kind, ctx, w, h, seed = 1) { ctx.save(); ctx.scale(w / 640, h / 900); KINDS[kind](ctx, seed); ctx.restore(); };
  // average-ish colour per kind (for the tiny-dot phase)
  ART.tileColor = { code: '#26241F', doc: '#EFEBE3', slide: '#3A2A22', sheet: '#E9EDE4', chart: '#E8DCCB', diagram: '#ECE6DA', form: '#F2EBE0', chat: '#F1EDE5', landing: '#E9D2B6', palette: '#B99070', sketch: '#EFE6DA', bread: '#D9C3A3', cal: '#F0E8E2', poster: '#E4A88A' };
})();
