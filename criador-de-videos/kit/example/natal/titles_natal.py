# titles.py: brief's on-screen highlight texts (top of frame), frames_cap -> frames_titles
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat; from compat import cairo
import json, os, shutil, cv2, numpy as np
K = json.load(open('work/K.json')); N = json.load(open('work/phrases.json'))['frames']
SRC, DST = 'frames_cap', 'frames_titles'; os.makedirs(DST, exist_ok=True)
W, H = 1080, 1920; INK = (0x22/255, 0x16/255, 0x24/255)
hx = lambda h: tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
T = [(['JESUS NASCEU EM', '25 DE DEZEMBRO?'], 8, K['freeze'] + 40, '#d23c3c', '#ffffff'),
     (['A BÍBLIA NÃO', 'INFORMA A DATA'], K['qm'] - 6, K['rome'], '#FFC93C', '#221624'),
     (['SÉCULO IV'], K['sec'] - 4, K['debate'] + 10, '#2c6fd0', '#ffffff'),
     (['DUAS EXPLICAÇÕES', 'HISTÓRICAS'], K['split'] + 4, K['left'] + 50, '#6a4aa8', '#ffffff'),
     (['NÃO EXISTE', 'CONSENSO'], K['cons'] - 2, K['famA'], '#d23c3c', '#ffffff')]
def draw(lines, bg, fg, t, life):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); cr = cairo.Context(surf); cr.select_font_face('Archivo Black')
    p = min(1, t / 7); k = 0.5 + 0.5 * (1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2); out = min(1, (life - t) / 5)
    if out < 1: k *= 0.85 + 0.15 * out
    size = 82; cr.set_font_size(size); ws = [cr.text_extents(l)[4] for l in lines]; bw = max(ws) + 90; bh = len(lines) * size * 1.18 + 56
    sc = min(1, 960 / bw) * k; cy = 330
    cr.translate(W / 2, cy); cr.rotate(-0.035); cr.scale(sc, sc)
    cr.set_source_rgba(*INK, out); r = 26; x0, y0 = -bw / 2, -bh / 2
    cr.new_path(); cr.arc(x0 + r, y0 + r, r, 3.1416, 4.712); cr.arc(-x0 - r, y0 + r, r, 4.712, 0); cr.arc(-x0 - r, -y0 - r, r, 0, 1.571); cr.arc(x0 + r, -y0 - r, r, 1.571, 3.1416); cr.close_path()
    path = cr.copy_path(); cr.set_line_width(22); cr.stroke(); cr.append_path(path); cr.set_source_rgba(*hx(bg), out); cr.fill()
    for i, (l, w) in enumerate(zip(lines, ws)):
        y = y0 + 28 + size * 0.92 + i * size * 1.18; cr.move_to(-w / 2, y); cr.text_path(l); tp = cr.copy_path(); cr.new_path()
        if fg == '#ffffff': cr.append_path(tp); cr.set_source_rgba(*INK, out); cr.set_line_width(14); cr.stroke()
        cr.append_path(tp); cr.set_source_rgba(*hx(fg), out); cr.fill()
    return np.frombuffer(surf.get_data(), np.uint8).reshape(H, surf.get_stride() // 4, 4)[:, :W].copy()
for f in range(N):
    src = f'{SRC}/f{f:04d}.jpg'; act = [x for x in T if x[1] <= f < x[2]]
    if not act: shutil.copyfile(src, f'{DST}/f{f:04d}.jpg'); continue
    img = cv2.imread(src).astype(np.uint16)
    for lines, a, b, bg, fg in act:
        ov = draw(lines, bg, fg, f - a, b - a); al = ov[:, :, 3:4].astype(np.uint16); img = ov[:, :, :3].astype(np.uint16) + (img * (255 - al) + 127) // 255
    cv2.imwrite(f'{DST}/f{f:04d}.jpg', np.clip(img, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
print('titles:', len(T))
