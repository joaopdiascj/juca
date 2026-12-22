// Engine + world for "Jesus nasceu mesmo no dia 25 de dezembro?". Everything is a pure function of the frame number.
import * as THREE from 'three';
import * as P from './paint.js';
import { drawActor, drawFx, drawCreature3 as drawCreature, SCALE } from './cast.js';
import * as S from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 1500);

// ---------- toon materials ----------
const grad = new THREE.DataTexture(new Uint8Array([175, 175, 175, 255, 255, 255, 255, 255]), 2, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const texCache = new Map();
const tex = (key, fn) => {
  if (!texCache.has(key)) { const t = new THREE.CanvasTexture(fn()); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; texCache.set(key, t); }
  return texCache.get(key);
};
const mat = (opt) => {
  const m = new THREE.MeshToonMaterial({ gradientMap: grad, color: opt.color ?? 0xffffff, map: opt.map ?? null, side: opt.side ?? THREE.FrontSide });
  m.userData.ink = opt.ink ?? true; return m;
};
const M = {};
const initMats = () => {
  M.logs = mat({ map: tex('logs', () => P.logs('#b07a45', 1)) });
  M.logs2 = mat({ map: tex('logs2', () => P.logs('#c48a52', 7)) });
  M.logs3 = mat({ map: tex('logs3', () => P.logs('#9a6a3e', 13)) });
  M.planks = mat({ map: tex('planks', () => P.planks('#9a6b3f', 2)) });
  M.deck = mat({ map: tex('deck', () => P.planks('#b88a58', 5, 7, false)) });
  M.hull = mat({ map: tex('hull', () => P.planks('#7a4a2a', 8, 8, false)) });
  M.cobble = mat({ map: tex('cobble', () => P.cobbles('#a29b94', 3)) });
  M.dirt = mat({ map: tex('dirt', () => P.dirt('#b39066', 4)) });
  M.grass = mat({ map: tex('grass', () => P.grass('#79b445', 5)) });
  M.plaster = mat({ map: tex('plaster', () => P.plaster('#f4ecdc', 6)) });
  M.roofG = mat({ map: tex('roofG', () => P.shingles('#4f8a3c', 7)) });
  M.roofR = mat({ map: tex('roofR', () => P.shingles('#b8433a', 8)) });
  M.roofB = mat({ map: tex('roofB', () => P.shingles('#3a6aa8', 9)) });
  M.domeA = mat({ map: tex('domeA', () => P.stripes(['#d23c3c', '#f4ecdc', '#2f8a5a'], 1, 9)) });
  M.domeB = mat({ map: tex('domeB', () => P.stripes(['#2c56a8', '#f2c04a'], 2, 8)) });
  M.domeC = mat({ map: tex('domeC', () => P.stripes(['#f2c04a', '#e08a2a'], 3, 10, 0.7)) });
  M.gold = mat({ color: 0xf2c04a });
  M.water = mat({ map: tex('water', () => P.water()), ink: false });
  M.sail = mat({ map: tex('sail', () => P.sail()), side: THREE.DoubleSide });
  M.flag = mat({ map: tex('flag', () => P.flag()), side: THREE.DoubleSide });
  M.red = mat({ color: 0xc0353a }); M.white = mat({ color: 0xf4efe4 }); M.dark = mat({ color: 0x3a2a22 }); M.green = mat({ color: 0x2f7a4a });
  M.trunk = mat({ color: 0x6a4a30 }); M.pine = mat({ color: 0x2f6a3a }); M.hill = mat({ color: 0x6fae4a }); M.hill2 = mat({ color: 0x8ac25a });
  M.mount = mat({ color: 0x7d8fb8 }); M.snow = mat({ color: 0xf6f6fb }); M.window = mat({ color: 0xf6d27a }); M.shutter = mat({ color: 0x2f6aa8 });
  M.cloth = mat({ color: 0xd8433a, side: THREE.DoubleSide }); M.cloth2 = mat({ color: 0xf2c04a, side: THREE.DoubleSide }); M.iron = mat({ color: 0x4a4a52 });
  M.copper = mat({ color: 0xd98a4a });
  M.wood = mat({ color: 0xb8844e }); M.tableTop = mat({ color: 0xe8d2b0 }); M.pot = mat({ color: 0xc8643a }); M.leaf = mat({ color: 0x5aa83c }); M.leaf2 = mat({ color: 0x7cc24a });
  M.planksF = mat({ map: tex('planksF', () => P.planks('#c89a68', 44, 6, false)) }); M.wallp = mat({ map: tex('wallp', () => P.wallpaper()) }); M.wallpIn = mat({ map: tex('wallp', () => P.wallpaper()), side: THREE.BackSide });
  M.glass = new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.18, depthWrite: false });
  M.outside = new THREE.MeshBasicMaterial({ map: tex('outside', () => P.outside()) });
  M.bed = mat({ color: 0x8a6a4a }); M.blanket = mat({ color: 0x3b8ed6 }); M.rug = mat({ color: 0xf2a33a }); M.lampShade = mat({ color: 0xfff0c0 }); M.lamp = mat({ color: 0xfff3b0 });
  M.carTrim = mat({ color: 0xf4efe4 }); M.posterM = mat({ color: 0x6a4aa8 });
  M.tilesM = mat({ map: tex('tiles', () => P.tiles()) }); M.bricksM = mat({ map: tex('bricks', () => P.bricks()) }); M.cafeWall = mat({ color: 0xf2dcc0 });
  M.counter = mat({ map: tex('counterT', () => P.planks('#7a4a2a', 45, 8, true)) }); M.chrome = mat({ color: 0xb8c0cc }); M.menuM = new THREE.MeshBasicMaterial({ map: tex('menu', () => P.menuBoard()) });
  M.bowlM = mat({ color: 0x3b8ed6 }); M.water2 = mat({ color: 0x9fe0ff });
  M.road = mat({ map: tex('road', () => P.asphalt()) }); M.leaf = mat({ color: 0x5aa83c }); M.leaf2 = mat({ color: 0x7cc24a });
  M.carBody = mat({ color: 0x2bb3a6 }); M.carTrim = mat({ color: 0xf4efe4 }); M.seat = mat({ color: 0x8a3a4a }); M.tire = mat({ color: 0x2a2630 }); M.lamp = mat({ color: 0xfff3b0 });
  M.panelsM = mat({ map: tex('panels', () => P.panels()) }); M.panelLight = mat({ color: 0xb8c6e0 }); M.floorT = mat({ map: tex('floorT', () => P.planks('#4a5a8a', 31, 6, false)) });
  M.monEye = new THREE.MeshBasicMaterial({ map: tex('monEye', () => P.monitor('eye')) }); M.monEar = new THREE.MeshBasicMaterial({ map: tex('monEar', () => P.monitor('ear')) }); M.monPoison = new THREE.MeshBasicMaterial({ map: tex('monPoison', () => P.monitor('poison')) });
  M.lampOff = mat({ color: 0x7a2a2a }); M.lampOn = new THREE.MeshBasicMaterial({ color: 0xff3a2a });
  M.fleshM = mat({ map: tex('flesh', () => P.flesh()) }); M.fleshIn = mat({ map: tex('flesh2', () => P.flesh(29)), side: THREE.BackSide });
  M.canal = new THREE.MeshToonMaterial({ gradientMap: grad, color: 0xffb7c8, transparent: true, opacity: 0.42, depthWrite: false }); M.canal.userData.ink = true;
  M.xwall = mat({ map: tex('xwall', () => P.xmasWall()) }); M.plainW = mat({ map: tex('plainW', () => P.plainWall('#d8e6ee')) }); M.planksL = mat({ map: tex('planksL', () => P.planks('#d8b48a', 47, 6, false)) });
  M.blueB = mat({ color: 0x3b6fb0 }); M.purple = mat({ color: 0x6a4aa8 }); M.sofa = mat({ color: 0x3a7a6a }); M.sofa2 = mat({ color: 0x8a4a5a }); M.leather = mat({ color: 0x6a2a22 }); M.orange = mat({ color: 0xf08a2a }); M.cardboard = mat({ color: 0xc9a26b });
  M.pageL = mat({ map: tex('pageL', () => P.biblePage(0)) }); M.pageR = mat({ map: tex('pageR', () => P.biblePage(1)) }); M.lens = new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.28, depthWrite: false });
  M.stoneM = mat({ map: tex('stoneM', () => P.stone()) }); M.marble = mat({ map: tex('marble', () => P.marble()) }); M.ochre = mat({ color: 0xe0a860 }); M.ochreW = mat({ map: tex('ochreW', () => P.plaster('#e8b878', 67)) }); M.parch = mat({ color: 0xefdcae });
  M.cal0 = new THREE.MeshBasicMaterial({ map: tex('cal0', () => P.romanCal(0)) }); M.cal1 = new THREE.MeshBasicMaterial({ map: tex('cal1', () => P.romanCal(1)) }); M.mathScroll = mat({ map: tex('mathS', () => P.scrollTex(6, true)) });
  M.lantern = new THREE.MeshBasicMaterial({ color: 0xffc860 }); M.inkB = mat({ color: 0x221624, ink: false });
  M.fluid = mat({ color: 0x2fd0ff }); M.fluidS = mat({ color: 0x8ad8ff }); M.table = mat({ map: tex('table', () => P.planks('#8a5a34', 11, 5, false)) });
};

