"""Claude promo soundtrack: 120 BPM, D major (lydian colour), 40.000 s, music only.

Pure numpy + scipy synthesis (no samples, no downloads). Run:
    python audio/soundtrack.py          (run from the project folder)
 -> out/music.wav  (48 kHz, stereo, 16-bit, exactly 40.000 s) + a self-check printout
    (format, peak, loudness, onset timing of the main hits, RMS over time).
    Add --no-check to skip the printout.

RETIMING: every picture-sync time lives in CUES below (seconds). Edit numbers, re-run.
Grid: beat = 0.5 s, bar = 2 s, bar lines on odd seconds (7.0, 11.0, 19.0 ... are downbeats).
Synth / mix building blocks adapted from an earlier project
(copied in so this file stands alone).
"""
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d

# =====================================================================================  CUES
CUES = {
    'bpm': 120,
    'duration': 38.0,
    'downbeat_ref': 7.0,                 # any bar line; bars are 4 beats from here (claps on 2 & 4)
    # 0.0-2.5 INTRO: dark pad + low riser, typing "claude", Enter, spark riser
    'intro_keys': [0.22, 0.30, 0.38, 0.46, 0.54, 0.62],
    'intro_enter': 1.00,
    'spark_riser': (1.00, 2.50),
    # 2.5 DROP + montage (16th card-flip ticks until montage_end)
    'drop': 2.50,
    'montage_end': 4.50,
    # 4.5-7.0 groove eases, motif enters, greeting typed, list highlight, confirm
    'ease': 4.50,
    'greet_keys': (4.86, 5.48, 10),      # (first, last, count) evenly spaced
    'select': [5.75, 6.00, 6.25, 6.50],
    'confirm': 6.75,
    # 7.0 colour flip impact, build; a word types
    'flip': 7.00,
    'word_keys': (8.08, 8.36, 6),
    # 9.0-11.0 terminal
    'terminal': 9.00,                    # scene marker only (groove carries on)
    'term_keys': (9.16, 9.82, 10),
    'log_lines': [9.90, 10.10, 10.30, 10.50, 10.70],
    # 11.0 reveal, 11.0-16.5 full groove (product demo)
    'reveal': 11.00,
    'ui_clicks': [12.10, 14.05, 14.22, 14.45, 14.60, 14.77],                     # optional, e.g. [13.0, 13.25, 13.5]; empty = left out
    # 16.5-19.0 zoom-out sweep; tension peak, silence, resolve
    'zoom': 16.50,
    'zoom_peak': 18.90,
    'resolve': 19.00,
    # 19.0-21.5 thinking (airier)
    'think_end': 21.50,
    # 21.5-27.0 timeline: soft pluck on every beat from..to (inclusive)
    'timeline_ticks': [21.5, 22.0, 22.5, 22.75, 23.0, 23.25, 23.5, 23.75, 24.0, 24.25, 24.5],
    # 27.0-33.0 momentum build
    'build': 25.00,
    'splits': [27.00, 28.50, 29.50],     # 4 / 16 / 64 windows
    'hats16': 29.00,
    'riser2': (30.00, 31.00),
    # 33.0 cut to near silence; typing "Anthropic"
    'cut': 31.00,
    'name_keys': (31.25, 31.91, 9),
    # 34.5-37.0 soft return, words land
    'return': 32.50,
    'return_db': -6.0,                   # loudness of 34.5-37 relative to the 11-16.5 groove
    'words': [32.50, 33.00, 33.75, 34.25],
    # 37.0 final chord, fade to silence
    'final': 35.00,
    'fade': (37.30, 38.00),
    # short silences right before hard hits (seconds before the hit)
    'pre_drop_gap': 0.03,
    'pre_cut_gap': 0.04,
    # harmony: (time, chord) - chords change on these times
    'chords': [(0.0, 'Dsus2'), (2.5, 'Dmaj9'), (5.0, 'Gmaj9'), (7.0, 'Bm9'), (9.0, 'Gmaj9'),
               (10.0, 'Asus4'), (11.0, 'Dmaj9'), (13.0, 'E/D'), (15.0, 'Bm9'), (17.0, 'Gmaj9'),
               (18.0, 'A'), (19.0, 'Dadd9'), (21.0, 'E/D'), (23.0, 'Bm9'),
               (25.0, 'Dmaj9'), (27.0, 'E/D'), (29.0, 'Bm9'), (30.0, 'G/A'), (31.0, 'Dsus2'),
               (32.5, 'Gmaj9'), (34.0, 'Asus4'), (35.0, 'Dadd9')],
}

ROOT = Path(__file__).resolve().parent.parent          # the project folder
OUT = ROOT / 'out' / 'music.wav'
SR = 48000
BEAT = 60.0 / CUES['bpm']                              # 0.5 s
S8, S16 = BEAT / 2, BEAT / 4
DUR = CUES['duration']
N = int(round(DUR * SR))                               # 1 920 000 samples
RNG = np.random.default_rng(20261124)

# pad voicing, bass root, 5-note arp for the marimba (midi)
CHORDS = {
    'Dsus2': ([50, 57, 64], 38, [62, 64, 69, 74, 76]),
    'Dmaj9': ([50, 57, 61, 64, 66], 38, [69, 74, 76, 78, 81]),
    'E/D':   ([50, 56, 59, 64, 66], 38, [68, 71, 76, 78, 80]),     # lydian II over the D pedal
    'Bm9':   ([50, 54, 57, 61, 66], 35, [66, 69, 71, 73, 78]),
    'Gmaj9': ([50, 55, 59, 66, 69], 31, [67, 71, 74, 78, 81]),
    'Asus4': ([50, 57, 59, 64, 69], 33, [69, 71, 74, 76, 81]),
    'A':     ([49, 57, 61, 64, 69], 33, [64, 69, 73, 76, 81]),
    'G/A':   ([50, 55, 59, 66, 69], 33, [67, 71, 74, 76, 81]),
    'Dadd9': ([50, 57, 62, 64, 66, 69], 38, [66, 69, 74, 76, 78]),
}
D1 = 26


# =====================================================================================  basics
def dbg(d):
    return 10 ** (d / 20.0)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


def ts(t):
    return int(round(t * SR))


def noise(n):
    return RNG.standard_normal(n)


def grid(t0, t1, step, incl=False):
    """t0, t0+step, ... (< t1, or <= t1 if incl)."""
    n = int(np.floor((t1 - t0) / step + (1e-6 if incl else -1e-6))) + 1
    return [round(t0 + k * step, 6) for k in range(max(n, 0))]


def beat_in_bar(t):
    return int(round((t - CUES['downbeat_ref']) / BEAT)) % 4


def chord_at(t):
    name = CUES['chords'][0][1]
    for t0, nm in CUES['chords']:
        if t0 <= t + 1e-6:
            name = nm
    return name


def chord_segments(t0, t1):
    pts = CUES['chords']
    out = []
    for i, (a, nm) in enumerate(pts):
        b = pts[i + 1][0] if i + 1 < len(pts) else DUR
        lo, hi = max(a, t0), min(b, t1)
        if hi - lo > 1e-6:
            out.append((lo, hi, nm))
    return out


# hard cuts: every sound that starts before a cut is truncated there (tension -> silence -> hit)
CUTS = sorted([(CUES['drop'] - CUES['pre_drop_gap'], CUES['drop']),
               (CUES['zoom_peak'], CUES['resolve']),
               (CUES['cut'] - CUES['pre_cut_gap'], CUES['cut'])])
CUT_S = [(ts(a), ts(b)) for a, b in CUTS]


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))

    def add(self, sig, t, gain_db=0.0, pan=0.0):
        """Mix a mono (n,) or stereo (n,2) sound starting at time t (s); sample-exact."""
        sig = np.asarray(sig, float)
        if sig.ndim == 1:
            th = (np.asarray(pan, float) + 1) * np.pi / 4
            sig = np.stack([sig * np.cos(th), sig * np.sin(th)], -1) * np.sqrt(2)
        s0 = ts(t)
        for g0, _ in CUT_S:                       # truncate at the first hard cut after the start
            if s0 < g0 < s0 + len(sig):
                sig = sig[:g0 - s0].copy()
                f = min(len(sig), int(0.003 * SR))
                if f:
                    sig[-f:] *= np.linspace(1, 0, f)[:, None]
                break
        if s0 < 0:
            sig, s0 = sig[-s0:], 0
        n = min(len(sig), N - s0)
        if n > 0:
            self.x[s0:s0 + n] += sig[:n] * dbg(gain_db)


def haas(sig, pan=0.0, ms=0.6):
    sig = np.asarray(sig, float)
    if sig.ndim == 1:
        th = (np.asarray(pan, float) + 1) * np.pi / 4
        sig = np.stack([sig * np.cos(th), sig * np.sin(th)], -1) * np.sqrt(2)
    d = int(round(ms * 1e-3 * SR))
    out = np.zeros((len(sig) + d, 2))
    out[:len(sig), 0] = sig[:, 0]
    out[d:, 1] = sig[:, 1]
    return out


