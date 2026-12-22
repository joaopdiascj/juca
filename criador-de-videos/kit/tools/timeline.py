# timeline.py: builds web/timeline.js (+ work/phrases.json, work/dialogue.wav) from per-line durations.
# lines.json: [{"id","who","text","dur","pre"}]  pre = silence/action before the line (s). With wav clips in work/clips/<id>.wav their real length is used.
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat
import json, os, sys, subprocess, numpy as np, wave
SR = 48000
L = json.load(open('work/lines.json'))
t = 0.0; TL = {}; phrases = []; mix = np.zeros(int(60 * SR))
for ln in L:
    t += ln.get('pre', 0.3)
    clip = f"work/clips/{ln['id']}.wav"
    if os.path.exists(clip):
        with wave.open(clip) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; d = len(x) / SR
        i = int(t * SR); mix[i:i + len(x)] += x
    else: d = ln['dur']
    TL[ln['id']] = [round(t * 30), round((t + d) * 30)]
    if ln.get('text'): phrases.append({'text': ln['text'], 't0': t, 't1': t + d, 'f0': round(t * 30), 'f1': round((t + d) * 30), 'who': ln['who']})
    t += d
tail = json.load(open('work/tail.json'))['tail'] if os.path.exists('work/tail.json') else 3.2
total = t + tail; FR = round(total * 30)
open('web/timeline.js', 'w').write('export const TL = ' + json.dumps(TL) + ';\nexport const FRAMES = ' + str(FR) + ';\n')
json.dump({'duration': total, 'frames': FR, 'phrases': phrases, 'segs': [[p['t0'], p['t1']] for p in phrases]}, open('work/phrases.json', 'w'), ensure_ascii=False, indent=1)
mix = mix[:int(total * SR)]
with wave.open('work/dialogue.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print(f'total {total:.2f}s, {FR} frames'); [print(k, v, f'{v[0]/30:.2f}-{v[1]/30:.2f}') for k, v in TL.items()]
