// ================= 立體的帽子、皇冠、眼鏡、領巾、披風 =================
// 貓已經是立體的了，戴在身上的東西也要是立體的：跟著頭、跟著身體走，有光有影，耳朵會從帽子旁邊穿出來。
// [零件, 顏色, 材質, { s 反光多強, p 反光多集中, pt 花樣, c2 花樣的顏色, z 花樣的種類 }]　材質：0 布、3 亮面、4 金屬、5 自己會亮
const GOLD = { s: 0.95, p: 11 }, GEAR3 = {
  hat: {
    straw: [['g_straw', '#ecca7c', 0, { pt: 9, c2: '#c99a4c', z: 1 }], ['g_strawB', '#d9363e', 0]], beret: [['g_beret', '#c84a5a', 0, { pt: 5 }]],
    beanie: [['g_beanie', '#5a8ad0', 0, { pt: 9, c2: '#3a62a4', z: 2 }], ['g_beanieC', '#3a6ab0', 0, { pt: 9, c2: '#264a84', z: 2 }], ['g_pom', '#ffffff', 0, { pt: 5 }]],
    ncap1: [['g_santa', '#8fa6e8', 0, { pt: 9, c2: '#ffffff', z: 1 }], ['g_santaC', '#fbf8ff', 0, { pt: 5 }], ['g_santaP', '#ffe27a', 0, { pt: 5 }]], ncap2: [['g_santa', '#3f4fa6', 0, { pt: 8, c2: '#ffe27a', z: 4 }], ['g_santaC', '#e8ecff', 0, { pt: 5 }], ['g_santaP', '#ffd84d', 0, { pt: 5 }]], ncap3: [['g_santa', '#d8483f', 0, { pt: 9, c2: '#ffd9a8', z: 2 }], ['g_santaC', '#fff1dc', 0, { pt: 5 }], ['g_santaP', '#ffb35a', 0, { pt: 5 }]], ncap4: [['g_santa', '#f4f4fb', 0, { pt: 5 }], ['g_santaC', '#c9c9e0', 0, { pt: 5 }], ['g_santaP', '#a8a8d0', 0, { pt: 5 }]],
    santa: [['g_santa', '#dc3640', 0, { pt: 5 }], ['g_santaC', '#fdfaf6', 0, { pt: 5 }], ['g_santaP', '#ffffff', 0, { pt: 5 }]], deer: [['g_deer', '#b08250', 0, { pt: 10, c2: '#6e4626' }], ['g_deerB', '#8a5a34', 0, { pt: 5 }]],
    pirate: [['g_pirate', '#322b3e', 0, { pt: 5 }], ['g_pirateT', '#f6c64a', 3, GOLD], ['g_skull', '#fbf7ee', 0]], witch: [['g_witch', '#6a47a2', 0, { pt: 5 }], ['g_witchB', '#4a2c78', 0], ['g_starpin', '#ffd44a', 3, GOLD]],
    tophat: [['g_top', '#2c2936', 3, { s: 0.3, p: 14 }], ['g_topB', '#c4303a', 3, { s: 0.25, p: 16 }]], king: [['g_king', '#ffc638', 3, GOLD], ['g_kingP', '#fff8ec', 3, { s: 0.7, p: 30 }], ['g_kingR', '#f0405e', 3, { s: 1, p: 36 }]], halo: [['g_halo', '#ffe88a', 5]],
    sakura: [['g_sakura', '#ffbdd2', 0], ['g_sakuraC', '#ffd866', 0]], melon: [['g_melon', '#4aa653', 0, { pt: 9, c2: '#236b34', z: 3 }], ['g_melonR', '#f2625c', 0, { pt: 5 }]], muff: [['g_muffB', '#ef6c9a', 3, { s: 0.4, p: 20 }], ['g_muff', '#fff1f5', 0, { pt: 5 }]],
  },
  glass: { round: [['g_rim', '#4a3630', 3, { s: 0.55, p: 24 }]], sun: [['g_sun', '#20202e', 3, { s: 1, p: 26 }], ['g_sunF', '#2c2834', 3, { s: 0.4, p: 20 }]], star: [['g_starg', '#ff86cc', 3, { s: 0.6, p: 22 }], ['g_bridge', '#e85cae', 3, { s: 0.3, p: 16 }]], heart: [['g_heartg', '#ff4a7a', 3, { s: 0.75, p: 24 }], ['g_bridge', '#d9305e', 3, { s: 0.3, p: 16 }]], mono: [['g_mono', '#f2bd3c', 3, GOLD]], mono1: [['g_mono', '#f2bd3c', 3, GOLD]], mono2: [['g_mono', '#6fd0ff', 3, { s: 1, p: 22 }]], mono3: [['g_mono', '#ffd23a', 3, GOLD]], mono4: [['g_mono', '#ff5a6a', 3, { s: 1, p: 22 }]] },
  bow: [null, [['g_bow1', '#ff6d9a', 0]], [['g_bow2', '#ff6d9a', 0, { pt: 8, c2: '#ffffff', z: 1 }]],
    [['g_garA', '#ff9fc0', 0], ['g_garB', '#fff3e4', 0], ['g_garC', '#ff8580', 0], ['g_garD', '#c9b4f2', 0], ['g_garH', '#ffcf50', 0], ['g_garL', '#66ac62', 0]],
    [['g_crown', '#ffc638', 3, GOLD], ['g_crownP', '#fff8ec', 3, { s: 0.7, p: 30 }], ['g_crownR', '#f0405e', 3, { s: 1, p: 36 }], ['g_crownB', '#58b8f2', 3, { s: 1, p: 36 }]]],
  flower: [null, [['g_flw', '#ff9fcb', 0], ['g_flwC', '#ffd35a', 0], ['g_flwL', '#6fb36a', 0]], [['g_hib', '#f0465a', 0], ['g_hibC', '#ffd35a', 0], ['g_flwL', '#66ac62', 0]]],
};
// 用技能的時候才拿出來的道具。最後一個 1：掛在頭上（沒寫就是掛在身體上）
const PROP3C = {
  bag: G => { const C = GEARC.bag[G.bag], L = [['g_bagS', C.d, 0], ['g_bag', C.c, 0, { pt: 9, c2: C.d, z: 1 }]]; if (G.bag >= 2) { const F = G.bag >= 3 ? ['#e8394d', '#ff8fb8', '#ffd84d', '#ffffff', '#9a6ad0'] : ['#ff8fb8', 0, '#ffd84d', 0, '#ffffff']; F.forEach((c, i) => { if (c) L.push(['g_bf' + 'ABCDE'[i], c, 0]); }); L.push(['g_bfS', '#5a9a50', 0]); if (G.bag >= 3) L.push(['g_bfH', '#ffc93e', 0]); } if (C.rib) L.push(['g_bagB', C.rib, 3, { s: 0.3, p: 14 }]); return L; },
  pack: G => { const C = GEARC.pack[G.pack], L = [['g_packS', C.d, 0], ['g_pack', C.c, 0, { pt: 5 }], ['g_packF', C.d, 0, { pt: 5 }], ['g_packB', '#ffc93e', 3, GOLD]]; if (C.fish) L.push(['g_fish', C.fish, 3, { s: 0.6, p: 18 }]); return L; },
  plank: () => [['g_plank', '#c99a62', 0, { pt: 4 }], ['g_plankS', '#8a5a34', 0]], wings: () => [['g_wing', '#fbfdff', 3, { s: 0.25, p: 12 }]],
  horn: G => { const C = GEARC.horn[G.horn], L = [['g_horn', C.c, 3, { s: 0.6, p: 16 }]]; if (C.band) L.push(['g_hornB', C.band, 3, { s: 0.3, p: 14 }]); return L; }, phones: () => [['g_phone', '#4a4a5e', 3, { s: 0.4, p: 18 }], ['g_phoneC', '#7ad3ff', 3, { s: 0.7, p: 22 }]],
  lamp: () => [['g_lampS', '#3a3a4a', 0], ['g_lamp', '#4a4a5e', 3, { s: 0.5, p: 18 }], ['g_lampL', '#fff3a0', 5]], hband: () => [['g_lampS', '#e8394d', 0, { pt: 5 }]], band: () => [['g_band', '#f4cfa4', 0]], ahoge: () => [['g_ahoge', 'fur', 6]],
}, PROP_HEAD = { horn: 1, phones: 1, lamp: 1, hband: 1, band: 1, ahoge: 1 };
// 披風的花樣：格紋、星星、彩虹、楓葉
const CAPE3 = { plaid: { pt: 10 }, magic: { pt: 8, z: 4 }, rainbow: { pt: 11 }, maple: { pt: 8, z: 3 }, xmas: { pt: 5 }, pircoat: { pt: 5 }, tail: { pt: 5 } };
const G3C = new Map(), G3M = new Map(), G3K = ['hat', 'glass', 'bow', 'flower', 'scarf', 'collar', 'capeO', 'cape'].concat(Object.keys(PROP3C));
function gear3(G) {
  if (!G) return null; let id = ''; for (const k of G3K) id += (G[k] || 0) + '|'; if (!/[^0|]/.test(id)) return null; const own = JSON.stringify(G); let e = G3C.get(own); if (e) return e;
  const L = [], add = (A, at) => { for (const a of A || []) if (CG_LIB[a[0]]) L.push([a, at]); }, HD = CB.head, HT = CB.hat; e = { id, rest: Object.assign({}, G) }; const R = e.rest;
  if (G.hat && GEAR3.hat[G.hat]) { add(GEAR3.hat[G.hat], HT); R.hat = R.bow = R.flower = 0; } else if (!G.hat) { if (G.bow) { add(GEAR3.bow[Math.min(4, G.bow)], G.bow >= 3 ? HT : HD); R.bow = 0; } if (G.flower) { add(GEAR3.flower[Math.min(2, G.flower)], HD); R.flower = 0; } }
  if (G.glass && GEAR3.glass[G.glass]) { add(GEAR3.glass[G.glass], HD); R.glass = 0; }
  if (G.scarf) { const C = GEARC.scarf[G.scarf]; add([['g_scarf', C.c, 0, C.dots ? { pt: 8, c2: C.dots, z: C.fl ? 2 : 1 } : { pt: 5 }], ['g_knot', C.c, 0, { pt: 5 }]], 0); R.scarf = 0; }
  if (G.collar) { if (!G.scarf) add([['g_collar', collarCol(G), 3, { s: 0.3, p: 18 }]], 0); add([['g_bell', '#ffc93e', 3, GOLD]], 0); R.collar = 0; }
  if (G.capeO || G.cape) { const c = capeC(G), d = capeD(G); add([['g_cape', c, 0, Object.assign({ c2: d }, CAPE3[G.capeO] || { pt: 5 })], ['g_capeT', d, 0]], 0); R.capeO = R.cape = 0; }
  for (const k in PROP3C) if (G[k]) { add(PROP3C[k](G), PROP_HEAD[k] ? HD : 0); R[k] = 0; }
  e.L = L; e.list = L.map(([a, at], i) => ({ m: a[0], at, flip: false, mat: a[1] === 'fur' ? 0 : 6 + i, part: at ? 0 : a[0] === 'g_cape' ? 13 : a[0] === 'g_capeT' ? 14 : 0 })); e.hat = e.list.some(p => p.at === HT); e.cape = e.list.some(p => p.part === 13); e.head = e.list.filter(p => p.at === HD || p.at === HT); e.headO = e.list.map(p => p.at === HD || p.at === HT ? p : Object.assign({}, p, { depthOnly: 1 }));
  e.flat = !Object.keys(R).some(k => R[k] && k !== 'socks' && k !== 'glow' && k !== 'mask' && k !== 'boots'); if (G3C.size > 80) G3C.clear(); G3C.set(own, e); return e;
}
// 貓原本的材質後面接上這些東西的材質
function gear3Mats(e, P) {
  const b = catMats(P), k = e.id + P.nose + (P.whisker || '') + P.white; let M = G3M.get(k); if (M) return M; M = { C: b.C.slice(), D: b.D.slice(), E: b.E.slice() };
  e.L.forEach(([a], i) => { if (a[1] === 'fur') return; const j = (6 + i) * 4, o = a[3] || {}; M.C.set([...hex3(a[1]), a[2]], j); M.D.set([...hex3(o.c2 || a[1]), 0], j); M.E.set([o.s || 0, o.p || 0, o.z || 1, o.pt || 0], j); }); if (G3M.size > 60) G3M.clear(); G3M.set(k, M); return M;
}
