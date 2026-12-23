// S03 4.674–6.674 — brand reveal. The SpaceX X mark (official SVG, public domain) slams in; on the next beat the wordmark
// builds one letter per 16th (S P A C E X, then the swoosh shoots out), and on 6.174 "FOUNDED IN 2002" (fact A1:
// "SpaceX was founded in 2002 …"). Black and white only.
(() => {
  const T0 = 4.674, T1 = 6.674;
  const X_MARK = 'img/logo/spacex_x.svg', WORDMARK = 'img/logo/spacex_logo_white.svg';   // X mark is black → inverted to white
  const WW = 1300, WH = WW / 8;                               // wordmark size on screen (viewBox 400×50)
  // right edge of each letter in viewBox units (S P A C E X), then the end of the swoosh
  const EDGES = [[0.5, 47], [0.625, 104], [0.75, 155], [0.875, 208], [1.0, 262], [1.125, 331]];
  scene({
    id: 's03', t0: T0, t1: T1, z: 3,
    build(el, S) {
      css(el, { background: '#000' });
      S.x = h('img', { class: 'abs', src: X_MARK, style: { left: `${960 - 560}px`, top: `${540 - 214}px`, width: '1120px', height: '428px', filter: 'invert(1)', transformOrigin: '50% 50%' } }, el);
      S.grp = h('div', { class: 'abs', style: { inset: '0', transformOrigin: '960px 540px' } }, el);
      S.wm = h('img', { class: 'abs', src: WORDMARK, style: { left: `${960 - WW / 2}px`, top: `${420 - WH / 2}px`, width: `${WW}px`, height: `${WH}px` } }, S.grp);
      S.lab = h('div', { class: 'abs', style: { left: '0', top: '590px', width: '1920px', textAlign: 'center', fontFamily: F.cond, fontWeight: 600, fontSize: '54px', letterSpacing: '0.32em', color: 'rgba(255,255,255,0.72)' } }, S.grp, 'FOUNDED IN');
      S.yr = h('div', { class: 'abs', style: { left: '0', top: '650px', width: '1920px', textAlign: 'center', fontFamily: F.cond, fontWeight: 700, fontSize: '230px', lineHeight: '1', color: '#fff' } }, S.grp, '2002');
    },
    draw(lt, t, S) {
      const xOn = lt < 0.5;
      S.x.style.display = xOn ? '' : 'none'; S.grp.style.display = xOn ? 'none' : '';
      if (xOn) { const k = easeOutExpo(prog(lt, 0, 0.15)); S.x.style.transform = `scale(${lerp(1.25, 1, k) * (1 + 0.05 * lt)})`; return; }
      // letters one per 16th, swoosh shoots out after the X
      let edge = 0; EDGES.forEach(([at, e]) => { if (lt >= at) edge = e; });
      if (lt >= 1.125) edge = lerp(331, 400, easeOutCubic(prog(lt, 1.125, 1.3)));
      S.wm.style.clipPath = `inset(0 ${(100 - edge / 4).toFixed(2)}% 0 0)`;
      const r = easeOutExpo(prog(lt, 1.5, 1.65));
      S.lab.style.opacity = S.yr.style.opacity = String(r);
      S.lab.style.transform = `translateY(${(1 - r) * 30}px)`; S.yr.style.transform = `translateY(${(1 - r) * 60}px) scale(${lerp(1.08, 1, r)})`;
      S.grp.style.transform = `scale(${1 + 0.025 * (lt - 0.5)})`;
    },
  });
})();
