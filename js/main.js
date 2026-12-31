import { loadFonts } from './ui/fonts.js';
import { App } from './ui/app.js';
import * as SC from './ui/screens.js';
import { lastRoom } from './ui/online.js';
import { nho } from './ui/admin.js';
import { lenBan } from './ban.js';
import { capNhat } from './capnhat.js';
const boot = async () => {
  // vào bằng link mời hay đang dở trận online thì giữ nguyên bản, vì hai máy phải cùng một bản
  const moi = location.hash.length > 1 || lastRoom() ? false : lenBan(); const len = lastRoom() ? false : capNhat(() => true, 6000); await Promise.all([loadFonts('fonts/'), nho()]); if (await moi || await len) return; let chao = null; const app = new App(SC); window.app = app; app.capNhat = capNhat; const code = () => decodeURIComponent(location.hash.slice(1)).toUpperCase().replace(/[^A-Z0-9]/g, ''), room = code(), old = lastRoom(); await app.go('title', {}, { root: 1 }); document.getElementById('boot').classList.add('out'); setTimeout(() => document.getElementById('boot').remove(), 500); if (old && (!room || room === old.code)) app.go('online', { room: old }); else if (room.length === 5) app.go('online', { code: room }); else if (/[?&]quytich\b/.test(location.search)) { history.replaceState(history.state, '', location.pathname); SC.openQT(app); } else chao = SC.welcome(app);
  addEventListener('hashchange', () => { const c = code(); if (c.length === 5 && !app.match && !app.net) { if (chao) chao.close(); app.go('online', { code: c }); } });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
};
boot().catch((e) => { console.error(e); const b = document.getElementById('bootm'); if (b) b.textContent = 'Không mở được game: ' + (e && e.message ? e.message : e) + '. Hãy thử tải lại trang hoặc cập nhật trình duyệt.'; });
