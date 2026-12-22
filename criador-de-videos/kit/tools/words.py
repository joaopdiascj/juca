# words.py: estimate the frame each word starts (syllables spread over the voiced time of each phrase).
# Usage: python3 tools/words.py   (reads work/dialogue.wav + work/phrases.json; writes segs into phrases.json and work/words.json)
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat
import json, subprocess, re, numpy as np
SR = 48000; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'work/dialogue.wav', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
hop = SR // 100; n = len(x) // hop; db = 20 * np.log10(np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1)) + 1e-9); v = db > np.percentile(db[db > -80], 90) - 30
segs = []; i = 0
while i < n:
    if v[i]:
        j = i
        while j < n and v[j]: j += 1
        segs.append([i / 100, j / 100]); i = j
    else: i += 1
m = []
for s in segs:
    if m and s[0] - m[-1][1] < 0.12: m[-1][1] = s[1]
    else: m.append(s)
D = json.load(open('work/phrases.json')); D['segs'] = m; json.dump(D, open('work/phrases.json', 'w'), ensure_ascii=False, indent=1)
SPOKEN = {'25': 'vinte e cinco', 'IV': 'quarto'}
syl = lambda w: max(1, len(re.findall(r'[aeiouáéíóúâêôãõy]+', SPOKEN.get(re.sub(r'[^\wÀ-ú]', '', w), w).lower())))
out = []
for p in D['phrases']:
    ws = p['text'].split(); sy = [syl(w) for w in ws]
    iv = [(max(a, p['t0']), min(b, p['t1'])) for a, b in m if b > p['t0'] and a < p['t1']] or [(p['t0'], p['t1'])]
    tv = sum(b - a for a, b in iv)
    def at(fr):
        vv = fr * tv
        for a, b in iv:
            if vv <= b - a: return a + vv
            vv -= b - a
        return iv[-1][1]
    c = 0
    for w, s in zip(ws, sy): out.append((w, round(at(c / sum(sy)) * 30))); c += s
json.dump(out, open('work/words.json', 'w'), ensure_ascii=False)
print(' '.join(f'{w}@{f}' for w, f in out))
