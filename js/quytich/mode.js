// Một trận Quỹ Tích chạy trong khung chung của game (app.match), dùng chung khung vẽ, tiếng, phím và cài đặt với các chế độ kia.
// Mở trận:  const m = await startQT(app, { ch: [0, 7], map: -1, need: 3, wr: 1, lv: 1, onEnd, onPause })
// Rời trận: app.leaveMatch(...) hoặc app.endMatch(), cả hai gọi m.stop(). Không tải lại trang, không đụng tới AudioContext hay phiên âm thanh của mic.
// Chơi qua mạng: truyền net (js/net/rollback-qt.js), trận chạy đúng bản luật của net, net tự lấy nút của máy mình và đoán nút của bạn. Phần phòng, chat, mic ở js/ui/online.js.
import { Scene } from './scene.js';
import { Sim, VH } from './sim.js';
import { May } from './nghi.js';
import { MAPS } from './maps.js';
import { Touch } from './touch.js';
import { CHARS } from './chars.js';
import { daMo } from './khoa.js';
import { snd } from './snd.js';
import { vao } from './bai.js';
import { boc } from '../core/rut.js';

export const LV = ['Dễ', 'Vừa', 'Khó'], MUS = ['stage0', 'stage6', 'stage2', 'stage5', 'stage1', 'stage4'];
// phần nhớ trong máy: nhân vật, mức máy, map, số hiệp
export const mem = (() => { let v = {}; try { v = JSON.parse(localStorage.getItem('mk-vl') || '{}') || {}; } catch (e) { /* không nhớ được thì thôi */ } if (v.v !== 8) { if (v.ch === 1) v.ch = 7; v.v = 8; }   // bản cũ chỉ có hai người, số 1 là Lagrange
  return { ...v, ch: v.ch >= 0 && v.ch < CHARS.length && daMo(v.ch | 0) ? v.ch | 0 : 0, lv: [0, 1, 2].includes(v.lv) ? v.lv : 0, mp: v.mp >= 0 && v.mp < MAPS.length ? v.mp | 0 : -1, wn: [1, 2, 3, VH].includes(v.wn) ? v.wn : 3, wr: v.wr === 0 ? 0 : 1 }; })();
export const keep = () => { try { localStorage.setItem('mk-vl', JSON.stringify(mem)); } catch (e) { /* như trên */ } };
export const startQT = (app, o) => app.startMatch({ mode: 'qt', ...o, make: (a, q) => new QMatch(a, q) });

