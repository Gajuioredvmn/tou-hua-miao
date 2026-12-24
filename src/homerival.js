// ================= 對手的店貓也闖進屋裡：搶同一朵花 =================
// 風雲榜十大高手的店貓，晚上也會溜進鄰居家。牠從窗簾後面鑽進來，你從貓門進來，綁著金緞帶的「指名花」在房子中間：
// 誰先把花叼出去，花就是誰的。
//   ・牠跟你一樣怕被人看到：有人往那邊看，牠會停下來等；被人抓到，就會被請出去
//   ・從背後撲上去，花會飛出來，誰先接到就是誰的；正面遇到就咬住花拔河，牠喘氣的時候用力拉
//   ・拔河拔到一半有人看過來：大家都不要動，假裝是一組擺飾
//   ・有橘貓的話，一隻擋牠、一隻先下手；拔河的時候橘貓也會來幫你拉
//   ・每一隻的絕招都不一樣，也都有弱點（homerival2.js）；贏三次，牠會把自己的招牌配件送你
// 座標跟屋子一樣：x、z 是格，貓身上的 x、y 是像素（乘 TS）
const hrOf = run => run.hr || (run.hr = { met: {}, win: {}, lose: {}, gift: {}, last: -9 }), hrM = id => MASTERS.find(m => m.id === id);
const rvLive = hm => { const R = hm && hm.rv; return R && R.on && !R.over ? R : null; };
const RV_GOLD = '#ffd25a', RV_PUR = '#d9b8ff';
// 每個家：牠從哪裡進來、從哪裡走。cloth 是哪一塊窗簾，(x, z) 是窗簾前面的地板
const RV_WAY = {
  wang: () => ({ cloth: 'cl', x: 4.0, z: 1.0, bx: 4.26, bz: 0.4, px: 3.68, pz: 2.3 }), lin: hm => Object.assign({ cloth: 'cr', x: 7.45, z: 1.0, bx: 7.62, bz: 0.4 }, hm.sleeping ? { px: 4.6, pz: 2.4 } : { px: 6.4, pz: 2.9, ph: 0.63 }),
  bo: () => ({ hole: 1, x: 6.62, z: 4.05, bx: 6.7, bz: 0.4, bh: 1.22, mx: 6.62, mz: 1.95, mh: 0.64 }), mansion: () => ({ cloth: 'gl', x: 2.96, z: 1.1, bx: 2.96, bz: 0.42, px: 3.4, pz: 2.1 }),
};

// ---------- 姿勢 ----------
Object.assign(CPOSE, {
  // 咬住花往後拉：屁股往後坐，前腳撐在前面
  tug: { px: -10.4, py: 9.4, cx: 4.4, cy: 9.6, arch: 1.5, np: 0.1, nl: 8.4, hp: 0.1, ax: 11.6, az: 2.7, bx: 9.8, bz: -2.7, dx: -5.2, dz: 3.8, ex: -7.2, ez: -3.8, hf: 0.1, tb: 0.9, tk: 0.35, eo: 0.6, lid: 0.32, er: 0.7, el: 0.7, cam: 0.12, puff: 0.2 },
  // 貓貓拳：坐起來，一隻手往前拍
  swat: { px: -5.2, py: 6.2, cx: 1.8, cy: 15.0, arch: 2.0, belly: 1.1, np: 0.98, nl: 7.0, hp: 0.14, ax: 12.4, ay: 16.5, az: 1.0, wa: -0.55, la: 1, bx: 5.0, bz: -1.9, dx: 0.4, dz: 4.7, ex: 0.4, ez: -4.7, hf: 0, tb: 0.5, ty: 0.7, tk: 0.1, er: 1.05, el: 1.05, ef: 0.5, eo: 0.04, arc: -0.35, cam: 0.12 },
  // 往後跌坐在地上，頭昏眼花
  flump: { px: -5.0, py: 5.0, cx: -0.6, cy: 13.0, arch: 2.4, belly: 1.12, fat: 1.05, np: 0.8, nl: 7.0, hp: -0.05, ax: 4.6, ay: 5.4, az: 4.2, bx: 4.2, by: 4.6, bz: -4.4, dx: 6.4, dy: 0.6, dz: 5.4, ex: 6.0, ey: 0.6, ez: -5.6, hf: 0, ph: 0.8, pf: 0.8, tb: 0.1, tk: 0.2, xx: 1, er: 0.6, el: 0.9, cam: 0.45, mo: 0.35 },
});