// box with constant texel density (texture repeats every `tsz` metres)
const tbox = (w, h, d, m, tsz = 2) => {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    const su = ax > 0.5 ? d : w, sv = ay > 0.5 ? d : h;
    uv.setXY(i, uv.getX(i) * su / tsz, uv.getY(i) * sv / tsz);
  }
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = mesh.receiveShadow = true; return mesh;
};
const add = (parent, mesh, x = 0, y = 0, z = 0, ry = 0) => { mesh.position.set(x, y, z); mesh.rotation.y = ry; parent.add(mesh); return mesh; };
const cyl = (rt, rb, h, m, seg = 16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.castShadow = o.receiveShadow = true; return o; };
const sph = (r, m, seg = 24) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2), m); o.castShadow = o.receiveShadow = true; return o; };
const cone = (r, h, m, seg = 16) => { const o = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m); o.castShadow = o.receiveShadow = true; return o; };
const plane = (w, h, m, tsz = 4) => {
  const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tsz, uv.getY(i) * h / tsz);
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; return o;
};
// gable roof prism
const roof = (w, d, h, m, over = 0.4) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2 - over, 0); s.lineTo(0, h); s.lineTo(w / 2 + over, 0); s.lineTo(-w / 2 - over, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: d + 2 * over, bevelEnabled: false });
  g.translate(0, 0, -d / 2 - over);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.5, uv.getY(i) / 2.5);
  const o = new THREE.Mesh(g, [M.logs3, m]); o.castShadow = o.receiveShadow = true; return o;
};
// onion dome: lathe profile
const onion = (r, m) => {
  const pts = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24, y = t * 2.4 * r; const rr = r * (t < 0.55 ? Math.sin(Math.PI * (0.15 + t * 1.2)) : Math.max(0.02, (1 - t) * 1.9 * Math.sin(Math.PI * 0.95))) ; pts.push(new THREE.Vector2(Math.max(0.01, rr), y)); }
  const g = new THREE.LatheGeometry(pts, 32); const o = new THREE.Mesh(g, m); o.castShadow = true; return o;
};

