// "Jesus nasceu mesmo no dia 25 de dezembro?" — pure functions of frame f (30 fps). Line timings come from timeline.js.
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
const ROME = 120, FORUM = 200, HA = 300, HB = 340;

// ---------- key frames (word onsets from work/words.json; the line starts anchor everything) ----------
const o = (id, frac) => Math.round(s(id) + frac * (e(id) - s(id)));
export const K = {
  freeze: o('H1', 0.75), bible: s('D1'), qm: o('D1', 0.66), scratch: o('D1', 0.76), rome: s('C1'), cal: o('C1', 0.11), calHl: o('C1', 0.15),
  scroll: o('C1', 0.41), sec: o('C1', 0.58), debate: o('C1', 0.68), split: s('E1'), left: o('E1', 0.13), right: o('E1', 0.42), cons: o('E1', 0.69),
  famA: s('R1'), famB: o('R1', 0.3), end1: s('F1'), endcal: o('F1', 0.56), stamp: o('F1', 0.79), end2: e('F1') + 1, shrug: s('K1') + 4, boing: e('K1'),
};
export const LIGHTS = {
  living: { sky: '#ffe6cc', ground: '#8a6a50', hemi: 1.25, sun: '#ffe2b8', sunI: 2.0, az: 30, el: 48, top: '#7fb4e8', hor: '#ffe6c8', card: '#ffffff' },
  rome: { sky: '#fff2d8', ground: '#a08060', hemi: 1.2, sun: '#fff0d0', sunI: 2.3, az: 40, el: 55, top: '#5aa0e8', hor: '#ffe8c8', card: '#fff8ec' },
  forum: { sky: '#fff0dc', ground: '#8a7060', hemi: 1.25, sun: '#fff0dc', sunI: 2.1, az: 10, el: 50, top: '#6aaae8', hor: '#ffe6c8', card: '#ffffff' },
  homeA: { sky: '#ffe6cc', ground: '#8a6a50', hemi: 1.25, sun: '#ffe2b8', sunI: 2.0, az: 30, el: 48, top: '#7fb4e8', hor: '#ffe6c8', card: '#ffffff' },
  homeB: { sky: '#f0f6ff', ground: '#7a8090', hemi: 1.3, sun: '#fff8ee', sunI: 2.0, az: -30, el: 50, top: '#8ac0ee', hor: '#eef4ff', card: '#ffffff' },
};
export const SHOTS = [
  { id: 'hook', a: 0, b: K.bible, light: 'living' },
  { id: 'bible', a: K.bible, b: K.scratch, light: 'living' },
  { id: 'scratch', a: K.scratch, b: K.rome, light: 'living' },
  { id: 'rome', a: K.rome, b: K.cal, light: 'rome' },
  { id: 'cal', a: K.cal, b: K.scroll, light: 'rome' },
  { id: 'scroll', a: K.scroll, b: K.debate, light: 'rome' },
  { id: 'debate', a: K.debate, b: K.split, light: 'rome' },
  { id: 'split', a: K.split, b: K.famA, light: 'forum' },
  { id: 'famA', a: K.famA, b: K.famB, light: 'homeA' },
  { id: 'famB', a: K.famB, b: K.end1, light: 'homeB' },
  { id: 'end1', a: K.end1, b: K.endcal, light: 'living' },
  { id: 'endcal', a: K.endcal, b: K.end2, light: 'living' },
  { id: 'end2', a: K.end2, b: FRAMES, light: 'living' },
];
export const shotAt = (f) => SHOTS.find((sh) => f >= sh.a && f < sh.b) ?? SHOTS[SHOTS.length - 1];
export const lightFor = (f) => LIGHTS[shotAt(f).light];
const FLASH = [K.freeze, K.rome, K.stamp];
export function gradeAt(f) {
  let flash = 0;
  for (const c of FLASH) { const d = f - c; if (d >= 0 && d < 5) flash = Math.max(flash, 0.45 * (1 - d / 5)); }
  const sh = shotAt(f), frz = sh.id === 'hook' && f >= K.freeze;
  return { sat: frz ? 0.5 : 1.14, gain: 1.02, lift: 0, vig: frz ? 0.55 : sh.id === 'scroll' || sh.id === 'cal' ? 0.4 : 0.26, flash, tint: frz ? '#d4dcff' : sh.light === 'rome' ? '#fff3e2' : '#ffffff' };
}

