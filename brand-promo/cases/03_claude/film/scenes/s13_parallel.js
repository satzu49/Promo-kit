// S13 25.0–31.0 s — the Claude Code window slides in over the timeline; tasks tick on the beat → hard-cut splits into
// 4 / 16 / 64 agent panes (hits 27.0 / 28.5 / 29.5); checked rows become clay bars; a diagonal wave floods every pane
// clay; panes converge and one big check draws (S14 folds it into a cursor).
const CHECK = { cx: 960, cy: 560, pts: [[-360, -24], [-120, 216], [360, -312]], w: 74 };
(() => {
  const T0 = 25.0, T1 = 31.0;
  const MAIN = ['Plan the menu', 'Build the site', 'Write the copy', 'Add pre-orders', 'Test checkout', 'Ship it'];
  const MAIN_AT = [0.25, 0.75, 1.25, 1.75];
  const AG = [
    ['checkout', ['Test checkout', 'Fix mobile layout', 'Compress photos', 'Email receipts']],
    ['translate', ['French menu', 'Spanish menu', 'Japanese menu', 'Proofread']],
    ['labels', ['Allergen labels', 'Price cards', 'Shelf tags', 'Box stickers']],
    ['social', ['Opening post', 'Newsletter', 'FAQ page', 'Gift cards']],
  ];
  const grid = (n, m, g) => { const out = []; const w = (1920 - 2 * m - (n - 1) * g) / n, hh = (1080 - 2 * m - (n - 1) * g) / n; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out.push({ x: m + c * (w + g), y: m + r * (hh + g), w, h: hh, r, c }); return out; };
  const L1 = { x: 260, y: 140, w: 1400, h: 800 }, L4 = grid(2, 56, 28), L16 = grid(4, 36, 16), L64 = grid(8, 22, 8);
  const qtimes = (seed, n, a, b, q) => { const r = rng(seed); return Array.from({ length: n }, () => a + Math.floor(r() * ((b - a) / q)) * q).sort((x, y) => x - y); };
  const T16 = L16.map((_, i) => qtimes(100 + i, 5, 3.56, 4.4, 0.0625));
  const WAVE0 = 4.62, WAVE1 = 5.1;                       // diagonal flood
  const waveAt = (x, y) => WAVE0 + (WAVE1 - WAVE0 - 0.08) * ((x + y * 1.4) / (1920 + 1080 * 1.4));
  const T64 = L64.map((R, i) => { const pre = qtimes(900 + i, 4, 4.5, 4.62, 0.03125).slice(0, 1 + (i % 2)); const w = waveAt(R.x, R.y); return [...pre, w, w + 0.02, w + 0.04, w + 0.06].slice(0, 4).sort((a, b) => a - b); });
  scene({
    id: 's13', t0: T0, t1: T1, z: 13,
    build(el, S) {
      S.cv = h('canvas', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
    },
    draw(lt, t, S) {
      const ctx = S.cv.getContext('2d', { willReadFrequently: true });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, 1920, 1080);
      // background: transparent while the window slides in over the timeline, then slate
      ctx.globalAlpha = easeInOutCubic(prog(lt, 0.16, 0.36)); ctx.fillStyle = C.slate; ctx.fillRect(0, 0, 1920, 1080); ctx.globalAlpha = 1;
      const conv = easeInCubic(prog(lt, 5.14, 5.44));
      const level = lt < 2.0 ? 1 : lt < 3.5 ? 4 : lt < 4.5 ? 16 : 64;
      const cutAt = { 1: 0, 4: 2.0, 16: 3.5, 64: 4.5 }[level];
      const pop = level === 1 ? 1 : lerp(0.975, 1, easeOutCubic(prog(lt, cutAt, cutAt + 0.1)));
      ctx.save(); ctx.translate(960, 540); ctx.scale(pop, pop); ctx.translate(-960, -540);
      const pane = (R, draw, flood = 0) => {
        const cx = R.x + R.w / 2, cy = R.y + R.h / 2, k = lerp(1, 0.02, conv);
        const r = { x: lerp(cx, CHECK.cx, conv) - R.w * k / 2, y: lerp(cy, CHECK.cy, conv) - R.h * k / 2, w: R.w * k, h: R.h * k };
        ctx.globalAlpha = 1 - conv * 0.85;
        const rad = Math.min(18, r.w * 0.035);
        ctx.fillStyle = flood > 0 ? `rgb(${Math.round(lerp(38, 217, flood))},${Math.round(lerp(37, 119, flood))},${Math.round(lerp(34, 87, flood))})` : '#262522';
        ART.rr(ctx, r.x, r.y, r.w, r.h, rad); ctx.fill();
        ctx.strokeStyle = flood > 0.5 ? '#E89B7D' : '#45423D'; ctx.lineWidth = Math.max(1, Math.min(2, r.w / 200)); ctx.stroke();
        draw(r, flood);
        ctx.globalAlpha = 1;
      };
      const checkbox = (x, y, s, on, u = 1) => {
        ctx.lineWidth = Math.max(1, s * 0.12);
        if (on) { ctx.fillStyle = C.clay; ART.rr(ctx, x, y, s, s, s * 0.22); ctx.fill();
          ctx.strokeStyle = C.ivory; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, s * 0.14);
          ctx.beginPath(); ctx.moveTo(x + s * 0.24, y + s * 0.52); ctx.lineTo(x + s * 0.43, y + s * 0.7); ctx.lineTo(lerp(x + s * 0.43, x + s * 0.78, u), lerp(y + s * 0.7, y + s * 0.3, u)); ctx.stroke(); }
        else { ctx.strokeStyle = '#6E6A62'; ART.rr(ctx, x, y, s, s, s * 0.22); ctx.stroke(); }
      };
      const textRows = (r, title, rows, times, fs, spinner) => {
        const hb = r.h * 0.11;
        ctx.fillStyle = '#2E2C29'; ART.rr(ctx, r.x, r.y, r.w, hb, [Math.min(18, r.w * 0.035), Math.min(18, r.w * 0.035), 0, 0]); ctx.fill();
        ctx.font = `500 ${hb * 0.42}px ${F.mono}`; ctx.textBaseline = 'middle';
        ctx.fillStyle = C.clay; ctx.fillText('✻', r.x + hb * 0.5, r.y + hb / 2);
        ctx.fillStyle = '#A29D92'; ctx.fillText(title, r.x + hb * 0.5 + ctx.measureText('✻ ').width, r.y + hb / 2);
        const rh = (r.h - hb) / (rows.length + 1.2);
        rows.forEach((txt, i) => {
          const y = r.y + hb + rh * (0.7 + i), cb = rh * 0.44;
          const on = times[i] != null && lt >= times[i];
          const u = on ? easeOutCubic(prog(lt, times[i], times[i] + 0.1)) : 0;
          checkbox(r.x + hb * 0.6, y - cb / 2, cb, on, u);
          ctx.font = `400 ${fs}px ${F.mono}`; ctx.fillStyle = on ? '#8A857B' : C.ivory;
          ctx.fillText(txt, r.x + hb * 0.6 + cb * 1.7, y);
          if (on) { ctx.strokeStyle = '#8A857B'; ctx.lineWidth = 2; const w = ctx.measureText(txt).width * u; ctx.beginPath(); ctx.moveTo(r.x + hb * 0.6 + cb * 1.7, y); ctx.lineTo(r.x + hb * 0.6 + cb * 1.7 + w, y); ctx.stroke(); }
          if (!on && spinner && txt === 'Test checkout') { ctx.strokeStyle = C.clay; ctx.lineWidth = 4; ctx.beginPath(); const a = lt * 9; ctx.arc(r.x + r.w - hb, y, cb * 0.4, a, a + 4); ctx.stroke(); }
        });
      };
      const barRows = (r, times, n, flood) => {
        const hb = Math.max(3, r.h * 0.1);
        ctx.fillStyle = flood > 0.5 ? 'rgba(255,240,230,0.25)' : '#2E2C29'; ctx.fillRect(r.x, r.y, r.w, hb);
        const rh = (r.h - hb) / (n + 0.8);
        for (let i = 0; i < n; i++) {
          const y = r.y + hb + rh * (0.6 + i), cb = Math.max(2, rh * 0.5);
          const on = lt >= times[i];
          const u = on ? easeOutCubic(prog(lt, times[i], times[i] + 0.08)) : 0;
          const x0 = r.x + r.w * 0.07, bw = r.w * 0.86;
          // unchecked: checkbox + grey bar ; checked: the whole row becomes a clay bar
          if (on) { ctx.fillStyle = flood > 0.5 ? C.ivory : C.clay; ART.rr(ctx, x0, y - cb / 2, bw * u + cb * (1 - u), cb, cb * 0.25); ctx.fill(); }
          else { checkbox(x0, y - cb / 2, cb, false); ctx.fillStyle = '#5A5751'; ctx.fillRect(x0 + cb * 1.6, y - cb * 0.15, bw * (0.45 + 0.35 * hash(i * 7.1 + r.x * 0.013)) - cb * 1.6, Math.max(1, cb * 0.3)); }
        }
      };
      if (level === 1) {
        const slide = easeOutExpo(prog(lt, 0, 0.32));
        const R = { x: L1.x + (1 - slide) * 1700, y: L1.y, w: L1.w, h: L1.h };
        pane(R, (r) => textRows(r, 'Claude Code — crumb-and-co', MAIN, MAIN_AT, 38, true));
      } else if (level === 4) {
        L4.forEach((R, i) => pane(R, (r) => textRows(r, `agent · ${AG[i][0]}`, AG[i][1], AG[i][1].map((_, k) => 2.15 + 0.3 * k + 0.07 * i), 32, false)));
      } else if (level === 16) {
        L16.forEach((R, i) => pane(R, (r) => barRows(r, T16[i], 5, 0)));
      } else {
        L64.forEach((R, i) => { const fl = easeOutCubic(prog(lt, waveAt(R.x, R.y) + 0.06, waveAt(R.x, R.y) + 0.16)); pane(R, (r, f) => barRows(r, T64[i], 4, f), fl); });
      }
      ctx.restore();
      // the big check
      const cu = easeOutCubic(prog(lt, 5.44, 5.84));
      if (cu > 0) {
        const g = ctx.createRadialGradient(CHECK.cx, CHECK.cy, 10, CHECK.cx, CHECK.cy, 700);
        g.addColorStop(0, `rgba(217,119,87,${0.22 * cu})`); g.addColorStop(1, 'rgba(217,119,87,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
        const [a, b, c] = CHECK.pts.map(([x, y]) => [CHECK.cx + x, CHECK.cy + y]);
        const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
        const d = cu * (l1 + l2);
        ctx.strokeStyle = C.clay; ctx.lineWidth = CHECK.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(a[0], a[1]);
        if (d <= l1) ctx.lineTo(lerp(a[0], b[0], d / l1), lerp(a[1], b[1], d / l1));
        else { ctx.lineTo(b[0], b[1]); const u = (d - l1) / l2; ctx.lineTo(lerp(b[0], c[0], u), lerp(b[1], c[1], u)); }
        ctx.stroke();
      }
    },
  });
})();
