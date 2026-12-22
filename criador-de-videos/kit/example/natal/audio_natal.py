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
assert STYLE in STYLES, f'unknown style {STYLE}; choose one of {list(STYLES)}'
import json as _j
KF = _j.load(open('work/K.json'))
STOP = dur - 0.3  # music plays to the end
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
cue(4, magic(0.8), 0.45)
for f in range(20, K['freeze'], 27): cue(f, ting(2600 + 300 * (f % 3), 0.25), 0.12)  # tree lights
cue(K['freeze'] - 2, whoosh(0.35, True), 0.6); cue(K['freeze'], boom(), 0.9); cue(K['freeze'] + 1, slide(False, 0.9), 0.35)  # suspense freeze
cue(K['bible'] - 3, whoosh(0.4), 0.6); cue(K['bible'] + 4, rustle(0.5), 0.5); cue(K['bible'] + 40, rustle(0.3), 0.3)
cue(K['qm'], boing(), 0.45); cue(K['qm'] + 1, ting(1800, 0.4), 0.4); cue(K['scratch'] + 4, rustle(0.25), 0.3)
cue(K['rome'] - 3, whoosh(0.7), 0.7); 
for k in range(4): cue(K['rome'] + 2 + 4 * k, rustle(0.25), 0.35)  # flying calendar pages
cue(K['cal'] - 2, whoosh(0.35), 0.5); cue(K['calHl'], ting(2200, 0.7), 0.6); cue(K['calHl'] + 2, magic(0.6), 0.4)
cue(K['scroll'] - 2, whoosh(0.35), 0.5); cue(K['scroll'] + 4, rustle(1.6), 0.45); cue(K['sec'], thunk(140, 0.15), 0.5); cue(K['sec'] + 1, ting(1600, 0.4), 0.35)
cue(K['debate'] - 2, whoosh(0.35), 0.5); cue(K['debate'] + 20, hmph(), 0.35)
cue(K['split'] - 3, whoosh(0.6), 0.7); cue(K['left'], ting(1500, 0.35), 0.4); cue(K['right'], ting(2100, 0.35), 0.4)
cue(K['cons'], boing(), 0.5); cue(K['cons'] + 5, boing(), 0.4)
cue(K['famA'] - 3, whoosh(0.5), 0.6); cue(K['famB'] - 16, magic(0.7), 0.5); cue(K['famB'] - 15, ting(2400, 0.6), 0.4)
cue(K['famB'] - 3, whoosh(0.5), 0.55)
cue(K['end1'] - 3, whoosh(0.5), 0.6); cue(K['endcal'] - 2, whoosh(0.35), 0.5)
cue(K['stamp'] - 1, whoosh(0.2, True), 0.5); cue(K['stamp'], thunk(80, 0.45), 1.2); cue(K['stamp'] + 1, boom() * 0.5, 0.4)
cue(K['end2'] - 2, whoosh(0.3), 0.5); cue(K['shrug'], slide(True, 0.3), 0.35); cue(K['boing'], boing(), 0.9)


def wr(name, x):
    x = np.clip(x, -1, 1)
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
m = max(np.abs(music).max(), 1e-9); wr('work/music.wav', music / m * 0.8)
m = max(np.abs(sfx).max(), 1e-9); wr('work/sfx.wav', sfx / m * 0.8)
print('stems written', round(dur, 3), 's', len(cues), 'cues')
