// Các màn hình ngoài trận đấu.
import { boc } from '../core/rut.js';
import { IOS } from '../audio/sound.js';
import { h, btn, clamp } from './dom.js';
import { vuot } from './vuot.js';
import { DUCK, Stand, Cast, bars, seg, toggle, slider, face, fm, moveIcon, moveCard, thCard, vars, keycap, FMK, NCH, list as roster, mam, ALL, SEC, hid, HV, nameOf, look, PICK, anyC, anyS, chu, Chu } from './parts.js';
import { INFO, STAGE_INFO } from '../data/info.js';
import { PAL } from '../gfx/c2d.js';
import { keyName } from '../game/input.js';
import { keys, phimBang } from './phim.js';
import { resetSet } from './store.js';
import { SRC } from '../game/match.js';
import { CH, UNI } from '../core/data.js';
import { book } from './book.js';
import { train } from './train.js';
import { arcade, arcadeEnd } from './arcade.js';
import { online } from './online.js';
import { learn, home } from './learn.js';
import { rank, record, rankLabel, banned } from './rank.js';
import { VOHAN } from '../core/const.js';
import { MOI } from '../data/moi.js';
import { AD, vao, ra, doiMo } from './admin.js';
export { book, arcade, online, learn, rank, keys };
// Quỹ Tích chỉ tải khi cần: trang đầu hiện xong thì lặng lẽ tải trước, bấm vào là mở ngay
let QT = null; const loadQT = () => (QT ? Promise.resolve(QT) : import('../quytich/ui.js').then((m) => (QT = m)));
export const qpick = (app, q) => QT.qpick(app, q), qlearn = (app, q) => QT.qlearn(app, q), qstage = (app, q) => QT.qstage(app, q);
// mở phần luyện tập: lần trước đang ở chế độ nào thì vào lại chế độ đó
export async function moTap(app, qt = app.set.ltq, params = {}, o = {}) { if (qt) { try { await loadQT(); } catch (e) { console.error(e); app.toast('Chưa tải được Quỹ Tích. Kiểm tra mạng rồi bấm lại nhé.'); return null; } } const v = qt ? 1 : 0; if ((app.set.ltq || 0) !== v) { app.set.ltq = v; app.save(); } return app.go(v ? 'qlearn' : 'learn', params, o); }
export async function openQT(app, o) { try { await loadQT(); } catch (e) { console.error(e); app.toast('Chưa tải được Quỹ Tích. Kiểm tra mạng rồi bấm lại nhé.'); return null; } if (!app.set.qt) { app.set.qt = 1; app.save(); } return app.go('qpick', {}, o); }   // set.qt: đã vào Quỹ Tích lần nào chưa, chưa thì ô ở trang đầu có dấu chấm than đỏ

export const top = (app, title, ...ex) => h('header.top', null, btn('‹', () => app.back(), 'round', { 'aria-label': 'Quay lại', 'data-snd': 'back' }), h('h2', null, title), h('div.sp'), ...ex);

// ---------- trang đầu ----------
export function title(app) {
  const order = [0, 3, 1, 8, 2, 4, 5, 7], cast = new Cast(app, order), row = h('div.cast', null, cast.cv, order.map((c, i) => h('button.who', { type: 'button', 'aria-label': INFO[c].name, 'data-snd': 'pick', style: vars(c), on: { click: () => cast.play(i) } }, h('span', null, INFO[c].name))));
  const L = (w, k) => h('span.lw', null, ...[...w].map((c, i) => h('span.ch', { 'data-t': c, style: { '--c': PAL[(i + k) % NCH].m, '--r': [-5, 3, -2, 4, -3, 5][(i * 2 + k) % 6] + 'deg', '--i': i + k * 4 } }, c)));
  const two = !app.isTouch || app.input.pads().length > 1; const it = (t, sub, fn, cls = '') => h('button.btn.item', { type: 'button', cls, on: { click: fn } }, h('b', null, t), h('small', null, sub));
  const menu = h('nav.menu', null, it('Đấu với máy', 'Ba mức, chọn người và sàn', () => app.go('pick', { mode: 'ai' }), 'c0 def'), it('Chơi với bạn bè', 'Tạo phòng, gửi đường dẫn là vào', () => app.go('online'), 'c1'), two ? it('Hai người một máy', 'Chung bàn phím hoặc tay cầm', () => app.go('pick', { mode: 'two' }), 'c2') : null, it('Quỹ Tích', 'Nhảy cả trên không, trúng là văng', () => openQT(app), app.set.qt ? 'c6' : 'c6 chua'), it('Vượt ải', `Hạ lần lượt ${chu(roster().length + 1)} đối thủ`, () => app.go('arcade'), 'c3'), it('Luyện tập', 'Học từng chiêu, từng combo của mỗi người', () => moTap(app), 'c4'), it('Sổ định lý', 'Mỗi chiêu là một định lý, xem thử được', () => app.go('book', { ch: 0 }), 'c5'));
  const el = h('section', { cls: two ? 'six sev' : 'six' }, h('div.left', null, h('h1.logo', { 'aria-label': 'Math Kombat' }, L('MATH', 0), L('KOMBAT', 1)), h('p.tag', null, `${Chu(NCH - 1)} nhà toán học, một kẻ bí ẩn. Mỗi chiêu là một định lý.`), row), h('div.right', null, menu, h('div.row.minis', null, btn(rankLabel(app), () => app.go('rank'), 'small rkbtn'), btn('Cách chơi', () => help(app), 'small'), btn('Cài đặt', () => app.go('settings'), 'small'), app.canFull && !app.isTouch ? btn('Toàn màn hình', () => app.full(), 'small') : null)));
  return { el, at: [0.33, 0.36, 1.25], a: 0.2, tick: (dt) => cast.tick(dt), enter: () => { setTimeout(() => news(app), 900); setTimeout(() => loadQT().catch(() => {}), 2500); [...'MATHKOMBAT'].forEach((_, i) => setTimeout(() => app.snd.ui('drop'), 90 + i * 70)); } };
}
export function nogl(app) { return { el: h('section', null, h('div.paper.ask', null, h('h3', null, 'Trình duyệt chưa vẽ được cảnh đấu'), h('p', null, 'Game cần WebGL 2. Hãy cập nhật trình duyệt, bật tăng tốc phần cứng, hoặc mở bằng Chrome, Edge, Firefox hay Safari bản mới.'), btn('Về trang đầu', () => app.go('title', {}, { root: 1 }), 'main def'))) }; }

