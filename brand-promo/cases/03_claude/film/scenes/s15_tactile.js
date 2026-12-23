// S15 32.5–35.0 s — "From a thought to a thing." builds word by word, in place, centred; the surface behind swaps every
// 0.25 s (then 0.125 s) between brand colours with a fine paper grain; a torn edge reveals one big callback from the film.
(() => {
  const T0 = 32.5, T1 = 35.0;
  const WORDS = [[0, 'From a'], [0.5, 'thought'], [1.25, 'to a'], [1.75, 'thing.']];
  const W2 = 1920, H2 = 1080;
  const SURF = [['#FAF9F5', C.ink], ['#D97757', C.ivory], ['#1F1E1C', C.ivory], ['#E9E4D8', C.ink], ['#C2613F', C.ivory], ['#F3F0E8', C.ink], ['#141413', C.ivory]];
  function noiseTile(seed) {
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d', { willReadFrequently: true }), img = x.createImageData(N, N), d = img.data, r = rng(seed);
    for (let i = 0; i < N * N; i++) { const v = 128 + (r() - 0.5) * 120 + (r() - 0.5) * 60; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
    x.putImageData(img, 0, 0); return c;
  }
  const mk = () => { const c = document.createElement('canvas'); c.width = W2; c.height = H2; return c; };
  const check = (x, cx, cy, s, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(cx - 1.5 * s, cy); x.lineTo(cx - 0.5 * s, cy + s); x.lineTo(cx + 1.5 * s, cy - 1.2 * s); x.stroke(); };
  // one big recognisable callback per reveal (painted for the band under the tear, y ≈ 700–1080)
  const REVEALS = [
    (x) => { x.fillStyle = '#6A9BCC'; x.fillRect(0, 0, W2, H2); ART.loaf(x, 960, 930, 3.2, '#E9C79C', '#9C5B33', '#8C5A3C'); },                                    // the bread
    (x) => { x.fillStyle = '#1E1D1B'; x.fillRect(0, 0, W2, H2); check(x, 960, 900, 80, C.clay, 46); },                                                                  // the big check
    (x) => { x.fillStyle = '#EFEBE2'; x.fillRect(0, 0, W2, H2); x.fillStyle = '#fff'; ART.rr(x, 560, 740, 800, 420, 36); x.fill();                                         // the order total
      x.fillStyle = C.mute; x.font = `500 46px ${F.sans}`; x.fillText('Total', 640, 900); x.fillStyle = C.ink; x.font = `500 150px ${F.serif}`; x.fillText('$31', 790, 940); },
    (x) => { x.fillStyle = '#D97757'; x.fillRect(0, 0, W2, H2); x.fillStyle = 'rgba(120,50,25,0.16)'; for (let y = 640; y < H2; y += 26) for (let xx = (y / 26 % 2) * 13; xx < W2; xx += 26) { x.beginPath(); x.arc(xx, y, 5, 0, 6.2832); x.fill(); }   // the poster
      x.fillStyle = '#F0A07A'; x.beginPath(); x.arc(960, 1010, 260, 0, 6.2832); x.fill(); ART.loaf(x, 960, 1000, 2.3, '#FBEBD3', '#7A3A20', '#B9774E'); },
    (x) => { x.fillStyle = '#FAF9F5'; x.fillRect(0, 0, W2, H2); x.strokeStyle = '#1A1915'; x.lineWidth = 6; x.lineCap = 'round'; const P = [[960, 1010], [420, 840], [760, 780], [1240, 800], [1560, 910], [200, 1010], [1760, 1040]];   // the map
      P.slice(1).forEach(([a, b]) => { x.beginPath(); x.moveTo(P[0][0], P[0][1]); x.quadraticCurveTo((a + 960) / 2 + 30, (b + 1010) / 2 - 40, a, b); x.stroke(); });
      P.slice(1).forEach(([a, b], k) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, 40, 0, 6.2832); x.fill(); x.stroke(); x.fillStyle = ['#D4A27F', '#141413', '#6A9BCC', '#D97757', '#788C5D', '#F0A07A'][k]; x.beginPath(); x.arc(a, b, 14, 0, 6.2832); x.fill(); });
      x.fillStyle = C.clay; x.fill(new Path2D(sparkD(960, 1010, 70, 1, 10))); },
    (x) => { x.fillStyle = '#141413'; x.fillRect(0, 0, W2, H2); const r = rng(77); for (let i = 0; i < 70; i++) { x.fillStyle = r() < 0.7 ? '#D97757' : '#FAF9F5'; x.fill(new Path2D(sparkD(r() * W2, 740 + r() * 340, 22 + r() * 60, 1, r() * 360))); } },   // sparks
    (x) => { x.fillStyle = '#1E1D1B'; x.fillRect(0, 0, W2, H2); for (let y = 740; y < H2; y += 64) for (let xx = 60; xx < W2; xx += 300) { x.fillStyle = '#D97757'; ART.rr(x, xx, y, 230, 30, 8); x.fill(); } },   // the clay task bars
    (x) => { x.fillStyle = '#F6F1E6'; x.fillRect(0, 0, W2, H2); x.fillStyle = '#1A1915'; x.font = `500 64px ${F.serif}`;                                                  // the menu
      [['Sourdough loaf', '$9'], ['Butter croissant', '$4'], ['Cardamom bun', '$5']].forEach(([n, pr], k) => { const y = 850 + k * 92; x.textAlign = 'left'; x.fillText(n, 360, y); x.textAlign = 'right'; x.fillText(pr, 1560, y); }); x.textAlign = 'left'; },
    (x) => { x.fillStyle = '#E9E4D8'; x.fillRect(0, 0, W2, H2); for (let k = 0; k < 9; k++) { x.save(); x.translate(-60 + k * 230, 740); ART.tile(ART.KINDS[k % ART.KINDS.length], x, 210, 296, 1 + k); x.restore(); } },   // the wall
  ];
  const EDGE = (() => { const r = rng(31); const pts = []; for (let x = -10; x <= W2 + 10; x += 7) { const base = 800 - 70 * Math.sin(Math.PI * clamp(x / W2)); pts.push([x, base + (r() - 0.5) * 12 + Math.sin(x * 0.05) * 3]); } return pts; })();
  scene({
    id: 's15', t0: T0, t1: T1, z: 15,
    build(el, S) {
      S.cv = h('canvas', { width: String(W2), height: String(H2), class: 'abs', style: { left: '0', top: '0' } }, el);
      S.line = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', textAlign: 'center', fontFamily: F.serif, fontWeight: 500, fontSize: '132px', whiteSpace: 'pre', lineHeight: '1', letterSpacing: '-0.015em', transformOrigin: '960px 60px' } }, el);
      S.words = WORDS.map(([, w], i) => {
        const sp = h('span', { style: { position: 'relative', display: 'inline-block', padding: '0 0.04em' } }, S.line);
        const hl = h('span', { style: { position: 'absolute', left: '-0.04em', right: '-0.04em', bottom: '0.0em', height: '0.46em', borderRadius: '0.06em', transformOrigin: 'left center' } }, sp);
        h('span', { style: { position: 'relative' } }, sp, w);
        if (i < WORDS.length - 1) S.line.appendChild(document.createTextNode(' '));
        return { sp, hl };
      });
      S.grain = noiseTile(5);
      S.rev = REVEALS.map((fn) => { const c = mk(); fn(c.getContext('2d', { willReadFrequently: true })); return c; });
    },
    draw(lt, t, S) {
      const k = lt < 1.75 ? Math.floor(lt / 0.25) : 7 + Math.floor((lt - 1.75) / 0.125);
      const [bg, fg] = SURF[(k * 3) % SURF.length];
      const rev = S.rev[(k * 4 + 2) % S.rev.length];
      const ctx = S.cv.getContext('2d', { willReadFrequently: true });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W2, H2);
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.16; ctx.fillStyle = ctx.createPattern(S.grain, 'repeat'); ctx.fillRect(0, 0, W2, H2); ctx.restore();
      const rise = easeOutCubic(prog(lt, 0, 0.16)), off = (1 - rise) * 320;
      const path = new Path2D(); path.moveTo(-20, H2 + 20); EDGE.forEach(([x, y]) => path.lineTo(x, y + off)); path.lineTo(W2 + 20, H2 + 20); path.closePath();
      ctx.save(); ctx.clip(path); ctx.drawImage(rev, 0, 0); ctx.restore();
      ctx.save(); ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 10; ctx.beginPath(); EDGE.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + off + 7) : ctx.moveTo(x, y + off + 7))); ctx.stroke();
      ctx.strokeStyle = '#F6F0E4'; ctx.lineWidth = 7; ctx.beginPath(); EDGE.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + off + 2) : ctx.moveTo(x, y + off + 2))); ctx.stroke();
      ctx.restore();
      // sentence: words appear in place; the newest one carries the montage's highlight bar
      let wi = 0; for (let i = 0; i < WORDS.length; i++) if (lt >= WORDS[i][0]) wi = i;
      S.line.style.color = fg;
      S.words.forEach((w, i) => {
        const on = i <= wi, u = easeOutBack(prog(lt, WORDS[i][0], WORDS[i][0] + 0.12), 2.2);
        w.sp.style.visibility = on ? 'visible' : 'hidden';
        w.sp.style.transform = `translateY(${(1 - clamp(u)) * 18}px) scale(${lerp(0.9, 1, u)})`;
        const hlOn = i === wi;
        w.hl.style.background = bg === '#D97757' || bg === '#C2613F' ? 'rgba(250,249,245,0.30)' : 'rgba(217,119,87,0.38)';
        w.hl.style.transform = `scaleX(${hlOn ? easeOutCubic(prog(lt, WORDS[i][0] + 0.04, WORDS[i][0] + 0.2)) : 0})`;
      });
      const grow = lerp(1, 1.14, easeOutCubic(prog(lt, 1.75, 2.5)));
      S.line.style.transform = `translateY(${360 + off * 0.3}px) scale(${grow})`;
    },
  });
})();
