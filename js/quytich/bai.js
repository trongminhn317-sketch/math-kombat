// Luyện tập của Quỹ Tích, phần luật (không đụng tới màn hình nên máy thử được): danh sách bài, người tập cùng, người bấm mẫu và bộ chấm bài.
// tools/test-learn-quytich.mjs cho máy bấm theo mẫu để bảo đảm bài nào cũng làm được, còn đứng yên thì không bài nào tự đạt.
import { Sim, blank, VH, P } from './sim.js';
import { CHARS } from './chars.js';

export const SAN = 3;   // tập ở Quảng trường phẳng: không có bệ, không có nước
export const DOI = (c) => (c === 7 ? 0 : 7);   // người đứng cho tập
const U = 127;

// ---------- bài ----------
// need: làm đúng mấy lần thì xong. at: đứng cách nhau bao xa. foe: 'yen' đứng yên, 'danh' cứ một lúc lại đánh. seq: các đòn phải trúng nối nhau, S1..S3 là chiêu, W là đánh nhanh, G là giữ rồi thả
const CB = [
  { id: 'di', sign: 'move', t: 'Đi lại', s: 'Qua trái, qua phải', keys: ['L', 'R'], need: 1, at: 520, tip: ['Kéo cần sang trái một đoạn, rồi kéo sang phải.', 'Giữ phím sang trái một đoạn, rồi giữ phím sang phải.'], mau: [{ x: -U, n: 45 }, { x: U, n: 60 }] },
  { id: 'nhay', sign: 'up', t: 'Nhảy cao', s: 'Giữ cho đầy thanh', keys: ['U'], need: 2, at: 420, tip: ['Kéo cần lên và giữ. Ba ô trên đầu đầy hết thì tự bật lên cao nhất.', 'Giữ phím nhảy. Ba ô trên đầu đầy hết thì tự bật lên cao nhất.'], mau: [{ y: -U, n: 55 }, { n: 60 }] },
  { id: 'bat', sign: 'up', t: 'Nhảy tiếp trên không', s: 'Hai lần liền', keys: ['U', 'U', 'U'], need: 2, at: 420, tip: ['Đang bay thì nhả cần rồi kéo lên lần nữa. Bật thêm hai lần trước khi chạm đất là được.', 'Đang bay thì nhả phím nhảy rồi bấm lại. Bật thêm hai lần trước khi chạm đất là được.'], mau: [{ y: -U, n: 40 }, { n: 5 }, { y: -U, n: 14 }, { n: 5 }, { y: -U, n: 14 }, { n: 80 }] },
  { id: 'do', sign: 'shield', t: 'Đỡ đòn', s: 'Chỉ mất một phần ba máu', keys: ['D'], need: 3, at: 190, foe: 'danh', tip: ['Thấy đối thủ vung tay thì kéo cần xuống và giữ.', 'Thấy đối thủ vung tay thì giữ phím xuống.'], mau: [{ y: U, n: 400 }] },
  { id: 'nhanh', sign: 'throw', t: 'Đánh nhanh', s: 'Chạm một cái', keys: ['W'], need: 3, at: 260, tip: ['Lại gần rồi chạm nút ĐÁNH.', 'Lại gần rồi bấm phím đánh, nhả ngay.'], mau: [{ k: 'W' }] },
  { id: 'vang', sign: 'burst', t: 'Đánh văng', s: 'Giữ rồi thả', keys: ['G'], need: 2, at: 300, tip: ['Giữ nút ĐÁNH hơn nửa giây, tới sát rồi thả ra.', 'Giữ phím đánh hơn nửa giây, tới sát rồi thả ra.'], mau: [{ k: 'G' }] },
];
// mỗi người: đứng cách bao xa khi tập chiêu 1, 2, 3, chiêu cuối; ai cần đối thủ ra đòn thì ghi số chiêu vào DANH; và các combo
const XA = [[260, 420, 300, 420], [200, 130, 130, 300], [300, 420, 420, 360], [200, 180, 330, 260], [330, 420, 420, 300], [420, 300, 150, 420], [240, 420, 190, 360], [260, 420, 300, 380]];
const DANH = { 3: [1] };
const MEO = {
  1: ['Chạm nút 1. Bật lên đứng trên cầu, hoặc vẽ cầu trúng đối thủ, đều được.', 'Ra chiêu rồi áp sát để cây bút quệt trúng.', 'Bật khiên rồi đứng sát đối thủ, chờ khiên nổ.'],
  3: ['Lại gần rồi đấm.', 'Đợi đối thủ sắp đánh thì đứng thế. Bị đánh trúng là tự phản lại.', 'Đứng xa một chút rồi ném, trúng là kéo họ về.'],
  5: ['Đứng xa rồi bắn.', 'Ném vòng số dư trúng đối thủ, lượt đi hay lượt về đều được.', 'Đứng sát rồi lùi ra, bóng giả ở lại sẽ nổ.'],
};
// mỗi combo: các đòn nối nhau và khoảng cách đứng. Chọn từ kết quả cho máy dò mọi cách nối
export const CO = [
  [['S3 G', 180], ['S2 S3 G', 260]], [['S2 G', 180], ['S3 W', 180]], [['S3 S1', 180], ['S2 S3 W', 260]], [['S3 S1', 180], ['S3 W G', 180]],
  [['S2 S1', 180], ['S2 W G', 180]], [['S1 S2', 180], ['S2 S1 W', 180]], [['S3 S1', 180], ['S3 W G', 260]], [['S3 S1', 260], ['S3 S2 W', 180]],
];
const TEN = (c, k) => (k === 'W' ? 'Đánh nhanh' : k === 'G' ? 'Đánh văng' : CHARS[c].n[+k[1] - 1]);
export function baiCua(c) {
  const A = CB.map((b) => ({ ...b, grp: 0, key: 'q.b.' + b.id })), n = CHARS[c].n, mv = CHARS[c].mv;
  for (let k = 0; k < 4; k++) { const d = DANH[c] && DANH[c].includes(k), K = k === 3 ? 'ULT' : 'S' + (k + 1), m = MEO[c] && MEO[c][k]; A.push({ grp: 1, key: `q.${c}.${k}`, k, t: n[k], s: k === 3 ? 'Chiêu cuối' : `Chiêu ${k + 1}`, keys: [K], need: k === 3 ? 1 : 2, at: XA[c][k], foe: d ? 'danh' : 'yen', tip: [m || mv[k], m || mv[k]], mau: [{ k: K }] }); }
  CO[c].forEach(([z, at], i) => { const q = z.split(' '); A.push({ grp: 2, key: `q.${c}.c${i}`, combo: 1, seq: q, t: q.map((k) => TEN(c, k)).join(' → '), s: `Nối ${q.length} đòn`, keys: q, need: 2, at, foe: 'yen', tip: q[1] === 'G' && c === 0 ? ['Vừa ra chiêu 3 là giữ luôn nút ĐÁNH, nhân vật tự áp sát theo. Tới gần thì thả.', 'Vừa ra chiêu 3 là giữ luôn phím đánh, nhân vật tự áp sát theo. Tới gần thì thả.'] : Array(2).fill('Đòn trước trúng rồi thì đánh tiếp ngay, trong khoảng một giây.'), mau: q.map((k) => ({ k })) }); });
  return A;
}

