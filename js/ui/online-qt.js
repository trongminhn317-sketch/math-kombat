// Phần Quỹ Tích của phòng chơi với bạn bè: ai có mặt, có map nào, dựng trận ra sao.
// Phòng, mã phòng, đường truyền, chat và mic vẫn là của ui/online.js, ở đây không mở thêm gì.
import { KIND } from '../quytich/sim.js';
import { MAPS } from '../quytich/maps.js';
import { RollbackQT, rulesQT } from '../net/rollback-qt.js';
import { VOHAN } from '../core/const.js';

export const MODES = [[0, 'Đấu thường'], [1, 'Quỹ Tích']];
export const QCH = [0, 7].slice(0, KIND.length), QMAP = MAPS;   // số nhân vật của game chính, xếp theo thứ tự KIND
export const qok = (c) => c === -2 || QCH.includes(c), qwin = (w) => (w === VOHAN ? VOHAN : Math.max(1, Math.min(3, w | 0))), qrules = () => rulesQT(QCH.length);
const any = (n) => Math.floor(Math.random() * n);
// chủ phòng rút thăm phần ngẫu nhiên rồi gửi kết quả cho máy kia
export const qpick = (a, b, map) => ({ c: [a, b].map((v) => (v >= 0 ? v : QCH[any(QCH.length)])), first: any(MAPS.length), lock: map });
export const qnet = (m, o) => new RollbackQT({ ...o, params: { ch: m.c.map((v) => Math.max(0, QCH.indexOf(v))), first: m.first, lock: m.lock, need: m.wins } });
// một câu cách đánh của từng người ở Quỹ Tích, hiện trong phòng thay cho câu của trận thường
export const QHOW = { 0: 'Lao theo cạnh huyền rồi hiện ra sau lưng mà đánh. Giữ nút đánh rồi thả để hất đối thủ khỏi bệ.', 7: 'Trượt theo cung vòng để áp sát, kéo xa để hút đối thủ lại, kéo ngắn để đẩy họ khỏi bệ.' };
