// ===== Dunia: latar 2D dilukis + karakter 3D (kamera ortografis agak dari atas) =====
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { AREAS, HOUSES, PLACES, METER, COUNTER, INSIDE, placePos } from './data.js';
import * as P from './paint.js';

export const PCOLORS = [0xd8372b, 0x2f6fd6, 0x23a35a, 0xf2a31b, 0x8e5bd6, 0xe0558f];
const SKINS = [0xf0c9a0, 0xe8b98a, 0xd9a273, 0xc68642, 0xa86a3a];
const SHIRTS = [0xe96d5b, 0x5b8fe9, 0x6cc48a, 0xf4c95d, 0xb084e0, 0xf29e6d, 0x4fb8c4, 0xe7e2d6, 0xd65c8f, 0x7f8c4f, 0xffffff, 0x3d6fb0];
const HAIRS = [0x1b1410, 0x2e1e14, 0x3b2a1e, 0x111111, 0x4a3020];
const PASTEL = [0xd99aa6, 0x86b9d6, 0xb7a6e6, 0xe6cf92, 0x96cfb6, 0xe8a57a, 0x6f9fc0, 0xd893b0, 0xf2f0e6, 0x3d4a5c];
const SARUNG = [0x3e5a8a, 0x6b3b3b, 0x2e5d4b, 0x5a4a7a, 0x7a5a2e];
const THETA = 0.72; // sudut kamera dari horizontal
const INKC = 0x2b1a0e;

const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function M(x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) { _e.set(rx, ry, rz); _q.setFromEuler(_e); return new THREE.Matrix4().compose(_v.set(x, y, z), _q, _s.set(sx, sy, sz)); }
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14);
const SPH = new THREE.IcosahedronGeometry(0.5, 2);
const SPHL = new THREE.IcosahedronGeometry(0.5, 1);
const CONE8 = new THREE.ConeGeometry(0.5, 1, 10);
const _col = new THREE.Color();
class Batch {
  constructor() { this.g = []; }
  add(geo, color, m) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (g.attributes.uv) g.deleteAttribute('uv');
    if (m) g.applyMatrix4(m);
    _col.set(color);
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = _col.r; a[i * 3 + 1] = _col.g; a[i * 3 + 2] = _col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.g.push(g); return this;
  }
  box(w, h, d, c, x, y, z, ry = 0) { return this.add(BOX, c, M(x, y, z, ry, w, h, d)); }
  geo() { const g = mergeGeometries(this.g); this.g = []; return g; }
}
// geometri garis tepi (inverted hull)
function outlineGeo(geo, t) {
  const g = geo.clone(); g.deleteAttribute('color'); g.deleteAttribute('normal');
  const m = mergeVertices(g, 1e-4); m.computeVertexNormals();
  const p = m.attributes.position, n = m.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
  g.dispose(); return m;
}

