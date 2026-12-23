// ================= 貓的動作：全部照影片裡那隻貓 =================
// 端坐、轉頭、瞇眼喵、低頭聞地板、走過來蹭、翹著短尾巴走開、蹲下、撲通側躺、伸懶腰、抬頭看人、打滾用手遮臉。
const CPOSE = {
  stand: {},
  // 端坐：屁股大、胸挺起來、尾巴繞在旁邊
  sit: { px: -5.4, py: 5.7, cx: 2.4, cy: 14.0, arch: 2.3, belly: 1.14, fat: 1.05, np: 1.12, nl: 7.4, ax: 5.4, az: 1.8, bx: 5.0, bz: -1.8, dx: 0.4, dz: 4.7, ex: 0.4, ez: -4.7, hf: 0, tb: 0.5, ty: 0.85, tk: 0.08, cam: 0.6 },
  // 坐著低頭聞地板
  sniff: { px: -5.6, py: 5.8, cx: 4.4, cy: 11.2, arch: 2.9, belly: 1.12, fat: 1.05, np: -0.42, nl: 8.6, hp: -0.62, ax: 6.6, az: 2.0, bx: 6.0, bz: -2.0, dx: 0.2, dz: 4.7, ex: 0.2, ez: -4.7, hf: 0, tb: 0.5, ty: 0.85, tk: 0.08, cam: 0.25, er: 0.5, el: 0.5, lid: 0.42, gy: -0.6 },
  // 站著低頭聞
  sniffStand: { cy: 12.6, np: -0.62, nl: 9.0, hp: -0.55, arch: 1.4, tb: 0.35, cam: 0.2, er: 0.35, el: 0.35, lid: 0.4, gy: -0.6 },
  // 母雞蹲
  loaf: { px: -6.0, py: 5.0, cx: 4.8, cy: 5.6, arch: 1.7, fat: 1.05, np: 0.95, nl: 7.4, ax: 4.6, az: 1.9, bx: 4.6, bz: -1.9, dx: -1.8, dz: 4.3, ex: -1.8, ez: -4.3, hf: 0, tb: -0.2, ty: 1.5, tk: 0.05, cam: 0.45 }, // 手收在胸口下面、肚子貼地、尾巴繞在身體旁邊
  // 壓低身體（躲、準備撲）
  crouch: { px: -8.4, py: 8.4, cx: 7.0, cy: 7.8, arch: 1.5, np: 0.3, nl: 8.0, ax: 9.4, bx: 9.0, dx: -6.8, dz: 3.6, ex: -7.2, ez: -3.6, hf: 0.35, tb: 0.15, tk: 0.3, lid: 0.3, pu: 0.8 },
  // 站起來、前腳搭在花盆上，伸長脖子聞花
  reach: { px: -6.8, py: 10.8, cx: 3.4, cy: 19.6, arch: 1.3, np: 0.72, nl: 8.6, hp: -0.12, ax: 11.6, ay: 13.2, az: 1.8, bx: 10.6, by: 12.6, bz: -1.8, dx: -7.4, dz: 3.2, ex: -9.2, ez: -3.0, hf: 0.45, pf: 0.2, tb: 0.35, ty: 0.3, tk: 0.5, cam: 0.12 },
  // 屁股往下坐、準備倒下（影片 42 秒）
  lower: { px: -7.6, py: 7.0, cx: 5.6, cy: 10.6, arch: 2.0, np: 0.5, ax: 9.2, bx: 7.6, dx: -3.4, dz: 4.4, ex: -4.6, ez: -4.2, hf: 0.2, tb: 0.1, ty: 0.5, cam: 0.2 },
  // 側躺伸懶腰：前後腳拉到最長
  stretchSide: { th: 0.62, px: -9.8, py: 4.7, cx: 8.8, cy: 4.6, arch: 0.2, rp: -1.38, rc: -1.28, np: 0.18, ny: -0.5, nl: 7.8, hr: -1.1, hp: 0.1, cam: 0.8, ax: 19.4, ay: 2.1, az: 8.8, bx: 17.4, by: 0, bz: 8.2, dx: -20.6, dy: 1.7, dz: 6.4, ex: -18, ey: 0, ez: 8.4, pf: 1, ph: 1, tb: 0.35, ty: 0, tk: 0.5, eo: 0.05, arc: -0.35 },
  // 側躺抬頭看人
  side: { th: 0.6, px: -8.6, py: 4.8, cx: 5.8, cy: 6.9, arch: 0.7, rp: -1.22, rc: -0.42, np: 1.0, nl: 7.8, cam: 0.72, ax: 14.8, ay: 0, az: 2.8, bx: 14.2, by: 0, bz: -1.6, dx: -9, dy: 2.1, dz: 11.8, ex: -5, ey: 0, ez: 12.4, pf: 0.55, ph: 1, tb: 0.5, ty: 0, tk: 0.7 },
  // 打滾：手蓋住臉、後腳踢出去
  roll: { th: 0.62, px: -8.8, py: 4.9, cx: 7.0, cy: 4.8, arch: -0.6, rp: -1.95, rc: -1.85, np: -0.02, nl: 7.4, hr: -1.15, hp: 0.15, cam: 0.55, ax: 14.6, ay: 9.2, az: 4.2, bx: 19.0, by: 1.4, bz: 3.4, dx: -19.0, dy: 5.4, dz: 4.6, ex: -14.8, ey: 1.0, ez: 10.4, pf: 1, ph: 1, tb: 0.35, ty: 0, tk: 0.6, eo: 0.05, arc: 0.35, oa: 1 },
  // 翻肚：肚子朝上、手手縮著、頭倒過來看你
  belly: { th: 0.6, px: -8.2, py: 5.1, cx: 6.4, cy: 5.0, arch: -0.9, rp: -2.55, rc: -2.45, np: 0.02, nl: 7.6, hr: -2.35, hp: 0.05, cam: 0.72, ax: 9.2, ay: 11.4, az: 3.0, bx: 11, by: 10.2, bz: 6.4, dx: -11.4, dy: 11.2, dz: 4.4, ex: -13.6, ey: 7.0, ez: 9.0, pf: 0.7, ph: 0.7, tb: 0.2, ty: 0.2, tk: 0.5, pu: 0.85, lid: 0.02 },
  // 前腳往前伸、屁股翹高
  bow: { px: -8.4, py: 14.6, cx: 7.2, cy: 6.2, arch: -0.9, np: 0.94, nl: 7.4, ax: 20.8, bx: 20.0, dx: -9.2, ex: -9.6, tb: 1.25, tk: 0.9, eo: 0.06, arc: -0.3, cam: 0.45 },
  // 蹭：背拱起來、尾巴翹高、頭歪過去、眼睛瞇瞇
  rub: { py: 14.6, cy: 13.6, arch: 1.9, np: 0.62, nl: 8.2, hr: 0.42, hp: -0.12, tb: 1.42, tk: 0.7, eo: 0.05, arc: -0.55, smile: 0.7, cam: 0.35, er: 0.25, el: 0.25 },
  // 弓背炸毛：對決、被嚇到
  hiss: { px: -7.2, py: 15.4, cx: 6.2, cy: 13.6, arch: 4.4, np: 0.42, nl: 7.4, hp: -0.1, tb: 1.35, tk: 0.5, puff: 0.75, er: 1.0, el: 1.0, ef: 0.45, eo: 1.05, lid: 0.3, pu: 0.85, ax: 7.2, bx: 6.4, dx: -7.6, ex: -8.2, cam: 0.35 },
  // 舔手手
  groom: { px: -5.4, py: 5.7, cx: 2.4, cy: 13.6, arch: 2.6, belly: 1.14, fat: 1.05, np: 0.66, nl: 7.4, hp: -0.42, ax: 13.0, ay: 11.2, az: 0.9, wa: -1.05, bx: 5.0, bz: -1.8, dx: 0.4, dz: 4.7, ex: 0.4, ez: -4.7, hf: 0, pf: 0, tb: 0.5, ty: 0.85, tk: 0.08, cam: 0.42, eo: 0.05, arc: 0.1, tg: 0.8, oa: 1 },
  // 用後腳抓癢：身體歪一邊，頭湊過去
  scratch: { px: -5.6, py: 5.5, cx: 1.6, cy: 12.4, arch: 2.9, belly: 1.12, fat: 1.05, rp: -0.24, rc: -0.08, yc: 0.2, np: 0.12, ny: 0.3, nl: 7.0, hr: -0.7, hp: -0.06, ax: 5.2, az: 2.2, bx: 5.4, bz: -2.6, dx: 3.8, dy: 13.8, dz: 8.4, ld: 1, ex: -0.4, ez: -5.0, hf: 0, tb: 0.35, ty: -0.6, tk: 0.1, cam: 0.5, eo: 0.05, arc: 0.12, er: 0.4, el: 0.1 },
  // 伸懶腰下半場：身體往前走，後腳一隻一隻往後拉直
  lunge: { px: -5.6, py: 13.6, cx: 10.2, cy: 14.8, arch: -0.2, kp: -0.3, np: 0.95, nl: 8.4, hp: 0.16, ax: 11.6, bx: 9.6, dx: -20, dy: 1.6, wd: 1.25, ex: -7.2, tb: 0.5, tk: 0.3, eo: 0.05, arc: -0.3, cam: 0.35 },
  // 撲之前：前半身壓低、屁股抬高扭來扭去
  wiggle: { px: -8.0, py: 10.6, cx: 7.2, cy: 7.4, arch: 1.7, np: 0.22, nl: 8.0, ax: 9.6, bx: 8.8, dx: -6.4, dz: 2.6, ex: -7.6, ez: -2.6, hf: 0.7, tb: -0.1, tk: 0.25, lid: 0.12, pu: 1, er: -0.2, el: -0.2, cam: 0.2 },
  // 蜷成一圈睡：鼻子埋在手和尾巴裡
  curl: { th: 0.56, px: -5.0, py: 4.9, cx: 4.2, cy: 4.8, arch: 1.9, fat: 1.05, rp: -0.9, rc: -0.8, yp: -0.95, yc: 1.0, np: -0.02, ny: 1.55, nl: 6.2, hy: 2.55, hp: -0.12, hr: -0.52, ax: 4.6, az: 5.2, bx: 2.4, bz: 4.6, dx: -3.6, dz: 6.2, ex: -1.0, ez: 5.6, hf: 0, pf: 1, ph: 1, tb: -0.55, ty: 1.5, tk: 0, cam: 0, eo: 0.02, arc: 0.45 },
  // 睡
  sleep: { px: -5.8, py: 5.0, cx: 4.8, cy: 5.2, arch: 1.9, fat: 1.05, np: -0.05, nl: 6.4, hp: -0.25, hr: 0.25, ax: 7.6, az: 1.4, bx: 7.6, bz: -1.4, dx: -1.6, dz: 4.3, ex: -1.6, ez: -4.3, hf: 0, tb: -0.2, ty: 1.6, tk: 0.05, cam: 0.6, eo: 0.02, arc: 0.45 },
};
const cposeQ = (name, over) => Object.assign({}, CAT_REST, CPOSE[name] || {}, over || {});

