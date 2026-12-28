// Tự nhận bản mới. Dòng đầu của ban-moi.txt là mã của bản đang nằm trên mạng, các dòng sau là danh sách tệp. VER là mã của bản đang chạy trong máy.
// Khác nhau thì tải lại hết tệp (bỏ qua bộ nhớ đệm của trình duyệt) rồi mở lại trang. Chỉ làm khi đang ở ngoài menu.
import { VER } from './ver.js';
let last = -1e9, busy = null;
const nho = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { /* trình duyệt chặn lưu */ } return null; };
const cho = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(ok, ms, null))]);
// rảnh(): còn được phép tải lại trang không. Trả về true nếu trang đang mở lại.
export function capNhat(ranh, ms = 12000) {
  const t = performance.now(); if (busy) return busy; if (t - last < 60000) return Promise.resolve(false); last = t;
  busy = (async () => {
    try {
      const r = await cho(fetch('ban-moi.txt?t=' + Date.now(), { cache: 'no-store' }), 2500); if (!r || !r.ok) return false; const [v, ...F] = (await r.text()).trim().split('\n'); if (!/^[0-9a-f]{12}$/.test(v) || v === VER) return false;
      const [cu, luc] = (nho('mk-len') || '').split(' '); if (cu === v && Date.now() - luc < 120000) return false;   // vừa thử rồi mà chưa được thì đợi, không chạy vòng
      const here = location.href.split(/[?#]/)[0], base = new URL('.', here).href, L = new Set([here, ...F.map((f) => base + f)]);
      const all = await cho(Promise.all([...L].map((u) => fetch(u, { cache: 'reload' }).then((q) => q.arrayBuffer()).catch(() => 0))), ms); if (!all || !ranh()) return false;
      nho('mk-len', v + ' ' + Date.now()); location.reload(); return true;
    } catch (e) { return false; } finally { busy = null; }
  })(); return busy;
}
