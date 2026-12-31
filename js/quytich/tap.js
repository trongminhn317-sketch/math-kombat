// Luyện tập của Quỹ Tích, phần màn hình: danh sách bài, vào bài có máy bấm mẫu trước, tập tự do với bảng chọn người tập. Luật chấm ở bai.js.
import { h, btn } from '../ui/dom.js';
import { Stand, seg, toggle, face, look, vars, keycap, PICK } from '../ui/parts.js';
import { fixStack } from '../ui/screens.js';
import { cheDo, sign, SIGN } from '../ui/learn.js';
import { INFO } from '../data/info.js';
import { CHARS } from './chars.js';
import { daMo, ngayMo } from './khoa.js';
import { MAPS } from './maps.js';
import { startQT, mem, LV } from './mode.js';
import { May } from './nghi.js';
import { baiCua, san, vao, Hoi, Ban, Mau, Cham, DOI, SAN, blank } from './bai.js';
import { qicon, cards, qpause } from './ui.js';

const G = (c) => CHARS[c].g, name = (c) => INFO[G(c)].name, NHOM = ['Cơ bản', 'Chiêu', 'Combo'];
const done = (app, L) => !!app.set.learn[L.key], mark = (app, L) => { if (!done(app, L)) { app.set.learn[L.key] = 1; app.save(); } };
const nextOf = (app, c) => { const L = baiCua(c), i = L.findIndex((q) => !done(app, q)); return i < 0 ? L.length - 1 : i; };
const badge = (c, L, px = 34) => (L.k !== undefined ? qicon(c, L.k, px) : h('span.pasi', null, L.combo ? '∑' : SIGN[L.sign] ? sign(L.sign) : '★'));
// phím cần bấm: trên điện thoại vẽ giống nút tròn trên màn hình, trên máy tính là phím thật
function phim(app, c, k) {
  const giu = k === 'G' || k === 'U' || k === 'D', w = k === 'G' ? 'W' : k; let e;
  if (!app.isTouch) e = keycap(app, w); else if (/^[LRUD]$/.test(w)) e = h('span.pb.js', { cls: 'j' + w }, h('b')); else if (w[0] === 'S') e = h('span.pb.sk', null, qicon(c, w[1] - 1, 34), h('em', null, w[1])); else e = h('span.pb', { cls: w === 'ULT' ? 'ul' : 'k' }, w === 'ULT' ? 'CUỐI' : 'ĐÁNH');
  return h('span.lk', null, giu ? h('small.gi', null, 'giữ') : null, e);
}
export const qhome = (app, c) => app.leaveMatch('qlearn', { ch: c }).then(() => fixStack(app));