// ---------- 走路、小跑、奔跑、跳 ----------
// 照真貓的步態資料做的：
// 走：四拍（右後→右前→左後→左前），前腳 62%、後腳 59% 的時間踩在地上，左右腳幾乎踩在同一條線上，後腳會踩過前腳的腳印；
//     身體左右扭多、上下動少，頭保持平穩；撐體重的那一邊肩膀和屁股比較高。
// 小跑：斜對角的兩隻腳一起動。奔跑：後腳兩拍、騰空拉長、前腳兩拍、騰空縮起來（一步騰空兩次），脊椎一縮一伸。
const WAVE = (ph, at = 0, n = 1) => Math.cos((ph - at) * n * Math.PI * 2);
// 一段一段的關鍵值，中間平滑
const keyW = (K, u) => { for (let i = 0; i < K.length - 1; i++) if (u <= K[i + 1][0]) { const a = K[i], b = K[i + 1], t = (u - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); } return K[K.length - 1][1]; };
// 腳掌捲起來的程度：前腳抬起來手腕整個往後折，快落地時腳尖微微翹起來；後腳比較硬
const ROLL_F = [[0, 0.72], [0.2, 1.5], [0.45, 1.12], [0.76, 0.1], [0.9, -0.16], [1, 0]], ROLL_H = [[0, 0.78], [0.2, 1.05], [0.48, 0.6], [0.78, 0], [0.92, -0.14], [1, 0]];
// 一隻腳：p 走到哪（0 剛踩下去）、D 踩在地上的比例、s 前後多遠、h 抬多高 → [x, y, 捲多少]
function gaitFoot(p, D, s, h, front, big = 1) {
  p = ((p % 1) + 1) % 1; const pit = w => (w > 0.25 ? Math.max(0, 1.8 * Math.sin((w - 0.25) * 1.08) - 0.2) : 0);
  if (p < D) { const k = p / D, w = front ? 0.72 * smooth(clamp((k - 0.6) / 0.4, 0, 1)) : 0.78 * smooth(clamp((k - 0.55) / 0.45, 0, 1)); return [s * (1 - 2 * k), pit(w), w]; }
  // 擺動：離地、落地那一瞬間的速度都跟地面一樣，所以腳不會「頓」一下
  const u = (p - D) / (1 - D), m = -2 * s / D * (1 - D), u2 = u * u, u3 = u2 * u, x = (2 * u3 - 3 * u2 + 1) * -s + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * s + (u3 - u2) * m, w = keyW(front ? ROLL_F : ROLL_H, u) * (u > 0 && u < 0.75 ? 1 + (big - 1) * Math.sin(Math.min(1, u / 0.75) * Math.PI) : 1);
  return [x, h * Math.sin(Math.PI * Math.pow(u, 0.8)) + pit(w) * (1 - u * 0.3), w];
}
// L：走一圈前進多遠（骨架單位）；tr 0 走、1 小跑；sn 0～1 躡手躡腳
const WALK_L = 31, RUN_L = 60;
function gaitWalk(ph, a = 1, q = {}, o = {}) {
  const tr = o.tr || 0, sn = o.sn || 0, L = o.L || WALK_L * a, k = clamp(L / WALK_L, 0.2, 1.3), Df = lerp(lerp(0.625, 0.45, tr), 0.68, sn), Dh = lerp(lerp(0.59, 0.43, tr), 0.66, sn), sf = L * Df / 2, sh = L * Dh / 2, rf = lerp(0.25, 0.5, tr), lf = lerp(0.75, 1, tr), hf = (1.9 + tr * 0.7 + sn * 0.5) * Math.min(1, k + 0.15), hh = (1.45 + tr * 0.6) * Math.min(1, k + 0.15), W2 = lerp(1, 0.72, tr);
  const R = gaitFoot(ph, Dh, sh, hh, 0), r = gaitFoot(ph - rf, Df, sf, hf, 1, 1 + tr * 0.1), E = gaitFoot(ph - 0.5, Dh, sh, hh, 0), l = gaitFoot(ph - lf, Df, sf, hf, 1, 1 + tr * 0.1), mh = Dh / 2, mf = rf + Df / 2;   // mh、mf：後腳、前腳撐體重的正中間
  const bob = lerp(0.3, 0.75, tr) * k, cy = 14.0 + WAVE(ph, mf, 2) * bob * (1 - 2 * tr), py = 13.9 + WAVE(ph, mh, 2) * bob * (1 - 2 * tr), sw = 0.55 * k * (1 - tr * 0.5);
  return Object.assign({ dx: -9.3 + R[0], dy: R[1], wd: R[2], ax: 7.5 + r[0], ay: r[1], wa: r[2], ex: -9.3 + E[0], ey: E[1], we: E[2], bx: 7.5 + l[0], by: l[1], wb: l[2],
    az: 1.35 * W2, bz: -1.35 * W2, dz: 1.55 * W2, ez: -1.55 * W2, py, cy, pz: WAVE(ph, mh) * sw, cz: WAVE(ph, mf) * sw * 0.9, rp: -WAVE(ph, mh) * 0.1 * k, rc: -WAVE(ph, mf) * 0.09 * k, yp: -WAVE(ph, 0.02) * 0.17 * k * (1 - tr * 0.4), yc: -WAVE(ph, rf + 0.02) * 0.14 * k * (1 - tr * 0.4), arch: 0.95 + WAVE(ph, 0.1, 2) * 0.12,
    // 頭：身體在動，頭穩穩的（脖子去抵銷）
    np: 0.6 - (cy - 14) * 0.14, ny: -WAVE(ph, mf) * sw * 0.09, hp: -0.03, nl: 8.0, ty: WAVE(ph, 0.3) * 0.34 * k, tb: 0.92 + WAVE(ph, mh, 2) * 0.05, hf: 1, cam: 0.2 }, q);
}
// 跑：後腳蹬出去→身體拉長騰空→前腳落地→背拱起來、後腳踩到前腳前面
function gaitRun(ph, a = 1, q = {}) {
  const D = 0.27, s = RUN_L * a * D / 2, F = (at, x0, h, f) => { const r = gaitFoot(ph - at, D, s, h, f, f ? 1.3 : 1.15); return [x0 + r[0], r[1], r[2]]; }, d = F(0, -7.6, 3.9, 0), e = F(0.09, -8.2, 3.9, 0), b = F(0.46, 8.6, 4.9, 1), A = F(0.57, 8.2, 4.9, 1);
  const g = WAVE(ph, 0.98), air = 0.9 * Math.max(0, WAVE(ph, 0.41, 2)), py = 13.0 - WAVE(ph, 0.17) * 1.25 + air, cy = 13.5 - WAVE(ph, 0.64) * 1.5 + air;
  return Object.assign({ dx: d[0], dy: d[1] + air * (d[1] > 0.6 ? 0.5 : 0), wd: d[2], ex: e[0], ey: e[1] + air * (e[1] > 0.6 ? 0.5 : 0), we: e[2], ax: A[0], ay: A[1] + air * (A[1] > 0.6 ? 0.5 : 0), wa: A[2], bx: b[0], by: b[1] + air * (b[1] > 0.6 ? 0.5 : 0), wb: b[2], az: 1.5, bz: -1.5, dz: 1.9, ez: -1.9,
    px: -9.0 + g * 2.1, cx: 8.1 - g * 1.6, arch: 1.0 + g * 2.5, kp: 0.1 + g * 0.42, py, cy, np: 0.4 - (cy - 13.5) * 0.12, hp: -0.03, nl: 8.4, rp: -WAVE(ph, 0.15) * 0.06, rc: WAVE(ph, 0.6) * 0.06, yp: -WAVE(ph, 0.02) * 0.06, yc: -WAVE(ph, 0.5) * 0.06, tb: 0.42 - WAVE(ph, 0.2) * 0.34, tk: 0.35, ty: WAVE(ph, 0.4) * 0.1, hf: 1, cam: 0.12, er: 0.5, el: 0.5, lid: 0.1, pu: 0.85 }, q);
}
// 追自己的尾巴：身體彎成一個 C，頭往後找尾巴，前腳往一邊踩、後腳往另一邊踩，整隻在原地轉
function gaitSpin(ph, q = {}) {
  const D = 0.5, F = (at, f) => gaitFoot(ph - at, D, 4.4, 2.0, f, 1), R = F(0, 0), r = F(0.5, 1), E = F(0.5, 0), l = F(0, 1), b = WAVE(ph, 0.2, 2);
  return Object.assign({ px: -7.4, cx: 6.4, py: 11.8 + b * 0.35, cy: 11.4 - b * 0.4, arch: 1.7, pz: 0.6, cz: 1.0, yp: -0.62, yc: 0.72, rp: 0.1, rc: 0.14, ny: 1.22 + b * 0.05, np: 0.3, nl: 8.0, hy: 1.75, hp: -0.16 + b * 0.04, hr: -0.12, cam: 0.05, ax: 7.2, ay: r[1], az: 3.0 + r[0], wa: r[2], bx: 7.8, by: l[1], bz: 0.2 + l[0], wb: l[2], dx: -8.4, dy: R[1], dz: 2.2 - R[0], wd: R[2], ex: -9.0, ey: E[1], ez: -1.2 - E[0], we: E[2], hf: 1, tb: 0.34 + b * 0.06, ty: 1.15 + WAVE(ph, 0.4) * 0.18, tk: 0.1, eo: 1.1, pu: 1, lid: 0.02, er: -0.1, el: -0.1, mo: 0.2 }, q);
}
// 跳（k 0～1）：蹲下去蓄力→後腳整個伸直蹬出去、前腳先離地收在胸前→在空中拉長→前腳伸出去先著地→背拱起來、後腳落在前腳旁邊
// L：跳多遠、H：現在離地多高（骨架單位）。起跳那一下後腳還踩在原地，身體先衝出去，腳整個拉直了才離地。
function gaitJump(k, q = {}, L = 0, H = 0) {
  const K = (...p) => keyW(p, k); const G = Object.assign({ px: K([0, -8.2], [0.1, -7.4], [0.36, -9.8], [0.7, -8.8], [1, -7.2]), py: K([0, 10.6], [0.08, 10.2], [0.3, 12.6], [0.55, 15.8], [0.84, 17.4], [1, 15.0]), cx: K([0, 7.4], [0.26, 8.4], [0.7, 8.8], [1, 7.8]), cy: K([0, 13.6], [0.18, 18.6], [0.46, 17.2], [0.76, 13.0], [1, 10.6]), arch: K([0, 2.2], [0.22, 0.2], [0.5, 0.1], [0.82, 1.6], [1, 2.6]), kp: K([0, 0.4], [0.26, -0.22], [0.6, 0], [0.86, 0.3], [1, 0.5]),
    np: K([0, 0.8], [0.25, 0.7], [0.6, 0.4], [0.85, 0.42], [1, 0.72]), hp: K([0, 0.1], [0.35, 0], [0.7, -0.34], [1, -0.1]), nl: 8.2,
    ax: K([0, 8.6], [0.16, 12.6], [0.4, 13.8], [0.6, 16.0], [0.76, 18.6], [0.9, 17.2], [1, 13.0]), ay: K([0, 1.6], [0.16, 9.4], [0.4, 11.0], [0.6, 7.0], [0.76, 1.8], [0.9, -1.6], [1, -0.4]), wa: K([0, 1.0], [0.2, 1.8], [0.44, 1.6], [0.66, 0.6], [0.82, -0.1], [1, -0.05]), bx: K([0, 7.6], [0.16, 11.2], [0.4, 12.4], [0.62, 14.8], [0.8, 17.2], [0.93, 15.6], [1, 12.2]), by: K([0, 1.0], [0.16, 8.2], [0.4, 9.8], [0.62, 6.8], [0.8, 1.9], [0.93, -1.0], [1, 0]), wb: K([0, 0.9], [0.2, 1.85], [0.44, 1.7], [0.66, 0.8], [0.84, 0], [1, 0]),
    dx: K([0, -7.6], [0.1, -20.4], [0.28, -22.4], [0.46, -20.4], [0.64, -14.2], [0.84, -8.0], [1, -4.0]), dy: K([0, 0], [0.1, -0.6], [0.26, 2.4], [0.44, 5.6], [0.64, 7.6], [0.84, 6.4], [1, 2.0]), wd: K([0, 0.2], [0.1, 1.1], [0.28, 1.4], [0.46, 1.25], [0.68, 0.65], [0.88, 0.15], [1, 0]), ex: K([0, -8.8], [0.11, -21.6], [0.3, -23.8], [0.48, -21.8], [0.66, -15.6], [0.86, -9.4], [1, -5.4]), ey: K([0, 0], [0.11, -0.8], [0.28, 1.8], [0.46, 4.8], [0.66, 7.0], [0.86, 6.0], [1, 1.8]), we: K([0, 0.2], [0.11, 1.1], [0.3, 1.45], [0.48, 1.3], [0.7, 0.7], [0.9, 0.2], [1, 0]),
    hf: 1, az: 1.7, bz: -1.7, dz: 2.1, ez: -2.1, tb: K([0, 0.4], [0.24, -0.1], [0.55, 0.35], [0.82, 1.15], [1, 0.95]), tk: 0.4, er: K([0, 0.6], [0.4, 0.3], [1, 0.1]), el: K([0, 0.6], [0.4, 0.3], [1, 0.1]), pu: 0.9, lid: 0.02, cam: 0.12, pz: 0, cz: 0 }, q);
  if (L > 20) { const e = clamp(12.5 / L, 0.045, 0.12), u = k / e; if (u < 1.7) { const w = 1 - smooth(clamp((u - 1) / 0.7, 0, 1)), fx = -7.8 - Math.min(k, e) * L, fy = -Math.min(H, 8); G.dx = lerp(G.dx, fx, w); G.ex = lerp(G.ex, fx - 1.2, w); G.dy = lerp(G.dy, fy, w); G.ey = lerp(G.ey, fy, w); G.wd = G.we = lerp(G.wd, 0.25 + Math.min(1, u) * 0.95, w); } }
  return G;
}

