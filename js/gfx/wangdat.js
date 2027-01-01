// Toàn bộ phần hình của Wang Đạt: mũi tên ⇒ ez, tờ đề tự chế, đảo nút, chữ sợ hình, và đoạn cắt cảnh quyển sách thơ.
import { COL } from './gl.js';
import { TAU, ez, cl, lerp, R, shade, polyPts } from './fx.js';
import { comet } from './moves.js';
import { S, M, K, EV } from '../core/const.js';
import { CH } from '../core/data.js';
import { soBai } from '../core/sim.js';

const WH = 0xffffff, INK = 0x1d1f29, SH = 0x12141c, RED = 0xe0362e, GOLD = 0xffd23a, PAPER = 0xfffbec, X = (v) => v / 20, Y = (v) => -v / 20, C = CH[8], U = C.u;
// chữ trên đầu người đứng sát tường: dời vào cho khỏi lọt ra ngoài màn hình. h: nửa bề ngang chữ
const kep = (G, x, h) => { const a = (12 - G.ox) / G.cs + h, b = (G.vw - 12 - G.ox) / G.cs - h; return a > b ? (a + b) / 2 : Math.min(b, Math.max(a, x)); };
const flip = (d, a) => (d > 0 ? a : Math.PI - a);

// mũi tên suy ra hai vạch, chỉ theo hướng d. z: cỡ
function suy(G, x, y, d, z, hex, a = 1, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot), q = (u, v) => [x + (u * c - v * s) * z * d, y + (u * s + v * c) * z], ln = (p, r, w, h) => { const A = q(...p), B = q(...r); G.line(A[0], A[1], B[0], B[1], w * z, COL(h, a)); };
  for (const [w, h] of [[17, INK], [9, hex]]) { ln([-46, -11], [20, -11], w, h); ln([-46, 11], [20, 11], w, h); ln([6, -32], [42, 0], w * 1.1, h); ln([42, 0], [6, 32], w * 1.1, h); }
}
// biển "⇒ ez" vàng chóe, luôn đọc từ trái sang phải
function bienEz(sc, G, x, y, z, rot, sai, a = 1) {
  const c = Math.cos(rot), s = Math.sin(rot); G.rect(x + 4, y + 7, 138 * z, 62 * z, COL(SH, 0.35 * a), 12 * z, 0, rot); G.rect(x, y, 138 * z, 62 * z, COL(WH, a), 13 * z, 0, rot); G.rect(x, y, 130 * z, 54 * z, COL(INK, a), 10 * z, 0, rot); G.rect(x, y, 120 * z, 44 * z, COL(sai ? RED : 0xffe93b, a), 6 * z, 0, rot);
  if (sai) { sc.txt('sai đề', sc.st('b', 70, '#ffffff', '#7a1410', 5), x, y, 30 * z, { rot, a }); return; } suy(G, x - 30 * z * c, y - 30 * z * s, 1, 0.56 * z, RED, a, rot); sc.txt('ez', sc.st('b', 90, '#1d1f29', '#ffffff', 0), x + 28 * z * c, y + 28 * z * s - 3 * z, 46 * z, { rot, a });
}
// tờ đề: giấy có chữ ĐỀ, vài dòng, và dấu đỏ nếu là đề sai
function toDe(sc, G, x, y, rot, z, sai, a = 1, sy = 1) {
  const c = Math.cos(rot), s = Math.sin(rot), q = (u, v) => [x + (u * c - v * s * sy) * z, y + (u * s + v * c) * z * sy], pl = (p, h, al = 1) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(...q(p[i], p[i + 1])); G.poly(o, COL(h, al * a)); }, ln = (u0, v0, u1, v1, w, h) => { const A = q(u0, v0), B = q(u1, v1); G.line(A[0], A[1], B[0], B[1], w * z, COL(h, a)); };
  pl([-31, -40, 35, -40, 35, 46, -31, 46], SH, 0.25); pl([-35, -45, 35, -45, 35, 45, -35, 45], INK); pl([-32, -42, 32, -42, 32, 42, -32, 42], PAPER); const T = q(0, -28); sc.txt('ĐỀ', sc.st('b', 50, '#c4281f', '#ffffff', 0), T[0], T[1], 20 * z * (0.5 + 0.5 * sy), { rot, a });
  for (let i = 0; i < 4; i++) ln(-24, -10 + i * 11, i === 3 ? 4 : 24, -10 + i * 11, 2.6, 0x8d93a6); if (sai) { ln(-20, 4, 22, 30, 6, RED); ln(-20, 30, 22, 4, 6, RED); }
}
// hình đã thuộc: vẽ lại đúng hình của đối thủ bằng màu của thầy
function hinhVe(G, v, x, y, r, t, P, a = 1) {
  const pa = (q, w, h, cl0 = true) => { G.path(q, w + 7, COL(INK, a), 1, 0, 0, cl0); G.path(q, w, COL(h, a), 1, 10, COL(h, 0.5 * a), cl0); }, ro = (p, k) => { const c = Math.cos(k), s = Math.sin(k), o = []; for (let i = 0; i < p.length; i += 2) o.push(x + (p[i] * c - p[i + 1] * s) * r, y + (p[i] * s + p[i + 1] * c) * r); return o; }, k = t * 0.12;
  if (v === 1) pa(ro([-1, 0.75, 0.9, 0.75, 0.9, -0.7], k), 8, P.m); else if (v === 2) { pa(ro([-0.8, -0.8, 0.8, -0.8, 0.8, 0.8, -0.8, 0.8], k), 8, P.m); pa(ro([-0.8, 0.8, 0.8, -0.8], k), 7, P.l, false); } else if (v === 3) { pa(ro([-0.95, 0.1, -0.05, 0.1, -0.05, 1, -0.95, 1], 0), 7, P.m); pa(ro([-0.05, -0.6, 0.65, -0.6, 0.65, 0.1, -0.05, 0.1], 0), 7, P.l); pa(ro([-0.95, 0.1, -0.05, -0.6, -0.75, -1.4, -1.65, -0.8], 0), 7, P.l); }
  else if (v === 4) { pa([x - r * 1.5, y + r * 0.6, x + r * 1.5, y - r * 0.6], 8, P.m, false); for (const u of [-1, -0.3, 1]) { G.circle(x + r * 1.3 * u, y - r * 0.52 * u, 13, COL(INK, a)); G.circle(x + r * 1.3 * u, y - r * 0.52 * u, 9, COL(P.l, a)); } } else if (v === 5) { const q = polyPts(x, y, r, 6, k), f = (i) => [q[2 * i], q[2 * i + 1]]; pa(q, 8, P.m); for (const i of [0, 2, 4]) pa([x, y, ...f(i)], 6, P.l, false); } else { const q = polyPts(x, y, r, 17, k); pa(q, 8, P.m); pa(polyPts(x, y, r * 0.6, 17, -k), 4, P.l); }
}
// mấy đề thầy tự chế hỏng: số chính phương không dư 3 khi chia 4; 1 + 2 = 3 nên không thành tam giác; 57 = 3 · 19; số nguyên tố chẵn chỉ có 2
const DETU = [['Tìm n để 4n + 3', 'là số chính phương'], ['Tam giác có ba cạnh', '1, 2, 3. Tính diện tích'], ['Chứng minh rằng', '57 là số nguyên tố'], ['Tìm số nguyên tố', 'chẵn lớn hơn 2']];
// và mấy đề đúng: n = 2 cho 9; tam giác vuông 3-4-5; 59 là số nguyên tố; số nguyên tố chẵn là 2
const DEDU = [['Tìm n để 4n + 1', 'là số chính phương'], ['Tam giác có ba cạnh', '3, 4, 5. Tính diện tích'], ['Chứng minh rằng', '59 là số nguyên tố'], ['Tìm số nguyên tố', 'chẵn duy nhất']], XANH = 0x23935a;
// tờ đề to, đọc được chữ. dau: 0 tới 1, con dấu SAI ĐỀ! hoặc ĐÚNG ĐỀ! đóng xuống
function deTo(sc, G, x, y, z, rot, D, a, dau, run, sai = 1) {
  x += run; G.rect(x + 6, y + 9, 262 * z, 126 * z, COL(SH, 0.3 * a), 7 * z, 0, rot); G.rect(x, y, 262 * z, 126 * z, COL(INK, a), 7 * z, 0, rot); G.rect(x, y, 252 * z, 116 * z, COL(PAPER, a), 4 * z, 0, rot);
  const T = (str, v, n, c) => sc.txt(str, sc.st('u', 46, c, '#ffffff', 0), x - Math.sin(rot) * v * z, y + Math.cos(rot) * v * z, n * z, { rot, a }); T('ĐỀ TỰ CHẾ', -40, 17, '#c4281f'); T(D[0], -10, 19.5, '#1d1f29'); T(D[1], 20, 19.5, '#1d1f29');
  if (dau > 0) { const k = ez.out3(cl(dau)), q = z * (2.2 - 1.2 * k), e = rot - 0.16, m = sai ? RED : XANH, lg = (sai ? 214 : 236); G.rect(x, y + 4, lg * q, 66 * q, COL(m, a * k), 9 * q, 0, e); G.rect(x, y + 4, (lg - 12) * q, 54 * q, COL(WH, a * k), 6 * q, 0, e); G.rect(x, y + 4, (lg - 20) * q, 46 * q, COL(m, a * k), 4 * q, 0, e); sc.txt(sai ? 'SAI ĐỀ!' : 'ĐÚNG ĐỀ!', sc.st('b', 90, '#ffffff', sai ? '#7a1410' : '#0d4a2b', 4), x, y + 3, (sai ? 36 : 33) * q, { rot: e, a: a * k }); }
}
// cột sáng bắn ngược lên trời ở chỗ vừa nện
const cot = (F, x, w, hex, life) => F.add(life, (G, t, k) => { const q = 1 - k, W = w * (0.3 + 0.9 * ez.out3(cl(t / 5))) * q; G.grad(x - W, -900, W * 2, 900, COL(hex, 0), COL(hex, 0.7 * q)); G.grad(x - W * 0.45, -900, W * 0.9, 900, COL(WH, 0), COL(WH, 0.9 * q)); }, 0);
// khối chữ nổi có bề dày, vẽ chồng từ sau ra trước
function khoi(sc, G, str, x, y, z, c, side, a = 1, rot = 0, sx = 1) { const s0 = sc.st('b', 110, side, side, 12), n = 6; for (let i = n; i > 0; i--) sc.txt(str, s0, x + i * z * 0.018, y + i * z * 0.034, z, { rot, a, sx }); sc.txt(str, sc.st('b', 110, c, '#14161f', 9), x, y, z, { rot, a, sx }); }
// đuôi lửa của vật đang lao xuống; k: độ dài
function duoi(G, x, y, w, k, t, h0, h1, a) { if (k <= 0) return; for (let i = 0; i < 9; i++) { const u = i / 4 - 1, L = (330 - 170 * Math.abs(u)) * k * (0.8 + 0.2 * Math.sin(t * 1.9 + i * 2.3)), b = x + u * w * 0.82; G.tri(b - w * 0.24, y, b * 0.86 + x * 0.14 + Math.sin(t + i) * 7, y - L, b + w * 0.24, y, COL(i & 1 ? h0 : h1, 0.5 * a)); } G.blobE(x, y - 60 * k, w * 1.3, 210 * k, COL(h0, 0.55 * a), 1.6); }
// con dấu gỗ khổng lồ của thầy: cán tiện, đế đỏ khắc chữ
function conDau(sc, G, x, y, z, hex, a, rot) {
  const c = Math.cos(rot), s = Math.sin(rot), R1 = (u, v, w, h, q, r = 0) => G.rect(x + (u * c - v * s) * z, y + (u * s + v * c) * z, w * z, h * z, COL(q, a), r * z, 0, rot);
  R1(0, -196, 104, 84, INK, 40); R1(0, -196, 92, 72, 0xb5713a, 35); R1(-18, -206, 22, 30, 0xe0a468, 11); R1(0, -128, 62, 92, INK, 8); R1(0, -128, 50, 92, 0x9a5b2c, 5); R1(-13, -128, 9, 88, 0xd0935a, 4); R1(0, -84, 150, 34, INK, 10); R1(0, -84, 138, 22, GOLD, 6);
  R1(0, -32, 372, 84, INK, 12); R1(0, -32, 358, 70, hex, 8); R1(0, -32, 342, 54, WH, 5); R1(0, -32, 334, 46, hex, 4); R1(0, 12, 384, 18, INK, 5); sc.txt('ĐỀ ANH CHẾ', sc.st('b', 90, '#ffffff', '#14161f', 7), x + 32 * s * z, y - 32 * c * z, 41 * z, { rot, a });
}
const VAN = [[['ỐI', -122, 52, -0.16], ['DỒI', 0, 70, 0.04], ['ÔI', 122, 52, 0.16]], [['ĐỀ', 0, 138, -0.03]], [['SAI', 0, 158, -0.05]]], MAU = [['#ffffff', '#0b5a63'], ['#fff27a', '#8a5a0c'], ['#ff5a4c', '#6d0f0c']], LUA = [[0x35c9c4, WH], [GOLD, 0xff9a3c], [RED, 0xff9a3c]];
function tho(sc, G, o, P) {
  const t = o.t, x = X(o.x), w = U.half / 20 + 60, top = -400; let n = 0; while (n < 3 && t > U.at[n]) n++; if (t > U.end + 40) return; const T0 = n ? U.at[n - 1] : 0, near = n < 3 ? U.at[n] : U.end, lock = t >= near - U.lock, cuoi = [RED, P.m, 0xd69a14][o.a], ww = n < 3 ? w : U.halfE / 20 + 60;
  if (t < U.end) { // cột ngắm từ trời xuống, ô đỏ dưới sàn, và vòng đề xoay trên cao là nơi chữ chui ra
    const pr = cl((t - T0) / (near - T0)), hx = lock ? RED : P.m, r = (n < 3 ? 118 : 176) * ez.out3(cl(t / 12)); sc.floorQuad(x - ww, x + ww, hx, 0.25 + 0.3 * pr); for (const s of [-1, 1]) { const A = sc.fp(x + s * ww, 0), B = sc.fp(x + s * ww, 1); G.line(A[0], A[1], B[0], B[1], 7, COL(INK, 0.9)); G.line(A[0], A[1], B[0], B[1], 3.6, COL(lock ? GOLD : P.l)); G.line(x + s * r, top, x + s * ww, 0, 2.4, COL(hx, 0.3 + 0.4 * pr), 9, COL(hx, 0.3 * pr)); }
    G.quadGrad(x - r, top, x + r, top, x - ww, 0, COL(hx, 0.3), COL(hx, 0.02)); G.oval(x, top, r, r * 0.26, 0, COL(INK, 0.85)); G.oval(x, top, r, r * 0.26, 0, COL(hx), 7); G.oval(x, top, r * 0.82, r * 0.21, 0, COL(WH, 0.8), 2.4); G.blobE(x, top, r * 1.3, r * 0.6, COL(hx, 0.5), 1.6); for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * 0.09; toDe(sc, G, x + Math.cos(an) * r * 1.12, top + Math.sin(an) * r * 0.32, an + t * 0.05, 0.42 + 0.14 * Math.sin(an), i % 3 === 0); }
  }
  for (let k = 0; k < 3; k++) { const d = t - U.at[k]; if (d > 28 || d < -22) continue; const N = VAN[k].length, [c, side] = MAU[k], a = cl((28 - d) / 9); if (d < 0) duoi(G, x, lerp(top, -60, cl((d + 7) / 7) ** 2), w * 0.72, cl((d + 7) / 5), t, LUA[k][0], LUA[k][1], 1);
    if (k === 2 && d >= 0) { const q = ez.out3(cl(d / 6)), L = 150; for (const s of [-1, 1]) for (const [wd, h] of [[30, INK], [19, RED], [6, 0xffb0a0]]) G.line(x - s * L, -86 - L * 0.62, x - s * L + 2 * s * L * q, -86 - L * 0.62 + 1.24 * L * q, wd, COL(h, a)); }
    VAN[k].forEach(([str, dx, z, lean], i) => { const e = d - (N > 1 ? [0, -2, 2][i] : 0), m = ez.out3(cl((d + 22) / 11)), g = cl((e + 7) / 7), run = lock && k === n ? Math.sin(t * 2.4 + i * 2) * 3.5 : 0; let y, r, xx = x + dx * m + run, sz = z * (0.3 + 0.7 * m); if (e < 0) { y = lerp(top + 40 * m, -z * 0.42, g * g); r = lean * 2 * (1 - g); } else { // nảy lên rồi đổ nghiêng; ba chữ nhỏ văng ra ba phía
        const b = Math.abs(Math.sin(Math.min(Math.PI, e / 13 * Math.PI))) * (N > 1 ? 54 : 26); y = -z * 0.42 - b; r = lean * (1 + Math.min(1, e / 13) * (N > 1 ? 3 : 1)); xx += (N > 1 ? dx * 0.006 : 0) * e; sz *= 1 + 0.16 * Math.exp(-e / 3); }
      khoi(sc, G, str, xx, y, sz, c, side, a * cl(m * 2), r, e >= 0 && e < 5 ? 1.12 : 1); if (k === 1 && m > 0.9) khoi(sc, G, 'AI CHẾ?', xx + 6, y + 82 - (d < 0 ? 0 : 128), 40, '#ffffff', side, a, -r - 0.03); }); }
  if (t >= U.at[2] + 8 && t < U.but) { const k = cl((t - U.at[2] - 8) / 6); khoi(sc, G, 'NHƯNG…', x, top + 74, 58 * (1.5 - 0.5 * ez.out3(k)), '#ffffff', '#0b4047', k, Math.sin(t * 0.9) * 0.05); }
  if (t >= U.but && t < U.end + 34) { // con dấu: giơ cao, gồng, giáng xuống; nhấc lên để lại nét mực sáng
    const d = t - U.end, k = ez.out3(cl((t - U.but) / 10)), u = cl((d + 6) / 6), a = cl((34 - d) / 10), gong = d < -6 ? cl((t - U.but - 10) / 20) : 0, y = d < 0 ? lerp(top + 130 - 46 * gong, -6, u * u) : -6 - 190 * ez.out3(cl((d - 9) / 16)), z = (1.55 - 0.45 * k) * (d >= 0 && d < 5 ? 1.05 : 1);
    if (d < -6) { for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + t * 0.03; G.tri(x, y - 80, x + Math.cos(an - 0.08) * 420 * gong, y - 80 + Math.sin(an - 0.08) * 420 * gong, x + Math.cos(an + 0.08) * 420 * gong, y - 80 + Math.sin(an + 0.08) * 420 * gong, COL(i & 1 ? cuoi : WH, 0.28)); } G.blobE(x, y - 80, 300 * k, 240 * k, COL(cuoi, 0.6 * k), 1.5); khoi(sc, G, 'KHÔNG AI SỬA LẠI', x, y + 64, 44 * (1.4 - 0.4 * k), '#ffffff', '#14161f', k, -0.02); }
    duoi(G, x, y - 40, 190, d < 0 ? cl((d + 6) / 4) * 1.5 : 0, t, cuoi, GOLD, 1); if (d >= 6) { const q = cl((d - 6) / 6) * a; G.blobE(x, -74, 330, 150, COL(cuoi, 0.6 * q), 1.5); G.rect(x, -74, 392, 112, COL(cuoi, q), 12, 9, -0.04, false); G.rect(x, -74, 364, 86, COL(cuoi, 0.85 * q), 7, 0, -0.04); sc.txt('ĐỀ ANH CHẾ', sc.st('b', 90, '#ffffff', '#14161f', 7), x, -74, 46, { rot: -0.04, a: q }); }
    conDau(sc, G, x + (d < -6 && lock ? Math.sin(t * 2.6) * 4 : 0), y, z, cuoi, k * (d < 9 ? 1 : cl((19 - d) / 7)), d < 0 ? -0.1 * (1 - u) : 0); }
}

