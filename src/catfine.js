// ================= 精緻版的花喵：特寫用的畫法＋身上只穿必要的 =================
// 以前十幾個升級的配件同時掛在身上、每一件都描粗黑邊，拉近看就糊成一團，臉也被蓋住。
// 現在：平常只穿「頭上一件、脖子一件、襪子」，其他道具用到那個技能的時候才拿出來（wornGear）；
// 特寫的貓另外畫一種精緻的：線條細、毛一根一根、有光影、眼睛鼻子耳朵都畫細。
let FINE = false, GEAR_USE = null;   // GEAR_USE：特寫裡正在用的道具（裝死的 OK 繃、歪頭的呆毛…）
const mixC = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (B[i] - v) * t))).toString(16).padStart(2, '0')).join(''); };
const lineOf = c => mixC(shade(c, -0.62), '#2c1420', 0.3);   // 同色系的細線（不用全黑）
function wornGear(G, use) {
  if (!G) return null; const w = {}, u = use || GEAR_USE || {};
  for (const k of ['socks', 'glow', 'hat', 'glass', 'capeO', 'scarf', 'collar', 'charm']) if (G[k]) w[k] = G[k];
  if (!w.hat) { if (G.bow) w.bow = G.bow; if (G.flower) w.flower = G.flower; }
  if (u.boots && G.boots) w.socks = G.boots; if (u.grip && G.grip) w.socks = 6 + G.grip; if (u.mono && G.mono) { w.glass = 'mono' + G.mono; delete w.mask; } if (u.ncap && G.ncap) { w.hat = 'ncap' + G.ncap; delete w.bow; delete w.flower; }
  for (const k in u) if (u[k] && G[k] && k !== 'boots' && k !== 'grip' && k !== 'mono' && k !== 'ncap') w[k] = G[k];
  if (w.glass && w.mask) delete w.mask; if (w.capeO && w.cape) delete w.cape; if (w.wings) { delete w.capeO; delete w.cape; } if (w.phones || w.lamp || w.hband) { delete w.hat; delete w.flower; if (w.bow > 2) delete w.bow; }
  for (const k in w) return w; return null;
}