// ---------- chọn nhân vật ----------
export function pick(app, q) {
  const mode = q.mode, set = app.set, two = mode === 'two', solo = mode === 'arcade', sel = q.sel || (solo ? [set.last[0], -1] : mode === 'train' ? [set.last[0], set.last[1]] : two ? [0, 1] : [set.last[0], -2]); let turn = q.turn || 0, shown = Math.max(0, sel[0]); const moi = mode === 'ai' || two; let ng = moi && sel[turn] === -2;   /* đang xem thẻ Ngẫu nhiên */ const lock = [0, 0], cur = [Math.max(0, sel[0]), Math.max(0, sel[1])];
  const A = new Stand(app, { face: 1, idle: 1 }), D = new Stand(app, { face: -1, idle: 1 }); const names = [two ? 'Người 1' : 'Bạn', two ? 'Người 2' : mode === 'train' ? 'Người tập cùng' : 'Máy']; const side = (i, s) => { const e = h('div.side', { cls: i ? 'r' : 'l' }, h('button.slot', { type: 'button', 'data-snd': 'tick', on: { click: () => { turn = i; ng = moi && sel[i] === -2; paint(); } } }, h('em', null, names[i]), s.cv, h('div.nm', null, h('b'), h('small')))); return e; };
  const L = side(0, A), Rr = solo ? h('div.side.r.info') : side(1, D), detail = h('div.detail'); const nx = NCH, O = [...roster(), nx, DUCK], cards = ALL.map((c) => h(c === DUCK ? 'button.card.bian' : 'button.card', { type: 'button', 'data-mute': 1, style: hid(c) ? HV : vars(c), 'aria-label': hid(c) ? 'Nhân vật bí ẩn' : INFO[c].name, on: { click: () => choose(c), focus: () => { shown = c; ng = false; info(); } } }, look(c, 96), h('b', null, nameOf(c)), h('i.mk')));
  const rnd = h('button.card.q', { type: 'button', 'data-mute': 1, on: { click: () => choose(-2) } }, h('span.qq', null, '?'), h('b', null, 'Ngẫu nhiên'), h('i.mk'));
  const lane = [...roster(), -2], band = vuot(app, [...cards.filter((_, i) => i !== DUCK), rnd], { pick: (j) => choose(lane[j], turn, 1) });
  const lv = mode === 'ai' ? h('div.lab', null, h('span', null, 'Máy đấu'), seg([[0, 'Dễ'], [1, 'Vừa'], [2, 'Khó']], set.level, (v) => { set.level = v; app.save(); })) : null; const next = btn(mode === 'train' ? 'Vào tập ›' : solo ? 'Bắt đầu ›' : 'Chọn sàn ›', () => done(), 'main def');
  const TT = { ai: 'Đấu với máy', two: 'Hai người', train: 'Tập tự do', arcade: 'Vượt ải' }[mode]; const k = set.keys; const hint = two ? h('p.hint', null, 'Người 1: ', h('kbd', null, keyName(k.p1.L)), ' ', h('kbd', null, keyName(k.p1.R)), ' chọn, ', h('kbd', null, keyName(k.p1.W)), ' chốt.  Người 2: ', h('kbd', null, keyName(k.p2.L)), ' ', h('kbd', null, keyName(k.p2.R)), ' chọn, ', h('kbd', null, keyName(k.p2.W)), ' chốt.') : null;
  const el = h('section', null, top(app, TT, hint, lv, btn('Bảng chiêu', () => hid(shown) && !SEC.open ? app.toast('Vào trận với nhân vật này rồi mới xem được chiêu.') : app.modal(h('div.paper.sheet', null, moves(app, shown)), { dismiss: 1, cls: 'big' })), next), h('div.pk', null, L, h('div.mid', null, h('div.mams', null, band.el, mam(cards[DUCK])), detail), Rr));
  function choose(c, i = turn, sw = 0) { const real = c; if (solo) { sel[0] = c === -2 ? anyC() : c; } else { sel[i] = real; cur[i] = c < 0 ? nx : c; if (two && !sw) { if (i === turn) turn = i ? 0 : 1; lock[i] = 1; } } app.snd.ui('pick'); const s = i ? D : A, v = sel[i]; if (v >= 0) { shown = v; } ng = moi && v === -2; paint(i); if (v >= 0) s.set(v, alt(i), PICK[v].slice(0, 2)); }   // vuốt hay chạm đều đổi bên đang sáng viền, muốn đổi bên kia thì chạm vào ô bên đó
  const alt = (i) => (i === 1 && sel[0] === sel[1] ? 1 : 0);
  function paint() {
    [[A, L, 0], [D, Rr, 1]].forEach(([s, e, i]) => { if (solo && i) return; const v = sel[i]; s.set(v < 0 ? -1 : v, alt(i)); e.classList.toggle('on', turn === i && !solo); e.classList.toggle('rand', v === -2); const P = v >= 0 && !hid(v) ? PAL[v] : { m: '#5b5f6b', l: '#d6d2c6', d: '#22252b' }; e.style.setProperty('--m', P.m); e.style.setProperty('--l', P.l); e.style.setProperty('--d', P.d); e.querySelector('.nm b').textContent = v >= 0 ? nameOf(v) : v === -2 ? 'Ngẫu nhiên' : 'Chưa chọn'; e.querySelector('.nm small').textContent = v >= 0 ? (hid(v) ? 'Vào trận mới lộ mặt' : INFO[v].style) : v === -2 ? (mode === 'ai' || two ? 'Mỗi hiệp một người khác' : 'Vào trận mới biết là ai') : ''; if (!solo && !two && turn !== i) e.querySelector('.nm small').textContent = 'Chạm vào đây để đổi'; });
    [...cards, rnd].forEach((c, i) => { const v = i < nx ? i : -2; c.classList.toggle('p1', sel[0] === v && (!two || !lock[0] || 1)); c.classList.toggle('p2', !solo && sel[1] === v); c.classList.toggle('h1', two && !lock[0] && cur[0] === i); c.classList.toggle('h2', two && !lock[1] && cur[1] === i); }); band.go(lane.indexOf(sel[turn]), band.at < 0); info();
  }
  function info() { const I = INFO[shown]; const body = ng ? [h('div.dh', null, h('b', null, 'Ngẫu nhiên'), h('small', null, 'Mỗi hiệp một người khác')), h('p', null, 'Vào trận mới biết là ai. Sang hiệp mới lại rút một người khác, ra hết lượt rồi mới lặp lại.')] : hid(shown) ? [h('div.dh', null, h('b', null, '???'), h('small', null, 'Nhân vật bí ẩn, bị cấm ở rank')), h('p', null, 'Không ai biết đây là ai. Chọn rồi vào trận, người này mới chịu lộ mặt.')] : [h('div.dh', null, h('b', null, I.name), h('small', null, I.epi + ' · ' + I.years)), h('p', null, banned([shown]) ? h('b', null, 'Bị cấm ở rank. ') : null, I.how), h('div.dr', null, bars(shown), h('div.four', null, I.mv.map((m, i) => h('button.mvb', { type: 'button', style: vars(shown), 'data-snd': 'page', on: { click: () => app.modal(h('div.paper.sheet', null, moves(app, shown, i)), { dismiss: 1, cls: 'big' }) } }, moveIcon(shown, i, 34), h('span', null, m.n))))), h('div.pasl', null, h('small', null, 'Nội tại: ', h('b', null, I.pas.n)), fm(I.pas.fk), h('small', null, I.pas.t()))]; const box = solo ? Rr : detail; box.replaceChildren(...body); if (solo) detail.hidden = true; detail.style.setProperty('--m', ng ? '#5b5f6b' : PAL[shown].m); }
  const real = (v) => (v >= 0 ? v : anyC()); function done() { if (!solo) { if (sel[0] >= 0) set.last[0] = sel[0]; if (sel[1] >= 0) set.last[1] = sel[1]; app.save(); } if (solo) { set.last[0] = sel[0]; app.save(); app.go('arcade', { ch: sel[0], run: 1 }, { replace: 1 }); } else if (mode === 'train') startTrain(app, [real(sel[0]), real(sel[1])]); else app.go('stage', { mode, sel: sel.slice() }); q.sel = sel.slice(); }
  paint();
  return { el, at: [0.5, 0.5, 1], a: 0.1, tick: (dt) => { A.tick(dt); if (!solo) D.tick(dt); }, enter: () => next.focus({ preventScroll: true }), key: (e) => {
    if (!two) return false; for (let i = 0; i < 2; i++) { const m = set.keys[i ? 'p2' : 'p1'], c = e.code; if (c === m.L || c === m.R) { if (lock[i]) { lock[i] = 0; } cur[i] = O[(O.indexOf(cur[i]) + (c === m.R ? 1 : nx)) % (nx + 1)]; shown = cur[i] < nx ? cur[i] : shown; sel[i] = cur[i] < nx ? cur[i] : -2; app.snd.ui('move'); paint(); band.go(lane.indexOf(sel[i])); return true; } if (c === m.W) { if (!lock[i]) { choose(cur[i] < nx ? cur[i] : -2, i); lock[i] = 1; paint(); } if (lock[0] && lock[1]) next.focus(); return true; } } return false;
  } };
}
function moves(app, ch, at = -1) { const e = h('div.mvs', null, h('h3', null, INFO[ch].name + ': bảng chiêu'), basics(app, ch), h('div.grid', null, [-1, 0, 1, 2, 3].map((k) => moveCard(app, ch, k, { short: 1, cls: k === at ? 'hot' : '' })))); if (at >= 0) setTimeout(() => { const t = e.querySelector('.hot'); if (t) t.scrollIntoView({ block: 'center' }); }, 60); return e; }
export function basics(app, ch, lay = 'solo') { const I = INFO[ch], K = (k) => keycap(app, k, lay), r = (k, t) => h('li', null, k, ' ', t); return h('ul.basic', { style: vars(ch) }, r(K('W'), I.W), r(K('E'), I.E), r([K('D'), ' + ', K('E')], I.D), r([K('U'), ' rồi ', K('E')], I.air), r(app.isTouch ? K('DASH') : [K('R'), K('R')], I.dash)); }

