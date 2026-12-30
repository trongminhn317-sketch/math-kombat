// Sàn đấu: bệ chính rộng ở giữa, bệ rời hai bên có khe rơi, bệ mỏng cũng đặc: đội đầu lên là bị chặn, muốn lên thì vòng ra mép, bệ di chuyển.
import { sn, cs } from './phys.js';
// kind: main (dày, đặc), side, float (mỏng, có lò xo), lift (lên xuống), orbit (chạy vòng), step (bậc thấp)
export const MAPS = [
  { name: 'Đền Croton', art: 0, kill: 860, wall: 1850, spawn: [-480, 480], P: [
    { k: 'main', x: 0, y: 0, w: 1500, h: 130 }, { k: 'side', x: -1130, y: -40, w: 420, h: 110 }, { k: 'side', x: 1130, y: -40, w: 420, h: 110 },
    { k: 'step', x: 0, y: -58, w: 380, h: 58, slab: 1 },
    { k: 'lift', x: 0, y: -600, w: 330, h: 30, slab: 1, amp: 105, per: 460 }, { k: 'float', x: -660, y: -390, w: 270, h: 30, slab: 1 }, { k: 'float', x: 660, y: -390, w: 270, h: 30, slab: 1 }] },
  { name: 'Vòng quỹ đạo', art: 1, kill: 980, wall: 1700, spawn: [-830, 830], P: [
    { k: 'side', x: -830, y: 0, w: 600, h: 120 }, { k: 'side', x: 830, y: 0, w: 600, h: 120 },
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ k: 'orbit', x: 0, y: -20, w: 300, h: 32, slab: 1, i, rx: 380, ry: 280, per: 1500 }))] },
  // đất liền: hai đầu là tường, bị đánh văng vào thì dội lại, không có chỗ rơi
  { name: 'Đài thiên văn', art: 2, edge: 1480, kill: 3000, wall: 1540, spawn: [-330, 330], P: [
    { k: 'ground', x: 0, y: 0, w: 5600, h: 900 }, { k: 'dais', x: 0, y: -56, w: 460, h: 56 }, { k: 'dais2', x: 0, y: -112, w: 240, h: 56 },
    { k: 'block', x: -700, y: -170, w: 280, h: 170 }, { k: 'block', x: 700, y: -170, w: 280, h: 170 }, { k: 'high', x: -1240, y: -330, w: 230, h: 330 }, { k: 'high', x: 1240, y: -330, w: 230, h: 330 },
    { k: 'balc', x: -350, y: -420, w: 280, h: 30, slab: 1 }, { k: 'balc', x: 350, y: -420, w: 280, h: 30, slab: 1 }, { k: 'lift', x: 0, y: -760, w: 280, h: 30, slab: 1, amp: 90, per: 460 }] },
  { name: 'Quảng trường phẳng', art: 3, edge: 1300, kill: 3000, wall: 1360, spawn: [-330, 330], P: [{ k: 'ground', x: 0, y: 0, w: 5600, h: 900 }] },
  { name: 'Bảy cây cầu', art: 4, kill: 760, wall: 1720, spawn: [-590, 590], P: [
    { k: 'span', x: 0, y: -40, w: 430, h: 84 }, { k: 'span', x: -590, y: 0, w: 470, h: 84 }, { k: 'span', x: 590, y: 0, w: 470, h: 84 }, { k: 'span', x: -1200, y: -40, w: 470, h: 84 }, { k: 'span', x: 1200, y: -40, w: 470, h: 84 },
    { k: 'lift', x: -300, y: -480, w: 250, h: 30, slab: 1, amp: 80, per: 380 }, { k: 'lift', x: 300, y: -480, w: 250, h: 30, slab: 1, amp: -80, per: 380 }] },
  { name: 'Thư viện Berlin', art: 5, edge: 1480, kill: 3000, wall: 1540, spawn: [-300, 300], P: [
    { k: 'ground', x: 0, y: 0, w: 5600, h: 900 }, { k: 'desk', x: -1130, y: -130, w: 330, h: 130 }, { k: 'desk', x: 1130, y: -130, w: 330, h: 130 },
    { k: 'shelf', x: -620, y: -370, w: 420, h: 30, slab: 1 }, { k: 'shelf', x: 620, y: -370, w: 420, h: 30, slab: 1 }, { k: 'shelf', x: -700, y: -760, w: 340, h: 30, slab: 1 }, { k: 'shelf', x: 700, y: -760, w: 340, h: 30, slab: 1 },
    { k: 'lift', x: 0, y: -560, w: 300, h: 30, slab: 1, amp: 130, per: 560 }] },
];
export function plats(map, t, st) {
  return map.P.map((p, i) => {
    let x = p.x, y = p.y, X = x, Y = y; const f = (T) => { if (p.k === 'lift') return [p.x, p.y + p.amp * sn(T / p.per * 6.283185307)]; if (p.k === 'orbit') { const a = T / p.per * 6.283185307 + p.i * 1.0471975512; return [p.x + cs(a) * p.rx, p.y + sn(a) * p.ry]; } return [p.x, p.y]; };
    [x, y] = f(t); [X, Y] = f(t + 1); const d = st[i]; return { k: p.k, i, w: p.w, h: p.h, slab: p.slab || 0, x: X, y: Y + d.y, vx: X - x, vy: Y - y + d.v };
  });
}
