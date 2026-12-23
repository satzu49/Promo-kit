# Music for the engine's 12-second demo film (film/scenes/s01–s03_demo): pickup → bar 0 quiet words → bar 1 the flash drops → bar 2 the year slams in
# → bars 3–4 slow push on the picture → bar 5 end card. Copy this file and change the bars to score a new film.
from synth import bars, BEAT

s = [dict(chord='G', layers=set())]                                                   # pickup (only the last 0.674 s is heard)
s += [dict(chord='Am', layers={'ep', 'pad_soft', 'tick', 'riser'}, cut=1400, gap=BEAT * 0.25)]   # 0  0.674–2.674  logo → one word per beat
s += [dict(chord='Em', layers={'kick', 'clap', 'hat', 'bass', 'arp', 'pad'})]          # 1  2.674–4.674  flash
s += [dict(chord='F', layers={'kick', 'clap', 'hat', 'ohat', 'bass', 'arp', 'pad', 'lead'})]   # 2  the year slams in
s += bars(['G', 'Am'], ['kick', 'hat', 'bass', 'arp', 'pad', 'lead', 'saw'])           # 3–4 picture
s += [dict(chord='Am', layers={'ep_slow', 'drone', 'pad_soft'}, cut=900)]              # 5  end card
ev = [(0.0, 'hit', 0.35), (2.674, 'impact', 0.8), (4.674, 'hit', 0.6), (6.674, 'impact', 0.9), (10.674, 'impact', 0.7)]
SONG = dict(bars=s, events=ev, length=12.0, pickup=True)