// ---------- chọn sàn ----------
export function stage(app, q) {
  const set = app.set; let s = q.s ?? 0; const cards = STAGE_INFO.map((I, i) => h('button.card.st', { type: 'button', 'data-mute': 1, on: { click: () => { if (s === i) go(); else { s = i; app.snd.ui('pick'); paint(); } } } }, h('img', { src: `img/stage${i}.webp`, alt: '', draggable: 'false' }), h('b', null, I.n), h('small', null, I.sub))), band = vuot(app, cards, { cls: 'stages', key: 1, pick: (i) => { s = i; app.snd.ui('pick'); paint(); } }); const info = h('div.sti', null, STAGE_INFO.map((I) => h('div', null, h('b', null, I.ev), h('p', null, I.t()), h('p.y', null, h('b', null, 'Ý toán: '), I.w), I.v ? h('p.y', null, h('b', null, 'Chuyện vui: '), I.v) : null))); const paint = () => { cards.forEach((c, i) => c.classList.toggle('on', i === s)); band.go(s, band.at < 0); [...info.children].forEach((e, i) => e.classList.toggle('on', i === s)); info.classList.toggle('off', !set.live); };
  const go = () => { q.s = s; (q.mode === 'two' ? startTwo : startAI)(app, q.sel.slice(), s); }; const rnd = btn('Sàn ngẫu nhiên', () => { s = anyS(); paint(); app.snd.ui('pick'); }, '', { 'data-mute': 1 });
  const el = h('section', null, top(app, 'Chọn sàn đấu'), band.el, info, h('footer', null, toggle('Bản đồ sống', set.live, (v) => { set.live = v; app.save(); paint(); }), h('div.lab', null, h('span', null, 'Thắng trước'), seg([[1, '1 hiệp'], [2, '2 hiệp'], [3, '3 hiệp'], [VOHAN, 'Vô hạn']], set.wins, (v) => { set.wins = v; app.save(); })), h('div.sp'), rnd, btn('VÀO TRẬN', go, 'main def big'))); paint(); return { el, a: 0.1, enter: () => el.querySelector('.def').focus({ preventScroll: true }) };
}

