// ================= 世界巡店 =================
// 花喵自己飛過去看看：鑽進寫著「易碎」的紙箱，貼上翅膀，從台灣飛到世界地圖上的城市。
//   ・每個城市有自己的街景、一隻當地的貓、一種只有那裡才有的偷花玩法，兩分鐘左右
//   ・玩過一個，下一站就開。星星越多，那個城市的分店越便宜、賺得越多
//   ・想玩就玩：什麼都不會扣，也不會花錢
const TRIPS = ['tokyo', 'paris', 'ams', 'ny', 'dubai'];
function tpOf(run) { return run.trip || (run.trip = { s: {}, seen: 0 }); }
const tpS = (run, id) => tpOf(run).s[id] || { st: 0, n: 0, best: 0 };
const tpReady = id => !!(AL[id] && AL[id].trip);
const tpOpen = (run, id) => { const i = TRIPS.indexOf(id); return i >= 0 && tpReady(id) && (i === 0 || tpS(run, TRIPS[i - 1]).st > 0 || !!worldOf(run)[id] || tpS(run, id).n > 0); };
const tpAny = run => alAny(run) || townOf(run).own, tpNext = run => TRIPS.find(k => tpOpen(run, k) && !tpS(run, k).st);
function tpSave(run) { try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d && d.run) { d.run.trip = run.trip; d.run.cans = run.cans; d.t = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(d)); Cloud.save(d); } } catch (e) { } }
// 分店的價錢、收入
{
  for (const c of CITIES) if (TRIPS.includes(c.id)) { const d = Object.getOwnPropertyDescriptor(c, 'cost'), g0 = d.get || (() => d.value); Object.defineProperty(c, 'cost', { configurable: true, get: () => { const v = g0(); return G.run ? Math.round(v * (1 - 0.1 * tpS(G.run, c.id).st) / 1000) * 1000 : v; } }); c.base = g0; }
  const w0 = worldIncome; worldIncome = function (run) { const n = townOf(run).lastN || 0, k = 1 + Math.min(0.6, n * 0.02); let x = 0; for (const c of CITIES) if (TRIPS.includes(c.id) && worldOf(run)[c.id]) x += c.base() * 0.1 * (1 + 0.25 * tpS(run, c.id).st) - c.cost * 0.1; return w0(run) + Math.round(x * k / 100) * 100; };
}
// ---------- 當地的人（零件跟大家一樣，配色、衣服不一樣）----------
const TPK = (() => {
  const legs = [['hips', 'pants', 'pel'], ['leg_long', 'pants', 'leg']], shoe = [['shoe_up', 'shoes', 'foot'], ['sole', 'sole', 'foot']], sneak = [['sneaker', 'shoes', 'foot'], ['sole', 'white', 'foot']], arm = [['arm', 'skin', 'arm'], ['hand', 'skin', 'hand']], H = [['head', 'skin', 'head']], HO = [['head_old', 'skin', 'head']];
  const pony = i => [['hair_pony' + i, 'hair', 'head'], ['pony_tail', 'hair', 'tail'], ['scrunchie', 'trim', 'tail']], hair = k => [['hair_' + k, 'hair', 'head']], suit = tie => [['shirt_v', 'white', 'torso'], ['collar_shirt', 'white', 'torso'], ...(tie ? [[tie, 'red', 'torso']] : []), ['jacket', 'shirt', 'torso'], ['lapels', 'extra', 'torso'], ['sleeve_l', 'shirt', 'arm'], ['cuff', 'white', 'arm'], ...arm], apron = b => [['shirt_' + b, 'shirt', 'torso'], ['crew', 'trim', 'torso'], ['sleeve_m', 'shirt', 'arm'], [b === 'm' ? 'apron_m' : 'apron', 'extra', 'torso'], [b === 'm' ? 'apron_bits_m' : 'apron_bits', 'extra', 'torso'], ['pocket', 'extra', 'torso'], ...arm];
  const blouse = [['blouse', 'shirt', 'torso'], ['collar_round', 'trim', 'torso'], ['buttons4', 'button', 'torso'], ['sleeve_s', 'shirt', 'arm'], ...arm], plain = b => [['shirt_' + b, 'shirt', 'torso'], ['crew', 'trim', 'torso'], ['sleeve_m', 'shirt', 'arm'], ...arm], cloth = (a, b) => ({ shirt: a || { k: 5 }, pants: b || { k: 5 }, extra: { k: 5 } }), M = { ew: 1.55, eh: 2.0, bw: 0.95, by: -2.45 }, W = { lash: 1, bw: 0.62 }, O = { ew: 1.35, eh: 1.5, old: 1, brow: '#eceef4', bw: 1.25, bl: 2.6, by: -1.9 };
  return { legs, shoe, sneak, arm, H, HO, pony, hair, suit, apron, blouse, plain, cloth, M, W, O, add(k, base, parts, o, she) { PEOPLE[k] = Object.assign({ key: k, clothes: 'plain', blush: !!she }, base, { kit: parts }, o); if (she) SHE.add(k); } };
})();
// ---------- 當地的貓 ----------
class TpPal extends MsPal {
  constructor(S, id, name, pal, gear) { SHOP_CATS[id] = { name, pal }; RV[id] = { gear: gear || {}, fat: pal.fat || 0 }; try { super(S, id); } finally { delete RV[id]; } this.gear = gear || {}; this.C = { gear: this.gear }; }
}
// ---------- 一趟旅行 ----------
class TripZone extends MsWork {
  // 不分店員、店主：開場 → 玩 → 結局 → 星星 → 回世界地圖
  *flow() {
    const W = this.AL, run = this.run, A = tpOf(run); this.film(true); yield* W.intro(this, tpS(run, this.id2).n);
    for (;;) {
      this.score = 0; this.over2 = false; this.star = null; W.reset(this); this.film(false); this.shout('開始！', 0.9); SFX.play('chime'); this.tml = W.time; W.start(this);
      while (this.tml > 0 && !this.over2) { const dt = yield; this.tml = Math.max(0, this.tml - dt); W.play(this, dt); if (this.tml < 5.01 && Math.ceil(this.tml) !== this.tk) { this.tk = Math.ceil(this.tml); if (this.tk > 0) SFX.tone(880, 0.05, { vol: 0.07 }); } }
      this.film(true); this.shout(W.over1 ? W.over1(this) : '時間到！', 1.2); SFX.play('chime'); yield* W.end(this); const st = W.stars(this), S = A.s[this.id2] || (A.s[this.id2] = { st: 0, n: 0 }), was = S.st; S.n++; S.best = Math.max(S.best || 0, this.score); S.st = Math.max(S.st, st); const nw = Math.max(0, S.st - was), cans = nw * 20; if (cans) run.cans += cans; run.stats.trip = (run.stats.trip || 0) + 1; tpSave(run); checkAchievements(run);
      yield* W.react(this, st, !was); const pick = yield* this.result(st, was, cans); if (pick === 'again') { this.film(true); yield* this.hold(0.1); continue; } if (!was && st && W.bye) yield* W.bye(this); const R = { id: this.id2, first: !was && st > 0, up: st > was }; if (fsHas(run, this.id2)) { const sc = this.sc, id = this.id2, add = this.score; this.takeIn(null); UI.setAction(null); UI.setSkills([]); UI.fade(() => { sc.done = 1; this.cine2(false); Input.game = null; fsGo(run, id, sc.ret, { add, ret: R }); }); return; } this.goBack(R); return;
    }
  }
  goLb() { return FSH[this.id2] ? '去店裡' : '回家'; }
  capacity() { return clamp(this.sc.capacity() + 1, 3, 5); }
  hud() {
    if (UI.mode !== 'work') return; const L = Math.ceil(this.tml === undefined ? this.AL.time : this.tml), W = this.AL, st = this.ph === 'play' ? W.stars(this) : 0; UI.setHTML(UI.phaseEl, 'phase', `<span class="lbl">${W.city}</span><b class="px">${Math.floor(L / 60)}:${String(L % 60).padStart(2, '0')}</b>`); UI.phaseEl.classList.toggle('late', this.ph === 'play' && L <= 5); UI.setHTML(UI.moneyEl, 'money', `<span class="lbl">${W.unit}</span><b class="px">${W.count ? W.count(this) : this.score}</b>`); UI.setHTML(UI.cansEl, 'cans', `<b class="alst">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></b>`);
  }
}
const tpLine = (hm, S) => { const W = hm.AL; return !S.st && !S.was ? W.fail : S.st > S.was ? `罐罐 +${S.cans}　這裡的裝潢便宜 ${S.st} 成` : S.st >= 3 ? '滿分！' : `下一顆星：${W.next[S.st]}`; };
for (const k of TRIPS) AL_ZONE[k] = TripZone;
function tpGo(run, id, ret) { return MDL.only('s_' + id).then(() => setScene(new WorkScene(run, id, ret), 'work')); }

