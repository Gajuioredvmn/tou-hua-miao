// ================= 人的骨架：同一個長相，會連續地動 =================
// 以前的人是正面、側面、背面幾張圖換來換去；現在是一副骨架：重心、腰、肩膀、兩隻手（手肘自己彎）、兩隻腳、
// 頭（轉、點、歪）、眉毛眼睛嘴巴、馬尾，全部都是連續的。長相（頭身比例、髮型、衣服顏色）照原本的 PEOPLE。
// 座標跟貓一樣：x 往前、y 往上、z 往自己的右邊；psi 是面對的方向（0 右、90° 朝鏡頭、180° 左、-90° 背對）。
const HR = 9.6;   // 頭的半徑
const MAN_REST = {
  px: 0, py: 0, pz: 0, ln: 0.02, sd: 0, tw: 0, sh: 0, br: 0,
  hy: 0, hp: 0, hr: 0, cam: 0.22, nk: 0,
  lf: 1.0, lu: 15.4, lr: -9.4, rf: 1.0, ru: 15.4, rr: 9.4, le: 0.35, re: 0.35, lo: 0, ro: 0,
  lx: 0, ly: 0, lz: -3.3, rx: 0, ry: 0, rz: 3.3,
  eo: 1, es: 1, arc: 0.2, gx: 0, gy: 0, bi: 0, bo: 0, bv: 0, mw: 1.6, mc: 1.0, mo: 0, mg: 0, mx: 0, wv: 0, bl: 0,
  tear: 0, sweat: 0, vein: 0, star: 0, heart: 0, wide: 0, wet: 0, dots: 0, th: 0.16, tailx: 0, taily: 0, tailz: 0,
};
const MAN_KEYS = Object.keys(MAN_REST);
function manSolve(q, S, psi, th) {
  const cs = Math.cos(psi), sn = Math.sin(psi), F = [cs, 0, sn], R = [-sn, 0, cs], J = { F, R, V: [0, Math.sin(th), Math.cos(th)], th };
  J.pj = p => [p[0], -(p[1] * Math.cos(th) - p[2] * Math.sin(th)), p[1] * Math.sin(th) + p[2] * Math.cos(th)];
  const hunch = S.hairStyle === 'bald' ? 1 : 0, W = (x, y, z) => [F[0] * x + R[0] * z, y, F[2] * x + R[2] * z];
  const P = W(q.px, 15 + q.py, q.pz), ln = q.ln + hunch * 0.05, up = V3.norm(V3.add(V3.add([0, Math.cos(ln) * Math.cos(q.sd), 0], F, Math.sin(ln)), R, Math.sin(q.sd)));
  // 上半身的左右（可以轉腰）
  const ta = psi + q.tw, Rt = [-Math.sin(ta), 0, Math.cos(ta)], Ft = [Math.cos(ta), 0, Math.sin(ta)];
  J.up = up; J.P = P; J.Rt = V3.norm(V3.add(Rt, up, -V3.dot(Rt, up))); J.Ft = V3.cross(up, J.Rt); if (V3.dot(J.Ft, Ft) < 0) J.Ft = V3.mul(J.Ft, -1);
  J.t = (f, u, r) => [P[0] + J.Ft[0] * f + up[0] * u + J.Rt[0] * r, P[1] + J.Ft[1] * f + up[1] * u + J.Rt[1] * r, P[2] + J.Ft[2] * f + up[2] * u + J.Rt[2] * r];   // 身體座標（從腰算起）
  J.tj = (f, u, r) => J.pj(J.t(f, u, r)); J.tn = (f, u, r) => V3.dot(V3.norm(V3.add(V3.add(V3.mul(J.Ft, f), up, u), J.Rt, r)), J.V);
  const sh = 14.3 + q.sh * 1.6 + q.br * 0.16 - hunch * 0.4;
  J.sh = sh;
  const arm = (sd, f, u, r, el) => {
    const s = J.t(0, sh, sd * 7.7), h = J.t(f, u - 15, r), D0 = V3.len(V3.sub(h, s)), L = clamp(D0 / 2 + 0.06, 7.1, 9.0), pole = V3.norm(V3.add(V3.add(V3.mul(up, -1), J.Ft, -0.55), J.Rt, sd * (0.25 + el * 1.3))), e = ikJoint(s, h, L, L, pole);
    let d = V3.sub(h, s); const D = V3.len(d); const hand = D > L * 2 ? V3.add(s, d, L * 2 / D) : h; return { sd, s, e, h: hand, z: J.pj(V3.mix(e, hand, 0.6))[2] - J.pj(J.t(0, 8, 0))[2] };
  };
  J.arms = [arm(-1, q.lf, q.lu, q.lr, q.le), arm(1, q.rf, q.ru, q.rr, q.re)];
  const leg = (sd, x, y, z) => { const h = V3.add(P, R, sd * 3.3), f = W(x, 1.9 + y, z), kn = ikJoint(h, f, 6.75, 6.55, V3.add(F, R, sd * 0.15)); return { sd, h: V3.add(h, [0, 1, 0], 0.2), k: kn, f, z: V3.dot(V3.mul(R, sd), J.V) + (x * F[2]) * 0.1 }; };
  J.legs = [leg(-1, q.lx, q.ly, q.lz), leg(1, q.rx, q.ry, q.rz)];
  // 頭：接在脖子上，往鏡頭轉一點
  const rel = clamp(wrapA(Math.PI / 2 - psi), -1.7, 1.7), yaw = psi + q.hy + (rel - q.hy) * q.cam, hp = q.hp - ln * 0.5, N = J.t(0.2, sh + 1.4, 0);
  const f0 = [Math.cos(yaw) * Math.cos(hp), Math.sin(hp), Math.sin(yaw) * Math.cos(hp)], r0 = [-Math.sin(yaw), 0, Math.cos(yaw)], u0 = V3.cross(r0, f0);
  J.hf = f0; J.hs = V3.add(V3.mul(r0, Math.cos(q.hr)), u0, Math.sin(q.hr)); J.hu = V3.add(V3.mul(u0, Math.cos(q.hr)), r0, -Math.sin(q.hr));
  const H = V3.add(V3.add(V3.add(N, up, 5.2 + q.nk), J.hu, 5.2), J.hf, 0.5); J.H = H; J.N = N;
  J.h = (a, b, c) => [H[0] + J.hs[0] * a + J.hu[0] * b + J.hf[0] * c, H[1] + J.hs[1] * a + J.hu[1] * b + J.hf[1] * c, H[2] + J.hs[2] * a + J.hu[2] * b + J.hf[2] * c];
  J.hj = (a, b, c) => J.pj(J.h(a, b, c)); J.hn = (a, b, c) => V3.dot(V3.norm(V3.add(V3.add(V3.mul(J.hs, a), J.hu, b), J.hf, c)), J.V);
  return J;
}
const _ell = (g, x, y, rx, ry, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0.05, rx), Math.max(0.05, ry), r, 0, 7); g.fill(); };
function limb2(g, a, b, wa, wb, col, ink, I) { const p = [[a[0], a[1], wa / 2], [b[0], b[1], wb / 2]]; if (ink) { g.fillStyle = ink; g.fill(tubePath(p, I)); } if (col) { g.fillStyle = col; g.fill(tubePath(p)); } }
// 貼在身體正面／背面的一塊布：點是 [左右 -1~1, 高度]，照身體的弧度包過去
function manCloth(g, J, pts, col, ink, I, back) {
  const q = pts.map(([x, u]) => { const a = clamp(x, -1, 1), [hw, hd] = manGirth(u); return J.tj((back ? -1 : 1) * hd * Math.sqrt(Math.max(0, 1 - a * a)), u, a * hw); });
  g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.lineJoin = 'round'; if (ink) { g.strokeStyle = ink; g.lineWidth = I * 2; g.stroke(); } if (col) { g.fillStyle = col; g.fill(); }
}
const manGirth = u => { const t = clamp((u + 1) / 16, 0, 1); return [lerp(8.3, 7.7, t), lerp(5.9, 5.3, t)]; };   // 這個高度的半寬、半厚
function manLine(g, J, pts, col, w, back) { const L = []; for (const [x, u] of pts) { const [hw, hd] = manGirth(u), a = clamp(x, -1, 1), f = (back ? -1 : 1) * hd * Math.sqrt(1 - a * a); if (J.tn(f, 0, a * hw) > 0) L.push(J.tj(f, u, a * hw)); } if (L.length > 1) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; curvePath(g, L); g.stroke(); } }