// ---------- mở trận theo chế độ ----------
const me = (app, keys = 'solo', pad = 0) => ({ t: 'me', keys, pad, touch: 1 });
// sel: hai người đã chọn, -2 là ngẫu nhiên, mỗi hiệp một người khác
const rutTham = (sel) => { const pool = roster(); return { ...boc(sel, pool), sel: sel.slice(), pool }; }, chon = (m) => (m.o.sel || m.o.c).slice();
export function startAI(app, sel, stage, level = app.set.level) { return app.startMatch({ mode: 'ai', ...rutTham(sel), stage, live: app.set.live, wins: app.set.wins, level, you: 0, touchI: 0, ctl: [me(app), { t: 'ai', level }], names: ['Bạn', `Máy (${['dễ', 'vừa', 'khó'][level]})`], onEnd: (m) => results(app, m) }); }
export function startTwo(app, sel, stage) { const n = app.input.pads().length; return app.startMatch({ mode: 'two', ...rutTham(sel), stage, live: app.set.live, wins: app.set.wins, you: -1, ctl: [me(app, 'p1', n >= 2 ? 0 : -1), me(app, 'p2', n >= 2 ? 1 : n - 1)], names: ['Người 1', 'Người 2'], onEnd: (m) => results(app, m) }); }
export function startTrain(app, c, stage = anyS()) { return app.startMatch({ mode: 'train', c, stage, live: 0, you: 0, touchI: 0, train: { inf: 1, nocd: 0, regen: 1, dummy: 'stand', level: app.set.level }, ctl: [me(app), { t: 'dummy' }], names: null }).then((m) => { if (m) train(app, m); return m; }); }

