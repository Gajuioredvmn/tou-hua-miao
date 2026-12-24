// ================= 更多的花：台灣常見、花店人氣、世界各地、奇幻 =================
// 花的資料在 data.js（FLOWERS）。這裡是畫法、每晚怎麼出現、奇幻花的小脾氣。
{
  // 花瓣：先畫整圈的深色底（外框），再畫花瓣，小花才不會糊成一團黑
  const ring = (x, y, s, n, d, rx, ry, cols, r = 0, tilt = 0, line = 0.8) => { for (const k of line ? [0, 1] : [1]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r, X = x + Math.cos(a) * d * s, Y = y + Math.sin(a) * d * 0.93 * s; if (k) O.e(X, Y, rx * s, ry * s, cols[i % cols.length], { rot: a + tilt }); else O.e(X, Y, rx * s + line, ry * s + line, CM.ink, { rot: a + tilt }); } };
  const veins = (x, y, s, n, a0, l0, l1, col, r = 0, w = 0.4) => { for (let i = 0; i < n; i++) { const a = (i + a0) / n * Math.PI * 2 + r; O.curve([[x + Math.cos(a) * l0 * s, y + Math.sin(a) * l0 * s], [x + Math.cos(a) * l1 * s, y + Math.sin(a) * l1 * s]], col, w); } };
  const dots = (x, y, s, n, d, rr, col, r = 0) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + r; O.dot(x + Math.cos(a) * d * s, y + Math.sin(a) * d * s, rr * s, col); } };
  Object.assign(HEAD2, {
    // ---- 台灣 ----
    hibiscus(x, y, s, r) { ring(x, y, s, 5, 1.8, 2, 1.6, ['#f0405a', '#ff5a6e'], r); veins(x, y, s, 5, 0.5, 0.8, 2.6, '#b81f3c', r); O.e(x, y, 1.1 * s, 1 * s, '#a81a3a'); O.curve([[x, y], [x + 1.6 * s, y - 1.8 * s], [x + 2.6 * s, y - 3.2 * s]], '#ffd0a0', 0.9 * s); dots(x + 2.6 * s, y - 3.3 * s, s, 4, 0.5, 0.42, '#ffd23a'); },
    wildginger(x, y, s, r) { for (const [a, l] of [[-1.1, 2.4], [1.1, 2.4], [0, 2.7]]) O.blobO([[x, y + 1.4 * s], [x + Math.sin(a - 0.42) * l * s, y - Math.cos(a - 0.42) * l * s], [x + Math.sin(a) * (l + 0.5) * s, y - Math.cos(a) * (l + 0.2) * s], [x + Math.sin(a + 0.42) * l * s, y - Math.cos(a + 0.42) * l * s]], '#fffefa'); O.e(x, y + 0.4 * s, 0.9 * s, 1.1 * s, '#f6f0c8'); O.curve([[x, y], [x + 0.8 * s, y - 1.7 * s]], '#e8c86a', 0.7 * s); },
    tung(x, y, s, r) { ring(x, y, s, 5, 1.65, 1.75, 1.15, ['#fffdf8', '#fff3ee'], r); veins(x, y, s, 5, 0.5, 0.7, 1.6, '#c8a8a0', r); O.e(x, y, 1 * s, 0.95 * s, '#f0a0a8'); dots(x, y, s, 5, 0.55, 0.32, '#ffd23a', r); },
    goldrain(x, y, s, r) { const P = [[0, -2.2, 1], [-1.5, -0.6, 1], [1.4, -0.4, 1], [-0.4, 1, 0.9], [0.9, 2.2, 0.75], [0, 3.4, 0.55]]; for (const [dx, dy, k] of P) O.e(x + dx * s, y + dy * s, 1.3 * k * s + 0.8, 1.1 * k * s + 0.8, CM.ink); for (const [dx, dy, k] of P) { O.e(x + dx * s, y + dy * s, 1.3 * k * s, 1.1 * k * s, dx > 0 ? '#ffc91e' : '#ffdf56'); O.dot(x + dx * s, y + dy * s, 0.35 * k * s, '#e08a14'); } },
    azalea(x, y, s, r) { const P = [[-1.7, 0.7, 0], [1.7, 0.6, 1], [0, -1.2, 2]]; for (const [dx, dy, k] of P) ring(x + dx * s, y + dy * s, s * 0.78, 5, 1.4, 1.5, 1.15, ['#ff6aa8'], r + k); for (const [dx, dy, k] of P) { const X = x + dx * s, Y = y + dy * s; ring(X, Y, s * 0.78, 5, 1.4, 1.5, 1.15, ['#ff6aa8', '#ff8abd'], r + k, 0, 0.35); O.e(X, Y, 0.55 * s, 0.5 * s, '#d83a80'); dots(X, Y, s * 0.78, 3, 0.6, 0.32, '#fff0c0', k); } },
    // ---- 花店 ----
    lavender(x, y, s, r) { const P = []; for (let i = 0; i < 6; i++) { const yy = y + (2.6 - i * 1.15) * s, w = (1.75 - i * 0.2) * s; P.push([x - w * 0.55, yy, w * 0.72, 0.85 * s, i % 2 ? '#8a6ad0' : '#a487e6'], [x + w * 0.55, yy, w * 0.72, 0.85 * s, i % 2 ? '#a487e6' : '#8a6ad0']); } P.push([x, y - 4.1 * s, 0.75 * s, 0.95 * s, '#bca6f4']); for (const q of P) O.e(q[0], q[1], q[2] + 0.75, q[3] + 0.75, CM.ink); for (const q of P) O.e(q[0], q[1], q[2], q[3], q[4]); },
    chamomile(x, y, s, r) { const P = [[-1.5, 0.9, 0.8], [1.6, 0.7, 0.75], [0, -1.1, 0.95]]; for (const [dx, dy, k] of P) O.e(x + dx * s, y + dy * s, 2.45 * s * k + 0.7, 2.3 * s * k + 0.7, CM.ink); for (const [dx, dy, k] of P) { const X = x + dx * s, Y = y + dy * s; O.e(X, Y, 1.5 * s * k, 1.4 * s * k, '#e4e0d0'); ring(X, Y, s * k, 9, 1.55, 0.95, 0.48, ['#ffffff'], r, 0, 0); O.e(X, Y, 0.95 * s * k, 0.88 * s * k, '#ffc61a'); O.dot(X - 0.25 * s * k, Y - 0.25 * s * k, 0.3 * s * k, '#ffe27a'); } },
    calla(x, y, s, r) { O.blobO([[x - 0.3 * s, y + 3 * s], [x - 2.2 * s, y - 0.2 * s], [x - 1.2 * s, y - 2.8 * s], [x + 1.6 * s, y - 3.2 * s], [x + 2.6 * s, y - 1.2 * s], [x + 1 * s, y + 1 * s]], '#fffef8'); O.e(x + 0.3 * s, y - 1 * s, 1.35 * s, 1.5 * s, '#f0ecd8', { rot: 0.3 }); O.eo(x + 0.4 * s, y - 1.1 * s, 0.42 * s, 1.35 * s, '#ffc61a', { rot: 0.15 }); },
    ranunculus(x, y, s, r) { const c = r > 0.5 ? ['#ff9a5a', '#ffb27a', '#ffcfa0'] : ['#ff8aa0', '#ffa6b6', '#ffc8d0']; O.eo(x, y, 3 * s, 2.8 * s, c[0], { part: 51 }); for (const [k, q] of [[2.3, 1], [1.6, 2], [0.95, 0]]) { O.e(x - 0.1 * s, y - 0.15 * s, k * s, k * 0.92 * s, c[q]); O.curve([[x - k * s, y], [x, y + k * 0.8 * s], [x + k * s, y - 0.2 * s]], shade(c[0], -0.12), 0.45); } O.dot(x, y - 0.1 * s, 0.45 * s, '#8ab858'); },
    anemone(x, y, s, r) { ring(x, y, s, 7, 1.8, 1.55, 1.35, ['#ffffff', '#e6ebff'], r); veins(x, y, s, 7, 0.5, 1.2, 2.4, '#a8b4e0', r); O.e(x, y, 1.45 * s, 1.35 * s, '#c4ccf0'); O.e(x, y, 0.8 * s, 0.75 * s, '#2a2a4a'); dots(x, y, s, 9, 1.2, 0.22, '#2a2a4a'); },
    // ---- 世界 ----
    sakura(x, y, s, r) { const P = [[-1.6, 0.8, 0.78], [1.7, 0.5, 0.78], [0, -1.2, 0.95]]; for (const [dx, dy, k] of P) ring(x + dx * s, y + dy * s, s * k, 5, 1.4, 1.35, 1.15, ['#ffd3e2'], r + dx, 0, 0.75); for (const [dx, dy, k] of P) { const X = x + dx * s, Y = y + dy * s; ring(X, Y, s * k, 5, 1.4, 1.35, 1.15, ['#ffd0e0', '#ffe4ee'], r + dx, 0, 0); veins(X, Y, s * k, 5, 0.5, 0.6, 1.5, '#f0a0be', r + dx, 0.35); O.e(X, Y, 0.55 * s * k, 0.55 * s * k, '#ff7aa6'); } },
    blacktulip(x, y, s, r) { O.blobO([[x - 2.1 * s, y - 2.4 * s], [x - 2.2 * s, y + 0.8 * s], [x, y + 2.5 * s], [x + 2.2 * s, y + 0.8 * s], [x + 2.1 * s, y - 2.4 * s], [x + 0.9 * s, y - 0.8 * s], [x, y - 2.9 * s], [x - 0.9 * s, y - 0.8 * s]], '#4a2348'); O.blob([[x - 0.9 * s, y - 0.9 * s], [x, y - 2.6 * s], [x + 0.9 * s, y - 0.9 * s], [x, y + 1.7 * s]], '#6e3a6a'); O.curve([[x - 1.5 * s, y - 1.2 * s], [x - 1.5 * s, y + 0.5 * s]], '#9a6a98', 0.6); },
    iris(x, y, s, r) { for (const a of [-1.9, 1.9, 3.14]) O.eo(x + Math.sin(a) * 1.8 * s, y - Math.cos(a) * 1.5 * s, 1.35 * s, 1.9 * s, '#6a5ad0', { rot: a }); for (const a of [-1.9, 1.9, 3.14]) O.e(x + Math.sin(a) * 1.3 * s, y - Math.cos(a) * 1.1 * s, 0.5 * s, 0.95 * s, '#ffd23a', { rot: a }); for (const a of [-0.45, 0.45]) O.eo(x + Math.sin(a) * 1.7 * s, y - Math.cos(a) * 2 * s, 1.15 * s, 1.75 * s, '#8a7ae8', { rot: a }); O.eo(x, y - 0.3 * s, 0.7 * s, 0.8 * s, '#a89af4'); },
    dahlia(x, y, s, r) { O.e(x, y, 3.5 * s + 0.8, 3.25 * s + 0.8, CM.ink); O.e(x, y, 3 * s, 2.8 * s, '#c83a24'); ring(x, y, s, 12, 2.5, 1.05, 0.62, ['#ff6a4a', '#ff7f5a'], r, 0, 0); O.e(x, y, 2.1 * s, 1.95 * s, '#d84a2c'); ring(x, y, s, 9, 1.55, 0.95, 0.52, ['#ff9468', '#ffa478'], r + 0.3, 0, 0); ring(x, y, s, 6, 0.75, 0.7, 0.42, ['#ffc79a'], r, 0, 0); O.dot(x, y, 0.45 * s, '#ffe08a'); },
    desertrose(x, y, s, r) { ring(x, y, s, 5, 1.8, 1.7, 1.25, ['#ff4f86', '#ff6a98'], r); ring(x, y, s, 5, 1, 1, 0.8, ['#ffc2d4', '#ffd6e2'], r, 0, 0); veins(x, y, s, 5, 0.5, 0.8, 2, '#c82a62', r); O.dot(x, y, 0.6 * s, '#fff2b0'); },
    iceflower(x, y, s, r) { O.e(x, y, 4.2 * s, 3.8 * s, 'rgba(170,225,255,0.28)'); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + r * 0.3, c = Math.cos(a), q = Math.sin(a), P = (l, w) => [x + (c * l - q * w) * s, y + (q * l + c * w) * s]; O.blobO([P(0.5, 0), P(1.9, 0.75), P(3.5, 0), P(1.9, -0.75)], i % 2 ? '#c4ecff' : '#e6f9ff'); } O.eo(x, y, 0.85 * s, 0.85 * s, '#ffffff'); },
    moonbell(x, y, s, r) { O.e(x, y, 4.3 * s, 4 * s, 'rgba(255,240,170,0.3)'); O.blobO([[x - 1 * s, y - 2.4 * s], [x + 1 * s, y - 2.4 * s], [x + 1.7 * s, y + 0.6 * s], [x + 2.6 * s, y + 1.9 * s], [x, y + 1.5 * s], [x - 2.6 * s, y + 1.9 * s], [x - 1.7 * s, y + 0.6 * s]], '#fff2b8'); O.e(x - 0.5 * s, y - 0.4 * s, 0.6 * s, 1.4 * s, '#fffce8'); O.eo(x, y + 2.4 * s, 0.55 * s, 0.6 * s, '#ffcf4a'); O.dot(x + 0.8 * s, y + 0.3 * s, 0.35 * s, '#e8cf7a'); O.dot(x + 0.3 * s, y - 1.1 * s, 0.25 * s, '#e8cf7a'); },
    // ---- 奇幻 ----
    singbell(x, y, s, r) { for (const [dx, dy, k, c] of [[-1.9, 0.4, 0.8, '#7ad0f0'], [1.9, 0.6, 0.78, '#ffa8d0'], [0, -0.9, 1, '#b8a0ff']]) { const X = x + dx * s, Y = y + dy * s, q = s * k; O.blob([[X - 0.8 * q, Y - 1.7 * q], [X + 0.8 * q, Y - 1.7 * q], [X + 1.9 * q, Y + 1.4 * q], [X, Y + 1.05 * q], [X - 1.9 * q, Y + 1.4 * q]], c, { stroke: CM.ink, sw: 1.5 }); O.dot(X - 0.45 * q, Y - 0.1 * q, 0.28 * q, CM.ink); O.dot(X + 0.45 * q, Y - 0.1 * q, 0.28 * q, CM.ink); O.e(X, Y + 0.55 * q, 0.3 * q, 0.32 * q, CM.ink); } },
    starflower(x, y, s, r) { O.e(x, y, 4.4 * s, 4 * s, 'rgba(255,225,120,0.3)'); const P = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, l = (i % 2 ? 1.5 : 3.3) * s; P.push([x + Math.cos(a) * l, y + Math.sin(a) * l]); } O.blobO(P, '#ffe06a'); O.e(x, y, 1.3 * s, 1.2 * s, '#fff8d0'); O.dot(x - 0.5 * s, y - 0.1 * s, 0.25 * s, CM.ink); O.dot(x + 0.5 * s, y - 0.1 * s, 0.25 * s, CM.ink); },
    bubbleflower(x, y, s, r) { for (const [dx, dy, k, c] of [[-1.7, 0.9, 1.5, '#bfeaff'], [1.6, 1, 1.35, '#ffd0ea'], [0, -1.2, 1.8, '#d8d0ff'], [2.4, -2, 0.7, '#c8f6e0']]) { O.e(x + dx * s, y + dy * s, k * s + 0.7, k * s + 0.7, '#5a6a9a'); O.e(x + dx * s, y + dy * s, k * s, k * s, c); O.e(x + (dx - k * 0.35) * s, y + (dy - k * 0.38) * s, k * 0.32 * s, k * 0.24 * s, '#ffffff', { rot: -0.6 }); } },
    // ---- 巨人家裡最高的地方 ----
    // 跳舞蘭：黃色大裙子，一枝上面好幾個在跳舞的小人
    oncidium(x, y, s, r) {
      const P = [[-1.95, 1.5, 0.86, -0.28], [2.0, 1.2, 0.86, 0.3], [0, -1.5, 1.12, 0.02]], sk = [[-0.3, -0.3], [-1.3, -0.35], [-2.05, 0.35], [-1.75, 1.35], [-0.8, 1.25], [0, 1.75], [0.8, 1.25], [1.75, 1.35], [2.05, 0.35], [1.3, -0.35], [0.3, -0.3]], pt = [[-0.95, -1.05, 0.5, 0.95, -0.9], [0.95, -1.05, 0.5, 0.95, 0.9], [0, -1.55, 0.5, 0.95, 0]];
      for (const k of [0, 1]) for (const [dx, dy, z, a] of P) { const q = s * z, U = ([u, v]) => [x + dx * s + (u * Math.cos(a) - v * Math.sin(a)) * q, y + dy * s + (u * Math.sin(a) + v * Math.cos(a)) * q], e = k ? 0 : 0.8; for (const [u, v, w, h, b] of pt) O.e(...U([u, v]), w * q + e, h * q + e, k ? '#e0982a' : CM.ink, { rot: a + b }); if (!k) { O.blob(sk.map(U), CM.ink, { stroke: CM.ink, sw: 1.6 }); continue; } O.blob(sk.map(U), '#ffd430'); O.blob([[-1.5, 0.9], [-0.7, 0.75], [0, 1.2], [0.7, 0.75], [1.5, 0.9], [0.7, 1.05], [0, 1.5], [-0.7, 1.05]].map(U), '#ffe878'); O.e(...U([0, -0.35]), 0.62 * q, 0.55 * q, '#b8502a'); O.dot(...U([0, -0.45]), 0.24 * q, '#fff0b0'); }
    },
    // 捕蠅草：張開的嘴巴，邊邊一排睫毛
    flytrap(x, y, s, r) { const T = (X, Y, q, a) => { const U = (u, v) => [X + (u * Math.cos(a) - v * Math.sin(a)) * q, Y + (u * Math.sin(a) + v * Math.cos(a)) * q]; for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const b = -1.25 + i * 0.5; O.curve([U(k * (1.55 + 0.4 * Math.cos(b)), 0.1 + 1.55 * Math.sin(b)), U(k * (1.15 + 1.55 * Math.cos(b) * 0.95), -0.25 + 2.25 * Math.sin(b))], '#5f9a3a', 0.42 * (q / s)); } for (const k of [-1, 1]) { O.eo(...U(k * 1.15, 0.1), 1.35 * q, 1.95 * q, '#8cc152', { rot: a + k * 0.32 }); O.e(...U(k * 1.08, 0.12), 0.98 * q, 1.52 * q, '#e8485e', { rot: a + k * 0.32 }); O.e(...U(k * 1.3, -0.25), 0.4 * q, 0.7 * q, '#ff8a98', { rot: a + k * 0.32 }); } O.curve([U(0, -1.5), U(0, 1.75)], '#6aa53c', 0.6 * (q / s)); }; T(x - 1.7 * s, y + 1.7 * s, s * 0.62, -0.5); T(x + 1.9 * s, y + 1.4 * s, s * 0.6, 0.55); T(x, y - 0.8 * s, s * 0.98, 0.04); },
    // 達摩蘭：短短厚厚的花瓣，淡綠色，嘴唇上有紅點
    damolan(x, y, s, r) {
      const P = [[-2.1, 1.7, 0.72], [2.1, 1.3, 0.74], [0, -1.2, 1.1]], pe = [[-1.3, 0.98, 1.4, 1.35], [1.3, 0.98, 1.4, 1.35], [0, 1.02, 1.45, 1.45], [-2.45, 0.95, 1.3, 1.2], [2.45, 0.95, 1.3, 1.2]];
      for (const k of [0, 1]) for (const [dx, dy, z] of P) { const q = s * z, X = x + dx * s, Y = y + dy * s, e = k ? 0 : 0.8; for (const [a, w, h, d] of pe) O.e(X + Math.sin(a) * d * q, Y - Math.cos(a) * d * q, w * q + e, h * q + e, k ? (a === 0 || Math.abs(a) > 2 ? '#d6e8a6' : '#e6f2c4') : CM.ink, { rot: a }); if (!k) continue; for (const [a] of pe) O.curve([[X + Math.sin(a) * 0.7 * q, Y - Math.cos(a) * 0.7 * q], [X + Math.sin(a) * 2.1 * q, Y - Math.cos(a) * 2.1 * q]], '#a4c46e', 0.36); O.e(X, Y + 0.8 * q, 0.92 * q, 1.05 * q, '#fffdf2'); for (const [u, v] of [[-0.4, 0.75], [0.4, 0.8], [0, 1.35]]) O.dot(X + u * q, Y + v * q, 0.22 * q, '#d8324e'); O.e(X, Y - 0.1 * q, 0.46 * q, 0.5 * q, '#ffe08a'); }
    },
    catflower(x, y, s, r) { ring(x, y, s, 8, 2.5, 1.35, 1, ['#ffa6c2', '#ffc6d8'], r); for (const k of [-1, 1]) O.blobO([[x + k * 0.5 * s, y - 1.5 * s], [x + k * 1.75 * s, y - 2.9 * s], [x + k * 2 * s, y - 0.9 * s]], '#f0a860'); O.eo(x, y, 2.1 * s, 1.85 * s, '#f0a860'); O.e(x, y + 0.75 * s, 1.1 * s, 0.75 * s, '#fff4e4'); for (const k of [-1, 1]) O.curve([[x + k * 1.25 * s, y - 0.15 * s], [x + k * 0.8 * s, y - 0.55 * s], [x + k * 0.35 * s, y - 0.15 * s]], CM.ink, 0.65); O.dot(x, y + 0.45 * s, 0.32 * s, '#e8708a'); for (const k of [-1, 0, 1]) O.curve([[x + k * 0.6 * s, y - 1.7 * s], [x + k * 0.5 * s, y - 1.1 * s]], '#b86a2a', 0.5); },
  });
}
// [長法, 梗的顏色, 盆子, 花頭大小]
const PLANT3 = {
  hibiscus: ['bush', '#4a8a3c', 'clay', 1.15], wildginger: ['stem', '#5aa050', 'clay', 1.34], tung: ['tree', '#7a6a50', 'white', 0.95], goldrain: ['hang', '#7a6a4a', 'clay', 1.25], azalea: ['bush', '#4f8a4c', 'clay', 1.25],
  lavender: ['spike', '#7a9a6a', 'white', 1.05], chamomile: ['many', '#7ab058', 'clay', 0.9], calla: ['stem', '#4f9a4c', 'white', 1.46], ranunculus: ['stem', '#7aa860', 'clay', 1.34], anemone: ['stem', '#6a9a5a', 'white', 1.28],
  sakura: ['tree', '#7a5648', 'clay', 1.12], blacktulip: ['stem', '#5a9a50', 'white', 1.40], iris: ['stem', '#5a9a60', 'clay', 1.34], dahlia: ['stem', '#5a9a3c', 'clay', 1.40], desertrose: ['tree', '#a08a70', 'white', 1.0], iceflower: ['stem', '#9ad0e8', 'white', 1.28], moonbell: ['hang', '#c8b878', 'white', 1.2],
  singbell: ['hang', '#6aa890', 'white', 1.35], starflower: ['stem', '#7ab088', 'clay', 1.28], bubbleflower: ['stem', '#7ab8b0', 'white', 1.28], catflower: ['stem', '#5aa652', 'clay', 1.46],
  oncidium: ['hang', '#6a9a4a', 'clay', 1.2], flytrap: ['stem', '#7ab048', 'white', 1.4], damolan: ['stem', '#6aa04a', 'clay', 1.42],
};
for (const t in PLANT3) { BUNCH[t] = { stem: PLANT3[t][1], leaf: ['bush', 'stem', 'tree'].includes(PLANT3[t][0]), head: HEAD2[t] }; PLANTS[t] = PLANTS[{ tree: 'magnolia', bush: 'peony', hang: 'osmanthus', spike: 'lisianthus', many: 'babys', stem: 'carnation' }[PLANT3[t][0]]]; ICONS[t] = ICONS[{ tree: 'magnolia', bush: 'peony', hang: 'osmanthus', spike: 'lisianthus', many: 'babys', stem: 'carnation' }[PLANT3[t][0]]]; }
{
  const _dp3 = drawPlant2;
  drawPlant2 = function (t) {
    const P = PLANT3[t]; if (!P) return _dp3(t);
    const [k, st, pot, z] = P, H = HEAD2[t], ln = (p, w = 1.2, c = st) => { O.curve(p, CM.ink, w + 1.3); O.curve(p, c, w); };
    if (k === 'bush') { leafBall(-5, -16, 6, 4.8); leafBall(5, -16.5, 6, 4.8); leafBall(0, -20, 6.5, 4.8); H(-5, -20.5, z, 0.2); H(5, -21.5, z * 0.95, 0.9); H(0, -26, z * 1.05, 0.6); H(0.5, -16, z * 0.8, 0.1); }
    else if (k === 'stem') { for (const [x0, x1, y1] of [[-2, -6.5, -25], [0, 0.5, -29.5], [2, 7, -24.5]]) ln([[x0, -12], [x1 * 0.6, (y1 - 12) / 2], [x1, y1]]); for (const [x, y, a] of [[-4.5, -15.5, -0.8], [4.5, -16, 0.8], [-1.5, -19, -0.35], [2, -20, 0.45]]) O.eo(x, y, 3.7, 1.5, '#5aa652', { rot: a }); H(-6.5, -26, z, 0.9); H(7, -25.5, z * 0.95, 0.7); H(0.5, -31, z * 1.08, 0.2); }
    else if (k === 'spike') { for (const [x0, x1, y1] of [[-3, -8.5, -21], [-1.5, -4, -25], [0, 0.5, -27.5], [1.5, 4.8, -25], [3, 9, -21]]) { O.curve([[x0, -12], [x1 * 0.7, (y1 - 12) / 2], [x1, y1]], st, 1.1); H(x1, y1 - 2, z * 0.92, 0); } for (const [x, a] of [[-5, -0.9], [5, 0.9], [-2, -0.4], [2.4, 0.4]]) O.eo(x, -14.5, 3.6, 0.9, '#8ab890', { rot: a }); }
    else if (k === 'many') { for (const [x1, y1] of [[-8, -21], [-4, -25.5], [0.5, -28], [5, -25], [8.5, -20.5], [0, -20.5]]) { O.curve([[x1 * 0.2, -12], [x1 * 0.7, (y1 - 12) / 2], [x1, y1]], st, 1); } for (const [x, y] of [[-8, -21.5], [8.5, -21], [0, -21], [-4, -26], [5, -25.5], [0.5, -29]]) H(x, y, z * 0.82, x * 0.1); }
    else if (k === 'tree') { ln([[0, -11], [-0.6, -17], [0.4, -21]], 2.4); ln([[0, -17], [-4, -21], [-7, -24]], 1.5); ln([[0.4, -20], [4, -23], [7, -25]], 1.5); ln([[0.4, -20], [0, -26]], 1.5); if (t !== 'sakura') for (const [x, y, a] of [[-6, -21, -0.7], [6, -22, 0.7], [0, -24, 0]]) O.eo(x, y, 3.8, 1.6, '#4f9a4c', { rot: a }); for (const [x, y, q] of [[-7.5, -25, 0.9], [7.5, -26, 0.9], [-2.8, -23, 0.75], [3.4, -22, 0.72], [-3.4, -29.5, 0.95], [3.6, -30, 0.95], [0, -26, 0.85]]) H(x, y, z * q, x * 0.13 + 1); }
    else if (k === 'hang') { ln([[0, -11], [-1, -22], [1, -31]], 1.8); ln([[-0.4, -27], [-5, -31], [-8.5, -27.5]], 1.2); ln([[0.6, -29], [5, -32.5], [8.8, -28.5]], 1.2); for (const [x, y, a] of [[-4, -30.5, -0.4], [4.6, -31.8, 0.4], [0, -21, 0.6]]) O.eo(x, y, 3.3, 1.4, '#5aa652', { rot: a }); H(-8.5, -24, z, 0.1); H(8.8, -25, z * 0.95, 0.4); H(1, -26, z * 0.95, 0.7); }
    drawPotBase(pot, 20);
  };
  const _ds3 = drawSprig2; drawSprig2 = function (t, x, y) { if (!PLANT3[t]) return _ds3(t, x, y); HEAD2[t](x, y, t === 'lavender' ? 0.8 : 0.95, 0.4); };
}
// ---------- 每晚巷子裡會換一些花 ----------
const POT_SWAP = { periwinkle: ['chamomile', 'hibiscus', 'lavender'], bougain: ['hibiscus', 'goldrain', 'lavender'], jasmine: ['wildginger', 'tung'], rose: ['ranunculus', 'anemone'], carnation: ['anemone', 'chamomile'], babys: ['chamomile', 'lavender'], hydrangea: ['calla'], lisianthus: ['ranunculus', 'calla'], magnolia: ['tung', 'wildginger'], sunflower: ['goldrain'] };
const CITY_FLOWER = { taipei: 'azalea', tokyo: 'sakura', ams: 'blacktulip', paris: 'iris', ny: 'dahlia', dubai: 'desertrose', south: 'iceflower', moon: 'moonbell' };
const FANTASY = ['singbell', 'starflower', 'bubbleflower', 'catflower'], HOME_TOPS = ['oncidium', 'flytrap', 'damolan'];
function varyPots(sc) {
  const run = sc.run, ni = run.nightIdx || 1, m = run.month || 1, R = rng((Math.imul(ni + 7, 2654435761) ^ Math.imul(ni * ni + 3, 1597334677)) >>> 3), left = {}, w = (run.town && run.town.w) || {}, opened = Object.keys(CITY_FLOWER).filter(c => w[c]).map(c => CITY_FLOWER[c]);
  for (const p of sc.pots) left[p.t] = (left[p.t] || 0) + 1;
  const put = (p, t) => { left[p.t]--; p.t0 = p.t; p.t = t; };
  let city = opened.length ? 2 + (opened.length > 4 ? 1 : 0) : 0;
  const L = sc.pots.map(p => [R(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  for (const p of L) {
    const S = POT_SWAP[p.t]; if (!S || p.owner === 'mansion' || p.regrowing || left[p.t] < 3 && !(left[p.t] === 2 && m > 1)) continue;
    if (m === 1 && p.t !== 'periwinkle' && p.t !== 'bougain') continue;
    if (city > 0 && !p.top) { city--; put(p, opened[Math.floor(R() * opened.length)]); continue; }
    if (R() < (m === 1 ? 0.35 : 0.55)) put(p, S[Math.floor(R() * S.length)]);
  }
  // 奇幻的花：第二個月起，有些晚上會有一盆，長在比較難到的地方
  if (m >= 2 && R() < 0.45) { const c = L.filter(p => POT_SWAP[p.t] && p.top && !p.regrowing && left[p.t] > 1); const p = c[Math.floor(R() * c.length)]; if (p) { put(p, FANTASY[Math.floor(R() * FANTASY.length)]); sc.fantasy = p; } }
}
// 會發光、會唱歌
const FAIRY = { singbell: [0.75, 0.7, 1], starflower: [1, 0.85, 0.35], bubbleflower: [0.7, 0.9, 1], catflower: [1, 0.65, 0.75], iceflower: [0.65, 0.92, 1], moonbell: [1, 0.92, 0.55] };
const SING = [523, 587, 659, 784, 880, 1047, 880, 784, 659, 784, 587, 523];
function fairyPot(sc, F, p, h) {
  const c = FAIRY[p.t]; if (!c || !p.avail) return; const t = sc.t || performance.now() / 1000, x = p.x / TS, z = p.y / TS, y = h + 1.15;
  glowQuad(F.glow, x, y, z + 0.05, 0.95 + Math.sin(t * 2) * 0.08, [...c, 0.34]);
  for (let i = 0; i < 5; i++) { const k = (t * 0.35 + i / 5) % 1, a = i * 2.4 + t * 0.6; glowQuad(F.glow, x + Math.cos(a) * (0.25 + k * 0.35), y - 0.35 + k * 1.3, z + 0.06, p.t === 'bubbleflower' ? 0.13 : 0.08, [...c, Math.sin(k * 3.14) * 0.9]); }
}
function updateFairy(sc, dt) {
  const p = sc.fantasy, c = sc.cat; if (!p || !p.avail || p.gone || !c) return; const near = dist(c.x, c.y, p.x, p.y) < 3 * TS; p.sT = (p.sT || 0) - dt;
  if (near && !p.met) { p.met = 1; UI.toast({ singbell: '是會唱歌的風鈴花！慢慢走，用跑的它會唱得很大聲', starflower: '是星光花！它把旁邊都照亮了', bubbleflower: '是泡泡花！泡泡裡面有一點點香味', catflower: '這朵花……長得好像貓？它在打呼嚕' }[p.t], 3400); }
  if (near && p.sT <= 0) {
    if (p.t === 'singbell') { p.sT = c.running ? 0.16 : 0.42; p.sI = ((p.sI || 0) + 1) % SING.length; SFX.tone(SING[p.sI], 0.35, { vol: c.running ? 0.11 : 0.05, type: 'triangle' }); if (c.running && p.sI % 4 === 0) sc.noise(p.x, p.y, 6 * TS, 'obj'); }
    else { p.sT = 1.6; if (p.t === 'catflower') SFX.tone(62, 0.9, { vol: 0.06, type: 'sawtooth' }); else SFX.tone(p.t === 'starflower' ? 1568 : 988, 0.5, { vol: 0.035, type: 'sine' }); }
  }
}
