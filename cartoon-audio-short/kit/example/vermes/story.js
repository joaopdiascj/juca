// "A batalha de espadas mais absurda da natureza" — penis fencing in polyclad flatworms. Pure functions of frame f (30 fps).
import { TL, FRAMES as FR } from './timeline.js';
export const FRAMES = FR;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const lv = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const R = (s) => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
const s = (id) => TL[id][0], e = (id) => TL[id][1];

// key frames (word onsets measured from the voice track; anchored to line starts so they follow the audio)
export const K = {
  open: s('S1') - 1, armas: s('S1') + 38, atacar: s('S1') + 91, zoomB: s('S1') + 119, engr: s('S1') + 145,
  look: s('S2'), plaque: s('S2') + 50, reveal: s('S2') + 66, fight: s('S2') + 125,
  anat: s('S3'), sym: s('S3') + 55, eachother: s('S3') + 85, pself: s('S3') + 118, ppart: s('S3') + 160,
  duel: s('S4'), duel2: s('S4') + 88, espada: s('S4') + 117, injetar: s('S4') + 142, dodge: s('S4') + 185,
  hit: s('S5') + 6, indig: s('S5') + 22, cheer: s('S5') + 77, recebe: s('S5') + 102, ovos: s('S5') + 148,
  argue: s('S6'), pA: s('S6') + 32, pB: s('S6') + 52, frz1: s('S6') + 101,
  final: s('S7') - 2, amigo: s('S7') + 53, notice: s('S7') + 105, flee: s('S7') + 125, frz2: e('S7') - 12,
};
const L0 = { sky: '#c8f0ff', ground: '#3a6a8a', hemi: 1.35, sun: '#f0fcff', sunI: 1.9, az: 20, el: 68, top: '#0a3f7a', hor: '#3aa8dc', card: '#ffffff', fogC: '#3aa8dc', fn: 7, ff: 30 };
export const LIGHTS = {
  ocean: L0,
  west: { ...L0, sky: '#ffe8c8', ground: '#6a4a3a', sun: '#ffe0b0', sunI: 2.1, az: 60, el: 40, top: '#1a4a7a', hor: '#e0a070', fogC: '#d8a070', card: '#fff4e6' },
  dim: { ...L0, hemi: 1.1, sunI: 1.3, top: '#06284f', hor: '#1f6f9c', fogC: '#1f6f9c', fn: 3, ff: 14 },
};
export const SHOTS = [
  { id: 'black', a: 0, b: K.open, light: 'west' },
  { id: 'stare', a: K.open, b: K.atacar, light: 'west' },
  { id: 'zoomA', a: K.atacar, b: K.zoomB, light: 'west' },
  { id: 'zoomB', a: K.zoomB, b: K.engr, light: 'west' },
  { id: 'gulp', a: K.engr, b: K.look, light: 'west' },
  { id: 'look', a: K.look, b: K.reveal, light: 'west' },
  { id: 'reveal', a: K.reveal, b: K.anat, light: 'ocean' },
  { id: 'anat', a: K.anat, b: K.duel, light: 'dim' },
  { id: 'duel', a: K.duel, b: K.duel2, light: 'west' },
  { id: 'duel2', a: K.duel2, b: K.injetar, light: 'west' },
  { id: 'duel3', a: K.injetar, b: s('S5'), light: 'west' },
  { id: 'hit', a: s('S5'), b: K.indig, light: 'west' },
  { id: 'indig', a: K.indig, b: K.cheer, light: 'ocean' },
  { id: 'cheer', a: K.cheer, b: K.recebe, light: 'ocean' },
  { id: 'eggs', a: K.recebe, b: K.argue, light: 'ocean' },
  { id: 'argue', a: K.argue, b: K.final, light: 'ocean' },
  { id: 'final', a: K.final, b: FRAMES, light: 'west' },
];
export const shotAt = (f) => SHOTS.find((sh) => f >= sh.a && f < sh.b) ?? SHOTS[SHOTS.length - 1];
export const lightFor = (f) => LIGHTS[shotAt(f).light];
// freezes: the action stops (titles keep animating in post)
const fz = (f) => (f >= K.frz1 && f < K.final ? K.frz1 : f >= K.frz2 ? K.frz2 : f);
export const isFrozen = (f) => fz(f) !== f;
const WEST = new Set(['black', 'stare', 'zoomA', 'zoomB', 'gulp', 'look', 'duel', 'duel2', 'duel3', 'hit', 'final']);
const FLASH = [K.atacar, K.espada, K.hit, K.frz1, K.frz2];
export function gradeAt(f) {
  const sh = shotAt(f);
  if (sh.id === 'black') return { sat: 1, gain: 0, lift: 0, vig: 0, flash: 0, tint: '#000000' };
  let flash = 0; for (const c of FLASH) { const d = f - c; if (d >= 0 && d < 5) flash = Math.max(flash, 0.5 * (1 - d / 5)); }
  const w = WEST.has(sh.id);
  return { sat: w ? 0.98 : 1.15, gain: 1.02, lift: 0, vig: w ? 0.48 : sh.id === 'anat' ? 0.5 : 0.28, flash, tint: w ? '#ffe2bc' : '#ffffff' };
}
export function worldAt(f0) {
  const f = fz(f0), id = shotAt(f0).id;
  return { tt: f / 30, western: WEST.has(id), dim: id === 'anat', rays: WEST.has(id) ? 0.6 : 1 };
}

