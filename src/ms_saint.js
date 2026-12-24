// ================= 第一名　花聖「一枝春」 =================
// 雲上面，一棵老梅樹，一朵花都沒有。他就坐在樹下，早就知道你來了。這一枝花偷不走，只能等它開。
//   ・坐上第十一個樹墩，陪他一起慢慢眨眼（按住＝閉上眼睛，放開＝張開）。貓跟喜歡的人才會這樣眨眼
//   ・眨對了，花就長一點。春、夏、秋、冬，陪他坐完四個季節
//   ・每個季節都有會動的東西來鬧你，還會跑出一顆很想按的按鈕……按下去也沒關係，這一季再坐一次就好
//   ・搖桿一動，就是站起來：「急了。」
const SGE = { W: 8.8, L: 12.6, tree: { x: 4.5, z: 2.9 }, sage: { x: 5.78, z: 5.0 }, cat: { x: 3.18, z: 5.6, h: 0.41 }, pond: { x: 6.25, z: 7.5 }, box: { x: 3.4, z: 7.2 } };
SGE.seat = { x: SGE.sage.x - 0.2, z: SGE.sage.z + 0.12, fx: SGE.sage.x - 0.62, fz: SGE.sage.z + 0.42, eye: 1.45, ez: SGE.sage.z, h: 0.42, sit: 0.364, ang: 2.72, fz2: SGE.sage.z + 0.42 };
SGE.king = { x: SGE.tree.x - 1.32, z: SGE.tree.z + 0.34, h: 1.14 };
SGE.stumps = [[1.05, 5.5], [1.2, 7.1], [2.3, 8.35], [4.65, 8.85], [6.3, 9.15], [7.85, 7.35], [8.05, 5.6], [7.6, 3.95], [1.35, 4.2]];
// 每一季：睜著、閉上、閉著、張開各幾秒，要眨對幾次，誰來鬧你
const SGE_S = [
  { k: '春', T: [1.0, 1.3, 1.1, 1.2], n: 2, tempt: 'fly', label: '拍蝴蝶', say: '……慢慢來。', gag: '蝴蝶，是春天的。' },
  { k: '夏', T: [0.9, 1.2, 1.0, 1.1], n: 2, tempt: 'fish', label: '撈魚', say: '……蟬，叫得真用力。', gag: '……洗把臉也好。' },
  { k: '秋', T: [1.1, 1.4, 1.2, 1.3], n: 2, tempt: 'squir', label: '追松鼠', say: '葉子落了。不用追。', gag: '牠每年都來。你追不到的。' },
  { k: '冬', T: [1.2, 1.6, 1.6, 1.5], n: 2, tempt: 'box', label: '鑽紙箱', say: '……冷嗎？再坐一下。', gag: '冬天，本來就該睡覺。呵。' },
];
const spShut = (T, u) => { const [a, b, c, d] = T; return u < a ? 0 : u < a + b ? smooth((u - a) / b) : u < a + b + c ? 1 : u < a + b + c + d ? 1 - smooth((u - a - b - c) / d) : 0; };

class SaintAtShop extends MsMaster {
  constructor(hm) { super(hm, { x: SGE.seat.fx * TS, y: SGE.seat.fz * TS, dir: 'down', speed: 13, range: 3, half: 0.4 }); this.blind = true; this.deaf = 1e9; this.ang = SGE.seat.ang; this.at = SGE.seat; this.sitK = 1; this.wantSit = true; }
  hearHome() { } goSee() { } spot() { }
  update(dt, hm) { super.update(dt, hm); this.blind = true; const e = hm.sit ? hm.sit.sage : this.nap || 0; const s = this.sitK > 0.5 && this.at, a = Math.atan2(hm.cat.y - 2 - SGE.seat.z * TS, hm.cat.x - SGE.seat.x * TS); this.film = { eo: Math.max(0.02, 1 - e), psi: s ? 2.05 : undefined, look: s ? 2.05 + clamp(wrapA(a - 2.05), -1.1, 0.6) : undefined, lookY: s ? -0.15 : 0, up: 0, k: 1 }; }
  *life(hm) {
    if (!hm.hi) { hm.hi = 1; yield* this.wait(1.4, () => this.feel('calm', 'hearsit')); this.talk(hm.MS.got ? '……又來了。坐。' : '……來了。', 2.0); yield* this.wait(2.6, () => this.feel('smile', 'hearsit')); if (!hm.MS.got) this.talk('樹下，有個位子。', 2.4); }
    for (;;) { if (hm.missed) { hm.missed = null; this.talk('……拿去吧。', 1.8); } yield* this.wait(3, dt => { this.feel(hm.sit ? 'tender' : 'calm', 'hearsit'); if (!hm.sit) { this.nt = (this.nt || 0) + dt; this.nap = spShut([2.4, 1.3, 1.2, 1.3], this.nt % 7); } else this.nap = 0; }); }
  }
}

