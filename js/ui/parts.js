// Các mảnh giao diện dùng lại ở nhiều màn hình: bệ nhân vật, biểu tượng chiêu, thẻ định lý, danh sách chiêu.
import { h, btn } from './dom.js';
import { Figure, C2, PAL, ALT, portrait } from '../gfx/c2d.js';
import { COL } from '../gfx/gl.js';
import { icon } from '../gfx/icon.js';
import { fsvg } from '../gfx/math.js';
import { hx, polyPts, tint, cl, ez } from '../gfx/fx.js';
import { TOP } from '../gfx/rig.js';
import { INFO, STAGE_INFO } from '../data/info.js';
import { FM } from '../data/formulas.js';
import { CH, DUCK } from '../core/data.js';
import { AD } from './admin.js';
import { ACT, keyName } from '../game/input.js';
void ACT;

// Số nhân vật lấy thẳng từ dữ liệu: thêm người mới vào CH và INFO là mọi màn hình tự có thêm người đó
export { DUCK };
export const NCH = INFO.length, ALL = INFO.map((_, i) => i), SEC = { open: 0 }, WD = 8, khoa = (v) => v === WD && !(AD.on && AD.mo), /* Wang Đạt đang khóa: chỉ máy đã đăng nhập admin mới chọn được */ mo = (v) => (khoa(v) ? 0 : v), list = () => ALL.filter((i) => i !== DUCK && !khoa(i)), full = () => (SEC.open ? [...list(), DUCK] : list()), anyC = () => Math.floor(Math.random() * list().length), WDS = 7, khoaS = (i) => i === WDS && khoa(WD), /* sàn của Wang Đạt khóa cùng với chủ nó */ sans = () => STAGE_INFO.map((_, i) => i).filter((i) => !khoaS(i)), anyS = () => { const L = sans(); return L[Math.floor(Math.random() * L.length)]; };
export const PICK = [['S1E'], ['S2W'], ['E'], ['W', 'W2', 'E'], ['S1W'], ['S1W'], ['S3W'], ['S1W'], ['S1W']];   // động tác khi vừa được chọn
const SO = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai']; export const chu = (n) => SO[n] || String(n), Chu = (n) => chu(n)[0].toUpperCase() + chu(n).slice(1);

