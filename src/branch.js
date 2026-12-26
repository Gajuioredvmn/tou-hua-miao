// ================= 海外分店 =================
// 在那個城市交到朋友（拿到一顆星），當地的貓就送你一間空店面。
//   ・裝潢五級：從一顆燈泡、一個紙箱，一路蓋到浮誇的宮殿。每一級都多很多看得到的東西，舊的也會留著
//   ・偷來的花直接擺進店裡，擺著就會賣，每天多賺一點
//   ・每個城市有自己的生意（一次一局，不玩也不會少賺）
//   ・裝到第五級，就算攻下這個城市。以前花錢買下的城市，裝潢全部免費
const FSH = {}; let FS_ARG = null;
const fsOf = run => run.fs || (run.fs = {}), fsHas = (run, id) => !!FSH[id] && (tpS(run, id).st > 0 || !!worldOf(run)[id]);
function fsS(run, id) { const A = fsOf(run); return A[id] || (A[id] = { lv: 1, fl: 0, st: 0, n: 0 }); }
function fsCost(run, id) { const S = fsS(run, id), D = FSH[id]; if (S.lv >= 5) return 0; if (worldOf(run)[id]) return 0; const c = CITIES.find(q => q.id === id); return Math.round(D.cost[S.lv] * (c.cost / D.raw) / 1000) * 1000; }
const fsSell = S => Math.min(S.fl, 8 + S.lv * 4);
function fsDay(run, id, lv) { if (!fsHas(run, id)) return 0; const S = fsS(run, id), D = FSH[id]; return Math.round(D.day[(lv || S.lv) - 1] * (1 + 0.25 * tpS(run, id).st) * (1 + 0.1 * S.st) * (1 + 0.03 * fsSell(S)) / 100) * 100; }
function fsSave(run) { try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d && d.run) { d.run.fs = run.fs; d.run.trip = run.trip; d.run.town = run.town; d.run.cans = run.cans; d.run.money = run.money; d.t = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(d)); Cloud.save(d); } } catch (e) { } }
{
  worldIncome = function (run) { const k = 1 + Math.min(0.6, (townOf(run).lastN || 0) * 0.02); let x = 0; for (const c of CITIES) x += FSH[c.id] ? fsDay(run, c.id) : worldOf(run)[c.id] ? c.cost * 0.1 : 0; return Math.round(x * k / 100) * 100; };
  worldPct = function (run) { const T = townOf(run); return Math.round(brN(run) * 2 + (T.own ? 5 : 0) + CITIES.reduce((a, c) => a + (worldOf(run)[c.id] ? c.w : fsHas(run, c.id) ? c.w * (fsS(run, c.id).lv - 1) / 5 : 0), 0)); };
  const g0 = townGoal; townGoal = function (run) { const g = g0(run); if (!g || g.id !== 'world') return g; let c = CITIES.find(q => !worldOf(run)[q.id]); if (!c || !FSH[c.id]) return g; { const k = TRIPS.find(k => !worldOf(run)[k]); c = CITIES.find(q => q.id === k) || c; } const D = FSH[c.id]; return fsHas(run, c.id) ? { t: `${c.name}分店：裝修成「${D.lv[fsS(run, c.id).lv]}」`, cost: fsCost(run, c.id), id: 'world' } : { t: `飛去${c.name}交朋友`, cost: 1000, id: 'world' }; };
  // 傍晚分錢的時候，架上的花賣掉一些
  const t0 = TownScene.prototype.update; TownScene.prototype.update = function (dt) { const T = townOf(this.run), a = T.paid; t0.call(this, dt); if (T.paid !== a) for (const id in FSH) if (fsHas(this.run, id)) { const S = fsS(this.run, id); S.fl -= fsSell(S); } };
}
// 世界地圖上的卡片
const fsPips = lv => `<span class="fs-pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</span>`;
function fsCard(run, id) {
  if (!fsHas(run, id)) return tpCard(run, id) + `<p class="tw-dim">拿到一顆星，就有一間自己的店面。</p>`; const S = fsS(run, id), D = FSH[id], q = tpS(run, id);
  return `<div class="fs-row">${fsPips(S.lv)}<b>${D.lv[S.lv - 1]}</b></div><p>每天 <em>+${Math.round(fsDay(run, id)).toLocaleString('en-US')}</em>　架上的花 ${S.fl} 朵</p><button type="button" class="tw-buy" data-shop="1">去店裡</button><button type="button" class="tw-buy alt" data-trip="1">去偷花　${'★'.repeat(q.st)}${'☆'.repeat(3 - q.st)}</button>`;
}
const fsCan = (run, x) => (FSH[x.id] ? fsHas(run, x.id) && fsS(run, x.id).lv < 5 && run.money >= fsCost(run, x.id) : !worldOf(run)[x.id] && run.money >= x.cost);
function fsGo(run, id, ret, o) { FS_ARG = o || {}; return MDL.only('s_b_' + id).then(() => setScene(new WorkScene(run, 'b_' + id, ret), 'work')); }

