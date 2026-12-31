// Luật chế độ Quỹ Tích. Không dùng Math.random hay hàm lượng giác của máy, nên hai máy nhận cùng nút bấm sẽ ra cùng kết quả.
import { nguoi } from '../core/rut.js';
import { Body, caneHit, segHit, bodyGap, GAP, sn, cs, len, P, N, H, HF, T, FF, FB, NP, C, G } from './phys.js';
import { MAPS, plats } from './maps.js';
import { K as KT, SK, UL, OB, ult, extras, bash, pha } from './kit.js';
export { P, N, H, HF, T, NP };
export const JV = 27.6, JC = 32, JM = 0.16, WV = 21, WX = 8.5, KB = 0.6, AJ = [1, 0.8, 0.6, 0.4];   // WV, WX: đạp tường bật lên và ra; KB: hệ số lực văng   // JM: phần thanh ít nhất khi chỉ gạt nhẹ;   // lực bật và số khung để thanh nhảy đầy, dưới đất hay trên không đều như nhau
export const KIND = KT.map((k) => k.n), CD = KT.map((k) => k.cd), SPD = KT.map((k) => k.sp);   // tên, hồi chiêu (khung) và tốc độ từng người, lấy ở kit.js
export const WIN = 3, VH = 99, UR = 215;
export const EN = [0.42, 0.27, 0.012];   // năng lượng chiêu cuối: đánh trúng, bị trúng (mỗi điểm sát thương), và mỗi khung
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const blank = () => ({ x: 0, y: 0, hit: 0, s: 0, ax: 0, ay: 0 });   // s: 1..3 chiêu, 4 chiêu cuối (gửi một khung lúc thả nút)
// góc tay cho một hướng, tính bằng tìm nhị phân trên sin tự viết: 0 là xuống, PI là lên, dương là phía trước
function angTo(dx, dy) { const l = len(dx, dy) || 1, s = dx / l, c = dy / l; let a = 0, b = 3.14159265; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (cs(m) > c) a = m; else b = m; } return s < 0 ? -(a + b) / 2 : (a + b) / 2; }
export class Sim {
  // wr: rơi xuống nước mất bao nhiêu máu rồi được bật lên; 0 là luật cũ, rơi là thua hiệp. Chơi qua mạng thì theo máy chủ phòng
  constructor(ch = [0, 1], first = 0, lock = -1, need = WIN, wr = 0, rd = 0) { this.rd = rd || 0; this.need = need; this.wr = wr; this.ch = ch; this.w = [0, 0]; this.round = 0; this.first = first; this.lock = lock; this.tick = 0; this.over = 0; this.p = []; this.tap = 0; this.tu = 0; this.next(); }   // tu: cú trúng này từ chiêu số mấy ra, 0 là đòn thường; phần luyện tập dựa vào đây để chấm
    // tap: đang luyện tập, đánh mấy cũng không hết máu
  next() {
    this.round++; if (this.rd) this.ch = this.ch.map((c, i) => nguoi(this.rd, i, this.round, c)); this.mi = this.lock >= 0 ? this.lock : (this.first + this.round - 1) % MAPS.length; this.map = MAPS[this.mi]; this.t = 0; this.ph = 0; this.pt = 0; this.fz = 0; this.o = []; this.X = []; this.xid = 0; this.ev = []; this.dips = this.map.P.map(() => ({ y: 0, v: 0 })); this.W = plats(this.map, 0, this.dips);
    this.p = [0, 1].map((i) => { const f = i ? -1 : 1, x = this.map.spawn[i], b = new Body(this.ch[i], x, f, this.top(x)); b.edge = this.map.edge || 0; const en = this.p[i] ? this.p[i].en : 0; return { b, i, ch: this.ch[i], hp: 100, en, cd: [0, 0, 0], inv: 0, ghost: 0, hold: 0, wk: 0, wj: 3, jc: 0, jx: 0, dr: 0, jl: 0, combo: 0, comboT: 0, touch: 0, hitDone: 0, ko: 0, dash: null, guard: 0, last: 0, pwr: 0, wasGr: 0, vy0: 0, free: 0, sh: 0, ab: 0, shc: 0, ct: 0, hb: 0, noi: 0, pn: 0, tn: 0, up: 0, down: 0, aj: 0, hu: 0, dip: 0, dn: 0, dx: 0, ds: 0, wet: 0, lx: 0, ly: 0 }; });
    this.emit('round', -1, 0, 0, this.round);
  }
  top(x) { let y = 1e9; for (const q of this.W) if (!q.slab && Math.abs(x - q.x) < q.w / 2) y = Math.min(y, q.y); return y; }
  emit(k, i, x, y, a = 0, b = 0, c = 0) { this.ev.push({ k, i, x, y, a, b, c, tu: this.tu }); }
  hurt(v, dmg, dx, dy, kn, x, y, o = {}) {   // v: người bị đánh; (dx, dy) hướng; kn lực
    if (v.inv > 0 || v.ko || this.ph !== 1) return 0; const a = this.p[1 - v.i], b = v.b, gd = v.guard && !o.pierce ? 0.35 : 1, l = len(dx, dy) || 1; dx /= l; dy /= l; dmg *= KT[v.ch].tk;
    if (v.sh > 0 && !o.pierce) { if (v.shc <= 0) { v.ab++; v.shc = 10; } this.emit('block', v.i, x, y, o.pw ?? 1, angTo(dx, dy), 0); return 1; }   // khiên đa diện
    if (v.ct > 0 && !o.pierce) {   // thế phản đòn: lao tới đấm trả
      v.ct = 0; v.inv = 16; v.touch = 40; const X = a.b.p[N].x - b.p[N].x, Y = a.b.p[N].y - b.p[N].y, d = len(X, Y) || 1, u = X / d, w = Y / d; b.f = u >= 0 ? 1 : -1; b.act = { n: 'strong', t: 5, W: 9, end: 42, pw: 1, tu: 2, dx: u, dy: w, an: angTo(Math.max(0.05, u * b.f), w) }; v.pwr = 1; v.hitDone = 0; const k = Math.min(20, 5 + Math.max(0, d - 130) * 0.09); b.push(u * k, w * k * 0.8); this.fz = Math.max(this.fz, 9); this.emit('block', v.i, x, y, 2, angTo(dx, dy), 0); this.emit('swing', v.i, x, y, 1); return 1;
    }
    v.hp = Math.max(this.tap ? 1 : 0, v.hp - dmg * gd); const low = 1 - v.hp / 100, K = KB * kn * (0.9 + 0.8 * low) * gd; if (this.tu !== 4) a.en = Math.min(100, a.en + dmg * gd * EN[0]); v.en = Math.min(100, v.en + dmg * gd * EN[1]);
    if (!o.keep) { b.act = null; b.path = 0; v.dash = null; b.float = 0; v.hold = 0; }
    b.slow(o.keep ? 0.9 : 0.35); b.push(dx * K, dy * K, o.at ?? H, 0.35); const st = Math.round((o.stun ?? 16) * gd * (0.8 + 0.7 * low)); if (st > b.stun && !(o.nhe && v.hold > 0)) b.stun = st; v.guard = 0; if (b.gr > 0 && dy < 0) b.gr = 0; if (gd === 1 && (K > 9 || v.hp <= 0)) b.spin((dx < 0 ? -1 : 1) * Math.min(0.16, 0.05 + K * 0.0038));
    if (o.fz) this.fz = Math.max(this.fz, o.fz); v.comboT = 80; v.combo++; this.emit(gd < 1 ? 'block' : 'hit', v.i, x, y, o.pw ?? 1, angTo(dx, dy), Math.round(dmg * gd * 10) / 10);
    if (v.hp <= 0) { v.ko = 1; b.stun = 400; this.fz = Math.max(this.fz, 12); this.emit('ko', v.i, b.p[N].x, b.p[N].y, 0); } return 1;
  }
  step(I) {
    this.ev.length = 0; this.tick++; 
    if (this.fz > 0) { this.fz--; return; }
    if (this.ph === 0) { if (++this.pt > 70) { this.ph = 1; this.pt = 0; this.emit('go', -1, 0, 0); } }
    this.t++; const W0 = this.W; for (let j = 0; j < this.dips.length; j++) { const d = this.dips[j], p = this.map.P[j]; if (p.k !== 'float' && p.k !== 'orbit' && p.k !== 'lift') { d.v = 0; continue; } let ld = 0; for (const q of this.p) if (q.b.on === j && q.b.gr > 0) ld += 1; d.v += ((ld * 16 - d.y) * 0.03 - d.v * 0.1); d.y += d.v; }
    const W = (this.W = plats(this.map, this.t, this.dips)); void W0; extras(this);
    for (let i = 0; i < 2; i++) this.control(this.p[i], this.p[1 - i], this.ph === 1 ? I[i] : blank());
    for (const q of this.p) { q.vy0 = q.b.p[P].vy; q.wasGr = q.b.gr; q.b.step(W); if (q.b.wh > 8 && this.ph > 0) this.emit('wall', q.i, q.b.p[N].x, q.b.p[N].y, q.b.wh); if (q.wasGr <= 0 && q.b.gr > 0) { const v = q.vy0; if (v > 6) { this.emit('land', q.i, q.b.p[P].x, q.b.gy, v); const d = this.dips[q.b.on]; if (d) d.v += Math.min(7, v * 0.35); q.b.p[P].vy += v * 0.16; if (v > 20 && q.b.stun > 0) for (const z of q.b.p) z.vy = -Math.abs(z.vy) * 0.3 - v * 0.22; } } }
    this.solid(); this.tu = 0; this.weapons(); this.objs(); this.tu = 0;
    if (this.ph === 1) for (const q of this.p) { if (this.wr && !q.ko && !q.dip && this.map.up && q.b.p[P].vy > 0 && q.b.p[P].y > this.map.sea + 90) this.sink(q); if (!q.ko && !q.dip && (q.b.p[P].y > this.map.kill || !this.wr && Math.abs(q.b.p[P].x) > this.map.wall + 500)) { q.ko = 2; q.hp = 0; this.emit('fall', q.i, q.b.p[P].x, this.map.kill); this.emit('ko', q.i, q.b.p[P].x, this.map.kill, 1); } }
    if (this.ph === 1 && (this.p[0].ko || this.p[1].ko)) { this.ph = 2; this.pt = 0; const a = this.p[0].ko, b = this.p[1].ko; this.res = a && b ? -1 : a ? 1 : 0; this.last = this.res; if (this.res >= 0) { this.w[this.res]++; } this.emit('end', this.res, 0, 0, a === 2 || b === 2 ? 1 : 0); if (this.need !== VH && (this.w[0] >= this.need || this.w[1] >= this.need)) { this.over = 1; this.emit('match', this.res, 0, 0); } }
    if (this.ph === 2) { this.pt++; const w = this.p[this.res]; if (w && !w.ko && this.pt === 40 && w.b.gr > 0) w.b.act = { n: 'win', t: 0 }; if (!this.over && this.pt > 135) this.next(); }
  }
  // rơi xuống nước: mất wr máu, chìm và trôi tới khe trống gần nhất, rồi được bật lên phía bệ với đủ lượt nhảy. Vừa bật lên mà rơi lại ngay thì không mất thêm
  sink(q) {
    const b = q.b, h = b.p[P]; let L = null, bd = 1e9; for (const [x, s] of this.map.up) for (const k of [1, -1]) { const d = Math.abs(x * k - h.x); if (d < bd) { bd = d; L = [x * k, s * k]; } }
    const lo = q.wet > 0 ? 0 : Math.min(this.wr, this.tap ? q.hp - 1 : q.hp); q.hp -= lo; if (q.hp <= 0) { q.hp = 0; q.ko = 2; this.emit('fall', q.i, h.x, this.map.kill); this.emit('ko', q.i, h.x, this.map.kill, 1); return; }
    this.emit('dip', q.i, h.x, this.map.sea, lo); q.dip = 1; q.dn = 18 + (bd / 24 | 0); q.dx = L[0]; q.ds = L[1]; q.dash = null; q.hold = 0; q.jc = 0; q.sh = q.ct = 0; q.guard = 0; b.guard = 0; b.act = null; b.float = 0; b.stun = 0; b.ix = b.iy = 0; b.drive = 0; q.inv = Math.max(q.inv, q.dn + 45); q.ghost = Math.max(q.ghost, q.dn + 30);
  }
  dipping(q) {
    const b = q.b, h = b.p[P], n = q.dn - q.dip + 1; b.tone = 1; b.stun = 0; b.drive = 0; b.ix = b.iy = 0;
    if (q.dip++ < q.dn) { b.path = [(q.dx - h.x) / Math.max(1, Math.min(n, 8)) * (n > 8 ? Math.min(1, 10 / n) : 1), clamp((this.map.sea + 150 - h.y) * 0.12, -12, 14)]; return; }
    let y = -40, tx = q.dx + q.ds * 200, bd = 1e9; for (const w of this.W) if (!w.slab && !w.ex) { const x = clamp(q.dx, w.x - w.w / 2 + 110, w.x + w.w / 2 - 110), d = Math.abs(x - q.dx) + ((x - q.dx) * q.ds < 0 ? 400 : 0); if (d < bd) { bd = d; tx = x; y = w.y; } } q.lx = tx || 1; q.ly = y; const v = Math.sqrt(0.75 * (h.y - y + 330)) * 1.1; b.path = 0; for (const z of b.p) { z.vx = q.ds * 2 + (z.vx - h.vx) * 0.2; z.vy = -v + (z.vy - h.vy) * 0.2; }
    q.dip = 0; q.wet = 110; q.aj = 0; q.hu = 1; q.wj = 3; q.jl = 9; q.dr = 0; b.gr = 0; b.fly = 0; this.emit('leap', q.i, q.dx, this.map.sea);
  }
  control(q, e, I) {
    if (q.wet > 0) q.wet--; if (q.dip) { this.dipping(q); q.last = I.hit; q.up = 0; for (let k = 0; k < 3; k++) if (q.cd[k] > 0) q.cd[k]--; if (q.inv > 0) q.inv--; if (q.ghost > 0) q.ghost--; return; }
    const b = q.b, pe = b.p[P]; for (let k = 0; k < 3; k++) if (q.cd[k] > 0) q.cd[k]--; if (q.inv > 0) q.inv--; if (q.ghost > 0) q.ghost--; if (q.touch > 0) q.touch--; if (q.comboT > 0 && --q.comboT === 0) q.combo = 0; if (this.ph === 1) q.en = Math.min(100, q.en + EN[2]);
    b.guard = 0; q.guard = 0; if (q.sh > 0) q.sh--; if (q.shc > 0) q.shc--; if (q.ct > 0) q.ct--; const act0 = b.act;
    // hb: bấm giữ đánh trong lúc còn đang ra chiêu thì vẫn được tính, chiêu xong là nạp tiếp luôn. Nhát chém hiện sau lưng trúng rồi thì bỏ phần thu tay để nối ngay
    if (!I.hit || q.ko || b.stun > 0) q.hb = 0; else if (q.hb > 0 || !q.last && (q.dash || act0 && act0.n !== 'win')) q.hb++; if (q.hb > 3 && act0 && act0.noi && q.hitDone && act0.t > act0.W + 5) { b.act = null; q.noi = 1; } if (q.noi && !I.hit && !q.last) q.noi = 0;
    if (q.ko || b.stun > 0 || b.tone < 0.5) { b.drive = 0; b.crouch *= 0.8; q.jc = 0; q.hold = 0; if (act0 && act0.W === 999) b.act = null; q.last = I.hit; q.up = 0; b.ix = b.iy = 0; if (q.dash) { q.dash = null; b.path = 0; } return; }
    let ax = clamp(I.x, -127, 127) / 100; if (q.dr) { if (Math.abs(ax) > 0.15 || b.gr > 0 && q.jl <= 0) q.dr = 0; else ax = q.dr; } if (q.noi && I.hit && Math.abs(I.x) < 19) { const X = e.b.p[P].x - pe.x; if (Math.abs(X) > 120) ax = X > 0 ? 1 : -1; }   // giữ đánh để nối sau nhát chém sau lưng: tự áp sát theo người vừa văng
    const up = I.y < -60 && -I.y > 0.9 * Math.abs(I.x), dn = I.y > 70 && I.y > Math.abs(I.x), act = b.act, busy = act && act.n !== 'win' && (act.n !== 'tap' && act.n !== 'strong');
    if (q.dash) { q.jc = 0; this.dashing(q, e); b.drive = 0; q.last = I.hit; q.up = up ? 1 : 0; return; }
    b.ix = Math.abs(I.x) > 18 ? clamp(I.x / 115, -1, 1) : 0; b.iy = Math.abs(I.y) > 18 ? clamp(I.y / 115, -1, 1) : 0; if (busy) b.ix *= 0.6; if (q.lx) { if (b.gr > 0 || q.wet <= 0) q.lx = 0; else { const lo = pe.y > q.ly - 70 && pe.vy < 2; if (!lo && Math.abs(I.x) > 18) q.lx = 0; else { b.ix = clamp(((lo ? q.dx : q.lx) - pe.x) / 90 - pe.vx * 0.14, -1, 1); if (lo) { b.iy = 0; b.drop = Math.max(b.drop, 2); } } } }   // vừa được nước bật lên: đi thẳng qua khe tới khi cao hơn mặt bệ rồi mới lái; không chạm cần thì tự đáp xuống bệ gần nhất
    // chạm tường mà cần không kéo xuống thì đạp tường bật lên, càng đạp liền càng yếu
    if (q.wk > 0) q.wk--; if (b.gr > 0) q.wj = 3; else if (b.wt > 0 && q.wk <= 0 && q.wj > 0 && I.y < -20 && !busy && pe.vy > -9) { const v = WV * (0.55 + 0.15 * q.wj); for (const z of b.p) { z.vy = -v + (z.vy - pe.vy) * 0.3; z.vx = b.wn * WX + (z.vx - pe.vx) * 0.3; } q.wj--; q.wk = 22; b.wt = 0; b.leg ^= 1; this.emit('kick', q.i, pe.x - b.wn * 24, pe.y + 30, b.wn); }
    // đi, quay mặt
    const sp = KT[q.ch].sp * (q.hold > 0 ? 0.75 : q.jc > 0 && b.gr > 0 ? 0.88 : 1); b.drive = Math.abs(ax) > 0.18 && !busy && !(act && act.n === 'win') ? clamp(ax * 1.15, -1, 1) * sp : 0;
    const dx = e.b.p[P].x - pe.x; if (!act || act.n === 'win') { const want = Math.abs(ax) > 0.25 && Math.abs(dx) > (q.free ? 210 : 300) ? (ax > 0 ? 1 : -1) : dx > 14 ? 1 : dx < -14 ? -1 : b.f; q.free = Math.abs(dx) > (q.free ? 210 : 300) ? 1 : 0; if (q.tn > 0) q.tn--; else if (want !== b.f) { b.f = want; q.tn = 9; } }
    // thủ
    if (dn && b.gr > 0) { if (!act) { q.guard = 1; b.guard = 1; b.drive = 0; } } q.down = dn ? 1 : 0;
    // trên không cũng nạp và bật được, bốn lần liền, lần sau yếu hơn lần trước (AJ; aj: số lần đã bật, chạm đất thì về 0); vừa bật xong phải nhả cần rồi gạt lên mới nạp tiếp (hu)
    // giữ cần lên: thanh nhảy đầy dần, thả ra là bật, càng đầy càng cao; đầy hẳn thì tự bật; giữ tiếp thì chạm đất lại nạp từ đầu
    let cr = q.guard ? 0.8 : 0; const gd = b.gr > 0; if (gd && q.jl <= 0) q.aj = 0; if (!up) q.hu = 0; const can = gd || !q.hu && q.aj < AJ.length;
    const leap = () => { const u = Math.max(JM, Math.min(1, q.jc)), k = Math.sqrt(u), x = Math.abs(ax) > 0.15 ? ax : q.jx; q.dr = Math.abs(ax) > 0.15 ? 0 : q.jx * 0.6; q.jc = 0; q.hu = 1; const w = gd ? 1 : AJ[q.aj]; if (!gd) q.aj++; this.jump(q, JV * k * w, x, gd ? 0 : 1); };
    if (up && !busy && !q.guard && q.jl <= 0 && can) { if (!q.jc) q.jx = 0; if (Math.abs(ax) > 0.15) q.jx = ax; q.jc += 1 / JC; cr = 0.12 + 0.3 * q.jc; if (q.jc >= 0.999) leap(); }
    else if (q.jc > 0) { if (!up && !dn && !busy && q.jl <= 0 && q.jc > 0.08 && q.up && can) leap(); else q.jc = Math.max(0, q.jc - 0.17); }
    if (q.jl > 0) q.jl--; q.up = up ? 1 : 0; b.crouch += (cr - b.crouch) * (cr ? 0.5 : 0.3);
    // đánh: chạm là vung, giữ rồi thả là vung mạnh
    if (I.hit && (!q.last || q.hb > 0) && !act && !q.guard) { b.act = { n: 'tap', t: 0, W: 999, end: 0 }; q.hold = 1 + Math.min(20, q.hb); q.hb = 0; q.hitDone = 0; this.emit('wind', q.i, pe.x, pe.y); }
    else if (q.hold > 0) { if (I.hit && q.hold < 70) { q.hold++; if (q.hold === 30) this.emit('charge', q.i, pe.x, pe.y); } else { const a = b.act; if (a) { const pw = q.hold < 14 ? 0 : Math.min(1, (q.hold - 8) / 42); a.n = pw > 0 ? 'strong' : 'tap'; a.W = Math.max(a.t + 1, 7); a.end = a.W + (pw > 0 ? 27 : 18); a.pw = pw; q.pwr = pw; // đánh theo hướng cần; địch ở gần đúng phía đó, hoặc không đẩy cần, thì tự nhắm vào địch
          { let X = I.x / 127, Y = I.y / 127; const t = e.b.p[N], o = b.p[N], ex = t.x - o.x, ey = t.y + 20 - o.y, ed = len(ex, ey) || 1, m = len(X, Y); if (m < 0.3 || ed < 330 && (X * ex + Y * ey) / (m * ed) > 0.1) { X = ex / ed; Y = ey / ed; if (m < 0.3 && ed > 420) { X = b.f; Y = 0.25; } } else { X /= m; Y /= m; } if (Math.abs(X) > 0.2) b.f = X > 0 ? 1 : -1; a.dx = X; a.dy = Y; a.an = angTo(Math.max(0.05, X * b.f), Y); }
          const l = (pw > 0 ? 9 + 6 * pw + (q.noi ? 8 : 0) : 5.5) * (b.gr > 0 ? 1 : 0.5); b.push(a.dx * l, b.gr > 0 ? -1 : a.dy * l * 0.8); this.emit('swing', q.i, pe.x, pe.y, pw); } q.hold = 0; } }
    q.last = I.hit;
    if (I.s && !q.hold && !(act && act.n !== 'win')) { this.skill(q, e, I); this.tu = 0; }
  }
  jump(q, v, ax, air = 0) { const b = q.b, pl = this.W[b.on]; for (const z of b.p) z.vy = -v + (z.vy - b.p[P].vy) * 0.3 + (pl && !air ? Math.min(0, pl.vy) : 0); b.push(ax * 3.2, 0); if (pl && !air) { const d = this.dips[b.on]; if (d) d.v += 3.4; } b.gr = 0; b.leg ^= 1; b.fly = 0; q.jl = 9; this.emit('jump', q.i, b.p[P].x, air ? b.p[P].y + 70 : b.gy, air); }
  aim(q, e, I) { const o = q.b.p[N], t = e.b.p[N]; let x = I.ax / 127, y = I.ay / 127, m = len(x, y), auto = 0; if (m < 0.2) { x = t.x - o.x; y = t.y - o.y; m = len(x, y) || 1; auto = 1; const d = m; return { x: x / d, y: y / d, m: 1, d, auto }; } return { x: x / m, y: y / m, m: Math.min(1, m), d: 0, auto }; }
  skill(q, e, I) {
    this.tu = I.s; const s = I.s, b = q.b, o = b.p[N], A = this.aim(q, e, I), t = e.b.p; if (s === 4) { if (q.en < 100) return; q.en = 0; } else { if (q.cd[s - 1] > 0) return; q.cd[s - 1] = KT[q.ch].cd[s - 1]; } if (Math.abs(A.x) > 0.12) b.f = A.x > 0 ? 1 : -1; const an = angTo(A.x * b.f, A.y), cx = (b.p[P].x + o.x) / 2, cy = (b.p[P].y + o.y) / 2; this.emit('cast', q.i, o.x, o.y, s, A.x, A.y); q.hitDone = 0;
    if (s === 4) { b.act = { n: 'raise', t: 0, end: 46 }; this.fz = q.ch && q.ch !== 7 ? 36 : 14; q.inv = Math.max(q.inv, 24); this.emit('ult', q.i, o.x, o.y); if (UL[q.ch]) ult(this, q, e); else if (q.ch === 0) this.add('sq', q.i, { n: 0, x: t[P].x, y: -760, st: 0 }); else { let x = t[N].x - o.x, y = t[N].y - o.y; const d = len(x, y) || 1, r = Math.min(d, 560); this.add('tri', q.i, { x: o.x + x / d * r, y: Math.min(o.y + y / d * r, this.gy(o.x + x / d * r, o.y + y / d * r) - 120), a: 0, r: UR + 60 }); } return; }
    if (SK[q.ch]) { SK[q.ch][s - 1](this, q, e, A, an); return; }
    if (q.ch === 0) {
      if (s === 1) { const L = A.auto ? clamp(A.d + 90, 240, 430) : 190 + 240 * A.m, n = 14; q.dash = { k: 1, t: 0, n, vx: A.x * L / n, vy: A.y * L / n, x0: cx, y0: cy }; b.act = { n: 'dash', t: 0, end: n + 6, an }; q.inv = 0; this.emit('hypo', q.i, cx, cy, L, A.x, A.y); }
      if (s === 2) { b.act = { n: 'cast', t: 0, end: 24, an }; this.add('wave', q.i, { x: o.x + A.x * 60, y: o.y + 14 + A.y * 60, vx: A.x * 14, vy: A.y * 14, dx: A.x, dy: A.y, bx: o.x + A.x * 60, by: o.y + 14 + A.y * 60, n: 0, hits: 0, last: -99 }); b.push(-A.x * 2.5, -A.y * 2.5); }
      if (s === 3) { const L = 200 + 180 * A.m, ex = e.b.p[P].x, ey = e.b.p[P].y, ox = ex - b.p[P].x, oy = ey - b.p[P].y, al = ox * A.x + oy * A.y, pr = len(ox - A.x * al, oy - A.y * al), near = al > 0 && al < 620 && pr < 170; let X = b.p[P].x + A.x * L, Y = b.p[P].y + A.y * L, back = 0; if (near) { back = 1; const sd = ox > 0 ? 1 : -1; X = ex + sd * 105; Y = ey; if (this.gy(X, Y) > 800) X = ex - sd * 105; } q.dash = { k: 3, t: 0, n: 13, X, Y, x0: b.p[P].x, y0: b.p[P].y, back }; q.inv = 30; q.ghost = 24; b.act = null; this.emit('ghost', q.i, b.p[P].x, b.p[P].y, 0, X, Y); }
    } else {
      if (s === 1) { const L = A.auto ? clamp(A.d + 70, 200, 440) : 180 + 260 * A.m, n = 19, sy = A.y > 0.5 ? 1 : -1; q.dash = { k: 1, t: 0, n, x0: cx, y0: cy, dx: A.x * L, dy: A.y * L, h: 95 * sy, px: cx, py: cy }; b.act = { n: 'dash', t: 0, end: n + 8, an }; this.emit('chord', q.i, cx, cy, sy * 95, A.x * L, A.y * L); }
      if (s === 2) { const x0 = o.x + b.f * 40, y0 = o.y - 10; let x1, y1, x2, y2; if (A.auto) { x2 = t[N].x; y2 = t[N].y + 20; x1 = (x0 + x2) / 2; y1 = Math.min(y0, y2) - 150; } else { x1 = x0 + A.x * (140 + 220 * A.m); y1 = y0 + A.y * (140 + 220 * A.m); const f = (t[N].x - x1) * A.x > -80; x2 = f ? t[N].x : x1 + (x1 - x0); y2 = f ? t[N].y + 20 : y1 + (y1 - y0) * 0.2; } b.act = { n: 'cast', t: 0, end: 26, an }; this.add('pln', q.i, { x: x0, y: y0, N: [x0, y0, x1, y1, x2, y2], u: 0, du: 15 / Math.max(260, len(x2 - x0, y2 - y0) + 0.35 * len(x1 - (x0 + x2) / 2, y1 - (y0 + y2) / 2)), ox: x0, oy: y0 }); }
      if (s === 3) { const push = !A.auto && A.m < 0.5 ? 1 : 0, X = push ? cx : A.auto ? o.x + A.x * Math.min(A.d, 520) : o.x + A.x * 520 * A.m, Y = push ? cy : A.auto ? o.y + A.y * Math.min(A.d, 520) : o.y + A.y * 520 * A.m; b.act = { n: push ? 'raise' : 'cast', t: 0, end: 30, an }; this.add('ring', q.i, { x: X, y: Y, r: push ? 215 : 190, push }); }
    }
  }
  gy(x, y) { let g = 2000; for (const q of this.W) if (Math.abs(x - q.x) < q.w / 2 && q.y > y - 10 && q.y < g) g = q.y; return g; }
  add(k, ow, o) { this.o.push({ k, ow, t: 0, dead: 0, tu: this.tu, ...o }); }
  dashing(q, e) {
    const b = q.b, d = q.dash, o = b.p; d.t++; const cx = (o[P].x + o[N].x) / 2, cy = (o[P].y + o[N].y) / 2;
    if (d.k === 3) { const u = Math.min(1, d.t / d.n), s = u * u * (3 - 2 * u), X = d.x0 + (d.X - d.x0) * s, Y = d.y0 + (d.Y - d.y0) * s; b.path = [X - o[P].x, Y - o[P].y]; if (d.t >= d.n) { q.dash = null; b.path = 0; b.slow(0.1); b.tone = 1; const dx = e.b.p[P].x - o[P].x; b.f = dx > 0 ? 1 : -1; this.emit('ghost', q.i, o[P].x, o[P].y, 1); if (d.back) { b.act = { n: 'strong', t: 5, W: 8, end: 40, pw: 0.45, noi: 1, tu: 3 }; q.pwr = 0.45; q.hitDone = 0; this.emit('swing', q.i, o[P].x, o[P].y, 0.45); } } return; }
    if (q.ch === 0) b.path = [d.vx, d.vy]; else { const u = d.t / d.n, X = d.x0 + d.dx * u, Y = d.y0 + d.dy * u + d.h * 4 * u * (1 - u); b.path = [(X - d.px), (Y - d.py)]; d.px = X; d.py = Y; b.act.an = angTo(b.path[0] * b.f, b.path[1]); }
    this.dashHit(q, e);
    // đụng nền thì dừng
    if (d.t >= d.n || (b.path[1] > 4 && o[P].y > this.gy(o[P].x, o[P].y - 60) - 40 && o[P].y < this.gy(o[P].x, o[P].y - 60) + 60)) { q.dash = null; b.path = 0; b.slow(0.3); }
  }
  dashHit(q, e, near = 0) {
    if (q.hitDone || !q.b.path) return; this.tu = 1; const o = q.b.p, t = e.b.p, w = q.ch === 7 ? 32 : 26; let at = segHit(o[HF], o[T], e.b, w); if (at < 0) at = segHit(o[P], o[N], e.b, w + 10); if (at < 0 && near) at = N; if (at < 0) return;
    const [vx, vy] = q.b.path, l = len(vx, vy) || 1; if (this.hurt(e, q.ch === 7 ? 10 : 14, vx / l, vy / l - 0.5, q.ch === 7 ? 17 : 19, t[at].x, t[at].y, { stun: 26, fz: 8, pw: 2, at })) q.hitDone = 1;
  }
  // thân đặc: chạm là dừng, muốn sang bên kia thì nhảy qua đầu; chỉ chiêu dịch chuyển (ghost) mới xuyên. Cả người cùng dời một khối nên không rung
  solid() {
    const [p, q] = this.p, A = p.b, B = q.b, a = A.p, b = B.p; if (this.ph === 2 || p.ko || q.ko || p.ghost || q.ghost || p.dash && p.dash.k === 3 && !p.dash.zip || q.dash && q.dash.k === 3 && !q.dash.zip) { this.sd = q.b.p[P].x > p.b.p[P].x ? 1 : -1; return; }
    // quãng dời tương đối trong khung này; đi nhanh thì dò từng chặng ngắn để không lọt qua nhau
    const mx = b[P].x - b[P].ox - a[P].x + a[P].ox, my = b[P].y - b[P].oy - a[P].y + a[P].oy, l = len(mx, my), n = l > 20 ? Math.ceil(l / 20) : 1; let g = null, bx = 0, by = 0;
    for (let k = 1; k <= n; k++) { const z = k / n - 1; g = bodyGap(a, b, mx * z, my * z); if (g[0] < GAP) { bx = mx * z; by = my * z; break; } g = null; } if (!g) { this.sd = b[P].x > a[P].x ? 1 : -1; return; }   // sd: bên nào đứng bên nào lúc còn rời nhau, chạm rồi thì chỉ đẩy về đúng bên ấy
    const d = g[0]; let nx = d > 0.01 ? g[1] / d : g[1], ny = d > 0.01 ? g[2] / d : 0; const top = Math.abs(ny) > 0.6 && Math.abs(b[P].y - a[P].y) > 110; const e = Math.min(GAP - d, top ? 9 : 24);   // top: một người ở trên đầu người kia
    if (!top) { ny *= 0.3; if (nx * this.sd < 0.2) nx = this.sd * Math.max(0.5, Math.abs(nx)); const m = len(nx, ny) || 1; nx /= m; ny /= m; }
    const X = bx + nx * e, Y = by + ny * e, gA = A.gr > 0, gB = B.gr > 0;
    // chia phần dời: đang đứng thì không bị ép xuống sàn, không bị đẩy khỏi mép bệ hay vào tường
    const stuck = (z, dx) => { const h = z.p[P]; if (z.edge && Math.abs(h.x + dx) > z.edge - 34 && h.x * dx > 0) return 1; const w = z.gr > 0 && this.W[z.on]; return w && Math.abs(h.x + dx - w.x) > w.w / 2 - 24 && (h.x - w.x) * dx > 0 && this.gy(h.x + dx + (dx > 0 ? 30 : -30), z.gy - 40) > z.gy + 60 ? 1 : 0; };
    const sA = stuck(A, -X), sB = stuck(B, X), kx = sA === sB ? 0.5 : sA ? 1 : 0, ky = gA && !gB ? 1 : gB && !gA ? 0 : 0.5;   // phần của người thứ hai
    A.move(-X * (1 - kx), gA ? 0 : -Y * (1 - ky)); B.move(X * kx, gB ? 0 : Y * ky);
    const vn = (b[P].vx - a[P].vx) * nx + (b[P].vy - a[P].vy) * ny; if (vn < 0) { A.push(vn * nx * (1 - kx), gA ? 0 : vn * ny * (1 - ky)); B.push(-vn * nx * kx, gB ? 0 : -vn * ny * ky); }
    if (top) { const u = ny > 0 ? p : q, w = ny > 0 ? q : p, dx = u.b.p[P].x - w.b.p[N].x, s = Math.abs(dx) > 8 ? (dx > 0 ? 1 : -1) : Math.abs(u.b.p[P].vx) > 0.6 ? (u.b.p[P].vx > 0 ? 1 : -1) : u.b.f; if (u.b.gr <= 0) u.b.push(s * 0.9, 0); }   // rơi trúng đầu thì trượt sang bên
    for (const [z, o] of [[p, q], [q, p]]) if (z.dash) { if (!z.dash.zip) this.dashHit(z, o, 1); z.dash = null; z.b.path = 0; z.b.slow(0.3); }   // lao trúng ai thì dừng ngay ở người đó
  }
  weapons() {
    for (const q of this.p) {
      const e = this.p[1 - q.i], b = q.b, a = b.act; if (q.ko || e.ko) continue; this.tu = a && a.tu || 0;
      if (a && (a.n === 'tap' || a.n === 'strong') && a.t >= a.W && a.t < a.W + 11 && !q.hitDone) { const k = KT[q.ch], tp = b.p[T], hp = b.p[HF]; if (!a.br) for (const z of this.W) if (z.ex && z.ex.ow !== q.i && (Math.abs(tp.x - z.x) < z.w / 2 + 26 && tp.y > z.y - 26 && tp.y < z.y + z.h + 26 || Math.abs(hp.x - z.x) < z.w / 2 + 30 && hp.y > z.y - 26 && hp.y < z.y + z.h + 26)) { a.br = 1; bash(this, z, q.i, 1 + 2 * (a.pw || 0)); } const h = caneHit(b, e.b, k.rw, 1); if (h >= 0) { const pw = q.pwr = a.pw || 0, t = e.b.p[h], ty = (a.dy ?? 0) * 0.8 - (pw > 0 ? 0.55 : 0.32); if (this.hurt(e, k.tap + k.hv * pw, a.dx ?? b.f, ty, 8 + 14 * pw, t.x, t.y, { stun: 13 + 14 * pw, fz: pw > 0.3 ? 8 : 4, pw: pw > 0.6 ? 2.4 : pw > 0 ? 1.6 : 0.9, at: h })) { q.hitDone = 1; b.push(b.f * 1.5, 0); } } }
      else if (!q.touch && b.stun <= 0) { const t = b.p[T], v = len(t.vx - e.b.p[N].vx, t.vy - e.b.p[N].vy); if (v > 17) { const h = caneHit(b, e.b, 0); if (h >= 0 && !(a && a.W && a.t >= a.W)) { const z = e.b.p[h]; if (this.hurt(e, q.ch === 7 ? 2.4 : 3.2, t.vx, -6, 7, z.x, z.y, { stun: 8, pw: 0.4, fz: 2, at: h, keep: 1, nhe: 1 })) { q.touch = 50; b.push(t.vx > 0 ? -1.6 : 1.6, -0.6); } } } }
    }
  }
  inBox(x, y, r) { for (const q of this.W) { if (Math.abs(x - q.x) < q.w / 2 + r && y > q.y - r && y < q.y + q.h + r) return q; } return null; }
  near(e, x, y, r) { const o = { x, y }; return segHit(o, o, e.b, r); }
  objs() {
    for (const o of this.o) {
      o.t++; this.tu = o.tu; const e = this.p[1 - o.ow], q = this.p[o.ow], t = e.b.p; if (OB[o.k]) { OB[o.k](this, o, q, e); continue; }
      if (o.k === 'wave') {
        // dây đàn rung: tiến theo hướng bắn mà lượn sóng, biên độ rộng dần, xuyên qua bệ và tường. vx, vy là vận tốc thật của khung này
        const X = o.x, Y = o.y, v = o.hits ? 9 : 14, w = sn(o.t * 0.2) * Math.min(105, 14 + o.t * 2.1); o.bx += o.dx * v; o.by += o.dy * v; o.x = o.bx - o.dy * w; o.y = o.by + o.dx * w; o.vx = o.x - X; o.vy = o.y - Y; const tu = this.inBox(o.x, o.y, 20); if (tu && tu.ex && tu.k === 'wal' && tu.ex.ow !== o.ow) { o.dead = 1; this.emit('puff', o.ow, o.x, o.y); bash(this, tu, o.ow, 1); continue; }   // tủ ngăn kéo chặn được sóng
       
        if (o.t - o.last > 11 && o.hits < 3) { const h = this.near(e, o.x, o.y, 44); if (h >= 0) { o.last = o.t; o.hits++; this.hurt(e, 5, o.dx, o.dy - 0.35, o.hits === 3 ? 13 : 7, t[h].x, t[h].y, { stun: 16, fz: 3, pw: 1, at: h }); } } if (o.t > 105 || o.hits >= 3 || Math.abs(o.bx) > this.map.wall + 200) o.dead = 1;
      } else if (o.k === 'sq') {   // ba khối vuông 9, 16, 25
        const S = [150, 200, 250][o.n]; o.st++; if (o.st < 30) { if (o.st < 20 && !e.ko) o.x += (t[P].x - o.x) * 0.35; o.y = -900; } else { if (o.st === 30) { o.y = Math.min(t[P].y - 700, -560); o.vy = 26; o.g = this.gy(o.x, t[P].y - 60); o.hit = 0; } o.vy += 2.4; o.y += o.vy; const bot = o.y + S / 2; if (!o.hit && Math.abs(t[N].x - o.x) < S / 2 + 26 && t[P].y > o.y - S / 2 - 40 && t[H].y < bot + 14) { if (this.hurt(e, [9, 11, 15][o.n], (t[N].x - o.x) / S, o.n === 2 ? -1 : -0.5, [11, 13, 27][o.n], t[N].x, t[N].y, { stun: [20, 22, 34][o.n], fz: o.n === 2 ? 12 : 6, pw: 2 + o.n * 0.3, pierce: 1, at: N })) o.hit = 1; } if (bot >= o.g || o.y > 1200) { if (o.y <= 1200) { this.emit('slam', o.ow, o.x, o.g, S, o.n); for (const d of [this.p[0]]) void d; } if (o.n < 2) this.add('sq', o.ow, { n: o.n + 1, x: t[P].x, y: -900, st: 6 }); this.add('sqr', o.ow, { x: o.x, y: Math.min(o.g, 1300) - S / 2, S, n: o.n }); o.dead = 1; } }
      } else if (o.k === 'sqr') { if (o.t > 34) o.dead = 1; } else if (o.k === 'pln') {
        const [a, b, c, d, f, g] = o.N; o.u += o.du * (0.7 + 0.6 * Math.min(1, o.t / 14)); const u = o.u, l0 = (1 - 2 * u) * (1 - u), l1 = 4 * u * (1 - u), l2 = u * (2 * u - 1), x = a * l0 + c * l1 + f * l2, y = b * l0 + d * l1 + g * l2; o.ox = o.x; o.oy = o.y; o.x = x; o.y = y; const h = this.near(e, x, y, 34); if (h >= 0) { const l = len(x - o.ox, y - o.oy) || 1; if (this.hurt(e, 11, (x - o.ox) / l, (y - o.oy) / l * 0.5 - 0.5, 16, t[h].x, t[h].y, { stun: 24, fz: 7, pw: 2, at: h })) { o.dead = 1; } } const w = this.inBox(x, y, 2); if (o.u > 1.02 && w || o.u > 2.1 || y > 1000) { o.dead = 1; this.emit('pop', o.ow, x, y); }
      } else if (o.k === 'ring') {
        if (o.t === 12) this.emit('ring', o.ow, o.x, o.y, o.push); if (o.t >= 12) pha(this, o.ow, o.x, o.y, o.r, ['wave', 'dov', 'qil', 'ray']); const dx = o.x - t[N].x, dy = o.y - t[N].y, d = len(dx, dy) || 1; if (o.t >= 12 && !e.ko && e.inv <= 0) { if (o.push) { if (o.t === 12 && d < o.r + 40) this.hurt(e, 8, -dx, -dy - d * 0.5, 23, t[N].x, t[N].y, { stun: 26, fz: 6, pw: 1.8 }); } else if (d < o.r + 50) { e.b.push(dx / d * 1.1, dy / d * 1.1 - 0.1); e.b.slow(0.95); if (o.t % 14 === 0) this.hurt(e, 1.1, dx, dy, 1, t[N].x, t[N].y, { stun: 10, pw: 0.3, keep: 1 }); } } if (o.t > (o.push ? 26 : 56)) { if (!o.push && d < 110) this.hurt(e, 4, q.b.f, -1.2, 12, t[N].x, t[N].y, { stun: 14, fz: 4, pw: 1.4 }); o.dead = 1; }
      } else if (o.k === 'tri') {   // ba thiên thể
        const Tt = 92; if (o.t < 20) o.r = UR + 60 * (1 - o.t / 20); else if (o.t > Tt) o.r = UR * Math.max(0, 1 - (o.t - Tt) / 12); o.a += o.t < 20 ? 0.03 : 0.085 + o.t * 0.0007; const dx = o.x - t[N].x, dy = o.y - t[N].y, d = len(dx, dy) || 1; if (o.t >= 18 && !e.ko && d < UR + 70 && (e.inv <= 0 || o.got)) { o.got = 1; e.b.float = [o.x, o.y + 40, 0.035]; e.b.stun = Math.max(e.b.stun, 8); if (o.t < Tt && o.t % 9 === 0) this.hurt(e, 0.9, -dx, -dy, 7, t[N].x, t[N].y, { stun: 10, keep: 1, pw: 0.8, fz: 2, pierce: 1 }); } else if (!o.got) e.b.float = e.b.float && 0; if (o.t === Tt + 12) { e.b.float = 0; this.emit('nova', o.ow, o.x, o.y, o.got ? 1 : 0); if (d < UR + 40 && !e.ko) this.hurt(e, 11, (t[N].x - q.b.p[N].x) / 400, -0.75, 29, t[N].x, t[N].y, { stun: 36, fz: 14, pw: 3, pierce: 1 }); o.dead = 1; } if (e.ko) e.b.float = 0;
      }
    }
    if (this.o.some((o) => o.dead)) this.o = this.o.filter((o) => !o.dead);
  }
  hash() { let h = 2166136261; const f = new Float64Array(1), u = new Uint32Array(f.buffer), a = (v) => { f[0] = v; h = Math.imul(h ^ u[0], 16777619); h = Math.imul(h ^ u[1], 16777619); }; for (const q of this.p) { a(q.hp); a(q.en); for (const z of q.b.p) { a(z.x); a(z.y); } } for (const o of this.o) { a(o.x); a(o.y); } for (const o of this.X) { a(o.x); a(o.y); a(o.hp); } return h >>> 0; }
}
