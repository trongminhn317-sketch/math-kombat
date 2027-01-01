// So luật trong game với công thức viết tay: số đúng được tính lại ở đây từ bảng số, không gọi vào luật đấu.
import { match, run, B, S, M, K, EV, CELL, N } from './lib.mjs';
import { CH, NCH, UNI, EUREKA, MINES, SCALE, SV, FOUR } from '../js/core/data.js';
import { hitFighter, step, polyAt, demHinh, oHinh, thuocSan } from '../js/core/sim.js';
let ok = 0, bad = 0;
const eq = (name, got, want) => { if (got === want) { ok++; } else { bad++; console.log(`SAI  ${name}: ra ${got}, đúng phải là ${want}`); } };
const yes = (name, c, extra = '') => { if (c) ok++; else { bad++; console.log(`SAI  ${name} ${extra}`); } };

// Người chơi theo danh sách lệnh: mỗi lệnh bấm ngay khi rảnh tay hoặc khi đòn trước vừa chạm
function driver(list) {
  let i = 0, wait = 0, busy = null;
  return (g) => {
    const p = g.p[0];
    // chờ lệnh vừa bấm được thực hiện rồi mới bấm lệnh sau
    if (busy) { if (p.aid !== busy.aid || (p.st !== busy.st && (p.st === S.DASH || p.st === S.BDASH)) || ++busy.n > 12) busy = null; else return 0; }
    if (wait > 0) { wait--; return 0; }
    if (i >= list.length) return 0;
    const it = list[i], free = p.st === S.IDLE || p.st === S.WALK, can = free || (p.st === S.ATK && (p.hit === 1 || p.hit === 2) && p.mv <= M.D) || (it.any);
    if (typeof it === 'number') { if (can) { i++; busy = { aid: p.aid, st: p.st, n: 0 }; return it; } return 0; }
    if (it.wait) { wait = it.wait; i++; return 0; }
    if (it.when ? it.when(g) : can) { i++; busy = { aid: p.aid, st: p.st, n: 0 }; return typeof it.b === 'function' ? it.b(g) : it.b; }
    return it.hold ? it.hold(g) : 0;
  };
}
function combo(c0, c1, list, o = {}) {
  const g = match(c0, c1, { x0: 8, x1: 10.5, ...o }); const hits = []; let best = 0;
  if (o.pre) o.pre(g);
  const d = driver(list);
  run(g, o.n || 260, d, o.foe || (() => 0), (e) => { if (e.t === EV.HIT && e.p === 1) hits.push(e.c); });
  return { g, hits, tot: CH[c1].hp - g.p[1].hp, best: g.p[0].best };
}
const { W, E, S1W, S1E, S2W, S2E, S3W, S3E, ULT, DASH } = B;
// Đòn thứ n của combo: (sát thương gốc × hệ số + thưởng) × phần trăm còn lại, làm tròn xuống. Chiêu cuối không giảm quá một nửa.
const fl = Math.floor, hit = (n, raw, bon = 0, k = 1, ult = 0) => fl((fl(raw * k + 1e-9) + bon) * Math.max(ult ? 50 : 0, SCALE[n]) / 100), [Py, Eu, Ga, Ca, Di] = CH, odd = (n) => (n * n + 1) / 2;

