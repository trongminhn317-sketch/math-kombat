// Phím bấm trên máy tính: đổi phím, chọn cách ra bản E, và bấm thử ngay bên cạnh xem phím có ăn, có thuận tay không.
import { h, btn } from './dom.js';
import { Stand, seg, DUCK, mo } from './parts.js';
import { ACT, DEF_KEYS, GIU, keyName } from '../game/input.js';
import { B } from '../core/const.js';

const NAME = Object.fromEntries(ACT.map(([a, n]) => [a, n]));
const G1 = [['Di chuyển', ['L', 'R', 'U', 'D', 'DASH']], ['Đòn và chiêu', ['W', 'E', 'S1', 'S2', 'S3', 'ULT']]], G2 = ['MOD', 'S1E', 'S2E', 'S3E', 'S4', 'S5', 'S6'];
const JKL = { L: 'KeyA', R: 'KeyD', U: 'KeyW', D: 'KeyS', W: 'KeyJ', E: 'KeyK', S1: 'KeyU', S2: 'KeyI', S3: 'KeyO', S4: 'KeyP', S5: 'Semicolon', S6: 'Quote', MOD: 'ShiftLeft', S1E: '', S2E: '', S3E: '', ULT: 'KeyL', DASH: 'Space' };
// tên nút, bit, động tác chạy thử, ô phím tương ứng
const OUT = [['W', 'Đòn nhẹ W', B.W], ['E', 'Đòn mạnh E', B.E], ['S1W', 'Chiêu 1 bản W', B.S1W], ['S1E', 'Chiêu 1 bản E', B.S1E], ['S2W', 'Chiêu 2 bản W', B.S2W], ['S2E', 'Chiêu 2 bản E', B.S2E], ['S3W', 'Chiêu 3 bản W', B.S3W], ['S3E', 'Chiêu 3 bản E', B.S3E], ['ULT', 'Chiêu cuối', B.ULT], ['DASH', 'Lướt', B.DASH], ['L', 'Sang trái', B.L], ['R', 'Sang phải', B.R], ['U', 'Nhảy', B.U], ['D', 'Phím xuống', B.D]];
const T = Object.fromEntries(OUT.map(([k, n, b]) => [k, { n, b }])), MOVE = B.L | B.R | B.U | B.D;
const xao = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function phim(app) {
  const s = app.set, I = app.input, old = { on: I.on, lay: I.layouts }; let lay = 'solo', pv = 0, acc = 0, test = null, alt = 0, phu = 0; const seen = new Set(), chain = [];
  const c0 = app.match ? app.match.o.c[0] : mo(s.last[0]), ch = c0 >= 0 && c0 !== DUCK ? c0 : 0, st = new Stand(app, { z: 0.92 }); st.set(ch);
  const rows = {}, left = h('div.kleft'), big = h('b.kbig'), sub = h('p.ksub'), tray = h('div.ktray'), act = h('div.row');
  const K = () => s.keys[lay], save = () => { I.clear(); seen.clear(); app.save(); paint(); };
  const peers = () => (lay === 'solo' ? ['solo'] : ['p1', 'p2']);   // hai người chung bàn phím thì không được trùng phím của nhau
  const bind = (a) => {
    stop(); const b = rows[a]; paint(); b.textContent = 'Bấm phím…'; b.classList.add('wait');
    I.listen = (c) => { if (c !== 'Escape' && c !== K()[a]) { const mine = K()[a]; let sw = ''; for (const l of peers()) for (const k in s.keys[l]) if (s.keys[l][k] === c) { s.keys[l][k] = mine; sw = `${NAME[k]}${l === lay ? '' : l === 'p1' ? ' của người 1' : ' của người 2'} ${mine ? 'chuyển sang phím ' + keyName(mine) : 'hiện chưa có phím'}`; } K()[a] = c; if (sw) app.toast(sw); save(); } else paint(); };
  };
  const row = (a) => { const b = rows[a] = h('button.kb', { type: 'button', 'data-snd': 'tick', on: { click: () => bind(a) } }); return h('div.kr', { 'data-a': a }, h('span', null, a === 'MOD' ? 'Giữ kèm phím chiêu' : a === 'ULT' ? 'Chiêu cuối' : a === 'D' ? 'Xuống' : NAME[a]), b); };
  function paint() {
    for (const a in rows) { rows[a].classList.remove('wait'); rows[a].classList.toggle('none', !K()[a] && !G2.includes(a)); rows[a].textContent = K()[a] ? keyName(K()[a]) : G2.includes(a) ? 'Không dùng' : 'Chưa có'; } left.querySelectorAll('.kr').forEach((e) => e.classList.toggle('ok', seen.has(e.dataset.a)));
  }
  const build = () => {
    for (const a in rows) delete rows[a]; I.layouts = [lay]; I.clear(); seen.clear(); const hai = lay !== 'solo', m = JSON.stringify(K()), kieu = m === JSON.stringify(DEF_KEYS[lay]) ? 0 : m === JSON.stringify(JKL) ? 1 : -1;
    const put = (v) => { stop(); s.keys[lay] = { ...(v ? JKL : DEF_KEYS[lay]) }; save(); build(); };
    left.replaceChildren(seg([['solo', 'Một người, online'], ['p1', 'Người 1'], ['p2', 'Người 2']], lay, (v) => { stop(); lay = v; build(); }),
      h('div.lab.col', null, h('span', null, 'Bản E của chiêu'), seg([[GIU[0], 'Giữ nhanh'], [GIU[1], 'Giữ vừa'], [GIU[2], 'Giữ lâu'], [0, 'Không giữ']], s.giu, (v) => { s.giu = v; stop(); save(); hint(); })),
      h('div.kgr', null, G1.map(([t, L]) => h('div.kg', null, h('b', null, t), L.map(row))), phu ? h('div.kg.full', null, h('b', null, 'Bấm là ra bản E ngay, khỏi giữ. Chiêu hình 4, 5, 6 chỉ Wang Đạt có'), h('div.k2', null, G2.map(row))) : null),
      h('div.row', null, hai ? btn('Trả về mặc định', () => put(0), 'small') : [btn('Mũi tên + W E A S D', () => put(0), kieu === 0 ? 'small on' : 'small'), btn('W A S D + U I O J K L', () => put(1), kieu === 1 ? 'small on' : 'small')], btn(phu ? 'Ẩn phím phụ' : 'Phím phụ', () => { stop(); phu = phu ? 0 : 1; build(); }, 'small'))); paint(); hint();
  };
  const cach = (k) => { const m = K(), a = k.slice(0, 2); if (/^S\dE$/.test(k)) return s.giu ? ['giữ ', h('kbd', null, keyName(m[a]))] : m[k] ? [h('kbd', null, keyName(m[k]))] : [h('kbd', null, keyName(m.MOD)), ' + ', h('kbd', null, keyName(m[a]))]; return [h('kbd', null, keyName(m[/^S\dW$/.test(k) ? a : k]))]; };
  const hint = () => { if (test) return; big.textContent = 'Bấm thử đi'; sub.replaceChildren(...(s.giu ? ['Chạm ', h('kbd', null, keyName(K().S1)), ' ra bản W, ', ...cach('S1E'), ' ra bản E. Phím nào ăn thì ô bên trái có dấu ✓.'] : ['Bản W ', ...cach('S1W'), ', bản E ', ...cach('S1E'), '. Phím nào ăn thì ô bên trái có dấu ✓.'])); act.replaceChildren(btn('Thử 12 nút', start, 'main')); };

  // ---------- bài thử: máy gọi tên, mình bấm ----------
  function start() { const d = Math.random() < 0.5 ? 'L' : 'R'; test = { q: xao(['W', 'E', 'S1W', 'S1E', 'S2W', 'S2E', 'S3W', 'S3E', 'ULT', 'DASH', d + '+S' + (1 + Math.floor(Math.random() * 3)) + 'E', (d === 'L' ? 'R' : 'L') + '+E']), i: 0, t: 0, r: [], miss: 0, wait: 40 }; tray.replaceChildren(); act.replaceChildren(btn('Dừng', () => { stop(); hint(); }, 'small')); const a = document.activeElement; a && a.blur && a.blur(); ask(); }
  function stop() { test = null; I.listen = null; }
  function ask() { const k = test.q[test.i].split('+'), n = k.map((x) => T[x].n); big.textContent = n.join(' + '); sub.replaceChildren(`${test.i + 1}/${test.q.length}   `, ...k.flatMap((x, i) => [i ? ' + ' : x.length === 1 && k.length > 1 ? 'giữ ' : '', ...cach(x)])); test.t = 0; test.miss = 0; big.classList.remove('sai'); }
  function judge(on, v) {
    const k = test.q[test.i].split('+'), w = k[k.length - 1]; if (!(on & ~MOVE)) return; const hit = (on & T[w].b) && (k.length < 2 || v & T[k[0]].b);
    if (!hit) { const got = OUT.find((o) => o[2] & on & ~MOVE)[0]; if (!test.miss) test.r.push({ k: w, bad: got, t: 0 }); test.miss = 1; big.classList.remove('sai'); void big.offsetWidth; big.classList.add('sai'); app.snd.ui('back'); return; }
    if (!test.miss) test.r.push({ k: w, t: test.t }); app.snd.ui('tick'); if (++test.i < test.q.length) { ask(); } else done();
  }
  function done() {
    const R = test.r, ok = R.filter((r) => !r.bad), n = test.q.length, tb = ok.reduce((a, r) => a + r.t, 0) / (ok.length || 1), giay = (f) => (f / 60).toFixed(1).replace('.', ','); test = null; big.classList.remove('sai');
    const eW = R.filter((r) => /^S\dE$/.test(r.k) && r.bad === r.k.slice(0, 2) + 'W').length, wE = R.filter((r) => /^S\dW$/.test(r.k) && r.bad === r.k.slice(0, 2) + 'E').length, at = GIU.indexOf(s.giu);
    big.textContent = `Đúng ${ok.length}/${n}`; const L = [`Trung bình ${giay(tb)} giây một nút.`]; let fix = null; const doi = (v, t) => { fix = btn(t, () => { s.giu = v; app.save(); build(); }, 'small'); };
    if (s.giu && eW > wE) { L.push('Bạn hay nhả phím sớm nên ra bản W.'); if (at !== 0) doi(at < 0 ? GIU[0] : GIU[at - 1], 'Cho giữ ngắn hơn'); } else if (s.giu && wE > eW) { L.push('Bạn hay giữ hơi lâu nên bản W thành bản E.'); if (at < 2) doi(at < 0 ? GIU[2] : GIU[at + 1], 'Cho giữ lâu hơn'); }
    else { const c = ok.map((r) => ({ ...r, t: r.t - (s.giu && /^S\dE$/.test(r.k) ? s.giu : 0) })).sort((a, b) => b.t - a.t)[0], bad = R.find((r) => r.bad); if (bad) L.push(`${T[bad.k].n} dễ bấm nhầm sang ${T[bad.bad].n}.`); else if (c && c.t > tb * 1.7) L.push(`${T[c.k].n} chậm nhất, ${giay(c.t)} giây. Thử đổi sang phím gần tay hơn.`); else L.push('Các phím đều tay, cứ thế mà đấu.'); }
    sub.textContent = L.join(' '); act.replaceChildren(btn('Thử lại', start, 'main'), fix || ''); if (ok.length === n) st.set(ch, 0, 'WIN');
  }

  // ---------- đọc phím đúng như trong trận, 60 lần mỗi giây ----------
  function step() {
    const v = I.keys(lay, ch), on = v & ~pv; I.next(); pv = v; const m = K();
    for (const e of left.querySelectorAll('.kr')) { const a = e.dataset.a, dn = I.key(m[a]) || I.held.has(m[a]); if (dn !== e.dn) { e.dn = dn; e.classList.toggle('dn', dn); if (dn) { seen.add(a); e.classList.add('ok'); } } const g = I.muc(lay, a); if (g !== e.g) { e.g = g; e.style.setProperty('--g', g); } }
    if (test) { if (test.wait > 0) test.wait--; else test.t++; } if (!on) return; const hit = OUT.filter((o) => o[2] & on);
    for (const [k, n] of hit) { chain.push(h('kbd', { cls: /E$/.test(k) && k.length > 1 ? 'e' : '' }, /^S/.test(k) ? `Chiêu ${k[1]} ${k[2]}` : k.length === 1 && k !== 'W' && k !== 'E' ? { L: '←', R: '→', U: '↑', D: '↓' }[k] : n)); if (chain.length > 7) chain.shift(); if (!test) { big.textContent = n; } }
    if (!test) tray.replaceChildren(...chain); const a = hit.find((o) => !(o[2] & MOVE)); if (a && a[0] !== 'DASH') { alt = a[0] === 'W' ? alt + 1 : 0; st.set(ch, 0, a[0] === 'W' && alt % 2 === 0 ? 'W2' : a[0] === 'ULT' ? 'U' : a[0] === 'E' && v & B.D ? 'D' : a[0]); } if (test) judge(on, v);
  }
  const body = h('div.kwrap', null, left, h('div.kright', null, h('div.kst', null, st.cv), big, sub, tray, act)); I.on = 1; build();
  return {
    body, tick(dt) { if (document.hidden) return; acc = Math.min(acc + dt * 60, 6); while (acc >= 1) { acc -= 1; step(); } st.tick(dt); },
    // phím đang gán cho trận đấu thì không dùng để di chuyển trong bảng này
    key: (e) => !e.pad && I.used(e.code), leave() { I.listen = null; I.on = old.on; I.layouts = old.lay; I.clear(); },
  };
}
export function keys(app) { const p = phim(app), el = h('section', null, h('header.top', null, btn('‹', () => app.back(), 'round', { 'aria-label': 'Quay lại', 'data-snd': 'back' }), h('h2', null, 'Phím bấm')), p.body); return { el, tick: p.tick, key: p.key, leave: p.leave, a: 0.1 }; }
// mở ngay trong lúc tạm dừng trận
export function phimBang(app) { const p = phim(app); app.modal(h('div.paper.sheet.kbang', null, h('h3', null, 'Phím bấm'), p.body), { dismiss: 1, cls: 'big', key: p.key, tick: p.tick, onClose: () => { p.leave(); if (app.match && app.match.sc) app.match.sc.hud.keys = app.match.labels(); else if (app.match && app.match.size) app.match.labels(); } }); }
