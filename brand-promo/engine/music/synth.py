"""Promo-film music synthesizer — pure code (numpy/scipy): no samples, no AI composition model.

A track = an "arrangement file" (music/song_*.py) written bar by bar: the chord + which instrument layers play in that bar + volume,
plus a few "slams" (impact/hit) aligned with the picture.
    python music/synth.py music/song_demo.py audio/music.wav
Fixed at 120 BPM, 4/4; defaults to an A-minor Am–Em–F–G loop (the same kind of progression as the GPT brand film's music); set transpose=<semitones> in SONG to change key.
Instrument layers (names go in bar['layers']):
  drums   kick (four on the floor)  kick_half (half-time feel)  clap (beats 2 and 4)  hat (16th hats)  ohat (off-beat open hat)  tick (light pulse)  roll (snare roll, for build-up bars)
  bass    bass (driving 8ths)  sub (long sub note)  drone (low sustained A, for quiet sections)
  harmony pad (supersaw chord, cut = filter frequency)  pad_soft (slow-attack soft bed)  saw (big chords for drops)  ep (electric piano, three strikes)  ep_slow (quiet sections: one chord per bar)
  melody  arp (16th arpeggio)  lead (8th-note melody, for drops)  shimmer (high sparkle, quiet sections)
  effects riser (rise)  revcym (reverse cymbal into the next bar)  impact (big hit)
Bar parameters: chord, layers, cut (filter Hz), gap (seconds of silence at the end of the bar, to hold the breath before a drop), vol (whole-bar volume in dB, so each drop is louder than the last)
"""
import sys, os, json
sys.dont_write_bytecode = True          # don't leave __pycache__ in the kit / project
import numpy as np, scipy.signal as ss, scipy.io.wavfile as wf
from scipy.ndimage import maximum_filter1d, minimum_filter1d

SR = 48000
BPM = 120
BEAT = 60 / BPM; BAR = 4 * BEAT; S16 = BEAT / 4
rng = np.random.default_rng(7)


def N(sec): return int(round(sec * SR))
def mf(m): return 440.0 * 2 ** ((m - 69) / 12)


# ---------------------------------------------------------------- oscillators
def saw(f, n, ph=0.0):
    dt = f / SR; t = (ph + np.arange(n) * dt) % 1.0
    y = 2 * t - 1
    m = t < dt; x = t[m] / dt; y[m] -= x + x - x * x - 1
    m = t > 1 - dt; x = (t[m] - 1) / dt; y[m] -= x * x + x + x + 1
    return y


def env_adsr(n, a, d, s, r, hold):
    """attack/decay/sustain level/release (s), hold = gate length (s)"""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = t > hold
    e[rel] *= np.exp(-(t[rel] - hold) / max(r, 1e-4))
    return e


def lowpass(x, fc, order=2):
    sos = ss.butter(order, min(fc, SR * 0.45), 'low', fs=SR, output='sos'); return ss.sosfilt(sos, x)


def highpass(x, fc, order=2):
    sos = ss.butter(order, fc, 'high', fs=SR, output='sos'); return ss.sosfilt(sos, x)


def bandpass(x, lo, hi, order=2):
    sos = ss.butter(order, [lo, hi], 'band', fs=SR, output='sos'); return ss.sosfilt(sos, x)


# ---------------------------------------------------------------- instruments (return stereo (2,n))
def supersaw(midi_notes, dur, cutoff=2500, a=0.25, r=0.6, gain=0.12, voices=7, spread=18):
    n = N(dur + r * 3); L = np.zeros(n); R = np.zeros(n)
    det = np.linspace(-spread, spread, voices)
    for m in midi_notes:
        for i, c in enumerate(det):
            y = saw(mf(m) * 2 ** (c / 1200), n, rng.random())
            pl = 0.5 + 0.45 * (c / spread)          # detuned voices spread across the stereo field
            L += y * (1 - pl); R += y * pl
    e = env_adsr(n, a, 0.8, 0.85, r, dur)
    L = lowpass(L, cutoff) * e; R = lowpass(R, cutoff) * e
    k = gain / (len(midi_notes) * voices ** 0.5)
    return np.stack([L, R]) * k


