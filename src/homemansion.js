// ================= 山坡上的大宅：裡面 =================
// 三層樓：地下室（洗衣間、廚房）、一樓（大廳、餐廳、書房）、二樓（走廊、收藏室、小嚴的房間）。
//   ・鎮館的「綠絨蒿」關在玻璃罩裡，要三把小鑰匙：管家的掛在水晶燈上、夫人的在書房的抽屜、小嚴的壓在棉被底下
//   ・爬掛毯、開抽屜、鑽棉被，三招剛好各拿一把；沒學的人就等管家把水晶燈放下來、夫人自己開抽屜、小嚴睡到翻身
//   ・管家整晚樓上樓下跑：拉鈴可以把他叫走；把時鐘撥快，他就提早去做下一件事；躲進他端的餐蓋，還能被他端上樓
//   ・送菜的小電梯三層樓都到得了；洗衣滑道只能往下，從二樓一路滑到地下室的籃子裡
//   ・玻璃罩一打開就會響起音樂盒，三個人都會跑過來……他們好久沒有同時站在一個房間裡了
const MN_CH = { x: 2.6, z: 32.4, up: 2.5, lo: 0.9 };   // 水晶燈：掛在哪、平常多高、放下來多高
const MN_LIFT = [{ x: 9.2, z: 5.84, f: 6.14 }, { x: 9.2, z: 26.64, f: 26.94 }, { x: 9.2, z: 44.22, f: 44.54 }];   // 小電梯在每一層的位置
const MN_BELLS = {   // 拉鈴的繩子、管家聽到以後走到哪裡
  cor: { x: 7.5, z: 5.52, go: [6.9, 7.2], name: '走廊' }, yan: { x: 6.3, z: 9.74, go: [5.4, 13.2], name: '少爺的房間' }, study: { x: 7.5, z: 21.74, go: [3.0, 24.9], name: '書房' }, din: { x: 3.2, z: 26.32, go: [2.0, 27.3], name: '餐廳' },
};
const MN_KEYS = { a: { name: '管家的鑰匙', col: '#cfd8ea' }, b: { name: '夫人的鑰匙', col: '#f3a9be' }, c: { name: '小嚴的鑰匙', col: '#f6d36a' } };
// 管家一個晚上要做的事：[名字, 幾分開始, 過了就不做, 條件]
const MN_JOBS = [['milk', 1385, 1432], ['chand', 1410, 1505], ['wind', 1431, 1500], ['tea', 1447, 1505, hm => hm.mad.home], ['round', 1474, 1525], ['blanket', 1524, 1580, hm => hm.mad.slept], ['dish', 1555, 1590, hm => !hm.N.dish]];
const LULLABY = [[64, 1], [67, 1], [72, 2], [71, 1], [67, 1], [69, 2], [65, 1], [69, 1], [67, 2], [63, 2], [64, 3]];   // 晚安曲：倒數第二個音是「錯」的
const mnHz = n => 440 * Math.pow(2, (n - 69) / 12);
function mnTune(hm, o = {}) { let t = o.d || 0; const s = o.s || 0.3; LULLABY.slice(0, o.n || 99).forEach(([n, l]) => { SFX.tone(mnHz(n + (o.up || 12)), 0.5 * l * s + 0.35, { delay: t, vol: o.vol || 0.09, type: o.type || 'sine' }); if (!o.thin) SFX.tone(mnHz(n + (o.up || 12) + 12), 0.25, { delay: t, vol: (o.vol || 0.09) * 0.35, type: 'triangle' }); t += l * s; }); return t; }

PEEKER.butler.shoeH = '擦得會反光的皮鞋……是管家';
HM_TALK.butler = { miss: ['……這裡，本來有一盆花。'], missEnd: ['……晚點再補上一盆。', '……就當作是我記錯了。'], drop: '……又是哪一位客人？', turn: ['……'], hangBed: ['床底下……？'], hangSofa: ['椅子底下……？'], woke: ['……是。馬上來。'], dream: '……是夢。' };
HM_TALK.yan = { miss: ['咦？花不見了！'], missEnd: ['……嘿嘿。'], drop: '哇！', turn: ['嗯……再彈一次……', '……晚安曲……', '（翻身）'], hangBed: ['床底下……是你嗎？'], hangSofa: ['咦？'], woke: ['……花喵？', '……媽媽？', '是誰……'], dream: '……好想再作一次那個夢。' };
HM_TALK.madam = { miss: ['我桌上的花呢？'], missEnd: ['……算了。'], drop: '……什麼聲音？', turn: ['……合約……第三條……'], hangBed: ['……？'], hangSofa: ['……？'], woke: ['……幾點了？'], dream: '……我睡著了啊。' };

