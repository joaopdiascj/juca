// node render.mjs <outdir> "0-1081" | "5,40,..."   (RESUME=1 skips existing frames, DBG=2 debug view). Serves web/ by itself.
import { chromium } from 'playwright'; import fs from 'fs'; import path from 'path'; import http from 'http'; import { fileURLToPath } from 'url';
const WEB = path.join(path.dirname(fileURLToPath(import.meta.url)), 'web'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.normalize(path.join(WEB, decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(WEB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((k) => srv.listen(0, '127.0.0.1', k)); const URL0 = `http://127.0.0.1:${srv.address().port}`;
const [out, spec] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const frames = [];
for (const part of spec.split(',')) { if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let i = a; i <= b; i++) frames.push(i); } else frames.push(+part); }
const args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl']; let b;
for (const o of [{}, { channel: 'chrome' }, { channel: 'msedge' }]) { try { b = await chromium.launch({ ...o, args }); break; } catch {} }
if (!b) { console.log('FALTA UM NAVEGADOR: instale o Google Chrome ou rode "npx playwright install chromium".'); process.exit(2); }
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 300)); });
await p.goto(URL0 + '/index.html'); if (process.env.DBG) await p.evaluate((d) => { window.DBG = +d; }, process.env.DBG); await p.waitForFunction('window.ready', null, { timeout: 180000 });
const t0 = Date.now(); let n = 0;
for (const f of frames) {
  const file = path.join(out, `f${String(f).padStart(4, '0')}.jpg`); if (process.env.RESUME && fs.existsSync(file)) continue;
  const url = await p.evaluate((f) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.95); }, f);
  fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); n++;
  if (n % 10 === 0 || n === 1) console.log(`frame ${f} done (${n}/${frames.length}) ${((Date.now() - t0) / n / 1000).toFixed(2)} s/frame`);
}
console.log('ALL DONE', n); await b.close(); srv.close();
