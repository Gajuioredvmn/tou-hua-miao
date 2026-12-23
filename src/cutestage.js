// ================= 賣萌大舞台：被抓到以後的整個畫面 =================
// 以前是一小格漫畫＋一塊半透明黑框；現在整個畫面變成花喵的小劇場，每一招有自己的場景：
//   喵喵叫＝屋頂演唱會、翻肚＝花布大床、蹭腳＝九重葛花徑、歪頭＝大頭貼機、招財＝財神供桌、裝死＝布袋戲台。
// 上半邊人和貓全身演戲，下半邊（舞台的正面）放這一局要玩的東西。玩法規則都沒變，還在 cutegame.js / cutemoves.js。
const CT = {
  ink: '#1d1526',
  // 填色＋墨線
  fs(g, fill, lw = 3.2, ink = CT.ink) { if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.lineJoin = g.lineCap = 'round'; g.stroke(); } },
  lg(g, x0, y0, x1, y1, st) { const q = g.createLinearGradient(x0, y0, x1, y1); for (const [k, c] of st) q.addColorStop(k, c); return q; },
  rg(g, x, y, r0, r1, st) { const q = g.createRadialGradient(x, y, r0, x, y, r1); for (const [k, c] of st) q.addColorStop(k, c); return q; },
  glow(g, x, y, r, col, a = 1) { if (a <= 0.004 || r <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = CT.rg(g, x, y, 0, r, [[0, col], [0.4, hexA(col, 0.45)], [1, hexA(col, 0)]]); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); },
  el(g, x, y, rx, ry, fill, lw = 0, rot = 0, ink) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); CT.fs(g, fill, lw, ink); },
  box(g, x, y, w, h, r, fill, lw = 0, ink) { CM.rr(g, x, y, w, h, r); CT.fs(g, fill, lw, ink); },
  poly(g, P, fill, lw = 0, ink) { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); CT.fs(g, fill, lw, ink); },
  blob(g, P, fill, lw = 0, ink) { curvePath(g, P, true); CT.fs(g, fill, lw, ink); },
  // 以 (x, y) 為中心的愛心，s 大約是半個寬
  heart(g, x, y, s, fill, lw = 0, ink) { g.beginPath(); g.moveTo(x, y + s * 0.95); g.bezierCurveTo(x - s * 1.62, y + s * 0.08, x - s * 1.02, y - s * 1.2, x, y - s * 0.44); g.bezierCurveTo(x + s * 1.02, y - s * 1.2, x + s * 1.62, y + s * 0.08, x, y + s * 0.95); g.closePath(); CT.fs(g, fill, lw, ink); },
  star(g, x, y, r, fill, lw = 0, rot = 0, n = 5, k = 0.48) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot - Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); CT.fs(g, fill, lw); },
  spark(g, x, y, r, fill = '#fff6d0') { g.fillStyle = fill; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x + r * 0.12, y - r * 0.12, x + r, y); g.quadraticCurveTo(x + r * 0.12, y + r * 0.12, x, y + r); g.quadraticCurveTo(x - r * 0.12, y + r * 0.12, x - r, y); g.quadraticCurveTo(x - r * 0.12, y - r * 0.12, x, y - r); g.fill(); },
  petal(g, x, y, s, rot, col) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * 0.95, -s * 0.7, s * 0.7, s * 0.6, 0, s); g.bezierCurveTo(-s * 0.7, s * 0.6, -s * 0.95, -s * 0.7, 0, -s); g.fill(); g.restore(); },
  // 遊戲裡真的花（跟花店賣的是同一張圖）；x, y 是花的中心
  flower(g, t, x, y, h, rot = 0, a = 1) { const f = ctSprig(t), w = h * f.width / f.height; g.save(); if (a !== 1) g.globalAlpha *= a; g.translate(x, y); if (rot) g.rotate(rot); g.drawImage(f, -w / 2, -h * 0.42, w, h); g.restore(); },
  // 一行字：粗墨邊
  text(g, s, x, y, size, col = '#fff', o = {}) { CM.text(g, x, y, s, col, size, o.a === undefined ? 1 : o.a, o); },
  // 紙上的字（沒有描邊）
  ink2(g, s, x, y, size, col = '#3a2a30', o = {}) { g.save(); g.font = `${o.weight || 900} ${size}px ${BOLD_FONT}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; if (o.a !== undefined) g.globalAlpha *= o.a; if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = y = 0; } g.fillStyle = col; g.fillText(s, x, y); g.restore(); },
  // 手寫感的大字：一個一個蹦出來、會抖、上下兩色、白邊＋墨邊
  word(g, s, x, y, size, o = {}) {
    const t = o.t === undefined ? 9 : o.t, C = o.col || ['#fff4b8', '#ff9ec4'], out = o.out || '#c43a6a'; g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.font = `900 ${size}px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (o.a !== undefined) g.globalAlpha *= o.a;
    const L = [...s], w = L.map(c => g.measureText(c).width * 0.98), W = w.reduce((a, b) => a + b, 0); let X = -W / 2; const P = L.map((c, i) => { const k = clamp((t - i * 0.045) / 0.24, 0, 1), z = k <= 0 ? 0 : k < 0.6 ? lerp(0.2, 1.28, smooth(k / 0.6)) : lerp(1.28, 1, smooth((k - 0.6) / 0.4)), q = { c, x: X + w[i] / 2, y: Math.sin(i * 2.1 + (o.wob ? t * 5 : 0)) * size * 0.05 - Math.sin(Math.min(1, k) * Math.PI) * size * 0.3, z, r: Math.sin(i * 1.7) * 0.07 }; X += w[i]; return q; });
    for (const pass of [0, 1, 2]) for (const p of P) { if (p.z <= 0.02) continue; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(p.z, p.z); if (pass === 0) { g.strokeStyle = CT.ink; g.lineWidth = size * 0.36; g.strokeText(p.c, 0, size * 0.03); } else if (pass === 1) { g.strokeStyle = out; g.lineWidth = size * 0.2; g.strokeText(p.c, 0, 0); } else { g.fillStyle = CT.lg(g, 0, -size * 0.5, 0, size * 0.5, [[0, C[0]], [0.52, C[0]], [0.56, C[1]], [1, C[1]]]); g.fillText(p.c, 0, 0); } g.restore(); }
    g.restore(); return W;
  },
  // 對話泡泡：尾巴指向 (tx, ty)
  bubble(g, s, x, y, size, tx, ty, o = {}) {
    const k = o.k === undefined ? 1 : o.k; if (k <= 0.02) return; g.save(); g.font = `900 ${size}px ${BOLD_FONT}`; const L = Array.isArray(s) ? s : [s], tw = Math.max(...L.map(q => g.measureText(q).width)), w = tw + size * 1.5, h = L.length * size * 1.3 + size * 0.85; x = clamp(x, w / 2 + 6, (o.W || 9999) - w / 2 - 6);
    g.translate(x, y); g.scale(k, k); g.rotate(o.rot || 0); const a = Math.atan2(ty - y, tx - x), ex = Math.cos(a) * w * 0.42, ey = Math.sin(a) * h * 0.5, n = size * 0.42, px = -Math.sin(a) * n, py = Math.cos(a) * n, d = Math.min(size * 1.25, Math.hypot(tx - x, ty - y) - h * 0.4);
    const path = () => { g.beginPath(); const N = o.spike ? 26 : 48; for (let i = 0; i <= N; i++) { const q = i / N * TAU, bump = 1 + (o.spike ? (i % 2 ? 0.17 : 0) : Math.sin(q * 5 + 1) * 0.018), e = o.spike ? 0.8 : 0.7, X = Math.sign(Math.cos(q)) * Math.pow(Math.abs(Math.cos(q)), e) * w / 2 * bump * 1.03, Y = Math.sign(Math.sin(q)) * Math.pow(Math.abs(Math.sin(q)), e) * h / 2 * bump * 1.08; g[i ? 'lineTo' : 'moveTo'](X, Y); } g.closePath(); };
    const tail = () => { g.beginPath(); g.moveTo(ex + px, ey + py); g.quadraticCurveTo(ex + Math.cos(a) * d * 0.5 + px * 0.4, ey + Math.sin(a) * d * 0.6 + py * 0.4, ex + Math.cos(a) * d, ey + Math.sin(a) * d); g.quadraticCurveTo(ex + Math.cos(a) * d * 0.4 - px * 0.6, ey + Math.sin(a) * d * 0.4 - py * 0.6, ex - px, ey - py); g.closePath(); };
    g.lineJoin = 'round'; path(); g.lineWidth = 6; g.strokeStyle = CT.ink; g.stroke(); tail(); g.stroke(); g.fillStyle = o.fill || '#fffaf0'; path(); g.fill(); tail(); g.fill();
    L.forEach((q, i) => CT.ink2(g, q, 0, (i - (L.length - 1) / 2) * size * 1.3 + 1, size, o.col || '#2c1f2c')); g.restore();
  },
  // 一張貼著紙膠帶的紙條
  strip(g, s, x, y, size, o = {}) {
    g.save(); g.font = `900 ${size}px ${BOLD_FONT}`; const w = Math.min(o.max || 9999, g.measureText(s).width + size * 1.9), h = size * 1.95; g.translate(x, y); g.rotate(o.rot === undefined ? -0.012 : o.rot); if (o.k !== undefined) g.scale(o.k, o.k);
    g.fillStyle = 'rgba(20,10,30,0.28)'; g.fillRect(-w / 2 + 3, -h / 2 + 5, w, h); g.beginPath(); g.moveTo(-w / 2, -h / 2 + 1); g.lineTo(w / 2, -h / 2); const n = Math.round(w / 11); g.lineTo(w / 2, h / 2); for (let i = n; i >= 0; i--) g.lineTo(-w / 2 + i * w / n, h / 2 + (i % 2 ? 2.6 : 0)); g.closePath(); CT.fs(g, o.fill || '#fff8e6', 3);
    for (const q of [-1, 1]) { g.save(); g.translate(q * (w / 2 - 4), -h / 2 + 4); g.rotate(q * 0.7); g.fillStyle = o.tape || 'rgba(255,170,190,0.85)'; g.fillRect(-15, -6, 30, 12); g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = -12; i < 14; i += 8) g.fillRect(i, -6, 3, 12); g.restore(); }
    CT.ink2(g, s, 0, 1, Math.min(size, size * (w - size * 1.2) / Math.max(1, g.measureText(s).width)), o.col || '#4a2438'); g.restore(); return w;
  },
  // ---------- 貓掌 ----------
  // 掌心朝你的大貓掌：press 0～1 是被按下去多少
  paw(g, x, y, R, o = {}) {
    const P = o.coat || coatNow(), p = o.press || 0, up = (1 - p) * R * 0.16, fur = o.fur || P.white || '#fff6e8', dk = o.dark || shade(P.fur, -0.12); g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.s) g.scale(o.s, o.s); g.scale(1 + p * 0.05, 1 - p * 0.05);
    const T = [[-0.66, -0.52, 0.36], [-0.24, -0.86, 0.38], [0.24, -0.86, 0.38], [0.66, -0.52, 0.36]], sil = (e, dy, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, dy, R * 0.94 + e, R * 0.86 + e, 0, 0, TAU); g.fill(); for (const [a, b, r] of T) { g.beginPath(); g.arc(a * R, b * R + dy, r * R + e, 0, TAU); g.fill(); } }, lw = Math.max(2.4, R * 0.07);
    if (!o.flat) { g.fillStyle = 'rgba(20,8,30,0.32)'; g.beginPath(); g.ellipse(0, R * 0.42, R * 1.12, R * 0.78, 0, 0, TAU); g.fill(); sil(lw, R * 0.16, CT.ink); sil(0, R * 0.16, dk); }
    const d = o.flat ? 0 : R * 0.16 - up; sil(lw, d, CT.ink); sil(0, d, fur); g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(-R * 0.4, d - R * 0.1, R * 0.4, R * 0.46, 0.4, 0, TAU); g.fill();
    const pk = o.pad || '#ff9fb8', pd = shade(pk, -0.18); for (const [dy, c] of [[R * 0.035, pd], [0, pk]]) { g.fillStyle = c; curvePath(g, [[0, -R * 0.2 + dy + d], [R * 0.36, R * 0.06 + dy + d], [R * 0.44, R * 0.4 + dy + d], [R * 0.16, R * 0.46 + dy + d], [0, R * 0.4 + dy + d], [-R * 0.16, R * 0.46 + dy + d], [-R * 0.44, R * 0.4 + dy + d], [-R * 0.36, R * 0.06 + dy + d]], true); g.fill(); for (const [a, b, r] of T) { g.beginPath(); g.ellipse(a * R * 0.96, b * R * 0.94 + dy + d + R * 0.05, r * R * 0.56, r * R * 0.68, a * 0.5, 0, TAU); g.fill(); } }
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-R * 0.16, R * 0.06 + d, R * 0.13, R * 0.07, -0.5, 0, TAU); g.fill(); for (const [a, b, r] of T) { g.beginPath(); g.ellipse(a * R * 0.96 - r * R * 0.16, b * R * 0.94 + d - R * 0.03, r * R * 0.16, r * R * 0.12, -0.4, 0, TAU); g.fill(); } g.restore();
  },
  // 第一人稱的貓手：從畫面外伸進來，手背朝你；(x1, y1) 是腳掌
  arm(g, x0, y0, x1, y1, w, o = {}) {
    const P = o.coat || coatNow(), a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0), lw = Math.max(3, w * 0.075); g.save(); g.translate(x0, y0); g.rotate(a); const W0 = w * 0.62, W1 = w * 0.46, r = w * 0.62;
    const tube = e => { g.beginPath(); g.moveTo(-6, -W0 - e); g.bezierCurveTo(l * 0.5, -W0 * 0.96 - e, l * 0.8, -W1 - e, l, -W1 * 1.04 - e); g.lineTo(l, W1 * 1.04 + e); g.bezierCurveTo(l * 0.8, W1 + e, l * 0.5, W0 * 0.96 + e, -6, W0 + e); g.closePath(); }, toes = (e, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(l + r * 0.1, 0, r * 0.95 + e, r * 0.92 + e, 0, 0, TAU); g.fill(); for (const [q, d] of [[-0.6, 0.42], [-0.2, 0.66], [0.22, 0.66], [0.62, 0.42]]) { g.beginPath(); g.ellipse(l + r * (0.1 + d), q * r, r * 0.4 + e, r * 0.3 + e, 0, 0, TAU); g.fill(); } };
    tube(lw); g.fillStyle = CT.ink; g.fill(); toes(lw, CT.ink); tube(0); g.fillStyle = CT.lg(g, 0, -W0, 0, W0, [[0, P.furL], [0.45, P.fur], [1, P.furD]]); g.fill(); g.save(); tube(0); g.clip(); if (!P.plain) for (let i = 0, x = l - r * 0.9; x > -10; x -= w * 0.52, i++) { g.fillStyle = P.stripe; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(x, -W0 * 1.1); g.quadraticCurveTo(x + w * 0.2, 0, x - w * 0.02, W0 * 1.1); g.quadraticCurveTo(x + w * 0.02, 0, x - w * 0.15, -W0 * 1.1); g.fill(); } g.globalAlpha = 1; g.restore();
    toes(0, o.sock || P.white || '#fff6e8'); g.strokeStyle = 'rgba(60,30,30,0.45)'; g.lineWidth = lw * 0.62; for (const q of [-0.4, 0.01, 0.42]) { g.beginPath(); g.moveTo(l + r * 0.52, q * r); g.lineTo(l + r * 0.98, q * r * 0.96); g.stroke(); } if (o.claw) { g.fillStyle = '#fffdf6'; for (const q of [-0.6, -0.2, 0.22, 0.62]) { const d = Math.abs(q) > 0.4 ? 0.82 : 1.06; g.beginPath(); g.moveTo(l + r * d, q * r - 3); g.lineTo(l + r * (d + 0.3), q * r); g.lineTo(l + r * d, q * r + 3); g.closePath(); CT.fs(g, '#fffdf6', 2); } } g.restore();
  },
  // ---------- 進度：花苞一朵一朵開 ----------
  bud(g, x, y, s, st, t, type, k = 1) { // st：null 花苞、'on' 正在等、true 開花、'gold' 完美、false 枯掉
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
    if (st === true || st === 'gold') { const z = k < 1 ? (k < 0.6 ? lerp(0.2, 1.35, smooth(k / 0.6)) : lerp(1.35, 1, smooth((k - 0.6) / 0.4))) : 1 + Math.sin(t * 3 + x) * 0.03; if (st === 'gold') CT.glow(g, 0, -2, 24, '#ffe27a', 0.85); g.scale(z, z); CT.flower(g, type, 0, 0, 34, Math.sin(t * 1.7 + x) * 0.08); if (st === 'gold') CT.spark(g, 9, -12, 5 + Math.sin(t * 6 + x) * 1.6, '#fffbe0'); }
    else if (st === false) { g.strokeStyle = CT.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 15); g.quadraticCurveTo(-1, 2, 7, -3); g.stroke(); g.strokeStyle = '#8a7a5a'; g.lineWidth = 2.4; g.stroke(); CT.blob(g, [[6, -6], [12, -2], [11, 7], [6, 8], [3, 2]], '#9a7f6a', 2.4); }
    else { const on = st === 'on', b = on ? 1 + Math.sin(t * 9) * 0.09 : 1; g.strokeStyle = CT.ink; g.lineWidth = 5.4; g.beginPath(); g.moveTo(0, 16); g.lineTo(0, 2); g.stroke(); g.strokeStyle = '#6cb05a'; g.lineWidth = 2.6; g.stroke(); for (const q of [-1, 1]) CT.blob(g, [[0, 11], [q * 6, 5], [q * 10, 6], [q * 5, 12]], '#7cc268', 2); g.scale(b, b); CT.blob(g, [[0, -14], [5.6, -6], [5, 2], [0, 5], [-5, 2], [-5.6, -6]], on ? '#ffd9e6' : '#f2b6ca', 2.6); CT.blob(g, [[0, 5.4], [-5.6, 1.6], [-4.4, -3], [0, 0.6], [4.4, -3], [5.6, 1.6]], '#6cb05a', 1.8); if (on) { g.globalAlpha = 0.5 + Math.sin(t * 9) * 0.4; g.strokeStyle = '#ffe27a'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, -3, 17, 0, TAU); g.stroke(); } }
    g.restore();
  },
  buds(g, cx, y, S, t, o = {}) { const n = S.length, gap = Math.min(o.gap || 38, (o.w || 340) / n), s = Math.min(1, gap / 32) * (o.s || 1); g.strokeStyle = CT.ink; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - n * gap / 2 - 4, y + 17 * s); g.quadraticCurveTo(cx, y + 22 * s, cx + n * gap / 2 + 4, y + 17 * s); g.stroke(); g.strokeStyle = '#8a6a44'; g.lineWidth = 3; g.stroke(); S.forEach((q, i) => { const st = q && q.st !== undefined ? q.st : q; CT.bud(g, cx + (i - (n - 1) / 2) * gap, y, s, st, t, (o.types || ['rose'])[i % (o.types || ['rose']).length], q && q.k !== undefined ? q.k : 1); }); },
  // 藤蔓：從左長到右，長到底的大花就開了
  vine(g, x, y, w, p, t, o = {}) {
    p = clamp(p, 0, 1); const f = u => [x + u * w, y + Math.sin(u * 13 + 0.6) * 4]; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(20,10,30,0.32)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); g.strokeStyle = 'rgba(255,246,232,0.3)'; g.lineWidth = 3; g.setLineDash([2, 8]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); g.setLineDash([]);
    const N = 34, m = Math.max(1, Math.round(N * p)), path = () => { g.beginPath(); for (let i = 0; i <= m; i++) { const q = f(p * i / m); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } }; path(); g.strokeStyle = CT.ink; g.lineWidth = 9; g.stroke(); path(); g.strokeStyle = '#6cb05a'; g.lineWidth = 4.6; g.stroke();
    for (let i = 1; i < 14; i++) { const u = i / 14; if (u > p) break; const k = clamp((p - u) * 14, 0, 1), q = f(u), s = i % 2 ? 1 : -1; g.save(); g.translate(q[0], q[1]); g.scale(k, k); if (i % 4 === 2) CT.flower(g, (o.types || ['periwinkle'])[(i >> 2) % (o.types || ['periwinkle']).length], 0, s * 4, 21, Math.sin(t * 2 + i) * 0.15); else CT.blob(g, [[0, 0], [5, s * 7], [11, s * 9], [7, s * 2]], '#8ad070', 2); g.restore(); }
    const e = f(p); if (p < 0.985) { g.strokeStyle = CT.ink; g.lineWidth = 6; g.beginPath(); g.arc(e[0] + 4, e[1] - 4, 4, 0.8, 5.4); g.stroke(); g.strokeStyle = '#8ad070'; g.lineWidth = 3; g.stroke(); } CT.bud(g, x + w + 8, y - 1, 0.92, p > 0.985 ? true : null, t, o.goal || 'peony'); g.restore();
  },
  // 計時：一條貓尾巴，越來越短；快沒了會炸毛
  tail(g, x, y, w, k, t) {
    const P = coatNow(), lo = k < 0.3 ? 1 : 0, L = Math.max(16, (w - 26) * k), sh = lo ? Math.sin(t * 40) * 1.4 : 0, f = u => [x + 24 + u * L, y + sh + Math.sin(u * L * 0.035 - t * 4) * 3.4 * (0.3 + u)], th = lo ? 13 + Math.sin(t * 22) * 1.6 : 11.5, N = 26, line = (a, b, wd, c) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); for (let i = 0; i <= N; i++) { const q = f(a + (b - a) * i / N); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } g.stroke(); };
    g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgba(16,8,28,0.38)'; g.lineWidth = 18; g.beginPath(); g.moveTo(x + 24, y); g.lineTo(x + w - 8, y); g.stroke(); line(0, 1, th + 7, CT.ink); line(0, 1, th, lo ? shade(P.fur, 0.12) : P.fur); g.save(); g.globalAlpha = 0.5; g.translate(0, -2.4); line(0, 1, th * 0.36, P.furL); g.restore();
    if (!P.plain) for (let u = 14; u < L - 12; u += 21) { const q = f(u / L), r = f(Math.min(1, (u + 5) / L)); g.strokeStyle = P.stripe; g.lineWidth = 6; g.lineCap = 'butt'; const a = Math.atan2(r[1] - q[1], r[0] - q[0]) + Math.PI / 2; g.beginPath(); g.moveTo(q[0] - Math.cos(a) * th * 0.5, q[1] - Math.sin(a) * th * 0.5); g.quadraticCurveTo(q[0] + 4, q[1], q[0] + Math.cos(a) * th * 0.5, q[1] + Math.sin(a) * th * 0.5); g.stroke(); } g.lineCap = 'round'; line(Math.max(0, 1 - 11 / L), 1, th, P.stripe);
    // 屁股：從左邊露出來
    CT.el(g, x + 8, y + 5, 21, 18, CT.ink); CT.el(g, x + 7, y + 5, 18, 15, P.fur); CT.el(g, x + 5, y - 1, 11, 6, P.furL); if (!P.plain) { g.strokeStyle = P.stripe; g.lineWidth = 3.4; for (const d of [-3, 6]) { g.beginPath(); g.moveTo(x + d, y - 8); g.quadraticCurveTo(x + d + 3, y - 1, x + d + 1, y + 4); g.stroke(); } } CT.el(g, x + 17, y + 17, 9, 5.4, CT.ink); CT.el(g, x + 17, y + 16.4, 6.6, 3.4, P.white || '#fff'); g.restore();
  },
  // 心動溫度計：玻璃愛心，裡面的水會晃
  melt(g, x, y, s, p, t, o = {}) {
    const k = 1 + (p > 0.75 ? Math.sin(t * 11) * 0.06 : 0) + (o.hit || 0) * 0.25; g.save(); g.translate(x, y); g.scale(k, k); if (p > 0.05) CT.glow(g, 0, 0, s * 2.4, '#ff86a8', 0.25 + p * 0.5); CT.heart(g, 0, 0, s, 'rgba(48,26,60,0.78)', 7); g.save(); CT.heart(g, 0, 0, s); g.clip(); const top = s * 0.98 - p * s * 1.9; g.fillStyle = CT.lg(g, 0, -s, 0, s, [[0, '#ffb0c8'], [1, '#ff4a86']]); g.beginPath(); g.moveTo(-s * 1.4, s * 1.2); for (let i = 0; i <= 12; i++) { const X = -s * 1.4 + i / 12 * s * 2.8; g.lineTo(X, top + Math.sin(X * 0.22 + t * 6) * s * 0.07); } g.lineTo(s * 1.4, s * 1.2); g.fill(); for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i * 0.27) % 1; g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(Math.sin(i * 2.4) * s * 0.55, s * 0.85 - u * p * s * 1.8, s * 0.07 * (1.2 - u), 0, TAU); g.fill(); } g.restore(); CT.heart(g, 0, 0, s, null, 3, '#fff6f0'); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = s * 0.14; g.lineCap = 'round'; g.beginPath(); g.arc(-s * 0.5, -s * 0.32, s * 0.36, Math.PI * 1.05, Math.PI * 1.5); g.stroke(); g.restore();
  },
};
// 花的大圖：店裡的小圖示放大會糊，這裡用同一支筆重畫一張四倍大的
const CT_FL = new Map(); function ctSprig(t) { let c = CT_FL.get(t); if (c) return c; const a = TOX, b = TOY; c = withPen(VXR, () => { VXR.begin(12, 14, 11, { pad: 3 }); TOX = 6; TOY = 14; drawSprig(t); return VXR.end(); }); TOX = a; TOY = b; CT_FL.set(t, c); return c; }
// 紙的顆粒：整張畫蓋一層，才不會像色塊
let CT_GRAIN = null; function ctGrain(g, W, H, a) { if (!CT_GRAIN) { const [c, q] = cvs(128, 128), R = rng(3), d = q.createImageData(128, 128); for (let i = 0; i < 128 * 128; i++) { const v = R() < 0.5 ? 0 : 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = R() * 60; } q.putImageData(d, 0, 0); CT_GRAIN = c; } g.save(); g.globalAlpha = a; g.fillStyle = g.createPattern(CT_GRAIN, 'repeat'); g.fillRect(0, 0, W, H); g.restore(); }

