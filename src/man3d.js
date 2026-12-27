// ================= 立體的人：把骨架的關節變成骨頭矩陣、把零件組成一個人、畫臉 =================
const BN = { pel: 0, tor: 1, hed: 2, nek: 3, arR: 4, haR: 10, arL: 11, haL: 17, leR: 18, foR: 23, leL: 24, foL: 29, tail: 30 };
const lerpW = (t, n) => { const i = clamp(Math.floor(t), 0, n - 2); return [i, i + 1, clamp(t - i, 0, 1)]; };
// 頂點照「休息姿勢的位置」決定跟哪兩根骨頭：回傳 [骨頭a, 骨頭b, b 的比重, 描線粗細]
Object.assign(CG_BIND, {
  rigid: () => [0, 0, 0, 1],
  torso: (x, y) => { const w = smooth(clamp((y + 2.2) / 4.6, 0, 1)); return [0, 1, w, 1]; },   // 下襬跟著骨盆、上面跟著胸口
  apron: (x, y) => CG_BIND.torso(x, y), arm: (x, y) => { const w = lerpW(-y / 3.2, 6); w[3] = smooth(clamp((-y - 0.4) / 2.2, 0, 1)); return w; }, leg: (x, y) => lerpW(-y / 3.275, 5), tail: (x, y) => lerpW(-y / 3.2, 4),
});
const setB = (B, i, X, Y, Z, T) => { const k = i * 12; for (let r = 0; r < 3; r++) { B[k + r * 4] = X[r]; B[k + r * 4 + 1] = Y[r]; B[k + r * 4 + 2] = Z[r]; B[k + r * 4 + 3] = T[r]; } };
// 一條肢體：a→b→c，中間轉彎的地方是圓的；n 個節點平均分布。bend＝彎曲時前臂往哪邊（當 local +x）
function limbBones(B, at, a, b, c, n, rest, bend, mir, tw0 = 0, tw1 = 0) {
  const ab = V3.sub(b, a), bc = V3.sub(c, b), l1 = V3.len(ab), l2 = V3.len(bc), r = Math.min(l1, l2) * 0.62, A = V3.add(b, ab, -r / l1), C = V3.add(b, bc, r / l2), P = [], N = 9; P.push(a, V3.mix(a, A, 0.5)); for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; P.push([0, 1, 2].map(k => u * u * A[k] + 2 * u * t * b[k] + t * t * C[k])); } P.push(V3.mix(C, c, 0.5), c);
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + V3.len(V3.sub(P[i], P[i - 1]))); const L = S[S.length - 1], D = V3.norm(V3.sub(c, a)); let X = V3.norm(V3.add(bend, D, -V3.dot(bend, D))), Z = V3.norm(V3.cross(X, V3.mul(D, -1))); const seg = L / (n - 1), out = [];
  for (let j = 0; j < n; j++) {
    const s = L * j / (n - 1); let i = 1; while (i < P.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / Math.max(1e-6, S[i] - S[i - 1]), p = V3.mix(P[i - 1], P[i], t), i0 = Math.max(0, i - 2), i1 = Math.min(P.length - 1, i + 1); let T = V3.norm(V3.mix(V3.norm(V3.sub(P[i], P[i0])), V3.norm(V3.sub(P[i1], P[i - 1])), t)), Y = V3.mul(T, -1), Zj = V3.norm(V3.add(Z, Y, -V3.dot(Z, Y))), Xj = V3.cross(Y, Zj);
    const u = j / (n - 1), tw = lerp(tw0, tw1, smooth(clamp((u - 0.45) / 0.55, 0, 1))); if (tw) { const c1 = Math.cos(tw), s1 = Math.sin(tw), X2 = V3.add(V3.mul(Xj, c1), Zj, s1), Z2 = V3.add(V3.mul(Zj, c1), Xj, -s1); Xj = X2; Zj = Z2; }
    const k = seg / (rest / (n - 1)), y0 = -j * rest / (n - 1), Yk = V3.mul(Y, k), Zm = mir ? V3.mul(Zj, -1) : Zj; setB(B, at + j, Xj, Yk, Zm, V3.add(p, Yk, -y0)); out.push([Xj, Y, Zj]);
  }
  return out;
}
// 手掌朝哪（身體座標：前、上、右；右手的，左手自動鏡射）＋手指指哪＋手形
const HAND_OF = {
  idle: ['rest', [0.1, 0, -1]], talk: ['open', [0.35, 0.85, -0.3]], explain: ['open', [0.35, 0.85, -0.35]], wave: ['open', [1, 0.05, -0.1], [0, 1, 0.15]], point: ['point', [0, -0.75, -0.6]], chin: ['fist', [-0.7, 0, -0.7], [0.1, 1, -0.3]], mouth: ['flat', [-1, 0, 0.1], [0, 0.55, -0.85]], scratch: ['rest', [-0.4, -0.4, -0.8], [-0.2, 0.7, -0.6]], clap: ['flat', [0, 0.1, -1], [0.75, 0.75, 0]], cheer: ['open', [1, 0, -0.2], [0, 1, 0.25]], hips: ['fist', [-0.2, -0.3, -1], [0.75, -0.5, -0.3]], cross: ['flat', [-1, 0.1, 0]],
  umb: ['fist', [-0.3, 0.1, -1], [0.75, 0.6, -0.15]], droop: ['rest', [0, 0, -1]], please: ['flat', [0, 0, -1], [0.25, 1, 0]], cheeks: ['flat', [-0.35, 0, -1], [-0.1, 1, -0.05]], wipe: ['fist', [-1, 0, 0], [0, 0.8, -0.6]], facepalm: ['flat', [-1, 0, 0], [0, 0.9, -0.5]], shrug: ['open', [0.2, 1, 0], [0.5, 0.1, 0.9]], bow: ['flat', [-0.9, 0.2, -0.2]], salute: ['flat', [0.3, -0.7, -0.4], [0, 0.55, -0.85]], hold: ['rest', [-0.3, 0.9, -0.35]], photo: ['fist', [-0.2, 0, -1], [0.5, 0.7, -0.4]], phone: ['fist', [-0.8, 0.4, -0.4], [0.2, 0.9, -0.3]], whisper: ['flat', [-0.5, 0, -0.8], [0.3, 1, 0]], heart: ['flat', [-1, 0, 0], [0, 0.35, -0.95]],
  stir: ['fist', [0, -0.5, -0.8]], paint: ['fist', [0, -0.2, -1]], look: ['flat', [0, -0.95, 0.2], [0.1, 0.1, -1]], fists: ['fist', [-0.2, 0.2, -1], [0.1, 1, -0.1]], squat: ['fist', [-0.2, 0, -1], [0.5, 0.7, -0.4]], raise: ['open', [1, 0, 0], [0, 1, 0.1]], eat: ['fist', [-0.9, 0, -0.4], [0.1, 0.8, -0.5]], peek: ['flat', [1, 0, 0], [0, 1, 0]], tiptoe: ['rest', [0, -1, 0], [1, 0.1, 0]], give: ['open', [-0.2, 1, -0.25], [1, 0.1, 0]], stretch: ['open', [1, 0, 0], [0, 1, 0]], light: ['fist', [0, -0.1, -1]], petcat: ['flat', [0, -1, 0], [1, -0.3, 0]], lean: ['flat', [-0.6, -0.7, 0]], melt: ['flat', [-0.35, 0, -1], [-0.1, 1, -0.05]],
};
// 頭（連頭髮、帽子、眼鏡）往每個方向有多遠：從這個人自己的立體模型量出來（24 個角度 × 9 個側偏，左右對稱）
const MHEAD = new Map(), MBODY = new Map();
// 把花喵別在耳旁的花做成髮夾。共用原本的花瓣、花心和葉子網格，只把它們放到美玲的瀏海上。
function meilingClip() {
  if (CG_LIB.clipBloom || !CG_LIB.g_flw) return;
  const c = [6.1, 5.8, 7.5], pivot = [1.7, 4.9, 5.3];
  const make = (key, source, size, offset, angle) => {
    const m = CG_LIB[source], P = m.P.slice(), N = m.N.slice();
    const u = V3.norm([0.72, 0.45, 0.62]), cs = Math.cos(angle), sn = Math.sin(angle);
    const turn = v => V3.add(V3.add(V3.mul(v, cs), V3.cross(u, v), sn), u, V3.dot(v, u) * (1 - cs));
    for (let i = 0; i < P.length; i += 3) {
      const v = turn(V3.sub(P.subarray(i, i + 3), pivot));
      P.set(V3.add(V3.add(c, offset), v, size), i);
      N.set(turn(N.subarray(i, i + 3)), i);
    }
    CG_LIB[key] = { ...m, P, N, F: null, b: 'rigid' };
  };
  make('clipBloom', 'g_flw', 1.13, [0,0,0], 0.2);
  make('clipHeart', 'g_flwC', 1.13, [0,0,0], 0.2);
  make('clipLeaf', 'g_flwL', 1.17, [0.48,-0.64,0.64], 0.20);
  make('clipBud', 'g_flw', 0.58, [0.75,1.65,-2.15], 0.85);
  make('clipSeed', 'g_flwC', 0.58, [0.75,1.65,-2.15], 0.85);
}
function manHeadTab(S) {
  if (S.clip) meilingClip();
  let T = MHEAD.get(S); if (T) return T; T = new Float32Array(216); let any = 0;
  for (const [m, , sp] of S.kit) { if (sp !== 'head' || /mustache|emblem/.test(m) || !CG_LIB[m]) continue; const P = CG_LIB[m].P; any = 1; for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (y < -8.6) continue; const l = Math.hypot(x, y, z), a = Math.round((Math.atan2(y, x) + Math.PI) / (Math.PI * 2) * 24) % 24, b = Math.round(Math.asin(Math.min(1, Math.abs(z) / l)) / (Math.PI / 2) * 8); if (l > T[a * 9 + b]) T[a * 9 + b] = l; } }
  for (let k = 0; k < 216; k++) if (T[k] < 9.2) T[k] = 9.4; if (any) MHEAD.set(S, T); return T;
}
// 身體、手臂有多粗：一樣從模型量（身體：高度 17 格 × 一圈 24 格；手臂：從肩膀到手腕 17 格）
function manBodyTab(S) {
  let T = MBODY.get(S); if (T) return T; const R = new Float32Array(408), A = new Float32Array(17); T = { R, A }; let any = 0;
  for (const [m, , sp] of S.kit) {
    const G = CG_LIB[m]; if (!G) continue; const P = G.P, arm = sp === 'arm'; if (!arm && (!/^(torso|tor|pel)$/.test(sp) || /pearl|collar|button|tie|placket|lapel|strap|badge|spot|crew|pocket/.test(m))) continue; any = 1;
    for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], l = Math.hypot(x, z); if (arm) { const k = Math.round(-y); if (k >= 0 && k < 17 && l > A[k]) A[k] = l; continue; } const k = Math.round((y + 7) / 1.5); if (k < 0 || k > 16) continue; const a = k * 24 + Math.round((Math.atan2(z, x) + Math.PI) / (Math.PI * 2) * 24) % 24; if (l > R[a]) R[a] = l; }
  }
  for (let k = 0; k < 17; k++) for (let a = 0; a < 24; a++) if (!R[k * 24 + a]) { let l = 0, r = 0, i = 1, j = 1; while (i < 24 && !(l = R[k * 24 + (a - i + 24) % 24])) i++; while (j < 24 && !(r = R[k * 24 + (a + j) % 24])) j++; R[k * 24 + a] = l && r ? -(l * j + r * i) / (i + j) : 0; }   // 空的格子用旁邊的補
  for (let i = 0; i < 408; i++) R[i] = Math.abs(R[i]); for (let k = 0; k < 17; k++) if (A[k] < 1.5) A[k] = 1.7; if (any) MBODY.set(S, T); return T;
}
// 頭和身體擋不擋得住一顆球（都用身體座標：前、上、右）→ [往哪推, 多深]
function manWall(J, S, legs) {
  const F = J.Ft, U = J.up, R = J.Rt, dir = v => [V3.dot(v, F), V3.dot(v, U), V3.dot(v, R)], H = dir(V3.sub(J.H, J.P)), hf = dir(J.hf), hu = dir(J.hu), hs = dir(J.hs), HT = manHeadTab(S), BT = manBodyTab(S), LG = legs ? legs.map(l => [...l.map(p => dir(V3.sub(p, J.P))), 2.7, 2.2]) : [];
  const headR = n => { const x = V3.dot(n, hf), y = V3.dot(n, hu), z = V3.dot(n, hs), a = (Math.atan2(y, x) + Math.PI) / (Math.PI * 2) * 24, b = Math.asin(Math.min(1, Math.abs(z))) / (Math.PI / 2) * 8, a0 = Math.floor(a), i = a0 % 24 * 9, f = a - a0, k = (a0 + 1) % 24 * 9, j = Math.min(7, Math.floor(b)), g = b - j; return (HT[i + j] * (1 - f) + HT[k + j] * f) * (1 - g) + (HT[i + j + 1] * (1 - f) + HT[k + j + 1] * f) * g; };
  const head = (p, r) => { const v = V3.sub(p, H), l = V3.len(v); if (l > 17.2 + r || l < 0.01) return null; const n = V3.mul(v, 1 / l), k = headR(n) + r - l; return k > 0 ? [n, k] : null; };
  const body = (p, r) => { if (p[1] < -7.4 || p[1] > 14.2) return null; const l = Math.hypot(p[0], p[2]); if (l > 9.5 + r || l < 0.01) return null; const u = clamp((p[1] + 7) / 1.5, 0, 15.99), k = Math.floor(u), f = u - k, a = (Math.atan2(p[2], p[0]) + Math.PI) / (Math.PI * 2) * 24, a0 = Math.floor(a), g = a - a0, i = a0 % 24, j = (a0 + 1) % 24, B = BT.R, d = (B[k * 24 + i] * (1 - g) + B[k * 24 + j] * g) * (1 - f) + (B[k * 24 + 24 + i] * (1 - g) + B[k * 24 + 24 + j] * g) * f + r - l; return d > 0 ? [[p[0] / l, 0, p[2] / l], d] : null; };
  const leg = (p, r) => { let o = null; for (const [a, b, c, w1, w2] of LG) for (const [s, e, w] of [[a, b, w1], [b, c, w2]]) { const d = V3.sub(e, s), t = clamp(V3.dot(V3.sub(p, s), d) / V3.dot(d, d), 0, 1), v = V3.sub(p, V3.add(s, d, t)), l = V3.len(v), k = w + r - l; if (k > 0 && l > 0.01 && (!o || k > o[1])) o = [V3.mul(v, 1 / l), k]; } return o; };
  return { H, hf, hu, hs, headR, head, body, leg, LG, A: BT.A, any: (p, r) => { let o = head(p, r), x = body(p, r); if (x && (!o || x[1] > o[1])) o = x; x = leg(p, r); return x && (!o || x[1] > o[1]) ? x : o; } };
}
// 手臂真正的樣子是圓圓地彎過去的：沿著手臂取幾個點 [點, 從肩膀算起走了幾成]
const ARM_U = [0.2, 0.35, 0.5, 0.65, 0.79, 0.9, 1];
function armPts(s, e, h) {
  const l1 = V3.len(V3.sub(e, s)), l2 = V3.len(V3.sub(h, e)), r = Math.min(l1, l2) * 0.62, A = V3.mix(e, s, r / l1), C = V3.mix(e, h, r / l2), bz = t => { const u = 1 - t; return [0, 1, 2].map(k => u * u * A[k] + 2 * u * t * e[k] + t * t * C[k]); }; return [A, bz(0.25), bz(0.5), bz(0.75), C, V3.mix(C, h, 0.5), h];
}
// 手肘繞著「肩膀—手」這條線轉，找一個不碰到頭和身體、又最接近原本方向的角度；怎麼轉都會碰到，手就往外移一點
// W：manWall；mem：上一格的結果（動作才會連續，不會一格一格跳）
function armFit(W, s, h, pole, mem, bend) {
  const rad = ARM_U.map(u => W.A[Math.round(u * 16)] * 0.92), tol = [9, 1.3, 0.35, 0.15, 0.1, 0.1, 0.1]; let e = null, f0 = mem.f, l0 = mem.l;
  const hit = (P, i) => { const x = W.head(P[i], rad[i]); let o = x && x[1] > 0.12 ? [x[0], x[1] - 0.12] : null; if (i > 0) { const y = W.body(P[i], rad[i]); if (y && y[1] > tol[i] && (!o || y[1] - tol[i] > o[1])) o = [y[0], y[1] - tol[i]]; } if (i > 3) { const z = W.leg(P[i], rad[i]); if (z && z[1] > 0.3 && (!o || z[1] - 0.3 > o[1])) o = [z[0], z[1] - 0.3]; } return o; };
  let off = mem.o ? V3.mul(mem.o, 0.86) : [0, 0, 0]; const h0 = h;
  for (let it = 0; ; it++) {
    h = V3.add(h0, off); const d = V3.sub(h, s), D0 = V3.len(d); if (D0 > 19.0) { h = V3.add(s, d, 19.0 / D0); } const D = Math.max(3, Math.min(D0, 19.0)), Lb = clamp(D / 2 + 0.06, 6.9, 9.6), T = V3.norm(d), m = V3.add(s, T, D / 2), n1 = V3.norm(V3.add(pole, T, -V3.dot(pole, T))), n2 = V3.cross(T, n1);
    // 平常手臂幾乎是直的；直的會卡到身體的話，手肘才彎大一點
    const solve = L => {
      const r = Math.sqrt(Math.max(0.01, L * L - D * D / 4)), at = f => V3.add(V3.add(m, n1, Math.cos(f) * r), n2, Math.sin(f) * r), cost = f => { const E = at(f), P = armPts(s, E, h); let c = (1 - Math.cos(f)) * 0.12 + (f0 === undefined ? 0 : (1 - Math.cos(f - f0)) * 0.1) + (L - Lb) * 0.06 + (l0 === undefined ? 0 : Math.abs(L - l0) * 0.04) + Math.max(0, E[1] - s[1] - 0.5) * 0.03; for (let i = 0; i < 7; i++) { const x = hit(P, i); if (x) c += x[1] * x[1] * 1.5 + x[1] * 0.4; } return c; };
      let bf = f0 === undefined ? 0 : f0, bc = cost(bf); if (bc > 0.03 && bf) { const c = cost(0); if (c < bc) { bc = c; bf = 0; } } if (bc <= 0.03) return [bc, bf, L, at(bf)];
      if (bc > 0.1) { for (let i = 1; i <= 7; i++) for (const g of [1, -1]) { const f = g * i * 0.4, c = cost(f); if (c < bc) { bc = c; bf = f; } } } for (const w of [0.2, 0.1, 0.05]) for (const g of [1, -1]) { const c = cost(bf + g * w); if (c < bc) { bc = c; bf += g * w; } } return [bc, bf, L, at(bf)];
    };
    let S = solve(Lb); if (bend) if (S[0] > 0.12 || (l0 !== undefined && l0 > Lb + 0.1)) for (const L of [7.5, 8.1, 8.8]) if (L > Lb + 0.2) { const x = solve(L); if (x[0] < S[0]) S = x; }
    e = S[3]; f0 = S[1]; mem.l = S[2]; if (it >= 6 || S[0] <= 0.03) break; const P = armPts(s, e, h); let w = null; for (let i = 0; i < 7; i++) { const x = hit(P, i); if (x && (!w || x[1] > w[1])) w = [x[0], x[1], i]; } if (!w || w[1] < 0.06) break;
    let n = w[0]; if (n[1] === 0) n = V3.norm(V3.add(n, V3.norm([h[0], 0, h[2]]), 1.2));   // 卡到身體：手往自己那個方向的外面移，不要順著身體滑到旁邊去
    off = V3.add(V3.sub(h, h0), n, Math.min(3, w[1] * (w[2] < 3 ? 1.9 : 1.15) + 0.05));
  }
  mem.f = wrapA(f0); mem.o = V3.sub(h, h0); return [e, h];
}
// 手掌、拳頭有多胖：[離手腕多遠, 半徑]
const HAND_R = { fist: [[0.3, 1.25], [1.4, 1.75], [2.6, 1.35]], open: [[0.3, 1.2], [2.0, 1.5], [3.6, 1.25], [4.7, 0.85]], flat: [[0.3, 1.2], [2.0, 1.2], [3.6, 0.95], [4.7, 0.65]] };
// 手要碰到頭的動作：at＝碰到頭的哪裡（頭的座標：前、上、旁邊）、f＝手指往哪指（頭的座標）、k＝從手腕算起哪裡碰到、th＝手有多厚、keep＝手掌方向照原本的；手勢裡的 wb＝抓、擦的時候來回晃
const TOUCH = { scratch: { at: [-0.3, 0.5, 0.82], f: [-0.35, 0.8, -0.35], k: 4.2, th: 0.75 }, salute: { at: [0.62, 0.42, 0.68], f: [0.55, 0.5, -0.62], k: 4.4, th: 0.8, keep: 1 }, look: { at: [0.84, 0.5, 0.28], f: [0.35, 0.1, -0.93], k: 3.0, th: 1.3, keep: 1 }, facepalm: { at: [0.93, 0.36, 0.1], f: [-0.1, 0.75, -0.65], k: 2.7, th: 0.85 }, wipe: { at: [0.86, 0.06, 0.42], f: [-0.2, 0.75, -0.6], k: 1.4, th: 1.7 }, mouth: { at: [0.88, -0.44, 0.06], f: [0, 0.4, -0.92], k: 2.8, th: 0.9 }, cheeks: { at: [0.56, -0.34, 0.76], f: [-0.1, 0.95, -0.1], k: 2.4, th: 0.85 }, melt: { at: [0.56, -0.34, 0.76], f: [-0.1, 0.95, -0.1], k: 2.4, th: 0.85 } };
function manBones(J, q, S, H, gest, o = {}) {
  const B = o.B || new Float32Array(CG_NB * 12), up = J.up, F = J.Ft, R = J.Rt, sh = J.sh - 1.45, sw = S.sw || 6.1; setB(B, BN.pel, J.F, [0, 1, 0], J.R, J.P); setB(B, BN.tor, F, up, R, J.P); setB(B, BN.hed, J.hf, J.hu, J.hs, J.H); setB(B, BN.nek, V3.norm(V3.add(F, J.hf)), V3.norm(V3.add(up, J.hu)), V3.norm(V3.add(R, J.hs)), J.N);
  const G = HAND_OF[gest] || HAND_OF.idle, hands = {}, TC = TOUCH[gest], knees = J.legs.map(L => { const hp = V3.add(J.P, J.R, L.sd * 3.2), D0 = V3.len(V3.sub(L.f, hp)); return [hp, ikJoint(hp, L.f, Math.max(6.75, D0 / 2 + 0.05), Math.max(6.55, D0 / 2 + 0.05), V3.add(J.F, J.R, L.sd * 0.15)), L.f]; }), W = manWall(J, S, knees), MEM = o.mem || [{}, {}];
  for (const A of J.arms) {
    const sd = A.sd, dirL = v => [V3.dot(v, F), V3.dot(v, up), V3.dot(v, R)], glo = p => J.t(p[0], p[1], p[2]), gdir = v => V3.add(V3.add(V3.mul(F, v[0]), up, v[1]), R, v[2]), s = [0, sh, sd * sw], el = sd > 0 ? q.re : q.le, pole = V3.norm([-0.55, -1, sd * (0.25 + el * 1.3)]), mem = MEM[sd > 0 ? 1 : 0];
    const um = o.umb && sd < 0, act = um || (sd > 0 ? H && H.R : H && H.L), useG = um ? HAND_OF.umb : act ? G : HAND_OF.idle, kind = (sd > 0 ? o.shR : o.shL) || useG[0], dv = useG[2] && V3.norm([useG[2][0], useG[2][1], useG[2][2] * sd]); let pn = [useG[1][0], useG[1][1], useG[1][2] * sd], h = dirL(V3.sub(A.h0 || (A.h0 = A.h), J.P)), tw = 0, ps = null, dt = null;
    // 手要貼到頭上：算出頭表面的那一點，手掌貼著、手指順著弧度
    if (act && TC && !um) {
      const hd = v => V3.add(V3.add(V3.mul(W.hf, v[0]), W.hu, v[1]), W.hs, v[2] * sd), n = V3.norm(hd(H.wb ? V3.add(TC.at, H.wb) : TC.at)), f = hd(TC.f); ps = V3.add(W.H, n, W.headR(n) + TC.th);
      dt = V3.norm(V3.add(V3.norm(V3.add(f, n, -V3.dot(f, n))), n, -0.12)); const hT = V3.add(V3.add(ps, dt, -TC.k), n, 0.3); tw = smooth(clamp((11 - V3.len(V3.sub(hT, h))) / 5, 0, 1)); h = V3.mix(h, hT, tw); if (!TC.keep) pn = V3.mix(pn, V3.mul(n, -1), tw);
    }
    let [e, h1] = armFit(W, s, h, pole, mem, act); const fd = V3.norm(V3.sub(h1, e)); let d = fd; if (dv) { const c = V3.dot(dv, fd), k = c > 0.35 ? 1 : 0.55 + 0.45 * Math.max(0, c + 0.2); d = V3.norm(V3.mix(fd, dv, k * 0.85)); if (tw) d = V3.norm(V3.mix(d, V3.norm(V3.mix(dt, V3.norm(V3.sub(ps, h1)), 0.6)), tw)); }
    // 手掌、手指也不能陷進頭、身體、腿裡：往外退，或把手指轉開
    let hb = tw > 0.5 ? h1 : V3.add(h1, d, -1.5 * (1 - tw)); for (let it = 0; it < 7; it++) { let m = 0.05, v = null, tip = 0; for (const [k, r] of HAND_R[kind] || HAND_R.flat) { const x = W.any(V3.add(hb, d, k), r - tw * 0.25); if (x && x[1] > m) { m = x[1]; v = x[0]; tip = k; } } if (!v) break; if (tip > 3) d = V3.norm(V3.add(d, v, m / 4.7)); hb = V3.add(hb, v, m * (tip > 3 ? 0.55 : 1)); }
    const L1 = V3.len(V3.sub(hb, s)); if (L1 > 19.1) hb = V3.add(s, V3.sub(hb, s), 19.1 / L1); if (V3.len(V3.sub(hb, h1)) > 0.5) { const m2 = { f: mem.f, l: mem.l }; e = armFit(W, s, hb, pole, m2, act)[0]; } else e = V3.add(e, V3.sub(hb, h1), 0.5);
    // 避開身體的那一點點修正要慢慢來，手肘才不會一格一格跳
    { const hN = dirL(V3.sub(A.h0, J.P)), dN = V3.sub(hN, s), DN = Math.max(3, V3.len(dN)), LN = clamp(DN / 2 + 0.06, 6.9, 9.6), TN = V3.norm(dN), eN = V3.add(V3.add(s, TN, DN / 2), V3.norm(V3.add(pole, TN, -V3.dot(pole, TN))), Math.sqrt(Math.max(0.01, LN * LN - DN * DN / 4))), ce = V3.sub(e, eN), ch = V3.sub(hb, hN); const dt = o.time === undefined || mem.t === undefined ? 9 : Math.abs(o.time - mem.t); mem.t = o.time; if (mem.ce && dt < 0.5) { const v = V3.len(V3.sub(hN, mem.hN)) / Math.max(dt, 0.01), k = 1 - Math.exp(-dt * lerp(13, 60, clamp((v - 12) / 60, 0, 1))); mem.ce = V3.mix(mem.ce, ce, k); mem.ch = V3.mix(mem.ch, ch, k); mem.d = V3.norm(V3.mix(mem.d, d, k)); } else { mem.ce = ce; mem.ch = ch; mem.d = d; } mem.hN = hN; e = V3.add(eN, mem.ce); hb = V3.add(hN, mem.ch); d = mem.d; }
    const dw = gdir(d), Y = V3.mul(dw, -1), pw = gdir(pn); let Z = V3.norm(V3.mul(V3.add(pw, Y, -V3.dot(pw, Y)), -sd)), X = V3.cross(Y, Z);
    // Z 是「手背那一側」對右手；左手用鏡射
    const Sg = glo(s), Hg = A.h = glo(hb), Eg = A.e = glo(e), bend = V3.mul(V3.norm(V3.sub(Eg, V3.mix(Sg, Hg, 0.5))), -1), fr = limbBones(B, sd > 0 ? BN.arR : BN.arL, Sg, Eg, Hg, 6, 16, bend, sd < 0), last = fr[5], tt = Math.atan2(V3.dot(X, last[2]), V3.dot(X, last[0])); limbBones(B, sd > 0 ? BN.arR : BN.arL, Sg, Eg, Hg, 6, 16, bend, sd < 0, 0, clamp(wrapA(tt), -1.9, 1.9));
    setB(B, sd > 0 ? BN.haR : BN.haL, X, Y, sd < 0 ? V3.mul(Z, -1) : Z, V3.add(Hg, dw, 0.15)); A.d = dw; if (um) J.umb = J.pj(V3.add(Hg, dw, 1.6)); hands[sd > 0 ? 'R' : 'L'] = kind; W.LG.push([s, e, hb, 2.0, W.A[13] * 0.95]);   // 先算好的那隻手，另一隻手不能穿過去
  }
  J.legs.forEach((L, i) => {
    const sd = L.sd, [hp, kn] = knees[i], at = sd > 0 ? BN.leR : BN.leL; limbBones(B, at, hp, kn, L.f, 5, 13.1, V3.mul(J.F, 1), sd < 0);
    const ly = L.f[1] - 1.9, lx = V3.dot(V3.sub(L.f, J.P), J.F), pt = clamp(-lx * 0.09, -0.35, 0.6) * clamp(ly * 0.9 + (lx < -2 ? 0.25 : 0), 0, 1), c = Math.cos(pt), s2 = Math.sin(pt), out = sd * 0.12, Fx = V3.norm(V3.add(J.F, J.R, out)), Rx = V3.cross(Fx, [0, 1, 0]), X = [Fx[0] * c, -s2, Fx[2] * c], Y = V3.cross(Rx, X); setB(B, sd > 0 ? BN.foR : BN.foL, X, Y, sd < 0 ? V3.mul(Rx, -1) : Rx, L.f);
  });
  if (S.hairStyle === 'pony') { // 馬尾：四節，跟著甩
    const a = J.h(2.5, 7.4, -8.0), b = V3.add(V3.add(a, [0, -1, 0], 3.6), J.hf, -4.6), sw = [q.tailx, q.taily, q.tailz], mm = V3.add(b, sw, 0.55), e = V3.add(V3.add(b, [0, -1, 0], 7.0), sw, 1.25), P = [a, V3.add(V3.add(V3.mix(a, mm, 0.42), J.hf, -1.5), J.hu, 1.5), mm, e], N = []; for (let i = 0; i < 4; i++) { const u = V3.norm(V3.sub(P[Math.min(3, i + 1)], P[Math.max(0, i - 1)])), Y = V3.mul(u, -1), Z = V3.norm(V3.add(J.hs, Y, -V3.dot(J.hs, Y))), X = V3.cross(Y, Z), k = V3.len(V3.sub(P[Math.min(3, i + 1)], P[Math.max(0, i - 1)])) / (3.2 * (i === 0 || i === 3 ? 1 : 2)); setB(B, BN.tail + i, X, V3.mul(Y, k), Z, V3.add(P[i], V3.mul(Y, k), i * 3.2)); }
  }
  return { B, hands, leg: new Float32Array(knees.flatMap(([a, b, c]) => [...a, 2.75, ...b, 2.55, ...c, 2.2]).concat([...J.F, 0])) };
}

