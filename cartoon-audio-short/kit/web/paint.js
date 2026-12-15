// Painted canvas textures: flat colour, dark seams, soft noise. All deterministic.
const R = (s) => { let x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
const speckle = (g, w, h, n, col, a, seed, r = 2) => {
  g.fillStyle = col;
  for (let i = 0; i < n; i++) { g.globalAlpha = a * (0.4 + 0.6 * R(seed + i * 3.1)); g.beginPath(); g.ellipse(R(seed + i) * w, R(seed + i * 1.7) * h, r * (0.5 + R(seed + i * 2.3)), r * 0.6 * (0.5 + R(seed + i * 4.1)), R(i) * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
};
const strokes = (g, w, h, n, col, a, seed, len = 40, lw = 2, ang = 0) => {
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = R(seed + i) * w, y = R(seed + i * 1.3) * h, l = len * (0.5 + R(seed + i * 2.7));
    g.globalAlpha = a * (0.4 + 0.6 * R(seed + i * 5.3));
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l + (R(i) - 0.5) * 3); g.stroke();
  }
  g.globalAlpha = 1;
};

// horizontal logs (izba walls): rounded log bands with dark gaps
export function logs(base = '#b07a45', seed = 1, n = 8) {
  const c = cv(512, 512), g = c.getContext('2d'), h = 512 / n;
  g.fillStyle = '#3b2416'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) {
    const y = i * h, gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, mixc(base, '#ffffff', 0.12)); gr.addColorStop(0.45, base); gr.addColorStop(1, mixc(base, '#3b2416', 0.45));
    g.fillStyle = gr; g.beginPath(); g.roundRect(-10, y + 3, 532, h - 6, h * 0.45); g.fill();
    strokes(g, 512, h, 30, mixc(base, '#3b2416', 0.5), 0.35, seed + i * 17, 60, 2);
    g.save(); g.translate(0, y); strokes(g, 512, h - 6, 18, mixc(base, '#3b2416', 0.4), 0.3, seed + i * 31, 80, 1.5); g.restore();
  }
  return c;
}
export function planks(base = '#9a6b3f', seed = 2, n = 6, vertical = true) {
  const c = cv(512, 512), g = c.getContext('2d'), w = 512 / n;
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) {
    g.fillStyle = mixc(base, i % 2 ? '#ffffff' : '#000000', 0.06 + 0.05 * R(seed + i));
    if (vertical) g.fillRect(i * w, 0, w, 512); else g.fillRect(0, i * w, 512, w);
  }
  strokes(g, 512, 512, 120, mixc(base, '#2a1a10', 0.5), 0.25, seed, 70, 1.6, vertical ? Math.PI / 2 : 0);
  g.fillStyle = mixc(base, '#1e120a', 0.7);
  for (let i = 0; i <= n; i++) { if (vertical) g.fillRect(i * w - 2, 0, 4, 512); else g.fillRect(0, i * w - 2, 512, 4); }
  speckle(g, 512, 512, 30, '#2a1a10', 0.5, seed + 9, 3);
  return c;
}
export function cobbles(base = '#8f8a86', seed = 3) {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = mixc(base, '#2b2622', 0.55); g.fillRect(0, 0, 512, 512);
  const n = 9, s = 512 / n;
  for (let j = 0; j < n; j++) for (let i = -1; i <= n; i++) {
    const x = i * s + (j % 2) * s / 2 + (R(seed + i * 7 + j * 13) - 0.5) * 6, y = j * s;
    g.fillStyle = mixc(base, R(i + j * 9 + seed) > 0.5 ? '#ffffff' : '#5a524c', 0.15 * R(i * 3 + j));
    g.beginPath(); g.roundRect(x + 4, y + 4, s - 8, s - 8, 14); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.roundRect(x + 8, y + 7, s - 22, 8, 4); g.fill();
  }
  return c;
}
export function dirt(base = '#a5855c', seed = 4) {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, 260, mixc(base, '#4a3420', 0.5), 0.35, seed, 5);
  speckle(g, 512, 512, 160, mixc(base, '#ffffff', 0.4), 0.3, seed + 5, 3);
  return c;
}
export function grass(base = '#6fae3f', seed = 5) {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, 300, mixc(base, '#1f4a1a', 0.5), 0.35, seed, 6);
  strokes(g, 512, 512, 400, mixc(base, '#d8f07a', 0.5), 0.35, seed + 3, 10, 2, -Math.PI / 2);
  return c;
}
export function plaster(base = '#f1e8d8', seed = 6) {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, 120, mixc(base, '#8b7d6a', 0.5), 0.15, seed, 12);
  return c;
}
export function shingles(base = '#5d7f3c', seed = 7) {
  const c = cv(512, 512), g = c.getContext('2d'), rows = 10, h = 512 / rows, w = 512 / 8;
  g.fillStyle = mixc(base, '#10160c', 0.6); g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < rows; j++) for (let i = -1; i <= 8; i++) {
    const x = i * w + (j % 2) * w / 2, y = j * h;
    g.fillStyle = mixc(base, R(i * 5 + j * 11 + seed) > 0.5 ? '#ffffff' : '#000000', 0.08 * R(i + j));
    g.beginPath(); g.roundRect(x + 2, y, w - 4, h + 6, [0, 0, w * 0.4, w * 0.4]); g.fill();
  }
  return c;
}
export function stripes(cols, seed = 8, n = 8, twist = 0.5) { // onion dome spiral stripes
  const c = cv(512, 512), g = c.getContext('2d'), w = 512 / n;
  for (let i = -n; i < 2 * n; i++) {
    g.fillStyle = cols[((i % cols.length) + cols.length) % cols.length];
    g.beginPath(); g.moveTo(i * w, 512); g.lineTo(i * w + w, 512); g.lineTo(i * w + w + 512 * twist, 0); g.lineTo(i * w + 512 * twist, 0); g.fill();
  }
  g.strokeStyle = 'rgba(30,20,30,0.55)'; g.lineWidth = 3;
  for (let i = -n; i < 2 * n; i++) { g.beginPath(); g.moveTo(i * w, 512); g.lineTo(i * w + 512 * twist, 0); g.stroke(); }
  return c;
}
export function water(seed = 9) {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = '#3f8fb5'; g.fillRect(0, 0, 512, 512);
  strokes(g, 512, 512, 160, '#bfe8f5', 0.5, seed, 26, 3, 0);
  strokes(g, 512, 512, 120, '#2a6b8e', 0.5, seed + 2, 34, 3, 0);
  return c;
}
export function sail(seed = 10) {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#f3ead2'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#d9cba8'; for (let i = 0; i < 6; i++) g.fillRect(i * 43, 0, 3, 256);
  return c;
}
export function flag() { // period Russian tricolour-ish banner (white/blue/red)
  const c = cv(256, 192), g = c.getContext('2d');
  ['#f6f3ea', '#2c56a8', '#c8343a'].forEach((col, i) => { g.fillStyle = col; g.fillRect(0, i * 64, 256, 64); });
  return c;
}
// the decree: parchment with a pictogram (bearded face -> coin)
export function decree(stamped = 1) {
  const c = cv(512, 680), g = c.getContext('2d');
  g.fillStyle = '#efdcae'; g.fillRect(0, 0, 512, 680);
  speckle(g, 512, 680, 60, '#b8955a', 0.25, 3, 14);
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 10; g.strokeRect(14, 14, 484, 652);
  g.fillStyle = '#5a2a1c'; g.font = 'bold 74px Georgia, serif'; g.textAlign = 'center'; g.fillText('УКАЗЪ', 256, 110);
  // face with beard
  const fx = 150, fy = 300;
  g.fillStyle = '#ffe2c2'; g.strokeStyle = '#241726'; g.lineWidth = 8;
  g.beginPath(); g.ellipse(fx, fy - 20, 70, 74, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#6b4226'; g.beginPath(); g.moveTo(fx - 66, fy - 10); g.quadraticCurveTo(fx, fy + 10, fx + 66, fy - 10);
  g.quadraticCurveTo(fx + 60, fy + 120, fx, fy + 170); g.quadraticCurveTo(fx - 60, fy + 120, fx - 66, fy - 10); g.fill(); g.stroke();
  g.fillStyle = '#241726'; g.beginPath(); g.arc(fx - 24, fy - 34, 8, 0, 7); g.arc(fx + 24, fy - 34, 8, 0, 7); g.fill();
  // arrow
  g.lineWidth = 14; g.beginPath(); g.moveTo(250, 320); g.lineTo(330, 320); g.stroke();
  g.beginPath(); g.moveTo(320, 290); g.lineTo(350, 320); g.lineTo(320, 350); g.stroke();
  // coin
  g.fillStyle = '#d98a4a'; g.lineWidth = 8; g.beginPath(); g.arc(420, 320, 56, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f2b67a'; g.beginPath(); g.arc(412, 310, 30, 0, 7); g.fill();
  // lines of "text" squiggles
  g.strokeStyle = '#6b4a2a'; g.lineWidth = 6;
  for (let i = 0; i < 4; i++) { g.beginPath(); for (let x = 60; x < 460; x += 8) g.lineTo(x, 540 + i * 30 + Math.sin(x * 0.3 + i) * 3); g.stroke(); }
  if (stamped) { g.globalAlpha = stamped; g.fillStyle = '#b3242c'; g.beginPath(); g.arc(400, 600, 48, 0, 7); g.fill();
    g.strokeStyle = '#7a1018'; g.lineWidth = 6; g.beginPath(); g.arc(400, 600, 36, 0, 7); g.stroke(); g.globalAlpha = 1; }
  return c;
}
// beard token faces (copper). Front: nose, moustache, beard. Back: eagle-ish emblem.
export function coinFace(front = true) {
  const c = cv(512, 512), g = c.getContext('2d'), cx = 256, cy = 256;
  const gr = g.createRadialGradient(200, 190, 20, 256, 256, 260);
  gr.addColorStop(0, '#f6b47a'); gr.addColorStop(0.6, '#c8733c'); gr.addColorStop(1, '#8e4a22');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#6a3214'; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, 236, 0, 7); g.stroke();
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; g.fillStyle = '#6a3214'; g.beginPath(); g.arc(cx + Math.cos(a) * 214, cy + Math.sin(a) * 214, 6, 0, 7); g.fill(); }
  g.strokeStyle = '#5a2810'; g.fillStyle = '#e39a5e'; g.lineWidth = 9; g.lineJoin = 'round';
  if (front) {
    // nose
    g.beginPath(); g.moveTo(cx - 8, 120); g.quadraticCurveTo(cx - 34, 205, cx - 22, 218); g.quadraticCurveTo(cx, 232, cx + 22, 218); g.stroke();
    // moustache
    g.fillStyle = '#b4602c';
    g.beginPath(); g.moveTo(cx, 238); g.bezierCurveTo(cx - 40, 222, cx - 92, 226, cx - 120, 262); g.bezierCurveTo(cx - 80, 256, cx - 40, 262, cx, 252);
    g.bezierCurveTo(cx + 40, 262, cx + 80, 256, cx + 120, 262); g.bezierCurveTo(cx + 92, 226, cx + 40, 222, cx, 238); g.fill(); g.stroke();
    // lips
    g.fillStyle = '#c96a3a'; g.beginPath(); g.ellipse(cx, 272, 28, 11, 0, 0, 7); g.fill(); g.stroke();
    // beard
    g.fillStyle = '#b4602c'; g.beginPath();
    g.moveTo(cx - 128, 250); g.quadraticCurveTo(cx - 140, 360, cx, 430); g.quadraticCurveTo(cx + 140, 360, cx + 128, 250);
    g.quadraticCurveTo(cx + 70, 300, cx, 300); g.quadraticCurveTo(cx - 70, 300, cx - 128, 250); g.fill(); g.stroke();
    g.lineWidth = 5; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(cx + i * 22, 312 + Math.abs(i) * 4); g.quadraticCurveTo(cx + i * 26, 360, cx + i * 18, 410 - Math.abs(i) * 12); g.stroke(); }
  } else {
    g.fillStyle = '#5a2810'; g.font = 'bold 70px Georgia, serif'; g.textAlign = 'center';
    g.fillText('ДЕНГИ', cx, 230); g.fillText('ВЗЯТЫ', cx, 320);
    g.lineWidth = 8; g.beginPath(); g.moveTo(cx - 110, 360); g.lineTo(cx + 110, 360); g.stroke();
  }
  return c;
}
export function cloudCard(seed = 1) {
  const c = cv(512, 256), g = c.getContext('2d');
  const puffs = 7;
  for (let pass = 0; pass < 2; pass++) {
    g.fillStyle = pass ? '#ffffff' : '#c9d6ec';
    for (let i = 0; i < puffs; i++) {
      const x = 70 + i * 62 + (R(seed + i) - 0.5) * 20, y = 150 - Math.sin(i / (puffs - 1) * Math.PI) * 50 - pass * 12, r = 46 + 26 * Math.sin(i / (puffs - 1) * Math.PI) + R(seed + i * 3) * 10;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    if (!pass) { g.fillRect(40, 150, 432, 50); }
  }
  g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 205, 512, 60); g.globalCompositeOperation = 'source-over';
  return c;
}

