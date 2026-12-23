// S14 33.0–34.5 s — the big check folds into a text cursor; "Anthropic" types out (centred as it grows).
(() => {
  const T0 = 31.0, T1 = 32.5;
  const WORD = 'Anthropic';
  const KEYS = Array.from({ length: 9 }, (_, i) => 0.25 + i * 0.083);   // abs 33.25 … 33.91
  scene({
    id: 's14', t0: T0, t1: T1, z: 14,
    build(el, S) {
      css(el, { background: C.slate });
      S.svg = h('svg', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.path = h('path', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, S.svg);
      S.txt = h('div', { class: 'abs', style: { left: '0', top: '0', fontFamily: F.sans, fontWeight: 600, fontSize: '136px', color: C.ivory, whiteSpace: 'pre', lineHeight: '1', letterSpacing: '-0.015em' } }, el);
      S.meas = h('span', { class: 'abs', style: { left: '0', top: '-500px', fontFamily: F.sans, fontWeight: 600, fontSize: '136px', whiteSpace: 'pre', letterSpacing: '-0.015em', visibility: 'hidden' } }, el);
    },
    draw(lt, t, S) {
      const n = KEYS.filter((k) => lt >= k).length;
      const shown = WORD.slice(0, n);
      S.meas.textContent = shown || '';
      const tw = shown ? S.meas.getBoundingClientRect().width : 0;
      const cy = 540;
      // cursor geometry (top/bottom) at the end of the centred text
      const cx = 960 + tw / 2 + (tw ? 14 : 0);
      const top = [cx, cy - 72], bot = [cx, cy + 62];
      // morph check → cursor during the first 0.25 s
      const m = SNAP(prog(lt, 0, 0.24));
      const [a, b, c] = CHECK.pts.map(([x, y]) => [CHECK.cx + x, CHECK.cy + y]);
      const A = [lerp(a[0], bot[0], m), lerp(a[1], bot[1], m)];
      const B = [lerp(b[0], bot[0], m), lerp(b[1], bot[1], m)];
      const Cc = [lerp(c[0], top[0], m), lerp(c[1], top[1], m)];
      S.path.setAttribute('d', `M${A[0]},${A[1]} L${B[0]},${B[1]} L${Cc[0]},${Cc[1]}`);
      S.path.setAttribute('stroke-width', String(lerp(CHECK.w, 9, m)));
      const col = m < 1 ? `rgb(${Math.round(lerp(217, 250, m))},${Math.round(lerp(119, 249, m))},${Math.round(lerp(87, 245, m))})` : C.ivory;
      S.path.setAttribute('stroke', col);
      // blink only when idle (before typing / after done)
      const idle = lt > 0.3 && (lt < KEYS[0] || lt > KEYS[8] + 0.1);
      S.path.style.opacity = String(idle ? (caretOn(lt, 2.4) ? 1 : 0) : 1);
      S.txt.textContent = shown;
      S.txt.style.transform = `translate(${960 - tw / 2}px, ${cy - 70}px)`;
    },
  });
})();
