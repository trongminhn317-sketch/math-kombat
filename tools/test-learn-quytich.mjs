// Kiểm tra luyện tập của Quỹ Tích: bấm theo mẫu thì bài nào cũng đạt đủ số lần, đứng yên thì không bài nào tự đạt, tập lâu không ai hết máu.
import { baiCua, san, vao, Hoi, Ban, Mau, Cham, DOI } from '../js/quytich/bai.js'; import { CHARS } from '../js/quytich/chars.js'; import { blank } from '../js/quytich/sim.js'; import { Bot } from '../js/quytich/bot.js';
let good = 0, bad = 0; const say = (ok, s) => { if (ok) good++; else { bad++; console.log('  SAI   ' + s); } }; void vao;
const keys = new Set();
for (let c = 0; c < CHARS.length; c++) for (const L of baiCua(c)) {
  const nm = `nhân vật ${c} · ${L.key} · ${L.t}`; if (L.grp) { say(!keys.has(L.key), nm + ': trùng mã'); keys.add(L.key); }
  { let S, h, b, m, w = null, n = 0, t = 0; const moi = () => { S = san(c, DOI(c), 3, L.at); h = new Hoi({ nl: L.k === 3 ? 1 : 0 }); b = new Ban(L.foe); m = new Mau(L); if (w) w.moi(S); else w = new Cham(L, S); }; moi(); for (; t < 1500 && n < L.need; t++) { const I = m.bam(S, w); S.step([I, b.bam(S)]); h.sau(S); if (w.xem(S, I) === 'ok') { n++; moi(); } } say(n >= L.need, `${nm}: bấm theo mẫu chỉ đạt ${n}/${L.need}`); }
  { const S = san(c, DOI(c), 3, L.at), h = new Hoi({ nl: 1 }), b = new Ban(L.foe), w = new Cham(L, S); let z = 0; for (let t = 0; t < 700; t++) { S.step([blank(), b.bam(S)]); h.sau(S); if (w.xem(S, blank()) === 'ok') z++; } say(!z, `${nm}: đứng yên mà đạt ${z}`); }
}
// combo: ra chiêu đầu rồi chỉ bấm giữ mà không thả, hay không đánh gì, thì không được tính là đạt
for (let c = 0; c < CHARS.length; c++) for (const L of baiCua(c)) if (L.combo && L.seq[1].length === 1) for (const giu of [0, 1]) { const S = san(c, DOI(c), 3, L.at), h = new Hoi(), b = new Ban('yen'), w = new Cham(L, S); let z = 0; for (let t = 0; t < 60; t++) { const I = { ...blank(), s: t === 5 ? +L.seq[0][1] : 0, hit: giu && t > 8 ? 1 : 0 }; S.step([I, b.bam(S)]); h.sau(S); if (w.xem(S, I) === 'ok') z++; } say(!z, `nhân vật ${c} · ${L.t}: chưa đánh đòn sau mà đạt`); }
// tập tự do trên mọi sàn, đủ kiểu người tập cùng: không hết máu, không sang hiệp
for (let mp = 0; mp < 6; mp++) for (const k of ['yen', 'nhay', 'do', 'tra', 'danh', 'may']) { const c = (mp * 3 + k.length) % 8, S = san(c, (c + 3) % 8, mp), h = new Hoi({ nl: 1 }), b = k === 'may' ? new Bot(1, 2, 9) : new Ban(k), a = new Bot(0, 2, 5); let lo = 100; for (let t = 0; t < 1500; t++) { S.step([{ ...a.input(S) }, k === 'may' ? { ...b.input(S) } : b.bam(S)]); h.sau(S); lo = Math.min(lo, S.p[0].hp, S.p[1].hp); } say(lo > 0 && S.round === 1 && S.ph === 1, `sàn ${mp}, ${k}: máu ${lo}, hiệp ${S.round}, pha ${S.ph}`); }
console.log(`${good} đúng, ${bad} sai`); process.exit(bad ? 1 : 0);