export const WANGDAT = {
  front(sc, G, g, o, P, x, y) {
    const t = sc.t; switch (o.k) {
      case K.EZ: { const d = o.vx > 0 ? 1 : -1; comet(G, x - d * 40, y, d > 0 ? 0 : Math.PI, 230, 84, P, 0.9); bienEz(sc, G, x - d * 20, y, 1.35 + 0.06 * Math.sin(t * 0.7), d * 0.05 * Math.sin(t * 0.5), o.v); return true; }
      case K.DE: { const c = C.s2, D = (o.v ? DETU : DEDU)[o.aid % 4]; if (o.c > 0) return true; if (o.t <= o.d) { toDe(sc, G, x, y, t * 0.3, 1.25, o.v); return true; }
        // tờ đề dựng trên sàn, đọc được đề, chờ người dẫm vào
        const k = o.t - o.d, arm = k >= c.arm, rr = c.rad / 20 + 24, a = cl((c.life - k) / 20), up = ez.back ? ez.back(cl(k / 12)) : cl(k / 12), h = 74, yy = -6 - h * 0.5 * up; sc.floorQuad(x - rr, x + rr, arm ? (o.v ? RED : P.m) : 0x8d93a6, (0.34 + (arm ? 0.14 * Math.sin(t * 0.2) : 0)) * a); deTo(sc, G, x, yy, 0.62, Math.sin(t * 0.06) * 0.03, D, a * up, 0, 0); return true; }
      case K.THO: tho(sc, G, o, P); return true;
      default: return false;
    }
  },
  // nhãn dán trên người: ez, đảo nút, và dấu ? báo chiêu sau sai đề. Hai người cùng là thầy thì chỉ vẽ một lần
  self(sc, G, g, i, p, f, P) {
    const t = sc.t, top = (k) => sc.top(-sc.fig[k].y + sc.fig[k].rig.headAt[1] - 74, 176), w = C.wrong;
    if (p.sai === 1 && p.st === S.ATK && p.mv >= M.S1 && p.mv < M.U) { const y = top(i); sc.txt(p.sai === 2 ? 'thuộc rồi!' : 'sai đề!', sc.st('b', 60, '#ffffff', p.sai === 2 ? '#0b4047' : '#8a1814', 7), kep(G, f.x, 110), y - 34, 32, { rot: Math.sin(t * 0.8) * 0.06 }); }
    else if (p.de === w - 1 && p.st !== S.WIN && p.st !== S.KO) { const y = top(i) + Math.sin(t * 0.12) * 5, b = RED; G.circle(f.x + 2, y + 4, 21, COL(SH, 0.3)); G.circle(f.x, y, 21, COL(WH)); G.circle(f.x, y, 17.5, COL(b)); sc.txt('?', sc.st('b', 50, '#ffffff', '#22252b', 0), f.x, y + 1, 25); }
    if (i === 1 && g.p[0].ch === 8) return;
    for (let k = 0; k < 2; k++) {
      const q = g.p[k], F = sc.fig[k]; if (q.ezT > 0 && (q.ezT > 40 || (Math.floor(t / 4) & 1))) { bienEz(sc, G, F.x - 4 * q.face, -F.y + F.rig.chest[1] + 16, 0.72 + 0.04 * Math.sin(t * 0.25), -0.14, 0); }
      if (q.swp > 0 && (q.swp > 50 || (Math.floor(t / 4) & 1))) { const y = sc.top(-F.y + F.rig.headAt[1] - (q.ch === 8 && q.de === w - 1 ? 124 : 78), 176); G.rect(F.x + 2, y + 4, 104, 36, COL(SH, 0.3), 18); G.rect(F.x, y, 104, 36, COL(INK), 18); G.rect(F.x, y, 97, 29, COL(0x8a4fd0), 14); sc.txt('1 ⇄ 3', sc.st('b', 50, '#ffffff', '#3d2360', 4), F.x, y, 23); G.box(F.x - 40, y + 20, 80 * q.swp / C.s3.swp, 4, COL(GOLD), 2); }
    }
  },
  whoosh({ F, f, P, d, mv, at, sl, th, late, rc, delay }) {
    const ink = (x, y, n) => late(() => { for (let q = 0; q < n; q++) F.p(f.x + x * d, -f.y - y, R(2, 9) * d, R(-7, 2), { k: 2, c: q % 3 ? WH : P.l, s: R(3, 7), g: 0.3, life: 26 }); }, delay + 1, 1), N = { ...P, m: 0xf6f5ec, l: WH, d: 0x8d93a6 };
    if (mv === M.W) { th({ at: at(0, 140), x0: 34, len: rc - 24, w: 34, life: 10, P: N }); ink(rc - 10, 138, 3); } else if (mv === M.JW) { sl({ at: at(16, 92), r: rc - 34, a0: -0.9, sw: 2.1, w: 24, life: 10, P: N }); ink(rc - 30, 60, 3); }
    else if (mv === M.E) { sl({ at: at(12, 112), r: rc - 16, a0: -2.1, sw: 3.0, w: 46, life: 16, P: N }); ink(rc - 10, 90, 7); } else if (mv === M.D) { sl({ at: at(40, 112), r: 126, a0: 1.5, sw: -2.95, w: 44, ex: 0.8, ey: 1.4, life: 17, P: N }); ink(70, 225, 6); } else { sl({ at: at(8, 98), r: rc - 26, a0: -1.9, sw: 3.0, w: 44, life: 15, P: N }); ink(rc - 40, 50, 5); }
  },
  // lướt: mấy tờ đề bay tung phía sau
  dash(sc, F, e, p, f, P) { const x = X(e.b), d = e.c, L = [0, 1, 2].map((q) => [R(30, 150), R(-0.5, 0.5), q]); F.add(24, (G, t, k) => { for (const [h, r, q] of L) toDe(sc, G, x + d * (70 * q + 40) * ez.out(k), -h - 26 * k, r + t * 0.14 * (q - 1), 0.42, 0, 1 - k); }, 0); void p; void f; void P; },
  // chiêu 3: "tôi đã đỗ chuyên", hai chữ TÔI và CHUYÊN nhảy qua đầu nhau thành "chuyên đã đỗ tôi", rồi câu nói bay vào đối thủ
  cast(sc, F, g, e, p, f, P) {
    if (e.a !== M.S3 || p.sai === 2) return; const s = e.b ? C.s3.sE : C.s3.s, rg = (e.b ? C.s3.rgE : C.s3.rgW) / 20 + 30, d = f.face, x0 = f.x, y0 = -f.y - 128, life = 96;
    F.add(life, (G, t) => {
      const a = cl(t / 4) * cl((life - t) / 12), x = kep(G, f.x, 262), y = sc.top(-f.y - 286, 196), u = cl((t - 5) / (s + 3)), v = u * u * (3 - 2 * u), z = 1 + 0.12 * Math.sin(cl((t - s - 6) / 10) * Math.PI);
      G.rect(x + 5, y + 8, 500 * z, 74 * z, COL(SH, 0.3 * a), 24); G.poly([x - 16, y + 30, x + 16, y + 30, x + d * 14, y + 62], COL(INK, a)); G.rect(x, y, 500 * z, 74 * z, COL(INK, a), 25); G.rect(x, y, 490 * z, 64 * z, COL(WH, a), 21); G.poly([x - 10, y + 28, x + 10, y + 28, x + d * 12, y + 52], COL(WH, a));
      const h = Math.sin(v * Math.PI) * 54, W = (str, px, py, c) => sc.txt(str, sc.st('b', 70, c, '#ffffff', 6), x + px * z, y + py, 38 * z, { a }); W('đã đỗ', lerp(-50, 62, v), 0, '#1d1f29'); W('TÔI', lerp(-180, 188, v), -h, '#c4281f'); W('CHUYÊN', lerp(130, -118, v), h * 0.7, '#6a2fc0');
    }, 2);
    F.add(s + 24, (G, t) => { const k = (t - s) / 16; if (k <= 0 || k > 1.4) return; for (let q = 0; q < 4; q++) { const u = k - q * 0.12; if (u <= 0 || u > 1) continue; const px = x0 + d * (50 + (rg - 50) * ez.out3(u)), r = 34 + 74 * u, A = []; for (let m = -5; m <= 5; m++) { const b = m * 0.17; A.push(px + d * (Math.cos(b) - 1) * r, y0 + Math.sin(b) * r); } G.path(A, 17 * (1 - u) + 7, COL(INK, 1 - u)); G.path(A, 10 * (1 - u) + 3, COL(q & 1 ? 0xd9b8ff : 0x8a4fd0, 1 - u)); } }, 1);
  },
  event(sc, F, g, e, p, f, P, Q) {
    const d = f.face, dust = sc.stage.dust || 0xe8dfc8; void Q;
    if (e.t === EV.SPAWN) {
      if (e.a === K.EZ) { const x = X(e.c), y = Y(e.d), s = e.b ? -d : d; F.ring(x, y, 10, 120, e.b ? RED : P.m, 14, 13); F.hit(x, y, flip(s, 0), 0.6, P, P, { s: 28 }); sc.punch(0.014, x, y, -s * 6, 0); return true; }
      if (e.a === K.DE) { sc.punch(0.008, f.x, -120, -d * 4, 0); return true; }
      if (e.a === K.THO) { sc.shake(6); sc.flash(P.l, 0.3, 0.05); F.ultT = sc.t + U.end + 20; F.ring(X(e.c), 4, 60, 260, P.m, 20, 14, { flat: 0.18, layer: 0 }); return true; }
      return false;
    }
    if (e.t !== EV.WDT) return false;
    const big = (s, c, o, z, k = {}) => F.num(f.x, -f.y - 262, s, sc.st('b', 60, c, o, 7), z, { rot: 0, vx: 0, life: 56, m: 196, tag: 'w' + e.p, ...k }); switch (e.a) {
      case 1: big(e.b ? 'dính ngược ez!' : '⇒ ez', e.b ? '#ffd9d2' : '#fff27a', e.b ? '#8a1814' : '#0b4047', e.b ? 34 : 78, { tag: 'z' + e.p }); F.ring(f.x, -f.y - 100, 90, 26, 0xfff27a, 14, 10); break;
      case 2: { const x = X(e.b), y = Y(e.c); F.star(x, y, 74, 0xfff27a, { n: 9, life: 16 }); F.burst(x, y, 12, [0xfff27a, RED, WH], { v0: 4, v1: 12 }); big('quá ez!', '#fff27a', '#7a1410', 34, { tag: 'z' + e.p }); sc.shake(5); break; }
      case 3: F.smoke(X(e.c), 3, dust, 0.6); F.ring(X(e.c), 4, 14, 70, e.b ? RED : P.m, 13, 8, { flat: 0.2, layer: 0 }); break;
      case 4: { const D = (e.b ? DETU : DEDU)[(e.d || 0) % 4], x = X(e.c), life = 124, den = 46; F.ring(x, -60, 20, 130, e.b ? RED : P.m, 16, 12); F.burst(x, -60, 9, [PAPER, WH, P.l], { k: 1, up: 4, v1: 8 });
        // đề bay lên trước mặt người dẫm phải; họ ngồi nghĩ, rồi con dấu đóng xuống: đề đúng hay sai
        F.add(life, (G, t) => { const a = cl((life - t) / 14), k = ez.out3(cl(t / 9)), y = sc.top(-f.y - 300, 200), dau = cl((t - den) / 6), run = t > den + 5 ? Math.sin(t * 2.7) * 7 * Math.exp(-(t - den - 5) / 7) : 0; deTo(sc, G, kep(G, f.x, 170), lerp(-60, y, k), 0.5 + 0.72 * k, -0.03, D, a, dau, run, e.b); if (t < den) for (let q = 0; q < 3; q++) sc.txt('?', sc.st('b', 70, '#fff27a', '#0b4047', 9), f.x + (q - 1) * 46, -f.y - 196 - Math.abs(Math.sin(t * 0.16 + q)) * 16, 34, { a: cl((t - 6 - q * 6) / 6), rot: (q - 1) * 0.2 }); }, 2);
        F.add(den + 8, (G, t) => { if (Math.floor(t) === den + 5 && !f.dauT) { f.dauT = 1; sc.shake(8); } else if (t < den) f.dauT = 0; }, 2); break; }
      case 5: { F.ring(f.x, -f.y - 110, 30, 190, 0x8a4fd0, 20, 15); big(e.b ? 'ĐẢO CẢ CHỖ!' : 'ĐẢO NÚT!', '#ffffff', '#3d2360', 34, { life: 62 }); if (e.b) { sc.flash(0xe4d2ff, 0.3, 0.06); sc.punch(0.03, sc.cam.x, -120, 0, 0); for (const q of sc.fig) { F.ring(q.x, 4, 20, 130, 0x8a4fd0, 18, 12, { flat: 0.2, layer: 0 }); F.smoke(q.x, 4, dust, 0.8); } } break; }
      // sợ hình: "Thôi chết," nói nhanh, khựng nửa nhịp, rồi "HÌNH!" hét to
      case 6: { const A = R(-0.05, 0.05); F.add(84, (G, t) => { const a = cl((84 - t) / 12), x = kep(G, f.x, 170), y = sc.top(-f.y - 268, 196), j = t > 26 ? Math.sin(t * 2.6) * 5 * Math.exp(-(t - 26) / 14) : 0; sc.txt('Thôi chết,', sc.st('b', 60, '#ffffff', '#0b4047', 7), x - 20, y - 46, 30 * (1 + 0.5 * (1 - ez.out3(cl(t / 6)))), { a: a * cl(t / 3) }); if (t > 26) { const k = ez.out3(cl((t - 26) / 7)); sc.txt('HÌNH!', sc.st('b', 100, '#ffe27a', '#a3150f', 12), x + 10 + j, y + 8, 66 * (1.9 - 0.9 * k), { a, rot: A + j * 0.01 }); sc.txt(`${e.b}/${C.fear.max}`, sc.st('b', 60, '#ffffff', '#0b4047', 7), x + 158, y + 10, 28, { a }); } for (let q = 0; q < 5; q++) { const u = (t * 0.04 + q / 5) % 1, s = q & 1 ? 1 : -1, px = x + s * (22 + 46 * u), py = -f.y - 214 - 34 * u + 84 * u * u; G.oval(px, py, 6, 9, s * 0.5, COL(INK, a * (1 - u))); G.oval(px, py, 4, 7, s * 0.5, COL(0x8fdcff, a * (1 - u))); } }, 2); sc.shake(6); break; }
      case 7: { F.add(104, (G, t) => { const a = cl((104 - t) / 14), x = kep(G, f.x, t < 56 ? 170 : 330), y = sc.top(-f.y - 268, 196); if (t < 34) sc.txt('Thôi chết, hì…', sc.st('b', 60, '#ffffff', '#0b4047', 7), x, y, 32, { a: cl(t / 4), rot: Math.sin(t * 1.8) * 0.03 }); else { const k = ez.out3(cl((t - 34) / 8)); sc.txt(t < 56 ? 'khoan…' : soBai(e.c) > 1 ? 'THUỘC THÊM MỘT HÌNH!' : 'THUỘC RỒI! CÓ CHIÊU MỚI', sc.st('b', 90, t < 56 ? '#ffffff' : '#fff27a', '#0b4047', 10), x, y, t < 56 ? 38 : 37 * (1.5 - 0.5 * ez.out3(cl((t - 56) / 7))), { a: a * k }); if (t > 50) { hinhVe(G, e.b, x, y - 76, 34, t * 0.4, P, a * cl((t - 50) / 8)); } } }, 2); F.ring(f.x, -f.y - 110, 30, 240, GOLD, 24, 16); F.rays(f.x, -f.y - 120, 50, 240, 14, P.l, 20, 9); sc.flash(P.l, 0.3, 0.06); break; }
      case 8: { const x = X(e.c), L = LUA[e.b] || LUA[0]; cot(F, x, 90 + e.b * 34, L[0], 18); F.ring(x, -40, 20, 190 + e.b * 50, L[0], 18, 16); F.burst(x, -40, 8 + e.b * 4, [PAPER, WH, L[0]], { k: 1, v0: 5, v1: 14, a0: -Math.PI / 2, sp: 1.1 }); F.slam(x, 0.9 + e.b * 0.25, P, dust); F.rubble(x, 5, [dust, PAPER, P.d], 1); F.smoke(x, 5, dust, 1); sc.shake(9 + e.b * 2); sc.punch(0.024, x, -60, 0, 11); sc.stage.hit && sc.stage.hit(0.7, x); break; }
      case 9: sc.dimKick(0.5, shade(P.d, 0.4)); break;
      case 10: { const x = X(e.c), col = e.b === 2 ? 0xf2c23c : e.b === 1 ? P.m : RED; F.ultT = sc.t + 6; cot(F, x, 230, col, 30); F.burst(x, -60, 16, [PAPER, WH], { k: 1, v0: 8, v1: 20, a0: -Math.PI / 2, sp: 1 }); sc.shake(20); sc.invert(2); sc.flash(WH, 0.45, 0.08); sc.punch(0.07, x, -80, 0, 14); F.slam(x, 2.3, P, dust, { gl: col, life: 110 }); F.ring(x, -90, 30, 380, col, 26, 30); F.ring(x, -90, 20, 290, WH, 22, 20); F.star(x, -90, 130, col, { n: 14, life: 22 }); F.burst(x, -80, 24, [col, P.l, WH, PAPER], { v0: 6, v1: 19, a0: -Math.PI / 2, sp: 1.2 }); F.shock(x, -90, 420, 0.036, 28); sc.stage.hit && sc.stage.hit(2, x); F.num(x, -340, ['ĐÚNG! ✓', '⇒ ez', 'chắc đề sai…'][e.b], sc.st('b', 90, '#ffffff', e.b === 2 ? '#5d430a' : e.b ? '#0b4047' : '#a3150f', 10), 52, { rot: 0, vx: 0, life: 80, m: 190 }); break; }
      case 11: break;
      case 12: { const x = X(e.c); F.ring(x, -140, 20, 150, P.m, 16, 14); F.rays(x, -140, 40, 170, 11, P.l, 13, 8); sc.punch(0.02, x, -140, -d * 7, 0); break; }
      default: break;
    } return true;
  },
  tick(sc, g, o, P) { const F = sc.fx; if (!F || !F.p) return; if (o.k === K.EZ && (o.t & 1) === 0) F.p(X(o.x), Y(o.y) + R(-16, 16), R(-1.4, 1.4), R(-1.6, 1.2), { k: 2, c: o.t & 2 ? RED : P.l, s: R(3, 6), g: 0.14, life: 20 }); },
};

