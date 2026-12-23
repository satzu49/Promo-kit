// Starlink globe — every dot is a real Starlink satellite (CelesTrak supplemental GP = SpaceX-provided ephemerides,
// 10,590 objects, epoch 2026-11-24). Orbits are propagated on the GPU from the real elements (two-body + J2 node/latitude drift)
// starting at 2026-11-24 20:00 UTC (inside the TLE epoch spread, night over Europe/Asia), time-warped so the shell visibly streams. Satellites light up by LAUNCH YEAR (2019 → 2026).
// Earth: NASA Blue Marble (day) + Black Marble (night), sun placed for 2026-11-24 20:00 UTC (decl ≈ −20.6°, subsolar lon ≈ −123.3°).
(() => {
  const T0 = 42.674, T1 = 48.674;   // v2: 3 bars
  const YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
  const YT = YEARS.map((_, i) => 0.5 * i);                // light-up time of each launch year (local s, dotted-8th grid)
  const WARP = 420;                                        // simulated seconds per film second
  const SUN = (() => { const d = -20.6 * Math.PI / 180, l = -123.3 * Math.PI / 180; /* 2026-11-24 20:00 UTC */ return [Math.cos(d) * Math.cos(l), Math.cos(d) * Math.sin(l), Math.sin(d)]; })(); // ECEF
  const DISH = [['img/starlink/dish_bright_day.jpg', '50% 40%'], ['img/starlink/dish_cruise_ship.jpg', '50% 40%'], ['img/starlink/dish_truck.jpg', '45% 60%'], ['img/starlink/train_tuebingen.jpg', '50% 30%']];
  const COUNT = {}; { let c = 0; for (const y of YEARS) { c += STARLINK.sats.filter((s) => s[6] === y).length; COUNT[y] = c; } }

  const VS_EARTH = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v=p; gl_Position=vec4(p,0.,1.); }`;
  const FS_EARTH = `#version 300 es
  precision highp float; in vec2 v; out vec4 o;
  uniform vec3 cam, R, U, Fw; uniform float tanH, asp, theta, hasTex; uniform vec3 sunE;
  uniform sampler2D dayT, nightT;
  vec3 toECI(vec3 w){ return vec3(w.x, -w.z, w.y); }
  void main(){
    vec3 rd = normalize(Fw + v.x*tanH*asp*R + v.y*tanH*U);
    float b = dot(cam, rd), c = dot(cam,cam) - 1.0, disc = b*b - c;
    vec3 col = vec3(0.0);
    // sun direction in world: ECEF -> ECI (rotate +theta about Z) -> world
    float ct = cos(theta), st = sin(theta);
    vec3 sEci = vec3(ct*sunE.x - st*sunE.y, st*sunE.x + ct*sunE.y, sunE.z);
    vec3 sunW = vec3(sEci.x, sEci.z, -sEci.y);
    if (disc > 0.0) {
      float t = -b - sqrt(disc);
      vec3 n = normalize(cam + t*rd);
      vec3 e = toECI(n);
      // ECI -> ECEF: rotate by -theta
      vec3 f = vec3(ct*e.x + st*e.y, -st*e.x + ct*e.y, e.z);
      float lon = atan(f.y, f.x), lat = asin(clamp(f.z,-1.,1.));
      vec2 uv = vec2((lon + 3.14159265)/6.2831853, (1.5707963 - lat)/3.14159265);
      vec3 day = hasTex > 0.5 ? texture(dayT, uv).rgb : vec3(0.05,0.08,0.12);
      vec3 night = hasTex > 0.5 ? texture(nightT, uv).rgb : vec3(0.0);
      float ndl = dot(n, sunW);
      float dm = smoothstep(-0.10, 0.18, ndl);
      vec3 nightC = pow(night, vec3(1.6))*1.7 + vec3(0.003,0.006,0.014);
      vec3 dayC = day*(0.18 + 0.95*max(ndl,0.0));
      col = mix(nightC, dayC, dm);
      float fres = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
      col += vec3(0.28,0.55,1.0) * fres * 0.55 * (0.10 + 0.9*smoothstep(-0.35, 0.45, ndl));
    } else {
      float dmin = length(cam - b*rd) - 1.0;   // ray's closest approach above the surface
      if (b < 0.0) {
        vec3 q = normalize(cam - b*rd);
        float g = 0.6*exp(-max(dmin,0.0)*42.0) * (0.15 + 0.85*smoothstep(-0.4, 0.5, dot(q, sunW)));
        col = vec3(0.28,0.55,1.0)*g*0.9;
      }
    }
    o = vec4(col, 1.0);
  }`;
  const VS_SAT = `#version 300 es
  in float inc, raan0, u0, udot, rdot, ar, yr;
  uniform float simT, lt, tanH, asp, pxScale, alphaK; uniform vec3 cam, R, U, Fw; uniform float yt[8];
  out float a; out float fl;
  void main(){
    int yi = int(yr - 2019.0 + 0.5);
    float t0 = yt[yi];
    float on = step(t0, lt);
    float age = lt - t0;
    float D = 0.01745329;
    float Om = (raan0 + rdot*simT)*D, u = (u0 + udot*simT)*D, i = inc*D;
    vec3 e = vec3(cos(Om)*cos(u) - sin(Om)*sin(u)*cos(i), sin(Om)*cos(u) + cos(Om)*sin(u)*cos(i), sin(u)*sin(i)) * ar;
    vec3 p = vec3(e.x, e.z, -e.y);
    vec3 d = p - cam; float L = length(d); vec3 rd = d / L;
    float b = dot(cam, rd), c = dot(cam,cam) - 1.0, disc = b*b - c;
    float occ = 1.0;
    if (disc > 0.0) { float th = -b - sqrt(disc); if (th > 0.0 && th < L) occ = 0.0; }
    float z = dot(d, Fw);
    gl_Position = vec4(dot(d,R)/(z*tanH*asp), dot(d,U)/(z*tanH), 0.0, 1.0);
    fl = on * exp(-max(age,0.0)*9.0);
    a = on * occ * alphaK;
    gl_PointSize = clamp(pxScale / z, 2.4, 8.0) * (1.0 + 0.7*fl);
  }`;
  const FS_SAT = `#version 300 es
  precision highp float; in float a; in float fl; out vec4 o;
  void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q); float k = smoothstep(0.5, 0.0, r);
    vec3 c = mix(vec3(0.80,0.90,1.0), vec3(1.0), fl);
    o = vec4(c * k * a * (1.35 + 0.8*fl), 1.0); }`;

  function prog_(gl, vs, fs) {
    const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p;
  }
  const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

  scene({
    id: 's_starlink', t0: T0, t1: T1, z: 20,
    build(el, S) {
      css(el, { background: '#000' });
      S.cv = h('canvas', { width: '1920', height: '1080', class: 'abs', style: { left: '0', top: '0' } }, el);
      S.dayImg = h('img', { src: 'img/earth/8k_earth_daymap.jpg', style: { display: 'none' } }, el);
      S.nightImg = h('img', { src: 'img/earth/8k_earth_nightmap.jpg', style: { display: 'none' } }, el);
      const gl = S.cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: true });
      S.gl = gl;
      S.pe = prog_(gl, VS_EARTH, FS_EARTH); S.ps = prog_(gl, VS_SAT, FS_SAT);
      S.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, S.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const N = STARLINK.sats.length, buf = new Float32Array(N * 7);
      STARLINK.sats.forEach((s, i) => buf.set(s, i * 7));
      S.N = N; S.sb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, S.sb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
      S.vao = gl.createVertexArray(); gl.bindVertexArray(S.vao);
      ['inc', 'raan0', 'u0', 'udot', 'rdot', 'ar', 'yr'].forEach((nm, k) => { const loc = gl.getAttribLocation(S.ps, nm); if (loc < 0) return; gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 1, gl.FLOAT, false, 28, k * 4); });
      gl.bindVertexArray(null);
      S.tex = null;
      // overlay text
      S.cap = h('div', { class: 'abs', style: { left: '120px', top: '96px', fontFamily: F.sans, fontWeight: 600, fontSize: '46px', color: '#fff', letterSpacing: '0.01em' } }, el, 'Every dot is a real Starlink satellite');
      S.year = h('div', { class: 'abs', style: { left: '112px', bottom: '150px', fontFamily: F.cond, fontWeight: 700, fontSize: '220px', lineHeight: '1', color: '#fff' } }, el, '');
      S.cnt = h('div', { class: 'abs', style: { left: '124px', bottom: '100px', fontFamily: F.sans, fontWeight: 500, fontSize: '34px', letterSpacing: '0.08em', color: 'rgba(255,255,255,0.8)' } }, el, 'LIT BY LAUNCH YEAR');
      S.dish = DISH.map(([src, pos]) => h('img', { class: 'abs', src, style: { left: '0', top: '0', width: '1920px', height: '1080px', objectFit: 'cover', objectPosition: pos, display: 'none' } }, el));
      S.shade = h('div', { class: 'abs', style: { inset: '0', background: 'linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.25) 55%, rgba(0,0,0,0) 100%)', display: 'none' } }, el);
      S.big = h('div', { class: 'abs', style: { left: '112px', top: '300px', color: '#fff', opacity: '0' } }, el);
      h('div', { style: { fontFamily: F.cond, fontWeight: 700, fontSize: '300px', lineHeight: '1' } }, S.big, '160+');
      h('div', { style: { fontFamily: F.sans, fontWeight: 600, fontSize: '60px', marginTop: '14px', lineHeight: '1.15', whiteSpace: 'pre' } }, S.big, 'countries, territories,\nand other markets');
      h('div', { style: { fontFamily: F.sans, fontWeight: 400, fontSize: '24px', marginTop: '22px', color: 'rgba(255,255,255,0.7)' } }, S.big, 'starlink.com · Nov 2026');
      S.src = h('div', { class: 'abs', style: { right: '60px', bottom: '40px', fontFamily: F.sans, fontSize: '22px', color: 'rgba(255,255,255,0.6)' } }, el, 'Orbital data: CelesTrak (SpaceX ephemerides), 2026-11-24 · motion sped up');
    },
    draw(lt, t, S) {
      const gl = S.gl;
      if (!S.tex && S.dayImg.complete && S.dayImg.naturalWidth && S.nightImg.complete && S.nightImg.naturalWidth) {
        S.tex = [S.dayImg, S.nightImg].map((im) => { const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); return tx; });
      }
      // camera: starts close over the night side near the terminator, pulls back to show the whole shell
      const pull = easeInOutCubic(prog(lt, 0.0, 4.0));
      const dist = lerp(1.5, 2.65, pull);
      const simT0 = lt * WARP, th0 = STARLINK.gmst0 + 360.98564736629 / 86400 * simT0;
      const lonC = lerp(38, 62, lt / 6), latC = lerp(34, 24, pull);           // look down on the night side (Europe → Asia)
      const az = (lonC + th0 + 90) * Math.PI / 180, el_ = latC * Math.PI / 180;
      const cam = [dist * Math.cos(el_) * Math.sin(az), dist * Math.sin(el_), dist * Math.cos(el_) * Math.cos(az)];
      const up0 = [0, 1, 0], tgt = [0, lerp(0.5, 0.0, pull), 0];
      const Fw = norm(tgt.map((x, i) => x - cam[i])), R = norm(cross(Fw, up0)), U = cross(R, Fw);
      const tanH = Math.tan(22 * Math.PI / 180), asp = 1920 / 1080;
      const simT = simT0;
      const theta = (STARLINK.gmst0 + 360.98564736629 / 86400 * simT) * Math.PI / 180;
      gl.viewport(0, 0, 1920, 1080);
      gl.disable(gl.BLEND);
      gl.useProgram(S.pe);
      gl.bindBuffer(gl.ARRAY_BUFFER, S.quad); const lp = gl.getAttribLocation(S.pe, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      const ue = (n) => gl.getUniformLocation(S.pe, n);
      gl.uniform3fv(ue('cam'), cam); gl.uniform3fv(ue('R'), R); gl.uniform3fv(ue('U'), U); gl.uniform3fv(ue('Fw'), Fw);
      gl.uniform1f(ue('tanH'), tanH); gl.uniform1f(ue('asp'), asp); gl.uniform1f(ue('theta'), theta); gl.uniform1f(ue('hasTex'), S.tex ? 1 : 0); gl.uniform3fv(ue('sunE'), SUN);
      if (S.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex[0]); gl.uniform1i(ue('dayT'), 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, S.tex[1]); gl.uniform1i(ue('nightT'), 1); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disableVertexAttribArray(lp);
      // satellites: additive points + 5 ghost passes for short motion trails
      gl.useProgram(S.ps); gl.bindVertexArray(S.vao);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      const us = (n) => gl.getUniformLocation(S.ps, n);
      gl.uniform3fv(us('cam'), cam); gl.uniform3fv(us('R'), R); gl.uniform3fv(us('U'), U); gl.uniform3fv(us('Fw'), Fw);
      gl.uniform1f(us('tanH'), tanH); gl.uniform1f(us('asp'), asp); gl.uniform1f(us('lt'), lt); gl.uniform1fv(us('yt[0]'), YT);
      gl.uniform1f(us('pxScale'), 7.5);
      for (let k = 22; k >= 0; k--) {
        gl.uniform1f(us('simT'), simT - k * 3.2);
        gl.uniform1f(us('alphaK'), k === 0 ? 1.0 : 0.16 * (1 - k / 23));
        gl.drawArrays(gl.POINTS, 0, S.N);
      }
      gl.bindVertexArray(null); gl.disable(gl.BLEND);
      // overlay
      let yi = -1; YT.forEach((a, i) => { if (lt >= a) yi = i; });
      const y = YEARS[Math.max(0, yi)];
      S.year.textContent = String(y);
      const late = lt >= 4.0;
      [S.year, S.cnt, S.cap, S.src].forEach((e) => { e.style.display = late ? 'none' : ''; });
      const capA = GLIDE(prog(lt, 0.0, 0.3)); S.cap.style.opacity = String(capA);
      // v2: 160+ slams over the full shell at 4.0; dishes around the world one per 8th from 5.0
      const bi = easeOutExpo(prog(lt, 4.0, 4.12));
      S.big.style.opacity = late ? '1' : '0'; S.big.style.transform = `scale(${lerp(1.12, 1, bi)})`; S.big.style.transformOrigin = '0 50%';
      const di = lt >= 5.0 ? Math.min(DISH.length - 1, Math.floor((lt - 5.0) / 0.25)) : -1;
      S.dish.forEach((im, i) => { im.style.display = i === di ? '' : 'none'; if (i === di) im.style.transform = `scale(${1.04 + 0.1 * ((lt - 5.0) % 0.25) / 0.25})`; });
      S.shade.style.display = di >= 0 ? '' : 'none';
    },
  });
})();
