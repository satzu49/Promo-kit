// S02 2.674–4.674 — word-lock montage: 16 contexts × 0.125 s, "DeepSeek" locked at the exact centre.
// Real headlines verbatim (research/facts.md, raw pages h1) with outlet + date; one DeepSeek-blue rising line runs under all cards.
(() => {
  const T0 = 2.674, T1 = 4.674, N = 16, STEP = (T1 - T0) / N;
  const B = C.blue, W = '#fff', G5 = C.grey5, N8 = C.night, BD = C.blueDark, SOFT = C.blueSoft;
  // bg, fg, size, weight, before, after, deco, highlight colour
  // v3 (after the Claude case film): real press headlines, verbatim, with outlet + date (research/raw/*.html <h1>),
  // "DeepSeek" locked at the exact centre; long headlines wrap; one DeepSeek-blue rising line runs under all cards.
  // bg, fg, size, weight, before, after, deco, highlight colour, source label
  const cards = [
    [B, W, 150, 700, '', '  探索未至之境', 'banner', 'rgba(255,255,255,0.22)'],
    [W, C.ink, 96, 700, '', '：很多惊叹，更多惊喜（望海楼）', 'news', 'rgba(77,107,254,0.16)', '人民网 · 2025.02.06'],
    [G5, C.ink, 110, 500, '', '-V4', 'search', 'rgba(77,107,254,0.16)'],
    [N8, W, 80, 700, '', ' V4正式发布 昇腾超节点系列产品全面支持', 'news', 'rgba(255,255,255,0.2)', '科技日报 · 2026.04.25'],
    [W, C.ink, 92, 700, 'Chinese ', ' AI Overtakes ChatGPT On US App Store', 'news', 'rgba(77,107,254,0.16)', 'Newsweek · 2025.01.27'],
    [SOFT, C.ink, 120, 700, '04.24　', '-V4 预览版', 'cal', 'rgba(77,107,254,0.18)'],
    [W, C.ink, 96, 700, '特稿丨', '有望助力全球南方国家跨越数字鸿沟', 'news', 'rgba(77,107,254,0.16)', '新华网 · 2025.03.17'],
    [N8, W, 140, 700, '', '', 'app', 'rgba(77,107,254,0.16)'],
    [G5, C.ink, 92, 700, "China's ", ' releases preview of long-awaited V4 model as AI race intensifies', 'news', 'rgba(77,107,254,0.16)', 'CNBC · 2026.04.24'],
    [BD, W, 92, 700, '', '-R1 incentivizes reasoning in LLMs through reinforcement learning', 'news', 'rgba(255,255,255,0.2)', 'Nature · 2025.09.17'],
    [W, C.ink, 120, 700, 'deepseek-ai / ', '-R1', 'repo', 'rgba(77,107,254,0.16)'],
    [B, W, 220, 700, '#', '', 'tag', 'rgba(255,255,255,0.22)'],
    [G5, C.ink, 96, 700, 'MIT License · ', '-R1', 'license', 'rgba(77,107,254,0.16)'],
    [W, C.ink, 120, 700, '', '-V4-Pro', 'chip', 'rgba(77,107,254,0.16)'],
    [N8, W, 100, 700, '深度求索（', '），探索未至之境。', 'article', 'rgba(255,255,255,0.2)'],
    [G5, B, 280, 700, '', '', 'final', 'rgba(77,107,254,0.16)'],
  ];
  function deco(kind, root, fg) {
    const box = (st, html) => h('div', { class: 'abs', style: st }, root, html);
    const dark = fg === '#fff' || fg === W;
    if (kind === 'news') { const c = dark ? 'rgba(255,255,255,0.10)' : C.grey4; for (let i = 0; i < 9; i++) box({ left: '90px', top: (120 + i * 46) + 'px', width: (300 + (i * 131) % 260) + 'px', height: '12px', borderRadius: '6px', background: c }); for (let i = 0; i < 3; i++) box({ left: '90px', top: (820 + i * 46) + 'px', width: (1300 + (i * 211) % 400) + 'px', height: '12px', borderRadius: '6px', background: c }); }
    if (kind === 'search') { box({ left: '470px', top: '440px', width: '1200px', height: '200px', borderRadius: '100px', background: '#fff', boxShadow: '0 12px 40px rgba(0,0,0,0.08)' }); box({ left: '540px', top: '505px', width: '70px', height: '70px', borderRadius: '35px', border: `9px solid ${C.grey3}`, boxSizing: 'border-box' }); }
    if (kind === 'banner') { box({ left: '0', top: '330px', width: '100%', height: '6px', background: 'rgba(255,255,255,0.4)' }); box({ left: '0', top: '744px', width: '100%', height: '6px', background: 'rgba(255,255,255,0.4)' }); }
    if (kind === 'cal') { for (let i = 0; i < 8; i++) box({ left: '0', top: (140 + i * 120) + 'px', width: '100%', height: '2px', background: C.blueMist }); box({ left: '160px', top: '462px', width: '1600px', height: '156px', borderRadius: '18px', background: 'rgba(77,107,254,0.12)', borderLeft: `12px solid ${C.blue}` }); }
    if (kind === 'app') { box({ left: '810px', top: '150px', width: '300px', height: '300px', borderRadius: '70px', background: '#fff' }); box({ left: '850px', top: '220px' }, whaleSVG(220, C.blue)); }
    if (kind === 'repo') { box({ left: '0', top: '0', width: '100%', height: '110px', background: C.ink }); box({ left: '140px', top: '700px', width: '1640px', height: '2px', background: C.grey4 }); box({ left: '140px', top: '760px', width: '520px', height: '18px', borderRadius: '9px', background: C.grey4 }); }
    if (kind === 'tag') { box({ left: '0', top: '0', width: '100%', height: '100%', background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0 2px, transparent 2px 160px)' }); }
    if (kind === 'license') { box({ left: '90px', top: '300px', width: '1740px', height: '480px', borderRadius: '24px', background: '#fff', border: `3px solid ${C.grey4}` }); }
    if (kind === 'chip') { box({ left: '250px', top: '400px', width: '1540px', height: '280px', borderRadius: '140px', background: '#fff', border: `6px solid ${C.blue}` }); }
    if (kind === 'article') { box({ left: '0', top: '0', width: '100%', height: '120px', background: 'rgba(255,255,255,0.06)' }); for (let i = 0; i < 4; i++) box({ left: '300px', top: (700 + i * 52) + 'px', width: (1100 + (i * 97) % 200) + 'px', height: '14px', borderRadius: '7px', background: 'rgba(255,255,255,0.15)' }); }
  }
  scene({
    id: 's02', t0: T0, t1: T1, z: 2,
    build(el, S) {
      // text black / white; DeepSeek blue only on the locked word (on light grounds).
      const mc = document.createElement('canvas').getContext('2d');
      const isDark = (bg) => [C.blue, C.night, C.blueDark].includes(bg);
      const CLOSE = '，。：；、）」”！？》', OPEN = '（「“《';
      const isDigit = (ch) => /[0-9]/.test(ch || '');
      // split str so the first part fits `room` em; Chinese rules: prefer breaking after punctuation, never split digits,
      // never start a line with closing punctuation or end one with an opening mark
      const split = (str, room, em) => {
        let n = 0; while (n < str.length && em(str.slice(0, n + 1)) <= room) n++;
        if (n >= str.length) return [str, ''];
        for (let k = n; k > Math.max(0, n - 6); k--) if (CLOSE.includes(str[k - 1]) || str[k - 1] === ' ') return [str.slice(0, k), str.slice(k)];
        if (/[A-Za-z]/.test(str[n]) && /[A-Za-z]/.test(str[n - 1])) { const sp = str.lastIndexOf(' ', n); if (sp > 0) return [str.slice(0, sp + 1), str.slice(sp + 1)]; }
        while (n > 0 && isDigit(str[n]) && isDigit(str[n - 1])) n--;
        if (CLOSE.includes(str[n])) n++;
        if (OPEN.includes(str[n - 1])) n--;
        return [str.slice(0, n), str.slice(n)];
      };
      S.cards = cards.map(([bg, fg0, size0, w, before, after, kind, hlc, src, pre]) => {
        const dark = isDark(bg), fg = dark ? '#fff' : C.ink;
        const lock = dark ? '#fff' : C.blue;
        const root = h('div', { class: 'abs', style: { inset: '0', background: bg, display: 'none', overflow: 'hidden' } }, el);
        deco(kind, root, fg);
        mc.font = `${w} 100px 'DM Sans', 'Noto Sans SC'`;
        const em = (str) => mc.measureText(str).width / 100;
        const bE = em(before), lE = em('DeepSeek'), aE = em(after);
        const news = kind === 'news' || kind === 'article';   // these wrap; the rest stay on one line
        const size = news ? Math.min(size0, Math.floor(880 / (bE + lE / 2)))
          : Math.min(size0, Math.floor(880 / (bE + lE / 2)), Math.floor(880 / (aE + lE / 2)));   // short cards: one line, shrink to fit
        const left = 960 - size * (bE + lE / 2), top = 540 - size * 0.6, LH = size * 1.25;
        let rest = after, lines = [];
        if (news) {
          const [a1, r1] = split(rest, (880 - size * lE / 2) / size, em); lines.push(a1); rest = r1.replace(/^\s+/, '');
          while (rest && lines.length < 3) { const [ak, rk] = split(rest, (1840 - left) / size, em); lines.push(ak); rest = rk.replace(/^\s+/, ''); }
        } else lines = [after];
        const st = { fontFamily: F.zh, fontSize: size + 'px', fontWeight: w, color: fg, whiteSpace: 'pre', lineHeight: '1.2' };
        const line = h('div', { class: 'abs', style: { left: left + 'px', top: top + 'px', ...st } }, root);
        h('span', {}, line, before);
        const mid = h('span', { style: { position: 'relative', display: 'inline-block' } }, line);
        const hl = h('div', { class: 'abs', style: { left: '-0.05em', right: '-0.05em', bottom: '0.08em', height: '0.46em', background: hlc, borderRadius: '0.05em', transformOrigin: 'left center' } }, mid);
        h('span', { style: { position: 'relative', color: lock } }, mid, 'DeepSeek');
        h('span', {}, line, lines[0]);
        lines.slice(1).forEach((ln, k) => h('div', { class: 'abs', style: { left: left + 'px', top: (top + LH * (k + 1)) + 'px', ...st } }, root, ln));
        if (pre) h('div', { class: 'abs', style: { left: left + 'px', top: (top - LH) + 'px', ...st } }, root, pre);
        if (src) h('div', { class: 'abs', style: { left: left + 'px', top: (top - (pre ? LH : 0) - 70) + 'px', fontFamily: F.zh, fontSize: '32px', fontWeight: 500, color: dark ? 'rgba(255,255,255,0.75)' : C.grey1, whiteSpace: 'pre', letterSpacing: '0.04em' } }, root, `<span style="display:inline-block;width:18px;height:18px;margin-right:14px;background:${dark ? '#fff' : C.blue};vertical-align:1px"></span>${src}`);
        return { root, hl, dark };
      });
      // the rising line that runs under every card (one throughline for 16 fragments)
      S.cv = h('canvas', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0', zIndex: '5' } }, el);
      const R = rng(2023); S.pts = [[-20, 1010]];
      for (let i = 1; i <= 60; i++) S.pts.push([-20 + i * 25, 1030 - i * 2.9 - (R() - 0.35) * 26]);   // head ends near x≈1480 so the final spike is on screen
    },
    draw(lt, t, S) {
      const i = Math.min(N - 1, Math.floor(lt / STEP + 1e-6)), u = (lt - i * STEP) / STEP;
      S.cards.forEach((c, k) => { c.root.style.display = k === i ? '' : 'none'; });
      const c = S.cards[i];
      c.root.style.transform = `scale(${i === N - 1 ? 1 : 1.0 + 0.03 * u})`;
      c.hl.style.transform = `scaleX(${i === N - 1 ? 1 : easeOutCubic(clamp(u / 0.4))})`;
      const ctx = S.cv.getContext('2d', { willReadFrequently: true });
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1920, 1080);
      if (i < N - 1) {
        const k = clamp((lt / ((N - 1) * STEP))) * (S.pts.length - 1);      // head travels left → right across the 15 cards
        const spike = easeInQuad(prog(lt, (N - 3) * STEP, (N - 1) * STEP));   // last two cards (4.299–4.549): the line shoots straight up
        ctx.strokeStyle = c.dark ? '#fff' : C.blue; ctx.lineWidth = 18; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.beginPath();
        const kk = Math.floor(k);
        for (let j = 0; j <= kk; j++) { const [x, y] = S.pts[j]; j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        const [x0, y0] = S.pts[kk], [x1, y1] = S.pts[Math.min(S.pts.length - 1, kk + 1)];
        let hx = lerp(x0, x1, k - kk), hy = lerp(y0, y1, k - kk);
        if (spike > 0) { ctx.lineTo(hx, hy); hx += 24 * spike; hy = lerp(hy, -120, spike); }
        ctx.lineTo(hx, hy); ctx.stroke();
        // soft area under the line so it reads as a rising chart, not a stray stroke
        ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = c.dark ? 'rgba(255,255,255,0.13)' : 'rgba(77,107,254,0.13)';
        ctx.beginPath(); ctx.moveTo(S.pts[0][0], 1080);
        for (let j = 0; j <= kk; j++) ctx.lineTo(S.pts[j][0], S.pts[j][1]);
        ctx.lineTo(hx, hy); ctx.lineTo(hx, 1080); ctx.closePath(); ctx.fill(); ctx.restore();
        ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(hx, hy, 22, 0, 6.2832); ctx.fill();
      }

    },
  });
})();
