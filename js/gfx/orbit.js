// Nét riêng của Lagrange: không có tia nhọn nào. Đòn chém là quỹ đạo elip quét diện tích, đòn đâm là đường tiếp tuyến xâu qua các vòng,
// cú trúng là hành tinh nổ thành đĩa tròn, vòng quỹ đạo nghiêng và chùm tiếp tuyến. Bảng màu nào có sk trỏ tới đây thì fx.js vẽ theo tệp này.
import { COL } from './gl.js';
import { TAU, ez, cl, lerp, R } from './fx.js';
const WH = 0xffffff, INK = 0x1d1f29, SH = 0x12141c, GOLD = 0xffd23a;
export const BODY = [GOLD, 0x6fc3e8, 0xe8784a];   // màu ba thiên thể

// một thiên thể nhỏ có vành
function moon(G, x, y, r, c, a) { G.oval(x, y, r * 1.9, r * 0.62, -0.42, COL(INK, 0.9 * a), r * 0.3 + 4); G.circle(x, y, r + 3, COL(INK, a)); G.circle(x, y, r, COL(c, a), 0, r, COL(c, 0.6 * a)); G.circle(x - r * 0.3, y - r * 0.34, r * 0.28, COL(WH, 0.95 * a)); G.oval(x, y, r * 1.9, r * 0.62, -0.42, COL(WH, a), r * 0.3 + 1); }
// nét cong đều, đầu tròn, có viền mực
function ink(G, q, w, c, a, gl = 0) { if (q.length < 4 || w <= 0.2) return; G.path(q.map((v, i) => v + (i & 1 ? 5 : 3)), w + 5, COL(SH, 0.2 * a)); G.path(q, w + 6, COL(INK, 0.92 * a)); G.path(q, w, COL(c, a), 1, gl, COL(c, 0.55 * a)); }
// vòng elip nét đều (mảnh dần khi tan chứ không mờ, để các đoạn nối không lộ hạt)
function ell(G, x, y, rx, ry, rot, w, c, gl = 0) { if (w < 0.4) return; const L = [], co = Math.cos(rot), si = Math.sin(rot), n = rx > 160 ? 40 : 28; for (let i = 0; i < n; i++) { const h = i / n * TAU, u = Math.cos(h) * rx, v = Math.sin(h) * ry; L.push(x + u * co - v * si, y + u * si + v * co); } G.path(L, w + 5, COL(INK), 1, 0, 0, true); G.path(L, w, COL(c), 1, gl, COL(c, 0.5), true); }
// điểm trên elip nghiêng
const at2 = (x, y, r, o, h) => { const u = Math.cos(h) * r * (o.ex || 1), v = Math.sin(h) * r * (o.ey || 1), c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0); return [x + u * c - v * s, y + u * s + v * c]; };

