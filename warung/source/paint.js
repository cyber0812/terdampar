// ===== Lukisan 2D: tanah tiap daerah + sprite bangunan (digambar pakai canvas) =====
// Semua digambar prosedural dengan sapuan kuas acak (seed tetap) biar kesannya dilukis.
import { AREAS, HOUSES } from './data.js';

export const INK = '#3b2616';
let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + rnd() * (b - a);
const pickr = a => a[Math.floor(rnd() * a.length)];
export function setSeed(s) { seed = (s % 2147483646) + 1; }

function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
export function shade(h, f) { // f<0 gelap, f>0 terang
  const [r, g, b] = hexToRgb(h);
  const t = f < 0 ? 0 : 255, k = Math.abs(f);
  return `rgb(${Math.round(r + (t - r) * k)},${Math.round(g + (t - g) * k)},${Math.round(b + (t - b) * k)})`;
}
function rgba(h, a) { const [r, g, b] = hexToRgb(h); return `rgba(${r},${g},${b},${a})`; }

// ---------- kuas ----------
function blob(g, x, y, r, col, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function wash(g, x, y, w, h, cols, n, r0, r1, a) {
  for (let i = 0; i < n; i++) blob(g, rr(x, x + w), rr(y, y + h), rr(r0, r1), pickr(cols), a * rr(0.5, 1));
}
function strokes(g, x, y, w, h, cols, n, len, wid, a, ang = 0, jit = 0.6) {
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const px = rr(x, x + w), py = rr(y, y + h), an = ang + rr(-jit, jit), l = len * rr(0.5, 1.2);
    g.strokeStyle = rgba(pickr(cols), a * rr(0.5, 1)); g.lineWidth = wid * rr(0.6, 1.3);
    g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(an) * l * 0.5 + rr(-2, 2), py + Math.sin(an) * l * 0.5 + rr(-2, 2), px + Math.cos(an) * l, py + Math.sin(an) * l); g.stroke();
  }
}
function speck(g, x, y, w, h, cols, n, s, a) {
  for (let i = 0; i < n; i++) { g.fillStyle = rgba(pickr(cols), a * rr(0.4, 1)); const q = s * rr(0.5, 1.5); g.fillRect(rr(x, x + w), rr(y, y + h), q, q); }
}
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function clipRect(g, x, y, w, h, fn) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(); g.restore(); }
function softShadow(g, x, y, w, h, a = 0.35, blur = 18) {
  g.save(); g.shadowColor = `rgba(20,30,10,${a})`; g.shadowBlur = blur; g.shadowOffsetY = 0;
  g.fillStyle = `rgba(20,30,10,${a * 0.6})`; rrect(g, x, y, w, h, Math.min(w, h) / 3); g.fill(); g.restore();
}

// ============ TANAH ============
export const GPU = 40; // px per unit tanah
const GRASS = ['#7fae52', '#8dbb5c', '#6e9f47', '#9cc46a', '#5f8f3e', '#a9c96f'];
const GRASS_D = ['#4f7f33', '#3f6e2a', '#5a8a3a'];
function grass(g, x, y, w, h, dense = 1) {
  g.fillStyle = '#82b057'; g.fillRect(x, y, w, h);
  wash(g, x, y, w, h, GRASS, Math.floor(w * h / 900 * dense), 18, 60, 0.35);
  strokes(g, x, y, w, h, GRASS_D, Math.floor(w * h / 70 * dense), 9, 2.2, 0.45, -1.4, 0.5);
  strokes(g, x, y, w, h, ['#b6d77a', '#c7e38c', '#a3cc6a'], Math.floor(w * h / 120 * dense), 7, 1.8, 0.5, -1.5, 0.5);
  for (let i = 0; i < w * h / 4000; i++) { // bunga liar
    const fx = rr(x, x + w), fy = rr(y, y + h), c = pickr(['#ffffff', '#ffe06a', '#ff9ab8', '#c9a3ff']);
    for (let k = 0; k < 4; k++) { g.fillStyle = c; g.beginPath(); g.arc(fx + Math.cos(k * 1.57) * 2.5, fy + Math.sin(k * 1.57) * 2.5, 2, 0, 7); g.fill(); }
    g.fillStyle = '#e8a21a'; g.beginPath(); g.arc(fx, fy, 1.4, 0, 7); g.fill();
  }
}
function pavers(g, x, y, w, h, base = '#cbb79a', tile = 26) {
  g.fillStyle = base; g.fillRect(x, y, w, h);
  clipRect(g, x, y, w, h, () => {
    for (let r = 0; r * tile * 0.6 < h + tile; r++) for (let c = -1; c * tile < w + tile; c++) {
      const px = x + c * tile + (r % 2) * tile / 2, py = y + r * tile * 0.6;
      g.fillStyle = shade(base, rr(-0.12, 0.1)); rrect(g, px + 1.5, py + 1.5, tile - 3, tile * 0.6 - 3, 3); g.fill();
    }
    wash(g, x, y, w, h, ['#8a7a60', '#e8dcc4', '#9c8a6c'], Math.floor(w * h / 1500), 12, 40, 0.16);
    speck(g, x, y, w, h, ['#5a4a3a', '#ffffff'], Math.floor(w * h / 120), 2, 0.25);
  });
}
function tiles(g, x, y, w, h, a = '#e9d6b8', b = '#d9b48f', t = 30) {
  clipRect(g, x, y, w, h, () => {
    for (let i = 0; i * t < w + t; i++) for (let j = 0; j * t < h + t; j++) { g.fillStyle = shade((i + j) % 2 ? a : b, rr(-0.04, 0.04)); g.fillRect(x + i * t, y + j * t, t - 1.5, t - 1.5); }
    wash(g, x, y, w, h, ['#b08a60', '#fff5e0'], Math.floor(w * h / 2500), 20, 50, 0.12);
  });
}
function asphalt(g, x, y, w, h) {
  g.fillStyle = '#56585e'; g.fillRect(x, y, w, h);
  wash(g, x, y, w, h, ['#45474c', '#6a6c70', '#4c4e53', '#5f5a55'], Math.floor(w * h / 700), 14, 50, 0.3);
  speck(g, x, y, w, h, ['#2e2f33', '#8c8e93', '#a9a49a'], Math.floor(w * h / 18), 2, 0.4);
  // tambalan + retak
  for (let i = 0; i < w / 300; i++) { g.fillStyle = 'rgba(40,40,44,.35)'; rrect(g, rr(x, x + w - 80), rr(y + 10, y + h - 50), rr(40, 110), rr(20, 40), 8); g.fill(); }
  g.strokeStyle = 'rgba(30,30,30,.35)'; g.lineWidth = 1.2;
  for (let i = 0; i < w / 120; i++) { let px = rr(x, x + w), py = rr(y, y + h); g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 5; k++) { px += rr(-12, 12); py += rr(-6, 8); g.lineTo(px, py); } g.stroke(); }
}
function dirt(g, x, y, w, h) {
  g.fillStyle = '#b48c5e'; g.fillRect(x, y, w, h);
  wash(g, x, y, w, h, ['#9c7448', '#c9a476', '#a8835a', '#8a6a44'], Math.floor(w * h / 600), 12, 40, 0.35);
  speck(g, x, y, w, h, ['#6b4f32', '#e2c9a0', '#8a8278'], Math.floor(w * h / 40), 2.5, 0.5);
}
function softEdge(g, x, y, w, h, col, s = 10) { // pinggiran berumput lembut
  strokes(g, x - s, y, s * 2, h, GRASS, h / 2, s, 3, 0.55, 0, 3);
  strokes(g, x + w - s, y, s * 2, h, GRASS, h / 2, s, 3, 0.55, 0, 3);
}
function curb(g, x, y, w, stripes) {
  for (let i = 0; i * 34 < w; i++) { g.fillStyle = stripes ? (i % 2 ? '#2a2b2e' : '#f1efe6') : shade('#bdb6a8', rr(-0.08, 0.05)); g.fillRect(x + i * 34, y - 6, 33, 9); }
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y + 3, w, 4);
}
function roadMarks(g, x, y, w, h, zebra) {
  g.fillStyle = 'rgba(246,244,232,.88)';
  for (let px = x + 20; px < x + w; px += 120) { g.save(); g.translate(px, y + h / 2); g.rotate(rr(-0.01, 0.01)); g.fillRect(0, -3, 60, 6); g.restore(); }
  g.fillStyle = 'rgba(246,244,232,.6)'; g.fillRect(x, y + 8, w, 3); g.fillRect(x, y + h - 11, w, 3);
  if (zebra) { const [zx, zw] = zebra; for (let k = 0; k < zw / 26; k++) { g.fillStyle = 'rgba(246,244,232,.85)'; g.fillRect(zx + k * 26, y + 14, 15, h - 28); } }
}
function drain(g, x, y, w) { g.fillStyle = '#5b5a55'; g.fillRect(x, y, w, 9); for (let px = x; px < x + w; px += 14) { g.fillStyle = '#3d3c38'; g.fillRect(px + 2, y + 2, 10, 5); } }
function puddle(g, x, y, r) { g.save(); g.fillStyle = 'rgba(120,170,200,.35)'; g.beginPath(); g.ellipse(x, y, r, r * 0.45, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x - r * 0.2, y - r * 0.1, r * 0.4, r * 0.12, 0, 3.6, 5.6); g.stroke(); g.restore(); }
function leaves(g, x, y, w, h, n) { for (let i = 0; i < n; i++) { g.save(); g.translate(rr(x, x + w), rr(y, y + h)); g.rotate(rr(0, 6)); g.fillStyle = pickr(['#c98a2e', '#a8642a', '#d9b04a', '#7a8a3a']); g.beginPath(); g.ellipse(0, 0, 5, 2.4, 0, 0, 7); g.fill(); g.restore(); } }
function paddy(g, x, y, w, h) {
  g.fillStyle = '#6a8f6a'; g.fillRect(x, y, w, h);
  wash(g, x, y, w, h, ['#7fa7a0', '#5a8a6a', '#9cc0b0'], w * h / 900, 20, 60, 0.35); // air sawah
  for (let ry = y + 8; ry < y + h - 4; ry += 13) for (let rx = x + 6 + (Math.floor(ry) % 2) * 6; rx < x + w - 4; rx += 12) {
    g.strokeStyle = pickr(['#5e9e34', '#78b440', '#4c8a2c', '#8cc44c']); g.lineWidth = 1.6;
    for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + k * 2.2 + rr(-1, 1), ry - rr(9, 14)); g.stroke(); }
  }
}

