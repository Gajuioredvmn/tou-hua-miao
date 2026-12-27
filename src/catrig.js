// ================= 貓的骨架：照真的那隻虎斑貓（麒麟尾）做 =================
// 不是一張一張圖輪流換，而是一副立體骨架：骨盆、胸、脖子、頭、四隻腳（會自己彎膝蓋）、耳朵、下巴、尾巴。
// 每一格用現在的角度投影成 2D，再用手繪的線條畫出來，所以轉身、坐下、側躺、伸懶腰都是連續的。
// 座標：x 往前、y 往上、z 往貓的右邊；單位跟其他卡通圖一樣（TU＝32 是一格）。
// 世界：X 往右、Y 往上、Z 朝鏡頭。psi 是貓面對的方向：0 右、90° 朝鏡頭、180° 左、-90° 背對。
const D2R = Math.PI / 180;
const V3 = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
const wrapA = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

// ---------- 姿勢參數（站著）----------
const CAT_REST = {
  // 骨盆、胸：前後 x、高 y、左右 z；arch 背拱；rp／rc 骨盆、胸各自翻多少（-90° ＝ 往左側躺，肚子朝鏡頭）
  px: -8.8, py: 14.0, pz: 0, cx: 7.6, cy: 14.1, cz: 0, arch: 0.75, rp: 0, rc: 0, belly: 1, fat: 1,
  // 脖子：長度、抬多高、轉向；頭：轉、抬、歪；cam 頭往鏡頭轉多少（0～1）
  nl: 7.9, np: 0.86, ny: 0, hy: 0, hp: -0.04, hr: 0, cam: 0.3,
  // 腳掌：右前、左前、右後、左後
  ax: 7.9, ay: 0, az: 2.3, bx: 7.9, by: 0, bz: -2.3, dx: -9.6, dy: 0, dz: 2.6, ex: -9.6, ey: 0, ez: -2.6,
  // 後腳：0 整隻腳掌貼地（坐著）、1 踮著（站著）；前腳手腕往內勾
  hf: 1, wr: 0,
  // 尾巴：翹多高、左右甩、尾端勾多少
  tb: 0.75, ty: 0, tk: 1.05,
  // 臉：眼睛張開、眼皮壓低（那個不屑的眼神）、眼睛笑彎、瞳孔（0 一條線、1 全圓）、眼珠看哪、嘴、舌頭
  eo: 1, lid: 0.2, arc: -0.3, pu: 0.55, gx: 0, gy: 0, mo: 0, tg: 0, smile: 0,
  // 耳朵：往後轉（0 朝前、1 朝旁邊、-0.3 更往前）、壓平
  er: 0, el: 0, ef: 0, wk: 0, breath: 0, puff: 0, lookup: 0,
  // 腳軟軟的（躺著時腳掌順著腿，不踩地）；鏡頭往下看多少
  pf: 0, ph: 0, th: 0.35, oa: 0, ob: 0,
  // 裝死／暈倒的叉叉眼
  xx: 0,
  // 每隻腳捲多少（弧度）：0 平貼地面、正＝腳跟離地、腳趾往後捲（抬腳的時候），負＝腳尖翹起來（要落地之前）
  wa: 0, wb: 0, wd: 0, we: 0,
  // 骨盆、胸口往右轉多少（身體扭成 S 形）；kp 屁股往下收多少；sl 肩胛骨聳多高（潛行的時候最明顯）
  yp: 0, yc: 0, kp: 0, kc: 0, sl: 0,   // kc 胸口往肚子的方向彎多少（負的＝縮起來，蜷著睡用的）
  // la、ld：只有右前腳／右後腳伸出去（舔手、洗臉、抓癢）
  la: 0, ld: 0,
  // tuck：手腳收進身體裡面（蜷著睡）
  tuck: 0,
};
const CAT_KEYS = Object.keys(CAT_REST);