def bq(x, kind, f, order=2):
    if kind == 'bp':
        sos = signal.butter(order, list(f), 'bandpass', fs=SR, output='sos')
    else:
        sos = signal.butter(order, min(f, SR / 2 * 0.98), kind, fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=0)


def svf(x, fc, q=0.707, mode='lp'):
    """State-variable filter with per-sample cutoff (Hz). Mono."""
    x = np.asarray(x, float)
    fc = np.broadcast_to(np.clip(np.asarray(fc, float), 10, SR * 0.45), x.shape)
    g = np.tan(np.pi * fc / SR)
    k = 1.0 / q
    a1 = 1.0 / (1.0 + g * (g + k))
    a2 = g * a1
    a3 = g * a2
    ic1 = ic2 = 0.0
    out = np.empty_like(x)
    m = {'lp': 0, 'bp': 1, 'hp': 2}[mode]
    xs, a1l, a2l, a3l = x.tolist(), a1.tolist(), a2.tolist(), a3.tolist()
    for i in range(len(xs)):
        v3 = xs[i] - ic2
        v1 = a1l[i] * ic1 + a2l[i] * v3
        v2 = ic2 + a2l[i] * ic1 + a3l[i] * v3
        ic1 = 2 * v1 - ic1
        ic2 = 2 * v2 - ic2
        out[i] = v2 if m == 0 else (v1 if m == 1 else xs[i] - k * v1 - v2)
    return out


def svf2(x, fc, q=0.707, mode='lp'):
    return np.stack([svf(x[:, 0], fc, q, mode), svf(x[:, 1], fc, q, mode)], -1)


def phase_of(freq, n=None):
    if np.isscalar(freq):
        return freq * np.arange(n) / SR
    return np.concatenate([[0.0], np.cumsum(freq[:-1]) / SR])


def _blep(t, dt):
    out = np.zeros_like(t)
    m = t < dt
    x = t[m] / dt[m]
    out[m] = 2 * x - x * x - 1
    m = t > 1 - dt
    x = (t[m] - 1) / dt[m]
    out[m] = x * x + 2 * x + 1
    return out


def saw(freq, n=None, ph0=0.0):
    f = np.broadcast_to(np.asarray(freq, float), (n,)) if n else np.asarray(freq, float)
    ph = (phase_of(f if not np.isscalar(freq) else float(freq), len(f)) + ph0) % 1.0
    return 2 * ph - 1 - _blep(ph, np.abs(f) / SR)


def square(freq, n=None, ph0=0.0):
    f = np.broadcast_to(np.asarray(freq, float), (n,)) if n else np.asarray(freq, float)
    ph = (phase_of(f if not np.isscalar(freq) else float(freq), len(f)) + ph0) % 1.0
    dt = np.abs(f) / SR
    return np.where(ph < 0.5, 1.0, -1.0) + _blep(ph, dt) - _blep((ph + 0.5) % 1.0, dt)


def sine(freq, n=None, ph0=0.0):
    f = np.broadcast_to(np.asarray(freq, float), (n,)) if n else np.asarray(freq, float)
    return np.sin(2 * np.pi * (phase_of(f if not np.isscalar(freq) else float(freq), len(f)) + ph0))


def env_ad(n, att, dec):
    t = np.arange(n) / SR
    return np.clip(t / max(att, 1e-5), 0, 1) * np.exp(-np.maximum(t - att, 0) / dec)


def fade_edges(x, fi=0.001, fo=0.005):
    n = len(x)
    e = np.ones(n)
    a, b = min(n, int(fi * SR)), min(n, int(fo * SR))
    if a:
        e[:a] = np.linspace(0, 1, a)
    if b:
        e[n - b:] *= np.linspace(1, 0, b)
    return x * (e if x.ndim == 1 else e[:, None])


# =====================================================================================  drums
def kick_sound(big=False, length=0.40):
    """Clean punchy sine kick (pitch drop 150->50 Hz) + soft filtered click."""
    n = int(length * SR)
    t = np.arange(n) / SR
    f0, f1, dec, drive = (165.0, 48.0, 0.30, 2.0) if big else (150.0, 54.0, 0.15, 1.5)
    body = sine(f1 + (f0 - f1) * np.exp(-t / 0.030)) * env_ad(n, 0.0006, dec)
    body = np.tanh(drive * body) / np.tanh(drive)
    body *= np.clip((length - t) / 0.03, 0, 1)
    c = bq(noise(n), 'bp', (1500, 6000)) * np.exp(-t / 0.0010) * 1.6
    c += sine(2400.0, n) * np.exp(-t / 0.0015) * 0.4
    return body, c * (1.2 if big else 1.0)


def clap_sound(fc=1150.0, bursts=3, gap=0.008, tail=0.10):
    n = int(0.30 * SR)
    t = np.arange(n) / SR
    e = np.zeros(n)
    for i in range(bursts):
        tt = t - i * gap
        e += (tt >= 0) * np.exp(-np.maximum(tt, 0) / 0.0035) * (0.8 if i < bursts - 1 else 1.0)
    e += (t >= (bursts - 1) * gap) * np.exp(-np.maximum(t - (bursts - 1) * gap, 0) / tail) * 0.45
    x = noise(n)
    y = bq(x, 'bp', (fc * 0.62, fc * 2.4)) * 1.6 + 0.2 * bq(x, 'highpass', 4500)
    st = np.stack([y, bq(noise(n), 'bp', (fc * 0.62, fc * 2.4)) * 1.6], -1)
    return (0.75 * y[:, None] + 0.25 * st) * e[:, None]


def hat_sound(open_=False, seed=0):
    r = np.random.default_rng(300 + seed)
    dur = 0.16 if open_ else 0.045
    n = int(dur * SR)
    t = np.arange(n) / SR
    met = sum(square(f * (1 + 0.004 * r.standard_normal()), n, r.random())
              for f in (205.3, 304.4, 369.6, 522.7, 540.0, 800.0))
    y = bq(0.6 * r.standard_normal(n) + 0.22 * met, 'highpass', 7000, order=4)
    y = bq(y, 'lowpass', 14000)
    e = env_ad(n, 0.0004, 0.055 if open_ else 0.011)
    if open_:
        e *= np.clip((dur - t) / 0.03, 0, 1)
    return y * e


HAT_TRIM = 5.0                                         # global hat level (dB)
HAT_C = [hat_sound(False, k) for k in range(8)]
HAT_O = [hat_sound(True, 10 + k) for k in range(4)]


def shaker(seed=0):
    """Soft textural tick (shaker grain)."""
    r = np.random.default_rng(400 + seed)
    n = int(0.07 * SR)
    t = np.arange(n) / SR
    x = bq(r.standard_normal(n), 'bp', (3500, 10000))
    return fade_edges(x * np.clip(t / 0.004, 0, 1) ** 2 * np.exp(-t / 0.016), 0.0, 0.005)


def flip_tick(seed=0):
    """Crisp card-flip tick: 2-3 ms snap of band noise + a tiny pitched edge."""
    r = np.random.default_rng(500 + seed)
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    x = bq(r.standard_normal(n), 'bp', (2500, 9500)) * np.exp(-t / 0.0022) * 1.4
    x += 0.35 * sine(3600.0 + 500 * r.random(), n) * np.exp(-t / 0.0018)
    return fade_edges(x, 0.0001, 0.004)


def snare_sound(tone=190.0):
    n = int(0.2 * SR)
    t = np.arange(n) / SR
    body = sine(tone * (1 + 0.5 * np.exp(-t / 0.01))) * np.exp(-t / 0.045)
    nz = bq(noise(n), 'bp', (1500, 9000)) * np.exp(-t / 0.06) * 1.2
    return fade_edges(0.55 * body + nz, 0.0003, 0.01)


# =====================================================================================  tonal
def detuned_saws(f, n, cents=(-7, 0, 7), seed=0):
    r = np.random.default_rng(seed)
    out = np.zeros((n, 2))
    for c, p in zip(cents, np.linspace(-0.8, 0.8, len(cents))):
        s = saw(f * 2 ** (c / 1200), n, ph0=r.random())
        th = (p + 1) * np.pi / 4
        out[:, 0] += s * np.cos(th)
        out[:, 1] += s * np.sin(th)
    return out / len(cents)