export function createWorld(canvas) {
  const mobile = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 2 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const maxTex = renderer.capabilities.maxTextureSize;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x3f5a2a);
  const camera = new THREE.OrthographicCamera(-10, 10, 6, -6, 0.1, 200);
  const hemi = new THREE.HemisphereLight(0xfff4e0, 0x6a5a40, 1.6); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe6c0, 1.9); sun.position.set(-6, 12, 8); scene.add(sun);
  const toonGrad = (() => { const d = new Uint8Array([90, 170, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const VC = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonGrad });
  const OUT = new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide });
  const tmats = new Map();
  const tmat = c => { if (!tmats.has(c)) tmats.set(c, new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad })); return tmats.get(c); };
  const flatMats = []; // material lukisan (dikasih warna siang/malam)
  const glowMats = [];

  // ---------- tekstur bantu ----------
  function canvasTex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
  const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(20,14,8,.55)'); gr.addColorStop(1, 'rgba(20,14,8,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return canvasTex(c); })();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const shadowGeo = new THREE.PlaneGeometry(1, 1); shadowGeo.rotateX(-Math.PI / 2);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, 'rgba(255,220,140,1)'); gr.addColorStop(0.35, 'rgba(255,190,90,.45)'); gr.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return canvasTex(c); })();

  // ---------- sprite lukisan ----------
  function sprite(desc, x, z, parent, opts = {}) {
    const u = Math.min(P.SPU, Math.floor(maxTex / Math.max(desc.w, desc.h)));
    const c = document.createElement('canvas'); c.width = Math.ceil(desc.w * u); c.height = Math.ceil(desc.h * u);
    const g = c.getContext('2d'); const glow = [];
    desc.draw(g, c.width, c.height, u, glow);
    const geo = new THREE.PlaneGeometry(desc.w, desc.h); geo.translate(0, desc.h / 2, 0);
    const mat = new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, alphaTest: 0.06, depthWrite: true });
    flatMats.push(mat);
    const m = new THREE.Mesh(geo, mat); m.position.set(x, 0, z); m.rotation.x = -THETA; m.renderOrder = 1;
    parent.add(m);
    if (glow.length) {
      const gc = document.createElement('canvas'); gc.width = c.width; gc.height = c.height;
      P.paintGlow(gc.getContext('2d'), glow);
      const gm = new THREE.MeshBasicMaterial({ map: canvasTex(gc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
      glowMats.push(gm);
      const gmesh = new THREE.Mesh(geo, gm); gmesh.position.set(x, 0.01, z + 0.02); gmesh.rotation.x = -THETA; gmesh.renderOrder = 2; parent.add(gmesh);
      m.userData.glow = gmesh;
    }
    if (opts.fade) m.userData.fade = true;
    return m;
  }

  // ---------- daerah (dibangun pas pertama dikunjungi) ----------
  const areas = {};
  let fontsReady = false;
  const fontP = document.fonts && document.fonts.ready ? document.fonts.ready.then(() => { fontsReady = true; }) : Promise.resolve(fontsReady = true);
  const areaLights = {}; // titik pendaran lampu malam per daerah
  function lampGlow(parent, a, x, y, z, s = 3.2) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    m.position.set(x, y, z); m.rotation.x = -THETA; m.renderOrder = 3; parent.add(m); (areaLights[a] = areaLights[a] || []).push(m);
  }
  function build(a) {
    const A = AREAS[a], grp = new THREE.Group(); grp.visible = false; scene.add(grp);
    const gc = document.createElement('canvas');
    P.paintGround(a, gc);
    const gm = new THREE.MeshBasicMaterial({ map: canvasTex(gc) }); flatMats.push(gm);
    const W = A.x1 - A.x0, D = A.z1 - A.z0;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(W, D), gm); ground.rotation.x = -Math.PI / 2; ground.position.set((A.x0 + A.x1) / 2, 0, (A.z0 + A.z1) / 2); grp.add(ground);
    // tanah luar map (biar nggak kelihatan bolong)
    const out = new THREE.Mesh(new THREE.PlaneGeometry(W + 80, D + 80), new THREE.MeshBasicMaterial({ color: 0x5f8a3e })); flatMats.push(out.material);
    out.rotation.x = -Math.PI / 2; out.position.set((A.x0 + A.x1) / 2, -0.02, (A.z0 + A.z1) / 2); grp.add(out);
    const T = (kind, s, x, z) => sprite(P.spriteTree(kind, s), x, z, grp);
    if (a === 'warung') {
      sprite(P.spriteWarungBack(), 0.7, -7.2, grp);
      const front = sprite(P.spriteWarungFront(), 0.7, -1.75, grp, { fade: true }); areas.front = front;
      sprite(P.spriteMeter(), METER.x, -2.05, grp);
      for (const k of ['rt', 'guru']) sprite(P.spriteHouse(k, HOUSES[k]), HOUSES[k].x, -4.5, grp);
      T('mango', 1.15, -20.4, -0.4); T('mango', 1.1, 20.4, -0.4); T('banana', 1, -8.6, -6); T('banana', 0.9, 9.2, -7.5);
      T('mango', 1.2, -22.5, -7.5); T('mango', 1.3, 22.6, -7); T('mango', 1.1, -9, -9.5);
      for (const x of [-9.1, 9.1]) { sprite(P.spriteLamp(), x, 1.7, grp); lampGlow(grp, a, x + 0.87, 5.0, 1.1 - 0.0, 4.5); }
      lampGlow(grp, a, 0.1, 3.0, -2.5, 3.0);
      sprite(P.spriteFence(5.6), -14.8, 9.95, grp); sprite(P.spriteFence(5.6), 14.8, 9.95, grp);
      T('mango', 1.3, -4, -10); T('mango', 1.2, 6.5, -10.2);
    } else if (a === 'rumah') {
      for (const k of ['haji', 'sri', 'kos']) sprite(P.spriteHouse(k, HOUSES[k]), HOUSES[k].x, -4.5, grp);
      sprite(P.spriteHome(), 5, -4.5, grp);
      sprite(P.spritePos(), -2, 5.4, grp);
      T('mango', 1.2, -11.2, -7.6); T('banana', 1, -1.3, -6.5); T('mango', 1, 10.7, -8); T('banana', 0.9, 22.8, -3);
      for (const x of [-22, -11.5, 0, 11, 23]) T(x % 2 ? 'banana' : 'mango', 1.2, x, -9.6);
      sprite(P.spriteFence(6), 12, 7.6, grp); sprite(P.spriteFence(6), -14, 7.6, grp);
      lampGlow(grp, a, 5, 3.3, -4.0, 4); lampGlow(grp, a, -6, 3.3, -4.0, 3);
    } else if (a === 'pasar') {
      sprite(P.spriteGrosir(), 0, -3.7, grp);
      sprite(P.spriteStall('#2f7fe0', ['#e8463a', '#f2c230', '#5aa845', '#f07a2a'], 9.4, 'SAYUR & BUAH'), -12.8, -4.3, grp);
      sprite(P.spriteStall('#e8463a', ['#f2e2c0', '#d9a06a', '#c0392b'], 9.4, 'IKAN & AYAM'), 12.8, -4.3, grp);
      sprite(P.spriteStall('#f2a31b', ['#6b3e26', '#d98b2b', '#f5e6c0'], 4, 'BUMBU'), -14, 4.3, grp);
      sprite(P.spriteStall('#23a35a', ['#e8463a', '#ffffff', '#f06aa8'], 4, 'JAJANAN'), 14, 4.3, grp);
      T('mango', 1.3, -19.5, -1); T('mango', 1.2, 19.4, 0); for (const x of [-12, 9]) T('banana', 1, x, -8.6);
      lampGlow(grp, a, 0, 4.6, -4, 5);
    } else if (a === 'sawah') {
      sprite(P.spriteMasjid(), 12.5, -4.3, grp);
      sprite(P.spriteGubuk(), -10, -3.5, grp);
      T('mango', 1.4, -18, -6.5); T('banana', 1.1, 4.5, -6); T('mango', 1.2, 20.6, 2); T('banana', 1, 21, 7); T('mango', 1.1, -21.6, -2);
      for (const x of [-17, -4]) T('mango', 1.2, x, -9.4);
      lampGlow(grp, a, 12.5, 2.2, -4.0, 6);
    } else if (a === 'kota') {
      sprite(P.spriteMegamart(), 2, -4.5, grp);
      sprite(P.spriteShop('APOTEK SEHAT', '#23a35a', 'buka 24 jam', 10.4), -14.5, -4.5, grp);
      sprite(P.spriteShop('BAKSO MAS KUMIS', '#c0392b', 'mie ayam · es teh', 8.6), 16.5, -4.5, grp);
      for (const x of [-16, -9, 8, 15]) sprite(P.spriteParked(), x, 3.2, grp);
      for (const x of [-7.5, 11.5]) { sprite(P.spriteLamp(), x, 1.7, grp); lampGlow(grp, a, x + 0.87, 5.0, 1.1, 4.5); }
    }
    areas[a] = { grp, npcs: [], cars: [] };
    setupAmbient(a);
    return areas[a];
  }

  // ---------- Karakter 3D (toon + garis tepi) ----------
  function charGeo(o) {
    const t = new Batch();
    const S = (o.scale || 1) * 1.28;
    t.box(0.54, 0.58, 0.34, o.shirt, 0, 1.08, 0);
    if (o.stripe) t.box(0.55, 0.09, 0.35, o.stripe, 0, 1.18, 0);
    if (o.collar) t.box(0.56, 0.07, 0.36, o.collar, 0, 1.36, 0);
    if (o.apron) t.box(0.44, 0.5, 0.05, o.apron, 0, 1.0, 0.18);
    if (o.dress) t.add(CONE8, o.dress, M(0, 0.64, 0, 0, 0.78, 1.0, 0.62));
    else t.box(0.5, 0.2, 0.32, o.pants, 0, 0.78, 0);
    t.box(0.16, 0.1, 0.16, o.skin, 0, 1.42, 0);
    const hy = 1.78;
    if (o.hat === 'hijab') { t.add(SPH, o.hair, M(0, hy, -0.02, 0, 0.7, 0.74, 0.68)).add(CONE8, o.hair, M(0, 1.44, 0, 0, 0.78, 0.4, 0.62)); t.add(SPH, o.skin, M(0, hy - 0.02, 0.1, 0, 0.46, 0.5, 0.42)); }
    else {
      t.add(SPH, o.skin, M(0, hy, 0, 0, 0.6, 0.62, 0.56));
      if (o.hat === 'peci') t.add(CYL, 0x1a1a1a, M(0, hy + 0.27, -0.01, 0, 0.52, 0.16, 0.5)).add(SPH, o.hair, M(0, hy + 0.08, -0.08, 0, 0.6, 0.42, 0.52));
      else if (o.hat === 'helmet') t.add(SPH, o.hcol, M(0, hy + 0.1, -0.02, 0, 0.7, 0.64, 0.68)).box(0.46, 0.12, 0.05, 0x222222, 0, hy + 0.03, 0.31);
      else if (o.hat === 'cap') t.add(SPH, o.hcol, M(0, hy + 0.12, -0.02, 0, 0.62, 0.44, 0.6)).box(0.38, 0.05, 0.28, o.hcol, 0, hy + 0.13, 0.3);
      else if (o.hat === 'hood') t.add(SPH, o.hcol, M(0, hy + 0.04, -0.04, 0, 0.7, 0.72, 0.68)).box(0.48, 0.14, 0.08, 0x111111, 0, hy - 0.08, 0.26);
      else if (o.hat === 'bun') t.add(SPH, o.hair, M(0, hy + 0.1, -0.06, 0, 0.64, 0.5, 0.6)).add(SPH, o.hair, M(0, hy + 0.14, -0.32, 0, 0.3, 0.3, 0.3));
      else if (o.hat === 'curler') { t.add(SPH, o.hair, M(0, hy + 0.1, -0.06, 0, 0.64, 0.5, 0.6)); for (let i = -1; i <= 1; i++) t.add(CYL, 0xf06aa8, M(i * 0.14, hy + 0.33, -0.02, 0, 0.11, 0.14, 0.11, 0, Math.PI / 2)); }
      else if (o.hat === 'caping') t.add(CONE8, 0xe8c37a, M(0, hy + 0.32, 0, 0, 1.3, 0.34, 1.3)).add(SPH, o.hair, M(0, hy + 0.1, -0.06, 0, 0.62, 0.46, 0.58));
      else if (o.hat === 'long') t.add(SPH, o.hair, M(0, hy + 0.08, -0.08, 0, 0.66, 0.6, 0.6)).box(0.56, 0.5, 0.2, o.hair, 0, hy - 0.25, -0.2);
      else t.add(SPH, o.hair, M(0, hy + 0.1, -0.06, 0, 0.64, 0.46, 0.6));
    }
    const ez = o.hat === 'hijab' ? 0.3 : 0.28;
    if (o.hat !== 'hood') { t.box(0.07, 0.1, 0.03, 0x1a1a1a, -0.11, hy + 0.02, ez).box(0.07, 0.1, 0.03, 0x1a1a1a, 0.11, hy + 0.02, ez); t.box(0.03, 0.03, 0.03, 0xffffff, -0.1, hy + 0.05, ez + 0.02).box(0.03, 0.03, 0.03, 0xffffff, 0.12, hy + 0.05, ez + 0.02); t.box(0.08, 0.05, 0.02, 0xe8857a, -0.17, hy - 0.08, ez - 0.02).box(0.08, 0.05, 0.02, 0xe8857a, 0.17, hy - 0.08, ez - 0.02); t.box(0.1, 0.025, 0.03, 0x7a3a2a, 0, hy - 0.12, ez); }
    else t.box(0.07, 0.07, 0.03, 0xffffff, -0.1, hy + 0.04, 0.32).box(0.07, 0.07, 0.03, 0xffffff, 0.1, hy + 0.04, 0.32);
    if (o.glasses) t.box(0.42, 0.08, 0.03, 0x111111, 0, hy + 0.03, 0.31);
    if (o.sack) t.add(SPHL, 0xb89a6a, M(0, 1.1, -0.34, 0, 0.55, 0.7, 0.4));
    const leg = new Batch().box(0.19, 0.62, 0.21, o.pants, 0, -0.31, 0).box(0.21, 0.1, 0.32, o.shoe || 0x2b2b2b, 0, -0.64, 0.04).geo();
    const arm = new Batch().box(0.15, 0.48, 0.17, o.sleeve || o.shirt, 0, -0.21, 0).add(SPH, o.skin, M(0, -0.5, 0, 0, 0.16, 0.16, 0.16)).geo();
    return { torso: t.geo(), leg, arm, S, sarung: o.sarung };
  }
  const outlineCache = new WeakMap();
  function withOutline(mesh, t = 0.028) {
    let og = outlineCache.get(mesh.geometry);
    if (!og) { og = outlineGeo(mesh.geometry, t); outlineCache.set(mesh.geometry, og); }
    const o = new THREE.Mesh(og, OUT); mesh.add(o); return mesh;
  }
  function makeChar(o, parent) {
    const G = charGeo(o);
    const g = new THREE.Group();
    const torso = withOutline(new THREE.Mesh(G.torso, VC)); g.add(torso);
    const legs = [-0.12, 0.12].map(x => { const m = withOutline(new THREE.Mesh(G.leg, VC)); m.position.set(x, 0.7, 0); g.add(m); return m; });
    if (G.sarung) { const s = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.33, 0.66, 12), tmat(G.sarung))); s.position.y = 0.4; g.add(s); }
    const arms = [-0.35, 0.35].map(x => { const m = withOutline(new THREE.Mesh(G.arm, VC)); m.position.set(x, 1.32, 0); g.add(m); return m; });
    const hold = new THREE.Group(); hold.position.set(0.38, 0.78, 0.16); g.add(hold);
    const sh = new THREE.Mesh(shadowGeo, shadowMat); sh.scale.set(1.1, 1, 0.8); sh.position.y = 0.02;
    const root = new THREE.Group(); root.add(sh); root.add(g); g.scale.setScalar(G.S);
    parent.add(root);
    return { g: root, body: g, legs, arms, hold, ph: Math.random() * 6, x: 0, z: 0, r: 0, init: false, carryKey: '', geos: G };
  }
  function disposeChar(c) { c.g.parent && c.g.parent.remove(c.g); c.geos.torso.dispose(); c.geos.leg.dispose(); c.geos.arm.dispose(); }
  function lookFor(ty, seed) {
    const r = n => { seed = (seed * 9301 + 49297) % 233280; return Math.floor(seed / 233280 * n); };
    const o = { skin: SKINS[r(SKINS.length)], hair: HAIRS[r(HAIRS.length)], shirt: SHIRTS[r(SHIRTS.length)], pants: [0x2b3a55, 0x4a3b2a, 0x3c3c3c, 0x5a4a6a][r(4)] };
    if (ty === 'ibu' || ty === 'rt' || ty === 'rewel') { if (r(10) < 7 || ty === 'rt') { o.hat = 'hijab'; o.hair = PASTEL[r(PASTEL.length)]; } else o.hat = 'bun'; o.dress = [0x7b4b8a, 0x8a5a3a, 0x355c7d, 0x9a6b4a, 0x5a7a4a][r(5)]; o.sleeve = o.shirt; }
    if (ty === 'rewel') { o.hat = 'curler'; o.glasses = true; o.shirt = 0xd65c8f; o.hair = 0x2a1a12; }
    if (ty === 'bapak') { o.hat = r(3) ? 'peci' : null; o.collar = 0xffffff; if (r(2)) o.shirt = 0xf2efe6; if (r(2)) o.sarung = SARUNG[r(SARUNG.length)]; }
    if (ty === 'anak') { o.shirt = 0xffffff; o.pants = 0xc0392b; o.scale = 0.74; o.hat = r(2) ? 'cap' : null; o.hcol = 0xc0392b; o.shoe = 0x111111; }
    if (ty === 'ojol') { o.shirt = 0x1fa34a; o.sleeve = 0x1fa34a; o.hat = 'helmet'; o.hcol = 0x1fa34a; o.pants = 0x22252b; }
    if (ty === 'rt') o.scale = 1.04;
    if (ty === 'thief') { o.shirt = 0x2a2d33; o.sleeve = 0x2a2d33; o.hat = 'hood'; o.hcol = 0x2a2d33; o.pants = 0x1c1e22; o.sack = true; }
    if (ty === 'tani') { o.hat = 'caping'; o.shirt = 0x8a6a4a; o.pants = 0x3a3a2a; }
    if (ty === 'gadis') { o.hat = r(2) ? 'long' : 'hijab'; if (o.hat === 'hijab') o.hair = PASTEL[r(PASTEL.length)]; o.dress = [0x3d6fb0, 0xd65c8f, 0x5a7a4a][r(3)]; }
    return o;
  }
  function animChar(c, x, z, r, moving, dt, t, carrying, faceCam) {
    if (!c.init) { c.x = x; c.z = z; c.init = true; c.r = r; }
    const k = 1 - Math.exp(-dt * 14);
    const dx = x - c.x, dz = z - c.z;
    if (dx * dx + dz * dz > 16) { c.x = x; c.z = z; } else { c.x += dx * k; c.z += dz * k; }
    const target = faceCam ? 0 : r;
    let dr = target - c.r; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2;
    c.r += dr * Math.min(1, dt * 12);
    c.g.position.set(c.x, 0, c.z); c.body.rotation.y = c.r;
    c.amp = (c.amp || 0) + ((moving ? 1 : 0) - (c.amp || 0)) * Math.min(1, dt * 10);
    c.ph += dt * 11 * c.amp;
    const s = Math.sin(c.ph) * 0.7 * c.amp;
    c.legs[0].rotation.x = s; c.legs[1].rotation.x = -s;
    c.arms[0].rotation.x = -s * 0.7; c.arms[1].rotation.x = carrying ? -0.4 : s * 0.7;
    c.body.position.y = Math.abs(Math.sin(c.ph)) * 0.06 * c.amp + (moving ? 0 : Math.sin(t * 2 + c.ph) * 0.01);
  }
  const bagGeo = new Batch().add(SPHL, 0x18191c, M(0, -0.25, 0, 0, 0.4, 0.44, 0.32)).box(0.04, 0.2, 0.04, 0x18191c, -0.08, 0.02, 0).box(0.04, 0.2, 0.04, 0x18191c, 0.08, 0.02, 0).geo();
  function setCarry(c, bag) {
    const key = bag && bag.length ? 'b' : '';
    if (key === c.carryKey) return; c.carryKey = key;
    while (c.hold.children.length) c.hold.remove(c.hold.children[0]);
    if (key) c.hold.add(withOutline(new THREE.Mesh(bagGeo, VC), 0.02));
  }

  // ---------- Kendaraan ----------
  function vehicle(kind, parent) {
    const g = new THREE.Group();
    const wheel = (x, z, r = 0.38) => { const w = new THREE.Mesh(CYL, tmat(0x1d1d1f)); w.scale.set(r * 2, 0.26, r * 2); w.rotation.x = Math.PI / 2; w.position.set(x, r, z); g.add(w); };
    const b = new Batch();
    let len = 4.2;
    if (kind === 'angkot') {
      const c = [0x3fae49, 0x2f7fe0, 0xe0a21b][Math.floor(Math.random() * 3)];
      b.box(4.2, 1.5, 1.8, c, 0, 1.25, 0).box(4.22, 0.25, 1.82, 0xf2e04a, 0, 0.75, 0).box(1.1, 0.95, 1.7, c, 2.5, 0.98, 0);
      b.box(2.8, 0.6, 1.84, 0x2a3a44, -0.5, 1.6, 0).box(0.8, 0.5, 1.62, 0x2a3a44, 2.6, 1.3, 0).box(4.0, 0.12, 1.7, 0xdddddd, -0.1, 2.06, 0);
      b.box(0.1, 0.2, 0.4, 0xfff3c4, 3.06, 0.95, 0.6).box(0.1, 0.2, 0.4, 0xfff3c4, 3.06, 0.95, -0.6);
      wheel(1.9, 0.92); wheel(1.9, -0.92); wheel(-1.4, 0.92); wheel(-1.4, -0.92); len = 5.4;
    } else if (kind === 'pickup') {
      b.box(1.6, 1.4, 1.8, 0x2b2b30, 1.7, 1.1, 0).box(1.4, 0.55, 1.82, 0x384656, 1.75, 1.55, 0).box(3.0, 0.6, 1.9, 0x2b2b30, -0.6, 0.75, 0);
      b.box(3.0, 0.5, 0.08, 0x3a3a40, -0.6, 1.25, 0.95).box(3.0, 0.5, 0.08, 0x3a3a40, -0.6, 1.25, -0.95);
      b.box(1.0, 0.7, 0.9, 0xc49a6c, -1.2, 1.4, 0.3).box(0.9, 0.6, 0.8, 0xc49a6c, -0.2, 1.35, -0.3).box(0.8, 0.5, 0.7, 0xc49a6c, -1.4, 1.3, -0.5);
      wheel(1.6, 0.92); wheel(1.6, -0.92); wheel(-1.3, 0.92); wheel(-1.3, -0.92); len = 4.8;
    } else if (kind === 'car') {
      const c = [0xd7263d, 0xf2f2f2, 0x2a2d33, 0x2f6fd6, 0x9aa0a8][Math.floor(Math.random() * 5)];
      b.box(3.8, 0.7, 1.7, c, 0, 0.75, 0).box(2.1, 0.6, 1.5, 0x2a3a44, -0.3, 1.35, 0).box(2.0, 0.08, 1.52, c, -0.3, 1.68, 0);
      wheel(1.2, 0.85, 0.34); wheel(1.2, -0.85, 0.34); wheel(-1.2, 0.85, 0.34); wheel(-1.2, -0.85, 0.34); len = 4.6;
    } else {
      b.box(1.5, 0.35, 0.35, [0xd7263d, 0x2f6fd6, 0x222222, 0xf2f2f2][Math.floor(Math.random() * 4)], 0, 0.62, 0).box(0.6, 0.12, 0.3, 0x222222, -0.2, 0.86, 0).box(0.12, 0.5, 0.12, 0x555555, 0.6, 0.9, 0);
      wheel(0.6, 0, 0.3); wheel(-0.6, 0, 0.3); len = 2.2;
    }
    g.add(withOutline(new THREE.Mesh(b.geo(), VC), 0.04));
    if (kind === 'motor') {
      const rider = makeChar(lookFor(Math.random() < 0.6 ? 'ojol' : 'bapak', Math.floor(Math.random() * 999)), g); rider.g.position.set(-0.15, 0.1, 0); rider.body.rotation.y = Math.PI / 2; rider.g.children[0].visible = false;
      rider.legs[0].rotation.x = rider.legs[1].rotation.x = -1.3; rider.arms[0].rotation.x = rider.arms[1].rotation.x = -1.2;
    }
    const sh = new THREE.Mesh(shadowGeo, shadowMat); sh.scale.set(len * 1.05, 1, kind === 'motor' ? 0.9 : 2.3); sh.position.y = 0.02; g.add(sh);
    parent.add(g); g.userData.len = len;
    return g;
  }
  function setupAmbient(a) {
    const ar = areas[a], A = AREAS[a];
    if (A.road) {
      const kinds = a === 'kota' ? ['angkot', 'car', 'motor', 'car', 'motor', 'angkot'] : ['angkot', 'motor', 'motor', 'car'];
      kinds.forEach((k, i) => { const dir = i % 2 ? -1 : 1; ar.cars.push({ g: vehicle(k, ar.grp), x: -30 + i * 13 + Math.random() * 6, z: dir > 0 ? 6.4 : 8.3, sp: (k === 'motor' ? 8.5 : 6.2) * (0.85 + Math.random() * 0.3), dir, wait: 0 }); });
    }
    const walk = (ty, x0, x1, z, sp = 1.4) => ar.npcs.push({ c: makeChar(lookFor(ty, Math.floor(Math.random() * 9999)), ar.grp), x0, x1, z, x: x0 + Math.random() * (x1 - x0), dir: Math.random() < 0.5 ? 1 : -1, sp: sp * (0.8 + Math.random() * 0.4), idle: Math.random() * 3 });
    const stand = (ty, x, z, r = 0) => ar.npcs.push({ c: makeChar(lookFor(ty, Math.floor(Math.random() * 9999)), ar.grp), x0: x, x1: x, z, x, dir: 0, sp: 0, idle: 0, r });
    if (a === 'pasar') { walk('ibu', -16, 16, 0.6); walk('bapak', -16, 16, 2.0); walk('ibu', -10, 12, -1.4); walk('gadis', -15, 15, 5.8); stand('bapak', -12.8, -2.6); stand('ibu', 12.8, -2.6); stand('bapak', 2.4, -2.4, -0.4); walk('anak', -6, 6, 7.2, 2.2); }
    if (a === 'kota') { walk('gadis', -20, 20, 0.2); walk('bapak', -20, 20, 2.0); walk('ibu', -18, 18, -1.4); walk('ojol', -20, 20, 3.8, 1.8); walk('gadis', -18, 18, 1.0); }
    if (a === 'sawah') { stand('tani', -14, 3.6); stand('tani', -6, 6.2); walk('tani', -18, 0, 1.6, 0.9); walk('bapak', 8, 18, -1.0, 1.1); }
    if (a === 'rumah') { walk('anak', -8, 8, 1.2, 2.6); walk('anak', -8, 8, 0.4, 2.4); walk('ibu', -20, 20, 2.4); stand('bapak', -2.2, 4.2); }
  }

  // ---------- prop upgrade (3D kecil di warung) ----------
  const upg = {};
  function props() {
    const W = areas.warung.grp;
    const add = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; W.add(o); return o; };
    const mesh = (geo, c, sx, sy, sz, x = 0, y = 0, z = 0) => { const m = withOutline(new THREE.Mesh(geo, tmat(c)), 0.03); m.scale.set(sx, sy, sz); m.position.set(x, y, z); return m; };
    const fan = new THREE.Group(); fan.add(mesh(CYL, 0xdddddd, 0.06, 1.4, 0.06, 0, 0.7, 0)); fan.add(mesh(CYL, 0x2a62c9, 0.5, 0.06, 0.5, 0, 0.04, 0));
    const blades = new THREE.Group(); blades.position.set(0, 1.45, 0.08); for (let i = 0; i < 3; i++) { const p = new THREE.Group(); p.rotation.z = i * 2.094; p.add(mesh(BOX, 0x6fb0e0, 0.14, 0.32, 0.02, 0, 0.16, 0)); blades.add(p); } fan.add(blades); fan.userData.blades = blades;
    upg.kipas = add(fan, 3.4, 0, -3.4, -0.4);
    const kul = new THREE.Group(); kul.add(mesh(BOX, 0xf4f6f8, 0.9, 1.9, 0.8, 0, 0.95, 0)); kul.add(mesh(BOX, 0xbfe6ff, 0.75, 1.5, 0.04, 0, 1.0, 0.42)); for (let r = 0; r < 3; r++) kul.add(mesh(CYL, 0xd7263d, 0.14, 0.3, 0.14, -0.2 + r * 0.2, 0.7 + r * 0.45, 0.3));
    upg.kulkas = add(kul, -4.6, 0, -5.4, 0.3);
    const fr = new THREE.Group(); fr.add(mesh(BOX, 0xf4f6f8, 1.4, 0.9, 0.7, 0, 0.45, 0)); fr.add(mesh(BOX, 0xbfe6ff, 1.3, 0.04, 0.6, 0, 0.92, 0)); upg.freezer = add(fr, 2.2, 0, -5.7);
    const gs = new THREE.Group(); gs.add(mesh(BOX, 0xe0a21b, 1.0, 0.7, 0.7, 0, 0.35, 0)); gs.add(mesh(CYL, 0x333333, 0.1, 0.4, 0.1, 0.3, 0.9, 0)); upg.genset = add(gs, -7.8, 0, -3.2);
    const radio = new THREE.Group(); radio.add(mesh(BOX, 0x3a3a3a, 0.55, 0.3, 0.22)); upg.radio = add(radio, 1.8, 1.5, -2.0);
    const qr = new THREE.Group(); qr.add(mesh(BOX, 0xffffff, 0.34, 0.44, 0.04)); qr.add(mesh(BOX, 0x111111, 0.22, 0.22, 0.05)); upg.qris = add(qr, -2.8, 1.6, -1.9);
    const bike = new THREE.Group(); for (const x of [-0.55, 0.55]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 16), tmat(0x222222)); w.position.set(x, 0.34, 0); bike.add(w); } bike.add(mesh(BOX, 0x1d4fd8, 1.1, 0.07, 0.07, 0, 0.6, 0)); bike.add(mesh(BOX, 0x222222, 0.06, 0.06, 0.5, 0.5, 0.9, 0));
    upg.sepeda = add(bike, 8.6, 0, -2.2, 0.15);
    const cc = new THREE.Group(); cc.add(mesh(BOX, 0xf4f6f8, 0.22, 0.2, 0.42)); upg.cctv = add(cc, 5.0, 3.6, -1.9, -0.5);
    const wf = new THREE.Group(); wf.add(mesh(BOX, 0x222222, 0.42, 0.08, 0.3)); for (const s of [-1, 1]) wf.add(mesh(BOX, 0x222222, 0.03, 0.32, 0.03, s * 0.15, 0.18, -0.1)); upg.wifi = add(wf, -1.2, 1.45, -2.0);
    const et = mesh(BOX, 0xbfe6ff, 1.6, 0.6, 0.6); et.material = new THREE.MeshBasicMaterial({ color: 0xd6f0ff, transparent: true, opacity: 0.4 }); upg.etalase = add(new THREE.Group().add(et), -4.6, 1.6, -2.2);
  }

  // ---------- pool entitas ----------
  const pools = { pl: new Map(), cu: new Map(), th: new Map(), rt: new Map(), dt: new Map(), lk: new Map(), mk: new Map(), bx: new Map() };
  function sync(pool, list, create, update, destroy) {
    const seen = new Set();
    for (const e of list) { seen.add(e.id); let o = pool.get(e.id); if (!o) { o = create(e); pool.set(e.id, o); } update(o, e); }
    for (const [id, o] of pool) if (!seen.has(id)) { destroy(o); pool.delete(id); }
  }
  const root = new THREE.Group(); scene.add(root); // entitas dinamis
  const rm = o => root.remove(o.g || o);
  const ratGeo = new Batch().box(0.36, 0.18, 0.2, 0x6b6f75, 0, 0.1, 0).add(SPHL, 0x6b6f75, M(0.19, 0.13, 0, 0, 0.2, 0.16, 0.18)).box(0.36, 0.03, 0.03, 0xb08080, -0.32, 0.08, 0).geo();
  const dirtGeo = new THREE.CircleGeometry(0.38, 9); dirtGeo.rotateX(-Math.PI / 2);
  const dirtMat = new THREE.MeshBasicMaterial({ color: 0x6e5034, transparent: true, opacity: 0.85 });
  const puddleMat = new THREE.MeshBasicMaterial({ color: 0x7ec3ea, transparent: true, opacity: 0.6 });
  const dropMat = new THREE.MeshBasicMaterial({ color: 0x9fdcff });
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffd43b, transparent: true, opacity: 0.35, depthWrite: false });
  const beamRed = new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.4, depthWrite: false });
  const ringGeo = new THREE.RingGeometry(0.6, 0.85, 28); ringGeo.rotateX(-Math.PI / 2);
  const beamGeo = new THREE.CylinderGeometry(0.45, 0.45, 5, 16, 1, true);
  const boxGeo = new Batch().box(0.6, 0.45, 0.45, 0xc49a6c, 0, 0.22, 0).box(0.62, 0.05, 0.12, 0xe8d9b8, 0, 0.45, 0).geo();

  const RAIN_N = mobile ? 500 : 900;
  const rainPos = new Float32Array(RAIN_N * 6);
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xc6dcff, transparent: true, opacity: 0.55 }));
  rain.frustumCulled = false; rain.visible = false; scene.add(rain);
  const rainSeed = []; for (let i = 0; i < RAIN_N; i++) rainSeed.push([Math.random() * 40 - 20, Math.random() * 14, Math.random() * 30 - 16]);

  // ---------- kamera ----------
  let cur = null;
  function setArea(a) {
    if (cur === a) return;
    if (!areas[a] || !areas[a].grp) build(a);
    if (a === 'warung' && !upg.kipas) props();
    for (const k in areas) if (areas[k] && areas[k].grp) areas[k].grp.visible = k === a;
    cur = a;
    snapCam = true;
  }
  let snapCam = true;
  const camT = new THREE.Vector3(0, 0, 0);
  let zoom = 1, viewH = 12;
  const tint = new THREE.Color(), C = { day: new THREE.Color(1, 1, 1), dusk: new THREE.Color(1, 0.6, 0.42), night: new THREE.Color(0.05, 0.065, 0.16), rain: new THREE.Color(0.55, 0.6, 0.7) };
  let wonApplied = false, lastV = null;

  function update(v, ctx) {
    const { dt, t, me, myId, menu, inside } = ctx;
    lastV = v;
    const a = menu || !me ? 'warung' : (inside ? 'warung' : me.a);
    setArea(a);
    const h = (v ? v.tm : 15.5 * 60) / 60;
    const e = Math.sin(Math.PI * (h - 6) / 12);
    const dayF = THREE.MathUtils.smoothstep(e, -0.15, 0.3);
    const duskF = Math.max(0, 1 - Math.abs(e - 0.12) / 0.28) * (h > 12 ? 1 : 0.4);
    tint.copy(C.night).lerp(C.day, dayF).lerp(C.dusk, duskF * 0.5);
    const raining = v && v.rain;
    if (raining) tint.multiply(C.rain);
    for (const m of flatMats) { if (!m.userData.base) m.userData.base = m.color.clone(); m.color.copy(m.userData.base).multiply(tint); }
    const night = 1 - dayF, power = !v || v.power;
    for (const m of glowMats) m.opacity = Math.min(1, night * 1.2) * (power ? 1 : 0.15);
    for (const m of (areaLights[a] || [])) m.material.opacity = Math.min(1, night * 1.3) * (power || a !== 'warung' ? 0.9 : 0.1);
    hemi.intensity = 0.45 + 1.25 * dayF; sun.intensity = 0.2 + 1.8 * dayF * (raining ? 0.6 : 1);
    hemi.color.copy(tint);

    // kamera
    const portrait = innerWidth < innerHeight;
    let tx, tz, vh;
    if (menu || !me) { tx = Math.sin(t * 0.07) * 4 + 0.7; tz = 0.5; vh = portrait ? 13 : 12; }
    else if (inside) { tx = 0.7; tz = -2.8; vh = portrait ? 12 / (innerWidth / innerHeight) * 0.9 : 9.4; }
    else { tx = me.x; tz = me.z - 2.4; vh = portrait ? 14 / (innerWidth / innerHeight) * 0.75 : 15; }
    const A = AREAS[a], aspect = innerWidth / innerHeight;
    const hw = vh * aspect / 2, hd = vh / 2 / Math.sin(THETA);
    if (!inside && !menu) {
      tx = A.x1 - A.x0 > hw * 2 ? Math.max(A.x0 + hw - 0.5, Math.min(A.x1 - hw + 0.5, tx)) : (A.x0 + A.x1) / 2;
      tz = A.z1 - A.z0 + 4 > hd * 2 ? Math.max(A.z0 - 2 + hd * 0.75, Math.min(A.z1 - hd * 0.85, tz)) : (A.z0 + A.z1) / 2;
    }
    if (snapCam) { camT.set(tx, 0, tz); viewH = vh; snapCam = false; }
    camT.x += (tx - camT.x) * Math.min(1, dt * 6); camT.z += (tz - camT.z) * Math.min(1, dt * 6); viewH += (vh - viewH) * Math.min(1, dt * 5);
    camera.top = viewH / 2; camera.bottom = -viewH / 2; camera.left = -viewH * aspect / 2; camera.right = viewH * aspect / 2; camera.updateProjectionMatrix();
    camera.position.set(camT.x, 1 + Math.sin(THETA) * 40, camT.z + Math.cos(THETA) * 40);
    camera.lookAt(camT.x, 1, camT.z);

    // warung depan: transparan dikit pas jaga di dalam biar kelihatan
    if (areas.front) { const fm = areas.front.material; const target = inside ? 1 : 1; fm.opacity += (target - fm.opacity) * Math.min(1, dt * 8); }
    // NPC & kendaraan ambient
    const ar = areas[a];
    for (const n of ar.npcs) {
      if (n.sp) {
        if (n.idle > 0) { n.idle -= dt; animChar(n.c, n.x, n.z, n.dir > 0 ? Math.PI / 2 : -Math.PI / 2, false, dt, t); continue; }
        n.x += n.dir * n.sp * dt;
        if (n.x > n.x1 || n.x < n.x0) { n.dir *= -1; n.x = Math.max(n.x0, Math.min(n.x1, n.x)); n.idle = 1 + Math.random() * 4; }
        animChar(n.c, n.x, n.z, n.dir > 0 ? Math.PI / 2 : -Math.PI / 2, true, dt, t);
      } else { animChar(n.c, n.x, n.z, n.r || 0, false, dt, t); if (n.c.arms) n.c.arms[1].rotation.x = Math.sin(t * 3 + n.x) * 0.5 - 0.5; }
    }
    for (const c of ar.cars) {
      c.x += c.dir * c.sp * dt;
      if (c.x > 34) c.x = -34; if (c.x < -34) c.x = 34;
      c.g.position.set(c.x, 0, c.z); c.g.rotation.y = c.dir > 0 ? 0 : Math.PI;
    }
    if (!v) { renderer.render(scene, camera); return; }
    if (a === 'warung') {
      for (const kk in upg) upg[kk].visible = !!v.up[kk];
      if (upg.kipas.visible) upg.kipas.userData.blades.rotation.z += dt * (power ? 14 : 0.5);
    }
    if (v.won && !wonApplied) wonApplied = true;

    // entitas: cuma yang ada di daerah ini
    const inW = a === 'warung';
    const insideIdx = {}; let ii = 0;
    for (const p of v.pl) if (p.w) insideIdx[p.id] = ii++;
    const plHere = v.pl.filter(p => (p.w ? 'warung' : (p.id === myId && me ? me.a : p.a)) === a);
    sync(pools.pl, plHere, e => makeChar({ ...lookFor('x', e.c * 37 + 11), shirt: PCOLORS[e.c % PCOLORS.length], stripe: 0xffffff, pants: 0x3a3f55, hat: e.c % 2 ? 'cap' : null, hcol: 0x222222, apron: 0x2a5d8a }, root),
      (c, e) => {
        const local = e.id === myId && me;
        let x, z, mv, r;
        if (e.w) { const i = insideIdx[e.id] || 0; x = COUNTER[i % 2].x + (i > 1 ? 0.9 : 0); z = INSIDE.z; mv = false; r = 0; }
        else { x = local ? me.x : e.x; z = local ? me.z : e.z; mv = local ? me.m : e.m; r = local ? me.r : e.r; }
        animChar(c, x, z, r, mv, dt, t, e.bag && e.bag.length, e.w);
        setCarry(c, e.bag);
      }, disposeChar);
    sync(pools.cu, inW ? v.cu : [], e => makeChar(lookFor(e.ty, e.lk), root), (c, e) => { const wait = e.st === 'slot' || e.st === 'queue'; animChar(c, e.x, e.z, wait ? Math.PI + (e.x > 0 ? 0.5 : -0.5) : (e.r > 0 ? Math.PI / 2 : -Math.PI / 2), e.m, dt, t, false, false); }, disposeChar);
    sync(pools.th, inW ? v.th : [], e => { const c = makeChar(lookFor('thief', 3), root); const ring = new THREE.Mesh(ringGeo, beamRed); ring.position.y = 0.05; c.g.add(ring); return c; },
      (c, e) => { animChar(c, e.x, e.z, e.r > 0 ? Math.PI / 2 : -Math.PI / 2, e.m || e.st === 'run', dt, t, false, false); if (e.st === 'steal') { c.body.rotation.y = Math.PI; c.arms[0].rotation.x = -1.6 + Math.sin(t * 14) * 0.4; } }, disposeChar);
    sync(pools.rt, inW ? v.rt : [], e => { const m = withOutline(new THREE.Mesh(ratGeo, VC), 0.02); root.add(m); return { g: m, x: e.x, z: e.z }; },
      (o, e) => { o.x += (e.x - o.x) * Math.min(1, dt * 10); o.z += (e.z - o.z) * Math.min(1, dt * 10); o.g.position.set(o.x, 0.05 + Math.abs(Math.sin(t * 20)) * 0.03, o.z); o.g.rotation.y = -e.r; }, rm);
    sync(pools.dt, inW ? v.dt : [], e => { const g = new THREE.Group(); const m = new THREE.Mesh(dirtGeo, dirtMat); m.scale.set(1 + (e.id % 3) * 0.2, 1, 0.8 + (e.id % 2) * 0.3); m.rotation.y = e.id; g.add(m);
      for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(BOX, tmat([0xe8d9b8, 0xd7263d, 0x2f7fe0, 0xf2c230][i])); c.scale.set(0.14, 0.04, 0.18); c.position.set(Math.sin(e.id + i * 2) * 0.24, 0.03, Math.cos(e.id * 3 + i) * 0.2); c.rotation.y = i; g.add(c); }
      root.add(g); return { g }; }, (o, e) => o.g.position.set(e.x, 0.02, e.z), rm);
    sync(pools.lk, inW ? v.lk : [], e => { const g = new THREE.Group(); const p = new THREE.Mesh(dirtGeo, puddleMat); p.scale.setScalar(1.2); p.position.y = 0.02; g.add(p);
      const d = new THREE.Mesh(SPHL, dropMat); d.scale.set(0.08, 0.14, 0.08); g.add(d);
      const b = withOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.4, 12), tmat(0x3d7fc2)), 0.03); b.position.y = 0.2; g.add(b);
      root.add(g); return { g, d, b }; }, (o, e) => { o.g.position.set(e.x, 0, e.z); o.b.visible = e.b; o.d.position.y = 3.2 - ((t * 2.2 + e.id) % 1) * 3.0; }, rm);
    sync(pools.bx, inW ? v.bx.map((b, i) => ({ ...b, i })) : [], () => { const m = withOutline(new THREE.Mesh(boxGeo, VC), 0.03); root.add(m); return { g: m }; },
      (o, e) => { o.g.position.set(4.3 + (e.i % 3) * 0.62 - 0.6, Math.floor(e.i / 3) * 0.46, -2.7 - (e.i % 2) * 0.4); o.g.rotation.y = e.id * 0.3; }, rm);
    const marks = [];
    for (const j of v.jobs) if (j.acc && HOUSES[j.h].a === a) marks.push({ id: 'j' + j.id, x: HOUSES[j.h].x, z: -3.2, red: false });
    if (!v.power && a === 'warung') marks.push({ id: 'pw', x: METER.x, z: -1.2, red: true });
    for (const s of v.side) { if (s.done) continue; const p = placePos(s.loc); const hr = v.tm / 60; if (p.a === a && hr >= s.from && hr <= s.to) marks.push({ id: 's' + s.id, x: p.x, z: p.z + 0.6, red: false }); }
    sync(pools.mk, marks, e => { const g = new THREE.Group(); const b = new THREE.Mesh(beamGeo, e.red ? beamRed : beamMat); b.position.y = 2.5; g.add(b); const r = new THREE.Mesh(ringGeo, e.red ? beamRed : beamMat); r.position.y = 0.05; g.add(r); root.add(g); return { g, r }; },
      (o, e) => { o.g.position.set(e.x, 0, e.z); const s = 1 + Math.sin(t * 4) * 0.12; o.r.scale.set(s, 1, s); }, rm);
    // kurir (mobil bak)
    if (!areas.warung.courier) areas.warung.courier = vehicle('pickup', areas.warung.grp);
    const cr = areas.warung.courier;
    if (v.cour >= 0) {
      cr.visible = true;
      const c = v.cour; let x;
      if (c < 3.2) x = -30 + (c / 3.2) * 24; else if (c < 4.8) x = -6; else x = -6 + (c - 4.8) / 3.2 * 34;
      cr.position.set(x, 0, 6.4);
    } else cr.visible = false;
    rain.visible = !!raining;
    if (raining) {
      for (let i = 0; i < RAIN_N; i++) { const s = rainSeed[i]; s[1] -= dt * 18; if (s[1] < 0) s[1] += 14; const x = camT.x + s[0], z = camT.z + s[2], y = s[1]; rainPos.set([x, y, z, x - 0.06, y + 0.7, z], i * 6); }
      rainGeo.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }

  // kendaraan yang lagi nabrak posisi (x,z) di daerah a
  function carHit(a, x, z) {
    const ar = areas[a]; if (!ar) return null;
    for (const c of ar.cars) if (Math.abs(c.x - x) < c.g.userData.len / 2 + 0.25 && Math.abs(c.z - z) < 1.05) return c;
    return null;
  }
  function resize() { renderer.setSize(innerWidth, innerHeight, false); }
  const pv = new THREE.Vector3();
  function project(x, y, z) { pv.set(x, y, z).project(camera); return { x: (pv.x + 1) / 2 * innerWidth, y: (1 - pv.y) / 2 * innerHeight, vis: pv.x > -1.05 && pv.x < 1.05 && pv.y > -1.1 && pv.y < 1.1 }; }
  function entPos(kind, id) { const o = pools[kind].get(id); return o ? { x: o.x !== undefined ? o.x : o.g.position.x, z: o.z !== undefined ? o.z : o.g.position.z, s: o.g.scale ? o.g.scale.x : 1 } : null; }
  resize();
  // repaint setelah font kebuka biar tulisan papan pakai Baloo
  fontP.then(() => { for (const k of Object.keys(areas)) if (areas[k] && areas[k].grp) { scene.remove(areas[k].grp); } for (const k of Object.keys(areas)) delete areas[k]; flatMats.length = 0; glowMats.length = 0; for (const k in areaLights) delete areaLights[k]; for (const k in upg) delete upg[k]; const c = cur; cur = null; if (c) setArea(c); });
  return { update, resize, project, entPos, carHit, setArea, renderer, scene, camera, pools, area: () => cur };
}
