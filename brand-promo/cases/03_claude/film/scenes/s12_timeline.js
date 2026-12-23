// S12 21.5–27.0 s — release timeline: 11 cards, one per beat (sources were listed in the film's plan, not included in this kit); ends with a dark panel sliding in (S13).
(() => {
  const T0 = 21.5, T1 = 25.3;
  const LAND = [0, 0.5, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0];   // moves start on these ticks (abs 21.5 …)
  const SP = 540, CW = 460, CH = 390, BOT = 690, LINE = 800;
  const ink = C.ink, iv = C.ivory;
  const sp = (s, c) => sparkSVG(s, c);
  const VIS = {
    chat: () => `<div style="position:absolute;right:20px;top:0;padding:10px 18px;border-radius:16px;background:#EFEBE2;font:500 26px ${F.sans};color:${ink};white-space:pre">Name my bakery?</div><div style="position:absolute;left:0;top:66px">${sp(34, C.clay)}</div><div style="position:absolute;left:48px;top:62px;font:500 38px ${F.serif};color:${ink};white-space:pre">Crumb &amp; Co.</div>`,
    doc: () => `<div style="position:absolute;left:0;top:0;width:380px;height:160px;border-radius:10px;background:#fff;padding:18px"><div style="font:700 26px ${F.sans};color:${ink};margin-bottom:14px;white-space:pre">Business plan</div>${[300, 330, 280, 320].map((w) => `<div style="width:${w}px;height:10px;border-radius:5px;background:#E2DBCD;margin-bottom:12px"></div>`).join('')}</div>`,
    three: () => `<div style="position:absolute;left:10px;top:0;display:flex;gap:26px;align-items:flex-end;height:120px">${[[46, 'Haiku'], [70, 'Sonnet'], [100, 'Opus']].map(([d, n]) => `<div style="text-align:center"><div style="width:${d}px;height:${d}px;border-radius:50%;background:${C.sky};margin:0 auto"></div></div>`).join('')}</div><div style="position:absolute;left:10px;top:130px;font:500 22px ${F.sans};color:#4F6A86;white-space:pre">Haiku · Sonnet · Opus</div>`,
    form: () => `${[0, 1].map((i) => `<div style="position:absolute;left:0;top:${i * 50}px;width:380px;height:40px;border-radius:12px;border:2px solid ${C.oat};background:#fff"><div style="position:absolute;left:14px;top:12px;width:${150 - i * 20}px;height:14px;border-radius:7px;background:#E2DBCD"></div><div style="position:absolute;right:8px;top:6px;width:26px;height:26px;border-radius:13px;background:${C.clay}"></div></div>`).join('')}<div style="position:absolute;left:4px;top:108px;font:500 22px ${F.sans};color:${C.mute}">Total</div><div style="position:absolute;left:80px;top:94px;font:500 46px ${F.serif};color:${ink}">$31</div>`,
    cursor: () => `<div style="position:absolute;left:0;top:0;width:380px;height:150px;border-radius:12px;background:#fff;border:2px solid #CFD8C3"><div style="height:26px;border-bottom:2px solid #E3E8DB"></div><div style="position:absolute;left:120px;top:58px;padding:0 22px;height:48px;line-height:48px;border-radius:24px;background:${ink};color:${iv};font:600 22px ${F.sans};white-space:pre">Place order</div></div><div style="position:absolute;left:250px;top:80px"><svg width="38" height="44" viewBox="0 0 22 26"><path d="M2 2l16 11-7 1.5 4 8-3 1.5-4-8L3 20z" fill="${ink}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div>`,
    hub: () => `<svg width="380" height="160" style="position:absolute;left:0;top:0">${[[60, 30], [60, 130], [320, 30], [320, 130], [190, 20]].map(([x, y]) => `<line x1="190" y1="85" x2="${x}" y2="${y}" stroke="${ink}" stroke-width="3"/><rect x="${x - 22}" y="${y - 16}" width="44" height="32" rx="8" fill="#fff" stroke="${ink}" stroke-width="3"/>`).join('')}<circle cx="190" cy="85" r="26" fill="${C.kraft}" stroke="${ink}" stroke-width="3"/></svg>`,
    term: () => `<div style="position:absolute;left:0;top:0;font:400 22px ${F.mono};color:${iv};white-space:pre;line-height:36px"><span style="color:${C.clay}">&gt;</span> Build a website…<br><span style="color:${C.clay}">●</span> <b>Write</b> <span style="color:#9A958A">src/Menu.tsx</span><br><span style="color:#8FB07A">✓</span> <b style="color:#B9D3A6">Done</b></div>`,
    chips4: () => `<div style="position:absolute;left:0;top:30px;display:flex;gap:16px">${['Opus 4', 'Sonnet 4'].map((s) => `<div style="padding:16px 26px;border-radius:40px;background:#fff;border:2px solid ${C.ember};font:600 30px ${F.sans};color:${ink};white-space:pre">${s}</div>`).join('')}</div>`,
    skills: () => `${[2, 1, 0].map((i) => `<div style="position:absolute;left:${i * 22}px;top:${i * 18}px;width:300px;height:110px;border-radius:12px;background:${['#fff', '#F3EFE6', '#E9E4D8'][i]};border:2px solid #DDD6C8;box-shadow:0 4px 10px rgba(0,0,0,.05)"><div style="position:absolute;left:18px;top:16px;font:600 22px ${F.mono};color:${ink}">SKILL.md</div></div>`).join('')}`,
    pick: () => `<div style="position:absolute;left:0;top:40px;width:380px;height:76px;border-radius:16px;background:rgba(217,119,87,0.28);font:600 38px ${F.sans};color:${iv};line-height:76px;padding-left:26px;white-space:pre">Opus 5.5</div>`,
    pickcheck: () => `<div style="position:absolute;left:0;top:40px;width:380px;height:76px;border-radius:16px;background:${C.ivory};font:600 38px ${F.sans};color:${C.clayDeep};line-height:76px;padding-left:26px;white-space:pre">Fable 5.2 <span style="float:right;margin-right:24px">✓</span></div>`,
  };
  const CARDS = [
    ['Claude', 'MODEL', 'MAR', '2023', '#FFFFFF', ink, 'chat'],
    ['Claude 2', 'MODEL', 'JUL', '2023', '#EFEBE2', ink, 'doc'],
    ['Claude 3', 'MODEL FAMILY', 'MAR', '2024', '#E3ECF5', ink, 'three'],
    ['Artifacts', 'FEATURE', 'JUN', '2024', '#FFFFFF', ink, 'form'],
    ['Computer use', 'FEATURE', 'OCT', '2024', '#E8EDE0', ink, 'cursor'],
    ['MCP', 'OPEN PROTOCOL', 'NOV', '2024', '#F3E7DA', ink, 'hub'],
    ['Claude Code', 'AGENTIC CODING', 'FEB', '2025', '#1F1E1C', iv, 'term'],
    ['Claude 4', 'MODELS', 'MAY', '2025', '#F6E2D8', ink, 'chips4'],
    ['Agent Skills', 'FEATURE', 'OCT', '2025', '#FFFFFF', ink, 'skills'],
    ['Opus 5.5', 'MODEL', 'SEP', '2026', '#2A2926', iv, 'pick'],
    ['Fable 5.2', 'MODEL', 'NOV', '2026', C.clay, iv, 'pickcheck'],
  ];
  // S11's spark flies into card 0's chat icon
  THINK_HANDOFF.x = 960 - CW / 2 + 30 + 17; THINK_HANDOFF.y = BOT - CH + 196 + 66 + 17;
  scene({
    id: 's12', t0: T0, t1: T1, z: 12,
    build(el, S) {
      css(el, { background: C.paper });
      S.ghost = h('div', { class: 'abs', style: { left: '70px', top: '10px', fontFamily: F.serif, fontSize: '330px', fontWeight: 400, color: 'rgba(26,25,21,0.055)', lineHeight: '1' } }, el);
      h('div', { class: 'abs', style: { left: '80px', top: '60px', fontFamily: F.mono, fontSize: '22px', color: C.mute, letterSpacing: '0.12em' } }, el, 'MILESTONES');
      S.line = h('div', { class: 'abs', style: { left: '0', top: LINE + 'px', width: '1920px', height: '3px', background: '#CFC7B6' } }, el);
      S.items = CARDS.map(([title, tag, mon, yr, bg, fg, vis], i) => {
        const card = h('div', { class: 'abs', style: { left: '0', top: (BOT - CH) + 'px', width: CW + 'px', height: CH + 'px', borderRadius: '22px', background: bg, border: bg === '#FFFFFF' ? `2px solid ${C.oat}` : 'none', boxShadow: '0 20px 50px rgba(60,40,20,0.10)', transformOrigin: '50% 100%' } }, el);
        h('div', { class: 'abs', style: { left: '30px', top: '28px', fontFamily: F.mono, fontSize: '18px', letterSpacing: '0.12em', color: fg, opacity: '0.6' } }, card, tag);
        h('div', { class: 'abs', style: { left: '30px', top: '62px', fontFamily: F.sans, fontWeight: 700, fontSize: '56px', color: fg, whiteSpace: 'pre', letterSpacing: '-0.01em' } }, card, title);
        h('div', { class: 'abs', style: { left: '30px', top: '196px', width: '400px', height: '170px' } }, card, VIS[vis]());
        const stem = h('div', { class: 'abs', style: { left: '0', top: BOT + 'px', width: '3px', height: (LINE - BOT) + 'px', background: '#CFC7B6' } }, el);
        const node = h('div', { class: 'abs', style: { left: '0', top: (LINE - 9) + 'px', width: '21px', height: '21px', borderRadius: '50%', background: C.paper, border: `4px solid ${C.clay}` } }, el);
        const date = h('div', { class: 'abs', style: { left: '0', top: (LINE + 30) + 'px', width: '300px', textAlign: 'center', fontFamily: F.sans, color: C.ink, whiteSpace: 'pre', lineHeight: '1' } }, el,
          `<div style="font:500 22px ${F.mono};letter-spacing:.12em;color:${C.mute}">${mon}</div><div style="font-weight:700;font-size:64px;margin-top:10px">${yr}</div>`);
        return { card, stem, node, date, yr };
      });
    },
    draw(lt, t, S) {
      let f = 0;
      for (let i = 1; i < CARDS.length; i++) f += easeOutExpo(prog(lt, LAND[i], LAND[i] + (i < 3 ? 0.3 : 0.22)));
      f += 1.4 * easeInCubic(prog(lt, 3.45, 3.8));   // keeps travelling while S13's window slides in
      const enter = GLIDE(prog(lt, 0, 0.3));
      S.items.forEach((it, i) => {
        const d = i - f, ad = Math.abs(d);
        const x = 960 + d * SP;
        const sc = lerp(1, 0.78, clamp(ad));
        const vis = clamp(1.6 - (ad - 1.4)) ;
        const op = lerp(1, 0.62, clamp(ad)) * clamp(vis) * (i === 0 ? 1 : enter);
        it.card.style.transform = `translate(${x - CW / 2}px, ${(1 - enter) * 60}px) scale(${sc})`;
        it.card.style.opacity = String(op);
        it.stem.style.transform = `translateX(${x - 1.5}px)`; it.stem.style.opacity = String(op);
        it.node.style.transform = `translateX(${x - 10.5}px) scale(${lerp(1.25, 0.85, clamp(ad))})`; it.node.style.opacity = String(clamp(vis) * enter);
        it.node.style.background = ad < 0.5 ? C.clay : C.paper;
        it.date.style.transform = `translateX(${x - 150}px) scale(${lerp(1, 0.72, clamp(ad))})`;
        it.date.style.opacity = String(lerp(1, 0.45, clamp(ad)) * clamp(vis) * enter);
      });
      const fi = Math.min(CARDS.length - 1, Math.round(f));
      S.ghost.textContent = S.items[fi].yr;
      S.line.style.opacity = String(enter);
      // newest card gets a small pop when it lands
      const last = S.items[CARDS.length - 1].card, lp = prog(lt, 3.0, 3.25);
      if (lp > 0) last.style.transform += ` scale(${1 + 0.05 * Math.sin(Math.PI * lp)})`;
    },
  });
})();
