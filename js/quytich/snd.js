// Tiếng cho từng việc xảy ra trong trận, dùng lại bộ tiếng của game.
export function snd(so, sc, S, e) {
  if (!so.s || !so.set.sfx) return; const f = so.fx, s = so.s, i = e.i, ch = i >= 0 ? S.p[i].ch : 0, cam = sc.cam ? sc.cam.x || 0 : 0, P = Math.max(-0.8, Math.min(0.8, (e.x - cam) / 900)) || 0, L = (a, b = 0) => f.lagrange({ a, b }, P);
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
    case 'cast': if (e.a === 2) { if (ch) L(3); else f.arp('lyre', [293.7, 440, 587.3], 0.03, 0.34, P); } else if (e.a === 3 && ch) L(7, 0); break;
    case 'ring': L(7, e.a ? 1 : 0); break;
    case 'ghost': f.whoosh(e.a ? 300 : 2600, e.a ? 2800 : 300, 0.2, 0.4, P); f.ping(e.a ? 830.6 : 587.3, 0.16, P); break;
    case 'bounce': f.harp(e.a ? 440 : 587.3, 0.26, P); break;
    case 'pop': f.slap(1500, 0.07, 0.3, P); f.ping(880, 0.14, P); break;
    case 'ult': so.s.duckG.gain.setTargetAtTime(0.35, s.c.currentTime, 0.03); so.s.duckG.gain.setTargetAtTime(1, s.c.currentTime + 0.9, 0.3); if (ch) L(8); else { f.boomy(0.7, 0); f.arp('lyre', [293.7, 440, 587.3, 880], 0.07, 0.4, P); } break;
    case 'slam': f.boomy(0.75 + e.b * 0.12, P); f.thump(150 - e.b * 22, 32, 0.34, 0.8, P); f.slap(900, 0.12, 0.5, P); s.drum('crash', { g: 0.2 + e.b * 0.12, rate: 1.1 - e.b * 0.1, pan: P }); break;
    case 'nova': L(10); break;
    case 'block': f.slap(2200, 0.06, 0.3, P); s.drum('wood', { g: 0.4, rate: 0.8, pan: P }); break;
    case 'hit': { const k = Math.min(1, e.a / 2.2), by = S.p[1 - i].ch; if (e.a < 0.45 && !f.ok('h' + i, 0.06)) break; f.slap(1900 - 700 * k, 0.07 + 0.06 * k, 0.4 + 0.4 * k, P); f.thump(170 - 40 * k, 44, 0.1 + 0.12 * k, 0.4 + 0.5 * k, P); if (e.a >= 0.9) f.boomy(0.3 + 0.5 * k, P); if (by) f.ping(740 + 370 * k, 0.12, P); else f.harp(440 + 147 * k, 0.12, P); break; }
    case 'dip': case 'rise': case 'fall': f.whoosh(1400, 120, 0.7, 0.6, P); if (S.mi === 0 || S.mi === 4) { f.slap(700, 0.4, 0.8, P, 0.4); f.thump(90, 30, 0.4, 0.8, P); } break;
    case 'ko': s.drum('kick', { g: 1, rate: 0.7 }); s.drum('school', { g: 1, rate: 0.62, rev: 0.6 }); s.drum('crash', { g: 0.6, rev: 0.5 }); s.tone({ f: 200, f1: 32, d: 0.9, g: 0.6 }); s.note('gong', 73.4, { t: s.c.currentTime + 0.12, g: 0.5, rev: 0.5 }); break;
    case 'end': if (i >= 0) f.fanfare(i ? 7 : 0, 0); break;
    default: break;
  } } catch (x) { console.error(x); }
}
