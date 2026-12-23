// S06 10.674–12.674 — thinking demo (DeepSeek-style chat: visible "已深度思考" [thought deeply] chain, then the answer).
// S07 12.674–14.674 — tech network on night blue: centre "DeepSeek", 10 real technique / open-source names on 16ths.
// S08 14.674–16.674 — "许愿式编程一键成真" [wish-style programming, one click and it's real] (official V4.1-Flash-1017 headline): a wish is typed, a web page builds itself.
(() => {
  // ------------------------------------------------------------------ S06
  const THOUGHTS = ['嗯，用户要一句话的解释。', '核心是：做对了给奖励，做错了受惩罚。', '模型在一次次尝试里，自己学会更好的做法。', '要简洁，不写公式。'];
  const ANSWER = '强化学习：让模型在不断尝试中，做对得奖励、\n做错受惩罚，自己学会更好的做法。';   // break after 、 (Chinese line-break rule)
  // v2 camera (stage coords, origin 0 0): start 1.25× on bubble + header, end 1.45× on thoughts + answer (answer line 60px → 87px on screen)
  const CAM0 = [1.25, -250, -70], CAM1 = [1.45, -473, -382];
  scene({
    id: 's06', t0: 10.674, t1: 12.674, z: 6,
    build(el, S) {
      css(el, { background: C.grey5 });
      S.cam = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', transformOrigin: '0 0' } }, el);
      S.panel = h('div', { class: 'abs', style: { left: '140px', top: '50px', width: '1640px', height: '980px', borderRadius: '40px', background: '#fff', border: `2px solid ${C.grey4}`, overflow: 'hidden' } }, S.cam);
      // user bubble (right)
      S.bub = h('div', { class: 'abs', style: { right: '90px', top: '70px', padding: '26px 44px', borderRadius: '36px', background: C.blueSoft, fontFamily: F.zh, fontSize: '58px', color: C.ink, whiteSpace: 'pre' } }, S.panel, '用一句话解释：什么是强化学习？');
      // whale avatar
      S.av = h('div', { class: 'abs', style: { left: '80px', top: '236px', width: '104px', height: '104px', borderRadius: '52px', border: `2px solid ${C.grey4}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, S.panel, whaleSVG(68, C.blue));
      // header "已深度思考" [thought deeply] + chevron (v2: no invented duration)
      S.head = h('div', { class: 'abs', style: { left: '214px', top: '246px', padding: '14px 32px', borderRadius: '34px', background: C.grey5, fontFamily: F.zh, fontSize: '48px', color: C.grey1, whiteSpace: 'pre' } }, S.panel,
        '已深度思考<span style="display:inline-block;margin-left:18px;width:18px;height:18px;border-right:4px solid currentColor;border-bottom:4px solid currentColor;transform:translateY(-6px) rotate(45deg)"></span>');
      // thought block: thin left rule + grey lines
      S.rule = h('div', { class: 'abs', style: { left: '218px', top: '372px', width: '5px', height: '0px', background: C.grey3 } }, S.panel);
      S.th = THOUGHTS.map((s, i) => h('div', { class: 'abs', style: { left: '256px', top: (376 + i * 84) + 'px', fontFamily: F.zh, fontSize: '50px', color: C.grey2, whiteSpace: 'pre' } }, S.panel, ''));
      // answer (types in black)
      S.ans = h('div', { class: 'abs', style: { left: '218px', top: '738px', width: '1340px', fontFamily: F.zh, fontSize: '60px', lineHeight: '1.55', color: C.ink, fontWeight: 500, whiteSpace: 'pre' } }, S.panel, '');
    },
    draw(lt, t, S) {
      const cp = smooth(prog(lt, 0.3, 1.9));                 // lands by 12.574
      const sc = lerp(CAM0[0], CAM1[0], cp), tx = lerp(CAM0[1], CAM1[1], cp), ty = lerp(CAM0[2], CAM1[2], cp);
      S.cam.style.transform = `translate(${tx}px, ${ty}px) scale(${sc})`;
      const b = easeOutExpo(prog(lt, 0, 0.2));
      S.bub.style.opacity = String(b * (1 - prog(lt, 1.0, 1.25)));   // fades as the camera leaves it (no half-cut bubble)
      S.bub.style.transform = `translateY(${(1 - b) * 30}px)`;
      const hd = easeOutExpo(prog(lt, 0.25, 0.4));
      S.av.style.opacity = String(hd * (1 - prog(lt, 1.0, 1.25))); S.head.style.opacity = String(hd);
      S.head.style.transform = `translateX(${(1 - hd) * -24}px)`;
      // one thought line per 8th from 0.5 s, each typed over 0.2 s
      let shown = 0;
      S.th.forEach((e, i) => {
        const p = prog(lt, 0.5 + i * 0.25, 0.5 + i * 0.25 + 0.2);
        e.textContent = typed(THOUGHTS[i], p);
        if (p > 0) shown = i + p;
      });
      S.rule.style.height = `${Math.max(0, shown) * 84}px`;
      // answer types from 12.0 (lt 1.326) to ~12.55
      const a = prog(lt, 1.326, 1.876);
      S.ans.innerHTML = typed(ANSWER, a) + (a > 0 && a < 1 && caretOn(lt, 4) ? `<span style="color:${C.blue}">▍</span>` : '');
    },
  });

  // ------------------------------------------------------------------ S07
  const NODES = ['MoE', 'MLA', 'DSA 稀疏注意力', 'FP8', 'MTP', 'FlashMLA', 'DeepEP', 'DeepGEMM', 'DualPipe', '3FS'];
  const CX = 960, CY = 480;                                   // v2: network sits higher so the bottom caption has room
  const POS = NODES.map((_, i) => { const a = (-144 + i * 36) * Math.PI / 180; return [CX + 700 * Math.cos(a), CY + 300 * Math.sin(a)]; });
  const PH = 200;
  scene({
    id: 's07', t0: 12.674, t1: 14.674, z: 7,
    build(el, S) {
      css(el, { background: C.night });
      S.wrap = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', transformOrigin: `${CX}px ${CY}px` } }, el);
      S.svg = h('svg', { width: '1920', height: '1080', viewBox: '0 0 1920 1080', class: 'abs', style: { left: '0', top: '0' } }, S.wrap);
      S.lines = POS.map(() => h('line', { x1: CX, y1: CY, x2: CX, y2: CY, stroke: 'rgba(77,107,254,0.8)', 'stroke-width': '3' }, S.svg));
      // dots travel with the line tips (never a line without its node)
      S.dots = POS.map(() => h('div', { class: 'abs', style: { left: '0', top: '0', width: '30px', height: '30px', borderRadius: '15px', background: C.blue, border: '4px solid #fff', boxSizing: 'border-box', opacity: '0' } }, S.wrap));
      S.labs = POS.map(([x, y], i) => h('div', { class: 'abs', style: { left: (x - 250) + 'px', top: (y + 26) + 'px', width: '500px', textAlign: 'center', transformOrigin: '250px 0px', opacity: '0', fontFamily: F.zh, fontWeight: 700, fontSize: '56px', lineHeight: '1.15', color: '#fff', whiteSpace: 'pre' } }, S.wrap, NODES[i]));
      // centre pill: white whale + "DeepSeek" (v2: bigger)
      S.pill = h('div', { class: 'abs', style: { left: '0', top: '0', height: PH + 'px', padding: '0 64px 0 54px', borderRadius: (PH / 2) + 'px', background: C.blue, display: 'flex', alignItems: 'center', gap: '30px', whiteSpace: 'nowrap' } }, S.wrap,
        `${whaleSVG(140, '#fff')}<span style="font:700 108px ${F.sans};color:#fff;letter-spacing:-0.01em">DeepSeek</span>`);
      S.cap = h('div', { class: 'abs', style: { left: '0', bottom: '40px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 600, fontSize: '44px', color: '#fff', whiteSpace: 'pre' } }, el, '2025.02 开源周 · 一天开源一个');
      S.pw = 0;
    },
    draw(lt, t, S) {
      if (!S.pw) S.pw = S.pill.offsetWidth || 780;
      const pp = easeOutExpo(prog(lt, 0, 0.18));
      S.pill.style.transformOrigin = `${S.pw / 2}px ${PH / 2}px`;
      S.pill.style.transform = `translate(${CX - S.pw / 2}px, ${CY - PH / 2}px) scale(${lerp(0.7, 1, pp)})`;
      S.pill.style.opacity = String(pp);
      const u = lt / 2;
      S.wrap.style.transform = `scale(${1 + 0.2 * (0.55 * u + 0.45 * u * u)})`;   // 1 → 1.2, slightly accelerating
      POS.forEach(([x, y], i) => {
        const at = 0.125 * (i + 1);                    // line grows over the 16th before; label lands on the grid point
        const l = easeOutCubic(prog(lt, at - 0.125, at));
        const tx = lerp(CX, x, l), ty = lerp(CY, y, l);
        S.lines[i].setAttribute('x2', String(tx));
        S.lines[i].setAttribute('y2', String(ty));
        S.dots[i].style.opacity = String(lt > at - 0.125 ? 1 : 0);
        S.dots[i].style.transform = `translate(${tx - 15}px, ${ty - 15}px)`;
        const n = easeOutBack(prog(lt, at, at + 0.14), 2.2);
        S.labs[i].style.opacity = String(lt >= at ? 1 : 0);
        S.labs[i].style.transform = `scale(${lt >= at ? lerp(0.4, 1, n) : 0.4})`;
      });
      S.cap.style.opacity = String(prog(lt, 0.6, 0.9));
    },
  });

  // ------------------------------------------------------------------ S08
  const WISH = '做一个杭州西湖的介绍网页';
  const BX = 260, BY = 240, BW = 1400, BH = 780;      // browser frame
  scene({
    id: 's08', t0: 14.674, t1: 16.674, z: 8,
    build(el, S) {
      css(el, { background: C.grey5 });
      S.wrap = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', transformOrigin: '960px 560px' } }, el);
      // the wish input
      S.box = h('div', { class: 'abs', style: { left: '360px', top: '60px', width: '1200px', height: '124px', borderRadius: '62px', background: '#fff', border: `2px solid ${C.grey4}` } }, S.wrap);
      S.wish = h('div', { class: 'abs', style: { left: '56px', top: '30px', fontFamily: F.zh, fontSize: '50px', color: C.ink, whiteSpace: 'pre' } }, S.box, '');
      S.send = h('div', { class: 'abs', style: { right: '18px', top: '16px', width: '88px', height: '88px', borderRadius: '44px', background: C.blue } }, S.box,
        '<div style="position:absolute;left:30px;top:24px;width:0;height:0;border-left:34px solid #fff;border-top:20px solid transparent;border-bottom:20px solid transparent"></div>');
      // browser frame
      S.br = h('div', { class: 'abs', style: { left: BX + 'px', top: BY + 'px', width: BW + 'px', height: BH + 'px', borderRadius: '22px', background: '#fff', border: `2px solid ${C.grey4}`, overflow: 'hidden' } }, S.wrap);
      const bar = h('div', { class: 'abs', style: { left: '0', top: '0', width: '100%', height: '56px', background: C.grey5, borderBottom: `2px solid ${C.grey4}` } }, S.br);
      [0, 1, 2].forEach((i) => h('div', { class: 'abs', style: { left: (28 + i * 34) + 'px', top: '18px', width: '20px', height: '20px', borderRadius: '10px', background: C.grey3 } }, bar));
      const blk = (st, html = '') => h('div', { class: 'abs', style: { opacity: '0', ...st } }, S.br, html);
      // blocks (page coords inside the frame): [element, appear time (lt), annotation rect, label]
      const nav = blk({ left: '0', top: '56px', width: '100%', height: '84px', borderBottom: `2px solid ${C.grey4}` },
        `<div style="position:absolute;left:48px;top:24px;width:36px;height:36px;border-radius:8px;background:${C.blue}"></div>` +
        [0, 1, 2, 3].map((i) => `<div style="position:absolute;left:${880 + i * 120}px;top:36px;width:84px;height:12px;border-radius:6px;background:${C.grey3}"></div>`).join(''));
      const hero = blk({ left: '48px', top: '168px', width: (BW - 96) + 'px', height: '300px', borderRadius: '18px', background: C.blue });
      const title = h('div', { class: 'abs', style: { left: '72px', top: '64px', fontFamily: F.zh, fontWeight: 700, fontSize: '128px', color: '#fff', lineHeight: '1', opacity: '0' } }, hero, '西湖');
      [0, 1].forEach((i) => h('div', { class: 'abs', style: { left: '78px', top: (222 + i * 30) + 'px', width: (420 - i * 140) + 'px', height: '12px', borderRadius: '6px', background: 'rgba(255,255,255,0.55)' } }, hero));
      const CW = (BW - 96 - 2 * 32) / 3;
      const cards = [0, 1, 2].map((i) => blk({ left: (48 + i * (CW + 32)) + 'px', top: '500px', width: CW + 'px', height: '200px', borderRadius: '16px', border: `2px solid ${C.grey4}`, background: '#fff', overflow: 'hidden' },
        `<div style="position:absolute;left:0;top:0;width:100%;height:110px;background:${C.blueSoft}"></div>` +
        `<div style="position:absolute;left:24px;top:134px;width:${CW * 0.6}px;height:14px;border-radius:7px;background:${C.grey3}"></div>` +
        `<div style="position:absolute;left:24px;top:164px;width:${CW * 0.4}px;height:12px;border-radius:6px;background:${C.grey4}"></div>`));
      const btn = blk({ left: ((BW - 260) / 2) + 'px', top: '722px', width: '260px', height: '0px' });
      // the button sits below the cards inside the frame
      css(btn, { top: '718px', height: '48px', borderRadius: '24px', background: C.blue });
      btn.innerHTML = '<div style="position:absolute;left:118px;top:12px;width:0;height:0;border-left:22px solid #fff;border-top:12px solid transparent;border-bottom:12px solid transparent"></div>';
      S.blocks = [[nav, 0.5, '1400 × 84'], [hero, 0.625, '1304 × 300'], [cards[0], 0.875, '411 × 200'], [cards[1], 1.0, '411 × 200'], [cards[2], 1.125, '411 × 200'], [btn, 1.25, '260 × 48']];
      S.title = title;
      // designer annotation: one blue outline that jumps to the newest block (no size numbers: rule — no invented numbers on screen)
      S.ann = h('div', { class: 'abs', style: { left: '0', top: '0', border: `2px solid ${C.blue}`, opacity: '0', pointerEvents: 'none' } }, S.br);
      S.tag = h('div', { class: 'abs', style: { left: '-2px', top: '-50px', padding: '2px 12px', display: 'none', background: C.blue, color: '#fff', fontFamily: F.mono, fontSize: '36px', lineHeight: '44px', whiteSpace: 'pre' } }, S.ann, '');
      // the headline
      S.veil = h('div', { class: 'abs', style: { inset: '0', background: 'rgba(244,245,248,0.9)', opacity: '0' } }, el);
      S.cap = h('div', { class: 'abs', style: { left: '0', top: '470px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 700, fontSize: '128px', lineHeight: '1', color: C.ink, whiteSpace: 'pre', opacity: '0', transformOrigin: '960px 534px' } }, el, '许愿式编程一键成真');
    },
    draw(lt, t, S) {
      S.wrap.style.transform = `scale(${1 + 0.05 * (lt / 2)})`;
      const w = prog(lt, 0, 0.45);
      S.wish.innerHTML = typed(WISH, w) + (w < 1 && caretOn(lt, 4) ? `<span style="color:${C.blue}">▍</span>` : '');
      const press = prog(lt, 0.5, 0.62);
      S.send.style.transform = `scale(${lt >= 0.5 ? lerp(0.86, 1, easeOutCubic(press)) : 1})`;
      let cur = null;
      S.blocks.forEach(([e, at, lab]) => {
        const p = easeOutExpo(prog(lt, at, at + 0.12));
        e.style.opacity = String(lt >= at ? 1 : 0);
        e.style.transform = `translateY(${(1 - p) * 28}px)`;
        if (lt >= at) cur = [e, lab];
      });
      const tp = easeOutExpo(prog(lt, 0.75, 0.87));
      S.title.style.opacity = String(lt >= 0.75 ? 1 : 0); S.title.style.transform = `translateY(${(1 - tp) * 30}px)`;
      if (cur && lt < 1.5) {
        const [e, lab] = cur;
        css(S.ann, { left: (e.offsetLeft - 8) + 'px', top: (e.offsetTop - 8) + 'px', width: (e.offsetWidth + 16) + 'px', height: (e.offsetHeight + 16) + 'px', opacity: '1' });
        if (e.offsetTop < 120) S.tag.style.top = (e.offsetHeight + 18) + 'px'; else S.tag.style.top = '-50px';
        S.tag.textContent = lab;
      } else S.ann.style.opacity = '0';
      // headline slams on 16.174
      const c = easeOutExpo(prog(lt, 1.5, 1.62));
      S.veil.style.opacity = String(lt >= 1.5 ? 1 : 0);
      S.cap.style.opacity = String(lt >= 1.5 ? 1 : 0);
      S.cap.style.transform = `scale(${lerp(1.25, 1, c) * (1 + 0.02 * Math.max(0, lt - 1.5))})`;
    },
  });
})();
