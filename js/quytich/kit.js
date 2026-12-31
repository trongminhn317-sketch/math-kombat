// Bảng nhân vật của chế độ này: số đo, tốc độ, đòn tay và chiêu riêng. Thêm người mới: thêm một dòng K và ba chiêu SK, một chiêu cuối UL.
import { sn, cs, len, P, N, H, HF, T, FF, FB } from './phys.js';
import { INIT, OB5 } from './cuoi.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), PI = 3.14159265;
export const K = [
  { n: 'Pythagoras', sp: 7.7, cd: [200, 230, 280], tap: 7, hv: 11, rw: 13, tk: 1.1 },
  { n: 'Euler', sp: 7.3, cd: [170, 190, 300], tap: 6.8, hv: 11, rw: 12, tk: 0.85 },
  { n: 'Gauss', sp: 6.7, cd: [180, 300, 320], tap: 6.5, hv: 12, rw: 12, tk: 1.0 },
  { n: 'Cauchy', sp: 7.5, cd: [150, 200, 180], tap: 9, hv: 14, rw: 26, tk: 0.74 },
  { n: 'Dirichlet', sp: 7.0, cd: [200, 180, 150], tap: 6, hv: 10, rw: 18, tk: 0.97 },
  { n: 'Fermat', sp: 7.3, cd: [95, 210, 260], tap: 4.5, hv: 8, rw: 10, tk: 0.94 },
  { n: 'Duck Sin', sp: 8.0, cd: [330, 300, 480], tap: 7.5, hv: 12, rw: 18, tk: 0.8 },
  { n: 'Lagrange', sp: 6.9, cd: [240, 270, 340], tap: 6, hv: 11, rw: 12, tk: 1.04 },
];
// ---- cột, tường, cầu dựng tạm: nối vào danh sách bệ sau bệ của map
const LIM = { col: 2, wal: 1, bri: 2 };
export function base(S, X, Y) { let j = -1, g = 760; for (let i = 0; i < S.W.length; i++) { const w = S.W[i]; if (!w.ex && X > w.x - w.w / 2 && X < w.x + w.w / 2 && w.y > Y && w.y < g) { g = w.y; j = i; } } return j; }
export function raise(S, k, ow, X, Y, o) {   // dựng vật đặc đứng trên bệ dưới (X, Y); trả về null nếu dưới chỗ đó không có gì
  const j = base(S, X, Y); if (j < 0) return null; const w = S.W[j], m = Math.max(0, w.w / 2 - o.w / 2 - 6), E = S.map.edge; X = clamp(X, w.x - m, w.x + m); if (E) X = clamp(X, -E + 190, E - 190);
  for (const z of S.X) if (z.solid && !z.dead && Math.abs(z.x - X) < (z.w + o.w) / 2 + 150 && Math.abs(z.by - w.y) < 300) z.life = Math.min(z.life, z.t);   // không để hai vật đứng sát nhau thành cái hố
  return put(S, k, ow, { solid: 1, on: j, dx: X - w.x, x: X, by: w.y, ...o });
}
export function put(S, k, ow, o) { const z = { k, ow, id: S.xid++, t: 0, hp: 3, life: 300, r: 10, x: 0, y: o.by, H: 0, dead: 0, fl: 0, ...o }; const my = S.X.filter((q) => q.k === k && q.ow === ow && q.t < q.life); if (my.length >= LIM[k]) my[0].life = my[0].t; S.X.push(z); S.emit('rise', ow, z.x, z.by, k === 'bri' ? 2 : k === 'wal' ? 1 : 0, z.w, z.H); return z; }
// tủ dừng lại: các ngăn kéo bật tung, ai còn bị đẩy trước mặt tủ thì ăn thêm một cú
function sap(S, z, s) { z.sl = 0; const e = S.p[1 - z.ow], t = e.b.p[P], u = (t.x - z.x) * s; if (z.hs !== 1 || e.ko || e.inv > 0 || u < -20 || u > z.w / 2 + 110 || Math.abs(t.y - z.by + 110) > 200) return; z.hs = 2; S.emit('bounce', z.ow, z.x + s * 50, z.by - 110); S.hurt(e, 7, s, -0.9, 21, t.x, t.y, { stun: 24, fz: 8, pw: 2.1, at: N }); }
// ngăn kéo bật ra: tường trượt dọc sàn, húc ai thì đẩy người ấy đi theo, tới mép bệ hoặc hết đà thì đứng lại
// chiêu khắc chiêu: vật bay của đối thủ (kind trong K) ở trong vòng r thì tan. Trả về số vật đã phá
const NAM = ['wave', 'dov', 'qil', 'ray', 'pln', 'min', 'ring', 'whl', 'chu'];   // nắm đấm và dãy số của Cauchy phá được cả vòng nhân tử lẫn bánh xe
const BAY = ['wave', 'dov', 'qil', 'ray', 'pln', 'min', 'chu'];
export function pha(S, ow, x, y, r, K = BAY) { let n = 0; for (const z of S.o) if (z.ow !== ow && !z.dead && K.includes(z.k) && len(z.x - x, z.y - y) < r) { z.dead = 1; n++; S.emit('puff', z.ow, z.x, z.y); } return n; }
// tia sáng và vòng số dư chạm bom của đối thủ thì bom nổ ngay tại chỗ, đứng gần bom là chủ nó cũng dính
function moi(S, o, r) { for (const z of S.o) if (z.k === 'min' && z.ow !== o.ow && !z.dead && len(z.x - o.x, z.y - o.y) < r) { z.dead = 1; S.emit('boom', o.ow, z.x, z.y, 150, z.pr); const v = S.p[z.ow], t = v.b.p[P]; if (len(t.x - z.x, t.y - z.y) < 170) S.hurt(v, 9, t.x - z.x, -120, 19, t.x, t.y, { stun: 22, fz: 6, pw: 1.6, at: P }); } }
function slide(S, z) {
  if (z.t < 9) return; const w = S.W[z.on], m = Math.max(0, w.w / 2 - z.w / 2 - 6), s = z.sl > 0 ? 1 : -1; if (z.sn-- <= 0) { sap(S, z, s); return; } const d = clamp(z.dx + z.sl, -m, m), x = w.x + d, E = S.map.edge; if (d === z.dx || E && Math.abs(x) > E - 120) { sap(S, z, s); return; } z.dx = d; const e = S.p[1 - z.ow], t = e.b.p[P], u = (t.x - x) * s;
  if (u > -20 && u < z.w / 2 + 44 && t.y > z.by - z.H - 50 && t.y < z.by + 20 && !e.ko && e.inv <= 0) { if (!z.hs) { z.hs = 1; S.hurt(e, 9, s, -0.12, 6, t.x, t.y, { stun: 26, fz: 5, pw: 1.4, at: N }); } const g = z.w / 2 + 46 - u; if (g > 0 && !(E && Math.abs(t.x + s * g) > E - 34)) e.b.move(s * Math.min(g, 16), 0); }
}
export function extras(S) {
  for (const z of S.X) {
    z.t++; if (z.fl > 0) z.fl--; if (z.sl) { S.tu = 1; slide(S, z); S.tu = 0; } if (z.hp <= 0 || z.t > z.life + 12) { z.dead = 1; S.emit(z.hp <= 0 ? 'brk' : 'sink', z.ow, z.x, z.y, z.w, z.solid ? z.H : 0, z.k === 'wal' ? 1 : z.k === 'bri' ? 2 : 0); continue; }
    let vx = 0, y = z.by; if (z.solid) { const w = S.W[z.on]; z.by = w.y; vx = w.x + z.dx - z.x; z.x = w.x + z.dx; const u = z.t < z.r ? z.t / z.r : z.t > z.life ? 1 - (z.t - z.life) / 13 : 1; z.u = u; y = z.by - z.H * u; } const vy = z.t > 1 ? y - z.y : 0; z.y = y;
    S.W.push({ k: z.k, i: 100 + z.id, w: z.w, h: z.solid ? Math.max(4, z.by - y) : 22, thin: z.solid ? 0 : 1, x: z.x, y, vx, vy, ex: z });
  }
  if (S.X.some((z) => z.dead)) S.X = S.X.filter((z) => !z.dead);
}
export function bash(S, w, ow, n) { const z = w && w.ex; if (!z || z.ow === ow || z.fl > 0) return 0; z.hp -= n; z.fl = 9; S.emit('chip', z.ow, z.x, z.y, z.hp); return 1; }
// vật bay dội khi chạm bệ. Trả về bệ vừa chạm, 1 nếu là mép map
export function fly(S, o, r, thin = 1) {
  o.x += o.vx; o.y += o.vy; const w = S.inBox(o.x, o.y, r); if (w && !(w.thin && (o.vy < 0 || !thin))) {
    const lx = w.w / 2 + r - Math.abs(o.x - w.x), ly = Math.min(o.y - w.y + r, w.y + w.h + r - o.y); if (w.thin || ly <= lx) { const up = w.thin || o.y < w.y + w.h / 2; o.y = up ? w.y - r - 1 : w.y + w.h + r + 1; o.vy = up ? -Math.abs(o.vy) : Math.abs(o.vy); } else { const s = o.x < w.x ? -1 : 1; o.x = w.x + s * (w.w / 2 + r + 1); o.vx = s * Math.abs(o.vx); } return w;
  }
  const m = S.map.edge || S.map.wall - 40; if (Math.abs(o.x) > m) { o.vx = o.x > 0 ? -Math.abs(o.vx) : Math.abs(o.vx); o.x = clamp(o.x, -m, m); return 1; } if (o.y < -1700) { o.vy = Math.abs(o.vy); return 1; } return 0;
}
export const RAYV = 17;   // nửa bước của tia sáng, mỗi khung đi hai lần
export function trace(S, x, y, dx, dy, n, max) { const o = { x, y, vx: dx * RAYV, vy: dy * RAYV }, A = [[x, y]]; let b = 0; for (let i = 0; i < n; i++) { if (fly(S, o, 5)) { A.push([o.x, o.y]); if (++b >= max) return A; } } A.push([o.x, o.y]); return A; }
const mid = (b) => [(b.p[P].x + b.p[N].x) / 2, (b.p[P].y + b.p[N].y) / 2];
const cast = (q, an, end = 24, n = 'cast') => { q.b.act = { n, t: 0, end, an }; };
const feet = (b) => b.p[P].y + b.stand + 6;
// ---- ba chiêu mỗi người: (S trận, q mình, e địch, A hướng ngắm, an góc tay)
export const toss = (f, dx, A) => A.auto ? [clamp(dx / 36, -21, 21) || f * 8, -13] : [A.x * 23 * A.m, A.y * 23 * A.m - 6];   // cú ném của Dirichlet: không ngắm thì ném về phía đối thủ
const VW = 12;   // tốc độ bánh xe 17 cạnh
export const SK = {
  1: [
    (S, q, e, A, an) => {   // vẽ cầu
      const b = q.b, pe = b.p[P], air = b.gr <= 0; let X, Y; if (A.auto) { X = pe.x + b.f * (air ? 40 : 120); Y = air ? feet(b) + 4 : feet(b) - 235; } else { X = pe.x + A.x * (110 + 250 * A.m); Y = pe.y + 30 + A.y * (110 + 250 * A.m); if (A.y > 0.4) Y = Math.min(Y, feet(b) + 10); } const E = S.map.edge; if (E) X = clamp(X, -E + 150, E - 150);
      cast(q, an, 14); put(S, 'bri', q.i, { x: X, by: Y, w: 310, life: 360, r: 1, hp: 3 }); if (!air && Y < pe.y) S.jump(q, 26, clamp((X - pe.x) / 60, -2.6, 2.6)); else if (air) for (const z of b.p) z.vy = Math.min(z.vy, 3);
      const t = e.b.p; if (Math.abs(t[P].x - X) < 185 && Math.abs(t[P].y - Y) < 110) S.hurt(e, 7, t[P].x - X, -190, 15, t[P].x, t[P].y, { stun: 18, fz: 4, pw: 1.2, at: P });
    },
    (S, q, e, A, an) => { cast(q, an, 16); S.o = S.o.filter((o) => !(o.k === 'pen' && o.ow === q.i)); S.add('pen', q.i, { x: q.b.p[N].x, y: q.b.p[N].y, a: 0, n: 0, last: -99 }); },
    (S, q) => { cast(q, 1.9, 9, 'raise'); q.sh = 60; q.ab = 0; S.add('ply', q.i, { x: q.b.p[N].x, y: q.b.p[N].y }); },
  ],
  2: [
    (S, q, e, A, an) => {   // cột
      const pe = q.b.p[P], t = e.b.p; let X, Y; if (A.auto) { const d = clamp(t[P].x + t[P].vx * 9 - pe.x, -520, 520); X = pe.x + d; Y = Math.min(pe.y, t[P].y) - 60; } else { X = pe.x + A.x * 500 * A.m; Y = pe.y + A.y * 420 * A.m - 60; } if (base(S, X, Y) < 0) { X = pe.x + q.b.f * 140; Y = pe.y - 60; } if (base(S, X, Y) < 0) { X = pe.x; } if (base(S, X, Y) < 0) { q.cd[0] = 30; return; }
      cast(q, 0.6, 26); S.add('col', q.i, { x: X, y: S.W[base(S, X, Y)].y, Y });
    },
    (S, q, e, A, an) => { const s = A.x >= 0 ? 1 : -1, b = q.b; cast(q, an, 22); const fy = S.gy(b.p[P].x + s * 60, b.p[P].y), g = b.gr > 0 && fy - b.p[P].y < 170 && (A.auto ? Math.abs(A.y * A.d) < 150 : A.y > -0.3 && A.y < 0.45) ? 1 : 0, x = b.p[P].x + (g ? s : A.x) * 60, y = g ? Math.max(b.p[P].y - 10, fy - 100) : b.p[P].y - 10 + A.y * 60; S.add('whl', q.i, { x, y, vx: g ? s * VW : A.x * VW, vy: g ? 0 : A.y * VW, tx: g ? s * VW : A.x * VW, ty: g ? 0 : A.y * VW, g, nk: g ? 0 : 1, f: 0, lx: x, ly: y, a: 0, w: 0, n: 0, last: -99, lb: -99, bn: 0 }); b.push(-s * 2, 0); },
    (S, q, e, A, an) => { cast(q, 2.8, 26, 'raise'); S.add('swp', q.i, { x: mid(q.b)[0], y: mid(q.b)[1] }); },
  ],
  3: [
    (S, q, e, A, an) => { cast(q, an, 34, 'punch'); q.b.act.x = A.x; S.add('fis', q.i, { x: q.b.p[HF].x, y: q.b.p[HF].y, dx: A.x, dy: A.y, z: 1, r: 0 }); q.b.push(-A.x * 2, 0); },
    (S, q) => { cast(q, 0, 40, 'stance'); q.ct = 38; S.add('ctr', q.i, { x: q.b.p[N].x, y: q.b.p[N].y }); },
    (S, q, e, A, an) => { cast(q, an, 40); S.add('hok', q.i, { x: q.b.p[N].x, y: q.b.p[N].y + 20, vx: A.x * 27, vy: A.y * 27, st: 0, n: 0 }); },
  ],
  4: [
    (S, q, e, A, an) => {   // tường ngăn kéo
      const pe = q.b.p[P], t = e.b.p, s = A.x >= 0 ? 1 : -1; let X = pe.x + s * 135, Y = pe.y - 60; if (base(S, X, Y) < 0) X = pe.x + s * 90; if (base(S, X, Y) < 0) { q.cd[0] = 30; return; } cast(q, 1.6, 22);
      const z = raise(S, 'wal', q.i, X, Y, { w: 92, H: 235, r: 9, life: 400, hp: 4 }); if (z) { z.sl = s * 9; z.sn = A.auto ? 48 : 20 + Math.round(34 * A.m); z.hs = 0; }
    },
    (S, q, e, A, an) => { cast(q, an, 20); const o = q.b.p[N]; for (const s of [-1, 1]) S.add('dov', q.i, { x: o.x + A.x * 40, y: o.y - 20 + s * 12, vx: A.x * 9 - A.y * s * 5, vy: A.y * 9 + A.x * s * 5 - 2, s }); },
    (S, q, e, A, an) => { const o = q.b.p[P], my = S.o.filter((z) => z.k === 'min' && z.ow === q.i && !z.dead); if (my.length >= 4) my[0].dead = 1; cast(q, an, 14); const [vx, vy] = toss(q.b.f, A.auto ? e.b.p[P].x - o.x : 0, A); S.add('min', q.i, { x: o.x + q.b.f * 30, y: o.y, vx, vy, on: -1, dx: 0, ar: 0, fu: 0, pr: [3, 7, 11, 19, 23, 31][q.pn++ % 6] }); },
  ],
  5: [
    (S, q, e, A, an) => { cast(q, an, 16); const o = q.b.p[N]; let r = 88; for (const v of [16, 40, 64]) if (S.near(e, o.x + A.x * v, o.y + 14 + A.y * v, 16) >= 0) { r = v - 16; break; } const x = o.x + A.x * r, y = o.y + 14 + A.y * r; S.add('ray', q.i, { x, y, vx: A.x * RAYV, vy: A.y * RAYV, bn: 0, tr: [x, y] }); q.b.push(-A.x * 6, -A.y * 5); S.emit('shot', q.i, x, y, 0, A.x, A.y); },
    (S, q, e, A, an) => { cast(q, an, 18); const o = q.b.p[N]; S.add('qil', q.i, { x: o.x + A.x * 60, y: o.y + 10 + A.y * 60, vx: A.x * 24, vy: A.y * 24, bk: 0, last: -99, a: 0 }); },
    (S, q, e, A) => {   // để lại bóng, lùi ra xa
      const b = q.b, pe = b.p[P], t = e.b.p[P], s = pe.x > t.x ? 1 : -1, L = 300; let X, Y; if (A.auto) { X = pe.x + s * L; Y = pe.y - 30; const E = S.map.edge; if (S.gy(X, Y - 40) > 800 || E && Math.abs(X) > E - 70) X = pe.x - s * L * 1.25; } else { X = pe.x + A.x * (150 + 230 * A.m); Y = pe.y + A.y * (150 + 230 * A.m); } if (S.map.edge) X = clamp(X, 60 - S.map.edge, S.map.edge - 60); if (Y > S.gy(pe.x, pe.y - 40) - b.stand) Y = S.gy(pe.x, pe.y - 40) - b.stand;
      S.add('dec', q.i, { x: pe.x, y: pe.y - 40, f: b.f, pt: b.p.flatMap((z) => [z.x, z.y]) }); q.dash = { k: 3, t: 0, n: 12, X, Y, x0: pe.x, y0: pe.y, back: 0 }; q.inv = 14; q.ghost = 16; b.act = null;
    },
  ],
  6: [
    (S, q, e, A, an) => { cast(q, an, 32); S.add('cry', q.i, { x: q.b.p[H].x, y: q.b.p[H].y, dx: A.x, dy: A.y }); },
    // giơ điện thoại nháy đèn, rồi xe đen lao tới (t âm: xe chờ nháy xong mới bóp còi)
    (S, q, e, A, an) => { cast(q, an, 26); S.add('fla', q.i, { x: q.b.p[HF].x, y: q.b.p[HF].y, dx: A.x, dy: A.y }); const s = A.auto ? (e.b.p[P].x > q.b.p[P].x ? 1 : -1) : A.x >= 0 ? 1 : -1, t = e.b.p[P]; let y = S.gy(t.x, t.y - 40); if (y > 700) y = S.gy(q.b.p[P].x, q.b.p[P].y - 40); if (y > 700) y = 0; S.add('car', q.i, { t: -8, x: t.x - s * 1050, y, s, hit: 0 }); },
    // một người bạn chạy ra hét thay: mấy, cái, thằng, ngang… TỜ
    (S, q, e, A) => { cast(q, 2.7, 22, 'raise'); const p = q.b.p[P], s = A.auto ? (e.b.p[P].x > p.x ? 1 : -1) : A.x >= 0 ? 1 : -1, g = S.gy(p.x - s * 72, p.y - 40); S.add('ban', q.i, { x: p.x - s * 72, y: g < p.y + 260 ? g : p.y + 90, s }); },
  ],
};
// chiêu cuối: tên vật thể của từng người. Luật của năm người đầu ở cuoi.js, của Duck Sin ở OB.duk bên dưới
export const UL = { 1: 'br7', 2: 'eur', 3: 'eql', 4: 'cag', 5: 'flt', 6: 'duk' };
export function ult(S, q, e) { const k = UL[q.ch], o = q.b.p[N]; S.add(k, q.i, INIT[k] ? INIT[k](S, q, e) : { x: o.x, y: o.y, n: 0, D: [] }); }
// ---- vật thể mỗi khung
export const OB = {
  pen(S, o, q, e) { o.x = q.b.p[N].x; o.y = q.b.p[N].y + 24; o.a += 0.125; if (q.ko || o.t > 150) { o.dead = 1; return; } const x = o.x + cs(o.a) * 122, y = o.y + sn(o.a) * 112, h = S.near(e, x, y, 22); if (h >= 0 && o.t - o.last > 24) { o.last = o.t; const t = e.b.p[h]; S.hurt(e, 4.5, t.x - o.x, t.y - o.y - 40, 9, t.x, t.y, { stun: 13, fz: 3, pw: 0.9, at: h }); if (++o.n >= 4) o.dead = 1; } pha(S, o.ow, x, y, 56); },
  ply(S, o, q, e) { o.x = q.b.p[N].x; o.y = q.b.p[N].y + 30; if (q.ko || q.b.stun > 0) { o.dead = 1; q.sh = 0; return; } if (o.t >= 58 || q.ab >= 3) { o.dead = 1; q.sh = 0; const t = e.b.p[N], d = len(t.x - o.x, t.y - o.y), R = 175 + 25 * q.ab; S.emit('burst', o.ow, o.x, o.y, R, q.ab); if (d < R + 20) S.hurt(e, 5 + 4 * q.ab, t.x - o.x, t.y - o.y - 60, 17 + 3 * q.ab, t.x, t.y, { stun: 22, fz: 7, pw: 1.8 }); } },
  col(S, o, q, e) { if (o.t < 15) return; o.dead = 1; const z = raise(S, 'col', o.ow, o.x, o.Y, { w: 108, H: 215, r: 9, life: 330, hp: 3 }); if (!z) return; for (const v of S.p) { const p = v.b.p[P]; if (Math.abs(p.x - z.x) < 92 && p.y < z.by + 20 && p.y > z.by - 250) { if (v === e) S.hurt(e, 9, (p.x - z.x) * 0.5, -100, 25, p.x, p.y, { stun: 24, fz: 6, pw: 1.8, at: P }); else { for (const c of v.b.p) c.vy = -24; v.b.gr = 0; v.jl = 9; } } } },
  // bánh xe 17 cạnh: có mặt sàn thì lăn trên sàn. Hết sàn thì kẻ một đường thẳng tới đối thủ rồi lăn trên đường ấy, nên bệ cao hay mặt nước đều qua được. Tối đa hai đường
  whl(S, o, q, e) { pha(S, o.ow, o.x, o.y, 74, ['wave', 'dov', 'qil', 'ray', 'pln']);
    const R = 46, t = e.b.p[N], E = S.map.edge, ke = () => { const x = t.x - o.x, y = t.y + 40 - o.y, d = len(x, y) || 1; o.nk++; o.g = 0; o.f = 0; o.lx = o.x; o.ly = o.y; o.tx = x / d * VW; o.ty = y / d * VW; S.emit('ke', o.ow, o.x, o.y); };
    if (o.g) {
      o.vx = o.vx > 0 ? VW : -VW; o.vy = 0; o.x += o.vx; const y = S.gy(o.x, o.y - 30) - R, d = y - o.y; if (d > 74) { if (o.nk < 2 && !e.ko) ke(); else o.dead = 1; } else o.y += clamp(d, -17, 17);
    } else {
      o.f++; o.vx += (o.tx - o.vx) * 0.24; o.vy += (o.ty - o.vy) * 0.24; const y0 = o.y; o.x += o.vx; o.y += o.vy; const g = S.gy(o.x, y0 - 10) - R;
      if (o.vy > 1 && o.f > 5 && y0 <= g + 8 && o.y >= g) { o.y = g; o.g = 1; if (Math.abs(o.vx) < 5) o.vx = t.x > o.x ? 1 : -1; S.emit('bounce', o.ow, o.x, g + R); }
      else if (o.f > 20 && (t.x - o.x) * o.tx + (t.y - o.y) * o.ty < 0 && len(t.x - o.x, t.y - o.y) > 230) { if (o.nk < 2 && !e.ko) ke(); else if (o.f > 70) o.dead = 1; }
    }
    o.w = (o.vx > 0 ? 1 : -1) * len(o.vx, o.vy) / R; o.a += o.w; const s = o.vx > 0 ? 1 : -1, w = S.inBox(o.x + s * R, o.y + 4, 0);
    if (E && Math.abs(o.x) > E - R && o.x * s > 0) { o.vx = -o.vx; o.tx = -o.tx; o.x += o.vx; o.lx = o.x; o.ly = o.y; if (++o.bn > 2) o.dead = 1; S.emit('bounce', o.ow, o.x + s * R, o.y); }
    else if (w && w.ex) { if (o.t - o.lb > 14) { o.lb = o.t; bash(S, w, o.ow, 2); if (o.g && w.ex) { if (o.nk < 2) ke(); else o.vx = -o.vx; } S.emit('bounce', o.ow, o.x + s * R, o.y); } }
    else if (o.g && w && !w.thin && w.y < o.y - 20) { if (o.nk < 2) ke(); else o.dead = 1; }
    const h = S.near(e, o.x, o.y, 44); if (h >= 0 && o.t - o.last > 34) { o.last = o.t; const c = e.b.p[h]; if (S.hurt(e, o.n ? 5 : 12, s * 0.8, -0.8, o.n ? 20 : 16, c.x, c.y, { stun: 21, fz: 6, pw: 1.8, at: h })) o.n++; else o.n += 2; if (o.n >= 2) o.dead = 1; } if (o.t > 210 || o.y > 1000) o.dead = 1; if (o.dead) S.emit('puff', o.ow, o.x, o.y);
  },
  swp(S, o, q, e) { const a = q.b, b = e.b, A = mid(a), B = mid(b); if (q.ko || e.ko || a.stun > 0) { o.dead = 1; return; } o.x = A[0]; o.y = A[1]; if (o.t < 13) return; o.dead = 1; if (e.inv > 0 || len(B[0] - A[0], B[1] - A[1]) > 1100) { S.emit('puff', o.ow, A[0], A[1]); return; } const ha = a.p[P], hb = b.p[P], ga = a.gr > 0 ? a.stand : 0, x0 = ha.x, y0 = ha.y + ga, x1 = hb.x, y1 = hb.y + (b.gr > 0 ? b.stand : 0); a.move(x1 - x0, y1 - (b.gr > 0 ? a.stand : 0) - ha.y); b.move(x0 - x1, y0 - (ga ? b.stand : 0) - hb.y); const av = [ha.vx, ha.vy], bv = [hb.vx, hb.vy]; a.setv(bv[0] * 0.3, bv[1] < 0 ? bv[1] * 0.4 : -3); void av; a.f = -a.f; for (const z of [...a.p, ...b.p]) { z.ox = z.x; z.oy = z.y; } S.sd = -S.sd; S.emit('swap', o.ow, x0, y0 - 80, 0, x1, y1 - 80); S.hurt(e, 6, 0, -1, 7, hb.x, hb.y, { stun: 26, fz: 5, pw: 1.2 }); q.inv = Math.max(q.inv, 12); },
  fis(S, o, q, e) { const b = q.b, h = b.p[N]; if (q.ko || b.stun > 0) { o.dead = 1; return; } const u = o.t < 9 ? 0 : Math.min(1, (o.t - 9) / 6); o.z = o.t < 9 ? 1 + o.t * 0.1 : 1.9 + 1.7 * Math.min(1, (o.t - 9) / 5); o.r = 60 + 165 * u; if (o.t > 24) { o.z = Math.max(1, 3.6 - (o.t - 24) * 0.3); o.r = Math.max(60, 225 - (o.t - 24) * 20); } o.x = h.x + o.dx * o.r; o.y = h.y + 10 + o.dy * o.r; if (o.t === 9) { b.push(o.dx * 9, o.dy * 6); S.emit('swing', o.ow, b.p[P].x, b.p[P].y, 1); } if (o.t > 9 && o.t < 24) pha(S, o.ow, o.x, o.y, 90, NAM); if (o.t > 9 && o.t < 22 && !o.n) { const k = S.near(e, o.x, o.y, 60); if (k >= 0) { o.n = 1; const t = e.b.p[k]; S.hurt(e, 15, o.dx, o.dy - 0.35, 24, t.x, t.y, { stun: 27, fz: 10, pw: 2.5, at: k }); } const w = S.inBox(o.x, o.y, 30); if (w) bash(S, w, o.ow, 4); } if (o.t > 33) o.dead = 1; },
  ctr(S, o, q) { o.x = q.b.p[N].x; o.y = q.b.p[N].y + 30; if (q.ct <= 0) o.dead = 1; },
  hok(S, o, q, e) {
    const b = q.b, h = b.p[HF]; if (q.ko || b.stun > 0) { o.dead = 1; return; } if (o.st === 0) { o.x += o.vx; o.y += o.vy; pha(S, o.ow, o.x, o.y, 60, NAM); const k = S.near(e, o.x, o.y, 22); if (k >= 0) { const t = e.b.p[k]; if (S.hurt(e, 7, h.x - t.x, h.y - t.y - 60, 6, t.x, t.y, { stun: 30, fz: 5, pw: 1, at: k })) { o.st = e.b.stun > 0 ? 1 : 2; o.n = 0; } else o.st = 2; } else { const w = S.inBox(o.x, o.y, 4); if (w && !(w.thin && o.vy > 0)) { if (!bash(S, w, o.ow, 2) && b.gr <= 0) { q.dash = { k: 3, t: 0, n: 14, X: clamp(o.x, w.x - w.w / 2 + 40, w.x + w.w / 2 - 40), Y: w.y - b.stand - 14, x0: b.p[P].x, y0: b.p[P].y, back: 0, zip: 1 }; b.act = null; } o.st = 2; o.n = 0; S.emit('bounce', o.ow, o.x, o.y); } else if (o.t > 19) o.st = 2; } }
    else if (o.st === 1) { const X = b.p[N].x + b.f * 105, Y = b.p[N].y - 6, c = e.b.p[N]; o.n++; e.b.setv((X - c.x) * 0.2, (Y - c.y) * 0.2, 0.7); e.b.stun = Math.max(e.b.stun, 13); o.x = c.x; o.y = c.y; if (o.n > 17 || len(X - c.x, Y - c.y) < 34) { e.b.slow(0.15); if (b.act) b.act = null; o.dead = 1; } }
    else { const dx = h.x - o.x, dy = h.y - o.y, d = len(dx, dy); if (d < 50 || ++o.n > 20) { o.dead = 1; if (b.act && b.act.n === 'cast') b.act = null; } else { o.x += dx / d * 42; o.y += dy / d * 42; } }
  },
  dov(S, o, q, e) { const t = e.b.p[N], l = len(o.vx, o.vy) || 1; if (o.t > 8 && !e.ko) { const dx = t.x - o.x, dy = t.y - o.y, d = len(dx, dy) || 1; o.vx += dx / d * 0.62; o.vy += dy / d * 0.62; } const v = len(o.vx, o.vy) || 1, m = 9.2; o.vx *= m / v; o.vy *= m / v; void l; o.x += o.vx; o.y += o.vy; const w = S.inBox(o.x, o.y, 8); if (w && !w.thin && !(w.ex && w.ex.ow === o.ow)) { bash(S, w, o.ow, 1); o.dead = 1; S.emit('puff', o.ow, o.x, o.y); return; } const h = S.near(e, o.x, o.y, 22); if (h >= 0) { o.dead = 1; const z = e.b.p[h]; S.hurt(e, 5, o.vx, o.vy - 3, 8, z.x, z.y, { stun: 15, fz: 3, pw: 0.9, at: h }); } const a = e.b.act; if (!o.dead && a && a.W && a.t >= a.W && a.t < a.W + 11 && len(e.b.p[T].x - o.x, e.b.p[T].y - o.y) < 62) { o.dead = 1; S.emit('puff', o.ow, o.x, o.y); } if (o.t > 170) { o.dead = 1; S.emit('puff', o.ow, o.x, o.y); } },
  // bom: chạm người giữa không trung là nổ ngay; nằm đất thì chờ người tới gần; quả nào nổ cũng châm ngòi các quả cùng chủ ở gần (nổ dây chuyền)
  min(S, o, q, e) {
    const no = (r, dmg) => { const t = e.b.p; let d = 1e9; for (const i of [P, N, FF, FB]) d = Math.min(d, len(t[i].x - o.x, t[i].y - o.y)); o.dead = 1; S.emit('boom', o.ow, o.x, o.y, 150, o.pr); if (d < r) S.hurt(e, dmg, t[P].x - o.x, -120, 21, t[P].x, t[P].y, { stun: 24, fz: 7, pw: 1.8, at: P }); for (const z of S.o) if (z !== o && z.k === 'min' && z.ow === o.ow && !z.dead && !z.fu && len(z.x - o.x, z.y - o.y) < 330) z.fu = 9; };
    if (o.fu && --o.fu <= 0) { no(175, 8); return; }
    if (o.on < 0 && !e.ko && e.inv <= 0 && S.near(e, o.x, o.y, 26) >= 0) { no(175, 11); return; }
    if (o.on < 0) { o.vy += 0.8; o.x += o.vx; o.y += o.vy; if (S.map.edge) o.x = clamp(o.x, 40 - S.map.edge, S.map.edge - 40); if (o.vy > 0) for (let i = 0; i < S.W.length; i++) { const w = S.W[i]; if (Math.abs(o.x - w.x) < w.w / 2 && o.y > w.y - 20 && o.y - o.vy < w.y + 6) { if (w.ex) { o.vy = -6; o.vx = o.x < w.x ? -6 : 6; continue; } o.on = i; o.dx = o.x - w.x; S.emit('set', o.ow, o.x, w.y); break; } } if (o.y > 1000) o.dead = 1; return; } const w = S.W[o.on]; o.x = w.x + o.dx; o.y = w.y - 20; if (++o.ar < 18) return; const t = e.b.p; let d = 1e9; for (const i of [P, FF, FB, N]) d = Math.min(d, len(t[i].x - o.x, t[i].y - o.y)); if (d < 100 || o.ar > 1100) no(170, 11); },
  ray(S, o, q, e) { for (let k = 0; k < 2 && !o.dead; k++) { moi(S, o, 46); const w = fly(S, o, 5); if (w) { o.tr.push(o.x, o.y); S.emit('bounce', o.ow, o.x, o.y); if (w !== 1) bash(S, w, o.ow, 1); if (++o.bn > 4) { o.dead = 1; break; } } const h = S.near(e, o.x, o.y, 16); if (h >= 0) { o.dead = 1; const t = e.b.p[h], far = 1 + 0.12 * Math.min(3, o.bn); S.hurt(e, 8.5 * far, o.vx, o.vy - 4, 13, t.x, t.y, { stun: 15, fz: 4, pw: 1.2, at: h }); S.emit('spark', o.ow, o.x, o.y); } } if (o.t > 75 || o.y > 1100) o.dead = 1; },
  qil(S, o, q, e) { o.a += 0.55; moi(S, o, 58); pha(S, o.ow, o.x, o.y, 58, ['dov']); const c = q.b.p[N]; if (!o.bk) { o.vx *= 0.94; o.vy *= 0.94; if (fly(S, o, 12, 0)) S.emit('bounce', o.ow, o.x, o.y); if (o.t > 26) { o.bk = 1; o.last = -99; } } else { const dx = c.x - o.x, dy = c.y - o.y, d = len(dx, dy) || 1, v = Math.min(27, 6 + (o.t - 26) * 1.1); o.vx = dx / d * v; o.vy = dy / d * v; o.x += o.vx; o.y += o.vy; if (d < 56) { o.dead = 1; q.cd[1] = Math.max(0, q.cd[1] - 50); return; } } if (o.t - o.last > 60) { const h = S.near(e, o.x, o.y, 28); if (h >= 0) { o.last = o.t; const t = e.b.p[h]; S.hurt(e, 6, o.vx, o.vy - 6, o.bk ? 12 : 9, t.x, t.y, { stun: 15, fz: 3, pw: 1, at: h }); } } if (o.t > 130 || q.ko) o.dead = 1; },
  dec(S, o, q, e) { const t = e.b.p[N], d = len(t.x - o.x, t.y - o.y), a = e.b.act, sw = a && a.W && a.t >= a.W && a.t < a.W + 12 && len(e.b.p[T].x - o.x, e.b.p[T].y - o.y) < 90; if (o.t > 20 && (sw || o.t > 80 || d < 74)) { o.dead = 1; S.emit('boom', o.ow, o.x, o.y, 165, 0); if (d < 185) S.hurt(e, 10, t.x - o.x, t.y - o.y - 50, 19, t.x, t.y, { stun: 22, fz: 6, pw: 1.8 }); } },
  // Nooooooo: hét dài đúng bằng tiếng, 13 đợt sóng, đợt sau xa hơn đợt trước. Vừa hét vừa đi, nhảy được; ra đòn khác hay bị đánh trúng thì nín
  cry(S, o, q, e) {
    const h = q.b.p[H], a = q.b.act; if (q.ko || q.b.stun > 0 || o.t > 6 && (q.hold > 0 || q.dash || a && a.n !== 'cast' && a.n !== 'win' && a.end !== 22)) { o.dead = 1; S.emit('hush', o.ow, o.x, o.y); return; } o.x = h.x; o.y = h.y; if (o.dx * q.b.f < 0 && Math.abs(o.dx) > 0.3) o.dx = -o.dx;
    if (o.t < 5 || (o.t - 5) % 12) return; const n = (o.t - 5) / 12, cuoi = n === 12, R = 240 + 26 * n, c = e.b.p[N], X = c.x - o.x, Y = c.y - o.y, d = len(X, Y) || 1; S.emit('yell', o.ow, o.x, o.y, n, o.dx, o.dy);
    if (d < R && (X * o.dx + Y * o.dy) / d > 0.62) S.hurt(e, cuoi ? 7 : 1.3, o.dx, o.dy - (cuoi ? 0.45 : 0.1), cuoi ? 25 : 5, c.x, c.y, cuoi ? { stun: 26, fz: 7, pw: 2 } : { stun: 7, fz: 0, pw: 0.5 });
    for (const z of S.o) if (z.ow !== o.ow && ['wave', 'dov', 'qil', 'ray', 'whl', 'pln', 'min', 'chu'].includes(z.k)) { const u = z.x - o.x, v = z.y - o.y, l = len(u, v) || 1; if (l < R && (u * o.dx + v * o.dy) / l > 0.6) { z.dead = 1; S.emit('puff', z.ow, z.x, z.y); } }
    if (n % 4 === 0) for (const z of S.W) if (z.ex && Math.abs(z.x - o.x) < R && (z.x - o.x) * o.dx > 0 && Math.abs(z.y - o.y) < 260) bash(S, z, o.ow, 1); if (cuoi) o.dead = 1;
  },
  // người bạn: bốn chữ bay về phía đối thủ, rồi gọi chữ TỜ
  ban(S, o, q, e) { if (q.ko) { o.dead = 1; return; } if (o.t === 3) S.emit('may', o.ow, o.x, o.y); const t = e.b.p[N], n = (o.t - 8) / 16; if (n >= 0 && n < 4 && n === Math.floor(n)) { const x = o.x + o.s * 40, y = o.y - 135, X = t.x - x, Y = t.y - y, d = len(X, Y) || 1; S.add('chu', o.ow, { n, x, y, vx: X / d * 17, vy: Y / d * 17 }); } if (o.t === 70) S.add('to', o.ow, { x: e.b.p[P].x, y: e.b.p[P].y - 430, g: 0, v: 0, st: 0, hit: 0 }); if (o.t > 112) o.dead = 1; },
  chu(S, o, q, e) { o.x += o.vx; o.y += o.vy; const h = S.near(e, o.x, o.y, 34); if (h >= 0) { o.dead = 1; const t = e.b.p[h]; S.hurt(e, 1, o.vx, o.vy - 5, 5, t.x, t.y, { stun: 9, fz: 1, pw: 0.6, at: h }); } if (o.t > 40) o.dead = 1; },
  // chữ TỜ: đuổi theo trên đầu 14 khung, đứng khựng một nhịp rồi rơi rầm xuống. Đang bay mà dính thì bị nện thẳng xuống
  to(S, o, q, e) {
    const t = e.b.p[P]; if (o.st === 0) { if (o.t < 14) { o.x += clamp(t.x - o.x, -13, 13); o.y += clamp(t.y - 430 - o.y, -16, 16); } if (o.t >= 27) { o.st = 1; o.v = 26; S.emit('to', o.ow, o.x, o.y); } return; }
    if (o.st === 1) { o.v += 5; const y0 = o.y; o.y += o.v; const g = S.gy(o.x, y0); if (!o.hit && Math.abs(t.x - o.x) < 100 && t.y > y0 - 40 && e.b.p[H].y < o.y + 70) { o.hit = 1; const bay = e.b.gr <= 0; S.hurt(e, 9, (t.x - o.x) * 0.004, bay ? 1 : -0.8, 24, t.x, t.y - 60, { stun: 28, fz: 11, pw: 2.6, at: P }); } if (g < 700 && o.y > g - 74) { o.y = g - 74; o.st = 2; o.t = 100; S.emit('dam', o.ow, o.x, g); for (const z of S.W) if (z.ex && Math.abs(z.x - o.x) < 150 && Math.abs(z.y - g) < 260) bash(S, z, o.ow, 3); } if (o.y > 1100) o.dead = 1; return; }
    if (o.t > 128) o.dead = 1;
  },
  car(S, o, q, e) { if (o.t < 34) { if (o.t === 2) S.emit('honk', o.ow, o.x, o.y, o.s); return; } o.x += o.s * 29; for (const z of S.W) if (z.ex && z.ex.solid && Math.abs(z.x - o.x) < 130 && Math.abs(z.y + z.h - o.y) < 60) bash(S, z, o.ow, 9); const t = e.b.p; if (!o.hit && Math.abs(t[P].x - o.x) < 135 && t[P].y > o.y - 190 && t[P].y < o.y + 20) { o.hit = 1; S.hurt(e, 13, o.s, -0.55, 27, t[P].x, t[P].y, { stun: 30, fz: 9, pw: 2.4, at: P }); } if (o.t > 122) o.dead = 1; },
  fla(S, o, q, e) { if (q.ko || q.b.stun > 0) { o.dead = 1; return; } const c = q.b.p[HF]; o.x = c.x; o.y = c.y; if (o.t === 9) { S.emit('flash', o.ow, o.x, o.y, 0, o.dx, o.dy); const t = e.b.p[H], X = t.x - o.x, Y = t.y - o.y, d = len(X, Y) || 1; if (d < 340 && (d < 110 || (X * o.dx + Y * o.dy) / d > 0.4 && e.b.f * X < 30)) S.hurt(e, 3, o.dx, -0.2, 3, t.x, t.y, { stun: 30, fz: 4, pw: 0.6 }); } if (o.t > 20) o.dead = 1; },
  duk(S, o, q, e) {
    const t = e.b.p[N], c = q.b.p[P]; o.x = c.x; o.y = c.y - 40; if (q.ko || e.ko && o.t < 118) { if (o.t < 118) o.dead = 1; } if (o.t >= 16 && o.t < 100 && o.t % 7 === 2) o.D.push({ t: 0, x: c.x - 60 * q.b.f - o.n * 9 * q.b.f, y: c.y + 30, x0: 0, y0: 0, h: 120 + (o.n * 53 % 130), n: o.n++ });
    for (const d of o.D) { if (!d.t) { d.x0 = d.x; d.y0 = d.y; } d.t++; const u = d.t / 26; d.x = d.x0 + (t.x - d.x0) * u; d.y = d.y0 + (t.y - d.y0) * u - d.h * 4 * u * (1 - u); if (d.t === 26) { S.hurt(e, 1.9, t.x - d.x0, -120, 5, t.x, t.y, { stun: 10, fz: 1, pw: 0.7 }); S.emit('quack', o.ow, d.x, d.y, d.n); } } o.D = o.D.filter((d) => d.t < 26);
    if (o.t === 134) { S.emit('son', o.ow, o.x, o.y); const X = t.x - o.x, Y = t.y - o.y; if (len(X, Y) < 760) S.hurt(e, 9, X, Y - 180, 28, t.x, t.y, { stun: 34, fz: 12, pw: 2.6 }); } if (o.t > 160) o.dead = 1;
  },
};
Object.assign(OB, OB5);
