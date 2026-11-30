// ===== Data & layout bersama (host + guest) — versi jalan kiri-kanan =====
export const DAY_START = 360, DAY_END = 1260, DAY_SEC = 480;
export const MPS = (DAY_END - DAY_START) / DAY_SEC;
export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

// cat: dapur | camilan | pulsa
export const ITEMS = {
  mieg:   { n: 'Mie goreng',   i: '🍝', c: 2800,  lv: 1, box: 10, cap: 16, cat: 'dapur', col: 0xe8463a },
  mier:   { n: 'Mie rebus',    i: '🍜', c: 2800,  lv: 1, box: 10, cap: 16, cat: 'dapur', col: 0xf2c230 },
  telur:  { n: 'Telur',        i: '🥚', c: 2000,  lv: 1, box: 10, cap: 20, cat: 'dapur', col: 0xf1e2c6 },
  beras:  { n: 'Beras 1kg',    i: '🍚', c: 13000, lv: 2, box: 6,  cap: 12, cat: 'dapur', col: 0xf7f4ea },
  gula:   { n: 'Gula',         i: '🧂', c: 8000,  lv: 2, box: 6,  cap: 12, cat: 'dapur', col: 0xffffff },
  minyak: { n: 'Minyak goreng', i: '🛢️', c: 16000, lv: 3, box: 6,  cap: 12, cat: 'dapur', col: 0xf2b705 },
  sabun:  { n: 'Sabun mandi',  i: '🧼', c: 3500,  lv: 2, box: 10, cap: 14, cat: 'dapur', col: 0xe86f8a },
  deterjen:{ n: 'Deterjen',    i: '🧺', c: 8000,  lv: 3, box: 6,  cap: 12, cat: 'dapur', col: 0x2f7fe0 },
  gas:    { n: 'LPG 3 kg',     i: '🔥', c: 18000, lv: 4, box: 4,  cap: 10, cat: 'dapur', col: 0x41b35c },
  galon:  { n: 'Galon',        i: '🚰', c: 6000,  lv: 4, box: 4,  cap: 10, cat: 'dapur', col: 0x4fa3e0 },
  obat:   { n: 'Obat pusing',  i: '💊', c: 2500,  lv: 5, box: 10, cap: 12, cat: 'dapur', col: 0xdddddd },
  air:    { n: 'Air mineral',  i: '💧', c: 3000,  lv: 1, box: 10, cap: 16, cat: 'camilan', col: 0x8fd0ff },
  teh:    { n: 'Teh botol',    i: '🧃', c: 3500,  lv: 1, box: 10, cap: 16, cat: 'camilan', col: 0xd98b2b },
  kopi:   { n: 'Kopi sachet',  i: '☕', c: 1200,  lv: 1, box: 10, cap: 20, cat: 'camilan', col: 0x6b3e26 },
  ciki:   { n: 'Ciki',         i: '🍿', c: 2000,  lv: 1, box: 10, cap: 16, cat: 'camilan', col: 0xf2a31b },
  permen: { n: 'Permen',       i: '🍬', c: 400,   lv: 2, box: 20, cap: 30, cat: 'camilan', col: 0xf06aa8 },
  biskuit:{ n: 'Biskuit',      i: '🍪', c: 2500,  lv: 2, box: 10, cap: 14, cat: 'camilan', col: 0xc98a4a },
  roti:   { n: 'Roti',         i: '🍞', c: 3500,  lv: 3, box: 10, cap: 14, cat: 'camilan', col: 0xe0a35c },
  kerupuk:{ n: 'Kerupuk',      i: '🍘', c: 800,   lv: 3, box: 20, cap: 30, cat: 'camilan', col: 0xf5e6c0 },
  soda:   { n: 'Soda',         i: '🥤', c: 5500,  lv: 4, box: 10, cap: 14, cat: 'camilan', col: 0xd7263d, need: 'kulkas' },
  eskrim: { n: 'Es krim',      i: '🍦', c: 3500,  lv: 6, box: 10, cap: 14, cat: 'camilan', col: 0xf6b3d0, need: 'freezer' },
  pulsa:  { n: 'Pulsa 10rb',   i: '📱', c: 10500, lv: 3, cat: 'pulsa', digital: true, fixed: 12000 },
  data:   { n: 'Paket 5GB',    i: '📶', c: 25000, lv: 3, cat: 'pulsa', digital: true, fixed: 28000 },
  token:  { n: 'Token 20rb',   i: '⚡', c: 20500, lv: 5, cat: 'pulsa', digital: true, fixed: 22500 },
};
export const IKEYS = Object.keys(ITEMS);
export const CATS = [['dapur', 'Dapur & Rumah Tangga'], ['camilan', 'Minuman & Camilan'], ['pulsa', 'Konter Pulsa']];

