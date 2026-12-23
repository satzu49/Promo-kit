// S01 0.000–2.674 — v2 (the dive moved to the opening): frame 0 is the full Grok
// lock-up (logo first: brand films open on the logo); it pushes and from 0.674 dives through the counter of the "o" into
// real SpaceX launch photography, which then cuts faster and faster (0.25 s → 0.125 s) into the drum entry at 2.674.
(() => {
  const T0 = 0, T1 = 2.674;
  const LW = 1500, U = LW / 88, LH = 33 * U;                 // lock-up at rest; px per logo unit
  const SHOTS = [[1.174, 'img/spacex/sx_13.jpg', '35% 45%', 1.0], [1.424, 'img/spacex/sx_05.jpg', '40% 45%', 1.05], [1.674, 'img/spacex/sx_06c.jpg', '62% 30%', 1.08], [1.924, 'img/spacex/sx_08.jpg', '50% 55%', 1.15],
    [2.174, 'img/spacex/sx_01.jpg', '35% 45%', 1.25], [2.299, 'img/spacex/sx_11c.jpg', '45% 50%', 1.2], [2.424, 'img/spacex/sx_07.jpg', '45% 35%', 1.3], [2.549, 'img/spacex/sx_14c.jpg', '50% 45%', 1.3]];
  scene({
    id: 's01', t0: T0, t1: T1, z: 1,
    build(el, S) {
      css(el, { background: '#000' });
      S.win = h('img', { class: 'abs', src: SHOTS[0][1], style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: SHOTS[0][2], transformOrigin: '0 0', clipPath: 'ellipse(0px 0px at 0px 0px)' } }, el);
      S.logo = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, grokLogoSVG(LW, '#fff'));
      S.shots = SHOTS.map(([, src, pos]) => h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: pos, transformOrigin: pos, display: 'none' } }, el));
    },
    draw(lt, t, S) {
      const cutting = lt >= SHOTS[0][0];
      S.logo.style.display = S.win.style.display = cutting ? 'none' : '';
      if (cutting) {
        let k = 0; SHOTS.forEach(([at], i) => { if (lt >= at) k = i; });
        const sl = lt - SHOTS[k][0];
        S.shots.forEach((im, i) => { im.style.display = i === k ? '' : 'none'; });
        S.shots[k].style.transform = `translateY(${-110 * sl}px) scale(${SHOTS[k][3] * (1 + 0.12 * sl)})`;   // drift up: climbing
        return;
      }
      S.shots.forEach((im) => { im.style.display = 'none'; });
      // logo: visible from frame 0, accelerating push, then dive through the o (0.674 → 1.174)
      const push = easeInQuad(prog(lt, 0.0, 0.674));
      const dive = easeInExpo(prog(lt, 0.674, 1.174));
      const sc0 = lerp(1, 1.45, push), sc = sc0 * lerp(1, 34, dive);
      const ax = O_HOLE.cx * U, ay = O_HOLE.cy * U;                    // o counter centre inside the lock-up (px)
      const restX = 960 - (LW / 2) * sc0 + ax * sc0, restY = 540 - (LH / 2) * sc0 + ay * sc0;
      const m = 0.45 * push + 0.55 * easeInOutCubic(prog(lt, 0.674, 1.0));   // centre the hole early so the white stroke never piles up on one side
      const cx = lerp(restX, 960, m), cy = lerp(restY, 540, m);
      S.logo.style.transform = `translate(${cx - ax * sc}px, ${cy - ay * sc}px) scale(${sc})`;
      // window in the counter: opens just before the dive, portal grows to full frame, always covers the hole
      const hx = (O_HOLE.rx + 0.7) * U, hy = (O_HOLE.ry + 0.7) * U;
      const open = easeOutCubic(prog(lt, 0.5, 0.674));
      const fx = lerp(cx, 960, dive), fy = lerp(cy, 540, dive);
      const top = Math.max(cy - hy * sc, 0), bot = Math.min(cy + hy * sc, 1080), lft = Math.max(cx - hx * sc, 0), rgt = Math.min(cx + hx * sc, 1920);
      const need = Math.max((fy - top) / 540, (bot - fy) / 540, (fx - lft) / 960, (rgt - fx) / 960);
      const fs = Math.max(lerp(0.5, 1, dive), need);
      S.win.style.transform = `translate(${fx - 960 * fs}px, ${fy - 540 * fs}px) scale(${fs})`;
      const lx = 960 + (cx - fx) / fs, ly = 540 + (cy - fy) / fs;
      S.win.style.clipPath = open > 0 ? `ellipse(${hx * sc * open / fs}px ${hy * sc * open / fs}px at ${lx}px ${ly}px)` : 'ellipse(0px 0px at 0px 0px)';
    },
  });
})();