// ================= 店貓 =================
class HomeRival {
  constructor(hm, id) {
    const C = RV[id], S = SHOP_CATS[id], oc = new Cat(0, 0); Object.assign(oc, { j: { id: 'rv' + id }, slot: 'rv', fatK: C.fat || 0, carry: [], state: 'busy', hopZ: 0, hopT: 0, h: 0, emote: null, emoteT: 0 });
    Object.assign(this, { hm, id, C, S, M: hrM(id), oc, name: S.name, t: 0, P: [], trail: [], off: true, on: false, al: 1, still: 0, brk: 0, job: 'wait', script: null, hp: 3, wt: C.wt || 6.5 + Math.random() * 2.5, fa: Math.PI / 2, cool: 0, daze: 0, aware: 0, hissC: 0, busyT: 0, over: 0, cd: {}, mul: 1, avoid: null, foC: 0, tugs: 0, st: {} });
    this.way = (C.way || RV_WAY[hm.D.id])(hm); this.f = null; this.lv = Math.min(3, hrOf(hm.run).win[id] || 0); this.edge = Math.random() * 2.4 - 0.7 - this.lv * 0.2;   // 贏過牠幾次，牠就認真幾分
     if (C.init) C.init(this, hm);
  }
  // 指名花：換掉房子中間原本那一盆，花瓶留在原地
  prize() {
    const hm = this.hm, G2 = hm.D.gate, W = this.way, L = hm.flowers.filter(f => f.avail && !f.own && !f.lock && f.on !== 'air' && (f.h || 0) < 1.3 && !/^(top|crown)$/.test(f.id) && !f.open), v = L.find(f => f.id === this.C.at.pot) || L.sort((a, b) => Math.abs(rvFar(hm, a.x, a.z, W.x, W.z) - 9) - Math.abs(rvFar(hm, b.x, b.z, W.x, W.z) - 9))[0] || hm.flowers.find(f => f.id === this.C.at.pot); void G2; Object.assign(v, { t: this.C.t, avail: true, prize: 1, own: 1, fresh: this.C.fresh || 1.5 }); this.vase = { id: 'pvase', avail: false, own: 1, t: v.t, x: v.x, z: v.z, h: v.h, on: v.on, vase: v.vase }; hm.flowers.push(this.vase); return v;
  }
  // 花現在在哪：vase 花瓶裡、floor 地上、fly 飛在空中、cat 你、oc 橘貓、rv 牠、tug 正在拔河、out 送出去了、lost 被牠帶走了
  pst() {
    const f = this.f, hm = this.hm, D = hm.duo; if (!f) return 'vase'; const has = c => c.carry.some(q => q.pot === f); if (f.done) return f.done; if (f.fly) return 'fly'; if (hm.tr && hm.tr.k === 'tug') return 'tug'; if (f.avail) return f.loose ? 'floor' : 'vase'; if (has(this.oc)) return 'rv'; if (has(hm.cat)) return 'cat'; if (D && has(D.oc)) return 'oc'; return this.hidF ? 'vase' : 'gone';
  }
  busy() { return false; }
  same() { return this.on && !this.off && this.fl === this.hm.floor; }
  ok(X, Z) { const A = this.avoid; return !(A && Math.hypot(X - A.x, Z - A.z) < A.r) && HomeDuo.prototype.ok.call(this, X, Z); }
  say(s, d = 1.4, col = RV_PUR) { if (!this.same()) return; if (R3.on && R3.W) { const [x, y] = R3.at(this.oc.x, this.oc.y + 0.5, 0.4 * CZ + (this.oc.h || 0)); if (x < 14 || x > R3.W - 14 || y < 120 || y > R3.H - 60) { this.sd = { s, t: d, col }; return; } } const X = this.tx; if (X && X.life > 0.12) X.life = 0.12; this.hm.fx.text(this.oc.x, this.oc.y - 6, s, col, d, 0.68 + (this.oc.h || 0)); this.tx = this.hm.fx.list[this.hm.fx.list.length - 1]; }
  mood(k, t = 1.2) { this.oc.emote = k; this.oc.emoteT = t; }
  dist(o = this.hm.cat) { return Math.hypot(o.x - this.oc.x, o.y - this.oc.y) / TS; }
  begin(job, g) { this.job = job; this.nx = null; this.brk = this.still = 0; this.P = []; this.oc.play = this.oc.pose = null; this.oc.moving = this.oc.running = false; this.script = g; if (g.next().done && this.script === g) this.script = null; }
  end() { this.script = null; }
  // 打斷現在的事，換一件事做（跳到一半的會先落地）
  cut(fn) { this.nx = fn; this.brk = 1; if (!this.script) this.think(); }
  free() { return this.on && !this.off && !this.over && !this.held && !this.by && !this.hide && !this.eng && this.al >= 1 && !/^(in|caught|quit|gone|tug|puffed)$/.test(this.job) && !(this.hm.tr && /^(tug|puff|iai)$/.test(this.hm.tr.k)); }

  // ---------- 每一格 ----------
  update(dt) {
    const o = this.oc, hm = this.hm; if (this.C.still && this.C.still(this, dt)) return; this.t += dt; o.t += dt; if (o.emoteT > 0 && (o.emoteT -= dt) <= 0) o.emote = null; for (const k of ['cool', 'daze', 'aware', 'hissC', 'busyT', 'foC', 'dashT', 'brT']) if (this[k] > 0) this[k] -= dt; if (this.avoid && (this.avoid.t -= dt) <= 0) { this.avoid = null; this.grid = null; }
    if (o.hopT > 0 && !o.jump) { o.hopT -= dt; o.hopZ = Math.max(0, Math.sin((1 - o.hopT / o.hopDur) * Math.PI)) * 0.26; if (o.hopT <= 0) o.hopZ = 0; }
    if (this.job === 'wait') { if (this.C.ready && !this.C.ready(this, hm, dt)) return; if (!hm.cine && !hm.scn && !hm.alarm && !hm.held && !hm.tr && hm.t > 2 && (this.wt -= dt) <= 0) this.begin('in', this.come()); return; }
    if (this.over) this.over += dt; { const s = this.pst(); if (s !== this.ps0) { if (s === 'cat' && this.ps0 === 'vase') { this.dashT = 1.3; if (/^(fetch|look|photo)$/.test(this.job)) this.brk = 1; if (this.same() && this.dist() < 5 && !this.over) { this.mood('ex', 0.9); SFX.play('meowR'); } } this.ps0 = s; } } this.flyTick(dt); if (this.puff) this.puffTick(dt); if (this.C.tick && !this.over) this.C.tick(this, dt); if (this.held) this.carried(dt);
    if (this.script) { const s = this.script, r = s.next(dt); if (r.done && this.script === s) { this.script = null; this.think(); } } else this.think();
    this.slip(dt); this.pickUp(); if (this.on && !this.over) this.watchMen(dt); if (o.moving && this.P[0]) this.fa = Math.atan2(this.P[0][1] - o.y, this.P[0][0] - o.x); this.listen(dt); o.und = !this.off && !o.jump && (o.h || 0) < 0.3 ? hideAt(hm, o.x, o.y) : null; if (o.rig) o.rig.danger = !!o.und;
  }
  // 接下來要做什麼
  think() {
    if (this.over || this.job === 'gone' || this.held) return; if (this.nx) { const f = this.nx; this.nx = null; f(); return; } const s = this.pst(); if (this.hp <= 0) { this.begin('quit', this.giveUp()); return; } if (this.ambush(s)) { this.begin('cutoff', this.cutoff()); return; } if (this.C.think && this.C.think(this, s)) return;
    if (s === 'rv') this.begin('run', this.getaway()); else if (s === 'cat' || s === 'oc') this.begin('hunt', this.hunt(s)); else if (s === 'vase' || s === 'floor') this.begin('fetch', this.fetch(s)); else if (s === 'out' || s === 'gone') this.begin('quit', this.giveUp()); else this.begin('look', this.wait(0.15));
  }
  // 你用跑的追過來，牠聽得到腳步聲，會回頭防著你
  listen(dt) { const c = this.hm.cat, d = this.dist(); if (!this.same() || this.busyT > 0 || this.daze > 0) return; if (c.running && c.moving && d < 2.6 && !c.top) { if (this.aware <= 0 && d < 2.2) this.mood('q', 0.7); this.aware = 0.7; } else if (d < 1.7 && !this.back(c, 1)) this.aware = Math.max(this.aware, 0.3); void dt; }
  // 從牠背後過來的嗎（牠在忙、在發呆的時候，哪一邊都算）
  back(c, raw) { if (this.C.alert && !(this.C.deaf && this.C.deaf(this)) && !(this.daze > 0) && !this.eng) return false; return this.busyT > 0 || this.daze > 0 || !!this.eng || (angDiff(Math.atan2(c.y - this.oc.y, c.x - this.oc.x), this.fa) > 1.72 && (raw || !(this.aware > 0))); }
  // 不要疊在別人身上
  slip(dt) {
    const o = this.oc, hm = this.hm, c = hm.cat, D = hm.duo; if (this.off || o.jump || (o.h || 0) > 0.3 || this.al < 1 || this.still || this.held || this.hide || hm.tr) return; const m = bodyRec(o, 'cat'), ok = (x, y) => HomeDuo.prototype.ok.call(this, x / TS, y / TS), B = hm.folk.filter(n => !n.hidden && !n.sitK).map(n => bodyRec(n, 'man')); for (const p of hm.pets) if (p.isDog && !p.hidden) B.push(bodyRec(p, 'dog'));
    if (!c.top && !c.jump && (c.h || 0) < 0.3) B.push(bodyRec(c, 'cat')); if (D && D.on && !D.off && D !== this.eng && (D.oc.h || 0) < 0.3 && !D.oc.jump) B.push(bodyRec(D.oc, 'cat')); for (const b of B) bodySlip(m, b, TS, (o.moving ? 110 : 46) * dt, ok);
  }

