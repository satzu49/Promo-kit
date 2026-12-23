# Score of the SpaceX promo v2 (70.3 s) — a complete example of a track "with a story arc": quiet opening → drop 1 → three failures → drums drop out → full stop for the near-bankruptcy
# → build-up → drop 2 → wide Starlink section → dark, heavy explosion section + 1 s of silence → suspense → drop 3 (loudest) → resolve.
# Film bar n starts at 0.674 + 2n s; s[n + 1] is bar n (s[0] is the pickup bar).
from synth import bars, BEAT

def film():
    """v2 score for the SpaceX film, 70.3 s. Bar n starts at film time 0.674 + 2n (same phase as v1); the pickup bar is rendered and trimmed."""
    D1 = ['kick', 'clap', 'hat', 'bass', 'arp', 'pad']
    s = [dict(chord='G', layers=set())]                                                      # pickup (only its last 0.674 s is heard)
    s += bars(['Am', 'F'], ['ep', 'pad_soft', 'tick', 'shimmer'], cut=1400)                  # 0-1  s01 young Musk
    s += [dict(chord='G', layers={'ep', 'pad', 'sub', 'kick_half', 'riser', 'roll'}, cut=2600, gap=BEAT * 0.25)]   # 2  s01 cuts speed up
    s += bars(['Am', 'Em'], D1)                                                              # 3-4  DROP 1: headlines, logo
    s += bars(['F', 'G'], ['kick', 'hat', 'bass', 'pad', 'ep'])                              # 5-6  Falcon 1, "we can afford three launches"
    s += bars(['Am', 'Em'], D1)                                                              # 7-8  flights 1, 2
    s += bars(['F', 'G', 'Am'], D1 + ['ohat'])                                               # 9-11 flight 3, biggest FAILED on bar 11
    s += [dict(chord='Am', layers={'kick_half', 'sub', 'pad'}, cut=1200)]                    # 12 chances crossed out
    s += [dict(chord='F', layers={'sub', 'pad_soft'}, cut=800)]                              # 13 "the last money that we had"
    s += bars(['Am', 'F'], ['ep_slow', 'drone', 'pad_soft', 'shimmer'], cut=700)             # 14-15 the quiet: "That would have been it"
    s += [dict(chord='G', layers={'roll', 'riser', 'revcym', 'pad', 'sub'}, cut=4000, gap=BEAT * 0.5)]   # 16 build: "But fate liked us that day."
    s += bars(['Am', 'Em', 'F', 'G'], D1 + ['ohat', 'lead'])                                 # 17-20 DROP 2: Flight 4 orbit, comeback
    s += [dict(chord='Am', layers={'kick', 'hat', 'bass', 'arp', 'pad', 'shimmer'}, cut=4200)]   # 21-23 Starlink, wide and airy
    s += [dict(chord='Em', layers={'kick', 'clap', 'hat', 'bass', 'arp', 'pad', 'shimmer'}, cut=4200)]
    s += [dict(chord='F', layers={'kick', 'clap', 'hat', 'ohat', 'bass', 'arp', 'pad'}, cut=4200)]
    s += [dict(chord='Am', layers={'kick', 'clap', 'hat', 'bass', 'pad'}, cut=1500)]         # 24 Starship prototypes explode (dark)
    s += [dict(chord='F', layers={'kick', 'clap', 'hat', 'bass', 'pad'}, cut=1500, gap=BEAT * 2)]   # 25 ... silence on Musk in the wreckage
    s += [dict(chord='Am', layers={'sub', 'pad_soft', 'tick', 'ep_slow'}, cut=1000)]         # 26 2008.09.28 -> 2026.09.28
    s += [dict(chord='G', layers={'riser', 'roll', 'revcym', 'pad', 'sub'}, cut=4000, gap=BEAT * 0.25)]   # 27 push + dive through the 0
    s += bars(['Am', 'Em', 'F', 'G', 'Am'], D1 + ['ohat', 'lead', 'saw'])                    # 28-32 DROP 3: catches, MAKING LIFE MULTIPLANETARY
    s += [dict(chord='Am', layers={'ep_slow', 'drone', 'pad_soft'}, cut=900)]                # 33 end card
    VOL = {**{n: -3.0 for n in (3, 4)}, 5: -4.0, 6: -4.0, 7: -3.0, 8: -3.0, 9: -2.5, 10: -2.0, 11: -2.0,
           **{n: -1.5 for n in (17, 18, 19, 20)}, **{n: -2.0 for n in (21, 22, 23)}, 24: -1.0, 25: -1.0}
    for n, v in VOL.items(): s[n + 1]['vol'] = v                                             # +1: the pickup bar is s[0]
    B = lambda n: 0.674 + 2 * n
    ev = [(0.0, 'hit', 0.35),                                                                  # frame-0 logo
          (B(3), 'impact', 0.8),
          (16.174, 'hit', 0.5), (19.174, 'hit', 0.6), (B(11), 'impact', 0.85),                # FAILED x3
          (B(12), 'hit', 0.4), (B(12.5), 'hit', 0.45), (B(13), 'hit', 0.5),                    # chances crossed out
          (B(17), 'impact', 0.9),
          (46.674, 'hit', 0.5),                                                                # 160+
          (49.674, 'hit', 0.6), (50.174, 'hit', 0.6), (50.674, 'hit', 0.65), (51.174, 'hit', 0.7),   # SN8, SN9, SN10, Flight 1
          (B(26), 'impact', 0.85),                                                             # 2008.09.28 slams
          (B(28), 'impact', 1.0),                                                              # out of the 0 -> the catch
          (B(33), 'impact', 0.7)]
    return s, ev




_s, _ev = film()
SONG = dict(bars=_s, events=_ev, length=70.3, pickup=True)
