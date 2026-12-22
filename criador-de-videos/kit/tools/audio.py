# Synthesized stems for "O Imposto Sobre a Barba": music.wav + sfx.wav (48 kHz mono, exact video length).
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat
import numpy as np, wave, sys, json
SR = 48000
FR = 30
dur = json.load(open(sys.argv[1]))['frames'] / FR
N = int(round(dur * SR))
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def env(n, a=0.005, d=0.2, sus=0.0, rel=0.05):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (sus + (1 - sus) * np.exp(-t / max(d, 1e-4)))
    r = int(rel * SR)
    if r and r < n: e[-r:] *= np.linspace(1, 0, r)
    return e
def put(buf, x, t0, g=1.0):
    i = int(t0 * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += g * x[:j - i]
def lp(x, k):  # one-pole lowpass, k in (0,1)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += k * (x[i] - s); y[i] = s
    return y
def lpf(x, fc):
    k = 1 - np.exp(-2 * np.pi * fc / SR); return lp(x, k)
def noise(n): return rng.standard_normal(n)
def tone(f, n, kind='sine'):
    t = np.arange(n) / SR; ph = 2 * np.pi * f * t
    if kind == 'saw': return 2 * ((f * t) % 1) - 1
    if kind == 'tri': return 2 * np.abs(2 * ((f * t) % 1) - 1) - 1
    if kind == 'sq': return np.sign(np.sin(ph))
    return np.sin(ph)
def midi(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------- music: pick a style that fits the story; never the same style two videos in a row ----------------
# usage: python3 tools/audio.py work/phrases.json <style>   (styles in tools/music.py: marcha, misterio, quirky, lofi, aventura, natureza)
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from music import render_music, STYLES
STYLE = sys.argv[2] if len(sys.argv) > 2 else 'marcha'
assert STYLE in STYLES or STYLE == 'medley', f'unknown style {STYLE}; choose one of {list(STYLES)}'
import json as _j
KF = _j.load(open('work/K.json'))
STOP = dur - 0.3  # music plays to the end
# segmented score (brief): western -> mystery -> action -> comic -> western again for the final stare
if STYLE == 'medley':
    SEG = [('faroeste', 0, KF['reveal']), ('misterio', KF['reveal'], KF['duel']), ('aventura', KF['duel'], KF['recebe']), ('quirky', KF['recebe'], KF['final']), ('faroeste', KF['final'], KF['frz2'])]
    music = np.zeros(N); xf = int(0.25 * SR)
    for st, a0, b0 in SEG:
        a1, b1 = int(a0 / FR * SR), int(b0 / FR * SR)
        m = render_music(st, N, dur, SR, seed=len(st))
        w = np.zeros(N); w[a1:b1] = 1
        if a1 > 0: w[max(0, a1 - xf):a1] = np.linspace(0, 1, a1 - max(0, a1 - xf))
        if b1 < N: w[b1:min(N, b1 + xf)] = np.linspace(1, 0, min(N, b1 + xf) - b1)
        music += m * w
    i0 = int(0.45 * SR); music[:i0] *= np.linspace(0, 1, i0) ** 2  # music enters after the wind
    fz = int(KF['frz1'] / FR * SR); fz2 = int(KF['final'] / FR * SR); music[fz:fz2] *= 0.35  # freeze: music ducks
    music[int(KF['frz2'] / FR * SR):] = 0  # hard cut on the final freeze
else:
    music = render_music(STYLE, N, STOP, SR, seed=len(STYLE))
print('music style:', STYLE)

# ---------------- SFX ----------------
sfx = np.zeros(N)
def whoosh(d=0.45, up=False):
    n = int(d * SR); x = noise(n); t = np.linspace(0, 1, n)
    fc = 400 + 3200 * (t if up else np.sin(np.pi * t))
    y = np.zeros(n); s = 0
    k = 1 - np.exp(-2 * np.pi * fc / SR)
    for i in range(n): s += k[i] * (x[i] - s); y[i] = s
    return y * np.sin(np.pi * t) ** 1.5 * 1.6
def ting(f=2200, d=0.6):
    n = int(d * SR); return (tone(f, n) + 0.5 * tone(f * 2.76, n) + 0.25 * tone(f * 5.4, n)) * env(n, 0.001, d / 4) * 0.5
def thunk(f=90, d=0.35):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 18) + lpf(noise(n), 900) * np.exp(-t * 40) * 0.6)
def snip():
    n = int(0.09 * SR); return (lpf(noise(n), 7000) - lpf(noise(n), 2500)) * env(n, 0.0005, 0.012) * 1.6 + tone(3200, n) * env(n, 0.0005, 0.01) * 0.3
