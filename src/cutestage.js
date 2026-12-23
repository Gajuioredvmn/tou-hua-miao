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
  // 對話泡泡：尾巴指向 (tx, ty)；o.right：右邊不要超過這裡（不擋到巨人的臉和頭髮），太寬就多折一行
  bubble(g, s, x, y, size, tx, ty, o = {}) {
    const k = o.k === undefined ? 1 : o.k; if (k <= 0.02) return; g.save(); g.font = `900 ${size}px ${BOLD_FONT}`; let L = Array.isArray(s) ? s : [s]; const mw = () => Math.max(...L.map(q => g.measureText(q).width)); if (o.right && L.length < 3 && mw() + size * 1.5 + 6 > o.right) { const j = L.join(''), n = Math.max(5, Math.ceil(j.length / 3)), P = '，！？…～、。」）', R = []; let q = ''; for (let i = 0; i < j.length; i++) { q += j[i]; if (q.length >= n && !P.includes(j[i + 1])) { R.push(q); q = ''; } } if (q) R.push(q); L = R; } const tw = mw(), w = tw + size * 1.5, h = L.length * size * 1.3 + size * 0.85; if (o.right) x = Math.min(x, o.right - w / 2); x = clamp(x, w / 2 + 6, (o.W || 9999) - w / 2 - 6);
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
    const P = o.coat || coatNow(), M = o.mitt ? this.mitt() : null, p = o.press || 0, up = (1 - p) * R * 0.16, fur = o.fur || (M ? (M.sock ? shade(M.c, 0.1) : P.furL) : P.white || '#fff6e8'), tc = M && M.sock ? M.sock.toe : fur, dk = o.dark || shade(P.fur, -0.12), solid = fur[0] === '#'; g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.s) g.scale(o.s, o.s); g.scale(1 + p * 0.05, 1 - p * 0.05);
    const T = [[-0.66, -0.52, 0.36], [-0.24, -0.86, 0.38], [0.24, -0.86, 0.38], [0.66, -0.52, 0.36]], lw = Math.max(1.8, R * 0.05), sil = (e, dy, c, ct) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, dy, R * 0.94 + e, R * 0.86 + e, 0, 0, TAU); g.fill(); g.fillStyle = ct || c; for (const [a, b, r] of T) { g.beginPath(); g.arc(a * R, b * R + dy, r * R + e, 0, TAU); g.fill(); } };
    if (!o.flat) { g.fillStyle = 'rgba(20,8,30,0.32)'; g.beginPath(); g.ellipse(0, R * 0.42, R * 1.12, R * 0.78, 0, 0, TAU); g.fill(); sil(lw * 1.3, R * 0.16, CT.ink); sil(0, R * 0.16, dk); }
    const d = o.flat ? 0 : R * 0.16 - up; sil(lw, d, o.flat && solid ? P.out : CT.ink);
    if (solid) { // 圓鼓鼓的掌：上面亮、邊邊暗
      g.fillStyle = CT.rg(g, -R * 0.28, d - R * 0.3, R * 0.08, R * 1.25, [[0, shade(fur, 0.5)], [0.5, fur], [1, shade(fur, -0.2)]]); g.beginPath(); g.ellipse(0, d, R * 0.94, R * 0.86, 0, 0, TAU); g.fill(); for (const [a, b, r] of T) { g.fillStyle = hexA(shade(fur, -0.55), 0.35); g.beginPath(); g.arc(a * R, b * R + d + r * R * 0.1, r * R * 1.03, 0.2, Math.PI - 0.2); g.fill(); g.fillStyle = CT.rg(g, a * R - r * R * 0.3, b * R + d - r * R * 0.4, r * R * 0.08, r * R * 1.25, [[0, shade(tc, 0.5)], [0.55, tc], [1, shade(tc, -0.2)]]); g.beginPath(); g.arc(a * R, b * R + d, r * R, 0, TAU); g.fill(); }
      if (R > 18) { g.strokeStyle = hexA(shade(fur, -0.4), 0.2); g.lineWidth = Math.max(0.8, R * 0.018); g.beginPath(); for (let i = 0; i < 34; i++) { const a = i * 2.399, q = R * (0.6 + ((i * 0.7549) % 1) * 0.3), X = Math.cos(a) * q, Y = Math.sin(a) * q * 0.9; if (Y < -R * 0.3) continue; g.moveTo(X, d + Y); g.lineTo(X * 1.09, d + Y * 1.09); } g.stroke(); }
    } else sil(0, d, fur);
    // 肉球：粉嫩嫩、有一點反光
    const pk = o.pad || '#ff9fb8', pd = shade(pk, -0.2), BP = dy => curvePath(g, [[0, -R * 0.2 + dy + d], [R * 0.36, R * 0.06 + dy + d], [R * 0.44, R * 0.4 + dy + d], [R * 0.16, R * 0.46 + dy + d], [0, R * 0.4 + dy + d], [-R * 0.16, R * 0.46 + dy + d], [-R * 0.44, R * 0.4 + dy + d], [-R * 0.36, R * 0.06 + dy + d]], true), tb = (a, b, r, dy, k) => { g.beginPath(); g.ellipse(a * R * 0.96, b * R * 0.94 + dy + d + R * 0.05, r * R * 0.56 * k, r * R * 0.68 * k, a * 0.5, 0, TAU); };
    g.fillStyle = pd; BP(R * 0.03); g.fill(); for (const [a, b, r] of T) { tb(a, b, r, R * 0.025, 1.04); g.fill(); } g.fillStyle = solid ? CT.rg(g, -R * 0.14, d + R * 0.02, R * 0.04, R * 0.62, [[0, shade(pk, 0.45)], [0.45, pk], [1, shade(pk, -0.12)]]) : pk; BP(0); g.fill(); for (const [a, b, r] of T) { g.fillStyle = solid ? CT.rg(g, a * R * 0.96 - r * R * 0.18, b * R * 0.94 + d - R * 0.02, r * R * 0.05, r * R * 0.8, [[0, shade(pk, 0.45)], [0.5, pk], [1, shade(pk, -0.12)]]) : pk; tb(a, b, r, 0, 1); g.fill(); }
    if (solid) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-R * 0.16, R * 0.05 + d, R * 0.12, R * 0.055, -0.5, 0, TAU); g.fill(); for (const [a, b, r] of T) { g.beginPath(); g.ellipse(a * R * 0.96 - r * R * 0.18, b * R * 0.94 + d - R * 0.04, r * R * 0.15, r * R * 0.1, -0.4, 0, TAU); g.fill(); } } g.restore();
  },
  // 貓手的顏色：跟身上穿的襪子一樣（沒穿就是牠自己的毛色）
  mitt(coat, gear) { const P = coat || coatNow(), G2 = gear !== undefined ? gear : coat ? null : gearNow(), k = G2 && G2.socks ? GEARC.sock[G2.socks] : null; return k ? { c: k.c, sock: k, pad: '#ff9fb8' } : { c: P.paw || P.fur, sock: null, pad: '#ff9fb8' }; },
  // 第一人稱的貓手：從畫面外伸進來，手背朝你；(x1, y1) 是腳掌
  arm(g, x0, y0, x1, y1, w, o = {}) {
    const P = o.coat || coatNow(), M = this.mitt(o.coat, o.gear), a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0), lw = Math.max(2.2, w * 0.05); g.save(); g.lineCap = g.lineJoin = 'round'; g.translate(x0, y0); g.rotate(a); const W0 = w * 0.62, W1 = w * 0.44, r = w * 0.6, up = Math.cos(a) >= 0 ? -1 : 1;
    const tube = e => { g.beginPath(); g.moveTo(-6, -W0 - e); g.bezierCurveTo(l * 0.5, -W0 * 0.94 - e, l * 0.78, -W1 - e, l, -W1 * 1.04 - e); g.lineTo(l, W1 * 1.04 + e); g.bezierCurveTo(l * 0.78, W1 + e, l * 0.5, W0 * 0.94 + e, -6, W0 + e); g.closePath(); }, half = x => lerp(W0, W1, smooth(clamp(x / l, 0, 1)));
    const TO = [[-0.62, 0.4, 0.32], [-0.21, 0.62, 0.35], [0.23, 0.62, 0.35], [0.64, 0.4, 0.32]], toes = (e, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(l + r * 0.08, 0, r * 0.92 + e, r * 0.9 + e, 0, 0, TAU); g.fill(); for (const [q, d, k] of TO) { g.beginPath(); g.ellipse(l + r * (0.1 + d), q * r, r * (k + 0.08) + e, r * k * 0.86 + e, 0, 0, TAU); g.fill(); } };
    tube(lw); g.fillStyle = P.out; g.fill(); toes(lw, P.out);
    // 手臂：圓柱的光影、虎斑、一根一根的短毛
    tube(0); const c0 = up < 0 ? -1 : 1; g.fillStyle = CT.lg(g, 0, c0 * W0, 0, -c0 * W0, [[0, shade(P.furL, 0.12)], [0.3, P.furL], [0.58, P.fur], [1, shade(P.furD, -0.14)]]); g.fill(); g.save(); tube(0); g.clip();
    if (!P.plain) for (let i = 0, x = l - r * 1.25; x > -w * 0.3; x -= w * 0.46, i++) { const h = half(x), t = w * (0.11 + (i % 2) * 0.035), k = 0.5 + (i % 3) * 0.12; for (const [al, z] of [[0.35, 1.5], [0.9, 1]]) { g.fillStyle = hexA(P.stripe, al); g.beginPath(); g.moveTo(x - t * z, -h * 1.1); g.quadraticCurveTo(x + w * 0.1 - t * z * 0.4, -h * 0.4, x + w * 0.13, h * k); g.quadraticCurveTo(x + w * 0.1 + t * z * 0.9, -h * 0.4, x + t * z, -h * 1.1); g.fill(); g.beginPath(); g.moveTo(x - t * z * 0.8 - w * 0.03, h * 1.1); g.quadraticCurveTo(x + w * 0.02, h * 0.86, x + w * 0.06, h * (k + 0.16)); g.quadraticCurveTo(x + w * 0.08 + t * z * 0.4, h * 0.9, x + t * z * 0.7, h * 1.1); g.fill(); } }
    for (const [c, al, lw2, sd] of [[P.furD, 0.5, 1.5, 1], [shade(P.furL, 0.3), 0.55, 1.3, 7], [P.stripe, 0.3, 1.3, 13]]) { g.strokeStyle = hexA(c, al); g.lineWidth = Math.max(0.9, w * 0.022 * lw2); g.beginPath(); for (let i = 0; i < 64; i++) { const x = ((i * 0.7549 + sd * 0.137) % 1) * l, y = (((i * 0.5698 + sd * 0.271) % 1) * 2 - 1) * half(x) * 0.94; g.moveTo(x, y); g.lineTo(x + w * 0.11, y + y * 0.012); } g.stroke(); }
    g.restore();
    // 襪子：鬆緊帶的邊
    if (M.sock) { const x = l - r * 1.5, h = half(x); g.save(); tube(0); g.clip(); const curve = d => { g.beginPath(); g.moveTo(x + d, -h * 1.2); g.quadraticCurveTo(x + d + w * 0.16, 0, x + d, h * 1.2); }; curve(0); g.lineTo(l + r, h * 1.4); g.lineTo(l + r, -h * 1.4); g.closePath(); g.fillStyle = CT.lg(g, 0, c0 * W1 * 1.1, 0, -c0 * W1 * 1.1, [[0, shade(M.c, 0.34)], [0.45, shade(M.c, 0.08)], [1, shade(M.c, -0.3)]]); g.fill(); curve(w * 0.09); g.strokeStyle = shade(M.c, 0.26); g.lineWidth = w * 0.17; g.stroke(); for (const d of [0.02, 0.07, 0.12, 0.17]) { curve(w * d); g.strokeStyle = shade(M.c, d === 0.17 ? -0.4 : 0.5); g.lineWidth = Math.max(0.8, w * 0.016); g.stroke(); } g.restore(); }
    // 手掌：四根圓圓的腳趾（襪子是白腳尖，像貓真的白手套）
    const TC = M.sock ? M.sock.toe : shade(M.c, 0.12), paw = () => { g.beginPath(); g.ellipse(l + r * 0.08, 0, r * 0.92, r * 0.9, 0, 0, TAU); for (const [q, d, k] of TO) { g.moveTo(l + r * (0.1 + d) + r * (k + 0.08), q * r); g.ellipse(l + r * (0.1 + d), q * r, r * (k + 0.08), r * k * 0.86, 0, 0, TAU); } };
    g.save(); paw(); g.clip(); g.fillStyle = CT.rg(g, l - r * 0.1, c0 * r * 0.5, r * 0.1, r * 1.8, [[0, shade(M.c, 0.32)], [0.45, shade(M.c, 0.04)], [1, shade(M.c, -0.3)]]); g.fillRect(l - r * 2, -r * 2, r * 4, r * 4);
    if (M.sock) { g.strokeStyle = hexA(shade(M.c, 0.5), 0.26); g.lineWidth = Math.max(0.8, w * 0.014); g.beginPath(); for (let a = -r * 1.2; a < r * 0.5; a += r * 0.15) for (let b = -r; b < r; b += r * 0.17) { g.moveTo(l + a, b); g.lineTo(l + a + r * 0.075, b + r * 0.085); g.lineTo(l + a, b + r * 0.17); } g.stroke(); }
    else { g.strokeStyle = hexA(shade(P.furL, 0.3), 0.5); g.lineWidth = Math.max(0.9, w * 0.024); g.beginPath(); for (let i = 0; i < 24; i++) { const x = l - r * 0.7 + ((i * 0.7549) % 1) * r * 1.2, y = (((i * 0.5698) % 1) * 2 - 1) * r * 0.7; g.moveTo(x, y); g.lineTo(x + w * 0.09, y); } g.stroke(); }
    for (const [q, d, k] of [TO[0], TO[3], TO[1], TO[2]]) { const X = l + r * (0.13 + d), Y = q * r, rx = r * (k + 0.06), ry = r * (k * 0.9); g.fillStyle = hexA(M.sock ? shade(M.c, -0.45) : P.stripe, 0.5); g.beginPath(); g.ellipse(X - r * 0.035, Y, rx * 1.06, ry * 1.1, 0, 0, TAU); g.fill(); g.fillStyle = CT.rg(g, X + rx * 0.12, Y + c0 * ry * 0.35, rx * 0.05, rx * 1.15, [[0, shade(TC, 0.5)], [0.5, TC], [1, shade(TC, M.sock && M.sock.c === '#2c2c3a' ? -0.22 : -0.28)]]); g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, TAU); g.fill(); }
    g.restore();
    if (o.claw) for (const [q, d, k] of TO) { const X = l + r * (0.14 + d + k); g.beginPath(); g.moveTo(X, q * r - 3); g.quadraticCurveTo(X + r * 0.2, q * r - 2, X + r * 0.32, q * r + 1); g.quadraticCurveTo(X + r * 0.16, q * r + 3, X, q * r + 3); g.closePath(); CT.fs(g, '#fffdf6', 1.6); } g.restore();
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
    const P = coatNow(), M = this.mitt(), lo = k < 0.3 ? 1 : 0, L = Math.max(16, (w - 34) * k), sh = lo ? Math.sin(t * 40) * 1.4 : 0, C3 = this.tailCat && this.tailCat(), x0 = C3 ? x + 12 : x + 30, f = u => [x0 + u * L, y + sh + Math.sin(u * L * 0.035 - t * 4) * 3.4 * (0.25 + u) + (C3 ? 12 * Math.pow(Math.max(0, 1 - u * L / 34), 2) : 0)], th = lo ? 13 + Math.sin(t * 22) * 1.4 : 11.5, N = 30;
    const nor = u => { const a = f(Math.max(0, u - 0.01)), b = f(Math.min(1, u + 0.01)), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; }, line = (a, b, wd, c, off = 0) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); for (let i = 0; i <= N; i++) { const u = a + (b - a) * i / N, q = f(u), n = off ? nor(u) : [0, 0]; g[i ? 'lineTo' : 'moveTo'](q[0] + n[0] * off, q[1] + n[1] * off); } g.stroke(); };
    g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgba(16,8,28,0.4)'; g.lineWidth = 17; g.beginPath(); g.moveTo(x0, y); g.lineTo(x + w - 8, y); g.stroke();
    // 尾巴：圓圓的一條，上面亮、下面暗，一圈一圈的花紋，尾尖是黑的
    const base = lo ? shade(P.fur, 0.1) : P.fur; line(0, 1, th + 4.6, P.out); if (lo) { g.strokeStyle = P.out; g.lineWidth = 2.2; g.beginPath(); for (let u = 0.02; u < 1; u += 7 / L) for (const s of [-1, 1]) { const q = f(u), n = nor(u); g.moveTo(q[0] + n[0] * s * th * 0.45, q[1] + n[1] * s * th * 0.45); g.lineTo(q[0] + n[0] * s * (th * 0.5 + 4.4) + 3, q[1] + n[1] * s * (th * 0.5 + 4.4)); } g.stroke(); }
    line(0, 1, th, base); line(0, 1, th * 0.42, hexA(P.furD, 0.55), th * 0.27); line(0, 1, th * 0.4, hexA(P.furL, 0.7), -th * 0.22);
    if (!P.plain) for (let u = 13; u < L - 13; u += 19) { const w2 = 3.1 + ((u * 7) % 5) * 0.28; for (const [al, z] of [[0.35, 1.45], [0.92, 1]]) { const q = f(u / L), n = nor(u / L), a = [q[0] - n[0] * th * 0.5, q[1] - n[1] * th * 0.5], b = [q[0] + n[0] * th * 0.5, q[1] + n[1] * th * 0.5]; g.fillStyle = hexA(P.stripe, al); g.beginPath(); g.moveTo(a[0] - w2 * z, a[1]); g.quadraticCurveTo(q[0] + 3.4 - w2 * z * 0.7, q[1], b[0] - w2 * z * 0.6, b[1]); g.lineTo(b[0] + w2 * z * 0.6, b[1]); g.quadraticCurveTo(q[0] + 3.4 + w2 * z * 0.7, q[1], a[0] + w2 * z, a[1]); g.closePath(); g.fill(); } }
    const tp = Math.max(0, 1 - 13 / L); line(tp, 1, th, P.tip || P.stripe); line(Math.min(1, tp + 2 / L), 1, th * 0.26, hexA(shade(P.furL, 0.2), 0.34), -th * 0.2);
    g.strokeStyle = hexA(shade(P.furL, 0.25), 0.5); g.lineWidth = 0.9; g.beginPath(); for (let i = 0; i < L / 5; i++) { const u = (i * 0.7549) % 1, v = (((i * 0.5698) % 1) - 0.5) * th * 0.8, q = f(u), n = nor(u); g.moveTo(q[0] + n[0] * v, q[1] + n[1] * v); g.lineTo(q[0] + n[0] * v + 3.4, q[1] + n[1] * v); } g.stroke();
    // 尾巴的主人：背對著你坐在左邊的花喵
    if (C3) { g.fillStyle = 'rgba(16,8,28,0.35)'; g.beginPath(); g.ellipse(x + 10, y + 21, 17, 3.2, 0, 0, TAU); g.fill(); g.drawImage(C3.cv, x + 10 - C3.ox + (lo ? sh * 0.6 : 0), y + 22 - C3.oy, C3.w, C3.h); g.restore(); return; }
    // 背對你坐著的屁股：從左邊露出來
    const B = () => curvePath(g, [[x - 14, y - 11], [x + 4, y - 15], [x + 21, y - 11], [x + 31, y + 1], [x + 31, y + 12], [x + 22, y + 19], [x - 14, y + 20]], true); B(); g.strokeStyle = P.out; g.lineWidth = 4.6; g.stroke(); g.fillStyle = CT.rg(g, x + 6, y - 8, 3, 38, [[0, shade(P.furL, 0.14)], [0.35, P.furL], [0.62, P.fur], [1, P.furD]]); g.fill(); g.save(); B(); g.clip();
    if (!P.plain) for (const [a, b, l] of [[-7, 0, 15], [3, 1, 17], [13, 3, 16], [22, 7, 12]]) for (const [al, z] of [[0.35, 1.5], [0.92, 1]]) { g.fillStyle = hexA(P.stripe, al); g.beginPath(); g.moveTo(x + a - 2.1 * z, y - 17 + b); g.quadraticCurveTo(x + a + 5 - 1.6 * z, y - 8 + b, x + a + 3, y - 15 + b + l); g.quadraticCurveTo(x + a + 6 + 1.6 * z, y - 9 + b, x + a + 2.1 * z, y - 17 + b); g.fill(); }
    g.strokeStyle = hexA(shade(P.furL, 0.3), 0.5); g.lineWidth = 0.9; g.beginPath(); for (let i = 0; i < 40; i++) { const X = x - 10 + ((i * 0.7549) % 1) * 40, Y = y - 12 + ((i * 0.5698) % 1) * 30; g.moveTo(X, Y); g.lineTo(X + 1.6, Y + 3.6); } g.stroke(); g.restore();
    // 後腳掌
    const F = [[x + 13, y + 18, 8.2, 4.9], [x + 20, y + 18.6, 3.9, 3.5], [x + 15.4, y + 20.4, 3.9, 3.3]]; for (const [a, b, c, d] of F) CT.el(g, a, b, c + 2.1, d + 2.1, P.out); for (const [a, b, c, d] of F) CT.el(g, a, b, c, d, CT.rg(g, a - 2, b - 2.4, 0.5, 9, [[0, shade(M.c, 0.42)], [0.6, M.c], [1, shade(M.c, -0.25)]])); g.restore();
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
// 花喵跟人的比例：跟巷子裡一模一樣（CF.sc、MF.sc），不要這裡大、那裡小。貓的大小適中，人是巨人：從地板一路站到舞台頂
const CAT_K = CF.sc / MF.sc;
function cuteLay(W, H) {
  if (!CST_SAFE || CST_SAFE.W !== W || CST_SAFE.H !== H) { let t = 0, b = 0; try { const s = getComputedStyle(document.getElementById('ui')); t = parseFloat(s.paddingTop) || 0; b = parseFloat(s.paddingBottom) || 0; } catch (e) { } CST_SAFE = { W, H, t, b }; }
  const top = CST_SAFE.t + 10, bot = H - CST_SAFE.b - 12, land = W > H * 1.05;
  if (land) { const fy = H * 0.84, K = Math.min((fy - top - 34) / 54, W * 0.46 / 60); return { W, H, land, top, fy, hor: fy - 5 * K, K, S: K * 0.77, cx: W * 0.17, mx: W * 0.39, x0: 0, x1: W * 0.52, front: fy + 5.5 * K, P: { x: W * 0.535, y: top + 62, w: W * 0.44, h: bot - top - 62 }, help: [W * 0.755, top + 30], tail: [16, top + 6, W * 0.46], key: `${W}x${H}` }; }
  const pw = Math.min(W - 24, 470), fy = Math.round(clamp(H * 0.5, 236, 520)), K = Math.min(Math.min(W, 560) / 55, (fy - top - 36) / 54), front = fy + 6.4 * K, py = front + 52;
  return { W, H, land, top, fy, hor: fy - 6 * K, K, S: K * 0.77, cx: W / 2 - Math.min(W, 560) * 0.2, mx: W / 2 + Math.min(W, 560) * 0.265, x0: 0, x1: W, front, P: { x: (W - pw) / 2, y: py, w: pw, h: bot - py }, help: [W / 2, front + 22], tail: [(W - pw) / 2 + 2, top + 8, pw - 6], key: `${W}x${H}` };
}
