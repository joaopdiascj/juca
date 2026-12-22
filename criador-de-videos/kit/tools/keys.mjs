// node tools/keys.mjs : writes work/K.json (story key frames) and work/west.json (letterbox per frame) from web/story.js. Run after every timing change.
import fs from 'fs'; fs.existsSync('web/package.json') || fs.writeFileSync('web/package.json', '{"type":"module"}\n');
const m = await import(new URL('../web/story.js', import.meta.url)); fs.writeFileSync('work/K.json', JSON.stringify(m.K));
fs.writeFileSync('work/west.json', JSON.stringify(Array.from({ length: m.FRAMES }, (_, f) => (m.SHOTS.some((s) => s.light === 'west' && f >= s.a && f < s.b) ? 1 : 0)))); console.log('K.json', Object.keys(m.K).length, 'keys,', m.FRAMES, 'frames');
