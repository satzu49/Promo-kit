// S06 14.674–16.674 — the three chances (C3: "OK, we can afford three launches.") are crossed out one per beat
// (14.674 / 15.174 / 15.674): flights 1–3 failed (B1 2006-03-24, B2 2007-03-21, B3 2008-08 — shown as "2008.08", see facts note).
// 16.174: the row shifts left, a 4th slot appears and Musk's words land: "…the last money that we had…" (C1, IAC 2017).
(() => {
  const T0 = 14.674, T1 = 16.674;
  const SLOTS = [['1', '2006.03', 0.0], ['2', '2007.03', 0.5], ['3', '2008.08', 1.0]];   // [flight, date (B1–B3), cross time]
  const BW = 260, BH = 340, GAP = 60, CY = 430;
  scene({
    id: 's06', t0: T0, t1: T1, z: 6,
    build(el, S) {
      css(el, { background: '#000' });
      S.row = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px' } }, el);
      const mk = (label, date) => {
        const b = h('div', { class: 'abs', style: { width: `${BW}px`, height: `${BH}px`, top: `${CY - BH / 2}px`, border: '4px solid #fff', boxSizing: 'border-box' } }, S.row);
        const inner = h('div', { class: 'abs', style: { inset: '0', textAlign: 'center' } }, b);
        h('div', { style: { fontFamily: F.cond, fontWeight: 700, fontSize: '190px', lineHeight: '1', color: '#fff', marginTop: '36px' } }, inner, label);
        if (date) h('div', { style: { fontFamily: F.cond, fontWeight: 600, fontSize: '44px', color: '#fff', marginTop: '10px', letterSpacing: '0.04em' } }, inner, date);
        const svg = h('svg', { width: String(BW), height: String(BH), class: 'abs', style: { left: '-4px', top: '-4px' } }, b);
        const L = Math.hypot(BW, BH);
        const l1 = h('line', { x1: '0', y1: '0', x2: String(BW), y2: String(BH), stroke: '#fff', 'stroke-width': '8', 'stroke-dasharray': String(L), 'stroke-dashoffset': String(L) }, svg);
        const l2 = h('line', { x1: String(BW), y1: '0', x2: '0', y2: String(BH), stroke: '#fff', 'stroke-width': '8', 'stroke-dasharray': String(L), 'stroke-dashoffset': String(L) }, svg);
        const tag = h('div', { class: 'abs', style: { left: '0', top: `${BH + 22}px`, width: `${BW}px`, textAlign: 'center', fontFamily: F.cond, fontWeight: 600, fontSize: '40px', letterSpacing: '0.18em', color: '#fff', opacity: '0' } }, b, 'FAILED');
        return { b, inner, l1, l2, L, tag };
      };
      S.boxes = SLOTS.map(([n, d]) => mk(n, d));
      S.four = mk('4', null);
      S.quote = h('div', { class: 'abs', style: { left: '0', top: '810px', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 500, fontSize: '78px', color: '#fff', opacity: '0' } }, el, '“…the last money that we had…”');
      S.src = h('div', { class: 'abs', style: { left: '0', top: '920px', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 400, fontSize: '32px', color: 'rgba(255,255,255,0.7)', opacity: '0' } }, el, '— Elon Musk, IAC 2017');
    },
    draw(lt, t, S) {
      // row layout: 3 boxes centred, then (16.174) 4 boxes centred
      const sh = SNAP(prog(lt, 1.5, 1.72));
      const x3 = (i) => 960 + (i - 1) * (BW + GAP) - BW / 2, x4 = (i) => 960 + (i - 1.5) * (BW + GAP) - BW / 2;
      S.boxes.forEach((bx, i) => {
        bx.b.style.left = `${lerp(x3(i), x4(i), sh)}px`;
        const c = prog(lt, SLOTS[i][2], SLOTS[i][2] + 0.1);
        bx.l1.setAttribute('stroke-dashoffset', String(bx.L * (1 - clamp(c * 2))));
        bx.l2.setAttribute('stroke-dashoffset', String(bx.L * (1 - clamp(c * 2 - 1))));
        bx.inner.style.opacity = String(lt >= SLOTS[i][2] ? 0.35 : 1);
        bx.tag.style.opacity = String(lt >= SLOTS[i][2] ? 1 : 0);
        bx.b.style.opacity = String(lt >= 1.5 ? lerp(1, 0.45, sh) : 1);
      });
      const f = easeOutExpo(prog(lt, 1.5, 1.62));
      S.four.b.style.left = `${x4(3)}px`; S.four.b.style.opacity = String(lt >= 1.5 ? 1 : 0);
      S.four.b.style.transform = `scale(${lerp(1.15, 1, f)})`;
      const q = GLIDE(prog(lt, 1.5, 1.7));
      S.quote.style.opacity = String(q); S.quote.style.transform = `translateY(${(1 - q) * 16}px)`;
      S.src.style.opacity = String(GLIDE(prog(lt, 1.62, 1.8)) * 0.9);
    },
  });
})();
