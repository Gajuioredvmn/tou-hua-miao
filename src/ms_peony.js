// ================= 第二名　牡丹夫人的沙龍 =================
// 她坐在梳妝台前面，背對著你。可是整間沙龍都是鏡子：她從鏡子裡看背後。
//   ・地上的光帶，就是她從鏡子裡看出去的地方：照到鏡子還會再彎一次。踩進去就會被看到
//   ・她一下看姚黃、一下看客廳、一下看走道：她看別的地方的時候就走
//   ・鏡子推一下會轉方向；綢布拉下來，鏡子就什麼都照不到。她發現了，會起來弄好
//   ・富貴鑽進破紙箱，她就會放下一切去陪牠
const PY = { W: 9.6, L: 13.8, van: { x: 2.2, z: 0.62 }, eye: [2.2, 0.95], king: { x: 8.05, z: 1.27, h: 0.95 }, pouf: { x: 8.05, z: 2.24 }, box: { x: 1.15, z: 10.6 }, w: 0.4 };
PY.mir = [{ id: 'm0', x: 4.9, z: 10.7, to: [8.9, 10.2] }, { id: 'm1', x: 8.1, z: 5.0, to: [8.05, 1.5] }, { id: 'm2', x: 8.9, z: 10.2, from: 0, to: [8.88, 6.6] }];
PY.aims = [{ k: 'king', at: [8.1, 5.0], n: '看姚黃', d: 7.5 }, { k: 'hall', at: [4.9, 10.7], n: '看客廳', d: 6 }, { k: 'king', at: [8.1, 5.0], n: '看姚黃', d: 7 }, { k: 'way', at: [7.1, 13.8], n: '看走道', d: 5.6 }];
{ const nrm = (a, b) => { const l = Math.hypot(a, b) || 1; return [a / l, b / l]; }; for (const m of PY.mir) { const f = m.from === undefined ? PY.eye : [PY.mir[m.from].x, PY.mir[m.from].z], a = nrm(m.x - f[0], m.z - f[1]), b = nrm(m.to[0] - m.x, m.to[1] - m.z), n = nrm(b[0] - a[0], b[1] - a[1]); m.a0 = Math.atan2(n[1], n[0]); } }
PY.seat = { x: 2.2, z: 1.72, fx: 2.2, fz: 2.24, eye: 1.45, ez: 1.6, h: 0.5, sit: 0.364, ang: -Math.PI / 2, fz2: 2.18 };
HM_VASE.gilt = g => { g.fillStyle = '#f6efe2'; g.beginPath(); g.moveTo(-0.1, -0.3); g.quadraticCurveTo(-0.05, -0.23, -0.17, -0.13); g.quadraticCurveTo(-0.18, -0.02, -0.08, -0.02); g.lineTo(0.08, -0.02); g.quadraticCurveTo(0.18, -0.02, 0.17, -0.13); g.quadraticCurveTo(0.05, -0.23, 0.1, -0.3); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e0ae48'; for (const [x, y, w, h] of [[-0.11, -0.325, 0.22, 0.04], [-0.1, -0.03, 0.2, 0.035]]) { g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); } g.strokeStyle = '#e0ae48'; g.lineWidth = 0.016; g.beginPath(); g.moveTo(-0.13, -0.12); g.quadraticCurveTo(0, -0.05, 0.13, -0.12); g.stroke(); g.fillStyle = '#d8506e'; g.beginPath(); g.arc(0, -0.11, 0.035, 0, 7); g.fill(); };
Object.assign(HM_TOY, {
  perf(g) { g.fillStyle = 'rgba(255,170,196,0.92)'; g.beginPath(); g.moveTo(-0.09, -0.15); g.lineTo(0.09, -0.15); g.lineTo(0.12, -0.04); g.lineTo(0.09, 0); g.lineTo(-0.09, 0); g.lineTo(-0.12, -0.04); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e0ae48'; g.fillRect(-0.035, -0.2, 0.07, 0.055); g.strokeRect(-0.035, -0.2, 0.07, 0.055); g.fillStyle = '#fff4e0'; g.beginPath(); g.arc(0, -0.235, 0.04, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(-0.07, -0.13, 0.025, 0.09); },
  rtea(g) { g.fillStyle = '#fff8ec'; g.beginPath(); g.ellipse(0, -0.02, 0.14, 0.035, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-0.09, -0.14); g.quadraticCurveTo(-0.08, -0.03, 0, -0.03); g.quadraticCurveTo(0.08, -0.03, 0.09, -0.14); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0.1, -0.09, 0.035, -1.5, 1.5); g.stroke(); g.fillStyle = '#c86a4a'; g.beginPath(); g.ellipse(0, -0.14, 0.085, 0.024, 0, 0, 7); g.fill(); g.stroke(); },
});
{
  const F = { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 };
  Object.assign(GEST, {
    vanity: t => { const k = Math.sin(t * 1.5); return { feet: F, L: [9.2, 23.4, -3.6], R: [4.6, 33.6 + k * 0.8, 9.0 - k * 0.6], lo: 1, hr: 0.12 + Math.sin(t * 0.7) * 0.1, hp: 0.02 }; },
    lipsit: t => ({ feet: F, L: [9.2, 23.4, -3.6], R: [11.4, 29.0 + Math.sin(t * 3.4) * 0.5, 2.4], lo: 1, hp: 0.06 }),
    powder: t => { const k = Math.abs(Math.sin(t * 3)); return { feet: F, L: [9.6, 24.4, -3.2], R: [10.6 + k * 0.8, 31.2, 4.8], lo: 1, hr: -0.08, hp: 0.03 }; },
  });
}

class PeonyAtShop extends MsMaster {
  constructor(hm) { super(hm, { x: PY.seat.x * TS, y: PY.seat.fz * TS, dir: 'up', speed: 19, range: 6.0, half: 0.6 }); this.n = 0; this.ang = -Math.PI / 2; }
  update(dt, hm) { super.update(dt, hm); if (this.state !== 'live' && hm.beamOn) hm.beamOn = 0; }
  brk(hm) { return !!hm.missed || hm.fix || (hm.kingT > 0 && !this.known && hm.kingSaw > 0.6); }
  *life(hm) {
    if (hm.first) { hm.first = 0; this.at = PY.seat; this.sitK = 1; this.wantSit = true; this.x = PY.seat.x * TS; this.y = PY.seat.fz * TS; }
    for (;;) {
      if (hm.kingT > 0 && !this.known && (hm.kingSaw > 0.6 || hm.kingT > 16)) { this.known = 1; yield* this.gone(hm); continue; }
      if (hm.missed) { const f = hm.missed; hm.missed = null; yield* this.missing(hm, f); continue; }
      if (hm.fix) { const m = hm.fix; hm.fix = null; yield* this.mend(hm, m); continue; }
      yield* this.mirror(hm, 4); if (this.brk(hm)) continue; yield* this.tour(hm);
    }
  }
  // 坐在梳妝台前面，用鏡子看背後
  *mirror(hm, n) {
    yield* this.sit(PY.seat); hm.beamOn = 1;
    for (let i = 0; i < n; i++) {
      const A = PY.aims[hm.aimN++ % PY.aims.length]; hm.aim = A; hm.aimT = hm.aimD = A.d * (hm.MS.got ? 0.9 : 1); if (Math.random() < 0.34) this.talk(pick(A.k === 'king' ? ['姚黃，今晚也很美。', '還是我的花好看。'] : A.k === 'hall' ? ['客廳……沒有人。', '富貴跑哪去了？'] : ['門關好了嗎？', '……有風。']), 1.9);
      const g = ['vanity', 'powder', 'lipsit'][Math.floor(Math.random() * 3)]; yield* this.wait(hm.aimD, dt => { if (this.brk(hm)) return false; hm.aimT -= dt; this.feel(this.susp > 0.12 ? 'doubt' : 'calm', g); }); if (this.brk(hm)) break;
    }
    if (!this.brk(hm) || hm.fix) hm.beamOn = 0;
  }
  // 起來走一走，看看姚黃，再去客廳整理花
  *tour(hm) {
    hm.beamOn = 0; yield* this.rise(); if (this.n++ % 2 === 0) { yield* this.go(6.9, 2.3); if (this.brk(hm)) return; yield* this.turn(-0.5); this.talk(pick(['天下的牡丹，都要讓你一步。', '全台灣，就這一株。']), 2.3); yield* this.wait(5.6, () => { if (this.brk(hm)) return false; this.feel('proud', 'chin'); }); if (this.brk(hm)) return; }
    else { yield* this.go(4.7, 6.0); yield* this.go(4.7, 7.7); if (this.brk(hm)) return; yield* this.go(6.4, 12.1); yield* this.turn(0.6); yield* this.wait(5.4, () => { if (this.brk(hm)) return false; this.feel('calm', 'adjust'); }); if (this.brk(hm)) return; yield* this.turn(Math.PI); const a = this.ang; yield* this.wait(2.4, dt => { if (this.brk(hm)) return false; this.sweep(dt, a, 0.6, 1.2); this.feel('calm', 'cross'); }); yield* this.go(4.7, 7.7); yield* this.go(4.7, 6.0); }
    yield* this.go(PY.seat.fx, PY.seat.fz);
  }
  // 鏡子歪了、被布蓋住了：起來弄好
  *mend(hm, m) {
    hm.beamOn = 0; this.setEmote('q', 1.2); SFX.play('q'); this.talk(m.cov ? '……那塊布，怎麼滑下來了？' : '……鏡子歪了。', 2.0); yield* this.wait(1.3, () => this.feel('doubt', this.sitK > 0.5 ? 'vanity' : 'chin')); if (this.sitK > 0) yield* this.rise(); if (m.z > 6.5) { yield* this.go(4.7, 6.0); yield* this.go(4.7, 7.6); } yield* this.go(m.x - 0.75, m.z + 0.35); this.face(m.x * TS, m.z * TS); yield* this.wait(1.1, () => this.feel('firm', 'hold')); m.cov = 0; m.ta = m.a0; SFX.noise(0.2, { vol: 0.1, freq: 1100 }); this.talk(pick(['好了。', '這樣才對。']), 1.4); yield* this.wait(0.8, () => this.feel('proud', 'nod')); const a = this.ang; yield* this.wait(1.6, dt => { this.sweep(dt, a + Math.PI, 0.5, 1.5); this.feel('doubt', 'cross'); }); if (m.z > 6.5) { yield* this.go(4.7, 7.6); yield* this.go(4.7, 6.0); }
  }
  // 姚黃少了一朵：先用鏡子到處找，再站起來找
  *gone(hm) {
    if (this.sitK > 0.5) { hm.beamOn = 1; hm.fast = 1; this.setEmote('ex', 1.4); SFX.play('ex'); this.talk('我的姚黃！少了一朵！', 2.1); for (let i = 0; i < 4; i++) { hm.aim = PY.aims[[1, 3, 0, 1][i]]; hm.aimT = hm.aimD = 1.5; yield* this.wait(1.5, dt => { hm.aimT -= dt; this.feel('shock', 'vanity'); }); } hm.beamOn = 0; hm.fast = 0; yield* this.rise(); } else { this.setEmote('ex', 1.4); SFX.play('ex'); this.talk('我的姚黃！少了一朵！', 2.1); yield* this.wait(1.4, () => this.feel('shock', 'mouth')); }
    yield* this.go(4.7, 5.9, 1.25); yield* this.go(4.7, 7.7, 1.25); yield* this.turn(Math.PI / 2); this.talk('富貴，有看到誰進來嗎？', 2.0); yield* this.wait(6.5, dt => { this.sweep(dt, Math.PI / 2, 1.0, 1.05); this.feel('doubt', 'look'); }); this.talk('……呵。挑得倒是很準。', 2.2); yield* this.wait(1.8, () => this.feel('laugh', 'mouth')); hm.gave = 1; yield* this.go(4.7, 6.0); yield* this.go(PY.seat.fx, PY.seat.fz);
  }
}

Object.assign(MsHome.prototype, {
  // 光帶第一個碰到的高東西（牆、屏風、花瓶）有多遠
  pyBlock(x, z, dx, dz, R) { let m = R; for (const q of this.vis) { if (q[4] < 1.15) continue; let t0 = 0.02, t1 = m; const S = [[dx, x, q[0], q[3]], [dz, z, q[2], q[5]]]; let ok = true; for (const [d, o, lo, hi] of S) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) { ok = false; break; } continue; } let u = (lo - o) / d, v = (hi - o) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 >= t1) { ok = false; break; } } if (ok && t0 < m) m = t0; } return m; },
  // 從梳妝台的鏡子出發，碰到鏡子就轉彎
  pyBeam() {
    const L = []; let [x, z] = PY.eye, dx = Math.cos(this.aimA), dz = Math.sin(this.aimA), left = 17, from = null; for (let i = 0; i < 4 && left > 0.4; i++) {
      let R = this.pyBlock(x, z, dx, dz, left), hit = null; for (const m of this.mir) { if (m === from) continue; const u = (m.x - x) * dx + (m.z - z) * dz, v = Math.abs((m.x - x) * dz - (m.z - z) * dx); if (u > 0.4 && u < R + 0.2 && v < 0.4) { R = u; hit = m; } } L.push({ x, z, dx, dz, l: R, m: hit }); if (!hit || hit.cov) break; const nx = Math.cos(hit.a), nz = Math.sin(hit.a), k = dx * nx + dz * nz; if (k > -0.12) break; dx -= 2 * k * nx; dz -= 2 * k * nz; x = hit.x; z = hit.z; left -= R; from = hit; hit.lit = 1;
    } return L;
  },
  // 貓在不在光帶裡
  pyIn(X, Z, h, f = 0.1) { for (const b of this.beam) { const u = (X - b.x) * b.dx + (Z - b.z) * b.dz, v = Math.abs((X - b.x) * b.dz - (Z - b.z) * b.dx); if (u < 0.1 || u > b.l + 0.1 || v > PY.w + f) continue; if (this.see3(b.x + b.dx * 0.1, 1.35, b.z + b.dz * 0.1, X, h + 0.32, Z)) return 1; } return 0; },
});

