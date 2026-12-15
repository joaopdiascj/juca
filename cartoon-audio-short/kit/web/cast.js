// Cast for "O Imposto Sobre a Barba": outfits, props and card drawing on top of toonbase (mromidev toon.ts, MIT).
import { Pen, bodyFront, INK, mul, mix, fxPuff, fxBurst, fxStars } from './toonbase.js';

export const SCALE = 2; // 600x1000 design canvas drawn at 1200x2000
const rad = (d) => d * Math.PI / 180;

export const OUT = {
  merchant: { jacket: '#2f8a5a', dress: '#2f8a5a', pants: '#3b3f52', boots: '#6a3a22', hat: 'cap', cap: '#c0353a', beard: '#7a4a26', moustache: '#6a3e1f', buttons: '#e8c45a', build: 'stout' },
  czar: { jacket: '#2c4f86', pants: '#f1ead8', boots: INK, hat: 'tricorn', moustache: '#3a2418', buttons: '#e8c45a', sword: true, sash: '#c0353a' },
  noble: { jacket: '#9a2340', dress: '#9a2340', pants: '#3b3f52', boots: '#5a2a1c', hat: 'boyar', cap: '#d0a032', beard: '#e2ddd2', moustache: '#d6d0c4', buttons: '#e8c45a', build: 'stout' },
  peasant: { jacket: '#c9a66b', pants: '#6b5a44', boots: '#8a6a3a', hat: 'ushanka', cap: '#6b5240', beard: '#a0703a', moustache: '#8a5a2c', belt: null },
  fiscal: { jacket: '#3d4a6b', pants: '#2e3340', boots: INK, hat: 'tricorn', moustache: '#2a201a', belt: '#f1efe6', buttons: '#e8c45a' },
};
const BEARDS = ['#5a3a22', '#8a5a2c', '#c58a4a', '#3a2a22', '#b0a89c', '#6e4a2a', '#d4b070', '#2e2420'];
const COATS = ['#c0353a', '#3b6fb0', '#d08a2a', '#6a4aa8', '#2f8a5a', '#a64a7a', '#4a8a8a', '#b8643a'];
const HATS = ['cap', 'ushanka', 'boyar', 'cap', 'ushanka', 'cap', 'boyar', 'ushanka'];
const CAPS = ['#3b5b9a', '#6b5240', '#c0353a', '#2f6a3a', '#5b4636', '#d08a2a', '#7a2a4a', '#4a4036'];
export const crowd = (v) => ({ jacket: COATS[v % 8], dress: v % 3 ? COATS[v % 8] : undefined, pants: '#3b3f52', boots: '#5a3b2a',
  hat: HATS[v % 8], cap: CAPS[(v * 3) % 8], beard: BEARDS[v % 8], moustache: mul(BEARDS[v % 8], [0.85, 0.85, 0.85]), buttons: '#e8c45a',
  build: v % 4 === 1 ? 'stout' : 'adult', skin: ['#ffe2c2', '#f5c9a0', '#ecd0b6', '#f7d2b0'][v % 4] });

// ---- props held in the right hand (drawn by bodyFront at the hand point) ----
export const PROPS = {
  scissors: (open = 0.3) => (p, hx, hy, u) => {
    const a = rad(-60), L = 115 * u, s = rad(10 + 22 * open);
    for (const sgn of [-1, 1]) {
      const ang = a + sgn * s, ex = hx + Math.cos(ang) * L, ey = hy + Math.sin(ang) * L;
      const bx = hx - Math.cos(ang) * 16 * u, by = hy - Math.sin(ang) * 16 * u;
      p.poly([[hx + Math.cos(ang + Math.PI / 2) * 5 * u, hy + Math.sin(ang + Math.PI / 2) * 8 * u], [ex, ey], [hx - Math.cos(ang + Math.PI / 2) * 8 * u, hy - Math.sin(ang + Math.PI / 2) * 8 * u]], '#d7dde4', 2 * u);
      p.ell(bx - sgn * 5 * u, by + 5 * u, 13 * u, 10 * u, '#c0353a', 2 * u);
    }
    p.dot(hx, hy, 3 * u, '#8d949c');
  },
  bag: (big = 1) => (p, hx, hy, u) => {
    const r = (18 + 22 * big) * u;
    p.ell(hx, hy + r * 0.9, r, r * 0.95, '#b8955a', 2.2 * u);
    p.poly([[hx - 8 * u, hy - 2 * u], [hx + 8 * u, hy - 2 * u], [hx + 5 * u, hy + 10 * u], [hx - 5 * u, hy + 10 * u]], '#a07a44', 1.8 * u);
    p.ell(hx, hy + r * 0.95, r * 0.42, r * 0.42, '#e8c45a', 1.6 * u);
  },
  coin: (s = 1) => (p, hx, hy, u) => { p.ell(hx + 4 * u, hy - 10 * u * s, 9 * u * s, 9 * u * s, '#d98a4a', 1.8 * u); p.ell(hx + 2 * u, hy - 12 * u * s, 4 * u * s, 4 * u * s, '#f2b67a', 0); },
  paper: () => (p, hx, hy, u) => {
    p.poly([[hx - 4 * u, hy - 40 * u], [hx + 30 * u, hy - 44 * u], [hx + 34 * u, hy + 2 * u], [hx, hy + 6 * u]], '#efdcae', 2 * u);
    p.ell(hx + 22 * u, hy - 6 * u, 6 * u, 6 * u, '#b3242c', 1.4 * u);
    for (let i = 0; i < 3; i++) p.stroke([[hx + 4 * u, hy - 32 * u + i * 8 * u], [hx + 26 * u, hy - 35 * u + i * 8 * u]], 1.5 * u, '#8a6a3a');
  },
  point: () => () => {},
};
export const LPROPS = {
  bag: (big = 1) => PROPS.bag(big),
  coin: (s = 1) => PROPS.coin(s),
};