// ---------- sân tập ----------
// dựng trận tập: vào đánh luôn, không đếm hiệp, không ai hết máu
export function san(c, foe, map = SAN, at = 0) { const S = new Sim([c, foe], 0, map, VH, 20); vao(S, at); return S; }
export function vao(S, at) { S.tap = 1; S.ph = 1; S.pt = 0; S.ev.length = 0; if (at) { const [a, b] = S.p, x = a.b.p[P].x, y = b.b.p[P].x; a.b.move(-at / 2 - x, 0); b.b.move(at / 2 - y, 0); for (const q of S.p) for (const z of q.b.p) { z.ox = z.x; z.oy = z.y; } } }
// sau mỗi khung: hồi máu, hồi chiêu, đầy năng lượng theo lựa chọn
export class Hoi {
  constructor(o = {}) { this.mau = 1; this.chieu = 1; this.nl = 0; Object.assign(this, o); this.w = 0; }
  sau(S) {
    for (const q of S.p) if (this.mau && q.comboT === 0 && q.b.stun <= 0 && q.hp < 100) q.hp = Math.min(100, q.hp + 1.5); const a = S.p[0]; if (this.chieu && !a.b.act && !a.dash) for (let k = 0; k < 3; k++) a.cd[k] = Math.min(a.cd[k], 6);
    if (S.ev.some((e) => e.k === 'ult' && e.i === 0)) this.w = 260; if (this.w > 0) this.w--; else if (this.nl) a.en = 100;
  }
}
// người tập cùng: đứng yên, nhảy liên tục, luôn đỡ, đánh trả, hoặc cứ một lúc lại vung một đòn chậm cho dễ thấy
export class Ban {
  constructor(k = 'yen') { this.k = k; this.t = 0; this.w = 0; this.h = 0; }
  bam(S) {
    const I = blank(), q = S.p[1], e = S.p[0], dx = e.b.p[P].x - q.b.p[P].x, d = Math.abs(dx); this.t++;
    if (this.k === 'nhay') I.y = this.t % 70 < 34 ? -U : 0; else if (this.k === 'do') I.y = U;
    else if (this.k === 'tra') { if (q.b.stun > 0) this.w = 1; else if (this.w) { if (d > 190) I.x = Math.sign(dx) * U; else if (this.h++ < 3) I.hit = 1; else { this.w = 0; this.h = 0; } if (this.w && ++this.w > 160) this.w = this.h = 0; } }
    else if (this.k === 'danh') { const u = this.t % 110; if (u < 60) { if (d > 170) I.x = Math.sign(dx) * U; } else if (u < 90) I.hit = 1; }
    return I;
  }
}

