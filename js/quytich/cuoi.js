// Luật năm chiêu cuối của Euler, Gauss, Cauchy, Dirichlet, Fermat. Mỗi người một kiểu đánh và một cách tránh, không ai dùng chung khuôn với ai.
// Của ba người còn lại: Pythagoras (khối vuông rơi) và Lagrange (ba thiên thể) ở sim.js, Duck Sin (đàn vịt) ở kit.js.
import { sn, cs, len, segHit, P, N } from './phys.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const BR = { t0: 14, gap: 17, warn: 12, w: 34 };            // cầu: nhịp i báo trước lúc t0 + i·gap, đánh sau warn khung
export const EU = { t0: [18, 54, 90], h: [130, 200, 290], n: 9, d: 112 };   // ba đợt, chiều cao mỗi đợt, số chóp mỗi bên, khoảng cách
export const CG = { w: 230, t0: [20, 66, 112], warn: 38, end: 164 };      // bề rộng một chuồng, lúc báo ba lượt
export const FL = { on: 24, off: 96, turn: 0.0115, r: 40, far: 2600 };    // chùm sáng: lúc bật, lúc tắt, góc xoay mỗi khung
const hold = (q) => { const p = q.b.p[P]; return [p.x, p.y]; };

export const INIT = {
  br7: (S, q) => ({ x: q.b.p[N].x, y: q.b.p[N].y, L: [q.b.p[N].x, q.b.p[N].y], n: 0, hits: 0 }),
  eur: (S, q) => ({ x: q.b.p[P].x, y: q.b.p[P].y, K: [], hw: 0, hits: 0 }),
  eql: (S, q, e) => {   // lao thẳng tới; trúng người thì mới có phần sau
    const a = q.b.p, x0 = (a[P].x + a[N].x) / 2, y0 = (a[P].y + a[N].y) / 2, t = e.b.p, dx = (t[P].x + t[N].x) / 2 - x0, dy = (t[P].y + t[N].y) / 2 - y0, d = len(dx, dy) || 1, L = clamp(d + 110, 260, 860), f = dx > 0 ? 1 : -1;
    q.b.f = f; return { x: x0, y: y0, st: 0, u: 0, n: 0, dx: dx / d, dy: dy / d, L, f, X: 0, Y: 0 };
  },
  cag: (S, q, e) => ({ x: e.b.p[P].x, y: S.gy(e.b.p[P].x, e.b.p[P].y - 40), r: -1, safe: 0, one: 0, n: 0, hits: 0 }),
  flt: (S, q, e) => { const o = q.b.p[N], t = e.b.p[N], x = t.x - o.x, y = t.y - o.y, d = len(x, y) || 1; return { x: o.x, y: o.y, dx: x / d, dy: y / d, hits: 0, X: q.b.p[P].x, Y: q.b.p[P].y }; },
};
// chuồng thứ mấy (0..3) đang chứa hoành độ x
export const lane = (o, x) => clamp(Math.floor((x - o.x) / CG.w) + 2, 0, 3);