// ---------- world ----------
const W0 = {};
const CAFE = 60;
function chair(x, z, ry, m = M.wood) {
  const g = new THREE.Group();
  add(g, tbox(0.5, 0.08, 0.5, m, 1), 0, 0.48, 0);
  add(g, tbox(0.5, 0.55, 0.07, m, 1), 0, 0.78, -0.22);
  for (const sx of [-0.21, 0.21]) for (const sz of [-0.21, 0.21]) add(g, tbox(0.05, 0.48, 0.05, M.dark, 1), sx, 0.24, sz);
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
}
function table(x, z, r = 0.55) {
  const g = new THREE.Group();
  add(g, cyl(r, r, 0.06, M.tableTop, 24), 0, 0.78, 0); add(g, cyl(0.06, 0.06, 0.76, M.dark, 8), 0, 0.39, 0); add(g, cyl(0.3, 0.3, 0.04, M.dark, 16), 0, 0.02, 0);
  add(g, cyl(0.06, 0.05, 0.11, M.white, 12), 0.15, 0.86, 0.05); // cup
  g.position.set(x, 0, z); scene.add(g); return g;
}
function plant(x, z, s = 1) { const g = new THREE.Group(); add(g, cyl(0.25 * s, 0.18 * s, 0.4 * s, M.pot, 12), 0, 0.2 * s, 0); add(g, sph(0.45 * s, M.leaf, 12), 0, 0.75 * s, 0); add(g, sph(0.3 * s, M.leaf2, 10), 0.2 * s, 1.0 * s, 0.1); g.position.set(x, 0, z); scene.add(g); return g; }
const ROME = 120, FORUM = 200, HOMEA = 300, HOMEB = 340;
function starMesh(r, m) { const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 + Math.PI / 2, rr = k % 2 ? r * 0.45 : r; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; k ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: r * 0.3, bevelEnabled: false }); g.translate(0, 0, -r * 0.15); const o = new THREE.Mesh(g, m); o.castShadow = true; return o; }
function xmasTree(x, z, s = 1, lightsArr = null, decor = 1) {
  const g = new THREE.Group(); add(g, cyl(0.1 * s, 0.12 * s, 0.4 * s, M.trunk, 10), 0, 0.2 * s, 0); add(g, cyl(0.32 * s, 0.28 * s, 0.3 * s, M.red, 14), 0, 0.15 * s, 0);
  const tiers = [[0.95, 0.9, 0.75], [0.78, 0.8, 1.3], [0.58, 0.7, 1.8], [0.38, 0.6, 2.22]];
  tiers.forEach(([r, h, y]) => add(g, cone(r * s, h * s, M.pine, 18), 0, y * s, 0));
  const star = starMesh(0.17 * s, M.gold); add(g, star, 0, 2.62 * s, 0); star.visible = decor > 0.99; g.userData.star = star;
  const cols = [M.red, M.blueB, M.gold, M.white]; let n = 0; g.userData.balls = [];
  tiers.forEach(([r, h, y], ti) => { for (let k = 0; k < 6 - ti; k++) { const a = k * 2.2 + ti, rr2 = r * 0.72 * s; const b = add(g, sph(0.065 * s, cols[(n++) % 4], 10), Math.cos(a) * rr2, (y - h * 0.32) * s, Math.sin(a) * rr2); g.userData.balls.push(b); } });
  if (lightsArr) tiers.forEach(([r, h, y], ti) => { for (let k = 0; k < 9 - ti; k++) { const a = k * 0.75 + ti * 0.4, rr2 = r * (0.55 + 0.25 * ((k % 3) / 2)) * s; const mm = new THREE.MeshBasicMaterial({ color: [0xffd23c, 0xff4a4a, 0x6fd8ff, 0x7cff7a][k % 4] }); const l = add(g, new THREE.Mesh(new THREE.SphereGeometry(0.035 * s, 8, 6), mm), Math.cos(a) * rr2, (y - h * (0.1 + 0.3 * ((k % 3) / 2))) * s, Math.sin(a) * rr2); l.userData.base = mm.color.clone(); lightsArr.push(l); } });
  g.position.set(x, 0, z); scene.add(g); return g;
}
function gift(x, z, w, c, ry = 0) { const g = new THREE.Group(); add(g, tbox(w, w * 0.8, w, c, 1), 0, w * 0.4, 0); add(g, tbox(w * 1.02, w * 0.82, w * 0.16, M.gold, 1), 0, w * 0.4, 0); add(g, tbox(w * 0.16, w * 0.82, w * 1.02, M.gold, 1), 0, w * 0.4, 0); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; }
function sofa(x, z, ry, m) { const g = new THREE.Group(); add(g, tbox(2.0, 0.45, 0.9, m, 1), 0, 0.25, 0); add(g, tbox(2.0, 0.6, 0.22, m, 1), 0, 0.75, -0.36); for (const sx of [-0.95, 0.95]) add(g, tbox(0.2, 0.62, 0.9, m, 1), sx, 0.4, 0); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g; }
function garland(x0, x1, y, z) { for (let i = 0; i <= 24; i++) { const t = i / 24, x = x0 + (x1 - x0) * t, yy = y - 0.25 * Math.sin(Math.PI * ((t * 3) % 1)); add(scene, sph(0.09, M.pine, 8), x, yy, z); if (i % 3 === 1) add(scene, sph(0.05, i % 2 ? M.red : M.gold, 8), x, yy - 0.08, z + 0.06); } }
function room(X, wallM, floorM, w = 10) {
  const fl = plane(w, w, floorM, 2); fl.rotation.x = -Math.PI / 2; add(scene, fl, X, 0, 0);
  add(scene, tbox(w, 5, 0.2, wallM, 2.5), X, 2.5, -3); add(scene, tbox(0.2, 5, w, wallM, 2.5), X - 4.5, 2.5, 1); add(scene, tbox(0.2, 5, w, wallM, 2.5), X + 4.5, 2.5, 1);
  add(scene, tbox(w, 0.16, 0.24, M.white, 1), X, 0.08, -2.88);
}
function windowOn(X, x, y, z) { const v = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.3), M.outside), X + x, y, z + 0.12); v.userData.kind = 'skip_nd'; for (const [w, h, dx, dy] of [[1.7, 0.1, 0, 0.68], [1.7, 0.14, 0, -0.68], [0.1, 1.4, -0.8, 0], [0.1, 1.4, 0.8, 0], [0.06, 1.3, 0, 0]]) add(scene, tbox(w, h, 0.12, M.white, 1), X + x + dx, y + dy, z + 0.14); }
function buildLiving() {
  room(0, M.xwall, M.planksF); windowOn(0, 0.9, 1.9, -3);
  W0.lights = []; W0.tree = xmasTree(-2.3, -1.9, 1, W0.lights);
  gift(-1.6, -1.2, 0.38, M.blueB, 0.3); gift(-2.9, -1.0, 0.3, M.red, -0.2); gift(-1.9, -0.8, 0.24, M.green, 0.6); gift(-2.6, -1.35, 0.45, M.purple, 0.1);
  sofa(2.6, -2.2, 0, M.sofa); garland(-4.3, 4.3, 3.6, -2.85);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), M.rug); rug.rotation.x = -Math.PI / 2; add(scene, rug, 0.2, 0.01, -0.4);
  // side table with the Bible (scene 2)
  const t = new THREE.Group(); add(t, tbox(1.1, 0.06, 0.8, M.table, 1), 0, 0.76, 0); for (const sx of [-0.48, 0.48]) for (const sz of [-0.34, 0.34]) add(t, tbox(0.06, 0.76, 0.06, M.dark, 1), sx, 0.38, sz); t.position.set(2.4, 0, -0.9); scene.add(t);
  W0.bible = new THREE.Group(); add(W0.bible, tbox(0.66, 0.035, 0.46, M.leather, 1), 0, 0.0175, 0);
  for (const sd of [0, 1]) { const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.42), sd ? M.pageR : M.pageL); pg.rotation.x = -Math.PI / 2; pg.rotation.y = (sd ? -1 : 1) * 0.12; pg.position.set(sd ? 0.158 : -0.158, 0.05, 0); pg.receiveShadow = true; W0.bible.add(pg); }
  add(W0.bible, cyl(0.012, 0.012, 0.42, M.white, 6), 0, 0.04, 0).rotation.x = Math.PI / 2;
  W0.bible.position.set(2.4, 0.79, -0.9); scene.add(W0.bible);
  W0.lupa = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 10, 32), M.dark); ring.rotation.x = -Math.PI / 2; W0.lupa.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.08, 32), M.lens); gl.rotation.x = -Math.PI / 2; gl.userData.kind = 'skip'; W0.lupa.add(gl);
  const hd = cyl(0.016, 0.02, 0.16, M.trunk, 8); hd.rotation.z = Math.PI / 2; hd.position.set(0.17, 0, 0); W0.lupa.add(hd); scene.add(W0.lupa);
  plant(4.0, -2.5, 1.1);
}
function column(x, z, h, r = 0.22) { add(scene, cyl(r, r * 1.08, h, M.marble, 16), x, h / 2 + 0.2, z); add(scene, tbox(r * 2.6, 0.2, r * 2.6, M.marble, 1), x, 0.1, z); add(scene, tbox(r * 2.6, 0.18, r * 2.6, M.marble, 1), x, h + 0.29, z); }
function temple(x, z, w = 6, d = 4, h = 4) {
  add(scene, tbox(w + 0.6, 0.6, d + 0.6, M.stoneM, 2), x, 0.3, z); for (let i = 0; i < 6; i++) column(x - w / 2 + 0.4 + i * (w - 0.8) / 5, z + d / 2 - 0.1, h, 0.24);
  add(scene, tbox(w - 0.6, h, d - 1.2, M.stoneM, 2), x, h / 2 + 0.6, z - 0.4); add(scene, tbox(w + 0.4, 0.4, d + 0.4, M.marble, 2), x, h + 0.8, z);
  const pd = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.2, 0); sh.lineTo(0, 1.1); sh.lineTo(w / 2 + 0.2, 0); sh.closePath(); return sh; })(), { depth: d + 0.4, bevelEnabled: false }), M.marble); pd.position.set(x, h + 1.0, z - d / 2 - 0.2); pd.castShadow = true; scene.add(pd);
}
function insula(x, z, w, h, m, roofM) { add(scene, tbox(w, h, 3, m, 2.5), x, h / 2, z); const r = roof(w, 3, 0.8, roofM, 0.2); r.material = [m, roofM]; add(scene, r, x, h, z); for (let i = 0; i < Math.floor(w / 1.2); i++) for (let j = 0; j < Math.floor(h / 1.6); j++) add(scene, tbox(0.4, 0.6, 0.05, M.dark, 1), x - w / 2 + 0.7 + i * 1.2, 1.0 + j * 1.6, z + 1.51); }
function cypress(x, z, h = 3) { add(scene, cyl(0.07, 0.09, 0.6, M.trunk, 6), x, 0.3, z); const c = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), M.pine); c.scale.set(0.8, h / 1.0, 0.8); c.position.set(x, 0.6 + h / 2, z); c.castShadow = true; scene.add(c); }
function buildRome() {
  const X = ROME; const fl = plane(70, 50, M.cobble, 2); fl.rotation.x = -Math.PI / 2; add(scene, fl, X, 0, -5);
  temple(X - 4.5, -7.5); insula(X + 3.5, -7.2, 4.4, 4.2, M.plaster, M.roofR); insula(X + 8.6, -7.8, 3.6, 5.2, M.ochre, M.roofR); insula(X - 11, -7.6, 4.0, 4.6, M.ochre, M.roofR);
  // arch
  for (const sx of [-1.2, 1.2]) add(scene, tbox(0.9, 4.2, 1.2, M.stoneM, 2), X + 12 + sx, 2.1, -4.5); add(scene, tbox(3.3, 1.0, 1.2, M.stoneM, 2), X + 12, 4.7, -4.5);
  for (const [cx, cz] of [[X - 8, -10], [X - 1, -11], [X + 6.2, -11], [X + 14, -10]]) cypress(cx, cz, 3.2);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(30, 24, 12), M.hill); hill.scale.set(1.6, 0.3, 1); hill.position.set(X, -2, -42); scene.add(hill);
  // calendar tablet on a pillar-wall
  add(scene, tbox(2.4, 3.0, 0.4, M.stoneM, 2), X + 2.3, 1.5, -3.6);
  W0.cal = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), M.cal0), X + 2.3, 1.75, -3.38);
  for (const [w, h, dx, dy] of [[1.8, 0.12, 0, 1.06], [1.8, 0.12, 0, -1.06], [0.12, 2.2, -0.86, 0], [0.12, 2.2, 0.86, 0]]) add(scene, tbox(w, h, 0.12, M.marble, 1), X + 2.3 + dx, 1.75 + dy, -3.34);
  // scribe desk
  add(scene, tbox(1.6, 0.08, 0.8, M.table, 1), X - 2.4, 0.8, -2.6); for (const sx of [-0.7, 0.7]) add(scene, tbox(0.1, 0.8, 0.7, M.dark, 1), X - 2.4 + sx, 0.4, -2.6);
  for (let i = 0; i < 3; i++) add(scene, cyl(0.05, 0.05, 0.5, M.parch, 8), X - 2.9 + i * 0.2, 0.88, -2.4).rotation.z = Math.PI / 2;
  add(scene, cyl(0.06, 0.05, 0.12, M.dark, 10), X - 1.8, 0.9, -2.5);
  // market stalls
  for (const [sx, c] of [[X - 8.5, M.cloth], [X + 7.5, M.cloth2]]) { add(scene, tbox(2.2, 0.9, 1.0, M.planks, 1), sx, 0.45, -3.6); const aw = add(scene, tbox(2.5, 0.06, 1.4, c, 1), sx, 2.3, -3.4); aw.rotation.x = 0.25; for (const px of [-1.1, 1.1]) add(scene, cyl(0.04, 0.04, 2.3, M.dark, 6), sx + px, 1.15, -2.8); for (let i = 0; i < 4; i++) add(scene, sph(0.13, [M.red, M.gold, M.leaf, M.purple][i], 10), sx - 0.6 + i * 0.4, 1.0, -3.5); }
}
function buildForum() {
  const X = FORUM;
  const fl = plane(12, 14, M.planksF, 2); fl.rotation.x = -Math.PI / 2; add(scene, fl, X - 6, 0, -2);
  const fr = plane(12, 14, M.cobble, 2); fr.rotation.x = -Math.PI / 2; add(scene, fr, X + 6, 0.001, -2);
  // left: scholars' study
  add(scene, tbox(12, 6, 0.2, M.stoneM, 2.5), X - 6, 3, -4.5);
  for (let r = 0; r < 3; r++) { add(scene, tbox(3.2, 0.08, 0.5, M.wood, 1), X - 4.2, 1.0 + r * 0.8, -4.2); for (let i = 0; i < 8; i++) add(scene, cyl(0.07, 0.07, 0.45, M.parch, 8), X - 5.6 + i * 0.4, 1.12 + r * 0.8, -4.2).rotation.x = Math.PI / 2; }
  add(scene, tbox(2.0, 0.08, 0.9, M.table, 1), X - 2.3, 0.8, -1.6); for (const sx of [-0.9, 0.9]) add(scene, tbox(0.1, 0.8, 0.8, M.dark, 1), X - 2.3 + sx, 0.4, -1.6);
  W0.fscroll = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), M.mathScroll), X - 2.3, 0.85, -1.6); W0.fscroll.rotation.x = -Math.PI / 2;
  add(scene, cyl(0.06, 0.05, 0.12, M.dark, 10), X - 1.6, 0.9, -1.4);
  // right: Roman festival
  add(scene, tbox(12, 6, 0.2, M.ochreW, 2.5), X + 6, 3, -4.5); for (let i = 0; i < 4; i++) column(X + 1.8 + i * 2.4, -4.1, 3.6, 0.2);
  for (let r = 0; r < 2; r++) { const y = 3.4 - r * 0.5, z = -1.5 - r * 1.6; add(scene, cyl(0.012, 0.012, 10, M.dark, 4), X + 5.5, y, z).rotation.z = Math.PI / 2;
    for (let i = 0; i < 18; i++) { const fx = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 3), [M.red, M.gold, M.green, M.blueB][i % 4]); fx.rotation.x = Math.PI; fx.scale.z = 0.2; fx.position.set(X + 1.0 + i * 0.52, y - 0.16 - 0.08 * Math.sin(i * 0.6), z); scene.add(fx); } }
  add(scene, tbox(2.2, 0.08, 0.9, M.tableTop, 1), X + 6.5, 0.8, -2.6); for (const sx of [-1, 1]) add(scene, tbox(0.1, 0.8, 0.8, M.dark, 1), X + 6.5 + sx, 0.4, -2.6);
  for (let i = 0; i < 6; i++) add(scene, sph(0.13, [M.red, M.gold, M.leaf, M.purple, M.ochre, M.red][i], 10), X + 5.7 + i * 0.3, 0.95, -2.6 + (i % 2) * 0.2);
  for (let i = 0; i < 3; i++) { add(scene, cyl(0.02, 0.02, 0.6, M.dark, 4), X + 2.5 + i * 3, 3.9, -0.6); add(scene, sph(0.22, M.lantern, 12), X + 2.5 + i * 3, 3.5, -0.6); }
  // the split line: dark board between the two worlds
  W0.divider = add(scene, tbox(0.1, 12, 0.1, M.inkB, 1), X, 6, -0.3); add(scene, tbox(0.04, 12, 0.11, M.gold, 1), X - 0.07, 6, -0.29); add(scene, tbox(0.04, 12, 0.11, M.gold, 1), X + 0.07, 6, -0.29);
}
function buildHomeA() {
  const X = HOMEA; room(X, M.xwall, M.planksF); windowOn(X, 1.6, 1.9, -3);
  W0.treeA = xmasTree(X - 0.4, -1.8, 1.0, W0.lightsA = [], 0); sofa(X + 2.9, -2.1, 0, M.sofa2); garland(X - 4.3, X - 1.5, 3.6, -2.85);
  gift(X - 1.4, -1.0, 0.3, M.red, 0.3); const box = add(scene, tbox(0.6, 0.35, 0.45, M.cardboard, 1), X + 1.2, 0.175, -1.0); box.rotation.y = 0.3;
}
function buildHomeB() {
  const X = HOMEB; room(X, M.plainW, M.planksL); windowOn(X, -1.2, 1.9, -3);
  add(scene, tbox(2.2, 0.08, 1.1, M.table, 1), X + 0.3, 0.78, -1.2); for (const sx of [-1, 1]) for (const sz of [-0.45, 0.45]) add(scene, tbox(0.07, 0.78, 0.07, M.dark, 1), X + 0.3 + sx, 0.39, -1.2 + sz);
  for (let i = 0; i < 3; i++) { add(scene, cyl(0.16, 0.14, 0.02, M.white, 18), X - 0.4 + i * 0.7, 0.83, -1.0); add(scene, cyl(0.05, 0.045, 0.1, M.blueB, 10), X - 0.2 + i * 0.7, 0.87, -1.3); }
  add(scene, sph(0.18, M.orange, 12), X + 1.0, 0.92, -1.45);
  add(scene, tbox(1.4, 2.2, 0.4, M.wood, 1), X + 3.0, 1.1, -2.7); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) add(scene, tbox(0.14, 0.4, 0.28, [M.red, M.blueB, M.gold, M.green, M.purple, M.white][(i + r) % 6], 1), X + 2.5 + i * 0.2, 0.5 + r * 0.7, -2.55);
  plant(X - 3.4, -2.3, 1.2); plant(X + 3.9, 0.5, 0.9);
  chair(X - 1.05, -1.2, Math.PI / 2); chair(X + 1.65, -1.2, -Math.PI / 2);
}
function buildWorld() {
  buildLiving(); buildRome(); buildForum(); buildHomeA(); buildHomeB();
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(normalize(vP).y*2.2,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.7)),1.0); }' });
  W0.sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), skyMat); W0.sky.userData.kind = 'skip'; W0.sky.renderOrder = -1; scene.add(W0.sky);
  W0.clouds = [];
}

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x8899cc, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
const sc = sun.shadow.camera; sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 160;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog(0xffffff, 120, 700);
let cardTint = new THREE.Color(1, 1, 1);
function applyLight(L, target) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  const az = L.az * Math.PI / 180, el = L.el * Math.PI / 180;
  sun.position.set(target.x + Math.cos(el) * Math.sin(az) * 60, target.y + Math.sin(el) * 60, target.z + Math.cos(el) * Math.cos(az) * 60);
  sun.target.position.copy(target); sun.target.updateMatrixWorld();
  W0.sky.material.uniforms.top.value.set(L.top); W0.sky.material.uniforms.hor.value.set(L.hor);
  scene.fog.color.set(L.hor);
  cardTint.set(L.card);

}

