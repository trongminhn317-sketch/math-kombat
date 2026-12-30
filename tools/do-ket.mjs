// Đo chỗ kẹt ở Quỹ Tích: tay cần ngẫu nhiên kiểu người bấm, trên cả 6 map. node tools/do-ket.mjs [thư mục js] [số trận mỗi map]
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
const run = async (dir, map, seeds) => {
  const { Sim, P, N, H, blank } = await import(pathToFileURL(resolve(dir, 'quytich/sim.js'))); const { Bot } = await import(pathToFileURL(resolve(dir, 'quytich/bot.js')));
  const R = { f: 0, air: 0, hor: 0, under: 0, wall: 0, pin: 0, in: 0, limp: 0, n: {}, ex: [] };
  for (const sd of seeds) {
    const S = new Sim([(sd + map) % 8, (sd * 3 + map + 1) % 8], 0, map, 99); let s = sd * 7919 + 13; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const bot = sd % 3 === 0 ? new Bot(1, 1, sd) : null, C = [0, 1].map(() => ({ x: 0, y: 0, n: 0, hit: 0, k: 0, h: [], ins: 0, run: 0, up: 0 })), I = [blank(), blank()];
    for (let t = 0; t < 3600; t++) {
      for (let i = 0; i < 2; i++) {
        const c = C[i], q = S.p[i]; if (i && bot) { I[1] = { ...bot.input(S) }; continue; }
        if (--c.n <= 0) { const D = [[127, 0], [-127, 0], [110, -110], [-110, -110], [0, -127], [0, 0], [100, 80], [-100, 80]], z = r(); [c.x, c.y] = z < 0.45 ? [(S.p[1 - i].b.p[P].x > q.b.p[P].x ? 1 : -1) * 115, r() < 0.5 ? -110 : 0] : D[r() * 8 | 0]; c.n = 20 + (r() * 70 | 0); }
        I[i] = { ...blank(), x: c.x, y: c.y }; if (c.y < -60 && q.hu) I[i].y = -40; if (r() < 0.01) c.k = 3 + (r() < 0.3 ? 20 : 0); if (c.k > 0) { c.k--; I[i].hit = 1; } if (r() < 0.002) I[i].s = 1 + (r() * 3 | 0);
      }
      S.step(I); if (S.ph !== 1 || S.fz) continue;
      for (let i = 0; i < 2; i++) {
        const c = C[i], q = S.p[i], b = q.b, o = b.p, p = o[P]; q.hp = 100; R.f++; if (q.ko) continue; if (b.stun > 0 || b.tone < 0.5) { R.limp++; c.h.length = 0; continue; }
        // thân hoặc đầu nằm sâu trong bệ
        let box = null; for (const w of S.W) for (const [A, B] of [[P, N], [N, H]]) for (let u = 0; u <= 1; u += 0.25) { const x = o[A].x + (o[B].x - o[A].x) * u, y = o[A].y + (o[B].y - o[A].y) * u; if (Math.abs(x - w.x) < w.w / 2 - 6 && y > w.y + 6 && y < w.y + w.h - 6) box = w; } if (box) { R.in++; c.ins++; if (c.ins === 10) note('xuyên', box, p); } else c.ins = 0;
        const X = I[i].x, Y = I[i].y, sg = Math.abs(X) > 60 ? Math.sign(X) : 0; if (q.dash || !sg && Y > -60 || c.sg !== sg) { c.h.length = 0; c.sg = sg; c.st = 0; } c.h.push(p.x, p.y); if (c.h.length > 72) c.h.splice(0, 2);
        if (c.h.length < 72 || !sg) { c.st = 0; continue; } const go = (p.x - c.h[0]) * sg, wall = b.edge && p.x * sg > b.edge - 70; if (go > 34 || wall) { c.st = 0; continue; }
        const e = S.p[1 - i].b.p[P], near = Math.abs(e.x - p.x) < 130 && Math.abs(e.y - p.y) < 230 && (e.x - p.x) * sg > 0, gr = b.gr > 0; let k; if (near) k = 'pin'; else { const under = S.W.some((w) => Math.abs(o[H].x - w.x) < w.w / 2 + 34 && o[H].y > w.y + w.h - 10 && o[H].y < w.y + w.h + 70); k = under ? 'under' : gr ? 'hor' : 'air'; } if (gr && !near && !S.W.some((w) => w.h > 100 && Math.abs(p.x + sg * 40 - w.x) < w.w / 2 && p.y > w.y)) { if (q.guard || q.hold) continue; } R[k]++; if (!c.st) { c.st = 1; let B = null, d = 1e9; for (const w of S.W) { const D = Math.abs(Math.max(0, Math.abs(p.x - w.x) - w.w / 2)) + Math.max(0, w.y - p.y, p.y - w.y - w.h); if (D < d && !(gr && w.i === b.on)) { d = D; B = w; } } note(k, B, p); }
      }
    }
  }
  function note(k, w, p) { const n = k + ' ' + (w ? w.k + (k === 'pin' ? '' : ' ' + (p.y < w.y ? 'trên' : p.y > w.y + w.h ? 'dưới' : 'hông')) : '?'); R.n[n] = (R.n[n] || 0) + 1; if (R.ex.length < 400) R.ex.push([n, p.x | 0, p.y | 0]); }
  return R;
};
if (!isMainThread) parentPort.postMessage(await run(...workerData)); else {
  const dir = process.argv[2] || 'js', n = +(process.argv[3] || 12); let T = null; const all = await Promise.all([0, 1, 2, 3, 4, 5].map((m) => new Promise((ok, no) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: [dir, m, Array.from({ length: n }, (_, i) => i + 1)] }); w.on('message', ok); w.on('error', no); })));
  const pc = (v, f) => (v / f * 100).toFixed(2).padStart(6), K = ['air', 'hor', 'under', 'pin', 'in', 'limp']; console.log('map   ' + K.map((k) => k.padStart(6)).join(' ') + '  số lần kẹt/phút'); T = { f: 0 }; const N = {};
  all.forEach((R, m) => { const c = Object.values(R.n).reduce((a, b) => a + b, 0); T.f += R.f; for (const k of K) T[k] = (T[k] || 0) + R[k]; for (const k in R.n) N[k] = (N[k] || 0) + R.n[k]; T.c = (T.c || 0) + c; console.log(String(m).padEnd(5), K.map((k) => pc(R[k], R.f)).join(' '), (c / R.f * 3600).toFixed(1)); });
  console.log('chung', K.map((k) => pc(T[k], T.f)).join(' '), (T.c / T.f * 3600).toFixed(1)); console.log(Object.entries(N).sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, v]) => k + ': ' + v).join(' | '));
}
