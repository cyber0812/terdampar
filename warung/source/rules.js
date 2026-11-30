// Target aksi di luar warung (gerak bebas 2D, per daerah)
import { HOUSES, PLACES, METER, placePos, placeName, atDoor } from './data.js';

export const TALKABLE = ['rt', 'haji', 'sri', 'kos', 'guru'];
const dist = (me, p) => (p.a && p.a !== me.a) ? 99 : Math.hypot(me.x - p.x, me.z - p.z);

export function streetTarget(v, me) {
  const c = [];
  const bag = me.bag || [];
  const h = v.tm / 60;
  if (me.a === 'warung') {
    for (const t of v.th) { const d = dist(me, t); if (d < 2) c.push({ id: 'th:' + t.id, l: 'Tangkep maling!', d: d - 5, ok: true }); }
    if (!v.power) { const d = dist(me, METER); if (d < 2.4) c.push({ id: 'pw', l: 'Benerin listrik', d: d - 3, ok: true, hold: v.up.genset ? 1.0 : 2.2 }); }
    for (const t of v.dt) { if (t.in) continue; const d = dist(me, t); if (d < 1.8) c.push({ id: 'dt:' + t.id, l: 'Sapu sampah', d, ok: true, hold: 0.7 }); }
    if (atDoor(me)) c.push({ id: 'enter', l: 'Masuk warung', d: 0.5, ok: true });
  }
  for (const j of v.jobs) {
    if (!j.acc) continue;
    const d = dist(me, placePos(j.h));
    if (d > 3.5) continue;
    const has = j.it.some(([k]) => bag.includes(k));
    c.push({ id: 'hs:' + j.id, l: has ? 'Antar ke ' + HOUSES[j.h].n : 'Bawa pesanannya dulu', d: d - 1, ok: has });
  }
  for (const s of v.side) {
    if (s.done) continue;
    const d = dist(me, placePos(s.loc));
    if (d > 4) continue;
    const open = h >= s.from && h <= s.to;
    c.push({ id: 'sj:' + s.id, l: open ? 'Kerja: ' + s.ti : `Kerjaan mulai jam ${String(Math.floor(s.from)).padStart(2, '0')}.${s.from % 1 ? '30' : '00'}`, d, ok: open, hold: s.dur });
  }
  for (const k of TALKABLE) {
    const d = dist(me, placePos(k));
    if (d < 3.6) c.push({ id: 'tk:' + k, l: 'Sapa ' + placeName(k).replace('Rumah ', '').replace('Kos ', ''), d: d + 1, ok: true });
  }
  { const d = dist(me, PLACES.home); if (d < 3.2) c.push({ id: 'hm', l: 'Tidur siang (energi penuh)', d: d + 0.5, ok: true, hold: 2.5 }); }
  { const d = dist(me, PLACES.grosir); if (d < 4) c.push({ id: 'grosir', l: 'Belanja grosir (lebih murah)', d, ok: true, ui: 'grosir' }); }
  if (!c.length) return null;
  c.sort((a, b) => (b.ok - a.ok) || (a.d - b.d));
  return c[0];
}
