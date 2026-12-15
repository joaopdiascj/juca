// "Por que o celular no carro dá enjoo" — every function is pure in the frame number f (30 fps).
export const FRAMES = 1090;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const lv = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const smoother = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const R = (s) => { const x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
const UG = -200, RX = 300, EX = -300;

export const LIGHTS = {
  day: { sky: '#cfe6ff', ground: '#8a8f70', hemi: 1.25, sun: '#fff1d8', sunI: 2.4, az: 35, el: 48, top: '#3f86d8', hor: '#c6e6f6', card: '#ffffff', cloud: '#ffffff' },
  room: { sky: '#9fb4ff', ground: '#4a4070', hemi: 1.15, sun: '#ffe6c8', sunI: 1.9, az: 20, el: 55, top: '#1c2656', hor: '#7a6fb0', card: '#e6e8ff', cloud: '#8f8fc8' },
  alarm: { sky: '#ff9a8a', ground: '#5a2030', hemi: 1.05, sun: '#ff5a3a', sunI: 2.2, az: 20, el: 50, top: '#3a1020', hor: '#a03040', card: '#ffc8c0', cloud: '#c06060' },
  ear: { sky: '#ffc8d8', ground: '#8a4060', hemi: 1.2, sun: '#fff0f0', sunI: 2.0, az: 30, el: 60, top: '#5a2040', hor: '#c06080', card: '#fff0f4', cloud: '#ffffff' },
};
const mixHex = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const c = [16, 8, 0].map((s) => Math.round(lerp((A >> s) & 255, (B >> s) & 255, t))); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
const mixL = (A, B, t) => { const o = {}; for (const k in A) o[k] = typeof A[k] === 'string' ? mixHex(A[k], B[k], t) : lerp(A[k], B[k], t); return o; };

export const SHOTS = [
  { id: 'hook', a: 0, b: 176, light: 'day', rel: 'car' },
  { id: 'eyes', a: 176, b: 241, light: 'day', rel: 'car' },
  { id: 'room1', a: 241, b: 317, light: 'room', focusPt: [RX, UG + 1, -1] },
  { id: 'ear', a: 317, b: 577, light: 'ear', focusPt: [EX, UG + 1, 0] },
  { id: 'room2', a: 577, b: 919, light: 'room', focusPt: [RX, UG + 1, -1] },
  { id: 'sick', a: 919, b: 967, light: 'day', rel: 'car' },
  { id: 'hero', a: 967, b: FRAMES, light: 'room', focusPt: [RX, UG + 1, -1] },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const ALARM_ON = 806, ALARM_OFF = 900;
export const lightFor = (f) => {
  const s = shotAt(f);
  if (s.id === 'room2' && f >= ALARM_ON) { const pulse = 0.5 + 0.5 * Math.sin((f - ALARM_ON) * 0.45); return mixL(LIGHTS.room, LIGHTS.alarm, f < ALARM_OFF ? 0.55 + 0.45 * pulse : clamp(1 - (f - ALARM_OFF) / 10) * 0.6); }
  return LIGHTS[s.light];
};
const FLASH = [241, 317, 577, 919, 967];
export function gradeAt(f) {
  let flash = 0;
  for (const c of FLASH) { const d = f - c; if (d >= 0 && d < 6) flash = Math.max(flash, 0.5 * (1 - d / 6)); }
  { const d = f - 150; if (d >= 0 && d < 5) flash = Math.max(flash, 0.35 * (1 - d / 5)); }
  const s = shotAt(f), dark = s.light !== 'day';
  return { sat: dark ? 1.1 : 1.16, gain: 1.02, lift: dark ? 0.01 : 0, vig: dark ? 0.38 : 0.26, flash, tint: '#ffffff' };
}

// ---------- car ----------
const V = 11; // m/s
export const carPos = (f) => {
  const bump = Math.exp(-Math.pow((f - 945) / 3, 2)) * 0.06 + Math.exp(-Math.pow((f - 120) / 3, 2)) * 0.05;
  return [1.6, 0.01 * Math.sin(f * 0.9) + bump, 60 - f * V / 30];
};
const carLocal = (f, p) => { const c = carPos(f); return [c[0] + p[0], c[1] + p[1], c[2] + p[2]]; };

export function worldAt(f) {
  const c = carPos(f);
  const w = { carPos: c, carRoll: 0.015 * Math.sin(f * 0.05) + (shotAt(f).id === 'sick' ? 0.03 * Math.sin(f * 0.3) : 0), carPitch: 0.006 * Math.sin(f * 0.21), wheelRot: -(f * V / 30) / 0.38 };
  const base = 0.12 * Math.sin(f * 0.11);
  const curva = Math.sin(Math.PI * ramp(f, 400, 428)) * 1.1 * Math.cos((f - 400) * 0.25);
  const freada = Math.sin(Math.PI * ramp(f, 424, 456)) * 1.2 * Math.cos((f - 424) * 0.22);
  const buraco = (f >= 466 && f < 495) ? Math.sin((f - 466) * 0.7) * Math.exp(-(f - 466) / 9) * 1.0 : 0;
  const swing = f >= 360 && f < 400 ? 0.35 * Math.sin((f - 360) * 0.16) : 0;
  w.slosh = [base + curva + swing + buraco * 0.6, base * 0.8 + freada + buraco * 0.8, -base + buraco + 0.2 * curva];
  w.earBump = buraco ? 0.12 * Math.sin((f - 466) * 0.9) * Math.exp(-(f - 466) / 7) : 0;
  w.alarm = f >= ALARM_ON && f < ALARM_OFF && Math.sin((f - ALARM_ON) * 0.45) > -0.2;
  w.poisonMon = f >= ALARM_ON && f < 919;
  w.buttonDown = f >= 898 && f < 919 ? (f < 904 ? ramp(f, 898, 902) : 1 - ramp(f, 910, 916)) : 0;
  return w;
}

// ---------- camera ----------
const KEYS = {
  hook: [[0, [3.3, 1.95, -1.3], [0.45, 1.5, 0.8], 38, 0], [130, [2.7, 1.75, -0.2], [0.45, 1.55, 0.95], 36, 0], [176, [2.35, 1.72, 0.05], [0.45, 1.58, 0.95], 34, 1]],
  eyes: [[176, [0.42, 1.75, 0.12], [0.45, 1.58, 0.95], 50, 0], [241, [0.43, 1.72, 0.3], [0.45, 1.58, 0.95], 44, 0]],
  room1: [[241, [RX - 1.0, UG + 1.9, 4.8], [RX - 0.5, UG + 1.35, -1.6], 44, 0], [317, [RX - 0.5, UG + 1.85, 4.3], [RX - 0.45, UG + 1.4, -1.6], 42, 0]],
  ear: [[317, [EX + 0.5, UG + 6.2, 9.5], [EX, UG + 2.6, -1], 48, 0], [372, [EX + 2.6, UG + 3.4, 6.0], [EX, UG + 2.6, -1], 44, 0], [495, [EX + 3.8, UG + 2.6, 5.0], [EX + 0.3, UG + 2.4, -1], 42, -2],
    [508, [EX + 2.4, UG + 1.2, 5.2], [EX + 2.2, UG + 0.72, 2.0], 42, 0], [577, [EX + 2.35, UG + 1.15, 4.9], [EX + 2.2, UG + 0.75, 2.0], 40, 2]],
  room2: [[577, [RX, UG + 2.05, 2.6], [RX, UG + 1.55, -2.4], 42, 0], [632, [RX, UG + 2.0, 2.3], [RX, UG + 1.55, -2.4], 40, 0], [800, [RX, UG + 1.85, 1.2], [RX, UG + 1.6, -2.4], 38, -3],
    [812, [RX + 0.2, UG + 2.3, 3.2], [RX, UG + 2.2, -3], 44, 2], [837, [RX + 0.25, UG + 2.25, 3.0], [RX, UG + 2.1, -3], 43, 2],
    [850, [RX + 1.7, UG + 2.0, 1.7], [RX + 0.6, UG + 1.25, -1.6], 42, 0], [919, [RX + 1.6, UG + 1.9, 1.3], [RX + 0.7, UG + 1.2, -1.5], 40, -2]],
  sick: [[919, [2.5, 1.75, -0.1], [0.45, 1.58, 0.95], 36, 0], [967, [2.2, 1.73, 0.15], [0.45, 1.6, 0.95], 33, 2]],
  hero: [[967, [RX, UG + 2.2, 3.4], [RX, UG + 1.8, -2.4], 44, 0], [1044, [RX, UG + 2.1, 2.6], [RX, UG + 1.75, -2.4], 42, 0], [1054, [RX + 0.3, UG + 2.0, 2.2], [RX + 0.35, UG + 2.0, -2.4], 40, 0], [1084, [RX + 0.55, UG + 2.45, 0.6], [RX + 0.6, UG + 2.45, -2.4], 34, 3], [FRAMES, [RX + 0.55, UG + 2.45, 0.55], [RX + 0.6, UG + 2.45, -2.4], 34, 3]],
};
const KICKS = [150, 470, 809, 903, 945, 1060];
const kickAt = (f) => { let k = 0; for (const c of KICKS) { const d = f - c; if (d >= 0 && d < 7) k += Math.sin(d * 2.4) * (1 - d / 7); } return k; };
export function camAt(f) {
  const s = shotAt(f), K = KEYS[s.id];
  let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++;
  const A = K[i], B = K[i + 1] ?? K[i];
  const t = B[0] > A[0] ? smoother((f - A[0]) / (B[0] - A[0])) : 0;
  let pos = lv(A[1], B[1], t), look = lv(A[2], B[2], t);
  if (s.rel === 'car') { const c = carPos(f); pos = [pos[0] + c[0], pos[1] + c[1] * 0.3, pos[2] + c[2]]; look = [look[0] + c[0], look[1] + c[1], look[2] + c[2]]; }
  const k = kickAt(f);
  pos[1] += 0.025 * k; look[1] += 0.03 * k;
  return { pos, look, fov: lerp(A[3], B[3], t), roll: lerp(A[4], B[4], t) + 1.6 * k };
}
export function dofAt(f) {
  const s = shotAt(f), c = camAt(f);
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  const CI = { hook: 9, eyes: 12, room1: 6, ear: 5, room2: 9, sick: 11, hero: 9 };
  let focus = d;
  if (s.rel === 'car') { const p = carLocal(f, [0.45, 1.65, 0.95]); focus = Math.hypot(c.pos[0] - p[0], c.pos[1] - p[1], c.pos[2] - p[2]); }
  if (s.id === 'room1' || s.id === 'room2' || s.id === 'hero') focus = Math.hypot(c.pos[0] - RX, c.pos[2] + 2.3);
  if (s.id === 'room2' && f >= 840) focus = Math.hypot(c.pos[0] - RX - 0.8, c.pos[2] + 1.5);
  if (s.id === 'ear') focus = f < 500 ? Math.hypot(c.pos[0] - EX, c.pos[2] + 1) : Math.hypot(c.pos[0] - EX - 2.2, c.pos[2] - 2);
  return { focus, cInf: CI[s.id] };
}

// ---------- actors ----------
const blinkAt = (f, seed) => { const per = 95 + Math.floor(R(seed) * 60), ph = Math.floor(R(seed + 1) * per), d = (f + ph) % per; return d < 2 ? 1 : d < 4 ? 0.5 : 0; };
const idle = (f, seed) => ({ tilt: 1.2 * Math.sin(f * 0.045 + seed), headTilt: 2.2 * Math.sin(f * 0.06 + seed * 2.1) });
const A = (id, who, x, z, o = {}) => { const f = o.f ?? 0, seed = o.seed ?? (id.length * 7 + 3); return { id, who, x, z, y: 0, blink: blinkAt(f, seed), ...idle(f, seed), seed: Math.round(seed) % 97, ...o }; };
const C = (id, cr, x, y, z, sc, t, arg, extra = {}) => ({ id, cr, x, y: y - 0.57 * sc, z, scale: sc, t, arg, blobS: 0.8, ...extra });
const crArg = (expr, prop, f, seed, look = 0, walk = 0) => `${expr}|${prop}|${blinkAt(f, seed) > 0.6 ? 1 : 0}|${look}|${walk}`;

export function actorsAt(f) {
  const s = shotAt(f), L = [];
  if (s.rel === 'car') {
    const sick = s.id === 'sick';
    const pp = carLocal(f, [0.45, 0.82, 0.95]), dp = carLocal(f, [-0.45, 0.75, -0.35]);
    let expr = s.id === 'eyes' ? 'smile' : 'neutral', hold = { kind: 'phone', k: 0.22, arg: 1 }, skin;
    if (s.id === 'hook' && f > 150) expr = 'nervous';
    if (sick) { skin = '#c8e6a0'; expr = 'pained'; if (f >= 932) hold = { kind: 'paperbag', k: lerp(0.3, 0.85, easeOut(ramp(f, 932, 942))) }; }
    L.push(A('pass', 'passenger', pp[0], pp[2], { f, y: pp[1], scale: 0.78, expr, hold, skin, noBlob: true, headTilt: sick ? 4 * Math.sin(f * 0.2) : -3 }));
    L.push(A('driver', 'driver', dp[0], dp[2], { f, y: dp[1], scale: 0.92, expr: 'whistle', noBlob: true }));
  }
  if (s.id === 'room1') {
    const ex = f < 285 ? lerp(RX - 3.6, RX - 0.95, (f - 241) / 44) : RX - 0.95;
    L.push(C('eyeguy', 'eyeguy', ex, UG, 0.3, 1.25, (f / 14) % 1, crArg(f < 285 ? 'smile' : 'proud', 'letter', f, 4, 0.6, f < 285 ? 1 : 0)));
    L.push(C('brain', 'brain', RX, UG + 0.45, -2.4, 2.0, (f / 30) % 1, crArg('smile', '', f, 9, -0.6)));
  }
  if (s.id === 'ear') {
    const shout = f >= 520;
    L.push(C('earguy', 'earguy', EX + 2.2, UG, 2.0, 1.35, (f / 10) % 1, crArg(shout ? 'shout' : 'smile', '', f, 6, -0.4)));
  }
  if (s.id === 'room2') {
    let expr = 'confused', prop = 'letters', look = Math.sin(f * 0.18) > 0 ? 0.8 : -0.8;
    if (f >= 632) { expr = 'suspicious'; prop = ''; look = 0.3 * Math.round(Math.sin(f * 0.05) * 3) / 3; }
    if (f >= 809) { expr = 'alarm'; look = 0; }
    if (f >= 837) { expr = 'angry'; prop = f >= 896 ? 'button' : ''; }
    L.push(C('brain', 'brain', RX, UG + 0.45, -2.4, 2.0, (f / 30) % 1, crArg(expr, prop, f, 9, look)));
  }
  if (s.id === 'hero') {
    const phone = f >= 1056;
    L.push(C('brain', 'brain', RX, UG + 0.45, -2.4, 2.0, (f / 30) % 1, crArg(phone ? 'smug' : 'proud', phone ? 'phone' : 'cape', f, 9, phone ? 0.5 : 0)));
  }
  return L;
}
export function fxAt(f) {
  const s = shotAt(f), L = [];
  const fx = (id, kind, x, y, z, a, b, sc = 1, arg) => { if (f >= a && f < b) L.push({ id, fx: kind, x, y, z, t: (f - a) / (b - a), scale: sc, arg }); };
  const cr = (id, kind, x, y, z, a, b, sc, arg) => { if (f >= a && f < b) L.push({ id, cr: kind, x, y, z, t: (f - a) / (b - a), scale: sc, arg, noBlob: true }); };
  if (s.id === 'hook') { const p = carLocal(f, [0.55, 1.4, 0.75]); cr('thought', 'skullthought', p[0], p[1], p[2], 148, 176, 0.42); }
  if (s.id === 'ear') cr('bubble', 'bubble', EX + 2.3, UG + 0.72, 2.2, 524, 577, 0.62, 'ink|ESTAMOS NOS MEXENDO!');
  if (s.id === 'room2') { cr('poison', 'poison', RX - 0.34, UG + 1.5, 0.3, 809, 900, 0.6, ''); fx('puffBtn', 'puff', RX + 1.15, UG + 0.75, -1.2, 903, 918, 0.45); }
  if (s.id === 'sick') { const p = carLocal(f, [0.5, 1.62, 0.8]); cr('swirl', 'swirl', p[0], p[1], p[2], 919, 967, 0.2, ''); }
  if (s.id === 'hero') { fx('spH', 'sparkle', RX + 0.6, UG + 1.7, -2.2, 975, 1000, 0.7); fx('spP', 'sparkle', RX + 0.6, UG + 1.9, -2.2, 1058, 1084, 0.6); }
  return L;
}
