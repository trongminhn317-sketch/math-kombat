// Tiếng động của trận đấu. Nhiều âm lấy đúng tỉ số của định lý: quãng năm 3:2, quãng bốn 4:3, quãng √2 của Chiêu 3 Pythagoras…
import { EV, K, M, S } from '../core/const.js';
import { HG } from '../core/sim.js';
const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], st = (n) => Math.pow(2, n / 12);
const R = (a, b) => a + Math.random() * (b - a);

export class Sfx {
  constructor(S0) { this.s = S0; this.last = {}; }
  // cùng một tiếng không lặp lại dày hơn gap giây
  ok(k, gap) { const t = this.s.c.currentTime; if (t - (this.last[k] ?? -9) < gap) return false; this.last[k] = t; return this.s.live < 70; }
  // ----- khối âm cơ bản -----
  thump(f0, f1, d, g, pan) { this.s.tone({ f: f0, f1, d: d * 1.5, g: g * 1.45, pan, sw: d * 0.8 }); }
  // cú nện có tiếng trầm rung dưới ngực, k: 0..1 độ nặng
  boomy(k, pan) { const s = this.s; s.tone({ f: 92 - 22 * k, f1: 31, d: 0.2 + 0.3 * k, g: 0.34 + 0.5 * k, pan: pan * 0.4 }); s.drum('kick', { g: 0.4 + 0.55 * k, rate: 0.95 - 0.25 * k, pan: pan * 0.4 }); if (k > 0.55) s.nz({ b: s.pink, f: 240, f1: 70, q: 0.5, d: 0.28 + 0.3 * k, g: 1.1 * k, pan: pan * 0.4 }); }
  slap(f, d, g, pan, q = 0.7) { this.s.nz({ f, f1: f * 0.5, q, d: d * 1.35, g: g * 1.9, pan }); }
  paper(g, d, pan, f = 2600, rate = 1) { this.s.nz({ b: this.s.paper, type: 'bandpass', f, q: 0.5, d, g: g * 2, pan, rate }); }
  tear(g, d, pan, f = 1800) { this.s.nz({ b: this.s.rip, type: 'bandpass', f, f1: f * 2.4, q: 0.6, d, g: g * 1.7, pan, a: 0.02 }); }
  whoosh(f0, f1, d, g, pan) { this.s.nz({ b: this.s.pink, f: f0, f1, q: 1.2, a: d * 0.35, d: d * 0.8, g: g * 2.6, pan }); }
  ping(f, g, pan, o = {}) { this.s.note('bell', f, { g, pan, rev: 0.25, ...o }); }
  harp(f, g, pan, o = {}) { this.s.note('lyre', f, { g, pan, rev: 0.3, ...o }); }
  arp(inst, fs, gap, g, pan, o = {}) { const t = this.s.c.currentTime; fs.forEach((f, i) => this.s.note(inst, f, { t: t + i * gap, g: g * (o.up ? 0.7 + (0.3 * i) / fs.length : 1), pan, rev: 0.3, ...o })); }

  // ----- giao diện -----
  ui(k) {
    const s = this.s; switch (k) {
      case 'move': if (this.ok('m', 0.035)) { s.drum('wood', { g: 0.22, rate: R(1.25, 1.4) }); } break;
      case 'ok': s.drum('tek', { g: 0.3, rate: 0.9 }); this.paper(0.26, 0.12); this.harp(392, 0.22); this.harp(587.3, 0.2, 0, { t: s.c.currentTime + 0.05 }); break;
      case 'pick': if (this.ok('pk', 0.06)) { const t = s.c.currentTime; s.tone({ t, f: 392, g: 0.15, a: 0.012, d: 0.16 }); s.tone({ t: t + 0.055, f: 523.3, g: 0.12, a: 0.014, d: 0.24 }); } break;   // vuốt là nghe liên tục nên phải thật êm
      case 'back': this.paper(0.3, 0.14, 0, 1500); s.drum('wood', { g: 0.2, rate: 0.7 }); break;
      case 'page': this.whoosh(500, 2600, 0.26, 0.24); this.paper(0.34, 0.3, 0, 3200); break;
      case 'stamp': s.drum('dum', { g: 0.8 }); this.slap(700, 0.09, 0.4); this.paper(0.3, 0.12); break;
      case 'err': s.tone({ f: 170, f1: 120, type: 'square', lp: 700, d: 0.13, g: 0.16 }); break;
      case 'tick': s.drum('wood', { g: 0.16, rate: 1.7 }); break;
      case 'join': this.arp('bell', [440, 554.4, 659.3, 880], 0.07, 0.2); break;
      case 'pencil': if (this.ok('pc', 0.05)) s.nz({ b: s.pink, f: R(2400, 3600), q: 2.2, d: R(0.05, 0.12), g: 0.07 }); break;
      case 'drop': s.drum('dum', { g: 0.42, rate: R(0.95, 1.25) }); this.paper(0.22, 0.1); break;
      case 'win': this.fanfare(0); break;
      default: break;
    }
  }
  fanfare(ch, pan = 0) { const root = [293.7, 311.1, 329.6, 261.6, 349.2, 277.2, 293.7, 370, 329.6][ch], s = this.s, t = s.c.currentTime; const q = [[0, 0], [4, 0.13], [7, 0.26], [12, 0.39], [7, 0.62], [12, 0.75]]; for (const [n, d] of q) { s.note('reed', root * st(n), { t: t + d, d: n === 12 && d > 0.7 ? 0.9 : 0.12, g: 0.16, pan, rev: 0.3, r: 0.2 }); s.note('lyre', root * st(n) * 2, { t: t + d, g: 0.2, pan, rev: 0.3 }); } s.drum('crash', { t: t + 0.75, g: 0.3, rev: 0.2 }); s.drum('dum', { t, g: 0.6 }); s.drum('dum', { t: t + 0.39, g: 0.6 }); s.drum('dum', { t: t + 0.75, g: 0.8, rate: 0.8 }); }

