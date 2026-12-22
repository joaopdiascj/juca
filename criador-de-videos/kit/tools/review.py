# review.py <video.mp4> -> work/review/{cuts,phrases,captions}.jpg + work/review/report.txt
# Builds the sheets for the mandatory post-render review (see SKILL.md, Stage 4.7):
#   cuts.jpg     every detected cut: frame just before | just after, labelled with what the narrator is saying at that moment
#   phrases.jpg  middle frame of every spoken phrase, labelled with the phrase (does the picture show what is said?)
#   captions.jpg every caption chunk as it appears on screen, labelled with the words that should be heard
#   report.txt   automatic checks: captions vs phrase windows, captions vs voice activity, cut list, duration/QA numbers
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat
import sys, os, json, re, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont
V = sys.argv[1]; OUT = 'work/review'; os.makedirs(OUT, exist_ok=True)
D = json.load(open('work/phrases.json')); PH = D['phrases']
CW = json.load(open('work/caption_words.json')) if os.path.exists('work/caption_words.json') else []
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', V], capture_output=True, text=True).stdout)
try: FONT = ImageFont.truetype(compat.bold_font(), 15)
except Exception: FONT = ImageFont.load_default()
def frame(t, w=216):
    t = min(max(0, t), dur - 0.04)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', V, '-frames:v', '1', '-vf', f'scale={w}:-1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    from io import BytesIO
    return Image.open(BytesIO(raw)).convert('RGB')
def said_at(t):
    for p in PH:
        if p['t0'] - 0.05 <= t <= p['t1'] + 0.05: return p['text']
    nxt = [p for p in PH if p['t0'] > t]
    return '(pausa) próximo: ' + (nxt[0]['text'] if nxt else 'fim')
def wrap(s, n=24):
    out, line = [], ''
    for w in s.split():
        if len(line) + len(w) + 1 > n: out.append(line); line = w
        else: line = (line + ' ' + w).strip()
    return out + [line]
def sheet(items, path, cols=6, w=216):
    h = int(w * 16 / 9); lab = 64
    rows = (len(items) + cols - 1) // cols
    im = Image.new('RGB', (cols * w, rows * (h + lab)), 'white'); dr = ImageDraw.Draw(im)
    for i, (img, txt) in enumerate(items):
        x, y = (i % cols) * w, (i // cols) * (h + lab)
        im.paste(img.resize((w, h)), (x, y + lab))
        for k, l in enumerate(wrap(txt)[:4]): dr.text((x + 3, y + 2 + k * 15), l, fill='black', font=FONT)
    im.save(path, quality=82)
# --- cuts (scene changes) ---
sc = subprocess.run(['ffmpeg', '-hide_banner', '-i', V, '-vf', "select='gt(scene,0.28)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
cuts = [float(x) for x in re.findall(r'pts_time:([\d.]+)', sc)]
items = []
for t in cuts:
    pair = Image.new('RGB', (216, 384), 'white'); a, b = frame(t - 0.1, 108), frame(t + 0.07, 108)
    pair.paste(a.resize((108, 192)), (0, 96)); pair.paste(b.resize((108, 192)), (108, 96))
    items.append((pair, f'CORTE {t:.2f}s | ouvindo: {said_at(t)}'))
if items: sheet(items, f'{OUT}/cuts.jpg', 6)
# --- phrases ---
sheet([(frame((p['t0'] + p['t1']) / 2), f"{(p['t0']+p['t1'])/2:.1f}s: {p['text']}") for p in PH], f'{OUT}/phrases.jpg', 6)
# --- captions ---
if CW: sheet([(frame(ch[-1][1] + 0.12), f"{ch[0][1]:.2f}s legenda: {' '.join(w for w, _ in ch)}") for ch in CW], f'{OUT}/captions.jpg', 8, 160)
# --- automatic checks ---
SR = 16000
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.environ.get('VOICE', 'in/voice.mp3'), '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768; hop = SR // 100; n = len(x) // hop
db = 20 * np.log10(np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1)) + 1e-9); thr = np.percentile(db, 90) - 30
rep = [f'video {dur:.2f}s | phrases end {PH[-1]["t1"]:.2f}s | cuts: ' + ', '.join(f'{c:.2f}' for c in cuts)]
bad = 0
for ch in CW:
    for w, t in ch:
        i = int(t * 100); win = db[max(0, i - 4):i + 12]
        if len(win) and win.max() < thr: rep.append(f'! "{w}" at {t:.2f}s: no voice within ~120 ms (caption may be early/late)'); bad += 1
        if not any(p['t0'] - 0.1 <= t <= p['t1'] + 0.05 for p in PH): rep.append(f'! "{w}" at {t:.2f}s falls outside every phrase window'); bad += 1
for t in cuts:
    near = [p for p in PH if abs(p['t0'] - t) < 0.5 or abs(p['t1'] - t) < 0.5]
    if not near: rep.append(f'? cut at {t:.2f}s is in the middle of: "{said_at(t)}" (fine only if the shot change illustrates that word)')
rep.append(f'automatic caption issues: {bad}')
open(f'{OUT}/report.txt', 'w').write('\n'.join(rep)); print('\n'.join(rep))