// ---------- 坐著：一起慢慢眨眼 ----------
class SpringSit {
  constructor(hm) { this.k = 'sit'; this.hm = hm; this.i = hm.spI; this.n = 0; this.u = 0; this.t = 0; this.eye = 0; this.sage = 0; this.hold = false; this.err = 0; this.st = 'in'; this.miss = 0; this.tp = null; this.done = {}; this.label = null; hm.sit = this; const me = this; this.fn = (type, e) => me.input(type, e); Input.release(); Input.game = this.fn; }
  get S() { return SGE_S[this.i]; } get P() { return this.S.T.reduce((a, b) => a + b, 0); } get need() { return this.hm.MS.got ? 1 : this.S.n; }
  input(type, e) {
    const hm = this.hm; if (hm.sc.zone !== hm || hm.tr !== this) { if (Input.game === this.fn) Input.game = null; return false; }
    if (type === 'down') { this.hold = true; this.px = [e.clientX, e.clientY]; return true; } if (type === 'up') { this.hold = false; this.px = null; return true; }
    if (type === 'move') { if (this.px && Math.hypot(e.clientX - this.px[0], e.clientY - this.px[1]) > 74 && this.st === 'sit') this.stand(1); return true; }
    if (type === 'key') { if (/^(arrow|[wasd]$)/.test(e)) { if (this.st === 'sit') this.stand(1); } else if (e === ' ' || e === 'enter' || e === 'e') { if (e === 'e' && this.label) this.act(); else this.hold = true; } return true; } if (type === 'keyup') { this.hold = false; return true; } return true;
  }
  // 忍不住了
  act() { const q = this.tp; if (!q || q.on || this.st !== 'sit') return; q.on = 1; this.label = null; this.st = 'gag'; this.hold = false; const hm = this.hm; const rs = hm.run.stats; rs.spGag = (rs.spGag || 0) | 1 << this.i; hm.gagN = (hm.gagN || 0) + 1; this.g = spGags[q.k](hm, this); this.g.next(); }
  stand(rash) { const hm = this.hm, c = hm.cat; this.end(); hm.sit = null; hm.tr = null; if (rash) { hm.sai.talk('……急了。', 1.8); UI.toast('一動就站起來了！想坐，再坐回去就好', 2400); } const s = hm.dropSpot(-0.4, 1); if (s) hm.hopTo(s[0], s[1], s[2]); c.play = null; }
  end() { if (Input.game === this.fn) Input.game = null; Input.release(); this.label = null; this.hm.focus = null; }
  tempt() { const k = this.S.tempt; if (this.done[k]) return; this.done[k] = 1; this.tp = { k, t: 0, on: 0, x: 0, z: 0 }; }
  tick(hm, dt) {
    const c = hm.cat, H = SGE.cat; this.t += dt; const wide = R3.W > R3.H; if (this.st !== 'out') hm.focus = this.fc || { x: 4.5, z: wide ? 5.5 : 5.75, zoom: wide ? 1.16 : 0.9 }; c.inv = 1; if (this.sayT > 0) this.sayT -= dt;
    if (this.g) { const r = this.g.next(dt); if (r.done) { this.g = null; if (this.st === 'gag') { this.st = 'sit'; this.u = 0; this.n = 0; this.err = 0; this.tp = null; } } }
    if (this.st === 'gag' || this.st === 'out') { this.sage += (0 - this.sage) * Math.min(1, dt * 4); return; }
    if (this.st !== 'fin') { c.x = H.x * TS; c.y = H.z * TS; c.h = H.h; c.top = true; } c.moving = c.running = false; c.t += dt; const cold = this.i === 3 && this.st === 'sit' ? 1 : 0, look = this.tp && this.tp.k === 'fly' ? 0.1 : 0; this.eye = clamp(this.eye + (this.hold ? dt / 0.95 : -dt / 0.85), 0, 1);
    if (this.st !== 'fin' || !this.catFree) c.play = { n: 'sit', o: { eo: Math.max(0.02, 1.06 * (1 - this.eye)), lid: 0.12 + this.eye * 0.3, smile: 0.35 + this.eye * 0.55, cam: 0.42, look, np: 1.08 - this.eye * 0.05, pu: this.tp ? 1 : 0.6, er: this.tp && !this.tp.on ? 0.25 * Math.sin(this.t * 7) : 0, el: 0, ty: cold ? 0.3 : 0.7, tb: 0.5 }, psi: 0.42, k: 1.5 }; c.dir = 'right';
    if (this.st === 'in') { if (this.t > 1.2) { this.st = 'sit'; this.u = 0; if (!hm.tips.br) { hm.tips.br = 1; hm.sai.talk('跟我一起，慢慢眨眼。', 2.6); } } }
    else if (this.st === 'sit') {
      if (this.t < 1.2) return; this.u += dt; this.sage = spShut(this.S.T, this.u); this.err += Math.abs(this.eye - this.sage) * dt; if (this.tp) this.tp.t += dt;
      if (this.tp && !this.tp.on) { const q = this.tp, T = this.P * 1.55; this.label = q.t > 1.0 && q.t < T ? this.S.label : null; if (q.t > T + 1.0) { this.tp = null; hm.heldN = (hm.heldN || 0) + 1; hm.fx.text(c.x, c.y - 22, '忍住了！', '#ffe9a8', 1.2, 0.55); SFX.play('coin'); } }
      if (this.u >= this.P) {
        const e = this.err / this.P; this.u = 0; this.err = 0; if (e < 0.27) { this.n++; this.miss = 0; hm.flow.push({ t: 0, g: e < 0.15 ? 1.3 : 1 }); SFX.tone([523, 587, 659, 784, 880, 988, 1046][Math.min(6, this.i * 2 + this.n - 1)], 1.1, { vol: 0.07, type: 'sine' }); if (e < 0.15) hm.fx.hearts(c.x + 8, c.y - 14, 2); if (this.n === 1 && !this.done[this.S.tempt]) this.tempt(); else if (this.n >= this.need && !this.tp) this.turn(); }
        else { this.miss++; if (this.miss % 2 === 1) hm.sai.talk(pick(['……不急。', '看我的眼睛。', '再一次。']), 1.6); }
      }
      if (this.n >= this.need && !this.tp && this.u < 0.05) { this.turn(); }
    } else if (this.st === 'turn') { this.sage += (0 - this.sage) * Math.min(1, dt * 4); if (this.t > 3.0) { this.st = 'sit'; this.u = 0; this.err = 0; this.t = 1.3; hm.sai.talk(this.S.say, 2.2); } }
  }
  // 換一個季節
  turn() { const hm = this.hm; if (this.st !== 'sit') return; this.label = null; this.n = 0; this.t = 0; this.tp = null; SFX.noise(1.6, { vol: 0.07, freq: 900 }); SFX.play('chime'); if (this.i >= 3) { this.st = 'fin'; this.g = spBloom(hm, this); this.g.next(); return; } this.st = 'turn'; this.i++; hm.spI = this.i; hm.spT = 0; }
}

