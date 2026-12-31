// Luồng riêng để máy Khó nghĩ, hình trên màn hình không bị khựng.
import { nghi } from './nghi.js';
import { MAPS } from './maps.js';
import { Body } from './phys.js';
self.onmessage = (e) => { const m = e.data, S = m.S; S.map = MAPS[S.mi]; S.ev = []; let n = ''; try { n = nghi(S, m.i, m.d, m.sd, 120, m.im, Body.prototype); } catch (x) { n = ''; } self.postMessage({ id: m.id, n }); };
self.postMessage({ ok: 1 });
