// Vòng chơi: 60 bước mỗi giây, vẽ nội suy giữa hai bước nên mượt cả trên màn 60 lẫn 120 Hz.
import { Scene, NAME } from './scene.js';
import { Sim, blank, VH } from './sim.js';
import { Bot } from './bot.js';
import { MAPS } from './maps.js';
import { Touch } from './touch.js';
import { Sound, IOS } from '../audio/sound.js';
import { Figure, C2, PAL } from '../gfx/c2d.js';
import { snd } from './snd.js';
import { load } from '../ui/store.js';
import { keyName } from '../game/input.js';
import { loadFonts } from '../ui/fonts.js';
import { capNhat } from '../capnhat.js';
const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]), $ = (i) => document.getElementById(i), CI = [0, 7], LV = ['Dễ', 'Vừa', 'Khó'], hex = (v) => (typeof v === 'number' ? '#' + v.toString(16).padStart(6, '0') : v);
const MUS = ['stage0', 'stage6', 'stage2', 'stage5', 'stage1', 'stage4'];
const HOW = [
  [['Cần trái', 'giữ lên cho đầy thanh là nhảy, giữ tiếp để lơ lửng, chạm tường thì đạp bật ra, kéo xuống để đỡ'], ['Đánh', 'đánh về phía cần chỉ: chạm là đánh nhanh, giữ rồi thả là đánh văng'], ['Chiêu 1', 'lao theo cạnh huyền'], ['Chiêu 2', 'sóng dây đàn, nảy khi chạm sàn'], ['Chiêu 3', 'biến mất rồi hiện sau lưng'], ['Chiêu cuối', '9 + 16 = 25, ba khối vuông rơi xuống']],
  [['Cần trái', 'giữ lên cho đầy thanh là nhảy, giữ tiếp để lơ lửng, chạm tường thì đạp bật ra, kéo xuống để đỡ'], ['Đánh', 'đánh về phía cần chỉ: chạm là đánh nhanh, giữ rồi thả là đánh văng'], ['Chiêu 1', 'trượt theo cung vòng'], ['Chiêu 2', 'nét cong đi qua hai điểm'], ['Chiêu 3', 'kéo xa: vòng hút vào. Kéo ngắn: đẩy ra'], ['Chiêu cuối', 'ba thiên thể quay quanh đối thủ']]];
