// S08 12.5–16.5 s — Artifact builds live (order form, cursor taps +, total counts up), then
// "turn the menu into a printable poster" → PDF poster assembles → camera pushes into the poster (hand-off to S10 wall).
const POSTER_HANDOFF = { cx: 960, cy: 540, h: 900 };   // where S10 expects the poster at its first frame
(() => {
  const T0 = 12.5, T1 = 16.5;
  const ITEMS = [
    { name: 'Sourdough loaf', price: 9, col: '#D4A27F' },
    { name: 'Butter croissant', price: 4, col: '#E8B86B' },
    { name: 'Cardamom bun', price: 5, col: '#C9926A' },
  ];
  const CLICKS = [[1.55, 0], [1.72, 0], [1.95, 1], [2.1, 1], [2.27, 2]];
  const PANEL = { x: 860, y: 110, w: 960, h: 880 };
  const PH = 740, PW = Math.round(PH * 600 / 848);            // poster size inside the panel
  const PCX = PANEL.x + PANEL.w / 2, PCY = PANEL.y + 72 + (PANEL.h - 72) / 2;
  const P2 = 2.5;                                             // phase 2 start (abs 15.0)
  const loafSVG = (s, col) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64"><ellipse cx="32" cy="38" rx="26" ry="16" fill="${col}"/><path d="M10 36c0-13 10-22 22-22s22 9 22 22" fill="${col}"/><path d="M22 24l4 8M32 21l2 9M42 24l-2 8" stroke="#8C5A3C" stroke-width="3" stroke-linecap="round" opacity=".55"/></svg>`;
  const bubble = (parent, top, txt) => h('div', { class: 'abs', style: { left: '190px', top: top + 'px', width: '600px', padding: '26px 32px', borderRadius: '26px', background: '#EFEBE2', fontFamily: F.sans, fontSize: '33px', lineHeight: '1.35', color: C.ink } }, parent, txt);
  function reply(parent, top, txt, chipTitle, chipSub, chipIcon) {
    const r = h('div', { class: 'abs', style: { left: '120px', top: top + 'px', width: '680px' } }, parent);
    h('div', { class: 'abs', style: { left: '0', top: '6px' } }, r, sparkSVG(46, C.clay));
    h('div', { class: 'abs', style: { left: '70px', top: '0', width: '600px', fontFamily: F.serif, fontSize: '35px', lineHeight: '1.4', color: C.ink } }, r, txt);
    const chip = h('div', { class: 'abs', style: { left: '70px', top: '130px', width: '560px', height: '112px', borderRadius: '20px', border: `2px solid ${C.line}`, background: '#fff' } }, r);
    h('div', { class: 'abs', style: { left: '22px', top: '22px', width: '68px', height: '68px', borderRadius: '14px', background: C.oat } }, chip, chipIcon);
    h('div', { class: 'abs', style: { left: '110px', top: '22px', fontFamily: F.sans, fontSize: '30px', fontWeight: 600, color: C.ink } }, chip, chipTitle);
    h('div', { class: 'abs', style: { left: '110px', top: '62px', fontFamily: F.sans, fontSize: '24px', color: C.mute } }, chip, chipSub);
    return r;
  }
  const docIcon = `<svg width="68" height="68" viewBox="0 0 68 68"><rect x="20" y="18" width="28" height="32" rx="4" fill="none" stroke="${C.ink}" stroke-width="3"/><path d="M26 28h16M26 35h16M26 42h9" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/></svg>`;
  const pdfIcon = `<svg width="68" height="68" viewBox="0 0 68 68"><path d="M22 14h18l10 10v30H22z" fill="#fff" stroke="${C.clayDeep}" stroke-width="3" stroke-linejoin="round"/><path d="M40 14v10h10" fill="none" stroke="${C.clayDeep}" stroke-width="3"/><text x="36" y="47" text-anchor="middle" font-family="DM Sans" font-weight="700" font-size="12" fill="${C.clayDeep}">PDF</text></svg>`;

  scene({
    id: 's08', t0: T0, t1: T1, z: 8,
    build(el, S) {
      css(el, { background: C.ivory });
      el = S.root = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', transformOrigin: '0 0' } }, el);
      const top = h('div', { class: 'abs', style: { left: '0', top: '0', width: '100%', height: '78px', borderBottom: `2px solid ${C.oat}`, background: C.ivory, zIndex: 5 } }, el);
      h('div', { class: 'abs', style: { left: '56px', top: '20px' } }, top, sparkSVG(38, C.clay));
      h('div', { class: 'abs', style: { left: '112px', top: '22px', fontFamily: F.sans, fontSize: '28px', color: C.ink, fontWeight: 500 } }, top, 'Crumb &amp; Co.');
      S.chat = h('div', { class: 'abs', style: { left: '0', top: '0', width: '840px', height: '1080px' } }, el);
      S.user = bubble(S.chat, 150, 'Make an order form for Crumb &amp; Co. with a live total.');
      S.reply = reply(S.chat, 370, 'Here’s an interactive order form. Tap <b style="font-weight:600">+</b> to add items.', 'Order form', 'Interactive artifact', docIcon);
      S.user2 = bubble(S.chat, 700, 'Now turn the menu into a printable poster.');
      S.reply2 = reply(S.chat, 880, 'Here’s a print-ready poster.', 'menu-poster.pdf', 'PDF document', pdfIcon);
      const comp = h('div', { class: 'abs', style: { left: '0', top: '860px', width: '840px', height: '220px', background: `linear-gradient(rgba(250,249,245,0), ${C.ivory} 30%)`, zIndex: 4 } }, el);
      h('div', { class: 'abs', style: { left: '120px', top: '30px', width: '680px', height: '100px', borderRadius: '26px', border: `2px solid ${C.line}`, background: '#fff' } }, comp);
      h('div', { class: 'abs', style: { left: '160px', top: '62px', fontFamily: F.sans, fontSize: '28px', color: C.mute } }, comp, 'Reply to Claude…');

      S.panel = h('div', { class: 'abs', style: { left: PANEL.x + 'px', top: PANEL.y + 'px', width: PANEL.w + 'px', height: PANEL.h + 'px', borderRadius: '26px', background: '#fff', border: `2px solid ${C.oat}`, boxShadow: '0 30px 80px rgba(60,40,20,0.10)', overflow: 'hidden', transformOrigin: '0 0' } }, el);
      const bar = h('div', { class: 'abs', style: { left: '0', top: '0', width: '100%', height: '72px', borderBottom: `2px solid ${C.oat}`, background: '#FDFCFA', zIndex: 3 } }, S.panel);
      S.title1 = h('div', { class: 'abs', style: { left: '30px', top: '20px', fontFamily: F.sans, fontSize: '26px', fontWeight: 600, color: C.ink } }, bar, 'Order form');
      S.title2 = h('div', { class: 'abs', style: { left: '30px', top: '20px', fontFamily: F.sans, fontSize: '26px', fontWeight: 600, color: C.ink, opacity: '0' } }, bar, 'menu-poster.pdf');
      S.tabs = h('div', { class: 'abs', style: { right: '26px', top: '14px', height: '44px', borderRadius: '12px', background: C.oat, display: 'flex', padding: '4px', fontFamily: F.sans, fontSize: '22px' } }, bar);
      h('div', { style: { padding: '6px 16px', color: C.mute } }, S.tabs, 'Code');
      h('div', { style: { padding: '6px 16px', background: '#fff', borderRadius: '9px', color: C.ink, fontWeight: 600 } }, S.tabs, 'Preview');
      S.dl = h('div', { class: 'abs', style: { right: '26px', top: '14px', height: '44px', padding: '0 18px', borderRadius: '12px', background: C.ink, color: C.ivory, fontFamily: F.sans, fontSize: '22px', fontWeight: 600, lineHeight: '44px', opacity: '0' } }, bar, '↓ Download');
      S.body = h('div', { class: 'abs', style: { left: '0', top: '72px', width: '100%', height: (PANEL.h - 72) + 'px', background: '#FFFDF9' } }, S.panel);
      S.preview = h('div', { class: 'abs', style: { left: '0', top: '72px', width: '100%', height: (PANEL.h - 72) + 'px', background: '#ECE7DD', opacity: '0' } }, S.panel);
      S.pc = h('canvas', { width: String(PW * 2), height: String(PH * 2), class: 'abs', style: { left: ((PANEL.w - PW) / 2) + 'px', top: ((PANEL.h - 72 - PH) / 2) + 'px', width: PW + 'px', height: PH + 'px', boxShadow: '0 18px 50px rgba(60,40,20,0.22)' } }, S.preview);
      S.parts = [];
      const body = S.body;
      const head = h('div', { class: 'abs', style: { left: '70px', top: '56px', width: '820px', height: '150px' } }, body);
      h('div', { class: 'abs', style: { left: '0', top: '6px' } }, head, loafSVG(96, C.clay));
      h('div', { class: 'abs', style: { left: '124px', top: '4px', fontFamily: F.serif, fontSize: '70px', fontWeight: 500, color: C.ink, letterSpacing: '-0.01em' } }, head, 'Crumb &amp; Co.');
      h('div', { class: 'abs', style: { left: '128px', top: '92px', fontFamily: F.serif, fontStyle: 'italic', fontSize: '32px', color: C.mute } }, head, 'Fresh bread, baked at dawn');
      S.parts.push({ el: head, at: 0.45 });
      S.rows = ITEMS.map((it, i) => {
        const r = h('div', { class: 'abs', style: { left: '70px', top: (250 + i * 128) + 'px', width: '820px', height: '108px', borderRadius: '20px', background: '#fff', border: `2px solid ${C.oat}` } }, body);
        h('div', { class: 'abs', style: { left: '18px', top: '14px', width: '80px', height: '80px', borderRadius: '40px', background: '#F6EFE4' } }, r, `<div style="padding:8px">${loafSVG(64, it.col)}</div>`);
        h('div', { class: 'abs', style: { left: '120px', top: '18px', fontFamily: F.sans, fontSize: '34px', fontWeight: 600, color: C.ink } }, r, it.name);
        h('div', { class: 'abs', style: { left: '120px', top: '62px', fontFamily: F.mono, fontSize: '26px', color: C.mute } }, r, `$${it.price}`);
        const st = h('div', { class: 'abs', style: { right: '20px', top: '24px', width: '210px', height: '60px', borderRadius: '30px', background: C.oat, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 6px' } }, r);
        h('div', { style: { width: '48px', height: '48px', borderRadius: '24px', background: '#fff', textAlign: 'center', lineHeight: '46px', fontFamily: F.sans, fontSize: '34px', color: C.ink } }, st, '−');
        const n = h('div', { style: { fontFamily: F.sans, fontSize: '34px', fontWeight: 700, color: C.ink, minWidth: '40px', textAlign: 'center' } }, st, '0');
        const plus = h('div', { style: { width: '48px', height: '48px', borderRadius: '24px', background: C.clay, textAlign: 'center', lineHeight: '46px', fontFamily: F.sans, fontSize: '34px', color: '#fff' } }, st, '+');
        S.parts.push({ el: r, at: 0.7 + i * 0.25 });
        return { r, n, plus };
      });
      const foot = h('div', { class: 'abs', style: { left: '70px', top: '660px', width: '820px', height: '120px' } }, body);
      h('div', { class: 'abs', style: { left: '0', top: '0', width: '100%', height: '2px', background: C.oat } }, foot);
      h('div', { class: 'abs', style: { left: '0', top: '38px', fontFamily: F.sans, fontSize: '34px', color: C.mute } }, foot, 'Total');
      S.total = h('div', { class: 'abs', style: { left: '110px', top: '18px', fontFamily: F.serif, fontSize: '68px', fontWeight: 500, color: C.ink } }, foot, '$0');
      h('div', { class: 'abs', style: { right: '0', top: '22px', height: '76px', padding: '0 40px', borderRadius: '38px', background: C.ink, color: C.ivory, fontFamily: F.sans, fontSize: '30px', fontWeight: 600, lineHeight: '76px' } }, foot, 'Place order');
      S.parts.push({ el: foot, at: 1.45 });
      S.cursor = h('div', { class: 'abs', style: { left: '0', top: '0', width: '44px', height: '44px', zIndex: 50 } }, el,
        `<svg width="44" height="52" viewBox="0 0 22 26"><path d="M2 2l16 11-7 1.5 4 8-3 1.5-4-8L3 20z" fill="${C.ink}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`);
    },
    draw(lt, t, S) {
      // ---- phase 1: panel opens from the map card
      const o = GLIDE(prog(lt, 0, 0.42));
      const sx = lerp(0.16, 1, o), sy = lerp(0.12, 1, o);
      const ox = lerp(MAP.artScreen[0] - 77 - PANEL.x, 0, o), oy = lerp(MAP.artScreen[1] - 53 - PANEL.y, 0, o);
      S.panel.style.transform = `translate(${ox}px, ${oy}px) scale(${sx}, ${sy})`;
      const cIn = GLIDE(prog(lt, 0.0, 0.4));
      S.user.style.opacity = String(cIn); S.user.style.transform = `translateY(${(1 - cIn) * 20}px)`;
      const rIn = GLIDE(prog(lt, 0.18, 0.6));
      S.reply.style.opacity = String(rIn); S.reply.style.transform = `translateY(${(1 - rIn) * 24}px)`;
      for (const p of S.parts) {
        const u = prog(lt, p.at, p.at + 0.3), e = easeOutBack(u, 1.4);
        p.el.style.opacity = String(clamp(u * 2.5));
        p.el.style.transform = `translateY(${(1 - e) * 40}px) scale(${lerp(0.96, 1, clamp(e))})`;
      }
      const q = [0, 0, 0];
      for (const [ct, k] of CLICKS) if (lt >= ct) q[k]++;
      S.rows.forEach((r, i) => {
        r.n.textContent = String(q[i]);
        const last = CLICKS.filter(([ct, k]) => k === i && lt >= ct).pop();
        const pulse = last ? Math.max(0, 1 - (lt - last[0]) / 0.15) : 0;
        r.plus.style.transform = `scale(${1 - 0.12 * pulse})`;
        r.r.style.borderColor = pulse > 0 ? C.ember : C.oat;
      });
      S.total.textContent = `$${q.reduce((s, n, i) => s + n * ITEMS[i].price, 0)}`;
      const plusPos = (i) => [PANEL.x + 70 + 820 - 20 - 30, PANEL.y + 72 + 250 + i * 128 + 24 + 30];
      const keys = [[1.2, [1500, 1000]], [1.5, plusPos(0)], [1.8, plusPos(0)], [1.92, plusPos(1)], [2.15, plusPos(1)], [2.24, plusPos(2)], [2.4, plusPos(2)], [2.7, [1500, 1060]]];
      let pos = keys[0][1];
      for (let k = 0; k < keys.length - 1; k++) { const [ta, pa] = keys[k], [tb, pb] = keys[k + 1]; if (lt >= ta) { const u = GLIDE(prog(lt, ta, tb)); pos = [lerp(pa[0], pb[0], u), lerp(pa[1], pb[1], u)]; } }
      const press = CLICKS.some(([ct]) => lt >= ct && lt < ct + 0.08);
      S.cursor.style.transform = `translate(${pos[0] - 6}px, ${pos[1] - 4}px) scale(${press ? 0.88 : 1})`;
      S.cursor.style.opacity = String(clamp((lt - 1.15) * 6) * (1 - prog(lt, 2.45, 2.6)));
      // ---- phase 2: poster request → PDF
      const scroll = GLIDE(prog(lt, P2, P2 + 0.3));
      S.chat.style.transform = `translateY(${-560 * scroll}px)`;
      S.user.style.opacity = String(cIn * lerp(1, 0.0, scroll));
      S.reply.style.opacity = String(rIn * lerp(1, 0.35, scroll));
      const u2 = GLIDE(prog(lt, P2 + 0.05, P2 + 0.3));
      S.user2.style.opacity = String(u2); S.user2.style.transform = `translateY(${(1 - u2) * 24}px)`;
      const r2 = GLIDE(prog(lt, P2 + 0.3, P2 + 0.6));
      S.reply2.style.opacity = String(r2); S.reply2.style.transform = `translateY(${(1 - r2) * 24}px)`;
      const sw = lt >= P2 ? 1 : 0;   // hard swap on the beat (no cross-dissolve)
      S.body.style.opacity = String(1 - sw); S.body.style.transform = `scale(${lerp(1, 0.94, sw)})`;
      S.preview.style.opacity = String(sw); S.preview.style.transform = `scale(${lerp(0.96, 1, easeOutCubic(prog(lt, P2, P2 + 0.16)))})`;
      S.title1.style.opacity = String(1 - sw); S.title2.style.opacity = String(sw);
      S.tabs.style.opacity = String(1 - sw); S.dl.style.opacity = String(sw);
      const pp = prog(lt, P2 + 0.02, P2 + 0.75);
      if (lt >= P2) {
        const ctx = S.pc.getContext('2d', { willReadFrequently: true });
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, S.pc.width, S.pc.height);
        ART.poster(ctx, S.pc.width, S.pc.height, pp);
      }
      // ---- push into the poster so it lands exactly where S10 picks it up
      const z = easeInOutCubic(prog(lt, P2 + 0.95, 4.0));
      const k = lerp(1, POSTER_HANDOFF.h / PH, z);
      const tx = lerp(0, POSTER_HANDOFF.cx - (POSTER_HANDOFF.h / PH) * PCX, z), ty = lerp(0, POSTER_HANDOFF.cy - (POSTER_HANDOFF.h / PH) * PCY, z);
      S.root.style.transform = z > 0 ? `translate(${tx}px, ${ty}px) scale(${k})` : '';
    },
  });
})();
