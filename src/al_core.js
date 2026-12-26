// ================= 開分店：一家一家談合作 =================
// 十位高手的鎮店花，貓都看過了。美玲決定正式上門：「我們，可以合作嗎？」
//   ・談合作的方法只有一種：替他顧一次店。每一家都在他自己的店裡，玩法都不一樣，不到一分鐘
//   ・做得好有三顆星。第一次做完，貓在契約上蓋一個手印，花喵的旗子就插上那家店的屋頂（花街）
//   ・合作的店每天傍晚都會分錢過來；星星越多，那家店越熱鬧、分得越多
//   ・想玩就玩、不玩也沒關係：什麼都不會扣
const AL = {}, AL_ZONE = {}, AL_PAY = { ji: 1500, rose: 2200, kui: 3200, liu: 4500, gui: 6000, kevin: 8000, bai: 10500, lin: 14000, peony: 19000, saint: 26000 }, AL_K = [0, 1, 1.5, 2.2];
function alOf(run) { return run.al || (run.al = { s: {}, paid: '', seen: 0, earn: 0 }); }
function alS(run, id) { return alOf(run).s[id] || { st: 0, n: 0 }; }
function alOk(run, id) { return msGot(run, id) && msOf(run).gift !== id; }   // 看過他的花、他也來花店聊過了
const alDone = (run, id) => alS(run, id).st > 0, alN = run => MS_IDS.filter(k => alDone(run, k)).length, alStars = run => MS_IDS.reduce((a, k) => a + alS(run, k).st, 0), alAny = run => MS_IDS.some(k => alOk(run, k));
const alPay = (run, id) => Math.round(AL_PAY[id] * AL_K[alS(run, id).st] / 10) * 10, alIncome = run => MS_IDS.reduce((a, k) => a + alPay(run, k), 0);
// 傍晚簽下來的約，馬上寫進存檔（就算在這裡關掉也還在）
function alSave(run) { try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d && d.run) { d.run.al = run.al; d.t = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(d)); Cloud.save(d); } } catch (e) { } }

// ---------- 在店裡演戲、走來走去的人 ----------
class AlMan extends MsWalker {
  constructor(hm, key, x, z, o = {}) { super(hm, key, Object.assign({ speed: 22 }, o)); this.extra = 0; this.robbed = 1; this.x = x * TS; this.y = z * TS; this.hidden = false; this.rest = o.rest || ['smile', 'idle']; this.act = null; this.psi = undefined; this.see = null; this.ang = o.ang === undefined ? Math.PI / 2 : o.ang; this.dir = angToDir(this.ang); this.fa = this.ang; this.bk = Math.random() * 4; }
  do(m, g, t = 2) { this.act = { m, g, t }; return this; }
  face(psi, see) { this.psi = psi; this.see = see || null; return this; }
  // 走一段：直直走（在店外面、街上）
  *stroll(pts, sp = 1) { for (const [x, z] of pts) yield* this.walkTo(x, z, sp); this.moving = false; }
  update(dt, hm) {
    super.update(dt, hm); const q = this.act; if (q && (q.t -= dt) > 0) this.feel(q.m, q.g); else { this.act = null; this.feel(this.rest[0], this.rest[1]); }
    if (this.moving && !this.see) { this.film = null; this.fa = this.ang; this.lk = undefined; return; } if (this.moving) this.fa = this.ang; else { const w = this.psi === undefined ? this.ang : this.psi; this.fa += clamp(wrapA(w - this.fa), -dt * 5, dt * 5); }
    const s = this.see, a = s ? Math.atan2((s.y / TS) - this.y / TS, (s.x - this.x) / TS) : this.fa, L = this.fa + clamp(wrapA(a - this.fa), -1.1, 1.1); this.lk = this.lk === undefined ? this.fa : this.lk + clamp(wrapA(L - this.lk), -dt * 6, dt * 6); this.film = { psi: this.fa, look: this.lk, lookY: s && s.h !== undefined ? clamp((s.h - 1.1) * 0.5, -0.5, 0.2) : 0, up: 0, k: 1, eo: this.shut };
  }
}