// ---------- 頭髮：頭上「髮線」以上的一整片，轉頭會跟著轉 ----------
const HLINE = {
  short: [[-180, -36], [-125, -32], [-98, -14], [-80, -5], [-60, 14], [-30, 30], [10, 40], [36, 31], [58, 20], [80, -5], [98, -14], [125, -32], [180, -36]],
  slick: [[-180, -34], [-125, -30], [-98, -12], [-80, 0], [-58, 26], [-28, 42], [0, 36], [28, 44], [58, 28], [80, 0], [98, -12], [125, -30], [180, -34]],
  pony: [[-180, -32], [-130, -28], [-104, -26], [-88, -24], [-62, 8], [-32, 38], [0, 24], [30, 40], [60, 10], [88, -24], [104, -26], [130, -28], [180, -32]],
  perm: [[-180, -30], [-130, -26], [-100, -16], [-80, -4], [-52, 26], [-20, 46], [20, 46], [52, 26], [80, -4], [100, -16], [130, -26], [180, -30]],
  capHair: [[-180, -30], [-130, -28], [-100, -20], [-78, -8], [-66, 12], [0, 16], [66, 12], [78, -8], [100, -20], [130, -28], [180, -30]],
  cap: [[-180, 8], [-90, 12], [0, 17], [90, 12], [180, 8]],
};
const _hl = {};
function hairLineOf(k) { if (_hl[k]) return _hl[k]; const P = HLINE[k], out = []; for (let a = -180; a <= 180; a += 7.5) { let i = 0; while (i < P.length - 2 && P[i + 1][0] < a) i++; const [x0, y0] = P[i], [x1, y1] = P[i + 1], t = clamp((a - x0) / (x1 - x0), 0, 1); out.push([a * D2R, lerp(y0, y1, t * t * (3 - 2 * t)) * D2R]); } return _hl[k] = out; }
const headDir = (a, b) => [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
function hairPath(J, kind, r, lift = 0) {
  // 從畫面左邊的輪廓開始，沿著看得到的髮線走到右邊，再從頭頂繞回來
  const L = hairLineOf(kind), n = L.length - 1, c = J.hj(0, 0, 0), vis = []; const H = [];
  for (let i = 0; i < n; i++) { const d = headDir(L[i][0], L[i][1] + lift), v = J.hn(d[0], d[1], d[2]); H.push([d, v]); }
  let st = -1; for (let i = 0; i < n; i++) if (H[i][1] > 0 && H[(i - 1 + n) % n][1] <= 0) { st = i; break; } if (st < 0) st = 0;
  for (let k = 0; k < n; k++) { const h = H[(st + k) % n]; if (h[1] <= 0) break; const p = J.hj(h[0][0] * r, h[0][1] * r, h[0][2] * r); vis.push([p[0], p[1]]); }
  if (vis.length < 2) return null; const e = k => { const d = V3.sub([vis[k][0], vis[k][1], 0], [c[0], c[1], 0]); return Math.atan2(d[1], d[0]); }; let a0 = e(vis.length - 1), a1 = e(0);
  const P = new Path2D(); P.moveTo(vis[0][0], vis[0][1]); for (let i = 0; i < vis.length - 1; i++) { const a = vis[Math.max(0, i - 1)], b = vis[i], d = vis[i + 1], f = vis[Math.min(vis.length - 1, i + 2)]; P.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (f[0] - b[0]) / 6, d[1] - (f[1] - b[1]) / 6, d[0], d[1]); }
  // 頭頂那一側：頭往哪邊倒，上面就在哪邊
  const u = J.hj(0, 1, 0), ua = Math.atan2(u[1] - c[1], u[0] - c[0]); let cw = false; { let d = a0; const span = (x, y, dir) => { let s = dir > 0 ? y - x : x - y; while (s < 0) s += Math.PI * 2; return s % (Math.PI * 2); }; cw = span(a0, ua, 1) <= span(a0, a1, 1); }
  P.arc(c[0], c[1], r, a0, a1, !cw); P.closePath(); return P;
}

