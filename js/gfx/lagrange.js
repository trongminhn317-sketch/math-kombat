// Toàn bộ phần hình của Lagrange: dây cung và tiếp tuyến, đa thức nội suy qua các nút, vạch ràng buộc g = 0, ba thiên thể ở ba đỉnh tam giác đều.
import { COL } from './gl.js';
import { TAU, ez, cl, lerp, R, shade, dash, node, strip } from './fx.js';
import { bold, comet } from './moves.js';
import { S, M, K, EV } from '../core/const.js';
import { CH, FOUR } from '../core/data.js';
import { polyAt } from '../core/sim.js';

const WH = 0xffffff, INK = 0x1d1f29, SH = 0x12141c, GOLD = 0xffd23a, X = (v) => v / 20, Y = (v) => -v / 20, C = CH[7], U = C.u, RT = U.rad / 20;
const flip = (d, a) => (d > 0 ? a : Math.PI - a);

// quả cầu có vòng quỹ đạo, giống đầu gậy của ông
export function planet(G, x, y, r, t, P, a = 1, o = {}) {
  const c = o.c ?? GOLD, tilt = -0.42, u = r * 1.75, v = r * 0.55; G.circle(x + 4, y + 6, r + 3, COL(SH, 0.25 * a)); const half = (s) => { const q = []; for (let i = 0; i <= 12; i++) { const h = s + i / 12 * Math.PI, X0 = Math.cos(h) * u, Y0 = Math.sin(h) * v; q.push(x + X0 * Math.cos(tilt) - Y0 * Math.sin(tilt), y + X0 * Math.sin(tilt) + Y0 * Math.cos(tilt)); } G.path(q, r * 0.3 + 4, COL(INK, 0.95 * a)); G.path(q, r * 0.3, COL(P.l, a)); };
  half(Math.PI); G.circle(x, y, r + 3.4, COL(INK, a)); G.circle(x, y, r, COL(c, a), 0, r * 0.8, COL(c, 0.6 * a)); G.arc(x, y, r * 0.72, r * 0.42, 0.2, 2.3, COL(shade(c, 0.66), a)); G.circle(x - r * 0.32, y - r * 0.36, r * 0.24, COL(WH, 0.92 * a)); half(0);
  const h = t * 0.16, X0 = Math.cos(h) * u, Y0 = Math.sin(h) * v; G.circle(x + X0 * Math.cos(tilt) - Y0 * Math.sin(tilt), y + X0 * Math.sin(tilt) + Y0 * Math.cos(tilt), r * 0.3 + 2, COL(INK, a)); G.circle(x + X0 * Math.cos(tilt) - Y0 * Math.sin(tilt), y + X0 * Math.sin(tilt) + Y0 * Math.cos(tilt), r * 0.3, COL(P.m, a));
}
// nút: điểm mà đồ thị phải đi qua
function knot(sc, G, x, y, r, P, a, name, hot, below) { G.circle(x + 3, y + 4, r + 4, COL(SH, 0.24 * a)); G.circle(x, y, r + 4, COL(INK, a)); G.circle(x, y, r, COL(hot ? GOLD : WH, a)); G.circle(x, y, r * 0.5, COL(P.m, a)); if (name) sc.math(name, x, y + (below ? r + 21 : -r - 19), 26, { a }); }
// các điểm của đa thức từ x0 tới x1 (đơn vị luật đấu)
function curve(b, x0, x1, n) { const q = []; for (let i = 0; i <= n; i++) { const x = Math.round(lerp(x0, x1, i / n)); q.push(X(x), Y(polyAt(b, x))); } return q; }
const apex = (b) => { const x = (b.a + b.c) >> 1; return [X(x), Y(polyAt(b, x))]; };

