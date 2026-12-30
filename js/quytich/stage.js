// Bối cảnh và các bệ, vẽ bằng giấy cắt như các sàn của game. Hai map: đền Croton trên biển, và vòng quỹ đạo ở Torino.
import { Base, COL, paper, dot, box, cl, shade, tint, rn, WH, SH, TAU, R } from '../gfx/stages/base.js';
import { Croton } from '../gfx/stages/croton.js';
import { Torino } from '../gfx/stages/torino.js';
export const only = (A, set) => ({ add: (n, ...a) => { if (set.has(n)) A.add(n, ...a); } });
const F = (v) => v.toFixed(1);
// khối đá thuôn xuống: mặt trên phẳng, mép lởm chởm
export function rock(c, w, h, k, cols) {
  const l = [], r = [], n = 7; for (let i = 0; i <= n; i++) { const u = i / n, m = w / 2 * (1 - 0.32 * u * u - 0.12 * u); l.push([-m + (i ? (rn(i, k) - 0.5) * 34 : 0), u * h]); r.push([m + (i ? (rn(i, k + 5) - 0.5) * 34 : 0), u * h]); }
  const P = [...l, ...r.reverse()].map((p, i) => (i ? 'L' : 'M') + F(p[0]) + ' ' + F(p[1])).join('') + 'Z'; paper(c, P, cols[0], { b: 1, w: 3 });
  for (let i = 0; i < Math.round(w / 78); i++) { const u = (i + 0.5) / Math.round(w / 78), x = (u - 0.5) * w * 0.86, y = 24 + rn(i, k + 1) * h * 0.55, z = 34 + rn(i, k + 2) * 60, hh = 60 + rn(i, k + 3) * h * 0.3, q = 1 - 0.3 * (y / h); paper(c, `M${F(x * q - z / 2)} ${F(y)}L${F(x * q + z / 2)} ${F(y - 10)}L${F(x * q + z * 0.36)} ${F(y + hh)}L${F(x * q - z * 0.3)} ${F(y + hh * 0.8)}Z`, cols[1 + (i % 2)], { sh: 2, sa: 0.12, b: 0.5 }); }
}
export const meander = (c, x0, x1, y, h, col) => { const s = h, n = Math.floor((x1 - x0) / (s * 1.6)), o = x0 + ((x1 - x0) - n * s * 1.6) / 2; for (let i = 0; i < n; i++) { const x = o + i * s * 1.6; paper(c, `M${F(x)} ${F(y + h)}V${F(y)}H${F(x + s * 1.2)}V${F(y + h * 0.72)}H${F(x + s * 0.5)}V${F(y + h * 0.42)}H${F(x + s * 0.78)}V${F(y + h * 0.26)}H${F(x + s * 0.24)}V${F(y + h)}Z`, col, { b: 0.2 }); } };
export const grass = (c, x0, x1, y, k, cols) => { for (let x = x0, i = 0; x < x1; x += 15, i++) paper(c, `M${F(x - 9)} ${y}Q${F(x - 3)} ${F(y + 12 + rn(i, k) * 15)} ${F(x + 9)} ${y}Z`, cols[i % cols.length], { sh: 0.6, b: 0.3 }); };

export class Stage extends Base {
  constructor(sc) { super(sc); this.k = 0; this.fall = []; }
  setTod(n) { this.tod = n; if (this.src) this.src.tod = n; }
  update(dt) { this.t += dt; this.jolt *= Math.pow(0.93, dt); this.src.t = this.t; this.src.jolt = this.jolt; this.src.cheer = this.cheer *= Math.pow(0.972, dt); this.src.pluck = Math.max(0, (this.src.pluck || 0) * Math.pow(0.95, dt)); }
  shadowTop(G, q, a = 0.16) { G.box(q.x - q.w / 2, q.y, q.w, 5, COL(WH, a * 2)); }
}

