// CHỈ DÙNG CHO BẢN XEM THỬ: cảnh đấu vẽ đơn giản bằng canvas 2D
import { C2, Figure } from './c2d.js';
const P = () => { const f = function () {}; return new Proxy(f, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k in t ? t[k] : (t[k] = P())), set: (t, k, v) => { t[k] = v; return true; }, apply: () => 0 }); };
export class Scene {
  constructor(cv) { this.cv = cv; this.g2 = new C2(cv.getContext('2d')); this.hud = { reset() {} }; this.fx = P(); this.cam = P(); this.fig = [{ x: 0, y: 0 }, { x: 0, y: 0 }]; this.bg = new Image(); }
  setOptions() {} resize(w, h, d) { this.cv.width = w * d; this.cv.height = h * d; this.w = w; this.h = h; this.d = d; } reset() {} st() { return {}; }
  load(a, b, s) { this.F = [new Figure(a, 0, 2), new Figure(b, a === b ? 1 : 0, 2)]; this.bg.src = 'img/stage' + Math.min(5, s) + '.webp'; }
  update() {} render(g) { this.paint(g); }
  paint(g) { const c = this.cv.getContext('2d'), W = this.cv.width, H = this.cv.height, k = H / 720; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#d8cdb4'; c.fillRect(0, 0, W, H); if (this.bg.naturalWidth) { const z = Math.max(W / this.bg.naturalWidth, H / this.bg.naturalHeight); c.drawImage(this.bg, 0, 0, this.bg.naturalWidth * z, this.bg.naturalHeight * z); }
    const mid = (g.p[0].x + g.p[1].x) / 40; for (let i = 1; i >= 0; i--) { const p = g.p[i], f = this.fig[i]; f.x = p.x / 20; f.y = p.y / 20; Object.assign(this.F[i].p, { st: p.st, mv: p.mv, mf: p.mf, sf: p.sf, wc: p.wc, mvv: p.mvv }); const F = this.F[i], u = F.update; F.len = 1e9; F.f = p.mf; F.update(1); void u; this.g2.cam(k, W / 2, 560 * k); F.draw(this.g2, f.x - mid, -f.y, p.face, 1); } }
}
