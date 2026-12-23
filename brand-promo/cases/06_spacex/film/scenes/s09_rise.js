// S09 20.674–22.674 — the comeback, one milestone per beat (captions from facts.md):
//   20.674 D1  2008-12-23 NASA CRS: "NASA has ordered … 12 flights" (photo: CRS-9, a NASA cargo flight, SpaceX CC0)
//   21.174 E4  2015-12-21 "the first-ever orbital class rocket landing" (ORBCOMM-2, SpaceX CC0)
//   21.674 E8  2018-02-06 Falcon Heavy first flight, "successfully landing 2 of its 3 boosters" (side boosters, SpaceX CC0)
//   22.174 E9/H6 2020-05-30 Demo-2: "launches two NASA astronauts to space for the first time" (NASA/Joel Kowsky, PD)
(() => {
  const T0 = 20.674, T1 = 22.674;
  const SHOTS = [[0.0, 'img/rocket/f9_crs9_night_2016.jpg', '40% 50%', 1.06, '2008.12', 'NASA ORDERS 12 CARGO FLIGHTS'],
    [0.5, 'img/rocket/f9_orbcomm2_landing_a.jpg', '50% 50%', 1.06, '2015.12.21', 'FIRST ORBITAL-CLASS ROCKET LANDING'],
    [1.0, 'img/rocket/fh_side_boosters_landing_2018.jpg', '40% 45%', 1.06, '2018.02.06', 'FALCON HEAVY · TWIN BOOSTERS LAND'],
    [1.5, 'img/rocket/demo2_launch_kowsky.jpg', '30% 40%', 1.08, '2020.05.30', 'FIRST ASTRONAUTS TO SPACE']];
  scene({
    id: 's09', t0: T0, t1: T1, z: 9,
    build(el, S) {
      css(el, { background: '#000' });
      S.imgs = SHOTS.map(([, src, pos]) => h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: pos, transformOrigin: pos, display: 'none' } }, el));
      h('div', { class: 'abs', style: { left: '0', bottom: '0', width: '1920px', height: '460px', background: 'linear-gradient(0deg, rgba(0,0,0,0.85), rgba(0,0,0,0))' } }, el);
      S.cap = h('div', { class: 'abs', style: { left: '110px', bottom: '96px', color: '#fff' } }, el);
      S.date = h('div', { style: { fontFamily: F.cond, fontWeight: 700, fontSize: '130px', lineHeight: '1' } }, S.cap, '');
      S.line = h('div', { style: { fontFamily: F.cond, fontWeight: 600, fontSize: '56px', letterSpacing: '0.1em', marginTop: '14px' } }, S.cap, '');
    },
    draw(lt, t, S) {
      let k = 0; SHOTS.forEach(([at], i) => { if (lt >= at) k = i; });
      const sl = lt - SHOTS[k][0];
      S.imgs.forEach((im, i) => { im.style.display = i === k ? '' : 'none'; });
      S.imgs[k].style.transform = `scale(${SHOTS[k][3] * (1 + 0.12 * sl)})`;
      S.date.textContent = SHOTS[k][4]; S.line.textContent = SHOTS[k][5];
      const a = easeOutExpo(prog(sl, 0, 0.1)); S.cap.style.transform = `translateY(${(1 - a) * 18}px)`;
    },
  });
})();