// ================= VẬT THỂ =================
function pln(sc, G, o, P, x, y) {
  const n = o.v ? 26 : 2, a = cl(o.t / 5), end = o.c + o.e * (o.v ? 0 : 2400), far = (end - o.x) * o.e > 0; if (far) { const q = curve(o, o.x, end, n); for (let i = 0; i + 3 < q.length; i += 2) dash(G, q[i], q[i + 1], q[i + 2], q[i + 3], 4.5, P.m, 0.8 * a, -sc.t * 2 + i * 7, 18); }
  if (Math.abs(o.x - o.a) > 600) bold(G, curve(o, o.a, o.x, n), 11, P, a);
  knot(sc, G, X(o.a), Y(o.b), 10, P, a, 'x₀', 0); knot(sc, G, X(o.c), Y(o.d), 12, P, a, o.v ? 'x₂' : 'x₁', 1); if (o.v) { const m = apex(o); knot(sc, G, m[0], m[1], 10, P, a, 'x₁', 0); }
  const y1 = Y(polyAt(o, o.x + o.e * 300)), an = Math.atan2(y1 - y, o.e * 15); G.blob(x, y, 90, COL(P.l, 0.7), 1.4, true); comet(G, x, y, an, 170, 54, P, 1); planet(G, x, y, 23, sc.t * 2, P);
}
// vạch ràng buộc: nửa sau vẽ mờ, nửa trước rõ; hai đầu có tường ánh sáng
function rbc(sc, G, o, P) {
  const t = sc.t, r = o.a / 20, x = X(o.x), y = sc.fp(x, 0.5)[1], done = o.c === 1, lf = o.v ? C.s3.lifeE : C.s3.lifeW, a = done ? cl(1 - (o.t - lf) / 14) : cl(o.t / 6) * cl((lf - o.t) / 10 + 0.3), u = ez.out3(cl(o.t / C.s3.arm)), arm = o.t >= C.s3.arm, H = (done ? 150 : 118) * u, z = r * u * (done ? (o.v ? 1.25 : 0.55 + 0.45 * a) : 1); if (a <= 0) return;
  const E = []; for (let i = 0; i < 40; i++) { const h = i / 40 * TAU; E.push(x + Math.cos(h) * z, y + Math.sin(h) * 22); } G.poly(E, COL(P.m, 0.22 * a)); G.path(E, 12, COL(INK, 0.9 * a), 1, 0, 0, true); G.path(E, 7, COL(arm ? P.m : P.d, a), 1, 0, 0, true); G.path(E, 2.6, COL(P.l, a), 1, 0, 0, true);
  for (const s of [-1, 1]) { const X0 = x + s * z; for (let i = 0; i < 5; i++) G.box(X0 - 4 - i * 5, y - H * (1 - i * 0.13), 8 + i * 10, H * (1 - i * 0.13), COL(i ? P.l : P.m, (i ? 0.1 : 0.45) * a)); G.line(X0, y, X0, y - H, 8, COL(INK, 0.9 * a)); G.line(X0, y, X0, y - H, 4.5, COL(arm ? P.l : P.m, a), 14, COL(P.m, 0.7 * a)); G.circle(X0, y - H, 9, COL(INK, a)); G.circle(X0, y - H, 6, COL(arm ? GOLD : P.l, a));
    // mũi tên gradien: W chỉ vào tâm (giữ lại), E chỉ ra ngoài (đẩy đi)
    if (arm) { const dir = o.v ? s : -s; for (let k = 0; k < 2; k++) { const q = (t * 0.03 + k / 2) % 1, xx = X0 + dir * (10 + q * 46), b = Math.sin(q * Math.PI) * a, yy = y - 46 - k * 34; G.line(xx - dir * 26, yy, xx, yy, 10, COL(INK, 0.8 * b)); G.tri(xx - dir * 2, yy - 14, xx - dir * 2, yy + 14, xx + dir * 21, yy, COL(INK, 0.9 * b)); G.line(xx - dir * 25, yy, xx, yy, 5.5, COL(P.l, b)); G.tri(xx, yy - 9, xx, yy + 9, xx + dir * 15, yy, COL(P.l, b)); } } }
  sc.math('g = 0', x + z, y - H - 26, 25, { a });
}
// tam giác đều ba thiên thể, quay quanh tâm; bán kính co lại rồi sập
const spin = (t) => t * 0.052 + t * t * 0.0006 - Math.PI / 2;
const rad = (t) => RT * ez.out3(cl(t / 14)) * (t < U.at[2] + 4 ? 1 : 1 - cl((t - U.at[2] - 4) / (U.end - U.at[2] - 4)) ** 2);
function trj(sc, G, o, P) {
  const t = o.t, x = X(o.x), y = -138, r = rad(t), a = t < U.end ? 1 : cl(1 - (t - U.end) / 16), lk = t >= U.follow, V = []; for (let q = 0; q < 3; q++) { const h = spin(t) + q * TAU / 3; V.push([x + Math.cos(h) * r, y + Math.sin(h) * r * 0.82, h]); }
  if (t >= U.end) return; G.blob(x, y, 230, COL(P.m, 0.5 * a), 1.5, true); G.oval(x, y, r, r * 0.82, 0, COL(INK, 0.6 * a), 7); G.oval(x, y, r, r * 0.82, 0, COL(P.l, 0.95 * a), 3.5);
  for (const [px, py, h] of V) { void px; void py; for (let k = 1; k < 9; k++) { const h1 = h - k * 0.09; G.circle(x + Math.cos(h1) * r, y + Math.sin(h1) * r * 0.82, 17 * (1 - k / 10), COL(k & 1 ? P.m : P.l, 0.75 * (1 - k / 9))); } }
  bold(G, V.flatMap((v) => [v[0], v[1]]), lk ? 10 : 5, P, lk ? 1 : 0.6, true); for (const v of V) dash(G, x, y, v[0], v[1], 3, P.d, 0.8, -t * 2, 14); G.circle(x, y, 9, COL(INK)); G.circle(x, y, 6, COL(WH));
  const col = [GOLD, 0x6fc3e8, 0xe8784a]; V.forEach((v, q) => { const hot = t >= U.at[q] - 5 && t < U.at[q] + 6 ? 1.35 : 1; planet(G, v[0], v[1], 25 * hot, t + q * 9, P, 1, { c: col[q] }); }); sc.fm('lagU', x, sc.top(y - RT * 0.82 - 62, 150), 32);
}

