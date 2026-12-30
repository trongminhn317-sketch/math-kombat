// Thử bàn phím không cần trình duyệt: chạm ra bản W, giữ ra bản E, phím phụ, đổi kiểu. node tools/test-keys.mjs
const L = {}; globalThis.addEventListener = (n, f) => { (L[n] ||= []).push(f); }; globalThis.document = { addEventListener() {}, hidden: false };
const { Input, DEF_KEYS, GIU } = await import('../js/game/input.js'), { B } = await import('../js/core/const.js'), { DUCK } = await import('../js/core/data.js');
let ok = 0, bad = 0; const eq = (t, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { bad++; console.log('  SAI', t, '| được', a, '| cần', b); } };
const ev = (n, code) => L[n].forEach((f) => f({ code, target: { tagName: 'BODY' }, preventDefault() {}, stopPropagation() {} }));
const may = (giu, lay = 'solo') => { for (const k in L) delete L[k]; const I = new Input({ keys: JSON.parse(JSON.stringify(DEF_KEYS)), giu }); I.on = 1; I.layouts = [lay]; return I; };
// kịch bản: khung → [[loại, phím]…]; trả về các lần một bit vừa bật lên
const run = (I, K, n = 60, ch = 0, lay = 'solo') => { const r = []; let p = 0; for (let f = 0; f < n; f++) { for (const [t, c] of K[f] || []) ev(t ? 'keydown' : 'keyup', c); const v = I.keys(lay, ch); I.next(); if (v & ~p) r.push([f, v & ~p]); p = v; } return r; };
const S = [['KeyA', B.S1W, B.S1E], ['KeyS', B.S2W, B.S2E], ['KeyD', B.S3W, B.S3E]];
for (const g of GIU) for (const [k, w, e] of S) {
  for (let d = 0; d < g; d++) eq(`chạm ${d} khung, mức ${g}`, run(may(g), { 5: d ? [[1, k]] : [[1, k], [0, k]], ...(d ? { [5 + d]: [[0, k]] } : {}) }), [[5 + Math.max(1, d), w]]);
  for (const d of [g, g + 1, 40]) eq(`giữ ${d} khung, mức ${g}`, run(may(g), { 5: [[1, k]], [5 + d]: [[0, k]] }), [[4 + g, e]]);
  eq('kèm Shift ra ngay', run(may(g), { 3: [[1, 'ShiftLeft']], 5: [[1, k]], 9: [[0, k]] }), [[3, 0], [5, e]].slice(1));
  eq('Shift bấm sau', run(may(g), { 5: [[1, k]], 7: [[1, 'ShiftLeft']], 9: [[0, k]] }), [[7, e]]);
  eq('hai cú chạm liền', run(may(g), { 5: [[1, k]], 7: [[0, k]], 9: [[1, k]], 11: [[0, k]] }).map((x) => x[1]), [w, w]);
  eq('không giữ thì ra ngay', run(may(0), { 5: [[1, k]], 50: [[0, k]] }), [[5, w]]);
}
eq('Duck Sin giữ S để hét dài', run(may(12), { 5: [[1, 'KeyS']], 40: [[0, 'KeyS']] }, 60, DUCK), [[5, B.S2W]]);
eq('Duck Sin giữ A vẫn là bản E', run(may(12), { 5: [[1, 'KeyA']], 40: [[0, 'KeyA']] }, 60, DUCK), [[16, B.S1E]]);
eq('vừa đi vừa giữ A', run(may(12), { 2: [[1, 'ArrowRight']], 5: [[1, 'KeyA']], 40: [[0, 'KeyA']] }), [[2, B.R], [16, B.S1E]]);
eq('phím Z riêng', run(may(12), { 5: [[1, 'KeyZ']], 40: [[0, 'KeyZ']] }), [[5, B.S1E]]);
eq('người 2 chung bàn phím', run(may(12, 'p2'), { 5: [[1, 'KeyI']], 8: [[0, 'KeyI']], 20: [[1, 'KeyO']] }, 60, 0, 'p2'), [[8, B.S1W], [31, B.S2E]]);
{ const I = may(12); run(I, { 5: [[1, 'KeyA']] }, 10); I.clear(); eq('tạm dừng giữa chừng thì bỏ', run(I, {}, 30), []); }
console.log(`bàn phím: ${ok} đúng, ${bad} sai`); process.exit(bad ? 1 : 0);