const cache = new Map();
// Draw one actor onto its card canvas. spec: {who, v, expr, mode, phase, blink, beardLen, stubble, hold:{kind,arg,k}, lhold:{kind,arg}, facing, tilt, headTilt, look, wave}
export function drawActor(c, s) {
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  const p = new Pen(g);
  const o = s.who === 'crowd' ? crowd(s.v ?? 0) : OUT[s.who];
  const opts = { expr: s.expr ?? 'neutral', mode: s.mode ?? 'stand', phase: s.phase ?? 0, blink: s.blink ?? 0, look: s.look ?? 0, facing: s.facing ?? 0,
    tilt: s.tilt ?? 0, pose: s.pose, shades: s.shades, shadesY: s.shadesY, headTilt: s.headTilt ?? 0, pocket: s.pocket, seed: s.seed ?? 3, beardLen: s.beardLen ?? 1, stubble: s.stubble, wave: s.wave, lift: 40 };
  if (s.hold) opts.hold = { k: s.hold.k ?? 0, draw: PROPS[s.hold.kind](s.hold.arg), noHand: s.hold.kind === 'scissors' };
  if (s.lhold) opts.lhold = LPROPS[s.lhold.kind](s.lhold.arg);
  const oo = { ...o };
  if (s.beardLen !== undefined && s.beardLen < 0.05) oo.moustache = undefined;
  if (s.skin) oo.skin = s.skin;
  bodyFront(p, oo, opts);
}

// effect cards on a 600x1000 design canvas (art centred near 300,500)
export function drawFx(c, kind, t, arg) {
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  const p = new Pen(g);
  if (kind === 'puff') fxPuff(p, t);
  else if (kind === 'burst') fxBurst(p, t, arg ?? '#fff3b0');
  else if (kind === 'stars') fxStars(p, t);
  else if (kind === 'sparkle') {
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + 0.5, r = 60 + 120 * t, x = 300 + Math.cos(a) * r, y = 500 + Math.sin(a) * r, s = 34 * Math.sin(Math.PI * Math.min(1, t * 1.2)) * (1 - 0.2 * i);
      if (s <= 0.5) continue;
      p.poly([[x, y - s], [x + s * 0.28, y - s * 0.28], [x + s, y], [x + s * 0.28, y + s * 0.28], [x, y + s], [x - s * 0.28, y + s * 0.28], [x - s, y], [x - s * 0.28, y - s * 0.28]], '#fff6c0', 4);
    }
  } else if (kind === 'coin') { // flat copper coin, t = spin phase
    const sx = Math.abs(Math.cos(t * Math.PI * 2)) * 0.9 + 0.1;
    p.ell(300, 500, 120 * sx, 120, '#d98a4a', 10);
    p.ell(300 - 20 * sx, 480, 60 * sx, 60, '#f2b67a', 0);
  } else if (kind === 'beardchunk') { // a falling tuft of beard
    const col = arg ?? '#7a4a26';
    p.poly([[230, 420], [370, 420], [340, 540], [300, 600], [260, 540]], col, 9);
    for (let i = 0; i < 4; i++) p.stroke([[260 + i * 25, 440], [265 + i * 22, 540]], 4, mul(col, [0.6, 0.58, 0.65]));
  } else if (kind === 'sack') {
    p.ell(300, 760, 200, 190, '#b8955a', 10);
    p.poly([[250, 560], [350, 560], [330, 610], [270, 610]], '#a07a44', 8);
    p.ell(300, 780, 80, 80, '#e8c45a', 7); p.ell(285, 765, 30, 30, '#fff3b0', 0);
  } else if (kind === 'blob') {
    g.fillStyle = 'rgba(20,14,26,0.35)'; g.beginPath(); g.ellipse(300, 500, 250, 90, 0, 0, 7); g.fill();
  } else if (kind === 'hmph') { // two little anger puffs
    for (const sx of [-1, 1]) { const x = 300 + sx * 90 * (0.5 + t), y = 520 - 60 * t; p.ell(x, y, 30 * (1 - t * 0.5), 22 * (1 - t * 0.5), '#f4f1ea', 6); }
  }
}

