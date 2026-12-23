// DEMO S02 2.674–6.674 — 16 flash cards × one 16th note (white/black alternating, word locked at the exact centre, a rising line underneath),
// then a big year that rolls 2016 → 2026 on the beat. Shows: word-lock flash, the rolling-digit trick.
(() => {
  const T0 = bar(1), T1 = bar(3), N = 16, STEP = BEAT / 4 * 2;   // 16 cards over one bar = 0.125 s each
  scene({
    id: 's02', t0: T0, t1: T1, z: 2,
    build(el, S) {
      S.bg = h('div', { class: 'abs', style: { inset: '0' } }, el);
      S.card = h('div', { class: 'abs', style: { left: '0', top: '470px', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: '96px' } }, el, 'BRAND');
      S.line = h('svg', { class: 'abs', width: '1920', height: '1080', style: { left: '0', top: '0' } }, el);
      S.path = h('path', { fill: 'none', 'stroke-width': '6' }, S.line);
      S.year = h('div', { class: 'abs', style: { left: '0', top: '330px', width: '1920px', display: 'flex', justifyContent: 'center', fontFamily: F.cond, fontWeight: 700, fontSize: '420px', lineHeight: '1', color: '#fff', fontVariantNumeric: 'tabular-nums' } }, el);   // equal-width digits so rolling columns don't leave gaps
      S.cols = ['2', '0', ['1', '2'], ['6', '6']].map((d) => {
        const sp = h('span', { style: { display: 'inline-block', height: '420px', overflow: 'hidden' } }, S.year);
        if (Array.isArray(d)) { sp.col = h('span', { style: { display: 'block' } }, sp); d.forEach((x) => h('span', { style: { display: 'block' } }, sp.col, x)); } else sp.textContent = d;
        return sp;
      });
    },
    draw(lt, t, S) {
      const flash = lt < 2;
      S.card.style.display = S.line.style.display = flash ? '' : 'none'; S.year.style.display = flash ? 'none' : 'flex';   // PITFALL: '' would drop the flex layout
      if (flash) {
        const i = Math.min(N - 1, Math.floor(lt / 0.125 + 1e-6)), white = i % 2 === 0;
        S.bg.style.background = white ? '#fff' : '#000'; S.card.style.color = white ? '#000' : '#fff';
        S.card.style.transform = `scale(${1 + 0.03 * ((lt % 0.125) / 0.125)})`;
        const x = 1920 * lt / 2, y = 1000 - 260 * Math.pow(lt / 2, 3);
        S.path.setAttribute('d', `M0,1000 Q${x * 0.6},${1000} ${x},${y}`); S.path.setAttribute('stroke', white ? '#000' : '#fff');
        return;
      }
      S.bg.style.background = '#000';
      const slam = easeOutExpo(prog(lt, 2, 2.12)), roll = SNAP(prog(lt, 3, 3.15));
      S.year.style.transform = `scale(${lerp(1.15, 1, slam)})`;
      S.cols.forEach((sp) => { if (sp.col) sp.col.style.transform = `translateY(${-420 * roll}px)`; });
    },
  });
})();
