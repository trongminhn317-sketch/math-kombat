// Chế độ Quỹ Tích: máy đấu máy trên cả 6 map. Trận phải kết thúc, không có số hỏng, chạy lại y hệt.
import { Sim, P, blank } from '../js/quytich/sim.js'; import { Bot } from '../js/quytich/bot.js';
const run = (sd, map) => {
  const S = new Sim(sd & 1 ? [1, 0] : [0, 1], sd & 1, map, 3, sd & 2 ? 20 : 0), B = [new Bot(0, 1, sd * 77 + 1), new Bot(1, 1, sd * 991 + 5)]; let n = 0, h = 0;
  while (!S.over && n < 30000) {
    S.step([{ ...B[0].input(S) }, { ...B[1].input(S) }]); n++;
    for (const q of S.p) for (const z of q.b.p) if (!isFinite(z.x + z.y + z.vx + z.vy)) throw new Error(`map ${map}, hạt giống ${sd}: số hỏng ở bước ${n}`);
    if (n % 50 === 0) h = (h * 31 + S.hash()) >>> 0;
  }
  if (!S.over) throw new Error(`map ${map}, hạt giống ${sd}: trận không kết thúc`);
  return n + ':' + S.w + ':' + h;
};
let bad = 0;
for (let m = 0; m < 6; m++) for (let i = 0; i < 4; i++) { try { if (run(i + 3, m) !== run(i + 3, m)) throw new Error(`map ${m}, hạt giống ${i + 3}: hai lần chạy khác nhau`); } catch (e) { bad++; console.log('SAI', e.message); } }
// nhảy: nhảy từ đất, nhảy tiếp trên không cao gần như dưới đất, lần sau thấp hơn lần trước, và bật mãi trên vực thì vẫn rơi
{
  const go = (map, dx) => { const S = new Sim([0, 1], 0, map); while (S.ph !== 1) S.step([{ ...blank() }, { ...blank() }]); for (const z of S.p[0].b.p) z.x += dx; return S; }, st = (S, y) => S.step([{ ...blank(), y }, { ...blank() }]);
  const S = go(3, 0), q = S.p[0], Y = () => -q.b.p[P].y, hop = () => { st(S, 0); let n = 0; const k = q.aj, gd = q.b.gr > 0; while (n++ < 90 && (gd ? q.b.gr > 0 || q.jl <= 0 && q.jc > 0 : q.aj === k)) st(S, -127); const y = Y(); let m = y; for (let i = 0; i < 50; i++) { st(S, 0); m = Math.max(m, Y()); } return m - y; };
  const a = hop(), b = hop(), c = hop(); if (!(a > 300 && b > 300 && c > 60 && c < b)) { bad++; console.log('SAI nhảy:', a | 0, b | 0, c | 0); }
  for (const m of [1, 3, 5]) { const S = go(m, 0); let xa = 1e9; for (let n = 0; n < 240 && S.ph === 1; n++) { S.step([{ ...blank(), x: 127 }, { ...blank(), x: -127 }]); const g = S.p[0].b.p[P], h = S.p[1].b.p[P]; if (h.x < g.x) { xa = Math.abs(h.y - g.y); break; } } if (xa < 110) { bad++; console.log('SAI đi xuyên qua nhau ở map', m); } }
  const T = go(0, -1300), t = T.p[0]; let n = 0; while (!t.ko && n < 1500) { st(T, t.hu ? 0 : -127); n++; } if (n < 120 || n >= 900) { bad++; console.log('SAI lơ lửng trên vực', n, 'bước'); }
}
console.log(bad ? `Quỹ Tích: ${bad} lỗi` : 'Quỹ Tích: 24 trận trên 6 map, đều kết thúc và chạy lại y hệt'); process.exit(bad ? 1 : 0);
