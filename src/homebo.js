// ================= 阿伯的家 =================
// 老平房：北邊是和室，南邊是客廳。阿伯整晚都在外面巡他的花，家裡沒有人……可是手電筒會從窗戶照進來
//   ・他在前院走來走去，光從兩扇窗戶掃過地板；照到你，他就開門進來看
//   ・他繞到屋子後面的時候，和室的紙窗上看得到他的影子：這時候前面最安全
//   ・地板老了，有幾塊一踩就嘎吱叫；半夜十二點掛鐘敲十二下，那時候怎麼踩都沒關係
//   ・00:30 他進來坐一下，在藤椅上睡著：打呼打得正大聲的時候才走
//   ・在藤椅上睡一下會怎麼樣？……那是阿虎的位子
PEEKER.bo.shoeH = '藍白拖……是阿伯';
HM_TALK.bo = { miss: ['咦？花呢？', '這裡本來有一朵……'], missEnd: ['唉，老花眼囉……', '算了，花本來就會謝。'], drop: '哎唷，什麼東西掉下來？', turn: ['嗯……', '（翻身）'], hangBed: ['床底下……？'], hangSofa: ['底下有什麼？', '欸？椅子底下怎麼有尾巴？'], woke: ['……誰啊？', '什麼聲音？'], dream: '喔……是風啦。' };
const BO_WIN = [[3.7, 5.3], [6.0, 7.6]], BO_Y0 = 0.72, BO_Y1 = 1.9, BO_YARD = 1.05, BO_TEA = 1470, BO_UP = 1512;   // 前面兩扇窗戶、窗台多高、他離牆多遠、幾點進來、幾點醒
Object.assign(GEST, {
  recline: t => ({ feet: { lx: 12.5, rx: 12.5, ly: 7.4, ry: 7.4, lz: -2.9, rz: 2.9 }, L: [4.4, 18.6, -4.4], R: [4.8, 18.4, 4.4], ln: -0.6, hp: 0.3 }),
  sipback: t => ({ feet: { lx: 12.5, rx: 12.5, ly: 7.4, ry: 7.4, lz: -2.9, rz: 2.9 }, R: [5.6, 31.2, 2.6], ro: 1, L: [4.4, 18.6, -4.4], ln: -0.42, hp: 0.22, prop: 'teacup' }),
  snore: t => ({ feet: { lx: 12.5, rx: 12.5, ly: 7.2, ry: 7.2, lz: -3.4, rz: 3.4 }, L: [3.6, 18.6 + Math.sin(t * 1.43) * 0.5, -3.4], R: [4.2, 18.4 + Math.sin(t * 1.43) * 0.5, 3.4], ln: -0.76 + Math.sin(t * 1.43) * 0.02, hp: 0.36 + Math.sin(t * 1.43) * 0.05, hr: 0.2, eo: 0.02, arc: -0.5, mo: 0.35 + 0.25 * Math.sin(t * 1.43), mw: 1.2 }),
});
MPROP.teacup = (g, J) => { const h = J.pj(J.arms[1].h), x = h[0], y = h[1] - 2.4; g.fillStyle = CM.ink; g.beginPath(); g.moveTo(x - 4, y - 3.6); g.lineTo(x + 4, y - 3.6); g.lineTo(x + 3, y + 3.4); g.lineTo(x - 3, y + 3.4); g.closePath(); g.fill(); g.fillStyle = '#eef0e0'; g.beginPath(); g.moveTo(x - 3.2, y - 2.9); g.lineTo(x + 3.2, y - 2.9); g.lineTo(x + 2.4, y + 2.7); g.lineTo(x - 2.4, y + 2.7); g.closePath(); g.fill(); g.fillStyle = '#5b7fb0'; g.fillRect(x - 2.8, y - 0.6, 5.6, 1); g.fillStyle = '#6f8f5a'; g.beginPath(); g.ellipse(x, y - 2.9, 3.1, 0.8, 0, 0, 7); g.fill(); };
class BoAtHome extends HomeFolk {
  constructor(hm) { super(hm, 'bo', 'bo', { x: 1.2 * TS, y: (hm.L + BO_YARD) * TS, dir: 'right', speed: 18, range: 4.4, half: 0.5 }); this.side = 'S'; this.torchOut = true; this.ang = -0.8; this.eyeH = 1.36; this.want = null; this.aim = null; this.aimT = 0; this.heard = 0; this.heardT = 0; this.stir = 0; this.stirT = 0; this.sn = 0; }
  get out() { return this.side !== 'in'; }
  active() { return super.active() && (this.side === 'in' || this.side === 'S'); }
  get onFull() { return this.out ? hm => { this.susp = 0.2; if (!this.want) this.want = { why: 'saw', x: hm.cat.x, y: hm.cat.y }; } : undefined; }   // 從外面看到你：要先開門進來
  seatStep(dt) { const r = super.seatStep(dt), a = this.at; if (a && a.via && this.sitK > 0 && this.sitK < 1) { if (this.sitK < 0.5) { this.ang = Math.PI / 2; this.dir = 'down'; this.feel('calm', 'sofa'); } else { this.ang = 0; this.dir = 'right'; this.feel(this.wantSit ? 'calm' : 'doubt', 'recline'); } } return r; }
  leaveSeat() { this.lookAng = undefined; this.wantSit = false; this.hm.napping = false; }
  resume() { super.resume(); this.lookAng = undefined; }
  spot() { if (this.out) { if (this.want) return; this.setEmote('q', 1.2); this.talk('欸？誰在裡面？', 1.6); this.aim = [this.hm.cat.x, this.hm.cat.y]; this.aimT = 1.5; return; } super.spot(); }
  update(dt, hm) {
    if (this.heardT > 0 && (this.heardT -= dt) <= 0) this.heard = 0; if (this.stirT > 0 && (this.stirT -= dt) <= 0) this.stir = 0;
    if (this.side === 'in') { this.half = this.at ? this.half : 0.5; } super.update(dt, hm); if (this.out && this.aimT > 0) this.aimT -= dt;
  }
  // ---- 在外面走 ----
  place(side, x) { this.side = side; this.x = x * TS; this.y = (side === 'N' ? -0.95 : this.hm.L + BO_YARD) * TS; this.torchOut = side === 'S'; this.moving = false; this.susp = side === 'S' ? this.susp : 0; }
  *slide(x, sp, f) { const X = x * TS; while (Math.abs(this.x - X) > 0.4) { const dt = yield; if (this.want) return true; if (this.aimT > 0 && this.side === 'S') { this.moving = false; this.point(dt); continue; } const d = Math.sign(X - this.x); this.x += d * Math.min(Math.abs(X - this.x), sp * dt); this.moving = true; this.dir = d > 0 ? 'right' : 'left'; if (f) f(dt); } this.moving = false; return false; }
  point(dt) { const a = this.aim, w = Math.atan2(a[1] - this.y, a[0] - this.x); this.ang = angTurn(this.ang, w, dt * 3.2); this.dir = 'up'; this.turning = 0.16; }
  *lap(hm) {
    const soft = hm.run.flags.boPillow || hm.quiet; this.half = 0.42; this.range = 8.4 * TS; this.notice = 0.8; const n = hm.lapN = (hm.lapN || 0) + 1, wk = soft ? 0.15 : -0.86;
    if (this.side !== 'S' || this.x > 7.4 * TS) this.place('S', 0.9);
    for (const w of BO_WIN) {
      const cx = (w[0] + w[1]) / 2; if (this.x > (cx + 0.3) * TS) continue; if (yield* this.slide(cx, 17, dt => { this.ang = angTurn(this.ang, wk, dt * 2.4); })) return; if (soft) { if (hm.quiet && !hm.quietSaid) { hm.quietSaid = 1; this.talk('噓……裡面在睡覺。', 2); } yield* this.wait(1.2, dt => { this.ang = angTurn(this.ang, 0.4, dt * 2); return !this.want; }); continue; }
      if (n % 3 === 1 && w === BO_WIN[0]) this.talk(pick(['曇花快開了，我看看……', '嗯……今天沒有蟲。', '蘭花有沒有澆水啊？', '家裡的燈……關了吧？']), 1.9); const s = Math.random() < 0.5 ? 1 : -1; let t = 0;
      for (const T = 3.5; t < T; ) { const dt = yield; if (this.want) return; if (this.aimT > 0) { this.point(dt); continue; } t += dt; this.dir = 'up'; this.ang = angTurn(this.ang, -Math.PI / 2 + s * Math.sin(t / T * TAU) * 0.58, dt * 3); this.turning = 0.1; this.feel('calm', 'idle'); }
    }
    if (yield* this.slide(8.9, 20, dt => { this.ang = angTurn(this.ang, 0.05, dt * 2.4); })) return; this.side = 'E'; this.torchOut = false; this.susp = 0; yield* this.wait(1.9, () => !this.want); if (this.want) return;
    // 繞到屋子後面：影子映在紙窗上
    this.place('N', 8.4); this.ang = Math.PI; if (yield* this.slide(6.1, 15)) return; this.dir = 'down'; if (n % 2) this.talk(pick(['阿虎以前最愛睡這裡。', '月亮出來了喔……', '（哼歌）']), 1.9); yield* this.wait(2.4, dt => { this.turning = 0.1; this.dir = 'down'; return !this.want; }); if (this.want) return; if (yield* this.slide(3.4, 15)) return;
    this.side = 'W'; yield* this.wait(2.3, () => !this.want); if (!this.want) this.place('S', 0.7);
  }
  // ---- 進門、出門 ----
  *enter(hm) {
    const g = hm.D.gate; if (this.side !== 'S') { yield* this.wait(this.side === 'N' ? 2.0 : 1.1); this.place('S', 0.9); } this.torchOut = false; for (const X = g.x * TS; Math.abs(this.x - X) > 0.5; ) { const dt = yield, d = Math.sign(X - this.x); this.x += d * Math.min(Math.abs(X - this.x), 26 * dt); this.moving = true; this.dir = d > 0 ? 'right' : 'left'; this.ang = d > 0 ? 0 : Math.PI; } this.moving = false; this.dir = 'up'; this.ang = -Math.PI / 2;
    UI.toast(hm.D.backLine, 2200); vibrate([30, 60, 30]); [0, 0.12, 0.27].forEach((d, i) => SFX.tone(150 + i * 18, 0.13, { delay: d, vol: 0.08, type: 'sawtooth', to: 120 })); hm.doorT = 1; SFX.play('door'); yield* this.wait(0.75); yield* this.walkTo(g.x, hm.L - 0.8); hm.doorT = 0; SFX.play('door'); this.side = 'in'; this.range = this.range0; this.half = this.half0; this.notice = 1; yield* this.wait(0.35);
  }
  *leaveHouse(hm) { const g = hm.D.gate; if (this.sitK > 0) yield* this.rise(); this.blind = false; yield* this.go(g.x, hm.L - 0.85); yield* this.turn(Math.PI / 2); hm.doorT = 1; SFX.play('door'); yield* this.wait(0.35); yield* this.walkTo(g.x, hm.L + BO_YARD); hm.doorT = 0; SFX.play('door'); this.place('S', g.x); yield* this.wait(0.6); }
  // 進來看看是什麼：收音機、掉下來的東西、照到的影子
  *check(hm, w) {
    this.talk({ radio: '欸？收音機怎麼自己在唱歌？', crash: '什麼東西掉下來了？' }[w.why] || '誰啊？是誰在裡面？', 2); this.setEmote(w.why === 'saw' ? 'ex' : 'q', 1.2); SFX.play('q'); yield* this.wait(0.9); yield* this.enter(hm); if (yield* this.tiger(hm)) return; hm.checks = (hm.checks || 0) + 1;
    if (w.why === 'radio') { yield* this.go(1.35, 9.75); yield* this.turn(Math.PI); yield* this.wait(1.1, () => this.feel('doubt', 'stir')); hm.musT = 0; hm.radio = 0; SFX.play('knock'); this.talk('你也老了，跟我一樣。', 2); yield* this.wait(1.6, () => this.feel('smile', 'hips')); }
    else { const f = hm.falls.find(q => q.done && !q.clean); if (f) yield* this.tidy(hm, f); else { const p = this.clampPt(w.x, w.y, hm); yield* this.go(p[0] / TS, p[1] / TS, 1.25); } const h = hm.cat.und; if (h && !h.nopeek && Math.hypot(this.x / TS - h.cx, this.y / TS - h.cz) < 3.4) { yield* this.lookUnder(hm, h); return; } const a = this.ang; yield* this.wait(3.6, (d, t) => { this.feel('doubt', 'look'); this.ang = a + Math.sin((3.6 - t) * 1.75) * 1.25; this.turning = 0.16; this.dir = angToDir(this.ang); }); this.talk(pick(['……是我眼花了。', '是風吧。', '唉，年紀大了，會聽到有的沒有的。']), 2); yield* this.wait(1.0, () => this.feel('think', 'idle')); }
  }
  // 藤椅上睡著一隻虎斑貓
  *tiger(hm) {
    const c = hm.cat, on = () => hm.doll && hm.doll.how === 'sleep' && Math.hypot(c.x / TS - 5.6, c.y / TS - 11.24) < 0.3; if (hm.tiger || !on()) return false; hm.tiger = 1; this.blind = true; this.susp = 0; hm.tigerOn = 1;
    yield* this.go(5.45, 10.2, 0.8); yield* this.turn(Math.PI / 2); this.setEmote('dots', 1.7); yield* this.wait(1.7, () => this.feel('shock', 'idle')); this.talk('……阿虎？', 2.4); SFX.tone(392, 1.6, { vol: 0.07, type: 'sine' }); SFX.tone(523, 1.8, { vol: 0.06, type: 'sine', delay: 0.5 }); yield* this.wait(2.7, () => this.feel('moved', 'heart'));
    if (on()) { hm.fx.hearts(c.x + 12, c.y - 6, 2); this.talk('……喔，是美玲家的花喵。', 2.2); yield* this.wait(2.2, () => this.feel('tender', 'idle')); hm.fanLow = 1; SFX.noise(0.3, { vol: 0.03, freq: 500 }); hm.towel = 1; this.talk('慢慢睡，我不吵你。', 2.2); yield* this.wait(1.9, () => this.feel('smile', 'whisper')); hm.quiet = 1; hm.run.cans += 5; addBond(hm.run, 'bo', 2); hm.stats.tiger = (hm.stats.tiger || 0) + 1; UI.toast('阿伯今晚不會再往屋子裡照了　罐罐 +5', 3600); SFX.play('heart'); }
    else { this.talk('……跑這麼快，跟牠一模一樣。', 2.4); yield* this.wait(2.2, () => this.feel('smile', 'hips')); }
    this.blind = false; hm.tigerOn = 0; hm.tead = true; yield* this.leaveHouse(hm); return true;
  }
  // 坐到藤椅上，坐一坐就睡著了
  *tea(hm) {
    hm.tead = true; if (this.at !== hm.chair) { yield* this.sit(hm.chair); this.talk('呼……腳好痠。', 1.9); yield* this.wait(3.2, dt => { this.seatStep(dt); this.feel('calm', 'sipback'); this.lookAround(dt, 0.35); }); this.talk('坐一下就好，坐一下……', 2); yield* this.wait(2.6, dt => { this.seatStep(dt); this.feel('sleepy', 'recline'); this.lookAround(dt, 0.2); }); }
    hm.napping = true; this.sn = 0; let t = 0; while (hm.time < hm.wakeAt) {
      this.blind = true; const dt = yield; this.seatStep(dt); if (hm.deep > 0) { this.wakeUp = null; this.stir = 0; hm.wakeAt = Math.max(hm.wakeAt, hm.time + 1.5); } t += dt; const p = t % 4.4; this.loud = p > 0.35 && p < 2.55; this.sn = this.loud ? Math.sin((p - 0.35) / 2.2 * Math.PI) : 0; this.ang = 0; this.dir = 'right'; this.feel('sleepy', 'snore');
      if (this.loud && !this.lw) { SFX.tone(82, 1.9, { vol: hm.musT > 0 ? 0.05 : 0.1, type: 'sawtooth', to: 64 }); SFX.noise(1.9, { vol: 0.035, freq: 300 }); if (!hm.tips.snore) { hm.tips.snore = 1; UI.toast('阿伯睡著了！打呼打得正大聲的時候，跑跑跳跳都聽不到；安靜的時候要輕輕走', 4200); } } this.lw = this.loud;
      if (this.wakeUp) { yield* this.stirred(hm); t = 0; }
    }
    this.blind = false; this.loud = false; this.sn = 0; hm.napping = false; this.setEmote('ex', 1); this.talk('啊！睡著了……曇花、曇花開了沒？', 2.4); yield* this.wait(1.7, dt => { this.seatStep(dt); this.feel('shock', 'recline'); this.lookAround(dt, 0.7); }); yield* this.leaveHouse(hm);
  }
  // 坐下來之前，先去和室看一下種子、拍拍阿虎睡過的棉被
  *visit(hm) {
    if (hm.visited) return; hm.visited = 1; const d = hm.drw.find(q => q.id === 'b3'); yield* this.go(6.55, 6.6); yield* this.go(6.55, 5.0); yield* this.go(1.8, 1.95); yield* this.turn(-Math.PI / 2); this.talk('這些種子，還會不會發芽啊……', 2.6); if (d && d.open < 0.1) d.set(hm, 1, { own: 1 }); yield* this.wait(3.0, () => { this.feel('tender', 'photo2'); this.half = 0.34; this.range = 1.5 * TS; });
    yield* this.go(5.3, 4.25); yield* this.turn(-Math.PI / 2); this.talk('阿虎，晚安。', 2.2); yield* this.wait(2.2, (dt, t) => { this.feel('tender', 'give'); this.half = 0.34; this.range = 1.5 * TS; if (t < 1.1) hsQuiltFall(hm); }); this.half = this.half0; this.range = this.range0; yield* this.go(6.55, 5.0); yield* this.go(6.55, 6.6);
  }
  lookAround(dt, k) { this.dir = 'right'; this.ang = 0.25 + Math.sin(this.t * 1.3) * k * 1.6; this.half = 0.5; this.range = 3.6 * TS; this.lookAng = this.ang; }
  *stirred(hm) { const w = this.wakeUp; this.wakeUp = null; this.loud = false; this.sn = 0; this.setEmote('q', 1.2); SFX.play('q'); yield* this.wait(0.75, () => this.feel('doubt', 'recline')); this.blind = false; this.half = 0.55; this.range = 4.4 * TS; this.talk(pick(this.T.woke), 1.8); const a = clamp(wrapA(Math.atan2(w[1] / TS - 11.2, w[0] / TS - 4.98)), -1.9, 1.9); yield* this.wait(3.8, (d, t) => { this.feel('doubt', 'recline'); this.ang = a + Math.sin((3.8 - t) * 1.7) * 0.75; this.lookAng = this.ang; }); this.lookAng = undefined; this.talk(this.T.dream, 1.6); yield* this.wait(1.2, () => this.feel('sleepy', 'recline')); this.stir = 0; }
  *life(hm) {
    if (this.side !== 'in' && this.y < (hm.L - 0.5) * TS && this.y > 0.2 * TS) { this.side = 'in'; this.torchOut = false; this.want = null; }
    for (;;) {
      if (this.side === 'in') { if (hm.missed && !hm.napping) { const f = hm.missed; hm.missed = null; yield* this.missing(hm, f); } if (hm.time >= BO_TEA && hm.time < hm.wakeAt - 2 && !hm.tiger && !hm.quiet) { yield* this.tea(hm); continue; } yield* this.leaveHouse(hm); continue; }
      if (this.want) { const w = this.want; this.want = null; yield* this.check(hm, w); continue; }
      if (hm.time >= BO_TEA && hm.time < hm.wakeAt - 6 && !hm.tead) { this.talk('腳好痠，進去坐一下好了。', 2); yield* this.enter(hm); if (yield* this.tiger(hm)) continue; if (hm.missed) { const f = hm.missed; hm.missed = null; yield* this.missing(hm, f); } yield* this.visit(hm); yield* this.tea(hm); continue; }
      yield* this.lap(hm);
    }
  }
  hearHome(x, y, r, src, hm) {
    if (!super.active() || this.state === 'alert' || hm.tigerOn) return; if (this.peek) { this.hear(x, y, hm); return; }
    if (this.out) { if (this.want || this.side === 'E' || this.side === 'W') return; if (src === 'obj') { this.want = { why: 'crash', x, y }; return; } if (hm.bellT > 0 || hm.musT > 0) return; this.heard++; this.heardT = 10; if (this.heard >= 3) { this.heard = 0; this.want = { why: 'noise', x, y }; return; } this.setEmote('q', 1); SFX.play('q'); this.aim = [x, y]; this.aimT = 2.4; if (this.heard === 1) this.talk('嗯？有聲音……', 1.6); return; }
    if (hm.napping && this.sitK > 0.5) { if (src === 'obj' && r >= 5.5) { this.wakeUp = [x, y]; return; } if (this.loud || hm.musT > 0 || hm.bellT > 0 || (src === 'cat' && r < 2.6)) return; this.stir++; this.stirT = 9; if (this.stir >= 2) { this.stir = 0; this.wakeUp = [x, y]; } else { this.talk(pick(['嗯……', '……唔。']), 1.2); this.setEmote('dots', 1); } return; }
    if (this.state !== 'live' && !/investigate|look/.test(this.state)) return; if (this.sitK > 0.5) { this.setEmote('q', 0.9); return; } const f = src === 'obj' && hm.lastPush && hm.falls.find(q => q.o === hm.lastPush.o); if (f) { this.setEmote('ex', 1); this.path = []; this.state = 'live'; this.script = this.tidy(hm, f); this.script.next(); return; } this.goSee(x, y, 1.15);
  }
}
// 老地板：踩到會叫的那幾塊（中心 x、z、一半長）
const BO_BOARDS = [[1.75, 13.34, 0.7], [3.35, 14.42, 0.75], [2.62, 12.53, 0.6], [5.9, 12.26, 0.72], [1.65, 11.45, 0.6], [2.55, 9.56, 0.72], [5.25, 8.75, 0.7], [6.35, 6.86, 0.62], [4.85, 7.4, 0.6], [5.05, 14.96, 0.72], [7.55, 11.18, 0.62], [6.35, 9.29, 0.55]].map(b => [b[0], 5.8 + 0.135 + 0.27 * Math.round((b[1] - 5.935) / 0.27), b[2]]), BO_BH = 0.135;   // 對齊地板的一條一條