export class QMatch {
  constructor(app, o) {
    this.app = app; this.qt = 1; this.o = { ch: [0, 7], map: -1, need: 3, wr: 1, lv: 0, you: 0, seed: (Math.random() * 9973) | 0, names: null, ...o }; this.o.c = this.o.ch.map((c) => CHARS[c].g); this.net = o.net || null; this.over = this.paused = this.run = 0; this.raf = 0; this.loop = this.loop.bind(this);
    if (!app.qsc) app.qsc = new Scene(app.gl, { q: app.isTouch ? 1 : 2, shake: app.set.shake, flash: app.set.flash, phone: app.isTouch ? 1 : 0 }); this.v = app.qsc; app.take(this.v); this.v.me = this.o.you; this.v.aim = null; this.pad = new Touch(app, (a) => { this.v.aim = a && { ...a, i: Math.max(0, this.o.you) }; });
    // lớp phủ để map cũ tan dần vào map mới
    this.x = document.createElement('canvas'); this.x.className = 'qx'; this.x.hidden = true; app.cv.after(this.x);
  }
  size(w, h, dpr, o) { const sc = this.v, q = this.app.isTouch ? Math.min(1, o.q) : o.q; Object.assign(sc.opt, { q, phone: o.phone, shake: this.app.set.shake, flash: this.app.set.flash }); if (sc.g.q !== q) sc.g.setQuality(q); sc.safe = o.safe; sc.resize(w, h, dpr); sc.fonts = {}; if (this.pad.on) this.pad.layout(); if (this.S && !this.run) sc.draw(this.S, 1, 1); this.labels(); }
  labels() { const k = this.pad.bind(); this.v.hudk.keys = this.app.isTouch ? null : [0, 1].map((i) => (i === this.o.you ? k : null)); }
  // ---------- mở, dừng ----------
  build() {
    const o = this.o, first = o.first ?? (o.seed * 7 + 3) % MAPS.length; this.S = this.net ? this.net.g : new Sim(o.ch, first, o.map, o.need, o.wr ? 20 : 0, o.rd); this.thoi(); this.bot = [0, 1].map((i) => (i === o.you || this.net || o.tap ? null : new May(i, o.lv, o.seed + i))); if (this.net) this.net.o.pre = (S) => this.v.fix(S); this.dmg = [0, 0]; this.dm0 = [0, 0]; this.ults = [0, 0]; this.acc = this.slow = this.odd = this.dr = 0; this.av = 16.7; this.al = 0; this.over = 0; this.cap = 0; this.n = this.sum = 0;
    if (o.tap) { vao(this.S, o.tap.at()); o.tap.dung(this); }   // luyện tập: vào đánh luôn, bấm nút và chấm bài do js/quytich/tap.js
    this.v.hudk.names = o.names; this.v.hudk.hide = 0; this.v.hudk.reset(); this.v.load(o.ch); this.round();
  }
  round() { const S = this.S, o = this.o; this.rd = S.round; if (S.ch[0] !== o.ch[0] || S.ch[1] !== o.ch[1]) { o.ch = [...S.ch]; o.c = o.ch.map((c) => CHARS[c].g); this.v.load(o.ch); this.pad.setChar(o.ch[Math.max(0, o.you)]); }   // chọn ngẫu nhiên: hiệp mới là người khác
    this.v.setMap(S.mi, (S.round - 1) % 3); this.v.reset(S); }
  start() { const a = this.app; this.build(); if (this.net) this.bg(); this.pad.setChar(Math.max(0, this.o.ch[Math.max(0, this.o.you)])); if (mem.done) this.pad.used = { up: 1, aim: 1 }; this.run = 1; a.input.on = 1; a.input.clear(); this.pad.play(1); this.mus(); this.v.update(this.S, 0, 1, false); this.v.draw(this.S, 1, 1); this.last = 0; this.raf = requestAnimationFrame(this.loop); }
  // luyện tập: đưa hai người về chỗ; doi là đổi sàn hay đổi người tập giữa chừng
  datLai() { this.app.snd.cat(); this.build(); this.v.update(this.S, 0, 1, false); }
  doi(o) { Object.assign(this.o, o); this.o.c = this.o.ch.map((c) => CHARS[c].g); this.build(); this.mus(); this.v.update(this.S, 0, 1, false); this.v.draw(this.S, 1, 1); }
  mus() { this.app.snd.music(MUS[this.S.mi]); }   // một bài nhạc cho cả trận, đổi map giữa chừng thì nhạc vẫn chạy liền
  thoi() { for (const b of this.bot || []) if (b) b.stop(); }
  stop() { this.run = 0; this.app.snd.cat(); this.thoi(); if (this.o.tap && this.o.tap.thoi) this.o.tap.thoi(); if (this.offBg) this.offBg(); if (this.net) this.net.close(); cancelAnimationFrame(this.raf); clearTimeout(this.xt); this.pad.destroy(); this.x.remove(); this.x.width = this.x.height = 0; this.app.input.on = 0; this.app.snd.duck(1); this.v.fx.clear(); if (this.o.onStop) this.o.onStop(this); }
  pause(v) { this.paused = v ? 1 : 0; this.app.input.on = v ? 0 : 1; this.app.input.clear(); this.pad.play(!v); this.app.snd.duck(v ? 0.35 : 1); this.last = 0; }
  // bảng menu lúc chơi mạng: trận vẫn chạy, chỉ ngừng nhận nút của máy mình
  hands(v) { this.app.input.on = v ? 1 : 0; this.app.input.clear(); this.pad.play(v); }
  pads(on) { this.pad.show(on && !this.paused && !this.over); }
  onPause() { if (this.o.onPause) this.o.onPause(this); }
  key() { /* phím trong trận do pad đọc */ }
  again(o = {}) { Object.assign(this.o, o); if (!o.seed) this.o.seed = (this.o.seed * 31 + 17) % 9973; if (this.o.rd && this.o.pool) { const b = boc(this.o.sel, this.o.pool); this.o.ch = b.c; this.o.rd = b.rd; this.o.c = b.c.map((c) => CHARS[c].g); this.pad.setChar(b.c[Math.max(0, this.o.you)]); } this.grab(); this.over = 0; this.pause(0); this.flip(() => { this.build(); this.mus(); }); this.pads(this.app.isTouch ? 1 : 0); }
  // ---------- chuyển cảnh giữa hai map ----------
  // chép khung hình cuối của map cũ, phủ lên trên rồi mới dựng map mới bên dưới, xong thì cho tấm phủ tan dần
  grab() { const x = this.x, c = this.app.cv, k = Math.min(1, 1280 / c.width); if (this.S && !this.v.g.lost) this.v.draw(this.S, 1, 1); x.width = Math.round(c.width * k); x.height = Math.round(c.height * k); x.getContext('2d').drawImage(c, 0, 0, x.width, x.height); this.cap = 1; }
  flip(fn) {
    if (!this.cap) this.grab(); this.cap = 0; this.hold = 1; const x = this.x; clearTimeout(this.xt); x.hidden = false; x.className = 'qx'; void x.offsetWidth; x.classList.add('go');   // tấm phủ phóng nhẹ ngay, phần dựng map nặng nằm dưới nên không thấy khựng
    this.xt = setTimeout(() => { if (!this.run) return; fn(); this.v.update(this.S, 0, 1, false); this.v.draw(this.S, 1, 1); this.hold = 0; this.last = 0; requestAnimationFrame(() => x.classList.add('out')); this.xt = setTimeout(() => { x.hidden = true; x.className = 'qx'; x.width = x.height = 0; }, 480); }, 50);
  }
  // ---------- một bước luật ----------
  tick() {
    const S = this.S, o = this.o; let ev = S.ev; if (this.net) { ev = this.net.advance(() => this.pad.read(S, o.you)); if (!ev) return false; } else if (o.tap) { const I = o.tap.bam(S, () => this.pad.read(S, 0)), nut = { ...I[0] }; S.step(I); this.v.snap(S); this.show(S.ev); o.tap.sau(S, nut); return this.S === S; } else S.step([0, 1].map((i) => (i === o.you ? this.pad.read(S, i) : this.bot[i].input(S))));
    if (S.round !== this.rd) { this.rd = S.round; this.dm0 = this.dmg.slice(); this.flip(() => this.round()); return !!this.net; } S.p.forEach((q, i) => { this.dmg[1 - i] = this.dm0[1 - i] + 100 - q.hp; }); if (!this.hold && !(this.net && document.hidden)) { this.v.snap(S); this.show(ev); }
    if (S.over && S.pt >= 125 && !this.over) this.end(); return true;
  }
  show(ev) {
    const S = this.S, o = this.o; for (const e of ev) { this.v.event(S, e); if (e.k === 'ko') this.slow = 34; if (e.k === 'ult') this.ults[e.i]++; if (e.k === 'hit' && e.i === o.you) this.buzz(e.a); snd(this.app.snd, this.v, S, e); }
  }
  buzz(a) { if (this.app.set.vib && this.app.isTouch && navigator.vibrate) try { navigator.vibrate(a > 1 ? 35 : 14); } catch (e) { /* máy không rung được */ } }
  end() { this.over = 1; this.pads(0); this.pad.play(0); mem.done = 1; keep(); const S = this.S, y = this.o.you; if (y >= 0 && S.w[y] > S.w[1 - y] && this.app.snd.s) this.app.snd.fx.fanfare(this.o.c[y]); if (this.o.onEnd) this.o.onEnd(this); }
  loop(now) {
    if (!this.run) return; this.raf = requestAnimationFrame(this.loop); const S = this.S, sc = this.v, net = this.net; if (!net && (this.hold || sc.g.lost)) return; if (!this.last) this.last = now; let d = now - this.last; this.last = now; if (this.paused) { sc.draw(S, 1, 1); return; }
    this.sum += d; if (++this.n === 90) { if (this.sum / 90 > 21 && !document.hidden) this.app.degrade(); this.n = this.sum = 0; } d = Math.min(d, net ? 250 : 60);
    // nhịp màn hình báo về hay lệch một hai phần nghìn giây: lấy nhịp trung bình rồi bù dần phần lệch, nên bước nào cũng đều
    if (Math.abs(d - this.av) < 4.5) { this.av += (d - this.av) * 0.06; this.dr += d - this.av; const z = Math.max(-1.2, Math.min(1.2, this.dr * 0.08)); this.dr -= z; d = this.av + z; } else { if (++this.odd > 6) { this.av = d; this.odd = 0; } this.dr = 0; } d /= 1000 / 60;
    if (net) d *= net.rate; if (this.slow > 0 && !net) { this.slow -= d; d *= 0.32; } const fz = S.fz > 0; this.acc += d; let k = 0; while (this.acc >= 1 && k++ < (net ? 6 : 5)) { this.acc -= 1; if (!this.tick()) { this.acc = net ? 0.999 : 0; break; } } if (net && this.onFrame) this.onFrame(this); if (this.hold || sc.g.lost) return; if (this.acc > 1) this.acc = net ? Math.min(12, this.acc) : 0;   // chơi mạng: máy vừa khựng thì chạy bù cho kịp bạn
    this.al = S.fz > 0 ? Math.min(1, this.al + d * 0.3) : Math.min(1, this.acc); sc.update(S, d, this.al, fz); this.pad.paint(S, Math.max(0, this.o.you), !mem.done && S.round === 1 && !this.o.tap); sc.draw(S, this.al, 1); if (S.ph === 2 && S.pt >= 130 && !S.over) this.grabLast();
  }
  // chơi mạng mà chuyển sang thẻ khác: trình duyệt ngừng vẽ, nhờ một luồng nhỏ đếm nhịp để trận của bạn kia không phải chờ
  bg() {
    let w = null, t = 0, acc = 0; const off = () => { if (w) { w.terminate(); w = null; } }, on = () => { off(); this.last = 0; if (!document.hidden || !this.run) return; try { w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),16)'], { type: 'text/javascript' }))); } catch (e) { return; } t = performance.now(); w.onmessage = () => { if (!this.run) { off(); return; } if (this.paused) return; const n = performance.now(); acc = Math.min(30, acc + (n - t) / (1000 / 60) * this.net.rate); t = n; while (acc >= 1) { acc--; if (!this.tick()) break; } }; };
    document.addEventListener('visibilitychange', on); this.offBg = () => { document.removeEventListener('visibilitychange', on); off(); };
  }
  // vừa vẽ xong nên chép thẳng, không vẽ lại
  grabLast() { const x = this.x, c = this.app.cv, k = Math.min(1, 1280 / c.width), w = Math.round(c.width * k), h = Math.round(c.height * k); if (x.width !== w || x.height !== h) { x.width = w; x.height = h; } x.getContext('2d').drawImage(c, 0, 0, w, h); this.cap = 1; }
}
