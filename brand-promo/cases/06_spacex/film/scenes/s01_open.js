// S01 0.000–2.674 — frame 0 is the SpaceX wordmark (official SVG, public domain). From 0.174 Elon Musk's face, childhood → 2026,
// one photo per slot (2006+ from Wikimedia Commons "Elon Musk in YYYY" categories; childhood–2000 from news pages in img/extra, year as stated by the source), each scaled so
// the face sits at the same place and size — the man ages in place while the cuts speed up into the drop at 2.674.
// The wordmark stays on as a lower third. Faces: img/musk/faces.json (centre %, face height % of image height).
(() => {
  const T0 = 0, T1 = 6.674;   // v2: pickup + 3 bars (young photos 1 s each, then 0.5, then 0.25 into the drop at 6.674)
  const FACE = { x: 960, y: 455, h: 400 };                 // where every face lands (px) and its height
  // [at, image, w, h, face cx %, cy %, face height %, label] — labels are the year the SOURCE states (childhood photo: none stated → no label)
  const SHOTS = [[0.674, 'extra/young_child_guardian_left_c', 620, 960, 62.2, 45.4, 46.0, ''], [1.674, 'extra/young_1989_bday_c', 710, 604, 45.5, 32.8, 22.5, '1989'],
    [2.674, 'extra/young_upenn_tatler', 1280, 870, 48.2, 34.0, 20.9, '1990s'], [3.674, 'extra/young_2000_paypal_money', 2000, 1275, 75.0, 45.0, 31.7, 'c. 2000'],
    [4.174, 'musk/m2006', 1843, 1445, 36.3, 20.5, 15.5, '2006'], [4.674, 'musk/m2008a', 1920, 1355, 41.9, 34.8, 40.0, '2008'], [5.174, 'musk/m2011', 1920, 3095, 51.7, 40.5, 38.8, '2011'],
    [5.674, 'musk/m2015', 1011, 1484, 55.5, 37.6, 47.1, '2015'], [5.924, 'musk/m2018', 1666, 2500, 48.1, 25.7, 22.0, '2018'], [6.174, 'musk/m2024c', 640, 867, 42.0, 29.4, 28.0, '2024'],
    [6.424, 'musk/m2026', 1586, 2114, 50.7, 24.7, 27.7, '2026']];
  scene({
    id: 's01', t0: T0, t1: T1, z: 1,
    build(el, S) {
      css(el, { background: '#000' });
      S.items = SHOTS.map(([, id, w, hh, cx, cy, fh]) => {
        const box = h('div', { class: 'abs', style: { inset: '0', display: 'none', overflow: 'hidden' } }, el);
        // soft fill behind (same photo, cover + blur) so narrow portraits never show black bars
        h('img', { class: 'abs', src: `img/${id}.jpg`, style: { left: '-60px', top: '-60px', width: '2040px', height: '1200px', objectFit: 'cover', filter: 'blur(36px) brightness(0.45)' } }, box);
        const k = FACE.h / (fh / 100 * hh), W = w * k, Hh = hh * k;
        const L = FACE.x - cx / 100 * W, T = FACE.y - cy / 100 * Hh;
        // feather any edge that falls inside the frame so narrow portraits melt into the blurred fill instead of reading as a card
        const fx = (e) => (e ? '0' : '1'), mL = L > 0, mR = L + W < 1920, mT = T > 0;
        const mask = `linear-gradient(90deg, rgba(0,0,0,${fx(mL)}) 0%, #000 ${mL ? 16 : 0}%, #000 ${mR ? 84 : 100}%, rgba(0,0,0,${fx(mR)}) 100%)` + (mT ? `, linear-gradient(180deg, transparent 0%, #000 12%)` : '');
        const im = h('img', { class: 'abs', src: `img/${id}.jpg`, style: { left: `${L}px`, top: `${T}px`, width: `${W}px`, height: `${Hh}px`, transformOrigin: `${cx / 100 * W}px ${cy / 100 * Hh}px`, webkitMaskImage: mask, maskImage: mask, webkitMaskComposite: mT ? 'source-in' : '', maskComposite: mT ? 'intersect' : '' } }, box);
        return { box, im };
      });
      S.grad = h('div', { class: 'abs', style: { left: '0', bottom: '0', width: '1920px', height: '420px', background: 'linear-gradient(0deg, rgba(0,0,0,0.85), rgba(0,0,0,0))' } }, el);
      S.year = h('div', { class: 'abs', style: { left: '110px', bottom: '84px', fontFamily: F.cond, fontWeight: 700, fontSize: '150px', lineHeight: '1', color: '#fff' } }, el, '');
      S.logo = h('img', { class: 'abs', src: 'img/logo/spacex_logo_white.svg', style: { left: '0', top: '0', width: '1200px', transformOrigin: '0 0' } }, el);
    },
    draw(lt, t, S) {
      let k = -1; SHOTS.forEach(([at], i) => { if (lt >= at) k = i; });
      S.items.forEach((it, i) => { it.box.style.display = i === k ? '' : 'none'; });
      if (k >= 0) { const sl = lt - SHOTS[k][0]; S.items[k].im.style.transform = `scale(${1 + 0.06 * sl})`; }
      S.grad.style.display = S.year.style.display = k >= 0 ? '' : 'none';
      S.year.textContent = k >= 0 ? SHOTS[k][7] : '';
      // wordmark: big and centred on frame 0, snaps to the lower third on the first photo
      const big = k < 0, w = big ? 1200 : 560, ar = 50 / 400;
      const x = big ? 960 - w / 2 : 1920 - 110 - w, y = big ? 540 - (w * ar) / 2 : 1080 - 96 - w * ar;
      S.logo.style.width = `${w}px`; S.logo.style.transform = `translate(${x}px, ${y}px)`;
    },
  });
})();
