// Tiếng cho từng việc xảy ra trong trận, dùng lại bộ tiếng của game.
import { M } from '../core/const.js';
export function snd(so, sc, S, e) { if (so.s) so.s.tran(() => keu(so, sc, S, e)); }
function keu(so, sc, S, e) {
  if (!so.s || !so.set.sfx) return; const f = so.fx, s = so.s, i = e.i, id = i >= 0 ? S.p[i].ch : 0, ch = id === 7, cam = sc.cam ? sc.cam.x || 0 : 0, P = Math.max(-0.8, Math.min(0.8, (e.x - cam) / 900)) || 0, L = (a, b = 0) => f.lagrange({ a, b }, P);
  try { switch (e.k) {
    case 'go': s.drum('kick', { g: 1 }); s.drum('school', { g: 0.9, rate: 1.1, rev: 0.4 }); s.drum('crash', { g: 0.45 }); for (const q of [196, 294, 392]) s.note('reed', q, { g: 0.12, d: 0.28, rev: 0.4, r: 0.2 }); break;
    case 'kick': if (f.ok('k' + i, 0.05)) { f.whoosh(380, 1500, 0.15, 0.2, P); f.paper(0.1, 0.12, P, 900); } break;
    case 'jump': if (f.ok('j' + i, 0.05)) { f.whoosh(e.a ? 500 : 300, e.a ? 1700 : 1100, 0.16, 0.2, P); if (!e.a) f.paper(0.12, 0.07, P, 1700); } break;
    case 'land': if (e.a > 9 && f.ok('l' + i, 0.09)) { f.thump(110, 46, 0.09, Math.min(0.5, e.a * 0.02), P); f.paper(0.1, 0.08, P, 1300); } break;
    case 'wall': if (f.ok('w' + i, 0.12)) { f.thump(120, 38, 0.16, Math.min(0.9, e.a * 0.045), P); f.slap(800, 0.1, 0.35, P); } break;
    case 'swing': f.whoosh(700 + 500 * (1 - e.a), 2300, 0.13 + e.a * 0.08, 0.32 + e.a * 0.3, P); break;
    case 'charge': f.ping(ch ? 740 : 587, 0.12, P); break;
    case 'hypo': f.whoosh(400, 3200, 0.24, 0.6, P); f.harp(293.7, 0.3, P); f.harp(587.3, 0.26, P, { t: s.c.currentTime + 0.06 }); break;
    case 'chord': L(4); break;
    case 'cast': if (id && !ch) { if (id === 6) { if (e.a === 1) (so.hq ||= [])[i] = s.clip('nooo', { g: 0.62, pan: P, rev: 0.25 }); break; } if (id === 5) { if (e.a === 1) { f.ping(1760, 0.2, P); f.whoosh(900, 4200, 0.12, 0.4, P); s.drum('tek', { g: 0.3, rate: 1.7, pan: P }); } else if (e.a === 2) { f.whoosh(500, 2600, 0.3, 0.4, P); f.harp(587, 0.24, P); } else f.fermat({ a: 7 }, P); break; } f.cast(null, id, M.S1 + e.a - 1, 0, P); break; }
      if (e.a === 2) { if (ch) L(3); else f.arp('lyre', [293.7, 440, 587.3], 0.03, 0.34, P); } else if (e.a === 3 && ch) L(7, 0); break;
    case 'ring': L(7, e.a ? 1 : 0); break;
    case 'ghost': if (id) { f.fermat({ a: 7 }, P); f.paper(0.2, 0.14, P); break; } f.whoosh(e.a ? 300 : 2600, e.a ? 2800 : 300, 0.2, 0.4, P); f.ping(e.a ? 830.6 : 587.3, 0.16, P); break;
    case 'bounce': f.harp(e.a ? 440 : 587.3, 0.26, P); break;
    case 'pop': f.slap(1500, 0.07, 0.3, P); f.ping(880, 0.14, P); break;
    case 'ult': so.s.duckG.gain.setTargetAtTime(0.35, s.c.currentTime, 0.03); so.s.duckG.gain.setTargetAtTime(1, s.c.currentTime + 0.9, 0.3); if (ch) L(8); else if (id) { f.boomy(0.8, 0); s.drum('school', { g: 0.8, rate: 0.7, rev: 0.4 }); if (id === 6) (so.hq ||= [])[i] = s.clip('son', { g: 0.8, rev: 0.4 }); else f.arp(['lyre', 'reed', 'bell', 'lyre', 'reed', 'lyre'][id], [[0], [262, 330, 392, 523, 659, 784, 1046], [196, 294, 392, 587], [131, 131, 262], [294, 330, 392, 440, 587], [277, 415, 554, 831]][id], 0.06, 0.32, 0); } else { f.boomy(0.7, 0); f.arp('lyre', [293.7, 440, 587.3, 880], 0.07, 0.4, P); } break;
    case 'slam': f.boomy(0.75 + e.b * 0.12, P); f.thump(150 - e.b * 22, 32, 0.34, 0.8, P); f.slap(900, 0.12, 0.5, P); s.drum('crash', { g: 0.2 + e.b * 0.12, rate: 1.1 - e.b * 0.1, pan: P }); break;
    case 'nova': L(10); break;
    case 'block': f.slap(2200, 0.06, 0.3, P); s.drum('wood', { g: 0.4, rate: 0.8, pan: P }); break;
    case 'hit': { const k = Math.min(1, e.a / 2.2), by = S.p[1 - i].ch === 7; if (e.a < 0.45 && !f.ok('h' + i, 0.06)) break; f.slap(1900 - 700 * k, 0.07 + 0.06 * k, 0.4 + 0.4 * k, P); f.thump(170 - 40 * k, 44, 0.1 + 0.12 * k, 0.4 + 0.5 * k, P); if (e.a >= 0.9) f.boomy(0.3 + 0.5 * k, P); if (by) f.ping(740 + 370 * k, 0.12, P); else f.harp(440 + 147 * k, 0.12, P); break; }
    case 'dip': case 'leap': case 'fall': f.whoosh(1400, 120, 0.7, 0.6, P); if (S.mi === 0 || S.mi === 4) { f.slap(700, 0.4, 0.8, P, 0.4); f.thump(90, 30, 0.4, 0.8, P); } break;
    case 'ko': if (so.hq) { for (const h of so.hq) if (h) h(0.4); so.hq = null; } s.drum('kick', { g: 1, rate: 0.7 }); s.drum('school', { g: 1, rate: 0.62, rev: 0.6 }); s.drum('crash', { g: 0.6, rev: 0.5 }); s.tone({ f: 200, f1: 32, d: 0.9, g: 0.6 }); s.note('gong', 73.4, { t: s.c.currentTime + 0.12, g: 0.5, rev: 0.5 }); break;
    case 'end': if (i >= 0) f.fanfare(id, 0); break;
    // sáu nhân vật còn lại
    case 'rise': if (e.a === 2) { f.ping(523, 0.2, P); f.whoosh(500, 1800, 0.2, 0.26, P); } else { f.boomy(0.55, P); f.thump(120, 46, 0.24, 0.6, P); s.drum(e.a ? 'wood' : 'dum', { g: 0.5, rate: 0.7, pan: P }); } break;
    case 'brk': f.slap(700, 0.16, 0.5, P); s.drum('wood', { g: 0.5, rate: 0.6, pan: P }); f.paper(0.3, 0.2, P); break;
    case 'chip': if (f.ok('c' + i, 0.08)) s.drum('wood', { g: 0.4, rate: 1.1, pan: P }); break;
    case 'sink': f.whoosh(900, 250, 0.2, 0.2, P); break;
    case 'puff': f.paper(0.18, 0.12, P); if (id === 4) f.flap(P, 4); break;
    case 'swap': f.whoosh(400, 3200, 0.2, 0.5, P); f.arp('lyre', [262, 392, 262], 0.06, 0.26, P); break;
    case 'set': s.drum('tek', { g: 0.4, rate: 1.2, pan: P }); f.ping(880, 0.1, P); break;
    case 'spark': f.ping(1480, 0.18, P); f.harp(880, 0.16, P); break;
    case 'burst': f.boomy(0.4 + 0.12 * e.b, P); f.arp('lyre', [330, 440, 659], 0.03, 0.26, P); break;
    case 'boom': f.boomy(0.9, P); f.thump(150, 34, 0.32, 0.8, P); s.drum('crash', { g: 0.35, pan: P }); break;
    case 'hush': if (so.hq && so.hq[i]) { so.hq[i](0.15); so.hq[i] = null; } break;   // nín giữa chừng thì tiếng cũng tắt
    case 'may': s.clip('may', { g: 0.95, pan: P, rev: 0.3 }); break;
    case 'to': s.clip('to', { g: 1.15, pan: P * 0.5, rev: 0.5 }); break;
    case 'dam': f.boomy(1, P); s.clip('crash', { g: 0.7, pan: P, rate: 0.6 }); s.drum('dum', { g: 0.9, rate: 0.55, pan: P }); break;
    case 'yell': if (e.a === 12 && so.hq && so.hq[i]) { so.hq[i](0.5); so.hq[i] = null; } if (e.a === 0 || e.a === 12) { f.boomy(0.6, P); s.nz({ b: s.pink, f: 900, f1: 200, q: 0.6, d: 0.4, g: 0.5, pan: P }); } break;
    case 'honk': f.duck({ a: 3 }, P); break;
    case 'flash': f.duck({ a: 9 }, P); break;
    case 'quack': f.duck({ a: 11, b: e.a % 5 }, P); break;
    case 'son': f.boomy(1, P); s.clip('crash', { g: 0.7, rate: 0.75 }); f.duck({ a: 15 }, P); break;
    case 'ke': f.whoosh(700, 2600, 0.12, 0.3, P); f.harp([784, 1175], 0.22, P); break;
    case 'coo': f.boomy(0.5 + 0.12 * e.a, P); f.harp([330, 415, 494][e.a], 0.34, P); f.slap(900, 0.09, 0.5, P); break;
    case 'beam': f.boomy(1, P); f.whoosh(500, 5200, 0.9, 0.55, P); s.drum('crash', { g: 0.45, pan: P }); break;
    case 'lock': if (e.a) { f.whoosh(300, 2400, 0.3, 0.5, P); s.drum('school', { g: 0.5, pan: P }); } else f.whoosh(1600, 300, 0.3, 0.3, P); break;
    case 'ubeat': if (e.b) { f.boomy(0.35 + 0.05 * Math.min(8, e.a), P); f.harp([294, 330, 392, 440, 523, 587, 659, 784][e.a & 7], 0.34, P); f.slap(1300, 0.07, 0.4, P); } break;
    case 'ufin': if (e.b) { f.boomy(1, 0); s.nz({ f: 260, f1: 5600, q: 0.5, a: 0.02, d: 0.5, g: 0.5 }); s.drum('crash', { g: 0.7, rate: 0.85, rev: 0.5 }); s.note('gong', 98, { g: 0.5, rev: 0.4 }); const q = [0, [294, 440, 587, 740], [392, 494, 587, 784], [196, 294, 392, 392], [330, 415, 494, 659, 831], [440, 587, 880, 1175], [523, 659, 784, 1047]][S.p[e.i].ch] || []; q.forEach((z, j) => setTimeout(() => f.harp(z, 0.42, P), 70 * j)); } break;
    default: break;
  } } catch (x) { console.error(x); }
}