// ---------- 細的畫筆：帽子、眼鏡、道具都用它（同色系細線、上亮下暗、一點高光） ----------
function finePen(g, ink) {
  const lw = () => RIG_INK * 1.1, path = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); }, hex = c => typeof c === 'string' && c.length === 7;
  return {
    ink,
    poly(pts, col) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      g.lineJoin = 'round'; path(pts); g.closePath(); g.strokeStyle = hex(col) ? lineOf(col) : ink; g.lineWidth = lw(); g.stroke();
      if (hex(col)) { const gr = g.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.3, y1); gr.addColorStop(0, shade(col, 0.24)); gr.addColorStop(0.45, col); gr.addColorStop(1, shade(col, -0.2)); g.fillStyle = gr; } else g.fillStyle = col; g.fill();
    },
    fill(pts, col) { path(pts); g.closePath(); g.fillStyle = col; g.fill(); },
    ellF(x, y, rx, ry, col, rot = 0) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.05, rx), Math.max(0.05, ry), rot, 0, 7); g.fill(); },
    ell(x, y, rx, ry, col, rot = 0) {
      this.ellF(x, y, rx + lw() * 0.5, ry + lw() * 0.5, hex(col) ? lineOf(col) : ink, rot); if (!hex(col)) { this.ellF(x, y, rx, ry, col, rot); return; }
      const r = Math.max(rx, ry), gr = g.createRadialGradient(x - rx * 0.35, y - ry * 0.4, r * 0.08, x, y, r * 1.08); gr.addColorStop(0, shade(col, 0.42)); gr.addColorStop(0.4, shade(col, 0.08)); gr.addColorStop(1, shade(col, -0.24)); this.ellF(x, y, rx, ry, gr, rot);
    },
    line(pts, col, w = 1) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; if (pts.length > 2) curvePath(g, pts); else path(pts); g.stroke(); },
    curveO(pts, col, w) { this.line(pts, hex(col) ? lineOf(col) : ink, w + lw()); this.line(pts, col, w); if (hex(col)) { g.save(); g.translate(0, -w * 0.2); this.line(pts, shade(col, 0.32), w * 0.24); g.restore(); } },
  };
}
// ---------- 重畫的飾品 ----------
// 小花：五片花瓣，中間深、外面淺，花蕊有小點
function fineFlower(g, x, y, r, col, rot = 0, ctr = '#ffd35a') {
  g.save(); g.translate(x, y); g.rotate(rot); const e = mixC(shade(col, -0.45), '#8a2a50', 0.25), pet = (k, f) => { g.fillStyle = f; for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); g.beginPath(); g.moveTo(0, r * 0.1); g.bezierCurveTo(-r * 0.62 - k, -r * 0.18, -r * 0.5 - k, -r * 1.06 - k, 0, -r * 0.98 - k); g.bezierCurveTo(r * 0.5 + k, -r * 1.06 - k, r * 0.62 + k, -r * 0.18, 0, r * 0.1); g.fill(); g.restore(); } };
  pet(Math.max(0.13, r * 0.09), e); const gr = g.createRadialGradient(0, 0, r * 0.12, 0, 0, r); gr.addColorStop(0, shade(col, -0.2)); gr.addColorStop(0.45, col); gr.addColorStop(1, shade(col, 0.42)); pet(0, gr);
  g.strokeStyle = hexA(e, 0.45); g.lineWidth = Math.max(0.08, r * 0.055); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.28, Math.sin(a) * r * 0.28); g.lineTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); g.stroke(); }
  g.fillStyle = shade(ctr, -0.32); g.beginPath(); g.arc(0, 0, r * 0.27, 0, TAU); g.fill(); g.fillStyle = ctr; g.beginPath(); g.arc(-r * 0.03, -r * 0.04, r * 0.21, 0, TAU); g.fill(); g.restore();
}
function fineHibiscus(g, x, y, r, col, rot = 0) { fineFlower(g, x, y, r, col, rot, '#ffd35a'); g.save(); g.translate(x, y); g.rotate(rot); g.lineCap = 'round'; g.strokeStyle = '#ffe08a'; g.lineWidth = r * 0.11; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.3, r * 0.08, r * 0.72, r * 0.46); g.stroke(); g.fillStyle = '#ffb52e'; for (const [a, b] of [[0.72, 0.46], [0.6, 0.5], [0.74, 0.32], [0.5, 0.36]]) { g.beginPath(); g.arc(r * a, r * b, r * 0.075, 0, TAU); g.fill(); } g.restore(); }
function fineLeaf(g, x, y, l, rot, c = '#6fb36a') { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -l * 0.42, l, 0); g.quadraticCurveTo(l * 0.45, l * 0.42, 0, 0); g.fillStyle = c; g.fill(); g.strokeStyle = lineOf(c); g.lineWidth = 0.2; g.stroke(); g.strokeStyle = shade(c, 0.4); g.lineWidth = 0.12; g.beginPath(); g.moveTo(l * 0.1, 0); g.lineTo(l * 0.85, 0); g.stroke(); g.restore(); }
// 小皇冠：原點是底部中間，W 是半寬
function fineCrown(g, W) {
  const H = W * 0.92, base = x => W * 0.26 * Math.sqrt(Math.max(0, 1 - (x / W) * (x / W))), T = [[-1.12, 0.72], [-0.56, 0.94], [0, 1.18], [0.56, 0.94], [1.12, 0.72]];
  g.lineJoin = 'round'; g.fillStyle = '#8a5a18'; g.beginPath(); g.ellipse(0, 0, W, W * 0.26, 0, 0, TAU); g.fill(); for (const s of [-0.72, 0, 0.72]) { g.beginPath(); g.moveTo(W * (s - 0.26), -W * 0.1); g.lineTo(W * s, -H * 0.86); g.lineTo(W * (s + 0.26), -W * 0.1); g.fill(); }
  g.beginPath(); for (let i = 0; i <= 14; i++) { const x = -W + W * 2 * i / 14; g[i ? 'lineTo' : 'moveTo'](x, base(x)); } for (let i = 4; i >= 0; i--) { const [a, h] = T[i], x = a * W, m = i > 0 ? (T[i][0] + T[i - 1][0]) / 2 * W : 0; g.lineTo(x, base(clamp(x, -W, W)) - h * H); if (i > 0) g.lineTo(m, base(m) - H * 0.42); } g.closePath();
  const gr = g.createLinearGradient(-W, 0, W, W * 0.1); gr.addColorStop(0, '#e2a22e'); gr.addColorStop(0.22, '#fff0a8'); gr.addColorStop(0.42, '#ffd24a'); gr.addColorStop(0.7, '#f2b838'); gr.addColorStop(1, '#c8831e'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#7a4a12'; g.lineWidth = W * 0.075; g.stroke();
  for (const [d, c, w] of [[0.1, '#b0741a', 0.05], [0.3, '#b0741a', 0.05], [0.14, '#fff6cc', 0.035]]) { g.strokeStyle = c; g.lineWidth = W * w; g.beginPath(); for (let i = 1; i <= 13; i++) { const x = -W + W * 2 * i / 14; g[i > 1 ? 'lineTo' : 'moveTo'](x, base(x) - H * d); } g.stroke(); }
  const gem = (x, y, r, c) => { g.fillStyle = shade(c, -0.5); g.beginPath(); g.arc(x, y, r * 1.18, 0, TAU); g.fill(); const q = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); q.addColorStop(0, shade(c, 0.75)); q.addColorStop(0.45, c); q.addColorStop(1, shade(c, -0.25)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  for (const [a, h] of T) { const x = a * W; gem(x, base(clamp(x, -W, W)) - h * H - W * 0.05, W * 0.1, '#fff4e4'); } gem(0, base(0) - H * 0.6, W * 0.17, '#f0405e'); for (const s of [-0.56, 0.56]) gem(s * W, base(s * W) - H * 0.5, W * 0.105, '#58b8f2');
}
// 蝴蝶結：原點是中間的結
function fineBow(g, k, col, dot) {
  const L = lineOf(col), lw = 0.26, loop = s => { g.save(); g.scale(s, 1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(1.0 * k, -2.5 * k, 4.4 * k, -3.0 * k, 4.8 * k, -0.9 * k); g.bezierCurveTo(5.0 * k, 0.9 * k, 4.3 * k, 2.1 * k, 3.0 * k, 1.7 * k); g.bezierCurveTo(1.8 * k, 1.3 * k, 0.9 * k, 0.6 * k, 0, 0); const gr = g.createLinearGradient(0, -2.6 * k, 2 * k, 2 * k); gr.addColorStop(0, shade(col, 0.34)); gr.addColorStop(0.5, col); gr.addColorStop(1, shade(col, -0.22)); g.fillStyle = gr; g.fill(); g.strokeStyle = L; g.lineWidth = lw; g.stroke(); g.beginPath(); g.moveTo(0.4 * k, -0.2 * k); g.bezierCurveTo(1.4 * k, -1.2 * k, 2.6 * k, -1.3 * k, 3.1 * k, -0.5 * k); g.bezierCurveTo(2.4 * k, 0.1 * k, 1.3 * k, 0.2 * k, 0.4 * k, -0.2 * k); g.fillStyle = shade(col, -0.3); g.fill(); g.strokeStyle = shade(col, 0.5); g.lineWidth = 0.16; g.beginPath(); g.moveTo(1.6 * k, -1.7 * k); g.quadraticCurveTo(3.4 * k, -2.4 * k, 4.1 * k, -1.2 * k); g.stroke(); if (dot) { g.fillStyle = 'rgba(255,255,255,0.92)'; for (const [u, v, r] of [[3.7, 0.5, 0.36], [2.5, 1.0, 0.3], [4.0, -0.7, 0.28], [2.3, -1.8, 0.3]]) { g.beginPath(); g.arc(u * k, v * k, r * k, 0, TAU); g.fill(); } } g.restore(); };
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.2 * k, 0.2 * k); g.quadraticCurveTo(s * 1.4 * k, 1.8 * k, s * 1.3 * k, 3.9 * k); g.lineTo(s * 2.0 * k, 3.1 * k); g.lineTo(s * 2.9 * k, 3.5 * k); g.quadraticCurveTo(s * 2.4 * k, 1.2 * k, s * 0.6 * k, 0); g.closePath(); g.fillStyle = shade(col, -0.12); g.fill(); g.strokeStyle = L; g.lineWidth = lw; g.stroke(); }
  loop(-1); loop(1); g.beginPath(); g.ellipse(0, 0, 0.95 * k, 1.1 * k, 0, 0, TAU); const gr = g.createRadialGradient(-0.3 * k, -0.4 * k, 0.1, 0, 0, 1.1 * k); gr.addColorStop(0, shade(col, 0.5)); gr.addColorStop(1, shade(col, -0.12)); g.fillStyle = gr; g.fill(); g.strokeStyle = L; g.lineWidth = lw; g.stroke();
}
function fineBell(g, x, y, r) { g.fillStyle = '#7a4a12'; g.beginPath(); g.arc(x, y, r * 1.12, 0, TAU); g.fill(); const q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r); q.addColorStop(0, '#fffbe0'); q.addColorStop(0.35, '#ffdc5a'); q.addColorStop(1, '#d08a20'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#8a5418'; g.lineWidth = r * 0.14; g.beginPath(); g.moveTo(x - r * 0.95, y + r * 0.08); g.quadraticCurveTo(x, y + r * 0.34, x + r * 0.95, y + r * 0.08); g.stroke(); g.fillStyle = '#5a3410'; g.beginPath(); g.arc(x, y + r * 0.42, r * 0.17, 0, TAU); g.fill(); g.lineWidth = r * 0.13; g.beginPath(); g.moveTo(x, y + r * 0.45); g.lineTo(x, y + r * 0.95); g.stroke(); }

// ---------- 穿到骨架上 ----------
{
  const rg0 = rigGear, fl0 = gFlower, hb0 = gHibiscus;
  rigGear = function (g, J, q, G, P) {
    if (!G) return null; const pen0 = rigPen; rigPen = finePen; let H; try { H = rg0(g, J, q, G, P); } finally { rigPen = pen0; } if (!H) return H; const Q = finePen(g, P.out), d = Math.PI / 180, tv = V3.dot(J.T, J.V);
    // 頭上：小皇冠（斜斜的，戴在兩耳中間）、花冠（一圈小花，不蓋住額頭）、蝴蝶結（別在耳朵邊）、耳邊的花
    const top0 = H.top; H.top = () => {
      const old = Object.assign({}, G), B = G.bow, F = G.flower; G.bow = 0; G.flower = 0; try { top0(); } finally { G.bow = old.bow; G.flower = old.flower; }
      // 喇叭：放在嘴巴前面喊
      if (G.horn && J.hn(0, 0, 1) > -0.2) { const p = J.hj(0, -4.3, 8.2), e = J.hj(0, -5.0, 14.5), a = Math.atan2(e[1] - p[1], e[0] - p[0]), k = 0.55 + 0.45 * clamp(Math.hypot(e[0] - p[0], e[1] - p[1]) / 6, 0, 1); g.save(); g.translate(p[0], p[1]); g.rotate(a); g.scale(k, 1); gHorn(Q, 0.4, 0, G.horn, 1.15, 1); g.restore(); }
      if (G.hat) return;
      if (B >= 4) { onHead(g, J, 0.7, 5.75, 0.2, 0, () => { g.rotate(0.16); fineCrown(g, 3.05); if (F) { fineLeaf(g, -2.9, 0.4, 1.7, 2.7); if (F >= 2) fineHibiscus(g, -2.75, 0.15, 1.45, '#f0465a', 0.4); else fineFlower(g, -2.75, 0.15, 1.2, '#ff9fcb'); } }); }   // 嗅花的小花別在皇冠旁邊
      else if (B === 3) {
        const L = []; for (let i = 0; i < 9; i++) { const x = -0.94 + 1.88 * i / 8, c = 1 - x * x, p = J.hj(x * 4.5, 4.35 + c * 1.35, 0.9 + c * 0.9), n = J.hn(x * 0.7, 0.72, 0.35); if (n < -0.12) continue; L.push([p[0], p[1], p[2], i, x]); } L.sort((a, b) => a[2] - b[2]); const C = ['#ff9fc0', 0, '#fff4e6', 0, '#ff8a86', 0, '#fff4e6', 0, '#c9b4f2'], up = J.hu[1] < 0 ? -1 : 1;
        for (const [x, y, z, i, u] of L) if (i % 2) { fineLeaf(g, x, y, 2.0, -Math.PI / 2 * up + u * 0.7 - 0.55); fineLeaf(g, x, y, 2.0, -Math.PI / 2 * up + u * 0.7 + 0.55, '#8cc878'); fineLeaf(g, x, y, 1.7, Math.PI / 2 * up - u * 0.5, '#5a9a5c'); }
        for (const [x, y, z, i, u] of L) if (!(i % 2)) { if (F >= 2 && i === 6) continue; fineFlower(g, x, y, i === 4 ? 1.55 : i === 2 || i === 6 ? 1.4 : 1.25, C[i], u * 0.6 + i); } if (F >= 2) { const e = L.find(a => a[3] === 6); if (e) fineHibiscus(g, e[0], e[1], 2.15, '#f0465a', 0.4); }
      } else if (B && J.hn(-0.5, 0.7, 0.2) > -0.25) onHead(g, J, -4.3, 5.6, 1.3, 0.5, () => { g.rotate(-0.28); fineBow(g, B === 2 ? 0.86 : 0.62, GEARC.bow[B].c, B === 2); if (F >= 2) fineHibiscus(g, 0, 0, 1.3, '#ffd84d', 0.3); else if (F) fineFlower(g, 0, 0, 1.0, '#ffffff'); });
      if (F && !B && J.hn(0.7, 0.6, 0.35) > -0.2) onHead(g, J, 4.9, 4.9, 1.6, 0.3, () => { fineLeaf(g, -0.4, 0.6, 2.6, 2.6); fineLeaf(g, 0.6, 0.5, 2.4, 0.5, '#8cc878'); if (F >= 2) fineHibiscus(g, 0, 0, 2.5, '#f0465a', 0.2); else fineFlower(g, 0, 0, 1.75, '#ff9fcb'); });
    };
    // 脖子：領巾和鈴鐺是同一件
    const neck0 = H.neck; H.neck = () => {
      const s = G.scarf, c = G.collar, keep = [G.scarf, G.collar, G.charm]; const horn = G.horn; G.scarf = 0; G.collar = 0; G.charm = 0; G.horn = 0; try { neck0(); } finally { G.scarf = keep[0]; G.collar = keep[1]; G.charm = keep[2]; G.horn = horn; } const col = s ? GEARC.scarf[s].c : c ? collarCol(G) : G.charm ? '#c8a060' : 0; if (!col) return;
      const back = bodyRing(J, 0.87, -179 * d, 181 * d, 1.08); if (back && back.length > 1) Q.curveO(back, s ? shade(col, -0.1) : col, s ? 1.2 : c ? 1.15 : 0.5);
      const at = (u, f, k) => onBody(catBodyAt(J, u), f * d, k), mid = at(0.86, 180, 1.12), vis = mid[2] > -0.3 && tv > -0.55;
      // 從背後看：只看得到後頸打的小結
      if (s && !(mid[2] > -0.14)) { const k = at(0.87, 0, 1.1); if (k[2] > 0) for (const e of [-1, 1]) { g.beginPath(); g.moveTo(k[0], k[1] - 0.3); g.quadraticCurveTo(k[0] + e * 1.7, k[1] + 0.5, k[0] + e * 2.0, k[1] + 2.6); g.lineTo(k[0] + e * 0.9, k[1] + 2.2); g.quadraticCurveTo(k[0] + e * 0.6, k[1] + 1.0, k[0], k[1] + 0.5); g.closePath(); g.fillStyle = shade(col, e < 0 ? 0.05 : -0.1); g.fill(); g.strokeStyle = lineOf(col); g.lineWidth = 0.28; g.stroke(); } }
      else if (s) {
        const C = GEARC.scarf[s], edge = []; for (let f = 112; f <= 248; f += 17) { const p = at(0.87, f, 1.12); if (p[2] > -0.35) edge.push(p); }
        if (edge.length > 2) {
          const a = edge[0], b = edge[edge.length - 1], tp = at(0.64, 180, 1.16), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], w = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [tp[0], tp[1]], sd = p => [lerp(p[0], t[0], 0.52) + (p[0] - m[0]) * 0.16, lerp(p[1], t[1], 0.52) + w * 0.03], A = sd(a), B = sd(b);
          const shape = () => { g.beginPath(); g.moveTo(a[0], a[1]); for (const p of edge) g.lineTo(p[0], p[1]); g.quadraticCurveTo(B[0], B[1], t[0], t[1]); g.quadraticCurveTo(A[0], A[1], a[0], a[1]); g.closePath(); };
          shape(); const gr = g.createLinearGradient(m[0], m[1] - 1, t[0], t[1]); gr.addColorStop(0, shade(col, -0.26)); gr.addColorStop(0.35, col); gr.addColorStop(0.75, shade(col, 0.2)); gr.addColorStop(1, shade(col, -0.05)); g.fillStyle = gr; g.fill(); g.strokeStyle = lineOf(col); g.lineWidth = 0.3; g.stroke();
          g.save(); shape(); g.clip(); g.strokeStyle = hexA(shade(col, -0.35), 0.5); g.lineWidth = 0.24; for (const k of [0.24, 0.5, 0.78]) { const e = edge[Math.round(k * (edge.length - 1))]; g.beginPath(); g.moveTo(e[0], e[1]); g.quadraticCurveTo(lerp(e[0], t[0], 0.5), lerp(e[1], t[1], 0.4) + 0.3, lerp(e[0], t[0], 0.86), lerp(e[1], t[1], 0.8)); g.stroke(); } if (C.dots) for (const [k, v] of [[0.2, 0.2], [0.5, 0.26], [0.8, 0.2], [0.34, 0.56], [0.68, 0.56], [0.5, 0.84]]) { const e = edge[Math.round(k * (edge.length - 1))], x = lerp(e[0], t[0], v), y = lerp(e[1], t[1], v); if (C.fl) { g.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const q = i * TAU / 5 + k * 5; g.beginPath(); g.arc(x + Math.cos(q) * 0.36, y + Math.sin(q) * 0.36, 0.29, 0, TAU); g.fill(); } g.fillStyle = '#ffc94a'; } else g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.arc(x, y, C.fl ? 0.24 : 0.38, 0, TAU); g.fill(); } g.restore();
        }
      }
      if (G.charm) { const ids = G.charm.slice(1).split('').map(Number), n = ids.length; ids.forEach((k, i) => { const f = 180 + (n > 1 ? (i / (n - 1) - 0.5) * Math.min(150, 26 * (n - 1)) : c ? 26 : 0), p = at(0.885, f, 1.16); if (p[2] < -0.05) return; const col2 = OBSTACLES[k].color; g.fillStyle = shade(col2, -0.5); g.beginPath(); g.arc(p[0], p[1], 0.62, 0, TAU); g.fill(); const q2 = g.createRadialGradient(p[0] - 0.18, p[1] - 0.2, 0.04, p[0], p[1], 0.52); q2.addColorStop(0, '#ffffff'); q2.addColorStop(0.3, shade(col2, 0.3)); q2.addColorStop(1, shade(col2, -0.1)); g.fillStyle = q2; g.beginPath(); g.arc(p[0], p[1], 0.48, 0, TAU); g.fill(); }); }
      if (c && vis) fineBell(g, mid[0], mid[1] + 0.9, c >= 2 ? 1.35 : 1.1); if (c >= 3 && !s) for (const f of [128, 154, 206, 232]) { const p = at(0.87, f, 1.12); if (p[2] > 0.1) { g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(p[0], p[1], 0.3, 0, TAU); g.fill(); } }
    };
    if (G.glow === 3 || G.glow === 4) { H.eye = undefined; H.eyeD = undefined; H.spark = G.glow; }
    return H;
  };
  // 道具上的花也用細的畫法（籃子裡的花）
  gFlower = function (Q, x, y, r, col, ctr) { if (FINE && FINE.g && Q.curveO) { fineFlower(FINE.g, x, y, r * 1.02, col, x * 1.7, ctr || '#ffd35a'); return; } return fl0(Q, x, y, r, col, ctr); };
  gHibiscus = function (Q, x, y, r, col) { if (FINE && FINE.g && Q.curveO) { fineHibiscus(FINE.g, x, y, r * 1.02, col); return; } return hb0(Q, x, y, r, col); };
}