export class CrotonAir extends Stage {
  constructor(sc) { super(sc); this.src = new Croton(sc); this.tints = this.src.tints; this.dust = 0xe9d9b2; this.bg = 0xcfe3e2; this.sea = 470; this.wet = 1; }
  pieces(A, q) {
    this.src.pieces(only(A, new Set(['cl0', 'cl1', 'sun', 'isle', 'boat', 'cliff', 'cyp', 'olive', 'col', 'ped', 'steps', 'lyre', 'stele', 'brok', 'leaf', 'pp0', 'pp1', 'pp2', 'pp3'])), q * 0.8);
    const cols = ['#d9bf8c', '#e6d0a2', '#c9ab74'];
    A.add('main', [-790, -14, 790, 560], (c) => { rock(c, 1470, 545, 2, cols); paper(c, box(-752, 0, 1504, 62), '#f3e4c0', { sh: 5, sa: 0.2, b: 1, w: 3 }); paper(c, box(-762, -6, 1524, 22), '#fcf3dd', { sh: 2.5, b: 1, w: 2.4 }); meander(c, -735, 735, 27, 24, '#c4603c'); for (let i = -9; i <= 9; i++) paper(c, box(i * 80 - 1, -4, 2, 18), '#d8c595', { b: 0 }); grass(c, -740, 740, 62, 4, ['#93a670', '#a5b581', '#7f9a6a']); }, q * 0.8);
    A.add('side', [-240, -14, 240, 600], (c) => { rock(c, 408, 585, 9, cols); paper(c, box(-212, 0, 424, 54), '#f3e4c0', { sh: 4, sa: 0.2, b: 1, w: 3 }); paper(c, box(-219, -6, 438, 20), '#fcf3dd', { sh: 2.5, b: 1, w: 2.4 }); meander(c, -200, 200, 24, 21, '#2f6d8c'); grass(c, -204, 204, 54, 7, ['#93a670', '#a5b581', '#7f9a6a']); }, q * 0.8);
    A.add('step', [-206, -10, 206, 64], (c) => { paper(c, box(-190, 28, 380, 34), '#ead7ab', { b: 1, w: 2 }); paper(c, box(-192, 0, 384, 30), '#f6e9c8', { sh: 2, b: 1, w: 2 }); paper(c, box(-198, -5, 396, 13), '#fdf6e4', { sh: 2, b: 1, w: 2 }); for (let i = 0; i < 9; i++) { paper(c, dot(-160 + i * 40, 45, 10), i % 2 ? '#c4502f' : '#d3a04a', { sh: 1, b: 0.5 }); paper(c, dot(-160 + i * 40, 45, 4.5), '#fdf6e4', { b: 0.3 }); } }, q);
    A.add('slab', [-152, -14, 152, 50], (c) => { paper(c, 'M-128 24L-96 44L96 44L128 24Z', '#d8c08c', { b: 0.9, w: 2 }); paper(c, box(-133, 0, 266, 27), '#f6e9c8', { sh: 2.5, b: 1, w: 2.4 }); paper(c, box(-139, -5, 278, 12), '#fdf6e4', { sh: 2, b: 1, w: 2 }); meander(c, -122, 122, 11, 13, '#c4603c'); grass(c, -88, 90, 44, 3, ['#93a670', '#7f9a6a']); }, q * 1.2);
    A.add('lift', [-184, -20, 184, 56], (c) => { paper(c, 'M-150 26L-120 48L120 48L150 26Z', '#a8702a', { b: 0.9, w: 2 }); paper(c, box(-163, 0, 326, 29), '#d3a04a', { sh: 2.5, b: 1, w: 2.4 }); paper(c, box(-169, -5, 338, 12), '#f3d58a', { sh: 2, b: 1, w: 2 }); for (let i = 0; i < 8; i++) { const x = -140 + i * 40; paper(c, i % 2 ? `M${x - 9} 24L${x + 9} 24L${x} 10Z` : box(x - 7, 10, 14, 14), '#8a5a24', { b: 0.4 }); } for (const s of [-1, 1]) { paper(c, dot(s * 150, 14, 12), '#8a5a24', { sh: 1, b: 0.6 }); paper(c, dot(s * 150, 14, 5), '#fdf6e4', { b: 0.4 }); } }, q * 1.2);
  }
  back(G) {
    const S = this.src, T = this.tod, sk = [[0x8fc5e0, 0xfbf0d8], [0xe08558, 0xffe3b0], [0x222c5c, 0x8690c4]][T]; this.sky(G, sk[0], sk[1], 0.72); this.layer(0.05);
    if (T === 2) { for (let i = 0; i < 70; i++) G.circle(rn(i) * 2100 - 330, -640 + rn(i, 1) * 440, 1.4 + rn(i, 2) * 1.8, COL(0xfff6d8, 0.5 + 0.4 * Math.sin(this.t * 0.05 + i))); this.s('sun', 1040, -430, { z: 0.7, tint: 0xf4f1ff, sh: 0 }); G.blob(1040, -430, 210, COL(0xcfd6ff, 0.35), 1.6, true); } else { const y = T ? -250 : -440, x = T ? 900 : 1060; this.s('sun', x, y, { z: T ? 1.3 : 1, r: this.t * 0.0015, tint: T ? 0xffd2a0 : WH, sa: 0.08 }); G.blob(x, y, 320, COL(T ? 0xffb070 : 0xfff0c0, 0.35), 1.7, true); }
    this.layer(0.12); this.clouds(G, [[100, -430, 1.1, 0.16, 'cl0'], [900, -330, 0.8, 0.12, 'cl1'], [1600, -470, 1.2, 0.14, 'cl0'], [2300, -360, 0.9, 0.18, 'cl1']], [WH, 0xffe0c4, 0x7f8bc4][T]);
    const w = this.t * 0.02, sea = [0x7fbccb, 0xe0a07c, 0x46568f][T]; this.layer(0.2); this.waves(G, -118, 3, 190, w, COL(tint(sea, 0.34)), 900, -900, 2340, 2); this.s('isle', 300, -100, { sa: 0.1 }); this.s('isle', 1330, -100, { sa: 0.1, sx: -0.7, sy: 0.7 }); this.waves(G, -88, 5, 230, -w * 1.4, COL(tint(sea, 0.2)), 900, -900, 2340, 2); const bx = ((this.t * 0.5) % 2900) - 700; this.s('boat', bx, -66 + Math.sin(this.t * 0.05) * 4, { r: Math.sin(this.t * 0.04) * 0.07, z: 1.1 });
    // mũi đất có đền ở giữa tầm xa
    this.layer(0.42); this.waves(G, -34, 6, 260, w * 1.6 + 1, COL(tint(sea, 0.1)), 1200, -1200, 2640, 2); this.s('cliff', 720, 6, { z: 1.16 }); for (const [x, z] of [[196, 0.9], [250, 1.1], [1190, 1.15], [1240, 0.85], [1290, 1]]) this.s('cyp', x, -84, { z, r: Math.sin(this.t * 0.02 + x) * 0.02, sa: 0.12 });
    { const G0 = this.sc.g, k = 0.74, j = (x) => (this.jolt > 0.5 ? Math.sin(this.t * 2.4 + x) * this.jolt : 0), X = (v) => 720 + v * k, Y = (v) => -50 + v * k; void G0; this.s('steps', X(0), Y(0), { z: k }); for (const v of [-300, -180, -60, 60, 180, 300]) this.s('col', X(v) + j(v), Y(-28), { z: k * 0.86 }); this.s('ped', X(0), Y(-28 - 392 * 0.86 - 60), { z: k * 1.04, sa: 0.2 }); this.crowd(G, X(-240), 7, 60, Y(-26), 0.8, 3); this.s('stele', X(-480), Y(24), { z: k }); this.s('lyre', X(480), Y(24), { z: k }); this.s('olive', X(-760), Y(36), { z: 0.86, r: Math.sin(this.t * 0.018) * 0.012 }); this.s('olive', X(760), Y(36), { z: 0.86, sx: -1, r: Math.sin(this.t * 0.02 + 2) * 0.012 }); }
    this.waves(G, 26, 6, 280, -w * 1.8, COL(sea), 1200, -1200, 2640, 2.4); this.layer(0.7); this.waves(G, 120, 8, 320, w * 2 + 2, COL(shade(sea, 0.93)), 1400, -1700, 3140, 3);
  }
  plat(G, q) {
    const X = q.x, Y = q.y; if (q.k === 'main') { this.s('main', X, Y, { sx: q.w / 1500, dy: 16, sa: 0.2, bl: 9 }); return; } if (q.k === 'side') { this.s('side', X, Y, { sx: (X > 0 ? 1 : -1) * q.w / 420, dy: 16, sa: 0.2, bl: 9 }); return; } if (q.k === 'step') { this.s('step', X, Y, { sx: q.w / 380, sa: 0.24 }); return; }
    const up = -2200, dx = q.w / 2 - (q.k === 'lift' ? 14 : 20), sw = Math.sin(this.t * 0.025 + X) * 5; for (const s of [-1, 1]) { G.line(X + s * dx + 3, Y + 4, X + s * dx * 0.96 + sw + 3, up, 3, COL(SH, 0.12)); G.line(X + s * dx, Y, X + s * dx * 0.96 + sw, up, q.k === 'lift' ? 5 : 3.4, COL(this.c(q.k === 'lift' ? 0x8a5a24 : 0xb08e5c))); }
    this.s(q.k === 'lift' ? 'lift' : 'slab', X, Y, { sx: q.w / (q.k === 'lift' ? 330 : 270), sa: 0.24 });
  }
  // cây cột gãy đứng trên hai mỏm đá, sau lưng người
  mid(G, W) { for (const q of W) if (q.k === 'side') { const s = q.x > 0 ? 1 : -1; this.s('brok', q.x + s * 130, q.y, { z: 0.95, sx: s }); this.s('cyp', q.x + s * 40, q.y, { z: 1.05, r: Math.sin(this.t * 0.02 + q.x) * 0.02 }); } else if (q.k === 'main') { this.s('brok', q.x - q.w * 0.427, q.y, { z: 0.8 }); this.s('olive', q.x + q.w * 0.407, q.y, { z: 0.72, sx: -1, r: Math.sin(this.t * 0.018) * 0.014 }); } }
  front(G) { const w = this.t * 0.03, sea = [0x7fbccb, 0xe0a07c, 0x46568f][this.tod]; this.waves(G, this.sea, 9, 300, w, COL(shade(sea, 0.86), 0.9), 260, -2600, 2600, 4); this.waves(G, this.sea + 44, 10, 360, -w * 1.2, COL(shade(sea, 0.77), 0.96), 900, -2600, 2600, 3); }
}

