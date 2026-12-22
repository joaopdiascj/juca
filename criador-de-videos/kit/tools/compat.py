# compat.py: same tools on Linux, macOS and Windows (cairo binding, UTF-8 text files, emoji font).
import builtins, io, os, sys, subprocess
try: import cairocffi as cairo
except Exception: import cairo
_open = builtins.open
def _utf8(f, mode='r', *a, **k):
    if 'b' not in mode and 'encoding' not in k and len(a) < 2: k['encoding'] = 'utf-8'
    return _open(f, mode, *a, **k)
builtins.open = _utf8
for s in (sys.stdout, sys.stderr):
    try: s.reconfigure(encoding='utf-8')
    except Exception: pass
def emoji_font():
    c = [r'C:\Windows\Fonts\seguiemj.ttf', '/System/Library/Fonts/Apple Color Emoji.ttc', '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf']
    for f in c:
        if os.path.exists(f): return f, (160 if f.endswith('.ttc') else 109)
    try: return [l.split(':')[0] for l in subprocess.run(['fc-list'], capture_output=True, text=True).stdout.splitlines() if 'emoji' in l.lower()][0], 109
    except Exception: raise SystemExit('Sem fonte de emoji: instale a Noto Color Emoji ou tire os emojis dos títulos.')
def bold_font(): return os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts', 'ArchivoBlack-Regular.ttf')
