// Đấu Quỹ Tích qua mạng. Cùng cách với rollback.js của game chính (máy mình chạy trước, đoán nút bạn, sai thì quay lại tính lại)
// nhưng trạng thái được chụp nguyên khối bằng luu.js, và nút bấm là hướng cần, hướng ngắm, đánh, chiêu.
// Luật Quỹ Tích dùng số thực, nhưng chỉ có + - * / và căn bậc hai, là những phép mà mọi máy làm tròn y hệt nhau.
import { Sim } from '../quytich/sim.js';
import { Snap, unpack } from './luu.js';
const RB = 8, KEEP = 24, HEAD = 20, SZ = 5, FMS = 1000 / 60, now = () => performance.now();
const LATE = new Set(['ko', 'fall', 'end', 'match']); // chỉ báo khi đã chắc chắn
const key = (e) => e.k + '|' + e.i + (e.k === 'slam' ? '|' + e.b : e.k === 'cast' || e.k === 'ghost' || e.k === 'ring' ? '|' + e.a : '');

// một khung nút bấm gói vào một số: bốn hướng mỗi hướng một byte, rồi đánh và chiêu
const b8 = (v) => Math.max(-127, Math.min(127, Math.round(v) || 0)) + 128;
export const packI = (I) => b8(I.x) + b8(I.y) * 256 + b8(I.ax) * 65536 + b8(I.ay) * 16777216 + ((I.hit ? 1 : 0) + ((I.s | 0) & 7) * 2) * 4294967296;
export const openI = (n) => { const m = Math.floor(n / 4294967296), q = n % 4294967296; return { x: (q % 256) - 128, y: (Math.floor(q / 256) % 256) - 128, hit: m & 1, s: (m >> 1) & 7, ax: (Math.floor(q / 65536) % 256) - 128, ay: Math.floor(q / 16777216) - 128 }; };
const NONE = packI({ x: 0, y: 0, ax: 0, ay: 0, hit: 0, s: 0 });
// đoán: bạn vẫn giữ cần và nút đánh như khung trước, nhưng chiêu là bấm một lần nên không lặp
const guess = (n) => { const I = openI(n); I.s = 0; I.ax = 0; I.ay = 0; return packI(I); };

export class RollbackQT {
  // o: { params: { ch, first, lock, need }, me, bin(buf), json(obj), delay, rtt, pre(S) } pre: gọi ngay trước khung sẽ được vẽ
  constructor(o) {
    const p = o.params; this.o = o; this.g = new Sim(p.ch, p.first, p.lock, p.need, p.wr ? 20 : 0, p.rd); this.me = o.me; this.delay = o.delay ?? 3; this.f = 0; this.li = []; this.ri = []; this.used = []; this.rc = -1; this.ack = -1; this.bad = -1; this.rate = 1; this.log = []; for (let i = 0; i < this.delay; i++) this.li[i] = NONE;
    this.sn = Array.from({ length: KEEP }, () => new Snap()); this.adv = 0; this.radv = 0; this.rts = 0; this.rtsAt = 0; this.rtt = o.rtt || 0; this.last = now(); this.hs = new Map(); this.hr = new Map(); this.hk = 0; this.okF = 0; this.owe = []; this.st = { rb: 0, deep: 0, stall: 0, desync: 0, late: 0 };
  }
  get silent() { return now() - this.last; } // số mili giây chưa nghe gì từ bạn
  has(k) { return this.sn[k % KEEP].f === k; }
  advance(read) {
    if (this.f - 1 - this.rc >= RB) { this.st.stall++; this.sync(); if (now() - (this.sentAt || 0) > 15) this.send(); return null; }
    const t = this.f + this.delay; if (this.li.length <= t) this.li[t] = packI(read()); this.sync(); const evs = this.owe; this.owe = []; if (this.bad >= 0) this.redo(evs); this.one(this.f, evs, null, 1); this.f++; this.send(); this.sure(evs); this.check(); return evs;
  }
  one(k, evs, old, fresh) {
    const g = this.g; this.sn[k % KEEP].take(g, k); const r = k <= this.rc ? this.ri[k] : this.rc >= 0 ? guess(this.ri[this.rc]) : NONE; this.used[k] = r; if (fresh && this.o.pre) this.o.pre(g);
    const m = openI(this.li[k]), u = openI(r); g.step(this.me === 0 ? [m, u] : [u, m]);
    for (const e of g.ev) { const c = { ...e, key: key(e), n: k, w: 0 }; if (LATE.has(e.k) && k > this.rc) c.w = 1; if (old) { const j = old.findIndex((q) => q.key === c.key && Math.abs(q.n - k) <= 6); if (j >= 0) { c.w = old[j].w && c.w; if (old[j].w && !c.w) evs.push(c); old.splice(j, 1); this.log.push(c); continue; } this.st.late++; } if (!c.w) evs.push(c); this.log.push(c); }
  }
  redo(evs) { const b = this.bad; this.bad = -1; if (!this.has(b)) return; this.st.rb++; this.st.deep = Math.max(this.st.deep, this.f - b); this.sn[b % KEEP].put(); const old = this.log.filter((e) => e.n >= b); this.log = this.log.filter((e) => e.n < b); for (let k = b; k < this.f; k++) this.one(k, evs, old, 0); }
  // đưa ra những sự kiện quan trọng khi khung của nó đã chắc
  sure(evs) { for (const e of this.log) if (e.w && e.n <= this.rc) { e.w = 0; evs.push(e); } if (this.log.length > 80) this.log = this.log.filter((e) => e.n > this.f - 20 || e.w); }

