// S14 37.0–40.0 s — end card: spark + "Claude" lockup, tagline, legal line. Holds still for the last 2 s.
(() => {
  const T0 = 35.0, T1 = 38.0 + 1e-3;
  const R = 92;
  scene({
    id: 's16', t0: T0, t1: T1, z: 16,
    build(el, S) {
      css(el, { background: C.ivory });
      // paper grain (static)
      h('div', { class: 'abs', style: { inset: '0', opacity: '0.5', mixBlendMode: 'multiply' } }, el,
        `<svg width="1920" height="1080"><filter id="pg14"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.30  0 0 0 0.10 0"/></filter><rect width="1920" height="1080" filter="url(#pg14)"/></svg>`);
      // soft vignette
      h('div', { class: 'abs', style: { inset: '0', background: 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0) 55%, rgba(120,90,60,0.10) 100%)' } }, el);
      // lockup
      S.lock = h('div', { class: 'abs', style: { left: '0', top: '0', width: '100%', height: '100%' } }, el);
      S.svg = h('svg', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, S.lock);
      S.spark = h('path', { fill: C.clay }, S.svg);
      S.word = h('div', { class: 'abs', style: { left: '0', top: '0', fontFamily: F.serif, fontSize: '210px', fontWeight: 500, color: C.ink, letterSpacing: '-0.025em', lineHeight: '1', whiteSpace: 'pre' } }, S.lock, 'Claude');
      S.tag = h('div', { class: 'abs', style: { left: '0', top: '640px', width: '100%', textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: '58px', color: '#3D3A33' } }, el, 'From a thought to a thing.');
      S.legal = h('div', { class: 'abs', style: { left: '0', top: '966px', width: '100%', textAlign: 'center', fontFamily: F.sans, fontSize: '21px', color: '#9C978C', letterSpacing: '0.02em', lineHeight: '1.6' } }, el,
        'Unofficial fan film · Claude is a trademark of Anthropic<br><span style="font-family:' + F.zh.replace(/"/g, '') + '">非官方粉丝作品 · 本视频含 AI 生成内容</span>');
    },
    draw(lt, t, S) {
      // measure word once (fonts are loaded at build time, but layout is only valid when visible)
      if (!S.ww) { S.ww = S.word.getBoundingClientRect().width; }
      const gap = 44, total = 2 * R + gap + S.ww;
      const x0 = (1920 - total) / 2, cy = 470;
      // spark grows ray by ray, then settles with a slow turn
      const grow = [];
      for (let k = 0; k < 12; k++) grow.push(easeOutBack(prog(lt, 0.02 * ((k * 5) % 12), 0.02 * ((k * 5) % 12) + 0.34), 1.6));
      const rot = -18 * (1 - easeOutCubic(prog(lt, 0, 0.8))) + 2.2 * lt;
      S.spark.setAttribute('d', sparkD(x0 + R, cy, R, grow, rot));
      const wIn = GLIDE(prog(lt, 0.12, 0.62));
      S.word.style.transform = `translate(${x0 + 2 * R + gap + (1 - wIn) * 40}px, ${cy - 120}px)`;
      S.word.style.opacity = String(wIn);
      S.word.style.letterSpacing = `${lerp(0.02, -0.025, wIn)}em`;
      const tIn = GLIDE(prog(lt, 0.55, 1.15));
      S.tag.style.opacity = String(tIn); S.tag.style.transform = `translateY(${(1 - tIn) * 18}px)`;
      S.legal.style.opacity = String(GLIDE(prog(lt, 0.9, 1.4)));
    },
  });
})();