const BODY_K = 1.1;
// ---------- 骨架解算 ----------
// 兩段骨頭：從 a 到 c，中間關節往 pole 的方向彎
function ikJoint(a, c, l1, l2, pole, fl, lid) {   // fl：關節離地至少多高（陷進地板的話就繞著腿轉上來）；lid＝[方向, 最多多遠]：膝蓋、手肘不會從背上頂出來
  let d = V3.sub(c, a), D = V3.len(d); const mx = (l1 + l2) * 0.999; let k = 1;
  if (D > mx) { k = D / mx; l1 *= k; l2 *= k; }
  const mn = Math.abs(l1 - l2) * 1.02 + 0.01; if (D < mn) D = mn;
  const u = V3.norm(d), x = (D * D + l1 * l1 - l2 * l2) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  let p = V3.add(pole, u, -V3.dot(pole, u)); p = V3.norm(p); const m = V3.add(a, u, x);
  // 關節只能待在平面的這一邊（n·點 ≥ c）：不夠就繞著腿轉過去，轉最少的那個方向
  const keep = (n, c) => { const mn = V3.dot(m, n), pn = V3.dot(p, n); if (h < 0.05 || mn + pn * h >= c) return; const e = V3.cross(u, p), en = V3.dot(e, n), A = Math.hypot(pn, en); if (A < 0.02) return; const f0 = Math.atan2(en, pn), al = Math.acos(clamp((c - mn) / (h * A), -1, 1)), k1 = wrapA(f0 + al), k2 = wrapA(f0 - al), f = Math.abs(k1) < Math.abs(k2) ? k1 : k2; p = V3.add(V3.mul(p, Math.cos(f)), e, Math.sin(f)); };
  if (lid) keep(V3.mul(lid[0], -1), -(V3.dot(a, lid[0]) + lid[1])); if (fl !== undefined) keep([0, 1, 0], fl);
  return V3.add(m, p, h);
}
// ---------- 不穿模：每個部位都有厚度，碰到了就停在表面上 ----------
// 頭的形狀：從頭的中心往每個方向，表面有多遠（24 個角度 × 7 個側偏，左右對稱；從立體模型量出來的，單位 0.1）
const HEAD_C = [-0.6, -0.6], HEAD_T = [55,54,55,56,58,60,63,53,52,54,55,58,60,63,51,51,53,54,58,60,63,44,45,52,54,59,61,63,38,40,43,50,60,61,63,39,39,37,50,61,61,63,45,45,43,60,62,62,63,52,54,58,62,63,63,63,58,56,60,64,65,64,63,70,65,63,67,67,65,63,75,73,67,69,68,66,63,83,81,68,69,69,66,63,83,78,70,68,68,66,63,75,70,71,70,67,66,63,74,74,74,72,67,65,63,74,74,74,73,68,65,63,71,70,71,71,67,64,63,68,68,68,68,66,63,63,66,66,66,66,64,63,63,65,65,65,64,63,62,63,63,63,63,63,62,61,63,62,62,62,61,60,61,63,59,59,59,59,59,60,63,57,56,57,57,58,60,63].map(v => Math.max(50, v) / 10);
function headRad(x, y, z) { // 單位向量：前、上、旁邊
  const a = (Math.atan2(y, x) + Math.PI) / (Math.PI * 2) * 24, b = Math.asin(Math.min(1, Math.abs(z))) / (Math.PI / 2) * 6, a0 = Math.floor(a), i = a0 % 24 * 7, f = a - a0, k = (a0 + 1) % 24 * 7, j = Math.min(5, Math.floor(b)), g = b - j, T = HEAD_T;
  return (T[i + j] * (1 - f) + T[k + j] * f) * (1 - g) + (T[i + j + 1] * (1 - f) + T[k + j + 1] * f) * g;
}
// 頭表面上的點（算最低點用）
const HEAD_PTS = (() => { const o = []; for (let i = 0; i < 24; i += 2) for (const j of [0, 2, 4]) for (const s of j ? [1, -1] : [1]) { const a = i / 24 * Math.PI * 2 - Math.PI, b = j / 6 * Math.PI / 2, x = Math.cos(a) * Math.cos(b), y = Math.sin(a) * Math.cos(b), z = Math.sin(b) * s, r = headRad(x, y, z); if (x + y > -1.15) o.push([HEAD_C[0] + x * r, HEAD_C[1] + y * r, z * r]); } o.push([-0.6, -0.6, 6.3], [-0.6, -0.6, -6.3]); return o; })();
// 一顆球（中心 p、半徑 r）陷進頭裡多少 → [往外的方向, 多深]
function headHit(J, p, r) {
  const v = V3.sub(p, J.H), x = V3.dot(v, J.hf) - HEAD_C[0], y = V3.dot(v, J.hu) - HEAD_C[1], z = V3.dot(v, J.hs), l = Math.hypot(x, y, z); if (l > 9 + r || l < 0.01) return null;
  const R = headRad(x / l, y / l, z / l) + r; return l >= R ? null : [V3.mul(V3.add(V3.add(V3.mul(J.hf, x), J.hu, y), J.hs, z), 1 / l), R - l];
}
// 陷進身體裡多少（i0：從第幾節開始算，本來就長在一起的那一段不算）
function bodyHit(J, p, r, i0 = 0, i1 = J.sp.length) {
  let b = null, m = 0; for (let i = i0; i < i1; i++) { const e = J.sp[i], d = V3.sub(p, e.p), l = V3.len(d), k = e.r + r - l; if (k > m) { m = k; b = l > 0.01 ? V3.mul(d, 1 / l) : e.D; } } return b ? [b, m] : null;
}
// 手腳：一節一節看有沒有碰到頭（懸空的手腳也看身體）。陷進去就把腳掌往外推，手肘、膝蓋也讓開一點 → 再算一次
const LIMB_F = [[1, 1.9, 0.15], [1.5, 1.6, 0.5], [2, 1.35, 0.8], [3, 1.3, 1], [4, 1.2, 1]], LIMB_H = [[1, 2.3, 0.15], [1.5, 1.5, 0.45], [2, 1.35, 0.75], [2.5, 1.15, 0.9], [3, 1.3, 1], [4, 1.25, 1]];
const limbAt = (L, i) => i === 4 ? V3.add(L.pts[3][0], L.fd, 1.8) : i % 1 ? V3.mix(L.pts[Math.floor(i)][0], L.pts[Math.floor(i) + 1][0], 0.5) : L.pts[i][0];
function catSolve(q, psi, th) {
  const cs = Math.cos(psi), sn = Math.sin(psi), F = [cs, 0, sn], R = [-sn, 0, cs], Y = [0, 1, 0];
  const W = (x, y, z) => [F[0] * x + R[0] * z, y, F[2] * x + R[2] * z];
  const J = { F, R, W, V: [0, Math.sin(th), Math.cos(th)], th };
  J.pj = p => [p[0], -(p[1] * Math.cos(th) - p[2] * Math.sin(th)), p[1] * Math.sin(th) + p[2] * Math.cos(th)];
  const br = q.breath * 0.25, P = W(q.px, q.py, q.pz), C = W(q.cx, q.cy + br * 0.6, q.cz);
  const T = V3.norm(V3.sub(C, P));
  // 脊椎的「上面」：盡量朝天；坐著時朝後上方
  const back = V3.mul(F, -1); let up0 = V3.add(V3.mul(Y, 1), T, -V3.dot(Y, T)); if (V3.len(up0) < 0.25) up0 = V3.add(up0, V3.add(back, T, -V3.dot(back, T)), 1); up0 = V3.norm(up0);
  const lat = V3.cross(T, up0);
  const fr = r => [V3.add(V3.mul(up0, Math.cos(r)), lat, Math.sin(r)), V3.add(V3.mul(lat, Math.cos(r)), up0, -Math.sin(r))];
  const [Dp0, Sp0] = fr(q.rp), [Dc0, Sc0] = fr(q.rc), [Dm] = fr((q.rp + q.rc) / 2), tw = (S0, a) => [V3.add(V3.mul(T, Math.cos(a)), S0, Math.sin(a)), V3.add(V3.mul(S0, Math.cos(a)), T, -Math.sin(a))];
  const [Tp0, Sp] = tw(Sp0, q.yp || 0), [Tc0, Sc] = tw(Sc0, q.yc || 0), kc = q.kc || 0, Tc = kc ? V3.add(V3.mul(Tc0, Math.cos(kc)), Dc0, Math.sin(kc)) : Tc0, Dc = kc ? V3.add(V3.mul(Dc0, Math.cos(kc)), Tc0, -Math.sin(kc)) : Dc0, kp = q.kp || 0, Tp = V3.add(V3.mul(Tp0, Math.cos(kp)), Dp0, Math.sin(kp)), Dp = V3.add(V3.mul(Dp0, Math.cos(kp)), Tp0, -Math.sin(kp));   // 骨盆和胸口可以各轉各的
  const nd = V3.norm([F[0] * Math.cos(q.ny) * Math.cos(q.np) + R[0] * Math.sin(q.ny) * Math.cos(q.np), Math.sin(q.np), F[2] * Math.cos(q.ny) * Math.cos(q.np) + R[2] * Math.sin(q.ny) * Math.cos(q.np)]);
  const N = V3.add(V3.add(C, Tc, 1.6), Dc, 0.8), H = V3.add(N, nd, q.nl);
  J.T = T; J.Dp = Dp; J.Sp = Sp; J.Dc = Dc; J.Sc = Sc;
  // 頭的方向：身體的方向＋自己轉的，再往鏡頭轉一點
  const camY = Math.PI / 2, rel = clamp(wrapA(camY - psi), -1.5, 1.5), yaw = psi + q.hy + (rel - q.hy) * q.cam, hp = q.hp + q.lookup;
  const f0 = [Math.cos(yaw) * Math.cos(hp), Math.sin(hp), Math.sin(yaw) * Math.cos(hp)], r0 = [-Math.sin(yaw), 0, Math.cos(yaw)], u0 = V3.cross(r0, f0);
  J.hf = f0; J.hs = V3.add(V3.mul(r0, Math.cos(q.hr)), u0, Math.sin(q.hr)); J.hu = V3.add(V3.mul(u0, Math.cos(q.hr)), r0, -Math.sin(q.hr));
  // 踩在地上（不是被拎著、不是跳在半空中）：頭放到地板就停住
  const flat = J.flat = !!q.floor82 || q.dy > -1 && q.ey > -1 && q.ay > -0.7 && q.by > -0.7; if (flat && H[1] * BODY_K < 9) { let lo = 9; for (const p of HEAD_PTS) lo = Math.min(lo, J.hf[1] * p[0] + J.hu[1] * p[1] + J.hs[1] * p[2]); H[1] = Math.max(H[1], (0.15 - lo) / BODY_K); }
  // 脊椎控制點（位置、半徑、上面、右邊）
  const M = V3.add(V3.mix(P, C, 0.48), Dm, q.arch), ft = q.fat, pf = q.puff;
  const ctl = [
    [V3.add(V3.add(P, Tp, -3.4), Dp, 0.1), 3.7 * ft + pf, Dp, Sp],
    [V3.add(P, Tp, -0.4), 5.1 * ft + pf, Dp, Sp],
    [V3.add(M, Dm, -0.35 * q.belly), (5.25 * q.belly + br) * ft + pf, Dm, V3.norm(V3.cross(T, Dm))],
    [C, (4.95 + br) * ft + pf * 0.8, Dc, Sc],
    [V3.add(V3.mix(N, H, 0.34), Dc, -0.1), 4.0 + pf * 0.6, Dc, Sc],
    [V3.mix(N, H, 0.82), 3.7 + pf * 0.3, Dc, Sc],
  ];
  // 平滑成一條脊椎
  const sp = []; const n = ctl.length;
  for (let i = 0; i < n - 1; i++) {
    const a = ctl[Math.max(0, i - 1)], b = ctl[i], c = ctl[i + 1], d = ctl[Math.min(n - 1, i + 2)], st = 5;
    for (let s = 0; s < st + (i === n - 2 ? 1 : 0); s++) {
      const t = s / st, t2 = t * t, t3 = t2 * t, w = [(-t3 + 2 * t2 - t) / 2, (3 * t3 - 5 * t2 + 2) / 2, (-3 * t3 + 4 * t2 + t) / 2, (t3 - t2) / 2];
      const p = [0, 1, 2].map(k => a[0][k] * w[0] + b[0][k] * w[1] + c[0][k] * w[2] + d[0][k] * w[3]);
      const Dd = V3.norm(V3.mix(b[2], c[2], t)), Ss = V3.norm(V3.mix(b[3], c[3], t)), rr = b[1] + (c[1] - b[1]) * (t * t * (3 - 2 * t)), pp = J.pj(p);
      sp.push({ p: V3.mul(p, BODY_K), r: rr * BODY_K, D: Dd, S: Ss, x: pp[0] * BODY_K, y: pp[1] * BODY_K, z: pp[2] * BODY_K, A: V3.dot(Dd, J.V), B: V3.dot(Ss, J.V) });
    }
  }
    // 腳
  const leg = (front, sd, tx, ty, tz, w = 0, off = null, pk = null, ground = 0) => {
    const Do = front ? Dc : Dp, S = front ? Sc : Sp, Tg = front ? Tc : Tp, paw = W(tx, ty + 0.9, tz); if (off) { for (let i = 0; i < 3; i++) paw[i] += off[i]; if (flat) paw[1] = Math.max(paw[1], Math.min(0.9, ty + 0.9)); }
    const lm = clamp((front ? q.pf : q.ph) + (sd > 0 ? (front ? q.la : q.ld) || 0 : 0), 0, 1), act = 1 - lm, cw = Math.cos(w), sw = Math.sin(w), pit = w > 0.25 ? (w - 0.25) * 1.08 : w < 0 ? w : 0, Fw = V3.add(V3.mul(F, Math.cos(pit)), Y, -Math.sin(pit));
    // 有踩在地上、撐著體重的那一邊肩膀（屁股）比較高，伸出去的那一邊往前滑、往下掉——貓走路肩胛骨一上一下就是這樣來的
    const load = clamp(1 - (ty - ground) / 1.6, 0, 1), sl = q.sl || 0;
    if (front) {
      const s0 = V3.add(V3.add(V3.add(C, S, sd * 2.75), Do, -1.5 + clamp((8.2 - q.cy) * 0.55, 0, 1.8) * clamp(1.6 - Math.abs(q.rc) * 2, 0, 1)), Tg, 0.5),   // 趴低的時候肩胛骨往上頂，手肘才不會陷進地板
        ex = V3.dot(V3.sub(paw, s0), F), sh = V3.add(V3.add(s0, Tg, clamp(ex * 0.17, -1.8, 1.8) * act), Do, act * (sl * load * 0.9 - (1 - load) * (0.9 + sl * 0.5) - Math.min(1, Math.abs(ex) / 10) * 0.3 * load)), pole0 = V3.add(V3.mul(T, -1), Do, -0.35), pole = pk ? V3.add(pole0, pk) : pole0;
      const dl = V3.norm(V3.sub(paw, sh)), wrist = V3.mix(V3.add(V3.add(paw, F, -0.75 * cw + 1.5 * sw), Y, 0.75 * sw + 1.5 * cw), V3.add(paw, dl, -1.9), lm), fd = V3.norm(V3.mix(Fw, V3.norm(V3.sub(paw, wrist)), lm)), el = ikJoint(sh, wrist, 5.7, 5.6, pole, flat ? 1.7 : undefined, [Do, 0.4]);
      return { front, sd, scap: [clamp(ex * 0.17, -1.8, 1.8) * act, act * (load * (0.35 + sl * 1.5) - (1 - load) * (0.25 + sl * 0.5))], root: sh, pts: [[sh, 3.1], [el, 2.05], [wrist, 1.4], [paw, 1.5]], paw, fd, lm, near: V3.dot(V3.add(V3.add(V3.mul(S, sd * 2.75), T, 1.5), Do, -2.2 * lm), J.V) };
    }
    const h0 = V3.add(V3.add(V3.add(P, S, sd * 2.6), Do, -0.7), Tg, -0.5), ex = V3.dot(V3.sub(paw, h0), F), hip = V3.add(V3.add(h0, Tg, clamp(ex * 0.06, -0.7, 0.7) * act), Do, -act * (1 - load) * 0.5), hx = -3.7 + q.hf * 0.7, hy = 0.35 + q.hf * 3.7;
    const dl = V3.norm(V3.sub(paw, hip)), bk = Math.min(0, V3.dot(dl, T)) * clamp((hip[1] - 7) / 4, 0, 1); let pole = V3.mix(V3.add(V3.add(V3.mul(T, 1), Do, bk * 1.2 - 0.1), S, sd * 0.35), V3.add(V3.add(V3.mul(S, sd * 1.0), Y, 0.75), T, 0.15), sd > 0 ? q.ld || 0 : 0); if (pk) pole = V3.add(pole, pk); const hock = V3.mix(V3.add(V3.add(paw, F, hx * cw + hy * sw), Y, -hx * sw + hy * cw), V3.add(V3.add(paw, dl, -3.6), pole, -0.9), lm), fd = V3.norm(V3.mix(Fw, V3.norm(V3.sub(paw, hock)), lm)), kn = ikJoint(hip, hock, 6.3, 6.3, pole, flat ? 2.2 : undefined, [Do, 0.3]);
    return { front, sd, root: hip, pts: [[hip, 4.1], [kn, 2.75], [hock, 1.3], [paw, 1.45]], paw, fd, lm, near: V3.dot(V3.add(V3.add(V3.mul(S, sd * 2.6), T, -1.5), Do, -2.2 * lm), J.V) };
  };
  // 身體整個放大一點（大人貓的比例：頭小、身體長）；頭、身體先定好，手腳和尾巴碰到了就讓開
  const K = p => V3.mul(p, BODY_K); H[0] *= BODY_K; H[1] *= BODY_K; H[2] *= BODY_K; J.H = H; J.sp = sp;
  J.legs = [['a', true, 1], ['b', true, -1], ['d', false, 1], ['e', false, -1]].map(([n, fr, sd]) => {
    const ground = q.floor82 ? q.floor82[n].h : 0;
    const go = (off, pk) => { const L = leg(fr, sd, q[n + 'x'], q[n + 'y'], q[n + 'z'], q['w' + n], off, pk, ground); L.root = K(L.root); L.paw = K(L.paw); L.pts = L.pts.map(([p, r]) => [K(p), r * (0.5 + BODY_K * 0.5)]); return L; };
    let L = go(), off = [0, 0, 0], pk = [0, 0, 0]; const tuck = 1 - clamp(q.tuck || 0, 0, 1), air = Math.max(smooth(clamp((L.lm - 0.3) / 0.4, 0, 1)), smooth(clamp((q[n + 'y'] - ground - 1.2) / 2.4, 0, 1)));   // 蜷起來睡的時候手腳整個收在身體裡面，看不到，不用推
    for (let it = 0; it < 6 && tuck > 0.02; it++) {
      let m = 0.04, v = null, el = 0; for (const [i, r, w] of fr ? LIMB_F : LIMB_H) { const p = limbAt(L, i), h = headHit(J, p, r), b = w > 0.4 && air > 0.02 ? bodyHit(J, p, (r - 0.6) * air - 6 * (1 - air)) : null; for (const x of [h, b]) if (x) { if (w < 0.3) { if (x[1] > 0.1) { pk = V3.add(pk, x[0], Math.min(2, x[1]) * 0.6); el = 1; } } else if (x[1] / w > m) { m = x[1] / w; v = x[0]; } } }
      if (!v && !el) break; if (v) off = V3.add(off, v, Math.min(m, 3) / BODY_K); L = go(off, pk);
    }
    if (tuck < 0.98 && tuck > 0.02) L = go(V3.mul(off, tuck), V3.mul(pk, tuck));
    const contact = clamp(1 - (L.paw[1]/BODY_K-ground-.9)*2,0,1);
    const support=q.stress84 ? q.stress84*(fr?1:.92)*(1-.53*sd*q.bank84) : 0;
    L.press83 = Math.max(support,(fr ? q.pressF83 : q.pressH83) || 0) * contact * (1-L.lm);
    return L;
  });
  // 尾巴：從骨盆後面長出來；麒麟尾只有短短一截，尾端折一個角
  const rump = V3.add(V3.add(P, Tp, -4.4), Dp, 1.6), bk = V3.mul(Tp, -1), TB = i => (q.tU ? q.tU[i] : q.tb), TY = i => (q.tL ? q.tL[i] : q.ty);   // tU、tL：每一節各自的角度（越尾端越慢跟上，像鞭子）
  const td = (a, y) => V3.norm(V3.add(V3.add(V3.mul(bk, Math.cos(a) * Math.cos(y)), Dp, Math.sin(a)), Sp, Math.cos(a) * Math.sin(y)));
  // 尾巴碰到地板就躺在地板上，不會穿下去（被拎在半空中的時候除外）
  const lay = (a, d, l, r) => { const p = V3.add(a, d, l); if (!flat || p[1] >= r) return p; const y = Math.max(-l * 0.96, Math.min(l * 0.96, r - a[1])), h = Math.hypot(d[0], d[2]), k = Math.sqrt(l * l - y * y) / Math.max(1e-3, h); return h < 0.05 ? [a[0] + bk[0] * l * 0.7, r, a[2] + bk[2] * l * 0.7] : [a[0] + d[0] * k, a[1] + y, a[2] + d[2] * k]; };
  // 尾巴碰到身體、頭、腳：往外讓開（第一節本來就長在屁股上，不算）
  const out = (a, p, l, r, i) => {
    if (i < 1) return p; for (let it = 0; it < 4; it++) {
      const P1 = K(p), R1 = r * BODY_K; let m = 0.05, v = null; const see = x => { if (x && x[1] > m) { m = x[1]; v = x[0]; } }; see(bodyHit(J, P1, R1 - (i < 2 ? 1.5 : 0.7), i < 2 ? 6 : 0)); see(headHit(J, P1, R1 - 0.3));
      for (const L of J.legs) for (const [k, rr] of [[1.5, 1.4], [2, 1.2], [2.5, 1.1], [3, 1.3], [4, 1.2]]) { const d = V3.sub(P1, limbAt(L, k)), n = V3.len(d); if (n > 0.01) see([V3.mul(d, 1 / n), R1 - 0.4 + rr - n]); }
      if (!v) break; p = V3.add(p, v, m / BODY_K); if (flat && p[1] < r) p = [p[0], r, p[2]]; const d = V3.sub(p, a); p = V3.add(a, d, l / (V3.len(d) || 1));
    } return p;
  };
  if (q.long) {
    const L = 3.1, t = [rump]; for (let i = 0; i < 7; i++) t.push(out(t[i], lay(t[i], td(TB(i) - 0.35 + q.tk * 0.32 * i, TY(i) * (0.3 + 0.34 * i)), L, 1.7), L, 1.7, i));
    J.tail = t.map((p, i) => [p, i < 1 ? 1.9 : 1.85 - i * 0.05]);
  } else {
    const d0 = td(TB(0), TY(0) * 0.6), d1 = td(TB(1) + 0.22, TY(1)), d2 = td(TB(2) + q.tk, TY(2) * 1.5 + 0.25), p1 = lay(rump, d0, 3.0, 2.0), p2 = out(p1, lay(p1, d1, 2.9, 1.9), 2.9, 1.9, 1), p3 = out(p2, lay(p2, d2, 2.1, 1.6), 2.1, 1.6, 2), p4 = out(p3, lay(p3, d2, 1.2, 1.3), 1.2, 1.3, 3);
    J.tail = [[rump, 2.5], [p1, 2.35 + pf * 0.6], [p2, 2.15 + pf * 0.8], [p3, 1.65 + pf * 0.6], [p4, 1.35 + pf * 0.4]];
  }
  J.P = K(P); J.C = K(C); J.N = K(N); J.tail = J.tail.map(([p, r]) => [K(p), r * BODY_K]);
  J.h = (a, b, c) => [H[0] + J.hs[0] * a + J.hu[0] * b + J.hf[0] * c, H[1] + J.hs[1] * a + J.hu[1] * b + J.hf[1] * c, H[2] + J.hs[2] * a + J.hu[2] * b + J.hf[2] * c];
  J.hj = (a, b, c) => J.pj(J.h(a, b, c));
  J.hn = (a, b, c) => { const v = V3.add(V3.add(V3.mul(J.hs, a), J.hu, b), J.hf, c); return V3.dot(V3.norm(v), J.V); };
  return J;
}

