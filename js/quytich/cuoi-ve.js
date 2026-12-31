// Hình năm chiêu cuối ở cuoi.js. veB vẽ sau lưng người, veF vẽ trước mặt. Chỉ đọc trạng thái trận.
import { COL } from '../gfx/gl.js';
import { cl, lerp, ez, tint, shade, kite, dash, node, TAU } from '../gfx/fx.js';
import { bold, comet, dove, sstar } from '../gfx/moves.js';
import { N } from './phys.js';
import { BR, EU, CG, FL } from './cuoi.js';
import { box } from './net8.js';
const WH = 0xffffff, INK = 0x1d1f29, SH = 0x12141c, GOLD = 0xffd23a, OKC = 0x35b37e;
const key = (o) => (o.ow ? 'b' : 'a');

// một nhịp cầu vồng nhẹ từ A tới B
const arc = (x0, y0, x1, y1, h, u, n = 12) => { const L = [], m = Math.max(1, Math.ceil(n * u)), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; for (let i = 0; i <= m; i++) { const v = Math.min(u, i / n), k = 4 * v * (1 - v) * h; L.push(x0 + dx * v + dy / l * k, y0 + dy * v - dx / l * k); } return L; };
function deck(g, L, P, a) { g.path(L, 34, COL(INK, a), 1); g.path(L, 25, COL(P.m, a), 1); g.path(L, 15, COL(tint(P.m, 0.42), a), 1); for (let i = 0; i + 3 < L.length; i += 2) { const mx = (L[i] + L[i + 2]) / 2, my = (L[i + 1] + L[i + 3]) / 2, dx = L[i + 2] - L[i], dy = L[i + 3] - L[i + 1], l = Math.hypot(dx, dy) || 1; g.line(mx - dy / l * 9, my + dx / l * 9, mx + dy / l * 9, my - dx / l * 9, 4, COL(P.d, a)); } }
// chóp số tam giác trồi từ sàn: n hàng chấm, đỉnh cao h
function chop(g, x, y, h, w, n, c, a) {
  g.poly([x, y - h - 14, x + w / 2 + 12, y + 4, x - w / 2 - 12, y + 4], COL(INK, 0.9 * a)); g.poly([x, y - h, x + w / 2, y, x - w / 2, y], COL(shade(c, 0.62), a));
  for (let r = 0; r < n; r++) for (let q = 0; q <= r; q++) { const X = x + (q - r / 2) * w / n * 0.92, Y = y - h + (r + 0.72) * h / n, z = Math.min(w, h) / n * 0.4; g.circle(X, Y, z, COL(INK, a)); g.circle(X, Y, z * 0.76, COL((r + q) & 1 ? c : GOLD, a)); g.circle(X - z * 0.22, Y - z * 0.26, z * 0.2, COL(WH, 0.9 * a)); }
}

