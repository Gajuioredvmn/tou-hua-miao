// ================= 吃東西、窩紙箱：照使用者家裡那隻貓的影片做的 =================
// 影片一（紙箱）：縮在咬碎的紙箱裡 → 抬頭看鏡頭、舔嘴巴 → 頭放回手上 → 有手伸過來，抬頭看
// 影片二、三（吃飯）：屁股蹲著、背拱得圓圓的，脖子伸長、頭低到盤子；頭歪一邊用側邊的牙齒嚼；
//     咬住一塊往後拖到地上，縮回來蹲著慢慢吃；吃完抬頭看你、瞇眼、舔嘴巴；想再吃，先抬一隻前腳停在半空中
Object.assign(CPOSE, {
  // 頭低到盤子裡（脖子拉長）
  eatLow: { px: -6.8, py: 6.7, cx: 4.6, cy: 8.9, arch: 3.5, belly: 1.13, fat: 1.06, np: -0.5, nl: 9.6, hp: -0.72, ax: 7.6, az: 2.4, bx: 6.0, bz: -2.4, dx: -1.8, dz: 4.3, ex: -2.4, ez: -4.3, hf: 0, tb: -0.35, ty: 0.35, tk: 0.5, cam: 0.12, er: 0.42, el: 0.42, lid: 0.34, eo: 0.72, gy: -0.5, pu: 0.7 },
  // 縮回來，吃地上那一塊
  eatFloor: { px: -6.4, py: 6.0, cx: 3.2, cy: 8.0, arch: 3.7, belly: 1.14, fat: 1.07, np: -0.4, nl: 8.4, hp: -0.7, ax: 6.4, az: 2.5, bx: 5.6, bz: -2.5, dx: -1.6, dz: 4.4, ex: -2.0, ez: -4.4, hf: 0, tb: -0.35, ty: 0.7, tk: 0.35, cam: 0.2, er: 0.5, el: 0.5, lid: 0.42, eo: 0.6, gy: -0.5 },
  // 蹲著抬頭看你
  eatUp: { px: -6.4, py: 6.1, cx: 3.4, cy: 9.6, arch: 3.0, belly: 1.13, fat: 1.06, np: 0.92, nl: 7.6, hp: -0.04, ax: 6.6, az: 2.4, bx: 6.0, bz: -2.4, dx: -1.6, dz: 4.4, ex: -2.0, ez: -4.4, hf: 0, tb: -0.3, ty: 0.7, tk: 0.35, cam: 0.8, lid: 0.3, eo: 0.9 },
  // 一隻前腳抬起來停在半空中，想一想
  eatPaw: { px: -7.6, py: 8.6, cx: 5.4, cy: 11.4, arch: 2.6, belly: 1.1, fat: 1.05, np: 0.1, nl: 8.6, hp: -0.36, ax: 11.4, ay: 5.2, az: 1.6, wa: 1.2, bx: 6.4, bz: -2.0, dx: -4.2, dz: 3.8, ex: -5.0, ez: -3.8, hf: 0.2, tb: -0.1, ty: 0.3, tk: 0.5, cam: 0.12, er: -0.1, el: -0.1, lid: 0.16, eo: 1.02, gy: -0.4 },
  // 窩在紙箱裡：身體縮成一團、頭抬著
  boxUp: { px: -5.6, py: 5.2, cx: 4.0, cy: 7.0, arch: 2.6, fat: 1.06, np: 1.02, nl: 7.4, hp: 0.12, ax: 5.6, az: 2.0, bx: 5.4, bz: -2.0, dx: -1.6, dz: 4.4, ex: -1.6, ez: -4.4, hf: 0, tb: -0.2, ty: 1.4, tk: 0.1, cam: 0.95, eo: 1.08, lid: 0.06, pu: 0.8 },
  // 頭放回手上
  boxDown: { px: -5.6, py: 5.1, cx: 4.4, cy: 5.8, arch: 2.6, fat: 1.06, np: 0.12, nl: 6.8, hp: -0.18, hr: 0.12, ax: 7.4, az: 1.8, bx: 7.2, bz: -1.6, dx: -1.6, dz: 4.4, ex: -1.6, ez: -4.4, hf: 0, tb: -0.2, ty: 1.5, tk: 0.1, cam: 0.62, eo: 0.42, lid: 0.5 },
});
// 嚼：嘴巴一開一合、頭歪過去換邊嚼、耳朵跟著動。side：現在用哪一邊的牙齒
const chewOn = (t, o = {}) => { const s = o.side === undefined ? (Math.floor(t / 1.5) % 2 ? -1 : 1) : o.side, u = (t % 1.5) / 1.5, k = smooth(Math.min(1, u * 5)) * smooth(Math.min(1, (1 - u) * 5)), c = Math.max(0, Math.sin(t * 13.5)); return Object.assign({ mo: 0.16 + c * 0.62, hr: s * (o.hr === undefined ? 0.42 : o.hr) * k, hp: (o.hp === undefined ? -0.7 : o.hp) + Math.sin(t * 13.5) * 0.045 + (1 - k) * 0.1, ny: s * 0.1 * k, er: 0.42 + s * 0.16 * k, el: 0.42 - s * 0.16 * k, eo: 0.62 - c * 0.14, ef: 0.05 }, o.q || {}); };
Object.assign(CCLIP, {
  // 吃一餐：低頭聞 → 在盤子裡嚼 → 咬住往後拖 → 蹲著吃地上那塊 → 抬頭看你、舔嘴 → 抬一隻腳想一想 → 再吃
  eat: [[0.5, 'eatPaw', { ay: 0, wa: 0, sniff: 1 }], [0.55, 'eatLow', { sniff: 1 }], [2.6, 'eatLow', t => chewOn(t)], [0.24, 'eatLow', { mo: 0.75, hp: -0.92, np: -0.58 }, { k: 1.8 }], [0.5, 'eatFloor', { mo: 0.22, np: -0.12, hp: -0.4, cx: 2.2 }, { k: 1.3 }], [0.3, 'eatFloor', { mo: 0.5, hp: -0.86 }, { k: 1.6 }], [3.2, 'eatFloor', t => chewOn(t + 0.75, { hr: 0.5, hp: -0.66 })],
    [0.5, 'eatUp'], [0.24, 'eatUp', { tg: 0.85, mo: 0.14, eo: 0.5 }, { k: 1.6 }], [0.2, 'eatUp', { tg: 0, mo: 0.05 }, { k: 1.6 }], [0.24, 'eatUp', { tg: 0.8, mo: 0.14, eo: 0.4, hr: 0.14 }, { k: 1.6 }], [0.5, 'eatUp', { eo: 0.04, arc: 0.1 }], [1.3, 'eatUp', { eo: 1.02, lid: 0.16 }], [0.9, 'eatUp', { look: 0.9 }, { k: 1.5 }], [0.85, 'eatPaw'], [0.35, 'eatPaw', { ay: 2.4, wa: 0.6 }]],
  // 只吃一口（遊戲裡按一下）
  bite: [[0.3, 'eatLow', { sniff: 1 }, { k: 1.5 }], [1.5, 'eatLow', t => chewOn(t)], [0.35, 'eatUp', {}, { k: 1.4 }], [0.22, 'eatUp', { tg: 0.85, mo: 0.14, eo: 0.5 }, { k: 1.6 }], [0.5, 'eatUp', { tg: 0 }]],
  // 窩紙箱：縮著 → 抬頭看你 → 舔嘴巴 → 看旁邊 → 頭放回去
  boxIdle: [[2.2, 'boxDown'], [0.16, 'boxDown', { eo: 0.02 }], [0.9, 'boxDown'], [1.2, 'boxUp', {}, { k: 1.25 }], [0.24, 'boxUp', { tg: 0.95, mo: 0.16, hp: 0.2 }, { k: 1.6 }], [0.18, 'boxUp', { tg: 0, mo: 0.04 }, { k: 1.6 }], [0.26, 'boxUp', { tg: 0.95, mo: 0.16, hp: 0.22, hr: -0.12 }, { k: 1.6 }], [0.9, 'boxUp'], [0.14, 'boxUp', { eo: 0.02 }], [1.3, 'boxUp', { look: -0.85 }, { k: 1.5 }], [0.9, 'boxUp', { look: -0.6, hp: -0.12 }], [0.9, 'boxUp', { cam: 0.9 }], [0.8, 'boxUp', { hp: -0.2, eo: 0.5, lid: 0.4 }]],
});
// 紙箱裡：咬得碎碎的瓦楞紙，鋪成一小堆（貓就窩在上面）
function hmScraps(st, F, x, z, w, d, y) {
  if (!st.scraps) { const m = new MeshBuilder(), R = rng(17), C = ['#c99a68', '#b98654', '#d8ae7c', '#a87646', '#e2c093'].map(c => paintFlat(c)); m.quad(paintFlat('#8a5f3a'), [-w / 2, -0.03, -d / 2], [w / 2, -0.03, -d / 2], [w / 2, -0.03, d / 2], [-w / 2, -0.03, d / 2], [0, 1, 0]);
    for (let i = 0; i < 46; i++) { const a = R() * TAU, u = (R() - 0.5) * (w - 0.12), v = (R() - 0.5) * (d - 0.12), s = 0.03 + R() * 0.05, l = s * (1 + R() * 1.6), h = R() * 0.05, tx = (R() - 0.5) * 0.05, ty = (R() - 0.5) * 0.05, c = Math.cos(a), q = Math.sin(a), P = (p, e, k) => [u + p * c - e * q, h + k, v + p * q + e * c]; m.quad(C[i % 5], P(-l, -s, tx), P(l, -s * (0.5 + R() * 0.6), ty), P(l * (0.6 + R() * 0.5), s, -tx), P(-l, s * (0.4 + R() * 0.7), -ty), [0, 1, 0]); }
    st.scraps = m.build(); }
  for (const p of st.scraps) F.lit.push({ mesh: p.mesh, img: p.img, o: { off: [x, y, z], minLight: [0.12, 0.1, 0.1] } });
}
// 走到盤子旁邊，低頭吃。c 貓、(x, z) 盤子在哪、sd 站在盤子的哪一邊（-1 左、1 右）
function catEat(c, x, z, o = {}) { const sd = o.side || (c.x / TS < x ? -1 : 1); c.x = (x + sd * 0.37) * TS; c.y = (z + 0.02) * TS; c.dir = sd < 0 ? 'right' : 'left'; c.moving = c.running = false; c.pose = null; c.play = { clip: o.clip || 'bite', psi: sd < 0 ? 0.08 : Math.PI - 0.08 }; }
