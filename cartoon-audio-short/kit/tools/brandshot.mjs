import { chromium } from 'playwright';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1080,height:3000}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:8765/brand.html'); await p.waitForFunction('window.done',null,{timeout:60000});
for (const id of ['sq','vt','sq2']) { const u=await p.evaluate(i=>document.getElementById(i).toDataURL('image/png'),id); (await import('fs')).writeFileSync(`brand/${id}.png`,Buffer.from(u.split(',')[1],'base64')); }
await b.close();