// ---------- 畫圖的小工具 ----------
// 一串圓（粗細會變的管子）→ 一條路徑。每一段都同方向，疊在一起不會破洞
function tubePath(pts, e = 0, path) {
  const P = path || new Path2D();
  for (let i = 0; i < pts.length; i++) {
    const [x, y, r0] = pts[i], r = Math.max(0.05, r0 + e);
    if (i === pts.length - 1) { P.moveTo(x + r, y); P.arc(x, y, r, 0, Math.PI * 2); break; }
    const [x2, y2, r20] = pts[i + 1], r2 = Math.max(0.05, r20 + e), dx = x2 - x, dy = y2 - y, d = Math.hypot(dx, dy);
    if (d <= Math.abs(r - r2) + 0.001) { P.moveTo(x + r, y); P.arc(x, y, r, 0, Math.PI * 2); continue; }
    const a = Math.atan2(dy, dx), b = Math.acos(clamp((r - r2) / d, -1, 1));
    P.moveTo(x + Math.cos(a + b) * r, y + Math.sin(a + b) * r); P.arc(x, y, r, a + b, a - b + Math.PI * 2); P.arc(x2, y2, r2, a - b, a + b); P.closePath();
  }
  return P;
}
// 管子的左右兩條邊（只描外側，不描裡面的圓）
function tubeSides(pts) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, p = pts[i]; L.push([p[0] - dy / l * p[2], p[1] + dx / l * p[2]]); R.push([p[0] + dy / l * p[2], p[1] - dx / l * p[2]]); }
  return [L, R];
}
// 平滑曲線（經過每一點）
function curvePath(g, pts, close) {
  const n = pts.length; if (g.beginPath) g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n - (close ? 0 : 1); i++) {
    const a = pts[close ? (i - 1 + n) % n : Math.max(0, i - 1)], b = pts[i], c = pts[(i + 1) % n], d = pts[close ? (i + 2) % n : Math.min(n - 1, i + 2)];
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (close) g.closePath();
}
// 兩頭尖尖的筆觸（斑紋）
function brush(g, pts, w, col) {
  const n = pts.length, L = [], Rr = []; if (n < 2) return;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, k = i / (n - 1), ww = w * (pts[i][3] !== undefined ? pts[i][3] : Math.pow(Math.sin(Math.PI * (0.08 + k * 0.84)), 0.7)) / 2;
    L.push([pts[i][0] - dy / l * ww, pts[i][1] + dx / l * ww]); Rr.push([pts[i][0] + dy / l * ww, pts[i][1] - dx / l * ww]);
  }
  curvePath(g, L.concat(Rr.reverse()), true); g.fillStyle = col; g.fill();
}
// 關節之間補點，彎的地方圓一點（x、y、半徑）
function softJoints(pts, st = 4) {
  const out = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)];
    for (let s = 0; s < st; s++) {
      const t = s / st, t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = -2 * t3 + 3 * t2, h3 = t3 - 2 * t2 + t, h4 = t3 - t2, K = 0.36, p = [0, 0, 0];
      for (let k = 0; k < 3; k++) p[k] = h1 * b[k] + h2 * c[k] + h3 * K * (c[k] - a[k]) + h4 * K * (d[k] - b[k]);
      p[2] = b[2] + (c[2] - b[2]) * t; out.push(p);
    }
  }
  out.push(pts[n - 1]); return out;
}