def epiano(m, dur, vel=1.0, gain=0.22, bright=1.0):
    """two-operator FM e-piano (Rhodes-like): mod index decays, plus a short 'tine' partial"""
    n = N(dur + 1.8); t = np.arange(n) / SR; f = mf(m)
    I = bright * (1.6 * np.exp(-t * 3.5) + 0.25) * vel
    y = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * t))
    y += 0.06 * vel * np.sin(2 * np.pi * 14 * f * t) * np.exp(-t * 40)
    e = (1 - np.exp(-t * 400)) * np.exp(-t * (0.9 + f / 900))
    rel = t > dur; e[rel] *= np.exp(-(t[rel] - dur) / 0.35)
    y *= e * gain * vel
    return np.stack([y * 0.55, y * 0.45])


def pluck(m, dur=0.4, gain=0.12, decay=4.0, harm=24):
    """additive pluck: upper harmonics die faster -> bright attack, round tail"""
    n = N(dur + 0.4); t = np.arange(n) / SR; f = mf(m); y = np.zeros(n)
    for k in range(1, harm + 1):
        if k * f > 15000: break
        y += (1 / k) * np.sin(2 * np.pi * k * f * t + rng.random() * 6.28) * np.exp(-t * (decay + 1.8 * k))
    y *= (1 - np.exp(-t * 600)) * gain
    return np.stack([y, y])


def bass(m, dur, gain=0.30, cutoff=700):
    n = N(dur + 0.08); t = np.arange(n) / SR; f = mf(m)
    sub = np.sin(2 * np.pi * f * t)
    mid = lowpass(saw(f * 2, n), cutoff) * 0.45; sub *= 0.8
    e = env_adsr(n, 0.004, 0.25, 0.75, 0.04, dur)
    y = (sub + mid) * e * gain
    return np.stack([y, y])


def kick(gain=0.9):
    n = N(0.45); t = np.arange(n) / SR
    f = 44 + 120 * np.exp(-t * 32)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    click = highpass(rng.standard_normal(n), 2500) * np.exp(-t * 900) * 0.4
    y = np.tanh(1.6 * (y + click)) * gain
    return np.stack([y, y])


def clap(gain=0.45):
    n = N(0.5); t = np.arange(n) / SR; nz = bandpass(rng.standard_normal(n), 900, 6000)
    e = np.zeros(n)
    for o in (0.0, 0.009, 0.019):
        tt = t - o; e += np.where(tt >= 0, np.exp(-np.maximum(tt, 0) * 140), 0)
    e += np.exp(-t * 16) * 0.55
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 30) * 0.5
    y = (nz * e + tone) * gain
    return np.stack([y, y])


def hat(open_=False, gain=0.10):
    n = N(0.4 if open_ else 0.08); t = np.arange(n) / SR
    y = highpass(rng.standard_normal(n), 7500) * np.exp(-t * (11 if open_ else 70)) * gain
    p = 0.6
    return np.stack([y * (1 - p) * 2 * 0.5, y * p * 2 * 0.5])


def tick(gain=0.05):
    n = N(0.05); t = np.arange(n) / SR
    y = bandpass(rng.standard_normal(n), 3000, 9000) * np.exp(-t * 160) * gain
    return np.stack([y, y])


def riser(dur, gain=0.16):
    n = N(dur); t = np.arange(n) / SR; u = t / dur
    nz = rng.standard_normal(n)
    # rising band: filter the noise in short chunks with a climbing centre frequency
    out = np.zeros(n); ch = N(0.05)
    for i in range(0, n, ch):
        fc = 400 * (30 ** u[min(i, n - 1)])
        out[i:i + ch] = bandpass(nz[i:i + ch + 0], fc * 0.6, min(fc * 1.6, 20000))
    tone = np.sin(2 * np.pi * np.cumsum(180 * (8 ** u)) / SR) * 0.25
    y = (out + tone) * (u ** 2.2) * gain
    return np.stack([y * 0.9, y * 1.1])


def impact(gain=0.9):
    n = N(2.6); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(32 + 40 * np.exp(-t * 5)) / SR) * np.exp(-t * 1.8)
    nz = lowpass(rng.standard_normal(n), 1800) * np.exp(-t * 4) * 0.5
    y = np.tanh(1.3 * (boom + nz)) * gain
    return np.stack([y, y])


def hit(gain=0.55):
    n = N(1.2); t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(40 + 70 * np.exp(-t * 14)) / SR) * np.exp(-t * 4.5)
    nz = bandpass(rng.standard_normal(n), 300, 5000) * np.exp(-t * 14) * 0.45
    y = np.tanh(1.4 * (boom + nz)) * gain
    return np.stack([y, y])


def reverse_cymbal(dur, gain=0.14):
    n = N(dur); t = np.arange(n) / SR
    y = highpass(rng.standard_normal(n), 5000) * np.exp(-t * (4.0 / dur)) * gain
    y = y[::-1]
    return np.stack([y * 0.8, y[::-1][::-1] * 1.0])


