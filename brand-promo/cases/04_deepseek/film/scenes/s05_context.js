// S05 8.674–10.674 — "1M context". Pages of text multiply on every 16th (1 → a wall of documents), then on the 9.674 fill
// "1M" slams over the dimmed wall. Source: official V4 preview news 2026-04-24 "从现在开始，1M（一百万）上下文将是 DeepSeek 所有官方服务的标配。" [From now on, 1M (one million) context is standard across all official DeepSeek services.]
(() => {
  const T0 = 8.674, T1 = 10.674;
  const STEPS = [1, 2, 4, 6, 9, 12, 15];          // columns either side, one step per 16th (capped so the smallest pages don't turn into moiré)
  function page(ctx, x, y, s, seed) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.rect(-110, -150, 220, 300); ctx.fill();
    ctx.strokeStyle = C.grey4; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = C.blue; ctx.fillRect(-84, -122, 70, 14);
    ctx.fillStyle = C.grey3;
    for (let i = 0; i < 11; i++) { const w = 168 - ((seed * 7 + i * 13) % 5) * 22; ctx.fillRect(-84, -90 + i * 21, w, 9); }
    ctx.restore();
  }
  scene({
    id: 's05', t0: T0, t1: T1, z: 5,
    build(el, S) {
      css(el, { background: C.grey5 });
      S.cv = h('canvas', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.dim = h('div', { class: 'abs', style: { inset: '0', background: C.blue } }, el);
      S.num = h('div', { class: 'abs', style: { left: '0', top: '-110px', width: '1920px', textAlign: 'center', whiteSpace: 'pre', color: '#fff', lineHeight: '1', transformOrigin: '960px 460px' } }, el,
        `<span style="font:800 860px ${F.sans}; letter-spacing:-0.04em">1M</span>`);
      S.cap = h('div', { class: 'abs', style: { left: '0', top: '870px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 700, fontSize: '72px', color: '#fff', whiteSpace: 'pre' } }, el, '上下文，所有官方服务的标配');
    },
    draw(lt, t, S) {
      const ctx = S.cv.getContext('2d', { willReadFrequently: true });
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1920, 1080);
      const step = Math.min(STEPS.length - 1, Math.floor(lt / 0.125)), cols = STEPS[step];
      const s = 2.2 / (cols * 0.55 + 1), pitch = 250 * s, vp = 330 * s;
      const rows = Math.ceil(560 / vp) + 1;
      for (let r = -rows; r <= rows; r++) for (let c = -cols; c <= cols; c++) {
        const x = 960 + c * pitch, y = 540 + r * vp;
        if (x < -150 || x > 2070 || y < -200 || y > 1280) continue;
        page(ctx, x, y, s, (r + 40) * 97 + c + 40);
      }
      const n = prog(lt, 1.0, 1.15), ns = lerp(1.5, 1, easeOutExpo(n));
      S.dim.style.opacity = String(lt >= 1.0 ? 0.94 : 0);
      S.num.style.opacity = String(lt >= 1.0 ? 1 : 0); S.num.style.transform = `scale(${ns})`;
      const c = GLIDE(prog(lt, 1.18, 1.38));
      S.cap.style.opacity = String(c); S.cap.style.transform = `translateY(${(1 - c) * 20}px)`;
    },
  });
})();