// ---------- 毛色 ----------
// 花喵：影片裡那隻的古銅色虎斑。其他貓只給基本色，剩下的從基本色推。
function catCoat(P) {
  return {
    out: P.out, fur: P.fur, furL: P.furL, furD: P.furD, stripe: P.stripe, white: P.cream, whiteS: P.creamS, nose: P.nose, noseD: P.noseD || P.out, eye: P.eye, eyeD: P.eyeD, ear: P.ear, whisker: P.whisker || '#fffaf0',
    belly: P.belly || P.cream, bellyL: P.bellyL || P.cream, chest: P.chest || P.cream, spine: P.spine || P.furD, sole: P.sole || P.creamS, tailC: P.tailC || P.fur, tip: P.tip || P.stripe, earB: P.earB || P.furD, inner: P.inner || P.furD, paw: P.paw || P.cream,
    rim: P.rim || P.out, brow: P.brow || P.furL, long: !P.bob, plain: !!P.plain,
  };
}

// ---------- 畫貓 ----------
let RIG_INK = 0.88;   // 線的粗細：遊戲裡粗、特寫細
function catBodyAt(J, u) { // u：0 屁股 … 1 頭
  const S = J.sp, f = clamp(u, 0, 1) * (S.length - 1), i = Math.min(S.length - 2, Math.floor(f)), t = f - i, a = S[i], b = S[i + 1];
  const D = V3.mix(a.D, b.D, t), Q = V3.mix(a.S, b.S, t), c = Math.cos(J.th), s = Math.sin(J.th);
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t), r: lerp(a.r, b.r, t), dx: D[0], dy: -(D[1] * c - D[2] * s), sx: Q[0], sy: -(Q[1] * c - Q[2] * s), A: V3.dot(D, J.V), B: V3.dot(Q, J.V) };
}
const onBody = (e, f, k = 1) => [e.x + e.r * k * (e.dx * Math.cos(f) + e.sx * Math.sin(f)), e.y + e.r * k * (e.dy * Math.cos(f) + e.sy * Math.sin(f)), e.A * Math.cos(f) + e.B * Math.sin(f)];
// 沿著脊椎的一條色帶（中心角 c、半寬 w；0＝背、π＝肚子）
function bodyBand(g, J, c, w, u0, u1, col, k = 1.04) {
  const n = 18; let L = [], R = [];
  const flush = () => { if (L.length > 1) { curvePath(g, L.concat(R.reverse()), true); g.fillStyle = col; g.fill(); } L = []; R = []; };
  for (let i = 0; i <= n; i++) {
    const t = i / n, e = catBodyAt(J, lerp(u0, u1, t)), ww = (typeof w === 'function' ? w(t) : w), rel = wrapA(Math.atan2(e.B, e.A) - c), lo = Math.max(-ww, rel - Math.PI / 2), hi = Math.min(ww, rel + Math.PI / 2);
    if (hi - lo < 0.02 || Math.hypot(e.A, e.B) < 0.02) { flush(); continue; }
    L.push(onBody(e, c + lo, k)); R.push(onBody(e, c + hi, k));
  }
  flush();
}
// 身上的一條斑紋：從 f0 到 f1（角度），lean 往後斜多少
function bodyStripe(g, J, u, f0, f1, w, col, lean = 0) {
  let run = []; const n = 8, put = () => { if (run.length > 2) brush(g, run, w, col); run = []; };
  for (let i = 0; i <= n; i++) { const t = i / n, f = lerp(f0, f1, t), p = onBody(catBodyAt(J, u + lean * t), f, 0.99); if (p[2] < 0.03) { put(); continue; } p[3] = Math.pow(Math.sin(Math.PI * (0.1 + t * 0.86)), 0.6) * (0.35 + 0.65 * Math.min(1, p[2] * 2.2)); run.push(p); }
  put();
}
const BODY_STRIPES = [ // 位置、從背往下到幾度、粗細、斜
  [0.10, 78, 1.25, -0.02], [0.175, 96, 1.35, -0.025], [0.245, 88, 1.2, -0.02], [0.315, 104, 1.4, -0.015], [0.385, 92, 1.2, -0.01], [0.45, 108, 1.4, 0], [0.515, 94, 1.25, 0.01], [0.58, 100, 1.3, 0.015], [0.65, 84, 1.2, 0.02],
];
const TICKS = (() => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, L = []; for (let i = 0; i < 260; i++) L.push([0.02 + r() * 0.94, (r() * 2 - 1) * Math.PI, r(), 0.5 + r() * 0.9]); return L; })();
function drawTicks(g, J, P) { // 特寫才看得到的一根根毛（古銅色虎斑的「滴答」毛）
  g.lineCap = 'round'; g.lineWidth = 0.17;
  for (const [u, f, c, l] of TICKS) { const a = catBodyAt(J, u), p = onBody(a, f, 0.97); if (p[2] < 0.12) continue; const b = onBody(catBodyAt(J, Math.max(0, u - 0.022 * l)), f, 0.97); g.strokeStyle = hexA(Math.abs(f) > 2.3 ? (c < 0.5 ? P.white : P.belly) : c < 0.55 ? P.furL : P.stripe, c < 0.55 ? 0.55 : 0.4); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(b[0], b[1]); g.stroke(); }
}
function drawBodyCoat(g, J, P, det) {
  const d = Math.PI / 180;
  // 肚子、胸口：橘色到奶油色；背：深；脊椎：最深的一條
  bodyBand(g, J, Math.PI, t => 1.0, 0.0, 0.94, hexA(P.belly, 0.55));
  bodyBand(g, J, Math.PI, t => 0.78, 0.0, 0.94, hexA(P.belly, 0.8));
  bodyBand(g, J, Math.PI, t => 0.5, 0.05, 0.92, hexA(P.bellyL, 0.55));
  bodyBand(g, J, Math.PI, t => 0.3, 0.08, 0.92, hexA(P.bellyL, 0.6));
  bodyBand(g, J, 0, t => 0.8, 0.02, 0.98, P.furD);
  if (P.plain) return;
  for (const [u, to, w, ln] of BODY_STRIPES) for (const sd of [1, -1]) bodyStripe(g, J, u, sd * 16 * d, sd * to * d, w * 1.25, P.stripe, ln);
  // 肚子邊緣短短的斑點
  for (const [u, a, b] of [[0.215, 92, 128], [0.35, 98, 134], [0.418, 96, 120], [0.548, 98, 130]]) for (const sd of [1, -1]) bodyStripe(g, J, u, sd * a * d, sd * b * d, 0.9, P.stripe, -0.01);
  // 脖子上的項鍊紋
  for (const [u, a, w] of [[0.80, 62, 1.5], [0.875, 74, 1.25]]) bodyStripe(g, J, u, (180 - 104) * d, (180 + 104) * d, w, P.stripe, 0);
  for (const u of [0.74, 0.82]) for (const sd of [1, -1]) bodyStripe(g, J, u, sd * 18 * d, sd * 62 * d, 1.1, P.stripe, 0.01);
  bodyBand(g, J, 0, t => 0.17 + 0.13 * Math.sin(Math.min(1, t * 1.15) * Math.PI), 0.0, 1, P.spine);
  if (det > 1) drawTicks(g, J, P);
}
// 一隻腳：斑紋一圈一圈、腳跟黑黑的、腳趾
const _hexA = {};
function hexA(c, a) { const k = c + a; if (_hexA[k]) return _hexA[k]; const n = parseInt(c.slice(1), 16); return _hexA[k] = `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function legPts(J, L) { return softJoints(L.pts.map(([p, r]) => { const q = J.pj(p); return [q[0], q[1], r]; }), 4); }
function drawLegFill(g, J, L, P, o) {
  const pts = L.p2, path = tubePath(pts), n = pts.length;
  // 看得到的是外側還是內側（內側是橘色的）
  const outer = L.sd * (L.front ? V3.dot(J.Sc, J.V) : V3.dot(J.Sp, J.V)), base = P.fur;
  const fade = (col, a) => { if (!L.over) return col; const i = pts[0], j = pts[Math.floor(n * (L.front ? 0.4 : 0.34))], gr = g.createLinearGradient(i[0], i[1], j[0], j[1]); gr.addColorStop(0, hexA(col, 0)); gr.addColorStop(L.lm > 0.5 ? 0.15 : 0.3, hexA(col, 0)); gr.addColorStop(1, hexA(col, a || 1)); return gr; };
  g.save(); g.fillStyle = fade(base); g.fill(path); g.clip(path);
  if (outer < 0.25) { g.globalAlpha = clamp((0.25 - outer) * 1.6, 0, 1); g.fillStyle = fade(P.belly); g.fill(path); g.globalAlpha = 1; }
  // 亮面
  const a0 = pts[0], a1 = pts[n - 1];
  if (!P.plain) {
    const bars = L.front ? [0.44, 0.54, 0.64, 0.74, 0.84] : [0.12, 0.22, 0.44, 0.52, 0.6], bend = L.front ? 1 : Math.hypot(pts[0][0] - pts[Math.round((n - 1) * 0.66)][0], pts[0][1] - pts[Math.round((n - 1) * 0.66)][1]) / 13;
    for (let i = 0; i < bars.length; i++) {
      const f = bars[i] * (n - 1), k = Math.floor(f), t = f - k, a = pts[k], b = pts[Math.min(n - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), r = lerp(a[2], b[2], t);
      const s = L.front ? 1 : -1, w = (L.front ? 1.05 : 1.2) * (i % 2 ? 0.85 : 1), al = (outer < 0.1 ? 0.5 : 1) * (L.over ? clamp((bars[i] - 0.05) * 2.4, 0.25, 1) : 1) * (!L.front && bend < 0.66 && bars[i] > 0.4 ? 0 : 1); if (al <= 0) continue;
      g.globalAlpha = al; brush(g, [[x - uy * r * 1.05 * s - ux * 0.5, y + ux * r * 1.05 * s - uy * 0.5], [x - uy * r * 0.2 * s + ux * 0.35, y + ux * r * 0.2 * s + uy * 0.35], [x + uy * r * 0.75 * s - ux * 0.1, y - ux * r * 0.75 * s - uy * 0.1]], w, P.stripe); g.globalAlpha = 1;
    }
  }
  g.restore();
  if (o.sock) { const sk = o.sock(L.over); g.fillStyle = sk.c; g.fill(tubePath(pts.slice(Math.floor((n - 1) * (L.front ? 0.64 : 0.7))), 0.06)); }
}
function drawPaw(g, J, L, P, o) {
  // 腳掌：往前一點的橢圓、兩條趾縫、腳底是黑的
  const F = J.F, f = L.fd || F, c = J.pj(V3.add(L.paw, f, 0.55)), e = J.pj(V3.add(L.paw, f, 1.9)), d = [e[0] - c[0], e[1] - c[1]], sk = o.sock ? o.sock(L.near > 0) : null, col = sk ? sk.c : P.paw;
  const press = L.press83 || 0;
  if (press) {
    g.save();g.translate(c[0],c[1]+1.45);g.scale(1+.15*press,1-.22*press);g.translate(-c[0],-c[1]-1.45);
  }
  const T = tubePath([[c[0] - d[0] * 0.55, c[1] - d[1] * 0.55, 1.45], [c[0] + d[0] * 0.6, c[1] + d[1] * 0.6, 1.6]]);
  g.fillStyle = col; g.fill(T);
  g.save(); g.clip(T);
  if (!sk) { g.fillStyle = P.sole; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(c[0] - d[0] * 0.2, c[1] + 1.75, 3.4, 0.9, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
  // 趾縫：在腳掌前端
  const S = L.lm > 0.5 ? V3.norm(V3.cross(f, J.V)) : J.R, up = L.lm > 0.5 ? V3.cross(S, f) : [0, 1, 0], tc = V3.add(L.paw, f, 2.1);
  for (const s of [-0.62, 0.62]) { const a = J.pj(V3.add(V3.add(V3.add(tc, S, s), up, 0.5), f, L.lm > 0.5 ? -1.1 : 0)), b = J.pj(V3.add(V3.add(tc, S, s * 1.15), up, L.lm > 0.5 ? 0 : -0.75)); g.strokeStyle = sk ? sk.toe : P.stripe; g.lineWidth = 0.5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  g.restore();
  if (press) g.restore();
}
function pawPath(J, L, e) { const f = L.fd || J.F, c = J.pj(V3.add(L.paw, f, 0.55)), x = J.pj(V3.add(L.paw, f, 1.9)), d = [x[0] - c[0], x[1] - c[1]]; return tubePath([[c[0] - d[0] * 0.55, c[1] - d[1] * 0.55, 1.45], [c[0] + d[0] * 0.6, c[1] + d[1] * 0.6, 1.6]], e); }
function drawTail(g, J, P, o) {
  const pts = softJoints(J.tail.map(([p, r]) => { const q = J.pj(p); return [q[0], q[1], r]; }), 4), n = pts.length;
  g.fillStyle = P.out; g.fill(tubePath(pts, RIG_INK));
  const T = tubePath(pts); g.fillStyle = P.tailC; g.fill(T); g.save(); g.clip(T);
  const ring = (f, w, col) => { const i = clamp(Math.round(f * (n - 1)), 1, n - 2), a = pts[i - 1], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = pts[i][2] * 1.2, m = pts[i]; brush(g, [[m[0] - dy / l * r, m[1] + dx / l * r, 0, 0.8], [m[0] + dx / l * 0.5, m[1] + dy / l * 0.5, 0, 1], [m[0] + dy / l * r, m[1] - dx / l * r, 0, 0.8]], w, col); };
  for (const f of P.long ? [0.2, 0.36, 0.52, 0.68] : [0.24, 0.44, 0.62]) ring(f, P.long ? 1.4 : 1.15, P.stripe);
  g.restore();
  g.fillStyle = P.tip; const k = Math.floor((n - 1) * (P.long ? 0.84 : 0.76)); g.fill(tubePath(pts.slice(k), 0.12)); if (o && o.tail) o.tail(pts[n - 1][0], pts[n - 1][1]);
}

// ---------- 頭 ----------
// 頭的座標：a 右、b 上、c 前。所有五官都是頭上的點，轉頭的時候會自己跟著走、轉過去就看不到。
const HEAD = { skull: 6.1 };
function headPath(J, q, e = 0, path) {
  const p = (a, b, c, r) => { const v = J.hj(a, b, c); return [v[0], v[1], r]; }, P = path || new Path2D(), mo = q.mo;
  tubePath([p(-1.35, 0.45, 0, 5.45), p(1.35, 0.45, 0, 5.45)], e, P);
  for (const s of [-1, 1]) tubePath([p(s * 1.5, 0, 0.3, 5.25), p(s * 2.65, -1.95, 1.0, 3.75)], e, P);
  tubePath([p(0, -0.2, 1.2, 4.6), p(0, -2.3, 5.1, 2.3)], e, P);
  tubePath([p(-1.25, -2.75, 4.6, 2.05), p(1.25, -2.75, 4.6, 2.05)], e, P);
  tubePath([p(0, -2.6, 1.2, 3.5), p(0, -3.95 - mo * 1.9, 4.0 - mo * 0.5, 1.7)], e, P);
  return P;
}
function earGeo(J, q, s) {
  const rot = s > 0 ? q.er : q.el, fl = q.ef, base = [s * 3.65, 3.75, -0.5];
  // 耳尖的方向：往上、往外；壓平的時候往旁邊倒；轉到後面的時候往後
  let d = V3.norm([s * (0.36 + fl * 1.25 + Math.max(0, rot) * 0.25), 1.0 - fl * 0.75, -0.12 - Math.max(0, rot) * 0.35 - fl * 0.2]), L = 7.3 - fl * 0.6;
  // 耳朵碰到地板、自己的身體、手：被壓到旁邊去
  if (J.flat) for (let it = 0; it < 3; it++) {
    let v = null; for (const [k, r] of [[1, 0.35], [0.6, 1.1]]) {
      const e = V3.add(base, d, L * k), p = J.h(e[0], e[1], e[2]); let m = 0.05, w = null; const see = x => { if (x && x[1] > m) { m = x[1]; w = x[0]; } };
      see([[0, 1, 0], r - p[1]]); see(bodyHit(J, p, r, 0, 18)); for (const l of J.legs) if (l.front) for (const [i, rr] of [[2, 1.2], [3, 1.3], [4, 1.2]]) { const y = V3.sub(p, limbAt(l, i)), n = V3.len(y); if (n > 0.01) see([V3.mul(y, 1 / n), r + rr - n]); }
      if (J.P[1] < 7) for (let i = 1; i < J.tail.length; i++) { const y = V3.sub(p, J.tail[i][0]), n = V3.len(y); if (n > 0.01) see([V3.mul(y, 1 / n), r + J.tail[i][1] - n]); }
      if (w) { v = V3.add(v || [0, 0, 0], w, m / k); }
    }
    if (!v) break; d = V3.norm(V3.add(V3.mul(d, L), [V3.dot(v, J.hs), V3.dot(v, J.hu), V3.dot(v, J.hf)], 1));
  }
  // 耳朵正面朝哪
  const a = 0.42 + rot * 1.35 + fl * 0.5; let nf = [s * Math.sin(a), 0.08, Math.cos(a)]; nf = V3.norm(V3.add(nf, d, -V3.dot(nf, d)));
  const w = V3.cross(d, nf);
  return { base, d, nf, w, L, s, tip: V3.add(base, d, L) };
}
function earPath(J, E, e) {
  // 橢圓錐的輪廓：不管轉到哪個角度，寬度都對，線條是一條平滑的曲線
  const pr = v => J.hj(v[0], v[1], v[2]), B = pr(V3.add(E.base, E.d, -1.3)), T = pr(E.tip), ax = [T[0] - B[0], T[1] - B[1]], l = Math.hypot(ax[0], ax[1]) || 1, u = [ax[0] / l, ax[1] / l], n = [-u[1], u[0]];
  const O0 = pr(E.base), W = pr(V3.add(E.base, E.w, 1)), F = pr(V3.add(E.base, E.nf, 1)), pw = (W[0] - O0[0]) * n[0] + (W[1] - O0[1]) * n[1], pf = (F[0] - O0[0]) * n[0] + (F[1] - O0[1]) * n[1];
  const hw = Math.hypot(pw * 3.0, pf * 2.1) + e, k = [[-0.06, 1.0], [0.2, 1.02], [0.45, 0.83], [0.7, 0.55], [0.9, 0.27]], L = [], R = [];
  for (const [t, w] of k) { const x = B[0] + ax[0] * t, y = B[1] + ax[1] * t, ww = (hw - e) * w + e; L.push([x + n[0] * ww, y + n[1] * ww]); R.push([x - n[0] * ww, y - n[1] * ww]); }
  const tip = [[T[0] + u[0] * (0.1 + e) + n[0] * (0.35 + e * 0.5), T[1] + u[1] * (0.1 + e) + n[1] * (0.35 + e * 0.5)], [T[0] + u[0] * (0.1 + e) - n[0] * (0.35 + e * 0.5), T[1] + u[1] * (0.1 + e) - n[1] * (0.35 + e * 0.5)]];
  const P = new Path2D(); curvePath(P, L.concat(tip, R.reverse()), true); return P;
}
function drawEar(g, J, q, P, E, part) {
  const path = earPath(J, E, 0), vis = V3.dot(V3.norm(V3.add(V3.add(V3.mul(J.hs, E.nf[0]), J.hu, E.nf[1]), J.hf, E.nf[2])), J.V);
  g.fillStyle = P.earB; g.fill(path);
  g.save(); g.clip(path);
  const at = (l, w, f) => { const v = V3.add(V3.add(V3.add(E.base, E.d, l), E.w, w), E.nf, f), x = J.hj(v[0], v[1], v[2]); return [x[0], x[1]]; };
  if (vis > 0.04) {
    // 耳朵裡面：粉紅、邊緣奶油色的毛
    g.globalAlpha = clamp((vis - 0.04) * 5, 0, 1);
    curvePath(g, [at(0.2, -2.55, 0.6), at(E.L * 0.55, -1.75, 0.5), at(E.L * 0.97, 0, 0.2), at(E.L * 0.55, 1.75, 0.5), at(0.2, 2.55, 0.6), at(-1.2, 0, 1)], true); g.fillStyle = P.fur; g.fill();
    curvePath(g, [at(0.6, -1.95, 0.7), at(E.L * 0.5, -1.25, 0.5), at(E.L * 0.86, 0, 0.2), at(E.L * 0.5, 1.25, 0.5), at(0.6, 1.95, 0.7), at(-1, 0, 1)], true); g.fillStyle = P.ear; g.fill();
    curvePath(g, [at(0.2, -E.s * 1.9, 0.8), at(E.L * 0.42, -E.s * 1.15, 0.6), at(E.L * 0.28, -E.s * 0.55, 0.8), at(-0.6, -E.s * 0.2, 1)], true); g.fillStyle = P.white; g.globalAlpha *= 0.75; g.fill();
    g.globalAlpha = 1;
  } else {
    // 耳背：深色、中間淺一點
    curvePath(g, [at(0.4, -1.3, -0.8), at(E.L * 0.5, -0.7, -0.6), at(E.L * 0.5, 0.7, -0.6), at(0.4, 1.3, -0.8)], true); g.fillStyle = P.fur; g.globalAlpha = 0.7; g.fill(); g.globalAlpha = 1;
  }
  g.restore();
}
function softBall(g, x, y, rx, ry, col, al, rot) {
  if (rx < 0.05 || ry < 0.05) return; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(rx, ry); const gr = g.createRadialGradient(0, 0, 0.25, 0, 0, 1); gr.addColorStop(0, hexA(col, al)); gr.addColorStop(0.55, hexA(col, al * 0.7)); gr.addColorStop(1, hexA(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
}
// 頭皮上的一條紋（一串頭上的點）
function headStripe(g, J, pts, w, col) {
  let run = []; const n = pts.length, put = () => { if (run.length > 1) brush(g, run, w, col); run = []; };
  const S = []; for (let i = 0; i < n - 1; i++) for (let s = 0; s < 3; s++) S.push(V3.mix(pts[i], pts[i + 1], s / 3)); S.push(pts[n - 1]);
  S.forEach((p, i) => { const k = J.hn(p[0], p[1], p[2] * 1.0), x = J.hj(p[0], p[1], p[2]); if (k < 0.05) { put(); return; } const t = i / (S.length - 1); run.push([x[0], x[1], 0, Math.pow(Math.sin(Math.PI * (0.12 + t * 0.8)), 0.6) * (0.4 + 0.6 * Math.min(1, k * 2))]); });
  put();
}
const skullPt = (lat, th, r = 6.15) => { // 頭頂的點：th 0＝額頭正前、90＝頭頂、180＝後腦；lat 左右
  const t = th * D2R, x = lat, rr = Math.sqrt(Math.max(1, r * r - x * x * 0.55)); return [x, 0.4 + Math.sin(t) * rr, Math.cos(t) * rr * 1.0];
};
function drawEye(g, J, q, P, s, det) {
  // 眼睛是貼在臉上的一塊平面：自己有左右、上下的方向
  const n = V3.norm([s * 0.5, 0.1, 1]), up = V3.norm(V3.add([0, 1, 0], n, -n[1])), rt = V3.cross(up, n), c = [s * 2.72, 0.35, 5.35], vis = J.hn(n[0], n[1], n[2]);
  if (vis < 0.06) return;
  const o = J.hj(c[0], c[1], c[2]), a = J.hj(c[0] + rt[0], c[1] + rt[1], c[2] + rt[2]), b = J.hj(c[0] + up[0], c[1] + up[1], c[2] + up[2]);
  g.save(); g.transform(a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]); g.scale(s, 1); // 之後 +x 都是往外側、+y 往上
  const eo = q.xx > 0.5 ? 0 : clamp(q.eo, 0, 1.25), W = 2.06, H = 1.92 * eo;
  if (q.xx > 0.5) { g.strokeStyle = P.rim; g.lineWidth = 0.72; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(-1.35, -1.15 * k); g.lineTo(1.35, 1.15 * k); g.stroke(); } g.restore(); return; }
  // 眼睛的形狀：內眼角低、外眼角高（貓眼）
  const shape = (k, h) => { g.beginPath(); g.moveTo(-W * k, -0.42); g.bezierCurveTo(-W * 0.75 * k, h * 0.78 * k, W * 0.35 * k, h * 1.18 * k + 0.1, W * k, 0.4); g.bezierCurveTo(W * 0.8 * k, -h * 0.55 * k, -W * 0.1 * k, -h * 0.98 * k - 0.05, -W * k, -0.42); g.closePath(); };
  if (eo > 0.16) {
    // 眼睛外面一圈淺色的毛、黑色眼線、內眼角往下的淚溝
    shape(1.27, H * 1.03); g.fillStyle = P.rim; g.fill();
    g.beginPath(); g.moveTo(-W * 1.0, 0); g.quadraticCurveTo(-W * 1.28, -0.7, -W * 1.2, -1.75); g.quadraticCurveTo(-W * 1.05, -0.95, -W * 0.7, -0.75); g.closePath(); g.fill();
    g.save(); shape(1, H); g.clip();
    const gr = g.createLinearGradient(0, H, 0, -H); gr.addColorStop(0, P.eyeD); gr.addColorStop(0.45, P.eye); gr.addColorStop(1, P.eye); g.fillStyle = gr; g.fillRect(-4, -4, 8, 8);
    // 瞳孔
    const pw = lerp(0.24, 1.22, q.pu), ph = lerp(1.35, 1.32, q.pu) * Math.min(1, 0.55 + eo * 0.45), gx = clamp(q.gx * s, -1, 1) * 0.55, gy = clamp(q.gy, -1, 1) * 0.35;
    g.fillStyle = '#120d0a'; g.beginPath(); g.ellipse(gx - 0.08, gy - 0.02, pw, ph, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(gx - 0.55 * s, gy + 0.62, 0.46, 0.42, 0, 0, Math.PI * 2); g.fill();
    if (det > 1) { g.globalAlpha = 0.6; g.beginPath(); g.ellipse(gx + 0.5 * s, gy - 0.62, 0.22, 0.2, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
    // 上眼皮：平平地壓下來
    const ly = lerp(H * 1.05, -H * 0.55, clamp(q.lid, 0, 1));
    g.fillStyle = P.furD; g.beginPath(); g.moveTo(-4, 4); g.lineTo(4, 4); g.lineTo(4, ly + 0.55); g.lineTo(-4, ly - 0.55); g.closePath(); g.fill();
    g.strokeStyle = P.rim; g.lineWidth = 0.62; g.beginPath(); g.moveTo(-4, ly - 0.55); g.lineTo(4, ly + 0.55); g.stroke();
    g.restore();
  } else {
    // 閉眼：瞇起來（往鼻子斜下）或笑彎
    const k = q.arc, my = -0.25 - k * 2.6;
    if (det > 1) { g.fillStyle = P.rim; g.beginPath(); g.moveTo(-W * 1.08, -0.62); g.quadraticCurveTo(0, my + 0.3, W * 1.2, 0.52); g.quadraticCurveTo(0, my - 0.62, -W * 1.08, -0.9); g.closePath(); g.fill(); g.strokeStyle = P.rim; g.lineWidth = 0.32; g.globalAlpha = 0.6; }   // 眼皮的線：中間粗一點、往眼尾收細
    else { g.strokeStyle = P.rim; g.lineWidth = 0.78; g.lineCap = 'round'; g.beginPath(); g.moveTo(-W * 1.05, -0.75); g.quadraticCurveTo(0, my, W * 1.15, 0.45); g.stroke(); g.lineWidth = 0.5; g.globalAlpha = 0.5; }
    g.beginPath(); g.moveTo(-W * 1.05, -0.75); g.quadraticCurveTo(-W * 1.35, -1.2, -W * 1.2, -1.9); g.stroke(); g.globalAlpha = 1;
  }
  g.restore();
}
function drawHeadRig(g, J, q, P, o) {
  const det = o.det || 1, hj = J.hj, front = J.hn(0, 0, 1), path = headPath(J, q);
  const E = [earGeo(J, q, -1), earGeo(J, q, 1)];
  const earOver = e => J.hn(e.s * 0.75, 0.55, -0.25) > 0.42;
  for (const e of E) if (!earOver(e)) drawEar(g, J, q, P, e);
  g.fillStyle = P.fur; g.fill(path);
  g.save(); g.clip(path);
  const patch = (pts, col, al = 1) => { curvePath(g, pts.map(p => hj(p[0], p[1], p[2])), true); g.fillStyle = col; g.globalAlpha = al; g.fill(); g.globalAlpha = 1; };
  const ball = (a, b, c, rx, ry, col, al = 1) => { const v = hj(a, b, c); g.globalAlpha = al; g.fillStyle = col; g.beginPath(); g.ellipse(v[0], v[1], rx, ry, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; };
  // 後腦、頭頂深一點
  { const a = hj(0, 6.4, -0.5), b = hj(0, 1.0, 3.2), gr = g.createLinearGradient(a[0], a[1], b[0], b[1]); gr.addColorStop(0, hexA(P.furD, 0.85)); gr.addColorStop(0.45, hexA(P.furD, 0.4)); gr.addColorStop(1, hexA(P.furD, 0)); g.fillStyle = gr; g.fill(path); if (front < 0.2) { const v = hj(0, 1, -5.5); softBall(g, v[0], v[1], 7.4, 7.6, P.furD, 0.55); } }
  if (front > -0.75) {
    // 臉頰金色、嘴邊和下巴白色、鼻樑橘褐
    for (const s of [-1, 1]) if (J.hn(s * 0.9, -0.3, 0.55) > -0.1) { const v = hj(s * 3.5, -1.2, 3.2); softBall(g, v[0], v[1], 3.9, 3.1, P.furL, 0.95); const w = hj(s * 2.9, 2.2, 4.6); softBall(g, w[0], w[1], 2.7, 1.7, P.brow, 0.7); }
    for (const s of [-1, 1]) if (J.hn(s * 0.6, -0.5, 0.7) > -0.25) { ball(s * 2.5, -4.9, 2.2, 3.0, 1.9, P.white); ball(s * 1.35, -3.15, 5.0, 2.05, 1.6, P.white); }
    if (front > -0.3) { ball(0, -4.7 - q.mo * 1.9, 3.7, 2.5, 1.7, P.white); ball(0, -3.35, 5.6, 1.5, 1.25, P.white); }
    if (front > -0.2) { const v = hj(0, 0.4, 6.2), w = hj(0, -1.2, 7.0); softBall(g, v[0], v[1], 1.9, 2.9, P.nosebr || P.furL, 0.7); softBall(g, w[0], w[1], 1.9, 1.3, P.nosebr || P.furL, 0.8); }
  }
  if (!P.plain) {
    // 額頭的 M：五條往後腦延伸；眼角往後兩條；臉頰一條
    for (const l of [-2.75, -1.45, 0, 1.45, 2.75]) { const k = Math.abs(l), pts = []; for (let i = 0; i <= 7; i++) pts.push(skullPt(l * (1 + i * 0.03) * (i === 0 ? 0.86 : 1), 26 + k * 3.2 + i * 17)); headStripe(g, J, pts, k > 2 ? 0.95 : k > 1 ? 1.2 : 0.95, P.stripe); }
    for (const s of [-1, 1]) {
      headStripe(g, J, [[s * 4.35, 0.75, 4.2], [s * 5.7, 0.4, 2.2], [s * 6.5, -0.4, -0.3], [s * 6.4, -1.4, -2.6]], 1.15, P.stripe);
      headStripe(g, J, [[s * 4.3, -1.7, 3.7], [s * 5.6, -2.3, 1.8], [s * 6.1, -3.2, -0.4]], 0.85, P.stripe);
      headStripe(g, J, [[s * 3.4, 3.2, 4.4], [s * 4.8, 3.0, 2.6], [s * 5.9, 1.9, 0.4]], 0.7, P.stripe);
    }
  }
  if (front > -0.35) {
    // 鼻子兩旁深色的溝
    for (const s of [-1, 1]) headStripe(g, J, [[s * 1.35, -0.2, 6.0], [s * 1.55, -1.3, 6.2], [s * 1.9, -2.2, 6.2]], 0.5, P.stripe);
    if (o.mask) o.mask();
    for (const s of [-1, 1]) drawEye(g, J, q, P, s, det);
  }
  g.restore();
  for (const e of E) if (earOver(e)) { g.fillStyle = P.out; if (o.earInk !== false) { g.save(); g.globalAlpha = 0.9; g.fill(earPath(J, e, RIG_INK * 0.55)); g.restore(); } drawEar(g, J, q, P, e); }
  if (o.glass && front > -0.3) o.glass();
  if (front > -0.3) {
    // 鼻子、嘴
    const mo = q.mo, nz = J.hn(0, -0.1, 1);
    if (mo > 0.06) {
      const L = hj(-1.55 - mo * 0.35, -3.35, 5.7), R = hj(1.55 + mo * 0.35, -3.35, 5.7), M = hj(0, -2.95, 6.9), B = hj(0, -3.6 - mo * 2.7, 5.5), BL = hj(-1.25, -3.6 - mo * 2.2, 5.1), BR = hj(1.25, -3.6 - mo * 2.2, 5.1);
      curvePath(g, [L, M, R, BR, B, BL], true); g.fillStyle = '#4a1f1e'; g.fill(); g.strokeStyle = P.out; g.lineWidth = 0.55; g.stroke();
      if (mo > 0.25) { g.save(); curvePath(g, [L, M, R, BR, B, BL], true); g.clip(); const t = hj(0, -3.9 - mo * 1.75, 5.6); g.fillStyle = '#e88a88'; g.beginPath(); g.ellipse(t[0], t[1], 1.25, 0.6 + mo * 0.55, 0, 0, Math.PI * 2); g.fill(); g.restore();
        if (mo > 0.45) for (const s of [-1, 1]) { const a = hj(s * 1.0, -3.12, 6.2), b = hj(s * 0.92, -4.0, 6.0), c = hj(s * 0.55, -3.08, 6.4); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.fill(); } }
    }
    g.strokeStyle = P.out; g.lineWidth = det > 1 ? 0.42 : 0.6; g.lineCap = 'round'; g.lineJoin = 'round';
    const n0 = hj(0, -2.35, 7.45), n1 = hj(0, -3.0, 7.1), sm = q.smile * 0.6;
    for (const s of [-1, 1]) { if (J.hn(s * 0.55, -0.3, 1) < 0.02) continue; const a = hj(s * 1.0, -3.45 - sm * 0.2, 6.55), b = hj(s * 2.0, -3.05 + sm, 5.5); g.beginPath(); g.moveTo(n0[0], n0[1]); g.lineTo(n1[0], n1[1]); g.quadraticCurveTo(a[0], a[1], b[0], b[1]); g.stroke(); }
    if (q.tg > 0.05) { const a = hj(-0.75, -3.3, 6.7), b = hj(0.75, -3.3, 6.7), c = hj(0, -3.6 - q.tg * 1.8, 7.0); g.fillStyle = '#ee8f92'; curvePath(g, [a, b, [c[0] + (b[0] - a[0]) * 0.3, c[1]], [c[0] - (b[0] - a[0]) * 0.3, c[1]]], true); g.fill(); g.lineWidth = 0.4; g.stroke(); }
    curvePath(g, [hj(-1.12, -1.35, 7.15), hj(0, -1.12, 7.55), hj(1.12, -1.35, 7.15), hj(0.55, -2.05, 7.5), hj(0, -2.5, 7.55), hj(-0.55, -2.05, 7.5)], true); g.fillStyle = P.nose; g.fill(); g.strokeStyle = P.noseD; g.lineWidth = 0.42; g.stroke();
    { const a = hj(-0.2, -1.42, 7.6); g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(a[0], a[1], 0.4, 0.2, 0, 0, Math.PI * 2); g.fill(); }
    // 鬍鬚根的小點
    if (det > 1) for (const s of [-1, 1]) for (const [x, y, z] of [[1.6, -2.5, 6.6], [2.3, -2.7, 6.1], [1.9, -3.05, 6.3], [2.7, -3.2, 5.5]]) if (J.hn(s * 0.6, 0, 1) > 0.1) { const v = hj(s * x, y, z); g.fillStyle = P.stripe; g.beginPath(); g.arc(v[0], v[1], 0.17, 0, 7); g.fill(); }
  }
  if (o.top) o.top();
}
function drawWhiskers(g, J, q, P, det) {
  if (J.hn(0, 0, 1) < -0.45) return;
  g.strokeStyle = P.whisker; g.lineCap = 'round';
  for (const s of [-1, 1]) {
    if (J.hn(s * 0.8, -0.1, 0.8) < -0.15) continue;
    for (const [y, dy, L] of det > 1 ? [[-2.35, 0.9, 7.6], [-2.8, -0.5, 8.4], [-3.15, -2.1, 8.0], [-3.4, -3.6, 6.6]] : [[-2.45, 0.6, 7.2], [-2.9, -1.0, 7.8], [-3.3, -2.8, 7.0]]) {
      const w = q.wk || 0, a = J.hj(s * 2.2, y, 5.9), b = J.hj(s * (2.2 + L * 0.55), y + dy * 0.45 + 0.5 + w * 0.4, 5.6), c = J.hj(s * (2.2 + L), y + dy + w, 4.2 - L * 0.12);
      g.lineWidth = det > 1 ? 0.26 : 0.34; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], c[0], c[1]); g.stroke(); g.globalAlpha = 1;
    }
  }
}

// ---------- 整隻貓 ----------
// g 已經移到腳底中間、放大好了。o：{coat, gear, sock, det, under}
function drawCatRig(g, J, q, o) {
  RIG_INK = o.ink || (o.det > 1 ? 0.55 : 0.88);
  let P = o.coat; const H = o.gear ? rigGear(g, J, q, o.gear, P) : null; if (H && H.eye) P = Object.assign({}, P, { eye: H.eye, eyeD: H.eyeD });
  if (H) o = Object.assign({}, o, H); const I = RIG_INK, det = o.det || 1;
  g.lineJoin = 'round'; g.lineCap = 'round';
  const body = J.sp.map(e => [e.x, e.y, e.r]), bodyP = tubePath(body), bodyI = tubePath(body, I);
  const cz = (J.pj(J.P)[2] + J.pj(J.C)[2]) / 2, V = J.V;
  for (const L of J.legs) { L.p2 = legPts(J, L); L.path = tubePath(L.p2); L.ink = tubePath(L.p2, I); L.pawI = pawPath(J, L, I); L.over = L.near > 0.25; }
  const far = J.legs.filter(L => !L.over).sort((a, b) => a.near - b.near), nearL = J.legs.filter(L => L.over).sort((a, b) => a.near - b.near);
  const tailOver = V3.dot(V3.add(V3.mul(J.T, -4.4), V3.add(V3.mul(J.Dp, 1.6), [0, 0, 0]), 1), V) > 1.6;
  const hz = J.pj(J.H)[2], headBehind = hz < cz - 2.5 && J.H[1] < J.C[1] + 4.5;
  if (o.back) o.back(g);
  if (!tailOver) drawTail(g, J, P, o);
  if (headBehind) { g.fillStyle = P.out; g.fill(headPath(J, q, I)); for (const s of [-1, 1]) g.fill(earPath(J, earGeo(J, q, s), I)); drawHeadRig(g, J, q, P, o); }
  for (const L of far) { g.fillStyle = P.out; g.fill(L.ink); g.fill(L.pawI); drawLegFill(g, J, L, P, o); drawPaw(g, J, L, P, o); g.save(); g.globalAlpha = 0.28; g.fillStyle = '#3a2016'; g.fill(L.path); g.fill(pawPath(J, L, 0)); g.restore(); }
  // 輪廓先畫（身體、近側的腳、頭），再一起上色：接起來的地方就不會有線
  g.fillStyle = P.out; g.fill(bodyI); for (const L of nearL) { g.fill(L.ink); g.fill(L.pawI); }
  if (!headBehind) { g.fill(headPath(J, q, I)); for (const s of [-1, 1]) g.fill(earPath(J, earGeo(J, q, s), I)); }
  g.fillStyle = P.fur; for (const L of nearL) g.fill(L.path);
  // 身體
  g.save(); g.fillStyle = P.fur; g.fill(bodyP); g.clip(bodyP); drawBodyCoat(g, J, P, det); 
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const b of body) { x0 = Math.min(x0, b[0] - b[2]); x1 = Math.max(x1, b[0] + b[2]); y0 = Math.min(y0, b[1] - b[2]); y1 = Math.max(y1, b[1] + b[2]); }
  { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(255,226,170,0.20)'); gr.addColorStop(0.35, 'rgba(255,226,170,0.04)'); gr.addColorStop(0.7, 'rgba(60,20,30,0.02)'); gr.addColorStop(1, 'rgba(50,15,30,0.26)'); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0); }
  g.restore();
  if (o.over) o.over(g);
  // 近側的腳：大腿、肩膀只留一條淡淡的弧線，越往腳掌線越清楚
  const late = [];
  for (const L of nearL) {
    const pit = () => {
      const n = L.p2.length, cut = L.front ? 0.5 : 0.46; g.lineWidth = I * 2;
      for (const c of tubeSides(L.p2)) for (const [a, b, al] of [[0.1, 0.22, 0.16], [0.2, 0.34, 0.34], [0.32, cut, 0.55], [L.front ? 0.46 : 0.6, 1, 0.95]]) { const k = c.slice(Math.floor(a * (n - 1)), Math.ceil(b * (n - 1)) + 1); if (k.length < 2) continue; g.strokeStyle = hexA(P.out, al); g.lineCap = 'butt'; curvePath(g, k); g.stroke(); }
      g.lineCap = 'round'; g.fillStyle = P.out; g.fill(L.pawI); drawLegFill(g, J, L, P, o); drawPaw(g, J, L, P, o); };
    if ((L.front && ((L.sd > 0 && q.oa > 0.5) || (L.sd < 0 && q.ob > 0.5)))) late.push(pit); else pit();
  }
  if (tailOver) drawTail(g, J, P, o);
  if (o.neck) o.neck(g);
  if (!headBehind) {
    // 頭：下巴、臉頰壓在身體上的地方補一條線
    g.save(); g.clip(bodyI); g.fillStyle = hexA(P.out, 0.8); if (J.hn(0, -0.35, 1) > -0.2) g.fill(headPath(J, q, I * 0.7)); g.restore();
    drawHeadRig(g, J, q, P, o);
  }
  drawWhiskers(g, J, q, P, det);
  for (const f of late) f();
}
