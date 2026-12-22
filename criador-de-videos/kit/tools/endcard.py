# endcard.py: draws the closing message over the last seconds (frames_cap -> frames_final)
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat; from compat import cairo
import json, os, shutil, cv2, numpy as np
K = json.load(open('work/K.json')); D = json.load(open('work/phrases.json')); N = D['frames']
SRC, DST = 'frames_cap', 'frames_final'; os.makedirs(DST, exist_ok=True)
W, H = 1080, 1920; INK = (0x22/255, 0x16/255, 0x24/255)
LINES = [('NÃO TENTE FARMAR AURA.', (1, 1, 1), 84), ('SEJA VOCÊ MESMO.', (1, 0.79, 0.24), 96), ('OU PELO MENOS', (1, 0.56, 0.75), 64), ('NÃO BATA NA CADEIRA.', (1, 0.56, 0.75), 70)]
def card(t):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); cr = cairo.Context(surf)
    a = min(1, t * 4)
    cr.set_source_rgba(0.08, 0.06, 0.12, 0.55 * a); cr.rectangle(0, 0, W, H); cr.fill()
    cr.select_font_face('Archivo Black'); y = 700
    for i, (txt, col, size) in enumerate(LINES):
        p = min(1, max(0, (t - i * 0.18) * 5)); 
        if p <= 0: y += size * 1.35; continue
        sc = 0.6 + 0.4 * (1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2)
        cr.set_font_size(size); ext = cr.text_extents(txt); s2 = min(1, 980 / ext[4])
        cr.save(); cr.translate(W / 2, y); cr.scale(sc * s2, sc * s2); cr.move_to(-ext[4] / 2, size * 0.35); cr.text_path(txt); path = cr.copy_path(); cr.new_path()
        cr.append_path(path); cr.set_source_rgba(*INK, 1); cr.set_line_width(size * 0.24); cr.set_line_join(cairo.LINE_JOIN_ROUND); cr.stroke()
        cr.append_path(path); cr.set_source_rgba(*col, 1); cr.fill(); cr.restore()
        y += size * 1.45
    return np.frombuffer(surf.get_data(), np.uint8).reshape(H, surf.get_stride() // 4, 4)[:, :W].copy()
for f in range(N):
    src = f'{SRC}/f{f:04d}.jpg'
    if f < K['card']: shutil.copyfile(src, f'{DST}/f{f:04d}.jpg'); continue
    img = cv2.imread(f'frames/f{f:04d}.jpg').astype(np.uint16); ov = card((f - K['card']) / 30)  # raw frame: no captions under the end card
    a = ov[:, :, 3:4].astype(np.uint16); img = ov[:, :, :3].astype(np.uint16) + (img * (255 - a) + 127) // 255
    cv2.imwrite(f'{DST}/f{f:04d}.jpg', np.clip(img, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
print('end card from frame', K['card'])
