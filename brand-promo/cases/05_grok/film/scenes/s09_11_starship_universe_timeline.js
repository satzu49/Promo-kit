// S09 16.674–18.674 — photo wall of real SpaceX images 1 → 4 → 16 → 64 (v2), merger text over a dark band.
// S10 18.674–20.674 — Webb's First Deep Field (NASA/ESA/CSA/STScI, public domain), a tight zoom on the bright star (a different
//   framing from the end card), the mission "Accelerate human scientific discovery." lands by word group on 8ths (fact B3).
// S11 20.674–26.674 — dark timeline, 6 milestones, one per bar-half (facts T2, T3, T5, T6, T8, T10); mechanics from the
//   DeepSeek timeline (only the focused card visible; big date under each node; camera follows; moves settle in 0.3 s).
(() => {
  // ------------------------------------------------------------------ S09 photo wall (the "quantity hit" of both reference films)
  // 16.674 one full-frame photo (Starship at night) → 17.174 2×2 → 17.674 4×4 → 18.174 8×8, hard cuts on the beat; the Starship tile
  // keeps converging on the same screen point (its bottom-right corner stays at 960,540) with a white outline so the eye can follow it.
  // Merger text over a flat dark band: 2026.02.02 / "xAI joins SpaceX" (x.ai/news title, T8/S1) / xAI 加入 SpaceX [xAI joins SpaceX].
  const WALL = ['sx_01', 'sx_03', 'sx_05', 'sx_07', 'sx_08', 'sx_10', 'sx_11c', 'sx_13', 'sx_14c', 'sx_06c'];
  const LEVELS = [1, 2, 4, 8];
  scene({
    id: 's09', t0: 16.674, t1: 18.674, z: 9,
    build(el, S) {
      css(el, { background: '#000' });
      S.wrap = h('div', { class: 'abs', style: { inset: '0', transformOrigin: '960px 540px' } }, el);
      const R = rng(42);
      S.grids = LEVELS.map((n) => {
        const g = h('div', { class: 'abs', style: { inset: '0', display: 'none' } }, S.wrap);
        const tw = 1920 / n, th = 1080 / n, gap = n === 1 ? 0 : n === 8 ? 3 : 5;
        const si = n === 1 ? 0 : (n / 2 - 1) * n + (n / 2 - 1);       // the Starship tile: bottom-right corner at (960,540)
        for (let i = 0; i < n * n; i++) {
          const cx = i % n, cy = Math.floor(i / n), star = i === si;
          const name = star ? 'sx_06c' : WALL[(i * 7 + n * 3 + Math.floor(R() * 3)) % (WALL.length - 1)];
          const t = h('div', { class: 'abs', style: { left: (cx * tw + gap / 2) + 'px', top: (cy * th + gap / 2) + 'px', width: (tw - gap) + 'px', height: (th - gap) + 'px', overflow: 'hidden', background: '#000' } }, g);
          const src = n === 1 ? 'img/spacex/sx_06c.jpg' : `img/spacex/small/${name}.jpg`;
          const z = star ? 1.3 : 1 + R() * 0.7, ox = Math.round(20 + R() * 60), oy = Math.round(25 + R() * 50);   // the Starship photo is zoomed from the top so the sand graffiti at its bottom stays out of frame
          h('img', { src, style: { position: 'absolute', left: '0', top: '0', width: '100%', height: '100%', objectFit: 'cover', objectPosition: star ? '45% 0%' : `${ox}% ${oy}%`, transform: `scale(${z.toFixed(3)})`, transformOrigin: star ? '45% 0%' : `${ox}% ${oy}%` } }, t);
          if (star && n > 1) h('div', { class: 'abs', style: { inset: '0', border: '3px solid #fff', boxSizing: 'border-box' } }, t);
        }
        return g;
      });
      S.band = h('div', { class: 'abs', style: { left: '0', top: '640px', width: '1920px', height: '440px', background: 'rgba(0,0,0,0.78)' } }, el);
      S.date = h('div', { class: 'abs', style: { left: '140px', top: '668px', fontFamily: F.cond, fontWeight: 700, fontSize: '180px', lineHeight: '1', letterSpacing: '0.01em', color: '#fff', whiteSpace: 'pre' } }, el, '2026.02.02');
      S.head = h('div', { class: 'abs', style: { left: '146px', top: '862px', fontFamily: F.sans, fontWeight: 600, fontSize: '100px', lineHeight: '1', color: '#fff', whiteSpace: 'pre' } }, el, 'xAI joins SpaceX');
      S.zh = h('div', { class: 'abs', style: { left: '150px', top: '982px', fontFamily: F.zh, fontWeight: 700, fontSize: '56px', lineHeight: '1', color: 'rgba(255,255,255,0.85)', whiteSpace: 'pre' } }, el, 'xAI 加入 SpaceX');
    },
    draw(lt, t, S) {
      const k = Math.min(3, Math.floor(lt / 0.5));
      S.grids.forEach((g, i) => { g.style.display = i === k ? '' : 'none'; });
      S.wrap.style.transform = `scale(${1 + 0.04 * (lt / 2)})`;
      const land = (e, at, dy) => { const a = easeOutExpo(prog(lt, at, at + 0.2)); e.style.opacity = String(lt >= at ? clamp(a * 1.6) : 0); e.style.transform = `translateY(${(1 - a) * dy}px)`; };
      S.band.style.display = lt >= 0.5 ? '' : 'none';
      land(S.date, 0.5, 50); land(S.head, 1.0, 40); land(S.zh, 1.5, 26);
    },
  });

  // ------------------------------------------------------------------ S10 Webb deep field + mission
  const IW = 1920, IH = Math.round(1920 * 2449 / 2400);      // natural aspect of webb_deep.jpg
  const STAR = [0.425 * IW, 0.383 * IH];                         // the bright 8-spike star (image coords)
  const SX0 = 620, SY0 = 330;                                    // where the star sits on screen
  const GROUPS = [['Accelerate'], ['human', 'scientific'], ['discovery.']];
  const GAT = [0.25, 0.5, 0.75];                                 // 18.924 / 19.174 / 19.424
  scene({
    id: 's10', t0: 18.674, t1: 20.674, z: 10,
    build(el, S) {
      css(el, { background: '#000' });
      S.img = h('img', { class: 'abs', src: 'img/spacex/webb_deep.jpg', style: { left: (SX0 - STAR[0]) + 'px', top: (SY0 - STAR[1]) + 'px', width: IW + 'px', height: IH + 'px', transformOrigin: `${STAR[0]}px ${STAR[1]}px` } }, el);
      S.shade = h('div', { class: 'abs', style: { inset: '0', background: 'rgba(0,0,0,0.38)' } }, el);
      const st = { fontFamily: F.sans, fontWeight: 600, fontSize: '128px', lineHeight: '1', color: '#fff', whiteSpace: 'pre', letterSpacing: '0.005em' };
      // two centred lines: "Accelerate human" / "scientific discovery."
      const L1 = h('div', { class: 'abs', style: { left: '0', top: '470px', width: '1920px', textAlign: 'center', ...st } }, el);
      const L2 = h('div', { class: 'abs', style: { left: '0', top: '622px', width: '1920px', textAlign: 'center', ...st } }, el);
      const mk = (parent, w, gi) => { const s = h('span', { style: { display: 'inline-block' } }, parent, w); s.dataset.g = gi; return s; };
      S.words = [mk(L1, 'Accelerate', 0), mk(L1, ' ', 1), mk(L1, 'human', 1), mk(L2, 'scientific', 1), mk(L2, ' ', 2), mk(L2, 'discovery.', 2)];
      S.zh = h('div', { class: 'abs', style: { left: '0', top: '808px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 700, fontSize: '56px', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.88)', whiteSpace: 'pre' } }, el, '加速人类科学发现');
    },
    draw(lt, t, S) {
      // continuous push into the star (accelerating slightly); the cut in lands at 1.5×
      S.img.style.transform = `scale(${lerp(1.5, 1.85, prog(lt, 0, 2) * (0.7 + 0.3 * prog(lt, 0, 2)))})`;
      S.words.forEach((w) => {
        const at = GAT[+w.dataset.g], a = easeOutExpo(prog(lt, at, at + 0.18));
        w.style.opacity = String(lt >= at ? clamp(a * 1.5) : 0);
        w.style.transform = `translateY(${(1 - a) * 40}px) scale(${lerp(1.12, 1, a)})`;
      });
      const z = GLIDE(prog(lt, 1.25, 1.5));
      S.zh.style.opacity = String(z); S.zh.style.transform = `translateY(${(1 - z) * 20}px)`;
    },
  });

  // ------------------------------------------------------------------ S11 timeline (dark) — v2
  // camera pulled back: the focused card plus dimmed neighbours left/right; continuous slide (a fast move from each landing beat
  // plus a slow drift); every card has a small real visual; dates sit below-right of the node where the rising line never passes;
  // cards stand on a tall stem so the line clears their corners.
  const T0 = 20.674, T1 = 26.674;
  const CARDS = [
    ['2023.11', ['Grok 发布'], { mark: true }, 20.674],
    ['2024.03', ['Grok-1 开源', '314B'], { photo: 'img/crop_grok1_specs.jpg', pos: '30% 50%' }, 21.674],
    ['2025.02', ['Grok 3', 'The Age of Reasoning Agents'], { chip: 'Think' }, 22.674],
    ['2025.07', ['Grok 4'], { modes: ['Auto', 'Fast', 'Expert', 'Heavy'] }, 23.674],
    ['2026.02', ['xAI 加入', 'SpaceX'], { photo: 'img/spacex/sx_08.jpg', pos: '50% 60%' }, 24.674],
    ['2026.09', ['Grok 4.7'], { hero: true, ctx: '500K context' }, 25.674],
  ];
  const SPX = 1000, SPY = -260, STEM = 140;   // spacing along the line; stem from node to card bottom
  const CW = 860, CH = 440, WS = 0.62;       // card size (world units); world scale (camera pulled back)
  const SLOPE = SPY / SPX;
  scene({
    id: 's11', t0: T0, t1: T1, z: 11,
    build(el, S) {
      css(el, { background: '#000' });
      S.world = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', transformOrigin: '0 0' } }, el);
      h('div', { class: 'abs', style: { left: '-3000px', top: '0', width: '16000px', height: '6px', background: '#fff', transformOrigin: '3000px 3px', transform: `translate(0px, -3px) rotate(${Math.atan2(SPY, SPX)}rad)` } }, S.world);
      S.items = CARDS.map(([lab, lines, ex], i) => {
        const x = i * SPX, y = i * SPY;                       // node position (world)
        const cw = ex.hero ? 900 : CW, ch = ex.hero ? 470 : CH;
        const g = h('div', { class: 'abs', style: { left: '0', top: '0' } }, S.world);
        h('div', { class: 'abs', style: { left: (x - 2.5) + 'px', top: (y - STEM) + 'px', width: '5px', height: STEM + 'px', background: '#fff' } }, g);
        const card = h('div', { class: 'abs', style: { left: (x - cw / 2) + 'px', top: (y - STEM - ch) + 'px', width: cw + 'px', height: ch + 'px', borderRadius: '26px', background: ex.hero ? '#fff' : C.coal, border: ex.hero ? 'none' : `2px solid ${C.steel}`, overflow: 'hidden', transformOrigin: '50% 100%' } }, g);
        const fg = ex.hero ? C.black : '#fff';
        const fs = ex.hero ? 150 : ex.photo ? 80 : 92;
        let tx = 56, tw = cw - 96;
        if (ex.photo) {
          h('img', { src: ex.photo, style: { position: 'absolute', left: '34px', top: '34px', width: '330px', height: (ch - 68) + 'px', objectFit: 'cover', objectPosition: ex.pos, borderRadius: '12px' } }, card);
          tx = 400; tw = cw - tx - 30;
        }
        if (ex.mark) h('div', { class: 'abs', style: { left: '56px', top: '60px' } }, card, grokMarkSVG(150, '#fff'));
        if (ex.chip) h('div', { class: 'abs', style: { left: '56px', top: '56px', padding: '10px 34px', borderRadius: '40px', border: `3px solid ${C.grey3}`, fontFamily: F.sans, fontWeight: 600, fontSize: '50px', color: '#fff', whiteSpace: 'pre' } }, card, ex.chip);
        if (ex.modes) {
          const row = h('div', { class: 'abs', style: { left: '56px', top: '58px', display: 'flex', gap: '14px' } }, card);
          ex.modes.forEach((m, k) => h('div', { style: { padding: '8px 24px', borderRadius: '30px', border: `2px solid ${k === 2 ? '#fff' : C.steel}`, background: k === 2 ? '#fff' : 'transparent', color: k === 2 ? C.black : C.grey3, fontFamily: F.sans, fontWeight: 600, fontSize: '40px', whiteSpace: 'pre' } }, row, m));
        }
        const sizes = lines.map((ln, k) => (lines.length === 2 && k === 1 && !ex.photo ? 58 : fs));
        let ty;
        if (ex.mark || ex.chip || ex.modes) ty = ch - 70 - sizes.reduce((a, b) => a + b * 1.2, 0);
        else if (ex.hero) ty = 70;
        else ty = (ch - sizes.reduce((a, b) => a + b * 1.2, 0)) / 2;
        lines.forEach((ln, k) => {
          h('div', { class: 'abs', style: { left: tx + 'px', top: ty + 'px', width: tw + 'px', fontFamily: ex.hero ? F.cond : F.zh, fontWeight: 700, fontSize: sizes[k] + 'px', lineHeight: '1.2', color: lines.length === 2 && k === 1 && !ex.photo ? C.grey3 : fg, whiteSpace: 'nowrap', textAlign: ex.hero ? 'center' : 'left' } }, card, ln);
          ty += sizes[k] * 1.2;
        });
        if (ex.ctx) h('div', { class: 'abs', style: { left: '0', top: (ch - 150) + 'px', width: cw + 'px', textAlign: 'center' } }, card,
          `<span style="display:inline-block;padding:12px 40px;border-radius:44px;background:${C.black};color:#fff;font:600 54px ${F.sans};white-space:pre">${ex.ctx}</span>`);
        // date: below-right of the node — the line rises to the right, so this region never meets it
        const year = h('div', { class: 'abs', style: { left: (x - 30) + 'px', top: (y + 34) + 'px', fontFamily: F.cond, fontWeight: 700, fontSize: '250px', lineHeight: '1', letterSpacing: '0.005em', color: '#fff', transformOrigin: '30px 0', whiteSpace: 'pre' } }, g, lab);
        const node = h('div', { class: 'abs', style: { left: (x - 17) + 'px', top: (y - 17) + 'px', width: '34px', height: '34px', borderRadius: '17px', background: '#000', border: '6px solid #fff', boxSizing: 'border-box' } }, g);
        return { g, card, node, year, land: CARDS[i][3] - T0 };
      });
      S.head = h('div', { class: 'abs', style: { left: '90px', top: '64px', fontFamily: F.sans, fontWeight: 500, fontSize: '40px', letterSpacing: '0.06em', color: 'rgba(255,255,255,0.7)', whiteSpace: 'pre' } }, el, 'Grok · 2023 → 2026');
    },
    draw(lt, t, S) {
      // continuous slide: from each landing beat a fast move covers 85% of the step in 0.45 s, the rest drifts until the next beat
      const L = S.items.map((it) => it.land);
      // position = sum of the moves that started on landing beats 1..5 (fast 85% in 0.45 s) + the slow drift between them
      let f = 0;
      for (let i = 1; i < L.length; i++) f += 0.85 * easeOutCubic(prog(lt, L[i], L[i] + 0.45)) + 0.15 * prog(lt, L[i - 1] + 0.45, L[i] + 0.45);
      f = Math.min(f, L.length - 1);
      const enter = GLIDE(prog(lt, 0, 0.35));
      const push = 1 + 0.04 * (lt / 6);
      const ws = WS * push;
      // focused node sits at screen (900, 650): card above, date below-right, neighbours left/right
      const nx = f * SPX, ny = f * SPY;
      S.world.style.transform = `translate(${900 - nx * ws}px, ${650 - ny * ws + (1 - enter) * 60}px) scale(${ws})`;
      S.items.forEach((it, i) => {
        const d = Math.abs(i - f);
        const near = clamp(1 - d);                               // 1 at focus → 0 one step away
        it.card.style.transform = `scale(${lerp(0.78, 1.12, near)})`;
        it.card.style.opacity = String(d > 1.6 ? 0 : lerp(0.32, 1, near));
        it.g.style.opacity = String((d > 1.7 ? 0 : 1) * (i === 0 ? 1 : enter));
        it.node.style.background = d < 0.5 ? '#fff' : '#000';
        it.year.style.color = d < 0.5 ? '#fff' : C.steel;
        it.year.style.opacity = String(clamp(1 - d * 0.9));
        it.year.style.transform = `scale(${lerp(0.6, 1, near)})`;
      });
    },
  });
})();