// ---------- 替他顧店 ----------
class WorkScene extends NightScene {
  constructor(run, id, ret) { super(clamp(run.night || 1, 1, 5)); Object.assign(this, { kind: 'work', run, id, ret, mode: 'zone', snapCam: true, waiting: false }); this.tips = new Proxy({}, { get: () => 1, set: () => true }); Object.assign(this.cat, { box: null, pose: null, top: false, h: 0, hidden: false, home: false, und: null, play: null, climb: null, jump: null, calm: true, inv: 0, carry: [] }); this.zone = new (AL_ZONE[id] || MsWork)(this, id); }
  update(dt) { this.fx.update(dt); if (this.done) return; if (!this.on1) { this.on1 = 1; this.zone.cine2(true); } this.zone.update(dt); if (this.zone && !this.done) this.zone.hud(); }
  render3D() { if (this.zone) this.zone.render3D(); }
  onAction() { this.zone.press('act'); }
  onSkill(id) { this.zone.press(id); }
  onWait() { }
  finish() { }
}
// 先把那家店的模型準備好，再走進去
function alGo(run, id, ret) { return MDL.only('s_' + id).then(() => setScene(new WorkScene(run, id, ret), 'work')); }
class MsWork extends MsHome {
  constructor(sc, id) {
    const B = MSHOP[id], W = AL[id], D = Object.create(B); Object.assign(D, { start: null, tick: null, bye: null, onCrash: null, onNoise: null, cover: null, see: null, spots: null, song: hm => (hm.ph === 'play' || hm.ph === 'teach' ? W.song || 'msji' : W.calm || 'day'), bumps: W.bumps || B.bumps });
    D.init = hm => { hm.AL = W; hm.pal = W.pal ? W.pal(hm) : new MsPal(hm, id); if (hm.king) hm.king.own = hm.king.own || 2; for (const f of hm.flowers) f.avail = true; W.set(hm); };
    D.draw = (hm, st, F, L, vis) => { if (B.draw) B.draw.call(B, hm, st, F, L, vis); else if (!hm.pal.off) hm.pal.draw(F); if (W.draw) W.draw(hm, F, L, vis); alDraw(hm, F, L); };
    D.overlay = (hm, g, w, h) => { if (W.over) W.over(hm, g, w, h); hm.pal.over(g, w, h); alOver(hm, g, w, h); }; const E = B.env; D.env = hm => (W.env ? W.env(hm, E ? E(hm) : {}) : E ? E(hm) : {});
    super(sc, D); this.ph = 'film'; this.id2 = id; this.score = 0; this.big = null; this.fcK = 1; const c = this.cat, p = W.cat; c.x = p[0] * TS; c.y = p[1] * TS; c.h = p[2] || 0; c.top = c.h > 0.05; c.dir = 'down'; this.g = this.flow(); this.g.next(); this.cine2(true);
  }
  // 不會被看到、不會被抓
  detect() { } seen() { return 0; } findTarget() { } noise() { } caught() { } action() { } skill() { } skills() { } leave() { }
  cine2(on) { if (typeof document !== 'undefined') document.body.classList.toggle('alcine', !!on); }
  // 鏡頭：直的、橫的各一組
  // 玩的時候鏡頭抬高一點，看得清楚地上；演戲的時候壓低，看得到臉
  tiltTo(a) { const k = this.ph === 'film' ? 0.56 : R3.W > R3.H ? a - 0.14 : a; this.tilt2 = this.tilt2 === undefined ? k : this.tilt2 + (k - this.tilt2) * Math.min(1, R3.dt * 2.2); }
  shotAt(x, z, zm, zw, zmw) { this.focus = R3.W > R3.H ? { x, z: zw === undefined ? z : zw, zoom: zmw || 1 } : { x, z, zoom: zm }; }
  man(key, x, z, o) { const m = new AlMan(this, key, x, z, o); this.folk.push(m); return m; }
  press(k) { if (this.wantBtn) { this.wantBtn(k); return; } if (this.AL.press && (this.ph === 'play' || this.ph === 'teach')) this.AL.press(this, k); }
  takeIn(fn) { this.fn = fn; Input.release(); Input.game = fn ? (t, e) => fn(t, e) !== false : null; }
  update(dt) {
    dt = Math.min(dt, 0.05); const c = this.cat; if (this.card) { this.t += dt; this.card.t += dt; c.t += dt; return; }
    if (this.free && (this.ph === 'play' || this.ph === 'teach') && !this.lock && !this.pose2) super.update(dt); else { this.t += dt; c.t += dt; c.moving = c.running = false; c.inv = 0; for (const n of this.folk) n.update(dt, this); }
    c.calm = true; this.pal.update(dt); if (this.big && (this.big.t += dt) > this.big.d) this.big = null; if (this.star) this.star.t += dt; if (this.fn && !Input.game && !UI.modalOpen) Input.game = (t, e) => this.fn(t, e) !== false; if (this.folk.some(n => n.gone2)) this.folk = this.folk.filter(n => !n.gone2);
    if (this.g && this.g.next(dt).done) this.g = null;
  }
  // ---------- 演戲 ----------
  *hold(t, f) { let u = 0; this.skip = 0; while (u < t) { const dt = yield; u += dt; if (f) f(dt, u); if (this.skip && u > 0.25 && this.ph === 'film') { this.skip = 0; return; } } }
  *say(n, s, m, g, t = 1.8) { if (n.say) { n.bub = null; n.say(s, t + 0.4); } else { n.peekSay = null; n.talk(s, t + 0.4); if (m) n.do(m, g || 'talk', t + 0.7); } yield* this.hold(t); if (n.peekSay) n.peekSay.t = Math.max(n.peekSay.t, n.peekSay.d - 0.2); }
  film(on) { this.ph = on ? 'film' : 'play'; document.body.classList.toggle('alplay', !on); this.cine2(on); if (on) this.takeIn(t => { if (t === 'down' || t === 'tap' || t === 'key') this.skip = 1; }); else this.takeIn(this.AL.input ? (t, e) => this.AL.input(this, t, e) : this.free ? null : () => { }); if (this.free && !on) { this.fn = null; Input.game = null; } }
  shout(s, d = 1.1, col) { this.big = { s, d, t: 0, col }; }
  *flow() {
    const W = this.AL, run = this.run, A = alOf(run); this.film(true); yield* W.intro(this, alS(run, this.id2).n);
    for (;;) {
      this.score = 0; this.over2 = false; this.star = null; W.reset(this); this.film(false); this.ph = 'teach'; if (W.teach) yield* W.teach(this); this.ph = 'play'; this.shout('開始！', 0.9); SFX.play('chime'); this.tml = W.time; W.start(this);
      while (this.tml > 0 && !this.over2) { const dt = yield; this.tml = Math.max(0, this.tml - dt); W.play(this, dt); if (this.tml < 5.01 && Math.ceil(this.tml) !== this.tk) { this.tk = Math.ceil(this.tml); if (this.tk > 0) SFX.tone(880, 0.05, { vol: 0.07 }); } }
      this.film(true); this.shout(this.over2 && this.fin >= 3 ? '三張都畫完了！' : '時間到！', 1.2); SFX.play('chime'); yield* W.end(this); const st = W.stars(this), S = A.s[this.id2] || (A.s[this.id2] = { st: 0, n: 0 }), was = S.st; S.n++; S.best = Math.max(S.best || 0, this.score); S.st = Math.max(S.st, st); const nw = Math.max(0, S.st - was), cans = nw * 15; if (cans) run.cans += cans; run.stats.alPlay = (run.stats.alPlay || 0) + 1; alSave(run); checkAchievements(run);
      yield* W.react(this, st); const pick = yield* this.result(st, was, cans); if (pick === 'again') { this.film(true); yield* this.hold(0.1); continue; } if (!was && st) yield* this.sign(); this.goBack(!was && st ? { flag: this.id2 } : st > was ? { up: this.id2 } : {}); return;
    }
  }
  // 星星、分到多少錢、要不要再來一次
  *result(st, was, cans) {
    this.star = { st, was, t: 0, cans }; this.film(true); let pick = null; const lb = st ? (this.goLb ? this.goLb() : '收工') : '再一次'; yield* this.hold(0.35 + st * 0.34 + 0.3); this.cine2(false); document.body.classList.add('alres'); UI.setAction(lb); UI.setSkills([{ id: 'other', label: st ? '再一次' : '先回去', n: '' }]); this.wantBtn = k => { pick = k; }; while (!pick) { const dt = yield; void dt; if (!UI.modalOpen) { UI.setAction(lb); UI.setSkills([{ id: 'other', label: st ? '再一次' : '先回去', n: '' }]); } } this.wantBtn = null; UI.setAction(null); UI.setSkills([]); document.body.classList.remove('alres'); SFX.play('ui'); this.star = null; return (pick === 'act') === !st ? 'again' : 'ok';
  }
  // 在契約上蓋手印
  *sign() {
    const W = this.AL, d = W.desk, c = this.cat, M = this.mas, E = this.lady, id = this.id2; this.film(true); this.shotAt(d.x, d.z + 0.55, d.zm || 0.72, d.z + 0.1, 0.9); if (W.toDesk) yield* W.toDesk(this);
    yield* this.say(M, W.deal[0], W.deal[1] || 'laugh', W.deal[2] || 'talk', 2.0); this.paper = { x: d.x, z: d.z, h: d.h, t: 0, on: 0 }; SFX.noise(0.12, { vol: 0.12, freq: 2400 }); yield* this.hold(0.5); if (E) yield* this.say(E, '花喵，這裡。……蓋一個。', 'smile', 'talk', 1.7);
    const psi = d.psi === undefined ? 0.75 : d.psi; yield* this.hold(0.75, (dt, u) => { c.play = { n: 'sit', o: { cam: 0.2, np: 0.5, hp: -0.5, ax: 9.6, ay: 9 + Math.sin(Math.min(1, u * 2) * 1.5) * 5, az: 1.6, eo: 0.9 }, psi, k: 1.6 }; }); yield* this.hold(0.22, () => { c.play = { n: 'sit', o: { cam: 0.1, np: 0.36, hp: -0.6, cy: 12.4, ax: 11.4, ay: 0, az: 1.4, eo: 0.9 }, psi, k: 3.4 }; });
    this.paper.on = 1; this.paper.st = this.t; SFX.play('knock'); SFX.tone(150, 0.16, { vol: 0.2, type: 'sine', to: 70 }); vibrate([30, 40, 60]); this.fx.text(c.x + 4, c.y - 16, '啪！', '#ff7a6a', 1.0, d.h); if (this.cview) this.cview.sh = 0.05; yield* this.hold(0.55, () => { }); c.play = { n: 'sit', o: { cam: 0.95, smile: 1, eo: 1.1, np: 1.1 }, psi: psi + 0.3, k: 1.5 }; this.fx.hearts(c.x, c.y - 12, 6); SFX.play('heart'); CATV.say('mew', { vol: 0.6 }); M.do('happy', 'clap', 3); if (E) E.do('moved', 'cheeks', 3); yield* this.hold(1.0);
    this.card = { m: { title: `和${MSHOP[id].who}的合作契約`, text: W.term, draw: (g, w, h, t) => alContract(g, w, h, t, id) }, t: 0, first: 0 }; this.cine2(true); Input.game = t => { if ((t === 'down' || t === 'tap' || t === 'key') && this.card && this.card.t > 0.7) { this.card = null; SFX.play('ui'); } return true; }; while (this.card) yield; if (W.last) { const L = W.last; yield* this.say(L[3] === 'mei' ? E : M, L[0], L[1], L[2], 2.0); }
  }
  goBack(o) { const sc = this.sc; if (sc.done) return; this.takeIn(null); UI.setAction(null); UI.setSkills([]); UI.fade(() => { sc.done = 1; this.cine2(false); Input.game = null; sc.ret(o); }); }
  hud() {
    if (UI.mode !== 'work') return; const L = Math.ceil(this.tml === undefined ? this.AL.time : this.tml), W = this.AL, st = this.ph === 'play' || this.ph === 'teach' ? W.stars(this) : 0; UI.setHTML(UI.phaseEl, 'phase', `<span class="lbl">顧店</span><b class="px">0:${String(L).padStart(2, '0')}</b>`); UI.phaseEl.classList.toggle('late', this.ph === 'play' && L <= 5); UI.setHTML(UI.moneyEl, 'money', `<span class="lbl">${W.unit}</span><b class="px">${W.count ? W.count(this) : this.score}</b>`); UI.setHTML(UI.cansEl, 'cans', `<b class="alst">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></b>`);
  }
}
{ const h0 = UI.hud; UI.hud = function (m) { if (typeof document !== 'undefined') document.body.classList.remove('alcine', 'alres', 'alplay'); if (Input.game && G.scene && G.scene.kind !== 'work' && m !== 'work') Input.game = null; return h0.call(this, m); }; }

