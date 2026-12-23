// S03 4.5–5.75 greeting · S04 5.75–7.0 model picker · S05 7.0–9.0 clay field + lockup, ends zooming into a terminal icon.
(() => {
  // ---------------------------------------------------------------- S03 greeting
  const G = 'What should we make today?';
  scene({
    id: 's03', t0: 4.5, t1: 5.75, z: 3,
    build(el, S) {
      css(el, { background: C.ivory });
      S.big = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.serif, fontSize: '170px', color: C.ink, lineHeight: '1' } }, el,
        `<span style="position:relative;padding:0 .04em"><span style="position:absolute;left:-.06em;right:-.06em;bottom:.02em;height:.5em;background:rgba(217,119,87,0.30);border-radius:.06em"></span><span style="position:relative">Claude</span></span>`);
      S.svg = h('svg', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.spark = h('path', { fill: C.clay }, S.svg);
      S.txt = h('div', { class: 'abs', style: { left: '0', top: '0', fontFamily: F.serif, fontSize: '80px', color: C.ink, whiteSpace: 'pre', lineHeight: '1' } }, el);
      S.meas = h('div', { class: 'abs', style: { left: '0', top: '-400px', fontFamily: F.serif, fontSize: '80px', whiteSpace: 'pre', visibility: 'hidden' } }, el, G);
    },
    draw(lt, t, S) {
      if (!S.tw) S.tw = S.meas.getBoundingClientRect().width;
      const R = 46, gap = 40, total = 2 * R + gap + S.tw, x0 = (1920 - total) / 2, cy = 540;
      // big word shrinks away into the spark
      const s = easeInCubic(prog(lt, 0, 0.22));
      S.big.style.transform = `scale(${lerp(1, 0.2, s)})`;
      S.big.style.opacity = String(1 - prog(lt, 0.1, 0.22));
      // spark: grows at centre, then slides to the lockup position
      const g = easeOutBack(prog(lt, 0.12, 0.38), 1.8);
      const slide = GLIDE(prog(lt, 0.28, 0.58));
      const sx = lerp(960, x0 + R, slide);
      const rot = lt * 40;
      // hand-off: everything lifts and fades in the last 0.15 s
      const out = easeInCubic(prog(lt, 1.08, 1.25));
      S.spark.setAttribute('d', g > 0 ? sparkD(sx, cy - out * 120, R * g, 1, rot) : '');
      S.spark.style.opacity = String(1 - out);
      const p = prog(lt, 0.36, 0.98);
      const shown = typed(G, p);
      const caret = lt < 1.05 && caretOn(lt, 2.5);
      S.txt.innerHTML = shown + `<span style="color:${C.clay};opacity:${(lt > 0.3 && caret) ? 1 : 0}">|</span>`;
      S.txt.style.transform = `translate(${x0 + 2 * R + gap}px, ${cy - 46 - out * 120}px)`;
      S.txt.style.opacity = String((lt > 0.34 ? 1 : 0) * (1 - out));
    },
  });

  // ---------------------------------------------------------------- S04 model picker → the chosen pill floods the screen
  const ITEMS = ['Haiku 5.5', 'Sonnet 5.5', 'Opus 5.5', 'Fable 5.2'];
  const STEPS = [0.0, 0.25, 0.5, 0.75];   // abs 5.75, 6.0, 6.25, 6.5
  const CHECK_AT = 1.0;                   // abs 6.75
  const Y0 = 375, DY = 110;
  scene({
    id: 's04', t0: 5.75, t1: 7.0, z: 4,
    build(el, S) {
      css(el, { background: C.ivory });
      S.pill = h('div', { class: 'abs', style: { left: '0', top: '0', height: '96px', borderRadius: '18px', background: 'rgba(217,119,87,0.24)' } }, el);
      S.rows = ITEMS.map((s, i) => h('div', { class: 'abs', style: { left: '0', top: (Y0 + i * DY) + 'px', width: '1920px', height: '96px', lineHeight: '96px', textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: '66px', color: C.ink, whiteSpace: 'pre' } }, el, s));
      S.meas = ITEMS.map((s) => h('span', { class: 'abs', style: { left: '0', top: '-300px', fontFamily: F.sans, fontWeight: 600, fontSize: '66px', whiteSpace: 'pre', visibility: 'hidden' } }, el, s));
      S.chk = h('svg', { width: '60', height: '60', viewBox: '0 0 24 24', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.chkp = h('path', { d: 'M5 12.5l4.2 4.2L19 7', fill: 'none', stroke: C.ivory, 'stroke-width': '3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': '22', 'stroke-dashoffset': '22' }, S.chk);
      S.dot = h('div', { class: 'abs', style: { left: '948px', top: '528px', width: '24px', height: '24px', borderRadius: '12px', background: C.ivory, opacity: '0' } }, el);
    },
    draw(lt, t, S) {
      if (!S.ws) S.ws = S.meas.map((m) => m.getBoundingClientRect().width);
      let pos = 0;
      for (let i = 1; i < STEPS.length; i++) pos += SNAP(prog(lt, STEPS[i] - 0.02, STEPS[i] + 0.1));
      const act = Math.round(pos);
      const wNow = lerp(S.ws[Math.floor(pos)], S.ws[Math.min(3, Math.ceil(pos))], pos - Math.floor(pos));
      const conf = prog(lt, CHECK_AT, CHECK_AT + 0.1);
      const fl = easeInExpo(prog(lt, 1.08, 1.245));            // flood
      const pw0 = wNow + 70 + conf * 70, px0 = 960 - pw0 / 2, py0 = Y0 + pos * DY;
      S.pill.style.width = lerp(pw0, 1920, fl) + 'px'; S.pill.style.height = lerp(96, 1080, fl) + 'px';
      S.pill.style.transform = `translate(${lerp(px0, 0, fl)}px, ${lerp(py0, 0, fl)}px)`;
      S.pill.style.borderRadius = `${lerp(18, 0, fl)}px`;
      S.pill.style.background = conf > 0 ? `rgba(217,119,87,${lerp(0.24, 1, conf)})` : 'rgba(217,119,87,0.24)';
      const enter = (i) => GLIDE(prog(lt, i * 0.03, i * 0.03 + 0.2));
      S.rows.forEach((r, i) => {
        const d = Math.abs(pos - i);
        r.style.color = i === act ? (i === 3 && conf > 0.5 ? C.ivory : C.ink) : '#B9B3A7';
        r.style.transform = `translateY(${(1 - enter(i)) * 30}px) translateX(${i === 3 ? -conf * 35 : 0}px) scale(${lerp(1.08, 0.9, clamp(d))})`;
        r.style.opacity = String(enter(i) * (1 - prog(lt, 1.06, 1.16)));
      });
      S.chk.style.transform = `translate(${960 + S.ws[3] / 2 - 10}px, ${Y0 + 3 * DY + 18}px) scale(${lerp(0.6, 1, conf)})`;
      S.chkp.setAttribute('stroke-dashoffset', String(22 * (1 - easeOutCubic(prog(lt, CHECK_AT + 0.03, CHECK_AT + 0.16)))));
      S.chk.style.opacity = String(conf * (1 - prog(lt, 1.06, 1.14)));
      // the check collapses into a white dot at the centre as the pill floods
      const dIn = prog(lt, 1.12, 1.24);
      S.dot.style.opacity = String(dIn);
      S.dot.style.transform = `scale(${lerp(0.3, 1, easeOutCubic(dIn))})`;
    },
  });

  // ---------------------------------------------------------------- S05 clay field: dot → bigger dot → spark → lockup → icon stretches into the terminal
  const ICON_END = { w: 600, h: 330 };     // S06's window starts at this rect, centred
  scene({
    id: 's05', t0: 7.0, t1: 9.0, z: 5,
    build(el, S) {
      css(el, { background: C.clay });
      h('div', { class: 'abs', style: { inset: '0', background: 'radial-gradient(ellipse at 50% 48%, rgba(255,214,190,0.30) 0%, rgba(217,119,87,0) 55%, rgba(120,50,25,0.22) 100%)' } }, el);
      S.svg = h('svg', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.dot = h('circle', { cx: 960, cy: 540, r: 12, fill: C.ivory }, S.svg);
      S.spark = h('path', { fill: C.ivory }, S.svg);
      S.word = h('div', { class: 'abs', style: { left: '0', top: '0', fontFamily: F.serif, fontWeight: 500, fontSize: '190px', color: C.ivory, whiteSpace: 'pre', lineHeight: '1', letterSpacing: '-0.02em' } }, el);
      S.meas = h('span', { class: 'abs', style: { left: '0', top: '-400px', fontFamily: F.serif, fontWeight: 500, fontSize: '190px', letterSpacing: '-0.02em', whiteSpace: 'pre', visibility: 'hidden' } }, el, 'Claude');
      S.icon = h('div', { class: 'abs', style: { left: '0', top: '0', background: '#1E1D1B', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: '0', boxShadow: '0 30px 80px rgba(60,20,5,0.35)' } }, el,
        `<svg width="200" height="200" viewBox="0 0 200 200" style="display:block;flex:none"><path d="M58 70l38 30-38 30" fill="none" stroke="${C.clay}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M106 134h40" stroke="${C.ivory}" stroke-width="16" stroke-linecap="round"/></svg>`);
    },
    draw(lt, t, S) {
      if (!S.ww) S.ww = S.meas.getBoundingClientRect().width;
      const R = 96, gap = 50, total = 2 * R + gap + S.ww, x0 = (1920 - total) / 2, cy = 540;
      // dot: 12 → 24 on beat 7.5 → explodes into the spark on beat 8.0
      const d1 = easeOutBack(prog(lt, 0.5, 0.62), 2.4);
      let dr = lerp(12, 24, d1) * (1 + 0.05 * Math.sin(lt * 16));
      const ex = easeOutBack(prog(lt, 1.0, 1.16), 1.8);
      S.dot.setAttribute('r', String(lt < 1.0 ? dr : 0));
      const slide = GLIDE(prog(lt, 1.04, 1.32));
      const sx = lerp(960, x0 + R, slide);
      const grow = []; for (let k = 0; k < 12; k++) { const dd = ((k * 5) % 12) * 0.008; grow.push(easeOutBack(prog(lt, 1.0 + dd, 1.0 + dd + 0.14), 2.0)); }
      const morph = prog(lt, 1.84, 1.9);
      S.spark.setAttribute('d', lt >= 1.0 ? sparkD(sx, cy, R * ex, grow, 20 * lt) : '');
      S.spark.style.opacity = String(1 - morph);
      S.word.textContent = typed('Claude', prog(lt, 1.08, 1.36));
      S.word.style.transform = `translate(${x0 + 2 * R + gap}px, ${cy - 106}px)`;
      S.word.style.opacity = String(1 - prog(lt, 1.84, 1.89));
      // icon replaces the spark, then stretches into the terminal window shape at the centre
      const st = easeInOutCubic(prog(lt, 1.86, 2.0));
      const iw = lerp(2 * R * 0.95, ICON_END.w, st), ih = lerp(2 * R * 0.95, ICON_END.h, st);
      const icx = lerp(sx, 960, st), icy = cy;
      S.icon.style.width = iw + 'px'; S.icon.style.height = ih + 'px';
      S.icon.style.borderRadius = `${lerp(44, 22, st)}px`;
      S.icon.style.transform = `translate(${icx - iw / 2}px, ${icy - ih / 2}px) rotate(${(1 - morph) * -10}deg)`;
      S.icon.style.opacity = String(morph);
      S.icon.firstChild.style.opacity = String(1 - prog(lt, 1.93, 2.0));
    },
  });
})();
