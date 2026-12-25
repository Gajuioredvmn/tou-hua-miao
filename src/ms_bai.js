// ================= 第四名　白先生的白色花藝工作室 =================
// 整間店都是白的：你一身虎斑，站在哪裡都很顯眼，而且從巷子進來的腳髒髒的，走一步就是一個腳印。
//   ・他看到腳印就一定要擦，一個一個擦過去。腳印帶到哪裡，他就跟到哪裡（跳上傢俱，腳印就斷了）
//   ・在白粉盤裡滾一滾，全身變白：站著不動，他就看不到你；一動，粉就慢慢掉
//   ・「白鷺蘭」在最裡面的展示座上，四周空空的，沒有地方躲
//   ・花土盆踩一踩，腳又會變髒
//   ・雪球叼梳子過去，他就會坐下來幫牠梳毛
const BQ = { king: { x: 4.2, z: 2.85 }, sand: { x: 6.7, z: 11.75 }, soil: { x: 7.4, z: 9.35 }, sofa: { x: 6.6, z: 7.0 } };
const BQ_WHITE = { fur: '#f3f0ea', furL: '#ffffff', furD: '#dcd6ce', stripe: '#e2d6c6', cream: '#ffffff', creamS: '#efebe5' }, BQ_HALF = { fur: '#cfb594', furL: '#e6d2b8', furD: '#a88c6c', stripe: '#8f7458', cream: '#fbf4ea', creamS: '#e6d8c6' };
HM_VASE.pure = g => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-0.07, -0.3); g.quadraticCurveTo(-0.04, -0.2, -0.13, -0.12); g.quadraticCurveTo(-0.16, 0, -0.07, 0); g.lineTo(0.07, 0); g.quadraticCurveTo(0.16, 0, 0.13, -0.12); g.quadraticCurveTo(0.04, -0.2, 0.07, -0.3); g.closePath(); g.fill(); g.strokeStyle = '#8a90a8'; g.stroke(); g.fillStyle = 'rgba(150,160,190,0.28)'; g.beginPath(); g.moveTo(0.03, -0.29); g.quadraticCurveTo(0.02, -0.2, 0.09, -0.11); g.quadraticCurveTo(0.11, -0.01, 0.05, -0.01); g.quadraticCurveTo(0.17, 0.0, 0.125, -0.12); g.quadraticCurveTo(0.05, -0.2, 0.065, -0.29); g.fill(); };
Object.assign(HM_TOY, {
  wvasek(g) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-0.045, -0.36); g.lineTo(0.045, -0.36); g.quadraticCurveTo(0.03, -0.22, 0.11, -0.12); g.quadraticCurveTo(0.12, 0, 0.05, 0); g.lineTo(-0.05, 0); g.quadraticCurveTo(-0.12, 0, -0.11, -0.12); g.quadraticCurveTo(-0.03, -0.22, -0.045, -0.36); g.closePath(); g.fill(); g.stroke(); },
  spray(g) { g.fillStyle = '#d8f0f8'; CM.rr(g, -0.065, -0.2, 0.13, 0.2, 0.025); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(-0.03, -0.26, 0.06, 0.07); g.strokeRect(-0.03, -0.26, 0.06, 0.07); g.beginPath(); g.moveTo(-0.09, -0.32); g.lineTo(0.06, -0.32); g.lineTo(0.06, -0.26); g.lineTo(-0.05, -0.26); g.closePath(); g.fill(); g.stroke(); },
});
Object.assign(GEST, {
  adjust: t => { const k = Math.sin(t * 1.7); return { L: [9.4, 27.0 + k * 0.5, -3.6], R: [9.4, 27.0 - k * 0.5, 3.6], hR: 'open', hr: Math.sin(t * 0.9) * 0.16, hp: -0.02, gy: -0.1 }; },
  brushc: t => ({ L: [9.0, 22.4, -3.8], R: [9.6 + Math.sin(t * 2.6) * 1.0, 23.4, 1.6 + Math.sin(t * 2.6) * 2.0], lo: 1, ro: 1, hp: -0.22, gy: -0.8, ln: 0.1 }),
});