def poof():
    n = int(0.5 * SR); return lpf(noise(n), 1200) * env(n, 0.01, 0.12) * 1.2
def jingle(k=5):
    out = np.zeros(int(0.6 * SR))
    for i in range(k): put(out, ting(2600 + 900 * rng.random(), 0.25), 0.04 * i + 0.02 * rng.random(), 0.5)
    return out
def clank():
    n = int(0.7 * SR); return sum(tone(f, n) * env(n, 0.001, 0.15) for f in (430, 1130, 1870, 2550)) * 0.3 + np.pad(thunk(120, 0.3), (0, n - int(0.3 * SR)))
def creak(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    f = 180 + 60 * np.sin(2 * np.pi * 3 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return lpf(np.sign(np.sin(ph)) * (0.6 + 0.4 * np.sin(2 * np.pi * 37 * t)), 1500) * env(n, 0.05, 9, 1, 0.1) * 0.3
def rustle(d=0.4):
    n = int(d * SR); return (lpf(noise(n), 6000) - lpf(noise(n), 1500)) * (0.5 + 0.5 * np.abs(np.sin(np.linspace(0, 9, n)))) * env(n, 0.02, 9, 1, 0.1) * 0.6
def boom():
    n = int(2.2 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (38 + 30 * np.exp(-t * 6)) * t) * np.exp(-t * 1.6) + lpf(noise(n), 300) * np.exp(-t * 4) * 0.5) * 1.1
def hmph():
    n = int(0.35 * SR); t = np.arange(n) / SR
    return lpf(noise(n), 700) * env(n, 0.02, 0.08) + 0.4 * np.sin(2 * np.pi * (140 - 50 * t) * t) * env(n, 0.01, 0.1)
def water(d):
    n = int(d * SR); x = lpf(noise(n), 700) * 0.5 + (lpf(noise(n), 3000) - lpf(noise(n), 1200)) * 0.25
    return x * (0.7 + 0.3 * np.sin(np.linspace(0, d * 2.3, n))) * env(n, 0.4, 99, 1, 0.4)
def step(): n = int(0.12 * SR); return lpf(noise(n), 1400) * env(n, 0.002, 0.03) + thunk(110, 0.12) * 0.4
def pat(): n = int(0.2 * SR); return lpf(noise(n), 900) * env(n, 0.002, 0.04) * 1.2
def shimmer(d=0.5):
    out = np.zeros(int(d * SR) + SR // 2)
    for i in range(6): put(out, ting(1800 + 300 * i, 0.35), d * i / 6, 0.35)
    return out
def boing():
    n = int(0.5 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (300 + 200 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 6)) * t) * np.exp(-t * 6) * 0.8
F = lambda f: f / FR
cues = []
def cue(f, x, g=1.0): cues.append((f, g)); put(sfx, x, F(f), g)
def magic(d=0.6):
    out = np.zeros(int(d * SR) + SR // 2)
    for i in range(8): put(out, ting(1800 + 260 * i, 0.3), d * i / 8, 0.3)
    return out
def crack(): n = int(0.12 * SR); return (lpf(noise(n), 5000) - lpf(noise(n), 1500)) * env(n, 0.0005, 0.01) * 2.0
def bark():
    n = int(0.28 * SR); t = np.arange(n) / SR; f = 520 * np.exp(-t * 3) + 300
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + lpf(noise(n), 2500) * 0.6
    return lpf(x, 3000) * env(n, 0.005, 0.07, 0.2, 0.05) * 1.2
def lap():
    out = np.zeros(int(1.6 * SR))
    for i in range(9): n = int(0.06 * SR); put(out, lpf(noise(n), 1800) * env(n, 0.002, 0.02) * 0.7 + tone(600 + 80 * (i % 3), n) * env(n, 0.002, 0.015) * 0.3, i * 0.17)
    return out
def cafe(d):
    n = int(d * SR); x = lpf(noise(n), 900) * 0.25
    out = np.zeros(n); 
    for i in range(int(d * 1.2)): put(out, ting(3500 + 800 * rng.random(), 0.15) * 0.25, rng.random() * d)
    return (x + out) * env(n, 0.5, 99, 1, 0.5)
def slide(up=True, d=0.6):
    n = int(d * SR); t = np.arange(n) / SR; f = (300 + 900 * t / d) if up else (1200 - 900 * t / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.01, 9, 1, 0.1) * 0.35
K = KF
def wind(d):
    n = int(d * SR); x = lpf(noise(n), 900) - lpf(noise(n), 200); t = np.arange(n) / SR
    return x * (0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t)) * env(n, 0.3, 99, 1, 0.6) * 2.2
def mixs(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def shing(): return mixs(ting(3200, 0.5) * 0.7, ting(4300, 0.35) * 0.5, whoosh(0.2, True) * 0.5)
def clang(): return mixs(ting(1800, 0.9), ting(2700, 0.7) * 0.8, ting(4100, 0.5) * 0.5, thunk(160, 0.2) * 0.6)
def pop(): n = int(0.08 * SR); return tone(900, n) * env(n, 0.001, 0.025) + tone(1800, n) * env(n, 0.001, 0.015) * 0.5
put(sfx, wind(2.4), 0.0, 0.35); cue(K["open"] + 10, wind(1.6), 0.15)
for k in range(5): cue(K['open'] + 18 + 12 * k, rustle(0.25), 0.25)  # tumbleweed
cue(K['armas'], shing(), 0.8); cue(K['armas'] + 4, shing(), 0.7)
cue(K['atacar'] - 2, whoosh(0.3, True), 0.7); cue(K['atacar'], boom(), 1.0); cue(K['atacar'], thunk(70, 0.4), 0.9)
cue(K['zoomB'] - 2, whoosh(0.25, True), 0.6); cue(K['zoomB'], thunk(110, 0.25), 0.6)
cue(K['engr'] + 2, slide(False, 0.7), 0.45)
cue(K['look'] + 6, slide(True, 0.15), 0.3); cue(K['plaque'], thunk(220, 0.2), 0.8); cue(K['plaque'] + 3, boing(), 0.5)
cue(K['reveal'], magic(1.2), 0.6); cue(K['reveal'] + 4, water(1.4), 0.35); cue(K['reveal'] + 2, whoosh(0.8), 0.5)
cue(K['fight'], whoosh(0.25), 0.6); cue(K['fight'] + 4, thunk(140, 0.15), 0.5)
cue(K['sym'], ting(2200, 0.6), 0.6); cue(K['sym'] + 6, ting(2900, 0.6), 0.5)
cue(K['eachother'], boing(), 0.35); cue(K['pself'], pop(), 0.6); cue(K['ppart'], pop(), 0.6); cue(K['ppart'] + 2, slide(True, 0.25), 0.3)
cue(K['duel'] - 2, whoosh(0.4), 0.6)
for f in range(K['duel'], K['hit'] - 4, 15):
    cue(f, whoosh(0.18), 0.45)
    if (f - K['duel']) // 15 % 2 == 1: cue(f + 6, ting(2600 + 400 * ((f // 15) % 3), 0.25), 0.35)
cue(K['espada'], clang(), 0.9); cue(K['injetar'], magic(0.8), 0.45); cue(K['dodge'], whoosh(0.3, True), 0.6); cue(K['dodge'] + 2, slide(True, 0.3), 0.4)
cue(K['hit'] - 2, whoosh(0.2, True), 0.6); cue(K['hit'], thunk(120, 0.3), 1.0); cue(K['hit'] + 1, boing(), 0.6)
cue(K['indig'] + 6, hmph(), 0.6); cue(K['cheer'], jingle(6), 0.5); cue(K['cheer'] + 2, magic(0.6), 0.4)
for k in range(5): cue(K['ovos'] - 12 + 5 * k, pop(), 0.5)
cue(K['pA'], boing(), 0.35); cue(K['pB'], boing(), 0.35); cue(K['pB'] + 16, hmph(), 0.4); cue(K['pB'] + 30, hmph(), 0.35)
cue(K['frz1'], thunk(90, 0.3), 0.8); cue(K['frz1'] + 1, ting(1500, 0.5), 0.45)
cue(K['final'] - 2, whoosh(0.4), 0.55); cue(K['final'] + 6, wind(1.4), 0.3)
cue(K['amigo'], ting(900, 0.6), 0.4); cue(K['notice'], boing(), 0.5); cue(K['notice'] + 2, slide(False, 0.3), 0.4)
cue(K['flee'], whoosh(0.5), 0.7)
for f in range(K['flee'], K['frz2'], 4): cue(f, step() * 0.6, 0.3)
cue(K['frz2'], boing(), 1.0); cue(K['frz2'] + 1, thunk(100, 0.25), 0.7)


def wr(name, x):
    x = np.clip(x, -1, 1)
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
m = max(np.abs(music).max(), 1e-9); wr('work/music.wav', music / m * 0.8)
m = max(np.abs(sfx).max(), 1e-9); wr('work/sfx.wav', sfx / m * 0.8)
print('stems written', round(dur, 3), 's', len(cues), 'cues')