// ---------- danh sách bài ----------
export function qlearn(app, q) {
  let c = q.ch ?? mem.ch; if (!(c >= 0 && daMo(c))) c = 0; const st = new Stand(app, { face: 1, idle: 1, lo: 1 });
  const tabs = CHARS.map((_, i) => (daMo(i) ? h('button.tab', { cls: G(i) === 6 ? 'mamt' : '', type: 'button', style: vars(G(i)), 'data-snd': 'page', 'aria-label': name(i), on: { click: () => { c = i; paint(1); } } }, look(G(i), 40), h('span', null, name(i))) : h('button.tab.kho', { type: 'button', 'data-snd': 'tick', 'aria-label': `Chưa mở, mở khoá ${ngayMo(i)}`, on: { click: () => app.toast(`Nhân vật này mở khoá ngày ${ngayMo(i)}`) } }, h('b', null, '?'))));
  const left = h('div.lhl'), list = h('div.lhr'), foot = h('footer.lhf'), el = h('section', null, h('header.top', null, btn('‹', () => app.back(), 'round', { 'aria-label': 'Quay lại', 'data-snd': 'back' }), h('h2', null, 'Luyện tập'), cheDo(app, 1, () => G(c)), h('div.tabs', null, tabs)), h('div.lh', null, left, list), foot);
  function paint(pop) {
    q.ch = c; const g = G(c), L = baiCua(c), nx = nextOf(app, c), n = L.length, a = L.filter((x) => done(app, x)).length; tabs.forEach((t, i) => t.classList.toggle('on', i === c)); for (const [k, v] of Object.entries(vars(g))) el.style.setProperty(k, v); app.sketch.show(g); st.set(g, 0, pop ? PICK[g].slice(0, 2) : null);
    left.replaceChildren(st.cv, h('div.lhn', null, h('b', null, name(c)), h('small', null, CHARS[c].style)), h('p', null, CHARS[c].how));
    list.replaceChildren(...NHOM.map((t, k) => { const Q = L.map((x, i) => [x, i]).filter(([x]) => x.grp === k); return h('div.lhg', { cls: 'g' + k }, h('h4', null, k === 1 ? `Chiêu của ${name(c)}` : t, h('small', null, `${Q.filter(([x]) => done(app, x)).length}/${Q.length}`)), h('div.lhi', null, Q.map(([x, i]) => h('button.bi', { type: 'button', 'data-snd': 'page', cls: (done(app, x) ? 'ok ' : '') + (i === nx ? 'nx' : ''), on: { click: () => vaoBai(app, c, i) } }, h('i.bdg', null, badge(c, x), done(app, x) ? h('em', null, '✓') : null), h('span', null, h('b', null, x.t), h('small', null, x.s)))))); }));
    foot.replaceChildren(h('div.lhp', null, h('b', null, `${name(c)}: ${a}/${n} bài`), h('i', null, h('u', { style: { width: (100 * a) / n + '%' } }))), h('div.sp'), btn('Tập tự do', () => tuDo(app, c)), btn('Đấu thử', () => dauThu(app, c)), btn(a === n ? 'Tập lại ›' : a ? `Học tiếp: ${L[nx].t} ›` : 'Bắt đầu học ›', () => vaoBai(app, c, a === n ? 0 : nx), 'main def big'));
  }
  paint(1); return { el, a: 0.06, sk: G(c), tick: (dt) => st.tick(dt), enter: () => { const d = foot.querySelector('.def'); d && d.focus({ preventScroll: true }); const x = list.querySelector('.nx'); if (x && x.offsetTop > list.clientHeight - 60) list.scrollTop = x.offsetTop - list.clientHeight / 2; } };
}

// một trận tập: T.bam(S, đọc nút) cho nút của hai bên, T.sau(S, nút) chạy sau mỗi khung
const mo = (app, c, foe, map, T, names, onPause) => startQT(app, { ch: [c, foe], map, need: 99, wr: 20, you: 0, names, tap: T, onPause });
function pha(app, m, root, cls = 'learning') { app.root.append(root); app.root.classList.add(cls); const st = m.stop.bind(m); m.stop = () => { root.remove(); app.root.classList.remove(cls); st(); }; }

