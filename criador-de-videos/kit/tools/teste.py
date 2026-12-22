# teste.py: run with the project's Python, from the project folder. Renders ONE frame of the built-in example, no voice needed -> stills/teste/f0500.jpg
import json, os, subprocess, sys
L = json.load(open('tools/exemplo_lines.json', encoding='utf-8'))
for l in L: l['dur'] = round(len(l['text'].split()) / 2.7, 2)
os.makedirs('work', exist_ok=True); json.dump(L, open('work/lines.json', 'w', encoding='utf-8'), ensure_ascii=False); json.dump({'tail': 1.5}, open('work/tail.json', 'w'))
subprocess.run([sys.executable, 'tools/timeline.py'], check=True, stdout=subprocess.DEVNULL); subprocess.run([sys.executable, 'tools/words.py'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
subprocess.run(['node', 'render.mjs', 'stills/teste', '500'], check=True); f = 'stills/teste/f0500.jpg'
print('TESTE OK: ' + os.path.abspath(f) if os.path.exists(f) and os.path.getsize(f) > 50000 else 'TESTE FALHOU')
