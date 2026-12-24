// ================= 門外面 =================
// 貓走到門口附近的時候，畫面下半都是門外：盆栽、機車、門墊、路燈照在地上的光、繞著燈飛的小蟲
const HM_OUT = {
  wang: { lamp: [6.7, 2.7, [1, 0.74, 0.42]], put: [['plant', 7.9, 1.2, 1.3, 0.62], ['plant', 3.4, 2.05, 0, 0.55], ['plant', 2.6, 2.2, 2, 0.42]], ride: ['scooter', 5.5, 2.5, 1.2, 0.3, '#ff5a64'] },
  lin: { lamp: [2.2, 2.8, [0.9, 0.86, 0.74]], put: [['monstera', 8.0, 1.25, 0.6, 0.6], ['monstera', 3.35, 1.5, 2.4, 0.5]], ride: ['scooter', 1.6, 2.7, 1.2, 0.3, '#5a96ff'], toys: [['ball', 4.35, 1.35]] },
  bo: { lamp: [7.6, 3.1, [1, 0.8, 0.5]], pots: [[0.75, 2.3, 1], [1.75, 2.62, 3], [3.95, 2.45, 2], [5.35, 2.7, 1], [6.35, 2.35, 3], [8.0, 2.55, 2]] },
};
function hmOutside(hm, F, L) {
  const fl = hm.floor, O = HM_OUT[fl.out || hm.D.id], z0 = fl.z1, t = hm.t; if (hm.D.floors && !fl.yard) return; hmSplash(hm, F); if (!O || z0 + 0.3 > R3.cam.z + 9.5) return; const rain = hm.event === 'rain', off = hm.event === 'outage', cp = Math.cos(R3.pitch);
  const put = (k, x, z, r, s = 1) => { if (!MDL.has(k)) return; F.lit.push({ mesh: hideMesh(k, PROP_S[k] * s, r), img: MDL.img[k], sh: true, o: { off: [x, 0, z], fat: 0.008 } }); };
  for (const [k, x, z, r, s] of O.put || []) { put(k, x, z0 + z, r, s); shadowAt(F, x * TS, (z0 + z) * TS, 0.7 * s, 0.32 * s, 0.7); }
  for (const [x, z, q] of O.pots || []) { put('orchidpt', x, z0 + z, x); pushSprite(F.sprites, homeToy('orc' + q), x * TS, (z0 + z + 0.02) * TS, { lift: 0.16 * cp, minLight: [0.3, 0.3, 0.36], flip: q === 2 }); shadowAt(F, x * TS, (z0 + z) * TS, 0.36, 0.16, 0.6); }
  for (const [k, x, z] of O.toys || []) { pushSprite(F.sprites, homeToy(k), x * TS, (z0 + z) * TS, { minLight: [0.3, 0.3, 0.36] }); shadowAt(F, x * TS, (z0 + z) * TS, 0.26, 0.12, 0.7); }
  if (O.ride && MDL.has(O.ride[0])) { const [k, x, z, s, r, hex] = O.ride; MDL.draw(F, k, x, 0, z0 + z, s, r, { hex, minLight: [0.2, 0.2, 0.27] }); shadowAt(F, x * TS, (z0 + z + 0.2) * TS, 1.2, 0.4); }
  // 路燈：照不進屋子裡，只照門外
  if (!off) { const [x, z, c] = O.lamp, f = 0.94 + 0.06 * Math.sin(t * 2.3); L.push({ x, y: 2.3, z: z0 + z, r: 3.3, c: c.map(v => v * 0.95 * f), pri: 0.7 }); groundQuad(F.decalGlow, x, z0 + z, 4.6, 3.1, 0, [c[0], c[1], c[2], (rain ? 0.2 : 0.3) * f], 0.012);
    if (!rain) for (let i = 0; i < 3; i++) { const a = t * (1.5 + i * 0.4) + i * 2.1; glowQuad(F.soft, x + Math.cos(a) * (0.35 + i * 0.12), 1.0 + Math.sin(a * 1.7) * 0.22 + i * 0.12, z0 + z + Math.sin(a) * 0.3, 0.028, [1, 0.95, 0.8, 0.8]); } }
}
// 下雨：門外的水花、雨絲（屋子裡不會下雨）
function hmSplash(hm, F) {
  const z1 = hm.floor.z1; if (hm.event !== 'rain' || z1 + 0.3 > R3.cam.z + 9.5) return; const Q = hm.splash || (hm.splash = []); hm.splashT = (hm.splashT || 0) - R3.dt; for (let i = 0; hm.splashT <= 0 && i < 6; i++) { hm.splashT += 0.045; Q.push({ x: R3.cam.x + rnd(-4.5, 4.5), z: z1 + rnd(0.2, 3.6), t: 0 }); }
  for (const s of Q) { s.t += R3.dt; const k = s.t / 0.35; if (k < 1) ringVerts(F.decalAdd, s.x, s.z, 0.04 + k * 0.16, 0.03, [0.7, 0.8, 1, 0.42 * (1 - k)]); } hm.splash = Q.filter(s => s.t < 0.35);
}
function hmRainOver(hm, g, W, H) {
  if (hm.event !== 'rain' || hm.card || hm.sc.mode !== 'zone' || lowK(hm) > 0.5 || (hm.D.floors && !hm.floor.yard) || hm.floor.z1 + 0.1 > GL3.camPos[2] - 0.6) return; const y0 = GL3.project(R3.cam.x, 0, hm.floor.z1 + 0.1)[1]; if (y0 > H - 6) return;
  const D = hm.rainD || (hm.rainD = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random(), s: rnd(0.7, 1.3) }))); g.save(); g.beginPath(); g.rect(0, y0, W, H - y0); g.clip(); g.strokeStyle = 'rgba(200,215,255,0.32)'; g.lineWidth = 1.2; g.beginPath();
  for (const d of D) { d.y += R3.dt * 1.6 * d.s; d.x -= R3.dt * 0.12 * d.s; if (d.y > 1.05) { d.y -= 1.1; d.x = Math.random() * 1.1; } const x = d.x * W, y = d.y * H; g.moveTo(x, y); g.lineTo(x - 4 * d.s, y + 16 * d.s); } g.stroke(); g.restore();
}
// 門墊、拖鞋、水溝蓋、掉在地上的花瓣（畫在地板上，左邊多兩格）
{
  const mat = (g, x, y, w, h, col, col2, s) => { g.fillStyle = 'rgba(14,10,20,0.4)'; CM.rr(g, x - w / 2 + 0.03, y - h / 2 + 0.05, w, h, 0.05); g.fill(); g.fillStyle = col; CM.rr(g, x - w / 2, y - h / 2, w, h, 0.05); g.fill(); g.strokeStyle = col2; g.lineWidth = 0.028; CM.rr(g, x - w / 2 + 0.05, y - h / 2 + 0.05, w - 0.1, h - 0.1, 0.03); g.stroke(); g.fillStyle = col2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${h * 0.44}px ${BOLD_FONT}`; g.fillText(s, x, y + 0.01); };
  const slip = (g, x, y, a, col) => { g.save(); g.translate(x, y); g.rotate(a); for (const q of [-0.09, 0.09]) { g.fillStyle = 'rgba(14,10,20,0.4)'; g.beginPath(); g.ellipse(q + 0.02, 0.03, 0.075, 0.17, 0, 0, 7); g.fill(); g.fillStyle = shade(col, 0.25); g.beginPath(); g.ellipse(q, 0, 0.07, 0.16, 0, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.ellipse(q, -0.05, 0.078, 0.09, 0, Math.PI, 0); g.fill(); } g.restore(); };
  const drain = (g, x, y) => { g.fillStyle = '#23242e'; CM.rr(g, x - 0.5, y - 0.2, 1, 0.4, 0.04); g.fill(); g.fillStyle = '#5b6070'; for (let i = 0; i < 9; i++) { CM.rr(g, x - 0.45 + i * 0.102, y - 0.15, 0.05, 0.3, 0.02); g.fill(); } };
  const petals = (g, w, h, R, n, cols) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(R() * cols.length)]; g.save(); g.translate(R() * w, 0.3 + R() * (h * 0.62)); g.rotate(R() * 6); g.beginPath(); g.ellipse(0, 0, 0.05 + R() * 0.025, 0.026 + R() * 0.012, 0, 0, 7); g.fill(); g.restore(); } };
  const fade = (g, w, h, a) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(10,8,20,0)'); q.addColorStop(0.5, `rgba(10,8,20,${a})`); q.addColorStop(1, 'rgba(10,8,20,0.88)'); g.fillStyle = q; g.fillRect(0, 0, w, h); };
  const pave = (g, w, h, seed, base, col, bw, bh) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const R = rng(seed); for (let y = 0, j = 0; y < h; y += bh, j++) for (let x = -(j % 2) * bw / 2; x < w; x += bw) { const c = shade(col, (R() - 0.5) * 0.16); g.fillStyle = c; g.fillRect(x + 0.02, y + 0.02, bw - 0.04, bh - 0.04); g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(x + 0.02, y + 0.02, bw - 0.04, 0.03); if (R() < 0.1) { g.strokeStyle = 'rgba(16,12,24,0.35)'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(x + bw * R(), y + 0.03); g.lineTo(x + bw * R(), y + bh * 0.5); g.lineTo(x + bw * R(), y + bh - 0.03); g.stroke(); } } return R; };
  HOMES.wang.art.yard = (g, w, h) => { const R = pave(g, w, h, 8, '#3d3a4a', '#534d60', 1, 0.5); mat(g, 3.35, 0.42, 1.12, 0.5, '#a63c3e', '#f0cf8e', '出入平安'); slip(g, 4.35, 0.42, 0.2, '#c0405a'); drain(g, 9.2, 1.5); petals(g, w, h, R, 34, ['#e08a9e', '#d06a86', '#f0b6c2']); fade(g, w, h, 0.12); };
  HOMES.lin.art.yard = (g, w, h) => { const R = pave(g, w, h, 5, '#3f434e', '#535967', 1.2, 0.6); mat(g, 7.4, 0.42, 1.12, 0.52, '#4b5b70', '#d6dde6', '汪！'); drain(g, 9.4, 1.6); for (let i = 0; i < 26; i++) { const x = R() * w, y = 0.1 + R() * 0.12; g.strokeStyle = ['#6f8f62', '#5c7d58', '#86a36c'][Math.floor(R() * 3)]; g.lineWidth = 0.022; g.beginPath(); g.moveTo(x, y + 0.12); g.quadraticCurveTo(x + 0.02, y, x + (R() - 0.5) * 0.14, y - 0.04); g.stroke(); } fade(g, w, h, 0.12); };
}