export const OB5 = {
  // Bảy cây cầu: một nét đi liền bảy nhịp, thành ngôi sao bảy cánh quanh đối thủ, nhịp nào cũng cắt qua người. Tránh: rời khỏi vệt báo trước
  br7(S, o, q, e) {
    const i = Math.floor((o.t - BR.t0) / BR.gap), k = o.t - BR.t0 - i * BR.gap, L = o.L; if (q.ko || e.ko) { if (o.t > BR.t0) { o.dead = 1; return; } }
    if (i >= 0 && i < 7 && k === 0) { const x0 = L[L.length - 2], y0 = L[L.length - 1], t = e.b.p[N], cx = t.x + t.vx * 3, cy = t.y + 30 + t.vy * 2, x = x0 - cx, y = y0 - cy, d = len(x, y) || 1, C = cs(2.6928), D = sn(2.6928), X = cx + (x * C - y * D) / d * 240, Y = cy + (x * D + y * C) / d * 240; L.push(X, Math.min(Y, S.gy(X, t.y) - 16)); }
    if (i >= 0 && i < 7 && k === BR.warn) {
      const m = L.length, A = { x: L[m - 4], y: L[m - 3] }, B = { x: L[m - 2], y: L[m - 1] }, z = i === 6, h = segHit(A, B, e.b, BR.w); o.n = i + 1; o.x = B.x; o.y = B.y; let hit = 0;
      if (h >= 0) { const t = e.b.p[h], X = B.x - A.x, Y = B.y - A.y, l = len(X, Y) || 1; hit = S.hurt(e, z ? 12 : 4, X / l, Y / l - (z ? 0.7 : 0.35), z ? 26 : 6, t.x, t.y, { stun: z ? 36 : 12, fz: z ? 12 : 3, pw: z ? 2.6 : 1, pierce: z ? 1 : 0, at: h }); if (hit) o.hits++; }
      S.emit(z ? 'ufin' : 'ubeat', o.ow, z && hit ? e.b.p[N].x : B.x, z && hit ? e.b.p[N].y : B.y, i, z ? hit : 1);
    }
    if (o.t > BR.t0 + 7 * BR.gap + 26) o.dead = 1;
  },
  // Eureka: ba đợt số tam giác trồi lên từ mặt sàn, chạy từ chân Gauss ra hai phía, đợt sau cao hơn đợt trước. Tránh: nhảy qua
  eur(S, o, q, e) {
    if (q.ko || e.ko) { o.dead = 1; return; } const t = e.b.p;
    for (let w = 0; w < 3; w++) { const k = o.t - EU.t0[w]; if (k === 0) { [o.x, o.y] = hold(q); S.emit('ubeat', o.ow, o.x, o.y, w, 1); } if (k < 0 || k % 3 || k / 3 >= EU.n) continue; const j = k / 3; for (const s of [-1, 1]) { const x = o.x + s * (70 + j * EU.d), y = S.gy(x, t[P].y - 50); if (y > 900 || S.map.edge && Math.abs(x) > S.map.edge + 40) continue; o.K.push({ x, y, w, t: 0, h: EU.h[w] }); } }
    for (const c of o.K) {
      if (++c.t < 2 || c.t > 9 || o.hw & (1 << c.w)) continue; if (Math.abs(t[P].x - c.x) > 80 || t[P].y < c.y - c.h - 60 || t[P].y > c.y + 40) continue;
      const z = c.w === 2; if (S.hurt(e, [12, 14, 20][c.w], (t[P].x - o.x > 0 ? 1 : -1) * 0.45, -1, [11, 13, 27][c.w], t[P].x, t[P].y, { stun: [18, 20, 36][c.w], fz: z ? 12 : 6, pw: z ? 2.6 : 1.8, pierce: z ? 1 : 0, at: P })) { o.hw |= 1 << c.w; o.hits++; if (z) S.emit('ufin', o.ow, t[N].x, t[N].y, 2, 1); }
    }
    o.K = o.K.filter((c) => c.t < 24); if (o.t > EU.t0[2] + 3 * EU.n + 26) { o.dead = 1; if (!(o.hw & 4)) S.emit('ufin', o.ow, o.x, o.y, 2, 0); }
  },
  // Dấu bằng: Cauchy tự lao tới túm người, đấm 2, 4, 8, 16 rồi hai vế ép lại. Hụt thì đứng hở. Tránh: né cú lao
  eql(S, o, q, e) {
    const b = q.b, t = e.b.p; if (q.ko || o.st === 0 && b.stun > 0) { o.dead = 1; if (o.st) e.b.float = 0; return; }
    if (o.st === 0) {
      if (o.t === 6) { const a = b.p, cx = (a[P].x + a[N].x) / 2, cy = (a[P].y + a[N].y) / 2, n = 20; q.dash = { k: 1, t: 0, n, x0: cx, y0: cy, dx: o.dx * o.L, dy: o.dy * o.L, h: 0, px: cx, py: cy }; b.act = { n: 'dash', t: 0, end: 34, an: 1.55 }; q.inv = Math.max(q.inv, 14); S.emit('swing', o.ow, cx, cy, 1); }
      if (o.t >= 6) q.hitDone = 1; o.x = b.p[N].x; o.y = b.p[N].y; const d = len(t[N].x - o.x, t[N].y - o.y);
      if (o.t > 6 && o.t < 32 && d < 172 && e.inv <= 0 && !e.ko) { o.st = 1; o.u = 0; q.dash = null; b.path = 0; b.slow(0); e.b.slow(0); [o.X, o.Y] = hold(q); o.f = t[N].x > o.x ? 1 : -1; b.f = o.f; e.b.act = null; e.dash = null; e.b.path = 0; e.hold = 0; S.emit('lock', o.ow, (o.x + t[N].x) / 2, o.y, 1); }
      else if (o.t >= 32) { o.dead = 1; b.act = { n: 'cast', t: 0, end: 26, an: 0.9 }; S.emit('lock', o.ow, o.x, o.y, 0); }
      return;
    }
    const u = ++o.u, X = o.X + o.f * 112, end = u >= 84; q.inv = 6; if (e.ko) { o.dead = 1; b.float = 0; e.b.float = 0; return; }
    b.setv((o.X - b.p[P].x) * 0.2, (o.Y - b.p[P].y) * 0.2, 0.6); if (!end) { e.b.float = [X, o.Y - 40, 0.09]; e.b.stun = Math.max(e.b.stun, 9); } o.x = X; o.y = o.Y - 60;
    for (let i = 0; i < 4; i++) if (u === 12 + i * 11) { o.n = i + 1; b.act = { n: 'punch', t: 0, end: 60, an: [1.7, 1.35, 1.8, 1.5][i], x: o.f }; S.emit('ubeat', o.ow, t[N].x, t[N].y, i, 1); S.hurt(e, [3, 4, 5, 7][i], o.f, -0.2, 2, t[N].x, t[N].y, { stun: 12, fz: 3 + i, pw: 1 + i * 0.3, pierce: 1, keep: 1 }); }
    if (u === 58) b.act = { n: 'raise', t: 0, end: 44 };
    if (end) { o.dead = 1; e.b.float = 0; q.inv = 14; S.emit('ufin', o.ow, t[N].x, t[N].y, 4, 1); S.hurt(e, 16, o.f, -0.75, 28, t[N].x, t[N].y, { stun: 40, fz: 13, pw: 2.8, pierce: 1 }); }
  },
  // Năm bồ câu, bốn chuồng: rào đối thủ trong bốn ô, mỗi lượt chỉ một ô trống là an toàn, hai ô có hai con thì đau hơn ô một con. Tránh: chạy vào ô trống
  cag(S, o, q, e) {
    const t = e.b.p, pe = t[P], W = 2 * CG.w; if (e.ko || q.ko) { o.dead = 1; return; }
    if (o.t < 14) { o.x += clamp((pe.x - o.x) * 0.2, -9, 9); if (S.map.edge) o.x = clamp(o.x, W - S.map.edge, S.map.edge - W); return; } if (o.t === 14) S.emit('lock', o.ow, o.x, pe.y, 1);
    const dx = pe.x - o.x, over = Math.abs(dx) - W + 36; if (over > 0 && over < 220 && o.t < CG.end - 8) { const s = dx > 0 ? 1 : -1; e.b.move(-s * Math.min(over, 26), 0); if (pe.vx * s > 0) e.b.push(-pe.vx * 1.2, 0); }
    for (let r = 0; r < 3; r++) {
      if (o.t === CG.t0[r]) { const c = lane(o, pe.x), s = ((S.tick >> 1) + r) & 1 ? 1 : -1; o.r = r; o.safe = c + s < 0 ? 1 : c + s > 3 ? 2 : c + s; o.one = ((S.tick >> 2) + r) % 4; if (o.one === o.safe) o.one = (o.one + 1) % 4; }
      if (o.t === CG.t0[r] + CG.warn) { const c = lane(o, pe.x), z = r === 2, hit = c !== o.safe && Math.abs(dx) < W + 60 ? S.hurt(e, (z ? 11 : 7) + (c === o.one ? 0 : 3), ((dx > 0) === !(r & 1) ? 1 : -1) * 0.5, -1, z ? 26 : 9, t[N].x, t[N].y, { stun: z ? 38 : 16, fz: z ? 12 : 6, pw: z ? 2.6 : 1.6, pierce: 1 }) : 0; o.n = r + 1; if (hit) o.hits++; S.emit('coo', o.ow, o.x, o.y, r, hit); if (z) S.emit('ufin', o.ow, t[N].x, t[N].y, 2, hit); }
    }
    if (o.t > CG.end) o.dead = 1;
  },
  // Định lý lớn: chùm sáng to xuyên mọi bệ, xoay chậm theo đối thủ. Tránh: chạy vượt chùm sáng, hoặc áp sát đánh cho nó tắt
  flt(S, o, q, e) {
    const b = q.b, t = e.b.p[N]; if (q.ko || b.stun > 0 || e.ko) { o.dead = 1; b.float = 0; return; }
    b.setv((o.X - b.p[P].x) * 0.12, (o.Y - b.p[P].y) * 0.12, 0.5); let x = t.x - o.x, y = t.y + 20 - o.y; const d = len(x, y) || 1; x /= d; y /= d; const cr = o.dx * y - o.dy * x, dt = o.dx * x + o.dy * y, a = dt < 0 ? (cr < 0 ? -FL.turn : FL.turn) : clamp(cr, -FL.turn, FL.turn) * (o.t < FL.on ? 3 : 1), C = cs(a), D = sn(a);
    if (o.t < FL.off) { x = o.dx * C - o.dy * D; y = o.dx * D + o.dy * C; const l = len(x, y); o.dx = x / l; o.dy = y / l; b.f = o.dx > 0 ? 1 : -1; b.act = { n: 'cast', t: 0, end: 30, an: Math.max(0.15, Math.min(2.9, 1.57 - o.dy * 1.4)) }; } o.x = b.p[N].x + o.dx * 70; o.y = b.p[N].y + 14 + o.dy * 70;
    if (o.t === FL.on) S.emit('beam', o.ow, o.x, o.y, 0, o.dx, o.dy);
    if (o.t >= FL.on && o.t < FL.off) {
      const n = o.t - FL.on, z = n === 70; if (n % 10 === 0) { const h = segHit({ x: o.x, y: o.y }, { x: o.x + o.dx * FL.far, y: o.y + o.dy * FL.far }, e.b, FL.r); let hit = 0; if (h >= 0) { const v = e.b.p[h]; hit = S.hurt(e, z ? 10 : 3.6, o.dx, o.dy - (z ? 0.5 : 0.12), z ? 26 : 4, v.x, v.y, { stun: z ? 36 : 9, fz: z ? 12 : 2, pw: z ? 2.6 : 0.9, at: h }); if (hit) o.hits++; } if (z) S.emit('ufin', o.ow, t.x, t.y, 2, hit); }
      if (n % 12 === 0) for (const w of S.W) if (w.ex && w.ex.ow !== o.ow) { const u = (w.x - o.x) * o.dx + (w.y - o.y) * o.dy; if (u > 0 && Math.abs((w.x - o.x) * o.dy - (w.y - o.y) * o.dx) < 150) { w.ex.hp -= 2; w.ex.fl = 9; } }
    }
    if (o.t > FL.off + 10) o.dead = 1;
  },
};
