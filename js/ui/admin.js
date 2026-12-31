// Đăng nhập admin. Trang này không có máy chủ nên quyền chỉ có tác dụng trên máy đã nhập đúng mã (và trong phòng do máy ấy làm chủ).
// Kho mã nguồn là công khai: ở đây chỉ có dấu băm của mã, không bao giờ ghi mã thật vào kho. Đổi mã: node tools/ma-admin.mjs, máy nào đăng nhập bằng mã cũ tự mất quyền.
import { moHet } from '../quytich/khoa.js';
export const MUOI = '6e730aed2a856ff2490394a0c5f271c2', DAU = '379f23043824f52b79d0cd128fa4b3b808ef44fedd68dc0c1e0ade6db2aba044', VONG = 300000;
const K = 'mk-ad', hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''), E = new TextEncoder();
const doc = () => { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } }, ghi = (v) => { try { if (v) localStorage.setItem(K, JSON.stringify(v)); else localStorage.removeItem(K); } catch (e) { /* trình duyệt chặn lưu: quyền chỉ còn tới lúc tải lại trang */ } };
export const AD = { on: 0, mo: 1 };   // on: đã đăng nhập; mo: đang mở hết nhân vật
export const sach = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
// mã → khóa (chậm, để không dò được) → dấu (so với DAU). Máy chỉ nhớ khóa, không nhớ mã
export async function khoaCua(ma, muoi = MUOI) { const k = await crypto.subtle.importKey('raw', E.encode(sach(ma)), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: E.encode(muoi), iterations: VONG }, k, 256)); }
export const dauCua = async (khoa) => hex(await crypto.subtle.digest('SHA-256', E.encode(khoa)));
const dat = (khoa, mo) => { AD.on = khoa ? 1 : 0; AD.mo = mo; moHet(AD.on && mo); ghi(khoa ? { khoa, mo } : null); };
export async function vao(ma) { if (!sach(ma)) return false; const k = await khoaCua(ma); if (await dauCua(k) !== DAU) return false; dat(k, 1); return true; }
export const ra = () => dat('', 1);
export const doiMo = (v) => { const s = doc(); AD.mo = v ? 1 : 0; moHet(AD.on && AD.mo); if (s) ghi({ ...s, mo: AD.mo }); };
// lúc mở trang: khóa đã nhớ còn khớp thì có quyền ngay
export async function nho() { const s = doc(); if (!s || typeof s.khoa !== 'string') return; try { if (await dauCua(s.khoa) === DAU) dat(s.khoa, s.mo ? 1 : 0); else ghi(null); } catch (e) { /* trình duyệt cũ: coi như chưa đăng nhập */ } }
