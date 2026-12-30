// Vật lý người giấy: chấm nối bằng thanh, cơ kéo về tư thế. Chỉ dùng + - * / và căn, sin tự tính, nên máy nào cũng ra cùng kết quả.
export const P = 0, N = 1, H = 2, KF = 3, FF = 4, KB = 5, FB = 6, EF = 7, HF = 8, EB = 9, HB = 10, T = 11, C = 12, Q = 13, NP = 14;
const PI = 3.141592653589793;
export function sn(a) { a -= 2 * PI * Math.floor((a + PI) / (2 * PI)); if (a > PI / 2) a = PI - a; else if (a < -PI / 2) a = -PI - a; const q = a * a; return a * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72)))); }
export const cs = (a) => sn(a + PI / 2);
export const len = (x, y) => Math.sqrt(x * x + y * y);
// đo từ video người chơi quay (thân người cao 52 đơn vị ở đó, khoảng 250 ở đây): rơi chậm, cần đẩy hướng nào thì trôi dần hướng ấy
export const G = 0.62, GR = 0.25, GF = 0.29, GL = 0.2;   // G: đồ vật; GR: lúc đang lên; GF: lúc đang xuống; GL: người mềm oặt vì trúng đòn
export const TX = 0.24, TV = 11, TU = 0.035, TD = 0.17;   // cần đẩy ngang (tới TV thì thôi đẩy, để lái gắt mà không trôi vèo), giữ lên (rơi chậm lại), kéo xuống (rơi nhanh)
const IW = [0.3, 0.42, 0.7, 1, 1, 1, 1, 1.5, 1.5, 1.5, 1.5, 1.5, 2.6, 4];
// thanh: đầu, cuối, tên góc, sức cơ
const BONES = [[P, N, 'to', 0.22], [N, H, 'hd', 0.2], [P, KF, 't1', 0.2], [KF, FF, 's1', 0.2], [P, KB, 't2', 0.2], [KB, FB, 's2', 0.2], [N, EF, 'u1', 0.2], [EF, HF, 'r1', 0.2], [N, EB, 'u2', 0.13], [EB, HB, 'r2', 0.13], [HF, T, 'ca', 0.16], [P, C, 'cl', 0.012], [H, Q, 'qu', 0.02]];
export const LENS = [   // Pythagoras, Euler, Gauss, Cauchy, Dirichlet, Fermat, Duck Sin, Lagrange
  [82, 42, 47, 45, 47, 45, 44, 38, 44, 38, 66, 96, 30], [88, 42, 51, 48, 51, 48, 43, 40, 43, 40, 90, 78, 40], [94, 42, 63, 62, 63, 62, 49, 46, 49, 46, 104, 78, 40], [90, 42, 51, 48, 51, 48, 47, 40, 47, 40, 30, 78, 40],
  [88, 42, 52, 49, 52, 49, 45, 42, 45, 42, 34, 78, 40], [90, 42, 53, 50, 53, 50, 45, 41, 45, 41, 52, 78, 40], [64, 40, 39, 38, 39, 38, 34, 32, 34, 32, 26, 78, 40], [90, 42, 55, 51, 55, 51, 46, 42, 46, 42, 98, 78, 40]];
