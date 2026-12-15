// "O Homem Que Tentou Farmar Aura" — pure functions of frame f (30 fps). Line timings come from timeline.js.
import { TL, FRAMES as FR } from './timeline.js';
export const FRAMES = FR;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const lv = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const R = (s) => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
const X = 60; // café

// ---------- key frames derived from the dialogue ----------
const s = (id) => TL[id][0], e = (id) => TL[id][1];
const N2a = s('N2'), N2len = e('N2') - s('N2');
export const K = {
  neck: e('N1') + 2, mont1: N2a, mont2: N2a + Math.round(N2len * 0.38), mont3: N2a + Math.round(N2len * 0.72), horizon: s('P1') - 8,
  thumb: e('P1') + 2, cafe: s('N3') - 4, walkIn: s('N3') + 12, talk: s('P2') - 4, turn: e('P3') + 4, bump: e('P3') + 14,
  bg: e('P3') + 28, bowlDown: e('P3') + 44, drink: e('P3') + 54, girlCU: s('G2') - 4, friendCU: s('F1') - 4, split: s('N4') - 6,
  zoom: s('P4') - 10, shrug: s('F2') - 4, dogGo: e('F2') + 6, sniff: e('F2') + 26, bark: e('F2') + 36, fall: e('F2') + 42, end: s('N5') - 8, card: e('N5') + 6,
};
export const LIGHTS = {
  room: { sky: '#ffe9d6', ground: '#8a7060', hemi: 1.25, sun: '#fff0dc', sunI: 2.1, az: 35, el: 50, top: '#7fb4e8', hor: '#ffe6c8', card: '#ffffff', cloud: '#ffffff' },
  cafe: { sky: '#ffe6c0', ground: '#8a6a50', hemi: 1.2, sun: '#ffd9a8', sunI: 2.0, az: 40, el: 52, top: '#e8c8a0', hor: '#ffe0b8', card: '#fff4e6', cloud: '#ffffff' },
  drama: { sky: '#c8b8ff', ground: '#4a3a60', hemi: 1.0, sun: '#ffb0d0', sunI: 2.2, az: 20, el: 40, top: '#2a2050', hor: '#7a60a0', card: '#ffe0f0', cloud: '#ffffff' },
};
export const SHOTS = [
  { id: 'mirror', a: 0, b: K.mont1, light: 'room', focusPt: [1, 1, -1.5] },
  { id: 'glasses', a: K.mont1, b: K.mont2, light: 'room', focusPt: [1, 1, -1.5] },
  { id: 'slowwalk', a: K.mont2, b: K.mont3, light: 'room', focusPt: [0, 1, 0.8] },
  { id: 'wall', a: K.mont3, b: K.horizon, light: 'room', focusPt: [-2, 1, -2] },
  { id: 'horizon', a: K.horizon, b: K.cafe, light: 'room', focusPt: [-3.4, 1, 0.3] },
  { id: 'cafeWide', a: K.cafe, b: K.talk, light: 'cafe', focusPt: [X + 2, 1, 0] },
  { id: 'talk', a: K.talk, b: K.bg, light: 'cafe', focusPt: [X + 1.4, 1, 0] },
  { id: 'dogbowl', a: K.bg, b: K.girlCU, light: 'cafe', focusPt: [X - 1.8, 1, -1.4] },
  { id: 'girlCU', a: K.girlCU, b: K.friendCU, light: 'cafe', focusPt: [X + 1.5, 1, -0.3] },
  { id: 'friendCU', a: K.friendCU, b: K.split, light: 'cafe', focusPt: [X - 1.8, 1, -1.4] },
  { id: 'split', a: K.split, b: K.zoom, light: 'cafe', focusPt: [X, 1, -0.5] },
  { id: 'zoom', a: K.zoom, b: K.shrug, light: 'drama', focusPt: [X + 0.9, 1, 0.5] },
  { id: 'shrug', a: K.shrug, b: K.dogGo, light: 'cafe', focusPt: [X - 1.2, 1, -1] },
  { id: 'fall', a: K.dogGo, b: FRAMES, light: 'cafe', focusPt: [X + 0.9, 1, 0.5] },
];
export const shotAt = (f) => SHOTS.find((sh) => f >= sh.a && f < sh.b) ?? SHOTS[SHOTS.length - 1];
export const lightFor = (f) => LIGHTS[shotAt(f).light];
const FLASH = [K.cafe];
export function gradeAt(f) {
  let flash = 0;
  for (const c of FLASH) { const d = f - c; if (d >= 0 && d < 6) flash = Math.max(flash, 0.55 * (1 - d / 6)); }
  const sh = shotAt(f);
  return { sat: 1.14, gain: 1.02, lift: 0, vig: sh.id === 'zoom' ? 0.55 : 0.26, flash, tint: '#ffffff' };
}

