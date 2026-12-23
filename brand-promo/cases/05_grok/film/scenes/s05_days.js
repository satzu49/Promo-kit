// S05 8.674–10.674 — "122 天" [122 days]: a calendar of day cells fills on every 16th (fact N1: Colossus "Built in 122 days",
// x.ai/colossus; "From start to finish, it was done in 122 days"), then on the 9.674 fill the number slams over the dimmed grid.
(() => {
  const T0 = 8.674, T1 = 10.674;
  const FILL = [1, 4, 12, 26, 48, 80, 122];            // cells lit per 16th
  const COLS = 14, ROWS = 9, CW = 118, CH = 96, GX = (1920 - COLS * CW) / 2, GY = (1080 - ROWS * CH) / 2;
  scene({
    id: 's05', t0: T0, t1: T1, z: 5,
    build(el, S) {
      css(el, { background: '#000' });
      S.cells = [];
      for (let i = 0; i < COLS * ROWS - 4; i++) {
        const c = h('div', { class: 'abs', style: { left: (GX + (i % COLS) * CW + 6) + 'px', top: (GY + Math.floor(i / COLS) * CH + 6) + 'px', width: (CW - 12) + 'px', height: (CH - 12) + 'px', border: `2px solid ${C.steel}`, borderRadius: '6px' } }, el);
        S.cells.push(c);
      }
      S.dim = h('div', { class: 'abs', style: { inset: '0', background: '#000' } }, el);
      S.num = h('div', { class: 'abs', style: { left: '0', top: '-40px', width: '1920px', textAlign: 'center', whiteSpace: 'pre', color: '#fff', lineHeight: '1', transformOrigin: '960px 430px' } }, el,
        `<span style="font:700 760px ${F.cond}; letter-spacing:-0.02em">122</span><span style="font:700 220px ${F.zh}">天</span>`);
      S.cap = h('div', { class: 'abs', style: { left: '0', top: '860px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 700, fontSize: '66px', color: '#fff', whiteSpace: 'pre' } }, el, 'Colossus 超算，从开工到建成');
    },
    draw(lt, t, S) {
      const step = Math.min(FILL.length - 1, Math.floor(lt / 0.125)), n = FILL[step];
      S.cells.forEach((c, i) => { const on = i < n; c.style.background = on ? '#fff' : 'transparent'; c.style.borderColor = on ? '#fff' : C.steel; });
      const k = prog(lt, 1.0, 1.15), ns = lerp(1.45, 1, easeOutExpo(k));
      S.dim.style.opacity = String(lt >= 1.0 ? 0.92 : 0);
      S.num.style.opacity = String(lt >= 1.0 ? 1 : 0); S.num.style.transform = `scale(${ns})`;
      const c = GLIDE(prog(lt, 1.18, 1.38));
      S.cap.style.opacity = String(c); S.cap.style.transform = `translateY(${(1 - c) * 20}px)`;
    },
  });
})();