// ---------- world ----------
const BIB = [2.4, 0.79, -0.9];
export function worldAt(f) {
  const w = {};
  const lt = ramp(f, K.bible + 6, K.qm - 4); // magnifier: S-path over both pages
  const px = Math.sin(lt * Math.PI * 2.2) * 0.17, pz = lerp(-0.14, 0.14, lt);
  w.lupaPos = [BIB[0] + px, BIB[1] + 0.12 + 0.015 * Math.sin(f * 0.4), BIB[2] + pz];
  w.lupaOn = shotAt(f).id === 'bible';
  w.calHl = f >= K.calHl;
  w.ballsA = Math.floor(lerp(4, 18, ramp(f, K.famA, K.famB - 12)));
  w.starA = f >= K.famB - 16;
  return w;
}

// ---------- camera: [frame, pos, look, fov, roll] ----------
const X = ROME, F = FORUM;
const KEYS = {
  hook: [[0, [0.4, 1.95, 7.2], [-0.8, 1.3, -1.2], 46, 0], [50, [-0.3, 1.62, 3.3], [-0.6, 1.35, 0.1], 40, 0], [K.freeze, [-0.45, 1.6, 2.75], [-0.6, 1.4, 0.2], 39, 0], [K.freeze + 1, [-0.55, 1.6, 2.45], [-0.6, 1.45, 0.3], 36, -3], [K.bible, [-0.56, 1.6, 2.35], [-0.6, 1.45, 0.3], 35, -3]],
  bible: [[K.bible, [2.4, 1.75, -0.1], [2.4, 0.8, -0.95], 42, 0], [K.qm, [2.4, 1.42, -0.45], [2.4, 0.82, -0.92], 40, 0], [K.scratch, [2.38, 1.4, -0.5], [2.4, 0.84, -0.92], 39, 0]],
  scratch: [[K.scratch, [1.0, 1.6, 2.1], [1.4, 1.38, -0.3], 38, 0], [K.rome, [1.05, 1.6, 1.85], [1.4, 1.4, -0.3], 36, 0]],
  rome: [[K.rome, [X + 1.5, 1.9, 7.5], [X - 1.0, 2.2, -6], 52, 0], [K.cal, [X + 0.5, 1.8, 6.4], [X - 0.2, 2.0, -6], 50, 0]],
  cal: [[K.cal, [X + 2.0, 1.85, 2.4], [X + 2.3, 1.8, -3.4], 46, 0], [K.calHl + 10, [X + 2.42, 1.78, 0.4], [X + 2.42, 1.74, -3.4], 42, 0], [K.scroll, [X + 2.42, 1.76, 0.2], [X + 2.42, 1.74, -3.4], 41, 0]],
  scroll: [[K.scroll, [X - 2.35, 1.55, -0.45], [X - 2.4, 1.36, -2.4], 42, 0], [K.debate, [X - 2.4, 1.5, -0.7], [X - 2.4, 1.37, -2.4], 41, 0]],
  debate: [[K.debate, [X - 2.35, 1.7, 3.6], [X - 2.35, 1.3, -1.6], 46, 0], [K.split, [X - 2.35, 1.65, 3.1], [X - 2.35, 1.32, -1.6], 44, 0]],
  split: [[K.split, [F, 1.75, 5.6], [F, 1.4, -1], 52, 0], [K.cons, [F, 1.72, 5.0], [F, 1.42, -0.6], 50, 0], [K.cons + 8, [F, 1.68, 3.9], [F, 1.5, -0.4], 46, 0], [K.famA, [F, 1.68, 3.7], [F, 1.5, -0.4], 45, 0]],
  famA: [[K.famA, [HA + 0.2, 1.75, 5.4], [HA - 0.1, 1.3, -1.3], 50, 0], [K.famB, [HA, 1.7, 4.7], [HA - 0.1, 1.35, -1.3], 48, 0]],
  famB: [[K.famB, [HB + 0.7, 1.45, 5.6], [HB + 0.3, 1.05, -1.4], 50, 0], [K.end1, [HB - 0.1, 1.42, 5.1], [HB + 0.3, 1.05, -1.4], 49, 0]],
  end1: [[K.end1, [-0.1, 1.62, 3.3], [-0.4, 1.35, 0.2], 42, 0], [K.endcal, [-0.2, 1.6, 2.8], [-0.4, 1.38, 0.2], 40, 0]],
  endcal: [[K.endcal, [0.6, 1.4, 5.9], [0.6, 1.36, 1.8], 40, 0], [K.stamp, [0.6, 1.4, 5.6], [0.6, 1.36, 1.8], 40, 0], [K.end2, [0.6, 1.4, 5.5], [0.6, 1.36, 1.8], 39, 1]],
  end2: [[K.end2, [-0.35, 1.62, 2.4], [-0.4, 1.5, 0.3], 38, 0], [K.boing, [-0.38, 1.62, 2.0], [-0.4, 1.52, 0.3], 35, 0], [FRAMES, [-0.38, 1.62, 1.95], [-0.4, 1.52, 0.3], 35, 0]],
};
const KICKS = [K.freeze, K.stamp, K.boing];
const kickAt = (f) => { let k = 0; for (const c of KICKS) { const d = f - c; if (d >= 0 && d < 7) k += Math.sin(d * 2.4) * (1 - d / 7); } return k; };
export function camAt(f) {
  const sh = shotAt(f), KK = KEYS[sh.id];
  let i = 0; while (i < KK.length - 2 && f >= KK[i + 1][0]) i++;
  const A = KK[i], B = KK[i + 1] ?? KK[i];
  let t = B[0] > A[0] ? smoother((f - A[0]) / (B[0] - A[0])) : 0;
  if ((sh.id === 'hook' && i === 0) || (sh.id === 'split' && i === 1)) t = easeOut((f - A[0]) / (B[0] - A[0]));
  const pos = lv(A[1], B[1], t), look = lv(A[2], B[2], t), k = kickAt(f);
  pos[1] += 0.025 * k; look[1] += 0.03 * k;
  if (sh.id === 'split' && f < K.cons && f >= K.left) look[0] += 0.35 * (f < K.right ? -smoother(ramp(f, K.left, K.left + 15)) : smoother(ramp(f, K.right, K.right + 15)) * 2 - 1);
  return { pos, look, fov: lerp(A[3], B[3], t), roll: lerp(A[4], B[4], t) + 1.6 * k };
}
export function dofAt(f) {
  const sh = shotAt(f), c = camAt(f);
  const fp = { hook: [-0.6, 0.3], bible: [2.4, -0.9], scratch: [1.4, -0.3], rome: [X, -2], cal: [X + 2.3, -3.4], scroll: [X - 2.4, -2.4], debate: [X - 2.35, -1.6], split: [F, 0.9], famA: [HA, -1.2], famB: [HB + 0.3, -1.7], end1: [-0.4, 0.3], endcal: [0.6, 1.8], end2: [-0.4, 0.3] }[sh.id];
  const dy = sh.id === 'bible' ? 0.6 : 0;
  const focus = Math.hypot(c.pos[0] - fp[0], c.pos[2] - fp[1], dy);
  const CI = { hook: 7, bible: 10, scratch: 9, rome: 3, cal: 7, scroll: 9, debate: 7, split: 3, famA: 5, famB: 5, end1: 7, endcal: 9, end2: 9 };
  return { focus, cInf: CI[sh.id] };
}

