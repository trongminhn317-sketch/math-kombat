// Rank và bảng xếp hạng. Điểm chỉ lưu trong máy người chơi; điểm của bạn bè do hai máy tự gửi nhau khi đấu online.
import { h, btn } from './dom.js';
import { face, look, nameOf, hid, HV, vars, NCH, DUCK, WD } from './parts.js';
import { INFO } from '../data/info.js';

export const TIER = [[0, 'Tập đếm', '#8a8578'], [200, 'Cộng trừ', '#b8703a'], [500, 'Phương trình', '#5f7f9c'], [900, 'Hàm số', '#d8981c'], [1400, 'Tích phân', '#23795a'], [2000, 'Tiên đề', '#70489b'], [2800, 'Huyền thoại', '#c9382a']];
const WIN = [12, 20, 30], LOSE = [15, 12, 8], CAP = [500, 1400, 2800], BOT = [150, 400, 700, 1900, 1000, 1400, 0, 1200];   // qua mốc CAP thì thắng máy mức đó chỉ còn 1 điểm; BOT: điểm mốc của từng nhân vật
export const tierOf = (p) => { let k = 0; while (k + 1 < TIER.length && p >= TIER[k + 1][0]) k++; return k; };
export const gainAI = (p, lv, r) => (r > 0 ? (p >= CAP[lv] ? 1 : Math.min(WIN[lv], CAP[lv] - p)) : r < 0 ? -Math.min(p, LOSE[lv]) : 0);
// đấu với người: thắng người điểm cao hơn thì được nhiều, thắng người điểm thấp hơn thì được ít
export const gainNet = (p, q, r) => { const e = 1 / (1 + 10 ** ((q - p) / 400)), d = Math.round(48 * ((r + 1) / 2 - e)); return r > 0 ? Math.max(4, d) : r < 0 ? -Math.min(p, Math.max(4, -d)) : Math.max(-p, d); };