// ---------- 照影片編的戲 ----------
// 每一步：[秒, 姿勢, 改哪些, {k 動作快慢, psi 轉身}]
const SMALLMEOW = { eo: 0.05, arc: -0.32, mo: 0.42, hp: 0.06 }, BIGMEOW = { eo: 0.02, arc: -0.38, mo: 0.9, hp: 0.16, er: 0.3, el: 0.3, nl: 8.0 }, WIDE = { eo: 1.12, lid: 0.02, pu: 0.8 };
const CCLIP = {
  look: [[1.1, 'sit'], [0.42, 'sit', SMALLMEOW], [1.0, 'sit', WIDE], [0.16, 'sit', { eo: 0.02, arc: 0.1 }], [1.15, 'sit', { look: -0.95, er: -0.2 }, { k: 1.7 }], [0.9, 'sit', {}, { k: 1.5 }]],
  look2: [[0.8, 'sit'], [1.2, 'sit', { look: 0.95, hp: 0.05, el: -0.2 }, { k: 1.6 }], [0.16, 'sit', { eo: 0.02 }], [0.9, 'sit', { cam: 0.9, hr: 0.22 }]],
  meow: [[0.5, 'sit', { cam: 0.85 }], [0.62, 'sit', Object.assign({ cam: 0.85 }, BIGMEOW), { k: 1.6 }], [0.7, 'sit', Object.assign({ cam: 0.85 }, WIDE)]],
  sniff: [[0.5, 'sit', { np: 0.5, hp: -0.45, gy: -0.8, lid: 0.35 }], [0.6, 'sniff'], [1.5, 'sniff', { sniff: 1 }], [0.7, 'sniff', { ny: 0.4, hp: -0.7, sniff: 1 }], [0.5, 'sit', { np: 0.7, hp: -0.1 }], [0.7, 'sit', { lookup: 0.3, cam: 0.8 }]],
  // 洗臉：先舔手，再用手從耳朵後面往前抹臉，抹兩下又舔
  groom: [[0.4, 'groom', { tg: 0, eo: 0.5, ay: 7.5, ax: 10 }], [1.5, 'groom', { lick: 1 }], [1.75, 'groom', { wipe: 1 }], [1.1, 'groom', { lick: 1 }], [1.75, 'groom', { wipe: 1 }], [0.8, 'sit', { cam: 0.8 }]],
  scratch: [[0.42, 'scratch', { dx: 2.5, dy: 7 }], [1.25, 'scratch', { scr: 1 }], [0.22, 'scratch', { eo: 0.4 }], [0.8, 'scratch', { scr: 1 }], [0.45, 'sit', { shake: 1, cam: 0.5 }], [0.8, 'sit', { cam: 0.8 }]],
  stretch: [[0.2, 'stand', { np: 0.7 }], [0.5, 'bow', { cy: 11.6, cx: 5.4, np: 0.6, arch: -0.2, tb: 0.9, eo: 0.5 }, { k: 0.95 }], [1.35, 'bow', {}, { k: 0.8 }], [0.35, 'stand', { eo: 0.4 }], [0.95, 'lunge', {}, { k: 0.85 }], [0.85, 'lunge', { dx: -7.4, dy: 0, wd: 0, ex: -20, ey: 1.6, we: 1.25 }, { k: 0.85 }], [0.6, 'stand', { cam: 0.6 }]],
  wiggle: [[0.5, 'crouch', { pu: 1, cam: 0.2 }], [1.3, 'wiggle', { wig: 1 }], [0.3, 'crouch', { pu: 1 }], [0.7, 'crouch', { cam: 0.7 }]],
  // 打呵欠：瞇眼→頭往後仰、嘴巴慢慢張到最大、耳朵往後→很快閉起來→舔一下嘴
  yawn: [[0.4, 'sit', { hp: 0.06, eo: 0.4, lid: 0.4 }], [0.32, 'sit', { mo: 0.9, eo: 0.1, arc: -0.3, hp: 0.22, er: 0.4, el: 0.4, nl: 8.0 }], [0.85, 'sit', { mo: 2, eo: 0.02, arc: -0.4, hp: 0.46, np: 1.24, er: 0.8, el: 0.8, ef: 0.12, nl: 8.6, cy: 14.4 }], [0.2, 'sit', { mo: 0.8, eo: 0.02, arc: -0.3, hp: 0.12, er: 0.3, el: 0.3 }], [0.32, 'sit', { mo: 0.12, tg: 0.75, eo: 0.35, hp: -0.06 }], [0.22, 'sit', { mo: 0.05, eo: 0.35 }], [0.7, 'sit']],
  // 蹲下 → 撲通側躺 → 伸懶腰 → 手摸臉 → 抬頭看人喵 → 打滾
  flop: [[0.55, 'lower'], [0.42, 'lower', { py: 5.6, cy: 9.2, rp: -0.65, rc: -0.2, hy: 0.4, th: 0.5 }, { k: 1.4 }], [0.5, 'stretchSide', { cx: 6, ax: 14.5, bx: 13, dx: -15, ex: -12, hr: -0.5, cam: 0.5 }, { k: 1.3 }], [2.2, 'stretchSide', {}, { k: 0.75 }], [0.9, 'roll', { ax: 13, ay: 6, az: 3.4 }, { k: 0.9 }], [0.5, 'side', { np: 0.5, hp: -0.2, cam: 0.4 }], [1.2, 'side', { cam: 0.8 }], [0.55, 'side', Object.assign({ cam: 0.8, lookup: 0.16 }, SMALLMEOW)], [1.6, 'side', Object.assign({ cam: 0.8, lookup: 0.12, flick: 1 }, WIDE)], [0.9, 'side', { np: 0.35, hp: -0.3, cam: 0.45, lid: 0.45, flick: 1 }]],
  roll: [[0.8, 'side', { np: 0.4 }], [2.8, 'roll', { flick: 1, kick: 1 }], [1.0, 'belly', { cam: 0.8 }, { k: 0.8 }], [0.8, 'side']],
  sideLook: [[1.4, 'side', { flick: 1 }], [1.0, 'side', { look: -0.8 }, { k: 1.5 }], [0.16, 'side', { eo: 0.02 }], [1.2, 'side', { cam: 0.85 }], [0.5, 'side', Object.assign({ cam: 0.85 }, SMALLMEOW)]],
  loafLook: [[1.6, 'loaf'], [1.1, 'loaf', { look: -0.9 }, { k: 1.5 }], [0.16, 'loaf', { eo: 0.02 }], [1.3, 'loaf', { cam: 0.8 }], [1.0, 'loaf', { look: 0.9 }, { k: 1.5 }], [1.2, 'loaf', { eo: 0.4, lid: 0.5 }]],
  nap: [[1.2, 'loaf', { eo: 0.35, lid: 0.55, np: 0.5 }], [5.5, 'sleep'], [0.8, 'loaf', { eo: 0.5, lid: 0.4 }], [0.3, 'loaf', { mo: 0.9, eo: 0.1, hp: 0.2, er: 0.4, el: 0.4 }], [0.85, 'loaf', { mo: 2, eo: 0.02, arc: -0.4, hp: 0.46, np: 1.1, er: 0.8, el: 0.8, ef: 0.12, nl: 8.4 }], [0.3, 'loaf', { mo: 0.12, tg: 0.75, eo: 0.35 }], [0.8, 'loaf', { cam: 0.8 }]],
  curlNap: [[0.9, 'loaf', { eo: 0.35, lid: 0.55, np: 0.5 }], [0.5, 'loaf', { ny: 0.7, hy: 0.9, np: 0.3, eo: 0.3, lid: 0.6, cam: 0 }], [7, 'curl', {}, { k: 0.7 }], [0.7, 'curl', { eo: 0.45, lid: 0.4, hp: 0, hr: -0.3 }], [0.8, 'loaf', { eo: 0.5, lid: 0.4 }], [0.3, 'loaf', { mo: 0.9, eo: 0.1, hp: 0.2, er: 0.4, el: 0.4 }], [0.85, 'loaf', { mo: 2, eo: 0.02, arc: -0.4, hp: 0.46, np: 1.1, er: 0.8, el: 0.8, ef: 0.12, nl: 8.4 }], [0.3, 'loaf', { mo: 0.12, tg: 0.75, eo: 0.35 }], [0.8, 'loaf', { cam: 0.8 }]],
  crouchLook: [[1.0, 'crouch'], [0.9, 'crouch', { look: -0.9 }, { k: 1.5 }], [0.16, 'crouch', { eo: 0.02 }], [0.9, 'crouch', { look: 0.9 }, { k: 1.5 }], [1.0, 'crouch', { cam: 0.6 }]],
};

