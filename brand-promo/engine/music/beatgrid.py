"""Measure the beat grid of an existing track: tempo (BPM), first beat B0, bar downbeat BAR0, loudness per bar (to find quiet sections / drop points).
    python music/beatgrid.py audio/bgm.wav        (convert mp3/m4a to wav first: ffmpeg -i bgm.mp3 -ar 48000 audio/bgm.wav)
Put the results into BPM / B0 / BAR0 in film/core.js and place every hard cut on the 16th-note grid.
Verified on the GPT brand film's original track: 120 BPM, B0 = 0.174, downbeats 2.674 + 2n.
"""
import sys
import numpy as np
import scipy.io.wavfile as wf
import scipy.signal as ss


def load(p):
    sr, x = wf.read(p)
    x = x.astype(np.float32)
    if x.ndim > 1: x = x.mean(1)
    return sr, x / (np.abs(x).max() + 1e-9)


def onset_env(x, sr, hop=120, lo=None, hi=None, nper=1024):
    f, t, Z = ss.stft(x, sr, nperseg=nper, noverlap=nper - hop)
    S = np.abs(Z)
    if lo is not None: S = S[(f >= lo) & (f < hi)]
    L = np.log1p(S * 50)
    d = np.maximum(0, np.diff(L, axis=1)).sum(0)
    d = np.concatenate([[0], d])                      # d[i] = rise INTO frame i
    d = d - ss.medfilt(d, 31)
    return np.maximum(d, 0), sr / hop


def main(p):
    sr, x = load(p)
    env, fr = onset_env(x, sr)
    # tempo: autocorrelation peak between 80 and 170 BPM
    ac = np.correlate(env, env, 'full')[len(env) - 1:]
    lags = np.arange(len(ac)) / fr
    bpms = 60 / lags[1:]; acs = ac[1:]
    m = (bpms > 80) & (bpms < 170)
    bpm = bpms[m][np.argmax(acs[m])]
    for cand in (120, 100, 128, 90, 140, 110, 130, 150, 160):          # snap to a round tempo if within 1 %
        if abs(bpm - cand) / cand < 0.01: bpm = float(cand)
    beat = 60 / bpm
    # phase: shift that collects the most onset energy on the beat grid
    tt = np.arange(len(env)) / fr
    best, b0 = -1, 0
    for ph in np.arange(0, beat, 0.002):
        k = np.round((np.arange(ph, tt[-1], beat)) * fr).astype(int); k = k[k < len(env)]
        sc = env[k].sum()
        if sc > best: best, b0 = sc, ph
    # downbeat: sections change on bar lines — pick the beat (of 4) where per-beat loudness jumps the most
    nb = int((len(x) / sr - b0) / beat)
    rms = np.array([20 * np.log10(np.sqrt((x[int((b0 + k * beat) * sr):int((b0 + (k + 1) * beat) * sr)] ** 2).mean()) + 1e-9) for k in range(nb)])
    nov = np.abs(np.diff(rms, prepend=rms[0]))
    sums = [nov[j::4].sum() for j in range(4)]
    bar0 = b0 + int(np.argmax(sums)) * beat
    print(f'BPM {bpm:.2f}   beat {beat:.4f} s   B0 (first beat) {b0:.3f} s   BAR0 (a bar downbeat) {bar0 % (4 * beat):.3f} s  (bars every {4 * beat:.3f} s)')
    print(f'duration {len(x) / sr:.2f} s')
    print('per-bar loudness (dB RMS) — quiet bars are where the music breathes (good for a quote / a pause):')
    r = lambda s: 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9)
    t = bar0 % (4 * beat); rows = []
    if t > 0.05: rows.append(f'  0.000–{t:6.3f}  {r(x[:int(t * sr)]):6.1f}  (pickup)')
    while t < len(x) / sr - 0.2:
        a, b = int(t * sr), int(min(len(x), (t + 4 * beat) * sr))
        rows.append(f'  {t:6.3f}–{t + 4 * beat:6.3f}  {r(x[a:b]):6.1f}')
        t += 4 * beat
    print('\n'.join(rows))


if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__); sys.exit(64)
    main(sys.argv[1])