// ---- enjoo painters ----
export function asphalt(seed = 21) {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = '#55545e'; g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, 400, '#3e3d46', 0.5, seed, 4); speckle(g, 512, 512, 200, '#7a7984', 0.4, seed + 3, 3);
  g.fillStyle = '#f2e9c9'; for (let y = 0; y < 512; y += 128) g.fillRect(248, y + 20, 16, 70); // dashed centre
  g.fillStyle = '#f4f1ea'; g.fillRect(6, 0, 12, 512); g.fillRect(494, 0, 12, 512);
  return c;
}
export function flesh(seed = 22) {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = '#e88a9a'; g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, 120, '#c95f78', 0.35, seed, 26); speckle(g, 512, 512, 80, '#ffc2cc', 0.35, seed + 5, 18);
  g.strokeStyle = 'rgba(180,60,90,0.4)'; g.lineWidth = 5; for (let i = 0; i < 14; i++) { g.beginPath(); let x = R(seed + i) * 512, y = R(seed + i * 2) * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R(i * 9 + k) - 0.5) * 120; y += (R(i * 7 + k) - 0.5) * 120; g.lineTo(x, y); } g.stroke(); }
  return c;
}
export function panels(base = '#2c3f73', seed = 23) {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = mixc(base, '#000000', 0.35); g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = mixc(base, '#ffffff', 0.05 * R(i + j * 5 + seed)); g.beginPath(); g.roundRect(i * 128 + 5, j * 128 + 5, 118, 118, 10); g.fill();
    g.fillStyle = ['#ffcc4a', '#5fdc8a', '#ff6a5a'][(i + j) % 3]; g.globalAlpha = 0.8; g.beginPath(); g.arc(i * 128 + 24, j * 128 + 24, 6, 0, 7); g.fill(); g.globalAlpha = 1; }
  return c;
}
export function monitor(kind) {
  const c = cv(512, 384), g = c.getContext('2d');
  g.fillStyle = '#12203a'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = 'rgba(120,200,255,0.15)'; g.lineWidth = 2; for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); } for (let y = 0; y < 384; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.lineJoin = 'round';
  if (kind === 'eye') { // eye icon + flat line
    g.fillStyle = '#fff'; g.strokeStyle = '#7fd4ff'; g.lineWidth = 10; g.beginPath(); g.ellipse(256, 150, 120, 70, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#3b8ed6'; g.beginPath(); g.arc(256, 150, 46, 0, 7); g.fill(); g.fillStyle = '#12203a'; g.beginPath(); g.arc(256, 150, 22, 0, 7); g.fill();
    g.strokeStyle = '#5fdc8a'; g.lineWidth = 8; g.beginPath(); g.moveTo(40, 300); g.lineTo(472, 300); g.stroke();
  } else if (kind === 'ear') { // ear icon + wild wave
    g.strokeStyle = '#ffb38a'; g.lineWidth = 16; g.beginPath(); g.arc(256, 150, 80, Math.PI * 0.8, Math.PI * 2.3); g.stroke(); g.beginPath(); g.arc(256, 150, 36, Math.PI * 0.9, Math.PI * 2.1); g.stroke();
    g.strokeStyle = '#ff6a5a'; g.lineWidth = 8; g.beginPath(); for (let x = 40; x <= 472; x += 6) g.lineTo(x, 300 + Math.sin(x * 0.09) * 40 * Math.sin(x * 0.013)); g.stroke();
  } else if (kind === 'poison') {
    g.fillStyle = '#3a1020'; g.fillRect(0, 0, 512, 384);
    g.fillStyle = '#5fcf4a'; g.beginPath(); g.arc(256, 170, 100, 0, 7); g.fill(); g.fillStyle = '#12203a'; g.beginPath(); g.arc(220, 150, 26, 0, 7); g.arc(292, 150, 26, 0, 7); g.fill(); g.fillRect(226, 210, 60, 30);
    g.strokeStyle = '#5fcf4a'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(130, 290); g.lineTo(382, 350); g.moveTo(382, 290); g.lineTo(130, 350); g.stroke();
  }
  return c;
}

// ---- aura painters ----
export function wallpaper(a = '#c9b8e8', b = '#bba8de', seed = 41) {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 512, 512); g.fillStyle = b; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 28, 512);
  g.fillStyle = 'rgba(255,255,255,0.25)'; for (let y = 32; y < 512; y += 64) for (let x = 46; x < 512; x += 64) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  return c;
}
export function tiles(a = '#f1e6d2', b = '#5a4a6a') {
  const c = cv(512, 512), g = c.getContext('2d'), s = 64;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); }
  return c;
}
export function bricks(base = '#b8644a', seed = 42) {
  const c = cv(512, 512), g = c.getContext('2d'), h = 40, w = 96;
  g.fillStyle = mixc(base, '#2a1a14', 0.55); g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 14; j++) for (let i = -1; i < 7; i++) { g.fillStyle = mixc(base, R(i * 7 + j * 3 + seed) > 0.5 ? '#ffffff' : '#000000', 0.1 * R(i + j * 11)); g.beginPath(); g.roundRect(i * w + (j % 2) * w / 2 + 3, j * h + 3, w - 6, h - 6, 4); g.fill(); }
  return c;
}
export function outside(kind = 'day') { // view through a window
  const c = cv(512, 512), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#5fa8e8'); gr.addColorStop(1, '#cfe9f8'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#ffffff'; for (const [x, y, r] of [[120, 120, 40], [160, 110, 50], [200, 125, 38], [380, 80, 30], [410, 75, 38]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const cols = ['#8fa0c8', '#a8b4d8', '#7a8cb8', '#b8c0dc'];
  for (let i = 0; i < 9; i++) { const w = 40 + (i * 37) % 40, h = 120 + (i * 53) % 160; g.fillStyle = cols[i % 4]; g.fillRect(i * 58 - 10, 512 - h - 60, w, h + 60); g.fillStyle = 'rgba(255,240,180,0.7)'; for (let y = 512 - h - 40; y < 470; y += 26) for (let x = i * 58; x < i * 58 + w - 20; x += 18) g.fillRect(x, y, 8, 12); }
  g.fillStyle = '#6fae4a'; g.fillRect(0, 470, 512, 42);
  return c;
}
export function menuBoard() {
  const c = cv(512, 384), g = c.getContext('2d');
  g.fillStyle = '#2a2e2a'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#8a5a34'; g.lineWidth = 18; g.strokeRect(9, 9, 494, 366);
  g.fillStyle = '#f4efe4'; g.font = 'bold 72px Georgia, serif'; g.textAlign = 'center'; g.fillText('CAFÉ', 256, 100);
  g.font = '30px Georgia, serif'; g.textAlign = 'left';
  [['Expresso', '6'], ['Cappuccino', '9'], ['Pão de queijo', '7'], ['Bolo do dia', '8']].forEach(([a, b], i) => { g.fillText(a, 50, 170 + i * 48); g.textAlign = 'right'; g.fillText(b, 462, 170 + i * 48); g.textAlign = 'left'; });
  return c;
}

