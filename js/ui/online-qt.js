// Phần Quỹ Tích của phòng chơi với bạn bè: ai có mặt, có map nào, dựng trận ra sao.
// Phòng, mã phòng, đường truyền, chat và mic vẫn là của ui/online.js, ở đây không mở thêm gì.
import { CHARS } from '../quytich/chars.js';
import { daMo, homNay, laNgay } from '../quytich/khoa.js';
import { MAPS } from '../quytich/maps.js';
import { RollbackQT, rulesQT } from '../net/rollback-qt.js';
import { startQT } from '../quytich/mode.js';
import { basics, cards, stats, plan, IMG, theKhoa, tinKhoa } from '../quytich/ui.js';
import { INFO } from '../data/info.js';
import { VOHAN } from '../core/const.js';
import { boc, sach } from '../core/rut.js';

export const MODES = [[0, 'Đấu thường'], [1, 'Quỹ Tích']];
export const QCH = CHARS.map((c) => c.g), QMAP = MAPS;   // số nhân vật của game chính, xếp theo thứ tự CHARS
export const qok = (c) => c === -2 || QCH.includes(c), qwin = (w) => (w === VOHAN ? VOHAN : Math.max(1, Math.min(3, w | 0))), qrules = () => rulesQT(QCH.length);
// khoá theo ngày của chủ phòng, máy khách nhận ngày đó qua phần cài đặt của phòng
export const qngay = homNay, qdoc = (d) => (laNgay(d) ? d : homNay()), qmo = (g, d) => g < 0 || daMo(QCH.indexOf(g), d), qthe = (g, on) => theKhoa(QCH.indexOf(g), on), qtin = (g) => tinKhoa(QCH.indexOf(g));
const any = (n) => Math.floor(Math.random() * n);
// chủ phòng rút thăm phần ngẫu nhiên rồi gửi kết quả cho máy kia
export const qpick = (a, b, map, d = homNay(), O = QCH.filter((g) => qmo(g, d))) => ({ ...boc([a, b].map((v) => (v < 0 || qmo(v, d) ? v : O[0])), O), first: any(MAPS.length), lock: map });
const qrd = (m) => { const r = sach(m.rd, (v) => QCH.includes(v)); return r && r.map((L) => L && L.map((v) => QCH.indexOf(v))); };
export const qnet = (m, o) => new RollbackQT({ ...o, params: { ch: m.c.map((v) => Math.max(0, QCH.indexOf(v))), rd: qrd(m), first: m.first, lock: m.lock, need: m.wins, wr: m.wr } });
const at = (g) => Math.max(0, QCH.indexOf(g));
export const qhow = (g) => CHARS[at(g)].how, qstyle = (g) => CHARS[at(g)].style;
export const qimg = (v) => [IMG[v], plan(v)];   // ảnh nền và hình các bệ của map, như ở màn chọn sàn
export const qstart = (app, m, o) => startQT(app, { ...o, ch: m.c.map(at), rd: qrd(m), first: m.first, map: m.lock, need: m.wins, wr: m.wr });
export const qbang = (app, M) => { const c = M.o.ch[M.o.you]; return [basics(app, c), cards(app, c)]; };
// đầu bảng kết quả, cùng câu chữ với trận thường
export function qsum(M) {
  const w = M.S.w, i = M.o.you, W = w[0] > w[1] ? 0 : w[1] > w[0] ? 1 : -1, n = (k) => `${M.o.names[k]} (${M.o.rd && M.o.rd[k] ? 'Ngẫu nhiên' : INFO[M.o.c[k]].name})`, vh = M.S.need === VOHAN;
  return { head: vh ? (W < 0 ? 'Bằng điểm!' : `${W === i ? 'Bạn' : M.o.names[W]} nhiều điểm hơn`) : W < 0 ? 'Hòa!' : W === i ? 'Bạn thắng!' : 'Bạn thua rồi', sub: vh ? `${n(0)} ${w[0]} : ${w[1]} ${n(1)}` : W < 0 ? 'Hai lời giải đều đúng' : W === i ? 'Điều phải chứng minh ∎' : 'Xem lại lời giải rồi thử lần nữa nhé', stats: stats(M, W), th: null };
}
