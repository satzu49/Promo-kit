// S02 2.674–4.674 — word-lock flash: 16 cards × 0.125 s, the official SpaceX wordmark locked at the exact centre of every card.
// Real press headlines VERBATIM (research/facts.md H1–H12, h1 + publish date checked on the original pages) — the word
// "SpaceX" in each headline is replaced by the wordmark itself; short cards carry only real vehicle names. One rising
// trajectory line runs under all cards and shoots straight up at the end. All on-screen text in English.
(() => {
  const T0 = 2.674, T1 = 4.674, N = 16, STEP = (T1 - T0) / N;
  const K = '#000', W = '#fff', G5 = C.grey5;
  const LOGO_W = 'img/logo/spacex_logo_white.svg', LOGO_K = 'img/logo/spacex_logo_black.svg';   // viewBox 400×50
  // [bg, kind, text after the wordmark, source label, font px]   kind: news = headline, name = vehicle name, final = wordmark only
  const CARDS = [
    [K, 'news', ' Successfully Launches Falcon 1 Rocket Into Orbit', 'Space.com · 2008.09.29', 92],                       // H1
    [W, 'name', 'FALCON 1'],
    [G5, 'news', ' successfully landed its Falcon 9 rocket after launching it to space', 'The Verge · 2015.12.22', 86],    // H2
    [W, 'news', ' successfully lands its rocket on a floating drone ship for the first time', 'The Verge · 2016.04.08', 86], // H3
    [K, 'news', ' launches its powerful Falcon Heavy rocket for the first time', 'The Verge · 2018.02.06', 88],             // H4
    [W, 'news', ' successfully launches first 60 satellites in massive Starlink internet constellation', 'The Verge · 2019.05', 80], // H5
    [K, 'name', 'DRAGON'],
    [G5, 'news', ' launches two NASA astronauts to space for the first time in historic US mission', 'CNBC · 2020.05.30', 80],     // H6
    [K, 'news', '’s prototype Starship rocket reaches highest altitude yet but lands explosively on return attempt', 'CNBC · 2020.12.09', 76], // H7
    [W, 'news', ' lands Starship prototype for the first time — and then it blows up', 'The Verge · 2021.03.03', 86],     // H9
    [K, 'news', ' Starship rocket launches in historic test but explodes mid-flight', 'CNBC · 2023.04.20', 88],            // H10
    [W, 'name', 'STARLINK'],
    [G5, 'news', '’s Starship rocket completes fifth test flight, lands booster in dramatic catch', 'CNBC · 2024.10.13', 82],      // H11
    [K, 'name', 'STARSHIP'],
    [W, 'news', ' catches upper stage of Starship rocket in historic first', 'CNBC · 2026.11.14', 92],                     // H12
    [K, 'final'],
  ];
  scene({
    id: 's02', t0: T0, t1: T1, z: 2,
    build(el, S) {
      const isDark = (bg) => bg === K;
      S.cards = CARDS.map(([bg, kind, after, src, size]) => {
        const dark = isDark(bg), fg = dark ? '#fff' : C.ink, logo = dark ? LOGO_W : LOGO_K;
        const root = h('div', { class: 'abs', style: { inset: '0', background: bg, display: 'none', overflow: 'hidden' } }, el);
        if (kind === 'news') {
          // wordmark box = 0.9 em tall (letters ≈ 0.56 em, swoosh above) → 7.2 em wide; its centre sits on the frame centre
          const lw = 7.2 * size, L = 960 - lw / 2, LH = size * 1.18, top = 540 - LH / 2;
          const blk = h('div', { class: 'abs', style: { left: `${L}px`, top: `${top}px`, width: `${1820 - L}px`, fontFamily: F.sans, fontWeight: 600, fontSize: `${size}px`, lineHeight: `${LH}px`, color: fg } }, root);
          h('img', { src: logo, style: { display: 'inline-block', height: `${0.9 * size}px`, width: `${lw}px`, verticalAlign: `${-0.14 * size}px` } }, blk);
          h('span', {}, blk, after);
          h('div', { class: 'abs', style: { left: `${L}px`, top: `${top - 70}px`, fontFamily: F.sans, fontSize: '34px', fontWeight: 500, color: dark ? 'rgba(255,255,255,0.75)' : C.grey1, letterSpacing: '0.04em', whiteSpace: 'pre' } }, root,
            `<span style="display:inline-block;width:18px;height:18px;margin-right:14px;background:${dark ? '#fff' : C.ink};vertical-align:1px"></span>${src}`);
        } else if (kind === 'name') {
          h('img', { class: 'abs', src: logo, style: { left: `${960 - 440}px`, top: `${540 - 160}px`, width: '880px', height: '110px' } }, root);
          h('div', { class: 'abs', style: { left: '0', top: `${540 - 20}px`, width: '1920px', textAlign: 'center', fontFamily: F.cond, fontWeight: 700, fontSize: '230px', lineHeight: '1', color: fg, letterSpacing: '0.04em' } }, root, after);
        } else {
          h('img', { class: 'abs', src: logo, style: { left: `${960 - 760}px`, top: `${540 - 95}px`, width: '1520px', height: '190px' } }, root);
        }
        return { root, dark };
      });
      // the rising line under every card (one throughline for 16 fragments)
      S.cv = h('canvas', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0', zIndex: '5' } }, el);
      S.pts = [];
      for (let i = 0; i <= 60; i++) { const u = i / 60; S.pts.push([-20 + u * 1890, 1040 - 260 * Math.pow(u, 2.6)]); }   // head ends at x≈1870, right of every text block
    },
    draw(lt, t, S) {
      const i = Math.min(N - 1, Math.floor(lt / STEP + 1e-6)), u = (lt - i * STEP) / STEP;
      S.cards.forEach((c, k) => { c.root.style.display = k === i ? '' : 'none'; });
      const c = S.cards[i];
      c.root.style.transform = `scale(${i === N - 1 ? 1 + 0.02 * u : 1.0 + 0.03 * u})`;
      const ctx = S.cv.getContext('2d', { willReadFrequently: true });
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1920, 1080);
      if (i < N - 1) {
        const k = clamp(lt / ((N - 1) * STEP)) * (S.pts.length - 1);
        const spike = easeInQuad(prog(lt, (N - 2) * STEP, (N - 1) * STEP));   // last headline card: the line shoots straight up at the right edge
        ctx.strokeStyle = c.dark ? '#fff' : C.ink; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath();
        const kk = Math.floor(k);
        for (let j = 0; j <= kk; j++) { const [x, y] = S.pts[j]; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        const [x0, y0] = S.pts[kk], [x1, y1] = S.pts[Math.min(S.pts.length - 1, kk + 1)];
        let hx = lerp(x0, x1, k - kk), hy = lerp(y0, y1, k - kk);
        if (spike > 0) { ctx.lineTo(hx, hy); hx += 10 * spike; hy = lerp(hy, -120, spike); }
        ctx.lineTo(hx, hy); ctx.stroke();
        ctx.save(); ctx.fillStyle = c.dark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)';
        ctx.beginPath(); ctx.moveTo(S.pts[0][0], 1080);
        for (let j = 0; j <= kk; j++) ctx.lineTo(S.pts[j][0], S.pts[j][1]);
        ctx.lineTo(hx, hy); ctx.lineTo(hx, 1080); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(hx, hy, 22, 0, 6.2832); ctx.fill();
      }
    },
  });
})();