export const TIERS = [{ n: 'Murah', m: 1.2 }, { n: 'Normal', m: 1.4 }, { n: 'Mahal', m: 1.75 }];

export const UPG = {
  kipas:   { n: 'Kipas angin',     p: 150000, lv: 2, d: 'Pembeli lebih sabar 15%' },
  radio:   { n: 'Radio dangdut',   p: 200000, lv: 3, d: 'Pembeli betah, reputasi naik lebih cepat' },
  kulkas:  { n: 'Kulkas minuman',  p: 350000, lv: 3, d: 'Buka jualan Soda dingin' },
  etalase: { n: 'Etalase kaca',    p: 300000, lv: 4, d: 'Kapasitas stok semua barang +50%' },
  qris:    { n: 'QRIS',            p: 250000, lv: 4, d: 'Bayar cashless, tip +5%, pembeli 10% lebih sabar' },
  sepeda:  { n: 'Sepeda',          p: 300000, lv: 4, d: 'Jalan 40% lebih cepat di jalan' },
  freezer: { n: 'Freezer es krim', p: 450000, lv: 6, d: 'Buka jualan Es krim' },
  cctv:    { n: 'CCTV',            p: 400000, lv: 6, d: 'Maling langsung ketahuan & larinya lambat' },
  neon:    { n: 'Papan neon',      p: 250000, lv: 7, d: 'Malam hari tetap rame' },
  wifi:    { n: 'Wi-Fi gratis',    p: 500000, lv: 8, d: 'Pembeli datang 25% lebih sering' },
  genset:  { n: 'Genset',          p: 600000, lv: 8, d: 'Mati lampu cepet beres sendiri' },
};
export const LVXP = [0, 150, 400, 800, 1300, 1900, 2700, 3600, 4700, 6000];
export const MAXLV = LVXP.length;

// ===== Pembeli =====
export const CTYPES = {
  ibu:   { pat: 50, sp: 1.9, pool: ['telur', 'beras', 'gula', 'minyak', 'sabun', 'deterjen', 'mier', 'gas', 'galon'], maxK: 3 },
  bapak: { pat: 46, sp: 2.1, pool: ['kopi', 'mieg', 'air', 'gas', 'roti', 'teh', 'pulsa', 'token', 'obat'], maxK: 2 },
  anak:  { pat: 40, sp: 2.5, pool: ['ciki', 'permen', 'eskrim', 'teh', 'biskuit', 'soda', 'kerupuk'], maxK: 2 },
  ojol:  { pat: 32, sp: 2.3, pool: ['kopi', 'air', 'teh', 'roti', 'data', 'pulsa'], maxK: 2 },
  rewel: { pat: 32, sp: 1.8, pool: IKEYS, maxK: 3 },
  rt:    { pat: 90, sp: 1.8, pool: IKEYS, maxK: 3 },
};
export const NAMES = {
  ibu: ['Bu Wati', 'Bu Ida', 'Teh Euis', 'Bu Sumi', 'Mbak Rini', 'Bu Yanti', 'Ceu Popon'],
  bapak: ['Pak Joko', 'Pak Darto', 'Mas Bayu', 'Pak Udin', 'Kang Asep', 'Pak Rahmat'],
  anak: ['Dika', 'Putri', 'Rafi', 'Nisa', 'Bimo', 'Salsa'],
  ojol: ['Mas Ojol', 'Bang Ojol', 'Kang Ojol'],
  rewel: ['Bu Ningsih', 'Tante Lina'],
  rt: ['Bu RT Yati'],
};