export function veB(sc, g, S, o, x, y, T, P) {
  const t = sc.t;
  if (o.k === 'br7') {
    const L = o.L, end = cl((BR.t0 + 7 * BR.gap + 26 - T) / 18), m = L.length / 2 - 1; for (let i = 0; i < m; i++) { const k = T - BR.t0 - i * BR.gap - BR.warn, x0 = L[2 * i], y0 = L[2 * i + 1], x1 = L[2 * i + 2], y1 = L[2 * i + 3]; if (k < 0) { const b = 0.5 + 0.5 * Math.sin(T * 1.3); g.line(x0, y0, x1, y1, 2 * BR.w + 10, COL(P.m, 0.16 + 0.14 * b)); dash(g, x0, y0, x1, y1, 7, i === 6 ? GOLD : P.l, 0.95, -t * 5, 24); g.circle(x1, y1, 26 + 8 * b, COL(INK, 0.7), 9); g.circle(x1, y1, 26 + 8 * b, COL(i === 6 ? GOLD : WH), 5); continue; }
      deck(g, arc(x0, y0, x1, y1, 34 * (i & 1 ? -1 : 1), cl((k + 2) / 5)), P, end); }
  }
  if (o.k === 'cag' && T > 6) {
    const W = CG.w, a = cl((T - 6) / 10) * cl((CG.end - T) / 12), top = o.y - 640, h = 640, r = o.r, k = r < 0 ? -1 : (T - CG.t0[r]) / CG.warn, on = k >= 0 && k <= 1.2;
    for (let i = 0; i < 4; i++) { const X = o.x + (i - 1.5) * W, safe = on && i === o.safe, b = 0.5 + 0.5 * Math.sin(T * (0.35 + 0.5 * cl(k))); g.box(X - W / 2 + 6, top, W - 12, h, COL(on ? (safe ? OKC : 0xd8432f) : P.d, (on ? (safe ? 0.3 : 0.14 + 0.14 * b * cl(k * 1.3)) : 0.2) * a), 12); if (on && !safe) { const u = cl(k); g.box(X - W / 2 + 6, top, W - 12, Math.max(1, h * u), COL(0xd8432f, 0.2 * a), 12); } g.box(X - W / 2 + 6, top, W - 12, 26, COL(INK, 0.85 * a), 6); g.box(X - W / 2 + 10, top + 4, W - 20, 18, COL(P.m, a), 4); }
    for (let i = 0; i <= 4; i++) { const X = o.x + (i - 2) * W; g.line(X, top, X, o.y, 13, COL(INK, 0.85 * a)); g.line(X, top, X, o.y, 7, COL(i % 4 ? P.m : P.l, a)); g.circle(X, top, 13, COL(INK, a)); g.circle(X, top, 9, COL(GOLD, a)); }
  }
  if (o.k === 'eur') for (const c of o.K) { const u = cl(c.t / 5) * cl((24 - c.t) / 12); g.blob(c.x, c.y - c.h * 0.4, 130, COL(P.l, 0.45 * u), 1.4, true); }
  if (o.k === 'flt') { const a = cl(T / 10) * cl((FL.off + 10 - T) / 10); g.blob(o.x, o.y, 220, COL(P.m, 0.6 * a), 1.4, true); }
  if (o.k === 'eql' && !o.st && T > 5) { const a = cl((T - 5) / 4); comet(g, x, y + 20, Math.atan2(o.dy, o.dx), 330, 130, P, 0.9 * a); }
}

