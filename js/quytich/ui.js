// Các màn của Quỹ Tích, ghép từ đúng những mảnh giao diện của game chính: thanh đầu trang, bục đứng, thẻ nhân vật, thẻ sàn, bảng tạm dừng, bảng kết quả.
import { h, btn } from '../ui/dom.js';
import { vuot } from '../ui/vuot.js';
import { Stand, seg, toggle, face, look, bong, HV, vars, PICK, keycap } from '../ui/parts.js';
import { top, fixStack, settings } from '../ui/screens.js';
import { phimBang } from '../ui/phim.js';
import { INFO } from '../data/info.js';
import { PAL, ALT } from '../gfx/c2d.js';
import { CHARS } from './chars.js';
import { daMo, ngayMo } from './khoa.js';
import { MAPS } from './maps.js';
import { drawIcon } from './icons.js';
import { CD, VH } from './sim.js';
import { boc } from '../core/rut.js';
import { startQT, mem, keep, LV } from './mode.js';

export const IMG = [0, 6, 2, 5, 1, 4];
const N = CHARS.length, G = (c) => CHARS[c].g, name = (c) => INFO[G(c)].name;
export const NOTE = [['Bệ đá trên biển', 'Dưới bệ là nước, đừng để bị đánh văng xuống. Bệ giữa đi lên đi xuống.'], ['Năm bệ quay vòng', 'Năm bệ bay quanh một tâm, nhảy đúng lúc để sang bên kia.'], ['Có tường, có tầng', 'Không có chỗ rơi. Văng vào tường thì dội ngược lại.'], ['Phẳng, không bệ', 'Chỉ có mặt đất và hai bức tường, hơn nhau ở đòn đánh.'], ['Năm nhịp cầu', 'Giữa các nhịp là nước. Hai bệ hai bên lên xuống ngược nhau.'], ['Kệ sách hai tầng', 'Không có chỗ rơi. Kệ cao để né, thang giữa đưa lên tầng trên.']];
// hình nhỏ các bệ của map, đặt trên ảnh nền
export const plan = (i) => { const M = MAPS[i], s = h('span.qplan'); s.innerHTML = `<svg viewBox="-1750 -1040 3500 1220" preserveAspectRatio="xMidYMax meet">${M.P.map((p) => { let x = p.x, y = p.y; if (p.k === 'orbit') { const a = p.i * 2 * Math.PI / p.n; x += Math.cos(a) * p.rx; y += Math.sin(a) * p.ry - 160; } const mv = p.k === 'lift' || p.k === 'orbit'; return `<rect x="${Math.round(Math.max(-1750, x - p.w / 2))}" y="${Math.round(y)}" width="${Math.min(3500, p.w)}" height="${Math.max(56, Math.min(p.h, 170))}" rx="14" class="${mv ? 'mv' : ''}"/>`; }).join('')}</svg>`; return s; };

// nền riêng của Quỹ Tích: hai trục tọa độ và một điểm chạy, để lại nét đứt
const CURVE = 'M-20 610C170 60 330 60 470 380S760 640 880 300 1120 60 1300 250';
const net = () => { const s = h('span'); s.innerHTML = `<svg class="qnet" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="ax" d="M0 600H1262M1246 590l18 10-18 10M96 720V22M86 38l10-18 10 18"/><path class="cv" d="${CURVE}"/><circle r="11"><animateMotion dur="14s" repeatCount="indefinite" path="${CURVE}"/></circle></svg>`; return s.firstChild; };