// ---------- tạm dừng ----------
export function pause(app, m, resume) {
  const T = m.o.mode === 'train', c0 = m.o.c[0], lay = m.ctl[0].keys || 'solo'; let M; const cl = (f) => () => { M.closing = 1; M.close(); f(); }; const list = h('div.pl', null, basics(app, c0, lay), [-1, 0, 1, 2, 3].map((k) => moveCard(app, c0, k, { short: 1, lay })));
  const who = m.o.mode === 'two' ? seg([[0, INFO[m.o.c[0]].name], [1, INFO[m.o.c[1]].name]], 0, (i) => { list.replaceChildren(basics(app, m.o.c[i], i ? 'p2' : 'p1'), ...[-1, 0, 1, 2, 3].map((k) => moveCard(app, m.o.c[i], k, { short: 1, lay: i ? 'p2' : 'p1' }))); }) : null;
  M = app.modal(h('div.paper.pause', null, h('div.pcol', null, h('h3', null, 'Tạm dừng'), btn('Đấu tiếp', () => M.close(), 'main def', { 'data-snd': 'page' }), btn(T ? 'Đặt lại vị trí' : 'Đấu lại từ đầu', cl(() => { m.again({ seed: 0 }); resume(); }), ''), btn('Cách chơi', () => help(app), ''), app.isTouch ? null : btn('Phím bấm', () => phimBang(app), ''), btn('Cài đặt', () => { const s = settings(app); app.modal(h('div.paper.sheet', null, h('div.row.seth', null, h('h3', null, 'Cài đặt'), s.rs), s.body), { dismiss: 1, cls: 'big' }); }, ''), m.g.maxW === VOHAN && !T ? btn(`Kết thúc, xem điểm (${m.g.w0} : ${m.g.w1})`, cl(() => diemSo(app, m, resume)), '') : btn(m.o.mode === 'arcade' ? 'Bỏ cuộc' : 'Đổi nhân vật', cl(() => app.leaveMatch(m.o.mode === 'arcade' ? 'arcade' : 'pick', { mode: m.o.mode }, { root: 1 }).then(() => fixStack(app))), ''), btn('Về trang đầu', cl(() => app.leaveMatch()), '', { 'data-snd': 'back' })), h('div.pmv', null, who, list)), { pause: 1, cls: 'dim', onClose: () => { if (!M.closing) resume(); } });
}
// sau khi thoát trận, nút quay lại vẫn dẫn về trang đầu
export const fixStack = (app) => { if (app.stack[0] && app.stack[0].name !== 'title') app.stack.unshift({ name: 'title', params: {} }); };

