// node render.mjs <outdir> "0-1081" | "5,40,..."   (RESUME=1 skips existing frames)
import { chromium } from 'playwright';
import fs from 'fs';
const [out, spec] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const frames = [];
for (const part of spec.split(',')) { if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let i = a; i <= b; i++) frames.push(i); } else frames.push(+part); }
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 300)); });
await p.goto('http://localhost:8765/index.html'); if (process.env.DBG) await p.evaluate((d) => window.DBG = +d, process.env.DBG); await p.waitForFunction('window.ready', null, { timeout: 120000 });
const t0 = Date.now(); let n = 0;
for (const f of frames) {
  const file = `${out}/f${String(f).padStart(4, '0')}.jpg`;
  if (process.env.RESUME && fs.existsSync(file)) continue;
  const url = await p.evaluate((f) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.95); }, f);
  fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64')); n++;
  if (n % 10 === 0 || n === 1) console.log(`frame ${f} done (${n}/${frames.length}) ${((Date.now() - t0) / n / 1000).toFixed(2)} s/frame`);
}
console.log('ALL DONE', n); await b.close();