// ---------- cards (2D actors as camera-facing billboards) ----------
const CARD_H = 2.25, CARD_W = 1.35; // 600x1000 design units * 0.00225
const cardGeo = new THREE.PlaneGeometry(CARD_W, CARD_H); cardGeo.translate(0, CARD_H / 2 - 25 * 0.00225, 0);
const blobTex = tex('blob', () => { const c = P.cv(128, 128), g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(25,15,30,0.55)'); gr.addColorStop(0.6, 'rgba(25,15,30,0.3)'); gr.addColorStop(1, 'rgba(25,15,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; });
const cards = new Map();
function getCard(id) {
  if (cards.has(id)) return cards.get(id);
  const cnv = P.cv(600 * SCALE, 1000 * SCALE);
  const t = new THREE.CanvasTexture(cnv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(cardGeo, m); mesh.castShadow = true; mesh.userData.kind = 'card';
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  mesh.userData.ndMat = new THREE.ShaderMaterial({ uniforms: { map: { value: t } }, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; varying float vZ; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.0); vZ=-mv.z; gl_Position=projectionMatrix*mv; }',
    fragmentShader: 'uniform sampler2D map; varying vec2 vUv; varying float vZ; void main(){ if(texture2D(map,vUv).a<0.5) discard; gl_FragColor=vec4(0.0,0.0,0.0,vZ); }' });
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.userData.kind = 'skip'; blob.renderOrder = 1;
  const rec = { mesh, blob, cnv, tex: t, key: '' };
  scene.add(mesh); scene.add(blob); cards.set(id, rec); return rec;
}
const q = (v, s = 50) => Math.round((v ?? 0) * s) / s;
function placeCard(rec, a, camPos) {
  const { mesh, blob } = rec;
  const s = a.scale ?? 1;
  mesh.visible = true; blob.visible = !a.noBlob && !a.fx;
  mesh.position.set(a.x, a.y ?? 0, a.z); const sq = a.sq ?? 0; mesh.scale.set(s * (a.flip ? -1 : 1) * (1 + sq), s * (1 - sq), s);
  mesh.rotation.set(0, Math.atan2(camPos.x - a.x, camPos.z - a.z) + (a.yaw ?? 0), a.roll ?? 0);
  blob.position.set(a.x, (a.y ?? 0) + 0.02, a.z); blob.scale.setScalar(s * (a.blobS ?? 1));
  mesh.material.color.copy(a.fx ? new THREE.Color(1, 1, 1) : cardTint);
  mesh.castShadow = !a.fx;
  const key = a.cr ? `cr|${a.cr}|${q(a.t, 30)}|${a.arg ?? ''}` : a.fx ? `fx|${a.fx}|${q(a.t, 30)}|${a.arg ?? ''}` : JSON.stringify([a.who, a.skin, a.pose, a.shades, q(a.shadesY, 2), a.flip, a.v, a.expr, a.mode, q(a.phase, 24), q(a.blink, 4), q(a.beardLen, 30), a.stubble, a.hold && [a.hold.kind, q(a.hold.arg, 20), q(a.hold.k, 40)], a.lhold && [a.lhold.kind, a.lhold.arg], a.facing, q(a.tilt, 4), q(a.headTilt, 4), q(a.look, 10), a.wave !== undefined ? q(a.wave, 10) : null, a.seed, a.pocket]);
  if (key !== rec.key) { if (a.cr) drawCreature(rec.cnv, a.cr, a.t, a.arg); else if (a.fx) drawFx(rec.cnv, a.fx, a.t, a.arg); else drawActor(rec.cnv, a); rec.tex.needsUpdate = true; rec.key = key; }
}
function drawActors(f, camPos) {
  for (const r of cards.values()) { r.mesh.visible = false; r.blob.visible = false; }
  for (const a of S.actorsAt(f).concat(S.fxAt(f))) placeCard(getCard(a.id), a, camPos);
}