# ---------------------------------------------------------------- mix bus
class Mix:
    def __init__(self, dur):
        self.n = N(dur + 4)
        self.bus = {}
        self.kicks = []

    def add(self, bus, t, sig, gain=1.0):
        b = self.bus.setdefault(bus, np.zeros((2, self.n)))
        i = N(t); j = min(self.n, i + sig.shape[1])
        if j > i:
            seg = sig[:, :j - i].copy(); f = min(N(0.005), seg.shape[1]); seg[:, -f:] *= np.linspace(1, 0, f)   # no clicks at note ends
            b[:, i:j] += seg * gain

    def sidechain(self, depth=0.55, rel=0.16):
        g = np.ones(self.n); t = np.arange(self.n) / SR
        for tk in self.kicks:
            i = N(tk); j = min(self.n, i + N(rel * 5))
            tt = t[i:j] - tk
            g[i:j] = np.minimum(g[i:j], 1 - depth * np.exp(-tt / rel) * np.minimum(1, tt / 0.004 + 0.2))
        return g


def make_ir(rt, seed):
    r = np.random.default_rng(seed); n = N(rt * 1.3); t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-6.9 * t / rt)
    ir = lowpass(ir, 5200); ir[:N(0.018)] = 0
    return ir / np.sqrt((ir ** 2).sum())


def reverb(x, rt=2.4):
    return np.stack([ss.fftconvolve(x[0], make_ir(rt, 1))[:x.shape[1]], ss.fftconvolve(x[1], make_ir(rt, 2))[:x.shape[1]]])


def pingpong(x, d=0.375, fb=0.38, taps=5):
    y = np.zeros_like(x)
    for k in range(1, taps + 1):
        s = N(d * k); ch = (k % 2)
        y[ch, s:] += x[0 if ch else 1, :-s] * 0.5 * fb ** k + x[ch, :-s] * 0.5 * fb ** k
    return lowpass(y, 4500)


# ---------------------------------------------------------------- harmony
CH = {  # bass root midi, pad voicing, arp tones
    'Am': (33, [57, 60, 64, 69], [69, 72, 76, 81]),
    'Em': (28, [55, 59, 64, 67], [67, 71, 76, 79]),
    'F':  (29, [57, 60, 65, 69], [69, 72, 77, 81]),
    'G':  (31, [55, 59, 62, 67], [67, 71, 74, 79]),
    'C':  (36, [55, 60, 64, 67], [67, 72, 76, 79]),
    'Dm': (38, [57, 62, 65, 69], [69, 74, 77, 81]),
}
LOOP = ['Am', 'Em', 'F', 'G']
ARP = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 1, 3, 2]
LEAD = {  # 8th-note hook for the drops (None = rest), chord tones / passing tones only
    'Am': [76, None, 74, 72, None, 72, 74, 76],
    'Em': [79, None, 76, None, 74, None, 71, None],
    'F':  [72, None, 74, 76, None, 77, 76, 74],
    'G':  [74, None, None, 71, None, 74, 79, None],
}