// ---------- cách đánh ----------
const K = (app, k, t) => (app.isTouch ? h('kbd', null, t) : keycap(app, k));
export function basics(app, c) { const t = app.isTouch, r = (k, s) => h('li', null, k, ' ', s); return h('ul.basic', { style: vars(G(c)) }, r(t ? h('kbd', null, 'Cần ←→') : [K(app, 'L'), K(app, 'R')], 'đi lại, đang bay thì lái'), r(t ? h('kbd', null, 'Cần ↑') : K(app, 'U'), 'giữ cho đầy thanh trên đầu rồi nhảy, giữ tiếp để lơ lửng, đang bay nhả ra rồi gạt lên là nhảy tiếp, chạm tường thì đạp bật ra'), r(t ? h('kbd', null, 'Cần ↓') : K(app, 'D'), 'đỡ đòn'), r(K(app, 'W', 'ĐÁNH'), 'bấm là đánh nhanh, giữ rồi thả là đánh văng, đòn đi về phía đang đẩy cần'), r(t ? h('kbd', null, '1 2 3') : [K(app, 'S1'), K(app, 'S2'), K(app, 'S3')], t ? 'kéo để ngắm rồi thả, bấm nhanh thì tự ngắm' : 'ra chiêu, tự ngắm về phía đối thủ')); }
export const qicon = (c, k, px) => { const e = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); e.width = e.height = Math.round(px * d); e.className = 'mic'; drawIcon(e, c, k, PAL[G(c)], e.width); return e; };
const card = (app, c, k, hot) => h('article.mv', { style: vars(G(c)), cls: hot ? 'hot' : '' }, h('div.mvh', null, qicon(c, k, 44), h('div', null, h('b', null, CHARS[c].n[k]), h('small', null, k === 3 ? 'Chiêu cuối · cần 100 năng lượng' : `Chiêu ${k + 1} · hồi ${String(Math.round(CD[c][k] / 6) / 10).replace('.', ',')} giây`))), h('p', null, CHARS[c].mv[k]));
// nhân vật chưa tới ngày mở: ô là bóng đen, tên và chiêu đều là ???
export const theKhoa = (c, on) => h('button.card.khoa', { type: 'button', 'data-mute': 1, style: HV, 'aria-label': `Nhân vật chưa mở, mở khoá ${ngayMo(c)}`, on: { click: on } }, bong(G(c), 96), h('b', null, '???'), h('i.mo', null, ngayMo(c)));
export const tinKhoa = (c) => [h('div.dh', null, h('b', null, '???'), h('small', null, `Mở khoá ${ngayMo(c)}`)), h('p', null, `Nhân vật này chưa lộ mặt, tới ngày ${ngayMo(c)} là chơi được.`)];
export const cards = (app, c, at = -1) => [0, 1, 2, 3].map((k) => card(app, c, k, k === at));
function moves(app, c, at = -1) { const e = h('div.mvs', null, h('h3', null, name(c) + ': bảng chiêu'), basics(app, c), h('div.grid', null, cards(app, c, at))); if (at >= 0) setTimeout(() => { const t = e.querySelector('.hot'); if (t) t.scrollIntoView({ block: 'center' }); }, 60); return e; }
const sheet = (app, e) => app.modal(h('div.paper.sheet', null, e), { dismiss: 1, cls: 'big' });
export const qhelp = (app, c = mem.ch) => sheet(app, h('div.mvs', null, h('h3', null, 'Cách chơi Quỹ Tích'), h('p', null, 'Đánh cho đối thủ hết máu. Ai rơi khỏi sàn thì mất 20% máu rồi được bật lên lại; tắt mục này ở màn chọn sàn thì rơi là thua hiệp. Mỗi đòn trúng cho năng lượng, đủ 100 thì nút chiêu cuối hiện ra.'), basics(app, c), h('div.grid', null, cards(app, c))));

