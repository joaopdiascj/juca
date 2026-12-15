// Engine + world for "O Imposto Sobre a Barba". Everything is a pure function of the frame number.
import * as THREE from 'three';
import * as P from './paint.js';
import { drawActor, drawFx, SCALE } from './cast.js';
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
  M.copper = mat({ color: 0xd98a4a }); M.table = mat({ map: tex('table', () => P.planks('#8a5a34', 11, 5, false)) });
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
const W0 = {}; // named set pieces
function izba(x, z, ry, logsM, roofM, w = 6, d = 5, h = 3.4) {
  const g = new THREE.Group();
  add(g, tbox(w, h, d, logsM, 2.2), 0, h / 2, 0);
  add(g, roof(w, d, 2.2, roofM), 0, h, 0);
  for (const sx of [-1, 1]) {
    add(g, tbox(0.9, 1.0, 0.12, M.window, 1), sx * w * 0.25, h * 0.55, d / 2 + 0.04);
    add(g, tbox(0.35, 1.15, 0.1, M.shutter, 1), sx * w * 0.25 - 0.62, h * 0.55, d / 2 + 0.08);
    add(g, tbox(0.35, 1.15, 0.1, M.shutter, 1), sx * w * 0.25 + 0.62, h * 0.55, d / 2 + 0.08);
    add(g, tbox(1.3, 0.16, 0.25, M.white, 1), sx * w * 0.25, h * 0.55 + 0.62, d / 2 + 0.1);
  }
  add(g, tbox(0.4, 0.4, 0.4, M.white, 1), 0, h + 1.3, d / 2 + 0.3); // gable ornament
  add(g, tbox(1.1, 2.0, 0.12, M.planks, 1), 0, 1.0, d / 2 + 0.05);
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
}
function church(x, z) {
  const g = new THREE.Group();
  add(g, tbox(10, 8, 10, M.plaster, 3), 0, 4, 0);
  add(g, tbox(10.6, 0.5, 10.6, M.red, 2), 0, 8.2, 0);
  const domes = [[0, 0, 2.6, M.domeA, 6], [-3.4, -3.4, 1.5, M.domeB, 3], [3.4, -3.4, 1.5, M.domeC, 3], [-3.4, 3.4, 1.4, M.domeC, 2.4], [3.4, 3.4, 1.4, M.domeB, 2.4]];
  for (const [dx, dz, r, m, dh] of domes) {
    add(g, cyl(r * 0.75, r * 0.75, dh, M.plaster), dx, 8.4 + dh / 2, dz);
    add(g, onion(r, m), dx, 8.4 + dh, dz);
    add(g, cyl(0.06, 0.06, 1.4, M.gold, 6), dx, 8.4 + dh + 2.4 * r + 0.6, dz);
    add(g, tbox(0.7, 0.1, 0.1, M.gold, 1), dx, 8.4 + dh + 2.4 * r + 0.9, dz);
  }
  g.position.set(x, 0, z); scene.add(g); return g;
}
function pine(x, z, s = 1) {
  const g = new THREE.Group();
  add(g, cyl(0.15 * s, 0.22 * s, 1.2 * s, M.trunk, 6), 0, 0.6 * s, 0);
  for (let i = 0; i < 3; i++) add(g, cone((1.6 - i * 0.4) * s, 2.0 * s, M.pine, 8), 0, (1.6 + i * 1.1) * s, 0);
  g.position.set(x, 0, z); scene.add(g); return g;
}
function stall(x, z, ry, clothM) {
  const g = new THREE.Group();
  add(g, tbox(3, 0.9, 1.2, M.table, 1.5), 0, 0.45, 0);
  for (const sx of [-1.4, 1.4]) for (const sz of [-0.55, 0.55]) add(g, tbox(0.12, 2.6, 0.12, M.planks, 1), sx, 1.3, sz);
  const awn = tbox(3.4, 0.1, 1.8, clothM, 1); add(g, awn, 0, 2.6, 0.1); awn.rotation.x = -0.15;
  for (let i = 0; i < 5; i++) add(g, sph(0.18, [M.red, M.cloth2, M.green][i % 3], 10), -1 + i * 0.5, 1.05, 0);
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
}
function ship() {
  const g = new THREE.Group();
  const hull = tbox(4.2, 2.4, 15, M.hull, 2); add(g, hull, 0, 0.6, 0);
  add(g, tbox(4.4, 0.3, 15.2, M.red, 2), 0, 1.9, 0);
  add(g, tbox(3.8, 0.2, 14.6, M.deck, 2), 0, 1.82, 0);
  add(g, tbox(4.0, 1.6, 3.5, M.hull, 2), 0, 2.6, -5.5); // stern castle
  const bw = new THREE.Group(); add(g, bw, 0, 0, 7.5); bw.scale.z = 1.7; const bow = tbox(2.97, 2.4, 2.97, M.hull, 2); bow.rotation.y = Math.PI / 4; bow.position.set(0, 0.6, 0); bw.add(bow);
  for (const [z, h] of [[-2, 13], [3.5, 11]]) {
    add(g, cyl(0.16, 0.22, h, M.trunk, 8), 0, 1.8 + h / 2, z);
    const s1 = plane(5.6, 4.2, M.sail, 6); s1.material = M.sail; s1.castShadow = true; add(g, s1, 0, 1.8 + h * 0.55, z + 0.3);
    s1.geometry = new THREE.PlaneGeometry(5.6, 4.2, 8, 4); const pa = s1.geometry.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.6 * Math.cos(pa.getX(i) / 2.8 * 1.5)); s1.geometry.computeVertexNormals();
    add(g, tbox(6, 0.15, 0.15, M.trunk, 1), 0, 1.8 + h * 0.55 + 2.2, z + 0.3);
  }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), M.flag); fl.geometry.rotateY(Math.PI / 2); fl.geometry.translate(0, 0, -0.8); add(g, fl, 0, 15.2, -2);
  // gangplank
  scene.add(g); return g;
}
function cage(x, z) { // cage cart for "preso"
  const g = new THREE.Group();
  add(g, tbox(2.4, 0.25, 1.8, M.planks, 1.2), 0, 0.75, 0);
  for (const sx of [-1, 1]) { const wh = cyl(0.55, 0.55, 0.15, M.trunk, 14); wh.rotation.x = Math.PI / 2; wh.rotation.z = Math.PI / 2; add(g, wh, sx * 0.8, 0.55, 0.95); }
  for (let i = 0; i < 8; i++) add(g, cyl(0.04, 0.04, 2.3, M.iron, 6), -1.1 + i * 0.314, 2.0, 0.85);
  for (let i = 0; i < 8; i++) add(g, cyl(0.04, 0.04, 2.3, M.iron, 6), -1.1 + i * 0.314, 2.0, -0.85);
  add(g, tbox(2.4, 0.12, 1.8, M.planks, 1.2), 0, 3.15, 0);
  g.position.set(x, 0, z); scene.add(g); return g;
}
function buildWorld() {
  // ground: cobbled square, dirt street, grass beyond
  const gr = plane(400, 400, M.grass, 6); gr.rotation.x = -Math.PI / 2; gr.position.set(182, -0.02, 0); scene.add(gr);
  const gr2 = plane(300, 400, M.grass, 6); gr2.rotation.x = -Math.PI / 2; gr2.position.set(-197, -0.02, 0); scene.add(gr2);
  const sq = plane(40, 34, M.cobble, 3); sq.rotation.x = -Math.PI / 2; sq.position.set(4, 0, 0); scene.add(sq);
  const st = plane(60, 7, M.dirt, 5); st.rotation.x = -Math.PI / 2; st.position.set(14, 0.005, 19); scene.add(st);
  // river along x = -30
  W0.water = plane(30, 400, M.water, 8); W0.water.rotation.x = -Math.PI / 2; W0.water.position.set(-33, -0.4, 0); scene.add(W0.water);
  const bank = tbox(3, 1.2, 400, M.dirt, 3); add(scene, bank, -19.5, -0.6, 0);
  // pier
  W0.pier = add(scene, tbox(10.6, 0.3, 5, M.deck, 2), -25.2, 0.15, 1);
  for (let i = 0; i < 5; i++) add(scene, cyl(0.2, 0.2, 2.4, M.trunk, 8), -30.2 + i * 2.5, -0.9, 3.4);
  // houses around the square
  izba(-8, -14, 0, M.logs, M.roofG); izba(0, -15, 0, M.logs2, M.roofR, 7); izba(8.5, -14, 0, M.logs3, M.roofB);
  izba(19, -6, -Math.PI / 2, M.logs2, M.roofG); izba(19, 3, -Math.PI / 2, M.logs, M.roofR, 6.5);
  izba(-11, 13, Math.PI, M.logs3, M.roofB);
  // street (x 0..40, z 23 side) houses facing -z
  for (let i = 0; i < 6; i++) izba(-2 + i * 7.5, 26.5, Math.PI, [M.logs, M.logs2, M.logs3][i % 3], [M.roofR, M.roofG, M.roofB][i % 3], 6, 5);
  church(6, -46);
  stall(12, -6, -0.4, M.cloth); stall(-4, -7, 0.3, M.cloth2);
  // notice board (decree) on the square
  W0.board = new THREE.Group();
  add(W0.board, tbox(2.2, 2.8, 0.15, M.planks, 1.4), 0, 2.2, 0);
  for (const sx of [-1, 1]) add(W0.board, tbox(0.16, 3.6, 0.16, M.trunk, 1), sx * 1.05, 1.8, 0);
  const dm = new THREE.MeshToonMaterial({ gradientMap: grad, map: tex('decree', () => P.decree(1)) }); dm.userData.ink = true;
  W0.decreeOnBoard = add(W0.board, new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.1), dm), 0, 2.25, 0.09);
  W0.board.position.set(-1, 0, -9); scene.add(W0.board);
  // tax table (fiscal) on the square
  W0.taxTable = add(scene, tbox(3.2, 0.12, 1.4, M.table, 1.5), 6, 1.0, 4);
  for (const sx of [-1.4, 1.4]) for (const sz of [-0.55, 0.55]) add(scene, tbox(0.12, 1.0, 0.12, M.trunk, 1), 6 + sx, 0.5, 4 + sz);
  // desk where the czar stamps (palace interior suggested by a red cloth table in a corner of the square)
  W0.desk = new THREE.Group();
  add(W0.desk, tbox(2.4, 0.12, 1.4, M.red, 2), 0, 1.0, 0);
  for (const sx of [-1.1, 1.1]) for (const sz of [-0.6, 0.6]) add(W0.desk, tbox(0.12, 1.0, 0.12, M.gold, 1), sx, 0.5, sz);
  const pm = new THREE.MeshToonMaterial({ gradientMap: grad, map: tex('decreeBlank', () => P.decree(0)) }); pm.userData.ink = true;
  W0.paper = add(W0.desk, new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.88), pm), 0, 1.065, 0.05); W0.paper.rotation.x = -Math.PI / 2;
  W0.paperStamped = add(W0.desk, new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.88), dm), 0, 1.066, 0.05); W0.paperStamped.rotation.x = -Math.PI / 2;
  W0.stamp = new THREE.Group();
  add(W0.stamp, cyl(0.12, 0.12, 0.08, M.red, 20), 0, 0.04, 0); add(W0.stamp, cyl(0.04, 0.05, 0.3, M.trunk, 10), 0, 0.23, 0); add(W0.stamp, sph(0.08, M.gold, 12), 0, 0.42, 0);
  W0.desk.add(W0.stamp);
  W0.desk.position.set(-12, 0, -4); W0.desk.rotation.y = 0.5; scene.add(W0.desk);
  // big hero coin (3D token)
  W0.coin = new THREE.Group();
  const cf = new THREE.MeshToonMaterial({ gradientMap: grad, map: tex('coinF', () => P.coinFace(true)) }); cf.map.center.set(0.5, 0.5); cf.map.rotation = Math.PI / 2;
  const cb = new THREE.MeshToonMaterial({ gradientMap: grad, map: tex('coinB', () => P.coinFace(false)) }); cb.map.center.set(0.5, 0.5); cb.map.rotation = window.CBR ?? -Math.PI / 2; cb.map.repeat.set(...(window.CBS ?? [-1, -1]));
  const cg = new THREE.CylinderGeometry(1, 1, 0.12, 64); cg.rotateX(Math.PI / 2);
  const coinMesh = new THREE.Mesh(cg, [M.copper, cf, cb]); // sides, +z cap (front), -z cap (back)
  // fix cap uv orientation: cylinder caps map u,v in xz; after rotateX they face z. Mirror back so text reads correctly.
  W0.coin.add(coinMesh); W0.coinMesh = coinMesh; coinMesh.castShadow = true;
  scene.add(W0.coin);
  W0.cage = cage(23, 21.5);
  W0.ship = ship(); W0.ship.position.set(-33, 0, 0);
  W0.plank = tbox(3.6, 0.12, 1.1, M.planks, 1); W0.plank.position.set(-30.0, 1.11, 0); W0.plank.rotation.z = -Math.atan2(1.62, 3.2); scene.add(W0.plank);
  // background: hills, mountains, pines, distant houses
  const hills = [[-60, -120, 40, M.hill], [10, -140, 55, M.hill2], [80, -110, 38, M.hill], [120, 20, 45, M.hill2], [70, 110, 40, M.hill], [-20, 130, 50, M.hill2], [-110, 60, 45, M.hill], [-120, -40, 40, M.hill2]];
  for (const [x, z, r, m] of hills) { const h = sph(r, m, 24); h.scale.y = 0.35; add(scene, h, x, -r * 0.08, z); }
  for (const [x, z, r] of [[-30, -260, 60], [60, -280, 70], [150, -230, 55], [-140, -220, 50]]) { add(scene, cone(r, r * 1.1, M.mount, 10), x, r * 0.5, z); add(scene, cone(r * 0.32, r * 0.36, M.snow, 10), x, r * 0.92, z); }
  const PT = [[-16, -22], [-20, -16], [22, -18], [26, -12], [27, 10], [-17, 22], [30, 30], [40, 14], [-6, -26], [16, -26], [34, -4], [-14, -30], [45, 26], [50, 0], [40, -24]];
  PT.forEach(([x, z], i) => pine(x, z, 1.3 + 0.4 * ((i * 7) % 3)));
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = 70 + (i % 3) * 15; pine(Math.cos(a) * r + 10, Math.sin(a) * r, 2.2); }
  // sky + clouds
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = clamp(normalize(vP).y*2.2,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(h,0.7)),1.0); }' });
  W0.sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 32, 16), skyMat); W0.sky.userData.kind = 'skip'; W0.sky.renderOrder = -1; scene.add(W0.sky);
  W0.clouds = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.MeshBasicMaterial({ map: tex('cloud' + (i % 4), () => P.cloudCard(i % 4 + 1)), transparent: true, depthWrite: false, fog: false });
    const c = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), m); const a = i / 10 * Math.PI * 2;
    c.position.set(Math.cos(a) * 420, 110 + (i % 3) * 30, Math.sin(a) * 420); c.lookAt(0, c.position.y, 0); c.userData.kind = 'skip'; scene.add(c); W0.clouds.push(c);
  }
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
  for (const c of W0.clouds) c.material.color.set(L.cloud);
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
  mesh.position.set(a.x, a.y ?? 0, a.z); mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
  mesh.rotation.set(0, Math.atan2(camPos.x - a.x, camPos.z - a.z) + (a.yaw ?? 0), a.roll ?? 0);
  blob.position.set(a.x, (a.y ?? 0) + 0.02, a.z); blob.scale.setScalar(s * (a.blobS ?? 1));
  mesh.material.color.copy(a.fx ? new THREE.Color(1, 1, 1) : cardTint);
  mesh.castShadow = !a.fx;
  const key = a.fx ? `fx|${a.fx}|${q(a.t, 30)}|${a.arg ?? ''}` : JSON.stringify([a.who, a.v, a.expr, a.mode, q(a.phase, 24), q(a.blink, 4), q(a.beardLen, 30), a.stubble, a.hold && [a.hold.kind, q(a.hold.arg, 20), q(a.hold.k, 40)], a.lhold && [a.lhold.kind, a.lhold.arg], a.facing, q(a.tilt, 4), q(a.headTilt, 4), q(a.look, 10), a.wave !== undefined ? q(a.wave, 10) : null, a.seed, a.pocket]);
  if (key !== rec.key) { if (a.fx) drawFx(rec.cnv, a.fx, a.t, a.arg); else drawActor(rec.cnv, a); rec.tex.needsUpdate = true; rec.key = key; }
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
  W0.ship.position.set(-33, w.shipBob, w.shipZ);
  W0.ship.rotation.z = w.shipRoll;
  W0.plank.visible = w.plankOn;
  M.water.map.offset.set(f * 0.0016, f * 0.0009);
  W0.stamp.position.set(0.05, 1.07 + w.stampY, 0.05);
  W0.paperStamped.visible = w.stamped; W0.paper.visible = !w.stamped;
  W0.coin.visible = w.coinOn;
  if (w.coinOn) { W0.coin.position.set(...w.coinPos); W0.coin.rotation.set(w.coinRot[0], w.coinRot[1], w.coinRot[2]); W0.coin.scale.setScalar(w.coinS ?? 1); }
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
initMats(); buildWorld();
window.ready = true;
