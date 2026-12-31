// Máy Khó: thử trước nhiều nước đi bằng chính luật trận rồi chọn nước tốt nhất. Mỗi nước đi được thử với hai kiểu đối thủ.
// Máy chỉ dùng hình ảnh của trận lúc bắt đầu nghĩ và ra tay sau đó TRE khung, như mắt và tay người; không đọc nút người chơi đang bấm.
import { Sim, blank, P, N } from './sim.js';
import { Bot } from './bot.js';
export const TRE = 11, NHIP = 7, XA = 62;   // trễ ra tay, cách mấy khung nghĩ lại một lần, nhìn trước mấy khung
const cp = (v) => { if (typeof v !== 'object' || v === null) return v; if (Array.isArray(v)) { const n = v.length, a = new Array(n); for (let i = 0; i < n; i++) a[i] = cp(v[i]); return a; } const o = {}; for (const k in v) o[k] = cp(v[k]); return o; };
const BP = Sim.prototype;
export function chep(S, body) { const o = Object.create(BP); for (const k in S) o[k] = k === 'map' || k === 'ev' ? S[k] : cp(S[k]); o.ev = []; for (const q of o.p) Object.setPrototypeOf(q.b, body); return o; }
const U = 127, L = (x, y = 0, hit = 0, s = 0, ax = 0, ay = 0) => ({ x, y, hit, s, ax, ay });
// nước đi: hàm theo khung t, trả nút bấm; hết thì trả null và để bản năng lo tiếp
const giu = (n, f) => (t, d, S, i) => (t < n ? f(t, d, S, i) : null);
export const NUOC = {
  toi: giu(16, (t, d) => L(d * U)), lui: giu(18, (t, d) => L(-d * U)), dung: giu(10, () => L(0)), do: giu(20, () => L(0, U)),
  nhayToi: giu(26, (t, d) => (t < 14 ? L(d * 100, -U) : L(d * U))), nhayLui: giu(26, (t, d) => (t < 14 ? L(-d * 100, -U) : L(-d * U))), nhayCao: giu(40, (t, d) => (t < 34 ? L(d * 40, -U) : L(d * U))),
  danh: giu(20, (t, d) => L(t < 3 ? 0 : d * U, 0, t < 3 ? 1 : 0)), toiDanh: giu(28, (t, d) => L(t < 9 || t > 13 ? d * U : 0, 0, t >= 9 && t < 12 ? 1 : 0)),
  vang: giu(56, (t, d) => L(d * U, 0, t < 30 ? 1 : 0)), vangNhe: giu(36, (t, d) => L(d * U, 0, t < 17 ? 1 : 0)), nhayDanh: giu(40, (t, d) => L(d * U, t < 9 ? -U : 0, t >= 16 && t < 19 ? 1 : 0)),
  // dồn: đuổi sát người đang choáng, tới nơi là đánh liền tay; họ ở trên cao thì nhảy theo
  don: giu(58, (t, d, S, i) => { const a = S.p[i].b.p[P], b = S.p[1 - i].b.p[P], X = Math.abs(b.x - a.x), cao = b.y < a.y - 150; return X < 185 && !cao ? L(X > 95 ? d * U : 0, 0, t % 24 < 4 ? 1 : 0) : L(X > 60 ? d * U : 0, cao && t % 22 < 12 ? -U : 0); }),
  s1: giu(8, (t, d) => L(0, 0, 0, t < 3 ? 1 : 0)), s2: giu(8, (t, d) => L(0, 0, 0, t < 3 ? 2 : 0)), s3: giu(8, (t, d) => L(0, 0, 0, t < 3 ? 3 : 0)), cuoi: giu(8, () => L(0, 0, 0, 4)),
  ne1: giu(8, (t, d) => L(-d * U, 0, 0, t < 3 ? 1 : 0, -d * 90, -90)), ne3: giu(8, (t, d) => L(-d * U, 0, 0, t < 3 ? 3 : 0, -d * 110, -60)),
};
const TEN = Object.keys(NUOC), CHIEU = { s1: 0, s2: 1, s3: 2, ne1: 0, ne3: 2 };
const huong = (S, i) => (S.p[1 - i].b.p[P].x >= S.p[i].b.p[P].x ? 1 : -1);
function diem(S, i, R) {
  if (S.round !== R || S.ph === 2) { const l = S.last; return l === i ? 90 : l === 1 - i ? -90 : 0; }
  const q = S.p[i], e = S.p[1 - i], a = q.b.p[P], b = e.b.p[P], M = S.map; let v = 0;
  for (const [z, k] of [[q, 1], [e, -1]]) { const p = z.b.p[P], ho = z.b.gr <= 0 && S.gy(p.x + p.vx * 12, p.y - 60) > 900; v += k * (z.hp + (100 - z.hp) * (100 - z.hp) * -0.0012 + z.en * 0.07 - Math.min(40, z.b.stun) * 0.09 - (z.cd[0] + z.cd[1] + z.cd[2]) * 0.004 - (ho ? 5 + Math.max(0, p.y - 100) * 0.012 : 0) - (z.dip ? 4 : 0)); }
  const d = Math.abs(a.x - b.x); v -= Math.max(0, d - 330) * 0.004; if (M.edge && Math.abs(a.x) > M.edge - 130) v -= 1.2; return v;
}
// trả về tên nước đi. dang: nước đang đi và khung thứ mấy của nó; sd: hạt giống; muc: hết bao nhiêu mili giây thì thôi (0: không giới hạn)
export function nghi(S0, i, dang, sd, muc = 0, im = 0, body = S0.p[0].b.constructor.prototype) {
  const T0 = muc ? performance.now() : 0, R = S0.round, q0 = S0.p[i], C = ['']; for (const n of TEN) { const c = CHIEU[n]; if (c !== undefined && q0.cd[c] > TRE + 4 || n === 'cuoi' && q0.en < 99) continue; if (n === 'ne3' && q0.ch !== 0 && q0.ch !== 5) continue; if (n === 'ne1' && q0.ch !== 0 && q0.ch !== 7) continue; if (n === 'don' && S0.p[1 - i].b.stun < 4 && !S0.o.some((o) => o.ow === i && o.tu === 4)) continue; C.push(n); }
  const e0 = S0.p[1 - i], act = e0.b.act, thay = { x: Math.abs(e0.b.drive) > 1 ? (e0.b.drive > 0 ? U : -U) : 0, y: e0.guard ? U : 0, hit: e0.hold > 0 ? 1 : 0 }; void act;
  // hai kiểu đối thủ: đánh theo bản năng, và cứ làm tiếp việc đang làm rồi thấy gần là đánh
  const doi = [(b) => (S, t) => b.input(S), () => (S, t) => { const q = S.p[1 - i], d = huong(S, 1 - i), a = Math.abs(S.p[i].b.p[P].x - q.b.p[P].x); if (t < 14) return { ...blank(), ...thay }; const k = t % 26; if (im) return { ...blank(), y: thay.y }; return a < 230 ? L(d * 60, 0, k < 3 ? 1 : 0) : L(d * U); }];
  // chạy phần trễ trước, dùng chung cho mọi nước đi
  const G = doi.map((f, m) => { const S = chep(S0, body), b = new Bot(1 - i, 2, sd * 13 + m * 7 + 1, 1), o = f(b), me = new Bot(i, 2, sd * 29 + m * 3 + 2, 1), I = [null, null]; for (let t = 0; t < TRE; t++) { const h = dang && NUOC[dang.n] ? NUOC[dang.n](dang.t + t, huong(S, i), S, i) : null, z = me.input(S); I[i] = { ...(h || z) }; I[1 - i] = { ...o(S, t) }; S.step(I); } return { S, f, m }; });
  const K = C.map((n) => ({ n, v: 0, k: 0 })), thu = (c, g, w) => { const S = chep(g.S, body), o = g.f(new Bot(1 - i, 2, sd * 17 + g.m + 5, 1)), me = new Bot(i, 2, sd * 31 + 3, 1), I = [null, null], f = NUOC[c.n]; let on = f ? 1 : 0; const v0 = diem(S, i, R); let mid = 0; for (let t = 0; t < XA; t++) { const h = on ? f(t, huong(S, i), S, i) : null; if (!h) on = 0; const z = me.input(S); I[i] = { ...(h || z) }; I[1 - i] = { ...o(S, t + TRE) }; S.step(I); if (t === 34) mid = diem(S, i, R); if (S.round !== R || S.ph === 2) break; } c.v += w * (diem(S, i, R) * 0.7 + (mid || diem(S, i, R)) * 0.3 - v0); c.k += w; };
  for (const c of K) { thu(c, G[im ? 1 : 0], 1); if (muc && performance.now() - T0 > muc * 0.75) break; }
  const ok = K.filter((c) => c.k); ok.sort((a, b) => b.v / b.k - a.v / a.k); const tot = ok.slice(0, 6); for (const c of tot) { if (muc && performance.now() - T0 > muc) break; thu(c, G[im ? 0 : 1], im ? 0.25 : 0.7); }
  let B = tot[0], bv = -1e9; for (const c of tot) { const v = c.v / c.k + (c.n === '' ? 0.35 : 0) + (dang && c.n === dang.n ? 0.25 : 0) - (c.k < (im ? 1.2 : 1.5) ? 0.6 : 0); if (v > bv) { bv = v; B = c; } } return B ? B.n : '';
}
// phần giữ nhịp: cứ NHIP khung hỏi một lần, đáp án dùng sau đúng TRE khung
export class Nghi {
  constructor(i, seed) { this.i = i; this.s = seed; this.t = 0; this.dang = null; this.cho = null; this.w = null; this.ban = 0; this.id = 0; this.im = 0; }
  // chạy ở luồng riêng cho hình khỏi khựng; máy không có thì tính tại chỗ với ít thời gian
  tho() { if (typeof Worker === 'undefined' || typeof document === 'undefined') return; try { this.w = new Worker(new URL('./nghi-tho.js', import.meta.url), { type: 'module' }); this.w.onmessage = (e) => { const m = e.data; if (m.ok) { this.san = 1; return; } this.ban = 0; if (this.cho && m.id === this.cho.id) this.cho.n = m.n; }; this.w.onerror = () => { if (this.w) this.w.terminate(); this.w = null; this.ban = 0; this.hong = 1; }; } catch (e) { this.w = null; this.hong = 1; } }
  stop() { if (this.w) this.w.terminate(); this.w = null; }
  hoi(S) {
    this.id++; const d = this.dang; this.cho = { id: this.id, t: this.t + TRE, n: undefined, r: S.round }; if (this.w && this.san) { const o = {}; for (const k in S) if (k !== 'map' && k !== 'ev') o[k] = S[k]; this.ban = 1; this.w.postMessage({ id: this.id, S: o, i: this.i, d, sd: this.s + this.id, im: this.im > 45 ? 1 : 0 }); }
    else if (typeof document === 'undefined') this.cho.n = nghi(S, this.i, d, this.s + this.id, 0, this.im > 45 ? 1 : 0); else if (this.hong) this.cho.n = nghi(S, this.i, d, this.s + this.id, 5, this.im > 45 ? 1 : 0); else this.cho.n = '';
  }
  // trả nút bấm, hoặc null là để bản năng lo
  nut(S) {
    if (S.ph !== 1) { this.dang = this.cho = null; return null; } if (S.fz > 0) return null; this.t++; const e = S.p[1 - this.i], c = this.cho; if (Math.abs(e.b.drive) > 1 || e.b.act || e.dash || e.jc > 0) this.im = 0; else if (e.b.stun <= 0) this.im++;   // im: đối thủ đứng yên hay chỉ thủ đã mấy khung
    if (c && c.r !== S.round) this.cho = null;
    else if (c && c.n !== undefined && this.t >= c.t) { if (!this.dang || this.dang.n !== c.n || this.dang.het) this.dang = { n: c.n, t: 0 }; this.cho = null; }
    if (!this.cho && !this.ban && this.t % NHIP === 0) this.hoi(S);
    const d = this.dang; if (!d || !NUOC[d.n] || d.het) return null; const I = NUOC[d.n](d.t++, huong(S, this.i), S, this.i); if (!I) d.het = 1; return I;
  }
}
// máy để đưa vào trận: Dễ và Vừa đánh theo bản năng, Khó có thêm phần nghĩ trước
export class May {
  constructor(i, lv, seed) { this.b = new Bot(i, lv, seed); if (lv > 1) { this.m = new Nghi(i, seed * 101 + 3); this.m.tho(); } }
  input(S) { const x = this.b.input(S); return this.m && this.m.nut(S) || x; }
  stop() { if (this.m) this.m.stop(); }
}