let save = {}; try { save = JSON.parse(localStorage.getItem('mk-vl') || '{}'); } catch (e) { /* không nhớ được thì thôi */ } const keep = () => { try { localStorage.setItem('mk-vl', JSON.stringify(save)); } catch (e) { /* như trên */ } };
const st = { ch: save.ch === 1 ? 1 : 0, lv: save.lv ?? 0, mp: save.mp ?? -1, wn: [1, 2, 3, VH].includes(save.wn) ? save.wn : 3, mode: 'menu', mute: 0 };
const canvas = $('c'), root = $('root'), cap = IOS ? 2 : 2; let sc, S, bots, pad, acc = 0, last = 0, rd = 0, slow = 0, dprK = 1, seed = 7, av = 16.7, dr = 0, odd = 0, al = 0;
const set = load(), V0 = { sfx: set.sfx, mus: set.mus }, KM = set.keys.solo, coarse = matchMedia('(pointer: coarse)').matches, sound = new Sound(set, () => null);
const app = { rot: 0, local: (x, y) => (app.rot ? [y, app.W - x] : [x, y]), aim: (a) => { if (sc) sc.aim = a; } };
function size() {
  const W = (app.W = innerWidth), H = (app.H = innerHeight), rot = (app.rot = H > W * 1.05 && navigator.maxTouchPoints > 0 ? 1 : 0), w = rot ? H : W, h = rot ? W : H, cs = getComputedStyle($('probe')), f = (k) => parseFloat(cs['padding' + k]) || 0;
  const s = rot ? { l: f('Top'), r: f('Bottom'), t: f('Right'), b: f('Left') } : { l: f('Left'), r: f('Right'), t: f('Top'), b: f('Bottom') }; s.l = Math.max(s.l, 8); s.r = Math.max(s.r, 8);
  root.style.width = w + 'px'; root.style.height = h + 'px'; root.style.transform = rot ? `translate(${W}px,0) rotate(90deg)` : ''; root.style.setProperty('--u', Math.min(1.7, Math.min(h / 375, w / 680)) + 'px');
  for (const k of ['pz', 'out']) { $(k).style.left = s.l + 8 + 'px'; $(k).style.top = Math.max(8, s.t) + 'px'; } for (const p of document.querySelectorAll('.pg')) p.style.padding = `${s.t}px ${s.r}px ${s.b}px ${s.l}px`;
  sc.safe = { l: s.l * 720 / h, r: s.r * 720 / h, b: s.b * 720 / h, t: s.t * 720 / h }; sc.resize(w, h, Math.min(cap, devicePixelRatio || 1) * dprK); pad.layout(w, h, s);
}
function begin(ch, first, demo, lock = -1) { st.fin = 0;
  S = new Sim(ch, first, lock, demo ? 3 : st.wn); seed = (seed * 31 + 17) % 9973; bots = [demo ? new Bot(0, 1, seed + 3) : null, new Bot(1, demo ? 1 : st.lv, seed)]; sc.me = demo ? -1 : 0; sc.load(ch); newRound(); acc = 0; slow = 0; last = 0;
}
function newRound() { rd = S.round; sc.setMap(S.mi, (rd - 1) % 3); sc.reset(S); if (st.mode === 'play') sound.music(MUS[S.mi]); }
const only = (id) => { for (const k of ['menu', 'pause', 'end']) $(k).classList.toggle('on', k === id); $('pz').classList.toggle('on', st.mode === 'play' && !id); pad.show(st.mode === 'play' && !id); };
function menu() { st.mode = 'menu'; only('menu'); begin([st.ch, 1 - st.ch], (Math.random() * MAPS.length) | 0, 1, st.mp); sound.music('menu'); pick(); }
const full = () => { const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (!coarse || !f || document.fullscreenElement || set.nofull) return; try { const p = f.call(d, { navigationUI: 'hide' }); if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (e) { /* trình duyệt từ chối thì thôi */ } };
function play() { full(); st.paused = 0; st.mode = 'play'; save.ch = st.ch; save.lv = st.lv; save.mp = st.mp; save.wn = st.wn; keep(); pad.setChar(st.ch, CI[st.ch]); pad.used = save.done ? { up: 1, aim: 1 } : {}; begin([st.ch, 1 - st.ch], (Math.random() * MAPS.length) | 0, 0, st.mp); only(null); }
function pause(v) { if (st.mode !== 'play' || $('end').classList.contains('on')) return; st.paused = v; const vh = S.need === VH; $('pst').hidden = $('pp').hidden = !vh; $('pp').textContent = `Điểm: ${NAME[S.ch[0]]} ${S.w[0]} : ${S.w[1]} ${NAME[S.ch[1]]}`; only(v ? 'pause' : null); sound.duck(v ? 0.3 : 1); last = 0; }
function finish() { st.fin = 1; const vh = S.need === VH, win = S.w[0] > S.w[1]; $('go2').hidden = !vh; $('re').classList.toggle('s', vh); $('et').textContent = vh ? (win ? 'Bạn nhiều điểm hơn' : S.w[0] < S.w[1] ? 'Máy nhiều điểm hơn' : 'Bằng điểm!') : win ? 'Bạn thắng!' : 'Máy thắng'; $('ep').textContent = `${NAME[S.ch[0]]} ${S.w[0]} : ${S.w[1]} ${NAME[S.ch[1]]}`; save.done = 1; keep(); only('end'); if (win && sound.s) sound.fx.fanfare(CI[st.ch]); }
function pick() { $('mpn').textContent = st.mp < 0 ? 'Ngẫu nhiên' : MAPS[st.mp].name; document.querySelectorAll('.card').forEach((c, i) => { c.classList.toggle('on', i === st.ch); c.setAttribute('aria-pressed', i === st.ch); }); document.querySelectorAll('#lv button').forEach((c, i) => { c.classList.toggle('on', i === st.lv); c.setAttribute('aria-pressed', i === st.lv); }); document.querySelectorAll('#wn button').forEach((c) => { const on = +c.dataset.n === st.wn; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); const kb = coarse ? [] : [[KM.L, KM.R, KM.U, KM.D], [KM.W], [KM.S1], [KM.S2], [KM.S3], [KM.ULT]]; $('how').innerHTML = HOW[st.ch].map(([a, b], i) => `<div><b>${coarse || i ? a : 'Di chuyển'}</b><span>${coarse || i ? b : b.replace('giữ lên', 'giữ phím nhảy')}${(kb[i] || []).map((k) => `<kbd>${esc(keyName(k))}</kbd>`).join('')}</span></div>`).join(''); }
function half(ci) { const c = document.createElement('canvas'); c.width = 336; c.height = 250; const f = new Figure(ci, 0, 2.4), g = new C2(c.getContext('2d')); f.t = 20; for (let i = 0; i < 40; i++) f.update(1); g.cam(1.9, 160, 480); f.draw(g, 0, 0, 1, 1, { shadow: 0 }); return c; }
function build() {
  CI.forEach((ci, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'card'; b.style.setProperty('--c', hex(PAL[ci].d)); b.append(half(ci), NAME[i]); b.onclick = () => { sound.ui('pick'); if (st.ch !== i) { st.ch = i; begin([st.ch, 1 - st.ch], S.mi, 1, st.mp); } pick(); }; $('cards').append(b); });
  LV.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { st.lv = i; sound.ui('pick'); pick(); }; $('lv').append(b); });
  [1, 2, 3, VH].forEach((n) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.n = n; b.textContent = n === VH ? 'Vô hạn' : n; b.onclick = () => { st.wn = n; sound.ui('pick'); pick(); }; $('wn').append(b); });
  $('pst').onclick = () => { sound.ui('stamp'); finish(); }; $('go2').onclick = () => { st.fin = 0; $('end').classList.remove('on'); sound.ui('ok'); pause(0); };
  const mv = (d) => { const n = MAPS.length + 1; st.mp = (st.mp + 1 + d + n) % n - 1; sound.ui('pick'); begin([st.ch, 1 - st.ch], (Math.random() * MAPS.length) | 0, 1, st.mp); pick(); }; $('mp0').onclick = () => mv(-1); $('mp1').onclick = () => mv(1);
  $('go').onclick = $('re').onclick = () => { sound.ui('stamp'); play(); }; $('again').onclick = () => { st.paused = 0; sound.ui('ok'); play(); }; $('home').onclick = $('hm').onclick = () => { st.paused = 0; sound.ui('back'); menu(); }; $('res').onclick = () => { sound.ui('ok'); pause(0); }; $('pz').onclick = () => { sound.ui('back'); pause(1); };
  $('out').onclick = () => { sound.ui('back'); location.href = './'; };
  $('snd').onclick = () => { st.mute ^= 1; set.sfx = st.mute ? 0 : V0.sfx || 0.9; set.mus = st.mute ? 0 : V0.mus || 0.55; sound.apply(); $('snd').textContent = st.mute ? 'Bật tiếng' : 'Tắt tiếng'; };
  for (const n of ['touchend', 'click', 'keydown']) addEventListener(n, () => sound.unlock(n), { capture: true, passive: true });
  addEventListener('keydown', (e) => { if (e.code === 'Escape' || (e.code === 'KeyP' && !Object.values(KM).includes('KeyP'))) pause(st.paused ? 0 : 1); }); document.addEventListener('visibilitychange', () => { if (document.hidden) pause(1); });
  for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, (e) => e.preventDefault()); document.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  let rs; addEventListener('resize', () => { size(); clearTimeout(rs); rs = setTimeout(size, 260); }); if (window.visualViewport) visualViewport.addEventListener('resize', size);
}
function tick() {
  const demo = st.mode === 'menu'; S.step([demo ? bots[0].input(S) : pad.read(S, 0), bots[1].input(S)]); if (S.round !== rd) newRound(); sc.snap(S); for (const e of S.ev) { sc.event(S, e); if (e.k === 'ko' && !S.over0) slow = 34; if (!demo) snd(sound, sc, S, e); } if (demo && S.over && S.pt > 120) begin([st.ch, 1 - st.ch], (S.mi + 1) % MAPS.length, 1, st.mp); if (!demo && S.over && S.pt >= 125 && !st.fin) finish();
}
const F = { n: 0, t: 0 };
function frame(now) {
  requestAnimationFrame(frame); if (!S || sc.g.lost) return; if (!last) last = now; let d = now - last; last = now; if (st.paused) { sc.draw(S, 1); return; }
  F.n++; F.t += d; if (F.n === 90) { if (F.t / 90 > 21 && dprK > 0.55 && !document.hidden) { dprK *= 0.8; size(); } F.n = F.t = 0; }   // máy yếu thì giảm nét vẽ, không giảm tốc độ
  d = Math.min(d, 60);
  // nhịp màn hình báo về hay lệch một hai phần nghìn giây: lấy nhịp trung bình rồi bù dần phần lệch, nên bước nào cũng đều
  if (Math.abs(d - av) < 4.5) { av += (d - av) * 0.06; dr += d - av; const z = Math.max(-1.2, Math.min(1.2, dr * 0.08)); dr -= z; d = av + z; } else { if (++odd > 6) { av = d; odd = 0; } dr = 0; } d /= 1000 / 60; if (slow > 0) { slow -= d; d *= 0.32; } const fz = S.fz > 0; acc += d; let k = 0; while (acc >= 1 && k++ < 5) { acc -= 1; tick(); } if (acc > 1) acc = 0; al = S.fz > 0 ? Math.min(1, al + d * 0.3) : acc; sc.update(S, d, al, fz); if (st.mode === 'play') pad.paint(S, 0, !save.done && S.round === 1); sc.draw(S, al, 1);
}
async function boot() {
  await loadFonts('fonts/');
  try { sc = new Scene(canvas, { q: 1, shake: set.shake, flash: set.flash }); } catch (e) { $('ld').textContent = 'Máy này chưa mở được hình vẽ của game (WebGL2). Bạn thử cập nhật iOS rồi mở lại.'; throw e; }
  pad = new Touch($('pad'), app, KM); pad.setChar(st.ch, CI[st.ch]); size(); build(); menu(); $('ld').remove(); requestAnimationFrame(frame); capNhat(() => st.mode === 'menu');
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  window.__g = { get S() { return S; }, get sc() { return sc; }, st, pad, F, sound, begin, tick, finish, bot: (i) => new Bot(0, i, 5), set S(v) { S = v; } };
}
boot(); void blank;
