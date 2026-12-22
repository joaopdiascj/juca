# mix.py voice music.wav sfx.wav -> work/mix.wav
# Music at exactly 50 % of the voice's gated RMS (-6 dB); SFX at 50 % or less with peaks capped at 0.7x the voice peak.
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat
import sys, subprocess, numpy as np, wave
SR = 48000
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
def gated_rms(x, blk=0.4):
    n = int(blk * SR); k = len(x) // n
    b = np.sqrt(np.mean(x[:k * n].reshape(k, n) ** 2, 1) + 1e-20)
    b = b[20 * np.log10(b) > -50]
    rel = np.sqrt(np.mean(b ** 2)) * 10 ** (-10 / 20)
    b = b[b > rel]
    return np.sqrt(np.mean(b ** 2))
db = lambda v: 20 * np.log10(v)
v, m, s = load(sys.argv[1]), load(sys.argv[2]), load(sys.argv[3])
N = max(len(m), len(s)); v = np.pad(v, (0, max(0, N - len(v))))[:N]; m = np.pad(m, (0, N - len(m))); s = np.pad(s, (0, N - len(s)))
import re
def lufs(x):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', p)[-1])
MUSIC_LU, SFX_LU = -15.0, -12.0   # perceived loudness below the voice (user feedback: -6 dB RMS was too loud)
pv = np.abs(v).max(); Iv, Im, Is = lufs(v), lufs(m), lufs(s)
gm = 10 ** ((Iv + MUSIC_LU - Im) / 20)
gs = min(10 ** ((Iv + SFX_LU - Is) / 20), 0.4 * pv / np.abs(s).max())
m *= gm; s *= gs
import os, json as _json
if os.path.exists('work/duck.json'):  # brief asked: music lower under character dialogue
    envl = np.ones(N); r = int(0.15 * SR)
    for t0, t1 in _json.load(open('work/duck.json')):
        i0, i1 = max(0, int(t0 * SR) - r), min(N, int(t1 * SR) + r); envl[i0:i1] = np.minimum(envl[i0:i1], 0.55)
    envl = np.convolve(envl, np.ones(r) / r, mode='same'); m *= envl
# HARD RULE (user): music + SFX may NEVER be louder than the narration, at any moment (intro included).
# Ceiling: the bed's short-term level (100 ms windows) stays >= BED_MARGIN dB below the voice's speech level.
BED_MARGIN = 10.0
def st_rms(x, win=int(0.1 * SR)):
    k = int(np.ceil(len(x) / win)); xx = np.pad(x, (0, k * win - len(x)))
    return np.sqrt(np.mean(xx.reshape(k, win) ** 2, 1) + 1e-20), win
Lv = gated_rms(v); ceil = Lv * 10 ** (-BED_MARGIN / 20)
for _ in range(3):  # iterate: min-filter then average never exceeds the per-window limit
    bed = m + s; r, win = st_rms(bed, int(0.05 * SR))
    g = np.minimum(1.0, ceil / r); k = 4
    gp = np.pad(g, (k, k), mode='edge'); gmin = np.min(np.stack([gp[i:i + len(g)] for i in range(2 * k + 1)]), 0)
    gp = np.pad(gmin, (k, k), mode='edge'); g = np.mean(np.stack([gp[i:i + len(g)] for i in range(2 * k + 1)]), 0)
    gs_t = np.repeat(g, win)[:N]; m *= gs_t; s *= gs_t
r2, _ = st_rms(m + s, int(0.05 * SR))
print(f'bed ceiling: max bed level {db(r2.max() / Lv):+.1f} dB vs speech level (limit {-BED_MARGIN:+.0f} dB), checked in 50 ms windows')
mix = v + m + s
print(f'voice {Iv:.1f} LUFS | music {lufs(m) - Iv:+.1f} LU vs voice | sfx {lufs(s) - Iv:+.1f} LU vs voice, sfx peak/voice peak {np.abs(s).max() / pv:.2f}')
x = np.clip(mix * 0.5, -1, 1)  # one linear gain for headroom; finish.sh sets loudness
with wave.open('work/mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
print('mix peak', f'{db(np.abs(mix).max()):.2f} dBFS', 'len', round(len(mix) / SR, 3))
