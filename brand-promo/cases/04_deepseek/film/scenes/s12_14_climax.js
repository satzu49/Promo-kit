// S12 26.674–30.674 — climax. App Store free chart: the DeepSeek row climbs past anonymous rows (no other names, no rank
// numbers except the top slot) and takes slot 1 by 28.424; on the 28.674 bar "No.1" slams (fact N2: Newsweek / CNBC
// 2025-01-27, top free app on the US App Store), pushes, and dives through the "o" into the homepage's 探索未至之境 [Into the Unknown] (30.674).
// S13m 30.674–32.674 — one real page per beat. S13 32.674–34.674 — logo on DeepSeek blue holds a bar.
// S14 34.674–36.674 — 探索 / 未至 / 之境 [explore / the not-yet-reached / realm] one word per beat over an arc that reveals the real pages.
(() => {
  // ------------------------------------------------------------------ S12
  const RH = 150, NROW = 26, K0 = 22;                   // row pitch, anonymous rows, DeepSeek's start slot
  const CLIMB = 1.75;                                   // slot K0 → 0 over 26.674–28.424
  const FS = 620;                                       // "No.1" font size
  scene({
    id: 's12', t0: 26.674, t1: 30.674, z: 12,
    build(el, S) {
      css(el, { background: C.grey5 });
      // --- chart
      S.chart = h('div', { class: 'abs', style: { inset: '0' } }, el);
      S.head = h('div', { class: 'abs', style: { left: '160px', top: '0', width: '1600px', fontFamily: F.zh, fontWeight: 700, fontSize: '64px', color: C.ink, whiteSpace: 'pre' } }, S.chart,
        '美国 App Store · 免费榜<span style="font-weight:400;color:' + C.grey2 + ';font-size:44px">　2025.01</span>');
      const R = rng(7);
      S.rows = [];
      for (let j = 0; j < NROW; j++) {
        const r = h('div', { class: 'abs', style: { left: '160px', top: '0', width: '1600px', height: (RH - 22) + 'px', borderRadius: '28px', background: '#fff', border: `2px solid ${C.grey4}` } }, S.chart);
        h('div', { class: 'abs', style: { left: '120px', top: '16px', width: '96px', height: '96px', borderRadius: '24px', background: `hsl(${Math.floor(R() * 360)}, 35%, 82%)` } }, r);
        h('div', { class: 'abs', style: { left: '250px', top: '34px', width: (260 + R() * 280) + 'px', height: '22px', borderRadius: '11px', background: C.grey4 } }, r);
        h('div', { class: 'abs', style: { left: '250px', top: '74px', width: (160 + R() * 160) + 'px', height: '16px', borderRadius: '8px', background: C.grey5 } }, r);
        h('div', { class: 'abs', style: { right: '50px', top: '38px', width: '150px', height: '52px', borderRadius: '26px', background: C.grey5 } }, r);
        S.rows.push(r);
      }
      S.ds = h('div', { class: 'abs', style: { left: '160px', top: '0', width: '1600px', height: (RH - 22) + 'px', borderRadius: '28px', background: '#fff', border: `4px solid ${C.blue}`, boxShadow: '0 18px 50px rgba(77,107,254,0.25)' } }, S.chart);
      h('div', { class: 'abs', style: { left: '118px', top: '14px', width: '100px', height: '100px', borderRadius: '24px', background: C.blue } }, S.ds);
      h('div', { class: 'abs', style: { left: '131px', top: '34px' } }, S.ds, whaleSVG(74, '#fff'));
      h('div', { class: 'abs', style: { left: '252px', top: '26px', fontFamily: F.sans, fontWeight: 700, fontSize: '64px', lineHeight: '1.1', color: C.ink } }, S.ds, 'DeepSeek');
      h('div', { class: 'abs', style: { right: '46px', top: '34px', padding: '6px 34px', borderRadius: '30px', background: C.blueSoft, fontFamily: F.zh, fontWeight: 700, fontSize: '40px', color: C.blue } }, S.ds, '获取');
      S.one = h('div', { class: 'abs', style: { left: '0', top: '0', width: '110px', textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: '96px', lineHeight: '1', color: C.blue } }, S.chart, '1');
      // --- "No.1" on blue (the "o" is a measured ring so its counter is an exact ellipse we can dive through)
      S.big = h('div', { class: 'abs', style: { inset: '0', background: C.blue, display: 'none', overflow: 'hidden' } }, el);
      const mc = document.createElement('canvas').getContext('2d');
      mc.font = `800 ${FS}px 'DM Sans'`;
      const wN = mc.measureText('N').width, wo = mc.measureText('o').width, wR = mc.measureText('.1').width;
      const mo = mc.measureText('o'), ml = mc.measureText('l');
      S.G = { w: wN + wo + wR, oL: wN + mo.actualBoundingBoxLeft * -1, oW: mo.actualBoundingBoxRight + mo.actualBoundingBoxLeft,
        oA: mo.actualBoundingBoxAscent, oD: mo.actualBoundingBoxDescent, th: (ml.actualBoundingBoxRight + ml.actualBoundingBoxLeft) * 0.96, asc: mc.measureText('N').actualBoundingBoxAscent };
      const G = S.G;
      S.grp = h('div', { class: 'abs', style: { left: '0', top: '0', width: G.w + 'px', height: FS + 'px', transformOrigin: '0 0' } }, S.big);
      // baseline at y = BASE inside the group
      G.base = FS * 0.82;
      h('div', { class: 'abs', style: { left: '0', top: (G.base - FS * 0.82) + 'px', fontFamily: F.sans, fontWeight: 800, fontSize: FS + 'px', lineHeight: FS * 1.0 + 'px', color: '#fff', whiteSpace: 'pre', letterSpacing: '0' } }, S.grp,
        `N<span style="color:transparent">o</span>.1`);
      S.win = h('img', { class: 'abs', src: 'img/crop_home.jpg', style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', transformOrigin: '0 0', clipPath: 'ellipse(0px 0px at 0px 0px)' } }, S.big);
      S.ring = h('div', { class: 'abs', style: { left: '0', top: '0', borderRadius: '50%', border: `${G.th}px solid #fff`, boxSizing: 'border-box' } }, S.grp);
      S.cap = h('div', { class: 'abs', style: { left: '0', top: '850px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 700, fontSize: '68px', color: '#fff', whiteSpace: 'pre' } }, S.big, '2025.01 · 美国 App Store 免费榜第 1');
    },
    draw(lt, t, S) {
      // ---------- chart climb
      const onChart = lt < 2.0;
      S.chart.style.display = onChart ? '' : 'none'; S.big.style.display = onChart ? 'none' : '';
      if (onChart) {
        const e = easeInOutCubic(prog(lt, 0, CLIMB));
        const ds = K0 * (1 - e);                                      // DeepSeek's (fractional) slot
        const screenY = lerp(640, 330, e);                            // where the DeepSeek row sits on screen
        const cam = 330 + ds * RH - screenY;                          // slot y = 330 + slot*RH
        S.rows.forEach((r, j) => {
          const slot = j + clamp(j + 1 - ds);                         // rows DeepSeek has passed drop one slot
          const y = 330 + slot * RH - cam;
          r.style.display = y > -200 && y < 1200 ? '' : 'none';
          r.style.transform = `translateY(${y}px)`;
        });
        const dy = 330 + ds * RH - cam;
        S.ds.style.transform = `translateY(${dy}px) scale(${lerp(1.04, 1, e)})`;
        S.head.style.transform = `translateY(${330 - 120 - cam}px)`;
        const top = lt >= CLIMB;
        S.one.style.display = top ? '' : 'none';
        S.one.style.transform = `translate(32px, ${330 + 16 - cam}px) scale(${top ? lerp(1.5, 1, easeOutExpo(prog(lt, CLIMB, CLIMB + 0.12))) : 1})`;
        return;
      }
      // ---------- "No.1" slam → push → dive through the "o"
      const G = S.G, BIG = FS;
      const sIn = easeOutExpo(prog(lt, 2.0, 2.12));
      const push = easeInQuad(prog(lt, 2.15, 3.5));
      const dive = easeInExpo(prog(lt, 3.5, 4.0));
      const sc0 = lerp(1.3, 1, sIn) * lerp(1, 1.45, push);
      const sc = sc0 * lerp(1, 14, dive);
      // ring geometry in group coords
      const rw = G.oW, rh = G.oA + G.oD, rx0 = G.oL, ry0 = G.base - G.oA;
      S.ring.style.left = rx0 + 'px'; S.ring.style.top = ry0 + 'px'; S.ring.style.width = rw + 'px'; S.ring.style.height = rh + 'px';
      const ax = rx0 + rw / 2, ay = ry0 + rh / 2;                     // counter centre (group coords)
      const gcy = G.base - G.asc / 2;                                 // optical centre of the cap height
      const restX = 960 - (G.w / 2) * sc0 + ax * sc0, restY = 500 - gcy * sc0 + ay * sc0;
      const m = 0.35 * push + 0.65 * dive;
      const cx = lerp(restX, 960, m), cy = lerp(restY, 540, m);
      const tx = cx - ax * sc, ty = cy - ay * sc;
      S.grp.style.transform = `translate(${tx}px, ${ty}px) scale(${sc})`;
      // window inside the counter (portal: footage grows to full frame by the end of the dive; always covers the hole)
      const hx = rw / 2 - G.th, hy = rh / 2 - G.th;                    // hole radii (group units)
      const open = easeOutCubic(prog(lt, 3.3, 3.5));                 // the counter stays brand blue until the dive starts
      const fx = lerp(cx, 960, dive), fy = lerp(cy, 540, dive);
      const top = Math.max(cy - hy * sc, 0), bot = Math.min(cy + hy * sc, 1080), lft = Math.max(cx - hx * sc, 0), rgt = Math.min(cx + hx * sc, 1920);
      const need = Math.max((fy - top) / 540, (bot - fy) / 540, (fx - lft) / 960, (rgt - fx) / 960);
      const fs = Math.max(lerp(0.5, 1, dive), need);
      S.win.style.transform = `translate(${fx - 960 * fs}px, ${fy - 540 * fs}px) scale(${fs})`;
      const erx = (hx + 2) * sc * open / fs, ery = (hy + 2) * sc * open / fs;
      const lx = 960 + (cx - fx) / fs, ly = 540 + (cy - fy) / fs;
      S.win.style.clipPath = open > 0 ? `ellipse(${erx}px ${ery}px at ${lx}px ${ly}px)` : 'ellipse(0px 0px at 0px 0px)';
      const c = GLIDE(prog(lt, 2.2, 2.45)) * (1 - prog(lt, 3.0, 3.3));
      S.cap.style.opacity = String(c); S.cap.style.transform = `translateY(${(1 - c) * 20}px)`;
    },
  });

  // ------------------------------------------------------------------ S13m — one real page per beat after the dive
  const MONT = ['img/crop_home.jpg', 'img/crop_v4chart.jpg', 'img/crop_r1.jpg', 'img/nature_cover.png'];
  scene({
    id: 's13m', t0: 30.674, t1: 32.674, z: 13,
    build(el, S) {
      css(el, { background: '#fff' });
      S.imgs = MONT.map((src) => h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: src.includes('nature') ? '50% 42%' : '50% 50%', transformOrigin: '50% 50%', display: 'none' } }, el));
    },
    draw(lt, t, S) {
      const k = Math.min(3, Math.floor(lt / 0.5)), sl = lt - k * 0.5;
      S.imgs.forEach((im, i) => { im.style.display = i === k ? '' : 'none'; });
      S.imgs[k].style.transform = `scale(${1.0 + 0.16 * sl})`;
    },
  });

  // ------------------------------------------------------------------ S13 — the logo holds a bar on DeepSeek blue
  scene({
    id: 's13', t0: 32.674, t1: 34.674, z: 13,
    build(el, S) {
      css(el, { background: C.blue });
      S.logo = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, logoSVG(1000, '#fff'));
    },
    draw(lt, t, S) {
      const w = lerp(1500, 1240, easeOutExpo(prog(lt, 0, 0.2))) * (1 + 0.03 * lt), hh = w * 23 / 143;
      S.logo.style.transform = `translate(${960 - w / 2}px, ${540 - hh / 2}px) scale(${w / 1000})`;
    },
  });

  // ------------------------------------------------------------------ S14 — 探索 / 未至 / 之境 [Into the Unknown, word by word]
  const WORDS = [[0, '探索'], [0.5, '未至'], [1.0, '之境']];
  const SURF = [['#fff', C.ink]];
  const REV = ['img/nature_cover.png', 'img/crop_v4chart.jpg', 'img/crop_home.jpg', 'img/crop_r1.jpg'];
  scene({
    id: 's14', t0: 34.674, t1: 36.674, z: 14,
    build(el, S) {
      S.bg = h('div', { class: 'abs', style: { inset: '0' } }, el);
      S.revs = REV.map((src) => h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: src.includes('nature') ? '50% 45%' : '50% 40%', display: 'none' } }, el));
      S.edge = h('svg', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.edgeP = h('path', { fill: 'none', stroke: C.blue, 'stroke-width': '8' }, S.edge);
      S.line = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 700, fontSize: '250px', lineHeight: '1', whiteSpace: 'pre', letterSpacing: '0.06em' } }, el);
      S.spans = WORDS.map(([, w]) => h('span', { style: { display: 'inline-block' } }, S.line, w));
    },
    draw(lt, t, S) {
      const k = Math.floor(lt / 0.25);
      const [bg, fg] = SURF[k % SURF.length];
      S.bg.style.background = bg;
      const rise = easeOutCubic(prog(lt, 0, 0.16)), off = (1 - rise) * 380;
      const clip = `path('M0,${730 + off} Q960,${560 + off} 1920,${730 + off} L1920,1080 L0,1080 Z')`;
      S.revs.forEach((im, i) => { const on = i === k % S.revs.length; im.style.display = on ? '' : 'none'; if (on) { im.style.clipPath = clip; im.style.transform = `scale(${1.04 + 0.03 * ((lt / 0.25) % 1)})`; } });
      S.edgeP.setAttribute('d', `M0,${730 + off} Q960,${560 + off} 1920,${730 + off}`);
      S.edgeP.setAttribute('stroke', C.blue);
      let wi = 0; WORDS.forEach(([at], i) => { if (lt >= at) wi = i; });
      S.line.style.color = fg;
      S.spans.forEach((sp, i) => { const u = easeOutBack(prog(lt, WORDS[i][0], WORDS[i][0] + 0.12), 2); sp.style.visibility = i <= wi ? 'visible' : 'hidden'; sp.style.transform = `translateY(${(1 - clamp(u)) * 20}px) scale(${lerp(0.9, 1, u)})`; });
      S.line.style.transform = `translateY(${200 + off * 0.2}px)`;
    },
  });
})();
