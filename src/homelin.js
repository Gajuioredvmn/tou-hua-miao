// ================= 林先生的家 =================
// 開放式的現代公寓：北邊是書房兼臥室，南邊是客廳和廚房。家裡一堆會動的東西：
//   ・十一點以前他戴著耳機加班，小聲音聽不到，可是每隔一陣子會伸懶腰、把椅子轉過來
//   ・小柴用鼻子找你；躲在沙發底下，牠會把整張臉塞進來
//   ・23:00–23:40 他帶小柴出去散步，家裡沒人……可是寵物攝影機亮了，掃地機器人也開始打掃
//   ・掃地機器人可以坐上去開；對著音箱喵一聲，不知道它會聽成什麼
PEEKER.lin.shoeH = '灰藍色的室內拖……是林先生';
HM_TALK.lin = { miss: ['咦，花瓶怎麼空了？', '……我的花呢？'], missEnd: ['小柴，是不是你吃掉了？', '算了，明天再去美玲那邊買。'], drop: '小柴，你又打翻東西？', turn: ['……這個 bug……', '嗯……', '（翻身）'], hangBed: ['床底下……？'], hangSofa: ['沙發底下有聲音？', '小柴？你在底下嗎？'], woke: ['……誰？', '小柴？怎麼了？', '……什麼聲音？'], dream: '……作夢喔。' };
Object.assign(GEST, {
  type: t => ({ feet: { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }, L: [10.2, 21.2 + Math.max(0, Math.sin(t * 17)) * 0.6, -3.4], R: [10.2, 21.2 + Math.max(0, Math.sin(t * 17 + 2)) * 0.6, 3.4], lo: 1, ro: 1, ln: 0.1, hp: -0.04, prop: 'hphones' }),
  stretchsit: t => ({ feet: { lx: 6.4, rx: 6.4, ly: 2.6, ry: 2.6, lz: -3, rz: 3 }, L: [-1.8, 45.5 + Math.sin(t * 9) * 0.3, -12.5], R: [-1.8, 46 + Math.sin(t * 9 + 1) * 0.3, 12.5], ln: -0.2, hp: 0.18, prop: 'hphones' }),
  spinsit: t => ({ feet: { lx: 5.4, rx: 5.4, ly: 2.2, ry: 2.2, lz: -2.8, rz: 2.8 }, L: [5.2, 18.4, -8.2], R: [5.2, 18.4, 8.2], ln: -0.06, prop: 'hneck' }),
  bedread: t => ({ feet: { lx: 9, rx: 9, ly: 9, ry: 9, lz: -2.7, rz: 2.7 }, L: [9.0, 24.6, -3.0], R: [9.0, 24.6, 3.0], lo: 1, ro: 1, ln: -0.06, hp: -0.2, gy: -0.6, prop: 'catbook' }),
  leash: t => ({ L: [9.4, 13.6 + Math.sin(t * 5) * 0.4, -2.4], R: [9.8, 13.4 - Math.sin(t * 5) * 0.4, 2.4], ln: 0.5, hp: -0.1, py: -3.4 }),
});
// 耳機：頭帶從頭頂過去，兩邊各一個耳罩（轉到後面看不到的那一邊不畫）
function hphones(g, J, neck) {
  const up = neck ? -9.2 : 0, P = [[-9.4, 0.2], [-8.8, 5.4], [-5.4, 9.8], [0, 11.6], [5.4, 9.8], [8.8, 5.4], [9.4, 0.2]].map(([a, b]) => J.hj(a, neck ? -7.4 - Math.abs(a) * 0.1 : b, neck ? 7.6 - Math.abs(a) * 0.9 : -0.6)); g.lineCap = g.lineJoin = 'round';
  if (!neck) for (const [w, c] of [[3.4, CM.ink], [1.9, '#4b5568']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.stroke(); }
  for (const s of [-1, 1]) { if (J.hn(s, 0, 0) < -0.25 && !neck) continue; const c = J.hj(s * 9.8, neck ? -8.6 : -0.6, neck ? 2.6 : -0.4), w = 1.5 + 2.2 * Math.abs(J.hn(s, 0, 0)); for (const [e, col] of [[0.8, CM.ink], [0, '#5d6b82']]) { g.fillStyle = col; g.beginPath(); g.ellipse(c[0], c[1], w + e, 3.7 + e, 0, 0, 7); g.fill(); } g.fillStyle = '#8fe0d4'; g.beginPath(); g.ellipse(c[0], c[1], w * 0.36, 1.2, 0, 0, 7); g.fill(); }
}
MPROP.hphones = (g, J) => hphones(g, J, 0); MPROP.hneck = (g, J) => { };
MPROP.catbook = (g, J) => { const a = J.pj(J.arms[0].h), b = J.pj(J.arms[1].h), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 - 3.6; g.fillStyle = CM.ink; CM.rr(g, x - 7.4, y - 5.4, 14.8, 10.4, 1.2); g.fill(); g.fillStyle = '#e8a24a'; CM.rr(g, x - 6.6, y - 4.6, 13.2, 8.8, 0.8); g.fill(); g.fillStyle = CM.ink; g.fillRect(x - 0.4, y - 4.6, 0.8, 8.8); g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(x + 3.4, y + 0.4, 2.1, 0, 7); g.moveTo(x + 1.5, y - 0.4); g.lineTo(x + 1.7, y - 2.8); g.lineTo(x + 3.2, y - 1.4); g.moveTo(x + 5.3, y - 0.4); g.lineTo(x + 5.1, y - 2.8); g.lineTo(x + 3.6, y - 1.4); g.fill(); };

class LinAtHome extends HomeFolk {
  constructor(hm) { super(hm, 'lin', 'lin', { x: hm.desk.fx * TS, y: hm.desk.fz * TS, dir: 'up', range: 4.8, half: 0.54 }); this.ang = -Math.PI / 2; this.rideT = 0; }
  eyeTo(half, range) { this.half += (half - this.half) * 0.2; this.range += (range * TS - this.range) * 0.2; }
  leaveSeat() { this.lookAng = undefined; this.wantSit = false; this.hm.sleeping = false; }
  resume() { super.resume(); this.lookAng = undefined; }
  get gone() { return this.hidden || this.y > (this.hm.L - 0.3) * TS; }
  // 看到有東西坐在掃地機器人上：前兩次以為是小柴
  spot() {
    const hm = this.hm; if (hm.ride && (hm.rideSeen || 0) < 2) { hm.rideSeen = (hm.rideSeen || 0) + 1; this.susp = 0; this.notice = 0.12; this.rideT = 7; this.setEmote('dots', 1.4); this.talk(hm.rideSeen === 1 ? '小柴，你又坐在掃地機上面啊？' : '……等一下，小柴有這麼小隻嗎？', 2.4); if (hm.rideSeen === 1) UI.toast('他以為是小柴！再被看到幾次就會穿幫', 2600); return; }
    super.spot();
  }
  update(dt, hm) { if (this.rideT > 0) { this.rideT -= dt; if (this.rideT <= 0) this.notice = 1; } super.update(dt, hm); }
  *life(hm) {
    if (hm.out) { this.hidden = true; yield* this.away(hm); }
    for (;;) {
      if (hm.time >= hm.bedAt) { yield* this.goBed(hm); continue; }
      if (hm.time >= 1380 && hm.time < 1408 && !hm.walked) { yield* this.walkies(hm); continue; }
      if (hm.missed) { yield* this.missing(hm, hm.missed); hm.missed = null; }
      if (hm.sentMsg === 1) { yield* this.sorry(hm); continue; }
      if (hm.time < 1380 && !hm.dark) { yield* this.sit(hm.desk); yield* this.work(hm); } else { yield* this.sit(hm.couch); yield* this.phone(hm); }
    }
  }
  need(hm) { return hm.time >= hm.bedAt || (hm.time >= 1380 && hm.time < 1408 && !hm.walked) || hm.missed || hm.sentMsg === 1; }
  // 轉椅子
  *spin(to, T, g = 'spinsit') { const a0 = this.ang, d = wrapA(to - a0); for (let k = 0; k < 1;) { const dt = yield; this.seatStep(dt); k = Math.min(1, k + dt / T); this.ang = a0 + d * smooth(k); this.dir = angToDir(this.ang); this.feel('calm', g); } }
  // 加班：打字 → 伸懶腰（要轉過來了！）→ 看一圈 → 轉回去；第三次去泡咖啡
  *work(hm) {
    for (let n = 0; ; n++) {
      let t = 6.5 + Math.random() * 4, k = 0; while (t > 0) { const dt = yield; this.seatStep(dt); t -= dt; this.ang = angTurn(this.ang, -Math.PI / 2, dt * 5); this.dir = 'up'; this.eyeTo(0.42, 1.35); this.feel(Math.sin(hm.t * 0.5) > 0.4 ? 'think' : 'calm', 'type'); k -= dt; if (k <= 0) { k = 0.09 + Math.random() * 0.14; if (hm.room(hm.cat.y / TS).id === 'work') SFX.tone(2100 + Math.random() * 600, 0.015, { vol: 0.02, type: 'square' }); } if (this.need(hm)) { yield* this.rise(); return; } }
      this.talk(pick(['嗯～～～', '脖子好痠……', '還有三個 bug……', '小柴，再等一下喔。']), 1.5); yield* this.wait(1.25, dt => { this.seatStep(dt); this.feel('sleepy', 'stretchsit'); }); if (n % 3 === 2) { yield* this.rise(); yield* this.coffee(hm); return; }
      yield* this.spin(Math.PI / 2 * 0.99, 0.62); const s = Math.random() < 0.5 ? 1 : -1; yield* this.wait(2.9, (dt, r) => { this.seatStep(dt); this.eyeTo(0.55, 4.9); this.ang = Math.PI / 2 + s * Math.sin((2.9 - r) * 2.15) * 0.85; this.dir = angToDir(this.ang); this.feel(r > 1.4 ? 'calm' : 'smile', 'spinsit'); }); yield* this.spin(-Math.PI / 2, 0.6);
    }
  }
  *coffee(hm) { this.talk(pick(['去倒杯咖啡。', '好渴……']), 1.6); yield* this.go(2.55, 7.32); yield* this.turn(-Math.PI / 2); let q = 0; yield* this.wait(3.2, dt => { this.feel('sleepy', 'idle'); this.eyeTo(0.4, 1.6); q -= dt; if (q <= 0) { q = 0.4; SFX.noise(0.3, { vol: 0.035, freq: 700 }); } }); this.half = this.half0; this.range = this.range0; yield* this.turn(Math.PI / 2); yield* this.wait(2.4, () => this.feel('calm', 'drink')); }
  // 沙發上滑手機：狗派的人，一直在看貓咪影片
  *phone(hm) {
    let v = 1.6; for (;;) {
      let t = 7 + Math.random() * 3; while (t > 0) { const dt = yield; this.seatStep(dt); t -= dt; v -= dt; this.ang = angTurn(this.ang, Math.PI / 2, dt * 4); this.dir = 'down'; this.eyeTo(0.42, 2.4); this.feel(Math.sin(hm.t * 0.45) > 0.55 ? 'laugh' : 'smile', 'sofaphone'); if (v <= 0) { v = 3.4 + Math.random() * 2.4; CATV.say(pick(['orangeS', 'mew', 'trill']), { vol: 0.13, far: 1500, ch: 'phone' }); hm.vid = { t: 0, s: pick(['（手機）喵～', '（手機）喵嗚？', '（手機）咕嚕咕嚕……', '（手機）這隻橘貓又來了！']) }; } if (this.need(hm)) { yield* this.rise(); return; } const h = hm.cat.und; this.under = h && h.k === 'sofa' && !hm.dogN.friend ? (this.under || 0) + dt * (hm.cat.moving ? 1.6 : 0.8) : 0; if (this.under > 6 && (!hm.hideW || hm.hideW.cool <= 0)) { this.under = 0; yield* this.lookUnder(hm, h); return; } }
      this.talk(pick(['哈哈，這隻好笨。', '……好想養。', '小柴，你覺得呢？', '再看一支就好。']), 1.9); yield* this.wait(1.0, dt => { this.seatStep(dt); this.feel('laugh', 'sofa'); }); const s = Math.random() < 0.5 ? 1 : -1; yield* this.wait(2.7, (dt, r) => { this.seatStep(dt); this.eyeTo(0.54, 5.2); this.ang = Math.PI / 2 + s * Math.sin((2.7 - r) * 2.2) * 1.0; this.dir = angToDir(this.ang); this.feel('calm', 'sofa'); });
    }
  }
  // 帶小柴散步
  *walkies(hm) {
    hm.walked = true; const d = hm.dogN, g = hm.D.gate, q = hm.drw.find(q => q.id === 'l2'); if (this.at === hm.desk && this.sitK > 0.5 && q && q.open < 0.1) { q.set(hm, 1, { own: 1 }); this.talk('……再等等吧。', 2.2); yield* this.wait(2.4, dt => { this.seatStep(dt); this.ang = angTurn(this.ang, -Math.PI / 2 - 0.7, dt * 5); this.dir = angToDir(this.ang); this.eyeTo(0.3, 1.2); this.feel('tender', 'spinsit'); }); this.half = this.half0; this.range = this.range0; } else if (q && q.open < 0.1) { if (this.sitK > 0) yield* this.rise(); yield* this.go(q.fx, q.fz, 1); yield* this.turn(Math.atan2(q.z - q.fz, q.x - q.fx)); if (q.open < 0.1) q.set(hm, 1, { own: 1 }); this.talk('……再等等吧。', 2.2); yield* this.wait(2.3, () => { this.feel('tender', 'give'); this.half = 0.32; this.range = 1.3 * TS; }); this.half = this.half0; this.range = this.range0; } if (this.sitK > 0) yield* this.rise(); this.talk('小柴，散步囉！', 2); if (d.hidden) { d.begin((function* () { for (;;) yield; })(), 'lead'); yield* this.goOut(hm); yield* this.gone1(hm); return; } d.begin(d.ready(hm, g.x + 0.75, hm.L - 1.75), 'lead'); yield* this.go(g.x, hm.L - 1.0); for (let k = 0; k < 4 && d.moving; ) k += yield; yield* this.turn(Math.atan2(d.y - this.y, d.x - this.x)); yield* this.wait(1.7, () => this.feel('happy', 'leash')); SFX.tone(1900, 0.05, { vol: 0.1 });
    d.begin(d.out(hm, g.x + 0.4), 'lead'); yield* this.goOut(hm); yield* this.gone1(hm);
  }
  *gone1(hm) {
    hm.out = true; if (!hm.dark && !hm.run.flags.linBook) { hm.cam.on = true; hm.cam.t = 0; UI.toast('他們出門了！……客廳架子上的攝影機亮起紅燈', 3400); } else UI.toast('他們出門了，家裡沒有人！', 2600); if (!hm.robo.on) hm.robo.start(64); yield* this.away(hm);
  }
  *away(hm) {
    while (hm.time < hm.backAt) { const dt = yield; if (hm.rush > 0) { hm.rush -= dt; if (hm.rush <= 0) break; } } const d = hm.dogN, g = hm.D.gate, bad = hm.rushed; if (hm.robo.on) hm.robo.back(); d.begin(d.home(hm, g.x + 0.45), 'lead'); yield* this.comeIn(hm); hm.out = false; hm.walked = true; hm.cam.on = false;
    if (bad) { hm.rushed = 0; this.talk('是誰在我家？！', 2); this.setEmote('ex', 1.2); const p = hm.lastCam || [4 * TS, 9 * TS]; this.goSee(p[0], p[1], 1.5); yield; return; } this.talk('回來囉。小柴，先喝水。', 2); yield* this.wait(1.2);
  }
  // 傳了奇怪的訊息給主管
  *sorry(hm) { hm.sentMsg = 2; this.talk('主管？……「喵喵喵」？！', 2.2); this.setEmote('ex', 1.4); SFX.play('ex'); yield* this.wait(0.8, () => this.feel('shock', 'phone')); if (this.sitK > 0 && this.at !== hm.desk) yield* this.rise(); yield* this.sit(hm.desk); this.talk('不是我！是……是狗打的！', 2.4); yield* this.wait(7.5, dt => { this.seatStep(dt); this.ang = angTurn(this.ang, -Math.PI / 2, dt * 5); this.eyeTo(0.36, 1.2); this.feel('worry', 'type'); }); }
  // 睡前看一下書（《第一次養貓就上手》），再睡
  *goBed(hm) { if (this.sitK > 0) yield* this.rise(); this.talk('睡覺了，小柴。', 1.8); yield* this.go(hm.bed.fx, hm.bed.fz); hm.lampOn = 1; SFX.play('light'); yield* this.turn(-Math.PI / 2); this.at = hm.bed; this.wantSit = true; while (!this.seatStep(yield)) this.feel('sleepy', 'bedup'); yield* this.wait(9, dt => { this.feel(Math.sin(hm.t * 0.7) > 0 ? 'smile' : 'tender', 'bedread'); this.ang = Math.PI / 2; this.eyeTo(0.4, 1.4); }); this.talk('……要先準備貓砂盆啊。', 2); yield* this.wait(1.6, () => this.feel('think', 'bedread')); this.half = this.half0; this.range = this.range0; yield* this.sleep(hm); }
  *phoneCall(hm) { this.talk('嗯？電話？……喂？', 1.8); yield* this.wait(1.4, () => this.feel('doubt', 'phone')); this.talk('美玲花坊？不好意思，它又自己打的……', 2.6); yield* this.wait(3.4, () => { this.feel('shy', 'phone'); this.eyeTo(0.3, 1.4); }); this.half = this.half0; this.range = this.range0; }
  *lightsOn(hm) { this.talk('欸？燈怎麼關了？', 1.8); if (this.sitK > 0) yield* this.rise(); yield* this.go(4.82, 6.62); yield* this.turn(-1.2); yield* this.wait(0.6, () => this.feel('doubt', 'raise')); hm.dimT = 0; SFX.play('light'); this.talk('音箱是不是壞掉了……', 1.8); yield* this.wait(1.2); }
  act(g) { this.path = []; this.state = 'live'; this.lookAng = undefined; this.script = g; g.next(); }
  hearHome(x, y, r, src, hm) {
    if (this.gone || !this.active() || this.state === 'alert') return; if (this.peek) { this.hear(x, y, hm); return; } if (hm.sleeping && this.sitK > 0.4) { if (src !== 'cat' || r >= 2.6) this.wakeUp = [x, y]; return; }
    const ear = this.at === hm.desk && this.sitK > 0.5, same = hm.room(y / TS) === hm.room(this.y / TS); if (ear && (src === 'cat' || (src !== 'dog' && !same && r < 8.5))) return;   // 戴著耳機
    if (this.sitK > 0.5 && src === 'cat') { this.setEmote('q', 0.9); SFX.play('q'); this.hearN = (this.hearN || 0) + 1; if (this.hearN % 3 === 0) this.goSee(x, y, 1.1); return; }
    if (!/live|investigate|look/.test(this.state)) return; if (src === 'toy') { this.talk(pick(['小柴，小聲一點。', '小柴～很晚了喔。']), 1.6); return; } if (src === 'dog') { this.talk('小柴？怎麼了？', 1.8); if (this.at === hm.couch && this.sitK > 0.5 && hm.cat.und && hm.cat.und.k === 'sofa') { this.under = 9; if (hm.hideW) hm.hideW.cool = 0; return; } this.goSee(x, y, 1.2); return; }
    const f = src === 'obj' && hm.lastPush && hm.falls.find(q => q.o === hm.lastPush.o); if (f) { this.setEmote('ex', 1); const me = this; this.act((function* () { if (me.sitK > 0) yield* me.rise(); yield* me.tidy(hm, f); })()); return; } this.goSee(x, y, 1.15);
  }
}

// 巷子裡的林先生還要走幾秒才到家
function linLeft(L) { if (L.state !== 'route' && L.state !== 'gohome') return 4; let d = 0, x = L.x, y = L.y; for (const p of L.path.concat(L.state === 'route' ? L.route.slice(L.ri + 1) : [])) { d += Math.hypot(p[0] - x, p[1] - y); x = p[0]; y = p[1]; } return d / (L.baseSpeed || 26); }
{ const un = NightScene.prototype.updateNPCs; NightScene.prototype.updateNPCs = function (dt) { if (this.dogOut > 0 && !this.zone) { this.dogOut -= dt; if (this.dogOut <= 0 && this.dog.state === 'gone') { const d = this.dog; d.state = 'home'; d.emote = 'q'; d.emoteT = 1.1; SFX.play('door'); if (Cam.visible(d.x, d.y, 20)) UI.toast('叩啦！小柴也跟著鑽出來了', 2200); } } return un.call(this, dt); }; }

HOMES.lin = {
  id: 'lin', owner: 'lin', who: '林先生', name: '林先生的家', first: '林先生家的門上有一扇狗門，小柴進出用的……貓也鑽得進去！', hint: '林先生家的門上也有一扇小門，是小柴進出用的……', hintIf: run => !!(run.homes && ((run.homes.wang || {}).n > 0)) && !((run.homes.lin || {}).n > 0), W: 8.4, L: 15.6, slow: 0.36, backLine: '叮鈴……是小柴的鈴鐺！他們回來了，快躲起來！',
  hello: hm => hm.out ? (hm.cam.on ? '他帶小柴去散步了，家裡沒人！……不過架子上的寵物攝影機正在看' : '他帶小柴去散步了，家裡沒有人！') : hm.sleeping ? (hm.dogN.hidden ? '林先生睡著了。小聲一點……' : '林先生睡著了，小柴也是。小心牠的鼻子') : hm.dogN.friend ? '小柴今晚是你的朋友。林先生還不是' : hm.time < 1380 ? (hm.dark ? '停電了！林先生沒辦法加班，坐在沙發上滑手機' : '林先生戴著耳機在加班。他伸懶腰的時候，就是要轉過來了') : hm.dogN.hidden ? '林先生在沙發上滑手機，看得笑呵呵的' : '林先生在沙發上滑手機。小柴剛散步回來，鼻子特別靈',
  alley: { x: 12.5, z: 12.45, dz: 12, out: [12.5, 12.75] }, gate: { x: 5.4, z: 15.12 }, bowl: { x: 0.52, z: 9.75 },
  shots: { live: { x: 6.2, z0: 8.4 }, work: { x: 4.6, z0: 4.4 } }, panel: ['#4a5a78', '#33405c', '#1c2438'],
  rooms: [{ id: 'work', name: '書房', z0: 0, z1: 6 }, { id: 'live', name: '客廳', z0: 6, z1: 15.6 }], walls: [{ z: 6, d0: 3.5, d1: 4.7 }],
  stuff: hm => [
    // 客廳、廚房
    { id: 'counter', model: { k: 'lcounter', x: 2.1, z: 6.47 }, name: '流理台', x0: 0.95, z0: 6.1, x1: 3.25, z1: 6.84, y0: 0, y1: 0.97, top: 1 },
    { id: 'fridge', model: { k: 'lfridge', x: 0.52, z: 6.5 }, name: '冰箱', x0: 0.12, z0: 6.1, x1: 0.92, z1: 6.9, y0: 0, y1: 2.13, top: 1 },
    { id: 'bin', model: { k: 'foodbin', x: 0.4, z: 7.95 }, name: '飼料桶', x0: 0.14, z0: 7.64, x1: 0.66, z1: 8.26, y0: 0, y1: 0.5, top: 1 },
    { id: 'island', model: { k: 'island', x: 2.05, z: 8.95 }, name: '中島', x0: 1.05, z0: 8.6, x1: 3.05, z1: 9.3, y0: 0, y1: 1.0, top: 1 },
    { id: 'stoolA', model: { k: 'bstool', x: 1.55, z: 9.72 }, name: '高腳椅', x0: 1.34, z0: 9.52, x1: 1.76, z1: 9.92, y0: 0, y1: 0.73, top: 1, vis: [] },
    { id: 'stoolB', model: { k: 'bstool', x: 2.55, z: 9.72 }, name: '高腳椅', x0: 2.34, z0: 9.52, x1: 2.76, z1: 9.92, y0: 0, y1: 0.73, top: 1, vis: [] },
    { id: 'side', model: { k: 'sideb', x: 6.62, z: 6.38 }, name: '矮櫃', x0: 5.2, z0: 6.12, x1: 8.04, z1: 6.64, y0: 0, y1: 0.62, top: 1 },
    { id: 'shelfA', name: '層板', soft: 1, wz: 6, x0: 4.95, z0: 6.1, x1: 6.15, z1: 6.42, y0: 1.34, y1: 1.42, top: 1 },
    { id: 'shelfB', name: '層板', soft: 1, wz: 6, x0: 6.3, z0: 6.1, x1: 8.14, z1: 6.42, y0: 1.87, y1: 1.95, top: 1 },
    { id: 'sofa', model: { k: 'lsofa', x: 2.35, z: 11.7 }, name: '沙發', x0: 1.11, z0: 11.12, x1: 3.59, z1: 12.28, y0: 0.47, y1: 0.68, top: 1, plat: { x0: 1.38, x1: 3.32, z0: 11.46, z1: 12.24 }, vis: [[1.11, 0.47, 11.12, 3.59, 0.68, 12.28], [1.11, 0.47, 11.12, 3.59, 1.26, 11.42], [1.11, 0.47, 11.12, 1.33, 0.93, 12.24], [3.37, 0.47, 11.12, 3.59, 0.93, 12.24]], legs: [[1.29, 11.34, 0.06, 0.06], [3.41, 11.34, 0.06, 0.06], [1.29, 12.14, 0.06, 0.06], [3.41, 12.14, 0.06, 0.06]], hide: { cz: 11.86, back: 1.35, spots: [1.8, 2.9], tip: '沙發底下！人看不到你……可是小柴聞得到' } },
    { id: 'tea', model: { k: 'lctable', x: 2.35, z: 13.6 }, name: '茶几', x0: 1.55, z0: 13.16, x1: 3.15, z1: 14.04, y0: 0.5, y1: 0.6, top: 1, legs: [[1.69, 13.27, 0.05, 0.05], [3.01, 13.27, 0.05, 0.05], [1.69, 13.93, 0.05, 0.05], [3.01, 13.93, 0.05, 0.05]], hide: { cz: 13.6, back: 1.24, spots: [1.95, 2.75] } },
    { id: 'shoes', model: { k: 'shoecab', x: 0.37, z: 14.3 }, name: '鞋櫃', x0: 0.12, z0: 13.6, x1: 0.62, z1: 15.0, y0: 0, y1: 0.95, top: 1 },
    { id: 'mons', model: { k: 'monstera', x: 7.6, z: 14.3 }, name: '龜背芋', x0: 7.3, z0: 14.0, x1: 7.9, z1: 14.6, y0: 0, y1: 1.5, vis: [[7.35, 0, 14.05, 7.85, 0.55, 14.5]] },
    { id: 'lamp', model: { k: 'triplamp', x: 0.62, z: 11.4 }, name: '立燈', x0: 0.42, z0: 11.23, x1: 0.82, z1: 11.57, y0: 0, y1: 1.65, vis: [] },
    { id: 'dock', model: { k: 'rdock', x: 7.75, z: 7.85 }, name: '充電座', soft: 1, x0: 7.53, z0: 7.74, x1: 7.97, z1: 7.92, y0: 0, y1: 0.44, vis: [] },
    // 書房、臥室
    { id: 'desk', model: { k: 'desk', x: 2.0, z: 0.64 }, name: '書桌', x0: 0.7, z0: 0.22, x1: 3.3, z1: 1.04, y0: 0, y1: 0.95, top: 1 },
    { id: 'mon', model: { k: 'monitor2', x: 1.95, y: 0.95, z: 0.56 }, name: '螢幕', soft: 1, x0: 0.9, z0: 0.34, x1: 3.0, z1: 0.46, y0: 0.95, y1: 1.9, stand: [0.92, 0.28, 2.98, 0.5, 0.9, 1.9] },
    { id: 'chair', name: '椅子', x0: 1.66, z0: 1.3, x1: 2.34, z1: 1.96, y0: 0, y1: 0.55, top: 1, vis: [[1.72, 0.55, 1.8, 2.28, 1.28, 1.92]] },
    { id: 'books', model: { k: 'bookcase', x: 4.35, z: 0.34 }, name: '書架', x0: 3.72, z0: 0.12, x1: 4.98, z1: 0.56, y0: 0, y1: 2.3, top: 1, plat: { x0: 3.78, x1: 4.92, z0: 0.14, z1: 0.54 } },
    { id: 'rod', name: '窗簾桿', soft: 1, rail: 2, x0: 5.12, z0: 0.08, x1: 8.02, z1: 0.38, y0: 2.54, y1: 2.6, top: 1, vis: [], railTip: '站在窗簾桿上！慢慢走沒有聲音，用跑的環子會喀啦喀啦響' },
    { id: 'bed', model: { k: 'lbed', x: 6.62, z: 2.5 }, name: '床', x0: 5.1, z0: 1.48, x1: 8.25, z1: 3.52, y0: 0, y1: 0.63, top: 1, plat: { x0: 5.15, x1: 7.95, z0: 1.52, z1: 3.5 }, vis: [[5.1, 0, 1.48, 8.15, 0.63, 3.52], [8.1, 0, 1.48, 8.3, 1.2, 3.52]] },
    { id: 'night', model: { k: 'nstand', x: 7.9, z: 4.1 }, name: '床頭櫃', x0: 7.6, z0: 3.8, x1: 8.2, z1: 4.4, y0: 0, y1: 0.72 },
    { id: 'carton', model: { k: 'carton', x: 5.42, z: 4.86 }, name: '紙箱', x0: 5.04, z0: 4.54, x1: 5.8, z1: 5.18, y0: 0, y1: 0.5, vis: [[5.04, 0, 4.54, 5.8, 0.46, 5.18]] },
  ],
  flowers: hm => [
    { id: 'desk', on: 'desk', t: 'chamomile', x: 3.12, z: 0.5, h: 0.95, vase: 'mug', sx: 3.0, sz: 1.8 }, { id: 'night', on: 'night', t: 'lavender', x: 8.04, z: 4.2, h: 0.72, vase: 'glass', sx: 7.3, sz: 4.9 }, { id: 'island', on: 'island', t: 'tulip', x: 1.5, z: 8.86, h: 1.0, vase: 'glass', sx: 1.9, sz: 7.7 },
    { id: 'side', on: 'side', t: 'sunflower', x: 6.4, z: 6.36, h: 0.62, vase: 'white', sx: 6.4, sz: 7.2 }, { id: 'shelf', on: 'shelfB', t: 'catflower', x: 6.5, z: 6.26, h: 1.95, vase: 'pot', sx: 6.6, sz: 7.2 },
    { id: 'top', on: 'books', t: 'flytrap', x: 3.98, z: 0.34, h: 2.3, vase: 'pot', sx: 4.3, sz: 1.5, fresh: 1.35 },
  ],
  toys: hm => [
    { id: 'treat', on: 'island', x: 2.32, z: 8.9, h: 1.0, reach: 0.4, word: '嘩啦！', r: 7, art: 'treat', treat: 1, say: '餅乾罐怎麼倒了？小柴！' }, { id: 'cup', on: 'counter', x: 1.72, z: 6.6, h: 0.97, reach: 0.4, word: '匡啷！', r: 8, art: 'mugn' }, { id: 'fig', on: 'desk', x: 0.92, z: 0.66, h: 0.95, reach: 0.4, word: '叩！', r: 6, art: 'fig', snd: 'soft', say: '我的公仔！' },
    { id: 'pad', on: 'tea', x: 2.38, z: 13.74, h: 0.6, reach: 0.4, word: '叩！', r: 5.5, art: 'remote2', snd: 'soft' }, { id: 'cupw', on: 'shelfA', x: 5.55, z: 6.26, h: 1.42, reach: 0.4, word: '鏗鏘！', r: 9, snd: 'metal', art: 'cupw', say: '小柴的冠軍獎盃！' },
  ],
  topTip: ['書櫃最上面有一盆……捕蠅草？窗戶旁邊的窗簾爬得上去', '書櫃最上面有一盆捕蠅草，牠的燈有一條電線垂到書桌上……'],
  flee: [[2.35, 12.9], [4.2, 4.6]],
  cloths: hm => [{ id: 'cl', pat: 'linen', x0: 5.22, x1: 5.74, y0: 0.07, y1: 2.5, z: 0.25, n: 4, amp: 0.05, top: 'rod' }, { id: 'cr', pat: 'linen', x0: 7.34, x1: 7.9, y0: 0.07, y1: 2.5, z: 0.25, n: 4, amp: 0.05, ph: 2.4, top: 'rod' }],
  drawers: hm => { const D = { furn: 'desk', g: 'desk', x: 1.0, z: 1.035, hw: 0.245, lx: -1.0, tex: ['desk', 160, 210, 157], col: '#e4e8ea', fx: 1.0, fz: 2.0 }, B = { furn: 'bed', z: 3.516, y: 0.22, ly: 0.22, hw: 0.475, hh: 0.155, tex: ['lbed', 140, 214, 423], col: '#c99a63', L: 0.42, fill: 0.1, kz: 0.03 }; return [
    Object.assign({ id: 'l1', y: 0.735, ly: 0.735, hh: 0.115, art: 'cables', L: 0.24 }, D), Object.assign({ id: 'l2', y: 0.49, ly: 0.49, hh: 0.115, art: 'collar', sec: 'collar', L: 0.31 }, D), Object.assign({ id: 'l3', y: 0.19, ly: 0.19, hh: 0.165, art: 'socks', L: 0.38 }, D),
    { id: 'l4', furn: 'night', g: 'n', x: 7.9, y: 0.51, z: 4.41, hw: 0.24, hh: 0.1, lx: 0, ly: 0.51, tex: ['nstand', 180, 56, 230], col: '#a56a44', art: 'laser', gift: 'laser', L: 0.28, fx: 7.3, fz: 5.2 },
    Object.assign({ id: 'l5', g: 'b1', x: 5.61, lx: -1.01, art: 'socks', big: 1, fx: 6.2, fz: 4.4 }, B), Object.assign({ id: 'l6', g: 'b2', x: 6.62, lx: 0, art: 'treats', fx: 6.2, fz: 4.5 }, B, { L: 0.36 }),
  ]; },
  quilts: hm => [{ id: 'q', on: 'bed', x0: 5.12, x1: 7.3, z0: 1.48, z1: 3.5, h: 0.63, off: [6.62, 2.5], k: h => (quiltOn(h, h.quilts[0]) ? 'lquiltb' : 'lquilt'), tex: [150, 234, 162], who: h => h.lin.at === h.bed && h.lin.sitK > 0.5, body: [5.72, 2.6, 8.0, 3.4], feet: [5.48, 3.02], mem: { id: 'rabbit', x: 6.5, z: 1.94 }, drop: { x: 6.42, z: 4.12, h: 0, art: 'rabbit', say: '他翻了個身……有東西從棉被裡掉到地上了' }, doors: [{ x: 7.36, z: 2.0, dx: -1, dz: 0 }, { x: 7.36, z: 2.9, dx: -1, dz: 0, free: h => !quiltOn(h, h.quilts[0]) }, { x: 5.18, z: 2.05, dx: 1, dz: 0 }, { x: 6.1, z: 3.46, dx: 0, dz: -1, free: h => !quiltOn(h, h.quilts[0]) }] }],
  secrets: hm => [
    { id: 'collar', title: '還沒拆的項圈', text: ['抽屜裡，有一個還沒拆封的貓項圈。', '收據是三年前的。', '名牌上面，什麼都還沒刻。'], draw: (g, w, h, t) => hmCardCollar(g, w, h, t), again: '項圈還是沒有拆。名牌還是空白的。' },
    { id: 'rabbit', title: '縫過三次的兔子', text: ['耳朵縫過三次的布偶兔子。', '小柴早就不玩了。', '是他自己，要抱著才睡得著。'], draw: (g, w, h, t) => hmCardRabbit(g, w, h, t) },
  ],
  // 出門散步以後：書桌的抽屜他忘了關
  after(hm) { if (hm.walked || hm.out) { const d = hm.drw.find(d => d.id === 'l2'); if (d) { d.open = d.want = 1; d.own = 1; } } },
  mems: hm => [
    { id: 'books', x: 4.72, z: 0.72, h: 0.5, reach: 0.65, r: 0.72, title: '藏在後面的書', text: ['《狗狗訓練》的後面，藏著一本', '《第一次養貓就上手》，', '裡面貼滿了便利貼。'], draw: (g, w, h, t) => hmCardBooks(g, w, h, t) },
    { id: 'web', x: 2.62, z: 0.82, h: 0.95, reach: 0.35, r: 0.62, need: () => !(hm.lin.at === hm.desk && hm.lin.sitK > 0.2), title: '沒關掉的網頁', text: ['是收容所的領養網頁。', '同一隻貓的照片，', '他已經看過三十七次了。'], draw: (g, w, h, t) => hmCardWeb(g, w, h, t) },
    { id: 'kid', x: 7.62, z: 4.08, h: 0.72, r: 0.85, title: '小時候的照片', text: ['手臂包著紗布的小男孩。', '照片背面寫著：', '「不是牠的錯，是我先拉牠的尾巴。」'], draw: (g, w, h, t) => hmCardKid(g, w, h, t) },
  ],
  init(hm) {
    hm.desk = { x: 2.0, z: 1.52, fx: 2.0, fz: 2.32, eye: 1.42, ez: 1.42, h: 0.55, sit: 0.364, ang: -Math.PI / 2, fz2: 1.5 }; hm.couch = { x: 2.35, z: 11.96, fx: 2.35, fz: 12.7, eye: 1.45, ez: 12.01, h: 0.68, ang: Math.PI / 2 }; hm.bed = { x: 6.62, z: 2.95, fx: 6.2, fz: 4.0, eye: 1.45, ez: 2.85, h: 0.66, sit: 0.36, fz2: 2.98, lie: 1 };
    hm.bedAt = 1470; hm.backAt = 1420; hm.lampOn = 0; hm.dark = hm.event === 'outage'; hm.vid = null; const t = hm.time, sc = hm.sc, yd = sc.dog, AL = sc.lin, lw = !!sc.linWalked; hm.walked = lw || t >= 1380; hm.out = lw ? !!(AL && !AL.hidden && AL.state !== 'inside') : t >= 1380 && t < 1420; if (hm.out && lw) hm.backAt = clamp(t + linLeft(AL) * MIN_PER_SEC, t + 4, 1505); const yard = !hm.out && yd && yd.state !== 'gone' && yd.state !== 'walk'; sc.dogOut = 0;   // 小柴現在在院子裡睡覺的話，過一下才會鑽進來
    const d = hm.dogN = new HomeDog(hm, { x: 4.35, z: 3.55 }), r = hm.robo = new RoboVac(hm, { x: 7.75, z: 8.12 }), cam = hm.cam = new HomeCam(hm, { x: 7.92, z: 6.26, h: 1.95, a: Math.PI / 2 + 0.28, sw: 0.72 }); hm.pets.push(d, r); hm.eyes.push(cam);
    if (!hm.dark) hm.voice = new HomeSpeaker(hm, { x: 7.2, z: 6.42, h: 0.62, cmds: LIN_CMDS }); hm.squeaks = [{ x: 4.2, z: 10.4, k: 'duck' }, { x: 5.9, z: 12.4, k: 'bone' }, { x: 3.0, z: 4.6, k: 'ball' }];
    const w = hm.lin = new LinAtHome(hm); hm.folk.push(w); hm.chairA = -Math.PI / 2;
    if (hm.out) { w.hidden = true; w.x = 5.4 * TS; w.y = (hm.L + 1.7) * TS; d.hidden = true; d.x = w.x; d.y = w.y; d.begin((function* () { for (;;) yield; })(), 'lead'); if (!hm.dark && !hm.run.flags.linBook) cam.on = true; r.start(60); } else if (t >= hm.bedAt) { w.at = hm.bed; w.sitK = 1; w.wantSit = true; w.x = hm.bed.fx * TS; w.y = hm.bed.fz * TS; hm.sleeping = true; w.script = w.sleep(hm); w.script.next(); } else { const s = t < 1380 && !hm.dark ? hm.desk : hm.couch; w.at = s; w.sitK = 1; w.wantSit = true; w.x = s.fx * TS; w.y = s.fz * TS; w.ang = s.ang; if (t >= 1420) { d.keen = 1.35; d.keenT = 20; } } if (yard) { d.hidden = true; d.x = hm.D.gate.x * TS; d.y = (hm.L + 1.5) * TS; d.begin(d.arrive(hm, 8 + Math.random() * 7), 'lead'); }
  },
  tick(hm, dt) {
    const c = hm.cat, w = hm.lin, d = hm.dogN; if (hm.vid) { hm.vid.t += dt; if (hm.vid.t > 2) hm.vid = null; } if (w.at === hm.desk && w.sitK > 0.5) hm.chairA = w.ang; else hm.chairA = angTurn(hm.chairA, -Math.PI / 2 + 0.5, dt * 1.5);
    linLump(hm, dt);
    // 踩到會叫的玩具
    for (const o of hm.squeaks) { if (o.cool > 0) o.cool -= dt; if (!c.top && !c.jump && !hm.ride && c.moving && !(o.cool > 0) && Math.hypot(c.x / TS - o.x, c.y / TS - o.z) < 0.24) hmStepToy(hm, o, 0); }
    if (hm.typeT > 0) { hm.typeT -= dt; if (hm.typeT <= 0) { [1318, 1568].forEach((f, i) => SFX.tone(f, 0.12, { delay: i * 0.13, vol: 0.11, type: 'sine' })); if (!w.gone && !hm.sleeping) hm.sentMsg = 1; } }
    if (hm.nap) { hm.nap.t += dt; const N = hm.nap; if (N.t > 1.2 && Math.random() < dt * 0.9) hm.fx.hearts(c.x, c.y - 8, 1); if (N.t > 0.5) CATV.hum(0.28); if (!hm.doll) { hm.nap = null; } else if (N.t > 5 && !N.done) { N.done = 1; hm.napped = 1; hm.stats.dognap = (hm.stats.dognap || 0) + 1; hm.run.cans += 2; addBond(hm.run, 'lin', 1); UI.toast(w.gone || hm.sleeping ? '跟小柴擠在一起，好暖。罐罐 +2' : '（喀嚓）林先生偷偷拍了一張照片。罐罐 +2', 3200); if (!w.gone && !hm.sleeping) { SFX.noise(0.03, { vol: 0.2, freq: 4200 }); setTimeout(() => SFX.noise(0.04, { vol: 0.16, freq: 2600 }), 80); } } }
  },
  onNoise(hm, x, y, r, src) { if (src === 'obj' && r >= 6 && hm.voice && hm.voice.cool <= 0 && hm.room(y / TS).id === 'live') { hm.voice.cool = 9; setTimeout(() => { if (homeLive() === hm) hm.voice.say('聽到奇怪的聲音。需要幫您報警嗎？', 3, '#ffb0a0'); }, 900); } },
  onTake(hm, f) { hm.missed = f; if (f.id === 'top') hsTook(hm, f); },
  onCrash(hm, f) { const d = hm.dogN; if (f.o.treat && !d.hidden && d.mode !== 'lead') { d.begin(d.eat(hm, f.x, f.z), 'eat'); UI.toast('餅乾撒了一地！小柴忙著吃，不會理你', 2800); } },
  camCaught(hm, cam) { hm.lastCam = [hm.cat.x, hm.cat.y]; hm.rush = 5.5; hm.rushed = 1; SFX.play('ex'); vibrate([60, 40, 60]); if (hm.voice) hm.voice.say('（林先生）小柴？……等等，那不是小柴！', 3.6, '#ffb0a0'); UI.toast('被寵物攝影機拍到了！他要衝回來了', 3200); },
  bumps: hm => [[1.0, 0.72, 1.24, 0.9, 5]].concat(hm.lin.at === hm.bed && hm.lin.sitK > 0.3 ? [[5.5, 2.55, 7.95, 3.45, 0.63]] : []).concat(hm.lin.at === hm.couch && hm.lin.sitK > 0.3 ? [[2.02, 11.35, 2.68, 12.28, 0.68]] : []).concat(hm.lin.at === hm.desk && hm.lin.sitK > 0.3 ? [[1.6, 1.25, 2.4, 2.0, 0.55]] : []).concat([[2.35, 8.62, 3.0, 9.05, 1.0], [2.65, 6.15, 3.2, 6.6, 0.97], [2.35, 6.15, 2.65, 6.5, 0.97], [7.0, 6.2, 7.4, 6.6, 0.62], [7.78, 6.1, 8.06, 6.42, 1.95], [7.72, 3.85, 8.16, 4.1, 0.72]]),
  spots(hm) {
    const L = [], c = hm.cat, r = hm.robo, d = hm.dogN, w = hm.lin; if (!hm.ride && !hm.mount && !r.oc && r.rest <= 0) L.push({ kind: 'ride', label: '坐上去', x: r.x, z: r.z, h: 0, r: 0.8 }); if (hm.voice && hm.voice.cool <= 0) L.push({ kind: 'speak', label: '喵一聲', x: hm.voice.x, z: hm.voice.z, h: 0.62, reach: 0.66, r: 0.82 });
    if (!hm.cam.turned) L.push({ kind: 'cam', label: '轉過去', x: 7.92, z: 6.26, h: 1.95, reach: 0.4, r: 0.75 }); if (!hm.typed && !(w.at === hm.desk && w.sitK > 0.2)) L.push({ kind: 'keys', label: '踩鍵盤', x: 1.9, z: 0.82, h: 0.95, reach: 0.3, r: 0.5 }); { const f = hm.flowers.find(f => f.id === 'top'); if (f && f.avail && f.on === 'books' && !hm.fallF) L.push({ kind: 'wire', label: '扯電線', x: 3.2, z: 0.84, h: 0.95, reach: 0.4, r: 0.8 }); } if (d.mode === 'nosey' && !d.bopped && c.und) L.push({ kind: 'bop', label: '拍鼻子', x: d.x / TS, z: d.y / TS, h: 0, r: 1.7, low: 1 });
    if (d.friend && !d.hidden && d.state === 'sleep' && !hm.napped) L.push({ kind: 'nap', label: '一起睡', x: d.x / TS - 0.62, z: d.y / TS + 0.42, h: 0, r: 0.75 }); if (!hm.doll) for (const o of hm.squeaks) if (d.mode !== 'toy') L.push({ kind: 'squeak', label: '踩玩具', x: o.x, z: o.z, h: 0, r: 0.5, o }); L.push({ kind: 'box', label: '鑽進紙箱', x: 5.42, z: 5.06, h: 0, r: 0.85, px: 5.42, pz: 4.86, ph: 0.27 });
    if (hm.mems.every(m => hm.S.mem[m.id]) && !hm.S.gift && c.carry.length) L.push({ kind: 'offer', label: '放一朵花', x: 4.72, z: 0.75, h: 0.5, reach: 0.65, r: 0.9 }); return L;
  },
  use(hm, k, o) {
    const c = hm.cat, d = hm.dogN; if (k === 'ride') { hm.rideOn(hm.robo); hm.stats.rides = (hm.stats.rides || 0) + 1; return; } if (k === 'speak') { hm.voice.meow(); return; } if (k === 'bop') { d.bop(hm); return; } if (k === 'squeak') { hmStepToy(hm, o.o, 1); return; }
    if (k === 'cam') { hm.cam.turned = true; hm.cam.on = false; c.play = { n: 'reach', o: { ay: 9, cam: 0 }, k: 1.7, psi: 0.3 }; hm.pawT = 0.4; SFX.tone(420, 0.12, { to: 300, vol: 0.12, type: 'triangle' }); UI.toast('把攝影機轉去看牆壁了', 2200); hm.stats.camTurn = (hm.stats.camTurn || 0) + 1; return; }
    if (k === 'keys') { hm.typed = 1; hm.typeT = 3.4; c.play = { n: 'knead', k: 2 }; hm.pawT = 1.4; for (let i = 0; i < 9; i++) SFX.tone(1900 + Math.random() * 700, 0.02, { delay: i * 0.13, vol: 0.05, type: 'square' }); hm.msg = 1; UI.toast('傳出去了：「ㄇㄧㄠㄇㄧㄠㄇㄧㄠㄇㄧㄠ」', 2800); return; }
    if (k === 'wire') { hm.pawT = 0.8; c.dir = 'right'; c.play = { n: 'rear', k: 2.2, psi: 0.3, o: { ay: 26, by: 21, cam: 0 } }; clawSfx(hm); hsKnockTop(hm, [[0, 3.98, 2.3, 0.34], [0.45, 3.72, 2.34, 0.42], [1, 3.51, 0, 0.98]], '我的捕蠅草！'); return; }
    if (k === 'nap') { const s = { x: d.x / TS - 0.6, z: d.y / TS + 0.36, h: 0 }; hm.nap = { t: 0 }; hm.lieDown(s, 'sleep'); return; }
    if (k === 'box') { hm.lieDown({ x: o.px, z: o.pz, h: o.ph, box: 'carton' }, 'box'); return; }
    if (k === 'offer') { const f = c.carry.pop(); hm.S.gift = 1; hm.S.giftT = f.t; hm.S.giftN = hm.run.nightIdx || 0; SFX.play('heart'); hm.fx.hearts(o.x * TS, o.z * TS, 6); addBond(hm.run, 'lin', 3); UI.toast(`把${FLOWERS[f.t].name}放在那本書上面。明天早上，林先生會看到的`, 3600); }
  },
  saveTop(hm, n, f) { hsSave(hm, n, f, { x: 2.74, z: 0.74, h: 0.95, on: 'desk', vase: 'mug', sx: 2.8, sz: 1.9 }, '還好，根沒有斷……先放桌上。'); },
  // 鑽出去的時候：巷子裡的林先生、小柴要跟屋子裡的一樣
  exit(hm, sc) {
    const L = sc.lin, d = sc.dog, q = hm.dogN, lw = !!sc.linWalked; if (!L || !d) return; if (hm.walked) sc.linWalked = true;
    if (hm.out && (hm.lin.hidden || hm.lin.y > hm.L * TS)) { if (!lw) { const b = hm.rushed || sc.time > hm.backAt - 8, i = b ? 4 : 3; L.returnInside = false; L.appearAt([L.route[3][0], (b ? 24 : 28) * TS]); L.state = 'route'; L.ri = i; L.goTo([L.route[i]], L.baseSpeed); d.state = 'walk'; d.x = L.x + 9; d.y = L.y; } return; }
    if (hm.walked && !L.hidden) { L.path = []; L.returnInside = false; L.state = 'inside'; L.hidden = true; } if (q.hidden) return; d.state = 'gone'; d.moving = false; d.x = 12.95 * TS; d.y = 12.75 * TS; if (q.state !== 'sleep' && !hm.sc.nab) sc.dogOut = 2.2 + Math.random();
  },
  *thanks(S, H) {
    const run = S.run, fl = FLOWERS[H.giftT] ? FLOWERS[H.giftT].name : '花'; UI.banner('書上的花'); yield wait(1.1); const w = S.customer('lin'); yield S.walkIn(w, COUNTER_SPOT2);
    yield* S.talk(w, '林先生', [['美玲，問妳一件事……妳家花喵，晚上都在店裡嗎？'], [`今天早上，我書架上有一本……呃，「工作用」的書，上面放了一朵${fl}。`], ['小柴又不會插花。攝影機也只拍到掃地機器人自己在那邊轉。']]);
    S.cat.pose = 'meow'; S.fx.hearts(S.cat.x, S.cat.y - 10, 7); SFX.play('heart'); CATV.say('mew'); yield wait(1.0); S.cat.pose = null; yield* S.talk(w, '林先生', [['……養貓，會不會很難啊？'], ['沒有啦，我只是假設。假設而已。']]);
    run.flags.linBook = 1; run.cans += 20; addBond(run, 'lin', 2); UI.toast('林先生出門散步的時候，再也不開攝影機了　罐罐 +20', 4600); SFX.play('chime'); yield S.walkOut(w);
  },
  song: hm => hm.sleeping || hm.dark ? 'lull' : 'home',
};
// 踩到會叫的玩具：嗶啾！小柴會醒來找它玩
function hmStepToy(hm, o, on) { o.cool = 3; o.sq = 0.3; hmSqueak(); const c = hm.cat; if (on) { c.play = { n: 'reach', o: { ay: 2, cam: 0 }, k: 1.7, psi: o.x > c.x / TS ? 0.3 : Math.PI - 0.3 }; hm.pawT = 0.35; } hm.fx.text(o.x * TS, o.z * TS - 8, '嗶啾！', '#ffd25a'); hm.noise(o.x * TS, o.z * TS, 4.6 * TS, 'toy'); const d = hm.dogN; if (!d.hidden && d.mode !== 'lead' && d.mode !== 'nosey' && hmDist(d, { x: o.x * TS, y: o.z * TS }) < 8.5) { d.begin(d.toy(hm, o), 'toy'); if (!hm.tips.squeak) { hm.tips.squeak = 1; UI.toast('小柴醒了，牠只想玩玩具！趁牠玩的時候快走', 3000); } } }
// 對著音箱喵一聲：依序聽成不同的指令
const LIN_CMDS = [
  (hm, sp) => { sp.say('好的，為您關掉所有的燈。'); hm.dimT = 15; SFX.play('light'); const w = hm.lin; UI.toast('燈全關了！暗暗的，比較不容易被看到', 2600); if (!w.gone && !hm.sleeping && w.state === 'live' && !hm.dark) setTimeout(() => { if (homeLive() === hm && w.state === 'live' && !w.gone) w.act(w.lightsOn(hm)); }, 2200); },
  (hm, sp) => { sp.say('好的，播放「放鬆一下」。'); hm.musT = 18; UI.toast('音樂蓋過腳步聲了，跑步也不容易被聽到', 2600); },
  (hm, sp) => { sp.say('好的，現在開始打掃。'); hm.robo.start(46); const w = hm.lin; if (!w.gone && !hm.sleeping && w.state === 'live') w.talk('現在打掃？……隨便啦。', 1.8); },
  (hm, sp) => { sp.say('好的，正在撥打「美玲花坊」。'); [0, 0.5, 1.4, 1.9].forEach(d => SFX.tone(1400, 0.32, { delay: 0.6 + d, vol: 0.09, type: 'sine', vib: 20 })); const w = hm.lin; setTimeout(() => { if (homeLive() !== hm) return; if (!w.gone && !hm.sleeping && w.state === 'live') { const me = w; w.act((function* () { if (me.sitK > 0 && me.at === hm.desk) { } yield* me.phoneCall(hm); })()); } else sp.say('（美玲）喂？……花喵？是你嗎？', 3, '#ffc2d4'); }, 2400); },
  (hm, sp) => { sp.say('對不起，我聽不懂貓語。', 2.6); },
];
