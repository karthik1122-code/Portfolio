"""Scores the films. Everything is synthesised here: no samples, nothing licensed.
python3 video/sound.py <slug> out.wav"""
import sys
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt
from scipy.io import wavfile

SR = 48000
R = np.random.default_rng(7)


class Mix:
    def __init__(self, dur):
        self.n = int(dur * SR); self.dry = np.zeros((self.n + SR * 4, 2)); self.wet = np.zeros_like(self.dry)

    def add(self, t, x, vol=1.0, pan=0.0, wet=0.25):
        i = int(max(0, t) * SR); x = np.asarray(x) * vol; m = min(len(x), len(self.dry) - i)
        if m <= 0: return
        st = np.stack([x[:m] * np.cos((pan + 1) * np.pi / 4), x[:m] * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2 if x.ndim == 1 else x[:m]
        self.dry[i:i + m] += st; self.wet[i:i + m] += st * wet

    def cut(self, a, b, fade=0.03):
        """Silence, the way a power cut is silent: reverb and all."""
        self.cuts = getattr(self, 'cuts', []) + [(a, b, fade)]

    def master(self, room=1.6, bright=5200):
        t = np.arange(int(room * 2 * SR)) / SR; ir = R.normal(size=(len(t), 2)) * np.exp(-t * 6.9 / room)[:, None]; ir = sosfilt(butter(1, bright, output='sos', fs=SR), ir, axis=0); ir = sosfilt(butter(2, 220, 'high', output='sos', fs=SR), ir, axis=0); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
        out = self.dry + np.stack([fftconvolve(self.wet[:, c], ir[:, c])[:len(self.wet)] for c in (0, 1)], 1) * .9
        for a, b, f in getattr(self, 'cuts', []):
            g = np.ones(len(out)); i, j, k = int(a * SR), int(b * SR), int(f * SR); g[i:i + k] = np.linspace(1, 0, k); g[i + k:j] = 0; out *= g[:, None]
        out = out[:self.n]; out = np.tanh(out / np.abs(out).max() * 1.5) / np.tanh(1.5); k = int(.9 * SR); out[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5
        return out * .89


def T(d): return np.arange(int(d * SR)) / SR
def hz(n): return 440 * 2 ** ((n - 69) / 12)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, min(hi, SR * .45)], 'band', output='sos', fs=SR), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, output='sos', fs=SR), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', output='sos', fs=SR), x)
def noise(n): return R.normal(size=n) * .35
def env(d, a=.005, k=6): t = T(d); return np.minimum(1, t / a) * np.exp(-t * k / d)


def sweep(d, f0, f1, q=.5, peak=.55):
    """Air moving past: noise through a band that glides, swelling and leaving."""
    n = int(d * SR); x = noise(n); out = np.zeros(n); B = 960; z = None
    for i in range(0, n, B):
        f = f0 * (f1 / f0) ** (i / n); sos = butter(1, [f * (1 - q / 2), min(f * (1 + q / 2), SR * .45)], 'band', output='sos', fs=SR)
        if z is None: z = np.zeros((sos.shape[0], 2))
        out[i:i + B], z = sosfilt(sos, x[i:i + B], zi=z)
    u = np.linspace(0, 1, n); g = np.where(u < peak, (u / peak) ** 2.2, ((1 - u) / (1 - peak)) ** 1.6); return out * g * 2.4


