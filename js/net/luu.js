// Chụp và trả lại nguyên trạng một trận Quỹ Tích, không cần biết bên trong có gì: nhân vật mới, vật bay mới, tường cột mới
// đều được chụp theo mà không phải khai báo. Trả lại thì ghi vào đúng những vật cũ, nên phần hình đang giữ vật nào vẫn dùng được.
// Vật nằm trong bảng số liệu của luật (map, bảng nhân vật…) là hằng: chỉ giữ tham chiếu.
import * as SIM from '../quytich/sim.js';
import * as PHYS from '../quytich/phys.js';
import * as MAPS from '../quytich/maps.js';
import * as KIT from '../quytich/kit.js';

const consts = new Map(), byPath = new Map(), classes = new Map();
// mọi thứ các tệp luật xuất ra: lớp thì ghi tên, bảng số liệu thì ghi đường dẫn
export function know(name, mod) {
  const go = (v, path) => { if (typeof v === 'function') { if (v.prototype && /^class\b/.test(Function.prototype.toString.call(v))) classes.set(v.name, v.prototype); return; } if (!v || typeof v !== 'object' || consts.has(v)) return; consts.set(v, path); byPath.set(path, v); for (const k of Object.keys(v)) go(v[k], path + '.' + k); };
  for (const k of Object.keys(mod)) go(mod[k], name + '.' + k);
}
know('sim', SIM); know('phys', PHYS); know('maps', MAPS); know('kit', KIT);

const SKIP = 'ev'; // danh sách sự kiện của khung vừa chạy, không thuộc trạng thái
export class Snap {
  constructor() { this.f = -1; this.o = []; this.k = []; this.v = []; this.n = 0; this.seen = new Set(); }
  // chụp S (và mọi thứ S trỏ tới)
  take(S, f) {
    const O = this.o, K = this.k, V = this.v, seen = this.seen; seen.clear(); this.f = f; let n = 1; O[0] = S; seen.add(S);
    for (let i = 0; i < n; i++) {
      const x = O[i], arr = Array.isArray(x), k = arr ? null : Object.keys(x), len = arr ? x.length : k.length; let v = V[i]; if (!v) v = V[i] = []; v.length = len; K[i] = k;
      for (let j = 0; j < len; j++) { const y = arr ? x[j] : x[k[j]]; v[j] = y; if (y !== null && typeof y === 'object' && !consts.has(y) && !seen.has(y) && !(i === 0 && k[j] === SKIP)) { seen.add(y); O[n++] = y; } }
    }
    O.length = n; this.n = n; return this;
  }
  // ghi lại vào chính những vật đã chụp
  put() {
    const O = this.o, K = this.k, V = this.v;
    for (let i = 0; i < this.n; i++) {
      const x = O[i], k = K[i], v = V[i]; if (!k) { x.length = v.length; for (let j = 0; j < v.length; j++) x[j] = v[j]; continue; }
      const now = Object.keys(x); if (now.length !== k.length) for (const q of now) if (!k.includes(q)) x[q] = undefined;
      for (let j = 0; j < k.length; j++) if (i || k[j] !== SKIP) x[k[j]] = v[j];
    }
  }
  // đi qua bản chụp theo một thứ tự cố định, không phụ thuộc thứ tự tạo thuộc tính. Thuộc tính undefined coi như không có
  walk(node, val) {
    const at = new Map(), id = new Map(), q = [0]; for (let i = 0; i < this.n; i++) at.set(this.o[i], i); id.set(this.o[0], 0);
    for (let a = 0; a < q.length; a++) {
      const i = q[a], k = this.k[i], v = this.v[i], ks = k ? k.map((s, j) => [s, j]).filter(([s, j]) => v[j] !== undefined && !(i === 0 && s === SKIP)).sort((x, y) => (x[0] < y[0] ? -1 : 1)) : v.map((_, j) => [j, j]); node(this.o[i], k ? ks.map((z) => z[0]) : null, ks.length);
      for (const [, j] of ks) { const y = v[j]; if (y === null || typeof y !== 'object') { val(y, -1, null); continue; } const c = consts.get(y); if (c !== undefined) { val(y, -1, c); continue; } let d = id.get(y); if (d === undefined) { d = q.length; id.set(y, d); q.push(at.get(y)); } val(y, d, null); }
    }
  }
  // mã băm của toàn bộ trạng thái, từng bit của từng số
  hash() {
    let h = 2166136261; const F = new Float64Array(1), U = new Uint32Array(F.buffer), mix = (a) => { h = Math.imul(h ^ a, 16777619); h ^= h >>> 15; }, num = (a) => { F[0] = a; mix(U[0]); mix(U[1]); }, str = (s) => { mix(s.length); for (let i = 0; i < s.length; i++) mix(s.charCodeAt(i)); };
    this.walk((o, k, n) => { mix(n); if (k) for (const s of k) str(s); }, (y, d, c) => { if (c !== null) str(c); else if (d >= 0) mix(d + 7); else if (typeof y === 'number') num(y); else str(String(y)); }); return h >>> 0;
  }
  // gói thành JSON để gửi. Số viết ra rồi đọc lại đúng từng bit, trừ -0, NaN và vô cực nên ghi riêng
  pack() {
    const out = []; let cur = null; this.walk((o, k) => { cur = []; out.push(k ? [name(o), k, cur] : [0, 0, cur]); }, (y, d, c) => { cur.push(c !== null ? ['c', c] : d >= 0 ? [d] : typeof y === 'number' && (!Number.isFinite(y) || Object.is(y, -0)) ? ['n', Object.is(y, -0) ? '-0' : String(y)] : y === undefined ? ['u'] : y); }); return out;
  }
}
const name = (o) => { const p = Object.getPrototypeOf(o); if (p === Object.prototype) return ''; for (const [n, q] of classes) if (q === p) return n; return ''; };
// dựng lại từ gói nhận được rồi đổ vào S. Trả về false nếu gói hỏng, khi đó S không đổi
export function unpack(S, d) {
  try {
    if (!Array.isArray(d) || !d.length || d.length > 5000 || d[0][0] !== name(S)) return false;
    const O = d.map(([n, k], i) => (i === 0 ? {} : k === 0 ? [] : n ? Object.create(proto(n)) : {}));
    const val = (y) => { if (!Array.isArray(y)) return y; if (typeof y[0] === 'number') { if (!O[y[0]]) throw 0; return O[y[0]]; } if (y[0] === 'c') { const c = byPath.get(y[1]); if (!c) throw 0; return c; } return y[0] === 'n' ? Number(y[1]) : undefined; };
    d.forEach(([, k, v], i) => { if (k === 0) for (const y of v) O[i].push(val(y)); else k.forEach((s, j) => { if (s === '__proto__') throw 0; O[i][s] = val(v[j]); }); });
    for (const k of Object.keys(S)) if (k !== SKIP && !(k in O[0])) S[k] = undefined; for (const k of Object.keys(O[0])) S[k] = O[0][k]; S.ev = []; return true;
  } catch (e) { return false; }
}
const proto = (n) => { const p = classes.get(n); if (!p) throw 0; return p; };
