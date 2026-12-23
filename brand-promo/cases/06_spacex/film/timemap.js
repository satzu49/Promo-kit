// v2 timing (11/25): the film is re-cut to our own 70.3 s score (music/synth.py, song 'film').
// Bars start at 0.674 + 2n (120 BPM, same phase as v1). Each entry maps film time -> the scene's own local time.
// A slope of 1/2 (2x slower) turns every 16th-note cut into an 8th-note cut, so the scene code itself is untouched.
// Scenes edited by hand instead of mapped: s01 (0–6.674), s_starlink (42.674–48.674), s15 (66.674–end).
(() => {
  const B = (n) => 0.674 + 2 * n;                         // start of bar n
  const MAP = {
    s02: [[B(3), 0], [B(4), 2]],                          // headline flash, as v1
    s03: [[B(4), 0], [B(5), 2]],                          // logo build, as v1
    s04: [[B(5), 0], [B(7), 2]],                          // Falcon 1 + "OK, we can afford three launches." at half speed
    s05: [[B(7), 0], [B(8.5), 2], [B(10), 4], [B(12), 6]],   // three failures: 3 s, 3 s, 4 s (1.5x, 1.5x, 2x)
    s06: [[B(12), 0], [B(14), 2]],                        // three chances crossed out, "the last money that we had"
    s07: [[B(14), 0], [B(16), 2]],                        // the quiet: "That would have been it for SpaceX." one word per beat
    s08: [[B(16), 0], [B(17), 0.5], [B(18), 1.5], [B(19), 2.0]],   // build bar: "But fate liked us that day." -> drop on Flight 4 liftoff
    s09: [[B(19), 0], [B(21), 2]],                        // comeback milestones, one per second
    s11: [[B(24), 0], [B(26), 2]],                        // Starship prototypes blowing up
    s12: [[B(26), 0], [B(28), 2]],                        // 2008.09.28 -> 2026.09.28, dive through the 0
    s13: [[B(28), 0], [B(30), 2]],                        // the catches
    s14: [[B(30), 0], [B(33), 4]],                        // MAKING / LIFE / MULTIPLANETARY at 1.5x
  };
  for (const s of SCENES) {
    const m = MAP[s.id]; if (!m) continue;
    s.o0 = s.t0; s.map = m; s.t0 = m[0][0]; s.t1 = m[m.length - 1][0];
  }
})();