// ---------- render targets + post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtND = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
rtND.depthBuffer = true;
const rtPost = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtHalf = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType });
const ndWorld = new THREE.ShaderMaterial({
  vertexShader: 'varying vec3 vN; varying float vZ; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vZ=-mv.z; gl_Position=projectionMatrix*mv; }',
  fragmentShader: 'varying vec3 vN; varying float vZ; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n=-n; gl_FragColor=vec4(n*0.5+0.5, vZ); }', side: THREE.DoubleSide });
const ndFlat = new THREE.ShaderMaterial({ // water / no-crease surfaces
  vertexShader: 'varying float vZ; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vZ=-mv.z; gl_Position=projectionMatrix*mv; }',
  fragmentShader: 'varying float vZ; void main(){ gl_FragColor=vec4(0.5,1.0,0.5, vZ); }' });
const quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quadScene.add(quad);
const inkMat = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rtColor.texture }, tN: { value: rtND.texture }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, r: { value: 3.4 },
    sat: { value: 1.12 }, gain: { value: 1.0 }, lift: { value: 0.0 }, vig: { value: 0.28 }, flash: { value: 0 }, DBG: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, ink: { value: new THREE.Color(0x221624) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
  fragmentShader: `uniform sampler2D tC; uniform sampler2D tN; uniform vec2 px; uniform float r, sat, gain, lift, vig, flash, DBG; uniform vec3 tint, ink; varying vec2 vUv;
  void main(){
    vec4 c = texture2D(tC, vUv); vec4 n0 = texture2D(tN, vUv);
    float e = 0.0;
    bool card0 = n0.a > 0.0 && dot(n0.rgb, vec3(1.0)) < 0.01;
    if(!card0 && n0.a > 0.0){
      float z0 = n0.a; vec3 N0 = n0.rgb*2.0-1.0;
      for(int i=0;i<16;i++){
        float a = float(i)*0.785398 + (i>7 ? 0.3927 : 0.0);
        vec4 n1 = texture2D(tN, vUv + vec2(cos(a),sin(a))*px*r*(i>7 ? 0.55 : 1.0));
        bool card1 = n1.a > 0.0 && dot(n1.rgb, vec3(1.0)) < 0.01;
        if(card1) continue;
        float z1 = n1.a <= 0.0 ? 9000.0 : n1.a;
        if(z1 - z0 > 0.04*z0 + 0.06) e = 1.0;              // near side of a depth jump
        else if(abs(z1-z0) < 0.03*z0 + 0.05 && dot(N0, n1.rgb*2.0-1.0) < 0.82) e = max(e, 0.85); // crease
      }
      e *= 1.0 - smoothstep(140.0, 520.0, z0);
    }
    vec3 col = mix(c.rgb, ink, e);
    if(DBG > 0.5) col = vec3(1.0-e) * (DBG > 1.5 ? n0.rgb : vec3(1.0));
    col *= tint;
    float l = dot(col, vec3(0.2126,0.7152,0.0722));
    col = mix(vec3(l), col, sat);
    col = col*gain + lift;
    vec2 d = vUv-0.5; col *= 1.0 - vig*dot(d*vec2(1.0,0.75),d*vec2(1.0,0.75))*2.2;
    col = mix(col, vec3(1.0), flash);
    gl_FragColor = vec4(col, n0.a > 0.0 ? n0.a : 9000.0);
  }` });
