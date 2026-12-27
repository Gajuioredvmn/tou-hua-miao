// ================= 立體的貓：骨架 → 骨頭矩陣 =================
const CB = { sp: 0, lf: [9, 15, 21, 27], tail: 33, head: 39, jaw: 40, earR: 41, earL: 42, gul: 43, tng: 44, nape: 45, hat: 46 }, CSP = [0, 3, 6, 9, 12, 15, 18, 21, 25];
const LEG_CAP = 0.7;   // 大腿、肩膀最上面那一塊跟著身體，不會跟著腿轉出來
// 每一節的座標系：[X, Y, Z, 位置]（X 往前、Y 往背、Z 往右）
function catNodes(J, q) {
  const N = [], sp = J.sp, fr = (Y, S, T, k = [1, 1, 1]) => { const Z = V3.norm(V3.add(S, Y, -V3.dot(S, Y))), X = V3.cross(Y, Z); return [V3.mul(X, k[0]), V3.mul(Y, k[1]), V3.mul(Z, k[2]), T]; };
  for (let i = 0; i < 9; i++) { const j = CSP[i], a = sp[CSP[Math.max(0, i - 1)]].p, b = sp[CSP[Math.min(8, i + 1)]].p, t = V3.norm(V3.sub(b, a)), e = sp[j], Y = V3.norm(V3.add(e.D, t, -V3.dot(e.D, t))), Z = V3.cross(t, Y); N.push([V3.mul(t, V3.len(V3.sub(b, a))), V3.mul(Y, e.r), V3.mul(Z, e.r), e.p]); }
  for (const L of J.legs) {
    const [A, K, Hk, W] = L.pts.map(p => p[0]), S = L.front ? J.Sc : J.Sp, d1 = V3.sub(K, A), d2 = V3.sub(Hk, K), d3 = V3.sub(W, Hk), u1 = V3.norm(d1), u2 = V3.norm(d2), u3 = V3.norm(d3), l1 = V3.len(d1), l2 = V3.len(d2), l3 = V3.len(d3), up = u => V3.mul(u, -1);
    N.push(fr(V3.norm(V3.mix(up(u1), L.front ? J.Dc : J.Dp, LEG_CAP)), S, A, [1, l1, 1]), fr(up(u1), S, V3.mix(A, K, 0.5), [1, l1, 1]), fr(up(V3.norm(V3.add(u1, u2))), S, K, [1, (l1 + l2) / 2, 1]), fr(up(u2), S, V3.mix(K, Hk, 0.5), [1, l2, 1]), fr(up(V3.norm(V3.add(u2, u3))), S, Hk, [1, (l2 + l3) / 2, 1]));
    const X = L.fd, Z = V3.norm(V3.add(S, X, -V3.dot(S, X))), Y = V3.cross(Z,X), p = L.press83;
    // 肉球接地時壓扁、向兩旁攤開，掌心往下降以免腳底浮起。
    N.push(p ? [V3.mul(X,1+.09*p), V3.mul(Y,1-.24*p), V3.mul(Z,1+.19*p), V3.add(W,Y,-.23*p)] : [X,Y,Z,W]);
  }
  const T = J.tail.map(p => p[0]), S = J.Sp; { const P = []; const n = T.length - 1; for (let i = 0; i < 6; i++) { const f = i / 5 * n, k = Math.min(n - 1, Math.floor(f)); P.push(V3.mix(T[k], T[k + 1], f - k)); } let Sp = S; for (let i = 0; i < 6; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(5, i + 1)], t = V3.sub(b, a), l = V3.len(t), f = fr(V3.mul(t, 1 / l), Sp, P[i], [1, l, 1]); Sp = f[2]; N.push(f); } }   // 每一節接著上一節轉，尾巴捲起來才不會打結
  return N;
}
const m34 = f => { const [X, Y, Z, T] = f; return [X[0], Y[0], Z[0], T[0], X[1], Y[1], Z[1], T[1], X[2], Y[2], Z[2], T[2]]; };
const mulM = (a, b) => { const o = new Array(12); for (let r = 0; r < 3; r++) { for (let c = 0; c < 4; c++) o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0); } return o; };
const invM = m => { const [a, b, c, x, d, e, f, y, g, h, i, z] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = 1 / (a * A + b * B + c * C), r = [A * D, (c * h - b * i) * D, (b * f - c * e) * D, 0, B * D, (a * i - c * g) * D, (c * d - a * f) * D, 0, C * D, (b * g - a * h) * D, (a * e - b * d) * D, 0]; for (let k = 0; k < 3; k++) r[k * 4 + 3] = -(r[k * 4] * x + r[k * 4 + 1] * y + r[k * 4 + 2] * z); return r; };
let CREST = null;
function catRest() {
  if (CREST) return CREST; const q = Object.assign({}, CAT_REST, { cam: 0, hy: 0, hp: 0, hr: 0, breath: 0, ny: 0, ty: 0, long: false }), J = catSolve(q, 0, 0), N = catNodes(J, q), Jl = catSolve(Object.assign({}, q, { long: true }), 0, 0), Nl = catNodes(Jl, q); return CREST = { N, NL: Nl, inv: N.map(f => invM(m34(f))), invL: Nl.map(f => invM(m34(f))), J, head: m34([J.hf, J.hu, J.hs, J.H]) };
}
// 頂點跟骨頭的關係：找最近的那一段（平滑）
function chainW(P, x, y, z, base, sg = 1.5) { let sw = 0, st = 0; const D = []; let m = 1e9; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], d = V3.sub(b, a), l = V3.dot(d, d) || 1, t = clamp(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l, 0, 1), e = Math.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t); D.push([i + t, e]); m = Math.min(m, e); } for (const [t, e] of D) { const w = Math.exp(-((e - m) * (e - m)) / (sg * sg) - (e - m) * 1.2); sw += w; st += w * t; } const [i, j, w] = lerpW(st / sw, P.length); return [base + i, base + j, w, 1]; }
CG_BIND.cbody = (x, y, z) => chainW(catRest().N.slice(0, 9).map(f => f[3]), x, y, 0, 0, 2.2);
CG_BIND.clegf = (x, y, z) => chainW(catRest().N.slice(9, 15).map(f => f[3]), x, y, z, 0, 0.9);
CG_BIND.clegh = (x, y, z) => chainW(catRest().N.slice(21, 27).map(f => f[3]), x, y, z, 0, 1.0);
CG_BIND.ctaill = (x, y, z) => chainW(catRest().NL.slice(33, 39).map(f => f[3]), x, y, z, 0, 1.0);
CG_BIND.ctail = (x, y, z) => chainW(catRest().N.slice(33, 39).map(f => f[3]), x, y, z, 0, 1.0);
// 後頸：頭轉過去的時候，後腦勺下面那一塊要跟著脖子，不能跟著頭甩出來
CG_BIND.chead = (x, y, z) => [0, CB.nape - CB.head, sst(2.7, 5.3, -(x * 0.77 + y * 0.64)), 1];
// 鬍鬚：從鬍鬚墊長出來，根部粗、尾巴細，有一點弧度
function whiskers3() {
  const P = [], N = [], A = [], I = [], n = 8, tube = (a, b, c, r0) => { const q = [0, 1, 2].map(k => 2 * b[k] - (a[k] + c[k]) / 2), at = P.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, p = [0, 1, 2].map(k => u * u * a[k] + 2 * u * t * q[k] + t * t * c[k]), d = V3.norm([0, 1, 2].map(k => 2 * u * (q[k] - a[k]) + 2 * t * (c[k] - q[k]))), X = V3.norm(V3.cross(d, [0.3, 1, 0.2])), Y = V3.cross(X, d), r = r0 * (1 - t * 0.86); for (let j = 0; j < 4; j++) { const w = j * Math.PI / 2, v = V3.add(V3.mul(X, Math.cos(w)), Y, Math.sin(w)); P.push(...V3.add(p, v, r)); N.push(...v); A.push(1); } } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a0 = at + i * 4 + j, a1 = at + i * 4 + (j + 1) % 4; I.push(a0, a1, a0 + 4, a1, a1 + 4, a0 + 4); } };
  for (const s of [-1, 1]) { for (const [y, dy, L] of [[-2.2, 1.5, 6.6], [-2.55, 0.35, 8.0], [-2.9, -0.95, 8.4], [-3.2, -2.4, 7.6]]) tube([6.0, y, s * 2.0], [5.9, y + dy * 0.35 + 0.75, s * (2.0 + L * 0.5)], [4.4 - L * 0.12, y + dy, s * (2.0 + L)], 0.095); for (const l of [1.7, 1.25]) tube([4.9, 2.75, s * 2.7], [4.9, 2.75 + l * 0.9, s * (3.1 + l * 0.2)], [4.4, 2.75 + l * 1.5, s * (3.9 + l * 0.35)], 0.035); }
  CG_LIB.c_whisk = { n: P.length / 3, f: I.length, P: new Float32Array(P), N: new Float32Array(N), A: new Float32Array(A), I: new Uint16Array(I), b: 'rigid' };
}
const HEAD_S = 1.09;
// 躺下來、翻肚、蜷著睡的時候，帽子先拿下來放在旁邊的地板上（戴著會陷進地板裡）
const hatTilt = J => J.flat ? smooth(clamp((0.72 - J.hu[1]) / 0.34, 0, 1)) : 0;
const quatM = (X, Y, Z) => { const t = X[0] + Y[1] + Z[2]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(Y[2] - Z[1]) / s, (Z[0] - X[2]) / s, (X[1] - Y[0]) / s, s / 4]; } else if (X[0] > Y[1] && X[0] > Z[2]) { const s = Math.sqrt(1 + X[0] - Y[1] - Z[2]) * 2; q = [s / 4, (Y[0] + X[1]) / s, (Z[0] + X[2]) / s, (Y[2] - Z[1]) / s]; } else if (Y[1] > Z[2]) { const s = Math.sqrt(1 + Y[1] - X[0] - Z[2]) * 2; q = [(Y[0] + X[1]) / s, s / 4, (Z[1] + Y[2]) / s, (Z[0] - X[2]) / s]; } else { const s = Math.sqrt(1 + Z[2] - X[0] - Y[1]) * 2; q = [(Z[0] + X[2]) / s, (Z[1] + Y[2]) / s, s / 4, (X[1] - Y[0]) / s]; } return q; };
const matQ = ([x, y, z, w]) => [[1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)], [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)], [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]];
function hatAt(J, q) { // → null（戴在頭上）或 { k, p 放在哪, m 矩陣 }
  const k0 = q.hk === undefined ? Math.max(hatTilt(J), smooth(clamp((q.tuck || 0) * 1.4 - 0.2, 0, 1))) : q.hk; if (k0 <= 0.001) return null; const k = smooth(k0), sx = J.F[0] < 0 ? -1 : 1, p = [J.C[0] + 18 * sx, 0.1, 19], a = Math.PI / 2 - 0.5 * sx, Q0 = quatM(J.hf, J.hu, J.hs), Q1 = quatM([Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]), s = Q0[0] * Q1[0] + Q0[1] * Q1[1] + Q0[2] * Q1[2] + Q0[3] * Q1[3] < 0 ? -1 : 1, Q = Q0.map((v, i) => v + (Q1[i] * s - v) * k), l = Math.hypot(...Q) || 1, [X, Y, Z] = matQ(Q.map(v => v / l)), c = V3.add(V3.mix(J.h(0, 4.6, 0), p, k), [0, 1, 0], Math.sin(Math.PI * k) * 7);
  return { k, p, m: m34([X, Y, Z, V3.add(c, Y, -4.6)]) };
}
function catBones(J, q, long) {
  const R = catRest(), N = catNodes(J, q), B = new Float32Array(CG_NB * 12), put = (i, m) => { for (let k = 0; k < 12; k++) B[i * 12 + k] = m[k]; };
  // 右腳的網格也拿來當左腳：先左右翻，再接上左腳的骨頭
  N.forEach((f, i) => { let m = mulM(m34(f), (long && i >= 33 ? R.invL : R.inv)[i]); if ((i >= 15 && i < 21) || (i >= 27 && i < 33)) m = mulM(m, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0]); if (i === 8) put(CB.nape, mulM(m, R.head)); put(i, m); });
  const h = [V3.mul(J.hf, HEAD_S), V3.mul(J.hu, HEAD_S), V3.mul(J.hs, HEAD_S * 1.065), J.H], hm = m34(h); put(CB.head, hm); { const h1 = hatAt(J, q); put(CB.hat, h1 ? h1.m : hm); }
  // 嘴：喵的時候張一半，打呵欠可以張到快一個拳頭；喉嚨和嘴角的皮跟著轉一半，舌頭可以伸出來（舔、吐舌頭）
  { const mo = clamp(q.mo || 0, 0, 2), tg = clamp(q.tg || 0, 0, 1), ja = mo <= 1 ? mo * 0.5 : 0.5 + (mo - 1) * 0.42, R2 = (a, px, py, dx = 0, dy = 0) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, px - c * px + s * py + dx, s, c, 0, py - s * px - c * py + dy, 0, 0, 1, 0]; };
    const J2 = mulM(hm, R2(-ja, 0.6, -2.4)); put(CB.jaw, J2); put(CB.gul, mulM(hm, R2(-ja * 0.5, 0.6, -2.4))); put(CB.tng, mulM(J2, R2(Math.max(0, mo - 1) * 0.34 - tg * 0.3, 2.6, -3.1, tg * 2.5, tg * 0.32))); }
  for (const s of [1, -1]) { const E = earGeo(J, q, s), hd = v => V3.mul(V3.add(V3.add(V3.mul(J.hs, v[0]), J.hu, v[1]), J.hf, v[2]), HEAD_S), X = hd(E.nf), Y = hd(E.d), Z = V3.cross(X, Y); put(s > 0 ? CB.earR : CB.earL, m34([X, V3.mul(Y, E.L / 8.30), V3.mul(Z, s * 1.04), J.h(E.base[0]*HEAD_S*1.065,E.base[1]*HEAD_S,E.base[2]*HEAD_S)])); }
  return B;
}
// ================= 毛色：把一隻貓的花紋一根一根畫成貼圖 =================
// 貼圖切成幾塊：身體（橫＝屁股到脖子、直＝背到肚子，左右對稱）、前腳、後腳、尾巴、頭（以鼻子為中心攤開）、耳朵
const COAT_W = 2048, COAT_H = 1024, CR = { body: [0, 0, 1024, 420], legf: [0, 424, 510, 200], legh: [514, 424, 510, 200], tail: [0, 628, 510, 150], ear: [514, 628, 250, 390], head: [1026, 0, 1020, 1020] };
const crUV = (r, u, v) => [(r[0] + 1 + clamp(u, 0, 1) * (r[2] - 2)) / COAT_W, (r[1] + 1 + clamp(v, 0, 1) * (r[3] - 2)) / COAT_H];
const arcOf = N => { const S = [0]; for (let i = 1; i < N.length; i++) S.push(S[i - 1] + V3.len(V3.sub(N[i], N[i - 1]))); return S; };
const chainAt = (N, t) => { const i = clamp(Math.floor(t), 0, N.length - 2), f = t - i; return [V3.mix(N[i], N[i + 1], f), i, f]; };
let _cu = null; const cu = () => _cu || (_cu = (() => { const n = catRest().N.map(f => f[3]), o = { body: n.slice(0, 9), legf: n.slice(9, 15), legh: n.slice(21, 27), tail: n.slice(33, 39), tailL: catRest().NL.slice(33, 39).map(f => f[3]) }; for (const k in o) { o[k] = { N: o[k], S: arcOf(o[k]) }; o[k].L = o[k].S[o[k].S.length - 1]; } return o; })());
const chainUV = (key, ang) => (x, y, z, t) => { const c = cu()[key], [p, i, f] = chainAt(c.N, t), s = lerp(c.S[i], c.S[i + 1], f); return crUV(CR[key], s / c.L, ang(x - p[0], y - p[1], z - p[2]) / Math.PI); };
CG_UV.cbody = (x, y, z, t) => { const c = cu().body, [p, i, f] = chainAt(c.N, t), s = lerp(c.S[i], c.S[i + 1], f), a = c.N[Math.max(0, i)], b = c.N[Math.min(8, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, dx = x - p[0], dy = y - p[1], up = (-ty * dx + tx * dy) / l; return crUV(CR.body, s / c.L, Math.atan2(Math.abs(z), up) / Math.PI); };
CG_UV.clegf = chainUV('legf', (dx, dy, dz) => Math.abs(Math.atan2(dx, dz))); CG_UV.clegh = chainUV('legh', (dx, dy, dz) => Math.abs(Math.atan2(dx, dz)));
// 腿的最上面：花紋慢慢換成身體那一塊的，才不會像插上去的
const legTop = (front, lo, hi) => (x, y, z, t) => { const c = cu()[front ? 'legf' : 'legh'], [, i, f] = chainAt(c.N, t), u = lerp(c.S[i], c.S[i + 1], f) / c.L, w = smooth(clamp((hi - u) / (hi - lo), 0, 1)); const b = CG_BIND.cbody(x, y, z), q = CG_UV.cbody(x, y, z, b[0] + b[2]); return [q[0], Math.max(q[1], (CR.body[1] + CR.body[3] * 0.17) / COAT_H), w]; };
CG_UV.clegf2 = legTop(1, 0.16, 0.36); CG_UV.clegh2 = legTop(0, 0.10, 0.34);
CG_UV.ctail = (x, y, z, t) => { const c = cu().tail, [p, i, f] = chainAt(c.N, t); return crUV(CR.tail, lerp(c.S[i], c.S[i + 1], f) / c.L, Math.abs(Math.atan2(z, -(x - p[0]) + 0.3 * (y - p[1]))) / Math.PI); };
CG_UV.ctaill = (x, y, z, t) => { const c = cu().tailL, [p, i, f] = chainAt(c.N, t); return crUV(CR.tail, lerp(c.S[i], c.S[i + 1], f) / c.L, Math.abs(Math.atan2(z, -(x - p[0]) + 0.3 * (y - p[1]))) / Math.PI); };
// 頭：以正前方為中心，離中心越遠＝越往後腦
const HK = 0.74, headUV = (a, b, c) => { const l = Math.hypot(a, b, c) || 1, th = Math.acos(clamp(c / l, -1, 1)) / Math.PI, r = Math.pow(th, HK) * 0.5, k = Math.hypot(a, b) || 1e-6; return [0.5 + a / k * r, 0.5 - b / k * r]; };
const headDirUV = (u, v) => { const x = u - 0.5, y = 0.5 - v, r = Math.hypot(x, y), th = Math.min(1, Math.pow(Math.min(1, r * 2), 1 / HK)) * Math.PI, s = Math.sin(th) / (r || 1e-6); return [x * s, y * s, Math.cos(th)]; };
CG_UV.chead = CG_UV.cjaw = (x, y, z) => { const [u, v] = headUV(z, y + 0.6, x + 0.6); return crUV(CR.head, u, v); };
CG_UV.cear = (x, y, z) => crUV(CR.ear, clamp(z / 6.6 + 0.5, 0, 1) * 0.5 + (x > earMid(y) ? 0 : 0.5), 1 - clamp((y + 1.6) / 9.2, 0, 1));
const earMid = y => -1.18 + y * 0.13;
const rgbOf = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const nz1 = (() => { const T = new Float32Array(4096); let s = 1234567; for (let i = 0; i < 4096; i++) { s = (s * 16807) % 2147483647; T[i] = s / 2147483647; } const h = (x, y) => T[((x * 57 + y * 131) % 4096 + 4096) % 4096]; return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h(X, Y), h(X + 1, Y), u), lerp(h(X, Y + 1), h(X + 1, Y + 1), u), v); }; })();
// 每一塊的顏色函式：給位置（0～1），回傳顏色 [r,g,b]
const COAT_KIND = { '#f6f1e8#e08a3c': 'calico', '#f4f0ea#9a8a7a': 'cow', '#f8f6f2#ebe6de': 'solid', '#f8f8fc#e4e4f0': 'solid', '#fcfcff#ececf4': 'solid', '#2e2b36#26232d': 'solid', '#1e1c24#16141a': 'solid', '#3a3036#1a1418': 'tux', '#f0e8dc#8a7a6a': 'cow' };
const kindOf = P => P.kind || COAT_KIND[P.fur + P.stripe] || 'tabby';
function coatFns(P) {
  const kind = kindOf(P), hero = P.main || P.fur === TAB0.fur && P.stripe === TAB0.stripe;
  const K = {}; for (const k of ['fur', 'furL', 'furD', 'stripe', 'white', 'belly', 'bellyL', 'spine', 'tailC', 'tip', 'paw', 'ear', 'earB', 'brow', 'chest']) K[k] = rgbOf(P[k] || P.fur); const pl = P.plain || kind !== 'tabby' ? 0 : 1, L = cu(); if (kind === 'tabby') { K.belly = mix3(K.belly, [232, 206, 168], 0.42); K.bellyL = mix3(K.bellyL, [240, 222, 194], 0.55); }   // 肚子是奶茶色，不是亮橘色
 
  // 主角的暖棕虎斑與奶油色毛尖，保留深色脊線、麒麟尾。
  if (hero && !P.silver86) Object.assign(K, {
    fur: [191, 125, 71], furL: [240, 176, 108], furD: [145, 83, 54],
    stripe: [83, 45, 34], spine: [67, 41, 34], brow: [255, 216, 153],
    ear: [248, 154, 132], earB: [120, 65, 44], white: [255, 244, 224],
    chest: [255, 231, 194], paw: [247, 208, 154], bellyL: [255, 213, 155]
  });
  const body = (u, v) => {
    const s = u * L.body.L, n = nz1(s * 0.9, v * 9) - 0.5, n2 = nz1(s * 2.7 + 9, v * 22) - 0.5; let c = mix3(K.furD, K.fur, sst(0.02, 0.3, v)); c = mix3(c, K.furL, sst(0.3, 0.62, v) * 0.6); c = mix3(c, K.belly, sst(0.66, 0.84, v + n * 0.08)); c = mix3(c, K.bellyL, sst(0.84, 0.97, v + n * 0.06) * 0.8);
    const ch = hero ? sst(18.5, 22.5, s) * sst(0.47, 0.66, v + n * 0.05) : sst(20.5, 24, s) * sst(0.62, 0.8, v + n * 0.07); c = mix3(c, K.chest || K.bellyL, ch * (hero ? 0.97 : 0.7)); c = mix3(c, K.white, sst(26.5, 30, s) * sst(0.74, 0.9, v) * 0.9);
    if (!pl) return c; let m = 0;
    for (let k = 0; k < (hero ? 7 : 10); k++) { const c0 = 0.7 + k * (hero ? 3.50 : 2.42), end = [0.7, 0.62, 0.78, 0.66, 0.8, 0.7, 0.8, 0.68, 0.72, 0.6][k], ce = c0 - 0.9 * Math.sin(v * 3.3) + (nz1(k * 7.3, v * 6) - 0.5) * 0.75 + v * 0.5, w = (hero ? 0.95 : 0.66) * (0.55 + 0.45 * Math.sin(Math.min(1, v / end) * 2.7)) + n2 * (hero ? 0.21 : 0.42), d = Math.abs(s - ce); m = Math.max(m, sst(w + 0.2, w - 0.22, d) * sst(end + 0.04, end - 0.12, v) * sst(0.05, 0.14, v) * (0.82 + 0.18 * sst(0.3, 0.7, nz1(s * 1.7, v * 13 + k)))); if (hero) continue; const e2 = c0 + 1.2 - 0.8 * Math.sin(v * 3.0) + (nz1(k * 3.1 + 40, v * 8) - 0.5) * 0.7, w2 = 0.2 + n2 * 0.25; m = Math.max(m, sst(w2 + 0.16, w2 - 0.14, Math.abs(s - e2)) * sst(0.16, 0.24, v) * sst(0.56, 0.42, v + (k % 3) * 0.05) * 0.55); }
    for (const [a, w] of [[25.6, 0.7], [28.6, 0.6]]) { const e = a + Math.sin(v * 5) * 0.6 + n * 0.6; m = Math.max(m, sst(w + 0.2, w - 0.2, Math.abs(s - e)) * sst(0.24, 0.42, v) * 0.85); } for (const [a, b, r] of [[3.5, 0.8, 0.6], [7.2, 0.84, 0.55], [10.8, 0.82, 0.6], [14.6, 0.85, 0.55], [18.2, 0.83, 0.5]]) { const d = Math.hypot(s - a, (v - b) * 14); m = Math.max(m, sst(r + 0.3, r - 0.2, d + n2) * 0.6); }
    c = mix3(c, K.stripe, m * 0.92 * (hero ? sst(25.5, 20.2, s) : 1)); return mix3(c, K.spine, sst(0.085, 0.03, v + n * 0.03 + 0.012 * Math.sin(s * 1.3)) * 0.95);
  };
  const leg = (front) => (u, v) => { // v：0 外側、1 內側
    const n = nz1(u * 26, v * 7) - 0.5; let c = mix3(front ? K.fur : K.fur, K.furL, sst(0.3, 0.6, v) * 0.5); c = mix3(c, mix3(mix3(K.belly, K.fur, 0.62), [60, 34, 30], 0.2), sst(0.5, 0.8, v + n * 0.1) * (1 - sst(0.72, 0.86, u) * 0.5)); c = mix3(c, K.paw, sst(hero ? 0.79 : 0.88, hero ? 0.85 : 0.95, u + n * 0.02)); if (!pl) return c; let m = 0;
    const B = hero ?
      (front ? [[0.26, 0.028, 0.45], [0.41, 0.035, 0.93], [0.56, 0.035, 0.94], [0.70, 0.029, 0.93]] :
        [[0.24, 0.029, 0.80], [0.44, 0.035, 0.89], [0.57, 0.03, 0.84], [0.70, 0.026, 0.7]]) :
      front ? [[0.2, 0.026, 0.8], [0.31, 0.024, 0.9], [0.42, 0.024, 1], [0.52, 0.022, 1], [0.62, 0.022, 1], [0.71, 0.02, 0.95], [0.8, 0.018, 0.8]] : [[0.05, 0.028, 0.9], [0.15, 0.03, 1], [0.255, 0.03, 1], [0.36, 0.026, 1], [0.46, 0.024, 0.9], [0.55, 0.022, 0.9], [0.64, 0.02, 0.8], [0.76, 0.016, 0.6]];
    for (const [a, w, k] of B) { const e = a + Math.sin(v * 4 + a * 20) * 0.012 + n * 0.02 + (front ? -0.02 : 0.05) * Math.sin(v * 3.14), d = Math.abs(u - e), ww = w * (1 - 0.35 * v); m = Math.max(m, sst(ww + 0.007, ww - 0.008, d) * k * (1 - sst(0.5, 0.86, v) * 0.75)); } if (!front) m = Math.max(m, sst(0.74, 0.8, u) * sst(0.2, 0.5, v) * 0.3); return mix3(c, K.stripe, m * 0.92);
  };
  const tail = (u, v) => { const n = nz1(u * 20, v * 6) - 0.5; let c = mix3(K.furD, K.tailC, sst(0.05, 0.4, v)); c = mix3(c, K.belly, sst(0.7, 1, v) * 0.5); let m = 0; if (pl) for (const a of P.long ? [0.12, 0.25, 0.38, 0.51, 0.64, 0.76] : [0.16, 0.36, 0.55]) m = Math.max(m, sst(0.055, 0.035, Math.abs(u - a - 0.02 * Math.sin(v * 5) + n * 0.03) * (P.long ? 1.4 : 1)) * (0.7 + 0.3 * (1 - v))); m = Math.max(m * 0.9, 0); c = mix3(c, K.stripe, m); return mix3(c, K.tip, sst(P.long ? 0.84 : 0.72, P.long ? 0.9 : 0.78, u + n * 0.05)); };
  const LN = []; if (pl) { for (const l of hero ? [-2.1, 0, 2.1] : [-2.75, -1.45, 0, 1.45, 2.75]) { const k = Math.abs(l), pts = []; for (let i = 0; i <= 8; i++) { const t = (24 + k * 3.4 + i * 17) * D2R, x = l * (1 + i * 0.05) * (i === 0 ? 0.8 : 1), rr = Math.sqrt(Math.max(1, 37 - x * x * 0.55)); pts.push([x, Math.sin(t) * rr, Math.cos(t) * rr]); } LN.push([pts, hero ? (k > 2 ? 0.55 : 0.67) : k > 2 ? 0.42 : k > 1 ? 0.52 : 0.4, 1]); }
    for (const s of [-1, 1]) LN.push([[[s * 4.5, 0.9, 4.2], [s * 5.4, 0.5, 2.4], [s * 6.2, -0.6, 0], [s * 5.9, -1.8, -2.4], [s * 4.6, -3, -4]], 0.46, 1], [[[s * 3.9, -1.5, 4.2], [s * 5.2, -2.2, 2.3], [s * 5.7, -3.4, 0]], 0.34, 0.95], [[[s * 3.6, 3.3, 4.2], [s * 4.9, 3.1, 2.4], [s * 5.9, 2.0, 0], [s * 5.8, 1.2, -2.6]], 0.3, 0.8], [[[s * 1.5, 0.3, 5.6], [s * 1.55, -0.9, 5.9], [s * 1.9, -1.9, 5.8]], 0.2, hero ? 0 : 0.75], [[[s * 2.1, 2.5, 5.2], [s * 3.1, 2.7, 4.6], [s * 4.0, 2.4, 4.0]], 0.24, 0.6]); }
  const segs = LN.map(([p, w, k]) => ({ p: p.map(q => V3.norm(q)), w: w / 6, k }));
  const head = (u, v) => {
    const d = headDirUV(u, v), [a, b, c0] = d, X = a * 6, Y = b * 6, Z = c0 * 6, n = nz1(X * 1.6 + 20, Y * 1.6 + Z * 1.1 + 20) - 0.5; const nf = sst(-0.12, -0.62, c0 + n * 0.12) * sst(0.55, -0.05, b + n * 0.1);   // 後腦勺下面、耳朵後面：花紋慢慢淡掉，跟脖子接在一起
    let c = mix3(K.fur, K.furD, sst(0.25, 0.9, b) * 0.75); c = mix3(c, K.furD, sst(0.1, -0.5, c0) * 0.55 * (1 - nf)); c = mix3(c, K.furL, nf * 0.25); const el = (x, y, z, r) => Math.hypot(X - x, Y - y, (Z - z)) / r;
    for (const s of [-1, 1]) { c = mix3(c, K.furL, sst(1.1, 0.35, el(s * 3.9, -1.6, 3.7, 3.1)) * 0.85); c = mix3(c, K.brow, sst(1, 0.3, el(s * 2.7, 2.35, 4.6, 1.7)) * 0.75); c = mix3(c, K.brow, sst(1, 0.4, el(s * 3.0, -1.35, 5.0, 1.5)) * 0.6); } c = mix3(c, rgbOf(P.nosebr || P.brow || P.furL), sst(1, 0.2, Math.hypot(X / 1.35, (Y - 0.2) / 3.0)) * (Z > 0 ? 0.6 : 0));
    let m = 0; for (const S of segs) { let e = 9; for (let i = 0; i < S.p.length - 1; i++) { const p = S.p[i], q = S.p[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], t = clamp(((a - p[0]) * dx + (b - p[1]) * dy + (c0 - p[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1), x = a - p[0] - dx * t, y = b - p[1] - dy * t, z = c0 - p[2] - dz * t, r = Math.sqrt(x * x + y * y + z * z) + ((i === 0 && t === 0) || (i === S.p.length - 2 && t === 1) ? 0.01 : 0); if (r < e) e = r; } m = Math.max(m, sst(S.w * 1.35 + n * 0.05, S.w * 0.65 + n * 0.05, e) * S.k); } c = mix3(c, K.stripe, m * 0.92 * (1 - nf * 0.9));
    let w = 0; for (const s of [-1, 1]) w = Math.max(w, sst(1.08, 0.74, el(s * 1.6, -2.5, 4.9, 2.35) + n * 0.12), sst(1.05, 0.6, el(s * 2.2, -4.6, 2.8, 2.6) + n * 0.12) * 0.9); w = Math.max(w, sst(1.05, 0.7, el(0, -4.4, 4, 2.6) + n * 0.1));
    if (hero && Z > 0) {
      const x = Math.abs(X), y = Y + n * 0.12;
      // 兩頰向外揚起，鼻樑留一道淺色的細線。
      const milk = Math.min(Math.hypot((x - 1.7) / 2.6, (y + 2.65) / 2.05), Math.hypot(x / 0.8, (y + 0.9) / 2.3));
      w = Math.max(w, sst(1.02, 0.73, milk) * sst(1.3, 3.7, Z));
      c = mix3(c, K.brow, sst(1.2, 0.36, Math.hypot((x - 2.74) / 1.35, (y - 2.55) / 0.54)) * sst(2.4, 4.0, Z));
    } return mix3(c, K.white, w * 0.96);
  };
  const ear = (u, v) => { const back = u > 0.5, x = (back ? u - 0.5 : u) * 2 - 0.5, y = 1 - v, n = nz1(u * 30, v * 14) - 0.5; if (back) { let c = mix3(K.fur, K.earB, sst(0.2, 0.7, y)); return mix3(c, K.stripe, sst(0.82, 0.95, y) * 0.9 * (pl || 0.3)); } const e = Math.abs(x) / Math.max(0.05, 0.42 * (1 - y * 0.9)); let c = mix3(K.ear, mix3(K.ear, [120, 50, 44], 0.45), sst(0.55, 0.05, y)); c = mix3(c, K.fur, sst(0.72, 0.95, e)); return mix3(c, K.white, sst(0.5, 0.85, nz1(x * 26, y * 3.2)) * sst(0.62, 0.15, y) * sst(0.15, 0.6, e + n * 0.2) * 0.7); };
  if (kind !== 'tabby') { // 色塊：三花（橘＋黑）、乳牛（灰褐）、燕尾服（白胸口、白襪子）
    const DK = [46, 38, 44], spot = (a, b, s, th) => sst(th - 0.045, th + 0.045, nz1(a, b) * 0.72 + nz1(a * 2.3 + 7, b * 2.3 + s) * 0.28), W = K.white, wrap = (f, key) => (u, v) => {
      let c = f(u, v); if (kind === 'solid') return c; const n = nz1(u * 40, v * 30) - 0.5;
      if (kind === 'tux') { if (key === 'body') { const s = u * L.body.L; return mix3(c, K.white, sst(19, 24, s + n) * sst(0.62, 0.76, v + n * 0.05)); } if (key === 'legf' || key === 'legh') return mix3(c, K.white, sst(0.8, 0.84, u + n * 0.03)); return c; }
      if (key === 'head') { const [a, b, z] = headDirUV(u, v); if (z > 0.2 && b < -0.28) return W; const mid = Math.abs(a + n * 0.12); if (kind === 'calico') { const k = sst(0.10, 0.17, mid) * sst(-0.42, -0.26, b + n * 0.1); return mix3(W, a > 0 ? K.stripe : DK, k); } return mix3(W, K.stripe, sst(0.13, 0.2, mid) * sst(-0.2, -0.05, b + n * 0.1) * sst(-0.9, 0.3, b + 0.6)); }
      if (key === 'ear') return u > 0.5 ? (kind === 'calico' ? K.stripe : K.stripe) : c; if (key === 'tail') return kind === 'calico' ? mix3(K.stripe, DK, sst(0.42, 0.5, u + n * 0.06)) : mix3(K.stripe, W, sst(0.8, 0.86, u)); 
      const X = key === 'body' ? u * L.body.L * 0.21 : u * 5 + (key === 'legh' ? 13 : 31), Y = v * (key === 'body' ? 2.6 : 1.6) + (key === 'body' ? 0 : 20), low = key === 'body' ? sst(0.86, 0.62, v) : sst(0.62, 0.4, u); let k1 = spot(X + 3.1, Y + 1.7, 5, 0.5) * low, k2 = kind === 'calico' ? spot(X + 11.3, Y + 8.2, 3, 0.56) * low : 0; c = mix3(W, K.bellyL, 0.15); c = mix3(c, K.stripe, k1); return mix3(c, DK, k2);
    }; return { body: wrap(body, 'body'), legf: wrap(leg(true), 'legf'), legh: wrap(leg(false), 'legh'), tail: wrap(tail, 'tail'), head: wrap(head, 'head'), ear: wrap(ear, 'ear') };
  }
  return { body, legf: leg(true), legh: leg(false), tail, head, ear };
}
// 一種花色畫一張：先鋪底色，再一根一根把毛畫上去（很多根，所以可以分很多格慢慢畫，不會卡住）
const coatId = P => (P.key || P.fur + P.stripe + P.white) + (P.long ? 'L' : 'B') + (P.plain ? 'p' : '');
function* coatSteps(P, W0, bare) {
  const sc = W0 / COAT_W, cv = makeCanvas(W0, COAT_H * sc), g = cv.getContext('2d'), F = coatFns(P); let sd = 97; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, css = (q, k) => `rgb(${clamp(q[0] * k, 0, 255) | 0},${clamp(q[1] * k, 0, 255) | 0},${clamp(q[2] * k, 0, 255) | 0})`; g.setTransform(sc, 0, 0, sc, 0, 0);
  for (const k in CR) {
    const [x, y, w, h] = CR[k], f = F[k], st = 3 / Math.max(0.5, sc), W = Math.ceil(w / st), H = Math.ceil(h / st), im = new ImageData(W, H), D = im.data; for (let j = 0; j < H; j++) { for (let i = 0; i < W; i++) { const q = f((i + 0.5) / W, (j + 0.5) / H), o = (j * W + i) * 4; D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = 255; } if (j % 12 === 11) yield; } const t = makeCanvas(W, H); t.getContext('2d').putImageData(im, 0, 0); const clip = () => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); }; clip(); g.imageSmoothingEnabled = true; g.drawImage(t, x, y, w, h);
    // 一根一根的毛：從根部的顏色長出來，往後順
    if (bare) { g.restore(); continue; } const lo = sc < 0.75, N = Math.round({ body: 15000, legf: 3400, legh: 3800, tail: 2600, ear: 700, head: 15000 }[k] * (lo ? 0.36 : 1)), pxu = { body: 29, legf: 24, legh: 21, tail: 30, ear: 40, head: 34 }[k]; g.lineCap = 'round';
    for (let i = 0; i < N; i++) {
      if (i % 420 === 419) { g.restore(); yield; clip(); g.lineCap = 'round'; }
      const u = R(), v = R(), q = f(u, v), a = R(), wh = sst(170, 245, Math.min(q[0], q[1], q[2])), lum = 1 + ((a < 0.2 ? 0.26 + R() * 0.16 : a < 0.45 ? -0.32 + R() * 0.12 : -0.1 + R() * 0.2)) * (1 - 0.72 * wh); let dx, dy, l = pxu * (0.5 + R() * 0.55), lw = pxu * (0.035 + R() * 0.03) * (lo ? 1.7 : 1);
      if (k === 'body') { dx = -1; dy = 0.18 + (R() - 0.5) * 0.35; } else if (k === 'head') { const X = u - 0.5, Y = v - 0.5, r = Math.hypot(X, Y) || 1; if (r > 0.5) continue; dx = X / r + (R() - 0.5) * 0.35; dy = Y / r + (R() - 0.5) * 0.35; l *= clamp(r * 3.2, 0.25, 0.9); lw *= 0.8; } else if (k === 'ear') { if (u < 0.5) { l *= 1.3; } dx = (R() - 0.5) * 0.4; dy = -1; } else { dx = 1; dy = (R() - 0.5) * 0.3; }
      g.strokeStyle = css(q, lum); g.globalAlpha = (P.main ? (k === "head" ? 0.28 : 0.13) : 0.5) + R() * (P.main ? 0.2 : 0.3); g.lineWidth = lw; const X = x + u * w, Y = y + v * h; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + dx * l * 0.5 + dy * l * 0.06, Y + dy * l * 0.5 - dx * l * 0.06, X + dx * l, Y + dy * l); g.stroke();
    }
    g.globalAlpha = 1; g.restore(); yield;
  }
  return cv;
}
// 毛色在背景一小段一小段慢慢畫（一格只花幾毫秒，不會卡）；還沒畫好之前先用一張簡單的（只有底色和花紋，沒有一根一根的毛）
const COAT_JOBS = new Map(); let COAT_SYNC = false;
function coatJob(P, W) { const k = coatId(P) + W; let it = COAT_JOBS.get(k); if (!it) COAT_JOBS.set(k, it = { g: coatSteps(P, W), v: null }); return it; }
function coat3(P) {
  const id = coatId(P); return { key: id, main: !!P.main, ready(W) { const k = id + W, it = coatJob(P, W); if (COAT_SYNC) while (!it.v) { const r = it.g.next(); if (r.done) it.v = r.value; } if (!it.v) return null; COAT_JOBS.delete(k); return it.v; }, quick() { const g = coatSteps(P, 512, true); for (;;) { const r = g.next(); if (r.done) return r.value; } } };
}
// 每一格花一點點時間畫排隊中的毛色；都畫完了回傳 false
function coatPump(ms) { const t = Date.now(); for (const it of COAT_JOBS.values()) { if (it.v) continue; do { const r = it.g.next(); if (r.done) it.v = r.value; } while (!it.v && Date.now() - t < ms); return true; } return false; }
// ---------- 臉（會動的部分）：眼睛、嘴角的線、鬍鬚根 ----------
const ONE_EYE = { '#e2852e#984210': 1, '#3a3036#1a1418': 2 };
// 花喵的動態面紋，眼皮隨原有表情和視線移動。
function drawHeroCat(g, q, P, o) {
  const open = clamp(q.eo, 0, 1.22), lid = clamp(q.lid, 0, 1), ink = '#3b2125';
  const oval = (c, x, y, w, h, tilt = 0) => {
    g.fillStyle = c; g.beginPath(); g.ellipse(x, y, w, h, tilt, 0, TAU); g.fill();
  };
  const glow = (c, x, y, w, h) => {
    g.save(); g.translate(x, y); g.scale(w, h);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    r.addColorStop(0, c); r.addColorStop(1, 'rgba(255,168,108,0)');
    oval(r, 0, 0, 1, 1); g.restore();
  };
  for (const side of [-1, 1]) {
    glow('rgba(255,109,95,0.8)', side * 4.22, 1.66, 1.77, 0.92);
    for (const [x,y] of [[3.82, 1.68],[4.32, 1.55],[4.09, 1.88]])
      oval('#ffe2ba',side*x,y,.073,.066);
  }
  if (o.mask) o.mask(g);
  for (const side of [-1, 1]) {
    if (q.xx > 0.5) { drawEye(g, FACE_J, q, P, side, 2); continue; }
    if (open <= .16) {
      const arc = q.arc || 0;
      g.beginPath(); g.moveTo(side * 1.25, .30 * arc);
      g.quadraticCurveTo(side*2.80, -.3 - 1.64*arc, side * 4.69, -.18+.32*arc);
      g.strokeStyle=ink; g.lineWidth=.35; g.stroke(); continue;
    }
    g.save(); g.translate(side * 2.95, -0.27); g.scale(side * .91, 1);
    const h = 1.78 * open, top = h * (1.03 - 1.5 * Math.max(0, lid - 0.14)), tilt = 0.12 + lid * 0.32;
    const eye = (k = 1) => {
      g.beginPath(); g.moveTo(-1.59*k,tilt);
      g.bezierCurveTo(-1.54*k,tilt-top*1.38*k, 1.98*k,-tilt-top*1.37*k, 1.93*k,-tilt);
      g.bezierCurveTo(1.86*k,h*1.25*k,-1.51*k,h*1.2*k,-1.59*k,tilt);
      g.closePath();
    };
    eye(1.16); g.fillStyle='rgba(255,220,158,.60)'; g.fill();
    eye(1.105); g.fillStyle=ink; g.fill();
    g.beginPath(); g.moveTo(1.83,-tilt-.64); g.quadraticCurveTo(2.12,-tilt-.37,2.57,-tilt-.88);
    g.quadraticCurveTo(2.36,-tilt-.23,1.85,-tilt+.14); g.fill();
    eye(); g.clip();
    const x = clamp(q.gx,-1,1)*.57*side - .15, y = -clamp(q.gy,-1,1)*.43;
    const iris = g.createLinearGradient(0, -1.5, 0, 1.5);
    const custom = P.eye !== TAB0.eye;
    iris.addColorStop(0, '#112833'); iris.addColorStop(.39, custom ? P.eyeD : '#146153');
    iris.addColorStop(.73, custom ? P.eye : '#63c49a'); iris.addColorStop(1, custom ? shade(P.eye,.3) : '#e3e98a');
    g.fillStyle=iris; g.fillRect(-3,-3,6,6);
    for (let i=0; i<15; i++) {
      const a = .14 + i * .20;
      oval(i%3 ? 'rgba(255,249,156,.48)' : 'rgba(11,73,50,.28)', x+1.53*Math.cos(a),y+1.46*Math.sin(a),.051,.15,a-1.57);
    }
    const pw = lerp(.32,1.49,Math.pow(clamp(q.pu,0,1),.65));
    const pupil = g.createLinearGradient(0,-1.15,0,1.4);
    pupil.addColorStop(0, '#29465a'); pupil.addColorStop(.52, '#171726'); pupil.addColorStop(1, '#2d1b2a');
    oval('rgba(7,33,35,.55)',x,y,pw+.10,1.5); oval(pupil,x,y,pw,1.37);
    glow('rgba(206,252,255,.53)', x-.61*side,y-.68,.91,.75);
    oval('#fffdf4',x-.59*side,y-.68,.44,.41,-.40*side);
    oval('#eeffff',x+.21*side,y-.81,.14,.14);
    oval('#d5fff6',x+.84*side,y+.64,.18,.18);
    if (o.spark === 3) {
      g.fillStyle='#ff94b8'; g.beginPath(); g.moveTo(x,y+.55);
      g.bezierCurveTo(x-1.2,y-.2,x-.4,y-.72,x,y-.29);
      g.bezierCurveTo(x+.4,y-.72,x+1.2,y-.2,x,y+.55); g.fill();
    } else if (o.spark === 4) {
      g.fillStyle='#ffe295'; g.beginPath();
      star4Pts(x,y,.65).forEach(([u,v],i) => i ? g.lineTo(u,v) : g.moveTo(u,v)); g.fill();
    }
    g.restore();
  }
  const smile = clamp(q.smile,-1,1);
  g.strokeStyle = ink; g.lineWidth=.235;
  g.beginPath(); g.moveTo(0,2.29); g.lineTo(0,2.97); g.stroke();
  for (const side of [-1,1]) {
    g.beginPath(); g.moveTo(0,2.97);
    g.bezierCurveTo(.48*side,3.48,1.42*side,3.68,2.04*side,3.03-.55*smile); g.stroke();
    for (const [x,y] of [[1.39,2.21],[1.95,2.35],[1.63,2.69]])
      oval('#af7357',x*side,y,.095,.089);
  }
}