HOMES.bo = {
  id: 'bo', owner: 'bo', who: '阿伯', name: '阿伯的家', W: 8.4, L: 16.2, slow: 0.36, openFront: 1, backLine: '嘎——是木門的聲音！阿伯進來了，快躲起來！',
  first: '阿伯家的木門底下有一扇舊舊的貓門，邊邊都磨圓了……', hint: '阿伯家的木門底下，也有一扇舊舊的貓門……', hintIf: run => !!(run.homes && ((run.homes.lin || {}).n > 0 || (run.homes.wang || {}).n > 1)) && !((run.homes.bo || {}).n > 0),
  hello: hm => hm.bo.side === 'in' ? '阿伯在藤椅上睡著了。打呼打得正大聲的時候，他什麼都聽不到' : '阿伯在外面巡花，家裡沒有人！……小心從窗戶照進來的手電筒',
  alley: { x: 10.5, z: 32.45, dz: 32, out: [10.5, 32.8] }, gate: { x: 2.2, z: 15.72 },
  shots: { hall: { x: 5.6, z0: 8.8 }, tata: { x: 5.7, z0: 4.4 } }, panel: ['#7a5234', '#55361f', '#301c12'],
  rooms: [{ id: 'tata', name: '和室', z0: 0, z1: 5.8 }, { id: 'hall', name: '客廳', z0: 5.8, z1: 16.2 }], walls: [{ z: 5.8, d0: 5.95, d1: 7.15 }],
  stuff: hm => [
    { id: 'altar', model: { k: 'altar', x: 2.9, z: 6.32 }, name: '供桌', x0: 1.4, z0: 5.96, x1: 4.4, z1: 6.68, y0: 0.86, y1: 1.15, legs: [[1.63, 6.06, 0.06, 0.06], [4.17, 6.06, 0.06, 0.06], [1.63, 6.6, 0.06, 0.06], [4.17, 6.6, 0.06, 0.06]] },
    { id: 'basen', model: { k: 'basen', x: 2.9, z: 7.4 }, name: '八仙桌', x0: 2.08, z0: 6.93, x1: 3.72, z1: 7.87, y0: 0.59, y1: 0.745, top: 1, legs: [[2.17, 7.01, 0.06, 0.05], [3.63, 7.01, 0.06, 0.05], [2.17, 7.79, 0.06, 0.05], [3.63, 7.79, 0.06, 0.05]], hide: { cz: 7.42, back: 1.28, nopeek: 1, tip: '八仙桌底下！光照不到這裡' } },
    { id: 'gauze', model: { k: 'gauze', x: 0.46, z: 7.5, r: Math.PI / 2 }, name: '菜櫥', x0: 0.16, z0: 6.92, x1: 0.76, z1: 8.08, y0: 0, y1: 1.6 },
    { id: 'radiocab', model: { k: 'radiocab', x: 0.46, z: 9.5, r: Math.PI / 2 }, name: '矮櫃', x0: 0.16, z0: 8.64, x1: 0.76, z1: 10.36, y0: 0, y1: 0.745, top: 1, stand: [0.2, 9.52, 0.72, 10.22, 0.7, 1.09] },
    { id: 'rattan', model: { k: 'rattan', x: 4.95, z: 11.2, r: Math.PI / 2 }, name: '藤椅', x0: 3.9, z0: 10.62, x1: 6.0, z1: 11.78, y0: 0, y1: 0.41, top: 1, plat: { x0: 4.5, x1: 5.5, z0: 10.76, z1: 11.64 }, vis: [[4.4, 0, 10.7, 6.0, 0.41, 11.7], [3.9, 0.36, 10.72, 4.4, 1.08, 11.68]] },
    { id: 'sidet', model: { k: 'sidet', x: 3.75, z: 12.35 }, name: '小圓几', x0: 3.45, z0: 12.05, x1: 4.05, z1: 12.65, y0: 0, y1: 0.54, vis: [[3.45, 0.46, 12.05, 4.05, 0.54, 12.65]] },
    { id: 'efan', model: { k: 'efan', x: 6.62, z: 10.1 }, name: '電風扇', x0: 6.38, z0: 9.88, x1: 6.86, z1: 10.34, y0: 0, y1: 1.4, vis: [] },
    { id: 'bbench', model: { k: 'bbench', x: 6.3, z: 13.4 }, name: '竹長椅', x0: 5.4, z0: 13.07, x1: 7.2, z1: 13.73, y0: 0.57, y1: 0.63, top: 1, legs: [[5.5, 13.14, 0.05, 0.05], [7.1, 13.14, 0.05, 0.05], [5.5, 13.66, 0.05, 0.05], [7.1, 13.66, 0.05, 0.05]], hide: { cz: 13.42, back: 1.28, spots: [5.9, 6.75], tip: '竹長椅底下！手電筒從上面照過去了' } },
    { id: 'os1', model: { k: 'orchidst', x: 7.62, z: 8.35, r: -Math.PI / 2 }, name: '花架', x0: 7.05, z0: 7.43, x1: 7.44, z1: 9.27, y0: 0, y1: 0.35, vis: [[7.05, 0.26, 7.43, 7.44, 0.35, 9.27]] },
    { id: 'os2', name: '花架', x0: 7.44, z0: 7.43, x1: 7.81, z1: 9.27, y0: 0, y1: 0.75, top: 1, vis: [[7.44, 0.66, 7.43, 7.81, 0.75, 9.27]] },
    { id: 'os3', name: '花架', x0: 7.81, z0: 7.43, x1: 8.2, z1: 9.27, y0: 0, y1: 1.15, top: 1, vis: [[7.81, 1.06, 7.43, 8.2, 1.15, 9.27]] },
    { id: 'shoes', model: { k: 'shoecab', x: 0.37, z: 14.0 }, name: '鞋櫃', x0: 0.12, z0: 13.3, x1: 0.62, z1: 14.7, y0: 0, y1: 0.95, top: 1 },
    { id: 'stool', model: { k: 'stool', x: 4.35, z: 8.3 }, name: '塑膠椅', x0: 4.13, z0: 8.08, x1: 4.57, z1: 8.52, y0: 0, y1: 0.46, top: 1, vis: [] },
    // 和室
    { id: 'bed', model: { k: 'bobed', x: 6.3, z: 2.5 }, name: '床', x0: 4.7, z0: 1.46, x1: 7.92, z1: 3.54, y0: 0.5, y1: 0.64, top: 1, plat: { x0: 5.74, x1: 7.7, z0: 1.54, z1: 3.5 }, stand: [4.86, 1.62, 5.66, 3.36, 0.6, 0.96], vis: [[4.7, 0.5, 1.46, 7.92, 0.64, 3.54], [7.8, 0.5, 1.46, 7.95, 1.04, 3.54], [4.86, 0.6, 1.62, 5.66, 0.95, 3.36]], legs: [[4.81, 1.59, 0.07, 0.07], [7.79, 1.59, 0.07, 0.07], [4.81, 3.41, 0.07, 0.07], [7.79, 3.41, 0.07, 0.07]], hide: { cz: 2.75, back: 1.5, spots: [5.5, 6.8], tip: '床底下！阿虎以前一定也躲過這裡' } },
    { id: 'tansu', model: { k: 'tansu', x: 1.75, z: 0.56 }, name: '五斗櫃', x0: 0.77, z0: 0.26, x1: 2.73, z1: 0.87, y0: 0, y1: 1.07, top: 1 },
    { id: 'trunk', model: { k: 'trunk', x: 3.3, z: 0.62 }, name: '皮箱', x0: 2.88, z0: 0.32, x1: 3.72, z1: 0.94, y0: 0, y1: 0.455, top: 1 },
    { id: 'lintel', name: '門上的層板', soft: 1, wz: 5.8, x0: 5.5, z0: 5.9, x1: 8.24, z1: 6.24, y0: 2.5, y1: 2.6, top: 1, vis: [] },
    { id: 'chabu', model: { k: 'chabu', x: 2.0, z: 3.3 }, name: '矮桌', x0: 1.24, z0: 2.86, x1: 2.76, z1: 3.74, y0: 0, y1: 0.37, top: 1 },
  ],
  flowers: hm => [
    { id: 'orchid', on: 'os3', t: 'orchid', x: 8.0, z: 8.72, h: 1.15, vase: 'pot', sx: 6.55, sz: 8.9 }, { id: 'osm', on: 'tansu', t: 'osmanthus', x: 1.76, z: 0.42, h: 1.07, vase: 'white', sx: 1.8, sz: 1.6 }, { id: 'mag', on: 'basen', t: 'magnolia', x: 2.42, z: 7.3, h: 0.745, vase: 'glass', sx: 2.6, sz: 8.5 },
    { id: 'calla', on: 'radiocab', t: 'calla', x: 0.44, z: 8.86, h: 0.745, vase: 'white', sx: 1.5, sz: 8.9 }, { id: 'tan', t: 'tanhua', x: 4.18, z: 0.8, h: 0, vase: 'pot', open: [1440, 1530], sx: 4.25, sz: 1.75 },
    { id: 'top', on: 'lintel', t: 'damolan', x: 7.84, z: 6.06, h: 2.6, vase: 'dragon', sx: 7.0, sz: 6.75, fresh: 1.35 },
  ],
  toys: hm => [
    { id: 'cup', on: 'sidet', x: 3.61, z: 12.27, h: 0.54, reach: 0.65, word: '匡啷！', r: 7.5, art: 'cupo', say: '我的茶！' }, { id: 'specs', on: 'sidet', x: 3.89, z: 12.47, h: 0.54, reach: 0.65, word: '叩！', r: 5.5, art: 'glasses', snd: 'soft', say: '我的眼鏡怎麼在地上？' },
    { id: 'tin', on: 'basen', x: 3.42, z: 7.5, h: 0.745, reach: 0.5, word: '匡！', r: 11, art: 'tin', snd: 'metal', say: '針線盒怎麼掉了？' }, { id: 'cupw', on: 'tansu', x: 2.42, z: 0.52, h: 1.07, reach: 0.4, word: '鏗鏘！', r: 9, art: 'cupw', snd: 'metal', say: '我的蘭展獎盃！' }, { id: 'gourd', on: 'lintel', x: 7.16, z: 6.0, h: 2.6, reach: 0.4, word: '叩囉囉！', r: 8, art: 'gourd', snd: 'soft', say: '葫蘆怎麼滾下來了？' },
  ],
  topTip: ['門上面的層板，放著一盆達摩蘭！花布門簾勾得住爪子……', '門上面的層板，放著一盆達摩蘭。牆上那個掛鐘半夜敲十二下，整面牆都會抖……'],
  flee: [[3.2, 9.6], [2.6, 4.6]],
  cloths: hm => [{ id: 'n1', pat: 'hakka', door: -1, wz: 5.8, seed: 3, x0: 5.98, x1: 6.56, y0: 0.58, y1: 2.46, z: 6.0, n: 2.6, amp: 0.03, nx: 24, ny: 16, full: 1.15, top: 'lintel', bow: 4.4 }, { id: 'n2', pat: 'hakka', door: 1, wz: 5.8, seed: 9, x0: 6.54, x1: 7.12, y0: 0.58, y1: 2.46, z: 6.0, n: 2.6, amp: 0.03, ph: 2.1, nx: 24, ny: 16, full: 1.15, top: 'lintel', bow: 4.4 }],
  drawers: hm => { const D = { furn: 'tansu', z: 0.87, tex: ['tansu', 150, 150, 162], col: '#8a5434', fx: 1.75, fz: 1.95, kz: 0.03 }; return [
    Object.assign({ id: 'b1', g: 'L', x: 1.28, lx: -0.47, y: 0.87, ly: 0.87, hw: 0.44, hh: 0.115, art: 'specs', gift: 'specs', L: 0.26 }, D), Object.assign({ id: 'b2', g: 'R', x: 2.22, lx: 0.47, y: 0.87, ly: 0.87, hw: 0.44, hh: 0.115, art: 'moth', L: 0.26 }, D),
    Object.assign({ id: 'b3', g: 'L', x: 1.75, lx: 0, y: 0.575, ly: 0.575, hw: 0.91, hh: 0.135, art: 'seeds', sec: 'seeds', L: 0.33 }, D), Object.assign({ id: 'b4', g: 'R', x: 1.75, lx: 0, y: 0.255, ly: 0.255, hw: 0.91, hh: 0.135, art: 'clothes', big: 1, L: 0.42, fill: 0.1 }, D),
  ]; },
  lap: hm => (hm.napping && hm.bo.sitK > 0.95 ? { x: 5.76, z: 11.24, h: 0.41, psi: 0.5 } : null),   // 藤椅的腳靠：他腳邊剛好空一塊
  quilts: hm => [{ id: 'q', on: 'bed', x0: 4.88, x1: 5.64, z0: 1.5, z1: 3.32, h: 0.64, off: [6.3, 2.5], k: () => 'bobed', edge: [4.86, 5.62, 1.5, 3.32], tex: [120, 194, 125], mem: { id: 'fur', x: 5.28, z: 2.95 }, feet: [0, 0], body: [0, 0, 0, 0], drop: { x: 5.35, z: 3.98, h: 0, art: 'tuft', say: '阿伯拍了拍棉被……有一撮毛飄下來了' }, doors: [{ x: 5.78, z: 2.05, dx: -1, dz: 0 }, { x: 5.78, z: 2.85, dx: -1, dz: 0 }] }],
  secrets: hm => [
    { id: 'seeds', title: '三十年前的種子', text: ['一包一包的種子，都寫著日期。', '全部是溫室還在的那一年。', '最後一包寫著：「等我再有一間溫室。」'], draw: (g, w, h, t) => hmCardSeeds(g, w, h, t), again: '種子還是排得整整齊齊的。' },
    { id: 'fur', title: '沒有洗的那一角', text: ['摺好的棉被裡，夾著一小撮貓毛。', '是虎斑色的，用紅線綁著。', '這一角，他九年來都沒有洗。'], draw: (g, w, h, t) => hmCardFur(g, w, h, t) },
  ],
  after(hm) { const w = hm.bo; if (w.side === 'in' || hm.tead) { const d = hm.drw.find(d => d.id === 'b3'); if (d) { d.open = d.want = 1; d.own = 1; } hsQuiltFall(hm); } if (hm.time >= 1452) boTopEdge(hm, 1); },
  saveTop(hm, n, f) { hsSave(hm, n, f, { x: 3.0, z: 7.4, h: 0.745, on: 'basen', vase: 'white', sx: 3.2, sz: 8.6 }, '我的達摩！……還好，根還在。'); },
  mems: hm => [
    { id: 'jar', x: 2.46, z: 3.12, h: 0.37, r: 0.98, title: '玻璃罐', text: ['一朵一朵乾掉的花。', '標籤寫著「阿虎帶回來的」。', '最上面那朵，是九年前的春天。'], draw: (g, w, h, t) => hmCardJar(g, w, h, t) },
    { id: 'photo', x: 1.12, z: 0.5, h: 1.07, reach: 0.45, r: 0.78, title: '三十年前的溫室', text: ['年輕的阿伯站在自己的溫室前面，', '曇花、蘭花、桂花，滿滿的。', '腳邊蹲著一隻小小的虎斑。'], draw: (g, w, h, t) => hmCardGreen(g, w, h, t) },
    { id: 'bowl', x: 0.66, z: 4.86, h: 0, r: 0.75, title: '貓碗', text: ['碗上面寫著「阿虎」。', '洗得乾乾淨淨，', '裡面是今天早上才換的水。'], draw: (g, w, h, t) => hmCardBowl(g, w, h, t) },
  ],
  init(hm) {
    const sc = hm.sc, t = hm.time, B = sc.bo, z = hm.L; hm.chair = { x: 4.86, z: 11.2, fx: 5.66, fz: 12.3, eye: 1.2, ez: 11.2, h: 0.41, sit: 0.36, fz2: 11.3, lie: 1, psi: 0, hx: -0.12, hy: 1.42, dur: 1.15, via: { x: 5.66, z: 11.84, h: 0.36, d: 0.34 } }; hm.dark = hm.event === 'outage'; if (hm.dark) hm.fanV = 0; hm.wakeAt = Math.max(BO_UP, sc.boBack || 0); hm.radio = 0; hm.boards = BO_BOARDS.map(b => ({ x: b[0], z: b[1], l: b[2], cool: 0, y: 0 })); hm.lastBell = Math.floor(t / 30); hm.bellN = 0; hm.bellT = 0; hm.fanA = 0;
    // 前面那道牆：窗戶、窗框會擋住光
    const zz = [z - 0.05, z + 0.05], box = (x0, y0, x1, y1) => hm.vis.push([x0, y0, zz[0], x1, y1, zz[1]]), bars = [], bar = (x0, y0, x1, y1) => bars.push([x0, y0, zz[0], x1, y1, zz[1]]); let x = -0.4; for (const [a, b] of BO_WIN) { box(x, 0, a, HM_WALL); box(a, 0, b, BO_Y0); box(a, BO_Y1, b, HM_WALL); for (let i = 1; i < 4; i++) { const m = a + (b - a) * i / 4; bar(m - 0.025, BO_Y0, m + 0.025, BO_Y1); } for (const q of [0.34, 0.68]) { const m = lerp(BO_Y0, BO_Y1, q); bar(a, m - 0.022, b, m + 0.022); } x = b; } box(x, 0, hm.W + 0.4, HM_WALL); hm.visT = hm.vis.concat(bars);   // 窗框的影子只是好看，貓躲不進去
    const w = hm.bo = new BoAtHome(hm); hm.folk.push(w); if (sc.boTea === 1 || (!sc.bo && t >= BO_TEA && t < hm.wakeAt)) { w.side = 'in'; w.torchOut = false; w.at = hm.chair; w.sitK = 1; w.wantSit = true; w.x = hm.chair.fx * TS; w.y = hm.chair.fz * TS; w.ang = 0; w.dir = 'right'; hm.tead = true; } else { if (t >= BO_TEA && sc.boTea === 2) hm.tead = true; w.place('S', 0.9 + Math.random() * 2.2); }
  },
  tick(hm, dt) {
    const c = hm.cat, w = hm.bo, X = c.x / TS, Z = c.y / TS, t = hm.time; boTopTick(hm, dt); if (giftOn(hm.run, 'noSpecs')) w.spk = 0.68;
    // 嘎吱
    for (const b of hm.boards) { if (b.cool > 0) b.cool -= dt; b.y += ((b.on ? 1 : 0) - b.y) * Math.min(1, dt * 12); b.on = !c.top && !c.jump && Math.abs(X - b.x) < b.l && Math.abs(Z - b.z) < BO_BH; if (b.on && c.moving && b.cool <= 0) { b.cool = 1.1; const r = (c.running ? 7 : 4.6) * (0.62 + 0.38 * hm.pawsMult()); SFX.tone(210, 0.17, { vol: 0.12, type: 'sawtooth', to: 130 }); SFX.tone(150, 0.12, { vol: 0.09, type: 'sawtooth', delay: 0.12, to: 190 }); hm.fx.text(b.x * TS, b.z * TS - 6, '嘎吱', '#ffd9a0', 0.9); hm.noise(c.x, c.y, r * TS, 'board'); hm.stats.creak = (hm.stats.creak || 0) + 1; if (!hm.tips.creak) { hm.tips.creak = 1; UI.toast('老地板會叫！顏色比較淺的那幾塊要繞開，或是跳過去', 3600); } } }
    // 掛鐘：整點、半點會敲
    const k = Math.floor(t / 30); if (k !== hm.lastBell) { hm.lastBell = k; const h = Math.floor(k / 2) % 12; hm.bellN = k % 2 ? 1 : h || 12; hm.bellK = 0.2; if (hm.bellN > 5) UI.toast(`半夜${hm.bellN === 12 ? '十二' : hm.bellN}點了！鐘響的時候，踩地板也聽不到`, 3600); } if (hm.bellT > 0) hm.bellT -= dt; if (hm.bellN > 0) { hm.bellK -= dt; if (hm.bellK <= 0) { hm.bellK = 0.98; hm.bellN--; hm.bellT = 1.25; hm.swing = 1; if (Math.abs(t - 1440) < 12) boTopSlide(hm); SFX.tone(311, 1.5, { vol: 0.13, type: 'sine', to: 308 }); SFX.tone(622, 0.8, { vol: 0.05, type: 'sine' }); SFX.tone(155, 1.8, { vol: 0.09, type: 'triangle' }); hm.fx.ring(5.05 * TS, 5.95 * TS, 3.2 * TS, 'rgba(255,226,150,0.55)', 0.9); hm.fx.text(5.05 * TS, 5.95 * TS, '噹——', '#ffe6a8', 0.9, 2.0); } }
    if (t > 1436 && t < 1440 && !hm.tips.bell12) { hm.tips.bell12 = 1; UI.toast('快十二點了。牆上那個老掛鐘，等一下會敲十二下……', 3600); }
    // 曇花：十二點開
    for (const f of hm.flowers) if (f.open && f.base === undefined) f.base = f.avail; for (const f of hm.flowers) if (f.open) { const o = f.base && !f.taken && t >= f.open[0] && t < f.open[1]; if (o && !f.avail && t < f.open[0] + 2 && hm.t > 1) { UI.toast('和室的曇花開了！', 2600); SFX.play('chime'); f.bloom = 1; } f.avail = !!o; }
    // 收音機：放老歌；他在外面聽到會進來關
    if (hm.radio > 0) { hm.radio -= dt; hm.musT = Math.max(hm.musT || 0, 0.3); if (hm.radio <= 0) hm.musT = 0; else if (w.out && !w.want && hm.radioIn > 0 && (hm.radioIn -= dt) <= 0) w.want = { why: 'radio' }; }
    if (hm.nap) { hm.nap.t += dt; if (hm.nap.t > 1 && Math.random() < dt * 0.6) hm.fx.hearts(c.x + 9, c.y - 5, 1); if (hm.nap.t > 0.5) CATV.hum(0.28); if (!hm.doll) { hm.nap = null; hm.towel = 0; } else if (hm.nap.t > 3.5 && !hm.nap.tip) { hm.nap.tip = 1; UI.toast('藤椅有太陽曬過的味道。以前睡這裡的是誰呢？', 3000); } }
    hm.fanV = (hm.fanV === undefined ? 15 : hm.fanV) + ((hm.dark ? 0 : hm.fanLow ? 6 : 15) - (hm.fanV === undefined ? 15 : hm.fanV)) * Math.min(1, dt * 1.5); hm.fanA += dt * hm.fanV; hm.swing = Math.max(0, (hm.swing || 0) - dt * 0.4); if (hm.alien > 0) hm.alien -= dt;
  },
  bumps: hm => [[7.06, 7.5, 7.44, 7.86, 0.35], [7.06, 8.04, 7.44, 8.42, 0.35], [7.06, 8.72, 7.44, 9.08, 0.35], [7.46, 7.48, 7.8, 7.84, 0.75], [7.46, 8.84, 7.8, 9.2, 0.75], [7.83, 7.48, 8.18, 7.86, 1.15], [0.96, 0.4, 1.28, 0.64, 1.07], [2.32, 3.0, 2.6, 3.24, 0.37], [7.26, 2.2, 7.7, 3.0, 0.64]].concat(hm.bo.at === hm.chair && hm.bo.sitK > 0.3 ? [[4.2, 10.7, 5.9, 11.7, 0.41]] : []),
  spots(hm) {
    const L = [], c = hm.cat, w = hm.bo; if (!(hm.radio > 0)) L.push({ kind: 'radio', label: '轉收音機', x: 0.5, z: 9.5, h: 0.745, reach: 0.2, r: 0.8 }); if (!hm.dark) L.push({ kind: 'fan', label: '對著喵', x: 6.3, z: 10.75, h: 0, r: 0.62 }); if (!hm.bless) L.push({ kind: 'pray', label: '拜一下', x: 2.9, z: 8.3, h: 0, r: 0.6 });
    if (w.at !== hm.chair && !hm.tigerOn && !hm.doll) L.push({ kind: 'nap', label: '睡一下', x: 5.55, z: 11.4, h: 0.41, reach: 0.6, r: 0.95 }); if (hm.mems.every(m => hm.S.mem[m.id]) && !hm.S.gift && c.carry.length) L.push({ kind: 'offer', label: '放一朵花', x: 7.1, z: 2.7, h: 0.64, reach: 0.65, r: 0.95 }); return L;
  },
  use(hm, k, o) {
    const c = hm.cat, w = hm.bo; if (k === 'radio') { hm.radio = 17; hm.radioIn = w.out ? 3 : 0; hm.song = 'old'; hm.mi = 0; hm.mt = 0.3; hm.pawT = 0.4; c.play = { n: 'reach', o: { ay: 8, cam: 0 }, k: 1.7, psi: Math.PI - 0.4 }; SFX.noise(0.35, { vol: 0.08, freq: 2400 }); UI.toast(hm.napping ? '（老歌）……阿伯睡得更熟了' : '（老歌）阿伯會進來關收音機，趁現在！', 3000); hm.stats.radio = (hm.stats.radio || 0) + 1; return; }
    if (k === 'fan') { hm.pawT = 0.9; c.play = { n: 'sit', o: { mo: 0.9, np: 1.2, hp: 0.14 }, k: 2, psi: -0.7 }; CATV.say('mew', { vol: 0.6 }); for (let i = 0; i < 13; i++) SFX.tone(620 + (i % 2) * 90, 0.05, { delay: 0.15 + i * 0.062, vol: 0.09, type: 'square' }); hm.fx.text(c.x, c.y - 12, '喵喵喵喵喵喵～', '#bfeee2', 1.5, 0.5); hm.noise(c.x, c.y, 2.4 * TS, 'cat'); if (!hm.S.alien) { hm.S.alien = 1; hm.run.cans += 2; UI.toast('對著電風扇叫，聲音變得好奇怪！罐罐 +2', 2800); } if (hm.napping) { hm.alien = 3; w.talk(pick(['外星人……不要抓我的蘭花……', '外星人……要喝茶嗎……']), 2.6); } return; }
    if (k === 'pray') { hm.bless = 1; hm.pawT = 1.5; c.play = { n: 'bow', k: 1.4, psi: -Math.PI / 2 + 0.35 }; SFX.tone(784, 0.9, { vol: 0.07, type: 'sine' }); SFX.tone(1175, 1.1, { vol: 0.05, type: 'sine', delay: 0.12 }); UI.toast('花喵學阿伯拜拜。今晚好像比較不容易被發現', 3000); hm.stats.pray = (hm.stats.pray || 0) + 1; return; }
    if (k === 'nap') { hm.nap = { t: 0 }; hm.lieDown({ x: 5.6, z: 11.24, h: 0.35 }, 'sleep'); return; }
    if (k === 'offer') { const f = c.carry.pop(); hm.S.gift = 1; hm.S.giftT = f.t; hm.S.giftN = hm.run.nightIdx || 0; SFX.play('heart'); hm.fx.hearts(o.x * TS, o.z * TS, 6); addBond(hm.run, 'bo', 3); UI.toast(`把${FLOWERS[f.t].name}放在枕頭旁邊，像阿虎以前那樣`, 3600); }
  },
  onTake(hm, f) { if (f.open) f.taken = 1; hm.missed = f; if (f.id === 'top') hsTook(hm, f); },
  // 鑽出去的時候：院子裡的阿伯要跟屋子裡的一樣
  exit(hm, sc) {
    const B = sc.bo, w = hm.bo; if (!B) return; if (hm.tead && sc.boTea !== 1) sc.boTea = 2;
    if (w.side === 'in') { B.path = []; B.returnInside = false; B.state = 'inside'; B.hidden = true; sc.boTea = 1; sc.boBack = Math.max(sc.time + 5, hm.napping ? hm.wakeAt : 0); return; }
    if (sc.boTea === 1) sc.boTea = 2; B.appearAt([12.9 * TS, 35.6 * TS]); B.returnInside = false; B.state = 'idle'; B.susp = 0; B.resume();
  },
  *thanks(S, H) {
    const run = S.run, fl = FLOWERS[H.giftT] ? FLOWERS[H.giftT].name : '花'; UI.banner('枕頭旁邊的花'); yield wait(1.1); const w = S.customer('bo'); yield S.walkIn(w, COUNTER_SPOT2);
    yield* S.talk(w, '阿伯', [['美玲啊……妳家花喵，昨天晚上有沒有出去？'], [`我早上起來，枕頭旁邊有一朵${fl}。`], ['以前啊，阿虎每天都這樣。天還沒亮，就叼一朵花回來給我。']]);
    S.cat.pose = 'meow'; S.fx.hearts(S.cat.x, S.cat.y - 10, 7); SFX.play('heart'); CATV.say('mew'); yield wait(1.0); S.cat.pose = null; yield* S.talk(w, '阿伯', [['……沒有啦，沒事。阿伯眼睛進沙子。'], ['那個貓門，我就一直留著喔。']]);
    run.flags.boPillow = 1; run.cans += 20; addBond(run, 'bo', 2); UI.toast('阿伯晚上不再拿手電筒往屋子裡照了　罐罐 +20', 4600); SFX.play('chime'); yield S.walkOut(w);
  },
};