// ================= CẮT CẢNH CHIÊU CUỐI =================
// t chạy từ 0 tới U.cut trong lúc trận đứng hình, chia năm cảnh theo bốn câu thơ: bóng đen trước vầng sáng; gõ đề vào Word; cận mặt, kính lóe;
// bùng lên, câu cuối đập xuống từng chữ; rồi hình khựng lại, đóng dấu ⇒ ez.
const CAT = [0, 104, 203, 289, 392];
const TH = ['ối dồi ôi ối dồi ôi', 'đề là đề gì mà là đề ai chế'], GO = [[-60, -2], [108, 190]];
const DAP = [[292, 'NHƯNG', 0, 0, 62], [304, 'KHÔNG AI', 0, 1, 96], [328, 'SỬA LẠI', 0, 2, 96], [352, 'ĐỀ ANH CHẾ', 1, 3, 74]];
const rung = (t, t0, k) => (t < t0 || t > t0 + 22 ? 0 : Math.sin((t - t0) * 2.6) * k * Math.exp(-(t - t0) / 6));
// tia lóe bốn cánh kèm một vệt sáng ngang dài
function loe(G, x, y, r, a) { if (a <= 0) return; G.blobE(x, y, r * 5, r * 0.3, COL(WH, 0.85 * a), 2.4); G.blobE(x, y, r * 0.9, r * 0.9, COL(WH, 0.75 * a), 1.6); for (let n = 0; n < 4; n++) { const an = n * Math.PI / 2 + 0.5, k = n & 1 ? 0.7 : 1; G.tri(x + Math.cos(an) * r * k, y + Math.sin(an) * r * k, x - Math.sin(an) * r * 0.09, y + Math.cos(an) * r * 0.09, x + Math.sin(an) * r * 0.09, y - Math.cos(an) * r * 0.09, COL(WH, a)); } }
// hào quang: lưỡi lửa liếm quanh người từ gót lên, cháy lệch nhịp nhau. k: độ bốc
function haoQuang(G, x, y, W, H, t, hex, a, k) {
  G.blobE(x, y - H * 0.34, W * 1.35, H * 0.72 * k, COL(hex, 0.6 * a), 1.5);
  for (let i = 0; i < 17; i++) { const u = i / 8 - 1, n = Math.sin(i * 12.9) * 0.5 + 0.5, f = (t * (0.021 + n * 0.014) + n * 7) % 1, h = H * (0.35 + 0.75 * (1 - u * u)) * k * (0.7 + 0.3 * Math.sin(t * 0.33 + i * 1.1)), bx = x + u * W, w = W * 0.27, tx = bx * 0.72 + x * 0.28 + Math.sin(t * 0.19 + i) * W * 0.16; G.tri(bx - w, y, tx, y - h, bx + w, y, COL(hex, 0.34 * a)); G.circle(bx + Math.sin(f * 9 + i) * W * 0.12, y - f * H * 1.25, W * 0.03 * (1 - f) + 1, COL(hex, a * (1 - f))); }
}
export function catCanh(sc, G, s) {
  const t = s.t, w = G.vw, h = G.vh, P = sc.pal[s.i], end = U.cut, a = cl(t / 7) * cl((end + 8 - t) / 8); if (a <= 0 || t > end + 8) return; const L = s.i === 0 ? 1 : -1, Z = Math.min(w / 1280, h / 720), r = s.rig; let c = 0; while (c < 4 && t >= CAT[c + 1]) c++; const u = t - CAT[c], dai = (CAT[c + 1] ?? end) - CAT[c], v = cl(u / dai);
  const chu = (str, x, y, z, fill, o = {}) => sc.txt(str, sc.st(o.f || 'b', o.s || 110, fill, o.o || '#0b0d14', o.ow ?? 9), x, y, z, { a, ...o });
  const nguoi = (x, y, z, q, o = {}) => { if (!r) return null; r.scale = 1; r.typ = o.typ ? 1 : 0; r.ex = o.ex || 0; Object.assign(r.P, { hx: 0, hy: -9, ta: 0, hd: 0, rr: 0, f1: 20, f2: 0, g1: -20, g2: 0, a1: 0, a2: 0, ...q }); r.solve(); if (o.solid !== undefined) { if (o.vien) r.outline(G, x, y, L, z, o.vien, a, o.day || 5); r.solid(G, x, y, L, o.solid, a, z); } else r.draw(G, x, y, L, { z, a, out: o.vien ?? WH, outA: a, outW: o.day || 5, shadow: 0.35 }); return [x + L * (r.headAt[0] + 12) * z, y + (r.headAt[1] - 1) * z]; };
  const HUNG = { fx: 62 + Math.sin(t * 0.09) * 3, fy: -52 + Math.sin(t * 0.11) * 3, bx: 20, by: 62, pa: 0.5 };   // giơ phấn lên trời, tay kia ôm laptop
  const DUNG = { fx: 12, fy: 74, bx: 30, by: 48, pa: 2.6 };
  if (c === 0) { // cảnh 1: bóng người đứng trước vầng sáng, khói bốc, hai câu "ối dồi ôi" hiện theo giọng
    G.box(0, 0, w, h, COL(0x05070f, a)); const z = (2.05 + 0.3 * v) * Z, x = w / 2 - L * 250 * Z, y = h * 0.99, my = h * 0.43, R0 = (250 + 46 * v) * Z;
    G.blobE(x, my, R0 * 2.7, R0 * 2, COL(P.m, 0.62 * a), 1.5); for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + t * 0.0035, r1 = 1400 * Z, d = 0.045 + 0.02 * Math.sin(i * 5); G.tri(x, my, x + Math.cos(an - d) * r1, my + Math.sin(an - d) * r1, x + Math.cos(an + d) * r1, my + Math.sin(an + d) * r1, COL(P.l, 0.1 * a)); }
    G.circle(x, my, R0, COL(P.l, a)); G.circle(x, my, R0 * 0.93, COL(WH, 0.9 * a)); haoQuang(G, x, y, 190 * Z, 560 * Z, t, P.m, a, 0.75 + 0.35 * v);
    const e = nguoi(x, y, z, DUNG, { solid: 0x05070f, vien: P.m, day: 3 }); if (e) loe(G, e[0], e[1], 150 * Z, Math.sin(cl((u - 74) / 24) * Math.PI));
    G.blobE(w / 2, h, w * 0.7, h * 0.16, COL(0x05070f, 0.9 * a), 1.4); const tx = w / 2 + L * 250 * Z; [[12, 'ối dồi ôi', -58, -0.05], [58, 'ối dồi ôi', 62, 0.03]].forEach(([t0, str, dy, ro], i) => { const k = ez.out3(cl((t - t0) / 9)); if (k <= 0) return; chu(str, tx + L * (1 - k) * 90 * Z + rung(t, t0, 7) * Z, h * 0.46 + dy * Z, (i ? 98 : 78) * Z * (1.35 - 0.35 * k) * (1 + 0.0006 * (t - t0)), i ? '#ffffff' : '#c9d3e6', { a: a * k, rot: ro }); });
  } else if (c === 1) { // cảnh 2: màn hình Word, câu đề ai chế đang được gõ ra
    G.box(0, 0, w, h, COL(0x0b1020, a)); for (let k = 0; k < 14; k++) { const x = ((k * 197 + 60) % (w + 120)) - 60 - u * L * 0.5, y = (k * 131) % (h * 0.7), q = ((k * 37) % 9 - 4) * 0.05; G.rect(x, y, 92, 116, COL(0x1a2440, 0.9 * a), 3, 0, q); if (k % 3 === 0) { G.line(x - 24, y - 24, x + 24, y + 24, 5, COL(RED, 0.45 * a)); G.line(x - 24, y + 24, x + 24, y - 24, 5, COL(RED, 0.45 * a)); } }
    const ty = h * 0.88; G.box(0, ty, w, h - ty, COL(0x3c2a22, a)); G.box(0, ty, w, 7, COL(0x6b4a36, a)); const zo = 1.04 + 0.16 * v, k = Z * zo, x0 = w / 2 + L * 150 * Z - 380 * k, y0 = h * 0.49 - 235 * k, B = (x, y, ww, hh, q, rd = 0) => G.box(x0 + x * k, y0 + y * k, ww * k, hh * k, COL(q, a), rd), T = (str, x, y, z, q, o = {}) => sc.txt(str, sc.st('u', o.s || 44, q, '#ffffff', 0), x0 + x * k, y0 + y * k, z * k, { a, al: -1, ...o });
    G.blobE(x0 + 380 * k, y0 + 235 * k, 660 * k, 460 * k, COL(0x8fb6ff, 0.36 * a), 1.5); B(-26, -24, 812, 520, 0x17181e, 16); B(-64, 492, 888, 26, 0x2a2c34, 8); B(0, 0, 760, 470, 0xd9dde6); B(0, 0, 760, 44, 0x2a62b8); G.path([20, 11, 27, 33, 34, 15, 41, 33, 48, 11].map((q, i) => (i & 1 ? y0 : x0) + q * k), 4.4 * k, COL(WH, a)); T('đề ai chế (bản cuối, lần 7).docx', 66, 22, 19, '#ffffff');
    B(0, 44, 760, 40, 0xf3f4f8); for (let i = 0; i < 3; i++) T(['B', 'I', 'U'][i], 24 + i * 32, 64, 20, '#3b4254', { s: 40 }); for (let i = 0; i < 13; i++) B(140 + i * 44, 58, 26, 12, 0xb9c0cf, 2); B(70, 104, 620, 366, 0xffffff); T('ĐỀ TỰ CHẾ', 380, 146, 30, '#c4281f', { al: 0, s: 50 });
    TH.forEach((str, i) => { const [u0, u1] = GO[i]; if (t < u0) return; const n = Math.ceil(str.length * cl((t - u0) / (u1 - u0))), y = 226 + i * 88, ww = T(str.slice(0, n), 100, y, 42, '#1d1f29') / k; if (i && t > u1 + 2) { const lw = ww * 0.15, q = [], m = 12 * cl((t - u1 - 2) / 6); for (let j = 0; j <= m; j++) q.push(x0 + (100 + ww - lw + lw * j / 12) * k, y0 + (y + 27 + (j & 1 ? 5 : 0)) * k); if (q.length > 3) G.path(q, 4.4 * k, COL(RED, a)); } if (i) B(104 + ww, y - 24, 5, 46, 0x1d1f29); });
    const g = t < 192 ? 1 : 0; G.clip(0, 0, w, ty + 4); nguoi(w / 2 - L * (455 * Z), ty + 270 * Z, 2.7 * Z, { ta: 0.14, hd: 0.08 + Math.sin(t * 0.3) * 0.03, fx: 54 + Math.sin(t * 1.3) * 4 * g, fy: 40 + Math.sin(t * 1.9) * 8 * g, bx: 58 + Math.cos(t * 1.5) * 4 * g, by: 32 + Math.cos(t * 2.1) * 8 * g }, { typ: 1, ex: 1 }); G.clip();
  } else if (c === 2) { // cảnh 3: cận mặt, nền tối có ánh đỏ; chữ "sai" lớn nhất
    G.box(0, 0, w, h, COL(0x12060c, a)); const z = (5.4 + 0.7 * v) * Z, x = w / 2 - L * (330 - 24 * v) * Z, y = h * 0.47 + 205 * z; G.blobE(x, h * 0.45, w * 0.62, h * 0.95, COL(RED, 0.5 * a), 1.5); for (let i = 0; i < 26; i++) { const q = (i * 83 % 100) / 100, l = (260 + (i * 57 % 9) * 60) * Z, xx = ((i * 211 + t * (9 + i % 5 * 4)) % (w + l * 2)) - l; G.box(L > 0 ? w - xx - l : xx, q * h, l, (2 + i % 3) * Z, COL(WH, 0.1 * a)); }
    const e = nguoi(x, y, z, { ...DUNG, ta: 0.05, hd: 0.1 - 0.16 * ez.out3(cl((u - 42) / 16)) }, { ex: 1, vien: 0x05070f, day: 7 }); if (e) { const k = Math.sin(cl((u - 46) / 26) * Math.PI); loe(G, e[0], e[1], 260 * Z, k); }
    const tx = w / 2 + L * 270 * Z; [[206, 'mặc dù chế', 52, -98, '#ffffff'], [238, 'vài bài hơi', 62, -28, '#ffffff'], [268, 'SAI', 168, 88, '#ff4a3f']].forEach(([t0, str, z2, dy, f], i) => { const k = ez.out3(cl((t - t0) / (i > 1 ? 6 : 9))); if (k > 0) chu(str, tx + rung(t, t0, i > 1 ? 16 : 4) * Z, h * 0.47 + dy * Z, z2 * Z * (i > 1 ? 2.1 - 1.1 * k : 1.2 - 0.2 * k), f, { a: a * k, rot: i > 1 ? -0.06 : 0 }); });
  } else if (c === 3) { // cảnh 4: bùng lên, đề bay vòng quanh, từng cụm chữ đập xuống
    const D = DAP.reduce((q, [t0], i) => q + rung(t, t0 + 2, i > 2 ? 20 : 10), 0) * Z, x = w / 2 - L * 290 * Z + D, y = h * 1.17 - 12 * Z * v, my = h * 0.5; G.box(0, 0, w, h, COL(0x041a22, a)); G.blobE(x, my, w * 0.85, h * 1.15, COL(P.m, 0.95 * a), 1.5);
    for (let i = 0; i < 18; i++) { const an = i / 18 * TAU + t * 0.011 * L, r1 = 1500 * Z; G.tri(x, my, x + Math.cos(an - 0.085) * r1, my + Math.sin(an - 0.085) * r1, x + Math.cos(an + 0.085) * r1, my + Math.sin(an + 0.085) * r1, COL(i & 1 ? 0xff5fa2 : P.l, (i & 1 ? 0.34 : 0.16) * a)); } G.blobE(x, my, 380 * Z, 420 * Z, COL(WH, 0.8 * a), 1.7);
    const vong = (truoc) => { for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + t * 0.034, sn = Math.sin(an); if ((sn > 0) !== truoc) continue; const k = ez.out3(cl(u / 20)); toDe(sc, G, x + Math.cos(an) * 400 * Z * k, my + 60 * Z + (sn * 120 - Math.cos(an) * 46) * Z * k, an + i, (0.95 + 0.55 * sn) * Z * k, i % 4 === 0, a); } };
    vong(false); haoQuang(G, x, y, 250 * Z, 800 * Z, t, 0xff7fb2, a, 1.1); haoQuang(G, x, y, 180 * Z, 640 * Z, t + 40, WH, a, 1); const e = nguoi(x, y, (2.75 + 0.2 * v) * Z, { ...HUNG, ta: -0.06, hd: -0.1 }, { ex: 1, vien: WH, day: 6 }); vong(true); if (e) loe(G, e[0], e[1], 130 * Z, 0.5 + 0.5 * Math.sin(t * 0.25));
    const tx = w / 2 + L * 275 * Z; for (const [t0, str, lon, hg, z2] of DAP) { const k = ez.out3(cl((t - t0) / 7)); if (k <= 0) continue; const yy = h * 0.5 + [-176, -84, 20, 134][hg] * Z; if (lon) G.rect(tx + D, yy, 610 * Z * k, 104 * Z, COL(RED, a), 8 * Z, 0, -0.035); chu(str, tx + D, yy, z2 * Z * (2 - k), '#ffffff', { a: a * k, rot: lon ? -0.035 : 0, s: 120, ow: 12 }); }
    G.box(0, 0, w, h, COL(WH, cl(1 - u / 9)));
  } else { // cảnh 5: khựng hình, chỉ còn đen trắng; kính lóe rồi dấu ⇒ ez đóng xuống
    const k = cl((u - 8) / 6), D = rung(t, CAT[4] + 13, 18) * Z, x = w / 2 - L * 290 * Z + D, y = h * 1.17; G.box(0, 0, w, h, COL(0xf6f4ec, a)); for (let i = 0; i < 40; i++) { const an = i / 40 * TAU + (i % 3) * 0.05, r0 = (430 + (i * 71 % 7) * 40) * Z, r1 = 1600 * Z; G.tri(x + Math.cos(an) * r0, h / 2 + Math.sin(an) * r0, x + Math.cos(an - 0.03) * r1, h / 2 + Math.sin(an - 0.03) * r1, x + Math.cos(an + 0.03) * r1, h / 2 + Math.sin(an + 0.03) * r1, COL(0x05070f, a)); }
    const e = nguoi(x, y, 2.95 * Z, { ...HUNG, ta: -0.06, hd: -0.1 }, { solid: 0x05070f }); if (e) { G.circle(e[0], e[1], 7 * Z, COL(WH, a)); loe(G, e[0], e[1], (120 + 130 * k) * Z, 1 - 0.3 * k); } if (u > 8) { const q = ez.out3(k); bienEz(sc, G, w / 2 + L * 265 * Z + D, h * 0.48, (6.2 - 2.9 * q) * Z, -0.1, 0, a * k); }
    if (t > end - 15) G.box(0, 0, w, h, COL(WH, cl((t - end + 15) / 13) * a));
  }
  // dải đen hai đầu như phim, và một nhịp chớp sáng mỗi lần đổi cảnh
  if (c && c !== 3) G.box(0, 0, w, h, COL(c === 4 ? 0x05070f : WH, 0.8 * cl(1 - u / (c === 4 ? 3 : 6)) * a)); const bar = (c === 2 ? 92 : 46) * Z * ez.out3(cl(t / 10)) * cl((end + 4 - t) / 8); G.box(0, 0, w, bar, COL(0x000000, a)); G.box(0, h - bar, w, bar, COL(0x000000, a));
}