// ---------- 版面：哪裡演戲、哪裡玩 ----------
let CST_SAFE = null;
function cuteLay(W, H) {
  if (!CST_SAFE || CST_SAFE.W !== W || CST_SAFE.H !== H) { let t = 0, b = 0; try { const s = getComputedStyle(document.getElementById('ui')); t = parseFloat(s.paddingTop) || 0; b = parseFloat(s.paddingBottom) || 0; } catch (e) { } CST_SAFE = { W, H, t, b }; }
  const top = CST_SAFE.t + 10, bot = H - CST_SAFE.b - 12, land = W > H * 1.05;
  if (land) { const fy = H * 0.84, K = Math.min((fy - top - 66) / 56, W * 0.46 / 74); return { W, H, land, top, fy, hor: fy - 5 * K, K, S: K * 0.77, cx: W * 0.17, mx: W * 0.39, x0: 0, x1: W * 0.52, front: fy + 5.5 * K, P: { x: W * 0.535, y: top + 62, w: W * 0.44, h: bot - top - 62 }, help: [W * 0.755, top + 30], tail: [16, top + 6, W * 0.46], key: `${W}x${H}` }; }
  const pw = Math.min(W - 24, 470), fy = Math.round(clamp(H * 0.5, 236, 520)), K = Math.min(Math.min(W, 560) / 76, (fy - top - 84) / 56), front = fy + 6.4 * K, py = front + 52;
  return { W, H, land, top, fy, hor: fy - 6 * K, K, S: K * 0.77, cx: W / 2 - Math.min(W, 560) * 0.185, mx: W / 2 + Math.min(W, 560) * 0.27, x0: 0, x1: W, front, P: { x: (W - pw) / 2, y: py, w: pw, h: bot - py }, help: [W / 2, front + 22], tail: [(W - pw) / 2 + 2, top + 8, pw - 6], key: `${W}x${H}` };
}
