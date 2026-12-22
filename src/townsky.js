// ================= 小鎮的天空 =================
// 平常從上往下看不到天空；鏡頭降到街上拍戲的時候，後面要有黃昏的雲、一層一層的山。天黑的戲換成星空。
function cumulus(g, R, x, y, w, col) { // 一朵積雲：平底、圓頂、夕陽從右下照過來
  const n = 9 + Math.floor(R() * 6), B = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, h = Math.sin(u * Math.PI) ** 0.75; B.push([x + (u - 0.5) * w, y - h * w * (0.10 + R() * 0.11), w * (0.075 + h * 0.085 + R() * 0.03)]); if (h > 0.55 && R() < 0.75) B.push([x + (u - 0.5) * w * 0.8, y - h * w * (0.2 + R() * 0.1), w * (0.06 + R() * 0.05)]); }
  g.save(); g.beginPath(); g.rect(x - w, y - w, w * 2, w * 1.012); g.clip();
  for (const [c, dx, dy, k] of [[col[0], 0, 0, 1], [col[1], 0.10, -0.05, 0.93], [col[2], 0.24, -0.02, 0.72], [col[3], 0.40, 0.04, 0.46]]) { g.fillStyle = c; g.beginPath(); for (const [a, b, r] of B) { g.moveTo(a + r * dx + r * k, b + r * dy); g.arc(a + r * dx, b + r * dy, r * k, 0, 7); } g.fill(); }
  g.restore(); const gr = g.createLinearGradient(0, y - w * 0.05, 0, y + 3); gr.addColorStop(0, hexA(col[4], 0)); gr.addColorStop(1, hexA(col[4], 0.85)); g.save(); g.beginPath(); for (const [a, b, r] of B) { g.moveTo(a + r, b); g.arc(a, b, r, 0, 7); } g.clip(); g.fillStyle = gr; g.fillRect(x - w, y - w * 0.05, w * 2, w * 0.05 + 3); g.restore();
}
function ridge(g, R, W, H, base, amp, step, col, col2, seed) {
  g.beginPath(); g.moveTo(0, H); const P = []; for (let x = 0; x <= W + step; x += step) { const v = Math.sin(x * 0.0021 + seed) * 0.5 + Math.sin(x * 0.0057 + seed * 2.3) * 0.3 + Math.sin(x * 0.0131 + seed * 5.1) * 0.2; P.push([x, H - base - (v * 0.5 + 0.5) * amp - R() * amp * 0.1]); } for (const [x, y] of P) g.lineTo(x, y); g.lineTo(W, H); g.closePath(); const gr = g.createLinearGradient(0, H - base - amp, 0, H); gr.addColorStop(0, col); gr.addColorStop(1, col2); g.fillStyle = gr; g.fill(); return P;
}
function paintTownSky(night) {
  const W = 2880, H = 720, [c, g] = cvs(W, H), R = rng(night ? 9 : 5), gr = g.createLinearGradient(0, 0, 0, H * 0.94);
  (night ? [[0, '#0c1136'], [0.45, '#1b2660'], [0.8, '#36488e'], [1, '#6a74b4']] : [[0, '#7d92d8'], [0.32, '#a9a2dc'], [0.58, '#f0b0be'], [0.8, '#ffc79a'], [1, '#ffe6ac']]).forEach(([k, v]) => gr.addColorStop(k, v)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const sx = W * (night ? 0.545 : 0.54), sy = H * (night ? 0.33 : 0.72), glow = (r, col) => { const q = g.createRadialGradient(sx, sy, 0, sx, sy, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = q; g.fillRect(sx - r, sy - r, r * 2, r * 2); };
  if (night) {
    for (let i = 0; i < 520; i++) { const x = R() * W, y = Math.pow(R(), 1.2) * H * 0.85, r = 0.7 + R() * R() * 2.6; g.fillStyle = `rgba(${R() < 0.3 ? '255,232,190' : '226,236,255'},${0.35 + R() * 0.6})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (r > 2.5) { g.fillRect(x - r * 3, y - 0.5, r * 6, 1); g.fillRect(x - 0.5, y - r * 3, 1, r * 6); } }
    glow(330, 'rgba(200,214,255,0.38)'); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(sx, sy, 46, 0, 7); g.fill(); g.fillStyle = 'rgba(222,206,160,0.55)'; for (const [a, b, r] of [[-14, 8, 11], [12, -14, 8], [18, 16, 6]]) { g.beginPath(); g.arc(sx + a, sy + b, r, 0, 7); g.fill(); }
    const C = ['#28336e', '#34417e', '#445294', '#5a68ac', '#3a4884']; for (const [x, y, w] of [[1190, 330, 330], [1720, 420, 420], [2300, 300, 460], [620, 400, 480], [200, 250, 320], [2700, 460, 380]]) { g.globalAlpha = 0.8; cumulus(g, R, x, y, w, C); } g.globalAlpha = 1;
  } else {
    glow(620, 'rgba(255,240,190,0.62)'); glow(210, 'rgba(255,250,226,0.95)'); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(sx, sy, 52, 0, 7); g.fill();
    for (let i = 0; i < 34; i++) { const x = R() * W, y = H * (0.5 + R() * 0.32), w = 160 + R() * 420; g.fillStyle = `rgba(255,${200 + R() * 40 | 0},${190 + R() * 30 | 0},${0.12 + R() * 0.2})`; g.beginPath(); g.ellipse(x, y, w / 2, 3 + R() * 7, 0, 0, 7); g.fill(); }
    const C = ['#b79ad6', '#e4b2d2', '#ffd0c0', '#fff0d2', '#f2b8c4']; for (const [x, y, w] of [[1215, 335, 390], [1740, 250, 560], [1465, 470, 230], [2330, 390, 520], [640, 300, 600], [210, 440, 430], [2740, 230, 420], [960, 480, 300], [2020, 500, 260]]) cumulus(g, R, x, y, w, C);
    g.strokeStyle = 'rgba(84,66,120,0.75)'; g.lineWidth = 2.6; g.lineCap = 'round'; for (const [x, y, s] of [[1330, 205, 11], [1362, 222, 9], [1302, 232, 8], [1610, 372, 9], [1636, 360, 7]]) { g.beginPath(); g.moveTo(x - s * 1.5, y - s * 0.5); g.quadraticCurveTo(x - s * 0.6, y - s * 0.8, x, y); g.quadraticCurveTo(x + s * 0.6, y - s * 0.8, x + s * 1.5, y - s * 0.5); g.stroke(); }
  }
  const M = night ? [['#2c3876', '#3f4c90', 118, 128, 1.2], ['#222c62', '#303c7a', 74, 92, 4.1], ['#18204c', '#1d2656', 34, 58, 7.7]] : [['#b8a6dc', '#f3c2c8', 118, 132, 1.2], ['#8f9cd0', '#c9b4d4', 74, 96, 4.1], ['#7fae9a', '#8fbd84', 34, 58, 7.7]];
  for (const [a, b, base, amp, seed] of M) { ridge(g, R, W, H, base, amp, 9, a, b, seed); const m = g.createLinearGradient(0, H - base - 10, 0, H - base + 46); m.addColorStop(0, night ? 'rgba(90,110,190,0)' : 'rgba(255,226,206,0)'); m.addColorStop(1, night ? 'rgba(90,110,190,0.22)' : 'rgba(255,226,206,0.42)'); g.fillStyle = m; g.fillRect(0, H - base - 10, W, base + 10); }
  if (night) for (let i = 0; i < 90; i++) { g.fillStyle = R() < 0.75 ? 'rgba(255,214,140,0.9)' : 'rgba(190,220,255,0.9)'; g.fillRect(R() * W, H - 8 - R() * 34, 2.4, 2.4); }
  return c;
}
function drawTownSky(st, F, dark) { // 天空跟著鏡頭走：永遠在很遠很遠的地方
  if (Film.k <= 0) return; if (!st.skyM) { const m = new MeshBuilder(); const im = makeCanvas(2, 2); m.quad(im, [-36, 17.6, -39], [36, 17.6, -39], [36, -0.4, -39], [-36, -0.4, -39], [0, 0, 1]); st.skyM = m.build()[0].mesh; st.skyD = paintTownSky(0); }
  const off = [GL3.target[0] + (Film.tgt ? 0 : 0), 0, 0]; if (dark < 0.985) F.lit.push({ mesh: st.skyM, img: st.skyD, o: { unlit: 1, alphaTest: 0, off } }); if (dark > 0.015) { if (!st.skyN) st.skyN = paintTownSky(1); if (dark >= 0.985) F.lit.push({ mesh: st.skyM, img: st.skyN, o: { unlit: 1, alphaTest: 0, off } }); else F.blend.push({ mesh: st.skyM, img: st.skyN, o: { unlit: 1, alpha: dark, off } }); }
}
