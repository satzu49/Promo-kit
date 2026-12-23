// S07 16.674–18.674 — the quietest stretch of the music. Black screen; Musk's words (C1, IAC 2017, via CNBC 2018-03-06)
// appear one word per 8th note, calm, no motion: "That would have been it for SpaceX."
(() => {
  const T0 = 16.674, T1 = 18.674;
  const LINES = [['That', 'would', 'have', 'been', 'it'], ['for', 'SpaceX.']];
  scene({
    id: 's07', t0: T0, t1: T1, z: 7,
    build(el, S) {
      css(el, { background: '#000' });
      // v2: the quiet now lasts 4 s, so a very dim 2008 portrait sits behind the words (musk/m2008b, credits.json)
      S.ph = h('img', { class: 'abs', src: 'img/musk/m2008b.jpg', style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: '50% 30%', transformOrigin: '58% 35%', filter: 'brightness(0.26) saturate(0.5)' } }, el);
      S.words = [];
      LINES.forEach((ln, r) => {
        const row = h('div', { class: 'abs', style: { left: '0', top: `${370 + r * 150}px`, width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: '124px', lineHeight: '1', color: '#fff', whiteSpace: 'pre' } }, el);
        ln.forEach((w, i) => { S.words.push(h('span', { style: { display: 'inline-block', margin: '0 0.14em', opacity: '0' } }, row, w)); });
      });
      S.src = h('div', { class: 'abs', style: { left: '0', top: '720px', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 400, fontSize: '34px', color: 'rgba(255,255,255,0.7)', opacity: '0' } }, el, '— Elon Musk, IAC 2017');
    },
    draw(lt, t, S) {
      S.ph.style.transform = `scale(${1.04 + 0.05 * lt / 2})`;
      S.words.forEach((sp, i) => { const a = GLIDE(prog(lt, i * 0.25, i * 0.25 + 0.16)); sp.style.opacity = String(a); });
      S.src.style.opacity = String(GLIDE(prog(lt, 1.62, 1.85)) * 0.9);
    },
  });
})();