// ---------- 一隻活的貓 ----------
const CSPR = { wa: [24, 1], wb: [24, 1], wd: [22, 1], we: [22, 1], dy: [22, 1], ey: [22, 1], ay: [19, 1], by: [19, 1], tb: [8.5, 0.42], ty: [8, 0.4], tk: [8, 0.42], hy: [15, 0.8], hp: [15, 0.78], hr: [12, 0.75], np: [13, 0.85], ny: [13, 0.85], cam: [12, 0.95], eo: [42, 1], arc: [30, 1], lid: [14, 1], mo: [26, 0.85], tg: [22, 1], er: [26, 0.55], el: [26, 0.55], ef: [16, 0.8], pu: [5, 1], gx: [30, 1], gy: [30, 1], wk: [20, 0.5], th: [6, 1], arch: [12, 0.8], smile: [10, 1], ax: [17, 1], az: [17, 1], bx: [17, 1], bz: [17, 1], dx: [15, 1], dz: [15, 1], ex: [15, 1], ez: [15, 1], oa: [30, 1], ob: [30, 1] };
const CSTEP = ['th', 'smile'];
// 抹臉的路線（頭的座標：右、上、前）：嘴巴前面→從臉旁邊繞上去→耳朵後面→壓過耳朵、眼睛→鼻子
const WIPE = [[0, [1.2, -4.2, 8.0]], [0.12, [6.8, -2.6, 6.8]], [0.24, [8.0, 2.4, 2.2]], [0.36, [7.0, 5.4, -1.4]], [0.5, [6.0, 6.8, 2.2]], [0.66, [5.2, 3.8, 6.0]], [0.82, [3.4, -0.6, 8.2]], [1, [1.2, -4.2, 8.0]]];
// 換姿勢的時候不是全身一起變：坐下是後腳先踩過來、屁股再放下去、尾巴最後才繞好；站起來是胸口先撐起來、屁股才跟上（秒）
const LAG_DN = { py: 0.15, px: 0.07, kp: 0.15, hf: 0.17, belly: 0.2, fat: 0.2, arch: 0.13, cy: 0.1, cx: 0.05, rp: 0.08, tb: 0.26, ty: 0.36, tk: 0.36 }, LAG_UP = { py: 0.06, px: 0.14, kp: 0.1, hf: 0.12, belly: 0.12, fat: 0.12, arch: 0.06, tb: 0.2, ty: 0.18, tk: 0.24 };
const CFEET = [['a', 'ax', 'ay', 'az', 'wa', 'pf', 'b'], ['b', 'bx', 'by', 'bz', 'wb', 'pf', 'a'], ['d', 'dx', 'dy', 'dz', 'wd', 'ph', 'e'], ['e', 'ex', 'ey', 'ez', 'we', 'ph', 'd']];
class CatRig {
  constructor(o = {}) {
    this.q = Object.assign({}, CAT_REST, o.long ? { long: 1 } : {}); this.v = {}; for (const k of CAT_KEYS) this.v[k] = 0;
    this.psi = o.psi === undefined ? 0.4 : o.psi; this.vpsi = 0; this.t = Math.random() * 9; this.ph = 0; this.clip = null; this.ci = 0; this.ct = 0; this.blink = 1.5; this.blinkT = 0; this.flickT = 0; this.earT = 2; this.long = !!o.long; this.goal = CAT_REST; this.gk = 1; this.idle = 0; this.lift = {};
  }
  // 直接擺好（第一格、特寫開場）
  snap(goal, psi) { this.ft = null; this.held = null; this.tU = null; for (const k of CAT_KEYS) { this.q[k] = goal[k] === undefined ? CAT_REST[k] : goal[k]; this.v[k] = 0; } if (psi !== undefined) { this.psi = psi; this.vpsi = 0; } return this; }
  play(name) { this.clip = CCLIP[name]; this.clipName = name; this.ci = 0; this.ct = 0; return this; }
  // 演到哪一步 → 目標姿勢
  acting(dt, next) {
    if (!this.clip) next && next(this);
    if (!this.clip) return { name: 'sit', over: null, k: 1 };
    this.ct += dt; while (this.clip && this.ct >= this.clip[this.ci][0]) { this.ct -= this.clip[this.ci][0]; this.ci++; if (this.ci >= this.clip.length) { this.clip = null; if (next) next(this); else this.ci = 0; if (!this.clip) return { name: 'sit', over: null, k: 1 }; this.ci = 0; } }
    const s = this.clip[this.ci]; return { name: s[1], over: s[2], k: (s[3] && s[3].k) || 1, psi: s[3] && s[3].psi };
  }
  step(dt, goal, o = {}) {
    dt = Math.min(0.1, Math.max(0, dt)); this.t += dt; const t = this.t, G = Object.assign({}, goal), q = this.q, v = this.v;
    for (const k of CAT_KEYS) if (G[k] === undefined) G[k] = CAT_REST[k];
    // look：看畫面的左邊（-1）…右邊（1），不管身體朝哪
    if (goal.look !== undefined) { G.hy = clamp(wrapA(Math.PI / 2 - goal.look * 1.32 - (o.psi === undefined ? this.psi : o.psi)), -1.95, 1.95); G.cam = 0; G.ny += G.hy * 0.36; G.yc += G.hy * 0.1; }   // 回頭看：脖子、肩膀也跟著轉過去
    // 小動作：呼吸、眨眼、抖耳朵、甩短尾巴、聞、舔
    const zz = goal.eo !== undefined && goal.eo < 0.1 && goal.np !== undefined && goal.np < 0.1; G.breath = zz ? Math.sin(t * 1.55) * 1.9 : Math.sin(t * (o.moving ? 5 : 2.3)) * 1.25;
    // 活的貓不會定格：頭小小快快的轉一下、停一下（真貓看東西就是這樣），重心慢慢左右換，尾巴尖一直輕輕擺
    if (!o.moving && !o.still) {
      if (this.sd === undefined) { this.sd = Math.random() * 6; this.sac = [0, 0, 0]; this.sacT = 0; } this.sacT -= dt; if (this.sacT <= 0) { const s = Math.random() < 0.3 ? 0 : 1; this.sacT = 0.6 + Math.random() * 1.9; this.sac = [(Math.random() - 0.5) * 0.46 * s, (Math.random() - 0.5) * 0.18 * s, (Math.random() - 0.5) * 0.2 * s]; }
      const aw = zz ? 0 : G.eo > 0.25 ? 1 : 0.3, w = Math.sin(t * 0.83 + this.sd), w2 = Math.sin(t * 1.27 + this.sd * 2), up = clamp((G.cy - 6) / 7, 0, 1) * (zz ? 0 : 1); G.hy += this.sac[0] * aw; G.hp += this.sac[1] * aw; G.hr += this.sac[2] * aw; G.ny += this.sac[0] * 0.25 * aw; G.cz += w * 0.34 * up; G.pz += w * 0.2 * up; G.cx += w2 * 0.16 * up; G.rc -= w * 0.025 * up; const ta = zz ? 0.3 : 1; G.ty += (Math.sin(t * 1.25 + this.sd) * 0.2 + Math.sin(t * 2.9 + this.sd) * 0.07) * ta; G.tb += Math.sin(t * 1.05 + this.sd + 1) * 0.08 * ta;
    }
    this.blink -= dt; if (this.blink <= 0) { this.blink = 1.6 + Math.random() * 3.6; this.blinkT = 0.13; }
    if (this.blinkT > 0) { this.blinkT -= dt; if (G.eo > 0.2) { G.eo = 0.02; G.arc = 0.05; } }
    this.earT -= dt; if (this.earT <= 0) { this.earT = 1.8 + Math.random() * 4; this.earS = Math.random() < 0.5 ? 'er' : 'el'; this.earK = 0.22; }
    if (this.earK > 0) { this.earK -= dt; if (!o.moving) G[this.earS] += 0.75; }
    this.flickT -= dt; if (this.flickT <= 0) { this.flickT = goal.flick ? 0.35 + Math.random() * 0.7 : 1.6 + Math.random() * 3; this.flickS = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5); this.flickK = 0.16; }
    if (this.flickK > 0) { this.flickK -= dt; if (!o.moving) { G.ty += this.flickS * 1.2; G.tb += Math.abs(this.flickS) * 0.35; } }
    if (goal.sniff) { G.hp += Math.sin(t * 17) * 0.05; G.wk = Math.sin(t * 26) * 0.5; G.nl += Math.sin(t * 2.1) * 0.35; }
    // 舔手：舌頭往上刮，頭跟著一點一點
    if (goal.lick) { const l = Math.sin(t * 12.5); G.hp += l * 0.13; G.np += l * 0.05; G.tg = clamp(0.35 + l * 0.75, 0, 1); G.mo = 0.18 + Math.max(0, l) * 0.12; G.ay += l * 0.25; }
    // 抹臉：手從耳朵後面繞上來，往前往下抹過耳朵、眼睛到鼻子，頭低低的湊過去
    if (goal.wipe) { const u = this.wpT = ((this.wpT || 0) + dt / 0.9) % 1, k = Math.sin(clamp((u - 0.05) / 0.85, 0, 1) * Math.PI); G.np = 0.52 - k * 0.1; G.hp = -0.46 + k * 0.16; G.hr = -0.06 - k * 0.4; G.ny = k * 0.12; G.eo = 0.02; G.arc = 0.12; G.er = u > 0.38 && u < 0.62 ? 1.2 : 0.1; G.tg = 0; G.mo = 0; G.la = 0.75; this.reach = { f: 'a', p: [0, 1, 2].map(i => keyW(WIPE.map(q => [q[0], q[1][i]]), u)) }; } else this.wpT = 0;
    if (goal.lick) { G.la = 0.35; this.reach = { f: 'a', p: [0.9, -4.5 + Math.sin(t * 12.5 + 1) * 0.3, 7.6] }; }
    // 後腳抓癢：很快的一陣
    if (goal.scr) { const l = Math.sin(t * 44); this.reach = { f: 'd', p: [7.1, 4.3 + l * 1.7, 0.2 + l * 1.4] }; G.hr += l * 0.05; G.np += l * 0.025; G.pz = l * 0.12; G.mo = 0.12; G.er += Math.sin(t * 44 + 1) * 0.3; }
    // 甩頭：耳朵啪啪啪
    if (goal.shake) { const e = Math.max(0, 1 - this.ct / 0.45), l = Math.sin(t * 40) * e; G.hr = l * 0.75; G.hy = l * 0.2; G.er += 0.5 * Math.abs(l); G.el += 0.5 * Math.abs(l); G.eo = 0.03; G.arc = 0; }
    // 撲之前屁股扭兩下
    if (goal.wig) { const l = Math.sin(t * 15); G.pz = l * 0.95; G.rp = -l * 0.1; G.yp = l * 0.12; G.py += Math.abs(Math.cos(t * 15)) * 0.35; G.ty = Math.sin(t * 9) * 0.5; }
    if (goal.kick) { G.dx += Math.sin(t * 7) * 1.4; G.dy += Math.max(0, Math.sin(t * 7)) * 1.2; G.ax += Math.sin(t * 3.3) * 1.2; }
    if (this.long && G.py < 8 && G.cy > 11 && Math.abs(G.rp) < 0.3 && !goal.scr && G.ty > 0.4) { G.ty += 0.42; G.tb -= 0.12; }   // 長尾巴的貓坐著：尾巴繞到前面，圍住腳
    const rc = goal.wipe || goal.lick || goal.scr; this.rk = clamp((this.rk || 0) + (rc ? 1 : -1) * dt * 7, 0, 1); if (!this.rk) this.reach = null;
    this.stage(dt, G, o);
    // 彈簧
    const K = (o.k || 1), n = Math.max(1, Math.ceil(dt / 0.017)), h = dt / n;
    for (const k of CAT_KEYS) {
      if (o.direct && o.direct[k]) { const a = 1 - Math.exp(-dt * o.direct[k]); v[k] = 0; q[k] += (G[k] - q[k]) * a; continue; }
      const S = CSPR[k] || [13, 0.92], w = S[0] * (k === 'eo' || k === 'mo' ? 1 : K), z = S[1];
      const m = Math.max(n, Math.ceil(dt * w * 1.7)), hh = dt / m; // 彈簧很快的（眼睛、耳朵）要切細一點算，不然會彈飛
      for (let i = 0; i < m; i++) { v[k] += (w * w * (G[k] - q[k]) - 2 * z * w * v[k]) * hh; q[k] += v[k] * hh; }
    }
    q.long = this.long ? 1 : 0;
    // 轉身：走最短的路；左右對轉的時候從正面轉（看得到臉）
    if (o.psi !== undefined) {
      let d = wrapA(o.psi - this.psi); if (Math.abs(d) > 2.5) { const via = wrapA(Math.PI / 2 - this.psi); if (Math.sign(via) !== Math.sign(d) && Math.abs(via) < 2.2) d += Math.sign(via) * Math.PI * 2; }
      const w = (o.turn || 11), z = 0.95; for (let i = 0; i < n; i++) { this.vpsi += (w * w * d - 2 * z * w * this.vpsi) * h; this.psi += this.vpsi * h; d -= this.vpsi * h; } this.psi = wrapA(this.psi);
      this.turnRate = this.vpsi;
    }
    this.plant(dt, G, o); this.whip(dt); return this;
  }
  // 換姿勢：每個部位慢幾拍才開始動
  stage(dt, G, o) {
    if (o.moving || !this.held) { this.held = {}; for (const k in LAG_DN) this.held[k] = G[k]; this.stT = 9; this.gy = G.py; this.gc = G.cy; return; }
    const d = G.py - this.gy, c = G.cy - this.gc; this.stT += dt; if (Math.abs(d) > 2.2 || Math.abs(c) > 3) { this.stT = 0; this.lagT = d < -1 || (d < 1 && c < 0) ? LAG_DN : LAG_UP; this.lagC = c < 0 ? LAG_DN : LAG_UP; this.gy = G.py; this.gc = G.cy; } else { this.gy = G.py; this.gc = G.cy; }
    const k0 = 1 / Math.max(0.7, o.k || 1); for (const k in LAG_DN) { const L = k === 'cy' || k === 'cx' || k === 'arch' ? this.lagC : this.lagT; if (this.stT < 1 && L && L[k] !== undefined && this.stT < L[k] * k0) G[k] = this.held[k]; else this.held[k] = G[k]; }
  }
  // 腳踩在地上就不會滑：要換位置，就一隻一隻抬起來踩過去（轉身、坐下、站起來都是）
  plant(dt, G, o) {
    const q = this.q, cs = Math.cos(this.psi), sn = Math.sin(this.psi), W = (x, z) => [cs * x - sn * z, sn * x + cs * z], In = (X, Z) => [cs * X + sn * Z, cs * Z - sn * X];
    if (o.moving || o.noPlant) { this.ft = null; return; }
    if (!this.ft) { this.ft = {}; for (const [n, x, y, z] of CFEET) { const p = W(q[x], q[z]); this.ft[n] = { X: p[0], Z: p[1], y: q[y], s: null }; } }
    const F = this.ft, K = o.k || 1, turning = Math.abs(this.turnRate || 0) > 2.5; let busy = 0; for (const n in F) if (F[n].s) busy++; const want = [];
    for (const [n, x, y, z, w, lp, mate] of CFEET) {
      const f = F[n], gy = G[y], t = W(G[x], G[z]);
      if (gy > 0.4 || (G[lp] || 0) > 0.4) { const p = W(q[x], q[z]); f.X = p[0]; f.Z = p[1]; f.y = q[y]; f.s = null; f.free = 1; continue; }   // 手舉起來、躺著：照原本的彈簧
      if (f.free) { f.free = 0; f.s = { t: 0, T: clamp(0.13 + f.y * 0.012, 0.13, 0.26) / Math.max(0.8, K), x: f.X, z: f.Z, y: f.y, h: 0.3 }; }
      if (f.s) {
        const s = f.s; s.t += dt; const u = Math.min(1, s.t / s.T), e = u * u * (3 - 2 * u), dx = t[0] - s.x, dz = t[1] - s.z, l = Math.hypot(dx, dz), c = Math.min(1, 10.6 / Math.max(0.01, l)), front = n === 'a' || n === 'b'; f.X = s.x + dx * c * e; f.Z = s.z + dz * c * e; f.y = s.y * (1 - e) + s.h * Math.sin(Math.PI * Math.pow(u, 0.8)); f.w = Math.min(1, s.h / 1.6) * keyW(front ? [[0, 0.3], [0.25, 1.2], [0.6, 0.6], [0.85, -0.1], [1, 0]] : [[0, 0.3], [0.25, 0.8], [0.65, 0.3], [1, 0]], u); if (u >= 1) { f.s = null; f.y = 0; f.w = 0; }
      } else { const err = Math.hypot(t[0] - f.X, t[1] - f.Z), need = f.y > 0.3 ? 20 : err; if ((n === 'd' || n === 'e') && this.lagT === LAG_UP && this.stT < 0.5 && G.py > 11.2 && q.py < 11.2) continue; if (need > 0.95) want.push([need + (n === 'd' || n === 'e' ? this.stT < 0.8 && this.lagT === LAG_DN ? 6 : 0 : this.stT < 0.8 && this.lagT === LAG_UP ? 6 : 0), n, mate, err]); }
    }
    want.sort((a, b) => b[0] - a[0]); for (const [need, n, mate, err] of want) { if (busy >= (turning || err > 5 || need >= 20 ? 2 : 1)) break; if (F[mate].s) continue; const f = F[n]; f.s = { t: 0, T: clamp(0.12 + err * 0.011, 0.13, 0.25) / Math.max(0.8, K) * (turning ? 0.75 : 1), x: f.X, z: f.Z, y: f.y, h: clamp(0.7 + err * 0.17, 0.9, 2.3) }; busy++; }
    for (const [n, x, y, z, w] of CFEET) { const f = F[n]; if (f.free) continue; const p = In(f.X, f.Z); q[x] = p[0]; q[z] = p[1]; q[y] = f.y; q[w] = f.w || 0; this.v[x] = this.v[y] = this.v[z] = this.v[w] = 0; }
  }
  // 尾巴一節帶一節：根部先動，尾尖最後才跟上
  whip(dt) { const q = this.q; if (!this.tU) { this.tU = Array(7).fill(q.tb); this.tL = Array(7).fill(q.ty); } this.tU[0] = q.tb; this.tL[0] = q.ty; const a = 1 - Math.exp(-dt * 17); for (let i = 1; i < 7; i++) { this.tU[i] += (this.tU[i - 1] - this.tU[i]) * a; this.tL[i] += (this.tL[i - 1] - this.tL[i]) * a; } }
  pose() { const q = Object.assign({}, this.q), r = clamp((this.turnRate || 0) * 0.05, -0.55, 0.55); q.ny += r; q.yc += r * 0.45; q.yp -= r * 0.3; if (this.tU) { q.tU = this.tU; q.tL = this.tL.map((v, i) => v - r * (0.5 + i * 0.12)); } else q.ty -= r; return q; }   // 轉彎：頭先轉、胸口跟著、屁股最後
  // reach：手（腳）要剛好碰到臉上的某個地方，先算出頭在哪，再把手擺過去
  solve() {
    const q = this.pose(); let J = catSolve(q, this.psi, q.th); const r = this.reach;
    if (r && this.rk > 0) { const p = V3.mul(J.h(r.p[0], r.p[1], r.p[2]), 1 / BODY_K), k = smooth(this.rk), f = r.f; for (const [a, v] of [[f + 'x', V3.dot(p, J.F)], [f + 'y', p[1] - 0.9], [f + 'z', V3.dot(p, J.R)]]) q[a] += (v - q[a]) * k; J = catSolve(q, this.psi, q.th); }
    return [J, q];
  }
}
