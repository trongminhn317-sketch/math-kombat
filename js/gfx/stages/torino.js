// Torino, quê Lagrange: quảng trường nhà vòm, vương cung thánh đường Superga trên đồi, dãy Alps tuyết. Sàn võng thành lòng chảo thế năng. Bản làm tạm.
import { Base, COL, paper, dot, box, cl, tint, shade, rn, WH, SH, TAU } from './base.js';
import { PH, S } from '../../core/const.js';
import { SV } from '../../core/data.js';

const mt = (x0, x1, y0, y1, n, k) => { let d = `M${x0} 12`; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; d += `L${x.toFixed(0)} ${(-(i & 1 ? y1 * (0.72 + 0.28 * rn(i, k)) : y0 * (0.7 + 0.5 * rn(i, k)))).toFixed(0)}`; } return d + `L${x1} 12Z`; };

export class Torino extends Base {
  constructor(sc) { super(sc); this.tints = [0xffffff, 0xffd6b4, 0x929fd8]; this.dust = 0xe6dcc4; this.bg = 0xd5e2e4; this.dip = 0; this.at = 720; this.gt = -1; this.gk = 0; this.gx = 720; this.pat = 0; }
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
    // tờ bài chứng minh tiên đề song song, câu nói của ông, và ông Lagrange giấy đứng xem khi không ra sân
    A.add('to', [-66, -82, 66, 82], (c) => { paper(c, 'M-60 -76H42L60 -58V76H-60Z', '#fffaea', { sh: 3, b: 1, w: 2.4 }); paper(c, 'M42 -76L60 -58H42Z', '#e3d6b4', { b: 0.6 }); for (const [y, w] of [[-62, 62], [38, 96], [50, 88], [62, 58]]) paper(c, box(-48, y, w, 4.5, 2), '#cdbd98', { b: 0 }); c.lineCap = 'round'; c.lineWidth = 5; for (const [y, k] of [[-28, '#2b5fa6'], [10, '#5f7f26']]) { c.strokeStyle = k; c.beginPath(); c.moveTo(-48, y); c.lineTo(48, y); c.stroke(); } c.lineWidth = 2.6; c.strokeStyle = '#8a7a62'; c.beginPath(); c.moveTo(-26, 26); c.lineTo(18, -44); c.stroke(); }, q);
    A.add('bub', [-134, -58, 134, 58], (c) => { paper(c, box(-128, -50, 256, 92, 18), '#fffdf4', { sh: 3, b: 1.2, w: 2.6 }); }, q);
    A.add('buc', [-60, -100, 60, 8], (c) => { paper(c, 'M-46 6L-40 -84H40L46 6Z', '#9c6b43', { sh: 2, b: 1, w: 2 }); paper(c, box(-50, -94, 100, 14, 2), '#c08a58', { sh: 2, b: 0.9 }); paper(c, box(-28, -68, 56, 54, 3), '#b27c4e', { sh: 1, b: 0.7 }); for (const y of [-52, -36]) paper(c, box(-19, y, 38, 5, 2), '#f0dfb8', { b: 0 }); }, q);
    A.add('ong', [-44, -176, 44, 6], (c) => {
      for (const x of [-12, 11]) { paper(c, box(x - 7, -46, 14, 44), '#f1e9d6', { b: 0.7 }); paper(c, `M${x - 8} -20H${x + 8}V2H${x - 8}Z`, '#33302c', { b: 0.6 }); }
      paper(c, 'M-30 -30C-32 -84 -24 -120 0 -122C24 -120 32 -84 30 -30L8 -36L0 -60L-8 -36Z', '#6f8f35', { sh: 2, b: 1, w: 2 }); paper(c, 'M-9 -118H9L6 -62H-6Z', '#f7efdc', { b: 0.6 }); paper(c, 'M-8 -119L0 -112L8 -119L5 -98L0 -103L-5 -98Z', '#ffffff', { sh: 1, b: 0.5 });
      paper(c, 'M-26 -112C-38 -96 -38 -74 -32 -62L-23 -64C-27 -78 -25 -92 -18 -104Z', '#7d9c3a', { sh: 1.5, b: 0.8 }); paper(c, 'M26 -112C38 -96 38 -74 32 -62L23 -64C27 -78 25 -92 18 -104Z', '#7d9c3a', { sh: 1.5, b: 0.8 }); paper(c, box(10, -68, 17, 17, 3), '#56732a', { sh: 1, b: 0.7 }); paper(c, box(8, -71, 21, 6, 2), '#d9b44a', { b: 0.5 });
      paper(c, dot(0, -139, 16), '#ecc8a4', { sh: 1.5, b: 0.8 }); paper(c, 'M-19 -128C-25 -166 25 -166 19 -128C15 -132 14 -142 11 -148C4 -153 -4 -153 -11 -148C-14 -142 -15 -132 -19 -128Z', '#dfe0e2', { sh: 1.5, b: 0.9 }); for (const x of [-18, 18]) for (const y of [-134, -126]) paper(c, dot(x, y, 5.5), '#f0f1f2', { sh: 0.6, b: 0.6 }); for (const x of [-5.5, 5.5]) paper(c, dot(x, -140, 1.7), '#33302c', { b: 0 });
    }, q);
    this.addCrowd(A, q, [['#7d9c3a', '#ecc8a4', '#dfe0e2'], ['#a86a5a', '#e6b894', '#3a3330'], ['#6f8aa8', '#ecc8a4', '#7a5a3a'], ['#b99a62', '#dcae88', '#4a372a']]);
  }
  back(G, g) {
    const T = this.tod, sk = [[0x9fc6d8, 0xf6f0d6], [0xd98a68, 0xffe2b0], [0x202b58, 0x7a8ac2]][T]; this.sky(G, sk[0], sk[1]); this.layer(0.05);
    if (T === 2) for (let i = 0; i < 70; i++) G.circle(rn(i) * 1900 - 200, -620 + rn(i, 1) * 330, 1.2 + rn(i, 2) * 1.6, COL(0xfff6d8, 0.45 + 0.4 * Math.sin(this.t * 0.05 + i)));
    const sx = T === 1 ? 1060 : 400, sy = T === 1 ? -330 : -450; this.s('sun', sx, sy, { z: T ? 1.05 : 0.9, tint: [WH, 0xffcf98, 0xf0f2ff][T], sa: 0.08 }); G.blob(sx, sy, 230, COL([0xfff3c4, 0xffb070, 0xcfd6ff][T], 0.32), 1.7, true);
    this.layer(0.1); this.clouds(G, [[-100, -430, 1, 0.18, 'cl0'], [760, -500, 0.8, 0.14, 'cl1'], [1500, -440, 1.05, 0.17, 'cl0']], [WH, 0xffdcbc, 0x7783ba][T]);
    this.layer(0.16); this.s('alp', 720, -120, { sa: 0.08 }); this.layer(0.3); this.s('hill', 720, -108, { sa: 0.14, z: 1.05 }); if (T === 2) G.blobE(720, -330, 130, 100, COL(0xffd88a, 0.3), 1.5, true);
    this.layer(0.52); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const x = 720 + s * (400 + k * 250); this.s('gian', x, -34, { sa: 0.2 }); if (T) for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) if (rn(k * 8 + r * 4 + i, s + 3) > (T === 2 ? 0.4 : 0.7)) { const X = x - 91 + i * 60.6, Y = -34 + (r ? -183 : -257); G.rect(X, Y, 22, 44, COL(0xffdf8e, 0.92)); G.blob(X, Y, 34, COL(0xffc860, 0.4), 1.6, true); } if (T) for (const u of [-61, 61]) G.blobE(x + u, -80, 44, 60, COL(0xffc860, 0.4), 1.5, true); }
    // khí cụ: ba vòng đồng quay, ba thiên thể đi quanh
    this.layer(0.74); const j = this.jolt > 0.5 ? Math.sin(this.t * 2.2) * this.jolt * 1.6 : 0; this.crowd(G, 60, 13, 104, -4, 0.96, 5); this.s('be', 720, 0, { z: 1.12 }); G.box(712, -146, 16, 24, COL(this.c(0xa87c2c))); const cy = -222, w = this.t * 0.012; for (let i = 0; i < 3; i++) this.s('vong', 720 + j, cy, { r: i * 1.05 + w, sx: 1.05 * (0.24 + 0.76 * Math.abs(Math.cos(w * 1.3 + i * TAU / 6))), sy: 1.05, sh: i ? 0 : 1 }); G.circle(720 + j, cy, 17, COL(this.c(0xf2c14a))); G.blob(720 + j, cy, 60, COL(0xffe08a, 0.45), 1.6, true); for (let i = 0; i < 3; i++) { const a = this.t * 0.03 + i * TAU / 3; G.circle(720 + j + Math.cos(a) * 60, cy + Math.sin(a) * 22, 7 - i, COL(this.c([0x7d9c3a, 0x2b5fa6, 0xc4502f][i])), 0); }
    this.layer(0.86); for (const x of [150, 470, 970, 1290]) { this.s('den', x, 0, { z: 1.2 }); G.blob(x, -186, T ? 130 : 50, COL(0xffd88a, T ? 0.55 : 0.16), 1.6, true); } for (const x of [40, 300, 1140, 1400]) this.s('chau', x, 0, { z: 1.02 });
    // màn sương mỏng đẩy cảnh lùi ra sau cho người đấu nổi lên; lúc sàn võng thì cảnh tối bớt
    G.screen(); G.box(0, 0, G.vw, G.vh, COL([0xe6eee8, 0xf2cba6, 0x27315f][T], [0.24, 0.2, 0.24][T])); if (this.dip > 0.02) G.box(0, 0, G.vw, G.vh, COL(0x16233a, [0.42, 0.42, 0.3][T] * this.dip));
    this.layer(1); this.gag(G);
  }
  floor(G, g) {
    this.floorBase(G, g, { base: 0xddd0b2, face: 0x87704e, tile: (q, inn) => { const x = q * 60; this.quad(G, x + 1.5, x + 58.5, 0.02, 0.98, q & 1 ? 0xe7dcc0 : 0xd6c7a5); const a = [x + 30, 0.14], b = [x + 48, 0.5], c = [x + 30, 0.86], d = [x + 12, 0.5]; this.triq(G, a, b, d, q % 6 ? 0xb9a57c : 0x8fa558, 0.8); this.triq(G, c, d, b, q % 6 ? 0xc4b088 : 0x9db265, 0.8); this.seam(G, x, 0, 1, 1.4, 0x8f7c58, inn ? 0.45 : 0.2); } });
  }
  // chuyện vui: tương truyền ông đang đọc bài về đường song song thì thấy hổng, nói "Để tôi nghĩ thêm đã" rồi cất vào túi. Chỉ là hình, vẽ sau lưng người đấu
  gag(G) {
    const sc = this.sc, i = sc.chs[0] === 7 ? 0 : sc.chs[1] === 7 ? 1 : -1, F = i < 0 ? null : sc.fig[i], ox = 900; if (!F) { const b = this.pat; this.s('buc', ox, -8); this.s('ong', ox, -96, { z: 1.12, sy: 1 + 0.07 * Math.sin(b * 9) * b + 0.006 * Math.sin(this.t * 0.06), r: 0.05 * b * Math.sin(b * 14) }); }
    const t = this.gt; if (t < 0 || t > 345) return; const z = 1 / G.cs, a = this.gk, tx = F ? F.x : ox + 21, ty = F ? -F.y - 104 : -164, sd = tx < this.gx ? -1 : 1, hy = sc.top(-420, 200), e = (u) => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); }, inn = e(t / 55), out = e((t - 275) / 48), sai = cl((t - 128) / 9, 0, 1) * (1 - e((t - 270) / 14));
    const hx = this.gx - sd * 70 * z, x0 = hx - sd * (1 - inn) * 420 * z, y0 = hy - (1 - inn) * 260 * z + Math.sin(t * 0.09) * 7 * z * (1 - out), x = x0 + (tx - x0) * out, y = y0 + (ty - y0) * out - Math.sin(out * Math.PI) * 70 * z, q = z * (1 - 0.72 * out), rot = Math.sin(t * 0.13) * 0.3 * (1 - inn) + Math.sin(t * 0.05) * 0.04 + (sai > 0 && t < 146 ? Math.sin(t * 1.7) * 0.05 : 0) + sd * out * 1.2;
    if (t < 324) { this.s('to', x, y, { sx: q * (0.35 + 0.65 * Math.abs(Math.cos((1 - inn) * 5))), sy: q * (1 - 0.35 * out), r: rot, tint: tint(this.tn, 0.6), a, sa: 0.2 }); }
    if (sai > 0) { const p = 1 + 0.7 * (1 - sai); G.circle(x + 26 * z, y - 9 * z, 27 * z * p, COL(0xd8432f, sai * a), 6 * z); sc.txt('?', sc.st('b', 60, '#d8432f', '#fffaea', 6), x + 27 * z, y - 8 * z, 44 * z * p, { a: sai * a }); }
    const b = e((t - 152) / 10) * (1 - e((t - 268) / 10)); if (b > 0.01) { const bx = hx + sd * (216 * z), by = hy + 4 * z, k = z * (0.7 + 0.3 * b), st = sc.st('u', 40, '#3a4a1c', '#fffdf4', 0); this.s('bub', bx, by, { sx: k, sy: k, tint: tint(this.tn, 0.6), a: b * a }); for (const [n, l] of [[0, 'Để tôi nghĩ'], [1, 'thêm đã…']]) sc.txt(l, st, bx, by + (-23 + n * 36) * k, 33 * k, { a: b * a }); }
    if (out >= 1) { const u = cl((t - 323) / 22, 0, 1); for (let n = 0; n < 5; n++) { const w = -Math.PI / 2 + (n - 2) * 0.5; G.line(tx + Math.cos(w) * (14 + 22 * u), ty + Math.sin(w) * (14 + 22 * u), tx + Math.cos(w) * (22 + 30 * u), ty + Math.sin(w) * (22 + 30 * u), 3.4, COL(0xfff2b8, (1 - u) * a)); } }
  }
  // sàn võng: mép sau dâng thành lòng chảo hai bên, mũi tên trượt dốc về đáy, đáy là vòng sáng có ghim chỉ; dải số trước chân ai thì có mũi tên của người đó
  live(G, g) {
    const k = this.dip; if (k < 0.02) return; const sc = this.sc, on = g.live && g.evK === 1, x0 = this.at, t = on ? g.evT : 999, T = SV.wellTel, act = t > T, run = act ? 5.5 : 1.6, HI = act ? 0xc9f25a : 0xffd24a, INK = 0x1f2a14, bl = act ? 1 : 0.72 + 0.28 * Math.sin(t * 0.32), H = 84 * k * (act ? 1 : 0.55 + 0.1 * Math.sin(t * 0.32)), up = (x) => { const d = Math.min(1, Math.abs(x - x0) / 620); return H * d * d * (3 - 2 * d); }, e = (x) => sc.fp(x, 0)[0];
    for (let i = 0; i < 44; i++) { const a = -600 + i * 60, b = a + 60, A = e(a), D = e(b), ua = up(a), ub = up(b); if (ua + ub < 1) continue; G.poly([A, -16 - ua, D, -16 - ub, D, -15, A, -15], COL(this.c(i & 1 ? 0xcdbb8e : 0xbda878))); }
    for (let n = 1; n < 3; n++) { let px = 0, py = 0; for (let i = 0; i <= 44; i++) { const x = -600 + i * 60, X = e(x), Y = -16 - up(x) * n / 3; if (i && up(x) > 6) G.line(px, py, X, Y, 1.8, COL(0x7a6640, 0.6)); px = X; py = Y; } }
    { let px = e(-600), py = -16 - up(-600); for (const [w, c] of [[9, INK], [4.5, HI]]) { px = e(-600); py = -16 - up(-600); for (let i = 1; i <= 44; i++) { const x = -600 + i * 60, X = e(x), Y = -16 - up(x); G.line(px, py, X, Y, w, COL(c, k * (w > 5 ? 0.9 : bl))); px = X; py = Y; } } }
    // sàn tối dần về hai đầu, đáy sáng
    const p = sc.fp(x0, 0.5); for (const q of [-1, 1]) { const a = q < 0 ? 0 : x0 + 100, b = q < 0 ? x0 - 100 : 1440; if (b - a > 20) this.quad(G, a, b, 0, 1, 0x3a3420, 0.2 * k); }
    G.oval(p[0], p[1] + 2, 104, 21, 0, COL(INK, 0.9 * k)); G.oval(p[0], p[1], 96, 17, 0, COL(act ? 0x86ad2c : 0xe0a02a, k)); G.oval(p[0], p[1], 96, 17, 0, COL(HI, bl * k), 5); const s1 = (this.t * (act ? 0.045 : 0.022)) % 1; G.oval(p[0], p[1], 96 - 70 * s1, 17 - 12 * s1, 0, COL(WH, 0.8 * k * (1 - s1)), 3); G.blobE(p[0], -70, 90, 130, COL(HI, 0.3 * k), 1.6, true);
    // ghim chỉ đáy, treo cao hơn đầu người
    { const y = Math.max(sc.top(-370, 232), -370) + Math.abs(Math.sin(this.t * 0.11)) * 9, z = 1 / G.cs * k; for (const [m, c] of [[7, INK], [0, HI]]) { G.box(x0 - (46 + m) * z, y - (30 + m) * z, (92 + 2 * m) * z, (38 + 2 * m) * z, COL(c, k), 9 * z); G.tri(x0 - (24 + m * 1.6) * z, y + 7 * z, x0 + (24 + m * 1.6) * z, y + 7 * z, x0, y + (32 + m * 1.7) * z, COL(c, k)); } sc.txt('ĐÁY', sc.st('b', 40, '#1f2a14', '#1f2a14', 0), x0, y - 11 * z, 27 * z, { a: k }); }
    if (!on) return;
    // mũi tên to trên sàn, trượt về đáy
    for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const u = i * 130 + 130 - (t * run) % 130, x = x0 + q * (110 + u - 20); if (x < 24 || x > 1416) continue; const a = cl((u - 0) / 40, 0, 1) * k, A = sc.fp(x + 17 * q, 0.1), B = sc.fp(x - 17 * q, 0.5), C = sc.fp(x + 17 * q, 0.9), P = [A[0], A[1], B[0], B[1], C[0], C[1]]; G.path(P, 15, COL(INK, 0.85 * a)); G.path(P, 8, COL(HI, a * bl)); }
    // ai đang đứng trên sàn: mũi tên ở dải số chỉ hướng bị kéo; trên đầu có dấu nhảy. Đang nhảy thì cả hai tắt
    for (let i = 0; i < 2; i++) { const f = sc.fig[i], d = x0 - (f ? f.x : 0); if (!f || f.y > 4 || Math.abs(d) < 34) continue; const q = d > 0 ? 1 : -1, x = sc.fp(Math.floor(Math.min(23, g.p[i].x / 1200)) * 60 + 30, 1)[0] + q * (24 + (act ? (t * 1.4) % 10 : 3)), L = Math.min(62, Math.max(30, Math.abs(d) - 20)), y = 51, M = sc.pal[i].m; for (const [m, c] of [[4, WH], [0, M]]) { G.box(Math.min(x, x + q * (L - 18)) - m, y - 6 - m, L - 18 + 2 * m, 12 + 2 * m, COL(c, k), 3); G.tri(x + q * (L - 20 - m), y - 14 - m * 1.5, x + q * (L - 20 - m), y + 14 + m * 1.5, x + q * (L + m * 1.8), y, COL(c, k)); }
      const z = 1 / G.cs, hy = Math.max(-f.y - 322, sc.top(-1e4, 200)) - Math.abs(Math.sin(this.t * 0.16)) * 10; if (Math.abs(f.x - x0) > 90 * z && g.p[i].st <= S.BSTUN) for (let n = 0; n < 2; n++) { const Y = hy + n * 17 * z, P = [f.x - 17 * z, Y + 13 * z, f.x, Y, f.x + 17 * z, Y + 13 * z]; G.path(P, 13 * z, COL(INK, k)); G.path(P, 6.5 * z, COL(WH, k)); } }
  }
  reset() { super.reset(); this.dip = 0; this.gt = -1; this.gk = 0; this.pat = 0; }
  event(g, e) { if (e.t === 32 && e.p === 6 && e.a === 1) { this.sc.shake(7); this.jolt = Math.max(this.jolt, 1); } }
  tick(g, dt) {
    const on = g.live && g.evK === 1 ? 1 : 0; if (on) this.at = g.evA * 60; this.dip += (on - this.dip) * (1 - Math.pow(0.88, dt));
    // tờ giấy bay ra giữa hai lần sàn võng: hiệp lẻ thì sớm, hiệp chẵn thì muộn hơn, rồi cách một lần lại có
    const fight = g.live && g.ph === PH.FIGHT && !on, el = 5400 - g.time, m = (el - (g.round & 1 ? 190 : 1090) + 1920) % 1920; if (this.gt < 0 && fight && g.time < 5400 && g.time > 700 && el > 60 && m < 12) { this.gt = 0; this.gk = 1; this.gx = this.sc.cam.x; }
    this.pat *= Math.pow(0.95, dt); if (this.gt < 0) return; const u = this.gt; this.gt += dt; if (u < 324 && this.gt >= 324) this.pat = 1; this.gx += (this.sc.cam.x - this.gx) * (1 - Math.pow(0.92, dt)); if (!fight) this.gk = Math.max(0, this.gk - dt * 0.1); if (this.gt > 346 || this.gk <= 0) this.gt = -1;
  }
}
export { cl, tint, shade, SH };
