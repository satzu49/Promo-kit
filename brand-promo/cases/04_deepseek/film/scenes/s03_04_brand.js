// S03 4.674–6.674 — brand reveal: the official whale swims in, settles, then docks into the full lock-up while the
// "deepseek" wordmark wipes out of it; 深度求索 · 杭州 [DeepSeek · Hangzhou] lands on the bar's last beat (facts B1, B3, B5).
// S04 6.674–8.674 — the real chat box (deepseek.com home: placeholder 问点什么，一起探索 [Ask anything, let's explore]; chips 深度思考 / 智能搜索 [DeepThink / Smart Search];
// 专家模式 [Expert mode] from the V4-Pro release note); one chip switches on per beat, like the model picker in the reference films.
(() => {
  const LW = 1300, LH = LW * 23 / 143, LX = 960 - LW / 2, LY = 470 - LH / 2;            // final lock-up box
  const WX = LX + 0.163 / 143 * LW, WY = LY + 1.75 / 23 * LH, WW = LW * 26.634 / 143;    // whale inside the lock-up
  const BASE = 1000, BH = BASE * 19.6 / 26.634;
  scene({
    id: 's03', t0: 4.674, t1: 6.674, z: 3,
    build(el, S) {
      css(el, { background: '#fff' });
      S.whale = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, whaleSVG(BASE, C.blue));
      S.lock = h('div', { class: 'abs', style: { left: LX + 'px', top: LY + 'px' } }, el, logoSVG(LW, C.blue));
      S.sub = h('div', { class: 'abs', style: { left: '0', top: '700px', width: '1920px', textAlign: 'center', fontFamily: F.zh, fontWeight: 700, fontSize: '84px', color: C.ink, letterSpacing: '0.08em', whiteSpace: 'pre' } }, el, '深度求索 · 杭州');
    },
    draw(lt, t, S) {
      // swim in (0–0.45) with a fading bob, hold and breathe, dock at 1.0 (5.674)
      const p = easeOutExpo(prog(lt, 0, 0.45));
      let w = lerp(620, 760, prog(lt, 0.45, 1.0)), cx = lerp(-420, 960, p), cy = 520 + 26 * Math.sin(lt * 10) * (1 - p);
      const d = SNAP(prog(lt, 1.0, 1.25));
      w = lerp(w, WW, d); cx = lerp(cx, WX + WW / 2, d); cy = lerp(cy, WY + WW * 19.6 / 26.634 / 2, d);
      const s = w / BASE;
      S.whale.style.transform = `translate(${cx - w / 2}px, ${cy - BH * s / 2}px) scale(${s})`;
      const docked = lt >= 1.25;
      S.whale.style.display = docked ? 'none' : '';
      S.lock.style.display = docked ? '' : 'none';
      const r = easeOutExpo(prog(lt, 1.25, 1.5));
      S.lock.style.clipPath = `inset(0 ${(1 - r) * 81}% 0 0)`;
      const a = GLIDE(prog(lt, 1.5, 1.8));
      S.sub.style.opacity = String(a); S.sub.style.transform = `translateY(${(1 - a) * 30}px)`;
    },
  });

  const BX = 210, BY = 300, BW = 1500, BHH = 470;
  const CHIPS = [['深度思考', 'think'], ['智能搜索', 'globe'], ['专家模式', 'star']];
  function icon(kind, col) {
    if (kind === 'think') return `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M8 12h8M12 8v8"/></svg>`;
    if (kind === 'globe') return `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>`;
    return `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg>`;
  }
  scene({
    id: 's04', t0: 6.674, t1: 7.674, z: 4,
    build(el, S) {
      css(el, { background: C.grey5 });
      S.wrap = h('div', { class: 'abs', style: { inset: '0', transformOrigin: '960px 540px' } }, el);
      S.box = h('div', { class: 'abs', style: { left: BX + 'px', top: BY + 'px', width: BW + 'px', height: BHH + 'px', borderRadius: '56px', background: '#fff', border: `3px solid ${C.grey4}`, boxShadow: '0 24px 80px rgba(77,107,254,0.12)' } }, S.wrap);
      h('div', { class: 'abs', style: { left: '80px', top: '74px', fontFamily: F.zh, fontSize: '68px', color: C.grey2, whiteSpace: 'pre' } }, S.box, '问点什么，一起探索');
      S.chips = CHIPS.map(([label, kind], i) => {
        const c = h('div', { class: 'abs', style: { left: (60 + i * 410) + 'px', top: (BHH - 190) + 'px', height: '120px', padding: '0 46px 0 38px', borderRadius: '60px', border: `3px solid ${C.grey3}`, background: '#fff', display: 'flex', alignItems: 'center', gap: '18px', fontFamily: F.zh, fontWeight: 500, fontSize: '54px', color: C.grey1, whiteSpace: 'pre', transformOrigin: '50% 50%' } }, S.box);
        c.innerHTML = `<span class="ic">${icon(kind, C.grey1)}</span><span>${label}</span>`;
        return { c, kind, label };
      });
      S.send = h('div', { class: 'abs', style: { left: (BW - 210) + 'px', top: (BHH - 200) + 'px', width: '140px', height: '140px', borderRadius: '70px', background: C.grey3, transformOrigin: '50% 50%' } }, S.box,
        `<svg width="140" height="140" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17V7M7.5 11.5L12 7l4.5 4.5"/></svg>`);
    },
    draw(lt, t, S) {
      const inn = easeOutExpo(prog(lt, 0, 0.25));
      S.box.style.transform = `translateY(${(1 - inn) * 120}px)`; S.box.style.opacity = String(prog(lt, 0, 0.08));
      S.wrap.style.transform = `scale(${1.04 + 0.08 * lt})`;
      S.chips.forEach((ch, i) => {
        const at = 0.25 * (i + 1), on = lt >= at, pop = on ? lerp(1.12, 1, easeOutExpo(prog(lt - at, 0, 0.15))) : 1;
        const col = on ? C.blue : C.grey1;
        ch.c.style.background = on ? C.blueSoft : '#fff'; ch.c.style.borderColor = on ? C.blue : C.grey3; ch.c.style.color = col;
        ch.c.style.transform = `scale(${pop})`;
        const ic = ch.c.querySelector('.ic'); if (ic.dataset.on !== String(on)) { ic.innerHTML = icon(ch.kind, col); ic.dataset.on = String(on); }
      });
      const go = lt >= 0.875, sp = go ? lerp(1.18, 1, easeOutExpo(prog(lt - 0.875, 0, 0.12))) : 1;
      S.send.style.background = lt >= 0.75 ? C.blue : C.grey3; S.send.style.transform = `scale(${sp})`;
    },
  });
  // S04b 7.674–8.674 — brand moment (both reference films: full brand colour, the mark grows one step per 8th):
  // the whale snaps bigger on 7.674 / 7.924 / 8.174, and on 8.424 the full lock-up lands.
  const STEPS = [150, 300, 470];
  scene({
    id: 's04b', t0: 7.674, t1: 8.674, z: 4,
    build(el, S) {
      css(el, { background: C.blue });
      S.whale = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, whaleSVG(BASE, '#fff'));
      S.lock = h('div', { class: 'abs', style: { left: '0', top: '0', transformOrigin: '0 0' } }, el, logoSVG(1000, '#fff'));
    },
    draw(lt, t, S) {
      const si = Math.min(3, Math.floor(lt / 0.25)), sl = lt - si * 0.25;
      if (si < 3) {
        const w0 = si > 0 ? STEPS[si - 1] : 60, w = lerp(w0, STEPS[si], easeOutExpo(prog(sl, 0, 0.07))) * (1 + 0.04 * sl), s = w / BASE;
        S.whale.style.display = ''; S.lock.style.display = 'none';
        S.whale.style.transform = `translate(${960 - w / 2}px, ${540 - BH * s / 2}px) scale(${s})`;
      } else {
        const w = lerp(1500, 1300, easeOutExpo(prog(sl, 0, 0.08))) * (1 + 0.03 * sl), hh = w * 23 / 143;
        S.whale.style.display = 'none'; S.lock.style.display = '';
        S.lock.style.transform = `translate(${960 - w / 2}px, ${540 - hh / 2}px) scale(${w / 1000})`;
      }
    },
  });
})();
