// S12 28.674–30.674 — climax. Facts: B4 Falcon 1 first orbit 2008-09-28 (spacex.com "Falcon 1 Makes History");
// F19 Starship Flight 14 "entered into orbit around Earth for the first time", September 28, 2026 (spacex.com/launches/starship-flight-14).
//   28.674 giant "2008.09.28" slams · 29.174 the year rolls 08 → 26 · 29.424 "Same date. 18 years apart." ·
//   29.674 push · 30.174 dive through the counter of the "0" in "09" into Flight 14 itself — Starship in orbit, seen from a Starlink satellite it had just released.
// The counter of the "0" is measured from the actual font on a canvas at build time (no hand-tuned numbers).
(() => {
  const T0 = 28.674, T1 = 30.674;
  const FS = 330;                                          // date font size (px)
  const DATE = ['2', '0', ['0', '2'], ['8', '6'], '.', '0', '9', '.', '2', '8'];   // rolling digits = [from, to]
  const HOLE_I = 5;                                        // the "0" of "09"
  const WIN = ['img/extra/f14_ship_from_starlink.jpg', '50% 50%'];   // Flight 14 itself: Starship seen from a just-deployed Starlink V3 satellite (Space.com)
  scene({
    id: 's12', t0: T0, t1: T1, z: 12,
    build(el, S) {
      css(el, { background: '#000' });
      S.win = h('img', { class: 'abs', src: WIN[0], style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: WIN[1], transformOrigin: '0 0', clipPath: 'inset(50% 50% 50% 50%)' } }, el);
      S.wrap = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el);
      S.line = h('div', { class: 'abs', style: { left: '0', top: '0', whiteSpace: 'pre', fontFamily: F.cond, fontWeight: 700, fontSize: FS + 'px', lineHeight: '1', color: '#fff', display: 'flex' } }, S.wrap);
      S.spans = DATE.map((d) => {
        const sp = h('span', { style: { display: 'inline-block', height: FS + 'px', overflow: 'hidden', position: 'relative' } }, S.line);
        if (Array.isArray(d)) { const col = h('span', { style: { display: 'block' } }, sp); h('span', { style: { display: 'block' } }, col, d[0]); h('span', { style: { display: 'block' } }, col, d[1]); sp.col = col; }
        else sp.textContent = d;
        return sp;
      });
      S.cap = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: '54px', letterSpacing: '0.14em', color: '#fff' } }, S.wrap);
      S.cap1 = h('span', {}, S.cap, 'FALCON 1 · FIRST ORBIT');
      S.sub = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: '70px', color: '#fff', opacity: '0' } }, S.wrap, 'Same date. 18 years apart.');
      // layout: centre the date line at y≈430 (untransformed coordinates of S.wrap)
      const lw = S.line.getBoundingClientRect().width;
      S.lx = 960 - lw / 2; S.ly = 430 - FS / 2;
      S.line.style.left = S.lx + 'px'; S.line.style.top = S.ly + 'px';
      S.cap.style.top = (S.ly + FS + 36) + 'px'; S.sub.style.top = (S.ly + FS + 132) + 'px';
      // measure the counter of "0" from the real glyph
      const cv = document.createElement('canvas'); cv.width = Math.ceil(FS * 0.8); cv.height = Math.ceil(FS * 1.4);
      const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.font = `700 ${FS}px 'Barlow Semi Condensed'`;
      const m = cx.measureText('0'), A = m.fontBoundingBoxAscent, D = m.fontBoundingBoxDescent;
      cx.fillStyle = '#fff'; cx.fillText('0', 0, A);
      const img = cx.getImageData(0, 0, cv.width, cv.height).data, at = (x, y) => img[(y * cv.width + x) * 4 + 3];
      const gx0 = Math.round(m.actualBoundingBoxLeft * -1), gx1 = Math.round(m.actualBoundingBoxRight), gy0 = Math.round(A - m.actualBoundingBoxAscent), gy1 = Math.round(A + m.actualBoundingBoxDescent);
      const mx = Math.round((gx0 + gx1) / 2), my = Math.round((gy0 + gy1) / 2);
      let l = mx, r = mx, u = my, d = my;
      while (l > 0 && at(l, my) < 128) l--; while (r < cv.width - 1 && at(r, my) < 128) r++;
      while (u > 0 && at(mx, u) < 128) u--; while (d < cv.height - 1 && at(mx, d) < 128) d++;
      const sp = S.spans[HOLE_I], sr = sp.getBoundingClientRect(), lr = S.line.getBoundingClientRect();
      const top = (FS - (A + D)) / 2;                           // font box inside the 1em line box
      S.hole = { cx: S.lx + (sr.left - lr.left) + (l + r) / 2, cy: S.ly + top + (u + d) / 2, rx: (r - l) / 2, ry: (d - u) / 2 };
    },
    draw(lt, t, S) {
      // slam
      const sIn = easeOutExpo(prog(lt, 0, 0.12));
      // year roll 08 → 26
      const roll = SNAP(prog(lt, 0.5, 0.65));
      S.spans.forEach((sp) => { if (sp.col) sp.col.style.transform = `translateY(${-FS * roll}px)`; });
      S.cap1.textContent = lt < 0.625 ? 'FALCON 1 · FIRST ORBIT' : 'STARSHIP · FIRST ORBIT';   // v2: switch once the year has rolled (x2 map -> on the grid)
      const subA = GLIDE(prog(lt, 0.75, 0.95)); S.sub.style.opacity = String(subA); S.sub.style.transform = `translateY(${(1 - subA) * 16}px)`;
      // push from 29.674, dive through the "0" from 30.174
      const push = easeInQuad(prog(lt, 1.0, 1.5)), dive = easeInExpo(prog(lt, 1.5, 2.0));
      const sc0 = lerp(1.18, 1, sIn) * lerp(1, 1.5, push), sc = sc0 * lerp(1, 44, dive);
      const ax = S.hole.cx, ay = S.hole.cy;
      const m = 0.35 * push + 0.65 * easeInOutCubic(prog(lt, 1.35, 1.75));       // bring the hole to screen centre early
      const restX = 960 + (ax - 960) * sc0, restY = 540 + (ay - 540) * sc0;      // where the hole sits with a centred scale
      const hx = lerp(restX, 960, m), hy = lerp(restY, 540, m);
      S.wrap.style.transform = `translate(${hx - ax * sc}px, ${hy - ay * sc}px) scale(${sc})`;
      // window inside the counter: opens just before the push, portal grows to cover the frame
      const open = easeOutCubic(prog(lt, 0.85, 1.0));
      const rx = S.hole.rx * sc, ry = S.hole.ry * sc;
      const need = Math.max((hy - Math.max(hy - ry, 0)) / 540, (Math.min(hy + ry, 1080) - hy) / 540, (hx - Math.max(hx - rx, 0)) / 960, (Math.min(hx + rx, 1920) - hx) / 960);
      const fs = Math.max(lerp(0.45, 1, dive), need);
      S.win.style.transform = `translate(${hx - 960 * fs}px, ${hy - 540 * fs}px) scale(${fs})`;
      const lx = 960, ly = 540;                                                   // the window is centred on the hole
      // the counter of Barlow's "0" is a stadium: clip with a rounded rect slightly larger than it (the overshoot hides under the strokes)
      const hw = rx * 1.08 * open / fs, hh = ry * 1.04 * open / fs, rr = hw;
      S.win.style.clipPath = open > 0 ? `inset(${ly - hh}px ${1920 - lx - hw}px ${1080 - ly - hh}px ${lx - hw}px round ${rr}px)` : 'inset(50% 50% 50% 50%)';
    },
  });
})();