export const CAM = [DUCK, WD];
const num = (v, m = 99999) => Math.max(0, Math.min(m, Math.floor(+v) || 0));
export function myId(app) { const s = app.set; if (!/^[a-z0-9]{12}$/.test(s.id || '')) { s.id = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => 'abcdefghijklmnopqrstuvwxyz234567'[x & 31]).join(''); app.save(); } return s.id; }
const topCh = (R) => { let b = -1, n = 0; for (const k in R.c) if (!CAM.includes(+k) && R.c[k][0] + R.c[k][1] > n) { n = R.c[k][0] + R.c[k][1]; b = +k; } return b; };
export const card = (app) => { const R = app.set.rank; return { t: 'rk', id: myId(app), n: app.set.name, p: R.p, w: R.w, l: R.l, c: topCh(R) }; };
// nhận thẻ điểm của bạn kia; dữ liệu từ máy khác nên phải lọc
export function meet(app, m) {
  if (typeof m.id !== 'string' || !/^[a-z0-9]{12}$/.test(m.id) || m.id === myId(app)) return null; const B = app.set.ban, o = B[m.id], c = Math.floor(+m.c);
  const e = (B[m.id] = { n: String(m.n || '').slice(0, 16), p: num(m.p), w: num(m.w), l: num(m.l), c: c >= 0 && c < NCH ? c : -1, a: o ? o.a : [0, 0], at: Date.now() });
  const K = Object.keys(B); if (K.length > 60) delete B[K.sort((x, y) => B[x].at - B[y].at)[0]]; app.save(); return { id: m.id, p: e.p };
}
// nhân vật bị cấm ở rank: trận có mặt người này, bên nào dùng cũng vậy, không tính điểm
export const banned = (cs) => cs.some((c) => CAM.includes(c));
// r: 1 thắng, -1 thua, 0 hòa. foe: { lv } là máy, { p, id } là người
export function record(app, cs, i, r, foe) {
  if (banned(cs)) return h('div.rks', null, h('span.rkt', { style: { '--c': '#12141c' } }, 'BAN'), h('small', null, `${cs.filter((c, k) => CAM.includes(c) && cs.indexOf(c) === k).map(nameOf).join(' và ')} bị cấm ở rank, trận này không tính điểm`)); const ch = cs[i];
  const R = app.set.rank, p0 = R.p, d = foe.lv !== undefined ? gainAI(p0, foe.lv, r) : gainNet(p0, foe.p ?? p0, r); R.p = Math.max(0, p0 + d); R.b = Math.max(R.b, R.p); const c = R.c[ch] || (R.c[ch] = [0, 0]);
  if (r > 0) { R.w++; c[0]++; R.s++; R.m = Math.max(R.m, R.s); } else if (r < 0) { R.l++; c[1]++; R.s = 0; }
  const f = foe.id && app.set.ban[foe.id]; if (f && r) f.a[r > 0 ? 0 : 1]++; app.save(); return strip(p0, R.p, R.s);
}
const bar = (p) => { const k = tierOf(p), a = TIER[k][0], b = TIER[k + 1] ? TIER[k + 1][0] : 0; return h('div.rkb', { style: { '--c': TIER[k][2] } }, h('i', { style: { width: (b ? Math.max(3, Math.round((100 * (p - a)) / (b - a))) : 100) + '%' } })); };
const badge = (p) => { const k = tierOf(p); return h('span.rkt', { style: { '--c': TIER[k][2] } }, TIER[k][1]); };
function strip(a, b, s) { const d = b - a, k = tierOf(b), k0 = tierOf(a); return h('div.rks', null, badge(b), bar(b), h('b', { cls: d < 0 ? 'dn' : 'up' }, `${d > 0 ? '+' : d < 0 ? '−' : ''}${Math.abs(d)}`), h('small', null, k > k0 ? `Lên rank ${TIER[k][1]}!` : k < k0 ? `Xuống rank ${TIER[k][1]}` : `${b} điểm${s > 2 ? `, thắng liền ${s}` : ''}`)); }