// ---------- vào bài ----------
export function vaoBai(app, c, i0) {
  const LS = baiCua(c); let i = i0, L = LS[i], W, F, H, M, xem = 1, wait = 0, after = null, giu = 0, olai = 0, lan = 0, hintT = 0, m, idle = 0;
  const strip = h('div.lrs'), okB = h('div.lrok'), root = h('div.lrn', { style: vars(G(c)) }, strip, okB), lai = () => giu || olai;
  const T = { at: () => L.at, bam: (S, doc) => { const me = xem ? M.bam(S, W) : doc(); if (xem) doc(); return wait > 0 && !xem ? [me, blank()] : [me, F.bam(S)]; }, sau };
  // đặt lại hai người về chỗ
  const dat = (moi) => { F = new Ban(L.foe); H = new Hoi({ nl: L.k === 3 ? 1 : 0 }); M = new Mau(L); idle = 0; if (moi || !W) W = new Cham(L, m.S); else W.moi(m.S); };
  const again = (moi) => { m.datLai(); dat(moi); };
  function bai(k) { i = Math.min(k, LS.length - 1); L = LS[i]; lan = 0; olai = 0; mau(); }
  function mau() { xem = 1; wait = 0; after = null; again(1); m.pads(0); ve(); }
  function tap() { xem = 0; wait = 0; after = null; again(1); if (app.isTouch) m.pads(1); m.pad.release(); ve(); }
  let msg, keys;
  function ve() {
    const n = xem ? 0 : W.done, dots = h('span.lrd', { 'aria-label': `${n}/${L.need}` }, xem ? null : Array.from({ length: L.need }, (_, k) => h('i', { cls: k < n ? 'on' : '' }))); if (lai() && lan && !xem) dots.append(h('b.lan', null, `${lan} lần`)); keys = L.keys.map((k) => phim(app, c, k)); msg = h('p', null, L.tip[app.isTouch ? 0 : 1]);
    const B = (s, fn, cls = '') => h('button.tb2', { type: 'button', 'data-snd': 'page', tabindex: '-1', cls, on: { click: (e) => { e.currentTarget.blur(); fn(); } } }, s);
    strip.replaceChildren(h('div.lrt', null, h('div.lrh', null, h('b', null, (xem ? 'Mẫu: ' : '') + (L.combo ? 'Combo ' + L.t : L.t)), h('div.lrk', null, keys), dots), msg), h('div.lrb', null, xem ? null : B('Cố định', () => { giu = lai() ? 0 : 1; olai = 0; ve(); }, lai() ? 'on' : ''), xem ? B('Tập ngay ›', tap, 'on') : B('Xem mẫu', mau), B(done(app, L) || xem ? 'Bài tiếp ›' : 'Bỏ qua ›', () => (i + 1 < LS.length ? bai(i + 1) : qhome(app, c))))); hintT = 0; sang();
  }
  const sang = () => keys.forEach((e, k) => { e.classList.toggle('on', k < W.j); e.classList.toggle('go', k === W.j); });
  const GOOD = ['Đúng rồi!', 'Hay lắm!', 'Chuẩn!', 'Tuyệt!'], khen = (s) => { okB.textContent = s; okB.classList.remove('on'); void okB.offsetWidth; okB.classList.add('on'); };
  function sau(S, I) {
    if (!keys) return; H.sau(S); if (wait > 0) { if (--wait === 0) { const f = after; after = null; f && f(); } return; } const r = W.xem(S, I); sang(); if (hintT > 0 && --hintT === 0) { msg.textContent = L.tip[app.isTouch ? 0 : 1]; strip.classList.remove('bad'); }
    if (xem) { if (r === 'ok') { wait = 80; after = () => again(1); } else if (++idle > 420) again(1); return; }
    if (r === 'ok') {
      lan++; idle = 0; const het = W.done >= L.need; app.snd.ui(het ? 'win' : 'pick'); khen(het && !lai() ? 'Xong bài!' : GOOD[lan % GOOD.length]); if (het) mark(app, L); ve(); wait = het ? 80 : L.foe === 'danh' || L.id === 'nhanh' ? 1 : 70; after = () => { if (!het) { if (wait || L.foe !== 'danh' && L.id !== 'nhanh') again(); else W.moi(S); } else if (lai()) { again(1); ve(); } else hoi(); }; return;
    }
    if (r === 'hut') { msg.textContent = 'Chậm mất rồi. Đòn trước vừa trúng là đánh tiếp ngay nhé.'; strip.classList.add('bad'); hintT = 200; app.snd.ui('back'); wait = 40; after = () => again(); return; }
    // hai người trôi xa nhau mà không ai làm gì thì đưa về chỗ cũ
    const [a, b] = S.p, yen = !I.x && !I.y && !I.hit && !I.s && b.b.stun <= 0 && b.b.gr > 0 && !S.o.length; idle = yen && Math.abs(Math.abs(a.b.p[0].x - b.b.p[0].x) - L.at) > 260 ? idle + 1 : 0; if (idle > 80) again();
  }
  // xong bài thì hỏi, không tự sang bài khác. Đang đập nút mà bảng hiện ra thì nửa giây đầu không nhận bấm
  function hoi() {
    const N = LS[i + 1], t0 = performance.now(), ok = (f) => () => { if (performance.now() - t0 > 500) f(); }; m.pause(1); m.pads(0); app.snd.ui('page'); let A; const di = (f) => ok(() => { A.go = 1; A.close(); f(); });
    A = app.modal(h('div.paper.ask.lhoi', { style: vars(G(c)) }, h('button.mx', { type: 'button', 'aria-label': 'Về danh sách bài', 'data-snd': 'back', on: { click: di(() => qhome(app, c)) } }, '×'), h('h3', null, N ? 'Xong bài! Qua bài tiếp theo không?' : `Đã học hết bài của ${name(c)}!`), h('p', null, N ? ['Bài tiếp theo: ', h('b', null, N.combo ? 'Combo ' + N.t : N.t), '. Chưa chắc tay thì cứ ở lại tập thêm.'] : 'Đánh thử một hiệp với máy mức dễ nhé.'), h('div.row', null, btn('Tập tiếp bài này', ok(() => A.close()), 'def', { 'data-snd': 'tick' }), btn(N ? 'Qua bài tiếp theo ›' : 'Đấu thử ›', di(() => { if (N) { m.pause(0); bai(i + 1); } else dauThu(app, c); }), 'main'))), { pause: 1, cls: 'dim', onClose: () => { if (A.go) return; olai = 1; m.pause(0); again(1); m.pads(app.isTouch ? 1 : 0); ve(); } });
  }
  const dung = (mm) => { mm.pause(1); mm.pads(0); app.snd.ui('page'); let P; const cl = (f) => () => { P.go = 1; P.close(); f(); }; P = app.modal(h('div.paper.ask.lpz', null, h('h3', null, 'Tạm dừng'), h('p', null, L.combo ? 'Combo ' + L.t : L.t), h('div.col', null, btn('Tập tiếp', () => P.close(), 'main def'), xem ? null : btn('Xem lại mẫu', cl(() => { mm.pause(0); mau(); })), btn('Danh sách bài', cl(() => qhome(app, c))), btn('Về trang đầu', cl(() => app.leaveMatch()), '', { 'data-snd': 'back' }))), { pause: 1, cls: 'dim', onClose: () => { if (!P.go) { mm.pause(0); mm.pads(app.isTouch && !xem ? 1 : 0); } } }); };
  // khung chạy đầu tiên có thể tới trước khi lật trang xong, nên phải sẵn sàng ngay lúc dựng trận
  T.dung = (mm) => { m = mm; if (!W) dat(1); };
  return mo(app, c, DOI(c), SAN, T, ['Bạn', 'Người tập'], dung).then((x) => { if (!x) return x; pha(app, x, root); mau(); x.room = { get L() { return L; }, get W() { return W; }, get xem() { return xem; }, tap, mau, bai, get i() { return i; } }; return x; });
}