// ---- Pythagoras ----
let r = combo(0, 2, [W, W, E, S1E]);
eq('Pythagoras W W E Chiêu 1 bản E', r.best, hit(1, Py.W.d) + hit(2, Py.W.d) + hit(3, Py.E.d, odd(3)) + hit(4, Py.s1.dE));
r = combo(0, 2, [W, W, E, ULT], { en: 100 });
eq('Pythagoras W W E chiêu cuối', r.best, hit(1, Py.W.d) + hit(2, Py.W.d) + hit(3, Py.E.d, odd(3)) + hit(4, 25 * Py.u.per, 0, 1, 1));
r = combo(0, 2, [S2W, { b: S2E, when: (g) => g.p[0].mf > 14 }, DASH, { b: S1E, when: (g) => g.p[0].st === S.DASH && g.p[0].sf >= 7 }], { x0: 8, x1: 13.2 });
eq('Pythagoras hai nốt nhạc rồi Chiêu 1', r.best, hit(1, Py.s2.d) + hit(2, Py.s2.d) + hit(3, Py.s1.dE, odd(3), 2));
r = combo(0, 3, [S2W, { b: S2E, when: (g) => g.p[0].mf > 14 }, DASH, { b: S1E, when: (g) => g.p[0].st === S.DASH && g.p[0].sf >= 7 }], { x0: 8, x1: 13.2 });
{ const a = hit(1, Py.s2.d), b = Math.min(hit(2, Py.s2.d), a + Ca.eps), c = Math.min(hit(3, Py.s1.dE, odd(3), 2), b + fl(Ca.eps / 2)); eq('...đánh vào Cauchy thì đòn cuối bị ε cắt', r.best, a + b + c); }
// đường gấp khúc 7 ô mất 21 khung, cạnh huyền 5 ô mất 15 khung
for (const [bt, T, dx, dy] of [[S1W, 21, 3, 4], [S1E, 15, 3, 4]]) {
  const g = match(0, 1, { x0: 4, x1: 20 }); const x0 = g.p[0].x; let k = 0;
  run(g, 1, () => bt); for (k = 1; k < 80 && !(g.p[0].mv === M.S1 && g.p[0].mph === 1); k++) run(g, 1, () => 0);
  eq('Chiêu 1 tới đỉnh sau số khung', k - CH[0].s1.s, T); eq('Chiêu 1 ngang', (g.p[0].x - x0) / CELL, dx); eq('Chiêu 1 cao', g.p[0].y / CELL, dy);
}
// thưởng số lẻ đúng bằng cạnh huyền
for (const m of [3, 5, 7]) eq('cạnh huyền ' + m, (m * m + 1) >> 1, { 3: 5, 5: 13, 7: 25 }[m]);
// căn hai: đỡ rồi phản
r = null; {
  const g = match(0, 1, { x0: 8, x1: 10.5 }); let hp = g.p[0].hp;
  run(g, 60, (g2, k) => (k === 0 ? S3W : 0), (g2, k) => (k === 4 ? E : 0));
  eq('√2 không mất máu', g.p[0].hp, hp); eq('√2 đánh trả', CH[1].hp - g.p[1].hp, Py.s3.d); yes('√2 ra sau lưng', g.p[0].x > g.p[1].x); yes('√2 còn bùa sát thương gốc', g.p[0].nomul > 0);
}
// Chiêu cuối: tổng luôn là 25 phần
{
  const full = combo(0, 2, [ULT], { en: 100, x1: 14 }); eq('Chiêu cuối trúng cả', full.tot, 25 * Py.u.per);
  const g = match(0, 2, { en: 100, x0: 8, x1: 14 }); const back = B.R;
  run(g, 300, (q, k) => (k === 0 ? ULT : 0), (q) => (q.o.some((o) => o.k === K.SQ && o.v === 3) ? back : 0));
  eq('chặn khối 3 rồi trúng khối 4: khối 5 mang trả 9 phần, tổng vẫn 25 phần', CH[2].hp - g.p[1].hp, 25 * Py.u.per);
}
// ---- Euler ----
{
  // đặt đường thẳng, hất lên bằng Chiêu 1 bản W, H nổ, vào đánh E
  const seq = (last, dash) => [S2W, { b: S1W, when: (g) => g.p[0].mv === M.S2 && g.p[0].mf > 11 }, ...(dash ? [{ b: DASH, when: (g) => g.p[0].st === S.IDLE }] : []), last];
  let best = 0, bu = 0;
  for (let x1 = 13; x1 <= 20; x1 += 0.25) for (let w = 0; w < 4; w++) {
    r = combo(1, 2, seq({ b: E, when: (g) => g.p[0].st === S.DASH && g.p[0].sf >= 11 + w }, 1), { x0: 8, x1 }); best = Math.max(best, r.best);
    if (w === 0) { r = combo(1, 2, seq({ b: ULT, when: (g) => g.p[0].st === S.IDLE && g.p[1].cbN >= 1 }, 0), { x0: 8, x1, en: 100 }); bu = Math.max(bu, r.best); }
  }
  const pre = hit(1, Eu.s1.d) + hit(2, Eu.s2.dH); eq('Euler tính trước', best, pre + hit(3, Eu.E.d)); eq('Euler tám cây cầu', bu, pre + 8 * fl(hit(3, 8 * Eu.u.d, 0, 1, 1) / 8));
}
{
  const g = match(1, 2, { x0: 8, x1: 14, noCd: 0 }); const digs = [0];
  for (let c = 0; c < 4; c++) { g.p[0].cd1 = c < 3 ? 0 : 0; g.p[0].cd2 = 200; run(g, 130, (q, k) => (k === 0 ? S1E : 0), () => 0, (e) => { if (e.t === EV.DIGIT) digs.push(e.a); }); g.p[1].x = 14 * CELL; g.p[1].st = 0; }
  eq('Euler 1→3→9→7→1', digs.join(), '0,1,2,3,0');
}
{ // khiên tứ diện chịu 3 đòn, lập phương 5 đòn; mỗi đòn còn 40%
  for (const [bt, n, pop] of [[S3W, Eu.s3.nW, Eu.s3.bW], [S3E, Eu.s3.nE, Eu.s3.bE]]) {
    const g = match(1, 2, { x0: 8, x1: 10.5 }); run(g, bt === S3E ? 42 : 20, (q, k) => (k === 0 ? bt : 0));
    let c = 0; const h0 = g.p[1].hp; for (; c < 9 && g.p[0].sh > 0; c++) { const h = mkhit(g, 100); hitFighter(g, 1, 0, h); }
    eq('khiên chịu số đòn', c, n); eq('mỗi đòn vào khiên chỉ còn vài phần trăm', CH[1].hp - g.p[0].hp, Eu.s3.keep * n); eq('nổ', h0 - g.p[1].hp, pop);
  }
}
function mkhit(g, raw) { return { raw, full: 0, aid: ++g.aidSeq, cast: 0, dir: 0, cls: 0, unb: 0, hs: 10, bs: 8, kv: 0, kf: 0, lvy: 0, lvx: 0, kd: 0, stop: 0, astop: 0, x: 0, y: 0, proj: 0, note: 0, hold: 0, src: 'dW', dz: 0, mine: 0, sd: 0, mel: 0, rev: 0, nochip: 0 }; }
// ---- Gauss ----
r = combo(2, 0, [W, W, E]); eq('Gauss W W E', r.best, hit(1, Ga.W.d, Ga.add) + hit(2, Ga.W.d, 2 * Ga.add) + hit(3, Ga.E.d, 3 * Ga.add));
{
  let best = 0; // Chiêu 2 bản E giữ chân, Chiêu 1 bản E canh ô, lướt vào đánh E
  for (let x0 = 5; x0 <= 8; x0 += 0.5) for (let d = 7; d <= 10; d += 0.25) {
    r = combo(2, 0, [S2E, { b: S1E, when: (g) => g.p[0].st === S.IDLE }, { b: DASH, when: (g) => g.p[0].st === S.IDLE && g.p[1].cbN >= 1 }, { b: E, when: (g) => g.p[0].st === S.DASH && g.p[0].sf >= 13 }], { x0, x1: x0 + d, n: 320 }); best = Math.max(best, r.best);
  }
  eq('Gauss giữ rồi nổ', best, hit(1, Ga.s2.nE * Ga.s2.dE, Ga.add) + hit(2, Ga.s1.dE, 2 * Ga.add) + hit(3, Ga.E.d, 3 * Ga.add));
}
for (let s = 0; s <= 10; s++) {
  const t = EUREKA[15 + s], tri = (v) => { const q = Math.floor(Math.sqrt(8 * v + 1)); return q * q === 8 * v + 1; };
  yes('Eureka ' + (15 + s), t.reduce((a, b) => a + b) === 15 + s && t.every(tri));
}
{ const g = match(2, 0, { x0: 2.5, x1: 7 }); let mask = 0; run(g, 30, (q, k) => (k === 0 ? S1W : 0), () => 0, (e) => { if (e.t === EV.SPAWN && e.a === K.COL) mask = e.c; }); const c = []; for (let k = 0; k < 24; k++) if (mask >> k & 1) c.push(k + 1); eq('Gauss đứng ô 3, mod 4', c.join(), '7,11,15'); }
// ---- Cauchy ----
r = combo(3, 2, [W, W, E, S1W, { b: W, when: (g) => g.p[0].mv === M.S1 && g.p[0].mph === 1 }, { b: W, when: (g) => g.p[0].mv === M.S1 && g.p[0].mph === 2 }]);
const cwwe = hit(1, Ca.W.d) + hit(2, Ca.W.d) + hit(3, Ca.E.d) + hit(4, 14 * Ca.s1.d); eq('Cauchy W W E + 14 cú đấm', r.best, cwwe);
r = combo(3, 2, [S3W, W, W, E, S1W, { b: W, when: (g) => g.p[0].mv === M.S1 && g.p[0].mph === 1 }, { b: W, when: (g) => g.p[0].mv === M.S1 && g.p[0].mph === 2 }], { n: 400, x1: 10.5 });
eq('...gộp trong quả cầu vẫn đúng tổng', r.tot, cwwe);
{ const g = match(3, 0, { x0: 8, x1: 10.2, en: 100 }); g.p[0].hp = 400; g.p[1].hp = 600; run(g, 160, (q, k) => (k === 0 ? ULT | B.L : 0)); eq('san máu 400/600', g.p[0].hp + '/' + g.p[1].hp, '500/500'); }
{ const g = match(3, 0, { x0: 8, x1: 10.2, en: 100 }); g.p[0].hp = 200; g.p[1].hp = 800; run(g, 160, (q, k) => (k === 0 ? ULT | B.L : 0)); eq('san máu 200/800', g.p[0].hp + '/' + g.p[1].hp, '320/680'); }
{ const g = match(3, 0, { x0: 8, x1: 10.2, en: 100 }); g.p[0].hp = 800; g.p[1].hp = 300; run(g, 160, (q, k) => (k === 0 ? ULT | B.R : 0)); eq('bản E 800/300: 100 + (550 - 489)', 300 - g.p[1].hp, 161); }
for (const [dirKeys, want, mine] of [[0, Eu.E.d, 0], [B.U | B.L, fl(Eu.E.d * 0.7071), fl(Eu.E.d * (1 - 0.7071))], [B.U, 0, Eu.E.d]]) {
  const g = match(3, 1, { x0: 8, x1: 10.5 }); run(g, 50, (q, k) => (k === 0 ? S2W | dirKeys : k < 28 ? dirKeys : 0), (q, k) => (k === 3 ? E : 0));
  eq('phản theo góc, trả lại', CH[1].hp - g.p[1].hp, want); eq('phản theo góc, phải nhận', CH[3].hp - g.p[0].hp, mine);
}
// ---- Dirichlet ----
{ // Chiêu 1 trúng chuồng 2 con, đánh E đẩy lùi vào mìn ô 13
  let best = 0, all = new Set(); const want = [hit(1, 2 * Di.s1.d), hit(2, Di.E.d), hit(3, Di.s3.dW)];
  for (let seed = 1; seed < 40; seed++) for (let x1 = 11; x1 <= 12.6; x1 += 0.2) {
    const g = match(4, 2, { x0: x1 - 3, x1, seed }); let st = 0, hits = [];
    run(g, 200, (q, k) => {
      const p = q.p[0], v = q.p[1];
      if (k === 0) return S3W; if (k === 28) return S1W;
      if (st === 0 && v.st === S.HSTUN && v.sp === 1 && v.stop === 0 && p.st === S.IDLE) { st = 1; return E; }
      return 0;
    }, () => 0, (e) => { if (e.t === EV.HIT && e.p === 1) hits.push(e.c); });
    all.add(hits.join('+')); best = Math.max(best, hits.join('+') === want.join('+') ? g.p[0].best : 0);
  }
  eq('Dirichlet choáng rồi bồi vào mìn', best, want.reduce((a, b) => a + b));
}
eq('mìn 4n+1', MINES[0].filter((q) => q % 4 === 1).join(), '5,13,17'); eq('mìn 4n+3', MINES[1].filter((q) => q % 4 === 3).join(), '3,7,11,19,23');
{ // ba đòn bị chặn thì đòn thứ tư xuyên
  const g = match(4, 2, { x0: 8, x1: 10.2 }); const got = [];
  for (let k = 0; k < 200; k++) { g.p[1].x = Math.round(10.2 * CELL); g.p[0].x = 8 * CELL; run(g, 1, () => (k % 45 === 0 ? W : 0), () => B.R, (e) => { if (e.t === EV.BLOCK) got.push('c'); if (e.t === EV.HIT) got.push('t' + e.c); }); }
  eq('xấp xỉ Dirichlet', got.join(), `c,c,c,t${Di.W.d},c`);
}
{ // chuông: đứng yên thì nhịp 2 nổ 250
  const g = match(4, 2, { x0: 8, x1: 14, en: 100 }); run(g, 260, (q, k) => (k === 0 ? ULT : 0)); eq('đứng yên trong chuông', CH[2].hp - g.p[1].hp, Di.u.dmg[2]);
}
{ // chuông điểm lại đúng một chuồng thì cửa sập: chạy ra không được, chặn thì mất 30%
  const zone = 6 * CELL, need = fl(Di.u.dmg[2] * UNI.chipU / 100), t2 = 40 + Di.u.s + Di.u.first + Di.u.beat;
  const g = match(4, 2, { x0: 4, x1: 16, en: 100 }); let out = 0, shut = 0; run(g, 260, (q, k) => (k === 0 ? ULT : 0), (q, k) => (k > t2 ? B.R : 0), (e, q) => { if (e.t === EV.BEAT && e.c) shut = 1; if (e.t === EV.BLOCK) out = Math.floor(q.p[1].x / zone); });
  yes('cửa chuồng sập ở nhịp 2', shut === 1); eq('nổ khi còn trong chuồng số', out, 2); eq('chặn vụ nổ chuông', CH[2].hp - g.p[1].hp, need);
  // đánh Dirichlet trước khi cửa sập thì chuông ngừng, sau khi sập thì vẫn nổ
  for (const [late, want] of [[0, 0], [1, 1]]) { const m = match(4, 2, { x0: 15.4, x1: 18, en: 100 }); let boom = 0, sh = 0, hit = 0; m.p[1].x = Math.round(17.9 * CELL); run(m, 230, (q, k) => (k === 0 ? ULT : 0), (q, k) => (hit ? 0 : (late ? sh : k > 60) && !(q.p[1].in & W) ? W : 0), (e) => { if (e.t === EV.BEAT && e.c) sh = 1; if (e.t === EV.HIT && e.p === 0) hit = 1; if (e.t === EV.BOOM && e.a === 12) boom = 1; }); yes('đánh trúng Dirichlet ' + (late ? 'sau' : 'trước') + ' khi cửa sập', hit === 1); eq('chuông có nổ không, đánh ' + (late ? 'sau' : 'trước') + ' khi cửa sập', boom, want); }
}
{ // chiêu cuối của Cauchy: lì đòn khi vung tay, Vật thì phá được, nhảy thì thoát, chỉ dừng hình khi túm được
  const go = (gap, foe) => { const g = match(3, 1, { x0: 8, x1: 10 + gap, en: 100 }); let got = 0, fz = 0; run(g, 120, (q, k) => (k === 0 ? ULT : 0), foe, (e, q, k) => { if (e.t === EV.GRABBED && e.p === 0) got = 1; if (e.t === EV.SUPER && !fz) fz = k; }); return { got, fz, lost: Ca.hp - g.p[0].hp, dealt: CH[1].hp - g.p[1].hp }; };
  let q = go(1, () => 0); yes('Cauchy túm người đứng yên', q.got === 1 && q.fz >= Ca.u.s, JSON.stringify(q)); eq('...bản E khi hơn máu', q.dealt, Ca.u.base + fl((Ca.hp + CH[1].hp) / 2) - fl(Math.sqrt(Ca.hp * CH[1].hp)));
  q = go(0.4, (m, k) => (k === 6 ? W : 0)); yes('...bị đấm W vẫn túm', q.got === 1, JSON.stringify(q)); eq('...chỉ mất phần trăm đã ghi', q.lost, fl(CH[1].W.d * Ca.u.armor / 100));
  q = go(0.2, (m, k) => (k === 2 ? E | B.L : k < 2 ? B.L : 0)); yes('...bị Vật thì hỏng', q.got === 0 && q.lost === CH[1].thr.d, JSON.stringify(q));
  q = go(1, (m, k) => (k === 12 ? B.U : 0)); yes('...nhảy thì thoát', q.got === 0, JSON.stringify(q));
}
// ---- Fermat ----
{
  const Fe = CH[5], ex = (o = {}) => { const g = match(5, 1, { x0: 8, x1: 11, ...o }), L = []; run(g, o.n || 200, o.me, o.foe || (() => 0), (e, q, k) => { if ([EV.HIT, EV.BLOCK, EV.FER].includes(e.t)) L.push({ k, t: e.t === EV.HIT ? 'trúng' : e.t === EV.BLOCK ? 'chặn' : 'F' + e.a, p: e.p, d: e.c, b: e.b }); if (o.see) o.see(e, q, k); }); return { g, L, s: L.filter((x) => x.t[0] !== 'F').map((x) => x.t).join(' '), dmg: L.filter((x) => x.t === 'trúng' && x.p === 1).map((x) => x.d) }; }, one = (b) => (q, k) => (k === 0 ? b : 0);
  // nội tại: giữ ↑ ở đỉnh cú nhảy thì đứng yên, đòn E lúc đó đau hơn
  { let still = 0, y = 0; const g = match(5, 1, { x0: 8, x1: 16 }); run(g, 110, () => B.U, () => 0, () => 0); const g2 = match(5, 1, { x0: 8, x1: 16 }); for (let k = 0; k < 60; k++) { run(g2, 1, () => (k < 50 ? B.U : 0)); if (g2.p[0].st === S.AIR && g2.p[0].y === y) still++; y = g2.p[0].y; } yes('Fermat đứng yên ở đỉnh', still >= Fe.hov.max - 1 && still <= Fe.hov.max + 1, still);
    const f = (hold) => ex({ x1: 9.6, n: 90, me: (q, k) => { const a = q.p[0]; if (k < 2) return B.U; if (a.st === S.AIR && a.vy <= 0 && (hold ? a.hov >= 3 : 1)) return E | (hold ? B.U : 0); return hold && a.st === S.AIR ? B.U : 0; }, foe: () => 0 }).g; const h0 = CH[1].hp - f(0).p[1].hp, h1 = CH[1].hp - f(1).p[1].hp; if (h0 && h1) eq('...E từ đỉnh cộng thêm', h1 - h0, Fe.hov.add); else yes('...E từ đỉnh có trúng', h1 > 0 || h0 >= 0, h0 + ' ' + h1); }
  // bút: lượt đi, lượt về, đón được thì hồi nhanh gấp đôi
  { let cd = [0, 0]; const q = ex({ me: one(S1W), see: (e, g) => { if (e.t === EV.FER && e.a === 2) cd = [g.p[0].cd1, Math.round((Fe.s1.cd - g.f) / 2)]; } }); eq('Bút p = 5 trúng hai lượt', q.dmg.join(), [hit(1, Fe.s1.d), hit(2, Fe.s1.dR)].join()); yes('...đón được bút', q.L.some((x) => x.t === 'F2')); yes('...hồi nhanh gấp đôi', cd[0] > 0 && cd[0] < Fe.s1.cd / 2, cd.join(' ')); }
  eq('...lùi mãi: lượt về đánh từ sau lưng nên trúng', ex({ x1: 10.4, me: one(S1E), foe: () => B.R | B.D }).s.split(' ').slice(0, 2).join(' '), 'chặn trúng');
  { let out = 0; const q = ex({ x1: 10.4, me: one(S1E), foe: () => (out ? B.L : B.R), see: (e) => { if (e.t === EV.FER && e.a === 1) out = 1; } }); eq('...đổi hướng chặn đúng lúc thì đỡ cả hai', q.s, 'chặn chặn'); }
  { const q = ex({ x1: 9.9, me: one(S1E), foe: (g, k) => (k >= 24 && k < 90 && k % 3 === 0 ? W : 0), n: 150 }); yes('...bị đánh thì rơi bút', q.L.some((x) => x.t === 'F9') && !q.L.some((x) => x.t === 'F2'), JSON.stringify(q.L)); }
  // tia thẳng: khóa chỗ trước khi bắn, ra khỏi vòng ngắm là hụt
  eq('Tia thẳng trúng người đứng yên', ex({ x1: 16, me: one(S2W) }).dmg.join(), String(hit(1, Fe.s2.dW)));
  eq('...lướt lùi sau khi khóa thì hụt', ex({ x1: 14, me: one(S2W), foe: (g, k) => (k === Fe.s2.lockW + 1 ? DASH | B.R : 0) }).s, '');
  eq('...đã nhảy từ trước thì tia đi dưới chân', ex({ x1: 14, me: one(S2W), foe: (g, k) => (k === 3 ? B.U : 0) }).s, '');
  // tia gương: góc tới bằng góc phản xạ nên gương nằm đúng giữa
  { let m = null; const q = ex({ x1: 16, me: one(S2E), see: (e, g) => { for (const o of g.o) if (o.k === K.RAY && !m) m = [o.x, o.b, o.a]; } }); eq('Tia gương', q.dmg.join(), String(hit(1, Fe.s2.dE))); yes('...gương ở chính giữa', m && Math.abs(m[0] + m[2] - 2 * m[1]) <= 1, m && m.join(' ')); }
  // lùi vô hạn: ba ô trước mặt, sáu ô thì ra sau lưng
  { const a = ex({ x1: 11.4, me: one(S3W), n: 60 }), b = ex({ x1: 11, me: one(S3E), n: 60 }); eq('Trượt 3 ô', a.dmg.join(), String(hit(1, Fe.s3.dW))); eq('Trượt 6 ô', b.dmg.join(), String(hit(1, Fe.s3.dE))); let past = 0; ex({ x1: 11, me: one(S3E), n: 60, see: (e, g) => { if (e.t === EV.HIT && g.p[0].x > g.p[1].x) past = 1; } }); yes('...đánh từ sau lưng', past); eq('...lùi thẳng không chặn được đòn sau lưng', ex({ x1: 11, me: one(S3E), foe: () => B.R, n: 60 }).s, 'trúng'); }
  // 1637 → 1995: 358 khung sau mới tính, mỗi đòn trúng thêm một trang
  { const fire = (more) => { const pg = [0], q = ex({ x1: 10, en: 100, n: 560, me: (g, k) => (k === 0 ? ULT : more && g.p[0].st === S.IDLE && k > 100 && k % 45 === 0 ? W : 0), see: (e, g) => { if (e.t === EV.FER && e.a === 5) pg[0] = e.b; if (e.t === EV.FER && e.a === 6) pg.push(g.f); if (e.t === EV.FER && e.a === 4) pg.at4 = g.f; } }); return { q, pg }; };
    const a = fire(0), last = a.q.dmg[a.q.dmg.length - 1]; eq('Định lý lớn, không thêm trang', last, Fe.u.base); eq('...đúng 358 năm, tính cả khung đầu', a.pg[1] - a.pg.at4 + 1, 1995 - 1637); const b = fire(1), n = b.pg[0]; yes('...có thêm trang', n >= 2 && n <= Fe.u.max, n); eq('...sát thương theo số trang', b.q.dmg[b.q.dmg.length - 1], Fe.u.base + n * Fe.u.page); }
}
// ---- Lagrange ----
{
  const La = CH[7], sq = (n) => { let m = 9; for (let a = 0; a * a <= n; a++) for (let b = 0; a * a + b * b <= n; b++) for (let c = 0; a * a + b * b + c * c <= n; c++) { const r = n - a * a - b * b - c * c, d = Math.round(Math.sqrt(r)); if (d * d === r) m = Math.min(m, [a, b, c, d].filter((v) => v).length); } return m; };
  for (const n of La.four) { eq(`${n} phải cần đủ bốn bình phương`, sq(n), 4); eq(`...và ${FOUR[n].join('²+')}² đúng bằng ${n}`, FOUR[n].reduce((a, v) => a + v * v, 0), n); }
  const ex = (o) => { const g = match(7, o.c1 ?? 1, { x0: 8, x1: 11, en: o.en, ...o }), H = [], L = [], Z = []; if (o.pre) o.pre(g); run(g, o.n || 170, o.me, o.foe || (() => 0), (e, q, k) => { if (e.t === EV.HIT && e.p === 1) H.push([k, e.c]); if (e.t === EV.LAG) L.push([k, e.a, e.b, e.c, e.d]); if (o.see) o.see(q, k, Z); }); return { g, H, L, Z, d: H.map((x) => x[1]) }; }, one = (b) => (q, k) => (k === 0 ? b : 0);
  // nội tại: đòn thứ tư cộng 15 rồi 23, 28, 31 và giữ ở 31
  for (const [n, want] of [[0, 15], [1, 23], [2, 28], [3, 31], [7, 31]]) { const r = ex({ x1: 9.6, pre: (g) => { g.p[0].four = 3; g.p[0].fourN = n; }, me: one(B.W), n: 40 }); eq(`bốn bình phương, lần thứ ${n + 1}`, r.d[0], La.W.d + want); eq('...đủ bốn thì đếm lại từ đầu', r.g.p[0].four, 0); }
  { const r = ex({ x1: 9.6, me: one(B.W), n: 40 }); eq('đòn lẻ thì chỉ lấp một ô', r.g.p[0].four, 1); eq('...và không cộng gì', r.d[0], La.W.d); }
  { const r = ex({ x1: 9.6, me: one(B.W), foe: () => B.R, n: 40 }); eq('bị chặn thì không lấp ô', r.g.p[0].four, 0); }
  // giá trị trung bình
  { const r = ex({ x1: 11, me: one(B.S1W) }); eq('S1 W trượt trúng rồi chém: hai nhịp', r.d.join(), [La.s1.dc, La.s1.dt].join()); const c = r.L.find((x) => x[1] === 3); eq('...dây cung dài đúng lW', c[4] - c[3], La.s1.lW); }
  { let top = 0; const r = ex({ x1: 20, me: one(B.S1E), see: (q) => { top = Math.max(top, q.p[0].y); } }), c = r.L.find((x) => x[1] === 3), t = r.L.find((x) => x[1] === 4 && x[2] === 1); yes('S1 E lên cao đúng hE', Math.abs(top - La.s1.hE) <= 60, top); yes('...tiếp điểm c nằm giữa a và b, đúng ở đỉnh', Math.abs(t[3] - (c[3] + c[4]) / 2) <= 400 && Math.abs(t[4] - top) <= 60, `${t} ${c}`); }
  // nội suy: đồ thị đi qua mọi nút
  for (const [v, b] of [[0, B.S2W], [1, B.S2E]]) { let o = null; const r = ex({ x1: 14, me: one(b), see: (q) => { const z = q.o.find((w) => w.k === K.PLN); if (z && !o) o = { ...z }; } }); yes(`S2 ${v ? 'E' : 'W'} đi qua nút đầu`, Math.abs(polyAt(o, o.a) - o.b) <= 2, polyAt(o, o.a) + ' ' + o.b); yes('...và qua nút đã khóa', Math.abs(polyAt(o, o.c) - o.d) <= 2, polyAt(o, o.c) + ' ' + o.d); eq('...trúng người đứng yên', r.d.join(), String(v ? La.s2.dE : La.s2.dW)); if (v) { const y = [0, 1, 2, 3].map((i) => polyAt(o, o.a + Math.trunc((o.c - o.a) * i / 3))), d2 = [y[2] - 2 * y[1] + y[0], y[3] - 2 * y[2] + y[1]]; yes('...ba nút cho đúng parabol (sai phân bậc hai không đổi)', Math.abs(d2[0] - d2[1]) <= 12 && d2[0] < 0, d2.join(' ')); } }
  // nhân tử: đứng yên trong vạch W thì không sao, bước ra thì bị kéo về tâm; E thì bước vào bị đẩy ra
  { const r = ex({ x1: 14, me: one(B.S3W) }); eq('S3 W: đứng yên trong vạch thì không mất máu', r.d.length, 0); const q = ex({ x1: 14, me: one(B.S3W), foe: (g, k) => (k === 40 ? B.R | B.DASH : 0), n: 110 }), e = q.L.find((x) => x[1] === 7); eq('...bước ra khỏi vạch thì trúng', q.d[0], La.s3.dW); yes('...và bị kéo về phía tâm', e && e[4] < 0, String(e)); }
  { const q = ex({ x1: 13, me: one(B.S3E), foe: () => B.L, n: 140 }), e = q.L.find((x) => x[1] === 7); eq('S3 E: bước vào vạch thì trúng', q.d[0], La.s3.dE); yes('...và bị đẩy ra xa', e && e[4] > 0, String(e)); }
  // chiêu cuối: ba nhịp rồi sập; tâm khóa nên lướt ra được
  { const r = ex({ x1: 12, en: 100, me: one(B.ULT), n: 260 }); eq('Ba thiên thể: ba nhịp rồi sập', r.d.length, 4); eq('...nhịp đầu', r.d[0], La.u.d); }
}