// ---------- kết quả ----------
const SRCN = { dW: 'Đòn W', dE: 'Đòn E', dD: 'Hất ↓E', dJ: 'Đòn nhảy', d1: 'Chiêu 1', d2: 'Chiêu 2', d3: 'Chiêu 3', dU: 'Chiêu cuối', dT: 'Vật', dX: 'Khác' };
export const finK = (s) => ({ d1: 0, d2: 1, d3: 2, dU: 3 }[s] ?? -1);
export function summary(app, m) {
  const g = m.g, vh = g.maxW === VOHAN, w = vh ? (g.w0 > g.w1 ? 0 : g.w1 > g.w0 ? 1 : -1) : g.winner - 1, c = m.o.c, you = m.o.you ?? -1, nm = (i) => (m.o.names && m.o.names[i] ? `${m.o.names[i]} (${m.o.rd && m.o.rd[i] ? 'Ngẫu nhiên' : INFO[c[i]].name})` : INFO[c[i]].name); const head = vh ? (w < 0 ? 'Bằng điểm!' : `${w === you ? 'Bạn' : m.o.names ? m.o.names[w] : INFO[c[w]].name} nhiều điểm hơn`) : w < 0 ? 'Hòa!' : you >= 0 ? (w === you ? 'Bạn thắng!' : 'Bạn thua rồi') : `${m.o.names ? m.o.names[w] : INFO[c[w]].name} thắng!`; const sub = vh ? `${nm(0)} ${g.w0} : ${g.w1} ${nm(1)}` : w < 0 ? 'Hai lời giải đều đúng' : w === you || you < 0 ? 'Điều phải chứng minh ∎' : 'Xem lại lời giải rồi thử lần nữa nhé';
  const tot = (i) => SRC.reduce((a, k) => a + g.p[i][k], 0), mx = Math.max(1, tot(0), tot(1)); const col = (i) => { const p = g.p[i], t = tot(i), al = i === 1 && c[0] === c[1]; const P = SRC.filter((k) => p[k] > 0).sort((a, b) => p[b] - p[a]); return h('div.stat', { style: vars(c[i], al) }, h('div.sh', null, face(c[i], 44, w === i ? 3 : w < 0 ? 0 : 2, al), h('div', null, h('b', null, nm(i)), h('small', null, `${i ? g.w1 : g.w0} ${vh ? 'điểm' : 'hiệp thắng'}`))), h('div.sb', { style: { width: Math.round((t / mx) * 100) + '%' } }, P.map((k, n) => h('i', { style: { flex: p[k], opacity: String(1 - n * 0.13) }, title: `${SRCN[k]}: ${p[k]}` }))), h('small', null, P.slice(0, 3).map((k) => `${SRCN[k]} ${Math.round((100 * p[k]) / t)}%`).join(' · ') || 'Chưa gây sát thương'), h('dl', null, h('dt', null, 'Sát thương'), h('dd', null, t), h('dt', null, 'Combo đau nhất'), h('dd', null, p.best), h('dt', null, 'Chiêu cuối'), h('dd', null, p.nU + ' lần'))); };
  if (vh) return { head, sub, stats: h('div.stats', null, col(0), col(1)), th: null }; const F = m.fin && w >= 0 ? m.fin : null, fk = F ? finK(F.src) : -1, th = w >= 0 ? thCard(c[w], fk, F && F.src ? `Đòn kết liễu: ${SRCN[F.src]}` + (fk < 0 ? '. Nội tại của người thắng' : '') : 'Nội tại của người thắng') : null; return { head, sub, stats: h('div.stats', null, col(0), col(1)), th };
}
// chơi vô hạn: dừng lúc nào cũng được, xem ai nhiều điểm hơn. Không tính thắng thua, không đụng tới rank
export function diemSo(app, m, resume) {
  const s = summary(app, m), cl = (f) => () => { M.closing = 1; M.close(); f(); }; m.over = 1; app.touch.show(0); app.snd.ui('stamp'); const M = app.modal(h('div.paper.res', null, h('h3', { cls: 'win' }, s.head), h('p.sub', null, s.sub), h('div.resb', null, s.stats), h('div.row', null, btn('Chơi tiếp', () => M.close(), 'main def'), btn('Đấu lại từ đầu', cl(() => { m.over = 0; m.again({ seed: 0 }); resume(); }), ''), btn('Đổi nhân vật', cl(() => app.leaveMatch('pick', { mode: m.o.mode, sel: chon(m) }).then(() => fixStack(app))), ''), btn('Trang đầu', cl(() => app.leaveMatch()), '', { 'data-snd': 'back' }))), { cls: 'side', onClose: () => { if (!M.closing) { m.over = 0; resume(); } } });
}
export function results(app, m) {
  if (m.o.mode === 'arcade') return arcadeEnd(app, m); const s = summary(app, m), you = m.o.you ?? -1, win = m.g.winner - 1 === you; if (you >= 0 && m.o.mode === 'ai' && win) { const r = app.set.rec, k = m.o.c[0] + '.' + m.o.level; r[k] = (r[k] || 0) + 1; app.save(); }
  const rk = you >= 0 && m.o.mode === 'ai' ? record(app, m.o.c, you, m.g.winner ? (win ? 1 : -1) : 0, { lv: m.o.level }) : null;
  app.touch.show(0); m.sc.hud.hide = 1; m.side = m.sc.fig[Math.max(0, m.g.winner - 1)] ? 190 : 0; let M; const cl = (f) => () => { M.close(); f(); }; const rp = m.fin && m.fin.src !== null ? btn('Xem lại pha kết liễu', () => { M.el.classList.add('hid'); if (!app.replay(m, () => { M.el.classList.remove('hid'); m.sc.hud.hide = 1; })) M.el.classList.remove('hid'); }, '') : null;
  // thắng máy thì mời lên một mức, thua thì cho xuống một mức
  const to = m.o.mode === 'ai' && m.g.winner ? m.o.level + (win ? 1 : -1) : -1, lv = to >= 0 && to < 3 ? btn(`Thử mức ${['Dễ', 'Vừa', 'Khó'][to]}`, cl(() => { app.set.level = to; app.save(); startAI(app, chon(m), m.o.stage, to); }), '') : null;
  const hoc = m.o.mode === 'ai' && you >= 0 && !win ? btn(`Học chơi ${INFO[m.o.c[you]].name}`, cl(() => home(app, m.o.c[you])), '') : null; // thua máy thì mời vào học đúng người vừa dùng
  M = app.modal(h('div.paper.res', null, h('h3', { cls: you < 0 || win ? 'win' : 'lose' }, s.head), h('p.sub', null, s.sub), rk, h('div.resb', null, s.stats, s.th), h('div.row', null, btn('Đấu lại', cl(() => { m.again({ seed: 0 }); m.sc.hud.hide = 0; app.showPad(app.isTouch ? 1 : 0); }), 'main def'), hoc, lv, rp, btn('Đổi nhân vật', cl(() => app.leaveMatch('pick', { mode: m.o.mode, sel: chon(m) }).then(() => fixStack(app))), ''), hoc ? null : btn('Đổi sàn', cl(() => app.leaveMatch('stage', { mode: m.o.mode, sel: chon(m), s: m.o.stage }).then(() => { fixStack(app); app.stack.splice(1, 0, { name: 'pick', params: { mode: m.o.mode, sel: chon(m) } }); })), ''), btn('Trang đầu', cl(() => app.leaveMatch()), '', { 'data-snd': 'back' }))), { cls: 'side' }); if (!win && you >= 0) app.snd.ui('back');
}

