// S06 9.0–11.0 Claude Code terminal builds the bakery site · S07 11.0–12.5 hand-drawn map of surfaces, click Artifacts.
const MAP = {
  cx: 960, cy: 540, zoom: 1.04,
  nodes: [
    { name: 'Chat', x: 590, y: 310, col: C.kraft, side: 'L' },
    { name: 'Claude Code', x: 440, y: 600, col: C.slate, side: 'L' },
    { name: 'Research', x: 720, y: 850, col: C.sky, side: 'L' },
    { name: 'Artifacts', x: 1250, y: 700, col: C.clay, side: 'R' },
    { name: 'Skills', x: 1510, y: 470, col: C.olive, side: 'R' },
    { name: 'Claude in Chrome', x: 1250, y: 250, col: C.ember, side: 'R' },
  ],
};
MAP.art = MAP.nodes[3];
MAP.artScreen = [MAP.cx + (MAP.art.x - MAP.cx) * MAP.zoom, MAP.cy + (MAP.art.y - MAP.cy) * MAP.zoom];

(() => {
  // ---------------------------------------------------------------- S06 Claude Code
  const PROMPT = 'Build a website for my bakery, Crumb & Co.';
  const LINES = [
    { at: 0.9, b: '●', v: 'Read', a: 'menu.md' },
    { at: 1.1, b: '●', v: 'Write', a: 'src/Menu.tsx' },
    { at: 1.3, b: '●', v: 'Write', a: 'src/styles.css' },
    { at: 1.5, b: '●', v: 'Run', a: 'npm run build' },
    { at: 1.7, b: '✓', v: 'Done', a: '— preview ready', ok: true },
  ];
  scene({
    id: 's06', t0: 9.0, t1: 11.0, z: 6,
    build(el, S) {
      css(el, { background: C.slate });
      S.win = h('div', { class: 'abs', style: { left: '250px', top: '150px', width: '1420px', height: '780px', borderRadius: '20px', background: '#1E1D1B', border: '2px solid #34322E', overflow: 'hidden', transformOrigin: '50% 50%' } }, el);
      S.content = h('div', { class: 'abs', style: { inset: '0' } }, S.win);
      const bar = h('div', { class: 'abs', style: { left: '0', top: '0', width: '100%', height: '58px', borderBottom: '2px solid #2C2A27', background: '#232220' } }, S.content);
      ['#4A4742', '#4A4742', '#4A4742'].forEach((c, i) => h('div', { class: 'abs', style: { left: (26 + i * 30) + 'px', top: '20px', width: '18px', height: '18px', borderRadius: '9px', background: c } }, bar));
      h('div', { class: 'abs', style: { left: '0', top: '15px', width: '100%', textAlign: 'center', fontFamily: F.mono, fontSize: '22px', color: '#7E7A71' } }, bar, 'crumb-and-co — claude');
      const box = h('div', { class: 'abs', style: { left: '56px', top: '100px', width: '760px', height: '128px', borderRadius: '14px', border: `2px solid ${C.clay}` } }, S.content);
      h('div', { class: 'abs', style: { left: '30px', top: '24px', fontFamily: F.mono, fontSize: '32px', color: C.ivory, whiteSpace: 'pre' } }, box, `<span style="color:${C.clay}">✻</span> Welcome to Claude Code`);
      h('div', { class: 'abs', style: { left: '78px', top: '74px', fontFamily: F.mono, fontSize: '24px', color: '#7E7A71', whiteSpace: 'pre' } }, box, 'cwd: ~/crumb-and-co');
      S.prompt = h('div', { class: 'abs', style: { left: '56px', top: '290px', fontFamily: F.mono, fontSize: '36px', color: C.ivory, whiteSpace: 'pre' } }, S.content);
      S.lines = LINES.map((L, i) => h('div', { class: 'abs', style: { left: '56px', top: (380 + i * 66) + 'px', fontFamily: F.mono, fontSize: '32px', whiteSpace: 'pre', color: '#9A958A' } }, S.content,
        `<span style="color:${L.ok ? '#8FB07A' : C.clay}">${L.b}</span> <span style="color:${L.ok ? '#B9D3A6' : C.ivory};font-weight:700">${L.v}</span>  ${L.a}`));
      S.dot = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1420px', height: '780px', borderRadius: '20px', background: C.clay, opacity: '0' } }, S.win);
    },
    draw(lt, t, S) {
      // enters from S05's stretched icon (600×330 at the centre); background clay → slate
      const inn = easeOutCubic(prog(lt, 0, 0.16));
      let sc = 1, op = 1;
      S.el.style.background = `rgb(${Math.round(lerp(217, 20, prog(lt, 0, 0.25)))},${Math.round(lerp(119, 20, prog(lt, 0, 0.25)))},${Math.round(lerp(87, 19, prog(lt, 0, 0.25)))})`;
      S.content.style.opacity = String(prog(lt, 0.06, 0.18));
      // exit: collapse into a clay dot at the centre
      const ex = easeInExpo(prog(lt, 1.78, 2.0));
      const sxx = lerp(600 / 1420, 1, inn) * lerp(1, 0.024, ex), syy = lerp(330 / 780, 1, inn) * lerp(1, 0.044, ex);
      S.win.style.transform = `scale(${sxx}, ${syy})`;
      S.win.style.opacity = String(op);
      S.win.style.borderRadius = `${lerp(20, 400, ex)}px`;
      S.dot.style.opacity = String(prog(lt, 1.84, 1.95));
      S.dot.style.borderRadius = `${lerp(20, 400, ex)}px`;
      const p = prog(lt, 0.14, 0.82);
      const caret = lt < 0.88 ? (p < 1 || caretOn(lt, 2.5)) : false;
      S.prompt.innerHTML = `<span style="color:${C.clay}">&gt;</span> ${typed(PROMPT, p)}<span style="color:${C.clay};opacity:${caret ? 1 : 0}">▍</span>`;
      S.lines.forEach((e, i) => {
        const u = prog(lt, LINES[i].at, LINES[i].at + 0.12);
        e.style.opacity = String(u);
        e.style.transform = `translateX(${(1 - easeOutCubic(u)) * -16}px)`;
      });
    },
  });

  // ---------------------------------------------------------------- S07 hand-drawn map
  const wob = (seed) => { const r = rng(seed); return () => r() * 2 - 1; };
  function handLine(x0, y0, x1, y1, seed) {
    const w = wob(seed); const mx = (x0 + x1) / 2 + w() * 40, my = (y0 + y1) / 2 + w() * 40;
    return `M${x0.toFixed(1)},${y0.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  function handCircle(cx, cy, r, seed) {
    const w = wob(seed); let d = ''; const n = 28; const a0 = w() * 3;
    for (let i = 0; i <= n + 2; i++) {
      const a = a0 + (i / n) * Math.PI * 2; const rr = r * (1 + 0.035 * Math.sin(a * 3 + seed) + 0.02 * w());
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1);
    }
    return d;
  }
  const CLICK = 1.1;
  scene({
    id: 's07', t0: 11.0, t1: 12.5, z: 7,
    build(el, S) {
      css(el, { background: C.slate });
      S.paper = h('div', { class: 'abs', style: { inset: '0', background: C.ivory } }, el);
      h('div', { class: 'abs', style: { inset: '0', opacity: '0.55', mixBlendMode: 'multiply' } }, S.paper,
        `<svg width="1920" height="1080"><filter id="pg07"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.30  0 0 0 0.09 0"/></filter><rect width="1920" height="1080" filter="url(#pg07)"/></svg>`);
      S.cam = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', transformOrigin: `${MAP.cx}px ${MAP.cy}px` } }, S.paper);
      const svg = h('svg', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0', overflow: 'visible' } }, S.cam);
      S.links = []; S.rings = []; S.fills = []; S.labels = [];
      // faint secondary links
      [[0, 1], [3, 4], [4, 5], [1, 2]].forEach(([a, b], i) => {
        const A = MAP.nodes[a], B = MAP.nodes[b];
        const p = h('path', { d: handLine(A.x, A.y, B.x, B.y, 50 + i), fill: 'none', stroke: '#CFC7B6', 'stroke-width': '2.5', 'stroke-dasharray': '2 12', 'stroke-linecap': 'round' }, svg);
        S.links.push({ p, len: null, at: 0.55 + i * 0.05, dashed: true });
      });
      MAP.nodes.forEach((n, i) => {
        const p = h('path', { d: handLine(MAP.cx, MAP.cy, n.x, n.y, 10 + i), fill: 'none', stroke: C.ink, 'stroke-width': '3.2', 'stroke-linecap': 'round' }, svg);
        S.links.push({ p, len: null, at: 0.06 + i * 0.012, dur: 0.16 });
      });
      MAP.nodes.forEach((n, i) => {
        const f = h('circle', { cx: n.x, cy: n.y, r: 34, fill: '#fff' }, svg);
        const c = h('path', { d: handCircle(n.x, n.y, 34, 20 + i), fill: 'none', stroke: C.ink, 'stroke-width': '3.2', 'stroke-linecap': 'round' }, svg);
        const dot = h('circle', { cx: n.x, cy: n.y, r: 11, fill: n.col }, svg);
        S.fills.push({ f, dot }); S.rings.push({ p: c, len: null, at: 0.12 + i * 0.012, dur: 0.16 });
        const lab = h('div', { class: 'abs', style: { top: (n.y - 24) + 'px', fontFamily: F.sans, fontWeight: 500, fontSize: '46px', color: C.ink, whiteSpace: 'pre', lineHeight: '52px' } }, S.cam, n.name);
        if (n.side === 'L') { lab.style.right = (1920 - n.x + 56) + 'px'; lab.style.textAlign = 'right'; } else { lab.style.left = (n.x + 56) + 'px'; }
        S.labels.push({ el: lab, at: 0.14 + i * 0.012 });
      });
      S.spark = h('path', { fill: C.clay }, svg);
      S.ripple = h('circle', { cx: MAP.art.x, cy: MAP.art.y, r: 34, fill: 'none', stroke: C.clay, 'stroke-width': '4', opacity: '0' }, svg);
      // the card that grows out of the Artifacts node (hand-off to S08)
      S.card = h('div', { class: 'abs', style: { left: '0', top: '0', background: '#fff', border: `2px solid ${C.oat}`, boxShadow: '0 20px 50px rgba(60,40,20,0.12)', opacity: '0' } }, el);
      S.cursor = h('div', { class: 'abs', style: { left: '0', top: '0', zIndex: 20 } }, el,
        `<svg width="44" height="52" viewBox="0 0 22 26"><path d="M2 2l16 11-7 1.5 4 8-3 1.5-4-8L3 20z" fill="${C.ink}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`);
    },
    draw(lt, t, S) {
      // circle wipe from the clay dot
      const wr = easeOutCubic(prog(lt, 0, 0.24)) * 1150;
      S.paper.style.clipPath = `circle(${wr.toFixed(1)}px at ${MAP.cx}px ${MAP.cy}px)`;
      const zoom = lerp(1, MAP.zoom, easeOutCubic(prog(lt, 0, 1.1)));
      S.cam.style.transform = `scale(${zoom})`;
      const fadeOut = 1 - prog(lt, 1.22, 1.42);
      for (const L of [...S.links, ...S.rings]) {
        if (L.len == null) L.len = L.p.getTotalLength();
        const u = easeOutCubic(prog(lt, L.at, L.at + (L.dur || 0.28)));
        if (L.dashed) { L.p.style.opacity = String(u * fadeOut); continue; }
        L.p.setAttribute('stroke-dasharray', `${L.len} ${L.len}`);
        L.p.setAttribute('stroke-dashoffset', String(L.len * (1 - u)));
        L.p.style.opacity = String(fadeOut);
      }
      S.fills.forEach((F2, i) => {
        const u = easeOutBack(prog(lt, 0.14 + i * 0.012, 0.3 + i * 0.012), 2);
        F2.f.setAttribute('r', String(34 * clamp(u * 1.2, 0, 1)));
        let rr = 11 * u;
        if (i === 3) { const c = easeOutCubic(prog(lt, CLICK, CLICK + 0.12)); rr = lerp(rr, 30, c); }
        F2.dot.setAttribute('r', String(Math.max(0, rr)));
        const keep = i === 3 ? 1 - prog(lt, 1.22, 1.3) : fadeOut;
        F2.f.style.opacity = String(keep); F2.dot.style.opacity = String(keep);
      });
      S.labels.forEach((L) => { const u = GLIDE(prog(lt, L.at, L.at + 0.18)); L.el.style.opacity = String(u * fadeOut); L.el.style.transform = `translateY(${(1 - u) * 12}px)`; });
      const sg = easeOutBack(prog(lt, 0.02, 0.3), 1.8);
      S.spark.setAttribute('d', sg > 0 ? sparkD(MAP.cx, MAP.cy, 52 * sg, 1, 18 * lt) : '');
      S.spark.style.opacity = String(fadeOut);
      // ripple on click
      const rp = prog(lt, CLICK, CLICK + 0.3);
      S.ripple.setAttribute('r', String(34 + 50 * easeOutCubic(rp)));
      S.ripple.style.opacity = String(rp > 0 && rp < 1 ? 1 - rp : 0);
      // card grows from the node to the S08 starting rect
      const [ax, ay] = MAP.artScreen;
      const g = GLIDE(prog(lt, 1.2, 1.5));
      const cw = lerp(64, 154, g), ch = lerp(64, 106, g);
      S.card.style.width = cw + 'px'; S.card.style.height = ch + 'px';
      S.card.style.borderRadius = `${lerp(32, 18, g)}px`;
      S.card.style.transform = `translate(${ax - cw / 2}px, ${ay - ch / 2}px)`;
      S.card.style.opacity = String(prog(lt, 1.2, 1.26));
      // cursor
      const keys = [[0.6, [1560, 1010]], [1.0, [ax + 6, ay + 10]], [1.5, [ax + 6, ay + 10]]];
      let pos = keys[0][1];
      for (let k = 0; k < keys.length - 1; k++) { const [ta, pa] = keys[k], [tb, pb] = keys[k + 1]; if (lt >= ta) { const u = GLIDE(prog(lt, ta, tb)); pos = [lerp(pa[0], pb[0], u), lerp(pa[1], pb[1], u)]; } }
      const press = lt >= CLICK && lt < CLICK + 0.08;
      S.cursor.style.transform = `translate(${pos[0] - 6}px, ${pos[1] - 4}px) scale(${press ? 0.86 : 1})`;
      S.cursor.style.opacity = String(clamp((lt - 0.6) * 8) * (1 - prog(lt, 1.3, 1.45)));
    },
  });
})();
