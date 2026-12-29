// Máy chơi như người thường: phản xạ chậm, hay quên combo, thỉnh thoảng bấm trượt. Hai bên cùng một kiểu máy, đo tỉ lệ thắng từng cặp.
// Dùng: node tools/human.mjs [số trận mỗi cặp] [chỉ số nhân vật cần đo, bỏ trống là mọi cặp] [hạt giống gốc]
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { cpus } from 'node:os';
import { newMatch, step } from '../js/core/sim.js';
import { PH, S, B, EV } from '../js/core/const.js';
import { Bot } from '../js/ai/bot.js';
import { CH, NCH, NST } from '../js/core/data.js';
// trễ 23 khung (gần 0,4 giây), 35% số lần nhớ ra combo, không học đối thủ, ít gỡ vật
export const HUMAN = { delay: 23, rnd: 0.3, rows: 9, cols: 3, tech: 0.08, burst: 0.15, lazy: 10, combo: 0.35, learn: 0, turn: 0.15 };
export const SLIP = 18, MISS = 30;   // phần trăm bấm trượt: lúc thường, và lúc đang nối combo
const DIR = B.L | B.R | B.U | B.D;
class Hand {
  constructor(i, seed) { this.i = i; this.bot = new Bot(i, 0, seed, HUMAN); this.last = 0; this.lost = 0; this.r = (seed * 7919 + 17) >>> 0; }
  rnd() { this.r = (Math.imul(this.r, 1664525) + 1013904223) >>> 0; return (this.r >>> 8) % 100; }
  input(g) {
    const v = this.bot.input(g), a = v & ~DIR, fresh = a & ~this.last, o = g.p[1 - this.i]; this.last = a; this.lost &= a;   // nút trượt thì mất tới lúc nhả ra
    if (fresh && this.rnd() < (o.st === S.HSTUN ? MISS : SLIP)) this.lost |= fresh;
    return v & ~this.lost;
  }
}
function play(a, b, seed) {
  const g = newMatch({ c0: a, c1: b, stage: seed % NST, live: 0, seed, wins: 2, skipIntro: 1 }), x = new Hand(0, seed * 2 + 1), y = new Hand(1, seed * 2 + 2), w = [0, 0];
  while (g.ph !== PH.MATCH && g.f < 60000) { step(g, x.input(g), y.input(g)); for (const e of g.ev) if (e.t === EV.KO && e.p >= 0) w[e.p]++; }
  return w;
}
if (!isMainThread) { parentPort.on('message', (j) => { if (!j) process.exit(0); parentPort.postMessage([j[0], j[1], ...play(...j)]); }); parentPort.postMessage(null); } else {
  const N = +(process.argv[2] || 40), me = process.argv[3] ? +process.argv[3] : -1, base = +(process.argv[4] || 1000), jobs = [], T = CH.map(() => CH.map(() => [0, 0])); let at = 0, left = 0;
  for (let k = 0; k < N; k++) for (let a = 0; a < NCH; a++) for (let b = a + 1; b < NCH; b++) if (me < 0 || a === me || b === me) jobs.push(k & 1 ? [b, a, base + k * 7 + a * 131 + b * 17] : [a, b, base + k * 7 + a * 131 + b * 17]);
  await new Promise((ok) => { left = cpus().length; for (let i = left; i--;) { const w = new Worker(new URL(import.meta.url)); w.on('message', (r) => { if (r) { T[r[0]][r[1]][0] += r[2]; T[r[0]][r[1]][1] += r[3]; T[r[1]][r[0]][0] += r[3]; T[r[1]][r[0]][1] += r[2]; } w.postMessage(at < jobs.length ? jobs[at++] : null); }); w.on('exit', () => { if (!--left) ok(); }); } });
  for (let a = 0; a < NCH; a++) if (me < 0 || a === me) { const c = T[a].map(([w, l], b) => (w + l && b !== a ? `${CH[b].name.slice(0, 5)} ${(100 * w / (w + l)).toFixed(0)}` : '')).filter(Boolean), s = T[a].reduce((q, [w, l]) => [q[0] + w, q[1] + w + l], [0, 0]); console.log(CH[a].name.padEnd(11), c.join('  '), ` | trung bình ${(100 * s[0] / s[1]).toFixed(1)}% trên ${s[1]} hiệp`); }
}