# ---------------------------------------------------------------- render a song
def render(song, tail=3.0, events=(), shift=0.0):
    """song: list of dicts {chord, layers:set, gap}; one bar each. events: (time, kind, gain) placed at time+shift."""
    dur = len(song) * BAR + tail
    M = Mix(dur)
    for (te, kind, g) in events:
        M.add('fx', te + shift, {'impact': impact, 'hit': hit}[kind](g))
    for bi, bar in enumerate(song):
        t0 = bi * BAR; c = bar['chord']; root, pad, arp = CH[c]; L = bar['layers']
        gap = bar.get('gap', 0.0)                       # seconds of silence at the end of the bar (pre-drop)
        tend = t0 + BAR - gap
        # ---- drums
        if 'kick' in L:
            for b in range(4):
                tb = t0 + b * BEAT
                if tb < tend - 1e-6: M.add('drums', tb, kick()); M.kicks.append(tb)
        if 'kick_half' in L:
            for b in (0, 2.5):
                tb = t0 + b * BEAT
                if tb < tend: M.add('drums', tb, kick(0.8)); M.kicks.append(tb)
        if 'clap' in L:
            for b in (1, 3):
                if t0 + b * BEAT < tend: M.add('drums', t0 + b * BEAT, clap())
        if 'hat' in L:
            for s in range(16):
                ts = t0 + s * S16
                if ts < tend: M.add('drums', ts, hat(gain=0.13 if s % 2 else 0.085))
        if 'ohat' in L:
            for b in range(4):
                ts = t0 + b * BEAT + BEAT / 2
                if ts < tend: M.add('drums', ts, hat(True, 0.07))
        if 'tick' in L:
            for s in range(8):
                M.add('drums', t0 + s * BEAT / 2, tick(0.05 if s % 2 else 0.035))
        if 'roll' in L:                                   # snare roll 8ths -> 16ths -> 32nds, rising
            times = [t0 + k * BEAT / 2 for k in range(4)] + [t0 + 2 * BEAT + k * S16 for k in range(4)] + [t0 + 3 * BEAT + k * S16 / 2 for k in range(8)]
            for k, ts in enumerate(times):
                if ts < tend: M.add('drums', ts, clap(0.12 + 0.35 * k / len(times)))
        # ---- bass
        if 'bass' in L:
            for e8 in range(8):
                ts = t0 + e8 * BEAT / 2
                if ts < tend: M.add('bass', ts, bass(root + 12, BEAT / 2 * 0.85, 0.26))
        if 'sub' in L:
            M.add('bass', t0, bass(root + 12, BAR - gap - 0.02, 0.22, cutoff=250))
        if 'drone' in L:
            M.add('bass', t0, bass(33, BAR, 0.16, cutoff=150))
        # ---- harmony
        if 'pad' in L:
            M.add('pad', t0, supersaw(pad, BAR - gap - 0.05, cutoff=bar.get('cut', 3800), a=0.05, r=0.5, gain=0.5))
        if 'pad_soft' in L:
            M.add('pad', t0, supersaw(pad, BAR - 0.05, cutoff=bar.get('cut', 900), a=0.6, r=1.2, gain=0.32))
        if 'saw' in L:                                    # big drop chords, an octave up
            M.add('pad', t0, supersaw([p + 12 for p in pad] + [pad[0]], BAR - gap - 0.05, cutoff=8500, a=0.01, r=0.4, gain=0.55))
        if 'ep' in L:                                     # e-piano: chord on 1, re-strike on the "and" of 2
            for (bt, v) in ((0, 1.0), (1.5, 0.7), (2.5, 0.75)):
                for m in pad: M.add('keys', t0 + bt * BEAT, epiano(m, BEAT * 0.9, v, 0.16))
        if 'ep_slow' in L:                                # breakdown: one soft chord per bar + a low root
            for m in pad: M.add('keys', t0, epiano(m, BAR * 0.9, 0.8, 0.17, bright=0.6))
            M.add('keys', t0, epiano(root + 24, BAR * 0.9, 0.9, 0.2, bright=0.5))
        if 'arp' in L:
            for s in range(16):
                ts = t0 + s * S16
                if ts < tend: M.add('arp', ts, pluck(arp[ARP[s]], 0.2, 0.085))
        if 'lead' in L:
            for e8, m in enumerate(LEAD.get(c) or [arp[i % 4] if i % 2 == 0 else None for i in (2, 0, 1, 0, 3, 0, 2, 0)]):
                ts = t0 + e8 * BEAT / 2
                if m is not None and ts < tend:
                    M.add('lead', ts, epiano(m, BEAT * 0.45, 1.0, 0.16, bright=1.4))
                    M.add('lead', ts, pluck(m + 12, 0.3, 0.05, decay=6))
        if 'shimmer' in L:                                # breakdown air: high chord tones, very soft, long verb
            for k, m in enumerate(arp): M.add('air', t0 + k * BEAT, epiano(m + 12, BEAT * 2, 0.5, 0.07, bright=0.3))
        # ---- fx
        if 'riser' in L: M.add('fx', t0, riser(BAR - gap))
        if 'revcym' in L: M.add('fx', t0 + BAR - gap - 1.5, reverse_cymbal(1.5))
        if 'impact' in L: M.add('fx', t0, impact())
    # ---- mix
    sc = M.sidechain()
    out = np.zeros((2, M.n)); verb_send = np.zeros((2, M.n)); dly_send = np.zeros((2, M.n))
    lv = {'drums': 0.85, 'bass': 0.55, 'pad': 1.5, 'keys': 1.3, 'arp': 1.5, 'lead': 1.1, 'fx': 0.9, 'air': 1.0}
    sends = {'drums': 0.12, 'bass': 0.0, 'pad': 0.3, 'keys': 0.45, 'arp': 0.25, 'lead': 0.35, 'fx': 0.5, 'air': 0.9}
    for k, b in M.bus.items():
        if k in ('bass', 'pad', 'arp'): b = b * sc
        if k == 'drums': b = np.tanh(b * 1.2) / 1.2
        out += b * lv[k]; verb_send += b * sends[k]
        if k in ('arp', 'lead'): dly_send += b
    out += reverb(verb_send) * 0.55 + pingpong(dly_send) * 0.6
    # per-bar volume automation (dB) so the drops escalate: bar['vol'] (default 0), 40 ms ramps
    g = np.ones(M.n)
    for bi, bar in enumerate(song):
        v = bar.get('vol', 0.0)
        if v: g[N(bi * BAR):N((bi + 1) * BAR)] = 10 ** (v / 20)
    k = N(0.04); g = np.convolve(g, np.ones(k) / k, mode='same')
    out = out * g
    out = highpass(out, 28)
    out = out + 0.55 * highpass(out, 3500) - 0.25 * lowpass(out, 110)     # master tilt: a bit brighter, less boom
    return out, dur


