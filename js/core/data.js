// Mọi con số cân bằng nằm ở đây. Đơn vị: khung hình (60 khung = 1 giây), sát thương, và Ô × 1200.
import { CELL } from './const.js';
const o = (n) => Math.round(n * CELL);          // đổi số ô ra đơn vị nguyên

export const PRIMES = [3, 5, 7, 11, 13];
// Mức còn lại của đòn thứ 1, 2, 3... trong combo
export const SCALE = [100, 100, 100, 80, 70, 60, 50, 40, 30, 20];
export const scaleOf = (n) => (n >= 9 ? 20 : SCALE[n]);
// Combo càng dài thì mỗi đòn làm choáng càng ngắn, nên không thể nối mãi
export const stunLoss = (n) => (n <= 4 ? 0 : (n - 4) * 5);

// n = 15 + s viết thành tổng ba số tam giác (Gauss, 1796)
export const EUREKA = {
  15: [6, 6, 3], 16: [10, 3, 3], 17: [10, 6, 1], 18: [6, 6, 6], 19: [10, 6, 3], 20: [10, 10, 0],
  21: [15, 3, 3], 22: [10, 6, 6], 23: [10, 10, 3], 24: [15, 6, 3], 25: [21, 3, 1],
};

// Đòn thường. s: khởi động, a: hiệu lực, r: thu đòn, rg: tầm tính từ mép người, y0..y1: vùng cao
const W = (d, s, x = {}) => ({ d, s, a: 3, r: 11, rg: o(1.5), y0: o(1.6), y1: o(3.6), hit: 5, blk: -2, kv: 50, bkv: 100, kf: 8, stop: 5, dir: 0, ...x });
const E = (d, s, x = {}) => ({ d, s, a: 4, r: 19, rg: o(2.5), y0: o(0.6), y1: o(3.6), hit: 5, blk: -7, kv: 90, bkv: 170, kf: 9, stop: 8, dir: 0, ...x });
// Đòn hất ↓E: chống nhảy, hất lên, bị chặn thì hở nặng
const D = (d, s, x = {}) => ({ d, s, a: 5, r: 23, rg: o(1.5), y0: o(1.0), y1: o(6.2), hit: 0, blk: -13, kv: 60, bkv: 100, kf: 8, stop: 8, dir: 1, lvy: 470, lvx: 45, ...x });
// Đòn trên không
const JW = (d, x = {}) => ({ d, s: 5, a: 8, r: 0, rg: o(1.2), y0: o(-0.8), y1: o(2.6), hs: 17, bs: 12, kv: 70, kf: 8, stop: 5, dir: 1, ...x });
const JE = (d, x = {}) => ({ d, s: 9, a: 7, r: 0, rg: o(1.7), y0: o(-1.2), y1: o(2.4), hs: 22, bs: 15, kv: 90, kf: 10, stop: 8, dir: 1, ...x });