// ---------- bệ nhân vật: hình gốc bằng giấy phía sau, nhân vật thở và ra đòn thử ----------
export class Stand {
  constructor(app, o = {}) { this.app = app; this.o = { face: 1, z: 1, ...o }; this.cv = h('canvas.stand'); this.g = new C2(this.cv.getContext('2d')); this.f = null; this.ch = -1; this.t = 0; this.pop = 0; this.next = 2 + Math.random() * 3; }
  set(ch, alt = 0, seq = null) { if (ch < 0) { this.ch = -1; this.f = null; return; } if (this.ch !== ch || this.alt !== alt) { this.ch = ch; this.alt = alt; this.f = new Figure(ch, alt, this.app.isTouch ? 1.6 : 2); this.pop = 1; } if (seq) this.f.play(seq); }
  size() { const r = this.cv, w = r.clientWidth, H = r.clientHeight; if (!w) return; this.d = Math.min(2, devicePixelRatio || 1); this.w = w; this.h = H; r.width = Math.round(w * this.d); r.height = Math.round(H * this.d); }
  tick(dt) {
    if (!this.w || this.w !== this.cv.clientWidth) this.size(); if (!this.w) return; const c = this.g.c, d = this.d; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); this.t += dt; if (!this.f) return; this.pop = Math.max(0, this.pop - dt * 4);
    const z = Math.min(this.h / Math.max(300, TOP[this.ch] * 1.06 + 34), this.w / 250) * this.o.z, P = this.alt ? ALT[this.ch] : PAL[this.ch], k = 1 - this.pop, f = this.o.face; this.g.cam(z * d, this.w * d / 2 - f * this.pop * 60 * d, (this.h - 26 * z) * d); const dk = hid(this.ch) && !this.o.lo; if (!dk) shape(this.g, this.ch, P, this.t, ez.back(cl(k * 1.2)));
    const g = this.g; g.m(0, 6, 0, 1, 0.16); c.beginPath(); c.arc(0, 0, 82, 0, 7); c.fillStyle = 'rgba(18,20,28,.24)'; c.fill(); if (this.o.idle && (this.next -= dt) < 0) { this.next = 4 + Math.random() * 4; this.f.play(IDLE[this.ch][hid(this.ch) && !this.o.lo ? 0 : Math.floor(Math.random() * 3)]); } this.f.update(dt * 60); this.f.draw(g, f * -8, 0, f, 1.06); if (dk) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 1; c.fillStyle = '#171922'; c.fillRect(0, 0, this.cv.width, this.cv.height); c.globalCompositeOperation = 'source-over'; }
  }
}
const IDLE = [[['W', 'W2', 'E'], ['D'], ['S2W']], [['W', 'E'], ['D'], ['S1W']], [['W', 'E'], ['E'], ['S2W']], [['W', 'W2', 'E'], ['D'], ['S3W']], [['W', 'E'], ['E'], ['S2W']], [['W', 'W2', 'E'], ['D'], ['S1W']], [['W', 'E'], ['S2W'], ['S3W'], ['S1W']], [['W', 'W2', 'E'], ['D'], ['S1W']], [['W', 'W2', 'E'], ['S2W'], ['S3W']]];
// cả nhóm trên một bức: vẽ hết các hình phía sau trước rồi mới tới người, để không ai che mặt ai
export class Cast {
  constructor(app, order) { this.app = app; this.cv = h('canvas.castc'); this.g = new C2(this.cv.getContext('2d')); this.t = 0; this.next = 1.6; this.F = order.map((c, i) => ({ c, f: new Figure(c, 0, app.isTouch ? 1.5 : 2), face: i < order.length / 2 ? 1 : -1, t: -0.25 - i * 0.12, hop: 0 })); }
  play(i, seq) { const q = this.F[i]; q.f.play(seq || SHOW[q.c][Math.floor(Math.random() * SHOW[q.c].length)]); q.hop = 1; }
  tick(dt) {
    const r = this.cv, w = r.clientWidth, H = r.clientHeight; if (!w) return; const d = Math.min(2, devicePixelRatio || 1); if (r.width !== Math.round(w * d) || r.height !== Math.round(H * d)) { r.width = Math.round(w * d); r.height = Math.round(H * d); } const g = this.g, c = g.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, r.width, r.height); this.t += dt; if ((this.next -= dt) < 0) { this.next = 1.4 + Math.random() * 2; this.play(Math.floor(Math.random() * this.F.length)); }
    const n = this.F.length, sw = w / n, z = Math.min(H / 316, sw / 172), at = (i) => { const q = this.F[i], k = ez.back(cl(q.t / 0.45)); g.cam(z * d, (sw * (i + 0.5)) * d, (H - 14 * z + (1 - k) * H) * d); return k; };
    this.F.forEach((q, i) => { q.t += dt; q.hop = Math.max(0, q.hop - dt * 2.4); const k = at(i); if (k > 0) shape(g, q.c, PAL[q.c], this.t + i * 2, 0.92 + 0.06 * Math.sin(q.hop * 9) * q.hop); }); this.F.forEach((q, i) => { const k = at(i); g.m(0, 4, 0, 1, 0.15); c.beginPath(); c.arc(0, 0, 70, 0, 7); c.fillStyle = 'rgba(18,20,28,.22)'; c.fill(); q.f.update(dt * 60); if (k > 0) q.f.draw(g, q.face * -8, 0, q.face, 1.02); });
  }
}
const SHOW = [[['W', 'W2', 'E'], ['S1E'], ['S2W'], ['WIN']], [['W', 'E'], ['S1W'], ['S2W'], ['WIN']], [['W', 'E'], ['S2W'], ['S1W'], ['WIN']], [['W', 'W2', 'E'], ['S3W'], ['S1W'], ['WIN']], [['W', 'E'], ['S2W'], ['S1W'], ['WIN']], [['W', 'W2', 'E'], ['S1W'], ['D'], ['WIN']], [['S2W'], ['S1W'], ['S3W'], ['WIN']], [['W', 'W2', 'E'], ['S1W'], ['S2W'], ['WIN']], [['S1W'], ['S2W'], ['S3W'], ['WIN']]];
// hình gốc của từng người (tam giác vuông, đường tròn, 17 cạnh, dải hẹp dần, ngăn kéo, trang sách chừa lề)
function shape(g, ch, P, t, k) {
  if (k <= 0) return; const m = hx(P.m), l = hx(P.l), sh = COL(0x12141c, 0.16), y0 = -128, W = COL(0xffffff), L = COL(tint(l, 0.2)), M = COL(m); const pl = (p, c, dx = 0, dy = 0) => g.poly(p.map((v, i) => (i & 1 ? (v - y0) * k + y0 + dy : v * k + dx)), c), s = Math.sin(t * 0.7) * 0.02;
  if (ch === 0) { const T = [-118, 4, 122, 4, 122, -262]; pl(T, sh, 7, 9); pl([-130, 10, 128, 10, 128, -276], W); pl(T, L); g.path([106, 4, 106, -12, 122, -12].map((v, i) => (i & 1 ? (v - y0) * k + y0 : v * k)), 3, M); }
  else if (ch === 1) { g.circle(7, y0 + 9, 126 * k, sh); g.circle(0, y0, 128 * k, W); g.circle(0, y0, 122 * k, L); g.circle(0, y0, 96 * k, COL(m, 0.3), 2); const a = t * 0.8; g.line(0, y0, Math.cos(a) * 96 * k, y0 + Math.sin(a) * 96 * k, 2, COL(m, 0.4)); g.circle(Math.cos(a) * 96 * k, y0 + Math.sin(a) * 96 * k, 6, M); }
  else if (ch === 2) { const q = (r, x = 0, y = 0) => polyPts(x, y0 + y, r * k, 17, -Math.PI / 2 + t * 0.05); g.poly(q(126, 7, 9), sh); g.poly(q(129), W); g.poly(q(123), L); g.path(q(98), 2, COL(m, 0.35), 1, 0, 0, true); }
  else if (ch === 3) { let x = -122, w = 118; for (let i = 0; i < 7; i++) { const H = 262; g.box(x * k + 6, (-H - 2 - y0) * k + y0 + 8, w * k, H * k, sh); g.box(x * k - 3, (-H - 5 - y0) * k + y0, (w + 6) * k, (H + 6) * k, W); g.box(x * k, (-H - 2 - y0) * k + y0, w * k, H * k, i & 1 ? COL(tint(m, 0.55)) : L); x += w + 6; w *= 0.52; } }
  else if (ch === 5) { // trang sách: lề bên trái chừa ra, đường cong có tiếp tuyến nằm ngang ở đỉnh
    const q = [-114, -262, 76, -262, 118, -220, 118, 4, -114, 4]; pl(q, sh, 7, 9); pl([-122, -270, 80, -270, 126, -224, 126, 12, -122, 12], W); pl(q, L); pl([76, -262, 76, -220, 118, -220], COL(tint(m, 0.45))); const X = (v) => v * k, Y = (v) => (v - y0) * k + y0;
    g.line(X(-66), Y(-256), X(-66), Y(-2), 2.5, COL(0xd0483a, 0.55)); for (let i = 0; i < 4; i++) g.line(X(-50), Y(-52 + i * 14), X(i === 3 ? 30 : 100), Y(-52 + i * 14), 3, COL(m, 0.22)); const c = []; for (let i = -10; i <= 10; i++) c.push(X(22 + i * 7.4), Y(-206 + i * i * 1.25)); g.path(c, 4, COL(m, 0.55)); g.line(X(-34), Y(-206), X(78), Y(-206), 2.5, M); g.circle(X(22), Y(-206), 6 + Math.sin(t * 2), M);
  }
  else if (ch === 8) { // cửa sổ Word: thanh xanh, vài dòng thơ, một dòng bị gạch đỏ, con trỏ nháy
    const Y = (v) => (v - y0) * k + y0, B = (x, a, w, h, c, r) => g.box(x * k, Y(a), w * k, h * k, c, r); g.box(-120 * k + 7, Y(y0 - 122) + 9, 240 * k, 244 * k, sh); B(-126, y0 - 128, 252, 256, W); B(-120, y0 - 122, 240, 244, L); B(-120, y0 - 122, 240, 32, COL(0x2a62b8)); pl([-108, -116, -102, -98, -96, -110, -90, -98, -84, -116].map((v, i) => (i & 1 ? Y(y0 + v) : v * k)), W, 0, 0);
    for (let i = 0; i < 4; i++) B(-92, y0 - 58 + i * 44, [150, 180, 164, 62][i], 9, COL(m, 0.4), 3); const q = []; for (let i = 0; i <= 10; i++) q.push((18 + i * 5.6) * k, Y(y0 + 46 + (i & 1 ? 5 : 0))); g.path(q, 3.4, COL(0xd0483a)); if (Math.sin(t * 5) > 0) B(-20, y0 + 64, 5, 26, M);
  }
  else if (ch === 7) { // tam giác đều ba thiên thể trên quỹ đạo tròn
    const Yk = (v) => (v - y0) * k + y0; g.circle(7, y0 + 9, 128 * k, sh); g.circle(0, y0, 130 * k, W); g.circle(0, y0, 124 * k, L); g.circle(0, y0, 98 * k, COL(m, 0.35), 3); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; g.line(Math.cos(a) * 114 * k, y0 + Math.sin(a) * 114 * k, Math.cos(a) * 122 * k, y0 + Math.sin(a) * 122 * k, 2, COL(m, 0.35)); } const a0 = t * 0.35 - 1.5708, q = polyPts(0, y0, 98 * k, 3, a0); g.path(q, 4, COL(m, 0.55), 1, 0, 0, true); for (let i = 0; i < 3; i++) { g.line(0, Yk(y0), q[i * 2], q[i * 2 + 1], 1.6, COL(m, 0.3)); g.circle(q[i * 2], q[i * 2 + 1], 15 * k, W); g.circle(q[i * 2], q[i * 2 + 1], 12 * k, i ? M : COL(0xd8a63a)); } g.circle(0, y0, 5, M);
  }
  else if (ch === 6) { // vòng tròn lượng giác và đồ thị sin chạy ra
    g.circle(7, y0 + 9, 128 * k, sh); g.circle(0, y0, 130 * k, W); g.circle(0, y0, 124 * k, COL(tint(hx('#23694F'), 0.05))); for (let i = -2; i <= 2; i++) { const q = Math.sqrt(Math.max(0, 122 * 122 - (i * 48) ** 2)) * k; g.line(i * 48 * k, y0 - q, i * 48 * k, y0 + q, 1.4, COL(0xffffff, 0.16)); g.line(-q, y0 + i * 48 * k, q, y0 + i * 48 * k, 1.4, COL(0xffffff, 0.16)); } const c = []; for (let i = -30; i <= 30; i++) { const x = i * 3.9; c.push(x * k, y0 - Math.sin(i * 0.21 + t * 1.6) * 46 * k); } g.path(c, 7, COL(0xffd23f)); g.circle(118 * k, y0 - Math.sin(6.3 + t * 1.6) * 46 * k, 9, W);
  }
  else { g.box(-120 * k + 7, y0 - 126 * k + 9, 240 * k, 252 * k, sh); g.box(-126 * k, y0 - 132 * k, 252 * k, 264 * k, W); for (let i = 0; i < 6; i++) { const u = i % 2, v = Math.floor(i / 2), op = Math.max(0, Math.sin(t * 0.9 + i * 1.7)) * 5; g.box((-118 + u * 120) * k, y0 + (-124 + v * 84) * k + op, 114 * k, 78 * k, i % 3 === 0 ? COL(tint(m, 0.5)) : L); g.circle((-61 + u * 120) * k, y0 + (-85 + v * 84) * k + op, 5, M); } }
  void s;
}