// ---------- world ----------
const BOWL_TABLE = [X - 2.0, 0.81, -1.85], BOWL_FLOOR = [X - 1.25, 0.0, -1.1];
export function worldAt(f) {
  const w = {};
  const bt = ramp(f, K.bowlDown - 14, K.bowlDown);
  w.bowlPos = f < K.bowlDown - 14 ? BOWL_TABLE : lv(BOWL_TABLE, BOWL_FLOOR, smoother(bt)).map((v, i) => i === 1 ? v + Math.sin(Math.PI * bt) * 0.25 : v);
  const hit = ramp(f, K.bump, K.bump + 5), settle = f > K.bump + 5 ? Math.exp(-(f - K.bump - 5) / 6) * Math.sin((f - K.bump - 5) * 0.9) : 0;
  w.chairPos = [X + 0.55 - 0.12 * hit, 0, 0.15 + 0.05 * hit]; w.chairRy = 0.4 + 0.25 * hit; w.chairTilt = f >= K.bump ? -0.32 * (1 - ramp(f, K.bump + 5, K.bump + 18)) + 0.1 * settle : 0;
  return w;
}

// ---------- camera ----------
const KEYS = {
  mirror: [[0, [2.35, 1.75, 0.9], [1.05, 1.62, -2.2], 40, 0], [K.neck, [2.15, 1.7, 0.55], [1.05, 1.6, -2.2], 38, 0], [K.mont1, [2.05, 1.68, 0.4], [1.05, 1.58, -2.2], 37, 2]],
  glasses: [[K.mont1, [1.75, 1.7, 0.05], [1.2, 1.62, -1.6], 38, 0], [K.mont2, [1.65, 1.7, -0.15], [1.2, 1.63, -1.6], 35, -2]],
  slowwalk: [[K.mont2, [0.6, 1.4, 3.4], [1.0, 1.25, 0.8], 40, 0], [K.mont3, [-0.6, 1.4, 3.3], [-0.5, 1.25, 0.8], 40, 0]],
  wall: [[K.mont3, [0.3, 1.55, 0.6], [-0.45, 1.3, -2.55], 40, 0], [K.horizon, [0.15, 1.55, 0.35], [-0.45, 1.32, -2.55], 37, 2]],
  horizon: [[K.horizon, [-1.6, 1.62, 2.6], [-3.4, 1.4, 0.3], 40, 0], [K.thumb, [-1.85, 1.62, 2.3], [-3.4, 1.45, 0.3], 38, 0], [K.cafe, [-1.95, 1.62, 2.2], [-3.4, 1.47, 0.3], 36, 3]],
  cafeWide: [[K.cafe, [X + 3.8, 2.4, 6.2], [X + 1.4, 1.2, -0.4], 46, 0], [K.walkIn, [X + 3.3, 2.0, 5.0], [X + 1.4, 1.25, -0.2], 42, 0], [K.talk, [X + 2.6, 1.7, 3.6], [X + 1.35, 1.35, 0], 40, 0]],
  talk: [[K.talk, [X + 1.45, 1.65, 3.9], [X + 1.5, 1.35, 0], 46, 0], [K.turn, [X + 1.4, 1.62, 3.5], [X + 1.45, 1.35, 0], 44, 0], [K.bump, [X + 1.9, 1.55, 2.5], [X + 0.9, 1.25, 0.3], 40, 0], [K.bg, [X + 1.85, 1.55, 2.45], [X + 0.9, 1.25, 0.3], 40, -2]],
  dogbowl: [[K.bg, [X - 0.4, 1.3, 1.9], [X - 1.7, 0.85, -1.4], 44, 0], [K.girlCU, [X - 0.55, 1.2, 1.6], [X - 1.6, 0.7, -1.3], 42, 0]],
  girlCU: [[K.girlCU, [X + 1.4, 1.62, 1.6], [X + 2.05, 1.55, -0.3], 36, 0], [K.friendCU, [X + 1.45, 1.62, 1.35], [X + 2.05, 1.57, -0.3], 34, 0]],
  friendCU: [[K.friendCU, [X - 1.0, 1.45, 0.9], [X - 1.55, 1.2, -1.35], 38, 0], [K.split, [X - 1.05, 1.42, 0.75], [X - 1.55, 1.2, -1.35], 36, 0]],
  split: [[K.split, [X + 2.6, 1.7, 3.4], [X + 0.6, 1.3, -0.2], 46, 0], [K.split + 60, [X + 1.6, 1.6, 3.4], [X - 0.6, 1.2, -1.0], 46, 0], [K.zoom, [X + 1.3, 1.55, 3.2], [X - 0.9, 1.2, -1.1], 44, 0]],
  zoom: [[K.zoom, [X + 0.9, 1.62, 3.0], [X + 0.95, 1.45, 0.5], 42, 0], [K.zoom + 8, [X + 0.92, 1.62, 2.05], [X + 0.95, 1.5, 0.5], 36, -4], [K.shrug, [X + 0.92, 1.62, 1.95], [X + 0.95, 1.5, 0.5], 35, -5]],
  shrug: [[K.shrug, [X - 0.4, 1.5, 1.2], [X - 1.2, 1.35, -0.9], 38, 0], [K.dogGo, [X - 0.45, 1.5, 1.0], [X - 1.2, 1.35, -0.9], 36, 0]],
  fall: [[K.dogGo, [X + 0.85, 1.45, 4.3], [X + 1.15, 0.95, 0.8], 44, 0], [K.fall, [X + 1.05, 1.35, 4.0], [X + 1.35, 0.8, 0.9], 42, 0], [K.end, [X + 1.1, 1.3, 3.8], [X + 1.38, 0.75, 0.9], 40, 0], [FRAMES, [X + 1.15, 1.25, 3.5], [X + 1.4, 0.72, 0.9], 38, 2]],
};
const KICKS = [K.neck, K.bump, K.fall];
const kickAt = (f) => { let k = 0; for (const c of KICKS) { const d = f - c; if (d >= 0 && d < 7) k += Math.sin(d * 2.4) * (1 - d / 7); } return k; };
export function camAt(f) {
  const sh = shotAt(f), KK = KEYS[sh.id];
  let i = 0; while (i < KK.length - 2 && f >= KK[i + 1][0]) i++;
  const A = KK[i], B = KK[i + 1] ?? KK[i];
  let t = B[0] > A[0] ? smoother((f - A[0]) / (B[0] - A[0])) : 0;
  if (sh.id === 'zoom' && i === 0) t = easeOut((f - A[0]) / (B[0] - A[0]));
  const pos = lv(A[1], B[1], t), look = lv(A[2], B[2], t), k = kickAt(f);
  pos[1] += 0.025 * k; look[1] += 0.03 * k;
  return { pos, look, fov: lerp(A[3], B[3], t), roll: lerp(A[4], B[4], t) + 1.6 * k };
}
export function dofAt(f) {
  const sh = shotAt(f), c = camAt(f);
  const fp = { mirror: [1.2, -1.6], glasses: [1.2, -1.6], slowwalk: [0.2, 0.8], wall: [-0.45, -2.5], horizon: [-3.35, 0.3], cafeWide: [X + 1.4, 0], talk: [X + 1.2, 0.2], dogbowl: [X - 1.6, -1.2], girlCU: [X + 2.05, -0.3], friendCU: [X - 1.5, -1.35], split: [X + 0.9, 0.5], zoom: [X + 0.95, 0.5], shrug: [X - 1.2, -0.9], fall: [X + 1.0, 0.7] }[sh.id];
  const focus = Math.hypot(c.pos[0] - fp[0], c.pos[2] - fp[1]);
  const CI = { mirror: 8, glasses: 12, slowwalk: 6, wall: 9, horizon: 10, cafeWide: 4, talk: 7, dogbowl: 9, girlCU: 12, friendCU: 11, split: 5, zoom: 14, shrug: 10, fall: 7 };
  return { focus, cInf: CI[sh.id] };
}