// ---------- camera ----------
const KEYS = {
  black: [[0, [0, 0.8, 4.6], [0, 0.6, 0], 48, 0], [K.open, [0, 0.8, 4.6], [0, 0.6, 0], 48, 0]],
  stare: [[K.open, [0, 0.75, 5.4], [0, 0.65, -0.5], 50, 0], [K.armas, [0, 0.72, 4.5], [0, 0.66, -0.3], 48, 0], [K.atacar, [0, 0.7, 3.9], [0, 0.7, -0.2], 46, 0]],
  zoomA: [[K.atacar, [-0.25, 0.82, 1.9], [-0.5, 0.82, 0], 34, -4], [K.zoomB, [-0.28, 0.82, 1.6], [-0.5, 0.84, 0], 30, -5]],
  zoomB: [[K.zoomB, [0.25, 0.82, 1.9], [0.5, 0.82, 0], 34, 4], [K.engr, [0.28, 0.82, 1.6], [0.5, 0.84, 0], 30, 5]],
  gulp: [[K.engr, [0, 0.8, 3.4], [0, 0.72, 0], 46, 0], [K.look, [0, 0.8, 3.1], [0, 0.72, 0], 44, 0]],
  look: [[K.look, [-0.3, 0.82, 2.3], [-0.45, 0.78, 0], 42, 0], [K.plaque - 4, [-0.3, 0.82, 2.2], [-0.45, 0.78, 0], 41, 0], [K.plaque + 2, [0, 0.9, 3.4], [0, 0.85, -0.3], 46, 0], [K.reveal, [0, 0.9, 3.5], [0, 0.85, -0.3], 46, 0]],
  reveal: [[K.reveal, [0, 0.9, 3.6], [0, 0.8, -0.3], 46, 0], [K.fight, [0.3, 1.6, 6.6], [0, 1.0, -1.5], 52, 0], [K.anat, [0.4, 1.7, 7.0], [0, 1.05, -1.5], 52, 0]],
  anat: [[K.anat, [0, 0.8, 4.6], [0, 0.66, 0], 46, 0], [K.ppart, [0, 0.8, 4.2], [0, 0.68, 0], 45, 0], [K.duel, [0, 0.8, 4.1], [0, 0.68, 0], 45, 0]],
  duel: [[K.duel, [0, 0.55, 4.6], [0, 0.6, -0.3], 48, 0], [K.duel2, [0.2, 0.52, 3.9], [0, 0.62, -0.2], 46, 0]],
  duel2: [[K.duel2, [-1.4, 0.45, 2.6], [0.1, 0.65, 0], 44, -6], [K.injetar, [-1.2, 0.48, 2.3], [0.1, 0.66, 0], 42, -4]],
  duel3: [[K.injetar, [0.6, 0.9, 2.6], [0.05, 0.62, 0], 42, 3], [s('S5'), [0.5, 0.88, 2.4], [0.05, 0.64, 0], 40, 2]],
  hit: [[s('S5'), [0, 0.72, 3.0], [0.05, 0.66, 0], 44, 0], [K.indig, [0, 0.72, 2.6], [0.05, 0.68, 0], 42, 0]],
  indig: [[K.indig, [0.45, 0.82, 1.9], [0.55, 0.8, 0], 36, 0], [K.cheer, [0.45, 0.82, 1.7], [0.55, 0.81, 0], 34, 0]],
  cheer: [[K.cheer, [-0.45, 0.9, 2.2], [-0.55, 0.85, 0], 38, 0], [K.recebe, [-0.45, 0.9, 2.0], [-0.55, 0.86, 0], 36, 0]],
  eggs: [[K.recebe, [0.15, 0.8, 3.0], [0.25, 0.62, 0], 44, 0], [K.argue, [0.1, 0.8, 2.7], [0.2, 0.64, 0], 42, 0]],
  argue: [[K.argue, [0, 0.8, 4.6], [0, 0.7, 0], 46, 0], [K.frz1, [0, 0.8, 4.0], [0, 0.72, 0], 45, 0], [K.final, [0, 0.8, 4.0], [0, 0.72, 0], 45, 0]],
  final: [[K.final, [0.1, 0.85, 4.6], [0.1, 0.7, -0.8], 48, 0], [K.frz2, [0.1, 0.82, 3.7], [0.12, 0.72, -0.8], 46, 0], [FRAMES, [0.1, 0.82, 3.7], [0.12, 0.72, -0.8], 46, 0]],
};
const KICKS = [K.atacar, K.espada, K.hit, K.zoomB];
const kickAt = (f) => { let k = 0; for (const c of KICKS) { const d = f - c; if (d >= 0 && d < 7) k += Math.sin(d * 2.4) * (1 - d / 7); } return k; };
export function camAt(f0) {
  const f = fz(f0), sh = shotAt(f0), KK = KEYS[sh.id];
  let i = 0; while (i < KK.length - 2 && f >= KK[i + 1][0]) i++;
  const A = KK[i], B = KK[i + 1] ?? KK[i];
  let t = B[0] > A[0] ? smoother((f - A[0]) / (B[0] - A[0])) : 0;
  if (sh.id === 'zoomA' || sh.id === 'zoomB') t = easeOut((f - A[0]) / (B[0] - A[0]));
  const pos = lv(A[1], B[1], t), look = lv(A[2], B[2], t), k = kickAt(f);
  pos[1] += 0.02 * k; look[1] += 0.025 * k;
  if (sh.id.startsWith('duel')) { pos[0] += 0.03 * Math.sin(f * 0.9); pos[1] += 0.02 * Math.sin(f * 1.3); }
  return { pos, look, fov: lerp(A[3], B[3], t), roll: lerp(A[4], B[4], t) + 1.6 * k };
}
export function dofAt(f0) {
  const sh = shotAt(f0), c = camAt(f0);
  const fp = { zoomA: [-0.5, 0], zoomB: [0.5, 0], look: [-0.45, 0], indig: [0.55, 0], cheer: [-0.55, 0], final: [0.1, -0.4] }[sh.id] ?? [0, 0];
  return { focus: Math.hypot(c.pos[0] - fp[0], c.pos[2] - fp[1]), cInf: { zoomA: 12, zoomB: 12, indig: 12, cheer: 12, look: 9, reveal: 3, final: 4 }[sh.id] ?? 6 };
}