// ---------- cách chơi ----------
export function help(app) {
  const K = (k) => keycap(app, k), T = app.isTouch; const it = (k, t, x) => h('li', null, h('div.hk', null, k), h('div', null, h('b', null, t), h('p', null, x)));
  const el = h('div.paper.sheet', null, h('h3', null, 'Cách chơi'), h('ul.help', null,
    it([K('L'), K('R')], 'Đi và chặn', 'Giữ hướng lùi ra xa đối thủ là chặn. Đỡ được hầu hết đòn, chỉ mất chút máu với chiêu.'), it([K('W')], 'Đòn nhẹ', 'Nhanh, trúng thì bấm tiếp được. Mở đầu combo: W, W, E rồi một chiêu.'), it([K('E')], 'Đòn mạnh', 'Chậm mà đau và xa hơn. Bị chặn thì hở.'), it([K('D'), ' + ', K('E')], 'Hất lên', 'Đánh rơi người đang nhảy, hất họ lên để nối đòn.'), it([K('U')], 'Nhảy', 'Tránh vật và chiêu sát đất. Trên không bấm W hoặc E để đánh xuống.'),
    it(T ? [K('DASH')] : [K('R'), K('R'), ' hoặc ', K('DASH')], 'Lướt', 'Mỗi người lướt một kiểu: Euler lướt được trên không, Cauchy đỡ được một đòn, Dirichlet đi xuyên qua người.'), it(T ? ['đẩy cần tới + ', K('E')] : [K('R'), ' + ', K('E')], 'Vật', 'Đứng sát, hướng về đối thủ rồi bấm E. Không chặn được. Bị vật thì bấm E ngay để thoát.'),
    it(T ? ['① ② ③'] : [K('S1'), K('S2'), K('S3')], 'Ba chiêu, mỗi chiêu hai bản', T ? 'Chạm là bản W, quẹt nhanh lên trên là bản E. Ví dụ Pythagoras đi hai cạnh hay đi cạnh huyền.' : app.set.giu ? ['Chạm rồi nhả là bản W, giữ phím lâu hơn một chút là bản E: ', K('S1E'), '. Đổi được trong Cài đặt. Ví dụ Pythagoras đi hai cạnh hay đi cạnh huyền.'] : ['Bấm thường là bản W. Giữ ', K('MOD'), ' hoặc dùng ', K('S1E'), K('S2E'), K('S3E'), ' là bản E. Ví dụ Pythagoras đi hai cạnh hay đi cạnh huyền.']), it([K('ULT')], 'Chiêu cuối', 'Đủ 100 năng lượng thì dùng được. Đánh trúng, bị đánh hay chặn đều cộng năng lượng.' + (T ? '' : ' Bấm W và E cùng lúc cũng được.')), it([K('BURST')], 'Bung ra', 'Đang bị đánh mà có từ 50 năng lượng thì bấm nút chiêu cuối để hất đối thủ ra. Mỗi hiệp một lần.')),
    h('p.note', null, 'Mẹo: vào ', h('b', null, 'Luyện tập'), ' để học từng chiêu, từng combo của mỗi người, có mẫu chạy bên cạnh. Vào ', h('b', null, 'Sổ định lý'), ' để xem lý do toán học của từng chiêu. Máy mức Vừa và Khó nhớ thói quen của bạn, nên lặp mãi một chiêu sẽ bị phạt.', T ? '' : ' Nếu đang bật bộ gõ tiếng Việt thì nên tắt đi trong lúc đấu, vì phím W, A, S, D có thể bị nó giữ lại.'), h('div.row', null, btn('Hiểu rồi', () => M.close(), 'main def'), app.match ? null : btn('Vừa học vừa bấm thử ›', () => { M.close(); app.go('learn', {}); }))); const M = app.modal(el, { dismiss: 1, cls: 'big' }); return M;
}

// lần đầu mở game trên máy này: mời xem hướng dẫn. Chọn xong (học hay bỏ qua) thì nhớ lại, lần sau không hiện nữa
export function welcome(app) {
  if (app.set.chao || app.modals.length || !app.scr || app.scr.name !== 'title') return null; const K = (k) => keycap(app, k), T = app.isTouch, it = (k, t, x) => h('li', null, h('div.hk', null, k), h('div', null, h('b', null, t), h('p', null, x)));
  const el = h('div.paper.ask.chao', null, h('h3', null, 'Lần đầu chơi Math Kombat?'), h('p', null, 'Vào phần Luyện tập để học từng nút một: có mẫu chạy bên cạnh, bạn làm theo là được.'), h('ul.help', null, it([K('L'), K('R')], 'Đi và chặn', T ? 'Kéo cần để đi. Giữ hướng lùi là chặn.' : 'Giữ phím lùi là chặn.'), it([K('W'), K('E')], 'Đánh', 'W nhanh, E chậm mà đau.'), it(T ? ['① ② ③'] : [K('S1'), K('S2'), K('S3')], 'Ba chiêu', 'Mỗi chiêu là một định lý.')), h('p.note', null, 'Bỏ qua cũng được, lúc nào muốn học thì bấm Luyện tập ở trang đầu.'), h('div.row', null, btn('Bỏ qua', () => M.close(), '', { 'data-snd': 'back' }), btn('Học cách chơi ›', () => { M.close(); app.go('learn'); }, 'main def')));
  const M = app.modal(el, { cls: 'dim', onClose: () => { app.set.chao = 1; app.save(); setTimeout(() => news(app), 450); } }); return M;
}
// bảng "Có gì mới": một lần cho mỗi số MOI.so, chỉ ở trang đầu lúc rảnh. Người mới thì bảng hướng dẫn đi trước; vào bằng link phòng thì để lần sau
export function news(app) {
  if (!app.set.chao || app.set.moi >= MOI.so || app.modals.length || app.busy || app.net || app.match || !app.scr || app.scr.name !== 'title') return null; const T = app.isTouch;
  const el = h('div.paper.ask.chao.moi', null, h('h3', null, MOI.ten), h('p', null, MOI.mo), h('ul.help', null, ...MOI.dong.map(([t, x]) => h('li', null, h('b', null, t), h('p', null, typeof x === 'function' ? x(T) : x)))), h('div.row', null, btn('Đóng', () => M.close(), '', { 'data-snd': 'back' }), btn(MOI.nut, () => { M.close(); DI[MOI.di](app); }, 'main def')));
  const M = app.modal(el, { cls: 'dim', onClose: () => { app.set.moi = MOI.so; app.save(); } }); return M;
}
const DI = { openQT, chonWD: (app) => { app.set.last[0] = 8; app.go('pick', { mode: 'ai' }); } };