msShop('peony', {
  name: '牡丹夫人的沙龍', motto: '花開富貴，一朵就夠', W: PY.W, L: PY.L, gate: { x: 1.4, z: 13.32 }, panel: ['#c8506e', '#8a2c4a', '#451428'],
  hello: hm => (hm.MS.got ? '香水、絨布、好多好多鏡子。……破紙箱還在老地方' : '好多鏡子……牡丹夫人背對著你坐著，可是她從鏡子裡看得到後面。地上那條光帶，就是她在看的地方'),
  rooms: [{ id: 'boud', name: '梳妝間', z0: 0, z1: 6.5 }, { id: 'hall', name: '客廳', z0: 6.5, z1: 13.8 }], walls: [{ z: 6.5, d0: 3.2, d1: 6.2 }], shots: { hall: { x: 4.8, z0: 11.0 }, boud: { x: 4.8, z0: 3.6, z1: 5.4 } },
  stuff: hm => [
    { id: 'van', model: { k: 'pvan', x: PY.van.x, z: PY.van.z }, name: '梳妝台', x0: 1.14, z0: 0.16, x1: 3.26, z1: 1.0, y0: 0, y1: 0.72, vis: [] }, { id: 'stl', model: { k: 'mstool', x: PY.seat.x, z: PY.seat.z }, name: '圓凳', soft: 1, x0: 1.98, z0: 1.5, x1: 2.42, z1: 1.94, y0: 0, y1: 0.5, vis: [] },
    { id: 'ped', model: { k: 'pped', x: PY.king.x, z: PY.king.z }, name: '金色高腳座', x0: 7.62, z0: 0.84, x1: 8.48, z1: 1.7, y0: 0, y1: 0.94, vis: [] }, { id: 'pouf', model: { k: 'ppouf', x: PY.pouf.x, z: PY.pouf.z }, name: '絨布凳', x0: PY.pouf.x - 0.5, z0: PY.pouf.z - 0.46, x1: PY.pouf.x + 0.5, z1: PY.pouf.z + 0.46, y0: 0, y1: 0.45, top: 1, vis: [] },
    { id: 'scr', model: { k: 'pscr', x: 5.5, z: 4.6 }, name: '屏風', x0: 4.18, z0: 4.38, x1: 6.82, z1: 4.82, y0: 0, y1: 1.76, vis: [[4.2, 0, 4.46, 6.8, 1.76, 4.74]] }, { id: 'pv0', model: { k: 'pvase', x: 0.72, z: 4.4 }, name: '大花瓶', x0: 0.4, z0: 4.1, x1: 1.04, z1: 4.72, y0: 0, y1: 1.0, vis: [[0.3, 0, 4.15, 1.14, 1.9, 4.65]] },
    ...PY.mir.map((m, i) => ({ id: m.id, nodraw: 1, name: '穿衣鏡', x0: m.x - 0.27, z0: m.z - 0.25, x1: m.x + 0.27, z1: m.z + 0.25, y0: 0, y1: 1.8, vis: [] })),
    // 客廳
    { id: 'settee', model: { k: 'settee', x: 1.9, z: 8.75 }, name: '長椅', x0: 0.9, z0: 8.35, x1: 2.9, z1: 9.15, y0: 0.46, y1: 0.66, top: 1, plat: { x0: 1.1, x1: 2.7, z0: 8.59, z1: 9.13 }, vis: [[0.9, 0.46, 8.35, 2.9, 0.66, 9.15], [0.9, 0.46, 8.35, 2.9, 1.2, 8.57]], legs: [[1.06, 8.47, 0.05, 0.05], [2.74, 8.47, 0.05, 0.05], [1.06, 9.03, 0.05, 0.05], [2.74, 9.03, 0.05, 0.05]], hide: { cz: 8.75, back: 1.3, spots: [1.5, 2.3] } },
    { id: 'cons', model: { k: 'mside', x: 7.4, z: 6.96 }, name: '矮櫃', x0: 6.5, z0: 6.68, x1: 8.3, z1: 7.24, y0: 0, y1: 0.86, top: 1 }, { id: 'pbox', model: { k: 'pbox', x: PY.box.x, z: PY.box.z }, name: '破紙箱', x0: 0.42, z0: 10.14, x1: 1.88, z1: 11.18, y0: 0, y1: 0.62, vis: [] }, { id: 'pform', model: { k: 'pform', x: 3.6, z: 12.0 }, name: '禮服', x0: 3.12, z0: 11.58, x1: 4.08, z1: 12.42, y0: 0, y1: 1.9, vis: [[3.25, 0, 11.68, 3.95, 1.7, 12.32]] }, { id: 'pv1', model: { k: 'pvase', x: 7.35, z: 12.55 }, name: '大花瓶', x0: 7.0, z0: 12.24, x1: 7.7, z1: 12.86, y0: 0, y1: 1.0, vis: [[6.95, 0, 12.3, 7.75, 1.9, 12.8]] },
  ],
  flowers: hm => [
    { id: 'king', king: 1, re: -1, t: 'yaohuang', x: PY.king.x, z: PY.king.z + 0.02, h: PY.king.h, vase: 'gilt', reach: 0.6, r: 1.55, fresh: 1.5, mk: 1.0 },
    { id: 'pe1', on: 'cons', t: 'peony', x: 6.8, z: 6.98, h: 0.86, vase: 'gilt', sx: 6.6, sz: 7.7, fresh: 1.4 }, { id: 'pe2', t: 'dahlia', x: 0.55, z: 5.9, h: 0, vase: 'gilt', sx: 1.2, sz: 5.8, fresh: 1.4 }, { id: 'pe3', t: 'ranunculus', x: 9.1, z: 12.9, h: 0, vase: 'gilt', sx: 8.4, sz: 12.8, fresh: 1.4 },
  ],
  toys: hm => [{ id: 'pf', on: 'cons', x: 7.6, z: 7.06, h: 0.86, reach: 0.4, word: '匡啷！', r: 10, art: 'perf', say: '……巴黎的，絕版了。' }, { id: 'tc', on: 'cons', x: 8.02, z: 7.0, h: 0.86, reach: 0.4, word: '匡！', r: 8, art: 'rtea', say: '我的骨瓷杯。' }],
  mems: hm => [
    { id: 'apron', x: 1.95, z: 11.55, h: 0, r: 0.95, title: '破紙箱裡的圍裙', text: ['破紙箱底下，墊著一條洗到發白的圍裙。', '上面繡著「小牡丹花店」。', '那是她二十歲的時候，開在菜市場裡的店。'], draw: pyApron },
    { id: 'back', x: 8.5, z: 10.85, h: 0, r: 0.85, title: '鏡子的背面', text: ['每一面鏡子的背後，都貼著同一張舊照片：', '一個滿手是泥的女孩，笑得好大聲。', '照片後面寫著：「別忘了妳是誰。」'], draw: pyPhoto },
  ],
  start(hm) { hm.beam = []; hm.mir = PY.mir.map(m => Object.assign({ a: m.a0, ta: m.a0, cov: 0, k: 0, lit: 0, bad: 0 }, m)); hm.aimA = Math.atan2(PY.aims[0].at[1] - PY.eye[1], PY.aims[0].at[0] - PY.eye[0]); },
  init(hm) { hm.first = 1; hm.beamOn = 1; hm.aimN = 0; hm.aim = PY.aims[0]; hm.aimT = hm.aimD = 8; hm.kingSaw = 0; hm.fix = null; hm.fast = 0; hm.love = 0; hm.bk = 0; hm.loud = 0.8; hm.pal.put(0.62, 12.3, 0, 'right'); hm.peo = new PeonyAtShop(hm); hm.folk.push(hm.peo); },
  // 她坐著的時候：看不看得到你，只看光帶
  see(hm, n) { if (n !== hm.peo || !hm.beamOn || n.state !== 'live') return undefined; const c = hm.cat; if (c.inv > 0 || c.jump || c.und || hm.held || (hm.cloak && !c.moving && hm.cloak.mv < 0.2 && hm.cloak.amp > 0.8)) return 0; return hm.pyIn(c.x / TS, c.y / TS - 0.06, c.h || 0) ? 0.95 : 0; },
  tick(hm, dt) {
    const k = hm.peo, c = hm.cat, mar = c.y / TS < 6.5; hm.loud = mar ? 1.75 : 0.8; if (mar && c.running && c.moving && !c.jump && !hm.tips.mb) { hm.tips.mb = 1; UI.toast('大理石地板！用跑的，爪子會喀喀響', 2400); } hm.bk += ((hm.beamOn && k.state === 'live' && k.sitK > 0.8 ? 1 : 0) - hm.bk) * Math.min(1, dt * 5); for (const m of hm.mir) { m.lit = 0; m.a = angTurn(m.a, m.ta, dt * 2.6); m.k += ((m.cov ? 1 : 0) - m.k) * Math.min(1, dt * 6); }
    const A = hm.aim, want = Math.atan2(A.at[1] - PY.eye[1], A.at[0] - PY.eye[0]); hm.aimA = angTurn(hm.aimA, want, dt * (hm.fast ? 1.5 : 0.62)); hm.beam = hm.beamOn ? hm.pyBeam() : []; const still = Math.abs(wrapA(hm.aimA - want)) < 0.02;
    k.range = k.range0; if (hm.beamOn && k.state === 'live') { k.range = 13 * TS; k.notice = 2.1; } else k.notice = hm.dote ? 0.28 : 1;
    // 鏡子歪了、被蓋住：她看過去，過一下就會發現
    if (hm.beamOn && k.state === 'live' && still && !hm.fix && !hm.fast) for (const m of hm.mir) if ((m.cov || Math.abs(wrapA(m.ta - m.a0)) > 0.1) && hm.beam.some(b => b.m === m)) { m.bad += dt; if (m.bad > 3.4) { m.bad = 0; hm.fix = m; } }
    // 從鏡子裡看到姚黃少了一朵
    if (hm.kingT > 0 && !k.known) hm.kingSaw = hm.beamOn && still && A.k === 'king' && hm.mir[1].ta === hm.mir[1].a0 && !hm.mir[1].cov ? hm.kingSaw + dt : 0;
    if (hm.beamOn && !hm.tips.bm && hm.pyIn(c.x / TS, c.y / TS, c.h || 0) && k.susp > 0.08) { hm.tips.bm = 1; UI.toast('踩到光帶了！她在鏡子裡看得到你', 2400); }
  },
  spots: hm => { const L = [], a = hm.mir[0], b = hm.mir[1]; if (!a.cov) L.push({ kind: 'veil', label: '拉綢布', x: a.x, z: a.z + 0.1, h: 0, r: 0.95, mk: 1.7 }); if (Math.abs(wrapA(b.ta - b.a0)) < 0.1) L.push({ kind: 'turn', label: '推鏡子', x: b.x, z: b.z + 0.1, h: 0, r: 0.98, mk: 1.7 }); return L; },
  use(hm, k) {
    const c = hm.cat, m = hm.mir[k === 'veil' ? 0 : 1]; hm.pawT = 0.5; c.play = { n: 'reach', o: { ay: 11, cam: 0 }, k: 1.8, psi: Math.atan2(m.z * TS - c.y, m.x * TS - c.x) }; if (k === 'veil') { m.cov = 1; m.bad = 0; SFX.noise(0.3, { vol: 0.09, freq: 1500 }); hm.fx.text(m.x * TS, m.z * TS - 20, '唰', '#ffc8d6', 0.9, 0.6); UI.toast('鏡子蓋住了！光帶到這裡就斷了', 2200); } else { m.ta = m.a0 + Math.PI / 4; m.bad = 0; SFX.tone(240, 0.22, { vol: 0.08, type: 'triangle', to: 170 }); hm.noise(m.x * TS, m.z * TS, 1.8 * TS, 'cat'); hm.fx.text(m.x * TS, m.z * TS - 20, '嘰——', '#ffe6a8', 0.9, 0.5); UI.toast('鏡子轉開了！光帶照到別的地方去了', 2200); }
  },
  tips: hm => ['（她背對著你。……可是整間房間，她都看得到。）', '（地板上那條光，就是她在鏡子裡看的地方。）', '（大鏡子，推一下就會轉。笨重的東西，我是不碰的。）', '（客廳那面鏡子有塊綢布，拉下來，它就瞎了。）', '（看到那個破箱子了嗎？那是我的。……不准坐。）'],
  helpNo: hm => hm.love > 0 || hm.peo.state !== 'live',
  *help(hm, P) {
    P.say('……本小姐，去箱子裡坐坐。', 2.0); yield* P.hold(0.5); yield* P.walk([[2.0, 11.9], [2.3, 11.0]], 46); yield* P.leap(PY.box.x, PY.box.z + 0.02, 0.12, { dur: 0.55 }); P.act('loaf', { eo: 0.7, smile: 0.6 }, 1.25, 1.4); yield* P.hold(0.5); P.say('喵嗚～～', 1.6); CATV.say('mew', { vol: 0.8 }); const k = hm.peo; if (k.state !== 'live') { P.home = null; yield* P.hold(1.5); yield* P.leap(2.3, 11.0, 0, { dur: 0.5 }); yield* P.walk([[2.0, 11.9], [0.65, 12.3]], 40); return; } hm.love = 0.01; k.busy = 1;
    hm.beamOn = 0; k.cut((function* () { hm.beamOn = 0; k.setEmote('heart', 1.4); k.talk('富貴？……你又鑽那個破箱子。', 2.2); yield* k.wait(1.2, () => k.feel('tender', k.sitK > 0.5 ? 'vanity' : 'cheeks')); if (k.sitK > 0) yield* k.rise(); k.half = 0.4; hm.dote = 1; if (k.y / TS < 6.5) { yield* k.go(4.7, 6.0, 1.15); yield* k.go(4.7, 7.6, 1.15); } yield* k.go(2.6, 10.1, 1.1); yield* k.turn(Math.PI * 0.94); hm.love = 15; const h0 = k.half0, r0 = k.range0; k.half = 0.32; k.range0 = 1.5 * TS; k.talk('這條圍裙，還留著啊……', 2.4); yield* k.wait(15, (dt, t) => { hm.love = Math.max(0.01, hm.love - dt); k.feel(t < 6 ? 'moved' : 'tender', 'kneel'); if (t < 8 && !k.sd2) { k.sd2 = 1; k.talk('那時候，一天賣三把花，就高興得要命。', 3.0); } }); k.sd2 = 0; k.half = h0; k.range0 = r0; hm.love = 0; hm.dote = 0; k.talk('……好了，回來坐好。', 1.8); yield* k.wait(1.0, () => k.feel('smile', 'nod')); yield* k.go(4.7, 7.6); yield* k.go(4.7, 6.0); yield* k.go(PY.seat.fx, PY.seat.fz); k.busy = 0; })());
    P.home = p => { p.oc.play = { n: 'loaf', o: { eo: hm.love > 0.02 ? 0.3 : 0.6, lid: 0.4, smile: 0.8, cam: 0.4 }, psi: 1.2, k: 1.2 }; if (hm.love <= 0 && !k.busy && !p.script) { p.home = null; p.run((function* () { yield* p.leap(2.3, 11.0, 0, { dur: 0.55 }); yield* p.walk([[2.0, 11.9], [0.65, 12.3]], 40); })()); } };
  },
  song: hm => (hm.fast ? 'rush' : 'mspeony'),
  visit: ['這就是那隻貓住的地方？', ['牡、牡丹夫人？！', 1, 'shock bow'], '……好小的店。花擠在一起，地上都是水。', ['對不起！我馬上擦！', 1, 'worry please'], '不要擦。……我以前的店，也是這個味道。', '昨晚牠叼著花跑掉，我在鏡子裡看得一清二楚。', ['您看到了？那您怎麼沒有……', 1, 'doubt mouth'], '我在笑。很久沒有笑得那麼大聲了。花，算我請的。'],
});
MUSIC.M.mspeony = { bpm: 84, ch: [[55, 59, 62, 66], [52, 55, 59, 64], [57, 60, 64, 67], [50, 54, 57, 60]], sc: [74, 78, 79, 81, 83, 86, 90], d: 0.42, w: 'triangle', v: 0.032, pad: 0.016 };
