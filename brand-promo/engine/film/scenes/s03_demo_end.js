// DEMO S03 6.674–12.0 — a generated "photo" (canvas, no files) with a slow push-in and a lower-third caption, then the end card.
// Shows: canvas drawing in build (CPU canvas: willReadFrequently), slow push, caption fade, end card with logo + URL + small credits line.
(() => {
  const T0 = bar(3), T1 = DUR;
  scene({
    id: 's03', t0: T0, t1: T1, z: 3,
    build(el, S) {
      css(el, { background: '#000' });
      const cv = h('canvas', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0', transformOrigin: '50% 60%' } }, el);
      const g = cv.getContext('2d', { willReadFrequently: true }), R = rng(7);
      const gr = g.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, '#05070f'); gr.addColorStop(0.7, '#1b2a55'); gr.addColorStop(1, '#e08a4a');
      g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.8})`; g.fillRect(R() * 1920, R() * 700, 2, 2); }
      g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, 1080); for (let x = 0; x <= 1920; x += 40) g.lineTo(x, 930 + 40 * Math.sin(x / 170)); g.lineTo(1920, 1080); g.fill();
      S.cv = cv;
      S.cap = h('div', { class: 'abs', style: { left: '110px', bottom: '96px', color: '#fff', fontFamily: F.cond, fontWeight: 700, fontSize: '120px' } }, el, '2026.11.25');
      S.end = h('div', { class: 'abs', style: { inset: '0', background: '#000', display: 'none' } }, el);
      h('div', { class: 'abs', style: { left: '150px', top: '440px', fontFamily: F.cond, fontWeight: 700, fontSize: '150px', letterSpacing: '0.3em', color: '#fff' } }, S.end, 'BRAND');
      h('div', { class: 'abs', style: { left: '156px', top: '620px', fontFamily: F.sans, fontSize: '44px', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.9)' } }, S.end, 'brand.com');
      h('div', { class: 'abs', style: { left: '156px', bottom: '48px', fontFamily: F.sans, fontSize: '22px', color: 'rgba(255,255,255,0.72)' } }, S.end, 'Demo film · engine self-test');
    },
    draw(lt, t, S) {
      S.cv.style.transform = `scale(${1.02 + 0.03 * lt})`;
      S.cap.style.opacity = String(GLIDE(prog(lt, 0.5, 0.8)));
      S.end.style.display = t >= bar(5) ? '' : 'none';
    },
  });
})();
