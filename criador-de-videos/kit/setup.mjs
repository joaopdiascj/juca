// node <skill>/kit/setup.mjs <pasta do video>   Prepares a video project on Linux, macOS or Windows. Never installs system programs.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { execFileSync, spawnSync } from 'child_process'; import { fileURLToPath } from 'url';
const KIT = path.dirname(fileURLToPath(import.meta.url)), DST = path.resolve(process.argv[2] || 'video'), win = process.platform === 'win32';
const ok = (c, a) => { try { return spawnSync(c, a, { encoding: 'utf8' }).status === 0; } catch { return false; } };
const py0 = ['python3', 'python', 'py'].find((c) => ok(c, ['-c', 'import sys; assert sys.version_info >= (3, 10)'])), miss = [];
if (+process.versions.node.split('.')[0] < 20) miss.push('Node 20 ou mais novo (nodejs.org)');
if (!py0) miss.push('Python 3.10 ou mais novo (python.org)');
if (!ok('ffmpeg', ['-version']) || !ok('ffprobe', ['-version'])) miss.push('FFmpeg (ffmpeg.org)');
if (miss.length) { console.log('FALTA INSTALAR:\n- ' + miss.join('\n- ')); process.exit(2); }
for (const d of ['in', 'work', 'stills', 'frames', 'out']) fs.mkdirSync(path.join(DST, d), { recursive: true });
for (const d of ['web', 'tools', 'fonts', 'voz', 'render.mjs']) fs.cpSync(path.join(KIT, d), path.join(DST, d), { recursive: true });
const pk = path.join(DST, 'package.json'); if (!fs.existsSync(pk)) fs.writeFileSync(pk, '{"name":"video","private":true,"type":"module"}\n');
const npm = (...a) => execFileSync(win ? 'npm.cmd' : 'npm', a, { cwd: DST, stdio: 'pipe', shell: win });
if (!fs.existsSync(path.join(DST, 'node_modules/playwright')) || !fs.existsSync(path.join(DST, 'node_modules/three'))) npm('i', '--no-audit', '--no-fund', 'three@0.160.0', 'playwright');
fs.cpSync(path.join(DST, 'node_modules/three/build'), path.join(DST, 'web/three/build'), { recursive: true });
fs.cpSync(path.join(DST, 'node_modules/three/examples/jsm'), path.join(DST, 'web/three/examples/jsm'), { recursive: true });
const PY = path.join(DST, '.venv', win ? 'Scripts/python.exe' : 'bin/python');
if (!fs.existsSync(PY)) execFileSync(py0, ['-m', 'venv', path.join(DST, '.venv')], { stdio: 'pipe' });
execFileSync(PY, ['-m', 'pip', 'install', '-q', 'numpy', 'scipy', 'pillow', 'opencv-python-headless', win ? 'pycairo' : 'cairocffi'], { stdio: 'pipe' });
const font = path.join(DST, 'fonts/ArchivoBlack-Regular.ttf');
if (!win) { const fd = path.join(os.homedir(), process.platform === 'darwin' ? 'Library/Fonts' : '.local/share/fonts'); fs.mkdirSync(fd, { recursive: true }); fs.copyFileSync(font, path.join(fd, 'ArchivoBlack-Regular.ttf')); if (ok('fc-cache', ['--version'])) spawnSync('fc-cache', [fd]); }
const cairo = spawnSync(PY, ['-c', 'import sys; sys.path.insert(0, "tools"); import compat; compat.cairo.ImageSurface(compat.cairo.FORMAT_ARGB32, 8, 8)'], { cwd: DST, encoding: 'utf8' }).status === 0;
if (!cairo) console.log('AVISO: falta a biblioteca cairo (legendas). macOS: brew install cairo. Linux: pacote libcairo2.');
if (win) console.log('AVISO: abra ' + font + ' e clique em Instalar, para as legendas usarem a fonte certa.');
console.log('PRONTO: ' + DST + '\nPython do projeto: ' + PY);
