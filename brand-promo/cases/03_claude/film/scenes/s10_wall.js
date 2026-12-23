// S10 16.5–19.0 s — pull back from the poster into a wall of hundreds of things made with Claude → tiles become dots →
// a network lights up → everything collapses to the centre (S11's spark).
(() => {
  const T0 = 16.5, T1 = 19.0;
  const PX = 680, PY = 940, TW = 640, TH = 900;
  const KINDS = ART.KINDS;
  const S0 = 1, S1 = 0.028;
  const kindAt = (i, j) => (i === 0 && j === 0) ? 'poster' : KINDS[Math.floor(hash(i * 73.13 + j * 19.71) * KINDS.length) % KINDS.length];
  const seedAt = (i, j) => 1 + Math.floor(hash(i * 11.7 + j * 3.3 + 5) * 7);
  const scaleAt = (lt) => {
    const u = prog(lt, 0.1, 1.72);
    const e = 0.5 - 0.5 * Math.cos(Math.PI * u);
    return Math.exp(lerp(Math.log(S0), Math.log(S1), e));
  };
  scene({
    id: 's10', t0: T0, t1: T1, z: 10,
    build(el, S) {
      S.cv = h('canvas', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.big = {}; S.small = {};
      const mk = (w, hh, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; fn(c.getContext('2d', { willReadFrequently: true }), w, hh); return c; };
      for (const k of [...KINDS, 'poster']) {
        for (let sd = 1; sd <= 7; sd++) {
          if (k === 'poster' && sd > 1) break;
          const draw = (ctx, w, hh) => (k === 'poster' ? ART.poster(ctx, w, hh, 1) : ART.tile(k, ctx, w, hh, sd));
          S.big[k + sd] = mk(TW, TH, draw);
          S.small[k + sd] = mk(64, 90, draw);
        }
      }
      // network nodes (screen space at the dot phase) chosen deterministically
      const r = rng(4242); S.net = [];
      S.net.push([930, 560]); for (let i = 1; i < 26; i++) S.net.push([960 + (r() - 0.5) * 1560, 540 + (r() - 0.5) * 800]);
    },
    draw(lt, t, S) {
      const ctx = S.cv.getContext('2d', { willReadFrequently: true });
      const s = scaleAt(lt);
      const dot = easeInOutCubic(prog(lt, 1.5, 1.95));           // tiles → dots
      const col = (a, b, u) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const m = (sh) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, u)); return `rgb(${m(16)},${m(8)},${m(0)})`; };
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = col('#E3DDD0', '#FAF9F5', dot); ctx.fillRect(0, 0, 1920, 1080);
      const collapse = (d) => easeInCubic(prog(lt, 2.08 + d * 0.22, 2.46));
      const tw = TW * s, th = TH * s;
      const ni = Math.min(70, Math.ceil(960 / (PX * s)) + 1), nj = Math.min(45, Math.ceil(540 / (PY * s)) + 1);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      const dotR = 2.6;
      for (let j = -nj; j <= nj; j++) for (let i = -ni; i <= ni; i++) {
        let x = 960 + i * PX * s, y = 540 + j * PY * s;
        if (x + tw / 2 < -20 || x - tw / 2 > 1940 || y + th / 2 < -20 || y - th / 2 > 1100) continue;
        const k = kindAt(i, j), key = k + (k === 'poster' ? 1 : seedAt(i, j));
        if (dot <= 0) {
          if (tw > 120) ctx.drawImage(S.big[key], x - tw / 2, y - th / 2, tw, th);
          else if (tw > 7) ctx.drawImage(S.small[key], x - tw / 2, y - th / 2, tw, th);
          else { ctx.fillStyle = ART.tileColor[k]; ctx.fillRect(x - tw / 2, y - th / 2, tw, th); }
          if (tw > 40) { ctx.strokeStyle = 'rgba(60,40,20,0.10)'; ctx.lineWidth = Math.max(1, s * 3); ctx.strokeRect(x - tw / 2, y - th / 2, tw, th); }
        } else {
          // dot phase + collapse to centre
          const d = Math.hypot(x - 960, y - 540) / 1100;
          const c = collapse(1 - clamp(d));
          x = lerp(x, 960, c); y = lerp(y, 540, c);
          const ww = lerp(tw, dotR * 2, dot), hh = lerp(th, dotR * 2, dot);
          ctx.globalAlpha = 1 - c * 0.9;
          ctx.fillStyle = dot < 0.6 ? ART.tileColor[k] : col('#C9C1B1', '#8E877A', clamp((dot - 0.6) / 0.4));
          if (ww > 6) ctx.fillRect(x - ww / 2, y - hh / 2, ww, hh);
          else { ctx.beginPath(); ctx.arc(x, y, ww / 2, 0, 6.2832); ctx.fill(); }
          ctx.globalAlpha = 1;
        }
      }
      // network lights up between a few dots
      const nu = prog(lt, 1.82, 2.12);
      if (nu > 0) {
        const c = easeInCubic(prog(lt, 2.12, 2.46));
        const hub = [lerp(S.net[0][0], 960, c), lerp(S.net[0][1], 540, c)];
        ctx.lineWidth = 2.2; ctx.strokeStyle = `rgba(217,119,87,${0.85 * (1 - c)})`;
        S.net.forEach((p, i) => {
          if (i === 0) return;
          const u = clamp(nu * 1.6 - (i / S.net.length) * 0.6);
          if (u <= 0) return;
          const q = [lerp(p[0], 960, c), lerp(p[1], 540, c)];
          const a = (i % 3 === 0) ? S.net[(i * 7) % S.net.length] : hub;
          const aa = (i % 3 === 0) ? [lerp(a[0], 960, c), lerp(a[1], 540, c)] : hub;
          ctx.beginPath(); ctx.moveTo(aa[0], aa[1]); ctx.lineTo(lerp(aa[0], q[0], u), lerp(aa[1], q[1], u)); ctx.stroke();
          ctx.fillStyle = `rgba(217,119,87,${1 - c})`; ctx.beginPath(); ctx.arc(q[0], q[1], 5 * u, 0, 6.2832); ctx.fill();
        });
        ctx.fillStyle = `rgba(217,119,87,${1 - c * 0.5})`; ctx.beginPath(); ctx.arc(hub[0], hub[1], 8, 0, 6.2832); ctx.fill();
      }
    },
  });
})();