// đăng nhập ở đây là cho biết tên: không có mật khẩu, tên nằm trong máy và gửi sang máy bạn khi vào chung phòng
export const sachTen = (v) => String(v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
function dangNhap(app, xong) {
  const cu = app.set.name || '', luu = (v) => { const n = sachTen(v); if (!n) return false; app.set.name = n; app.save(); xong(); return true; };
  if (app.isTouch) { const v = prompt('Tên hiện trên bảng xếp hạng (tối đa 16 chữ)', cu); if (v !== null && !luu(v)) app.toast('Bạn chưa nhập tên'); return; }   // cảm ứng: ô nhập của máy, chữ và bàn phím luôn đúng chiều
  const i = h('input', { type: 'text', maxlength: '16', autocomplete: 'nickname', spellcheck: 'false', 'aria-label': 'Tên của bạn', placeholder: 'Tên của bạn', style: { width: '100%', boxSizing: 'border-box' } }), loi = h('p.adl', { role: 'status' }, 'Tên hiện trên bảng xếp hạng, tối đa 16 chữ.'), go = () => { if (luu(i.value)) M.close(); else { loi.textContent = 'Bạn chưa nhập tên.'; i.focus(); } }; i.value = cu;
  i.addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); go(); } }); const M = app.modal(h('div.paper.ask', null, h('h3', null, cu ? 'Đổi tên' : 'Đăng nhập'), i, loi, h('div.row', null, btn('Đóng', () => M.close(), '', { 'data-snd': 'back' }), btn(cu ? 'Lưu tên' : 'Đăng nhập', go, 'main def'))), { cls: 'dim' }); setTimeout(() => { i.focus(); i.select(); }, 60);
}
export const rankLabel = (app) => { const p = app.set.rank.p; return `Xếp hạng: ${TIER[tierOf(p)][1]}`; };
export function rank(app) {
  const R = app.set.rank, k = tierOf(R.p), nx = TIER[k + 1], tc = topCh(R), B = app.set.ban, n = R.w + R.l;
  const L = [{ me: 1, n: app.set.name || 'Bạn', p: R.p, c: tc, s: `${R.w} thắng, ${R.l} thua` }, ...Object.values(B).map((b) => ({ n: b.n || 'Bạn chưa đặt tên', p: b.p, c: CAM.includes(b.c) ? -1 : b.c, s: `Bạn bè, bạn thắng ${b.a[0]} thua ${b.a[1]}` })), ...[...BOT.keys()].filter((c) => !CAM.includes(c)).map((c) => ({ n: nameOf(c), p: BOT[c], c, bot: 1, s: 'Mốc của máy' }))].sort((a, b) => b.p - a.p || (a.me ? -1 : b.me ? 1 : 0));
  const nhan = () => (app.set.name ? `${app.set.name} ✎` : 'Đăng nhập'), dn = btn(nhan(), () => dangNhap(app, () => { dn.textContent = nhan(); dn.classList.remove('main'); const e = box.querySelector('.me .nm b'); if (e) e.textContent = app.set.name; }), app.set.name ? 'small' : 'small main', { 'aria-label': app.set.name ? 'Đổi tên' : 'Đăng nhập để hiện tên' });
  const pic = (o) => (o.c < 0 ? h('span.qq', null, '?') : hid(o.c) ? look(o.c, 44) : face(o.c, 44));
  const rows = L.map((o, i) => h('div.rkr', { cls: (o.me ? 'me' : '') + (o.bot ? ' bot' : ''), style: o.c < 0 ? {} : hid(o.c) ? HV : vars(o.c) }, h('b.no', null, i + 1), pic(o), h('div.nm', null, h('b', null, o.n), h('small', null, o.s)), badge(o.p), h('b.pt', null, o.p)));
  const me = h('div.paper.rkm', { style: { '--c': TIER[k][2] } }, h('small', null, 'Rank của bạn'), h('h3', null, TIER[k][1]), h('p.pts', null, h('b', null, R.p), ' điểm'), bar(R.p), h('small', null, nx ? `Còn ${nx[0] - R.p} điểm nữa lên ${nx[1]}` : 'Đã ở rank cao nhất'), h('dl', null, h('dt', null, 'Tỉ lệ thắng'), h('dd', null, n ? Math.round((100 * R.w) / n) + '%' : 'chưa đấu'), h('dt', null, 'Chuỗi thắng dài nhất'), h('dd', null, R.m), h('dt', null, 'Điểm cao nhất'), h('dd', null, R.b), h('dt', null, 'Hay dùng'), h('dd', null, tc >= 0 ? INFO[tc].name : 'chưa có')), h('div.row', null, btn('Đấu với máy', () => app.go('pick', { mode: 'ai' }), 'main def small'), btn('Đấu bạn bè', () => app.go('online'), 'small')));
  const box = h('div.scroll.rkl', null, rows, h('p.rkn', null, h('small', null, `Đấu máy, vượt ải và đấu online đều tính điểm. ${CAM.map(nameOf).join(' và ')} bị cấm: trận có một trong hai nhân vật này không tính. Bạn bè hiện ở đây sau khi hai người vào chung một phòng. Điểm lưu trong máy này.`)));
  const el = h('section', null, h('header.top', null, btn('‹', () => app.back(), 'round', { 'aria-label': 'Quay lại', 'data-snd': 'back' }), h('h2', null, 'Bảng xếp hạng'), h('div.sp'), dn), h('div.rkg', null, me, box));
  return { el, a: 0.12, enter: () => { const m = box.querySelector('.me'); if (m) box.scrollTop = Math.max(0, m.offsetTop - box.offsetTop - box.clientHeight / 2 + m.offsetHeight / 2); const d = el.querySelector('.def'); if (d) d.focus({ preventScroll: true }); } };
}