// ---------- 每個人由哪些零件組成、什麼顏色 ----------
const hex3 = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const MSLOT = ['skin', 'hair', 'shirt', 'extra', 'pants', 'shoes', 'trim', 'metal', 'pearl', 'button', 'sole', 'white', 'dark', 'red', 'cap', 'visor', 'gold', 'brow', 'frame', 'strap', 'spot', 'glove', 'plastic', 'screen', 'camb', 'steel', 'glass', 'flash', 'lamp', 'wood', 'bristle', 'soup', 'paint1', 'paint2', 'paint3'];
const MTYPE = { skin: 1, hair: 2, shirt: 0, extra: 0, pants: 0, shoes: 3, trim: 0, metal: 4, pearl: 3, button: 3, sole: 0, white: 0, dark: 0, red: 0, cap: 0, visor: 3, gold: 4, brow: 2, frame: 3, strap: 0, spot: 0, glove: 1, plastic: 3, screen: 5, camb: 3, steel: 4, glass: 3, flash: 5, lamp: 5, wood: 0, bristle: 0, soup: 3, paint1: 3, paint2: 3, paint3: 3 };
const shade3 = (c, k) => k > 0 ? c.map(v => v + (1 - v) * k) : c.map(v => v * (1 + k));
function manMats(S) {
  const C = new Float32Array(CG_NM * 4), D = new Float32Array(CG_NM * 4), E = new Float32Array(CG_NM * 4), P = Object.assign({ skin: S.skin, hair: S.hair, shirt: S.shirt, extra: S.extra || '#ffffff', pants: S.pants, shoes: S.shoes, trim: S.trim || '#ffffff', metal: '#d9a441', pearl: '#fff4e6', button: '#ffe2ea', sole: '#3a2a30', white: '#f6f4ee', dark: '#2b2a36', red: '#d63a4a', cap: S.cap || '#444444', visor: '#1c1c24', gold: '#e8b84a', brow: '#eceef4', frame: '#2c3040', strap: '#8a4a3a', spot: '#ffffff', glove: S.gloves ? '#f6f6f2' : S.skin, plastic: '#343a50', screen: '#a8d8f4', camb: '#3f4458', steel: '#b4bac8', glass: '#6fa8dc', flash: '#fff0c0', lamp: '#ffe89a', wood: '#cf9450', bristle: '#9a6ad0', soup: '#fff0d6', paint1: '#e8394d', paint2: '#ffc61a', paint3: '#7aa2e8' }, S.pal || {});
  MSLOT.forEach((k, i) => { const c = hex3(P[k]), ty = k === 'glove' && S.gloves ? 0 : (S.typ && S.typ[k]) !== undefined ? S.typ[k] : MTYPE[k]; C.set([...c, ty], i * 4); const pt = (S.pat && S.pat[k]) || null; D.set([...(ty === 2 ? shade3(c, S.shine === undefined ? 0.5 : S.shine) : pt ? hex3(pt.c || P[k]) : c), 0], i * 4); E.set([ty === 2 ? (S.curl ? 0.34 : 0.5) : ty === 3 ? 0.5 : 0, ty === 3 ? 30 : ty === 2 && S.curl ? 1 : 0, pt ? pt.s || 1 : 1, pt ? pt.k : 0], i * 4); });
  return { C, D, E };
}
const M3_LIGHT = { dir: [-0.5, 0.72, 0.62], key: [1.04, 1.0, 0.95], sky: [1.02, 1.03, 1.08], gnd: [0.94, 0.84, 0.82], rim: [0.55, 0.42, 0.34, 0.62], rimD: [0.9, 0.35, -0.2], sh: [0.70, 0.64, 0.79] };
// 一個人：零件名、材質、跟哪一組骨頭
function manParts(S, hands) {
  const L = [], a = (m, mat, at = 0, flip = false, o) => L.push(Object.assign({ m, mat: MSLOT.indexOf(mat), at, flip }, /^(apron_bits|pocket)/.test(m) ? { part: 12 } : /^apron/.test(m) ? { part: 11 } : null, o || {}));
  for (const [m, mat, sp, o] of S.kit) {
    if (sp === 'arm') { a(m, mat, BN.arR, false, o); a(m, mat, BN.arL, true, o); } else if (sp === 'leg') { a(m, mat, BN.leR, false, o); a(m, mat, BN.leL, true, o); } else if (sp === 'foot') { a(m, mat, BN.foR, false, o); a(m, mat, BN.foL, true, o); }
    else if (sp === 'hand') { a('hand_' + hands.R, mat, BN.haR, false, o); a('hand_' + hands.L, mat, BN.haL, true, o); } else a(m, mat, { head: BN.hed, torso: BN.pel, tor: BN.tor, pel: BN.pel, neck: BN.nek, tail: BN.tail }[sp] || 0, false, sp === 'head' && mat === 'skin' ? Object.assign({ part: 5 }, o) : o);
  }
  return L;
}

