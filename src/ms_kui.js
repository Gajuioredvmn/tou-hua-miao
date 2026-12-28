// ================= 第八名　小葵的乾燥花店「葵の花」 =================
// 小葵正在直播，鎮店花「永遠的向日葵」就擺在鏡頭正前方。地上亮亮的那一片，就是鏡頭拍得到的地方，好幾千個人在看。
//   ・被拍到，留言就會開始吵「有貓！」；動也不動的話，大家會以為你是公仔（還會問哪裡買）
//   ・有人送大禮物的時候，整個畫面都是特效，什麼都看不到
//   ・腳架從後面推一下就歪了；環形燈的插頭也拔得掉
//   ・花一不見，她會把手機拿起來到處找：鏡頭變成會走路的
//   ・網美走到哪，鏡頭就跟到哪
const KU_CAM = { x: 4.0, z: 5.1 }, KU_CAM0 = KU_CAM, KU_AT = { x: 3.15, z: 2.15 }, KU_K = { x: 4.62, z: 2.0, h: 0.95 }, KU_DOLL = [{ x: 5.62, z: 2.64, h: 0.47 }, { x: 4.98, z: 1.86, h: 0.93 }];
const KU_CHAT = {
  calm: ['小葵今天好漂亮', '這束多少錢？', '主播看我看我', '有沒有免運', '+1', '好療癒喔', '家人們晚安～', '想要那個杯子', '背景是真花嗎？', '小葵唱歌！', '第一次來'], gift: ['要送了要送了！', '大哥出手了！', '倒數！', '來了來了來了'], fx: ['哇啊啊啊啊', '嘉年華！！', '大哥！！！', '特效好美', '什麼都看不到ww', '我的螢幕！'],
  q: ['咦，剛剛有東西？', '下面那是什麼？', '左邊……？', '剛剛是不是有尾巴？'], cat: ['有貓！！！', '貓貓！！！', '主播後面！', '是貓！！是貓！！', '貓貓在幹嘛ww'], doll: ['那個貓公仔好可愛！', '公仔求連結！', '好精緻，毛是真的嗎？', '公仔多少錢？', '剛剛……有眨眼？'], dollf: ['公仔嘴巴有花欸，好用心', '這隻是限量的嗎？'],
  tilt: ['？？？', '鏡頭歪了啦', '天花板好漂亮', '主播人呢～', '脖子好痠'], dark: ['好暗', '停電？', '鬼故事時間？', '主播你還在嗎'], gone: ['花！！！', '花不見了！！！', '誰拿走了！', '回放回放！', '是公仔！公仔會動！', '我就說是貓！'], hunt: ['左邊找一下', '桌子底下！', '箱子裡！', '好刺激ww', '現場直播抓貓'], there: ['在那邊！！！', '看到了看到了！', '主播快拍！', '叼著花欸！！'], mei: ['網美！！', '網美女神！', '網美看我！', '好會擺 pose'],
};
Object.assign(HM_TOY, { ringbox(g) { g.fillStyle = '#ffd6e4'; CM.rr(g, -0.13, -0.16, 0.26, 0.16, 0.03); g.fill(); g.stroke(); g.fillStyle = '#ff8cb8'; g.fillRect(-0.025, -0.16, 0.05, 0.16); g.fillRect(-0.13, -0.1, 0.26, 0.035); g.beginPath(); g.ellipse(-0.045, -0.185, 0.045, 0.028, 0.4, 0, 7); g.ellipse(0.045, -0.185, 0.045, 0.028, -0.4, 0, 7); g.fill(); g.stroke(); } });
Object.assign(GEST, {
  lovehand: t => ({ L: [8.6, 31.6 + Math.sin(t * 3) * 0.5, -3.0], R: [8.6, 31.6 + Math.sin(t * 3) * 0.5, 3.0], lo: 1, ro: 1, hr: Math.sin(t * 2) * 0.12, sd: Math.sin(t * 2) * 0.05 }),
  leanin: t => ({ L: [4.6, 15.4, -5.4], R: [6.8, 31.6, 3.2], ro: 1, ln: 0.24, hp: 0.12, py: -1 }),
  filming: t => ({ L: [9.6, 30.4, -3.6], R: [9.8, 30.8 + Math.sin(t * 2.4) * 0.3, 3.4], lo: 1, ro: 1, item: 'phone', ln: 0.06, hp: 0.02 }),
});
function kuSay(hm, k, hot) { const L = KU_CHAT[k], Q = hm.chat; let s = pick(L); if (Q.length && Q[Q.length - 1].s === s) s = pick(L); Q.push({ s, t: 0, hot: hot || 0, c: ['#ffd6e4', '#d6ecff', '#fff0c0', '#d8f6d8', '#ead8ff'][Math.floor(Math.random() * 5)], n: ['小魚乾', '阿花', '路人甲', '貓奴一號', '大哥', '小美', 'Kiki', '喵星人', '早睡的人'][Math.floor(Math.random() * 9)] }); while (Q.length > 6) Q.shift(); }

