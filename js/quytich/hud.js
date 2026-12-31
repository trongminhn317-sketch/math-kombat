// Bảng thông tin trong trận Quỹ Tích, cùng kiểu với js/gfx/hud.js của game chính: chân dung, thanh máu giấy, năng lượng, ô hồi chiêu, số hiệp.
// Nét riêng để nhận ra chế độ: vòng số hiệp là một điểm chạy trên đường đứt đoạn, màu nhấn xanh lam ngọc (QT, bản sáng của màu ô Quỹ Tích ở trang đầu).
// Riêng chế độ này có thanh nhảy trên đầu và mũi tên chỉ người bị văng ra ngoài màn hình.
import { COL } from '../gfx/gl.js';
import { cl, shade, tint } from '../gfx/fx.js';
import { CD, VH } from './sim.js';
import { CHARS } from './chars.js';

const WH = 0xffffff, INK = 0x22252b, SH = 0x12141c, GOLD = 0xe8a92a, QT = 0x37b4c5, cla = (v, a, b) => (v < a ? a : v > b ? b : v);

export class QHud {
  constructor(sc) { this.sc = sc; this.names = null; this.keys = null; this.hide = 0; this.reset(); }
  reset() { this.hp = [100, 100]; this.shk = [0, 0]; this.enF = [0, 0]; this.enP = [0, 0]; this.cdP = [[0, 0, 0], [0, 0, 0]]; this.cdF = [[0, 0, 0], [0, 0, 0]]; this.t = 0; }
  lay() { const G = this.sc.g, s = this.sc.safe, ph = this.sc.opt.phone, z = ph ? 1.2 : 1, w = G.vw / z, L = Math.max(16, s.l) / z, Rr = Math.max(16, s.r) / z, hw = Math.min(480, w / 2 - (ph ? 126 : 150) - Math.max(L, Rr)); return { w, ph, hw, z, top: (ph ? 12 : 20) + s.t / z, X: (i, u) => (i ? w - Rr - u : L + u), b: (G.vh - Math.max(14, s.b)) / z }; }
  draw(G, S, [cs, ox, oy]) {
    const sc = this.sc; if (this.hide || !sc.pal) return; const dt = cla(sc.t - this.t, 0, 4); this.t = sc.t;
    S.p.forEach((q, i) => { if (q.hp < this.hp[i] - 0.01) this.shk[i] = Math.max(this.shk[i], Math.min(12, 2 + (this.hp[i] - q.hp) * 0.7)); this.hp[i] = q.hp; this.shk[i] *= Math.pow(0.82, dt); if (this.enF[i] > 0) this.enF[i] -= dt; if (q.en >= 100 && this.enP[i] < 100) this.enF[i] = 30; this.enP[i] = q.en; for (let k = 0; k < 3; k++) { if (this.cdP[i][k] > 0 && q.cd[k] <= 0) this.cdF[i][k] = 14; this.cdP[i][k] = q.cd[k]; if (this.cdF[i][k] > 0) this.cdF[i][k] -= dt; } });
    const Z = this.lay(); G.screen(); for (let i = 0; i < 2; i++) this.over(G, S, i, Z, cs, ox, oy); G.screen(); G.cs = Z.z; for (let i = 0; i < 2; i++) { this.bar(G, S, i, Z); this.energy(G, S, i, Z); } this.mid(G, S, Z); G.screen();
  }
  paper(G, x, y, w, h, c, a = 1, r = 5) { G.box(x + 3, y + 5, w, h, COL(SH, 0.28 * a), r); G.box(x - 2.5, y - 2.5, w + 5, h + 5, COL(WH, a), r + 2); G.box(x, y, w, h, COL(c, a), r); }
  // những thứ bám theo người: thanh nhảy, dấu BẠN, số điểm vô hạn, mũi tên mép màn
  over(G, S, i, Z, cs, ox, oy) {
    const sc = this.sc, q = S.p[i], f = sc.f[i], P = sc.pal[i]; if (q.ko === 2) return; const x = f.hd[0] * cs + ox, hy = f.hd[1] * cs + oy, y0 = (Z.top + (Z.ph ? 92 : 66)) * Z.z;
    if (x < -10 || x > G.vw + 10 || hy < -10 || hy > G.vh + 40) { const X = cla(x, 60, G.vw - 60), Y = cla(hy, y0 + 10, G.vh - 60), a = Math.atan2(hy - Y, x - X); G.tri(X + Math.cos(a) * 46, Y + Math.sin(a) * 46, X + Math.cos(a + 0.6) * 26, Y + Math.sin(a + 0.6) * 26, X + Math.cos(a - 0.6) * 26, Y + Math.sin(a - 0.6) * 26, COL(WH)); G.circle(X + 2, Y + 4, 27, COL(SH, 0.28)); G.circle(X, Y, 27, COL(WH)); const pf = sc.A && sc.A.map[(i ? 'b' : 'a') + 'pf0']; if (pf) G.sprite(pf, X, Y, 0, (i ? -1 : 1) * 0.72, 0.72, COL(WH), 0); else G.circle(X, Y, 23, COL(P.m)); return; }
    let top = hy - 66 * cs - 6;
    if (S.ph < 2 && (q.b.gr > 0 || q.aj < 4)) {   // thanh nhảy ba ô: càng đầy nhảy càng cao
      const y = Math.max(top, y0); f.jf = q.jc > 0 ? 1 : Math.max(0, (f.jf || 0) - 0.06); const w = 28, H = 11, T = w * 3 + 4, a = 0.4 + 0.6 * Math.max(0.35, f.jf), X = x - T / 2; this.paper(G, X, y - H / 2, T, H, 0x2b2e38, a, 3); const full = q.jc > 0.93; for (let k = 0; k < 3; k++) { const v = cl(q.jc * 3 - k), bx = X + k * (w + 2); if (v > 0.02) { G.box(bx, y - H / 2 + 1.5, w * v, H - 3, COL(full ? tint(GOLD, 0.35 + 0.3 * Math.sin(this.t * 0.3)) : QT), 2); G.box(bx, y - H / 2 + 1.5, w * v, 3.5, COL(WH, 0.3), 1.5); } if (k) G.box(bx - 2, y - H / 2, 2, H, COL(WH, a), 0); } top = y - 14;
    }
    if (S.need === VH && S.round > 1 && S.ph < 2 && S.t < 170) { const u = cl(S.t / 12), z = 1 + (1 - u) * (1 - u) * 0.9 + (S.last === i ? 0.22 * Math.max(0, 1 - Math.abs(S.t - 24) / 10) : 0), me = i === sc.me; sc.txt(String(S.w[i]), sc.st('b', 90, '#ffffff', '#' + (P.d ?? INK).toString(16).padStart(6, '0'), 9), cla(x, 50, G.vw - 50), Math.max(y0 + 36, top - (me ? 78 : 34)), 62 * z, { a: u * cl((170 - S.t) / 25) }); }
    if (i === sc.me && S.ph < 2 && S.t < 210) { const a = cl(S.t / 10) * cl((210 - S.t) / 30), y = Math.max(top - 34, y0) + 5 * Math.sin(this.t * 0.16); G.tri(x - 13, y + 14, x + 13, y + 14, x, y + 32, COL(WH, a)); G.tri(x - 9, y + 15, x + 9, y + 15, x, y + 27, COL(P.m, a)); sc.txt('BẠN', sc.st('b', 50, '#ffffff', '#22252b', 6), x, y, 26, { a }); }
  }
  bar(G, S, i, Z) {
    const sc = this.sc, q = S.p[i], F = sc.f[i], P = sc.pal[i], H = 28, sh = this.shk[i], dx = Math.sin(this.t * 2.7) * sh, dy = Math.cos(this.t * 3.4) * sh * 0.7, y = Z.top + 8 + dy, d = i ? -1 : 1, x0 = Z.X(i, 74) + dx, x1 = x0 + d * Z.hw, f = cl(q.hp / 100), lg = Math.max(f, cl((F.hpL ?? 100) / 100)), low = f <= 0.25 && f > 0;
    this.paper(G, Math.min(x0, x1), y, Z.hw, H, 0x2b2e38); const at = (v) => x1 - d * v * (Z.hw - 6) - d * 3, seg = (a, b, yy, hh, c, al = 1) => { const u = at(a), v = at(b); if (Math.abs(u - v) > 0.4) G.box(Math.min(u, v), yy, Math.abs(u - v), hh, COL(c, al), 2); };
    seg(f, lg, y + 3, H - 6, tint(P.l, 0.35)); seg(0, f, y + 3, H - 6, low ? tint(0xd8322a, 0.25 + 0.25 * Math.sin(this.t * 0.22)) : P.m); if (f > 0) { seg(0, f, y + 3, 7, WH, 0.24); seg(0, f, y + H - 9, 6, 0x000000, 0.12); }
    for (let k = 1; k < 10; k++) G.box(at(k / 10) - 0.8, y + 3, 1.6, k === 5 ? H - 6 : 9, COL(WH, k / 10 < f ? 0.65 : 0.22)); if (low) G.rect((x0 + x1) / 2, y + H / 2, Z.hw + 6, H + 6, COL(0xff5a4a, 0.4 + 0.3 * Math.sin(this.t * 0.22)), 7, 3);
    sc.txt(String(Math.ceil(q.hp)), sc.st('b', 40, '#ffffff', '#22252b', 5), x1 - d * 12, y + H / 2 + 1, 18, { al: i ? -1 : 1, a: 0.95 });
    const cx = Z.X(i, 34) + dx, cy = Z.top + 30 + dy, face = q.ko || q.hp <= 0 || q.b.stun > 0 ? 2 : S.ph === 2 && S.res === i ? 3 : low || q.b.act ? 1 : 0, pf = sc.A.map[(i ? 'b' : 'a') + 'pf' + face]; G.circle(cx + 3, cy + 5, 36, COL(SH, 0.28)); G.circle(cx, cy, 37, COL(WH)); if (pf) G.sprite(pf, cx, cy, 0, d * 1.02, 1.02, COL(WH), sh > 3 ? COL(WH, 0.35) : 0);
    sc.txt((this.names && this.names[i]) || P.name, sc.st('b', 40, '#ffffff', '#22252b', 6), x0, y + H + 18, 20, { al: i ? 1 : -1 });
    if (S.tap) { /* đang tập thì không tính hiệp */ } else if (S.need === VH) sc.txt(String(S.w[i]), sc.st('b', 60, '#ffe08a', '#22252b', 7), x1 - d * 4, y + H + 20, 34, { al: i ? -1 : 1 }); else for (let k = 0; k < S.need; k++) { const x = x1 - d * (10 + k * 26), yy = y + H + 19, on = k < S.w[i]; G.circle(x + 1.5, yy + 3, 9, COL(SH, 0.25)); G.circle(x, yy, 10, COL(WH)); G.circle(x, yy, 7.5, COL(on ? QT : 0xcfc9bb)); if (on) sc.txt('✓', sc.st('u', 40, '#ffffff', '#6b1741', 3), x, yy + 1, 14); }
  }
  energy(G, S, i, Z) {
    const sc = this.sc, q = S.p[i], P = sc.pal[i], d = i ? -1 : 1, ph = Z.ph, w = ph ? Z.hw * 0.62 : Math.min(320, Z.hw), h = ph ? 11 : 17, y = ph ? Z.top + 72 : Z.b - h - 8, x0 = Z.X(i, ph ? 74 : 8), X = i ? x0 - w : x0, f = cl(q.en / 100), full = q.en >= 100, W = (w - 4) * f, bx = i ? X + w - 2 - W : X + 2;
    this.paper(G, X, y, w, h, 0x2b2e38, 1, 4); if (W > 0.5) { G.box(bx, y + 2, W, h - 4, COL(full ? tint(GOLD, 0.35 + 0.3 * Math.sin(this.t * 0.2)) : f >= 0.5 ? GOLD : 0xc98a3a), 2.5); G.box(bx, y + 2, W, (h - 4) * 0.4, COL(WH, 0.3), 2); }
    if (this.enF[i] > 0) G.rect(X + w / 2, y + h / 2, w + 10, h + 10, COL(0xffe27a, this.enF[i] / 30), 6, 4); if (full) G.rect(X + w / 2, y + h / 2, w + 7, h + 7, COL(0xffc23a, 0.55 + 0.35 * Math.sin(this.t * 0.2)), 6, 3);
    if (full) sc.txt('CHIÊU CUỐI', sc.st('b', 40, '#ffe27a', '#5a2f06', 6), x0, ph ? y + 27 : y - 15, ph ? 17 : 21, { al: i ? 1 : -1 }); if (ph) this.cds(G, S, i, x0 + d * (w + 18), y + 5, d, 21, P); else this.cds(G, S, i, i ? X - 24 : X + w + 24, y + h - 20, d, 38, P);
  }
  cds(G, S, i, x, y, d, z, P) {
    const sc = this.sc, q = S.p[i], c = CHARS[q.ch].g; for (let k = 0; k < 3; k++) { const X = x + d * k * (z + 7), v = q.cd[k], f = cl(v / CD[q.ch][k]), fl = Math.max(0, this.cdF[i][k] / 14); G.rect(X + 2, y + 3, z, z, COL(SH, 0.25), z * 0.16); G.rect(X, y, z + 4, z + 4, COL(WH), z * 0.2); G.rect(X, y, z, z, COL(f > 0 ? shade(P.m, 0.55) : P.m), z * 0.14); if (f > 0) G.box(X - z / 2, y - z / 2 + z * f, z, z * (1 - f), COL(P.m, 0.85), 2); { const s = sc.A.map[(i ? 'b' : 'a') + 'qi' + k]; if (s) G.sprite(s, X, y, 0, z / 72, z / 72, COL(WH, f > 0 ? 0.55 : 1)); }
      if (z > 30) { if (f > 0) sc.txt((v / 60).toFixed(v < 60 ? 1 : 0).replace('.', ','), sc.st('b', 40, '#ffffff', '#22252b', 6), X, y + 1, v < 60 ? 15 : 19); if (this.keys && this.keys[i]) sc.txt(this.keys[i][k], sc.st('u', 40, '#22252b', '#ffffff', 6), X - z * 0.42, y - z * 0.46, 14); } if (fl) G.rect(X, y, z + 14 * (1 - fl) + 6, z + 14 * (1 - fl) + 6, COL(0xffe27a, fl), z * 0.24, 4); }
  }
  // đồng hồ của game chính, ở đây ghi số hiệp vì trận không tính giờ
  mid(G, S, Z) { const sc = this.sc, x = Z.w / 2, y = Z.top + 30, r = 38; G.circle(x + 3, y + 5, r + 1, COL(SH, 0.3)); G.circle(x, y, r + 3, COL(WH)); G.circle(x, y, r, COL(INK)); for (let k = 0; k < 14; k++) G.arc(x, y, r - 5, 4, k * 0.4488, 0.27, COL(0xf08fbd)); { const a = this.t * 0.03; G.circle(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5), 7, COL(WH)); G.circle(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5), 5, COL(QT)); } sc.txt(S.tap ? '∞' : String(S.round), sc.st('b', 70, '#ffffff', '#22252b', 0, 'n'), x, y + 1, 36); if (!S.tap) sc.txt(S.need === VH ? 'Vô hạn' : S.tap ? 'Tập' : 'Hiệp', sc.st('u', 40, '#22252b', '#ffffff', 6), x, y + 55, 16); }
}