export class OrbitAir extends Stage {
  constructor(sc) { super(sc); this.src = new Torino(sc); this.tints = this.src.tints; this.dust = 0xe6dcc4; this.bg = 0xd5e2e4; this.sea = 560; this.wet = 0; }
  pieces(A, q) {
    this.src.pieces(only(A, new Set(['cl0', 'cl1', 'sun', 'alp', 'hill', 'gian', 'be', 'vong', 'den', 'chau', 'pp0', 'pp1', 'pp2', 'pp3'])), q * 0.8);
    A.add('side', [-330, -16, 330, 640], (c) => {
      paper(c, box(-292, 0, 584, 640), '#d9b87c', { b: 1, w: 3 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = -219 + i * 146, y = 116 + r * 190; paper(c, `M${x - 48} ${y + 150}V${y + 48}C${x - 48} ${y - 14} ${x + 48} ${y - 14} ${x + 48} ${y + 48}V${y + 150}Z`, '#8d6a49', { b: 0.7 }); paper(c, `M${x - 48} ${y + 150}V${y + 48}C${x - 48} ${y - 14} ${x + 48} ${y - 14} ${x + 48} ${y + 48}L${x + 34} ${y + 52}C${x + 34} ${y + 6} ${x - 34} ${y + 6} ${x - 34} ${y + 52}V${y + 150}Z`, '#6d5039', { b: 0 }); paper(c, `M${x - 8} ${y - 6}L${x + 8} ${y - 6}L${x + 6} ${y + 14}L${x - 6} ${y + 14}Z`, '#f5e9cb', { sh: 1, b: 0.5 }); }
      for (let r = 0; r < 3; r++) paper(c, box(-298, 80 + r * 190, 596, 16), '#f1e2bd', { sh: 2, b: 0.8 }); paper(c, box(-302, 0, 604, 48), '#efe2c2', { sh: 5, sa: 0.2, b: 1, w: 3 }); paper(c, box(-310, -6, 620, 20), '#fdf6e4', { sh: 2.5, b: 1, w: 2.4 }); for (let i = 0; i < 15; i++) { paper(c, `M${-280 + i * 40} 20L${-262 + i * 40} 31L${-280 + i * 40} 42L${-298 + i * 40} 31Z`, i % 2 ? '#7d9c3a' : '#c99a3c', { b: 0.4 }); }
    }, q * 0.8);
    A.add('orb', [-170, -16, 170, 74], (c) => { paper(c, 'M-120 30C-90 66 90 66 120 30Z', '#8a6326', { b: 0.9, w: 2 }); paper(c, dot(0, 46, 21), '#7a5a20', { sh: 2, b: 0.8 }); paper(c, dot(0, 46, 14), '#fdf0bf', { b: 0.6 }); paper(c, box(-148, 0, 296, 30), '#c99a3c', { sh: 2.5, b: 1, w: 2.4 }); paper(c, box(-154, -5, 308, 12), '#f6dc94', { sh: 2, b: 1, w: 2 }); for (let i = 0; i < 13; i++) paper(c, box(-139 + i * 23, 12, i % 3 ? 2.4 : 4.4, i % 3 ? 8 : 13), '#7a5a20', { b: 0 }); }, q * 1.2);
  }
  back(G) {
    const T = this.tod, sk = [[0x93c0d8, 0xf6f0d6], [0xd07e62, 0xffe2b0], [0x1b2652, 0x7484c0]][T]; this.sky(G, sk[0], sk[1], 0.75); this.layer(0.05);
    if (T === 2) for (let i = 0; i < 90; i++) G.circle(rn(i) * 2100 - 330, -700 + rn(i, 1) * 480, 1.2 + rn(i, 2) * 1.7, COL(0xfff6d8, 0.45 + 0.4 * Math.sin(this.t * 0.05 + i)));
    const sx = T === 1 ? 1090 : 330, sy = T === 1 ? -330 : -470; this.s('sun', sx, sy, { z: T ? 1.1 : 0.9, tint: [WH, 0xffcf98, 0xf0f2ff][T], sa: 0.08 }); G.blob(sx, sy, 230, COL([0xfff3c4, 0xffb070, 0xcfd6ff][T], 0.32), 1.7, true);
    this.layer(0.1); this.clouds(G, [[-100, -430, 1, 0.18, 'cl0'], [760, -520, 0.8, 0.14, 'cl1'], [1500, -440, 1.1, 0.17, 'cl0']], [WH, 0xffdcbc, 0x7783ba][T]);
    const hz = [0xb9d0cc, 0xe8bd9c, 0x5a69a6][T]; this.layer(0.16); this.s('alp', 720, -90, { sa: 0.08, z: 1.12 }); G.box(-900, -92, 3300, 1200, COL(this.c(0x9db6bd))); this.layer(0.32); this.s('hill', 720, -40, { sa: 0.14, z: 1.12 }); this.s('hill', -160, 40, { sa: 0.1, z: 0.8 }); this.s('hill', 1620, 40, { sa: 0.1, z: 0.8, sx: -1 }); G.box(-1200, -30, 3900, 1400, COL(this.c(0x88a673))); if (T === 2) G.blobE(720, -280, 130, 100, COL(0xffd88a, 0.3), 1.5, true);
    this.layer(0.5); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const x = 720 + s * (460 + k * 250); this.s('gian', x, 130, { sa: 0.2 }); if (T) for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) if (rn(k * 8 + r * 4 + i, s + 3) > (T === 2 ? 0.4 : 0.7)) { const X = x - 91 + i * 60.6, Y = 130 + (r ? -183 : -257); G.rect(X, Y, 22, 44, COL(0xffdf8e, 0.92)); G.blob(X, Y, 34, COL(0xffc860, 0.4), 1.6, true); } } G.box(-1600, 128, 4700, 1500, COL(this.c(0xcdbd98))); for (let i = 0; i < 9; i++) G.line(-1600, 150 + i * i * 9, 3100, 150 + i * i * 9, 2, COL(this.c(0x9c8a64), 0.35)); this.crowd(G, 150, 14, 86, 172, 0.95, 5);
    void hz;
  }
  mid(G, W, map) {
    // mô hình hệ hành tinh bằng đồng: trụ, vành quỹ đạo, mặt trời ở giữa
    const cx = 0, cy = -20, o = W.filter((q) => q.k === 'orbit'), { rx, ry } = map.P.find((p) => p.k === 'orbit'), w = this.t * 0.012, br = this.c(0xc99a3c), dk = this.c(0x7a5a20), lt = this.c(0xf6dc94); G.line(cx + 6, cy + 8, cx + 6, 900, 34, COL(SH, 0.15)); G.line(cx, cy, cx, 900, 30, COL(dk)); G.line(cx - 4, cy, cx - 4, 900, 12, COL(br)); for (let y = 90; y < 700; y += 130) { G.rect(cx, y, 58, 22, COL(dk), 6); G.rect(cx, y - 2, 50, 12, COL(lt), 4); }
    { const V = [], U = []; for (let i = 0; i < 72; i++) { const h = i / 72 * TAU; V.push(cx + Math.cos(h) * rx, cy + Math.sin(h) * ry); U.push(cx + 6 + Math.cos(h) * rx, cy + 9 + Math.sin(h) * ry); } G.path(U, 16, COL(SH, 0.14), 1, 0, 0, true); G.path(V, 16, COL(dk), 1, 0, 0, true); G.path(V, 10, COL(br), 1, 0, 0, true); G.path(V, 2.6, COL(lt), 1, 0, 0, true); } for (let i = 0; i < 48; i++) { const a = i * TAU / 48; G.circle(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, i % 4 ? 2 : 4, COL(dk)); }
    for (const q of o) { const x = q.x, y = q.y + 46; G.line(cx, cy, x, y, 7, COL(dk, 0.95)); G.line(cx, cy, x, y, 3.4, COL(br)); }
    for (let i = 0; i < 3; i++) this.s('vong', cx, cy, { r: i * 1.05 + w, sx: 1.5 * (0.24 + 0.76 * Math.abs(Math.cos(w * 1.3 + i * TAU / 6))), sy: 1.5, sh: i ? 0 : 1 }); G.circle(cx, cy, 34, COL(dk)); G.circle(cx, cy, 30, COL(this.c(0xf2c14a))); G.circle(cx - 8, cy - 9, 12, COL(this.c(0xfdf0bf), 0.8)); G.blob(cx, cy, 120, COL(0xffe08a, 0.45), 1.6, true);
    for (const q of W) if (q.k === 'side') { const s = q.x > 0 ? 1 : -1; this.s('den', q.x + s * 60, q.y, { z: 1.15 }); G.blob(q.x + s * 60, q.y - 176, this.tod ? 130 : 50, COL(0xffd88a, this.tod ? 0.5 : 0.16), 1.6, true); this.s('chau', q.x + s * 215, q.y, { z: 1 }); this.s('chau', q.x - s * 90, q.y, { z: 0.92 }); }
  }
  plat(G, q) { this.s(q.k === 'orbit' ? 'orb' : 'side', q.x, q.y, { sx: q.k === 'orbit' ? q.w / 300 : (q.x > 0 ? 1 : -1) * q.w / 600, sa: 0.22, dy: q.k === 'orbit' ? 9 : 16 }); }
  front(G) { const c = [WH, 0xffdcbc, 0x7783ba][this.tod], w = this.t * 0.012; this.waves(G, this.sea, 20, 420, w, COL(c, 0.62), 300, -2600, 2600, 0); this.waves(G, this.sea + 62, 22, 340, -w * 1.5 + 2, COL(tint(c, 0.4), 0.9), 900, -2600, 2600, 0); }
}