const FACE_J = { hj: (a, b, c) => [a, -b, c], hn: () => 1 };
function catFace3(q, P, o = {}) {
  const N = o.N || 512, C = catFace3.cv || (catFace3.cv = {}), cv = C[N] || (C[N] = makeCanvas(N, N)), g = cv.getContext('2d'), k = N / 16; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.setTransform(k, 0, 0, k, N / 2, N / 2); g.lineCap = g.lineJoin = 'round'; const was = FINE; FINE = { g, spark: o.spark || 0 };
  try { if (P.main || P.fur === TAB0.fur && P.stripe === TAB0.stripe) { drawHeroCat(g, q, P, o); return cv; } if (o.mask) o.mask(g); const one = ONE_EYE[P.fur + P.stripe]; for (const s of [-1, 1]) drawEye(g, FACE_J, one === 1 && s < 0 ? Object.assign({}, q, { eo: 0.05, arc: -0.1 }) : q, P, s, 2); if (one) { g.strokeStyle = one === 1 ? '#7a3a1e' : '#c89aa0'; g.lineWidth = 0.32; g.beginPath(); g.moveTo(-4.1, -3.1); g.quadraticCurveTo(-3.2, -0.6, -3.5, 2.2); g.stroke(); g.lineWidth = 0.22; for (const y of [-2.2, -1.4, 1.3]) { g.beginPath(); g.moveTo(-4.15, y); g.lineTo(-3.0, y - 0.2); g.stroke(); } } } finally { FINE = was; }
  // 嘴：鼻子下面一直線，往兩邊彎上去
  const sm = q.smile * 0.6; g.strokeStyle = hexA(mixC(P.out, P.stripe, 0.4), 0.95); g.lineWidth = 0.3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 2.3); g.lineTo(0, 3.0); g.quadraticCurveTo(s * 0.9, 3.75 - sm * 0.2, s * 2.15, 3.1 - sm); g.stroke(); }
  g.fillStyle = hexA(P.stripe, 0.75); for (const s of [-1, 1]) for (const [x, y] of [[1.5, 2.25], [2.2, 2.4], [1.75, 2.8], [2.5, 2.85]]) { g.beginPath(); g.arc(s * x, y, 0.13, 0, TAU); g.fill(); } return cv;
}