// ---------- 四個忍不住 ----------
const spHop = function* (hm, x, z, h) { const c = hm.cat; c.play = null; hm.hopTo(x, z, h, { quiet: true }); while (c.jump) { const dt = yield; c.move(dt, hm, false); } };
const spRun = function* (hm, pts, sp = 46, fast = true) { const c = hm.cat; c.play = null; c.top = false; c.h = 0; for (const [x, z] of pts) for (;;) { const dt = yield, dx = x * TS - c.x, dy = z * TS - c.y, d = Math.hypot(dx, dy); if (d < 1.6) break; const s = Math.min(d, sp * dt); c.x += dx / d * s; c.y += dy / d * s; c.moving = true; c.running = fast; c.t += dt; c.dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'; } c.moving = c.running = false; };
const spHold = function* (t, f) { while (t > 0) { const dt = yield; t -= dt; if (f) f(dt, t); } };
const spBack = function* (hm) { const c = hm.cat; if (Math.hypot(c.x / TS - SGE.cat.x, c.y / TS - SGE.cat.z) > 0.9) yield* spRun(hm, [[SGE.cat.x + (c.x / TS > SGE.cat.x ? 0.75 : -0.75), SGE.cat.z + 0.42]], 30, false); yield* spHop(hm, SGE.cat.x, SGE.cat.z, SGE.cat.h); };
const spGags = {
  *fly(hm, S) { const c = hm.cat, q = S.tp; S.fc = null; for (let i = 0; i < 3; i++) { yield* spHold(0.5, (dt, t) => { c.play = { n: 'reach', o: { ay: 17 + 6 * Math.sin(t * 12), by: 13, cam: 0.2, eo: 1.2, pu: 1 }, k: 3, psi: 0.5 }; }); SFX.noise(0.05, { vol: 0.08, freq: 1500 }); hm.fx.text(c.x + 6, c.y - 20, ['拍', '拍！', '拍！！'][i], '#ffe9f2', 0.7, 0.5 + i * 0.1); } q.away = 0.01; hm.sai.talk(S.S.gag, 2.2); hm.sai.feel('laugh', 'hearsit', 1.6); yield* spHold(1.6, () => { c.play = { n: 'sit', o: { look: 0.8, np: 1.3, eo: 1.1, er: 0.6, el: 0.6 }, k: 2, psi: 0.6 }; }); },
  *fish(hm, S) { const c = hm.cat, P = SGE.pond; S.fc = { x: 4.7, z: 6.7, zoom: 0.86 }; yield* spHop(hm, SGE.cat.x + 0.8, SGE.cat.z + 0.55, 0); yield* spRun(hm, [[4.4, 7.1], [P.x - 1.12, P.z - 0.1]]); c.dir = 'right'; for (let i = 0; i < 3; i++) { yield* spHold(0.36, () => { c.play = { n: 'reach', o: { ay: 2, cam: 0.1, eo: 1.2, pu: 1 }, k: 3, psi: 0.15 }; }); hm.spSplash(P.x - 0.4, P.z - 0.1, 8 + i * 5); SFX.noise(0.2, { vol: 0.14, freq: 1100 }); } hm.fx.text(c.x + 8, c.y - 16, '噗嚕！', '#c8ecff', 1.0, 0.7); SFX.play('meowR'); yield* spHold(0.5, () => { c.play = { n: 'sit', o: { shake: 1, eo: 0.05 }, k: 2.4, psi: 0.5 }; }); yield* spHold(0.5, () => { c.play = { n: 'sit', o: { shake: 1, eo: 0.05, cam: 0.6 }, k: 2.4, psi: 0.9 }; }); hm.sai.talk(S.S.gag, 2.2); yield* spRun(hm, [[4.4, 7.0], [SGE.cat.x + 0.8, SGE.cat.z + 0.6]], 34, false); S.fc = null; yield* spBack(hm); },
  *squir(hm, S) { const c = hm.cat, q = S.tp; S.fc = { x: 4.8, z: 6.0, zoom: 0.96 }; yield* spHop(hm, SGE.cat.x + 0.3, SGE.cat.z + 0.95, 0); q.flee = 0.01; yield* spRun(hm, [[4.3, 6.7], [5.4, 6.35], [6.9, 6.1]], 62); SFX.play('step'); yield* spHold(0.8, () => { c.play = { n: 'sit', o: { look: 0.6, np: 1.35, eo: 1.2, pu: 1 }, k: 2, psi: -0.6 }; }); hm.leafOn = 1; hm.fx.text(c.x, c.y - 18, '……', '#ffd8a0', 1.0, 0.6); hm.sai.talk(S.S.gag, 2.4); hm.sai.feel('laugh', 'hearsit', 1.6); yield* spHold(1.0, () => { c.play = { n: 'sit', o: { lid: 0.4, eo: 0.8, np: 1.05 }, k: 2, psi: 1.0 }; }); yield* spRun(hm, [[5.4, 6.35], [4.3, 6.6], [SGE.cat.x + 0.6, SGE.cat.z + 0.85]], 32, false); S.fc = null; yield* spBack(hm); yield* spHold(0.5); hm.leafOn = 0; },
  *box(hm, S) { const c = hm.cat; S.fc = { x: 3.9, z: 6.3, zoom: 0.8 }; yield* spHop(hm, SGE.box.x, SGE.box.z, 0.07); hm.inBox = 1; CATV.purrOnce(0.8, 5); c.play = { clip: 'boxIdle', psi: 1.05 }; let k = 0; yield* spHold(6.4, dt => { k += dt; c.top = true; c.h = 0.07; if (k > 1.2 && !S.bs) { S.bs = 1; hm.sai.talk(S.S.gag, 2.6); hm.sai.feel('laugh', 'hearsit', 2); } }); S.bs = 0; hm.inBox = 0; S.fc = null; yield* spHop(hm, SGE.cat.x + 0.55, SGE.cat.z + 0.72, 0); yield* spBack(hm); },
};
// ---------- 花開了 ----------
function* spBloom(hm, S) {
  const n = hm.sai, c = hm.cat, k = hm.king, K = SGE.king, wide = R3.W > R3.H; hm.spDone = 1; if (!hm.gagN && hm.heldN >= 4) hm.run.stats.spYear = (hm.run.stats.spYear || 0) + 1; S.fc = null; yield* spHold(1.4, () => n.feel('calm', 'hearsit')); n.talk('……開了。', 2.4); S.fc = wide ? { x: K.x + 1.0, z: 2.95, zoom: 0.86 } : { x: K.x + 0.5, z: K.z + 1.3, zoom: 0.64 }; yield* spHold(1.9, () => n.feel('smile', 'hearsit')); hm.bud = 0.01; SFX.play('chime'); SFX.tone(1318, 1.6, { vol: 0.05, type: 'sine' }); yield* spHold(2.0); hm.bloom = 0.01; SFX.noise(2.6, { vol: 0.05, freq: 2400 }); S.fc = { x: 4.6, z: wide ? 5.2 : 4.9, zoom: wide ? 1.26 : 1.02 }; yield* spHold(3.4, () => n.feel('moved', 'hearsit'));
  // 他站起來，折下那一枝
  n.busy = 1; n.cut((function* () { yield* n.rise(); yield* n.go(5.2, 4.35); yield* n.go(3.95, 3.98); yield* n.turn(-Math.PI / 2 - 0.5); n.talk('江南無所有……', 2.4); yield* n.wait(1.6, () => n.feel('tender', 'raise')); hm.cutK = 1; SFX.tone(700, 0.08, { vol: 0.1, type: 'triangle', to: 300 }); yield* n.wait(0.6, () => n.feel('tender', 'raise')); yield* n.go(4.26, 5.4); yield* n.turn(Math.PI - 0.1); hm.cutK = 2; yield* n.wait(0.5, () => n.feel('tender', 'kneel')); n.talk('聊贈一枝春。', 3.0); hm.giveOk = 1; for (;;) { const dt = yield; void dt; n.feel('tender', 'give'); if (hm.kingOn) break; } n.busy = 0; yield* n.wait(0.8, () => n.feel('smile', 'nod')); n.talk('……這一枝，是你等來的。', 2.6); yield* n.wait(2.4, () => n.feel('tender', 'nod')); yield* n.go(SGE.seat.fx, SGE.seat.fz); yield* n.sit(SGE.seat); n.talk('回去吧。天，快亮了。', 2.6); hm.gave = 1; })());
  S.catFree = 0; while (!hm.giveOk) yield; S.fc = { x: 3.8, z: wide ? 4.6 : 5.8, zoom: wide ? 1.0 : 0.76 }; k.hid = 1; k.avail = true; S.label = '叼'; S.act = () => { if (S.took) return; S.took = 1; S.label = null; }; while (!S.took) yield; S.st = 'out'; S.end(); hm.sit = null; hm.tr = null; k.avail = true; { const q = hm.F.find(b => b.id === 'stc'); if (q) q.top = 1; } k.x = c.x / TS + 0.3; k.z = c.y / TS; k.h = c.h; c.inv = 3; hm.takeKing(k); hm.cutK = 3; hm.spLeft = 1;
}
Object.assign(MsHome.prototype, {
  spSplash(x, z, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 0.3 + Math.random() * 0.9; this.wdr.push({ x, y: 0.08, z, vx: Math.cos(a) * v, vy: 1.4 + Math.random() * 1.4, vz: Math.sin(a) * v * 0.7, t: 0 }); } },
  // 從他手上叼過來（跟平常叼花一樣算）
  takeKing(f) { this.tr = null; this.target = { kind: 'flower', o: f }; Home.prototype.action.call(this); },
});

msShop('saint', {
  name: '一枝春', motto: '江南無所有，聊贈一枝春', W: SGE.W, L: SGE.L, gate: { x: 1.45, z: 12.12 }, panel: ['#7a8a5a', '#4a5a3a', '#26301e'], slow: 0.03,
  hello: hm => (hm.pt ? '梅樹上掛著燈籠。每一個樹墩上，都坐著人……每一個人，都帶了貓' : hm.MS.got ? '雲還是一樣白。他好像，一直都坐在那裡' : '雲的上面，有一間小茅屋，和一棵好老的梅樹。……樹上一朵花都沒有'),
  rooms: [{ id: 'top', name: '雲上', z0: 0, z1: 12.6 }], walls: [], shots: { top: { x: 4.4, z0: 7.0 } },
  stuff: hm => [
    { id: 'tree', model: { k: 'stree', x: SGE.tree.x, z: SGE.tree.z }, name: '老梅樹', x0: SGE.tree.x - 0.42, z0: SGE.tree.z - 0.36, x1: SGE.tree.x + 0.38, z1: SGE.tree.z + 0.34, y0: 0, y1: 2.6, vis: [] }, { id: 'hut', model: { k: 'shut', x: 1.72, z: 1.5 }, name: '茅屋', x0: 0.4, z0: 0.6, x1: 3.0, z1: 2.36, y0: 0, y1: 1.9, vis: [] },
    { id: 'st0', model: { k: 'sstump', x: SGE.sage.x, z: SGE.sage.z }, name: '樹墩', soft: 1, block: 1, x0: SGE.sage.x - 0.32, z0: SGE.sage.z - 0.3, x1: SGE.sage.x + 0.32, z1: SGE.sage.z + 0.3, y0: 0, y1: 0.39, vis: [] }, { id: 'stc', model: { k: 'sstump', x: SGE.cat.x, z: SGE.cat.z, r: 0.6 }, name: '第十一個樹墩', x0: SGE.cat.x - 0.33, z0: SGE.cat.z - 0.31, x1: SGE.cat.x + 0.33, z1: SGE.cat.z + 0.31, y0: 0, y1: SGE.cat.h, vis: [] },
    ...SGE.stumps.map(([x, z], i) => ({ id: 'su' + i, model: { k: 'sstump', x, z, r: i % 6 }, name: '樹墩', x0: x - 0.32, z0: z - 0.3, x1: x + 0.32, z1: z + 0.3, y0: 0, y1: 0.41, top: 1, vis: [] })), { id: 'spond', nodraw: 1, name: '小水池', x0: SGE.pond.x - 0.82, z0: SGE.pond.z - 0.5, x1: SGE.pond.x + 0.86, z1: SGE.pond.z + 0.5, y0: -0.2, y1: 0.01, vis: [] },
    ...(partyOn(hm.run) ? [{ id: 'feast', model: { k: 'sfeast', x: PTY.mat.x, z: PTY.mat.z }, name: '野餐', x0: PTY.mat.x - 0.94, z0: PTY.mat.z - 0.56, x1: PTY.mat.x + 0.94, z1: PTY.mat.z + 0.56, y0: 0, y1: 0.2, vis: [] }] : []),
  ],
  flowers: hm => [
    { id: 'king', king: 1, re: -1, t: 'onespring', x: SGE.king.x, z: SGE.king.z, h: SGE.king.h, vase: 'none', reach: 9, r: 1.6, fresh: 1.6, mk: 0.5 }, ...(partyOn(hm.run) ? [] : [
    { id: 'sp1', t: 'camellia', x: 0.55, z: 3.05, h: 0, vase: 'pot', sx: 1.0, sz: 3.45, fresh: 1.4 }, { id: 'sp2', t: 'iris', x: 8.05, z: 8.0, h: 0, vase: 'pot', sx: 7.6, sz: 7.9, fresh: 1.4 }]),
  ],
  toys: hm => [],
  mems: hm => [
    { id: 'mail', x: 1.5, z: 2.85, h: 0, r: 0.85, title: '門口的十封信', text: ['信箱裡，每年都會有十封信。', '寄信的人都不一樣，寫的都是同一句話：', '「老師，我的店，今天也開著。」'], draw: spMail },
    { id: 'seat', x: 2.15, z: 5.0, h: 0, r: 0.72, title: '第十一個樹墩', text: ['樹下有十一個樹墩。十個，坐過他的學生。', '最後一個，五十年來一直空著。', '上面刻著：「留給不請自來的。」'], draw: spSeat },
  ],
  start(hm) { hm.wdr = []; hm.flow = []; hm.leaf = []; hm.sw = [0, 0, 0, 0]; hm.spI = 0; hm.bud = 0; hm.bloom = 0; hm.cutK = 0; hm.leafOn = 0; hm.inBox = 0; hm.pt = 0; if (hm.pals) partyStart(hm); },
  init(hm) { hm.loud = 0.3; const k = hm.king; k.avail = false; k.hid = 1; hm.spT = 0; if (partyOn(hm.run)) { partyInit(hm); return; } hm.pal.put(1.05, 7.95, 0, 'right'); hm.sai = new SaintAtShop(hm); hm.folk.push(hm.sai); hm.spT = 0; },
  see: () => 0, takeSay: '這一枝，不是偷來的。……是等來的',
  bye(hm) { if (hm.pt && typeof CGW !== 'undefined') { CGW.coatMax = 10; CGW.coatS = 1024; } if (hm.pt) C3LV = hm.lv0; if (hm.sit) { hm.sit.end(); hm.sit = null; } },
  tick(hm, dt) {
    const c = hm.cat, S = hm.sit; hm.spT += dt; if (hm.pt) partyTick(hm, dt); const on = S || hm.spOn || hm.pt, i = hm.pt ? 0 : hm.spDone ? 3 : hm.spI; if (S) hm.spOn = 1; for (let j = 0; j < 4; j++) { const w = on && j === i ? 1 : 0; hm.sw[j] += clamp(w - hm.sw[j], -dt / 2.2, dt / 2.2); }
    if (hm.bud > 0) hm.bud = Math.min(1, hm.bud + dt / 1.8); if (hm.bloom > 0) hm.bloom = Math.min(1, hm.bloom + dt / 3.6);
    for (const f of hm.flow) f.t += dt / 1.7; hm.flow = hm.flow.filter(f => f.t < 1); for (const d of hm.wdr) { d.t += dt; d.vy -= 6.5 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; } hm.wdr = hm.wdr.filter(d => d.t < 2 && d.y > 0);
    // 落葉、雪、花瓣
    const w = hm.sw, rate = w[2] * 7 + w[3] * (hm.spDone ? 3 : 22) + w[0] * 3 + (hm.bloom > 0.3 ? 9 : 0); hm.lfT = (hm.lfT || 0) + rate * dt; while (hm.lfT > 1) { hm.lfT--; const snow = w[3] > 0.4 && !(hm.bloom > 0.3), pet = hm.bloom > 0.3 || w[0] > 0.4; if (hm.leaf.length < 90) hm.leaf.push(snow ? { k: 's', x: Math.random() * 10.4 - 0.8, y: 3.6, z: Math.random() * 9 + 1, vx: 0, vy: -0.55 - Math.random() * 0.4, r: Math.random() * 6, t: 0 } : { k: pet ? 'p' : 'l', x: SGE.tree.x + (Math.random() - 0.5) * 3.4, y: 1.6 + Math.random() * 1.2, z: SGE.tree.z + (Math.random() - 0.3) * 1.4, vx: -0.25 + Math.random() * 0.7, vy: -0.4 - Math.random() * 0.2, r: Math.random() * 6, t: 0, c: Math.floor(Math.random() * 3) }); }
    for (const q of hm.leaf) { q.t += dt; q.x += (q.vx + Math.sin(q.t * 2.3 + q.r) * 0.35) * dt; q.y += q.vy * dt; q.z += (q.k === 's' ? 0 : 0.28) * dt; if (q.y < 0.02) { q.y = 0.02; q.vy = 0; q.vx = 0; q.gone = (q.gone || 0) + dt; } } hm.leaf = hm.leaf.filter(q => !(q.gone > (q.k === 's' ? 0.3 : 2.4)));
    if (S && S.tp && S.tp.k === 'squir' && S.tp.flee) S.tp.flee += dt; if (S && S.tp && S.tp.away) S.tp.away += dt;
    // 春把紙箱推過來
    if (S && S.i === 3 && S.tp && !hm.bx) { hm.bx = { z: 11.6, on: 0 }; const P = hm.pal; P.home = null; P.run((function* () { yield* P.walk([[2.0, 9.9], [SGE.box.x, 11.3]], 78); hm.bx.on = 1; hm.bx.z = 10.7; yield* P.walk([[SGE.box.x, SGE.box.z + 0.62]], 40); hm.bx.on = 2; hm.bx.z = SGE.box.z; P.say('（……推。）', 1.6); yield* P.hold(0.6); yield* P.walk([[2.75, 7.5]], 40); })()); } if (hm.bx && hm.bx.on === 1) hm.bx.z = Math.max(SGE.box.z, hm.pal.Z - 0.62);
    // 你沒有進去的話，春就自己進去睡了
    if (hm.bx && hm.bx.on === 2 && !hm.inBox && !hm.bx.own && S && S.i === 3 && !S.tp && S.st === 'sit' && !hm.pal.script) { hm.bx.own = 1; const P = hm.pal; P.run((function* () { yield* P.hold(0.5); yield* P.leap(SGE.box.x, SGE.box.z, 0.07, { dur: 0.5 }); P.say('（……暖。）', 1.8); })()); P.home = p => { if (!p.oc.play || p.oc.play.clip !== 'boxIdle' || p.oc.play.done) p.oc.play = { clip: 'boxIdle', psi: 1.05 }; }; }
    if (hm.spLeft) hm.spLeft += dt; if (hm.spLeft > 5.5 && !hm.pal.script && !hm.spBye) { hm.spBye = 1; hm.pal.say('（……春天，拿好了。）', 3.0); }
  },
  spots: hm => (hm.pt ? partySpots(hm) : hm.spDone || hm.sit || hm.sai.sitK < 0.9 ? [] : [{ kind: 'sit', label: '坐下', x: SGE.cat.x, z: SGE.cat.z + 0.1, h: 0, r: 1.0, mk: 0.85 }]),
  use(hm, k, o) { if (hm.pt) { partyUse(hm, k, o); return; } if (k !== 'sit') return; hm.tr = { k: 'sit0', t: 0, g: null, tick(h, dt) { if (!this.g) { this.g = spHop(h, SGE.cat.x, SGE.cat.z, SGE.cat.h); this.g.next(); } if (this.g.next(dt).done) h.tr = new SpringSit(h); } }; },
  skills(hm, L) { if (hm.tr) L.length = 0; },
  tips: hm => (hm.pt ? ['（……今晚，不用偷。）', '（每個人，都想摸你一下。去。）', '（你的位子，在那裡。）'] : hm.spDone ? ['（……花開的時候，沒有人在趕。）'] : ['（……）', '（坐。）', '（他閉眼睛，你就閉眼睛。慢慢的。）', '（跑出來的按鈕，都是假的。……按了也很好玩。）', '（花不是偷來的，是等來的。）']),
  song: hm => (hm.pt ? 'mshana' : hm.bloom > 0 ? 'mssaint2' : 'mssaint'),
  visit: [['……好香。', 0, 'tender nod'], ['一、一枝春前輩？！', 1, 'shock bow'], '那棵樹，五十年沒開過花了。', ['咦？可是您說過，花不是用偷的……', 1, 'doubt think'], '牠沒有偷。牠坐在樹下，陪我坐了一年。', ['一年？！牠昨天晚上才出門的耶？', 1, 'shock mouth'], '呵。……貓的一個晚上，很長的。', '這條巷子的春天，以後就放在妳店裡了。', ['……今晚，叫牠再上來一趟。花，要大家一起看。', 0, 'smile nod']],
});
MUSIC.M.mssaint = { bpm: 46, ch: [[50, 57, 62, 64], [45, 52, 57, 62], [47, 54, 59, 62], [43, 50, 57, 59]], sc: [74, 76, 78, 81, 83, 86], d: 0.2, w: 'sine', v: 0.036, pad: 0.022 };
MUSIC.M.mssaint2 = { bpm: 66, ch: [[50, 57, 62, 66], [55, 59, 62, 69], [47, 54, 62, 66], [57, 61, 64, 69]], sc: [74, 78, 81, 83, 86, 90, 93], d: 0.5, w: 'sine', v: 0.04, pad: 0.024 };