// ---- chém: thiên thể chạy trên quỹ đạo, kéo theo ba vệt đồng tâm, phần quạt phía trong sáng lên ----
function slash(F, o) {
  const { r, a0, sw, w, P, life = 13, layer = 1 } = o, at = o.at || (() => [o.x, o.y]), op = { ex: o.ex, ey: o.ey, rot: o.rot }, big = w >= 38; let S0 = 0;
  const e = F.add(life + 3, (G, t, k) => {
    if (!S0) { S0 = 1; if (o.on && !o.on()) { e.on = false; return; } }
    const [x, y] = at(), u = ez.out3(cl(k * 2.3)), v = ez.in(cl(k * 1.3 - 0.3)), A = a0 + sw * v, Z = sw * (u - v), a = k > 0.7 ? (1 - k) / 0.3 : 1; if (Math.abs(Z) < 0.03) return;
    const arc = (q, z0, z1, n = 16) => { const L = []; for (let i = 0; i <= n; i++) L.push(...at2(x, y, q, op, lerp(z0, z1, i / n))); return L; };
    if (big) { G.poly([...arc(r, A, A + Z, 14), ...at2(x, y, r * 0.3, op, A + Z / 2)], COL(P.l, 0.34 * a)); G.path(arc(r, a0 - sw * 0.12, a0 + sw * 1.5, 22), 2.6, COL(WH, 0.55 * a)); }
    for (let q = 0; q < (big ? 3 : 2); q++) { const rr = r * (1 - q * 0.15), W = w * [0.44, 0.24, 0.13][q] * (1 - k * k * 0.6), z = A + Z * (0.06 + q * 0.13); ink(G, arc(rr, z, A + Z), W, [P.m, P.l, GOLD][q], a, q ? 0 : 12); if (!q) G.path(arc(rr, A + Z * 0.35, A + Z), W * 0.36, COL(WH, a)); }
    const b = at2(x, y, r, op, A + Z); moon(G, b[0], b[1], w * (big ? 0.24 : 0.32) * (1 - k * 0.35), GOLD, a); if (o.more) o.more(G, x, y, A + Z, r, w, a, k);
  }, layer); if (o.delay) e.t = -o.delay; return e;
}
// ---- đâm: một đường thẳng mảnh xuyên qua các vòng elip, đầu mũi là thiên thể ----
function thrust(F, o) {
  const { d, x0, len, w, P, life = 12, layer = 1 } = o; let S0 = 0;
  const e = F.add(life + 2, (G, t, k) => {
    if (!S0) { S0 = 1; if (o.on && !o.on()) { e.on = false; return; } }
    const [x, y] = o.at(), u = ez.out3(cl(k * 3 + 0.25)), v = ez.in(cl(k * 1.4 - 0.35)), a = k > 0.7 ? (1 - k) / 0.3 : 1, X1 = x + (x0 + len * u) * d, X0 = x + (x0 + len * v * 0.8) * d, W = w * 0.34 * (1 - k * 0.5);
    for (let q = 0; q < 3; q++) { const z = cl(u * 1.25 - q * 0.16), xx = lerp(X0, X1, 0.24 + q * 0.27), h = w * (0.92 - q * 0.17) * (0.4 + 0.6 * z) * (1 + k * 0.35); if (z <= 0) continue; G.oval(xx, y, h * 0.3, h, 0.16 * d, COL(INK, 0.85 * a), 9 * (1 - k) + 4); G.oval(xx, y, h * 0.3, h, 0.16 * d, COL(q & 1 ? WH : P.l, a), 6 * (1 - k) + 1.5); }
    ink(G, [X0, y, X1, y], W, P.m, a, 12); G.line(X0, y, X1, y, W * 0.34, COL(WH, a)); moon(G, X1, y, w * 0.24 * (1 - k * 0.3), GOLD, a);
  }, layer); if (o.delay) e.t = -o.delay; return e;
}
// ---- chùm tiếp tuyến: các đoạn thẳng chạm đường tròn rồi trượt ra, xoay một chiều ----
function tangents(F, x, y, r, L, n, c, life, w = 7, dr = 1) { const h0 = R(0, TAU); F.add(life, (G, t, k) => { const u = ez.out3(cl(k * 2)), v = ez.in(cl(k * 1.5 - 0.5)), a = 1 - k * k; for (let i = 0; i < n; i++) { const h = h0 + i / n * TAU + k * 0.5 * dr, q = r * (1 + 0.35 * u), px = x + Math.cos(h) * q, py = y + Math.sin(h) * q, tx = -Math.sin(h) * dr, ty = Math.cos(h) * dr, l1 = L * u, l0 = L * v; G.line(px + tx * l0, py + ty * l0, px + tx * l1, py + ty * l1, w + 5, COL(INK, 0.85 * a)); G.line(px + tx * l0, py + ty * l0, px + tx * l1, py + ty * l1, w * (1 - k * 0.5), COL(i & 1 ? WH : c, a)); } }); }
// ---- vệt xoáy thay cho vạch tập trung: đường cong xoắn ốc từ rìa màn hình cuốn vào tâm ----
function swirl(F, x, y, life, c, r = 230, n = 16, a0 = 0.8) { const S = []; for (let i = 0; i < n; i++) S.push([(i + R(-0.3, 0.3)) / n * TAU, R(0.9, 1.3), R(5, 13), i % 3]); F.add(life, (G, t, k) => { const a = a0 * (1 - k); for (const [h, m, w, q] of S) { let X0, Y0; for (let j = 0; j <= 14; j++) { const u = j / 14, rr = r * m * (1 + k * 0.4) * Math.exp(u * 1.5), z = h + u * 1.15 - k * 0.7, X1 = x + Math.cos(z) * rr, Y1 = y + Math.sin(z) * rr; if (j) G.line(X0, Y0, X1, Y1, w * (0.12 + u * 1.3) * a, COL(q === 0 ? c : q === 1 ? WH : INK)); X0 = X1; Y0 = Y1; } } }, 0); }
// ---- hành tinh cắt giấy: nhiều lớp giấy, dải mây cong, hố va chạm, vành mảnh dần hai đầu (nửa sau khuất sau thân, nửa trước đè lên) ----
function globe(G, x, y, r, rot, spin, P, a = 1) {
  const co = Math.cos(rot), si = Math.sin(rot), q = (u, v) => [x + (u * co - v * si) * r, y + (u * si + v * co) * r];
  const half = (s0) => { for (const [w, c, m] of [[0.3, INK, 1], [0.17, 0xfdf6d8, 1], [0.07, P.m, 0.84]]) { let L = null; for (let i = 0; i <= 14; i++) { const h = s0 + i / 14 * Math.PI, V = q(Math.cos(h) * 1.95 * m, Math.sin(h) * 0.5 * m), t = 0.25 + 0.75 * Math.sin(i / 14 * Math.PI); if (L) G.line(L[0], L[1], V[0], V[1], Math.max(0.6, w * r * t + (c === INK ? 1.5 : 0)), COL(c, a)); L = V; } } };
  const band = (v0, v1, c, al) => { const A = [], n = 8, f = (v, i) => { const u = (i / n * 2 - 1) * Math.sqrt(Math.max(0, 1 - v * v)) * 0.985; return q(u, v + 0.13 * (1 - u * u) + 0.035 * Math.sin(u * 7 + spin + v * 5)); }; for (let i = 0; i < n; i++) { const a0 = f(v0, i), a1 = f(v0, i + 1), b1 = f(v1, i + 1), b0 = f(v1, i); G.tri(a0[0], a0[1], a1[0], a1[1], b1[0], b1[1], COL(c, al * a), 0); G.tri(a0[0], a0[1], b1[0], b1[1], b0[0], b0[1], COL(c, al * a), 0); } };
  half(Math.PI);
  G.circle(x + r * 0.13, y + r * 0.2, r + 2.5, COL(SH, 0.26 * a)); G.circle(x, y, r + 3, COL(INK, a)); G.circle(x, y, r + 0.6, COL(0xfdf6d8, a)); G.circle(x, y, r * 0.93, COL(P.d, a)); G.circle(x - r * 0.07, y - r * 0.08, r * 0.84, COL(P.m, a));
  band(-0.72, -0.52, P.l, 1); band(-0.3, -0.04, 0xf3e7a6, 1); band(-0.2, -0.13, P.m, 1); band(0.28, 0.44, P.l, 0.9); band(0.6, 0.72, P.d, 0.9);
  for (const [h, v, z] of [[0.2, 0.2, 0.15], [2.3, -0.42, 0.1], [4.2, 0.5, 0.1]]) { const w = h + spin * 0.6, f = Math.cos(w); if (f < 0.1) continue; const V = q(Math.sin(w) * Math.sqrt(1 - v * v) * 0.8, v); G.oval(V[0], V[1], z * r * f + 0.5, z * r, rot, COL(P.d, a)); G.oval(V[0] + r * 0.03, V[1] + r * 0.04, z * r * f * 0.66 + 0.4, z * r * 0.66, rot, COL(P.l, a)); }
  for (let i = 0; i < 9; i++) { const h = -0.55 + i / 8 * 2.3, h2 = h + 2.3 / 8, w = (z) => 0.4 * Math.sin((z + 0.55) / 2.6 * Math.PI), p = (z, m) => [x + Math.cos(z) * r * m, y + Math.sin(z) * r * m], A = p(h, 0.96), B = p(h2, 0.96), C = p(h2, 0.96 - w(h2)), D = p(h, 0.96 - w(h)); G.poly([...A, ...B, ...C, ...D], COL(INK, 0.34 * a)); }   // bóng khuyết phía dưới phải
  G.oval(x - r * 0.42, y - r * 0.5, r * 0.24, r * 0.11, -0.75, COL(WH, 0.9 * a)); G.circle(x - r * 0.66, y - r * 0.2, r * 0.055, COL(WH, 0.9 * a));
  half(0); const h = spin * 1.7 + 0.6, m = q(Math.cos(h) * 1.95, Math.sin(h) * 0.5); G.circle(m[0], m[1], r * 0.2 + 2, COL(INK, a)); G.circle(m[0], m[1], r * 0.2, COL(GOLD, a)); G.circle(m[0] - r * 0.05, m[1] - r * 0.06, r * 0.08, COL(WH, a));
}
// ---- toé xanh nhẹ: các giọt nhọn mềm bung đều ra xung quanh, sau lưng hành tinh ----
function splash(F, x, y, r, P, life) {
  const n = 11, S = []; for (let i = 0; i < n; i++) S.push([(i + R(-0.22, 0.22)) / n * TAU, i % 3 === 0 ? R(0.92, 1.06) : R(0.62, 0.84), R(0.13, 0.19)]);
  F.add(life, (G, t, k) => {
    const u = 0.5 + 0.5 * ez.out3(cl(k * 2.4 + 0.2)), v = ez.in(cl(k * 1.35 - 0.25)), a = k > 0.55 ? (1 - k) / 0.45 : 1;
    for (const [z, c, al] of [[1.06, P.d, 0.4], [1, P.m, 0.95], [0.76, P.l, 0.95], [0.46, 0xfbffe2, 0.9]]) for (const [h, m, w] of S) { const r1 = r * m * z * u, r0 = r * m * z * v * 0.8, c0 = Math.cos(h), s0 = Math.sin(h), rm = lerp(r0, r1, 0.42), W = r * w * z * (1 - 0.55 * k); if (r1 - r0 < 2) continue; G.tri(x + c0 * r0, y + s0 * r0, x + c0 * rm - s0 * W, y + s0 * rm + c0 * W, x + c0 * r1, y + s0 * r1, COL(c, al * a)); G.tri(x + c0 * r0, y + s0 * r0, x + c0 * rm + s0 * W, y + s0 * rm - c0 * W, x + c0 * r1, y + s0 * r1, COL(c, al * a)); }
  });
}
// ---- trúng đòn: hành tinh nhỏ và chùm toé hiện cùng một khung ----
function hit(F, x, y, ang, pw, P, Q, o = {}) {
  if (F.sc.t < (F.ultT || 0)) { if (pw > 2.2) hitU(F, x, y, ang, pw, P, Q, o); else splash(F, x, y, 46, P, 11); return; }   // ba thiên thể đang đánh: chỉ toé nhẹ để thấy rõ đường bay, cú sập mới vẽ lớn
  const r = Math.min(33, 15 + pw * 9.5), life = 15 + pw * 4, dr = Math.cos(ang) < 0 ? -1 : 1, rot = -0.42 * dr + R(-0.12, 0.12), sp = R(0, 3);
  splash(F, x, y, r * 3, P, life - 1);
  F.add(life, (G, t, k) => { const z = t < 3 ? 0.78 + t * 0.13 : k > 0.62 ? 1.12 * (1 - ez.in((k - 0.62) / 0.38)) : 1.12, d = r * 0.9 * ez.out3(k); if (z > 0.06) globe(G, x + Math.cos(ang) * d, y + Math.sin(ang) * d, r * z, rot + k * 0.25 * dr, sp + k * 2.4 * dr, P); });
  const n = Math.round((3 + pw * 3) * (F.sc.opt.q > 0 ? 1 : 0.5)), h0 = R(0, TAU); for (let i = 0; i < n; i++) { const h = h0 + i / n * TAU, v = R(3.5, 6 + pw * 1.4); F.p(x, y, Math.cos(h) * v, Math.sin(h) * v, i % 3 === 2 ? { k: 5, c: i & 1 ? P.d : P.m, s: R(3, 4.5 + pw), life: R(20, 30), g: 0.3, dr: 0.94 } : { k: 2, c: i & 1 ? P.l : 0xfbffe2, s: R(2.2, 3.4 + pw * 0.7), life: R(14, 24), g: 0.14, dr: 0.92 }); }
}
// ---- trúng đòn trong chiêu cuối: bản lớn ----
function hitU(F, x, y, ang, pw, P, Q, o = {}) {
  const s = (o.s || 34) * (0.8 + pw * 0.42), life = 13 + pw * 4, dr = Math.cos(ang) < 0 ? -1 : 1, m = pw < 0.4 ? 1 : pw < 1.6 ? 2 : 3, h0 = R(0, TAU), c = o.c ?? P.m;
  F.add(life, (G, t, k) => {
    const z = t < 2 ? 0.6 + t * 0.3 : 1.2 - k * 0.5, a = k > 0.55 ? (1 - k) / 0.45 : 1, X = x + Math.cos(ang) * s * k * 0.8, Y = y + Math.sin(ang) * s * k * 0.8, D = s * 1.2 * z;
    G.circle(X + 5, Y + 7, D + 5, COL(SH, 0.24 * a)); G.circle(X, Y, D + 6, COL(INK, a)); G.circle(X, Y, D, COL(c, a)); const f = cl(k * 1.7 - 0.12), qx = X + Math.cos(ang) * D * f * 1.15, qy = Y + Math.sin(ang) * D * f * 1.15; if (f < 1) G.circle(lerp(X, qx, 0.4), lerp(Y, qy, 0.4), D * 0.76 * (1 - f * 0.55), COL(WH, a)); G.circle(qx, qy, D * f * 0.7, COL(P.d, 0.9 * a));   // pha trăng khuyết dần
    if (t < 6) { const b = 1 - t / 6; G.blob(X, Y, s * 3.2, COL(c, 0.7 * b), 1.5, true); G.circle(X, Y, D * 0.6, COL(0xfff3b8, b)); }
    for (let q = 0; q < m; q++) { const rot = ang + 0.5 + q * TAU / (m * 2), e = ez.out3(cl(k * 1.4)), rx = s * (1.5 + 2.1 * e + pw * 0.35), ry = rx * 0.34, w = (7.5 + pw * 2) * (1 - k * k), co = Math.cos(rot), si = Math.sin(rot), h = h0 + q * 2.1 + k * 5 * dr; ell(G, X, Y, rx, ry, rot, w, q === 1 ? WH : P.l); const u = Math.cos(h) * rx, v = Math.sin(h) * ry; moon(G, X + u * co - v * si, Y + u * si + v * co, (6 + pw * 3.4) * (1 - k * 0.4), BODY[q], a); }
  });
  if (pw >= 0.6 && !o.calm) tangents(F, x, y, s * 1.35, s * (2.2 + pw * 0.5), 4 + Math.round(pw), P.l, 12 + pw * 3, 5 + pw * 1.6, dr);
  const n = Math.round((4 + pw * 5) * (F.sc.opt.q > 0 ? 1 : 0.5)); for (let i = 0; i < n; i++) { const a = ang + R(-1.1, 1.1) + (i % 4 === 3 ? Math.PI : 0), v = R(6, 14 + pw * 4); F.p(x, y, Math.cos(a) * v, Math.sin(a) * v, { k: 2, c: [P.m, P.l, WH, GOLD][i & 3], s: R(4, 7 + pw * 2), life: R(18, 32), g: 0.3, dr: 0.92 }); }
}
// ---- vụ sập của chiêu cuối: mặt trời nở ra, vành đai và chùm tiếp tuyến lớn ----
function nova(F, x, y, P) {
  F.add(30, (G, t, k) => { const a = k > 0.5 ? (1 - k) / 0.5 : 1, D = 215 * ez.out3(cl(k * 3.2)) * (1 - 0.25 * k), hole = ez.in(cl(k * 1.5 - 0.15)); G.blob(x, y, 480, COL(P.l, 0.34 * a), 1.4, true); G.circle(x, y, D + 13, COL(INK, a)); G.circle(x, y, D, COL(P.m, a)); G.circle(x, y, D * 0.84, COL(GOLD, a)); if (t < 7) G.circle(x, y, D * 0.66, COL(0xfff6c8, 1 - t / 7)); if (hole > 0) { G.circle(x, y, D * 0.95 * hole, COL(INK, a)); G.circle(x, y, D * 0.95 * hole, COL(WH, a), 7); }
    for (let q = 0; q < 3; q++) { const e = ez.out3(cl(k * 1.5 - q * 0.05)), rx = 130 + 420 * e, ry = rx * 0.27, rot = -0.42 + q * TAU / 6, w = 28 * (1 - k * k); ell(G, x, y, rx, ry, rot, w, BODY[q], 8); ell(G, x, y, rx, ry, rot, w * 0.2, WH); } });
  tangents(F, x, y, 200, 560, 9, P.l, 26, 18); swirl(F, x, y, 26, P.l, 270, 24, 0.9);
}
export const ORBIT = { slash, thrust, hit, tangents, swirl, nova, moon };