// ---- Wang Đạt ----
{
  const Z = CH[8]; const ex = (o) => { const g = match(8, o.c1 ?? 3, { x0: 8, x1: 11, en: o.en, ...o }), H = [], V = []; if (o.pre) o.pre(g); run(g, o.n || 170, o.me || (() => 0), o.foe || (() => 0), (e, q, k) => { if (e.t === EV.HIT) H.push([k, e.p, e.c]); if (e.t === EV.WDT) V.push([k, e.p, e.a, e.b, e.c]); if (o.see) o.see(q, k); }); return { g, H, V, d: H.filter((h) => h[1] === 1).map((h) => h[2]), me: H.filter((h) => h[1] === 0), w: (a) => V.filter((v) => v[2] === a) }; };
  const one = (b) => (g, k) => (k < 3 ? b : 0);
  // ez: trúng thì dán lên đối thủ và đòn kế đau hơn, trượt thì dính ngược
  { const r = ex({ x1: 12, me: one(B.S1W), n: 60 }); eq('ez W trúng', r.d.join(), String(Z.s1.d)); eq('...dán lên đối thủ', r.w(1).map((v) => v[1] + '/' + v[3]).join(), '1/0'); yes('...còn hạn', r.g.p[1].ezT > 200, r.g.p[1].ezT); }
  { const r = ex({ x1: 9.6, pre: (g) => { g.p[1].ezT = 100; }, me: one(B.W), n: 40 }); eq('đòn kế sau ez đau thêm', r.d[0], Math.floor(Z.W.d * (100 + Z.s1.up) / 100)); eq('...rồi hết ez', r.g.p[1].ezT, 0); }
  { const r = ex({ x0: 3, x1: 22, me: one(B.S1W), n: 90 }); eq('ez trượt thì dính ngược vào mình', r.w(1).map((v) => v[1] + '/' + v[3]).join(), '0/1'); }
  // đề: dẫm phải thì bị giữ chân
  { const r = ex({ x1: 11, me: one(B.S2W), n: 70 }); eq('dẫm phải đề', r.d.join(), String(Z.s2.d)); eq('...báo đúng người dẫm', r.w(4)[0][1], 1); }
  // đảo nút
  { const r = ex({ x1: 11.5, me: one(B.S3W), n: 40 }); eq('S3 W đảo nút', r.w(5).length, 1); yes('...trong 4 giây', r.g.p[1].swp > 190 && r.g.p[1].swp <= Z.s3.swp, r.g.p[1].swp); }
  { let a, b; const r = ex({ x1: 12, me: one(B.S3E), n: 50, pre: (g) => { a = g.p[0].x; b = g.p[1].x; } }); eq('S3 E đổi chỗ', r.w(5)[0][3], 1); yes('...thầy sang bên kia', r.g.p[0].x > r.g.p[1].x, r.g.p[0].x + ' ' + r.g.p[1].x + ' ' + a + ' ' + b); }
  // cứ ba chiêu thì một chiêu sai đề
  { const r = ex({ x1: 22, pre: (g) => { g.p[0].de = Z.wrong - 1; }, me: one(B.S1W), n: 20 }); eq('chiêu thứ ba sai đề', r.w(11).length, 1); eq('...rồi đếm lại từ đầu', r.g.p[0].de, 0); }
  // sợ hình: mỗi chiêu đếm riêng, gặp đúng chiêu đó đủ số lần thì thuộc chiêu đó
  { const q = (so, k = B.S1E) => ex({ c1: 0, x1: 10.5, pre: (g) => { g.p[0].so = so; }, foe: one(k), n: 40 }), n = Z.fear.max - 1; eq('trúng chiêu Hình thì sợ', q(0).w(6).length, 1); const r = q(n); eq('gặp một chiêu đủ số lần thì thuộc', r.w(7).length, 1); eq('...đúng chiêu đó', oHinh(r.g.p[0], 0) + '/' + r.g.p[0].hm, '1/2'); const t = q(n, B.S3W); eq('gặp chiêu hình khác thì không cộng chung', t.w(7).length + '/' + t.g.p[0].hm, '0/0'); eq('...chiêu kia đếm từ một', demHinh(t.g.p[0].so, 2), 1); eq('...thuộc chiêu thứ hai thì giữ cả chiêu đầu', ex({ c1: 0, x1: 10.5, pre: (g) => { thuocSan(g.p[0], 2); g.p[0].so = n << 3; }, foe: one(B.S3W), n: 40 }).g.p[0].hm, 6); }
  { const T = (q, x1, n, hv = 0, foe, more = {}) => ex({ x1, pre: (g) => { const p = g.p[0]; thuocSan(p, 1 << q); p.hv = hv << q; p.de = 1; }, me: one(B.S4 << [0, 0, 1, 2, 0, 1, 0][q]), n, foe, ...more }), P0 = CH[0], dau = (c, k, x1, n) => ex({ c0: c, x1, me: one(k), n }).d[0], nh = (v) => Math.floor(v * Z.chep.pc / 100);
    const r = T(1, 10.5, 90); eq('chiêu 4 ra lại hình', r.w(12).length, 1); eq('...không tính vào lượt sai đề', r.g.p[0].de, 1); yes('...có hồi chiêu', r.g.p[0].cd4 > 0);
    yes('...tam giác: cả người lao tới như Pythagoras', r.g.p[0].x > 9 * CELL, r.g.p[0].x); eq('...nhẹ hơn chiêu gốc', r.d[0], nh(P0.s1.dW)); eq('...thấy bản E thì chép bản E', T(1, 10.5, 90, 1).d[0], nh(P0.s1.dE));
    eq('đường thẳng Euler nhẹ hơn gốc', T(4, 15, 90).d[0], nh(CH[1].s2.dH)); yes('đa giác nhẹ hơn gốc', T(6, 14, 120).g.p[1].hp > ex({ c0: 2, x1: 14, me: one(B.S2W), n: 120 }).g.p[1].hp, ''); yes('ba hình vuông bay ra, nhẹ hơn gốc', T(3, 14, 200).d[0] > 0 && T(3, 14, 200).d[0] < 260, T(3, 14, 200).d[0]);
    yes('khiên đa diện dựng lên', T(5, 20, 30).g.p[0].sh > 0); const k = T(2, 10.3, 60, 0, one(B.E)); yes('đường chéo: đỡ đòn rồi vòng ra sau lưng đánh', k.d[0] === nh(P0.s3.d) && k.g.p[0].x > k.g.p[1].x, k.d.join() + ' ' + k.g.p[0].x + ' ' + k.g.p[1].x); }
  { const r = ex({ x1: 10.5, n: 260, pre: (g) => thuocSan(g.p[0], 14), me: (g, k) => (k < 3 ? B.S4 : k > 90 && k < 94 ? B.S6 : k > 200 && k < 204 ? B.S4 : 0) }), b = r.g.p[0]; eq('ba chiêu ba nút, hồi riêng', r.w(12).length, 2); yes('...ô nào hồi ô nấy', b.cd4 > 0 && b.cd5 === 0 && b.cd6 > 0, [b.cd4, b.cd5, b.cd6].join()); }
  { let n = 0; const N = 800; for (let k = 0; k < N; k++) n += ex({ x1: 20, me: one(B.S2W), n: 6, pre: (g) => { g.rng = Math.imul(k + 1, 2654435761) | 0; } }).w(11).length; yes('đề ai chế sai đề chừng 25%', n > N * 0.2 && n < N * 0.3, n / N); const r = ex({ x1: 20, me: one(B.S2W), n: 20, pre: (g) => { g.p[0].de = Z.wrong - 1; } }); eq('...không tính vào lượt của chiêu khác', r.g.p[0].de, Z.wrong - 1); }
  { const r = ex({ x1: 12, me: one(B.S4), n: 30 }); eq('chưa thuộc thì không có chiêu 4', r.w(12).length, 0); }
  { const q = (hm) => ex({ c1: 0, x1: 10.5, pre: (g) => { g.p[0].hm = hm; }, foe: one(B.S1W), n: 90 }); const a = q(0), b = q(2); yes('chưa thuộc thì trúng hình đau hơn', a.g.p[0].hp < b.g.p[0].hp, a.g.p[0].hp + ' ' + b.g.p[0].hp); eq('...thuộc rồi thì hết sợ chiêu đó', b.w(6).length + b.w(7).length, 0); eq('...nhưng vẫn sợ chiêu khác', q(4).w(6).length, 1); }
  { const q = (x1) => ex({ c1: 2, x1, foe: one(B.S2W), n: 12 }); eq('chiêu hình ra gần thì sợ, chưa cần trúng', q(14).w(6).length, 1); eq('...xa quá thì không', q(20).w(6).length, 0); eq('...mỗi lần ra chiêu chỉ tính một', ex({ c1: 0, x1: 10.5, foe: one(B.S1W), n: 90 }).g.p[0].so, 1); }
  // chiêu cuối: ba câu rồi câu kết
  { const r = ex({ x1: 12, en: 100, me: one(B.ULT), n: 590 }); eq('Ối dồi ôi: ba câu rồi câu kết', r.w(8).length + r.w(10).length, 4); eq('...mỗi câu', r.d[0], Z.u.d); yes('...kết đúng bảng', Z.u.dEnd.includes(r.w(10).length && Z.u.dEnd[r.w(10)[0][3]]), ''); }
}
// ---- Quán net ----
{
  const go = (foe) => { const g = match(3, 1, { stage: 7, x0: 8, x1: 14 }), H = [0, 0]; g.live = 1; g.evK = 1; g.evT = 0; g.evA = 1; g.evB = 0; run(g, SV.laserTel + 110, () => 0, foe, (e) => { if (e.t === EV.HIT) H[e.p]++; }); return H; };
  eq('laser quét mỗi người một lần', go(() => 0).join(), '1,1'); const at = SV.laserTel + Math.round(14 * 1200 / SV.laserV) - 16; eq('nhảy qua thì thoát', go((g, k) => (k >= at && k < at + 4 ? B.U : 0))[1], 0);
}
// ---- Luật chung ----
{ // bảng khung hình: lợi mấy khung khi trúng, hở mấy khung khi bị chặn
  for (let c = 0; c < NCH; c++) for (const [bt, h, b] of [[W, CH[c].W.hit, CH[c].W.blk], [E, CH[c].E.hit, CH[c].E.blk]]) for (const blk of [0, 1]) {
    const g = match(c, 2, { x0: 8, x1: 10.2 }); let t0 = -1, t1 = -1, hit = 0;
    run(g, 90, (q, k) => (k === 0 ? bt : 0), () => (blk ? B.R : 0), (e, q, k) => { if (e.t === EV.HIT || e.t === EV.BLOCK) hit = 1; });
    const g2 = match(c, 2, { x0: 8, x1: 10.2 }); hit = 0;
    for (let k = 0; k < 90; k++) { run(g2, 1, () => (k === 0 ? bt : 0), () => (blk && !hit ? B.R : 0), (e) => { if (e.t === EV.HIT || e.t === EV.BLOCK) hit = 1; }); if (hit) { if (t0 < 0 && g2.p[0].st === S.IDLE) t0 = k; if (t1 < 0 && (g2.p[1].st === S.IDLE || g2.p[1].st === S.WALK)) t1 = k; } }
    eq(`${N[c]} ${bt === W ? 'W' : 'E'} ${blk ? 'bị chặn' : 'trúng'}`, t1 - t0, blk ? b : h);
  }
}
{ // vật: thoát được trong 8 khung
  const g = match(0, 2, { x0: 8, x1: 10.2 }); run(g, 90, (q, k) => (k === 1 ? E | B.R : k < 3 ? B.R : 0)); eq('Vật', CH[2].hp - g.p[1].hp, Py.thr.d);
  const g2 = match(0, 2, { x0: 8, x1: 10.2 }); run(g2, 90, (q, k) => (k === 1 ? E | B.R : 0), (q, k) => (k === 12 ? E : 0)); eq('thoát Vật', CH[2].hp - g2.p[1].hp, 0);
}
{ // bung ra
  const g = match(0, 2, { x0: 8, x1: 10.5 }); g.p[1].en = 1000; const d = driver([W, W, E, S1E]);
  run(g, 60, d, (q) => (q.p[1].cbN >= 2 && !q.p[1].burst ? ULT : 0)); yes('Bung ra', g.p[1].burst === 1 && g.p[1].en < 200, g.p[1].en);
}
{ // Toulouse: ba ngọn đèn. Ô ở giữa phải đúng là ô có tổng khoảng cách nhỏ nhất khi dò cả 24 ô
  let good = 1, near = 0; const mids = new Set(); for (let s = 1; s <= 300; s++) {
    const g = match(5, 0, { seed: s * 7919, stage: 5, live: 1, noTime: 0 }); while (g.evK === 0 && g.f < 2000) step(g, 0, 0);
    const c = [0, 1, 2].map((k) => (g.evA >> (5 * k)) & 31), sum = (x) => c.reduce((q, v) => q + Math.abs(v - x), 0); let best = 0; for (let x = 0; x < 24; x++) if (sum(x) < sum(best)) best = x;
    const r = c.slice().sort((x, y) => x - y); if (best !== g.evB || r[0] < 1 || r[2] > 22 || r[1] - r[0] < 3 || r[2] - r[1] < 3) good = 0; mids.add(g.evB); if (s > 6) continue;
    const far = r[0]; g.p[0].x = g.evB * CELL + CELL / 2; g.p[1].x = far * CELL + CELL / 2; for (const p of g.p) { p.cd1 = p.cd3 = 900; p.cd2 = p.ch === 0 ? 0 : 900; } g.p[1].ch2 = 0; g.p[1].ch2t = 900; const e0 = g.p[0].en, e1 = g.p[1].en; let guard = 0; while (g.evT < SV.lampTel && guard++ < 400) step(g, 0, 0);
    if (g.p[0].cd1 === 0 && g.p[0].cd2 === 0 && g.p[0].cd3 === 0 && g.p[0].en - e0 === SV.lampEn * 20 && g.p[1].cd1 > 0 && g.p[1].ch2 === 0 && g.p[1].en === e1) near++;
  } yes('Ba đèn: ô giữa có tổng khoảng cách nhỏ nhất', good === 1); yes('Ba đèn: ô giữa đổi chỗ', mids.size >= 10, mids.size); eq('Ba đèn: chỉ người đứng giữa được hồi chiêu', near, 6);
}
{ // Torino: sàn võng kéo cả hai người về đáy, tới đáy thì đứng yên, người đang nhảy không bị kéo
  let pull = 1; const spots = new Set(); for (let s = 1; s <= 40; s++) {
    const g = match(7, 0, { seed: s * 7919, stage: 6, live: 1, noTime: 0 }); while (g.evK === 0 && g.f < 2000) step(g, 0, 0); const x0 = g.evA * CELL; spots.add(g.evA); if (s > 8) continue;
    g.p[0].x = 2 * CELL; g.p[1].x = 22 * CELL; const a = Math.abs(g.p[0].x - x0), b = Math.abs(g.p[1].x - x0); while (g.evT < SV.wellTel) step(g, 0, 0); if (g.p[0].x !== 2 * CELL) pull = 0; step(g, 0, 0); if (Math.abs(g.p[0].x - x0) !== a - SV.wellV || Math.abs(g.p[1].x - x0) !== b - SV.wellV) pull = 0;
    g.p[0].x = x0; g.p[1].x = x0 > 12 * CELL ? 2 * CELL : 22 * CELL; for (let i = 0; i < 30; i++) step(g, 0, 0); if (g.p[0].x !== x0) pull = 0;
  } yes('Lòng chảo: kéo về đáy, tới đáy thì đứng yên', pull === 1); eq('Lòng chảo: đáy đổi giữa ba chỗ', spots.size, 3);
}
console.log(`${ok} đúng, ${bad} sai`); process.exit(bad ? 1 : 0);
