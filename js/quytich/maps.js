// Sàn đấu: bệ chính rộng ở giữa, bệ rời hai bên có khe rơi, bệ mỏng cũng đặc: đội đầu lên là bị chặn, muốn lên thì vòng ra mép, bệ di chuyển.
import { sn, cs } from './phys.js';
// kind: main (dày, đặc), side, float (mỏng, có lò xo), lift (lên xuống), orbit (chạy vòng), step (bậc thấp)
// sea: mặt nước (hay mây) của map có khe rơi; up: các khe trống để bật người rơi nước lên, [x, trôi về phía nào]
export const MAPS = [
  { name: 'Đền Croton', art: 0, kill: 860, wall: 2000, sea: 470, up: [[945, -1], [1640, -1]], spawn: [-520, 520], P: [
    { k: 'main', x: 0, y: 0, w: 1700, h: 130 }, { k: 'side', x: -1290, y: -40, w: 500, h: 110 }, { k: 'side', x: 1290, y: -40, w: 500, h: 110 },
    { k: 'step', x: 0, y: -58, w: 440, h: 58, slab: 1 },
    { k: 'lift', x: 0, y: -620, w: 400, h: 36, slab: 1, amp: 105, per: 460 }, { k: 'float', x: -740, y: -400, w: 330, h: 36, slab: 1 }, { k: 'float', x: 740, y: -400, w: 330, h: 36, slab: 1 }] },
  { name: 'Vòng quỹ đạo', art: 1, kill: 980, wall: 1950, sea: 560, up: [[745, 1], [1615, -1]], spawn: [-930, 930], P: [
    { k: 'side', x: -1175, y: 0, w: 680, h: 120 }, { k: 'side', x: 1175, y: 0, w: 680, h: 120 },
    ...[0, 1, 2, 3, 4].map((i) => ({ k: 'orbit', x: 0, y: -20, w: 350, h: 38, slab: 1, i, n: 5, rx: 480, ry: 330, per: 1500 }))] },
  // đất liền: hai đầu là tường, bị đánh văng vào thì dội lại, không có chỗ rơi. Bệ cao và bàn áp sát tường, không chừa khe hẹp để lọt vào
  { name: 'Đài thiên văn', art: 2, edge: 1600, kill: 3000, wall: 1660, spawn: [-400, 400], P: [
    { k: 'ground', x: 0, y: 0, w: 5600, h: 900 }, { k: 'dais', x: 0, y: -56, w: 540, h: 56 }, { k: 'dais2', x: 0, y: -112, w: 290, h: 56 },
    { k: 'block', x: -800, y: -180, w: 330, h: 180 }, { k: 'block', x: 800, y: -180, w: 330, h: 180 }, { k: 'high', x: -1460, y: -340, w: 280, h: 340 }, { k: 'high', x: 1460, y: -340, w: 280, h: 340 },
    { k: 'balc', x: -350, y: -470, w: 330, h: 36, slab: 1 }, { k: 'balc', x: 350, y: -470, w: 330, h: 36, slab: 1 }, { k: 'lift', x: 0, y: -870, w: 330, h: 36, slab: 1, amp: 90, per: 460 }] },
  { name: 'Quảng trường phẳng', art: 3, edge: 1300, kill: 3000, wall: 1360, spawn: [-330, 330], P: [{ k: 'ground', x: 0, y: 0, w: 5600, h: 900 }] },
  { name: 'Bảy cây cầu', art: 4, kill: 760, wall: 2000, sea: 400, up: [[340, -1], [1060, -1], [1790, -1]], spawn: [-700, 700], P: [
    { k: 'span', x: 0, y: -40, w: 500, h: 90 }, { k: 'span', x: -700, y: 0, w: 540, h: 90 }, { k: 'span', x: 700, y: 0, w: 540, h: 90 }, { k: 'span', x: -1420, y: -40, w: 540, h: 90 }, { k: 'span', x: 1420, y: -40, w: 540, h: 90 },
    { k: 'lift', x: -340, y: -520, w: 310, h: 36, slab: 1, amp: 80, per: 380 }, { k: 'lift', x: 340, y: -520, w: 310, h: 36, slab: 1, amp: -80, per: 380 }] },
  { name: 'Thư viện Berlin', art: 5, edge: 1600, kill: 3000, wall: 1660, spawn: [-300, 300], P: [
    { k: 'ground', x: 0, y: 0, w: 5600, h: 900 }, { k: 'desk', x: -1405, y: -140, w: 390, h: 140 }, { k: 'desk', x: 1405, y: -140, w: 390, h: 140 },
    { k: 'shelf', x: -640, y: -380, w: 490, h: 36, slab: 1 }, { k: 'shelf', x: 640, y: -380, w: 490, h: 36, slab: 1 }, { k: 'shelf', x: -720, y: -790, w: 400, h: 36, slab: 1 }, { k: 'shelf', x: 720, y: -790, w: 400, h: 36, slab: 1 },
    { k: 'lift', x: 0, y: -580, w: 360, h: 36, slab: 1, amp: 130, per: 560 }] },
];
export function plats(map, t, st) {
  return map.P.map((p, i) => {
    let x = p.x, y = p.y, X = x, Y = y; const f = (T) => { if (p.k === 'lift') return [p.x, p.y + p.amp * sn(T / p.per * 6.283185307)]; if (p.k === 'orbit') { const a = T / p.per * 6.283185307 + p.i * 6.283185307 / p.n; return [p.x + cs(a) * p.rx, p.y + sn(a) * p.ry]; } return [p.x, p.y]; };
    [x, y] = f(t); [X, Y] = f(t + 1); const d = st[i]; return { k: p.k, i, w: p.w, h: p.h, slab: p.slab || 0, x: X, y: Y + d.y, vx: X - x, vy: Y - y + d.v };
  });
}
