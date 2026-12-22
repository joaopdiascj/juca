// Story timing for "O Imposto Sobre a Barba" — every function is pure in the frame number f (30 fps).
export const FRAMES = 1082;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const lv = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const sr = (f, a, b) => smoother(ramp(f, a, b));
const R = (s) => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };

// ---------- lights ----------
export const LIGHTS = {
  day: { sky: '#cfe6ff', ground: '#8a8f70', hemi: 1.25, sun: '#fff1d8', sunI: 2.4, az: 35, el: 48, top: '#3f86d8', hor: '#c6e6f6', card: '#ffffff', cloud: '#ffffff' },
  late: { sky: '#e6dcff', ground: '#8a8070', hemi: 1.15, sun: '#ffd9a8', sunI: 2.3, az: 60, el: 32, top: '#4a7ccc', hor: '#f2dcc0', card: '#fff1e2', cloud: '#fff0e0' },
  golden: { sky: '#ffd8b0', ground: '#7a5f58', hemi: 1.0, sun: '#ffa45a', sunI: 2.6, az: 75, el: 18, top: '#5a6fb8', hor: '#ffc68a', card: '#ffe0bf', cloud: '#ffd2a8' },
  dusk: { sky: '#7d8fe0', ground: '#3a3150', hemi: 1.05, sun: '#ffb27a', sunI: 1.2, az: 250, el: 10, top: '#1c2656', hor: '#7a6fb0', card: '#c4c8f2', cloud: '#8f8fc8' },
};
const mixHex = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const c = [16, 8, 0].map((s) => Math.round(lerp((A >> s) & 255, (B >> s) & 255, t))); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
const mixL = (A, B, t) => { const o = {}; for (const k in A) o[k] = typeof A[k] === 'string' ? mixHex(A[k], B[k], t) : lerp(A[k], B[k], t); return o; };

