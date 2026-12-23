// S01 0.0–2.5 s — hook: type `claude` fast, Enter on beat 1.0; the spark jumps a size on every beat (1.0 / 1.5 / 2.0),
// then explodes to cover the frame in clay for the last frames before the drop at 2.5.
(() => {
  const T0 = 0, T1 = 2.5;
  const KEYS = [0.22, 0.30, 0.38, 0.46, 0.54, 0.62];   // music CUES intro_keys
  const ENTER = 1.0;
  const CX = 960, CY = 560;
  const STEPS = [[1.0, 62], [1.5, 190], [2.0, 520]];   // beat → spark radius
  scene({
    id: 's01', t0: T0, t1: T1, z: 1,
    build(el, S) {
      css(el, { background: C.slate });
      S.glow = h('div', { class: 'abs', style: { left: '0', top: '0', width: '1920px', height: '1080px', opacity: '0' } }, el);
      S.line = h('div', { class: 'abs', style: { left: '0', top: '0', width: '100%', textAlign: 'center', fontFamily: F.mono, fontSize: '118px', color: C.ivory, whiteSpace: 'pre', lineHeight: '1' } }, el);
      S.svg = h('svg', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.disc = h('circle', { cx: CX, cy: CY, r: 0, fill: C.clay }, S.svg);
      S.spark = h('path', { fill: C.clay }, S.svg);
    },
    draw(lt, t, S) {
      const n = KEYS.filter((k) => lt >= k).length;
      const caret = lt < ENTER ? (n < 6 || caretOn(lt, 2.4)) : false;
      S.line.innerHTML = `<span style="color:${C.mute}">~ $ </span>claude`.slice(0, 0) + `<span style="color:${C.mute}">~ $ </span>${'claude'.slice(0, n)}<span style="color:${C.clay};opacity:${caret ? 1 : 0}">▍</span>`;
      const up = easeOutCubic(prog(lt, ENTER, ENTER + 0.3));
      S.line.style.transform = `translateY(${lerp(480, 250, up)}px) scale(${lerp(1, 0.7, up)})`;
      S.line.style.opacity = String(lerp(1, 0.5, up) * (1 - prog(lt, 1.9, 2.1)));
      // spark: pops a size up on every beat
      let R = 0, rot = 0;
      if (lt >= ENTER) {
        let r0 = 0;
        for (const [bt, rr] of STEPS) if (lt >= bt) { const u = easeOutBack(prog(lt, bt, bt + 0.16), 2.0); r0 = lerp(r0, rr, u); }
        R = r0 * (1 + 0.025 * Math.sin(lt * 20));
        const f = easeInExpo(prog(lt, 2.2, 2.43));
        R += f * 4200;
        rot = -40 + 30 * Math.floor((lt - ENTER) / 0.5) + 25 * easeOutCubic(((lt - ENTER) / 0.5) % 1) + 80 * f;
      }
      const grow = [];
      for (let k = 0; k < 12; k++) { const d = ((k * 7) % 12) * 0.012; grow.push(easeOutBack(prog(lt, ENTER + d, ENTER + d + 0.18), 2.0)); }
      S.spark.setAttribute('d', R > 0 ? sparkD(CX, CY, R, grow, rot) : '');
      // full clay cover for the final frames before the cut
      S.disc.setAttribute('r', (easeInExpo(prog(lt, 2.26, 2.42)) * 1300).toFixed(1));
      const g = lt >= ENTER ? clamp((lt - ENTER) * 4) : 0;
      S.glow.style.opacity = String(g);
      const gr = 160 + 300 * prog(lt, 1.0, 2.0) + 900 * easeInExpo(prog(lt, 2.0, 2.45));
      S.glow.style.background = `radial-gradient(circle at ${CX}px ${CY}px, rgba(217,119,87,0.40) 0px, rgba(217,119,87,0.12) ${gr * 0.6}px, rgba(20,20,19,0) ${gr * 1.5}px)`;
    },
  });
})();
