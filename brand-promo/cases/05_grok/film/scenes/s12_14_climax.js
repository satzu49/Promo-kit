// S12 26.674–30.674 — climax.
//   26.674–28.674 launch sequence on real SpaceX photography (Falcon Heavy on the pad at sunset → Starlink ignition → Falcon Heavy
//   liftoff), cuts accelerating 0.5 → 0.25 → 0.125 s (punch-ins on the liftoff).
//   28.674 v2: the Grok MARK slams on black, pushes, and from 30.174 dives through the open half of its ring (beside the slash)
//   into the real Webb deep field — rockets at the start (the opening dives through the "o"), the universe at the climax.
// S13m 30.674–32.674 — one full-frame photo per beat.
// S13 32.674–36.674 — the mission, one word per beat: UNDERSTAND / THE / UNIVERSE (fact B3, x.ai/company: "We build AI to
//   understand the universe."), then an arc opens under it with real photos changing every 0.25 s, and 用 AI 理解宇宙 [understand the universe with AI].
(() => {
  // ------------------------------------------------------------------ S12
  const SEQ = [[0, 'img/spacex/sx_03.jpg', 1.06, '50% 60%'], [0.5, 'img/spacex/sx_10.jpg', 1.06, '50% 70%'], [1.0, 'img/spacex/sx_15.jpg', 1.05, '40% 40%'],
    [1.25, 'img/spacex/sx_15.jpg', 1.3, '38% 35%'], [1.5, 'img/spacex/sx_16.jpg', 1.08, '85% 30%'], [1.625, 'img/spacex/sx_16.jpg', 1.3, '88% 25%'], [1.75, 'img/spacex/sx_16.jpg', 1.55, '90% 20%'], [1.875, 'img/spacex/sx_16.jpg', 1.8, '92% 15%']];
  const MW = 860;                                   // mark width at rest (px)
  const U = MW / MARK_VB[2];                        // px per logo unit
  const MH = MARK_VB[3] * U;
  const RING = { cx: 17.5, cy: 16.5, r: 8.7 };      // measured inner circle of the ring (logo units); the slash sits lower-right
  const AIM = { x: 13.8, y: 13.9 };                 // dive target: middle of the open upper-left half
  scene({
    id: 's12', t0: 26.674, t1: 30.674, z: 12,
    build(el, S) {
      css(el, { background: '#000' });
      S.seq = h('div', { class: 'abs', style: { inset: '0', overflow: 'hidden' } }, el);
      S.shots = SEQ.map(([, src, , pos]) => h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: pos, transformOrigin: pos.replace(/ /, ' '), display: 'none' } }, S.seq));
      S.big = h('div', { class: 'abs', style: { inset: '0', background: '#000', display: 'none', overflow: 'hidden' } }, S.seq.parentNode);
      S.win = h('img', { class: 'abs', src: 'img/spacex/webb_deep.jpg', style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: '40% 40%', transformOrigin: '0 0', clipPath: 'circle(0px at 0px 0px)' } }, S.big);
      S.word = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, S.big, grokMarkSVG(MW, '#fff'));
    },
    draw(lt, t, S) {
      const onSeq = lt < 2.0;
      S.seq.style.display = onSeq ? '' : 'none'; S.big.style.display = onSeq ? 'none' : '';
      if (onSeq) {
        let k = 0; SEQ.forEach(([at], i) => { if (lt >= at) k = i; });
        const sl = lt - SEQ[k][0];
        S.shots.forEach((im, i) => { im.style.display = i === k ? '' : 'none'; });
        S.shots[k].style.transform = `translateY(${-120 * sl}px) scale(${SEQ[k][2] * (1 + 0.1 * sl)})`;   // drift up: the rocket keeps climbing
        return;
      }
      // mark slam → push → dive through the open half of the ring into deep space
      const sIn = easeOutExpo(prog(lt, 2.0, 2.12));
      const push = easeInQuad(prog(lt, 2.15, 3.5));
      const dive = easeInExpo(prog(lt, 3.5, 4.0));
      const sc0 = lerp(1.3, 1, sIn) * lerp(1, 1.35, push);
      const sc = sc0 * lerp(1, 26, dive);
      const P = (ux, uy) => [(ux - MARK_VB[0]) * U, (uy - MARK_VB[1]) * U];   // logo units → mark px
      const [ax, ay] = P(AIM.x, AIM.y), [rx, ry] = P(RING.cx, RING.cy);
      const restX = 960 - (MW / 2) * sc0 + ax * sc0, restY = 540 - (MH / 2) * sc0 + ay * sc0;
      const m = 0.4 * push + 0.6 * dive;
      const cx = lerp(restX, 960, m), cy = lerp(restY, 540, m);       // aim point on screen
      const tx = cx - ax * sc, ty = cy - ay * sc;
      S.word.style.transform = `translate(${tx}px, ${ty}px) scale(${sc})`;
      // window = the ring's inner circle (the white strokes and the slash sit on top); opens as the dive starts
      const wx = tx + rx * sc, wy = ty + ry * sc, wr = RING.r * U * sc;
      const open = easeOutCubic(prog(lt, 3.3, 3.5));
      // the deep field stays put behind the mark (a real window, not glued to the zoom) and pushes in slowly, ending at the exact
      // framing S13m opens on (scale 1.12 about 40% 40%) so the cut at 30.674 is invisible
      const OX = 768, OY = 432, fs = 1 + 0.12 * clamp(prog(lt, 3.3, 4.0));
      S.win.style.transform = `translate(${OX - OX * fs}px, ${OY - OY * fs}px) scale(${fs})`;
      const lx = OX + (wx - OX) / fs, ly = OY + (wy - OY) / fs;
      S.win.style.clipPath = open > 0 ? `circle(${wr * open / fs}px at ${lx}px ${ly}px)` : 'circle(0px at 0px 0px)';
    },
  });

  // ------------------------------------------------------------------ S13m — one full-frame photo per beat
  const MONT = [[0, 'img/spacex/webb_deep.jpg', '40% 40%', 1.12], [0.5, 'img/spacex/sx_08.jpg', '50% 55%', 1.04], [1.0, 'img/spacex/sx_07.jpg', '50% 40%', 1.04], [1.25, 'img/spacex/sx_14c.jpg', '50% 50%', 1.04],
    [1.5, 'img/spacex/sx_01.jpg', '35% 50%', 1.5], [1.625, 'img/spacex/sx_15.jpg', '42% 62%', 1.6], [1.75, 'img/spacex/sx_05.jpg', '30% 60%', 1.7], [1.875, 'img/spacex/sx_13.jpg', '35% 40%', 1.6]];
  scene({
    id: 's13m', t0: 30.674, t1: 32.674, z: 13,
    build(el, S) {
      css(el, { background: '#000' });
      S.imgs = MONT.map(([, src, pos]) => h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: pos, transformOrigin: pos, display: 'none' } }, el));
    },
    draw(lt, t, S) {
      let k = 0; MONT.forEach(([at], i) => { if (lt >= at) k = i; });
      const sl = lt - MONT[k][0];
      S.imgs.forEach((im, i) => { im.style.display = i === k ? '' : 'none'; });
      S.imgs[k].style.transform = `scale(${MONT[k][3] * (1 + 0.16 * sl)})`;
    },
  });

  // ------------------------------------------------------------------ S13 — UNDERSTAND / THE / UNIVERSE
  const WORDS = [[0, 'UNDERSTAND'], [0.5, 'THE'], [1.0, 'UNIVERSE']];
  const REV = [['img/spacex/sx_15.jpg', '45% 70%', 1.8], ['img/spacex/sx_08.jpg', '48% 62%', 2.2], ['img/spacex/sx_07.jpg', '40% 35%', 1.5], ['img/spacex/sx_10.jpg', '50% 80%', 1.9], ['img/spacex/sx_05.jpg', '28% 70%', 2.0], ['img/spacex/sx_13.jpg', '40% 55%', 1.7]];   // close-ups: plume, splash, steel, flame
  scene({
    id: 's13', t0: 32.674, t1: 36.674, z: 13,
    build(el, S) {
      css(el, { background: '#000' });
      S.revBox = h('div', { class: 'abs', style: { inset: '0', overflow: 'hidden' } }, el);   // the arc clip lives on this box so zooming a photo never moves the arc
      S.revs = REV.map(([src, pos]) => h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: pos, transformOrigin: pos, display: 'none' } }, S.revBox));
      S.edge = h('svg', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.edgeP = h('path', { fill: 'none', stroke: '#fff', 'stroke-width': '4' }, S.edge);
      S.line = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', textAlign: 'center', fontFamily: F.cond, fontWeight: 700, lineHeight: '1', whiteSpace: 'pre', color: '#fff', transformOrigin: '960px 0' } }, el);
      S.spans = WORDS.map(([, w]) => h('span', { style: { display: 'inline-block', margin: '0 0.12em' } }, S.line, w));
      S.zh = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 700, fontSize: '96px', color: '#fff', letterSpacing: '0.16em', whiteSpace: 'pre' } }, el, '用 AI 理解宇宙');
    },
    draw(lt, t, S) {
      // words: one per beat, each lands big then the line settles to one row
      let wi = 0; WORDS.forEach(([at], i) => { if (lt >= at) wi = i; });
      const full = lt >= 1.5;
      const size = full ? lerp(190, 150, SNAP(prog(lt, 1.5, 1.75))) : 330;
      S.line.style.fontSize = size + 'px';
      S.spans.forEach((sp, i) => {
        const u = easeOutBack(prog(lt, WORDS[i][0], WORDS[i][0] + 0.12), 2);
        const show = full ? true : i === wi;              // before 1.5 s: only the current word, huge; then all three
        sp.style.display = show ? 'inline-block' : 'none';
        sp.style.transform = full ? 'none' : `translateY(${(1 - clamp(u)) * 24}px) scale(${lerp(0.88, 1, u)})`;
      });
      const rise = easeOutCubic(prog(lt, 1.5, 1.7)), off = (1 - rise) * 600;
      const y0 = full ? lerp(380, 200, SNAP(prog(lt, 1.5, 1.75))) : 380;
      S.line.style.transform = `translateY(${y0}px) scale(${1 + 0.03 * Math.max(0, lt - 1.5)})`;
      // arc reveal from 1.5 s, photos every 0.25 s
      const k = Math.floor(Math.max(0, lt - 1.5) / 0.25);
      const clip = `path('M0,${640 + off} Q960,${520 + off} 1920,${640 + off} L1920,1080 L0,1080 Z')`;
      S.revBox.style.clipPath = clip;
      S.revs.forEach((im, i) => { const on = full && i === k % S.revs.length; im.style.display = on ? '' : 'none'; if (on) im.style.transform = `scale(${REV[i][2] * (1.0 + 0.05 * ((lt / 0.25) % 1))})`; });
      S.edgeP.setAttribute('d', full ? `M0,${640 + off} Q960,${520 + off} 1920,${640 + off}` : '');
      const z = GLIDE(prog(lt, 2.0, 2.3));
      S.zh.style.opacity = String(z); S.zh.style.transform = `translateY(${380 + (1 - z) * 20}px)`;
    },
  });
})();
