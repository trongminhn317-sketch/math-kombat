// Một cần bên trái (đẩy lên là nhảy, kéo xuống là đỡ), nút đánh, 3 chiêu kéo để ngắm, chiêu cuối.
import { blank, CD } from './sim.js';
import { keyName } from '../game/input.js';
import { C2, PAL } from '../gfx/c2d.js';
import { drawIcon } from './icons.js';
const SPOT = { hit: [64, 62, 40], s1: [150, 46, 30], s2: [139, 122, 30], s3: [64, 150, 30], ult: [219, 94, 34] };   // tâm nút tính từ góc dưới phải, màn cao 375
const NUM = { s1: 1, s2: 2, s3: 3, ult: 4 }, hex = (v) => (typeof v === 'number' ? '#' + v.toString(16).padStart(6, '0') : v);
export class Touch {
  constructor(root, app, km) {   // km: phím một người trong Cài đặt của game
    const KEY = { [km.W]: 'hit', [km.E]: 'hit', [km.S1]: 's1', [km.S2]: 's2', [km.S3]: 's3', [km.ULT]: 'ult' }, MV = [km.L, km.R, km.U, km.D], key = { hit: km.W, s1: km.S1, s2: km.S2, s3: km.S3, ult: km.ULT }; this.km = km;
    this.root = root; this.app = app; this.ptr = new Map(); this.keys = new Set(); this.I = blank(); this.sx = this.sy = 0; this.q = null; this.hitQ = 0; this.used = {};
    root.innerHTML = '<div class="stick"><i></i><b></b></div>' + Object.keys(SPOT).map((k) => `<div class="b ${k}" data-k="${k}">${k === 'hit' ? '' : '<canvas></canvas>'}<span>${k === 'hit' ? 'Đánh' : ''}</span><div class="nub"></div><i class="ky">${keyName(key[k]).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</i></div>`).join('') + `<div class="tip t1 off">Giữ ${matchMedia('(pointer: coarse)').matches ? 'cần lên' : 'phím ' + keyName(km.U)} cho đầy thanh là nhảy</div><div class="tip t2 off">Giữ nút rồi kéo để ngắm</div>`; if (!matchMedia('(pointer: coarse)').matches) root.classList.add('keys');
    this.stick = root.querySelector('.stick'); this.knob = root.querySelector('.stick b'); this.btn = {}; root.querySelectorAll('.b').forEach((e) => { this.btn[e.dataset.k] = e; }); this.t1 = root.querySelector('.t1'); this.t2 = root.querySelector('.t2');
    const o = { passive: false }, tch = 'ontouchstart' in window;
    // mỗi sự kiện chạm kèm danh sách ngón còn trên màn, ngón nào mất mà máy không báo thì bỏ
    const T = (e) => { if (e.cancelable) e.preventDefault(); const live = new Set(); for (const t of e.touches) live.add(t.identifier); for (const t of e.changedTouches) live.add(t.identifier); for (const id of [...this.ptr.keys()]) if (typeof id === 'number' && !live.has(id)) this.end(id, 1);
      for (const t of e.changedTouches) { const [x, y] = app.local(t.clientX, t.clientY), id = t.identifier; if (e.type === 'touchstart') this.down(id, x, y); else if (e.type === 'touchmove') this.move(id, x, y); else this.end(id, e.type === 'touchcancel'); } };
    for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) root.addEventListener(n, T, o);
    const Q = (f) => (e) => { if (tch && e.pointerType === 'touch') return; e.preventDefault(); f('p' + e.pointerId, ...app.local(e.clientX, e.clientY), e); };
    root.addEventListener('pointerdown', Q((id, x, y, e) => { try { root.setPointerCapture(e.pointerId); } catch (_) { /* đã nhả */ } this.down(id, x, y); })); root.addEventListener('pointermove', Q((id, x, y) => this.move(id, x, y))); root.addEventListener('pointerup', Q((id) => this.end(id))); root.addEventListener('pointercancel', Q((id) => this.end(id, 1)));
    addEventListener('keydown', (e) => { if (!this.on || e.ctrlKey || e.metaKey) return; if (e.repeat) { if (KEY[e.code] || MV.includes(e.code)) e.preventDefault(); return; } if (KEY[e.code] || MV.includes(e.code)) this.root.classList.add('keys'); const k = KEY[e.code]; if (k === 'hit') { this.hitK = 1; this.hitQ = 12; } else if (k) this.fire(NUM[k], 0, 0); else if (MV.includes(e.code)) this.keys.add(e.code); else return; e.preventDefault(); });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); if (KEY[e.code] === 'hit') this.hitK = 0; });
    for (const n of ['blur', 'pagehide']) addEventListener(n, () => this.release());
  }
  release() { this.ptr.clear(); this.keys.clear(); this.hitK = 0; this.hitQ = 0; this.q = null; this.sx = this.sy = 0; for (const k in this.btn) this.btn[k].classList.remove('dn', 'aim'); this.app.aim(null); if (this.home) this.place(...this.home, 0, 0); }
  show(on) { this.on = on; this.root.classList.toggle('on', !!on); this.release(); }
  setChar(ch, ci) { const P = PAL[ci]; this.root.style.setProperty('--m', hex(P.m)); this.ci = ci; this.ch = ch; ['s1', 's2', 's3', 'ult'].forEach((n, k) => drawIcon(this.btn[n].querySelector('canvas'), ch, k, { m: hex(P.m), l: hex(P.l), d: hex(P.d) })); }
  layout(w, h, s) {
    const u = (this.u = Math.min(1.7, Math.min(h / 375, w / 680))); this.w = w; const by = h - Math.max(0, s.b - 8); this.pos = {};
    for (const k in SPOT) { const [x, y, r] = SPOT[k], e = this.btn[k], X = w - s.r - x * u, Y = by - y * u; this.pos[k] = [X, Y, r * u]; e.style.cssText = `width:${2 * r * u}px;height:${2 * r * u}px;left:${X - r * u}px;top:${Y - r * u}px`; }
    this.home = [s.l + 104 * u, by - 92 * u]; this.R = 52 * u; if (![...this.ptr.values()].some((p) => p.k === 'st')) this.place(...this.home, 0, 0); this.t1.style.cssText = `left:${s.l + 148 * u}px;top:${by - 172 * u}px`; this.t2.style.cssText = `left:${w - s.r - 130 * u}px;top:${by - 196 * u}px`;
  }
  place(x, y, dx, dy) { this.stick.style.transform = `translate(${x}px,${y}px)`; this.knob.style.transform = `translate(${dx}px,${dy}px)`; this.stick.classList.toggle('up', this.sy < -60); this.stick.classList.toggle('dn', this.sy > 70); }
  down(id, x, y) {
    if (!this.on || !this.pos) return; let k = null, bd = 1.25; for (const n in this.pos) { const [X, Y, r] = this.pos[n], d = Math.hypot(x - X, y - Y) / r; if (d < bd) { bd = d; k = n; } }
    if (k) { this.ptr.set(id, { k, x, y, dx: 0, dy: 0 }); this.btn[k].classList.add('dn'); if (k === 'hit') this.hitQ = 12; return; }
    const [hx, hy] = this.home; if (Math.hypot(x - hx, y - hy) < this.R * 2.5 && ![...this.ptr.values()].some((p) => p.k === 'st')) { const p = { k: 'st', x: hx, y: hy };   // cần đứng yên một chỗ, ngón tay đi đâu cũng tính từ tâm cần
      this.ptr.set(id, p); this.move(id, x, y); }
  }
  move(id, x, y) {
    const p = this.ptr.get(id); if (!p) return; let dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
    if (p.k === 'st') { const R = this.R; const c = d > R ? R / d : 1; let X = dx * c / R * 127, Y = dy * c / R * 127; if (d < R * 0.16) X = Y = 0; if (Y < 0 && Y > -72) Y = Math.max(Y, -50); if (Y > 0 && Y < 88) Y = Math.min(Y, 50); this.sx = Math.round(X); this.sy = Math.round(Y); this.place(p.x, p.y, dx * c, dy * c); return; }
    if (p.k === 'hit' || p.k === 'ult') return; const R = 52 * this.u, c = d > R ? R / d : 1; p.dx = dx * c / R; p.dy = dy * c / R; const e = this.btn[p.k], a = Math.hypot(p.dx, p.dy) >= 0.2; if (a) p.sx = 1; e.classList.toggle('aim', !!p.sx); e.querySelector('.nub').style.transform = `translate(${dx * c}px,${dy * c}px)`; if (a) this.used.aim = 1;
  }
  end(id, cancel) {
    const p = this.ptr.get(id); if (!p) return; this.ptr.delete(id); if (p.k === 'st') { this.sx = this.sy = 0; this.place(...this.home, 0, 0); return; }
    const e = this.btn[p.k]; e.classList.remove('dn', 'aim'); if (!cancel && p.k !== 'hit') this.fire(NUM[p.k], p.dx, p.dy);
  }
  fire(s, x, y) { const m = Math.hypot(x, y); this.q = { s, x: m < 0.2 ? 0 : x, y: m < 0.2 ? 0 : y, n: 14 }; }
  // một khung nút bấm cho trận đấu; chiêu bấm sớm được nhớ thêm một chút
  read(S, i) {
    const I = this.I, me = S.p[i], K = this.keys, m = this.km; let x = this.sx, y = this.sy;
    if (K.size) { x = (K.has(m.R) ? 127 : 0) - (K.has(m.L) ? 127 : 0); y = K.has(m.U) ? -127 : K.has(m.D) ? 127 : 0; } I.x = x; I.y = y; I.s = I.ax = I.ay = 0;
    const held = this.hitK || [...this.ptr.values()].some((p) => p.k === 'hit'), act = me.b.act; if (this.hitQ > 0) this.hitQ--; if (act && !me.hold) I.hit = 0; else if (held) { I.hit = 1; this.hitQ = 0; } else if (this.hitQ > 0 && !me.hold) { I.hit = 1; this.hitQ = 0; } else I.hit = 0;
    if (this.q) { const q = this.q, ok = q.s === 4 ? me.en >= 100 : me.cd[q.s - 1] <= 14; if (q.sent && (q.s === 4 ? me.en < 100 : me.cd[q.s - 1] > 60) || !ok || q.n-- <= 0) this.q = null; else { I.s = q.s; I.ax = Math.round(q.x * 127); I.ay = Math.round(q.y * 127); q.sent = 1; } }
    return I;
  }
  paint(S, i, first) {
    const me = S.p[i]; if (!me) return; for (let k = 0; k < 3; k++) { const e = this.btn['s' + (k + 1)], c = me.cd[k], v = c > 0 ? Math.ceil(c / CD[me.ch][k] * 60) * 6 : 0; if (e._v !== v) { e._v = v; e.classList.toggle('cd', v > 0); e.style.setProperty('--cd', v + 'deg'); } const n = c > 0 ? String(Math.ceil(c / 60)) : ''; if (e._n !== n) { e._n = n; e.querySelector('span').textContent = n; } }
    const u = this.btn.ult, en = Math.round(me.en * 0.6) * 6; if (u._v !== en) { u._v = en; u.style.setProperty('--en', en + 'deg'); u.classList.toggle('full', me.en >= 100); } const h = me.hold > 8 ? Math.min(360, Math.round((me.hold - 8) / 42 * 30) * 12) : 0; if (h !== this._h) { this._h = h; this.btn.hit.style.setProperty('--ch', h + 'deg'); }
    let A = null; for (const p of this.ptr.values()) if (/^s\d/.test(p.k) && Math.hypot(p.dx, p.dy) >= 0.2) A = { i, s: NUM[p.k], x: p.dx, y: p.dy }; this.app.aim(A);
    if (me.jc > 0.45) this.used.up = 1; this.t1.classList.toggle('off', !(first && !this.used.up && S.ph === 1)); this.t2.classList.toggle('off', !(first && this.used.up && !this.used.aim && S.ph === 1));
  }
}