class BaiAtShop extends MsMaster {
  constructor(hm) { super(hm, { x: 4.2 * TS, y: 4.3 * TS, dir: 'up', speed: 18, range: 6.0, half: 0.55 }); this.notice = 1.2; this.n = 0; }
  brk(hm) { return !!hm.dirtAt || (hm.kingT > 10 && !this.known) || !!hm.missed; }
  *life(hm) {
    for (;;) {
      if (hm.dirtAt) { yield* this.wipe(hm); continue; }
      if (hm.missed) { const f = hm.missed; hm.missed = null; yield* this.missing(hm, f); continue; }
      if (hm.kingT > 10 && !this.known) { this.known = 1; yield* this.uneven(hm); continue; }
      const k = this.n++ % 4; if (k === 0) yield* this.admire(hm); else if (k === 1) yield* this.vases(hm, 1); else if (k === 2) yield* this.prep(hm); else yield* this.vases(hm, 0);
    }
  }
  // 站在白鷺蘭前面調角度
  *admire(hm) { yield* this.go(4.2, 4.25); if (this.brk(hm)) return; yield* this.turn(-Math.PI / 2); this.talk(pick(['往左……兩公釐。', '……對稱。', '很白。很乾淨。']), 1.9); yield* this.wait(8, dt => { if (this.brk(hm)) return false; this.feel('calm', 'adjust'); }); }
  *vases(hm, s) { yield* this.go(s ? 6.3 : 2.1, 1.45); if (this.brk(hm)) return; yield* this.turn(-Math.PI / 2); yield* this.wait(6.5, dt => { if (this.brk(hm)) return false; this.feel('calm', 'adjust'); }); if (this.brk(hm)) return; yield* this.turn(Math.PI / 2); const a = this.ang; yield* this.wait(3, dt => { if (this.brk(hm)) return false; this.sweep(dt, a, 0.5, 1.2); this.feel('calm', 'chin'); }); }
  *prep(hm) { yield* this.go(4.2, 7.2); if (this.brk(hm)) return; yield* this.go(4.2, 9.6); if (this.brk(hm)) return; const a = Math.PI / 2; yield* this.wait(5.5, dt => { if (this.brk(hm)) return false; this.sweep(dt, a, 0.8, 0.9); this.feel('calm', 'cross'); }); if (this.brk(hm)) return; yield* this.go(4.2, 7.4); }
  // 腳印！一個一個擦
  *wipe(hm) {
    const f = hm.dirtAt; hm.dirtAt = null; if (this.sitK > 0) yield* this.rise(); this.setEmote('ex', 1.3); SFX.play('ex'); this.talk(pick(['……腳印！', '髒了。髒了髒了髒了。', '是誰？！']), 1.8); this.ang = Math.atan2(f.z - this.y / TS, f.x - this.x / TS); this.dir = angToDir(this.ang); yield* this.wait(0.9, () => this.feel('shock', 'mouth')); let k = 0; this.wiping = 1; this.range = 2.6 * TS; this.half = 0.5;
    while (hm.prints.length && k < 46) {
      const X = this.x / TS, Z = this.y / TS; let b = null, bd = 1e9; for (const p of hm.prints) { const d = Math.hypot(p.x - X, p.z - Z) + (hm.room(p.z) !== hm.room(Z) ? 2.5 : 0); if (d < bd) { bd = d; b = p; } } if (!b || (k > 0 && bd > 4.2)) break; const q = this.clampPt(b.x * TS, b.z * TS, hm); if (dist(q[0], q[1], this.x, this.y) > 0.42 * TS) yield* this.go(q[0] / TS, q[1] / TS, 1.35);
      yield* this.wait(k % 6 === 5 ? 0.5 : 0.3, () => this.feel('worry', 'kneel')); const n0 = hm.prints.length; hm.prints = hm.prints.filter(p => p !== b && Math.hypot(p.x - b.x, p.z - b.z) > 0.3); k += n0 - hm.prints.length; hm.shine.push({ x: b.x, z: b.z, t: 0 }); SFX.noise(0.07, { vol: 0.05, freq: 2600 }); if (k === 12) this.talk('……還有？', 1.5); if (k > 24 && !this.t24) { this.t24 = 1; this.talk('到底走了幾步……', 1.8); }
    }
    this.wiping = 0; this.range = this.range0; this.half = this.half0; const a = this.ang; yield* this.wait(1.8, dt => { this.sweep(dt, a, 0.9, 1.6); this.feel('doubt', 'look'); }); this.talk(k ? `……${cn(Math.min(99, k))}個。乾淨了。` : '……看錯了。', 2.0); hm.wiped += k; yield* this.wait(1.0, () => this.feel('calm', 'nod'));
  }
  // 白鷺蘭少了一枝：不對稱了
  *uneven(hm) {
    yield* this.go(4.2, 4.4, 1.1); yield* this.turn(-Math.PI / 2); this.setEmote('ex', 1.4); SFX.play('ex'); this.talk('……不對稱了。', 2.2); yield* this.wait(1.9, () => this.feel('shock', 'mouth')); this.talk('少一隻白鷺鷥。飛走了？', 2.2); yield* this.wait(1.6, () => this.feel('doubt', 'chin')); yield* this.go(4.2, 7.4, 1.2); yield* this.go(4.2, 9.2, 1.2); yield* this.go(3.2, 10.6, 1.2); yield* this.turn(Math.PI * 0.72); this.talk('……請留步。鞋底借看一下。', 2.2); yield* this.wait(10, dt => { if (hm.dirtAt) return false; this.sweep(dt, Math.PI * 0.6, 1.05, 0.95); this.feel('firm', 'cross'); }); if (hm.dirtAt) return; this.talk('……算了。花，本來就會飛。', 2.3); yield* this.wait(1.5, () => this.feel('tender', 'nod')); hm.gave = 1;
  }
}

