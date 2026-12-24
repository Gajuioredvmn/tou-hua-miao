// ================= 第十名　阿吉的夜市花攤 =================
// 露天的攤子，人來人往。阿吉站在桌子後面喊價，眼睛一直往街上掃；鎮店花是掛在棚子最前面、會發光的那顆滿天星球。
//   ・人比貓高很多，可是腳很多：跟著一群人的腳走，他就看不到你
//   ・他鼻子底下（桌子前面）反而看不到
//   ・上棚頂：保麗龍箱 → 塑膠籃 → 射氣球的木板 → 棚頂，趴在最前面往下叼
//   ・不想爬：棚子後面有一捲延長線，插頭一拔整攤都暗了。他會以為是滿天星壞掉，自己把球拿下來檢查
//   ・星星一上桌表演，全部的人都在看牠
const JI_CALL = ['來喔來喔！一把五十，三把一百！', '今天現切的！香喔！', '小姐，買一把送媽媽啦！', '帥哥，道歉要用花啦！', '滿天星～滿天星～買一送一！'], JI_P = { x: 4.7, z: 2.12 };
Object.assign(HM_TOY, {
  balloon(g) { for (const [x, y, c] of [[-0.12, -0.26, '#ff5a6a'], [0.11, -0.3, '#ffd23f'], [0, -0.36, '#4fb8ff']]) { g.lineWidth = 0.012; g.beginPath(); g.moveTo(x, y + 0.1); g.quadraticCurveTo(x * 0.3, -0.1, 0, 0); g.stroke(); g.lineWidth = 0.02; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 0.085, 0.1, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(x - 0.03, y - 0.035, 0.02, 0.028, 0.4, 0, 7); g.fill(); } },
  bottle(g) { g.fillStyle = '#4f9a5a'; g.beginPath(); g.moveTo(-0.03, -0.32); g.lineTo(0.03, -0.32); g.lineTo(0.035, -0.22); g.quadraticCurveTo(0.075, -0.18, 0.07, -0.1); g.lineTo(0.065, 0); g.lineTo(-0.065, 0); g.lineTo(-0.07, -0.1); g.quadraticCurveTo(-0.075, -0.18, -0.035, -0.22); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff4dc'; g.fillRect(-0.062, -0.13, 0.124, 0.08); g.fillStyle = '#c8303a'; g.fillRect(-0.03, -0.35, 0.06, 0.035); },
  coincan(g) { g.fillStyle = '#c8ccd6'; CM.rr(g, -0.1, -0.2, 0.2, 0.2, 0.02); g.fill(); g.stroke(); g.fillStyle = '#e8564a'; g.fillRect(-0.09, -0.15, 0.18, 0.1); g.fillStyle = '#fff'; g.font = '900 0.08px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, -0.098); g.fillStyle = '#f0c23a'; for (const x of [-0.045, 0.01, 0.05]) { g.beginPath(); g.ellipse(x, -0.21, 0.035, 0.016, 0, 0, 7); g.fill(); g.stroke(); } },
  sausages(g) { g.lineWidth = 0.02; for (const [x, a] of [[-0.09, -0.2], [0.0, 0], [0.09, 0.2]]) { g.save(); g.translate(x, 0); g.rotate(a); g.strokeStyle = '#caa06a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -0.34); g.stroke(); g.strokeStyle = '#2a1c2e'; g.fillStyle = '#b8462e'; CM.rr(g, -0.036, -0.31, 0.072, 0.2, 0.035); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,220,180,0.8)'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(-0.014, -0.27); g.lineTo(-0.014, -0.16); g.stroke(); g.strokeStyle = '#2a1c2e'; g.lineWidth = 0.02; g.restore(); } },
});
Object.assign(GEST, {
  wrapit: t => { const s = Math.sin(t * 5.2); return { L: [9.2, 20.6 + s * 0.8, -2.6 - s * 0.6], R: [9.2, 20.6 - s * 0.8, 2.6 + s * 0.6], hp: -0.26, gy: -0.8, ln: 0.1 }; },
  holdup: t => ({ L: [7.6, 44.6 + Math.sin(t * 3) * 0.3, -3.8], R: [7.6, 44.6 + Math.sin(t * 3) * 0.3, 3.8], hp: 0.28, ln: -0.02, py: 0.6 }),
  holdlow: t => ({ L: [10.4, 17.6 + Math.sin(t * 2) * 0.3, -3.8], R: [10.4, 17.6 + Math.sin(t * 2) * 0.3, 3.8], hp: -0.2, ln: 0.2, gy: -0.6 }),
});

class JiAtStall extends MsMaster {
  constructor(hm) { super(hm, { x: JI_P.x * TS, y: JI_P.z * TS, dir: 'down', speed: 21, range: 7.3, half: 0.5 }); this.ang = Math.PI / 2; this.n = 0; }
  // 星星在表演：大家都在看牠
  watch(dt) { const P = this.hm.pal, a = Math.atan2(P.Z * TS - this.y, P.X * TS - this.x); this.ang = angTurn(this.ang, a, dt * 6); this.dir = angToDir(this.ang); this.turning = 0.16; this.lookAng = a; this.half = 0.24; this.range = 1.6 * TS; this.moving = false; this.feel('laugh', Math.floor(this.hm.t / 1.6) % 2 ? 'clap' : 'cheer'); }
  update(dt, hm) { if (hm.show > 0 && this.state !== 'alert' && !this.peek) { if (this.state !== 'live') { this.state = 'live'; this.path = []; this.script = null; } Human.prototype.update.call(this, dt); if (this.peekSay && (this.peekSay.t += dt) > this.peekSay.d) this.peekSay = null; this.susp = Math.max(0, this.susp - dt * 0.6); this.watch(dt); this.wasShow = 1; return; } if (this.wasShow) { this.wasShow = 0; this.lookAng = undefined; this.half = this.half0; this.range = this.range0; this.talk('好啦好啦，看完要買花喔！', 2); } super.update(dt, hm); }
  *life(hm) {
    for (;;) {
      if (hm.kingT > 0 && !this.known && (hm.kingT > 1.4 || this.near2)) { this.known = 1; yield* this.lost(hm); continue; }
      if (hm.dark) { yield* this.fix(hm); continue; }
      if (hm.missed) { const f = hm.missed; hm.missed = null; if (Math.random() < 0.6) { yield* this.missing(hm, f); continue; } }
      if (Math.hypot(this.x / TS - JI_P.x, this.y / TS - JI_P.z) > 0.2) { yield* this.go(JI_P.x, JI_P.z); yield* this.turn(Math.PI / 2); }
      this.n++; yield* this.call(hm); if (hm.dark || hm.kingT > 0) continue; yield* this.wrap(hm); if (hm.dark || hm.kingT > 0) continue; if (this.n % 2 === 0) yield* this.back(hm);
    }
  }
  stop(hm) { return hm.dark || hm.kingT > 1.4; }
  // 喊價：眼睛從左邊掃到右邊
  *call(hm) { this.talk(JI_CALL[(this.n + (hm.S.n || 0)) % JI_CALL.length], 2.2); let u = 0; yield* this.wait(8.2, dt => { u += dt; if (this.stop(hm)) return false; this.sweep(dt, Math.PI / 2, 0.86, 0.85); this.feel(u < 2.4 ? 'laugh' : 'smile', u < 2.4 ? 'raise' : u % 5 < 1.6 ? 'wave' : 'explain'); }); }
  // 有客人：低頭包花（這時候最安全）
  *wrap(hm) { hm.buyer.come(); this.talk('好！馬上包給你！', 1.7); let u = 0; yield* this.wait(6.4, dt => { u += dt; if (this.stop(hm)) return false; this.ang = angTurn(this.ang, Math.PI / 2, dt * 5); this.dir = 'down'; this.moving = false; this.feel('smile', 'wrapit'); this.half = 0.3; this.range = 1.3 * TS; }); this.half = this.half0; this.range = this.range0; if (!this.stop(hm)) { this.talk(pick(['多送你一枝啦！', '謝謝喔，再來喔！', '星星，跟客人說掰掰～']), 1.8); SFX.play('coin'); yield* this.wait(1.1, () => this.feel('happy', 'give')); } hm.buyer.leave(); }
  // 轉身到後面整理花桶
  *back(hm) { yield* this.go(5.2, 1.7); yield* this.turn(-Math.PI / 2 + 0.3); yield* this.wait(3.4, () => { if (this.stop(hm)) return false; this.feel('think', 'chin'); this.half = 0.5; this.range = 2.2 * TS; }); this.half = this.half0; this.range = this.range0; }
  // 暗掉了：拿手電筒出來，把滿天星球拿下來檢查，再走到後面接電
  *fix(hm) {
    const k = hm.king, dim = () => { this.half = 0.42; this.range = 2.5 * TS; }; dim(); this.setEmote('ex', 1.2); this.talk('欸？！怎麼暗掉了？', 1.9); yield* this.wait(1.5, () => { dim(); this.feel('shock', 'idle'); }); hm.torch = this; SFX.tone(1900, 0.03, { vol: 0.1, type: 'square' });
    if (!hm.ballDown) {
      this.talk('該不會是我的滿天星又接觸不良……', 2.3); yield* this.go(k.x, 5.72, 1.1); dim(); yield* this.turn(-Math.PI / 2); hm.torch = null; yield* this.wait(0.7, () => { dim(); this.feel('think', 'holdup'); }); k.on = 'air'; const b = [k.x, k.h, k.z], e = [k.x, 1.15, 5.34];
      yield* this.wait(1.1, (d, t) => { const u = smooth(1 - t / 1.1); dim(); this.feel('think', u < 0.45 ? 'holdup' : 'holdlow'); if (!k.avail) return false; k.x = lerp(b[0], e[0], u); k.h = lerp(b[1], e[1], u); k.z = lerp(b[2], e[2], u); }); if (k.avail) { this.talk('奇怪，沒有壞啊……先放這邊。', 2.1); yield* this.wait(0.7, () => { dim(); this.feel('doubt', 'holdlow'); }); yield* this.wait(0.7, (d, t) => { const u = smooth(1 - t / 0.7); dim(); this.feel('calm', 'holdlow'); if (!k.avail) return false; k.h = lerp(1.15, 0.33, u); k.z = lerp(5.34, 4.2, u) + Math.sin(u * Math.PI) * 0.1; }); k.on = 'steps'; k.h = 0.33; k.z = 4.06; k.x = JI_P.x; hm.ballDown = 1; SFX.play('knock'); }
      if (hm.kingT > 0) return;
    }
    // 走到後面接電：這段時間球就在台階上
    this.talk('是不是插頭掉了……我去後面看看。', 2.2); hm.torch = this; dim(); yield* this.go(2.25, 5.5); dim(); yield* this.go(2.25, 1.5); dim(); yield* this.go(3.4, 1.42); yield* this.turn(-Math.PI / 2); yield* this.wait(4.6, () => { this.feel('think', 'kneel'); this.half = 0.4; this.range = 1.2 * TS; }); hm.dark = 0; hm.torch = null; SFX.play('light'); this.talk('有了有了！誰踢到我的插頭啊！', 2.1); this.half = this.half0; this.range = this.range0; yield* this.wait(1.0, () => this.feel('happy', 'idle')); if (hm.kingT > 0) return;
    yield* this.go(2.25, 1.5); yield* this.go(2.25, 5.5); yield* this.go(k.x, 5.3); yield* this.turn(-Math.PI / 2); if (hm.kingT > 0) return;   // 掛回去
    yield* this.wait(1.4, (d, t) => { const u = smooth(1 - t / 1.4); this.feel('smile', u < 0.5 ? 'holdlow' : 'holdup'); if (!k.avail) return false; k.on = 'air'; k.h = lerp(0.33, JI_BALL.h, u); k.z = lerp(4.06, JI_BALL.z, u); }); if (k.avail) { Object.assign(k, JI_BALL, { on: 'roof' }); hm.ballDown = 0; hm.plugT = 14; this.talk('好，亮晶晶！', 1.6); } else { k.on = 'roof'; }
  }
  // 發現少了一枝：在攤子前面找一圈
  *lost(hm) {
    const k = hm.king; if (this.y / TS < 3) { this.setEmote('q', 1.2); SFX.play('q'); this.talk('咦？怎麼好像暗了一點……', 1.8); yield* this.wait(1.3, () => this.feel('doubt', 'look')); yield* this.go(2.25, 2.0, 1.1); yield* this.go(2.25, 5.5, 1.2); }
    yield* this.go(k.x - 0.1, 5.62, 1.2); yield* this.turn(-Math.PI / 2); this.setEmote('ex', 1.4); SFX.play('ex'); this.talk('我的銀河！缺了一角！！', 2.2); yield* this.wait(1.6, () => this.feel('shock', 'cheeks'));
    for (const [x, z] of [[6.4, 6.6], [3.2, 6.9]]) { yield* this.go(x, z, 1.15); const a = Math.PI / 2; this.talk(pick(['有沒有人看到會發光的花？', '是誰啦！', '往哪邊跑了？']), 1.9); yield* this.wait(3.6, (dt, t) => { this.sweep(dt, a, 1.5, 1.9); this.feel('worry', 'look'); this.half = 0.52; this.range = 5.2 * TS; }); }
    this.half = this.half0; this.range = this.range0; this.talk('……算了啦，星星本來就會跑。', 2.3); yield* this.wait(1.6, () => this.feel('laugh', 'scratch')); yield* this.go(2.25, 5.5); yield* this.go(2.25, 2.0);
  }
  *missing(hm, f) { yield* this.go(clamp(f.x, 3.4, 6.0), 2.2); yield* this.turn(Math.PI / 2); this.talk(pick(this.T.miss), 2); this.setEmote('q', 1.2); SFX.play('q'); yield* this.wait(2.2, dt => { this.feel('doubt', 'scratch'); this.sweep(dt, Math.PI / 2, 0.5, 1.6); }); this.talk(pick(this.T.missEnd), 1.8); yield* this.wait(0.8, () => this.feel('laugh', 'shrug')); }
}
const JI_BALL = { x: 4.7, z: 5.34, h: 2.08 };
// 撈金魚的小朋友：大部分時間盯著水盆，偶爾抬頭。看到你就喊媽媽
class JiKid extends HomeFolk {
  constructor(hm) { super(hm, 'kidB', 'wang', { x: 7.75 * TS, y: 7.05 * TS, dir: 'up', speed: 18, range: 4.2, half: 0.5 }); this.eyeH = 0.78; this.ang = -Math.PI / 2; this.notice = 0.8; this.sitK = 0; }
  hearHome() { } hear() { return false; }
  spot() { this.setEmote('q', 0.8); }
  onFull(hm) { this.susp = 0.2; this.shy = 5; this.talk('媽媽你看！有貓貓！', 2); this.setEmote('heart', 1.6); const j = hm.ji; if (j.state === 'live' && !(hm.show > 0) && !hm.dark && hm.kingT <= 0) { j.goSee(hm.cat.x, hm.cat.y, 1.05); j.talk('貓？星星不是在那邊嗎？', 1.9); } }
  *life(hm) { for (;;) { yield* this.wait(5.2 + Math.random() * 2.4, () => { this.look2 = 0; this.blind = true; this.ang = -Math.PI / 2; this.dir = 'up'; this.feel('happy', 'kneel'); if (hm.show > 0) return false; }); if (hm.show > 0) { this.blind = true; yield* this.wait(1.2, dt => { this.ang = angTurn(this.ang, Math.atan2(hm.pal.Z * TS - this.y, hm.pal.X * TS - this.x), dt * 6); this.dir = angToDir(this.ang); this.turning = 0.16; this.feel('happy', 'clap'); }); continue; } if (Math.random() < 0.4) this.talk(pick(['又破了……', '這隻好大隻！', '再一次！']), 1.6); this.blind = this.shy > 0; yield* this.wait(2.4, dt => { this.shy = Math.max(0, (this.shy || 0) - dt); this.sweep(dt, -Math.PI / 2 + 0.05, 0.35, 1.7); this.feel('smile', 'idle'); }); } }
}
// 來買花的人：站在攤子前面，剛好擋住阿吉
class JiBuyer {
  constructor(hm) { this.hm = hm; this.K = ['shopF', 'aman', 'shopB', 'shopD']; this.i = 0; this.w = null; }
  come() { const hm = this.hm; if (this.w || hm.show > 0) return; const w = this.w = new MsWalker(hm, this.K[this.i++ % this.K.length], { speed: 26 }), L = this.i % 2; w.x = (L ? -1.3 : hm.W + 1.3) * TS; w.y = 6.35 * TS; w.hidden = false; hm.folk.push(w); const x = this.i % 2 ? 4.05 : 5.35; w.script = (function* () { yield* w.go(x + (L ? -0.6 : 0.6), 6.1); yield* w.go(x, 4.85); yield* w.turn(-Math.PI / 2); for (;;) { yield; w.feel('smile', 'idle'); } })(); }
  leave() { const w = this.w, hm = this.hm; if (!w) return; this.w = null; const R = w.x / TS > hm.W / 2; w.script = (function* () { w.talk(pick(['謝謝老闆～', '好香喔！', '這束好漂亮。']), 1.6); yield* w.wait(0.7, () => w.feel('happy', 'hold')); yield* w.go(R ? 6.3 : 3.0, 6.1); yield* w.go(R ? hm.W + 1.6 : -1.6, 6.45); w.hidden = true; w.gone2 = 1; for (;;) yield; })(); }
}

msShop('ji', {
  name: '阿吉的夜市花攤', motto: '花要大把，人要大聲', W: 9.6, L: 13.2, gate: { x: 1.5, z: 12.3, in: [0.5, -0.45] }, hole: 1, openFront: 1, panel: ['#8a3a34', '#5a2430', '#2e1424'],
  hello: hm => (hm.MS.got ? '夜市今天也好熱鬧。那顆會發光的球，還掛在老地方' : '哇，好多腳！鎮店花就是棚子最前面、那顆會發光的滿天星球。人好多，可是都沒有人低頭看……'),
  rooms: [{ id: 'st', name: '夜市', z0: 0, z1: 13.2 }], walls: [], shots: { st: { x: 4.7, z0: 9.2 } },
  floors: [{ z0: 0, z1: 13.2, gate: null, yard: (g, w, h) => jiStreet(g, w, h, 7), north: (g, w, h) => jiBack(g, w, h) }],
  stuff: hm => [
    { id: 'table', model: { k: 'jtable', x: 4.7, z: 3.35 }, name: '花攤的桌子', x0: 3.1, z0: 2.59, x1: 6.3, z1: 3.52, y0: 0.5, y1: 1.0, top: 1, plat: { x0: 3.1, x1: 6.3, z0: 2.62, z1: 3.5 }, vis: [[3.1, 0.42, 3.44, 6.3, 1.0, 3.54], [3.1, 0.92, 2.6, 6.3, 1.0, 3.5]], legs: [[3.2, 2.68, 0.05, 0.05], [6.2, 2.68, 0.05, 0.05], [3.2, 3.42, 0.05, 0.05], [6.2, 3.42, 0.05, 0.05]], hide: { gap: 0.42 } },
    { id: 'steps', name: '花台階', nodraw: 1, x0: 3.12, z0: 3.54, x1: 6.28, z1: 4.27, y0: 0, y1: 0.33, top: 1, plat: { x0: 3.14, x1: 6.26, z0: 3.6, z1: 3.96 }, vis: [[3.14, 0.27, 3.56, 6.26, 0.33, 3.94]] },
    { id: 'poles', name: '竹竿', model: { k: 'jpole', x: 4.7, z: 3.55 }, soft: 1, x0: 2.7, z0: 1.9, x1: 6.7, z1: 5.2, y0: 2.3, y1: 2.4, vis: [] },
    ...[[2.75, 1.93], [6.65, 1.93], [2.75, 5.17], [6.65, 5.17]].map(([x, z], i) => ({ id: 'p' + i, name: '竹竿', nodraw: 1, x0: x - 0.1, z0: z - 0.1, x1: x + 0.1, z1: z + 0.1, y0: 0.5, y1: 2.3, vis: [], legs: [[x, z, 0.06, 0.06]] })),
    { id: 'roof', name: '棚頂', nodraw: 1, soft: 1, x0: 2.58, z0: 1.73, x1: 6.82, z1: 5.37, y0: 2.3, y1: 2.49, top: 1, plat: { x0: 2.62, x1: 6.8, z0: 1.8, z1: 5.32 }, vis: [[2.58, 2.4, 1.73, 6.82, 2.49, 5.37]] },
    { id: 'tub', model: { k: 'jfish', x: 7.95, z: 6.1 }, name: '撈金魚的水盆', x0: 7.15, z0: 5.64, x1: 8.75, z1: 6.56, y0: 0, y1: 0.43 },
    { id: 'cool', model: { k: 'jcool', x: 9.08, z: 5.16 }, name: '保麗龍箱', x0: 8.66, z0: 4.86, x1: 9.5, z1: 5.48, y0: 0, y1: 0.47, top: 1 },
    { id: 'crate', model: { k: 'jcrate', x: 8.15, z: 4.16 }, name: '塑膠籃', x0: 7.6, z0: 3.77, x1: 8.75, z1: 4.55, y0: 0, y1: 0.97, top: 1 },
    { id: 'board', model: { k: 'jboard', x: 8.0, z: 3.2 }, name: '射氣球的木板', x0: 7.02, z0: 2.95, x1: 8.98, z1: 3.45, y0: 0, y1: 1.74, top: 1, rail: 1, plat: { x0: 7.0, x1: 9.0, z0: 3.02, z1: 3.42 }, vis: [[7.04, 0.08, 3.14, 8.96, 1.72, 3.28]] },
    { id: 'cart', name: '香腸攤', nodraw: 1, x0: 0.35, z0: 3.1, x1: 1.75, z1: 4.05, y0: 0, y1: 1.0, vis: [[0.35, 0, 3.1, 1.75, 1.0, 4.05]] },
    { id: 'reel', model: { k: 'jreel', x: 3.4, z: 0.72 }, name: '延長線', x0: 3.1, z0: 0.55, x1: 3.7, z1: 0.92, y0: 0, y1: 0.6 },
    { id: 'bcrate', model: { k: 'jcrate', x: 6.0, z: 0.72 }, name: '塑膠籃', x0: 5.45, z0: 0.33, x1: 6.6, z1: 1.12, y0: 0, y1: 0.97, top: 1 },
  ],
  flowers: hm => [
    Object.assign({ id: 'king', king: 1, own: 1, re: -1, t: 'galaxy', on: 'roof', vase: 'glass', reach: 0.62, mk: 0.5, fresh: 1.5 }, JI_BALL),
    { id: 'st1', on: 'steps', t: 'sunflower', x: 3.55, z: 3.76, h: 0.33, vase: 'bucket', sx: 3.5, sz: 5.0 }, { id: 'st2', on: 'steps', t: 'carnation', x: 5.75, z: 3.76, h: 0.33, vase: 'bucket', sx: 5.7, sz: 5.0 }, { id: 'st3', on: 'table', t: 'lisianthus', x: 5.6, z: 3.3, h: 1.0, vase: 'bucket', sx: 5.6, sz: 2.2 }, { id: 'st4', on: 'bcrate', t: 'rose', x: 6.05, z: 0.72, h: 0.97, vase: 'bucket', sx: 5.9, sz: 1.6 },
  ],
  toys: hm => [
    { id: 'can', on: 'table', x: 4.15, z: 3.3, h: 1.0, reach: 0.4, word: '匡啷！', r: 8, art: 'coincan', snd: 'metal', say: '我的零錢！不要踩、不要踩！' }, { id: 'bal', on: 'board', x: 8.72, z: 3.22, h: 1.74, reach: 0.4, word: '砰！砰！', r: 11, art: 'balloon', snd: 'soft', say: '氣球怎麼自己破了？' }, { id: 'bot', on: 'cool', x: 9.32, z: 5.14, h: 0.47, reach: 0.5, word: '鏘！', r: 8, art: 'bottle', say: '汽水倒了！' },
  ],
  mems: hm => [
    { id: 'permit', x: 4.55, z: 0.5, h: 0, r: 0.8, title: '第一張攤販證', text: ['照片裡的阿吉，頭髮好多。', '旁邊用原子筆寫著：', '「先撐過三個月就好。」　……那是二十年前。'], draw: jiPermit },
    { id: 'leg', x: 5.2, z: 3.05, h: 0, r: 0.8, low: 1, title: '桌子底下的鐵罐', text: ['罐子上貼著紙條：「星星的腳」。', '牠是在這條街上被車撞到的。那個月，', '阿吉一朵花都沒賣，每天都在動物醫院。'], draw: jiLeg },
  ],
  init(hm) {
    hm.loud = 0.55; hm.dark = 0; hm.show = 0; hm.plugT = 0; hm.ballDown = 0; hm.pal.put(2.75, 12.15, 0, 'left'); hm.ji = new JiAtStall(hm); hm.folk.push(hm.ji); hm.kid = new JiKid(hm); hm.folk.push(hm.kid); hm.buyer = new JiBuyer(hm);
    hm.fA = new MsFlock(hm, { keys: ['coupleA', 'coupleB', 'student', 'aunt', 'dou'], off: [[0.92, -0.12], [0.42, 0.5], [-0.15, -0.52], [-0.62, 0.44], [-0.98, -0.14]], x: 2.2, z: 7.95, dir: 1, sp: 1.0, gap: 2.2 }); hm.fB = new MsFlock(hm, { keys: ['teacher', 'libboy', 'doumom', 'kidA', 'shopC'], off: [[0.95, 0.1], [0.4, -0.5], [-0.12, 0.52], [-0.6, -0.42], [-1.0, 0.12]], x: 6.4, z: 9.75, dir: -1, sp: 0.95, gap: 2.6 });
  },
  tick(hm, dt) {
    const k = hm.king; if (hm.show > 0) hm.show -= dt; if (hm.plugT > 0) hm.plugT -= dt; const stop = hm.show > 0 || hm.photoT > 0; if (hm.photoT > 0) hm.photoT -= dt;
    for (const f of [hm.fA, hm.fB]) { if (stop && f.L.some(w => !w.hidden)) f.stop = 0.2; f.tick(dt); if (stop) for (const w of f.L) if (!w.hidden) { const T = hm.show > 0 ? [hm.pal.X, hm.pal.Z] : [hm.cat.x / TS, hm.cat.y / TS], a = Math.atan2(T[1] * TS - w.y, T[0] * TS - w.x); w.ang = angTurn(w.ang, a, dt * 5); w.dir = angToDir(w.ang); w.turning = 0.16; w.feel('happy', hm.show > 0 ? (w.ph > 4 ? 'photo' : 'clap') : 'photo'); } }
    if (!hm.chatT || hm.t > hm.chatT) { hm.chatT = hm.t + 5 + Math.random() * 4; const L = [...hm.fA.L, ...hm.fB.L].filter(w => !w.hidden && !w.peekSay); if (L.length && !stop) pick(L).talk(pick(hm.dark ? ['停電了？', '哇，好暗喔。'] : ['好香喔，是臭豆腐！', '等一下要去射氣球。', '人好多……', '下一攤吃什麼？', '欸，不要走散了喔。', '剛剛腳邊是不是有東西？']), 1.8); }
    if (hm.kingOn) hm.ji.notice = 1.25; hm.cov = msCover(hm); hm.covK = (hm.covK || 0) + ((hm.cov > 0.6 ? 1 : 0) - (hm.covK || 0)) * Math.min(1, dt * 6); hm.dk = (hm.dk || 0) + (hm.dark - (hm.dk || 0)) * Math.min(1, dt * 9); void k;
  },
  onKing(hm, f) { hm.ji.near2 = hm.ballDown; hm.photoT = 3.6; const L = [...hm.fA.L, ...hm.fB.L].filter(w => !w.hidden); if (L.length) setTimeout(() => { if (homeLive() === hm) pick(L).talk('哇！那隻貓嘴巴會發光！', 2.2); }, 500); },
  cover: hm => hm.cov > 0.6,
  spots: hm => { const L = [{ kind: 'fish', label: '撈一下', x: 7.35, z: 6.0, h: 0.3, reach: 0.5, r: 0.75 }]; if (!hm.dark && !hm.plugT && !(hm.kingT > 0)) L.push({ kind: 'plug', label: '拔插頭', x: 3.45, z: 0.98, h: 0, r: 0.8 }); if (!hm.ate) L.push({ kind: 'saus', label: '偷吃香腸', x: 1.2, z: 4.15, h: 0.2, reach: 0.6, r: 0.8 }); return L; },
  use(hm, k, o) {
    const c = hm.cat; if (k === 'plug') { hm.pawT = 0.5; c.play = { n: 'reach', o: { ay: 4, cam: 0 }, k: 1.8, psi: -1.2 }; hm.dark = 1; SFX.play('knock'); SFX.tone(140, 0.5, { type: 'sawtooth', vol: 0.08, to: 50 }); hm.fx.text(c.x, c.y - 10, '啵！', '#ffd25a', 1.1); UI.toast('整攤都暗了！阿吉應該會去檢查那顆球……', 2800); const j = hm.ji; if (j.state === 'live') { j.script = null; j.path = []; } return; }
    if (k === 'fish') { hm.pawT = 0.6; c.play = { n: 'reach', o: { ay: 9, cam: 0 }, k: 2, psi: 0.2 }; SFX.noise(0.3, { vol: 0.16, freq: 1700 }); hm.fx.text(7.6 * TS, 6.0 * TS - 8, '嘩啦！', '#8fdcff', 1.1); hm.splashK = 1; const K = hm.kid, j = hm.ji; K.talk('哇！貓貓也在撈魚！', 2); K.setEmote('heart', 1.6); K.shy = 6; K.blind = true; if (j.state === 'live' && !hm.dark && !(hm.show > 0) && hm.kingT <= 0 && !hm.fishN) { hm.fishN = 1; j.cut((function* () { j.talk('喂～小朋友，不要把魚嚇跑啦！', 2.2); const a = Math.atan2(6.1 - j.y / TS, 7.9 - j.x / TS); yield* j.turn(a); yield* j.wait(3.8, () => { j.feel('laugh', 'point'); j.ang = a; j.half = 0.36; }); j.half = j.half0; })()); } return; }
    if (k === 'saus') { hm.ate = 1; catEat(c, 1.2, 4.32, { side: 1 }); hm.pawT = 2.7; hm.run.cans += 2; CATV.purrOnce(0.6, 1.1); UI.toast('老闆去上廁所了。……一口就好。罐罐 +2', 2400); }
  },
  bumps: hm => [[4.95, 2.75, 5.3, 3.1, 1.0]],
  tips: hm => [hm.ballDown ? '（球在台階上！快！）' : '（那顆會發光的球，掛在棚子最前面。）', '（人的腳走過去的時候，跟在裡面走。）', '（白箱子、籃子、木板……一路跳得到棚頂。）', '（後面有一捲電線。拔掉的話，他會自己把球拿下來。）', '（真的不行，我上去表演給你看。）'],
  helpNo: hm => hm.dark || hm.show > 0,
  *help(hm, P) { P.say('喵嗚──！（看我的！）', 1.8); yield* P.hold(0.7); yield* P.walk([[2.3, 10.6], [2.25, 6.0], [3.2, 5.0]], 74); yield* P.leap(3.62, 3.78, 0.33); yield* P.leap(3.7, 3.2, 1.0); hm.show = 9.5; SFX.play('chime'); P.oc.dir = 'down'; hm.ji.talk('哎唷！星星要表演了！來來來！', 2.4); P.home = null; const A = [['rear', { ay: 25, by: 22, cam: 0.9, smile: 1 }], ['swat', { cam: 1 }], ['sit', { cam: 1, eo: 0.05, arc: 0.4, smile: 1, bx: 5.8, by: 19 }]]; let n = 0; while (hm.show > 0.4) { const a = A[n++ % 3]; P.act(a[0], a[1], 1.35, 2.2); if (n % 2) { hm.fx.hearts(P.oc.x, P.oc.y - 10, 2); SFX.tone(880 + n * 60, 0.12, { vol: 0.06, type: 'triangle' }); } yield* P.hold(1.15); } P.act(null); P.say('喵！（演完了！）', 1.6); },
  song: hm => (hm.dark ? 'msdark' : hm.kingOn ? 'rush' : 'msji'),
  visit: ['美玲！妳家貓昨天有沒有出門？', '我那顆滿天星，缺了一角啦！', ['啊……對不起！我、我賠你！', 1, 'worry bow'], '賠什麼啦！客人說缺一角比較像真的銀河，昨天多賣了三十把！', ['咦？', 1, 'shock look'], '這花就放妳這邊賣，寫「夜市阿吉」四個字就好。……四個字，要寫大一點喔！'],
});
Object.assign(MUSIC.M, {
  msji: { bpm: 118, ch: [[50, 57, 62, 66], [55, 59, 62, 67], [57, 61, 64, 69], [50, 57, 62, 69]], sc: [74, 76, 78, 81, 83, 86], d: 0.62, w: 'triangle', v: 0.036, pad: 0.014 },
  msdark: { bpm: 62, ch: [[45, 52, 57, 60], [43, 50, 55, 58]], sc: [69, 72, 74, 76], d: 0.24, w: 'sine', v: 0.045, pad: 0.024 },
});