// ---------- 手上拿的東西：手機、手電筒、筆刷、相機、鍋子、調色盤 ----------
const BI = 34, ITEM3 = { phone: [['i_phone', 'plastic'], ['i_screen', 'screen'], ['i_plens', 'metal']], torch: [['i_torch', 'plastic'], ['i_lamp', 'lamp']], brush: [['i_brush', 'wood'], ['i_ferrule', 'steel'], ['i_bristle', 'bristle']] }, PROP3 = { cam: [['i_cam', 'camb'], ['i_camlens', 'steel'], ['i_camglass', 'glass'], ['i_flash', 'flash']], pot: [['i_pot', 'steel'], ['i_soup', 'soup'], ['i_ladle', 'steel', 1]], palette: [['i_palette', 'wood'], ['i_paint1', 'paint1'], ['i_paint2', 'paint2'], ['i_paint3', 'paint3']] };
const PROP3AT = {};   // 其他拿在手上的東西：每一家自己加
function items3(J, B, it, pr) {
  const L = [], put = (i, X, Y, T) => { X = V3.norm(X); Y = V3.norm(V3.add(Y, X, -V3.dot(X, Y))); setB(B, BI + i, X, Y, V3.cross(X, Y), T); }, putY = (i, Y, X, T) => { Y = V3.norm(Y); X = V3.norm(V3.add(X, Y, -V3.dot(X, Y))); setB(B, BI + i, X, Y, V3.cross(X, Y), T); }, add = (l, i) => { for (const [m, mat, k = 0] of l) L.push({ m, mat: MSLOT.indexOf(mat), at: BI + i + k, flip: false, noSh: /screen|lens|glass|flash|lamp|paint|soup/.test(m) }); }, R = J.arms[1], F = J.Ft, up = J.up;
  if (it) { const d = R.d || V3.norm(V3.sub(R.h, R.e)), h = V3.add(R.h, d, it === 'phone' ? 0 : 1.6); if (it === 'phone') { const n = V3.norm(V3.sub(V3.add(J.H, J.hf, 3), h)); put(0, n, V3.add(up, d, 0.3), V3.add(h, n, 1.2)); } else if (it === 'torch') { const y = J.torchD || V3.norm(V3.mix(d, F, 0.6)); putY(0, y, up, V3.add(h, y, 2.4)); } else putY(0, V3.add(V3.mul(up, 0.8), d, 0.45), F, h); add(ITEM3[it], 0); }
  if (pr === 'cam') { const f = V3.norm(V3.mix(F, J.hf, 0.6)); put(2, f, J.hu, J.t(11.2, 21.4, 0)); add(PROP3.cam, 2); } else if (pr === 'pot') { const p = J.t(11.6, 1.2, 0), h = R.h; putY(2, [0, 1, 0], J.F, p); const b = V3.add(p, V3.sub(h, p), 0.16); putY(3, V3.sub(h, V3.add(b, [0, -2, 0])), F, h); add(PROP3.pot, 2); } else if (pr === 'palette') { putY(2, V3.add(V3.mul(up, 0.9), F, -0.25), F, V3.add(J.arms[0].h, up, 1.4)); add(PROP3.palette, 2); }
  else if (PROP3AT[pr]) PROP3AT[pr](J, { put, putY, add: (l, i = 2) => add(l, i), L: J.arms[0].h, R: R.h, mid: V3.mix(J.arms[0].h, R.h, 0.5), F: J.F, up, Y: [0, 1, 0] });
  return L;
}
// 手勢：手有長度以後，有幾個動作要收近一點才自然
Object.assign(GEST, {
  petcat: t => { const d = CAST_PAT === null ? 0.5 + 0.5 * Math.sin(t * 5.5) : CAST_PAT; return { L: CAST_HAND ? [CAST_HAND[0], CAST_HAND[1] + (1 - d) * 3, CAST_HAND[2]] : [7.6, 33.2 - d * 2.8, -3.4], R: [5.6, 13.4, 7.4], py: -6.6, ln: 0.42, hp: -0.1, px: 0.4 }; },
  stir: t => ({ R: [10.6 + Math.cos(t * 3.4) * 1.6, 25.6, 3.0 + Math.sin(t * 3.4) * 2.6], ro: 1, L: [9.4, 18.4, -8.6], prop: 'pot', hp: -0.16, gy: -0.6 }),
  cross: t => ({ L: [8.8, 20.4, -0.6], R: [9.8, 24.0, -1.8], le: 0.8, re: 0.8, lo: 1, ro: 1, ln: -0.03, sh: 0.25, sd: Math.sin(t * 0.8) * 0.02 }),
});
Object.assign(HAND_OF, { cross: ['flat', [-0.9, 0.25, 0.1], [-0.25, 0.15, -1]] });
// ---------- 每個人的零件表：[零件, 材質, 跟哪裡] ----------
function manKits() {
 const P = PEOPLE, L = {
 legs:[['hips','pants','pel'],['leg_long','pants','leg']], shoe:[['shoe_up','shoes','foot'],['sole','sole','foot']], sneak:[['sneaker','shoes','foot'],['sole','white','foot']], arm:[['arm','skin','arm'],['hand','skin','hand']] };
 const kit=(k,head,hair,top,low,o)=>Object.assign(P[k],{kit:[...head,...hair,...top,...low]},o);
 const H=['head','skin','head'],HO=['head_old','skin','head'],HK=['head_kid','skin','head'];
 const HAIR={short:[['hair_short','hair','head']],short2:[['hair_short2','hair','head']],bowl:[['hair_bowl','hair','head']],slick:[['hair_slick','hair','head']],perm:[['hair_perm','hair','head']],bald:[['hair_bald','hair','head']],cap:[['hair_cap','hair','head'],['cap','cap','head'],['visor','cap','head'],['emblem','gold','head']],st:[['hair_cap','hair','head'],['st_cap','cap','head'],['st_band','dark','head'],['st_cord','gold','head'],['visor','visor','head']],pony:i=>[['hair_pony'+i,'hair','head'],['pony_tail','hair','tail'],['scrunchie','trim','tail']]};
 const TOP={ blouse:[['blouse','shirt','torso'],['collar_round','trim','torso'],['buttons4','button','torso'],['sleeve_s','shirt','arm'],...L.arm], polo:b=>[['shirt_'+b,'shirt','torso'],['collar_polo','trim','torso'],['placket','trim','torso'],['buttons2','button','torso'],['sleeve_m','shirt','arm'],...L.arm], plain:b=>[['shirt_'+b,'shirt','torso'],['crew','trim','torso'],['sleeve_m','shirt','arm'],...L.arm], tank:b=>[['chest_'+b,'skin','torso',{noLine:1}],['tank_'+b,'shirt','torso'],...L.arm], vest:[['shirt_m','shirt','torso'],['collar_polo','shirt','torso'],['vest','extra','torso'],['sleeve_l','shirt','arm'],...L.arm], suit:t=>[['shirt_v','white','torso'],['collar_shirt','white','torso'],[t,'red','torso'],['jacket','shirt','torso'],['lapels','shirt','torso'],['sleeve_l','shirt','arm'],['cuff','white','arm'],['hand','glove','hand'],['arm','skin','arm']], apron:b=>[['shirt_'+b,'shirt','torso'],['crew','trim','torso'],['sleeve_m','shirt','arm'],[b==='m'?'apron_m':'apron','extra','torso'],[b==='m'?'apron_bits_m':'apron_bits','extra','torso'],['pocket','extra','torso'],...L.arm] };
 const GL=[['glasses','metal','head',{noSh:1}]],GS=[['glasses_sq','frame','head',{noSh:1}]],PE=[['pearls','pearl','torso']];
 kit('wang',[H],HAIR.perm,[...TOP.blouse,...PE,...GL],[...L.legs,...L.shoe],{
  trim:'#ffe8d5',curl:1,shine:0.25, pal:{hair:'#62334f',shirt:'#c74462',pants:'#483450',shoes:'#99374c',metal:'#e69c3c'},
  pat:{shirt:{k:2,c:'#ffdbc0'},pants:{k:5}},face:{lash:1,iris:'#883d3a',old:0.55,lip:'#d2445c',brow:'#632442',bw:0.76,ew:1.85,eh:2.15,ex:3.68}
 });
 kit('lin',[H],HAIR.short,TOP.polo('m'),[...L.legs,...L.shoe],{
  trim:'#87ccd2',shine:0.18,pal:{hair:'#292232',shirt:'#28669a',pants:'#b58753',shoes:'#683e32'},
  pat:{shirt:{k:1},pants:{k:5}},face:{iris:'#693c25',ew:1.82,eh:2.02,bw:0.84,by:-2.22,tilt:0.15}
 });
 kit('bo',[HO],HAIR.bald,TOP.tank('o'),[['hips','pants','pel'],['leg_short','pants','leg'],['shin','skin','leg'],['foot','skin','foot'],['slip_sole','sole','foot'],['slip_strap','shoes','foot']],{
  pal:{sole:'#f9e4bc',shirt:'#fff4df',pants:'#345380',hair:'#eee1d6',shoes:'#27798a'},
  pat:{shirt:{k:1},pants:{k:5}},face:{iris:'#774627',ew:1.65,eh:1.65,old:1,brow:'#eedace',bw:1.25,bl:2.5,by:-1.88}
 });
 kit('patrol',[H],HAIR.cap,TOP.vest,[...L.legs,...L.shoe],{pat:{extra:{k:6,c:'#d7f23c'},shirt:{k:5},pants:{k:5}},pal:{extra:'#ff8a2a'},face:{iris:'#4a3428',ew:1.6,eh:2.05,bw:1.0,by:-2.3}});
 kit('butler',[H],HAIR.slick,TOP.suit('tie'),[...L.legs,...L.shoe],{pat:{shirt:{k:5},pants:{k:5}},face:{iris:'#4a4452',ew:1.6,eh:1.7,bw:0.85,by:-2.2}});
 P.butler.kit.push(['mustache','hair','head']); P.butler.pal = { shirt: '#3c3d55', pants: '#33344a' };
 kit('meiling',[H],HAIR.pony(0),TOP.apron('f'),[...L.legs,...L.shoe],{
  trim:'#fd8d84',shine:0.25,clip:true,
  pal:{hair:'#582d28',shirt:'#fff0d5',extra:'#247b71',pants:'#473448',shoes:'#bb5044',sole:'#663c36',
    red:'#ff7374',gold:'#ffb940',white:'#fff1d0',strap:'#71bd63'},
  typ:{gold:0},pat:{shirt:{k:5},extra:{k:12,c:'#ffe8bc'},pants:{k:4}},
  face:{lash:1,iris:'#813f25',lip:'#dc5d57',bw:0.58,by:-2.05,brow:'#672c23',ey:1.42,ex:3.65,ew:2.02,eh:2.52,freckles:1}
 });
 P.meiling.kit.push(['clipLeaf','strap','head'],['clipBloom','red','head'],['clipHeart','gold','head',{noLine:1}],
   ['clipBud','white','head'],['clipSeed','gold','head',{noLine:1}]);
 kit('zhou',[HO],HAIR.st,TOP.suit('tie'),[...L.legs,...L.shoe],{pat:{shirt:{k:5},pants:{k:5}},face:{iris:'#5a4030',ew:1.4,eh:1.65,old:1,brow:'#eceef4',bw:1.2,bl:2.5,by:-2.0}}); P.zhou.kit.push(['mustache2','brow','head']);
 kit('yu',[H],HAIR.pony(1),[...TOP.polo('f'),['camera','dark','torso'],['camlens','metal','torso'],['camstrap','strap','torso']],[...L.legs,...L.sneak],{trim:'#dfe6f4',pat:{shirt:{k:5},pants:{k:4}},face:{lash:1,iris:'#4a3a5a',bw:0.6}});
 kit('hua',[H],HAIR.cap,[...TOP.plain('m'),['spots','spot','torso']],[...L.legs,...L.shoe],{trim:'#cfc6b4',pat:{shirt:{k:5},pants:{k:4}},face:{iris:'#5a4632',ew:1.55,eh:1.8,bw:0.9,stub:1}});
 kit('fen',[H],HAIR.pony(2),[...TOP.plain('f'),['badge','white','torso'],['badge2','red','torso']],[...L.legs,...L.sneak],{trim:'#bfeadf',pat:{shirt:{k:5},pants:{k:5}},face:{lash:1,iris:'#6a4630',bw:0.6}});
 kit('shui',[HO],[...HAIR.bald,['towel','white','head']],TOP.apron('m'),[...L.legs,...L.shoe],{trim:'#7aa2cf',pat:{shirt:{k:1},extra:{k:5},pants:{k:5}},face:{iris:'#5a4030',ew:1.4,eh:1.65,old:1,brow:'#dfe0ea',bw:1.2,bl:2.5,by:-1.6}});
 kit('yan',[HK],HAIR.bowl,TOP.suit('bowtie'),[...L.legs,...L.shoe],{pat:{shirt:{k:5},pants:{k:5}},face:{iris:'#5a4030',ew:1.95,eh:2.5,bw:0.7,ey:1.7}});

 const f=(o)=>({pat:Object.assign({shirt:{k:5},pants:{k:5}},o.pat||{}),...o.x,face:o.f}), W={lash:1,bw:0.6}, M={ew:1.55,eh:2.0,bw:0.95,by:-2.45}, OLD={old:1,ew:1.45,eh:1.75,brow:'#d8d6de'};
 kit('chief',[HO],HAIR.cap,TOP.vest,[...L.legs,...L.shoe],{pat:{extra:{k:6,c:'#d7f23c'},shirt:{k:5},pants:{k:5}},pal:{extra:'#ff8a2a'},face:{...M,iris:'#5a4030',old:0.8,brow:'#b9b7c2',bw:1.1}});
 kit('cust1',[H],HAIR.pony(1),TOP.plain('f'),[...L.legs,...L.sneak],f({x:{trim:'#ffe0a4'},f:{...W,iris:'#7a5030'}}));
 kit('cust2',[H],HAIR.short2,TOP.plain('m'),[...L.legs,...L.shoe],f({x:{trim:'#a6dcb0'},f:{...M,iris:'#4a3426'}}));
 kit('shopA',[H],HAIR.short2,TOP.polo('m'),[...L.legs,...L.shoe],f({x:{trim:'#dfe4f0'},pat:{shirt:{k:1},pants:{k:4}},f:{...M,iris:'#4a3a3a'}}));
 kit('shopB',[H],HAIR.pony(0),TOP.blouse,[...L.legs,...L.shoe],f({x:{trim:'#ffffff'},pat:{shirt:{k:2,c:'#e8f2ff'}},f:{...W,iris:'#6a4a34',lip:'#e07a86'}}));
 kit('shopC',[HO],HAIR.perm,[...TOP.blouse,...GL],[...L.legs,...L.shoe],f({x:{trim:'#ffe8ee',curl:1,shine:0.6},pat:{shirt:{k:2,c:'#ffd2dc'}},f:{lash:1,iris:'#5a4a5a',old:1,lip:'#d8606e',brow:'#b8b2c2',bw:0.75}}));
 kit('shopD',[H],HAIR.cap,TOP.plain('m'),[...L.legs,...L.sneak],f({x:{trim:'#6a6a7c'},pat:{pants:{k:4}},f:{...M,iris:'#4a3a3a'}}));
 kit('shopE',[H],HAIR.pony(2),TOP.plain('f'),[...L.legs,...L.shoe],f({x:{trim:'#ffeab8'},pat:{pants:{k:4}},f:{...W,iris:'#7a4a34'}}));
 kit('shopF',[H],HAIR.short,TOP.polo('m'),[...L.legs,...L.shoe],f({x:{trim:'#86c890'},pat:{shirt:{k:1}},f:{...M,iris:'#4a3426',stub:1}}));
 kit('ade',[H],HAIR.short2,TOP.polo('m'),[...L.legs,...L.shoe],f({x:{trim:'#e4eef8'},pat:{shirt:{k:1},pants:{k:4}},f:{...M,iris:'#4a3428',bw:0.85}}));
 kit('ranger',[H],HAIR.cap,TOP.vest,[...L.legs,...L.shoe],{pat:{extra:{k:6,c:'#f2d23c'},shirt:{k:5},pants:{k:5}},pal:{extra:'#e8862a'},face:{...M,iris:'#4a3a28'}});
 kit('jogger',[H],HAIR.short2,TOP.tank('m'),[['hips','pants','pel'],['leg_short','pants','leg'],['shin','skin','leg'],...L.sneak],f({x:{},f:{...M,iris:'#4a3426'}}));
 kit('coupleA',[H],HAIR.pony(0),TOP.blouse,[...L.legs,...L.sneak],f({x:{trim:'#ffffff'},pat:{shirt:{k:2,c:'#fff0f6'}},f:{...W,iris:'#6a4634',lip:'#ee7f92'}}));
 kit('coupleB',[H],HAIR.short,TOP.plain('m'),[...L.legs,...L.shoe],f({x:{trim:'#94aee4'},f:{...M,iris:'#4a3428'}}));
 kit('student',[H],HAIR.short2,[...TOP.plain('m'),...GS],[...L.legs,...L.sneak],f({x:{trim:'#c0c0cc'},pat:{pants:{k:4}},f:{...M,iris:'#4a3a34',bw:0.8}}));
 kit('teacher',[H],HAIR.perm,[...TOP.blouse,...PE],[...L.legs,...L.shoe],f({x:{trim:'#efe4ff',curl:1,shine:0.4},pat:{shirt:{k:2,c:'#c4a8e8'}},f:{lash:1,iris:'#5a3a5a',lip:'#b84a6a',bw:0.7,old:0.3}}));
 kit('fishlady',[H],HAIR.perm,TOP.apron('f'),[['hips','pants','pel'],['leg_tuck','pants','leg'],['boot','shoes','foot'],['sole','sole','foot']],f({x:{trim:'#dfe4ea',curl:1,shine:0.4},f:{lash:1,iris:'#4a3426',bw:0.85,old:0.5,lip:'#d8606e'}}));
 kit('sweeper',[HO],HAIR.cap,TOP.vest,[...L.legs,...L.shoe],{pat:{extra:{k:6,c:'#ffd23a'},shirt:{k:5},pants:{k:5}},pal:{extra:'#f07a2a'},face:{...M,...OLD,iris:'#5a4030',bw:1.1}});
 kit('aunt',[H],HAIR.pony(1),TOP.apron('f'),[...L.legs,...L.shoe],f({x:{trim:'#fff0c8'},f:{lash:1,iris:'#6a4030',old:0.5,lip:'#d8606e',bw:0.7}}));
 kit('aman',[H],HAIR.pony(0),TOP.blouse,[...L.legs,...L.shoe],f({x:{trim:'#fff2e0'},pat:{shirt:{k:2,c:'#ffe0b8'}},f:{...W,iris:'#6a4430',lip:'#e07a78'}}));
 kit('libboy',[H],HAIR.short2,[...TOP.polo('m'),...GS],[...L.legs,...L.sneak],f({x:{trim:'#dce8f4'},f:{...M,iris:'#4a4038',bw:0.75}}));
 kit('dou',[HK],HAIR.bowl,TOP.plain('m'),[...L.legs,...L.sneak],f({x:{trim:'#ffffff'},f:{iris:'#5a4030',ew:1.95,eh:2.5,bw:0.6,ey:1.7}}));
 kit('doumom',[H],HAIR.pony(1),TOP.plain('f'),[...L.legs,...L.shoe],f({x:{trim:'#e6d8f0'},f:{...W,iris:'#5a4034'}}));
 kit('stud',[HK],HAIR.short2,TOP.polo('m'),[...L.legs,...L.sneak],f({x:{trim:'#c8d4ec'},f:{iris:'#4a3a34',ew:1.8,eh:2.3,bw:0.8}}));
 kit('madam',[H],HAIR.perm,[['shirt_v','white','torso'],['collar_shirt','white','torso'],['jacket','shirt','torso'],['lapels','shirt','torso'],['sleeve_l','shirt','arm'],...L.arm,...PE],[...L.legs,...L.shoe],f({x:{curl:1,shine:0.4},f:{lash:1,iris:'#5a3a4a',lip:'#c23a5a',bw:0.7}}));
 kit('kidA',[HK],HAIR.pony(2),TOP.plain('f'),[...L.legs,...L.sneak],f({x:{trim:'#ff8fa8'},f:{lash:1,iris:'#6a4630',ew:1.95,eh:2.5,bw:0.55,ey:1.7}}));
 kit('kidB',[HK],HAIR.cap,TOP.plain('m'),[...L.legs,...L.sneak],f({x:{trim:'#b4e4bc'},f:{iris:'#4a3428',ew:1.95,eh:2.4,bw:0.7,ey:1.75}}));
 return Object.keys(P).filter(k => !P[k].kit);
}
// ---------- 臉：畫在貼圖上，貼到立體的頭上。座標：a 往右、b 往上（跟頭的座標一樣），中心是頭的中心 ----------
function face3(S, q, o = {}) {
  const FACE_N = o.N || 512, FACE_K = FACE_N / 20, C = face3.cv || (face3.cv = {}), cv = C[FACE_N] || (C[FACE_N] = makeCanvas(FACE_N, FACE_N)), g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, FACE_N, FACE_N); g.setTransform(FACE_K, 0, 0, FACE_K, FACE_N / 2, FACE_N / 2); g.lineJoin = g.lineCap = 'round';
  const F = Object.assign({ ex: 3.75, ey: 1.45, ew: 1.75, eh: 2.25, iris: '#6a4128', lash: 0, lid: 0.16, old: 0, lip: null, brow: shade(S.hair, -0.25), bw: 0.62, bl: 2.35, by: -2.35 }, S.face || {}), skD = shade(S.skin, -0.32), line = '#3a1f22', bl = (x, y, rx, ry, c, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, hexA(c, a)); r.addColorStop(0.55, hexA(c, a * 0.55)); r.addColorStop(1, hexA(c, 0)); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
  // 杏桃色臉頰與鼻尖的暖反光
  const blush = Math.max(q.bl, S.blush ? 0.39 : 0.19);
  for (const s of [-1, 1]) {
    bl(s * 5.6, 4.36, 3.25, 1.92, '#ff5a66', 0.81 * blush);
    bl(s * 5.6, 4.32, 1.83, 0.84, '#f65864', 0.38 * blush);
    if (q.bl > 0.75) {
      g.strokeStyle = hexA('#d35257', (q.bl - 0.75) * 2.2); g.lineWidth = 0.21;
      for (let i = -1; i <= 1; i++) {
        g.beginPath(); g.moveTo(s * 5.9 + i * 0.9 + 0.3, 4.1);
        g.lineTo(s * 5.9 + i * 0.9 - 0.3, 5.2); g.stroke();
      }
    }
    if (F.freckles) {
      for (const [x,y,r] of [[3.62,4.06,0.088],[4.18,4.44,0.128],[4.78,3.97,0.105],[5.53,4.36,0.092],[6.07,3.84,0.112]]) {
        _ell(g, s*x, y+0.09*s, r, r, 'rgba(154,61,40,0.52)');
      }
      _ell(g, s*5.25, 3.97+s*0.05, 0.17, 0.10, 'rgba(255,241,211,0.86)', -s*0.2);
    }
    bl(s * F.ex, F.ey - 0.6, F.ew*1.68, F.eh*1.37, '#b94934', 0.24);
  }
  bl(0, 3.1, 1.57, 1.2, '#df4d30', 0.24);
  bl(0, 4.03, 1.06, 0.52, '#b85c3a', 0.32);
  bl(0.2, 2.9, 0.5, 0.28, '#fffadd', 0.86);
  for (const s of [-1, 1]) faceEye(g, S, F, q, s, o);
  for (const s of [-1, 1]) faceBrow(g, S, F, q, s);
  faceMouth(g, S, F, q, bl);
  if (F.old) { g.strokeStyle = hexA(skD, 0.55 * F.old); g.lineWidth = 0.2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 2.0, 3.7); g.quadraticCurveTo(s * 3.3, 4.7, s * 3.25, 6.4); g.stroke(); for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(s * (F.ex + F.ew + 0.75), F.ey + k * 0.55 + 0.1); g.lineTo(s * (F.ex + F.ew + 1.75), F.ey + k * 0.95 - 0.1); g.stroke(); } } }
  return cv;
}
function faceEye(g, S, F, q, s, o) {
  const x = s * F.ex, y = F.ey, W = F.ew, Hh = F.eh, ink = '#2a1620'; g.save(); g.translate(x, y); const eo = clamp(q.eo, 0, 1.4), wide = q.wide > 0.4 ? q.wide : 0;
  if (q.heart > 0.5) { const k = 1 + Math.sin((o.t || 0) * 6) * 0.06; g.scale(k * 1.12, k * 1.12); const hp = () => { g.beginPath(); g.moveTo(0, 2.0); g.bezierCurveTo(-3.7, -0.5, -2.2, -3.0, 0, -1.15); g.bezierCurveTo(2.2, -3.0, 3.7, -0.5, 0, 2.0); }; hp(); g.fillStyle = '#c21e50'; g.fill(); g.lineWidth = 0.36; g.strokeStyle = '#8e1238'; g.stroke(); g.save(); g.clip(); const r = g.createLinearGradient(0, -2, 0, 2); r.addColorStop(0, '#ff4f80'); r.addColorStop(1, '#ff9ab8'); g.fillStyle = r; g.translate(0, 0.12); g.scale(0.9, 0.9); hp(); g.fill(); g.restore(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-0.95, -1.0, 0.42, 0.3, -0.6, 0, 7); g.fill(); g.restore(); return; }
  if (eo <= 0.2 && !wide) { // 閉眼：往上彎＝笑、往下彎＝睡
    const k = q.arc; g.strokeStyle = ink; g.lineWidth = 0.52; g.beginPath(); g.moveTo(-W * 1.08, 0.62 * k); g.quadraticCurveTo(0, -1.9 * k, W * 1.08, 0.62 * k); g.stroke(); if (F.lash) { g.lineWidth = 0.3; for (const i of [0, 1, 2]) { const t = 0.72 + i * 0.16, px = s * (t * 2 - 1) * W * 1.05, py = lerp(0.62 * k, -0.6 * k, 1 - Math.abs(t * 2 - 1)); g.beginPath(); g.moveTo(px, py); g.lineTo(px + s * (0.55 + i * 0.12), py + (k > 0 ? -0.55 + i * 0.22 : 0.55)); g.stroke(); } } if (k > 0.5) { g.strokeStyle = hexA(shade(S.skin, -0.34), 0.5); g.lineWidth = 0.2; g.beginPath(); g.moveTo(-W * 0.8, 1.45); g.quadraticCurveTo(0, 0.55, W * 0.8, 1.45); g.stroke(); } g.restore(); return; }
  // 上眼線的角度、弧度跟著表情走，閉眼與驚訝時仍保留原有的輪廓。
  const scale = q.es * (wide ? 1.13 : 1);
  const w = W * scale, h = Hh * scale, lid = h * (wide ? 1.05 : clamp(eo, 0.2, 1.15));
  const tilt = (F.tilt || (F.lash ? 0.11 : 0.03)) * s;
  const contour = () => {
    g.beginPath(); g.moveTo(-w, h*0.14 + tilt);
    g.bezierCurveTo(-w*0.96, -lid*1.18 + tilt, w*0.96, -lid*1.18 - tilt, w, h*0.14 - tilt);
    g.bezierCurveTo(w*0.94, h*1.12, -w*0.94, h*1.12, -w, h*0.14 + tilt); g.closePath();
  };
  contour();
  const whites = g.createLinearGradient(0,-lid,0,h);
  whites.addColorStop(0,'#c69b9e'); whites.addColorStop(0.48,'#fff9ef'); whites.addColorStop(1,'#fffdfa');
  g.fillStyle=whites; g.fill(); g.save(); g.clip();
  const gx = clamp(q.gx, -1.2, 1.2) * w * 0.32, gy = -clamp(q.gy,-1.2,1.2) * h * 0.27;
  const ir = w*(wide ? 0.57 : 0.83), ih = ir*(F.old ? 1.07 : 1.19);
  g.translate(gx-s*w*0.096, gy-h*0.026);
  const amber = mixC(F.iris,'#ffa63c',0.64);
  _ell(g,0,0,ir,ih,'#381c26');
  const iridescence = g.createLinearGradient(0,-ih,0,ih);
  for (const [pos,col] of [[0,'#321a26'],[0.28,shade(F.iris,-0.56)],[0.62,F.iris],[0.84,amber],[1,'#ffe399']]) {
    iridescence.addColorStop(pos,col);
  }
  _ell(g,0,0,ir*0.91,ih*0.92,iridescence);
  // 虹膜下緣的透光弧線
  g.strokeStyle='rgba(255,205,130,0.65)'; g.lineWidth=ir*0.095;
  g.beginPath(); g.ellipse(0,0,ir*0.76,ih*0.81,0,0.61,2.72); g.stroke();
  const pupil = wide ? 0.39 : 0.64;
  _ell(g,0,-ih*0.11,ir*pupil,ih*pupil,'#271420');
  const glint = g.createLinearGradient(0,-ih,0,0);
  glint.addColorStop(0,'rgba(126,99,153,0.9)'); glint.addColorStop(1,'rgba(81,62,104,0)');
  _ell(g,0,-ih*0.5,ir*0.76,ih*0.36,glint);
  _ell(g,-ir*0.39,-ih*0.42,ir*0.287,ih*0.244,'#fffdf7',0.43);
  _ell(g,ir*0.26,-ih*0.27,ir*0.103,ih*0.092,'#fffdf7');
  _ell(g,ir*0.46,ih*0.47,ir*0.14,ih*0.13,'#fffce0');
  _ell(g,-ir*0.31,ih*0.63,ir*0.105,ih*0.07,'#ffe8b5');
  if (q.wet>0.2) {
    _ell(g,0,ih*0.82,ir*0.92,ih*0.33,hexA('#cde8ff',q.wet*0.92));
    _ell(g,ir*0.11,ih*0.61,ir*0.24,ih*0.075,'#ffffff');
  }
  g.restore();
  // 由內眼角到眼尾逐漸變厚，讓小尺寸的眼睛輪廓仍然清楚。
  g.scale(s,1);
  const outerTilt=tilt*s;
  g.fillStyle=ink;
  g.beginPath(); g.moveTo(-w*1.01,h*0.15+outerTilt);
  g.bezierCurveTo(-w*0.95,-lid*1.15+outerTilt, w*0.89,-lid*1.11-outerTilt,w*0.94,h*0.14-outerTilt);
  g.quadraticCurveTo(w*1.03,h*0.22-outerTilt,w*1.09,h*0.1-outerTilt);
  g.bezierCurveTo(w*1.03,-lid*1.47-outerTilt,-w*1.11,-lid*1.39+outerTilt,-w*1.01,h*0.15+outerTilt); g.fill();
  g.beginPath(); g.moveTo(-w*0.74,h*0.63);
  g.quadraticCurveTo(w*0.06,h*1.08,w*0.86,h*0.44); g.lineWidth=0.15; g.strokeStyle='#914f41'; g.stroke();
  if(F.lash) {
    for (const [x,y,l] of [[0.97,-0.13,0.54],[0.84,-0.56,0.48],[0.65,-0.77,0.26]]) {
      g.save(); g.translate(x*w,y*lid-outerTilt); g.beginPath(); g.moveTo(-0.27,-0.11);
      g.quadraticCurveTo(0.15,0,l*w,-0.86); g.quadraticCurveTo(l*w*0.71,0.01,-0.06,0.36); g.fill(); g.restore();
    }
  }
  g.strokeStyle=hexA('#a84433',0.56); g.lineWidth=0.13; g.beginPath(); g.moveTo(-w*0.74,-lid*0.81-0.4);
  g.quadraticCurveTo(0,-lid*1.19-0.85,w*0.81,-lid*0.79-0.35); g.stroke();
  g.restore();
}
function faceBrow(g, S, F, q, s) {
  g.save(); g.translate(s * (F.ex + 0.05), F.by - 0.25 * q.bv); const i = q.bi * 0.92, u = q.bo * 0.92, L = F.bl, th = F.bw; // i 內側、u 外側（正＝往下）
  g.fillStyle = F.brow; g.beginPath(); g.moveTo(-s * L * 0.92, i - th * 0.35); g.quadraticCurveTo(0, (i + u) / 2 - 0.75 - th * 0.55, s * L * 1.05, u + 0.05); g.quadraticCurveTo(0, (i + u) / 2 - 0.7 + th * 0.62, -s * L * 0.92, i + th * 0.55); g.quadraticCurveTo(-s * L * 1.08, i + 0.1, -s * L * 0.92, i - th * 0.35); g.fill();
  if (S.brows) { g.strokeStyle = F.brow;
    for (const [layer, color] of [F.brow, '#fff8ee', '#9d685741'].entries()) {
      g.strokeStyle = color; g.lineWidth = [0.38,0.20,0.11][layer];
      for (let k = 0; k < 6; k++) {
        const t = (k + layer*0.18) / 6, x = s * L * (-0.86 + 1.68*t);
        const y = lerp(i, u, t) - 0.33 * Math.sin(t*Math.PI) - Math.cos(k*4)*0.13 - 0.06*layer;
        g.beginPath(); g.moveTo(x,y+0.24); g.quadraticCurveTo(x+s*0.4,y-0.49,x+s*0.95,y-0.47+0.27*t); g.stroke();
      }
    }
  }
  g.restore();
}
function faceMouth(g, S, F, q, bl) {
  const mo = clamp(q.mo, 0, 1.4), w = q.mw * (F.lash ? 0.86 : 0.98), k = q.mc; g.save(); g.translate(q.mx * 0.9, 5.79); const line = F.lip ? shade(F.lip, -0.45) : '#5a2430'; g.strokeStyle = line; g.lineCap = 'round';
  if (mo > 0.12) {
    const h = 0.55 + mo * 1.75, gr = q.mg, ww = w * lerp(0.86, 1.25, gr), up = -0.5 * k, sh = () => { g.beginPath(); if (gr > 0.4) { g.moveTo(-ww, up - 0.4); g.quadraticCurveTo(0, up + 0.35, ww, up - 0.4); g.bezierCurveTo(ww * 0.98, h * 0.8, ww * 0.5, h * 1.28, 0, h * 1.28); g.bezierCurveTo(-ww * 0.5, h * 1.28, -ww * 0.98, h * 0.8, -ww, up - 0.4); } else g.ellipse(0, 0.2, Math.max(0.7, ww * (1 - mo * 0.12)), h * 0.9, 0, 0, 7); g.closePath(); };
    sh(); const r = g.createLinearGradient(0, -h, 0, h * 1.2); r.addColorStop(0, '#4a0f1c'); r.addColorStop(1, '#8a2434'); g.fillStyle = r; g.fill(); g.save(); g.clip(); g.fillStyle = '#ee7d86'; g.beginPath(); g.ellipse(0, h * 1.12, ww * 0.74, h * 0.62, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(-ww * 0.15, h * 0.82, ww * 0.25, h * 0.1, 0, 0, 7); g.fill(); g.fillStyle = '#fffaf2'; if (gr > 0.4 || mo > 0.6) { g.beginPath(); g.moveTo(-ww * 1.1, up - 1.2); g.lineTo(ww * 1.1, up - 1.2); g.lineTo(ww * 0.86, up + 0.42 + (gr > 0.4 ? 0.1 : -0.35 - h * 0.35)); g.quadraticCurveTo(0, up + 0.98 + (gr > 0.4 ? 0.05 : -0.35 - h * 0.35), -ww * 0.86, up + 0.42 + (gr > 0.4 ? 0.1 : -0.35 - h * 0.35)); g.fill(); } g.restore(); sh(); g.lineWidth = F.lip ? 0.5 : 0.34; if (F.lip) g.strokeStyle = F.lip; g.stroke(); if (F.lip) { g.strokeStyle = line; g.lineWidth = 0.16; g.stroke(); } bl(0, h * 1.28 + 0.75, 1.8, 0.55, shade(S.skin, -0.34), 0.4);
  } else {
    const path = () => { g.beginPath(); if (q.wv > 0.3) { g.moveTo(-w * 1.1, 0.4); g.bezierCurveTo(-w * 0.55, -0.75, -w * 0.2, 0.9, w * 0.25, 0.05); g.quadraticCurveTo(w * 0.7, -0.5, w * 1.1, 0.3); } else { g.moveTo(-w * 1.1, -0.42 * k); g.quadraticCurveTo(q.mx * 0.8, 0.98 * k + 0.1, w * 1.1, -0.42 * k - q.mx * 0.5); } }; if (F.lip) { g.lineWidth = F.old ? 0.88 : 0.66; g.strokeStyle = hexA(F.lip, 0.68); path(); g.stroke(); g.strokeStyle = line; } g.lineWidth = 0.275; path(); g.stroke();
    if (q.wv <= 0.3 && k > 0.3) for (const s of [-1, 1]) { g.lineWidth = 0.19; g.beginPath(); g.arc(s * w * 1.04, -0.42 * k - 0.05 + (s > 0 ? -q.mx * 0.5 : 0), 0.235, s > 0 ? -0.9 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.9); g.stroke(); } bl(0, 1.16+Math.max(0,k)*0.22,1.14,0.43,'#bf6351',0.21);
    if (F.lip && q.wv<0.3) _ell(g,0.15,0.53+Math.max(0,k)*0.23,0.38,0.079,'#fff2d4');
  }
  g.restore();
}
