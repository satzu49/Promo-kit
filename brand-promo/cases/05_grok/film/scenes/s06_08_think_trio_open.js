// S06 10.674–12.674 — Grok "Think" demo (fact B7: "Grok 3 (Think)"), dark chat UI framed tight; the answer is fact B5
//   ("Grok is an AI modeled after the Hitchhiker's Guide to the Galaxy"). No timers, no numbers.
// S07 12.674–14.674 — the SpaceX × xAI vision, one word per beat (fact S2: "with AI, rockets, space-based internet"),
//   then a 3-panel split + "SpaceX × xAI · 2026.02.02" (fact S1).
// S08 14.674–16.674 — open weights: the real GitHub Grok-1 README "Model Specifications" close-up, push to "Parameters: 314B",
//   box snaps on 15.174, hard cut to "314B" on 15.674, caption on 15.924 (facts T3 / N3).
(() => {
  // ------------------------------------------------------------------ S06
  // v2: everything already on screen at 10.674, chat centred and filling the frame (answer 100px), thoughts one per 16th,
  // answer finished by ~12.15 so it holds > 0.5 s.
  scene({
    id: 's06', t0: 10.674, t1: 12.674, z: 6,
    build(el, S) {
      css(el, { background: C.night });
      S.cam = h('div', { class: 'abs', style: { inset: '0', transformOrigin: '960px 540px' } }, el);
      S.bub = h('div', { class: 'abs', style: { right: '160px', top: '96px', padding: '30px 64px', borderRadius: '60px', background: C.steel, fontFamily: F.zh, fontWeight: 500, fontSize: '80px', lineHeight: '1.25', color: '#fff', whiteSpace: 'pre' } }, S.cam, '用一句话介绍你自己');
      S.av = h('div', { class: 'abs', style: { left: '160px', top: '300px', width: '124px', height: '124px', borderRadius: '62px', background: C.coal, border: `2px solid ${C.steel}`, display: 'flex', alignItems: 'center', justifyContent: 'center' } }, S.cam, grokMarkSVG(78, '#fff'));
      S.head = h('div', { class: 'abs', style: { left: '316px', top: '314px', padding: '10px 36px', borderRadius: '48px', background: C.coal, border: `2px solid ${C.steel}`, fontFamily: F.sans, fontWeight: 600, fontSize: '62px', lineHeight: '1.1', color: C.grey3, whiteSpace: 'pre' } }, S.cam, 'Think');
      S.rule = h('div', { class: 'abs', style: { left: '336px', top: '448px', width: '5px', height: '0px', background: C.steel } }, S.cam);
      S.th = ['用户想要一句自我介绍。', '说清楚我是谁、灵感从哪来。', '简洁一点。'].map((str, i) => {
        const e = h('div', { class: 'abs', style: { left: '376px', top: (452 + i * 88) + 'px', fontFamily: F.zh, fontSize: '64px', lineHeight: '1.2', color: C.grey2, whiteSpace: 'pre' } }, S.cam, '');
        e.dataset.s = str; return e;
      });
      S.ans = ['我是 Grok，灵感来自', '《银河系漫游指南》的 AI。'].map((str, i) => {
        const e = h('div', { class: 'abs', style: { left: '160px', top: (744 + i * 122) + 'px', fontFamily: F.zh, fontWeight: 700, fontSize: '100px', lineHeight: '1.18', color: '#fff', whiteSpace: 'pre' } }, S.cam, '');
        e.dataset.s = str; return e;
      });
    },
    draw(lt, t, S) {
      S.cam.style.transform = `scale(${1 + 0.05 * easeInQuad(prog(lt, 0, 2))})`;
      const b = easeOutExpo(prog(lt, 0, 0.1));
      [S.bub, S.av, S.head].forEach((e) => { e.style.transform = `translateY(${(1 - b) * 36}px)`; });
      S.rule.style.height = `${lerp(0, 3 * 88 - 12, easeOutCubic(prog(lt, 0.1, 0.5)))}px`;
      S.th.forEach((e, i) => { const a = 0.125 * (i + 1); e.textContent = typed(e.dataset.s, prog(lt, a, a + 0.1)); });
      const s0 = S.ans[0].dataset.s, s1 = S.ans[1].dataset.s, total = s0.length + s1.length;
      const n = Math.floor(clamp(prog(lt, 0.6, 1.47)) * total + 1e-6);       // done by 12.144
      S.ans[0].textContent = s0.slice(0, Math.min(n, s0.length));
      S.ans[1].textContent = s1.slice(0, Math.max(0, n - s0.length));
    },
  });

  // ------------------------------------------------------------------ S07
  const PANELS = [['mark', 'AI'], ['img/spacex/sx_13.jpg', 'ROCKETS', '42% 50%'], ['img/spacex/sx_10.jpg', 'SPACE-BASED INTERNET', '50% 62%']];
  scene({
    id: 's07', t0: 12.674, t1: 14.674, z: 7,
    build(el, S) {
      css(el, { background: '#000' });
      // beat 1 — AI + mark
      S.a = h('div', { class: 'abs', style: { inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '90px', transformOrigin: '960px 540px' } }, el);
      h('div', {}, S.a, grokMarkSVG(420, '#fff'));
      h('div', { style: { fontFamily: F.cond, fontWeight: 700, fontSize: '560px', lineHeight: '0.8', color: '#fff', letterSpacing: '-0.01em', marginTop: '40px' } }, S.a, 'AI');
      // beat 2 — ROCKETS
      S.b = h('div', { class: 'abs', style: { inset: '0', overflow: 'hidden' } }, el);
      S.bImg = h('img', { class: 'abs', src: 'img/spacex/sx_13.jpg', style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: '45% 50%', transformOrigin: '50% 50%' } }, S.b);
      h('div', { class: 'abs', style: { inset: '0', background: 'rgba(0,0,0,0.4)' } }, S.b);
      S.bTxt = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.cond, fontWeight: 700, fontSize: '430px', lineHeight: '1', color: '#fff', letterSpacing: '0.01em', transformOrigin: '960px 540px' } }, S.b, 'ROCKETS');
      // beat 3 — SPACE-BASED INTERNET
      S.c = h('div', { class: 'abs', style: { inset: '0', overflow: 'hidden' } }, el);
      S.cImg = h('img', { class: 'abs', src: 'img/spacex/sx_10.jpg', style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: '50% 60%', transformOrigin: '50% 50%' } }, S.c);
      h('div', { class: 'abs', style: { inset: '0', background: 'rgba(0,0,0,0.4)' } }, S.c);
      S.cTxt = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: F.cond, fontWeight: 700, fontSize: '270px', lineHeight: '0.95', color: '#fff', textAlign: 'center', transformOrigin: '960px 540px' } }, S.c, 'SPACE-BASED<br>INTERNET');
      // beat 4 — 3-panel split + caption
      S.d = h('div', { class: 'abs', style: { inset: '0', background: '#000' } }, el);
      S.pan = PANELS.map(([src, word, pos], i) => {
        const p = h('div', { class: 'abs', style: { left: (i * 640) + 'px', top: '0', width: '640px', height: '930px', overflow: 'hidden', background: '#000', borderRight: i < 2 ? '4px solid #000' : 'none' } }, S.d);
        let img = null;
        if (src === 'mark') h('div', { class: 'abs', style: { left: '170px', top: '250px' } }, p, grokMarkSVG(300, '#fff'));
        else { img = h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '640px', height: '930px', objectFit: 'cover', objectPosition: pos, transformOrigin: '50% 50%' } }, p); h('div', { class: 'abs', style: { inset: '0', background: 'rgba(0,0,0,0.3)' } }, p); }
        h('div', { class: 'abs', style: { left: '0', top: '760px', width: '640px', textAlign: 'center', fontFamily: F.cond, fontWeight: 700, fontSize: word.length > 10 ? '58px' : '84px', lineHeight: '1', color: '#fff', whiteSpace: 'pre' } }, p, word);
        return { p, img };
      });
      S.cap = h('div', { class: 'abs', style: { left: '0', top: '966px', width: '1920px', textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: '46px', color: '#fff', letterSpacing: '0.08em', whiteSpace: 'pre' } }, S.d, 'SpaceX × xAI · 2026.02.02');
    },
    draw(lt, t, S) {
      const k = Math.min(3, Math.floor(lt / 0.5)), sl = lt - k * 0.5;
      [S.a, S.b, S.c, S.d].forEach((e, i) => { e.style.display = i === k ? (i === 0 ? 'flex' : 'block') : 'none'; });
      const slam = lerp(1.3, 1, easeOutExpo(prog(sl, 0, 0.1)));
      const push = 1.04 + 0.16 * sl;
      if (k === 0) S.a.style.transform = `scale(${slam * (1 + 0.05 * sl)})`;
      if (k === 1) { S.bImg.style.transform = `scale(${push})`; S.bTxt.style.transform = `scale(${slam})`; }
      if (k === 2) { S.cImg.style.transform = `scale(${push})`; S.cTxt.style.transform = `scale(${slam})`; }
      if (k === 3) {
        S.pan.forEach(({ p, img }, i) => {
          const a = 0.125 * i, u = easeOutExpo(prog(sl, a, a + 0.12));
          p.style.opacity = String(sl >= a ? 1 : 0); p.style.transform = `translateY(${(1 - u) * 80}px)`;
          if (img) img.style.transform = `scale(${1.04 + 0.12 * sl})`;
        });
        const c = GLIDE(prog(sl, 0.125, 0.3));
        S.cap.style.opacity = String(c); S.cap.style.transform = `translateY(${(1 - c) * 16}px)`;
      }
    },
  });

  // ------------------------------------------------------------------ S08
  const FX = 285, FY = 342;                                  // centre of the "Parameters: 314B" line in the 1920×1080 crop
  scene({
    id: 's08', t0: 14.674, t1: 16.674, z: 8,
    build(el, S) {
      css(el, { background: '#fff' });
      S.pg = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', transformOrigin: '0 0' } }, el);
      h('img', { class: 'abs', src: 'img/crop_grok1_specs.jpg', style: { left: '0', top: '0', width: '1920px', height: '1080px' } }, S.pg);
      S.box = h('div', { class: 'abs', style: { left: '108px', top: '310px', width: '356px', height: '64px', border: `4px solid ${C.ink}`, borderRadius: '6px', boxSizing: 'border-box', transformOrigin: '50% 50%' } }, S.pg);
      S.big = h('div', { class: 'abs', style: { inset: '0', background: '#000' } }, el);
      S.num = h('div', { class: 'abs', style: { left: '0', top: '60px', width: '1920px', textAlign: 'center', fontFamily: F.cond, fontWeight: 700, fontSize: '620px', lineHeight: '1', color: '#fff', letterSpacing: '-0.01em', whiteSpace: 'pre', transformOrigin: '960px 400px' } }, S.big, '314B');
      S.cap = h('div', { class: 'abs', style: { left: '0', top: '820px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 700, fontSize: '62px', color: '#fff', whiteSpace: 'pre' } }, S.big, 'Grok-1 · 2024.03 开源 · Apache 2.0');
      S.bar = h('div', { class: 'abs', style: { left: '960px', top: '930px', width: '0px', height: '6px', background: '#fff', transform: 'translateX(-50%)' } }, S.big);
    },
    draw(lt, t, S) {
      const onPage = lt < 1.0;
      S.pg.style.display = onPage ? '' : 'none'; S.big.style.display = onPage ? 'none' : '';
      if (onPage) {
        const s = lerp(1.1, 1.8, easeOutCubic(prog(lt, 0, 0.5))) * (1 + 0.4 * prog(lt, 0.5, 1.0));
        const f = easeInOutCubic(prog(lt, 0, 1.0));
        const sx = lerp(FX, 700, f), sy = lerp(FY, 500, f);   // where the line sits on screen
        let tx = sx - FX * s, ty = sy - FY * s;
        // never past the page edge; v2: the 'Model Specifications' heading (crop y≈100–180) stays whole, the half line above it (y≈0–30) stays out
        tx = clamp(tx, 1920 - 1920 * s, 0); ty = clamp(ty, Math.max(24 - 100 * s, 1080 - 1080 * s), -30 * s);
        S.pg.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
        const on = lt >= 0.5, bs = on ? lerp(1.3, 1, easeOutExpo(prog(lt, 0.5, 0.58))) : 1;
        S.box.style.display = on ? '' : 'none';
        S.box.style.borderWidth = `${4 / s}px`;
        S.box.style.transform = `scale(${bs})`;
        return;
      }
      const sl = lt - 1.0;
      const nudge = sl >= 0.5 ? lerp(1.05, 1, easeOutExpo(prog(sl, 0.5, 0.62))) : 1;     // second-beat accent (16.174)
      S.num.style.transform = `scale(${lerp(1.4, 1, easeOutExpo(prog(sl, 0, 0.12))) * nudge * (1 + 0.08 * sl)})`;
      S.bar.style.width = `${sl >= 0.5 ? lerp(0, 720, easeOutExpo(prog(sl, 0.5, 0.62))) : 0}px`;
      const c = GLIDE(prog(sl, 0.25, 0.45));
      S.cap.style.opacity = String(c); S.cap.style.transform = `translateY(${(1 - c) * 18}px)`;
    },
  });
})();