  // ---------- 走路 ----------
  // 這個位置現在有沒有人在看
  eyed(X, Z, h = 0) {
    const hm = this.hm; for (const n of hm.folk) { if (n.hidden || n.blind || n.pin || !n.active() || n.onSt || n.peek || hm.fl(n.y / TS) !== hm.fl(Z)) continue; const [ex, eh, ez] = n.eye3(), d = Math.hypot(X - ex, Z - 0.1 - ez); if (d > n.range / TS * (n.spk || 1) || d < 0.1 || angDiff(Math.atan2(Z - 0.1 - ez, X - ex), n.ang) > n.half) continue; if (hm.see3(ex, eh, ez, X, h + 0.24, Z - 0.1)) return n; } return null;
  }
  // 有人往前面看：先停下來等他轉走（等太久就不管了）
  shy(dt) {
    const o = this.oc, p = this.P[0]; if (!p || (o.h || 0) > 0.3 || this.C.bold) return false; if (this.eyed(this.X, this.Z)) return false; const dx = p[0] - o.x, dy = p[1] - o.y, l = Math.hypot(dx, dy) || 1, k = Math.min(l / TS, 0.95), n = this.eyed(this.X + dx / l * k, this.Z + dy / l * k);
    if (!n) { this.shyT = Math.max(0, (this.shyT || 0) - dt * 0.4); return false; } this.shyT = (this.shyT || 0) + dt; if (this.shyT > 5) return false; const a = Math.atan2(n.y - o.y, n.x - o.x); o.moving = o.running = false; o.play = { n: 'crouch', o: { np: 0.36, eo: 1.1, cam: 0.3, ty: Math.sin(this.t * 2) * 0.4 }, psi: a, k: 1.4 }; return true;
  }
  // 前面有貓擋著嗎
  blocker() {
    const o = this.oc, p = this.P[0], hm = this.hm, c = hm.cat, D = hm.duo; if (!p || this.foC > 0 || (o.h || 0) > 0.3) return null; const l = Math.hypot(p[0] - o.x, p[1] - o.y) || 1, ux = (p[0] - o.x) / l, uy = (p[1] - o.y) / l, hit = q => { const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1; return d < 0.92 * TS && (dx * ux + dy * uy) / d > 0.7; };
    if (!c.top && !c.jump && (c.h || 0) < 0.3 && !hm.hs && hit(c)) return 'cat'; if (D && D.on && !D.off && !D.oc.jump && (D.oc.h || 0) < 0.3 && hit(D.oc)) return 'oc'; return null;
  }
  *trot(goal, o = {}) {
    const hm = this.hm, sp = o.sp || 30; let k = 0, re = 9, last = null;
    while (k < (o.lim || 30)) {
      let g = goal(); if (!g || this.brk) { this.P = []; this.oc.moving = this.oc.running = false; return 'stop'; }
      if (hm.fl(g[1]) !== this.fl) { const a = this.fl.i, b = hm.fl(g[1]).i, S = hm.stairOf && hm.stairOf(a, a < b ? a + 1 : a - 1); if (!S) return 'lost'; yield* this.stairs(S, S.fl.indexOf(a)); re = 9; continue; }
      const dt = yield; k += dt; re += dt; g = goal(); if (!g) continue; const d = Math.hypot(g[0] - this.X, g[1] - this.Z); if (d < (o.near || 0.14)) { this.P = []; this.oc.moving = this.oc.running = false; return 'ok'; }
      if (re > 0.9 || !this.P.length || (last && Math.hypot(g[0] - last[0], g[1] - last[1]) > 0.5 && re > 0.25)) { re = 0; last = g; this.route(g[0], g[1]); if (!this.P.length) { if (d < 0.7) return 'ok'; return 'lost'; } }
      if (o.sneak && this.shy(dt)) continue; const b = this.blocker(); if (b && (!o.push || this.C.block)) { yield* this.C.block ? this.C.block(this, hm, b) : this.faceOff(b); re = 9; continue; }
      const S0 = typeof sp === 'function' ? sp() : sp, seen = o.sneak && this.eyed(this.X, this.Z), v = S0 * (seen && S0 < 40 ? 1.45 : 1) * (this.C.sp ? this.C.sp(this) : 1); if (o.look && !seen && S0 < 27) { this.lk = (this.lk === undefined ? 1.6 : this.lk) - v * dt / TS; if (this.lk <= 0 && (this.oc.h || 0) < 0.3 && d > 1.2) { this.lk = 2.1 + Math.random() * 1.3; yield* this.peer(); re = 9; continue; } } if (this.step(dt, v) && d < 0.6) return 'ok';
    }
    this.oc.moving = this.oc.running = false; return 'late';
  }
  paceV() { const hm = this.hm, c = hm.cat, V = this.vase, w = this.C.walk || 18, dP = (rvFar(hm, c.x / TS, c.y / TS, V.x, V.z) + ((V.h || 0) > 0.4 && !c.top ? 0.8 : 0)) / (2.7 + this.lv * 0.45), dR = rvFar(hm, this.X, this.Z, V.x, V.z); return clamp(dR * TS / Math.max(0.8, dP + this.edge), w * 0.75, (this.C.dash || 62) + this.lv * 5); }
  // 走幾步就停下來，左看右看
  *peer() { const o = this.oc, a = this.fa, S = Math.random() < 0.5 ? 1 : -1, T = 0.95 + Math.random() * 0.5; o.moving = o.running = false; let k = 0; while (k < T && !this.brk) { const dt = yield; k += dt; const u = Math.sin(k / T * TAU) * S; this.fa = a + u * 1.15; o.play = { n: k < T * 0.5 ? 'crouch' : 'sit', o: { np: 0.92, hy: -u * 0.9, eo: 1.05, cam: 0.2, ty: Math.sin(this.t * 3) * 0.5 }, psi: Math.cos(a) < 0 ? Math.PI - 0.35 : 0.35, k: 1.3 }; } this.fa = a; o.play = null; }
  // 被擋住了：弓背哈氣，等一下；還不讓就繞過去，繞不過去就從頭上跳過去
  *faceOff(b) {
    const o = this.oc, hm = this.hm, q = b === 'cat' ? hm.cat : hm.duo.oc, p = this.P[0] || [o.x, o.y], l = Math.hypot(p[0] - o.x, p[1] - o.y) || 1, ux = (p[0] - o.x) / l, uy = (p[1] - o.y) / l; this.P = []; o.moving = o.running = false; if (!this.C.mute) { SFX.play('hiss'); this.say('嘶——！', 1); } this.blockN = (this.blockN || 0) + 1; let k = 0; const T = this.C.wait || 1.7;
    if (b === 'cat' && !hm.run.flags.rvBlk) { hm.run.flags.rvBlk = 1; UI.toast('擋住牠了！牠會想辦法繞過去，或從你頭上跳過去', 2800); }
    while (k < T && !this.brk) { const dt = yield; k += dt; if (this.dist(q) > 1.25) return; this.fa = Math.atan2(q.y - o.y, q.x - o.x); o.play = this.C.mute ? { n: 'sit', o: { np: 1.05, eo: 0.8, lid: 0.3 }, psi: this.fa, k: 2 } : { n: 'hiss', o: { ny: Math.sin(this.t * 2.2) * 0.1, py: 15.2 + Math.sin(this.t * 9) * 0.18, mo: k < 0.5 ? 0.9 : 0.12 }, psi: this.fa, k: 2 }; }
    this.foC = 2.2; o.play = null; this.avoid = { x: q.x / TS, z: q.y / TS, r: 0.6, t: 2.4 }; this.grid = null; const g = [q.x / TS + ux * 1.5, q.y / TS + uy * 1.5]; if (this.route(g[0], g[1]) && this.P.length) return; this.P = [];
    for (const r of [1.05, 1.3, 0.85, 1.6]) for (const s of [0, 0.35, -0.35]) { const x = q.x / TS + ux * r - uy * s, z = q.y / TS + uy * r + ux * s; if (hm.fl(z) !== this.fl || !HomeDuo.prototype.ok.call(this, x, z) || this.wall(this.X, this.Z, x, z)) continue; this.avoid = null; this.grid = null; if (!this.C.mute) this.say('讓開！', 1); yield* this.leap(x, z, 0, { now: 1, dur: 0.44, top: 1.15 }); return; }
  }