export const LAGRANGE = {
  // vật thể vẽ trước mặt người. Trả về true nếu đã vẽ
  front(sc, G, g, o, P, x, y) { switch (o.k) { case K.PLN: pln(sc, G, o, P, x, y); return true; case K.RBC: rbc(sc, G, o, P); return true; case K.TRJ: trj(sc, G, o, P); return true; default: return false; } },
  // báo trước: nút chạy theo đối thủ rồi chốt lại; vòng ràng buộc sắp vẽ
  self(sc, G, g, i, p, f, P) {
    if (p.st !== S.ATK) return; const t = sc.t, fc = p.face, q = sc.fig[1 - i]; if (p.mv === M.S2) {
      const s = p.mvv ? C.s2.sE : C.s2.sW; if (p.mf >= s) return; const k = p.mf / s, on = p.mf >= C.s2.lock, x1 = on ? X(p.aux) : q.x, y1 = on ? Y(p.auy) : -q.y - 110, x0 = f.x + 60 * fc, y0 = -145, a = cl(k * 3), z = 34 * (1.6 - 0.8 * k); if (!p.mvv) dash(G, x0, y0, x1, y1, 4, P.m, 0.7 * a, -t * 3, 18); else { let px = x0, py = y0; for (let j = 1; j <= 14; j++) { const u = j / 14, xx = lerp(x0, x1, u), yy = lerp(y0, y1, u) - 4 * u * (1 - u) * (C.s2.up / 20); dash(G, px, py, xx, yy, 4, P.m, 0.7 * a, -t * 3 + j * 5, 18); px = xx; py = yy; } }
      knot(sc, G, x1, y1, 11, P, a, 0, on); G.circle(x1, y1, z, COL(INK, 0.8 * a), 8); G.circle(x1, y1, z, COL(on ? GOLD : P.m, a), 4.5); planet(G, x0, y0, 9 + 15 * k, t * 2, P, a);
    } else if (p.mv === M.S3) {
      const s = C.s3.s; if (p.mf >= s) return; const k = p.mf / s, on = p.mf >= C.s3.lock, x = p.mvv ? f.x : on ? X(p.aux) : q.x, r = (p.mvv ? C.s3.rE : C.s3.rW) / 20, y = sc.fp(x, 0.5)[1], a = cl(k * 3), pts = []; for (let j = 0; j <= 28 * k; j++) { const h = j / 28 * TAU; pts.push(x + Math.cos(h) * r, y + Math.sin(h) * 24); } if (pts.length > 3) { G.path(pts, 11, COL(INK, 0.8 * a)); G.path(pts, 6, COL(on ? GOLD : P.m, a)); }
    } else if (p.mv === M.S1 && p.mvv === 0 && p.mph === 1 && p.mf < C.s1.gap) { const k = p.mf / C.s1.gap; G.circle(f.x + 40 * fc, -f.y - 120, 40 * (1 - k) + 12, COL(GOLD, k), 6); }
  },
  whoosh({ F, f, P, d, mv, at, sl, th, late, rc, delay, sc }) {
    // đầu gậy để lại dải sáng và một thiên thể nhỏ vạch quỹ đạo
    const orb = (r, a0, sw, x, y) => late(() => F.add(16, (G, t, k) => { const h = a0 + sw * ez.out3(cl(k * 1.5)), X0 = f.x + (x + Math.cos(h) * r) * d, Y0 = -f.y - y + Math.sin(h) * r, a = 1 - k; G.circle(X0, Y0, 13 * a + 3, COL(INK, a)); G.circle(X0, Y0, 13 * a, COL(GOLD, a), 14, COL(GOLD, 0.7 * a)); }), delay, 1), spark = (x, y, n) => late(() => { for (let q = 0; q < n; q++) F.p(f.x + x * d, -f.y - y, R(2, 9) * d, R(-7, 2), { k: 2, c: q & 1 ? GOLD : P.l, s: R(3, 6), g: 0.4, life: 24 }); }, delay + 1, 1);
    if (mv === M.W) { th({ at: at(0, 162), x0: 30, len: rc - 24, w: 40, life: 11 }); spark(rc - 10, 160, 4); }
    else if (mv === M.JW) { sl({ at: at(16, 92), r: rc - 34, a0: -0.9, sw: 2.1, w: 24, life: 10 }); spark(rc - 30, 60, 3); }
    else if (mv === M.E) { sl({ at: at(10, 116), r: rc - 14, a0: -2.2, sw: 3.1, w: 50, ex: 1.05, ey: 0.86, life: 16 }); orb(rc - 14, -2.2, 3.1, 10, 116); spark(rc - 10, 80, 7); }
    else if (mv === M.D) { sl({ at: at(40, 112), r: 128, a0: 1.5, sw: -2.95, w: 46, ex: 0.8, ey: 1.4, life: 17 }); orb(140, 1.5, -2.9, 30, 130); spark(70, 230, 6); }
    else { sl({ at: at(8, 98), r: rc - 26, a0: -1.9, sw: 3.0, w: 46, life: 15 }); orb(rc - 26, -1.9, 3, 8, 98); spark(rc - 40, 50, 5); } void sc;
  },
  // lướt theo quỹ đạo: ba vòng bầu dục nối nhau, một hành tinh nhỏ chạy trên vòng
  dash(sc, F, e, p, f, P) { const x = X(e.b), d = e.c; F.add(20, (G, t, k) => { const a = 1 - k, u = ez.out3(cl(k * 1.5)); for (let q = 0; q < 3; q++) { const xx = x + d * 264 * u * (q / 2.4), r = 46 - q * 7; G.oval(xx, -88, r * 0.5, r * 1.6, 0.25 * d, COL(INK, 0.6 * a), 10 * a + 2); G.oval(xx, -88, r * 0.5, r * 1.6, 0.25 * d, COL(q & 1 ? P.l : P.m, a), 6.5 * a); const h = t * 0.6 + q * 2; G.circle(xx + Math.cos(h) * r * 0.5, -88 + Math.sin(h) * r * 1.6, 8 * a, COL(GOLD, a)); } }, 0); },
  // trả về true nếu đã xử lý xong sự kiện này
  event(sc, F, g, e, p, f, P, Q) {
    const d = f.face, dust = sc.stage.dust || 0xe8dfc8; void Q;
    if (e.t === EV.SPAWN) {
      const x = X(e.c), y = Y(e.d); if (e.a === K.PLN) { const x0 = f.x + 70 * d, y0 = -145; F.hit(x0, y0, flip(d, e.b ? -0.9 : 0), 0.8, P, P, { s: 26 }); F.ring(x0, y0, 12, 120, P.m, 15, 13); F.ring(x, y, 70, 18, GOLD, 12, 9); sc.punch(0.016, x0, y0, -d * 7, 0); return true; }
      if (e.a === K.RBC) { sc.shake(5); F.smoke(x, 5, dust, 1); F.ring(x, 5, 20, e.d / 20, WH, 16, 12, { flat: 0.16, layer: 0 }); F.crack(x, 0.5, { life: 60 }); sc.punch(0.014, x, -40, 0, 5); return true; }
      if (e.a === K.TRJ) { sc.shake(8); sc.flash(P.l, 0.24, 0.04); sc.dimKick(0.5, shade(P.d, 0.4)); F.ring(x, -138, 20, 260, WH, 20, 18); sc.punch(0.03, x, -138, 0, 0); return true; }
      return false;
    }
    if (e.t !== EV.LAG) return false;
    const m = (c, o) => sc.st('m', 60, c, o, 6), x = X(e.c), y = Y(e.d); switch (e.a) {
      case 1: { const n = e.b, q = FOUR[C.four[Math.min(p.fourN, C.four.length - 1)]], sd = (q[Math.min(3, n - 1)] || 1) * 10 + 10; F.add(20, (G, t, k) => { const a = cl((1 - k) * 2), z = sd * ez.out3(cl(k * 4)), X0 = f.x - 66 * d, Y0 = -f.y - 214 - 14 * k; G.rect(X0 + 3, Y0 + 4, z + 6, z + 6, COL(SH, 0.22 * a), 3); G.rect(X0, Y0, z + 7, z + 7, COL(INK, a), 3, 0, 0.12 * d); G.rect(X0, Y0, z, z, COL(P.m, a), 2, 0, 0.12 * d); sc.math(String(q[Math.min(3, n - 1)]) + '²', X0, Y0 + 1, 22, { a, c: '#ffffff', o: null, ow: 0 }); }); break; }
      case 2: { const v = sc.fig[1 - e.p], sum = e.c, q = FOUR[sum]; F.add(46, (G, t, k) => { const a = k > 0.7 ? (1 - k) / 0.3 : 1, u = ez.out3(cl(k * 3.4)), X0 = v.x, Y0 = sc.top(-v.y - 300, 170); sc.fm('q' + sum, X0, Y0, 34, { a }); let w = 0; for (const s of q) w += s * 13 + 8; let xx = X0 - w / 2; for (let i = 0; i < 4; i++) { const z = q[i] * 13, X1 = xx + z / 2, yy = lerp(-v.y - 120, Y0 + 62, u); G.rect(X1, yy, z + 7, z + 7, COL(INK, a), 3, 0, (1 - u) * (i - 1.5)); G.rect(X1, yy, z, z, COL(i & 1 ? P.l : P.m, a), 2, 0, (1 - u) * (i - 1.5)); xx += z + 8; } }, 2); F.num(v.x, -v.y - 170, '+' + sum, m('#ffe27a', '#3f4e0c'), 46, { rot: 0, vx: 0, life: 40, tag: 'q' + e.p }); F.star(v.x, -v.y - 110, 62, P.m, { n: 4 }); F.rays(v.x, -v.y - 110, 24, 150, 8, WH, 14, 9); sc.shake(5); break; }
      case 3: { // dây cung nối hai đầu a, b; bản E còn có cung parabol ở trên
        const x0 = X(e.c), x1 = X(e.d), up = C.s1.hE / 20, y0 = e.b ? -26 : -96; F.add(e.b ? 34 : 26, (G, t, k) => { const a = k > 0.65 ? (1 - k) / 0.35 : 1, u = ez.out3(cl(k * 2.4)), xe = lerp(x0, x1, u); if (e.b) { const q = []; for (let i = 0; i <= 22; i++) { const v = i / 22 * u; q.push(lerp(x0, x1, v), y0 - 60 - 4 * v * (1 - v) * up); } bold(G, q, 8, P, a); } strip(G, x0, y0, xe, y0, 7, P.d, a); node(G, x0, y0, 9, P.m, a); node(G, xe, y0, 9, P.m, a); sc.math('a', x0, y0 + 27, 27, { a }); sc.math('b', x1, y0 + 27, 27, { a: a * u }); }, 0); if (!e.b) for (let k = 0; k < 3; k++) F.smoke(x0 + d * k * 50, 5, dust, 0.6, -d); break; }
      case 4: { // tiếp tuyến tại c, song song với dây cung
        const X0 = X(e.c) + (e.b ? 0 : 46 * d), Y0 = e.b ? Y(e.d) - 84 : -f.y - 122; F.add(30, (G, t, k) => { const a = k > 0.6 ? (1 - k) / 0.4 : 1, L = 170 * ez.out3(cl(k * 4)); G.line(X0 - L, Y0, X0 + L, Y0, 13, COL(INK, 0.9 * a)); G.line(X0 - L, Y0, X0 + L, Y0, 7.5, COL(GOLD, a), 12, COL(GOLD, 0.7 * a)); G.line(X0 - L, Y0, X0 + L, Y0, 2.6, COL(WH, a)); node(G, X0, Y0, 10, P.m, a); sc.math('c', X0, Y0 - 27, 28, { a }); sc.fm('lag1', X0, sc.top(Y0 - 84, 190), 27, { a }); }); F.star(X0, Y0, 34, GOLD, { n: 4, life: 12 }); if (!e.b) { F.slash({ x: X0, y: Y0, r: 118, a0: d > 0 ? -1.7 : Math.PI + 1.7, sw: 2.7 * d, w: 46, P, life: 14, delay: 1 }); sc.punch(0.014, X0, Y0, d * 5, 0); } break; }
      case 5: F.ring(x, y, 62, 16, GOLD, 12, 10); F.star(x, y, 26, GOLD, { n: 4, life: 10 }); break;
      case 6: break;
      case 7: { const v = sc.fig[1 - e.p], s = Math.sign(e.d) || 1; sc.shake(7); F.hit(v.x, -v.y - 110, s > 0 ? 0 : Math.PI, 1.1, P, P); F.add(26, (G, t, k) => { const a = 1 - k, L = 190 * ez.out3(cl(k * 2.6)), y0 = -v.y - 112, x1 = v.x + s * L; G.line(v.x, y0, x1, y0, 26, COL(INK, a)); G.tri(x1 - s * 4, y0 - 34, x1 - s * 4, y0 + 34, x1 + s * 48, y0, COL(INK, a)); G.line(v.x, y0, x1, y0, 16, COL(P.m, a), 14, COL(P.m, 0.6 * a)); G.tri(x1, y0 - 24, x1, y0 + 24, x1 + s * 37, y0, COL(P.m, a)); G.line(v.x, y0 - 3, x1, y0 - 3, 5, COL(P.l, a)); sc.fm(e.b ? 'lam' : 'lap', v.x + s * 60, sc.top(y0 - 92, 170), 38, { a: cl(a * 2) }); }); sc.punch(0.026, v.x, -v.y - 100, s * 12, 0); break; }
      case 8: F.ring(X(e.b), -138, RT + 60, RT - 10, GOLD, 12, 10); sc.shake(3); break;
      case 9: { const xx = X(e.c), h = spin(U.at[e.b]) + e.b * TAU / 3, x0 = xx + Math.cos(h) * RT, y0 = -138 + Math.sin(h) * RT * 0.82; F.add(13, (G, t, k) => { const u = ez.out3(cl(k * 2.2)), a = 1 - k; comet(G, lerp(x0, xx, u), lerp(y0, -118, u), Math.atan2(-118 - y0, xx - x0), 200 * a + 30, 74, P, a); }); F.hit(xx, -118, Math.atan2(-118 - y0, xx - x0), 1.2 + e.b * 0.2, P, P); F.ring(xx, -118, 20, 150 + e.b * 30, WH, 16, 15); sc.shake(6 + e.b * 2); sc.punch(0.024, xx, -118, Math.cos(h) * -10, 4); break; }
      case 10: { const xx = X(e.c); sc.shake(17); sc.flash(WH, 0.5, 0.05); sc.dimKick(0.4, shade(P.d, 0.4)); F.slam(xx, 1.9, P, dust); F.shock(xx, -118); for (let q = 0; q < 3; q++) { F.ring(xx, -118, 16, 230 + q * 70, q === 1 ? WH : P.m, 20 + q * 5, 26 - q * 6); const h = q * TAU / 3 - Math.PI / 2; F.star(xx + Math.cos(h) * 70, -118 + Math.sin(h) * 60, 74, [GOLD, 0x6fc3e8, 0xe8784a][q], { n: 8, life: 20 }); } F.rays(xx, -118, 40, 330, 18, WH, 20, 14); sc.punch(0.06, xx, -118, 0, 8); break; }
      case 12: F.ring(x, y, 14, e.b ? 96 : 70, GOLD, 14, 12); F.star(x, y, 40, P.l, { n: 4, life: 12 }); F.rays(x, y, 14, 80, 7, WH, 12, 6); if (e.b) F.num(x, y - 60, 'g = 0', m('#ffffff', '#3f4e0c'), 28, { rot: 0, vx: 0, life: 30, tag: 'g' + e.p }); break;
      case 11: F.ring(X(e.c), Math.min(-8, Y(e.d)), 12, 74, P.l, 12, 9); if (e.d <= 0) F.smoke(X(e.c), 5, dust, 0.8); break;
      default: break;
    } return true;
  },
  tick(sc, g, o, P) { const F = sc.fx; if (!F || !F.p) return; if (o.k === K.PLN && (o.t & 1) === 0) F.p(X(o.x), Y(o.y), R(-1.4, 1.4), R(-1.6, 1.2), { k: 2, c: o.t & 2 ? GOLD : P.l, s: R(3, 6), g: 0.14, life: 22 }); if (o.k === K.RBC && o.c !== 1 && o.t > C.s3.arm && o.t % 5 === 0) F.p(X(o.x) + (R(0, 1) < 0.5 ? -1 : 1) * o.a / 20, R(-100, -10), 0, -R(0.6, 1.8), { k: 2, c: P.l, s: R(2, 5), g: 0, life: 26 }); },
};
