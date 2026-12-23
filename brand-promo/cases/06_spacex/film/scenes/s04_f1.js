// S04 6.674–8.674 — "SpaceX's first rocket: FALCON 1" over a real Falcon 1 photo (2006, on the pad before flight 1);
// at 7.674 Musk's own line, one word per 16th: "OK, we can afford three launches." (fact C3 — 2013 Google for Startups
// talk, quoted by CNBC 2021-11-30). English on screen.
(() => {
  const T0 = 6.674, T1 = 8.674;
  const PHOTO = ['img/rocket/f1_prelaunch_2006.jpg', '50% 50%'];   // swap-able: [src, object-position]
  const WORDS = [[1.0, 'OK,'], [1.125, 'we'], [1.25, 'can'], [1.375, 'afford'], [1.5, 'three'], [1.625, 'launches.']];
  scene({
    id: 's04', t0: T0, t1: T1, z: 4,
    build(el, S) {
      css(el, { background: '#000' });
      // photo as a full-height panel on the right, feathered into black on the left
      S.ph = h('img', { class: 'abs', src: PHOTO[0], style: { left: '1160px', top: '0', width: '760px', height: '1080px', objectFit: 'cover', objectPosition: PHOTO[1], transformOrigin: '60% 40%',
        webkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 34%)', maskImage: 'linear-gradient(90deg, transparent 0%, #000 34%)' } }, el);
      S.a = h('div', { class: 'abs', style: { left: '120px', top: '0', transformOrigin: '0 50%' } }, el);
      h('div', { style: { fontFamily: F.sans, fontWeight: 500, fontSize: '60px', color: 'rgba(255,255,255,0.75)', marginTop: '330px', letterSpacing: '0.02em' } }, S.a, 'SpaceX’s first rocket');
      h('div', { style: { fontFamily: F.cond, fontWeight: 700, fontSize: '260px', lineHeight: '1', color: '#fff', marginTop: '10px' } }, S.a, 'FALCON 1');
      S.q = h('div', { class: 'abs', style: { left: '120px', top: '300px', width: '1100px', fontFamily: F.sans, fontWeight: 600, fontSize: '124px', lineHeight: '1.12', color: '#fff' } }, el);
      S.spans = WORDS.map(([, w]) => h('span', { style: { display: 'inline-block', marginRight: '0.24em', transformOrigin: '0 80%', fontSize: w === 'three' ? '1.16em' : '1em', fontWeight: w === 'three' ? '800' : '600' } }, S.q, w));
      S.src = h('div', { class: 'abs', style: { left: '124px', top: '660px', fontFamily: F.sans, fontWeight: 500, fontSize: '40px', color: 'rgba(255,255,255,0.7)' } }, el, '— Elon Musk, 2013 (via CNBC)');
    },
    draw(lt, t, S) {
      const quote = lt >= 1.0;
      S.a.style.display = quote ? 'none' : '';
      S.q.style.display = S.src.style.display = quote ? '' : 'none';
      S.ph.style.transform = `scale(${1.02 + 0.05 * lt})`;
      S.ph.style.filter = quote ? 'brightness(0.45)' : 'none';
      if (!quote) { const k = easeOutExpo(prog(lt, 0, 0.14)); S.a.style.transform = `scale(${lerp(1.08, 1, k)})`; return; }
      S.spans.forEach((sp, i) => {
        const at = WORDS[i][0], on = lt >= at, u = easeOutBack(prog(lt, at, at + 0.1), 2);
        sp.style.visibility = on ? 'visible' : 'hidden';
        const big = WORDS[i][1] === 'three';
        sp.style.transform = `translateY(${(1 - clamp(u)) * 20}px) scale(${big ? lerp(1.15, 1, clamp(u)) : 1})`;
      });
      const s = GLIDE(prog(lt, 1.5, 1.7)); S.src.style.opacity = String(s);
    },
  });
})();
