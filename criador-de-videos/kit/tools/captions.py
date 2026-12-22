# Dynamic word-by-word captions burned onto frames/ -> frames_cap/
# Words pop in as they are spoken; keywords keep a colour that matches the film (copper beard, gold money, blue czar, red punishment).
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat; from compat import cairo
import json, re, math, os, sys, cv2, numpy as np
FPS, W, H = 30, 1080, 1920
D = json.load(open('work/phrases.json'))
segs = D['segs']
SRC, DST = 'frames', 'frames_cap'
os.makedirs(DST, exist_ok=True)

def syl(w): return max(1, len(re.findall(r'[aeiouáéíóúâêôãõày]+', w.lower())))
# display overrides: spoken words -> one caption token
OVR = {}
COL = {  # keyword -> colour (vermes / esgrima)
    'DOIS': '#FFC93C', 'MACHOS': '#FFC93C', 'ARMAS': '#FF5D52', 'ATACAR': '#FF5D52', 'ENGRAVIDAR': '#FF8FC0', 'BIZARRO': '#C08BFF', 'ADULTO': '#C08BFF',
    'VERMES': '#6FD8FF', 'MARINHOS': '#6FD8FF', 'HERMAFRODITAS': '#FF8FC0', 'MASCULINOS': '#6FD8FF', 'FEMININOS': '#FF8FC0', 'ESPADA': '#FFC93C',
    'INSEMINAR': '#7CE35A', 'DOADOR': '#6FD8FF', 'OVOS': '#FFE27A', 'PAI': '#6FD8FF', 'NINGUÉM': '#FF5D52', 'MATERNIDADE': '#FF8FC0',
    'MARQUE': '#7CE35A', 'COMENTÁRIOS': '#7CE35A', 'AMIGO': '#FFC93C', 'LUTA': '#FF5D52', 'ABSURDO': '#C08BFF',
}
HL = '#FFE27A'  # current-word highlight for non-keywords

# ---- word timings: syllables spread over the voiced time inside each phrase ----
words = []  # (text, t0, phrase_index)
for pi, p in enumerate(D['phrases']):
    toks = OVR.get(p['text'])
    if toks is None:
        SPK = {}
        toks = [(re.sub(r'[,.:;…!]', '', w).upper(), SPK.get(w, w)) for w in p['text'].split()]
    sy = [sum(syl(x) for x in spoken.split()) for _, spoken in toks]
    iv = [(max(a, p['t0']), min(b, p['t1'])) for a, b in segs if b > p['t0'] and a < p['t1']]
    iv = [x for x in iv if x[1] - x[0] > 0.01] or [(p['t0'], p['t1'])]
    tot_v = sum(b - a for a, b in iv)
    def at(frac):
        v = frac * tot_v
        for a, b in iv:
            if v <= b - a + 1e-9: return a + v
            v -= b - a
        return iv[-1][1]
    c = 0
    for (disp, _), s in zip(toks, sy):
        words.append((disp, at(c / sum(sy)), pi)); c += s
# ---- chunks: up to 3 words / 15 chars, never across a phrase end ----
chunks, cur = [], []
for w in words:
    if cur and (cur[-1][2] != w[2] or len(cur) >= 3 or sum(len(x[0]) + 1 for x in cur) + len(w[0]) > 15):
        chunks.append(cur); cur = []
    cur.append(w)
chunks.append(cur)
FUNC = {'DE', 'NA', 'A', 'O', 'UMA', 'DA', 'PROS', 'POR', 'E', 'EM', 'OU', 'QUE', 'MAIS', 'QUEM', 'SUA', 'COM', 'PELA'}
changed = True
while changed:
    changed = False
    for i in range(len(chunks) - 1):
        ch, nx = chunks[i], chunks[i + 1]
        if len(ch) > 1 and ch[-1][0] in FUNC and nx[0][2] == ch[-1][2] and len(nx) < 3:
            nx.insert(0, ch.pop()); changed = True
spans = []
for i, ch in enumerate(chunks):
    a = ch[0][1] - 0.05
    pend = D['phrases'][ch[-1][2]]['t1']
    b = min(pend + 0.35, chunks[i + 1][0][1] - 0.05) if i + 1 < len(chunks) else D['duration']
    spans.append((a, b))