msShop('bai', {
  name: '白色花藝工作室', motto: '白。我只認白色', W: 8.4, L: 13.4, gate: { x: 1.35, z: 12.92 }, panel: ['#c8ccd8', '#9aa0b4', '#565c74'],
  hello: hm => (hm.MS.got ? '還是一樣白。……地板上有一個腳印，被框起來了' : '好白……地板亮到會反光。你剛從巷子進來，腳底髒髒的：走一步，就是一個腳印'),
  rooms: [{ id: 'hall', name: '展示間', z0: 0, z1: 8.2 }, { id: 'prep', name: '準備室', z0: 8.2, z1: 13.4 }], walls: [{ z: 8.2, d0: 3.45, d1: 4.95 }], shots: { prep: { x: 4.2, z0: 11.6 }, hall: { x: 4.2, z0: 4.2, z1: 6.6 } },
  stuff: hm => [
    { id: 'ped', model: { k: 'wped', x: BQ.king.x, z: BQ.king.z }, name: '展示座', x0: 3.8, z0: 2.45, x1: 4.6, z1: 3.25, y0: 0, y1: 0.78, vis: [] }, ...[[3.1, 0], [5.3, 1]].map(([x, i]) => ({ id: 'cu' + i, name: '白方塊', x0: x - 0.34, z0: 2.6, x1: x + 0.34, z1: 3.2, y0: 0, y1: 0.46, top: 1 })),
    { id: 'pw0', name: '白矮牆', x0: 1.05, z0: 5.3, x1: 2.95, z1: 5.56, y0: 0, y1: 1.0 }, { id: 'pw1', name: '白矮牆', x0: 5.45, z0: 4.75, x1: 7.35, z1: 5.01, y0: 0, y1: 1.0 }, { id: 'sofa', model: { k: 'wsofa', x: BQ.sofa.x, z: BQ.sofa.z }, name: '白沙發', x0: 5.36, z0: 6.28, x1: 7.84, z1: 7.5, y0: 0, y1: 0.54, top: 1, plat: { x0: 5.95, x1: 7.25, z0: 6.75, z1: 7.3 }, vis: [[5.4, 0.3, 6.28, 7.8, 0.86, 6.55]] },
    { id: 'cu2', name: '白方塊', x0: 0.42, z0: 6.55, x1: 1.12, z1: 7.2, y0: 0, y1: 0.46, top: 1 }, { id: 'ws0', model: { k: 'wshelf', x: 1.6, z: 0.42 }, name: '花瓶架', x0: 0.6, z0: 0.18, x1: 2.6, z1: 0.66, y0: 0, y1: 1.8 }, { id: 'ws1', model: { k: 'wshelf', x: 6.8, z: 0.42 }, name: '花瓶架', x0: 5.8, z0: 0.18, x1: 7.8, z1: 0.66, y0: 0, y1: 1.8 },
    // 準備室
    { id: 'ptab', name: '白桌子', x0: 3.0, z0: 11.3, x1: 5.0, z1: 12.05, y0: 0.7, y1: 0.8, top: 1, legs: [[3.1, 11.4, 0.05, 0.05], [4.9, 11.4, 0.05, 0.05], [3.1, 11.95, 0.05, 0.05], [4.9, 11.95, 0.05, 0.05]], hide: { cz: 11.68, back: 1.3, spots: [3.6, 4.4] } }, { id: 'trol', model: { k: 'wtrol', x: 1.35, z: 9.0 }, name: '清潔推車', x0: 0.86, z0: 8.68, x1: 1.84, z1: 9.32, y0: 0, y1: 1.15 },
    { id: 'soil', name: '花土盆', soft: 1, x0: 6.95, z0: 9.0, x1: 7.85, z1: 9.7, y0: 0, y1: 0.12, vis: [] }, { id: 'sand', nodraw: 1, name: '白粉盤', soft: 1, x0: 5.85, z0: 11.1, x1: 7.55, z1: 12.4, y0: 0, y1: 0.12, vis: [] },
  ],
  flowers: hm => [
    { id: 'king', king: 1, re: -1, t: 'egret', x: BQ.king.x, z: BQ.king.z + 0.02, h: 0.78, vase: 'pure', reach: 0.6, r: 1.3, fresh: 1.5, mk: 1.0 },
    { id: 'ba1', on: 'ptab', t: 'babys', x: 3.35, z: 11.6, h: 0.8, vase: 'pure', sx: 2.6, sz: 11.0, fresh: 1.4 }, { id: 'ba2', t: 'magnolia', x: 7.8, z: 3.9, h: 0, vase: 'pure', sx: 7.0, sz: 3.8, fresh: 1.4 }, { id: 'ba3', t: 'jasmine', x: 0.7, z: 4.6, h: 0, vase: 'pure', sx: 1.5, sz: 4.4, fresh: 1.4 },
  ],
  toys: hm => [{ id: 'vs', on: 'ptab', x: 4.6, z: 11.6, h: 0.8, reach: 0.4, word: '匡啷！', r: 11, art: 'wvasek', say: '……第三十七號花瓶。' }, { id: 'sp', on: 'ptab', x: 4.0, z: 11.85, h: 0.8, reach: 0.4, word: '啪！', r: 7, art: 'spray', snd: 'soft', say: '噴瓶……位置不對。' }],
  mems: hm => [
    { id: 'hand', x: 7.95, z: 6.0, h: 0, r: 0.85, title: '畫框後面的手印', text: ['畫框後面，藏著一個小小的彩色手印。', '是他女兒三歲的時候按上去的。', '整間店，只有這裡他從來沒有擦過。'], draw: bqHand },
    { id: 'suit', x: 0.75, z: 11.0, h: 0, r: 0.8, title: '白西裝上的貓', text: ['雪球來的第一天，在他的西裝上睡了一覺，', '留下一個貓的形狀。他看了很久。', '從那天起，他隨身帶著一把梳子。'], draw: bqSuit },
  ],
  init(hm) { hm.mud = 0.9; hm.prints = []; hm.shine = []; hm.pow = 0; hm.rollT = 0; hm.dirtAt = null; hm.wiped = 0; hm.side = 1; hm.lastP = null; hm.brush = 0; hm.loud = 0.8; hm.dust = 0; hm.pal.put(2.85, 12.75, 0, 'left'); hm.bai = new BaiAtShop(hm); hm.folk.push(hm.bai); },
  // 全身白白的、又站著不動：他看不到
  cover: (hm, n) => n === hm.bai && hm.pow > 0 && !hm.cat.moving && !hm.cat.jump && !(n.susp > 0.5),
  tick(hm, dt) {
    const c = hm.cat, k = hm.bai, X = c.x / TS, Z = c.y / TS, gnd = !c.top && !c.jump && (c.h || 0) < 0.1 && !hm.rollT;
    if (hm.pow > 0) { hm.pow = Math.max(0, hm.pow - dt * (c.moving ? c.running ? 2.4 : 1.25 : 0.55)); hm.dust -= dt; if (c.moving && hm.dust <= 0) { hm.dust = 0.16; hm.puffs = (hm.puffs || []); hm.puffs.push({ x: X, z: Z, t: 0 }); if (hm.puffs.length > 14) hm.puffs.shift(); } if (hm.pow <= 0) { UI.toast('粉都掉光了，又是一隻虎斑貓', 2400); SFX.play('petal'); } } k.notice = hm.pow > 0 ? 0.45 : 1.2; for (const p of hm.puffs || []) p.t += dt; if (hm.puffs) hm.puffs = hm.puffs.filter(p => p.t < 0.9);
    // 滾白粉
    if (hm.rollT) { hm.rollT -= dt; if (Math.floor(hm.rollT * 6) !== Math.floor((hm.rollT + dt) * 6)) { SFX.noise(0.05, { vol: 0.05, freq: 3000 }); (hm.puffs = hm.puffs || []).push({ x: c.x / TS + (Math.random() - 0.5) * 0.8, z: c.y / TS + (Math.random() - 0.3) * 0.5, t: 0 }); } if (hm.rollT < 1.6 && hm.pow <= 0) hm.pow = 32; if (hm.rollT <= 0) { hm.rollT = 0; hm.pow = 32; hm.mud = 0; c.play = null; c.h = 0; SFX.play('heart'); UI.toast('變成一隻白貓了！站著不動，他就看不到你', 2800); } }
    // 腳印
    if (gnd && c.moving && hm.mud > 0 && hm.pow <= 0) { const L = hm.lastP; if (!L || Math.hypot(X - L[0], Z - L[1]) > 0.33) { const a = L ? Math.atan2(Z - L[1], X - L[0]) : 0; hm.side = -hm.side; hm.prints.push({ x: X - Math.sin(a) * 0.085 * hm.side, z: Z + 0.06 + Math.cos(a) * 0.085 * hm.side, a, k: 0.45 + hm.mud * 0.55 }); hm.lastP = [X, Z]; hm.mud = Math.max(0, hm.mud - 0.018); if (hm.prints.length > 90) hm.prints.shift(); if (hm.mud <= 0 && !hm.tips.md) { hm.tips.md = 1; UI.toast('腳底走乾淨了，不會再有腳印', 2200); } } } else if (!gnd) hm.lastP = null;
    for (const s of hm.shine) s.t += dt; hm.shine = hm.shine.filter(s => s.t < 1.2);
    // 他看到腳印了沒
    if (k.state === 'live' && !k.wiping && !k.busy && !hm.dirtAt && hm.prints.length) { hm.lookT = (hm.lookT || 0) - dt; if (hm.lookT <= 0) { hm.lookT = 0.35; const ex = k.x / TS, ez = k.y / TS; for (const p of hm.prints) { const d = Math.hypot(p.x - ex, p.z - ez); if (d < 0.9 || (d < 5.6 && angDiff(Math.atan2(p.z - ez, p.x - ex), k.ang) < k.half + 0.1 && hm.see3(ex, 1.42, ez, p.x, 0.03, p.z))) { hm.dirtAt = p; if (!hm.tips.dt) { hm.tips.dt = 1; UI.toast('他看到腳印了！他一定會一個一個擦過去', 2600); } break; } } } }
  },
  spots: hm => { const L = []; if (hm.rollT) return L; if (hm.pow < 20 && !hm.kingOn) L.push({ kind: 'pow', label: '滾白粉', x: BQ.sand.x, z: BQ.sand.z, h: 0, r: 1.05, mk: 0.6 }); if (hm.mud < 0.5 && hm.pow <= 0) L.push({ kind: 'mud', label: '踩一踩', x: BQ.soil.x, z: BQ.soil.z, h: 0, r: 0.85, mk: 0.5 }); return L; },
  use(hm, k, o) {
    const c = hm.cat; if (k === 'pow') { c.x = BQ.sand.x * TS; c.y = (BQ.sand.z + 0.1) * TS; c.h = 0.2; c.moving = c.running = false; c.pose = null; c.play = { clip: 'roll', k: 1.35 }; hm.rollT = 3.1; hm.pawT = 3.1; CATV.purrOnce(0.6, 1.6); return; }
    if (k === 'mud') { hm.mud = 1; hm.pawT = 0.9; c.play = { n: 'knead', o: {}, k: 1.4 }; if (typeof CPOSE !== 'undefined' && !CPOSE.knead) c.play = { n: 'reach', o: { ay: 1, cam: 0 }, k: 2, psi: 0.4 }; SFX.noise(0.12, { vol: 0.12, freq: 500 }); SFX.noise(0.12, { vol: 0.12, freq: 420, delay: 0.24 }); hm.fx.text(c.x, c.y - 12, '踩踩', '#d8b088', 1.0, 0.55); UI.toast('腳底又髒了！去哪裡踩呢……', 2000); }
  },
  bumps: hm => [[3.85, 2.5, 4.55, 3.2, 0.46]],
  tips: hm => ['（他看到腳印就一定要擦。一個一個擦。）', '（把腳印帶到遠遠的角落，再跳上傢俱。他就會去那邊了。）', '（那盤白粉，滾一滾，你就跟我一樣白。不要動，他看不到。）', '（腳不夠髒？右邊有花土盆。）', '（……我想梳毛。你要我現在想嗎？）'],
  helpNo: hm => hm.brush > 0 || hm.bai.state !== 'live',
  *help(hm, P) {
    P.say('喵。（毛打結了。）', 1.8); yield* P.hold(0.5); yield* P.walk([[2.6, 10.8], [4.0, 9.2], [4.2, 7.6], [5.0, 7.7]], 56); const k = hm.bai; if (k.state !== 'live') { P.home = null; return; } hm.brush = 0.01; k.busy = 1; k.cut((function* () { k.setEmote('heart', 1.2); k.talk('雪球。毛打結了嗎？……過來。', 2.2); yield* k.wait(0.8, () => k.feel('tender', 'squat')); yield* k.sit(hm.sseat); while (!hm.lap) { const dt = yield; k.feel('tender', 'idle'); if ((hm.lapW = (hm.lapW || 0) + dt) > 9) break; } hm.brush = 16; const h0 = k.half, r0 = k.range; k.half = 0.3; k.range = 1.4 * TS; yield* k.wait(16, dt => { hm.brush = Math.max(0.01, hm.brush - dt); k.feel('tender', 'brushc'); if (Math.floor(k.t * 0.7) !== Math.floor((k.t - dt) * 0.7)) { SFX.noise(0.16, { vol: 0.035, freq: 3200 }); hm.fx.text(P.oc.x + 5, P.oc.y - 15, '刷、刷', '#ffffff', 0.9, 0.42); } }); hm.brush = 0; k.half = h0; k.range = r0; k.talk('好了。很白。', 1.8); hm.lap = 2; yield* k.wait(0.8, () => k.feel('smile', 'nod')); yield* k.rise(); k.busy = 0; })());
    yield* P.leap(6.05, 7.15, 0.54, { dur: 0.5 }); yield* P.hold(0.3); while (k.busy && k.sitK < 0.95) yield; P.act('loaf', { eo: 0.4, lid: 0.5, smile: 0.5 }, 0.3, 1.4); hm.lap = 1; CATV.purrOnce(0.7, 3); P.home = p => { if (hm.lap === 2 && !p.script) { p.home = null; p.run((function* () { yield* p.leap(5.0, 7.75, 0, { dur: 0.5 }); yield* p.walk([[4.2, 7.8], [4.2, 9.0], [2.85, 12.6]], 44); })()); return; } p.oc.play = { n: 'loaf', o: { eo: 0.4 + 0.1 * Math.sin(p.t), lid: 0.5, smile: 0.6, cam: 0.6 }, psi: 0.3, k: 1.2 }; };
  },
  start(hm) { hm.sseat = { x: 6.75, z: 6.92, fx: 6.75, fz: 8.0 - 0.08, eye: 1.45, ez: 6.95, h: 0.56, sit: 0.364, ang: Math.PI / 2 }; },
  song: hm => 'msbai',
  visit: ['……早。', ['白、白先生？！', 1, 'shock bow'], '昨晚，地板上有二十七個腳印。我數過，也擦過了。', ['對不起對不起對不起！', 1, 'worry please'], '最後一個，我沒有擦。……梅花形的，很完整，很對稱。', '我用框，把它框起來了。', '白鷺蘭請妳收下。放窗邊，不要直曬。……還有，請牠洗腳。'],
});
MUSIC.M.msbai = { bpm: 62, ch: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]], sc: [79, 83, 84, 86, 88, 91], d: 0.3, w: 'sine', v: 0.034, pad: 0.018 };
{ const cs0 = catSprites; catSprites = function (F, c, o) { const s = homeLive(); if (s && s.mid === 'bai' && s.pow > 0 && c === s.cat) return withCat(s.pow > 7 ? BQ_WHITE : BQ_HALF, CAT_GEAR, () => cs0(F, c, o)); return cs0(F, c, o); }; }

