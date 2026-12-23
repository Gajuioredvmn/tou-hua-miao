// ================= 配件穿到骨架上 =================
// 所有升級配件和扭蛋衣服都掛在骨架的點上：頭怎麼轉、身體怎麼躺，配件就跟著走。
// Q：畫筆（跟 gear.js 的零件同一套介面），座標已經是畫面上的單位
function rigPen(g, ink) {
  const path = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); }, w = () => RIG_INK;
  return {
    ink,
    poly(pts, col) { g.lineJoin = 'round'; g.strokeStyle = ink; g.lineWidth = w() * 2; path(pts); g.closePath(); g.stroke(); g.fillStyle = col; g.fill(); },
    fill(pts, col) { path(pts); g.closePath(); g.fillStyle = col; g.fill(); },
    ellF(x, y, rx, ry, col, rot = 0) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.05, rx), Math.max(0.05, ry), rot, 0, 7); g.fill(); },
    ell(x, y, rx, ry, col, rot = 0) { this.ellF(x, y, rx + w(), ry + w(), ink, rot); this.ellF(x, y, rx, ry, col, rot); },
    line(pts, col, lw = 1) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = lw; if (pts.length > 2) curvePath(g, pts); else path(pts); g.stroke(); },
    curveO(pts, col, lw) { this.line(pts, ink, lw + w() * 2); this.line(pts, col, lw); },
  };
}
// 身體上的一圈（項圈、背帶）：只取看得到的那一段
function bodyRing(J, u, f0, f1, k = 1.04, lean = 0) {
  const out = []; let run = []; for (let i = 0; i <= 14; i++) { const t = i / 14, f = lerp(f0, f1, t), p = onBody(catBodyAt(J, u + lean * Math.cos(f)), f, k); if (p[2] > -0.06) run.push(p); else { if (run.length > 1) out.push(run); run = []; } } if (run.length > 1) out.push(run);
  return out.sort((a, b) => b.length - a.length)[0] || null;
}
// 頭上的一個立足點：回傳 [x, y]、把座標轉成「頭的上方就是上」；flat 0：不壓扁（帽子）、1：跟著轉向變窄（蝴蝶結）
function onHead(g, J, a, b, c, flat, fn) {
  const o = J.hj(a, b, c), u = J.hj(a, b + 1, c), r = J.hj(a + 1, b, c), ux = u[0] - o[0], uy = u[1] - o[1], l = Math.hypot(ux, uy) || 1, nx = -uy / l, ny = ux / l, rx = (r[0] - o[0]) * nx + (r[1] - o[1]) * ny, sx = lerp(Math.sign(rx || 1), rx, flat);
  g.save(); g.transform(nx * (Math.abs(sx) < 0.15 ? 0.15 * Math.sign(sx || 1) : sx), ny * (Math.abs(sx) < 0.15 ? 0.15 * Math.sign(sx || 1) : sx), -ux / l * lerp(1, l, 0.6), -uy / l * lerp(1, l, 0.6), o[0], o[1]); fn(); g.restore();
}
function headRing(J, b, r, cz = 0) { // 繞頭一圈（頭帶、頭燈的帶子）：看得到的那半圈
  const run = []; for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 4, x = Math.sin(a) * r * 1.12, z = Math.cos(a) * r + cz; run.push([J.hj(x, b, z), J.hn(x, 0.1, z) > -0.02]); }
  let best = [], cur = []; for (const [p, v] of run) { if (v) cur.push(p); else { if (cur.length > best.length) best = cur; cur = []; } } if (cur.length > best.length) best = cur; return best.length > 1 ? best.slice(0, 18) : null;
}
function rigGear(g, J, q, G, P) {
  const Q = rigPen(g, P.out), H = {}, lying = q.pf > 0.5 && q.th > 0.45, d = Math.PI / 180, fx = J.F[0], tv = V3.dot(J.T, J.V), cover = (e, f) => onBody(e, f, 1.05);
  if (!G) return null;
  if (G.socks) { const C = GEARC.sock[G.socks]; H.sock = near => ({ c: near ? C.c : C.d, toe: C.toe, boot: C.boot }); }
  if (G.glow) { const C = GEARC.glow[G.glow]; H.eye = C.eye; H.eyeD = C.eyeD; }
  const near = J.sp && catBodyAt(J, 0.5).B >= 0 ? 1 : -1;   // 靠鏡頭的是哪一側
  const capeOn = G.cape || G.capeO, cc = capeOn ? capeC(G) : 0, cd = capeOn ? capeD(G) : 0;
  const wing = (sd, col) => { const e = catBodyAt(J, 0.62), p = onBody(e, sd * 34 * d, 0.95), side = Math.abs(fx) > 0.5; if (side) gWing(Q, p[0], p[1], fx > 0 ? -1 : 1, 0.95, fx > 0 ? 0.35 : -0.35, col); else gWing(Q, p[0], p[1], (p[0] - e.x) < 0 ? -1 : 1, 0.95, 0, col); };
  const dorsal = catBodyAt(J, 0.5).A > -0.25;
  H.back = () => {
    if (capeOn && (tv > 0.66 || !dorsal) && !lying) { const a = onBody(catBodyAt(J, 0.8), 80 * d, 1.1), b = onBody(catBodyAt(J, 0.8), -80 * d, 1.1), e = J.pj([J.P[0] - J.F[0] * 2 + J.R[0] * 10.5, 1.4, J.P[2] - J.F[2] * 2 + J.R[2] * 10.5]), f = J.pj([J.P[0] - J.F[0] * 2 - J.R[0] * 10.5, 1.4, J.P[2] - J.F[2] * 2 - J.R[2] * 10.5]); Q.poly([a, e, f, b], cd === '#ffffff' ? '#a82430' : cc); }
    if (G.wings) { if (Math.abs(fx) > 0.5) wing(-near, '#e3ecf7'); else if (tv > 0) { wing(1, '#ffffff'); wing(-1, '#ffffff'); } }
    if (!dorsal && G.pack) { const p = cover(catBodyAt(J, 0.52), 0); gPack(Q, p[0], p[1], G.pack, 0.9); }
  };
  H.over = () => {
    if (capeOn && dorsal) {
      const wv = t => 1.5 - t * 0.38 + 0.07 * Math.sin(t * 9 + (q.breath || 0)); bodyBand(g, J, 0, t => wv(t) + 0.12, 0.02, 0.81, P.out, 1.2); bodyBand(g, J, 0, wv, 0.04, 0.79, cc, 1.14);
      for (const f of [-0.75, -0.25, 0.3, 0.8]) { const r = []; for (let i = 0; i <= 6; i++) { const p = onBody(catBodyAt(J, lerp(0.7, 0.07, i / 6)), f, 1.13); if (p[2] > 0.05) r.push(p); } if (r.length > 2) Q.line(r, cd, 0.7); }
    }
    if (G.pack) { const s = bodyRing(J, 0.66, -100 * d, 100 * d); if (s) Q.curveO(s, GEARC.pack[G.pack].d, 1.1); if (dorsal) { const p = onBody(catBodyAt(J, 0.5), 0, 1.28); gPack(Q, p[0], p[1] - 0.6, G.pack, 0.92); } }
    if (G.plank && dorsal) { const p = onBody(catBodyAt(J, 0.24), 0, 1.0); gPlank(Q, p[0], p[1], G.plank, 0.92); }
    if (G.wings && Math.abs(fx) > 0.5) wing(near, '#ffffff'); else if (G.wings && tv <= 0) { wing(1, '#ffffff'); wing(-1, '#ffffff'); }
    if (G.bag) {
      const B = GEARC.bag[G.bag], e = catBodyAt(J, 0.44); let p = onBody(e, near * 96 * d, 1.02);
      if (lying) { const w = J.pj([J.P[0] * 0.4 + J.C[0] * 0.6 + 0, 0, Math.max(J.P[2], J.C[2]) + 12.5]); p = [w[0], w[1]]; }
      else { if (Math.abs(fx) < 0.45) p[0] = e.x + (tv > 0 ? 1 : -1) * (e.r + 1.6); const s = bodyRing(J, 0.62, -30 * d, near * 118 * d, 1.05, -0.05); if (s) Q.curveO(s, B.d, 1.1); }
      gBag(Q, p[0], p[1] + (lying ? 0 : 4.4), G.bag, 0.78);
    }
  };
  // 脖子：領巾、項圈、小喇叭（在頭之前畫，頭會蓋住上半）
  H.neck = () => {
    if (G.scarf) {
      const C = GEARC.scarf[G.scarf], r = bodyRing(J, 0.85, 70 * d, 290 * d, 1.08), a = onBody(catBodyAt(J, 0.86), 125 * d, 1.1), b = onBody(catBodyAt(J, 0.86), 235 * d, 1.1), t = onBody(catBodyAt(J, G.collar ? 0.62 : 0.66), Math.PI, 1.14), v = onBody(catBodyAt(J, 0.76), Math.PI, 1);
      if (r) Q.curveO(r, C.c, 1.7);
      if (v[2] > -0.15) { Q.poly([a, b, t], C.c); if (C.lace) for (let i = 1; i <= 3; i++) for (const E of [a, b]) Q.ellF(lerp(E[0], t[0], i / 4), lerp(E[1], t[1], i / 4), 0.6, 0.6, C.lace); if (C.dots) for (const [m, n] of [[0.3, 0.3], [0.3, -0.3], [0.62, 0]]) Q.ellF(lerp((a[0] + b[0]) / 2, t[0], m) + (a[0] - b[0]) * n * 0.6, lerp((a[1] + b[1]) / 2, t[1], m) + (a[1] - b[1]) * n * 0.6, 0.62, 0.62, C.dots); }
      else { const k = onBody(catBodyAt(J, 0.84), 0, 1.1); Q.poly([[k[0] - 1.6, k[1]], [k[0] + 1.6, k[1]], [k[0] + 2.6, k[1] + 3.6], [k[0], k[1] + 2.4], [k[0] - 2.6, k[1] + 3.6]], C.c); }
    }
    if (G.collar) {
      const r = bodyRing(J, 0.885, -179 * d, 181 * d, 1.1) || [], col = collarCol(G); if (r.length > 1) Q.curveO(r, col, 1.5);
      const e = onBody(catBodyAt(J, 0.86), Math.PI, 1.2), br = G.collar >= 2 ? 1.75 : 1.35; if (e[2] > -0.35 && tv > -0.5) { Q.ell(e[0], e[1] + br * 0.6, br, br, '#ffd84d'); Q.line([[e[0] - br * 0.55, e[1] + br * 0.85], [e[0] + br * 0.55, e[1] + br * 0.85]], '#a8761a', 0.4); Q.ellF(e[0] - br * 0.35, e[1] + br * 0.25, br * 0.3, br * 0.3, '#fffbe0'); }
      if (G.collar >= 3) for (const f of [120, 150, 210, 240]) { const p = onBody(catBodyAt(J, 0.885), f * d, 1.12); if (p[2] > 0.1) Q.ellF(p[0], p[1], 0.42, 0.42, '#fff4c8'); }
    }
    if (G.charm) {
      const ids = G.charm.slice(1).split('').map(Number), n = ids.length; if (!G.collar) { const r = bodyRing(J, 0.885, -179 * d, 181 * d, 1.06); if (r) Q.line(r, '#c8a060', 0.5); }
      ids.forEach((k, i) => { const f = 180 + (n > 1 ? -74 + 148 * i / (n - 1) : 0), p = onBody(catBodyAt(J, 0.865), f * d, 1.16); if (p[2] > -0.05 && tv > -0.6) Q.ell(p[0], p[1] + 0.7, 0.72, 0.72, OBSTACLES[k].color); });
    }
    if (G.horn) { const p = onBody(catBodyAt(J, 0.74), 165 * d, 1.12); if (p[2] > -0.2) gHorn(Q, p[0], p[1], G.horn, 0.66, fx < -0.3 ? -1 : 1); }
  };
  // 眼罩：貼著眼睛一圈的布
  if (G.mask) H.mask = () => {
    const C = GEARC.mask[G.mask], top = [], bot = []; for (let i = -9; i <= 9; i++) { const a = i / 9 * 1.75, x = Math.sin(a) * 6.75, z = Math.cos(a) * 6.3 + 0.2, k = Math.abs(i) / 9; if (J.hn(Math.sin(a), 0, Math.cos(a)) < -0.12) continue; top.push(J.hj(x, 2.35 - k * 0.2 + (k > 0.2 && k < 0.6 ? 0.35 : 0) - (i === 0 ? 0.5 : 0), z)); bot.push(J.hj(x, -1.35 + (i === 0 ? 0.9 : 0) + k * 0.3, z)); }
    if (top.length > 2) { curvePath(g, top.concat(bot.slice().reverse()), true); g.fillStyle = C.c; g.fill(); if (C.trim) { Q.line(top, C.trim, 0.42); Q.line(bot, C.trim, 0.42); } }
  };
  H.maskTie = () => { if (!G.mask) return; const C = GEARC.mask[G.mask]; for (const s of [-1, 1]) if (J.hn(s, 0, -0.5) > 0.1) { const o = J.hj(s * 5.6, 0.6, -3.4), t = J.hj(s * 7.4, 2.2, -7.6), u = J.hj(s * 7.6, -1.8, -7.2); Q.poly([o, t, [lerp(t[0], u[0], 0.35), lerp(t[1], u[1], 0.35)]], C.c); Q.poly([o, u, [lerp(t[0], u[0], 0.7), lerp(t[1], u[1], 0.7)]], C.c); } };
  // 眼鏡：一片一片貼在眼睛的平面上
  if (G.glass) H.glass = () => {
    const id = G.glass; const L = [];
    for (const s of [-1, 1]) {
      if (id === 'mono' && s < 0) continue; const n = V3.norm([s * 0.42, 0.06, 1]), up = V3.norm(V3.add([0, 1, 0], n, -n[1])), rt = V3.cross(up, n), c = [s * 2.75, 0.35, 5.9]; if (J.hn(n[0], n[1], n[2]) < 0.08) continue;
      const o = J.hj(...c), a = J.hj(...V3.add(c, rt, 1)), b = J.hj(...V3.add(c, up, -1)); L.push(o); g.save(); g.transform(a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]);
      const r = 2.35, ring = (R, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); };
      if (id === 'round') { g.fillStyle = 'rgba(200,230,255,0.2)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); ring(r, P.out, 0.6); } else if (id === 'mono') { ring(r, '#e8b84a', 0.7); Q.line([[r * 0.7, r * 0.7], [r * 1.1, r * 2.6]], '#e8b84a', 0.35); }
      else if (id === 'sun') { Q.ellF(0, 0, r * 1.12, r * 0.95, P.out); Q.ellF(0, 0, r * 0.95, r * 0.78, '#2a2a3a'); Q.ellF(-r * 0.35, -r * 0.3, r * 0.3, r * 0.18, '#6a6a8a'); }
      else if (id === 'star') { Q.poly(star4Pts(0, 0, r * 1.3), '#ff8fd0'); } else { Q.ellF(-r * 0.45, -r * 0.25, r * 0.66, r * 0.66, '#ff4a7a'); Q.ellF(r * 0.45, -r * 0.25, r * 0.66, r * 0.66, '#ff4a7a'); Q.fill([[-r * 1.05, -r * 0.05], [r * 1.05, -r * 0.05], [0, r]], '#ff4a7a'); }
      g.restore();
    }
    if (L.length === 2) Q.line([[lerp(L[0][0], L[1][0], 0.42), lerp(L[0][1], L[1][1], 0.42)], [lerp(L[0][0], L[1][0], 0.58), lerp(L[0][1], L[1][1], 0.58)]], P.out, 0.5);
    for (const s of [-1, 1]) if (id !== 'mono' && J.hn(s, 0, 0) > 0.25) Q.line([J.hj(s * 4.6, 0.6, 4.6), J.hj(s * 6.6, 1.0, 0.2)], P.out, 0.5);
  };
  H.top = () => {
    H.maskTie();
    if (G.hat) { onHead(g, J, 0, 5.7, -0.4, 0, () => hatDraw(Q, 0, 0, 0.47, G.hat)); return; }
    if (G.hband) { const r = headRing(J, 3.5, 5.55, 0.2); if (r) Q.curveO(r, '#e8394d', 1.5); }
    if (G.lamp) { const r = headRing(J, 4.2, 5.0, 0.1); if (r) Q.curveO(r, '#3a3a4a', 1.2); if (J.hn(0, 0.2, 1) > 0.05) onHead(g, J, 0, 4.3, 5.2, 0.75, () => gLamp(Q, 0, 0, 0.75)); }
    if (G.phones) { const top = []; for (let i = 0; i <= 10; i++) { const a = (i / 10 - 0.5) * Math.PI; top.push(J.hj(Math.sin(a) * 6.9, Math.cos(a) * 7.0 + 0.2, -0.6)); } Q.curveO(top, '#4a4a5a', 1.0); for (const s of [-1, 1]) if (J.hn(s, 0, 0.1) > 0.05) { const w = Math.max(0.35, J.hn(s, 0, 0)); onHead(g, J, s * 6.7, 0.2, -0.3, 0, () => Q.ell(0, 0, 2.0 * w + 0.4, 2.3, '#7ad3ff')); } }
    if (G.ahoge) onHead(g, J, 0, 6.0, 0.6, 0.4, () => { const pts = [[0.2, 0.6], [1.2, -2.6], [-0.2, -4.6], [-1.6, -3.7]]; Q.line(pts, P.out, 2.3); Q.line(pts, P.fur, 1.2); });
    if (G.band && J.hn(0.62, 0.55, 0.75) > 0.1) onHead(g, J, 3.5, 3.5, 4.4, 0.9, () => { for (const r of [0.6, -0.6]) { g.save(); g.rotate(r); Q.poly([[-2.1, -0.7], [2.1, -0.7], [2.1, 0.7], [-2.1, 0.7]], '#f2cfa2'); g.restore(); } });
    if (G.bow >= 3) {
      const L = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, x = Math.sin(a) * 6.0, z = Math.cos(a) * 5.2; if (J.hn(x, 1.5, z) < -0.02) continue; const p = J.hj(x, 4.6, z * 0.95); L.push([p[0], p[1], p[2], i]); }
      L.sort((a, b) => a[2] - b[2]); for (const [x, y] of L) { Q.ell(x - 1.3, y + 0.6, 1.3, 0.7, '#5aa652', 0.5); Q.ell(x + 1.3, y + 0.6, 1.3, 0.7, '#5aa652', -0.5); } for (const [x, y, z, i] of L) gFlower(Q, x, y, 1.6, GEARC.crown[i % 7]);
      if (G.bow >= 4) onHead(g, J, 0, 6.4, 0, 0, () => gCrown(Q, 0, 0, 0.56));
    } else if (G.bow && J.hn(-0.5, 0.7, 0.2) > -0.25) {
      const C = GEARC.bow[G.bow], k = C.s * 0.76; onHead(g, J, -4.4, 5.7, 1.2, 0.55, () => { Q.poly([[-0.3, 0], [-1.9 * k, 3.1 * k], [-0.4 * k, 2.8 * k]], C.d); Q.poly([[0.3, 0], [1.7 * k, 3.0 * k], [0.4 * k, 2.8 * k]], C.d); for (const s of [-1, 1]) Q.ell(s * 2.6 * k, -0.45 * k, 2.6 * k, 1.8 * k, C.c, s * 0.35); if (C.dots) for (const s of [-1, 1]) for (const [u, v] of [[3.3, -0.9], [2.1, 0.5]]) Q.ellF(s * u * k, v * k, 0.42, 0.42, C.dots); Q.ell(0, 0, 1.1 * k, 1.1 * k, C.c); });
    }
    if (G.flower && J.hn(0.7, 0.6, 0.35) > -0.2) { const C = GEARC.flower[G.flower]; onHead(g, J, 5.0, G.bow >= 3 ? 2.8 : 5.0, 1.8, 0.35, () => G.flower >= 2 ? gHibiscus(Q, 0, 0, 1.95 * C.s, C.c) : gFlower(Q, 0, 0, 1.75 * C.s, C.c, C.ctr)); }
  };
  H.tail = (x, y) => { if (G.moon) gMoon(Q, x, y, G.moon, 0.95, q.tb < 0.6 || lying); };
  return H;
}