const dofMat = new THREE.ShaderMaterial({
  uniforms: { tP: { value: rtPost.texture }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, focus: { value: 5 }, cInf: { value: 0 } },
  defines: { TAPS: 32 },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
  fragmentShader: `uniform sampler2D tP; uniform vec2 px; uniform float focus, cInf; varying vec2 vUv;
  float coc(float z){ return min(cInf*abs(1.0 - focus/max(z,0.01)), cInf*1.2); }
  void main(){
    vec4 c0 = texture2D(tP, vUv); float r0 = coc(c0.a);
    vec3 acc = c0.rgb; float wsum = 1.0;
    if(cInf > 0.0){
      for(int i=0;i<TAPS;i++){
        float fi = float(i)+0.5; float rr = sqrt(fi/float(TAPS)); float a = fi*2.39996;
        vec2 o = vec2(cos(a),sin(a))*rr;
        float R = cInf*1.2;
        vec4 s = texture2D(tP, vUv + o*R*px);
        float rs = coc(s.a);
        float dist = rr*R;
        float w = (rs >= dist ? 1.0 : 0.0) * (s.a >= c0.a - 0.5 ? 1.0 : (rs >= dist ? 1.0 : 0.0));
        w *= (r0 >= dist || rs >= dist) ? 1.0 : 0.0;
        acc += s.rgb*w; wsum += w;
      }
    }
    gl_FragColor = vec4(acc/wsum, c0.a);
  }` });