// ---------- người bấm mẫu ----------
export class Mau {
  constructor(L) { this.L = L; this.i = 0; this.n = 0; this.c = 0; this.xong = 0; }
  bam(S, W) {
    const I = blank(), q = S.p[0], e = S.p[1], L = this.L, dx = e.b.p[P].x - q.b.p[P].x, d = Math.abs(dx), s = Math.sign(dx) * U; if (this.w > 0) { this.w--; return I; }
    if (L.combo) this.i = W.j; const b = L.mau[this.i]; if (this.xong || !b) return I;
    if (!b.k) { I.x = b.x || 0; I.y = b.y || 0; if (++this.n >= b.n) { this.n = 0; if (++this.i >= L.mau.length) this.i = 0; } return I; }
    const first = this.i === 0; if (this.li !== this.i) { this.li = this.i; this.n = this.c = 0; }
    if (this.c > 0) { this.c--; if (L.k === 1 && q.ch === 1 && d > 120) I.x = s; return I; }
    if (/^S|ULT/.test(b.k)) { const k = b.k === 'ULT' ? 4 : +b.k[1]; if (first && this.n++ < 26) return I; if (L.foe === 'danh' && !(e.hold > 14)) return I; const gan = L.combo && !first ? XA[q.ch][k - 1] : 0; if (gan && d > gan + 40) { I.x = s; return I; } if (!q.b.act && !q.dash && q.b.stun <= 0) { I.s = k; this.c = first ? 110 : 40; } return I; }
    // đánh thường: tới sát rồi đánh, đòn giữ thì vừa đi vừa nạp
    const R = 165; if (d > R - 20) I.x = s; if (b.k === 'W') { if (d < R && !q.b.act && q.b.stun <= 0) { I.hit = 1; this.c = 14; } } else if (L.combo || q.hold > 0 || !q.b.act) { I.hit = q.hold > (L.combo ? 26 : 42) && d < R ? 0 : 1; if (!I.hit) this.c = 34; } return I;
  }
}

// ---------- chấm bài ----------
export class Cham {
  constructor(L, S) { this.L = L; this.done = 0; this.moi(S); }
  // bắt đầu một lượt
  moi(S) { this.j = 0; this.s = 0; this.sT = 0; this.jc = 0; this.hd = this.vg = 0; this.lo = this.hi = S.p[0].b.p[P].x; this.x0 = this.lo; this.a = this.b = 0; }
  // I: nút người tập vừa bấm. Trả về 'ok' khi xong một lượt, 'hut' khi đứt combo
  xem(S, I) {
    const L = this.L, q = S.p[0], e = S.p[1], E = S.ev, jc = this.jc; this.jc = q.jc; // đòn thường chỉ tính khi chính người tập nạp rồi thả tay; nhát chém tự động của chiêu vẫn là của chiêu
    if (E.some((v) => v.k === 'swing' && v.i === 0) && this.hd > 0) { this.s = 0; this.vg = 1; } this.hd = q.hold; if (this.sT > 0 && --this.sT === 0) this.s = 0; let r = '';
    for (const v of E) if (v.k === 'cast' && v.i === 0) { this.s = v.a; this.sT = 300; this.vg = 0; }
    const hit = E.some((v) => v.k === 'hit' && v.i === 1);
    if (L.id === 'di') { const x = q.b.p[P].x; if (I.x < -40 && Math.abs(q.b.p[P].vx) > 2) this.a++; if (I.x > 40 && Math.abs(q.b.p[P].vx) > 2) this.b++; this.j = this.a > 25 ? 1 : 0; void x; if (this.a > 25 && this.b > 25) r = 'ok'; }
    else if (L.id === 'nhay') { if (E.some((v) => v.k === 'jump' && v.i === 0 && !v.a) && jc > 0.9) r = 'ok'; }
    else if (L.id === 'bat') { this.j = q.b.gr > 0 && q.jl <= 0 ? 0 : 1 + q.aj; if (q.aj >= 2) r = 'ok'; }
    else if (L.id === 'do') { if (E.some((v) => v.k === 'block' && v.i === 0) && q.sh <= 0) r = 'ok'; }
    else if (L.id === 'nhanh') { if (hit && this.vg && q.pwr === 0) r = 'ok'; }
    else if (L.id === 'vang') { if (hit && this.vg && q.pwr >= 0.6) r = 'ok'; }
    else if (L.combo) {
      if (this.j > 0 && e.comboT === 0) { this.j = 0; return 'hut'; }
      if (hit) { const k = L.seq[this.j]; if (k[0] === 'S' ? this.s === +k[1] : this.vg && !this.s && (k === 'G' ? q.pwr >= 0.3 : q.pwr === 0)) { if (++this.j >= L.seq.length) r = 'ok'; } }
    } else if (hit && this.s === L.k + 1) r = 'ok';
    else if (L.k === 0 && q.ch === 1 && this.s === 1 && q.b.gr > 0) { const w = S.W[q.b.on]; if (w && w.ex && w.k === 'bri') r = 'ok'; }
    if (r) this.done++; return r;
  }
}
export { blank };