// ---------- 管家 ----------
class ButlerAtHome extends HomeFolk {
  constructor(hm) { super(hm, 'butler', 'butler', { x: 4.2 * TS, y: 45.3 * TS, dir: 'down', range: 4.8, half: 0.56, speed: 26 }); this.sus = 0; this.tray = 0; this.busy = 0; this.call = null; this.cur = null; this.rk = Math.floor(Math.random() * 4); }
  leaveSeat() { this.lookAng = undefined; this.wantSit = false; }
  resume() { super.resume(); this.lookAng = undefined; this.busy = 0; this.cur = null; }
  eyeTo(half, range) { this.half += (half - this.half) * 0.2; this.range += (range * TS - this.range) * 0.2; }
  eyes0() { this.half = this.half0; this.range = this.range0; }
  brk(hm) { return !!this.call || !!(hm.alarm && !this.gat); }
  due(hm) { const T = hm.time + hm.N.ahead, N = hm.N.b; for (const [id, at, end, ok] of MN_JOBS) if (!N[id] && T >= at && T < end && (!ok || ok(hm))) return id; return hm.time >= 1438 && hm.time < 1458 && !N.greet && !hm.mad.home ? 'greet' : null; }
  need(hm) { return this.brk(hm) || !!this.due(hm); }
  // 有事叫他：手上沒東西、不是在忙，就馬上過去
  ask(C) { if (this.call && this.call.who === 'madam') return; this.call = C; this.poke(); }
  poke() { if (this.state === 'live' && !this.onSt && !this.tray && !this.busy) { this.script = null; this.path = []; this.moving = false; } }
  *w(hm, t, f) { yield* this.wait(t, (d, r) => { this.seatStep(d); if (f) f(d, r); if (this.brk(hm)) return false; }); }
  *scan(hm, T, w = 2.0) { const a = this.ang; yield* this.w(hm, T, (d, r) => { this.feel('doubt', 'look'); this.ang = a + Math.sin((T - r) * 1.45) * w; this.turning = 0.16; this.dir = angToDir(this.ang); }); }
  update(dt, hm) { if (this.tray) this.feel(this.tray === 'cloche' && hm.tr && hm.tr.n === this ? 'think' : 'calm', { cloche: 'tray', tea: 'traytea', blanket: 'carryb', dish: 'traydish', pot: 'carrypot' }[this.tray] || 'tray', 0.3); super.update(dt, hm); }
  *life(hm) {
    for (;;) {
      if (hm.alarm && !this.gat) { yield* this.gather(hm); continue; }
      if (this.call) { yield* this.answer(hm); continue; }
      const id = this.due(hm); if (id) { this.cur = id; this.eyes0(); if (this.sitK > 0) yield* this.rise(); const ok = yield* this['j_' + id](hm); this.cur = null; this.busy = 0; if (ok !== false) hm.N.b[id] = 1; continue; }
      yield* this.rest(hm);
    }
  }
  // 沒事的時候都在廚房：煮東西、擦杯子、看監視器
  *rest(hm) {
    if (hm.fl(this.y / TS).i !== 2 || hm.room(this.y / TS).id !== 'kit') { yield* this.to(3.0, 47.1); if (this.need(hm)) return; }
    const n = this.rk = (this.rk + 1) % 4, late = hm.time > 1500, stop = () => { if (this.need(hm)) return false; };
    if (n === 0) { yield* this.go(6.0, 45.04); yield* this.turn(-Math.PI / 2); yield* this.wait(7.5, () => { this.feel('calm', 'stirk'); this.eyeTo(0.4, 1.4); return stop(); }); this.eyes0(); }
    else if (n === 1) { yield* this.sit(hm.mseat); if (!late) yield* this.wait(9, dt => { this.seatStep(dt); this.eyeTo(0.4, 1.2); this.feel(Math.sin(hm.t * 0.6) > 0.3 ? 'think' : 'calm', 'spinsit'); return stop(); }); else { let v = 2; this.catpic = 1; yield* this.wait(15, dt => { this.seatStep(dt); this.eyeTo(0.4, 1.1); v -= dt; if (v <= 0) { v = 5; if (hm.room(hm.cat.y / TS).id === 'kit' || hm.room(hm.cat.y / TS).id === 'cel') this.talk(pick(['……這張，拍得真好。', '……尾巴翹得真高。', '（小聲）……今天也來了。']), 2); } this.feel('tender', 'sofaphone'); return stop(); }); this.catpic = 0; } this.eyes0(); yield* this.rise(); }
    else if (n === 2) { yield* this.go(4.1, 45.3); yield* this.turn(Math.PI / 2); const a = this.ang; yield* this.wait(8.5, (d, r) => { this.feel('calm', 'polishg'); this.ang = a + Math.sin(r * 0.8) * 0.5; this.dir = angToDir(this.ang); return stop(); }); }
    else { yield* this.go(3.0, 47.6); yield* this.turn(Math.PI / 2); const a = this.ang; yield* this.wait(3.6, (d, r) => { this.feel('calm', 'idle'); this.ang = a + Math.sin(r * 1.6) * 0.75; this.turning = 0.16; this.dir = angToDir(this.ang); return stop(); }); }
  }
  // 22:30 起托盤就放在廚房桌上；23:05 端上去給小嚴
  *j_milk(hm) {
    this.busy = 1; if (!this.tray) {
      yield* this.to(5.0, 45.4); yield* this.turn(Math.PI / 2); yield* this.wait(0.9, () => this.feel('calm', 'give')); const in1 = hm.tr && hm.tr.k === 'cloche'; hm.trayAt = null; this.tray = 'cloche'; if (in1) { hm.tr.n = this; this.talk('……今天的餅乾，好像特別重。', 2.4); } else this.talk('少爺的牛奶和餅乾。', 1.9); yield* this.wait(1.5);
    }
    hm.N.milkUp = 1; yield* this.to(2.0, 10.5); this.talk('少爺，打擾了。', 1.7); yield* this.to(8.6, 13.05); yield* this.turn(0); this.tray = 0; hm.trayAt = 'night'; SFX.tone(880, 0.05, { vol: 0.06, type: 'triangle' }); yield* this.wait(0.7, () => this.feel('calm', 'give'));
    const Y = hm.yan; this.talk(Y.at === hm.bed ? '牛奶要趁熱喝。……我知道您還沒睡。' : '牛奶放在這裡了。', 2.4); yield* this.wait(2.4, () => this.feel('tender', 'bow')); hm.N.milkDone = hm.t || 0.1; yield* this.to(6.9, 7.4); return true;
  }
  // 放下水晶燈，一顆一顆擦
  *j_chand(hm) {
    const C = hm.ch, N = hm.N; if (N.chT === undefined) N.chT = 34; const wx = 0.72, wz = 32.35, crank = function* (me, to) { yield* me.to(wx, wz); yield* me.turn(Math.PI); C.want = to; let k = 0; while (Math.abs(C.h - to) > 0.02) { const dt = yield; k -= dt; me.feel('firm', 'crank'); me.eyeTo(0.5, 2.4); if (k <= 0) { k = 0.16; SFX.tone(420 + Math.random() * 60, 0.025, { vol: 0.05, type: 'square' }); } } me.eyes0(); };
    if (C.want > 1.5 && N.chT > 0) { yield* crank(this, MN_CH.lo); if (this.brk(hm)) return false; this.talk('三十七顆水晶。一天擦一次。', 2.2); }
    if (N.chT > 0) { yield* this.to(3.95, 32.5); yield* this.turn(Math.PI); let k = 6; yield* this.w(hm, N.chT, dt => { N.chT -= dt; k -= dt; if (k <= 0) { k = 11; this.talk(pick(['三十五……三十六……', '少爺小時候，拿走過一顆當寶石。', '……鑰匙也擦一擦。']), 2.2); } this.feel('calm', 'polish'); this.ang = Math.PI + Math.sin(hm.t * 0.7) * 0.35; this.dir = angToDir(this.ang); this.eyeTo(0.5, 3.2); }); this.eyes0(); if (this.brk(hm)) return false; N.chT = 0; }
    const up = hm.cat.top && !hm.cat.jump && hm.platAt(hm.cat.x / TS, hm.cat.y / TS, hm.cat.h) === hm.fur.chand; if (up) this.talk('……今晚特別重。', 2); yield* crank(this, MN_CH.up); return true;
  }
  *j_wind(hm) { yield* this.to(0.62, 31.95); yield* this.turn(-Math.PI / 2); this.talk('快十二點了。', 1.8); yield* this.w(hm, 3.6, () => { this.feel('calm', 'raise'); this.eyeTo(0.4, 1.6); }); this.eyes0(); return !this.brk(hm); }
  // 在大門口等夫人回來
  *j_greet(hm) { this.busy = 1; yield* this.to(6.35, 36.75, 1.15); yield* this.turn(Math.PI / 2); while (!hm.mad.home && hm.time < 1462 && !hm.alarm) { yield; this.feel('calm', 'waitb'); this.eyeTo(0.4, 2.6); } if (hm.mad.home) { this.face(hm.mad.x, hm.mad.y); yield* this.wait(1.6, () => this.feel('calm', 'bow')); this.talk('歡迎回來，夫人。', 2); yield* this.wait(3.4, () => { this.face(hm.mad.x, hm.mad.y); this.feel('smile', 'waitb'); }); } this.eyes0(); return true; }
  // 泡茶端到書房，順便把書櫃上的帝王花拿下來澆水
  *j_tea(hm) {
    this.busy = 1; if (this.tray !== 'tea') { yield* this.to(6.0, 45.04); yield* this.turn(-Math.PI / 2); yield* this.wait(3.2, () => { this.feel('calm', 'stirk'); this.eyeTo(0.4, 1.4); }); this.eyes0(); this.tray = 'tea'; }
    yield* this.to(3.1, 23.85); yield* this.turn(-0.5); this.tray = 0; hm.teaOn = 1; yield* this.wait(0.8, () => this.feel('calm', 'give')); this.talk('夫人，請用茶。', 1.8); yield* this.wait(1.6); const M = hm.mad, f = hm.flowers.find(f => f.id === 'top');
    if (f && f.avail && f.on === 'bk2') { if (!M.slept) M.talk('謝謝。……那盆帝王花，是不是該澆水了？', 2.6); yield* this.wait(2.2, () => this.feel('smile', 'waitb')); yield* this.go(8.5, 22.85); yield* this.turn(-Math.PI / 2); yield* this.wait(1.1, () => this.feel('calm', 'raise')); if (f.avail && f.on === 'bk2') { f.avail = false; this.tray = 'pot'; yield* this.go(6.95, 23.75); yield* this.turn(Math.PI); yield* this.wait(0.6); this.tray = 0; Object.assign(f, { avail: true, x: 5.92, z: 23.56, h: 0.92, on: 'pdesk', sx: 6.9, sz: 24.4 }); hm.N.topDown = 1; yield* this.wait(1.2, () => this.feel('calm', 'give')); } }
    yield* this.to(2.0, 27.4); return true;
  }
  // 巡邏：收藏室、走廊、小嚴的房間
  *j_round(hm) {
    this.eyes0(); yield* this.to(5.0, 4.7, 1); if (this.brk(hm)) return false; yield* this.scan(hm, 3.6, 1.2); yield* this.go(7.6, 3.3); yield* this.scan(hm, 2.4); if (this.brk(hm)) return false; yield* this.go(2.3, 3.4); const lost = hm.flowers.filter(f => f.gal && !f.avail).length; this.talk(lost ? `少了${'一二三四五六'[lost - 1] || '好幾'}朵……。嗯，花會自己走路。` : '……都還好好的。', 2.2); yield* this.scan(hm, 2.6); if (this.brk(hm)) return false;
    yield* this.go(3.6, 7.4); yield* this.to(1.9, 10.7); if (hm.yan.blind) this.talk('……晚安，少爺。', 1.8); yield* this.w(hm, 2, () => this.feel('tender', 'idle')); if (this.brk(hm)) return false; yield* this.to(6.2, 35.4); yield* this.scan(hm, 2.6); return !this.brk(hm);
  }
  *j_blanket(hm) { this.busy = 1; if (this.tray !== 'blanket') { yield* this.to(8.5, 35.95); yield* this.turn(-Math.PI / 2); yield* this.wait(1, () => this.feel('calm', 'give')); this.tray = 'blanket'; hm.throwOn = 0; } yield* this.to(3.85, 22.75, 0.9); yield* this.turn(0); this.tray = 0; hm.mad.blank = 1; yield* this.wait(1.4, () => this.feel('tender', 'give')); this.talk('……辛苦了，夫人。', 2.2); yield* this.wait(2.2, () => this.feel('tender', 'idle')); yield* this.to(2.0, 27.4); return true; }
  // 兩點：在小門旁邊放一碟牛奶
  *j_dish(hm) { this.busy = 1; if (this.tray !== 'dish') { yield* this.to(4.1, 45.3); yield* this.turn(-Math.PI / 2); yield* this.wait(1.6, () => this.feel('calm', 'give')); this.tray = 'dish'; } yield* this.to(1.5, 53.5); yield* this.turn(Math.PI / 2 + 0.6); this.tray = 0; hm.N.dish = 1; yield* this.wait(1.8, () => this.feel('tender', 'kneel')); this.talk('……今晚，也辛苦了。', 2.4); yield* this.wait(2.4, () => this.feel('tender', 'kneel')); yield* this.to(3.0, 47.1); return true; }
  // 有人拉鈴、有聲音、呼叫器響了
  *answer(hm) {
    const C = this.call, N = hm.N; this.call = null; this.eyes0(); if (this.sitK > 0) yield* this.rise();
    if (C.k === 'bell') {
      const B = MN_BELLS[C.id], mad = C.who === 'madam'; this.talk(mad ? '是，夫人。' : pick(['來了。', '馬上來。', `……${B.name}的鈴？`]), 1.7); yield* this.to(B.go[0], B.go[1], 1.3); if (this.brk(hm)) return; if (C.who === 'oc') { yield* this.ocBell(hm); return; }
      if (mad) { this.face(hm.mad.x, hm.mad.y); hm.mad.talk('剛剛這裡有一隻貓。', 2.2); yield* this.wait(2.4, () => this.feel('calm', 'waitb')); this.talk('……想必是夫人太累了。', 2.2); yield* this.scan(hm, 4.6); return; }
      const n = N.rings = (N.rings || 0) + 1, home = C.id === 'study' && hm.mad.home; this.talk(home ? '夫人，您找我？' : n === 1 ? (C.id === 'yan' ? '少爺？' : '……沒有人？') : n === 2 ? '……又響了。這鈴，也老了。' : n === 3 ? '……是誰在拉鈴？' : n === 4 ? '……第四次了。' : '先拆下來吧。明天請人來修。', 2.2);
      if (home && !hm.mad.slept) { yield* this.wait(2.0, () => this.feel('calm', 'waitb')); hm.mad.talk('我沒有拉鈴啊？', 2); yield* this.wait(1.6); } yield* this.scan(hm, n < 3 ? 4.2 : 7); if (n >= 3) { this.sus = 1; } if (n >= 5 && !this.brk(hm)) { yield* this.wait(1.6, () => this.feel('firm', 'raise')); N.bellOff = 1; SFX.play('knock'); if (hm.fl(this.y / TS) === hm.floor) UI.toast('管家把拉鈴拆下來了，今晚不會再響', 2600); }
      return;
    }
    if (C.k === 'cam') { this.talk('監視器……？', 1.6); const s = this.clampPt(clamp(C.x, 0.8, hm.W - 0.8) * TS, C.z * TS, hm); yield* this.to(s[0] / TS, s[1] / TS, 1.5); if (this.brk(hm)) return; yield* this.scan(hm, 5.4); this.talk(pick(['……只看到尾巴。', '……是我多心了。']), 1.9); return; }
    if (C.k === 'water') { yield* this.to(4.15, 45.0, 1.1); yield* this.turn(-Math.PI / 2); yield* this.wait(3, () => this.feel('calm', 'give')); yield* this.to(2.0, 10.6); hm.yan.talk('……我又不渴了。', 2); yield* this.wait(1.6, () => this.feel('dots', 'idle')); return; }
    const p = hm.fl(C.z) === hm.fl(this.y / TS); this.talk(p ? '……什麼聲音？' : hm.fl(C.z).i < hm.fl(this.y / TS).i ? '……樓上的聲音？' : '……樓下的聲音？', 1.8); const q = hm.falls.find(f => f.o === (hm.lastPush && hm.lastPush.o) && !f.clean); if (q) { yield* this.toSpot(hm, q); return; } const s = this.clampPt(C.x * TS, C.z * TS, hm); yield* this.to(s[0] / TS, s[1] / TS, 1.3); yield* this.scan(hm, 4);
  }
  *toSpot(hm, f) { const sb = this.standBy(hm, f.x, f.z); yield* this.to(sb[0], sb[1], 1.3); yield* this.tidy(hm, f); }
  // 音樂盒響了：衝到收藏室
  *gather(hm) {
    this.gat = 1; this.busy = 1; this.eyes0(); if (this.tray) { hm.trayAt = null; this.tray = 0; } if (this.sitK > 0) yield* this.rise(); this.talk('收藏室……！', 1.8); this.setEmote('ex', 1.2); yield* this.to(7.35, 3.75, 1.55); this.face(5 * TS, 2.6 * TS); const A = hm.alarm; if (A) A.here.b = 1; while (hm.alarm && !hm.alarm.done) { yield; this.face(5 * TS, 2.6 * TS); if (!hm.alarm) break; if (!hm.scn) this.feel('shock', 'idle'); this.blind = !!hm.scn; } this.blind = false;
    yield* this.wait(1.4); yield* this.go(5.75, 3.35); yield* this.turn(-2.5); yield* this.wait(2.2, () => this.feel('doubt', 'chin')); this.talk('……一根虎斑的毛。', 2.2); yield* this.wait(2.4, () => this.feel('tender', 'chin')); if (hm.duo && hm.duo.on) { this.talk('……還有一根，橘色的。', 2.2); yield* this.wait(2.4, () => this.feel('smile', 'chin')); } this.talk('（收進口袋）', 1.6); yield* this.wait(1.4, () => this.feel('smile', 'waitb')); this.busy = 0;
  }
  hearHome(x, y, r, src, hm) {
    if (this.onSt || !this.active() || this.state === 'alert' || this.gat === 1 || this.blind) return; if (this.peek) { this.hear(x, y, hm); return; } if (this.tray || this.busy) { if (src === 'obj') this.setEmote('q', 1); return; }
    if (src === 'obj') { const f = hm.lastPush && hm.falls.find(q => q.o === hm.lastPush.o); if (f) { this.setEmote('ex', 1); const me = this; this.path = []; this.state = 'live'; this.script = (function* () { if (me.sitK > 0) yield* me.rise(); yield* me.tidy(hm, f); })(); this.script.next(); return; } }
    if (this.sitK > 0.5 && src === 'cat' && r < 3.4) { this.setEmote('q', 0.9); SFX.play('q'); this.hearN = (this.hearN || 0) + 1; if (this.hearN % 2) return; } this.goSee(x, y, 1.15);
  }
}
// ---------- 小嚴 ----------
class YanAtHome extends HomeFolk {
  constructor(hm) { super(hm, 'yan', 'butler', { x: hm.tent.fx * TS, y: hm.tent.fz * TS, dir: 'down', range: 3.6, half: 0.7, speed: 24 }); this.eyeH = 1.05; this.noShut = 1; }
  leaveSeat() { this.lookAng = undefined; this.wantSit = false; this.hm.sleeping = false; }
  resume() { super.resume(); this.lookAng = undefined; }
  active() { return super.active() && !this.hm.pal && !this.pre; }
  eyeTo(half, range) { this.half += (half - this.half) * 0.2; this.range += (range * TS - this.range) * 0.2; }
  poke() { if (this.state === 'live') { this.script = null; this.path = []; this.moving = false; } }
  spot() { this.setEmote('q', 1); }
  // 看到花喵：他不會叫人
  onFull(hm) { this.susp = 0; if (hm.pal) return; hm.pal = 1; this.hush(hm); }
  hush(hm) { this.poke(); const me = this, c = hm.cat; this.state = 'live'; this.script = (function* () { if (me.sitK < 0.1) me.face(c.x, c.y); me.setEmote('ex', 1); SFX.play('ex'); me.talk('……！', 1); yield* me.wait(1.0, dt => { me.seatStep(dt); me.feel('shock', me.sitK > 0.5 ? me.at === hm.bed ? 'bedup' : 'tentread' : 'cheeks'); }); me.talk(hm.S.met ? '噓——你又來了！' : '噓——你是花店的貓！', 2.2); SFX.play('heart'); hm.fx.hearts(c.x, c.y - 8, 5); yield* me.wait(2.2, dt => { me.seatStep(dt); me.feel('joy', me.sitK > 0.5 ? me.at === hm.bed ? 'bedup' : 'tentread' : 'whisper'); }); me.talk(hm.butler.y / TS < 16 ? '管家伯伯就在樓上，小心！' : hm.S.keys.c ? '拿到我的鑰匙了？……另外兩把，一把很高，一把在抽屜裡。' : '那個玻璃罩……我也好想看它打開。', 3); if (!hm.S.met) { hm.S.met = 1; hm.run.cans += 5; UI.toast('小嚴不會告訴管家。他給了你一塊餅乾　罐罐 +5', 3200); } else UI.toast('小嚴假裝什麼都沒看到', 2400); yield* me.wait(3, dt => { me.seatStep(dt); me.feel('smile', me.sitK > 0.5 ? me.at === hm.bed ? 'bedup' : 'tentread' : 'whisper'); }); })(); this.script.next(); }
  *life(hm) {
    const N = hm.N; for (;;) {
      if (hm.alarm && !this.gat) { yield* this.gather(hm); continue; }
      if (hm.time >= 1420 || N.yanBed) { N.yanBed = 1; yield* this.goBed(hm); continue; }
      if (N.milkDone && !N.cookie) { yield* this.cookie(hm); continue; }
      if (N.cookie) { yield* this.stars(hm); N.yanBed = 1; continue; }
      if (N.milkUp) { yield* this.pretend(hm); continue; }
      yield* this.tentRead(hm);
    }
  }
  // 在帳篷裡用手電筒看書
  *tentRead(hm) { if (this.at !== hm.tent) yield* this.sit(hm.tent); hm.torch = 1; let k = 5; for (;;) { const dt = yield; this.seatStep(dt); this.ang = angTurn(this.ang, Math.PI / 2, dt * 4); this.dir = 'down'; this.eyeTo(0.5, 1.7); this.feel(Math.sin(hm.t * 0.4) > 0.2 ? 'smile' : 'wide', 'tentread'); k -= dt; if (k <= 0) { k = 9 + Math.random() * 5; if (hm.floor.i === 0) this.talk(pick(['……藍色的罌粟，長在四千公尺高的地方。', '……「怕熱，所以住在玻璃屋裡」。', '……「一輩子只開一次」。']), 2.6); } if (hm.N.milkUp || hm.time >= 1420 || hm.alarm) return; } }
  // 聽到管家上樓的腳步聲：關燈、跳上床裝睡
  *pretend(hm) { if (this.at !== hm.bed) { while (hm.fl(hm.butler.y / TS).i !== 0 && !hm.N.milkDone) { const dt = yield; this.seatStep(dt); this.feel('smile', this.sitK > 0.5 ? 'tentread' : 'idle'); if (hm.alarm) return; } this.setEmote('ex', 1); this.talk('啊，管家伯伯！', 1.2); hm.torch = 0; SFX.play('light'); yield* this.rise(); yield* this.go(hm.bed.fx, hm.bed.fz, 1.7); yield* this.turn(-Math.PI / 2, 9); this.at = hm.bed; this.wantSit = true; while (!this.seatStep(yield)) this.feel('worry', 'bedup'); } this.pre = 1; while (!hm.N.milkDone && !hm.alarm) { const dt = yield; this.seatStep(dt); this.feel('sleepy', 'sleep'); } yield* this.wait(3.2, dt => { this.seatStep(dt); this.feel('sleepy', 'sleep'); }); this.pre = 0; }
  // 管家走了：掀開餐蓋
  *cookie(hm) {
    if (this.at !== hm.bed) { yield* this.go(hm.bed.fx, hm.bed.fz, 1.3); this.at = hm.bed; this.wantSit = true; while (!this.seatStep(yield)) this.feel('calm', 'bedup'); } this.pre = 0; this.talk('……走了嗎？', 1.6); yield* this.wait(1.8, dt => { this.seatStep(dt); this.feel('doubt', 'bedup'); }); const T = hm.tr; hm.N.cookie = 1;
    if (T && T.k === 'cloche') { T.lid = 1; SFX.tone(1320, 0.3, { vol: 0.08, type: 'sine' }); this.setEmote('ex', 1.2); yield* this.wait(0.7, () => this.feel('shock', 'bedup')); T.open = 1; hm.pal = 1; hm.stats.cloche = (hm.stats.cloche || 0) + 1; this.talk('餅乾……變成貓了？！', 2.2); SFX.play('heart'); hm.fx.hearts(9.4 * TS, 12.8 * TS, 6); yield* this.wait(2.4, () => this.feel('joy', 'bedup')); this.talk('噓——我不會說的。', 2); if (!hm.S.met) { hm.S.met = 1; hm.run.cans += 5; UI.toast('小嚴分了你一半的餅乾　罐罐 +5', 3000); } yield* this.wait(2.2, () => this.feel('smile', 'bedup')); }
    else { hm.trayLid = 1; yield* this.wait(5, () => this.feel('happy', 'bedup')); this.talk('……今天的是巧克力的！', 1.8); yield* this.wait(1.6, () => this.feel('joy', 'bedup')); }
  }
  // 睡前看一下星星
  *stars(hm) { if (this.sitK > 0) yield* this.rise(); yield* this.go(5.62, 11.3); yield* this.turn(-Math.PI / 2 - 0.2); this.talk('今天看得到獵戶座。', 2); while (hm.time < 1418 && !hm.alarm) { yield; this.feel('happy', 'scope'); this.eyeTo(0.4, 0.9); this.ang = -Math.PI / 2 - 0.2; this.dir = 'up'; } this.half = this.half0; this.range = this.range0; }
  *goBed(hm) { this.pre = 0; hm.torch = 0; if (this.at !== hm.bed) { if (this.sitK > 0) yield* this.rise(); yield* this.go(hm.bed.fx, hm.bed.fz); yield* this.turn(-Math.PI / 2); } if (hm.alarm) return; yield* this.sleep(hm); }
  *gather(hm) { this.gat = 1; hm.sleeping = false; hm.deep = 0; this.blind = false; if (this.sitK > 0) { this.talk('……是晚安曲！', 1.8); yield* this.wait(0.9, () => this.feel('shock', this.at === hm.bed ? 'bedup' : 'tentread')); yield* this.rise(); } yield* this.to(3.35, 3.45, 1.45); this.face(5 * TS, 2.6 * TS); if (hm.alarm) hm.alarm.here.y = 1; while (hm.alarm && !hm.alarm.done) { yield; this.face(5 * TS, 2.6 * TS); if (!hm.scn) this.feel('wide', 'cheeks'); } hm.N.yanBed = 1; if (hm.mad.gat) { yield* this.wait(0.6); hm.walkers = 1; } }
  hearHome(x, y, r, src, hm) { if (!this.active() || hm.pal || this.gat === 1) return; if (hm.sleeping && this.sitK > 0.4) { if (src !== 'cat' || r >= 3.2) this.wakeUp = [x, y]; return; } if (this.at === hm.tent && src !== 'obj') { this.setEmote('q', 1); return; } if (this.state === 'live') this.setEmote('q', 1); }
}
// ---------- 夫人 ----------
class MadamAtHome extends HomeFolk {
  constructor(hm) { super(hm, 'madam', 'butler', { x: 5 * TS, y: 39.5 * TS, dir: 'up', range: 4.4, half: 0.54, speed: 23 }); this.noShut = 1; this.hidden = true; this.home = 0; this.slept = 0; }
  leaveSeat() { this.wantSit = false; } eyeTo(half, range) { this.half += (half - this.half) * 0.2; this.range += (range * TS - this.range) * 0.2; }
  eyes0() { this.half = this.half0; this.range = this.range0; } poke() { if (this.state === 'live' && !this.onSt && this.home) { this.script = null; this.path = []; this.moving = false; } }
  spot() { this.setEmote('q', 1.2); SFX.play('q'); this.talk('……？', 1); }
  // 看到貓：她會拉鈴叫管家
  onFull(hm) { this.susp = 0; this.cool = hm.t + 14; const me = this, c = hm.cat; this.path = []; this.state = 'live'; this.script = (function* () { if (me.sitK < 0.1) me.face(c.x, c.y); me.setEmote('ex', 1); SFX.play('ex'); me.talk('……貓？', 1.6); yield* me.wait(1.3, dt => { me.seatStep(dt); me.feel('shock', me.sitK > 0.5 ? 'deskup' : 'idle'); }); hm.ring('study', 'madam'); me.talk('管家！', 1.6); yield* me.wait(5, dt => { me.seatStep(dt); me.half = 0.6; me.ang = angTurn(me.ang, Math.atan2(c.y - me.y, c.x - me.x), dt * 2); me.dir = angToDir(me.ang); me.feel('doubt', me.sitK > 0.5 ? 'deskup' : 'idle'); }); me.eyes0(); })(); this.script.next(); UI.toast('夫人看到你了！她拉鈴叫管家，快躲起來', 2800); }
  active() { return super.active() && !(this.cool > this.hm.t); }
  *life(hm) {
    if (!this.home) { while (hm.time < 1441) yield; yield* this.arrive(hm); }
    for (;;) { if (hm.alarm && !this.gat) { yield* this.gather(hm); continue; } if (hm.time >= 1518 || this.slept) { yield* this.nod(hm); continue; } yield* this.work(hm); }
  }
  *arrive(hm) {
    const f = hm.floors[1]; if (hm.floor.i === 1) { [0, 0.16, 0.3, 0.52].forEach((d, i) => SFX.tone(i === 3 ? 900 : 2100 + i * 260, 0.05, { delay: d, vol: 0.12, type: 'square' })); UI.toast('喀嚓……大門開了。是夫人回來了！', 2400); vibrate([30, 60, 30]); } else UI.toast(hm.floor.i ? '樓上傳來開門的聲音……夫人回來了' : '樓下傳來開門的聲音……夫人回來了', 2600);
    this.x = 5 * TS; this.y = (f.z1 + 1.6) * TS; this.ang = -Math.PI / 2; this.dir = 'up'; this.hidden = false; yield* this.wait(1.2); hm.fdoor = 1; SFX.play('door'); yield* this.wait(0.35); yield* this.walkTo(5, f.z1 - 0.75); hm.fdoor = 0; SFX.play('door'); this.home = 1; yield* this.wait(2.6, () => this.feel('sleepy', 'idle')); this.talk('小嚴睡了嗎？', 1.9); yield* this.wait(2.2, () => this.feel('tender', 'idle')); if (hm.fl(hm.butler.y / TS).i === 1 && Math.hypot(hm.butler.x - this.x, hm.butler.y - this.y) < 40) hm.butler.talk('睡了。……應該。', 2.2); yield* this.wait(1.8);
    // 經過餐廳，摸一下空著的那張椅子
    yield* this.to(7.12, 29.8); yield* this.turn(Math.PI); this.talk('……', 1.6); yield* this.wait(2.6, () => { this.feel('sad', 'give'); this.eyeTo(0.4, 1.6); }); this.eyes0(); yield* this.to(hm.mdesk.fx, hm.mdesk.fz);
  }
  // 在書房加班：低頭寫、抬頭想；中間會去打開對面的抽屜，看完忘了關
  *work(hm) {
    if (this.at !== hm.mdesk || this.sitK < 1) yield* this.sit(hm.mdesk); const stop = () => { if (hm.alarm || hm.time >= 1518) return false; };
    for (let n = 0; ; n++) {
      yield* this.wait(6.5 + Math.random() * 3, dt => { this.seatStep(dt); this.ang = angTurn(this.ang, Math.PI / 2, dt * 4); this.dir = 'down'; this.eyeTo(0.42, 1.3); this.feel('think', 'write'); return stop(); }); if (hm.alarm || hm.time >= 1518) return;
      if (hm.time > 1462 && !hm.N.letter) { hm.N.letter = 1; yield* this.letter(hm); return; }
      this.talk(pick(['……第三條，要改。', '（嘆氣）', '……幾點了？', '明天還有兩個會。']), 1.8); const s = Math.random() < 0.5 ? 1 : -1; yield* this.wait(3.2, (dt, r) => { this.seatStep(dt); this.eyeTo(0.55, 4.4); this.ang = Math.PI / 2 + s * Math.sin((3.2 - r) * 2) * 0.85; this.dir = angToDir(this.ang); this.lookAng = this.ang; this.feel('sleepy', 'deskup'); return stop(); }); this.lookAng = undefined; this.eyes0();
    }
  }
  *letter(hm) { const d = hm.drw.find(d => d.id === 'm2'); if (!d) return; yield* this.rise(); yield* this.go(d.fx, d.fz); yield* this.turn(Math.atan2(d.z - d.fz, d.x - d.fx)); if (d.open < 0.1) d.set(hm, 1, { own: 1 }); d.own = 1; yield* this.wait(1.0, () => this.feel('tender', 'give')); this.talk('……三個人都有空的那天。', 2.6); yield* this.wait(3.8, () => { this.feel('sad', 'letter'); this.eyeTo(0.35, 1.2); }); this.talk('是哪一天呢……', 2); yield* this.wait(2, () => { this.feel('sad', 'letter'); this.eyeTo(0.35, 1.2); }); this.eyes0(); if (hm.floor.i === 1 && hm.room(hm.cat.y / TS).id === 'study') UI.toast('夫人忘了把抽屜關起來……', 2600); }
  // 趴在桌上睡著了
  *nod(hm) { if (this.at !== hm.mdesk || this.sitK < 1) yield* this.sit(hm.mdesk); if (!this.slept) { this.talk('……瞇一下就好。', 2); yield* this.wait(1.6, dt => { this.seatStep(dt); this.feel('sleepy', 'deskup'); }); } this.slept = 1; for (;;) { const dt = yield; this.seatStep(dt); this.ang = angTurn(this.ang, Math.PI / 2, dt * 4); this.dir = 'down'; this.blind = true; this.shutEye = 1; this.feel('sleepy', 'desknap'); if (hm.alarm && !this.gat) { this.blind = false; this.shutEye = 0; return; } if (this.wakeUp) { this.wakeUp = null; this.blind = false; this.shutEye = 0; this.setEmote('q', 1.2); this.talk('……嗯？幾點了？', 1.8); yield* this.wait(4, (d, r) => { this.eyeTo(0.6, 3.8); this.ang = Math.PI / 2 + Math.sin(r * 1.6) * 0.8; this.dir = angToDir(this.ang); this.feel('sleepy', 'deskup'); }); this.eyes0(); } } }
  *gather(hm) { this.gat = 1; this.blind = false; this.shutEye = 0; if (this.sitK > 0) { this.talk('……這首曲子。', 1.8); yield* this.wait(1.2, dt => { this.seatStep(dt); this.feel('shock', 'deskup'); }); yield* this.rise(); } yield* this.to(6.3, 3.05, 1.5); this.face(5 * TS, 2.6 * TS); if (hm.alarm) hm.alarm.here.m = 1; while (hm.alarm && !hm.alarm.done) { yield; this.face(5 * TS, 2.6 * TS); if (!hm.scn) this.feel('wide', 'idle'); this.blind = !!hm.scn; } this.slept = 0; yield* this.wait(0.8); yield* this.to(hm.bed.fx - 1.3, hm.bed.fz + 0.4, 0.9); yield* this.turn(-0.5); this.blind = true; for (;;) { yield; this.feel('tender', 'idle'); } }
  hearHome(x, y, r, src, hm) { if (this.hidden || !this.home || this.onSt || this.gat || this.state === 'alert') return; if (this.blind) { if (r >= 4.5) this.wakeUp = [x, y]; return; } this.setEmote('q', 1); if (r >= 5 && src === 'obj' && !(this.rg > hm.t)) { this.rg = hm.t + 20; hm.ring('study', 'madam'); } }
}