// ===== Peta: beberapa daerah, pindah daerah lewat ujung map =====
// Koordinat: x = kiri-kanan, z = atas(utara, negatif) ke bawah(selatan, positif). Kamera dari selatan.
export const AREAS = {
  warung: { n: 'Warung Kompak', x0: -22, x1: 22, z0: -9, z1: 11, road: [5.2, 9.4],
    exits: [{ s: 'w', a: -3, b: 4, to: 'rumah', l: '🏘️ Perumahan' }, { s: 'e', a: -3, b: 4, to: 'kota', l: '🏙️ Kota' },
            { s: 'n', a: -10.4, b: -6.2, to: 'pasar', l: '🧺 Pasar' }, { s: 's', a: -3, b: 3, to: 'sawah', l: '🌾 Sawah' }] },
  rumah: { n: 'Perumahan Warga', x0: -24, x1: 24, z0: -9, z1: 9,
    exits: [{ s: 'e', a: -3, b: 4, to: 'warung', l: '🏪 Warung' }] },
  pasar: { n: 'Pasar & Agen Grosir', x0: -20, x1: 20, z0: -8, z1: 9,
    exits: [{ s: 's', a: -3, b: 3, to: 'warung', l: '🏪 Warung' }] },
  sawah: { n: 'Sawah & Masjid', x0: -22, x1: 22, z0: -9, z1: 9,
    exits: [{ s: 'n', a: -3, b: 3, to: 'warung', l: '🏪 Warung' }] },
  kota: { n: 'Kota & MegaMart', x0: -22, x1: 22, z0: -9, z1: 11, road: [5.2, 9.4],
    exits: [{ s: 'w', a: -3, b: 4, to: 'warung', l: '🏪 Warung' }] },
};
// rintangan (kotak x0,x1,z0,z1) per daerah
export const OBST = {
  warung: [[-5.6, 7.0, -9, -1.7], [-19.6, -10.6, -9, -4.4], [10.6, 19.6, -9, -4.4], [-6.75, -6.05, -2.35, -1.75],
           [-21, -19.8, -1.2, 0.2], [19.8, 21, -1.2, 0.2], [-9.5, -8.7, 1.3, 2.1], [8.7, 9.5, 1.3, 2.1]],
  rumah: [[-21.6, -12.4, -9, -4.4], [-10, -2, -9, -4.4], [0.6, 9.4, -9, -4.4], [12, 22, -9, -4.4], [-3.4, -0.6, 3.6, 5.6], [-24, -22.6, -9, 9]],
  pasar: [[-5, 5, -8, -3.6], [-17.5, -8, -8, -4.2], [8, 17.5, -8, -4.2], [-16, -12, 2.4, 4.2], [12, 16, 2.4, 4.2]],
  sawah: [[7.5, 17.5, -9, -4.2], [-12.4, -7.6, -5.6, -3.4]],
  kota: [[-6, 10, -9, -4.4], [-20, -9, -9, -4.4], [12, 21, -9, -4.4]],
};
export const LANE_Z = 3.9;        // trotoar depan warung
export const WARUNG = { x0: -5.4, x1: 5.4 };
export const COUNTER = [{ x: -1.6, z: -0.9 }, { x: 1.6, z: -0.9 }];
export const QUEUE = [{ x: -3.9, z: 0.4 }, { x: 3.9, z: 0.4 }, { x: -6.1, z: 1.1 }, { x: 6.1, z: 1.1 }];
export const INSIDE = { z: -3.0 }; // posisi pemain di balik meja
export const METER = { a: 'warung', x: -6.4, z: -1.2 };
export const DOOR = { x: 6.2, z: -0.9 };  // pintu samping warung
export const HOUSES = {
  rt:   { n: 'Rumah Bu RT',    a: 'warung', x: -15, w: 9,  col: '#f1dfc6', roof: '#b9462f', two: false },
  guru: { n: 'Rumah Bu Guru',  a: 'warung', x: 15,  w: 9,  col: '#f4d6cf', roof: '#9b3a2a', two: false },
  haji: { n: 'Rumah Pak Haji', a: 'rumah',  x: -17, w: 9,  col: '#eee7da', roof: '#8a3a2a', two: true },
  sri:  { n: 'Rumah Mbak Sri', a: 'rumah',  x: -6,  w: 8,  col: '#f7e3b5', roof: '#3d4f6b', two: false },
  kos:  { n: 'Kos Pak Darto',  a: 'rumah',  x: 17,  w: 10, col: '#dad6ec', roof: '#6b4a8a', two: true },
};
export const PLACES = {
  home:     { n: 'Rumah Kita',        a: 'rumah', x: 5,   z: -3.4 },
  pos:      { n: 'Pos Ronda',         a: 'rumah', x: -2,  z: 6.4 },
  grosir:   { n: 'Agen Grosir Koh Ahan', a: 'pasar', x: 0, z: -2.8 },
  masjid:   { n: 'Masjid Al-Ikhlas',  a: 'sawah', x: 12.5, z: -3.4 },
  sawah:    { n: 'Sawah Pak Lurah',   a: 'sawah', x: -10, z: -2.6 },
  megamart: { n: 'MegaMart',          a: 'kota',  x: 2,   z: -3.4 },
};
export function placePos(k) {
  if (HOUSES[k]) return { a: HOUSES[k].a, x: HOUSES[k].x, z: -3.5 };
  if (PLACES[k]) return PLACES[k];
  return { a: 'warung', x: 0, z: 0 };
}
export function placeName(k) { return HOUSES[k] ? HOUSES[k].n : PLACES[k] ? PLACES[k].n : k; }
export function near(p, pos, r) { return p.a === pos.a && Math.hypot(p.x - pos.x, p.z - pos.z) < r; }
// tabrakan: geser per sumbu, badan radius 0.35
export function collide(a, x, z) {
  for (const o of OBST[a] || []) if (x > o[0] - 0.35 && x < o[1] + 0.35 && z > o[2] - 0.35 && z < o[3] + 0.35) return true;
  return false;
}
// cari exit kalau posisi nembus pinggir map
export function exitAt(a, x, z) {
  const A = AREAS[a]; if (!A) return null;
  for (const e of A.exits) {
    if (e.s === 'w' && x < A.x0 + 0.4 && z > e.a && z < e.b) return e;
    if (e.s === 'e' && x > A.x1 - 0.4 && z > e.a && z < e.b) return e;
    if (e.s === 'n' && z < A.z0 + 0.4 && x > e.a && x < e.b) return e;
    if (e.s === 's' && z > A.z1 - 0.4 && x > e.a && x < e.b) return e;
  }
  return null;
}
// titik muncul pas masuk daerah `to` dari daerah `from`
export function spawnFrom(to, from) {
  const A = AREAS[to], e = A.exits.find(q => q.to === from) || A.exits[0];
  const m = (e.a + e.b) / 2;
  if (e.s === 'w') return { x: A.x0 + 1.4, z: m };
  if (e.s === 'e') return { x: A.x1 - 1.4, z: m };
  if (e.s === 'n') return { x: m, z: A.z0 + 1.4 };
  return { x: m, z: A.z1 - 1.4 };
}
export function moveIn(a, x, z, dx, dz) {
  const A = AREAS[a];
  let nx = x + dx, nz = z + dz;
  if (collide(a, nx, z)) nx = x;
  if (collide(a, nx, nz)) nz = z;
  // pinggir map: boleh lewat cuma di bukaan exit
  const ex = exitAt(a, nx, nz);
  if (!ex) { nx = Math.max(A.x0 + 0.4, Math.min(A.x1 - 0.4, nx)); nz = Math.max(A.z0 + 0.4, Math.min(A.z1 - 0.4, nz)); }
  return { x: nx, z: nz, ex };
}
export function onRoad(a, z) { const r = AREAS[a] && AREAS[a].road; return !!(r && z > r[0] && z < r[1]); }

