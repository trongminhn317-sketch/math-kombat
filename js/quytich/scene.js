// Cảnh của chế độ vật lý: chỉ đọc trạng thái trận, không bao giờ sửa. Dùng lại bộ vẽ, hiệu ứng và hình nhân vật của game.
import { GL, COL } from '../gfx/gl.js';
import { Atlas, TextStore } from '../gfx/paper.js';
import { addChar, facePic, PAL } from '../gfx/art/chars.js';
import { FX, cl, lerp, ez, hx, R, tint, shade, kite, strip, dash, node, TAU } from '../gfx/fx.js';
import { ORBIT, BODY } from '../gfx/orbit.js';
import { bold, comet } from '../gfx/moves.js';
import { planet } from '../gfx/lagrange.js';
import { fsprite } from '../gfx/math.js';
import { PRig } from './prig.js';
import { ART } from './stage2.js';
import { P as HP, N, H, HF, T, C, NP } from './phys.js';
import { MAPS, plats } from './maps.js';
import { CD, UR, VH } from './sim.js';

const F_BIG = 'Dela, "Be Vietnam Pro", sans-serif', F_UI = '"Be Vietnam Pro", sans-serif', F_MATH = 'Stix, "STIX Two Text", "Times New Roman", serif';
const num = (p) => ({ m: hx(p.m), l: hx(p.l), d: hx(p.d), w: hx(p.w), name: p.name });
const WH = 0xffffff, INK = 0x1d1f29, SH = 0x12141c, GOLD = 0xffd23a, BK = 0x22252b, GI = [0, 7];   // số thứ tự nhân vật trong game
export const NAME = ['Pythagoras', 'Lagrange'];
const cla = (v, a, b) => (v < a ? a : v > b ? b : v);

export class Scene {
  constructor(canvas, opt = {}) {
    this.opt = { q: 1, shake: 1, flash: 1, ...opt }; this.g = new GL(canvas, this.opt.q); this.g.onrestore = () => { this.up(); }; this.fx = new FX(this); this.fx.floorAt = (x, y) => this.floorAt(x, y); this.t = 0; this.fonts = {}; this.cam = { x: 0, y: -200, s: 0.6 }; this.pk = { m: 0, x: 0, y: 0, ox: 0, oy: 0, vx: 0, vy: 0 };
    this.sh = this.shx = this.shy = 0; this.dim = this.dimT = 0; this.dimC = 0x15171f; this.inv = 0; this.fl = { a: 0, c: WH, d: 0.1 }; this.safe = { l: 0, r: 0, t: 0, b: 0 }; this.mi = -1; this.f = []; this.tods = [0, 0]; this.zoomK = 0; this.k0 = 1; this.hud = 1;
  }
  resize(w, h, dpr) { this.g.resize(w, h, dpr); this.ts = Math.max(1, Math.min(2.2, this.g.h / 720)); this.text = new TextStore(this.g, this.opt.q > 0 ? 2048 : 1024); this.fx.max = [50, 90, 160][this.opt.q]; }
  up() { if (this.A) this.g.upload('tex', this.A.canvas, true); if (this.B) this.g.upload('stg', this.B.canvas, true); this.text && this.text.reset && this.text.reset(); }
  load(ch) {
    if (this.chs && this.chs[0] === ch[0] && this.chs[1] === ch[1]) return; this.chs = [...ch]; const q = this.opt.q, res = [1.4, 1.9, 2.4][q], A = new Atlas(2048), gc = ch.map((c) => GI[c]); addChar(A, gc[0], 'a', 0, res); addChar(A, gc[1], 'b', gc[0] === gc[1], res);
    if (!A.build(4096)) { A.list.forEach((s) => (s.res *= 0.7)); A.build(4096); } this.A = A; this.g.upload('tex', A.canvas, true); this.pal = gc.map((c) => { const p = num(PAL[c]); if (c === 7) p.sk = ORBIT; return p; }); this.rig = gc.map((c, i) => new PRig(A, i ? 'b' : 'a', c, PAL[c]));
  }
  setMap(mi, tod) {
    if (mi !== this.mi) { this.mi = mi; const S = (this.stage = new ART[MAPS[mi].art](this)), A = new Atlas(2048, 2), q = [0.7, 1, 1.35][this.opt.q]; S.pieces(A, q); let n = 0; while (!A.build(4096) && n++ < 8) A.list.forEach((s) => (s.res *= 0.85)); this.B = A; this.g.upload('stg', A.canvas, true); this.sp = A.map; }
    this.stage.setTod(tod);
  }
  // ---- chữ ----
  top(y, m = 60) { return Math.max(y, (m + this.safe.t - this.g.oy) / this.g.cs); }
  st(f, s, c, o, ow, x) { const k = f + s + c + o + ow + (x || ''); return this.fonts[k] || (this.fonts[k] = { k, f: f === 'b' ? F_BIG : f === 'm' ? F_MATH : F_UI, i: f === 'm' && x !== 'n' ? 1 : 0, w: f === 'b' ? 400 : f === 'm' ? 700 : 900, s: Math.round(s * this.ts), c, o, ow: ow * this.ts }); }
  txt(str, st, x, y, size, o = {}) { const s = this.text.get(str, st); if (!s) return 0; const z = size / st.s, w = s.adv * z, dx = o.al ? -o.al * w / 2 : 0; this.g.sprite(s, x + dx, y, o.rot || 0, z * (o.sx || 1), z * (o.sy || 1), COL(o.tint ?? WH, o.a ?? 1), o.fl ? COL(o.fc ?? WH, o.fl) : 0); return w; }
  num(str, x, y, size, o) { return this.txt(str, this.st('b', 60, '#ffffff', '#22252b', 6), x, y, size, o); }
  math(str, x, y, size, o = {}) { return this.txt(str, this.st('m', 60, o.c || '#22252b', o.o === undefined ? '#ffffff' : o.o, o.ow ?? 6), x, y, size * this.k0, o); }
  fm(k, x, y, size, o = {}) { const s = fsprite(this.text, k, Math.round(44 * this.ts), o.c || '#22252b', '#ffffff', 4 * this.ts); if (!s) return 0; const z = size * this.k0 / s.px, w = s.w * z; this.g.sprite(s, x, y, 0, z, z, COL(WH, o.a ?? 1), 0); return w; }
  // ---- máy quay ----
  world(p) { const c = this.cam, k = this.pk, z = 1 + k.m * p, s = Math.pow(c.s, 0.35 + 0.65 * p) * z; this.g.cam(720 + (c.x + (k.m ? (k.x - c.x) * (1 - 1 / z) : 0)) * p, -205 * (1 - p) + c.y * p, s, (this.shx + k.ox) * p, (this.shy + k.oy) * p); }
  W1() { const c = this.cam, k = this.pk, z = 1 + k.m; this.g.cam(k.x - (k.x - c.x) / z, k.y - (k.y - c.y) / z, c.s * z, this.shx + k.ox, this.shy + k.oy); this.k0 = cla(0.95 / c.s, 1, 1.9); }
  shake(v) { if (this.opt.shake) this.sh = Math.min(20, Math.max(this.sh, v)); }
  punch(v, x, y, dx = 0, dy = 0) { if (!this.opt.shake) return; const k = this.pk; if (v >= k.m) { k.m = Math.min(0.09, v); k.x = x; k.y = y; } k.vx = cla(k.vx - dx * 0.4, -12, 12); k.vy = cla(k.vy - dy * 0.4, -12, 12); }
  dimKick(a, c) { if (a > this.dim) { this.dim = a; if (this.dimT < 0.05) this.dimC = c; } }
  flash(c, a, d = 0.12) { if (this.opt.flash && a > this.fl.a) this.fl = { a, c, d }; }
  invert(n) { if (this.opt.flash) this.inv = n; }
  floorAt(x, y) { let g = 1e6; if (this.W) for (const q of this.W) if (Math.abs(x - q.x) < q.w / 2 && q.y > y - 14 && q.y < g) g = q.y; return g; }