def master(x, target_peak=0.84):
    pk = np.max(np.abs(x), axis=0)
    env = maximum_filter1d(pk, N(0.006))
    graw = np.minimum(1.0, target_peak / np.maximum(env, 1e-9))
    g = minimum_filter1d(graw, N(0.012))
    a = np.exp(-1 / (SR * 0.06)); g = ss.lfilter([1 - a], [1, -a], g)               # release
    g = np.minimum(g, minimum_filter1d(graw, N(0.012)))                              # never let a peak through
    y = x * np.minimum(g, 1.0)
    return np.clip(y, -0.98, 0.98)


def write(path, x):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    wf.write(path, SR, (x.T * 32767).astype(np.int16))




def bars(chords, layers, **kw):
    """several bars with the same layers: bars(['Am','Em'], ['kick','pad'], cut=2400)"""
    return [dict(chord=c, layers=set(layers), **kw) for c in chords]


def render_song(S):
    """S: dict(bars=[...], events=[(t, 'impact'|'hit', gain)], length=seconds, pickup=True, transpose=0)
    pickup=True: bar 0 of S['bars'] is a pickup bar whose last 0.674 s is heard, so bar 1 starts at film time 0.674 and
    film bar n starts at 0.674 + 2n — the same beat phase as the GPT reference track (beats at 0.174 + 0.5k)."""
    global CH, LEAD
    tr = int(S.get('transpose', 0))
    if tr:
        CH = {k: (r + tr, [p + tr for p in pad], [a + tr for a in arp]) for k, (r, pad, arp) in CH.items()}
        LEAD = {k: [None if m is None else m + tr for m in v] for k, v in LEAD.items()}
    PICK = (BAR - 0.674) if S.get('pickup', True) else 0.0
    END = S['length']
    x, dur = render(S['bars'], tail=3.0, events=S.get('events', ()), shift=PICK)
    x = x[:, N(PICK):N(PICK) + N(END)]
    f = N(min(0.8, END / 10)); x[:, -f:] *= np.linspace(1, 0, f) ** 2          # last 0.8 s fades to silence
    x = master(x / np.max(np.abs(x)) * 1.25)
    tp = np.abs(ss.resample_poly(x, 4, 1, axis=1)).max(); x = x * min(1.0, 10 ** (-1.2 / 20) / tp)   # true peak <= -1.2 dBFS
    return x


def report(x, pickup=True):
    """per-bar loudness (dB RMS) — check the emotional curve against the plan"""
    m = x.mean(0); r = lambda s: 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9)
    t = 0.674 if pickup else 0.0; n = 0; out = []
    while t + 1.0 < len(m) / SR:
        out.append(f'{n}:{r(m[N(t):N(t + BAR)]):.0f}'); t += BAR; n += 1
    print('per-bar dB:', ' '.join(out))


if __name__ == '__main__':
    import importlib.util
    if len(sys.argv) < 3:
        print('usage: python music/synth.py music/song_xxx.py audio/music.wav'); sys.exit(64)
    sp = importlib.util.spec_from_file_location('song', sys.argv[1]); mod = importlib.util.module_from_spec(sp)
    sys.modules['synth'] = sys.modules[__name__]
    sp.loader.exec_module(mod)
    S = mod.SONG
    x = render_song(S)
    write(os.path.abspath(sys.argv[2]), x)
    print('wrote', sys.argv[2], round(x.shape[1] / SR, 2), 's')
    report(x, S.get('pickup', True))