export function veF(sc, g, S, o, x, y, T, P) {
  const t = sc.t, k0 = key(o);
  if (o.k === 'br7') {   // cây bút chạy theo nét liền
    const L = o.L, i = Math.max(0, L.length / 2 - 2), k = cl((T - BR.t0 - i * BR.gap - BR.warn + 3) / 5), a = cl(T / 6) * cl((BR.t0 + 7 * BR.gap + 12 - T) / 12); let X = L[0], Y = L[1]; if (L.length > 2) { X = lerp(L[2 * i], L[2 * i + 2], k); Y = lerp(L[2 * i + 1], L[2 * i + 3], k); } for (let j = 0; j + 1 < L.length; j += 2) if (j < L.length - 2 || k >= 1) node(g, L[j], L[j + 1], 13, j ? P.l : GOLD, a); const s = sc.A.map[k0 + 'prop']; if (s) g.sprite(s, X, Y - 26, -0.8, 1.35, 1.35, COL(WH, a), 0); if (o.n) sc.num(o.n + '/7', sc.f[o.ow].p[2 * N], sc.f[o.ow].p[2 * N + 1] - 165, 46, { a });
  } else if (o.k === 'eur') {
    for (const c of o.K) { const u = c.t < 5 ? ez.back(cl(c.t / 5)) : 1, a = cl((24 - c.t) / 9); if (u > 0.05) chop(g, c.x, c.y, c.h * u, 104, 3 + c.w, [P.m, tint(P.m, 0.3), 0x3aa27a][c.w], a); } const w = T < EU.t0[1] ? 0 : T < EU.t0[2] ? 1 : 2; if (T > EU.t0[0]) sc.math(['△', '△ + △', '△ + △ + △'][w], o.x, sc.top(o.y - 230, 110), 44, { a: cl((EU.t0[2] + 40 - T) / 12) });
  } else if (o.k === 'eql') {
    if (!o.st) { if (T > 5) for (let i = -2; i <= 2; i++) kite(g, x - o.dx * 40 - o.dy * i * 26, y + 20 - o.dy * 40 + o.dx * i * 26, x - o.dx * (240 + 40 * (i & 1)) - o.dy * i * 30, y + 20 - o.dy * (240 + 40 * (i & 1)) + o.dx * i * 30, 13, COL(i & 1 ? P.l : WH, 0.85), 0.2); return; }
    const u = o.u + (T - o.t), X = sc.f[1 - o.ow].p[2 * N], Y = sc.f[1 - o.ow].p[2 * N + 1] + 30; if (o.n) { const k = u - 1 - o.n * 11; sc.num(['2', '4', '8', '16'][o.n - 1], X, Y - 150 - 4 * o.n, (44 + 12 * o.n) * (1 + 0.5 * cl(1 - k / 6)), { a: 1 }); g.circle(X, Y, 40 + 9 * k, COL(INK, 0.6 * cl(1 - k / 11)), 12); g.circle(X, Y, 40 + 9 * k, COL(WH, cl(1 - k / 11)), 6); }
    const v = cl((u - 54) / 28); if (v > 0) { const d = lerp(620, 62, v * v * v), H = 300; for (const s of [-1, 1]) { const Z = X + s * d; for (let j = -2; j <= 2; j++) kite(g, Z + s * 20, Y + j * 58, Z + s * (170 + 40 * (j & 1)), Y + j * 58, 24, COL(j & 1 ? P.l : WH, 0.8), 0.12); g.rect(Z + 7, Y + 11, 62, H + 14, COL(SH, 0.24), 9); g.rect(Z, Y, 62, H + 14, COL(INK), 9); g.rect(Z, Y, 46, H, COL(P.m), 5); g.rect(Z - s * 15, Y, 9, H - 6, COL(P.l), 3); for (let j = -2; j <= 2; j++) { g.circle(Z, Y + j * 60, 7, COL(INK)); g.circle(Z, Y + j * 60, 4.4, COL(GOLD)); } } sc.math('=', X, Y - 190, 70, { a: v }); }
  } else if (o.k === 'cag') {
    if (o.r < 0) return; const W = CG.w, k = T - CG.t0[o.r], hit = CG.warn, a = cl(k / 6) * cl((hit + 16 - k) / 10), top = o.y - 640; if (a <= 0) return;
    for (let i = 0; i < 4; i++) { const X = o.x + (i - 1.5) * W, safe = i === o.safe; if (safe) { sc.num('TRỐNG', X, top + 74, 38, { a }); for (const s of [0, 1, 2]) { const Y = o.y - 170 + s * 46 + 12 * Math.sin(t * 0.25), V = [X - 34, Y - 18, X, Y + 14, X + 34, Y - 18]; g.path(V, 20, COL(INK, a), 1); g.path(V, 11, COL(0x7be3b4, a), 1); } continue; } const n = i === o.one ? 1 : 2, u = cl((k - hit + 9) / 11), e = u * u; sc.num(String(n), X, top + 74, n > 1 ? 58 : 46, { a }); for (let j = 0; j < n; j++) { const q = n > 1 ? (j ? 46 : -46) : 0, Y = lerp(top + 140, o.y - 40, e); if (e > 0 && e < 1) comet(g, X + q, Y, Math.PI / 2, 260, 80, P, 0.9 * a); dove(sc, g, k0, X + q, Y, 1.9, j ? -1 : 1, e > 0 ? 1.1 : 0, Math.abs(Math.sin(t * 0.3 + i)), a); } if (e >= 1) box(g, X, o.y - 60, 90 + 5 * (k - hit), P.l, a, 0, 8); }
    sc.math('5 = 2 + 2 + 1 + 0', o.x, o.y + 58, 40, { a });
  } else if (o.k === 'flt') {
    const f = sc.f[o.ow], X = f.p[2 * N] + o.dx * 70, Y = f.p[2 * N + 1] + 14 + o.dy * 70, far = FL.far, on = T >= FL.on, a = cl((FL.off + 8 - T) / 8), w = on ? cl((T - FL.on) / 4) * a : 0, nx = -o.dy, ny = o.dx;
    if (!on) { const u = cl(T / FL.on); dash(g, X, Y, X + o.dx * far, Y + o.dy * far, 6, GOLD, 0.8 * u, -t * 8, 30); for (let i = 0; i < 12; i++) { const h = i / 12 * TAU + t * 0.05, r = lerp(230, 30, (u * 2 + i * 0.13) % 1); g.line(X + Math.cos(h) * r, Y + Math.sin(h) * r, X + Math.cos(h) * r * 0.72, Y + Math.sin(h) * r * 0.72, 6, COL(i & 1 ? WH : P.l, 0.9 * u)); } g.circle(X, Y, 16 + 26 * u, COL(INK)); g.circle(X, Y, 11 + 24 * u, COL(P.l)); g.circle(X, Y, 14 * u, COL(WH)); return; }
    const j = 1 + 0.08 * Math.sin(t * 1.7), R0 = 2 * FL.r, E = [X + o.dx * far, Y + o.dy * far]; g.line(X, Y, ...E, (R0 + 26) * w * j, COL(INK, 0.75 * a)); g.line(X, Y, ...E, (R0 + 10) * w * j, COL(P.m, 0.95 * a), 34, COL(P.m, 0.7 * a)); g.line(X, Y, ...E, R0 * 0.68 * w * j, COL(P.l, a)); g.line(X, Y, ...E, R0 * 0.34 * w, COL(WH, a));
    for (let i = 0; i < 9; i++) { const u = ((i * 290 + t * 34) % far), v = Math.sin(i * 2.4 + t * 0.2) * 52; g.line(X + o.dx * u + nx * v, Y + o.dy * u + ny * v, X + o.dx * (u + 110) + nx * v, Y + o.dy * (u + 110) + ny * v, 6, COL(i & 1 ? GOLD : WH, 0.9 * a)); } g.circle(X, Y, 62 * w * j, COL(INK, a)); g.circle(X, Y, 54 * w * j, COL(P.l, a)); g.circle(X, Y, 34 * w, COL(WH, a)); sstar(g, X, Y, 96 * w, t * 0.1, COL(WH, 0.9 * a), 4, 0.25); sc.math('xⁿ + yⁿ ≠ zⁿ', X, sc.top(Y - 200, 110), 40, { a });
  }
}
// tiếng động nhìn thấy của hai việc mới: chuồng sập và chùm sáng bật
export function veEv(sc, e, h) {
  const F = sc.fx, { x, y, P } = h; if (e.k === 'coo') { sc.shake(8 + 3 * e.a); sc.flash(P.l, 0.14, 0.05); F.at(y, () => { for (let i = 0; i < 4; i++) { F.smoke(x + (i - 1.5) * CG.w, 4, sc.stage.dust, 1); F.ring(x + (i - 1.5) * CG.w, 0, 20, 130, P.l, 14, 8, { flat: 0.22 }); } }); return 1; }
  if (e.k === 'ke') { F.ring(x, y, 20, 120, P.l, 14, 8); return 1; }
  if (e.k === 'beam') { sc.shake(14); sc.flash(WH, 0.4, 0.06); sc.punch(0.05, x, y, -e.b * 14, -e.c * 10); F.ring(x, y, 20, 260, WH, 18, 16); F.shock(x, y, 360, 0.016, 22); return 1; } return 0;
}
