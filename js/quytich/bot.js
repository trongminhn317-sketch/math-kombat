// Máy: bấm đúng những nút người bấm. lv 0 dễ, 1 vừa, 2 khó.
import { P, N, blank } from './sim.js';
export class Bot {
  constructor(i, lv = 1, seed = 7) { this.i = i; this.lv = lv; this.s = seed >>> 0 || 1; this.I = blank(); this.t = 0; this.think = 0; this.tg = -1; this.rec = 0; this.hold = 0; this.mx = 0; this.up = 0; this.dn = 0; this.lvl = 1; this.off = 0; }
  r() { this.s = (Math.imul(this.s, 1664525) + 1013904223) >>> 0; return this.s / 4294967296; }
  input(S) {
    const I = this.I, q = S.p[this.i], e = S.p[1 - this.i], b = q.b.p[P], t = e.b.p[P], lv = this.lv; this.t++; I.s = 0; I.ax = I.ay = 0; if (S.ph !== 1) { I.x = I.y = I.hit = 0; return I; }
    const vx = b.vx, gr = q.b.gr > 0, look = b.x + vx * 14, safe = (x) => S.gy(x, b.y - 40) < 900; const dx = t.x - b.x, dy = t.y - b.y, ad = Math.abs(dx);
    // rơi ra ngoài: tìm bệ gần nhất mà về
    if (gr) { this.rec = 0; this.tg = -1; } else {
      const fut = (n) => S.gy(b.x + vx * n, b.y - 40) < 900; if (this.rec || !fut(6) || !fut(26)) { this.rec = 1;
        let B = null, bd = 1e9; for (const w of S.W) { const x = Math.max(w.x + w.vx * 20 - w.w / 2 + 70, Math.min(w.x + w.vx * 20 + w.w / 2 - 70, b.x)), up = b.y - w.y + 70, d = Math.abs(x - b.x - (this.tg < 0 ? vx * (b.vy < -4 ? 40 : 20) : 0)) + (up > 0 ? up * 1.8 : 0) + (up > (w.h > 70 ? 330 : 10) ? 1500 : 0) - (this.tg === w.i ? 420 : 0); if (d < bd) { bd = d; B = [x, w.y]; this.tn = w.i; } }
        this.tg = this.tn; const X = B[0] - b.x; I.x = X > 12 ? 127 : X < -12 ? -127 : vx > 2 ? -90 : vx < -2 ? 90 : 0; I.y = -100; I.hit = 0; this.hold = 0; const hi = b.y < B[1] - 260 && Math.abs(X) < 200; if (q.hu || hi) I.y = hi ? 0 : -50; else if (q.aj < 3 && (b.vy > 3 && b.y > B[1] - 200 || q.jc > 0)) { I.y = -127; I.x = Math.round(I.x * 0.85); return I; }
        if (b.vy > 3 && Math.abs(X) > 40 && b.y > B[1] - 110) { const k = q.cd[0] === 0 ? 1 : q.cd[2] === 0 && q.ch === 0 ? 3 : 0; if (k) { I.s = k; const Y = B[1] - 230 - b.y, l = Math.sqrt(X * X + Y * Y) + 1; I.ax = Math.round(X / l * 127); I.ay = Math.round(Y / l * 127); } } return I;
      }
    }
    if (--this.think <= 0) {
      this.think = [26, 15, 9][lv] + (this.r() * 10 | 0); const a = this.r(); this.mx = ad > 210 ? Math.sign(dx) : ad < 95 && a < 0.4 ? -Math.sign(dx) : a < 0.7 ? Math.sign(dx) * 0.8 : 0; if (!(this.up > 0 && q.jc > 0)) { this.up = dy < -130 && a < 0.8 ? 38 : a < [0.08, 0.13, 0.16][lv] ? 36 : 0; this.lvl = dy < -130 ? Math.min(1, (90 - dy) / 640) : 0.15 + a * 2; } this.dn = 0; this.off = 0; if (dy > 170 && gr && a < 0.7) { const w = S.W[q.b.on]; if (w && w.slab) this.off = b.x - w.x > 0 ? 1 : -1; } const thr = e.b.act && (e.b.act.n === 'tap' || e.b.act.n === 'strong') && ad < 260; if (thr && this.r() < [0.1, 0.3, 0.5][lv]) this.dn = 16;
      if (this.hold <= 0 && !this.dn) { const z = this.r(); if (q.en >= 100 && z < [0.25, 0.5, 0.8][lv] && ad < 700) I.s = 4; else if (ad < 215 && Math.abs(dy) < 150) { if (z < [0.45, 0.65, 0.8][lv]) this.hold = z < 0.2 ? 24 + (this.r() * 26 | 0) : 3; } else if (z < [0.16, 0.36, 0.55][lv]) { const k = 1 + (this.r() * 3 | 0); if (q.cd[k - 1] === 0 && ad < [500, 620, 700][k - 1] ) { const l = Math.sqrt(dx * dx + dy * dy) + 1, L = 400; if (k === 2 || (k === 3 && (q.ch === 1 || (e.b.gr > 0 && ad < 560 && safe(t.x)))) || k === 1 && (safe(b.x + dx / l * L) && safe(b.x + dx / l * (L - 130)) && dy < 60 && Math.abs(vx) < 9)) I.s = k; } } }
    }
    if (this.hold > 0) { this.hold--; I.hit = this.hold > 0 ? 1 : 0; } else I.hit = 0;
    let mx = this.mx; if (gr && mx && !safe(b.x + Math.sign(mx) * 90 + vx * 8)) { let ok = 0; for (let k = 2; k < 6; k++) if (safe(b.x + Math.sign(mx) * 90 * k)) { ok = 1; break; } if (ok && this.up <= 0 && this.r() < 0.12) this.up = 40; if (ok && this.up > 0) this.lvl = 0.6; if (ok && (this.up <= 0 || q.jc < 0.8)) mx = safe(look) ? 0 : -Math.sign(vx); else if (!ok || this.up <= 0) mx = safe(look) ? 0 : -Math.sign(vx) * 1; }
    if (q.jc > 0 && this.dn <= 0) this.up = q.jc >= this.lvl && gr ? 0 : Math.max(this.up, 2);
    I.x = Math.round(mx * 110); I.y = this.up > 0 ? -127 : this.dn > 0 ? 100 : 0; if (!gr) I.y = dy > 130 ? 70 : dy < -230 && lv > 0 && q.aj < 1 && !q.hu && b.vy > 0 && safe(look) || q.jc > 0 ? -127 : dy < -60 || q.b.wt > 0 ? -58 : 0; else if (this.off) { I.x = this.off * 110; I.y = 0; } if (this.up > 0) this.up--; if (this.dn > 0) { this.dn--; if (this.dn > 4) I.x = 0; } return I;
  }
}
