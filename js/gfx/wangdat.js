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
// mấy đề thầy tự chế. Đề nào cũng hỏng: số chính phương không dư 3 khi chia 4; 1 + 2 = 3 nên không thành tam giác; 57 = 3 · 19; số nguyên tố chẵn chỉ có 2
const DETU = [['Tìm n để 4n + 3', 'là số chính phương'], ['Tam giác có ba cạnh', '1, 2, 3. Tính diện tích'], ['Chứng minh rằng', '57 là số nguyên tố'], ['Tìm số nguyên tố', 'chẵn lớn hơn 2']];
// tờ đề to, đọc được chữ. dau: 0 tới 1, con dấu SAI ĐỀ! đóng xuống
function deTo(sc, G, x, y, z, rot, D, a, dau, run) {
  x += run; G.rect(x + 6, y + 9, 262 * z, 126 * z, COL(SH, 0.3 * a), 7 * z, 0, rot); G.rect(x, y, 262 * z, 126 * z, COL(INK, a), 7 * z, 0, rot); G.rect(x, y, 252 * z, 116 * z, COL(PAPER, a), 4 * z, 0, rot);
  const T = (str, v, n, c) => sc.txt(str, sc.st('u', 46, c, '#ffffff', 0), x - Math.sin(rot) * v * z, y + Math.cos(rot) * v * z, n * z, { rot, a }); T('ĐỀ TỰ CHẾ', -40, 17, '#c4281f'); T(D[0], -10, 19.5, '#1d1f29'); T(D[1], 20, 19.5, '#1d1f29');
  if (dau > 0) { const k = ez.out3(cl(dau)), q = z * (2.2 - 1.2 * k), e = rot - 0.16; G.rect(x, y + 4, 214 * q, 66 * q, COL(RED, a * k), 9 * q, 0, e); G.rect(x, y + 4, 202 * q, 54 * q, COL(WH, a * k), 6 * q, 0, e); G.rect(x, y + 4, 194 * q, 46 * q, COL(RED, a * k), 4 * q, 0, e); sc.txt('SAI ĐỀ!', sc.st('b', 90, '#ffffff', '#7a1410', 4), x, y + 3, 36 * q, { rot: e, a: a * k }); }
}
// câu thơ viết trên một tấm bảng, rơi như gạch
function tam(sc, G, L, x, y, w, h, P, a = 1, rot = 0, o = {}) {
  G.rect(x + 6, y + 9, w + 10, h + 10, COL(SH, 0.3 * a), 8, 0, rot); G.rect(x, y, w + 12, h + 12, COL(INK, a), 9, 0, rot); G.rect(x, y, w, h, COL(o.bg ?? PAPER, a), 6, 0, rot); G.rect(x, y, w - 12, h - 12, COL(o.ln ?? P.m, 0.55 * a), 4, 2.4, rot); const n = L.length; L.forEach((s, i) => { const v = (i - (n - 1) / 2) * o.s * 1.18; sc.txt(s, sc.st('b', 56, o.c || '#0b4047', '#ffffff', 0), x - Math.sin(rot) * v, y + Math.cos(rot) * v, o.s, { rot, a }); });
}
const CAU = [['ối dồi ôi', 'ối dồi ôi'], ['đề là đề gì mà', 'là đề ai chế'], ['mặc dù chế', 'vài bài hơi sai']];
function tho(sc, G, o, P) {
  const t = o.t, x = X(o.x), w = (U.half / 20 + 60) * 2, top = -410; let n = 0; while (n < 3 && t > U.at[n]) n++; if (t > U.end + 40) return; const near = n < 3 ? U.at[n] : U.end, lock = t >= near - U.lock;
  // bóng báo chỗ rơi
  if (t < U.end) { const ww = n < 3 ? w / 2 : U.halfE / 20 + 60, pr = cl((t - (n ? U.at[n - 1] : 0)) / (near - (n ? U.at[n - 1] : 0))); sc.floorQuad(x - ww, x + ww, lock ? RED : P.m, 0.25 + 0.3 * pr); for (const s of [-1, 1]) { const A = sc.fp(x + s * ww, 0), B = sc.fp(x + s * ww, 1); G.line(A[0], A[1], B[0], B[1], 7, COL(INK, 0.9)); G.line(A[0], A[1], B[0], B[1], 3.6, COL(lock ? GOLD : P.l)); } }
  for (let k = 0; k < 3; k++) { const d = t - U.at[k]; if (d > 26 || d < -28) continue; const u = cl((d + 7) / 7), y = d < -7 ? lerp(-780, top, ez.out3(cl((d + 28) / 14))) : d < 0 ? lerp(top, -46, u * u) : -46 + Math.sin(d * 1.4) * 3 * Math.exp(-d / 5), a = cl((26 - d) / 9); tam(sc, G, CAU[k], x + (lock && k === n ? Math.sin(t * 2.4) * 3 : 0), y, w, 88, P, a, d < 0 ? 0 : [0.05, -0.04, 0.06][k], { s: 29 }); }
  if (t >= U.at[2] + 8 && t < U.but) { const k = cl((t - U.at[2] - 8) / 6); sc.txt('nhưng…', sc.st('b', 90, '#ffffff', '#0b4047', 10), x, top - 8, 62 * (1.5 - 0.5 * ez.out3(k)), { a: k, rot: Math.sin(t * 0.9) * 0.05 }); }
  if (t >= U.but && t < U.end + 30) { const d = t - U.end, k = cl((t - U.but) / 8), y = d < -7 ? top - 10 : d < 0 ? lerp(top - 10, -70, ((d + 7) / 7) ** 2) : -70, a = cl((30 - d) / 10), z = 1 + 0.5 * (1 - ez.out3(k)); if (o.a === 2) { G.rect(x + 6, y + 9, 210 * z, 128 * z, COL(SH, 0.3 * a), 8); G.rect(x, y, 214 * z, 132 * z, COL(INK, a), 9); G.rect(x, y, 200 * z, 118 * z, COL(0xf2c23c, a), 6); G.rect(x - 84 * z, y, 9, 118 * z, COL(0xa87d12, a), 2); sc.txt('quên rồi', sc.st('b', 70, '#5d430a', '#fff3c4', 5), x + 8, y, 36 * z, { a, rot: -0.06 }); } else if (o.a === 1) tam(sc, G, ['nhưng… ⇒ ez'], x, y, 330 * z, 104 * z, P, a, -0.04, { s: 36 * z, bg: P.m, ln: WH, c: '#ffffff' }); else { tam(sc, G, ['ĐÚNG!'], x, y, 240 * z, 116 * z, P, a, 0.05, { s: 58 * z, bg: RED, ln: WH, c: '#ffffff' }); } }
}