// ---------- actors ----------
const blinkAt = (f, seed) => { const per = 90 + Math.floor(R(seed) * 60), d = (f + Math.floor(R(seed + 1) * per)) % per; return d < 2 ? 1 : d < 4 ? 0.5 : 0; };
const W = (id, x, z, P, o2 = {}) => ({ id, cr: 'worm', x, z, y: 0, scale: 0.9, t: 0, noBlob: false, blobS: 0.6, ...o2, arg: JSON.stringify(P) });
const rq = (v, n = 20) => Math.round(v * n) / n;
export function actorsAt(f0) {
  const f = fz(f0), id = shotAt(f0).id, L = [];
  const wob = rq((f / 30) * 1.0, 10);
  const base = (c, seed) => ({ c, wob, blink: blinkAt(f, seed) });
  const A = { ...base('A', 3), ex: 'determined', rear: 0.85 }, B = { ...base('B', 7), ex: 'smug', rear: 0.85 };
  let xA = -0.62, xB = 0.62;
  const sw = (a) => rq(clamp((f - a) / 6), 6);
  if (id === 'black' || id === 'stare') {
    const r = 0.35 + 0.5 * smoother(ramp(f, K.open + 10, K.armas - 4));
    A.rear = rq(r + 0.03 * Math.sin(f * 0.25)); B.rear = rq(r + 0.03 * Math.sin(f * 0.25 + 1));
    if (f >= K.armas) { A.sw = B.sw = sw(K.armas); A.glint = B.glint = f < K.armas + 12; }
  } else if (id === 'zoomA' || id === 'zoomB' || id === 'gulp') {
    A.sw = B.sw = 1; A.rear = rq(0.9 + 0.03 * Math.sin(f * 0.3)); B.rear = rq(0.9 + 0.03 * Math.sin(f * 0.3 + 1));
    if (id === 'zoomA') A.ex = 'angry'; if (id === 'zoomB') B.ex = 'smug';
    if (id === 'gulp') { A.ex = 'shock'; B.ex = 'shock'; A.look = B.look = 'cam'; A.sw = B.sw = rq(1 - ramp(f, K.engr, K.engr + 10) * 0.6); }
  } else if (id === 'look') {
    A.look = 'cam'; A.ex = f < K.plaque ? 'determined' : 'smug'; B.ex = 'surprised'; A.sw = B.sw = 0.4;
  } else if (id === 'reveal') {
    A.ex = 'surprised'; B.ex = f >= K.fight ? 'determined' : 'smug'; if (f >= K.fight) { B.arm = 'fight'; B.lean = 0.3; } B.rear = rq(0.95 + 0.05 * Math.sin(f * 0.4));
  } else if (id === 'anat') {
    const an = rq(easeOut(ramp(f, K.sym, K.sym + 12)), 10); A.anat = B.anat = an;
    if (f >= K.eachother) { A.ex = 'surprised'; B.ex = 'surprised'; }
    if (f >= K.pself) A.arm = f < K.ppart ? 'pointself' : 'point';
    if (f >= K.ppart) { A.ex = 'shock'; B.ex = 'surprised'; }
  } else if (id.startsWith('duel') || id === 'hit') {
    A.sw = B.sw = 1; A.ex = 'angry'; B.ex = 'determined';
    const ph = (f - K.duel) / 15, beat = Math.floor(ph), fr = ph - beat, side = beat % 2;
    const lunge = Math.sin(Math.PI * clamp(fr * 1.3));
    if (side === 0) { A.lean = rq(0.9 * lunge); xA += 0.16 * lunge; B.lean = rq(-0.7 * lunge); xB += 0.12 * lunge; B.ex = 'shock'; }
    else { B.lean = rq(0.9 * lunge); xB -= 0.16 * lunge; A.lean = rq(-0.7 * lunge); xA -= 0.12 * lunge; A.ex = 'shock'; }
    A.swa = rq(-0.25 + 0.4 * Math.sin(f * 0.5), 10); B.swa = rq(-0.25 + 0.4 * Math.cos(f * 0.5), 10);
    if (id === 'duel3' && f >= K.dodge) { B.lean = -0.9; xB = 0.85; B.ex = 'smug'; A.lean = 0.9; xA = -0.3; A.ex = 'shock'; }
    if (id === 'hit') { const h = ramp(f, K.hit - 4, K.hit); A.lean = rq(0.95 * h); xA = -0.62 + 0.3 * h; B.lean = -0.3; xB = 0.62; A.ex = 'angry'; B.ex = 'shock'; B.dots = f >= K.hit; }
  } else if (id === 'indig') {
    B.look = 'cam'; B.ex = 'indignant'; B.dots = true; B.sw = 0.3;
  } else if (id === 'cheer') {
    A.ex = 'cheer'; A.arm = 'cheer'; A.rear = rq(1 + 0.08 * Math.abs(Math.sin(f * 0.35))); A.sw = 1; A.glint = true;
  } else if (id === 'eggs') {
    B.eggs = rq(ramp(f, K.ovos - 14, K.ovos + 16)); B.ex = f < K.ovos - 14 ? 'surprised' : 'indignant'; A.ex = 'smug'; A.sw = 0.6;
  } else if (id === 'argue') {
    B.eggs = 1;
    if (f >= K.pA) { A.arm = 'point'; A.ex = 'argue'; } if (f >= K.pB) { B.arm = 'point'; B.ex = 'argue'; }
    if (f >= K.pB + 14) { A.arm = 'argue'; B.arm = 'argue'; A.lean = rq(0.3 * Math.sin(f * 0.5)); B.lean = rq(0.3 * Math.cos(f * 0.5)); }
  } else if (id === 'final') {
    A.ex = 'determined'; B.ex = 'smug'; B.arm = 'fight'; B.rear = rq(0.95 + 0.04 * Math.sin(f * 0.35)); A.sw = B.sw = 0.8;
    // the "suspect" (third worm) peeks from behind the rock, notices, flees
    if (f >= K.amigo - 4) {
      const C = { ...base('C', 11), ex: f < K.notice ? 'scared' : 'shock', rear: rq(0.55 + 0.25 * ramp(f, K.amigo - 4, K.amigo + 6)) };
      if (f >= K.notice) C.look = 'cam';
      if (f >= K.flee) { C.ex = 'scared'; C.lean = 0.8; delete C.look; C.arm = 'flail'; }
      const run = Math.pow(ramp(f, K.flee, K.frz2), 1.3);
      L.push(W('C', 0.05 - 0.45 * run, -2.6 - 2.2 * run, C, { scale: 0.9, flip: f >= K.flee, sq: f >= K.flee ? rq(0.06 * Math.sin(f * 1.4), 20) : 0 }));
    }
  }
  L.push(W('A', xA, 0, A), W('B', xB, 0, B, { flip: true }));
  return L;
}
export function fxAt(f0) {
  const f = fz(f0), id = shotAt(f0).id, L = [];
  const cr = (cid, kind, x, y, z, a, b, sc, arg = '', o2 = {}) => { if (f >= a && f < b) L.push({ id: cid, cr: kind, x, y, z, t: (f - a) / (b - a), scale: sc, arg, noBlob: true, ...o2 }); };
  if (id === 'stare') { const t = ramp(f, K.open + 6, K.armas + 30); if (t > 0 && t < 1) L.push({ id: 'tw', cr: 'tumble', x: lerp(-3.2, 3.2, t), y: 0, z: -0.9, t: t * 3, scale: 0.5, noBlob: true }); }
  if (id === 'look') cr('plq', 'plaque', 0, 0, -0.25, K.plaque, K.reveal + 400, 0.55);
  if (['reveal', 'indig', 'cheer', 'eggs', 'argue', 'anat'].includes(id)) {
    for (let i = 0; i < 5; i++) { const dir = i % 2 ? -1 : 1, x = ((dir * f * (0.02 + 0.006 * i) + i * 2.3) % 9 + 9) % 9 - 4.5, z = -2.5 - i * 0.9, y = 0.6 + 0.6 * (i % 3) + 0.08 * Math.sin(f * 0.1 + i);
      L.push({ id: 'fish' + i, cr: 'fish', x, y, z, t: (f / 30) % 1, scale: 0.18 + 0.05 * (i % 2), arg: String(i), noBlob: true, flip: dir < 0 }); }
    cr('bub1', 'bubbles', -1.6, 0, -1.2, 0, 99999, 0.9); cr('bub2', 'bubbles', 1.7, 0, -1.6, 0, 99999, 0.9);
  }
  if (id === 'final') { cr('bub1', 'bubbles', -1.6, 0, -1.2, 0, 99999, 0.8); if (f >= K.flee) { const rn = Math.pow(ramp(f, K.flee, K.frz2), 1.3); cr('spdC', 'speed', 0.05 - 0.45 * rn + 0.35, 0.05, -2.55 - 2.2 * rn, K.flee, 99999, 0.45, '', { flip: true }); } cr('qmC', 'qmark', 0.12, 0.85, -2.55, K.notice, K.flee, 0.3, '1'); }
  if (id === 'duel' || id === 'duel2' || id === 'duel3') { if (Math.floor((f - K.duel) / 15) % 2 === 0 || id === 'duel3') cr('spd', 'speed', 0, 0.05, 0.3, K.duel, 99999, 0.7); }
  if (id === 'duel2' || id === 'duel3') cr('clang', 'clash', 0, 0.35, 0.25, K.espada, K.espada + 14, 0.45, 'CLANG!');
  if (id === 'duel') cr('clang0', 'clash', 0, 0.35, 0.25, K.duel + 30, K.duel + 42, 0.4, 'TSHING!');
  if (id === 'duel3' && f < K.dodge) cr('sp', 'sperm', 0.0, 0.25, 0.15, K.injetar, K.dodge, 0.4);
  if (id === 'hit') { cr('sp2', 'sperm', 0.15, 0.25, 0.15, K.hit - 2, K.indig, 0.4); cr('clang2', 'clash', 0.3, 0.35, 0.25, K.hit, K.hit + 12, 0.45, 'TOING!'); }
  if (id === 'indig') cr('ang', 'anger', 0.78, 0.95, 0.05, K.indig, K.cheer, 0.2);
  if (id === 'cheer') cr('conf', 'confetti', -0.5, 0.1, 0.1, K.cheer, K.recebe + 10, 0.8);
  if (id === 'eggs') cr('spk', 'sparkles', 0.6, 0.0, 0.1, K.ovos - 10, K.argue, 0.6);
  if (id === 'argue' && f >= K.pB + 14) cr('ang2', 'anger', 0, 1.05, 0.05, K.pB + 14, K.final + 400, 0.22);
  return L;
}