export const CH = [
  {
    key: 'pythagoras', name: 'Pythagoras', hp: 990, spd: 8,
    W: W(25, 5), E: E(56, 11), D: D(56, 8, { rg: o(1.3), y1: o(6.6) }), JW: JW(25), JE: JE(50),
    // Lướt ê ke: ngắn nhịp, hủy sớm sang đòn
    dash: { dur: 15, can: 11, len: o(4) }, bdash: { dur: 14, len: o(3), inv: 5 }, thr: { rg: o(0.8), d: 80 },
    s1: { s: 8, cd: 180, dW: 38, dE: 80, rgW: o(0.7), rgE: o(1.0), miss: 30, blk: 16, hit: 8, lvy: 430, lvx: 70 },
    s2: { s: 14, r: 11, cd: 240, d: 22, v: 500, life: 24, hs: 25, bs: 14, mark: 120 },
    s3: { act: 24, r: 20, cd: 420, d: 50, buff: 180, reach: o(8), hs: 24 },
    u: { s: 12, r: 26, per: 8, v: 520 },
  },
  {
    key: 'euler', name: 'Euler', hp: 1000, spd: 7,
    W: W(25, 6), E: E(52, 12), D: D(46, 9, { rg: o(1.6), y1: o(5.2), both: 1 }), JW: JW(25), JE: JE(52),
    // Lướt vòng: lướt thêm được một lần trên không
    dash: { dur: 22, can: 18, len: o(4), air: 1 }, bdash: { dur: 14, len: o(3), inv: 5 }, thr: { rg: o(0.8), d: 70 },
    s1: { s: 15, r: 17, cd: 205, d: 38, v: 380, life: 28, hs: 24, bs: 15, lvy: 540, lvx: 18, rev: 60, imm: 300 },
    s2: { s: 10, r: 16, cd: 270, dG: 38, dH: 74, gap: [o(3), o(4)], delay: 36, seg: 180, rG: o(1.0), rH: o(1.4), hG: o(3), hH: o(6.2), hs: 26, bs: 16, lvy: 420, lvx: 30 },
    s3: { sW: 8, sE: 30, r: 10, cd: 520, nW: 3, nE: 5, tW: 90, tE: 150, bW: 40, bE: 80, keep: 40, rad: o(3) },
    u: { s: 14, d: 30, v: 900, dur: 14, gap: 9, r: 16, miss: 32 },
  },
  {
    key: 'gauss', name: 'Gauss', hp: 950, spd: 6,
    W: W(26, 6, { rg: o(1.4), kv: 70 }), E: E(58, 15, { rg: o(4), kv: 130, bkv: 200, hit: 4 }), D: D(58, 11, { rg: o(2.2), y1: o(6.4) }), JW: JW(30), JE: JE(60, { rg: o(2.0) }),
    // Bước thước: lướt lùi dài và né đòn lâu
    dash: { dur: 23, can: 20, len: o(4) }, bdash: { dur: 16, len: o(4), inv: 9 }, thr: { rg: o(0.8), d: 75 },
    s1: { s: 14, r: 12, cd: 115, dW: 38, dE: 55, wait: 18, act: 8, reach: 12, hs: 34, bs: 17 },
    s2: { sW: 12, sE: 28, r: 12, cd: 185, nW: 5, dW: 10, eW: 5, nE: 17, dE: 5, eE: 3, vW: 320, vE: 300, len: o(10), endW: 16, endE: 20 },
    s3: { s: 10, r: 14, cd: 580, dur: 180, pct: 65 },
    u: { s: 16, r: 16, per: 7, gap: 16, v: 620 },
    max: 10, add: 2, fade: 240, bonHits: 5,
  },
  {
    key: 'cauchy', name: 'Cauchy', hp: 1100, spd: 6,
    W: W(40, 6), E: E(75, 12), D: D(68, 10, { rg: o(1.4), y1: o(5.6) }), JW: JW(35), JE: JE(65),
    // Húc vai: chậm nhưng lì, đỡ được một đòn giữa đường
    dash: { dur: 17, can: 13, len: o(4), armor: 30 }, bdash: { dur: 15, len: o(3), inv: 5 }, thr: { rg: o(1.2), d: 90 },
    s1: { sW: 8, sE: 13, step: o(2), cd: 170, d: 6, rg: o(1.9), win: 14, r: 13, blk: 17, hop: o(3) },
    s2: { act: 24, r: 18, cd: 300, cap: 110, hs: 24, step: o(1) },
    s3: { s: 8, r: 10, cd: 500, orb: 150, split: 180, hs: 26 },
    u: { s: 24, rg: o(2), cap: 120, base: 100, max: 200, miss: 40, armor: 30 },   // đang vung tay thì lì đòn
    eps: 100,
  },
  {
    key: 'dirichlet', name: 'Dirichlet', hp: 980, spd: 7,
    W: W(28, 6), E: E(61, 13), D: D(52, 12, { rg: o(2.6), y0: o(0), y1: o(4.4) }), JW: JW(30), JE: JE(66),
    // Ngăn kéo: biến vào ngăn, hiện ra cách 4 ô, đi xuyên qua người
    dash: { dur: 25, can: 22, len: o(4), hide: 1 }, bdash: { dur: 14, len: o(3), inv: 5 }, thr: { rg: o(0.8), d: 80 },
    s1: { s: 13, r: 13, cd: 180, d: 32, fall: 26, hs: 20, bs: 14, stun: 30 },
    s2: { s: 8, r: 8, cd: 360, dur: 120, reach: o(6), v: 720, half: 24 },
    s3: { s: 12, r: 13, cd: 390, dW: 60, dE: 36, arm: 30, life: 300, lvy: 470, rad: 1150 },
    u: { s: 6, r: 8, first: 12, beat: 48, burn: 30, shut: 600, dmg: [0, 0, 250, 220, 190, 160] },   // shut: cửa chuồng sập, ép vào trong bấy nhiêu
    sure: 3,
  },
  {
    key: 'fermat', name: 'Fermat', hp: 960, spd: 7,
    W: W(25, 6, { rg: o(1.6) }), E: E(58, 12, { rg: o(2.1) }), D: D(54, 8, { rg: o(1.4) }), JW: JW(28), JE: JE(56),
    // Bước dài: lướt 5 ô
    dash: { dur: 18, can: 14, len: o(5) }, bdash: { dur: 14, len: o(3), inv: 5 }, thr: { rg: o(0.8), d: 75 },
    s1: { s: 11, r: 15, cd: 200, d: 28, dR: 28, v: 340, turn: 7, hs: 23, bs: 14, hsR: 25, bsR: 15, pull: 105, rx: 380, ry: 650 },
    s2: { lockW: 4, sW: 18, lockE: 6, sE: 22, r: 16, cd: 220, dW: 50, dE: 58, act: 4, top: o(7), hsW: 22, hsE: 25, bs: 15, ry: 260, over: o(0.5) },
    s3: { s: 5, lW: o(3), tW: 12, lE: o(6), tE: 18, g: 3, a: 5, r: 14, miss: 22, blk: 19, cd: 320, dW: 54, dE: 46, rgW: o(1.3), rgE: o(1.5), lvy: 470, lvx: 40, hsE: 26, h: 1300 },
    u: { s: 12, r: 18, d: 60, v: 720, life: 36, years: 358, base: 140, page: 18, max: 5 },   // 1995 - 1637 = 358 khung
    hov: { max: 22, add: 14 },
  },
  {
    key: 'ducksin', name: 'Duck Sin', hp: 900, spd: 8,
    W: W(27, 5), E: E(60, 11, { rg: o(2.6) }), D: D(56, 8, { rg: o(1.6), y1: o(6.5) }), JW: JW(28), JE: JE(60, { rg: o(1.5), y0: o(-1.8) }),
    // Lướt sóng: trượt 5 ô trên một đường hình sin
    dash: { dur: 17, can: 13, len: o(5) }, bdash: { dur: 14, len: o(3.4), inv: 6 }, thr: { rg: o(0.8), d: 80 },
    // Xe đen: W gọi xe lao từ sau lưng tới, E nhảy lên nóc xe khoanh tay đi theo. Mặc vest: đòn mạnh hơn, không lóa trước Duck Sin bên kia, nhưng đi và nhảy chậm lại (spd)
    // far: xe chạy quá bấy nhiêu thì đuối, trúng người cách hơn 8 ô chỉ còn dF (bản E: dEF) sát thương, choáng hsF khung và không hất lên
    s1: { on: 8, s: 12, r: 13, cd: 690, v: 680, back: o(3), half: o(2.2), h: o(2.1), far: o(5.8), dF: 38, dEF: 44, hsF: 16, bsF: 12, d: 62, hs: 30, bs: 20, lvy: 560, lvx: 80, suit: 330, up: 6, spd: 6, sE: 15, hop: 7, roof: 2500, vE: 600, run: o(11), dE: 72, lvyE: 640 },
    // Nooooo. W: giữ nút càng lâu sóng càng xa, hồi chiêu = cd0 + cdk × số khung đã hét
    // E: một người bạn hét "Mấy cái thằng ngang... TỜ": bốn chữ đẩy tới (d mỗi chữ, bay wl khung), rồi chữ TỜ rơi xuống đầu. lock: lúc bóng thôi đuổi theo
    s2: { s: 8, r: 13, cd: 520, cd0: 110, cdk: 3, min: 12, max: 96, tick: 8, d: 6, end: 22, big: 28, rg: o(2), rgk: 170, rgm: o(11), y0: o(0.4), y1: o(4.4), hs: 18, bs: 13, kv: 58,
      dE: 6, gE: 16, wl: 16, tt: 26, tf: 7, rE: 18, lock: 17, ty: 9000, dT: 70, th: 2100 },
    // Nhìn đây này: W nháy đèn gần cho choáng, E chụp một tấm từ xa cho đứng hình (kể cả đang bay)
    s3: { sW: 9, sE: 21, a: 3, r: 15, cd: 600, dW: 20, dE: 28, rgW: o(3), rgE: o(7), dz: 48, hold: 54, bs: 15 },
    // Sơnnnn: ba tiếng hét, đàn vịt (4 con và số vịt đang theo sau), cuối dãy là vịt khổng lồ
    u: { s: 10, gap: 20, r: 30, inv: 40, d: 36, v: 700, h: 4600, nd: 4, dd: 10, vd: 460, sp: 1500, tick: 4, big: 84, bh: 3700, br: 1500 },
    ducks: 5,
    // phái thủy tinh: dùng xong TỜ hoặc chiêu cuối thì hăng trong hang khung, đánh đau hơn hP%, đồng thời rạn trong vo khung, ăn đòn đau hơn vP%
    glass: { hang: 180, hP: 30, vo: 300, vP: 50 },
  },
  {
    key: 'lagrange', name: 'Lagrange', hp: 960, spd: 7,
    W: W(21, 6), E: E(60, 12, { rg: o(2.5) }), D: D(54, 9, { y1: o(6.6) }), JW: JW(30), JE: JE(64),
    dash: { dur: 18, can: 14, len: o(4.4) }, bdash: { dur: 14, len: o(3), inv: 5 }, thr: { rg: o(0.8), d: 78 },
    // Giá trị trung bình. W: trượt theo dây cung rồi chém theo tiếp tuyến. E: nhảy theo cung parabol, ở đỉnh cung thì tiếp tuyến song song với dây cung
    s1: { s: 8, lW: o(3.4), tW: 10, gap: 7, dc: 20, dt: 27, rgW: o(1.1), rgT: o(1.7), sE: 9, lE: o(5), tE: 24, hE: o(3.4), dE: 48, rgE: o(1.4), r: 13, miss: 21, blk: 17, cd: 225 },
    // Nội suy: hai nút cho đường thẳng, ba nút cho parabol. lock: khung chốt nút ở chỗ đối thủ
    s2: { lock: 7, sW: 11, sE: 14, r: 14, cd: 230, vW: 470, vE: 330, dW: 40, dE: 54, up: o(3.2), min: o(2), max: o(11), hsW: 21, hsE: 26, bs: 15, rx: 420, ry: 620, life: 60 },
    // Nhân tử. W: vạch quanh đối thủ, ai ra khỏi thì bị kéo về tâm. E: vạch quanh mình, ai bước vào thì bị đẩy ra
    s3: { lock: 7, s: 13, r: 13, cd: 360, arm: 12, rW: o(2), rE: o(2.5), top: o(4.6), out: o(1.6), lifeW: 105, lifeE: 150, dW: 44, dE: 48, hs: 26, bs: 16, pull: 170, push: 190, max: o(9) },
    // Ba thiên thể. follow: tâm còn bám theo đối thủ bấy nhiêu khung, at: lúc từng thiên thể đập, end: tam giác sập vào tâm
    u: { s: 10, r: 24, follow: 8, v: 130, at: [22, 34, 46], end: 62, rad: o(3), hit: o(1.25), top: o(4.4), d: 38, dEnd: 145 },
    // bốn bình phương: thưởng ở đòn thứ tư, toàn những số phải cần đủ bốn bình phương mới viết được
    four: [15, 23, 28, 31],
  },
  {
    key: 'wangdat', name: 'Wang Đạt', hp: 1020, spd: 8,
    W: W(26, 6), E: E(64, 12, { rg: o(2.3) }), D: D(57, 9, { y1: o(6.2) }), JW: JW(29), JE: JE(60),
    dash: { dur: 18, can: 14, len: o(4.4) }, bdash: { dur: 14, len: o(3), inv: 5 }, thr: { rg: o(0.8), d: 78 },
    // ⇒ ez. W: phóng mũi tên, E: lao theo mũi tên. Trúng thì đối thủ dính chữ ez trong ez khung, đòn kế tiếp đau hơn up%. Trượt thì chữ ez dính ngược vào thầy trong ezS khung
    s1: { s: 11, r: 15, cd: 215, d: 49, v: 430, run: o(13), rx: 620, ry: 620, hs: 22, bs: 15, far: o(4), ez: 300, ezS: 180, up: 40, sE: 9, lE: o(4.6), tE: 13, dE: 56, rgE: o(1.3), rE: 12, miss: 21, blk: 17 },
    // Đề ai chế: tờ đề nằm chờ, ai dẫm vào thì bị giữ chân ngồi giải. Đề sai thì giải lâu hơn, nhưng thầy dẫm cũng dính
    s2: { s: 10, r: 14, cd: 330, xW: o(3), tW: 12, xE: o(7), tE: 24, arm: 16, life: 420, rad: 700, d: 33, hold: 42, holdS: 58 },
    // Chuyên đã đỗ tôi: đảo nút chiêu 1 và chiêu 3 của đối thủ. E thì đổi luôn chỗ đứng của hai người
    s3: { s: 12, sE: 17, a: 4, r: 16, cd: 420, dW: 56, dE: 40, rgW: o(2.6), rgE: o(7), swp: 240, hsW: 25, hsE: 24, bs: 15 },
    // Ối dồi ôi. cut: cắt cảnh, at: lúc ba câu thơ rơi, lock: trước khi rơi bấy nhiêu khung thì thôi đuổi theo, end: câu kết rơi
    u: { s: 8, r: 26, cut: 328, at: [26, 54, 82], lock: 9, v: 230, end: 132, but: 92, half: o(1.9), top: o(4.6), d: 42, hold: 32, dEnd: [160, 140, 125], halfE: o(2.6) },
    wrong: 3,                       // cứ mấy chiêu thì một chiêu sai đề
    fear: { max: 5, near: o(7), hs: 15, kv: 130, up: 30 },   // đối thủ ra chiêu hình cách không quá near là sợ, trúng thì khựng thêm hs khung; chưa thuộc thì trúng hình đau thêm up phần trăm; lần thứ max thì thuộc hết các hình đã gặp và có chiêu thứ tư
    // chiêu hình chép được: 1 tam giác 3-4-5, 2 hình vuông và đường chéo, 3 ba hình vuông, 4 đường thẳng Euler, 5 khối đa diện, 6 đa giác 17 cạnh
    chep: { s: 11, r: 15, cd: 420, min: 120, list: [null,
      { v: 420, d: 60, n: 1, hs: 24, kv: 60, lvy: 470, h: o(3.6) }, { v: 340, d: 58, n: 1, hs: 26, kv: 210, lvy: 0, h: o(3.6) }, { v: 300, d: 30, n: 3, hs: 24, kv: 60, lvy: 0, h: o(4.4) },
      { v: 620, d: 56, n: 1, hs: 27, kv: 90, lvy: 0, h: o(3) }, { v: 260, d: 60, n: 1, hs: 28, kv: 180, lvy: 0, h: o(3.2) }, { v: 300, d: 17, n: 4, hs: 22, kv: 50, lvy: 0, h: o(3.6) }] },
  },
];
export const DUCK = 6;            // nhân vật bí ẩn
// 15 = 9 + 4 + 1 + 1, 23 = 9 + 9 + 4 + 1, 28 = 25 + 1 + 1 + 1, 31 = 25 + 4 + 1 + 1
export const FOUR = { 15: [3, 2, 1, 1], 23: [3, 3, 2, 1], 28: [5, 1, 1, 1], 31: [5, 2, 1, 1] };