// ---------- 店裡的按鈕 ----------
const fsUI = {
  el: null, hide() { if (this.el) this.el.hidden = true; },
  draw(hm) {
    if (!this.el) { this.el = document.createElement('div'); this.el.id = 'fsui'; document.getElementById('btn-act').closest('#safe').appendChild(this.el); }
    const el = this.el, run = hm.run, id = hm.cid, S = fsS(run, id), D = FSH[id], c = fsCost(run, id), mx = S.lv >= 5; el.hidden = false; el.className = 'fs-' + id;
    el.innerHTML = `<div class="fs-board"><div class="fs-name"><b>${D.lv[S.lv - 1]}</b>${fsPips(S.lv)}</div><p>每天 +${fsDay(run, id).toLocaleString('en-US')}　・　架上的花 ${S.fl} 朵</p></div><div class="fs-btns">${mx ? '' : `<button type="button" class="fs-up" data-k="up" ${run.money >= c ? '' : 'disabled'}><small>裝修成</small><b>${D.lv[S.lv]}</b><span class="fs-tag">${c ? (run.money >= c ? money(c) : `還差 ${money(c - run.money)}`) : '免費'}</span></button>`}<button type="button" class="fs-biz ${mx ? 'wide' : ''}" data-k="biz"><b>${D.bizName}</b><small>${S.st ? '★'.repeat(S.st) + '☆'.repeat(3 - S.st) : '開店做生意'}</small></button><button type="button" class="fs-home" data-k="home">回家</button></div>`;
    el.querySelectorAll('[data-k]').forEach(b => { b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => { SFX.init(); SFX.resume(); SFX.play('ui'); hm.pick = b.dataset.k; }); });
  },
};
{ const _h = UI.hud; UI.hud = function (m) { fsUI.hide(); if (typeof document !== 'undefined') document.body.classList.remove('fsidle'); return _h.call(this, m); }; }

