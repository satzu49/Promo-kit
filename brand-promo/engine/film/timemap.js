// Optional time map: stretch / shift whole scenes without touching their code (see methods/03 techniques · time map, and the end of methods/02).
// Each entry maps film time -> the scene's own local time, piecewise linear: [[filmT, localT], ...].
// A slope of 1/2 (2x slower) turns 16th-note cuts into 8th-note cuts, so they stay on the beat. 1.5x is only safe for events on 8ths or slower.
// Example (from the SpaceX v2 film): s04: [[bar(5), 0], [bar(7), 2]]  -> a 2-second scene now plays over 2 bars (4 s).
(() => {
  const MAP = {
  };
  for (const s of SCENES) {
    const m = MAP[s.id]; if (!m) continue;
    s.o0 = s.t0; s.map = m; s.t0 = m[0][0]; s.t1 = m[m.length - 1][0];
  }
})();