def click(f=3200, d=.018): t = T(d); return (np.sin(2 * np.pi * f * t) * .5 + noise(len(t))) * np.exp(-t * 320)
def key(f=1): t = T(.05); return bp(noise(len(t)), 1500 * f, 5200 * f) * np.exp(-t * 140) * 1.6 + np.sin(2 * np.pi * 210 * f * t) * np.exp(-t * 120) * .5
def pop(f=520, d=.09): t = T(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.4 * np.exp(-t * 60))) / SR) * np.exp(-t * 42)
def thud(f=52, d=.7, hit=1): t = T(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * np.exp(-t * 38))) / SR) * np.exp(-t * 7) + hit * lp(noise(len(t)), 900) * np.exp(-t * 60)
def bell(f, d=1.8, m=3.5, i=1.6): t = T(d); return np.sin(2 * np.pi * f * t + i * np.exp(-t * 5) * np.sin(2 * np.pi * f * m * t)) * np.exp(-t * 3.4 / d * 1.5) * np.minimum(1, t / .003)
def mallet(f, d=.7): t = T(d); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22) + .12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 50)) * np.exp(-t * 7) * np.minimum(1, t / .002)
def felt(f, d=2.6): t = T(d); return sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t * (1.5 + k * 1.1)) / k ** 1.7 for k in range(1, 7)) * np.minimum(1, t / .008) + lp(noise(len(t)), 700) * np.exp(-t * 60) * .25
def pluck(f, d=.5): t = T(d); return lp(sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2, 3, 4, 5)), 2600) * np.exp(-t * 11) * np.minimum(1, t / .002)
def square(f, d, duty=.5): t = T(d); return np.where((t * f) % 1 < duty, 1, -1) * .5 * np.minimum(1, (d - t) / .01) * np.exp(-t * 3)
def coin(f=1, d=1.4): t = T(d); return sum(np.sin(2 * np.pi * h * f * t) * np.exp(-t * k) * a for h, k, a in ((2093, 4, 1), (3322, 5.5, .7), (5274, 8, .5), (7480, 13, .35), (9870, 20, .2))) * np.minimum(1, t / .001) * .5
def paper(d=.35, f=1): n = int(d * SR); g = np.repeat(R.random(n // 220 + 1) ** 3, 220)[:n]; u = np.linspace(0, 1, n); return hp(noise(n), 1800 * f) * g * np.sin(np.pi * u) ** .6 * 1.7
def bass(f, d): t = T(d); return np.tanh(1.6 * np.sin(2 * np.pi * f * t)) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .12) * .6


def pad(notes, d, bright=900, a=1.2, wide=.004):
    t = T(d); out = np.zeros((len(t), 2))
    for n in notes:
        for c, s in ((0, -1), (1, 1), (0, .4), (1, -.5)):
            f = hz(n) * (1 + s * wide); ph = R.random(); out[:, c] += ((t * f + ph) % 1 * 2 - 1) * .5
    out = sosfilt(butter(3, bright, output='sos', fs=SR), out, axis=0); return out * (np.minimum(1, t / a) * np.minimum(1, (d - t) / min(a, d / 3)))[:, None] / len(notes) * .8


def chords(m, prog, start, end, step, vol, bright=900, wet=.35):
    t, i = start, 0
    while t < end: m.add(t, pad(prog[i % len(prog)], min(step + .9, end - t + .9), bright, min(1.1, step * .4)), 1, wet=wet) if vol == 1 else m.add(t, pad(prog[i % len(prog)], min(step + .9, end - t + .9), bright, min(1.1, step * .4)) * vol, 1, wet=wet); t += step; i += 1


def typed(m, t, n, rate, vol=.12, f=1, pan=0):
    for i in range(n): m.add(t + i * rate, key(f * (.9 + .2 * R.random())), vol * (.7 + .5 * R.random()), pan, .08)


def signoff():
    m = Mix(25.2); P = [[38, 50, 57, 60, 65], [34, 46, 53, 58, 62], [41, 48, 53, 57, 60], [36, 48, 55, 58, 62]]
    chords(m, P, 0, 15.4, 2.6, .5, 620); chords(m, [[43, 50, 58, 62, 67]], 16.0, 18.2, 2.2, .5, 2400); chords(m, [P[1], P[2], P[0]], 18.1, 25, 2.3, .55, 1100)
    for i in range(int(13.4 / .2727)): t = 1.9 + i * .2727; m.add(t, pluck(hz([62, 65, 69, 65, 60, 65, 69, 72][i % 8] + (0 if (i // 16) % 2 else -2)), .35), .055 * min(1, i / 8), .5 * np.sin(i), .5) if t < 14.2 else None
    typed(m, .3, 20, .035, .05, 1.6)
    for t, f in ((2.2, 74), (2.97, 77)): m.add(t, sweep(.4, 500, 2600), .3, 0); m.add(t, bell(hz(f), 1), .11)
    m.add(3.6, sweep(.4, 500, 2600), .3); m.add(4.45, thud(70, .5), .5); m.add(4.45, sum(np.sin(2 * np.pi * f * T(.35)) for f in (155, 164, 233)) * env(.35, .002, 7), .16)
    for i in range(60): m.add(4.5 + R.random() ** 1.6 * .8, click(3000 + 4000 * R.random()), .06, R.uniform(-.6, .6), .4)
    m.add(5.0, sweep(.45, 400, 2400), .32); m.add(5.4, bell(hz(69), 1.6), .16); m.add(5.7, sweep(1.4, 180, 900, .7, .8), .4); m.add(7.1, sweep(.75, 300, 6000, .8, .7), .6); m.add(7.75, thud(44, 1.1), .7); m.add(7.8, bell(hz(74), 2.4), .16); m.add(8.1, bell(hz(81), 2.4), .1)
    m.add(9.25, sweep(.8, 5000, 300, .8, .4), .5); m.add(11.45, sweep(.7, 300, 1800, .6), .35); m.add(11.95, bell(hz(65), 1.4), .12); m.add(13.3, sweep(1.0, 200, 3000, .8, .85), .5); m.add(14.25, thud(48, .6), .4)
    m.add(14.5, sweep(.9, 900, 500, .3), .1); m.add(15.4, key(.8), .6); m.add(15.42, thud(40, 1.6), 1.0); m.add(15.42, sweep(1.3, 600, 9000, 1.1, .35), .9)
    for i, n in enumerate((62, 69, 74, 78, 81, 86)): m.add(15.5 + i * .05, bell(hz(n), 2.6), .1, (-1) ** i * .5, .7)
    for i in range(5): m.add(16.45 + i * .16, thud(130, .14), .4, (i - 2) / 4); m.add(16.45 + i * .16, bell(hz([62, 67, 70, 74, 79][i]), 1.1), .11, (i - 2) / 4, .4)
    m.add(18.0, sweep(.7, 3000, 200, .8, .3), .5)
    for i in range(44): m.add(18.35 + (i % 11) * .025 + (i // 11) * .02, pop(500 + 12 * i, .05), .05, (i % 11 - 5) / 7)
    for i in range(37): m.add(19.95 + (i % 11) * .032 + R.random() * .06, click(1800 - i * 12), .16, (i % 11 - 5) / 7)
    for i in range(7): m.add(21.2 + i * .055, bell(hz([62, 65, 69, 74, 77, 81, 86][i]), 1.6), .09, (i - 3) / 5, .6)
    m.add(22.3, sweep(.9, 400, 4000, .8, .7), .45); m.add(23.05, thud(42, 1.2), .6); m.add(23.05, bell(hz(74), 3), .18, 0, .7); m.add(23.3, bell(hz(81), 3), .12, .2, .7); return m.master(2.2)


def kvstore():
    m = Mix(26.4); cut, T0, U, V, P = 6.19, 10.29, 14.39, 17.54, 21.24; s = .118; A = [69, 72, 76, 81, 76, 72, 67, 71, 74, 79, 74, 71, 65, 69, 72, 77, 72, 69, 64, 68, 71, 76, 71, 68]
    def tune(a, b, vol=.06, up=0):
        i = 0
        while a + i * s < b:
            t = a + i * s; m.add(t, square(hz(A[i % 24] + up), .11, .25), vol, .35 * (-1) ** i, .12)
            if i % 6 == 0: m.add(t, square(hz([45, 43, 41, 40][(i // 6) % 4]), .5, .5), vol * 1.7, 0, .05)
            if i % 4 == 2: m.add(t, hp(noise(1600), 5000) * np.linspace(1, 0, 1600) ** 3, vol * 3.2, 0, .05)
            i += 1
    tune(.55, cut - .02); tune(T0, P + 1.5); typed(m, 1.15, 19, .055, .3, 1.1)
    for i in range(6): m.add(3.05 + i * .034, square(300 + i * 90, .03), .14)
    typed(m, 3.65, 21, .1, .25, 1.15)
    for t in (4.1, 4.7, 5.2): m.add(t, square(1320, .05), .12); m.add(t + .05, square(1760, .08), .12)
    for t in (cut - .62, cut - .24): m.add(t, hp(noise(3000), 2500) * np.linspace(1, 0, 3000) ** 2, .7)
    m.cut(cut + .5, cut + 1.02, .05); zap = T(.5); m.add(cut, np.sin(2 * np.pi * np.cumsum(9000 * np.exp(-zap * 9) + 60) / SR) * np.exp(-zap * 6), .4); m.add(cut, thud(60, .4), .9)
    typed(m, cut + 1.3, 10, .06, .3); typed(m, cut + 2.6, 9, .06, .3)
    on = cut + 3.7; m.add(on, thud(70, .5), .8); m.add(on + .2, hp(noise(9000), 1500) * np.linspace(1, 0, 9000), .5); z = T(.6); m.add(on, np.sin(2 * np.pi * np.cumsum(60 + 8000 * (1 - np.exp(-z * 5))) / SR) * np.exp(-z * 7), .16)
    for i in range(20): m.add(T0 + .3 + i * .045, square(400 + i * 40, .03), .12)
    m.add(T0 + .95, square(220, .16), .22); m.add(T0 + 1.1, square(165, .22), .22)
    for i in range(3): m.add(T0 + 2.45 + i * .22, square(hz([72, 76, 79][i]), .16), .26); m.add(T0 + 2.52 + i * .22, square(hz([84, 88, 91][i]), .12), .14)
    for i in range(20): m.add(U + .1 + i * .085, square(hz(60 + i), .07, .25), .22, (i - 10) / 14); m.add(U + .1 + i * .085, key(1.3), .3)
    for i in range(20): m.add(U + 2.75 + i * .018, click(4000), .12)
    typed(m, V + .25, 23, .034, .28); typed(m, V + 1.45, 16, .04, .28)
    for i in range(6): m.add(V + 3.1 + i * .034, square(300 + i * 90, .03), .14)
    m.cut(P + 2.1, P + 2.42, .05); m.add(P + 1.4, key(.8), .9); m.add(P + 1.6, thud(60, .4), .9); m.add(P + 1.6, np.sin(2 * np.pi * np.cumsum(9000 * np.exp(-zap * 9) + 60) / SR) * np.exp(-zap * 6), .35)
    for i, n in enumerate((57, 64, 69, 76)): m.add(P + 2.45 + i * .11, square(hz(n), .9, .5), .2, 0, .5)
    return m.master(.9, 7000)


def tinygpt():
    m = Mix(23.4); P = [[39, 51, 58, 62, 65, 70], [36, 48, 55, 62, 63, 67], [44, 51, 60, 63, 67], [46, 53, 58, 60, 65]]
    chords(m, P, 0, 10.2, 3.1, .62, 1500, .6); chords(m, [[32, 44, 51, 58, 60, 67], [39, 51, 58, 62, 65]], 11.0, 19, 4, .62, 1000, .8); chords(m, [[39, 51, 58, 62, 67, 70]], 19.3, 23, 4, .7, 2600, .6)
    N = [75, 77, 79, 82, 84, 87, 89]
    for i in range(12): m.add(.4 + i * .045, bell(hz(N[i % 7]), 1.2), .035, (i - 6) / 8, .8)
    for i in range(7): m.add(1.9 + i * .08, bell(hz(N[(i * 3) % 7]), 2), .09, np.cos(i), .8); m.add(1.9 + i * .08, pop(300 + 40 * i), .12, np.cos(i), .5)
    for i in range(26): m.add(2.6 + i * .29, bell(hz(N[(i * 5) % 7] - 12 * (i % 3 == 0)), 1.5), .035, np.sin(i * 2), .8)
    for k, t in enumerate((5.35, 6.15, 7.2, 8.0, 9.05)): m.add(t - .42, sweep(.5, 400, 3200, .6, .8), .3); m.add(t, bell(hz([70, 74, 75, 79, 82][k]), 2.4), .18, 0, .7); m.add(t, pop(420, .08), .3)
    m.add(9.9, sweep(1.1, 3000, 200, .8, .8), .5); m.add(10.85, bell(hz(94), 3), .2, 0, .9); m.add(11.0, thud(38, 2.2, .2), 1); m.add(11.0, sweep(2.4, 500, 7000, 1.2, .18), .75)
    for i in range(260): m.add(11.05 + R.random() ** 1.4 * 7.5, bell(hz(R.choice(N) + 12 * R.integers(0, 2)), .7), .009, R.uniform(-1, 1), 1)
    m.add(12.3, bell(hz(63), 2.4), .12, 0, .8); m.add(14.5, bell(hz(67), 2.4), .1, 0, .8); m.add(15.6, sweep(3.0, 250, 1400, .9, .6), .5); m.add(18.2, sweep(1.9, 600, 5000, .9, .85), .5)
    m.add(20.2, thud(42, 1.6, .2), .7)
    for i, n in enumerate((63, 70, 75, 79, 82, 87)): m.add(20.25 + i * .07, bell(hz(n), 3), .11, (i - 3) / 5, .8)
    return m.master(3.4, 6500)


def nanoscope():
    m = Mix(22.4); b = 60 / 122; S = [65, 69, 72, 77, 76, 72, 69, 72]; i = 0
    while .3 + i * b / 2 < 21:
        t = .3 + i * b / 2; bar = (i // 16) % 4; r = [0, -3, -7, -5][bar]
        if i % 8 not in (1, 6) and not 16.0 < t < 16.35: m.add(t, mallet(hz(S[(i * 3) % 8] + r)), .13, .45 * np.sin(i * 1.3), .3)
        if i % 4 == 0: m.add(t, bass(hz(41 + r), b * .8), .3, 0, .02)
        if i % 4 == 2: m.add(t, hp(noise(2400), 3000) * np.linspace(1, 0, 2400) ** 3, .3, .2, .1)
        if i % 2 == 1: m.add(t, hp(noise(700), 7000) * np.linspace(1, 0, 700) ** 2, .16, -.3, .05)
        i += 1
    for t, f in ((.35, 300), (2.25, 500), (6.95, 300), (11.45, 300), (15.9, 200), (18.1, 1800)): m.add(t, sweep(.75, f, f * 7 if f < 1000 else 250, .8, .6), .5)
    m.add(3.2, thud(80, .5), .7); m.add(3.2, pop(240, .2), .5)
    for k in range(120): u = k / 120; m.add(3.35 + u * 1.4, click(1500 + 2500 * R.random()), .13, R.uniform(-.2 - u * .7, .2 + u * .7), .2)
    m.add(4.75, sweep(1.35, 900, 400, .5), .35); m.add(5.9, pop(300, .15), .5); m.add(6.35, key(.7), 1.1); m.add(6.38, bell(hz(77), 1.6), .22)
    for t in (7.35, 7.9, 8.9, 9.9): m.add(t, sweep(.42, 700, 2600, .5), .3)
    for t, n in ((7.45, 72), (8.3, 77), (9.3, 81), (10.3, 84)): m.add(t, bell(hz(n), 1), .13)
    m.add(8.7, pop(300, .15), .5)
    for k, t in enumerate((11.9, 13.25, 14.6)):
        m.add(t - .05, sweep(.4, 500, 3000, .7), .4); m.add(t + .1, thud(70, .4), .5)
        for j in range([4, 6, 6][k]): m.add(t + .12 + j * .045, pop(360 + 60 * j), .3, np.cos(j), .3)
    m.add(16.35, thud(50, .9), .8); m.add(18.75, pop(260, .25), .5); m.add(19.2, bell(hz(65), 2), .16); m.add(19.4, bell(hz(77), 2), .14); m.add(19.6, bell(hz(84), 2), .1); return m.master(1.2)


def footnote():
    m = Mix(23.2); swish = lambda t, v=.42, p=0: (m.add(t, bp(noise(int(.22 * SR)), 1400, 5200) * np.sin(np.linspace(0, np.pi, int(.22 * SR))) ** .7, v, p, .15))
    M = [(0, 48, 64), (.95, 67, 72), (1.75, 45, 60), (2.7, 64, 69), (3.6, 41, 57), (4.6, 60, 65), (5.3, 43, 59), (6.3, 62, 67), (7.3, 48, 64), (8.4, 55, 72), (9.75, 48, 76), (10.6, 67, 79), (12.0, 45, 60), (12.9, 57, 64), (13.8, 41, 57), (14.6, 53, 60), (15.7, 43, 62), (16.5, 59, 67), (17.3, 55, 71), (18.75, 48, 64), (19.5, 60, 76), (20.1, 55, 79), (21.0, 41, 57), (21.6, 53, 69), (21.9, 48, 72), (22.0, 64, 84)]
    for t, a, c in M: m.add(t, felt(hz(a)), .34, -.2, .35); m.add(t + .04, felt(hz(c)), .26, .25, .4)
    chords(m, [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]], .5, 22.5, 3.6, .16, 700, .5)
    for t in (.3, .66, 1.02, 1.75, 2.09, 3.05): swish(t)
    typed(m, 3.85, 31, .036, .2, 1.2)
    for i in range(16): m.add(5.3 + i * .045, paper(.3), .42, R.uniform(-.7, .7), .2)
    m.add(6.95, paper(.6), .8); m.add(7.45, thud(90, .2), .35); swish(7.75, .6); m.add(8.05, paper(.5), .8); swish(9.0, .6); m.add(9.4, sweep(.45, 900, 2400, .4), .2); swish(9.75); m.add(10.3, bell(hz(84), 1.4), .06); m.add(11.55, paper(.5), .7)
    for i in range(15): m.add(12.45 + i * .105, paper(.2, 1.2), .6, .35, .1)
    for i in range(4): swish(12.85 + i * .24, .4)
    m.add(15.1, paper(.35), .6); swish(15.7); swish(16.5, .6)
    for i in range(30): m.add(16.2 + i * .028, bp(noise(1500), 2000, 5000) * np.linspace(1, 0, 1500), .28, .5, .1)
    for i in range(5): swish(17.4 + i * .09, 1.0, (-1) ** i * .4); swish(18.25 + i * .07, .8, (-1) ** i * .4)
    m.add(19.5, pop(600, .06), .3); m.add(19.75, sweep(.5, 1200, 2600, .3), .18); m.add(20.75, sweep(1.1, 250, 1500, .7, .5), .4); return m.master(1.9, 5000)


def comeback():
    m = Mix(23.2); b = 60 / 116 / 2; i = 0; L = [64, 68, 71, 76, 73, 68, 71, 68]
    while .3 + i * b < 20.1:
        t = .3 + i * b; r = [0, 0, -3, 5][(i // 16) % 4]; quiet = 2.7 < t < 4.7 or 9.0 < t < 10.05
        if not quiet and i % 8 not in (3, 7): m.add(t, pluck(hz(L[(i * 3) % 8] + r)), .15, .4 * np.sin(i), .25)
        if not quiet and i % 4 == 0: m.add(t, bass(hz(40 + r), b * 1.5), .32, 0, .02)
        if not quiet and i % 4 == 2: m.add(t, bp(noise(3000), 900, 5000) * np.linspace(1, 0, 3000) ** 3, .3, 0, .15)
        i += 1
    m.add(.15, sweep(.6, 1500, 500, .5), .25); m.add(.8, coin(.95), .35, 0, .4)
    for t in (1.15, 1.57, 1.99, 2.41): m.add(t, pop(340), .35); m.add(t, thud(80, .25), .3)
    f = T(1.0); m.add(2.7, np.sin(2 * np.pi * np.cumsum(1500 * np.exp(-f * 1.7)) / SR) * np.minimum(1, f * 8) * np.linspace(1, 0, len(f)) ** .5, .13, 0, .5); m.add(3.52, thud(46, .9), 1.0); m.add(3.55, sum(np.sin(2 * np.pi * x * T(.5)) for x in (98, 117, 139)) * env(.5, .003, 6), .18)
    m.add(4.6, sweep(4.6, 500, 900, .9, .3), .42)
    for k in range(12): m.add(7.05 + 1.15 * (k / 12) ** .8, key(1.4), .35, .4)
    m.add(8.25, bell(hz(76), 1.4), .2); m.add(8.25, pop(420), .4); m.add(9.0, sweep(.9, 300, 1800, .7, .9), .4)
    m.add(10.0, thud(48, 1.0), 1.2); m.add(10.0, coin(1), .75, 0, .5); bo = T(.7); m.add(10.05, np.sin(2 * np.pi * np.cumsum(120 + 190 * bo + 22 * np.sin(bo * 60) * np.exp(-bo * 5)) / SR) * np.exp(-bo * 5), .34)
    m.add(11.4, pop(400), .4); m.add(12.4, key(.8), .8); m.add(12.42, bell(hz(80), 1.2), .18); m.add(12.9, sweep(1.2, 400, 3200, .7, .5), .55); m.add(14.05, coin(1.06), .7, -.2, .5)
    for k, n in enumerate((76, 80, 83, 88)): m.add(14.1 + k * .07, bell(hz(n), 1.8), .13, k / 5, .6)
    for k in range(200): m.add(15.95 + (k / 200) ** .8 * .75, coin(.8 + .5 * R.random(), .3), .035, R.uniform(-.9, .9), .3)
    for k in range(70): m.add(16.7 + R.random() * .9, coin(.8 + .6 * R.random(), .3), .02, R.uniform(-.9, .9), .4)
    m.add(17.5, sweep(.6, 500, 5000, .8, .9), .55); m.add(18.05, thud(50, .8), .9); m.add(18.05, coin(1), .85, 0, .6); m.add(19.6, sweep(.75, 300, 5000, .9, .85), .5); m.add(20.3, thud(52, .9), .7)
    for k, n in enumerate((64, 71, 76, 80, 88)): m.add(20.35 + k * .06, bell(hz(n), 2.4), .14, (k - 2) / 4, .5)
    for k in range(8): m.add(20.5 + k * .035, pop(420 + 40 * k), .16)
    return m.master(1.3)


def evalkit():
    m = Mix(23.4); b = 60 / 108; Q = [[57, 64, 69, 73], [54, 61, 66, 73], [50, 57, 66, 69], [52, 59, 64, 71]]
    for i in range(int(19.6 / b)):
        t = .4 + i * b; c = Q[(i // 4) % 4]
        if t < 8.4 or t > 13.9: m.add(t, mallet(hz(c[i % 4] + 12), .9), .16, .3 * (-1) ** i, .4); m.add(t + b / 2, mallet(hz(c[(i + 2) % 4] + 12), .9), .08, -.3 * (-1) ** i, .4)
        if i % 2 == 0: m.add(t, bass(hz(c[0] - 12), b * 1.6), .24, 0, .02)
    def flaps(t, n, vol=.3):
        for c in range(n):
            for j in range(5): m.add(t + c * .028 + j * .082 + R.random() * .01, key(.75 + .3 * R.random()), vol * (.5 + .5 * R.random()), (c % 14 - 7) / 9, .15)
    m.add(0, sweep(.5, 1500, 400, .6), .3); flaps(.5, 28); flaps(2.85, 30); flaps(3.75, 16); m.add(4.5, thud(90, .3), .4)
    for k in range(26): m.add(4.6 + R.random() * .9, mallet(hz(38 + R.integers(0, 14)), .25), .28, R.uniform(-.8, .8), .2)
    for k in range(26): m.add(5.42 + k * .02, mallet(hz(69 + k * .5), .3), .11, (k - 13) / 16); m.add(7.1 + k * .017, mallet(hz(74 + R.integers(0, 12)), .2), .11, (k - 13) / 16)
    m.add(8.1, sweep(.65, 500, 2400, .6, .8), .35); n = 5000; e = np.zeros(int(6 * SR)); ks = T(.02)
    for i in range(0, n, 2): t = 8.7 + 4.3 * (i / n) ** .42 + .62; f = 900 + 1500 * R.random(); x = np.sin(2 * np.pi * f * ks) * np.exp(-ks * 260); j = int((t - 8.7) * SR); e[j:j + len(x)] += x * (.4 + .6 * R.random())
    m.add(8.7, e, .06, 0, .25); m.add(8.7, sweep(4.9, 260, 1300, .9, .9), .35); m.add(13.65, thud(60, .6), .6); m.add(14.4, sweep(.45, 700, 1800, .5), .25); m.add(14.86, thud(48, 1.0), 1.0)
    for k, q in enumerate((69, 73, 76, 81)): m.add(14.86 + k * .05, bell(hz(q), 2), .15, (k - 1.5) / 3, .5)
    for k in range(700): m.add(16.15 + .1 + R.random() * .7, np.sin(2 * np.pi * (700 + 1400 * R.random()) * ks) * np.exp(-ks * 260), .035, R.uniform(-.7, .7), .2)
    for c in range(14): m.add(16.65 + c * .035 + .3, mallet(hz(50), .2), .22, (c - 7) / 9)
    flaps(17.25, 14, .34)
    for k in range(144): m.add(18.55 + (k % 16) * .045 + R.random() * .12, key(.55 + .2 * R.random()), .2, (k % 16 - 8) / 10, .15)
    m.add(20.0, thud(44, 1.2), .8)
    for k, q in enumerate((57, 64, 69, 73, 76, 81)): m.add(20.05 + k * .06, mallet(hz(q + 12), 1.6), .22, (k - 2.5) / 4, .5)
    return m.master(1.4)


def dogear():
    m = Mix(23); b = 60 / 104; i = 0; D = [36, 36, 41, 43]
    while .35 + i * b / 2 < 21.5:
        t = .35 + i * b / 2 + (.045 if i % 2 else 0); r = D[(i // 8) % 4]; hold = 3.4 < t < 5.2
        if i % 4 == 0 and not hold: m.add(t, bass(hz(r), b * .7), .36, 0, .02); m.add(t, thud(58, .3, .4), .4)
        if i % 8 == 6 and not hold: m.add(t, bass(hz(r + 7), b * .4), .28, 0, .02)
        if i % 4 == 2 and not hold: m.add(t, bp(noise(4200), 1100, 6500) * np.linspace(1, 0, 4200) ** 2.5, .42, 0, .25)
        if i % 2: m.add(t, paper(.07, 2.2), .34, .3, .05)
        if i % 8 in (0, 3, 6) and not hold: m.add(t, felt(hz(r + [24, 31, 28][i % 3]), 1.2), .2, -.25, .3); m.add(t, felt(hz(r + 36), 1.2), .1, .3, .3)
        i += 1
    for k in range(4): m.add(1.05 + k * .13, bp(noise(15000), 2500, 7000) * np.sin(np.linspace(0, np.pi, 15000)), .16, -.2)
    m.add(2.5, bp(noise(24000), 1400, 5000) * np.sin(np.linspace(0, np.pi, 24000)), .4); m.add(3.5, paper(.3), .9); m.add(4.25, paper(.6), 1.1, -.4); m.add(4.8, thud(110, .15), .5, -.3); m.add(4.5, paper(.6), 1.1, .4); m.add(5.08, thud(100, .18), .6, .3); m.add(5.25, pop(380, .12), .5)
    for t in (5.7, 5.82): m.add(t, pop(560, .07), .4)
    for t, p in ((7.75, .6), (9.95, -.6), (15.05, .6), (18.0, -.6)): m.add(t, paper(1.0, .7), 1.5, p, .3); m.add(t + .15, sweep(.8, 300, 1500, .8, .6), .4, -p * .5); m.add(t + .92, thud(70, .3), .5)
    for k in range(12): m.add(10.8 + k * .036, paper(.2), .55, R.uniform(-.8, .8)); m.add(12.15 + k * .018, paper(.25), .35, R.uniform(-.5, .5))
    for k in range(5): m.add(12.85 + k * .07, thud(120, .12), .45, .1); m.add(12.85 + k * .07, paper(.12), .5)
    for k in range(3): t = 13.75 + k * .32; m.add(t, key(.9), .7); m.add(t + .03, bell(hz([72, 76, 79][k]), 1), .18); m.add(t + .06, bp(noise(12000), 2500, 7000) * np.sin(np.linspace(0, np.pi, 12000)), .22)
    m.add(16.65, paper(.35), .8); m.add(16.75, bell(hz(79), 1.4), .12); m.add(18.95, pop(300, .15), .5); m.add(19.45, paper(.25), .9); m.add(19.55, thud(80, .4), .6)
    for k, q in enumerate((60, 64, 67, 72)): m.add(19.6 + k * .05, felt(hz(q), 2.6), .26, (k - 1.5) / 3, .4)
    return m.master(1.0)


if __name__ == '__main__':
    wavfile.write(sys.argv[2], SR, (globals()[sys.argv[1]]() * 32767).astype(np.int16))
