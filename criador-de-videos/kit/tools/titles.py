# titles.py: highlight texts (top), freeze cards (center), western letterbox. frames_cap -> frames_titles
import os, sys; sys.path.insert(0, os.path.join(os.getcwd(), "tools")); import compat; from compat import cairo
import json, os, shutil, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
K = json.load(open('work/K.json')); N = json.load(open('work/phrases.json'))['frames']; WEST = json.load(open('work/west.json'))
SRC, DST = 'frames_cap', 'frames_titles'; os.makedirs(DST, exist_ok=True)
W, H = 1080, 1920; INK = (0x22/255, 0x16/255, 0x24/255)
hx = lambda h: tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))
EMOJI_FONT, EMOJI_PX = compat.emoji_font()
def emoji(ch, px):
    f = ImageFont.truetype(EMOJI_FONT, EMOJI_PX); im = Image.new('RGBA', (220, 220), (0, 0, 0, 0)); ImageDraw.Draw(im).text((8, 8), ch, font=f, embedded_color=True)
    im = im.crop(im.getbbox()).resize((px, px), Image.LANCZOS); a = np.array(im); return cv2.cvtColor(a, cv2.COLOR_RGBA2BGRA)
EMO = emoji('😂', 150)
TOP = [(['DOIS MACHOS'], K['open'] + 2, K['armas'] - 2, '#FFC93C', '#221624'),
       (['ARMAS PRA FORA'], K['armas'], K['atacar'], '#d23c3c', '#ffffff'),
       (['VERMES MARINHOS'], K['reveal'] + 70, K['anat'] + 30, '#2c6fd0', '#ffffff'),
       (['HERMAFRODITAS'], K['sym'] - 2, K['ppart'] + 10, '#ff5fa0', '#ffffff'),
       (['ESGRIMA', 'REPRODUTIVA'], K['duel'] + 4, K['duel2'] + 10, '#6a4aa8', '#ffffff'),
       (['NINGUÉM QUER', 'A MATERNIDADE'], K['pB'] + 14, K['frz1'], '#d23c3c', '#ffffff')]
MID = [(['A NATUREZA', 'NÃO TEM LIMITES'], K['frz1'], K['final'], '#FFC93C', '#221624', False),
       (['MARQUE O', 'SUSPEITO'], K['frz2'], N + 10, '#7CE35A', '#221624', True)]
def plate(lines, bg, fg, t, life, cy, size, rot=-0.035):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); cr = cairo.Context(surf); cr.select_font_face('Archivo Black')
    p = min(1, t / 6); k = 0.5 + 0.5 * (1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2); out = max(0, min(1, (life - t) / 4))
    cr.set_font_size(size); ws = [cr.text_extents(l)[4] for l in lines]; bw = max(ws) + 90; bh = len(lines) * size * 1.18 + 56
    sc = min(1, 980 / bw) * k
    cr.translate(W / 2, cy); cr.rotate(rot); cr.scale(sc, sc)
    r = 26; x0, y0 = -bw / 2, -bh / 2
    cr.new_path(); cr.arc(x0 + r, y0 + r, r, 3.1416, 4.712); cr.arc(-x0 - r, y0 + r, r, 4.712, 0); cr.arc(-x0 - r, -y0 - r, r, 0, 1.571); cr.arc(x0 + r, -y0 - r, r, 1.571, 3.1416); cr.close_path()
    path = cr.copy_path(); cr.set_source_rgba(*INK, out); cr.set_line_width(22); cr.stroke(); cr.append_path(path); cr.set_source_rgba(*hx(bg), out); cr.fill()
    for i, (l, w) in enumerate(zip(lines, ws)):
        y = y0 + 28 + size * 0.92 + i * size * 1.18; cr.move_to(-w / 2, y); cr.text_path(l); tp = cr.copy_path(); cr.new_path()
        if fg == '#ffffff': cr.append_path(tp); cr.set_source_rgba(*INK, out); cr.set_line_width(14); cr.stroke()
        cr.append_path(tp); cr.set_source_rgba(*hx(fg), out); cr.fill()
    a = np.frombuffer(surf.get_data(), np.uint8).reshape(H, surf.get_stride() // 4, 4)[:, :W].copy()
    return a, (W / 2 + (bw / 2 - 30) * sc, cy - bh / 2 * sc)
def over(img, ov):
    al = ov[:, :, 3:4].astype(np.uint16); return ov[:, :, :3].astype(np.uint16) + (img * (255 - al) + 127) // 255
for f in range(N):
    src = f'{SRC}/f{f:04d}.jpg'; img = cv2.imread(src).astype(np.uint16)
    if WEST[f] and f >= K['open']:  # cinematic letterbox for the western duel look
        bar = 120; img[:bar] = 0; img[-bar:] = 0
    for lines, a, b, bg, fg in TOP:
        if a <= f < b: img = over(img, plate(lines, bg, fg, f - a, b - a, 330, 82)[0])
    for lines, a, b, bg, fg, emo in MID:
        if a <= f < b:
            ov, (ex, ey) = plate(lines, bg, fg, f - a, 999, 400, 112, -0.05); img = over(img, ov)
            if emo and f - a >= 4:
                s = int(150 * min(1, (f - a - 3) / 4)); e = cv2.resize(EMO, (s, s)); x0, y0 = int(ex - s / 2), int(ey - s / 2)
                al = e[:, :, 3:4].astype(np.uint16); reg = img[y0:y0 + s, x0:x0 + s]; img[y0:y0 + s, x0:x0 + s] = e[:, :, :3].astype(np.uint16) * al // 255 + reg * (255 - al) // 255
    cv2.imwrite(f'{DST}/f{f:04d}.jpg', np.clip(img, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
print('titles done')