// ---------- chọn nhân vật ----------
export function qpick(app, q) {
  const sel = q.sel || (q.sel = [mem.ch, N > 1 ? mem.ch ? 0 : 7 : 0]), kh = CHARS.map((_, c) => !daMo(c)); let turn = 0, shown = sel[0]; const A = new Stand(app, { face: 1, idle: 1 }), D = new Stand(app, { face: -1, idle: 1 });
  const side = (i, s) => h('div.side', { cls: i ? 'r' : 'l' }, h('button.slot', { type: 'button', 'data-snd': 'tick', on: { click: () => { turn = i; shown = sel[i]; paint(); } } }, h('em', null, i ? 'Máy' : 'Bạn'), s.cv, h('div.nm', null, h('b'), h('small')))); const L = side(0, A), R = side(1, D), detail = h('div.detail');
  const cs = CHARS.map((_, c) => kh[c] ? theKhoa(c, () => choose(c)) : h('button.card', { type: 'button', 'data-mute': 1, style: vars(G(c)), 'aria-label': name(c), on: { click: () => choose(c) } }, look(G(c), 96), h('b', null, name(c)), h('i.mk'))); cs.push(h('button.card.q', { type: 'button', 'data-mute': 1, on: { click: () => choose(-2) } }, h('span.qq', null, '?'), h('b', null, 'Ngẫu nhiên'), h('i.mk'))); const at = (c) => (c < 0 ? N : c), band = vuot(app, cs, { pick: (j) => choose(j === N ? -2 : j) });
  const next = btn('Chọn sàn ›', () => { if (sel[0] >= 0) mem.ch = sel[0]; keep(); app.go('qstage', { sel: sel.slice() }); }, 'main def'), lv = h('div.lab', null, h('span', null, 'Máy đấu'), seg(LV.map((t, i) => [i, t]), mem.lv, (v) => { mem.lv = v; keep(); }));
  const el = h('section', null, net(), top(app, 'Quỹ Tích', lv, btn('Bảng chiêu', () => sheet(app, moves(app, shown < 0 ? 0 : kh[shown] ? Math.max(0, sel[turn]) : shown))), next), h('div.pk', null, L, h('div.mid', null, h('div.mams', null, band.el), detail), R));
  function choose(c) { if (kh[c]) { if (shown !== c) { shown = c; app.snd.ui('tick'); paint(); } return; } if (sel[turn] === c && shown === c) return; sel[turn] = c; shown = c; app.snd.ui('pick'); paint(); if (c >= 0) (turn ? D : A).set(G(c), alt(turn), PICK[G(c)].slice(0, 2)); }   // được chọn trùng người: bên phải tự đổi sang màu khác
  const alt = (i) => (i === 1 && sel[0] >= 0 && sel[0] === sel[1] ? 1 : 0);
  function paint() { [[A, L, 0], [D, R, 1]].forEach(([s, e, i]) => { const v = sel[i], g = v < 0 ? -1 : G(v), P = v < 0 ? { m: '#5b5f6b', l: '#d6d2c6', d: '#22252b' } : alt(i) ? ALT[g] : PAL[g]; s.set(g, alt(i)); e.classList.toggle('rand', v < 0); e.classList.toggle('on', turn === i); for (const [k, v] of [['--m', P.m], ['--l', P.l], ['--d', P.d]]) e.style.setProperty(k, v); e.querySelector('.nm b').textContent = v < 0 ? 'Ngẫu nhiên' : name(v); e.querySelector('.nm small').textContent = turn === i ? (v < 0 ? 'Mỗi hiệp một người khác' : CHARS[v].style) : 'Chạm vào đây để đổi'; }); cs.forEach((e, c) => { e.classList.toggle('p1', at(sel[0]) === c); e.classList.toggle('p2', at(sel[1]) === c); }); band.go(at(kh[shown] ? shown : sel[turn]), band.at < 0); info(); }
  function info() { if (shown < 0) { detail.replaceChildren(h('div.dh', null, h('b', null, 'Ngẫu nhiên'), h('small', null, 'Mỗi hiệp một người khác')), h('p', null, 'Vào trận mới biết là ai. Sang hiệp mới lại rút một người khác, ra hết lượt rồi mới lặp lại.')); detail.style.setProperty('--m', '#5b5f6b'); return; } if (kh[shown]) { detail.replaceChildren(...tinKhoa(shown), h('div.dr', null, h('div.four.qfour', null, [0, 1, 2, 3].map((k) => h('div.mvb.kin', null, h('i.qk', null, '?'), h('span', null, h('b', null, '???'), h('small', null, k === 3 ? 'Chiêu cuối' : `Chiêu ${k + 1}`))))))); detail.style.setProperty('--m', HV['--m']); return; } const g = G(shown), I = INFO[g]; detail.replaceChildren(h('div.dh', null, h('b', null, I.name), h('small', null, I.epi + ' · ' + I.years)), h('p', null, CHARS[shown].how), h('div.dr', null, h('div.four.qfour', null, CHARS[shown].n.map((m, k) => h('button.mvb', { type: 'button', style: vars(g), 'data-snd': 'page', on: { click: () => sheet(app, moves(app, shown, k)) } }, qicon(shown, k, 34), h('span', null, h('b', null, m), h('small', null, CHARS[shown].mv[k]))))))); detail.style.setProperty('--m', PAL[g].m); }
  paint(); return { el, at: [0.5, 0.5, 1], a: 0.1, tick: (dt) => { A.tick(dt); D.tick(dt); }, enter: () => next.focus({ preventScroll: true }) };
}

