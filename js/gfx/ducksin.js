// Toàn bộ phần hình của Duck Sin: vest và xe đen, tiếng hét Nooooo, điện thoại nháy đèn, hai người bạn và đàn vịt.
import { COL } from './gl.js';
import { TAU, ez, cl, lerp, R, shade, kite } from './fx.js';
import { S, M, K, EV } from '../core/const.js';
import { CH } from '../core/data.js';
import { TOP } from './rig.js';

const WH = 0xffffff, INK = 0x12182e, SH = 0x12141c, YEL = 0xffd23f, SKY = 0x63d4ff, X = (v) => v / 20, Y = (v) => -v / 20, C = CH[6];
const flip = (d, a) => (d > 0 ? a : Math.PI - a);
const map = (sc, i, n) => sc.atlas.map[(i ? 'b' : 'a') + n];
function put(sc, G, i, n, x, y, d, z, rot = 0, a = 1, sy = 1) { const s = map(sc, i, n); if (!s) return; G.shadow(s, x + 5, y + 8, rot * d, z * d, z * sy, COL(SH, 0.26 * a), 2.4); G.sprite(s, x, y, rot * d, z * d, z * sy, COL(WH, a), 0); }
const big = (sc, c = '#ffd23f') => sc.st('b', 80, c, '#12182e', 9);
// vịt con lạch bạch: ph là nhịp chân
function duck(sc, G, i, x, y, d, z, ph, big2 = 0) { const b = Math.abs(Math.sin(ph)), w = Math.sin(ph) * 0.13; for (const q of [0, 1]) { const u = Math.sin(ph + q * Math.PI); G.line(x + (q ? 5 : -5) * z * d, y - 12 * z, x + ((q ? 5 : -5) + u * 9) * z * d, y - Math.max(0, -Math.cos(ph + q * Math.PI)) * 6 * z, 5 * z, COL(0xf0803a)); G.line(x + ((q ? 5 : -5) + u * 9) * z * d, y, x + ((q ? 12 : 2) + u * 9) * z * d, y, 5 * z, COL(0xf0803a)); } put(sc, G, i, big2 ? 'duckb' : 'duck', x, y - (10 + b * 5) * z, d, z, w); }