// ---------- 畫人 ----------
function drawMan(g, J, q, S, o = {}) {
  const ink = CM.ink, I = o.ink || 0.95, det = o.det || 1, view = V3.dot(J.Ft, J.V), sd = -0.18, dark = c => shade(c, -0.2), night = o.night; g.lineJoin = 'round'; g.lineCap = 'round';
  const kid = S.kid || 1;
  // 腿
  const legs = J.legs.slice().sort((a, b) => a.z - b.z), tank = S.clothes === 'tank';
  legs.forEach((L, i) => {
    const near = i === 1 || Math.abs(J.F[2]) > 0.8, pc = near ? S.pants : dark(S.pants), sk = near ? S.skin : dark(S.skin), h = J.pj(L.h), k = J.pj(L.k), f = J.pj(L.f), toe = J.pj(V3.add(L.f, J.F, 1.7)), sh = S.slippers ? '#3f6fd0' : near ? S.shoes : dark(S.shoes);
    const leg = [[h[0], h[1], 2.8], [k[0], k[1], 2.6], [f[0], f[1], tank ? 1.9 : 2.4]]; g.fillStyle = ink; g.fill(tubePath(leg, I)); const sp = [[f[0] - (toe[0] - f[0]) * 0.3, f[1] + 0.2, 1.75], [toe[0], toe[1] + 0.35, 1.95]]; if (S.slippers) { g.fill(tubePath([[sp[0][0], sp[0][1] + 0.6, 1.2], [sp[1][0], sp[1][1] + 0.5, 1.5]], I)); }
    if (tank) { limb2(g, k, f, 4.0, 3.6, sk); limb2(g, h, k, 6.0, 5.8, pc); } else { g.fillStyle = pc; g.fill(tubePath(leg)); }
    g.fillStyle = ink; g.fill(tubePath(sp, I)); g.fillStyle = sh; g.fill(tubePath(sp)); if (S.slippers) _ell(g, toe[0], toe[1] - 0.4, 1.9, 0.6, '#ffffff'); else if (det > 1) { g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(toe[0] - 0.4, toe[1] - 0.5, 1.0, 0.5, 0, 0, 7); g.fill(); }
  });
  // 手臂
  const shirtD = shade(S.shirt, -0.18), skinD = shade(S.skin, -0.12), cuff = S.clothes === 'suit';
  const armDraw = A => {
    const far = A.z < -1.5, s = J.pj(A.s), e = J.pj(A.e), h = J.pj(A.h), sl = tank ? (far ? skinD : S.skin) : far ? shirtD : S.shirt, fo = cuff ? sl : far ? skinD : S.skin, hc = S.gloves ? '#f4f4f0' : far ? skinD : S.skin;
    const m = [lerp(s[0], e[0], 1), lerp(s[1], e[1], 1)], P = softJoints([[s[0], s[1], 2.35], [e[0], e[1], 2.05], [h[0], h[1], 1.7]], 5); g.fillStyle = ink; g.fill(tubePath(P, I)); g.beginPath(); g.ellipse(h[0], h[1], 2.15 + I, 2.15 + I, 0, 0, 7); g.fill();
    g.fillStyle = fo; g.fill(tubePath(P)); const cut = tank ? 0 : cuff ? 9 : 6; if (cut) { g.fillStyle = sl; g.fill(tubePath(P.slice(0, cut))); if (!cuff) { const c = P[cut - 1], b = P[cut - 2], dx = c[0] - b[0], dy = c[1] - b[1], l = Math.hypot(dx, dy) || 1; g.strokeStyle = hexA(shade(S.shirt, -0.35), 0.8); g.lineWidth = 0.7; g.beginPath(); g.moveTo(c[0] - dy / l * 2.0 + dx / l * 1.6, c[1] + dx / l * 2.0 + dy / l * 1.6); g.lineTo(c[0] + dy / l * 2.0 + dx / l * 1.6, c[1] - dx / l * 2.0 + dy / l * 1.6); g.stroke(); } }
    if (cuff) { const a = P[8], b = P[9]; limb2(g, a, b, 3.9, 3.9, '#ffffff'); }
    _ell(g, h[0], h[1], 2.15, 2.15, hc);
    // 手指：伸食指、比讚、張開
    const fk = A.sd > 0 ? o.handR : o.handL; if (fk === 'point' || fk === 'open') { const dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; const fs = fk === 'point' ? [0] : [-0.55, 0, 0.55]; for (const a of fs) { const c = Math.cos(a), s2 = Math.sin(a), vx = ux * c - uy * s2, vy = ux * s2 + uy * c, L2 = fk === 'point' ? 4.6 : 3.3; limb2(g, [h[0] + vx, h[1] + vy], [h[0] + vx * L2, h[1] + vy * L2], 1.6, 1.4, hc, ink, I * 0.8); } _ell(g, h[0], h[1], 2.05, 2.05, hc); }
    if (o.item && o.item.hand === A.sd) o.item.draw(g, h, e, far);
  };
  if (o.only) { armDraw(J.arms[o.only === 'L' ? 0 : 1]); return; }
  const early = J.arms.filter(A => A.z < -0.6), rest = J.arms.filter(A => A.z >= -0.6), over = rest.filter(A => (A.sd > 0 ? q.ro : q.lo) > 0.5), mid = rest.filter(A => !over.includes(A));
  if (S.hairStyle === 'pony' && view > -0.2) ponyTail(g, J, q, S, I);
  early.sort((a, b) => a.z - b.z).forEach(armDraw);
  // 脖子
  const n0 = J.tj(0, J.sh - 1, 0), n1 = J.hj(0, -6, -0.6);
  // 身體：橢圓柱，轉身的時候寬度會變
  const wAt = u => { const [hw, hd] = manGirth(u), a = V3.dot(J.Rt, [1, 0, 0]), b = V3.dot(J.Ft, [1, 0, 0]); return Math.hypot(hw * a, hd * b); }, body = e => { const P = new Path2D(), T = J.tj(0, J.sh + 1.2, 0), M = J.tj(0, 7, 0), B = J.tj(0, -1.6, 0), t = wAt(14) + e, m = wAt(7) + e * 1.0 + q.br * 0.12, b = wAt(-1) + e, lx = J.up[0]; P.moveTo(T[0] - t + 2.4, T[1] - e); P.lineTo(T[0] + t - 2.4, T[1] - e); P.quadraticCurveTo(T[0] + t, T[1] - e, T[0] + t, T[1] + 2.6); P.quadraticCurveTo(M[0] + m, M[1], B[0] + b, B[1]); P.quadraticCurveTo(B[0], B[1] + 1.4 + e * 2, B[0] - b, B[1]); P.quadraticCurveTo(M[0] - m, M[1], T[0] - t, T[1] + 2.6); P.quadraticCurveTo(T[0] - t, T[1] - e, T[0] - t + 2.4, T[1] - e); P.closePath(); return P; };
  g.fillStyle = ink; g.fill(body(I)); limb2(g, n0, n1, 5.4, 5.0, null, ink, I); g.fillStyle = S.skin; g.fill(tubePath([[n0[0], n0[1], 2.6], [n1[0], n1[1], 2.4]]));
  const bp = body(0), col = tank ? S.skin : S.shirt; g.fillStyle = col; g.fill(bp); g.save(); g.clip(bp);
  { const a = J.tj(0, 14, 0), k = J.R[0] > 0 ? 1 : -1, gr = g.createLinearGradient(a[0] - 9, 0, a[0] + 9, 0); gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(0.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, hexA('#2a1030', 0.24)); 
    if (tank) { manCloth(g, J, [[-0.62, 15.2], [-0.42, 16.2], [-0.3, 12.6], [0.3, 12.6], [0.42, 16.2], [0.62, 15.2], [0.98, 9], [1, -2.6], [-1, -2.6], [-0.98, 9]], S.shirt, null, I, view < 0); }
    g.fillStyle = gr; g.fill(bp); }
  if (S.clothes === 'vest') { for (const b of [0, 1]) { if ((view < 0) !== !!b) continue; manCloth(g, J, b ? [[-1, 15], [1, 15], [1, -3], [-1, -3]] : [[-1, 15], [-0.24, 16], [-0.3, -3], [-1, -3]], '#ff8a2a', null, I, b); if (!b) manCloth(g, J, [[1, 15], [0.24, 16], [0.3, -3], [1, -3]], '#ff8a2a', null, I); for (const u of [3.4, 0.8]) manLine(g, J, b ? [[-1, u], [-0.5, u], [0, u], [0.5, u], [1, u]] : [[-1, u], [-0.7, u], [-0.34, u]], S.extra, 1.6, b); if (!b) for (const u of [3.4, 0.8]) manLine(g, J, [[0.34, u], [0.7, u], [1, u]], S.extra, 1.6); } }
  if (view > -0.35) {
    if (S.clothes === 'suit') { manCloth(g, J, [[-0.36, 16.4], [0.36, 16.4], [0, 8.4]], '#ffffff'); if (!S.bow) manCloth(g, J, [[-0.12, 14.4], [0.12, 14.4], [0.17, 8], [0, 6.2], [-0.17, 8]], '#d63a4a'); manLine(g, J, [[-0.36, 16.2], [-0.18, 12], [0, 8.4]], ink, 0.8); manLine(g, J, [[0.36, 16.2], [0.18, 12], [0, 8.4]], ink, 0.8); if (det > 1) for (const u of [4.6, 1.4]) { const p = J.tj(5.6, u, 0); _ell(g, p[0], p[1], 0.5, 0.5, shade(S.shirt, 0.25)); } }
    if (S.clothes === 'polo') { manCloth(g, J, [[-0.44, 16.2], [0, 12.6], [0.44, 16.2], [0, 14.8]], shade(S.shirt, 0.3)); manLine(g, J, [[0, 13], [0, 10]], shade(S.shirt, -0.3), 0.7); }
    if (S.clothes === 'blouse') { manLine(g, J, [[-0.4, 15.6], [0, 13], [0.4, 15.6]], shade(S.shirt, 0.35), 1.6); for (const u of [10, 6.6, 3.2]) { const p = J.tj(5.6, u, 0); _ell(g, p[0], p[1], 0.55, 0.55, shade(S.shirt, 0.4)); } }
    if (S.clothes === 'plain') manLine(g, J, [[-0.42, 15.4], [0, 13.6], [0.42, 15.4]], shade(S.shirt, -0.28), 0.8);
  } else if (S.clothes === 'apron') { manLine(g, J, [[-1, 3.4], [-0.4, 4], [0.4, 4], [1, 3.4]], shade(S.extra, -0.12), 1.5, true); manLine(g, J, [[-0.6, 15], [0, 6], [0.6, 15]], shade(S.extra, -0.12), 1.2, true); }
  g.restore();
  if (S.clothes === 'apron' && view > -0.3) { manCloth(g, J, [[-0.6, 11.4], [-0.5, 12.2], [0.5, 12.2], [0.6, 11.4], [0.72, 7.4], [0.9, 5.4], [0.93, -2.4], [0.78, -3.8], [0, -4.2], [-0.78, -3.8], [-0.93, -2.4], [-0.9, 5.4], [-0.72, 7.4]], S.extra, ink, I * 0.8); manLine(g, J, [[-0.62, 12], [-0.72, 15.8]], ink, 1.3); manLine(g, J, [[0.62, 12], [0.72, 15.8]], ink, 1.3); manCloth(g, J, [[-0.3, 4.6], [0.3, 4.6], [0.27, 1.4], [0, 0.8], [-0.27, 1.4]], shade(S.extra, -0.2)); if (det > 1) manLine(g, J, [[-0.6, 11], [0, 10.7], [0.6, 11]], shade(S.extra, 0.25), 0.6); }
  if (view > -0.2) {
    if (S.pearls) for (let i = 0; i < 7; i++) { const a = Math.PI * (0.15 + i / 6 * 0.7), p = J.tj(5.4, 15.4 - Math.sin(a) * 2.4, Math.cos(a) * 3.6); _ell(g, p[0], p[1], 1.0, 1.0, '#fff8ee'); }
    if (S.bow) { const c = J.tj(5.6, 14, 0), a = J.tj(5.4, 15.8, -3.4), b = J.tj(5.4, 12.2, -3.4), d = J.tj(5.4, 15.8, 3.4), e = J.tj(5.4, 12.2, 3.4); g.fillStyle = '#d63a4a'; g.strokeStyle = ink; g.lineWidth = I; for (const [x, y] of [[a, b], [d, e]]) { g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(x[0], x[1]); g.lineTo(y[0], y[1]); g.closePath(); g.stroke(); g.fill(); } _ell(g, c[0], c[1], 1.1, 1.1, '#a82a3a'); }
    if (S.badge) { const p = J.tj(5.2, 8.6, 4.4); g.fillStyle = '#ffffff'; g.fillRect(p[0] - 1.7, p[1] - 2, 3.4, 4); _ell(g, p[0] - 0.55, p[1] - 0.4, 0.75, 0.75, '#ff6a8a'); _ell(g, p[0] + 0.55, p[1] - 0.4, 0.75, 0.75, '#ff6a8a'); g.beginPath(); g.moveTo(p[0] - 1.2, p[1] - 0.1); g.lineTo(p[0] + 1.2, p[1] - 0.1); g.lineTo(p[0], p[1] + 1.4); g.fill(); }
    if (S.spots) [['#9a6ad0', -0.5, 10], ['#e8394d', 0.4, 6], ['#ffc61a', -0.25, 3], ['#7aa2e8', 0.62, 11]].forEach(([c, x, u]) => { const [hw, hd] = manGirth(u), p = J.tj(hd * Math.sqrt(1 - x * x), u, x * hw); if (J.tn(hd * Math.sqrt(1 - x * x), 0, x * hw) > 0.1) _ell(g, p[0], p[1], 1.1, 1.1, c); });
    if (S.cam && !(o.item && o.item.id === 'cam')) { manLine(g, J, [[-0.62, 15.6], [-0.3, 9], [0, 6.6]], '#8a4a3a', 1.4); manLine(g, J, [[0.62, 15.6], [0.3, 9], [0, 6.6]], '#8a4a3a', 1.4); const p = J.tj(7, 4.6, 0); g.fillStyle = ink; CM.rr(g, p[0] - 4.8, p[1] - 3.2, 9.6, 6.8, 1.6); g.fill(); g.fillStyle = '#3a3f52'; CM.rr(g, p[0] - 4, p[1] - 2.4, 8, 5.2, 1); g.fill(); _ell(g, p[0], p[1] + 0.2, 2.4, 2.4, ink); _ell(g, p[0], p[1] + 0.2, 1.7, 1.7, '#8fb8e0'); }
  }
  mid.sort((a, b) => a.z - b.z).forEach(armDraw);
  if (o.prop) o.prop(g, J, 'body');
  drawManHead(g, J, q, S, { ink, I, det });
  if (S.hairStyle === 'pony' && view <= -0.2) ponyTail(g, J, q, S, I);
  over.sort((a, b) => a.z - b.z).forEach(armDraw);
  if (o.prop) o.prop(g, J, 'top');
}
function ponyTail(g, J, q, S, I) { const a = J.h(3.2, 5.2, -7.6), b = V3.add(V3.add(a, [0, -1, 0], 5.4), J.hf, -2.6), sw = [q.tailx, q.taily, q.tailz], m = V3.add(b, sw, 0.55), e = V3.add(V3.add(b, [0, -1, 0], 5.6), sw, 1.25), P = softJoints([a, V3.add(V3.mix(a, m, 0.5), J.hf, -1.4), m, e].map((p, i) => { const v = J.pj(p); return [v[0], v[1], [2.0, 3.1, 3.2, 1.1][i]]; }), 5); g.fillStyle = CM.ink; g.fill(tubePath(P, I)); g.fillStyle = S.hair; g.fill(tubePath(P)); const t = J.pj(a); g.strokeStyle = hexA(shade(S.hair, 0.3), 0.6); g.lineWidth = 0.8; curvePath(g, P.slice(3, 13).map(p => [p[0] - 0.8, p[1]])); g.stroke(); _ell(g, t[0], t[1], 2.3 + I, 1.8 + I, CM.ink); _ell(g, t[0], t[1], 2.3, 1.8, '#ff8fae'); }