// ---------- 店裡 ----------
class FsZone extends MsWork {
  *flow() {
    const W = this.AL, run = this.run, id = this.cid = this.id2.slice(2), D = FSH[id], S = fsS(run, id), O = FS_ARG || {}; FS_ARG = null; this.O = O; this.ret2 = O.ret || { id }; this.lv = S.lv; this.film(true); D.place(this);
    if (O.route) yield* this.rush(O.route); else if (O.ev) yield* this.sudden(O.ev); else if (O.redo) { this.wide(); this.sc.snapCam = true; yield* this.hold2(0.12); } else if (!S.n) { yield* D.first(this); S.n = 1; fsSave(run); } else { S.n++; this.wide(); this.pal.say(pick(swAt(run, id) === id ? D.hi : FSH[swAt(run, id)].hi), 1.8); yield* this.hold(1.1); }
    if (O.add) { const n = Math.min(99, S.fl + O.add) - S.fl; S.fl += n; fsSave(run); yield* this.stock(n); }
    if (swOf(run).pend[id]) yield* this.shift9();
    if (tdOf(run).pend) yield* this.vogue();
    if (bxStart(run)) yield* this.zero9();
    for (;;) {
      this.idle(true); fsUI.draw(this); this.pick = null; while (!this.pick) yield; const k = this.pick; fsUI.hide(); this.idle(false);
      if (k === 'home') { this.goBack(this.ret2); return; }
      if (k === 'up') { const c = fsCost(run, id); if (S.lv >= 5 || run.money < c) { SFX.play('nope'); continue; } run.money -= c; S.lv++; if (S.lv >= 5) { worldOf(run)[id] = 1; if (R3.stages.world) R3.stages.world.dirty = true; } run.stats.fsUp = (run.stats.fsUp || 0) + 1; fsSave(run); yield* this.remake(S.lv); checkAchievements(run); const sc = this.sc, ret = sc.ret; FS_ARG = { redo: 1, ret: this.ret2 }; sc.done = 1; this.cine2(false); setScene(new WorkScene(run, this.id2, ret), 'work'); return; }
      if (k === 'cat') { yield* this.swap9(); continue; }
      yield* this.business(S);
    }
  }
  // 隨便逛：貓可以走來走去、跳上去坐
  idle(on) { this.free = on; this.film(!on); document.body.classList.toggle('fsidle', on); if (on) { this.ph = 'play'; this.focus = null; this.perch = null; this.cat.play = null; } else { UI.setAction(null); if (this.perch) this.down(true); } }
  wide() { const v = FSH[this.cid].view; this.shotAt(...v); }
  // 換裝潢：煙一冒，東西一件一件掉下來
  *remake(lv) {
    const D = FSH[this.cid], c = this.cat, S = this; this.film(true); this.crowd(false); this.wide(); c.x = D.spot[0] * TS; c.y = D.spot[1] * TS; c.h = 0; c.top = false; c.play = { n: 'sit', o: { cam: -0.4, lookup: 0.8, eo: 1.15 }, psi: -1.2, k: 1.6 }; this.pal.put(D.spot[0] + 0.9, D.spot[1] + 0.1, 0, 'left'); yield* this.hold(0.7); SFX.play('knock'); SFX.noise(0.8, { vol: 0.16, freq: 420 }); this.rev = { t: 0, lv, hit: {} }; for (let i = 0; i < 46; i++) this.smk.push({ x: rnd(0.4, D.W - 0.4), y: rnd(0.1, 3), z: rnd(0.6, 4.4), t: -rnd(0, 0.35), s: rnd(0.8, 1.7) });
    yield* this.hold2(0.42); this.lv = lv; vibrate([60, 40, 60]); const N = D.items[lv - 1] || 6; yield* this.hold2(0.5 + N * 0.17 + 0.5); this.rev = null; SFX.play('chime'); [523, 659, 784, 1047, 1319].forEach((f, i) => SFX.tone(f, 0.35, { delay: i * 0.08, vol: 0.1, type: 'triangle' })); this.shout(D.lv[lv - 1] + '！', 2.2, '#ffe27a'); this.conf = Array.from({ length: 60 }, () => ({ x: rnd(1, D.W - 1), y: rnd(3, 5.4), z: rnd(0.8, 6.5), t: -rnd(0, 0.6), c: pick(D.conf), s: rnd(0.7, 1.4) })); c.play = { n: 'sit', o: { cam: 0.9, smile: 1, eo: 1.2, np: 1.1 }, psi: 0.6, k: 1.6 }; CATV.say('mew', { vol: 0.6 }); this.pal.say(D.wow[lv - 2], 2.4); yield* this.hold(2.4); if (lv === 5 && D.last) yield* D.last(this);
  }
  *hold2(t) { let u = 0; while (u < t) u += yield; }
  // 這一級的東西出現了沒：回傳 [大小, 高度]，還沒有就是 null
  A(lv, i) {
    if (this.lv < lv) return null; const R = this.rev; if (!R || R.lv !== lv) return [1, 0]; const u = R.t - 0.55 - i * 0.17; if (u <= 0) return null; if (u > 0.2 && !R.hit[i]) { R.hit[i] = 1; SFX.play('knock'); SFX.tone(110 + (i % 5) * 26, 0.14, { vol: 0.13, type: 'sine', to: 60 }); if (this.cview) this.cview.sh = 0.03; } const d = u < 0.2 ? 1 - u / 0.2 : 0, b = u >= 0.2 ? Math.exp(-(u - 0.2) * 9) * Math.sin((u - 0.2) * 26) * 0.16 : 0; return [1 - b, d * 3.2];
  }
  // 花飛進架子
  *stock(n) { const c = this.cat; this.wide(); this.shout(`+${n} 朵花`, 1.5, '#ffd0e0'); this.fly = Array.from({ length: Math.min(18, n) }, (_, i) => ({ t: -i * 0.07, i })); SFX.play('petal'); c.play = { n: 'sit', o: { cam: 0.6, smile: 1 }, psi: 0.7, k: 1.4 }; this.pal.say(pick(['好香！', '今天的特別漂亮。', '擺這裡，擺這裡！']), 1.8); yield* this.hold(1.9); this.fly = null; }
  // ---------- 做生意 ----------
  *business(S) {
    const W = this.AL, run = this.run, B = W.biz; for (;;) {
      this.score = 0; this.over2 = false; this.star = null; this.biz = 1; this.crowd(false); this.film(true); this.pal.off = B.noPal ? 1 : 0; B.reset(this); this.shotAt(...B.view); this.sc.snapCam = false; if (B.tell && !S.st) { this.pal.say(B.tell, 2.2); yield* this.hold(1.9); } this.film(false); this.shout('開店！', 0.9); SFX.play('chime'); this.tml = B.time; while (this.tml > 0 && !this.over2) { const dt = yield; this.tml = Math.max(0, this.tml - dt); B.play(this, dt); }
      this.film(true); this.shout('打烊！', 1.1); SFX.play('chime'); yield* this.hold(1.2, dt => B.after && B.after(this, dt)); const st = B.stars(this), was = S.st, dk = 'n' + (run.nightIdx || run.night || 0), fresh = S.day !== dk, pay = st && fresh ? Math.round(fsDay(run, this.cid) * [0, 0.3, 0.5, 0.8][st] / 100) * 100 : 0; S.st = Math.max(S.st, st); if (st && fresh) S.day = dk; run.money += pay; this.pay3 = pay; this.fresh3 = fresh; run.stats.fsBiz = (run.stats.fsBiz || 0) + 1; fsSave(run); checkAchievements(run); if (st) this.pal.say(pick(['生意真好！', '客人都在笑耶。', '明天再來一次！']), 2); const k = yield* this.result(st, was, 0); if (k === 'again') continue; this.biz = 0; this.pal.off = 0; FSH[this.cid].place(this); this.wide(); this.star = null; return;
    }
  }
  goLb(st) { return '好了'; }
  // ---------- 客人：進來看花、買一束、開心地走 ----------
  crowd(on) {
    this.folk = this.folk.filter(n => !n.cst); if (!on) return; const D = FSH[this.cid], N = [1, 2, 3, 4, 5][this.lv - 1], hm = this; for (let i = 0; i < N; i++) {
      const l = i % 2 ? 1 : -1, n = this.man(D.guests[(i + (this.run.night || 0)) % D.guests.length], l < 0 ? -2.4 : D.W + 2.4, D.lane, { rest: ['smile', 'idle'] }); n.cst = 1; n.speed = 19 + i; const SP = D.seats, me = i;
      n.script = (function* () { yield* wait2(0.4 + me * 2.3); for (let r = me; ; r++) { const s = SP[(r * 2 + me) % SP.length], busy = () => hm.folk.some(q => q !== n && q.cst && q.seat9 === s); if (busy()) { yield* wait2(0.8); continue; } n.seat9 = s; n.hidden = false; const e = n.x < D.W / 2 * TS ? -1 : 1; yield* n.walkTo(s[0], D.lane + me * 0.08, 1); yield* n.walkTo(s[0], s[1], 1); n.moving = false; n.psi = s[2]; n.do(pick(['happy', 'shock', 'smile']), pick(['mouth', 'chin', 'cheeks']), 2.4); if (Math.random() < 0.45) n.talk(pick((hm.said9 && swAt(hm.run, hm.cid) !== hm.cid ? hm.said9 : D.said)[hm.lv - 1]), 2.0); yield* wait2(2.6 + Math.random() * 1.5); n.psi = Math.PI / 2; n.buy = Math.floor(Math.random() * 5); n.do('happy', 'idle', 2); hm.fx.text(n.x, n.y - 30, '+', '#ffe27a', 0.7, 0.4); SFX.tone(1180, 0.06, { vol: 0.03 }); yield* wait2(1.4); n.psi = undefined; yield* n.walkTo(s[0], D.lane + me * 0.08, 1); n.seat9 = null; const o = me % 2 ? 1 : -1; void e; yield* n.walkTo(o < 0 ? -2.4 : D.W + 2.4, D.lane + me * 0.08, 1.05); n.buy = undefined; n.hidden = true; yield* wait2(1 + Math.random() * 3); } })();
    }
  }
  // ---------- 跳上去坐 ----------
  hopTo(p) { const c = this.cat; this.hp = { t: 0, d: 0.5 + Math.abs(p.h - (c.h || 0)) * 0.08, x: c.x / TS, z: c.y / TS, h: c.h || 0, p }; this.perch = p; SFX.play('jump'); UI.setAction(null); }
  down(now) { const p = this.perch, c = this.cat; this.perch = null; if (now || !p) { c.h = 0; c.top = false; if (p) { c.x = p.d[0] * TS; c.y = p.d[1] * TS; } c.play = null; this.hp = null; return; } this.hp = { t: 0, d: 0.55, x: c.x / TS, z: c.y / TS, h: c.h || 0, p: { x: p.d[0], z: p.d[1], h: 0, off: 1 } }; SFX.play('jump'); }
  update(dt) {
    const c = this.cat; if (this.rev) this.rev.t += dt; for (const q of this.smk) q.t += dt; this.smk = this.smk.filter(q => q.t < 1.3); if (this.conf) { for (const q of this.conf) { q.t += dt; if (q.t > 0) { q.y -= dt * 1.1; q.x += Math.sin(q.t * 4 + q.s * 9) * dt * 0.4; } } this.conf = this.conf.filter(q => q.y > 0.02); if (!this.conf.length) this.conf = null; } if (this.fly) for (const f of this.fly) f.t += dt;
    const H = this.hp; this.lock = !!H || !!this.perch; super.update(dt); if (!this.biz && FSH[this.cid] && FSH[this.cid].tick) FSH[this.cid].tick(this, Math.min(dt, 0.05)); if (this.biz || this.rx || this.ev9 || this.ph !== 'play') return; { const v = FSH[this.cid].free, wd = R3.W > R3.H; this.focus = { x: clamp(c.x / TS, v[0], FSH[this.cid].W - v[0]), z: wd ? v[2] : v[1] + ((c.h || 0) > 1.4 ? -0.9 : 0), zoom: wd ? v[4] : v[3] }; }
    if (H) { H.t += dt; const u = clamp(H.t / H.d, 0, 1), p = H.p, P = p.at ? p.at(this) : [p.x, p.h, p.z]; c.x = lerp(H.x, P[0], u) * TS; c.y = lerp(H.z, P[2], u) * TS; c.h = lerp(H.h, P[1], u) + Math.sin(u * Math.PI) * (0.45 + Math.abs(P[1] - H.h) * 0.12); c.top = true; c.dir = P[0] > H.x ? 'right' : 'left'; c.play = { n: 'stand', o: gaitJump(u), psi: P[0] > H.x ? 0.12 : Math.PI - 0.12, k: 5 }; if (u >= 1) { this.hp = null; SFX.play('land'); if (p.off) { c.h = 0; c.top = false; c.play = null; } else if (p.on) p.on(this); } return; }
    if (this.perch) { const p = this.perch, P = p.at ? p.at(this) : [p.x, p.h, p.z]; c.x = P[0] * TS; c.y = P[2] * TS; c.h = P[1]; c.top = true; c.moving = false; c.play = { n: p.pose || 'loaf', o: { cam: 0.7, smile: 0.7, eo: 0.8 + 0.2 * Math.sin(this.t * 0.7), tb: 0.3 }, psi: p.psi === undefined ? 0.5 : p.psi, k: 1.6 }; UI.setAction('下來'); if (Input.vector().mag > 0.4) this.down(); return; }
    const L = FSH[this.cid].perch(this).filter(p => Math.hypot(p.d[0] - c.x / TS, p.d[1] - c.y / TS) < 0.85); this.near = L[0]; UI.setAction(L[0] ? '跳' : null);
  }
  press(k) { if (this.wantBtn) { this.wantBtn(k); return; } if (this.ev9 || this.rx) return; if (this.biz) { const B = this.AL.biz; if (B.press && this.ph === 'play') B.press(this, k); return; } if (this.ph !== 'play' || this.hp) return; if (this.perch) this.down(); else if (this.near) this.hopTo(this.near); }
  film(on) { super.film(on); if (!on) { if (this.biz) { const B = this.AL.biz; this.free = !!B.free; this.takeIn(B.input ? (t, e) => B.input(this, t, e) : () => { }); if (B.free) { this.fn = null; Input.game = null; } } else { this.free = true; this.fn = null; Input.game = null; } } }
  hud() { if (UI.mode !== 'work') return; const D = FSH[this.cid]; if (!D) return; if (this.biz && this.tml !== undefined) { const L = Math.ceil(this.tml), st = this.ph === 'play' ? this.AL.biz.stars(this) : 0; UI.setHTML(UI.phaseEl, 'phase', `<span class="lbl">${D.bizName}</span><b class="px">0:${String(L).padStart(2, '0')}</b>`); UI.phaseEl.classList.toggle('late', this.ph === 'play' && L <= 5); UI.setHTML(UI.moneyEl, 'money', `<span class="lbl">${this.AL.unit}</span><b class="px">${this.score}</b>`); UI.setHTML(UI.cansEl, 'cans', `<b class="alst">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></b>`); return; } UI.phaseEl.classList.remove('late'); UI.setHTML(UI.phaseEl, 'phase', `<b>${D.city}分店</b>`); UI.setHTML(UI.moneyEl, 'money', `<span class="lbl">現金</span><b class="px">${Math.round(this.run.money).toLocaleString('en-US')}</b>`); UI.setHTML(UI.cansEl, 'cans', `<span class="lbl">罐罐</span><b class="px">${this.run.cans}</b>`); }
  goBack(o) { fsUI.hide(); document.body.classList.remove('fsidle'); super.goBack(o); }
}
function* wait2(t) { let u = 0; while (u < t) u += yield; }
// 一間店：把設定變成可以走進去的場景
function fsShop(id, D) {
  FSH[id] = D; const k = 'b_' + id; AL_ZONE[k] = FsZone; MSHOP[k] = { id: 's_' + k, mid: id, owner: 'public', who: D.who, W: D.W, L: D.L, openFront: 1, rooms: [{ z0: 0, z1: D.L }], post: hm => (hm.dk9 ? { exp: 1.05 * (1 - 0.72 * hm.dk9), bloom: 0.62 + 0.4 * hm.dk9, thresh: 0.74 - 0.3 * hm.dk9 } : {}), walls: [], gate: { x: -99 }, floors: [{ z0: 0, z1: D.L, zm: D.zm, zw: D.zw, mx: 0, yard: (g, w, h) => { g.fillStyle = '#14121c'; g.fillRect(0, 0, w, h); } }], mems: () => [], toys: () => [], flowers: () => [], bumps: () => [], stuff: hm => D.stuff(hm, fsS(hm.run, id).lv).map(b => Object.assign({ nodraw: 1, vis: [] }, b)), art: { open: 5, fk: 40, rail: 0, front: '#1a1620', cap: '#1a1620', side: [], floor: [(g, w, h) => { g.fillStyle = '#2a2430'; g.fillRect(0, 0, w, h); }], wall: [(g, w, h) => { g.fillStyle = '#1a1620'; g.fillRect(0, 0, w, h); }], sky(g, w, h) { g.fillStyle = '#100e16'; g.fillRect(0, 0, w, h); } } };
  AL[k] = { biz: D.biz, city: D.city, unit: D.unit, u2: '', time: 45, cat: [D.spot[0], D.spot[1], 0], song: D.song, calm: D.calm, next: D.next, fail: D.fail, pal: hm => AL[id].pal(hm), line: (hm, S) => (!S.st ? D.fail : hm.pay3 ? `今天多賺 ${money(hm.pay3)}` : S.st > S.was ? '紀錄更新！' : S.st >= 3 ? '滿分！' : `下一顆星：${D.next[S.st]}`), stars: hm => D.biz.stars(hm),
    set(hm) { Object.assign(hm, { smk: [], conf: null, rev: null, fly: null, biz: 0, perch: null, hp: null, near: null, pick: null, lv: fsS(hm.run, id).lv, cid: id, C2: {}, gd2: 0 }); if (D.set) D.set(hm); },
    env: (hm, e) => { const E = D.env(hm, e), d = hm.dk9 || 0; if (d) { E.amb = E.amb.map((v, i) => v * (1 - (i === 2 ? 0.45 : 0.62) * d)); E.sunCol = E.sunCol.map(v => v * (1 - 0.7 * d)); } return E; }, draw(hm, F, L) { fsDraw(hm, F, L, D); }, over(hm, g, w, h) { if (hm.biz && hm.ph === 'play' && D.biz.over) D.biz.over(hm, g, w, h); rtOver(hm, g, w, h); fsEvOver(hm, g, w, h); } };
}
// 牆和地板：一級一張，用到才畫
function fsPlane(hm, D, kind, lv) {
  const id = kind + lv; if (hm.C2[id]) return hm.C2[id]; const o = 5, W = D.W + o * 2, m = new MeshBuilder(); if (kind === 'w') { const H = D.H, c = hmCv(W, H, (g, w, h) => D.wall(g, w, h, lv, o), 92); m.quad(c, [-o, H, 0.1], [D.W + o, H, 0.1], [D.W + o, 0, 0.1], [-o, 0, 0.1], [0, 0, 1]); } else { const c = hmCv(W, D.L + 3, (g, w, h) => D.floor(g, w, h, lv, o), 84); m.quad(c, [-o, 0.004, 0], [D.W + o, 0.004, 0], [D.W + o, 0.004, D.L + 3], [-o, 0.004, D.L + 3], [0, 1, 0]); } return (hm.C2[id] = m.build());
}
function fsDraw(hm, F, L, D) {
  const lv = hm.lv, t = hm.t, cp = Math.cos(R3.pitch), g = D.glow[lv - 1]; for (const w of fsPlane(hm, D, 'w', lv)) F.lit.push({ mesh: w.mesh, img: w.img, o: { minLight: [g, g, g] } }); for (const w of fsPlane(hm, D, 'f', lv)) F.lit.push({ mesh: w.mesh, img: w.img, o: { minLight: [g * 0.5, g * 0.5, g * 0.5] } });
  D.deco(hm, F, L, (l, i) => hm.A(l, i)); if (hm.biz && D.biz.draw) D.biz.draw(hm, F, L);
  for (const q of hm.smk) if (q.t > 0) { const u = q.t / 1.3; glowQuad(F.soft, q.x, q.y + u * 0.7, q.z, q.s * (0.6 + u * 0.9), [0.96, 0.93, 0.9, 0.62 * (1 - u)]); }
  if (hm.conf) for (const q of hm.conf) if (q.t > 0) { const e = hexRGB(q.c).map(v => v / 255); groundQuad(F.flat, q.x, q.z, 0.13 * q.s, 0.08 * q.s, q.t * 5 + q.s * 7, [...e, 1], Math.max(0.03, q.y)); }
  if (hm.fly) { const c = hm.cat; for (const f of hm.fly) if (f.t > 0 && f.t < 0.8) { const u = f.t / 0.8, p = D.pots(hm)[f.i % D.pots(hm).length] || [6, 0.4, 2]; pushSprite(F.sprites, alSprig(D.F[f.i % D.F.length], 0.5), lerp(c.x / TS, p[0], u) * TS, lerp(c.y / TS, p[2], u) * TS, { lift: (lerp(0.4, p[1], u) + Math.sin(u * Math.PI) * 1.3) * cp, minLight: [0.6, 0.56, 0.6] }); } }
  for (const n of hm.folk) if (n.cst && !n.hidden && n.buy !== undefined) alBouquet(F, n, alSpec(n.buy));
}
// 擺在店裡的花：架上有幾朵就看得到幾盆
function fsPots(hm, F, P, FL, ap) { const S = fsS(hm.run, hm.cid), n = Math.max(3, Math.min(P.length, Math.ceil(S.fl / 2))), cp = Math.cos(R3.pitch), V = ['white', 'glass', 'pot']; P.forEach(([x, y, z, l], i) => { const a = hm.A(l || 1, 1 + i % 5); if (!a) return; const on = i < n || hm.fly; if (!on && hm.lv > 2) return; const A = homeVase(FL[i % FL.length], V[i % 3], !!on); pushSprite(F.sprites, Object.assign({}, A, { w: A.w * 1.15 * a[0], h: A.h * 1.15 * a[0] }), x * TS, z * TS, { lift: (y + a[1]) * cp, minLight: [0.42, 0.4, 0.42] }); shadowAt(F, x * TS, z * TS, 0.4, 0.18, 0.8, y); }); }
// 小工具：放一個捏好的模型（縮放、從天上掉下來）
function fsProp(F, k, x, y, z, a, o = {}) { if (!a || !MDL.has(k)) return; const s = (o.s || 1) * a[0], sq = 2 - a[0]; F.lit.push({ mesh: hideMesh(k, PROP_S[k], o.r || 0), img: MDL.tone(k, o.col), sh: true, o: { off: [x, y + a[1], z], scl: [s * sq, s, s * sq], minLight: o.ml || [0.14, 0.13, 0.15], fat: 0.012 } }); }
// 繞著 x 軸擺動的模型（招財貓的手）
function fsSwing(k, a) { const i = Math.round(a * 24), key = 'sw|' + k + '|' + i; let m = MDL.cache.get(key); if (!m) { const V = MDL.verts(k, 0, 0, 0, PROP_S[k], 0), o = new Float32Array(V), q = i / 24, c = Math.cos(q), s = Math.sin(q); for (let p = 0; p < o.length; p += 8) { const y = V[p + 1], z = V[p + 2], b = V[p + 4], d = V[p + 5]; o[p + 1] = y * c - z * s; o[p + 2] = y * s + z * c; o[p + 4] = b * c - d * s; o[p + 5] = b * s + d * c; } m = GL3.mesh(o); MDL.cache.set(key, m); } return m; }
