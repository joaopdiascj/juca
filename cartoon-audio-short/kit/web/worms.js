// Cartoon polyclad flatworms (profile view, facing right; flip for the other side) + reef fx cards.
import { drawCreature3, SCALE } from './cast.js';
const INK = '#221624';
const COL = {
  A: { body: '#6a46e0', belly: '#8f74ff', rim: '#ffd23c', spot: '#2b1a7a' },
  B: { body: '#ff6a2a', belly: '#ff9a5c', rim: '#ffffff', spot: '#c0281a' },
  C: { body: '#25b07e', belly: '#5fd8a6', rim: '#ff8fc0', spot: '#127050' },
};
const R = (s) => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
function txt(g, s, x, y, size, fill, lw = 0.22, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.font = `${size}px "Archivo Black"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * lw; g.strokeStyle = INK; g.strokeText(s, 0, 0); g.fillStyle = fill; g.fillText(s, 0, 0); g.restore(); }

// spine: tail on the ground -> neck -> head (raised by `rear`)
function spine(P) {
  const rear = P.rear ?? 0.8, lean = P.lean ?? 0, wob = P.wob ?? 0;
  const pts = [];
  const tail = [60 + 10 * Math.sin(wob), 950], mid = [240, 958], neck = [330 + lean * 40, 930 - 230 * rear], head = [345 + lean * 85, 880 - 400 * rear];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    // cubic bezier tail -> mid(ground) -> neck -> head
    const u = 1 - t;
    const x = u * u * u * tail[0] + 3 * u * u * t * mid[0] + 3 * u * t * t * neck[0] + t * t * t * head[0];
    const y = u * u * u * tail[1] + 3 * u * u * t * mid[1] + 3 * u * t * t * neck[1] + t * t * t * head[1];
    pts.push([x, y + 4 * Math.sin(t * 9 + wob * 2) * (1 - t)]);
  }
  return pts;
}
function outline(pts, wf, ruf, wob) {
  const L = [], Rr = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const t = i / (pts.length - 1), w = wf(t) + ruf * Math.sin(t * 46 + wob * 3) * Math.min(1, t * 6);
    L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); Rr.push([pts[i][0] + dy * w, pts[i][1] - dx * w]);
  }
  return L.concat(Rr.reverse());
}
const poly = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
function arm(g, from, to, col) {
  g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.moveTo(...from); g.quadraticCurveTo((from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 20, ...to); g.stroke();
  g.strokeStyle = col; g.lineWidth = 15; g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(to[0], to[1], 15, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
}
export function drawWorm(g, P) {
  const C = COL[P.c ?? 'A'], wob = P.wob ?? 0, pts = spine(P), hd = pts[40], nk = pts[30];
  const wf = (t) => (34 + 74 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.92)), 0.6) * (0.6 + 0.4 * t) + 30 * Math.max(0, t - 0.7) / 0.3) * Math.sqrt(Math.min(1, 0.05 + t * 5));
  // sword (behind the front edge): from chest toward the rival
  const sw = P.sw ?? 0;
  const sword = () => {
    if (sw <= 0) return;
    const base = pts[31], ang = (P.swa ?? -0.25), len = 150 * sw;
    g.save(); g.translate(base[0] + 30, base[1] + 10); g.rotate(ang);
    g.fillStyle = '#e8eef6'; g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(0, -11); g.lineTo(len, -5); g.lineTo(len + 26, 0); g.lineTo(len, 5); g.lineTo(0, 11); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, -4); g.lineTo(len - 6, -2); g.stroke();
    g.fillStyle = '#ffc93c'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-8, -26, 18, 52, 6); g.fill(); g.stroke();
    if (P.glint) { g.fillStyle = '#ffffff'; g.translate(len + 4, -2); g.rotate(wob * 4); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(4, 22); g.lineTo(-4, 22); g.closePath(); g.fill(); } }
    g.restore();
  };
  // body: rim, body, belly stripe, spots
  const out = outline(pts, wf, 11, wob);
  g.lineJoin = 'round';
  poly(g, out); g.fillStyle = C.rim; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  poly(g, outline(pts, (t) => wf(t) * 0.8, 8, wob)); g.fillStyle = C.body; g.fill();
  poly(g, outline(pts.slice(8, 34), (t) => 8 + 10 * Math.sin(Math.PI * t), 0, 0)); g.fillStyle = C.belly; g.globalAlpha = 0.7; g.fill(); g.globalAlpha = 1;
  g.fillStyle = C.spot; for (let i = 0; i < 18; i++) { const k = 4 + Math.floor(R(i + 3) * 30), p = pts[k]; g.beginPath(); g.arc(p[0] + (R(i) - 0.5) * 40, p[1] + (R(i + 9) - 0.5) * 30, 4 + 5 * R(i + 5), 0, 7); g.fill(); }
  // anatomy symbols (didactic)
  const an = P.anat ?? 0;
  if (an > 0) {
    g.save(); g.globalAlpha = Math.min(1, an);
    const pM = pts[20], pF = pts[27];
    for (const [p, sym, col] of [[pM, 'M', '#6fd8ff'], [pF, 'F', '#ff8fc0']]) {
      g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(p[0], p[1], 46 * an, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
      g.strokeStyle = col; g.lineWidth = 10; g.save(); g.translate(p[0], p[1]); g.scale(1.45, 1.45); g.translate(-p[0], -p[1]); g.beginPath(); g.arc(p[0] - (sym === 'M' ? 4 : 0), p[1] + (sym === 'M' ? 4 : -6), 12 * an, 0, 7); g.stroke();
      g.beginPath();
      if (sym === 'M') { g.moveTo(p[0] + 4, p[1] - 4); g.lineTo(p[0] + 20 * an, p[1] - 20 * an); g.moveTo(p[0] + 8 * an, p[1] - 20 * an); g.lineTo(p[0] + 20 * an, p[1] - 20 * an); g.lineTo(p[0] + 20 * an, p[1] - 8 * an); }
      else { g.moveTo(p[0], p[1] + 6); g.lineTo(p[0], p[1] + 26 * an); g.moveTo(p[0] - 9 * an, p[1] + 17 * an); g.lineTo(p[0] + 9 * an, p[1] + 17 * an); }
      g.stroke(); g.restore();
    }
    g.restore();
  }
  // fertilized eggs (stylised)
  const eg = P.eggs ?? 0;
  if (eg > 0) for (let i = 0; i < 9; i++) { const k = 10 + Math.floor(i * 2.2), p = pts[k], s = Math.min(1, eg * 3 - i * 0.25); if (s <= 0) continue;
    g.fillStyle = '#fff3c8'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(p[0] + (i % 2 ? 10 : -12), p[1] - 6 + (i % 3) * 6, 13 * s, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ff8fc0'; g.beginPath(); g.arc(p[0] + (i % 2 ? 12 : -10), p[1] - 8 + (i % 3) * 6, 4 * s, 0, 7); g.fill(); }
  // sperm dots received (glowing points crossing the skin)
  if (P.dots) for (let i = 0; i < 7; i++) { const p = pts[24 + i], a = 0.5 + 0.5 * Math.sin(wob * 8 + i); g.fillStyle = `rgba(255,250,200,${a})`; g.beginPath(); g.arc(p[0] + (R(i) - 0.5) * 30, p[1] + (R(i + 2) - 0.5) * 30, 6, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,220,80,0.8)'; g.lineWidth = 3; g.stroke(); }
  // head: two pseudotentacle folds
  const hx = hd[0], hy = hd[1];
  for (const s of [-1, 1]) { g.fillStyle = C.body; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(hx + s * 30, hy - 30); g.quadraticCurveTo(hx + s * 44, hy - 92, hx + s * 58, hy - 96); g.quadraticCurveTo(hx + s * 52, hy - 50, hx + s * 12, hy - 34); g.closePath(); g.fill(); g.stroke(); }
  { const fr = []; for (let i = 0; i <= 36; i++) { const a = (i / 36) * Math.PI * 2, r = 1 + 0.07 * Math.sin(i * 7 + wob * 3); fr.push([hx + Math.cos(a) * 98 * r, hy + 10 + Math.sin(a) * 82 * r]); }
    poly(g, fr); g.fillStyle = C.rim; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    poly(g, fr.map(([x, y]) => [hx + (x - hx) * 0.84, hy + 10 + (y - hy - 10) * 0.84])); g.fillStyle = C.body; g.fill();
    g.fillStyle = C.spot; for (let i = 0; i < 6; i++) { const a = R(i + 20) * 6.28; g.beginPath(); g.arc(hx + Math.cos(a) * 66, hy + 10 + Math.sin(a) * 55, 4 + 3 * R(i), 0, 7); g.fill(); } }
  // face
  const ex = P.ex ?? 'determined', look = P.look === 'cam' ? 0 : 1, fx = hx + 12 * look, fy = hy;
  const eyes = [[fx - 28, fy], [fx + 30, fy - 2]];
  const blink = P.blink ?? 0;
  for (const [x, y] of eyes) {
    if (ex === 'cheer') { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(x - 15, y + 6); g.quadraticCurveTo(x, y - 14, x + 15, y + 6); g.stroke(); continue; }
    const big = ex === 'shock' || ex === 'scared' ? 1.25 : 1;
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 24 * big, 30 * big * (1 - 0.9 * blink), 0, 0, 7); g.fill(); g.stroke();
    if (blink < 0.6) { const pr = ex === 'shock' || ex === 'scared' ? 6 : 10; g.fillStyle = INK; g.beginPath(); g.arc(x + 7 * look, y + 2, pr, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 7 * look - 3, y - 3, 3, 0, 7); g.fill(); }
    if (ex === 'smug') { g.fillStyle = COL[P.c ?? 'A'].body; g.beginPath(); g.ellipse(x, y - 12, 22, 16, 0, Math.PI, 0); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 20, y - 6); g.lineTo(x + 20, y - 6); g.stroke(); }
  }
  // brows
  g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round';
  const bro = { determined: 0.45, angry: 0.6, indignant: 0.6, smug: -0.15, shock: -0.3, scared: -0.4, cheer: -0.2, surprised: -0.35 }[ex] ?? 0;
  if (ex !== 'smug') for (const [i, [x, y]] of eyes.entries()) { const s = i ? -1 : 1, by = y - 34 - (ex === 'shock' || ex === 'scared' ? 10 : 0); g.beginPath(); g.moveTo(x - 16, by - s * bro * 12); g.lineTo(x + 16, by + s * bro * 12); g.stroke(); }
  // mouth
  const my = fy + 50, mx = fx + 4;
  g.lineWidth = 6; g.fillStyle = '#7a1a2a';
  if (ex === 'shock' || ex === 'surprised') { g.beginPath(); g.ellipse(mx, my + 4, 12, 16, 0, 0, 7); g.fill(); g.stroke(); }
  else if (ex === 'indignant' || ex === 'angry' || ex === 'argue') { g.beginPath(); g.moveTo(mx - 24, my + 8); g.quadraticCurveTo(mx, my - 12, mx + 24, my + 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(mx - 16, my - 1, 32, 6); }
  else if (ex === 'cheer' || ex === 'laugh') { g.beginPath(); g.moveTo(mx - 28, my - 6); g.quadraticCurveTo(mx, my + 34, mx + 28, my - 6); g.closePath(); g.fill(); g.stroke(); }
  else if (ex === 'scared') { g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(mx - 20 + k * 5, my + 4 + (k % 2 ? 5 : -5)); g.stroke(); g.fillStyle = '#9fd8ff'; g.beginPath(); g.moveTo(hx + 66, hy - 20); g.quadraticCurveTo(hx + 80, hy + 4, hx + 66, hy + 8); g.quadraticCurveTo(hx + 54, hy + 4, hx + 66, hy - 20); g.fill(); g.lineWidth = 4; g.stroke(); }
  else if (ex === 'smug') { g.beginPath(); g.moveTo(mx - 20, my + 6); g.quadraticCurveTo(mx + 4, my + 12, mx + 24, my - 6); g.stroke(); }
  else { g.beginPath(); g.moveTo(mx - 18, my + 4); g.quadraticCurveTo(mx + 2, my - 4, mx + 20, my - 2); g.stroke(); } // determined smirk
  // arms
  const ap = P.arm; const sh = [nk[0] + 18, nk[1] - 10], shL = [nk[0] - 30, nk[1] - 6];
  const tw = Math.sin(wob * 6);
  if (ap === 'point') arm(g, sh, [sh[0] + 120, sh[1] - 40 + 6 * tw], C.body);
  else if (ap === 'pointself') arm(g, sh, [nk[0] + 10, nk[1] + 30], C.body);
  else if (ap === 'cheer') { arm(g, sh, [sh[0] + 60, sh[1] - 140 + 10 * tw], C.body); arm(g, shL, [shL[0] - 70, shL[1] - 130 - 10 * tw], C.body); }
  else if (ap === 'fight') { arm(g, sh, [sh[0] + 80, sh[1] - 60 + 8 * tw], C.body); arm(g, shL, [shL[0] + 50, shL[1] - 80 - 8 * tw], C.body); }
  else if (ap === 'argue') { arm(g, sh, [sh[0] + 100 + 20 * tw, sh[1] - 70 - 30 * tw], C.body); arm(g, shL, [shL[0] - 60, shL[1] - 90 + 30 * tw], C.body); }
  else if (ap === 'flail') { arm(g, sh, [sh[0] + 70, sh[1] - 120 + 40 * tw], C.body); arm(g, shL, [shL[0] - 70, shL[1] - 110 - 40 * tw], C.body); }
  sword();
}

export function drawCreature4(c, kind, t, arg = '') {
  const g = c.getContext('2d');
  const clr = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(SCALE, 0, 0, SCALE, 0, 0); };
  if (kind === 'worm') { clr(); drawWorm(g, JSON.parse(arg)); return; }
  if (kind === 'fish') { clr(); const v = +arg || 0, col = ['#ffd23c', '#ff6a8a', '#4ac0ff', '#ff9a2a'][v % 4]; g.save(); g.translate(300, 500); const w = Math.sin(t * 40) * 0.25;
    g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(-120, 0); g.lineTo(-200, -60 + 20 * w); g.lineTo(-200, 60 + 20 * w); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, 0, 140, 80, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(70, -14, 22, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(76, -14, 9, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 12; g.beginPath(); g.moveTo(-30, -70); g.lineTo(-30, 70); g.stroke(); g.restore(); return; }
  if (kind === 'bubbles') { clr(); for (let i = 0; i < 9; i++) { const ph = (t * 1.5 + i / 9) % 1, x = 120 + R(i) * 360 + 20 * Math.sin(t * 20 + i), y = 950 - ph * 900, r = 8 + 16 * R(i + 4); g.globalAlpha = Math.sin(ph * Math.PI); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fill(); } g.globalAlpha = 1; return; }
  if (kind === 'plaque') { clr(); const k = t < 0.1 ? t / 0.1 : 1, b = k < 1 ? 0 : 0.04 * Math.sin(t * 30) * Math.exp(-(t - 0.1) * 8); g.save(); g.translate(300, 980); g.scale(1, k); g.rotate(b);
    g.fillStyle = '#8a5a2c'; g.strokeStyle = INK; g.lineWidth = 10; g.fillRect(-18, -520, 36, 520); g.strokeRect(-18, -520, 36, 520);
    g.fillStyle = '#c9884a'; g.beginPath(); g.roundRect(-250, -700, 500, 200, 20); g.fill(); g.stroke(); g.strokeStyle = '#8a5a2c'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-240, -660 + i * 45); g.lineTo(240, -655 + i * 45); g.stroke(); }
    txt(g, 'NATUREZA', 0, -598, 92, '#ffffff', 0.2, -0.03); g.restore(); return; }
  if (kind === 'clash') { clr(); const k = 1 - t; g.save(); g.translate(300, 500); g.scale(0.6 + 0.8 * t, 0.6 + 0.8 * t); g.rotate(t * 2); g.globalAlpha = k;
    g.fillStyle = '#fff6a0'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 70 : 200; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); txt(g, arg || 'CLANG!', 0, 0, 86, '#ff5d52', 0.2, -0.15); g.restore(); g.globalAlpha = 1; return; }
  if (kind === 'speed') { clr(); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = 120 + R(i + Math.floor(t * 12)) * 760, x0 = 40 + R(i + 7) * 200, l = 120 + 200 * R(i + 3); g.lineWidth = 6 + 8 * R(i); g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + l, y); g.stroke(); } return; }
  if (kind === 'sperm') { clr(); for (let i = 0; i < 10; i++) { const ph = (t * 2.2 + i / 10) % 1, x = 80 + ph * 440, y = 500 + 60 * Math.sin(ph * 6 + i) - 40 * Math.sin(ph * Math.PI); g.fillStyle = 'rgba(255,250,200,0.95)'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,200,60,0.9)'; g.lineWidth = 5; g.stroke(); g.fillStyle = 'rgba(255,240,150,0.25)'; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); } return; }
  if (kind === 'confetti') { clr(); for (let i = 0; i < 26; i++) { const x = 300 + (R(i) - 0.5) * 520 * Math.min(1, t * 3), y = 600 - 500 * Math.min(1, t * 3) * R(i + 3) + 700 * t * t, a = t * 10 + i; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = ['#ffd23c', '#ff5d52', '#6fd8ff', '#7ce35a', '#ff8fc0'][i % 5]; g.fillRect(-10, -5, 20, 10); g.restore(); } return; }
  if (kind === 'anger') { clr(); g.save(); g.translate(300, 500); const s = 1 + 0.12 * Math.sin(t * 40); g.scale(s, s); g.strokeStyle = '#ff3a3a'; g.lineWidth = 18; g.lineCap = 'round';
    for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2); g.beginPath(); g.moveTo(24, 70); g.quadraticCurveTo(30, 30, 70, 24); g.stroke(); g.restore(); } g.restore(); return; }
  if (kind === 'tumble') { clr(); g.save(); g.translate(300, 820); g.rotate(t * 25); g.strokeStyle = '#8a6a3a'; g.lineWidth = 8; for (let i = 0; i < 22; i++) { g.beginPath(); g.arc((R(i) - 0.5) * 60, (R(i + 1) - 0.5) * 60, 50 + 50 * R(i + 2), R(i + 3) * 6, R(i + 3) * 6 + 2.4); g.stroke(); } g.restore(); return; }
  return drawCreature3(c, kind, t, arg);
}
