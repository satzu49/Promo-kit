# A 38.8 s track "like the GPT brand film's music" (not the original — synthesized from its structure):
# 0–2.674 quiet opening (dipping again at 2.0–2.5) → drums enter at 2.674, full from then on → 16.674–18.674 two quiet seconds → full again at 18.674 → winds down from 34.674.
# The beat grid matches the original exactly (beats 0.174 + 0.5k, downbeats 2.674 + 2n), so a film cut to the reference beat grid can use this track as is.
from synth import bars, BEAT

D = ['kick', 'clap', 'hat', 'bass', 'arp', 'pad']
s = [dict(chord='G', layers={'tick'})]                                                 # pickup
s += [dict(chord='Am', layers={'ep', 'pad_soft', 'tick', 'riser'}, cut=1400, gap=BEAT * 0.5)]   # 0.674–2.674
s += bars(['Am', 'Em', 'F', 'G', 'Am', 'Em', 'F'], D + ['ohat'])                      # 2.674–16.674
s += [dict(chord='G', layers={'ep_slow', 'sub', 'pad_soft', 'shimmer'}, cut=900)]      # 16.674–18.674 two quiet seconds
s += bars(['Am', 'Em', 'F', 'G', 'Am', 'Em', 'F', 'G'], D + ['ohat', 'lead', 'saw'])  # 18.674–34.674
s += [dict(chord='Am', layers={'ep_slow', 'pad_soft', 'drone'}, cut=1000)]             # 34.674–36.674 resolve
s += [dict(chord='Am', layers={'pad_soft'}, cut=700, vol=-4)]                         # 36.674–38.8
ev = [(0.0, 'hit', 0.35), (2.674, 'impact', 0.85), (18.674, 'impact', 0.85), (34.674, 'impact', 0.6)]
SONG = dict(bars=s, events=ev, length=38.8, pickup=True)
