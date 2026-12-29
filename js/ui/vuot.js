// Băng thẻ vuốt ngang: kéo bằng ngón tay hay chuột, lăn chuột, hoặc phím mũi tên. Thả tay thì thẻ gần giữa nhất được chọn.
// Băng chạy vòng tròn: qua thẻ cuối là tới thẻ đầu, không có chỗ nào bị chặn lại.
// Tự tính theo toạ độ của game (app.local) nên điện thoại cầm dọc, hình bị xoay, vẫn vuốt đúng chiều.
import { h } from './dom.js';

// o.pick(i): vừa vuốt tới thẻ i. o.key: di chuyển bằng phím cũng tính là chọn
export function vuot(app, kids, o = {}) {
  const el = h('div.vuot', { cls: o.cls || '' }, kids), V = { el, at: -1 }; let d = null, x = 0, aim = 0, raf = 0, last = 0, skip = 0, tapAt = -1e9, wh = 0;
  const pos = (i) => kids[i].offsetLeft + kids[i].offsetWidth / 2 - el.clientWidth / 2, N = kids.length; let P = [], T = 1;
  const measure = () => { P = kids.map((_, i) => pos(i)); T = N > 1 ? (P[1] - P[0]) * N : 1; }, same = (i, v) => P[i] + Math.round((v - P[i]) / T) * T, near = (v) => { let b = 0, m = 1e9; for (let i = 0; i < N; i++) { const q = Math.abs(same(i, v) - v); if (q < m) { m = q; b = i; } } return b; };
  const mark = (i) => { if (V.gi === i) return 0; V.gi = i; kids.forEach((k, j) => k.classList.toggle('gi', j === i)); return 1; }, put = (v) => { x = v; if (el.scrollLeft) el.scrollLeft = 0; for (let i = 0; i < N; i++) kids[i].style.translate = (same(i, v) - v - P[i]).toFixed(2) + 'px'; };
  const step = (t) => { const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; const g = aim - x; if (Math.abs(g) < 0.6) { put(aim); raf = 0; return; } put(x + g * (1 - Math.exp(-dt * 13))); raf = requestAnimationFrame(step); };
  V.fix = () => { if (V.at >= 0 && !d && el.clientWidth) { measure(); aim = same(V.at, x); if (!raf) put(aim); } };
  V.go = (i, now) => { if (i < 0 || i >= N || d) return; V.at = i; mark(i); if (!el.clientWidth) return; if (!P.length || P[0] !== pos(0)) measure(); aim = same(i, x); if (now) { cancelAnimationFrame(raf); raf = 0; put(aim); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const sel = (i) => { const n = i !== V.at; V.go(i); if (n && o.pick) o.pick(i); };
  el.addEventListener('pointerdown', (e) => { if (d || e.button > 0) return; tapAt = performance.now(); const [X] = app.local(e.clientX, e.clientY); d = { id: e.pointerId, X, s: x, on: 0, v: 0, lx: X, lt: tapAt }; });
  el.addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return; if (e.pointerType === 'mouse' && !e.buttons) { end(e); return; } const [X] = app.local(e.clientX, e.clientY), t = performance.now(); if (!d.on) { if (Math.abs(X - d.X) < 8) return; d.on = 1; d.X = X; d.s = x; cancelAnimationFrame(raf); raf = 0; el.classList.add('keo'); try { el.setPointerCapture(d.id); } catch (_) { /* đã nhả */ } }
    const k = Math.max(1, t - d.lt); d.v = d.v * 0.6 + ((d.lx - X) / k) * 0.4; d.lx = X; d.lt = t; put(d.s - (X - d.X)); if (mark(near(x))) app.snd.ui('tick');
  });
  function end(e) { if (!d || e.pointerId !== d.id) return; const q = d; d = null; if (!q.on) return; el.classList.remove('keo'); skip = performance.now(); if (skip - q.lt > 90) q.v = 0; sel(near(x + q.v * 170)); }
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', (e) => { if (e.target === el) end(e); }); /* thẻ con nhả ngón cho băng giữ thì chưa phải thả tay */ el.addEventListener('pointerleave', (e) => { if (d && !d.on) end(e); });
  el.addEventListener('click', (e) => { if (performance.now() - skip < 60) { e.stopPropagation(); e.preventDefault(); } }, true); el.addEventListener('dragstart', (e) => e.preventDefault());
  el.addEventListener('focusin', (e) => { if (d || performance.now() - tapAt < 700) return; const i = kids.indexOf(e.target); if (i >= 0) (o.key ? sel : V.go)(i); });
  el.addEventListener('wheel', (e) => { e.preventDefault(); const t = performance.now(), v = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(v) < 4 || t - wh < 160) return; wh = t; sel((V.at + Math.sign(v) + N) % N); }, { passive: false });
  el.addEventListener('scroll', () => { if (el.scrollLeft) el.scrollLeft = 0; });
  let W0 = 0; if (window.ResizeObserver) new ResizeObserver(() => { if (el.clientWidth && el.clientWidth !== W0 && V.at >= 0 && !d) { W0 = el.clientWidth; measure(); cancelAnimationFrame(raf); raf = 0; put((aim = pos(V.at))); } }).observe(el); return V;
}
