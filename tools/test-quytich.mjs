// Chế độ Quỹ Tích: máy đấu máy trên cả 6 map. Trận phải kết thúc, không có số hỏng, chạy lại y hệt.
import { Sim } from '../js/quytich/sim.js'; import { Bot } from '../js/quytich/bot.js';
const run = (sd, map) => {
  const S = new Sim(sd & 1 ? [1, 0] : [0, 1], sd & 1, map), B = [new Bot(0, 1, sd * 77 + 1), new Bot(1, 1, sd * 991 + 5)]; let n = 0, h = 0;
  while (!S.over && n < 20000) {
    S.step([{ ...B[0].input(S) }, { ...B[1].input(S) }]); n++;
    for (const q of S.p) for (const z of q.b.p) if (!isFinite(z.x + z.y + z.vx + z.vy)) throw new Error(`map ${map}, hạt giống ${sd}: số hỏng ở bước ${n}`);
    if (n % 50 === 0) h = (h * 31 + S.hash()) >>> 0;
  }
  if (!S.over) throw new Error(`map ${map}, hạt giống ${sd}: trận không kết thúc`);
  return n + ':' + S.w + ':' + h;
};
let bad = 0;
for (let m = 0; m < 6; m++) for (let i = 0; i < 4; i++) { try { if (run(i + 3, m) !== run(i + 3, m)) throw new Error(`map ${m}, hạt giống ${i + 3}: hai lần chạy khác nhau`); } catch (e) { bad++; console.log('SAI', e.message); } }
console.log(bad ? `Quỹ Tích: ${bad} lỗi` : 'Quỹ Tích: 24 trận trên 6 map, đều kết thúc và chạy lại y hệt'); process.exit(bad ? 1 : 0);