// ---------- chọn sàn ----------
export function qstage(app, q) {
  let s = (q.s ?? mem.mp) + 1; const st = (i, b, sub, ...k) => h('button.card.st', { type: 'button', 'data-mute': 1, on: { click: () => { if (s === i) go(); else { s = i; app.snd.ui('pick'); paint(); } } } }, h('span.qimg', null, ...k), h('b', null, b), h('small', null, sub)), img = (i) => h('img', { src: `img/stage${IMG[i]}.webp`, alt: '', draggable: 'false' });
  const cs = [st(0, 'Mỗi hiệp một sàn', 'Đổi sàn sau mỗi hiệp', h('span.qsix', null, MAPS.map((_, i) => img(i)))), ...MAPS.map((M, i) => st(i + 1, M.name, NOTE[i][0], img(i), plan(i)))], band = vuot(app, cs, { cls: 'stages', key: 1, pick: (i) => { s = i; app.snd.ui('pick'); paint(); } });
  const info = h('div.sti', null, [['Mỗi hiệp một sàn', 'Hiệp nào cũng sang sàn kế tiếp, từ sàn có bệ bay tới sàn phẳng.'], ...MAPS.map((M, i) => [M.name, NOTE[i][1]])].map(([b, p]) => h('div', null, h('b', null, b), h('p', null, p)))); const paint = () => { cs.forEach((c, i) => c.classList.toggle('on', i === s)); band.go(s, band.at < 0); [...info.children].forEach((e, i) => e.classList.toggle('on', i === s)); };
  const go = () => { q.s = mem.mp = s - 1; keep(); play(app, q.sel || [mem.ch, mem.ch ? 0 : 7], mem.mp); };
  const el = h('section', null, net(), top(app, 'Chọn sàn đấu'), band.el, info, h('footer', null, h('div.lab', null, h('span', null, 'Thắng trước'), seg([[1, '1 hiệp'], [2, '2 hiệp'], [3, '3 hiệp'], [VH, 'Vô hạn']], mem.wn, (v) => { mem.wn = v; keep(); })), toggle('Rơi chỉ mất 20% máu', mem.wr, (v) => { mem.wr = v; keep(); }), h('div.sp'), btn('Sàn ngẫu nhiên', () => { s = 1 + Math.floor(Math.random() * MAPS.length); paint(); app.snd.ui('pick'); }, '', { 'data-mute': 1 }), btn('VÀO TRẬN', go, 'main def big')));
  paint(); return { el, a: 0.1, enter: () => el.querySelector('.def').focus({ preventScroll: true }) };
}
const mo = () => CHARS.map((_, c) => c).filter((c) => daMo(c));   // những người đang mở, để rút ngẫu nhiên
export const play = (app, sel, map = mem.mp, pool = mo(), b = boc(sel, pool)) => startQT(app, { ch: b.c, rd: b.rd, sel: sel.slice(), pool, map, need: mem.wn, wr: mem.wr, lv: mem.lv, you: 0, names: ['Bạn', `Máy (${LV[mem.lv].toLowerCase()})`], onPause: (m) => qpause(app, m), onEnd: (m) => qresults(app, m) });
const chon = (m) => (m.o.sel || m.o.ch).slice();   // bên ngẫu nhiên thì vẫn là ngẫu nhiên khi quay lại màn chọn
const toPick = (app, m) => app.leaveMatch('qpick', { sel: chon(m) }).then(() => fixStack(app));

// ---------- tạm dừng ----------
export function qpause(app, m, ve) {
  const c = m.o.ch[Math.max(0, m.o.you)], S = m.S, resume = () => { m.pause(0); app.showPad(app.isTouch ? 1 : 0); }; let M; const cl = (f) => () => { M.closing = 1; M.close(); f(); }; m.pause(1); m.pads(0); app.snd.ui('page');
  M = app.modal(h('div.paper.pause', null, h('div.pcol', null, h('h3', null, 'Tạm dừng'), btn('Đấu tiếp', () => M.close(), 'main def', { 'data-snd': 'page' }), btn('Đấu lại từ đầu', cl(() => m.again()), ''), btn('Cách chơi', () => qhelp(app, c), ''), app.isTouch ? null : btn('Phím bấm', () => phimBang(app), ''), btn('Cài đặt', () => { const s = settings(app); app.modal(h('div.paper.sheet', null, h('div.row.seth', null, h('h3', null, 'Cài đặt'), s.rs), s.body), { dismiss: 1, cls: 'big' }); }, ''), ve ? btn('Danh sách bài', cl(ve), '') : S.need === VH ? btn(`Kết thúc, xem điểm (${S.w[0]} : ${S.w[1]})`, cl(() => qdiem(app, m, resume)), '') : btn('Đổi nhân vật', cl(() => toPick(app, m)), ''), btn('Về trang đầu', cl(() => app.leaveMatch()), '', { 'data-snd': 'back' })), h('div.pmv', null, h('div.pl', null, basics(app, c), cards(app, c)))), { pause: 1, cls: 'dim', onClose: () => { if (!M.closing) resume(); } });
}

