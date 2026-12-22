# split_clips.py <voice.mp3> ID1 ID2 ... : cut one character's take (lines separated by long pauses) into work/clips/<ID>.wav
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat
import sys, os, subprocess, numpy as np, wave
SR = 48000; src, ids = sys.argv[1], sys.argv[2:]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
hop = SR // 100; n = len(x) // hop
db = 20 * np.log10(np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1)) + 1e-9); thr = np.percentile(db, 95) - 32
v = db > thr; segs = []; i = 0
while i < n:
    if v[i]:
        j = i
        while j < n and v[j]: j += 1
        segs.append([i, j]); i = j
    else: i += 1
# merge gaps shorter than 0.45 s (inside a line); long gaps separate lines
m = []
for s in segs:
    if m and s[0] - m[-1][1] < 45: m[-1][1] = s[1]
    else: m.append(s)
m = [s for s in m if s[1] - s[0] > 12]
# if too many pieces, merge the closest neighbours until the count matches
while len(m) > len(ids):
    gaps = [m[k + 1][0] - m[k][1] for k in range(len(m) - 1)]; k = int(np.argmin(gaps)); m[k][1] = m[k + 1][1]; del m[k + 1]
if len(m) < len(ids): print('WARNING: found', len(m), 'lines, expected', len(ids)); 
os.makedirs('work/clips', exist_ok=True)
for (a, b), cid in zip(m, ids):
    a0, b0 = max(0, a * hop - int(0.04 * SR)), min(len(x), b * hop + int(0.08 * SR))
    y = x[a0:b0].copy(); f = int(0.01 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    with wave.open(f'work/clips/{cid}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    print(cid, f'{a/100:.2f}-{b/100:.2f}s ({(b0-a0)/SR:.2f}s)')
