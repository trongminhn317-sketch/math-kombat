// Chế độ Quỹ Tích: máy đấu máy trên cả 6 map. Trận phải kết thúc, không có số hỏng, chạy lại y hệt.
import { Sim, P, blank } from '../js/quytich/sim.js'; import { Bot } from '../js/quytich/bot.js'; import { CHARS } from '../js/quytich/chars.js'; import { MO, daMo, homNay } from '../js/quytich/khoa.js'; import { K } from '../js/quytich/kit.js';
const run = (sd, map, ch) => {
  const S = new Sim(ch, sd & 1, map, 3, sd & 2 ? 20 : 0), B = [new Bot(0, 1, sd * 77 + 1), new Bot(1, 1, sd * 991 + 5)]; let n = 0, h = 0;
  while (!S.over && n < 30000) {
    S.step([{ ...B[0].input(S) }, { ...B[1].input(S) }]); n++;
    for (const q of S.p) for (const z of q.b.p) if (!isFinite(z.x + z.y + z.vx + z.vy)) throw new Error(`map ${map}, hạt giống ${sd}: số hỏng ở bước ${n}`);
    if (n % 50 === 0) h = (h * 31 + S.hash()) >>> 0;
  }
  if (!S.over) throw new Error(`map ${map}, hạt giống ${sd}: trận không kết thúc`);
  return n + ':' + S.w + ':' + h;
};
let bad = 0;
const NC = CHARS.length; let nt = 0; if (K.length !== NC || CHARS.some((c, i) => c.g !== i || c.n.length !== 4 || c.mv.length !== 4)) { bad++; console.log('SAI danh sách nhân vật'); }
for (let a = 0; a < NC; a++) for (let b = a + 1; b < NC; b++) { const m = nt++ % 6, i = nt, ch = i & 1 ? [b, a] : [a, b]; try { if (run(i, m, ch) !== run(i, m, ch)) throw new Error(`map ${m}, ${ch}: hai lần chạy khác nhau`); } catch (e) { bad++; console.log('SAI', e.message); } }
// nhảy: nhảy từ đất, nhảy tiếp trên không cao gần như dưới đất, lần sau thấp hơn lần trước, và bật mãi trên vực thì vẫn rơi
{
  const go = (map, dx) => { const S = new Sim([0, 7], 0, map); while (S.ph !== 1) S.step([{ ...blank() }, { ...blank() }]); for (const z of S.p[0].b.p) z.x += dx; return S; }, st = (S, y) => S.step([{ ...blank(), y }, { ...blank() }]);
  const S = go(3, 0), q = S.p[0], Y = () => -q.b.p[P].y, hop = () => { st(S, 0); let n = 0; const k = q.aj, gd = q.b.gr > 0; while (n++ < 90 && (gd ? q.b.gr > 0 || q.jl <= 0 && q.jc > 0 : q.aj === k)) st(S, -127); const y = Y(); let m = y; for (let i = 0; i < 50; i++) { st(S, 0); m = Math.max(m, Y()); } return m - y; };
  const a = hop(), b = hop(), c = hop(); if (!(a > 300 && b > 300 && c > 60 && c < b)) { bad++; console.log('SAI nhảy:', a | 0, b | 0, c | 0); }
  for (const m of [1, 3, 5]) { const S = go(m, 0); let xa = 1e9; for (let n = 0; n < 240 && S.ph === 1; n++) { S.step([{ ...blank(), x: 127 }, { ...blank(), x: -127 }]); const g = S.p[0].b.p[P], h = S.p[1].b.p[P]; if (h.x < g.x) { xa = Math.abs(h.y - g.y); break; } } if (xa < 110) { bad++; console.log('SAI đi xuyên qua nhau ở map', m); } }
  // từng người ra từng chiêu lúc đứng sát: xong chiêu vẫn không ai đứng lọt vào trong ai, và chỉ chiêu dịch chuyển hay nhảy qua đầu mới sang được bên kia
  for (let c = 0; c < NC; c++) for (let k = 1; k <= 4; k++) {
    const S = new Sim([c, (c + 3) % NC], 0, 3); while (S.ph !== 1) S.step([{ ...blank() }, { ...blank() }]); const g = () => S.p[1].b.p[P].x - S.p[0].b.p[P].x; for (let n = 0; n < 400 && g() > 150; n++) S.step([{ ...blank(), x: 127 }, { ...blank() }]);
    S.p[0].en = 100; let xa = 0, tr = g(); for (let n = 0; n < 200; n++) { S.step([{ ...blank(), x: 127, s: n === 1 ? k : 0 }, { ...blank() }]); const z = g(); if (z < 0 && tr >= 0) xa = Math.abs(S.p[1].b.p[P].y - S.p[0].b.p[P].y); tr = z; } if (Math.abs(g()) < 40 && S.ph === 1 && S.p[1].b.gr > 0 && S.p[0].b.gr > 0) { bad++; console.log('SAI đứng lọt vào nhau: nhân vật', c, 'chiêu', k, g() | 0); } if (g() < 0 && xa < 110 && !(c === 0 && k === 3 || c === 2 && k === 3 || c === 7 && k === 1 || c === 5 && k === 3 || c === 1 && k === 1)) { bad++; console.log('SAI xuyên qua người: nhân vật', c, 'chiêu', k, g() | 0); }
  }
  const T = go(0, -1300), t = T.p[0]; let n = 0; while (!t.ko && n < 1500) { st(T, t.hu ? 0 : -127); n++; } if (n < 120 || n >= 900) { bad++; console.log('SAI lơ lửng trên vực', n, 'bước'); }
}
// ngày mở: truyền ngày vào chứ không chờ tới ngày; tới 6/1 là đủ tám người
{
  const n = (d) => CHARS.filter((_, c) => daMo(c, d)).length, D = [['2026-12-30', 2], ['2026-12-31', 2], ['2027-01-01', 3], ['2027-01-02', 4], ['2027-01-03', 5], ['2027-01-04', 6], ['2027-01-05', 7], ['2027-01-06', 8], ['2027-06-01', 8]];
  for (const [d, k] of D) if (n(d) !== k) { bad++; console.log('SAI ngày mở', d, n(d), 'phải là', k); }
  if (MO.length !== NC || homNay(Date.UTC(2026, 11, 31, 16, 59, 59)) !== '2026-12-31' || homNay(Date.UTC(2026, 11, 31, 17)) !== '2027-01-01') { bad++; console.log('SAI giờ mở: phải đúng 0 giờ Việt Nam'); }
}
console.log(bad ? `Quỹ Tích: ${bad} lỗi` : `Quỹ Tích: ${nt} trận của ${NC} nhân vật trên 6 map, đều kết thúc và chạy lại y hệt`); process.exit(bad ? 1 : 0);