  // ---------- 進場 ----------
  *come() {
    const hm = this.hm, o = this.oc, W = this.way, R = hrOf(hm.run), first = !R.met[this.id]; R.met[this.id] = (R.met[this.id] || 0) + 1; R.last = hm.run.nightIdx || 0; hm.S.rv = (hm.S.rv || 0) + 1; if (this.C.early) { yield* this.slipIn(); const v = hm.flowers.find(f => f.id === this.C.at.pot && f.avail), P = v && this.perch(v, 0.42); if (P) yield* this.trot(() => P.g, { sp: 50, near: 0.2, lim: 14 }); o.dir = 'down'; } if (!this.f) this.f = this.prize(); this.on = true; this.first = first;
    const here = hm.fl(W.z) === hm.floor && (!hm.floors || hm.floors.length < 2 || hm.floor.i === hm.fl(W.z).i); this.cineOn(first ? 4.5 : 3.0, here); if (this.C.early) { const h2 = this.fl === hm.floor; hm.focus = h2 ? { x: clamp(this.X, 2.4, hm.W - 2.4), z: this.Z, zoom: 0.8 } : null; SFX.play('meowR'); let k = 0; while (hm.cine && k < 5) { k += yield; o.play = { n: 'sit', o: { np: 1.1, eo: 0.02, arc: 0.35, er: 0.3 * Math.max(0, Math.sin(this.t * 1.7)), el: 0.3 * Math.max(0, Math.sin(this.t * 1.7 + 2)), ty: Math.sin(this.t * 0.8) * 0.3 }, psi: 1.1, k: 1.5 }; } this.meetTip(first); return; } this.still = 1; this.put(W.bx, W.bz, W.bh || 0); this.al = 0; this.off = false; const cl = W.cloth && hm.cloths.find(d => d.id === W.cloth); if (cl) cl.kick(1.5); if (W.door) { hm.fdoor = 1; SFX.play('door'); } else SFX.noise(0.2, { vol: 0.07, freq: 900 }); o.dir = W.door ? 'up' : 'down'; this.fa = W.door ? -Math.PI / 2 : Math.PI / 2;
    yield* this.wait(0.45); if (cl) cl.kick(-1.2);
    if (W.mx !== undefined) { yield* this.thru(1); yield* this.wait(0.35); yield* this.leap(W.x, W.z, 0); }
    else for (let u = 0; u < 1;) { u = Math.min(1, u + (yield) / (W.door ? 1.7 : 0.7)); if (W.door) hm.fdoor = u < 0.8 ? 1 : 0; this.al = W.door ? 1 : clamp(u * 2.2, 0, 1); o.x = lerp(W.bx, W.x, u) * TS; o.y = lerp(W.bz, W.z, u) * TS; o.moving = u < 1; o.dir = W.door ? 'up' : 'down'; }
    this.al = 1; this.still = 0; o.moving = false; SFX.play('meowR'); if (W.px !== undefined && here && !this.C.enter) { if (W.ph) yield* this.leap(W.px, W.pz, W.ph); else yield* this.go(W.px, W.pz, 40, 3); } if (this.C.enter) yield* this.C.enter(this, hm); else { let k = 0; while (hm.cine && k < 4) { k += yield; o.play = { n: 'sit', o: { np: 1.05, eo: 1, smile: 0.6, ty: Math.sin(this.t * 2) * 0.6 }, psi: 1.2, k: 1.5 }; } } o.play = null; yield* this.down1();
    const D = hm.duo; if (D && D.on && !D.off) { D.oc.setEmote('ex', 1.2); D.say('有別的貓！', 1.6); }
    this.meetTip(first);
  }
  meetTip(first) {
    const hm = this.hm; if (first) setTimeout(() => { if (rvLive(hm) === this && !hm.card) UI.toast(hm.run.flags.rvHow ? `${this.name}也要那朵綁金緞帶的花。${this.C.tip || ''}` : '牠也要那朵綁金緞帶的花！搶在牠前面叼出貓門。從背後撲牠、站在路中間擋牠都可以', 5200); if (hm.run.flags.rvHow) return; hm.run.flags.rvHow = 1; setTimeout(() => { if (rvLive(hm) === this && !hm.card && this.C.tip) UI.toast(`${this.name}：${this.C.tip}`, 3800); }, 9500); }, 900);
  }
  // 出場的小過場：時間停一下，鏡頭移過去
  cineOn(T, here) { const hm = this.hm, W = this.way, V = this.vase; hm.cine = { t: 0, T, rv: this, V: hm.fl(V.z) === hm.floor ? V : null }; hm.focus = here ? { x: clamp((W.px || W.x) * 0.7 + V.x * 0.3, 2.4, hm.W - 2.4), z: (W.pz || W.z) + 0.5, zoom: 0.9 } : null; Input.release(); UI.setAction(null); UI.setSkills([]); SFX.play('yowl'); Input.game = type => { if (hm.cine && hm.cine.t < hm.cine.T - 1.5 && hm.cine.V && (type === 'down' || type === 'tap' || type === 'key' || type === 'press') && hm.cine.t > 0.5) { hm.cine.T = Math.min(hm.cine.T, hm.cine.t + 1.5); return true; } if ((type === 'down' || type === 'tap' || type === 'key' || type === 'press') && hm.cine && hm.cine.t > 0.5) hm.cine.T = Math.min(hm.cine.T, hm.cine.t + 0.25); return true; }; }