  // ---------- gói tin nhanh: các nút chưa được báo nhận ----------
  send() {
    const from = this.ack + 1, n = Math.max(0, Math.min(90, this.li.length - from)), b = new ArrayBuffer(HEAD + n * SZ), v = new DataView(b), t = now(); this.sentAt = t; v.setUint8(0, 2); v.setUint8(1, n); v.setUint32(2, from); v.setUint32(6, this.rc + 1); v.setUint32(10, this.f); v.setInt8(14, Math.max(-127, Math.min(127, Math.round(this.adv * 4)))); v.setUint16(15, t & 0xffff); v.setUint16(17, this.rts); v.setUint8(19, Math.min(255, this.rtsAt ? t - this.rtsAt : 255));
    for (let i = 0; i < n; i++) { const x = this.li[from + i]; v.setUint8(HEAD + i * SZ, Math.floor(x / 4294967296)); v.setUint32(HEAD + i * SZ + 1, x % 4294967296); } this.o.bin(b);
  }
  recv(buf) {
    if (buf.byteLength < HEAD) return; const v = new DataView(buf); if (v.getUint8(0) !== 2) return; const n = v.getUint8(1), from = v.getUint32(2), t = now(); if (buf.byteLength < HEAD + n * SZ) return; this.last = t;
    for (let i = 0; i < n; i++) { const k = from + i; if (k !== this.rc + 1) continue; const x = v.getUint8(HEAD + i * SZ) * 4294967296 + v.getUint32(HEAD + i * SZ + 1); this.ri[k] = x; this.rc = k; if (k < this.f && this.used[k] !== x && (this.bad < 0 || k < this.bad)) this.bad = k; }
    const a = v.getUint32(6) - 1; if (a > this.ack && a < this.li.length) this.ack = a; this.rts = v.getUint16(15); this.rtsAt = t; const hold = v.getUint8(19), e = v.getUint16(17); if (hold < 255 && e) { const r = (((t & 0xffff) - e) & 0xffff) - hold; if (r >= 0 && r < 4000) this.rtt = this.rtt ? this.rtt * 0.93 + r * 0.07 : r; }
    const la = this.f - (v.getUint32(10) + this.rtt / 2 / FMS); this.adv += (la - this.adv) * 0.1; this.radv += (v.getInt8(14) / 4 - this.radv) * 0.1;
  }
  // máy nào chạy sớm hơn thì tự chậm lại một chút cho hai bên đều nhau
  sync() { const d = (this.adv - this.radv) / 2; this.rate = d > 0.6 ? 1 - Math.min(0.1, d * 0.02) : 1; }

  // ---------- so khớp hai máy mỗi giây ----------
  check() { while (this.hk + 60 <= this.rc + 1 && this.hk + 60 < this.f) { this.hk += 60; if (!this.has(this.hk) || (this.bad >= 0 && this.bad < this.hk)) continue; const h = this.sn[this.hk % KEEP].hash(); this.hs.set(this.hk, h); this.o.json({ t: 'h', f: this.hk, h }); this.cmp(this.hk); } }
  onHash(m) { this.hr.set(m.f, m.h); if (this.hr.size > 30) this.hr.delete(this.hr.keys().next().value); if (this.hs.size > 30) this.hs.delete(this.hs.keys().next().value); this.cmp(m.f); }
  cmp(f) { if (!this.hs.has(f) || !this.hr.has(f)) return; const ok = this.hs.get(f) === this.hr.get(f); this.hs.delete(f); this.hr.delete(f); if (ok) { this.okF = f; return; } this.st.desync++; if (this.me === 0) this.give(); }
  // lệch nhau: chủ phòng gửi nguyên trạng thái, khách nhận rồi chạy tiếp từ đó
  give() { if (this.bad >= 0) this.redo(this.owe); let k = Math.min(this.rc + 1, this.f - 1); while (k > this.f - KEEP && !this.has(k)) k--; if (this.has(k)) this.o.json({ t: 's', f: k, d: this.sn[k % KEEP].pack() }); }
  onState(m) {
    if (this.me === 0) return; const f = m.f; if (!Number.isInteger(f) || f < 0 || f > this.rc + 1) return; /* tới sớm hơn nút bấm thì bỏ, lần so kế tiếp chủ phòng gửi lại */ if (!unpack(this.g, m.d)) return;
    const end = Math.max(f, this.f); while (this.li.length <= end + this.delay) this.li.push(NONE); const old = this.log.filter((e) => e.n >= f); this.log = this.log.filter((e) => e.n < f); this.bad = -1; this.f = f; for (let k = f; k < end; k++) this.one(k, this.owe, old, 0); this.f = end; this.hk = Math.floor(this.f / 60) * 60;
  }
  close() {}
}
// dấu vân tay của bộ luật: chạy sẵn vài trận ngắn rồi lấy mã băm, hai máy khác bản sẽ ra số khác
export function rulesQT(nch = 2) {
  let h = 8; const s = new Snap(); for (let c = 0; c < nch; c++) { const S = new Sim([c, (c + 1) % nch], c, -1, 2, c & 1 ? 20 : 0); let r = 12345 + c; const pad = () => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return { x: ((r >>> 8) & 255) - 127, y: ((r >>> 16) & 255) - 127, hit: (r >>> 25) & 1, s: ((r >>> 26) & 7) < 5 ? (r >>> 26) & 7 : 0, ax: ((r >>> 12) & 255) - 127, ay: ((r >>> 20) & 255) - 127 }; }; let A = [pad(), pad()]; for (let f = 0; f < 500; f++) { if (f % 9 === 0) A = [pad(), pad()]; if (f % 200 === 90) S.p[0].en = S.p[1].en = 100; S.step(A); } h = (Math.imul(h, 31) + s.take(S, 0).hash()) >>> 0; } return h;
}
