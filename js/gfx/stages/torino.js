// Torino, quê Lagrange: quảng trường nhà vòm, vương cung thánh đường Superga trên đồi, dãy Alps tuyết. Sàn võng thành lòng chảo thế năng. Bản làm tạm.
import { Base, COL, paper, dot, box, cl, tint, shade, rn, WH, SH, TAU } from './base.js';
import { SV } from '../../core/data.js';

const mt = (x0, x1, y0, y1, n, k) => { let d = `M${x0} 12`; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; d += `L${x.toFixed(0)} ${(-(i & 1 ? y1 * (0.72 + 0.28 * rn(i, k)) : y0 * (0.7 + 0.5 * rn(i, k)))).toFixed(0)}`; } return d + `L${x1} 12Z`; };

export class Torino extends Base {
  constructor(sc) { super(sc); this.tints = [0xffffff, 0xffd6b4, 0x929fd8]; this.dust = 0xe6dcc4; this.bg = 0xd5e2e4; this.dip = 0; this.at = 720; }
  pieces(A, q) {
    const f = q * 0.8; this.addClouds(A, f);
    A.add('sun', [-90, -90, 90, 90], (c) => { paper(c, dot(0, 0, 84), '#fdf6d8', { b: 0.4, w: 3 }); paper(c, dot(0, 0, 58), '#fbedb2', { sh: 3, sa: 0.12, b: 0.5 }); }, f);
    A.add('alp', [-820, -330, 820, 14], (c) => {
      paper(c, mt(-815, 815, 130, 300, 15, 3), '#b9cbd6', { b: 0.6, w: 3 });
      for (let i = 1; i < 15; i += 2) { const x = -815 + 1630 * i / 15, h = 300 * (0.72 + 0.28 * rn(i, 3)); paper(c, `M${x} ${-h + 3}L${x - 38} ${-h + 58}L${x - 17} ${-h + 48}L${x - 4} ${-h + 72}L${x + 14} ${-h + 46}L${x + 36} ${-h + 60}Z`, '#fbfdfd', { sh: 1, sa: 0.1, b: 0.5 }); }
      paper(c, mt(-815, 815, 70, 150, 23, 8), '#9db6bd', { sh: 2, sa: 0.12, b: 0.5 });
    }, f);
    // đồi và nhà thờ mái vòm hai tháp chuông
    A.add('hill', [-460, -400, 460, 14], (c) => {
      paper(c, 'M-455 12C-360 -50 -230 -120 -110 -150C-40 -166 50 -166 120 -148C240 -112 370 -50 455 12Z', '#8fae78', { b: 0.7, w: 3 }); for (let i = 0; i < 26; i++) { const x = -330 + i * 26, y = -12 - 118 * Math.cos(x / 330 * 1.4) * rn(i, 2); paper(c, dot(x, y, 11 + rn(i, 6) * 8), i % 3 ? '#7d9e69' : '#9cba84', { sh: 1, sa: 0.1, b: 0.5 }); }
      paper(c, box(-92, -214, 184, 62), '#eadfc4', { sh: 2, b: 0.8 }); for (const s of [-1, 1]) { paper(c, box(s * 78 - 14, -272, 28, 120), '#f3ead2', { sh: 2, b: 0.8 }); paper(c, `M${s * 78 - 17} -272C${s * 78 - 12} -292 ${s * 78 - 5} -294 ${s * 78} -312C${s * 78 + 5} -294 ${s * 78 + 12} -292 ${s * 78 + 17} -272Z`, '#7f9c94', { sh: 1, b: 0.6 }); paper(c, box(s * 78 - 5, -260, 10, 20, 4), '#8a7a62', { b: 0.3 }); }
      paper(c, box(-42, -280, 84, 76), '#f3ead2', { sh: 2, b: 0.8 }); for (let i = 0; i < 4; i++) paper(c, box(-33 + i * 19, -270, 9, 36, 4), '#8a7a62', { b: 0.3 }); paper(c, 'M-48 -280C-46 -334 -22 -354 0 -354C22 -354 46 -334 48 -280Z', '#7f9c94', { sh: 2, b: 0.8, w: 2.4 }); paper(c, box(-9, -374, 18, 24), '#f3ead2', { b: 0.6 }); paper(c, 'M-11 -373L0 -396L11 -373Z', '#7f9c94', { b: 0.5 });
      paper(c, 'M-50 -204L0 -232L50 -204Z', '#f8f1de', { sh: 1.5, b: 0.7 }); for (let i = 0; i < 6; i++) paper(c, box(-46 + i * 17, -204, 8, 52), '#fbf6e6', { sh: 1, b: 0.6 });
    }, f);
    // một gian nhà vòm: hàng vòm dưới, hai tầng cửa chớp xanh
    A.add('gian', [-126, -330, 126, 8], (c) => {
      paper(c, box(-122, -300, 244, 306), '#e6c27e', { b: 1, w: 2.4 }); paper(c, box(-126, -316, 252, 20), '#f5e9cb', { sh: 2, b: 0.9 });
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = -91 + i * 60.6, y = r ? -206 : -280; paper(c, box(x - 17, y - 4, 34, 54), '#f8efd6', { sh: 1, b: 0.6 }); paper(c, box(x - 12, y, 24, 46), '#5f7480', { b: 0.3 }); paper(c, box(x - 23, y - 1, 11, 48), '#6f9440', { sh: 1, b: 0.6 }); paper(c, box(x + 12, y - 1, 11, 48), '#6f9440', { sh: 1, b: 0.6 }); if (r === 0) paper(c, `M${x - 21} ${y - 5}L${x} ${y - 14}L${x + 21} ${y - 5}Z`, '#f8efd6', { b: 0.5 }); }
      paper(c, box(-126, -146, 252, 14), '#f5e9cb', { sh: 2, b: 0.9 }); for (const x of [-61, 61]) { paper(c, `M${x - 46} 6V-70C${x - 46} -130 ${x + 46} -130 ${x + 46} -70V6Z`, '#8d6a49', { b: 0.6 }); paper(c, `M${x - 46} 6V-70C${x - 46} -130 ${x + 46} -130 ${x + 46} -70L${x + 32} -66C${x + 32} -112 ${x - 32} -112 ${x - 32} -66V6Z`, '#6d5039', { b: 0 }); paper(c, `M${x - 7} -124L${x + 7} -124L${x + 5} -104L${x - 5} -104Z`, '#f5e9cb', { sh: 1, b: 0.5 }); } for (const x of [-122, -14, 94]) { paper(c, box(x, -78, 28, 84), '#f1ddb0', { sh: 2, b: 0.8 }); paper(c, box(x - 3, -86, 34, 10), '#fbf3dd', { sh: 1, b: 0.7 }); }
    }, q);
    // khí cụ thiên văn vòng đồng giữa quảng trường
    A.add('be', [-90, -130, 90, 8], (c) => { paper(c, box(-82, -16, 164, 22), '#cfc4a8', { b: 1, w: 2 }); paper(c, box(-64, -34, 128, 20), '#ddd3ba', { sh: 2, b: 0.9 }); paper(c, 'M-36 -34L-28 -100L28 -100L36 -34Z', '#efe6cf', { sh: 2, b: 1, w: 2 }); paper(c, box(-38, -112, 76, 14), '#fbf4e1', { sh: 2, b: 0.9 }); paper(c, 'M-20 -50C-16 -92 16 -92 20 -50L16 -50C12 -84 -12 -84 -16 -50Z', '#7d9c3a', { b: 0.4 }); }, q);
    A.add('vong', [-84, -84, 84, 84], (c) => { paper(c, 'M-80 0A80 80 0 1 0 80 0A80 80 0 1 0 -80 0ZM-69 0A69 69 0 1 1 69 0A69 69 0 1 1 -69 0Z', '#c99a3c', { b: 1, w: 2 }); for (let i = 0; i < 24; i++) { const a = i * TAU / 24; paper(c, dot(Math.cos(a) * 74.5, Math.sin(a) * 74.5, i % 6 ? 1.6 : 3), '#7a5a20', { b: 0 }); } }, q);
    A.add('den', [-34, -184, 34, 6], (c) => { paper(c, box(-4, -140, 8, 144), '#3f4f36', { b: 0.7 }); paper(c, box(-11, -8, 22, 12), '#3f4f36', { b: 0.6 }); paper(c, 'M-28 -132C-14 -150 14 -150 28 -132L24 -130C12 -142 -12 -142 -24 -130Z', '#3f4f36', { b: 0.5 }); for (const x of [-26, 26]) { paper(c, dot(x, -146, 11), '#fdf0bf', { b: 0.6 }); paper(c, box(x - 6, -137, 12, 5), '#3f4f36', { b: 0.4 }); } paper(c, dot(0, -164, 13), '#fdf0bf', { b: 0.6 }); paper(c, box(-7, -153, 14, 6), '#3f4f36', { b: 0.4 }); }, q);
    A.add('chau', [-40, -128, 40, 6], (c) => { paper(c, 'M-26 -38L26 -38L20 4L-20 4Z', '#c4774c', { b: 1, w: 2 }); paper(c, box(-30, -46, 60, 11), '#d98f62', { sh: 1.5, b: 0.8 }); paper(c, box(-3, -66, 6, 22), '#6d5039', { b: 0.4 }); paper(c, dot(0, -92, 31), '#6f9440', { sh: 2, b: 0.9 }); paper(c, dot(-9, -100, 17), '#88ab54', { b: 0.4 }); for (const [x, y] of [[-14, -82], [12, -98], [6, -76], [-4, -112]]) paper(c, dot(x, y, 4.4), '#f0a63c', { sh: 0.6, b: 0.3 }); }, q);
    this.addCrowd(A, q, [['#7d9c3a', '#ecc8a4', '#dfe0e2'], ['#a86a5a', '#e6b894', '#3a3330'], ['#6f8aa8', '#ecc8a4', '#7a5a3a'], ['#b99a62', '#dcae88', '#4a372a']]);
  }
  back(G) {
    const T = this.tod, sk = [[0x9fc6d8, 0xf6f0d6], [0xd98a68, 0xffe2b0], [0x202b58, 0x7a8ac2]][T]; this.sky(G, sk[0], sk[1]); this.layer(0.05);
    if (T === 2) for (let i = 0; i < 70; i++) G.circle(rn(i) * 1900 - 200, -620 + rn(i, 1) * 330, 1.2 + rn(i, 2) * 1.6, COL(0xfff6d8, 0.45 + 0.4 * Math.sin(this.t * 0.05 + i)));
    const sx = T === 1 ? 1060 : 400, sy = T === 1 ? -330 : -450; this.s('sun', sx, sy, { z: T ? 1.05 : 0.9, tint: [WH, 0xffcf98, 0xf0f2ff][T], sa: 0.08 }); G.blob(sx, sy, 230, COL([0xfff3c4, 0xffb070, 0xcfd6ff][T], 0.32), 1.7, true);
    this.layer(0.1); this.clouds(G, [[-100, -430, 1, 0.18, 'cl0'], [760, -500, 0.8, 0.14, 'cl1'], [1500, -440, 1.05, 0.17, 'cl0']], [WH, 0xffdcbc, 0x7783ba][T]);
    this.layer(0.16); this.s('alp', 720, -120, { sa: 0.08 }); this.layer(0.3); this.s('hill', 720, -108, { sa: 0.14, z: 1.05 }); if (T === 2) G.blobE(720, -330, 130, 100, COL(0xffd88a, 0.3), 1.5, true);
    this.layer(0.52); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const x = 720 + s * (400 + k * 250); this.s('gian', x, -34, { sa: 0.2 }); if (T) for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) if (rn(k * 8 + r * 4 + i, s + 3) > (T === 2 ? 0.4 : 0.7)) { const X = x - 91 + i * 60.6, Y = -34 + (r ? -183 : -257); G.rect(X, Y, 22, 44, COL(0xffdf8e, 0.92)); G.blob(X, Y, 34, COL(0xffc860, 0.4), 1.6, true); } if (T) for (const u of [-61, 61]) G.blobE(x + u, -80, 44, 60, COL(0xffc860, 0.4), 1.5, true); }
    // khí cụ: ba vòng đồng quay, ba thiên thể đi quanh
    this.layer(0.74); const j = this.jolt > 0.5 ? Math.sin(this.t * 2.2) * this.jolt * 1.6 : 0; this.crowd(G, 60, 13, 104, -4, 0.96, 5); this.s('be', 720, 0, { z: 1.12 }); G.box(712, -146, 16, 24, COL(this.c(0xa87c2c))); const cy = -222, w = this.t * 0.012; for (let i = 0; i < 3; i++) this.s('vong', 720 + j, cy, { r: i * 1.05 + w, sx: 1.05 * (0.24 + 0.76 * Math.abs(Math.cos(w * 1.3 + i * TAU / 6))), sy: 1.05, sh: i ? 0 : 1 }); G.circle(720 + j, cy, 17, COL(this.c(0xf2c14a))); G.blob(720 + j, cy, 60, COL(0xffe08a, 0.45), 1.6, true); for (let i = 0; i < 3; i++) { const a = this.t * 0.03 + i * TAU / 3; G.circle(720 + j + Math.cos(a) * 60, cy + Math.sin(a) * 22, 7 - i, COL(this.c([0x7d9c3a, 0x2b5fa6, 0xc4502f][i])), 0); }
    this.layer(0.86); for (const x of [150, 470, 970, 1290]) { this.s('den', x, 0, { z: 1.2 }); G.blob(x, -186, T ? 130 : 50, COL(0xffd88a, T ? 0.55 : 0.16), 1.6, true); } for (const x of [40, 300, 1140, 1400]) this.s('chau', x, 0, { z: 1.02 });
  }
  floor(G, g) {
    this.floorBase(G, g, { base: 0xddd0b2, face: 0x87704e, tile: (q, inn) => { const x = q * 60; this.quad(G, x + 1.5, x + 58.5, 0.02, 0.98, q & 1 ? 0xe7dcc0 : 0xd6c7a5); const a = [x + 30, 0.14], b = [x + 48, 0.5], c = [x + 30, 0.86], d = [x + 12, 0.5]; this.triq(G, a, b, d, q % 6 ? 0xb9a57c : 0x8fa558, 0.8); this.triq(G, c, d, b, q % 6 ? 0xc4b088 : 0x9db265, 0.8); this.seam(G, x, 0, 1, 1.4, 0x8f7c58, inn ? 0.45 : 0.2); } });
  }
  // đường cong thế năng vẽ phấn, quả cầu lăn về đáy; mũi tên hai bên chỉ về đáy
  live(G, g) {
    const k = this.dip; if (k < 0.02) return; const sc = this.sc, on = g.live && g.evK === 1, x0 = this.at, t = g.evT, T = SV.wellTel, Y = (x) => -30 - 150 * Math.min(1.35, Math.pow((x - x0) / 620, 2)) * k; let px = x0 - 700; for (let i = 1; i <= 36; i++) { const x = x0 - 700 + i * 1400 / 36; G.line(px, Y(px), x, Y(x), 4, COL(WH, 0.8 * k), 6, COL(0x6f9440, 0.45 * k)); px = x; }
    const p = sc.fp(x0, 0.5); G.oval(p[0], p[1], 120, 16, 0, COL(0x4d6b1e, 0.3 * k)); G.oval(p[0], p[1], 84 + 8 * Math.sin(this.t * 0.2), 11, 0, COL(0x7d9c3a, 0.95 * k), 4, 6, COL(0xd6ec9a, 0.7 * k));
    const bx = x0 + 420 * Math.cos(this.t * 0.07) * Math.exp(-Math.max(0, on ? t : 200) / 45), by = Y(bx) - 17; G.circle(bx, by, 17, COL(0x4d6b1e, k)); G.circle(bx, by, 13.5, COL(0xb6d45e, k)); G.circle(bx - 4, by - 5, 4, COL(WH, 0.85 * k));
    if (on) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const u = (i * 105 + 640 - (t * (t > T ? 5 : 1.5)) % 105), x = x0 + s * (u - 520 + 20); if ((x - x0) * s < 100 || x < 10 || x > 1430) continue; const A = sc.fp(x + 13 * s, 0.24), B = sc.fp(x - 13 * s, 0.5), C = sc.fp(x + 13 * s, 0.76); G.path([A[0], A[1], B[0], B[1], C[0], C[1]], 6, COL(t > T ? WH : 0x5f7f26, 0.8 * k), 1, 4, COL(0xb6d45e, 0.5 * k)); }
  }
  reset() { super.reset(); this.dip = 0; }
  event(g, e) { if (e.t === 32 && e.p === 6 && e.a === 1) { this.sc.shake(7); this.jolt = Math.max(this.jolt, 1); } }
  tick(g, dt) { const on = g.live && g.evK === 1 ? 1 : 0; if (on) this.at = g.evA * 60; this.dip += (on - this.dip) * (1 - Math.pow(0.88, dt)); }
}
export { cl, tint, shade, SH };