  // ---------- 去拿花 ----------
  *fetch(s) {
    const hm = this.hm, f = this.f; if (s === 'floor') { const r = yield* this.trot(() => (this.pst() === 'floor' ? [f.x + (this.X < f.x ? -0.3 : 0.3), f.z] : null), { sp: 44, near: 0.16, lim: 9 }); if (r === 'ok' && this.pst() === 'floor') this.grab(); else if (r === 'lost' && this.pst() === 'floor') { yield* this.wait(0.6); if (!this.route(f.x, f.z)) f.x = clamp(f.x + 0.3, 0.6, hm.W - 0.6); } return; }
    const P = this.spot || (this.spot = this.perch(this.vase, 0.42)); if (!P) { yield* this.wait(1); return; } const r = yield* this.trot(() => (this.pst() === 'vase' && !this.ambush('vase') ? P.g : null), { sp: this.C.fix ? this.C.walk : () => this.paceV(), sneak: 1, near: 0.18, look: 1, lim: 60 }); if (r !== 'ok') { if (r !== 'stop') yield* this.wait(0.5); return; }
    if (this.C.take) { yield* this.C.take(this, hm, P); return; } yield* this.takeUp(P);
  }
  // 跳上去、聞一聞、叼走：聞的時候是你的機會
  *takeUp(P, T = this.C.sniff || 2.2) {
    const hm = this.hm, o = this.oc, V = this.vase; if (P.h > 0.05) yield* this.leap(P.p[0], P.p[1], P.h); if (this.brk || this.pst() !== 'vase') { yield* this.down1(); return; } o.dir = V.x > this.X ? 'right' : 'left'; this.fa = this.face3(V.x, V.z); let k = 0; this.busyT = T; this.say('（聞聞）', 1.2);
    while (k < T && this.pst() === 'vase' && !this.brk) { k += yield; o.play = { n: 'sniff', o: { np: 0.4 + Math.sin(this.t * 5) * 0.08 }, psi: this.fa, k: 1.4 }; } this.busyT = 0; if (this.pst() === 'vase' && !this.brk) this.grab(); yield* this.wait(0.25); yield* this.down1();
  }
  *down1() { if ((this.oc.h || 0) > 0.05 && !this.oc.jump) yield* this.hopDown(); }
  grab() {
    const f = this.f, hm = this.hm; if (!f.loose && hm.D.onTake) hm.D.onTake(hm, f); f.avail = false; f.loose = 0; this.oc.carry = [{ t: f.t, fresh: f.fresh, pot: f }]; SFX.play('pick'); this.say(`${FLOWERS[f.t].name}被叼走了！`, 1.7, '#ff9a8a'); vibrate(30); if (this.near()) CATV.say('rival', { vol: 0.6 });
    if (!hm.run.flags.rvTook) { hm.run.flags.rvTook = 1; setTimeout(() => { if (rvLive(hm) === this && this.pst() === 'rv') UI.toast('花在牠嘴裡！追上去「咬住」，或是從背後「撲」。被牠帶到窗邊就沒了', 4200); }, 700); }
  }
  // 花掉在地上：走過去就叼起來
  pickUp() { const f = this.f, hm = this.hm, c = hm.cat; if (!f || !f.avail || !f.loose || f.fly || c.top || c.jump || c.und || hm.hs || hm.tr || hm.held || (c.h || 0) > 0.3 || hm.floor !== hm.fl(f.z) || Math.hypot(c.x / TS - f.x, c.y / TS - f.z) > 0.46 || c.carry.length >= hm.capacity()) return; f.avail = false; f.loose = 0; c.carry.push({ t: f.t, fresh: f.fresh, pot: f }); hm.got++; SFX.play('pick'); hm.fx.text(c.x, c.y - 10, '接到了！', RV_GOLD, 1.2, 0.8); vibrate(20); }