@lru_cache(maxsize=None)
def marimba(m, dur=0.55, bright=1.0):
    """Warm plucky marimba: decaying sine bar + 3.93x / 9.1x modes + mallet tick + soft saw body."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = midi(m)
    r = np.random.default_rng(int(m * 10))
    td = 0.30 * (440.0 / f) ** 0.35
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / td)
    if 3.93 * f < 16000:
        y += 0.32 * bright * np.sin(2 * np.pi * 3.93 * f * t + 1.0) * np.exp(-t / (0.25 * td))
    if 9.1 * f < 16000:
        y += 0.08 * bright * np.sin(2 * np.pi * 9.1 * f * t) * np.exp(-t / 0.012)
    y += 0.12 * bright * bq(r.standard_normal(n), 'bp', (900, 6000)) * np.exp(-t / 0.0015)
    body = 0.5 * (saw(f * 2 ** (4 / 1200), n, r.random()) + saw(f * 2 ** (-4 / 1200), n, r.random()))
    body = svf(body, 300 + 2600 * bright * np.exp(-t / 0.05), 1.0) * np.exp(-t / (0.6 * td))
    y = 0.7 * y + 0.5 * body
    y *= np.clip(t / 0.0006, 0, 1)
    return fade_edges(y, 0.0, 0.03)


def stab(notes, dur=0.5, f_hi=4500.0, f_lo=700.0, fdec=0.12, adec=0.22, seed=1):
    """Warm saw chord stab, low-pass envelope closing fast."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros((n, 2))
    for i, m in enumerate(notes):
        x += detuned_saws(midi(m), n, seed=seed * 10 + i)
    x /= np.sqrt(len(notes))
    y = svf2(x, f_lo + (f_hi - f_lo) * np.exp(-t / (fdec / 2.3)), 0.8)
    return y * (env_ad(n, 0.002, adec) * np.clip((dur - t) / 0.04, 0, 1))[:, None]


@lru_cache(maxsize=None)
def sub_note(m, dur, rel=0.02):
    """Sine sub + low-passed saw an octave up + a soft mid 'growl' so it reads on small speakers."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = midi(m)
    x = sine(f, n) + 0.25 * bq(saw(2 * f, n), 'lowpass', 300)
    e = np.clip(t / 0.004, 0, 1) * np.clip((dur - t) / rel, 0, 1)
    low = np.tanh(1.3 * x * e) / np.tanh(1.3)
    mid = svf(saw(2 * f, n) + 0.4 * square(4 * f, n), 280 + 1100 * np.exp(-t / 0.05), 1.2)
    return low + 0.25 * mid * e


def tr808(m=D1, dur=1.5, glide_from=12, glide_t=0.08, tail=0.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = sine(midi(m) * 2 ** (glide_from / 12 * np.exp(-t / glide_t)))
    e = env_ad(n, 0.001, tail) * np.clip((dur - t) / 0.2, 0, 1)
    return bq(np.tanh(2.2 * x * e) / np.tanh(2.2), 'lowpass', 1800)


def pad(notes, dur, att=0.06, rel=0.08, lp=1300.0, seed=11):
    """4 detuned saws per note, low-passed, high-passed at 120 Hz."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros((n, 2))
    for i, m in enumerate(notes):
        x += detuned_saws(midi(m), n, (-11, -4, 4, 11), seed + i)
    y = bq(bq(x, 'lowpass', lp), 'highpass', 120)
    e = np.clip(t / att, 0, 1) ** 2 * np.clip((dur - t) / rel, 0, 1)
    return y * e[:, None] / np.sqrt(len(notes))