// 直播鏡頭：也是一雙眼睛
class KuiCam extends HomeFolk {
  constructor(hm) { super(hm, 'm_kui', 'm_kui', { x: KU_CAM.x * TS, y: KU_CAM.z * TS, dir: 'up', range: 5.3, half: 0.66 }); this.eyeH = 1.5; this.ang = -Math.PI / 2; this.notice = 1.8; this.isCam = 1; }
  active() { return true; } eye3() { return [this.x / TS, this.eyeH, this.y / TS]; } spot() { kuSay(this.hm, 'cat', 1); this.hm.catN = (this.hm.catN || 0) + 1; }
  onFull(hm) { this.susp = 0.15; for (let i = 0; i < 2; i++) kuSay(hm, 'cat', 1); const k = hm.kui; if (hm.chasing) { k.lastSeen = [hm.cat.x, hm.cat.y]; hm.caught(k); return; } if (k.state === 'live' && !(hm.gift > 0) && !k.asked) { k.asked = 1; k.cut(k.ask(hm, hm.cat.x / TS, hm.cat.y / TS)); } }
}
class KuiAtShop extends MsMaster {
  constructor(hm) { super(hm, { x: KU_AT.x * TS, y: KU_AT.z * TS, dir: 'down', speed: 22, range: 2.9, half: 0.4 }); this.ang = Math.PI / 2; this.n = 0; }
  update(dt, hm) {
    if (hm.gift > 0 && !hm.chasing && this.state === 'live' && Math.hypot(this.x / TS - KU_AT.x, this.y / TS - KU_AT.z) < 0.6 && this.sitK <= 0) { Human.prototype.update.call(this, dt); if (this.peekSay && (this.peekSay.t += dt) > this.peekSay.d) this.peekSay = null; this.blind = true; this.moving = false; this.ang = angTurn(this.ang, Math.PI / 2, dt * 5); this.dir = 'down'; this.susp = Math.max(0, this.susp - dt); this.feel('happy', Math.floor(hm.t / 1.1) % 2 ? 'cheer' : 'lovehand'); this.wasG = 1; return; }
    if (this.wasG) { this.wasG = 0; this.blind = false; } super.update(dt, hm);
  }
  brk(hm) { return hm.tilt > 0 || hm.unlit > 0 || (hm.kingT > 0.9 && !this.known); }
  *life(hm) {
    for (;;) {
      if (hm.kingT > 0 && !this.known) { if (hm.kingT < 0.9 && !hm.tilt && !hm.unlit) { yield; continue; } this.known = 1; yield* this.chase(hm); continue; }
      if (hm.tilt > 0) { yield* this.fixcam(hm); continue; } if (hm.unlit > 0) { yield* this.relight(hm); continue; }
      if (hm.missed) { const f = hm.missed; hm.missed = null; if (this.n % 2) { yield* this.missing(hm, f); continue; } }
      if (Math.hypot(this.x / TS - KU_AT.x, this.y / TS - KU_AT.z) > 0.2) { yield* this.go(KU_AT.x, KU_AT.z, 1.15); yield* this.turn(Math.PI / 2); } this.asked = 0; this.n++;
      yield* this.show(hm); if (this.brk(hm)) continue; yield* this.read(hm); if (this.brk(hm)) continue; if (this.n % 3 === 0) yield* this.fetch(hm);
    }
  }
  *show(hm) { this.talk(pick(['家人們！看這邊！', '這朵是「永遠的向日葵」，不會謝喔！', '按愛心、按愛心！', '乾燥花要倒掛，知道嗎～', '這束現在下單，送小卡！']), 2.2); let u = 0; yield* this.wait(7.4, dt => { if (this.brk(hm)) return false; u += dt; this.sweep(dt, Math.PI / 2, 0.24, 0.9); const L = [['smile', 'explain'], ['happy', 'lovehand'], ['laugh', 'wave'], ['smile', 'hold']][(this.n + Math.floor(u / 2.4)) % 4]; this.feel(L[0], L[1]); this.half = 0.4; this.range = 2.9 * TS; }); }
  // 湊近看留言
  *read(hm) { yield* this.go(3.6, 3.95, 0.9); yield* this.turn(Math.atan2(1.0, 0.3)); this.talk(pick(['我看看留言喔……', '「第一次來」，歡迎歡迎！', '大家在講什麼？']), 1.9); yield* this.wait(4.4, dt => { if (this.brk(hm)) return false; this.ang = angTurn(this.ang, Math.atan2(1.0, 0.3), dt * 5); this.dir = 'down'; this.moving = false; this.feel('smile', 'leanin'); this.half = 0.4; this.range = 1.5 * TS; }); this.half = this.half0; this.range = this.range0; if (!this.brk(hm)) { yield* this.go(KU_AT.x, KU_AT.z); yield* this.turn(Math.PI / 2); } }
  // 去旁邊拿東西來介紹
  *fetch(hm) { this.talk('等我一下，我去拿新的！', 1.7); this.range = 4.2 * TS; yield* this.go(2.0, 5.4); yield* this.turn(Math.PI - 0.2); yield* this.wait(2.4, () => { if (this.brk(hm)) return false; this.feel('think', 'chin'); }); if (!this.brk(hm)) { yield* this.go(KU_AT.x, KU_AT.z); yield* this.turn(Math.PI / 2); this.talk('鏘鏘～', 1.4); yield* this.wait(1.4, () => this.feel('happy', 'give')); } this.range = this.range0; }
  // 留言說有貓：回頭找
  *ask(hm, x, z) { this.talk('貓？哪裡哪裡？', 1.7); this.setEmote('q', 1.2); SFX.play('q'); const a = Math.atan2(z - this.y / TS, x - this.x / TS); yield* this.turn(a, 8); this.half = 0.5; this.range = 4.6 * TS; const p = this.clampPt(x * TS, z * TS, hm); yield* this.wait(0.6, () => this.feel('doubt', 'look')); if (Math.hypot(p[0] - this.x, p[1] - this.y) / TS > 2.2) yield* this.go(lerp(this.x, p[0], 0.55) / TS, lerp(this.y, p[1], 0.55) / TS, 1.1); const b = this.ang; yield* this.wait(3.2, dt => { this.sweep(dt, b, 0.8, 1.9); this.feel('doubt', 'look'); }); this.talk(pick(['沒有啦，你們看錯了！', '是網美吧？', '不要嚇我啦～']), 1.9); this.half = this.half0; this.range = this.range0; }
  // 鏡頭歪了：跑過去扶正
  *fixcam(hm) { this.busy = 1; this.talk('啊！鏡頭！等一下等一下！', 2); this.setEmote('ex', 1); this.range = 1.7 * TS; yield* this.go(4.0, 4.35, 1.25); yield* this.turn(Math.PI / 2); yield* this.wait(3.6, () => { this.feel('worry', 'hold'); this.range = 1.2 * TS; this.half = 0.4; }); hm.tilt = 0; this.busy = 0; hm.taped = (hm.taped || 0) + 1; SFX.play('knock'); this.talk(hm.taped > 1 ? '我用膠帶黏起來，看你還歪不歪！' : '好了好了！家人們還在嗎？', 2); this.range = this.range0; this.half = this.half0; yield* this.wait(1.0, () => this.feel('happy', 'wave')); }
  *relight(hm) { this.busy = 1; this.talk('欸？燈怎麼暗了？', 1.8); this.setEmote('q', 1); yield* this.wait(0.6, () => this.feel('shock', 'idle')); this.range = 2.2 * TS; yield* this.go(5.6, 6.3, 1.1); yield* this.turn(0.6); yield* this.wait(3.0, () => { this.feel('worry', 'kneel'); this.range = 1.2 * TS; }); hm.unlit = 0; this.busy = 0; hm.plugC = 16; SFX.play('light'); this.talk('原來是插頭鬆了。', 1.6); this.range = this.range0; yield* this.wait(0.7, () => this.feel('smile', 'idle')); }
  // 花不見了：拿起手機，邊走邊拍
  *chase(hm) {
    this.setEmote('ex', 1.4); SFX.play('ex'); this.talk('咦咦咦？！我的向日葵！！', 2.1); for (let i = 0; i < 3; i++) kuSay(hm, 'gone', 1); yield* this.wait(1.5, () => this.feel('shock', 'cheeks')); this.known = 1; yield* this.go(4.0, 4.4, 1.3); hm.tilt = 0; hm.unlit = 0; hm.chasing = 1; this.blind = true; SFX.play('light'); this.talk('家人們！我們現場來找兇手！', 2.2); yield* this.wait(1.0, () => this.feel('firm', 'filming')); const W = [[2.4, 4.4], [2.3, 7.6], [4.0, 8.9], [6.3, 9.0], [5.2, 10.8], [3.4, 9.6]]; let i = 0;
    const T0 = hm.t; for (const [x, z] of W) { if (hm.t - T0 > 26) break; this.path = []; this.goTo([[x * TS, z * TS]], this.baseSpeed * 0.92); for (let k = 0; k < 9; ) { const dt = yield; if (hm.gift > 0) { this.moving = false; this.feel('happy', 'cheer'); continue; } k += dt; if (this.stepPath(dt)) break; this.feel('firm', 'filming'); } const a = this.ang; let u = 0; yield* this.wait(2.3, dt => { if (hm.gift > 0) return; u += dt; this.ang = a + Math.sin(u * 2.6) * 1.15; this.dir = angToDir(this.ang); this.turning = 0.16; this.moving = false; this.feel('firm', 'filming'); }); if (++i === 3) this.talk('小貓貓～你在哪裡呀～', 1.9); }
    hm.chasing = 0; this.blind = false; this.talk('……找不到。家人們，這集就叫「消失的向日葵」！', 2.8); yield* this.wait(1.8, () => this.feel('laugh', 'shrug'));
  }
}

