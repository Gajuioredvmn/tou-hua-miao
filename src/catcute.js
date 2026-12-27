// ================= 賣萌特寫：換成骨架演員 =================
// 趴著喵、招財貓、歪頭、翻肚打滾、蹭腳——跟場景裡是同一隻貓、同一套動作，只是鏡頭拉近。
const CUTE_CV = {}, CUTE_RG = {};
function cuteCanvas(k) { // 96×64 的格子（四周多 2）
  const key = 'c' + Math.round(k * 10), W = Math.ceil(100 * k), H = Math.ceil(68 * k); let cv = CUTE_CV[key]; if (!cv || cv.width !== W) cv = CUTE_CV[key] = makeCanvas(W, H);
  const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(k, 0, 0, k, 2 * k, 2 * k); VXR.pad = 2; return [cv, g];
}
// 影子：照貓真正的樣子投到地上（身體、頭、四隻腳），離地越高越散、越淡；貓怎麼動影子就怎麼動。
let CUTE_SHADE = 0, CUTE_LIFT = 0;   // 要不要畫影子（深淺）、整隻貓現在離地多高
function catShade(g, J, a = 0.3, lift = 0, col = '24,8,36') {
  const fl = Math.max(0.3, Math.sin(J.th) * 1.02), B = [], put = (p, r, w = 1) => { const y = Math.max(0, p[1]) + lift, q = J.pj([p[0] + y * 0.08, 0, p[2]]); B.push([q[0], q[1] + lift, r * (1 + y * 0.012), w * clamp(1.15 - y / 44, 0.2, 1)]); };
  for (let i = 0; i < J.sp.length; i += 4) { const s = J.sp[i]; put(s.p, s.r * 1.02); } put(J.H, 4.7, 0.9); if (J.tail) for (let i = 1; i < J.tail.length; i++) put(J.tail[i][0], J.tail[i][1] * 0.95, 0.6);
  const lay = (L, k, al) => { g.fillStyle = `rgba(${col},${al})`; g.beginPath(); for (const [x, y, r] of L) { g.moveTo(x + r * k, y); g.ellipse(x, y, r * k, r * k * fl, 0, 0, TAU); } g.fill(); }, m = B.reduce((n, b) => n + b[3], 0) / B.length;
  lay(B, 1.3, a * 0.3 * m); lay(B, 1.08, a * 0.36 * m); lay(B, 0.82, a * 0.42 * m);
  const P = []; for (const L of J.legs) { const h = L.paw[1] - 0.9 + lift; if (h < 3) { const q = J.pj([L.paw[0], 0, L.paw[2]]); P.push([q[0], q[1] + 0.35 + lift, 2.5 * (1 - h * 0.12)]); } } if (P.length) { lay(P, 1.25, a * 0.45); lay(P, 0.9, a * 0.6); }
}
// 在舞台上走路：身體真的往前多少，腳就踩多少（不會在原地打滑）。快的時候變小跑、再快就用跑的。
// st 記住走到哪；x 現在在畫面哪裡、s 一個骨架單位幾個像素。回傳姿勢；幾乎沒在動就回傳 null（站好）。
const WALK_DIRECT = {}; for (const f of ['ax', 'ay', 'bx', 'by', 'dx', 'dy', 'ex', 'ey', 'az', 'bz', 'dz', 'ez', 'wa', 'wb', 'wd', 'we']) WALK_DIRECT[f] = 60; for (const f of ['py', 'cy', 'px', 'cx', 'arch', 'pz', 'cz', 'rp', 'rc', 'yp', 'yc', 'kp', 'np', 'ny']) WALK_DIRECT[f] = 34;
function stageWalk(st, t, x, s) {
  const dt = st.t === undefined ? 0 : t - st.t; if (dt < 0 || dt > 0.4 || st.x === undefined) { st.x = x; st.t = t; st.v = st.v || 0; st.ph = st.ph || 0; return st.v > 7 ? gaitWalk(st.ph) : null; } if (dt < 0.002) return st.g;
  const d = (x - st.x) / s, v = Math.min(260, Math.abs(d) / dt); st.x = x; st.t = t; st.v += (v - st.v) * Math.min(1, dt * 14); if (Math.abs(d) > 0.01) st.dir = d > 0 ? 1 : -1; if (st.v < 7) return st.g = null;
  const run = st.run = (st.run || 0) + ((st.v > 150 ? 1 : 0) - (st.run || 0)) * Math.min(1, dt * 9), tr = st.tr = (st.tr || 0) + ((st.v > 86 ? 1 : 0) - (st.tr || 0)) * Math.min(1, dt * 7), Lw = lerp(clamp(15 + st.v * 0.24, 12, 33), clamp(20 + st.v * 0.2, 30, 46), tr), Lr = clamp(RUN_L * (0.72 + 0.28 * st.v / 138), 40, 78), L = lerp(Lw, Lr, run); st.ph += Math.abs(d) / L;
  const W = gaitWalk(st.ph, 1, {}, { L: Lw, tr }); if (run < 0.02) return st.g = W; const Q = gaitRun(st.ph, Lr / RUN_L), G2 = {}; for (const k of CAT_KEYS) { const a = W[k] === undefined ? CAT_REST[k] : W[k]; G2[k] = lerp(a, Q[k] === undefined ? CAT_REST[k] : Q[k], run); } return st.g = G2;
}
function cuteCat(g, key, t, goal, psi, x, y, s, o = {}) {
  const coat = coatNow(), id = key + coat.key; let r = CUTE_RG[id], first = !r; if (!r) r = CUTE_RG[id] = new CatRig({ long: coat.long }); r.long = coat.long;
  const dt = first ? 9 : t - r.ct; r.ct = t;   // 第一次出場直接擺好姿勢（以前會從站著慢慢變過去）
  for (const q of CAT_KEYS) if (goal[q] === undefined) goal[q] = CAT_REST[q];
  if (dt < 0 || dt > 0.6) r.snap(goal, psi); else r.step(dt, goal, o.walk ? { k: o.k || 1.5, psi, moving: true, direct: WALK_DIRECT } : { k: o.k || 1.5, psi });
  const [J, q] = r.solve(); g.save(); g.translate(x, y); g.scale(s, s); if (CUTE_SHADE) catShade(g, J, CUTE_SHADE, CUTE_LIFT / s); drawCatRig(g, J, q, { coat, gear: gearNow(), det: 2, ink: 0.62 }); g.restore(); return J;
}
const cuteDrop = (g, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = TAB.out; g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(4, 0, 0, 3.6); g.quadraticCurveTo(-4, 0, 0, -5); g.fill(); g.fillStyle = '#9fd8ff'; g.beginPath(); g.moveTo(0, -3.4); g.quadraticCurveTo(2.6, 0, 0, 2.5); g.quadraticCurveTo(-2.6, 0, 0, -3.4); g.fill(); g.restore(); };
const cuteFace = (s, G2) => { // 心情 → 臉
  const fail = s.mood === 'fail', happy = s.mood === 'happy', open = s.open || 0; G2.mo = open * 0.95; if (open > 0.25) G2.hp = (G2.hp || 0) + open * 0.1;
  if (happy) { G2.eo = 0.02; G2.arc = 0.5; G2.smile = 1; } else if (fail) { G2.eo = 0.02; G2.arc = -0.35; G2.er = 1.1; G2.el = 1.1; G2.ef = 0.55; } else if (s.blink) { G2.eo = 0.02; G2.arc = 0.15; } else { G2.eo = 1.08; G2.lid = 0.06; G2.pu = 0.75; }
  return G2;
};
// ---------- 就算你還沒點，貓也一直在動：重心左右換、尾巴慢慢甩、偶爾轉頭看那個人 ----------
const catGlance = t => { const u = (t * 0.31) % 1; return u < 0.34 ? 1 : 0; };   // 1：轉過去看鄰居
const MEOW_UP = {};   // 坐起來多少
drawMeowArt2 = function (s, pen, k = 4) {
  const [cv, g] = cuteCanvas(k), t = s.t, v = s.v || 0, fail = s.mood === 'fail', happy = s.mood === 'happy', lv = fail ? 0 : 1, sw = Math.sin(t * 2.3) * lv, op = s.open || 0, gl = s.mood === 'play' && !s.blink && op < 0.2 ? catGlance(t) * lv : 0;
  if (v === 1) { // 招財貓：坐好，一隻手一直招（手腕會勾、身體跟著晃）
    const w = fail ? -0.9 : s.wave !== undefined ? s.wave : Math.sin(t * 9) * (happy ? 1.2 : 1), G2 = cuteFace(s, cposeQ('sit', { cam: 1 - gl * 0.45, np: 1.18 + op * 0.06, hr: w * 0.06 + sw * 0.05, bx: fail ? 7 : 5.8, by: fail ? 8 : 19.2 + w * 2.8, bz: fail ? -4 : -9.4 - w * 0.5, wb: fail ? 0 : 0.35 - w * 0.55, pf: 0.35, ax: 5.2, az: 1.6, ob: 1, cz: sw * 0.5 + w * 0.25, pz: sw * 0.25, rc: -sw * 0.04, yc: -w * 0.06, ny: sw * 0.05, ty: 0.85 + Math.sin(t * 1.7) * 0.5, tb: 0.5 + Math.max(0, Math.sin(t * 1.7 + 1)) * 0.25 }));
    if (happy) { G2.cy += Math.abs(Math.sin(t * 9)) * 0.7; } G2.gx = gl * 0.7; cuteCat(g, 'mk', t, G2, 1.42, 47, 61.5, 1.72, { k: 2.2 }); if (fail) cuteDrop(g, 65, 15, 1.1);
  } else if (v === 2) { // 歪頭：耳朵跟著轉、身體往前湊、偶爾抬一下手
    const a = s.tilt !== undefined ? s.tilt : 0.34, paw = lv * Math.max(0, Math.sin(((t * 0.36) % 1) * Math.PI * 4) * ((t * 0.36) % 1 < 0.25 ? 1 : 0)), G2 = cuteFace(s, cposeQ('sit', { cam: 1, np: 1.12, hr: -a * 1.15 - Math.sin(t * 2) * 0.04, hp: fail ? -0.2 : 0.05, ny: a * 0.22, cx: 2.4 + Math.abs(a) * 1.6 * lv, cz: a * 1.0, pz: sw * 0.3, rc: -a * 0.07, er: Math.max(0, a) * 0.5, el: Math.max(0, -a) * 0.5, ax: 5.4 + paw, ay: paw * 3.2, wa: paw * 0.9, ty: 0.85 + Math.sin(t * 1.8) * 0.45, tb: 0.5 + Math.max(0, Math.sin(t * 1.8 + 1)) * 0.3 })); if (!fail && !happy) { G2.pu = 1; G2.eo = s.blink ? 0.02 : 1.2; G2.lid = 0; }
    cuteCat(g, 'tl', t, G2, 1.32, 48, 74, 2.3); if (fail) cuteDrop(g, 74, 16, 1.1);
  } else { // 平常窩成一團；一開口就坐起來、胸口挺起來、頭往後仰瞇著眼睛唱，沒在叫了再慢慢窩回去（在牌上只抬頭叫）
    const U = MEOW_UP[CUTE_PRE] || (MEOW_UP[CUTE_PRE] = { v: 0, on: 0, t: -9 }), dt = t - U.t; U.t = t;
    if (dt < 0 || dt > 0.6) { U.v = op > 0.15 || happy ? 1 : 0; U.on = 0; } else { U.on = op > 0.15 ? 1.7 : U.on - dt; U.v += ((U.on > 0 || happy ? 1 : 0) - U.v) * Math.min(1, dt * (U.on > 0 || happy ? 10 : 2.6)); }
    const up = CUTE_PRE === 'cd' || fail ? 0 : smooth(U.v), sing = smooth(clamp(op * 1.25, 0, 1)), tr = Math.sin(t * 3.4) * lv * (1 - sing) * 0.9, tilt = s.tilt !== undefined ? -s.tilt : Math.sin(t * 2.4) * 0.1;
    const G2 = cuteFace(s, up < 0.45
      ? cposeQ('loaf', { cam: 1 - gl * 0.5, np: 1.0 + sing * 0.2, nl: 7.4 + sing * 1.0, hr: fail ? 0.12 : tilt, hp: fail ? -0.25 : sing * 0.26, cy: 5.7 + sing * 0.8 + (happy ? Math.abs(Math.sin(t * 7)) * 1.2 : 0), cz: sw * 0.45, rc: -sw * 0.05, yc: sw * 0.06, ny: sw * 0.08 })
      : cposeQ('sit', { cam: 1 - gl * 0.45 - sing * 0.12, np: 1.16 + sing * 0.16, nl: 7.4 + sing * 1.1, hr: tilt, hp: sing * 0.34, cx: 2.4 + sing * 0.5, cy: 14 + sing * 0.7 + (happy ? Math.abs(Math.sin(t * 7)) * 0.9 : 0), cz: sw * 0.45, pz: sw * 0.2, rc: -sw * 0.05, yc: sw * 0.05, ny: sw * 0.07, ay: Math.max(0, tr) * 1.5, by: Math.max(0, -tr) * 1.5, wa: -Math.max(0, tr) * 0.5, wb: -Math.max(0, -tr) * 0.5, ty: 0.85 + Math.sin(t * 1.6) * 0.45, flick: happy ? 1 : 0 }));
    if (!fail && !happy) { if (sing > 0.45) { G2.eo = 0.02; G2.arc = 0.3; } G2.er = G2.el = sing * 0.3; } G2.gx = gl * 0.8 + Math.sin(t * 1.3) * 0.3 * (1 - gl);
    cuteCat(g, 'lf', t, G2, 1.2, 46, 59.5, 2.4); if (fail) cuteDrop(g, 72, 14, 1.1);
  }
  return cv;
};
drawBellyArt2 = function (s, pen, k = 4) {
  const [cv, g] = cuteCanvas(k), t = s.t, v = s.v || 0, p = smooth(clamp(s.p, 0, 1)), over = Math.max(0, s.p - 1), fail = s.mood === 'fail', happy = s.mood === 'happy';
  const wig = fail ? 0 : s.wigAmp !== undefined ? Math.sin(t * 9) * s.wigAmp : p > 0.92 ? Math.sin(t * 8) * (happy ? 1 : 0.6) : 0, wag = fail ? 0 : s.wigAmp !== undefined ? Math.sin(t * 9 - 0.9) * s.wigAmp : p > 0.92 ? Math.sin(t * 8 - 0.9) * (happy ? 1 : 0.6) : 0, kn = s.knead !== undefined ? s.knead : v === 1 && p > 0.75 && !fail ? Math.sin(t * 12) : 0;
  // 躺著也不是死的：慢慢左右扭、手在空中踩、後腳伸一下、尾巴拍兩下
  const lz = fail || s.dead ? 0 : 1, a = Math.sin(t * 2.1) * lz, b2 = Math.sin(t * 2.1 - 0.8) * lz, kp = Math.sin(t * 4.2) * lz * (kn ? 0 : 1), ln = Math.max(0, Math.sin(t * 0.9)) * lz;
  // p：從側躺看你（0）翻到四腳朝天、倒著頭看你（1）；超過 1 就一路翻過去。屁股比肩膀慢半拍，身體會扭
  const kk = kn * 2.2 + kp * 0.9, rc = -1.38 - p * 1.37 - over * 1.45, rp = -1.38 - smooth(clamp(p * 1.2 - 0.2, 0, 1)) * 1.37 - over * 1.3, G2 = rollPose(rc + (wig * 0.24 + a * 0.12) * p, rp - (wag * 0.22 + b2 * 0.12) * p, {
    leg: { a: [wig * 0.6 + kp * 0.5, kk + wig * 0.8, 0], b: [-kp * 0.5, -kk - wig * 0.8, 0], d: [-ln * 2.4, wag * 0.8 + ln * 0.6, 0], e: [ln * 1.4, -wag * 0.8, 0] }, head: [wig * 0.1 * p, 0, (wig * 0.12 + b2 * 0.1) * p], q: { yc: -(wig * 0.24 + a * 0.12) * p, yp: (wag * 0.24 + b2 * 0.1) * p, arch: -0.4 * p + wig * 0.4, pz: 0, cz: 0, tb: 0.2 + Math.abs(wig) * 0.2, ty: Math.sin(t * 3.1) * 0.35 * lz } });
  const f = cuteFace(s, {}); G2.mo = f.mo || 0; for (const q of ['eo', 'arc', 'er', 'el', 'ef', 'lid', 'pu', 'smile']) if (f[q] !== undefined) G2[q] = f[q]; if (!fail && !happy) { G2.pu = lerp(0.7, 1, p); G2.eo = Math.floor(t * 2.2) % 7 === 3 ? 0.02 : 1.12; if (v === 2 && p > 0.85) G2.tg = 0.7; }
  if (s.dead || (fail && (over > 0 || s.dizzy))) { G2.xx = 1; G2.tg = s.dead ? 0.6 : 0; } G2.ob = 0; G2.oa = 0;
  cuteCat(g, 'bl', t, G2, 0.34, 44, 45, 1.72, { k: 1.9 }); if (fail) cuteDrop(g, 82, 14, 1.1); return cv;
};
// 真貓蹭人：低頭湊近→臉頰貼上去→一路往上往前推、頭歪過去→退半步換另一邊；腳跟著踩，尾巴翹直會抖。
// r 是玩家給的力道／方向（−1～1），沒有輸入的時候貓自己也會一直蹭。
function rubGoal(t, r, v, fail) {
  const T = 1.9, cy = (t / T) % 1, d = fail ? 0 : 1, pr = Math.sin(clamp((cy - 0.08) / 0.62, 0, 1) * Math.PI) * d, ro = clamp((cy - 0.12) / 0.5, 0, 1), rl = (ro * ro * (3 - 2 * ro) - 0.35) * pr, side = Math.floor(t / T) % 2 ? -1 : 1, push = v === 1 ? 1.9 : 1.1, fw = pr * 1.7 - 0.5 * d + r * push;
  return cposeQ('rub', { cx: 7.6 + fw, px: -8.8 + fw * 0.75, cz: side * pr * 0.9, pz: side * pr * 0.5, rc: side * pr * 0.12, rp: side * pr * 0.08, yc: side * pr * 0.2 + r * 0.1, yp: -side * pr * 0.14, hr: 0.16 + pr * 0.42 + r * 0.3, ny: 0.1 + r * 0.32 + rl * 0.34, np: 0.44 + rl * 0.5 + pr * 0.12, hp: -0.3 + rl * 0.75 + r * 0.14, arch: 1.7 + pr * 0.7, ax: 7.9 + fw * 0.8, bx: 7.5 + fw * 0.8, dx: -9.6 + fw * 0.8, ex: -8.8 + fw * 0.8, py: 14.4 + pr * 0.6, ty: r * 0.6 + side * pr * 0.35, tb: 1.4 + Math.sin(t * 33) * 0.04 * d, tk: 0.7 + pr * 0.35 });
}
drawRubArt2 = function (s, who, pen, k = 4) {
  const [cv, g] = cuteCanvas(k), t = s.t, v = s.v || 0, fail = s.mood === 'fail', L = LEGS[who] || LEGS.lin, lx = 71, r = fail ? 0 : (s.r || 0), ink = TAB.out;
  const box = (x, y, w, h, c, r2 = 2) => { g.fillStyle = ink; CM.rr(g, x - 1.2, y - 1.2, w + 2.4, h + 2.4, r2 + 1); g.fill(); g.fillStyle = c; CM.rr(g, x, y, w, h, r2); g.fill(); };
  const legs = () => { for (const dx of [11, 0]) { const x = lx + dx * 0.9, sh = dx ? -0.16 : 0; if (L.bare) { box(x, -6, 13, 17, L.pants); box(x + 1.5, 11, 10, 42, shade(L.skin, sh)); box(x + 0.5, 49, 12, 6, '#f2f2f2'); } else { box(x, -6, 13, 58, shade(L.pants, sh)); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x + 8, -4, 5, 54); } box(x - 3, 52.5, 18, 7, shade(L.shoe, sh), 3); } };
  const G2 = rubGoal(t, r, v, fail);
  if (fail) Object.assign(G2, cposeQ('crouch', { np: 0.1, hp: -0.35, ax: 13, dx: -12, ez: -5, dz: 5 })); const f = cuteFace(s, {}); if (fail) Object.assign(G2, f); else { G2.eo = 0.02; G2.arc = 0.42; G2.smile = 1; }
  if (v === 2 && !fail) { legs(); cuteCat(g, 'rb', t, G2, 0.2 + r * 0.25, 52 + r * 7, 60.5, 1.62); } else { legs(); cuteCat(g, 'rb', t, G2, 0.12, 35.5, 60, 1.72); }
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
gangLoaf = function (m, t, act) { const c = m.live || (m.live = Object.assign(new Cat(0, 0), { pose: 'loaf', dir: 'down', live: true, slot: 'shop', home: true })); c.play = m.greet82 && G.scene?.hello82?.mate === m ? Bond82.greetPose(m.greet82) : gangPose81(m.id, c.rig ? c.rig.t : 0); return ART.fix(toonGang(m, c)); };
drawGangFaces = function (root) { root.querySelectorAll('canvas.gang-face').forEach(cv => { const m = GANG.find(x => x.id === cv.dataset.gid); if (!m) return; const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); rigHead(g, cv.width / 2, cv.height * 0.62, 0, cv.width / 21, { coat: coatOf(m.pal), q: { pu: 0.7, lid: 0.12 } }); }); };
// 橘貓追尾巴：真的在轉圈
CharmCut.prototype.chaseImg = function () { const c = this.cc || (this.cc = Object.assign(new Cat(0, 0), { slot: 'chase' })); return toonOrange(Object.assign(c, { moving: true, running: true, dir: 'right', t: this.t + 0.001, spin: this.t * 8.5 })); };