def pad_sweep(notes, dur, f0, f1, q=1.4, att=0.05, rel=0.06, seed=11, curve=2.0):
    """Pad with a resonant low-pass sweeping f0 -> f1 (the 'rising filter')."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    x = np.zeros((n, 2))
    for i, m in enumerate(notes):
        x += detuned_saws(midi(m), n, (-11, -4, 4, 11), seed + i)
    y = bq(svf2(x, f0 * (f1 / f0) ** (u ** curve), q), 'highpass', 120)
    e = np.clip(t / att, 0, 1) ** 2 * np.clip((dur - t) / rel, 0, 1)
    return y * e[:, None] / np.sqrt(len(notes))


def fm_bell(fc=880.0, ratio=3.5, dur=0.4, index=4.0, dec=0.13):
    n = int(dur * SR)
    t = np.arange(n) / SR
    mod = np.sin(2 * np.pi * fc * ratio * t) * index * np.exp(-t / 0.08)
    return fade_edges(np.sin(2 * np.pi * fc * t + mod) * env_ad(n, 0.0005, dec), 0.0002, 0.02)


# =====================================================================================  fx
def boom(f0=60.0, f1=34.0, dur=1.2, dec=0.45):
    n = int(dur * SR)
    t = np.arange(n) / SR
    e = env_ad(n, 0.002, dec) * np.clip((dur - t) / 0.25, 0, 1)
    return np.tanh(1.5 * sine(f1 + (f0 - f1) * np.exp(-t / 0.35)) * e) / np.tanh(1.5)


def crash(dur=1.5, dec=0.45, hp=3500.0, lp=15000.0, seed=21):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = r.standard_normal((n, 2))
    met = np.zeros(n)
    for k in range(14):
        met += square(310.0 * (1.0 + 0.473 * k) * (1 + 0.013 * r.random()), n, r.random())
    x += 0.12 * met[:, None]
    x = bq(bq(x, 'highpass', hp), 'lowpass', lp)
    e = (np.exp(-t / dec) * 0.8 + 0.2 * np.exp(-t / 0.05)) * np.clip((dur - t) / 0.3, 0, 1)
    return fade_edges(x * e[:, None], 0.0005, 0.01)


def rev_crash(dur, curve=2.5, seed=22, hp=2500.0):
    """Reversed cymbal swell, ending abruptly (3 ms)."""
    x = crash(dur + 0.3, dec=dur * 0.45, hp=hp, seed=seed)[::-1][-int(dur * SR):]
    x = x * (np.linspace(0, 1, len(x)) ** curve)[:, None]
    return fade_edges(x / (np.abs(x).max() + 1e-9), 0.01, 0.003)


def whoosh(dur, f_path=(300, 3000), pan_path=(0.0, 0.0), q=1.6, expo_in=False, seed=31):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    fp = np.asarray(f_path, float)
    fc = np.exp(np.interp(u, np.linspace(0, 1, len(fp)), np.log(fp)))
    x = svf(r.standard_normal(n), fc, q, 'bp')
    e = (2 ** (7 * u) - 1) / 127 if expo_in else np.sin(np.pi * u) ** 1.5
    pan = np.interp(u, np.linspace(0, 1, len(pan_path)), np.asarray(pan_path, float))
    y = fade_edges(x * e, 0.002, 0.004)
    th = (pan + 1) * np.pi / 4
    return np.stack([y * np.cos(th), y * np.sin(th)], -1) * np.sqrt(2)


def riser(dur, semis=12, base=62, seed=41, f_lo=400.0, f_hi=8000.0):
    """Noise band-pass sweep up + detuned saws rising `semis` semitones, swelling."""
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    r = np.random.default_rng(seed)
    nz = svf(r.standard_normal(n), f_lo * (f_hi / f_lo) ** (u ** 1.6), 1.6, 'bp')
    s = detuned_saws(midi(base) * 2 ** (semis * u / 12), n, (-12, 0, 12), seed)
    s = svf2(s, 600 + 5000 * u ** 2, 1.0)
    return fade_edges((0.7 * nz[:, None] + 0.5 * s) * (u ** 2)[:, None], 0.01, 0.004)


def tick(f=4200.0, dur=0.003):
    n = max(int(dur * SR), 48)
    t = np.arange(n) / SR
    y = (sine(f, n) + 0.5 * bq(noise(n), 'highpass', 3000)) * np.exp(-t / (dur / 3))
    return fade_edges(y, 0.0002, 0.0005)


def pop(f, dur=0.04, dec=None):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = sine(f * (1 + 0.15 * np.exp(-t / 0.004)), n) * env_ad(n, 0.0008, dec or dur / 4)
    return fade_edges(y, 0.0003, 0.004)


@lru_cache(maxsize=None)
def keyclick(seed=0, weight=0.5):
    """Mechanical key: short clack + plastic thock + release click (subtle)."""
    r = np.random.default_rng(900 + seed)
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    clack = bq(r.standard_normal(n), 'bp', (1800, 7500)) * np.exp(-t / 0.0016) * 2.0
    thock = sine(170.0 + 60 * weight, n) * np.exp(-t / 0.012) * (0.45 + 0.45 * weight)
    rel = np.zeros(n)
    d = int(0.011 * SR)
    rel[d:] = bq(r.standard_normal(n - d), 'bp', (3500, 10000)) * np.exp(-t[:n - d] / 0.0008) * 0.5
    return fade_edges(clack + thock + rel, 0.0001, 0.004)


def air(dur, seed=51, lo=2500, hi=11000):
    r = np.random.default_rng(seed)
    return bq(bq(r.standard_normal((int(dur * SR), 2)), 'highpass', lo), 'lowpass', hi) * 0.5


def rumble(dur, f0=60.0, f1=320.0, seed=57):
    """Low riser: band-passed noise whose centre rises f0 -> f1, swelling."""
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    u = np.linspace(0, 1, n)
    y = svf(r.standard_normal(n), f0 * (f1 / f0) ** u, 1.2, 'bp')
    return fade_edges(y * u ** 1.5, 0.05, 0.01)


# =====================================================================================  mixer
class Mix:
    BUSES = ('kik', 'drums', 'bass', 'music', 'pad', 'fx', 'room', 'hall', 'dly')

    def __init__(self):
        for k in self.BUSES:
            setattr(self, k, Bus())
        self.kicks = []                              # (time, sidechain depth)

    def kick(self, t, gain=0.0, big=False, sc=0.6, length=0.40):
        body, click = kick_sound(big, length)
        self.kik.add(body, t, gain)
        self.drums.add(click, t, gain - 6)
        self.kicks.append((t, sc))

    def clap(self, t, gain=-8.0, **kw):
        c = clap_sound(**kw)
        self.drums.add(c, t, gain)
        self.room.add(c, t, gain - 10)

    def stab(self, t, notes, gain=-8.0, verb=-12.0, **kw):
        s = stab(notes, seed=int(t * 7) + 1, **kw)
        self.music.add(s, t, gain)
        self.hall.add(s, t, gain + verb)

    def mallet(self, t, m, gain=-13.0, pan=0.0, bright=1.0, dur=0.55, room=-12.0, dly=None):
        p = marimba(int(m), dur, bright)
        self.music.add(p, t, gain, pan=pan)
        self.room.add(p, t, gain + room)
        if dly is not None:
            self.dly.add(p, t, gain + dly, pan=pan)

    def bell(self, t, m, gain=-18.0, pan=0.0, dur=1.6, index=1.2, dec=0.45, hall=-4.0):
        b = fm_bell(midi(m), 2.0, dur, index, dec)
        self.music.add(b, t, gain, pan=pan)
        self.hall.add(b, t, gain + hall)


# =====================================================================================  patterns
def kicks(M, t0, t1, gain=-1.0, skip=(), sc=0.6):
    for tb in grid(t0, t1, BEAT):
        if not any(abs(tb - s) < 1e-6 for s in skip):
            M.kick(tb, gain, sc=sc)


def claps(M, t0, t1, gain=-8.0, skip=()):
    for tb in grid(t0, t1, BEAT):
        if beat_in_bar(tb) in (1, 3) and not any(abs(tb - s) < 1e-6 for s in skip):
            M.clap(tb, gain)


def hats(M, t0, t1, mode='8', db=-21.0, ramp=0.0):
    """mode 'off' = one per beat on the off-beat, '8' = every 0.25 s, '16' = every 0.125 s."""
    if mode == 'off':
        times = [tb + S8 for tb in grid(t0, t1, BEAT) if tb + S8 < t1 - 1e-6]
    else:
        times = grid(t0, t1, S8 if mode == '8' else S16)
    for k, t in enumerate(times):
        pos = int(round((t - CUES['downbeat_ref']) / S16)) % 4
        g = db + HAT_TRIM + ramp * k / max(len(times) - 1, 1)
        if pos == 2:
            M.drums.add(haas(HAT_O[k % 4] if mode != '16' else HAT_C[k % 8], -0.15), t, g + 1)
        elif pos == 0:
            M.drums.add(haas(HAT_C[k % 8], 0.2), t, g - 3)
        else:
            M.drums.add(haas(HAT_C[k % 8], 0.25), t, g - 5)


def bass_line(M, t0, t1, gain=-7.0, dur=0.21, skip=()):
    """Off-beat sub notes on the chord root; the last off-beat of every bar jumps an octave."""
    for tb in grid(t0, t1, BEAT):
        to = tb + S8
        if to >= t1 - 1e-6 or any(abs(to - s) < 1e-6 for s in skip):
            continue
        root = CHORDS[chord_at(to)][1]
        M.bass.add(sub_note(root + (12 if beat_in_bar(tb) == 3 else 0), dur), to, gain)


def pad_track(M, t0, t1, gain=-14.0, lp=1300.0, att=0.06, rel=0.08, hall=-8.0):
    for a, b, nm in chord_segments(t0, t1):
        p = pad(CHORDS[nm][0], b - a, att, rel, lp, seed=int(a * 10))
        M.pad.add(p, a, gain)
        M.hall.add(p, a, gain + hall)


MOTIF = {   # (16th step in the bar, arp index, velocity)  -- tresillo-flavoured hook
    'A': [(0, 2, 1.0), (3, 3, 0.8), (6, 1, 0.85), (8, 4, 0.95), (11, 3, 0.75), (14, 2, 0.8)],
    'B': [(0, 2, 1.0), (3, 3, 0.8), (6, 4, 0.9), (10, 3, 0.8), (12, 1, 0.85), (14, 0, 0.7)],
}


def motif_bar(M, t_bar, which, gain=-13.0, bright=1.0, t_stop=None, dly=-10.0):
    for step, idx, vel in MOTIF[which]:
        t = t_bar + step * S16
        if t_stop is not None and t >= t_stop - 1e-6:
            continue
        m = CHORDS[chord_at(t)][2][idx]
        M.mallet(t, m, gain + 20 * np.log10(vel), pan=-0.35 + 0.7 * idx / 4, bright=bright, dly=dly)


# =====================================================================================  sections
def keys(M, times, gain=-26.0, weight=0.4, seed=0, pan=0.0):
    r = np.random.default_rng(seed)
    for j, t in enumerate(times):
        M.fx.add(keyclick(seed + j, weight), t, gain + 1.5 * r.standard_normal() * 0.5,
                 pan=pan + r.uniform(-0.25, 0.25))


def even(spec):
    a, b, n = spec
    return list(np.linspace(a, b, n))


def sec_intro(M):
    """0-2.5: dark pad + low riser, typing 'claude', Enter at 1.5, spark riser into the drop."""
    t_drop = CUES['drop']
    n = ts(t_drop)
    t = np.arange(n) / SR
    pd = pad(CHORDS['Dsus2'][0], t_drop, att=1.4, rel=0.03, lp=650, seed=3)
    pd *= (0.6 + 0.4 * t / t_drop)[:, None]
    M.pad.add(pd, 0.0, -15)
    M.hall.add(pd, 0.0, -22)
    drone = sine(midi(38), n) * np.clip(t / 1.2, 0, 1) ** 2
    M.bass.add(drone, 0.0, -24)
    M.kik.add(rumble(t_drop, 45, 260), 0.0, -17)                       # the low riser
    keys(M, CUES['intro_keys'], gain=-27, weight=0.35, seed=10)
    te = CUES['intro_enter']
    M.fx.add(keyclick(99, 1.0), te, -22)                               # Enter: heavier
    M.kik.add(fade_edges(sine(110.0 * (1 + 0.3 * np.exp(-np.arange(2400) / SR / 0.01)), 2400)
                         * env_ad(2400, 0.001, 0.015), 0, 0.005), te, -19)
    M.bell(te, 86, -27, pan=0.1, dur=1.2, index=0.8, dec=0.35, hall=0)  # the spark ignites
    a, b = CUES['spark_riser']
    M.fx.add(riser(b - a - 0.03, semis=12, base=62, seed=42), a, -15)
    M.fx.add(rev_crash(0.55, 3.0, 31, hp=1800.0), b - 0.03 - 0.55, -17)
    M.fx.add(whoosh(b - a - 0.03, (250, 5000), (-0.3, 0.3), q=1.4, expo_in=True, seed=33), a, -16)


def sec_drop(M):
    """2.5 DROP: kick + sub + bright noise burst (+ warm stab / crash); montage with 16th flip ticks."""
    t0, t1 = CUES['drop'], CUES['montage_end']
    M.kick(t0, 1.5, big=True, sc=0.0)
    M.kik.add(tr808(D1, 1.4, 12, 0.07, 0.55), t0, -4)
    M.kik.add(boom(62, 34, 1.0, 0.35), t0, -12)
    nb = int(0.25 * SR)
    M.fx.add(bq(noise(nb), 'highpass', 2500) * env_ad(nb, 0.0005, 0.045), t0, -9)
    cr = crash(2.0, 0.55, 3200, 12000, seed=27)
    M.fx.add(cr, t0, -14)
    M.hall.add(cr, t0, -20)
    M.clap(t0, -9, bursts=4, tail=0.14)
    nm = chord_at(t0)
    M.stab(t0, CHORDS[nm][0], -9, adec=0.30, dur=0.7)
    M.bell(t0, 86, -21, dur=1.8, index=1.5)
    M.bell(t0, 93, -27, pan=0.3, dur=1.4, index=1.0)
    kicks(M, t0 + BEAT, t1, -1.0)
    for k, t in enumerate(grid(t0, t1, S16)):                          # 16 card flips
        acc = 2.0 if k % 4 == 0 else 0.0
        M.fx.add(flip_tick(k), t, -24 + acc, pan=0.25 if k % 2 else -0.25)
    bass_line(M, t0 + 1.0, t1, -8)
    pad_track(M, t0, t1, -16, lp=2600)


def sec_ease(M):
    """4.5-7.0: kick + claps, off-beat hats, motif enters, typing, select ticks (musical), confirm."""
    t0, t1 = CUES['ease'], CUES['flip']
    kicks(M, t0, t1, -2.0)
    claps(M, t0, t1, -9)
    hats(M, t0, t1, 'off', -23)
    bass_line(M, t0, t1, -8)
    pad_track(M, t0, t1, -16, lp=2400)
    g = chord_at(t0 + 0.5)
    arp = CHORDS[g][2]
    M.mallet(t0, CHORDS[chord_at(t0)][2][2], -16, pan=-0.1, dly=-11)    # pickup
    M.mallet(t0 + 0.5, arp[3], -14, pan=0.15, dly=-11)                  # bar line (5.0)
    M.mallet(t0 + 0.5 + 3 * S16, arp[2], -16, pan=-0.05, dly=-11)
    keys(M, even(CUES['greet_keys']), gain=-28, weight=0.25, seed=40, pan=-0.1)
    for j, t in enumerate(CUES['select']):                             # list highlight: rising notes
        m = CHORDS[chord_at(t)][2][j % 5]
        M.mallet(t, m, -19, pan=-0.2 + 0.13 * j, bright=0.6, dur=0.35)
        M.fx.add(tick(5200.0 + 200 * j, 0.002), t, -32)
    tc = CUES['confirm']                                               # checkmark: two-tone blip
    M.music.add(pop(midi(86), 0.07, 0.02), tc, -19, pan=0.1)
    M.music.add(pop(midi(93), 0.12, 0.035), tc + 0.045, -20, pan=0.15)
    M.hall.add(pop(midi(93), 0.12, 0.035), tc + 0.045, -26)
    M.fx.add(rev_crash(0.45, 2.5, 35, hp=2500.0), t1 - 0.46, -24)


def sec_flip(M):
    """7.0 colour flip: kick + boom + soft cymbal. 7-11 build (pad filter opens), word + terminal typing."""
    t0, tr = CUES['flip'], CUES['reveal']
    M.kick(t0, 1.0, big=True, sc=0.0)
    M.kik.add(boom(66, 32, 1.4, 0.5), t0, -9)
    cy = crash(2.6, 0.9, 2500, 8500, seed=71)                          # soft (dark) cymbal
    M.fx.add(cy, t0, -15)
    M.hall.add(cy, t0, -22)
    M.stab(t0, CHORDS[chord_at(t0)][0], -11, adec=0.35, dur=0.8, f_hi=3500)
    M.bell(t0, 85, -23, pan=-0.2, dur=1.5)
    kicks(M, t0 + BEAT, tr, -1.5)
    claps(M, t0, tr, -9)
    hats(M, t0, tr, 'off', -22)
    bass_line(M, t0, tr, -7.5)
    for j, (a, b, nm) in enumerate(chord_segments(t0, tr)):            # the build: filter opens 7 -> 11
        u0, u1 = (a - t0) / (tr - t0), (b - t0) / (tr - t0)
        f0, f1 = 450 * (3200 / 450) ** u0, 450 * (3200 / 450) ** u1
        p = pad_sweep(CHORDS[nm][0], b - a, f0, f1, q=1.1, seed=60 + j, curve=1.0)
        M.pad.add(p, a, -15 + 2 * u0)
        M.hall.add(p, a, -23)
    keys(M, even(CUES['word_keys']), gain=-27, weight=0.3, seed=80, pan=0.1)
    keys(M, even(CUES['term_keys']), gain=-29, weight=0.2, seed=120, pan=-0.15)
    for j, t in enumerate(CUES['log_lines']):                          # new log line: tiny tick
        M.fx.add(haas(HAT_C[j % 8], 0.3), t, -29)
        M.fx.add(tick(6000.0, 0.002), t, -35, pan=0.3)
    M.fx.add(riser(0.98, 7, 69, seed=44, f_lo=600), tr - 1.0, -22)
    M.fx.add(whoosh(0.5 - 0.02, (300, 6000), (0.4, -0.2), q=1.5, expo_in=True, seed=37), tr - 0.5, -15)
    M.fx.add(rev_crash(0.42, 3.0, 32, hp=1800.0), tr - 0.02 - 0.42, -17)


def sec_demo(M):
    """11.0 reveal (soft hit), 11-16.5 full groove: kick, claps, 8th hats, bass, pad, motif, counter line."""
    t0, t1 = CUES['reveal'], CUES['zoom']
    M.kick(t0, 0.5, big=True, sc=0.0)
    M.kik.add(tr808(D1, 1.2, 12, 0.07, 0.5), t0, -7)
    cr = crash(1.8, 0.5, 3500, 11000, seed=29)
    M.fx.add(cr, t0, -17)
    M.hall.add(cr, t0, -23)
    M.clap(t0, -10, bursts=3, tail=0.12)
    M.stab(t0, CHORDS[chord_at(t0)][0], -10, adec=0.3, dur=0.7)
    M.bell(t0, 86, -20, pan=0.15)
    M.bell(t0, 81, -22, pan=-0.15)
    kicks(M, t0 + BEAT, t1, -1.0)
    claps(M, t0, t1, -8)
    hats(M, t0, t1, '8', -21)
    bass_line(M, t0, t1, -7)
    pad_track(M, t0, t1, -15, lp=2800)
    t_mot = CUES['zoom_peak'] - 0.9                                    # motif runs on into the zoom
    for k, tb in enumerate(grid(t0, t_mot, 4 * BEAT)):
        motif_bar(M, tb, 'AB'[k % 2], -12.5, t_stop=t_mot)
    for j, m in enumerate((83, 80, 81, 78)):                           # counter line, one note a bar-half
        M.bell(t0 + 2.0 + 1.0 * j, m, -25, pan=0.35 if j % 2 else -0.35, dur=1.6, index=0.8, dec=0.5)
    for t in CUES['ui_clicks']:
        M.fx.add(pop(2200.0, 0.02), t, -32, pan=0.3)


def sec_zoom(M):
    """16.5-18.9 zoom-out: rising filter sweep + riser, 16th hats into the peak; silence; 19.0 resolves."""
    t0, tp = CUES['zoom'], CUES['zoom_peak']
    kicks(M, t0, tp, -1.0)
    claps(M, t0, tp, -8)
    t16 = tp - 1.0 + 0.1                                               # 16ths for the last bar-half
    t16 = round(round(t16 / S16) * S16, 6)
    hats(M, t0, t16, '8', -21)
    hats(M, t16, tp, '16', -24, ramp=6)
    bass_line(M, t0, tp, -7)
    for j, (a, b, nm) in enumerate(chord_segments(t0, tp)):            # resonant filter rising
        u0, u1 = (a - t0) / (tp - t0), (b - t0) / (tp - t0)
        f0, f1 = 500 * (7000 / 500) ** u0, 500 * (7000 / 500) ** u1
        p = pad_sweep(CHORDS[nm][0], b - a, f0, f1, q=2.2, seed=90 + j, curve=1.0)
        M.pad.add(p, a, -15 + 3 * u0)
        M.hall.add(p, a, -22)
    rz = riser(tp - t0, semis=12, base=62, seed=45)
    M.fx.add(rz, t0, -14)
    M.fx.add(rev_crash(0.6, 3.0, 36, hp=1500.0), tp - 0.6, -15)


def sec_think(M):
    """19.0 resolve hit; 19-21.5 thinking: airier (drums low-passed in the master), pad forward."""
    t0, t1 = CUES['resolve'], CUES['think_end']
    M.kick(t0, 1.0, big=True, sc=0.0)
    M.kik.add(tr808(D1, 1.4, 7, 0.05, 0.6), t0, -6)
    cr = crash(2.2, 0.7, 4000, 12000, seed=33)
    M.fx.add(cr, t0, -17)
    M.hall.add(cr, t0, -21)
    M.stab(t0, CHORDS[chord_at(t0)][0], -10, adec=0.4, dur=0.9, f_hi=3500)
    M.clap(t0, -11, bursts=3, tail=0.15)
    for m, p, g in ((86, 0.2, -19), (90, -0.25, -21), (93, 0.0, -25)):
        M.bell(t0, m, g, pan=p, dur=2.0, index=1.0, dec=0.6)
    kicks(M, t0 + BEAT, t1, -4.5, sc=0.45)
    hats(M, t0, t1, '8', -25)
    bass_line(M, t0, t1, -8.5)
    for a, b, nm in chord_segments(t0, t1):
        p = pad(CHORDS[nm][0], b - a, 0.25, 0.08, 2600, seed=int(a * 10))
        M.pad.add(p, a, -12)
        M.hall.add(p, a, -16)
    n = ts(t1 - t0)
    tt = np.arange(n) / SR
    M.fx.add(air(t1 - t0, 52, 4000, 12000) * (np.sin(np.pi * tt / (t1 - t0)) ** 2)[:, None], t0, -30)
    for t, m, p in ((t0 + 0.75, 88, 0.4), (t0 + 1.25, 85, -0.4), (t0 + 1.75, 83, 0.2)):
        M.bell(t, m, -27, pan=p, dur=1.2, index=0.6, dec=0.4, hall=1)


def sec_timeline(M):
    """21.5-27: groove back, one soft marimba note on every beat (cards slide)."""
    t0, t1 = CUES['think_end'], CUES['build']
    kicks(M, t0, t1, -1.5)
    claps(M, t0, t1, -9)
    hats(M, t0, t1, '8', -22)
    bass_line(M, t0, t1, -7.5)
    pad_track(M, t0, t1, -15.5, lp=2800)
    tt = CUES['timeline_ticks']
    pat = [0, 1, 2, 3, 1, 2, 3, 4, 2, 3, 4, 3, 2, 1]
    for j, t in enumerate(tt if isinstance(tt, list) else grid(tt[0], tt[1], BEAT, incl=True)):
        m = CHORDS[chord_at(t)][2][pat[j % len(pat)]]
        M.mallet(t, m, -16, pan=-0.45 + 0.9 * (j % 6) / 5, bright=0.75, dur=0.45, dly=-14)


def split_hit(M, t, p):
    """Screen splits: kick + boom + clap + stab + bright burst; p = 0..1 intensity."""
    M.kick(t, 0.0 + 2.0 * p, big=True, sc=0.3)
    M.kik.add(boom(64, 34, 0.9, 0.3), t, -12 + 4 * p)
    M.clap(t, -8 + 2 * p, bursts=3, tail=0.10 + 0.05 * p)
    M.stab(t, CHORDS[chord_at(t)][0], -10 + 3 * p, adec=0.18 + 0.1 * p, dur=0.5, f_hi=3500 + 2000 * p)
    nb = int(0.18 * SR)
    M.fx.add(bq(noise(nb), 'highpass', 3000) * env_ad(nb, 0.0005, 0.03 + 0.02 * p), t, -16 + 5 * p)
    k = int(round(p * 2))
    M.bell(t, (92, 95, 97)[k], -24 + 3 * p, pan=(-0.3, 0.3, 0.0)[k], dur=1.2, index=1.0)


def sec_build(M):
    """27-33 momentum: motif back + counter bells, opens up, split hits, 16th hats, riser, snare roll."""
    t0, t1 = CUES['build'], CUES['cut']
    r0, r1 = CUES['riser2']
    sp = CUES['splits']
    cr = crash(1.8, 0.5, 3500, 11000, seed=37)
    M.fx.add(cr, t0, -20)
    M.hall.add(cr, t0, -25)
    kicks(M, t0, t1 - CUES['pre_cut_gap'], -1.0, skip=sp)
    claps(M, t0, r0, -8, skip=sp)
    hats(M, t0, CUES['hats16'], '8', -21)
    hats(M, CUES['hats16'], t1, '16', -24, ramp=5)
    bass_line(M, t0, t1, -7)
    pad_track(M, t0, r0, -15, lp=3200)
    for j, (a, b, nm) in enumerate(chord_segments(r0, t1)):
        p = pad_sweep(CHORDS[nm][0], b - a, 900, 7000, q=1.8, seed=120 + j, curve=1.5)
        M.pad.add(p, a, -14)
    for k, tb in enumerate(grid(t0, r0, 4 * BEAT)):
        motif_bar(M, tb, 'AB'[k % 2], -12.5 + 0.7 * k, bright=1.0 + 0.1 * k, t_stop=r0)
    for j, m in enumerate((90, 88)):                                   # counter bells until the splits
        M.bell(t0 + 1.0 * j, m, -25, pan=0.35 if j else -0.35, dur=1.2, index=0.9, dec=0.4)
    for p, t in zip((0.4, 0.7, 1.0), sp):
        split_hit(M, t, p)
    rl = r1 - r0 - CUES['pre_cut_gap']
    M.fx.add(riser(rl, 12, 62, seed=46), r0, -12)
    M.fx.add(rev_crash(0.7, 3.0, 38, hp=1500.0), r0 + rl - 0.7, -14)
    roll = grid(r0, r0 + 0.5, S8) + grid(r0 + 0.5, r1 - 0.1, S16)
    for j, t in enumerate(roll):
        g = -22 + 12 * j / max(len(roll) - 1, 1)
        sn = snare_sound(185 + 4 * j)
        M.drums.add(sn, t, g, pan=0.1)
        M.room.add(sn, t, g - 10)


def sec_cut(M):
    """33.0 a single deep hit, then almost nothing; typing 'Anthropic'."""
    t0 = CUES['cut']
    M.kick(t0, -1.0, big=True, sc=0.0)
    M.kik.add(tr808(D1, 1.2, 5, 0.05, 0.26), t0, -3)
    M.kik.add(boom(52, 30, 1.1, 0.24), t0, -7)
    lo = stab([38, 45, 50], dur=1.2, f_hi=900, f_lo=250, adec=0.35)
    M.music.add(lo, t0, -14)
    M.hall.add(lo, t0, -14)
    M.hall.add(crash(1.2, 0.3, 2500, 7000, seed=41), t0, -24)
    keys(M, even(CUES['name_keys']), gain=-24, weight=0.4, seed=160)
    ret = CUES['return']
    n = ts(ret - t0 - 0.3)
    tt = np.arange(n) / SR
    dr = pad(CHORDS['Dsus2'][0], ret - t0 - 0.3, 0.6, 0.2, 600, seed=7) * np.clip(tt / 0.8, 0, 1)[:, None]
    M.pad.add(dr, t0 + 0.3, -30)
    M.fx.add(rev_crash(0.45, 3.0, 39, hp=3000.0), ret - 0.46, -27)


def sec_return(M):
    """34.5-37: soft pulse (light kick, shaker every 0.25 s, bass, pad), word accents."""
    t0, t1 = CUES['return'], CUES['final']
    kicks(M, t0, t1, -8, sc=0.35)
    for k, t in enumerate(grid(t0, t1, S8)):
        M.drums.add(haas(shaker(k), 0.15 if k % 2 else -0.15), t, -19 if k % 2 == 0 else -22)
    bass_line(M, t0, t1, -10)
    pad_track(M, t0, t1, -15, lp=1300, att=0.2)
    for j, t in enumerate(CUES['words']):
        arp = CHORDS[chord_at(t)][2]
        for i, idx in enumerate(((1, 3), (2, 4), (0, 3), (1, 4))[j % 4]):
            M.mallet(t + 0.012 * i, arp[idx], -13, pan=-0.2 + 0.4 * i, bright=0.9, dur=0.7, dly=-12)
        M.bell(t, arp[(3, 4, 2, 4)[j % 4]] + 12, -26, pan=0.2 * (-1) ** j, dur=1.2, index=0.8)
        if abs(t / BEAT - round(t / BEAT)) > 1e-6:                      # off-beat word: soft thump
            M.kik.add(fade_edges(sine(95.0, 3600) * env_ad(3600, 0.001, 0.02), 0, 0.01), t, -16)
    M.fx.add(rev_crash(0.45, 2.5, 40, hp=2500.0), t1 - 0.47, -24)


def sec_final(M):
    """37.0: warm resolving D add9 + gentle hit, let it ring (the master fades 39.3-40)."""
    t0 = CUES['final']
    M.kick(t0, -3.0, big=True, sc=0.0)
    M.kik.add(tr808(D1, 2.8, 7, 0.05, 1.0), t0, -8)
    notes = CHORDS['Dadd9'][0]
    dur = DUR - t0
    n = ts(dur)
    tt = np.arange(n) / SR
    ch = pad([38] + notes, dur, att=0.02, rel=0.5, lp=2200, seed=80)
    ch *= (0.30 + 0.70 * np.exp(-tt / 0.9))[:, None]
    M.music.add(ch, t0, -9)
    M.hall.add(ch, t0, -14)
    for i, m in enumerate((62, 69, 74, 78, 81)):                       # rolled marimba chord
        M.mallet(t0 + 0.025 * i, m, -13, pan=-0.4 + 0.2 * i, bright=0.9, dur=1.4, room=-8)
    for m, p, g in ((86, 0.2, -18), (90, -0.25, -20), (93, 0.0, -24)):
        M.bell(t0, m, g, pan=p, dur=2.8, index=1.0, dec=0.8)
    cr = crash(2.8, 1.0, 3000, 9000, seed=43)
    M.fx.add(cr, t0, -21)
    M.hall.add(cr, t0, -24)


def render_all():
    M = Mix()
    for fn in (sec_intro, sec_drop, sec_ease, sec_flip, sec_demo, sec_zoom, sec_think,
               sec_timeline, sec_build, sec_cut, sec_return, sec_final):
        fn(M)
    return M


# =====================================================================================  master
WIDTH = 1.3
SAT = dbg(-10.0)
GLUE_THR, GLUE_RATIO = -12.0, 2.0
TARGET_LUFS = -14.0
CEIL_DB = -1.3
BUS_DB = dict(kik=-4.5, drums=4.0, bass=-10.0, music=6.5, pad=4.5, fx=3.0, room=3.0, hall=2.0, dly=4.0)
HP_HZ = dict(drums=150, music=150, pad=130, fx=140, dly=300)        # keep the low end for kick/bass
THINK_LP = 2200.0


def arc_env():
    """Pre-master section levels (dB) - the dramatic arc; hits stay at 0 dB."""
    c = CUES
    pts = [(0, 0), (c['ease'] + 0.05, 0), (c['ease'] + 0.25, -1.0), (c['flip'] - 0.02, -1.0), (c['flip'], -0.5),
           (c['reveal'] - 0.02, -0.5), (c['reveal'], 0), (c['zoom'], 0), (c['zoom_peak'], 0.5),
           (c['resolve'], 0), (c['resolve'] + 0.4, -1.5), (c['think_end'] - 0.05, -1.5), (c['think_end'], -1.0),
           (c['build'], -1.0), (c['cut'] - c['pre_cut_gap'], 0.5), (c['cut'], 0), (DUR, 0)]
    t = np.arange(N) / SR
    return dbg(np.interp(t, [a for a, _ in pts], [b for _, b in pts]))


def window_env(a, b, ramp):
    t = np.arange(N) / SR
    return np.clip((t - a) / ramp + 1, 0, 1) * np.clip((b - t) / ramp + 1, 0, 1)


def sidechain_env(kicks_, tau=0.09, att=0.003):
    g = np.ones(N)
    L = int(0.8 * SR)
    for t0, d in kicks_:
        if d <= 0:
            continue
        s0 = ts(t0) - int(att * SR)
        a, b = max(s0, 0), min(s0 + L, N)
        tt = (np.arange(a, b) - s0) / SR
        dip = d * np.where(tt < att, tt / att, np.exp(-(tt - att) / tau))
        g[a:b] = np.minimum(g[a:b], 1 - dip)
    return g


def make_ir(dur, decay, hp=200, lp=9000, seed=7, predelay=0.012):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    ir = bq(bq(r.standard_normal((n, 2)) * np.exp(-t / decay)[:, None], 'highpass', hp), 'lowpass', lp)
    w = np.clip(t / dur, 0, 1)[:, None]
    ir = ir * (1 - w) + bq(ir, 'lowpass', 2500) * w
    ir = np.concatenate([np.zeros((int(predelay * SR), 2)), ir])
    return ir / np.sqrt(np.sum(ir ** 2) / 2)


def reverb_segmented(x, ir):
    """Convolve each region between hard cuts separately, so tails stop dead at every cut."""
    out = np.zeros_like(x)
    edges = [0] + [g for g, _ in CUT_S] + [N]
    starts = [0] + [g1 for _, g1 in CUT_S]
    for a, b in zip(starts, edges[1:]):
        if b <= a:
            continue
        for c in range(2):
            out[a:b, c] = signal.fftconvolve(x[a:b, c], ir[:, c])[:b - a]
        f = min(b - a, int(0.003 * SR))
        out[b - f:b] *= np.linspace(1, 0, f)[:, None]
    return out


def pingpong(x, delay_s, fb=0.38, taps=5, lp=3200.0):
    out = np.zeros_like(x)
    d = ts(delay_s)
    src = x.mean(axis=1)
    for k in range(1, taps + 1):
        src = bq(src, 'lowpass', lp)
        if d * k >= N:
            break
        out[d * k:, (k - 1) % 2] += src[:N - d * k] * fb ** (k - 1)
    return out


def widen(x, w):
    mid, side = (x[:, 0] + x[:, 1]) / 2, (x[:, 0] - x[:, 1]) / 2 * w
    return np.stack([mid + side, mid - side], -1)


def gap_env(fade_out=0.003, fade_in=0.0005):
    e = np.ones(N)
    for g0, g1 in CUT_S:
        fo, fi = int(fade_out * SR), int(fade_in * SR)
        e[g0:g1] = 0.0
        e[g0 - fo:g0] *= np.linspace(1, 0, fo)
        if fi:
            e[g1:g1 + fi] *= np.linspace(0, 1, fi)
    return e[:, None]


def k_weight(x):
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = np.tan(np.pi * f0 / SR)
    Vh = 10 ** (G / 20)
    Vb = Vh ** 0.4996667741545416
    a0 = 1 + K / Q + K * K
    b1 = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]
    a1 = [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    f0, Q = 38.13547087602444, 0.5003270373238773
    K = np.tan(np.pi * f0 / SR)
    a2 = [1, 2 * (K * K - 1) / (1 + K / Q + K * K), (1 - K / Q + K * K) / (1 + K / Q + K * K)]
    return signal.lfilter([1, -2, 1], a2, signal.lfilter(b1, a1, x, axis=0), axis=0)


def lufs(x):
    """ITU-R BS.1770-4 integrated loudness (gated)."""
    y = k_weight(x)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    p = np.cumsum(np.concatenate([np.zeros((1, 2)), y ** 2]), axis=0)
    st = np.arange(0, len(y) - blk + 1, hop)
    zs = ((p[st + blk] - p[st]) / blk).sum(axis=1)
    zs = zs[-0.691 + 10 * np.log10(zs + 1e-12) > -70]
    rel = -0.691 + 10 * np.log10(zs.mean()) - 10
    zs = zs[-0.691 + 10 * np.log10(zs + 1e-12) > rel]
    return -0.691 + 10 * np.log10(zs.mean())


def loud_span(x, a, b):
    """Ungated K-weighted loudness of a time span (LUFS-like)."""
    y = k_weight(x)[ts(a):ts(b)]
    return -0.691 + 10 * np.log10(np.mean(y ** 2, axis=0).sum() + 1e-12)


def true_peak(x):
    return np.abs(signal.resample_poly(x, 4, 1, axis=0)).max()


def glue(x, thr_db=-12.0, ratio=2.0, att=0.010, rel=0.150):
    det = np.sqrt(uniform_filter1d(np.max(x ** 2, axis=1), int(0.005 * SR)))
    gr_t = np.maximum(20 * np.log10(det + 1e-9) - thr_db, 0) * (1 - 1 / ratio)
    aa, ra = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))
    gr = np.empty(N)
    s = 0.0
    for i, v in enumerate(gr_t.tolist()):
        s = aa * s + (1 - aa) * v if v > s else ra * s + (1 - ra) * v
        gr[i] = s
    return x * dbg(-gr)[:, None], gr.max()


def soft_clip(x, k=0.8):
    up = signal.resample_poly(x, 2, 1, axis=0)
    a = np.abs(up)
    y = np.where(a <= k, a, k + (1 - k) * np.tanh((a - k) / (1 - k)))
    return signal.resample_poly(np.sign(up) * y, 1, 2, axis=0)[:len(x)]


def limiter(x, ceil_db=-1.3, look=0.0015, rel=0.08):
    ceil = dbg(ceil_db)
    up = np.abs(signal.resample_poly(x, 4, 1, axis=0))
    pk = up.max(axis=1)[:4 * len(x)].reshape(-1, 4).max(axis=1)
    g_raw = np.minimum(1.0, ceil / (pk + 1e-12))
    L = int(look * SR)
    g = uniform_filter1d(minimum_filter1d(g_raw, 2 * L + 1), L)
    rc = 1 - np.exp(-1 / (rel * SR))
    out = np.empty(len(x))
    s = 1.0
    for i, gi in enumerate(g.tolist()):
        s = min(gi, s + (1 - s) * rc)
        out[i] = s
    y = x * out[:, None]
    tp = true_peak(y)
    if tp > ceil:
        y *= ceil / tp
    limiter.gain = out
    return y


def mixdown(M):
    for k, g in BUS_DB.items():
        getattr(M, k).x *= dbg(g)
    for k, f in HP_HZ.items():
        getattr(M, k).x = bq(getattr(M, k).x, 'highpass', f)
    # thinking (19-21.5): drums + mallets low-passed (blend), pad forward
    w = window_env(CUES['resolve'] + 0.05, CUES['think_end'] - 0.08, 0.12)[:, None]
    for k in ('drums', 'music', 'dly'):
        x = getattr(M, k).x
        getattr(M, k).x = x + (bq(x, 'lowpass', THINK_LP) - x) * w * 0.85
    # zoom-out: mallets + delay thin out progressively (high-pass blend) as the sweep rises
    t = np.arange(N) / SR
    u = (np.clip((t - CUES['zoom']) / (CUES['zoom_peak'] - CUES['zoom']), 0, 1) ** 1.5
         * (t < CUES['zoom_peak']))[:, None]
    for k in ('music', 'dly'):
        x = getattr(M, k).x
        getattr(M, k).x = x + (bq(x, 'highpass', 900) - x) * u * 0.8
    sc = sidechain_env(M.kicks)[:, None]
    sc_soft = 1 - 0.35 * (1 - sc)
    low = M.kik.x + M.bass.x * sc
    sat = bq(bq(np.tanh(3.0 * low), 'highpass', 90), 'lowpass', 1200)
    dly = pingpong(M.dly.x, 3 * S16)
    wide = widen(M.drums.x + M.music.x * sc_soft + M.pad.x * sc + M.fx.x + dly * sc_soft, WIDTH)
    dry = low + SAT * sat + wide
    wet = reverb_segmented(M.room.x, make_ir(0.9, 0.18, 300, 8000, seed=3))
    wet += reverb_segmented(M.hall.x, make_ir(2.8, 0.55, 250, 7000, seed=4, predelay=0.025)) * sc_soft
    wet = widen(wet, WIDTH)
    mix = (dry + wet) * gap_env() * arc_env()[:, None]
    mix = bq(mix, 'highpass', 25)
    mix -= mix.mean(axis=0)
    return mix, M


def post(y):
    """After the limiter (gain can only go down): exact gaps, the soft-return trim, the final fade."""
    y = y * gap_env(0.002, 0.0005)
    lm = loud_span(y, CUES['reveal'] + 0.5, CUES['zoom'])
    lr = loud_span(y, CUES['return'], CUES['final'])
    trim = min(0.0, CUES['return_db'] - (lr - lm))
    t = np.arange(N) / SR
    w = np.clip((t - (CUES['return'] - 0.05)) / 0.05, 0, 1) * np.clip((CUES['final'] - t) / 0.02, 0, 1)
    y = y * (1 + (dbg(trim) - 1) * w)[:, None]
    f0, f1 = CUES['fade']
    u = np.clip((t - f0) / (f1 - f0), 0, 1)
    y = y * ((0.5 + 0.5 * np.cos(np.pi * u)) ** 2)[:, None]
    y[-1] = 0.0
    return y, trim


def master(mix):
    mix = mix / np.abs(mix).max()
    drive = 0.0
    for it in range(8):
        y = mix * dbg(-6 + drive)
        y, gr = glue(y, GLUE_THR, GLUE_RATIO)
        y = soft_clip(y * dbg(1.0), 0.8)
        y = limiter(y, CEIL_DB)
        y, trim = post(y)
        L = lufs(y)
        print(f'  master pass {it}: drive {drive:+.2f} dB  glue GR max {gr:.1f} dB  return trim {trim:+.1f} dB'
              f'  {L:.2f} LUFS')
        if abs(L - TARGET_LUFS) < 0.1:
            break
        drive += (TARGET_LUFS - L) * 0.9
    gdb = -20 * np.log10(limiter.gain)
    hits = [CUES['drop'], CUES['flip'], CUES['reveal'], CUES['resolve']] + CUES['splits'] + [CUES['cut'], CUES['final']]
    print('  limiter GR at hits (dB): ' + '  '.join(f'{h:g}:{gdb[ts(h):ts(h) + 2400].max():.1f}' for h in hits))
    return y


# =====================================================================================  self-check
def spectral_flux(mono, n_fft=1024, hop=96, a=None, b=None):
    """Log-magnitude spectral flux; frame i is centred on sample a_s + i*hop. Returns (times, flux)."""
    a_s = 0 if a is None else max(ts(a), 0)
    b_s = len(mono) if b is None else min(ts(b), len(mono))
    x = np.concatenate([np.zeros(n_fft // 2), mono, np.zeros(n_fft)])
    win = np.hanning(n_fft)
    frames = np.lib.stride_tricks.sliding_window_view(x, n_fft)[a_s:b_s:hop]
    mag = np.empty((len(frames), n_fft // 2 + 1), np.float32)
    for c in range(0, len(frames), 2048):
        mag[c:c + 2048] = np.log1p(1000 * np.abs(np.fft.rfft(frames[c:c + 2048] * win, axis=1)))
    flux = np.concatenate([[0.0], np.maximum(np.diff(mag, axis=0), 0).sum(axis=1)])
    return (a_s + np.arange(len(flux)) * hop) / SR, flux


def selfcheck(path=OUT):
    sr, d = wavfile.read(path)
    x = d.astype(float) / 32768.0
    print(f'\n== SELF-CHECK  {path}')
    print(f'  format: {sr} Hz, {x.shape[1]} ch, {d.dtype} ({d.dtype.itemsize * 8}-bit), '
          f'{len(x)} samples = {len(x) / sr:.4f} s')
    print(f'  sample peak {20 * np.log10(np.abs(x).max()):.2f} dBFS   true peak (4x) {20 * np.log10(true_peak(x)):.2f} dBTP'
          f'   integrated {lufs(x):.2f} LUFS (BS.1770, own meter)')
    try:
        ff = 'ffmpeg'                                   # ffmpeg on PATH
        r = subprocess.run([str(ff), '-hide_banner', '-nostats', '-i', str(path), '-af', 'ebur128=peak=true',
                            '-f', 'null', '-'], capture_output=True, text=True, timeout=120)
        tail = r.stderr[r.stderr.rfind('Summary:'):]
        vals = {k: ln.split(':')[1].strip() for ln in tail.splitlines() for k in ('I', 'LRA', 'Peak')
                if ln.strip().startswith(k + ':')}
        print(f'  ffmpeg ebur128: I = {vals.get("I")}, LRA = {vals.get("LRA")}, true peak = {vals.get("Peak")}')
    except Exception as e:                                   # noqa: BLE001
        print(f'  ffmpeg ebur128 not available ({type(e).__name__})')
    secs = [('intro 0-2.5', 0, 2.5), ('montage 2.5-4.5', 2.5, 4.5), ('ease 4.5-7', 4.5, 7), ('build 7-11', 7, 11),
            ('demo 11-16.5', 11, 16.5), ('zoom 16.5-18.9', 16.5, 18.9), ('think 19-21.5', 19, 21.5),
            ('timeline 21.5-27', 21.5, 27), ('momentum 27-33', 27, 33), ('cut 33.1-34.5', 33.1, 34.5),
            ('return 34.5-37', 34.5, 37), ('final 37-39.3', 37, 39.3)]
    print('  section loudness (ungated K-weighted): ' + ' | '.join(f'{n} {loud_span(x, a, b):.1f}' for n, a, b in secs))
    print(f'  return vs demo groove: {loud_span(x, 34.5, 37) - loud_span(x, 11.5, 16.5):+.1f} dB '
          f'(target {CUES["return_db"]:+.1f})')
    mono = x.mean(axis=1)
    # global onset list (strongest spectral-flux peaks, 2 ms hop)
    tg, fg = spectral_flux(mono, 1024, 96)
    loc = (fg == maximum_filter1d(fg, 51)) & (fg > np.median(fg) * 4)
    top = np.argsort(fg * loc)[::-1][:14]
    print('  14 strongest onsets (s): ' + ' '.join(f'{tg[i]:.3f}' for i in sorted(top)))
    main = [CUES['drop'], CUES['flip'], CUES['reveal'], CUES['resolve'], CUES['splits'][0], CUES['cut'], CUES['final']]
    extra = CUES['splits'][1:]
    print('  onset check (spectral flux, n_fft 512, hop 0.5 ms, search +-40 ms):')
    worst = 0.0
    for c in main + extra:
        tl, fl = spectral_flux(mono, 512, 24, c - 0.04, c + 0.04)
        i = int(np.argmax(fl))
        if 0 < i < len(fl) - 1:                                  # parabolic refine
            den = fl[i - 1] - 2 * fl[i] + fl[i + 1]
            di = 0.5 * (fl[i - 1] - fl[i + 1]) / den if den != 0 else 0.0
        else:
            di = 0.0
        t_on = tl[i] + di * 24 / SR
        env = maximum_filter1d(np.abs(mono[ts(c - 0.04):ts(c + 0.04)]), 48)
        t_env = c - 0.04 + int(np.argmax(np.diff(uniform_filter1d(env, 96)))) / SR
        ratio = fl[i] / (np.median(fg) + 1e-9)
        if c in main:
            worst = max(worst, abs(t_on - c))
        print(f'    {c:6.2f}s{"" if c in main else " (extra)"}: flux onset {t_on:7.3f} ({1000 * (t_on - c):+5.1f} ms), '
              f'envelope rise {t_env:7.3f} ({1000 * (t_env - c):+5.1f} ms), strength {ratio:5.1f}x median')
    print(f'  worst main-hit offset: {1000 * worst:.1f} ms  ->  {"PASS" if worst <= 0.010 else "FAIL"} (+-10 ms)')
    print('  RMS over time (dBFS, 0.5 s windows; # = 2 dB above -60):')
    w = ts(0.5)
    rows = []
    for k in range(int(len(x) / w)):
        seg = x[k * w:(k + 1) * w]
        r = 10 * np.log10(np.mean(seg ** 2) + 1e-12)
        rows.append(f'{k * 0.5:5.1f} {r:6.1f} {"#" * max(0, int((r + 60) / 2)):<26}')
    half = (len(rows) + 1) // 2
    for i in range(half):
        print('    ' + rows[i] + ('   ' + rows[i + half] if i + half < len(rows) else ''))
    fine = [(t0, 10 * np.log10(np.mean(x[ts(t0):ts(t0 + 0.1)] ** 2) + 1e-12)) for t0 in np.arange(32.5, 35.0, 0.1)]
    print('  around the 33.0 cut (0.1 s RMS dBFS): ' + ' '.join(f'{t0:.1f}:{r:.0f}' for t0, r in fine))


def main():
    M = render_all()
    mix, M = mixdown(M)
    y = master(mix)
    out = np.round(np.clip(y, -1, 1) * 32767).astype(np.int16)
    assert out.shape == (N, 2)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(OUT, SR, out)
    print(f'wrote {OUT}  ({N} samples, {N / SR:.3f} s)')
    if '--no-check' not in sys.argv:
        selfcheck(OUT)


if __name__ == '__main__':
    main()