// ================= 大宅 =================
const mnFl = z => z < 18.6 ? 0 : z < 40.8 ? 1 : 2;
HOMES.mansion = {
  id: 'mansion', owner: 'mansion', who: '大宅', name: '大宅的地下室', first: '溫室旁邊有一扇通到地窖的木門，破了一個洞……鑽得進去！', hint: '大宅的圍牆跳得過去了。溫室旁邊，好像有一扇通到地窖的木門……', hintIf: run => !!run.upg.jump && !((run.homes && run.homes.mansion) || {}).n, W: 10, L: 55, slow: 0.3, backLine: '喀嚓……夫人回來了！',
  hello: hm => hm.N.dish ? '小門旁邊有一碟牛奶……是誰放的？' : hm.time < 1385 ? '這裡是大宅的地下室。管家在隔壁的廚房，桌上有一個蓋著的托盤……' : hm.time < 1440 ? '這裡是大宅的地下室。管家正在樓上忙，夫人還沒回來' : '這裡是大宅的地下室。夫人在一樓的書房，管家跑上跑下的',
  alley: { x: 10.35, z: 50.3, dz: 50.06, out: [10.35, 50.5], hatch: 1 }, outName: '大宅的花園', gate: { x: 2.2, z: 54.5 },
  shots: { gal: { x: 5, z0: 3.6 }, cor: { x: 4.2, z0: 8.2 }, yan: { x: 6.4, z0: 13.2 }, study: { x: 5, z0: 25.2 }, din: { x: 5, z0: 29.6 }, hall: { x: 3.6, z0: 34.6 }, kit: { x: 4.6, z0: 47.0 }, cel: { x: 5.6, z0: 51.8 } }, panel: ['#5a3a4a', '#3c2638', '#20141f'],
  floors: [
    { id: 'f2', name: '二樓', z0: 0, z1: 15.6, holes: [{ x0: 5.9, z0: 8.55, x1: 8.9, z1: 9.52 }], first: '走廊最左邊的牆上有一個洗衣滑道：跳進去，可以一路滑到地下室' },
    { id: 'f1', name: '一樓', z0: 21.6, z1: 37.8, gate: { x: 5 }, out: 'mansionF', first: '樓梯右邊就是大廳。天花板上那盞水晶燈，好像有東西在閃' },
    { id: 'b1', name: '地下室', z0: 43.8, z1: 55, gate: { x: 2.2, z: 54.5 }, out: 'mansionB' },
  ],
  rooms: [{ id: 'gal', name: '收藏室', z0: 0, z1: 5.4 }, { id: 'cor', name: '走廊', z0: 5.4, z1: 9.6 }, { id: 'yan', name: '小嚴的房間', z0: 9.6, z1: 15.6 }, { id: 'study', name: '書房', z0: 21.6, z1: 26.2 }, { id: 'din', name: '餐廳', z0: 26.2, z1: 30.8 }, { id: 'hall', name: '大廳', z0: 30.8, z1: 37.8 }, { id: 'kit', name: '廚房', z0: 43.8, z1: 48.2 }, { id: 'cel', name: '洗衣間', z0: 48.2, z1: 55 }],
  walls: [{ z: 5.4, d0: 4.3, d1: 5.7 }, { z: 9.6, d0: 1.2, d1: 2.4 }, { z: 26.2, d0: 1.2, d1: 2.4 }, { z: 30.8, d0: 3.1, d1: 4.3 }, { z: 48.2, d0: 2.4, d1: 3.6 }],
  stairs: [
    // 大樓梯：大廳 ↔ 二樓走廊；廚房的樓梯：洗衣間 ↔ 大樓梯底下的小門
    { id: 'grand', fl: [1, 0], at: [[5.4, 33.85], [9.35, 9.04]], pts: [[[5.4, 33.45, 0.02], [5.4, 31.95, 1.26], [5.4, 31.4, 1.28], [6.2, 31.4, 1.28], [8.9, 31.4, 3.2]], [[8.9, 9.04, 0], [6.3, 9.04, -1.85]]], name: ['上樓', '下樓'] },
    { id: 'cellar', fl: [2, 1], at: [[4.15, 48.78], [8.32, 32.35]], pts: [[[4.55, 48.78, 0.02], [8.3, 48.78, 3.18]], [[8.32, 31.8, 0], [8.32, 31.5, -0.3]]], name: ['上樓', '下樓'], on: (hm, n, e, go) => { if (e === 1) hm.cdoor = 1; }, off: hm => { hm.cdoor = 0; } },
  ],
  stuff: hm => {
    const lg = (x0, x1, z0, z1, r = 0.05) => [[x0, z0, r, r], [x1, z0, r, r], [x0, z1, r, r], [x1, z1, r, r]]; return [
      // ---- 二樓：收藏室
      { id: 'gvrod', name: '窗簾桿', soft: 1, rail: 2, x0: 2.3, z0: 0.08, x1: 7.7, z1: 0.38, y0: 2.54, y1: 2.6, top: 1, vis: [], railTip: '站在收藏室的窗簾桿上！整個房間都看得到' },
      { id: 'ped', model: { k: 'domeped', x: 5, z: 2.6 }, name: '玻璃罩', x0: 4.58, z0: 2.18, x1: 5.42, z1: 3.02, y0: 0, y1: 0.92 },
      ...[[1.3, 1.0], [8.7, 1.0], [1.3, 3.75], [8.7, 3.75]].map(([x, z], i) => ({ id: 'pl' + i, model: { k: 'plinth', x, z }, name: '石台', x0: x - 0.3, z0: z - 0.3, x1: x + 0.3, z1: z + 0.3, y0: 0, y1: 0.86 })),
      // ---- 走廊
      { id: 'con', model: { k: 'console', x: 2.7, z: 5.8 }, name: '玄關櫃', x0: 1.7, z0: 5.52, x1: 3.7, z1: 6.08, y0: 0, y1: 0.86, top: 1 },
      { id: 'jar', model: { k: 'jar', x: 6.35, z: 5.98 }, name: '青花大缸', x0: 6.0, z0: 5.64, x1: 6.7, z1: 6.32, y0: 0, y1: 0.66, vis: [[6.05, 0, 5.68, 6.65, 0.62, 6.28]] },
      { id: 'dw0', model: { k: 'dumbw', x: 9.2, z: 5.82 }, name: '送菜的小電梯', wz: 5.4, x0: 8.72, z0: 5.5, x1: 9.68, z1: 6.14, y0: 0, y1: 3.1 },
      { id: 'rail0', name: '樓梯扶手', x0: 5.84, z0: 8.44, x1: 8.9, z1: 9.6, y0: 0, y1: 0.84, top: 1, rail: 1, plat: { x0: 5.9, x1: 8.84, z0: 8.4, z1: 8.6 }, vis: [] },
      // ---- 小嚴的房間
      { id: 'ydesk', model: { k: 'ydesk', x: 3.95, z: 10.12 }, name: '書桌', x0: 3.0, z0: 9.78, x1: 4.9, z1: 10.46, y0: 0, y1: 0.82, top: 1 },
      { id: 'scope', model: { k: 'scope', x: 5.55, z: 10.35 }, name: '望遠鏡', x0: 5.3, z0: 10.12, x1: 5.8, z1: 10.58, y0: 0, y1: 1.3, vis: [] },
      { id: 'ybed', model: { k: 'ybed', x: 8.12, z: 11.36 }, name: '床', x0: 6.6, z0: 10.34, x1: 9.75, z1: 12.38, y0: 0, y1: 0.63, top: 1, plat: { x0: 6.65, x1: 9.45, z0: 10.38, z1: 12.36 }, vis: [[6.6, 0, 10.34, 9.65, 0.63, 12.38], [9.6, 0, 10.34, 9.8, 1.2, 12.38]] },
      { id: 'ynight', model: { k: 'ynight', x: 9.4, z: 12.98 }, name: '床頭櫃', x0: 9.06, z0: 12.68, x1: 9.74, z1: 13.28, y0: 0, y1: 0.6, top: 1 },
      { id: 'toyb', model: { k: 'toyb', x: 0.72, z: 11.6 }, name: '玩具箱', x0: 0.2, z0: 11.3, x1: 1.24, z1: 11.9, y0: 0, y1: 0.52, top: 1 },
      { id: 'tent', model: { k: 'tent', x: 2.05, z: 13.35 }, name: '帳篷', x0: 1.1, z0: 12.7, x1: 3.0, z1: 14.0, y0: 0, y1: 1.7, vis: [[1.15, 0, 12.72, 2.95, 1.0, 13.0], [1.1, 0, 12.8, 1.4, 0.9, 13.9], [2.7, 0, 12.8, 3.0, 0.9, 13.9]] },
      // ---- 一樓：書房
      { id: 'svrod', name: '窗簾桿', soft: 1, rail: 2, x0: 2.45, z0: 21.68, x1: 7.55, z1: 21.98, y0: 2.54, y1: 2.6, top: 1, vis: [], railTip: '沿著窗簾桿走，兩邊都通到書櫃頂上' },
      { id: 'bk1', model: { k: 'tallbook', x: 1.22, z: 21.96 }, name: '書櫃', x0: 0.14, z0: 21.72, x1: 2.3, z1: 22.2, y0: 0, y1: 2.42, top: 1, plat: { x0: 0.2, x1: 2.26, z0: 21.74, z1: 22.18 } },
      { id: 'bk2', model: { k: 'tallbook', x: 8.78, z: 21.96 }, name: '書櫃', x0: 7.7, z0: 21.72, x1: 9.86, z1: 22.2, y0: 0, y1: 2.42, top: 1, plat: { x0: 7.74, x1: 9.8, z0: 21.74, z1: 22.18 } },
      { id: 'pdesk', model: { k: 'pdesk', x: 5, z: 23.8 }, name: '書桌', x0: 3.7, z0: 23.3, x1: 6.3, z1: 24.3, y0: 0, y1: 0.92, top: 1 },
      { id: 'mchair', model: { k: 'mchair', x: 5, z: 22.7 }, name: '椅子', x0: 4.64, z0: 22.4, x1: 5.36, z1: 22.98, y0: 0, y1: 0.52, vis: [[4.68, 0.5, 22.4, 5.32, 1.5, 22.56]] },
      { id: 'globe', model: { k: 'globe', x: 7.65, z: 24.75 }, name: '地球儀', x0: 7.33, z0: 24.45, x1: 7.97, z1: 25.05, y0: 0, y1: 1.05, vis: [[7.4, 0.5, 24.5, 7.9, 1.0, 25.0]] },
      // ---- 餐廳
      { id: 'fire', model: { k: 'firepl', x: 5, z: 26.56 }, name: '壁爐', wf: 26.2, x0: 3.95, z0: 26.28, x1: 6.05, z1: 26.9, y0: 0, y1: 1.32, top: 1 },
      { id: 'sideb2', model: { k: 'mside', x: 7.4, z: 26.58 }, name: '餐具櫃', x0: 6.5, z0: 26.3, x1: 8.3, z1: 26.86, y0: 0, y1: 0.86, top: 1 },
      { id: 'dw1', model: { k: 'dumbw', x: 9.2, z: 26.62 }, name: '送菜的小電梯', wz: 26.2, x0: 8.72, z0: 26.3, x1: 9.68, z1: 26.94, y0: 0, y1: 3.1 },
      { id: 'ltable', model: { k: 'ltable', x: 5, z: 28.68 }, name: '長餐桌', x0: 2.5, z0: 28.08, x1: 7.5, z1: 29.28, y0: 0.47, y1: 0.86, top: 1, legs: lg(2.75, 7.25, 28.28, 29.08, 0.07), hide: { cz: 28.68, back: 1.35, spots: [4.6, 5.0, 5.4], tip: '長長的桌巾底下！只看得到巨人的鞋子' } },
      ...[[3.55, 27.65, 0], [6.45, 27.65, 0], [3.55, 29.71, 1], [6.45, 29.71, 1]].map(([x, z, s], i) => ({ id: 'ch' + i, model: { k: 'hbchair', x, z, r: s ? Math.PI : 0 }, name: '餐椅', x0: x - 0.25, z0: z - 0.24, x1: x + 0.25, z1: z + 0.24, y0: 0, y1: 0.5, top: 1, vis: [[x - 0.22, 0, z - 0.2, x + 0.22, 0.5, z + 0.2], s ? [x - 0.22, 0.5, z + 0.1, x + 0.22, 1.25, z + 0.24] : [x - 0.22, 0.5, z - 0.24, x + 0.22, 1.25, z - 0.1]] })),
      // ---- 大廳
      { id: 'gstair', model: { k: 'gstair', x: 6.75, z: 32.18 }, name: '大樓梯', wf: 30.8, rim: 0.35, x0: 4.5, z0: 30.88, x1: 8.96, z1: 31.92, y0: 0, y1: 3.2, vis: [[4.5, 0, 30.88, 6.25, 1.28, 31.9], [6.25, 0, 30.88, 8.9, 2.2, 31.9]] },
      { id: 'gstair1', nodraw: 1, name: '大樓梯', x0: 4.5, z0: 31.92, x1: 6.3, z1: 33.5, y0: 0, y1: 1.1, vis: [[4.55, 0, 31.9, 6.25, 0.9, 32.5], [4.55, 0, 32.5, 6.25, 0.4, 33.2]] },
      { id: 'clock', model: { k: 'gclock', x: 0.5, z: 31.16 }, name: '老爺鐘', wf: 30.8, x0: 0.2, z0: 30.92, x1: 0.8, z1: 31.4, y0: 0, y1: 2.36, top: 1 },
      { id: 'pel', name: '掛毯的木架', soft: 1, rail: 1, wz: 30.8, x0: 0.94, z0: 30.9, x1: 2.86, z1: 31.22, y0: 2.54, y1: 2.64, top: 1, vis: [], railTip: '站在掛毯的木架上！水晶燈就在前面，跳得過去' },
      { id: 'chand', model: { k: 'chand', x: MN_CH.x, z: MN_CH.z, y: MN_CH.up }, name: '水晶燈', soft: 1, wf: 30.8, rim: 0.3, x0: MN_CH.x - 0.7, z0: MN_CH.z - 0.68, x1: MN_CH.x + 0.7, z1: MN_CH.z + 0.68, y0: MN_CH.up - 0.5, y1: MN_CH.up, top: 1, plat: { x0: MN_CH.x - 0.22, x1: MN_CH.x + 0.22, z0: MN_CH.z - 0.1, z1: MN_CH.z + 0.1 }, vis: [] },
      { id: 'piano', model: { k: 'piano', x: 1.85, z: 35.5 }, name: '鋼琴', x0: 1.0, z0: 34.72, x1: 2.7, z1: 35.98, y0: 0, y1: 1.0, top: 1, plat: { x0: 1.06, x1: 2.4, z0: 34.86, z1: 35.9 }, vis: [[1.0, 0.55, 34.72, 2.7, 1.0, 36.3]] },
      { id: 'keys', nodraw: 1, name: '琴鍵', x0: 1.05, z0: 35.98, x1: 2.65, z1: 36.32, y0: 0, y1: 0.74, top: 1, plat: { x0: 1.1, x1: 2.6, z0: 35.96, z1: 36.3 }, vis: [] },
      { id: 'pbench', model: { k: 'pbench', x: 1.85, z: 36.92 }, name: '琴椅', x0: 1.42, z0: 36.74, x1: 2.28, z1: 37.1, y0: 0, y1: 0.5, top: 1, vis: [[1.42, 0.3, 36.74, 2.28, 0.5, 37.1]] },
      { id: 'settee', model: { k: 'settee', x: 8.5, z: 35.0 }, name: '長椅', x0: 7.5, z0: 34.6, x1: 9.5, z1: 35.4, y0: 0.46, y1: 0.66, top: 1, plat: { x0: 7.7, x1: 9.3, z0: 34.84, z1: 35.38 }, vis: [[7.5, 0.46, 34.6, 9.5, 0.66, 35.4], [7.5, 0.46, 34.6, 9.5, 1.2, 34.82]], legs: lg(7.66, 9.34, 34.72, 35.28), hide: { cz: 35.0, back: 1.3, spots: [8.1, 8.9] } },
      { id: 'armour', model: { k: 'armour', x: 9.4, z: 31.3 }, name: '盔甲', wf: 30.8, x0: 9.1, z0: 31.02, x1: 9.72, z1: 31.58, y0: 0, y1: 2.0, vis: [[9.15, 0, 31.1, 9.65, 1.9, 31.5]] },
      // ---- 地下室：廚房
      { id: 'mondesk', model: { k: 'mondesk', x: 1.3, z: 44.26 }, name: '管家的桌子', x0: 0.3, z0: 43.92, x1: 2.3, z1: 44.6, y0: 0, y1: 0.8, top: 1, plat: { x0: 0.36, x1: 2.24, z0: 44.2, z1: 44.58 } },
      { id: 'mons', nodraw: 1, name: '監視器', soft: 1, x0: 0.36, z0: 43.94, x1: 2.24, z1: 44.12, y0: 0.8, y1: 1.62, stand: [0.36, 43.9, 2.24, 44.14, 0.75, 1.62] },
      { id: 'mstool', model: { k: 'mstool', x: 1.3, z: 45.2 }, name: '凳子', x0: 1.08, z0: 45.0, x1: 1.52, z1: 45.42, y0: 0, y1: 0.5, top: 1, vis: [] },
      { id: 'kcount', model: { k: 'kcount', x: 4.05, z: 44.26 }, name: '流理台', x0: 2.75, z0: 43.92, x1: 5.35, z1: 44.6, y0: 0, y1: 0.9, top: 1 },
      { id: 'stove', model: { k: 'stove', x: 6.4, z: 44.28 }, name: '爐台', x0: 5.6, z0: 43.92, x1: 7.2, z1: 44.65, y0: 0, y1: 0.92, top: 1, plat: { x0: 6.5, x1: 7.14, z0: 43.98, z1: 44.6 } },
      { id: 'icebox', model: { k: 'icebox', x: 7.92, z: 44.28 }, name: '冰箱', x0: 7.46, z0: 43.92, x1: 8.38, z1: 44.64, y0: 0, y1: 1.86, top: 1 },
      { id: 'dw2', model: { k: 'dumbw', x: 9.2, z: 44.22 }, name: '送菜的小電梯', x0: 8.72, z0: 43.9, x1: 9.68, z1: 44.54, y0: 0, y1: 3.1 },
      { id: 'wtable', model: { k: 'wtable', x: 5, z: 46.4 }, name: '料理桌', x0: 3.6, z0: 45.95, x1: 6.4, z1: 46.85, y0: 0.72, y1: 0.86, top: 1, legs: lg(3.72, 6.28, 46.07, 46.73, 0.06), hide: { cz: 46.4, back: 1.3, spots: [4.4, 5.6] } },
      // ---- 地下室：洗衣間、酒窖
      { id: 'sstair', model: { k: 'sstair', x: 6.55, z: 48.76 }, name: '樓梯', wf: 48.2, rim: 0.35, x0: 4.55, z0: 48.28, x1: 8.6, z1: 49.24, y0: 0, y1: 3.2, vis: [[5.8, 0, 48.28, 8.6, 1.4, 49.2], [6.9, 1.4, 48.28, 8.6, 2.6, 49.2]] },
      { id: 'basket', model: { k: 'basket', x: 0.88, z: 49.35 }, name: '洗衣籃', x0: 0.42, z0: 49.0, x1: 1.34, z1: 49.72, y0: 0, y1: 0.48, top: 1 },
      { id: 'chute', model: { k: 'chutep', x: 0.75, z: 48.6 }, name: '洗衣滑道', soft: 1, wz: 48.2, x0: 0.4, z0: 48.28, x1: 1.1, z1: 48.95, y0: 1.0, y1: 3.2, vis: [] },
      { id: 'line', name: '曬衣架', x0: 1.62, z0: 51.24, x1: 4.38, z1: 51.42, y0: 0, y1: 1.9, vis: [[1.72, 0.16, 51.28, 4.28, 1.78, 51.38]] },
      { id: 'rack1', model: { k: 'wrack', x: 6.35, z: 51.7 }, name: '酒架', x0: 5.45, z0: 51.45, x1: 7.25, z1: 51.95, y0: 0, y1: 1.72, top: 1 }, { id: 'rack2', model: { k: 'wrack', x: 8.75, z: 51.7 }, name: '酒架', x0: 7.85, z0: 51.45, x1: 9.65, z1: 51.95, y0: 0, y1: 1.72, top: 1 },
      { id: 'bar1', model: { k: 'barrel', x: 9.3, z: 48.8 }, name: '酒桶', x0: 8.95, z0: 48.46, x1: 9.65, z1: 49.14, y0: 0, y1: 0.86, top: 1 }, { id: 'bar2', model: { k: 'barrel', x: 9.25, z: 53.9 }, name: '酒桶', x0: 8.9, z0: 53.56, x1: 9.6, z1: 54.24, y0: 0, y1: 0.86, top: 1 },
      { id: 'crate', model: { k: 'wcrate', x: 5.4, z: 54.05 }, name: '木箱', x0: 4.95, z0: 53.75, x1: 5.85, z1: 54.35, y0: 0, y1: 0.56, top: 1 },
    ];
  },
  flowers: hm => {
    const lk = h => !(h.dome > 0.92), td = hm.N && hm.N.topDown; return [
      { id: 'crown', t: 'bluepoppy', x: 5, z: 2.62, h: 0.94, vase: 'moss', reach: 1.15, sx: 5, sz: 3.9, fresh: 1.6, lock: lk, re: 6, gal: 1 },
      { id: 'g0', on: 'pl0', t: 'blacktulip', x: 1.3, z: 1.0, h: 0.86, vase: 'white', reach: 1, sx: 1.4, sz: 2.0, gal: 1 }, { id: 'g1', on: 'pl1', t: 'orchid', x: 8.7, z: 1.0, h: 0.86, vase: 'pot', reach: 1, sx: 8.5, sz: 2.0, gal: 1 }, { id: 'g2', on: 'pl2', t: 'iris', x: 1.3, z: 3.75, h: 0.86, vase: 'glass', reach: 1, sx: 2.3, sz: 3.6, gal: 1 }, { id: 'g3', on: 'pl3', t: 'desertrose', x: 8.7, z: 3.75, h: 0.86, vase: 'pot', reach: 1, sx: 7.7, sz: 3.6, gal: 1 },
      { id: 'con', on: 'con', t: 'lisianthus', x: 2.15, z: 5.78, h: 0.86, vase: 'white', sx: 2.2, sz: 6.9 }, { id: 'yd', on: 'ydesk', t: 'camellia', x: 4.62, z: 10.0, h: 0.82, vase: 'mug', sx: 4.4, sz: 11.2 },
      td ? { id: 'top', on: 'pdesk', t: 'protea', x: 5.92, z: 23.56, h: 0.92, vase: 'pot', sx: 6.9, sz: 24.4, fresh: 1.4 } : { id: 'top', on: 'bk2', t: 'protea', x: 8.75, z: 21.94, h: 2.42, vase: 'pot', sx: 8.5, sz: 22.9, fresh: 1.4 },
      { id: 'desk', on: 'pdesk', t: 'peony', x: 4.02, z: 23.52, h: 0.92, vase: 'glass', sx: 3.2, sz: 24.0 }, { id: 'mant', on: 'fire', t: 'rose', x: 4.4, z: 26.56, h: 1.32, vase: 'white', sx: 4.4, sz: 27.4 }, { id: 'din', on: 'ltable', t: 'orchid', x: 5.0, z: 28.65, h: 0.86, vase: 'white', sx: 5.0, sz: 27.27 },
      { id: 'pia', on: 'piano', t: 'camellia', x: 1.3, z: 35.06, h: 1.0, vase: 'glass', sx: 3.2, sz: 35.2 }, { id: 'kit', on: 'kcount', t: 'lavender', x: 5.0, z: 44.2, h: 0.9, vase: 'mug', sx: 4.6, sz: 45.3 },
    ];
  },
  toys: hm => [
    { id: 'lid', on: 'stove', x: 6.9, z: 44.36, h: 0.92, reach: 0.4, word: '鏗鏘鏘！', r: 9, snd: 'metal', art: 'potlid', say: '……鍋蓋自己掉下來？' }, { id: 'glass', on: 'kcount', x: 3.4, z: 44.4, h: 0.9, reach: 0.4, word: '匡啷！', r: 8, art: 'wglass' }, { id: 'candle', on: 'ltable', x: 4.25, z: 28.66, h: 0.86, reach: 0.4, word: '噹啷！', r: 8, snd: 'metal', art: 'cstick' }, { id: 'plate', on: 'sideb2', x: 7.9, z: 26.6, h: 0.86, reach: 0.4, word: '匡啷！', r: 9, art: 'mplate' },
    { id: 'ink', on: 'pdesk', x: 4.62, z: 24.06, h: 0.92, reach: 0.4, word: '匡！', r: 7, art: 'inkpot' }, { id: 'phone', on: 'con', x: 3.3, z: 5.84, h: 0.86, reach: 0.4, word: '喀啦！嘟——', r: 8, snd: 'metal', art: 'tphone', say: '……電話，沒有掛好？' }, { id: 'robo', on: 'ydesk', x: 3.3, z: 10.14, h: 0.82, reach: 0.4, word: '喀噠！', r: 5, snd: 'soft', art: 'trobo' }, { id: 'wine', on: 'crate', x: 5.62, z: 54.04, h: 0.56, reach: 0.5, word: '匡啷！', r: 8, art: 'wbottle' },
  ],
  topTip: ['右邊的書櫃頂上有一盆帝王花……窗戶旁邊的窗簾爬得上去', '右邊的書櫃頂上有一盆帝王花。管家送茶來的時候，會不會拿下來澆水呢……'],
  flee: [[2.0, 27.4], [4.6, 7.2], [3.0, 47.1]],
  cloths: hm => [
    { id: 'gl', pat: 'velvet', x0: 2.5, x1: 3.42, y0: 0.05, y1: 2.5, z: 0.25, n: 4, amp: 0.055, top: 'gvrod' }, { id: 'gr', pat: 'velvet', x0: 6.58, x1: 7.5, y0: 0.05, y1: 2.5, z: 0.25, n: 4, amp: 0.055, ph: 2.2, top: 'gvrod' },
    { id: 'sl', pat: 'moss', x0: 2.62, x1: 3.5, y0: 0.05, y1: 2.5, z: 21.85, n: 4, amp: 0.055, top: 'svrod' }, { id: 'sr', pat: 'moss', x0: 6.5, x1: 7.38, y0: 0.05, y1: 2.5, z: 21.85, n: 4, amp: 0.055, ph: 2.2, top: 'svrod' },
    { id: 'tap', pat: 'tapes', x0: 1.12, x1: 2.68, y0: 0.14, y1: 2.5, z: 31.05, n: 2, amp: 0.02, full: 1.02, top: 'pel', wz: 30.8, noveil: 1 },
    { id: 'sh1', pat: 'sheetw', x0: 1.76, x1: 2.98, y0: 0.2, y1: 1.76, z: 51.33, n: 3, amp: 0.035, look: 1 }, { id: 'sh2', pat: 'sheets', x0: 3.08, x1: 4.26, y0: 0.2, y1: 1.76, z: 51.33, n: 3, amp: 0.035, ph: 1.4, look: 1 },
  ],
  drawers: hm => {
    const D = { furn: 'pdesk', z: 24.292, tex: ['pdesk', 150, 196.5, 291.5], col: '#7a3d28', fz: 25.15 }, B = { furn: 'ybed', z: 12.376, y: 0.22, ly: 0.22, hw: 0.475, hh: 0.155, tex: ['ybed', 140, 214.2, 453.6], col: '#d8dfe8', L: 0.42, fill: 0.1, kz: 0.03 }; return [
      Object.assign({ id: 'm1', g: 'ml', x: 4.17, lx: -0.83, y: 0.66, ly: 0.66, hw: 0.36, hh: 0.13, art: 'bags', L: 0.3, fx: 4.17 }, D), Object.assign({ id: 'm3', g: 'ml', x: 4.17, lx: -0.83, y: 0.32, ly: 0.32, hw: 0.36, hh: 0.17, art: 'coupons', L: 0.36, big: 1, fx: 4.17 }, D),
      Object.assign({ id: 'm2', g: 'mr', x: 5.83, lx: 0.83, y: 0.66, ly: 0.66, hw: 0.36, hh: 0.13, art: 'letter', sec: 'letter', key: 'b', L: 0.32, fx: 5.83 }, D), Object.assign({ id: 'm4', g: 'mr', x: 5.83, lx: 0.83, y: 0.32, ly: 0.32, hw: 0.36, hh: 0.17, art: 'clothes', L: 0.36, big: 1, fx: 5.83 }, D),
      Object.assign({ id: 'y1', g: 'y1', x: 7.11, lx: -1.01, art: 'socks', big: 1, fx: 7.2, fz: 13.3 }, B), Object.assign({ id: 'y2', g: 'y2', x: 8.12, lx: 0, art: 'clothes', fx: 7.6, fz: 13.3 }, B, { L: 0.36 }),
    ];
  },
  quilts: hm => [{ id: 'q', on: 'ybed', x0: 6.62, x1: 8.8, z0: 10.34, z1: 12.36, h: 0.63, off: [8.12, 11.36], k: h => (quiltOn(h, h.quilts[0]) ? 'yquiltb' : 'yquilt'), tex: [150, 234, 162], who: h => h.yan.at === h.bed && h.yan.sitK > 0.5, body: [7.22, 11.46, 9.5, 12.26], feet: [6.98, 11.88], mem: { id: 'map', x: 8.0, z: 10.8, want: h => !h.S.sec.map || !h.S.keys.c, take: h => { const q = h.qdrop; mnKey(h, 'c', q ? q.x : 8.0, q ? q.z : 10.8, 0.9); h.qdrop = null; } }, drop: { x: 7.92, z: 12.98, h: 0, art: 'mapk', say: '他翻了個身……有東西從棉被裡掉到地上了' }, doors: [{ x: 8.86, z: 10.86, dx: -1, dz: 0 }, { x: 8.86, z: 11.76, dx: -1, dz: 0, free: h => !quiltOn(h, h.quilts[0]) }, { x: 6.68, z: 10.91, dx: 1, dz: 0 }, { x: 7.6, z: 12.32, dx: 0, dz: -1, free: h => !quiltOn(h, h.quilts[0]) }] }],
  secrets: hm => [
    { id: 'letter', title: '抽屜裡的信', text: ['「玻璃罩的鑰匙有三把，你們一人一把。', '等三個人都有空的那一天，再一起打開。', '——不急，它很會等。」　日期是兩年前'], draw: (g, w, h, t) => hmCardLetter(g, w, h, t), again: '信摺得整整齊齊的，摺痕都快要破了。' },
    { id: 'map', title: '晚安曲作戰地圖', text: ['蠟筆畫的大宅，每一層都畫了路線。', '目標：玻璃罩。隊員：小嚴、花喵。', '最下面寫著「等我長高一點就出發」。'], draw: (g, w, h, t) => hmCardMap(g, w, h, t) },
  ],
  after(hm) { if (hm.N.letter) { const d = hm.drw.find(d => d.id === 'm2'); if (d) { d.open = d.want = 1; d.own = 1; } } if (hm.time >= 1490) hsQuiltFall(hm); },
  saveTop(hm, n, f) { hsSave(hm, n, f, { x: 5.92, z: 23.56, h: 0.92, on: 'pdesk', vase: 'pot', sx: 6.9, sz: 24.4 }, '……還好，沒有摔壞。'); },
  mems: hm => [
    { id: 'log', x: 0.72, z: 44.42, h: 0.8, reach: 0.5, r: 0.66, need: () => !(hm.butler.at === hm.mseat && hm.butler.sitK > 0.2), title: '管家日誌', text: ['「三月十四日。花貓來訪，牡丹少一朵。', '無異狀，不必上報。', '……明晚，小門記得留一條縫。」'], draw: (g, w, h, t) => hmCardLog(g, w, h, t) },
    { id: 'score', x: 1.9, z: 35.84, h: 1.0, reach: 0.4, r: 0.72, title: '圈起來的那個音', text: ['老師用紅筆圈起來：「彈錯了」。', '旁邊是小小的字：「可是這樣比較好聽」。', '再下面，是媽媽的字：「我也覺得」。'], draw: (g, w, h, t) => hmCardScore(g, w, h, t) },
    { id: 'chair', x: 6.45, z: 30.08, h: 0, reach: 0.6, r: 0.8, title: '第四副碗筷', text: ['四張椅子，四副碗筷。', '有一副，兩年沒有用過了。', '可是銀湯匙，還是擦得亮亮的。'], draw: (g, w, h, t) => hmCardChair(g, w, h, t) },
  ],
};
// 拿到鑰匙
function mnKey(hm, k, x, z, y) { const K = hm.S.keys; if (K[k]) return; K[k] = 1; hm.keyFx = { k, t: 0, x, z, y }; const n = 'abc'.split('').filter(q => K[q]).length; SFX.play('pick'); [988, 1319, 1568].slice(0, n).forEach((f, i) => SFX.tone(f, 0.4, { delay: 0.1 + i * 0.12, vol: 0.09, type: 'sine' })); hm.fx.text(x * TS, z * TS, MN_KEYS[k].name, '#ffe9b0', 1.6, y); hm.stats.keys = (hm.stats.keys || 0) + 1; setTimeout(() => { if (homeLive() === hm && !hm.card) UI.toast(n >= 3 ? '三把鑰匙都有了！去二樓的收藏室，打開玻璃罩' : `拿到「${MN_KEYS[k].name}」！還差 ${3 - n} 把`, 3200); }, hm.card ? 0 : 500); }