export const NCH = CH.length;     // số nhân vật

export const MINES = [[5, 13, 17], [3, 7, 11, 19, 23]];

export const UNI = {
  slip: 40,                 // đang đỡ mà vẫn giữ lùi thì mỗi khung trượt lùi chừng này
  back: 82,                 // đi lùi chậm hơn đi tới (phần trăm)
  chipS: 20, chipU: 30,     // phần trăm còn lại khi chặn chiêu, chặn chiêu cuối
  throwS: 6, throwA: 2, throwR: 24, tech: 8, throwPush: o(3),
  burstCost: 50 * EUNIT(), burstPush: o(5),
  down: 24, rise: 16, wakeInv: 8,
  jugMax: 4, cdBuf: 8,
  jugAt: [0, 0, 1, 3, 4],   // hất lên ở đòn thứ mấy của combo thì đã mất bấy nhiêu lượt nối trên không
  freeze: 40,               // dừng hình khi tung chiêu cuối
  wMax: 2,                  // số đòn W nối nhau tối đa
};
function EUNIT() { return 20; }

// Sự kiện bản đồ ("Bản đồ sống"): mỗi sàn một ý toán học, tác động như nhau lên cả hai người
export const STAGES = [
  { key: 'croton', name: 'Croton', first: 720, every: 1080 },
  { key: 'konigsberg', name: 'Königsberg', first: 780, every: 960 },
  { key: 'gottingen', name: 'Göttingen', first: 700, every: 840 },
  { key: 'paris', name: 'Paris', first: 0, every: 0 },
  { key: 'berlin', name: 'Berlin', first: 640, every: 960 },
  { key: 'toulouse', name: 'Toulouse', first: 660, every: 900 },
  { key: 'torino', name: 'Torino', first: 700, every: 960 },
  { key: 'quannet', name: 'Quán net', first: 700, every: 960 },
];
export const NST = STAGES.length;
export const SV = {
  // Croton: dây đàn dài 24 ô, bấm ở 1/2 được quãng tám, 2/3 quãng năm, 3/4 quãng bốn
  nodes: [[12, 16], [8, 12], [16, 12], [6, 8], [18, 8]], nodeTel: 100, nodeRad: 950,
  // Königsberg: dòng Pregel đẩy cả hai người về một phía
  flowTel: 70, flowDur: 150, flowV: 42,
  // Torino: sàn võng xuống như lòng chảo, kéo cả hai người về đáy (ô chia đôi, một phần tư hoặc ba phần tư sàn)
  wellAt: [6, 12, 18], wellTel: 70, wellDur: 150, wellV: 38,
  // Göttingen: sao băng rơi vào các ô mang số tam giác
  tri: [1, 3, 6, 10, 15, 21], metTel: 75, metD: 40, metRad: 1150,
  // Paris: hai bức tường tiến vào 2, 3, 3,5, 3,75 ô (tổng 2 + 1 + 1/2 + 1/4 + ... hội tụ về 4)
  wallAt: [65, 45, 28, 14], wallTo: [o(2), o(3), o(3.5), o(3.75)], wallV: 40,
  // Berlin: 5 lá thư bỏ vào 4 ngăn, ngăn nào có hai thư trước thì mở quà
  letter: 34, giftT: 300, giftHp: 45, giftRad: o(1.5),
  // Toulouse: ba ngọn đèn thả xuống ba ô, điểm có tổng khoảng cách tới ba đèn nhỏ nhất là ngọn ở giữa
  lampGap: 34, lampTel: 190, lampRad: o(1.25), lampEn: 8,
  // Quán net: tia laser quét ngang sàn, từ đầu này sang đầu kia, mỗi người chỉ dính một lần; nhảy qua hoặc đỡ
  laserTel: 80, laserV: 300, laserD: 34, laserH: 900,
};