// ---------- 從世界地圖飛過去 ----------
const TP_TW = [23.8, 121];
function tpBoxImg() { const id = 'tpbox'; if (TEX[id]) return TEX[id]; const w = 1.5, h = 0.62, K = 260, c = makeCanvas(w * K, h * K), g = c.getContext('2d'); g.scale(K, K); g.lineJoin = g.lineCap = 'round'; g.lineWidth = 0.02; g.strokeStyle = '#3a2430'; const poly = (P, f) => { g.fillStyle = f; g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); g.stroke(); }; poly([[0.5, 0.3], [0.05, 0.1], [0.12, 0.26], [0.5, 0.46]], '#fbf4e2'); poly([[1.0, 0.3], [1.45, 0.1], [1.38, 0.26], [1.0, 0.46]], '#fbf4e2'); g.strokeStyle = 'rgba(200,80,90,0.8)'; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(0.75 + s * (0.36 + i * 0.1), 0.26 - i * 0.045); g.lineTo(0.75 + s * (0.36 + i * 0.1), 0.38 - i * 0.05); g.stroke(); } g.strokeStyle = '#3a2430'; poly([[0.46, 0.2], [1.04, 0.2], [1.0, 0.58], [0.5, 0.58]], '#d8a868'); poly([[0.46, 0.2], [0.36, 0.13], [0.42, 0.25]], '#e8bc80'); poly([[1.04, 0.2], [1.14, 0.13], [1.08, 0.25]], '#e8bc80'); g.fillStyle = '#c83a3a'; g.font = `900 0.12px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('易碎', 0.75, 0.42); g.lineWidth = 0.014; g.strokeStyle = '#c83a3a'; g.strokeRect(0.6, 0.33, 0.3, 0.18); c.__mip = true; return (TEX[id] = { img: c, w, h, lift: 0 }); }
WorldScene.prototype.trip = function (id, back, shop) {
  const c = CITIES.find(x => x.id === id); if (this.fly || !c) return; const from = back ? c.ll : TP_TW, to = back ? TP_TW : c.ll; this.fly = { id, t: 0, d: back ? 2.6 : 4.2, from, to, back, shop, cat: Object.assign(new Cat(0, 0), { play: null }) }; worldUI.hide(); this.sel = null; if (!back) { SFX.play('jump'); CATV.say('trill', { vol: 0.6 }); SFX.noise(1.2, { vol: 0.08, freq: 500 }); }
};
{
  const u0 = WorldScene.prototype.update; WorldScene.prototype.update = function (dt) { u0.call(this, dt); const f = this.fly; if (!f || f.done) return; f.t += dt; f.cat.t += dt; if (f.back) { if (f.t > f.d) { this.fly = null; this.ui(); if (this.after) { const a = this.after; this.after = null; a(); } } return; } if (f.t > f.d - 0.35) { f.done = 1; const S = this; UI.fade(() => (f.route ? rtSky(S.run, f.route, r => S.home(r)) : f.bx ? bxGo(S.run, f.id, r => S.home(r)) : f.ga ? gaGo(S.run, f.id, r => S.home(r)) : f.ev ? fsGo(S.run, f.id, r => S.home(r), { ev: f.ev }) : (f.shop ? fsGo : tpGo)(S.run, f.id, r => S.home(r)))); } };
  // 從那個城市回來
  WorldScene.prototype.home = function (r) {
    const S = this, W = AL[r.id], k = tpS(S.run, r.id), nx = TRIPS[TRIPS.indexOf(r.id) + 1]; S.fly = null; S.sel = null; setScene(S, 'none'); worldUI.hide(); S.trip(r.id, true); if (r.first) S.after = () => { SFX.play('chime'); UI.modal(`<p class="eyebrow">世界巡店</p><h2>${W.city}　交到朋友了</h2><p class="lead">${W.souv}</p><p class="tw-dim">${W.city}分店的裝潢便宜 ${k.st} 成，每天多賺 ${k.st * 25}%${nx && tpReady(nx) ? `　・　下一站「${AL[nx].city}」開放了` : ''}</p>`, [{ label: '喵。', primary: true, onClick: () => { S.sel = nx && tpReady(nx) ? nx : r.id; S.ui(); } }], { pause: true, cls: 'small' }); }; else S.after = () => { S.sel = r.id; S.ui(); };
  };
  // 飛的時候：地球跟著轉、鏡頭靠近
  const at = (f, u) => { const V = ([la, lo]) => { const a = la * Math.PI / 180, b = lo * Math.PI / 180; return [Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)]; }, A = V(f.from), B = V(f.to), d = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)) || 0.001, s = Math.sin(d), p = Math.sin((1 - u) * d) / s, q = Math.sin(u * d) / s, v = [0, 1, 2].map(i => A[i] * p + B[i] * q); return [Math.asin(clamp(v[1], -1, 1)) * 180 / Math.PI, Math.atan2(v[2], v[0]) * 180 / Math.PI]; };
  WorldScene.prototype.flyAt = function () { const f = this.fly; if (!f) return null; const u = smooth(clamp((f.t - 0.5) / (f.d - 1.3), 0, 1)), p = at(f, u), l = Math.sin(u * Math.PI); return { u, ll: p, h: 0.12 + l * 0.5, p2: at(f, Math.min(1, u + 0.02)), l }; };
}
const tpStars = run => TRIPS.reduce((a, k) => a + tpS(run, k).st, 0);
// 世界地圖上的小標籤：可以去玩的城市
function tpPin(run, id) { if (!TRIPS.includes(id) || !tpReady(id) || !tpAny(run) || !tpOpen(run, id)) return ''; const q = tpS(run, id).st; return `<i>${q ? '★'.repeat(q) + '☆'.repeat(3 - q) : '可以去玩'}</i>`; }
// 世界地圖上的卡片
function tpCard(run, id) { if (!TRIPS.includes(id) || !tpReady(id)) return ''; const W = AL[id], q = tpS(run, id); if (!tpOpen(run, id)) return `<p class="tw-dim">先去${AL[TRIPS[TRIPS.indexOf(id) - 1]].city}玩過，就能飛過來。</p>`; return `${q.st ? `<p><em>${'★'.repeat(q.st)}${'☆'.repeat(3 - q.st)}</em>　${W.unit} ${q.best}${W.u2 || ''}</p>` : `<p>${W.pitch}</p>`}<button type="button" class="tw-buy ${q.st > 2 ? 'alt' : ''}" data-trip="1">${q.st ? '再飛去玩一次' : `鑽進紙箱，飛去${W.city}`}</button>`; }
// 花街的「世界」按鈕
{
  const u0 = streetUI.draw; streetUI.draw = function (S) { u0.call(this, S); const el = this.el, run = S.run; if (!el || el.hidden || !tpAny(run) || !tpReady('tokyo')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'tw-globe' + (tpNext(run) ? ' nw' : ''); b.innerHTML = '世界巡店'; b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => { SFX.init(); SFX.resume(); SFX.play('ui'); streetUI.hide(); UI.fade(() => { const w = new WorldScene(S); w.sel = tpNext(run) || null; setScene(w, 'none'); }); }); el.appendChild(b); };
}