// ---------- actors ----------
const blinkAt = (f, seed) => { const per = 95 + Math.floor(R(seed) * 60), ph = Math.floor(R(seed + 1) * per), d = (f + ph) % per; return d < 2 ? 1 : d < 4 ? 0.5 : 0; };
const idle = (f, seed) => ({ tilt: 1.2 * Math.sin(f * 0.045 + seed), headTilt: 2.2 * Math.sin(f * 0.06 + seed * 2.1) });
const A = (id, who, x, z, o2 = {}) => { const f = o2.f ?? 0, seed = o2.seed ?? (id.length * 7 + 3); return { id, who, x, z, y: 0, blink: blinkAt(f, seed), ...idle(f, seed), seed: Math.round(seed) % 97, ...o2 }; };
const talking = (f, id) => f >= s(id) && f < e(id);
const mouth = (f, id, base, talk = 'grin') => talking(f, id) ? (Math.floor(f / 4) % 2 ? talk : base) : base;

export function actorsAt(f) {
  const sh = shotAt(f), L = [];
  const id = sh.id;
  if (id === 'hook') {
    const frz = f >= K.freeze, ff = frz ? K.freeze : f;
    L.push(A('joao', 'joao', -0.6, 0.3, { f: ff, expr: frz ? 'shock' : 'grin', hold: { kind: 'gift', arg: 1, k: 0.5 }, sq: frz ? 0.06 * Math.exp(-(f - K.freeze) / 4) : 0.02 * Math.sin(f * 0.35), headTilt: frz ? -4 : 3 * Math.sin(f * 0.12), look: 0 }));
  } else if (id === 'scratch') {
    L.push(A('joao', 'joao', 1.4, -0.3, { f, expr: 'dazed', pose: 'scratch', phase: f / 30, headTilt: -8, look: -1 }));
  } else if (id === 'rome' || id === 'cal' || id === 'debate') {
    if (id !== 'debate') for (let v = 0; v < 6; v++) { const dir = v % 2 ? -1 : 1, sp = 0.028 + 0.006 * (v % 3), x0 = X - 9 + v * 3.3, z = -1.0 - (v % 3) * 0.9;
      const x = ((x0 + dir * sp * (f - K.rome) - (X - 11)) % 22 + 22) % 22 + X - 11;
      L.push(A('rom' + v, 'rom' + v, x, z, { f, mode: 'stroll', phase: f / 22 + v * 0.3, expr: ['smile', 'smile_closed', 'grin', 'smile', 'whistle', 'smile_closed'][v], flip: dir < 0, beardLen: v === 2 ? 1 : 0 })); }
    if (id === 'debate') {
      const a = Math.floor((f - K.debate) / 22) % 2;
      L.push(A('sch1', 'sch1', X - 2.95, -1.6, { f, expr: a ? 'grin' : 'stern', pose: a ? 'shrug' : 'reach', look: 1 }));
      L.push(A('sch2', 'sch2', X - 1.75, -1.6, { f, expr: a ? 'stern' : 'grin', pose: a ? 'reach' : 'hips', look: -1, flip: true }));
    }
  } else if (id === 'split') {
    const lookDir = f < K.left ? 0 : f < K.right ? -1 : f < K.cons ? 1 : 0;
    L.push(A('joao', 'joao', F, 0.9, { f, expr: f >= K.cons ? (f % 50 < 25 ? 'dazed' : 'nervous') : lookDir ? 'whistle' : 'smile', look: lookDir, headTilt: 7 * lookDir, pose: f >= K.cons ? 'shrug' : undefined }));
    L.push(A('sch1', 'sch1', F - 2.0, -1.3, { f, expr: 'stern', hold: { kind: 'scroll', k: 0.5 }, look: 1 }));
    L.push(A('sch2', 'sch2', F - 1.1, -2.2, { f, expr: f % 60 < 30 ? 'grin' : 'whistle', pose: 'reach', look: -1, flip: true }));
    L.push(A('rom0', 'rom0', F + 1.2 + 0.2 * Math.sin(f * 0.08), -1.4, { f, mode: 'stroll', phase: f / 18, expr: 'grin' }));
    L.push(A('rom1', 'rom1', F + 2.1, -2.3 + 0.2 * Math.sin(f * 0.07), { f, mode: 'stroll', phase: f / 20 + 0.5, expr: 'smile', flip: true }));
    L.push(A('rom3', 'rom3', F + 2.6, -0.9, { f, expr: 'laugh', wave: Math.sin(f * 0.3), sq: 0.04 * Math.abs(Math.sin(f * 0.15)) }));
  } else if (id === 'famA') {
    const placed = f >= K.famB - 16;
    L.push(A('dadA', 'dadA', HA - 1.2, -1.25, { f, expr: 'smile', pose: 'reach', flip: true, look: -1 }));
    L.push(A('momA', 'momA', HA + 0.55, -1.15, { f, expr: placed ? 'grin' : 'smile', hold: placed ? undefined : { kind: 'star', k: 0.9 }, pose: placed ? 'thumb' : undefined, look: -1 }));
    L.push(A('kidA', 'kidA', HA + 1.2, -0.4, { f, expr: 'grin', hold: { kind: 'gift', arg: 0.8, k: 0.5 }, sq: 0.04 * Math.abs(Math.sin(f * 0.2)) }));
  } else if (id === 'famB') {
    L.push(A('dadB', 'dadB', HB - 1.05, -1.2, { f, expr: 'smile_closed', mode: 'sit', y: 0.05, hold: { kind: 'book', arg: 0, k: 0.6 }, look: 1 }));
    L.push(A('momB', 'momB', HB + 1.65, -1.2, { f, expr: mouth(f, 'R1', 'smile', 'smile'), mode: 'sit', y: 0.05, hold: { kind: 'cup', k: 0.6 }, look: -1, flip: true }));
    L.push(A('kidB', 'kidB', HB - 0.15, -2.05, { f, expr: 'grin', wave: Math.sin(f * 0.25), look: -1 }));
  } else if (id === 'end1') {
    L.push(A('joao', 'joao', -0.4, 0.3, { f, expr: f < K.end1 + 40 ? 'smile' : 'whistle', hold: { kind: 'calendar', arg: 1, k: 0.7 }, look: -1, headTilt: -6 }));
  } else if (id === 'end2') {
    const sh2 = f >= K.shrug;
    L.push(A('joao', 'joao', -0.4, 0.3, { f, expr: sh2 ? mouth(f, 'K1', 'grin', 'laugh') : 'whistle', pose: sh2 ? 'shrug' : undefined, hold: sh2 ? undefined : { kind: 'calendar', arg: 1, k: 0.7 }, look: 0,
      sq: f >= K.boing ? 0.12 * Math.exp(-(f - K.boing) / 4) * Math.cos((f - K.boing) * 1.3) : 0, headTilt: sh2 ? 8 : 0 }));
  }
  return L;
}
export function fxAt(f) {
  const L = [], id = shotAt(f).id;
  const cr = (cid, kind, x, y, z, a, b, sc, arg = '') => { if (f >= a && f < b) L.push({ id: cid, cr: kind, x, y, z, t: (f - a) / (b - a), scale: sc, arg, noBlob: true }); };
  const fx = (cid, kind, x, y, z, a, b, sc = 1, arg) => { if (f >= a && f < b) L.push({ id: cid, fx: kind, x, y, z, t: (f - a) / (b - a), scale: sc, arg }); };
  if (id === 'hook') { cr('spk', 'sparkles', -0.6, 0.2, 0.35, 0, K.freeze, 0.9); }
  if (id === 'bible') cr('qmB', 'qmark', BIB[0] - 0.02, BIB[1] + 0.02, BIB[2] + 0.2, K.qm, K.scratch, 0.28, '1');
  if (id === 'rome') for (let i = 0; i < 4; i++) { const t = (f - K.rome + 10 - i * 4) / 26; if (t < 0 || t > 1) continue; L.push({ id: 'pg' + i, cr: 'calpage', x: X + 1.5 + lerp(-2.6, 2.4, t) * (i % 2 ? -1 : 1), y: 0.4 + lerp(-0.6, 2.4, t) + 0.3 * i, z: 4.6 - i * 0.3, t, scale: 0.9, arg: String(i), noBlob: true }); }
  if (id === 'cal') cr('spC', 'sparkles', X + 2.3, 0.5, -3.2, K.calHl, K.scroll, 1.1);
  if (id === 'scroll') cr('scr', 'scrollw', X - 2.4, 0.86, -2.45, K.scroll, K.debate + 14, 0.5);
  if (id === 'debate') cr('deb', 'debate', X - 2.35, 1.25, -1.55, K.debate, K.split, 0.8);
  if (id === 'split') { cr('nums', 'nums', F - 1.55, 0.9, -1.6, K.split, K.famA, 1.2); cr('mus', 'music', F + 1.8, 0.9, -1.6, K.split, K.famA, 1.2); cr('qm2', 'qmark', F, 1.5, 0.95, K.cons, K.famA, 0.75, '2'); }
  if (id === 'famA') { fx('tw', 'sparkle', HA - 0.4, 2.3, -1.6, K.famB - 16, K.famB, 0.7); }
  if (id === 'endcal') { cr('bigcal', 'bigcal', 0.6, 0.3, 1.8, K.endcal, K.end2, 1.0, String(clamp((f - K.endcal) / 20))); cr('stamp', 'stamp', 0.6, 0.3, 1.86, K.stamp, K.end2 + 200, 0.9); }
  if (id === 'end2') { fx('spB', 'sparkle', -0.1, 1.8, 0.4, K.boing, K.boing + 16, 0.6); }
  return L;
}