// ---------- tập tự do ----------
const AI = [['yen', 'Đứng yên'], [0, 'Máy dễ'], [1, 'Máy vừa'], [2, 'Máy khó']];
const nho = { d: 'yen', nl: 1, chieu: 1, mau: 1, map: SAN, foe: -1 };
export function tuDo(app, c) {
  const root = h('div.trn'), nums = h('div.trs'), bar = h('div.trb'), pan = h('div.trp'); root.append(nums, bar, pan); let m, F, H = new Hoi(nho), cu = 0, n = 0, d = 0, top = 0, last = null, t0 = 0; const foe = nho.foe >= 0 && daMo(nho.foe) ? nho.foe : DOI(c);
  const chon = (v) => { nho.d = v; if (F && F.stop) F.stop(); F = typeof v === 'number' ? new May(1, v, 7 + (cu += 13)) : new Ban(v); ban.put(v); };
  const o = (s, v, k) => h('span', { cls: k || '' }, h('small', null, s), h('b', null, v)), so = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  const ve = () => nums.replaceChildren(last === null ? h('span', null, h('small', null, 'Đánh trúng để xem sát thương')) : o('Đòn vừa trúng', so(last)), o('Combo', `${n} đòn, ${so(d)}`), o('Cao nhất', so(top)));
  const T = { at: () => 420, thoi: () => { if (F && F.stop) F.stop(); F = null; }, dung: (mm) => { m = mm; if (!F) chon(nho.d); }, bam: (S, doc) => [doc(), F.input ? { ...F.input(S) } : F.bam(S)], sau: (S) => { H.sau(S); let v = 0; if (S.p[1].comboT === 0 && n && t0 === 0) { n = d = 0; v = 1; } for (const e of S.ev) if (e.k === 'hit' && e.i === 1) { last = e.c; n++; d += e.c; t0 = 1; top = Math.max(top, d); v = 1; } if (S.p[1].comboT === 0) t0 = 0; if (v) ve(); } };
  const tb = (s, fn) => h('button.tb2', { type: 'button', 'data-snd': 'tick', tabindex: '-1', on: { click: (e) => { e.currentTarget.blur(); fn(); } } }, s), moB = (v) => { pan.classList.toggle('on', v); nut.classList.toggle('on', v); }, roi = (f) => () => { moB(false); f(); }, ban = seg(AI, nho.d, chon), nut = tb('☰ Bảng tập', () => moB(!pan.classList.contains('on')));
  const bang = (el, big) => { m.pause(1); m.pads(0); return app.modal(el, { dismiss: 1, cls: big ? 'big' : '', onClose: () => { if (app.match === m) { m.pause(0); m.pads(app.isTouch ? 1 : 0); } } }); };
  function chonThem() {
    const mo1 = CHARS.map((_, i) => i).filter((i) => daMo(i)); const M0 = bang(h('div.paper.sheet', null, h('h3', null, 'Tùy chọn khi tập'), h('div.lab.col', null, h('span', null, 'Người tập cùng'), seg([...AI, ['do', 'Luôn đỡ'], ['nhay', 'Nhảy liên tục'], ['tra', 'Đánh trả'], ['danh', 'Đánh đều đều']], nho.d, chon, 'wrap')), h('div.lab.col', null, h('span', null, 'Đối thủ'), seg(mo1.map((i) => [i, name(i)]), m.o.ch[1], (v) => { nho.foe = v; m.o.ch[1] = v; m.doi({}); }, 'wrap')), h('div.lab.col', null, h('span', null, 'Sàn'), seg(MAPS.map((x, i) => [i, x.name]), nho.map, (v) => { nho.map = v; m.doi({ map: v }); }, 'wrap')),
      toggle('Năng lượng vô hạn', nho.nl, (v) => { H.nl = nho.nl = v; }), toggle('Chiêu hồi ngay', nho.chieu, (v) => { H.chieu = nho.chieu = v; }), toggle('Tự hồi máu', nho.mau, (v) => { H.mau = nho.mau = v; }), h('div.row', null, btn('Xong', () => M0.close(), 'main def'))));
  }
  pan.append(h('small', null, 'Tập với'), ban, h('div.tpg', null, tb('Đặt lại', roi(() => m.datLai())), tb('Bảng chiêu', roi(() => bang(h('div.paper.sheet', null, h('div.mvs', null, h('h3', null, name(c) + ': bảng chiêu'), h('div.grid', null, cards(app, c)))), 1))), tb('Tùy chọn', roi(chonThem)), tb('Danh sách bài', roi(() => qhome(app, c))))); bar.append(nut);
  const ngoai = (e) => { if (pan.classList.contains('on') && !pan.contains(e.target) && !bar.contains(e.target)) moB(false); }; addEventListener('pointerdown', ngoai, true); T.thoi = () => removeEventListener('pointerdown', ngoai, true); ve();
  const dung = (mm) => { mm.pause(1); mm.pads(0); app.snd.ui('page'); let P; const cl = (f) => () => { P.go = 1; P.close(); f(); }; P = app.modal(h('div.paper.ask.lpz', null, h('h3', null, 'Tạm dừng'), h('div.col', null, btn('Tập tiếp', () => P.close(), 'main def'), btn('Tùy chọn', cl(chonThem)), btn('Danh sách bài', cl(() => qhome(app, c))), btn('Về trang đầu', cl(() => app.leaveMatch()), '', { 'data-snd': 'back' }))), { pause: 1, cls: 'dim', onClose: () => { if (!P.go) { mm.pause(0); mm.pads(app.isTouch ? 1 : 0); } } }); };
  return mo(app, c, foe, nho.map, T, ['Bạn', 'Người tập'], dung).then((x) => { if (!x) { T.thoi(); return x; } pha(app, x, root, 'training'); const s = x.stop; x.stop = () => { T.thoi(); s(); }; return x; });
}

// ---------- đấu thử một hiệp với máy mức dễ ----------
export function dauThu(app, c) {
  return startQT(app, { ch: [c, DOI(c)], map: SAN, need: 1, wr: 20, lv: 0, you: 0, names: ['Bạn', `Máy (${LV[0].toLowerCase()})`], onPause: (m) => qpause(app, m, () => qhome(app, c)), onEnd: (m) => {
    const win = m.S.w[0] > m.S.w[1]; let M; const cl = (f) => () => { M.close(); f(); }; M = app.modal(h('div.paper.ask.lfin', { style: vars(G(c)) }, face(G(c), 88, win ? 3 : 0), h('h3', null, win ? 'Bạn thắng!' : 'Thua hiệp này, không sao'), h('p', null, win ? 'Vững rồi đấy. Vào Quỹ Tích đấu thật với máy mức Vừa thử xem.' : 'Xem lại vài chiêu rồi thử lần nữa.'), h('div.row', null, btn('Đấu lại', cl(() => m.again())), btn('Danh sách bài', cl(() => qhome(app, c)), 'main def'))), { cls: 'dim' });
  } });
}
void san; void vao;
