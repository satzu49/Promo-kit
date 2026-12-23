// S15 36.674–38.800 — end card on the real Webb deep field (NASA/ESA/CSA/STScI, public domain): white Grok lock-up,
// grok.com, xAI · SpaceX (fact S1), small notes + photo credits. (The mission line plays in S13 just before.)
(() => {
  const T0 = 36.674, T1 = 38.8 + 1e-3;
  scene({
    id: 's15', t0: T0, t1: T1, z: 15,
    build(el, S) {
      css(el, { background: '#000' });
      S.bg = h('img', { class: 'abs', src: 'img/spacex/webb_deep.jpg', style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: '50% 45%', transformOrigin: '50% 50%' } }, el);
      S.shade = h('div', { class: 'abs', style: { inset: '0', background: 'rgba(0,0,0,0.5)' } }, el);
      S.logo = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, grokLogoSVG(1000, '#fff'));
      S.ta = h('div', { class: 'abs', style: { left: '0', top: '640px', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: '64px', lineHeight: '1', color: '#fff', letterSpacing: '0.04em', whiteSpace: 'pre' } }, el, 'grok.com');
      S.tz = h('div', { class: 'abs', style: { left: '0', top: '730px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 400, fontSize: '40px', color: 'rgba(255,255,255,0.8)', letterSpacing: '0.1em', whiteSpace: 'pre' } }, el, 'xAI · SpaceX');
      S.note = h('div', { class: 'abs', style: { left: '0', bottom: '44px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontSize: '24px', color: 'rgba(255,255,255,0.82)', whiteSpace: 'pre-line', lineHeight: '1.5' } }, el, '非官方作品 · 本视频含 AI 生成内容\n图片：SpaceX、NASA、美国太空军、NASA/ESA/CSA/STScI（CC0 / 公有领域）、Steve Jurvetson、Michael Seeley（CC BY 2.0）、Jenny Hautmann（CC BY-SA 4.0）');
    },
    draw(lt, t, S) {
      S.bg.style.transform = `scale(${1.08 + 0.03 * lt})`;
      const up = SNAP(prog(lt, 0, 0.35));
      const w = lerp(1180, 760, up) * (1 + 0.015 * lt), hh = w * 33 / 88, cy = lerp(540, 390, up);
      S.logo.style.transform = `translate(${960 - w / 2}px, ${cy - hh / 2}px) scale(${w / 1000})`;
      const a = GLIDE(prog(lt, 0.25, 0.6)), b = GLIDE(prog(lt, 0.45, 0.8));
      S.ta.style.opacity = String(a); S.ta.style.transform = `translateY(${(1 - a) * 24}px)`;
      S.tz.style.opacity = String(b); S.tz.style.transform = `translateY(${(1 - b) * 24}px)`;
      S.note.style.opacity = String(prog(lt, 0.6, 0.9));
    },
  });
})();