// ================= 大宅裡會動的東西 =================
Object.assign(Home.prototype, {
  // 拉鈴：廚房牆上的小鈴鐺會響，管家會過去
  ring(id, who = 'cat') {
    const N = this.N, B = MN_BELLS[id]; if (N.bellOff && who === 'cat') { SFX.play('nope'); UI.toast('拉鈴被管家拆掉了，不會響', 1800); return; } this.bb = { id, t: 0 }; [0, 0.13, 0.3, 0.43].forEach((d, i) => { SFX.tone(i % 2 ? 1760 : 2093, 0.3, { delay: d, vol: 0.09, type: 'sine' }); SFX.tone((i % 2 ? 1760 : 2093) * 2.7, 0.12, { delay: d, vol: 0.03, type: 'sine' }); });
    if (who === 'cat') { this.stats.bells = (this.stats.bells || 0) + 1; if (!this.tips.mbell) { this.tips.mbell = 1; UI.toast('廚房那邊的鈴響了！管家會過來看。趁現在去別的地方', 3400); } } this.butler.ask({ k: 'bell', id, who, x: B.go[0], z: B.go[1] });
  },
  // 樓下、樓上都聽得到的大聲音
  loudFar(x, z, r) { const b = this.butler; if (this.fl(z) !== this.fl(b.y / TS) && r >= 7 && !b.blind) b.ask({ k: 'noise', x, z }); },
  // ---------- 送菜的小電梯 ----------
  liftIn() {
    const f = this.floor.i, P = MN_LIFT[f], c = this.cat, me = this, L = this.lift; if (L.at !== f || L.go) { if (L.go) return; L.go = { to: f, t: 0, T: 1.4 + Math.abs(L.at - f) * 1.1 }; SFX.tone(1568, 0.2, { vol: 0.08, type: 'sine' }); this.pawT = 0.4; c.play = { n: 'rear', k: 2, psi: -1.2, o: { ay: 26, by: 22 } }; UI.toast('拉了拉繩子……小電梯嘎嘎嘎地過來了', 1900); return; }
    c.box = null; c.pose = null; this.stats.lift = (this.stats.lift || 0) + 1; const T = this.tr = { k: 'lift', ph: 'in', t: 0, f, x: P.x, z: P.z, h: 0.62, fx: c.x / TS, fz: c.y / TS,
      sk() { return this.ph !== 'sit' ? [] : [this.f > 0 && { id: 'lup', label: '往上', n: '' }, this.f < 2 && { id: 'ldn', label: '往下', n: '' }, { id: 'lout', label: '出來', n: '' }].filter(Boolean); },
      skill(id) { if (this.ph !== 'sit') return; if (id === 'lout') { this.ph = 'out'; this.t = 0; } else { this.to = this.f + (id === 'lup' ? -1 : 1); this.ph = 'shut'; this.t = 0; SFX.tone(180, 0.2, { vol: 0.1, type: 'triangle', to: 120 }); } },
      tick(hm, dt) {
        this.t += dt; c.t += dt; c.moving = false; c.top = true; const u = this.t; if (this.ph === 'in') { const k = smooth(clamp(u / 0.42, 0, 1)); c.x = lerp(this.fx, this.x, k) * TS; c.y = lerp(this.fz, this.z, k) * TS; c.h = lerp(0, this.h, k) + Math.sin(k * Math.PI) * 0.25; c.dir = 'up'; c.play = null; if (u >= 0.42) { this.ph = 'sit'; this.t = 0; SFX.play('step'); if (!hm.tips.mlift) { hm.tips.mlift = 1; UI.toast('是送菜用的小電梯！三層樓都到得了', 2600); } } return; }
        c.x = this.x * TS; c.y = this.z * TS; c.h = this.h; c.dir = 'down'; c.play = { n: 'sit', o: { cam: 0.6, tk: 0, ty: 0.4, eo: 1.08, np: 0.92 }, psi: 1.35, k: 1.6 };
        if (this.ph === 'sit') { const V = Input.vector(); if (V.mag > 0.5 && u > 0.35) { this.pu = (this.pu || 0) + dt; if (this.pu > 0.16) { this.pu = 0; if (V.y > 0.5) this.skill('lout'); else if (V.y < -0.5 && this.f > 0) this.skill('lup'); } } else this.pu = 0; return; }
        if (this.ph === 'shut') { L.sh = Math.min(1, L.sh + dt * 3.2); if (L.sh >= 1 && !this.go) { this.go = 1; hm.noise(this.x * TS, (this.z + 0.6) * TS, 3.4 * TS, 'lift'); [0, 0.16, 0.32, 0.48].forEach(d => SFX.tone(96 + Math.random() * 20, 0.12, { delay: d, vol: 0.1, type: 'sawtooth', to: 80 })); hm.floorFade(() => { const q = MN_LIFT[this.to]; L.at = this.f = this.to; this.x = q.x; this.z = q.z; c.x = q.x * TS; c.y = q.z * TS; this.ph = 'open'; this.t = 0; this.go = 0; }); } return; }
        if (this.ph === 'open') { if (u > 0.5) { L.sh = Math.max(0, L.sh - dt * 3); if (L.sh <= 0) { this.ph = 'sit'; this.t = 0; SFX.tone(1568, 0.25, { vol: 0.07, type: 'sine' }); hm.noise(this.x * TS, (this.z + 0.6) * TS, 2.6 * TS, 'lift'); } } return; }
        if (this.ph === 'out') { hm.tr = null; c.play = null; c.top = true; hm.hopTo(this.x - 0.1, MN_LIFT[this.f].f + 0.5, 0); c.jump.dur = 0.36; c.inv = 0.3; }
      } }; void T; void me;
  },
  // ---------- 洗衣滑道：二樓 → 地下室 ----------
  chuteIn() {
    const c = this.cat; c.box = null; c.pose = null; this.stats.chute = (this.stats.chute || 0) + 1; SFX.tone(500, 0.12, { vol: 0.08, type: 'triangle', to: 300 }); this.tr = { k: 'chute', ph: 'in', t: 0, fx: c.x / TS, fz: c.y / TS, tick(hm, dt) {
      this.t += dt; c.t += dt; c.moving = false; c.top = true; const u = this.t; if (this.ph === 'in') { const k = smooth(clamp(u / 0.34, 0, 1)); c.x = lerp(this.fx, 0.72, k) * TS; c.y = lerp(this.fz, 5.62, k) * TS; c.h = Math.sin(Math.min(1, k * 1.1) * Math.PI) * 0.2 + 0.3 * k; c.dir = 'up'; hm.flapC = Math.min(1, u * 4); if (u > 0.3 && !this.go) { this.go = 1; hm.gone = u > 0.34; SFX.noise(0.9, { vol: 0.16, freq: 700 }); SFX.tone(720, 0.9, { vol: 0.07, type: 'sine', to: 180 }); hm.floorFade(() => { this.ph = 'fall'; this.t = 0; c.x = 0.76 * TS; c.y = 48.72 * TS; c.h = 1.15; hm.gone = true; hm.flapC = 0; }); } if (u > 0.34) hm.gone = true; return; }
      if (this.ph === 'fall') { if (u < 0.34) { c.h = 1.15; return; } hm.gone = false; const k = clamp((u - 0.34) / 0.42, 0, 1); c.x = lerp(0.76, 0.88, k) * TS; c.y = lerp(48.86, 49.4, k) * TS; c.h = lerp(1.1, 0.48, k * k); c.dir = 'down'; c.play = { n: 'crouch', k: 3, psi: Math.PI / 2, o: { np: 0.6, eo: 1.2, cam: 0.6 } }; if (k >= 1) { this.ph = 'land'; this.t = 0; SFX.noise(0.16, { vol: 0.16, freq: 420 }); hm.fx.text(c.x, c.y - 6, '噗！', '#fff4dc', 1, 0.9); hm.bskT = 1; hm.noise(c.x, c.y, 3 * TS, 'cat'); hm.stats.chuted = 1; } return; }
      if (u > 0.5) { hm.tr = null; c.play = null; c.top = true; c.h = 0.48; c.inv = 0.4; if (!hm.tips.mchute) { hm.tips.mchute = 1; UI.toast('咻——直接掉進洗衣籃裡！小門就在前面', 2800); } }
    } };
  },
  // ---------- 躲進餐蓋：讓管家端上樓 ----------
  clocheIn() {
    if (this.folk.some(n => !n.hidden && this.seen(n) > 0)) { SFX.play('nope'); UI.toast('管家正在看這邊！', 1600); return; } const c = this.cat; c.box = null; c.pose = null; SFX.tone(1760, 0.25, { vol: 0.07, type: 'sine' }); this.tr = { k: 'cloche', t: 0, in: 0, n: null, rat: 0, fx: c.x / TS, fz: c.y / TS, fh: c.h || 0, slit: 1, sk() { return this.n || this.t < 0.6 ? [] : [{ id: 'cout', label: '出來', n: '' }]; },
      skill(id) { if (id === 'cout' && !this.n) this.end = 1; },
      tick(hm, dt) {
        this.t += dt; c.t += dt; c.moving = false; c.top = true; const n = this.n, V = Input.vector();
        if (this.t < 0.45) { const k = smooth(this.t / 0.45); c.x = lerp(this.fx, 5, k) * TS; c.y = lerp(this.fz, 46.4, k) * TS; c.h = 0.86 + Math.sin(k * Math.PI) * 0.16; c.play = { n: 'crouch', k: 3, psi: 1.2, o: { np: 0.3 } }; hm.lidK = 1 - Math.abs(k - 0.5) * 1.2; return; } hm.gone = true; hm.lidK = Math.max(0, (hm.lidK || 0) - dt * 3); if (this.t > 0.5 && !this.said) { this.said = 1; SFX.tone(1400, 0.12, { vol: 0.08, type: 'triangle' }); UI.toast('躲進餐蓋裡了！等管家來端……不要亂動', 2800); }
        if (n) { c.x = n.x; c.y = n.y; c.h = 0.9; c.dir = 'down'; if (V.mag > 0.45) { this.pu = (this.pu || 0) + dt; if (this.pu > 0.5) { this.pu = 0; this.rat++; SFX.tone(2100, 0.08, { vol: 0.08, type: 'triangle' }); SFX.tone(1900, 0.08, { delay: 0.07, vol: 0.07, type: 'triangle' }); hm.fx.text(n.x, n.y - 14, '喀喀', '#fff4dc', 0.8, 1.2); n.setEmote('q', 1); if (this.rat === 1) n.talk('……？', 1); if (this.rat === 2) n.talk('……餅乾會動？', 1.6); if (this.rat >= 3) { hm.gone = false; hm.tr = null; n.tray = 0; n.busy = 0; c.top = false; c.h = 0; const p = hm.freeBy(n.x, n.y); c.x = p[0]; c.y = p[1]; c.play = null; hm.trayAt = null; n.talk('……！', 1); hm.caught(n); return; } } } else this.pu = Math.max(0, (this.pu || 0) - dt); if (hm.trayAt === 'night') { this.n = null; this.at = 'night'; } return; }
        const P = this.at === 'night' ? [9.36, 12.98, 0.6] : [5, 46.4, 0.86]; c.x = P[0] * TS; c.y = P[1] * TS; c.h = P[2]; if (!this.at && V.mag > 0.5) { this.pu = (this.pu || 0) + dt; if (this.pu > 0.2) this.end = 1; } else if (!this.at) this.pu = 0;
        if (this.open || (this.at === 'night' && hm.butler.y / TS > 18 && this.t > 4 && V.mag > 0.5) || (this.end && !this.n)) { hm.gone = false; hm.tr = null; c.play = null; c.top = true; c.h = P[2]; hm.trayLid = this.at === 'night' ? 1 : 0; const to = this.at === 'night' ? [8.6, 13.5] : [5, 47.2]; hm.hopTo(to[0], to[1], 0); c.inv = 0.6; }
      } };
  },
  freeBy(x, y) { const c = this.cat; for (let r = 7; r < 30; r += 2) for (let i = 0; i < 12; i++) { const a = i * 0.5236, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (!this.solid(X, Y) && !this.solid(X - 3, Y) && !this.solid(X + 3, Y)) return [X, Y]; } return [x, y]; },
  // ---------- 玻璃罩 ----------
  openDome() {
    const S = this.S, N = this.N, c = this.cat; N.dome = 1; S.keys = {}; S.domeN = this.run.nightIdx || 0; this.domeT = 0; this.stats.dome = (this.stats.dome || 0) + 1; this.pawT = 1.2; c.dir = 'up'; c.play = { n: 'rear', k: 1.9, psi: -1.2, o: { ay: 24, by: 24, cy: 22 } }; [0, 0.32, 0.64].forEach((d, i) => { SFX.tone(1200 + i * 240, 0.06, { delay: d, vol: 0.1, type: 'square' }); SFX.tone(300 + i * 60, 0.09, { delay: d + 0.05, vol: 0.09, type: 'triangle' }); }); vibrate([20, 300, 20, 300, 40]);
    setTimeout(() => { if (homeLive() !== this) return; mnTune(this, { s: 0.34, vol: 0.12 }); this.fx.ring(5 * TS, 2.6 * TS, 9 * TS, 'rgba(255,226,170,0.8)', 1.6); this.fx.text(5 * TS, 2.6 * TS, '♪ 晚安曲', '#ffe9b0', 2.4, 1.9); this.alarm = { t: 0, here: {}, done: 0 }; UI.toast('音樂盒響了！整棟房子的人都會跑過來……拿了花快躲起來', 4200); for (const n of this.folk) { if (n.poke) n.poke(); if (n === this.butler) { n.call = null; } } this.deep = 0; }, 1150);
  },
});
// 三個人都到了：站在打開的玻璃罩前面（躲在窗簾後面、石台後面偷看，就會聽到他們說什麼）
function* mnScene(hm) {
  const b = hm.butler, y = hm.yan, m = hm.mad, all = !!hm.alarm.here.m, W = function* (t, f) { while (t > 0) { t -= yield; if (f) f(); } }, gone = !hm.flowers.find(f => f.id === 'crown').avail, say = function* (n, s, d, e, p = 'idle') { n.talk(s, d + 0.2); yield* W(d, () => { n.feel(e, p); for (const q of [b, y, m]) if (q !== n && q.gat && !q.hidden) q.feel(q === b ? 'tender' : q === y ? 'wide' : 'sad', q === b ? 'waitb' : 'idle'); }); };
  yield* W(0.7); if (!all) { yield* say(y, '……打開了。', 1.8, 'wide', 'cheeks'); yield* say(b, '是哪一位，湊齊了三把鑰匙……', 2.6, 'doubt', 'chin'); yield* say(y, gone ? '花不見了。……可是我聽到音樂了。' : '好漂亮……', 2.6, 'tender', 'idle'); yield* say(b, '夜深了，少爺。明天，請夫人一起來看吧。', 3, 'tender', 'waitb'); return 0; }
  yield* say(b, '玻璃罩……開了。', 2.0, 'shock'); yield* say(y, gone ? '花不見了。' : '……它開花了。', 2.0, 'wide', 'cheeks'); yield* say(m, '……這首曲子，兩年沒有聽到了。', 2.8, 'tender', 'heart'); yield* say(y, '媽媽，最後那個音，好像彈錯了。', 2.8, 'think', 'chin'); yield* say(m, '是故意的。……這樣，才知道是誰做的。', 3.2, 'smile', 'idle'); yield* say(b, '夫人，少爺。我們三個人站在一起，也是兩年來第一次。', 3.6, 'tender', 'waitb'); yield* say(m, gone ? '花沒有關係。……你們都在。' : '……真好。你們都在。', 3.2, 'love', 'give'); yield* say(y, '那、那明天，可以一起吃早餐嗎？', 2.8, 'worry', 'please'); yield* say(m, '四副碗筷，都用。', 2.6, 'smile', 'nod'); return 1;
}
Object.assign(HOMES.mansion, {
  init(hm) {
    const sc = hm.sc, t = hm.time, n0 = hm.run.nightIdx || 0, S = hm.S; if (!S.nt || S.nt.n !== n0) S.nt = { n: n0, b: {}, ahead: 0 }; const N = hm.N = S.nt; if (!S.keys) S.keys = {}; if (hm.run.flags.mnChair && N.dish === undefined) N.dish = 1; hm.lift = { at: 2, sh: 0, go: null }; hm.trayAt = null; hm.gone = false; hm.throwOn = N.b.blanket ? 0 : 1; hm.dome = hm.domeT = N.dome ? 9 : 0; if (N.dome) hm.dome = 1; hm.lampOn = 0; hm.dark = hm.event === 'outage'; hm.lastBell = Math.floor(t / 60); hm.clkA = 0;
    // 花：地圖上先擺好，才知道帝王花是不是已經拿下來了
    hm.flowers = hm.D.flowers(hm).map(f => Object.assign({ avail: !(S.got[f.id] > n0 - (f.re || 2)), owner: 'mansion', zone: 'home' }, f)); if (N.dome) { const f = hm.flowers[0]; if (S.got.crown === n0) f.avail = false; }
    hm.ch = { h: MN_CH.up, want: MN_CH.up, a: 0, v: 0, dx: 0 }; if (N.chLow) hm.ch.h = hm.ch.want = MN_CH.lo;
    hm.bed = { x: 8.12, z: 11.81, fx: 7.9, fz: 12.86, eye: 1.05, ez: 11.71, h: 0.66, sit: 0.36, fz2: 11.84, lie: 1 }; hm.tent = { x: 2.05, z: 13.5, fx: 3.45, fz: 14.45, eye: 0.95, ez: 13.75, h: 0.08, sit: 0.36, fz2: 13.62, ang: Math.PI / 2, dur: 0.7 }; hm.mdesk = { x: 5, z: 22.86, fx: 4.25, fz: 22.78, eye: 1.42, ez: 23.0, h: 0.52, sit: 0.364, ang: Math.PI / 2, fz2: 22.92 }; hm.mseat = { x: 1.3, z: 45.12, fx: 1.3, fz: 45.9, eye: 1.45, ez: 45.0, h: 0.5, sit: 0.364, ang: -Math.PI / 2, fz2: 45.14 };
    const Y = hm.yan = new YanAtHome(hm), B = hm.butler = new ButlerAtHome(hm), M = hm.mad = new MadamAtHome(hm); hm.folk.push(B, Y, M); hm.sleeper = Y; if (S.met || folkDone(hm.run, 'yan')) hm.palSoon = 1;
    const c1 = hm.camH = new HomeCam(hm, { x: 3.7, z: 30.92, h: 2.62, a: Math.PI / 2 - 0.05, sw: 0.95 }), c2 = hm.camG = new HomeCam(hm, { x: 9.72, z: 0.2, h: 2.62, a: 2.25, sw: 0.62 }); c1.range = 6.2 * TS; c2.range = 7 * TS; c1.room = 'hall'; c2.room = 'gal'; hm.eyes.push(c1, c2); hm.cam = { set off(v) { N.camOff = 1; }, susp: 0 };
    // 現在幾點，大家就在哪裡
    for (const [id, , end] of MN_JOBS) if (t >= end) N.b[id] = 1; if (t >= 1410 && !N.milkDone) { N.b.milk = 1; N.milkUp = N.milkDone = 0.1; N.cookie = 1; } if (!N.b.milk && !N.milkUp) hm.trayAt = 'table'; else if (N.b.milk) { hm.trayAt = 'night'; hm.trayLid = 1; }
    if (t >= 1420 || N.yanBed) { N.yanBed = 1; Y.at = hm.bed; Y.sitK = 1; Y.wantSit = true; Y.x = hm.bed.fx * TS; Y.y = hm.bed.fz * TS; hm.sleeping = true; Y.script = Y.sleep(hm); Y.script.next(); } else if (!N.milkUp) { Y.at = hm.tent; Y.sitK = 1; Y.wantSit = true; Y.x = hm.tent.fx * TS; Y.y = hm.tent.fz * TS; Y.ang = Math.PI / 2; hm.torch = 1; } else { Y.x = 5.6 * TS; Y.y = 11.6 * TS; Y.ang = -Math.PI / 2; Y.dir = 'up'; }
    if (t >= 1444) { M.home = 1; M.hidden = false; N.b.greet = 1; N.greet = 1; M.at = hm.mdesk; M.sitK = 1; M.wantSit = true; M.x = hm.mdesk.fx * TS; M.y = hm.mdesk.fz * TS; M.ang = Math.PI / 2; M.dir = 'down'; if (t >= 1465) { hm.teaOn = 1; N.b.tea = 1; if (!N.topDown) { const f = hm.flowers.find(f => f.id === 'top'); if (f.avail) { N.topDown = 1; Object.assign(f, { x: 5.92, z: 23.56, on: 'pdesk', h: 0.92, sx: 6.9, sz: 24.4 }); } } } if (t >= 1475) N.letter = 1; if (t >= 1518) { M.slept = 1; if (t >= 1545) { M.blank = 1; N.b.blanket = 1; hm.throwOn = 0; } } }
    if (sc.butler) { sc.butler.hidden = true; sc.butler.state = 'inside'; sc.butler.path = []; }   // 管家在屋子裡，花園裡就沒有管家
  },
  // 玻璃罩、水晶燈、小電梯、監視器、鐘……每一格都要動的
  tick(hm, dt) {
    const c = hm.cat, N = hm.N, S = hm.S, C = hm.ch, B = hm.butler, X = c.x / TS, Z = c.y / TS, here = hm.floor.i;
    // 水晶燈：放下來、拉上去，有人跳上去會晃
    { const b = hm.fur.chand, on = c.top && !c.jump && !hm.hs && here === 1 && Math.abs((c.h || 0) - b.y1) < 0.14 && X > b.x0 - 0.05 && X < b.x1 + 0.05 && Z > b.z0 - 0.05 && Z < b.z1 + 0.05; const d = C.want - C.h, st = 0.62 * dt; C.h = Math.abs(d) <= st ? C.want : C.h + Math.sign(d) * st; if (on && !C.on) { C.v += (c.dir === 'left' ? -1 : c.dir === 'right' ? 1 : 0.7) * 0.75; hm.stats.chand = 1; mnJingle(0.8); } if (on && c.moving) { C.v += (c.dir === 'left' ? -1 : c.dir === 'right' ? 1 : 0) * dt * (c.running ? 2.4 : 0.7); C.jg = (C.jg || 0) - dt; if (C.jg <= 0) { C.jg = c.running ? 0.3 : 0.8; mnJingle(c.running ? 0.8 : 0.3); if (c.running) hm.noise(c.x, c.y, 4.4 * TS, 'cat'); } } C.on = on; C.v += (-9.5 * C.a - 0.75 * C.v) * dt; C.a = clamp(C.a + C.v * dt, -0.34, 0.34); const dx = Math.sin(C.a) * (0.25 + (HM_WALL - C.h) * 0.8), mv = dx - C.dx; C.dx = dx; const x = MN_CH.x + dx, h = C.h; b.x0 = x - 0.7; b.x1 = x + 0.7; b.y1 = h; b.y0 = h - 0.5; b.plat.x0 = x - 0.22; b.plat.x1 = x + 0.22; b.model.x = x; b.model.y = h; if (on) { c.x += mv * TS; c.h = h; } b.soft = h < 2.42 ? 0 : 1; b.block = 0; N.chLow = C.want < 1.5 ? 1 : 0; }
    // 小電梯自己過來
    if (hm.lift.go) { const L = hm.lift, G2 = L.go; G2.t += dt; L.sh = 1; if (Math.floor(G2.t * 5) !== Math.floor((G2.t - dt) * 5)) SFX.tone(100 + Math.random() * 16, 0.08, { vol: 0.05, type: 'sawtooth', to: 84 }); if (G2.t > G2.T) { L.at = G2.to; L.go = null; SFX.tone(1568, 0.3, { vol: 0.09, type: 'sine' }); } } else if (!(hm.tr && hm.tr.k === 'lift') && hm.lift.sh > 0) hm.lift.sh = Math.max(0, hm.lift.sh - dt * 2.4);
    if (hm.bskT > 0) hm.bskT -= dt * 2.2; if (hm.bb) { hm.bb.t += dt; if (hm.bb.t > 4) hm.bb = null; } if (hm.flapC > 0 && !(hm.tr && hm.tr.k === 'chute')) hm.flapC = Math.max(0, hm.flapC - dt * 3); if (hm.keyFx) { hm.keyFx.t += dt; if (hm.keyFx.t > 1.6) hm.keyFx = null; } if (hm.armT > 0) hm.armT -= dt; if (hm.globeV) { hm.globeA = (hm.globeA || 0) + hm.globeV * dt; hm.globeV *= Math.exp(-dt * 0.5); if (Math.abs(hm.globeV) < 0.05) hm.globeV = 0; } hm.cdoorK = (hm.cdoorK || 0) + ((hm.cdoor || (hm.tr && hm.tr.S && hm.tr.S.id === 'cellar' && here === 1) ? 1 : 0) - (hm.cdoorK || 0)) * Math.min(1, dt * 6); hm.fdoorK = (hm.fdoorK || 0) + ((hm.fdoor || 0) - (hm.fdoorK || 0)) * Math.min(1, dt * 7);
    // 監視器
    for (const e of hm.eyes) e.on = !N.camOff && !hm.dark && !hm.alarm && !(hm.jam > hm.t) && !(e.down > hm.t) && hm.fl(e.y / TS).i === here; if (hm.jam && hm.jam < hm.t) { hm.jam = 0; if (here === 2 || hm.eyes.some(e => hm.fl(e.y / TS).i === here)) UI.toast('監視器的畫面又恢復了', 1800); }
    // 十二點、一點、兩點：大廳的老爺鐘
    const k = Math.floor(hm.time / 60); if (k !== hm.lastBell) { hm.lastBell = k; const h = k % 12 || 12; mnGong(hm, h === 12 ? 4 : h); } if (hm.clkSpin > 0) { hm.clkSpin -= dt; hm.clkA += dt * 7; }
    // 玻璃罩慢慢升起來
    if (N.dome) { hm.domeT += dt; hm.dome = clamp((hm.domeT - 1.1) / 1.7, 0, 1); }
    // 三個人都到了
    const A = hm.alarm; if (A && !A.done) { A.t += dt; const nd = A.here.b && A.here.y && (A.here.m || !hm.mad.home); if (!hm.scn && ((nd && A.t > 3) || (A.t > 26 && A.here.b))) { hm.scn = mnScene(hm); hm.scn.next(); if (here === 0 && !hm.tips.mscn) { hm.tips.mscn = 1; UI.toast(Z < 5.4 ? '他們只看著玻璃罩……躲好，聽聽他們說什麼' : '收藏室裡有人在說話……', 2800); } } if (hm.scn) { A.near = (A.near || 0) + (here === 0 && Z < 7.6 ? dt : 0); const r = hm.scn.next(dt); if (r.done) { hm.scn = null; A.done = 1; if (r.value) { N.told = 1; if (A.near > 12 && !S.told) { S.told = 1; S.toldN = hm.run.nightIdx || 0; hm.run.cans += 10; SFX.play('chime'); UI.toast('你聽到了大宅最安靜的一個晚上　罐罐 +10', 4200); } } setTimeout(() => { if (homeLive() === hm) hm.alarm = null; }, 900); } } if (A.t > 70) { A.done = 1; hm.scn = null; hm.alarm = null; } }
    hm.focus = hm.scn && here === 0 && Z < 7.6 && !c.moving ? { x: 5.1, z: 4.3, zoom: 1.32 } : null;
    // 小嚴幫忙：管家快要看到你的時候，把他支開
    const Y = hm.yan; if (hm.pal && !N.help && !hm.alarm && !Y.blind && !Y.hidden && Y.state === 'live' && hm.room(Y.y / TS).id === 'yan' && B.susp > 0.3 && hm.room(B.y / TS).id === 'yan' && !B.tray) { N.help = 1; B.susp = 0; Y.poke(); Y.script = (function* () { Y.talk('伯伯！我、我想喝水！', 2); yield* Y.wait(2.4, d => { Y.seatStep(d); Y.feel('shy', Y.sitK > 0.5 ? 'bedup' : 'please'); }); })(); Y.script.next(); B.path = []; B.state = 'live'; B.script = null; B.busy = 0; B.call = { k: 'water', x: 2, z: 10.6 }; setTimeout(() => { if (homeLive() === hm) { B.talk('是，少爺。', 1.6); UI.toast('小嚴把管家支開了！', 2200); } }, 900); }
    hm.mad.wear = hm.mad.blank ? 'shawl' : undefined; if (Math.abs(C.want - C.h) > 0.01) hm.winA = (hm.winA || 0) + dt * 7 * Math.sign(C.want - C.h);
    if (B.blind && !hm.scn) B.blind = false; if (hm.palSoon && Y.sitK > 0 && !hm.pal && hm.sleeping === false) hm.palSoon = 0;
    if (hm.nap) { hm.nap.t += dt; if (hm.nap.t > 0.5) CATV.hum(0.28); if (!hm.doll) hm.nap = null; }
  },
  onNoise(hm, x, y, r, src) { if (src === 'obj' || src === 'piano') hm.loudFar(x / TS, y / TS, r); },
  onTake(hm, f) { hm.missed = f; if (f.id === 'top') hsTook(hm, f); if (f.id === 'crown') { hm.stats.crown = (hm.stats.crown || 0) + 1; hm.S.crownN = (hm.S.crownN || 0) + 1; hm.fx.hearts(f.x * TS, f.z * TS, 8); setTimeout(() => { if (homeLive() === hm && !hm.card) UI.toast('拿到了！大宅的鎮館之花「綠絨蒿」。走廊左邊的洗衣滑道，直通地下室', 4200); }, 500); } },
  onCrash(hm, f) { },
  camCaught(hm, cam) { cam.down = hm.t + 13; SFX.play('ex'); vibrate([60, 40, 60]); [0, 0.14, 0.28].forEach(d => SFX.tone(1480, 0.07, { delay: d, vol: 0.1, type: 'square' })); UI.toast('被監視器拍到了！管家的呼叫器響了，快離開這裡', 3000); hm.butler.ask({ k: 'cam', x: hm.cat.x / TS, z: hm.cat.y / TS }); },
  bumps: hm => [[3.0, 23.36, 3.0, 23.4, 9]].concat(hm.teaOn ? [[4.36, 23.42, 4.7, 23.66, 0.92]] : []).concat(hm.trayAt === 'table' ? [[4.62, 46.18, 5.38, 46.62, 0.86]] : hm.trayAt === 'night' ? [[9.1, 12.76, 9.7, 13.2, 0.6]] : []).concat([[3.38, 28.12, 3.72, 28.46, 0.86], [3.38, 28.9, 3.72, 29.24, 0.86], [6.28, 28.12, 6.62, 28.46, 0.86], [6.28, 28.9, 6.62, 29.24, 0.86], [3.95, 43.94, 4.35, 44.52, 0.9], [5.78, 44.2, 6.22, 44.64, 0.92], [2.06, 44.24, 2.22, 44.4, 0.8]]).concat(hm.yan.at === hm.bed && hm.yan.sitK > 0.3 ? [[7.0, 11.45, 9.45, 12.3, 0.63]] : []),
  spots(hm) {
    const L = [], c = hm.cat, f = hm.floor.i, N = hm.N, S = hm.S, X = c.x / TS, Z = c.y / TS; for (const s of hm.D.stairs) { const e = s.fl.indexOf(f); if (e >= 0) L.push({ kind: 'stairs', label: s.name[e], S: s, e, x: s.at[e][0], z: s.at[e][1], h: 0, reach: 0.1, r: 0.85 }); }
    { const P = MN_LIFT[f]; L.push({ kind: 'lift', label: hm.lift.at === f && !hm.lift.go ? '坐進去' : '拉繩子', x: P.x, z: P.f + 0.3, h: 0, reach: 0.1, r: 0.8 }); }
    for (const id in MN_BELLS) { const B = MN_BELLS[id]; if (hm.fl(B.z).i === f && !N.bellOff && !hm.bb) L.push({ kind: 'bell', id, label: '拉鈴', x: B.x, z: B.z + 0.35, h: 0, reach: 0.1, r: 0.62 }); }
    if (f === 0) {
      L.push({ kind: 'chute', label: '滑下去', x: 0.72, z: 5.95, h: 0, reach: 0.1, r: 0.8 }, { kind: 'jar', label: '躲進去', x: 6.35, z: 6.4, h: 0, r: 0.8 }); if (!N.dome) L.push({ kind: 'dome', label: S.keys.a && S.keys.b && S.keys.c ? '打開' : '看看', x: 5, z: 3.2, h: 0, reach: 0.1, r: 0.9 });
      if (!hm.sleeping && hm.pal && hm.yan.state === 'live' && hm.room(hm.yan.y / TS).id === 'yan' && !hm.patY && hm.yan.sitK < 0.1) L.push({ kind: 'patme', label: '蹭一下', x: hm.yan.x / TS, z: hm.yan.y / TS + 0.3, h: 0, r: 0.9 });
    }
    if (f === 1) { const C = hm.fur.chand; if (!S.keys.a && !N.dome) L.push({ kind: 'keya', label: '拿鑰匙', x: C.model.x, z: MN_CH.z + 0.1, h: Math.max(0, hm.ch.h - 0.05), reach: 0.55, r: 0.95 }); if (Z > 34) L.push({ kind: 'pkeys', label: '踩琴鍵', x: clamp(X, 1.2, 2.5), z: 36.16, h: 0.74, reach: 0.12, r: 0.5 }); L.push({ kind: 'clock', label: '撥快', x: 0.55, z: 31.75, h: 0, reach: 0.1, r: 0.66 }, { kind: 'armor', label: '碰一下', x: 9.35, z: 31.95, h: 0, r: 0.7 }, { kind: 'globe', label: '轉一下', x: 7.65, z: 25.3, h: 0, r: 0.7 }); if (hm.mems.every(m => S.mem[m.id]) && !S.gift && c.carry.length) L.push({ kind: 'offer', label: '放一朵花', x: 6.45, z: 30.08, h: 0, reach: 0.7, r: 0.95 }); }
    if (f === 2) { if (hm.trayAt === 'table' && !hm.butler.tray) L.push({ kind: 'cloche', label: '躲進餐蓋', x: 5, z: 46.45, h: 0.86, reach: 0.3, r: 0.8 }); if (!hm.dark && !(hm.jam > hm.t) && !N.camOff && !(hm.butler.at === hm.mseat)) L.push({ kind: 'mons', label: '坐上去', x: 1.5, z: 44.42, h: 0.8, reach: 0.3, r: 0.56 }); if (N.dish && !N.drank) L.push({ kind: 'dish', label: '喝一口', x: 1.0, z: 54.05, h: 0, r: 0.75 }); } return L;
  },
  use(hm, k, o) {
    const c = hm.cat, N = hm.N, S = hm.S; if (k === 'stairs') { hm.stairGo(o.S, o.e); return; } if (k === 'lift') { hm.liftIn(); return; } if (k === 'chute') { hm.chuteIn(); return; } if (k === 'cloche') { hm.clocheIn(); return; }
    if (k === 'bell') { hm.pawT = 0.5; c.dir = 'up'; c.play = { n: 'rear', k: 2.1, psi: -1.25, o: { ay: 27, by: 22, cam: 0 } }; hm.ropeT = hm.t; hm.ropeK = o.id; hm.ring(o.id); return; }
    if (k === 'jar') { hm.lieDown({ x: 6.35, z: 5.94, h: 0.1, box: 'jar' }, 'box'); return; }
    if (k === 'dome') { if (S.keys.a && S.keys.b && S.keys.c) { hm.openDome(); return; } const f = hm.flowers[0], w = ['a', 'b', 'c'].filter(q => !S.keys[q]); hm.keyAsk = hm.t; SFX.play('q'); UI.toast(!f.avail ? '玻璃罩裡只剩下葉子。再等幾天，它會再開的' : `底座有三個小鑰匙孔。還少：${w.map(q => MN_KEYS[q].name).join('、')}`, 3600); if (f.avail && !hm.tips['mk' + w[0]]) { hm.tips['mk' + w[0]] = 1; setTimeout(() => { if (homeLive() === hm && !hm.card) UI.toast({ a: '管家的東西，都收在沒有人會抬頭看的地方……大廳的水晶燈？', b: '夫人的東西，應該在書房的書桌裡……', c: '小嚴的寶貝，都藏在棉被底下……' }[w[0]], 4200); }, 3700); } return; }
    if (k === 'keya') { const C = hm.fur.chand; mnJingle(0.7); hm.ch.v += 0.3; mnKey(hm, 'a', C.model.x, MN_CH.z, hm.ch.h + 0.6); hm.pawT = 0.4; c.play = { n: 'reach', o: { ay: 6, cam: 0 }, k: 1.7 }; return; }
    if (k === 'pkeys') { const i = Math.floor(clamp((c.x / TS - 1.1) / 1.5, 0, 0.99) * 8); hm.pkN = (hm.pkN || 0); [0, 0.2, 0.42].forEach((d, j) => { const n = LULLABY[(hm.pkN++) % LULLABY.length][0]; SFX.tone(mnHz(n), 0.6, { delay: d, vol: 0.13, type: 'triangle' }); SFX.tone(mnHz(n) * 2, 0.4, { delay: d, vol: 0.04, type: 'sine' }); }); void i; hm.pawT = 0.7; c.play = { n: 'knead', k: 2 }; hm.fx.text(c.x, c.y - 10, '叮、咚、噹', '#ffe9b0', 1.2, 1.1); hm.noise(c.x, c.y, 8.5 * TS, 'piano'); hm.stats.piano = (hm.stats.piano || 0) + 1; if (hm.pkN >= LULLABY.length && !S.piano) { S.piano = 1; hm.run.cans += 4; UI.toast('花喵彈完了整首晚安曲，連錯的那個音也一樣！罐罐 +4', 3400); } return; }
    if (k === 'clock') { if ((N.spun || 0) >= 2) { SFX.play('nope'); UI.toast('再撥，管家就要發現時鐘不準了', 1900); return; } N.spun = (N.spun || 0) + 1; N.ahead = (N.ahead || 0) + 20; hm.clkSpin = 1.1; hm.pawT = 1; c.dir = 'up'; c.play = { n: 'rear', k: 2, psi: -1.2, o: { ay: 26, by: 23 } }; setTimeout(() => { if (homeLive() === hm) mnGong(hm, 1); }, 900); UI.toast('把老爺鐘撥快了二十分鐘。管家看到，會提早去做下一件事', 3400); hm.stats.clock = (hm.stats.clock || 0) + 1; return; }
    if (k === 'armor') { hm.armT = 1; hm.pawT = 0.4; c.play = { n: 'reach', o: { ay: 9, cam: 0 }, k: 1.7 }; SFX.play('knock'); SFX.noise(0.2, { vol: 0.24, freq: 3400 }); SFX.tone(1800, 0.2, { vol: 0.12, type: 'triangle', to: 1200 }); hm.fx.text(9.4 * TS, 31.4 * TS, '喀啷！', '#ffd25a', 1, 1.9); hm.noise(9.4 * TS, 31.9 * TS, 8.5 * TS, 'obj'); if (!S.arm) { S.arm = 1; hm.run.cans += 2; UI.toast('面罩掉下來，嚇了自己一跳！罐罐 +2', 2400); c.pose = null; } return; }
    if (k === 'globe') { hm.globeV = 9; hm.pawT = 0.4; c.play = { n: 'reach', o: { ay: 12, cam: 0 }, k: 1.8, psi: -1.2 }; SFX.tone(330, 0.5, { vol: 0.06, type: 'sine', to: 220 }); SFX.noise(0.5, { vol: 0.05, freq: 1200 }); hm.noise(c.x, c.y, 3 * TS, 'cat'); if (!S.globe) { S.globe = 1; hm.run.cans += 2; UI.toast('地球儀轉個不停。上面插著一支小旗子：「爸爸在這裡」　罐罐 +2', 3600); } return; }
    if (k === 'mons') { hm.jam = hm.t + 62; hm.pawT = 1.6; c.dir = 'down'; c.play = { n: 'sit', k: 1.6, psi: 1.3, o: { cam: 0.6, tk: 0, eo: 0.7, lid: 0.3, tb: 0.3 } }; for (let i = 0; i < 7; i++) SFX.tone(700 + Math.random() * 900, 0.04, { delay: i * 0.09, vol: 0.06, type: 'square' }); SFX.noise(0.7, { vol: 0.08, freq: 5200, delay: 0.5 }); UI.toast('一屁股坐在鍵盤上：監視器全部變成雪花了！（大約一分鐘）', 3400); hm.stats.jam = (hm.stats.jam || 0) + 1; return; }
    if (k === 'dish') { N.drank = 1; hm.pawT = 1.8; c.play = { n: 'sniffStand', k: 1.6, o: { np: -0.7, hp: -0.6, cy: 11, tg: 0.6 } }; for (let i = 0; i < 6; i++) SFX.noise(0.03, { vol: 0.05, freq: 900, delay: 0.2 + i * 0.22 }); hm.run.cans += 3; setTimeout(() => { if (homeLive() === hm) { hm.fx.hearts(c.x, c.y - 8, 4); SFX.play('heart'); UI.toast(hm.butler.y / TS > 43 ? '廚房的門縫裡，有人偷偷拍了一張照片。罐罐 +3' : '溫溫的牛奶。是誰準備的呢？罐罐 +3', 3400); } }, 1500); return; }
    if (k === 'patme') { hm.patY = 1; hm.pawT = 0.9; hm.run.cans += 2; addBond(hm.run, 'mansion', 1); CATV.purrOnce(0.5, 1.2); hm.fx.hearts(c.x, c.y - 8, 6); hm.yan.poke(); const y = hm.yan; y.script = (function* () { y.face(c.x, c.y); y.talk('好軟……', 1.8); yield* y.wait(2.2, () => y.feel('love', 'petcat')); y.talk('長大以後，我也要養貓。', 2.4); yield* y.wait(2.4, () => y.feel('joy', 'heart')); })(); y.script.next(); return; }
    if (k === 'offer') { const f = c.carry.pop(); S.gift = 1; S.giftT = f.t; S.giftN = hm.run.nightIdx || 0; SFX.play('heart'); hm.fx.hearts(o.x * TS, o.z * TS, 6); addBond(hm.run, 'mansion', 3); UI.toast(`把${FLOWERS[f.t].name}放在第四張椅子上。明天早上，管家會看到的`, 3600); }
  },
  exit(hm, sc) { hm.gone = false; hm.tr = null; if (sc.butler) { sc.butler.hidden = true; sc.butler.state = 'inside'; } if (hm.N.camOff && sc.cam) { sc.cam.off = true; sc.cam.susp = 0; } },
  *thanks(S, H) {
    const run = S.run, fl = FLOWERS[H.giftT] ? FLOWERS[H.giftT].name : '花'; UI.banner('第四張椅子上的花'); yield wait(1.1); const w = S.customer('butler'); yield S.walkIn(w, COUNTER_SPOT2);
    yield* S.talk(w, '管家', [['老闆娘。……今天不是來查花的。'], [`今天早上，餐廳那張空著的椅子上，有一朵${fl}。`], ['夫人看了很久。她說，把第四副碗筷，也擺上熱湯。']]);
    S.cat.pose = 'meow'; S.fx.hearts(S.cat.x, S.cat.y - 10, 7); SFX.play('heart'); CATV.say('mew'); yield wait(1.0); S.cat.pose = null; yield* S.talk(w, '管家', [['……貴店的貓，昨晚應該都在店裡吧。'], ['那就好。……牛奶，牠喜歡溫的，還是涼的？'], ['沒有。只是隨口問問。告辭。']]);
    run.flags.mnChair = 1; run.cans += 25; addBond(run, 'mansion', 2); UI.toast('大宅的小門，以後每晚都有一碟溫牛奶　罐罐 +25', 4600); SFX.play('chime'); yield S.walkOut(w);
  },
  song: hm => hm.alarm ? 'lull' : 'mansion',
});
function mnJingle(k = 1) { for (let i = 0; i < 5; i++) SFX.tone(2600 + Math.random() * 2400, 0.18, { delay: i * 0.045, vol: 0.028 * k, type: 'sine' }); }
function mnGong(hm, n) { for (let i = 0; i < n; i++) { SFX.tone(261, 1.6, { delay: i * 0.95, vol: hm.floor.i === 1 ? 0.13 : 0.05, type: 'sine', to: 258 }); SFX.tone(523, 0.9, { delay: i * 0.95, vol: hm.floor.i === 1 ? 0.05 : 0.02, type: 'sine' }); SFX.tone(130, 1.9, { delay: i * 0.95, vol: hm.floor.i === 1 ? 0.08 : 0.03, type: 'triangle' }); } if (hm.floor.i === 1) hm.fx.text(0.5 * TS, 31.4 * TS, '噹——', '#ffe6a8', 1.2, 2.5); }
// ---------- 他們手上拿的東西 ----------
Object.assign(PROP3, { traycl: 1, traytea: 1, traydish: 1, blankf: 1, potf: 1, bookp: 1, pen: 1, rag: 1, ragg: 1, letterp: 1, ladle: 1 });
WEAR.shawl = Object.assign({}, PEOPLE.madam, { kit: PEOPLE.madam.kit.concat([['shawl', 'extra', 'torso']]), pal: Object.assign({}, PEOPLE.madam.pal, { extra: '#5f8a86' }), pat: Object.assign({}, PEOPLE.madam.pat, { extra: { k: 1, c: '#e8dcc0' } }), mat3: null });
Object.assign(PROP3AT, {
  traycl: (J, o) => { o.putY(2, o.Y, o.F, V3.add(V3.add(o.R, o.Y, 1.5), o.F, 3.2)); o.add([['i_tray', 'steel'], ['i_cloche', 'steel']]); },
  traytea: (J, o) => { o.putY(2, o.Y, o.F, V3.add(V3.add(o.mid, o.Y, 0.8), o.F, 3.8)); o.add([['i_tray', 'steel'], ['i_teapot', 'white'], ['i_teagold', 'gold'], ['i_teacup', 'white']]); },
  traydish: (J, o) => { o.putY(2, o.Y, o.F, V3.add(V3.add(o.mid, o.Y, 0.5), o.F, 1.9)); o.add([['i_dish', 'white'], ['i_milk', 'pearl']]); },
  blankf: (J, o) => { o.putY(2, o.Y, o.F, V3.add(V3.add(o.mid, o.Y, 0.9), o.F, 0.9)); o.add([['i_blanket', 'paint1'], ['i_blanket2', 'white']]); },
  potf: (J, o) => { o.putY(2, o.Y, o.F, V3.add(V3.add(o.mid, o.Y, 0.8), o.F, 2.4)); o.add([['i_fpot', 'paint2'], ['i_fleaf', 'bristle'], ['i_fflower', 'paint3']]); },
  bookp: (J, o) => { const T = V3.add(V3.add(o.mid, o.up, 2.0), o.F, 0.9); o.put(2, V3.sub(T, V3.add(J.H, o.Y, -2)), o.up, T); o.add([['i_bookc', 'paint1'], ['i_bookp', 'white']]); },
  letterp: (J, o) => { const T = V3.add(o.mid, o.up, 2.6); o.put(2, V3.sub(T, V3.add(J.H, o.Y, -2)), o.up, T); o.add([['i_letter', 'white']]); },
  ladle: (J, o) => { o.putY(2, V3.add(o.Y, o.F, -0.3), o.F, V3.add(o.R, o.F, 0.6)); o.add([['i_ladle', 'steel']]); },
  pen: (J, o) => { o.putY(2, V3.add(V3.mul(o.Y, 0.86), o.F, -0.4), o.F, V3.add(o.R, o.F, 0.9)); o.add([['i_pen', 'dark']]); },
  rag: (J, o) => { o.put(2, o.F, o.up, V3.add(o.R, o.F, 1.0)); o.add([['i_rag', 'white']]); },
  ragg: (J, o) => { o.put(2, o.F, o.up, V3.add(o.R, o.F, 0.6)); o.add([['i_rag', 'white']]); o.putY(3, o.up, o.F, V3.add(o.L, o.up, 2.0)); o.add([['i_goblet', 'glass']], 3); },
});
PEOPLE.butler.pal = Object.assign({}, PEOPLE.butler.pal, { paint1: '#5f8a86', paint2: '#c07a4a', paint3: '#e8788e', bristle: '#6a9450' }); PEOPLE.butler.typ = Object.assign({}, PEOPLE.butler.typ, { paint1: 0, paint2: 0, paint3: 0 }); PEOPLE.yan.pal = Object.assign({}, PEOPLE.yan.pal, { paint1: '#c8443c' }); PEOPLE.yan.typ = Object.assign({}, PEOPLE.yan.typ, { paint1: 0 });
// ---------- 他們的動作 ----------
Object.assign(GEST, {
  tray: t => ({ R: [9.6, 25.2 + Math.sin(t * 2) * 0.2, 5.4], ro: 1, L: [-3.0, 19.4, -3.2], le: 1.2, prop: 'traycl', ln: -0.02, hp: 0.04 }),
  traytea: t => ({ R: [10.2, 23.4 + Math.sin(t * 2) * 0.2, 3.4], L: [10.2, 23.4 + Math.sin(t * 2) * 0.2, -3.4], lo: 1, ro: 1, prop: 'traytea', hp: -0.06 }),
  traydish: t => ({ R: [10.0, 21.8, 2.6], L: [10.0, 21.8, -2.6], lo: 1, ro: 1, prop: 'traydish', hp: -0.14 }),
  carryb: t => ({ R: [8.8, 21.4, 4.6], L: [8.8, 21.4, -4.6], lo: 1, ro: 1, prop: 'blankf', hp: -0.05 }),
  carrypot: t => ({ R: [9.4, 21.6, 3.6], L: [9.4, 21.6, -3.6], lo: 1, ro: 1, prop: 'potf', hp: -0.08 }),
  waitb: t => ({ L: [6.8, 18.2, -1.4], R: [7.2, 18.8, 1.4], lo: 1, ro: 1, ln: 0.03, hp: -0.04 + Math.sin(t * 1.2) * 0.02 }),
  crank: t => ({ R: [9.8 + Math.cos(t * 6.4) * 2.4, 24 + Math.sin(t * 6.4) * 3.0, 3.6], L: [8.4, 20, -4.6], ln: 0.1, tw: Math.sin(t * 6.4) * 0.05, hp: -0.02 }),
  polish: t => ({ R: [10.0 + Math.cos(t * 5.2) * 0.9, 27.4 + Math.sin(t * 5.2) * 1.4, 1.8 + Math.cos(t * 5.2) * 0.9], L: [9.0, 24.6, -3.4], lo: 1, ro: 1, prop: 'rag', hp: -0.1, gy: -0.4 }),
  stirk: t => ({ R: [13.4 + Math.cos(t * 3.2) * 0.9, 31.4, 0.6 + Math.sin(t * 3.2) * 1.3], ro: 1, L: [6.8, 18.6, -5.4], ln: 0.2, hp: -0.16, gy: -0.6, prop: 'ladle' }),
  polishg: t => ({ R: [9.8 + Math.cos(t * 5.2) * 0.7, 25.6 + Math.sin(t * 5.2) * 1.0, 0.6 + Math.cos(t * 5.2) * 0.8], L: [9.4, 23.2, -2.6], lo: 1, ro: 1, prop: 'ragg', hp: -0.14, gy: -0.6 }),
  scope: t => ({ R: [9.6, 31.0, 3.0], L: [9.2, 28.2, -3.0], lo: 1, ro: 1, ln: 0.2, hp: 0.04, py: -0.6 }),
  tentread: t => ({ feet: { lx: 9, rx: 9, ly: 9, ry: 9, lz: -2.7, rz: 2.7 }, L: [8.6, 25.0, -3.2], R: [8.6, 25.0, 3.2], lo: 1, ro: 1, ln: 0.02, hp: -0.24, gy: -0.7, prop: 'bookp' }),
  write: t => ({ feet: { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }, R: [10.4 + Math.sin(t * 7) * 0.35, 21.6 + Math.sin(t * 13) * 0.2, 1.8 + Math.sin(t * 2.6) * 1.5], L: [9.8, 21.4, -4.8], lo: 1, ro: 1, ln: 0.16, hp: -0.3, gy: -0.9, prop: 'pen' }),
  deskup: t => ({ feet: { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }, R: [9.6, 21.6, 4.2], L: [9.8, 21.4, -4.6], ln: 0.04, hp: 0.04 }),
  desknap: t => ({ feet: { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }, R: [6.9, 26.9, -2.6], L: [6.2, 25.1, 2.6], lo: 1, ro: 1, le: 0.9, re: 0.9, ln: 0.56, hp: -0.5, hr: 0.24, py: -0.4 - Math.sin(t * 1.5) * 0.25 }),
  letter: t => ({ R: [9.2, 29.2, 2.8], L: [9.2, 28.8, -2.8], lo: 1, ro: 1, hp: -0.22, gy: -0.6, prop: 'letterp' }),
});