// ---------- 頭和臉 ----------
function drawManHead(g, J, q, S, o) {
  const { ink, I, det } = o, c = J.hj(0, 0, 0), front = J.hn(0, 0, 1), st = S.hairStyle, hair = S.hair, hairD = shade(hair, -0.25), R = HR;
  const curls = st === 'perm' ? [[-100, 8], [-128, 22], [-160, 10], [165, 24], [135, 8], [105, 20], [-78, 34], [78, 34], [-46, 62], [46, 62], [0, 72], [180, 52], [-120, 56], [120, 56], [-150, -14], [150, -14], [180, -8]].map(([a, b]) => { const d = headDir(a * D2R, b * D2R), p = J.hj(d[0] * 9.4, d[1] * 9.4, d[2] * 9.4); return [p[0], p[1], J.hn(d[0], d[1], d[2]), 3.9]; }) : [];
  // 後面的：捲髮、耳朵
  const back = curls.filter(k => k[2] < 0.1); g.fillStyle = ink; for (const [x, y, , r] of back) { g.beginPath(); g.arc(x, y, r + I, 0, 7); g.fill(); } g.fillStyle = hair; for (const [x, y, , r] of back) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const ear = s => { const p = J.hj(s * 9.3, -1, -0.6), v = J.hn(s, 0, 0), w = 1.7 * (0.55 + 0.45 * Math.sqrt(Math.max(0, 1 - v * v))); _ell(g, p[0], p[1], w + I, 2.3 + I, ink); _ell(g, p[0], p[1], w, 2.3, S.skin); if (v > 0.3) _ell(g, p[0], p[1] + 0.1, w * 0.5, 1.2, shade(S.skin, -0.18)); };
  for (const s of [-1, 1]) if (J.hn(s, 0, 0) <= 0.3) ear(s);
  // 頭
  _ell(g, c[0], c[1], R + I, R * 0.985 + I, ink); if (Math.abs(front) < 0.86 && front > -0.3) { const n = J.hj(0, -2.4, R + 0.7); _ell(g, n[0], n[1], 1.5 + I * 0.9, 1.35 + I * 0.9, ink); _ell(g, n[0], n[1], 1.5, 1.35, S.skin); }
  const hp = new Path2D(); hp.ellipse(c[0], c[1], R, R * 0.985, 0, 0, 7); g.fillStyle = S.skin; g.fill(hp); g.save(); g.clip(hp);
  { const a = J.hj(0, -9, 2), gr = g.createRadialGradient(c[0] - 2.5, c[1] - 1, 3, c[0], c[1], 11.5); gr.addColorStop(0, hexA(shade(S.skin, 0.1), 0.9)); gr.addColorStop(0.55, hexA(S.skin, 0)); gr.addColorStop(1, hexA(shade(S.skin, -0.3), 0.42)); g.fillStyle = gr; g.fill(hp); }
  if (st === 'bald') { // 旁邊一圈頭髮、頭頂亮亮的
    const s0 = J.hj(-2.5, 8.2, 3); _ell(g, s0[0], s0[1], 4.4, 1.7, hexA('#ffffff', 0.42), -0.1);
  }
  g.restore();
  if (front > -0.25) drawManFace(g, J, q, S, o);
  for (const s of [-1, 1]) if (J.hn(s, 0, 0) > 0.3) ear(s);
  // 頭髮
  const fillHair = (k, r, col, lift) => { const P = hairPath(J, k, r, lift); if (!P) return null; g.strokeStyle = ink; g.lineWidth = I * 2; g.stroke(P); g.fillStyle = col; g.fill(P); return P; };
  const shine = (P, al = 0.22) => { if (!P) return; g.save(); g.clip(P); const a = J.hj(-3.5, 7.6, 5), gr = g.createRadialGradient(a[0], a[1], 0.5, a[0], a[1], 8); gr.addColorStop(0, hexA(shade(hair, 0.45), al * 2)); gr.addColorStop(1, hexA(hair, 0)); g.fillStyle = gr; g.fill(P); g.strokeStyle = hexA(hairD, 0.75); g.lineWidth = 0.75; for (const l of [-62, -22, 24, 64, 118, 152, 180, -152, -118]) { const L = []; for (let e = 0; e < 5; e++) { const d = headDir(l * D2R * (1 - e * 0.06), (24 + e * 11) * D2R); if (J.hn(d[0], d[1], d[2]) > 0.08) { const p = J.hj(d[0] * 10, d[1] * 10, d[2] * 10); L.push(p); } } if (L.length > 2) { curvePath(g, L); g.stroke(); } } g.restore(); };
  if (st === 'short' || st === 'slick' || st === 'pony') { const P = fillHair(st, R + 0.75, hair); shine(P, st === 'slick' ? 0.34 : 0.2); }
  else if (st === 'perm') { const P = fillHair('perm', R + 0.8, hair); shine(P, 0.12); const f = curls.filter(k => k[2] >= 0.1); g.fillStyle = ink; for (const [x, y, , r] of f) { g.beginPath(); g.arc(x, y, r * 0.95 + I, 0, 7); g.fill(); } g.fillStyle = hair; for (const [x, y, , r] of f) { g.beginPath(); g.arc(x, y, r * 0.95, 0, 7); g.fill(); } g.strokeStyle = hexA(shade(hair, 0.3), 0.8); g.lineWidth = 0.8; for (const [x, y, v] of f) { g.beginPath(); g.arc(x, y, 2.0, 3.4, 5.4); g.stroke(); } }
  else if (st === 'bald') { // 頭頂光光的，後腦勺和耳朵上面留一圈蓬蓬的頭髮
    { const L = [], T = [], G2 = []; for (let a = 76; a <= 284; a += 4) { const u = 1 - Math.abs(a - 180) / 104, w = 0.5 + 0.5 * Math.min(1, u * 3), hi = lerp(1, 15, u) + 3.4 * Math.abs(Math.sin(a * D2R * 6.5)), lo = -25 - 3.2 * Math.abs(Math.sin(a * D2R * 5.5 + 0.5)), d = headDir(a * D2R, lo * D2R), e = headDir(a * D2R, hi * D2R), n = J.hn(d[0], d[1], d[2]); if (n <= -0.12 && L.length) break; if (n > -0.12) { const R1 = 9.75 + 0.5 * w; L.push(J.hj(d[0] * R1, d[1] * R1, d[2] * R1)); T.push(J.hj(e[0] * (R1 + 0.25), e[1] * (R1 + 0.25), e[2] * (R1 + 0.25))); if (a % 16 === 12 && n > 0.15) G2.push(a); } }
      if (L.length > 1) { curvePath(g, L.concat(T.reverse()), true); g.strokeStyle = ink; g.lineWidth = I * 2; g.stroke(); g.fillStyle = hair; g.fill(); g.strokeStyle = hexA(shade(hair, -0.28), 0.6); g.lineWidth = 0.7; for (const a of G2) { const p = [[4, 10.3], [-8, 10.5], [-19, 10.2]].map(([e, r], i) => { const d = headDir((a + i * 3) * D2R, e * D2R); return J.hj(d[0] * r, d[1] * r, d[2] * r); }); curvePath(g, p); g.stroke(); } } }
    for (const s of [-1, 1]) if (J.hn(s, 0, 0) > 0.3) ear(s); }
  else if (st === 'cap') {
    fillHair('capHair', R + 0.35, hair); for (const s of [-1, 1]) if (J.hn(s, 0, 0) > 0.3) ear(s);
    // 帽簷在前面的時候要先畫（背對時被帽子擋住）
    const visor = () => { const L = [], T = []; for (let a = -58; a <= 58; a += 11.6) { const d = headDir(a * D2R, 13 * D2R), k = 1.0 + 0.5 * Math.cos(a * D2R * 1.35); L.push(J.hj(d[0] * 10.6, d[1] * 10.6 + 1.6, d[2] * 10.6)); T.push(J.hj(d[0] * 10.4 * k, d[1] * 10.4 + 0.7, d[2] * 10.4 * k)); } curvePath(g, L.concat(T.reverse()), true); g.strokeStyle = ink; g.lineWidth = I * 2; g.stroke(); g.fillStyle = shade(S.cap, -0.2); g.fill(); };
    if (front <= 0.05) visor(); const P = fillHair('cap', R + 1.5, S.cap); if (P) { g.save(); g.clip(P); const a = J.hj(-3, 9, 5), gr = g.createRadialGradient(a[0], a[1], 0.5, a[0], a[1], 9); gr.addColorStop(0, 'rgba(255,255,255,0.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fill(P); g.restore(); } if (front > 0.05) visor();
    if (J.hn(0, 0.55, 1) > 0.15) { const p = J.hj(0, 7.4, 8.4), w = Math.max(0.3, J.hn(0, 0.4, 1)); _ell(g, p[0], p[1], 2.4 * w + 0.5, 2.3, ink); _ell(g, p[0], p[1], 2.4 * w, 1.8, '#ffd84d'); } const b = J.hj(0, 11, 0); _ell(g, b[0], b[1], 1.3, 0.9, ink);
  }
  if (S.towel) { // 毛巾捲起來綁在額頭上，旁邊打一個結
    const L = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 4, d = headDir(a, (25 - 9 * (1 - Math.cos(a)) / 2) * D2R); if (J.hn(d[0], d[1], d[2]) > -0.02) L.push([i, J.hj(d[0] * 10.3, d[1] * 10.3, d[2] * 10.3)]); else if (L.length > 6) break; else L.length = 0; }
    const kd = headDir(38 * D2R, 24 * D2R), kn = J.hn(kd[0], kd[1], kd[2]), kp = J.hj(kd[0] * 10.9, kd[1] * 10.9, kd[2] * 10.9);
    if (L.length > 2) { const P = L.map(x => x[1]); curvePath(g, P); g.strokeStyle = ink; g.lineWidth = 3.1 + I * 2; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 3.1; g.stroke(); g.strokeStyle = '#6a9fd8'; g.lineWidth = 0.85; for (let i = 1; i < P.length - 1; i += 2) { const p = P[i], n = P[i + 1], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1; if (l < 0.35) continue; g.beginPath(); g.moveTo(p[0] - dy / l * 1.4, p[1] + dx / l * 1.4); g.lineTo(p[0] + dx / l * 1.3 + dy / l * 1.4, p[1] + dy / l * 1.3 - dx / l * 1.4); g.stroke(); } }
    if (kn > 0.1) { for (const [a, l] of [[-2.35, 4.0], [-0.8, 3.7]]) { const ex = kp[0] + Math.cos(a) * l, ey = kp[1] + Math.sin(a) * l; limb2(g, kp, [ex, ey], 1.5, 2.5, '#ffffff', ink, I); } _ell(g, kp[0], kp[1], 1.6 + I, 1.5 + I, ink); _ell(g, kp[0], kp[1], 1.6, 1.5, '#ffffff'); } }
  if (st === 'pony' && front > -0.1) { const t = J.hj(3.2, 5.2, -7.6); }
  if (front > -0.25) { manBrows(g, J, q, S, o); manSigns(g, J, q, S, o); }
}
// 眉毛畫在瀏海上面（動畫的畫法）：表情才看得清楚
function manBrows(g, J, q, S, o) {
  const bc = S.brows ? '#d9d9e0' : shade(S.hair, -0.42); if (q.bv <= 0.05 && !S.brows) return; if (S.hairStyle === 'cap' && !S.brows && q.bv < 0.5) return;
  for (const s of [-1, 1]) manPlane(g, J, s * 3.9, 2.4, () => { g.globalAlpha = S.brows ? 1 : clamp(q.bv * 1.6, 0, 1); g.strokeStyle = bc; g.lineWidth = (S.brows ? 1.65 : 1.25) + q.bv * 0.15; g.lineCap = 'round'; const i = q.bi, u = q.bo; g.beginPath(); g.moveTo(-s * 2.0, i); g.quadraticCurveTo(0, (i + u) / 2 - 0.45, s * 2.1, u); g.stroke(); g.globalAlpha = 1; });
}
// 臉：五官貼在頭上。每個參數都能慢慢變，所以表情是「轉過去」的，不是換圖
function manPlane(g, J, a, b, fn) { // 在頭的 (a,b) 位置貼一張小平面；+x 往右、+y 往下
  const cz = Math.sqrt(Math.max(4, 88 - a * a - b * b * 0.6)), n = V3.norm([a * 0.85, b * 0.35, cz]), up = V3.norm(V3.add([0, 1, 0], n, -n[1])), rt = V3.cross(up, n), v = J.hn(n[0], n[1], n[2]); if (v < 0.06) return;
  const o = J.hj(a, b, cz), r = J.hj(a + rt[0], b + rt[1], cz + rt[2]), u = J.hj(a + up[0], b + up[1], cz + up[2]); g.save(); g.transform(r[0] - o[0], r[1] - o[1], o[0] - u[0], o[1] - u[1], o[0], o[1]); fn(v); g.restore();
}
function drawManFace(g, J, q, S, o) {
  const { ink, det } = o, bc = S.brows ? '#d9d9e0' : shade(S.hair, -0.35);
  // 臉紅
  if (q.bl > 0.03) for (const s of [-1, 1]) manPlane(g, J, s * 6.1, -4.9, () => { softBall(g, 0, 0, 3.0, 1.9, '#ff5a78', q.bl * 0.78); });
  for (const s of [-1, 1]) manPlane(g, J, s * 3.9, -1.5, () => {
    const eo = clamp(q.eo, 0, 1.4), gx = q.gx * 0.75, gy = -q.gy * 0.7;
    if (q.heart > 0.5) { const k = 1 + Math.sin((o.t || 0) * 6) * 0.05; g.save(); g.scale(k, k); g.fillStyle = '#ff5a8a'; g.beginPath(); g.moveTo(0, 2.3); g.bezierCurveTo(-3.6, -0.3, -2.2, -3.2, 0, -1.3); g.bezierCurveTo(2.2, -3.2, 3.6, -0.3, 0, 2.3); g.fill(); g.restore(); }
    else if (q.wide > 0.4) { const w = q.wide; _ell(g, 0, 0, 2.2 + 0.9, 2.7 + 0.9, ink); _ell(g, 0, 0, 2.2, 2.7, '#ffffff'); _ell(g, gx * 0.6, gy * 0.6, 0.95, 1.1, ink); }
    else if (eo > 0.22) {
      const rx = 1.42 * q.es, ry = 1.98 * q.es * Math.min(1.12, 0.25 + eo * 0.75); _ell(g, gx, gy, rx, ry, ink); if (eo > 0.4) { _ell(g, gx - 0.42, gy - ry * 0.42, 0.56 * q.es, 0.56 * q.es, '#ffffff'); if (q.wet > 0.2) { _ell(g, gx + 0.5, gy + ry * 0.45, 0.5, 0.5, '#ffffff'); _ell(g, 0, ry + 0.5, 1.7 * q.wet, 0.6 * q.wet, '#bfe8ff'); } if (det > 1) _ell(g, gx + 0.35, gy + ry * 0.5, 0.4, 0.45, 'rgba(255,255,255,0.25)'); }
      if (eo < 0.78) { g.strokeStyle = ink; g.lineWidth = 1.15; g.beginPath(); g.moveTo(-2.0, gy - ry * 0.86 + 0.15); g.quadraticCurveTo(0, gy - ry - 0.35, 2.0, gy - ry * 0.86 + 0.15); g.stroke(); }
      if (det > 1 && S.blush) { g.strokeStyle = ink; g.lineWidth = 0.6; for (const k of [0, 1]) { g.beginPath(); g.moveTo(s * (1.1 + k * 0.45), -1.3 + k * 0.6); g.lineTo(s * (2.0 + k * 0.5), -2.0 + k * 0.75); g.stroke(); } }
    } else { g.strokeStyle = ink; g.lineWidth = 1.22; g.lineCap = 'round'; const k = q.arc; g.beginPath(); g.moveTo(-2.05, 0.55 * k); g.quadraticCurveTo(0, -2.35 * k, 2.05, 0.55 * k); g.stroke(); }
  });
  if (S.glasses) { const P = []; for (const s of [-1, 1]) manPlane(g, J, s * 3.9, -1.5, () => { g.strokeStyle = '#b8862e'; g.lineWidth = 0.9; g.beginPath(); g.arc(0, 0, 3.0, 0, 7); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.13)'; g.fill(); }); const a = J.hj(-1.0, -1.2, 9.4), b = J.hj(1.0, -1.2, 9.4); if (J.hn(0, 0, 1) > 0.2) { g.strokeStyle = '#b8862e'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
  // 嘴
  manPlane(g, J, q.mx * 0.9, -6.4, () => {
    const mo = clamp(q.mo, 0, 1.4), w = q.mw, k = q.mc, up = -0.5 * k; g.strokeStyle = ink; g.lineCap = 'round';
    if (mo > 0.12) {
      const h = 0.5 + mo * 1.75, gr = q.mg, ww = w * lerp(0.82, 1.25, gr); g.fillStyle = '#4a1a24'; g.beginPath();
      if (gr > 0.4) { g.moveTo(-ww, up - 0.4); g.quadraticCurveTo(0, up + 0.2, ww, up - 0.4); g.quadraticCurveTo(ww * 0.85, h * 1.15, 0, h * 1.25); g.quadraticCurveTo(-ww * 0.85, h * 1.15, -ww, up - 0.4); } else { g.ellipse(0, 0.2, Math.max(0.7, ww * (1 - mo * 0.12)), h * 0.88, 0, 0, 7); } g.closePath(); g.fill(); g.lineWidth = 0.75; g.stroke();
      g.save(); g.clip(); _ell(g, 0, h * 0.95, ww * 0.72, h * 0.55, '#e8697a'); if (gr > 0.4 || mo > 0.75) { g.fillStyle = '#ffffff'; g.fillRect(-ww * 0.62, up - 0.7, ww * 1.24, 0.95); } g.restore();
    } else { g.lineWidth = 1.05; g.beginPath(); if (q.wv > 0.3) { g.moveTo(-w * 1.1, 0.5); g.bezierCurveTo(-w * 0.55, -0.7, -w * 0.2, 1.0, w * 0.25, 0.1); g.quadraticCurveTo(w * 0.7, -0.5, w * 1.1, 0.35); } else { g.moveTo(-w * 1.12, -0.45 * k); g.quadraticCurveTo(q.mx * 0.8, 0.95 * k + 0.12, w * 1.12, -0.45 * k - q.mx * 0.55); } g.stroke(); }
  });
  if (S.mustache) manPlane(g, J, 0, -4.6, () => { g.fillStyle = S.hair; g.beginPath(); g.moveTo(-3.9, 0.7); g.quadraticCurveTo(-2.2, -1.5, 0, -0.5); g.quadraticCurveTo(2.2, -1.5, 3.9, 0.7); g.quadraticCurveTo(2, 0.9, 0, 0.35); g.quadraticCurveTo(-2, 0.9, -3.9, 0.7); g.fill(); });
}
// 漫畫符號：眼淚、汗、青筋、星星（淡入淡出）
function manSigns(g, J, q, S, o) {
  const t = o.t || performance.now() / 1000, I = o.I, ink = o.ink; const at = (a, b, c) => J.hj(a, b, c);
  if (q.tear > 0.1) for (const s of [-1, 1]) { const u = (t * 0.9 + (s > 0 ? 0.45 : 0)) % 1, p = at(s * 4.2, -2.6 - u * 5.2, 8.4 - u * 1.2); if (J.hn(s * 0.42, -0.2, 1) > 0.05) { g.globalAlpha = q.tear * Math.min(1, (1 - u) * 3); _ell(g, p[0], p[1], 0.95, 1.5, '#8fd0ff'); _ell(g, p[0] - 0.25, p[1] - 0.4, 0.3, 0.45, '#ffffff'); g.globalAlpha = 1; } }
  if (q.sweat > 0.1) { const u = (t * 0.55) % 1, p = at(8.4, 5.6 - u * 3.4, 4.6); g.globalAlpha = q.sweat * Math.min(1, (1 - u) * 2.5); g.fillStyle = ink; g.beginPath(); g.ellipse(p[0], p[1], 1.75, 2.35, 0, 0, 7); g.fill(); _ell(g, p[0], p[1], 1.05, 1.6, '#9fd8ff'); g.globalAlpha = 1; }
  if (q.vein > 0.1) { const p = at(6.6, 7.4, 6.4), s = (1.0 + Math.sin(t * 9) * 0.12) * q.vein; g.strokeStyle = '#ff3a4a'; g.lineWidth = 1.25; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; g.beginPath(); g.moveTo(p[0] + Math.cos(a - 0.35) * 2.8 * s, p[1] + Math.sin(a - 0.35) * 2.8 * s); g.quadraticCurveTo(p[0] + Math.cos(a) * 0.7 * s, p[1] + Math.sin(a) * 0.7 * s, p[0] + Math.cos(a + 0.35) * 2.8 * s, p[1] + Math.sin(a + 0.35) * 2.8 * s); g.stroke(); } }
  if (q.star > 0.1) { const p = at(11, 8.6, 2), k = q.star * (0.85 + Math.sin(t * 7) * 0.2) * 3; g.fillStyle = '#ffe27a'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.6, r = i % 2 ? k * 0.32 : k; g.lineTo(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r); } g.closePath(); g.fill(); }
  if (q.dots > 0.1) { const p = at(9.5, 11.5, 0); for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin(t * 4.2 - i * 0.9)) * 1.3; _ell(g, p[0] + i * 2.9, p[1] - i * 1.1 - b, 1.55, 1.55, ink); _ell(g, p[0] + i * 2.9, p[1] - i * 1.1 - b, 0.95, 0.95, '#fff6e0'); } }
}
