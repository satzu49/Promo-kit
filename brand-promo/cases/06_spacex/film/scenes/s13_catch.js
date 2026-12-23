// S13 30.674–32.674 — after the climax dive: the catches, one full-frame photo per beat, then 16th-note punch-ins.
//   30.674 F10 2024-10-13 Flight 5, SpaceX: "And on our first try, Mechazilla caught the booster." (Jurvetson CC BY 2.0)
//   31.174 F20 2026-11-14 Flight 15, SpaceX: "…Mechazilla's waiting arms, which closed to catch Starship for the very first time."
//          (photo "The catch of Ship 42 on Starship Flight 15", SpaceX CC BY 4.0)
//   31.674 IFT-5 ignition → 31.924 liftoff, then punch-ins every 0.125 s (Jurvetson CC BY 2.0)
(() => {
  const T0 = 30.674, T1 = 32.674;
  // [start, src, object-position, scale, date, quote, source]
  const SHOTS = [[0.0, 'img/starship/ift5_catch_mechazilla.jpg', '50% 32%', 1.04, '2024.10.13', '“…on our first try, Mechazilla caught the booster.”', '— SpaceX, Flight 5'],
    [0.5, 'img/extra/f15_catch_spacecom.jpg', '50% 40%', 1.0, '2026.11.14', '“…closed to catch Starship for the very first time.”', '— SpaceX, Flight 15'],
    [1.0, 'img/starship/ift5_ignition.jpg', '45% 55%', 1.05],
    [1.25, 'img/starship/ift5_liftoff.jpg', '50% 40%', 1.05],
    [1.375, 'img/starship/ift5_ignition.jpg', '50% 45%', 1.35],
    [1.5, 'img/starship/ift5_liftoff.jpg', '57% 58%', 1.45],
    [1.625, 'img/starship/ift5_ignition.jpg', '55% 45%', 1.7],
    [1.75, 'img/starship/ift5_liftoff.jpg', '57% 60%', 1.85],
    [1.875, 'img/starship/ift5_liftoff.jpg', '57% 62%', 2.3]];
  scene({
    id: 's13', t0: T0, t1: T1, z: 13,
    build(el, S) {
      css(el, { background: '#000' });
      S.imgs = SHOTS.map(([, src, pos]) => h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: pos, transformOrigin: pos, display: 'none' } }, el));
      S.grad = h('div', { class: 'abs', style: { left: '0', bottom: '0', width: '1920px', height: '480px', background: 'linear-gradient(0deg, rgba(0,0,0,0.85), rgba(0,0,0,0))' } }, el);
      S.cap = h('div', { class: 'abs', style: { left: '110px', bottom: '96px', color: '#fff' } }, el);
      S.date = h('div', { style: { fontFamily: F.cond, fontWeight: 700, fontSize: '120px', lineHeight: '1' } }, S.cap, '');
      S.quote = h('div', { style: { fontFamily: F.sans, fontWeight: 500, fontSize: '54px', marginTop: '16px' } }, S.cap, '');
      S.src = h('div', { style: { fontFamily: F.sans, fontWeight: 400, fontSize: '32px', marginTop: '10px', color: 'rgba(255,255,255,0.75)' } }, S.cap, '');
    },
    draw(lt, t, S) {
      let k = 0; SHOTS.forEach(([at], i) => { if (lt >= at) k = i; });
      const sl = lt - SHOTS[k][0];
      S.imgs.forEach((im, i) => { im.style.display = i === k ? '' : 'none'; });
      S.imgs[k].style.transform = `scale(${SHOTS[k][3] * (1 + 0.1 * sl)})`;
      const txt = !!SHOTS[k][4];
      S.grad.style.display = S.cap.style.display = txt ? '' : 'none';
      if (txt) {
        S.date.textContent = SHOTS[k][4]; S.quote.textContent = SHOTS[k][5]; S.src.textContent = SHOTS[k][6];
        const a = easeOutExpo(prog(sl, 0, 0.1)); S.cap.style.transform = `translateY(${(1 - a) * 18}px)`;
      }
    },
  });
})();
