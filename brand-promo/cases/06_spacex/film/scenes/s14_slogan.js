// S14 32.674–36.674 — SpaceX's own line, one word per beat (fact A2, spacex.com homepage: "Making life multiplanetary"),
// then the line settles in two rows and an arc opens underneath with real Starship photos, one per beat.
(() => {
  const T0 = 32.674, T1 = 36.674;
  const WORDS = [[0, 'MAKING', 380], [0.5, 'LIFE', 440], [1.0, 'MULTIPLANETARY', 236]];
  // [src, objectPosition, zoom, top offset px] — tuned so the arc (y 560–1080) frames the best band of each photo
  const REV = [['img/starship/starship_before_ift5.jpg', '50% 50%', 1.1, -40], ['img/starship/sn9_sunset.jpg', '30% 82%', 1.05, 40], ['img/starship/booster_full_stack_2023.jpg', '30% 50%', 1.2, 200],
    ['img/starship/superheavy_static_2023.jpg', '50% 100%', 1.1, -140], ['img/starship/tower_booster.jpg', '50% 74%', 1.05, -60]];
  const ARC = (o) => `M0,${700 + o} Q960,${560 + o} 1920,${700 + o}`;
  scene({
    id: 's14', t0: T0, t1: T1, z: 14,
    build(el, S) {
      css(el, { background: '#000' });
      S.box = h('div', { class: 'abs', style: { inset: '0', overflow: 'hidden' } }, el);   // the arc clip lives on the box, so zooming a photo never moves the arc
      S.revs = REV.map(([src, pos, , top]) => h('img', { class: 'abs', src, style: { left: '0', top: `${top}px`, width: '1920px', height: `${1080 + Math.max(0, -top) + 60}px`, objectFit: 'cover', objectPosition: pos, transformOrigin: '50% 40%', display: 'none' } }, S.box));   // photo centre sits in the arc (y≈840)
      S.edge = h('svg', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.edgeP = h('path', { fill: 'none', stroke: '#fff', 'stroke-width': '4' }, S.edge);
      S.one = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', textAlign: 'center', fontFamily: F.cond, fontWeight: 700, lineHeight: '1', color: '#fff', whiteSpace: 'pre' } }, el);
      S.two = h('div', { class: 'abs', style: { left: '0', top: '96px', width: '1920px', textAlign: 'center', fontFamily: F.cond, fontWeight: 700, lineHeight: '0.98', fontSize: '196px', color: '#fff', whiteSpace: 'pre', display: 'none' } }, el, 'MAKING LIFE\nMULTIPLANETARY');
    },
    draw(lt, t, S) {
      const full = lt >= 1.5;
      let wi = 0; WORDS.forEach(([at], i) => { if (lt >= at) wi = i; });
      S.one.style.display = full ? 'none' : ''; S.two.style.display = full ? '' : 'none';
      if (!full) {
        const [at, w, fs] = WORDS[wi], u = easeOutBack(prog(lt, at, at + 0.12), 2);
        S.one.textContent = w; S.one.style.fontSize = fs + 'px';
        S.one.style.transform = `translateY(${540 - fs / 2 + (1 - clamp(u)) * 26}px) scale(${lerp(0.9, 1, u)})`;
      } else {
        const s2 = SNAP(prog(lt, 1.5, 1.72));
        S.two.style.transform = `translateY(${(1 - s2) * 150}px) scale(${lerp(1.1, 1, s2) * (1 + 0.025 * (lt - 1.5))})`; S.two.style.transformOrigin = '960px 0';
      }
      // arc reveal from 1.5 s; one photo per beat
      const rise = easeOutCubic(prog(lt, 1.5, 1.72)), off = (1 - rise) * 520;
      S.box.style.clipPath = `path('${ARC(off)} L1920,1080 L0,1080 Z')`;
      const k = Math.floor(Math.max(0, lt - 1.5) / 0.5);
      S.revs.forEach((im, i) => { const on = full && i === Math.min(k, REV.length - 1); im.style.display = on ? '' : 'none'; if (on) im.style.transform = `scale(${REV[i][2] * (1 + 0.06 * ((lt - 1.5) % 0.5) / 0.5)})`; });
      S.edgeP.setAttribute('d', full ? ARC(off) : '');
    },
  });
})();
