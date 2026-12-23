// S01 0.000–2.674 — the DeepSeek logo owns frame 0 (brand promos show the logo first).
// Frame 0: big white whale + wordmark on DeepSeek blue. From 0.674 real material cuts in behind it on every beat
// (official homepage, Nature cover, V4 release page, GitHub org page) while the logo snaps big ↔ mid. Hard cut on the drum entry.
(() => {
  const T0 = 0, T1 = 2.674;
  // [start, source, logo width, image fit]
  const SHOTS = [[0, 'blue', 1240], [0.674, 'img/web_home.png', 900], [1.174, 'img/nature_cover.png', 1240], [1.674, 'img/web_v4news.png', 900], [2.174, 'img/web_github.png', 1240]];
  scene({
    id: 's01', t0: T0, t1: T1, z: 1,
    build(el, S) {
      css(el, { background: C.night });
      S.imgs = SHOTS.map(([at, n]) => n === 'blue' ? h('div', { class: 'abs', style: { inset: '0', background: C.blue } }, el)
        : h('img', { class: 'abs', src: n, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: n.includes('nature') ? '50% 4%' : '50% 20%', transformOrigin: '50% 50%' } }, el));
      S.shade = h('div', { class: 'abs', style: { inset: '0', background: C.blue, mixBlendMode: 'multiply' } }, el);
      S.shade2 = h('div', { class: 'abs', style: { inset: '0', background: 'rgba(11,15,30,0.28)' } }, el);
      S.logo = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, logoSVG(1000, '#fff'));
    },
    draw(lt, t, S) {
      let k = 0; SHOTS.forEach(([at], i) => { if (lt >= at) k = i; });
      S.imgs.forEach((im, i) => { im.style.display = i === k ? '' : 'none'; });
      const sl = lt - SHOTS[k][0];
      if (k > 0) S.imgs[k].style.transform = `scale(${1.04 + 0.08 * sl})`;
      S.shade.style.display = S.shade2.style.display = k === 0 ? 'none' : '';
      const prev = k > 0 ? SHOTS[k - 1][2] : SHOTS[0][2] * 0.92;
      const w = lerp(prev, SHOTS[k][2], easeOutExpo(prog(sl, 0, 0.07))) * (1 + (k === 0 ? 0.09 : 0.03) * sl);
      const s = w / 1000, hh = w * 23 / 143;
      S.logo.style.transform = `translate(${960 - w / 2}px, ${540 - hh / 2}px) scale(${s})`;
    },
  });
})();
