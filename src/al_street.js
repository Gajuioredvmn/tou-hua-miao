// ================= 花街：十位高手的店 =================
// 從夜市往山上走的一條小路。每一位高手都有一間店；談成合作，花喵就把旗子插上他的屋頂，那間店的燈就亮起來。
//   ・星星越多，店越熱鬧：燈籠、花、排隊的人都會變多
//   ・傍晚打烊以後可以來走走；合作的店每天都分錢過來
const STR = { W: 13, D: 31, S: 1.18, at: { ji: [3.3, 25.6], rose: [9.7, 23.9], kui: [3.2, 21.0], liu: [9.9, 18.9], gui: [3.3, 16.1], kevin: [9.6, 14.1], bai: [3.3, 11.4], lin: [9.8, 9.2], peony: [3.5, 6.5], saint: [9.3, 4.2] }, roof: { ji: [0.75, 1.86, 0.1], rose: [0, 2.44, 0], kui: [0.06, 1.58, 0.1], liu: [-0.75, 1.93, -0.04], gui: [0.24, 1.5, 0.1], kevin: [-0.86, 1.73, 0], bai: [-0.62, 1.86, 0], lin: [0.45, 2.02, -0.3], peony: [0.86, 1.58, 0.3], saint: [0.42, 1.5, 0] }, road: [[6.5, 40], [6.5, 32], [6.5, 28.6], [6.0, 26.4], [6.9, 24.2], [6.1, 21.8], [6.9, 19.4], [6.1, 17.0], [6.9, 14.6], [6.1, 12.2], [6.9, 9.8], [6.2, 7.6], [6.9, 5.9]], cloud: 0.62 };
const alPos = id => { const p = STR.at[id]; return [p[0], id === 'saint' ? STR.cloud : 0, p[1]]; };
{ const w0 = worldPct; worldPct = function (run) { return Math.round((w0(run) - townOf(run).own * 5 - brN(run) * 2) * 75 / 85) + brN(run) * 2 + (townOf(run).own ? 5 : 0) + alN(run); }; }   // 花街十家＝10%
const ST_ALL = { T: 15, say: { ji: '攤子交給我！', rose: '唱片，換好了。', kui: '直播開著喔～！', liu: '……嗯。', gui: '粥煮好囉！', kevin: '今天，準時下班。', bai: '我穿了粉紅色。', lin: '阿福也來了。', peony: '門開著，進來。', saint: '……坐。' } };
class StreetScene {
  constructor(run, n, o = {}) { Object.assign(this, { kind: 'town', al: 1, run, n, town: o.town || null, t: 0, sel: null, coins: [], works: [], fx: new FX(), cat: { x: 0, y: 0 }, o, pop: null, inT: 0, bits: [] }); this.walk = Array.from({ length: 16 }, (_, i) => ({ key: ['cust1', 'coupleA', 'student', 'aunt', 'shopF', 'teacher', 'coupleB', 'kidA', 'aman', 'libboy', 'shopB', 'fen', 'stud', 'shopD', 'chief', 'kidB'][i], k: ((i >> 1) * 0.375 + (i % 2) * 0.06 + (i >> 1) % 3 * 0.01) % 1, s: (i % 2 ? 1 : -1) * 0.52, off: i % 2 ? 0.52 : -0.52, h: null })); this.fc = new Cat(0, 0); Object.assign(this.fc, { dir: 'right', moving: false, calm: true, carry: [] }); this.film = null; if (o.flag) this.film = { id: o.flag, t: 0, k: 'flag' }; else if (o.up) this.film = { id: o.up, t: 0, k: 'up' }; this.here = o.flag || o.up || o.at || MS_IDS.filter(k => alDone(run, k)).pop() || 'ji'; }
  update(dt) {
    this.t += dt; this.fx.update(dt); this.fc.t += dt; for (const c of this.coins) c.t += dt; this.coins = this.coins.filter(c => c.t < 2.1); const run = this.run, A = alOf(run);
    if (this.film) { this.filmTick(dt); return; }
    if (!this.uiOn) {
      const dk = (run.month || 1) + '-' + this.n, first = !A.seen;
      // 入帳不等金幣飛完，立刻顧店、離開或重新整理都不會漏領。
      if (A.paid !== dk && alIncome(run)) {
        this.pay = MS_IDS.filter(k => alPay(run, k)).map(k => [k, alPay(run, k)]);
        const sum = this.pay.reduce((total, q) => total + q[1], 0);
        run.money += sum; A.earn += sum; A.paid = dk; this.payT = 0.5;
      }
      A.seen = 1;
      if (first || this.pay || (!A.all && alN(run) === MS_IDS.length)) alSave(run);
      if (A.finalePending) { this.film = { k: 'all', id: null, t: 0 }; return; }
      this.uiOn = 1; this.ui();
      if (first) this.intro();
    }
    if (this.pay && (this.payT -= dt) < 0) {
      const q = this.pay.shift();
      if (q) { this.coins.push({ id: q[0], v: q[1], t: 0 }); SFX.play('coin'); this.payT = 0.24; }
      else this.pay = null;
    }
  }
  intro() { UI.modal(`<p class="eyebrow">花街</p><h2>十位高手，十家店</h2><p class="lead">「花喵，我想了很久。」美玲站在路口，「與其每天晚上去偷看別人的花……不如，正式去談合作。」</p><p class="lead">要讓高手點頭，方法只有一種：<b>替他顧一次店</b>。</p><p class="hint">談成了，花喵的旗子就插上他的屋頂；以後每天傍晚，那家店都會分錢過來。想玩再玩，不玩什麼都不會扣。</p>`, [{ label: '走吧！', primary: true, onClick: () => { const k = MS_IDS.find(k => alOk(this.run, k) && AL[k] && !alDone(this.run, k)); if (k) { this.sel = k; this.ui(); } } }], { pause: true, cls: 'small' }); }
  // 十面旗子都插上了：鏡頭從街口一路飄到山上，每一家的主人都站在門口
  allTick(dt) {
    const f = this.film, t0 = f.t; f.t += dt; const t = f.t, c = this.fc; if (!f.in) { f.in = 1; f.d = {}; streetUI.hide(); MUSIC.M.alall && SFX.play('chime'); Input.game = k => { if ((k === 'down' || k === 'tap' || k === 'key') && f.t > 0.8 && f.t < ST_ALL.T) f.t = ST_ALL.T - 0.01; return true; }; }
    const u = clamp((t - 0.8) / (ST_ALL.T - 2.2), 0, 1); f.z = lerp(27.5, 4.6, u); f.zoom = lerp(0.72, 0.66, Math.min(1, t)); if (t > ST_ALL.T - 1.2) { const k = smooth(clamp((t - ST_ALL.T + 1.2) / 2.6, 0, 1)); f.zoom = lerp(0.66, 1, k); f.z = lerp(4.6, GL3.cssW / GL3.cssH > 0.9 ? 15 : 17.9, k); }
    for (const id of MS_IDS) { const [x, , z] = alPos(id); if (!f.d[id] && f.z < z + 2.2) { f.d[id] = t; this.pop = { x, z, t: 0 }; const i = MS_IDS.indexOf(id); SFX.tone(392 * Math.pow(1.0595, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i]), 0.6, { vol: 0.12, type: 'triangle' }); SFX.tone(784 * Math.pow(1.0595, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][i]), 0.4, { vol: 0.05, type: 'sine', delay: 0.06 }); } }
    { const k = clamp(1 - u * 1.02, 0.03, 0.97), [x, z] = stAt(1 - k), [x2] = stAt(clamp(1.02 - k, 0, 0.99)); c.p = [x, 0, z]; c.moving = c.running = u > 0 && u < 1; c.play = c.moving ? null : { n: 'sit', o: { cam: 0.9, smile: 1 }, psi: 1.4, k: 1.4 }; c.dir = Math.abs(x2 - x) > 0.12 ? (x2 > x ? 'right' : 'left') : 'up'; }
    if (t0 < ST_ALL.T && t >= ST_ALL.T) { for (let i = 0; i < 34; i++) this.works.push({ t: -0.1 - i * 0.16, x: rnd(0.1, 0.9), y: rnd(0.05, 0.36), c: pick(MS_IDS.map(k => msM(k).col)), n: 30, r: rnd(60, 120), snd: false }); [523, 659, 784, 1047, 1319, 1568].forEach((q, i) => SFX.tone(q, 0.5, { delay: i * 0.1, vol: 0.11, type: 'triangle' })); UI.banner('十面旗子，都插上了'); CATV.say('trill', { vol: 0.7 }); }
    if (t > ST_ALL.T + 6.2) { this.film = null; Input.game = null; delete alOf(this.run).finalePending; alSave(this.run); this.ending(); }
  }
  // 插旗：從路上跳到屋頂，把旗子插下去——整間店亮起來
  filmTick(dt) {
    if (this.film.k === 'all') { this.allTick(dt); return; } const f = this.film, id = f.id, [X, Y, Z] = alPos(id), r = STR.roof[id].map(v => v * STR.S), c = this.fc, S = X < 6.5 ? 1 : -1, t0 = f.t; f.t += dt; const t = f.t, a = [X + S * 1.9, 0, Z + 1.5], b = [X + r[0] + S * 0.1, Y + r[1], Z + r[2] + 0.12]; if (!f.in) { f.in = 1; streetUI.hide(); Input.game = k => { if ((k === 'down' || k === 'tap' || k === 'key') && f.t > 0.8) { if (f.k === 'flag' && f.t < 2.95) f.t = 2.95; else if (f.t > 3.6 || f.k === 'up') f.t = 99; } return true; }; }
    if (f.k === 'flag') {
      f.lit = t > 3.0 ? smooth(clamp((t - 3.0) / 0.7, 0, 1)) : 0; f.has = t < 2.95; if (t < 1.1) { c.p = [a[0] + S * (1.1 - t) * 1.6, 0, a[2] + 0.3 * (1.1 - t)]; c.moving = c.running = true; c.dir = S > 0 ? 'left' : 'right'; } else if (t < 1.45) { c.p = a; c.moving = false; c.play = { n: 'crouch', o: { pu: 1 }, psi: S > 0 ? Math.PI - 0.3 : 0.3, k: 2 }; } else if (t < 2.2) { const k = (t - 1.45) / 0.75; if (t0 < 1.45) SFX.play('jump'); c.play = { n: 'stand', o: gaitJump(k, {}, 40, 0), psi: S > 0 ? Math.PI - 0.2 : 0.2, k: 9 }; c.p = [lerp(a[0], b[0], k), lerp(0, b[1], smooth(k)) + Math.sin(k * Math.PI) * 0.8, lerp(a[2], b[2], k)]; } else { c.p = b; c.moving = false; c.play = t < 3.05 ? { n: 'crouch', o: { cam: 0.2, np: t > 2.8 ? -0.1 : 0.5 }, psi: 0.6, k: 2 } : { n: 'sit', o: { cam: 0.95, smile: 1, eo: 1.05, np: 1.1 }, psi: 1.3, k: 1.6 }; if (t0 < 2.2) SFX.play('step'); }
      if (t0 < 3.0 && t >= 3.0) { SFX.play('knock'); vibrate([40, 30, 90]); [523, 659, 784, 1047, 1319].forEach((q, i) => SFX.tone(q, 0.34, { delay: 0.1 + i * 0.09, vol: 0.12, type: 'triangle' })); this.pop = { x: X, z: Z, t: 0 }; const N = id === 'saint' ? 26 : 7; for (let i = 0; i < N; i++) this.works.push({ t: -0.2 - i * 0.3, x: rnd(0.12, 0.88), y: rnd(0.06, 0.34), c: pick([msM(id).col, '#ff8ab8', '#ffd45a', '#7fe0ff', '#b8ff9a']), n: 28, r: rnd(60, 110), snd: false }); CATV.say('mew', { vol: 0.6, delay: 0.4 }); }
      if (t0 < 3.5 && t >= 3.5) UI.banner(`${MSHOP[id].who}　加入！　${alN(this.run)}／10`);
    } else { c.p = b; c.moving = false; c.play = { n: 'sit', o: { cam: 0.9, smile: 0.8 }, psi: 1.3, k: 1.4 }; if (t0 < 0.7 && t >= 0.7) { this.pop = { x: X, z: Z, t: 0 }; SFX.play('chime'); SFX.play('heart'); for (let i = 0; i < 3; i++) this.works.push({ t: -i * 0.3, x: rnd(0.2, 0.8), y: rnd(0.08, 0.3), c: pick(['#ff8ab8', '#ffd45a', '#7fe0ff']), n: 24, r: rnd(50, 90), snd: false }); } }
    if (t > (f.k === 'flag' ? (id === 'saint' ? 8 : 5.4) : 2.6)) { this.film = null; Input.game = null; this.sel = null; }
  }
  ending() { UI.modal(`<p class="eyebrow">花街</p><h2>十面旗子，都插上了</h2><p class="lead">山上到山下，整條街的燈都亮著。阿吉在喊客人，Rose 姐的唱片放到第三首，桂嬸又煮了一大鍋粥。</p><p class="lead">「以前他們排名次。」美玲說，「現在，他們排班表。」</p><p class="hint">罐罐 +200　世界各地開分店，因為有他們撐腰，便宜兩成</p>`, [{ label: '喵。', primary: true }], { pause: true, cls: 'small' }); }
  play(id) { if (this.leaving) return; this.leaving = true; streetUI.hide(); const { run, n, town } = this; SFX.play('ui'); UI.fade(() => alGo(run, id, o => setScene(new StreetScene(run, n, Object.assign({ town, at: id }, o)), 'none'))); }
  go() { if (this.leaving) return; this.leaving = true; streetUI.hide(); const { run, n, town } = this; if (town) UI.fade(() => { setScene(town, 'none'); town.sel = null; town.ui(); }); else UI.brief(n, run, () => Flow.startNight(n)); }
  ui() { streetUI.draw(this); }
  onAction() { }
}
const streetUI = {
  el: null, hide() { if (this.el) this.el.hidden = true; },
  draw(S) {
    if (!this.el) { this.el = document.createElement('div'); this.el.id = 'alst'; document.getElementById('btn-act').closest('#safe').appendChild(this.el); } const el = this.el, run = S.run; el.hidden = G.scene !== S || !!S.leaving || !!S.film; if (el.hidden) return; const N = alN(run), sel = S.sel, f = n => Math.round(n).toLocaleString('en-US');
    const pins = MS_IDS.map(k => { const q = alS(run, k).st, ok = alOk(run, k) && AL[k], g = msGot(run, k); return `<button type="button" class="tw-pin ${q ? 'own' : ''} ${ok && !q ? 'can' : ''} ${sel === k ? 'on' : ''}" data-k="${k}">${g ? msM(k).name : '？？？'}${q ? `<i>${'★'.repeat(q)}</i>` : ''}</button>`; }).join(''); let card;
    if (sel) {
      const D = MSHOP[sel], q = alS(run, sel), W = AL[sel], g = msGot(run, sel), ok = alOk(run, sel); card = `<div class="tw-h"><b>${g ? D.name : '還沒去過的店'}</b><button type="button" class="tw-x" data-x="1" aria-label="關閉">✕</button></div>`;
      if (!g) card += '<p>還沒看過這一家的鎮店花。晚上到巷子裡，跟著來找你的店貓走，就會到了。</p>'; else if (!ok) card += `<p>${D.who}說明天早上要來找美玲。等他來過，再談合作。</p>`; else if (!W) card += `<p>${D.who}還在想。過幾天再來問問看。</p>`;
      else if (!q.st) card += `<p>${W.pitch}</p><p class="tw-dim">談成以後，每天分到 ${money(AL_PAY[sel])} 起</p><button type="button" class="tw-buy" data-go="1">替${D.who}顧店</button>`;
      else card += `<p><em>${'★'.repeat(q.st)}${'☆'.repeat(3 - q.st)}</em>　每天分到 <b>${money(alPay(run, sel))}</b>${q.st < 3 ? `　下一顆星：${W.next[q.st]}` : ''}</p><button type="button" class="tw-buy ${q.st > 2 ? 'alt' : ''}" data-go="1">再去顧一次店</button>`;
    } else card = `<div class="tw-h"><b>${N ? `合作的店 ${N} 家` : '找一家店，談合作'}</b></div><p class="tw-dim">${N ? `每天傍晚一共分到 ${money(alIncome(run))}` : '亮黃色的店，主人在等你。'}</p><button type="button" class="tw-buy alt" data-out="1">${S.town ? '回小鎮' : '出門偷花'}</button>`;
    el.innerHTML = `<div class="tw-top"><div class="tw-goal"><span>花街　插旗 ${N} / 10</span><div class="tw-bar"><i style="width:${N * 10}%"></i></div><small class="px">現金 ${f(run.money)}</small></div><div class="tw-side"><small>星星 ${alStars(run)} / 30</small><small>統治率 ${worldPct(run)}%</small></div></div>${pins}<div class="tw-card">${card}</div>`;
    const on = (q, fn) => el.querySelectorAll(q).forEach(b => b.addEventListener('click', () => { SFX.init(); SFX.resume(); SFX.play('ui'); fn(b); })); on('.tw-pin', b => { S.sel = S.sel === b.dataset.k ? null : b.dataset.k; S.ui(); }); on('[data-x]', () => { S.sel = null; S.ui(); }); on('[data-go]', () => S.play(S.sel)); on('[data-out]', () => S.go()); el.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', e => e.stopPropagation())); this.place();
  },
  place() {
    const el=this.el;
    if (!el || el.hidden || !R3.on || !GL3.VP || el.classList.contains('index86')) return;
    const box=el.getBoundingClientRect(), top=el.querySelector('.tw-top'), card=el.querySelector('.tw-card');
    const lim=top ? top.offsetTop+top.offsetHeight+4 : 0, bot=card ? card.offsetTop-4 : box.height;
    for (const p of el.querySelectorAll('.tw-pin')) {
      const [x,y,z]=alPos(p.dataset.k), [px,py]=GL3.project(x,y+.1,z+1.35);
      const sx=px-box.left, sy=py-box.top, half=p.offsetHeight/2;
      p.style.visibility=sy-half<lim || sy+half>bot ? 'hidden' : '';
      p.style.transform=`translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -50%)`;
    }
  },
};
{ const h0 = UI.hud; UI.hud = function (m) { streetUI.hide(); return h0.call(this, m); }; }

