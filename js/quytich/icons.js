// Hình trên các nút chiêu: miếng giấy cắt, viền mực, bóng đổ. Khung vẽ -50..50, vẽ một lần khi chọn nhân vật.
const INK = '#22252b', CREAM = '#fff6e0', GOLD = '#ffcf3d', TAU = Math.PI * 2;
export function drawIcon(cv, ch, k, pal, px = 192) {
  cv.width = cv.height = px; const g = cv.getContext('2d'), z = px / 100; g.setTransform(z, 0, 0, z, px / 2, px / 2); g.lineJoin = 'round'; g.lineCap = 'round';
  const M = pal.m, D = pal.d, L = pal.l;
  // nền giấy: sáng ở trên, tối dần xuống
  const bg = g.createRadialGradient(-10, -22, 8, 0, 0, 56); bg.addColorStop(0, L); bg.addColorStop(0.35, M); bg.addColorStop(1, D); g.fillStyle = bg; g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.fill(); g.save(); g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.clip();
  const P = (a, close) => () => { g.beginPath(); g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); if (close) g.closePath(); };
  const sh = (on) => { g.shadowColor = on ? 'rgba(16,18,26,.45)' : 'transparent'; g.shadowOffsetX = 1.6 * z; g.shadowOffsetY = 2.6 * z; g.shadowBlur = 1.2 * z; };
  const cut = (path, fill, o = 7) => { path(); sh(1); g.strokeStyle = INK; g.lineWidth = o; g.stroke(); sh(0); g.fillStyle = fill; g.fill(); };   // miếng giấy có viền
  const cord = (path, col, w = 7, o = 5.5) => { path(); sh(1); g.strokeStyle = INK; g.lineWidth = w + o; g.stroke(); sh(0); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };   // dải giấy
  const disc = (x, y, r) => () => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
  const arc = (x, y, r, a, b) => () => { g.beginPath(); g.arc(x, y, r, a, b); };
  const head = (x, y, an, s) => { const c = Math.cos(an), n = Math.sin(an), q = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s]; return P([...q(1, 0), ...q(-0.62, 0.86), ...q(-0.62, -0.86)], 1); };
  const lin = (a, col, w) => { P(a)(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  const man = (x, y, s, fill, o = 6) => { const b = () => { g.beginPath(); g.moveTo(x - 11 * s, y + 15 * s); g.quadraticCurveTo(x - 11 * s, y - 1 * s, x, y - 1 * s); g.quadraticCurveTo(x + 11 * s, y - 1 * s, x + 11 * s, y + 15 * s); g.closePath(); }; cut(b, fill, o); cut(disc(x, y - 9 * s, 7.6 * s), fill, o); };
  const ball = (x, y, r, c1, c2, ring) => { if (ring) { g.save(); g.translate(x, y); g.rotate(-0.4); g.scale(1, 0.34); g.beginPath(); g.arc(0, 0, r * 1.75, 0, TAU); g.restore(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.strokeStyle = ring; g.lineWidth = 3; g.stroke(); } cut(disc(x, y, r), c1, 6); g.save(); disc(x, y, r)(); g.clip(); g.fillStyle = c2; g.beginPath(); g.arc(x + r * 0.5, y + r * 0.45, r * 1.02, 0, TAU); g.fill(); g.fillStyle = c1; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.85, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x - r * 0.38, y - r * 0.42, r * 0.24, 0, TAU); g.fill(); g.restore(); if (ring) { g.save(); g.translate(x, y); g.rotate(-0.4); g.scale(1, 0.34); g.beginPath(); g.arc(0, 0, r * 1.75, 0.15, Math.PI - 0.15); g.restore(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.strokeStyle = ring; g.lineWidth = 3; g.stroke(); } };
  const id = ch * 4 + k;
  if (id === 5) { g.translate(-1.5, 3); g.scale(0.88, 0.88); } if (id === 7) { g.translate(1.5, -1); g.scale(0.92, 0.92); } if (id === 0) { g.translate(-1.5, 1); g.scale(0.94, 0.94); }
  if (id === 0) {   // lao theo cạnh huyền: tam giác vuông, mũi tên vàng là cạnh huyền
    cut(P([-31, 27, 25, 27, 25, -21], 1), CREAM, 7); lin([15, 27, 15, 17, 25, 17], INK, 3.4);
    cord(P([-33, 20, 14, -20]), GOLD, 9); cut(head(24, -28.5, -0.705, 15), GOLD, 6); P([-33, 20, 16, -21.5])(); g.strokeStyle = GOLD; g.lineWidth = 9; g.stroke();
    for (const [x, y, l] of [[-34, 2, 15], [-22, -15, 15], [-7, -31, 13]]) lin([x, y, x + l * 0.76, y - l * 0.65], CREAM, 4);
  } else if (id === 1) {   // sóng dây đàn: cây đàn lia và sóng tỏa ra
    const s = -15; cord(() => { g.beginPath(); g.moveTo(s - 17, -27); g.bezierCurveTo(s - 10, -8, s - 24, 6, s - 11, 24); g.lineTo(s + 11, 24); g.bezierCurveTo(s + 24, 6, s + 10, -8, s + 17, -27); }, CREAM, 7); cord(P([s - 16, -17, s + 16, -17]), CREAM, 5); for (const u of [-6, 0.4, 7]) lin([s + u, -14, s + u, 21], GOLD, 2.7); cut(() => { g.beginPath(); g.ellipse(s, 26, 14, 6.5, 0, 0, TAU); }, CREAM, 5);
    cord(arc(-6, 0, 27, -0.62, 0.62), GOLD, 7); cord(arc(-6, 0, 42, -0.62, 0.62), GOLD, 7);
  } else if (id === 2) {   // biến mất rồi hiện sau lưng, đi theo đường chéo của hình vuông
    cut(P([-29, -29, 29, -29, 29, 31, -29, 31], 1), D, 5); lin([-29, -29, 29, -29, 29, 31, -29, 31, -29, -29], 'rgba(255,246,224,.6)', 2.6);   // ô vuông, đường chéo là lối đi
    g.globalAlpha = 0.38; man(-15, 14, 1.3, CREAM, 0.1); g.globalAlpha = 1; g.setLineDash([4, 4.4]); disc(-15, 2.3, 10.4)(); g.strokeStyle = CREAM; g.lineWidth = 2.6; g.stroke(); g.beginPath(); g.moveTo(-29, 33); g.quadraticCurveTo(-29, 13, -15, 13); g.quadraticCurveTo(-1, 13, -1, 33); g.stroke(); g.setLineDash([]);
    man(17, -4, 1.62, CREAM, 7); cord(arc(-2, -4, 28, -2.75, -1.72), GOLD, 6.5); cut(head(-0.5, -33.5, 0.12, 11.5), GOLD, 5.5); arc(-2, -4, 28, -2.75, -1.68)(); g.strokeStyle = GOLD; g.lineWidth = 6.5; g.stroke();
  } else if (id === 3) {   // chiêu cuối 9 + 16 = 25: ba hình vuông dựng trên ba cạnh
    const A = [-7.5, 4.5], B = [16.5, 4.5], C = [-7.5, -13.5], sq = (p, q, sg, n, c1, c2) => { const dx = q[0] - p[0], dy = q[1] - p[1], nx = -dy * sg, ny = dx * sg, at = (u, v) => [p[0] + dx * u + nx * v, p[1] + dy * u + ny * v]; cut(P([...at(0, 0), ...at(1, 0), ...at(1, 1), ...at(0, 1)], 1), c1, 6); g.fillStyle = c2; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) & 1) { P([...at(i / n, j / n), ...at((i + 1) / n, j / n), ...at((i + 1) / n, (j + 1) / n), ...at(i / n, (j + 1) / n)], 1)(); g.fill(); } };
    g.save(); g.translate(-3, 5); g.scale(1.12, 1.12); sq(A, B, 1, 4, CREAM, '#f3b46a'); sq(A, C, -1, 3, CREAM, '#f08a5c'); sq(C, B, -1, 5, GOLD, '#fff0b0'); cut(P([...A, ...B, ...C], 1), CREAM, 5); g.restore();
  } else if (id === 4) {   // trượt theo cung: cung cong phía trên dây cung
    g.setLineDash([7, 6]); g.lineCap = 'butt'; lin([-32, 23, 32, 23], CREAM, 4.4); g.setLineDash([]); g.lineCap = 'round';
    const f = () => { g.beginPath(); g.moveTo(-32, 21); g.bezierCurveTo(-26, -36, 14, -42, 27, 1); }; cord(f, GOLD, 10); cut(head(30, 13, 1.27, 15), GOLD, 6); f(); g.strokeStyle = GOLD; g.lineWidth = 10; g.stroke(); cut(disc(-32, 23, 7), CREAM, 6);
  } else if (id === 5) {   // đường cong đi qua các điểm, hành tinh nhỏ bay theo
    const f = () => { g.beginPath(); g.moveTo(-34, 14); g.bezierCurveTo(-22, -40, -8, -30, 2, 0); g.bezierCurveTo(10, 24, 20, 26, 25, -8); }; cord(f, CREAM, 6.5); for (const [x, y] of [[-34, 14], [1.5, 0]]) { cut(disc(x, y, 7.5), GOLD, 6); }
    ball(26, -19, 14, '#9be37a', '#3f8f4a', GOLD);
  } else if (id === 6) {   // vòng ràng buộc hút vào tâm
    cord(disc(0, 0, 34), CREAM, 6); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.785, c = Math.cos(a), n = Math.sin(a); cord(P([c * 33, n * 33, c * 25, n * 25]), GOLD, 7); cut(head(c * 15.5, n * 15.5, a + Math.PI, 11), GOLD, 5.5); lin([c * 33, n * 33, c * 22, n * 22], GOLD, 7); } cut(disc(0, 0, 6.2), CREAM, 5);
  } else if (id === 7) {   // chiêu cuối: ba thiên thể ở ba đỉnh tam giác đều
    const V = [0, 1, 2].map((i) => { const a = -Math.PI / 2 + i * TAU / 3; return [Math.cos(a) * 26, Math.sin(a) * 26 + 5]; }); disc(0, 5, 26)(); g.strokeStyle = 'rgba(255,246,224,.55)'; g.lineWidth = 2.6; g.stroke(); cord(P(V.flat(), 1), GOLD, 4.5, 5);
    ball(...V[0], 13.5, '#ffd86a', '#e8892c'); ball(...V[1], 12, '#a9e68a', '#3f8f4a'); ball(...V[2], 12, '#9fd2ff', '#3a72b8', CREAM);
  }
  g.restore();
}
