// ================= 屋子裡會動的東西：狗、掃地機器人、寵物攝影機、智慧音箱 =================
const hmDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) / TS;

// ---------- 小柴：看不到的時候用聞的 ----------
// 睡覺也在聞。嘴上叼著花更好聞；騎著掃地機器人、站在高的地方比較聞不到。聞到了 → 爬起來一路嗅過來 → 找到就叫。
// 躲在沙發底下，牠會把整張臉塞進來；拍一下鼻子牠就嚇跑了。跟小柴是朋友的話，牠只會舔你。
class HomeDog extends Dog {
  constructor(hm, bed) { super(bed.x * TS, bed.z * TS); this.hm = hm; this.bed = bed; this.isDog = true; this.path = []; this.nose = 0; this.keen = 1; this.keenT = 0; this.script = null; this.hidden = false; this.ang = 0; this.pl = null; this.charmT = 0; this.mode = 'nap'; }
  get friend() { const h = this.hm; return !!(h.run.flags.shibaFriend || h.dogPal || h.sc.dogPal || this.charmT > 0); }
  begin(g, mode) { this.path = []; this.moving = false; this.pl = null; this.look = undefined; this.mode = mode; if (this.state === 'sleep') this.state = 'awake'; this.script = g; g.next(); }
  update(dt, hm) {
    super.update(dt); if (this.charmT > 0) this.charmT -= dt; if (this.keenT > 0) { this.keenT -= dt; if (this.keenT <= 0) this.keen = 1; }
    if (!this.script) this.begin(this.life(hm), 'nap'); const r = this.script.next(dt); if (r.done) this.script = null;
    if (!this.hidden && this.moving) { this.clk = (this.clk || 0) - dt; if (this.clk <= 0) { this.clk = 0.16; if (hmDist(this, hm.cat) < 5.5) SFX.tone(1500 + Math.random() * 500, 0.02, { vol: 0.012, type: 'triangle' }); } }   // 指甲踩在地板上噠噠噠
  }
  *wait(t, f) { while (t > 0) { const dt = yield; t -= dt; if (f && f(dt, t) === false) return; } }
  route(x, z) { const X = x * TS, Y = z * TS; this.path = walkRound(this.hm, { x: this.x, y: this.y }, X, Y) || [[X, Y]]; }
  // 目標動了才重新找路，不然會一直在原地來回
  toward(x, z) { x = clamp(x, 0.45, this.hm.W - 0.45); z = clamp(z, 0.45, this.hm.L - 0.45); if (this.path.length && this.rt && Math.hypot(x - this.rt[0], z - this.rt[1]) < 0.35) return; this.rt = [x, z]; this.route(x, z); }
  // 走一步；前面是花喵就停
  step(dt, sp, stop = 0.72) {
    const p = this.path[0]; if (!p) { this.moving = false; return true; } const c = this.hm.cat, dx = p[0] - this.x, dy = p[1] - this.y, d = Math.hypot(dx, dy), st = sp * dt; if (!c.top && !c.jump && !c.und && !this.hm.held) { const cx = c.x - this.x, cy = c.y - this.y, q = Math.hypot(cx, cy) / TS; if (q < stop && cx * dx + cy * dy > 0) { this.moving = false; return true; } }
    if (d <= st) { this.x = p[0]; this.y = p[1]; this.path.shift(); } else { this.x += dx / d * st; this.y += dy / d * st; this.ang = Math.atan2(dy, dx); this.dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; } this.moving = this.path.length > 0; return !this.path.length;
  }
  *go(x, z, sp = 30) { this.route(x, z); for (let k = 0; k < 14;) { const dt = yield; k += dt; if (this.step(dt, sp, 0.5)) return; } this.moving = false; }
  face(x, y) { const dx = x - this.x, dy = y - this.y; this.ang = Math.atan2(dy, dx); this.dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; }
  // 聞不聞得到
  smell(dt) {
    const hm = this.hm, c = hm.cat, d = hmDist(this, c), same = hm.room(c.y / TS) === hm.room(this.y / TS), fr = c.carry.filter(f => FLOWERS[f.t].fragrant).length; let R = (1.55 + c.carry.length * 0.3 + fr * 0.9) * this.keen; if (!same) R *= 0.5; if (hm.ride) R *= 0.55; if ((c.h || 0) > 0.8) R *= 0.7; if (hm.hs) R *= hm.hs.k === 'quilt' || hm.hs.k === 'nest' ? 0.45 : 0.8; if (giftOn(hm.run, 'scent')) R *= 0.22;   // 噴了香水
   
    if (c.inv > 0 || hm.held || hm.nap || d > R) this.nose = Math.max(0, this.nose - dt * 0.35); else this.nose += dt * (0.3 + 0.75 * (1 - d / R)) * (0.45 + 0.55 * hm.pawsMult()); return this.nose >= 1;
  }
  bark(hm) { this.barkT = 1.1; this.emote = 'ex'; this.emoteT = 1.1; this.cool = 4; SFX.at('bark', this, 0.55); vibrate([30, 40, 30]); hm.noise(this.x, this.y, 10 * TS, 'dog'); if (!hm.tips.hdog) { hm.tips.hdog = 1; UI.toast('小柴在叫！林先生要過來看了。跑遠一點，牠就聞不到了', 3400); } }
  *life(hm) {
    for (;;) { if (Math.hypot(this.x / TS - this.bed.x, this.y / TS - this.bed.z) > 0.25) { this.state = 'awake'; yield* this.go(this.bed.x, this.bed.z, 26); this.dir = 'right'; yield* this.wait(0.7); } this.state = 'sleep'; this.dir = 'right'; this.mode = 'nap'; for (;;) { const dt = yield; if (this.smell(dt)) break; } yield* this.wakeUp(hm); }
  }
  *wakeUp(hm) { this.state = 'awake'; this.nose = 0; this.emote = 'q'; this.emoteT = 1.2; SFX.at('q', this); this.face(hm.cat.x, hm.cat.y); yield* this.wait(0.75); if (this.friend) yield* this.greet(hm); else yield* this.track(hm); }
  // 一路嗅過去
  *track(hm) {
    this.mode = 'track'; let t = 0, lost = 0, re = 0, sn = 0, up = 0; const c = hm.cat; for (;;) {
      const dt = yield; t += dt; re -= dt; sn -= dt; const d = hmDist(this, c), h = c.und; if (sn <= 0) { sn = 0.3 + Math.random() * 0.2; if (d < 6) SFX.noise(0.05, { vol: 0.05, freq: 1900 }); }
      if (re <= 0) { re = 0.4; let tx = c.x / TS, tz = c.y / TS; if (h) { const s = this.side(hm, h); this.nq = s; tx = s[0]; tz = s[1]; } this.toward(tx, tz); }
      const there = this.step(dt, 24); if (d > 3.3 && !h) lost += dt; else lost = Math.max(0, lost - dt); if (lost > 1.9 || t > 16) { this.moving = false; this.emote = 'dots'; this.emoteT = 1.3; yield* this.wait(1.1); return; }
      if (h && this.nq && Math.hypot(this.x / TS - this.nq[0], this.y / TS - this.nq[1]) < 0.16) { yield* this.nosey(hm, h, this.nq[2]); return; }
      if (!h && (c.h || 0) > 0.55 && there && d < 1.9) { up += dt; this.face(c.x, c.y); if (up > 1.6) { yield* this.found(hm); return; } }
      if (!h && (c.h || 0) <= 0.55 && !c.jump && c.inv <= 0 && d < 1.05) { yield* this.found(hm); return; }
    }
  }
  // 從哪一邊把臉塞進去：離貓近、站得下的那一側（北邊、東邊、西邊）
  side(hm, h) { const c = hm.cat, X = c.x / TS, Z = clamp(c.y / TS, h.z0 + 0.25, h.z1 - 0.25), L = [[Math.max(h.x1 + 0.4, X + 1.06), Z, 'left'], [Math.min(h.x0 - 0.4, X - 1.06), Z, 'right'], [clamp(X + 0.5, h.x0 + 0.2, h.x1 - 0.2), h.z0 - 0.4, 'down']]; let b = L[2], bs = 1e9; for (const s of L) { if (hm.npcSolid(s[0] * TS, s[1] * TS) && Math.abs(s[0] - (h.x0 + h.x1) / 2) > 0.1 && (s[0] < 0.4 || s[0] > hm.W - 0.4)) continue; const q = Math.hypot(s[0] - X, s[1] - Z) + (s[2] === 'down' ? 1.2 : 0) + Math.hypot(s[0] - this.x / TS, s[1] - this.y / TS) * 0.12; if (q < bs) { bs = q; b = s; } } return b; }
  *found(hm) { this.moving = false; const c = hm.cat; this.face(c.x, c.y); for (let i = 0; i < 2; i++) { this.bark(hm); yield* this.wait(1.25, () => { if (hmDist(this, c) < 2.4) this.face(c.x, c.y); }); } this.nose = 0; yield* this.wait(2.2, () => { if (hmDist(this, c) < 3) this.face(c.x, c.y); }); this.keen = 0.5; this.keenT = 14; }
  // 整張臉塞進沙發底下
  *nosey(hm, h, side = 'down') {
    const c = hm.cat; this.moving = false; this.dir = side; this.mode = 'nosey'; this.nh = h; this.nside = side !== 'down'; this.bopped = 0; this.pl = { n: 'crouch', o: Object.assign({}, DOG_NOSEY), psi: side === 'left' ? Math.PI - 0.12 : side === 'right' ? 0.12 : 1.35 }; if (!hm.tips.bop) { hm.tips.bop = 1; UI.toast(this.friend ? '是小柴！牠把臉塞進來了' : '小柴把臉塞進來了！靠過去拍牠的鼻子', 3200); }
    let t = 0, sn = 0; for (;;) {
      const dt = yield; t += dt; sn -= dt; if (sn <= 0) { sn = 0.26; SFX.noise(0.06, { vol: 0.09, freq: 1500 }); } this.pl.o.ty = Math.sin(this.t * 15) * 0.4; if (c.und === h && this.nside) { const Z = clamp(c.y / TS, h.z0 + 0.25, h.z1 - 0.25) * TS; this.y += clamp(Z - this.y, -9 * dt, 9 * dt); const X = (side === 'left' ? Math.max(h.x1 + 0.4, c.x / TS + 1.06) : Math.min(h.x0 - 0.4, c.x / TS - 1.06)) * TS; this.x += clamp(X - this.x, -34 * dt, 34 * dt); }
      if (this.bopped) { this.pl = { n: 'crouch', o: Object.assign({}, DOG_NOSEY, { eo: 0.05, arc: -0.4, mo: 0.4, sniff: 0, tb: -0.4, ty: 0 }), psi: this.pl.psi, k: 3 }; const bx = side === 'left' ? 1 : side === 'right' ? -1 : 0; yield* this.wait(0.3, dt => { this.x += bx * 1.5 * TS * dt; if (!bx) this.y -= 1.5 * TS * dt; }); this.pl = { n: 'stand', o: { np: 1.0, hp: 0.3, eo: 1.1, er: 0.8, el: 0.8, mo: 0.5, cy: 15.4, tb: -0.6, ty: 0 }, psi: this.pl.psi }; this.emote = 'ex'; this.emoteT = 1; yield* this.wait(0.4); this.pl = null; this.mode = 'nap'; this.nose = 0; this.keen = 0.35; this.keenT = 20; yield* this.go(this.bed.x, this.bed.z, 46); return; }
      if (c.und !== h) { this.pl = null; return; } if (t > 3.6) { this.pl = null; if (this.friend) { yield* this.lick(hm); return; } yield* this.found(hm); return; }
    }
  }
  bop(hm) { if (this.mode !== 'nosey' || this.bopped) return; this.bopped = 1; const c = hm.cat; c.dir = this.x > c.x ? 'right' : 'left'; c.play = { n: 'crouch', o: { ax: 17, ay: 5.4, az: 1.4, cam: 0.1, er: 0.6, el: 0.6 }, k: 2.6, psi: this.x > c.x ? 0.2 : Math.PI - 0.2 }; hm.pawT = 0.35; SFX.tone(620, 0.09, { to: 340, vol: 0.16, type: 'triangle' }); setTimeout(() => { SFX.tone(980, 0.16, { to: 620, vol: 0.12, type: 'sine' }); }, 90); vibrate(20); hm.fx.text(this.x, this.y - 14, '啪！', '#ffd25a'); hm.stats.bops = (hm.stats.bops || 0) + 1; }
  *lick(hm) { const c = hm.cat; this.emote = 'heart'; this.emoteT = 1.8; CATV.purrOnce(0.5, 1.2); hm.fx.hearts(c.x, c.y - 6, 5); yield* this.wait(1.8, () => { this.pl = { n: 'stand', o: { np: 0.2, hp: -0.2, mo: 0.4 + 0.2 * Math.sin(this.t * 9), tg: 1, ty: Math.sin(this.t * 17) * 0.8, tb: 0.5, smile: 1 } }; }); this.pl = null; }
  // 朋友：跑過來舔你，跟著你走一小段
  *greet(hm) {
    this.mode = 'greet'; const c = hm.cat; let t = 0, re = 0, n = 0; while (t < 9) { const dt = yield; t += dt; re -= dt; const d = hmDist(this, c); if (re <= 0) { re = 0.5; this.toward(c.x / TS, c.y / TS); } this.step(dt, 34, 0.85); if (d < 1.0 && !n) { n = 1; this.moving = false; this.face(c.x, c.y); yield* this.lick(hm); } if (d > 5) break; if (n && t > 6) break; } this.moving = false; this.nose = 0; this.keen = 0.2; this.keenT = 25;
  }
  // 棉被裡有東西在動：以為是玩具，撲在床邊聞；不動的話牠就覺得無聊了
  *pounce(hm) {
    this.mode = 'pounce'; const H = hm.hs, q = H && H.q; if (!q) return; this.emote = 'heart'; this.emoteT = 1.2; yield* this.go(clamp(H.x, q.x0 + 0.3, q.x1 - 0.1), 3.98, 46); this.moving = false; let still = 0, mv = 0, n = 0, bk = 0; if (!hm.tips.pounce) { hm.tips.pounce = 1; UI.toast(this.friend ? '小柴以為棉被裡有玩具！' : '小柴以為棉被裡有玩具！不要動，牠就會覺得無聊', 3200); }
    while (hm.hs && hm.hs.k === 'quilt' && n < 9) { const dt = yield; n += dt; const L = hm.hs; if (!L || L.k !== 'quilt') break; const go = L.mv > 0.35; still = go ? 0 : still + dt; if (go) mv += dt; bk -= dt; this.face(L.x * TS, L.z * TS); this.dir = 'up'; this.pl = { n: 'bow', o: { ty: Math.sin(this.t * 19) * 0.8, tb: 0.7, mo: 0.4, smile: 1, cy: 8 + Math.abs(Math.sin(this.t * 6)) * 3 }, psi: -Math.PI / 2 + 0.3 }; if (go && bk <= 0) { bk = 0.8; SFX.tone(420, 0.07, { to: 300, vol: 0.1, type: 'triangle' }); hm.fx.text(this.x, this.y - 16, '汪？', '#ffe2a8', 0.7); } if (still > 1.7) break; if (mv > 2.4 && !this.friend) { this.pl = null; yield* this.found(hm); return; } } this.pl = null; this.emote = 'dots'; this.emoteT = 1.2; yield* this.wait(0.9); this.nose = 0; this.keen = 0.4; this.keenT = 14; hm.lumpC = hm.t + 9; yield* this.go(this.bed.x, this.bed.z, 26);
  }
  // 追雷射筆的紅點
  *dotRun(hm) { this.mode = 'toy'; this.emote = 'ex'; this.emoteT = 1; this.nose = 0; let k = 0, re = 0; while (hm.dot && k < 11) { const dt = yield; k += dt; re -= dt; const D = hm.dot; if (!D) break; if (re <= 0) { re = 0.22; this.toward(D.x, D.z); } const at = Math.hypot(this.x / TS - D.x, this.y / TS - D.z); if (at < 0.42) { this.moving = false; this.face(D.x * TS, D.z * TS); this.pl = { n: 'bow', o: { ty: Math.sin(this.t * 22) * 0.9, tb: 0.8, smile: 1, cy: 7.6 }, psi: this.dir === 'left' ? Math.PI - 0.5 : 0.5 }; D.hit = (D.hit || 0) + dt; } else { this.pl = null; this.step(dt, 58, 0.3); } } this.pl = null; this.moving = false; this.emote = 'q'; this.emoteT = 1.2; yield* this.wait(1.4); this.keen = 0.35; this.keenT = 20; }
  // 掉在地上的零食
  *eat(hm, x, z, T = 11) { this.emote = 'heart'; this.emoteT = 1.4; yield* this.go(clamp(x, 0.6, hm.W - 0.6), clamp(z + 0.15, 0.6, hm.L - 0.6), 48); let cr = 0; yield* this.wait(T, dt => { cr -= dt; if (cr <= 0) { cr = 0.24; SFX.noise(0.04, { vol: 0.07, freq: 2600 }); } this.pl = { n: 'sniffStand', o: { np: -0.72, hp: -0.7 + Math.sin(this.t * 14) * 0.08, cy: 10.8, py: 13.8, mo: 0.2 + 0.2 * Math.sin(this.t * 14), tb: 0.6, ty: Math.sin(this.t * 13) * 0.55 } }; }); this.pl = null; this.nose = 0; this.keen = 0.4; this.keenT = 18; }
  // 會叫的玩具：叼著跑來跑去
  *toy(hm, o) { this.emote = 'heart'; this.emoteT = 1.2; yield* this.go(o.x, o.z, 46); let sq = 0; const R = [[0.8, 0.3], [-0.7, 0.4], [0.3, -0.7], [-0.4, -0.3]]; for (let i = 0; i < 4; i++) { const p = R[i], x = clamp(o.x + p[0], 0.6, hm.W - 0.6), z = clamp(o.z + p[1], 0.6, hm.L - 0.6); this.route(x, z); for (let k = 0; k < 2.2;) { const dt = yield; k += dt; sq -= dt; if (sq <= 0) { sq = 0.42; hmSqueak(0.07); } if (this.step(dt, 40)) break; } } o.x = this.x / TS + (this.dir === 'left' ? -0.35 : 0.35); o.z = this.y / TS + 0.05; this.moving = false; yield* this.wait(1.2); this.nose = 0; this.keen = 0.5; this.keenT = 12; }
  // 跟主人出門、回來
  *ready(hm, x, z) { this.mode = 'lead'; this.emote = 'heart'; this.emoteT = 1.6; yield* this.go(x, z, 44); for (;;) { yield; this.dir = 'down'; this.pl = { n: 'stand', o: { ty: Math.sin(this.t * 18) * 0.8, tb: 0.5, mo: 0.4, smile: 1, cam: 0.3 } }; } }
  *out(hm, x) { this.mode = 'lead'; for (let k = 0; k < 5 && !(hm.doorT > 0); ) { k += yield; this.dir = 'down'; this.pl = { n: 'stand', o: { ty: Math.sin(this.t * 18) * 0.8, tb: 0.5, smile: 1 } }; } this.pl = null; yield* this.wait(0.3); this.path = [[x * TS, (hm.L + 1.7) * TS]]; for (let k = 0; k < 6;) { const dt = yield; k += dt; if (this.step(dt, 30)) break; } this.hidden = true; for (;;) yield; }
  *home(hm, x) { this.mode = 'lead'; this.hidden = false; this.x = x * TS; this.y = (hm.L + 1.7) * TS; for (let k = 0; k < 5 && !(hm.doorT > 0); ) { k += yield; this.dir = 'up'; } yield* this.wait(0.25); this.path = [[x * TS, (hm.L - 1.2) * TS]]; for (let k = 0; k < 6;) { const dt = yield; k += dt; if (this.step(dt, 34)) break; } yield* this.wait(0.8, () => { this.dir = 'left'; this.pl = { n: 'stand', o: { ty: Math.sin(this.t * 40) * 0.5, hr: Math.sin(this.t * 40) * 0.5, cy: 14.4 + Math.sin(this.t * 40) * 0.4 } }; }); this.pl = null; this.keen = 1.5; this.keenT = 13; const b = hm.D.bowl; if (b) { yield* this.sniffTo(hm, b.x + 0.55, b.z + 0.05); if (this.mode === 'lead') { let cr = 0; yield* this.wait(3.4, dt => { cr -= dt; if (cr <= 0) { cr = 0.2; SFX.noise(0.03, { vol: 0.05, freq: 900 }); } this.dir = 'left'; this.pl = { n: 'sniffStand', o: { np: -0.7, hp: -0.6, cy: 11, tg: 0.6, mo: 0.25, tb: 0.5 } }; }); this.pl = null; } } }
  // 本來在院子裡睡覺：從自己的狗門鑽進來
  *arrive(hm, T) {
    this.mode = 'lead'; this.hidden = true; const g = hm.D.gate, c = hm.cat; yield* this.wait(T); for (let k = 0; k < 14 && Math.hypot(c.x / TS - g.x, c.y / TS - g.z) < 1.5 && !c.top; ) k += yield; hm.flap = 0.9; SFX.play('door'); UI.toast(this.friend ? '叩啦！小柴也從狗門鑽進來了。牠是你的朋友' : '叩啦！小柴也從狗門鑽進來了', 2600);
    this.hidden = false; this.x = g.x * TS; this.y = (hm.L + 0.1) * TS; this.dir = 'up'; this.path = [[g.x * TS, (hm.L - 1.15) * TS]]; for (let k = 0; k < 4;) { const dt = yield; k += dt; if (this.step(dt, 30)) break; } yield* this.wait(0.8, () => { this.dir = 'left'; this.pl = { n: 'stand', o: { ty: Math.sin(this.t * 40) * 0.5, hr: Math.sin(this.t * 40) * 0.5, cy: 14.4 + Math.sin(this.t * 40) * 0.4 } }; }); this.pl = null; this.keen = 1.15; this.keenT = 12; yield* this.sniffTo(hm, this.bed.x, this.bed.z);
  }
  // 邊走邊聞，聞到就改追
  *sniffTo(hm, x, z) { this.route(x, z); for (let k = 0; k < 12;) { const dt = yield; k += dt; if (this.smell(dt)) { yield* this.wakeUp(hm); return; } if (this.step(dt, 26)) return; } }
}
const DOG_NOSEY = { cy: 6.2, py: 13.4, np: -0.42, hp: 0.3, nl: 8.4, ax: 12.5, bx: 12, er: 0.9, el: 0.9, ef: 0.6, eo: 1, tb: 0.7, sniff: 1, cam: 0.12 };   // 屁股翹高高、下巴貼在地上
function hmSqueak(v = 0.13) { SFX.tone(1150, 0.09, { to: 1850, vol: v, type: 'square' }); SFX.tone(1700, 0.1, { delay: 0.1, to: 980, vol: v * 0.8, type: 'square' }); }