// ================= 精緻的毛、臉、腳 =================
// 只有特寫（det 2）走這裡；場景裡小小的貓還是原來的畫法（那個大小看不到這些細節）
{
  // 毛：順著身體往後長，分成幾種顏色一次畫完（不會一根一根換顏色，比較省）
  const HAIR = (() => { let s = 91; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, L = []; for (let i = 0; i < 980; i++) L.push([0.015 + r() * 0.95, (r() * 2 - 1) * Math.PI, Math.floor(r() * 3), 0.45 + r() * 0.65, (r() - 0.5) * 0.1]); return L; })();
  const dt0 = drawTicks; drawTicks = function (g, J, P) {
    if (!FINE) return dt0(g, J, P); const B = {}; for (const [u, f, c, l, w] of HAIR) { const a = onBody(catBodyAt(J, u), f, 0.985); if (a[2] < 0.06) continue; const b = onBody(catBodyAt(J, Math.max(0, u - 0.03 * l)), f + w, 0.985), low = Math.abs(f) > 2.2, k = low ? (c === 0 ? 'w' : c === 1 ? 'b' : 'l') : c === 0 ? 'l' : c === 1 ? 'd' : 's'; (B[k] || (B[k] = [])).push(a, b); }
    g.lineCap = 'round'; for (const [k, col, w] of [['d', hexA(P.furD, 0.55), 0.17], ['s', hexA(P.stripe, 0.32), 0.14], ['l', hexA(shade(P.furL, 0.1), 0.42), 0.14], ['b', hexA(P.bellyL, 0.45), 0.16], ['w', hexA(P.white, 0.3), 0.14]]) { const L = B[k]; if (!L) continue; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let i = 0; i < L.length; i += 2) { g.moveTo(L[i][0], L[i][1]); g.lineTo(L[i + 1][0], L[i + 1][1]); } g.stroke(); }
  };
  // 身體的光影：肩膀和大腿的肌肉、下巴的影子、背上的一道光
  const bc0 = drawBodyCoat; drawBodyCoat = function (g, J, P, det) {
    if (!FINE) return bc0(g, J, P, det); const d = Math.PI / 180;
    bodyBand(g, J, 0, 1.7, 0, 1, hexA(P.furL, 0.28)); bodyBand(g, J, 0, 1.25, 0, 1, hexA(P.furD, 0.35)); { const bb = bodyBand; bodyBand = (g2, J2, c, w, u0, u1, col, k) => bb(g2, J2, c, c === Math.PI ? t => (typeof w === 'function' ? w(t) : w) * Math.sqrt(smooth(clamp(t / 0.3, 0, 1))) * (0.6 + 0.4 * smooth(clamp((1 - t) / 0.18, 0, 1))) : w, c === Math.PI ? 0.035 : u0, u1, col, k); try { bc0(g, J, P, 1); } finally { bodyBand = bb; } }
    if (!P.plain) for (const [u, a, b] of [[0.138, 30, 70], [0.21, 34, 78], [0.28, 30, 82], [0.35, 34, 80], [0.418, 30, 86], [0.483, 34, 78], [0.548, 30, 80], [0.615, 34, 74]]) for (const sd of [1, -1]) bodyStripe(g, J, u, sd * a * d, sd * b * d, 0.62, hexA(P.stripe, 0.42), -0.01);
    drawTicks(g, J, P);
    for (const [u, f, r, al] of [[0.17, 0.95, 5.0, 0.3], [0.62, 1.0, 4.2, 0.26]]) for (const sd of [1, -1]) { const p = onBody(catBodyAt(J, u), sd * f, 0.62); if (p[2] > 0) softBall(g, p[0], p[1] - 0.6, r, r * 0.8, shade(P.furL, 0.2), al); }
    { const p = onBody(catBodyAt(J, 0.9), Math.PI, 0.6); softBall(g, p[0], p[1], 5.0, 3.8, '#5a2e14', 0.26); }
  };
  // 蓬蓬的毛邊：從輪廓冒出來的小撮毛
  const tuft = (g, x, y, a, l, w, ink, col) => { const c = Math.cos(a), s = Math.sin(a), f = (k, e) => { g.beginPath(); g.moveTo(x - s * (w + e) - c * 0.5, y + c * (w + e) - s * 0.5); g.quadraticCurveTo(x + c * l * 0.5 - s * w * 0.7, y + s * l * 0.5 + c * w * 0.7, x + c * (l + e * 1.6), y + s * (l + e * 1.6)); g.quadraticCurveTo(x + c * l * 0.3 + s * w * 0.8, y + s * l * 0.3 - c * w * 0.8, x + s * (w + e) - c * 0.5, y - c * (w + e) - s * 0.5); g.closePath(); g.fillStyle = k; g.fill(); }; if (ink) f(ink, 0.3); f(col, 0); };
  // 腳：細一點、有腳趾、有光影
  const slim = L => { const k = L.front ? [1, 0.9, 0.84, 0.9] : [1, 0.93, 0.84, 0.92]; return Object.assign({}, L, { pts: L.pts.map(([p, r], i) => [p, r * k[i]]) }); };
  const pp0 = pawPath, dp0 = drawPaw, lf0 = drawLegFill;
  const toes = (J, L) => { const f = L.fd || J.F, S = L.lm > 0.5 ? V3.norm(V3.cross(f, J.V)) : J.R, up = L.lm > 0.5 ? V3.cross(S, f) : [0, 1, 0]; return [-1.05, 0, 1.05].map(s => { const p = J.pj(V3.add(V3.add(V3.add(L.paw, f, 2.05 - Math.abs(s) * 0.34), S, s), up, L.lm > 0.5 ? 0 : -0.24)); return [p[0], p[1], p[2], s]; }).sort((a, b) => a[2] - b[2]); };
  pawPath = function (J, L, e) { if (!FINE) return pp0(J, L, e); const f = L.fd || J.F, c = J.pj(V3.add(L.paw, f, 0.15)), x = J.pj(V3.add(L.paw, f, 1.5)), P = tubePath([[c[0], c[1], 1.36], [x[0], x[1] + 0.06, 1.34]], e); for (const t of toes(J, L)) { P.moveTo(t[0] + 0.86 + e, t[1]); P.arc(t[0], t[1], 0.86 + e, 0, TAU); } return P; };
  drawPaw = function (g, J, L, P, o) {
    if (!FINE) return dp0(g, J, L, P, o); const sk = o.sock ? o.sock(L.near > 0) : null, col = sk ? sk.c : P.paw, T = pawPath(J, L, 0), f = L.fd || J.F, c = J.pj(V3.add(L.paw, f, 0.9)); g.fillStyle = col; g.fill(T); g.save(); g.clip(T);
    softBall(g, c[0] - 0.4, c[1] - 1.0, 2.6, 1.6, shade(col, 0.34), sk ? 0.4 : 0.55); softBall(g, c[0], c[1] + 1.9, 3.6, 1.4, sk ? '#0a0612' : P.sole, 0.75); g.restore(); const D = sk ? shade(sk.c, 0.4) : mixC(P.stripe, P.out, 0.4);
    const ts = toes(J, L); if (sk && sk.boot) { g.save(); g.clip(T); softBall(g, c[0] + (J.F[0] >= 0 ? 0.7 : -0.7), c[1] - 0.75, 1.3, 0.6, '#ffffff', 0.85); g.strokeStyle = shade(sk.c, -0.45); g.lineWidth = 0.42; g.beginPath(); g.moveTo(c[0] - 4, c[1] + 1.02); g.lineTo(c[0] + 4, c[1] + 1.02); g.stroke(); g.restore(); return; }
    if (sk && sk.toe) { g.save(); g.clip(T); for (const t of ts) { const gr = g.createRadialGradient(t[0] - 0.25, t[1] - 0.32, 0.05, t[0], t[1], 1.0); gr.addColorStop(0, shade(sk.toe, 0.4)); gr.addColorStop(0.55, L.over ? sk.toe : shade(sk.toe, -0.16)); gr.addColorStop(1, shade(sk.toe, -0.34)); g.fillStyle = gr; g.beginPath(); g.ellipse(t[0], t[1] + 0.12, 0.92, 0.8, 0, 0, TAU); g.fill(); } g.restore(); }
    g.lineCap = 'round'; g.strokeStyle = sk && sk.toe ? hexA(sk.c, 0.7) : D; g.lineWidth = sk && sk.toe ? 0.2 : 0.27; for (let i = 0; i < ts.length - 1; i++) { const a = ts[i], b = ts[i + 1], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, w = Math.abs(a[0] - b[0]); if (w < 0.5) continue; g.beginPath(); g.moveTo(x, y + 0.72); g.quadraticCurveTo(x - 0.05, y + 0.1, x, y - 0.52); g.stroke(); }
  };
  drawLegFill = function (g, J, L, P, o) {
    lf0(g, J, L, P, FINE ? Object.assign({}, o, { sock: null }) : o); if (!FINE) return; const pts = L.p2, n = pts.length, path = L.path; g.save(); g.clip(path);
    // 前面亮、後面暗；大腿和肩膀一塊圓圓的光
    { const fx = J.F[0] >= 0 ? 1 : -1, i0 = Math.floor(n * (L.over ? 0.36 : 0.12)), side = (k, w, c) => { const q = []; for (let i = i0; i < n; i += 2) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, z = (nx * fx >= 0 ? 1 : -1) * k; q.push([pts[i][0] + nx * pts[i][2] * z, pts[i][1] + ny * pts[i][2] * z]); } if (q.length > 2) brush(g, q, w, c); }; side(-0.72, 1.9, hexA(P.stripe, 0.2)); side(-0.95, 1.2, hexA(P.stripe, 0.24)); side(0.5, 1.1, hexA(shade(P.furL, 0.3), 0.2)); side(0.6, 0.5, hexA(shade(P.furL, 0.45), 0.26)); }
    // 短毛
    g.lineCap = 'round'; for (const [c, w, o2] of [[hexA(shade(P.furL, 0.15), 0.34), 0.14, 0], [hexA(P.stripe, 0.22), 0.14, 3]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < 26; i++) { const t = ((i * 0.381 + o2 * 0.13) % 1) * 0.86 + (L.over ? 0.24 : 0.04); if (t > 0.98) continue; const a = pts[Math.min(n - 1, Math.floor(t * (n - 1)))], b = pts[Math.min(n - 1, Math.floor(t * (n - 1)) + 1)], u = ((i * 0.618 + o2 * 0.21) % 1 - 0.5) * 1.7, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, x = a[0] - dy / l * u * a[2] * 0.8, y = a[1] + dx / l * u * a[2] * 0.8; g.moveTo(x, y); g.lineTo(x + dx / l * 0.95, y + dy / l * 0.95); } g.stroke(); } g.restore();
    if (o.sock) { // 襪子：有鬆緊帶的邊、上淺下深
      const sk = o.sock(L.over), i0 = Math.floor((n - 1) * (L.front ? 0.7 : 0.74)), S = tubePath(pts.slice(i0), 0.05), a = pts[i0], b = pts[Math.min(n - 1, i0 + 1)], e = pts[n - 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = a[2] + 0.12, gr = g.createLinearGradient(a[0], a[1], e[0], e[1]); gr.addColorStop(0, shade(sk.c, 0.16)); gr.addColorStop(1, sk.c); g.fillStyle = gr; g.save(); g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(dy, dx)); g.beginPath(); g.rect(0.1, -20, 60, 40); g.restore(); g.clip(); g.fill(S); g.restore();
      const px = -dy / l, py = dx / l, cuff = (w, c, o2) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0] + px * r + dx / l * o2, a[1] + py * r + dy / l * o2); g.quadraticCurveTo(a[0] + dx / l * (0.55 + o2), a[1] + dy / l * (0.55 + o2), a[0] - px * r + dx / l * o2, a[1] - py * r + dy / l * o2); g.stroke(); }; if (sk.boot) { g.save(); g.clip(path); cuff(0.8, shade(sk.c, 0.35), 0.35); cuff(0.16, shade(sk.c, -0.4), 0.82); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(lerp(a[0], e[0], 0.35) - 0.5, lerp(a[1], e[1], 0.35)); g.lineTo(lerp(a[0], e[0], 0.75) - 0.5, lerp(a[1], e[1], 0.75)); g.stroke(); g.restore(); return; }
      g.save(); g.clip(path); cuff(0.95, shade(sk.c, 0.2), 0.35); cuff(0.13, shade(sk.c, -0.35), 0.86); cuff(0.13, shade(sk.c, 0.42), 0.1); cuff(0.1, shade(sk.c, 0.42), 0.5); g.restore();
    }
  };
  // 耳朵：裡面有漸層、從根部長出來的長毛、邊緣一道光
  const de0 = drawEar; drawEar = function (g, J, q, P, E) {
    if (!FINE) return de0(g, J, q, P, E); const path = earPath(J, E, 0), vis = V3.dot(V3.norm(V3.add(V3.add(V3.mul(J.hs, E.nf[0]), J.hu, E.nf[1]), J.hf, E.nf[2])), J.V), at = (l, w, f) => { const v = V3.add(V3.add(V3.add(E.base, E.d, l), E.w, w), E.nf, f), x = J.hj(v[0], v[1], v[2]); return [x[0], x[1]]; }, B = at(0, 0, 0), T = at(E.L, 0, 0);
    { const gr = g.createLinearGradient(B[0], B[1], T[0], T[1]); gr.addColorStop(0, P.fur); gr.addColorStop(0.55, P.earB); gr.addColorStop(1, P.stripe); g.fillStyle = gr; g.fill(path); } g.save(); g.clip(path);
    if (vis > 0.04) {
      g.globalAlpha = clamp((vis - 0.04) * 5, 0, 1); curvePath(g, [at(0.0, -2.4, 0.6), at(E.L * 0.5, -1.62, 0.5), at(E.L * 0.94, 0, 0.2), at(E.L * 0.5, 1.62, 0.5), at(0.0, 2.4, 0.6), at(-1.2, 0, 1)], true); const gr = g.createLinearGradient(B[0], B[1], T[0], T[1]); gr.addColorStop(0, shade(P.ear, -0.42)); gr.addColorStop(0.35, shade(P.ear, -0.1)); gr.addColorStop(0.8, shade(P.ear, 0.14)); gr.addColorStop(1, P.ear); g.fillStyle = gr; g.fill();
      for (const [w0, w1, l, w] of [[-2.1, -1.25, 0.62, 0.75], [-1.6, -0.55, 0.72, 0.7], [-0.9, 0.1, 0.6, 0.62], [1.9, 1.15, 0.56, 0.62], [1.35, 0.5, 0.5, 0.6]]) { const a = at(-0.5, E.s * w0, 0.9), b = at(E.L * l * 0.5, E.s * (w0 * 0.72 + w1 * 0.28) - E.s * 0.12, 0.8), c = at(E.L * l, E.s * w1, 0.5); brush(g, [[a[0], a[1], 0, 1], [b[0], b[1], 0, 0.72], [c[0], c[1], 0, 0.06]], w, hexA(P.white, 0.88)); } g.globalAlpha = 1;
    } else { curvePath(g, [at(0.4, -1.3, -0.8), at(E.L * 0.5, -0.7, -0.6), at(E.L * 0.5, 0.7, -0.6), at(0.4, 1.3, -0.8)], true); g.fillStyle = hexA(P.furL, 0.5); g.fill(); }
    g.strokeStyle = hexA(shade(P.furL, 0.25), 0.4); g.lineWidth = 0.28; const s = J.hj(1, 0, 0)[0] - J.hj(0, 0, 0)[0] >= 0 ? -1 : 1, a = at(0.4, s * 2.75, 0.4), b = at(E.L * 0.5, s * 1.95, 0.3), c = at(E.L * 0.93, s * 0.32, 0); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); g.stroke(); g.restore();
  };
  // 眼睛：虹膜有放射紋、外圈深、上眼皮的影子、兩個反光
  const dy0 = drawEye; drawEye = function (g, J, q, P, s, det) {
    if (!FINE) return dy0(g, J, q, P, s, det); const n = V3.norm([s * 0.5, 0.1, 1]), up = V3.norm(V3.add([0, 1, 0], n, -n[1])), rt = V3.cross(up, n), c = [s * 2.72, 0.35, 5.35], vis = J.hn(n[0], n[1], n[2]), eo = clamp(q.eo, 0, 1.25); if (vis < 0.06) return; if (q.xx > 0.5 || eo <= 0.16) return dy0(g, J, q, P, s, det);
    const o = J.hj(c[0], c[1], c[2]), a = J.hj(c[0] + rt[0], c[1] + rt[1], c[2] + rt[2]), b = J.hj(c[0] + up[0], c[1] + up[1], c[2] + up[2]); g.save(); g.transform(a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]); g.scale(s, 1);
    const W = 2.16, H = 2.0 * eo, shape = (k, h) => { g.beginPath(); g.moveTo(-W * k, -0.42); g.bezierCurveTo(-W * 0.75 * k, h * 0.78 * k, W * 0.35 * k, h * 1.18 * k + 0.1, W * k, 0.42); g.bezierCurveTo(W * 0.8 * k, -h * 0.55 * k, -W * 0.1 * k, -h * 0.98 * k - 0.05, -W * k, -0.42); g.closePath(); };
    shape(1.42, H * 1.03); g.fillStyle = hexA(mixC(P.furL, P.white, 0.45), 0.55); g.fill(); shape(1.2, H * 1.02); g.fillStyle = P.rim; g.fill(); g.beginPath(); g.moveTo(-W * 0.98, 0.05); g.quadraticCurveTo(-W * 1.3, -0.75, -W * 1.22, -2.0); g.quadraticCurveTo(-W * 1.02, -1.0, -W * 0.7, -0.8); g.closePath(); g.fill(); g.beginPath(); g.moveTo(W * 0.92, 0.75); g.quadraticCurveTo(W * 1.32, 0.95, W * 1.5, 1.5); g.quadraticCurveTo(W * 1.22, 0.55, W * 0.9, 0.05); g.closePath(); g.fill();
    g.save(); shape(1, H); g.clip(); const pu = q.pu, gx = clamp(q.gx * s, -1, 1) * 0.55, gy = clamp(q.gy, -1, 1) * 0.35, gr = g.createRadialGradient(gx, gy - 0.2, 0.25, gx, gy, 2.35); gr.addColorStop(0, shade(P.eye, 0.55)); gr.addColorStop(0.42, P.eye); gr.addColorStop(0.78, P.eyeD); gr.addColorStop(1, shade(P.eyeD, -0.5)); g.fillStyle = gr; g.fillRect(-4, -4, 8, 8);
    g.lineWidth = 0.09; g.strokeStyle = hexA(shade(P.eyeD, -0.35), 0.5); g.beginPath(); for (let i = 0; i < 22; i++) { const t = i / 22 * TAU; g.moveTo(gx + Math.cos(t) * 0.75, gy + Math.sin(t) * 0.75); g.lineTo(gx + Math.cos(t) * (1.5 + (i % 3) * 0.2), gy + Math.sin(t) * (1.5 + (i % 3) * 0.2)); } g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); for (let i = 0; i < 22; i++) { const t = (i + 0.5) / 22 * TAU; g.moveTo(gx + Math.cos(t) * 0.8, gy + Math.sin(t) * 0.8); g.lineTo(gx + Math.cos(t) * 1.35, gy + Math.sin(t) * 1.35); } g.stroke();
    const pw = lerp(0.24, 1.24, pu), ph = lerp(1.42, 1.36, pu) * Math.min(1, 0.55 + eo * 0.45); g.fillStyle = 'rgba(18,12,8,0.35)'; g.beginPath(); g.ellipse(gx - 0.05, gy, pw + 0.16, ph + 0.12, 0, 0, TAU); g.fill(); g.fillStyle = '#0e0906'; g.beginPath(); g.moveTo(gx - 0.05, gy + ph); g.bezierCurveTo(gx - 0.05 + pw * 1.32, gy + ph * 0.5, gx - 0.05 + pw * 1.32, gy - ph * 0.5, gx - 0.05, gy - ph); g.bezierCurveTo(gx - 0.05 - pw * 1.32, gy - ph * 0.5, gx - 0.05 - pw * 1.32, gy + ph * 0.5, gx - 0.05, gy + ph); g.fill();
    { const sh = g.createLinearGradient(0, H * 1.05, 0, H * 0.05); sh.addColorStop(0, 'rgba(22,10,8,0.72)'); sh.addColorStop(1, 'rgba(22,10,8,0)'); g.fillStyle = sh; g.fillRect(-4, -4, 8, 8); } g.strokeStyle = hexA(shade(P.eye, 0.6), 0.6); g.lineWidth = 0.2; g.beginPath(); g.ellipse(gx, gy - 0.05, 1.62, 1.55, 0, -2.5, -0.7); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(gx - 0.6 * s, gy + 0.7, 0.52, 0.46, -0.4 * s, 0, TAU); g.fill(); g.globalAlpha = 0.8; g.beginPath(); g.ellipse(gx + 0.62 * s, gy - 0.62, 0.22, 0.2, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
    if (FINE.spark === 3) { g.fillStyle = '#ff6fa8'; g.save(); g.translate(gx + 0.42 * s, gy - 0.28); g.scale(0.4, 0.4); g.beginPath(); g.moveTo(0, -1); g.bezierCurveTo(-1.7, 0.1, -1.1, 1.4, 0, 0.62); g.bezierCurveTo(1.1, 1.4, 1.7, 0.1, 0, -1); g.fill(); g.restore(); } else if (FINE.spark === 4) { g.fillStyle = '#ffd84d'; g.beginPath(); star4Pts(gx + 0.42 * s, gy - 0.28, 0.6).forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.fill(); }
    const ly = lerp(H * 1.05, -H * 0.55, clamp(q.lid, 0, 1)); g.fillStyle = P.furD; g.beginPath(); g.moveTo(-4, 4); g.lineTo(4, 4); g.lineTo(4, ly + 0.55); g.lineTo(-4, ly - 0.55); g.closePath(); g.fill(); g.strokeStyle = P.rim; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-4, ly - 0.55); g.lineTo(4, ly + 0.55); g.stroke(); g.restore(); g.restore();
  };
  // 鬍鬚：根部粗、尾巴細，有一點弧度
  const dw0 = drawWhiskers; drawWhiskers = function (g, J, q, P, det) {
    if (!FINE) return dw0(g, J, q, P, det); if (J.hn(0, 0, 1) < -0.45) return; const w = q.wk || 0;
    for (const s of [-1, 1]) { if (J.hn(s * 0.8, -0.1, 0.8) < -0.15) continue; for (const [y, dy, L] of [[-2.2, 1.5, 6.6], [-2.55, 0.35, 8.0], [-2.9, -0.95, 8.4], [-3.2, -2.4, 7.6]]) { const a = J.hj(s * 2.0, y, 6.0), b = J.hj(s * (2.0 + L * 0.5), y + dy * 0.35 + 0.75 + w * 0.4, 5.9), c = J.hj(s * (2.0 + L), y + dy + w, 4.4 - L * 0.12), t = (k, col) => brush(g, [[a[0], a[1], 0, 1], [lerp(a[0], b[0], 0.55), lerp(a[1], b[1], 0.55) - 0.05, 0, 0.8], [b[0], b[1], 0, 0.55], [c[0], c[1], 0, 0.08]], k, col); t(0.42, hexA(P.stripe, 0.3)); t(0.26, P.whisker); } }
    for (const s of [-1, 1]) if (J.hn(s * 0.5, 0.6, 0.8) > 0.05) for (const l of [1.7, 1.25]) { const a = J.hj(s * 2.7, 2.75, 4.9), b = J.hj(s * (3.1 + l * 0.2), 2.75 + l * 0.9, 4.9), c = J.hj(s * (3.9 + l * 0.35), 2.75 + l * 1.5, 4.4); brush(g, [[a[0], a[1], 0, 1], [b[0], b[1], 0, 0.6], [c[0], c[1], 0, 0.06]], 0.15, hexA(P.whisker, 0.6)); }
  };
  // 頭：臉頰蓬毛、鼻子有光澤、嘴角的線細一點
  const dh0 = drawHeadRig; const cheek = (g, J, P, ink) => { for (const s of [-1, 1]) { const e = J.hn(s, -0.35, 0.1); if (e < -0.4 || e > 0.42) continue; const o = J.hj(0, -1.6, 1.4); for (const [x, y, z, l] of [[5.6, -1.7, 1.2, 1.5], [5.15, -3.1, 1.5, 1.7], [4.2, -4.3, 1.9, 1.5]]) { const p = J.hj(s * x, y, z), a = Math.atan2(p[1] - o[1] + 1.2, p[0] - o[0]); if (Math.hypot(p[0] - o[0], p[1] - o[1]) < 3.4) continue; tuft(g, p[0], p[1], a, l, 0.62, ink, mixC(P.furL, P.white, y < -3 ? 0.55 : 0.12)); } } };
  drawHeadRig = function (g, J, q, P, o) {
    if (!FINE) return dh0(g, J, q, P, o); const old = RIG_INK; dh0(g, J, q, P, o); RIG_INK = old; const front = J.hn(0, 0, 1); if (front < -0.2) return; if (o.hat) return;
    // 鼻子
    const nz = [[-1.02, -1.38, 7.15], [0, -1.16, 7.55], [1.02, -1.38, 7.15], [0.52, -2.05, 7.5], [0, -2.44, 7.55], [-0.52, -2.05, 7.5]].map(p => J.hj(...p)), a = J.hj(0, -1.1, 7.6), b = J.hj(0, -2.5, 7.55), gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, shade(P.nose, 0.28)); gr.addColorStop(0.5, P.nose); gr.addColorStop(1, shade(P.nose, -0.34)); curvePath(g, nz, true); g.fillStyle = gr; g.fill(); g.strokeStyle = P.noseD; g.lineWidth = 0.24; g.stroke();
    for (const s of [-1, 1]) { const c = J.hj(s * 0.5, -1.86, 7.5), e = J.hj(s * 0.78, -1.66, 7.4); g.strokeStyle = shade(P.noseD, -0.45); g.lineWidth = 0.26; g.lineCap = 'round'; g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(e[0], e[1]); g.stroke(); } { const c = J.hj(-0.22, -1.42, 7.62); g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(c[0], c[1], 0.36, 0.17, -0.2, 0, TAU); g.fill(); }
  };
  // ---------- 整隻 ----------
  const rig0 = drawCatRig; drawCatRig = function (g, J, q, o) {
    if (!(o.det > 1)) return rig0(g, J, q, o); const was = FINE; FINE = { g, spark: 0 };
    try {
      RIG_INK = (o.ink || 0.55) * 0.6; let P = o.coat; const H = o.gear ? rigGear(g, J, q, o.gear, P) : null; if (H && H.eye) P = Object.assign({}, P, { eye: H.eye, eyeD: H.eyeD }); if (H) { o = Object.assign({}, o, H); FINE.spark = H.spark || 0; } const I = RIG_INK, INK = P.fineInk || (P.fineInk = mixC(P.out, P.stripe, 0.3));
      g.lineJoin = g.lineCap = 'round'; const body = J.sp.map(e => [e.x, e.y, e.r]), bodyP = tubePath(body), cz = (J.pj(J.P)[2] + J.pj(J.C)[2]) / 2, V = J.V, legs = J.legs.map(slim);
      for (const L of legs) { L.p2 = legPts(J, L); L.path = tubePath(L.p2); L.ink = tubePath(L.p2, I); L.pawI = pawPath(J, L, I); L.over = L.near > 0.25; } const far = legs.filter(L => !L.over).sort((a, b) => a.near - b.near), nearL = legs.filter(L => L.over).sort((a, b) => a.near - b.near);
      const tailOver = V3.dot(V3.add(V3.mul(J.T, -4.4), V3.mul(J.Dp, 1.6), 1), V) > 1.6, hz = J.pj(J.H)[2], headBehind = hz < cz - 2.5 && J.H[1] < J.C[1] + 4.5, ears = [-1, 1].map(s => earGeo(J, q, s));
      // 線條下面、右邊粗一點，上面細一點（光從左上來）
      const inkFill = fn => { g.save(); g.fillStyle = INK; fn(); g.translate(0.09, 0.15); fn(); g.restore(); }, headInk = () => inkFill(() => { g.fill(headPath(J, q, I)); for (const E of ears) g.fill(earPath(J, E, I)); });
      if (o.back) o.back(g); if (!tailOver) drawTail(g, J, P, o); if (headBehind) { headInk(); cheek(g, J, P, INK); drawHeadRig(g, J, q, P, o); }
      for (const L of far) { inkFill(() => { g.fill(L.ink); g.fill(L.pawI); }); drawLegFill(g, J, L, P, o); drawPaw(g, J, L, P, o); g.save(); g.globalAlpha = 0.3; g.fillStyle = '#3a2016'; g.fill(L.path); g.fill(pawPath(J, L, 0)); g.restore(); }
      inkFill(() => { g.fill(tubePath(body, I)); for (const L of nearL) { g.fill(L.ink); g.fill(L.pawI); } }); if (!headBehind) headInk();
      g.fillStyle = P.fur; for (const L of nearL) g.fill(L.path); g.save(); g.fillStyle = P.fur; g.fill(bodyP); g.clip(bodyP); drawBodyCoat(g, J, P, 2);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const b of body) { x0 = Math.min(x0, b[0] - b[2]); x1 = Math.max(x1, b[0] + b[2]); y0 = Math.min(y0, b[1] - b[2]); y1 = Math.max(y1, b[1] + b[2]); }
      { const gr = g.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.22, y1); gr.addColorStop(0, 'rgba(255,232,184,0.34)'); gr.addColorStop(0.3, 'rgba(255,226,170,0.06)'); gr.addColorStop(0.62, 'rgba(70,34,12,0.02)'); gr.addColorStop(1, 'rgba(62,28,12,0.4)'); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0); }
      // 靠近的腳在身體上的影子；背上的一道光
      for (const L of nearL) { const a = L.p2[0], b = L.p2[Math.floor(L.p2.length * 0.35)]; softBall(g, lerp(a[0], b[0], 0.7) - 0.6, lerp(a[1], b[1], 0.7), a[2] * 1.5, a[2] * 1.5, '#4a2410', 0.16); }
      { const S = tubeSides(body), up = S[0][Math.floor(body.length / 2)][1] < S[1][Math.floor(body.length / 2)][1] ? S[0] : S[1]; g.save(); g.translate(0.1, 0.42); curvePath(g, up.slice(2, -3)); g.strokeStyle = hexA(shade(P.furL, 0.45), 0.42); g.lineWidth = 0.5; g.stroke(); g.restore(); } g.restore();
      if (o.over) o.over(g); const late = [];
      for (const L of nearL) { const pit = () => { const n = L.p2.length, cut = L.front ? 0.5 : 0.46; g.lineWidth = I * 1.8; for (const c of tubeSides(L.p2)) for (const [a, b, al] of [[0.12, 0.24, 0.1], [0.22, 0.36, 0.26], [0.34, cut, 0.5], [L.front ? 0.46 : 0.6, 1, 0.95]]) { const k = c.slice(Math.floor(a * (n - 1)), Math.ceil(b * (n - 1)) + 1); if (k.length < 2) continue; g.strokeStyle = hexA(INK, al); g.lineCap = 'butt'; curvePath(g, k); g.stroke(); } g.lineCap = 'round'; g.fillStyle = INK; g.fill(L.pawI); drawLegFill(g, J, L, P, o); drawPaw(g, J, L, P, o); }; if ((L.front && ((L.sd > 0 && q.oa > 0.5) || (L.sd < 0 && q.ob > 0.5)))) late.push(pit); else pit(); }
      if (tailOver) drawTail(g, J, P, o); if (o.neck) o.neck(g);
      if (!headBehind) { g.save(); g.clip(tubePath(body, I)); const v = J.hj(0, -3.4, 0.5); if (J.hn(0, -0.35, 1) > -0.2) softBall(g, v[0], v[1] + 1.2, 6.2, 4.0, '#4a2410', 0.34); g.fillStyle = hexA(INK, 0.8); if (J.hn(0, -0.35, 1) > -0.2) g.fill(headPath(J, q, I * 0.7)); g.restore(); cheek(g, J, P, INK); drawHeadRig(g, J, q, P, o); cheek(g, J, P, 0); if (o.top) o.top(); }
      drawWhiskers(g, J, q, P, 2); for (const f of late) f();
    } finally { FINE = was; }
  };
  const rh0 = rigHead; rigHead = function (g, x, y, rot, s, o = {}) { const was = FINE; if (s > 3.4) FINE = { g, spark: o.gear && (o.gear.glow === 3 || o.gear.glow === 4) ? o.gear.glow : 0 }; try { return rh0(g, x, y, rot, s, FINE ? Object.assign({}, o, { ink: (o.ink || 0.95) * 0.7 }) : o); } finally { FINE = was; } };
  // 平常穿的只有必要的
  const gn0 = gearNow; gearNow = function () { return CAT_GEAR !== undefined ? CAT_GEAR : (G.run ? wornGear(catGearFor(G.run)) : null); };
}

