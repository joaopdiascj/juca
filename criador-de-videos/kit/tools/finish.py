# finish.py "Titulo": loudness to -14 LUFS, -1 dBFS limiter, H.264 CRF 17 + AAC, QA.  env: FRAMES, SUFFIX, LIMCOMP
import compat, os, re, subprocess, sys, unicodedata
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('out', exist_ok=True); E = os.environ.get
t = unicodedata.normalize('NFKD', sys.argv[1]).encode('ascii', 'ignore').decode(); out = 'out/' + re.sub(r'[^A-Za-z0-9_-]+', '_', t).strip('_') + E('SUFFIX', '') + '.mp4'
def ff(*a): return subprocess.run(['ffmpeg', '-hide_banner', *a], capture_output=True, text=True, encoding='utf-8', errors='replace')
def loud(p): s = ff('-i', p, '-af', 'loudnorm=print_format=json', '-f', 'null', '-').stderr; return {k: float(v) for k, v in re.findall(r'"input_(i|tp)" : "([-\d.]+)"', s)}
i = loud('work/mix.wav')['i']; g = round(-14 - i + float(E('LIMCOMP', '0')), 2); print(f'mix {i} LUFS -> gain {g} dB')
r = ff('-v', 'error', '-y', '-framerate', '30', '-i', E('FRAMES', 'frames') + '/f%04d.jpg', '-i', 'work/mix.wav', '-filter_complex', f'[1:a]volume={g}dB,alimiter=limit=0.891:level=false:attack=2:release=60,aresample=48000[a]',
       '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', '-movflags', '+faststart', out)
if r.returncode: sys.exit(r.stderr)
print('QA', loud(out)); q = ff('-i', out, '-vf', 'freezedetect=n=0.001:d=0.4,blackdetect=d=0.05:pix_th=0.05', '-an', '-f', 'null', '-').stderr
print('\n'.join(l for l in q.splitlines() if 'freeze_' in l or 'black_' in l) or 'no freezes >=0.4s, no black frames')
ff('-v', 'error', '-y', '-i', out, '-vf', 'fps=1,scale=180:-1,tile=9x4', '-frames:v', '1', 'out/qa_sheet.jpg'); print(out)