// ---------- 牆、地板、燈光、腳印 ----------
{
  const wall = (g, w, h, seed) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#eef0f6'); q.addColorStop(1, '#dfe2ec'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(140,148,176,0.35)'; g.lineWidth = 0.016; for (let x = 0.9; x < w; x += 1.8) { g.strokeRect(x - 0.72, 0.36, 1.44, h - 0.9); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.strokeRect(x - 0.705, 0.375, 1.44, h - 0.9); g.strokeStyle = 'rgba(140,148,176,0.35)'; } HMP.skirt(g, w, h, '#ffffff', 0.16); void seed; };
  const art = (g, x, y, w, h, fn) => HMP.frame(g, x, y, w, h, fn, { col: '#ffffff' });
  const marble = (g, w, h, seed) => { const R = rng(seed), s = 1.05; for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) { g.fillStyle = ['#f3f4f8', '#eceef4', '#f7f8fb'][Math.floor(R() * 3)]; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = 'rgba(150,158,184,0.24)'; for (let i = 0; i < w * h * 0.5; i++) { let x = R() * w, y = R() * h; g.lineWidth = 0.008 + R() * 0.014; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 0.7; y += (R() - 0.4) * 0.5; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(130,140,170,0.26)'; g.lineWidth = 0.012; for (let i = 0; i * s < w; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.stroke(); } for (let j = 0; j * s < h; j++) { g.beginPath(); g.moveTo(0, j * s); g.lineTo(w, j * s); g.stroke(); } };
  const cube = (m, b) => { const w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0, ed = (col, W, H) => { const c = makeCanvas(Math.round(W * 110), Math.round(H * 110)), g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#a4acc4'; g.lineWidth = 5; g.strokeRect(1, 1, c.width - 2, c.height - 2); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3; g.strokeRect(6, 6, c.width - 12, c.height - 12); return { img: c }; }, f = ed('#e9ecf4', w, h), t = ed('#ffffff', w, d), s = ed('#d6dbe8', d, h); m.box(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, { front: f, top: t, left: s, right: s }); };
  MSHOP.bai.art = {
    front: '#eef0f6', gateCol: '#c8ccd8', fk: 130,
    floor: [
      (g, w, h) => { marble(g, w, h, 5); g.save(); g.translate(BQ.king.x, BQ.king.z); for (const [r, c] of [[1.7, 'rgba(160,170,200,0.28)'], [1.62, '#fafbfd'], [1.1, 'rgba(160,170,200,0.22)'], [1.05, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, r, r * 0.92, 0, 0, 7); g.fill(); } g.restore(); },
      (g, w, h) => { marble(g, w, h, 8); g.fillStyle = 'rgba(190,196,214,0.5)'; g.fillRect(0.72, h - 0.72, 1.26, 0.5); g.strokeStyle = '#aab0c4'; g.lineWidth = 0.02; g.strokeRect(0.76, h - 0.68, 1.18, 0.42); g.font = `700 0.2px ${UI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7a8098'; g.fillText('請脫鞋', 1.35, h - 0.46); },
    ],
    wall: [
      (g, w, h) => { wall(g, w, h, 4); g.save(); g.translate(BQ.king.x, 1.08); g.fillStyle = 'rgba(130,140,170,0.22)'; g.beginPath(); g.arc(0.03, 0.05, 0.92, 0, 7); g.fill(); const q = g.createLinearGradient(0, -0.8, 0, 0.8); q.addColorStop(0, '#2c3c6c'); q.addColorStop(1, '#8a9cc8'); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 0.92, 0, 7); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 0.8, 0, 7); g.fill(); g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(-0.24, -0.26, 0.22, 0, 7); g.fill(); g.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { const a = i * 2.4; g.fillRect(Math.cos(a) * 0.62 * ((i % 5) / 5), Math.sin(a) * 0.6 * ((i % 7) / 7), 0.018, 0.018); } g.restore(); },
      (g, w, h) => { wall(g, w, h, 6); g.save(); g.translate(1.75, 1.0); msFont(g, 0.86); g.fillStyle = 'rgba(130,140,170,0.35)'; g.fillText('白', 0.03, 0.05); g.fillStyle = '#ffffff'; g.fillText('白', 0, 0); g.strokeStyle = '#b8bed0'; g.lineWidth = 0.012; g.strokeText('白', 0, 0); g.restore(); art(g, 5.7, 0.62, 0.8, 1.0, (q, a, b) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, a, b); q.strokeStyle = 'rgba(150,158,184,0.6)'; q.lineWidth = 0.012; q.beginPath(); q.arc(a / 2, b / 2, a * 0.28, 0, 7); q.stroke(); }); art(g, 6.8, 0.62, 0.8, 1.0, (q, a, b) => { q.fillStyle = '#fafbfd'; q.fillRect(0, 0, a, b); q.fillStyle = 'rgba(160,168,196,0.3)'; q.fillRect(a * 0.2, b * 0.3, a * 0.6, b * 0.4); }); },
    ],
    side: [(g, w, h) => { wall(g, w, h, 14); HMP.window(g, 3.0, 0.5, 1.8, 1.4, { seed: 8, moon: [0.4, 0.3, 0.14], fr: '#ffffff' }); art(g, 5.8, 0.66, 0.74, 0.9, (q, a, b) => { q.fillStyle = '#ffffff'; q.fillRect(0, 0, a, b); q.strokeStyle = 'rgba(150,158,184,0.7)'; q.lineWidth = 0.014; q.beginPath(); q.moveTo(a * 0.2, b * 0.7); q.quadraticCurveTo(a * 0.5, b * 0.1, a * 0.8, b * 0.7); q.stroke(); }); }, (g, w, h) => { wall(g, w, h, 16); g.fillStyle = 'rgba(130,140,170,0.25)'; g.fillRect(2.0, 0.6, 0.66, 1.0); g.fillStyle = '#fafbfd'; g.beginPath(); g.moveTo(2.0, 0.62); g.lineTo(2.62, 0.62); g.lineTo(2.66, 1.7); g.lineTo(1.98, 1.7); g.closePath(); g.fill(); g.strokeStyle = '#b8bed0'; g.lineWidth = 0.014; g.stroke(); }],
    door(m, D, z, d0, d1) { const f = { img: paintFlat('#ffffff', { seed: 6 }) }, s = { img: paintFlat('#dde1ec', { seed: 5 }) }; for (const [a, b] of [[d0 - 0.1, d0 + 0.04], [d1 - 0.04, d1 + 0.1]]) m.box(a, 0, z - 0.14, b, HM_DOOR, z + 0.14, { front: f, left: s, right: s }); m.box(d0 - 0.12, HM_DOOR - 0.05, z - 0.15, d1 + 0.12, HM_DOOR + 0.12, z + 0.15, { front: f, left: s, right: s, top: f }); },
    fur: Object.assign({}, ...['cu0', 'cu1', 'cu2', 'pw0', 'pw1'].map(k => ({ [k]: cube })), {
      ptab(m, b) { const t = { img: paintFlat('#ffffff', { seed: 4 }) }, f = { img: paintFlat('#e4e8f2', { seed: 7 }) }; m.box(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1, { top: t, front: f, left: f, right: f }); for (const l of b.legs) m.box(l[0] - l[2], 0, l[1] - l[3], l[0] + l[2], b.y0, l[1] + l[3], { front: f, left: f, right: f }); },
      soil(m, b) { const t = makeCanvas(180, 140), g = t.getContext('2d'), R = rng(5); g.fillStyle = '#6a4a34'; g.fillRect(0, 0, 180, 140); for (let i = 0; i < 240; i++) { g.fillStyle = ['#7a5840', '#543a28', '#8a6a4c'][i % 3]; g.beginPath(); g.ellipse(R() * 180, R() * 140, 2 + R() * 4, 2 + R() * 3, R() * 3, 0, 7); g.fill(); } g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.strokeRect(0, 0, 180, 140); const f = { img: paintFlat('#e4e8f2', { seed: 7 }) }; m.box(b.x0, 0, b.z0, b.x1, 0.12, b.z1, { top: { img: t }, front: f, left: f, right: f }); },
    }),
    yard(g, w, h) { jiRoad(g, w, h, 27, 2); const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(70,80,110,0.2)'); q.addColorStop(1, 'rgba(16,18,30,0.95)'); g.fillStyle = q; g.fillRect(0, 0, w, h); },
  };
  msArt('bai', {
    env: hm => ({ clear: [0.05, 0.05, 0.08], amb: [0.34, 0.35, 0.41], sky: [0.07, 0.07, 0.1], sunCol: [0.26, 0.27, 0.32], mist: [0.5, 0.54, 0.7, 0.05], rim: [1, 1, 1, 0.6] }),
    light(hm, st, F, L) {
      const zc = R3.cam.z; if (zc < 12) { L.push({ x: BQ.king.x, y: 2.9, z: 3.1, r: 4.2, c: [0.62, 0.62, 0.66], pri: 6 }, { x: 1.6, y: 2.4, z: 5.4, r: 3.4, c: [0.24, 0.25, 0.32], pri: 2 }, { x: 6.8, y: 2.4, z: 6.4, r: 3.4, c: [0.28, 0.28, 0.32], pri: 3 }); groundQuad(F.decalGlow, BQ.king.x, BQ.king.z + 0.3, 3.0, 2.7, 0, [0.9, 0.95, 1, 0.16], 0.03); } if (zc > 6) L.push({ x: 4.0, y: 2.6, z: 11.2, r: 4.2, c: [0.36, 0.36, 0.4], pri: 4 }, { x: 6.9, y: 2.2, z: 10.6, r: 3.0, c: [0.26, 0.26, 0.3], pri: 3 });
    },
    draw(hm, st, F, L, vis) {
      baiArt(hm, F, vis);
      const t = hm.t; if (MDL.has('wsand') && vis(BQ.sand.z)) { F.lit.push({ mesh: hideMesh('wsand', PROP_S.wsand, 0), img: MDL.img.wsand, sh: true, o: { off: [BQ.sand.x, 0, BQ.sand.z], fat: 0.008 } }); shadowAt(F, BQ.sand.x * TS, BQ.sand.z * TS, 1.9, 1.0, 0.7); }
      for (const p of hm.prints) if (vis(p.z)) { const c = Math.cos(p.a), s = Math.sin(p.a), a = 0.9 * p.k; groundQuad(F.flat, p.x, p.z, 0.105, 0.09, p.a, [0.42, 0.33, 0.27, a], 0.022); for (const [u, v] of [[0.085, -0.05], [0.1, 0], [0.085, 0.05]]) groundQuad(F.flat, p.x + c * u - s * v, p.z + (s * u + c * v) * 0.9, 0.044, 0.038, p.a, [0.42, 0.33, 0.27, a], 0.023); }
      for (const s of hm.shine) if (vis(s.z)) glowQuad(F.glow, s.x, 0.12 + s.t * 0.3, s.z, 0.16 * Math.sin(Math.min(1, s.t / 1.2) * Math.PI), [1, 1, 1, 0.9]);
      for (const p of hm.puffs || []) if (vis(p.z)) { const u = p.t / 0.9; glowQuad(F.soft, p.x, 0.16 + u * 0.3 + (hm.rollT ? 0.2 : 0), p.z + 0.1, 0.12 + u * 0.22, [1, 1, 1, 0.55 * (1 - u)]); } void t;
    },
    overlay(hm, g, W, H) {
      if (hm.card || lowK(hm) > 0.5) return; const t = hm.t, x = W - 38, y = 100, paw = (s, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, 4 * s, 7.4 * s, 6 * s, 0, 0, 7); g.fill(); for (const [a, b] of [[-8, -2.4], [-3, -7.6], [3, -7.6], [8, -2.4]]) { g.beginPath(); g.ellipse(a * s, b * s, 2.8 * s, 3.5 * s, a * 0.04, 0, 7); g.fill(); } };
      const m = hm.mud, w = hm.pow; g.save(); g.translate(x, y); g.fillStyle = 'rgba(44,46,66,0.74)'; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 21.5, 0, 7); g.stroke(); const e = w > 0 ? w / 32 : m; if (e > 0.01) { g.strokeStyle = w > 0 ? (w < 7 && Math.sin(t * 10) > 0 ? '#ffb0a4' : '#ffffff') : '#c89a6a'; g.beginPath(); g.arc(0, 0, 21.5, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(e, 0, 1)); g.stroke(); } paw(1, w > 0 ? '#ffffff' : m > 0 ? '#c89a6a' : 'rgba(255,255,255,0.4)'); g.restore(); CM.text(g, x - 4, y + 36, w > 0 ? (hm.cat.moving ? '掉粉中' : '看不到你') : m > 0 ? '腳髒髒' : '腳乾淨', w > 0 ? '#ffffff' : m > 0 ? '#ffdcb8' : '#dfe4f4', 13, 0.92);
      if (hm.bai.wiping) { const [sx, sy] = hm.headAt(hm.bai); CM.text(g, sx, sy - 8, '擦、擦、擦', '#ffffff', 13, 0.7 + 0.3 * Math.sin(t * 9)); }
    },
  });
}
// 畫框後面的彩色小手印
function bqHand(g, w, h, t) {
  g.fillStyle = CT.lg(g, 0, 0, 0, h, [[0, '#f4f6fb'], [1, '#d8dce8']]); g.fillRect(0, 0, w, h); const k = smooth(clamp((t - 0.3) / 0.9, 0, 1)); CT.glow(g, w * 0.4, h * 0.52, h * 0.7, '#fff0d0', 0.4 * k); g.save(); g.translate(w * 0.4, h * 0.56); g.rotate(-0.1); const s = h * 0.0105, C = ['#ff7a8a', '#ffb04a', '#ffe05a', '#7ad08a', '#7ab8ff']; const pal = (x, y, r1, r2, c, n) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 28; i++) { const q = i / 28 * TAU, u = 1 + 0.035 * Math.sin(q * 3 + n) + 0.02 * Math.sin(q * 7 + n * 2), X = x + Math.cos(q) * r1 * u, Y = y + Math.sin(q) * r2 * u; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.closePath(); g.fill(); }; const L = g.createLinearGradient(-11 * s, 0, 11 * s, 4 * s); C.forEach((c, i) => L.addColorStop(0.08 + i * 0.21, c)); pal(0, 6 * s, 11 * s, 10.2 * s, L, 1); let fi = 0; for (const [a, l, x] of [[-0.98, 14.5, -8.6], [-0.36, 19, -6.4], [-0.08, 21, -1.4], [0.2, 19.5, 3.8], [0.5, 15.5, 8]]) { g.save(); g.translate(x * s, (x < -8 ? 4 : 0) * s); g.rotate(a); pal(0, -l * s * 0.56, 2.75 * s, l * s * 0.47, C[fi], fi * 1.7); pal(0, -l * s * 0.94, 2.9 * s, 3.2 * s, C[fi], fi); fi++; g.restore(); } g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 0.55 * s; g.lineCap = 'round'; for (const [x0, y0, cx, cy, x1, y1] of [[-9, 2, -1, 3.4, 8, -1], [-9.4, 5.6, -1, 8.4, 6.5, 4], [-6.4, -2.4, -5.6, 8, 0.5, 15]]) { g.beginPath(); g.moveTo(x0 * s, y0 * s); g.quadraticCurveTo(cx * s, cy * s, x1 * s, y1 * s); g.stroke(); } g.restore();
  g.save(); g.translate(w * (0.4 + 0.42 * k), h * 0.48); g.rotate(0.12 + 0.2 * k); g.fillStyle = 'rgba(70,80,110,0.25)'; g.fillRect(-h * 0.24 + 6, -h * 0.36 + 8, h * 0.48, h * 0.72); g.fillStyle = '#ffffff'; g.fillRect(-h * 0.24, -h * 0.36, h * 0.48, h * 0.72); g.strokeStyle = '#a8b0c8'; g.lineWidth = 3; g.strokeRect(-h * 0.24, -h * 0.36, h * 0.48, h * 0.72); g.lineWidth = 1.5; g.strokeRect(-h * 0.19, -h * 0.31, h * 0.38, h * 0.62); g.restore(); g.save(); g.globalAlpha = clamp((t - 1.1) / 0.5, 0, 1); g.font = `700 ${h * 0.07}px ${UI_FONT}`; g.fillStyle = '#8a90a8'; g.textAlign = 'center'; g.fillText('小雪　三歲', w * 0.4, h * 0.93); g.restore();
}
// 白西裝上睡出來的貓
function bqSuit(g, w, h, t) {
  g.fillStyle = CT.lg(g, 0, 0, 0, h, [[0, '#aab4cc'], [1, '#7a86a4']]); g.fillRect(0, 0, w, h); CT.glow(g, w * 0.5, h * 0.46, h * 0.85, '#ffffff', 0.4); g.save(); g.translate(w / 2, h * 0.5); const s = h * 0.0094; g.scale(s, s); g.strokeStyle = CT.ink; g.lineWidth = 1.8; g.lineJoin = g.lineCap = 'round'; const P = (c, ...q) => { g.beginPath(); g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 4) g.quadraticCurveTo(q[i], q[i + 1], q[i + 2], q[i + 3]); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); };
  // 衣架
  g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(0, -52, 4, -52); g.quadraticCurveTo(8, -52, 7, -56); g.stroke();
  for (const q of [-1, 1]) { P('#eceff6', q * 25, -37, q * 38, -34, q * 41, -16, q * 46, 10, q * 45, 41, q * 39, 44, q * 32, 42, q * 31, 10, q * 26, -8); g.fillStyle = '#c6ccdc'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(q * 42.4, 31 + i * 3.6, 0.9, 0, 7); g.fill(); } }
  P('#ffffff', -11, -44, -18, -41, -27, -37, -31, -10, -26, 14, -27, 36, -30, 52, 0, 56, 30, 52, 27, 36, 26, 14, 31, -10, 27, -37, 18, -41, 11, -44, 0, -40, -11, -44); P('#dfe5f0', -9, -44, 0, -42, 9, -44, 8, -24, 0, -4, -8, -24, -9, -44); g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(1.6, 24, 0, 53); g.stroke();
  for (const q of [-1, 1]) P('#f3f5fa', q * 10, -45, q * 15, -42, q * 18, -36, q * 20, -30, q * 21, -25, q * 17, -25, q * 14, -25.5, q * 17, -22, q * 18, -20, q * 8, -12, 0, -4, q * 7, -22, q * 10, -45); g.fillStyle = '#c6ccdc'; for (const y of [4, 16]) { g.beginPath(); g.arc(3.2, y, 1.7, 0, 7); g.fill(); g.stroke(); }
  // 貓睡過的痕跡：蜷成一圈的毛
  const k = smooth(clamp((t - 0.5) / 0.8, 0, 1)), R = rng(6), hair = (x, y, a, l) => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 0.4, y + Math.sin(a) * l * 0.5 - 0.3, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }; g.globalAlpha = k; g.save(); g.translate(1, 31); g.strokeStyle = 'rgba(96,110,148,0.85)'; g.lineWidth = 0.62; for (let i = 0; i < 300; i++) { const a = R() * TAU, r = 0.42 + 0.58 * Math.sqrt(R()); hair(Math.cos(a) * r * 19, Math.sin(a) * r * 11.5, a + 1.75 + R() * 0.3, 3.4); } for (let i = 0; i < 90; i++) { const a = R() * TAU, r = Math.sqrt(R()); hair(-13 + Math.cos(a) * r * 6.6, -1.5 + Math.sin(a) * r * 5.4, -1.9 + R() * 0.7, 2.4); }
  for (const q of [-1, 1]) for (let i = 0; i < 20; i++) { const u = i / 20; hair(-13 + q * (6.2 - u * 1.6), -4 - u * 7, -1.57 - q * 0.1, 1.6); hair(-13 + q * (1.8 + u * 2.6), -6 - u * 5, -1.57 + q * 0.5, 1.5); } g.lineWidth = 1; g.strokeStyle = 'rgba(80,94,134,0.9)'; for (const q of [-1, 1]) { g.beginPath(); g.arc(-13 + q * 2.8, -1.6, 1.7, 0.2, Math.PI - 0.2); g.stroke(); } g.restore(); g.restore();
}