// ================= 平常輕裝，用到才把道具拿出來 =================
// 晚上走路的花喵：跳起來才張開翅膀、有人靠近才戴眼罩、融進影子才披斗篷、上屋頂才背木板……
// 每一樣拿出來的時候閃一圈小星星，收起來之前會多留一下（才不會一直閃）。
const PROP_NAMES = ['wings', 'cape', 'mask', 'plank', 'bag', 'phones', 'hband', 'horn', 'pack', 'lamp', 'moon', 'boots', 'ahoge', 'band', 'grip', 'mono', 'ncap'];
function propOut(c, k, hold) { const H = c.propT || (c.propT = {}); H[k] = Math.max(H[k] || 0, performance.now() / 1000 + hold); }
function situGear(c) {
  const sc = G.scene, now = performance.now() / 1000; if (!sc || sc.kind !== 'night' || c !== sc.cat) return {};
  if (now - (c.propCk || -9) > 0.09) {
    c.propCk = now; if (c.jump) propOut(c, 'wings', 0.3); if (c.shadow && sc.mode === 'play') propOut(c, 'cape', 0.4); if (c.top && sc.mode === 'play') propOut(c, 'plank', 0.5); if (c.carry && c.carry.length > 1) propOut(c, 'bag', 0.5);
    if (sc.listening) propOut(c, 'phones', 0.5); if (sc.pk && sc.pk.n >= 2 && sc.pk.t < 1.4) propOut(c, 'hband', 0.6); if (sc.time > NIGHT_END) propOut(c, 'moon', 2); if (sc.event === 'rain') propOut(c, 'boots', 2);
    if (sc.zone && sc.zone.isHome) hsGearUse(sc.zone, c);
    if (sc.mode === 'zone' && sc.zone && sc.zone.id === 'sewer') { propOut(c, 'lamp', 0.5); propOut(c, 'boots', 1); }
    if (sc.mode === 'play' && !c.home) for (const n of nightFolk(sc)) if (n.active && (n.active() || n.state === 'alert') && Math.hypot(n.x - c.x, n.y - c.y) < 4.6 * TS) { propOut(c, 'mask', 1.6); break; }
  }
  const H = c.propT || {}, u = {}; for (const k of PROP_NAMES) if (H[k] > now) u[k] = 1; return u;
}
{
  const own = { wings: 'jump', cape: 'shadow', plank: 'roofway', bag: 'mouth', phones: 'ear', hband: 'parkour', moon: 'owl', boots: 'sewer', mask: 'catwalk', horn: 'call', pack: 'bribe', lamp: 'tunnel', grip: 'curtain', mono: 'drawer', ncap: 'quilt' };
  toonCat = function (c, gear) {
    let g = gear; if (g === undefined) { const u = situGear(c); g = wornGear(catGearFor(G.run), u); const up = (G.run && G.run.upg) || {}, old = c.propOn || {}; for (const k in u) if (!old[k] && up[own[k]] && g && (g[k] || k === 'boots' || k === 'grip' || k === 'mono' || k === 'ncap')) c.popT = 0.45; c.propOn = u; }
    const coat = coatNow(), r = catRigOf(c, coat); r.long = coat.long; r.drive(c); return r.frame(g, coat);
  };
  const box0 = toonCatBox; toonCatBox = function (c) { const cg = catGearFor; catGearFor = run => wornGear(cg(run)); try { return box0(c); } finally { catGearFor = cg; } };
  // 道具拿出來的那一下：身邊閃一圈小星星
  const cs0 = catSprites; catSprites = function (F, c, o = {}) {
    const b = cs0(F, c, o); if (c.popT > 0 && !c.box) { c.popT -= R3.dt; const k = 1 - Math.max(0, c.popT) / 0.45, a = Math.sin(k * Math.PI), h0 = (c.h || 0) + (c.hop || 0) / TS + 0.45; for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + 0.4, R = 0.25 + k * 0.42; glowQuad(F.glow, c.x / TS + Math.cos(q) * R, h0 + Math.sin(q) * R * 0.8, (c.y + 1) / TS + 0.05, 0.05 + 0.03 * a, [1, 0.9, 0.55, 0.85 * a]); } } return b;
  };
  const P = NightScene.prototype, dc0 = P.doCall, ut0 = P.useTunnel, bd0 = bribeDog;
  P.doCall = function () { const n = this.calls, r = dc0.call(this); if (this.calls < n) propOut(this.cat, 'horn', 1.4); return r; };
  P.useTunnel = function (...a) { propOut(this.cat, 'lamp', 2.4); return ut0.apply(this, a); };
  bribeDog = function (sc, d) { const n = sc.run.cans, r = bd0(sc, d); if (sc.run.cans < n) propOut(sc.cat, 'pack', 2.4); return r; };
  // 晚上那隻貓的解析度跟著鏡頭走（以前固定一小張放大，看起來糊糊的）
  const nf0 = R3.newFrame; R3.newFrame = function (...a) { const r = nf0.apply(this, a), px = (R3.ppu || 40) * GL3.pr / TU * 1.05 * CZ; CAT_PX = px > 4.2 ? 6 : px > 3 ? 4.5 : 3.5; return r; };
}