// chữ to dần theo tiếng hét: N O O O O …
function shout(sc, G, x, y, d, up, rg, t, a = 1) {
  const n = Math.max(2, Math.min(up ? 7 : 13, Math.floor(rg / 46))), st = big(sc), ux = up ? 0.5 * d : d, uy = up ? -0.86 : 0; for (let k = 0; k < n; k++) { const q = (k + 0.7) / n, r = 34 + q * rg, w = Math.sin(t * 0.5 - k * 0.9), z = 30 + 40 * q; const ch = d > 0 || up ? (k === 0 ? 'N' : 'O') : (k === 0 ? 'N' : 'O'); sc.txt(ch, st, x + ux * r - uy * w * 9, y + uy * r + ux * w * 13 * (up ? 1 : d), z, { rot: w * 0.16, a: a * cl(t / 4 - k * 0.3) }); }
}
// sóng âm: các vòng cung dày chạy ra, biên độ theo sin
function waves(sc, G, x, y, d, up, rg, t, P, a = 1) {
  const c = up ? -Math.PI / 2 + 0.52 * d : d > 0 ? 0 : Math.PI, sp = up ? 0.7 : 0.52, n = Math.ceil(rg / 74) + 1;
  G.blob(x + Math.cos(c) * rg * 0.4, y + Math.sin(c) * rg * 0.4, rg * 0.75, COL(P.m, 0.26 * a), 1.5, true);
  for (let k = 0; k < n; k++) { const r = ((k * 74 + t * 15) % (n * 74)) + 26; if (r > rg + 30) continue; const q = r / (rg + 30), al = a * (1 - q * q) , w = (13 - 7 * q) * (1 + 0.35 * Math.sin(t * 0.9 + k)); G.arc(x, y, r, w + 7, c - sp, sp * 2, COL(INK, 0.75 * al)); G.arc(x, y, r, w, c - sp, sp * 2, COL(k & 1 ? WH : SKY, al)); }
  for (const s of [-1, 1]) { const p = []; for (let q = 0; q <= 18; q++) { const r = 24 + rg * q / 18, h = c + s * sp * 0.95, am = Math.sin(q * 1.1 - t * 0.8) * 9; p.push(x + Math.cos(h) * r - Math.sin(h) * am, y + Math.sin(h) * r + Math.cos(h) * am); } G.path(p, 7, COL(INK, 0.6 * a), 1); G.path(p, 3.6, COL(YEL, a), 1); }
}
function car(sc, G, i, x, d, t, vx, a = 1) {
  const b = Math.sin(t * 1.3) * 1.6, sp = vx / 20; for (let q = 0; q < 7; q++) { const y = -14 - q * 17, L = 90 + ((q * 53) % 90); kite(G, x - d * 100, y, x - d * (130 + L + Math.sin(t + q) * 18), y, 8, COL(q & 1 ? WH : 0x9aa4c4, 0.65 * a), 0.12); }
  G.blobE(x, 4, 150, 14, COL(SH, 0.5 * a), 1.2); put(sc, G, i, 'car', x, -28 + b, d, 1, Math.sin(t * 0.9) * 0.012 - 0.03, a); for (const w of [-79, 80]) { const s = map(sc, i, 'wheel'); if (s) G.sprite(s, x + w * d, -23, t * 0.55 * d, d, 1, COL(WH, a), 0); }
  const hx = x + d * 134, hy = -52; for (const [w, al] of [[150, 0.18], [90, 0.3], [40, 0.45]]) G.tri(hx, hy, hx + 330 * d, hy - w * 0.35, hx + 330 * d, hy + w * 0.5, COL(0xfff3b0, al * a), 0); G.blob(hx, hy, 60, COL(0xfff3b0, 0.9 * a), 1.4, true); void sp;
}
const CRACK = [[-4, 8, 10, -8, 4, -26, 20, -44], [10, -8, 28, -2, 36, -14], [-4, 8, -20, 16, -26, 34], [-4, 8, 6, 26, -2, 46], [4, -26, -14, -34, -20, -52]];
const SAY = ['MẤY', 'CÁI', 'THẰNG', 'NGANG…'];
// hai người bạn chạy ra hét. one: chỉ một người
function pals(sc, G, i, f, d, t, out, one) {
  if (f.palT === undefined || t < f.palT) f.palN = Math.abs(sc.fig[1 - i].x - f.x) < 290 ? 1 : 0;   // đối thủ đứng sát thì cả hai bạn đứng phía sau, không che ai
  f.palT = t;
  for (const [n, s, k0] of one ? [['pal2', 1, 0]] : [['pal1', -1, 0], ['pal2', 1, 4]]) { const u = ez.back(cl((t - k0) / 9)) * (1 - ez.in(cl(out))), sh = Math.sin(t * 2 + k0) * 2, near = s > 0 && f.palN, x = f.x + d * (near ? (one ? -126 : -222) : s * 118 - 4) + (1 - u) * (near ? -1 : s) * d * 260; if (u <= 0) continue; G.blobE(x, 5, 54, 10, COL(SH, 0.4 * u), 1.1); put(sc, G, i, n, x + sh, Math.sin(t * 1.4 + k0) * -3, s < 0 || near ? d : -d, 0.9, 0.06 * Math.sin(t * 1.7)); if (f.rig.suit) { const g = map(sc, i, 'vgls'); if (g) G.sprite(g, x + sh + 4 * (s < 0 || near ? d : -d), -153, 0, (s < 0 || near ? d : -d) * 0.7, 0.7, COL(WH), 0); } }
}
// miệng người bạn đứng gần đối thủ hơn: tiếng SƠN phát ra từ đây, Duck Sin không hét
const palMouth = (f, d) => [f.x + d * ((f.palN ? -122 : 114) + 26), -f.y - 138];
const mouth = (f) => [f.x + (f.rig.headAt[0] + 14) * f.turn, -f.y + f.rig.headAt[1] + 30];

