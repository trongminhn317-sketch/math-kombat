// Cài đặt và thành tích, chỉ lưu trong trình duyệt của người chơi.
import { DEF_KEYS } from '../game/input.js';
const K = 'mathkombat.1';
const DEF = { sfx: 0.9, mus: 0.55, q: 'auto', shake: 1, flash: 1, vib: 1, bang: 1, the: 1, keys: DEF_KEYS, giu: 12, pad: { size: 1, op: 0.85, swap: 0 }, name: '', manh: 0, level: 0, live: 1, wins: 2, last: [0, 1], seen: {}, arc: {}, duck: 0, rec: {}, learn: {}, chao: 0, moi: 0, qt: 0, id: '', rank: { p: 0, w: 0, l: 0, s: 0, m: 0, b: 0, c: {} }, ban: {} };
const merge = (a, b) => { const o = Array.isArray(a) ? a.slice() : { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a && typeof a[k] === 'object' ? merge(a[k], b[k]) : b[k]; return o; };
export function load() { let s = {}; try { s = JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { /* trình duyệt chặn lưu */ } return merge(JSON.parse(JSON.stringify(DEF)), s); }
export function save(s) { try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) { /* bỏ qua */ } }
// đưa riêng phần cài đặt về mặc định, giữ nguyên tên, hạng, thành tích và bài đã học
export const resetSet = (s) => { for (const k of ['sfx', 'mus', 'bang', 'q', 'shake', 'flash', 'vib', 'keys', 'giu', 'pad']) s[k] = JSON.parse(JSON.stringify(DEF[k])); };
