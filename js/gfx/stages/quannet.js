// Quán net: nền là tấm ảnh chụp để nguyên. Vệt laser từ đôi mắt quét ngang sàn, nhảy qua hoặc đỡ.
import { Base, SIG, COL, cl, R, WH, SH } from './base.js';
import { SV } from '../../core/data.js';

// ảnh 601 x 368, EYES: hai con mắt trong ảnh
const W = 601, H = 368, EYES = [[188, 57], [210, 54]], RED = 0xff2418, FL = 1440;
const IMG = new Image(); IMG.src = new URL('../../../img/quannet.webp', import.meta.url).href;

export class QuanNet extends Base {
  constructor(sc) { super(sc); this.tints = [0xffffff, 0xffe2c8, 0xb4bce8]; this.dust = 0xd9c3a0; this.hz = [[0x2a2018, 0.16], [0x3a1c14, 0.2], [0x0c1030, 0.26]]; this.bg = 0x3a2c22; this.ok = 0; this.on = 0; this.eye = [[0, 0], [0, 0]]; this.at = -1; this.hot = []; }
  reset() { super.reset(); this.on = 0; this.at = -1; this.hot.length = 0; }
  ve(c) { c.fillStyle = '#57473a'; c.fillRect(0, 0, W, H); if (IMG.complete && IMG.naturalWidth) { c.imageSmoothingQuality = 'high'; c.drawImage(IMG, 0, 0, W, H); this.ok = 1; } }
  pieces(A, q) { this.q = A.add('anh', [0, 0, W, H], (c) => this.ve(c), 1.5 + q * 0.1); }
  // ảnh tải xong sau khi sàn đã dựng thì vẽ bù vào đúng chỗ của nó
  bu() {
    const sc = this.sc, A = sc.satlas, s = this.q; if (this.ok || !A || !A.canvas || sc.stage !== this || !IMG.complete || !IMG.naturalWidth) return;
    const c = A.canvas.getContext('2d'); c.save(); c.translate(s.px, s.py); c.scale(s.res, s.res); this.ve(c); c.restore(); sc.g.upload('stg', A.canvas, true);
  }
  back(G, g) {
    this.bu(); const T = this.tod; this.sky(G, [0x6b5c4c, 0x6a4a38, 0x23233c][T], [0x4c3d31, 0x4a3026, 0x181a30][T], 1); this.layer(0.34);
    // ảnh luôn phủ kín bề ngang màn hình, trôi chậm theo máy quay; đôi mắt luôn nằm dưới thanh máu
    const l = -G.ox / G.cs, r = (G.vw - G.ox) / G.cs, w = Math.max(W * 2, (r - l) * 1.1), Z = w / W, u = cl(this.sc.cam.x / FL), X0 = l + (r - l - w) * u, top = -G.oy / G.cs, Y0 = Math.max(-Z * 258, top + Math.min(150, 50 * Z) - 55 * Z); G.box(l - 20, Y0 - 1200, r - l + 40, 1203, COL(this.c(0x6a5d50)));
    const s = this.sc.sp.anh; if (s) G.sprite(s, X0, Y0, 0, Z, Z, COL(this.tn)); G.box(l - 20, Y0 - 3, r - l + 40, 6, COL(SH, 0.35));
    // đôi mắt: lúc thường chỉ nhấp nháy nhẹ, sắp bắn thì sáng rực
    const b = 0.35 + 0.1 * Math.sin(this.t * 0.13) + this.on * 0.9; EYES.forEach(([x, y], i) => { const X = X0 + x * Z, Y = Y0 + y * Z; G.blob(X, Y, 60 + 90 * this.on + (this.on > 0.1 ? R(-8, 8) : 0), COL(RED, cl(b)), 1.6, true); if (this.on > 0.05) G.blob(X, Y, 24, COL(0xffe0d0, this.on), 1.4, true); this.eye[i] = [X * G.cs + G.ox, Y * G.cs + G.oy]; });
    this.veil(G, [0.34, 0.34, 0.26]); this.layer(1); void g;
  }
  floor(G, g) {
    this.floorBase(G, g, { base: 0xb98a5c, face: 0x4a3324, tile: (q) => { const x = q * 60, C = [0xc79a6a, 0xbb8d5e, 0xcfa476]; this.quad(G, x + 0.8, x + 59.2, 0, 0.49, C[((q % 3) + 3) % 3]); this.quad(G, x + 0.8, x + 59.2, 0.51, 1, C[(q + 31) % 3]); } });
  }
  xT(g) { const s = (g.evT - SV.laserTel) * SV.laserV / 20; return g.evA > 0 ? s : FL - s; }
  live(G, g) {
    const on = this.evOn(g); for (const h of this.hot) { const p = this.sc.fp(h.x, 0.5), k = 1 - h.t / 46; G.oval(p[0], p[1], 17, 8, 0, COL(0x1c0f0a, 0.5 * k)); G.blobE(p[0], p[1], 34, 15, COL(0xff6a30, 0.7 * k), 1.5, true); } if (!on) return;
    const d = g.evA, tel = g.evT < SV.laserTel, x0 = d > 0 ? 0 : FL;
    if (tel) { // báo trước: mũi tên chạy theo hướng sẽ quét, ai cũng được nhắc nhảy
      const k = cl(g.evT / 12); this.zone(G, d > 0 ? 2 : FL - 150, d > 0 ? 150 : FL - 2, SIG.bad, k, { h: 1, m: this.t * 1.6 * d, f: 0.4 }); for (let i = 0; i < 9; i++) { const u = (i * 160 + this.t * 5) % FL, x = d > 0 ? u : FL - u; this.chev(G, x, d, SIG.warn, k * 0.95); } this.pin(G, x0 + d * 100, this.signY, [['LASER!', 27]], SIG.bad, k, 118);
    } else {
      const x = Math.max(0, Math.min(FL, this.xT(g))), p = this.sc.fp(x, 0.5), f = R(0.8, 1.15); this.at = x; for (const e of this.eye) { const X = (e[0] - G.ox) / G.cs, Y = (e[1] - G.oy) / G.cs; G.line(X, Y, p[0], p[1], 17 * f, COL(RED, 0.5), 30, COL(RED, 0.5)); G.line(X, Y, p[0], p[1], 7 * f, COL(0xff5a40, 0.95)); G.line(X, Y, p[0], p[1], 2.8, COL(0xfff0ea)); }
      const A = this.sc.fp(x, 0), B = this.sc.fp(x, 1); G.line(A[0], A[1], B[0], B[1], 22, COL(SIG.ink, 0.6)); G.line(A[0], A[1], B[0], B[1], 14, COL(RED)); G.line(A[0], A[1], B[0], B[1], 5, COL(WH)); G.blob(p[0], p[1], 130 * f, COL(RED, 0.9), 1.6, true); G.blob(p[0], p[1], 46, COL(0xffe6d8), 1.4, true);
    }
    for (let i = 0; i < 2; i++) { const f = this.sc.fig[i]; if (!f || (g.evB >> i) & 1) continue; const q = tel ? (x0 - f.x) * d : (this.at - f.x) * d, n = tel ? 0 : cl((q + 430) / 90) * (q < 30 ? 1 : 0); if (n > 0.02) this.hop(G, i, n); }
  }
  event(g, e) { if (e.t !== 32 || e.p !== 7) return; if (e.a === 1) { this.sc.shake(6); this.sc.flash(RED, 0.25, 0.08); } }
  tick(g, dt) {
    const want = this.evOn(g) ? (g.evT < SV.laserTel ? 0.25 + 0.75 * g.evT / SV.laserTel : 1) : 0; this.on += (want - this.on) * (1 - Math.pow(0.86, dt)); for (let i = this.hot.length - 1; i >= 0; i--) if ((this.hot[i].t += dt) > 46) this.hot.splice(i, 1);
    if (this.evOn(g) && g.evT >= SV.laserTel) { const x = this.xT(g); if (x > 0 && x < FL && (!this.hot.length || Math.abs(this.hot[this.hot.length - 1].x - x) > 26)) { this.hot.push({ x, t: 0 }); for (let i = 0; i < 3; i++) this.sc.fx.p(x, -4, R(-3, 3), R(-7, -2), { k: 2, c: i ? 0xffb060 : RED, s: R(3, 6), g: 0.4, life: 22 }); } }
  }
}

