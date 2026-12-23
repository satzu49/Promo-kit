// S11 19.0–21.5 s — the collapsed network becomes the spark; a question, "Thinking" unfolds line by line, then the answer.
const THINK_HANDOFF = { x: 0, y: 0 };   // where the spark sits at the end (S12 picks it up)
(() => {
  const T0 = 19.0, T1 = 21.5;
  const Q = 'What should go in the window on opening day?';
  const THOUGHTS = [
    'People decide from the street in a few seconds.',
    'Smell and height catch the eye before any sign does.',
    'Cardamom buns bake fast and stack up beautifully.',
  ];
  const ANSWER = 'Cardamom buns in the window — warm, and stacked high.';
  const AV = { x: 250, y: 400 };     // avatar spark position in the layout
  scene({
    id: 's11', t0: T0, t1: T1, z: 11,
    build(el, S) {
      css(el, { background: C.ivory });
      S.q = h('div', { class: 'abs', style: { right: '220px', top: '170px', maxWidth: '1200px', padding: '30px 40px', borderRadius: '32px', background: '#EFEBE2', fontFamily: F.sans, fontSize: '48px', color: C.ink, whiteSpace: 'pre' } }, el, Q);
      S.svg = h('svg', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.spark = h('path', { fill: C.clay }, S.svg);
      S.head = h('div', { class: 'abs', style: { left: '310px', top: '368px', fontFamily: F.sans, fontSize: '42px', fontWeight: 500, color: C.mute, whiteSpace: 'pre' } }, el, 'Thinking');
      S.box = h('div', { class: 'abs', style: { left: '310px', top: '450px', width: '1400px', borderLeft: '5px solid #E2DBCD', paddingLeft: '40px' } }, el);
      S.lines = THOUGHTS.map((s, i) => h('div', { style: { fontFamily: F.sans, fontSize: '40px', lineHeight: '70px', color: '#6B6B6B', whiteSpace: 'pre', height: '70px' } }, S.box));
      S.ans = h('div', { class: 'abs', style: { left: '310px', top: '720px', width: '1500px', fontFamily: F.serif, fontSize: '72px', fontWeight: 500, lineHeight: '1.15', color: C.ink } }, el, ANSWER);
    },
    draw(lt, t, S) {
      // spark pops at centre, then glides to the avatar slot
      const pop = easeOutBack(prog(lt, 0, 0.22), 2.2);
      const mv = GLIDE(prog(lt, 0.22, 0.55));
      let x = lerp(960, AV.x, mv), y = lerp(540, AV.y, mv), R = lerp(70, 34, mv) * pop;
      const thinking = lt > 0.45 && lt < 1.45;
      const rot = lt * (thinking ? 160 : 40);
      // pulse while thinking
      if (thinking) R *= 1 + 0.08 * Math.sin(lt * 18);
      // exit: everything fades, spark flies toward the first timeline card's icon
      const ex = easeInOutCubic(prog(lt, 2.3, 2.5));
      x = lerp(x, THINK_HANDOFF.x || 960, ex); y = lerp(y, THINK_HANDOFF.y || 400, ex);
      S.spark.setAttribute('d', R > 0.5 ? sparkD(x, y, R, 1, rot) : '');
      const qi = GLIDE(prog(lt, 0.25, 0.45));
      S.q.style.opacity = String(qi * (1 - ex)); S.q.style.transform = `translateY(${(1 - qi) * 24}px)`;
      const hi = prog(lt, 0.42, 0.52);
      // shimmer on "Thinking" while it runs
      const sh = ((lt * 1.6) % 1) * 140 - 20;
      S.head.style.opacity = String(hi * (1 - ex));
      S.head.style.background = thinking ? `linear-gradient(90deg, ${C.mute} ${sh - 20}%, ${C.ink} ${sh}%, ${C.mute} ${sh + 20}%)` : 'none';
      S.head.style.webkitBackgroundClip = thinking ? 'text' : '';
      S.head.style.color = thinking ? 'transparent' : C.mute;
      S.head.textContent = lt < 1.45 ? 'Thinking' : 'Thought it through';
      S.lines.forEach((e, i) => {
        const a = 0.5 + i * 0.3;
        e.textContent = typed(THOUGHTS[i], prog(lt, a, a + 0.26));
      });
      S.box.style.opacity = String(prog(lt, 0.48, 0.56) * lerp(1, 0.55, prog(lt, 1.5, 1.7)) * (1 - ex));
      const ai = easeOutBack(prog(lt, 1.5, 1.68), 1.3);
      S.ans.style.opacity = String(ai * (1 - ex)); S.ans.style.transform = `translateY(${(1 - ai) * 22}px)`;
    },
  });
})();