// 老貓攤的定裝照：平常的樣子，或正在用某一招的樣子
const PROP_KEY = { mouth: 'bag', catwalk: 'mask', bribe: 'pack', owl: 'moon', tilt: 'ahoge', dead: 'band', roofway: 'plank', shadow: 'cape', ear: 'phones', parkour: 'hband', call: 'horn', tunnel: 'lamp', sewer: 'boots', jump: 'wings', curtain: 'grip', drawer: 'mono', quilt: 'ncap' };
const PROP_POSE = { jump: ['bow', { px: -7.4, py: 15.4, cx: 6.4, cy: 17.6, arch: 0.6, ax: 14, ay: 9.4, bx: 12.6, by: 8.2, dx: -14.5, dy: 2.4, ex: -13, ey: 1.2, tb: 0.9, eo: 1.1, arc: 0, cam: 0.85 }], dead: ['stretchSide', Object.assign(rollPose(-1.5, -1.5, { sf: 0.4, sb: 0.7, head: [0.05, -0.46, 0.12] }), { xx: 1, tg: 0.75, tb: 0.05 })], catwalk: ['stand', { cy: 12.4, py: 12.8, np: 0.62, cam: 0.9, tb: 0.3 }], shadow: ['crouch', { cam: 0.9 }], roofway: ['stand', { cam: 0.9 }], bribe: ['stand', { cam: 0.9 }], mouth: ['stand', { cam: 0.9 }], owl: ['stand', { cam: 0.9, tb: 1.2 }], sewer: ['stand', { cam: 0.9 }], parkour: ['stand', { cam: 0.9 }], tunnel: ['stand', { cam: 0.9 }], call: ['sit', { mo: 0.95, eo: 0.03, arc: -0.3, hp: 0.36, cam: 0.62 }], tilt: ['sit', { hr: 0.45, cam: 0.85 }], ear: ['sit', { hr: 0.14, eo: 0.02, arc: 0.45, cam: 0.8 }], curtain: ['rear', { cam: 0.7, ax: 9.6, ay: 27, bx: 8.4, by: 21 }], drawer: ['sit', { cam: 0.9, hr: 0.1 }], quilt: ['loaf', { cam: 0.7, eo: 0.35, lid: 0.5 }] };
function propList(run) { return UPGRADES.filter(u => PROP_KEY[u.id] && (run.upg[u.id] || 0) > 0); }
function lookArt(run, u, k) {
  const G2 = catGearFor(run), key = u && PROP_KEY[u.id], use = key ? { [key]: 1 } : null; return withGear(wornGear(G2, use), () => {
    if (!u) return drawMeowArt2({ t: 0.35, v: 1, open: 0.15, mood: 'happy' }, VXR, k); const [cv, g] = cuteCanvas(k), P = PROP_POSE[u.id] || ['sit', { cam: 0.7 }], lie = P[0] === 'stretchSide', J = u.id === 'jump'; g.fillStyle = 'rgba(120,60,40,0.16)'; g.beginPath(); g.ellipse(48, 61, lie ? 27 : 17, 2.6, 0, 0, TAU); g.fill();
    cuteCat(g, 'look' + u.id, 0, cposeQ(P[0], P[1]), P[0] === 'sit' ? 1.0 : lie ? 0.4 : 0.62, lie ? 47 : 48, J ? 53 : lie ? 52 : 60.5, lie ? 1.36 : 1.56); return cv;
  });
}
