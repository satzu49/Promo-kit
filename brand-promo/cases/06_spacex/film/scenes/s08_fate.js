// S08 18.674–20.674 — drum is back. 18.674 "But fate liked us that day." (C1, Musk, IAC 2017) → 19.174 Falcon 1 Flight 4 lifting off
// (SpaceX CC0) + "2008.09.28" (B4) + official line (B4, spacex.com/mission): "the first privately developed liquid fuel rocket to reach
// Earth orbit". The date is kept secondary (≤150 px): the climax reuses a giant "2008.09.28".
(() => {
  const T0 = 18.674, T1 = 20.674;
  const PHOTO = ['img/rocket/f1_flight4_launch.jpg', '52% 30%', 1.25];     // [src, object-position, base scale]
  const PUNCH = 1.5;                                                       // 20.174: punch-in on the beat
  scene({
    id: 's08', t0: T0, t1: T1, z: 8,
    build(el, S) {
      css(el, { background: '#000' });
      S.fate = h('div', { class: 'abs', style: { left: '0', top: '470px', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: '120px', lineHeight: '1', color: '#fff', whiteSpace: 'pre' } }, el, 'But fate liked us that day.');
      S.img = h('img', { class: 'abs', src: PHOTO[0], style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: PHOTO[1], transformOrigin: PHOTO[1], display: 'none' } }, el);
      S.grad = h('div', { class: 'abs', style: { left: '0', bottom: '0', width: '1920px', height: '520px', background: 'linear-gradient(0deg, rgba(0,0,0,0.85), rgba(0,0,0,0))', display: 'none' } }, el);
      S.cap = h('div', { class: 'abs', style: { left: '110px', bottom: '96px', color: '#fff', display: 'none' } }, el);
      S.date = h('div', { style: { fontFamily: F.cond, fontWeight: 700, fontSize: '140px', lineHeight: '1' } }, S.cap, '2008.09.28');
      S.l2 = h('div', { style: { fontFamily: F.cond, fontWeight: 600, fontSize: '54px', letterSpacing: '0.12em', marginTop: '14px' } }, S.cap, 'FALCON 1 · FLIGHT 4 · ORBIT');
      S.l3 = h('div', { style: { fontFamily: F.sans, fontWeight: 400, fontSize: '36px', marginTop: '14px', color: 'rgba(255,255,255,0.85)' } }, S.cap, '“the first privately developed liquid fuel rocket to reach Earth orbit” — SpaceX');
      el.appendChild(S.fate);                                              // v2: the line sits above the (now visible) photo
    },
    draw(lt, t, S) {
      const ph = lt >= 0.5;
      S.fate.style.display = ph ? 'none' : '';
      const fi = easeOutExpo(prog(lt, 0, 0.12)); S.fate.style.transform = `scale(${lerp(1.06, 1, fi)})`;
      [S.grad, S.cap].forEach((e) => { e.style.display = ph ? '' : 'none'; });
      S.img.style.display = '';
      S.img.style.filter = ph ? 'none' : `brightness(${lerp(0.12, 0.42, easeInQuad(lt / 0.5))})`;   // v2 build bar: rocket emerges from the dark
      if (!ph) { S.img.style.transform = `scale(${PHOTO[2] * (1.0 + 0.04 * lt)})`; return; }
      const sl = lt - 0.5, pz = lt >= PUNCH ? 1.18 : 1;
      S.img.style.transform = `translateY(${-90 * sl}px) scale(${PHOTO[2] * pz * (1 + 0.05 * sl)})`;
      S.l2.style.opacity = String(GLIDE(prog(lt, 0.75, 0.9)));
      S.l3.style.opacity = String(GLIDE(prog(lt, 1.0, 1.2)));
    },
  });
})();
