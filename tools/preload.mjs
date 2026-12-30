// Ghi danh sách tệp cần tải trước vào index.html để trình duyệt tải song song thay vì lần theo từng lệnh import.
// Dùng: node tools/preload.mjs (chạy lại mỗi khi thêm hay bớt tệp js)
import { readFileSync, writeFileSync } from 'node:fs'; import { dirname, join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), seen = new Set(), order = [];
const walk = (f) => { if (seen.has(f)) return; seen.add(f); const s = readFileSync(join(root, f), 'utf8'); for (const m of s.matchAll(/(?:^|[\s;])(?:import|export)\s[^'"();]*?from\s*['"](\.[^'"]+)['"]|(?:^|[\s;])import\s*['"](\.[^'"]+)['"]/g)) walk(normalize(join(dirname(f), m[1] || m[2])).replace(/\\/g, '/')); order.push(f); };
// mỗi trang một danh sách: trang chính và trang chế độ Quỹ Tích
for (const [page, entry] of [['index.html', 'js/main.js'], ['quytich.html', 'js/quytich/main.js']]) {
  seen.clear(); order.length = 0; walk(entry); const list = order.filter((f) => f !== entry), p = join(root, page), block = '<!--preload-->\n' + list.map((f) => `<link rel="modulepreload" href="${f}">`).join('\n') + '\n<!--/preload-->';
  writeFileSync(p, readFileSync(p, 'utf8').replace(/<!--preload-->[\s\S]*?<!--\/preload-->/, block)); console.log(page, list.length + ' tệp');
}
// Mã phiên bản: băm nội dung mọi tệp game. Máy người chơi so mã này để biết có bản mới, nên phải chạy lại trước mỗi lần đăng. Thêm --check để chỉ kiểm tra.
import { createHash } from 'node:crypto'; import { readdirSync, statSync } from 'node:fs';
const all = (d) => readdirSync(join(root, d)).sort().flatMap((f) => { const q = d + '/' + f; return statSync(join(root, q)).isDirectory() ? all(q) : [q]; }), H = createHash('sha256');
for (const f of ['index.html', 'quytich.html', 'sw.js', ...all('js'), ...all('css'), ...all('snd')]) if (f !== 'js/ver.js') H.update(f).update(readFileSync(join(root, f)));
const ver = H.digest('hex').slice(0, 12), now = (() => { try { return readFileSync(join(root, 'ban-moi.txt'), 'utf8').split('\n')[0]; } catch (e) { return ''; } })();
if (process.argv.includes('--check')) { console.log(now === ver ? 'mã phiên bản đúng' : 'CHƯA cập nhật mã phiên bản'); process.exit(now === ver ? 0 : 1); }
writeFileSync(join(root, 'ban-moi.txt'), [ver, ...['index.html', 'quytich.html', ...all('js'), ...all('css'), ...all('snd')].filter((f) => !f.endsWith('.md'))].join('\n') + '\n'); writeFileSync(join(root, 'js/ver.js'), `// Tự sinh bởi tools/preload.mjs\nexport const VER = '${ver}';\n`); console.log('bản', now, '→', ver);