// ---------- shots ----------
// a/b frames; hard cuts happen at shot starts (flash on place/time jumps)
export const SHOTS = [
  { id: 'hook', a: 0, b: 124, light: 'day', focusPt: [3, 1, -3] },
  { id: 'harbor', a: 124, b: 312, light: 'day', focusPt: [-28, 1, 0] },
  { id: 'crowd', a: 312, b: 362, light: 'day', focusPt: [0, 1, -2] },
  { id: 'czarCU', a: 362, b: 404, light: 'day', to: 'late', focusPt: [-26, 1, 0] },
  { id: 'decree', a: 404, b: 486, light: 'golden', focusPt: [-12, 1, -4] },
  { id: 'table', a: 486, b: 552, light: 'golden', focusPt: [6, 1, 4] },
  { id: 'street', a: 552, b: 811, light: 'late', focusPt: [16, 1, 21] },
  { id: 'pay', a: 811, b: 926, light: 'golden', focusPt: [6, 1, 4] },
  { id: 'coin', a: 926, b: 1000, light: 'dusk', focusPt: [0, 1, 10] },
  { id: 'pocket', a: 1000, b: FRAMES, light: 'dusk', focusPt: [3, 1, -3] },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const lightFor = (f) => {
  const s = shotAt(f);
  if (s.to) return mixL(LIGHTS[s.light], LIGHTS[s.to], sr(f, s.a + 8, s.b));
  return LIGHTS[s.light];
};
const FLASH = [124, 312, 362, 404, 486, 552, 811, 926, 1000];
export function gradeAt(f) {
  let flash = 0;
  for (const c of FLASH) { const d = f - c; if (d >= 0 && d < 6) flash = Math.max(flash, (c === 124 ? 0.95 : 0.55) * (1 - d / 6)); }
  const s = shotAt(f);
  const dusk = s.light === 'dusk';
  return { sat: dusk ? 1.08 : 1.16, gain: dusk ? 1.04 : 1.0, lift: dusk ? 0.01 : 0.0, vig: dusk ? 0.42 : 0.28, flash, tint: '#ffffff' };
}

// ---------- world points ----------
const DESK = { x: -12, z: -4, ry: 0.5 };
const deskPt = (lx, ly, lz) => { const c = Math.cos(DESK.ry), s = Math.sin(DESK.ry); return [DESK.x + lx * c + lz * s, ly, DESK.z - lx * s + lz * c]; };
const SHIP_X = -33, PIER_Y = 0.3, DECK_Y = 1.92;
const PLANK = { x0: -31.6, y0: DECK_Y, x1: -28.4, y1: PIER_Y };
// czar path in shot 2: on deck -> down plank -> onto pier
function czarPos(f) {
  const t0 = 196, t1 = 220, t2 = 262; // walk to plank top, down plank, onto pier
  if (f < t0) return [-33, DECK_Y, lerp(-24, 0, easeOut(ramp(f, 124, 196))), 0];
  if (f < t1) { const t = (f - t0) / (t1 - t0); return [lerp(-33, PLANK.x0, t), DECK_Y, 0, (f - t0) / 14]; }
  if (f < t2) { const t = (f - t1) / (t2 - t1); return [lerp(PLANK.x0, PLANK.x1, t), lerp(PLANK.y0, PLANK.y1, t), 0, (f - t0) / 14]; }
  const t = easeOut((f - t2) / 18); return [lerp(PLANK.x1, -26.4, t), PIER_Y, 0, f < t2 + 18 ? (f - t0) / 14 : 0];
}
export function worldAt(f) {
  const s = shotAt(f);
  const shipZ = lerp(-24, 0, easeOut(ramp(f, 124, 196)));
  const w = { shipZ, shipBob: 0.08 * Math.sin(f * 0.07), shipRoll: 0.012 * Math.sin(f * 0.05 + 1), plankOn: f >= 190, stampY: 0.55, stamped: false, coinOn: false };
  // stamp: lifts 404-418, slams at 424, rests, lifts away after 440
  if (f < 418) w.stampY = lerp(0.18, 0.55, easeOut(ramp(f, 404, 418)));
  else if (f < 424) w.stampY = lerp(0.55, 0.0, Math.pow(ramp(f, 418, 424), 2));
  else if (f < 436) w.stampY = 0.0;
  else w.stampY = lerp(0, 0.6, easeOut(ramp(f, 436, 452)));
  w.stamped = f >= 424;
  if (s.id === 'coin') {
    w.coinOn = true;
    // spin slowly showing the back, flip to the front landing on "barba" (f 973)
    const spin = f < 962 ? Math.PI + 0.35 * Math.sin((f - 926) * 0.08) + (f - 926) * 0.004 : lerp(Math.PI + 0.35 * Math.sin(36 * 0.08) + 0.144, 4 * Math.PI, easeOut(ramp(f, 962, 975)));
    const bob = 0.03 * Math.sin(f * 0.1);
    w.coinPos = [0, 1.7 + bob + 0.12 * (1 - easeOut(ramp(f, 962, 975))) * Math.sin(Math.PI * ramp(f, 962, 975)), 10];
    w.coinRot = [0.08 * Math.sin(f * 0.05), spin, 0.05 * Math.sin(f * 0.07)];
    w.coinS = 0.3;
  }
  return w;
}

// ---------- camera ----------
// keys: [f, pos, look, fov, roll]; smootherstep between keys; kicks add a flip-shake
const KEYS = {
  hook: [[0, [3, 1.62, 0.7], [3, 1.66, -3], 36, 0], [124, [3, 1.6, 0.05], [3, 1.62, -3], 34, 0.6]],
  harbor: [[124, [-15, 6.5, 16], [-31, 3.2, -4], 46, 0], [196, [-17, 4.8, 12], [-31, 2.6, -1], 44, 0], [262, [-21.5, 2.4, 6.5], [-28.5, 1.6, 0], 40, 0], [300, [-24.2, 2.35, 2.3], [-26.4, 2.15, 0], 34, -1.5], [312, [-24.35, 2.35, 2.1], [-26.4, 2.18, 0], 33, -2]],
  crowd: [[312, [-4.6, 2.0, 5.2], [-5.5, 1.8, -2], 46, 3], [320, [-4.6, 2.0, 5.2], [0.2, 1.45, -1.8], 46, 0], [362, [-4.0, 1.9, 4.4], [0.3, 1.45, -1.8], 44, 0]],
  czarCU: [[362, [-24.7, 2.2, 2.2], [-26.4, 2.05, 0], 34, 0], [395, [-25.1, 2.2, 1.65], [-26.4, 2.1, 0], 33, -4], [404, [-25.15, 2.2, 1.6], [-26.4, 2.1, 0], 33, -4.3]],
  decree: [[404, deskPt(0.2, 2.1, 1.6), deskPt(0, 1.2, -0.2), 40, 0], [426, deskPt(0.1, 1.95, 1.3), deskPt(0, 1.1, -0.05), 38, 0], [452, deskPt(0, 1.95, 0.85), deskPt(0, 1.06, 0.0), 40, 0], [486, deskPt(0.05, 1.88, 0.75), deskPt(0.05, 1.06, 0.02), 39, 1]],
  table: [[486, [4.9, 1.8, 10.4], [5.0, 1.3, 4], 40, 0], [519, [5.0, 1.78, 10.0], [5.1, 1.3, 4], 40, 0], [528, [7.3, 1.78, 10.0], [7.3, 1.3, 4], 40, 0], [552, [7.35, 1.76, 9.7], [7.35, 1.3, 4], 39, 0]],
  street: [[552, [3, 1.9, 14.2], [3.5, 1.45, 21], 40, 0], [640, [13.5, 1.85, 14.6], [14.0, 1.45, 21], 40, 0], [676, [16.0, 1.8, 15.6], [16.4, 1.5, 21], 36, 0],
    [700, [16.6, 1.8, 15.6], [16.9, 1.5, 21], 37, 0], [736, [17.0, 1.8, 15.7], [17.0, 1.5, 21], 36, 0], [748, [22.6, 1.95, 16.2], [23.0, 1.6, 21.5], 37, 0],
    [760, [23.2, 1.95, 16.3], [23.4, 1.6, 21.5], 37, 0], [772, [27.1, 1.8, 15.8], [27.2, 1.5, 21], 37, 0], [811, [27.4, 1.75, 16.4], [27.3, 1.5, 21], 35, -2]],
  pay: [[811, [6.2, 1.8, 9.6], [5.95, 1.4, 4.3], 40, 0], [870, [6.1, 1.78, 9.0], [5.9, 1.42, 4.5], 38, 0], [900, [5.6, 1.72, 7.9], [5.55, 1.62, 5.2], 36, 0], [926, [5.58, 1.72, 7.7], [5.55, 1.64, 5.2], 35, 1]],
  coin: [[926, [0.25, 1.75, 12.6], [0, 1.7, 10], 34, 0], [962, [0.15, 1.72, 12.35], [0, 1.7, 10], 33, 0], [978, [0.0, 1.71, 12.0], [0, 1.7, 10], 32, 4], [1000, [-0.05, 1.71, 11.9], [0, 1.7, 10], 31, 4.5]],
  pocket: [[1000, [3.1, 1.7, 0.75], [3, 1.62, -3], 36, 0], [1040, [3.05, 1.66, 0.45], [3, 1.6, -3], 35, 0], [1058, [3.04, 1.45, 0.2], [3.08, 1.15, -3], 35, 0], [1078, [3.15, 0.98, -1.75], [3.15, 0.88, -3], 34, 2], [FRAMES, [3.15, 0.97, -1.8], [3.15, 0.88, -3], 34, 2]],
};
const KICKS = [424, 505, 788, 973, 1068];
const kickAt = (f) => { let k = 0; for (const c of KICKS) { const d = f - c; if (d >= 0 && d < 7) k += Math.sin(d * 2.4) * (1 - d / 7); } return k; };
export function camAt(f) {
  const s = shotAt(f), K = KEYS[s.id];
  let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++;
  const A = K[i], B = K[i + 1] ?? K[i];
  const t = B[0] > A[0] ? smoother((f - A[0]) / (B[0] - A[0])) : 0;
  // crowd shot: whip pan in with ease-out on the first segment
  const tt = s.id === 'crowd' && i === 0 ? easeOut((f - A[0]) / (B[0] - A[0])) : t;
  const pos = lv(A[1], B[1], tt), look = lv(A[2], B[2], tt);
  const k = kickAt(f);
  pos[1] += 0.025 * k; look[1] += 0.03 * k;
  return { pos, look, fov: lerp(A[3], B[3], tt), roll: lerp(A[4], B[4], tt) + 1.6 * k };
}
export function dofAt(f) {
  const s = shotAt(f), c = camAt(f);
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const CI = { hook: 11, harbor: 0, crowd: 0, czarCU: 13, decree: 9, table: 6, street: 4, pay: 9, coin: 14, pocket: 12 };
  let focus = d;
  if (s.id === 'harbor') focus = 8;
  if (s.id === 'street') focus = 6.0;
  if (s.id === 'coin') focus = Math.hypot(c.pos[0], c.pos[2] - 10);
  if (s.id === 'czarCU' || s.id === 'hook' || s.id === 'pocket') focus = Math.max(1, d * 0.4);
  if (s.id === 'hook' || s.id === 'pocket') focus = Math.abs(c.pos[2] - (-3));
  if (s.id === 'czarCU') focus = Math.hypot(c.pos[0] + 26.4, c.pos[2]);
  if (s.id === 'harbor' && f > 270) return { focus: Math.hypot(c.pos[0] + 26.4, c.pos[2]), cInf: 10 * ramp(f, 270, 300) };
  return { focus, cInf: CI[s.id] };
}

// ---------- actors ----------
const blinkAt = (f, seed) => { const per = 95 + Math.floor(R(seed) * 60), ph = Math.floor(R(seed + 1) * per), d = (f + ph) % per; return d < 2 ? 1 : d < 4 ? 0.5 : 0; };
const idle = (f, seed) => ({ tilt: 1.2 * Math.sin(f * 0.045 + seed), headTilt: 2.2 * Math.sin(f * 0.06 + seed * 2.1) });
const A = (id, who, x, z, o = {}) => { const f = o.f ?? 0, seed = o.seed ?? (id.length * 7 + x); const idl = o.still ? { tilt: 0, headTilt: 0 } : idle(f, seed); return { id, who, x, z, y: 0, blink: blinkAt(f, seed), ...idl, seed: Math.round(seed) % 97, ...o }; };
// crowd on the square: 8 bearded men
const CROWD = [[-4.5, -3.5], [-2.6, -1.8], [-0.6, -4.2], [1.2, -2.2], [3.0, -4.6], [4.6, -2.6], [-1.4, 0.4], [2.4, 0.2], [-3.4, 1.4], [0.6, 1.8], [3.8, 1.0], [-5.6, -0.6], [5.6, -0.4], [-0.2, -6.2]];
export function actorsAt(f) {
  const s = shotAt(f), L = [];
  if (s.id === 'hook' || s.id === 'pocket') {
    const pocket = s.id === 'pocket';
    let expr = 'smile', hold = { kind: 'point', k: 0.05 + 0.05 * Math.sin(f * 0.2) }, look = 0, headTilt;
    if (!pocket) {
      if (f > 96) { expr = 'nervous'; look = 0; headTilt = -4 * easeOut(ramp(f, 96, 104)); }
    } else {
      expr = 'grin';
      const k = f < 1040 ? 0.85 : f < 1058 ? lerp(0.85, 0.75, ramp(f, 1040, 1050)) : lerp(0.75, 0.0, easeOut(ramp(f, 1058, 1068)));
      hold = f < 1068 ? { kind: 'coin', k, arg: 1.2 } : { kind: 'point', k: 0.0 };
      if (f >= 1040 && f < 1058) look = 1;
      if (f >= 1068) expr = 'smile_closed';
    }
    L.push(A('merchant', 'merchant', 3, -3, { f, expr, hold, look, facing: 0, pocket: pocket ? (f >= 1066 ? 2 : 1) : 0, ...(headTilt !== undefined ? { headTilt } : {}) }));
    // background townsfolk for life
    L.push(A('bg1', 'crowd', 0.2, -9, { f, v: 3, expr: 'neutral', mode: 'stroll', phase: f / 16 }), A('bg2', 'crowd', 6.5, -8.5, { f, v: 5, expr: 'laugh' }));
    L[1].x = -2 + ((f * 0.03) % 8);
  }
  if (s.id === 'harbor' || s.id === 'czarCU') {
    let p = czarPos(f), expr = 'neutral', look = 0, mode = 'stand', phase = 0;
    if (s.id === 'czarCU') { p = [-26.4, PIER_Y, 0, 0]; expr = f < 372 ? 'neutral' : 'stern'; }
    else { if (p[3]) { mode = 'stroll'; phase = p[3]; } if (f > 268) { expr = 'stern'; look = 1; } if (f > 282) expr = 'stern'; }
    L.push(A('czar', 'czar', p[0], p[2], { f, y: p[1], expr, look, mode, phase, scale: 1.1, hold: s.id === 'harbor' && f < 270 ? undefined : undefined }));
    L.push(A('sailor', 'crowd', -32.5, 3.5 + lerp(-24, 0, easeOut(ramp(f, 124, 196))), { f, v: 7, y: DECK_Y, expr: 'grin', wave: 0.5 + 0.5 * Math.sin(f * 0.3) }));
    L.push(A('dock1', 'crowd', -22.5, 1.6, { f, v: 0, y: PIER_Y, expr: 'shock' }), A('dock2', 'crowd', -21.6, -1.2, { f, v: 6, y: PIER_Y, expr: 'nervous' }));
  }
  if (s.id === 'crowd') {
    CROWD.forEach(([x, z], i) => {
      const turn = ramp(f, 320 + i * 2, 326 + i * 2);
      L.push(A('c' + i, 'crowd', x, z, { f, v: i % 8, seed: i * 13 + 5, expr: turn > 0.5 ? (i % 3 === 0 ? 'shock' : i % 3 === 1 ? 'grin' : 'neutral') : 'neutral', beardLen: 0.8 + (i % 4) * 0.25, look: turn > 0.5 ? -0.6 : 0 }));
    });
  }
  if (s.id === 'decree') {
    const [x, , z] = deskPt(0, 0, -1.25);
    L.push(A('czar', 'czar', x, z, { f, expr: f < 424 ? 'stern' : f < 440 ? 'grin' : 'smile', scale: 1.1, hold: { kind: 'point', k: f < 418 ? 0.35 : f < 424 ? 0.1 : 0.2 } }));
  }
  if (s.id === 'table' || s.id === 'pay') {
    const pay = s.id === 'pay';
    let fk = 0.1, fexpr = 'stern';
    if (pay) { fk = f < 850 ? 0.1 : lerp(0.1, 0.55, easeOut(ramp(f, 850, 862))); fexpr = f > 856 ? 'smile' : 'neutral'; }
    L.push(A('fiscal', 'fiscal', 6.3, 3.0, { f, expr: fexpr, hold: pay && f > 850 && f < 884 ? { kind: 'coin', k: fk, arg: 0.8 } : undefined }));
    if (!pay) {
      const nobleDrop = f >= 505;
      L.push(A('noble', 'noble', 4.4, 5.1, { f, expr: nobleDrop ? 'smile_closed' : 'grin', hold: nobleDrop ? undefined : { kind: 'bag', arg: 1.4, k: lerp(0.1, 0.45, easeOut(ramp(f, 488, 500))) } }));
      L.push(A('peasant', 'peasant', 7.8, 5.1, { f, expr: f < 532 ? 'nervous' : 'smile', hold: f < 535 ? { kind: 'coin', arg: 0.6, k: lerp(0.0, 0.4, easeOut(ramp(f, 524, 534))) } : undefined }));
    } else {
      const k = f < 822 ? 0.1 : f < 840 ? lerp(0.1, 0.5, easeOut(ramp(f, 822, 834))) : f < 880 ? lerp(0.5, 0.1, ramp(f, 840, 850)) : lerp(0.1, 1.0, easeOut(ramp(f, 880, 892)));
      const hold = f < 846 ? { kind: 'bag', arg: 0.35, k } : f >= 878 ? { kind: 'coin', arg: 1.4, k } : { kind: 'point', k };
      L.push(A('merchant', 'merchant', 5.5, 5.2, { f, expr: f < 860 ? 'neutral' : f < 878 ? 'smile' : 'grin', hold, look: f >= 892 ? 1 : 0 }));
    }
  }
  if (s.id === 'street') {
    // fiscals walk +x; F1 stops at man1 (x 17), F2 walks on to man3 (x 27.6)
    const f1x = f < 640 ? lerp(3.2, 16.2, (f - 552) / 88) : 16.2;
    const f2x = f < 640 ? lerp(4.4, 17.4, (f - 552) / 88) : f < 700 ? lerp(17.4, 26.6, (f - 640) / 60) : 26.6;
    const w1 = f < 640, w2 = f < 700;
    const lean = f >= 646 && f < 676 ? Math.sin(Math.PI * ramp(f, 646, 676)) * 9 : 0;
    const give = f >= 715 && f < 740 ? easeOut(ramp(f, 715, 727)) : 0;
    L.push(A('f1', 'fiscal', f1x, 20.6, { f, expr: give > 0.5 ? 'smile' : 'stern', mode: w1 ? 'stroll' : 'stand', phase: f1x / 1.1, tilt: lean,
      hold: f >= 712 && f < 740 ? { kind: 'paper', k: 0.2 + 0.4 * give } : { kind: 'scissors', arg: 0.5 + 0.5 * Math.sin(f * 0.6), k: 0.35 } }));
    const snipOpen = f < 782 ? 0.5 + 0.5 * Math.sin(f * 0.6) : f < 788 ? 1 : 0.0;
    L.push(A('f2', 'fiscal', f2x, 20.2, { f, expr: f >= 788 && f < 805 ? 'grin' : 'stern', mode: w2 ? 'stroll' : 'stand', phase: f2x / 1.1 + 0.3,
      hold: { kind: 'scissors', arg: snipOpen, k: f >= 772 ? 0.25 : 0.35 } }));
    // man1: gets the fine; man0 an inspected chin early
    L.push(A('m1', 'crowd', 17.6, 21.4, { f, v: 1, expr: f < 646 ? 'neutral' : f < 727 ? 'nervous' : 'shock', beardLen: 1.2, look: f >= 646 && f < 680 ? -1 : 0 }));
    L.push(A('m0', 'crowd', 11.0, 22.4, { f, v: 4, expr: 'nervous', beardLen: 1.0 }));
    // man2: in the cage cart
    L.push(A('m2', 'crowd', 23.0, 21.5, { f, v: 2, y: 0.88, expr: 'pained', beardLen: 1.3, scale: 0.95 }));
    // man3: snipped at "raspado"
    const shaved = f >= 788;
    L.push(A('m3', 'crowd', 27.8, 21.4, { f, v: 6, expr: shaved ? 'shock' : f > 772 ? 'nervous' : 'neutral', beardLen: shaved ? 0 : 1.5, stubble: shaved }));
  }
  return L;
}
export function fxAt(f) {
  const s = shotAt(f), L = [];
  const fx = (id, kind, x, y, z, a, b, sc = 1, arg) => { if (f >= a && f < b) L.push({ id, fx: kind, x, y, z, t: (f - a) / (b - a), scale: sc, arg }); };
  if (s.id === 'hook') { fx('coinpop', 'coin', 3.4, 1.55 + 0.2 * easeOut(ramp(f, 100, 110)), -2.9, 100, 124, 0.26); if (f >= 100) L[L.length - 1] && (L[L.length - 1].t = ((f - 100) / 24) % 1); fx('sp1', 'sparkle', 3.4, 1.4, -2.85, 100, 120, 0.5); }
  if (s.id === 'czarCU') fx('hmph', 'hmph', -26.4, 1.45, 0.1, 372, 392, 0.75);
  if (s.id === 'decree') {
    const p = deskPt(0.05, 0.95, 0.1); fx('puffS', 'puff', p[0], p[1], p[2], 424, 440, 0.6);
    const c = deskPt(0.42, 1.0, 0.2); if (f >= 470) { L.push({ id: 'paycoin', fx: 'coin', x: c[0], y: c[1] + 0.1 * easeOut(ramp(f, 470, 478)), z: c[2], t: ((f - 470) / 30) % 1, scale: 0.16 * easeOut(ramp(f, 470, 476)) + 0.001 }); }
    fx('spP', 'sparkle', c[0], c[1] - 0.05, c[2], 470, 490, 0.3);
  }
  if (s.id === 'table') {
    const dropY = f < 505 ? 1.4 : 1.06; if (f >= 500) L.push({ id: 'sack', fx: 'sack', x: 5.0, y: f < 505 ? lerp(1.5, 1.06, ramp(f, 500, 505)) : 1.06, z: 4.2, t: 0, scale: 0.55 });
    fx('puffB', 'puff', 5.0, 0.95, 4.3, 505, 520, 0.6);
    if (f >= 535) L.push({ id: 'tiny', fx: 'coin', x: 7.3, y: 1.0, z: 4.3, t: 0.0, scale: 0.08 });
    fx('spT', 'sparkle', 7.3, 0.9, 4.35, 535, 552, 0.35);
  }
  if (s.id === 'street') {
    fx('puffR', 'puff', 27.8, 1.0, 21.5, 786, 802, 0.8);
    if (f >= 788) L.push({ id: 'tuft', fx: 'beardchunk', x: 27.6 + 0.1 * Math.sin(f * 0.4), y: Math.max(0, 1.1 - 0.5 * Math.pow((f - 788) / 12, 2)), z: 21.6, t: 0, scale: 0.35, arg: '#6e4a2a', roll: 0.3 * Math.sin(f * 0.3) });
  }
  if (s.id === 'pay') fx('spPay', 'sparkle', 5.95, 2.05, 5.25, 892, 920, 0.45);
  if (s.id === 'coin') fx('spC', 'sparkle', 0.05, 1.45, 10.2, 973, 996, 0.75);
  if (s.id === 'pocket') { fx('spK', 'sparkle', 3.15, 0.5, -2.85, 1066, 1082, 0.35); }
  return L;
}
