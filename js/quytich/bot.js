// Máy: bấm đúng những nút người bấm. lv 0 dễ, 1 vừa, 2 khó.
import { P, N, blank } from './sim.js';
import { CG, FL } from './cuoi.js';
// chiêu nào kéo mình về sàn khi rơi
const RC = { 0: [1, 3], 1: [1], 2: [3], 3: [3], 5: [3], 7: [1] };
// lúc nào nên dùng chiêu 1, 2, 3: (dx, dy, |dx|, địch, trận, địch đang vung)
const RU = {
  1: [(x, y, a) => y < -120 || a > 500, (x, y, a) => a < 270, (x, y, a, e, S, th) => th || a < 170],
  2: [(x, y, a, e) => a < 520 && e.b.gr > 0, (x, y, a) => a < 900 && y > -560 && y < 560, (x, y, a, e, S) => a > 230 && S.gy(e.b.p[P].x, e.b.p[P].y) < 900],
  3: [(x, y, a) => a < 255 && Math.abs(y) < 200, (x, y, a, e, S, th) => th, (x, y, a) => a > 190 && a < 470],
  4: [(x, y, a, e) => a > 90 && a < 560 && Math.abs(y) < 170 && e.b.gr > 0, (x, y, a) => a < 900, (x, y, a) => a < 780],
  5: [(x, y, a) => a < 950, (x, y, a) => a < 430, (x, y, a) => a < 190],
  6: [(x, y, a) => a < 420 && Math.abs(y) < 260, (x, y, a, e, S) => e.b.gr > 0 && S.gy(e.b.p[P].x, e.b.p[P].y - 40) < 700, (x, y, a) => a < 760],
};
const NR = { 1: [2, 3], 2: [1, 2], 3: [2, 1], 4: [1, 2], 5: [3, 2], 6: [2, 1] };   // chiêu hợp lúc đứng sát
// chiêu đáng dùng trước khi ở gần (dưới 260) và khi ở xa
const GO = { 0: [[2, 3, 1], [2, 1, 3]], 1: [[3, 2, 1], [1]], 2: [[1, 2], [3, 1, 2]], 3: [[1, 3], [3]], 4: [[1, 2, 3], [2, 3, 1]], 5: [[3, 2, 1], [1, 2]], 6: [[2, 3, 1], [3, 1]], 7: [[1, 2, 3], [2, 3, 1]] };
const FAR = { 4: 400, 5: 420, 2: 300 };   // người đánh xa giữ khoảng cách
const RT = [99, 15, 9];   // số nhịp phải nhìn thấy rồi mới kịp phản ứng (60 nhịp là 1 giây)
export class Bot {
  constructor(i, lv = 1, seed = 7) { this.i = i; this.lv = lv; this.s = seed >>> 0 || 1; this.I = blank(); this.t = 0; this.think = 0; this.tg = -1; this.rec = 0; this.hold = 0; this.mx = 0; this.up = 0; this.dn = 0; this.lvl = 1; this.off = 0; this.bk = 0; this.ob = null; this.ac = null; this.sk = 40; this.cb = 0; }
  r() { this.s = (Math.imul(this.s, 1664525) + 1013904223) >>> 0; return this.s / 4294967296; }
  // phần "biết đánh" của mức Vừa và Khó: đỡ thứ đã kịp nhìn thấy, đánh tiếp khi đối thủ choáng, chọn chiêu hợp tầm, tránh bẫy
  sharp(S, q, e, I, dx, dy, ad, gr, safe) {
    const lv = this.lv, b = q.b, p = b.p[P], h = b.p[N], a = e.b.act, busy = b.act || b.stun > 0, hard = lv > 1; if (this.sk > 0) this.sk--; if (this.cb > 0) this.cb--;
    let danger = 0; for (const o of S.o) if (o.ow !== q.i && o !== this.ob && o.t >= RT[lv] && o.vx !== undefined) { const v = o.vx * o.vx + o.vy * o.vy; if (v < 16) continue; const X = o.x - h.x, Y = o.y - h.y - 20, u = -(X * o.vx + Y * o.vy) / v; if (u > 0 && u < 15 && Math.abs(X + o.vx * u) + Math.abs(Y + o.vy * u) < 120) { this.ob = o; danger = 1; break; } }
    if (a && a !== this.ac && (a.n === 'tap' || a.n === 'strong') && a.t >= RT[lv] - 5 && ad < 270 && Math.abs(dy) < 200) { this.ac = a; danger = 2; }
    if (danger && this.r() < (hard ? 0.7 : 0.32)) { if (q.ch === 3 && q.cd[1] === 0 && !busy) { I.s = 2; return; } if (q.ch === 1 && q.cd[2] === 0 && !busy) { I.s = 3; return; } if (gr) { this.dn = 14; this.hold = 0; this.up = 0; return; } }
    if (this.dn > 0 || I.s) return; const open = e.b.stun > 5 || a && a.t > (a.W || 0) + 11;
    if (open && ad < 225 && Math.abs(dy) < 170 && !busy && this.hold <= 0 && this.cb <= 0) { this.cb = hard ? 7 : 20; if (this.r() < (hard ? 0.9 : 0.5)) { const k = q.en >= 100 ? 4 : hard && this.r() < 0.45 ? GO[q.ch][0].find((z) => q.cd[z - 1] === 0) || 0 : 0; if (k) I.s = k; else this.hold = 3; this.mx = Math.sign(dx); return; } }
    if (this.sk <= 0 && !busy && this.hold <= 0) { this.sk = hard ? 12 : 34; if (this.r() < (hard ? 0.75 : 0.4)) { if (q.en >= 100 && ad < 640) { I.s = 4; return; } for (const k of GO[q.ch][ad < 260 ? 0 : 1]) { if (q.cd[k - 1]) continue; const l = Math.sqrt(dx * dx + dy * dy) + 1, go = RU[q.ch] ? RU[q.ch][k - 1](dx, dy, ad, e, S, a && ad < 260) : k === 2 ? ad < 620 : k === 1 ? ad < 460 && dy < 60 && safe(p.x + dx / l * 400) && safe(p.x + dx / l * 270) : q.ch === 7 ? ad < 640 : e.b.gr > 0 && ad < 560 && safe(e.b.p[P].x); if (go) { I.s = k; this.sk = hard ? 22 : 60; break; } } } }
    if (hard && gr && FAR[q.ch] && ad < FAR[q.ch] * 0.55 && !open && this.hold <= 0) { const s = -Math.sign(dx) || 1; if (safe(p.x + s * 170)) this.mx = s; }
    if (gr) for (const o of S.o) if (o.k === 'min' && o.ow !== q.i && o.on >= 0) { const X = o.x - p.x; if (Math.abs(X) < 190 && Math.abs(o.y - p.y) < 160 && X * this.mx > 0) { if (this.up <= 0) { this.up = 30; this.lvl = 0.5; } if (q.jc < 0.4 && Math.abs(X) < 150) this.mx = 0; break; } }
  }
  // tránh chiêu cuối: chạy vào chuồng trống, nhảy qua sóng số tam giác, nhảy khỏi chùm sáng. Mức Dễ không biết tránh
  ne(S, q, b, mx, gr) {
    const o = S.o.find((z) => z.ow !== this.i && (z.k === 'cag' || z.k === 'eur' || z.k === 'flt' || z.k === 'to' && z.st < 2)); if (!o || !this.lv) return mx; if (this.uo !== o || o.k === 'cag' && this.ur !== o.r) { this.uo = o; this.ur = o.r; this.ud = this.r() < (this.lv > 1 ? 0.62 : 0.35) ? 1 : 0; } if (!this.ud) return mx;
    if (o.k === 'cag') { if (o.r < 0) return mx; const X = o.x + (o.safe - 1.5) * CG.w - b.x; this.hold = 0; this.dn = 0; return Math.abs(X) > 45 ? Math.sign(X) : 0; }
    if (o.k === 'to') { const X = b.x - o.x; if (o.t < 13 || Math.abs(X) > 135) return mx; this.hold = 0; this.dn = 0; return X < 0 ? -1 : 1; }
    if (o.k === 'eur') { if (gr && this.up <= 0 && o.K.some((c) => c.t < 3 && Math.abs(c.x - b.x) < 330 && Math.abs(c.x - b.x) > 60)) { this.up = 22; this.lvl = 0.45; } return mx; }
    if (gr && this.up <= 0 && o.t > FL.on - 6) { this.up = 30; this.lvl = 0.8; } return mx || (b.x > o.x ? 1 : -1);
  }
  input(S) {
    const I = this.I, q = S.p[this.i], e = S.p[1 - this.i], b = q.b.p[P], lv = this.lv, dc = lv < 2 && S.o.find((o) => o.k === 'dec' && o.ow !== this.i), t = dc || e.b.p[P]; this.t++; I.s = 0; I.ax = I.ay = 0; if (S.ph !== 1) { I.x = I.y = I.hit = 0; return I; }
    const vx = b.vx, gr = q.b.gr > 0, look = b.x + vx * 14, safe = (x) => S.gy(x, b.y - 40) < 900; const dx = t.x - b.x, dy = t.y - b.y, ad = Math.abs(dx);
    // rơi ra ngoài: tìm bệ gần nhất mà về
    if (gr) { this.rec = 0; this.tg = -1; } else {
      const fut = (n) => S.gy(b.x + vx * n, b.y - 40) < 900; if (this.rec || !fut(6) || !fut(26)) { this.rec = 1;
        let B = null, bd = 1e9; for (const w of S.W) { const x = Math.max(w.x + w.vx * 20 - w.w / 2 + 70, Math.min(w.x + w.vx * 20 + w.w / 2 - 70, b.x)), up = b.y - w.y + 70, d = Math.abs(x - b.x - (this.tg < 0 ? vx * (b.vy < -4 ? 40 : 20) : 0)) + (up > 0 ? up * 1.8 : 0) + (up > (w.h > 70 ? 330 : 10) ? 1500 : 0) - (this.tg === w.i ? 420 : 0); if (d < bd) { bd = d; B = [x, w.y]; this.tn = w.i; } }
        this.tg = this.tn; const X = B[0] - b.x; I.x = X > 12 ? 127 : X < -12 ? -127 : vx > 2 ? -90 : vx < -2 ? 90 : 0; I.y = -100; I.hit = 0; this.hold = 0; const hi = b.y < B[1] - 260 && Math.abs(X) < 200; if (q.hu || hi) I.y = hi ? 0 : -50; else if (q.aj < 3 && (b.vy > 3 && b.y > B[1] - 200 || q.jc > 0)) { I.y = -127; I.x = Math.round(I.x * 0.85); return I; }
        if (b.vy > 3 && Math.abs(X) > 40 && b.y > B[1] - 110) { const k = (RC[q.ch] || []).find((z) => q.cd[z - 1] === 0) || 0; if (k) { I.s = k; if (q.ch === 1 || q.ch === 2) return I; const Y = B[1] - 230 - b.y, l = Math.sqrt(X * X + Y * Y) + 1; I.ax = Math.round(X / l * 127); I.ay = Math.round(Y / l * 127); } } return I;
      }
    }
    if (--this.think <= 0) {
      this.think = [26, 13, 7][lv] + (this.r() * 10 | 0); const a = this.r(); this.mx = ad > 210 ? Math.sign(dx) : ad < 95 && a < 0.4 ? -Math.sign(dx) : a < 0.7 ? Math.sign(dx) * 0.8 : 0; if (!(this.up > 0 && q.jc > 0)) { this.up = dy < -130 && a < 0.8 ? 38 : a < [0.08, 0.13, 0.16][lv] ? 36 : 0; this.lvl = dy < -130 ? Math.min(1, (90 - dy) / 640) : 0.15 + a * 2; } this.dn = 0; this.off = 0; if (dy > 170 && gr && a < 0.7) { const w = S.W[q.b.on]; if (w && w.slab) this.off = b.x - w.x > 0 ? 1 : -1; } const thr = e.b.act && (e.b.act.n === 'tap' || e.b.act.n === 'strong') && ad < 260; if (thr && this.r() < [0.1, 0.3, 0.5][lv]) this.dn = 16;
      if (this.hold <= 0 && !this.dn) { const z = this.r(); if (q.en >= 100 && z < [0.25, 0.5, 0.8][lv] && ad < 700) I.s = 4; else if (NR[q.ch] && ad < 215 && Math.abs(dy) < 180 && z > [0.93, 0.86, 0.76][lv] && NR[q.ch].some((k) => q.cd[k - 1] === 0 && RU[q.ch][k - 1](dx, dy, ad, e, S, thr) && (I.s = k))) { /* sát người thì xen chiêu */ } else if (ad < 215 && Math.abs(dy) < 150) { if (z < [0.45, 0.65, 0.8][lv]) this.hold = z < 0.2 ? 24 + (this.r() * 26 | 0) : 3; } else if (z < [0.16, 0.36, 0.55][lv]) { const k = 1 + (this.r() * 3 | 0); if (q.cd[k - 1] === 0 && ad < (RU[q.ch] ? 1000 : [500, 620, 700][k - 1])) { const l = Math.sqrt(dx * dx + dy * dy) + 1, L = 400; if (RU[q.ch]) { if (RU[q.ch][k - 1](dx, dy, ad, e, S, thr)) I.s = k; } else if (k === 2 || (k === 3 && (q.ch === 7 || (e.b.gr > 0 && ad < 560 && safe(t.x)))) || k === 1 && (safe(b.x + dx / l * L) && safe(b.x + dx / l * (L - 130)) && dy < 60 && Math.abs(vx) < 9)) I.s = k; } } }
    }
    if (lv > 0) this.sharp(S, q, e, I, dx, dy, ad, gr, safe);
    if (q.ch === 6 && lv > 0 && S.o.some((o) => o.k === 'cry' && o.ow === this.i)) { this.hold = 0; if (I.s === 4) I.s = 0; if (ad > 130) this.mx = Math.sign(dx); }   // đang hét thì đừng đánh, đánh là nín
    if (lv > 1 && e.b.stun > 3 && q.b.stun <= 0 && S.o.some((o) => o.tu === 4 && o.ow === this.i)) { this.dn = 0; this.mx = ad > 95 ? Math.sign(dx) : 0; if (!q.b.act && this.hold <= 0 && ad < 200 && Math.abs(dy) < 170) this.hold = 3; }   // chiêu cuối đang khống chế đối thủ thì chạy vào đánh dồn
    if (gr && Math.abs(this.mx) > 0.3 && Math.abs(vx) < 1.2 && !q.b.act && ad > 110) { if (++this.bk > 16) { this.bk = 0; this.up = 40; this.lvl = 0.7; } } else this.bk = 0;   // bị cột hay tường chắn thì nhảy qua
    if (this.hold > 0) { this.hold--; I.hit = this.hold > 0 ? 1 : 0; } else I.hit = 0;
    let mx = this.mx; if (gr && mx && !safe(b.x + Math.sign(mx) * 90 + vx * 8)) { let ok = 0; for (let k = 2; k < 6; k++) if (safe(b.x + Math.sign(mx) * 90 * k)) { ok = 1; break; } if (ok && this.up <= 0 && this.r() < 0.12) this.up = 40; if (ok && this.up > 0) this.lvl = 0.6; if (ok && (this.up <= 0 || q.jc < 0.8)) mx = safe(look) ? 0 : -Math.sign(vx); else if (!ok || this.up <= 0) mx = safe(look) ? 0 : -Math.sign(vx) * 1; }
    mx = this.ne(S, q, b, mx, gr);
    if (q.jc > 0 && this.dn <= 0) this.up = q.jc >= this.lvl && gr ? 0 : Math.max(this.up, 2);
    I.x = Math.round(mx * 110); I.y = this.up > 0 ? -127 : this.dn > 0 ? 100 : 0; if (!gr) I.y = dy > 130 ? 70 : dy < -230 && lv > 0 && q.aj < 1 && !q.hu && b.vy > 0 && safe(look) || q.jc > 0 ? -127 : dy < -60 || q.b.wt > 0 ? -58 : 0; else if (this.off) { I.x = this.off * 110; I.y = 0; } if (this.up > 0) this.up--; if (this.dn > 0) { this.dn--; if (this.dn > 4) I.x = 0; } return I;
  }
}