// rumus koordinat tanah
function GA(a) { const A = AREAS[a]; return { A, px: x => (x - A.x0) * GPU, pz: z => (z - A.z0) * GPU, W: (A.x1 - A.x0) * GPU, H: (A.z1 - A.z0) * GPU }; }

export function paintGround(a, canvas) {
  const { A, px, pz, W, H } = GA(a);
  canvas.width = Math.round(W); canvas.height = Math.round(H);
  const g = canvas.getContext('2d');
  setSeed(a.length * 977 + a.charCodeAt(0));
  const R = (x0, x1, z0, z1, fn) => fn(g, px(x0), pz(z0), px(x1) - px(x0), pz(z1) - pz(z0));
  grass(g, 0, 0, W, H);
  if (a === 'warung') {
    R(-24, 24, 2.7, 5.25, pavers);                                     // trotoar
    R(-12.5, 12.5, -1.8, 2.8, (g, x, y, w, h) => pavers(g, x, y, w, h, '#d9b98d', 30)); // pelataran warung
    R(-5.6, 7, -9, -1.7, (g, x, y, w, h) => tiles(g, x, y, w, h));        // lantai warung
    R(-10.6, -5.6, -9, -1.8, dirt); R(-10.6, -5.6, -9, -1.8, (g, x, y, w, h) => { leaves(g, x, y, w, h, 30); });
    R(-24, 24, 5.2, 9.4, asphalt); R(-24, 24, 5.2, 9.4, (g, x, y, w, h) => roadMarks(g, x, y, w, h, [px(-3), px(3) - px(-3)]));
    curb(g, 0, pz(5.25), W, true); curb(g, 0, pz(9.42), W, false); drain(g, 0, pz(5.25) - 14, W);
    R(-3, 3, 9.5, 11, dirt);
    R(-19.6, -10.6, -4.6, -1.8, (g, x, y, w, h) => pavers(g, x, y, w, h, '#c9c2b2', 22));
    R(10.6, 19.6, -4.6, -1.8, (g, x, y, w, h) => pavers(g, x, y, w, h, '#c9c2b2', 22));
    R(-24, -3, 9.5, 11, (g, x, y, w, h) => leaves(g, x, y, w, h, 14));
    puddle(g, px(-14), pz(6.4), 30); puddle(g, px(11), pz(8.6), 22);
    g.fillStyle = '#3d3c38'; g.beginPath(); g.ellipse(px(8), pz(7.3), 22, 10, 0, 0, 7); g.fill(); g.strokeStyle = '#6e6c66'; g.lineWidth = 3; g.stroke();
  } else if (a === 'rumah') {
    R(-24, 24, -1.6, 3.2, (g, x, y, w, h) => pavers(g, x, y, w, h, '#c8b394', 24)); // jalan kampung
    for (const k of ['haji', 'sri', 'kos']) { const H2 = HOUSES[k]; R(H2.x - H2.w / 2, H2.x + H2.w / 2, -4.6, -1.6, (g, x, y, w, h) => pavers(g, x, y, w, h, '#cdc6b6', 20)); }
    R(0.6, 9.4, -4.6, -1.6, (g, x, y, w, h) => tiles(g, x, y, w, h, '#e7cfa8', '#c99a6a', 22));
    R(-4.4, 0.4, 3.2, 7.2, dirt);
    R(-24, 24, 3.2, 9, (g, x, y, w, h) => leaves(g, x, y, w, h, 40));
    puddle(g, px(12), pz(1.2), 26);
  } else if (a === 'pasar') {
    R(-20, 20, -8, 9, (g, x, y, w, h) => pavers(g, x, y, w, h, '#bfae92', 28));
    R(-20, 20, -3.8, 9, (g, x, y, w, h) => wash(g, x, y, w, h, ['#8a7a5a', '#6a5a40'], 40, 20, 60, 0.12));
    R(-3, 3, 6, 9, dirt);
    for (let i = 0; i < 6; i++) puddle(g, px(rr(-16, 16)), pz(rr(0, 7)), rr(16, 30));
    R(-20, 20, -3.6, 8, (g, x, y, w, h) => { for (let i = 0; i < 26; i++) { g.save(); g.translate(rr(x, x + w), rr(y, y + h)); g.rotate(rr(0, 6)); g.fillStyle = pickr(['#d93a2e', '#f2c230', '#3fae49', '#e8e2d0', '#f07a2a']); g.fillRect(-4, -2, 8, 4); g.restore(); } });
  } else if (a === 'sawah') {
    R(-22, 22, -9, -1.2, (g, x, y, w, h) => grass(g, x, y, w, h, 1.2));
    R(-22, 6, -0.6, 9, paddy);
    for (let x = -22; x < 6; x += 7) R(x - 0.25, x + 0.25, -0.6, 9, dirt);
    for (let z = -0.6; z < 9; z += 3.2) R(-22, 6, z - 0.22, z + 0.22, dirt);
    R(-3.2, 3.2, -9, 9, dirt); R(-22, 22, -1.6, -0.4, dirt);
    R(6, 22, -1.2, 9, (g, x, y, w, h) => grass(g, x, y, w, h, 1.4));
    R(7.5, 17.5, -4.6, -1.4, (g, x, y, w, h) => tiles(g, x, y, w, h, '#f2efe6', '#d8e8dc', 26));
    R(-14, -6, -3.6, -1.6, dirt);
  } else if (a === 'kota') {
    R(-24, 24, -4.6, 5.25, (g, x, y, w, h) => pavers(g, x, y, w, h, '#c4c0b8', 30));
    R(-6, 10, -4.6, 1.2, (g, x, y, w, h) => tiles(g, x, y, w, h, '#e8e6e0', '#d2d0ca', 34));
    R(-24, 24, 5.2, 9.4, asphalt); R(-24, 24, 5.2, 9.4, (g, x, y, w, h) => roadMarks(g, x, y, w, h, [px(-1), px(4) - px(-1)]));
    curb(g, 0, pz(5.25), W, true); curb(g, 0, pz(9.42), W, false);
    R(-24, 24, 9.5, 11, (g, x, y, w, h) => pavers(g, x, y, w, h, '#c4c0b8', 30));
    for (let x = -18; x < 22; x += 7) { g.fillStyle = '#e8e6e0'; g.fillRect(px(x), pz(2.4), 70, 3); g.fillRect(px(x), pz(2.4), 3, 50); } // parkir
  }
  // gelap tipis di pinggir exit biar ketahuan arah keluar
  for (const e of A.exits) {
    const m = (e.a + e.b) / 2;
    let x, y; if (e.s === 'w') { x = 0; y = pz(m); } else if (e.s === 'e') { x = W; y = pz(m); } else if (e.s === 'n') { x = px(m); y = 0; } else { x = px(m); y = H; }
    blob(g, x, y, 160, '#fff6c8', 0.35);
  }
  // vignette lembut
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,20,10,.22)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  return canvas;
}

