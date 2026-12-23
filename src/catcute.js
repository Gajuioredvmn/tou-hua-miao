// ================= 賣萌特寫：換成骨架演員 =================
// 趴著喵、招財貓、歪頭、翻肚打滾、蹭腳——跟場景裡是同一隻貓、同一套動作，只是鏡頭拉近。
const CUTE_CV = {}, CUTE_RG = {};
function cuteCanvas(k) { // 96×64 的格子（四周多 2）
  const key = 'c' + Math.round(k * 10), W = Math.ceil(100 * k), H = Math.ceil(68 * k); let cv = CUTE_CV[key]; if (!cv || cv.width !== W) cv = CUTE_CV[key] = makeCanvas(W, H);
  const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(k, 0, 0, k, 2 * k, 2 * k); VXR.pad = 2; return [cv, g];
}
function cuteCat(g, key, t, goal, psi, x, y, s, o = {}) {
  const coat = coatNow(), id = key + coat.key; let r = CUTE_RG[id], first = !r; if (!r) r = CUTE_RG[id] = new CatRig({ long: coat.long }); r.long = coat.long;
  const dt = first ? 9 : t - r.ct; r.ct = t;   // 第一次出場直接擺好姿勢（以前會從站著慢慢變過去）
  for (const q of CAT_KEYS) if (goal[q] === undefined) goal[q] = CAT_REST[q];
  if (dt < 0 || dt > 0.6) r.snap(goal, psi); else r.step(dt, goal, { k: o.k || 1.5, psi });
  const [J, q] = r.solve(); g.save(); g.translate(x, y); g.scale(s, s); drawCatRig(g, J, q, { coat, gear: gearNow(), det: 2, ink: 0.62 }); g.restore(); return J;
}
const cuteDrop = (g, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = TAB.out; g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(4, 0, 0, 3.6); g.quadraticCurveTo(-4, 0, 0, -5); g.fill(); g.fillStyle = '#9fd8ff'; g.beginPath(); g.moveTo(0, -3.4); g.quadraticCurveTo(2.6, 0, 0, 2.5); g.quadraticCurveTo(-2.6, 0, 0, -3.4); g.fill(); g.restore(); };
const cuteFace = (s, G2) => { // 心情 → 臉
  const fail = s.mood === 'fail', happy = s.mood === 'happy', open = s.open || 0; G2.mo = open * 0.95; if (open > 0.25) G2.hp = (G2.hp || 0) + open * 0.1;
  if (happy) { G2.eo = 0.02; G2.arc = 0.5; G2.smile = 1; } else if (fail) { G2.eo = 0.02; G2.arc = -0.35; G2.er = 1.1; G2.el = 1.1; G2.ef = 0.55; } else if (s.blink) { G2.eo = 0.02; G2.arc = 0.15; } else { G2.eo = 1.08; G2.lid = 0.06; G2.pu = 0.75; }
  return G2;
};
drawMeowArt2 = function (s, pen, k = 4) {
  const [cv, g] = cuteCanvas(k), t = s.t, v = s.v || 0, fail = s.mood === 'fail', happy = s.mood === 'happy';
  if (v === 1) { // 招財貓：坐好，一隻手一直招
    const w = fail ? -0.9 : s.wave !== undefined ? s.wave : Math.sin(t * 9) * (happy ? 1.2 : 1), G2 = cuteFace(s, cposeQ('sit', { cam: 1, np: 1.18, hr: w * 0.05, bx: fail ? 7 : 5.8, by: fail ? 8 : 19.2 + w * 2.8, bz: fail ? -4 : -9.4 - w * 0.5, pf: 0.35, ax: 5.2, az: 1.6, ob: 1 }));
    cuteCat(g, 'mk', t, G2, 1.42, 47, 61.5, 1.72, { k: 2.2 }); if (fail) cuteDrop(g, 65, 15, 1.1);
  } else if (v === 2) { // 歪頭、瞳孔放大
    const a = s.tilt !== undefined ? s.tilt : 0.34, G2 = cuteFace(s, cposeQ('sit', { cam: 1, np: 1.12, hr: -a * 1.15 - Math.sin(t * 2) * 0.03, hp: fail ? -0.2 : 0.05 })); if (!fail && !happy) { G2.pu = 1; G2.eo = s.blink ? 0.02 : 1.2; G2.lid = 0; }
    cuteCat(g, 'tl', t, G2, 1.32, 48, 74, 2.3); if (fail) cuteDrop(g, 74, 16, 1.1);
  } else { // 趴著喵
    const G2 = cuteFace(s, cposeQ('loaf', { cam: 1, np: 1.05, hr: fail ? 0.12 : s.tilt !== undefined ? -s.tilt : Math.sin(t * 2.4) * 0.08, hp: fail ? -0.25 : 0, look: undefined, tb: 0.3, flick: happy ? 1 : 0 })); delete G2.look; G2.gx = Math.sin(t * 1.3) * 0.4;
    cuteCat(g, 'lf', t, G2, 1.2, 46, 59.5, 2.4); if (fail) cuteDrop(g, 72, 14, 1.1);
  }
  return cv;
};
drawBellyArt2 = function (s, pen, k = 4) {
  const [cv, g] = cuteCanvas(k), t = s.t, v = s.v || 0, p = smooth(clamp(s.p, 0, 1)), over = Math.max(0, s.p - 1), fail = s.mood === 'fail', happy = s.mood === 'happy';
  const wig = fail ? 0 : s.wigAmp !== undefined ? Math.sin(t * 9) * s.wigAmp : p > 0.92 ? Math.sin(t * 8) * (happy ? 1 : 0.6) : 0, kn = s.knead !== undefined ? s.knead : v === 1 && p > 0.75 && !fail ? Math.sin(t * 12) : 0;
  const A = cposeQ('side', { cam: 0.8 }), B = cposeQ('belly', { rp: -2.55 - over * 1.1 + wig * 0.2, rc: -2.45 - over * 1.1 + wig * 0.26, hr: -2.35 + wig * 0.18 - over * 0.5, arch: -0.9 + wig * 0.5, ay: 11 + kn * 2.4 + wig, by: 9 - kn * 2.4 - wig, dy: 11.2 + wig * 0.8, ey: 7 - wig * 0.8, ax: 8.4 + wig * 0.6 }), G2 = {}; for (const q of CAT_KEYS) G2[q] = lerp(A[q], B[q], p);
  const f = cuteFace(s, {}); G2.mo = f.mo || 0; for (const q of ['eo', 'arc', 'er', 'el', 'ef', 'lid', 'pu', 'smile']) if (f[q] !== undefined) G2[q] = f[q]; if (!fail && !happy) { G2.pu = lerp(0.7, 1, p); G2.eo = Math.floor(t * 2.2) % 7 === 3 ? 0.02 : 1.12; if (v === 2 && p > 0.85) G2.tg = 0.7; }
  if (s.dead || (fail && (over > 0 || s.dizzy))) { G2.xx = 1; G2.tg = s.dead ? 0.6 : 0; } G2.ob = 0; G2.oa = 0;
  cuteCat(g, 'bl', t, G2, 0.34, 44, 45, 1.72, { k: 1.9 }); if (fail) cuteDrop(g, 82, 14, 1.1); return cv;
};
drawRubArt2 = function (s, who, pen, k = 4) {
  const [cv, g] = cuteCanvas(k), t = s.t, v = s.v || 0, fail = s.mood === 'fail', L = LEGS[who] || LEGS.lin, lx = 71, r = fail ? 0 : (s.r || 0), ink = TAB.out;
  const box = (x, y, w, h, c, r2 = 2) => { g.fillStyle = ink; CM.rr(g, x - 1.2, y - 1.2, w + 2.4, h + 2.4, r2 + 1); g.fill(); g.fillStyle = c; CM.rr(g, x, y, w, h, r2); g.fill(); };
  const legs = () => { for (const dx of [11, 0]) { const x = lx + dx * 0.9, sh = dx ? -0.16 : 0; if (L.bare) { box(x, -6, 13, 17, L.pants); box(x + 1.5, 11, 10, 42, shade(L.skin, sh)); box(x + 0.5, 49, 12, 6, '#f2f2f2'); } else { box(x, -6, 13, 58, shade(L.pants, sh)); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x + 8, -4, 5, 54); } box(x - 3, 52.5, 18, 7, shade(L.shoe, sh), 3); } };
  const push = v === 1 ? 1.9 : 1.1, G2 = cposeQ('rub', { cx: 7.6 + r * push, px: -8.8 + r * push * 0.7, hr: 0.42 + r * 0.3, ny: 0.1 + r * 0.32, hp: -0.12 + r * 0.14, ax: 7.9 + Math.max(0, r) * 1.6, bx: 7.9 + Math.max(0, -r) * 1.2, dx: -9.6 + Math.max(0, -r) * 1.4, ty: r * 0.6, flick: 1 });
  if (fail) Object.assign(G2, cposeQ('crouch', { np: 0.1, hp: -0.35, ax: 13, dx: -12, ez: -5, dz: 5 })); const f = cuteFace(s, {}); if (fail) Object.assign(G2, f); else { G2.eo = 0.02; G2.arc = 0.42; G2.smile = 1; }
  if (v === 2 && !fail) { legs(); cuteCat(g, 'rb', t, G2, 0.2 + r * 0.25, 52 + r * 7, 60.5, 1.62); } else { legs(); cuteCat(g, 'rb', t, G2, 0.12, 35.5 + r * 1.6, 60, 1.72); }
  if (v === 1 && r > 0.6 && !fail) { g.strokeStyle = ink; g.lineWidth = 1.5; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = -0.9 + i * 0.6; g.beginPath(); g.moveTo(70 + Math.cos(a) * 3, 24 + Math.sin(a) * 3); g.lineTo(70 + Math.cos(a) * 7.4, 24 + Math.sin(a) * 7.4); g.stroke(); } }
  if (fail) cuteDrop(g, 52, 24, 1.1); return cv;
};
drawMeowArt = (t, pen, k = 4) => drawMeowArt2({ t, v: 0, open: Math.max(pulse(t, 0.25, 0.8), pulse(t, 1.05, 1.6)), blink: t > 1.75 && t < 1.9 }, pen, k);
drawBellyArt = (t, pen, k = 4) => drawBellyArt2({ t, v: 0, p: t / 0.85, open: pulse(t, 1.35, 1.95) }, pen, k);
drawRubArt = (t, who, pen, k = 4) => drawRubArt2({ t, v: 0, r: Math.sin(t * 6.5) }, who, pen, k);
// ---------- 小頭像（小遊戲的游標、花喵幫名冊）：直接用同一顆頭 ----------
const HEAD_J = {};
function rigHead(g, x, y, rot, s, o = {}) {
  const coat = o.coat || coatNow(), q = Object.assign({}, CAT_REST, { cam: 1, np: 1.3 }, o.q), J = catSolve(q, o.psi === undefined ? 1.5 : o.psi, 0.12), c = J.hj(0, 1.2, 0);
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.translate(-c[0], -c[1]); g.lineJoin = 'round'; g.lineCap = 'round'; const old = RIG_INK; RIG_INK = o.ink || 0.95;
  let P = coat, H = o.gear ? rigGear(g, J, q, o.gear, P) : null; if (H && H.eye) P = Object.assign({}, P, { eye: H.eye, eyeD: H.eyeD });
  g.fillStyle = P.out; g.fill(headPath(J, q, RIG_INK)); for (const e of [-1, 1]) g.fill(earPath(J, earGeo(J, q, e), RIG_INK)); drawHeadRig(g, J, q, P, Object.assign({ det: 1 }, H || {})); drawWhiskers(g, J, q, P, 1); RIG_INK = old; g.restore();
}
const coatOf = pal => { const P = {}; for (const k of ['out', 'fur', 'furL', 'furD', 'stripe', 'cream', 'creamS', 'nose', 'noseD', 'eye', 'eyeD', 'ear', 'whisker']) P[k] = pal[k] || TAB0[k]; const id = P.fur + P.stripe + P.eye; return COATS.get(id) || (COATS.set(id, catCoat(P)), COATS.get(id)); };
cuteHead = function (c, x, y, rot, happy, s = 1, pal) {
  const coat = pal === ORANGE_HEAD ? coatOf(ORANGE_PAL) : pal ? coatOf(pal) : coatNow(), gear = pal === ORANGE_HEAD ? orangeGearFor(G.run) : pal ? null : gearNow();
  rigHead(c, x, y, rot, s * 2.15, { coat, gear, q: happy ? { eo: 0.02, arc: 0.5, smile: 1 } : { eo: 1.1, lid: 0.04, pu: 0.8 } });
};
// 花喵幫的店裡小弟：每隻有自己的骨架，各演各的
gangLoaf = function (m, t, act) { const c = m.live || (m.live = Object.assign(new Cat(0, 0), { pose: 'loaf', dir: 'down', live: true, slot: 'shop', home: true })); return ART.fix(toonGang(m, c)); };
drawGangFaces = function (root) { root.querySelectorAll('canvas.gang-face').forEach(cv => { const m = GANG.find(x => x.id === cv.dataset.gid); if (!m) return; const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); rigHead(g, cv.width / 2, cv.height * 0.62, 0, cv.width / 21, { coat: coatOf(m.pal), q: { pu: 0.7, lid: 0.12 } }); }); };
// 橘貓追尾巴：真的在轉圈
CharmCut.prototype.chaseImg = function () { const c = this.cc || (this.cc = Object.assign(new Cat(0, 0), { slot: 'chase' })); return toonOrange(Object.assign(c, { moving: true, running: true, dir: 'right', t: this.t + 0.001, spin: this.t * 8.5 })); };