// ================= Natal (Jesus nasceu em 25/12?) =================
export function biblePage(side = 0) { // generic two-column page: no real text, just ink lines
  const c = cv(512, 704), g = c.getContext('2d');
  const gr = g.createLinearGradient(side ? 0 : 512, 0, side ? 512 : 0, 0); gr.addColorStop(0, '#d9c9a4'); gr.addColorStop(0.12, '#f6ecd4'); gr.addColorStop(1, '#fbf4e2');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 704);
  g.fillStyle = '#9a2a2a'; g.font = 'bold 30px Georgia, serif'; g.textAlign = 'center'; g.fillText(side ? 'LUCAS' : 'MATEUS', 256, 58);
  g.strokeStyle = '#c9b48a'; g.lineWidth = 2; g.beginPath(); g.moveTo(256, 90); g.lineTo(256, 670); g.stroke();
  g.strokeStyle = '#3a2e26'; g.lineCap = 'round';
  for (const x0 of [40, 280]) for (let j = 0; j < 27; j++) {
    const y = 100 + j * 21, len = j % 9 === 8 ? 110 + 60 * R(j + x0) : 185 - 12 * R(j * 3 + x0);
    if (j % 9 === 0) { g.fillStyle = '#9a2a2a'; g.font = 'bold 26px Georgia, serif'; g.fillText(String(1 + (j / 9) + side * 2), x0 + 8, y + 9); }
    g.lineWidth = 4; g.globalAlpha = 0.65; g.beginPath(); g.moveTo(x0 + (j % 9 === 0 ? 26 : 0), y); g.lineTo(x0 + len, y); g.stroke(); g.globalAlpha = 1;
  }
  return c;
}
export function romanCal(hl = 1) { // ancient calendar tablet: DECEMBER, roman numerals, XXV circled
  const c = cv(640, 800), g = c.getContext('2d');
  g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 640, 800); speckle(g, 640, 800, 900, '#b8a888', 0.35, 61, 3);
  g.strokeStyle = '#8a7650'; g.lineWidth = 18; g.strokeRect(9, 9, 622, 782);
  g.fillStyle = '#5a3a22'; g.font = 'bold 74px Georgia, serif'; g.textAlign = 'center'; g.fillText('DECEMBER', 320, 110);
  const R2 = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV','XXV','XXVI','XXVII','XXVIII','XXIX','XXX','XXXI'];
  g.font = 'bold 34px Georgia, serif';
  for (let i = 0; i < 31; i++) { const col = i % 5, row = Math.floor(i / 5), x = 80 + col * 120, y = 200 + row * 92;
    g.strokeStyle = '#b8a07a'; g.lineWidth = 3; g.strokeRect(x - 56, y - 50, 112, 84); g.fillStyle = '#4a3422'; g.fillText(R2[i], x, y + 2);
    if (i === 24 && hl) { g.strokeStyle = '#c0282a'; g.lineWidth = 10; g.beginPath(); g.ellipse(x, y - 8, 70, 50, -0.08, 0, 7); g.stroke(); } }
  return c;
}
export function stone(base = '#d8c8a8', seed = 62) {
  const c = cv(512, 512), g = c.getContext('2d'), h = 64, w = 128;
  g.fillStyle = mixc(base, '#3a2a1a', 0.45); g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { g.fillStyle = mixc(base, R(i * 5 + j * 7 + seed) > 0.5 ? '#ffffff' : '#7a6a50', 0.14 * R(i + j * 13 + seed)); g.fillRect(i * w + (j % 2) * w / 2 + 3, j * h + 3, w - 6, h - 6); }
  speckle(g, 512, 512, 500, '#8a7a5a', 0.2, seed + 3, 2);
  return c;
}
export function marble(base = '#f2ece0', seed = 63) {
  const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  strokes(g, 256, 256, 30, '#c8bca8', 0.35, seed, 90, 2, 0.7); return c;
}
export function xmasWall(seed = 64) { // warm living-room wallpaper with small diamonds
  const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = '#f3e2c4'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#e6cfa6'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2) * 32 + 16, y = j * 64 + 32; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 7, y); g.lineTo(x, y + 10); g.lineTo(x - 7, y); g.closePath(); g.fill(); }
  return c;
}
export function plainWall(base = '#d8e6ee') { const c = cv(128, 128), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128); speckle(g, 128, 128, 60, '#ffffff', 0.15, 65, 2); return c; }
export function scrollTex(lines = 9, mathy = false) { // parchment with writing (generic marks / numbers)
  const c = cv(512, 384), g = c.getContext('2d'); g.fillStyle = '#efdcae'; g.fillRect(0, 0, 512, 384); speckle(g, 512, 384, 200, '#c9a86a', 0.35, 66, 3);
  g.fillStyle = '#5a3a22'; g.font = 'bold 34px Georgia, serif';
  for (let j = 0; j < lines; j++) { if (mathy) g.fillText(['XXV + IX', 'III · XXV', 'VI = ?', 'XII − III', 'IX · III', 'XXV'][j % 6], 40 + (j % 2) * 220, 60 + Math.floor(j / 2) * 70);
    else { g.strokeStyle = '#5a3a22'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 50 + j * 36); g.lineTo(40 + 380 + 50 * R(j + 66), 50 + j * 36); g.stroke(); } }
  return c;
}

