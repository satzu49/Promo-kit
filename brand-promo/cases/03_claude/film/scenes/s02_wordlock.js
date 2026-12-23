// S02 2.5–4.5 s — word-lock montage: 16 contexts × 0.125 s; "Claude" stays locked at screen centre on a clay highlight.
(() => {
  const T0 = 2.5, T1 = 4.5, N = 16, STEP = (T1 - T0) / N;
  // each card: bg, fg, word style, before/after text, extra decoration builder
  const cards = [
    { bg: C.ivory, fg: C.ink, font: F.sans, size: 84, w: 500, word: 'Claude', before: 'New chat with ', after: '', deco: 'chat' },
    { bg: '#1B1A18', fg: '#E8E3D6', font: F.mono, size: 78, w: 500, word: 'claude', before: 'model="', after: '-opus-5-5",', deco: 'code' },
    { bg: '#ECE8DE', fg: C.ink, font: F.sans, size: 96, w: 500, word: 'Claude', before: '', after: '', deco: 'search' },
    { bg: '#3B2F25', fg: '#2B2620', font: F.hand, size: 150, w: 600, word: 'Claude', before: 'ask ', after: ' about the menu', deco: 'sticky' },
    { bg: C.paper, fg: C.ink, font: F.sans, size: 76, w: 500, word: 'Claude', before: 'Plan the week with ', after: '', deco: 'cal' },
    { bg: '#161513', fg: '#CFC9BB', font: F.mono, size: 70, w: 500, word: 'Claude', before: 'Co-Authored-By: ', after: ' <noreply@anthropic.com>', deco: 'git' },
    { bg: '#F4EFE3', fg: '#2A2620', font: F.serif, size: 112, w: 400, ital: true, word: 'Claude', before: '…so I asked ', after: ' to help.', deco: 'book' },
    { bg: '#F7F6F2', fg: C.ink, font: F.sans, size: 86, w: 600, word: 'Claude', before: '@', after: ' can you take a look?', deco: 'msg' },
    { bg: C.slate, fg: C.ivory, font: F.mono, size: 92, w: 500, word: 'claude', before: '~/crumb-and-co $ ', after: '<span style="color:#D97757">▍</span>', deco: 'term' },
    { bg: '#E4DFD3', fg: C.ink, font: F.serif, size: 128, w: 600, word: 'Claude', before: 'A week of building with ', after: '', deco: 'headline' },
    { bg: '#23221F', fg: C.ivory, font: F.sans, size: 80, w: 700, word: 'Claude', before: '', after: ' finished the task', deco: 'notif' },
    { bg: '#FBFAF7', fg: C.ink, font: F.sans, size: 90, w: 500, word: 'Claude', before: 'Ask ', after: '…', deco: 'palette' },
    { bg: C.char, fg: '#E9E4D8', font: F.mono, size: 84, w: 500, word: 'Claude', before: '> Hi ', after: ', where do we start?', deco: 'term2' },
    { bg: '#EFEBE2', fg: C.ink, font: F.serif, size: 104, w: 500, word: 'Claude', before: 'Bakery plan — drafted with ', after: '', deco: 'doc' },
    { bg: '#2E2B27', fg: C.ivory, font: F.sans, size: 120, w: 700, word: 'Claude', before: 'Made with ', after: '', deco: 'slide' },
    { bg: C.ivory, fg: C.ink, font: F.serif, size: 170, w: 400, word: 'Claude', before: '', after: '', deco: 'final' },
  ];

  function decorate(card, root) {
    const d = card.deco;
    const faint = (txt, x, y, s, col, font = card.font, extra = {}) => h('div', { class: 'abs', style: { left: x + 'px', top: y + 'px', fontFamily: font, fontSize: s + 'px', color: col, whiteSpace: 'pre', ...extra } }, root, txt);
    if (d === 'term' || d === 'term2') {
      faint('Last login: Tuesday', 120, 300, 34, 'rgba(250,249,245,0.25)', F.mono);
      faint('~/crumb-and-co $ ls\nmenu.md   photos/   notes.txt', 120, 360, 34, 'rgba(250,249,245,0.32)', F.mono);
    } else if (d === 'chat') {
      h('div', { class: 'abs', style: { left: '0', top: '0', width: '100%', height: '96px', borderBottom: `2px solid ${C.line}` } }, root);
      faint('Recents', 90, 30, 30, C.mute, F.sans);
      h('div', { class: 'abs', style: { left: '560px', top: '640px', width: '800px', height: '120px', borderRadius: '28px', border: `2px solid ${C.line}`, background: '#fff' } }, root);
      faint('How can I help you today?', 610, 680, 34, C.mute, F.sans);
    } else if (d === 'code') {
      const lines = ['import anthropic', '', 'client = anthropic.Anthropic()', 'msg = client.messages.create(', '', '', '    messages=[{"role": "user", "content": "Plan my bakery menu"}],', ')'];
      const ys = [170, 0, 250, 330, 0, 0, 660, 740]; lines.forEach((l, i) => { if (l) faint(l, 150, ys[i], 44, i < 3 ? 'rgba(232,227,214,0.35)' : 'rgba(232,227,214,0.5)', F.mono); });
    } else if (d === 'search') {
      h('div', { class: 'abs', style: { left: '420px', top: '455px', width: '1080px', height: '170px', borderRadius: '85px', background: '#fff', boxShadow: '0 20px 60px rgba(0,0,0,0.10)' } }, root);
      h('div', { class: 'abs', style: { left: '490px', top: '505px' } }, root, `<svg width="70" height="70" viewBox="0 0 24 24" fill="none" stroke="${C.mute}" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`);
      faint('|', 1180, 470, 110, C.ink, F.sans, { fontWeight: 200 });
    } else if (d === 'sticky') {
      // wood desk + yellow note
      h('div', { class: 'abs', style: { inset: '0', background: 'repeating-linear-gradient(92deg, #3B2F25 0 18px, #43362A 18px 31px, #372B21 31px 52px)' } }, root);
      h('div', { class: 'abs', style: { left: '250px', top: '170px', width: '1420px', height: '760px', background: 'linear-gradient(175deg,#F7E27A,#F1D35E)', transform: 'rotate(-2.2deg)', boxShadow: '0 30px 60px rgba(0,0,0,0.45)' } }, root);
    } else if (d === 'cal') {
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach((d, i) => faint(d, 220 + i * 320, 60, 30, C.mute, F.sans, { fontWeight: 600 })); for (let i = 0; i < 9; i++) h('div', { class: 'abs', style: { left: '0', top: (130 + i * 110) + 'px', width: '100%', height: '2px', background: C.line } }, root);
      h('div', { class: 'abs', style: { left: '180px', top: '470px', width: '1560px', height: '140px', borderRadius: '18px', background: 'rgba(217,119,87,0.14)', borderLeft: `10px solid ${C.clay}` } }, root);
    } else if (d === 'git') {
      faint('$ git log', 140, 260, 42, '#E0B65B', F.mono);
      faint('Author: Sam <sam@example.com>', 140, 330, 42, 'rgba(207,201,187,0.6)', F.mono);
      faint('    Add online pre-orders to the menu page', 140, 430, 42, 'rgba(207,201,187,0.85)', F.mono);
    } else if (d === 'book') {
      const para = 'The ovens were cold, the rent was due on Friday, and I had a notebook full of recipes but no idea how to turn them into a business. ';
      faint(para, 260, 140, 46, 'rgba(42,38,32,0.45)', F.serif, { whiteSpace: 'normal', width: '1400px', lineHeight: '1.45' });
      faint('in the quiet of the morning I typed out the whole plan, and it answered.', 260, 650, 46, 'rgba(42,38,32,0.45)', F.serif, { whiteSpace: 'normal', width: '1400px', lineHeight: '1.45' });
    } else if (d === 'msg') {
      h('div', { class: 'abs', style: { left: '230px', top: '440px', width: '110px', height: '110px', borderRadius: '24px', background: C.kraft } }, root);
      faint('Maya', 380, 380, 34, C.mute, F.sans, { fontWeight: 600 });
    } else if (d === 'headline') {
      faint('FIELD NOTES', 140, 120, 30, 'rgba(26,25,21,0.55)', F.mono);
      h('div', { class: 'abs', style: { left: '140px', top: '180px', width: '1640px', height: '3px', background: C.ink } }, root);
      faint('How a small kitchen became a small business, one question at a time.', 140, 700, 44, 'rgba(26,25,21,0.6)', F.serif, { fontStyle: 'italic' });
    } else if (d === 'notif') {
      h('div', { class: 'abs', style: { left: '300px', top: '400px', width: '1320px', height: '280px', borderRadius: '44px', background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,255,255,0.12)' } }, root);
      h('div', { class: 'abs', style: { left: '360px', top: '480px' } }, root, sparkSVG(120, C.clay));
    } else if (d === 'palette') {
      h('div', { class: 'abs', style: { left: '360px', top: '330px', width: '1200px', height: '420px', borderRadius: '30px', background: '#fff', boxShadow: '0 30px 90px rgba(0,0,0,0.12)', border: `2px solid ${C.line}` } }, root);
      faint('⌘K', 420, 370, 30, C.mute, F.mono);
      ['Search files', 'Recent: menu.md'].forEach((s, i) => faint(s, 420, 620 + i * 50, 30, C.mute, F.sans));
    } else if (d === 'doc') {
      h('div', { class: 'abs', style: { left: '200px', top: '100px', width: '1520px', height: '980px', background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' } }, root);
      for (let i = 0; i < 6; i++) h('div', { class: 'abs', style: { left: '300px', top: (680 + i * 52) + 'px', width: (1000 + (i * 137 % 300)) + 'px', height: '16px', borderRadius: '8px', background: '#ECE7DC' } }, root);
    } else if (d === 'slide') {
      h('div', { class: 'abs', style: { left: '160px', top: '120px', width: '1600px', height: '840px', borderRadius: '12px', background: '#3A3631' } }, root);
    }
  }

  scene({
    id: 's02', t0: T0, t1: T1, z: 2,
    build(el, S) {
      S.cards = cards.map((c) => {
        const root = h('div', { class: 'abs', style: { inset: '0', background: c.bg, display: 'none' } }, el);
        decorate(c, root);
        // 3-column grid keeps the word at exact centre
        const row = h('div', { class: 'abs', style: { left: '0', top: '0', width: '100%', height: '100%', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', fontFamily: c.font, fontSize: c.size + 'px', fontWeight: c.w, color: c.fg, fontStyle: c.ital ? 'italic' : 'normal', whiteSpace: 'pre', lineHeight: '1' } }, root);
        h('div', { style: { display: 'flex', justifyContent: 'flex-end', overflow: 'hidden', opacity: c.deco === 'final' ? 1 : 0.92 } }, row, `<span style="flex:none">${c.before}</span>`);
        const mid = h('div', { style: { position: 'relative', padding: '0 0.04em' } }, row);
        const hl = h('div', { class: 'abs', style: { left: '-0.06em', right: '-0.06em', bottom: '0.02em', height: '0.5em', background: c.deco === 'final' ? 'rgba(217,119,87,0.30)' : 'rgba(217,119,87,0.38)', borderRadius: '0.06em' } }, mid);
        h('span', { style: { position: 'relative' } }, mid, c.word);
        h('div', { style: { display: 'flex', justifyContent: 'flex-start', overflow: 'hidden', opacity: 0.92 } }, row, `<span style="flex:none">${c.after}</span>`);
        return { root, row, hl };
      });
    },
    draw(lt, t, S) {
      const i = Math.min(N - 1, Math.floor(lt / STEP + 1e-6));
      const u = (lt - i * STEP) / STEP;
      S.cards.forEach((c, k) => { c.root.style.display = k === i ? '' : 'none'; });
      const c = S.cards[i];
      // slow push-in on every card; the final card holds still
      const sc = i === N - 1 ? 1 : 1.55 * (1.0 + 0.03 * u);   // cards are cropped 1.55× so the locked word reads ~150 px
      c.root.style.transform = `scale(${sc})`;
      // highlight wipes in on the first 40% of each card
      c.hl.style.transformOrigin = 'left center';
      c.hl.style.transform = `scaleX(${i === N - 1 ? 1 : easeOutCubic(clamp(u / 0.4))})`;
    },
  });
})();