  // ----- sự kiện trong trận: g trạng thái, e sự kiện, x: vị trí trái phải -1..1 -----
  event(g, e, pan) {
    const s = this.s, P = pan * 0.7, p = e.p, now = s.c.currentTime; switch (e.t) {
      case EV.HIT: {
        const d = e.c, cls = e.d, v = g.p[p]; if (cls === 4) { if (this.ok('tk', 0.03)) { s.drum('tek', { g: 0.3, pan: P, rate: 1.1 + (v.cbHits % 9) * 0.05 }); this.slap(1500, 0.04, 0.2, P); } break; } if (cls === 8) { this.ping(880, 0.2, P); this.slap(900, 0.06, 0.25, P); break; }
        if (g.p[1 - p].ch === 7) { // Lagrange: tiếng trầm tròn, chuông đồng của mô hình hành tinh và một tiếng vút cong, không có tiếng xé
          const z = Math.min(1, d / 90), f = 185 * st([0, 4, 7, 11][g.p[1 - p].four & 3]); this.thump(120 + 40 * z, 36, 0.14 + 0.16 * z, 0.6 + 0.4 * z, P); this.slap(620, 0.05 + 0.05 * z, 0.3 + 0.2 * z, P); s.note('gong', f, { g: 0.2 + 0.26 * z, pan: P, rev: 0.3 }); this.ping(f * 4, 0.1 + 0.1 * z, P); s.tone({ f: f * 6, f1: f * 2, d: 0.16 + 0.16 * z, g: 0.09 + 0.07 * z, pan: P }); if (d >= 40) this.boomy(cls === 2 ? 1 : Math.min(0.95, (d - 15) / 70), P); if (cls === 2) s.drum('crash', { g: 0.34, rate: 0.7, pan: P });
          if (v.cbN >= 2) this.harp(392 * st(PENT[Math.min(PENT.length - 1, v.cbN - 2)]), 0.2, P); break;
        }
        const k = Math.min(1, d / 90); this.thump(150 + 60 * k, 44, 0.1 + 0.12 * k, 0.5 + 0.35 * k, P); this.slap(cls >= 1 ? 850 : 1700, 0.05 + 0.07 * k, 0.42 + 0.2 * k, P); this.paper(0.2 + 0.3 * k, 0.08 + 0.16 * k, P, 2000 + 900 * (1 - k)); if (d >= 40) { s.drum('snare', { g: 0.22 + 0.26 * k, pan: P, rate: 0.8 }); this.boomy(cls === 2 ? 1 : Math.min(0.9, (d - 25) / 75), P); } if (d >= 75 || cls === 2) this.tear(0.24, 0.24, P); if (cls === 2) s.drum('crash', { g: 0.34, rate: 0.8, pan: P });
        if (v.cbN >= 2) this.harp(392 * st(PENT[Math.min(PENT.length - 1, v.cbN - 2)]), 0.2, P); break; // combo dài thì tiếng đàn leo dần
      }
      case EV.BLOCK: if (this.ok('bk' + p, 0.03)) { this.thump(230, 110, 0.09, 0.42, P); s.drum('wood', { g: 0.5, pan: P, rate: R(0.5, 0.56) }); s.nz({ b: s.pink, f: 520, q: 0.8, d: 0.12, g: 0.9, pan: P }); if (e.d > 0) this.thump(130, 60, 0.16, 0.4, P); } break;
      case EV.WHOOSH: if (e.a === 20) { this.whoosh(700, 2000, 0.08, 0.16, P); break; } if (e.a === M.E && g.p[p].ch === 6) { s.clip('bua', { g: 1.1, pan: P, rev: 0.12 }); s.drum('dum', { t: now + 0.09, g: 0.28, rate: 0.8, pan: P }); } if (e.a === M.E || e.a === M.JE) this.whoosh(360, 1300, 0.2, 0.32, P); else if (e.a === M.D) this.whoosh(420, 2400, 0.2, 0.28, P); else if (e.a === M.T) this.whoosh(300, 700, 0.12, 0.2, P); else this.whoosh(800, 2300, 0.1, 0.22, P); break;
      case EV.CAST: if (e.b === 2 && g.p[p].bon > 0) { const [c, mv] = HG[g.p[p].bon]; this.cast(g, c, mv, g.p[p].mvv, P); } else this.cast(g, g.p[p].ch, e.a, e.b, P); break;
      case EV.SUPER: { s.nz({ f: 200, f1: 5200, q: 0.7, a: 0.5, d: 0.12, g: 0.34 }); s.tone({ f: 55, f1: 110, d: 0.6, a: 0.3, g: 0.4 }); s.drum('crash', { g: 0.4, rev: 0.3 }); s.drum('school', { g: 0.75, rate: 0.75, rev: 0.3 }); const c = g.p[p].ch, root = [146.8, 155.6, 164.8, 130.8, 174.6, 138.6, 146.8, 185, 164.8][c]; if (c === 8) { [['wtho1', 12], ['wtho2', 108], ['wtho3', 206], ['wnhung', 292]].forEach(([k, f]) => s.clip(k, { t: now + f / 60, g: 1, rev: 0.12 })); for (let i = 0; i < 26; i++) s.drum('tek', { t: now + 1.8 + i * 0.054 + R(0, 0.02), g: 0.12, rate: R(1.5, 2) });
        // nền trầm suốt cảnh, tim đập lúc cận mặt, cú đập theo từng cụm chữ của câu cuối, rồi dấu ez
        const T = (f) => now + f / 60, dap = (f, k) => { s.tone({ t: T(f), f: 96, f1: 30, d: 0.25 + 0.35 * k, g: 0.5 * k }); s.drum('kick', { t: T(f), g: 0.8 * k, rate: 0.75 }); }; s.tone({ t: now, f: 49, d: 1.2, a: 0.5, hold: 3, g: 0.2 }); s.tone({ t: now, f: 73.4, type: 'sawtooth', lp: 260, d: 1, a: 1.2, hold: 2.4, g: 0.09 }); for (const f of [206, 226, 246]) dap(f, 0.45); dap(268, 0.8);
        s.nz({ t: T(272), f: 300, f1: 6000, q: 0.8, a: 0.26, d: 0.04, g: 0.3 }); s.drum('crash', { t: T(289), g: 0.5, rev: 0.4 }); for (const [f, k] of [[292, 0.6], [304, 0.6], [328, 0.7], [352, 1]]) dap(f, k); for (const f of [146.8, 220, 293.7, 370]) s.tone({ t: T(289), f, type: 'sawtooth', lp: 1300, a: 0.05, d: 0.5, hold: 1.1, g: 0.05 }); dap(402, 1); } this.arp(c === 3 ? 'reed' : 'bell', [root, root * st(7), root * 2, root * 2 * st(4), root * 2 * st(7), root * 4], 0.06, 0.24, 0, c === 3 ? { d: 0.2 } : {}); break; }
      case EV.LAUNCH: this.whoosh(300, 2600, 0.3, 0.3, P); s.tone({ f: 220, f1: 700, d: 0.22, g: 0.12, pan: P, type: 'triangle' }); break;
      case EV.LAND: this.thump(110, 50, 0.08, 0.3, P); this.paper(0.12, 0.07, P, 1400); break;
      case EV.JUMP: this.whoosh(500, 1500, 0.14, 0.14, P); break;
      case EV.DASH: { const c = g.p[p].ch; this.whoosh(e.a ? 500 : 1500, e.a ? 2100 : 600, 0.17, 0.24, P); if (c === 4 && e.a === 1) { s.drum('wood', { g: 0.3, rate: 0.6, pan: P }); this.paper(0.24, 0.14, P, 1000); } else if (c === 3 && e.a === 1) s.drum('dum', { g: 0.3, rate: 0.7, pan: P }); else if (c === 1) s.tone({ f: 420, f1: 840, d: 0.16, g: 0.06, pan: P }); else if (c === 5) this.paper(0.2, 0.18, P, 2200); break; }
      case EV.PARRY: if (e.a === 0) { this.arp('bell', [440, 440 * Math.SQRT2, 880], 0.05, 0.4, P); this.whoosh(3000, 700, 0.24, 0.24, P); } else { const f = e.b === 0 ? [660, 990, 1320] : e.b === 1 ? [520, 735] : [240, 252]; this.arp('bell', f, 0.03, 0.42, P); if (e.b < 2) s.drum('crash', { g: 0.24, rate: 1.5, pan: P }); } s.drum('snare', { g: 0.25, rate: 1.5, pan: P }); break;
      case EV.SHIELD: if (e.b === 0) this.arp('bell', [523, 659, 784, 1046], 0.035, 0.2, P); else { this.ping(500 + e.a * 130, 0.34, P); s.drum('wood', { g: 0.3, rate: 1.3, pan: P }); } break;
      case EV.SHIELDPOP: this.arp('bell', [1568, 1318, 1046, 784, 622], 0.022, 0.22, P); this.tear(0.36, 0.3, P); if (e.a === 1) { this.thump(120, 40, 0.3, 0.6, P); } break;
      case EV.PHASE: s.tone({ f: 900, f1: 1500, d: 0.09, g: 0.12, pan: P }); s.tone({ f: 700, f1: 300, d: 0.12, g: 0.08, pan: P, type: 'triangle' }); break;
      case EV.GRABBED: s.drum('dum', { g: 0.5, rate: 0.8, pan: P }); this.paper(0.4, 0.2, P, 1200); if (e.a === 1) s.note('gong', 98, { g: 0.55, rev: 0.4 }); break;
      case EV.TECH: s.drum('snare', { g: 0.4, rate: 1.3, pan: P }); this.ping(784, 0.3, P); this.ping(1175, 0.2, P); break;
      case EV.THROWDMG: this.thump(120, 38, 0.24, 0.7, P); this.slap(500, 0.12, 0.5, P); this.paper(0.5, 0.26, P, 1500); break;
      case EV.BURST: s.nz({ f: 300, f1: 6000, q: 0.5, a: 0.02, d: 0.4, g: 0.6 }); s.drum('kick', { g: 1 }); s.drum('crash', { g: 0.5 }); this.arp('bell', [392, 587, 784, 1175], 0.035, 0.3, P); break;
      case EV.KO: if (!e.a) { s.drum('kick', { g: 1, rate: 0.7 }); s.drum('school', { g: 1, rate: 0.62, rev: 0.6 }); this.tear(0.7, 0.8, 0, 1200); s.drum('crash', { g: 0.6, rev: 0.5 }); s.tone({ f: 200, f1: 32, d: 0.9, g: 0.6 }); s.note('gong', 73.4, { t: now + 0.12, g: 0.5, rev: 0.5 }); } break;
      case EV.TIMEUP: [0, 0.32, 0.64].forEach((d) => s.drum('school', { t: now + d, g: 0.85, rev: 0.4 })); break;
      case EV.ROUND: this.ui('page'); s.drum('school', { t: now + 0.25, g: 0.5, rev: 0.3 }); break;
      case EV.FIGHT: s.drum('kick', { g: 1 }); s.drum('school', { g: 0.9, rate: 1.1, rev: 0.4 }); s.drum('crash', { g: 0.45 }); for (const f of [196, 294, 392]) s.note('reed', f, { g: 0.12, d: 0.28, rev: 0.4, r: 0.2 }); break;
      case EV.MATCH: if (p >= 0) this.fanfare(g.p[p].ch); else this.arp('reed', [294, 370, 440], 0.12, 0.14, 0, { d: 0.5 }); break;
      case EV.SPAWN: this.spawn(g, e, P); break;
      case EV.BOOM: this.boom(e, P); break;
      case EV.MARK: if (e.a === 9) { this.arp('lyre', [587, 740, 880], 0.03, 0.3, P); } else if (e.a === 3) { this.harp(587 * (e.b / Math.max(1, e.c)), 0.3, P); } else if (e.a === 5) { s.tone({ f: 600, f1: 300, d: 0.14, g: 0.16, pan: P, type: 'triangle' }); s.tone({ t: now + 0.13, f: 300, f1: 600, d: 0.14, g: 0.16, pan: P, type: 'triangle' }); } else if (e.a === 7) this.arp('bell', [1046, 988, 1046, 988, 1046], 0.07, 0.12, P); else if (e.a === 11) s.drum('dum', { g: 0.5, rate: 0.9 + e.b * 0.05, pan: P }); break;
      case EV.DIGIT: { const f = [523.3, 659.3, 784, 987.8][e.a & 3]; this.ping(f, 0.28, P); if (e.b) this.arp('bell', [523, 659, 784, 988, 1046], 0.05, 0.24, P); break; }
      case EV.CHAIN: if (e.b === 0) this.ping(392 * st(PENT[Math.min(10, e.a)]), 0.16, P); else if (e.a === 3) this.arp('bell', [784, 1046, 1318], 0.05, 0.2, P); break;
      case EV.HEAL: if (this.ok('hl', 0.12)) this.arp('flute', [523, 659, 784, 1046], 0.07, 0.12, P, { d: 0.12 }); break;
      case EV.LINK: this.arp('str', e.b >= 1 ? [330, 415, 494] : [330, 392, 494], 0.05, 0.16, P, { d: 0.25 }); break;
      case EV.ORB: if (e.b === 1) { s.nz({ f: 200, f1: 3000, q: 0.5, d: 0.3, g: 0.5, pan: P }); this.thump(160, 36, 0.4, 0.8, P); this.tear(0.4, 0.3, P); } else if (e.b === 2) s.tone({ f: 130, f1: 260, d: 0.4, a: 0.05, g: 0.16, pan: P, type: 'triangle' }); else if (this.ok('ob', 0.06)) s.tone({ f: 160 + Math.min(500, e.a * 1.6), f1: 220 + Math.min(700, e.a * 2), d: 0.12, g: 0.16, pan: P, type: 'triangle' }); break;
      case EV.SPLIT: this.tear(0.3, 0.14, P, 2600); if (e.b === 0) this.thump(140, 70, 0.08, 0.3, P); break;
      case EV.FLICK: { const h = e.a & 1; s.tone({ f: h ? 660 : 990, d: 0.05, g: 0.12, pan: P, type: 'square', lp: 2200 }); if (e.a === 2) this.arp('bell', [990, 1320], 0.05, 0.26, P); break; }
      case EV.BEAT: if (g.p[p].ch === 1) { s.drum('wood', { g: 0.5, rate: 0.8 + (e.a > 1 ? (e.a - 2) * 0.07 : 0), pan: P }); this.harp(294 * st(PENT[Math.min(10, Math.max(0, e.a - 1))]), 0.3, P); } else { s.note('gong', 196 * st([0, 2, 4, 5, 7][Math.max(0, e.a - 1) % 5]), { g: 0.4, pan: P, rev: 0.4 }); if (e.c) { s.drum('school', { g: 0.5 }); const t = s.c.currentTime + 0.08; s.drum('wood', { t, g: 0.9, rate: 0.5, pan: P }); s.drum('kick', { t, g: 0.7 }); this.ping(196, 0.2, P); } } break;
      case EV.FER: this.fermat(e, P); break;
      case EV.DUK: this.duck(e, P); break;
      case EV.LAG: this.lagrange(e, P); break;
      case EV.WDT: this.wang(g, e, P); break;
      case EV.STAGE: this.stage(e, P); break;
      case EV.ENERGY: this.arp('lyre', [440, 660, 880], 0.05, 0.3, P); break;
      case EV.NOPE: if (this.ok('no', 0.15)) this.ui('err'); break;
      case EV.ARMOR: s.drum('dum', { g: 0.6, rate: 1.2, pan: P }); this.ping(330, 0.24, P); break;
      case EV.NOMUL: this.ping(440 * Math.SQRT2, 0.14, P); break;
      case EV.CLAMP: this.slap(420, 0.07, 0.24, P); this.ping(262, 0.16, P); break;
      case EV.COMBOEND: if (e.a >= 5) { s.drum('dum', { t: now + 0.04, g: 0.6 }); this.paper(0.3, 0.12, P); } break;
      case EV.DOWN: this.thump(100, 40, 0.16, 0.5, P); this.boomy(0.35, P); this.paper(0.34, 0.2, P, 1300); break;
      case EV.BIGHIT: s.drum('kick', { g: 0.7 }); break;
      case EV.PREWARN: this.ui('tick'); break;
      default: break;
    }
  }
  cast(g, ch, mv, v, P) {
    const s = this.s, k = mv - M.S1, id = ch * 3 + k; if (mv === M.U) { if (ch === 3) { s.nz({ f: 180, f1: 3000, q: 1, a: 0.32, d: 0.1, g: 0.34, pan: P }); s.tone({ f: 131, f1: 262, d: 0.4, a: 0.05, g: 0.24, pan: P, type: 'triangle' }); s.tone({ f: 98, f1: 262, d: 0.4, a: 0.05, g: 0.2, pan: P, type: 'triangle' }); s.drum('school', { g: 0.6, rate: 0.8 }); } return; } switch (id) {   // Cauchy: hai nốt khác nhau trượt về cùng một cao độ
      case 0: this.arp('lyre', v ? [500, 1000] : [300, 400, 500], v ? 0.03 : 0.07, 0.3, P); this.whoosh(500, 2600, 0.24, 0.3, P); break;                    // 3, 4, 5
      case 1: this.harp(220, 0.4, P); this.harp(v ? 220 * 4 / 3 : 330, 0.42, P, { t: s.c.currentTime + 0.06 }); break;                                        // quãng năm hoặc quãng bốn
      case 2: s.note('bell', 311.1, { g: 0.2, pan: P, rev: 0.4 }); s.note('bell', 311.1 * Math.SQRT2, { g: 0.2, pan: P, rev: 0.4 }); break;                     // hai âm cách nhau đúng √2
      case 3: s.tone({ f: 330, f1: v ? 660 : 495, d: 0.3, a: 0.05, g: 0.16, pan: P, type: 'triangle' }); this.whoosh(700, 1900, 0.3, 0.2, P); break;
      case 4: this.ping(330, 0.2, P); break;
      case 5: this.arp('bell', v ? [392, 523, 659, 784, 988, 1175] : [523, 659, 784, 1046], 0.05, 0.13, P); break;
      case 6: this.arp('bell', [262, 262 * st(v ? 6 : 4), 262 * st(v ? 12 : 8), 262 * st(v ? 18 : 12)], 0.06, 0.2, P); break;                                  // các bậc cách đều nhau 4 hoặc 6 nửa cung
      case 7: s.nz({ b: s.pink, f: 2600, f1: 3800, q: 3, a: 0.05, d: v ? 0.42 : 0.2, g: 0.2, pan: P }); break;
      case 8: this.arp('str', [220, 330], 0.1, 0.2, P, { d: 0.3 }); break;
      case 9: this.whoosh(300, 900, 0.12, 0.3, P); break;
      case 10: s.tone({ f: 1100, f1: 1400, d: 0.16, g: 0.08, pan: P }); s.nz({ f: 3800, q: 4, d: 0.12, g: 0.1, pan: P }); break;
      case 11: if (v) this.tear(0.26, 0.2, P); else s.tone({ f: 110, f1: 220, d: 0.34, a: 0.06, g: 0.22, pan: P, type: 'triangle' }); break;
      case 21: if (v) { this.whoosh(400, 2600, 0.34, 0.34, P); this.arp('lyre', [370, 554.4, 740], 0.05, 0.26, P); } else { this.whoosh(900, 2400, 0.18, 0.34, P); this.harp(370, 0.3, P); } break;
      case 22: this.arp('lyre', v ? [370, 466.2, 554.4] : [370, 554.4], 0.09, 0.32, P); s.drum('tek', { g: 0.2, rate: 1.3, pan: P }); break;                  // mỗi nút một nốt
      case 23: s.tone({ f: v ? 185 : 277.2, f1: v ? 277.2 : 185, d: 0.34, a: 0.06, g: 0.2, pan: P, type: 'triangle' }); s.nz({ b: s.pink, f: 1800, f1: 3000, q: 3, a: 0.06, d: 0.3, g: 0.12, pan: P }); break;
      case 12: s.drum('wood', { g: 0.4, rate: 0.6, pan: P }); this.flap(P); break;
      case 13: for (let i = 0; i < 5; i++) s.tone({ t: s.c.currentTime + i * 0.05, f: i & 1 ? 660 : 990, d: 0.035, g: 0.11, pan: P, type: 'square', lp: 2400 }); break;
      case 14: this.arp('lyre', v ? [330, 370, 415] : [294, 330, 392], 0.06, 0.2, P); break;
      case 15: this.arp('lyre', (v ? [294, 330, 370, 440, 494, 587, 294] : [294, 370, 440, 587, 294]), 0.045, 0.24, P); this.whoosh(900, 2600, 0.2, 0.3, P); break;   // p nốt, nốt cuối trở về đúng nốt đầu: aᵖ ≡ a
      case 16: s.tone({ f: 880, f1: v ? 1760 : 1320, d: 0.3, a: 0.12, g: 0.1, pan: P }); s.nz({ f: 2600, f1: 5200, q: 3, a: 0.18, d: 0.1, g: 0.12, pan: P }); break;
      case 17: this.arp('bell', [1046, 523, 261.6, 130.8], 0.05, 0.2, P); break;                                                                                         // mỗi nốt bằng nửa nốt trước
      default: break;
    }
  }
  // tiếng riêng của Duck Sin: giọng người và tiếng xe, vịt là bản thu thật (nguồn ghi trong snd/NGUON.md)
  duck(e, P) {
    const s = this.s, now = s.c.currentTime; switch (e.a) {
      case 0: this.ping(1568, 0.14, P); break;
      case 1: s.drum('dum', { g: 0.6, rate: 0.9, pan: P }); this.ping(2093, 0.2, P); this.paper(0.4, 0.16, P); break;
      case 3: s.clip('horn', { g: 0.75, pan: P }); s.clip('car', { g: 0.6, pan: P, rate: 1.15 }); break;
      case 4: s.clip('crash', { g: 1, pan: P }); this.boomy(1, P); break;
      case 5: this.hu = e.b ? s.clip('may', { g: 0.85, pan: P, rev: 0.3 }) : s.clip('nooo', { g: 0.6, pan: P, rev: 0.25 }); break;
      case 6: s.clip('car', { g: 0.7, pan: P, rate: 0.95 }); s.drum('wood', { g: 0.4, pan: P }); break;
      case 7: if (this.hu) { this.hu(e.c >= 28 ? 1.3 : 0.25); this.hu = null; } if (e.c >= 28) { this.boomy(0.7, P); s.nz({ b: s.pink, f: 900, f1: 200, q: 0.6, d: 0.4, g: 0.6, pan: P }); } break;
      case 8: s.tone({ f: 700, f1: 350, d: 0.2, g: 0.16, pan: P }); s.tone({ f: 350, f1: 700, d: 0.2, g: 0.16, pan: P }); break;
      case 9: s.clip('shutter', { g: 1, pan: P }); s.tone({ f: 2400, f1: 5200, d: 0.16, g: 0.08, pan: P }); break;
      case 11: s.clip('quack', { g: 0.35, pan: P, rate: 1.5 + e.b * 0.06 }); break;
      case 12: s.clip('quack', { g: 0.8, pan: P, rate: 1.1 }); break;
      case 13: s.drum('school', { g: 0.7, rate: 0.8 }); break;
      case 14: if (e.b === 0) s.clip('son', { g: 0.8, pan: P * 0.5, rev: 0.4 }); this.boomy(0.5 + e.b * 0.25, P); break;
      case 17: this.boomy(0.2 + e.b * 0.05, P); break;
      case 21: this.arp('bell', [2093, 1568, 1245], 0.03, 0.22, P); break;
      case 22: this.arp('reed', [196, 294, 392], 0.05, 0.2, P); break;
      case 18: s.clip('to', { g: 1.1, pan: P * 0.5, rev: 0.5 }); break;
      case 19: this.boomy(1, P); s.clip('crash', { g: 0.8, pan: P, rate: 0.6 }); s.drum('dum', { g: 0.9, rate: 0.55, pan: P }); break;
      case 15: for (let i = 0; i < 7; i++) s.clip('quack', { t: now + i * 0.11, g: 0.6, pan: P, rate: R(1.1, 1.7) }); break;
      case 16: s.clip('duck', { g: 1.1, rate: 0.62 }); s.clip('quack', { g: 1.2, rate: 0.55, rev: 0.4 }); s.clip('crash', { g: 0.7, rate: 0.8 }); this.boomy(1, P); s.drum('crash', { g: 0.5, rev: 0.4 }); break;
      default: break;
    }
  }
  // tiếng riêng của Fermat
  lagrange(e, P) {
    const s = this.s, now = s.c.currentTime; switch (e.a) {
      case 1: this.ping(740 * st([0, 4, 7, 12][(e.b - 1) & 3]), 0.17, P); s.drum('wood', { g: 0.2, rate: 1.3, pan: P }); break;                                   // mỗi ô vuông một nốt của hợp âm
      case 2: this.arp('bell', [740, 932.3, 1108.7, 1480], 0.035, 0.32, P); this.boomy(0.5, P); s.drum('snare', { g: 0.3, rate: 1.3, pan: P }); break;
      case 3: s.tone({ f: 370, f1: 554.4, d: 0.16, g: 0.1, pan: P, type: 'triangle' }); s.drum('tek', { g: 0.26, rate: 0.9, pan: P }); break;
      case 4: s.nz({ f: 5200, f1: 2600, q: 2.4, d: 0.22, g: 0.32, pan: P }); this.ping(1108.7, 0.24, P); this.whoosh(700, 3200, 0.14, 0.5, P); break;
      case 5: s.drum('tek', { g: 0.34, rate: 1.5, pan: P }); this.ping(1480, 0.14, P); break;
      case 6: s.drum('dum', { g: 0.5, rate: 0.8, pan: P }); break;
      case 7: this.boomy(0.7, P); s.tone({ f: e.b ? 160 : 640, f1: e.b ? 640 : 160, d: 0.24, g: 0.24, pan: P, type: 'triangle' }); this.whoosh(e.b ? 300 : 2400, e.b ? 2600 : 300, 0.26, 0.5, P); this.ping(554.4, 0.24, P); break;
      case 8: this.arp('bell', [554.4, 740, 1108.7], 0.03, 0.22, P); this.thump(90, 40, 0.3, 0.5, P); s.tone({ f: 46, f1: 92, d: 0.9, g: 0.3 }); break;
      case 9: this.boomy(0.8 + e.b * 0.1, P); this.thump(180 - e.b * 26, 34, 0.32, 0.85, P); s.drum('crash', { g: 0.2 + e.b * 0.1, rate: 1.25 - e.b * 0.12, pan: P }); s.nz({ f: 3200, f1: 300, q: 0.6, a: 0.002, d: 0.22, g: 0.4, pan: P }); s.note('gong', 185 * st([0, 4, 7][e.b] || 0), { g: 0.44, pan: P, rev: 0.4 }); if (e.b === 2) { s.nz({ t: now + 0.05, b: s.pink, f: 180, f1: 5200, q: 1.4, a: 0.2, d: 0.05, g: 1.1 }); s.tone({ t: now + 0.05, f: 70, f1: 640, d: 0.22, g: 0.3, type: 'sawtooth' }); } break;
      case 10: this.boomy(1, 0); s.tone({ f: 74, f1: 24, d: 1.1, g: 1 }); s.nz({ b: s.pink, f: 900, f1: 60, q: 0.4, a: 0.002, d: 1.1, g: 1.3 }); s.nz({ f: 260, f1: 5600, q: 0.5, a: 0.02, d: 0.5, g: 0.6 }); s.drum('crash', { g: 0.9, rate: 0.85, rev: 0.6 }); s.drum('school', { g: 0.8, rate: 0.6, rev: 0.6 }); this.arp('bell', [370, 466.2, 554.4, 740, 1108.7], 0.045, 0.3, 0); s.note('gong', 92.5, { t: now + 0.04, g: 0.75, rev: 0.6 }); this.thump(140, 26, 0.6, 1, 0); s.drum('kick', { t: now + 0.2, g: 0.8, rate: 0.6 }); s.tone({ t: now + 0.2, f: 58, f1: 26, d: 0.6, g: 0.6 }); for (let q = 0; q < 6; q++) s.drum('tek', { t: now + 0.3 + q * 0.06, g: 0.2, rate: 0.6 + (q % 3) * 0.2 }); break;
      case 11: this.paper(0.16, 0.1, P); this.ping(370, 0.1, P); break;
      case 12: this.ping(932.3, 0.24, P); this.slap(1400, 0.06, 0.24, P); break;
      default: break;
    }
  }
  // Wang Đạt: gõ phím, dán giấy, và giọng thầy
  wang(g, e, P) {
    const s = this.s, now = s.c.currentTime; switch (e.a) {
      case 1: this.ping(988, 0.22, P); this.slap(1600, 0.05, 0.3, P); if (!e.b) s.clip('wez', { g: 1.2, pan: P, rev: 0.12 }); else this.arp('reed', [330, 262], 0.1, 0.16, P, { d: 0.14 }); break;
      case 2: this.arp('bell', [988, 1318, 1568], 0.03, 0.26, P); this.slap(1100, 0.07, 0.4, P); this.boomy(0.4, P); break;
      case 3: this.paper(0.24, 0.12, P); break;
      case 4: this.paper(0.3, 0.2, P); s.clip('wde', { g: 1, pan: P, rev: 0.12 }); s.drum('school', { t: now + 0.92, g: 0.9, rate: 0.6, pan: P }); s.tone({ t: now + 0.92, f: 150, f1: 48, d: 0.24, g: 0.5 }); break;
      case 5: this.arp('lyre', [523, 784, 523, 784], 0.05, 0.28, P); this.whoosh(500, 2600, 0.2, 0.4, P); if (e.b) { this.whoosh(2600, 500, 0.24, 0.5, P); this.boomy(0.4, P); } s.clip('wlai', { g: 1, pan: P, rev: 0.12 }); break;
      case 6: s.clip('wchet', { g: 1, pan: P, rev: 0.1 }); s.clip('whinh', { t: now + 0.48, g: 1.15, pan: P, rev: 0.35 }); break;
      case 7: s.clip('wchet', { g: 1, pan: P, rev: 0.1 }); s.clip('wthuoc', { t: now + 0.6, g: 1.1, pan: P, rev: 0.2 }); this.arp('bell', [523, 659, 784, 1046], 0.06, 0.24, P); break;
      case 8: this.boomy(0.7 + e.b * 0.1, P); this.thump(170 - e.b * 24, 36, 0.3, 0.85, P); s.drum('wood', { g: 0.5, rate: 0.55, pan: P }); this.paper(0.3, 0.16, P); break;
      case 9: s.drum('tek', { g: 0.5, rate: 0.9 }); s.tone({ f: 262, f1: 247, d: 0.4, g: 0.12 }); break;
      case 10: this.boomy(1, P); s.drum('crash', { g: 0.5, rev: 0.4 }); s.drum('school', { g: 0.6, rate: 0.7 }); if (e.b === 1) s.clip('wez', { g: 1.2, rev: 0.3 }); else this.arp(e.b ? 'reed' : 'bell', e.b ? [392, 370, 349, 294] : [523, 659, 784, 1046, 1318], e.b ? 0.14 : 0.05, 0.28, 0, e.b ? { d: 0.18 } : {}); break;
      case 12: this.arp('lyre', [392, 523, 659], 0.04, 0.34, P); this.whoosh(500, 2400, 0.24, 0.4, P); break;
      case 13: this.ping(659, 0.14, P); break;
      default: break;
    }
  }
  fermat(e, P) {
    const s = this.s, now = s.c.currentTime; switch (e.a) {
      case 0: this.ping(1175, 0.16, P); s.tone({ f: 587, f1: 587, d: 0.3, a: 0.05, g: 0.08, pan: P }); break;
      case 1: this.whoosh(2400, 700, 0.18, 0.3, P); this.ping(587, 0.16, P); break;
      case 2: s.drum('wood', { g: 0.5, rate: 1.2, pan: P }); this.arp('lyre', [587, 880], 0.05, 0.3, P); break;
      case 3: s.drum('tek', { g: 0.3, rate: 1.7, pan: P }); this.ping(1760, 0.12, P); break;
      case 4: this.ui('stamp'); this.boomy(0.6, P); this.paper(0.5, 0.3, P); break;
      case 5: this.paper(0.24, 0.12, P); this.ping(440 * st(PENT[Math.min(10, e.b * 2)]), 0.24, P); break;
      case 6: this.boomy(1, 0); s.nz({ f: 260, f1: 6200, q: 0.5, a: 0.02, d: 0.5, g: 0.6 }); s.drum('crash', { g: 0.6, rev: 0.4 }); s.drum('school', { g: 0.8, rate: 0.7, rev: 0.5 }); this.tear(0.6, 0.5, 0, 1300); this.arp('bell', [277.2, 415.3, 554.4, 830.6, 1108.7], 0.05, 0.3, 0); s.note('gong', 69.3, { t: now + 0.05, g: 0.6, rev: 0.5 }); break;
      case 7: s.tone({ f: 700, f1: 175, d: 0.22, g: 0.12, pan: P, type: 'triangle' }); break;
      case 8: s.tone({ f: 150, f1: 620, d: 0.16, g: 0.2, pan: P, type: 'triangle' }); this.whoosh(300, 2000, 0.18, 0.4, P); break;
      case 9: s.drum('wood', { g: 0.24, rate: 1.5, pan: P }); this.paper(0.14, 0.1, P); break;
      default: break;
    }
  }
  flap(P, n = 7) { const t = this.s.c.currentTime; for (let i = 0; i < n; i++) this.s.nz({ t: t + i * 0.055, b: this.s.pink, f: 900 + i * 60, f1: 500, q: 1.1, a: 0.012, d: 0.04, g: 0.3 * (1 - i / (n + 3)), pan: P }); }
  spawn(g, e, P) {
    const s = this.s; switch (e.a) {
      case K.OGH: this.ping(440, 0.28, P); s.nz({ b: s.pink, f: 2000, f1: 4200, q: 3, a: 0.02, d: 0.5, g: 0.08, pan: P }); break; case K.COL: for (let i = 0; i < 3; i++) s.drum('wood', { t: s.c.currentTime + i * 0.05, g: 0.2, rate: 1.1 + i * 0.12, pan: P }); break;
      case K.PIG: this.flap(P, 9); break; case K.POLY: this.ping(587, 0.14, P); break; case K.MINE: if (this.ok('mi', 0.05)) this.paper(0.18, 0.08, P); break; case K.SQ: s.drum('dum', { g: 0.5, rate: 0.7, pan: P }); this.whoosh(200, 700, 0.3, 0.3, P); break; case K.TRI: this.arp('bell', [523, 659, 784], 0.03, 0.2, P); break; case K.QUILL: this.whoosh(700, 3000, 0.22, 0.3, P); break; case K.PLN: this.whoosh(500, 2800, 0.24, 0.4, P); this.thump(260, 90, 0.12, 0.4, P); this.harp(740, 0.26, P); break; case K.RBC: this.thump(140, 48, 0.22, 0.6, P); this.arp('bell', e.b ? [554.4, 370] : [370, 554.4], 0.06, 0.2, P); break; case K.TRJ: s.note('gong', 92.5, { g: 0.5, pan: P, rev: 0.5 }); this.whoosh(200, 1600, 0.5, 0.4, P); this.arp('bell', [370, 554.4, 740], 0.08, 0.2, P); break; case K.RAY: s.tone({ f: 2400, f1: 300, d: 0.24, g: 0.2, pan: P, type: 'sawtooth', lp: 3200 }); s.nz({ f: 5200, f1: 900, q: 0.8, d: 0.22, g: 0.34, pan: P }); this.ping(e.b ? 1760 : 1320, 0.26, P); if (e.b) this.ping(1760, 0.24, P, { t: s.c.currentTime + 0.06 }); this.boomy(0.35, P); break; case K.PAGE: this.tear(0.34, 0.24, P, 1500); this.whoosh(300, 1800, 0.3, 0.44, P); this.paper(0.4, 0.3, P); break; default: break;
    }
  }
  boom(e, P) {
    const s = this.s, a = e.a; switch (a) {
      case 5: s.drum('school', { g: 0.8, rate: 0.8 }); this.whoosh(150, 900, 0.5, 0.5, P); break; case 6: this.boomy(0.8, P); this.thump(200, 40, 0.34, 0.75, P); this.ping(1320, 0.34, P); this.ping(440, 0.3, P); this.tear(0.24, 0.24, P); break;
      case 7: this.boomy(0.5, P); this.thump(130, 50, 0.24, 0.6, P); s.nz({ f: 400, f1: 2600, q: 0.7, a: 0.02, d: 0.26, g: 0.4, pan: P }); this.paper(0.4, 0.2, P); break; case 9: for (let i = 0; i < 4; i++) s.drum('tek', { t: s.c.currentTime + i * 0.03, g: 0.34, rate: R(0.7, 1), pan: P }); this.paper(0.34, 0.2, P); break;
      case 11: this.boomy(0.6, P); this.thump(170, 45, 0.26, 0.7, P); this.tear(0.36, 0.2, P); break; case 12: this.boomy(1, P); this.thump(150, 36, 0.4, 0.85, P); s.note('gong', 130.8, { g: 0.4, pan: P }); this.tear(0.36, 0.3, P); break;
      case 15: this.thump(190, 40, 0.3, 0.6, P); s.nz({ f: 2400, f1: 300, q: 0.6, d: 0.3, g: 0.4, pan: P }); break; case 30: this.boomy(1, 0); s.note('gong', 65.4, { g: 0.8, rev: 0.5 }); this.thump(140, 30, 0.6, 0.9); s.drum('crash', { g: 0.5 }); break; default: this.thump(150, 45, 0.24, 0.5, P); break;
    }
  }
  stage(e, P) {
    const s = this.s, t = s.c.currentTime; switch (e.p) {
      case 0: if (e.a === 0) this.harp(110, 0.4); else this.arp('lyre', [110, 220, 330, 440, 550, 660], 0.045, 0.34, 0); break;
      case 1: if (e.a === 0) s.nz({ b: s.pink, f: 300, f1: 900, q: 0.6, a: 0.7, d: 0.5, g: 0.3 }); else if (e.a === 1) s.nz({ b: s.pink, f: 700, f1: 420, q: 0.5, a: 0.3, hold: 1.4, d: 0.8, g: 0.4 }); break;
      case 2: this.arp('bell', [1568, 1175, 988, 784], 0.07, 0.16, 0); break;
      case 3: s.nz({ b: s.rip, f: 260, q: 0.8, a: 0.1, hold: 0.5, d: 0.5, g: 0.7 }); s.drum('school', { g: 0.5, rate: 0.7 }); break;
      case 4: if (e.a === 0) this.paper(0.3, 0.3, 0); else if (e.a === 1) { s.drum('wood', { g: 0.34, rate: 0.7, pan: P }); this.paper(0.24, 0.12, P); } else this.arp('bell', [659, 784, 988, 1318], 0.06, 0.24, P); break;
      case 5: if (e.a === 0) this.paper(0.3, 0.3, 0); else if (e.a === 1) { s.note('bell', [587.3, 740, 880][e.b], { g: 0.24 }); s.drum('wood', { g: 0.2, rate: 1.1 }); } else if (e.a === 3) this.arp('bell', [587.3, 740, 880, 1174.7, 1480], 0.05, 0.2, 0); else this.arp('lyre', [880, 1174.7, 1480, 1760], 0.05, 0.3, 0); break;
      case 6: if (e.a === 0) this.arp('bell', [784, 659, 523.3, 392], 0.09, 0.18, 0); else if (e.a === 1) s.nz({ b: s.pink, f: 520, f1: 240, q: 0.6, a: 0.3, hold: 1.4, d: 0.8, g: 0.34 }); break;
      case 7: if (e.a === 0) { s.tone({ f: 180, f1: 900, d: 1.2, a: 0.9, g: 0.16, type: 'sawtooth', lp: 1800 }); this.ping(1320, 0.14, 0); } else if (e.a === 1) { s.tone({ f: 1400, f1: 300, d: 0.3, g: 0.22, type: 'sawtooth', lp: 2600 }); s.tone({ f: 120, f1: 96, d: 1.5, a: 0.02, g: 0.2, type: 'sawtooth', lp: 900 }); s.nz({ f: 3200, f1: 1800, q: 1.2, a: 0.02, hold: 1.2, d: 0.3, g: 0.16 }); } break;
      default: break;
    } void t;
  }
}
void S;
