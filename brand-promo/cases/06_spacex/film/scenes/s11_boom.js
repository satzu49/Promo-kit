// S11 26.674–28.674 — the second failure: Starship prototypes blowing up, cuts accelerating 0.5 → 0.25 → 0.125, finishing on Musk
// standing in the SN8 wreckage (Steve Jurvetson, CC BY 2.0, "Elon & The Starship", 2020). Real headline stamps (exact titles):
//   H7 CNBC 2020-12-09 (SN8) · H8 CNBC 2021-02-02 (SN9) · H9 The Verge 2021-03-03 (SN10) · H10 CNBC 2023-04-20 (Flight 1); each over its own fireball (img/extra, news webcast frames)
// Captions: "SN8 · 2020.12" (F-a, SN8 flew 2020-12-09) and "FLIGHT 1 · 2023.04" (F-b Flight 1, 2023-04-20).
(() => {
  const T0 = 26.674, T1 = 28.674;
  // [start, src, object-position, base scale, caption]
  const SHOTS = [[0.0, 'img/starship/sn8_launch_spi.jpg', '50% 28%', 2.6, 'SN8 · 2020.12'],
    [0.5, 'img/extra/sn8_impact_cnbc.jpg', '50% 50%', 1.05, 'SN8 · 2020.12'],
    [0.75, 'img/extra/sn9_impact_cnbc.jpg', '50% 50%', 1.1, 'SN9 · 2021.02'],
    [1.0, 'img/extra/sn10_fireball_spacecom.jpg', '40% 50%', 1.08, 'SN10 · 2021.03'],
    [1.25, 'img/extra/ift1_cnbc_e.jpg', '50% 45%', 1.1, 'FLIGHT 1 · 2023.04'],
    [1.375, 'img/extra/ift1_cnbc_e.jpg', '50% 40%', 1.45, 'FLIGHT 1 · 2023.04'],
    [1.5, 'img/starship/sn8_elon_wreckage.jpg', '60% 55%', 1.0, '']];
  // [start, end, headline (exact), key phrase to highlight, outlet · date]
  const HEADS = [[0.0, 0.75, "SpaceX's prototype Starship rocket reaches highest altitude yet but lands explosively on return attempt", 'lands explosively', 'CNBC · 2020.12.09'],
    [0.75, 1.0, "SpaceX's Starship prototype again explodes on landing attempt after successful launch", 'again explodes', 'CNBC · 2021.02.02'],
    [1.0, 1.25, 'SpaceX lands Starship prototype for the first time — and then it blows up', 'and then it blows up', 'THE VERGE · 2021.03.03'],
    [1.25, 1.5, 'SpaceX Starship rocket launches in historic test but explodes mid-flight', 'explodes mid-flight', 'CNBC · 2023.04.20']];
  scene({
    id: 's11', t0: T0, t1: T1, z: 11,
    build(el, S) {
      css(el, { background: '#000' });
      S.imgs = SHOTS.map(([, src, pos]) => h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: pos, transformOrigin: pos, display: 'none' } }, el));
      S.grad = h('div', { class: 'abs', style: { left: '0', bottom: '0', width: '1920px', height: '360px', background: 'linear-gradient(0deg, rgba(0,0,0,0.8), rgba(0,0,0,0))' } }, el);
      S.cap = h('div', { class: 'abs', style: { left: '110px', bottom: '96px', fontFamily: F.cond, fontWeight: 700, fontSize: '96px', lineHeight: '1', color: '#fff' } }, el, '');
      S.heads = HEADS.map(([, , txt, key, meta]) => {
        const card = h('div', { class: 'abs', style: { right: '110px', bottom: '96px', width: '940px', background: '#fff', color: '#000', padding: '26px 34px 22px', transformOrigin: '100% 100%', display: 'none' } }, el);
        const i = txt.indexOf(key);
        const p = h('div', { style: { fontFamily: F.sans, fontWeight: 600, fontSize: '44px', lineHeight: '1.16' } }, card);
        p.appendChild(document.createTextNode(txt.slice(0, i)));
        h('span', { style: { background: '#000', color: '#fff', padding: '0 8px' } }, p, key);
        p.appendChild(document.createTextNode(txt.slice(i + key.length)));
        h('div', { style: { fontFamily: F.cond, fontWeight: 600, fontSize: '28px', letterSpacing: '0.14em', marginTop: '12px', color: '#444' } }, card, meta);
        return card;
      });
    },
    draw(lt, t, S) {
      let k = 0; SHOTS.forEach(([at], i) => { if (lt >= at) k = i; });
      const sl = lt - SHOTS[k][0], last = k === SHOTS.length - 1;
      S.imgs.forEach((im, i) => { im.style.display = i === k ? '' : 'none'; });
      S.imgs[k].style.transform = last ? `scale(${1 + 0.06 * sl})` : `scale(${SHOTS[k][3] * (1 + 0.12 * sl)})`;
      S.cap.textContent = SHOTS[k][4];
      S.grad.style.display = SHOTS[k][4] ? '' : 'none';
      HEADS.forEach(([a, b], i) => {
        const on = lt >= a && lt < b; S.heads[i].style.display = on ? '' : 'none';
        if (on) { const s = easeOutExpo(prog(lt, a, a + 0.1)); S.heads[i].style.transform = `scale(${lerp(1.08, 1, s)})`; }
      });
    },
  });
})();
