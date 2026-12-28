// ================= 月光之夜：月籤、盛開連擊、月下花開 =================
// 讓每一晚都不一樣、每一次出門都想「再偷一朵就好」：
//   月籤　　　出門前三選一（午夜回到花店再抽一張），整晚規則跟著變，兩張可以互相搭配
//   盛開連擊　連著偷，花會越開越盛（越值錢）；太久沒偷就謝掉，嘴巴滿的時候計時會停
//   月下花開　偷花、驚險脫身會累積月光，滿了就能發動：全巷子慢下來、沒人看得到你、花自己飛過來
const MOONS = [
  { id: 'magnet', name: '花來找我', c: '#ff9fcb', d: '走近的花會自己飛進嘴裡，不用按', s: '<path d="M7 4v8a5 5 0 0 0 10 0V4M5 4h4M15 4h4M12 20v-2M5 18l1.500-1.500M19 18l-1.500-1.500"/>' },
  { id: 'ghost', name: '幽靈快遞', c: '#cfe4ff', d: '嘴巴一滿，幽靈小貓就幫你全部送回店裡（隔 15 秒一次）', s: '<path d="M5 20V9l2-5 3 3h4l3-3 2 5v11l-2.500-2-2.500 2-2-2-2 2-2.500-2zM9.500 12v.5M14.500 12v.5"/>' },
  { id: 'slow', name: '心跳慢動作', c: '#ff8a8a', d: '有人開始懷疑你，全世界就變慢', s: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11zM12 9v4l2 1"/>' },
  { id: 'gold', name: '黃金之夜', c: '#ffd45a', d: '巷子裡有 8 盆花變成金色，一朵值三朵', s: '<path d="M12 3l2.600 5.600 6.100.7-4.500 4.200 1.200 6L12 16.500 6.600 19.500l1.200-6L3.300 9.300l6.100-.7z"/>' },
  { id: 'greedy', name: '貪心的月亮', c: '#ffb066', d: '每朵花 ×1.5，但大家看得更遠', s: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>' },
  { id: 'short', name: '倒數之夜', c: '#c8a0ff', d: '今晚剩下的時間砍半，每朵花 ×1.8', s: '<path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9"/>' },
  { id: 'again', name: '二度花開', c: '#9ee08a', d: '偷走的花，15 秒後會再開一次', s: '<path d="M12 21v-9M12 12c-5 0-7-3-7-7 5 0 7 3 7 7zM12 14c4 0 6-2 6-6-4 0-6 2-6 6z"/>' },
  { id: 'twin', name: '影分身', c: '#8f8cff', d: '快被抓到的那一刻，留下影子溜走（每 30 秒一次）', s: '<path d="M4 20v-8l2-5 2 3h3l2-3 2 5v8zM15 8l2-3 1.500 2.500H20V20h-3"/>' },
  { id: 'full', name: '滿月之力', c: '#fff2b8', d: '月光從 60 開始，累積快 1.6 倍', s: '<path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9 9v.5M14 8v.5M13 14v.5"/>' },
  { id: 'soft', name: '棉花糖腳', c: '#ffd0e8', d: '跑步完全沒聲音，還快兩成', s: '<path d="M12 12c-3 0-5 3-5 5s2 3 5 2c3 1 5 0 5-2s-2-5-5-5zM5.500 11v-1.500M9 8V6M15 8V6M18.500 11v-1.500"/>' },
  { id: 'firework', name: '煙火大會', c: '#7fe0ff', d: '每偷 5 朵放一次煙火，全部人抬頭看 6 秒', s: '<path d="M12 12v9M12 9V3M9.500 10.500L5 7M14.500 10.500L19 7M9 13l-5 1M15 13l5 1"/>' },
  { id: 'fever', name: '狂熱', c: '#ff6fa8', d: '盛開連擊加成變兩倍，但謝得也快一倍', s: '<path d="M12 21c-4 0-6-3-6-6 0-4 4-5 4-11 4 2 4 5 4 7 1-1 1.500-2 1.500-3 2 2 2.500 5 2.500 7 0 3-2 6-6 6z"/>' },
];
const moonOf = id => MOONS.find(m => m.id === id);
function moonRec(run) { return run.moon || (run.moon = { seen: {}, best: 0, rush: 0, rushes: 0 }); }
const RUSH_T = 8;

function moonInit(sc) {
  sc.mn = { boons: [], drawn: 0, wait: 1.1, combo: 0, comboT: 0, top: 0, gauge: 0, need: 100, rush: null, fly: [], blooms: [], peak: new Map(), ghost: null, ghostCd: 0, twinCd: 0, count: 0, sky: 0, works: [], again: [], rushBest: 0, msg: null, trailT: 0 };
}
function moonHas(sc, id) { return !!(sc.mn && sc.mn.boons.includes(id)); }
function moonDraw(sc) {
  const M = sc.mn, rec = moonRec(sc.run);
  const pool = MOONS.filter(m => !M.boons.includes(m.id) && !(m.id === 'short' && M.drawn > 0));
  // 沒見過的比較容易出現：先看到全部的牌，再開始研究搭配
  const opts = []; while (opts.length < 3) { const l = pool.filter(m => !opts.includes(m)), nw = l.filter(m => !rec.seen[m.id]); opts.push(pick(nw.length && Math.random() < 0.6 ? nw : l)); }
  M.drawn++;
  const close = UI.modal(`<p class="eyebrow">${M.drawn > 1 ? '午夜・月亮升到最高' : '今晚的月籤'}</p><h2>${M.drawn > 1 ? '再抽一張' : '選一張帶出門'}</h2>
    <div class="moon-row">${opts.map((m, i) => `<button type="button" class="moon-card" data-id="${m.id}" style="--mc:${m.c};--i:${i}"><span class="moon-disc"><svg viewBox="0 0 24 24" aria-hidden="true">${m.s}</svg></span><b>${m.name}</b><span class="moon-d">${m.d}</span>${rec.seen[m.id] ? '' : '<em>新</em>'}</button>`).join('')}</div>
    ${M.boons.length ? `<p class="hint">已經帶著：${M.boons.map(id => moonOf(id).name).join('、')}</p>` : ''}`, [], { pause: true, cls: 'moon' });
  let done = false;
  const take = id => {
    if (done) return; done = true; const m = moonOf(id); rec.seen[id] = (rec.seen[id] || 0) + 1; M.boons.push(id);
    [523, 659, 784, 1047].forEach((f, i) => SFX.tone(f, 0.22, { delay: i * 0.07, vol: 0.1, type: 'triangle' }));
    close(); moonStart(sc, id); UI.banner(m.name); if (typeof checkAchievements === 'function') checkAchievements(sc.run);
  };
  UI.cardEl.querySelectorAll('.moon-card').forEach(el => el.addEventListener('click', () => take(el.dataset.id)));
  Input.onKey = k => { if ('123'.includes(k) && opts[+k - 1]) { take(opts[+k - 1].id); return true; } return false; };
}
function moonStart(sc, id) {
  const M = sc.mn;
  if (id === 'full') M.gauge = Math.max(M.gauge, Math.min(M.need, M.gauge + 60));
  if (id === 'short') sc.end = sc.time + Math.max(30, (sc.end - sc.time) / 2);
  if (id === 'gold') {
    const l = sc.pots.filter(p => p.avail && !p.gone && p.t !== 'lily' && p.t !== 'tanhua');
    for (let i = 0; i < 8 && l.length; i++) l.splice(Math.floor(Math.random() * l.length), 1)[0].gold = true;
  }
}
const moonStep = sc => moonHas(sc, 'fever') ? 0.12 : 0.06;
function moonBonus(sc) { return Math.min(moonHas(sc, 'fever') ? 1.2 : 0.6, Math.max(0, sc.mn.combo - 1) * moonStep(sc)); }
const moonWindow = sc => moonHas(sc, 'fever') ? 9 : 18;
// 叼到一朵：算連擊、加值、加月光
function moonPicked(sc, f, p) {
  const M = sc.mn; if (!M) return;
  M.combo++; M.comboT = moonWindow(sc); M.top = Math.max(M.top, M.combo); M.count++;
  let k = 1 + moonBonus(sc);
  if (p && p.gold) { k *= 3; p.gold = false; sc.fx.text(p.x, p.y - 26, '黃金花！', '#ffd45a'); }
  if (moonHas(sc, 'greedy')) k *= 1.5;
  if (moonHas(sc, 'short')) k *= 1.8;
  f.fresh = Math.min(6, Math.max(f.fresh, 1) * k);
  const N = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], fq = 523 * Math.pow(2, N[Math.min(10, M.combo - 1)] / 12);
  SFX.tone(fq, 0.16, { vol: 0.11, type: 'triangle' }); SFX.tone(fq * 1.5, 0.12, { delay: 0.05, vol: 0.05, type: 'sine' });
  moonGauge(sc, 9 + Math.min(10, M.combo) * 1.6);
  if (p && moonHas(sc, 'again') && !p.again && p.t !== 'tanhua') { p.again = true; M.again.push({ p, t: 15 }); }
  if (moonHas(sc, 'firework') && M.count % 5 === 0) moonFirework(sc);
  if (p && sc.fx) { const b = wantedBy(sc.run, f.t); if (b) sc.fx.text(p.x, p.y - 32, b.short + '店要的花！', '#9ff0b8', 1.8); }
  const c = sc.cat; if (p) moonBloom(M, p.x, p.y, 7, 12);
  const R = moonRec(sc.run); if (M.combo > R.best) { R.best = M.combo; M.newBest = true; }
  if (!sc.tips.moonCombo && M.combo >= 2) { sc.tips.moonCombo = 1; UI.toast('盛開連擊！連著偷，花會越開越盛、越值錢。圈圈轉完就謝了；嘴巴滿的時候會等你', 4200); }
}
function moonGauge(sc, v) {
  const M = sc.mn; if (M.rush) return;
  const was = M.gauge; M.gauge = Math.min(M.need, M.gauge + v * (moonHas(sc, 'full') ? 1.6 : 1));
  if (was < M.need && M.gauge >= M.need) { [784, 988, 1175].forEach((f, i) => SFX.tone(f, 0.3, { delay: i * 0.1, vol: 0.09, type: 'sine' })); if (!moonRec(sc.run).rushes) UI.toast('月光滿了！按右邊的月亮，發動「月下花開」', 3600); }
}
// 地上長出小花
function moonBloom(M, x, y, n, r) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * r; M.blooms.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.7, t: -Math.random() * 0.25, life: rnd(3, 5), k: pick(['periwinkle', 'babys', 'jasmine', 'carnation', 'lisianthus']) }); } if (M.blooms.length > 130) M.blooms.splice(0, M.blooms.length - 130); }
function moonFirework(sc) {
  const M = sc.mn; M.sky = 6;
  for (let i = 0; i < 5; i++) M.works.push({ t: -i * 0.75, x: rnd(0.14, 0.86), y: rnd(0.14, 0.4), c: pick(['#ff8ab8', '#ffd45a', '#7fe0ff', '#b8ff9a', '#c8a0ff']), n: 26 + Math.floor(Math.random() * 12), r: rnd(70, 120), snd: false });
  UI.banner('大家都在看煙火！');
}
// 直接把一盆花收過來（磁鐵、月下花開用）
function moonGrab(sc, p, toShop) {
  const c = sc.cat, M = sc.mn; if (!p.avail || p.gone || p.t === 'lily' || p.jhBlock || (p.t === 'tanhua' && sc.tanhuaState() !== 'tanhua')) return false;
  if (!toShop && c.carry.length >= sc.capacity()) return false;
  p.avail = false; const f = { t: p.t, fresh: 1, pot: p }; moonPicked(sc, f, p);
  M.fly.push({ t: p.t, x: p.x, y: p.y, h: p.top ? sc.topH(p.x, p.y - 2) * Math.cos(R3.pitch) + 0.6 : 0.6, k: 0 });
  if (toShop) {
    M.rush.got++; M.rush.v += flowerValue(sc.run, f.t, f.fresh); M.rush.t = Math.min(RUSH_T + 1, M.rush.t + 0.3);
    sc.deposited.push({ t: f.t, fresh: f.fresh, owner: p.owner, idx: p.idx });
    const book = bookOf(sc.run); book.flowers[f.t] = (book.flowers[f.t] || 0) + 1; sc.checkOrders([f.t]);
  } else c.carry.push(f);
  return true;
}
function moonRush(sc) {
  const M = sc.mn; if (!M || M.rush || M.gauge < M.need || sc.mode !== 'play' || sc.zone || UI.modalOpen) return;
  const c = sc.cat; M.gauge = 0; M.need = Math.min(180, M.need + 30); M.rush = { t: RUSH_T, a: 0, got: 0, v: 0, pt: 0 }; c.box = null; c.pose = null; if (sc.waiting) sc.stopWait();
  for (const v of sc.viewers) if (v) v.susp = 0;
  vibrate([40, 30, 80]); [262, 392, 523, 659, 784, 1047, 1319].forEach((f, i) => SFX.tone(f, 0.7, { delay: i * 0.05, vol: 0.09, type: 'triangle' }));
  UI.toastEl.hidden = true; moonBloom(M, c.x, c.y, 60, 46); const R = moonRec(sc.run); R.rushes++;
}
function moonUpdate(sc, dt) {
  const M = sc.mn, c = sc.cat, run = sc.run;
  // 抽月籤：第一個晚上先學基本的，第二晚開始
  if (!M.drawn && !sc.raid && ((run.month || 1) > 1 || sc.n > 1)) { if (!UI.modalOpen && (M.wait -= dt) <= 0) { moonDraw(sc); return; } }
  if (M.drawn === 1 && sc.time >= 1440 && c.home && !UI.modalOpen && !M.rush) { moonDraw(sc); return; }
  // 連擊倒數：嘴巴滿了要跑回家，不算時間
  if (M.combo > 0 && !M.rush && c.carry.length < sc.capacity() && !c.home && (M.comboT -= dt) <= 0) { if (M.combo > 2) sc.fx.text(c.x, c.y - 20, '花謝了…', '#b8b4d8'); M.combo = 0; }
  M.ghostCd = Math.max(0, M.ghostCd - dt); M.twinCd = Math.max(0, M.twinCd - dt); M.sky = Math.max(0, M.sky - dt);
  for (const a of M.again) { a.t -= dt; if (a.t <= 0) { a.p.avail = true; moonBloom(M, a.p.x, a.p.y, 8, 12); if (Cam.visible(a.p.x, a.p.y, 40)) SFX.tone(880, 0.12, { vol: 0.05, type: 'sine' }); } }
  M.again = M.again.filter(a => a.t > 0);
  // 磁鐵
  if (moonHas(sc, 'magnet') && !M.rush && !c.jump && !sc.raid) for (const p of sc.pots) if (p.avail && !p.gone && p.top === c.top && dist(p.x, p.y, c.x, c.y) < 1.9 * TS && moonGrab(sc, p, false)) { SFX.play('pick'); break; }
  // 幽靈快遞
  if (moonHas(sc, 'ghost') && !M.ghost && M.ghostCd <= 0 && c.carry.length >= sc.capacity() && !c.home) { M.ghost = { x: c.x - 14, y: c.y + 2, t: 0, n: c.carry.map(f => f.t) }; M.ghostCd = 15; SFX.tone(990, 0.25, { vol: 0.07, type: 'sine', to: 1400 }); sc.fx.text(c.x, c.y - 24, '交給我～', '#dceaff'); sc.depositAll(); }
  if (M.ghost) { const g = M.ghost; g.t += dt; if (g.t > 0.35) g.y -= dt * 95; if (g.t > 1.8) M.ghost = null; }
  // 驚險脫身：疑心升很高又甩掉
  for (const v of sc.viewers) { if (!v) continue; const pk = M.peak.get(v) || 0; if (v.susp > pk) M.peak.set(v, v.susp); else if (pk > 0.5 && v.susp <= 0.08) { M.peak.set(v, 0); if (sc.mode === 'play' && !M.rush && !(c.inv > 0)) { sc.fx.text(c.x, c.y - 22, '好險！月光 +', '#bfe0ff'); moonGauge(sc, 18); SFX.tone(1100, 0.12, { vol: 0.07, type: 'sine', to: 1650 }); } } else if (v.susp <= 0.08) M.peak.set(v, 0); }
  // 步步生花
  if ((M.combo >= 4 || M.rush) && c.moving) { M.trailT -= dt; if (M.trailT <= 0) { M.trailT = M.rush ? 0.05 : 0.16; if (!c.top) moonBloom(M, c.x, c.y + 1, M.rush ? 2 : 1, 5); } }
  // 月下花開
  const R = M.rush;
  if (R) {
    R.a += dt; if (R.a > 0.55) R.t -= dt; R.pt -= dt;
    if (R.pt <= 0 && R.a > 0.5) for (const p of sc.pots) if (dist(p.x, p.y, c.x, c.y) < 3.1 * TS && moonGrab(sc, p, true)) { R.pt = 0.09; vibrate(12); break; }
    if (R.t <= 0) {
      M.rush = null; const rec = moonRec(run); if (R.got > rec.rush) { rec.rush = R.got; M.newBest = true; }
      M.msg = { t: 0, a: `${R.got} 朵`, b: '+' + money(R.v) }; SFX.play('coin'); c.inv = Math.max(c.inv, 1.2); M.comboT = moonWindow(sc);
      if (typeof checkAchievements === 'function') checkAchievements(run);
    }
  }
}
(function () {
  const P = NightScene.prototype;
  const _u = P.update;
  P.update = function (dt) {
    if (!this.mn) moonInit(this);
    if (this.mode === 'play' && !this.zone) { try { moonUpdate(this, Math.min(dt, 0.1)); } catch (e) { reportErr(e, 'mn'); } }
    const c = this.cat; c.moonMul = this.mn.rush ? 1.55 : moonHas(this, 'soft') && c.running ? 1.2 : 1;
    const r = _u.call(this, dt); moonBtn(this); return r;
  };
  // 別人的時間：月下花開、心跳慢動作
  const npcK = sc => { const M = sc.mn; if (!M) return 1; if (M.rush) return 0.16; return moonHas(sc, 'slow') && sc.viewers.some(v => v && v.susp > 0.12) ? 0.32 : 1; };
  const _n = P.updateNPCs; P.updateNPCs = function (dt) { return _n.call(this, dt * (this.mnK = npcK(this))); };
  const _d = P.detect;
  P.detect = function (dt) {
    const M = this.mn;
    if (M && moonHas(this, 'twin') && M.twinCd <= 0 && this.mode === 'play' && this.viewers.some(v => v && v.susp > 0.8)) {
      M.twinCd = 30; M.decoy = { x: this.cat.x, y: this.cat.y, dir: this.cat.dir, t: 0 }; for (const v of this.viewers) if (v) v.susp = 0; this.cat.inv = 3; M.peak.clear();
      this.fx.text(this.cat.x, this.cat.y - 22, '影分身！', '#b8b4ff'); SFX.tone(1500, 0.2, { vol: 0.08, type: 'sine', to: 400 }); moonGauge(this, 12);
    }
    return _d.call(this, dt * npcK(this));
  };
  const _s = P.canSee;
  P.canSee = function (v) {
    const M = this.mn; if (!M) return _s.call(this, v);
    if (M.rush || (M.sky > 0 && v.type !== 'camera')) return false;
    if (!moonHas(this, 'greedy')) return _s.call(this, v);
    const r = v.range; v.range = r * 1.35; const o = _s.call(this, v); v.range = r; return o;
  };
  const _no = P.noise;
  P.noise = function (x, y, r, src) { if (src === 'cat' && this.mn && (this.mn.rush || (moonHas(this, 'soft') && this.cat.running))) return; return _no.call(this, x, y, r, src); };
  const _a = P.onAction;
  P.onAction = function () {
    const c = this.cat, n = c.carry.length, tg = this.target && this.target.kind === 'pot' ? this.target.ref : null;
    const r = _a.call(this);
    if (tg && !tg.avail && c.carry.length === n + 1 && this.mn && this.mode === 'play') moonPicked(this, c.carry[n], tg);
    return r;
  };
  const _dp = P.depositAll;
  P.depositAll = function () { const n = this.cat.carry.length; const r = _dp.call(this); if (n && this.mn) { this.mn.comboT = moonWindow(this); moonGauge(this, n * 3); } return r; };
  const _ec = P.endCute;
  P.endCute = function () { const ok = this.cute && this.cute.ok; const r = _ec.call(this); if (this.mn) { if (ok) moonGauge(this, 25); else { this.mn.combo = 0; } this.mn.peak.clear(); } return r; };
  const _f = P.finish;
  P.finish = function (t) { if (this.mn && this.mode !== 'done') { const M = this.mn; if (M.newBest) { const top = M.top, r = moonRec(this.run); setTimeout(() => UI.toast(`新紀錄！最長連擊 ${r.best}、一次月下花開 ${r.rush} 朵`, 3600), 1500); } } const r = _f.call(this, t); moonBtn(this); return r; };
})();
// ---------- 月亮按鈕 ----------
function moonBtn(sc) {
  let b = moonBtn.el;
  if (!b) {
    b = moonBtn.el = document.createElement('button'); b.type = 'button'; b.id = 'btn-moon'; b.hidden = true; b.innerHTML = '<i></i><span></span>'; b.setAttribute('aria-label', '月下花開'); b.title = '月下花開（M）';
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); SFX.init(); SFX.resume(); const s = G.scene; if (s && s.mn) { if (s.mn.gauge >= s.mn.need) moonRush(s); else if (!s.mn.rush) { SFX.play('nope'); UI.toast('月光還沒滿。偷花、連擊、驚險脫身都會累積', 2200); } } });
    document.getElementById('btn-act').closest('#safe').appendChild(b);
  }
  const M = sc && sc.mn, show = !!M && sc === G.scene && sc.kind === 'night' && sc.mode === 'play' && !sc.zone;
  if (b.hidden === show) b.hidden = !show; if (!show) return;
  const up = !UI.actBtn.hidden && !UI.waitBtn.hidden; if (b.__up !== up) { b.__up = up; b.classList.toggle('up', up); }   // 下面兩個按鈕都在的時候，月亮往上讓，不要疊在一起
  const k = M.rush ? Math.max(0, M.rush.t / RUSH_T) : M.gauge / M.need, key = Math.round(k * 60) + (M.rush ? 'r' : '');
  if (b.__k === key) return; b.__k = key;
  b.setAttribute('aria-label', (M.rush ? '月下花開剩餘 ' : '月光 ') + Math.round(k*100) + '%');
  b.style.setProperty('--k', k.toFixed(3)); b.classList.toggle('full', k >= 1 && !M.rush); b.classList.toggle('rush', !!M.rush); b.lastChild.textContent = k >= 1 && !M.rush ? '月下花開' : '';
}
document.addEventListener('visibilitychange', () => { if (moonBtn.el && (!G.scene || G.scene.kind !== 'night')) moonBtn.el.hidden = true; });
// ---------- 畫面 ----------
const MOON_GHOST = { fur: '#eaf2ff', furL: '#ffffff', furD: '#c8d8f4', stripe: '#d8e4fa', cream: '#ffffff', creamS: '#e6eefc', eye: '#8ac8ff', eyeD: '#3a7ac8', ear: '#dce8ff' };
const moonHex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function moonRender3D(sc, F, L) {
  const M = sc.mn; if (!M || sc.mode === 'zone') return;
  const c = sc.cat, dt = R3.dt, cp = Math.cos(R3.pitch), T = c.t, ch = c.h || 0;
  for (const p of sc.pots) if (p.gold && p.avail) { const h = p.top ? sc.topH(p.x, p.y - 2) : 0, w = 0.75 + 0.25 * Math.sin(T * 3 + p.x); glowQuad(F.glow, p.x / TS, h + 0.62, p.y / TS + 0.1, 0.85, [1, 0.78, 0.25, 0.55 * w]); for (let i = 0; i < 3; i++) { const a = T * 1.6 + i * 2.1 + p.x; glowQuad(F.glow, p.x / TS + Math.cos(a) * 0.45, h + 0.7 + Math.sin(a * 1.7) * 0.3, p.y / TS + 0.2, 0.07, [1, 0.95, 0.6, 0.9]); } }
  for (const a of M.again) if (Cam.visible(a.p.x, a.p.y, 30)) glowQuad(F.glow, a.p.x / TS, 0.5, a.p.y / TS, 0.3 + 0.3 * (1 - a.t / 15), [0.6, 1, 0.5, 0.25]);
  // 地上的小花：冒出來、搖一搖、謝掉
  for (const b of M.blooms) {
    b.t += dt; if (b.t < 0 || !Cam.visible(b.x, b.y, 30)) continue;
    const k = Math.min(1, b.t / 0.28), s = (k < 1 ? 1.25 * Math.sin(k * 1.9) : 1) * Math.min(1, (b.life - b.t) / 0.5) * 0.62; if (s <= 0.05) continue;
    const a = ART.icon(b.k), q = pushSprite(F.sprites, Object.assign({}, a, { w: a.w * s, h: a.h * s, lift: 0 }), b.x, b.y, { minLight: M.rush ? [0.95, 0.9, 1] : [0.5, 0.48, 0.56] }); if (q) { q.noShadow = true; q.sway = 0.03; }
  }
  M.blooms = M.blooms.filter(b => b.t < b.life);
  // 飛過來的花
  for (const f of M.fly) {
    f.k += dt * 2.6; const k = smooth(Math.min(1, f.k)), x = lerp(f.x, c.x, k), y = lerp(f.y, c.y, k), h = lerp(f.h, 0.5 + ch, k) + Math.sin(k * Math.PI) * 1.1;
    pushSprite(F.sprites, ART.icon(f.t), x, y + 1, { lift: h, minLight: [0.9, 0.85, 0.9] });
    for (let i = 1; i < 5; i++) { const q = Math.max(0, k - i * 0.05); glowQuad(F.glow, lerp(f.x, c.x, q) / TS, (lerp(f.h, 0.5 + ch, q) + Math.sin(q * Math.PI) * 1.1) / cp, lerp(f.y, c.y, q) / TS, 0.16 - i * 0.025, [1, 0.8, 0.92, 0.5 - i * 0.1]); }
  }
  M.fly = M.fly.filter(f => f.k < 1);
  if (M.ghost) { const g = M.ghost, n = new Cat(g.x, g.y); n.dir = g.t < 0.35 ? 'right' : 'up'; n.moving = g.t > 0.35; n.t = T; n.j = { id: 'mnghost', pal: MOON_GHOST }; const s = pushSprite(F.sprites, jhCatArt(n), g.x, g.y, { lift: 0.18 + Math.sin(T * 6) * 0.05, minLight: [0.9, 0.95, 1.1], alpha: Math.min(0.75, (1.8 - g.t) * 1.5) }); if (s) s.noShadow = true; glowQuad(F.glow, g.x / TS, 0.6, g.y / TS, 0.9, [0.6, 0.8, 1, 0.35]); g.n.forEach((t, i) => pushSprite(F.sprites, ART.icon(t), g.x + (i - (g.n.length - 1) / 2) * 3, g.y + 1, { lift: 0.75, minLight: [0.8, 0.85, 0.95] })); }
  if (M.decoy) { const d = M.decoy; d.t += dt; const n = new Cat(d.x, d.y); n.dir = d.dir; n.j = { id: 'mndecoy', pal: Object.assign({}, MOON_GHOST, { fur: '#4a4690', furL: '#6a66b8', furD: '#2c2a60', stripe: '#38357a', cream: '#5a56a8', creamS: '#4a4690' }) }; const s = pushSprite(F.sprites, jhCatArt(n), d.x, d.y, { minLight: [0.5, 0.5, 0.8], alpha: Math.max(0, 0.85 - d.t / 3) }); if (s) s.noShadow = true; if (d.t > 2.5) M.decoy = null; }
  // 帶著月籤：腳邊繞著同色的光點
  M.boons.forEach((id, i) => { const [r, g, b] = moonHex(moonOf(id).c); for (let k = 0; k < 2; k++) { const a = T * 1.5 + k * Math.PI + i * 1.57; glowQuad(F.glow, c.x / TS + Math.cos(a) * 0.5, 0.35 + ch + Math.sin(T * 2 + k + i) * 0.12, c.y / TS + Math.sin(a) * 0.35, 0.09, [r, g, b, 0.8]); } });
  if (M.sky > 0) { const w = M.works.find(q => q.t > 0 && q.t < 0.8), col = w ? moonHex(w.c) : [0.5, 0.5, 0.6]; L.push({ x: R3.cam.x, y: 5, z: R3.cam.z, r: 16, c: col.map(v => v * (w ? 1.1 * (1 - w.t / 0.8) : 0.05)), pri: 9 }); }
  // 月下花開：月光柱、花瓣暴風、一圈圈光浪
  if (M.rush) {
    const R = M.rush, a = Math.min(1, R.a / 0.5) * Math.min(1, R.t / 0.6), x = c.x / TS, z = c.y / TS;
    L.push({ x, y: 1.8, z: z + 0.4, r: 6.5, c: [0.42 * a, 0.33 * a, 0.46 * a], pri: 12 });
    const B = F.beams || (F.beams = []);
    for (let i = 0; i < 7; i++) { const an = i * 0.9 + T * 0.25, w = 0.22 + 0.16 * Math.sin(i * 2.3 + T), bx = x + Math.cos(an) * 1.5, bz = z + Math.sin(an) * 1.0, al = a * (0.055 + 0.03 * Math.sin(T * 2 + i)); B.push(bx - w, 0.02, bz, 0.9, 0.82, 1, 0, 0, 0, bx + w, 0.02, bz, 0.9, 0.82, 1, 0, 0, 0, bx + w * 3 + 1.4, 7, bz - 2, 0.95, 0.88, 1, al, 0, 0, bx - w, 0.02, bz, 0.9, 0.82, 1, 0, 0, 0, bx + w * 3 + 1.4, 7, bz - 2, 0.95, 0.88, 1, al, 0, 0, bx - w * 3 + 1.4, 7, bz - 2, 0.95, 0.88, 1, al, 0, 0); }
    for (let i = 0; i < 2; i++) { const k = ((R.a * 0.7 + i * 0.5) % 1); ringVerts(F.decalAdd, x, z, k * 3.3, 0.16, [1, 0.82, 0.95, 0.5 * (1 - k) * a]); }
    if (R.a < 0.9) { const k = R.a / 0.9; ringVerts(F.decalAdd, x, z, k * 11, 0.9, [1, 0.95, 1, 0.9 * (1 - k)]); }
    for (let i = 0; i < 90; i++) { const s = i * 12.9898, rr = 0.6 + (i % 13) * 0.36, an = T * (1.9 - rr * 0.22) + s, h = 0.15 + ((s * 0.37 + T * 0.5) % 1) * 2.6; groundQuad(F.flat, x + Math.cos(an) * rr, z + Math.sin(an) * rr * 0.8, 0.13, 0.075, an * 2 + i, [1, 0.72 + 0.2 * (i % 3) / 2, 0.86, 0.9 * a], h); }
    groundQuad(F.decalGlow, x, z, 6, 4.6, 0, [1, 0.75, 0.95, 0.08 * a], 0.012);
  }
}
function moonEnv(sc, env) {
  const M = sc.mn; if (!M || !M.rush) return env; const R = M.rush, a = Math.min(1, R.a / 0.5) * Math.min(1, R.t / 0.6), mx = (p, q) => p.map((v, i) => lerp(v, q[i], a));
  env.sunCol = mx(env.sunCol, [0.46, 0.36, 0.6]); env.amb = mx(env.amb, [0.12, 0.085, 0.2]); env.cloud = 0; env.mist = [0.62, 0.4, 0.66, 0.3 * a + 0.1]; env.rim = [1, 0.85, 1, 1]; return env;
}
function moonPost(sc, p) { const M = sc.mn; if (!M || !M.rush) return p; const f = Prefs81.dimFlashes ? 0 : Math.max(0, 1 - M.rush.a / 0.35) * smooth(clamp(M.rush.a * 10, 0, 1)), a = Math.min(1, M.rush.a / 0.5) * Math.min(1, M.rush.t / 0.6); p.bloom = lerp(p.bloom, 0.62, a); p.thresh = lerp(p.thresh, 0.86, a); p.vig = lerp(p.vig, 0.62, a); p.sat = lerp(p.sat, 1.28, a); p.pulse = [0.35, 0.28, 0.4, 0.75 * f]; return p; }
function moonOverlay(sc, g) {
  const M = sc.mn; if (!M || sc.mode !== 'play') return; const c = sc.cat, W = R3.W, H = R3.H;
  // 煙火（畫在天空＝畫面上方）
  for (const w of M.works) {
    w.t += R3.dt; if (w.t < 0) continue; if (!w.snd) { w.snd = true; SFX.noise(0.5, { vol: 0.12, freq: 500 }); }
    const k = Math.min(1, w.t / 1.5), e = 1 - Math.pow(1 - k, 3); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = w.c;
    for (let r = 0; r < 2; r++) for (let i = 0; i < w.n; i++) { const a = i / w.n * 6.283 + r * 0.1, d = e * w.r * (r ? 0.6 : 1), x = w.x * W + Math.cos(a) * d, y = w.y * H + Math.sin(a) * d + k * k * 26; g.globalAlpha = (1 - k) * 0.95; g.beginPath(); g.arc(x, y, 2.6 * (1 - k) + 0.6, 0, 7); g.fill(); g.globalAlpha *= 0.4; g.beginPath(); g.arc(lerp(w.x * W, x, 0.86), lerp(w.y * H, y, 0.86), 1.6, 0, 7); g.fill(); } g.restore();
  }
  M.works = M.works.filter(w => w.t < 1.5);
  const [sx, sy] = R3.at(c.x, c.y, (c.h || 0) + 0.4 + 0.95 * CZ);
  if (M.combo >= 2 && !M.rush) {
    const full = c.carry.length >= sc.capacity() || c.home, k = Math.max(0, M.comboT / moonWindow(sc)), x = clamp(sx + 52, 40, W - 60), y = clamp(sy, 120, H - 160), hot = M.combo >= 8 ? '#ffd45a' : M.combo >= 4 ? '#ff9fcb' : '#ffffff';
    g.lineWidth = 5; g.strokeStyle = 'rgba(18,16,40,0.7)'; g.beginPath(); g.arc(x, y, 15, 0, 7); g.stroke();
    g.lineWidth = 3; g.strokeStyle = full ? '#9fd8ff' : hot; g.beginPath(); g.arc(x, y, 15, -1.571, -1.571 + 6.283 * k); g.stroke();
    CM.text(g, x, y, String(M.combo), hot, 17, 1); CM.text(g, x, y + 27, '花價 +' + Math.round(moonBonus(sc) * 100) + '%', hot, 12, 1);
  }
  if (M.rush) {
    const R = M.rush, pop = Math.min(1, R.a / 0.18); if (R.a < 1.25) CM.text(g, W / 2, H * 0.3, '月下花開', '#ffe9f6', 30 + 26 * pop, Math.min(1, (1.25 - R.a) / 0.35));
    else CM.text(g, W / 2, H * 0.24, `${R.got} 朵`, '#ffe9f6', 30, Math.min(1, R.t / 0.4));
  }
  if (M.msg) { const m = M.msg; m.t += R3.dt; const a = Math.min(1, m.t / 0.15) * Math.min(1, (2.4 - m.t) / 0.4); if (m.t > 2.4) M.msg = null; else { CM.text(g, W / 2, H * 0.27, m.a, '#ffffff', 40, a); CM.text(g, W / 2, H * 0.27 + 42, m.b, '#ffd45a', 26, a); } }
}
{ const _h = UI.hud; UI.hud = function (mode) { if (moonBtn.el && mode !== 'night') moonBtn.el.hidden = true; return _h.call(this, mode); }; }
