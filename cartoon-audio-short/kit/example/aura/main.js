// Engine + world for "O Imposto Sobre a Barba". Everything is a pure function of the frame number.
import * as THREE from 'three';
import * as P from './paint.js';
import { drawActor, drawFx, drawCreature2 as drawCreature, SCALE } from './cast.js';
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
function buildRoom() { // bedroom / living room at the origin
  const fl = plane(9, 9, M.planksF, 2); fl.rotation.x = -Math.PI / 2; add(scene, fl, 0, 0, 0);
  // back wall with a mirror opening (x 0.7..1.7, y 0.25..2.35)
  const wz = -3;
  add(scene, tbox(4.95, 6, 0.2, M.wallp, 2.5), -2.98, 3, wz); add(scene, tbox(2.8, 6, 0.2, M.wallp, 2.5), 3.1, 3, wz);
  add(scene, tbox(1.0, 0.25, 0.2, M.wallp, 2.5), 1.2, 0.125, wz); add(scene, tbox(1.0, 3.65, 0.2, M.wallp, 2.5), 1.2, 4.175, wz);
  for (const [w, h, x, y] of [[1.16, 0.1, 1.2, 2.4], [1.16, 0.1, 1.2, 0.2], [0.1, 2.3, 0.65, 1.3], [0.1, 2.3, 1.75, 1.3]]) add(scene, tbox(w, h, 0.26, M.gold, 1), x, y, wz + 0.02);
  W0.glass = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), M.glass), 1.2, 1.3, wz + 0.05); W0.glass.userData.kind = 'skip';
  // the "mirror room" behind the opening
  const mr = new THREE.Mesh(new THREE.BoxGeometry(5, 4, 5), M.wallpIn); add(scene, mr, 1.2, 2, wz - 2.6);
  const mf = plane(5, 5, M.planksF, 2); mf.rotation.x = -Math.PI / 2; add(scene, mf, 1.2, 0.002, wz - 2.6);
  // left wall with a window to the horizon
  add(scene, tbox(0.2, 6, 9, M.wallp, 2.5), -4.5, 3, 1.5);
  W0.view = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.4), M.outside), -4.38, 1.7, 0.2); W0.view.rotation.y = Math.PI / 2;
  for (const [w, h, z, y] of [[0.12, 1.6, -0.62, 1.7], [0.12, 1.6, 1.02, 1.7]]) add(scene, tbox(0.16, h, w, M.white, 1), -4.36, y, z);
  add(scene, tbox(0.16, 0.12, 1.8, M.white, 1), -4.36, 2.46, 0.2); add(scene, tbox(0.3, 0.12, 1.8, M.white, 1), -4.3, 0.94, 0.2);
  // bed, rug, lamp, shelf, posters
  add(scene, tbox(1.6, 0.45, 2.2, M.bed, 1.5), -3.4, 0.25, -1.7); add(scene, tbox(1.6, 0.2, 2.2, M.blanket, 1.5), -3.4, 0.55, -1.6); add(scene, tbox(1.5, 0.25, 0.5, M.white, 1), -3.4, 0.62, -2.6);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.4, 32), M.rug); rug.rotation.x = -Math.PI / 2; add(scene, rug, -0.6, 0.01, -0.6);
  add(scene, cyl(0.04, 0.04, 1.6, M.dark, 8), -2.2, 0.8, -2.6); add(scene, cone(0.3, 0.35, M.lampShade, 16), -2.2, 1.7, -2.6);
  add(scene, tbox(1.4, 0.08, 0.3, M.wood, 1), -1.2, 1.9, -2.83); for (let i = 0; i < 5; i++) add(scene, tbox(0.12, 0.3, 0.22, [M.red, M.carTrim, M.leaf, M.gold, M.dark][i], 1), -1.7 + i * 0.16, 2.09, -2.83);
  W0.poster = add(scene, tbox(0.9, 1.2, 0.03, M.posterM, 1), 3.2, 1.9, wz + 0.12);
  plant(2.6, -2.3, 1.1);
}
function buildCafe() {
  const X = CAFE;
  const fl = plane(16, 14, M.tilesM, 2); fl.rotation.x = -Math.PI / 2; add(scene, fl, X, 0, 0);
  add(scene, tbox(16, 6, 0.2, M.bricksM, 3), X, 3, -5.5);
  add(scene, tbox(0.2, 6, 14, M.cafeWall, 3), X - 8, 3, 0); add(scene, tbox(0.2, 6, 14, M.cafeWall, 3), X + 8, 3, 0);
  // street window on the right wall
  W0.street = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(4, 2.2), M.outside), X + 7.88, 1.9, -1); W0.street.rotation.y = -Math.PI / 2;
  add(scene, tbox(0.16, 0.14, 4.2, M.dark, 1), X + 7.86, 3.05, -1); add(scene, tbox(0.16, 0.14, 4.2, M.dark, 1), X + 7.86, 0.78, -1); add(scene, tbox(0.16, 2.3, 0.12, M.dark, 1), X + 7.86, 1.92, -1);
  // counter + machine + menu
  add(scene, tbox(4.5, 1.05, 0.9, M.counter, 2), X - 3.5, 0.525, -4.4); add(scene, tbox(4.6, 0.08, 1.0, M.tableTop, 2), X - 3.5, 1.09, -4.4);
  add(scene, tbox(0.8, 0.6, 0.5, M.chrome, 1), X - 4.6, 1.43, -4.55); add(scene, tbox(0.5, 0.15, 0.4, M.dark, 1), X - 4.6, 1.2, -4.4);
  for (let i = 0; i < 4; i++) add(scene, cyl(0.12, 0.1, 0.35, [M.gold, M.red, M.leaf, M.carTrim][i], 12), X - 3.4 + i * 0.35, 1.3, -4.6);
  W0.menu = add(scene, new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.65), M.menuM), X - 3.4, 3.1, -5.38);
  for (let i = 0; i < 4; i++) { const lx = X - 4 + i * 2.6; add(scene, cyl(0.01, 0.01, 2.2, M.dark, 4), lx, 4.9, -1.2); add(scene, cone(0.32, 0.3, M.lampShade, 16), lx, 3.7, -1.2); add(scene, sph(0.12, M.lamp, 10), lx, 3.55, -1.2); }
  // tables & chairs
  W0.t1 = table(X + 1.5, -0.6); chair(X + 1.5, -1.35, 0); W0.bumpChair = chair(X + 0.55, 0.15, 0.4); // girl's table + the chair he bumps
  W0.t2 = table(X - 2.2, -2.0); chair(X - 2.2, -2.75, 0); chair(X - 1.4, -1.6, -1.2); // friend's table
  table(X + 4.4, -2.8); chair(X + 4.4, -3.5, 0); chair(X + 5.2, -2.6, -1.3);
  table(X - 5.2, -0.2); chair(X - 5.9, -0.2, 1.4);
  plant(X + 7, -4.6, 1.3); plant(X - 7.2, -4.7, 1.2); plant(X + 6.8, 2.8, 1.0);
  // water bowl (3D): starts on the friend's table, ends on the floor
  W0.bowl = new THREE.Group(); add(W0.bowl, cyl(0.2, 0.15, 0.1, M.bowlM, 20), 0, 0.05, 0); add(W0.bowl, cyl(0.17, 0.17, 0.01, M.water2, 20), 0, 0.095, 0); scene.add(W0.bowl);
}
function buildWorld() {
  buildRoom(); buildCafe();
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
  W0.bowl.position.set(...w.bowlPos);
  W0.bumpChair.position.set(...w.chairPos); W0.bumpChair.rotation.set(0, w.chairRy, w.chairTilt);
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