// ============ SPRITE ============
// Sprite digambar dari sudut kamera (agak dari atas). u = px per unit, asal (0,0) = tengah bawah.
export const SPU = 72;
function V(g, W, H, u) { return { X: x => W / 2 + x * u, Y: y => H - y * u, L: n => n * u }; }

function roofTiles(g, x0, y0, x1, y1, xr0, xr1, col, rows = 7) { // trapesium atap genteng
  g.save(); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(xr1, y1); g.lineTo(xr0, y1); g.closePath();
  const gr = g.createLinearGradient(0, y1, 0, y0); gr.addColorStop(0, shade(col, -0.25)); gr.addColorStop(1, shade(col, 0.08));
  g.fillStyle = gr; g.fill(); g.clip();
  const hgt = y0 - y1;
  for (let r = 0; r < rows; r++) {
    const yy = y1 + hgt * (r + 1) / rows, t = (r + 1) / rows, xa = xr0 + (x0 - xr0) * t, xb = xr1 + (x1 - xr1) * t;
    const tw = (hgt / rows) * 1.5;
    for (let xx = xa - (r % 2) * tw / 2; xx < xb + tw; xx += tw) {
      const gg = g.createLinearGradient(0, yy - hgt / rows, 0, yy); gg.addColorStop(0, shade(col, -0.15)); gg.addColorStop(0.75, shade(col, 0.12)); gg.addColorStop(1, shade(col, -0.35));
      g.fillStyle = gg; g.beginPath(); g.moveTo(xx, yy - hgt / rows); g.lineTo(xx, yy - 3); g.quadraticCurveTo(xx + tw / 2, yy + 4, xx + tw, yy - 3); g.lineTo(xx + tw, yy - hgt / rows); g.fill();
    }
  }
  wash(g, Math.min(x0, xr0), y1, Math.abs(x1 - x0), hgt, ['#2a1a10', '#ffffff', '#6b4a2a'], 30, 10, 40, 0.1);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 3; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(xr1, y1); g.lineTo(xr0, y1); g.closePath(); g.stroke();
  g.fillStyle = shade(col, -0.35); g.fillRect(xr0 - 4, y1 - 6, xr1 - xr0 + 8, 9); g.strokeRect(xr0 - 4, y1 - 6, xr1 - xr0 + 8, 9); // bubungan
}
function seng(g, x0, y0, x1, y1, xr0, xr1, col = '#a7b0b5') { // atap seng bergelombang
  g.save(); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(xr1, y1); g.lineTo(xr0, y1); g.closePath(); g.fillStyle = col; g.fill(); g.clip();
  for (let x = Math.min(x0, xr0); x < Math.max(x1, xr1); x += 9) { const gg = g.createLinearGradient(x, 0, x + 9, 0); gg.addColorStop(0, shade(col, -0.2)); gg.addColorStop(0.5, shade(col, 0.25)); gg.addColorStop(1, shade(col, -0.2)); g.fillStyle = gg; g.fillRect(x, y1, 9, y0 - y1); }
  wash(g, Math.min(x0, xr0), y1, Math.abs(x1 - x0) + 40, y0 - y1, ['#8a4a24', '#6b3a1a', '#c27a3a'], 26, 10, 36, 0.28); // karat
  g.restore(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(xr1, y1); g.lineTo(xr0, y1); g.closePath(); g.stroke();
}
function plaster(g, x, y, w, h, col) {
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, shade(col, 0.08)); gr.addColorStop(0.85, col); gr.addColorStop(1, shade(col, -0.22));
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  clipRect(g, x, y, w, h, () => { wash(g, x, y, w, h, [shade(col, -0.15).replace('rgb', 'rgb'), '#ffffff'].map(c => c.startsWith('rgb') ? '#8a7a6a' : c), w * h / 2500, 10, 40, 0.12); speck(g, x, y, w, h, ['#6b5a4a'], w * h / 300, 2, 0.15); });
  g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x, y, w, h);
}
function window_(g, x, y, w, h, glow) {
  g.fillStyle = '#6b4a2e'; g.fillRect(x - 5, y - 5, w + 10, h + 10);
  const gr = g.createLinearGradient(x, y, x + w * 0.4, y + h); gr.addColorStop(0, '#d9f0ff'); gr.addColorStop(0.55, '#8fbcd8'); gr.addColorStop(1, '#4f7894');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(x + w * 0.15, y + h); g.lineTo(x + w * 0.45, y); g.lineTo(x + w * 0.6, y); g.lineTo(x + w * 0.3, y + h); g.fill();
  g.fillStyle = '#5a3a22'; g.fillRect(x + w / 2 - 2.5, y, 5, h); g.fillRect(x, y + h * 0.45 - 2, w, 4);
  g.fillStyle = '#e9dcc4'; g.fillRect(x - 8, y + h + 4, w + 16, 7);
  g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(x - 5, y - 5, w + 10, h + 10);
  if (glow) glow.push([x, y, w, h]);
}
function door(g, x, y, w, h, col = '#8a5a33') {
  g.fillStyle = shade(col, -0.3); g.fillRect(x - 5, y - 5, w + 10, h + 5);
  const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, shade(col, 0.1)); gr.addColorStop(1, shade(col, -0.15)); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.strokeStyle = shade(col, -0.35); g.lineWidth = 2;
  for (const [a, b] of [[0.12, 0.08], [0.12, 0.52]]) g.strokeRect(x + w * a, y + h * b, w * 0.76, h * 0.38);
  g.fillStyle = '#e8c24a'; g.beginPath(); g.arc(x + w * 0.82, y + h * 0.55, 3.5, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(x - 5, y - 5, w + 10, h + 5);
}
function bush(g, x, y, r, cols = ['#3f8f3a', '#5aa845', '#2f7a35', '#76bd52']) {
  g.save(); g.shadowColor = 'rgba(20,40,10,.35)'; g.shadowBlur = 10;
  for (let i = 0; i < 9; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(x + rr(-r, r) * 0.9, y - rr(0, r * 0.9), r * rr(0.45, 0.7), 0, 7); g.fill(); }
  g.restore();
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(200,240,140,.35)'; g.beginPath(); g.arc(x + rr(-r, r) * 0.7, y - rr(r * 0.4, r), r * 0.18, 0, 7); g.fill(); }
}
function pot(g, x, y, s) { g.fillStyle = '#b5652e'; g.beginPath(); g.moveTo(x - 10 * s, y - 22 * s); g.lineTo(x + 10 * s, y - 22 * s); g.lineTo(x + 7 * s, y); g.lineTo(x - 7 * s, y); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); bush(g, x, y - 20 * s, 13 * s); }
function textSign(g, x, y, w, h, bg, fg, t1, t2, rot = 0) {
  g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot);
  g.fillStyle = INK; rrect(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 8); g.fill();
  g.fillStyle = bg; rrect(g, -w / 2, -h / 2, w, h, 6); g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = h * (t2 ? 0.52 : 0.7); g.font = `800 ${fs}px "Baloo 2", system-ui, sans-serif`;
  while (g.measureText(t1).width > w * 0.92 && fs > 8) { fs -= 2; g.font = `800 ${fs}px "Baloo 2", system-ui, sans-serif`; }
  g.fillText(t1, 0, t2 ? -h * 0.14 : h * 0.04);
  if (t2) { g.font = `700 ${h * 0.24}px "Baloo 2", system-ui, sans-serif`; g.fillText(t2, 0, h * 0.3); }
  g.restore();
}