json.dump([[[w[0], round(w[1], 3)] for w in ch] for ch in chunks], open('work/caption_words.json', 'w'), ensure_ascii=False, indent=0)

def hexrgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
FONT, SIZE = 'Archivo Black', 104
INK = hexrgb('#221624')
Y0, YTOP = 1470, 1300  # caption baseline; overlay band rows
def ease_back(t):
    t = min(1, max(0, t)); c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2

def draw(f):
    t = f / FPS
    ci = next((i for i, (a, b) in enumerate(spans) if a <= t < b), None)
    if ci is None: return None, None
    ch = chunks[ci]
    vis = [w for w in ch if w[1] - 0.03 <= t]
    if not vis: return None, None
    cur_i = len(vis) - 1
    # key for caching: visible words + their pop phases
    pops = tuple(min(6, int((t - w[1]) * FPS)) for w in vis)
    a0, b0 = spans[ci]; fade = min(1, (b0 - t) * FPS / 3)
    key = (ci, len(vis), pops, round(fade, 2))
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, 300)
    cr = cairo.Context(surf)
    cr.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_NORMAL); cr.set_font_size(SIZE)
    sp = SIZE * 0.45
    widths = [cr.text_extents(w[0])[4] for w in ch]  # layout uses all chunk words so nothing shifts as words appear
    total = sum(widths) + sp * (len(ch) - 1)
    scale_line = min(1.0, (W - 230) / total)  # keep clear of the TikTok/Reels side buttons
    x = W / 2 - total * scale_line / 2
    by = Y0 - YTOP
    for k, w in enumerate(ch):
        wd = widths[k] * scale_line
        if k < len(vis):
            p = ease_back((t - w[1]) * FPS / 5)
            s = scale_line * (0.55 + 0.45 * p) * (1.08 if k == cur_i else 1.0)
            col = COL.get(w[0].rstrip('?'), HL if k == cur_i else '#FFFFFF')
            cx = x + wd / 2
            cr.save(); cr.translate(cx, by - SIZE * 0.35 + (1 - min(1, p)) * 18); cr.scale(s, s); cr.rotate(math.radians(-2 if k % 2 else 2) * (1 if k == cur_i else 0.4))
            cr.move_to(-widths[k] / 2, SIZE * 0.35); cr.text_path(w[0]); path = cr.copy_path(); cr.new_path()
            # drop shadow
            cr.save(); cr.translate(0, 9); cr.append_path(path); cr.set_source_rgba(*INK, 0.55 * fade); cr.set_line_width(26); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke_preserve(); cr.fill(); cr.restore()
            cr.append_path(path); cr.set_source_rgba(*INK, fade); cr.set_line_width(22); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
            cr.append_path(path); cr.set_source_rgba(*hexrgb(col), fade); cr.fill()
            # glossy top highlight
            cr.append_path(path); cr.clip(); cr.rectangle(-widths[k], -SIZE, widths[k] * 2, SIZE * 0.62); cr.set_source_rgba(1, 1, 1, 0.16 * fade); cr.fill(); cr.reset_clip()
            cr.restore()
        x += wd + sp * scale_line
    buf = np.frombuffer(surf.get_data(), np.uint8).reshape(surf.get_height(), surf.get_stride() // 4, 4)[:, :W]
    return key, buf.copy()

last_key, last = None, None
for f in range(D['frames']):
    img = cv2.imread(f'{SRC}/f{f:04d}.jpg')
    key, ov = draw(f)
    if ov is not None:
        band = img[YTOP:YTOP + ov.shape[0]].astype(np.uint16)
        a = ov[:, :, 3:4].astype(np.uint16)
        # cairo is premultiplied BGRA: out = src + dst*(1-a)
        band = ov[:, :, :3].astype(np.uint16) + (band * (255 - a) + 127) // 255
        img[YTOP:YTOP + ov.shape[0]] = np.clip(band, 0, 255).astype(np.uint8)
    cv2.imwrite(f'{DST}/f{f:04d}.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 95])
print('captions burned:', len(chunks), 'chunks,', len(words), 'words')