const compMat = new THREE.ShaderMaterial({
  uniforms: { tP: { value: rtPost.texture }, tB: { value: rtHalf.texture }, focus: { value: 5 }, cInf: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
  fragmentShader: `uniform sampler2D tP; uniform sampler2D tB; uniform float focus, cInf; varying vec2 vUv;
  void main(){
    vec4 s = texture2D(tP, vUv); vec4 b = texture2D(tB, vUv);
    float c = min(cInf*abs(1.0 - focus/max(s.a,0.01)), cInf*1.2);
    float cb = min(cInf*abs(1.0 - focus/max(b.a,0.01)), cInf*1.2);
    float k = cInf > 0.0 ? smoothstep(0.8, 3.0, max(c, cb*step(b.a, s.a - 0.3))) : 0.0;
    gl_FragColor = vec4(mix(s.rgb, b.rgb, k), 1.0);
    #include <colorspace_fragment>
  }` });

function renderND() {
  const saved = [];
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const k = o.userData.kind;
    if (k === 'skip') { if (o.visible) { saved.push([o, o.material, true]); o.visible = false; } return; }
    saved.push([o, o.material, o.visible]);
    if (k === 'card') o.material = o.userData.ndMat;
    else if (o.material === M.water || (o.material && o.material.userData && o.material.userData.ink === false)) o.material = ndFlat;
    else o.material = ndWorld;
  });
  const fog = scene.fog; scene.fog = null; const sh = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false;
  renderer.setRenderTarget(rtND); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera);
  scene.fog = fog; renderer.shadowMap.enabled = sh;
  for (const [o, m, v] of saved) { o.material = m; o.visible = v; }
}