export const DUCKSIN = {
  front(sc, G, g, o, P, x, y) {
    const d = o.vx > 0 ? 1 : -1, t = o.t; switch (o.k) {
      case K.CAR: car(sc, G, o.ow, x, d, sc.t, o.vx, o.c && !o.v ? 1 : 1); return true;
      case K.WAVE: { // ba tiếng: S, Ơ, NNNN, hoặc từng chữ của câu kia
        const s = ['S', 'Ơ', 'NNN!', ...SAY][o.v], yy = -150, hue = [P.m, YEL, 0xff7a5c, P.m, YEL, 0xff7a5c, 0xff5a8a][o.v]; for (const [r, c, w] of [[200, INK, 40], [200, hue, 28], [190, WH, 9]]) G.arc(x - d * 150, yy, r, w, d > 0 ? -0.75 : Math.PI - 0.75, 1.5, COL(c)); G.blob(x, yy, 190, COL(hue, 0.45), 1.4, true);
        for (let k = 1; k < 4; k++) G.arc(x - d * (150 + k * 30), yy, 180 - k * 26, 9 - k * 2, d > 0 ? -0.6 : Math.PI - 0.6, 1.2, COL(WH, 0.7 - k * 0.17)); sc.txt(s, big(sc, '#ffffff'), x - d * 40, yy + Math.sin(t) * 6, o.v > 2 ? 60 : 96, { rot: Math.sin(t * 0.8) * 0.08 }); return true; }
      case K.FLOCK: for (let q = o.a - 1; q >= 0; q--) duck(sc, G, o.ow, x - d * q * C.u.sp / 20, 2 - Math.abs(Math.sin(sc.t * 0.35 + q)) * 5, d, 0.92 + (q % 3) * 0.08, sc.t * 0.62 + q * 1.3); return true;
      case K.BIGD: { const st = Math.abs(Math.sin(sc.t * 0.26)); G.blobE(x, 5, 110, 14, COL(SH, 0.45), 1.2); duck(sc, G, o.ow, x, 2 - st * 16, d, 2.05, sc.t * 0.26, 1); return true; }
      case K.TO: { // chữ TỜ: bóng to dần trên sàn, rồi rơi rầm xuống
        const c = C.s2, k = cl(o.t / c.tt), after = o.t - c.tt - c.tf, a = after > 24 ? cl((34 - after) / 10) : 1; G.blobE(x, 5, 60 + 90 * k, 8 + 9 * k, COL(SH, (0.25 + 0.45 * k) * a), 1.1); if (after < 0) { const z = 170 - 60 * k, w = o.t < c.lock ? WH : 0xff4a4a; G.arc(x, 2, z, 7, Math.PI, Math.PI, COL(w, 0.8 * k)); if (o.t >= c.lock) for (const s of [-1, 1]) G.line(x + s * 110, -8, x + s * 110, -330, 4, COL(w, 0.45)); }
        if (o.t >= c.tt) { const sq = after >= 0 ? Math.exp(-after / 4) * Math.cos(after * 0.9) : 0; sc.txt('TỜ', big(sc, '#ff5a4a'), x + sq * 10, y - 96 + sq * 22, 190 * (1 + 0.12 * sq), { a, rot: after >= 0 ? 0.05 + sq * 0.05 : -0.06 }); } return true; }
      default: return false;
    }
  },
  self(sc, G, g, i, p, f, P) {
    const d = p.face, t = sc.t;
    // vịt con theo sau thành hàng: đi trễ dần theo người
    const H = f.ducks || (f.ducks = [0, 1, 2, 3, 4].map((k) => f.x - d * (58 + k * 30))); for (let k = 0; k < 5; k++) { const lead = k ? H[k - 1] : f.x, gap = k ? 34 : 64, dx = lead - H[k]; if (Math.abs(dx) > 900) H[k] = lead - d * gap; else if (Math.abs(dx) > gap) H[k] += (dx - Math.sign(dx) * gap) * 0.16; if (k < p.duck) { const mv = Math.abs(dx) > gap + 3; duck(sc, G, i, H[k], 4, mv ? Math.sign(dx) : d, 0.6, mv ? t * 0.7 + k : 0.4 * Math.sin(t * 0.07 + k)); } }
    // rạn như thủy tinh: vết nứt trắng trên người; hăng: viền đỏ rực bên ngoài
    if (p.vo > 0) { const h = p.hang > 0, left = p.vo, a = cl(left / 40) * (left < 60 && Math.floor(t / 5) & 1 ? 0.4 : 1), y0 = -f.y - 104; if (h) { G.blobE(f.x, y0, 100, 140, COL(0xff4a2a, 0.3 * a), 1.3); for (let k = 0; k < 6; k++) { const q = (t * 0.03 + k / 6) % 1, x0 = f.x + Math.sin(k * 2.4) * 62; kite(G, x0, -f.y - 20 - q * 190, x0 + Math.sin(t * 0.2 + k) * 8, -f.y - 62 - q * 190, 7 * (1 - q), COL(k & 1 ? YEL : 0xff5a3a, a * (1 - q)), 0.4); } }
      for (const L of CRACK) { const q = L.map((v, n) => (n & 1 ? y0 + v : f.x + v * d)); G.path(q, 6, COL(INK, 0.45 * a), 1); G.path(q, 3, COL(0xe6f8ff, a), 1); } }
    if (p.suit > 0 && p.suit < 90 && (Math.floor(t / 5) & 1)) G.circle(f.x, -f.y - 120, 100, COL(WH, 0.25), 4);
    if (p.st !== S.ATK) return;
    if (p.mv === M.S2 && p.mvv) { const c = C.s2, q = p.mf - c.s, L = 3 * c.gE, end = L + c.tt + c.tf + c.rE; pals(sc, G, i, f, d, p.mf + 3, (q - end + 9) / 9, 1); if (q >= 0 && q < end - 9 && !(q > L + 12 && q < L + c.tt)) { const [x, y] = palMouth(f, d); waves(sc, G, x, y, d, 0, 200, t, P, 0.8); } }
    else if (p.mv === M.S2 && p.mph === 1) {
      const q = p.mf, rg = Math.min(C.s2.rgm, C.s2.rg + C.s2.rgk * q) / 20 + 30, [x, y] = mouth(f); waves(sc, G, x, y, d, 0, rg, t, P); shout(sc, G, x, y, d, 0, rg, q); // vòng hơi còn lại
      const left = 1 - q / C.s2.max, bx = f.x - d * 78, by = -f.y - 214; G.circle(bx, by, 21, COL(INK)); G.circle(bx, by, 17, COL(0x33405f)); G.arc(bx, by, 11.5, 11, -Math.PI / 2, TAU * left, COL(left < 0.25 ? 0xff5a4a : SKY)); sc.txt('hơi', sc.st('u', 40, '#ffffff', '#12182e', 5), bx, by + 30, 16);
    }
    if (p.mv === M.S3) { const s = p.mvv ? C.s3.sE : C.s3.sW, h = [f.x + (f.rig.hand[0] + 14) * f.turn, -f.y + f.rig.hand[1] - 26]; if (p.mf < s) { const k = p.mf / s; G.circle(h[0], h[1], 70 * (1 - k) + 12, COL(p.mvv ? 0xff5a8a : WH, k), 5); if (p.mvv) { // khung ngắm chụp ảnh
          const v = sc.fig[1 - i], z = 96 + 70 * (1 - ez.out3(k)), y = -v.y - 116, on = Math.abs(v.x - f.x) < (C.s3.rgE + 1200) / 20 && (v.x - f.x) * d > -40; for (const a of [-1, 1]) for (const b of [-1, 1]) { G.path([v.x + a * z, y + b * (z - 30), v.x + a * z, y + b * z, v.x + a * (z - 30), y + b * z], 9, COL(INK, 0.8), 1); G.path([v.x + a * z, y + b * (z - 30), v.x + a * z, y + b * z, v.x + a * (z - 30), y + b * z], 5, COL(on ? WH : 0xff5a4a), 1); } if (Math.floor(p.mf / 4) & 1) G.circle(v.x + z - 14, y - z + 14, 6, COL(0xff3a3a)); } } }
    if (p.mv === M.U) { const c = C.u, q = p.mf - c.s; const end = 3 * c.gap + c.r; pals(sc, G, i, f, d, p.mf + 3, (q - end + 9) / 9); if (q >= 0 && q < end - 9) { const [x, y] = palMouth(f, d); waves(sc, G, x, y, d, 0, 240, t, P, 0.8); } }
  },
  whoosh({ sc, F, f, P, d, mv, at, sl, th, late, rc, delay }) {
    // vệt sóng sin sau mỗi đòn
    const sin = (x0, y0, L, A, o = {}) => late(() => F.add(16, (G, t, k) => { const p = [], u = ez.out3(cl(k * 2)), a = 1 - k; for (let q = 0; q <= 20; q++) { const v = q / 20 * u; p.push(f.x + (x0 + v * L * (o.c ?? 1)) * d, -f.y - y0 - v * L * (o.s ?? 0) - Math.sin(v * 12.6) * A); } G.path(p, 15 * a, COL(INK, 0.8 * a), 1); G.path(p, 9 * a, COL(YEL, a), 1); G.path(p, 3 * a, COL(WH, a), 1); }), delay, 1);
    if (mv === M.W) { th({ at: at(0, 122), x0: 30, len: rc - 30, w: 40, life: 11 }); sin(40, 122, rc, 16); } else if (mv === M.JW) { sl({ at: at(16, 74), r: rc - 34, a0: -0.7, sw: 1.9, w: 26, life: 10 }); }
    else if (mv === M.E) { late(() => sc.shake(6), 5); F.num(f.x + 64 * d, -f.y - TOP[6] - 2, 'BỰA!', big(sc, '#ffd23f'), 58, { rot: -0.1 * d, vx: 1.5 * d, up: 0.4, life: 30, tag: 'bua' + d }); sl({ at: at(14, 104), r: rc - 20, a0: 1.4, sw: -2.5, w: 46, life: 15 }); sin(30, 90, rc + 20, 30); late(() => { F.star(f.x + rc * d, -f.y - 128, 40, YEL, { n: 8 }); }, delay + 2); } else if (mv === M.D) { sl({ at: at(46, 118), r: 124, a0: 1.5, sw: -2.95, w: 48, ex: 0.8, ey: 1.4, life: 17 }); sin(40, 60, 190, 20, { c: 0.35, s: 1 }); }
    else if (mv === M.JE) { late(() => { F.ring(f.x, -f.y, 20, 130, YEL, 16, 14); F.num(f.x, -f.y - 40, 'QUẠC!', big(sc), 40, { rot: -0.08, life: 34 }); }, delay + 2); } void P;
  },
  dash(sc, F, e, p, f, P) { const x = X(e.b), d = e.c, L = Math.abs(C.dash.len) / 20; F.add(26, (G, t, k) => { const pts = [], u = ez.out3(cl(k * 1.7)), a = 1 - k; for (let q = 0; q <= 36; q++) { const v = q / 36 * u; pts.push(x + d * v * (L + 40), -6 - 15 * (1 - Math.cos(v * 12.6 + t * 0.2))); } G.path(pts, 20 * a + 2, COL(INK, 0.75 * a), 1); G.path(pts, 13 * a + 1, COL(P.m, a), 1); G.path(pts, 5 * a, COL(WH, a), 1); }, 0); },
  event(sc, F, g, e, p, f, P) {
    const d = f.face, dust = sc.stage.dust || 0xe8dfc8;
    if (e.t === EV.SPAWN) return e.a >= K.CAR && e.a <= K.TO; if (e.t !== EV.DUK) return false;
    const x = X(e.b), y = Y(e.c), v = sc.fig[1 - e.p]; switch (e.a) {
      case 0: { const s = map(sc, e.p, 'vgls'); F.add(8, (G, t, k) => { const h = f.rig.headAt; if (s) G.sprite(s, f.x + h[0] * f.turn, -f.y + h[1] - 190 * (1 - ez.in(k)), (1 - k) * 5, d * f.rig.scale, f.rig.scale, COL(WH), 0); }); break; }
      case 1: { const y0 = -f.y - 110; F.smoke(f.x, 10, 0x3a3d4c, 1); F.ring(f.x, y0, 30, 170, 0x2a2d3a, 20, 22); F.rays(f.x, y0, 40, 210, 14, WH, 14, 8); F.star(f.x + 26 * d, -f.y - 176, 26, WH, { n: 4, life: 20 }); sc.dimKick(0.35, 0x0b0d16); f.fl = 5; f.fc = WH; break; }
      case 2: F.smoke(f.x, 6, 0xdfe6f2, 0.8); F.ring(f.x, -f.y - 110, 20, 120, P.m, 16, 10); break;
      case 3: F.num(f.x - 60 * d, -f.y - TOP[6] - 8, 'BÍP BÍP!', big(sc), 52, { rot: -0.06 * d, vx: 2 * d, life: 42 }); F.smoke(X(e.c), 8, dust, 1.2, -d); break;
      case 4: { sc.shake(17); sc.flash(WH, 0.35, 0.06); sc.punch(0.07, x, y, d * 14, -4); F.hit(x, y, flip(d, -0.5), 2.4, P, P, { c: YEL, s: 40 }); F.focus(x, y, 16, { c: WH, r: 250 }); F.slam(x, 1.6, P, dust); F.shock(x, y, 360, 0.04); F.num(x, y - 130, e.c === 1 ? 'RẦM!' : 'KÍTTT!', big(sc, e.c === 1 ? '#ff6a4a' : '#ffffff'), 88, { rot: -0.1, life: 52, vx: 0 }); for (let q = 0; q < 14; q++) F.p(x, y + R(-30, 30), d * R(4, 14), R(-12, -2), { k: 1, c: [0x15161d, 0xc9d2db, YEL][q % 3], s: R(5, 11), life: 50, g: 0.5 }); break; }
      case 5: { const m = mouth(f); F.ring(m[0], m[1], 10, 110, WH, 14, 14); sc.shake(5); break; }
      case 6: F.ring(x, 4, 20, 120, WH, 16, 10, { flat: 0.2, layer: 0 }); F.smoke(x, 6, dust, 0.8); break;
      case 7: { const n = e.c, m = mouth(f), rg = X(e.d) + 40; if (n >= C.s2.big) { const ux = e.b ? 0.5 * d : d, uy = e.b ? -0.86 : 0; sc.shake(12); sc.punch(0.045, m[0] + ux * 160, m[1] + uy * 160, d * 12, 0); F.shock(m[0] + ux * 120, m[1], Math.min(560, rg + 120), 0.05, 26); F.ring(m[0] + ux * rg * 0.5, m[1] + uy * rg * 0.5, 40, 260, SKY, 22, 26); F.num(m[0] + ux * rg * 0.55, m[1] + uy * rg * 0.5 - 60, 'NOOOOO!!!', big(sc), 82, { rot: -0.07 * d, vx: 3 * d, life: 40 }); } for (let q = 0; q < 3; q++) F.p(m[0], m[1], d * R(1, 3), R(1, 3), { k: 2, c: 0x9fe4ff, s: 5, life: 30, g: 0.3 }); F.num(f.x, -f.y - TOP[6] - 6, 'hộc… hộc…', sc.st('u', 40, '#cfefff', '#12182e', 6), 21, { rot: 0, vx: 0, life: 34 }); break; }
      case 8: { F.add(20, (G, t, k) => { const a = 1 - k; for (const s of [1, -1]) { const q = []; for (let j = -14; j <= 14; j++) q.push(x + j * 9, y + s * Math.sin(j * 0.6 + t * 0.3) * 34 * a); G.path(q, 7 * a + 1, COL(s > 0 ? YEL : SKY, a), 1); } }); F.ring(x, y, 10, 110, WH, 16, 12); F.num(x, y - 60, 'sin x + sin(x+π) = 0', sc.st('m', 60, '#ffffff', '#12182e', 6), 27, { rot: 0, vx: 0, life: 56 }); break; }
      case 9: { const h = [f.x + (f.rig.hand[0] + 14) * f.turn, -f.y + f.rig.hand[1] - 26], L = Math.abs(x - f.x) + 50, sp = e.b ? 150 : 170; sc.flash(WH, e.b ? 0.5 : 0.32, 0.06); sc.punch(0.02, h[0], h[1], -d * 6, 0); F.star(h[0], h[1], 64, 0xfff6c8, { n: 10, life: 14 });
        F.add(e.b ? 22 : 17, (G, t, k) => { const a = 1 - k, x1 = f.x + d * L; for (let q = 0; q < 7; q++) { const u = q / 7 * 2 - 1, w = (u + 1 / 7) * sp; G.tri(h[0], h[1], x1, h[1] + w - sp * 0.12, x1, h[1] + w + sp * 0.12, COL(q & 1 ? 0xffe1ec : 0xfff6c8, 0.85 * a), 0); } G.blob(h[0], h[1], 230, COL(WH, 0.8 * a), 1.4, true); }); F.num(f.x + 20 * d, -f.y - TOP[6] - 12, 'NHÌN ĐÂY NÀY!', big(sc), 42, { rot: -0.05 * d, vx: 0, life: 52 });
        if (e.b && (v.x - f.x) * d < L && (v.x - f.x) * d > -30) { const X0 = v.x, Y0 = -v.y - 118; F.add(66, (G, t, k) => { const z = 1 + 0.5 * (1 - ez.out3(cl(t / 8))), a = cl((1 - k) * 5) * cl(t / 3); for (const [w, c] of [[22, INK], [15, WH]]) { G.rect(X0, Y0, 214 * z, 262 * z, COL(c, a), 4, w, -0.05); } G.rect(X0, Y0 + 128 * z, 214 * z, 38 * z, COL(WH, a), 3, 0, -0.05); sc.txt('MnF VMO 2027', sc.st('b', 60, '#d8433b', '#ffffff', 0), X0 + 5, Y0 + 129 * z, 21, { a, rot: -0.05 }); }, 1); } break; }
      case 11: { const n = e.b; F.num(f.x - 70 * d, -f.y - 60, `+1 vịt (${n})`, sc.st('b', 60, '#ffe27a', '#12182e', 6), 22, { rot: 0, vx: -d, life: 40, tag: 'v' + e.p }); F.burst(f.x - 70 * d, -20, 6, [YEL, WH], { v0: 2, v1: 6 }); break; }
      case 12: { const x0 = f.x + 40 * d, y0 = -f.y - 120; F.add(26, (G, t, k) => { duck(sc, G, e.p, x0 - d * 130 * k, y0 - 140 * Math.sin(k * 3), d, 0.8, t); }); F.num(x0, y0 - 40, 'Quạc! −50%', big(sc), 26, { rot: 0, life: 44 }); F.burst(x0, y0, 9, [YEL, WH], { k: 1 }); break; }
      case 13: sc.dimKick(0.55, shade(P.d, 0.4)); F.focus(f.x, -130, 22, { c: P.l, r: 260 }); for (const s of [-1, 1]) F.smoke(f.x + s * 130, 8, dust, 1, -s); break;
      case 14: { const m = palMouth(f, d), wx = f.x - (f.palN ? 172 * d : 0), c = ['#ffffff', '#ffd23f', '#ff7a5c'][e.b]; sc.shake(9 + e.b * 3); sc.punch(0.03 + e.b * 0.012, m[0] + 120 * d, m[1], d * 10, 0); F.ring(m[0], m[1], 30, 230, WH, 18, 22); F.shock(m[0] + 60 * d, m[1], 380, 0.04); F.num(wx + (e.b - 1) * 100, -TOP[6] - 70, ['S', 'Ơ', 'NNNNN!'][e.b], big(sc, c), 92 + e.b * 8, { rot: (e.b - 1) * 0.08, vx: 0, up: 0.3, life: 62 - e.b * 15 }); break; }
      case 15: F.smoke(X(e.c), 12, dust, 1.3, d); break;
      case 16: { sc.shake(24); sc.flash(0xfff2b0, 0.45, 0.05); sc.punch(0.09, x, y, d * 14, -8); F.hit(x, y, flip(d, -0.6), 3, P, P, { c: YEL, s: 46 }); F.star(x, y, 150, YEL, { n: 14, life: 24 }); F.focus(x, y, 20, { c: 0xfff2b0, r: 280, n: 40 }); F.slam(x, 2.2, P, dust); F.shock(x, y, 540, 0.055, 30); F.num(x, y - 150, 'QUẠCCC!!!', big(sc), 96, { rot: -0.08, vx: 0, life: 70 }); for (let q = 0; q < 26; q++) F.p(x, y, R(-10, 12), R(-14, -2), { k: 1, c: q & 1 ? YEL : 0xfff6d8, s: R(6, 13), life: 80, g: 0.16, dr: 0.95 }); break; }
      case 21: F.burst(f.x, -f.y - 104, 14, [WH, 0xbfeaff], { v0: 3, v1: 8 }); F.num(f.x, -f.y - TOP[6] - 10, 'Hết hăng, còn rạn!', sc.st('b', 60, '#c8f0ff', '#12182e', 7), 30, { rot: 0, vx: 0, life: 56 }); break;
      case 22: F.ring(f.x, -f.y - 104, 30, 210, 0xff4a2a, 22, 22); F.num(f.x, -f.y - TOP[6] - 10, 'HĂNG! đánh đau, thủ yếu', sc.st('b', 60, '#ffb199', '#3a0d08', 7), 30, { rot: 0, vx: 0, life: 70 }); break;
      case 24: for (const q of [-70, 0, 70]) F.smoke(X(e.c) + q, 24, 0xdfe6f2, 1.5); break;
      case 23: F.smoke(f.x, 6, 0xdfe6f2, 0.8); break;
      case 17: { const m = palMouth(f, d); sc.shake(4 + e.b); F.ring(m[0], m[1], 20, 150, WH, 12, 18); F.num(m[0] + d * 20 + (e.b & 1 ? 26 : -26), m[1] - 110 - (e.b & 1) * 26, SAY[e.b], big(sc, ['#ffffff', '#ffd23f', '#ff7a5c', '#ff9ac0'][e.b]), 52 + e.b * 6, { rot: (e.b & 1 ? 1 : -1) * 0.06, vx: 0, up: 0.3, life: 30 + (e.b === 3 ? 14 : 0) }); break; }
      case 18: { const m = palMouth(f, d); F.ring(m[0], m[1], 30, 260, 0xff5a4a, 22, 20); F.shock(m[0], m[1], 380, 0.04); break; }
      case 19: { sc.shake(30); sc.flash(WH, 0.5, 0.06); sc.punch(0.1, x, -120, 0, 26); F.slam(x, 2.8, P, dust); F.shock(x, -60, 620, 0.065, 32); F.focus(x, -90, 20, { c: WH, r: 280, n: 36 }); for (const s of [-1, 1]) F.smoke(x + s * 90, 10, dust, 1.4, s); if (e.c) F.star(x, -90, 170, 0xff5a4a, { n: 14, life: 20 }); break; }
      default: break;
    }
    return true;
  },
  tick(sc, g, o) { const F = sc.fx, d = o.vx > 0 ? 1 : -1, x = X(o.x); if (o.k === K.CAR && o.t % 2 === 0) { F.dust(x - d * 80, -d, 2, 0xd8d2c4); if (o.t % 4 === 0) F.p(x - d * 128, -24, -d * 3, -1, { k: 4, c: 0x4a4d5c, s: 14, life: 26, g: -0.04, a: 0.7 }); } else if ((o.k === K.FLOCK || o.k === K.BIGD) && o.t % 5 === 0) { F.dust(x, -d, 2, 0xe8dfc8); if (o.k === K.BIGD) F.p(x, -90, R(-2, 2), R(-3, 0), { k: 1, c: YEL, s: 8, life: 46, g: 0.1 }); } },
};
void lerp;