// rumah warga (dilihat dari depan, atap kelihatan dari atas)
export function spriteHouse(k, H2) {
  const two = H2.two, w = H2.w, hw = two ? 4.6 : 2.9, hr = 2.4;
  return {
    w: w + 1.6, h: hw + 0.5 + hr + 0.6, draw(g, W, H, u, glow) {
      setSeed(k.charCodeAt(0) * 31 + w * 7);
      const { X, Y, L } = V(g, W, H, u);
      softShadow(g, X(-w / 2), Y(0.3), L(w), L(0.5), 0.4, 16);
      g.fillStyle = '#9c968a'; g.fillRect(X(-w / 2), Y(0.45), L(w), L(0.45)); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(X(-w / 2), Y(0.45), L(w), L(0.45));
      plaster(g, X(-w / 2 + 0.15), Y(0.45 + hw), L(w - 0.3), L(hw), H2.col);
      // bayangan teritis
      const sg = g.createLinearGradient(0, Y(0.45 + hw), 0, Y(0.45 + hw - 0.8)); sg.addColorStop(0, 'rgba(40,20,10,.45)'); sg.addColorStop(1, 'rgba(40,20,10,0)'); g.fillStyle = sg; g.fillRect(X(-w / 2 + 0.15), Y(0.45 + hw), L(w - 0.3), L(0.8));
      door(g, X(-0.55), Y(2.6), L(1.1), L(2.15), pickr(['#8a5a33', '#6b8a4a', '#4a6b8a', '#8a3a33']));
      for (const s of [-1, 1]) window_(g, X(s * (w / 2 - 1.6) - 0.75), Y(2.3), L(1.5), L(1.15), glow);
      if (two) {
        g.fillStyle = '#d8cdb8'; g.fillRect(X(-w / 2 + 0.3), Y(3.25), L(w - 0.6), L(0.25)); g.strokeRect(X(-w / 2 + 0.3), Y(3.25), L(w - 0.6), L(0.25));
        for (const s of [-1, 1]) window_(g, X(s * (w / 2 - 1.8) - 0.7), Y(4.7), L(1.4), L(1.1), glow);
        g.strokeStyle = '#2a2d33'; g.lineWidth = 3; for (let x = -w / 2 + 0.5; x < w / 2 - 0.3; x += 0.28) { g.beginPath(); g.moveTo(X(x), Y(3.3)); g.lineTo(X(x), Y(4.05)); g.stroke(); }
        g.beginPath(); g.moveTo(X(-w / 2 + 0.4), Y(4.05)); g.lineTo(X(w / 2 - 0.4), Y(4.05)); g.stroke();
      }
      // teras kecil
      g.fillStyle = shade(H2.roof, -0.1); g.beginPath(); g.moveTo(X(-1.6), Y(2.95)); g.lineTo(X(1.6), Y(2.95)); g.lineTo(X(1.3), Y(3.35)); g.lineTo(X(-1.3), Y(3.35)); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
      for (const s of [-1.45, 1.45]) { g.fillStyle = '#efe6d2'; g.fillRect(X(s) - 4, Y(2.95), 8, L(2.5)); g.strokeRect(X(s) - 4, Y(2.95), 8, L(2.5)); }
      const top = 0.45 + hw;
      roofTiles(g, X(-w / 2 - 0.7), Y(top), X(w / 2 + 0.7), Y(top + hr), X(-w / 2 + 1.4), X(w / 2 - 1.4), H2.roof, 7);
      if (rnd() < 0.6) { // toren air
        const tx = rr(-w / 2 + 2, w / 2 - 2); g.fillStyle = '#2f5fa8'; rrect(g, X(tx - 0.4), Y(top + hr + 0.5), L(0.8), L(0.9), 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(X(tx - 0.25), Y(top + hr + 0.4), 5, L(0.6));
      }
      bush(g, X(-w / 2 + 0.9), Y(0.5), L(0.55)); bush(g, X(w / 2 - 0.9), Y(0.5), L(0.6));
      pot(g, X(-1.1), Y(0.45), u / 70); pot(g, X(1.1), Y(0.45), u / 70);
      if (k === 'rt') textSign(g, X(w / 2 - 2.4), Y(3.1), L(1.6), L(0.5), '#1f6b4a', '#fff', 'KETUA RT 03', null);
      if (k === 'kos') textSign(g, X(-w / 2 + 0.6), Y(5.6), L(2.2), L(0.55), '#fff4d6', '#7a1a14', 'TERIMA KOS', null, -0.05);
      if (k === 'guru') textSign(g, X(w / 2 - 2.6), Y(3.1), L(1.8), L(0.5), '#2f5fa8', '#fff', 'LES PRIVAT', null);
      if (k === 'sri') textSign(g, X(w / 2 - 2.6), Y(3.1), L(2.0), L(0.5), '#e0558f', '#fff', 'SRI OLSHOP', null);
    },
  };
}
export function spriteHome() {
  const w = 8.8;
  return { w: w + 1.6, h: 6.6, draw(g, W, H, u, glow) {
    setSeed(4242); const { X, Y, L } = V(g, W, H, u);
    softShadow(g, X(-w / 2), Y(0.3), L(w), L(0.5), 0.4, 16);
    g.fillStyle = '#9c968a'; g.fillRect(X(-w / 2), Y(0.45), L(w), L(0.45));
    // dinding papan kayu
    const x0 = X(-w / 2 + 0.15), y0 = Y(3.4), ww = L(w - 0.3), hh = L(2.95);
    for (let i = 0; i * 14 < ww; i++) { g.fillStyle = shade('#c9935a', rr(-0.12, 0.08)); g.fillRect(x0 + i * 14, y0, 13, hh); }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x0, y0, ww, hh);
    door(g, X(-0.55), Y(2.6), L(1.1), L(2.15), '#3f6b4a');
    window_(g, X(-3.2), Y(2.3), L(1.5), L(1.1), glow); window_(g, X(1.8), Y(2.3), L(1.5), L(1.1), glow);
    roofTiles(g, X(-w / 2 - 0.7), Y(3.4), X(w / 2 + 0.7), Y(5.7), X(-w / 2 + 1.4), X(w / 2 - 1.4), '#b5532f', 7);
    textSign(g, X(-1.3), Y(3.9), L(2.6), L(0.55), '#ffcf3a', '#3b2616', 'RUMAH KITA', null);
    // jemuran
    g.strokeStyle = '#555'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(w / 2 - 0.2), Y(2.2)); g.lineTo(X(w / 2 + 0.7), Y(2.0)); g.stroke();
    bush(g, X(-w / 2 + 0.8), Y(0.5), L(0.55)); pot(g, X(-1.1), Y(0.45), u / 70); pot(g, X(1.1), Y(0.45), u / 70);
    // sepeda ontel
    g.strokeStyle = '#2a2d33'; g.lineWidth = 3; for (const dx of [2.6, 3.6]) { g.beginPath(); g.arc(X(dx), Y(0.75), L(0.33), 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(X(2.6), Y(0.75)); g.lineTo(X(3.1), Y(1.2)); g.lineTo(X(3.6), Y(0.75)); g.moveTo(X(3.1), Y(1.2)); g.lineTo(X(3.5), Y(1.35)); g.stroke();
  } };
}

// warung: bagian belakang (rak barang, dinding gedek, atap)
export function spriteWarungBack() {
  const w = 12.8;
  return { w: w + 1, h: 7.6, draw(g, W, H, u, glow) {
    setSeed(777); const { X, Y, L } = V(g, W, H, u);
    // dinding gedek
    const x0 = X(-w / 2), y0 = Y(4.0), ww = L(w), hh = L(4.0);
    g.fillStyle = '#c9a26a'; g.fillRect(x0, y0, ww, hh);
    clipRect(g, x0, y0, ww, hh, () => { for (let i = 0; i < ww / 10; i++) for (let j = 0; j < hh / 10; j++) { g.fillStyle = (i + j) % 2 ? '#b88d55' : '#dbb882'; g.fillRect(x0 + i * 10, y0 + j * 10 + (i % 2) * 5, 10, 5); } wash(g, x0, y0, ww, hh, ['#7a5a32'], 20, 20, 60, 0.15); });
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x0, y0, ww, hh);
    // rak penuh barang
    const PC = ['#e8463a', '#f2c230', '#2f7fe0', '#23a35a', '#f06aa8', '#f2a31b', '#ffffff', '#7a3fb0', '#d98b2b', '#8fd0ff'];
    for (const sx of [-4.4, -1.4, 1.6]) {
      g.fillStyle = '#6f4528'; g.fillRect(X(sx - 1.35), Y(3.5), L(2.7), L(3.2)); g.strokeStyle = INK; g.strokeRect(X(sx - 1.35), Y(3.5), L(2.7), L(3.2));
      for (const sy of [0.75, 1.5, 2.25, 3.0]) {
        g.fillStyle = '#a86f43'; g.fillRect(X(sx - 1.3), Y(sy), L(2.6), 6);
        let x = sx - 1.2;
        while (x < sx + 1.15) {
          const kind = rnd(), c = pickr(PC), bw = kind < 0.4 ? 0.22 : kind < 0.7 ? 0.32 : 0.18, bh = kind < 0.4 ? 0.5 : kind < 0.7 ? 0.38 : 0.55;
          if (kind < 0.4) { g.fillStyle = c; rrect(g, X(x), Y(sy + bh) + 4, L(bw), L(bh) - 4, 6); g.fill(); g.fillStyle = '#fff'; g.fillRect(X(x) + 2, Y(sy + bh * 0.6), L(bw) - 4, 6); }
          else { g.fillStyle = c; g.fillRect(X(x), Y(sy + bh) + 6, L(bw), L(bh) - 6); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(X(x) + 2, Y(sy + bh) + 9, 4, L(bh) - 14); }
          g.strokeStyle = 'rgba(40,20,10,.6)'; g.lineWidth = 1.2; g.strokeRect(X(x), Y(sy + bh) + 6, L(bw), L(bh) - 6);
          x += bw + 0.04;
        }
      }
    }
    // kulkas teh
    const fx = 4.4; g.fillStyle = '#d7263d'; rrect(g, X(fx - 0.6), Y(3.1), L(1.2), L(3.0), 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#cfe8ff'; g.fillRect(X(fx - 0.45), Y(2.7), L(0.9), L(2.2));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { g.fillStyle = pickr(['#d98b2b', '#8fd0ff', '#d7263d', '#23a35a']); g.fillRect(X(fx - 0.38 + c * 0.2), Y(0.95 + r * 0.45) - L(0.32), L(0.13), L(0.32)); }
    g.fillStyle = '#fff'; g.font = `800 ${L(0.24)}px "Baloo 2",sans-serif`; g.textAlign = 'center'; g.fillText('ES TEH', X(fx), Y(2.82));
    glow.push([X(fx - 0.45), Y(2.7), L(0.9), L(2.2), 0.5]);
    // karung beras & gas
    for (let i = 0; i < 3; i++) { g.fillStyle = '#ece3cc'; rrect(g, X(-6 + i * 0.6), Y(0.9), L(0.55), L(0.85), 12); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = '#c0392b'; g.fillRect(X(-5.9 + i * 0.6), Y(0.55), L(0.35), 4); }
    for (let i = 0; i < 3; i++) { g.fillStyle = '#41b35c'; rrect(g, X(5.6 + (i % 2) * 0.45), Y(0.8), L(0.4), L(0.75), 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); }
    // kalender + jam
    g.fillStyle = '#fff'; g.fillRect(X(3.2), Y(3.85), L(0.7), L(0.75)); g.fillStyle = '#d7263d'; g.fillRect(X(3.2), Y(3.85), L(0.7), L(0.2)); g.strokeStyle = INK; g.strokeRect(X(3.2), Y(3.85), L(0.7), L(0.75));
    g.fillStyle = '#fff'; g.beginPath(); g.arc(X(-6.1), Y(3.5), L(0.3), 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(X(-6.1), Y(3.5)); g.lineTo(X(-6.1), Y(3.7)); g.moveTo(X(-6.1), Y(3.5)); g.lineTo(X(-5.95), Y(3.45)); g.stroke();
    // atap seng dari belakang (kelihatan dari atas)
    seng(g, X(-w / 2 - 0.4), Y(4.0), X(w / 2 + 0.4), Y(7.4), X(-w / 2 + 0.2), X(w / 2 - 0.2), '#a7b0b5');
  } };
}
// warung: bagian depan (meja etalase, tiang, terpal, papan nama, pintu samping)
export function spriteWarungFront() {
  const w = 12.8;
  return { w: w + 1, h: 5.4, draw(g, W, H, u, glow) {
    setSeed(888); const { X, Y, L } = V(g, W, H, u);
    const ox = 0.7; // tengah sprite geser (warung x -5.6..7)
    const XX = x => X(x - ox);
    // tiang
    for (const x of [-5.5, 4.6, 6.9]) { g.fillStyle = '#6f4528'; g.fillRect(XX(x) - 8, Y(4.0), 16, L(4.0)); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(XX(x) - 8, Y(4.0), 16, L(4.0)); }
    // meja etalase
    g.fillStyle = '#7a4a2a'; g.fillRect(XX(-5.3), Y(1.15), L(9.8), L(1.15));
    for (let i = 0; i < 9.8 / 0.5; i++) { g.fillStyle = shade('#8a5a33', rr(-0.1, 0.08)); g.fillRect(XX(-5.3 + i * 0.5) + 1, Y(1.1), L(0.48), L(1.05)); }
    g.fillStyle = '#c8642c'; g.fillRect(XX(-5.45), Y(1.3), L(10.1), L(0.16)); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(XX(-5.3), Y(1.15), L(9.8), L(1.15)); g.strokeRect(XX(-5.45), Y(1.3), L(10.1), L(0.16));
    // stiker iklan di meja
    textSign(g, XX(-4.6), Y(0.95), L(1.6), L(0.55), '#e8463a', '#fff', 'MIE SEDAP', null);
    textSign(g, XX(-2.4), Y(0.95), L(1.6), L(0.55), '#2f7fe0', '#fff', 'PULSA', 'token listrik');
    textSign(g, XX(2.2), Y(0.95), L(1.8), L(0.55), '#23a35a', '#fff', 'KOPI ITEM', null);
    // toples kerupuk di meja
    for (const x of [-3.9, -0.2, 3.4]) { g.fillStyle = 'rgba(220,240,255,.55)'; rrect(g, XX(x), Y(2.0), L(0.55), L(0.7), 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.fillStyle = '#f5e6c0'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(XX(x + 0.12 + (k % 3) * 0.15), Y(1.55 + Math.floor(k / 3) * 0.2), L(0.09), 0, 7); g.fill(); } g.fillStyle = '#d7263d'; g.fillRect(XX(x), Y(2.05), L(0.55), L(0.12)); }
    // renceng sachet gantung
    const RC = ['#e6463c', '#f2c230', '#2a62c9', '#23a35a', '#f06aa8', '#ffffff', '#6b3e26'];
    for (let i = 0; i < 9; i++) { const x = -5.1 + i * 0.32; for (let j = 0; j < 4; j++) { g.fillStyle = RC[(i + j) % RC.length]; g.fillRect(XX(x), Y(3.75 - j * 0.24), L(0.22), L(0.2)); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1; g.strokeRect(XX(x), Y(3.75 - j * 0.24), L(0.22), L(0.2)); } }
    for (let i = 0; i < 6; i++) { const x = 2.6 + i * 0.32; for (let j = 0; j < 4; j++) { g.fillStyle = RC[(i * 2 + j) % RC.length]; g.fillRect(XX(x), Y(3.75 - j * 0.24), L(0.22), L(0.2)); } }
    // pintu samping
    door(g, XX(5.15), Y(2.6), L(1.3), L(2.2), '#3f6b8a');
    textSign(g, XX(5.2), Y(2.95), L(1.2), L(0.34), '#ffcf3a', '#3b2616', 'MASUK', null);
    // terpal/teritis depan
    g.fillStyle = '#c0392b';
    const ty = 4.05;
    g.beginPath(); g.moveTo(XX(-6), Y(ty)); g.lineTo(XX(7.3), Y(ty)); g.lineTo(XX(7.1), Y(ty + 0.75)); g.lineTo(XX(-5.8), Y(ty + 0.75)); g.closePath(); g.fill();
    for (let i = 0; i < 13.3 / 0.6; i++) { if (i % 2) continue; g.fillStyle = '#f6efe0'; g.beginPath(); g.moveTo(XX(-6 + i * 0.6), Y(ty)); g.lineTo(XX(-5.4 + i * 0.6), Y(ty)); g.lineTo(XX(-5.4 + i * 0.6), Y(ty + 0.75)); g.lineTo(XX(-6 + i * 0.6), Y(ty + 0.75)); g.fill(); }
    for (let i = 0; i < 13.3 / 0.6; i++) { g.fillStyle = i % 2 ? '#c0392b' : '#f6efe0'; g.beginPath(); g.arc(XX(-5.7 + i * 0.6), Y(ty), L(0.3), 0, Math.PI); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(XX(-6), Y(ty + 0.75), L(13.3), L(0.75));
    // papan nama besar
    textSign(g, XX(-2.6), Y(5.3), L(5.2), L(0.95), '#ffcf3a', '#9b1c12', 'WARUNG KOMPAK', 'sedia sembako · pulsa · token');
    glow.push([XX(-2.6), Y(5.3), L(5.2), L(0.95), 0.6]);
    // bohlam
    g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.moveTo(XX(-0.6), Y(4.05)); g.lineTo(XX(-0.6), Y(3.45)); g.stroke();
    g.fillStyle = '#fff6d6'; g.beginPath(); g.arc(XX(-0.6), Y(3.35), L(0.12), 0, 7); g.fill(); g.stroke();
    glow.push([XX(-0.6) - L(0.5), Y(3.35) - L(0.5), L(1), L(1), 1, 'r']);
  } };
}
export function spriteMeter() {
  return { w: 1.0, h: 2.6, draw(g, W, H, u) {
    const { X, Y, L } = V(g, W, H, u);
    g.fillStyle = '#7a8088'; g.fillRect(X(-0.12), Y(2.2), L(0.24), L(2.2)); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(X(-0.12), Y(2.2), L(0.24), L(2.2));
    g.fillStyle = '#c4ccd4'; rrect(g, X(-0.35), Y(2.3), L(0.7), L(0.8), 6); g.fill(); g.stroke();
    g.fillStyle = '#222'; g.fillRect(X(-0.22), Y(2.15), L(0.44), L(0.18));
    g.fillStyle = '#1f6fd6'; g.font = `800 ${L(0.13)}px sans-serif`; g.textAlign = 'center'; g.fillText('PLN', X(0), Y(1.65));
  } };
}
export function spriteTree(kind = 'mango', s = 1) {
  return { w: 4.4 * s, h: 6.2 * s, draw(g, W, H, u) {
    setSeed(Math.floor(s * 1000) + kind.length * 13); const { X, Y, L } = V(g, W, H, u);
    softShadow(g, X(-1.4 * s), Y(0.25), L(2.8 * s), L(0.4), 0.45, 14);
    if (kind === 'banana') {
      g.fillStyle = '#7a8f3a'; g.fillRect(X(-0.18 * s), Y(3.2 * s), L(0.36 * s), L(3.2 * s)); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(X(-0.18 * s), Y(3.2 * s), L(0.36 * s), L(3.2 * s));
      for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.45; g.save(); g.translate(X(0), Y(3.2 * s)); g.rotate(a); g.fillStyle = i % 2 ? '#4f9a3a' : '#6cb446'; g.beginPath(); g.ellipse(L(1.2 * s), 0, L(1.25 * s), L(0.32 * s), 0, 0, 7); g.fill(); g.strokeStyle = '#2f5f22'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(L(2.3 * s), 0); g.stroke(); g.restore(); }
      return;
    }
    // batang
    g.fillStyle = '#6b4f35'; g.beginPath(); g.moveTo(X(-0.32 * s), Y(0)); g.quadraticCurveTo(X(-0.1 * s), Y(1.5 * s), X(-0.22 * s), Y(2.8 * s)); g.lineTo(X(0.22 * s), Y(2.8 * s)); g.quadraticCurveTo(X(0.12 * s), Y(1.5 * s), X(0.32 * s), Y(0)); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.5; g.stroke();
    // tajuk berlapis
    const cols = kind === 'mango' ? ['#2f6f2e', '#3f8f3a', '#5aa845', '#2a5f2a'] : ['#2f7a35', '#4f9a3a', '#6cb446'];
    g.save(); g.shadowColor = 'rgba(10,30,10,.4)'; g.shadowBlur = 14;
    for (let i = 0; i < 22; i++) { const a = rnd() * Math.PI * 2, r = rr(0, 1.4 * s); g.fillStyle = pickr(cols); g.beginPath(); g.arc(X(Math.cos(a) * r), Y(4.0 * s + Math.sin(a) * r * 0.75), L(rr(0.6, 0.95) * s), 0, 7); g.fill(); }
    g.restore();
    for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(190,230,120,.4)'; g.beginPath(); g.arc(X(rr(-1.2, 1.0) * s), Y(rr(4.2, 5.4) * s), L(0.16 * s), 0, 7); g.fill(); }
    if (kind === 'mango') for (let i = 0; i < 6; i++) { g.fillStyle = '#e8b030'; g.beginPath(); g.ellipse(X(rr(-1.2, 1.2) * s), Y(rr(3.2, 4.4) * s), L(0.13), L(0.18), 0, 0, 7); g.fill(); }
  } };
}
export function spriteLamp() {
  return { w: 2.2, h: 6.4, draw(g, W, H, u, glow) {
    const { X, Y, L } = V(g, W, H, u);
    g.fillStyle = '#5b6168'; g.fillRect(X(-0.09), Y(6.0), L(0.18), L(6.0)); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(X(-0.09), Y(6.0), L(0.18), L(6.0));
    g.beginPath(); g.moveTo(X(0), Y(5.9)); g.quadraticCurveTo(X(0.5), Y(6.3), X(0.9), Y(5.9)); g.lineWidth = 6; g.strokeStyle = '#5b6168'; g.stroke();
    g.fillStyle = '#3a3f45'; g.beginPath(); g.moveTo(X(0.6), Y(5.95)); g.lineTo(X(1.15), Y(5.95)); g.lineTo(X(1.0), Y(5.75)); g.lineTo(X(0.75), Y(5.75)); g.fill();
    g.fillStyle = '#fff6d6'; g.fillRect(X(0.75), Y(5.75), L(0.25), 5);
    glow.push([X(0.87) - L(1.1), Y(5.7) - L(1.1), L(2.2), L(2.2), 1, 'r']);
    // poster tempel
    g.fillStyle = '#ffe06a'; g.fillRect(X(-0.2), Y(2.4), L(0.4), L(0.5)); g.fillStyle = '#c0392b'; g.fillRect(X(-0.15), Y(2.3), L(0.3), 4);
  } };
}
export function spriteMasjid() {
  const w = 10;
  return { w: w + 2.4, h: 9.4, draw(g, W, H, u, glow) {
    setSeed(99); const { X, Y, L } = V(g, W, H, u);
    softShadow(g, X(-w / 2), Y(0.3), L(w), L(0.5), 0.4, 16);
    g.fillStyle = '#d9d2c2'; g.fillRect(X(-w / 2 - 0.3), Y(0.5), L(w + 0.6), L(0.5)); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(X(-w / 2 - 0.3), Y(0.5), L(w + 0.6), L(0.5));
    plaster(g, X(-w / 2), Y(4.1), L(w), L(3.6), '#f6f2e6');
    g.fillStyle = '#23935a'; g.fillRect(X(-w / 2 - 0.2), Y(4.45), L(w + 0.4), L(0.4)); g.strokeRect(X(-w / 2 - 0.2), Y(4.45), L(w + 0.4), L(0.4));
    for (let i = -3; i <= 3; i += 1.5) { g.fillStyle = '#1f7a4a'; g.beginPath(); g.moveTo(X(i - 0.5), Y(0.6)); g.lineTo(X(i - 0.5), Y(2.4)); g.arc(X(i), Y(2.4), L(0.5), Math.PI, 0); g.lineTo(X(i + 0.5), Y(0.6)); g.fill(); g.stroke(); glow.push([X(i - 0.4), Y(2.6), L(0.8), L(1.6), 0.6]); }
    // kubah
    const gr = g.createRadialGradient(X(-0.8), Y(6.6), L(0.3), X(0), Y(5.6), L(2.8)); gr.addColorStop(0, '#5fd08e'); gr.addColorStop(1, '#1b7a45');
    g.fillStyle = gr; g.beginPath(); g.moveTo(X(-2.6), Y(4.85)); g.bezierCurveTo(X(-2.8), Y(6.8), X(-0.8), Y(7.6), X(0), Y(7.9)); g.bezierCurveTo(X(0.8), Y(7.6), X(2.8), Y(6.8), X(2.6), Y(4.85)); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#d4af37'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(0), Y(7.9)); g.lineTo(X(0), Y(8.6)); g.stroke();
    g.fillStyle = '#d4af37'; g.beginPath(); g.arc(X(0.12), Y(8.75), L(0.22), 0.6, 5.7); g.fill();
    // menara
    const mx = w / 2 + 0.6;
    plaster(g, X(mx - 0.5), Y(7.0), L(1.0), L(6.5), '#f6f2e6');
    g.fillStyle = '#23935a'; g.fillRect(X(mx - 0.7), Y(5.6), L(1.4), L(0.25)); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(X(mx - 0.7), Y(5.6), L(1.4), L(0.25));
    g.fillStyle = '#1b7a45'; g.beginPath(); g.moveTo(X(mx - 0.55), Y(7.0)); g.quadraticCurveTo(X(mx), Y(8.6), X(mx + 0.55), Y(7.0)); g.fill(); g.stroke();
    // papan nama
    textSign(g, X(-2.4), Y(3.95), L(4.8), L(0.6), '#1f7a4a', '#fff', 'MASJID AL-IKHLAS', null);
    bush(g, X(-w / 2 + 0.6), Y(0.5), L(0.6)); bush(g, X(w / 2 - 0.6), Y(0.5), L(0.6));
  } };
}
export function spriteMegamart() {
  const w = 15.6;
  return { w: w + 0.8, h: 7.2, draw(g, W, H, u, glow) {
    setSeed(1234); const { X, Y, L } = V(g, W, H, u);
    softShadow(g, X(-w / 2), Y(0.3), L(w), L(0.5), 0.4, 16);
    plaster(g, X(-w / 2), Y(5.2), L(w), L(5.0), '#f4f6f8');
    // kaca depan
    const gx = X(-w / 2 + 0.6), gy = Y(3.6), gw = L(w - 1.2), gh = L(3.3);
    const gr = g.createLinearGradient(gx, gy, gx + gw * 0.3, gy + gh); gr.addColorStop(0, '#e0f4ff'); gr.addColorStop(1, '#6fa8c8'); g.fillStyle = gr; g.fillRect(gx, gy, gw, gh);
    for (let i = 0; i < 8; i++) { g.fillStyle = pickr(['#e8463a', '#f2c230', '#2f7fe0', '#23a35a']); g.fillRect(gx + 20 + i * gw / 8, gy + gh * 0.45, gw / 10, gh * 0.4); } // rak dalam
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(gx + i * gw / 4 + 20, gy + gh); g.lineTo(gx + i * gw / 4 + 70, gy); g.lineTo(gx + i * gw / 4 + 100, gy); g.lineTo(gx + i * gw / 4 + 50, gy + gh); g.fill(); }
    g.strokeStyle = '#9aa0a8'; g.lineWidth = 5; for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(gx + i * gw / 6, gy); g.lineTo(gx + i * gw / 6, gy + gh); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(gx, gy, gw, gh);
    glow.push([gx, gy, gw, gh, 0.55]);
    // pita merah & papan
    g.fillStyle = '#e23b3b'; g.fillRect(X(-w / 2 - 0.2), Y(4.1), L(w + 0.4), L(0.4)); g.strokeRect(X(-w / 2 - 0.2), Y(4.1), L(w + 0.4), L(0.4));
    g.fillStyle = '#1d4fd8'; g.fillRect(X(-w / 2 - 0.3), Y(5.6), L(w + 0.6), L(1.5)); g.strokeRect(X(-w / 2 - 0.3), Y(5.6), L(w + 0.6), L(1.5));
    g.fillStyle = '#ffd400'; g.fillRect(X(-w / 2 - 0.3), Y(4.25), L(w + 0.6), L(0.15));
    textSign(g, X(-3.4), Y(5.45), L(6.8), L(1.1), '#1d4fd8', '#ffffff', 'MEGAMART', null);
    glow.push([X(-3.4), Y(5.45), L(6.8), L(1.1), 0.9]);
    textSign(g, X(w / 2 - 3.2), Y(3.3), L(2.4), L(0.9), '#ffd400', '#e23b3b', 'PROMO!', 'diskon 50%', 0.06);
    // troli
    g.strokeStyle = '#8a9099'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { const x = -w / 2 + 1 + i * 0.35; g.strokeRect(X(x), Y(1.2), L(0.9), L(0.6)); }
  } };
}
export function spriteShop(name, col, sub, w = 9) {
  return { w: w + 0.8, h: 6.4, draw(g, W, H, u, glow) {
    setSeed(name.length * 71); const { X, Y, L } = V(g, W, H, u);
    softShadow(g, X(-w / 2), Y(0.3), L(w), L(0.5), 0.4, 16);
    plaster(g, X(-w / 2), Y(4.6), L(w), L(4.4), pickr(['#efe3cf', '#e2ecef', '#f3e0e0']));
    // rolling door setengah
    g.fillStyle = '#b9c0c6'; g.fillRect(X(-w / 2 + 0.8), Y(3.4), L(w - 1.6), L(1.2));
    for (let y = 3.4; y > 2.2; y -= 0.12) { g.fillStyle = 'rgba(80,90,100,.35)'; g.fillRect(X(-w / 2 + 0.8), Y(y), L(w - 1.6), 2); }
    g.fillStyle = '#2a2d33'; g.fillRect(X(-w / 2 + 0.8), Y(2.2), L(w - 1.6), L(2.0));
    for (let i = 0; i < 6; i++) { g.fillStyle = pickr(['#e8463a', '#f2c230', '#2f7fe0', '#fff', '#23a35a']); g.fillRect(X(-w / 2 + 1.2 + i * (w - 2.4) / 6), Y(1.6), L(0.6), L(0.9)); }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(X(-w / 2 + 0.8), Y(3.4), L(w - 1.6), L(3.2));
    glow.push([X(-w / 2 + 0.8), Y(2.2), L(w - 1.6), L(2.0), 0.5]);
    textSign(g, X(-w / 2 + 0.7), Y(4.45), L(w - 1.4), L(0.9), col, '#fff', name, sub);
    glow.push([X(-w / 2 + 0.7), Y(4.45), L(w - 1.4), L(0.9), 0.6]);
    // AC outdoor
    g.fillStyle = '#e8eaec'; g.fillRect(X(w / 2 - 1.6), Y(4.0), L(1.1), L(0.6)); g.strokeRect(X(w / 2 - 1.6), Y(4.0), L(1.1), L(0.6)); g.beginPath(); g.arc(X(w / 2 - 1.05), Y(3.7), L(0.2), 0, 7); g.stroke();
  } };
}
export function spriteStall(col, goods, w = 9, label) {
  return { w: w + 0.8, h: 4.6, draw(g, W, H, u) {
    setSeed(w * 101 + col.length); const { X, Y, L } = V(g, W, H, u);
    softShadow(g, X(-w / 2), Y(0.3), L(w), L(0.5), 0.35, 14);
    // meja lapak
    g.fillStyle = '#8a5a33'; g.fillRect(X(-w / 2 + 0.2), Y(1.0), L(w - 0.4), L(1.0)); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(X(-w / 2 + 0.2), Y(1.0), L(w - 0.4), L(1.0));
    for (let x = -w / 2 + 0.4; x < w / 2 - 0.5; x += 0.55) {
      const c = pickr(goods);
      g.fillStyle = '#d9b47a'; g.beginPath(); g.ellipse(X(x + 0.25), Y(1.05), L(0.28), L(0.1), 0, 0, 7); g.fill();
      for (let k = 0; k < 5; k++) { g.fillStyle = shade(c, rr(-0.15, 0.15)); g.beginPath(); g.arc(X(x + 0.1 + (k % 3) * 0.14), Y(1.15 + Math.floor(k / 3) * 0.14), L(0.1), 0, 7); g.fill(); }
    }
    for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) { g.fillStyle = '#6f4528'; g.fillRect(X(x) - 5, Y(3.3), 10, L(3.3)); }
    // terpal
    g.fillStyle = col; g.beginPath(); g.moveTo(X(-w / 2 - 0.3), Y(3.1)); g.lineTo(X(w / 2 + 0.3), Y(3.1)); g.lineTo(X(w / 2), Y(4.3)); g.lineTo(X(-w / 2), Y(4.3)); g.closePath(); g.fill();
    for (let x = -w / 2; x < w / 2; x += 0.9) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(X(x), Y(4.3), L(0.45), L(1.2)); }
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(X(-w / 2 - 0.3), Y(3.1)); g.lineTo(X(w / 2 + 0.3), Y(3.1)); g.lineTo(X(w / 2), Y(4.3)); g.lineTo(X(-w / 2), Y(4.3)); g.closePath(); g.stroke();
    for (let x = -w / 2 - 0.3; x < w / 2 + 0.3; x += 0.6) { g.fillStyle = shade(col, -0.2); g.beginPath(); g.arc(X(x + 0.3), Y(3.1), L(0.3), 0, Math.PI); g.fill(); }
    if (label) textSign(g, X(-1.6), Y(3.95), L(3.2), L(0.6), '#fff4d6', '#3b2616', label, null);
  } };
}
export function spriteGrosir() {
  const w = 10.4;
  return { w: w + 1, h: 6.8, draw(g, W, H, u, glow) {
    setSeed(55); const { X, Y, L } = V(g, W, H, u);
    softShadow(g, X(-w / 2), Y(0.3), L(w), L(0.5), 0.4, 16);
    plaster(g, X(-w / 2), Y(4.2), L(w), L(4.2), '#e9dfc9');
    g.fillStyle = '#3a2f26'; g.fillRect(X(-w / 2 + 0.6), Y(3.4), L(w - 1.2), L(3.4));
    // tumpukan kardus & karung
    for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) { const x = -w / 2 + 0.8 + c * 0.88, y = 0.15 + r * 0.75; if (rnd() < 0.15) continue; g.fillStyle = shade('#c49a6c', rr(-0.15, 0.1)); g.fillRect(X(x), Y(y + 0.7), L(0.82), L(0.7)); g.strokeStyle = '#6b4a2a'; g.lineWidth = 1.5; g.strokeRect(X(x), Y(y + 0.7), L(0.82), L(0.7)); g.fillStyle = pickr(['#e8463a', '#2f7fe0', '#23a35a', '#f2c230']); g.fillRect(X(x + 0.2), Y(y + 0.45), L(0.4), L(0.2)); }
    g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(X(-w / 2 + 0.6), Y(3.4), L(w - 1.2), L(3.4));
    seng(g, X(-w / 2 - 0.5), Y(4.2), X(w / 2 + 0.5), Y(6.6), X(-w / 2 + 0.4), X(w / 2 - 0.4), '#9fb0a8');
    textSign(g, X(-3.6), Y(5.2), L(7.2), L(0.95), '#c0392b', '#ffe06a', 'AGEN GROSIR KOH AHAN', 'harga grosir · langsung antar');
    glow.push([X(-3.6), Y(5.2), L(7.2), L(0.95), 0.6]);
  } };
}
export function spriteGubuk() {
  return { w: 5.6, h: 4.8, draw(g, W, H, u) {
    setSeed(321); const { X, Y, L } = V(g, W, H, u);
    softShadow(g, X(-2.2), Y(0.3), L(4.4), L(0.4), 0.4, 14);
    for (const x of [-2, 2]) { g.fillStyle = '#7a5634'; g.fillRect(X(x) - 6, Y(2.6), 12, L(2.6)); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(X(x) - 6, Y(2.6), 12, L(2.6)); }
    g.fillStyle = '#9a7444'; g.fillRect(X(-2.3), Y(1.1), L(4.6), L(0.3)); g.strokeRect(X(-2.3), Y(1.1), L(4.6), L(0.3));
    // atap jerami
    g.fillStyle = '#d9b15c'; g.beginPath(); g.moveTo(X(-2.8), Y(2.6)); g.lineTo(X(2.8), Y(2.6)); g.lineTo(X(0), Y(4.6)); g.closePath(); g.fill(); g.stroke();
    strokes(g, X(-2.6), Y(4.4), L(5.2), L(1.8), ['#b8903c', '#f0d080', '#a07a30'], 160, 18, 2, 0.6, Math.PI / 2, 0.3);
    // caping & cangkul
    g.fillStyle = '#e8c37a'; g.beginPath(); g.moveTo(X(-1), Y(1.45)); g.lineTo(X(-0.2), Y(1.45)); g.lineTo(X(-0.6), Y(1.75)); g.fill(); g.stroke();
    g.strokeStyle = '#6b4a2b'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(1.2), Y(1.4)); g.lineTo(X(1.9), Y(2.4)); g.stroke();
  } };
}
export function spritePos() {
  return { w: 3.6, h: 3.8, draw(g, W, H, u) {
    setSeed(77); const { X, Y, L } = V(g, W, H, u);
    softShadow(g, X(-1.4), Y(0.3), L(2.8), L(0.4), 0.4, 14);
    g.fillStyle = '#8a6a40'; g.fillRect(X(-1.4), Y(0.9), L(2.8), L(0.4)); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(X(-1.4), Y(0.9), L(2.8), L(0.4));
    for (const x of [-1.3, 1.3]) { g.fillStyle = '#6b4f2e'; g.fillRect(X(x) - 5, Y(2.4), 10, L(2.4)); }
    g.fillStyle = '#9a7a4a'; g.beginPath(); g.moveTo(X(-1.7), Y(2.3)); g.lineTo(X(1.7), Y(2.3)); g.lineTo(X(1.2), Y(3.4)); g.lineTo(X(-1.2), Y(3.4)); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#7a5030'; g.fillRect(X(0.9), Y(2.2), L(0.25), L(0.8)); g.strokeRect(X(0.9), Y(2.2), L(0.25), L(0.8)); // kentongan
    textSign(g, X(-1.0), Y(3.15), L(2.0), L(0.45), '#fff4d6', '#3b2616', 'POS RONDA', null);
  } };
}
export function spriteFence(w, col = '#eee3cf') {
  return { w: w + 0.2, h: 1.7, draw(g, W, H, u) {
    const { X, Y, L } = V(g, W, H, u);
    for (let x = -w / 2; x <= w / 2 + 0.01; x += 1.5) { g.fillStyle = '#e4d6bd'; g.fillRect(X(x) - 8, Y(1.5), 16, L(1.5)); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(X(x) - 8, Y(1.5), 16, L(1.5)); }
    for (let x = -w / 2; x < w / 2 - 0.01; x += 1.5) { g.fillStyle = col; g.fillRect(X(x), Y(0.5), L(1.5), L(0.5)); for (let k = 0.15; k < 1.4; k += 0.2) { g.fillStyle = '#2a2d33'; g.fillRect(X(x + k), Y(1.35), 3, L(0.85)); } }
  } };
}
export function spriteParked() { // motor parkir
  return { w: 2.0, h: 1.4, draw(g, W, H, u) {
    const { X, Y, L } = V(g, W, H, u);
    g.strokeStyle = INK; g.lineWidth = 3;
    for (const x of [-0.6, 0.6]) { g.fillStyle = '#222'; g.beginPath(); g.arc(X(x), Y(0.3), L(0.28), 0, 7); g.fill(); g.fillStyle = '#888'; g.beginPath(); g.arc(X(x), Y(0.3), L(0.1), 0, 7); g.fill(); }
    g.fillStyle = pickr(['#d7263d', '#2f6fd6', '#222', '#f2f2f2']); rrect(g, X(-0.7), Y(0.9), L(1.3), L(0.4), 10); g.fill(); g.stroke();
    g.fillStyle = '#222'; rrect(g, X(-0.5), Y(1.05), L(0.7), L(0.18), 6); g.fill();
  } };
}

// lampu malam: kotak hangat + pendaran
export function paintGlow(g, rects) {
  for (const r of rects) {
    const [x, y, w, h, a = 0.85, kind] = r;
    if (kind === 'r') { blob(g, x + w / 2, y + h / 2, Math.max(w, h) / 2, '#ffd27a', a); continue; }
    g.fillStyle = `rgba(255,214,130,${a})`; g.fillRect(x, y, w, h);
    blob(g, x + w / 2, y + h / 2, Math.max(w, h) * 0.9, '#ffbf5a', a * 0.5);
  }
}
