// ================= 第七名　劉師傅的五十年老花店「劉記」 =================
// 劉師傅一輩子閉著眼睛剪花：他看不到你，可是什麼都聽得到。鎮店花「十八學士」放在後面的天井。
//   ・剪刀喀嚓喀嚓的時候就走，剪刀停下來就不要動（他在聽）
//   ・老木頭地板會叫；草蓆、地毯、踏腳石不會；天井的碎石頭最吵。慢慢走（搖桿輕輕推）聲音很小
//   ・老鐘敲的時候，整間店只聽得到鐘。撥一下鐘擺，它會亂敲一通
//   ・花被叼走以後，他就不剪了。整間店安安靜靜的，要自己想辦法走出去
//   ・店貓剪刀可以躺在他的花上面，不讓他剪
const LQ = { seat: { x: 3.9, z: 7.62, fx: 3.9, fz: 7.2, eye: 1.45, ez: 7.7, h: 0.5, sit: 0.364, ang: Math.PI / 2, fz2: 7.3 }, clock: { x: 7.3, z: 6.75 }, jar: { x: 6.3, z: 2.5 } };
const LQ_STONE = [[4.3, 4.86], [5.0, 4.05], [4.25, 3.3], [4.45, 2.42]], LQ_MAT = [[0.5, 11.85, 2.3, 13.15], [5.55, 9.0, 6.95, 10.9], [5.35, 6.1, 6.75, 7.5]];
HM_VASE.stonew = g => { g.fillStyle = '#5a4a3c'; g.beginPath(); g.moveTo(-0.2, -0.2); g.lineTo(0.2, -0.2); g.lineTo(0.15, 0); g.lineTo(-0.15, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#6f5c4a'; g.fillRect(-0.225, -0.24, 0.45, 0.06); g.strokeRect(-0.225, -0.24, 0.45, 0.06); g.fillStyle = '#5a8a48'; for (const [x, y] of [[-0.13, -0.3], [0.13, -0.3], [0, -0.34]]) { g.beginPath(); g.ellipse(x, y, 0.1, 0.06, x * 2, 0, 7); g.fill(); g.stroke(); } };
Object.assign(HM_TOY, {
  tincan(g) { g.fillStyle = '#b8c0c8'; g.fillRect(-0.09, -0.22, 0.18, 0.22); g.strokeRect(-0.09, -0.22, 0.18, 0.22); g.fillStyle = '#c8403a'; g.fillRect(-0.09, -0.17, 0.18, 0.1); g.fillStyle = '#dfe6ec'; g.beginPath(); g.ellipse(0, -0.22, 0.09, 0.03, 0, 0, 7); g.fill(); g.stroke(); },
  gaiwan(g) { g.fillStyle = '#f6f2e6'; g.beginPath(); g.moveTo(-0.1, -0.12); g.quadraticCurveTo(-0.07, 0, 0, 0); g.quadraticCurveTo(0.07, 0, 0.1, -0.12); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#5a8ac0'; g.fillRect(-0.075, -0.085, 0.15, 0.02); g.fillStyle = '#f6f2e6'; g.beginPath(); g.ellipse(0, -0.13, 0.1, 0.035, 0, Math.PI, 0); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -0.175, 0.02, 0, 7); g.fill(); g.stroke(); },
});
{
  const F = { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 };
  Object.assign(GEST, {
    snipsit: t => { const k = Math.max(0, Math.sin(t * 8.6)); return { feet: F, L: [9.4, 24.6, -3.2], R: [9.7, 23.4 + k * 1.1, 2.2], lo: 1, ro: 1, hp: -0.16, gy: -0.7, ln: 0.08 }; },
    hearsit: t => ({ feet: F, L: [9.4, 24.4, -3.2], R: [9.7, 24.6, 2.4], lo: 1, ro: 1, hr: 0.2 + Math.sin(t * 1.6) * 0.04, hp: 0.05 }),
    petsit: t => ({ feet: F, L: [9.8, 22.0, -3.8], R: [10.0 + Math.sin(t * 2.2) * 0.8, 22.8, 2.4 + Math.sin(t * 2.2) * 1.6], lo: 1, ro: 1, hp: -0.18, gy: -0.8, ln: 0.1 }),
    ladle: t => ({ R: [9.2, 25.6 + Math.sin(t * 2.2) * 2.4, 3.2], L: [7.0, 24.0, -4.6], ro: 1, hp: -0.16, gy: -0.6 }),
    earup: t => ({ L: [2.4, 22.6, -10.6], R: [3.6, 25.4, 8.6], hr: Math.sin(t * 0.9) * 0.2, hp: 0.04 }),
  });
  Object.assign(HAND_OF, { snipsit: HAND_OF.write || HAND_OF.idle, petsit: HAND_OF.wave });
}

class LiuAtShop extends MsMaster {
  constructor(hm) { super(hm, { x: 3.9 * TS, y: 7.2 * TS, dir: 'down', speed: 14, range: 4.6, half: 0.55 }); this.blind = this.shutEye = true; this.n = 0; this.bump = 0; }
  update(dt, hm) { super.update(dt, hm); const al = this.state === 'alert' || this.susp >= 0.35 || this.peek; this.shutEye = !al; if (!al) this.blind = true; }
  hearHome(x, y, r, src, hm) {
    if (!this.active() || this.state === 'alert') return; if (this.peek) { this.hear(x, y, hm); return; } if (hm.lqMask() >= 1 || this.busy) return;
    if (src === 'obj') { const f = hm.lastPush && hm.falls.find(q => q.o === hm.lastPush.o && !q.clean); this.setEmote('ex', 1); if (f) this.cut(this.tidy(hm, f)); else this.goSee(x, y, 1.1); return; } hm.lqHear(0.05 * r / TS, x / TS, y / TS);
  }
  brk(hm) { return hm.clockFix || (hm.kingT > 13 && !this.known) || !!hm.missed || hm.ear > 0.6; }
  *life(hm) {
    for (;;) {
      if (hm.kingT > 13 && !this.known) { this.known = 1; yield* this.count(hm); continue; }
      if (hm.missed) { const f = hm.missed; hm.missed = null; yield* this.missing(hm, f); continue; }
      if (hm.ear > 0.6) { yield* this.feelFor(hm); continue; }
      if (hm.clockFix) { hm.clockFix = 0; yield* this.fix(hm); continue; }
      this.n++; if (this.n % 3 === 0) yield* (this.n % 2 ? this.water(hm) : this.arrange(hm)); else yield* this.trim(hm, 4);
    }
  }
  // 坐著剪花：剪一陣子，停下來聽一下
  *trim(hm, n) {
    yield* this.sit(LQ.seat);
    for (let i = 0; i < n; i++) { yield* this.snip(hm, 2.9 + Math.random() * 1.9, 'snipsit'); if (this.brk(hm)) break; yield* this.wait(1.7 + Math.random() * 0.8, () => { this.feel(hm.ear > 0.25 ? 'doubt' : 'calm', 'hearsit'); if (this.brk(hm)) return false; }); if (this.brk(hm)) break; }
    if (this.brk(hm) || n) { hm.snip = 0; }
  }
  *snip(hm, d, g) { hm.snip = d; let k = 0; yield* this.wait(d, (dt, t) => { hm.snip = Math.max(0.01, t); this.feel('calm', g); k -= dt; if (k <= 0) { k = 0.73; SFX.tone(2500, 0.03, { vol: 0.055, type: 'square' }); SFX.tone(1900, 0.04, { vol: 0.045, type: 'square', delay: 0.1 }); const x = this.at && this.sitK > 0.5 ? this.at.x : this.x / TS, z = this.at && this.sitK > 0.5 ? this.at.z : this.y / TS; hm.fx.text((x + 0.95) * TS, z * TS - 9, '喀嚓', '#fff2d0', 0.6, 0.42); } if (this.brk(hm) && hm.ear <= 0.6 && t < d - 0.8) return false; }); hm.snip = 0; }
  // 拿著剪好的花去插在架子上；去天井舀水澆花
  *arrange(hm) { if (this.sitK > 0) yield* this.rise(); yield* this.go(2.1, 7.3); yield* this.go(2.05, 9.0); yield* this.turn(Math.PI); yield* this.snip(hm, 3.6, 'snip'); if (this.brk(hm)) return; yield* this.wait(2.0, () => { this.feel('calm', 'earup'); if (this.brk(hm)) return false; }); if (this.brk(hm)) return; yield* this.snip(hm, 2.6, 'snip'); if (this.brk(hm)) return; yield* this.go(2.1, 7.2); }
  *water(hm) {
    if (this.sitK > 0) yield* this.rise(); yield* this.go(3.95, 6.6); yield* this.go(3.55, 5.0); if (this.brk(hm)) return; yield* this.go(5.72, 2.95); yield* this.turn(-0.4); hm.pour = 3.4; yield* this.wait(3.4, dt => { this.feel('calm', 'ladle'); hm.pour = Math.max(0.01, hm.pour - dt); if (Math.floor(this.t * 1.4) !== Math.floor((this.t - dt) * 1.4)) SFX.noise(0.3, { vol: 0.09, freq: 1500 }); }); hm.pour = 0; if (this.brk(hm)) return;
    this.talk(pick(['……還在開。', '十八層，一層都不能亂。', '……今年開得好。']), 2.2); yield* this.wait(3.2, () => { this.feel('tender', 'earup'); if (this.brk(hm)) return false; }); if (this.brk(hm)) return; yield* this.go(3.4, 4.6); yield* this.go(3.95, 6.4);
  }
  // 聽到了一點什麼：站起來，往那個方向走過去，再聽
  *feelFor(hm) {
    const p = hm.earAt || [hm.cat.x / TS, hm.cat.y / TS]; hm.ear = 0.5; this.setEmote('q', 1.2); SFX.play('q'); this.talk(pick(['……有聲音。', '……剪刀？', '……誰。']), 1.7); hm.snip = 0; yield* this.wait(1.1, () => this.feel('doubt', this.sitK > 0.5 ? 'hearsit' : 'earup')); const q = this.clampPt(p[0] * TS, p[1] * TS, hm); if (this.sitK > 0) yield* this.rise(); yield* this.go(q[0] / TS, q[1] / TS, 1.1); const a = this.ang; yield* this.wait(3.4, dt => { this.sweep(dt, a, 0.7, 1.2); this.feel('doubt', 'earup'); if (hm.ear > 0.9) return false; }); if (hm.ear <= 0.9) { this.talk(pick(['……聽錯了。', '……老鼠。', '……風。']), 1.6); hm.ear = 0; }
  }
  *fix(hm) { if (this.sitK > 0) yield* this.rise(); this.talk('……這鐘，又亂敲。', 1.9); yield* this.go(6.35, 7.35, 1.1); yield* this.turn(-0.5); hm.fixT = 5; yield* this.wait(5, dt => { hm.fixT = Math.max(0.01, hm.fixT - dt); this.feel('calm', 'snip'); if (Math.floor(this.t * 3) !== Math.floor((this.t - dt) * 3)) SFX.tone(1300 + Math.random() * 500, 0.03, { vol: 0.05, type: 'square' }); }); hm.fixT = 0; hm.clkUsed = 0; this.talk('……老了。跟我一樣。', 1.9); yield* this.wait(0.8, () => this.feel('tender', 'idle')); }
  // 數花：少一朵。去門口站著，整間店安安靜靜
  *count(hm) {
    if (this.sitK > 0) yield* this.rise(); hm.snip = 0; yield* this.go(3.95, 6.5); yield* this.go(3.55, 4.9); yield* this.go(3.5, 2.5); yield* this.turn(-0.7); for (const s of ['十五、十六……', '……十七。']) { this.talk(s, 1.3); yield* this.wait(1.2, () => this.feel('calm', 'raise')); } this.setEmote('ex', 1.3); SFX.play('ex'); this.talk('……少一朵。', 1.9); hm.hush = 1; yield* this.wait(1.4, () => this.feel('doubt', 'earup'));
    yield* this.go(3.4, 4.7, 1.2); yield* this.go(3.95, 6.5, 1.2); yield* this.go(2.0, 7.4, 1.2); yield* this.go(2.75, 11.2, 1.2); yield* this.turn(Math.PI / 2); this.talk('……還在店裡。', 1.9); if (!hm.tips.hush) { hm.tips.hush = 1; UI.toast('他不剪了……好安靜。慢慢走、走草蓆，或是弄出更大的聲音！', 3600); }
    const a = Math.PI / 2; yield* this.wait(15, dt => { this.sweep(dt, a, 1.3, 0.55); this.feel('firm', 'earup'); if (hm.ear > 0.9 || hm.clockFix) return false; }); hm.hush = 0; if (hm.ear > 0.9 || hm.clockFix) return; this.talk('……腳步很輕。是個好孩子。', 2.4); yield* this.wait(1.5, () => this.feel('tender', 'nod')); hm.gave = 1;
  }
}
// 現在店裡吵不吵：1 什麼都聽不到、0 連呼吸都聽得到
MsHome.prototype.lqMask = function () { const k = this.liu; if (!k) return 0; if (this.ring > 0 || this.purr > 0 || this.pour > 0) return 1; if (this.snip > 0) return 1; if (this.fixT > 0) return 0.75; return k.moving ? 0.55 : 0; };
MsHome.prototype.lqHear = function (v, x, z) { this.ear = Math.min(1, this.ear + v); this.earAt = [x, z]; };
const lqGround = (hm, X, Z) => { if (Z < 5.55) return 1.7; for (const m of LQ_MAT) if (X > m[0] && X < m[2] && Z > m[1] && Z < m[3]) return 0; return 1; };

msShop('liu', {
  name: '五十年老花店「劉記」', motto: '一刀，定勝負', W: 7.8, L: 13.6, stones: 1, gate: { x: 1.35, z: 13.12 }, panel: ['#6a4a30', '#46301e', '#241810'],
  hello: hm => (hm.MS.got ? '喀嚓、喀嚓……劉師傅還是閉著眼睛在剪花' : '好安靜……他閉著眼睛在剪花，看不到你。可是老地板一踩就叫：剪刀響的時候走，停下來就別動！'),
  rooms: [{ id: 'yard', name: '天井', z0: 0, z1: 5.6 }, { id: 'shop', name: '劉記', z0: 5.6, z1: 13.6 }], walls: [{ z: 5.6, d0: 3.3, d1: 4.6 }], shots: { shop: { x: 3.9, z0: 11.4 }, yard: { x: 3.9, z0: 4.4 } },
  stuff: hm => [
    { id: 'bench', model: { k: 'qbench', x: 3.9, z: 8.56 }, name: '工作台', x0: 2.56, z0: 8.08, x1: 5.24, z1: 9.04, y0: 0, y1: 0.87, top: 1 }, { id: 'stl', model: { k: 'mstool', x: 3.9, z: 7.62 }, name: '圓凳', soft: 1, x0: 3.68, z0: 7.4, x1: 4.12, z1: 7.84, y0: 0, y1: 0.5, vis: [] },
    { id: 'rack', model: { k: 'qrack', x: 0.78, z: 9.0, r: Math.PI / 2 }, name: '花架', x0: 0.12, z0: 8.02, x1: 1.5, z1: 9.98, y0: 0, y1: 1.5 }, { id: 'clock', model: { k: 'gclock', x: LQ.clock.x, z: 6.02 }, name: '老鐘', x0: 7.0, z0: 5.74, x1: 7.6, z1: 6.24, y0: 0, y1: 2.36 },
    { id: 'tansu', model: { k: 'tansu', x: 7.4, z: 9.95, r: -Math.PI / 2 }, name: '五斗櫃', x0: 7.08, z0: 8.96, x1: 7.7, z1: 10.94, y0: 0, y1: 1.07, top: 1 }, { id: 'crate', model: { k: 'wcrate', x: 6.55, z: 11.62 }, name: '木箱', x0: 6.1, z0: 11.32, x1: 7.0, z1: 11.92, y0: 0, y1: 0.56, top: 1 },
    { id: 'bb', model: { k: 'bbench', x: 4.15, z: 12.15 }, name: '竹長椅', x0: 3.25, z0: 11.82, x1: 5.05, z1: 12.48, y0: 0.57, y1: 0.63, top: 1, legs: [[3.35, 11.89, 0.05, 0.05], [4.95, 11.89, 0.05, 0.05], [3.35, 12.41, 0.05, 0.05], [4.95, 12.41, 0.05, 0.05]], hide: { cz: 12.17, back: 1.28, spots: [3.75, 4.6] } },
    // 天井
    ...LQ_STONE.map(([x, z], i) => ({ id: 'st' + i, model: { k: 'qstep', x, z, r: i * 0.9 }, name: '踏腳石', step: 1, soft: 1, block: 1, x0: x - 0.4, z0: z - 0.33, x1: x + 0.4, z1: z + 0.33, y0: 0, y1: 0.155, top: 1, vis: [] })),
    { id: 'basin', model: { k: 'qbasin', x: 3.95, z: 1.5 }, name: '石座', x0: 3.42, z0: 1.0, x1: 4.48, z1: 2.0, y0: 0, y1: 0.6, vis: [] }, { id: 'jar', model: { k: 'qjar', x: LQ.jar.x, z: LQ.jar.z }, name: '水缸', x0: 5.82, z0: 2.05, x1: 6.8, z1: 2.95, y0: 0, y1: 0.8 },
  ],
  flowers: hm => [
    { id: 'king', king: 1, re: -1, t: 'eighteen', x: 3.95, z: 1.56, h: 0.6, vase: 'stonew', reach: 0.7, r: 1.15, fresh: 1.5, mk: 1.0 },
    { id: 'li1', on: 'tansu', t: 'camellia', x: 7.4, z: 9.4, h: 1.07, vase: 'white', sx: 6.6, sz: 9.4, fresh: 1.4 }, { id: 'li2', t: 'lotus', x: 1.0, z: 1.3, h: 0, vase: 'pot', sx: 1.8, sz: 1.9, fresh: 1.4 }, { id: 'li3', on: 'bench', t: 'chrysanthemum', x: 2.9, z: 8.42, h: 0.87, vase: 'glass', sx: 2.2, sz: 8.0, fresh: 1.3 },
  ],
  toys: hm => [{ id: 'can', on: 'tansu', x: 7.35, z: 10.55, h: 1.07, reach: 0.4, word: '匡啷！', r: 10, art: 'tincan', snd: 'metal', say: '……鐵罐。' }, { id: 'cup', on: 'bench', x: 4.75, z: 8.8, h: 0.87, reach: 0.4, word: '鏘！', r: 9, art: 'gaiwan', say: '……剪刀，又是你。' }],
  mems: hm => [
    { id: 'names', x: 2.35, z: 5.98, h: 0, r: 0.8, title: '刀柄上的名字', text: ['掛在牆上的剪刀，刀柄刻著兩個名字。', '年輕的時候，兩個人共用這一把。', '現在一年只拿下來磨一次。那天店裡不營業。'], draw: lqNames },
    { id: 'eyes', x: 6.9, z: 4.2, h: 0, r: 0.8, title: '五十年前的考試', text: ['師父要他矇著眼睛，剪完一百朵茶花。', '他剪了三年。剪完的那天，師父說：', '「以後，不用張開了。」'], draw: lqEyes },
  ],
  init(hm) { hm.ear = 0; hm.crk = 0; hm.snip = 0; hm.ring = 0; hm.purr = 0; hm.pour = 0; hm.fixT = 0; hm.clk = 34; hm.bongT = 0; hm.loud = 1; hm.pal.put(2.75, 12.9, 0, 'left'); hm.liu = new LiuAtShop(hm); hm.folk.push(hm.liu); },
  tick(hm, dt) {
    { const v = Input.vector().mag; hm.walkBase = v > 0.15 && v < 0.45 ? 0.5 : 1; }   // 搖桿輕輕推：躡手躡腳
    const c = hm.cat, k = hm.liu, X = c.x / TS, Z = c.y / TS, al = k.state === 'alert'; let a = 0;
    if (!al && c.moving && !c.jump && !c.top && (c.h || 0) < 0.1 && !hm.doll && !hm.tr) {
      const g = lqGround(hm, X, Z), sp = c.running ? 2.2 : hm.walkBase < 1 ? 0.36 : 1, m = hm.lqMask(), far = hm.room(Z) !== hm.room(k.y / TS) ? 0.62 : clamp(1.35 - Math.hypot(X - k.x / TS, Z - k.y / TS) / 11, 0.55, 1.2); a = g * sp * 0.82 * far * hm.pawsMult() * (hm.cloak ? 0.5 : 1); hm.crk -= dt * sp;
      if (g > 0 && hm.crk <= 0) { hm.crk = 0.36; const loud = m < 1; if (g > 1.2) SFX.noise(0.09, { vol: loud ? 0.09 : 0.035, freq: 2300 }); else SFX.tone(loud ? 330 + Math.random() * 90 : 280, 0.11, { to: 210, vol: loud ? 0.07 * Math.min(1, sp + 0.2) : 0.02, type: 'sawtooth' }); if (loud && sp > 0.5) hm.fx.text(c.x + (Math.random() - 0.5) * 8, c.y - 4, g > 1.2 ? '沙' : '吱', '#ffcf9a', 0.8, 0.7); } a *= 1 - m; if (a > 0) hm.earAt = [X, Z];
    }
    hm.ear = al ? 1 : clamp(hm.ear + a * dt - (a > 0 ? 0 : c.moving ? 0.05 : 0.24) * dt, 0, 1); if (al && hm.wasAl !== al) hm.ear = 1; hm.wasAl = al;
    // 走路的時候碰到他
    if (!al && !c.top && !c.jump && Math.hypot(X - k.x / TS, (Z - k.y / TS) * 1.2) < 0.5 && k.moving && !(hm.bumpT > 0)) { hm.bumpT = 4; k.bump++; if (k.bump === 1) { k.talk('……剪刀？不要擋路。', 1.9); hm.ear = Math.max(hm.ear, 0.35); } else { k.talk('……你不是剪刀。', 1.8); hm.ear = 1; } } if (hm.bumpT > 0) hm.bumpT -= dt;
    if (hm.ear >= 1 && !al && k.active()) { hm.snip = 0; k.lastSeen = [c.x, c.y]; k.susp = 0.7; k.shutEye = false; k.blind = false; if (k.sitK > 0) k.wantSit = false; SFX.play('ex'); k.setEmote('ex', 1.2); k.talk('……聽到了。', 1.8); k.ang = Math.atan2(c.y - k.y, c.x - k.x); k.spot(hm); }
    // 老鐘
    if (hm.ring > 0) { hm.ring = Math.max(0, hm.ring - dt); hm.bongT -= dt; if (hm.bongT <= 0 && hm.ring > 0.9) { hm.bongT = 1.25; SFX.tone(262, 1.8, { vol: 0.15, type: 'sine', to: 258 }); SFX.tone(524, 1.0, { vol: 0.06, type: 'triangle' }); hm.fx.text(LQ.clock.x * TS - 4, 6.3 * TS - 24, '噹──', '#ffe28a', 1.1, 1.0); hm.fx.ring(LQ.clock.x * TS, 6.4 * TS, 9 * TS, 'rgba(255,226,138,0.35)', 0.9); } if (hm.ring <= 0 && hm.clkUsed === 1) { hm.clkUsed = 2; hm.clockFix = 1; } }
    else if (!hm.hush) { hm.clk -= dt; if (hm.clk <= 0) { hm.clk = 46; hm.ring = 5.6; hm.bongT = 0; if (!hm.tips.clk) { hm.tips.clk = 1; UI.toast('老鐘在敲了！趁現在跑！', 2200); } } }
  },
  onKing(hm, f) { SFX.tone(1700, 0.05, { vol: 0.12, type: 'square' }); hm.fx.text(3.95 * TS, 1.5 * TS - 12, '啪', '#ffd0d8', 1.0, 0.9); if (hm.lqMask() < 1) hm.lqHear(0.3, 3.95, 1.9); },
  spots: hm => (hm.clkUsed || hm.ring > 0 ? [] : [{ kind: 'pend', label: '撥鐘擺', x: LQ.clock.x, z: 6.42, h: 0, r: 0.95 }]),
  use(hm, k, o) { if (k !== 'pend') return; hm.pawT = 0.5; hm.cat.play = { n: 'reach', o: { ay: 11, cam: 0 }, k: 1.8, psi: -1.2 }; hm.clkUsed = 1; hm.ring = 11.2; hm.bongT = 0.25; SFX.play('knock'); vibrate(20); UI.toast('噹噹噹噹噹！現在什麼都聽不到了', 2200); },
  tips: hm => ['（他看不到。可是他聽得到。）', '（剪刀在響就走，停了就不要動。）', '（草蓆不會叫。木頭會。碎石頭最吵，踩踏腳石過去。）', '（想要大聲一點？去撥那個鐘擺。）', '（……我可以躺在他的花上面。他拿我沒辦法。）'],
  helpNo: hm => hm.purr > 0 || hm.liu.state !== 'live' || hm.kingT > 0 && !hm.hush,
  *help(hm, P) {
    const k = hm.liu; P.say('……看好了。', 1.6); yield* P.hold(0.5); const go = [[2.6, 11.4], [2.2, 9.9], [2.1, 7.4]]; yield* P.walk(go, 66); hm.hush = 0; k.cut((function* () { hm.snip = 0; yield* k.sit(LQ.seat); while (!hm.lap && k.hm === hm) { const dt = yield; k.feel('calm', 'hearsit'); if ((hm.lapW = (hm.lapW || 0) + dt) > 9) break; } if (!hm.lap) return; k.talk('……又來了。', 1.8); k.busy = 1; hm.purr = 14; yield* k.wait(14, dt => { hm.purr = Math.max(0.01, hm.purr - dt); k.feel('tender', 'petsit'); if (Math.floor(k.t * 0.9) !== Math.floor((k.t - dt) * 0.9)) hm.fx.text(P.oc.x + 6, P.oc.y - 16, '呼嚕', '#ffd9b8', 0.9, 0.7); }); hm.purr = 0; k.busy = 0; k.talk('……好了，下去。', 1.6); hm.lap = 2; })());
    yield* P.walk([[2.25, 8.5]], 50); yield* P.leap(2.98, 8.62, 0.87, { dur: 0.5 }); while (k.sitK < 0.95) yield; yield* P.walk([[3.75, 8.62]], 30); P.act('loaf', { eo: 0.7, lid: 0.4, smile: 0.4 }, 0.5, 1.4); hm.lap = 1; CATV.purrOnce(0.7, 3); P.home = p => { if (hm.lap === 2 && !p.script) { p.home = null; p.run((function* () { yield* p.leap(2.2, 9.75, 0, { dur: 0.55 }); yield* p.walk([[2.4, 11.2], [2.75, 12.9]], 40); })()); return; } p.oc.play = { n: 'loaf', o: { eo: 0.6 + 0.1 * Math.sin(p.t), lid: 0.4, smile: 0.5, cam: 0.6 }, psi: 0.5, k: 1.2 }; };
  },
  song: hm => (hm.hush ? 'msquiet' : 'msliu'),
  visit: ['……小姑娘。', '昨晚，有人踩過我的地板。', ['對、對不起！一定是我們家花喵……', 1, 'worry bow'], '五十年了。除了剪刀，沒有誰走過去，我沒聽到的。', '牠很會挑時候。……我一停，牠就停。', ['您、您不生氣嗎？', 1, 'shock mouth'], '「十八學士」，十八層花瓣，一層都不能亂。……妳幫我顧好。'],
});
MUSIC.M.msliu = { bpm: 58, ch: [[50, 57, 62], [48, 55, 60], [45, 52, 57], [50, 57, 62]], sc: [74, 76, 79, 81, 84, 86], d: 0.26, w: 'triangle', v: 0.034, pad: 0.01 };

// ---------- 牆、地板、燈光、耳朵 ----------
{
  const wd = '#5a3c28', wall = (g, w, h, seed) => { HMP.plaster(g, w, h, { seed, base: '#d9c49a' }); for (let x = 0; x < w; x += 1.95) HMP.beam(g, x - 0.06, 0, 0.12, h, wd); HMP.beam(g, 0, 0.32, w, 0.12, wd); HMP.panel(g, 0, h - 0.86, w, 0.86, { col: '#7a5436', s: 0.42 }); HMP.skirt(g, w, h, '#3f2a1c', 0.12); };
  const yard = (g, w, h, seed) => { const R = rng(seed); g.fillStyle = '#c9c4b8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = R() < 0.5 ? 'rgba(90,100,90,0.08)' : 'rgba(255,255,255,0.1)'; g.beginPath(); g.ellipse(R() * w, R() * h, 0.1 + R() * 0.4, 0.06 + R() * 0.2, R() * 3, 0, 7); g.fill(); } g.fillStyle = '#5b4d44'; g.fillRect(0, 0, w, 0.26); for (let x = 0; x < w; x += 0.22) { g.fillStyle = shade('#6d5c50', (R() - 0.5) * 0.14); g.beginPath(); g.arc(x + 0.11, 0.26, 0.11, 0, Math.PI); g.fill(); } g.fillStyle = 'rgba(110,140,90,0.35)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(R() * w, h - R() * 0.22, 0.12 + R() * 0.2, 0.05, 0, 0, 7); g.fill(); } };
  const bamboo = (g, x, h, n, seed) => { const R = rng(seed); for (let i = 0; i < n; i++) { const X = x + (R() - 0.5) * 1.1, c = shade('#6f9a52', (R() - 0.5) * 0.2), T = 0.36 + R() * 0.5; g.strokeStyle = c; g.lineWidth = 0.07; g.beginPath(); g.moveTo(X, h); g.quadraticCurveTo(X + 0.05, h * 0.6, X + (R() - 0.5) * 0.3, T); g.stroke(); g.strokeStyle = 'rgba(40,60,30,0.6)'; g.lineWidth = 0.02; for (let y = h - 0.3; y > T; y -= 0.4) { g.beginPath(); g.moveTo(X - 0.05, y); g.lineTo(X + 0.05, y); g.stroke(); } g.fillStyle = shade('#5f8f4a', (R() - 0.4) * 0.3); for (let k = 0; k < 13; k++) { const y = T + R() * (h * 0.5), a = (R() < 0.5 ? Math.PI : 0) + 0.5 * (R() - 0.2), l = 0.2 + R() * 0.16; g.save(); g.translate(X, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -0.05, l, 0.02); g.quadraticCurveTo(l * 0.5, 0.05, 0, 0); g.fill(); g.restore(); } } };
  MSHOP.liu.art = {
    front: '#8a6a4a', gateCol: '#5a3c28', fk: 130,
    floor: [
      (g, w, h) => { g.fillStyle = '#b9b4a8'; g.fillRect(0, 0, w, h); const R = rng(5); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#cfcabd', '#a39d90', '#dcd8cc', '#918b80', '#bfb29a'][Math.floor(R() * 5)]; g.beginPath(); g.ellipse(R() * w, R() * h, 0.022 + R() * 0.03, 0.016 + R() * 0.02, R() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(120,112,100,0.34)'; g.lineWidth = 0.03; for (let k = 1; k < 7; k++) { g.beginPath(); g.ellipse(3.95, 1.5, 0.62 + k * 0.24, 0.55 + k * 0.2, 0, 0, 7); g.stroke(); } g.fillStyle = 'rgba(104,140,82,0.5)'; for (let i = 0; i < 40; i++) { const a = R() * 7; g.beginPath(); g.ellipse(3.95 + Math.cos(a) * (0.55 + R() * 0.2), 1.5 + Math.sin(a) * (0.5 + R() * 0.2), 0.12, 0.08, 0, 0, 7); g.fill(); } g.fillStyle = '#8f8a80'; g.fillRect(0, h - 0.4, w, 0.4); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, h - 0.4, w, 0.04); },
      (g, w, h) => { HMP.planks(g, w, h, { seed: 31, ph: 0.36, cols: ['#8a623e', '#7d5636', '#946a44', '#724d30', '#86603c'] }); const R = rng(8); for (let i = 0; i < 26; i++) { g.strokeStyle = 'rgba(40,22,12,0.6)'; g.lineWidth = 0.016; const x = R() * w, y = Math.floor(R() * h / 0.36) * 0.36 + 0.18; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.3 + R() * 0.5, y + (R() - 0.5) * 0.05); g.stroke(); g.fillStyle = 'rgba(30,18,12,0.7)'; g.beginPath(); g.arc(x - 0.08, y - 0.1, 0.018, 0, 7); g.arc(x - 0.08, y + 0.1, 0.018, 0, 7); g.fill(); }
        LQ_MAT.forEach(([a, b, c, d], i) => { const y0 = b - 5.6, W = c - a, D = d - b; g.fillStyle = 'rgba(30,14,10,0.35)'; g.fillRect(a + 0.04, y0 + 0.06, W, D); if (i === 1) { HMP.rug(g, (a + c) / 2, y0 + D / 2, W, D, { a: '#8a3a34', b: '#e0c08a', c: '#3f5a52', seed: 9 }); return; } g.fillStyle = '#cdbb7c'; g.fillRect(a, y0, W, D); g.strokeStyle = 'rgba(110,92,40,0.42)'; g.lineWidth = 0.014; for (let y = y0 + 0.05; y < y0 + D; y += 0.055) { g.beginPath(); g.moveTo(a, y); g.lineTo(c, y); g.stroke(); } g.fillStyle = '#5a6a4a'; g.fillRect(a, y0, 0.08, D); g.fillRect(c - 0.08, y0, 0.08, D); }); const L = rng(4); for (let i = 0; i < 40; i++) { const x = 2.4 + L() * 3, y = 2.4 + L() * 1.6; g.save(); g.translate(x, y); g.rotate(L() * 6); g.fillStyle = ['#5f9a52', '#86b46a', '#e8a0ac'][i % 3]; g.fillRect(-0.05, -0.012, 0.1, 0.024); g.restore(); } },
    ],
    wall: [
      (g, w, h) => { yard(g, w, h, 4); bamboo(g, 0.9, h, 7, 3); bamboo(g, 6.9, h, 8, 12); g.save(); g.translate(3.95, 1.1); g.fillStyle = '#4a3a30'; g.beginPath(); g.arc(0, 0, 0.72, 0, 7); g.fill(); const q = g.createLinearGradient(0, -0.6, 0, 0.6); q.addColorStop(0, '#1c2c5a'); q.addColorStop(1, '#5a6ea8'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 0.62, 0, 7); g.fill(); g.fillStyle = '#fff4cc'; g.beginPath(); g.arc(0.16, -0.16, 0.2, 0, 7); g.fill(); g.strokeStyle = '#4a3a30'; g.lineWidth = 0.05; for (const a of [-0.3, 0, 0.3]) { g.beginPath(); g.moveTo(a, -0.62); g.lineTo(a, 0.62); g.stroke(); } g.restore(); },
      (g, w, h) => { wall(g, w, h, 6); HMP.couplet(g, 2.86, 0.62, 0.26, 1.5, '花開五十年'); HMP.couplet(g, 4.78, 0.62, 0.26, 1.5, '剪去一身閒'); HMP.award(g, 0.7, 0.62, 0.95, 0.7, '一刀流', '花藝公會　贈'); g.save(); g.translate(2.32, 1.02); g.rotate(0.35); g.strokeStyle = '#3a3440'; g.lineWidth = 0.03; for (const s of [-1, 1]) { g.fillStyle = '#c4c8d0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 0.06, -0.34); g.lineTo(-s * 0.02, -0.02); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#2a2430'; g.lineWidth = 0.05; g.beginPath(); g.ellipse(-s * 0.075, 0.12, 0.06, 0.09, s * 0.3, 0, 7); g.stroke(); g.lineWidth = 0.03; } g.restore(); HMP.frame(g, 5.35, 0.7, 0.75, 0.95, (q, a, b) => { q.fillStyle = '#d8ccb0'; q.fillRect(0, 0, a, b); q.fillStyle = '#6a5a4a'; for (const [x, s] of [[0.33, 1], [0.66, 0.92]]) { q.beginPath(); q.arc(a * x, b * 0.4, a * 0.11 * s, 0, 7); q.fill(); q.fillRect(a * (x - 0.13), b * 0.53, a * 0.26, b * 0.47); } }, { col: '#4a3222' }); },
    ],
    side: [(g, w, h) => { yard(g, w, h, 14); bamboo(g, 1.2, h, 5, 21); }, (g, w, h) => { wall(g, w, h, 16); HMP.shoji(g, 1.4, 0.5, 1.7, 1.25, 4); HMP.calendar(g, 5.0, 0.6, 0.5, 0.7); HMP.shoji(g, 5.9, 0.5, 1.4, 1.25, 3); }],
    door(m, D, z, d0, d1) { const f = { img: paintFlat('#5a3c28') }; for (const [a, b] of [[d0 - 0.08, d0 + 0.05], [d1 - 0.05, d1 + 0.08]]) m.box(a, 0, z - 0.13, b, HM_DOOR, z + 0.13, { front: f, left: f, right: f }); m.box(d0 - 0.1, HM_DOOR - 0.06, z - 0.14, d1 + 0.1, HM_DOOR + 0.1, z + 0.14, { front: f, left: f, right: f, top: f }); m.box(d0, 0, z - 0.13, d1, 0.05, z + 0.13, { front: f, top: f }); },
    yard(g, w, h) { jiRoad(g, w, h, 14, 2); const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(20,12,18,0.2)'); q.addColorStop(1, 'rgba(12,8,16,0.95)'); g.fillStyle = q; g.fillRect(0, 0, w, h); },
  };
  msArt('liu', {
    env: hm => ({ clear: [0.04, 0.03, 0.03], amb: [0.2, 0.17, 0.17], sky: [0.05, 0.05, 0.07], sunCol: [0.22, 0.2, 0.26], mist: [0.2, 0.16, 0.12, 0.05], rim: [1, 0.86, 0.66, 0.7] }),
    light(hm, st, F, L) {
      const t = hm.t, zc = R3.cam.z; if (zc > 5) { L.push({ x: 3.9, y: 2.3, z: 8.6, r: 4.4, c: [1.15, 0.84, 0.5], pri: 6 }, { x: 1.2, y: 2.0, z: 12.2, r: 3.2, c: [0.5, 0.36, 0.26], pri: 2 }, { x: 6.9, y: 2.0, z: 9.8, r: 2.8, c: [0.62, 0.42, 0.26], pri: 3 }, { x: 6.9, y: 1.7, z: 6.9, r: 2.2, c: [0.5, 0.36, 0.2], pri: 3 }); groundQuad(F.decalGlow, 3.9, 8.9, 3.8, 2.8, 0, [1, 0.8, 0.5, 0.17], 0.02); }
      if (zc < 11) { const m = 0.92 + 0.08 * Math.sin(t * 0.6); L.push({ x: 3.95, y: 2.9, z: 2.2, r: 4.6, c: [0.5 * m, 0.62 * m, 1.0 * m], pri: 5 }, { x: 5.8, y: 2.2, z: 4.0, r: 3.4, c: [0.3, 0.38, 0.62], pri: 3 }, { x: 1.6, y: 2.2, z: 3.0, r: 3.2, c: [0.3, 0.38, 0.62], pri: 2 }); groundQuad(F.decalGlow, 3.95, 2.1, 3.6, 3.2, 0, [0.6, 0.7, 1, 0.2 * m], 0.03); for (let i = 0; i < 8; i++) { const u = (t * 0.07 + i / 8) % 1; glowQuad(F.soft, 1 + i * 0.8 + Math.sin(i * 2.6 + t * 0.4) * 0.5, 2.6 - u * 2.4, 1.2 + (i * 1.7) % 3.6, 0.03, [0.85, 0.92, 1, 0.5 * Math.sin(u * Math.PI)]); } }
    },
    draw(hm, st, F, L, vis) {
      if (vis(LQ.jar.z) && hm.pour > 0) for (let i = 0; i < 5; i++) { const u = (hm.t * 1.6 + i / 5) % 1; glowQuad(F.soft, LQ.jar.x - 0.3 + Math.sin(i * 2) * 0.12, 1.25 - u * 0.5, LQ.jar.z + 0.3, 0.035, [0.7, 0.86, 1, 0.8 * (1 - u)]); }
    },
    overlay(hm, g, W, H) {
      // 他現在聽不聽得到：右上角的剪刀／耳朵，外圈是他聽到了多少
      if (hm.card || lowK(hm) > 0.5) return; const x = W - 38, y = 100, m = hm.lqMask(), al = hm.liu.state === 'alert', on = m >= 1, e = hm.ear, last = hm.snip > 0 && hm.snip < 0.75 && !(hm.ring > 0 || hm.purr > 0), t = hm.t; g.save(); g.translate(x, y); g.fillStyle = on ? 'rgba(20,50,36,0.7)' : 'rgba(60,18,24,0.72)'; g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 21.5, 0, 7); g.stroke(); if (e > 0.01) { g.strokeStyle = e > 0.6 ? '#ff5a4a' : e > 0.3 ? '#ffb04a' : '#ffe08a'; g.beginPath(); g.arc(0, 0, 21.5, -Math.PI / 2, -Math.PI / 2 + TAU * e); g.stroke(); }
      if (on) { if (hm.ring > 0) { g.fillStyle = '#ffd25a'; g.rotate(Math.sin(t * 9) * 0.3); g.beginPath(); g.moveTo(-9, 6); g.quadraticCurveTo(-7, -11, 0, -11); g.quadraticCurveTo(7, -11, 9, 6); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 9, 2.6, 0, 7); g.fill(); } else if (hm.purr > 0) { g.fillStyle = '#ffd9b8'; g.beginPath(); g.arc(0, 1, 9, 0, 7); g.moveTo(-9, -1); g.lineTo(-8, -12); g.lineTo(-1, -7); g.moveTo(9, -1); g.lineTo(8, -12); g.lineTo(1, -7); g.fill(); } else { const k = Math.abs(Math.sin(t * 8.6)) * 0.42; g.strokeStyle = last && Math.sin(t * 22) > 0 ? '#ffb04a' : '#c8ffd8'; g.lineWidth = 3; for (const s of [-1, 1]) { g.save(); g.rotate(s * (0.12 + k)); g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -13); g.stroke(); g.beginPath(); g.ellipse(s * 1.5, 7, 3.4, 4.6, 0, 0, 7); g.stroke(); g.restore(); } } }
      else { g.strokeStyle = '#ffd0c4'; g.lineWidth = 3; g.beginPath(); g.moveTo(-5, 10); g.quadraticCurveTo(-1, 13, 2, 8); g.quadraticCurveTo(3, 4, 7, 1); g.quadraticCurveTo(11, -5, 6, -11); g.quadraticCurveTo(-1, -15, -6, -9); g.stroke(); g.beginPath(); g.arc(1, -4, 4.6, 3.6, 7.4); g.stroke(); const p = (t * 1.6) % 1; g.globalAlpha = 1 - p; g.lineWidth = 2; g.beginPath(); g.arc(-6, 0, 6 + p * 9, 2.4, 3.9); g.stroke(); }
      g.restore(); const s = al ? '聽到了！' : hm.ring > 0 ? '噹──' : hm.purr > 0 ? '呼嚕～' : hm.pour > 0 ? '嘩啦' : hm.snip > 0 ? '喀嚓喀嚓' : m > 0 ? '……' : '他在聽'; CM.text(g, x - 4, y + 36, s, on ? '#c8ffd8' : '#ffb0a4', 13, on ? 0.9 : 0.75 + 0.25 * Math.sin(t * 7));
    },
  });
}
// 回憶的圖：刻著兩個名字的剪刀
function lqNames(g, w, h, t) {
  g.fillStyle = CT.lg(g, 0, 0, 0, h, [[0, '#8a6a48'], [1, '#5a3e28']]); g.fillRect(0, 0, w, h); const R = rng(4); g.strokeStyle = 'rgba(40,22,12,0.35)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = h * (i + 0.5) / 9; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(w / 2, y + (R() - 0.5) * 12, w, y); g.stroke(); } CT.glow(g, w * 0.5, h * 0.42, h * 0.8, '#ffdca0', 0.4);
  g.save(); g.translate(w * 0.5, h * 0.47); g.rotate(-0.5 + Math.sin(t * 0.8) * 0.01); const s = h * 0.0105; g.scale(s, s); g.lineJoin = 'round'; for (const k of [-1, 1]) { g.save(); g.rotate(k * 0.16); g.fillStyle = k < 0 ? '#b9b3a8' : '#cbc5ba'; g.strokeStyle = CT.ink; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-3, 4); g.lineTo(-k * 1, -46); g.lineTo(3.6, 4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(150,80,40,0.5)'; g.beginPath(); g.ellipse(0, -16, 1.6, 6, 0, 0, 7); g.ellipse(1, -30, 1, 3, 0, 0, 7); g.fill(); g.strokeStyle = '#3a2a24'; g.lineWidth = 7; g.beginPath(); g.ellipse(-k * 7, 23, 8, 14, k * 0.25, 0, 7); g.stroke(); g.strokeStyle = '#6a4a34'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(-k * 7, 23, 8, 14, k * 0.25, 0, 7); g.stroke(); g.restore(); } g.fillStyle = '#8a7a6a'; g.beginPath(); g.arc(0, 2, 3.4, 0, 7); g.fill(); g.stroke(); g.restore();
  const k = smooth(clamp((t - 0.7) / 0.5, 0, 1)); g.save(); g.globalAlpha = k; for (const [x, y, n, r] of [[0.24, 0.72, '阿　劉', -0.06], [0.76, 0.72, '阿　月', 0.06]]) { g.save(); g.translate(w * x, h * y); g.rotate(r); g.fillStyle = '#f4e6c4'; g.fillRect(-h * 0.17, -h * 0.085, h * 0.34, h * 0.17); g.fillStyle = '#7a3a2a'; g.font = `900 ${h * 0.09}px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, 2); g.restore(); } g.restore();
}
// 矇著眼睛剪茶花的少年
function lqEyes(g, w, h, t) {
  g.fillStyle = CT.lg(g, 0, 0, 0, h, [[0, '#f0dcb4'], [1, '#c89a68']]); g.fillRect(0, 0, w, h); const R = rng(9); for (let i = 0; i < 34; i++) { const x = R() * w, y = h * (0.72 + R() * 0.26), s = 5 + R() * 6; g.save(); g.translate(x, y); g.rotate(R() * 6); g.fillStyle = ['#e0506a', '#f08a9a', '#ffc4cc'][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(Math.cos(k * 1.257) * s * 0.6, Math.sin(k * 1.257) * s * 0.6, s * 0.55, s * 0.42, k * 1.257, 0, 7); g.fill(); } g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(0, 0, s * 0.24, 0, 7); g.fill(); g.restore(); }
  const m = castOf('m_liu'), K = h * 0.021, x = w * 0.5, y = h * 1.12; m.h.hold = null; m.h.moving = false; m.draw(g, x, y, K, { psi: Math.PI / 2, look: Math.PI / 2, mood: M_('calm snip'), cam: 1, eo: 0.02 }); const J = K * 37.5, by = y - J; g.save(); g.translate(x, by); g.fillStyle = '#f8f2e4'; g.strokeStyle = CT.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(-K * 9.6, -K * 1.5); g.quadraticCurveTo(0, K * 1.6, K * 9.6, -K * 1.5); g.lineTo(K * 9.6, K * 2.4); g.quadraticCurveTo(0, K * 5.4, -K * 9.6, K * 2.4); g.closePath(); g.fill(); g.stroke(); g.restore(); CT.ink2(g, '一百朵', w * 0.84, h * 0.2, h * 0.1, '#7a3a2a');
}
