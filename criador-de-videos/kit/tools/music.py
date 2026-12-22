# music.py: synthesized music beds in several styles, so consecutive videos don't share the same tune.
# render_music(style, n_samples, stop_s, sr=48000, seed=1) -> np.ndarray (mono, peak-normalized later by audio.py)
# Each style: its own key, tempo, groove and instruments, an 8-bar progression looped until the twist (stop_s),
# then a soft drone in the same key so the payoff lands in near-silence.
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat
import numpy as np
from scipy.signal import lfilter

STYLES = {
    'marcha':    'Brisk minor march (kick/snare, balalaika plucks, brass). História, impérios, guerras engraçadas, leis absurdas.',
    'faroeste':  'Spaghetti western: whistle melody, twangy guitar, clip-clop wood blocks. Duelos, confrontos, rivalidades.',
    'misterio':  'Slow suspense: pizzicato on off-beats, low drone, ticking hats. Mistérios, lendas, "o que aconteceu com…".',
    'quirky':    'Bouncy comedy: marimba hops, tuba bass, claps. Corpo humano engraçado, bichos esquisitos, situações absurdas.',
    'lofi':      'Chill lo-fi: swung electric-piano 7th chords, soft drums, vinyl crackle. Ciência explicada, "por que…".',
    'aventura':  'Driving adventure: 8th-note bass, toms, bright brass stabs. Invenções, descobertas, recordes, viagens.',
    'natureza':  'Light tropical: marimba arpeggios, shaker, warm pad. Animais, natureza, oceano, planeta.',
}

def _midi(m): return 440 * 2 ** ((m - 69) / 12)