  // ---------- 花在你（或橘貓）嘴裡：追上來搶 ----------
  *hunt(w) {
    if (this.front === 1) { this.front = 2; if (w === 'cat') { yield* this.guard(); return; } } if (this.C.hunt && (yield* this.C.hunt(this, this.hm, w))) return;
    const hm = this.hm, c = hm.cat, o = this.oc, q = w === 'cat' ? c : hm.duo.oc; if (this.cool > 0) { const T = this.cool; if (this.dist(q) < 5 && this.same()) { let k = 0; while (k < Math.min(T, 1.6) && this.pst() === w) { k += yield; this.fa = Math.atan2(q.y - o.y, q.x - o.x); o.play = { n: 'crouch', o: { np: 0.4, eo: 1.05, lid: 0.35, ty: Math.sin(this.t * 6) * 0.7 }, psi: this.fa, k: 1.3 }; } } }
    let up = 0; const r = yield* this.trot(() => { if (this.pst() !== w || (w === 'cat' && this.ambush('cat'))) return null; if (w === 'cat' && (hm.tr || hm.hs)) return [this.X, this.Z]; const h = q.h || 0; up = h > 0.3 ? 1 : 0; let x = q.x / TS, z = q.y / TS; if (up || q.und) { const T = this.below(x, z); x = T[0]; z = T[1]; } return [x, z]; }, { sp: this.C.fix ? this.C.run : () => (this.dashT > 0 ? 88 : (this.C.run || 36) + 11 + this.lv * 3), near: 0.98, lim: 12, push: 1 });
    if (this.pst() !== w || r === 'stop') return; if (r !== 'ok' && this.dist(q) > 1.3) { yield* this.wait(0.4); return; }
    if ((q.h || 0) > 0.3 || q.und || q.jump) { yield* this.lurk(w, q); return; }
    if (w === 'oc') { this.puffWith(hm.duo); yield* this.wait(1.6); return; } if (hm.held || hm.doll || hm.card || c.inv > 0.9) { yield* this.wait(0.4); return; } if (this.C.snatch && (yield* this.C.snatch(this, hm))) return; if (!tugStart(hm, this, 'cat')) pounceStart(hm, this, 1); yield* this.wait(0.1);
  }
  // 你在桌上、在底下：牠在旁邊等，等太久就喵喵叫
  below(x, z) { const K = Math.round(x * 4) + '|' + Math.round(z * 4); if (this.bwK === K) return this.bwV; let b = [x, z], bs = 1e9; for (let r = 0.6; r < 2.2; r += 0.2) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, s = r + Math.hypot(X - this.X, Z - this.Z) * 0.15; if (s < bs && this.hm.fl(Z) === this.hm.fl(z) && !this.wall(x, z, X, Z) && this.ok(X, Z)) { bs = s; b = [X, Z]; } } this.bwK = K; return (this.bwV = b); }
  *lurk(w, q) { const o = this.oc, hm = this.hm; let k = 0, m = 2.6; while (k < 9 && this.pst() === w && ((q.h || 0) > 0.3 || q.und) && this.dist(q) < 2.6) { const dt = yield; k += dt; m -= dt; this.fa = Math.atan2(q.y - o.y, q.x - o.x); o.play = { n: 'sit', o: { np: 1.1, hp: q.und ? -0.5 : 0.36, eo: 1.05, lid: 0.3, ty: Math.sin(this.t * 4) * 0.8, mo: m < 0.35 ? 0.9 : 0 }, psi: this.fa, k: 1.3 }; if (m < 0) { m = 3.4; SFX.play('meowR'); this.say('喵嗚——！', 1.2); hm.noise(o.x, o.y, 4.6 * TS, 'rv'); } } o.play = null; }

  // ---------- 叼著花跑 ----------
  *getaway() {
    const hm = this.hm, W = this.way, o = this.oc; const r = yield* this.trot(() => (this.pst() === 'rv' ? [W.x, W.z] : null), { sp: () => (this.brT > 0 && !this.C.fix ? Math.max(66, this.C.run || 38) : (this.C.run || 38) + (this.C.fix ? 0 : this.lv * 2)), sneak: 1, near: 0.2, lim: 50 }); if (r !== 'ok') { if (r !== 'stop') yield* this.wait(0.4); return; }
    // 到窗邊了：回頭看你一眼（最後的機會）
    let k = 0; o.dir = 'down'; this.fa = Math.PI / 2; this.busyT = 1.15; SFX.play('meowR'); this.say(this.C.bye || '掰掰～', 1.2); while (k < 1.15 && this.pst() === 'rv') { k += yield; o.play = { n: 'sit', o: { np: 1.1, eo: 0.6, lid: 0.35, smile: 1, ty: Math.sin(this.t * 5) * 0.8 }, psi: 1.2, k: 1.6 }; } if (this.pst() !== 'rv') return; o.play = null; yield* this.slipOut(); this.lose();
  }
  // 從紙窗的破洞跳進來（1）、跳出去（-1）
  *thru(d) {
    const W = this.way, o = this.oc, A = [W.bx, W.bz, W.bh], B = [W.mx, W.mz, W.mh], [p, q] = d > 0 ? [A, B] : [B, A], T = 0.46; if (d > 0) rvTear(this.hm); this.still = 1; o.moving = false; o.play = null; o.dir = d > 0 ? 'down' : 'up'; if (this.near()) SFX.tone(420, 0.08, { vol: 0.05, type: 'triangle', to: 620 });
    for (let u = 0; u < 1;) { u = Math.min(1, u + (yield) / T); const k = d > 0 ? u : 1 - u; o.x = lerp(p[0], q[0], u) * TS; o.y = lerp(p[1], q[1], u) * TS; o.h = lerp(p[2], q[2], u) + Math.sin(u * Math.PI) * 0.3; this.al = clamp(k * 3.4, 0, 1); o.play = { n: 'bow', o: { px: -8.6, py: 11.5, cx: 7.6, cy: 11.6, ax: 16, ay: 6, bx: 15, by: 5, dx: -12, ex: -13, eo: 1.1, arc: 0, np: 0.45 }, psi: 0.5, k: 7 }; } this.al = d > 0 ? 1 : 0; o.play = null; if (d > 0) o.h = W.mh;
  }
  *slipOut() {
    const hm = this.hm, W = this.way, o = this.oc; this.still = 1; const cl = W.cloth && hm.cloths.find(d => d.id === W.cloth); if (W.mx !== undefined) { if (hm.fl(W.mz) !== this.fl || hm.napping === undefined) { } yield* this.leap(W.mx, W.mz, W.mh); yield* this.thru(-1); this.off = true; }
    else for (let u = 0; u < 1;) { u = Math.min(1, u + (yield) / (W.door ? 1.5 : 0.55)); if (W.door) hm.fdoor = u < 0.85 ? 1 : 0; if (u > 0.4 && cl && !this.ck) { this.ck = 1; cl.kick(1.4); } this.al = W.door ? 1 : clamp((1 - u) * 2.2, 0, 1); o.x = lerp(W.x, W.bx, u) * TS; o.y = lerp(W.z, W.bz, u) * TS; o.moving = u < 1; o.dir = W.door ? 'down' : 'up'; } this.ck = 0; this.off = true; this.still = 0; o.moving = false;
  }
  // 不玩了：放下花，走回窗邊
  *giveUp() {
    const hm = this.hm, o = this.oc, W = this.way, got = this.pst() === 'rv'; if (!this.over) this.over = 0.01; this.eng = null; if (this.off) { this.cut_ = null; const g = hm.D.gate; if (this.cutN && this.f.done === 'out') hm.stats.rvLate = (hm.stats.rvLate || 0) + 1; if (this.cutN && hm.fl(g.z) === hm.floor) { hm.flap = 0.5; hm.fx.text(g.x * TS, (hm.L - 0.3) * TS, '（門外）……慢了一步。', RV_PUR, 2.2, 0.75); } if (!this.scored) this.win('quit'); yield* this.wait(1.4); this.job = 'gone'; this.on = false; for (;;) yield; } if (got) this.drop(this.X + (hm.cat.x > o.x ? 0.45 : -0.45), this.Z + 0.1); this.fa = Math.atan2(hm.cat.y - o.y, hm.cat.x - o.x); let k = 0; this.busyT = 0; yield* this.down1(); if (this.same()) { this.say(this.C.quit || '……哼。', 1.8); SFX.play('meowR'); while (k < 1.7) { k += yield; o.play = { n: 'sit', o: { np: 0.98, hr: 0.12, eo: 0.5, lid: 0.45, hy: -0.7, ty: Math.sin(this.t * 6) * 0.9 }, psi: this.fa, k: 1.3 }; } } o.play = null; if (!this.scored) this.win('quit');
    for (let i = 0; i < 6; i++) { const r = yield* this.trot(() => [W.x, W.z], { sp: 34, near: 0.22, lim: 40, push: 1 }); if (r === 'ok') break; if (r === 'lost') { break; } } if (Math.hypot(W.x - this.X, W.z - this.Z) < 0.6) yield* this.slipOut(); this.off = true; this.job = 'gone'; this.on = false; for (;;) yield;
  }
  drop(x, z) { const f = this.f, p = this.freeAt(x, z); this.oc.carry = []; Object.assign(f, { avail: true, loose: 1, on: undefined, h: 0, x: p[0], z: p[1], sx: undefined, reach: 0.6 }); SFX.noise(0.05, { vol: 0.06, freq: 700 }); }
  freeAt(x, z) { if (HomeDuo.prototype.ok.call(this, x, z)) return [x, z]; for (let r = 0.15; r < 3; r += 0.15) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r * 0.8; if (this.hm.fl(Z) === this.hm.fl(z) && HomeDuo.prototype.ok.call(this, X, Z) && !this.wall(x, z, X, Z)) return [X, Z]; } return [x, z]; }
  // 花飛到半空中，掉到 (x, z)
  toss(x0, z0, x1, z1, T = 0.8, hop = 1.15) { const f = this.f; this.oc.carry = this.oc.carry.filter(q => q.pot !== f); f.avail = false; f.loose = 1; f.fly = { x0, z0, x1, z1, t: 0, T, hop }; Object.assign(f, { on: undefined, h: 0, x: x0, z: z0, sx: undefined, reach: 0.6 }); SFX.tone(500, 0.3, { vol: 0.08, type: 'triangle', to: 1100 }); }
  flyTick(dt) { const f = this.f, q = f && f.fly; if (!q) return; q.t += dt; const k = Math.min(1, q.t / q.T); f.x = lerp(q.x0, q.x1, k); f.z = lerp(q.z0, q.z1, k); f.fh = Math.sin(k * Math.PI) * q.hop; if (k >= 1) { f.fly = null; f.fh = 0; f.avail = true; f.h = 0; SFX.noise(0.05, { vol: 0.07, freq: 800 }); } }

  // ---------- 被人看到 ----------
  watchMen(dt) {
    const hm = this.hm, o = this.oc; for (const q of hm.folk) if (q.rs > 0) { q.rs = Math.max(0, q.rs - 0.3 * dt); if (!q.rs) q.rq = 0; } if (this.off || this.held || this.hide || this.al < 0.9 || this.C.ghost || (hm.tr && hm.tr.k !== 'stairs')) return; const n = this.eyed(this.X, this.Z, o.h || 0); if (!n || /alert|investigate/.test(n.state)) return;
    const d = Math.hypot(this.X - n.x / TS, this.Z - n.y / TS), R = n.range / TS; n.rs = Math.min(1, (n.rs || 0) + dt * (0.3 + 0.45 + 0.6 * (1 - Math.min(1, d / R))) * (o.running ? 1.2 : o.moving ? 0.9 : 0.55)); if (n.rs > 0.4 && !n.rq) { n.rq = 1; n.setEmote('q', 1.2); if (this.same()) SFX.play('q'); } if (n.rs >= 1) this.nabbed(n);
  }
  nabbed(n) {
    const hm = this.hm, V = RV_OUT[n.key]; if (n.out) { n.rs = 0.35; if (!n.want && n.state === 'live') { n.want = { why: 'saw', x: this.oc.x, y: this.oc.y }; n.setEmote('ex', 1.2); } return; } if (!V || n.state !== 'live' || n.busy || n.tray || n.gat || n.pin || hm.held || hm.alarm || hm.scn || this.held || (hm.tr && hm.tr.k !== 'stairs')) { n.rs = 0.7; return; }
    if (this.eng) this.eng = null; this.by = n; n.path = []; n.moving = false; n.susp = 0; n.pin = 1; n.lookAng = undefined; n.script = rvEvict(n, hm, this, V); n.script.next(); this.begin('caught', this.busted(n));
  }
  *busted(n) {
    const o = this.oc, hm = this.hm; o.jump = null; o.hopZ = 0; this.mood('ex', 1.3); SFX.play('yowl'); if (this.pst() === 'rv') this.drop(this.X + (n.x > o.x ? -0.5 : 0.5), this.Z + 0.05); if (!hm.run.flags.rvBust) { hm.run.flags.rvBust = 1; UI.toast('牠被看到了！人會把牠請出去。花就在那裡，趁現在', 3600); }
    this.busyT = 99; while (this.by === n && n.pin) { yield; this.fa = Math.atan2(n.y - o.y, n.x - o.x); if (!this.held) o.play = { n: 'crouch', o: { np: 0.5, eo: 1.25, er: 1, el: 1, ef: 0.5, lid: 0, cam: 0.4, hp: 0.2 }, psi: this.fa, k: 2.4 }; } this.busyT = 0;
  }
  // 被抱在手上
  carried(dt) { const n = this.held, o = this.oc, d = n.dir; void dt; o.x = n.x + (d === 'left' ? -2.6 : d === 'right' ? 2.6 : 0); o.y = n.y + (d === 'up' ? -1.4 : 1.4); o.h = 0.66; o.jump = null; o.hopZ = 0; o.moving = false; o.dir = d === 'up' ? 'up' : 'down'; o.play = { n: 'sit', o: { np: 1.02, hp: -0.1, eo: 0.6, lid: 0.5, er: 0.8, el: 0.8, ef: 0.3, ty: Math.sin(this.t * 5) * 0.8, arc: -0.4 }, psi: d === 'up' ? -1.2 : 1.2, k: 1.4 }; if (n.path && n.path.length) n.feel('worry', 'hug', 0.3); }

  // ---------- 勝負 ----------
  delivered() { const f = this.f; if (f.done) return; f.done = 'out'; if (!this.scored) this.win('out'); if (!this.over) { this.over = 0.01; if (this.on && !this.held && this.job !== 'wait') this.begin('quit', this.giveUp()); } }
  win(how) {
    if (this.scored) return; this.scored = 'win'; const hm = this.hm, run = hm.run, R = hrOf(run), n = (R.win[this.id] = (R.win[this.id] || 0) + 1); hm.stats.rvWin = (hm.stats.rvWin || 0) + 1; if (how === 'evict') hm.stats.rvEvict = (hm.stats.rvEvict || 0) + 1; run.cans += 5; const D = run.duel && run.duel.cur; if (D && !D.done && MASTERS[D.i] && MASTERS[D.i].id === this.id) D.hrW = (D.hrW || 0) + 1; SFX.play('heart'); vibrate(40); this.winAt = hm.t; this.winHow = how; this.cardT = how === 'out' ? 1.6 : 1.2; this.cardN = n;
    if (typeof checkAchievements === 'function') checkAchievements(run);
  }
  lose() {
    if (this.scored) { this.job = 'gone'; this.on = false; return; } this.scored = 'lose'; this.over = 0.01; this.f.done = 'lost'; this.oc.carry = []; const hm = this.hm, run = hm.run, R = hrOf(run); hm.S.got[this.f.id] = run.nightIdx || 0; R.lose[this.id] = (R.lose[this.id] || 0) + 1; const D = run.duel && run.duel.cur; if (D && !D.done && MASTERS[D.i] && MASTERS[D.i].id === this.id) D.hrL = (D.hrL || 0) + 1; this.job = 'gone'; this.on = false; this.off = true; SFX.play('fail');
    UI.toast(`${this.name}把${FLOWERS[this.f.t].name}叼走了……${R.lose[this.id] > 1 && this.C.hint ? '（' + this.C.hint + '）' : '下次再跟牠算帳！'}`, 4200);
  }
}
Object.setPrototypeOf(HomeRival.prototype, HomeDuo.prototype);