export const WANGDAT = {
  front(sc, G, g, o, P, x, y) {
    const t = sc.t; switch (o.k) {
      case K.EZ: { const d = o.vx > 0 ? 1 : -1; comet(G, x - d * 40, y, d > 0 ? 0 : Math.PI, 230, 84, P, 0.9); bienEz(sc, G, x - d * 20, y, 1.35 + 0.06 * Math.sin(t * 0.7), d * 0.05 * Math.sin(t * 0.5), o.v); return true; }
      case K.DE: { const c = C.s2, D = DETU[o.aid % DETU.length]; if (o.c > 0) return true; if (o.t <= o.d) { toDe(sc, G, x, y, t * 0.3, 1.25, o.v); return true; }
        // tờ đề dựng trên sàn, đọc được đề, chờ người dẫm vào
        const k = o.t - o.d, arm = k >= c.arm, rr = c.rad / 20 + 24, a = cl((c.life - k) / 20), up = ez.back ? ez.back(cl(k / 12)) : cl(k / 12), h = 74, yy = -6 - h * 0.5 * up; sc.floorQuad(x - rr, x + rr, arm ? RED : 0x8d93a6, (0.34 + (arm ? 0.14 * Math.sin(t * 0.2) : 0)) * a); deTo(sc, G, x, yy, 0.62, Math.sin(t * 0.06) * 0.03, D, a * up, 0, 0); return true; }
      case K.CHEP: { const d = o.vx > 0 ? 1 : -1; comet(G, x - d * 30, -140, d > 0 ? 0 : Math.PI, 220, 110, P, 0.7); hinhVe(G, o.v, x, -140, 64, t, P); return true; }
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
      case 4: { const D = DETU[(e.d || 0) % DETU.length], x = X(e.c), life = 124, den = 46; F.ring(x, -60, 20, 130, RED, 16, 12); F.burst(x, -60, 9, [PAPER, WH, P.l], { k: 1, up: 4, v1: 8 });
        // đề bay lên trước mặt người dẫm phải; họ ngồi nghĩ, rồi con dấu SAI ĐỀ! đóng xuống
        F.add(life, (G, t) => { const a = cl((life - t) / 14), k = ez.out3(cl(t / 9)), y = sc.top(-f.y - 300, 200), dau = cl((t - den) / 6), run = t > den + 5 ? Math.sin(t * 2.7) * 7 * Math.exp(-(t - den - 5) / 7) : 0; deTo(sc, G, kep(G, f.x, 170), lerp(-60, y, k), 0.5 + 0.72 * k, -0.03, D, a, dau, run); if (t < den) for (let q = 0; q < 3; q++) sc.txt('?', sc.st('b', 70, '#fff27a', '#0b4047', 9), f.x + (q - 1) * 46, -f.y - 196 - Math.abs(Math.sin(t * 0.16 + q)) * 16, 34, { a: cl((t - 6 - q * 6) / 6), rot: (q - 1) * 0.2 }); }, 2);
        F.add(den + 8, (G, t) => { if (Math.floor(t) === den + 5 && !f.dauT) { f.dauT = 1; sc.shake(8); } else if (t < den) f.dauT = 0; }, 2); break; }
      case 5: { F.ring(f.x, -f.y - 110, 30, 190, 0x8a4fd0, 20, 15); big(e.b ? 'ĐẢO CẢ CHỖ!' : 'ĐẢO NÚT!', '#ffffff', '#3d2360', 34, { life: 62 }); if (e.b) { sc.flash(0xe4d2ff, 0.3, 0.06); sc.punch(0.03, sc.cam.x, -120, 0, 0); for (const q of sc.fig) { F.ring(q.x, 4, 20, 130, 0x8a4fd0, 18, 12, { flat: 0.2, layer: 0 }); F.smoke(q.x, 4, dust, 0.8); } } break; }
      // sợ hình: "Thôi chết," nói nhanh, khựng nửa nhịp, rồi "HÌNH!" hét to
      case 6: { const A = R(-0.05, 0.05); F.add(84, (G, t) => { const a = cl((84 - t) / 12), x = kep(G, f.x, 170), y = sc.top(-f.y - 268, 196), j = t > 26 ? Math.sin(t * 2.6) * 5 * Math.exp(-(t - 26) / 14) : 0; sc.txt('Thôi chết,', sc.st('b', 60, '#ffffff', '#0b4047', 7), x - 20, y - 46, 30 * (1 + 0.5 * (1 - ez.out3(cl(t / 6)))), { a: a * cl(t / 3) }); if (t > 26) { const k = ez.out3(cl((t - 26) / 7)); sc.txt('HÌNH!', sc.st('b', 100, '#ffe27a', '#a3150f', 12), x + 10 + j, y + 8, 66 * (1.9 - 0.9 * k), { a, rot: A + j * 0.01 }); sc.txt(`${e.b}/${C.fear.max}`, sc.st('b', 60, '#ffffff', '#0b4047', 7), x + 158, y + 10, 28, { a }); } for (let q = 0; q < 5; q++) { const u = (t * 0.04 + q / 5) % 1, s = q & 1 ? 1 : -1, px = x + s * (22 + 46 * u), py = -f.y - 214 - 34 * u + 84 * u * u; G.oval(px, py, 6, 9, s * 0.5, COL(INK, a * (1 - u))); G.oval(px, py, 4, 7, s * 0.5, COL(0x8fdcff, a * (1 - u))); } }, 2); sc.shake(6); break; }
      case 7: { F.add(104, (G, t) => { const a = cl((104 - t) / 14), x = kep(G, f.x, t < 56 ? 170 : 330), y = sc.top(-f.y - 268, 196); if (t < 34) sc.txt('Thôi chết, hì…', sc.st('b', 60, '#ffffff', '#0b4047', 7), x, y, 32, { a: cl(t / 4), rot: Math.sin(t * 1.8) * 0.03 }); else { const k = ez.out3(cl((t - 34) / 8)); sc.txt(t < 56 ? 'khoan…' : `THUỘC ${soBai(e.c)} HÌNH! CÓ CHIÊU 4`, sc.st('b', 90, t < 56 ? '#ffffff' : '#fff27a', '#0b4047', 10), x, y, t < 56 ? 38 : 37 * (1.5 - 0.5 * ez.out3(cl((t - 56) / 7))), { a: a * k }); if (t > 50) { const L = [1, 2, 3, 4, 5, 6].filter((q) => e.c >> q & 1); L.forEach((q, j) => hinhVe(G, q, x + (j - (L.length - 1) / 2) * 88, y - 76, 34, t * 0.4, P, a * cl((t - 50 - j * 6) / 8))); } } }, 2); F.ring(f.x, -f.y - 110, 30, 240, GOLD, 24, 16); F.rays(f.x, -f.y - 120, 50, 240, 14, P.l, 20, 9); sc.flash(P.l, 0.3, 0.06); break; }
      case 8: { const x = X(e.c); F.slam(x, 0.9 + e.b * 0.25, P, dust); F.rubble(x, 5, [dust, PAPER, P.d], 1); F.smoke(x, 5, dust, 1); sc.shake(9 + e.b * 2); sc.punch(0.024, x, -60, 0, 11); sc.stage.hit && sc.stage.hit(0.7, x); break; }
      case 9: sc.dimKick(0.5, shade(P.d, 0.4)); break;
      case 10: { const x = X(e.c), col = e.b === 2 ? 0xf2c23c : e.b === 1 ? P.m : RED; F.ultT = sc.t + 6; sc.shake(20); sc.invert(2); sc.flash(WH, 0.45, 0.08); sc.punch(0.07, x, -80, 0, 14); F.slam(x, 2.3, P, dust, { gl: col, life: 110 }); F.ring(x, -90, 30, 380, col, 26, 30); F.ring(x, -90, 20, 290, WH, 22, 20); F.star(x, -90, 130, col, { n: 14, life: 22 }); F.burst(x, -80, 24, [col, P.l, WH, PAPER], { v0: 6, v1: 19, a0: -Math.PI / 2, sp: 1.2 }); F.shock(x, -90, 420, 0.036, 28); sc.stage.hit && sc.stage.hit(2, x); F.num(x, -340, ['ĐÚNG! ✓', '⇒ ez', 'chắc đề sai…'][e.b], sc.st('b', 90, '#ffffff', e.b === 2 ? '#5d430a' : e.b ? '#0b4047' : '#a3150f', 10), 52, { rot: 0, vx: 0, life: 80, m: 190 }); break; }
      case 11: break;
      case 13: F.add(80, (G, t) => { const a = cl((80 - t) / 12) * cl(t / 4), x = kep(G, f.x, 210), y = sc.top(-f.y - 268, 196); sc.txt('Thuộc thêm một hình!', sc.st('b', 90, '#fff27a', '#0b4047', 10), x, y, 34, { a }); hinhVe(G, e.b, x, y - 70, 32, t * 0.4, P, a); }, 2); F.ring(f.x, -f.y - 110, 30, 200, GOLD, 20, 12); break;
      case 12: { const x = X(e.c); F.ring(x, -140, 20, 150, P.m, 16, 14); F.rays(x, -140, 40, 170, 11, P.l, 13, 8); sc.punch(0.02, x, -140, -d * 7, 0); break; }
      default: break;
    } return true;
  },
  tick(sc, g, o, P) { const F = sc.fx; if (!F || !F.p) return; if ((o.k === K.EZ || o.k === K.CHEP) && (o.t & 1) === 0) F.p(X(o.x), (o.k === K.EZ ? Y(o.y) : -140) + R(-16, 16), R(-1.4, 1.4), R(-1.6, 1.2), { k: 2, c: o.t & 2 ? (o.k === K.CHEP ? P.m : RED) : P.l, s: R(3, 6), g: 0.14, life: 20 }); },
};

