// Quỹ Tích: hai máy ảo đấu qua đường truyền giả lập (trễ, giật, mất gói, đứt hẳn vài giây) phải luôn ra cùng một trận.
// Dùng: node tools/test-net-quytich.mjs [số trận mỗi mức]
import { RollbackQT, rulesQT, packI, openI } from '../js/net/rollback-qt.js';
import { Snap, unpack } from '../js/net/luu.js';
import { Sim, KIND, VH } from '../js/quytich/sim.js';
import { MAPS } from '../js/quytich/maps.js';
import { Bot } from '../js/quytich/bot.js';
const real = performance.now.bind(performance); let T = 0; Object.defineProperty(globalThis, 'performance', { value: { now: () => T }, configurable: true });
const FMS = 1000 / 60; let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('  SAI', m); } }; const NCH = KIND.length, FROZEN = JSON.stringify(MAPS);
// ---------- gói nút bấm ----------
for (let i = 0; i < 2000; i++) { const r = (n) => Math.floor(Math.random() * n), I = { x: r(255) - 127, y: r(255) - 127, hit: r(2), s: r(5), ax: r(255) - 127, ay: r(255) - 127 }; ok(JSON.stringify(openI(packI(I))) === JSON.stringify({ x: I.x, y: I.y, hit: I.hit, s: I.s, ax: I.ax, ay: I.ay }), 'gói nút bấm'); }
// ---------- chụp rồi trả lại, gửi đi rồi dựng lại: chạy tiếp phải y như chưa từng chụp ----------
{
  let bytes = 0, ms = 0, cnt = 0, ms2 = 0; for (let c = 0; c < NCH * NCH; c++) for (let m = 0; m < MAPS.length; m++) {
    const mk = () => new Sim([c % NCH, Math.floor(c / NCH)], m, -1, 2, (c + m) & 1 ? 20 : 0), A = mk(), B = mk(), bo = [new Bot(0, 2, 5 + m), new Bot(1, 2, 8 + c)], buf = [], s = new Snap(), h = new Snap();
    for (let f = 0; f < 2400; f++) {
      const I = bo.map((b) => ({ ...b.input(A) })); buf.push(I); A.step(I);
      if (f % 12 === 11) { const t = real(); for (let k = 0; k < 10; k++) s.take(B, f); ms += real() - t; cnt += 10; for (let q = 0; q < 8; q++) B.step([{ ...I[1], s: 1 + (q % 4) }, { ...I[0], hit: q & 1 }]); s.put(); for (const J of buf) { const t2 = real(); B.step(J); ms2 += real() - t2; } buf.length = 0; ok(h.take(A, f).hash() === s.take(B, f).hash(), `trả lại nguyên trạng ${c} ${m} ${f}`); }
      if (f % 300 === 299) { const j = JSON.stringify(h.take(A, f).pack()); bytes = Math.max(bytes, j.length); const C = mk(); ok(unpack(C, JSON.parse(j)) && s.take(C, 0).hash() === h.hash(), `gửi nguyên trạng ${c} ${m} ${f}`); ok(C.map === MAPS[C.mi], 'map phải là bản gốc'); }
    }
  }
  console.log(`Chụp một khung ${(ms / cnt * 1000).toFixed(0)} µs, chạy một khung luật ${(ms2 / (cnt / 10 * 12) * 1000).toFixed(0)} µs, trạng thái gửi đi nặng nhất ${(bytes / 1024).toFixed(1)} KB`);
  // vật lạ chưa từng có trong luật: lồng nhau, dùng chung, thêm bớt thuộc tính, -0, vô cực
  const S = new Sim([0, 1]), z = { k: 'la', N: [[1, -0], [Infinity, NaN]], w: S.p[0].b, m: MAPS[2] }; z.me = z; S.X = [z, z]; const a = new Snap().take(S, 0), h0 = a.hash(), j = JSON.stringify(a.pack()); z.N[0][1] = 5; z.moi = 1; S.X.push(3); S.la = [1]; const b0 = S.p[0].b; ok(new Snap().take(S, 0).hash() !== h0, 'mã băm phải đổi'); a.put(); ok(new Snap().take(S, 0).hash() === h0 && S.X[0] === z && S.p[0].b === b0 && Object.is(z.N[0][1], -0), 'trả lại vật lạ'); const C = new Sim([0, 1]); ok(unpack(C, JSON.parse(j)) && C.X[0] === C.X[1] && C.X[0].me === C.X[0] && C.X[0].w === C.p[0].b && C.X[0].m === MAPS[2] && new Snap().take(C, 0).hash() === h0, 'gửi vật lạ'); ok(!unpack(C, [['Lạ', ['a'], [1]]]) && !unpack(C, 'x') && !unpack(C, null), 'gói hỏng phải bị bỏ');
}
console.log('Mã luật', rulesQT(NCH)); ok(rulesQT(NCH) === rulesQT(NCH), 'mã luật phải cố định');
// ---------- đấu qua mạng ----------
const N = +(process.argv[2] || 3), NETS = [['LAN', 4, 1, 0], ['Cùng nước', 25, 6, 0.01], ['4G', 55, 25, 0.03], ['Xa', 110, 20, 0.03], ['Rất xấu', 150, 70, 0.12]];
for (const [name, lag, jit, loss] of NETS) {
  const tot = { rb: 0, deep: 0, stall: 0, desync: 0, plant: 0, fixed: 0, ko: 0, late: 0, frames: 0, ms: 0, cut: 0 }; for (let n = 0; n < N; n++) {
    let seed = 77 + n * 13 + lag; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; const Q = [[], []], end = n % 3 === 2, par = { wr: n & 1, ch: [n % NCH, Math.floor(n / 2 + 1) % NCH], first: n % MAPS.length, lock: n % 4 === 3 ? 1 : -1, need: end ? VH : 2 }; T = n * 1e7 + 5; const S = []; let cut = 0;
    for (let i = 0; i < 2; i++) S[i] = new RollbackQT({ params: par, me: i, delay: lag < 20 ? 2 : lag < 60 ? 3 : 4, bin: (b) => { if (rnd() >= loss && !cut) Q[1 - i].push([T + lag + rnd() * jit, 0, b]); }, json: (o) => Q[1 - i].push([T + lag + rnd() * jit + (rnd() < loss ? lag * 2 : 0) + cut, 1, JSON.stringify(o)]) });
    const bots = [new Bot(0, 1, 5 + n), new Bot(1, 1, 9 + n)], acc = [0, 0], start = [0, 90 + rnd() * 120], seen = [{}, {}], t0 = T, drift = [1, 1.004], done = () => (end ? S[0].f > 5000 && S[1].f > 5000 : S[0].g.over && S[1].g.over && S[0].g.pt > 60 && S[1].g.pt > 60); let guard = 0;
    const deliver = (i, all) => { const q = Q[i], due = q.filter((m) => all || m[0] <= T).sort((a, b) => a[0] - b[0]); Q[i] = all ? [] : q.filter((m) => m[0] > T); for (const m of due) if (m[1]) { const o = JSON.parse(m[2]); if (o.t === 'h') S[i].onHash(o); else if (o.t === 's') S[i].onState(o); } else S[i].recv(m[2]); };
    const got = (i, e) => { for (const x of e || []) seen[i][x.k] = (seen[i][x.k] || 0) + 1; };
    while (guard++ < 60 * 240 && !done()) {
      T += FMS; if (guard === 700) { cut = 1500; tot.cut++; } if (guard === 700 + 120) cut = 0; // đứt hẳn hai giây
      for (let i = 0; i < 2; i++) { deliver(i); if (T - t0 < start[i]) continue; acc[i] += S[i].rate * drift[i]; while (acc[i] >= 1) { acc[i] -= 1; const e = S[i].advance(() => bots[i].input(S[i].g)); if (!e) { acc[i] = 0; break; } got(i, e); } }
      if (n === 1 && guard === 1200) { const q = S[1]; q.g.p[0].b.p[3].x += 1e-9; for (const a of q.sn) for (let k = 0; k < a.n; k++) if (a.o[k] === q.g.p[0].b.p[3]) a.v[k][0] += 1e-9; } // cố tình làm lệch một phần tỉ, ở cả các bản chụp
    }
    for (let k = 0; k < 90; k++) { T += FMS; for (let i = 0; i < 2; i++) { deliver(i, 1); got(i, S[i].advance(() => ({ x: 0, y: 0, hit: 0, s: 0, ax: 0, ay: 0 }))); } }
    const [a, b] = S, last = Math.min(a.f, b.f), f = Math.min(a.okF, b.okF), W = (s) => s.g.w.join(), same = (k) => seen[0][k] === seen[1][k]; const good = last - f < 200 && W(a) === W(b) && a.g.round === b.g.round && ['ko', 'end', 'match', 'round'].every(same) && seen[0].ko >= 1 && (end || seen[0].match === 1) && (n === 1 ? a.st.desync > 0 : !a.st.desync && !b.st.desync); if (n === 1) { tot.plant++; if (good) tot.fixed++; } ok(good, JSON.stringify({ name, n, f, last, w: [W(a), W(b)], r: [a.g.round, b.g.round], seen, ds: [a.st.desync, b.st.desync] }));
    for (const s of S) { tot.rb += s.st.rb; tot.deep = Math.max(tot.deep, s.st.deep); tot.stall += s.st.stall; tot.late += s.st.late; if (n !== 1) tot.desync += s.st.desync; tot.frames += s.f; } tot.ko += seen[0].ko; tot.ms += T - t0;
  }
  console.log(`${name.padEnd(10)} trễ ${lag}±${jit} ms, mất ${loss * 100}%, ${tot.cut} lần đứt 2 giây: quay lại ${(tot.rb / tot.frames * 60).toFixed(1)} lần/giây, sâu nhất ${tot.deep}, chờ ${(100 * tot.stall / tot.frames).toFixed(2)}%, tự lệch ${tot.desync}, cố tình làm lệch ${tot.plant} thì khớp lại ${tot.fixed}, hạ gục ${tot.ko}, nhịp ${(tot.frames / 2 / (tot.ms / 1000)).toFixed(1)} khung/giây`);
}
ok(JSON.stringify(MAPS) === FROZEN, 'bảng map không được đổi khi chơi'); console.log(fail ? `CÓ ${fail} LỖI` : 'Tất cả trận đều khớp'); process.exit(fail ? 1 : 0);
