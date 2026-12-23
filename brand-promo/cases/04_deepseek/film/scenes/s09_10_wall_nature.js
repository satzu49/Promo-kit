// S09 16.674–18.674 — open-source wall (half-time break): real deepseek-ai GitHub repo cards multiply 1 → 4 → 16 → 64 on the beats.
// Names from research/raw/repos_*.json (GitHub API, 2026-11-24), internal "dsh-*" / "profile-data" skipped.
// S10 18.674–20.674 — the real Nature cover (Vol 645 Issue 8081, 18 Sept 2025, "SELF-HELP") + "DeepSeek-R1 登上 Nature 封面" [DeepSeek-R1 makes the cover of Nature].
(() => {
  // ------------------------------------------------------------------ S09
  const REPOS = ['DeepSeek-Coder', 'DreamCraft3D', 'awesome-deepseek-coder', 'DeepSeek-LLM', 'DeepSeek-MoE', 'awesome-deepseek-integration', 'DeepSeek-Math', 'DeepSeek-VL',
    'DeepSeek-V2', 'DeepSeek-Coder-V2', 'ESFT', 'DeepSeek-Prover-V1.5', 'Janus', 'DeepSeek-VL2', 'DeepSeek-V3', 'DeepSeek-R1', 'DeepGEMM', 'DeepEP', 'open-infra-index',
    'FlashMLA', 'smallpond', 'EPLB', 'DualPipe', '3FS', 'DeepSeek-Prover-V2', 'DeepSeek-V3.2-Exp', 'DeepSeek-OCR', 'LPLB', 'DeepSeek-Math-V2', 'Engram', 'DeepSeek-OCR-2',
    'TileKernels', 'awesome-deepseek-agent', 'clangd-ascend', 'DeepSpec', 'deepseek-harness', 'DeepJIT', 'DeepSelect', 'deepseek-recipe', 'DeepGEMM-Ascend', 'DeepEP-Ascend',
    'DeepInfer', 'chat-demo'];
  const OTHERS = REPOS.filter((n) => n !== 'DeepSeek-R1');
  const CW0 = 1100, CH0 = 560;                       // design size of one card; grids scale it down
  // [grid n (n×n), appear lt, index of the blue DeepSeek-R1 card]
  const GRIDS = [[1, 0, 0], [2, 0.5, 0], [4, 1.0, 5], [8, 1.5, 27]];
  function card(parent, name, blue) {
    const c = h('div', { class: 'abs', style: { left: '0', top: '0', width: CW0 + 'px', height: CH0 + 'px', borderRadius: '36px', background: blue ? C.blue : '#fff', border: `4px solid ${blue ? C.blue : C.grey4}`, transformOrigin: '0 0', overflow: 'hidden' } }, parent);
    const fg = blue ? '#fff' : C.ink, sub = blue ? 'rgba(255,255,255,0.75)' : C.grey2, bar = blue ? 'rgba(255,255,255,0.3)' : C.grey4;
    // book icon (CSS): outlined page with a spine
    h('div', { class: 'abs', style: { left: '70px', top: '74px', width: '64px', height: '80px', borderRadius: '8px', border: `7px solid ${sub}`, boxSizing: 'border-box' } }, c,
      `<div style="position:absolute;left:8px;top:-7px;width:7px;height:80px;background:${sub}"></div>`);
    h('div', { class: 'abs', style: { left: '166px', top: '78px', fontFamily: F.sans, fontWeight: 500, fontSize: '60px', lineHeight: '1', color: sub, whiteSpace: 'pre' } }, c, 'deepseek-ai/');
    const fs = Math.min(104, Math.floor(940 / (name.length * 0.58)));
    h('div', { class: 'abs', style: { left: '70px', top: '196px', fontFamily: F.sans, fontWeight: 700, fontSize: fs + 'px', lineHeight: '1.1', color: fg, whiteSpace: 'pre', letterSpacing: '-0.01em' } }, c, name);
    [0, 1].forEach((i) => h('div', { class: 'abs', style: { left: '70px', top: (360 + i * 44) + 'px', width: (760 - i * 260) + 'px', height: '20px', borderRadius: '10px', background: bar } }, c));
    h('div', { class: 'abs', style: { left: '70px', top: '466px', width: '28px', height: '28px', borderRadius: '14px', background: blue ? '#fff' : C.blue } }, c);
    h('div', { class: 'abs', style: { left: '116px', top: '470px', width: '170px', height: '20px', borderRadius: '10px', background: bar } }, c);
    return c;
  }
  scene({
    id: 's09', t0: 16.674, t1: 18.674, z: 9,
    build(el, S) {
      css(el, { background: C.grey5 });
      let k = 0;
      S.grids = GRIDS.map(([n, at, bi]) => {
        const g = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', transformOrigin: '960px 540px', display: 'none' } }, el);
        if (n === 1) {
          const c = card(g, 'DeepSeek-R1', true);
          c.style.transform = `translate(${960 - CW0 / 2}px, ${540 - CH0 / 2}px)`;
        } else {
          const cw = 1920 / n, ch = 1080 / n, gap = Math.max(6, 28 / n * 2), s = Math.min((cw - gap) / CW0, (ch - gap) / CH0);
          for (let i = 0; i < n * n; i++) {
            const blue = i === bi, name = blue ? 'DeepSeek-R1' : OTHERS[(k++) % OTHERS.length];
            const c = card(g, name, blue);
            const x = (i % n) * cw + (cw - CW0 * s) / 2, y = Math.floor(i / n) * ch + (ch - CH0 * s) / 2;
            c.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
          }
        }
        return g;
      });
    },
    draw(lt, t, S) {
      let gi = 0; GRIDS.forEach(([, at], i) => { if (lt >= at) gi = i; });
      S.grids.forEach((g, i) => { g.style.display = i === gi ? '' : 'none'; });
      const sl = lt - GRIDS[gi][1];
      const z = lerp(1.1, 1, easeOutExpo(prog(sl, 0, 0.2))) * (1 + 0.03 * sl);
      S.grids[gi].style.transform = `scale(${z})`;
    },
  });

  // ------------------------------------------------------------------ S10
  scene({
    id: 's10', t0: 18.674, t1: 20.674, z: 10,
    build(el, S) {
      css(el, { background: '#fff' });
      const CH = 900, CWc = Math.round(CH * 1200 / 1593);
      S.cw = h('div', { class: 'abs', style: { left: '160px', top: '90px', width: CWc + 'px', height: CH + 'px', overflow: 'hidden', borderRadius: '6px', boxShadow: '0 24px 60px rgba(15,17,21,0.18)' } }, el);
      S.cov = h('img', { class: 'abs', src: 'img/nature_cover.png', style: { left: '0', top: '0', width: CWc + 'px', height: CH + 'px', transformOrigin: '50% 40%' } }, S.cw);
      const X = 1010;
      S.bar = h('div', { class: 'abs', style: { left: X + 'px', top: '300px', width: '12px', height: '0px', background: C.blue } }, el);
      S.l1 = h('div', { class: 'abs', style: { left: (X + 50) + 'px', top: '290px', fontFamily: F.sans, fontWeight: 700, fontSize: '132px', lineHeight: '1', color: C.ink, whiteSpace: 'pre', letterSpacing: '-0.015em' } }, el, 'DeepSeek-R1');
      S.l2 = h('div', { class: 'abs', style: { left: (X + 50) + 'px', top: '462px', fontFamily: F.zh, fontWeight: 700, fontSize: '104px', lineHeight: '1', color: C.ink, whiteSpace: 'pre' } }, el, '登上 Nature 封面');
      S.l3 = h('div', { class: 'abs', style: { left: (X + 52) + 'px', top: '624px', fontFamily: F.zh, fontWeight: 400, fontSize: '42px', lineHeight: '1', color: C.grey1, whiteSpace: 'pre' } }, el, '2025.09.18 · 第 645 卷第 8081 期');
    },
    draw(lt, t, S) {
      const c = easeOutExpo(prog(lt, 0, 0.25));
      S.cw.style.transform = `translateY(${(1 - c) * 220}px)`;
      S.cw.style.opacity = String(lt > 0 ? 1 : 0);
      S.cov.style.transform = `scale(${1 + 0.07 * (lt / 2)})`;
      const land = (e, at, dy) => { const p = easeOutExpo(prog(lt, at, at + 0.18)); e.style.opacity = String(lt >= at ? 1 : 0); e.style.transform = `translateY(${(1 - p) * dy - 6 * (lt / 2)}px)`; };
      land(S.l1, 0.25, 50); land(S.l2, 0.5, 50); land(S.l3, 0.75, 30);
      S.bar.style.height = `${easeOutExpo(prog(lt, 0.25, 0.9)) * 380}px`;
    },
  });
})();
