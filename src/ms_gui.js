// ================= 第六名　桂嬸的香花行「桂香」 =================
// 桂嬸眼睛不好，可是鼻子厲害：你身上的小魚乾味會被風吹過去，飄到她鼻子裡就知道有貓。
//   ・電風扇在吹：看小魚往哪裡飄。站在她的下風處，味道就飄不到她那邊；電風扇也可以關掉（她嫌熱會過來開）
//   ・在桂花堆裡打個滾，全身都是桂花香，她就分不出來了（一陣子以後會掉光）
//   ・蒸籠一打開，滿屋子都是蒸氣，什麼味道都聞不到
//   ・「百年丹桂」在最裡面。它香得不得了，叼在嘴上，味道就跟著你跑：貼著曬桂花的竹架子走，她就分不清楚是哪一朵
//   ・桂圓喊一聲肚子餓，桂嬸就會去煮粥
const GQ = { fan: { x: 7.66, z: 8.75 }, tree: { x: 4.15, z: 1.2 }, table: { x: 4.8, z: 8.5 }, heap: { x: 6.75, z: 11.55 }, stove: { x: 7.25, z: 2.35 }, racks: [[2.02, 9.72], [7.3, 6.55]] };
const GQ_CH = { x: 1.62, z: 11.2, fx: 2.42, fz: 10.42 };
Object.assign(HM_TOY, {
  teatin(g) { g.fillStyle = '#4a7a5a'; g.fillRect(-0.085, -0.2, 0.17, 0.2); g.strokeRect(-0.085, -0.2, 0.17, 0.2); g.fillStyle = '#e8c86a'; g.fillRect(-0.085, -0.155, 0.17, 0.085); g.fillStyle = '#c99a64'; g.fillRect(-0.075, -0.24, 0.15, 0.045); g.strokeRect(-0.075, -0.24, 0.15, 0.045); },
  gcakes(g) { g.fillStyle = '#d8e4ec'; g.beginPath(); g.ellipse(0, -0.02, 0.17, 0.045, 0, 0, 7); g.fill(); g.stroke(); for (const [x, y] of [[-0.07, -0.05], [0.07, -0.05], [0, -0.11]]) { g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(x - 0.07, y); g.lineTo(x, y - 0.045); g.lineTo(x + 0.07, y); g.lineTo(x, y + 0.045); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff9a3a'; g.beginPath(); g.arc(x, y, 0.014, 0, 7); g.fill(); } },
});
Object.assign(GEST, {
  sortf: t => { const k = Math.sin(t * 3.4); return { L: [9.2, 21.8 + Math.max(0, k) * 1.2, -4.2 - k * 1.2], R: [9.4, 21.8 + Math.max(0, -k) * 1.2, 3.4 - k * 1.2], lo: 1, ro: 1, hp: -0.24, gy: -0.8, ln: 0.1 }; },
  sniffup: t => { const k = Math.max(0, Math.sin(t * 5.2)); return { L: [4.2, 20.6, -8.4], R: [4.2, 20.6, 8.4], hp: 0.2 + k * 0.1, hr: Math.sin(t * 1.5) * 0.16, ln: 0.12 + k * 0.05, hx: 0.2 }; },
  liftlid: t => ({ L: [8.2, 24.0, -4.6], R: [8.8, 32.6 + Math.sin(t * 2) * 0.4, 5.0], ro: 1, lo: 1, hp: -0.12, gy: -0.5 }),
  fanself: t => ({ R: [7.4, 30.4 + Math.sin(t * 12) * 1.0, 4.4], ro: 1, L: [3.6, 20.8, -8.2], hp: 0.04 }),
});

class GuiAtShop extends MsMaster {
  constructor(hm) { super(hm, { x: 4.6 * TS, y: 7.55 * TS, dir: 'down', speed: 17, range: 2.3, half: 0.75 }); this.n = 0; }
  brk(hm) { return hm.nose > 0.5 || (hm.kingT > 8 && !this.known) || !!hm.missed || (!hm.fanOn && hm.fanOff > 7) || hm.hungry; }
  *life(hm) {
    for (;;) {
      if (hm.hungry) { yield* this.porridge(hm); continue; }
      if (hm.kingT > 8 && !this.known) { this.known = 1; yield* this.lostKing(hm); continue; }
      if (hm.missed) { const f = hm.missed; hm.missed = null; yield* this.missing(hm, f); continue; }
      if (hm.nose > 0.5) { yield* this.follow(hm); continue; }
      if (!hm.fanOn && hm.fanOff > 7) { yield* this.fanFix(hm); continue; }
      const k = this.n++ % 5; if (k === 2) yield* this.steam(hm); else if (k === 4) yield* this.rest(hm); else yield* this.sort(hm, k % 2);
    }
  }
  // 站在桌子旁邊挑桂花
  *sort(hm, s) { yield* this.go(4.6 + (s ? 0.5 : -0.4), s ? 9.42 : 7.56); yield* this.turn(s ? -Math.PI / 2 : Math.PI / 2); yield* this.wait(9 + Math.random() * 3, (dt, t) => { if (this.brk(hm)) return false; if (t % 4.4 < 0.9) { hm.deep = 0.3; this.feel('happy', 'sniffup'); } else this.feel('smile', 'sortf'); }); }
  // 掀蒸籠：滿屋子蒸氣
  *steam(hm) { yield* this.go(4.15, 6.3); if (this.brk(hm)) return; yield* this.go(6.15, 3.55); yield* this.go(6.35, 2.55); yield* this.turn(0); this.talk(pick(['我看看熟了沒～', '桂花糕來囉～']), 1.8); yield* this.wait(1.0, () => this.feel('happy', 'hold')); hm.steam = 6.5; SFX.noise(1.4, { vol: 0.12, freq: 1400 }); yield* this.wait(5.2, () => this.feel('happy', 'liftlid')); this.talk(pick(['再蒸五分鐘。', '嗯～就是這個味道。']), 1.8); yield* this.wait(1.0, () => this.feel('smile', 'nod')); if (this.brk(hm)) return; yield* this.go(6.1, 3.6); yield* this.go(4.15, 6.4); }
  // 去藤椅上躺一下
  *rest(hm) { yield* this.go(3.5, 9.9); yield* this.sit(hm.chair); yield* this.wait(9, (dt, t) => { if (this.brk(hm)) return false; if (t % 5 < 1) hm.deep = 0.3; this.feel(t % 5 < 1 ? 'smile' : 'calm', t % 7 > 4.6 ? 'sipback' : 'recline'); }); yield* this.rise(); }
  *fanFix(hm) { if (this.sitK > 0) yield* this.rise(); this.setEmote('q', 1); this.talk(pick(['唉唷，怎麼這麼熱？', '電風扇又停了啊？']), 1.9); yield* this.wait(1.2, () => this.feel('worry', 'fanself')); yield* this.go(6.95, 8.95, 1.05); yield* this.turn(-0.15); yield* this.wait(1.1, () => this.feel('calm', 'hold')); if (!hm.fanOn) { hm.fanOn = 1; hm.fanOff = 0; SFX.play('light'); } this.talk('好，舒服多了。', 1.5); yield* this.wait(0.8, () => this.feel('smile', 'nod')); }
  // 聞到了：一路聞過去
  *follow(hm) {
    if (this.sitK > 0) yield* this.rise(); this.setEmote('q', 1.2); SFX.play('q'); this.talk(pick(['咦？有小魚乾的味道……', '這個味道……有貓喔？']), 1.9); yield* this.wait(1.3, () => this.feel('doubt', 'sniffup'));
    for (let i = 0; i < 4; i++) {
      const s = hm.smellAt || [this.x / TS, this.y / TS], p = this.clampPt(s[0] * TS, s[1] * TS, hm), dx = p[0] - this.x, dz = p[1] - this.y, d = Math.hypot(dx, dz) || 1, m = Math.min(d, 3.2 * TS); if (d > 6) { const q = this.clampPt(this.x + dx / d * m, this.y + dz / d * m, hm); yield* this.go(q[0] / TS, q[1] / TS, 1.12); } let hit = 0;
      yield* this.wait(1.0, dt => { this.sweep(dt, Math.atan2(dz, dx), 0.5, 2); this.feel('doubt', 'sniffup'); if (hm.gqClose() < 1.25 && !hm.gqMask() && !hm.cat.top && !hm.cat.und) { hit = 1; return false; } }); if (hit) { this.found(hm); return; } if (hm.nose < 0.18) break;
    }
    if (hm.osm > 0 && hm.gqClose() < 2.4) { this.talk('嗯～原來是桂花，好香。', 1.9); yield* this.wait(1.3, () => this.feel('love', 'cheeks')); } else { this.talk(pick(['……飄走了。', '鼻子老囉。']), 1.7); yield* this.wait(1.0, () => this.feel('smile', 'shrug')); } hm.nose = 0;
  }
  found(hm) { const c = hm.cat; this.lastSeen = [c.x, c.y]; this.susp = 0.72; this.ang = Math.atan2(c.y - this.y, c.x - this.x); this.setEmote('ex', 1.2); SFX.play('ex'); this.talk('就在這裡！', 1.6); this.spot(hm); }
  // 百年丹桂的味道跑出來了：順著味道找
  *lostKing(hm) {
    if (this.sitK > 0) yield* this.rise(); this.setEmote('ex', 1.4); SFX.play('ex'); this.talk('……百年丹桂的味道，怎麼跑出來了？', 2.3); yield* this.wait(1.7, () => this.feel('shock', 'sniffup')); if (!hm.tips.kg) { hm.tips.kg = 1; UI.toast('這枝花太香了！貼著曬桂花的架子走，或是躲在她的下風處', 3600); } hm.hunt = 1; let k = 0;
    for (let i = 0; i < 12 && hm.kingOn; i++) {
      let s = null, bd = 3.4; for (const q of hm.smell) if (q.k === 2) { const d = Math.hypot(q.x - this.x / TS, q.z - this.y / TS); if (d < bd) { bd = d; s = q; } } let hit = 0;
      if (s) { k = 0; const p = this.clampPt(s.x0 * TS, s.z0 * TS, hm), dx = p[0] - this.x, dz = p[1] - this.y, d = Math.hypot(dx, dz) || 1, m = Math.min(d, 2.6 * TS); if (d > 5) { const q = this.clampPt(this.x + dx / d * m, this.y + dz / d * m, hm); yield* this.go(q[0] / TS, q[1] / TS, 1.05); } if (i % 3 === 1) this.talk(pick(['在這邊！', '往這邊去了……', '好香、好香……']), 1.5); }
      else { const W = [[4.15, 6.4], [4.2, 10.3], [5.6, 10.0], [3.1, 8.0]][k++ % 4]; yield* this.go(W[0], W[1], 1.0); }
      const a = this.ang; yield* this.wait(1.15, dt => { this.sweep(dt, a, 0.9, 1.8); this.feel('doubt', 'sniffup'); if (hm.gqClose() < 1.2 && !hm.gqNear() && !hm.cat.top && !hm.cat.und) { hit = 1; return false; } }); if (hit) { this.found(hm); hm.hunt = 0; return; }
    }
    hm.hunt = 0; this.talk('……算了，香味到處都是，找不到啦。', 2.3); yield* this.wait(1.5, () => this.feel('laugh', 'shrug')); hm.gave = 1;
  }
  // 桂圓喊餓：去煮粥，背對著大家，滿屋子蒸氣
  *porridge(hm) { hm.hungry = 0; if (this.sitK > 0) yield* this.rise(); this.busy = 1; this.talk('好好好，桂圓肚子餓了是不是？', 2.2); yield* this.wait(1.1, () => this.feel('laugh', 'clap')); if (this.y / TS > 5.4) yield* this.go(4.15, 6.3, 1.15); yield* this.go(6.1, 3.7, 1.15); yield* this.go(6.35, 2.55, 1.1); yield* this.turn(0); this.talk('阿嬤煮桂圓粥給你吃喔～', 2.2); hm.cook = 15; yield* this.wait(15, dt => { hm.cook = Math.max(0.01, hm.cook - dt); hm.steam = Math.max(hm.steam, 1.2); this.half = 0.4; this.feel('happy', 'stir'); if (Math.floor(this.t * 1.1) !== Math.floor((this.t - dt) * 1.1)) SFX.noise(0.12, { vol: 0.05, freq: 900 }); }); hm.cook = 0; this.half = this.half0; this.busy = 0; this.talk('來，慢慢吃，燙喔。', 1.9); yield* this.wait(1.2, () => this.feel('tender', 'nod')); }
}
Object.assign(MsHome.prototype, {
  // 風：電風扇左右擺；裡面的灶腳沒有風
  gqWind(X, Z) { const t = this.t, b = [Math.sin(t * 0.7 + Z) * 0.09, Math.cos(t * 0.53 + X) * 0.09]; if (!(this.fanV > 0.02) || Z < 5.45) return b; const dx = X - GQ.fan.x, dz = Z - GQ.fan.z, d = Math.hypot(dx, dz) || 0.01, off = Math.abs(wrapA(Math.atan2(dz, dx) - this.fanA)), k = 2.5 * this.fanV * Math.exp(-d / 7) * Math.max(0.16, 1 - off / 0.95); return [Math.cos(this.fanA) * k + b[0], Math.sin(this.fanA) * k + b[1]]; },
  gqClose() { const k = this.gui; return Math.hypot(this.cat.x - k.x, this.cat.y - k.y) / TS; },
  gqMask() { return this.osm > 0 && !this.kingOn; },
  gqNear() { const X = this.cat.x / TS, Z = this.cat.y / TS; return GQ.racks.some(([x, z]) => Math.hypot(X - x, Z - z) < 1.3) || Math.hypot(X - GQ.heap.x, Z - GQ.heap.z) < 1.35; },
});

msShop('gui', {
  name: '香花行「桂香」', motto: '花是要用聞的', W: 8.4, L: 13.4, gate: { x: 1.35, z: 12.92 }, panel: ['#a8683a', '#6e4022', '#3a2010'],
  hello: hm => (hm.MS.got ? '整間店都是桂花的味道。……桂圓又胖了一點' : '好香！桂嬸眼睛不好，鼻子可厲害了：小魚乾的味道飄到她那邊，就知道有貓。看看風往哪裡吹……'),
  rooms: [{ id: 'kit', name: '灶腳', z0: 0, z1: 5.4 }, { id: 'shop', name: '桂香', z0: 5.4, z1: 13.4 }], walls: [{ z: 5.4, d0: 3.5, d1: 4.8 }], shots: { shop: { x: 4.2, z0: 11.2 }, kit: { x: 4.2, z0: 4.2 } },
  stuff: hm => [
    { id: 'gtab', model: { k: 'wtable', x: GQ.table.x, z: GQ.table.z }, name: '挑花桌', x0: 3.4, z0: 8.05, x1: 6.2, z1: 8.95, y0: 0.72, y1: 0.86, top: 1, legs: [[3.52, 8.17, 0.06, 0.06], [6.08, 8.17, 0.06, 0.06], [3.52, 8.83, 0.06, 0.06], [6.08, 8.83, 0.06, 0.06]], hide: { cz: 8.5, back: 1.3, spots: [4.2, 5.4] } },
    { id: 'fan', nodraw: 1, name: '電風扇', x0: 7.42, z0: 8.52, x1: 7.9, z1: 8.98, y0: 0, y1: 1.4, vis: [] }, { id: 'chair', model: { k: 'rattan', x: GQ_CH.x, z: GQ_CH.z, r: Math.PI / 2 }, name: '藤椅', x0: 0.57, z0: 10.62, x1: 2.67, z1: 11.78, y0: 0, y1: 0.41, top: 1, plat: { x0: 1.17, x1: 2.17, z0: 10.76, z1: 11.64 } },
    ...GQ.racks.map(([x, z], i) => ({ id: 'rk' + i, model: { k: 'gsieve', x, z, r: i ? 0 : 0 }, name: '曬桂花的架子', x0: x - 0.84, z0: z - 0.44, x1: x + 0.84, z1: z + 0.44, y0: 0.36, y1: 1.36, vis: [[x - 0.62, 0.36, z - 0.4, x + 0.62, 1.36, z + 0.4]] })),
    // 灶腳
    { id: 'tree', model: { k: 'gtree', x: GQ.tree.x, z: GQ.tree.z }, name: '百年丹桂', x0: 3.58, z0: 0.62, x1: 4.72, z1: 1.76, y0: 0, y1: 0.62, vis: [] }, { id: 'tcr', model: { k: 'wcrate', x: 5.36, z: 1.42 }, name: '茶箱', x0: 4.91, z0: 1.12, x1: 5.81, z1: 1.72, y0: 0, y1: 0.56, top: 1 },
    { id: 'stove', model: { k: 'gsteam', x: GQ.stove.x, z: GQ.stove.z, r: -Math.PI / 2 }, name: '灶', x0: 6.72, z0: 1.62, x1: 7.8, z1: 3.08, y0: 0, y1: 1.65 }, { id: 'jars', model: { k: 'gjars', x: 1.35, z: 0.42 }, name: '花茶櫃', x0: 0.37, z0: 0.16, x1: 2.33, z1: 0.66, y0: 0, y1: 1.82 }, { id: 'bask', model: { k: 'basket', x: 0.85, z: 3.4 }, name: '竹籃', x0: 0.4, z0: 3.05, x1: 1.31, z1: 3.77, y0: 0, y1: 0.48, top: 1 },
  ],
  flowers: hm => [
    { id: 'king', king: 1, re: -1, t: 'dangui', x: GQ.tree.x + 0.56, z: GQ.tree.z + 0.2, h: 1.16, vase: 'none', reach: 0.72, r: 1.05, fresh: 1.5, mk: 0.9 },
    { id: 'gu1', on: 'gtab', t: 'jasmine', x: 3.8, z: 8.38, h: 0.86, vase: 'white', sx: 3.8, sz: 7.5, fresh: 1.4 }, { id: 'gu2', t: 'magnolia', x: 7.75, z: 4.6, h: 0, vase: 'pot', sx: 7.0, sz: 4.4, fresh: 1.4 }, { id: 'gu3', t: 'osmanthus', x: 7.8, z: 12.7, h: 0, vase: 'pot', sx: 7.1, sz: 12.3, fresh: 1.4 },
  ],
  toys: hm => [{ id: 'tin', on: 'gtab', x: 5.8, z: 8.4, h: 0.86, reach: 0.4, word: '匡！', r: 9, art: 'teatin', snd: 'metal', say: '我的茶葉罐！' }, { id: 'cake', on: 'gtab', x: 4.95, z: 8.72, h: 0.86, reach: 0.4, word: '啪！', r: 7, art: 'gcakes', snd: 'soft', say: '唉唷，我的桂花糕！' }],
  mems: hm => [
    { id: 'recipe', x: 2.9, z: 0.55, h: 0, r: 0.8, title: '桂花糕的食譜', text: ['第一行寫著：「糖放一半，他血糖高。」', '他走了以後，她還是只放一半的糖。', '客人都說，好像少了什麼，又好像剛剛好。'], draw: gqRecipe },
    { id: 'bowl', x: 0.72, z: 9.15, h: 0, r: 0.8, title: '最小的那個碗', text: ['撿到桂圓的那天，牠瘦得只剩骨頭。', '她煮了一鍋桂圓粥，牠一口氣吃了三碗。', '……後來就再也沒有停過。'], draw: gqBowl },
  ],
  init(hm) {
    hm.nose = 0; hm.smell = []; hm.smT = 0; hm.osm = 0; hm.steam = 0; hm.deep = 0; hm.fanOn = 1; hm.fanV = 1; hm.fanOff = 0; hm.fanA = Math.PI; hm.hunt = 0; hm.cook = 0; hm.hungry = 0; hm.loud = 0.7; hm.fallP = [];
    const C = GQ_CH; hm.chair = { x: C.x - 0.09, z: C.z, fx: C.fx, fz: C.fz, eye: 1.2, ez: C.z, h: 0.41, sit: 0.36, fz2: C.z - 0.1, lie: 1, psi: 0, hx: -0.12, hy: 1.42, dur: 1.15, via: { x: C.fx - 0.09, z: C.z - 0.64, h: 0.36, d: 0.34 } }; hm.pal.put(3.7, 12.75, 0, 'left'); hm.gui = new GuiAtShop(hm); hm.folk.push(hm.gui);
  },
  tick(hm, dt) {
    const c = hm.cat, k = hm.gui, X = c.x / TS, Z = c.y / TS, T = hm.t; hm.fanV += ((hm.fanOn ? 1 : 0) - hm.fanV) * Math.min(1, dt * 1.6); hm.fanA = Math.PI + 0.1 + Math.sin(T * 0.55) * 0.75; if (!hm.fanOn) hm.fanOff += dt; if (hm.deep > 0) hm.deep -= dt; if (hm.steam > 0) hm.steam = Math.max(0, hm.steam - dt);
    if (hm.osm > 0 && !hm.rollT) { hm.osm = Math.max(0, hm.osm - dt * (c.running && c.moving ? 1.8 : 1)); hm.fpT = (hm.fpT || 0) - dt; if (hm.fpT <= 0 && c.moving) { hm.fpT = 0.5; hm.fallP.push([X, Z, Math.random() * 6]); if (hm.fallP.length > 26) hm.fallP.shift(); } if (hm.osm <= 0) { UI.toast('桂花都掉光了，又是小魚乾的味道了', 2400); SFX.play('petal'); } }
    // 在桂花堆裡打滾
    if (hm.rollT) { hm.rollT -= dt; const u = 3.1 - hm.rollT; if (Math.floor(u * 7) !== Math.floor((u - dt) * 7)) { hm.fx.text(c.x + (Math.random() - 0.5) * 16, c.y - 4 - Math.random() * 8, '✿', ['#ffb03a', '#ffd98a', '#ff9a2c'][Math.floor(Math.random() * 3)], 0.8, 0.3); SFX.play('petal'); } if (hm.rollT <= 0) { hm.rollT = 0; hm.osm = 34; c.play = null; hm.smell = hm.smell.filter(q => q.k === 2); SFX.play('heart'); UI.toast('全身都是桂花香！她聞不出來了（跑太快會掉）', 2800); } }
    // 味道：一小朵一小朵飄出去
    hm.smT -= dt; if (hm.smT <= 0 && !hm.tr) { const kg = hm.kingOn, near = kg && hm.gqNear(); hm.smT = kg ? 0.17 : 0.24; const kd = kg ? (near ? 1 : 2) : hm.osm > 0 || hm.rollT ? 1 : 0; hm.smell.push({ x: X + (Math.random() - 0.5) * 0.24, z: Z + (Math.random() - 0.5) * 0.2, x0: X, z0: Z, y: 0.35 + (c.h || 0), t: 0, l: kg ? 4.4 : 4.0, k: kd, vx: 0, vz: 0, s: Math.random() * 6 }); if (hm.smell.length > 34) hm.smell.shift(); }
    let q0 = 0, best = null; const kx = k.x / TS, kz = k.y / TS, R = hm.deep > 0 ? 1.7 : 1.1, close = Math.hypot(X - kx, Z - kz); for (const q of hm.smell) { q.t += dt; const w = hm.gqWind(q.x, q.z), a = Math.min(1, dt * 3.4); q.vx += (w[0] - q.vx) * a; q.vz += (w[1] - q.vz) * a; q.x += q.vx * dt; if (!(Math.abs(q.z + q.vz * dt - 5.4) < 0.2 && (q.x < 3.5 || q.x > 4.8))) q.z += q.vz * dt; q.x = clamp(q.x, 0.2, hm.W - 0.2); if (q.k === 1) continue; const d = Math.hypot(q.x - kx, (q.z - kz) * 1.1); if (d < R && hm.steam <= 0) { const v = (1 - q.t / q.l) * (1 - d / R * 0.6); q0 += v * (q.k === 2 ? 1.5 : 1); if (!best || v > best[1]) best = [q, v]; } } if (close < 1.35 && hm.steam <= 0 && (hm.kingOn ? !hm.gqNear() : !(hm.osm > 0 || hm.rollT))) { q0 += 1.35 - close; if (!best) best = [{ x0: X, z0: Z }, 0]; } hm.smell = hm.smell.filter(q => q.t < q.l);
    if (k.state === 'alert') hm.nose = 1; else { hm.nose = clamp(hm.nose + (q0 > 0 ? Math.min(0.7, q0 * 0.42) : -0.16) * dt, 0, 1); if (best) hm.smellAt = [best[0].x0, best[0].z0]; if (hm.nose >= 1 && k.active() && !hm.hunt && !k.busy) { hm.smellAt = [X, Z]; if (!c.und) k.found(hm); else { hm.nose = 0.6; k.goSee(c.x, c.y, 1.15); } } }
  },
  onKing(hm, f) { hm.osm = 0; hm.fx.text(c0x(hm), hm.cat.y - 18, '好香！', '#ffb03a', 1.2, 0.8); },
  spots: hm => { const L = []; if (!hm.rollT && !hm.kingOn) L.push({ kind: 'roll', label: '打滾', x: GQ.heap.x, z: GQ.heap.z, h: 0, r: 1.0, mk: 0.6 }); L.push({ kind: 'fan', label: hm.fanOn ? '關風扇' : '開風扇', x: GQ.fan.x - 0.1, z: GQ.fan.z + 0.3, h: 0, r: 0.85 }); return L; },
  use(hm, k, o) {
    const c = hm.cat; if (k === 'roll') { c.x = GQ.heap.x * TS; c.y = (GQ.heap.z + 0.12) * TS; c.moving = c.running = false; c.pose = null; c.play = { clip: 'roll', k: 1.35 }; hm.rollT = 3.1; hm.pawT = 3.1; CATV.purrOnce(0.6, 1.6); SFX.play('petal'); return; }
    if (k === 'fan') { hm.fanOn = hm.fanOn ? 0 : 1; hm.fanOff = 0; hm.pawT = 0.4; c.play = { n: 'reach', o: { ay: 6, cam: 0 }, k: 1.8, psi: -0.3 }; SFX.play('light'); hm.fx.text(c.x, c.y - 10, hm.fanOn ? '喀' : '喀……', '#ffd25a', 1.0, 0.7); if (!hm.fanOn && !hm.tips.fan) { hm.tips.fan = 1; UI.toast('風停了。味道就留在身邊……不過她等一下會嫌熱', 2800); } }
  },
  tips: hm => ['（看小魚往哪裡飄。風從右邊吹過來，走左邊就不會飄到阿嬤那邊。）', '（去桂花堆滾一滾。阿嬤最喜歡那個味道。）', '（那棵樹旁邊有茶箱，踩上去剛剛好。）', '（百年丹桂超～香。貼著曬花的架子走，阿嬤就分不出來。）', '（我肚子餓了。……我是說，你要我肚子餓嗎？）'],
  helpNo: hm => hm.cook > 0 || hm.hungry || hm.gui.state !== 'live',
  *help(hm, P) { P.say('喵～～～（肚子餓～）', 2.2); yield* P.hold(0.5); yield* P.walk([[3.8, 11.4], [3.9, 10.2]], 38); P.act('sit', { cam: 0.6, mo: 0.6, np: 1.2 }, -1.2, 1.6); CATV.say('mew', { vol: 0.7 }); P.say('喵嗷～～！（要昏倒了～）', 2.2); hm.hungry = 1; hm.hunt = 0; const k = hm.gui; if (k.state === 'live') { k.busy = 0; k.cut((function* () { yield* k.porridge(hm); })()); hm.hungry = 0; } yield* P.hold(1.2); yield* P.walk([[4.15, 6.4], [4.15, 4.7], [6.1, 4.1]], 40); P.oc.dir = 'right'; P.home = p => { p.oc.play = { n: 'sit', o: { np: 1.15, eo: 1.05, cam: 0.2, look: 0.5, tb: 0.4, mo: Math.max(0, Math.sin(p.t * 1.2)) * 0.2 }, psi: 0.35, k: 1.2 }; }; },
  song: hm => (hm.hunt ? 'rush' : 'msgui'),
  visit: ['美玲啊～妳家那隻，昨天來聞花香喔？', ['桂嬸？！牠、牠是不是……', 1, 'shock mouth'], '我早上一聞就知道！地上一排桂花，從我家一路掉到妳家門口，笑死我了。', '百年丹桂是我阿嬤的阿嬤種的。花開得少，香得久。', ['這麼珍貴……我馬上還您！', 1, 'worry please'], '還什麼還，花就是要給人聞的。放妳這裡，整條巷子都香！', '喔對了，叫牠下次走正門。我多煮一碗粥。'],
});
const c0x = hm => hm.cat.x;
MUSIC.M.msgui = { bpm: 92, ch: [[53, 57, 60, 65], [50, 53, 57, 62], [55, 58, 62, 65], [48, 55, 58, 64]], sc: [72, 74, 77, 79, 81, 84], d: 0.5, w: 'triangle', v: 0.036, pad: 0.014 };

// ---------- 牆、地板、燈光、味道 ----------
{
  // 花磚：一格一格的老瓷磚
  const maj = (g, x, y, s, k) => { g.fillStyle = ['#f6ecd2', '#e9f0dc', '#f8e4d4'][k % 3]; g.fillRect(x, y, s, s); g.strokeStyle = 'rgba(120,80,50,0.35)'; g.lineWidth = 0.012; g.strokeRect(x, y, s, s); g.save(); g.translate(x + s / 2, y + s / 2); const C = [['#d8503a', '#4a8a5a'], ['#3f7ab0', '#e0a03a'], ['#c8486a', '#5a9a6a']][k % 3]; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = C[1]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.12, -s * 0.34, s * 0.4, -s * 0.4); g.quadraticCurveTo(s * 0.34, -s * 0.12, 0, 0); g.fill(); g.fillStyle = C[0]; g.beginPath(); g.ellipse(s * 0.2, 0, s * 0.13, s * 0.085, 0, 0, 7); g.fill(); } g.fillStyle = '#ffdc7a'; g.beginPath(); g.arc(0, 0, s * 0.075, 0, 7); g.fill(); g.restore(); };
  const wall = (g, w, h, seed) => { HMP.plaster(g, w, h, { seed, base: '#f0dcb0' }); g.fillStyle = '#a85a3a'; g.fillRect(0, h - 1.02, w, 0.07); const s = 0.42; for (let i = 0; i * s < w; i++) for (let j = 0; j < 2; j++) maj(g, i * s, h - 0.95 + j * s, s, (i + j * 2 + seed) % 3); HMP.skirt(g, w, h, '#8a4a30', 0.11); };
  const brick = (g, w, h, seed) => { const R = rng(seed); g.fillStyle = '#c9a287'; g.fillRect(0, 0, w, h); for (let j = 0, y = h; y > 0.9; j++, y -= 0.13) for (let x = -(j % 2) * 0.17; x < w; x += 0.34) { g.fillStyle = shade('#b5654a', (R() - 0.5) * 0.24); g.fillRect(x + 0.012, y - 0.118, 0.316, 0.106); } g.fillStyle = '#efe0c4'; g.fillRect(0, 0, w, 0.92); g.fillStyle = 'rgba(110,60,40,0.4)'; g.fillRect(0, 0.92, w, 0.03); };
  const quarry = (g, w, h, seed, cols) => { const R = rng(seed), s = 0.6; g.fillStyle = '#6a3a2a'; g.fillRect(0, 0, w, h); for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w + s; i++) { g.fillStyle = shade(cols[Math.floor(R() * cols.length)], (R() - 0.5) * 0.1); g.fillRect(i * s - (j % 2) * s / 2 + 0.014, j * s + 0.014, s - 0.028, s - 0.028); g.fillStyle = 'rgba(255,230,190,0.07)'; g.fillRect(i * s - (j % 2) * s / 2 + 0.03, j * s + 0.03, s - 0.06, 0.05); } };
  const strings = (g, x, y, n, seed) => { const R = rng(seed); g.strokeStyle = '#8a6a44'; g.lineWidth = 0.016; g.beginPath(); g.moveTo(x, y); g.lineTo(x + n * 0.3, y); g.stroke(); for (let i = 0; i < n; i++) { const X = x + (i + 0.5) * 0.3, im = ctSprig(['osmanthus', 'jasmine', 'magnolia', 'lavender'][Math.floor(R() * 4)]), z = 0.62; g.save(); g.translate(X, y + 0.3); g.rotate(Math.PI + (R() - 0.5) * 0.2); g.drawImage(im, -z * im.width / im.height / 2, -z / 2, z * im.width / im.height, z); g.restore(); } };
  MSHOP.gui.art = {
    front: '#c9824a', gateCol: '#8a4a30', fk: 130,
    floor: [(g, w, h) => { quarry(g, w, h, 6, ['#9a8f86', '#8d8279', '#a59a90']); HMP.mat(g, 7.0, 3.95, 1.3, 0.5, '灶腳'); }, (g, w, h) => { quarry(g, w, h, 9, ['#c0694a', '#b45e42', '#cb7654', '#a9563c']); HMP.rug(g, GQ.table.x, GQ.table.z - 5.4, 4.3, 2.5, { a: '#e0a24a', b: '#fff2d0', c: '#a8503a', seed: 12, round: 1 }); HMP.mat(g, 1.35, 7.36, 1.1, 0.42, '桂香'); const R = rng(3); for (let i = 0; i < 120; i++) { const x = 1.2 + R() * 6.8, y = 1.2 + R() * 6.4; g.fillStyle = ['#ffb03a', '#ffd98a', '#ff9a2c'][i % 3]; g.beginPath(); g.arc(x, y, 0.02 + R() * 0.012, 0, 7); g.fill(); } }],
    wall: [
      (g, w, h) => { brick(g, w, h, 5); HMP.window(g, 5.5, 0.5, 1.2, 1.05, { seed: 4, moon: [0.4, 0.4, 0.2], fr: '#6a4028' }); HMP.shelf(g, 2.75, 1.05, 0.9); strings(g, 3.2, 0.42, 5, 7); g.save(); g.translate(3.0, 1.55); g.fillStyle = '#fff6dc'; g.fillRect(-0.24, -0.18, 0.42, 0.5); g.strokeStyle = '#8a5a34'; g.lineWidth = 0.012; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-0.19, -0.1 + i * 0.09); g.lineTo(0.12, -0.1 + i * 0.09); g.stroke(); } g.restore(); },
      (g, w, h) => { wall(g, w, h, 6); strings(g, 0.35, 0.5, 9, 3); strings(g, 5.2, 0.5, 10, 11); g.save(); g.translate(4.15, 0.36); g.fillStyle = '#7a2f22'; g.fillRect(-1.0, -0.22, 2.0, 0.46); g.strokeStyle = '#e8bc52'; g.lineWidth = 0.03; g.strokeRect(-0.96, -0.18, 1.92, 0.38); msFont(g, 0.32); g.fillStyle = '#ffe09a'; g.fillText('桂香', 0, 0.02); g.restore(); HMP.frame(g, 1.5, 1.22, 0.8, 0.62, (q, a, b) => HMP.sketch(q, a, b, 'fruit'), { col: '#8a5a34' }); HMP.frame(g, 6.3, 1.18, 0.66, 0.74, (q, a, b) => HMP.sketch(q, a, b, 'wedding'), { col: '#8a5a34' }); },
    ],
    side: [(g, w, h) => { brick(g, w, h, 15); }, (g, w, h) => { wall(g, w, h, 16); HMP.window(g, 1.2, 0.5, 1.4, 1.1, { seed: 9, moon: [0.6, 0.3, 0.12], fr: '#6a4028' }); HMP.curtain(g, 1.2, 0.5, 1.4, 1.15, { col: '#ffc46a', dots: '#fff4d8', open: 0.26 }); strings(g, 4.2, 0.5, 8, 5); }],
    door(m, D, z, d0, d1) { const f = { img: paintFlat('#7a4028') }; for (const [a, b] of [[d0 - 0.08, d0 + 0.05], [d1 - 0.05, d1 + 0.08]]) m.box(a, 0, z - 0.12, b, HM_DOOR, z + 0.12, { front: f, left: f, right: f }); m.box(d0 - 0.1, HM_DOOR - 0.06, z - 0.13, d1 + 0.1, HM_DOOR + 0.1, z + 0.13, { front: f, left: f, right: f, top: f }); const c = { img: paintFlat('#3f5f9a') }; for (let i = 0; i < 4; i++) { const x = d0 + 0.06 + i * (d1 - d0 - 0.12) / 4; m.box(x + 0.01, HM_DOOR - 0.52, z + 0.02, x + (d1 - d0 - 0.12) / 4 - 0.01, HM_DOOR - 0.06, z + 0.04, { front: c, back: c }); } },
    yard(g, w, h) { jiRoad(g, w, h, 19, 2); const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(40,20,14,0.2)'); q.addColorStop(1, 'rgba(18,8,12,0.95)'); g.fillStyle = q; g.fillRect(0, 0, w, h); },
  };
  const FL = { fish(g, s) { g.beginPath(); g.ellipse(0, 0, s, s * 0.52, 0, 0, 7); g.moveTo(-s * 0.8, 0); g.lineTo(-s * 1.7, -s * 0.55); g.lineTo(-s * 1.7, s * 0.55); g.closePath(); g.fill(); }, osm(g, s) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.ellipse(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.5, s * 0.36, a, 0, 7); g.fill(); } } };
  msArt('gui', {
    env: hm => ({ clear: [0.05, 0.03, 0.02], amb: [0.23, 0.18, 0.15], sky: [0.06, 0.05, 0.05], sunCol: [0.26, 0.2, 0.18], mist: [0.36, 0.22, 0.12, 0.06], rim: [1, 0.84, 0.6, 0.7] }),
    light(hm, st, F, L) {
      const zc = R3.cam.z, t = hm.t; if (zc > 4.6) { L.push({ x: 4.6, y: 2.4, z: 8.7, r: 4.6, c: [1.15, 0.8, 0.46], pri: 5 }, { x: 1.6, y: 2.0, z: 11.4, r: 3.0, c: [0.7, 0.46, 0.28], pri: 3 }, { x: 6.8, y: 2.0, z: 11.2, r: 3.0, c: [0.86, 0.58, 0.26], pri: 4 }, { x: 7.3, y: 2.0, z: 6.9, r: 2.8, c: [0.6, 0.42, 0.24], pri: 2 }); groundQuad(F.decalGlow, 4.6, 8.9, 4.4, 3.0, 0, [1, 0.78, 0.44, 0.15], 0.02); }
      if (zc < 10.5) { L.push({ x: 4.3, y: 2.3, z: 1.9, r: 3.6, c: [0.95, 0.66, 0.36], pri: 5 }, { x: 6.9, y: 0.7, z: 2.9, r: 2.4, c: [1.0 + 0.2 * Math.sin(t * 9), 0.5, 0.2], pri: 4 }, { x: 1.6, y: 2.0, z: 1.9, r: 2.8, c: [0.5, 0.38, 0.28], pri: 2 }); groundQuad(F.decalGlow, GQ.tree.x, GQ.tree.z + 0.6, 2.4, 2.4, 0, [1, 0.7, 0.36, 0.2], 0.03); }
    },
    draw(hm, st, F, L, vis) {
      const cp = Math.cos(R3.pitch), t = hm.t; if (MDL.has('gheap') && vis(GQ.heap.z)) F.lit.push({ mesh: hideMesh('gheap', PROP_S.gheap, 0), img: MDL.img.gheap, sh: true, o: { off: [GQ.heap.x, 0, GQ.heap.z], minLight: [0.12, 0.1, 0.08] } });
      if (MDL.has('efan') && vis((hm.gfan || GQ.fan).z)) { const r = Math.round((Math.PI / 2 - hm.fanA) * 24 / TAU) / 24 * TAU; F.lit.push({ mesh: hideMesh('efan', PROP_S.efan, r), img: MDL.img.efan, sh: true, o: { off: [(hm.gfan || GQ.fan).x, 0, (hm.gfan || GQ.fan).z], fat: 0.01 } }); shadowAt(F, (hm.gfan || GQ.fan).x * TS, (hm.gfan || GQ.fan).z * TS, 0.6, 0.3); { const G = hm.gfan || GQ.fan, i = Math.floor(t * 22 * hm.fanV) % 6, q = Object.assign({}, hmFan(i)), u = Math.abs(Math.sin(hm.fanA)); q.w *= 0.24 + 0.76 * u; pushSprite(F.sprites, q, (G.x + Math.cos(hm.fanA) * 0.13) * TS, (G.z + 0.05 + Math.sin(hm.fanA) * 0.12) * TS, { lift: 0.62 * cp, minLight: [0.45, 0.45, 0.48] }); } if (hm.fanV > 0.1 && !hm.gfan) for (let i = 0; i < 7; i++) { const u = (t * 0.5 + i / 7) % 1, a = hm.fanA + (i % 3 - 1) * 0.22, d = 0.5 + u * 4.6; glowQuad(F.soft, (hm.gfan || GQ.fan).x + Math.cos(a) * d, 0.95 - u * 0.5, (hm.gfan || GQ.fan).z + Math.sin(a) * d, 0.05 + u * 0.05, [0.9, 0.97, 1, 0.3 * hm.fanV * Math.sin(u * Math.PI)]); } }
      if (hm.steam > 0 && vis(GQ.stove.z)) { const k = Math.min(1, hm.steam / 1.2); for (let i = 0; i < 16; i++) { const u = (t * 0.34 + i / 16) % 1, a = i * 2.4; glowQuad(F.soft, GQ.stove.x - 0.05 - u * 2.6 * (0.4 + 0.6 * Math.abs(Math.sin(a))), 1.7 + u * 0.9, GQ.stove.z + Math.cos(a) * u * 1.7, 0.3 + u * 0.75, [1, 0.98, 0.94, 0.26 * k * Math.sin(u * Math.PI)]); } }
      for (const p of hm.fallP) if (vis(p[1])) { groundQuad(F.flat, p[0], p[1], 0.07, 0.07, p[2], [1, 0.66, 0.2, 0.95], 0.02); groundQuad(F.flat, p[0] + 0.05, p[1] + 0.03, 0.05, 0.05, p[2] + 1, [1, 0.82, 0.44, 0.95], 0.021); }
      // 沾在身上的桂花
      if (hm.osm > 0 || hm.rollT && hm.rollT < 2) { const c = hm.cat, n = Math.ceil(clamp((hm.osm || 20) / 34, 0.2, 1) * 9), s = c.rig && c.rig.psi !== undefined ? Math.cos(c.rig.psi) : 1; for (let i = 0; i < n; i++) { const u = (i * 0.618) % 1 - 0.5, x = c.x / TS + u * 0.62 * (Math.abs(s) * 0.8 + 0.2), h = (c.h || 0) + (c.hop || 0) / TS * 1.1 + 0.3 + ((i * 0.37) % 1) * 0.17; glowQuad(F.glow, x, h, c.y / TS + 0.13, 0.045, [1, 0.72, 0.28, 0.95]); } }
    },
    overlay(hm, g, W, H) {
      if (hm.card) return; const lo = lowK(hm) > 0.5, k = hm.gui;
      // 飄在空中的味道：小魚＝貓味，小花＝桂花香，亮亮的大花＝百年丹桂
      g.save(); for (const q of hm.smell) { const [x, y] = GL3.project(q.x, q.y + q.t * 0.12, q.z); if (x < -20 || x > W + 20 || y < 60 || y > H) continue; const a = Math.sin(Math.min(1, q.t / 0.4) * 1.57) * clamp((q.l - q.t) / 1.1, 0, 1), s = (R3.ppu || 60) / 60 * (q.k === 2 ? 7.5 : q.k ? 4.6 : 6.6) * (0.8 + q.t * 0.12); g.save(); g.translate(x, y + Math.sin(q.t * 5 + q.s) * 3); g.rotate(q.k ? q.s + q.t : Math.atan2(q.vz * 0.7, q.vx || 0.01) + Math.sin(q.t * 9 + q.s) * 0.16); g.globalAlpha = a * (q.k === 1 ? 0.6 : 0.92); g.fillStyle = 'rgba(40,20,30,0.55)'; FL[q.k ? 'osm' : 'fish'](g, s * 1.26); g.fillStyle = q.k === 2 ? '#ff8a2a' : q.k ? '#ffc861' : '#bfe4ff'; FL[q.k ? 'osm' : 'fish'](g, s); if (q.k === 0) { g.fillStyle = '#2a2436'; g.beginPath(); g.arc(s * 0.5, -s * 0.1, s * 0.13, 0, 7); g.fill(); } g.restore(); } g.restore();
      if (lo) return; const x = W - 38, y = 100, e = hm.nose, t = hm.t, blk = hm.steam > 0, al = k.state === 'alert'; g.save(); g.translate(x, y); g.fillStyle = blk ? 'rgba(20,50,36,0.7)' : 'rgba(44,24,30,0.72)'; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 21.5, 0, 7); g.stroke(); if (e > 0.01) { g.strokeStyle = e > 0.5 ? '#ff5a4a' : e > 0.25 ? '#ffb04a' : '#ffe08a'; g.beginPath(); g.arc(0, 0, 21.5, -Math.PI / 2, -Math.PI / 2 + TAU * e); g.stroke(); }
      { const s = 1 + (e > 0.02 && !blk ? 0.08 * Math.sin(t * 12) : 0); g.scale(s, s); g.fillStyle = blk ? '#c8ffd8' : '#ffd9c0'; g.beginPath(); g.moveTo(-2, -12); g.quadraticCurveTo(-3, 0, -9, 5); g.quadraticCurveTo(-10, 11, -4, 10); g.quadraticCurveTo(0, 13, 4, 10); g.quadraticCurveTo(10, 11, 9, 5); g.quadraticCurveTo(3, 0, 2, -12); g.closePath(); g.fill(); g.fillStyle = '#7a3a34'; g.beginPath(); g.ellipse(-3.6, 7.6, 1.9, 1.3, 0, 0, 7); g.ellipse(3.6, 7.6, 1.9, 1.3, 0, 0, 7); g.fill(); } g.restore();
      CM.text(g, x - 4, y + 36, al ? '找到了！' : blk ? '蒸氣好濃' : hm.hunt ? '好香……' : e > 0.02 ? '有味道？' : '沒聞到', blk ? '#c8ffd8' : e > 0.02 ? '#ffb0a4' : '#ffe6cf', 13, 0.9);
      if (hm.osm > 0) { const X = x - 58; g.save(); g.translate(X, y); g.fillStyle = 'rgba(60,34,10,0.72)'; g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill(); g.strokeStyle = hm.osm < 6 && Math.sin(t * 10) > 0 ? '#ff6a4a' : '#ffc04a'; g.lineWidth = 3.4; g.beginPath(); g.arc(0, 0, 18, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(hm.osm / 34, 0, 1)); g.stroke(); g.fillStyle = '#ffb03a'; g.rotate(t * 0.6); FL.osm(g, 9.5); g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(0, 0, 2.6, 0, 7); g.fill(); g.restore(); CM.text(g, X, y + 32, '桂花香', '#ffe0a0', 12.5, 0.9); }
      if (hm.steam > 0) { const a = Math.min(1, hm.steam / 1.4) * 0.16; g.save(); g.fillStyle = `rgba(255,248,236,${a})`; g.fillRect(0, 0, W, H); g.restore(); }
    },
  });
}
// 桂花糕的食譜：手寫的紙、一塊糕
function gqRecipe(g, w, h, t) {
  g.fillStyle = CT.lg(g, 0, 0, 0, h, [[0, '#e8b878'], [1, '#b0703e']]); g.fillRect(0, 0, w, h); CT.glow(g, w * 0.5, h * 0.4, h * 0.9, '#fff0c0', 0.4); g.save(); g.translate(w * 0.42, h * 0.5); g.rotate(-0.05); g.fillStyle = 'rgba(60,30,16,0.3)'; g.fillRect(-w * 0.32 + 5, -h * 0.4 + 7, w * 0.62, h * 0.8); g.fillStyle = '#fff6dc'; g.fillRect(-w * 0.32, -h * 0.4, w * 0.62, h * 0.8); const L = ['桂花糕', '糖放一半，他血糖高', '糯米粉　三碗', '桂花　一大把', '蒸到隔壁來敲門']; g.textAlign = 'left'; g.textBaseline = 'middle'; L.forEach((s, i) => { const k = smooth(clamp((t - 0.2 - i * 0.22) / 0.3, 0, 1)); g.globalAlpha = k; g.fillStyle = i === 1 ? '#c8402f' : '#5a3a2a'; g.font = `${i ? 700 : 900} ${h * (i ? 0.075 : 0.11)}px ${i ? UI_FONT : BOLD_FONT}`; g.fillText(s, -w * 0.27, -h * 0.27 + i * h * 0.145); if (i === 1) { g.strokeStyle = '#c8402f'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w * 0.27, -h * 0.27 + h * 0.19); g.lineTo(w * 0.16, -h * 0.27 + h * 0.195); g.stroke(); } }); g.globalAlpha = 1; g.restore();
  g.save(); g.translate(w * 0.84, h * 0.76); const s = h * 0.17; g.fillStyle = '#ffe9a8'; g.strokeStyle = CT.ink; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-s, 0); g.lineTo(0, -s * 0.55); g.lineTo(s, 0); g.lineTo(0, s * 0.55); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f0c860'; g.beginPath(); g.moveTo(-s, 0); g.lineTo(0, s * 0.55); g.lineTo(0, s * 1.05); g.lineTo(-s, s * 0.5); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(s, 0); g.lineTo(0, s * 0.55); g.lineTo(0, s * 1.05); g.lineTo(s, s * 0.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff9a3a'; for (const [x, y] of [[-0.3, 0], [0.2, 0.1], [0.05, -0.25], [0.5, -0.02]]) { g.beginPath(); g.arc(x * s, y * s, s * 0.075, 0, 7); g.fill(); } g.restore();
}
// 瘦瘦的小桂圓和三個空碗
function gqBowl(g, w, h, t) {
  g.fillStyle = CT.lg(g, 0, 0, 0, h, [[0, '#6a4430'], [1, '#3a2218']]); g.fillRect(0, 0, w, h); CT.glow(g, w * 0.36, h * 0.5, h * 0.9, '#ffc070', 0.5); const y = h * 0.84; g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(w * 0.36, y + 6, h * 0.36, h * 0.05, 0, 0, 7); g.fill(); g.save(); const z = h * 0.86; g.drawImage(rvFace('gui', t % 3.2 < 0.2 ? 'happy' : 'open'), w * 0.36 - z / 2, y - z * 0.94, z, z); g.restore();
  for (let i = 0; i < 3; i++) { const k = smooth(clamp((t - 0.5 - i * 0.4) / 0.25, 0, 1)); if (k <= 0) continue; const X = w * 0.79, Y = y - i * h * 0.15, s = h * 0.13; g.save(); g.globalAlpha = k; g.translate(X + (i % 2 ? 4 : -3), Y - (1 - k) * 20); g.fillStyle = '#f6f0e2'; g.strokeStyle = CT.ink; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-s, -s * 0.5); g.quadraticCurveTo(-s * 0.75, s * 0.5, 0, s * 0.5); g.quadraticCurveTo(s * 0.75, s * 0.5, s, -s * 0.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d8c8b0'; g.beginPath(); g.ellipse(0, -s * 0.5, s, s * 0.24, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#c8503a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-s * 0.86, -s * 0.08); g.quadraticCurveTo(0, s * 0.12, s * 0.86, -s * 0.08); g.stroke(); g.restore(); }
}