// ================= Reef (penis fencing) =================
export function sandTex(seed = 70) { const c = cv(512, 512), g = c.getContext('2d'); g.fillStyle = '#e8d3a0'; g.fillRect(0, 0, 512, 512); speckle(g, 512, 512, 1400, '#c9b07a', 0.5, seed, 3); speckle(g, 512, 512, 500, '#fff4d6', 0.5, seed + 1, 2);
  g.strokeStyle = 'rgba(180,150,100,0.35)'; g.lineWidth = 4; for (let j = 0; j < 10; j++) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, j * 52 + 18 * Math.sin(x / 40 + j)); g.stroke(); } return c; }
export function brainTex(base = '#d98aa8', seed = 71) { const c = cv(256, 256), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.strokeStyle = mixc(base, '#3a1a2a', 0.45); g.lineWidth = 6; g.lineCap = 'round';
  for (let j = 0; j < 12; j++) { g.beginPath(); for (let x = -10; x <= 266; x += 8) g.lineTo(x, j * 22 + 10 * Math.sin(x / 14 + j * 2)); g.stroke(); } return c; }
export function fanTex(base = '#e0463a') { const c = cv(256, 256), g = c.getContext('2d'); g.clearRect(0, 0, 256, 256); g.strokeStyle = base; g.lineWidth = 5;
  for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(128, 256); g.quadraticCurveTo(128 + (i - 7) * 10, 140, 10 + i * 18, 8); g.stroke(); } g.lineWidth = 3; for (let j = 1; j < 9; j++) { g.beginPath(); g.arc(128, 256, j * 28, Math.PI, 2 * Math.PI); g.stroke(); } return c; }
export function duelSign() { const c = cv(512, 256), g = c.getContext('2d'); g.fillStyle = '#b8783a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#7a4a22'; g.lineWidth = 5; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, i * 52); g.lineTo(512, i * 52 + 6); g.stroke(); }
  g.fillStyle = '#3a1e0e'; g.font = 'bold 150px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DUELO', 256, 136); return c; }