// ---------- per-frame ----------
function applyWorld(f) {
  const w = S.worldAt(f);
  W0.lights.forEach((l, i) => { const on = (Math.floor(f / 9) + i) % 3 !== 0; l.material.color.copy(l.userData.base).multiplyScalar(on ? 1.0 : 0.35); });
  W0.lupa.position.set(...w.lupaPos); W0.lupa.visible = w.lupaOn;
  W0.cal.material = w.calHl ? M.cal1 : M.cal0;
  W0.treeA.userData.balls.forEach((b, i) => { b.visible = i < w.ballsA; }); W0.treeA.userData.star.visible = w.starA;
  return w;
}
const tmpV = new THREE.Vector3();
window.renderFrame = (f) => {
  const shot = S.shotAt(f);
  const cam = S.camAt(f);
  camera.position.set(...cam.pos); camera.up.set(0, 1, 0); camera.lookAt(...cam.look);
  camera.rotateZ((cam.roll ?? 0) * Math.PI / 180);
  camera.fov = cam.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  applyWorld(f);
  const L = S.lightFor(f);
  applyLight(L, tmpV.set(...(shot.focusPt ?? cam.look)));
  W0.sky.position.copy(camera.position);
  drawActors(f, camera.position);
  // colour pass
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  renderND();
  const g = S.gradeAt(f);
  Object.assign(inkMat.uniforms.sat, { value: g.sat }); inkMat.uniforms.gain.value = g.gain; inkMat.uniforms.lift.value = g.lift; inkMat.uniforms.vig.value = g.vig; inkMat.uniforms.flash.value = g.flash; inkMat.uniforms.tint.value.set(g.tint ?? 0xffffff);
  inkMat.uniforms.DBG.value = window.DBG ?? 0; quad.material = inkMat; renderer.setRenderTarget(rtPost); renderer.render(quadScene, quadCam);
  const d = S.dofAt(f); dofMat.uniforms.focus.value = d.focus; dofMat.uniforms.cInf.value = window.DBG ? 0 : d.cInf;
  const ci = window.DBG ? 0 : d.cInf;
  if (ci > 0) { dofMat.uniforms.cInf.value = ci; dofMat.uniforms.px.value.set(1 / W, 1 / H); quad.material = dofMat; renderer.setRenderTarget(rtHalf); renderer.render(quadScene, quadCam); }
  compMat.uniforms.focus.value = d.focus; compMat.uniforms.cInf.value = ci;
  quad.material = compMat; renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
  return true;
};
window.FRAMES = S.FRAMES;
await document.fonts.load('60px "Archivo Black"');
initMats(); buildWorld();
window.ready = true;