// ---------- 掃地機器人 ----------
// 自己亂跑，撞到東西就轉彎。貓可以坐上去：推搖桿它就往那邊開；別人看到只會覺得是機器人在打掃
class RoboVac {
  constructor(hm, o) { Object.assign(this, { hm, x: o.x, z: o.z, dock: o, a: Math.PI / 2, on: false, v: 0, t: 0, left: 0, bump: 0, rest: 0, want: null, home: null, col: '#58c8b4' }); }
  hit(x, z, tall) {
    const hm = this.hm, r = 0.27, c = hm.cat; tall = tall || !!this.oc; if (hm.wallAt(x, z, r - 0.11)) return 1; for (const b of hm.F) if (!b.soft && b.y0 < (tall ? 0.98 : 0.2) && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return 1;
    for (const p of hm.posts) if (Math.hypot(p.o.x / TS - x, p.o.y / TS - z) < r + p.w + 0.01) return 1; for (const n of [...hm.folk, ...hm.pets]) if (n !== this && !n.hidden && n.x !== undefined && n.y !== undefined && !(n.sitK > 0.6) && Math.hypot(n.x / TS - x, n.y / TS - z) < r + 0.34) return n; if ((!tall || this.oc) && !c.top && !c.jump && Math.hypot(c.x / TS - x, c.y / TS - z) < r + 0.32) return 2; return 0;
  }
  start(T = 46) { if (this.on) return; this.on = true; this.home = null; this.left = T; this.v = 0; this.want = null; [660, 880, 1175].forEach((f, i) => SFX.tone(f, 0.09, { delay: i * 0.1, vol: 0.09, type: 'sine' })); }
  back() { if (!this.on || this.home) return; const X = this.dock.x * TS, Y = (this.dock.z + 0.5) * TS; this.home = (walkRound(this.hm, { x: this.x * TS, y: this.z * TS }, X, Y) || [[X, Y]]).map(p => [p[0] / TS, p[1] / TS]).concat([[this.dock.x, this.dock.z]]); }
  pick() { let b = 0, bs = -1; for (let i = 0; i < 16; i++) { const a = Math.random() * TAU; let d = 0.3; while (d < 4.5 && !this.hit(this.x + Math.cos(a) * d, this.z + Math.sin(a) * d, this.hm.ride === this)) d += 0.25; const s = d * (0.5 + Math.random()); if (s > bs) { bs = s; b = a; } } this.want = b; }
  update(dt) {
    this.t += dt; if (this.bump > 0) this.bump -= dt; if (this.rest > 0) this.rest -= dt; const hm = this.hm; if (!this.on) { this.v = 0; return; } const ride = hm.ride === this, V = ride ? Input.vector() : { mag: 0 }; this.left -= dt; if (this.left <= 0 && !this.home) { this.back(); if (ride) UI.toast('快沒電了，它要自己回去充電', 2200); }
    this.hum = (this.hum || 0) - dt; if (this.hum <= 0) { this.hum = 0.11; const d = Math.hypot(hm.cat.x / TS - this.x, hm.cat.y / TS - this.z); if (d < 7) SFX.noise(0.12, { vol: 0.02 * (1 - d / 8), freq: 420 }); }
    let sp = 1.15; if (this.home) { const p = this.home[0]; if (!p) { this.on = false; this.home = null; this.x = this.dock.x; this.z = this.dock.z; this.a = Math.PI / 2; this.rest = 8; [880, 660].forEach((f, i) => SFX.tone(f, 0.12, { delay: i * 0.12, vol: 0.08 })); if (ride) hm.rideOff(); return; } const dx = p[0] - this.x, dz = p[1] - this.z, d = Math.hypot(dx, dz); if (d < 0.07 || (this.home.length === 1 && d < 0.12)) { this.home.shift(); return; } const w = wrapA(Math.atan2(dz, dx) - this.a); this.a += clamp(w, -3.4 * dt, 3.4 * dt); const q = Math.min(d, (Math.abs(w) > 0.7 ? 0.15 : 1.3) * dt); this.x += dx / d * q; this.z += dz / d * q; this.v = 1; return; }
    if (V.mag > 0.3) { const w = wrapA(Math.atan2(V.y, V.x) - this.a); this.a += clamp(w, -3.6 * dt, 3.6 * dt); sp = Math.abs(w) > 1.1 ? 0.3 : 2.0; this.want = null; } else if (this.want !== null) { const w = wrapA(this.want - this.a); this.a += clamp(w, -2.6 * dt, 2.6 * dt); sp = 0; if (Math.abs(w) < 0.05) this.want = null; }
    this.v += (sp - this.v) * Math.min(1, dt * 5); const st = this.v * dt, nx = this.x + Math.cos(this.a) * st, nz = this.z + Math.sin(this.a) * st, h = this.hit(nx, nz, ride); if (!h) { this.x = nx; this.z = nz; return; }
    if (this.v > 0.5 && this.bump <= 0) { this.bump = 0.5; SFX.tone(150, 0.07, { vol: 0.12, type: 'triangle', to: 90 }); if (ride) vibrate(12); if (h && h.nudged) h.nudged(this); } if (V.mag > 0.3) { if (!this.hit(nx, this.z, ride)) this.x = nx; else if (!this.hit(this.x, nz, ride)) this.z = nz; this.v *= 0.86; } else { this.v = 0; if (this.want === null) this.pick(); }
  }
  // 坐在上面的貓
  carry(dt) { const c = this.hm.cat; c.t += dt; c.moving = c.running = false; c.top = true; c.h = 0.17; c.pose = null; c.x = this.x * TS; c.y = this.z * TS + 0.5; const a = wrapA(this.a); c.dir = Math.abs(Math.cos(a)) > 0.7 ? (Math.cos(a) > 0 ? 'right' : 'left') : Math.sin(a) > 0 ? 'down' : 'up'; if (!(this.hm.pawT > 0)) c.play = { n: 'sit', o: { np: 1.1, eo: 0.75, lid: 0.25, tb: 0.2, ty: Math.sin(c.t * 1.3) * 0.3, hr: Math.sin(c.t * 40) * (this.bump > 0.3 ? 0.2 : 0) }, psi: a, k: 1.4 }; }
  draw(F) { const r = Math.round(-this.a / TAU * 32) / 32 * TAU + Math.PI / 2; if (!MDL.has('robot')) return; F.lit.push({ mesh: hideMesh('robot', PROP_S.robot, r), img: MDL.img.robot, sh: true, o: { off: [this.x, 0, this.z], fat: 0.008 } }); groundQuad(F.decal, this.x, this.z + 0.02, 0.72, 0.62, 0, [1, 1, 1, 0.7], 0.006); if (this.on) { const p = 0.5 + 0.5 * Math.sin(this.t * 5); glowQuad(F.glow, this.x, 0.2, this.z + 0.06, 0.3, [0.35, 0.9, 0.8, 0.14 + p * 0.12]); } }
}

// ---------- 寵物攝影機：主人不在家的時候才會開 ----------
class HomeCam {
  constructor(hm, o) { Object.assign(this, { hm, x: o.x * TS, y: o.z * TS, h: o.h, type: 'cam', key: 'cam', on: false, turned: false, susp: 0, t: 0, blind: false, hidden: false, half: 0.4, range: 6.4 * TS, ang: Math.PI / 2, a0: o.a === undefined ? Math.PI / 2 : o.a, sw: o.sw || 0.8, notice: 1.15, state: 'cam', sitK: 0 }); }
  active() { return this.on && !this.turned; } eye3() { return [this.x / TS, this.h + 0.12, this.y / TS + 0.12]; }
  update(dt) { this.t += dt; if (!this.active()) { this.susp = 0; return; } if (this.lure) { const o = this.lure.oc; this.ang = angTurn(this.ang, clamp(wrapA(Math.atan2(o.y - this.y, o.x - this.x) - this.a0), -this.sw - 0.25, this.sw + 0.25) + this.a0, dt * 2.4); return; } if (this.susp < 0.35) this.ang = this.a0 + Math.sin(this.t * 0.52) * this.sw; else { const c = this.hm.cat, w = clamp(wrapA(Math.atan2(c.y - this.y, c.x - this.x) - this.a0), -this.sw - 0.1, this.sw + 0.1) + this.a0; this.ang = angTurn(this.ang, w, dt * 0.9); } }
  spot() { SFX.tone(1760, 0.07, { vol: 0.1 }); SFX.tone(1760, 0.07, { vol: 0.1, delay: 0.14 }); }
  onFull(hm) { this.susp = 0; this.blindT = 6; this.on = false; if (hm.D.camCaught) hm.D.camCaught(hm, this); }
}

// ---------- 智慧音箱：對著它喵一聲，不知道它會聽成什麼 ----------
class HomeSpeaker {
  constructor(hm, o) { Object.assign(this, { hm, x: o.x, z: o.z, h: o.h, n: 0, cool: 0, glow: 0, line: null, lt: 0, L: o.cmds }); }
  say(s, d = 2.8, col = '#8fe6da') { this.line = { s, d, col }; this.lt = 0; this.glow = 1; [523, 659, 784].forEach((f, i) => SFX.tone(f, 0.08, { delay: i * 0.07, vol: 0.07, type: 'sine' })); }
  update(dt) { if (this.cool > 0) this.cool -= dt; this.glow = Math.max(0, this.glow - dt * 0.35); if (this.line) { this.lt += dt; if (this.lt > this.line.d) this.line = null; } }
  meow() { if (this.cool > 0) return; this.cool = 7; const hm = this.hm, c = hm.cat; CATV.say('mew', { vol: 0.8 }); c.play = { n: 'sit', o: { mo: 0.8, np: 1.15, hp: 0.12 }, k: 2 }; hm.pawT = 0.5; hm.stats.voice = (hm.stats.voice || 0) + 1; const k = this.L[this.n++ % this.L.length]; setTimeout(() => { if (homeLive() === hm) k(hm, this); }, 750); }
}
// 音箱說的話：一小條字，貼在它上面
function hmVoice(g, W, H, sp) { const l = sp.line; if (!l) return; const a = clamp(Math.min((l.d - sp.lt) / 0.25, sp.lt / 0.15), 0, 1); if (a <= 0) return; const [sx, sy] = GL3.project(sp.x, sp.h + 0.75, sp.z), fs = clamp(W * 0.036, 12, 16); g.save(); g.globalAlpha = a; g.font = `700 ${fs}px ${BOLD_FONT}`; const tw = Math.min(W - 24, g.measureText(l.s).width + fs * 2.9), hh = fs * 2, x = clamp(sx, tw / 2 + 8, W - tw / 2 - 8), y = clamp(sy, 128, H - 260); g.fillStyle = 'rgba(16,30,44,0.9)'; CM.rr(g, x - tw / 2, y - hh / 2, tw, hh, hh / 2); g.fill(); g.strokeStyle = l.col; g.lineWidth = 2; g.stroke(); for (let i = 0; i < 4; i++) { const q = 0.3 + 0.7 * Math.abs(Math.sin(sp.lt * 7 + i * 1.3)); g.fillStyle = l.col; g.fillRect(x - tw / 2 + fs * (0.75 + i * 0.27), y - fs * 0.45 * q, fs * 0.15, fs * 0.9 * q); } g.fillStyle = '#f2fbff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(l.s, x - tw / 2 + fs * 2.15, y + 1); g.restore(); }

// ---------- 接到「家」裡 ----------
{
  const P = Home.prototype;
  Object.defineProperty(P, 'dog', { get() { return this.pets.find(p => p.isDog && !p.hidden) || null; } });
  P.rideOn = function (r) { const c = this.cat; this.mount = r; this.hopTo(r.x, r.z, 0.17); };
  P.rideOff = function () { const c = this.cat, r = this.ride; if (!r) return; this.ride = null; c.play = null; c.top = true; c.h = 0.17; const v = [Math.cos(r.a), Math.sin(r.a)]; let s = null; for (const [x, y] of [v, [-v[1], v[0]], [v[1], -v[0]], [-v[0], -v[1]], [0, 1]]) { s = this.dropSpot(x, y); if (s) break; } if (s) this.hopTo(s[0], s[1], s[2]); else { c.top = false; c.h = 0; } };
  // 被看到的速度：坐在機器人上、關燈、放音樂
  P.dangerMul = function (n) { return (this.ride ? (n.type === 'cam' ? 0.25 : 0.3) : 1) * (1 - 0.55 * (this.dimK || 0)) * (this.bless ? 0.85 : 1); };
  P.tickPets = function (dt) { const c = this.cat; if (this.mount && !c.jump) { this.ride = this.mount; this.mount = null; if (!this.ride.on) this.ride.start(40); if (!this.tips.ride) { this.tips.ride = 1; UI.toast('坐上掃地機器人了！推搖桿它就往那邊開，看起來就像它自己在打掃', 3800); } } for (const p of this.pets) p.update(dt, this); if (this.voice) this.voice.update(dt); const d = this.dimT > 0 ? 1 : 0; if (this.dimT > 0) this.dimT -= dt; this.dimK = (this.dimK || 0) + (d - (this.dimK || 0)) * Math.min(1, dt * 6); if (this.musT > 0) { this.musT -= dt; hmMusic(this, dt); } for (const e of this.eyes) e.update(dt, this); };
}
// 收音機裡的老歌（自己編的五聲音階小調，慢慢的，帶一點抖）
const OLD_SONG = [9, 12, 14, 12, 9, 7, 9, -1, 7, 9, 12, 9, 7, 4, 2, -1, 4, 7, 9, 7, 4, 2, 4, -1, 2, 4, 7, 4, 2, 0, -3, -1];
function hmOldSong(hm) { hm.mt = 0.42; const i = hm.mi = (hm.mi || 0) + 1, n = OLD_SONG[i % OLD_SONG.length]; if (n > -2) { const f = 262 * Math.pow(2, n / 12); if (n !== -1) for (let k = 0; k < 3; k++) SFX.tone(f * (1 + (k - 1) * 0.004), 0.46, { vol: 0.03, type: 'triangle', delay: k * 0.012 }); } if (i % 4 === 0) SFX.tone([131, 110, 98, 117][Math.floor(i / 8) % 4], 0.8, { vol: 0.05, type: 'sine' }); if (Math.random() < 0.2) SFX.noise(0.05, { vol: 0.012, freq: 3800 }); }
// 放鬆音樂：幾個和弦慢慢彈
function hmMusic(hm, dt) { hm.mt = (hm.mt || 0) - dt; if (hm.mt > 0) return; if (hm.song === 'old') { hmOldSong(hm); return; } hm.mt = 0.36; const i = hm.mi = (hm.mi || 0) + 1, C = [[262, 330, 392, 494], [220, 262, 330, 392], [175, 220, 262, 330], [196, 247, 294, 349]][Math.floor(i / 8) % 4]; SFX.tone(C[[0, 2, 1, 3, 2, 1, 3, 2][i % 8]] * (i % 8 === 6 ? 2 : 1), 0.5, { vol: 0.045, type: 'triangle' }); if (i % 8 === 0) SFX.tone(C[0] / 2, 1.2, { vol: 0.07, type: 'sine' }); }
