// ================= 王太太的家 =================
// 客廳：她坐在沙發上看八點檔。劇情 → 高潮（眼睛黏在電視上）→ 哭（衛生紙摀住眼睛）→ 廣告（東張西望、起來走動）
//   ・茶几底下有遙控器：踩一下就轉台
//   ・沙發上有一排娃娃：混在裡面「裝娃娃」
// 餐廳：桌上還擺著兩副碗筷；臥室：先生的照片、小芸的娃娃角。十二點以後她在床上睡覺，三不五時翻身
PEEKER.wang = { sp: 0.55, rec: 1.0, again: 0.3, a: ['咦？底下有什麼？', '是不是老鼠啊……'], no: ['沒有啊，嚇我一跳。', '眼睛花了吧……'], yes: '哎呀！是花喵！', oc: '是橘貓啊。', shoe: '毛茸茸的紅拖鞋……是王太太', shoeH: '粉紅色的室內拖……是王太太' };
LOOT.wang = { id: 'fish', name: '一包小魚乾', use: '圍裙口袋裡放著小魚乾，原來她常常餵貓。罐罐 +3', q: '咦？我的小魚乾呢？', f: sc => { sc.run.cans += 3; } };
LOOT_DRAW.fish = g => { g.save(); g.translate(32, 33); g.rotate(-0.35); g.fillStyle = '#f0d9a8'; CM.rr(g, -21, -16, 42, 34, 5); g.fill(); g.stroke(); g.fillStyle = '#e8564a'; g.fillRect(-19, -14, 38, 8); g.fillStyle = '#8fb0c8'; for (const [x, y, r] of [[-3, 1, 0.2], [2, 9, -0.15]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.ellipse(0, 0, 11, 4, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(9, 0); g.lineTo(16, -5); g.lineTo(16, 5); g.closePath(); g.fill(); g.restore(); } g.restore(); };
Object.assign(GEST, {
  sofa: t => ({ feet: { lx: 5.2, rx: 5.2, ly: 2.6 + Math.max(0, Math.sin(t * 2.1)) * 1.2, ry: 2.6 + Math.max(0, -Math.sin(t * 2.1)) * 1.2, lz: -2.7, rz: 2.7 }, L: [6.4, 17.6, -4.6], R: [6.4, 17.6, 4.6], ln: -0.08 }),
  sofalean: t => ({ feet: { lx: 4.6, rx: 4.6, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }, L: [8.0, 26.2 + Math.sin(t * 7) * 0.5, -2.2], R: [8.0, 26.2 + Math.sin(t * 7) * 0.5, 2.2], lo: 1, ro: 1, ln: 0.2, hp: 0.1, sh: 0.7 }),
  sofacry: t => ({ feet: { lx: 5, rx: 5, ly: 2.4, ry: 2.4, lz: -2.7, rz: 2.7 }, L: [10.0, 38.0 + Math.sin(t * 6) * 0.4, -4.4], R: [10.0, 38.0 + Math.sin(t * 6) * 0.4, 4.4], lo: 1, ro: 1, hp: -0.3, ln: 0.1, sh: Math.max(0, Math.sin(t * 8)) * 0.8, prop: 'tissue' }),
  sofaphone: t => ({ feet: { lx: 5.2, rx: 5.2, ly: 2.6, ry: 2.6, lz: -2.7, rz: 2.7 }, R: [8.6, 26.4, 3.2], ro: 1, item: 'phone', hp: -0.24, gy: -0.7, L: [6.8, 18, -4.4], ln: -0.04 }),
  bedup: t => ({ feet: { lx: 9, rx: 9, ly: 9, ry: 9, lz: -2.7, rz: 2.7 }, L: [7.4, 19.4, -4.6], R: [7.4, 19.4, 4.6], ln: -0.05 }),
  sleep: t => ({ feet: { lx: 1.0, rx: 1.0, ly: 0.6, ry: 0.6, lz: -2.4, rz: 2.4 }, L: [4.4, 22.4, -5], R: [5.4, 22.4, 5], ln: -1.45, hp: 0.12 }),
  hang: t => ({ L: [7.0, 47.5 + Math.sin(t * 1.6) * 0.5, -12.6], R: [6.0, 45.6 + Math.sin(t * 1.9 + 1) * 0.5, 13.4], item: 'torch', hp: 0.05, sh: 1.2, le: 0.6, re: 0.6 }),
  drink: t => ({ R: [9.2, 32.6, 2.6], ro: 1, L: [5.4, 21, -5], hp: 0.18, prop: 'cup' }),
  hug: t => ({ L: [8.6, 23.6, -4.6], R: [8.6, 19.0, 4.8], lo: 1, ro: 1, hp: -0.1, sd: Math.sin(t * 2.2) * 0.04 }),
  photo2: t => ({ L: [7.4, 24.4, -1.4], R: [7.4, 24.4, 1.4], lo: 1, ro: 1, hp: -0.08, sd: Math.sin(t * 1.1) * 0.03 }),
});
MPROP.tissue = (g, J) => { const a = J.pj(J.arms[0].h), b = J.pj(J.arms[1].h), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 - 1.2; g.fillStyle = CM.ink; g.beginPath(); g.moveTo(x - 8.6, y - 3.6); g.quadraticCurveTo(x - 4, y - 7.4, x, y - 5); g.quadraticCurveTo(x + 5, y - 7.6, x + 8.6, y - 3); g.quadraticCurveTo(x + 7.4, y + 4.4, x + 2, y + 4.6); g.quadraticCurveTo(x - 5, y + 6, x - 8.6, y - 3.6); g.fill(); g.fillStyle = '#fbfaf6'; g.beginPath(); g.moveTo(x - 7.4, y - 3); g.quadraticCurveTo(x - 4, y - 6.2, x, y - 3.8); g.quadraticCurveTo(x + 5, y - 6.4, x + 7.4, y - 2.4); g.quadraticCurveTo(x + 6.2, y + 3.4, x + 2, y + 3.6); g.quadraticCurveTo(x - 4.4, y + 4.8, x - 7.4, y - 3); g.fill(); };
MPROP.cup = (g, J) => { const h = J.pj(J.arms[1].h); g.fillStyle = CM.ink; CM.rr(g, h[0] - 3.4, h[1] - 6.6, 6.4, 7.6, 1.4); g.fill(); g.fillStyle = '#f7e2e8'; CM.rr(g, h[0] - 2.6, h[1] - 5.8, 4.8, 6, 1); g.fill(); g.fillStyle = '#e8688a'; g.fillRect(h[0] - 2.6, h[1] - 3.6, 4.8, 1.4); };

const TV_LINES = {
  show: ['「董事長，花店的地……是我的！」', '「你知道這十年我怎麼過的嗎？」', '「媽，她才是妳親生的女兒。」', '「那一年的大雨，我都記得。」', '「合約我已經撕掉了。」', '「你為什麼要騙我？」', '「奶奶留了一封信給你。」'],
  peak: ['「不要走──！」', '「孩子……其實是貓養大的！」', '「我就是那個花店的主人！」', '「原來你一直都知道！」'],
  cry: ['（抱在一起哭）', '「……歡迎回家。」', '（下大雨，配樂）'],
  ad: ['「現在打電話，鍋子買一送一！」', '「腰痠背痛？貼一片就好！」', '「三支只要九九九！」', '「農產直銷，今天最後一天！」'],
  wrestle: ['「哇──！從角柱上飛下來了！」', '「一！二！……沒有壓制成功！」', '「冠軍腰帶要換人了嗎？！」'],
};
const TV_NEXT = { show: ['peak', 6.4], peak: ['cry', 3.8], cry: ['ad', 9.5], ad: ['show', 10], wrestle: ['ad', 5] };

class WangAtHome extends HomeFolk {
  constructor(hm) { super(hm, 'wang', 'wang', { x: hm.seat.x * TS, y: hm.seat.fz * TS, dir: 'down', range: 5 }); this.ang = Math.PI / 2; this.wakeN = 0; }
  // 坐著看電視：看哪裡、看多遠，都跟著節目走
  gaze(k, dt) {
    const tt = this.hm.t, S = { show: [0.42, 4.1, 0], peak: [0.22, 3.2, 0], cry: [0.4, 0, 0], ad: [0.52, 5.2, 1], wrestle: [0.24, 3.2, 0], off: [0.5, 4.4, 1] }[k] || [0.5, 5, 0]; this.half += (S[0] - this.half) * Math.min(1, dt * 5); this.range += (Math.max(1, S[1]) * TS - this.range) * Math.min(1, dt * 5); this.blind = k === 'cry';
    if (this.glT > 0) { this.glT -= dt; this.ang = angTurn(this.ang, this.glA, dt * 5); this.lookAng = this.glA; this.feel('doubt', 'sofa'); this.half = 0.5; this.range = 5 * TS; this.blind = false; return; }   // 聽到聲音：轉頭看一下
    const a = Math.PI / 2 + (S[2] ? Math.sin(tt * 0.95) * 1.12 : Math.sin(tt * 0.6) * 0.07); this.ang = angTurn(this.ang, a, dt * 3); this.lookAng = this.ang;
    if (k === 'show') this.feel(Math.sin(tt * 0.35) > 0.2 ? 'smile' : 'calm', 'sofa'); else if (k === 'peak') this.feel('shock', 'sofalean'); else if (k === 'cry') this.feel('cry', 'sofacry'); else if (k === 'wrestle') this.feel('laugh', 'sofalean'); else this.feel('think', Math.sin(tt * 0.95) > 0.75 ? 'sofaphone' : 'sofa');
  }
  leaveSeat() { this.lookAng = undefined; this.wantSit = false; if (this.hm.stick) { this.hm.stick = null; this.umbUp = false; const f = this.hm.flowers.find(f => f.on === 'air'); if (f) Object.assign(f, { x: 2.8, z: 0.5, h: 1.0, on: 'dress' }); } if (this.hm.sleeping) { this.hm.sleeping = false; } }
  resume() { super.resume(); this.lookAng = undefined; }
  // 中秋夜：她在外面烤肉，中間會跑回來拿東西，烤完才回家睡覺
  *party(hm) {
    let n = 0; for (;;) {
      this.hidden = true; let t = n ? 34 + Math.random() * 16 : 30 + Math.random() * 8; while (t > 0 && hm.time < hm.bedAt) t -= yield; if (hm.time >= hm.bedAt) { yield* this.comeIn(hm); hm.out = false; this.talk('吃好飽……', 1.8); yield* this.toBed(hm); yield* this.sleep(hm); return; }
      n++; yield* this.comeIn(hm); this.talk(['烤肉醬……放到哪裡了？', '衛生紙不夠了，再拿一包。', '家裡好像還有一盒香腸。'][(n - 1) % 3], 2.2); if (n % 3 === 2) { yield* this.go(5.4, 12.95); yield* this.wait(2.2, () => this.feel('think', 'chin')); } else { yield* this.go(5.95, 6.95); yield* this.turn(-Math.PI / 2); hm.open = 1; SFX.play('door'); yield* this.wait(3.0, () => { this.feel('think', 'chin'); this.half = 0.4; this.range = 1.4 * TS; }); this.half = this.half0; this.range = this.range0; hm.open = 0; this.talk('找到了！', 1.4); yield* this.wait(0.6); }
      yield* this.goOut(hm);
    }
  }
  *life(hm) {
    if (hm.out) { yield* this.goOut(hm); yield* this.party(hm); hm.out = false; }
    for (;;) {
      if (hm.time >= hm.bedAt) { if (hm.doll && hm.doll.s.x > 2 && !hm.doll.done) yield* this.tuck(hm); if (hm.tv.on) yield* this.turnOff(hm); yield* this.toBed(hm); if (hm.held) { this.putDown(hm); this.talk('晚安。', 1.5); } yield* this.sleep(hm); continue; }
      if (hm.missed) { yield* this.missing(hm, hm.missed); hm.missed = null; }
      yield* this.sit(hm.seat); yield* this.watch(hm);
    }
  }
  *watch(hm) {
    const tv = hm.tv; let n = tv.n; for (;;) {
      const dt = yield; this.seatStep(dt); this.gaze(tv.k, dt); if (hm.time >= hm.bedAt && tv.k !== 'cry') { this.lookAng = undefined; yield* this.rise(); return; }
      if (tv.lost && tv.k !== 'wrestle') { tv.lost = 0; yield* this.remote(hm); return; }
      if (n !== tv.n && tv.k === 'ad' && !tv.stay) { n = tv.n; yield* this.wait(1.1, d => { this.gaze('ad', d); }); if (this.glT > 0) continue; hm.trip = (hm.trip || 0) + 1; if (hm.trip === 1 || Math.random() < 0.68) { this.lookAng = undefined; yield* this.rise(); yield* this.errand(hm); yield* this.back(hm); return; } }
      n = tv.n; { const h = hm.cat.und; this.under = h && h.k === 'sofa' ? (this.under || 0) + dt * (hm.cat.moving ? 1.6 : 1) : 0; if (this.under > 5 && tv.k !== 'peak' && tv.k !== 'cry' && (!hm.hideW || hm.hideW.cool <= 0)) { this.under = 0; yield* this.hang(hm, h, hm.seat.x); if (this.state !== 'live') return; } }
    }
  }
  // 廣告時間：開冰箱、跟先生的照片說話
  *errand(hm) {
    const k = hm.trip % 3 === 2 ? 'photo' : 'fridge'; this.talk(k === 'fridge' ? pick(['廣告了，去倒杯水。', '冰箱好像還有仙草……']) : '去跟老頭子說一下劇情。', 1.8);
    if (k === 'fridge') { yield* this.go(5.95, 6.95); yield* this.turn(-Math.PI / 2); hm.open = 1; SFX.play('door'); yield* this.wait(2.6, () => { this.feel('think', 'idle'); this.half = 0.4; this.range = 1.4 * TS; }); this.half = this.half0; this.range = this.range0; hm.open = 0; yield* this.turn(Math.PI / 2); yield* this.wait(2.0, () => this.feel('happy', 'drink')); }
    else { yield* this.go(2.1, 1.35); yield* this.turn(-Math.PI / 2); this.talk(pick(['老頭子，今天演到他們相認了……', '你要是在，一定會說這齣很假。', '玫瑰又開了喔，你有看到嗎？']), 3.2); yield* this.wait(4.2, () => { this.feel('tender', 'photo2'); this.half = 0.34; this.range = 1.5 * TS; }); const d = hm.drw.find(q => q.id === 'w1'); if (d && d.open < 0.1) { d.set(hm, 1, { own: 1 }); this.talk('票根我都還留著喔……', 2.4); yield* this.wait(2.6, () => { this.feel('tender', 'photo2'); this.half = 0.34; this.range = 1.5 * TS; }); }   // 看完就回去看電視，抽屜忘了關
      this.half = this.half0; this.range = this.range0; }
  }
  // 廣告演完了：趕快回去坐好
  *back(hm) { if (hm.tv.on && hm.tv.k !== 'ad') { this.talk(pick(['啊，開始了開始了！', '等一下，先不要演！']), 1.5); yield* this.go(hm.seat.fx, hm.seat.fz, 1.45); } }
  // 遙控器不見了：到茶几旁邊找
  *remote(hm) { this.talk('奇怪，怎麼自己轉台了？', 2); this.lookAng = undefined; yield* this.rise(); const c = hm.cat, t = hm.hides.find(h => h.k === 'tea'); if (c.und === t && Math.random() < 0.75) { hm.hideW = hm.hideW || { cool: 0, t: 0, n: 0, far: 0 }; startPeek(hm, this, t, true); this.script = null; yield; return; } yield* this.turn(Math.PI / 2); yield* this.wait(2.4, () => this.feel('doubt', 'look')); this.talk('算了，先看再說。', 1.6); hm.tv.go('show', 9); }
  // 發現花瓶空了：在附近找一圈
  *turnOff(hm) { this.talk('好晚了，該睡了……', 2); yield* this.go(3.65, 14.95); yield* this.turn(Math.PI / 2); yield* this.wait(0.7, () => this.feel('sleepy', 'raise')); hm.tv.on = false; hm.tv.k = 'off'; SFX.play('light'); yield* this.wait(0.8); }
  // 睡覺前把沙發上的「娃娃」抱回房間：你會被當成布偶一路抱到床上
  *tuck(hm) {
    this.talk('娃娃也該睡覺囉……', 2); yield* this.go(4.2, 13.02); yield* this.turn(-Math.PI / 2); yield* this.wait(1.1, () => this.feel('tender', 'give')); if (!hm.doll) { this.talk('咦？剛剛那隻呢？', 1.8); this.setEmote('q', 1.2); yield* this.wait(1.6, () => this.feel('doubt', 'look')); return; }
    hm.held = { n: this, t: 0 }; hm.doll.said = 1; SFX.play('heart'); CATV.purrOnce(0.5, 1.4); this.talk('嗯？這隻……好暖和喔。', 2.2); UI.toast('千萬不要動！她以為你是布偶，要抱你去睡覺', 3600); hm.stats.tucked = (hm.stats.tucked || 0) + 1; yield* this.wait(1.6);
  }
  putDown(hm) { const c = hm.cat, x = 6.3, z = 1.92; hm.held = null; Object.assign(c, { x: x * TS, y: z * TS, h: 0.8, top: true, jump: null, dir: 'down', moving: false }); hm.doll = { s: { x, z, h: 0.8 }, t: 0, said: 1, done: 1 }; hm.snapCam = false; }
  // 兩天澆一次水：睡前用撐衣桿把衣櫃上的跳舞蘭勾下來，放在梳妝台上（忘了放回去）
  *water(hm) {
    const f = hm.flowers.find(f => f.id === 'top'); hm.watered = 1; if (!f || !f.avail || f.on !== 'ward') return; yield* this.go(1.95, 1.75); yield* this.turn(-2.72); this.talk('小黃，該喝水囉。', 2.2);
    const S = hm.stick = { n: this, b: [f.x, f.h + 0.86, f.z], k: 0 }, hand = () => { this.umbUp = true; S.b = [f.x, f.h + 0.86, f.z + 0.02]; }, K = [[0, 0.5, 2.6, 0.5], [0.14, 0.52, 2.74, 0.55], [0.34, 0.75, 2.7, 1.24], [0.74, 2.6, 1.4, 1.24], [0.9, 2.8, 1.14, 0.85], [1, 2.8, 1.0, 0.5]], at = (u, i) => { for (let j = 0; j < K.length - 1; j++) if (u <= K[j + 1][0]) { const q = smooth((u - K[j][0]) / (K[j + 1][0] - K[j][0])); return lerp(K[j][i], K[j + 1][i], q); } return K[K.length - 1][i]; };
    yield* this.wait(1.0, (d, t) => { this.feel('calm', 'idle'); hand(); S.k = smooth(1 - t); if (!f.avail) return false; }); SFX.tone(1500, 0.05, { vol: 0.05, type: 'triangle' });
    if (f.avail) { f.on = 'air'; yield* this.wait(2.8, (d, t) => { if (!f.avail) return false; const u = 1 - t / 2.8; this.feel('calm', 'idle'); f.x = at(u, 1); f.h = at(u, 2); f.z = at(u, 3); hand(); this.ang = angTurn(this.ang, u < 0.5 ? -2.72 : -0.42, d * 5); this.dir = angToDir(this.ang); }); if (f.avail) { Object.assign(f, { x: 2.8, z: 0.5, h: 1.0, on: 'dress', sx: 2.3, sz: 1.5 }); SFX.tone(300, 0.06, { vol: 0.08, type: 'triangle' }); } }
    hm.stick = null; this.umbUp = false; if (!f.avail) return; yield* this.go(2.3, 1.45); yield* this.turn(-Math.PI / 2 + 0.3); for (let i = 0; i < 6; i++) SFX.noise(0.12, { vol: 0.03, freq: 2600, delay: i * 0.2 }); yield* this.wait(1.7, () => { this.feel('tender', 'give'); this.half = 0.34; this.range = 1.3 * TS; if (Math.random() < 0.3) hm.drips = (hm.drips || []).concat([{ x: f.x + rnd(-0.1, 0.1), y: 1.7, z: 0.56, t: 0 }]); }); this.half = this.half0; this.range = this.range0; this.talk('明天再掛回去就好……', 2);
  }
  *toBed(hm) { if (hm.waterN && !hm.watered && !hm.held) yield* this.water(hm); yield* this.go(hm.bed.fx, hm.bed.fz); hm.lampOn = 1; SFX.play('light'); yield* this.turn(-Math.PI / 2); yield* this.wait(0.7, () => this.feel('sleepy', 'stretch')); }
  // 倒掛下來看床底下、沙發底下
  hearHome(x, y, r, src, hm) {
    if (this.y > (hm.L - 0.3) * TS) return; if (!this.active() || this.state === 'alert') return; if (this.peek) { this.hear(x, y, hm); return; }
    if (hm.sleeping && this.sitK > 0.4) { if (src === 'obj' || r >= 2.6) this.wakeUp = [x, y]; return; }
    if (this.sitK > 0.5) {
      const tv = hm.tv; if (src !== 'obj') { if (tv.k === 'peak' || tv.k === 'cry' || tv.k === 'wrestle') return; this.glA = clamp(wrapA(Math.atan2(y - this.y, x - this.x) - Math.PI / 2), -1.25, 1.25) + Math.PI / 2; const again = this.glT > -4 && this.glN; this.glT = 1.7; this.glN = (this.glN || 0) + 1; this.setEmote('q', 0.9); SFX.play('q'); if (again && this.glN >= 3) { this.glN = 0; this.goSee(x, y, 1.1); } return; }
    }
    if (this.state !== 'live' && this.state !== 'investigate' && this.state !== 'look') return; const f = src === 'obj' && hm.lastPush && hm.falls.find(q => q.o === hm.lastPush.o);
    if (f) { this.path = []; this.state = 'live'; this.lookAng = undefined; this.setEmote('ex', 1); const self = this; this.script = (function* () { if (self.sitK > 0) yield* self.rise(); yield* self.tidy(hm, f); })(); this.script.next(); return; } this.goSee(x, y, 1.15);
  }
}

HOMES.wang = {
  id: 'wang', owner: 'wang', who: '王太太', name: '王太太的家', hello: hm => hm.out ? '王太太去烤肉了，家裡沒有人！……不過她隨時會回來拿東西' : hm.tv.on ? '王太太在看八點檔，沒注意到你。看懂節奏很重要：哭的時候她什麼都看不到' : '王太太睡著了。她翻身的時候不要動', W: 7.6, L: 17.2, slow: 0.36,
  alley: { x: 3.5, z: 22.45, dz: 22, out: [3.5, 22.75] }, gate: { x: 1.35, z: 16.72 },
  shots: { live: { x: 3.7, z0: 13.7 }, dine: { x: 3.5, z0: 7.7 }, bed: { x: 3.9, z0: 3.75 } }, panel: ['#7c4658', '#53304a', '#2c1a30'],
  rooms: [{ id: 'bed', name: '臥室', z0: 0, z1: 5.4 }, { id: 'dine', name: '餐廳', z0: 5.4, z1: 11 }, { id: 'live', name: '客廳', z0: 11, z1: 17.2 }],
  walls: [{ z: 5.4, d0: 0.7, d1: 1.9 }, { z: 11, d0: 5.9, d1: 7.1 }],
  stuff: hm => [
    // 客廳
    { id: 'sofa', model: { k: 'sofa', x: 3.6, z: 12.035 }, name: '沙發', x0: 2.1, z0: 11.45, x1: 5.1, z1: 12.62, y0: 0.47, y1: 0.68, top: 1, plat: { x0: 2.3, x1: 4.9, z0: 11.85, z1: 12.58 }, vis: [[2.1, 0.47, 11.45, 5.1, 0.68, 12.62], [2.1, 0.47, 11.45, 5.1, 1.42, 11.82], [2.1, 0.47, 11.45, 2.34, 0.98, 12.62], [4.86, 0.47, 11.45, 5.1, 0.98, 12.62]], legs: [[2.22, 11.6, 0.07, 0.07], [4.98, 11.6, 0.07, 0.07], [2.22, 12.5, 0.07, 0.06], [4.98, 12.5, 0.07, 0.06]], hide: { cz: 12.2, back: 1.35, nopeek: 1, tip: '沙發底下！巨人的拖鞋就在你面前。往下推就鑽出去' } },
    { id: 'tea', model: { k: 'ctable', x: 3.65, z: 13.9 }, name: '茶几', x0: 2.72, z0: 13.45, x1: 4.58, z1: 14.35, y0: 0.55, y1: 0.67, top: 1, legs: [[2.84, 13.56, 0.06, 0.05], [4.46, 13.56, 0.06, 0.05], [2.84, 14.24, 0.06, 0.05], [4.46, 14.24, 0.06, 0.05]], hide: { cz: 13.92, back: 1.22, spots: [3.1, 4.2] } },
    { id: 'tvcab', model: { k: 'tvcab', x: 3.675, z: 15.85 }, name: '電視櫃', x0: 2.4, z0: 15.5, x1: 4.95, z1: 16.2, y0: 0, y1: 0.62, top: 1 },
    { id: 'tv', model: { k: 'tv', x: 3.6, y: 0.62, z: 15.61 }, name: '電視', soft: 1, x0: 2.85, z0: 15.54, x1: 4.35, z1: 15.68, y0: 0.62, y1: 1.62, stand: [2.8, 15.5, 4.4, 15.72, 0.6, 1.7] },
    { id: 'shoes', model: { k: 'shoecab', x: 0.37, z: 15.0 }, name: '鞋櫃', x0: 0.12, z0: 14.3, x1: 0.62, z1: 15.7, y0: 0, y1: 0.95, top: 1 },
    { id: 'plant', model: { k: 'plant', x: 7.05, z: 16.2 }, name: '發財樹', x0: 6.75, z0: 15.9, x1: 7.35, z1: 16.5, y0: 0, y1: 1.6, vis: [[6.85, 0, 15.95, 7.25, 0.5, 16.4]] },
    { id: 'lamp', model: { k: 'flamp', x: 1.5, z: 11.65 }, name: '立燈', x0: 1.35, z0: 11.5, x1: 1.65, z1: 11.8, y0: 0, y1: 1.9, vis: [] },
    // 餐廳
    { id: 'table', model: { k: 'dtable', x: 3.75, z: 8.55 }, name: '餐桌', x0: 2.6, z0: 7.9, x1: 4.9, z1: 9.2, y0: 0.5, y1: 0.98, top: 1, legs: [[2.76, 8.04, 0.07, 0.06], [4.74, 8.04, 0.07, 0.06], [2.76, 9.06, 0.07, 0.06], [4.74, 9.06, 0.07, 0.06]], hide: { cz: 8.62, back: 1.3, spots: [2.95, 4.62] } },
    { id: 'chairW', model: { k: 'dchair', x: 2.03, z: 8.55 }, name: '椅子', x0: 1.72, z0: 8.24, x1: 2.34, z1: 8.86, y0: 0.5, y1: 0.62, top: 1, vis: [[1.72, 0.5, 8.24, 2.34, 0.62, 8.86], [1.72, 0.62, 8.24, 1.82, 1.36, 8.86]], legs: [[1.8, 8.32, 0.05, 0.05], [2.26, 8.32, 0.05, 0.05], [1.8, 8.78, 0.05, 0.05], [2.26, 8.78, 0.05, 0.05]] },
    { id: 'chairE', model: { k: 'dchair', x: 5.47, z: 8.55, r: Math.PI }, name: '椅子', x0: 5.16, z0: 8.24, x1: 5.78, z1: 8.86, y0: 0.5, y1: 0.62, top: 1, vis: [[5.16, 0.5, 8.24, 5.78, 0.62, 8.86], [5.68, 0.62, 8.24, 5.78, 1.36, 8.86]], legs: [[5.24, 8.32, 0.05, 0.05], [5.7, 8.32, 0.05, 0.05], [5.24, 8.78, 0.05, 0.05], [5.7, 8.78, 0.05, 0.05]] },
    { id: 'counter', model: { k: 'counter', x: 3.75, z: 5.85 }, name: '流理台', x0: 2.2, z0: 5.5, x1: 5.3, z1: 6.2, y0: 0, y1: 1.12, top: 1 },
    { id: 'fridge', model: { k: 'fridge', x: 5.96, z: 5.93 }, name: '冰箱', x0: 5.42, z0: 5.5, x1: 6.5, z1: 6.36, y0: 0, y1: 2.25, top: 1 },
    { id: 'pstool', model: { k: 'stool', x: 2.42, z: 6.78, r: 0.2 }, name: '塑膠椅', x0: 2.2, z0: 6.56, x1: 2.64, z1: 7.0, y0: 0, y1: 0.47, top: 1 },
    { id: 'cupb', model: { k: 'cupboard', x: 7.22, z: 8.05 }, name: '碗櫃', x0: 6.95, z0: 7.2, x1: 7.48, z1: 8.9, y0: 0, y1: 1.5 },
    // 臥室
    { id: 'bed', model: { k: 'bed', x: 5.85, z: 2.4 }, name: '床', x0: 4.25, z0: 1.35, x1: 7.45, z1: 3.45, y0: 0.5, y1: 0.8, top: 1, plat: { x0: 4.3, x1: 7.2, z0: 1.4, z1: 3.42 }, vis: [[4.25, 0.5, 1.35, 7.45, 0.8, 3.45], [7.25, 0.5, 1.35, 7.45, 1.62, 3.45]], legs: [[4.4, 1.5, 0.08, 0.07], [7.3, 1.5, 0.08, 0.07], [4.4, 3.32, 0.08, 0.07], [7.3, 3.32, 0.08, 0.07]], hide: { cz: 2.72, back: 1.6, nopeek: 1, wheels: [[4.95, 3.12, 0.34, 0.17]], tip: '床底下！灰塵好多……往下推就鑽出去' } },
    { id: 'night', model: { k: 'nstand', x: 7.15, z: 0.7 }, name: '床頭櫃', x0: 6.85, z0: 0.4, x1: 7.45, z1: 1.0, y0: 0, y1: 0.72, top: 1 },
    { id: 'sill', name: '窗台', soft: 1, x0: 4.55, z0: 0.08, x1: 6.05, z1: 0.42, y0: 1.06, y1: 1.16, top: 1 },
    { id: 'dress', model: { k: 'dresser', x: 2.88, z: 0.44 }, name: '梳妝台', x0: 2.0, z0: 0.12, x1: 3.75, z1: 0.76, y0: 0, y1: 1.0, top: 1 },
    { id: 'stool', model: { k: 'vstool', x: 2.88, z: 1.24 }, name: '化妝椅', x0: 2.62, z0: 1.02, x1: 3.14, z1: 1.46, y0: 0, y1: 0.55, top: 1 },
    { id: 'ward', model: { k: 'wardrobe', x: 0.88, z: 0.54 }, name: '衣櫃', x0: 0.14, z0: 0.12, x1: 1.62, z1: 0.95, y0: 0, y1: 2.6, top: 1, plat: { x0: 0.2, x1: 1.56, z0: 0.2, z1: 0.92 } },
    { id: 'pelmet', name: '窗簾盒', soft: 1, rail: 1, x0: 3.88, z0: 0.05, x1: 6.74, z1: 0.37, y0: 2.42, y1: 2.6, top: 1, vis: [] },
    { id: 'hatsh', name: '帽子層板', soft: 1, x0: 2.04, z0: 0.08, x1: 3.7, z1: 0.46, y0: 2.06, y1: 2.14, top: 1, vis: [] },
    { id: 'bench', model: { k: 'toybench', x: 0.47, z: 2.95, r: Math.PI / 2 }, name: '娃娃角', x0: 0.14, z0: 2.0, x1: 0.8, z1: 3.9, y0: 0, y1: 0.34, top: 1 },
  ],
  // 抽屜：[模型, 一格幾個點, 原點 x, 原點 y] 是前板在貼圖上的位置
  drawers: hm => { const D = { furn: 'dress', z: 0.75, tex: ['dresser', 200, 180, 430], col: '#a8694a' }; return [
    Object.assign({ id: 'w1', g: 'l', x: 2.29, y: 0.54, hw: 0.25, hh: 0.085, lx: -0.59, ly: 0.54, art: 'tickets', sec: 'ticket', fx: 2.15, fz: 1.42 }, D), Object.assign({ id: 'w2', g: 'r', x: 3.47, y: 0.54, hw: 0.25, hh: 0.085, lx: 0.59, ly: 0.54, art: 'perfume', gift: 'scent', fx: 3.6, fz: 1.42 }, D), Object.assign({ id: 'w3', g: 'm', x: 2.88, y: 0.79, hw: 0.27, hh: 0.08, lx: 0, ly: 0.79, art: 'bags', fx: 2.15, fz: 1.42, L: 0.3 }, D),
    { id: 'w4', furn: 'ward', g: 'w', x: 1.24, y: 0.29, z: 0.94, hw: 0.335, hh: 0.13, lx: 0.36, ly: 0.29, tex: ['wardrobe', 160, 124, 422.4], col: '#a06a4a', art: 'clothes', big: 1, L: 0.46, fill: 0.1, fx: 1.3, fz: 1.95 },
  ]; },
  topTip: ['衣櫃上面有一盆跳舞蘭！窗簾旁邊的布，爪子勾得住……', '衣櫃上面有一盆跳舞蘭，好高。她兩天澆一次水，睡前會自己拿下來……'],
  flee: [[3.3, 10.1], [5.4, 13.2]],
  quilts: hm => [{ id: 'q', on: 'bed', x0: 4.34, x1: 6.56, z0: 1.38, z1: 3.42, h: 0.8, off: [5.85, 2.4], k: h => (quiltOn(h, h.quilts[0]) ? 'quiltb' : 'quilt'), tex: [160, 250, 174], who: h => h.wang.at === h.bed && h.wang.sitK > 0.5, body: [4.98, 2.5, 7.2, 3.3], feet: [4.72, 2.95], mem: { id: 'sweater', x: 5.7, z: 1.86 }, drop: { x: 5.2, z: 3.52, h: 0.42, art: 'sleeve', say: '她翻了個身……棉被邊邊露出一截袖子' }, doors: [{ x: 6.62, z: 1.9, dx: -1, dz: 0 }, { x: 6.62, z: 2.8, dx: -1, dz: 0, free: h => !quiltOn(h, h.quilts[0]) }, { x: 4.4, z: 2.0, dx: 1, dz: 0 }, { x: 5.4, z: 3.42, dx: 0, dz: -1, free: h => !quiltOn(h, h.quilts[0]) }] }],
  secrets: hm => [
    { id: 'ticket', title: '一疊電影票根', text: ['每一場都是兩張，位子連在一起。', '最後一場，是七年前的中秋。', '背面寫著：「下次換妳選片。」'], draw: (g, w, h, t) => hmCardTicket(g, w, h, t), again: '票根還是疊得整整齊齊的。' },
    { id: 'sweater', title: '棉被裡的毛衣', text: ['棉被底下，鋪著一件男生的舊毛衣。', '袖口補過三次，洗得很乾淨。', '她每天晚上都挨著它睡。'], draw: (g, w, h, t) => hmCardSweater(g, w, h, t) },
  ],
  cloths: hm => [
    { id: 'cl', pat: 'lilac', x0: 3.98, x1: 4.54, y0: 0.07, y1: 2.45, z: 0.25, n: 4.5, amp: 0.05, top: 'pelmet' }, { id: 'cr', pat: 'lilac', x0: 6.1, x1: 6.66, y0: 0.07, y1: 2.45, z: 0.25, n: 4.5, amp: 0.05, ph: 2.2, top: 'pelmet' },
    { id: 'n1', pat: 'indigo', look: 1, door: -1, wz: 5.4, x0: 0.75, x1: 1.31, y0: 0.88, y1: 2.35, z: 5.46, n: 2.5, amp: 0.022, nx: 18, ny: 12, full: 1.15 }, { id: 'n2', pat: 'indigo', look: 1, door: 1, seed: 8, wz: 5.4, x0: 1.29, x1: 1.85, y0: 0.88, y1: 2.35, z: 5.46, n: 2.5, amp: 0.022, ph: 2, nx: 18, ny: 12, full: 1.15 },
    { id: 'b1', pat: 'beads', look: 1, door: -1, wz: 11, x0: 5.95, x1: 6.5, y0: 0.9, y1: 2.35, z: 11.05, n: 1, amp: 0.004, nx: 16, ny: 12, full: 1 }, { id: 'b2', pat: 'beads', look: 1, door: 1, wz: 11, x0: 6.5, x1: 7.05, y0: 0.9, y1: 2.35, z: 11.05, n: 1, amp: 0.004, nx: 16, ny: 12, full: 1 },
  ],
  flowers: hm => [
    { id: 'tv', on: 'tvcab', t: 'carnation', x: 4.66, z: 15.86, h: 0.62, reach: 0.75, sx: 4.7, sz: 14.95, vase: 'glass' }, { id: 'table', on: 'table', t: 'lisianthus', x: 3.75, z: 8.5, h: 0.98, vase: 'white', sx: 4.6, sz: 9.75 }, { id: 'sink', on: 'counter', t: 'jasmine', x: 2.55, z: 5.8, h: 1.12, vase: 'mug', sx: 2.6, sz: 6.65 },
    { id: 'sill', on: 'sill', t: 'orchid', x: 5.72, z: 0.26, h: 1.16, vase: 'pot', sx: 5.4, sz: 3.95 }, { id: 'fridge', on: 'fridge', t: 'hydrangea', x: 5.72, z: 5.85, h: 2.25, vase: 'white', sx: 5.95, sz: 6.95 },
    { id: 'top', on: 'ward', t: 'oncidium', x: 0.5, z: 0.5, h: 2.6, vase: 'hoop', sx: 1.2, sz: 1.9, fresh: 1.35 },
  ],
  toys: hm => [
    { id: 'cup', on: 'tea', x: 4.32, z: 13.72, h: 0.67, reach: 0.4, word: '匡啷！', r: 7.5, art: 'cup' }, { id: 'glasses', on: 'tea', x: 2.95, z: 14.12, h: 0.67, reach: 0.4, word: '啪！', r: 5, art: 'glasses', snd: 'soft' }, { id: 'kettle', on: 'counter', x: 4.55, z: 5.95, h: 1.12, reach: 0.4, word: '鏗鏘鏘！', r: 9.5, snd: 'metal', art: 'kettle' }, { id: 'sticks', on: 'table', x: 2.92, z: 8.28, h: 0.98, reach: 0.4, word: '嘩啦啦！', r: 8, art: 'sticks', say: '哎唷，筷子怎麼掉了一地？' },
    { id: 'clock', on: 'night', x: 7.0, z: 0.82, h: 0.72, reach: 0.4, word: '鈴鈴鈴！', r: 9, snd: 'metal', art: 'clock' }, { id: 'powder', on: 'dress', x: 3.45, z: 0.5, h: 1.0, reach: 0.4, word: '啪！', r: 6.5, art: 'powder' },
    { id: 'hatb', on: 'hatsh', x: 2.44, z: 0.21, h: 2.14, reach: 0.4, word: '咚！', r: 6, art: 'hatbox', snd: 'soft', say: '帽盒怎麼掉下來了？' }, { id: 'coatb', on: 'ward', x: 1.34, z: 0.32, h: 2.6, reach: 0.4, pr: 0.45, word: '咚隆！', r: 9, art: 'coatbox', snd: 'soft', say: '冬天的衣服怎麼掉了一地？' },
  ],
  mems: hm => [
    { id: 'flap', gate: 1, need: () => false, x: 1.35, z: 16.7, h: 0, title: '貓門背面的字', text: ['貓門內側刻著歪歪的字。', '原來這扇貓門是她先生做的，', '他一直都想養一隻貓。'], draw: (g, w, h, t) => hmCardFlap(g, w, h, t) },
    { id: 'bowls', x: 4.45, z: 8.8, h: 0.98, r: 0.8, title: '兩副碗筷', text: ['桌上擺著兩副碗筷。', '另一副擦得很乾淨，沒有人用過。', '七年了，她還是每天都擺。'], draw: (g, w, h, t) => hmCardBowls(g, w, h, t) },
    { id: 'photo', x: 2.38, z: 0.5, h: 1.0, r: 0.8, title: '先生的照片', text: ['他抱著一大把玫瑰，笑得很害羞。', '相框旁邊插著一朵院子裡的玫瑰，', '是今天早上才換的。'], draw: (g, w, h, t) => hmCardPhoto(g, w, h, t) },
  ],
  init(hm) {
    hm.seat = { x: 3.2, z: 12.3, fx: 3.2, fz: 13.02, eye: 1.6, ez: 12.35, h: 0.68 }; hm.bed = { x: 5.72, z: 2.82, fx: 5.4, fz: 3.92, eye: 1.6, ez: 2.75, h: 0.84, sit: 0.36, fz2: 2.86, lie: 1 }; hm.bedAt = 1440; hm.lampOn = 0;
    const out = (hm.sc.party || []).some(p => p.key === 'wang' && !p.hidden), dark = hm.event === 'outage'; hm.dark = dark; if (dark) hm.bedAt = 0; const tvOn = !out && hm.time < hm.bedAt; hm.out = out;
    const tv = hm.tv = { on: tvOn, k: tvOn ? 'show' : 'off', t: 7, n: 0, i: 0, lt: 0, line: '', go(k, t) { this.k = k; this.t = t; this.n++; this.lt = 0; if (k === 'ad') [784, 988, 1175, 988].forEach((f, i) => SFX.tone(f, 0.12, { delay: i * 0.11, vol: 0.05, type: 'triangle' })); if (k === 'peak') [147, 139, 131].forEach((f, i) => SFX.tone(f, 0.6, { delay: i * 0.32, vol: 0.07, type: 'sawtooth' })); if (k === 'cry') [659, 587, 523, 494].forEach((f, i) => SFX.tone(f, 0.5, { delay: i * 0.4, vol: 0.05, type: 'sine' })); } };
    const w = hm.wang = new WangAtHome(hm); hm.folk.push(w); if (out) { hm.bedAt = 1500; w.hidden = true; w.state = 'live'; w.x = 1.35 * TS; w.y = 19 * TS; w.script = w.party(hm); w.script.next(); } else if (tv.on) { w.at = hm.seat; w.sitK = 1; w.wantSit = true; } else { w.at = hm.bed; w.sitK = 1; w.wantSit = true; w.x = hm.bed.fx * TS; w.y = hm.bed.fz * TS; hm.sleeping = true; w.script = w.sleep(hm); w.script.next(); }
    hm.waterN = (hm.run.nightIdx || 0) % 2 === 1 && !dark; const top = hm.flowers.find(f => f.id === 'top'); if (top && hm.sleeping && hm.waterN) { hm.watered = 1; Object.assign(top, { x: 2.8, z: 0.5, h: 1.0, on: 'dress', sx: 2.3, sz: 1.5 }); }
  },
  tick(hm, dt) {
    const tv = hm.tv; if (tv.on) { tv.t -= dt; tv.lt -= dt; if (tv.lt <= 0) { tv.lt = 3.4; const L = TV_LINES[tv.k] || []; tv.line = L[tv.i++ % L.length] || ''; } if (tv.t <= 0) { const q = TV_NEXT[tv.k]; tv.go(q[0], q[1] + (tv.k === 'ad' ? rnd(0, 3) : 0)); } }
    if (tv.on && hm.room(hm.cat.y / TS).id !== 'bed') { tv.vt = (tv.vt || 0) - dt; if (tv.vt <= 0) { tv.vn = (tv.vn || 0) + 1; const q = { show: [200, 80], peak: [270, 170], cry: [230, 50], ad: [340, 220], wrestle: [180, 260] }[tv.k] || [200, 80]; tv.vt = tv.vn % 9 === 0 ? 0.5 + Math.random() * 0.5 : 0.09 + Math.random() * 0.12; SFX.tone(q[0] + Math.random() * q[1], 0.07, { type: 'sawtooth', vol: hm.room(hm.cat.y / TS).id === 'live' ? 0.007 : 0.003 }); } }   // 電視嘰嘰喳喳的聲音
    const w = hm.wang; if (hm.held) w.feel('tender', 'hug'); if (w.glT > -5 && !(w.sitK > 0.5 && w.glT > 0)) w.glT = (w.glT || 0) - dt; if (w.glT <= -4.5) w.glN = 0;
    if (hm.doll && !hm.doll.said && hm.doll.s.x > 2 && w.at === hm.seat && w.sitK > 0.5 && !w.blind && hm.doll.t > 1.4 && hm.tv.k === 'ad') { hm.doll.said = 1; w.talk('小芸的娃娃……怎麼多一隻？', 2.4); }
  },
  bumps: hm => [[2.98, 8.72, 3.46, 9.08, 0.98], [4.02, 8.72, 4.5, 9.08, 0.98], [2.2, 0.35, 2.55, 0.62, 1.0], [6.95, 0.46, 7.4, 0.76, 0.72], [4.5, 11.95, 4.84, 12.3, 0.68]].concat(hm.wang.at === hm.bed && hm.wang.sitK > 0.3 ? [[4.75, 2.42, 7.2, 3.3, 0.8]] : []).concat(hm.wang.at === hm.seat && hm.wang.sitK > 0.3 ? [[2.82, 11.9, 3.58, 12.7, 0.68]] : []),
  spots: hm => { const L = [{ kind: 'doll', label: '裝娃娃', x: 4.2, z: 12.35, h: 0.68, reach: 0.75, r: 0.8 }, { kind: 'doll', label: '裝娃娃', x: 0.5, z: 3.1, h: 0.34, reach: 0.6, r: 0.75 }, { kind: 'rose', label: '聞一聞', x: 2.12, z: 0.52, h: 1.0, reach: 0.4, r: 0.45 }]; if (hm.run.flags.wangDoor && hm.S.dish !== (hm.run.nightIdx || 0)) L.push({ kind: 'dish', label: '吃小魚', x: 2.32, z: 16.72, h: 0, r: 0.7 }); if (hm.tv.on && hm.cat.und && hm.cat.und.k === 'tea') L.push({ kind: 'remote', label: '踩遙控器', x: 3.65, z: 13.95, h: 0, r: 0.55, low: 1 }); if (hm.mems.every(m => hm.S.mem[m.id]) && !hm.S.gift && hm.cat.carry.length) L.push({ kind: 'offer', label: '放一朵花', x: 2.5, z: 0.6, h: 1.0, reach: 0.4, r: 1.1 }); return L; },
  use(hm, k, o) {
    const c = hm.cat; if (k === 'doll') { hm.playDoll(o); return; } if (k === 'rose') { SFX.play('chime'); UI.toast('是先生種的玫瑰。……這朵不能拿。', 2400); c.play = { n: 'sniff', k: 1 }; return; }
    if (k === 'dish') { hm.S.dish = hm.run.nightIdx || 0; hm.run.cans += 2; catEat(c, 2.32, 16.72, { side: 1 }); hm.pawT = 2.75; hm.dishT = hm.t + 1.75; SFX.play('pick'); CATV.purrOnce(0.6, 1.2); UI.toast('王太太留給你的小魚。罐罐 +2', 2200); return; }
    if (k === 'remote') { SFX.tone(1200, 0.05, { vol: 0.1, type: 'square' }); c.play = { n: 'reach', o: { ay: 3, cam: 0 }, k: 1.7, psi: 0.3 }; hm.pawT = 0.4; const tv = hm.tv; tv.lost = (tv.lost || 0) + 1; tv.go('wrestle', 7); hm.wang.talk(pick(['欸？摔角？……好好看喔。', '咦？怎麼跳到這台？', '哎唷這個好精彩！']), 2); if (!hm.tips.remote) { hm.tips.remote = 1; UI.toast('轉台了！她看得入迷，趁現在。等一下她會來找遙控器', 3400); } return; }
    if (k === 'offer') { const f = c.carry.pop(); hm.S.gift = 1; hm.S.giftT = f.t; hm.S.giftN = hm.run.nightIdx || 0; SFX.play('heart'); hm.fx.hearts(o.x * TS, o.z * TS, 6); addBond(hm.run, 'wang', 3); UI.toast(`把${FLOWERS[f.t].name}放在照片旁邊。明天早上，王太太會看到的`, 3600); }
  },
  onTake(hm, f) { hm.missed = f; if (f.id === 'top') hsTook(hm, f); },
  *thanks(S, H) {
    const run = S.run, fl = FLOWERS[H.giftT] ? FLOWERS[H.giftT].name : '花'; UI.banner('照片旁邊的花'); yield wait(1.1); const w = S.customer('wang'); yield S.walkIn(w, COUNTER_SPOT2);
    yield* S.talk(w, '王太太', [['美玲……我跟妳說一件事，妳不要笑我。'], [`昨天晚上，我先生的照片旁邊，多了一朵${fl}。`], ['門窗都鎖得好好的，只有他釘的那扇貓門是開的。'], ['那扇門他釘了二十幾年，一直說，說不定哪天會有貓來……']]);
    S.cat.pose = 'meow'; S.fx.hearts(S.cat.x, S.cat.y - 10, 7); SFX.play('heart'); CATV.say('mew'); yield wait(1.0); S.cat.pose = null; yield* S.talk(w, '王太太', [['……花喵，是你吧？謝謝你來看他。']]);
    run.flags.wangDoor = 1; run.cans += 20; addBond(run, 'wang', 2); UI.toast('王太太在貓門旁邊放了一碟小魚：以後每晚去她家都吃得到　罐罐 +20', 4600); SFX.play('chime'); yield S.walkOut(w);
  },
  song: hm => hm.sleeping || hm.dark ? 'lull' : 'home',
  // 被子、娃娃
  draw(hm, st, F, L, vis) {
    const put = (k, x, y, z, r = 0, o = {}) => { if (!MDL.has(k)) return; const a = o.on && hm.fd[o.on] < 0.97 ? Math.max(0.3, hm.fd[o.on]) : 1; if (a > 0.97) F.lit.push({ mesh: hideMesh(k, PROP_S[k], r), img: MDL.img[k], sh: true, o: { off: [x, y, z], fat: 0.01, scl: o.scl } }); else F.blend.push({ mesh: hideMesh(k, PROP_S[k], r), img: MDL.img[k], pre: true, rim: 0.7, o: { off: [x, y, z], alpha: a } }); };
    if (vis(3.4)) { const k = hm.wang.at === hm.bed ? smooth(hm.wang.sitK) : 0, b = this.stuffBed || (this.stuffBed = hm.fur.bed), c = hm.cat, al = hm.fd && hm.fd.bed < 0.97 ? hm.fd.bed : undefined, br = k > 0.5 ? 1 + 0.022 * Math.sin(hm.t * 1.5) : 1; const q = k > 0.5 ? 'quiltb' : 'quilt'; if (al === undefined) put(q, 5.85, k > 0.5 ? 0 : 0, 2.4, 0, { scl: [1, br, 1] }); else if (MDL.has(q)) F.blend.push({ mesh: hideMesh(q, PROP_S[q], 0), img: MDL.img[q], pre: true, o: { off: [5.85, 0, 2.4], alpha: al } }); }
    hmClock(hm, st, F, 'ana', 0.95, HM_WALL - 0.92, 11.1, 0.44);
    if (hm.run.flags.wangDoor && vis(16.5)) pushSprite(F.sprites, homeToy(hm.S.dish === (hm.run.nightIdx || 0) && !(hm.dishT > hm.t) ? 'dish0' : 'dish'), 2.32 * TS, 16.72 * TS, { minLight: [0.4, 0.36, 0.4] });
    if (hm.openK > 0.05 && vis(6.4)) {   // 冰箱打開：裡面亮亮的，門往外開
      if (!st.frIn) { const c = hmCv(1.0, 1.36, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#fdffff'); l.addColorStop(1, '#cfe6ea'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(90,130,140,0.5)'; for (const y of [0.42, 0.8]) g.fillRect(0, y, w, 0.025); const J = (x, y, ww, hh, c1, c2) => { g.fillStyle = c1; CM.rr(g, x, y - hh, ww, hh, 0.025); g.fill(); g.fillStyle = c2; g.fillRect(x, y - hh * 0.62, ww, hh * 0.3); }; J(0.08, 0.42, 0.13, 0.27, '#fff', '#5a9ad0'); J(0.26, 0.42, 0.13, 0.22, '#e8864a', '#fff2d8'); J(0.46, 0.42, 0.2, 0.16, '#6a4a3a', '#8a6a52'); J(0.74, 0.42, 0.16, 0.25, '#7ab87a', '#f4f8e8'); J(0.1, 0.8, 0.3, 0.17, '#d8584a', '#f4d0c0'); J(0.5, 0.8, 0.13, 0.26, '#f0d060', '#fff'); g.fillStyle = '#e8a24a'; for (const x of [0.72, 0.84]) { g.beginPath(); g.arc(x, 0.72, 0.07, 0, 7); g.fill(); } g.fillStyle = 'rgba(160,200,170,0.8)'; CM.rr(g, 0.06, 0.92, w - 0.12, 0.36, 0.04); g.fill(); }, 130), a = new MeshBuilder(), d = new MeshBuilder(), o = { img: paintFlat('#cdeadf') }, i = { img: paintFlat('#eef6f4') }; a.quad(c, [5.46, 1.5, 6.4], [6.46, 1.5, 6.4], [6.46, 0.14, 6.4], [5.46, 0.14, 6.4], [0, 0, 1]); d.box(0, 0.13, 0, 0.12, 1.48, 1.04, { front: o, back: o, left: i, right: o, top: o }); st.frIn = a.build()[0]; st.frDoor = d.build(); }
      F.blend.push({ mesh: st.frIn.mesh, img: st.frIn.img, o: { alpha: Math.min(1, hm.openK * 1.6), minLight: [1, 1, 1] } }); for (const p of st.frDoor) F.lit.push({ mesh: p.mesh, img: p.img, sh: true, o: { off: [6.46, 0, 6.38], scl: [1, 1, hm.openK] } });
    }
    if (vis(12.4)) { put('bunny', 4.66, 0.68, 12.12, 0.1, { on: 'sofa' }); } if (vis(2.9)) { put('bear', 0.42, 0.34, 2.42, 0.9); put('bunny', 0.42, 0.34, 3.62, 0.7); } if (vis(8.9)) put('bowls', 3.75, 0.98, 8.88, 0, { on: 'table' }); if (vis(3)) { const c = hm.cat, near = c.und && c.und.k === 'bed' && Math.abs(c.x / TS - 4.95) < 0.62, k = hm.boxA = (hm.boxA === undefined ? 1 : hm.boxA) + ((near ? 0.24 : 1) - (hm.boxA === undefined ? 1 : hm.boxA)) * Math.min(1, R3.dt * 7); if (k > 0.97) put('stobox', 4.95, 0, 3.12, 0.06); else if (MDL.has('stobox')) F.blend.push({ mesh: hideMesh('stobox', PROP_S.stobox, 0.06), img: MDL.img.stobox, pre: true, o: { off: [4.95, 0, 3.12], alpha: k } }); }
  },
};
// 裝娃娃：混在布偶裡面，不動就沒有人會發現
Home.prototype.playDoll = function (s) { const c = this.cat, saw = this.folk.some(n => this.seen(n) > 0); if (saw) { SFX.play('nope'); UI.toast(`${heOf(this.folk[0].key)}正在看你！現在裝娃娃來不及了`, 2000); return; } this.doll = { s, t: -0.45, said: 0 }; this.hopTo(s.x, s.z, s.h, { quiet: 1 }); if (!this.tips.doll) { this.tips.doll = 1; UI.toast('一動也不動……你是一隻布偶。推搖桿就會跳下來', 3000); } };
Home.prototype.undoll = function () { const c = this.cat, s = this.doll && this.doll.s; this.doll = null; c.pose = null; c.play = null; c.dir = 'down'; if (s && s.box) { const V = Input.vector(), p = this.dropSpot(V.x, V.y) || this.dropSpot(0, 1) || this.dropSpot(1, 0); if (p) this.hopTo(p[0], p[1], p[2]); } };
// 趴下來：跟小柴擠在一起睡、鑽進紙箱
Home.prototype.lieDown = function (s, how) { const who = this.folk.find(n => !n.hidden && this.seen(n) > 0); if (who) { SFX.play('nope'); UI.toast(`${heOf(who.key)}正在看這邊！`, 1800); this.nap = null; return; } this.doll = { s, t: -0.45, said: 1, how }; this.hopTo(s.x, s.z, s.h || 0, { quiet: 1 }); if (how === 'box' && !this.tips.hbox) { this.tips.hbox = 1; UI.toast(`${s.box === 'jar' ? '躲在大缸裡，' : '在紙箱裡'}不動就沒有人會發現。推搖桿跳出來`, 2800); } };