// ---------- cài đặt ----------
// nút cứu khi mất tiếng, kèm một dòng tình trạng để quay màn hình gửi lại là biết kẹt ở đâu
function loi(app) { const o = h('small.tinh', null, app.snd.tinh()), tm = setInterval(() => { if (o.isConnected) o.textContent = app.snd.tinh(); else if (o.moc) clearInterval(tm); if (o.isConnected) o.moc = 1; }, 400); return h('div.loi', null, btn('Mất tiếng? Bật lại', () => { app.snd.cuu(); app.save(); }, 'small'), o); }
// đăng nhập admin: chỉ có một ô nhập mã
function hoiMa(app, xong) {
  const i = h('input', { type: 'password', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: '40', 'aria-label': 'Mã admin', placeholder: 'Mã admin' }), loi = h('p.adl', { role: 'status' }), ok = btn('Đăng nhập', () => go(), 'main def'); let ban = 0;
  const go = async () => { if (ban) return; ban = 1; ok.disabled = true; loi.textContent = 'Đang kiểm tra…'; let r = 0; try { r = await vao(i.value); } catch (e) { r = -1; } ban = 0; ok.disabled = false; if (r === true) { M.close(); app.toast('Đã đăng nhập admin'); xong(); return; } loi.textContent = r === -1 ? 'Trình duyệt này không kiểm tra được mã.' : 'Mã chưa đúng.'; i.select(); };
  i.addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); go(); } }); const M = app.modal(h('div.paper.ask.adm', null, h('h3', null, 'Đăng nhập admin'), i, loi, h('div.row', null, btn('Đóng', () => M.close(), '', { 'data-snd': 'back' }), ok)), { cls: 'dim' }); setTimeout(() => i.focus(), 60);
}
export function settings(app) {
  const s = app.set, sv = () => app.save(); const g = (t, ...k) => h('div.fs', null, h('h4', null, t), ...k);
  const body = h('div.setb'), ve = () => { body.replaceChildren(...[g('Âm thanh', slider('Tiếng động', s.sfx, (v) => { s.sfx = v; app.snd.apply(); app.snd.ui('tick'); }, sv), slider('Nhạc nền', s.mus, (v) => { s.mus = v; app.snd.apply(); }, sv), loi(app), IOS ? toggle('Hiện bảng Tạm dừng khi vào lại', s.bang, (v) => { s.bang = v ? 1 : 0; sv(); }) : null),
    g('Hình ảnh', h('div.lab', null, h('span', null, 'Chất lượng'), seg([['auto', 'Tự động'], [0, 'Nhẹ'], [1, 'Vừa'], [2, 'Đẹp']], s.q, (v) => { s.q = v; sv(); app.sizeScene(); })), toggle('Rung màn hình khi trúng đòn', s.shake, (v) => { s.shake = v; sv(); app.sizeScene(); }), toggle('Nháy sáng', s.flash, (v) => { s.flash = v; sv(); app.sizeScene(); })),
    app.isTouch ? g('Nút chạm', slider('Cỡ nút', (s.pad.size - 0.7) / 0.7, (v) => { s.pad.size = 0.7 + v * 0.7; if (app.touch.on) app.touch.layout(); }, sv), slider('Độ rõ', s.pad.op, (v) => { s.pad.op = Math.max(0.2, v); if (app.touch.on) app.touch.layout(); }, sv), toggle('Đổi bên cho người thuận tay trái', s.pad.swap, (v) => { s.pad.swap = v; sv(); }), toggle('Rung máy khi trúng đòn', s.vib, (v) => { s.vib = v; sv(); })) : null,
    app.isTouch ? null : g('Phím bấm', h('p.note', null, 'Đổi phím tùy ý, bấm thử ngay bên cạnh. Tay cầm cắm vào là dùng được: X, Y là đòn W, E; A, B, RB là ba chiêu; giữ RT ra bản E; LT là chiêu cuối; LB là lướt.'), btn('Đổi phím và bấm thử', () => (app.match ? phimBang(app) : app.go('keys')), 'main')),
    AD.on ? g('Admin', toggle('Mở hết nhân vật Quỹ Tích', AD.mo, (v) => doiMo(v)), h('p.note', null, 'Bạn làm chủ phòng thì bạn bè trong phòng cũng chọn được mọi nhân vật.'), btn('Đăng xuất', () => { ra(); ve(); }, 'small')) : g('Admin', btn('Đăng nhập', () => hoiMa(app, ve), 'small'))].filter(Boolean)); }; ve();
  // về mặc định: chỉ những gì có ở màn hình này, không đụng tới hạng, nhân vật đã mở, bài đã học
  const rs = btn('Đặt lại mặc định', async () => { if (!await app.ask('Đặt lại cài đặt?', 'Âm thanh, hình ảnh, nút chạm và phím bấm về như lúc đầu. Hạng, nhân vật và bài đã học vẫn giữ nguyên.', 'Đặt lại')) return; resetSet(s); app.input.set = s; sv(); app.snd.apply(); app.sizeScene(); if (app.touch.on) app.touch.layout(); if (app.match && app.match.sc) app.match.sc.hud.keys = app.match.labels(); ve(); }, 'small rs');
  const el = h('section', null, top(app, 'Cài đặt', rs), h('div.scroll', null, body)); return { el, body, rs, a: 0.1, leave: () => { app.input.listen = null; } };
}
void clamp; void CH; void UNI; void FMK; void fm;