// ================= CẮT CẢNH CHIÊU CUỐI =================
// t chạy từ 0 tới U.cut trong lúc trận đứng hình: thầy ngồi gõ bài thơ vào Word. Gõ tới chữ "sai" thì gạch đỏ hiện ra, tới "nhưng…" thì Word đứng hình.
const LINE = [[12, 98], [108, 196], [206, 284]], BUT = 290;
const TH = [['ối dồi ôi ối dồi ôi'], ['đề là đề gì mà là đề ai chế'], ['mặc dù chế vài bài hơi sai']];
export function catCanh(sc, G, s) {
  const t = s.t, w = G.vw, h = G.vh, P = sc.pal[s.i], end = U.cut, a = cl(t / 7) * cl((end + 8 - t) / 8); if (a <= 0 || t > end + 8) return; const L = s.i === 0 ? 1 : -1, Z = Math.min(w / 1280, h / 720), lag = t > BUT, F = (n) => sc.st('u', n, '#1d1f29', '#ffffff', 0);
  // phòng tối, chỉ có ánh màn hình
  G.box(0, 0, w, h, COL(0x0b1020, a)); for (let k = 0; k < 14; k++) { const x = ((k * 197 + 60) % (w + 120)) - 60, y = (k * 131) % (h * 0.7), r = ((k * 37) % 9 - 4) * 0.05; G.rect(x, y, 92, 116, COL(0x1a2440, 0.9 * a), 3, 0, r); for (let q = 0; q < 4; q++) G.rect(x, y - 34 + q * 20, 62 - (q === 3 ? 26 : 0), 3, COL(0x34446e, 0.8 * a), 0, 0, r); if (k % 3 === 0) { G.line(x - 24, y - 24, x + 24, y + 24, 5, COL(RED, 0.45 * a)); G.line(x - 24, y + 24, x + 24, y - 24, 5, COL(RED, 0.45 * a)); } }
  const ty = h * 0.86; G.box(0, ty, w, h - ty, COL(0x3c2a22, a)); G.box(0, ty, w, 7, COL(0x6b4a36, a));
  // laptop đen: màn hình chiếm gần hết cảnh, phóng dần vào
  const zo = 1 + 0.05 * cl(t / end), W = 760 * Z * zo, H = 470 * Z * zo, cx = w / 2 + L * 150 * Z, cy = h * 0.47 + (1 - ez.out3(cl(t / 13))) * h * 0.7, x0 = cx - W / 2, y0 = cy - H / 2, B = (x, y, ww, hh, c, al = 1, r = 0) => G.box(x0 + x * Z * zo, y0 + y * Z * zo, ww * Z * zo, hh * Z * zo, COL(c, al * a), r), T = (str, x, y, z, c, o = {}) => sc.txt(str, sc.st(o.f || 'u', o.s || 44, c, '#ffffff', 0), x0 + x * Z * zo, y0 + y * Z * zo, z * Z * zo, { a, al: -1, ...o });
  G.blobE(cx, cy, W * 0.85, H * 0.95, COL(0x8fb6ff, 0.34 * a), 1.5); B(-26, -24, 812, 520, 0x17181e, 1, 16); B(-64, 492, 888, 26, 0x2a2c34, 1, 8); B(320, 492, 120, 9, 0x474b57, 1, 4);
  B(0, 0, 760, 470, 0xd9dde6); B(0, 0, 760, 44, 0x2a62b8); { const q = [20, 11, 27, 33, 34, 15, 41, 33, 48, 11].map((v, i) => (i & 1 ? y0 : x0) + v * Z * zo); G.path(q, 4.4 * Z * zo, COL(WH, a)); } T(lag ? 'đề ai chế (bản cuối, lần 7).docx  –  Không phản hồi' : 'đề ai chế (bản cuối, lần 7).docx', 66, 22, 19, '#ffffff');
  B(0, 44, 760, 40, 0xf3f4f8); for (let i = 0; i < 3; i++) T(['B', 'I', 'U'][i], 24 + i * 32, 64, 20, '#3b4254', { s: 40 }); for (let i = 0; i < 13; i++) B(140 + i * 44, 58, 26, 12, 0xb9c0cf, 1, 2);
  // trang giấy
  B(96, 104, 568, 366, 0xffffff); T('ĐỀ TỰ CHẾ', 380, 140, 27, '#c4281f', { al: 0, s: 50 });
  let cur = null; TH.forEach(([str], i) => { const [u0, u1] = LINE[i]; if (t < u0) return; const n = Math.ceil(str.length * cl((t - u0) / (u1 - u0 - 4))), y = 200 + i * 58, f = 34, cut = str.slice(0, n), ww = T(cut, 136, y, f, '#1d1f29') || 0; cur = [136 + ww / (Z * zo) + 4, y];
    // trình soát lỗi gạch đỏ dưới "chế" và "sai"
    if (i > 0 && t > u1 + 1) { const key = i === 1 ? 'chế' : 'sai', lw = ww / (Z * zo), k = lw * (1 - key.length / str.length * 0.95), q = [], m = 14, u = cl((t - u1 - 1) / 8); for (let j = 0; j <= m * u; j++) q.push(x0 + (136 + k + (lw - k) * j / m) * Z * zo, y0 + (y + 20 + (j & 1 ? 4 : 0)) * Z * zo); if (q.length > 3) G.path(q, 3.4 * Z * zo, COL(RED, a)); } });
  if (lag) { const k = ez.out3(cl((t - BUT) / 7)), sh = t < BUT + 12 ? Math.sin(t * 2.7) * 6 : 0, ww = T('nhưng…', 136 + sh, 392, 60 * (1.9 - 0.9 * k), '#c4281f', { f: 'b', s: 90 }) || 0; cur = [144 + ww / (Z * zo), 392]; }
  if (cur && (lag ? (Math.floor(t / 7) & 1) === 0 : 1)) B(cur[0], cur[1] - (lag ? 30 : 20), 4, lag ? 60 : 38, 0x1d1f29);
  // đứng hình: cả trang xám đi, vòng xoay chờ
  if (t > BUT + 10) { B(0, 44, 760, 426, 0xffffff, 0.34 * cl((t - BUT - 10) / 8)); const X = x0 + 610 * Z, Yc = y0 + 392 * Z, r = 22 * Z; for (let i = 0; i < 10; i++) { const an = i / 10 * TAU, on = ((i - Math.floor(t / 3)) % 10 + 10) % 10 / 10; G.circle(X + Math.cos(an) * r, Yc + Math.sin(an) * r, (2.4 + 3 * on) * Z, COL(0x2a62b8, (0.25 + 0.75 * on) * a)); } }
  // thầy ngồi cạnh, hai tay gõ lia lịa; tới "nhưng…" thì dừng, kính lóe lên
  const r = s.rig; if (r) { const pz = 2.5 * Z, px = L > 0 ? lerp(-300, cx - W / 2 - 92 * Z, ez.out3(cl(t / 14))) : lerp(w + 300, cx + W / 2 + 92 * Z, ez.out3(cl(t / 14))), py = ty + 250 * Z, q = r.P, v = lag ? 0 : 1; r.scale = 1; r.typ = 1; Object.assign(q, { hx: 0, hy: 0, ta: 0.14, hd: lag ? -0.08 : 0.1 + Math.sin(t * 0.3) * 0.03, rr: 0, fx: 54 + Math.sin(t * 1.3) * 4 * v, fy: 40 + Math.sin(t * 1.9) * 8 * v, bx: 58 + Math.cos(t * 1.5) * 4 * v, by: 32 + Math.cos(t * 2.1) * 8 * v }); r.ex = t > BUT + 22 ? 3 : lag ? 0 : 1; r.solve(); G.clip(0, 0, w, ty + 4); r.draw(G, px, py, L, { z: pz, a, out: WH, outA: a, outW: 5, shadow: 0.35 }); G.clip();
    if (t > BUT + 14) { const k = cl((t - BUT - 14) / 20), z = Math.sin(k * Math.PI), ex = px + L * (r.headAt[0] + 12) * pz, ey = py + (r.headAt[1] - 1) * pz; for (let n = 0; n < 4; n++) { const an = n * Math.PI / 2 + 0.4; G.line(ex, ey, ex + Math.cos(an) * 90 * z, ey + Math.sin(an) * 90 * z, 7 * z + 1, COL(WH, z * a), 14, COL(WH, 0.8 * z * a)); } } }
  // dải đen hai đầu như phim, cuối cảnh tờ đề bay tung ra khỏi màn hình
  const bar = 44 * Z * ez.out3(cl(t / 10)) * cl((end + 4 - t) / 8); G.box(0, 0, w, bar, COL(0x000000, a)); G.box(0, h - bar, w, bar, COL(0x000000, a)); if (t > end - 20) { const k = (t - end + 20) / 22; for (let q = 0; q < 16; q++) { const an = q / 16 * TAU, rr = 60 + k * k * 1000; toDe(sc, G, cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * 0.7, an + t * 0.14, (1.3 + 1.4 * k) * Z, q % 3 === 0, a); } G.box(0, 0, w, h, COL(WH, cl(k * 1.6 - 0.8))); }
}
