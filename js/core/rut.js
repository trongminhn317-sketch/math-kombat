// Ngẫu nhiên: mỗi hiệp một nhân vật. Rút sẵn cả danh sách trước trận, nên hai máy chơi qua mạng luôn ra cùng một người.
// Rút hết lượt rồi mới xáo lại, và không bao giờ ra một người hai hiệp liền nhau.
const DAI = 24;   // dài hơn mọi trận thường; chơi vô hạn thì hết danh sách sẽ quay lại từ đầu
// tranh: danh sách của bên kia, hai bên cùng ngẫu nhiên thì không để hai người giống nhau gặp nhau
export function rut(pool, n = DAI, r = Math.random, tranh = 0) {
  const L = [], xao = () => { const a = pool.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  while (L.length < n) { const k = L.length, het = k + pool.length >= n; let a = xao(); for (let t = 0; t < 300; t++) { if (!(a.length > 1 && a[0] === L[k - 1]) && !(pool.length > 2 && het && k && a[n - k - 1] === L[0]) && !(tranh && pool.length > 2 && a.some((v, i) => v === tranh[k + i]))) break; a = xao(); } L.push(...a); }
  L.length = n; return L;
}
// sel: hai người đã chọn, số âm là ngẫu nhiên. Trả về người của hiệp đầu và danh sách rút thăm (0 là bên không ngẫu nhiên)
export function boc(sel, pool) { const a = sel[0] < 0 ? rut(pool) : 0, rd = [a, sel[1] < 0 ? rut(pool, DAI, Math.random, a) : 0]; return { c: sel.map((v, i) => (v < 0 ? rd[i][0] : v)), rd: rd[0] || rd[1] ? rd : 0 }; }
export const nguoi = (rd, i, round, ch) => (rd && rd[i] ? rd[i][(round - 1) % rd[i].length] : ch);
// danh sách nhận từ máy bạn: chỉ nhận khi mọi số đều là nhân vật có thật
export const sach = (rd, ok) => (Array.isArray(rd) && rd.length === 2 && rd.every((L) => L === 0 || (Array.isArray(L) && L.length > 0 && L.length <= 99 && L.every(ok))) ? rd : 0);
