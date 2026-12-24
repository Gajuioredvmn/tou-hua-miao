// ================= 第九名　Rose 姐的玫瑰專賣店「荊棘」 =================
// 鎮店花「黑夜女王」關在後面房間的大鐵籠裡。鐵籠掛在鍊子上，鍊子的另一頭是一個鐵桶。
//   ・把架子上的花盆推進桶子裡，桶子越重，籠子就升得越高。升到一半，頭就伸得進去
//   ・花盆掉進桶子很大聲。唱片在放的時候，Rose 姐繞著桌子跳舞，什麼都聽不到；唱片放完，她會站住聽一下，再去換面
//   ・她只看得到前面：跟在她的圓圈後面走就好
//   ・拿到花以後不要用跑的：黑玫瑰會掉花瓣，她會順著花瓣一片一片找過來（也可以故意掉給她看）
//   ・刺刺可以自己坐進桶子裡
const RS_C = { x: 4.3, z: 2.3 }, RS_B = { x: 1.02, z: 2.25 }, RS_T = { x: 4.3, z: 9.45, a: 2.2, b: 1.18 }, RS_LIFT = [0, 0.2, 0.5, 0.92];   // 籠子、桶子、她跳舞的橢圓、幾盆花籠子升多高
HM_VASE.black = g => { g.fillStyle = '#1c1822'; g.beginPath(); g.moveTo(-0.17, -0.3); g.lineTo(-0.06, -0.24); g.lineTo(0, -0.31); g.lineTo(0.06, -0.24); g.lineTo(0.17, -0.3); g.lineTo(0.075, 0); g.lineTo(-0.075, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(-0.13, -0.26); g.lineTo(-0.06, -0.22); g.lineTo(-0.05, -0.02); g.lineTo(-0.07, -0.02); g.closePath(); g.fill(); g.fillStyle = '#d8263c'; g.fillRect(-0.1, -0.13, 0.2, 0.045); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -0.108); g.quadraticCurveTo(s * 0.07, -0.17, s * 0.09, -0.1); g.quadraticCurveTo(s * 0.05, -0.08, 0, -0.108); g.fill(); g.stroke(); } };
Object.assign(HM_TOY, {
  shears(g) { g.lineWidth = 0.02; for (const s of [-1, 1]) { g.fillStyle = '#c8ccd6'; g.beginPath(); g.moveTo(0, -0.12); g.lineTo(s * 0.05, -0.34); g.lineTo(-s * 0.012, -0.13); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#d8263c'; g.lineWidth = 0.03; g.beginPath(); g.ellipse(-s * 0.055, -0.06, 0.04, 0.055, s * 0.3, 0, 7); g.stroke(); g.strokeStyle = '#2a1c2e'; g.lineWidth = 0.02; } }, perfume(g) { g.fillStyle = 'rgba(232,140,170,0.9)'; CM.rr(g, -0.08, -0.16, 0.16, 0.16, 0.03); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(-0.05, -0.13, 0.03, 0.1); g.fillStyle = '#d8aa50'; g.fillRect(-0.03, -0.21, 0.06, 0.05); g.strokeRect(-0.03, -0.21, 0.06, 0.05); g.fillStyle = '#7a1a30'; g.beginPath(); g.arc(0, -0.245, 0.04, 0, 7); g.fill(); g.stroke(); },
  potr(g) { g.fillStyle = '#4f8a4a'; for (const [x, y] of [[-0.07, -0.25], [0.07, -0.25], [0, -0.28]]) { g.beginPath(); g.ellipse(x, y, 0.06, 0.04, x * 4, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#c81e38'; g.beginPath(); g.arc(0, -0.34, 0.075, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#7a0e22'; g.lineWidth = 0.014; g.beginPath(); g.arc(0.005, -0.335, 0.035, 0.6, 5.4); g.stroke(); g.strokeStyle = '#2a1c2e'; g.lineWidth = 0.02; g.fillStyle = '#b8603a'; g.beginPath(); g.moveTo(-0.115, -0.21); g.lineTo(0.115, -0.21); g.lineTo(0.085, 0); g.lineTo(-0.085, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#cf7850'; g.fillRect(-0.125, -0.23, 0.25, 0.055); g.strokeRect(-0.125, -0.23, 0.25, 0.055); },
});
Object.assign(GEST, {
  waltz: t => ({ L: [6.6, 27.4 + Math.sin(t * 2.4) * 0.6, -9.4], R: [6.2, 33.2 + Math.sin(t * 2.4 + 0.6) * 0.8, 8.0], hR: 'open', hr: Math.sin(t * 2.4) * 0.08, sd: Math.sin(t * 2.4) * 0.05, hp: 0.06, py: Math.abs(Math.sin(t * 2.4)) * 0.5 }),
  twirl: t => ({ L: [2.4, 22.6, -10.8], R: [2.6, 43.4, 4.6], hR: 'open', hp: 0.1, py: 0.8 }),
  snip: t => { const k = Math.max(0, Math.sin(t * 6.4)); return { L: [9.0, 24.4, -2.2], R: [9.2, 22.4 + k * 1.2, 2.6], hp: -0.24, gy: -0.7, ln: 0.09 }; },
});

class RoseAtShop extends MsMaster {
  constructor(hm) { super(hm, { x: 6.5 * TS, y: 9.45 * TS, dir: 'down', speed: 20, range: 4.6, half: 0.5 }); this.u = 0; this.n = 0; }
  hearHome(x, y, r, src, hm) { if (this.deaf > 0 && !this.peek) return; super.hearHome(x, y, r, src, hm); }
  *life(hm) {
    for (;;) {
      if (hm.kingT > 0 && !this.known && (hm.kingT > 11 || (!hm.rec.on && hm.kingT > 1.2))) { this.known = 1; yield* this.hunt(hm); continue; }
      if (hm.missed) { const f = hm.missed; hm.missed = null; yield* this.missing(hm, f); continue; }
      if (!hm.rec.on) { yield* this.flip(hm); continue; } this.n++; if (this.n % 3 === 0) yield* this.prune(hm); else yield* this.dance(hm);
    }
  }
  brk(hm) { return !hm.rec.on || (hm.kingT > 11 && !this.known); }
  pt(u) { return [RS_T.x + Math.cos(u) * RS_T.a, RS_T.z + Math.sin(u) * RS_T.b]; }
  // 繞著桌子跳舞：走幾步，原地轉一圈
  *dance(hm) {
    const T = RS_T; this.u = Math.atan2((this.y / TS - T.z) / T.b, (this.x / TS - T.x) / T.a); { const p = this.pt(this.u); if (Math.hypot(p[0] - this.x / TS, p[1] - this.y / TS) > 0.25) yield* this.go(p[0], p[1]); } let st = 3.4, tot = 15;
    while (tot > 0) {
      const dt = yield; tot -= dt; st -= dt; if (this.brk(hm)) return; this.half = 0.42; this.range = 3.5 * TS;
      if (st > 0) { const L = Math.hypot(T.a * Math.sin(this.u), T.b * Math.cos(this.u)); this.u += 1.3 * dt / L; const [x, z] = this.pt(this.u), a = Math.atan2(T.b * Math.cos(this.u), -T.a * Math.sin(this.u)); this.x = x * TS; this.y = z * TS; this.ang = angTurn(this.ang, a, dt * 8); this.dir = angToDir(this.ang); this.moving = true; this.speed = 15; this.feel('proud', 'waltz'); }
      else { this.moving = false; if (st > -1.15) { this.ang = wrapA(this.ang + dt * TAU / 1.15); this.dir = angToDir(this.ang); this.turning = 0.16; this.feel('happy', 'twirl'); this.range = 2.6 * TS; } else st = 3.2; }
    } this.moving = false; this.half = this.half0; this.range = this.range0;
  }
  // 站在桌子旁邊剪玫瑰：大多低著頭，偶爾抬頭
  *prune(hm) {
    const s = this.n % 2; yield* this.go(4.3 + (s ? 0.4 : -0.4), s ? 10.42 : 8.5); yield* this.turn(s ? -Math.PI / 2 : Math.PI / 2); const a = this.ang; let u = 0; yield* this.wait(11, dt => { if (this.brk(hm)) return false; u += dt; const up = u % 4.4 > 3.0; this.moving = false; if (up) { this.half = 0.5; this.range = 4.8 * TS; this.ang = a + Math.sin(u * 1.9) * 0.6; this.dir = angToDir(this.ang); this.turning = 0.16; this.feel('calm', 'chin'); } else { this.half = 0.34; this.range = 1.5 * TS; this.ang = angTurn(this.ang, a, dt * 5); this.dir = angToDir(this.ang); this.feel('calm', 'snip'); if (Math.floor(u * 1.02) !== Math.floor((u - dt) * 1.02)) SFX.tone(2600, 0.03, { vol: 0.05, type: 'square' }); } }); this.half = this.half0; this.range = this.range0;
  }
  // 唱片放完了：站住，聽一下，再去換面
  *flip(hm) {
    this.moving = false; this.setEmote('dots', 1.6); const a = this.ang; yield* this.wait(4.2, (dt, t) => { this.feel('doubt', 'idle'); this.half = 0.56; this.range = 5 * TS; this.ang = a + Math.sin((4.2 - t) * 1.3) * 1.2; this.dir = angToDir(this.ang); this.turning = 0.16; if (hm.kingT > 1.2 && !this.known) return false; }); if (hm.kingT > 1.2 && !this.known) return;
    yield* this.go(6.62, 9.6); yield* this.turn(0); yield* this.wait(2.8, () => this.feel('calm', 'hold')); SFX.noise(0.5, { vol: 0.06, freq: 4200 }); hm.rec.on = true; hm.rec.t = hm.rec.len; this.talk(pick(['再一次。', '換一面。', '……這首。']), 1.6); this.half = this.half0; this.range = this.range0; yield* this.wait(0.8, () => this.feel('proud', 'idle'));
  }
  // 女王少了一枝：有花瓣就一片一片撿過去；沒有花瓣，就去門口站著等
  *hunt(hm) {
    this.setEmote('q', 1.2); SFX.play('q'); this.talk('……鈴鐺，剛剛響了？', 1.8); yield* this.wait(1.0, () => this.feel('doubt', 'idle')); yield* this.go(4.3, 6.4, 1.15); yield* this.go(4.3, 4.1, 1.15); yield* this.turn(-Math.PI / 2); this.setEmote('ex', 1.4); SFX.play('ex'); this.talk('我的女王……少了一枝。', 2.1); yield* this.wait(1.7, () => this.feel('shock', 'mouth'));
    if (hm.trail.length) { this.talk('地上……有花瓣。', 1.8); let k = 0; const N = ['一片。', '兩片。', '三片。', '四片。', '五片。']; while (hm.trail.length && k < 14) { const p = hm.trail[0]; yield* this.go(p[0], p[1], 1.3); const i = hm.trail.indexOf(p); if (i >= 0) hm.trail.splice(i, 1); if (k < 5) this.talk(N[k], 1.0); k++; this.half = 0.5; this.range = 4.4 * TS; yield* this.wait(0.42, () => this.feel('firm', 'kneel')); } const a = this.ang; yield* this.wait(3.4, dt => { this.sweep(dt, a, 1.4, 1.7); this.feel('doubt', 'look'); }); this.talk('……到這裡，就沒有了。', 2); }
    else { this.talk('一片花瓣都沒掉……是個會走路的。', 2.4); yield* this.wait(1.2, () => this.feel('proud', 'chin')); yield* this.go(4.3, 6.6, 1.1); yield* this.go(3.5, 10.9, 1.1); yield* this.go(3.4, 12.5, 1.1); yield* this.turn(-Math.PI / 2 - 0.2); this.talk('……出來。門在我後面。', 2); yield* this.wait(9.5, dt => { this.sweep(dt, -Math.PI / 2, 1.0, 1.05); this.feel('firm', 'cross'); this.half = 0.5; this.range = 5 * TS; }); }
    this.half = this.half0; this.range = this.range0; this.talk('……算了。玫瑰，本來就留不住。', 2.4); yield* this.wait(1.6, () => this.feel('tender', 'idle')); hm.gave = 1;
  }
}

msShop('rose', {
  name: '玫瑰專賣店「荊棘」', motto: '拿得起，才配說喜歡', W: 8.2, L: 13.6, gate: { x: 1.35, z: 13.12 }, panel: ['#6a2036', '#421626', '#200c18'],
  hello: hm => (hm.MS.got ? '老唱片又在放那首歌了。……女王還在籠子裡' : '好香的玫瑰……鎮店花「黑夜女王」在最裡面。可是，它被關在一個大鐵籠裡'),
  rooms: [{ id: 'cage', name: '女王的房間', z0: 0, z1: 5.6 }, { id: 'shop', name: '荊棘', z0: 5.6, z1: 13.6 }], walls: [{ z: 5.6, d0: 3.7, d1: 4.9 }], shots: { shop: { x: 4.3, z0: 11.4 }, cage: { x: 4.3, z0: 4.4 } },
  stuff: hm => [
    { id: 'wtable', model: { k: 'wtable', x: 4.3, z: 9.45 }, name: '工作桌', x0: 2.9, z0: 9.0, x1: 5.7, z1: 9.9, y0: 0.72, y1: 0.86, top: 1, legs: [[3.02, 9.12, 0.06, 0.06], [5.58, 9.12, 0.06, 0.06], [3.02, 9.78, 0.06, 0.06], [5.58, 9.78, 0.06, 0.06]], hide: { cz: 9.45, back: 1.3, spots: [3.7, 4.9] } },
    { id: 'gram', model: { k: 'rgram', x: 7.5, z: 9.6, r: -Math.PI / 2 }, name: '留聲機', x0: 7.1, z0: 9.0, x1: 7.92, z1: 10.2, y0: 0, y1: 0.83, vis: [[7.1, 0, 9.0, 7.92, 1.3, 10.2]] },
    { id: 'th1', model: { k: 'rthorn', x: 1.75, z: 7.35 }, name: '玫瑰花槽', x0: 0.72, z0: 7.1, x1: 2.78, z1: 7.6, y0: 0, y1: 0.78 }, { id: 'th2', model: { k: 'rthorn', x: 6.55, z: 7.35 }, name: '玫瑰花槽', x0: 5.52, z0: 7.1, x1: 7.58, z1: 7.6, y0: 0, y1: 0.78 }, { id: 'th3', model: { k: 'rthorn', x: 5.35, z: 11.75 }, name: '玫瑰花槽', x0: 4.32, z0: 11.5, x1: 6.38, z1: 12.0, y0: 0, y1: 0.78 },
    { id: 'rk1', model: { k: 'rrack', x: 0.42, z: 9.9, r: Math.PI / 2 }, name: '玫瑰架', x0: 0.12, z0: 8.9, x1: 0.72, z1: 10.9, y0: 0, y1: 1.8 }, { id: 'rk2', model: { k: 'rrack', x: 7.05, z: 5.98 }, name: '玫瑰架', x0: 6.05, z0: 5.72, x1: 8.05, z1: 6.26, y0: 0, y1: 1.8 },
    // 女王的房間
    { id: 'base', model: { k: 'rbase', x: 4.3, z: 2.3 }, name: '石台', x0: 3.42, z0: 1.45, x1: 5.18, z1: 3.12, y0: 0, y1: 0.21, vis: [] },
    { id: 'side', model: { k: 'mside', x: 0.4, z: 4.2, r: Math.PI / 2 }, name: '矮櫃', x0: 0.12, z0: 3.3, x1: 0.68, z1: 5.1, y0: 0, y1: 0.86, top: 1 }, { id: 'chair', model: { k: 'mchair', x: 1.32, z: 4.62 }, name: '紅絲絨椅', x0: 0.96, z0: 4.32, x1: 1.68, z1: 4.9, y0: 0, y1: 0.52, top: 1, plat: { x0: 0.98, x1: 1.66, z0: 4.5, z1: 4.88 }, vis: [[1.0, 0.5, 4.32, 1.64, 1.5, 4.48]], stand: [0.98, 4.3, 1.66, 4.47, 0.6, 1.5] },
    { id: 'ledge', name: '花盆架', soft: 1, x0: 0.06, z0: 1.55, x1: 0.62, z1: 3.02, y0: 1.42, y1: 1.5, top: 1, vis: [[0.06, 1.42, 1.55, 0.62, 1.5, 3.02]] },
    { id: 'buck', name: '鐵桶', nodraw: 1, soft: 1, x0: RS_B.x - 0.32, z0: RS_B.z - 0.3, x1: RS_B.x + 0.32, z1: RS_B.z + 0.3, y0: 0, y1: 0.9, vis: [] },
    { id: 'rk3', model: { k: 'rrack', x: 6.9, z: 0.5 }, name: '玫瑰架', x0: 5.9, z0: 0.2, x1: 7.9, z1: 0.78, y0: 0, y1: 1.8 }, { id: 'th4', model: { k: 'rthorn', x: 7.75, z: 3.3, r: Math.PI / 2 }, name: '玫瑰花槽', x0: 7.5, z0: 2.28, x1: 8.0, z1: 4.32, y0: 0, y1: 0.78 },
  ],
  flowers: hm => [
    { id: 'king', king: 1, re: -1, t: 'nightqueen', x: RS_C.x, z: 2.44, h: 0.21, vase: 'black', reach: 0.6, r: 1.25, fresh: 1.5, lock: h => h.lift < 0.42, mk: 1.0 },
    { id: 'ro1', on: 'wtable', t: 'rose', x: 3.45, z: 9.4, h: 0.86, vase: 'black', sx: 3.4, sz: 8.5, fresh: 1.4 }, { id: 'ro2', on: 'side', t: 'rose', x: 0.4, z: 4.9, h: 0.86, vase: 'black', sx: 2.0, sz: 5.0, fresh: 1.4 }, { id: 'ro3', t: 'rose', x: 7.75, z: 12.6, h: 0, vase: 'black', sx: 7.0, sz: 12.2, fresh: 1.4 },
  ],
  toys: hm => [
    { id: 'pt1', pot: 1, on: 'ledge', x: 0.42, z: 1.95, h: 1.5, reach: 0.4, art: 'potr' }, { id: 'pt2', pot: 1, on: 'ledge', x: 0.42, z: 2.27, h: 1.5, reach: 0.4, art: 'potr' }, { id: 'pt3', pot: 1, on: 'ledge', x: 0.42, z: 2.59, h: 1.5, reach: 0.4, art: 'potr' },
    { id: 'shears', on: 'wtable', x: 5.25, z: 9.4, h: 0.86, reach: 0.4, word: '鏗！', r: 8, art: 'shears', snd: 'metal', say: '……我的剪刀。' }, { id: 'perf', on: 'wtable', x: 3.95, z: 9.72, h: 0.86, reach: 0.4, word: '鏘！', r: 8, art: 'perfume', say: '……那瓶停產了。' },
  ],
  // 花盆：推進鐵桶裡
  push(hm, o) {
    if (!o.pot) return false; const c = hm.cat; o.gone = o.used = true; hm.pots.push({ o, x0: o.x, z0: o.z, t: 0 }); hm.pawT = 0.42; c.dir = 'right'; c.play = { n: 'reach', o: { ay: 9, cam: 0 }, k: 1.7, psi: 0.25 }; SFX.tone(300, 0.08, { to: 210, vol: 0.08, type: 'triangle' }); return true;
  },
  mems: hm => [
    { id: 'first', x: 6.0, z: 1.15, h: 0, r: 0.85, title: '第一束紅玫瑰', text: ['牆上的捧花，早就乾掉了。日期是十二年前的六月。', '新郎沒有來。她抱著花，自己走路回家。', '隔天，用那束花開了這家店。'], draw: rsFirst },
    { id: 'door', x: 3.35, z: 5.95, h: 0, r: 0.75, title: '門框下面的抓痕', text: ['密密麻麻，都是小貓的爪子抓的。', '那是刺刺被關在外面的那個晚上。', 'Rose 姐沒有補。她說：「我知道那種感覺。」'], draw: rsDoor },
  ],
  init(hm) { hm.rec = { on: true, t: 27, len: 38 }; hm.load = 0; hm.lift = 0; hm.pots = []; hm.trail = []; hm.pal.put(2.7, 12.75, 0, 'left'); hm.rose = new RoseAtShop(hm); hm.folk.push(hm.rose); },
  tick(hm, dt) {
    const R = hm.rec, c = hm.cat; if (R.on) { R.t -= dt; if (R.t <= 0) { R.on = false; SFX.noise(0.7, { vol: 0.09, freq: 5200 }); if (!hm.tips.rsq) { hm.tips.rsq = 1; UI.toast('唱片放完了……噓。她正在聽', 2600); } } } hm.rose.deaf = R.on ? 1 : 0; if (R.on) hm.musT = Math.max(hm.musT || 0, 0.12); else hm.musT = 0;
    for (const p of hm.pots) { if (p.done) continue; p.t += dt; if (p.t > 0.5) { p.done = 1; hm.load++; SFX.play('knock'); SFX.tone(210, 0.3, { to: 120, vol: 0.14, type: 'triangle' }); hm.fx.text(RS_B.x * TS, RS_B.z * TS - 6, '匡！', '#ffd25a', 1.0, 0.9); vibrate(25); hm.wob = 1; hm.noise(RS_B.x * TS, RS_B.z * TS, 11 * TS, 'obj'); if (hm.load === 1) UI.toast('籠子動了一下！再重一點……', 2200); if (hm.load === 2) UI.toast('籠子升起來了！縫夠大了，頭伸得進去', 2600); } }
    const w = hm.palIn ? 3 : Math.min(3, hm.load), T = RS_LIFT[w]; if (Math.abs(T - hm.lift) > 0.004) { hm.lift += (T - hm.lift) * Math.min(1, dt * 3.4); hm.chT = (hm.chT || 0) - dt; if (hm.chT <= 0) { hm.chT = 0.11; SFX.tone(900 + Math.random() * 300, 0.02, { vol: 0.045, type: 'square' }); } } hm.wob = Math.max(0, (hm.wob || 0) - dt * 0.8); const bk = hm.fur.buck; bk.soft = hm.bucketY() > 0.52 ? 1 : 0;
    // 叼著黑玫瑰跑：掉花瓣
    if (hm.kingOn && c.running && c.moving && !c.jump) { hm.petT = (hm.petT || 0) + dt; if (hm.petT > 0.26) { hm.petT = 0; hm.trail.push([c.x / TS, c.y / TS, Math.random() * 6]); SFX.play('petal'); if (!hm.tips.rsp) { hm.tips.rsp = 1; UI.toast('啊，花瓣掉了！用走的，不要用跑的', 2400); } } }
  },
  onKing(hm) { SFX.tone(1568, 0.5, { vol: 0.1, type: 'triangle' }); SFX.tone(2093, 0.6, { delay: 0.08, vol: 0.07, type: 'triangle' }); hm.fx.text((RS_C.x + 0.95) * TS, RS_C.z * TS + 4, '叮──', '#ffe9b0', 1.2, 1.2); },
  bumps: hm => [[4.05, 9.15, 4.6, 9.7, 0.86]],
  tips: hm => ['（女王在後面的房間。籠子很重。）', '（桶子越重，籠子就越高。花盆就放在桶子旁邊的架子上。）', '（唱片在放的時候，她什麼都聽不到。）', '（拿到花，不要用跑的。……花瓣會告訴她。）', '（……我坐進桶子裡也可以。就這一次。）'],
  helpNo: hm => hm.load >= 3 || hm.kingT > 0,
  *help(hm, P) {
    P.say('……哼。（跟我來）', 1.6); yield* P.hold(0.5); const J = [[3.4, 12.5], [3.4, 11.0], [2.1, 10.5], [2.1, 8.3], [3.3, 7.4], [4.2, 6.2], [4.2, 5.0], [2.6, 3.9], [1.75, 2.75]]; yield* P.walk(J, 70); P.oc.dir = 'left'; P.act('crouch', { eo: 1.1, lid: 0.3 }, Math.PI - 0.2, 2); yield* P.hold(0.5); yield* P.leap(RS_B.x, RS_B.z + 0.02, hm.bucketY() + 0.16, { dur: 0.5 }); hm.palIn = 1; hm.wob = 1; SFX.play('knock'); hm.fx.text(RS_B.x * TS, RS_B.z * TS - 6, '咚！', '#ffd25a', 1.1, 0.9); vibrate(30); if (hm.rec.on === false) hm.noise(RS_B.x * TS, RS_B.z * TS, 9 * TS, 'obj'); P.say('……快點。', 2.0); P.home = p => { p.oc.h = hm.bucketY() + 0.16; p.oc.play = { n: 'sit', o: { np: 1.1, eo: 0.8, lid: 0.4, cam: 0.7, tb: 0.3, look: 0.5 }, psi: 0.9, k: 1.2 }; };
  },
  song: hm => (hm.rec.on ? 'msrose' : 'msquiet'),
  visit: ['妳家那隻，昨天來過。', ['咦？！牠有沒有弄壞什麼……', 1, 'worry mouth'], '籠子沒壞。桶子裡多了幾盆花，倒是挺有腦袋。', '「黑夜女王」我從來不賣。因為買的人，都只想拿去炫耀。', ['那、那我馬上還妳！', 1, 'shock please'], '不用。放在妳這裡，一天一枝。', '賣給……真的有話想說的人。'],
});
MsHome.prototype.bucketY = function () { return 0.84 - this.lift * 0.46 + Math.sin(this.t * 9) * 0.02 * (this.wob || 0); };
MsHome.prototype.pushToy = function (o) { if (this.D.push && this.D.push(this, o)) return; Home.prototype.pushToy.call(this, o); };
Object.assign(MUSIC.M, {
  msrose: { bpm: 108, ch: [[45, 52, 57, 60], [40, 52, 56, 59], [41, 53, 57, 60], [40, 52, 56, 62]], sc: [69, 71, 72, 74, 76, 80, 81], d: 0.62, w: 'triangle', v: 0.042, pad: 0.018, tick: true },
  msquiet: { bpm: 40, ch: [[45, 52]], sc: [69, 76], d: 0.08, w: 'sine', v: 0.012, pad: 0.004 },
});

// ---------- 牆、地板、燈光 ----------
{
  const wall = (g, w, h, seed) => { HMP.paper(g, 0, 0, w, h, { base: '#6a1c30', stripe: 'rgba(30,8,20,0.28)', flower: '#8c2c44', leaf: '#4a1424', seed, s: 0.5 }); HMP.panel(g, 0, h - 0.95, w, 0.95, { col: '#2c2028', s: 0.55 }); HMP.skirt(g, w, h, '#1c141c', 0.12); g.fillStyle = '#c89a4a'; g.fillRect(0, h - 0.99, w, 0.035); };
  const gold = { col: '#c89a4a' };
  MSHOP.rose.art = {
    front: '#3a2630', gateCol: '#2a1c26', fk: 130,
    floor: [
      (g, w, h) => { const s = 0.7; for (let j = 0; j * s < h; j++) for (let i = 0; i * s < w; i++) { g.fillStyle = (i + j) % 2 ? '#3c2c38' : '#54404e'; g.fillRect(i * s, j * s, s, s); g.strokeStyle = 'rgba(16,8,16,0.5)'; g.lineWidth = 0.014; g.strokeRect(i * s, j * s, s, s); g.fillStyle = 'rgba(255,255,255,0.04)'; g.fillRect(i * s + 0.03, j * s + 0.03, s - 0.06, 0.05); } const x = RS_C.x, y = RS_C.z; g.save(); g.translate(x, y); g.strokeStyle = '#c89a4a'; g.lineWidth = 0.04; g.beginPath(); g.ellipse(0, 0, 1.65, 1.5, 0, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.fillStyle = i % 2 ? '#8c2038' : '#a82c46'; g.beginPath(); g.ellipse(1.32, 0, 0.26, 0.15, 0, 0, 7); g.fill(); g.restore(); } g.restore(); g.fillStyle = 'rgba(140,30,50,0.85)'; g.fillRect(3.72, 3.9, 1.16, h - 3.9); g.fillStyle = '#c89a4a'; g.fillRect(3.76, 3.9, 0.04, h); g.fillRect(4.8, 3.9, 0.04, h); },
      (g, w, h) => { HMP.planks(g, w, h, { seed: 9, ph: 0.3, cols: ['#4e3234', '#5a3a3a', '#442a2e', '#603e3c', '#4a3032'] }); g.fillStyle = 'rgba(140,30,50,0.92)'; g.fillRect(3.72, 0, 1.16, 1.3); g.fillStyle = '#c89a4a'; g.fillRect(3.76, 0, 0.04, 1.3); g.fillRect(4.8, 0, 0.04, 1.3); g.fillRect(3.72, 1.27, 1.16, 0.04); HMP.rug(g, RS_T.x, RS_T.z - 5.6, 5.6, 3.5, { a: '#8a2238', b: '#e0b87a', c: '#3a1624', seed: 5, round: 1 }); HMP.mat(g, 1.35, 7.5, 1.1, 0.42, '荊棘'); const R = rng(3); for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h; g.save(); g.translate(x, y); g.rotate(R() * 6); g.fillStyle = ['#c81e38', '#a01830', '#e0405a'][Math.floor(R() * 3)]; g.beginPath(); g.ellipse(0, 0, 0.055, 0.03, 0, 0, 7); g.fill(); g.restore(); } },
    ],
    wall: [
      (g, w, h) => { wall(g, w, h, 4); HMP.window(g, 3.3, 0.42, 2.0, 1.5, { seed: 7, moon: [0.5, 0.36, 0.3], fr: '#1c141c' }); HMP.curtain(g, 3.3, 0.42, 2.0, 1.55, { col: '#a01c34', open: 0.2 }); HMP.frame(g, 5.75, 1.05, 0.62, 0.78, (q, a, b) => { q.fillStyle = '#e8d8c0'; q.fillRect(0, 0, a, b); const im = ctSprig('rose'), z = b * 0.72; for (const [x, r] of [[-0.12, -0.3], [0.1, 0.28], [0, 0]]) { q.save(); q.translate(a / 2 + x * a, b * 0.52); q.rotate(Math.PI + r); q.globalAlpha = 0.75; q.filter = 'sepia(0.6)'; q.drawImage(im, -z * im.width / im.height / 2, -z / 2, z * im.width / im.height, z); q.restore(); } }, gold); HMP.frame(g, 1.3, 0.75, 0.9, 0.7, (q, a, b) => HMP.sketch(q, a, b, 'roses'), gold); },
      (g, w, h) => { wall(g, w, h, 6); HMP.frame(g, 1.1, 0.7, 1.0, 0.8, (q, a, b) => HMP.sketch(q, a, b, 'roses'), gold); g.save(); g.translate(6.35, 0.86); g.shadowColor = '#ff2a4a'; g.shadowBlur = 26; g.strokeStyle = '#ff6a80'; g.lineWidth = 0.045; msFont(g, 0.62); g.strokeText('荊棘', 0.35, 0.1); g.shadowBlur = 0; g.fillStyle = '#ffe4e8'; g.globalAlpha = 0.35; g.fillText('荊棘', 0.35, 0.1); g.restore(); g.strokeStyle = 'rgba(214,190,150,0.55)'; g.lineWidth = 0.02; const R = rng(5); for (let i = 0; i < 34; i++) { const x = 3.12 + R() * 0.46, y = h - 0.62 + R() * 0.42; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(x + j * 0.03, y); g.lineTo(x + j * 0.03 - 0.03, y + 0.09); g.stroke(); } } },
    ],
    side: [(g, w, h) => { wall(g, w, h, 11); HMP.frame(g, w * 0.42, 0.62, 0.8, 0.62, (q, a, b) => HMP.sketch(q, a, b, 'roses'), gold); }, (g, w, h) => { wall(g, w, h, 12); HMP.frame(g, 1.1, 0.7, 0.72, 0.9, (q, a, b) => HMP.sketch(q, a, b, 'roses'), gold); HMP.frame(g, 5.6, 0.62, 1.1, 0.8, (q, a, b) => HMP.sketch(q, a, b, 'mountain'), gold); }],
    door(m, D, z, d0, d1) { const f = { img: paintFlat('#1c141c') }, au = { img: paintFlat('#c89a4a') }; for (const [a, b] of [[d0 - 0.07, d0 + 0.05], [d1 - 0.05, d1 + 0.07]]) m.box(a, 0, z - 0.12, b, HM_DOOR, z + 0.12, { front: f, left: f, right: f }); m.box(d0 - 0.1, HM_DOOR - 0.05, z - 0.13, d1 + 0.1, HM_DOOR + 0.1, z + 0.13, { front: f, left: f, right: f, top: f }); m.box(d0 - 0.1, HM_DOOR + 0.06, z + 0.12, d1 + 0.1, HM_DOOR + 0.1, z + 0.14, { front: au }); },
    fur: { ledge(m, b) { const t = { img: paintFlat('#4a3036') }, f = { img: paintFlat('#c89a4a') }; m.box(b.x0, 1.42, b.z0, b.x1, 1.5, b.z1, { top: t, front: t, right: f, left: t }); for (const z of [b.z0 + 0.2, b.z1 - 0.2]) m.box(0.02, 1.12, z - 0.03, 0.34, 1.42, z + 0.03, { front: t, right: t, top: t }); } },
    yard(g, w, h) { jiRoad(g, w, h, 12, 2); const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(20,6,18,0.2)'); q.addColorStop(1, 'rgba(12,6,16,0.95)'); g.fillStyle = q; g.fillRect(0, 0, w, h); },
  };
  msArt('rose', {
    env: hm => ({ clear: [0.04, 0.015, 0.03], amb: [0.17, 0.11, 0.15], sky: [0.04, 0.025, 0.045], sunCol: [0.2, 0.14, 0.2], mist: [0.26, 0.08, 0.14, 0.06], rim: [1, 0.7, 0.75, 0.8] }),
    light(hm, st, F, L) {
      const t = hm.t, zc = R3.cam.z; if (zc > 5) { L.push({ x: 4.3, y: 2.5, z: 9.4, r: 4.6, c: [1.15, 0.72, 0.46], pri: 4 }, { x: 7.2, y: 1.9, z: 9.6, r: 2.8, c: [0.95, 0.6, 0.3], pri: 3 }, { x: 1.4, y: 2.0, z: 12.4, r: 3.4, c: [0.5, 0.26, 0.34], pri: 2 }, { x: 6.7, y: 2.2, z: 6.5, r: 2.8, c: [1.0, 0.16, 0.24], pri: 3 }); groundQuad(F.decalGlow, 4.3, 9.6, 4.6, 3.2, 0, [1, 0.72, 0.45, 0.16], 0.02); }
      if (zc < 11) { const m = 0.9 + 0.1 * Math.sin(t * 0.7); L.push({ x: RS_C.x, y: 2.6, z: 1.6, r: 3.8, c: [0.42 * m, 0.5 * m, 0.95 * m], pri: 4 }, { x: RS_C.x, y: 1.0, z: 3.2, r: 2.3, c: [0.62, 0.3, 0.42], pri: 4 }, { x: 0.9, y: 2.1, z: 3.6, r: 2.6, c: [0.72, 0.4, 0.26], pri: 3 }); groundQuad(F.decalGlow, RS_C.x, RS_C.z + 0.5, 2.7, 3.0, 0, [0.5, 0.6, 1, 0.24 * m], 0.03); for (let i = 0; i < 5; i++) { const u = (t * 0.06 + i / 5) % 1; glowQuad(F.soft, RS_C.x + Math.sin(i * 2.6 + t * 0.3) * 0.8, 2.6 - u * 2.3, RS_C.z + 0.2 + Math.cos(i * 1.9) * 0.4, 0.03, [0.8, 0.85, 1, 0.55 * Math.sin(u * Math.PI)]); } }
      // 音符：唱片在放
      if (hm.rec.on && zc > 6) for (let i = 0; i < 4; i++) { const u = (t * 0.24 + i / 4) % 1; glowQuad(F.glow, 6.9 - u * 1.1, 1.6 + u * 0.9 + Math.sin(u * 9 + i) * 0.1, 9.75, 0.2, [1, 0.78, 0.4, 0.34 * Math.sin(u * Math.PI)]); }
    },
    draw(hm, st, F, L, vis) {
      const cp = Math.cos(R3.pitch), t = hm.t, wob = hm.wob || 0; if (vis(3.1)) {
        // 鐵籠、鐵桶、鍊子
        const y = 0.2 + hm.lift + Math.sin(t * 8) * 0.015 * wob, sx = Math.sin(t * 1.1) * 0.02 * Math.min(1, hm.lift * 3), by = hm.bucketY(), c = hm.cat, bh = c.y / TS < RS_C.z - 0.2 && Math.abs(c.x / TS - RS_C.x) < 1.1; if (MDL.has('rcage')) { const it = { mesh: hideMesh('rcage', PROP_S.rcage, 0), img: MDL.img.rcage, o: { off: [RS_C.x + sx, y, RS_C.z], fat: 0.008 } }; if (bh) { it.o.alpha = 0.4; it.o.alphaTest = 0; it.pre = true; it.rim = 0.6; F.blend.push(it); } else F.lit.push(Object.assign(it, { sh: true })); }
        if (MDL.has('rbuck')) F.lit.push({ mesh: hideMesh('rbuck', PROP_S.rbuck, 0), img: MDL.img.rbuck, sh: true, o: { off: [RS_B.x, by, RS_B.z], fat: 0.01 } }); shadowAt(F, RS_B.x * TS, RS_B.z * TS, 0.72, 0.3, 0.7); const top = 3.12, P = [[RS_C.x + sx, y + 2.1, RS_C.z], [RS_C.x, top, RS_C.z]], Q = [[RS_C.x, top, RS_C.z], [RS_B.x, top, RS_B.z]], S = [[RS_B.x, top, RS_B.z], [RS_B.x, by + 1.02, RS_B.z]]; ribbonDraw(hm, F, 'rsA', P, 0.018, '#6a6672'); ribbonDraw(hm, F, 'rsB', Q, 0.018, '#6a6672'); ribbonDraw(hm, F, 'rsC', S, 0.018, '#6a6672');
        // 桶子裡、半空中的花盆
        let n = 0; for (const p of hm.pots) { if (p.done) { const [u, v] = [[-0.12, 0.05], [0.13, -0.02], [0, 0.08]][n++ % 3]; pushSprite(F.sprites, homeToy('potr'), (RS_B.x + u) * TS, (RS_B.z + v - 0.06) * TS, { lift: (by + 0.3) * cp, minLight: [0.36, 0.3, 0.34] }); continue; } const u = clamp(p.t / 0.5, 0, 1), x = lerp(p.x0, RS_B.x, smooth(u)), z = lerp(p.z0, RS_B.z, u), yy = lerp(1.5, by + 0.3, u) + Math.sin(u * Math.PI) * 0.3; pushSprite(F.sprites, homeToy('potr'), x * TS, z * TS, { lift: yy * cp, minLight: [0.4, 0.34, 0.38] }); }
      }
      for (const p of hm.trail) if (vis(p[1])) { groundQuad(F.flat, p[0], p[1], 0.17, 0.1, p[2], [0.42, 0.1, 0.22, 0.98], 0.022); groundQuad(F.flat, p[0] + 0.02, p[1] - 0.02, 0.08, 0.045, p[2], [0.7, 0.24, 0.4, 0.9], 0.024); }
      if (vis(10)) { const a = hm.rec.on ? t * 3.2 : hm.recA || 0; hm.recA = a; for (const k of [0, 1]) groundQuad(F.flat, 7.5 + 0.03 + Math.cos(a + k * Math.PI) * 0.13, 9.54 + Math.sin(a + k * Math.PI) * 0.13, 0.09, 0.02, a, [0.8, 0.78, 0.86, 0.5], 1.04); }
    },
    overlay(hm, g, W, H) {
      // 唱片還剩多久：右上角一張小唱片
      if (hm.card || lowK(hm) > 0.5) return; const x = W - 36, y = 98, R = hm.rec, k = R.on ? clamp(R.t / R.len, 0, 1) : 0, hot = R.on && R.t < 5; g.save(); g.translate(x, y); g.fillStyle = 'rgba(24,14,40,0.62)'; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.rotate(R.on ? hm.t * 2 : 0.4); g.fillStyle = '#17141c'; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 1; for (const r of [8, 11, 14]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.fillStyle = '#d8263c'; g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(-0.8, -5, 1.6, 4); g.rotate(-(R.on ? hm.t * 2 : 0.4)); g.strokeStyle = !R.on ? '#ff6a5a' : hot ? (Math.sin(hm.t * 10) > 0 ? '#ff6a5a' : '#ffd66e') : '#ffd66e'; g.lineWidth = 3.4; g.beginPath(); if (R.on) g.arc(0, 0, 20, -Math.PI / 2, -Math.PI / 2 + TAU * k); else g.arc(0, 0, 20, 0, 7); g.stroke(); g.restore(); if (!R.on) CM.text(g, x, y + 33, '噓……', '#ffb0a4', 13, 0.7 + 0.3 * Math.sin(hm.t * 6));
    },
  });
}
// 回憶的圖：牆上那束乾掉的捧花
function rsFirst(g, w, h, t) {
  const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#7a2438'); l.addColorStop(1, '#3a101e'); g.fillStyle = l; g.fillRect(0, 0, w, h); CT.glow(g, w * 0.5, h * 0.42, h * 0.75, '#ffd8a0', 0.4); const im = ctSprig('rose'), z = h * 0.62; g.save(); g.translate(w / 2, h * 0.47); g.rotate(Math.sin(t * 0.9) * 0.02); for (const [x, r, s] of [[-0.3, 0.55, 0.86], [0.3, -0.55, 0.86], [-0.16, 0.28, 0.95], [0.16, -0.28, 0.95], [0, 0, 1]]) { g.save(); g.translate(x * h * 0.42, 0); g.rotate(Math.PI + r); g.globalAlpha = 0.94; const ww = z * s * im.width / im.height; g.drawImage(im, -ww / 2, -z * s * 0.5, ww, z * s); g.restore(); } g.fillStyle = 'rgba(120,70,50,0.34)'; g.globalCompositeOperation = 'source-atop'; g.restore(); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(226,190,150,0.55)'; g.fillRect(0, 0, w, h); g.restore();
  g.save(); g.translate(w / 2, h * 0.2); g.fillStyle = '#efe2c8'; g.strokeStyle = CT.ink; g.lineWidth = 2.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * h * 0.12, -h * 0.1, s * h * 0.17, h * 0.01); g.quadraticCurveTo(s * h * 0.1, h * 0.06, 0, 0); g.fill(); g.stroke(); } g.restore(); g.save(); g.translate(w * 0.8, h * 0.8); g.rotate(0.06); g.fillStyle = '#fff6e2'; g.fillRect(-w * 0.13, -h * 0.09, w * 0.26, h * 0.18); g.fillStyle = '#7a3040'; g.font = `700 ${h * 0.068}px ${UI_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('六月十二日', 0, 0); g.restore();
}
// 門框下面的抓痕、關在門外的小貓
function rsDoor(g, w, h, t) {
  g.fillStyle = '#2a1a22'; g.fillRect(0, 0, w, h); const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, '#4a3036'); l.addColorStop(1, '#5e3e42'); g.fillStyle = l; g.fillRect(0, 0, w * 0.52, h); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(w * 0.5, 0, w * 0.03, h); const R = rng(7), n = Math.floor(clamp((t - 0.3) / 1.6, 0, 1) * 26); g.strokeStyle = '#d8b48a'; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = w * (0.06 + R() * 0.38), y = h * (0.5 + R() * 0.4); g.lineWidth = 2; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x + j * 6, y); g.lineTo(x + j * 6 - 5, y + h * 0.1); g.stroke(); } }
  const q = g.createLinearGradient(w * 0.5, 0, w, 0); q.addColorStop(0, '#1c2348'); q.addColorStop(1, '#2c3770'); g.fillStyle = q; g.fillRect(w * 0.53, 0, w * 0.47, h); g.strokeStyle = 'rgba(200,215,255,0.35)'; g.lineWidth = 1.5; for (let i = 0; i < 30; i++) { const x = w * (0.54 + (i * 0.37 % 1) * 0.46), y = ((i * 0.23 + t * 1.6) % 1.1) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + h * 0.08); g.stroke(); } const z = h * 0.6, im = rvFace('rose', 'sad'); g.drawImage(im, w * 0.76 - z / 2, h * 0.62 - z * 0.5 + Math.sin(t * 20) * 0.8, z, z); g.fillStyle = 'rgba(255,214,140,0.0)'; const d = clamp((t - 2.4) / 1.2, 0, 1); if (d > 0) { const e = g.createLinearGradient(w * 0.53, 0, w * (0.53 + 0.45 * d), 0); e.addColorStop(0, `rgba(255,220,150,${0.6 * d})`); e.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = e; g.fillRect(w * 0.53, 0, w * 0.47, h); }
}