// ---------- hình nhỏ ----------
export function moveIcon(ch, k, px, alt = 0) { const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1), P = alt ? ALT[ch] : PAL[ch]; c.width = c.height = Math.round(px * d); c.className = 'mic'; const g = new C2(c.getContext('2d')); g.cam((px * d) / 100, 0, 0); icon(g, ch, k, 50, 50, 32, 0xffffff); c.style.background = P.m; return c; }
const PORT = new Map(); export function face(ch, px, ex = 0, alt = 0) { const k = [ch, px, ex, alt].join(); let c = PORT.get(k); if (!c) PORT.set(k, (c = portrait(ch, Math.round(px * Math.min(2, devicePixelRatio || 1)), ex, alt))); const e = document.createElement('canvas'); e.width = c.width; e.height = c.height; e.getContext('2d').drawImage(c, 0, 0); e.className = 'face'; return e; }
// ---------- nhân vật bí ẩn ----------
// chưa gặp thì ô là bóng đen: chỉ thấy đường viền và cặp kính sáng. Gặp rồi thì vẫn ô tối đó, hiện mặt thật có viền tròn
export function shade(px) { const e = face(DUCK, px); e.classList.add('kin'); const c = e.getContext('2d'), z = e.width / 72; c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#12141c'; c.fillRect(0, 0, e.width, e.height); c.setTransform(z, 0, 0, z, e.width / 2, e.height / 2); c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.shadowColor = '#ffd23f'; c.shadowBlur = 8 * z; for (const x of [-10.4, 10.4]) { c.beginPath(); c.moveTo(x - 8, -2.4); c.bezierCurveTo(x - 9, 7, x - 5, 10.6, x, 10.6); c.bezierCurveTo(x + 5, 10.6, x + 9, 7, x + 8, -2.4); c.closePath(); c.stroke(); } return e; }
// ô của nhân vật chưa mở ở Quỹ Tích: chỉ còn bóng đen, chưa có tên
const TRONG = { m: '#0000', l: '#0000', d: '#0000' };   // không vẽ nền và viền, chỉ lấy hình người
export function bong(ch, px) { const e = portrait(ch, Math.round(px * Math.min(2, devicePixelRatio || 1)), 0, 0, TRONG), c = e.getContext('2d'); e.className = 'face kin'; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#171922'; c.fillRect(0, 0, e.width, e.height); return e; }
// nhân vật đang khóa: bóng đen với dấu hỏi vàng
function kinWD(px) { const e = bong(WD, px), c = e.getContext('2d'), s = e.width; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#ffd23f'; c.font = `900 ${Math.round(s * 0.46)}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', s * 0.54, s * 0.55); return e; }
export const hid = (v) => (v === DUCK && !SEC.open) || khoa(v), HV = { '--m': '#2b2e38', '--l': '#c9cbd3', '--d': '#12141c' }, nameOf = (v) => (khoa(v) ? '?????' : hid(v) ? '???' : INFO[v].name), look = (v, px) => (khoa(v) ? kinWD(px) : hid(v) ? shade(px) : face(v, px));
// vào trận có nhân vật bí ẩn: từ đây xem được bài học và bảng chiêu
export function reveal(app, c) { if (SEC.open || !c.includes(DUCK)) return 0; SEC.open = 1; app.set.duck = 1; app.save(); return 1; }
// công thức: chiều rộng tự co nếu khung hẹp
// Duck Sin không ngồi chung hàng với nhà toán học: list() chỉ có các nhà toán học, còn người này có ô riêng và luôn đứng cuối hàng
export const mam = (...kids) => h('div.mam', null, ...kids);
export const fm = (k, cls = '') => { const f = FM[k]; if (!f) return h('span'); const s = h('span.fmx', { cls, html: fsvg(k) }), v = s.firstChild; const [, , w, H] = f[0]; v.style.height = 'auto'; v.style.width = ((w + 60) / 1000).toFixed(2) + 'em'; v.style.maxWidth = '100%'; v.style.aspectRatio = `${w + 60} / ${H + 60}`; return s; };
export const FMK = [['pyt0', 'pyt1', 'pyt2', 'pyt3', 'pytU'], ['eul0', 'eul1', 'eul2', 'eul3', 'eulU'], ['gau0', 'gau1', 'gau2', 'gau3', 'gauU'], ['cau0', 'cau1', 'cau2', 'cau3', 'cauU'], ['dir0', 'dir1', 'dir2', 'dir3', 'dirU'], ['fmt0', 'fmt1', 'fmt2', 'fmt3', 'fmtU'], ['sn0', 'sn1', 'sn2', 'sn3', 'snU'], ['lag0', 'lag1', 'lag2', 'lag3', 'lagU'], ['wd0', 'wd1', 'wd2', 'wd3', 'wdU']];

export const vars = (ch, alt = 0) => { const P = alt ? ALT[ch] : PAL[ch]; return { '--m': P.m, '--l': P.l, '--d': P.d }; };
export function bars(ch) { const B = INFO[ch].bars; return h('div.bars', { style: vars(ch) }, Object.keys(B).map((k) => h('div.barr', null, h('span', null, k), h('i', null, ...[1, 2, 3, 4, 5].map((n) => h('b', { cls: n <= B[k] ? 'on' : '' })))))); }
export const seg = (opts, val, fn, cls = '') => { const e = h('div.seg', { cls, role: 'radiogroup' }); const put = (v) => { [...e.children].forEach((b, i) => b.classList.toggle('on', opts[i][0] === v)); }; for (const [v, label] of opts) e.append(h('button', { type: 'button', 'data-snd': 'tick', on: { click: () => { put(v); fn(v); } } }, label)); put(val); e.put = put; return e; };
export const toggle = (label, val, fn) => { let v = !!val; const b = h('button.tog', { type: 'button', 'data-snd': 'tick', cls: v ? 'on' : '', 'aria-pressed': v, on: { click: () => { v = !v; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); fn(v ? 1 : 0); } } }, h('i'), h('span', null, label)); return b; };
export const slider = (label, val, fn, end) => { const r = h('input', { type: 'range', min: '0', max: '100', step: '5', value: String(Math.round(val * 100)), 'aria-label': label, on: { input: () => { r.style.setProperty('--v', r.value + '%'); fn(r.value / 100); }, change: () => end && end() } }); r.style.setProperty('--v', r.value + '%'); return h('label.sld', null, h('span', null, label), r); };

// ---------- cách bấm chiêu theo thiết bị ----------
export function keycap(app, k, lay = 'solo', ch = -1) {
  if (app.isTouch) { const T = { L: '←', R: '→', U: '↑', D: '↓', W: 'W', E: 'E', S1: '①', S2: '②', S3: '③', S1E: '①↑', S2E: '②↑', S3E: '③↑', S4: '④', S5: '⑤', S6: '⑥', ULT: 'CHIÊU CUỐI', DASH: 'LƯỚT', BURST: 'BUNG RA' }; return h('kbd', null, T[k] || k); } const m = app.set.keys[lay]; if (k === 'BURST') k = 'ULT'; if (/^S\dE$/.test(k) && app.input.giu(k.slice(0, 2), ch)) return h('span.giu', null, 'giữ ', h('kbd', null, keyName(m[k.slice(0, 2)]))); if (/^S\dE$/.test(k) && !m[k]) return h('span', null, h('kbd', null, keyName(m.MOD)), ' + ', h('kbd', null, keyName(m[k.slice(0, 2)]))); return h('kbd', null, keyName(m[k]));
}
// một chiêu trong bảng: biểu tượng, tên, công thức, tác dụng, lý do toán học
export function moveCard(app, ch, k, o = {}) {
  const I = INFO[ch], m = k < 0 ? I.pas : I.mv[k], lay = o.lay || 'solo', cd = k >= 0 && k < 3 ? [CH[ch].s1.cd, CH[ch].s2.cd, CH[ch].s3.cd][k] : 0; const head = h('div.mvh', null, k < 0 ? h('span.pasi', null, '★') : moveIcon(ch, k, 44), h('div', null, h('b', null, m.n), h('small', null, k < 0 ? 'Nội tại, luôn có tác dụng' : k === 3 ? ['Chiêu cuối · cần 100 năng lượng · ', keycap(app, 'ULT', lay)] : [`Chiêu ${k + 1} · hồi ${String(Math.round(cd / 6) / 10).replace('.', ',')} giây`]))); const ver = (v, key) => v && v[0] ? h('li', null, keycap(app, key, lay, ch), ' ', h('b', null, v[0] + '. '), v[1] ? v[1]() : '') : null;
  const e = h('article.mv', { style: vars(ch), cls: o.cls || '' }, head, h('div.mvf', null, fm(m.fk)), h('p', null, m.t()), k >= 0 && k < 3 && (m.w[0] || m.w[1]) ? h('ul', null, ver(m.w, 'S' + (k + 1)), ver(m.e, `S${k + 1}E`)) : null, o.short ? null : h('div.why', null, h('p', null, h('b', null, 'Định lý. '), m.th), h('p', null, h('b', null, 'Vì sao thành chiêu này. '), m.w && k < 0 ? m.w : m.y), m.x ? h('p.hist', null, m.x) : null)); if (o.demo) e.append(h('div.row', null, btn('▶ Xem thử', () => o.demo(ch, k), 'small'))); return e;
}
// thẻ định lý gọn: dùng cuối trận và khi tập
export function thCard(ch, k, title) { const I = INFO[ch], m = k < 0 ? I.pas : I.mv[k]; return h('div.thc', { style: vars(ch) }, h('small', null, title || I.name), h('b', null, m.n), h('div.mvf', null, fm(m.fk)), h('p', null, m.th), h('p.y', null, k < 0 ? m.w : m.y)); }