// ---------- 門上那盆達摩蘭 ----------
// 半夜十二點，掛鐘每敲一下，花盆就往外滑一點；敲完就卡在邊邊。附近的地板再震一下（跳下來、踩到會叫的地板、用跑的）就掉下來
function boTopF(hm) { const f = hm.flowers.find(f => f.id === 'top'); return f && f.avail && f.on === 'lintel' ? f : null; }
function boTopSlide(hm) { const f = boTopF(hm); if (!f) return; hm.slideN = (hm.slideN || 0) + 1; f.zt = Math.min(6.2, 6.06 + hm.slideN * 0.0118); f.shk = 0.5; SFX.tone(900, 0.03, { vol: 0.05, type: 'triangle', delay: 0.05 }); if (hm.slideN === 3 && hm.room(hm.cat.y / TS).id === 'hall') UI.toast('鐘每敲一下，門上那盆達摩蘭就往外滑一點……', 3000); if (hm.slideN >= 12) boTopEdge(hm); }
function boTopEdge(hm, q) { const f = boTopF(hm); if (!f || hm.topEdge) return; hm.topEdge = 1; f.zt = 6.2; if (q) f.z = 6.2; else if (!hsLv(hm, 'curtain') || !hm.tips.edge) { hm.tips.edge = 1; UI.toast('達摩蘭滑到邊邊了！附近的地板再震一下，就會掉下來……站在下面接得住', 4200); } }
function boTopTick(hm, dt) {
  const f = boTopF(hm), c = hm.cat; if (f) { if (f.zt !== undefined) f.z += (f.zt - f.z) * Math.min(1, dt * 6); if (f.shk > 0) f.shk -= dt; f.x = 7.84 + (f.shk > 0 ? Math.sin(hm.t * 60) * 0.012 : hm.topEdge ? Math.sin(hm.t * 5) * 0.006 : 0); }
  const land = hm.wasUp && !c.jump && !c.top; hm.wasUp = !!(c.jump && ((c.jump.h0 || 0) > 0.3 || c.jump.hopPx > 7)); if (!f || !hm.topEdge || hm.fallF) return; const d = Math.hypot(c.x / TS - 7.84, c.y / TS - 6.5); if (d > 2.6 || (c.h || 0) > 1.6) return; const bd = hm.boards.find(b => b.on && c.moving);
  if (land || bd || (c.running && c.moving && !c.top && d < 1.9)) hsKnockTop(hm, [[0, 7.84, 2.6, 6.2], [0.3, 7.8, 2.58, 6.42], [1, 7.72, 0, 6.72]], '什麼聲音？！');
}
