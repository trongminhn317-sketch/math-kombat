// Nút bấm của Quỹ Tích, cùng kiểu nút với js/game/touch.js: một cần đứng yên (đẩy lên là nhảy, kéo xuống là đỡ), nút đánh, 3 chiêu kéo để ngắm, chiêu cuối.
// Trên máy tính thì chỉ đọc phím, không vẽ nút. Gọi destroy() khi rời trận.
import { blank, CD } from './sim.js';
import { keyName } from '../game/input.js';
import { PAL } from '../gfx/c2d.js';
import { drawIcon } from './icons.js';
import { CHARS } from './chars.js';
const SPOT = { hit: [64, 62, 40], s1: [150, 46, 30], s2: [139, 122, 30], s3: [64, 150, 30], ult: [219, 94, 31] };   // tâm nút tính từ góc dưới phải, màn cao 375
const NUM = { s1: 1, s2: 2, s3: 3, ult: 4 };
export class Touch {
  constructor(app, onAim) {
    this.app = app; this.aim = onAim || (() => {}); this.ptr = new Map(); this.keys = new Set(); this.I = blank(); this.sx = this.sy = 0; this.q = null; this.hitQ = 0; this.used = {}; this.on = 0; this.live = 0;
    const root = (this.root = document.createElement('div')); root.id = 'qpad'; root.setAttribute('aria-hidden', 'true'); root.innerHTML = '<div class="stick"><i></i><b></b></div>' + Object.keys(SPOT).map((k) => `<div class="tb t-${k === 'hit' ? 'HIT' : k === 'ult' ? 'ULT' : k.toUpperCase()}" data-k="${k}">${NUM[k] < 4 ? '<canvas></canvas>' : ''}<span>${k === 'hit' ? 'ĐÁNH' : k === 'ult' ? 'CHIÊU CUỐI' : ''}</span>${NUM[k] < 4 ? `<em>${NUM[k]}</em><u></u>` : ''}</div>`).join('') + '<div class="qtip t1 off">Giữ cần lên cho đầy thanh rồi nhảy</div><div class="qtip t2 off">Giữ nút chiêu rồi kéo để ngắm</div>';
    (document.getElementById('pad') || app.root.lastChild).after(root); this.stick = root.querySelector('.stick'); this.knob = root.querySelector('.stick b'); this.btn = {}; root.querySelectorAll('.tb').forEach((e) => { this.btn[e.dataset.k] = e; }); this.t1 = root.querySelector('.t1'); this.t2 = root.querySelector('.t2');
    const ac = (this.ac = new AbortController()), o = { passive: false, signal: ac.signal }, tch = 'ontouchstart' in window;
    // mỗi sự kiện chạm kèm danh sách ngón còn trên màn, ngón nào mất mà máy không báo thì bỏ
    const T = (e) => { if (e.cancelable) e.preventDefault(); const live = new Set(); for (const t of e.touches) live.add(t.identifier); for (const t of e.changedTouches) live.add(t.identifier); for (const id of [...this.ptr.keys()]) if (typeof id === 'number' && !live.has(id)) this.end(id, 1);
      for (const t of e.changedTouches) { const [x, y] = app.local(t.clientX, t.clientY), id = t.identifier; if (e.type === 'touchstart') this.down(id, x, y); else if (e.type === 'touchmove') this.move(id, x, y); else this.end(id, e.type === 'touchcancel'); } };
    for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) root.addEventListener(n, T, o); root.addEventListener('contextmenu', (e) => e.preventDefault(), o);
    const Q = (f) => (e) => { if (tch && e.pointerType === 'touch') return; e.preventDefault(); f('p' + e.pointerId, ...app.local(e.clientX, e.clientY), e); };
    root.addEventListener('pointerdown', Q((id, x, y, e) => { try { root.setPointerCapture(e.pointerId); } catch (_) { /* đã nhả */ } this.down(id, x, y); }), o); root.addEventListener('pointermove', Q((id, x, y) => this.move(id, x, y)), o); root.addEventListener('pointerup', Q((id) => this.end(id)), o); root.addEventListener('pointercancel', Q((id) => this.end(id, 1)), o);
    addEventListener('keydown', (e) => { if (!this.live || e.ctrlKey || e.metaKey) return; const k = this.KEY[e.code], mv = this.MV.includes(e.code); if (!k && !mv) return; e.preventDefault(); if (e.repeat) return; if (k === 'hit') { this.hitK = 1; this.hitQ = 12; } else if (k) this.fire(NUM[k], 0, 0); else this.keys.add(e.code); }, o);
    addEventListener('keyup', (e) => { this.keys.delete(e.code); if (this.KEY[e.code] === 'hit') this.hitK = 0; }, { signal: ac.signal }); for (const n of ['blur', 'pagehide']) addEventListener(n, () => this.release(), { signal: ac.signal }); this.bind();
  }
  // đọc lại phím và cỡ nút trong Cài đặt của game
  bind() { const m = (this.km = this.app.set.keys.solo); this.KEY = { [m.W]: 'hit', [m.E]: 'hit', [m.S1]: 's1', [m.S2]: 's2', [m.S3]: 's3', [m.ULT]: 'ult' }; this.MV = [m.L, m.R, m.U, m.D]; return [m.S1, m.S2, m.S3].map((k) => keyName(k)); }
  destroy() { this.ac.abort(); this.on = this.live = 0; this.release(); this.root.remove(); }
  release() { this.ptr.clear(); this.keys.clear(); this.hitK = 0; this.hitQ = 0; this.q = null; this.sx = this.sy = 0; for (const k in this.btn) this.btn[k].classList.remove('dn', 'aim'); this.aim(null); if (this.home) this.rest(); }
  // live: trận đang nhận nút; on: có vẽ nút chạm hay không
  show(on) { on = on ? 1 : 0; if (on === this.on) return; this.on = on; this.root.classList.toggle('on', !!on); this.release(); if (on) this.layout(); }
  play(v) { this.live = v ? 1 : 0; this.release(); }
  setChar(ch) { const g = CHARS[ch].g, P = PAL[g]; for (const [k, v] of [['--m', P.m], ['--l', P.l], ['--d', P.d]]) this.root.style.setProperty(k, v); ['s1', 's2', 's3'].forEach((n, k) => { const c = this.btn[n].querySelector('canvas'), z = 128; c.width = c.height = z; drawIcon(c, ch, k, P, z); }); }
  layout() {
    const a = this.app, w = a.w, h = a.h, s = a.safe, set = a.set.pad, u = (this.u = Math.min(1.5, Math.min(h / 375, w / 640)) * (set.size || 1)), by = h - Math.max(0, s.b - 8), sw = (this.sw = set.swap ? 1 : 0); this.root.style.setProperty('--u', u + 'px'); this.root.style.setProperty('--op', set.op); this.pos = {};
    for (const k in SPOT) { const [x, y, r] = SPOT[k], e = this.btn[k], X = sw ? s.l + x * u : w - s.r - x * u, Y = by - y * u; this.pos[k] = [X, Y, r * u]; e.style.width = e.style.height = 2 * r * u + 'px'; e.style.left = X - r * u + 'px'; e.style.top = Y - r * u + 'px'; }
    this.home = [sw ? w - s.r - 104 * u : s.l + 104 * u, by - 92 * u]; this.R = 54 * u; if (![...this.ptr.values()].some((p) => p.k === 'st')) this.rest(); const tx = (e, X, Y) => { e.style.left = X + 'px'; e.style.top = Y + 'px'; }; tx(this.t1, this.home[0] + (sw ? -30 : 30) * u, this.home[1] - 72 * u); tx(this.t2, this.pos.s2[0], this.pos.s3[1] - 40 * u);
  }
  rest() { this.stick.classList.remove('act'); this.place(...this.home, 0, 0); }
  place(x, y, dx, dy) { this.stick.style.transform = `translate(${x}px,${y}px)`; this.knob.style.transform = `translate(${dx}px,${dy}px)`; }
  down(id, x, y) {
    if (!this.on || !this.live || !this.pos) return; let k = null, bd = 1.25; for (const n in this.pos) { if (n === 'ult' && !this.ultOn) continue; const [X, Y, r] = this.pos[n], d = Math.hypot(x - X, y - Y) / r; if (d < bd) { bd = d; k = n; } }
    if (k) { this.ptr.set(id, { k, x, y, dx: 0, dy: 0 }); this.btn[k].classList.add('dn'); if (k === 'hit') this.hitQ = 12; return; }
    const [hx, hy] = this.home; if (Math.hypot(x - hx, y - hy) < this.R * 2.5 && ![...this.ptr.values()].some((p) => p.k === 'st')) { this.ptr.set(id, { k: 'st', x: hx, y: hy }); this.stick.classList.add('act'); this.move(id, x, y); }   // cần đứng yên một chỗ, ngón tay đi đâu cũng tính từ tâm cần
  }
  move(id, x, y) {
    const p = this.ptr.get(id); if (!p) return; let dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
    if (p.k === 'st') { const R = this.R; const c = d > R ? R / d : 1; let X = dx * c / R * 127, Y = dy * c / R * 127; if (d < R * 0.16) X = Y = 0; if (Y < 0 && Y > -72) Y = Math.max(Y, -50); if (Y > 0 && Y < 88) Y = Math.min(Y, 50); this.sx = Math.round(X); this.sy = Math.round(Y); this.place(p.x, p.y, dx * c, dy * c); return; }
    if (p.k === 'hit' || p.k === 'ult') return; const R = 52 * this.u, c = d > R ? R / d : 1; p.dx = dx * c / R; p.dy = dy * c / R; const e = this.btn[p.k], a = Math.hypot(p.dx, p.dy) >= 0.2; if (a) p.sx = 1; e.classList.toggle('aim', !!p.sx); e.querySelector('u').style.transform = `translate(${dx * c}px,${dy * c}px)`; if (a) this.used.aim = 1;
  }
  end(id, cancel) {
    const p = this.ptr.get(id); if (!p) return; this.ptr.delete(id); if (p.k === 'st') { this.sx = this.sy = 0; this.rest(); return; }
    const e = this.btn[p.k]; e.classList.remove('dn', 'aim'); if (!cancel && p.k !== 'hit') this.fire(NUM[p.k], p.dx, p.dy);
  }
  fire(s, x, y) { const m = Math.hypot(x, y); this.q = { s, x: m < 0.2 ? 0 : x, y: m < 0.2 ? 0 : y, n: 14 }; }
  // một khung nút bấm cho trận đấu, toàn số nguyên nên gửi qua mạng được; chiêu bấm sớm được nhớ thêm một chút
  read(S, i) {
    const I = this.I, me = S.p[i], K = this.keys, m = this.km; let x = this.sx, y = this.sy;
    if (K.size) { x = (K.has(m.R) ? 127 : 0) - (K.has(m.L) ? 127 : 0); y = K.has(m.U) ? -127 : K.has(m.D) ? 127 : 0; } I.x = x; I.y = y; I.s = I.ax = I.ay = 0;
    const held = this.hitK || [...this.ptr.values()].some((p) => p.k === 'hit'), act = me.b.act; if (this.hitQ > 0) this.hitQ--; if (act && !me.hold) I.hit = held && act.n !== 'win' && (act.noi || act.n !== 'tap' && act.n !== 'strong') ? 1 : 0; /* đang ra chiêu mà giữ đánh thì vẫn báo, để chiêu xong là nạp luôn */ else if (held) { I.hit = 1; this.hitQ = 0; } else if (this.hitQ > 0 && !me.hold) { I.hit = 1; this.hitQ = 0; } else I.hit = 0;
    if (this.q) { const q = this.q, ok = q.s === 4 ? me.en >= 100 : me.cd[q.s - 1] <= 14; if (q.sent && (q.s === 4 ? me.en < 100 : me.cd[q.s - 1] > 60) || !ok || q.n-- <= 0) this.q = null; else { I.s = q.s; I.ax = Math.round(q.x * 127); I.ay = Math.round(q.y * 127); q.sent = 1; } }
    return I;
  }
  paint(S, i, first) {
    const me = S.p[i]; if (!me || !this.on) return; for (let k = 0; k < 3; k++) { const e = this.btn['s' + (k + 1)], c = me.cd[k], v = c > 0 ? Math.ceil(c / CD[me.ch][k] * 40) * 9 : 0; if (e._v !== v) { e._v = v; e.classList.toggle('wait', v > 0); e.style.setProperty('--cd', v + 'deg'); } const n = c > 0 ? String(Math.ceil(c / 60)) : ''; if (e._n !== n) { e._n = n; e.querySelector('span').textContent = n; } }
    const full = me.en >= 100 ? 1 : 0; if (full !== this.ultOn) { this.ultOn = full; this.btn.ult.classList.toggle('show', !!full); } const h = me.hold > 8 ? Math.min(360, Math.round((me.hold - 8) / 42 * 30) * 12) : 0; if (h !== this._h) { this._h = h; this.btn.hit.style.setProperty('--ch', h + 'deg'); }
    let A = null; for (const p of this.ptr.values()) if (/^s\d/.test(p.k) && Math.hypot(p.dx, p.dy) >= 0.2) A = { i, s: NUM[p.k], x: p.dx, y: p.dy }; this.aim(A);
    if (me.jc > 0.45) this.used.up = 1; this.t1.classList.toggle('off', !(first && !this.used.up && S.ph === 1)); this.t2.classList.toggle('off', !(first && this.used.up && !this.used.aim && S.ph === 1));
  }
}