def render_music(style, N, stop_s, sr=48000, seed=1):
    rng = np.random.default_rng(seed)
    out = np.zeros(N)
    T = lambda n: np.arange(n) / sr
    def put(x, t0, g=1.0):
        i = int(t0 * sr)
        if i >= N or i < 0: return
        j = min(N, i + len(x)); out[i:j] += g * x[:j - i]
    def lp(x, fc):
        a = np.exp(-2 * np.pi * fc / sr); return lfilter([1 - a], [1, -a], x)
    def env(n, a=0.005, d=0.2, sus=0.0, rel=0.05):
        t = T(n); e = np.minimum(1, t / max(a, 1e-4)) * (sus + (1 - sus) * np.exp(-t / max(d, 1e-4)))
        r = int(rel * sr)
        if 0 < r < n: e[-r:] *= np.linspace(1, 0, r)
        return e
    def saw(f, n): return 2 * ((f * T(n)) % 1) - 1
    def sq(f, n): return np.sign(np.sin(2 * np.pi * f * T(n)))
    def sine(f, n): return np.sin(2 * np.pi * f * T(n))
    # --- instruments ---
    cache = {}
    def pluck(f, dur, bright=0.5):
        k = ('p', round(f, 2), dur, bright)
        if k in cache: return cache[k]
        n = int(dur * sr); L = max(2, int(sr / f)); buf = rng.uniform(-1, 1, L); o = np.zeros(n); idx = 0
        damp = 0.994 - 0.01 * (1 - bright)
        reps = n // L + 1; o = np.zeros(reps * L)
        for r in range(reps):
            o[r * L:(r + 1) * L] = buf
            buf = 0.5 * (buf + np.roll(buf, -1)) * damp
        cache[k] = o[:n]; return cache[k]
    def kick(g=1):
        n = int(0.25 * sr); t = T(n); return np.sin(2 * np.pi * (45 + 90 * np.exp(-t * 30)) * t) * np.exp(-t * 14) * g
    def snare(): n = int(0.18 * sr); return lp(rng.standard_normal(n), 5000) * env(n, 0.001, 0.05) * 0.7 + sine(190, n) * env(n, 0.001, 0.03) * 0.4
    def hat(open_=False): n = int((0.12 if open_ else 0.04) * sr); x = rng.standard_normal(n); x = x - lp(x, 7000); return x * env(n, 0.0005, 0.04 if open_ else 0.01) * 0.5
    def clap(): n = int(0.15 * sr); x = lp(rng.standard_normal(n), 3000) - lp(rng.standard_normal(n), 800); e = sum(env(n, 0.001, 0.008) * (T(n) > d) for d in (0, 0.01, 0.02)); return x * e * 0.6
    def shaker(): n = int(0.08 * sr); x = rng.standard_normal(n); x = x - lp(x, 5000); return x * env(n, 0.01, 0.03) * 0.35
    def tom(f): n = int(0.35 * sr); t = T(n); return np.sin(2 * np.pi * (f * (1 + 0.5 * np.exp(-t * 20))) * t) * np.exp(-t * 9)
    def brass(f, dur): n = int(dur * sr); x = saw(f, n) + saw(f * 1.003, n) + saw(f * 0.997, n); return lp(x, 1400) * env(n, 0.04, 9, 0.8, 0.08) * 0.25
    def stab(f, dur=0.25): n = int(dur * sr); x = saw(f, n) + saw(f * 1.006, n); return lp(x, 2600) * env(n, 0.005, 0.08, 0.3, 0.05) * 0.35
    def marimba(f, dur=0.5):
        n = int(dur * sr); t = T(n); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t * 30)) * np.exp(-t * 7)
    def tuba(f, dur): n = int(dur * sr); return lp(sq(f, n) * 0.6 + saw(f, n) * 0.4, 600) * env(n, 0.015, 0.25, 0.4, 0.05) * 0.7
    def epiano(f, dur):
        n = int(dur * sr); t = T(n); x = np.sin(2 * np.pi * f * t + 0.8 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 4))
        return x * env(n, 0.003, 0.9, 0.2, 0.15) * (1 + 0.15 * np.sin(2 * np.pi * 4.5 * t))
    def pad(f, dur): n = int(dur * sr); x = sum(saw(f * d, n) for d in (1, 1.004, 0.996, 2.002)); return lp(x, 900) * env(n, 0.6, 99, 1, 0.6) * 0.12
    def pizz(f): return pluck(f, 0.22, 0.9) * 0.9
    beat_s = None
    # --- style definitions: (bpm, progression of chords as MIDI triads, melody, per-beat pattern fn) ---
    if style == 'marcha':
        bpm = 112; prog = [[50, 53, 57], [55, 58, 62], [57, 61, 64], [50, 53, 57], [50, 53, 57], [58, 62, 65], [57, 61, 64], [50, 53, 57]]
        mel = [74, 72, 70, 69, 70, 69, 67, 65, 67, 69, 70, 72, 74, 72, 69, 69, 74, 77, 76, 74, 72, 70, 69, 67, 69, 70, 72, 69, 70, 69, 62, 62]
        drone_root = 38
        def beat(b, tb, ch, B):
            put(kick(0.9 if b % 2 == 0 else 0.6), tb)
            if b % 2: put(snare(), tb, 0.55)
            put(pluck(_midi(ch[0] - 12), 0.45), tb, 0.55)
            for k, m in enumerate(ch): put(pluck(_midi(m + 12), 0.25), tb + B / 2 + k * 0.008, 0.18)
            if tb > 1.2:
                for h in range(2): put(pluck(_midi(mel[(b * 2 + h) % len(mel)]), 0.3), tb + h * B / 2, 0.3)
            if b % 4 == 0 and tb > 1.2:
                for m in ch: put(brass(_midi(m), 4 * B * 0.96), tb, 0.35)
    elif style == 'faroeste':
        bpm = 92; prog = [[45, 48, 52], [45, 48, 52], [43, 47, 50], [45, 48, 52], [41, 45, 48], [40, 44, 47], [45, 48, 52], [40, 44, 47]]
        mel = [76, None, 81, 79, 76, None, 74, None, 76, None, None, None, 72, 74, 76, None]
        drone_root = 33
        def whistle(f, dur):
            n = int(dur * sr); t = T(n); vib = 1 + 0.012 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 3)
            return (np.sin(2 * np.pi * f * np.cumsum(vib) / sr) + 0.08 * rng.standard_normal(n) * 0.3) * env(n, 0.06, 9, 0.85, 0.12) * 0.32
        def block(f): n = int(0.08 * sr); return sine(f, n) * env(n, 0.001, 0.03) * 0.6
        def beat(b, tb, ch, B):
            put(block(780 if b % 2 else 620), tb, 0.35); put(block(700), tb + B * 0.5, 0.2)
            if b % 2 == 0: put(kick(0.5), tb)
            put(pluck(_midi(ch[0] - 12), 0.6, 0.9), tb, 0.5)
            for k, m in enumerate(ch): put(pluck(_midi(m), 0.35, 0.95), tb + B * 0.5 + k * 0.03, 0.22)
            m = mel[b % len(mel)]
            if m and tb > 0.6: put(whistle(_midi(m), B * 1.6), tb, 0.6)
    elif style == 'misterio':
        bpm = 84; prog = [[45, 48, 52], [45, 48, 52], [41, 45, 48], [44, 47, 52], [45, 48, 52], [50, 53, 57], [44, 47, 52], [45, 48, 52]]
        mel = [69, None, 72, 71, None, 69, 68, None, 69, None, 76, 74, None, 72, 71, None]
        drone_root = 33
        def beat(b, tb, ch, B):
            if b % 4 == 0: put(kick(0.7), tb); put(pad(_midi(ch[0]), 4 * B), tb, 1.0); put(pad(_midi(ch[2]), 4 * B), tb, 0.7)
            if b % 4 == 2: put(kick(0.45), tb)
            for h in range(2): put(hat(), tb + h * B / 2, 0.35 if h else 0.2)
            put(pizz(_midi(ch[(b + 1) % 3] + 12)), tb + B / 2, 0.5)
            m = mel[b % len(mel)]
            if m and tb > 1.0: put(pizz(_midi(m)), tb, 0.55)
    elif style == 'quirky':
        bpm = 120; prog = [[48, 52, 55], [53, 57, 60], [55, 59, 62], [48, 52, 55], [45, 48, 52], [50, 53, 57], [55, 59, 62], [48, 52, 55]]
        mel = [72, 76, 79, 76, 77, 74, 71, 74, 72, None, 79, 77, 76, 74, 72, None]
        drone_root = 36
        def beat(b, tb, ch, B):
            put(tuba(_midi(ch[0] - 12 if b % 2 == 0 else ch[2] - 24), B * 0.45), tb, 0.8)
            if b % 2: put(clap(), tb, 0.6)
            else: put(kick(0.6), tb)
            put(marimba(_midi(ch[1] + 12), 0.3), tb + B / 2, 0.35); put(marimba(_midi(ch[2] + 12), 0.3), tb + B * 0.75, 0.25)
            m = mel[b % len(mel)]
            if m and tb > 1.0: put(marimba(_midi(m), 0.4), tb, 0.55)
    elif style == 'lofi':
        bpm = 86; prog = [[51, 55, 58, 62], [48, 51, 55, 58], [53, 56, 60, 63], [46, 50, 53, 56], [51, 55, 58, 62], [48, 51, 55, 58], [44, 48, 51, 55], [46, 50, 53, 56]]
        mel = [75, None, 74, 72, None, 70, None, 72, 74, None, 77, 75, None, 74, 72, None]
        drone_root = 39
        sw = 0.08  # swing
        def beat(b, tb, ch, B):
            if b % 4 == 0: [put(epiano(_midi(m), 4 * B * 0.95), tb + k * 0.012, 0.22) for k, m in enumerate(ch)]
            if b % 4 == 2: [put(epiano(_midi(m), 2 * B * 0.9), tb + B * 0.5 + sw + k * 0.012, 0.14) for k, m in enumerate(ch)]
            if b % 2 == 0: put(lp(kick(0.8), 1500), tb)
            else: put(lp(snare(), 2500), tb, 0.45)
            put(hat(), tb + B / 2 + sw, 0.25); put(hat(), tb, 0.15)
            put(lp(sine(_midi(ch[0] - 12), int(B * sr)) * env(int(B * sr), 0.01, 0.4, 0.3, 0.05), 400), tb, 0.6)
            m = mel[b % len(mel)]
            if m and tb > 1.5: put(epiano(_midi(m), 0.5), tb + (sw if b % 2 else 0), 0.25)
    elif style == 'aventura':
        bpm = 128; prog = [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57], [55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]]
        mel = [74, 74, 79, 78, 76, 74, 71, 74, 76, 76, 79, 81, 79, 78, 74, None]
        drone_root = 43
        def beat(b, tb, ch, B):
            put(kick(0.9), tb)
            if b % 2: put(snare(), tb, 0.5)
            for h in range(2): put(pluck(_midi(ch[0] - 12), B / 2 * 0.9, 0.8), tb + h * B / 2, 0.45)
            put(hat(), tb + B / 2, 0.3)
            if b % 8 == 7: put(tom(110), tb + B / 2, 0.6); put(tom(85), tb + B * 0.75, 0.6)
            if b % 4 == 0 and tb > 1.0: [put(stab(_midi(m + 12), 0.3), tb, 0.6) for m in ch]
            m = mel[b % len(mel)]
            if m and tb > 2.0: put(brass(_midi(m), B * 0.9), tb, 0.45)
    else:  # natureza
        bpm = 100; prog = [[53, 57, 60], [53, 57, 60], [50, 53, 57], [55, 58, 62], [53, 57, 60], [48, 52, 55], [50, 53, 57], [48, 52, 55]]
        mel = [77, None, 81, 79, 77, None, 74, 76, 77, None, 72, 74, 76, 77, 79, None]
        drone_root = 41
        def beat(b, tb, ch, B):
            if b % 4 == 0: [put(pad(_midi(m), 4 * B), tb, 0.8) for m in ch]
            arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12]
            for h in range(2): put(marimba(_midi(arp[(b * 2 + h) % 4]), 0.35), tb + h * B / 2, 0.3)
            for q in range(4): put(shaker(), tb + q * B / 4, 0.5 if q % 2 else 0.3)
            if b % 2 == 0: put(lp(kick(0.5), 1200), tb)
            m = mel[b % len(mel)]
            if m and tb > 1.5: put(marimba(_midi(m), 0.5), tb, 0.5)
    B = 60 / bpm
    nb = int(stop_s / B) + 1
    for b in range(nb):
        tb = b * B
        if tb >= stop_s: break
        beat(b, tb, prog[(b // 4) % len(prog)], B)
    # stop at the twist, then a soft drone in the style's key
    i0 = int(stop_s * sr)
    if i0 < N:
        out[i0:] = 0
        f0 = int(0.03 * sr); out[max(0, i0 - f0):i0] *= np.linspace(1, 0, min(f0, i0))
        dn = N - i0
        dr = (sine(_midi(drone_root), dn) + 0.5 * sine(_midi(drone_root + 7), dn) + 0.3 * sine(_midi(drone_root + 12), dn)) * env(dn, 0.5, 99, 1, 0.4)
        put(dr * 0.35, stop_s + 0.05)
    return out