// ---------- kết quả ----------
export const stats = (m, w) => { const S = m.S, d = m.dmg.map(Math.round), mx = Math.max(1, ...d), vh = S.need === VH; return h('div.stats', null, [0, 1].map((i) => h('div.stat', { style: vars(m.o.c[i], i && m.o.c[0] === m.o.c[1] ? 1 : 0) }, h('div.sh', null, face(m.o.c[i], 44, w === i ? 3 : w < 0 ? 0 : 2, i && m.o.c[0] === m.o.c[1] ? 1 : 0), h('div', null, h('b', null, `${(m.o.names && m.o.names[i]) || (i ? 'Máy' : 'Bạn')} (${m.o.rd && m.o.rd[i] ? 'Ngẫu nhiên' : name(m.o.ch[i])})`), h('small', null, `${S.w[i]} ${vh ? 'điểm' : 'hiệp thắng'}`))), h('div.sb', { style: { width: Math.round(d[i] / mx * 100) + '%' } }, h('i', { style: { flex: 1 } })), h('dl', null, h('dt', null, 'Sát thương'), h('dd', null, d[i]), h('dt', null, 'Chiêu cuối'), h('dd', null, m.ults[i] + ' lần'))))); };
export function qresults(app, m) {
  const S = m.S, w = S.w[0] > S.w[1] ? 0 : S.w[1] > S.w[0] ? 1 : -1, win = w === m.o.you, to = m.o.lv + (win ? 1 : -1); let M; const cl = (f) => () => { M.close(); f(); }, hud = m.v.hudk; hud.hide = 1;
  M = app.modal(h('div.paper.res', null, h('h3', { cls: win ? 'win' : 'lose' }, w < 0 ? 'Hòa!' : win ? 'Bạn thắng!' : 'Bạn thua rồi'), h('p.sub', null, win ? 'Điều phải chứng minh ∎' : 'Xem lại lời giải rồi thử lần nữa nhé'), h('div.resb', null, stats(m, w)), h('div.row', null, btn('Đấu lại', cl(() => m.again()), 'main def'), to >= 0 && to < 3 ? btn(`Thử mức ${LV[to]}`, cl(() => { mem.lv = to; keep(); m.again({ lv: to, names: ['Bạn', `Máy (${LV[to].toLowerCase()})`] }); }), '') : null, btn('Đổi nhân vật', cl(() => toPick(app, m)), ''), btn('Đổi sàn', cl(() => app.leaveMatch('qstage', { sel: chon(m), s: m.o.map }).then(() => { fixStack(app); app.stack.splice(1, 0, { name: 'qpick', params: { sel: chon(m) } }); })), ''), btn('Trang đầu', cl(() => app.leaveMatch()), '', { 'data-snd': 'back' }))), { cls: 'side' }); if (!win) app.snd.ui('back');
}
// vô hạn: dừng lúc nào cũng được, xem ai nhiều điểm hơn, thích thì chơi tiếp
export function qdiem(app, m, resume) {
  const S = m.S, w = S.w[0] > S.w[1] ? 0 : S.w[1] > S.w[0] ? 1 : -1, was = m.over; let M; const cl = (f) => () => { M.closing = 1; M.close(); f(); }; m.over = 1; m.pads(0); app.snd.ui('stamp');
  M = app.modal(h('div.paper.res', null, h('h3', { cls: 'win' }, w < 0 ? 'Bằng điểm!' : w === m.o.you ? 'Bạn nhiều điểm hơn' : 'Máy nhiều điểm hơn'), h('p.sub', null, `Bạn ${S.w[0]} : ${S.w[1]} Máy`), h('div.resb', null, stats(m, w)), h('div.row', null, btn('Chơi tiếp', () => M.close(), 'main def'), btn('Đấu lại từ đầu', cl(() => m.again()), ''), btn('Đổi nhân vật', cl(() => toPick(app, m)), ''), btn('Trang đầu', cl(() => app.leaveMatch()), '', { 'data-snd': 'back' }))), { cls: 'side', onClose: () => { if (!M.closing) { m.over = was; resume(); } } });
}

// ---------- luyện tập ----------
export { qlearn } from './tap.js';