// ---------- actors ----------
const blinkAt = (f, seed) => { const per = 95 + Math.floor(R(seed) * 60), ph = Math.floor(R(seed + 1) * per), d = (f + ph) % per; return d < 2 ? 1 : d < 4 ? 0.5 : 0; };
const idle = (f, seed) => ({ tilt: 1.2 * Math.sin(f * 0.045 + seed), headTilt: 2.2 * Math.sin(f * 0.06 + seed * 2.1) });
const A = (id, who, x, z, o = {}) => { const f = o.f ?? 0, seed = o.seed ?? (id.length * 7 + 3); return { id, who, x, z, y: 0, blink: blinkAt(f, seed), ...idle(f, seed), seed: Math.round(seed) % 97, ...o }; };
const C = (id, cr, x, y, z, sc, t, arg, extra = {}) => ({ id, cr, x, y: y - 0.57 * sc, z, scale: sc, t, arg, blobS: 0.8, ...extra });
const talking = (f, id) => f >= s(id) && f < e(id);
const mouthFor = (f, id, base, talk = 'grin') => talking(f, id) ? (Math.floor(f / 4) % 2 ? talk : base) : base;

export function actorsAt(f) {
  const sh = shotAt(f), L = [];
  const room = ['mirror', 'glasses', 'slowwalk', 'wall', 'horizon'].includes(sh.id);
  if (room) {
    let p = [1.2, -1.6], o = { expr: 'stern', shades: true, pose: 'cross' };
    if (sh.id === 'mirror') {
      o = { expr: f < K.neck ? (f % 60 < 30 ? 'stern' : 'whistle') : 'pained', shades: true, pose: f < K.neck - 20 ? 'glasses' : 'cross', headTilt: f >= K.neck ? -16 + 3 * Math.sin(f * 0.5) * Math.exp(-(f - K.neck) / 10) : -4 + 6 * Math.sin(f * 0.07) };
      if (f >= K.neck) o.sq = 0.04 * Math.exp(-(f - K.neck) / 6);
    } else if (sh.id === 'glasses') {
      const k = ramp(f, K.mont1 + 4, K.mont2 - 10);
      o = { expr: 'stern', shades: k > 0.55, shadesY: (1 - easeOut(k)) * -14, pose: 'glasses' };
    } else if (sh.id === 'slowwalk') {
      const t = ramp(f, K.mont2, K.mont3); p = [lerp(1.8, -1.3, t), 0.8];
      o = { expr: 'stern', shades: true, mode: 'stroll', phase: (f - K.mont2) / 30, pose: 'cross' };
    } else if (sh.id === 'wall') { p = [-0.45, -2.55]; o = { expr: 'whistle', shades: true, pose: 'cross', tilt: -7 };
    } else { p = [-3.35, 0.3]; const thumb = f >= K.thumb; o = { expr: thumb ? 'grin' : mouthFor(f, 'P1', 'stern', 'whistle'), shades: true, pose: thumb ? 'thumb' : 'hips', look: thumb ? 0 : -1, headTilt: thumb ? 3 : 5 }; }
    L.push(A('hero', 'hero', p[0], p[1], { f, ...o }));
    if (sh.id === 'mirror' || sh.id === 'glasses') L.push(A('mirrorHero', 'hero', 1.2, -4.4, { f, ...o, flip: true }));
  } else {
    const tWalk = ramp(f, K.walkIn, K.talk + 10);
    let hp = [lerp(X + 6.2, X + 0.95, easeOut(tWalk)), lerp(2.6, 0.45, easeOut(tWalk))];
    let ho = { expr: 'stern', shades: true, pose: 'cross', mode: f >= K.walkIn && f < K.talk + 10 ? 'stroll' : 'stand', phase: (f - K.walkIn) / 34 };
    if (f >= K.talk + 10) ho = { expr: mouthFor(f, 'P2', 'whistle', 'grin'), shades: true, pose: talking(f, 'P3') ? 'glasses' : 'hips', look: 1 };
    if (f >= K.turn) ho = { expr: 'stern', shades: true, pose: 'cross', flip: true };
    if (f >= K.bump) ho = { expr: f < K.bump + 16 ? 'pained' : 'grin', shades: true, pose: f < K.bump + 16 ? 'flail' : 'thumb', sq: f < K.bump + 8 ? 0.12 * Math.sin(Math.PI * ramp(f, K.bump, K.bump + 8)) : 0, tilt: f < K.bump + 16 ? -10 : 0 };
    if (f >= K.split) ho = { expr: 'stern', shades: true, pose: 'cross', tilt: -5 + 2 * Math.sin(f * 0.1) };
    if (f >= K.zoom) ho = { expr: f < s('P4') ? 'shock' : mouthFor(f, 'P4', 'nervous', 'shock'), shades: true, pose: f < s('P4') ? 'cross' : 'shrug' };
    if (f >= K.dogGo) ho = { expr: 'nervous', shades: true, pose: 'cross' };
    if (f >= K.bark) ho = { expr: 'shock', shades: true, pose: 'flail', mode: 'fall', sq: 0.1 * Math.sin(Math.PI * ramp(f, K.bark, K.fall)) };
    if (f >= K.fall) { ho = { expr: 'dazed', shades: true, mode: 'sit', sq: f < K.fall + 6 ? 0.18 * (1 - ramp(f, K.fall, K.fall + 6)) : 0 }; hp = [X + 1.1, 0.75]; }
    L.push(A('hero', 'hero', hp[0], hp[1], { f, ...ho }));
    const gWalk = ramp(f, s('N4') + 20, s('N4') + 80);
    const gp = [lerp(X + 2.05, X - 0.75, smoother(gWalk)), lerp(-0.3, -0.95, smoother(gWalk))];
    let gexpr = mouthFor(f, 'G1', f >= s('G1') ? 'dazed' : 'smile', 'dazed');
    if (f >= K.bump) gexpr = 'nervous';
    if (f >= K.drink) gexpr = mouthFor(f, 'G2', 'relief_open', 'smile');
    if (f >= s('N4')) gexpr = 'smile';
    L.push(A('girl', 'girl', gp[0], gp[1], { f, expr: gexpr, look: f >= K.drink ? -1 : 1, mode: gWalk > 0 && gWalk < 1 ? 'stroll' : 'stand', phase: f / 16, flip: gWalk > 0 && gWalk < 1 }));
    const fUp = f >= K.bg + 6;
    const fp = fUp ? [X - 1.6, -1.45] : [X - 2.2, -2.72];
    let fo = fUp ? { expr: mouthFor(f, 'F1', 'smile_closed', 'smile'), pose: f < K.bowlDown + 8 && f > K.bowlDown - 16 ? 'reach' : undefined } : { expr: 'smile_closed', mode: 'sit', y: 0.05 };
    if (f >= K.shrug) fo = { expr: mouthFor(f, 'F2', 'dazed', 'dazed'), pose: 'shrug' };
    L.push(A('friend', 'friend', fp[0], fp[1], { f, ...fo }));
    let dp = [X - 6.5, -0.4], darg = 'idle', dt = (f / 30) % 1, dflip = false;
    if (f >= K.bg - 30) { const t = ramp(f, K.bg - 30, K.bg + 10); dp = [lerp(X - 6.5, X - 1.95, t), lerp(-0.4, -1.2, t)]; darg = t < 1 ? 'walk' : 'idle'; }
    if (f >= K.bg + 10 && f < K.bowlDown) darg = Math.floor(f / 8) % 2 ? 'idle' : 'bark';
    if (f >= K.drink) { dp = [X - 1.72, -1.1]; darg = f < s('N4') + 30 ? 'drink' : 'wag'; }
    if (f >= K.dogGo) { const t = ramp(f, K.dogGo, K.sniff); dp = [lerp(X - 1.72, X + 1.75, t), lerp(-1.1, 1.25, t)]; darg = t < 1 ? 'walk' : 'sniff'; dflip = true; }
    if (f >= K.bark) darg = f < K.fall + 20 ? 'bark' : 'wag';
    if (f >= K.fall + 20) dp = [X + 1.85, 1.3];
    L.push({ id: 'dog', cr: 'dog', x: dp[0], y: -0.17 * 0.8, z: dp[1], scale: 0.8, t: dt, arg: darg, blobS: 0.9, flip: dflip && f >= K.sniff });
    L.push(A('cust1', 'crowd', X + 4.4, -3.45, { f, v: 3, mode: 'sit', expr: 'smile_closed', beardLen: 0 }), A('cust2', 'crowd', X + 5.2, -2.55, { f, v: 5, mode: 'sit', expr: 'laugh', beardLen: 0 }), A('barista', 'barista', X - 3.2, -5.0, { f, expr: 'whistle' }));
  }
  return L;
}
export function fxAt(f) {
  const L = [];
  const cr = (id, kind, x, y, z, a, b, sc, arg = '') => { if (f >= a && f < b) L.push({ id, cr: kind, x, y, z, t: (f - a) / (b - a), scale: sc, arg, noBlob: true }); };
  const fx = (id, kind, x, y, z, a, b, sc = 1, arg) => { if (f >= a && f < b) L.push({ id, fx: kind, x, y, z, t: (f - a) / (b - a), scale: sc, arg }); };
  cr('spM', 'sparkles', 1.2, 0.6, -1.5, 10, K.neck - 4, 1.0);
  cr('spG', 'sparkles', 1.2, 0.65, -1.5, K.mont2 - 14, K.mont2, 0.9);
  cr('spH', 'sparkles', -3.35, 0.6, 0.35, K.horizon, K.thumb + 30, 1.0);
  fx('tingT', 'sparkle', -3.0, 1.2, 0.4, K.thumb, K.thumb + 18, 0.5);
  cr('spW', 'sparkles', X + 1.3, 0.6, 0.8, K.walkIn, K.talk + 10, 1.0);
  fx('puffB', 'puff', X + 0.55, 0.3, 0.2, K.bump, K.bump + 14, 0.6);
  cr('au', 'au', X + 1.75, 0.35, 1.35, K.bark, K.bark + 24, 0.6);
  cr('stars', 'stars', X + 1.1, 0.6, 0.8, K.fall + 4, FRAMES, 0.6);
  fx('puffF', 'puff', X + 1.1, 0.1, 0.8, K.fall, K.fall + 14, 0.7);
  return L;
}
