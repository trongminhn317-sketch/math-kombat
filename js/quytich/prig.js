// Bộ xương giấy đọc vị trí từ vật lý: các mảnh giấy của game gắn vào 14 chấm của người lắc lư.
import { Rig } from '../gfx/rig.js';
import { EYE } from '../gfx/art/chars.js';
import { P, N, H, KF, FF, KB, FB, EF, HF, EB, HB, T, C, Q } from './phys.js';
const HPI = Math.PI / 2, cl = (v, a, b) => (v < a ? a : v > b ? b : v);
export class PRig extends Rig {
  // pts: [x0, y0, x1, y1…] thế giới; f: hướng mặt; gy: mặt bệ dưới chân (1e9 nếu ở trên không)
  pose(pts, f, gy, dt) {
    const K = this.sk, c = this.ch, X = pts[2 * P], Y = pts[2 * P + 1] + K.hip * this.scale, Z = this.scale, L = (i) => [(pts[2 * i] - X) * f / Z, (pts[2 * i + 1] - Y - 9) / Z]; this.X = X; this.Y = Y; this.n = 0;
    const p = L(P), n = L(N), h = L(H), ta = Math.atan2(n[0] - p[0], p[1] - n[1]), ct = Math.cos(ta), sn = Math.sin(ta), hx = p[0], hy = p[1], at = (x, y) => [hx + x * ct - y * sn, hy + x * sn + y * ct];
    const [sfx, sfy] = at(K.sf[0], K.sf[1]), [sbx, sby] = at(K.sb[0], K.sb[1]), [nx, ny] = at(2, -K.T); this.chest = at(6, -K.T * 0.62);
    const ct0 = L(C), dang = (ax, ay, b) => Math.atan2(-(b[0] - ax), b[1] - ay);
    if (c === 0) { const [cx, cy] = at(-6, -K.T + 4), v = [ct0[0] - cx, ct0[1] - cy]; if (v[0] > 0) { const q = Math.hypot(...v); v[0] = Math.min(v[0], q * 0.25); v[1] = (v[1] < 0 ? -1 : 1) * Math.sqrt(q * q - v[0] * v[0]); } const l = Math.hypot(...v) || 1, ux = v[0] / l, uy = v[1] / l, z = Math.max(1, 128 / l), ex = cx + v[0] * z, ey = cy + v[1] * z; this.cape = [cx, cy]; this.cpt = [ex - uy * 40 - ux * 8, ey + ux * 40 - uy * 8, ex + uy * 38, ey - ux * 38]; }
    if (c === 1) { const [cx, cy] = at(-20, -K.T * 0.46), s = this.cs || 1, w = cl(dang(n[0], n[1], ct0), -1, 1) * 10; this.part('cl0', cx + w * 0.4, cy + 4, 0, s, s); this.part('cl1', cx + w * 0.7, cy + 3, this.spin, s, s); this.part('cl2', cx + w, cy + 2, 0, s, s); this.cloak = [cx, cy, 76 * s]; }
    if (c === 4) { const [cx, cy] = at(-40, -K.T * 0.5); this.part('cab', cx, cy, ta * 0.9 + cl(dang(n[0], n[1], ct0) * 0.12, -0.2, 0.2)); this.cab = [cx, cy]; }
    if (c === 7 || c === 5) { const [cx, cy] = at(-2, c === 7 ? -8 : -2); this.part('skb', cx, cy, cl(dang(n[0], n[1], ct0) * 0.7 + ta * 0.2, -1.6, 1.6)); }
    // chi: đi theo khớp vật lý, dài ngắn theo hình vẽ
    const chain = (sx, sy, j, e, l1, l2) => { const a = L(j), b = L(e), a1 = Math.atan2(a[1] - sy, a[0] - sx), s1 = cl(Math.hypot(a[0] - sx, a[1] - sy) / l1, 0.82, 1.12), ex = sx + Math.cos(a1) * l1 * s1, ey = sy + Math.sin(a1) * l1 * s1, a2 = Math.atan2(b[1] - ey, b[0] - ex), s2 = cl(Math.hypot(b[0] - ex, b[1] - ey) / l2, 0.82, 1.14); return { r1: a1 - HPI, r2: a2 - HPI, s1, s2, ex, ey, hx: ex + Math.cos(a2) * l2 * s2, hy: ey + Math.sin(a2) * l2 * s2 }; };
    const ba = chain(sbx, sby, EB, HB, K.a1, K.a2); this.back = [ba.hx, ba.hy]; this.part('arm1b', sbx, sby, ba.r1, 1, ba.s1); this.part('arm2b', ba.ex, ba.ey, ba.r2, 1, ba.s2); if (c === 5 && !this.noq) this.part('prop2', ba.hx, ba.hy, 0.35 + ta); if (c === 4 && this.dove !== 0) this.dovePart(ba.hx, ba.hy);
    const leg = (dx, j, e, a, b, key) => { const [qx, qy] = at(dx, 0), g = chain(qx, qy, j, e, K.l1, K.l2), wy = pts[2 * e + 1], up = wy > gy - 16 ? 0 : cl(g.r2 * 0.75 + 0.3, -1.4, 1.6); this[key] = (this[key] ?? 0) + (up - (this[key] ?? 0)) * Math.min(1, 0.4 * dt); this.part(a, qx, qy, g.r1, 1, g.s1); this.part(b, g.ex, g.ey, g.r2, 1, g.s2); this.part('foot', g.hx, g.hy, this[key], 1, 1, key === 'fb' ? 1 : 0); };
    leg(-K.hw, KB, FB, 'leg1b', 'leg2b', 'fb'); leg(K.hw, KF, FF, 'leg1', 'leg2', 'ff');
    const hr = cl(Math.atan2(h[0] - n[0], n[1] - h[1]), ta - 0.95, ta + 0.95), co = Math.cos(hr), si = Math.sin(hr), ex = nx + 2 * co - K.headY * si, ey = ny + 2 * si + K.headY * co;
    if (c === 2) { const w = cl(dang(n[0], n[1], ct0) * 0.5 + ta * 0.3, -1.1, 1.1); this.part('skb', hx - 2, hy - 2, w + 0.03, 1, 1); this.part('skf', hx + 2, hy - 2, w * 0.6, 1, 1); }
    if (c === 7 || c === 5) this.part('hb', ex, ey, cl(dang(h[0], h[1], L(Q)) * 0.6 + hr * 0.4, -1.5, 1.5));
    this.part('body', hx, hy, ta); if (c === 7 || c === 5 || c === 3) this.part('collar', nx, ny + 10, ta); this.part('head', ex, ey, hr); this.headAt = [ex, ey];
    if ((this.blink -= dt) < -7) this.blink = 90 + Math.random() * 160; const E = EYE[c]; this.part('eye' + (this.ex === 0 && this.blink < 0 ? 4 : this.ex), ex + E[0] * co - E[1] * si, ey + E[0] * si + E[1] * co, hr, 1, 1, 2); if (c === 4 || c === 6 && this.suit) this.part('gls', ex + E[0] * co - E[1] * si, ey + E[0] * si + E[1] * co, hr, 1, 1, 2); if (c === 6) this.part('hair', ex, ey, hr);
    const fa = chain(sfx, sfy, EF, HF, K.a1, K.a2), hf = L(HF), t = L(T); this.hand = [fa.hx, fa.hy]; const wa = Math.atan2(t[1] - hf[1], t[0] - hf[0]), hX = fa.hx, hY = fa.hy, cw = Math.cos(wa), sw = Math.sin(wa); let l = 12;
    if (c === 0) { this.part('prop', hX, hY, wa - Math.atan2(12, 64)); l = 65; } else if (c === 1 || c === 7) { this.part('prop', hX, hY, wa - Math.atan2(-98, 16)); l = 99; }
    else if (c === 2) { const M = 60; for (let i = 2; i >= 0; i--) { const o = 14 + M * i / 3; this.part('prop2', hX + cw * o, hY + sw * o, wa, (M / 3 + 16) / 56, 1 - i * 0.14); } this.part('prop3', hX + cw * (28 + M), hY + sw * (28 + M), wa); this.part('prop', hX, hY, wa); l = 42 + M; }
    else if (c === 5 && !this.fin) { this.part('prop', hX, hY, wa); l = 62; } else if (c === 6 && this.phone) this.part('prop', hX + 14, hY + 2, 0, this.phone, this.phone);
    this.tip = [hX + cw * l, hY + sw * l]; this.part('arm1', sfx, sfy, fa.r1, 1, fa.s1); this.part('arm2', fa.ex, fa.ey, fa.r2, 1, fa.s2); this.spin += dt * 0.012; if (Z !== 1) for (const k of ['hand', 'back', 'tip', 'headAt', 'chest']) this[k] = this[k].map((v) => v * Z);
  }
  // điểm trên người, tọa độ thế giới
  w(p, f) { p ||= [0, -70]; return [this.X + p[0] * f, this.Y + p[1]]; }
}