msShop('kui', {
  name: '乾燥花店「葵の花」', motto: '今天也要漂漂亮亮地開播', W: 8.2, L: 12.8, gate: { x: 1.35, z: 12.32 }, panel: ['#e88aa8', '#b8587e', '#6a2c50'],
  hello: hm => (hm.MS.got ? '直播又開始了。觀看人數比上次還多……' : '她在直播！鎮店花就擺在鏡頭正前方，地上亮亮的那一片，都會被拍到。……好幾千個人在看'),
  rooms: [{ id: 'live', name: '葵の花', z0: 0, z1: 12.8 }], walls: [], shots: { live: { x: 4.0, z0: 6.4 } },
  stuff: hm => [
    { id: 'arch', model: { k: 'karch', x: 4.0, z: 0.72 }, name: '花拱門', soft: 1, x0: 2.8, z0: 0.4, x1: 5.2, z1: 1.05, y0: 2.2, y1: 2.6, vis: [], legs: [[3.0, 0.72, 0.16, 0.16], [5.0, 0.72, 0.16, 0.16]] },
    { id: 'ktable', model: { k: 'ktable', x: 4.62, z: 2.0 }, name: '圓桌', x0: 3.98, z0: 1.4, x1: 5.26, z1: 2.6, y0: 0.5, y1: 0.93, top: 1, plat: { x0: 4.02, x1: 5.22, z0: 1.5, z1: 2.55 }, vis: [[4.0, 0.4, 1.42, 5.24, 0.93, 2.58]], legs: [[4.62, 2.0, 0.12, 0.12]], hide: { gap: 0.4 } },
    { id: 'stool', model: { k: 'stool', x: 5.62, z: 2.62 }, name: '塑膠椅', x0: 5.4, z0: 2.4, x1: 5.84, z1: 2.84, y0: 0, y1: 0.47, top: 1, vis: [] },
    { id: 'rack', model: { k: 'krack', x: 0.72, z: 5.7, r: Math.PI / 2 }, name: '衣架', x0: 0.36, z0: 4.66, x1: 1.08, z1: 6.74, y0: 0.6, y1: 1.7, legs: [[0.72, 4.76, 0.3, 0.06], [0.72, 6.64, 0.3, 0.06]], hide: { gap: 0.55 } },
    { id: 'desk', model: { k: 'desk', x: 6.6, z: 7.5 }, name: '電腦桌', x0: 5.3, z0: 7.08, x1: 7.9, z1: 7.9, y0: 0, y1: 0.95, top: 1 }, { id: 'mon', model: { k: 'monitor2', x: 6.7, y: 0.95, z: 7.42 }, name: '螢幕', soft: 1, x0: 5.65, z0: 7.2, x1: 7.75, z1: 7.32, y0: 0.95, y1: 1.9, stand: [5.67, 7.14, 7.73, 7.36, 0.9, 1.9] },
    { id: 'cb0', model: { k: 'carton', x: 4.86, z: 7.74 }, name: '紙箱', x0: 4.48, z0: 7.42, x1: 5.24, z1: 8.06, y0: 0, y1: 0.5, top: 1 },
    { id: 'cb1', model: { k: 'carton', x: 1.5, z: 9.5, r: 0.12 }, name: '紙箱', x0: 1.12, z0: 9.18, x1: 1.88, z1: 9.82, y0: 0, y1: 0.5, vis: [[1.12, 0, 9.18, 1.88, 0.46, 9.82]] }, { id: 'cb2', model: { k: 'carton', x: 6.9, z: 10.3, r: -0.2 }, name: '紙箱', x0: 6.52, z0: 9.98, x1: 7.28, z1: 10.62, y0: 0, y1: 0.5, vis: [[6.52, 0, 9.98, 7.28, 0.46, 10.62]] },
    { id: 'ktree', model: { k: 'ktree', x: 7.25, z: 1.32 }, name: '貓跳台', x0: 6.75, z0: 0.92, x1: 7.75, z1: 1.72, y0: 0, y1: 0.8, vis: [[6.75, 0, 1.0, 7.75, 0.88, 1.64]] }, { id: 'kt1', name: '貓跳台', nodraw: 1, soft: 1, x0: 7.13, z0: 1.06, x1: 7.81, z1: 1.66, y0: 0.8, y1: 0.88, top: 1, vis: [] }, { id: 'kt2', name: '貓跳台', nodraw: 1, soft: 1, x0: 6.69, z0: 1.02, x1: 7.37, z1: 1.62, y0: 1.4, y1: 1.49, top: 1, vis: [] },
    { id: 'tri', name: '手機腳架', nodraw: 1, x0: 3.86, z0: 4.98, x1: 4.14, z1: 5.24, y0: 0, y1: 0.42, vis: [] },
  ],
  flowers: hm => [
    Object.assign({ id: 'king', king: 1, re: -1, t: 'forever', on: 'ktable', vase: 'glass', reach: 0.5, r: 1.35, fresh: 1.5 }, KU_K, { h: 0.93 }),
    { id: 'k1', on: 'desk', t: 'sunflower', x: 5.52, z: 7.66, h: 0.95, vase: 'white', sx: 5.4, sz: 8.6 }, { id: 'k2', on: 'kt1', t: 'lavender', x: 7.6, z: 1.3, h: 0.88, vase: 'glass', sx: 7.3, sz: 2.4 }, { id: 'k3', t: 'chamomile', x: 1.0, z: 1.1, h: 0, vase: 'pot', sx: 1.4, sz: 1.9 },
  ],
  toys: hm => [{ id: 'mug', on: 'desk', x: 7.6, z: 7.7, h: 0.95, reach: 0.4, word: '匡啷！', r: 8, art: 'cup', say: '啊！我的珍奶杯！' }, { id: 'gbox', on: 'ktable', x: 4.98, z: 2.36, h: 0.93, reach: 0.5, word: '咚！', r: 6, art: 'ringbox', snd: 'soft', say: '禮物盒怎麼自己掉了？' }],
  mems: hm => [
    { id: 'first', x: 6.7, z: 7.98, h: 0.4, reach: 0.5, r: 0.8, title: '第一次開播', text: ['觀看人數：三個人。', '一個是媽媽，一個是機器人，', '還有一個，是網美踩到平板點進來的。'], draw: kuFirst },
    { id: 'dry', x: 7.5, z: 11.6, h: 0, r: 0.85, title: '一箱沒賣掉的花', text: ['開店第一個月，花幾乎都沒賣出去。', '她捨不得丟，就把它們全部倒掛起來。', '……乾燥花店，是這樣來的。'], draw: kuDry },
  ],
  init(hm) { hm.loud = 0.75; hm.chat = []; hm.gift = 0; hm.giftT = 13; hm.tilt = 0; hm.unlit = 0; hm.chasing = 0; hm.view = 3120; hm.pal.put(2.6, 11.7, 0, 'left'); hm.kui = new KuiAtShop(hm); hm.folk.push(hm.kui); hm.cam = new KuiCam(hm); hm.eyes = [hm.cam]; },
  tick(hm, dt) {
    const C = hm.cam, k = hm.kui, c = hm.cat; if (hm.plugC > 0) hm.plugC -= dt; k.deaf = hm.gift > 0 || hm.mei ? 1 : 0; if (k.state !== 'live') k.busy = 0;
    // 大禮物：先倒數，再整個畫面都是特效
    if (hm.gift > 0) { hm.gift -= dt; if (hm.gift <= 0) hm.giftT = hm.chasing ? 7 + Math.random() * 3 : 14 + Math.random() * 5; } else if (!hm.tilt && !hm.unlit && !hm.mei) { hm.giftT -= dt; if (hm.giftT <= 0) { hm.gift = hm.chasing ? 3.4 : 5.2; hm.gx = 0; SFX.play('chime'); [0, 4, 7, 12].forEach((n, i) => SFX.tone(523 * Math.pow(2, n / 12), 0.22, { delay: i * 0.08, vol: 0.08, type: 'triangle' })); k.talk(hm.chasing ? '謝謝大哥！可是我在忙！' : '哇啊啊！謝謝大哥的嘉年華！！', 2.4); if (!hm.tips.kug) { hm.tips.kug = 1; UI.toast('大禮物！整個畫面都是特效，鏡頭什麼都拍不到！', 2800); } } }
    if (hm.chasing) { const a = k.ang; C.x = k.x + Math.cos(a) * 0.3 * TS; C.y = k.y - 1 + Math.sin(a) * 0.3 * TS; C.eyeH = 1.35; C.ang = a; C.range = 4.9 * TS; C.half = 0.46; C.notice = 1.0; } else { C.x = KU_CAM.x * TS; C.y = KU_CAM.z * TS; C.eyeH = 1.5; C.range = 5.3 * TS; C.half = 0.66; C.notice = 1.8; if (hm.mei) { const P = hm.pal, a = Math.atan2(P.Z - KU_CAM.z, P.X - KU_CAM.x); C.ang = angTurn(C.ang, a, dt * 3); C.half = 0.34; } else C.ang = angTurn(C.ang, -Math.PI / 2, dt * 3); }
    C.blind = hm.gift > 0 || hm.tilt > 0 || hm.unlit > 0;
    // 留言
    hm.chT = (hm.chT === undefined ? 0.5 : hm.chT) - dt; for (const q of hm.chat) q.t += dt; const doll = hm.doll && hm.doll.t > 0.5 && !C.blind && C.inView(hm); if (hm.chT <= 0) { const s = C.susp, m = hm.gift > 0 ? 'fx' : hm.tilt > 0 ? 'tilt' : hm.unlit > 0 ? 'dark' : hm.mei ? 'mei' : hm.chasing ? (s > 0.1 ? 'there' : 'hunt') : s > 0.35 ? 'cat' : s > 0.04 ? 'q' : doll ? (hm.kingOn ? 'dollf' : 'doll') : hm.giftT < 2.8 ? 'gift' : 'calm'; kuSay(hm, m, /cat|there|gone/.test(m) ? 1 : 0); hm.chT = /fx|cat|there|gift/.test(m) ? 0.42 : m === 'calm' ? 1.5 : 0.95; hm.view += Math.round((m === 'calm' ? 6 : 90) * Math.random()); }
    if (doll && !hm.dollSaid && k.state === 'live' && !k.brk(hm) && !hm.gift && !hm.chasing) { hm.dollSaid = 1; k.talk(hm.kingOn ? '欸？這個公仔……有咬花喔？' : '公仔？喔這個喔～這個是非賣品啦！', 2.4); }
  },
  onKing(hm) { hm.view += 2400; for (let i = 0; i < 2; i++) kuSay(hm, 'gone', 1); },
  spots: hm => {
    const L = [], c = hm.cat, nr = (x, z) => Math.hypot(c.x / TS - x, c.y / TS - z);
    if (!hm.tilt && !hm.chasing && !(hm.taped > 1) && c.y / TS > 5.1) L.push({ kind: 'tilt', label: '推腳架', x: 4.0, z: 5.35, h: 0, r: 0.85 }); if (!hm.unlit && !hm.chasing && !(hm.plugC > 0) && hm.kingT <= 0) L.push({ kind: 'plug', label: '拔插頭', x: 5.35, z: 6.86, h: 0, r: 0.72 });
    for (const [x, z, bid] of [[1.5, 9.5, 'cb1'], [6.9, 10.3, 'cb2']]) if (nr(x, z) < 1.2) L.push({ kind: 'box', label: '鑽進紙箱', x, z: z + 0.2, h: 0, r: 0.85, px: x, pz: z, ph: 0.27, bid }); return L;
  },
  // 站在椅子、桌子上：裝公仔
  skills(hm, L) { if (!hm.doll && KU_DOLL.some(s => Math.abs((hm.cat.h || 0) - s.h) < 0.1 && hm.near(s, 0.7) < 1)) L.push({ id: 'doll', label: '裝公仔', n: '' }); },
  skill(hm, id) { if (id === 'doll') { const s = KU_DOLL.find(s => Math.abs((hm.cat.h || 0) - s.h) < 0.1 && hm.near(s, 0.7) < 1); if (s) hm.playDoll(s); } },
  use(hm, k, o) {
    const c = hm.cat; if (k === 'box') { hm.lieDown({ x: o.px, z: o.pz, h: o.ph, box: o.bid }, 'box'); return; }
    if (k === 'tilt') { hm.pawT = 0.5; c.play = { n: 'reach', o: { ay: 10, cam: 0 }, k: 2, psi: -1.3 }; hm.tilt = 1; hm.tiltT = 0; SFX.play('knock'); SFX.tone(260, 0.2, { to: 140, vol: 0.1, type: 'triangle' }); hm.fx.text(4 * TS, 5 * TS - 10, '喀！', '#ffd25a', 1.0, 1.1); for (let i = 0; i < 2; i++) kuSay(hm, 'tilt', 0); return; }
    if (k === 'plug') { hm.pawT = 0.5; c.play = { n: 'reach', o: { ay: 4, cam: 0 }, k: 1.8, psi: -0.4 }; hm.unlit = 1; SFX.play('light'); hm.fx.text(c.x, c.y - 10, '啵！', '#ffd25a', 1.1); kuSay(hm, 'dark', 0); }
  },
  bumps: hm => [[4.2, 2.2, 4.44, 2.44, 0.93]],
  tips: hm => ['（地上亮亮的那一片，都會被拍到喔。）', '（有人送大禮物的時候，整個畫面都是特效～）', '（在鏡頭前面不要動。大家會以為你是公仔。）', '（腳架從後面推一下，就歪了。）', '（想要鏡頭離開？交給我，我最會了。）'],
  helpNo: hm => hm.mei || hm.tilt > 0 || hm.unlit > 0 || hm.chasing,
  *help(hm, P) { P.say('喵～♪（看我的）', 1.7); yield* P.hold(0.6); yield* P.walk([[3.0, 10.4], [2.6, 7.8], [2.2, 4.2]], 66); hm.mei = 1; hm.gift = 0; const k = hm.kui; if (k.state === 'live' && !hm.kingT) k.cut((function* () { k.talk('網美！！妳今天也太美了吧！', 2.2); yield* k.go(3.1, 3.5, 1.1); yield* k.wait(13, dt => { const a = Math.atan2(P.Z - k.y / TS, P.X - k.x / TS); k.ang = angTurn(k.ang, a, dt * 5); k.dir = angToDir(k.ang); k.turning = 0.16; k.lookAng = a; k.half = 0.3; k.range = 2.2 * TS; k.feel('love', 'photo'); if (!hm.mei) return false; }); k.lookAng = undefined; k.half = k.half0; k.range = k.range0; })()); const A = [['sit', { cam: 1, np: 1.2, smile: 0.8, hr: 0.2 }], ['stand', { cam: 0.9, tb: 1.2, np: 1.1 }], ['sit', { cam: 1, eo: 0.05, arc: 0.4, smile: 1, bx: 5.8, by: 19 }], ['loaf', { cam: 0.9, eo: 1 }]]; for (let i = 0; i < 7; i++) { if (i === 3) yield* P.walk([[1.8, 2.9]], 30); const a = A[i % 4]; P.act(a[0], a[1], 0.9 + (i % 2) * 0.5, 1.6); if (i % 2) SFX.tone(1900, 0.03, { vol: 0.08, type: 'square' }); hm.flashT = 0.16; yield* P.hold(1.6); } hm.mei = 0; P.act(null); P.say('喵。（收工）', 1.6); },
  song: hm => (hm.chasing ? 'rush' : 'mskui'),
  visit: ['美玲姐！！我跟妳說我跟妳說！', '昨天直播的時候，有一隻貓公仔會動！！', ['會、會動的……公仔？', 1, 'worry scratch'], '對！還叼走我一枝「永遠的向日葵」！觀看人數直接破萬！！', ['那……那花我賠妳……', 1, 'shy please'], '不用賠！放妳這邊賣，我就說是「會動的公仔」帶來的！', '然後……妳家花喵，可以借我拍一張嗎？一張就好！'],
});
KuiCam.prototype.inView = function (hm) { const c = hm.cat, [ex, eh, ez] = this.eye3(), X = c.x / TS, Z = c.y / TS; return Math.hypot(X - ex, Z - ez) < this.range / TS && angDiff(Math.atan2(Z - ez, X - ex), this.ang) < this.half; };
MUSIC.M.mskui = { bpm: 128, ch: [[53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 64], [57, 60, 64, 67]], sc: [77, 79, 81, 84, 86, 88], d: 0.7, w: 'triangle', v: 0.034, pad: 0.014 };

