// DEMO S01 0–2.674 — frame 0 = the logo (placeholder wordmark: replace with the brand's official SVG), then one word per beat.
// Shows: frame-0 logo, word slam on the beat (easeOutBack), the 16th-grid rule.
(() => {
  const T0 = 0, T1 = bar(1);
  const WORDS = [[beat(1), 'FROM'], [beat(2), 'A THOUGHT'], [beat(3), 'TO A'], [beat(4), 'THING']];
  scene({
    id: 's01', t0: T0, t1: T1, z: 1,
    build(el, S) {
      css(el, { background: C.black });
      S.logo = h('div', { class: 'abs', style: { left: '0', top: '470px', width: '1920px', textAlign: 'center', fontFamily: F.cond, fontWeight: 700, fontSize: '140px', letterSpacing: '0.3em', color: '#fff' } }, el, 'BRAND');
      S.word = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', textAlign: 'center', fontFamily: F.cond, fontWeight: 700, fontSize: '300px', lineHeight: '1', color: '#fff', display: 'none' } }, el);
    },
    draw(lt, t, S) {
      let k = -1; WORDS.forEach(([at], i) => { if (t >= at) k = i; });
      S.logo.style.display = k < 0 ? '' : 'none'; S.word.style.display = k < 0 ? 'none' : '';
      if (k < 0) return;
      const u = easeOutBack(prog(t, WORDS[k][0], WORDS[k][0] + 0.12), 2);
      S.word.textContent = WORDS[k][1];
      S.word.style.transform = `translateY(${390 + (1 - clamp(u)) * 30}px) scale(${lerp(0.88, 1, u)})`;
    },
  });
})();
