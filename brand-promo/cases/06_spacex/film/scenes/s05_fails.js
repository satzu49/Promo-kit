// S05 8.674–14.674 — Falcon 1's first three flights, one per bar, each 2 s, escalating (FAILED grows each time).
//   B1 2006.03.24 failed — fire after liftoff (fact B1: fuel leak fire, came down ~34 s after liftoff)
//   B2 2007.03.21 failed — reached space, not orbit (fact B2: second-stage roll control, lost at ~300 km)
//   B3 2008.08    failed — stages collided at separation (fact B3: first-stage residual thrust hit the second stage;
//                  date is 08-02 US / 08-03 UTC, so shown as "2008.08")
// English on screen. Images are top-level consts so they can be swapped.
(() => {
  const T0 = 8.674, T1 = 14.674;
  // [src, object-position, zoom, zoom origin] — B1: photo of the 2006 flight-1 webcast on a monitor, cropped to the video window
  const IMG_B1 = ['img/extra/f1_flight1_fire_nbc.jpg', '40% 50%', 1.0, '40% 55%'];   // NBC News: fire at the engine during ascent, 2006-03-24
  const IMG_B3 = ['img/extra/f1_flight3_liftoff_c.jpg', '50% 45%', 1.0, '45% 50%'];   // Flight 3 liftoff, 2008-08-02
  const FLIGHTS = [['FLIGHT 1', '2006.03.24', 'Fire after liftoff'], ['FLIGHT 2', '2007.03.21', 'Reached space. Not orbit.'], ['FLIGHT 3', '2008.08', 'Stages collided at separation']];
  const shake = (lt, at, a) => (lt < at ? 0 : a * Math.sin((lt - at) * 95) * Math.exp(-(lt - at) * 12));
  scene({
    id: 's05', t0: T0, t1: T1, z: 5,
    build(el, S) {
      css(el, { background: '#000' });
      const img = (spec) => h('img', { class: 'abs', src: spec[0], style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: spec[1], transformOrigin: spec[3], display: 'none' } }, el);
      S.p1 = img(IMG_B1); S.p3 = img(IMG_B3);
      S.bg = h('div', { class: 'abs', style: { inset: '0', background: '#fff', display: 'none' } }, el);
      // big title: FLIGHT n + date
      S.title = h('div', { class: 'abs', style: { left: '120px', top: '300px', transformOrigin: '0 50%', whiteSpace: 'nowrap' } }, el);
      S.tN = h('div', { style: { fontFamily: F.cond, fontWeight: 700, fontSize: '250px', lineHeight: '1' } }, S.title, '');
      S.tD = h('div', { style: { fontFamily: F.cond, fontWeight: 600, fontSize: '120px', lineHeight: '1', marginTop: '18px' } }, S.title, '');
      // small tag top-left once the shot has moved on
      S.tag = h('div', { class: 'abs', style: { left: '120px', top: '96px', fontFamily: F.cond, fontWeight: 600, fontSize: '56px', letterSpacing: '0.06em' } }, el, '');
      // B2 text visual
      S.b2 = h('div', { class: 'abs', style: { left: '0', top: '330px', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: '150px', lineHeight: '1.2', color: '#fff' } }, el);
      S.b2a = h('div', {}, S.b2, 'Reached space.'); S.b2b = h('div', {}, S.b2, 'Not orbit.');
      S.fail = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', textAlign: 'center', fontFamily: F.cond, fontWeight: 700, lineHeight: '1', letterSpacing: '0.04em', transformOrigin: '960px 50%' } }, el, 'FAILED');
      S.cause = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: '76px' } }, el, '');
      S.flash = h('div', { class: 'abs', style: { inset: '0', background: '#fff', display: 'none' } }, el);
    },
    draw(lt, t, S) {
      const b = Math.min(2, Math.floor(lt / 2)), l = lt - 2 * b;          // block index, local time inside the block
      const [nm, dt, cause] = FLIGHTS[b];
      const hide = (...es) => es.forEach((e) => { e.style.display = 'none'; }), show = (...es) => es.forEach((e) => { e.style.display = ''; });
      hide(S.p1, S.p3, S.bg, S.title, S.tag, S.b2, S.fail, S.cause, S.flash);
      S.p1.style.filter = S.p3.style.filter = 'none';
      const ink = (c) => { S.tN.style.color = c; S.tD.style.color = c === '#fff' ? 'rgba(255,255,255,0.75)' : C.grey1; S.tag.style.color = c; S.fail.style.color = c; S.cause.style.color = c; };
      S.title.style.left = '120px'; S.tN.style.fontSize = '250px'; S.title.style.textShadow = 'none';
      S.tN.textContent = nm; S.tD.textContent = dt; S.tag.textContent = `${nm} · ${dt}`; S.cause.textContent = cause;
      const slam = (at, k0 = 1.1) => { const k = easeOutExpo(prog(l, at, at + 0.12)); return lerp(k0, 1, k); };
      const failAt = (size, at, y, amp) => {
        show(S.fail); S.fail.style.fontSize = `${size}px`;
        S.fail.style.transform = `translate(${shake(l, at, amp)}px, ${y}px) scale(${slam(at, 1.28)})`;
      };
      if (b === 0) {
        ink('#fff');
        if (l < 0.5) { show(S.title); S.title.style.transform = `scale(${slam(0)})`; S.tD.style.visibility = l >= 1 / 6 ? 'visible' : 'hidden'; return; }
        show(S.p1, S.tag); S.p1.style.transform = `scale(${IMG_B1[2] * (1 + 0.04 * (l - 0.5))})`;
        if (l >= 1.0) { S.p1.style.filter = 'brightness(0.42)'; failAt(300, 1.0, 330, 10); }
        if (l >= 1.5) { show(S.cause); S.cause.style.top = '700px'; S.cause.style.opacity = String(GLIDE(prog(l, 1.5, 1.65))); }
        return;
      }
      if (b === 1) {
        if (l < 0.5) { show(S.bg, S.title); ink(C.ink); S.title.style.transform = `scale(${slam(0)})`; S.tD.style.visibility = l >= 1 / 6 ? 'visible' : 'hidden'; return; }
        if (l < 1.0) { ink('#fff'); show(S.b2); S.b2b.style.visibility = l >= 0.75 ? 'visible' : 'hidden'; S.b2.style.transform = `scale(${1 + 0.03 * (l - 0.5)})`; return; }
        show(S.bg, S.tag); ink(C.ink);                                   // invert: white screen, black FAILED
        failAt(400, 1.0, 290, 16);
        if (l >= 1.5) { show(S.cause); S.cause.style.top = '730px'; S.cause.style.opacity = String(GLIDE(prog(l, 1.5, 1.65))); }
        return;
      }
      // b === 2: photo, punch-ins on 8ths, white flash, the biggest FAILED
      ink('#fff');
      show(S.p3);
      const zs = [1.0, 1.12, 1.26, 1.42]; const zi = Math.min(3, Math.floor(l / 0.25));
      S.p3.style.transform = `scale(${(l < 1.0 ? zs[zi] : 1.42) * (1 + 0.03 * (l % 0.25))})`;
      if (l < 1.0) { show(S.title); S.title.style.left = '110px'; S.tN.style.fontSize = '180px'; S.title.style.textShadow = '0 6px 40px rgba(0,0,0,0.55)'; S.title.style.transform = `scale(${slam(0)})`; S.tD.style.visibility = l >= 0.125 ? 'visible' : 'hidden'; return; }   // left half is empty sky; the rocket stands at frame centre
      if (l < 1.0 + 1 / 30) { show(S.flash); return; }                   // one white frame on the hit
      show(S.tag); S.p3.style.filter = 'brightness(0.34)';
      failAt(520, 1.0, 250, 24);
      if (l >= 1.5) { show(S.cause); S.cause.style.top = '790px'; S.cause.style.opacity = String(GLIDE(prog(l, 1.5, 1.65))); }
    },
  });
})();