  // ---- ghi lại trạng thái sau mỗi khung luật ----
  reset(S) {
    this.fx.clear(); this.f = S.p.map((q) => ({ a: new Float64Array(NP * 2), b: new Float64Array(NP * 2), hpS: 100, hpT: 0, fl: 0, fc: WH, sq: null, tr: [], gh: [], pop: 0, hd: [0, 0] })); this.W = S.W; this.W0 = S.W; this.snap(S); for (const f of this.f) { f.a.set(f.b); f.p = new Float64Array(f.b); } this.k9 = 0; this.camOn = 0; this.fit(S, 1); this.camOn = 1; this.stage && (this.stage.jolt = 0); this.dimT = 0; this.koT = 0;
  }
  snap(S) { this.W0 = this.W; this.W = S.W; S.p.forEach((q, i) => { const f = this.f[i]; f.a.set(f.b); for (let j = 0; j < NP; j++) { f.b[2 * j] = q.b.p[j].x; f.b[2 * j + 1] = q.b.p[j].y; } }); }
  fit(S, k) {
    const a = this.f[0].p || this.f[0].b, b = this.f[1].p || this.f[1].b, map = S.map, g = this.g; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const ap = S.p.map((q, i) => { const f = this.f[i], v = q.b.p[0].vy, py = (i ? b : a)[1]; if (q.b.gr > 0 || q.b.stun > 0 || q.ko) f.ap = 1e9; else if (v < -6) f.ap = py - v * v / 1.2; else if (v > 6) f.ap = 1e9; return Math.min(py, f.ap ?? 1e9); }); S.p.forEach((q, i) => { const p = [(i ? b : a)[0], ap[i]], x = cla(p[0], -map.wall, map.wall), fl = this.floorAt(p[0], p[1] + 40) - 95, y = cla(fl < 2000 && p[1] < fl ? Math.min(fl, p[1] + 170) : p[1], -1650, map.kill - 260); if (q.ko === 2 && S.ph === 2) return; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y - 190); y1 = Math.max(y1, y + 120); });
    if (x0 > x1) { x0 = -300; x1 = 300; y0 = -300; y1 = 100; } for (const o of S.o) if (o.k === 'tri') { x0 = Math.min(x0, o.x - 330); x1 = Math.max(x1, o.x + 330); y0 = Math.min(y0, o.y - 300); y1 = Math.max(y1, o.y + 260); }
    const nut = this.me >= 0, w = x1 - x0 + (nut ? 820 : 560), h = y1 - y0 + (nut ? 440 : 330), solo = S.ph === 2 && S.pt > 30 ? 1 : 0, nr = cl((640 - Math.abs(a[0] - b[0])) / 360) * cl((420 - (y1 - y0 - 310)) / 260), nz = nr * nr * (3 - 2 * nr), s = cla(Math.min(g.vw / w, g.vh / h), 0.42, solo ? 0.96 : 0.72 + 0.1 * nz), c = this.cam, X = (x0 + x1) / 2, Y = cla((y0 + y1) / 2 + (nut ? 24 : -30) / s - (nut ? 34 + 46 * nz : 0), -1420, nut ? 300 : 180), lk = k === 1 && !this.camOn, tp = Math.min(...S.p.map((q, i) => q.ko === 2 ? 1e9 : Math.max(-1700, (i ? b : a)[1]))) - 165 - (nut ? 30 : 0), tq = Math.min(tp, Math.max(-1700, Math.min(...S.p.map((q, i) => q.ko === 2 ? 1e9 : ap[i]))) - 165 - (nut ? 110 : 60)), Yt = Math.min(Y, tq + g.vh / 2 / s), ot = cla((c.y - g.vh / 2 / c.s - tp) / 120 + 0.6, 0, 1); if (lk) { c.s = s; c.x = X; c.y = Y; this.cv = { x: 0, y: 0, s: 0 }; }
    // lò xo tắt dần: máy quay vào đà rồi mới chạy, không giật theo từng cú nhảy
    else { const v = this.cv, W = { x: 0.13, y: 0.085 + 0.2 * ot + (tq < tp - 60 ? 0.03 : 0), s: s < c.s ? 0.13 : 0.055 }, G = { x: X, y: Yt, s }; for (let r = k; r > 0; r -= 1) { const h = Math.min(1, r); for (const n of ['x', 'y', 's']) { const w = W[n]; v[n] += ((G[n] - c[n]) * w * w - 2 * w * v[n]) * h; c[n] += v[n] * h; } } }
    const lim = Math.max(0, map.wall + 60 - g.vw / 2 / c.s); c.x = cla(c.x, -lim, lim); }

  // ---- cập nhật phần chỉ để nhìn. al: phần lẻ giữa hai khung luật ----
  update(S, dt, al, frozen) {
    this.t += dt; const t = this.t; this.stage.update(dt); this.sh *= Math.pow(0.86, dt); if (this.sh < 0.3) this.sh = 0; const a = t * 1.7; this.shx = Math.sin(a * 1.9) * this.sh; this.shy = Math.cos(a * 2.6) * this.sh * 0.8;
    const k = this.pk; k.m *= Math.pow(0.84, dt); if (k.m < 0.0005) k.m = 0; for (let r = dt; r > 0; r -= 1) { const h = Math.min(1, r); k.vx += (-k.ox * 0.2 - k.vx * 0.34) * h; k.vy += (-k.oy * 0.2 - k.vy * 0.34) * h; k.ox += k.vx * h; k.oy += k.vy * h; }
    this.dim += (this.dimT - this.dim) * (1 - Math.pow(0.8, dt)); this.fl.a = Math.max(0, this.fl.a - this.fl.d * dt); this.inv -= dt; this.fx.update(dt * (frozen ? 0.35 : 1));
    const P = (this.Wi = this.W.map((q, i) => { const o = this.W0[i] || q; return { ...q, x: lerp(o.x, q.x, al), y: lerp(o.y, q.y, al) }; })); void P;
    S.p.forEach((q, i) => {
      const f = this.f[i], p = f.p || (f.p = new Float64Array(NP * 2)); for (let j = 0; j < NP * 2; j++) p[j] = lerp(f.a[j], f.b[j], al); f.fs ??= q.b.f; const tg = q.b.f - f.fs; f.fs += Math.sign(tg) * Math.min(Math.abs(tg), 0.36 * dt); f.face = f.fs < 0 ? -1 : 1; const rg = this.rig[i], gy = q.b.gr > 0 && q.b.on >= 0 && this.Wi[q.b.on] ? this.Wi[q.b.on].y : 1e9;
      rg.ex = q.ko || q.b.stun > 0 || q.b.tone < 0.6 ? 2 : S.ph === 2 && !q.ko ? 3 : q.b.act || q.dash || q.hold > 0 ? 1 : 0; rg.pose(p, f.face, gy, dt); f.gy = this.floorAt(p[0], p[1] + 40); if (this.Wi) for (const w of this.Wi) if (Math.abs(p[0] - w.x) < w.w / 2 && Math.abs(w.y - f.gy) < 30) f.gy = w.y;
      f.hd = rg.w(rg.headAt, f.face); f.hpS += (q.hp - f.hpS) * Math.min(1, 0.35 * dt); if (f.hpT > 0) f.hpT -= dt; else f.hpL = Math.max(q.hp, (f.hpL ?? 100) - 1.1 * dt); f.fl = Math.max(0, f.fl - 0.13 * dt); if (f.sq && (f.sq.t += dt) > 26) f.sq = null; f.pop = Math.max(0, f.pop - dt);
      // vệt gậy
      const act = q.b.act, sw = act && (act.n === 'tap' || act.n === 'strong') && act.t >= act.W - 1 && act.t < act.W + 12 || q.dash && q.dash.k === 1; for (const z of f.tr) z.t += dt; while (f.tr.length && f.tr[0].t > 9) f.tr.shift(); if (sw && !frozen) { const A = rg.w(rg.hand, f.face), B = rg.w(rg.tip, f.face); f.tr.push({ x: lerp(A[0], B[0], 0.35), y: lerp(A[1], B[1], 0.35), x1: B[0], y1: B[1], t: 0 }); }
      // bóng mờ khi lướt
      for (const z of f.gh) z.t += dt; while (f.gh.length && f.gh[0].t > 14) f.gh.shift(); if ((q.dash || q.ghost > 0) && !frozen) { f.gc = (f.gc || 0) - dt; if (f.gc <= 0) { f.gc = 3; const L = []; for (let n = 0; n < rg.n; n++) { const z = rg.parts[n]; if (z.k !== 2) L.push([z.s, rg.X + z.x * f.face, rg.Y + z.y, z.r * f.face, z.sx * f.face, z.sy]); } f.gh.push({ L, t: 0 }); } }
    });
    this.fit(S, dt);
    // hạt nhỏ đi theo vật thể
    for (const o of S.o) { if (frozen) break; if (o.k === 'pln' && Math.random() < 0.5 * dt) this.fx.p(o.x, o.y, R(-1.4, 1.4), R(-1.6, 1.2), { k: 2, c: Math.random() < 0.5 ? GOLD : this.pal[o.ow].l, s: R(3, 6), g: 0.14, life: 22, fl: 0 }); if (o.k === 'ring' && !o.push && o.t > 12 && Math.random() < 0.6 * dt) { const h = R(0, TAU), r = o.r; this.fx.p(o.x + Math.cos(h) * r, o.y + Math.sin(h) * r, -Math.cos(h) * 7, -Math.sin(h) * 7, { k: 3, c: this.pal[o.ow].l, s: 5, g: 0, life: 22, fl: 0, dr: 1 }); } }
  }

  // ================= VẼ =================
  draw(S, al, hud = 1) {
    const g = this.g, bg = this.stage.bg, dm = this.dim; this.useWave = 0; g.begin((bg >> 16) / 255, ((bg >> 8) & 255) / 255, (bg & 255) / 255); this.W1(); const Wi = this.Wi, st = this.stage;
    st.back(g); if (dm > 0.01) { g.screen(); g.box(0, 0, g.vw, g.vh, COL(this.dimC, dm)); }
    this.W1(); st.mid(g, Wi, S.map); for (const q of Wi) if (q.k !== 'step') st.plat(g, q); for (const q of Wi) if (q.k === 'step') st.plat(g, q); if (dm > 0.01) { g.screen(); g.box(0, 0, g.vw, g.vh, COL(this.dimC, dm * 0.4)); this.W1(); }
    for (const f of this.f) { const gy = f.gy; if (gy > 5000) continue; const h = gy - f.p[1] - 90, k = cl(1 - h / 520); if (k > 0) g.blobE(f.p[0], gy + 3, 64 * (0.6 + 0.4 * k), 12, COL(0x10121a, 0.42 * k), 1.6); }
    this.fx.draw(0); for (const o of S.o) this.objB(g, S, o); for (let i = 0; i < 2; i++) this.fig(g, S, i); for (const o of S.o) this.objF(g, S, o, al); for (let i = 0; i < 2; i++) this.self(g, S, i); if (this.aim) this.aimDraw(g, S, this.aim); this.fx.draw(1); st.front(g);
    const X = g.fx; X.vig = 0.26 + dm * 0.35; X.ab = Math.min(0.02, this.sh * 0.0007); X.inv = this.inv > 0 ? 1 : 0; X.gray = 0; X.glow = 0.95; X.grain = this.opt.q > 1 ? 0.028 : 0.018; g.grade[0] = g.grade[1] = g.grade[2] = 1; g.grade[3] = 0; const F = this.fl; g.flash[0] = ((F.c >> 16) & 255) / 255; g.flash[1] = ((F.c >> 8) & 255) / 255; g.flash[2] = (F.c & 255) / 255; g.flash[3] = F.a; if (!this.useWave) g.waves.fill(0);
    this.W1(); const c = [g.cs, g.ox, g.oy]; g.end(this.t); if (hud) this.hudDraw(g, S, c); g.screen(); this.fx.draw(2); g.finish();
  }
  fig(g, S, i) {
    const f = this.f[i], q = S.p[i], P = this.pal[i], r = this.rig[i]; for (const z of f.gh) { const a = 0.34 * (1 - z.t / 14); if (a > 0) for (const p of z.L) g.sprite(p[0], p[1], p[2], p[3], p[4], p[5], COL(WH, a), COL(z.t < 5 ? P.l : P.m, 1)); }
    const T = f.tr; for (let n = 1; n < T.length; n++) { const A = T[n - 1], B = T[n], a = (1 - B.t / 9) * 0.75; if (Math.hypot(B.x1 - A.x1, B.y1 - A.y1) > 260) continue; g.tri(A.x, A.y, A.x1, A.y1, B.x1, B.y1, COL(P.l, a * 0.8), 0); g.tri(A.x, A.y, B.x1, B.y1, B.x, B.y, COL(P.l, a * 0.8), 0); g.line(A.x1, A.y1, B.x1, B.y1, 8 * (1 - B.t / 9), COL(WH, a), 9, COL(P.m, a * 0.7)); }
    let kx = 1, ky = 1; const tw = Math.max(0.24, Math.abs(f.fs ?? 1)); if (f.sq) { const w = Math.cos(f.sq.t * 0.62) * Math.exp(-f.sq.t / (3.5 + f.sq.p)) * Math.min(2.2, f.sq.p); kx = 1 - 0.1 * w; ky = 1 + 0.06 * w; } kx *= tw;
    const gh = q.ghost > 0 && q.dash; if (gh) { r.solid(g, r.X, r.Y, f.face, P.l, 0.45); return; }
    if (q.hold >= 30) r.outline(g, r.X, r.Y, f.face, 1, P.l, 0.55 + 0.3 * Math.sin(this.t * 0.5), 5); else if (q.en >= 100 && S.ph === 1) r.outline(g, r.X, r.Y, f.face, 1, GOLD, 0.3 + 0.2 * Math.sin(this.t * 0.14), 4);
    r.draw(g, r.X, r.Y, f.face, { flash: f.fl, fc: f.fc, kx, ky, shadow: this.opt.q > 0 ? 0.24 : 0 });
  }
  // thủ: vòng khiên giấy; giữ đánh mạnh: đầu gậy dồn sáng; choáng: sao nhỏ
  self(g, S, i) {
    const f = this.f[i], q = S.p[i], P = this.pal[i], r = this.rig[i], t = this.t; if (q.guard) { const [x, y] = r.w(r.chest, f.face), X = x + 44 * f.face, a0 = f.face > 0 ? -1.15 : Math.PI - 1.15; g.arc(x - 20 * f.face, y - 20, 112, 15, a0, 2.3, COL(INK, 0.85)); g.arc(x - 20 * f.face, y - 20, 112, 9, a0, 2.3, COL(P.m)); g.arc(x - 20 * f.face, y - 20, 112, 3, a0, 2.3, COL(WH, 0.9)); void X; }
    if (q.hold > 8) { const [x, y] = r.w(r.tip, f.face), k = cl(q.hold / 50); g.blob(x, y, 40 + 60 * k, COL(P.l, 0.75), 1.5, true); for (let n = 0; n < 3; n++) { const h = t * 0.2 + n * TAU / 3, z = (1 - ((t * 0.05 + n / 3) % 1)) * 60; g.line(x + Math.cos(h) * z, y + Math.sin(h) * z, x + Math.cos(h) * z * 0.6, y + Math.sin(h) * z * 0.6, 5, COL(WH, 0.9)); } if (k >= 1) g.circle(x, y, 20 + 3 * Math.sin(t * 0.6), COL(GOLD), 5, 10, COL(GOLD, 0.6)); }
    if (q.b.stun > 26 && !q.ko) for (let n = 0; n < 3; n++) { const h = t * 0.14 + n * TAU / 3; g.circle(f.hd[0] + Math.cos(h) * 44, f.hd[1] - 46 + Math.sin(h) * 12, 8, COL(INK)); g.circle(f.hd[0] + Math.cos(h) * 44, f.hd[1] - 46 + Math.sin(h) * 12, 5, COL(GOLD)); }
  }
  // khối n² ghép từ các ô vuông đất nung
  sqr(g, x, y, S0, n, P, a = 1, rot = 0) {
    const z = S0 / n, co = Math.cos(rot), si = Math.sin(rot), cols = [P.m, tint(P.m, 0.4, 0xf6a95a), tint(P.m, 0.62, 0xffc46a)]; g.rect(x + 9, y + 11, S0 + 10, S0 + 10, COL(SH, 0.25 * a), 4, 0, rot); g.rect(x, y, S0 + 16, S0 + 16, COL(BK, a), 5, 0, rot); g.rect(x, y, S0 + 6, S0 + 6, COL(P.d, a), 3, 0, rot);
    for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * z, v = (r - (n - 1) / 2) * z, X = x + u * co - v * si, Y = y + u * si + v * co, c = cols[n - 3]; g.rect(X, Y, z - 5, z - 5, COL((r + q) & 1 ? c : shade(c, 0.88), a), 3, 0, rot); g.rect(X + si * z * 0.34, Y - co * z * 0.34, z * 0.76, 4, COL(WH, 0.35 * a), 1, 0, rot); }
  }
  objB(g, S, o) {
    const P = this.pal[o.ow], t = this.t; if (o.k === 'sq' && o.st < 30) { const G0 = this.floorAt(o.x, S.p[1 - o.ow].b.p[HP].y - 40), y = G0 > 5000 ? 200 : G0, w = [150, 200, 250][o.n] / 2, a = cl(o.st / 6), b = 0.5 + 0.5 * Math.sin(t * 0.7); g.box(o.x - w, y - 900, 2 * w, 900, COL(P.m, 0.13 * a)); for (const s of [-1, 1]) g.line(o.x + s * w, y - 900, o.x + s * w, y, 4, COL(P.l, 0.75 * a), 0, 0, 22, -t * 4); g.oval(o.x, y, w, 14, 0, COL(P.m, (0.35 + 0.4 * b) * a)); g.oval(o.x, y, w, 14, 0, COL(WH, a), 4); }
    if (o.k === 'ring') this.ringDraw(g, o, P, 0);
  }
  ringDraw(g, o, P, fr) {
    const t = this.t, k = cl(o.t / 12), on = o.t >= 12, L = o.push ? 26 : 56, a = cl((L - o.t) / 7 + 0.15) * cl(o.t / 4), r = o.r * (on ? 1 : ez.out3(k)) * (o.push && on ? 1 + 0.18 * ez.out3((o.t - 12) / 14) : 1); if (!fr) { g.blob(o.x, o.y, r * 1.15, COL(o.push ? P.l : P.m, 0.3 * a), 1.2, true); g.circle(o.x, o.y, r, COL(P.m, 0.14 * a)); return; }
    g.circle(o.x + 4, o.y + 6, r, COL(SH, 0.2 * a), 14); g.circle(o.x, o.y, r, COL(INK, 0.92 * a), 15); g.circle(o.x, o.y, r, COL(on ? P.m : P.d, a), 9); g.circle(o.x, o.y, r, COL(P.l, a), 3);
    for (let i = 0; i < 8; i++) { const h = i / 8 * TAU + t * 0.012, c = Math.cos(h), s = Math.sin(h), d = o.push ? 1 : -1, q = (t * 0.04 + (i & 1) * 0.5) % 1, r1 = r + d * (8 + q * 40), b = on ? Math.sin(q * Math.PI) * a : 0; if (b <= 0.02) continue; const X = o.x + c * r1, Y = o.y + s * r1; g.line(X - c * 30 * d, Y - s * 30 * d, X, Y, 12, COL(INK, 0.85 * b)); g.tri(X - s * 15, Y + c * 15, X + s * 15, Y - c * 15, X + c * d * 24, Y + s * d * 24, COL(INK, 0.9 * b)); g.line(X - c * 28 * d, Y - s * 28 * d, X, Y, 6, COL(GOLD, b)); g.tri(X - s * 9, Y + c * 9, X + s * 9, Y - c * 9, X + c * d * 16, Y + s * d * 16, COL(GOLD, b)); }
    this.math('g = 0', o.x, o.y - r - 26, 25, { a });
  }
  knot(g, x, y, r, P, a, name, hot) { g.circle(x + 3, y + 4, r + 4, COL(SH, 0.24 * a)); g.circle(x, y, r + 4, COL(INK, a)); g.circle(x, y, r, COL(hot ? GOLD : WH, a)); g.circle(x, y, r * 0.5, COL(P.m, a)); if (name) this.math(name, x, y - r - 22, 26, { a }); }
  objF(g, S, o, al) {
    const P = this.pal[o.ow], t = this.t; if (o.k === 'wave') {
      const x = o.x - o.vx * (1 - al), y = o.y - o.vy * (1 - al), an = Math.atan2(o.vy, o.vx), a = cl(o.t / 4) * cl((130 - o.t) / 14), c = Math.cos(an), s = Math.sin(an); g.blob(x, y, 120, COL(P.l, 0.55 * a), 1.5, true);
      // sóng dây đàn: ba cung nối nhau, dây rung ở giữa
      for (let q = 3; q >= 0; q--) { const r = 78 - q * 13, X = x - c * (26 + q * 26), Y = y - s * (26 + q * 26), w = 15 - q * 2.6, b = a * (1 - q * 0.2); g.arc(X, Y, r, w + 7, an - 0.95, 1.9, COL(INK, 0.9 * b)); g.arc(X, Y, r, w, an - 0.95, 1.9, COL(q & 1 ? P.l : P.m, b), 6, COL(P.m, 0.5 * b)); if (!q) g.arc(X, Y, r + 2, 5, an - 0.8, 1.6, COL(WH, a)); }
      for (let q = -1; q <= 1; q++) { const L = [], h = q * 20; for (let i = 0; i <= 12; i++) { const u = i / 12, v = Math.sin(u * Math.PI) * Math.sin(u * 9 + t * 1.3 + q) * 9 + h * (1 - u * 0.4); L.push(x - c * (150 * u) - s * v, y - s * (150 * u) + c * v); } g.path(L, 3.4, COL(WH, 0.85 * a)); }
    } else if (o.k === 'sq' && o.st >= 30) { const S0 = [150, 200, 250][o.n], n = 3 + o.n, y = o.y - o.vy * (1 - al); for (let q = 0; q < n + 1; q++) { const X = o.x + (q - n / 2) * S0 / (n + 1), l = 190 + ((q * 53) % 130); kite(g, X, y - S0 / 2 + 20, X, y - S0 / 2 - l, S0 / (n + 1) * 1.1, COL(BK, 0.4), 0.14); kite(g, X, y - S0 / 2 + 20, X, y - S0 / 2 - l * 0.9, S0 / (n + 1) * 0.8, COL(q & 1 ? P.l : P.m, 0.9), 0.14, COL(P.m, 0.4)); kite(g, X, y - S0 / 2 + 20, X, y - S0 / 2 - l * 0.6, S0 / (n + 1) * 0.28, COL(WH, 0.95), 0.14); } this.sqr(g, o.x, y, S0, n, P); this.num(['9', '16', '25'][o.n], o.x, y, S0 * 0.42);
    } else if (o.k === 'sqr') { const a = cl((34 - o.t) / 14), k = Math.max(0, 1 - o.t / 8); this.sqr(g, o.x, o.y + 14 * k, o.S * (1 + 0.05 * k), 3 + o.n, P, a); this.num(['9', '16', '25'][o.n], o.x, o.y + 14 * k, o.S * 0.42, { a });
    } else if (o.k === 'pln') {
      const [a, b, c, d, e, f] = o.N, at = (u) => { const l0 = (1 - 2 * u) * (1 - u), l1 = 4 * u * (1 - u), l2 = u * (2 * u - 1); return [a * l0 + c * l1 + e * l2, b * l0 + d * l1 + f * l2]; }, z = cl(o.t / 5), L = []; for (let i = 0; i <= 26; i++) L.push(...at(i / 26 * 1.12)); for (let i = 0; i + 3 < L.length; i += 2) if (i / 2 / 26 * 1.12 > o.u) dash(g, L[i], L[i + 1], L[i + 2], L[i + 3], 5, P.m, 0.85 * z, -t * 2 + i * 7, 20);
      const D = []; for (let i = 0; i <= 18; i++) D.push(...at(Math.max(0, o.u - 0.5) + (Math.min(0.5, o.u)) * i / 18)); if (o.u > 0.04) bold(g, D, 12, P, z * 0.95); this.knot(g, a, b, 11, P, z, 'x₀', 0); this.knot(g, c, d, 11, P, z, 'x₁', 0); this.knot(g, e, f, 13, P, z, 'x₂', 1);
      const x = lerp(o.ox, o.x, al), y = lerp(o.oy, o.y, al), an = Math.atan2(o.y - o.oy, o.x - o.ox); g.blob(x, y, 100, COL(P.l, 0.7), 1.4, true); comet(g, x, y, an, 180, 58, P, 1); planet(g, x, y, 26, t * 2, P);
    } else if (o.k === 'ring') this.ringDraw(g, o, P, 1); else if (o.k === 'tri') this.tri(g, S, o, P, al);
  }
  // ba thiên thể ở ba đỉnh tam giác đều. Người bị đánh ở giữa vẫn thấy rõ, các hành tinh luôn nằm trên cùng
  tri(g, S, o, P, al) {
    const t = o.t + al, x = o.x, y = o.y, r = o.r, a = cl(t / 8), da = o.t < 20 ? 0.03 : 0.085 + o.t * 0.0007, A = o.a - da * (1 - al), V = []; for (let q = 0; q < 3; q++) { const h = A + q * TAU / 3 - Math.PI / 2; V.push([x + Math.cos(h) * r, y + Math.sin(h) * r, h]); }
    g.blob(x, y, r * 1.2, COL(P.m, 0.42 * a), 1.5, true); g.circle(x, y, r, COL(INK, 0.6 * a), 8); g.circle(x, y, r, COL(P.l, 0.95 * a), 4); for (const [, , h] of V) for (let k = 1; k < 10; k++) { const h1 = h - k * 0.1; g.circle(x + Math.cos(h1) * r, y + Math.sin(h1) * r, 20 * (1 - k / 11), COL(k & 1 ? P.m : P.l, 0.75 * a * (1 - k / 10))); }
    bold(g, V.flatMap((v) => [v[0], v[1]]), o.got ? 11 : 6, P, (o.got ? 1 : 0.7) * a, true); for (const v of V) dash(g, x, y, v[0], v[1], 3.4, P.d, 0.8 * a, -this.t * 2, 14); this.planets = V.map((v, q) => [v[0], v[1], (o.t % 9 < 4 && o.got ? 1.16 : 1) * 38, BODY[q]]); for (let q = 0; q < 3; q++) planet(g, V[q][0], V[q][1], this.planets[q][2] * (0.3 + 0.7 * a), this.t + q * 9, P, 1, { c: BODY[q] }); this.fm('lagU', x, this.top(y - r - 78, 96), 30, { a });
  }
  // hình ngắm khi đang giữ nút chiêu
  aimDraw(g, S, A) {
    const q = S.p[A.i], f = this.f[A.i], P = this.pal[A.i], x = f.p[2 * N], y = f.p[2 * N + 1], t = this.t, m = Math.min(1, Math.hypot(A.x, A.y)), e = this.f[1 - A.i].p; let ux, uy, au = m < 0.2; if (au) { ux = e[2 * N] - x; uy = e[2 * N + 1] - y; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; } else { ux = A.x / m; uy = A.y / m; } if (A.s === 4) { const X = e[2 * N], Y = e[2 * N + 1]; g.circle(X, Y, 74 + 5 * Math.sin(t * 0.2), COL(INK, 0.7), 9); g.circle(X, Y, 74 + 5 * Math.sin(t * 0.2), COL(GOLD), 5, 0, 0, 26, t); return; }
    const D = au ? Math.hypot(e[2 * N] - x, e[2 * N + 1] - y) : 0, line = (L, w = 13) => { for (let i = 1; i < 10; i++) { const u = i / 9 * L; g.circle(x + ux * u, y + uy * u, w * 0.62, COL(INK, 0.55)); g.circle(x + ux * u, y + uy * u, w * 0.4, COL(WH, 0.95)); } const X = x + ux * L, Y = y + uy * L; g.tri(X + ux * 34, Y + uy * 34, X - uy * 20, Y + ux * 20, X + uy * 20, Y - ux * 20, COL(INK, 0.7)); g.tri(X + ux * 26, Y + uy * 26, X - uy * 13, Y + ux * 13, X + uy * 13, Y - ux * 13, COL(P.l)); }, mark = (X, Y, r) => { g.circle(X, Y, r, COL(INK, 0.7), 9); g.circle(X, Y, r, COL(P.l), 5, 0, 0, 24, t); };
    if (q.ch === 0) { if (A.s === 1) line(au ? cla(D + 90, 240, 430) : 190 + 240 * m); if (A.s === 2) line(560); if (A.s === 3) { const L = 200 + 180 * (au ? 1 : m); line(L - 40); mark(x + ux * L, y + uy * L, 46); } }
    else { if (A.s === 1) { const L = au ? cla(D + 70, 200, 440) : 180 + 260 * m, h = uy > 0.5 ? 95 : -95, V = []; for (let i = 0; i <= 12; i++) { const u = i / 12; V.push(x + ux * L * u, y + uy * L * u + h * 4 * u * (1 - u)); } for (let i = 1; i <= 12; i++) { g.circle(V[2 * i], V[2 * i + 1], 8, COL(INK, 0.55)); g.circle(V[2 * i], V[2 * i + 1], 5, COL(WH, 0.95)); } mark(V[24], V[25], 24); }
      if (A.s === 2) { if (au) { line(Math.min(D, 420)); } else { const X = x + f.face * 40 + ux * (140 + 220 * m), Y = y - 10 + uy * (140 + 220 * m); line(100 + 220 * m, 11); mark(X, Y, 26); mark(e[2 * N], e[2 * N + 1] + 20, 34); } }
      if (A.s === 3) { const push = !au && m < 0.5; if (push) mark(x, y + 40, 215); else { const L = au ? Math.min(D, 520) : 520 * m; line(Math.max(20, L - 190)); mark(x + ux * L, y + uy * L, 190); } } }
  }

  // ================= BẢNG MÁU, ĐIỂM =================
  hudDraw(g, S, [cs, ox, oy]) {
    g.screen(); const SL = this.safe.l || 0, SR = this.safe.r || 0, mid = g.vw / 2, x9 = 158, x8 = Math.min(mid - 128 - SL, mid - 128 - SR), W = Math.min(430, x8 - x9), h = 24, Y = 31 + this.safe.t; S.p.forEach((q, i) => {
      const f = this.f[i], P = this.pal[i], d = i ? 1 : -1, X = mid + d * (x9 + W / 2), bar = (k, y, hh, c, r) => g.box(d < 0 ? X + W / 2 - W * k : X - W / 2, y, W * k, hh, c, r);
      // mũi tên ở mép màn khi người bị văng ra ngoài
      if (q.ko !== 2) { const x = f.hd[0] * cs + ox, y = f.hd[1] * cs + oy; if (x < -10 || x > g.vw + 10 || y < -10 || y > g.vh + 40) { const X1 = cla(x, 60, g.vw - 60), Y1 = cla(y, 96, g.vh - 60), a = Math.atan2(y - Y1, x - X1); g.circle(X1, Y1, 19, COL(WH)); g.circle(X1, Y1, 16, COL(P.m)); g.tri(X1 + Math.cos(a) * 42, Y1 + Math.sin(a) * 42, X1 + Math.cos(a + 0.6) * 24, Y1 + Math.sin(a + 0.6) * 24, X1 + Math.cos(a - 0.6) * 24, Y1 + Math.sin(a - 0.6) * 24, COL(WH)); } else if (i === this.me && S.ph < 2 && S.t < 210 && y > 150) { const k = cl(S.t / 10) * cl((210 - S.t) / 30), yy = y - 74 * cs - 30 - 4 * Math.sin(this.t * 0.16); this.txt('BẠN', this.st('u', 30, '#fff3b8', '#22252b', 5), x, yy - 14, 21, { a: k }); g.tri(x - 9, yy + 2, x + 9, yy + 2, x, yy + 14, COL(0xfff3b8, k)); } }
      // chơi vô hạn: vào hiệp mới thì hiện số điểm to trên đầu mỗi người, bên vừa ghi điểm nảy lên một nhịp
      if (S.need === VH && S.round > 1 && S.ph < 2 && S.t < 170 && q.ko !== 2) { const u = cl(S.t / 12), a = u * cl((170 - S.t) / 25), z = 1 + (1 - u) * (1 - u) * 0.9 + (S.last === i ? 0.25 * Math.max(0, 1 - Math.abs(S.t - 24) / 10) : 0); this.txt(String(S.w[i]), this.st('b', 90, '#ffffff', '#' + (P.d ?? 0x22252b).toString(16).padStart(6, '0'), 9), cla(f.hd[0] * cs + ox, 50, g.vw - 50), Math.max(130 + this.safe.t, f.hd[1] * cs + oy - 74 * cs - (i === this.me ? 92 : 40)), 62 * z, { a }); }
      // thanh nhảy trên đầu: 3 ô, giữ cần lên thì đầy dần, càng đầy nhảy càng cao
      if (q.ko !== 2 && S.ph < 2 && (q.jc > 0 || q.b.gr > 0)) { const x = f.hd[0] * cs + ox, y = Math.max(f.hd[1] * cs + oy - 66 * cs - 6, 92 + this.safe.t); if (x > -10 && x < g.vw + 10 && y < g.vh) { f.jf = q.jc > 0 ? 1 : Math.max(0, (f.jf || 0) - 0.06); const w = 30, H = 12, x0 = x - w * 1.5 - 2, on = Math.max(0.5, f.jf); g.box(x0 - 3, y - H / 2 - 3, w * 3 + 10, H + 6, COL(BK, 0.35 + 0.55 * on), 4); for (let k = 0; k < 3; k++) { const X0 = x0 + k * (w + 2), v = cl(q.jc * 3 - k); g.box(X0, y - H / 2, w, H, COL(0x4a4f5c, 0.4 + 0.5 * on), 2); if (v > 0.02) g.box(X0, y - H / 2, w * v, H, COL(q.jc > 0.93 ? 0xfff0a8 : WH), 2); } } }
      g.rect(X + 2, Y + 5, W + 12, h + 12, COL(SH, 0.3), 8); g.rect(X, Y, W + 11, h + 11, COL(WH), 8); g.rect(X, Y, W + 4, h + 4, COL(BK), 6); const k = f.hpS / 100, L = (f.hpL ?? 100) / 100; if (L > k) bar(L, Y - h / 2, h, COL(0xffffff, 0.85), 4); if (k > 0.004) { const c = k < 0.3 ? 0xe2503a : k < 0.55 ? 0xf0a92e : 0x6fb54a; bar(k, Y - h / 2, h, COL(c), 4); bar(k, Y - h / 2, 7, COL(WH, 0.35), 3); }
      const y2 = Y + h / 2 + 13, w2 = W * 0.62, xe = d < 0 ? X + W / 2 - w2 : X - W / 2, e = q.en / 100; g.box(xe - 2, y2 - 6, w2 + 4, 12, COL(BK), 5); if (e > 0.004) g.box(d < 0 ? xe + w2 * (1 - e) : xe, y2 - 4, w2 * e, 8, COL(e >= 1 ? (Math.sin(this.t * 0.3) > 0 ? 0xfff0a8 : GOLD) : P.m), 3);
      this.num(String(Math.ceil(q.hp)), X + d * -(W / 2 - 34), Y - 1, 27 + (f.pop > 0 ? f.pop * 1.2 : 0)); this.txt((i === this.me ? 'BẠN' : this.me >= 0 ? 'MÁY' : '') + (this.me >= 0 ? ' · ' : '') + NAME[q.ch], this.st('u', 30, i === this.me ? '#fff3b8' : '#ffffff', '#22252b', 5), X + d * (W / 2 - 8), Y - 1, 20, { al: d });
    });
    // điểm hiệp ở giữa trên
    const cx = g.vw / 2, y = 34 + this.safe.t; for (let i = 0; i < 2; i++) { const P = this.pal[i], d = i ? 1 : -1; if (S.need === VH) this.txt(String(S.w[i]), this.st('b', 60, '#ffe08a', '#22252b', 7), cx + d * 50, y + 1, 38, { al: -d }); else for (let k = 0; k < S.need; k++) { const x = cx + d * (58 + k * 32), on = S.w[i] > k; g.circle(x + 1, y + 3, 14, COL(SH, 0.3)); g.circle(x, y, 13.5, COL(WH)); g.circle(x, y, 11, COL(BK)); if (on) { g.circle(x, y, 9.5, COL(P.m)); g.circle(x - 3, y - 3, 3, COL(WH, 0.8)); } } } g.rect(cx, y + 1, 68, 34, COL(WH), 8); g.rect(cx, y + 1, 62, 28, COL(BK), 6); this.txt('Hiệp ' + S.round, this.st('u', 30, '#ffffff', null, 0), cx, y, 17);
  }
  // chữ lớn giữa màn
  // dòng chữ lớn của game chính: từng chữ rơi xuống như giấy cắt, ĐPCM có thêm ô vuông đóng dấu
  say(str, T) {
    const D = T.delay || 0, L = T.life; T.hit = 0; this.fx.add(D + L, (G, t0) => {
      const t = t0 - D; if (t < 0) return; const st = this.st('b', 118, T.c || '#ffffff', T.o || '#22252b', 11), w = G.vw, Z = Math.min(1, w / 1150), size = T.s * Z, y0 = T.y ?? 270, out = cl((t - L + 10) / 10); let W = 0; const C = [...str], ad = C.map((c) => { const s = c === ' ' ? { adv: st.s * 0.34 } : this.text.get(c, st), v = (s ? s.adv : 0) / st.s * size; W += v; return v; }); const bx = T.box ? size * 0.74 : 0; W += bx; let x = w / 2 - W / 2;
      G.poly([0, y0 - size * 0.72, w, y0 - size * 0.8, w, y0 + size * 0.6, 0, y0 + size * 0.68], COL(0x0b0d16, 0.34 * cl(t / 5) * (1 - out)));
      C.forEach((c, i) => { const u = cl((t - i * 1.3) / 8), e = ez.back(u), a = cl(u * 3) * (1 - out), dx = out * out * 700 * (i - C.length / 2) / C.length, rot = (1 - e) * (i & 1 ? 0.9 : -0.9) + ((i * 37) % 7 - 3) * 0.012 + out * (i & 1 ? 1 : -1) * 0.7; if (c !== ' ') this.txt(c, st, x + ad[i] / 2 + dx, y0 - (1 - e) * 170 + ((i * 53) % 5 - 2) * 2 + out * out * 240, size * lerp(1.9, 1, e), { rot, a }); x += ad[i]; });
      if (T.box) { const u = cl((t - C.length * 1.3 - 5) / 9), e = ez.back(u), a = cl(u * 3) * (1 - out), z = size * 0.46 * lerp(2.4, 1, e); G.rect(x + bx * 0.62 + 5, y0 + 9, z, z, COL(0x0b0d16, 0.4 * a), 3); G.rect(x + bx * 0.62, y0, z + 14, z + 14, COL(0x22252b, a), 4); G.rect(x + bx * 0.62, y0, z, z, COL(WH, a), 2); if (u > 0.3 && !T.hit) { T.hit = 1; this.shake(12); } }
      if (T.sub) this.txt(T.sub, this.st('u', 48, '#ffffff', '#16181f', 6), w / 2, y0 + size * 0.86, 28, { a: cl((t - 16) / 8) * (1 - out) });
    }, 2);
  }
  big(str, c = '#ffffff', life = 60, size = 92, y = 0.36) { this.fx.add(life, (g, t, k) => { const z = t < 6 ? 1.9 - t * 0.15 : 1, a = cl(t / 3) * cl((1 - k) * 5); this.txt(str, this.st('b', 100, c, '#22252b', 9), g.vw / 2, g.vh * y, size * z, { a, rot: -0.03 }); }, 2); }

  // ================= SỰ KIỆN =================
  event(S, e) {
    const F = this.fx, i = e.i, f = this.f[i], P = this.pal[i] || this.pal[0], Q = this.pal[1 - i] || P, d = f ? f.face : 1, dust = this.stage.dust, q = S.p[i], rg = this.rig[i], x = e.x, y = e.y, at = (h = N) => () => [this.f[i].p[2 * h], this.f[i].p[2 * h + 1]], late = (n, fn) => { let on = 1; F.add(n + 2, (g, t) => { if (on && t >= n) { on = 0; fn(); } }); };
    switch (e.k) {
      case 'go': this.say('CHỨNG MINH!', { life: 46, s: 128, c: '#ffe27a', o: '#7a1f0a' }); this.shake(10); break;
      case 'charge': F.ring(...rg.w(rg.tip, d), 60, 12, GOLD, 14, 8); break;
      case 'kick': f.sq = { t: 0, p: 0.7 }; { const d = e.a < 0 ? 1 : -1, X = x - d * 34; F.ring(X, y + 30, 10, 62, WH, 14, 8, { flat: 0.3 }); F.burst(X, y + 30, 6, [WH, P.l], { a0: d > 0 ? -0.5 : Math.PI + 0.5, sp: 0.8, v0: 3, v1: 8 }); F.smoke(X, 3, dust, 0.5); } break;
      case 'jump': f.sq = { t: 0, p: 0.9 }; if (e.a) { F.ring(x, y - 10, 14, 74, WH, 14, 9, { flat: 0.3 }); F.burst(x, y, 5, [WH, P.l], { a0: Math.PI / 2, sp: 0.7, v0: 3, v1: 7 }); } else F.at(y, () => { F.smoke(x, 6, dust, 0.6); F.ring(x, 4, 14, 86, WH, 14, 8, { flat: 0.2, layer: 0 }); }); break;
      case 'land': { const v = e.a; if (v > 8) f.sq = { t: 0, p: -Math.min(1.5, v * 0.07) }; const g = this.floorAt(x, y - 10); if (g < 5000) F.at(g, () => { F.smoke(x, 3 + Math.round(v * 0.3), dust, 0.45 + v * 0.02); if (v > 18) { F.crack(x, 0.4, { life: 50 }); F.ring(x, 4, 16, 90 + v * 2, WH, 15, 8, { flat: 0.2, layer: 0 }); } }); if (v > 22) this.shake(v * 0.16); break; }
      case 'wall': { const w = Math.sign(x) * S.map.edge, v = e.a; F.ring(w, y, 10, 90 + v * 3, WH, 15, 9); F.smoke(w, 5, dust, 0.7 + v * 0.02); F.rubble && F.at(this.floorAt(x, y), () => F.rubble(w - Math.sign(x) * 40, 4, [dust, shade(dust, 0.7)], 0.9)); this.shake(3 + v * 0.3); this.stage.hit(0.5, x); break; }
      case 'swing': { const pw = e.a, act = q.b.act, w = Math.max(1, (act ? act.W - act.t : 5)), on = () => S.p[i].b.act === act; if (pw > 0.15) { F.slash({ at: at(N), r: 126 + 24 * pw, a0: d > 0 ? -2.3 : Math.PI + 2.3, sw: 2.75 * d, w: 34 + 18 * pw, P, life: 15, delay: w, on }); if (pw > 0.6) F.at(this.gyOf(i), () => F.smoke(x - 40 * d, 5, dust, 0.8, -d)); } else F.slash({ at: at(N), r: 118, a0: d > 0 ? -1.9 : Math.PI + 1.9, sw: 2.1 * d, w: 24, P, life: 11, delay: w, on }); break; }
      case 'cast': F.ring(x, y, 20, 70, P.l, 12, 7); break;
      case 'hypo': { // tam giác vuông a, b, c dựng lên theo đường lao
        const L = e.a, X1 = x + e.b * L, Y1 = y + e.c * L, X2 = X1, Y2 = y; this.punch(0.012, x, y, -e.b * 8, -e.c * 6); F.at(this.gyOf(i), () => F.smoke(x, 5, dust, 0.8, -d)); F.add(34, (g, t, k) => { const a = k > 0.6 ? (1 - k) / 0.4 : 1, u = ez.out3(cl(k * 3)), fl = Math.abs(Y1 - y) < 60, y2 = fl ? y + 110 : Y2, y1 = fl ? y + 0 : Y1, x2 = fl ? x : X2, X = lerp(x, X1, u), Y = lerp(y, y1, u); g.tri(x, y, X1, y1, x2, y2, COL(P.l, 0.3 * a), 0); strip(g, x, y, lerp(x, x2, u), lerp(y, y2, u), 5, P.d, a); strip(g, lerp(X1, x2, 1 - u), lerp(y1, y2, 1 - u), x2, y2, 5, P.d, a); strip(g, x, y, X, Y, 11, P.m, a, 8); node(g, x, y, 9, P.m, a); node(g, X, Y, 9, P.m, a); this.math('c', lerp(x, X1, 0.5) + e.c * 30, lerp(y, y1, 0.5) - 34, 30, { a: a * u }); }, 0); F.thrust({ at: at(C), d, x0: -10, len: 150, w: 46, P, life: 13, delay: 2 }); break; }
      case 'chord': { const h = e.a, dx = e.b, dy = e.c; F.at(this.gyOf(i), () => F.smoke(x, 5, dust, 0.8, -d)); F.add(38, (g, t, k) => { const a = k > 0.65 ? (1 - k) / 0.35 : 1, u = ez.out3(cl(k * 2)), L = []; for (let n = 0; n <= 20; n++) { const v = n / 20 * u; L.push(x + dx * v, y + dy * v + h * 4 * v * (1 - v)); } bold(g, L, 9, P, a); strip(g, x, y, x + dx * u, y + dy * u, 7, P.d, a); node(g, x, y, 10, P.m, a); node(g, x + dx * u, y + dy * u, 10, P.m, a); this.math('a', x, y + 32, 27, { a }); this.math('b', x + dx, y + dy + 32, 27, { a: a * u }); }, 0); late(9, () => { const X0 = x + dx / 2, Y0 = y + dy / 2 + h, an = Math.atan2(dy, dx), c = Math.cos(an), s = Math.sin(an); F.add(28, (g, t, k) => { const a = k > 0.6 ? (1 - k) / 0.4 : 1, L = 170 * ez.out3(cl(k * 4)); g.line(X0 - c * L, Y0 - s * L, X0 + c * L, Y0 + s * L, 14, COL(INK, 0.9 * a)); g.line(X0 - c * L, Y0 - s * L, X0 + c * L, Y0 + s * L, 8, COL(GOLD, a), 12, COL(GOLD, 0.7 * a)); g.line(X0 - c * L, Y0 - s * L, X0 + c * L, Y0 + s * L, 2.6, COL(WH, a)); node(g, X0, Y0, 10, P.m, a); this.math('c', X0, Y0 - 30, 28, { a }); this.fm('lag1', X0, this.top(Y0 - 92, 96), 25, { a }); }, 0); F.ring(X0, Y0, 10, 60, GOLD, 13, 9); }); break; }
      case 'ghost': { const X = x, Y = y - 50; F.burst(X, Y, e.a ? 12 : 16, [P.m, P.l, WH, P.d], { v0: 3, v1: 11, k: 1 }); F.ring(X, Y, e.a ? 90 : 16, e.a ? 14 : 100, P.l, 14, 9); F.add(30, (g, t, k) => { const a = k > 0.5 ? (1 - k) / 0.5 : 1, s = 70 * ez.out3(cl(k * 4)); if (e.a) return; g.rect(X, Y, s, s, COL(INK, 0.9 * a), 3, 8, k * 0.5); g.rect(X, Y, s, s, COL(P.m, a), 3, 4.5, k * 0.5); const c = Math.cos(k * 0.5 + 0.785) * s * 0.707, z = Math.sin(k * 0.5 + 0.785) * s * 0.707; g.line(X - c, Y - z, X + c, Y + z, 9, COL(INK, a)); g.line(X - c, Y - z, X + c, Y + z, 5, COL(GOLD, a), 10, COL(GOLD, 0.7 * a)); this.math('√2', X, Y - 66 - 20 * k, 32, { a }); }); break; }
      case 'ult': { this.big(NAME[S.p[i].ch] === 'Lagrange' ? 'BA THIÊN THỂ' : '9 + 16 = 25', '#ffe27a', 58, 60, 0.19); this.dimKick(0.62, shade(P.d, 0.4)); this.dimT = 0.36; this.ultN = 170; this.shake(7); this.flash(P.l, 0.3, 0.04); this.punch(0.05, x, y, 0, 0); F.gather(at(N), P, 18, 18, 260); F.ring(x, y, 30, 300, WH, 22, 16); if (P.sk) { F.ultT = this.t + 125; F.ring(x, y, UR + 160, UR, GOLD, 18, 14); } break; }
      case 'bounce': F.hit(x, y, -Math.PI / 2, 0.2, P, Q); F.ring(x, y, 12, 84, P.l, 15, 9); break;
      case 'pop': F.hit(x, y, -Math.PI / 2, 0.7, P, Q); F.ring(x, y, 14, 90, GOLD, 14, 10); break;
      case 'ring': F.ring(x, y, e.a ? 40 : 330, e.a ? 330 : 40, WH, 18, 13); if (e.a) { this.shake(6); ORBIT.tangents(F, x, y, 70, 170, 8, P.l, 18, 9); F.shock(x, y, 330, 0.014, 20); } this.fm(e.a ? 'lam' : 'lap', x, y, 1, { a: 0 }); F.add(30, (g, t, k) => this.fm(e.a ? 'lam' : 'lap', x, this.top(y - 250, 96), 30, { a: cl((1 - k) * 3) })); break;
      case 'slam': { const n = e.b, w = e.a; if (y < 5000) F.at(y, () => { F.slam(x, 1 + n * 0.55, P, dust, { life: 90 }); F.rubble(x, 6 + n * 3, [dust, shade(dust, 0.7), P.d, P.m], 1.2); }); this.shake(9 + n * 5); this.punch(0.03 + n * 0.016, x, y, 0, 10 + n * 2); this.flash(P.l, 0.14 + n * 0.1, 0.06); this.stage.hit(0.7 + n * 0.5, x); if (n === 2) { F.focus(x, y - w / 2, 14); F.shock(x, y - w / 2, 480, 0.02, 26); this.big('a² + b² = c²', '#ffffff', 46, 60, 0.2); this.dimT = 0; } break; }
      case 'nova': this.nova(e, P, dust); break;
      case 'hit': case 'block': {
        const v = this.f[i], A = this.pal[1 - i], pw = e.a, an = Math.PI / 2 - e.b, bl = e.k === 'block'; v.fl = bl ? 0.35 : Math.min(1, 0.55 + pw * 0.2); v.fc = pw > 1.5 ? 0xfff0c0 : WH; v.sq = { t: 0, p: 0.5 + pw * 0.6 }; v.hpT = 22; v.pop = 9; if (bl) { F.ring(x, y, 16, 84, this.pal[i].l, 13, 10); F.hit(x, y, an, 0.3, this.pal[i], A); this.shake(2.5); this.txN(F, x, y - 70, 'ĐỠ', '#ffffff', i); break; }
        const TR = S.o.find((o) => o.k === 'tri'); F.hit(x, y, an, TR && pw < 2.5 ? Math.min(pw, 0.9) : pw, A, this.pal[i]); if (!A.sk) { if (pw > 0.8) F.ring(x, y, 14, 60 + pw * 40, WH, 12 + pw * 2, 6 + pw * 3); if (pw >= 2) F.star(x, y, 36 + pw * 8, A.m); } this.shake(pw < 0.5 ? 1.2 : 2.5 + pw * 3.4); if (pw >= 0.8 && !TR) this.punch(0.008 + pw * 0.011, x, y, Math.cos(an) * pw * 4, Math.sin(an) * pw * 4); if (pw >= 2.3) { this.dimKick(0.4, shade(A.d, 0.35)); F.focus(x, y, 9); }
        const st = this.st('b', 60, pw >= 1.5 ? '#ffe27a' : '#ffffff', '#22252b', 7); F.sum('d' + i, v.p[2 * H] + (Math.cos(an) < 0 ? -1 : 1) * 84 * this.k0, v.p[2 * H + 1] - 30, Math.max(1, Math.round(e.c)), st, (30 + pw * 9) * this.k0); break; }
      case 'fall': { const yy = Math.min(y, this.stage.sea); if (this.stage.wet) { F.add(34, (g, t, k) => { for (let n = -3; n <= 3; n++) { const h = (1 - Math.abs(n) / 4.4) * 330 * Math.sin(Math.min(1, k * 1.25) * Math.PI); if (h > 4) kite(g, x + n * 40, yy - h, x + n * 26, yy + 40, 60, COL(n & 1 ? WH : 0xb9e2ea, 0.95), 0.5); } }); F.burst(x, yy - 20, 26, [WH, 0xb9e2ea, 0x7fbccb], { a0: -Math.PI / 2, sp: 0.8, v0: 8, v1: 24, k: 2, l0: 30, l1: 60 }); } else { for (let n = 0; n < 22; n++) F.p(x + R(-90, 90), yy + R(-20, 20), R(-6, 6), R(-9, -1), { k: 4, c: WH, s: R(26, 50), g: 0.02, dr: 0.93, life: R(30, 54), fl: 0, a: 0.9 }); } F.ring(x, yy, 30, 300, WH, 24, 14, { flat: 0.24 }); this.shake(14); this.stage.hit(1, x); break; }
      case 'ko': { F.ultT = 0; this.koT = 1; this.dimT = 0; this.shake(e.a ? 14 : 18); if (!e.a) { this.flash(WH, 0.5, 0.07); this.invert(2); F.focus(x, y, 18); F.ring(x, y, 20, 420, WH, 26, 24); F.star(x, y, 74, Q.m); F.burst(x, y, 30, [P.m, P.l, WH, Q.l], { v0: 6, v1: 22, l0: 40, l1: 80 }); F.shock(x, y, 520, 0.024, 30); } break; }
      case 'end': this.dimT = 0; if (i < 0) this.say('HÒA!', { delay: 26, life: 92, s: 104, sub: 'Hai lời giải đều đúng' }); else this.say('ĐPCM', { delay: 26, life: 96, s: 150, box: 1, sub: 'Điều phải chứng minh' }); break;
      default: break;
    }
  }
  txN(F, x, y, s, c, i) { F.num(x, y, s, this.st('b', 60, c, '#22252b', 6), 30 * this.k0, { rot: 0, vx: 0, life: 26, tag: 'b' + i }); }
  gyOf(i) { const f = this.f[i], g = this.floorAt(f.b[0], f.b[1] + 40); return g > 5000 ? f.b[1] + 90 : g; }
  nova(e, P, dust) {
    const F = this.fx, x = e.x, y = e.y, g0 = this.floorAt(x, y); F.ultT = this.t + 4; this.dimT = 0; this.shake(e.a ? 20 : 11); if (e.a) this.invert(3); this.flash(WH, 0.5, 0.08); this.dimKick(0.7, shade(P.d, 0.22)); this.punch(0.09, x, y, 0, 14); this.stage.hit(2.2, x); ORBIT.nova(F, x, y, P);
    for (let q = 0; q < 3; q++) { F.ring(x, y, 20, 340 + q * 110, [WH, GOLD, P.m][q], 24 + q * 6, 38 - q * 9); const h = -Math.PI / 2 + (q - 1) * 0.95, vx = Math.cos(h) * 17, vy = -15 - (q === 1 ? 7 : 0), c = BODY[q], Q = { ...P, m: c, l: 0xfff0b0 }; F.add(46, (G, t, k) => { const px = x + vx * t, py = y + vy * t + 0.42 * t * t, a = cl((1 - k) * 3); comet(G, px, py, Math.atan2(vy + 0.84 * t, vx), 170, 60, Q, 0.85 * a); planet(G, px, py, 27, t * 2, P, a, { c }); }); }
    if (g0 < 5000 && g0 - y < 420) F.at(g0, () => { F.slam(x, 2.6, P, dust, { gl: P.l, life: 110 }); F.rubble(x, 12, [dust, shade(dust, 0.7), P.d, P.m], 1.7); F.smoke(x, 14, dust, 2); }); for (let q = 0; q < 26; q++) { const h = R(0, TAU), v = R(9, 25); F.p(x, y, Math.cos(h) * v, Math.sin(h) * v, { k: 2, c: [P.m, P.l, WH, GOLD][q & 3], s: R(6, 14), life: R(24, 46), g: 0.35, dr: 0.94 }); } F.shock(x, y, 560, 0.026, 32);
  }
}