// ---------- 花街的舞台 ----------
function stRoad(g, w) { const P = STR.road; g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.lineTo(...P[P.length - 1]); g.lineWidth = w; g.stroke(); }
function stAt(k) { const P = STR.road, n = P.length - 1, u = clamp(k, 0, 0.9999) * n, i = Math.floor(u), f = u - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)], q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f); return [q(0), q(1)]; }
function buildStreet() {
  makeSharedTextures(); const st = { kind: 'street', blocks: [], statics: [], glassMeshes: [], bushes: [], lamps: [] }, W = STR.W, D = STR.D, OX = 6, K = 54, G2 = 9, c = makeCanvas((W + OX * 2) * K, (D + G2) * K), g = c.getContext('2d'), R = rng(21); g.scale(K, K); g.translate(OX, 0); g.lineCap = g.lineJoin = 'round';
  { const q = g.createLinearGradient(0, 0, 0, D + G2); q.addColorStop(0, '#4d6b8c'); q.addColorStop(0.35, '#4c7a68'); q.addColorStop(1, '#4a7450'); g.fillStyle = q; g.fillRect(-OX, 0, W + OX * 2, D + G2); } for (let i = 0; i < 3600; i++) { g.fillStyle = ['rgba(20,50,50,0.2)', 'rgba(150,200,130,0.16)', 'rgba(60,110,90,0.24)'][i % 3]; g.beginPath(); g.ellipse(-OX + R() * (W + OX * 2), R() * (D + G2), 0.05 + R() * 0.2, 0.03 + R() * 0.09, R() * 3, 0, 7); g.fill(); }
  for (const k of MS_IDS) { const [x, z] = STR.at[k]; if (k === 'saint') continue; g.strokeStyle = '#3f4a4a'; g.lineWidth = 1.16; g.beginPath(); g.moveTo(x, z + 0.8); g.quadraticCurveTo(x, z + 1.3, 6.5, z + 1.4); g.stroke(); g.strokeStyle = '#b39a7c'; g.lineWidth = 0.98; g.stroke(); g.fillStyle = 'rgba(20,24,30,0.32)'; g.beginPath(); g.ellipse(x, z + 0.1, 1.75, 1.05, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#37424a'; stRoad(g, 2.5); g.strokeStyle = '#c2a988'; stRoad(g, 2.28); g.strokeStyle = '#b29877'; stRoad(g, 1.9);
  for (let i = 0; i < 1150; i++) { const [x, z] = stAt(R()), a = R() * 6.28, r = Math.sqrt(R()) * 1.04; g.fillStyle = ['#c9b293', '#a88e6e', '#bba284', '#d4c0a2'][i % 4]; g.strokeStyle = 'rgba(70,52,44,0.4)'; g.lineWidth = 0.022; g.beginPath(); g.ellipse(x + Math.cos(a) * r, z + Math.sin(a) * r * 0.6, 0.12 + R() * 0.08, 0.08 + R() * 0.05, R() * 3, 0, 7); g.fill(); g.stroke(); }
  for (let i = 0; i < 420; i++) { const [x, z] = stAt(R()), s = R() < 0.5 ? -1 : 1, X = x + s * (1.3 + R() * 0.4), Z = z + (R() - 0.5) * 0.5; g.fillStyle = '#3f7a4a'; g.beginPath(); g.arc(X, Z + 0.04, 0.085, 0, 7); g.fill(); g.fillStyle = ['#ff9fc4', '#ffd86a', '#ffffff', '#c8a4f4', '#ff7a8a'][i % 5]; g.beginPath(); g.arc(X, Z, 0.062, 0, 7); g.fill(); }
  { const q = g.createLinearGradient(0, 0, 0, 5.4); q.addColorStop(0, 'rgba(180,196,240,0.95)'); q.addColorStop(1, 'rgba(180,196,240,0)'); g.fillStyle = q; g.fillRect(-OX, 0, W + OX * 2, 5.4); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${220 + R() * 35},${226 + R() * 28},255,${0.1 + R() * 0.2})`; g.beginPath(); g.ellipse(-OX + R() * (W + OX * 2), R() * 4.6, 0.5 + R() * 1.2, 0.22 + R() * 0.4, 0, 0, 7); g.fill(); } }
  for (const [a, b] of [[-OX, -OX + 4.5], [W + OX, W + OX - 4.5]]) { const q = g.createLinearGradient(a, 0, b, 0); q.addColorStop(0, 'rgba(70,112,78,1)'); q.addColorStop(1, 'rgba(70,112,78,0)'); g.fillStyle = q; g.fillRect(Math.min(a, b), 0, 4.5, D + G2); }
  const gm = new MeshBuilder(); gm.quad(c, [-OX, 0, 0], [W + OX, 0, 0], [W + OX, 0, D + G2], [-OX, 0, D + G2], [0, 1, 0]); const far = paintFlat('#46704e'), fog = paintFlat('#a8b6de'); gm.quad(far, [-40, -0.03, 0], [W + 40, -0.03, 0], [W + 40, -0.03, D + 30], [-40, -0.03, D + 30], [0, 1, 0]); gm.quad(fog, [-40, -0.04, -40], [W + 40, -0.04, -40], [W + 40, -0.04, 0.02], [-40, -0.04, 0.02], [0, 1, 0]); st.ground = gm.build();
  // 上雲端的石階
  { const m = new MeshBuilder(), a = { img: paintFlat('#dfe6f6') }, b = { img: paintFlat('#a9b4d2') }; for (let i = 0; i < 6; i++) { const x = 6.95 + i * 0.2, z = 5.9 - i * 0.16, y = 0.1 + i * 0.1; m.box(x - 0.3, 0, z - 0.14, x + 0.3, y, z + 0.14, { front: b, left: b, right: b, back: b, top: a }); } st.blocks.push({ id: 'steps', meshes: m.build(), box: [0, 0, 0, 0, 0, 0], fade: 1 }); }
  const T = rng(5); for (let i = 0; i < 120; i++) { const x = -5 + T() * 23, z = 1 + T() * 30; if (x > 0.9 && x < 12.1 && !(T() < 0.0)) continue; st.bushes.push({ x, z, k: i % 3, s: 0.9 + T() * 0.8, flip: i % 2 }); } for (const [x, z] of [[1.0, 18.6], [12.3, 21.4], [1.1, 13.7], [12.4, 16.5], [1.2, 9.0], [12.2, 11.7], [1.2, 23.4], [12.2, 26.4], [1.2, 28.5], [11.4, 29], [4.6, 29.4], [8.4, 29.6]]) st.bushes.push({ x, z, k: Math.round(x + z) % 3, s: 0.9, flip: x > 6 });
  for (let i = 1; i < 11; i++) { const [x, z] = stAt(i / 11); st.lamps.push({ x: x + (i % 2 ? -1.35 : 1.35), z }); } return st;
}
// 花喵的旗子：貓掌印、那位高手的顏色，會飄
function alFlag(id, i) {
  const k = 'alflag_' + id + i; if (TEX[k]) return TEX[k]; const w = 1.15, h = 1.5, K = 100, c = makeCanvas(w * K, h * K), g = c.getContext('2d'), col = msM(id).col; g.scale(K, K); g.lineJoin = g.lineCap = 'round'; const wv = u => Math.sin(u * 5 - i / 8 * TAU) * 0.055 * u, P = (u, v) => [0.13 + u * 0.92, 0.12 + v * 0.62 + wv(u) + u * 0.02]; g.beginPath(); for (let j = 0; j <= 12; j++) { const p = P(j / 12, 0); g[j ? 'lineTo' : 'moveTo'](...p); } for (let j = 12; j >= 0; j--) g.lineTo(...P(j / 12, 1)); g.closePath(); g.fillStyle = col; g.strokeStyle = '#2a1c34'; g.lineWidth = 0.05; g.stroke(); g.fill(); g.save(); g.clip(); for (let j = 0; j < 12; j++) { const u = j / 12, s = Math.cos(u * 5 - i / 8 * TAU); g.fillStyle = s > 0 ? `rgba(255,255,255,${s * 0.22})` : `rgba(30,10,40,${-s * 0.2})`; g.fillRect(0.13 + u * 0.92, 0, 0.08, 1); } g.restore(); { const p = P(0.5, 0.5); alPaw(g, p[0], p[1] - 0.01, 0.23, '#fffaf0', -0.12); } g.strokeStyle = '#2a1c34'; g.lineWidth = 0.085; g.beginPath(); g.moveTo(0.12, 0.06); g.lineTo(0.12, h - 0.02); g.stroke(); g.strokeStyle = '#e8c890'; g.lineWidth = 0.045; g.stroke(); g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(0.12, 0.065, 0.055, 0, 7); g.fill(); g.lineWidth = 0.02; g.strokeStyle = '#2a1c34'; g.stroke(); c.__mip = true; return (TEX[k] = { img: c, w, h, ax: 0.12 / w, lift: 0 });
}
function stLantern(i) { const id = 'stlan' + i; if (TEX[id]) return TEX[id]; const c = makeCanvas(48, 60), g = c.getContext('2d'); g.strokeStyle = '#3a1c2a'; g.lineWidth = 3; g.fillStyle = ['#ff5a48', '#ffb83a', '#ff8ab4'][i]; g.beginPath(); g.ellipse(24, 28, 19, 21, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,244,190,0.75)'; g.beginPath(); g.ellipse(24, 28, 9, 14, 0, 0, 7); g.fill(); g.fillStyle = '#e8b84a'; g.fillRect(17, 4, 14, 6); g.fillRect(17, 47, 14, 6); return (TEX[id] = { img: c, w: 0.27, h: 0.34, lift: -0.17 }); }
StreetScene.prototype.render3D = function () {
  if (!R3.fontsOk || !MDL.has('aji')) { R3.blank(); R3.ovBegin(); if (!this.ld) { this.ld = 1; MDL.only('street'); } return; }
  const st = R3.stages.street || (R3.stages.street = buildStreet()), F = R3.newFrame(), run = this.run, t = this.t, f = this.film, ALL = f && f.k === 'all' ? f : null, P = ALL ? [6.5, f.z || 27.5] : f ? STR.at[f.id] : this.sel ? STR.at[this.sel] : null, wide = GL3.cssW / GL3.cssH > 0.9, L = [], cp = Math.cos(0.72); R3.pitch = 0.72; R3.cam.tzoom = ALL ? (f.zoom || 0.62) * (wide && f.t < ST_ALL.T + 1.4 ? lerp(0.52, 1, smooth(clamp((f.t - ST_ALL.T + 1.2) / 2.6, 0, 1))) : 1) : f ? (wide ? 0.42 : 0.6) : P ? 0.7 : 1;
  R3.follow(P ? P[0] * (f ? 0.85 : 0.6) + 6.5 * (f ? 0.15 : 0.4) : 6.5, P ? P[1] + (f ? 0 : wide ? 1 : 3.4) : wide ? 15 : 17.9, R3.dt, !R3.cam.ready, { w: wide ? 27 : 13.2, zmin: wide ? 6 : 3, zmax: 27 }, { w: STR.W });
  const spr = (a, x, y, z, s = 1, o = {}) => pushSprite(F.sprites, Object.assign({}, a, { w: a.w * s, h: a.h * s, lift: (a.lift || 0) * s }), x * TS, z * TS, Object.assign({ lift: y * cp, minLight: [0.5, 0.46, 0.5] }, o));
  MDL.draw(F, 'asign', 6.5, 0, 29.9, PROP_S.asign * 1.2, 0, { minLight: [0.2, 0.17, 0.2] });
  for (const id of MS_IDS) {
    const [x, y, z] = alPos(id), q = alS(run, id).st, S = STR.S, k = f && f.id === id && f.k === 'flag' ? f.lit : q ? 1 : 0, open = alOk(run, id), sd = x < 6.5 ? 1 : -1, bump = f && f.id === id && f.k === 'flag' && f.t > 3 && f.t < 3.5 ? 1 + Math.sin((f.t - 3) / 0.5 * Math.PI) * 0.06 : 1, d = msGot(run, id) ? 0.62 : 0.36, m = MDL.cache, key = 'st' + id; let M = m.get(key); if (!M) { M = GL3.mesh(MDL.verts('a' + id, 0, 0, 0, PROP_S['a' + id] * S, x < 6.5 ? 0.12 : -0.12)); m.set(key, M); }
    F.lit.push({ mesh: M, img: MDL.img['a' + id], sh: true, o: { off: [x, y, z], scl: bump > 1.001 ? [1, bump, 1] : undefined, tint: [lerp(d * 0.8, 0.77, k), lerp(d * 0.86, 0.74, k), lerp(d * 1.15, 0.74, k), 1], minLight: [0.05 * k, 0.04 * k, 0.03 * k] } });
    if (k > 0.02) { L.push({ x: x + sd * 0.2, y: y + 0.9, z: z + 1.5, r: 2.5 + q * 0.25, c: [0.42 * k, 0.27 * k, 0.15 * k], pri: 2 + q }); groundQuad(F.decalGlow, x, z + 1.4, 3.4, 1.8, 0, [1, 0.72, 0.4, 0.3 * k], 0.02); const r = STR.roof[id]; if (!f || f.id !== id || !f.has) spr(alFlag(id, Math.floor(t * 9) % 8), x + r[0] * S, y + r[1] * S, z + r[2] * S, 0.95, { minLight: [0.75, 0.72, 0.72] }); }
    else if (open && AL[id]) { const p = 0.5 + 0.5 * Math.sin(t * 3); groundQuad(F.decalGlow, x, z + 1.3, 3.2, 1.8, 0, [1, 0.86, 0.4, 0.2 + p * 0.2], 0.02); }
    // 星星越多越熱鬧
    if (q && k > 0.5) { if (q >= 2) { for (let i = 0; i < 7; i++) { const u = i / 6, X = x - 1.35 + u * 2.7, Y = y + 1.62 - Math.sin(u * Math.PI) * 0.24 + Math.sin(t * 1.4 + i) * 0.015; spr(stLantern(i % 3), X, Y, z + 1.0, 0.9, { unlit: 0.7 }); glowQuad(F.glow, X, Y, z + 1.02, 0.26, [1, 0.6, 0.35, 0.36]); } for (const s of [-1, 1]) spr(ART.icon(['rose', 'sunflower', 'lisianthus', 'carnation'][(id.length + (s > 0 ? 1 : 0)) % 4]), x + s * 1.35, y + 0.02, z + 1.15, 1.7); } if (q >= 3) for (let i = 0; i < 6; i++) { const u = (t * 0.32 + i / 6) % 1; glowQuad(F.glow, x + Math.sin(i * 2.4) * 1.3, y + 0.6 + u * 2.2, z + 0.9, 0.1, [1, 0.86, 0.45, Math.sin(u * Math.PI)]); }
      for (let i = 0; i < (ALL ? 0 : q); i++) { const KK = ['cust2', 'aman', 'student', 'shopB', 'coupleA', 'kidA', 'teacher', 'libboy', 'fen', 'stud'], h = { key: KK[(MS_IDS.indexOf(id) + i * 3) % 10], dir: 'up', moving: false, t: t + i }; const A = ART.human(h); spr(A, x + (i - (q - 1) / 2) * 0.62 + sd * 0.15, 0, z + 1.75 + (i % 2) * 0.22, 0.6); shadowAt(F, (x + (i - (q - 1) / 2) * 0.62 + sd * 0.15) * TS, (z + 1.75 + (i % 2) * 0.22) * TS, 0.5, 0.2); } }
  }
  if (ALL && f.d) for (const id of MS_IDS) { const [x, y, z] = alPos(id), t1 = f.d[id]; if (t1 === undefined) continue; const u = clamp((f.t - t1) / 0.4, 0, 1), sd = x < 6.5 ? 1 : -1, X = x + sd * 1.05, Z = z + 1.62; spr(ART.human({ key: 'm_' + id, dir: 'down', moving: false, t: t + z }), X, y * (1 - 0.0) + Math.abs(Math.sin(Math.min(1, (f.t - t1) / 0.9) * Math.PI * 2)) * 0.14, Z, 0.92); shadowAt(F, X * TS, Z * TS, 0.6, 0.24); for (let i = 0; i < 10; i++) { const q = ((f.t - t1) * 0.5 + i / 10) % 1; groundQuad(F.flat, x + Math.sin(i * 2.4 + q * 3) * 1.5, z + 1.2 + Math.cos(i * 3.1) * 0.7, 0.1, 0.07, i + t * 2, [1, 0.72 + (i % 3) * 0.08, 0.82, u * Math.sin(q * Math.PI)], 2.6 * (1 - q)); } }
  // 山上的雲
  for (let i = 0; i < 16; i++) { const u = (i * 0.37 + t * 0.006 * (1 + i % 3)) % 1; glowQuad(F.soft, -3 + u * 20, 0.15 + (i % 3) * 0.1, 1.2 + (i % 5) * 0.75, 0.9 + (i % 4) * 0.3, [0.86, 0.9, 1, 0.26]); }
  for (const b of st.bushes) { const a = ART.bush(b.k); F.bushes.push(billboard(a.img, b.x, b.z, a.w * b.s, a.h * b.s, { flip: b.flip, lift: a.lift * b.s })); }
  const nW = Math.min(16, 3 + alStars(run)); this.walk.slice(0, nW).forEach((w, i) => { w.k = (w.k + w.s * R3.dt / 46 + 1) % 1; const [x, z] = stAt(w.k * 0.97); if (ALL && f.k && this.fc.p && Math.hypot(x + w.off - this.fc.p[0], z - this.fc.p[2]) < 1.1) return; const [x2, z2] = stAt(clamp(w.k * 0.97 + 0.01 * Math.sign(w.s), 0, 0.99)), dx = x2 - x, dz = z2 - z, A = ART.human({ key: w.key, dir: Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'right' : 'left') : dz > 0 ? 'down' : 'up', moving: true, t: t * 0.8 + i }); spr(A, x + w.off, 0, z, 0.6); shadowAt(F, (x + w.off) * TS, z * TS, 0.5, 0.2); });
  // 花喵
  { const c = this.fc; let p = c.p; if (!f) { const [x, , z] = alPos(this.here), s = x < 6.5 ? 1 : -1; p = [x + s * 1.75, 0, z + 1.55]; c.moving = c.running = false; if (!c.play || c.play.n !== 'sit') c.play = { n: 'sit', o: { cam: 0.7, look: 0.2, smile: 0.4 }, psi: s > 0 ? 1.9 : 1.2, k: 1.4 }; } if (p) { c.x = p[0] * TS; c.y = p[2] * TS; c.h = p[1]; c.top = p[1] > 0.05; catSprites(F, c, { minLight: [0.55, 0.5, 0.52] }); if (p[1] < 0.05) shadowAt(F, c.x, c.y, 0.6, 0.26); if (f && f.has) { const s = c.dir === 'left' || (c.play && Math.cos(c.play.psi) < 0) ? -1 : 1; spr(alFlag(f.id, Math.floor(t * 12) % 8), p[0] + s * 0.36, p[1] + 0.22, p[2] + 0.08, 0.95, { minLight: [0.75, 0.72, 0.72] }); } } }
  if (this.pop) { const p = this.pop; p.t += R3.dt; if (p.t < 1.4) { const k = p.t / 1.4; ringVerts(F.decalAdd, p.x, p.z + 0.8, k * 6, 0.6, [1, 0.8, 0.6, 1 - k]); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = k * (1.2 + (i % 7) * 0.4); groundQuad(F.flat, p.x + Math.cos(a) * r, p.z + 0.8 + Math.sin(a) * r * 0.8, 0.14, 0.09, a + t * 4, [1, 0.6 + (i % 3) * 0.13, 0.7, 1 - k], 0.3 + Math.sin(k * 3.14) * (1.5 + (i % 5) * 0.4)); } } else this.pop = null; }
  for (const l of st.lamps) { glowQuad(F.glow, l.x, 0.9, l.z, 0.34, [1, 0.8, 0.5, 0.55]); glowQuad(F.soft, l.x, 0.9, l.z, 0.07, [1, 0.95, 0.8, 1]); groundQuad(F.decalGlow, l.x, l.z + 0.2, 1.5, 0.9, 0, [1, 0.78, 0.45, 0.2], 0.02); }
  const env = { clear: [0.32, 0.36, 0.56], amb: [0.32, 0.31, 0.45], sky: [0.09, 0.09, 0.16], sunDir: [0.55, 0.6, 0.5], sunCol: [0.52, 0.42, 0.44], toon: 0.15, fogCol: [0.5, 0.54, 0.76], fog: [48, 110], shadow: 16, ao: 0.6, cloud: 0.15, rim: [1, 0.76, 0.6, 0.8], mist: [0, 0, 0, 0], points: R3.pickLights(L, NPL), spots: [] };
  R3.render(st, F, env, { bloom: 0.55, thresh: 0.78, tilt: [0.08, 0.92], vig: 0.35, grade: [1.01, 1, 1.01], sat: 1.18, film: 1, exp: 1.0 }); streetUI.place(); const g = R3.ovBegin(); if (!g) return; fireworks2D(this, g, R3.W, R3.H);
  if (ALL && f.d && f.t < ST_ALL.T + 0.4) for (const id of MS_IDS) { const t1 = f.d[id]; if (t1 === undefined || f.t - t1 > 1.9) continue; const [x, y, z] = alPos(id), sd = x < 6.5 ? 1 : -1, [sx, sy] = GL3.project(x + sd * 1.05, y + 1.75, z + 1.62), k = Math.min(1, (f.t - t1) / 0.18), a = Math.min(1, (1.9 - f.t + t1) / 0.3); g.save(); g.globalAlpha = a; g.font = `900 16px ${BOLD_FONT}`; const s = ST_ALL.say[id], w = g.measureText(s).width + 26, q = clamp(sx, w / 2 + 8, R3.W - w / 2 - 8); g.translate(q, sy - 18); g.scale(k, k); g.fillStyle = '#fffdf6'; g.strokeStyle = '#2a1c34'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx - q - 7, 14); g.lineTo(sx - q, 26); g.lineTo(sx - q + 8, 14); CM.rr(g, -w / 2, -18, w, 35, 17); g.stroke(); g.fill(); g.fillStyle = '#2a1c34'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 0); g.restore(); }
  for (const c of this.coins) { const [x, y0, z] = alPos(c.id), [sx, sy] = GL3.project(x, y0 + 2, z), a = Math.min(1, (2.1 - c.t) / 0.4); CM.text(g, sx, sy - c.t * 15, '+' + c.v.toLocaleString('en-US'), '#ffe27a', 12 + 6 * Math.min(1, c.t / 0.2), a); }
};
StreetScene.prototype.render = function (ctx) { Atlas86.paint(this,ctx); };

// ---------- 接到傍晚 ----------
function alStreet(run, n, town, at) { return MDL.only('street').then(ok => ok && setScene(new StreetScene(run, n, { town, at }), 'none')); }
{
  const d0 = Flow.dayDone; Flow.dayDone = function (n) { const run = G.run; if (townOpen(run) || !alAny(run) || !R3.on) return d0.call(this, n); UI.shop(run, () => UI.fade(() => alStreet(run, n, null)), n); };
  // 小鎮上的「花街」按鈕、合作的店分的錢
  const u0 = townUI.draw; townUI.draw = function (S, hide) { u0.call(this, S, hide); const el = this.el, run = S.run; if (!el || el.hidden || !R3.on || !alAny(run)) return; const nw = MS_IDS.some(k => AL[k] && alOk(run, k) && !alDone(run, k)), b = document.createElement('button'); b.type = 'button'; b.className = 'tw-globe tw-street' + (nw ? ' nw' : ''); b.innerHTML = `花街<small>${alN(run)}/10</small>`; b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => { if (S.leaving) return; SFX.play('ui'); townUI.hide(); UI.fade(() => alStreet(run, S.n, S)); }); el.appendChild(b); };
  const t0 = TownScene.prototype.update; TownScene.prototype.update = function (dt) { const was = this.phase; t0.call(this, dt); if (was === 'in' && this.phase === 'pay') { const run = this.run, A = alOf(run), dk = (run.month || 1) + '-' + this.n, v = alIncome(run); if (v && A.paid !== dk) { A.paid = dk; A.earn += v; this.queue.push([{ id: 'al', pos: [11.4, 24.2] }, v]); } } };
  // 合作的高手也能當分店的店長；十家都合作以後，去世界各地開店便宜兩成
  for (const m of MANAGERS) { const o = m.ok; if (MS_IDS.includes(m.id)) m.ok = r => o(r) || alDone(r, m.id); }
  for (const c of CITIES) { const c0 = c.cost; Object.defineProperty(c, 'cost', { get: () => (G.run && alN(G.run) >= 10 ? Math.round(c0 * 0.8 / 1000) * 1000 : c0) }); }
}
