// S11 20.674–26.674 — DeepSeek timeline 2023 → 2026.11 along a rising brand-blue line (timeline mechanics:
// one card per milestone, the big bold date under each node, camera follows; moves start on the beat, settle expo-out).
// Sources: ~/deepseek_promo/research/facts.md (T1–T10): GitHub deepseek-ai, api-docs.deepseek.com/zh-cn/news, Nature 645/8081.
(() => {
  const T0 = 20.674, T1 = 26.674;
  const CARDS = [
    // date label, title lines, extra, landing time (abs). Text cards pass on the beat; the Nature / V4 / Harness / hero cards hold a bar-half.
    ['2023', ['DeepSeek Coder 开源'], { code: true }, 20.674],
    ['2024.05', ['DeepSeek-V2 发布'], {}, 21.174],
    ['2024.12', ['DeepSeek-V3', '发布并开源'], {}, 21.674],
    ['2025.01', ['DeepSeek-R1 发布', '开源 MIT'], {}, 22.174],
    ['2025.09', ['R1 论文登上', 'Nature 封面'], { photo: 'img/nature_cover.png' }, 22.674],
    ['2026.04', ['DeepSeek-V4 预览版', '百万上下文'], {}, 23.674],
    ['2026.08', ['DeepSeek Harness', '开源'], { cmd: 'npx @deepseek-ai/dsh web' }, 24.674],
    ['2026.11', ['全家桶应用 API', '发布'], { hero: true }, 25.674],
  ];
  const SPX = 690, SPY = -300;            // spacing along the rising line (per card)
  const CW = 720, CH = 430;               // regular card; the hero is larger
  scene({
    id: 's11', t0: T0, t1: T1, z: 11,
    build(el, S) {
      css(el, { background: C.grey5 });
      h('div', { class: 'abs', style: { left: '90px', top: '70px', fontFamily: F.sans, fontWeight: 500, fontSize: '32px', letterSpacing: '0.04em', color: C.grey1, whiteSpace: 'pre' } }, el, 'DeepSeek · 2023 → 2026');
      S.world = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px' } }, el);
      // the rising line (passes through world point (0, 780))
      h('div', { class: 'abs', style: { left: '-2000px', top: '0', width: '12000px', height: '6px', background: C.blue, transformOrigin: '2000px 3px', transform: `translate(0px, 777px) rotate(${Math.atan2(SPY, SPX)}rad)` } }, S.world);
      S.items = CARDS.map(([lab, lines, ex], i) => {
        const x = i * SPX, y = i * SPY;
        const cw = ex.hero ? 820 : CW, ch = ex.hero ? 480 : CH;
        const g = h('div', { class: 'abs', style: { left: '0', top: '0' } }, S.world);
        const card = h('div', { class: 'abs', style: { left: (x - cw / 2) + 'px', top: (y + 780 - 70 - ch) + 'px', width: cw + 'px', height: ch + 'px', borderRadius: '24px', background: ex.hero ? C.blue : '#fff', boxShadow: '0 24px 60px rgba(42,63,158,0.12)', overflow: 'hidden', transformOrigin: '50% 100%' } }, g);
        const fg = ex.hero ? '#fff' : C.ink;
        const fs = ex.hero ? 76 : 60;
        let tx = 44, tw = cw - 80, ty;
        if (ex.photo) {
          // the real Nature cover (18 Sept 2025) as a portrait thumbnail on the left
          h('img', { src: ex.photo, style: { position: 'absolute', left: '36px', top: '36px', width: '270px', height: (ch - 72) + 'px', objectFit: 'cover', objectPosition: '50% 0%', borderRadius: '8px', boxShadow: '0 6px 20px rgba(0,0,0,0.18)' } }, card);
          tx = 340; tw = cw - tx - 30;
        }
        if (ex.code) {
          // decoration only: a few code-like rows (mono "def" + grey bars)
          for (let r = 0; r < 3; r++) {
            const ry = 54 + r * 44;
            if (r === 0) h('div', { class: 'abs', style: { left: '44px', top: (ry - 8) + 'px', fontFamily: F.mono, fontWeight: 600, fontSize: '30px', color: C.blue } }, card, 'def');
            h('div', { class: 'abs', style: { left: (r === 0 ? 120 : 44 + r * 36) + 'px', top: ry + 'px', width: [230, 300, 190][r] + 'px', height: '14px', borderRadius: '7px', background: C.grey4 } }, card);
          }
        }
        const nl = lines.length;
        ty = ex.code ? 250 : ex.cmd ? 72 : (ch - nl * fs * 1.22) / 2 - 6;
        lines.forEach((ln, k) => h('div', { class: 'abs', style: { left: tx + 'px', top: (ty + k * fs * 1.22) + 'px', width: tw + 'px', fontFamily: F.zh, fontWeight: 700, fontSize: fs + 'px', lineHeight: '1.2', color: fg, whiteSpace: 'nowrap' } }, card, ln));
        if (ex.cmd) {
          // the real start command from the deepseek-harness README
          h('div', { class: 'abs', style: { left: '44px', top: '270px', padding: '18px 24px', borderRadius: '12px', background: C.night, color: '#fff', fontFamily: F.mono, fontWeight: 500, fontSize: '34px', whiteSpace: 'pre' } }, card, `<span style="color:${C.blueMist}">$</span> ${ex.cmd}`);
        }
        // the date: big and bold under the line
        const year = h('div', { class: 'abs', style: { left: (x - 500) + 'px', top: (y + 780 + 26) + 'px', width: '1000px', textAlign: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: '200px', lineHeight: '1', letterSpacing: '-0.02em', color: C.ink, transformOrigin: '50% 0', whiteSpace: 'pre' } }, g, lab);
        h('div', { class: 'abs', style: { left: (x - 2.5) + 'px', top: (y + 780 - 70) + 'px', width: '5px', height: '70px', background: C.blue } }, g);
        const node = h('div', { class: 'abs', style: { left: (x - 15) + 'px', top: (y + 780 - 15) + 'px', width: '30px', height: '30px', borderRadius: '15px', background: C.grey5, border: `6px solid ${C.blue}`, boxSizing: 'border-box' } }, g);
        return { g, card, node, year, land: CARDS[i][3] - T0 };
      });
    },
    draw(lt, t, S) {
      // continuous focus index: each move starts on its grid point and settles in 0.3 s
      let f = 0;
      for (let i = 1; i < S.items.length; i++) { const a = S.items[i].land; f += easeOutExpo(prog(lt, a, a + 0.3)); }
      const enter = GLIDE(prog(lt, 0, 0.35));
      // camera follows the focused card (card centre at y 470 so the 200 px date fits below)
      const camX = 960 - f * SPX, camY = 470 - (780 - 70 - CH / 2) - f * SPY;
      const push = 1 + 0.04 * prog(lt, 5.0, 6.0);   // the hero holds with a slight push into the cut
      S.world.style.transformOrigin = '960px 540px';
      S.world.style.transform = `translate(${camX}px, ${camY + (1 - enter) * 80}px)`;
      S.el.style.transform = `scale(${push})`;
      S.items.forEach((it, i) => {
        const d = Math.abs(i - f);
        it.card.style.transform = `scale(${lerp(1, 0.85, clamp(d))})`;
        it.card.style.opacity = String(clamp(1 - d * 1.25));   // v2: only the focused card is shown — neighbours keep just their node + grey date (nothing half-cut at the frame edges)
        it.g.style.opacity = String(clamp(2.4 - d) * lerp(1, 0.6, clamp(d)) * (i === 0 ? 1 : enter));
        it.node.style.background = d < 0.5 ? C.blue : C.grey5;
        it.year.style.color = d < 0.5 ? C.ink : C.grey3;
        it.year.style.transform = `scale(${lerp(0.55, 1, clamp(1 - d))})`;
      });
    },
  });
})();