// ===== Helper =====
export function rp(n) {
  const s = Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (n < 0 ? '-Rp' : 'Rp') + s;
}
export function rpShort(n) {
  if (Math.abs(n) >= 1e6) return 'Rp' + (n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 1).replace('.', ',') + 'jt';
  if (Math.abs(n) >= 1000) return 'Rp' + Math.round(n / 1000) + 'rb';
  return rp(n);
}
export function clock(tm) {
  const h = Math.floor(tm / 60) % 24, m = Math.floor(tm % 60);
  return String(h).padStart(2, '0') + '.' + String(m).padStart(2, '0');
}
export function priceOf(k, tier) {
  const it = ITEMS[k];
  if (it.fixed) return it.fixed;
  return Math.round(it.c * TIERS[tier].m / 100) * 100;
}
export function capOf(k, up) {
  const it = ITEMS[k];
  if (it.digital) return 999;
  return up && up.etalase ? Math.round(it.cap * 1.5) : it.cap;
}
export const BAG_CAP = 12;
export function isUnlocked(k, lv, up) {
  const it = ITEMS[k];
  if (lv < it.lv) return false;
  if (it.need && !(up && up[it.need])) return false;
  return true;
}
export function atDoor(p) { return p.a === 'warung' && Math.hypot(p.x - DOOR.x, p.z - DOOR.z) < 2.2; }
