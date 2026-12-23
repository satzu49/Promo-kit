// S03 4.674–6.674 — brand reveal in deep space: the camera pushes into the real Webb First Deep Field (NASA/ESA/CSA/STScI, PD)
// while the Grok mark grows out of the centre, docks into the full lock-up and the "Grok" wordmark wipes out of it; xAI · 2023.
// S04 6.674–7.674 — the Grok composer with its real mode picker (fact B6: Auto / Fast / Expert / Heavy), one mode per 8th.
// S04b 7.674–8.674 — brand moment (both reference films): the frame flips to white, the black mark jumps one size per 8th,
// the full lock-up lands on 8.424.
(() => {
  const LW = 1240, LH = LW * 33 / 88, LX = 960 - LW / 2, LY = 470 - LH / 2;
  const MX = LX + 0.364 / 88 * LW, MY = LY + 0.5 / 33 * LH, MW = 33.332 / 88 * LW;      // mark inside the lock-up
  const BASE = 1000, BH = BASE * 32 / 33.332;
  scene({
    id: 's03', t0: 4.674, t1: 6.674, z: 3,
    build(el, S) {
      css(el, { background: '#000' });
      S.bg = h('img', { class: 'abs', src: 'img/spacex/webb_deep.jpg', style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: '50% 60%', transformOrigin: '50% 50%' } }, el);
      S.shade = h('div', { class: 'abs', style: { inset: '0', background: 'rgba(0,0,0,0.45)' } }, el);
      S.mark = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, grokMarkSVG(BASE, '#fff'));
      S.lock = h('div', { class: 'abs', style: { left: LX + 'px', top: LY + 'px' } }, el, grokLogoSVG(LW, '#fff'));
      S.sub = h('div', { class: 'abs', style: { left: '0', top: '760px', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: '76px', color: '#fff', letterSpacing: '0.18em', whiteSpace: 'pre' } }, el, 'xAI · 2023');
    },
    draw(lt, t, S) {
      S.bg.style.transform = `scale(${1.0 + 0.32 * easeInOutCubic(prog(lt, 0, 2.0))})`;
      const g = easeOutExpo(prog(lt, 0, 0.5));
      let w = lerp(12, 470, g) * (1 + 0.08 * prog(lt, 0.5, 1.0)), cx = 960, cy = 520;
      const d = SNAP(prog(lt, 1.0, 1.25));
      w = lerp(w, MW, d); cx = lerp(cx, MX + MW / 2, d); cy = lerp(cy, MY + MW * 32 / 33.332 / 2, d);
      const s = w / BASE;
      S.mark.style.transform = `translate(${cx - w / 2}px, ${cy - BH * s / 2}px) scale(${s})`;
      const docked = lt >= 1.25;
      S.mark.style.display = docked ? 'none' : ''; S.lock.style.display = docked ? '' : 'none';
      const r = easeOutExpo(prog(lt, 1.25, 1.5));
      S.lock.style.clipPath = `inset(0 ${(1 - r) * 60}% 0 0)`;
      const a = GLIDE(prog(lt, 1.5, 1.8));
      S.sub.style.opacity = String(a); S.sub.style.transform = `translateY(${(1 - a) * 30}px)`;
    },
  });

  const MODES = ['Auto', 'Fast', 'Expert', 'Heavy'];
  scene({
    id: 's04', t0: 6.674, t1: 7.674, z: 4,
    build(el, S) {
      css(el, { background: '#000' });
      S.wrap = h('div', { class: 'abs', style: { inset: '0', transformOrigin: '960px 540px' } }, el);
      S.box = h('div', { class: 'abs', style: { left: '170px', top: '330px', width: '1580px', height: '420px', borderRadius: '60px', background: C.coal, border: `3px solid ${C.steel}` } }, S.wrap);
      h('div', { class: 'abs', style: { left: '70px', top: '64px' } }, S.box, grokMarkSVG(110, '#fff'));
      S.pill = h('div', { class: 'abs', style: { left: '0', top: '250px', height: '116px', borderRadius: '58px', background: '#fff' } }, S.box);
      S.labs = MODES.map((m, i) => h('div', { class: 'abs', style: { left: (70 + i * 330) + 'px', top: '250px', width: '300px', height: '116px', lineHeight: '116px', textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: '64px', color: C.grey2, whiteSpace: 'pre' } }, S.box, m));
      S.send = h('div', { class: 'abs', style: { left: '1420px', top: '250px', width: '116px', height: '116px', borderRadius: '58px', background: C.steel } }, S.box,
        `<svg width="116" height="116" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17V7M7.5 11.5L12 7l4.5 4.5"/></svg>`);
    },
    draw(lt, t, S) {
      const inn = easeOutExpo(prog(lt, 0, 0.2));
      S.box.style.transform = `translateY(${(1 - inn) * 100}px)`; S.box.style.opacity = String(prog(lt, 0, 0.06));
      S.wrap.style.transform = `scale(${1.02 + 0.07 * lt})`;
      const i = Math.min(3, Math.floor(lt / 0.25)), sl = lt - i * 0.25;
      const x0 = 70 + Math.max(0, i - 1) * 330, x1 = 70 + i * 330, x = i === 0 ? x1 : lerp(x0, x1, easeOutExpo(prog(sl, 0, 0.1)));
      S.pill.style.left = x + 'px'; S.pill.style.width = '300px';
      S.labs.forEach((lb, k) => { lb.style.color = k === i ? '#000' : C.grey2; });
      S.send.style.background = lt >= 0.875 ? '#fff' : C.steel;
      S.send.querySelector('svg').setAttribute('stroke', lt >= 0.875 ? '#000' : '#fff');
    },
  });

  const STEPS = [160, 320, 500];
  scene({
    id: 's04b', t0: 7.674, t1: 8.674, z: 4,
    build(el, S) {
      css(el, { background: '#fff' });
      S.mark = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, grokMarkSVG(BASE, '#000'));
      S.lock = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, grokLogoSVG(1000, '#000'));
    },
    draw(lt, t, S) {
      const si = Math.min(3, Math.floor(lt / 0.25)), sl = lt - si * 0.25;
      if (si < 3) {
        const w0 = si > 0 ? STEPS[si - 1] : 60, w = lerp(w0, STEPS[si], easeOutExpo(prog(sl, 0, 0.07))) * (1 + 0.04 * sl), s = w / BASE;
        S.mark.style.display = ''; S.lock.style.display = 'none';
        S.mark.style.transform = `translate(${960 - w / 2}px, ${540 - BH * s / 2}px) scale(${s})`;
      } else {
        const w = lerp(1500, 1300, easeOutExpo(prog(sl, 0, 0.08))) * (1 + 0.03 * sl), hh = w * 33 / 88;
        S.mark.style.display = 'none'; S.lock.style.display = '';
        S.lock.style.transform = `translate(${960 - w / 2}px, ${540 - hh / 2}px) scale(${w / 1000})`;
      }
    },
  });
})();
