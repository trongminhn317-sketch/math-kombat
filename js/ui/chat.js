// Trò chuyện trong phòng: nhắn chữ và bật mic. Tin nhắn chỉ nằm trong hai máy, rời phòng là mất.
// Cùng một cụm nút dùng ở phòng chờ, trong trận và bảng kết quả.
import { h, btn } from './dom.js';
import { Voice } from '../net/voice.js';

export const SAY = ['Chào nhé!', 'Hay quá!', 'Để nghĩ đã…', 'Nhầm dấu rồi', 'Đấu lại đi', 'Q.E.D.'];
const MAX = 120, PATH = { chat: 'M4 5h16v11H11l-5 4v-4H4z', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21', moff: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M4 3l16 18', loa: 'M4 9h4l5-4v14l-5-4H4zM16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', loff: 'M4 9h4l5-4v14l-5-4H4zM16.500 9.500l5 5M21.500 9.500l-5 5' };
const ico = (k) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', PATH[k]); s.append(p); return s; };
export const clean = (x) => String(x ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g, ' ').trim().slice(0, MAX);

export class Chat {
  constructor(S) {
    this.S = S; this.app = S.app; this.log = []; this.un = 0; this.box = null; this.inl = 0; this.got = [];
    this.v = new Voice({ send: (o) => S.send(o), on: () => this.voice(), session: (on) => this.app.snd.noi(on) });
  }
  // ---------- tin nhắn ----------
  put(who, s) { this.log.push({ who, s }); if (this.log.length > 80) this.log.shift(); document.querySelectorAll('.clog').forEach((e) => this.fill(e)); }
  say(x) { const s = clean(x); if (!s) return false; if (!this.S.send({ t: 'chat', x: s })) { this.app.toast('Chưa gửi được, đang nối lại với bạn kia'); return false; } this.put(1, s); if (this.S.bubMe) this.S.bubMe(s); return true; }
  recv(x) {
    const s = clean(x), t = performance.now(); if (!s) return; this.got = this.got.filter((q) => t - q < 5000); if (this.got.length >= 8) return; this.got.push(t);   // chống gửi dồn dập
    this.put(0, s); const see = this.box || (this.inl && !this.app.match); if (!see) { this.un++; this.paint(); } if (this.S.bub && !this.box) this.S.bub(s); this.app.snd.ui('tick');
  }
  note(s) { this.put(-1, s); }
  fill(e) { const L = this.log; e.replaceChildren(...(L.length ? L.map((m) => (m.who < 0 ? h('p.cn', null, m.s) : h('p', { cls: m.who ? 'me' : '' }, h('span', null, m.s)))) : [h('p.cn', null, 'Nhắn gì đó cho bạn kia đi')])); e.scrollTop = 1e6; }
  // ---------- khung chat ----------
  form(big) {
    const i = h('input', { type: 'text', maxlength: String(MAX), placeholder: 'Nhắn cho bạn kia', enterkeyhint: 'send', autocomplete: 'off', 'aria-label': 'Tin nhắn' }), go = () => { if (this.say(i.value)) i.value = ''; i.focus({ preventScroll: true }); };
    i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.isComposing || e.keyCode === 229) return; if (e.key === 'Enter') { e.preventDefault(); const t = i.value.trim(); if (t) go(); if (this.app.match && !this.app.match.over && !big) this.close(); } else if (e.key === 'Escape') { e.preventDefault(); i.blur(); if (big) big(); else this.close(); } });
    const f = h('div.cfm', null, i, h('button.btn.small', { type: 'button', 'data-mute': 1, on: { pointerdown: (e) => e.preventDefault(), click: go } }, 'Gửi')); f.i = i; return f;
  }
  // trên điện thoại: ô gõ nằm sát mép trên, thẳng theo bàn phím dù game đang xoay ngang
  type() {
    if (this.tp) return; const shut = () => { if (!this.tp) return; this.tp.remove(); this.tp = null; scrollTo(0, 0); }, f = this.form(shut), lg = h('div.clog'); this.fill(lg); this.tp = h('div.ctype', null, f, lg, h('button.cx', { type: 'button', 'aria-label': 'Xong', on: { click: shut } }, 'Xong')); this.tp.shut = shut; document.body.append(this.tp); f.i.focus({ preventScroll: true });
  }
  body() { const lg = h('div.clog'); this.fill(lg); const chips = h('div.says', null, SAY.map((s) => btn(s, () => { this.say(s); if (this.app.match && !this.app.match.over) this.close(); }, 'small', { 'data-snd': 'tick' }))); const f = this.app.isTouch ? h('button.cfake', { type: 'button', on: { click: () => this.type() } }, 'Gõ tin nhắn…') : this.form(); return { el: h('div.cbody', null, lg, chips, f), f }; }
  open() { if (this.box) { this.close(); return; } this.un = 0; this.app.input.clear(); const b = this.body(); this.box = h('div.paper.cbox', null, h('button.mx', { type: 'button', 'aria-label': 'Đóng', 'data-snd': 'back', on: { click: () => this.close() } }, '×'), h('b.ct', null, this.S.you.name || 'Bạn kia'), b.el); this.app.over.append(this.box); this.box.querySelectorAll('.clog').forEach((e) => { e.scrollTop = 1e6; }); if (b.f.i) b.f.i.focus({ preventScroll: true }); this.paint(); }
  close() { if (this.tp) this.tp.shut(); if (!this.box) return; const a = document.activeElement; if (a && this.box.contains(a)) a.blur(); this.box.remove(); this.box = null; this.paint(); }
  // ---------- mic ----------
  async mic() { if (this.v.me) { this.v.stop(); return; } if (!this.S.open) { this.app.toast('Bạn kia chưa vào phòng'); return; } const r = await this.v.start(); if (r) this.app.toast({ deny: 'Chưa được phép dùng mic. Hãy cho phép mic trong cài đặt của trang này rồi bấm lại.', nomic: 'Máy này không có mic.', none: 'Trình duyệt này không cho dùng mic. Hãy mở game bằng Safari hoặc Chrome.', fail: 'Không bật được mic. Có thể ứng dụng khác đang dùng.' }[r], 4200); }
  voice() { const y = this.v.you; if (y !== this.y0) { if (y || this.y0) this.note(y ? 'Bạn kia đã bật mic' : 'Bạn kia đã tắt mic'); this.y0 = y; clearInterval(this.tm); if (y) this.tm = setInterval(() => { const t = this.v.talk; document.querySelectorAll('.cb.l').forEach((e) => e.classList.toggle('talk', t)); }, 150); } this.paint(); }
  // ---------- cụm nút ----------
  bar(cls = '') {
    const B = (k, f, at) => h('button.cb.' + k, { type: 'button', on: { click: f }, ...at }), e = h('div.cbar', { cls }, B('c', () => this.open()), B('m', () => this.mic()), B('l', () => this.v.setHear(!this.v.hear))); this.draw(e); return e;
  }
  draw(e) {
    const v = this.v, [c, m, l] = e.children, S = (b, k, t, on) => { const key = k + t + on; if (b.key === key) return; b.key = key; b.replaceChildren(ico(k), h('span', null, t)); b.setAttribute('aria-label', t); b.title = t; b.classList.toggle('on', !!on); };
    S(c, 'chat', 'Nhắn tin', this.box ? 1 : 0); c.dataset.n = this.un > 9 ? '9+' : this.un || ''; S(m, v.me === 2 ? 'mic' : 'moff', v.me === 2 ? 'Tắt mic' : v.me ? 'Đang xin phép' : 'Bật mic', v.me === 2 ? 1 : 0); l.hidden = !v.you; S(l, v.hear ? 'loa' : 'loff', v.hear ? 'Đang nghe' : 'Đã tắt tiếng', 0);
  }
  paint() { document.querySelectorAll('.cbar').forEach((e) => this.draw(e)); }
  quit() { this.close(); this.v.gone(); clearInterval(this.tm); }
}
