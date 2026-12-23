// S15 36.674–38.800 — end card on the official homepage sky (text removed): blue logo centred, the official tagline 探索未至之境 [Into the Unknown], chat.deepseek.com; AI note small.
(() => {
  const T0 = 36.674, T1 = 38.8 + 1e-3;
  scene({
    id: 's15', t0: T0, t1: T1, z: 15,
    build(el, S) {
      css(el, { background: C.grey5 });
      h('img', { class: 'abs', src: 'img/home_clouds.jpg', style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover' } }, el);   // the official homepage sky, text removed
      S.logo = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, logoSVG(1000, C.blue));
      S.ta = h('div', { class: 'abs', style: { left: '0', top: '600px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 700, fontSize: '96px', lineHeight: '1', color: C.ink, letterSpacing: '0.12em', whiteSpace: 'pre' } }, el, '探索未至之境');
      S.tb = h('div', { class: 'abs', style: { left: '0', top: '740px', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: '40px', color: C.grey1, whiteSpace: 'pre' } }, el, 'chat.deepseek.com');
      S.note = h('div', { class: 'abs', style: { left: '0', bottom: '48px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontSize: '24px', color: C.grey2 } }, el, '非官方作品 · 本视频含 AI 生成内容');
    },
    draw(lt, t, S) {
      const up = SNAP(prog(lt, 0, 0.35));
      const w = lerp(1240, 820, up) * (1 + 0.015 * lt), hh = w * 23 / 143, cy = lerp(540, 400, up);
      S.logo.style.transform = `translate(${960 - w / 2}px, ${cy - hh / 2}px) scale(${w / 1000})`;
      const a = GLIDE(prog(lt, 0.25, 0.6)), b = GLIDE(prog(lt, 0.45, 0.8));
      S.ta.style.opacity = String(a); S.ta.style.transform = `translateY(${(1 - a) * 24}px)`;
      S.tb.style.opacity = String(b); S.tb.style.transform = `translateY(${(1 - b) * 24}px)`;
      S.note.style.opacity = String(prog(lt, 0.6, 0.9));
    },
  });
})();