const IDLE = { to: PI, hd: PI, t1: 0.34, s1: -0.06, t2: -0.16, s2: -0.5, u1: 0.35, r1: 1.75, u2: -0.25, r2: 0.9, ca: 2.35, cl: -0.1, qu: -0.25 };
// góc tay của một hướng: 0 là xuống, PI là lên, dương là phía trước
export function angD(dx, dy) { const l = len(dx, dy) || 1, s = dx / l, c = dy / l; let a = 0, b = PI; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (cs(m) > c) a = m; else b = m; } return s < 0 ? -(a + b) / 2 : (a + b) / 2; }
export class Body {
  constructor(kind, x, f, y = 0) {
    this.kind = kind; this.L = LENS[kind]; this.f = f; this.p = []; this.tone = 1; this.stun = 0; this.pose = { ...IDLE }; this.drive = 0; this.ph = 0; this.act = null; this.t = 0; this.gr = 0; this.gy = y; this.gvx = 0; this.gvy = 0; this.on = -1; this.crouch = 0; this.ph2 = 0; this.path = 0; this.float = 0; this.drop = 0; this.air = 0; this.dv = 0; this.sy = y; this.gr0 = 0; this.fly = 0; this.leg = 0; this.edge = 0; this.wh = 0; this.ix = 0; this.iy = 0; this.wn = 0; this.wt = 0; this.aim = 0; this.aimA = 0; this.top = 0; this.stand = this.L[2] + this.L[3] - 6;
    const at = [[0, -this.stand]]; for (let i = 0; i < BONES.length; i++) { const [a, b, k] = BONES[i], l = this.L[i], s = IDLE[k]; at[b] = [at[a][0] + sn(s) * f * l, at[a][1] + cs(s) * l]; }
    for (let i = 0; i < NP; i++) this.p.push({ x: x + at[i][0], y: y + at[i][1], vx: 0, vy: 0, ox: 0, oy: 0 });
  }
  spin(w) { const c = this.p[P]; for (const q of this.p) { q.vx -= w * (q.y - c.y); q.vy += w * (q.x - c.x); } }   // trúng đòn nặng: người mềm ra và lật
  push(vx, vy, i0 = -1, extra = 0) { for (let i = 0; i < NP; i++) { const q = this.p[i], k = i === i0 ? 1 + extra : 1; q.vx += vx * k; q.vy += vy * k; } }
  slow(k) { for (const q of this.p) { q.vx *= k; q.vy *= k; } }
  setv(vx, vy, k = 1) { for (const q of this.p) { q.vx += (vx - q.vx) * k; q.vy += (vy - q.vy) * k; } }
  move(dx, dy) { for (const q of this.p) { q.x += dx; q.y += dy; } }
  poseNow() {
    const w = { ...IDLE }, o = this.p, a = this.act, air = this.gr <= 0, b = sn(this.t * 0.07) * 0.05, rv = this.drive * this.f;
    w.u1 += b; w.r1 += b * 1.6; w.ca += b * 2; w.u2 -= b;
    // trên không: chân trước chân sau xoạc theo nhịp bay, đổi chân mỗi lần nhảy, người đổ theo hướng bay, tay văng ngược đà
    if (air) { const v = Math.max(-1, Math.min(1, o[P].vy / 9)), u = (1 - v) / 2, n = 1 - u, z = sn(this.fly * 0.095), fx = Math.max(-1, Math.min(1, (o[P].vx - this.gvx) * this.f / 8)), A = 0.95 * u + 0.62 * n + 0.22 * z, Ak = -0.75 * u - 0.1 * n, B = -0.3 * u - 0.72 * n - 0.26 * z, Bk = -1.35 * u - 0.95 * n; if (this.leg) { w.t1 = A; w.s1 = Ak; w.t2 = B; w.s2 = Bk; } else { w.t2 = A - 0.1; w.s2 = Ak; w.t1 = B + 0.1; w.s1 = Bk; } w.u2 = -0.7 * u - 2.2 * n - 0.3 * z; w.r2 = -0.3 * u - 2.5 * n - 0.5 * z; w.u1 += 0.35 * n + 0.2 * z; w.to = PI - 0.08 - 0.42 * fx + 0.13 * z * (this.leg ? 1 : -1); }
    else if (Math.abs(this.drive) > 0.5) { const s = sn(this.ph), c = cs(this.ph), d = rv < 0 ? -1 : 1, m = Math.min(1, Math.abs(this.drive) / 6); w.t1 = 0.12 + 0.66 * s * d * m; w.s1 = w.t1 - 0.12 - 0.95 * Math.max(0, c) * m; w.t2 = 0.12 - 0.66 * s * d * m; w.s2 = w.t2 - 0.12 - 0.95 * Math.max(0, -c) * m; w.to = PI - 0.17 * d * m; w.u2 = -0.1 + 0.6 * s; w.r2 = w.u2 + 0.8; }
    if (this.crouch > 0.05 && !air) { const c = this.crouch; w.t1 += (1.15 - w.t1) * c; w.s1 += (-0.35 - w.s1) * c; w.t2 += (0.25 - w.t2) * c; w.s2 += (-1.25 - w.s2) * c; w.to += -0.22 * c; }
    if (this.guard) { w.u1 = 1.2; w.r1 = 2.5; w.ca = 3.0; w.u2 = 1.0; w.r2 = 2.4; }
    w.kr = 0.24; w.str = 1;
    if (!a && !this.guard && this.aim > 0.02) { const k = this.aim, z = this.aimA; w.u1 += (z - 0.12 - w.u1) * k; w.r1 += (z + 0.1 - w.r1) * k; w.ca += (z - w.ca) * k * 0.92; }   // tay và vũ khí chỉ theo cần
    if (a) {
      const t = a.t; if (a.n === 'tap' || a.n === 'strong') {
        const z = a.an ?? 1.05; if (t < a.W) { w.u1 = z + 1.65; w.r1 = z + 2.6; w.ca = z + 3.4; w.to = PI + 0.2; w.kr = 0.32; w.u2 = 0.9; w.r2 = 1.4; if (!air && Math.abs(this.drive) < 1) { w.t1 = 0.5; w.s1 = 0.1; w.t2 = -0.05; w.s2 = -0.75; } }
        else if (t < a.W + 13) { w.u1 = z; w.r1 = z + 0.02; w.ca = z - 0.04; w.to = PI - 0.42 * Math.max(0.1, sn(z)); w.kr = 0.45; w.str = 2.3; w.u2 = -1.1; w.r2 = -0.6; if (!air) { w.t1 = 0.75; w.s1 = -0.02; w.t2 = -0.55; w.s2 = -0.8; } }
        else w.kr = 0.18;
      } else if (a.n === 'cast' || a.n === 'dash' || a.n === 'punch') { const A = a.an ?? 1.7; w.u1 = A; w.r1 = A; w.ca = A; w.str = 1.7; w.kr = 0.4; w.to = PI - 0.12; w.u2 = -0.9; w.r2 = -0.2; if (a.n === 'dash') { w.t1 = -0.5; w.s1 = -0.7; w.t2 = -0.9; w.s2 = -1.2; w.to = PI - 0.55; } }
      else if (a.n === 'stance') { w.u1 = 1.15; w.r1 = 2.4; w.ca = 2.9; w.u2 = 0.95; w.r2 = 2.3; w.str = 1.5; if (!air) { w.t1 = 0.7; w.s1 = 0; w.t2 = -0.45; w.s2 = -0.7; } }
      else if (a.n === 'raise') { w.u1 = 2.75; w.r1 = 2.95; w.ca = 3.1; w.str = 1.6; w.to = PI + 0.05; w.u2 = -0.8; w.r2 = -0.2; }
      else if (a.n === 'win') { const s = sn(this.t * 0.2); w.u1 = 2.5; w.r1 = 2.8 + s * 0.25; w.ca = 3.1 + s * 0.3; w.u2 = -0.7; w.r2 = 0.7; }
    }
    if (this.float) { w.t1 = 0.5 + b * 3; w.s1 = -0.4; w.t2 = -0.4; w.s2 = -0.9 - b * 4; w.u1 = 1.9; w.r1 = 2.3; w.u2 = -1.9; w.r2 = -2.4; w.ca = 1.2; }
    return w;
  }
  // bám mép và lách mép (như trong video): người kề hông bệ mà cần đẩy vào thì trườn lên mặt bệ; đội đầu gần mép dưới thì trượt ra ngoài mép
  climb(W) {
    const o = this.p, pe = o[P], h = o[H]; if (this.iy > 0.35 || this.stun > 0) return;
    for (const q of W) {
      const hw = q.w / 2, ax = pe.x - q.x, s = ax < 0 ? -1 : 1, d = Math.abs(ax) - hw; if (d > 70 || d < -130) continue;
      if (d > -12 && this.ix * s < -0.25 && pe.y > q.y - 74 && pe.y < q.y + 165) { const a = pe.vy - q.vy > -10 ? (-10 - pe.vy + q.vy) * 0.3 : 0, b = pe.y < q.y - 20 ? -s * 0.5 : 0; for (const z of o) { z.vy += a; z.vx += b; } return; }
      const bot = q.y + q.h; if (d < 30 && this.ix * s > -0.3 && h.y > bot && h.y < bot + 44 && (this.iy < -0.3 || this.ix * s > 0)) { for (const z of o) z.vx += s * (Math.abs(pe.vx) < 9 ? 0.8 : 0); return; }
    }
  }
  // W: danh sách bệ {x, y, w, h, vx, vy, thin}
  step(W) {
    const o = this.p, f = this.f, pe = o[P], ne = o[N]; this.t++; if (this.wt > 0) this.wt--; if (this.act) this.act.t++; if (this.drop > 0) this.drop--;
    if (this.stun > 0) { this.stun--; this.tone += (0.04 - this.tone) * 0.5; } else this.tone = Math.min(1, this.tone + (this.gr > 0 ? 0.075 : 0.05));
    { const d = this.drive - this.dv, m = this.drive * this.dv < 0 ? 3.4 : this.drive ? 2.0 : 1.7; this.dv += d > m ? m : d < -m ? -m : d; }
    { const m = this.stun > 0 ? 0 : Math.min(1, len(this.ix, this.iy) * 1.3); this.aim += ((m > 0.35 ? 1 : 0) - this.aim) * 0.14; if (m > 0.35) { let z = angD(this.ix * f, this.iy); if (z < -1.2) z += 2 * PI; this.aimA += (z - this.aimA) * 0.2; } }
    const S = this.tone, w = this.poseNow(), ps = this.pose; for (const k in IDLE) ps[k] += (w[k] - ps[k]) * (k === 'cl' || k === 'qu' ? 1 : w.kr);
    if (this.gr > 0) { this.ph += f * (pe.vx - this.gvx) * 0.029; this.fly = 0; } else this.fly++;
    let ctl = 0; const g = this.float || this.path ? 0 : this.stun > 0 || S < 0.5 ? GL : pe.vy < 0 ? GR : GF; for (let i = 0; i < NP; i++) { const q = o[i]; q.ox = q.x; q.oy = q.y; q.vy += i >= C ? 0.3 : g; if (i >= C) { q.vx *= 0.94; q.vy *= 0.94; } }
    if (this.gr <= 0 && !this.path && !this.float) { const up = this.iy < 0 ? -this.iy : 0, dn = this.iy > 0 ? this.iy : 0, ay = (S > 0.5 ? (pe.vy > 0 ? -up * pe.vy * TU : 0) + dn * TD : 0) - pe.vy * 0.0038; for (const q of o) q.vy += ay; }
    for (let i = 0; i < BONES.length; i++) {
      const [a, b, k, m] = BONES[i], A = o[a], B = o[b], l = this.L[i], s = ps[k], soft = b >= C, str = soft ? m : m * S * (b === EF || b === HF || b === T ? w.str : 1), dx = A.x + sn(s) * f * l - B.x, dy = A.y + cs(s) * l - B.y, d = soft ? 0 : 0.3 * S, fx = str * dx - d * (B.vx - A.vx), fy = str * dy - d * (B.vy - A.vy), t = IW[a] + IW[b];
      B.vx += fx * IW[b] / t; B.vy += fy * IW[b] / t; if (!soft) { A.vx -= fx * IW[a] / t; A.vy -= fy * IW[a] / t; }
    }
    // đang đứng trên bệ nào
    let on = -1, gy = 1e9; for (let i = 0; i < W.length; i++) { const q = W[i]; if (q.thin && this.drop > 0) continue; const top = q.y; if (Math.abs(pe.x - q.x) < q.w / 2 + 10 && pe.y < top - 14 && top < gy && top - pe.y < this.stand + 26) { gy = top; on = i; } }
    const pl = on >= 0 ? W[on] : null, low = pl && (Math.max(o[FF].y, o[FB].y) > gy - 12 || pe.y > gy - 80), rv = pl ? pe.vy - pl.vy : 0;
    this.gr = pl && (low && rv > (this.gr > 0 ? -9 : -3) || this.gr > 1 && pe.y > gy - this.stand - 16 && rv > -3) ? 6 : Math.max(0, this.gr - 1);
    if (pl) { this.on = on; this.gy = gy; this.gvx = pl.vx; this.gvy = pl.vy; } else if (this.gr <= 0) this.on = -1;
    if (this.gr > 0 && pl && S > 0.12 && !this.path && !this.float) {
      const bob = Math.abs(this.drive) > 0.5 ? sn(this.ph * 2) * 5 : sn(this.t * 0.09) * 1.6, sy = (this.sy = Math.abs(gy - this.sy) > 90 || this.gr0 <= 0 ? gy : this.sy + Math.max(-8, Math.min(8, gy - this.sy))), Y = sy - this.stand + this.crouch * 40 + bob, k = S * S; pe.vy += ((Y - pe.y - 1.8) * 0.12 - (pe.vy - pl.vy) * 0.24) * k; ne.vy += ((Y - this.L[0] - ne.y) * 0.05 - (ne.vy - pl.vy) * 0.12) * k; pe.vy = Math.max(pe.vy, pl.vy - 9 * k - 1);
      ne.vx += ((pe.x + sn(ps.to) * f * this.L[0] - ne.x) * 0.045 - (ne.vx - pe.vx) * 0.1) * k; o[H].vx += (ne.x - o[H].x) * 0.02 * k;
      const dv = (this.dv + pl.vx - pe.vx) * 0.5 * k; for (let i = 0; i < C; i++) o[i].vx += dv; ctl = k;
    } else if (S > 0.5 && this.gr <= 0 && !this.path && !this.float) { const dv = this.ix ? (this.ix * pe.vx > TV * Math.abs(this.ix) ? 0 : this.ix * TX * (this.ix * pe.vx < 0 ? 1.8 : 1)) : -pe.vx * 0.022; for (const q of o) q.vx += dv; this.climb(W); }
    this.gr0 = this.gr;
    if (this.path) for (const q of o) { q.vx += (this.path[0] - q.vx) * 0.55; q.vy += (this.path[1] - q.vy) * 0.55; }
    if (this.float) { const cx = (pe.x + ne.x) / 2, cy = (pe.y + ne.y) / 2, k = this.float[2] ?? 0.02; for (const q of o) { q.vx += (this.float[0] - cx) * k - q.vx * 0.12; q.vy += (this.float[1] - cy) * k - q.vy * 0.12; } }
    for (const q of o) { const v = len(q.vx, q.vy); if (v > 62) { q.vx *= 62 / v; q.vy *= 62 / v; } q.x += q.vx; q.y += q.vy; }
    const above = W.map((q, j) => { const ins = Math.abs(pe.ox - q.x) < q.w / 2 + 12; return pe.oy < q.y - q.vy + (ins ? Math.min(60, q.h * 0.5) : -8) ? 1 : 0; }), fall = pe.vy > -2, pv = pe.vy, pvx = pe.vx; let pul = 0;
    for (let n = 0; n < 8; n++) {
      for (let i = 0; i < BONES.length; i++) { const a = BONES[i][0], b = BONES[i][1], A = o[a], B = o[b], dx = B.x - A.x, dy = B.y - A.y, d = len(dx, dy) || 0.01, wa = b >= C ? 0 : IW[a], e = (d - this.L[i]) / d / (wa + IW[b]); A.x += dx * e * wa; A.y += dy * e * wa; B.x -= dx * e * IW[b]; B.y -= dy * e * IW[b]; }
      { const A = o[P], B = o[H], dx = B.x - A.x, dy = B.y - A.y, d = len(dx, dy) || 0.01, m = this.L[0] + 14; if (d < m) { const e = (d - m) / d * 0.5; A.x += dx * e; A.y += dy * e; B.x -= dx * e; B.y -= dy * e; } }
      for (let j = 0; j < W.length; j++) {
        const q = W[j], hw = q.w / 2; if (Math.abs(pe.x - q.x) > hw + 260 || Math.abs(pe.y - q.y) > 420) continue;
        for (let i = 0; i < NP; i++) {
          const a = o[i], r = RAD[i], ax = a.x - q.x; if (Math.abs(ax) > hw + r * 0.5 || a.y < q.y - r) continue; const dp = a.y - q.y + r;   // lún bao nhiêu
          if (above[j]) {
            if (dp > 30 + r && !fall) continue; if (dp > 160) continue; const deep = dp > 2 + r && q.thin && S > 0.5 && this.gr > 0, lim = deep ? 1.1 : dp > 34 + r ? 12 : 99; a.y -= Math.min(dp, lim); if (q.thin && dp > 34 + r) pul = 1; if (deep || S > 0.5 && i !== FF && i !== FB && i !== P) continue;
            const k = i === FF || i === FB ? (Math.abs(this.drive) > 0.5 || Math.abs(this.dv) > 0.5 ? 0 : S < 0.3 ? 0.1 : 0.3) : 0.08; a.x -= (a.x - a.ox - q.vx) * k;
          } else if (!q.thin && a.y < q.y + q.h + r) {   // đâm vào hông hoặc đáy bệ dày
            const side = hw + r - Math.abs(ax), bot = q.y + q.h + r - a.y; if (i === T || i >= C) continue; const cx = Math.abs(ax) - hw, cy = a.y - q.y - q.h; if (cx > 0 && (cy > 0 || a.y < q.y)) { const vy = cy > 0 ? cy : a.y - q.y, d = len(cx, vy); if (d < r) { const e = (r - d) / (d || 1); a.x += (ax < 0 ? -1 : 1) * cx * e; a.y += vy * e; } continue; }   // góc bệ tròn nên trượt vòng qua, không vướng
            if (side < bot) { a.x += (ax < 0 ? -1 : 1) * Math.min(side, 14); if (q.h > 70 && i !== HF && i !== EF && i !== HB) { this.wn = ax < 0 ? -1 : 1; this.wt = 7; } } else a.y += Math.min(bot, 14);
          }
        }
        // khúc xương thân và cổ cũng đặc: bệ mỏng không lọt vào giữa hông và đầu được
        if (!above[j] && !q.thin) for (let c = 0; c < 2; c++) { const A = o[c ? N : P], B = o[c ? H : N]; for (let k = 1; k < 4; k++) { const u = k / 4, x = A.x + (B.x - A.x) * u - q.x, y = A.y + (B.y - A.y) * u, sd = hw + 14 - Math.abs(x), bt = q.y + q.h + 14 - y; if (sd <= 0 || bt <= 0 || y < q.y - 14) continue; if (sd < 90 || pe.y < q.y + q.h) { const e = (x < 0 ? -1 : 1) * Math.min(sd, 12); A.x += e; B.x += e; } else { const e = Math.min(bt, 12); A.y += e; B.y += e; } } }
      }
      if (this.edge) for (let i = 0; i < NP; i++) { const a = o[i], m = this.edge - RAD[i]; if (a.x > m) { a.x = m; if (i < T) { this.wn = -1; this.wt = 7; } } else if (a.x < -m) { a.x = -m; if (i < T) { this.wn = 1; this.wt = 7; } } }
    }
    for (const q of o) { q.vx = (q.x - q.ox) * 0.996; q.vy = (q.y - q.oy) * 0.998; const v = len(q.vx, q.vy); if (v > 60) { q.vx *= 60 / v; q.vy *= 60 / v; } }
    this.wh = 0; if (this.edge && this.stun > 0 && Math.abs(pvx) > 5 && Math.abs(pe.x) > this.edge - 60 && pe.x * pvx > 0) { this.wh = Math.abs(pvx); for (const q of o) q.vx = -pvx * 0.5 + (q.vx - pe.vx) * 0.3; }   // văng vào tường thì dội lại
    if (pul) { const c = Math.min(-2, pv); for (const q of o) if (q.vy < c) q.vy = c + (q.vy - c) * 0.1; }   // chân còn lòng thòng dưới bệ mỏng thì rút lên, không được hất cả người bay thêm
    // cả người cùng trượt theo tốc độ đi, nên hông chạy đều dù chân đang vung
    if (ctl && pl && this.stun <= 0) { let e = (this.dv + pl.vx - pe.vx) * 0.7 * ctl; e = e > 3 ? 3 : e < -3 ? -3 : e; for (const q of o) { q.x += e; q.vx += e; } }
    if (this.act && this.act.end && this.act.t >= this.act.end) this.act = null;
  }
}
const RAD = [16, 16, 27, 6, 0, 6, 0, 6, 6, 6, 6, 8, 6, 6];
const seg = (ax, ay, bx, by, px, py) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return len(ax + dx * t - px, ay + dy * t - py); };
// Thân người để tính trúng đòn: từng khúc xương có bề dày bằng nét vẽ. [đầu, cuối, nửa bề dày]
export const FLESH = [[N, H, 14], [P, N, 26], [N, EF, 11], [EF, HF, 10], [N, EB, 11], [EB, HB, 10], [P, KF, 13], [KF, FF, 12], [P, KB, 13], [KB, FB, 12]], HEAD = 34;
// khoảng cách giữa hai đoạn thẳng, cắt nhau thì bằng 0
const seg2 = (a, b, c, d) => {
  const ux = b.x - a.x, uy = b.y - a.y, vx = d.x - c.x, vy = d.y - c.y, s1 = ux * (c.y - a.y) - uy * (c.x - a.x), s2 = ux * (d.y - a.y) - uy * (d.x - a.x), s3 = vx * (a.y - c.y) - vy * (a.x - c.x), s4 = vx * (b.y - c.y) - vy * (b.x - c.x);
  if (s1 * s2 < 0 && s3 * s4 < 0) return 0;
  return Math.min(seg(a.x, a.y, b.x, b.y, c.x, c.y), seg(a.x, a.y, b.x, b.y, d.x, d.y), seg(c.x, c.y, d.x, d.y, a.x, a.y), seg(c.x, c.y, d.x, d.y, b.x, b.y));
};
// đoạn u-v có chạm người b không (w: cho phép cách nét vẽ bao xa). Trả về chấm gần chỗ chạm nhất, hoặc -1
export function segHit(u, v, b, w = 0) {
  const p = b.p, m = p[P]; if (Math.min(u.x, v.x) > m.x + 260 || Math.max(u.x, v.x) < m.x - 260) return -1;
  let bd = seg(u.x, u.y, v.x, v.y, p[H].x, p[H].y) - HEAD, at = bd < w ? H : -1; if (at < 0) bd = w;
  for (const [i, j, r] of FLESH) { const d = seg2(u, v, p[i], p[j]) - r; if (d < bd) { bd = d; at = seg(u.x, u.y, v.x, v.y, p[i].x, p[i].y) < seg(u.x, u.y, v.x, v.y, p[j].x, p[j].y) ? i : j; } }
  return at;
}
// vũ khí của a: cả thân gậy, thêm vệt đầu gậy vừa quét qua khung này nên vung nhanh không bị lọt
export function caneHit(a, b, w = 0, sweep = 0) { const t = a.p[T], h = segHit(a.p[HF], t, b, w); return h < 0 && sweep ? segHit({ x: t.ox, y: t.oy }, t, b, w) : h; }
// ---- thân đặc: hai người không đi xuyên qua nhau ----
// vectơ ngắn nhất từ đoạn a-b tới đoạn c-d, đoạn sau dời thêm (sx, sy). Ghi vào O: [khoảng cách, x, y]
const O = [0, 0, 0], pt = (px, py, ax, ay, bx, by, k) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))), x = ax + dx * t - px, y = ay + dy * t - py, d = len(x, y); if (d < O[0]) { O[0] = d; O[1] = x * k; O[2] = y * k; } };
export const GAP = 64;   // hai thân gần nhất chừng này: vừa chạm vai, đầu không đè lên nhau
export function bodyGap(A, B, sx, sy) {
  O[0] = 1e9; O[1] = 1; O[2] = 0; for (const [i, j] of [[P, N], [N, H]]) for (const [m, n] of [[P, N], [N, H]]) {
    const a = A[i], b = A[j], c = B[m], d = B[n], cx = c.x + sx, cy = c.y + sy, dx = d.x + sx, dy = d.y + sy, ux = b.x - a.x, uy = b.y - a.y, vx = dx - cx, vy = dy - cy;
    if ((ux * (cy - a.y) - uy * (cx - a.x)) * (ux * (dy - a.y) - uy * (dx - a.x)) < 0 && (vx * (a.y - cy) - vy * (a.x - cx)) * (vx * (b.y - cy) - vy * (b.x - cx)) < 0) { O[0] = 0; const k = (cx + dx - a.x - b.x) < 0 ? -1 : 1; O[1] = k; O[2] = 0; return O; }
    pt(a.x, a.y, cx, cy, dx, dy, 1); pt(b.x, b.y, cx, cy, dx, dy, 1); pt(cx, cy, a.x, a.y, b.x, b.y, -1); pt(dx, dy, a.x, a.y, b.x, b.y, -1);
  } return O;
}
