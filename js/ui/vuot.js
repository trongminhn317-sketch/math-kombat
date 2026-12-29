// Băng thẻ vuốt ngang như vòng quay: thả tay thì trôi tiếp theo đà, chậm dần rồi dừng đúng giữa một thẻ, không bao giờ quay ngược lại.
// Dùng được ngón tay, chuột, lăn chuột hoặc phím mũi tên. Qua thẻ cuối là tới thẻ đầu, không có chỗ nào bị chặn.
// Tự tính theo toạ độ của game (app.local) nên điện thoại cầm dọc, hình bị xoay, vẫn vuốt đúng chiều.
import { h } from './dom.js';

const TAU = 330, sg = Math.sign;   // đà tắt dần theo (1 - t/T)^4: vận tốc lúc thả tay giữ nguyên rồi giảm mượt về 0, có điểm dừng hẳn
// o.pick(i): thẻ i đã dừng ở giữa. o.key: di chuyển bằng phím cũng tính là chọn
export function vuot(app, kids, o = {}) {
  const el = h('div.vuot', { cls: o.cls || '' }, kids), V = { el, at: -1 }, N = kids.length; let d = null, x = 0, raf = 0, mv = null, pend = -1, skip = 0, tapAt = -1e9, wh = 0, P = [], T = 1, W0 = 0;
  const pos = (i) => kids[i].offsetLeft + kids[i].offsetWidth / 2 - el.clientWidth / 2, measure = () => { P = kids.map((_, i) => pos(i)); T = N > 1 ? (P[1] - P[0]) * N : 1; W0 = el.clientWidth; };
  const same = (i, v) => P[i] + Math.round((v - P[i]) / T) * T, near = (v) => (((Math.round((v - P[0]) / (T / N)) % N) + N) % N);
  const mark = (i) => { if (V.gi === i) return 0; V.gi = i; kids.forEach((k, j) => k.classList.toggle('gi', j === i)); return 1; };
  const put = (v) => { x = v; if (el.scrollLeft) el.scrollLeft = 0; for (let i = 0; i < N; i++) kids[i].style.translate = (same(i, v) - v - P[i]).toFixed(2) + 'px'; };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; mv = null; }, fire = () => { if (pend < 0) return; const i = pend; pend = -1; mark(i); if (o.pick) o.pick(i); };
  const step = (t) => { const m = mv, r = Math.max(0, 1 - Math.max(0, t - m.t) / (4 * m.tau)), q = m.D * r * r * r * r, a = Math.abs(q); put(m.a - q); if (m.fl && mark(near(x))) app.snd.ui('tick'); raf = requestAnimationFrame(step); if (r === 0) { put(m.a); stop(); fire(); } else if (a < 1.5) fire(); };
  const run = (a, tau, fl) => { stop(); mv = { a, D: a - x, tau, fl, t: performance.now() }; raf = requestAnimationFrame(step); };
  V.fix = () => { if (V.at >= 0 && !d && !raf && el.clientWidth) { measure(); put(same(V.at, x)); } };
  V.go = (i, now) => { if (i < 0 || i >= N || d || (i === V.at && raf)) return; V.at = i; pend = -1; mark(i); if (!el.clientWidth) return; if (el.clientWidth !== W0) measure(); if (now) { stop(); put(same(i, x)); } else run(same(i, x), 90); };
  const sel = (i) => { const n = i !== V.at; V.go(i); if (n && o.pick) o.pick(i); };
  // thả tay: đi thêm v * TAU rồi làm tròn tới thẻ gần nhất, luôn theo đúng chiều đang vuốt
  const fling = (v) => { const u = T / N, far = N * u * 1.5; let a = P[0] + Math.round((x + Math.max(-far, Math.min(far, v * TAU)) - P[0]) / u) * u; const fast = Math.abs(v) > 0.12; if (fast && sg(a - x) !== sg(v)) a += sg(v) * u; const i = near(a); if (i !== V.at) pend = i; V.at = i; run(a, fast ? Math.max(110, Math.min(430, Math.abs((a - x) / v))) : 120, 1); };
  el.addEventListener('pointerdown', (e) => { if (d || e.button > 0) return; tapAt = performance.now(); const [X] = app.local(e.clientX, e.clientY), hold = raf && mv.fl && Math.abs(mv.a - x) > T / N * 0.25; if (hold) { stop(); if (pend < 0) pend = V.at; } d = { id: e.pointerId, X, s: x, on: 0, hold, L: [[e.timeStamp, X]] }; });
  el.addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return; if (e.pointerType === 'mouse' && !e.buttons) { end(e); return; } const [X] = app.local(e.clientX, e.clientY); d.L.push([e.timeStamp, X]); while (d.L.length > 2 && e.timeStamp - d.L[0][0] > 90) d.L.shift();
    if (!d.on) { if (Math.abs(X - d.X) < (d.hold ? 2 : 7)) return; d.on = 1; d.X = X; stop(); d.s = x; el.classList.add('keo'); try { el.setPointerCapture(d.id); } catch (_) { /* đã nhả */ } } put(d.s - (X - d.X)); if (mark(near(x))) app.snd.ui('tick');
  });
  function end(e) { if (!d || e.pointerId !== d.id) return; const q = d, L = q.L, a = L[0], b = L[L.length - 1]; d = null; if (!q.on && !q.hold) return; el.classList.remove('keo'); skip = performance.now(); fling(q.on && b[0] - a[0] > 4 && e.timeStamp - b[0] < 70 ? (a[1] - b[1]) / (b[0] - a[0]) : 0); }
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', (e) => { if (e.target === el) end(e); }); /* thẻ con nhả ngón cho băng giữ thì chưa phải thả tay */ el.addEventListener('pointerleave', (e) => { if (d && !d.on) end(e); });
  el.addEventListener('click', (e) => { if (performance.now() - skip < 60) { e.stopPropagation(); e.preventDefault(); } }, true); el.addEventListener('dragstart', (e) => e.preventDefault()); el.addEventListener('scroll', () => { if (el.scrollLeft) el.scrollLeft = 0; });
  // còn đang trôi mà bấm nút khác thì tính luôn thẻ sắp dừng
  const now = (e) => { if (!el.isConnected) { if (W0) window.removeEventListener('pointerdown', now, true); return; } if (pend >= 0 && !el.contains(e.target)) { put(mv ? mv.a : x); stop(); fire(); } }; window.addEventListener('pointerdown', now, true);
  // đang kéo thì không cho trình duyệt coi là cuộn trang, nếu không nó nuốt mất cú chạm kế tiếp
  el.addEventListener('touchmove', (e) => { if (d && d.on && e.cancelable) e.preventDefault(); }, { passive: false });
  el.addEventListener('focusin', (e) => { if (d || performance.now() - tapAt < 700) return; const i = kids.indexOf(e.target); if (i >= 0) (o.key ? sel : V.go)(i); });
  el.addEventListener('wheel', (e) => { e.preventDefault(); const t = performance.now(), v = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(v) < 4 || t - wh < 160) return; wh = t; sel((V.at + sg(v) + N) % N); }, { passive: false });
  if (window.ResizeObserver) new ResizeObserver(() => { if (el.clientWidth && el.clientWidth !== W0 && V.at >= 0 && !d) { stop(); measure(); put(same(V.at, x)); fire(); } }).observe(el); return V;
}