// ---------- 牆、地板、燈光、直播畫面 ----------
{
  const wall = (g, w, h, seed, x0 = 0) => { g.fillStyle = '#ffeef2'; g.fillRect(0, 0, w, h); const R = rng(seed); for (let j = 0; j < 5; j++) for (let i = -1; i < w / 0.62; i++) { const x = i * 0.62 + (j % 2) * 0.31 + x0, y = 0.3 + j * 0.46; g.fillStyle = 'rgba(255,170,196,0.3)'; for (let k = 0; k < 5; k++) { const a = k * 1.257 - 1.57; g.beginPath(); g.ellipse(x + Math.cos(a) * 0.055, y + Math.sin(a) * 0.055, 0.042, 0.03, a, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,214,120,0.6)'; g.beginPath(); g.arc(x, y, 0.025, 0, 7); g.fill(); } g.fillStyle = '#ffc2d4'; g.fillRect(0, h - 0.92, w, 0.92); for (let i = 0; i * 0.4 < w + 0.4; i++) { g.fillStyle = '#ffd3e0'; g.beginPath(); g.arc(i * 0.4, h - 0.92, 0.2, Math.PI, 0); g.fill(); g.fillStyle = i % 2 ? '#ffb8cd' : '#ffc6d7'; g.fillRect(i * 0.4 - 0.2, h - 0.92, 0.4, 0.8); } HMP.skirt(g, w, h, '#fff8fa', 0.12); void R; };
  const polas = (g, x, y, n, seed) => { const R = rng(seed); g.strokeStyle = '#c8a07a'; g.lineWidth = 0.014; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + n * 0.18, y + 0.16, x + n * 0.36, y); g.stroke(); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, X = x + u * n * 0.36, Y = y + 0.32 * u * (1 - u) + 0.02; g.save(); g.translate(X, Y); g.rotate((R() - 0.5) * 0.2); g.fillStyle = 'rgba(120,50,80,0.2)'; g.fillRect(-0.12, 0.02, 0.27, 0.33); g.fillStyle = '#ffffff'; g.fillRect(-0.135, 0, 0.27, 0.33); g.fillStyle = ['#ffd9a0', '#bfe0ff', '#ffc4d8', '#c8f0d0', '#e0ccff'][i % 5]; g.fillRect(-0.11, 0.025, 0.22, 0.21); g.fillStyle = '#f4d8e0'; g.beginPath(); g.ellipse(0, 0.16, 0.06, 0.055, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-0.055, 0.13); g.lineTo(-0.045, 0.07); g.lineTo(-0.01, 0.11); g.moveTo(0.055, 0.13); g.lineTo(0.045, 0.07); g.lineTo(0.01, 0.11); g.fill(); g.fillStyle = '#e8b070'; g.fillRect(-0.02, -0.03, 0.04, 0.06); g.restore(); } };
  MSHOP.kui.art = {
    front: '#ffd6e2', gateCol: '#ff9ab8', fk: 130,
    floor: [(g, w, h) => { HMP.planks(g, w, h, { seed: 15, ph: 0.34, cols: ['#ecd3bd', '#e6cab2', '#f0dac6', '#e2c4aa', '#ead0ba'] }); HMP.rug(g, 4.0, 2.3, 5.6, 2.9, { a: '#ffd0de', b: '#ffffff', c: '#ff9ab8', seed: 9, round: 1 }); HMP.rug(g, 6.6, 8.9, 2.6, 1.3, { a: '#d8ecff', b: '#ffffff', c: '#8ac0ec', seed: 4, round: 1 }); HMP.mat(g, 1.35, 12.28, 1.1, 0.42, '歡迎'); g.strokeStyle = 'rgba(70,50,70,0.8)'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(4.05, 5.3); g.quadraticCurveTo(4.3, 6.2, 4.8, 6.3); g.quadraticCurveTo(5.3, 6.4, 5.36, 6.86); g.stroke(); const R = rng(6); for (let i = 0; i < 30; i++) { const x = R() * w, y = R() * h; g.fillStyle = ['#ffb0c8', '#ffe08a', '#bfe0ff'][i % 3]; g.save(); g.translate(x, y); g.rotate(R() * 6); g.fillRect(-0.03, -0.015, 0.06, 0.03); g.restore(); } }],
    wall: [(g, w, h) => { wall(g, w, h, 3); g.fillStyle = 'rgba(255,190,120,0.25)'; g.fillRect(2.5, 0, 3.0, h - 0.92); g.save(); g.translate(1.35, 0.92); g.shadowColor = '#ff6a9a'; g.shadowBlur = 22; g.strokeStyle = '#ff8cb0'; g.lineWidth = 0.05; msFont(g, 0.56); g.strokeText('葵の花', 0, 0); g.shadowBlur = 0; g.fillStyle = '#fff4f8'; g.fillText('葵の花', 0, 0); g.restore(); polas(g, 5.75, 0.62, 6, 4); polas(g, 5.6, 1.25, 6, 9); HMP.curtain(g, 3.0, 0.34, 2.0, 1.7, { col: '#ffe4b8', open: 0.5 }); }],
    side: [], sideL: [(g, w, h) => { wall(g, w, h, 8); HMP.window(g, 1.2, 0.55, 1.5, 1.2, { seed: 3, moon: [0.3, 0.3, 0.13], fr: '#ffffff' }); HMP.curtain(g, 1.2, 0.55, 1.5, 1.25, { col: '#ffb8cf', dots: '#ffffff', open: 0.26 }); polas(g, 7.6, 0.7, 7, 12); }], sideR: [(g, w, h) => { wall(g, w, h, 9); polas(g, 1.2, 0.7, 7, 15); HMP.window(g, 6.4, 0.55, 1.5, 1.2, { seed: 5, fr: '#ffffff' }); HMP.curtain(g, 6.4, 0.55, 1.5, 1.25, { col: '#ffb8cf', dots: '#ffffff', open: 0.26 }); g.save(); g.translate(4.6, 0.95); for (let i = 0; i < 9; i++) { const im = ctSprig(['lavender', 'rose', 'babys'][i % 3]), z = 0.7; g.save(); g.translate((i - 4) * 0.24, 0.05 * (i % 2)); g.rotate(Math.PI + (i - 4) * 0.03); g.drawImage(im, -z * im.width / im.height / 2, -z / 2, z * im.width / im.height, z); g.restore(); } g.strokeStyle = '#c8a07a'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(-1.2, -0.3); g.lineTo(1.2, -0.3); g.stroke(); g.restore(); }],
    yard(g, w, h) { jiRoad(g, w, h, 17, 2); const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(60,20,50,0.25)'); q.addColorStop(1, 'rgba(24,10,26,0.95)'); g.fillStyle = q; g.fillRect(0, 0, w, h); },
  };
  MSHOP.kui.art.side = [MSHOP.kui.art.sideL[0]];
  msArt('kui', {
    env: hm => ({ clear: [0.06, 0.03, 0.05], amb: [0.24, 0.17, 0.2], sky: [0.05, 0.035, 0.05], sunCol: [0.26, 0.2, 0.24], mist: [0.36, 0.2, 0.28, 0.05] }),
    light(hm, st, F, L) {
      const t = hm.t, on = hm.unlit ? 0 : hm.tilt ? 0.35 : 1, G2 = hm.gift > 0 ? 1 : 0, pc = [[1, 0.5, 0.7], [0.5, 0.8, 1], [1, 0.9, 0.5]][Math.floor(t * 5) % 3]; if (!hm.chasing) { L.push({ x: KU_CAM.x, y: 2.1, z: 3.9, r: 4.8, c: [0.42 * on, 0.37 * on, 0.35 * on], pri: 6 }); groundQuad(F.decalGlow, 4.0, 3.2, 4.4, 3.2, 0, [1, 0.94, 0.88, 0.07 * on], 0.018); } L.push({ x: 1.4, y: 1.9, z: 0.9, r: 3.0, c: [0.9, 0.34, 0.5], pri: 3 }, { x: 6.7, y: 1.5, z: 8.3, r: 3.0, c: [0.4, 0.62, 0.95], pri: 3 }, { x: 2.6, y: 2.2, z: 10.2, r: 4.2, c: [0.66, 0.48, 0.42], pri: 2 }, { x: 6.8, y: 2.2, z: 2.2, r: 3.0, c: [0.6, 0.42, 0.4], pri: 2 });
      if (G2) L.push({ x: 4.0, y: 1.6, z: 3.0, r: 4.2, c: pc.map(v => v * 0.8), pri: 7 }); if (hm.flashT > 0) { hm.flashT -= R3.dt; if (!Prefs81.dimFlashes) L.push({ x: hm.pal.X, y: 1.2, z: hm.pal.Z + 0.8, r: 3, c: [2, 2, 2.1], pri: 9 }); }
      for (let i = 0; i < 16; i++) { const x = 0.3 + i * 0.51; glowQuad(F.glow, x, 2.92 + Math.sin(i * 1.3) * 0.06, 0.2, 0.13, [1, 0.8, 0.5, 0.5 + 0.35 * Math.sin(t * 2.4 + i * 1.7)]); }
    },
    draw(hm, st, F, L, vis) {
      const t = hm.t, KU_CAM = hm.AL ? { x: 7.4, z: 5.95 } : KU_CAM0; if (MDL.has('kring') && vis(5.2)) { const T = hm.tilt > 0 ? smooth(Math.min(1, (hm.tiltT = (hm.tiltT || 0) + R3.dt) * 5)) : 0, r = (hm.AL ? Math.PI * 1.5 : Math.PI) + T * 1.25 + (hm.mei && !hm.chasing ? wrapA(-hm.cam.ang - Math.PI / 2) : 0); F.lit.push({ mesh: hideMesh('kring', PROP_S.kring, Math.round(r * 24 / TAU) / 24 * TAU), img: MDL.img.kring, sh: true, o: { off: [KU_CAM.x, 0, KU_CAM.z], fat: 0.01 } }); if (!hm.unlit) { glowQuad(F.glow, KU_CAM.x, 1.8, KU_CAM.z - 0.05, 1.1, [1, 0.95, 0.88, T ? 0.06 : 0.12]); } shadowAt(F, KU_CAM.x * TS, KU_CAM.z * TS, 0.8, 0.34, 0.6); }
      for (const [x, z, f] of [[2.45, 0.86, 0], [5.72, 0.8, 1]]) { pushSprite(F.sprites, homePampas(), x * TS, z * TS, { minLight: [0.4, 0.34, 0.36], flip: !!f }); shadowAt(F, x * TS, z * TS, 0.6, 0.24, 0.8); }
      for (const [x, z] of [[1.5, 9.5], [6.9, 10.3]]) if (vis(z)) hmScraps(st, F, x, z, 0.66, 0.54, 0.25); if (vis(11.8)) { const im = homeToy('drybox'); pushSprite(F.sprites, im, 7.5 * TS, 11.62 * TS, { minLight: [0.36, 0.32, 0.34] }); shadowAt(F, 7.5 * TS, 11.62 * TS, 0.6, 0.24, 0.8); }
    },
    overlay(hm, g, W, H) {
      if (hm.card) return; const low = lowK(hm) > 0.5, wd = W > H * 1.15; if (hm.gift > 0 && !low) kuFx(hm, g, W, H);
      // 直播留言：左下角
      const x = 12, y1 = H - (wd ? 30 : 150), Q = hm.chat, lh = 21; g.save(); let y = y1; for (let i = Q.length - 1; i >= 0 && i >= Q.length - (low ? 3 : 5); i--) { const q = Q[i], a = clamp(q.t * 8, 0, 1) * clamp((9 - q.t) / 1.5, 0, 1) * (1 - (Q.length - 1 - i) * 0.12); if (a <= 0.02) continue; g.globalAlpha = a; g.font = `700 12.5px ${UI_FONT}`; const n = q.n + '　', w1 = g.measureText(n).width; g.font = `${q.hot ? 900 : 700} ${q.hot ? 13.5 : 12.5}px ${UI_FONT}`; const w2 = g.measureText(q.s).width; g.fillStyle = q.hot ? 'rgba(200,40,80,0.62)' : 'rgba(30,16,34,0.5)'; CM.rr(g, x, y - lh + 4, w1 + w2 + 16, lh - 2, 9); g.fill(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `700 12.5px ${UI_FONT}`; g.fillStyle = q.c; g.fillText(n, x + 8, y - lh / 2 + 3); g.font = `${q.hot ? 900 : 700} ${q.hot ? 13.5 : 12.5}px ${UI_FONT}`; g.fillStyle = '#fff'; g.fillText(q.s, x + 8 + w1, y - lh / 2 + 3); y -= lh + 1; }
      g.globalAlpha = 1; { const s = hm.view >= 10000 ? (hm.view / 10000).toFixed(1) + '萬' : hm.view.toLocaleString(); g.font = `900 12px ${UI_FONT}`; const w = g.measureText(s).width; g.fillStyle = '#e8304f'; CM.rr(g, x, y - lh, 40, 18, 5); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('LIVE', x + 20, y - lh + 9.5); g.fillStyle = 'rgba(30,16,34,0.55)'; CM.rr(g, x + 44, y - lh, w + 30, 18, 5); g.fill(); g.fillStyle = '#ff8cb0'; g.beginPath(); g.arc(x + 55, y - lh + 6.5, 2.8, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 55, y - lh + 14, 4.6, 3.6, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(s, x + 64, y - lh + 9.5); }
      if (hm.giftT < 2.8 && hm.gift <= 0 && !hm.tilt && !hm.unlit && !hm.mei) CM.text(g, W / 2, H * 0.24, `大禮物倒數 ${Math.ceil(hm.giftT)}`, '#ffe27a', 17, 0.75 + 0.25 * Math.sin(hm.t * 12)); g.restore();
    },
  });
  HM_TOY.drybox = g => { g.fillStyle = '#d8b08a'; CM.rr(g, -0.24, -0.18, 0.48, 0.18, 0.02); g.fill(); g.stroke(); g.fillStyle = '#c09468'; g.fillRect(-0.24, -0.18, 0.48, 0.03); for (const [x, y, c] of [[-0.15, -0.25, '#c8788a'], [-0.04, -0.28, '#d8a85a'], [0.07, -0.26, '#9a7ab8'], [0.16, -0.24, '#c86a5a']]) { g.strokeStyle = '#7a8a5a'; g.lineWidth = 0.016; g.beginPath(); g.moveTo(x, y); g.lineTo(x * 0.8, -0.17); g.stroke(); g.strokeStyle = '#2a1c2e'; g.fillStyle = c; g.beginPath(); g.arc(x, y, 0.048, 0, 7); g.fill(); g.lineWidth = 0.018; g.stroke(); } };
}
// 一大瓶蒲葦：毛茸茸的，放在拱門兩邊
function homePampas() {
  const id = 'kpampas'; if (TEX[id]) return TEX[id]; const w = 1.5, h = 2.1, K = 170, c = makeCanvas(w * K, h * K), g = c.getContext('2d'), R = rng(14); g.scale(K, K); g.translate(w / 2, h - 0.04); g.lineJoin = g.lineCap = 'round';
  for (const [a, l, s] of [[-0.42, 1.35, 0.9], [0.44, 1.3, 0.9], [-0.24, 1.6, 1], [0.26, 1.55, 1], [0, 1.72, 1.1], [-0.12, 1.3, 0.85], [0.13, 1.25, 0.85]]) { g.save(); g.translate(a * 0.18, -0.42); g.rotate(a); g.strokeStyle = '#a88a5c'; g.lineWidth = 0.022; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * 0.62); g.stroke(); const y0 = -l * 0.5, len = 0.62 * s; for (const p of [0, 1]) for (let i = 0; i < 46; i++) { const u = i / 46, q = (i % 2 ? 1 : -1), wd = Math.sin(Math.min(1, u * 1.25 + 0.12) * Math.PI) * 0.13 * s + 0.012, y = y0 - u * len; g.strokeStyle = p ? ['#f4e6cc', '#ead6b2', '#fff4e0', '#e4cba2'][i % 4] : '#9a7a56'; g.lineWidth = p ? 0.026 : 0.046; g.beginPath(); g.moveTo(0, y + 0.04); g.quadraticCurveTo(q * wd * 0.7, y - 0.02, q * wd + (R() - 0.5) * 0.03, y + 0.03 - u * 0.09); g.stroke(); } g.restore(); }
  g.strokeStyle = '#2a1c2e'; g.lineWidth = 0.022; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-0.13, -0.52); g.quadraticCurveTo(-0.08, -0.42, -0.19, -0.26); g.quadraticCurveTo(-0.22, 0, -0.1, 0); g.lineTo(0.1, 0); g.quadraticCurveTo(0.22, 0, 0.19, -0.26); g.quadraticCurveTo(0.08, -0.42, 0.13, -0.52); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffc4d6'; g.beginPath(); g.ellipse(0, -0.17, 0.075, 0.075, 0, 0, 7); g.fill(); c.__mip = true; return (TEX[id] = { img: c, w, h, lift: -0.04 });
}
// 大禮物的特效：彩帶、愛心、火箭，蓋住整個畫面（可是看得到花喵）
function kuFx(hm, g, W, H) {
  const t = hm.t, k = smooth(clamp(hm.gift / 0.5, 0, 1)) * smooth(clamp((5.2 - hm.gift) / 0.3 + 0.2, 0, 1)); g.save(); g.globalAlpha = k * 0.9; const C = ['#ff6a9a', '#ffd84a', '#7ad0ff', '#a8f08a', '#d0a0ff']; for (let i = 0; i < 46; i++) { const u = ((i * 0.618 + t * (0.32 + (i % 5) * 0.06)) % 1.15), x = ((i * 0.377) % 1) * W + Math.sin(t * 2 + i) * 16, y = u * H * 1.05 - 20; g.save(); g.translate(x, y); g.rotate(t * 3 + i); g.fillStyle = C[i % 5]; if (i % 4 === 0) { const s = 9; g.beginPath(); g.moveTo(0, s * 0.8); g.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.7, -s * 1.3, 0, -s * 0.4); g.bezierCurveTo(s * 0.7, -s * 1.3, s * 1.5, -s * 0.2, 0, s * 0.8); g.fill(); } else g.fillRect(-7, -3.5, 14, 7); g.restore(); }
  { const u = (t * 0.42) % 1.3, x = W * (u * 1.3 - 0.15), y = H * (0.62 - u * 0.42), s = Math.min(W, H) * 0.09; g.save(); g.translate(x, y); g.rotate(-0.5); g.fillStyle = 'rgba(255,200,90,0.8)'; g.beginPath(); g.moveTo(-s * 0.9, -s * 0.24); g.lineTo(-s * (1.7 + 0.3 * Math.sin(t * 30)), 0); g.lineTo(-s * 0.9, s * 0.24); g.fill(); g.fillStyle = '#fff'; g.strokeStyle = CT.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(s * 1.2, 0); g.quadraticCurveTo(s * 0.6, -s * 0.5, -s * 0.8, -s * 0.36); g.lineTo(-s * 0.8, s * 0.36); g.quadraticCurveTo(s * 0.6, s * 0.5, s * 1.2, 0); g.fill(); g.stroke(); g.fillStyle = '#ff6a9a'; g.beginPath(); g.arc(s * 0.3, 0, s * 0.18, 0, 7); g.fill(); g.stroke(); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(-s * 0.4, q * s * 0.36); g.lineTo(-s * 0.9, q * s * 0.74); g.lineTo(-s * 0.8, q * s * 0.3); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
  g.globalAlpha = k; CT.word(g, hm.chasing ? '火箭 ×1' : '嘉年華 ×1', W / 2, H * 0.27, Math.min(W * 0.11, 46), { t: 5.2 - hm.gift + (hm.chasing ? -1.8 : 0), wob: 1, col: ['#fff6d0', '#ff9ad0'], out: '#c43a8a' }); g.restore();
}
// 回憶的圖：第一次開播
function kuFirst(g, w, h, t) {
  g.fillStyle = CT.lg(g, 0, 0, 0, h, [[0, '#ffd6e4'], [1, '#f2a8c4']]); g.fillRect(0, 0, w, h); const pw = h * 0.5, ph = h * 0.92, x = w * 0.34, y = h * 0.52; g.save(); g.translate(x, y); g.rotate(-0.06); CT.box(g, -pw / 2, -ph / 2, pw, ph, 12, '#2f2836', 3); g.beginPath(); CM.rr(g, -pw / 2 + 6, -ph / 2 + 10, pw - 12, ph - 20, 6); g.save(); g.clip(); g.fillStyle = '#ffeecf'; g.fillRect(-pw / 2, -ph / 2, pw, ph); const m = castOf('m_kui'), K = pw / 27; m.h.hold = null; m.h.moving = false; m.draw(g, 0, ph * 0.62, K, { psi: Math.PI / 2, look: Math.PI / 2, mood: M_(t % 5 < 2.5 ? 'shy wave' : 'worry idle'), cam: 1 }); g.restore(); g.fillStyle = '#e8304f'; CM.rr(g, -pw / 2 + 11, -ph / 2 + 16, 34, 15, 4); g.fill(); CT.ink2(g, 'LIVE', -pw / 2 + 28, -ph / 2 + 24, 10, '#fff'); CT.ink2(g, '觀看 3', pw / 2 - 28, -ph / 2 + 24, 11, '#6a3a4a'); g.restore();
  const L = [['媽媽', '女兒加油！！', '#fff0c0'], ['機器人 88', '恭喜您獲得大獎', '#d6ecff'], ['ｆｆｊｊｊ', 'ㄆㄆㄆㄆㄆ', '#ffd6e4']]; L.forEach(([n, s, c], i) => { const k = smooth(clamp((t - 0.6 - i * 0.6) / 0.25, 0, 1)); if (k <= 0) return; const X = w * 0.58, Y = h * (0.24 + i * 0.24); g.save(); g.globalAlpha = k; CT.box(g, X, Y - h * 0.09, w * 0.38, h * 0.19, 8, '#fff8fb', 2.4); g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `900 ${h * 0.062}px ${UI_FONT}`; g.fillStyle = shade(c, -0.45); g.fillText(n, X + 9, Y - h * 0.038); g.font = `700 ${h * 0.06}px ${UI_FONT}`; g.fillStyle = '#5a3a4a'; g.fillText(s, X + 9, Y + h * 0.045); g.restore(); }); const z = h * 0.42; g.drawImage(rvFace('kui', t % 3 < 0.2 ? 'happy' : 'open'), w - z * 0.86, h - z * 0.72, z, z);
}
function kuDry(g, w, h, t) {
  g.fillStyle = CT.lg(g, 0, 0, 0, h, [[0, '#f6e2d0'], [1, '#d8b498']]); g.fillRect(0, 0, w, h); g.strokeStyle = '#a07a5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, h * 0.12); g.quadraticCurveTo(w / 2, h * 0.2, w, h * 0.12); g.stroke(); const T = ['rose', 'sunflower', 'lavender', 'carnation', 'babys', 'hydrangea', 'tulip']; T.forEach((f, i) => { const u = (i + 0.5) / T.length, x = u * w, y = h * (0.12 + 0.16 * u * (1 - u) * 2), k = smooth(clamp((t - i * 0.18) / 0.3, 0, 1)), im = ctSprig(f), z = h * 0.6 * k; if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.1 + i) * 0.05); g.fillStyle = '#c8a078'; g.fillRect(-4, -4, 8, 14); g.rotate(Math.PI); g.drawImage(im, -z * im.width / im.height / 2, -z * 1.02, z * im.width / im.height, z); g.restore(); }); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(240,206,170,0.5)'; g.fillRect(0, 0, w, h); g.restore(); g.fillStyle = CT.rg(g, w * 0.5, h * 0.3, h * 0.1, h * 0.9, [[0, 'rgba(255,240,200,0.4)'], [1, 'rgba(120,70,60,0.28)']]); g.fillRect(0, 0, w, h);
}