// ================= Enjoo cast: brain, eye-guy, ear-guy, bubbles, props =================
const INKC = '#221624';
function outline(g, w) { g.lineWidth = w; g.strokeStyle = INKC; g.lineJoin = 'round'; g.lineCap = 'round'; }
function legs(g, x, y, t, walk = 0) {
  const s = Math.sin(t * Math.PI * 2) * walk;
  for (const [dx, ph] of [[-30, 1], [30, -1]]) {
    const fx = x + dx + 18 * s * ph;
    outline(g, 12); g.beginPath(); g.moveTo(x + dx, y); g.lineTo(fx, y + 150); g.stroke();
    g.fillStyle = '#5a3b2a'; outline(g, 7); g.beginPath(); g.ellipse(fx + 10 * Math.sign(dx), y + 158, 30, 16, 0, 0, 7); g.fill(); g.stroke();
  }
}
function arm(g, x0, y0, x1, y1, x2, y2) { outline(g, 12); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); g.fillStyle = INKC; g.beginPath(); g.arc(x2, y2, 11, 0, 7); g.fill(); }
function eyes(g, cx, cy, sep, r, look = 0, mood = 'normal', blink = 0) {
  for (const sx of [-1, 1]) {
    const x = cx + sx * sep;
    g.fillStyle = '#fff'; outline(g, 6); g.beginPath(); g.ellipse(x, cy, r, r * (mood === 'squint' ? 0.45 : 1) * (1 - 0.9 * blink), 0, 0, 7); g.fill(); g.stroke();
    if (blink < 0.6) { g.fillStyle = INKC; g.beginPath(); g.arc(x + look * r * 0.4, cy + (mood === 'shock' ? 0 : 2), r * (mood === 'shock' ? 0.28 : 0.42), 0, 7); g.fill(); }
  }
  if (mood === 'squint' || mood === 'angry') { outline(g, 8); for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * (sep + r), cy - r * 1.1); g.lineTo(cx + sx * (sep - r * 0.6), cy - r * 0.55); g.stroke(); } }
  if (mood === 'shock' || mood === 'worried') { outline(g, 7); for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * sep, cy - r * 1.6, r * 0.7, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } }
}
function mouth(g, x, y, kind, s = 1) {
  outline(g, 7); g.fillStyle = '#7a1f2e';
  if (kind === 'smile') { g.beginPath(); g.arc(x, y - 10 * s, 26 * s, 0.2, Math.PI - 0.2); g.stroke(); }
  else if (kind === 'grin') { g.beginPath(); g.moveTo(x - 34 * s, y - 6 * s); g.quadraticCurveTo(x, y + 40 * s, x + 34 * s, y - 6 * s); g.closePath(); g.fill(); g.stroke(); }
  else if (kind === 'O') { g.beginPath(); g.ellipse(x, y, 18 * s, 26 * s, 0, 0, 7); g.fill(); g.stroke(); }
  else if (kind === 'shout') { g.beginPath(); g.ellipse(x, y + 4 * s, 34 * s, 30 * s, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ff8fa3'; g.beginPath(); g.ellipse(x, y + 18 * s, 18 * s, 10 * s, 0, 0, 7); g.fill(); }
  else if (kind === 'frown') { g.beginPath(); g.arc(x, y + 22 * s, 24 * s, Math.PI + 0.35, -0.35); g.stroke(); }
  else if (kind === 'wave') { g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(x - 30 * s + i * 5 * s, y + Math.sin(i * 1.2) * 6 * s); g.stroke(); }
  else { g.beginPath(); g.moveTo(x - 20 * s, y); g.lineTo(x + 20 * s, y); g.stroke(); }
}
function letter(g, x, y, txt, rot = 0, col = '#fff6dc') {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = col; outline(g, 6); g.beginPath(); g.roundRect(-95, -62, 190, 124, 10); g.fill(); g.stroke();
  g.fillStyle = INKC; g.font = '30px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const words = txt.split(' '); const lines = words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [txt];
  lines.forEach((l, i) => { const fs = Math.min(30, 170 / Math.max(5, l.length) * 1.7); g.font = `${fs}px "Archivo Black"`; g.fillText(l, 0, (i - (lines.length - 1) / 2) * 36); });
  g.restore();
}
function phoneShape(g, x, y, s = 1, rot = 0, glow = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = '#2a2e3a'; outline(g, 7); g.beginPath(); g.roundRect(-40, -72, 80, 144, 14); g.fill(); g.stroke();
  const gr = g.createLinearGradient(0, -60, 0, 60); gr.addColorStop(0, `rgba(120,200,255,${glow})`); gr.addColorStop(1, `rgba(170,120,255,${glow})`);
  g.fillStyle = gr; g.beginPath(); g.roundRect(-32, -60, 64, 120, 8); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 3; i++) g.fillRect(-24, -44 + i * 26, 48 - i * 10, 10);
  g.restore();
}
function brainBlob(g, cx, cy, s, tint = 0) {
  const pts = [[-110, -20, 70], [-60, -75, 72], [10, -95, 74], [80, -70, 70], [120, -10, 66], [90, 50, 64], [20, 70, 66], [-60, 60, 66], [-115, 30, 58], [0, -10, 100]];
  const col = tint ? '#9fd36a' : '#f7a1c4', dark = tint ? '#6aa442' : '#d9709c';
  g.save(); g.translate(cx, cy); g.scale(s, s);
  outline(g, 16); for (const [x, y, r] of pts) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
  g.fillStyle = col; for (const [x, y, r] of pts) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.strokeStyle = dark; g.lineWidth = 7; g.lineCap = 'round';
  const folds = [[-120, -10, -70, -40, -90, 20], [-40, -110, -10, -60, -50, -30], [40, -110, 20, -60, 60, -30], [110, -40, 70, -10, 110, 30], [-60, 80, -20, 40, 20, 90], [60, 70, 50, 30, 90, 20]];
  for (const [a, b, c, d, e, f] of folds) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); }
  g.beginPath(); g.moveTo(0, -120); g.quadraticCurveTo(-8, -60, 4, -20); g.stroke();
  g.restore();
}
// kind: 'brain' arg: "expr|prop|blink|look|green"
export function drawCreature(c, kind, t, arg = '') {
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  const [expr = 'smile', prop = '', blinkS = '0', lookS = '0', walkS = '0'] = String(arg).split('|');
  const blink = +blinkS, look = +lookS, walk = +walkS;
  if (kind === 'brain') {
    const cx = 300, cy = 430 - 10 * Math.abs(Math.sin(t * Math.PI * 2)) * walk;
    if (prop === 'cape') { g.fillStyle = '#c0353a'; outline(g, 9); g.beginPath(); g.moveTo(200, 470); g.quadraticCurveTo(160 + 20 * Math.sin(t * 9), 740, 120 + 30 * Math.sin(t * 7), 830); g.lineTo(480 + 30 * Math.sin(t * 8), 830); g.quadraticCurveTo(440, 740, 400, 470); g.closePath(); g.fill(); g.stroke(); }
    legs(g, cx, 560, t, walk);
    outline(g, 13); g.beginPath(); g.moveTo(cx - 10, 500); g.lineTo(cx - 10, 565); g.moveTo(cx + 10, 500); g.lineTo(cx + 10, 565); g.stroke();
    brainBlob(g, cx, cy, 1.15, prop === 'green' ? 1 : 0);
    const mood = { smile: 'normal', proud: 'normal', smug: 'squint', suspicious: 'squint', confused: 'worried', shock: 'shock', angry: 'angry', alarm: 'shock' }[expr] ?? 'normal';
    eyes(g, cx, cy - 20, 50, 34, look, mood, blink);
    mouth(g, cx, cy + 60, { smile: 'smile', proud: 'grin', smug: 'smile', suspicious: 'frown', confused: 'wave', shock: 'O', angry: 'shout', alarm: 'shout' }[expr] ?? 'smile', 1.1);
    // arms + props
    if (prop === 'letters') { arm(g, cx - 120, cy + 50, cx - 200, cy + 120, cx - 190, cy + 60); arm(g, cx + 120, cy + 50, cx + 200, cy + 120, cx + 190, cy + 60); letter(g, cx - 200, cy + 10, 'TUDO PARADO', -0.15); letter(g, cx + 200, cy + 10, 'MEXENDO!', 0.15, '#ffe6a8'); }
    else if (prop === 'phone') { arm(g, cx - 120, cy + 50, cx - 170, cy + 140, cx - 120, cy + 170); arm(g, cx + 120, cy + 50, cx + 210, cy + 40, cx + 200, cy - 60); phoneShape(g, cx + 205, cy - 110, 1.0, 0.25, 0.9); }
    else if (prop === 'button') { arm(g, cx - 120, cy + 50, cx - 170, cy + 140, cx - 120, cy + 170); arm(g, cx + 120, cy + 50, cx + 190, cy + 120, cx + 170, cy + 175); }
    else if (prop === 'cape') { arm(g, cx - 120, cy + 50, cx - 190, cy - 20, cx - 210, cy - 140); arm(g, cx + 120, cy + 50, cx + 170, cy + 130, cx + 120, cy + 170); }
    else { arm(g, cx - 120, cy + 50, cx - 170, cy + 140, cx - 120, cy + 175); arm(g, cx + 120, cy + 50, cx + 170, cy + 140, cx + 120, cy + 175); }
  } else if (kind === 'eyeguy') {
    const cx = 300, cy = 470 - 14 * Math.abs(Math.sin(t * Math.PI * 2)) * walk;
    legs(g, cx, 600, t, walk);
    g.fillStyle = '#ffffff'; outline(g, 14); g.beginPath(); g.arc(cx, cy, 150, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#e46a7a'; g.lineWidth = 4; for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; g.beginPath(); g.moveTo(cx + Math.cos(a) * 145, cy + Math.sin(a) * 145); g.quadraticCurveTo(cx + Math.cos(a + 0.2) * 115, cy + Math.sin(a + 0.2) * 115, cx + Math.cos(a) * 95, cy + Math.sin(a) * 95); g.stroke(); }
    g.fillStyle = '#3b8ed6'; outline(g, 8); g.beginPath(); g.arc(cx + 40 * look, cy - 10, 70, 0, 7); g.fill(); g.stroke();
    g.fillStyle = INKC; g.beginPath(); g.arc(cx + 46 * look, cy - 10, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + 30 * look - 14, cy - 30, 12, 0, 7); g.fill();
    if (blink > 0.4) { g.fillStyle = '#ffd9bf'; outline(g, 10); g.beginPath(); g.arc(cx, cy, 150, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); }
    mouth(g, cx, cy + 110, expr === 'shout' ? 'shout' : expr === 'proud' ? 'grin' : 'smile', 0.9);
    if (prop === 'letter') { arm(g, cx + 130, cy + 60, cx + 220, cy + 90, cx + 225, cy + 20); letter(g, cx + 215, cy - 40, 'TUDO PARADO', 0.1); arm(g, cx - 130, cy + 60, cx - 190, cy + 140, cx - 160, cy + 190); }
    else { arm(g, cx + 130, cy + 60, cx + 190, cy + 140, cx + 160, cy + 190); arm(g, cx - 130, cy + 60, cx - 190, cy + 140, cx - 160, cy + 190); }
  } else if (kind === 'earguy') {
    const cx = 300, cy = 450 - 16 * Math.abs(Math.sin(t * Math.PI * 2)) * walk + 6 * Math.sin(t * 40) * (expr === 'shout' ? 1 : 0);
    legs(g, cx, 600, t, walk);
    g.fillStyle = '#ffd2ac'; outline(g, 14);
    g.beginPath(); g.moveTo(cx - 40, cy + 150); g.bezierCurveTo(cx - 190, cy + 120, cx - 200, cy - 190, cx, cy - 190); g.bezierCurveTo(cx + 170, cy - 190, cx + 190, cy - 20, cx + 90, cy + 40); g.bezierCurveTo(cx + 40, cy + 80, cx + 60, cy + 150, cx - 40, cy + 150); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#d99a72'; g.lineWidth = 12; g.beginPath(); g.moveTo(cx - 90, cy + 60); g.bezierCurveTo(cx - 130, cy - 120, cx + 90, cy - 150, cx + 80, cy - 20); g.stroke();
    eyes(g, cx - 10, cy - 60, 40, 28, look, expr === 'shout' ? 'shock' : 'normal', blink);
    mouth(g, cx - 10, cy + 30, expr === 'shout' ? 'shout' : 'smile', 1.0);
    arm(g, cx + 120, cy + 40, cx + 220, cy - 20, cx + 230, cy - 110); arm(g, cx - 140, cy + 40, cx - 230, cy - 20, cx - 240, cy - 110);
  } else if (kind === 'bubble') {
    const txt = prop || expr; const pop = Math.min(1, t * 5); const sc = 0.6 + 0.4 * (1 - Math.pow(1 - pop, 3)) * (1 + 0.1 * Math.sin(pop * Math.PI));
    g.translate(300, 420); g.scale(sc, sc);
    g.fillStyle = '#ffffff'; outline(g, 10); g.beginPath(); g.roundRect(-270, -110, 540, 200, 40); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-40, 88); g.lineTo(-90, 190); g.lineTo(30, 88); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-45, 78, 80, 16);
    g.fillStyle = expr === 'red' ? '#d23c3c' : INKC; g.textAlign = 'center'; g.textBaseline = 'middle';
    const words = txt.split(' '); const lines = words.length > 2 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : [txt];
    lines.forEach((l, i) => { const fs = Math.min(64, 900 / l.length); g.font = `${fs}px "Archivo Black"`; g.fillText(l, 0, (i - (lines.length - 1) / 2) * 70 - 10); });
  } else if (kind === 'poison') {
    const pop = Math.min(1, t * 4), sc = 0.5 + 0.5 * (1 - Math.pow(1 - pop, 3)), wob = Math.sin(t * 30) * 0.06 * (1 - pop * 0.5);
    g.translate(300, 520); g.rotate(wob); g.scale(sc, sc);
    g.fillStyle = 'rgba(140,255,120,0.25)'; g.beginPath(); g.arc(0, -40, 250, 0, 7); g.fill();
    g.fillStyle = '#5fcf4a'; outline(g, 12); g.beginPath(); g.moveTo(-50, -230); g.lineTo(50, -230); g.lineTo(50, -150); g.bezierCurveTo(170, -110, 170, 150, 0, 160); g.bezierCurveTo(-170, 150, -170, -110, -50, -150); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#8a5a34'; g.beginPath(); g.roundRect(-58, -290, 116, 70, 12); g.fill(); g.stroke();
    g.fillStyle = '#fff6dc'; g.beginPath(); g.ellipse(0, 20, 78, 70, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = INKC; g.beginPath(); g.arc(0, 4, 36, 0, 7); g.fill(); g.fillRect(-22, 26, 44, 26);
    g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(-14, 2, 10, 0, 7); g.arc(14, 2, 10, 0, 7); g.fill();
    outline(g, 9); g.beginPath(); g.moveTo(-60, 60); g.lineTo(60, 90); g.moveTo(60, 60); g.lineTo(-60, 90); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(-70, -40, 18, 50, 0.3, 0, 7); g.fill();
  } else if (kind === 'swirl') { // nausea swirl
    g.translate(300, 500); g.rotate(t * 8);
    for (let k = 0; k < 2; k++) { g.strokeStyle = k ? '#8fd16a' : INKC; g.lineWidth = k ? 10 : 18; g.beginPath(); for (let i = 0; i < 80; i++) { const a = i * 0.16, r = 6 + i * 2.6; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
  } else if (kind === 'skullthought') { // thought bubble with poison bottle
    const pop = Math.min(1, t * 4), sc = 0.4 + 0.6 * (1 - Math.pow(1 - pop, 3));
    g.translate(300, 470); g.scale(sc, sc);
    g.fillStyle = '#fff'; outline(g, 10);
    for (const [x, y, r] of [[-120, 230, 22], [-80, 170, 34]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.arc(Math.cos(a) * 150, Math.sin(a) * 105 - 40, 60, a - 1.2, a + 1.2); } g.closePath(); g.fill(); g.stroke();
    g.save(); g.translate(0, -30); g.scale(0.42, 0.42); g.fillStyle = '#5fcf4a'; outline(g, 22); g.beginPath(); g.moveTo(-50, -230); g.lineTo(50, -230); g.lineTo(50, -150); g.bezierCurveTo(170, -110, 170, 150, 0, 160); g.bezierCurveTo(-170, 150, -170, -110, -50, -150); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = INKC; g.beginPath(); g.arc(0, 4, 44, 0, 7); g.fill(); g.fillRect(-26, 30, 52, 30); g.fillStyle = '#fff'; g.beginPath(); g.arc(-16, 0, 12, 0, 7); g.arc(16, 0, 12, 0, 7); g.fill(); g.restore();
  }
}
// passenger props
PROPS.phone = (glow = 1) => (p, hx, hy, u) => { phoneShape(p.g, hx + 2 * u, hy - 24 * u, 0.2 * u, -0.1, glow); };
PROPS.paperbag = () => (p, hx, hy, u) => { const g = p.g; g.save(); g.translate(hx, hy - 30 * u); g.fillStyle = '#c9a26b'; outline(g, 2.2 * u); g.beginPath(); g.moveTo(-22 * u, -34 * u); g.lineTo(22 * u, -34 * u); g.lineTo(26 * u, 34 * u); g.lineTo(-26 * u, 34 * u); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 1.4 * u; g.beginPath(); g.moveTo(-18 * u, -26 * u); g.lineTo(18 * u, -26 * u); g.stroke(); g.restore(); };
OUT.passenger = { jacket: '#f2a33a', pants: '#3b5b9a', boots: '#3a2a22', hat: 'cap', cap: '#2f8a8a', build: 'kid', buttons: null };
OUT.driver = { jacket: '#5a6fb0', pants: '#3b3f52', boots: INK, hat: 'cap', cap: '#c0353a', moustache: '#3a2418' };

// ================= Aura cast =================
OUT.hero = { jacket: '#3a3552', pants: '#3b4a6b', boots: '#f4f1ea', hat: 'hair', hair: '#2a1d18', quiff: true, build: 'adult', skin: '#f5c9a0' };
OUT.friend = { jacket: '#9fd3c7', pants: '#c9b48a', boots: '#7a5a3a', hat: 'hair', hair: '#8a5a2c', build: 'adult', skin: '#ffe2c2' };
OUT.girl = { jacket: '#f2a1b8', pants: '#3b5b9a', boots: '#f4f1ea', hat: 'hair', hair: '#5a3020', longhair: true, build: 'adult', skin: '#e8b58e' };
OUT.barista = { jacket: '#6a4a3a', pants: '#2e3340', boots: INK, hat: 'cap', cap: '#2f6a3a', build: 'adult' };
// dog: side view, faces screen-right (flip the card for left). arg: "action|t2" action = idle|walk|drink|sniff|bark|wag
function dogDraw(g, t, action) {
  const cx = 300, base = 900, wag = Math.sin(t * Math.PI * 2 * 3) * 0.6;
  const walk = action === 'walk' ? Math.sin(t * Math.PI * 2 * 2) : 0;
  const bodyY = base - 120 - Math.abs(walk) * 8 - (action === 'bark' ? 6 * Math.abs(Math.sin(t * 40)) : 0);
  const C = '#e8b070', D = '#b9783a';
  outline(g, 12);
  // legs
  for (const [dx, ph] of [[-70, 1], [-40, -1], [50, -1], [80, 1]]) { const sx = dx + 14 * walk * ph; g.beginPath(); g.moveTo(cx + dx, bodyY + 30); g.lineTo(cx + sx, base); g.stroke(); }
  g.fillStyle = INKC; for (const [dx, ph] of [[-70, 1], [-40, -1], [50, -1], [80, 1]]) { g.beginPath(); g.ellipse(cx + dx + 14 * walk * ph + 6, base, 14, 8, 0, 0, 7); g.fill(); }
  // tail
  g.save(); g.translate(cx - 100, bodyY - 10); g.rotate(-0.9 + wag); outline(g, 12); g.strokeStyle = INKC; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-10, -40, 10, -70); g.stroke(); g.strokeStyle = D; g.lineWidth = 6; g.stroke(); g.restore();
  // body
  g.fillStyle = C; outline(g, 10); g.beginPath(); g.ellipse(cx, bodyY, 120, 62, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff3e0'; g.beginPath(); g.ellipse(cx + 40, bodyY + 22, 50, 28, 0, 0, 7); g.fill();
  // head
  const down = action === 'drink' ? 1 : action === 'sniff' ? 0.5 : 0;
  const hx = cx + 120 + 10 * down, hy = bodyY - 70 + 130 * down + (action === 'bark' ? -10 : 0);
  g.save(); g.translate(hx, hy); g.rotate(down * 0.5);
  g.fillStyle = D; outline(g, 9); g.beginPath(); g.ellipse(-40, -10, 26, 55, 0.5 + 0.2 * Math.sin(t * 20) * (action === 'bark' ? 1 : 0), 0, 7); g.fill(); g.stroke(); // ear
  g.fillStyle = C; outline(g, 10); g.beginPath(); g.ellipse(0, 0, 66, 58, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fff3e0'; outline(g, 8); g.beginPath(); g.ellipse(52, 20, 40, 30, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INKC; g.beginPath(); g.ellipse(86, 6, 14, 11, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; outline(g, 5); g.beginPath(); g.ellipse(14, -16, 15, 17, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INKC; g.beginPath(); g.arc(19, -14, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(22, -18, 3, 0, 7); g.fill();
  if (action === 'bark') { g.fillStyle = '#7a1f2e'; outline(g, 6); g.beginPath(); g.ellipse(64, 44, 22, 16, 0, 0, 7); g.fill(); g.stroke(); }
  else if (action === 'drink') { g.fillStyle = '#ff8fa3'; outline(g, 5); g.beginPath(); g.ellipse(70, 56 + 6 * Math.sin(t * 50), 10, 16, 0, 0, 7); g.fill(); g.stroke(); }
  else { outline(g, 5); g.beginPath(); g.arc(58, 34, 12, 0.2, Math.PI - 0.2); g.stroke(); }
  g.restore();
}
function bowl(g, cx, cy, s = 1) { g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = '#3b8ed6'; outline(g, 8); g.beginPath(); g.moveTo(-70, -30); g.lineTo(70, -30); g.lineTo(52, 20); g.lineTo(-52, 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#9fe0ff'; outline(g, 5); g.beginPath(); g.ellipse(0, -30, 66, 12, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
const _dc = drawCreature;
export function drawCreature2(c, kind, t, arg = '') {
  if (kind === 'dog') { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(SCALE, 0, 0, SCALE, 0, 0); dogDraw(g, t, String(arg).split('|')[0] || 'idle'); return; }
  if (kind === 'bowl') { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(SCALE, 0, 0, SCALE, 0, 0); bowl(g, 300, 940, 1); return; }
  if (kind === 'sparkles') { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 2, r = 150 + 60 * Math.sin(i * 2 + t * 6), x = 300 + Math.cos(a) * r, y = 480 + Math.sin(a) * r * 1.4, s = 26 * (0.5 + 0.5 * Math.sin(t * 9 + i * 1.7));
      g.fillStyle = i % 2 ? '#fff6c0' : '#c9a8ff'; outline(g, 5); g.beginPath(); for (let k = 0; k < 8; k++) { const aa = k * Math.PI / 4, rr = k % 2 ? s * 0.3 : s; g.lineTo(x + Math.cos(aa - Math.PI / 2) * rr, y + Math.sin(aa - Math.PI / 2) * rr); } g.closePath(); g.fill(); g.stroke(); }
    return; }
  if (kind === 'au') { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(SCALE, 0, 0, SCALE, 0, 0); const sc = 0.6 + 0.5 * Math.min(1, t * 6); g.translate(300, 500); g.scale(sc, sc); g.rotate(-0.15); g.font = '150px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = INKC; g.strokeText('AU!', 0, 0); g.fillStyle = '#FFC93C'; g.fillText('AU!', 0, 0); return; }
  if (kind === 'stars') { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(SCALE, 0, 0, SCALE, 0, 0); for (let i = 0; i < 5; i++) { const a = t * 8 + i * 1.256, x = 300 + Math.cos(a) * 120, y = 500 + Math.sin(a) * 40; g.fillStyle = '#FFE27A'; outline(g, 5); g.beginPath(); for (let k = 0; k < 10; k++) { const aa = k * Math.PI / 5, rr = k % 2 ? 9 : 22; g.lineTo(x + Math.cos(aa - Math.PI / 2) * rr, y + Math.sin(aa - Math.PI / 2) * rr); } g.closePath(); g.fill(); g.stroke(); } return; }
  return _dc(c, kind, t, arg);
}

// ================= Natal cast =================
OUT.joao = { jacket: '#c8323a', pants: '#3b4a6b', boots: '#f4f1ea', hat: 'hair', hair: '#6a3e22', build: 'adult', skin: '#f5c9a0', buttons: '#f4f1ea' };
OUT.sch1 = { jacket: '#8a6a4a', dress: '#8a6a4a', pants: '#5a4a3a', boots: '#6a4a2a', hat: 'hair', hair: '#d8d0c4', beard: '#e2ddd2', moustache: '#d6d0c4', build: 'stout', skin: '#ecd0b6', sash: '#5a3a22' };
OUT.sch2 = { jacket: '#5a6a9a', dress: '#5a6a9a', pants: '#3b3f52', boots: '#6a4a2a', hat: 'cap', cap: '#c9a86a', beard: '#5a3a22', moustache: '#4a3020', build: 'adult', skin: '#e8b58e' };
const ROMC = ['#f1ead8', '#e8d2b0', '#f1ead8', '#d8e2ee', '#f2e0c8'], SASH = ['#b8433a', '#3b6fb0', '#2f8a5a', '#d08a2a', '#6a4aa8'], HAIR = ['#3a2418', '#6a3e22', '#1e1612', '#8a5a2c', '#2a1d18'];
for (let v = 0; v < 6; v++) OUT['rom' + v] = { jacket: ROMC[v % 5], dress: ROMC[v % 5], pants: '#8a6a4a', boots: '#a0703a', hat: 'hair', hair: HAIR[v % 5], longhair: v % 2 === 1, sash: SASH[v % 5], build: v === 2 ? 'stout' : 'adult', skin: ['#ffe2c2', '#e8b58e', '#c98e62', '#f5c9a0', '#ecd0b6', '#a8704a'][v], beard: v === 2 ? '#3a2418' : undefined };
OUT.dadA = { jacket: '#2f8a5a', pants: '#3b3f52', boots: '#5a3b2a', hat: 'hair', hair: '#3a2418', build: 'adult', skin: '#e8b58e', moustache: '#3a2418' };
OUT.momA = { jacket: '#f2a33a', pants: '#3b5b9a', boots: '#f4f1ea', hat: 'hair', hair: '#8a5a2c', longhair: true, build: 'adult', skin: '#e8b58e' };
OUT.kidA = { jacket: '#6a4aa8', pants: '#3b5b9a', boots: '#f4f1ea', hat: 'hair', hair: '#3a2418', build: 'kid', skin: '#e8b58e' };
OUT.dadB = { jacket: '#3b6fb0', pants: '#3b3f52', boots: '#3a2a22', hat: 'hair', hair: '#1e1612', build: 'adult', skin: '#a8704a' };
OUT.momB = { jacket: '#a64a7a', pants: '#3b3f52', boots: '#f4f1ea', hat: 'hair', hair: '#1e1612', longhair: true, build: 'adult', skin: '#a8704a' };
OUT.kidB = { jacket: '#4a8a8a', pants: '#c9b48a', boots: '#f4f1ea', hat: 'hair', hair: '#1e1612', build: 'kid', skin: '#a8704a' };
const OL = (g, w) => { g.strokeStyle = INKC; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
PROPS.gift = (s = 1) => (p, hx, hy, u) => { const g = p.g, w = 54 * u * s; g.save(); g.translate(hx, hy - w * 0.45); g.fillStyle = '#d23c3c'; OL(g, 2.4 * u); rr(g, -w / 2, -w / 2, w, w, 4 * u); g.fill(); g.stroke(); g.fillStyle = '#f2c04a'; g.fillRect(-5 * u, -w / 2, 10 * u, w); g.fillRect(-w / 2, -5 * u, w, 10 * u);
  for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 10 * u, -w / 2 - 7 * u, 11 * u, 7 * u, sx * 0.5, 0, 7); g.fill(); g.stroke(); } g.restore(); };
PROPS.calendar = (hl = 1) => (p, hx, hy, u) => { const g = p.g; g.save(); g.translate(hx + 6 * u, hy - 40 * u); g.fillStyle = '#fbf6ea'; OL(g, 2.4 * u); rr(g, -34 * u, -44 * u, 68 * u, 84 * u, 5 * u); g.fill(); g.stroke(); g.fillStyle = '#d23c3c'; rr(g, -34 * u, -44 * u, 68 * u, 20 * u, 5 * u); g.fill(); g.stroke();
  g.fillStyle = '#3a2a22'; g.font = `bold ${30 * u}px "Archivo Black"`; g.textAlign = 'center'; g.fillText('25', 0, 18 * u); if (hl) { g.strokeStyle = '#d23c3c'; g.lineWidth = 3 * u; g.beginPath(); g.ellipse(0, 7 * u, 24 * u, 19 * u, 0, 0, 7); g.stroke(); } g.restore(); };
PROPS.ornament = (c = 0) => (p, hx, hy, u) => { const g = p.g; g.save(); g.translate(hx, hy + 20 * u); OL(g, 2 * u); g.beginPath(); g.moveTo(0, -20 * u); g.lineTo(0, -6 * u); g.stroke(); g.fillStyle = ['#d23c3c', '#3b6fb0', '#f2c04a'][c % 3]; g.beginPath(); g.arc(0, 8 * u, 15 * u, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(-5 * u, 3 * u, 4 * u, 0, 7); g.fill(); g.restore(); };
PROPS.star = () => (p, hx, hy, u) => { const g = p.g; g.save(); g.translate(hx + 4 * u, hy - 30 * u); g.fillStyle = '#ffd23c'; OL(g, 2.4 * u); g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 11 * u : 26 * u; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); };
PROPS.book = (c = 0) => (p, hx, hy, u) => { const g = p.g; g.save(); g.translate(hx + 4 * u, hy - 22 * u); g.rotate(-0.15); g.fillStyle = ['#3b6fb0', '#2f8a5a'][c % 2]; OL(g, 2.2 * u); rr(g, -30 * u, -22 * u, 60 * u, 44 * u, 3 * u); g.fill(); g.stroke(); g.fillStyle = '#fbf4e2'; g.fillRect(-26 * u, -18 * u, 52 * u, 36 * u); g.beginPath(); g.moveTo(0, -18 * u); g.lineTo(0, 18 * u); g.stroke(); g.restore(); };
PROPS.scroll = () => (p, hx, hy, u) => { const g = p.g; g.save(); g.translate(hx + 4 * u, hy - 26 * u); g.fillStyle = '#efdcae'; OL(g, 2.2 * u); g.fillRect(-28 * u, -24 * u, 56 * u, 48 * u); g.strokeRect(-28 * u, -24 * u, 56 * u, 48 * u); g.fillStyle = '#c9a86a'; for (const y of [-26, 26]) { rr(g, -32 * u, (y - 5) * u, 64 * u, 10 * u, 5 * u); g.fill(); g.stroke(); } g.strokeStyle = '#5a3a22'; g.lineWidth = 2 * u; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-20 * u, (-14 + i * 9) * u); g.lineTo(20 * u, (-14 + i * 9) * u); g.stroke(); } g.restore(); };
PROPS.cup = () => (p, hx, hy, u) => { const g = p.g; g.save(); g.translate(hx + 4 * u, hy - 14 * u); g.fillStyle = '#f4f1ea'; OL(g, 2.2 * u); rr(g, -14 * u, -18 * u, 28 * u, 34 * u, 4 * u); g.fill(); g.stroke(); g.beginPath(); g.arc(16 * u, 0, 8 * u, -1.2, 1.2); g.stroke(); g.restore(); };
PROPS.garland = () => (p, hx, hy, u) => { const g = p.g; g.save(); g.translate(hx, hy); OL(g, 2 * u); g.strokeStyle = '#2f7a4a'; g.lineWidth = 9 * u; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-30 * u, 50 * u, -70 * u, 40 * u); g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = ['#d23c3c', '#f2c04a'][i % 2]; g.beginPath(); g.arc(-12 * u - i * 17 * u, 22 * u + i * 6 * u, 5 * u, 0, 7); g.fill(); } g.restore(); };
LPROPS.gift = (s) => PROPS.gift(s); LPROPS.scroll = () => PROPS.scroll(); LPROPS.book = (c) => PROPS.book(c);

function txt(g, s, x, y, size, fill, lw = 0.22, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.font = `${size}px "Archivo Black"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * lw; g.strokeStyle = INKC; g.strokeText(s, 0, 0); g.fillStyle = fill; g.fillText(s, 0, 0); g.restore(); }
const pop = (t, d = 0.12) => { const k = Math.min(1, t / d); return k < 1 ? 0.3 + 0.85 * k - 0.15 * Math.sin(k * Math.PI) : 1 + 0.06 * Math.sin(t * 18) * Math.exp(-t * 6); };
export function drawCreature3(c, kind, t, arg = '') {
  const g = c.getContext('2d'); const clr = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(SCALE, 0, 0, SCALE, 0, 0); };
  if (kind === 'qmark') { clr(); const n = +arg || 1; for (let i = 0; i < n; i++) { const k = pop(Math.max(0, t - i * 0.12)); const x = n === 1 ? 300 : 210 + i * 180, y = 500 - 20 * Math.sin(t * 6 + i); if (t - i * 0.12 <= 0) continue; g.save(); g.translate(x, y); g.scale(k, k); txt(g, '?', 0, 0, 220, i ? '#6FD8FF' : '#FFC93C', 0.16, (i ? 0.18 : -0.15) + 0.08 * Math.sin(t * 9 + i)); g.restore(); } return; }
  if (kind === 'nums') { clr(); const S = ['XXV', '+', 'III', '=', 'IX', '÷', 'XII', '?']; for (let i = 0; i < 8; i++) { const ph = (t * 0.6 + i / 8) % 1, x = 120 + (i % 4) * 120 + 30 * Math.sin(t * 3 + i), y = 820 - ph * 700, a = Math.sin(ph * Math.PI); g.globalAlpha = Math.min(1, a * 1.6); txt(g, S[i], x, y, 64, ['#FFE27A', '#ffffff', '#6FD8FF'][i % 3], 0.2, 0.2 * Math.sin(i + t * 4)); } g.globalAlpha = 1; return; }
  if (kind === 'calpage') { clr(); const i = +arg || 0; g.save(); g.translate(300, 500); g.rotate(-0.6 + i * 0.4 + t * (i % 2 ? 3 : -3)); g.fillStyle = '#fbf6ea'; OL(g, 7); rr(g, -150, -190, 300, 380, 14); g.fill(); g.stroke(); g.fillStyle = '#d23c3c'; rr(g, -150, -190, 300, 70, 14); g.fill(); g.stroke(); txt(g, ['XXV', 'DEC', '354', 'XXV'][i % 4], 0, 40, 110, '#3a2a22', 0.0); g.restore(); return; }
  if (kind === 'stamp') { clr(); const k = t < 0.08 ? 2.2 - 1.2 * (t / 0.08) : 1 + 0.05 * Math.exp(-(t - 0.08) * 20) * Math.sin(t * 90); g.save(); g.translate(300, 500); g.rotate(-0.2); g.scale(k, k); g.globalAlpha = Math.min(1, t / 0.05);
    g.strokeStyle = '#d0242c'; g.lineWidth = 16; rr(g, -270, -95, 540, 190, 20); g.stroke(); g.lineWidth = 6; rr(g, -250, -76, 500, 152, 12); g.stroke();
    g.fillStyle = '#d0242c'; g.font = '78px "Archivo Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DATA NÃO', 0, -30); g.fillText('CONFIRMADA', 0, 42); g.restore(); g.globalAlpha = 1; return; }
  if (kind === 'bigcal') { clr(); g.save(); g.translate(300, 520); g.fillStyle = '#fbf6ea'; OL(g, 10); rr(g, -260, -330, 520, 640, 26); g.fill(); g.stroke(); g.fillStyle = '#d23c3c'; rr(g, -260, -330, 520, 130, 26); g.fill(); g.stroke(); txt(g, 'DEZEMBRO', 0, -265, 70, '#ffffff', 0.18);
    g.font = 'bold 34px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let d = 1; d <= 31; d++) { const i = d + 1, cx = -210 + (i % 7) * 70, cy = -150 + Math.floor(i / 7) * 78; g.fillStyle = d === 25 ? '#d23c3c' : '#3a2a22'; g.fillText(String(d), cx, cy); if (d === 25) { g.strokeStyle = '#d23c3c'; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, 34, 28, 0, 0, Math.PI * 2 * Math.min(1, (+arg || 1))); g.stroke(); } }
    g.restore(); return; }
  if (kind === 'scrollw') { clr(); g.save(); g.translate(300, 560); g.fillStyle = '#efdcae'; OL(g, 9); g.fillRect(-240, -220, 480, 400); g.strokeRect(-240, -220, 480, 400); g.fillStyle = '#c9a86a'; for (const y of [-225, 185]) { rr(g, -265, y - 18, 530, 36, 18); g.fill(); g.stroke(); }
    const lines = ['VIII KAL IAN', 'NATUS CHRISTUS', 'IN BETLEEM', 'IUDEAE']; const tot = t * 1.25; let qx = -180, qy = -140;
    g.fillStyle = '#4a2e1c'; g.font = 'italic bold 46px Georgia, serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
    for (let i = 0; i < lines.length; i++) { const k = Math.max(0, Math.min(1, tot * lines.length - i)); if (k <= 0) break; const s2 = lines[i].slice(0, Math.ceil(lines[i].length * k)); g.fillText(s2, -200, -140 + i * 78); qx = -200 + g.measureText(s2).width; qy = -140 + i * 78; }
    g.save(); g.translate(qx + 10, qy - 10 + 6 * Math.sin(t * 60)); g.rotate(-0.7); g.fillStyle = '#f4f1ea'; OL(g, 6); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(30, -120, 20, -260); g.quadraticCurveTo(-30, -140, 0, 0); g.fill(); g.stroke(); g.restore();
    g.restore(); return; }
  if (kind === 'debate') { clr(); const a = Math.floor(t * 8) % 2; txt(g, a ? '…?' : '!', 220, 420 + 10 * Math.sin(t * 9), 120, '#FFE27A', 0.18, -0.2); txt(g, a ? '!' : '…?', 400, 400 + 10 * Math.cos(t * 9), 120, '#6FD8FF', 0.18, 0.2); return; }
  if (kind === 'music') { clr(); for (let i = 0; i < 4; i++) { const ph = (t * 1.2 + i / 4) % 1; g.globalAlpha = Math.sin(ph * Math.PI); txt(g, i % 2 ? '♪' : '♫', 180 + i * 80 + 30 * Math.sin(t * 5 + i), 800 - ph * 600, 90, ['#FFE27A', '#FF8FC0'][i % 2], 0.16); } g.globalAlpha = 1; return; }
  return drawCreature2(c, kind, t, arg);
}