// 一枝花（畫得比較細）
function alSprig(k, h = 0.52) { const id = 'alsp' + k; let A = TEX[id]; if (!A) { const f = ctSprig(k); A = TEX[id] = { img: f, r: f.width / f.height }; } return { img: A.img, w: h * A.r, h, lift: 0 }; }
// 契約、紙上的手印
function alPaperTex(on) { const id = 'alpaper' + (on ? 1 : 0); if (TEX[id]) return TEX[id]; const c = makeCanvas(300, 210), g = c.getContext('2d'); g.fillStyle = '#fbf4e2'; g.fillRect(0, 0, 300, 210); g.strokeStyle = '#c8a45a'; g.lineWidth = 5; g.strokeRect(9, 9, 282, 192); g.fillStyle = '#6a3a2a'; g.font = `900 30px ${BOLD_FONT}`; g.textAlign = 'center'; g.fillText('合作契約', 150, 48); g.fillStyle = 'rgba(90,70,60,0.55)'; for (let i = 0; i < 5; i++) g.fillRect(34, 70 + i * 19, i === 4 ? 120 : 232 - (i % 2) * 26, 5); if (on) alPaw(g, 222, 152, 34, '#d8303a'); c.__mip = c.__aniso = true; return (TEX[id] = c); }
function alPaw(g, x, y, r, col, a = -0.16) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, -r * 0.12); g.bezierCurveTo(r * 0.42, -r * 0.18, r * 0.72, r * 0.34, r * 0.5, r * 0.62); g.bezierCurveTo(r * 0.32, r * 0.82, r * 0.16, r * 0.6, 0, r * 0.62); g.bezierCurveTo(-r * 0.16, r * 0.6, -r * 0.32, r * 0.82, -r * 0.5, r * 0.62); g.bezierCurveTo(-r * 0.72, r * 0.34, -r * 0.42, -r * 0.18, 0, -r * 0.12); g.fill(); for (const [u, v, q] of [[-0.62, -0.12, -0.5], [-0.24, -0.52, -0.14], [0.24, -0.52, 0.14], [0.62, -0.12, 0.5]]) { g.beginPath(); g.ellipse(u * r, v * r, r * 0.19, r * 0.27, q, 0, 7); g.fill(); } g.restore(); }
function alDraw(hm, F, L) {
  const p = hm.paper; if (!p) return; p.t += R3.dt; const k = smooth(clamp(p.t / 0.4, 0, 1)), a = p.on ? 1 : 0, q = hm.papM || (hm.papM = {}); if (!q[a]) { const m = new MeshBuilder(); m.quad(alPaperTex(a), [-0.36, 0, -0.25], [0.36, 0, -0.25], [0.36, 0, 0.25], [-0.36, 0, 0.25], [0, 1, 0]); q[a] = m.build()[0]; }
  F.lit.push({ mesh: q[a].mesh, img: q[a].img, o: { off: [p.x + (1 - k) * 0.5, p.h + 0.012, p.z], minLight: [0.5, 0.46, 0.4] } }); if (p.on) { const u = hm.t - p.st; if (u < 0.6) groundQuad(F.decalAdd, p.x + 0.17, p.z + 0.11, 0.3 + u * 2.2, 0.24 + u * 1.7, 0, [1, 0.5, 0.4, 0.5 * (1 - u / 0.6)], p.h + 0.03); }
}
function alContract(g, w, h, t, id) {
  const M = msM(id), D = MSHOP[id], k = Math.min(w / 340, h / 240); g.fillStyle = shade(M.color || '#c8607a', -0.45); g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.scale(k, k); g.rotate(-0.025); g.fillStyle = 'rgba(16,8,24,0.4)'; g.fillRect(-146, -102, 300, 214); g.fillStyle = '#fbf4e2'; g.fillRect(-150, -107, 300, 214); g.strokeStyle = '#c8a45a'; g.lineWidth = 2; g.strokeRect(-143, -100, 286, 200); g.strokeRect(-138, -95, 276, 190); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#6a3a2a'; g.font = `900 24px ${BOLD_FONT}`; g.fillText('合 作 契 約', 0, -72);
  g.font = `800 13px ${BOLD_FONT}`; g.textAlign = 'left'; g.fillStyle = '#5a4038'; g.fillText('甲方', -124, 42); g.fillText('乙方', 14, 42); g.fillStyle = M.color || '#c8607a'; g.font = `900 19px ${BOLD_FONT}`; g.fillText(D.who, -90, 41); g.fillStyle = '#c83a62'; g.fillText('美玲花坊', 48, 41); g.fillStyle = 'rgba(90,64,56,0.8)'; g.font = `800 14px ${BOLD_FONT}`; (AL[id].rule || []).forEach((s, i) => g.fillText(`第${['一', '二', '三'][i]}條　${s}`, -122, -38 + i * 23)); g.strokeStyle = 'rgba(90,64,56,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-124, 58); g.lineTo(-14, 58); g.moveTo(14, 58); g.lineTo(126, 58); g.stroke();
  // 高手的印章、貓的手印
  g.save(); g.translate(-46, 74); g.rotate(0.08); g.strokeStyle = g.fillStyle = 'rgba(200,40,50,0.88)'; g.lineWidth = 2.4; CM.rr(g, -15, -15, 30, 30, 4); g.stroke(); g.font = `900 18px ${BOLD_FONT}`; g.textAlign = 'center'; g.fillText(D.who === 'Kevin' ? 'K' : D.who.replace(/[先生夫人師傅姐嬸老]/g, '').trim().slice(-1) || '印', 0, 1); g.restore(); const u = clamp((t - 0.45) / 0.16, 0, 1); if (u > 0) { const s = lerp(2.2, 1, smooth(u)); g.globalAlpha = u * 0.92; alPaw(g, 92, 72, 27 * s, '#d8303a'); g.globalAlpha = 1; } g.restore();
}
// 字、星星
function alOver(hm, g, W, H) {
  const b = hm.big; if (b) { const k = smooth(clamp(b.t / 0.18, 0, 1)), a = clamp((b.d - b.t) / 0.25, 0, 1); g.save(); g.globalAlpha = a; g.translate(W / 2, H * (W > H ? 0.24 : 0.17)); g.rotate(-0.04); g.scale(1.5 - 0.5 * k, 1.5 - 0.5 * k); CM.text(g, 0, 0, b.s, b.col || '#fff3c8', Math.min(52, W * 0.13, W * 0.8 / b.s.length), 1); g.restore(); }
  const S = hm.star; if (!S) return; const wd = W > H, cy = H * (wd ? 0.42 : 0.3), pw = Math.min(330, W - 40), ph = 150, a = smooth(clamp(S.t / 0.25, 0, 1)); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(28,18,44,0.82)'; CM.rr(g, W / 2 - pw / 2, cy - 66, pw, ph, 20); g.fill(); g.strokeStyle = 'rgba(255,220,150,0.5)'; g.lineWidth = 2; g.stroke();
  for (let i = 0; i < 3; i++) { const u = clamp((S.t - 0.3 - i * 0.34) / 0.22, 0, 1), on = i < S.st, x = W / 2 + (i - 1) * 70, y = cy - 20 - (i === 1 ? 7 : 0); if (on && u > 0 && !(S.sn || (S.sn = {}))[i]) { S.sn[i] = 1; SFX.tone(660 * Math.pow(1.26, i), 0.3, { vol: 0.12, type: 'triangle' }); SFX.play('coin'); } alStar(g, x, y, 27, 'rgba(255,255,255,0.14)', 0); if (on && u > 0) alStar(g, x, y, 27 * (1 + 0.7 * (1 - smooth(u))), '#ffd24a', 1); }
  const run = hm.run, id = hm.id2, W2 = hm.AL; if (W2.line) { CM.text(g, W / 2, cy + 31, `${W2.unit}　${W2.count ? W2.count(hm) : hm.score}`, '#fff6e4', 17, 1); CM.text(g, W / 2, cy + 59, W2.line(hm, S), S.st > S.was ? '#ffe27a' : '#e8d8f0', 14.5, 1); g.restore(); return; } CM.text(g, W / 2, cy + 31, `${W2.unit}　${W2.count ? W2.count(hm) : hm.score}`, '#fff6e4', 17, 1); const pay = alPay(run, id), old = Math.round(AL_PAY[id] * AL_K[S.was] / 10) * 10; CM.text(g, W / 2, cy + 59, !S.st && !S.was ? W2.fail || '差一點點！再試一次就好' : S.st > S.was ? `每天多分到 ${money(pay - old)}　罐罐 +${S.cans}` : S.st >= 3 ? '滿分！' : `下一顆星：${W2.next[S.st]}`, S.st > S.was ? '#ffe27a' : '#e8d8f0', 14.5, 1); g.restore();
}
function alStar(g, x, y, r, col, ink) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.47 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fillStyle = col; g.lineJoin = 'round'; if (ink) { g.strokeStyle = '#4a2a10'; g.lineWidth = 5; g.stroke(); } g.fill(); if (ink) { g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(x - r * 0.24, y - r * 0.2, r * 0.18, r * 0.1, -0.6, 0, 7); g.fill(); } }
// 手上拿著的花束（兩隻手捧在胸前）
function alBouquet(F, n, spec, o = {}) { const a = n.moving ? n.ang : n.fa === undefined ? n.ang : n.fa, s = o.s || 0.27, A = ART.bouquet(spec, s), cp = Math.cos(R3.pitch), k = (PEOPLE[n.key] || {}).kid || 1; if (Math.sin(a) < -0.6) return; pushSprite(F.sprites, A, n.x + Math.cos(a) * 3.6 * k, n.y + 1.2 + Math.max(0, Math.sin(a)) * 1.6, { lift: 0.56 * k * cp, minLight: [0.56, 0.5, 0.5] }); }
const alSpec = i => [{ stems: ['rose', 'carnation', 'babys'], paper: 'kraft', ribbon: 'pink' }, { stems: ['sunflower', 'sunflower', 'babys'], paper: 'kraft', ribbon: 'twine' }, { stems: ['lisianthus', 'babys', 'hydrangea'], paper: 'white', ribbon: 'ivory' }, { stems: ['carnation', 'carnation', 'rose'], paper: 'pink', ribbon: 'red' }, { stems: ['bougain', 'periwinkle', 'babys'], paper: 'sage', ribbon: 'pink' }][i % 5];
