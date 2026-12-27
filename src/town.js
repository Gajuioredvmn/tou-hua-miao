// ================= 小鎮：經營的大目標 =================
// 美玲的夢想：把分店開滿全鎮五個街區，最後買下這間老店面（再也沒有房東）。
// 每天傍晚出門前會來到小鎮地圖：分店冒出今天賺的錢、處理一件突發事件、開新分店／派店長，再決定今晚去哪裡偷花。
// 操作都是點一下：分店每天自己賺錢；晚上帶回「分店缺的花」，那家隔天生意就變好。
const TBR = [
  { id: 'station', name: '車站前店', short: '車站', m: 2, cost: 60000, base: 4000, pos: [3.0, 17.0], want: ['rose', 'carnation', 'sunflower', 'periwinkle'], d: '人來人往，趕車的人順手帶一把花。旁邊就是去花博的接駁車', open: '開往花博的接駁車停在店門口：晚上可以去「花博夜館」偷花了！' },
  { id: 'school', name: '大學城店', short: '大學', m: 3, cost: 140000, base: 9000, pos: [12.1, 16.4], want: ['periwinkle', 'hydrangea', 'sunflower', 'babys'], d: '畢業季、告白、社團成發，學生什麼都要拍照', open: '學生社團把花喵畫成吉祥物，口碑傳開了！' },
  { id: 'hospital', name: '醫院旁店', short: '醫院', m: 4, cost: 280000, base: 17000, pos: [2.9, 10.6], want: ['babys', 'lisianthus', 'carnation', 'hydrangea'], d: '探病的花要溫柔、不能太香。每天都有人需要', open: '護理師說，窗邊有花的病房，笑聲比較多。' },
  { id: 'nightm', name: '夜市口店', short: '夜市', m: 5, cost: 480000, base: 28000, pos: [12.1, 10.2], want: ['bougain', 'jasmine', 'osmanthus', 'rose'], d: '越晚越熱鬧，香花串、告白花束都好賣', open: '整條夜市都聞得到花香，老闆們搶著來合作。' },
  { id: 'villa', name: '山上別墅店', short: '別墅', m: 6, cost: 800000, base: 46000, pos: [11.3, 3.7], want: ['orchid', 'peony', 'hydrangea', 'lisianthus'], d: '一束抵別人十束，但客人的眼光很刁', open: '大宅夫人剪了綵：「這家店，配得上這座山。」' },
];
const BUILDING_COST = 1200000;
const BLV = [0, 1, 1.8, 3];
// 店長：打敗過的高手、來幫忙的人。合得來的街區效果更好
const MANAGERS = [
  { id: 'an', name: '工讀生小安', skin: 'cust1', fit: 'school', k: 1, ok: () => true },
  { id: 'min', name: '小敏', skin: 'cust2', fit: 'station', k: 1.25, ok: r => !!((r.chain || {}).closed), how: '花漾連鎖收掉後來幫忙' },
  { id: 'ji', name: '阿吉', skin: 'shopC', fit: 'nightm', k: 1.2 }, { id: 'rose', name: 'Rose 姐', skin: 'shopE', fit: 'station', k: 1.2 }, { id: 'kui', name: '小葵', skin: 'shopA', fit: 'school', k: 1.25 },
  { id: 'liu', name: '劉師傅', skin: 'bo', fit: 'hospital', k: 1.25 }, { id: 'gui', name: '桂嬸', skin: 'wang', fit: 'nightm', k: 1.3 }, { id: 'kevin', name: 'Kevin', skin: 'butler', fit: 'station', k: 1.35 },
  { id: 'bai', name: '白先生', skin: 'teacher', fit: 'hospital', k: 1.4 }, { id: 'lin', name: '林老', skin: 'lin', fit: 'villa', k: 1.4 }, { id: 'peony', name: '牡丹夫人', skin: 'shopB', fit: 'villa', k: 1.5 },
];
for (const m of MANAGERS) if (!m.ok) { const i = MASTERS.findIndex(x => x.id === m.id); m.ok = r => ((r.duel || {}).beaten || 0) > i; m.how = `風雲榜打敗${m.name}`; }
const FIT = 1.35;
function townOf(run) { return run.town || (run.town = { b: {}, own: false, wants: {}, hit: {}, paid: '', ev: null, bad: {}, venue: {}, seen: 0, earn: 0 }); }
function townOpen(run) { return (run.month || 1) >= 2; }
function brN(run) { return Object.keys(townOf(run).b).length; }
function mgrOf(run, id) { const b = townOf(run).b[id]; return b && b.mg ? MANAGERS.find(m => m.id === b.mg) : null; }
function brIncome(run, B, o = {}) {
  const T = townOf(run), s = T.b[B.id]; if (!s) return 0; const m = mgrOf(run, B.id);
  const hit = o.hit === undefined ? T.hit[B.id] || 0 : o.hit;
  const bad = T.bad[B.id] || 0;
  return Math.round(B.base * BLV[s.lv] * (m ? m.k * (m.fit === B.id ? FIT : 1) : 0.7) * [1, 1.5, 2][Math.min(2, hit)] * (bad > 0 ? 0.4 : 1) * (T.boost === B.id ? 1.5 : 1) / 10) * 10;
}
// 下一個目標
function townGoal(run) {
  const T = townOf(run), nx = TBR.find(b => !T.b[b.id]);
  if (nx) return { t: `開「${nx.name}」`, cost: nx.cost, id: nx.id, m: nx.m, n: brN(run) };
  if (!T.own) return { t: '買下老店面', cost: BUILDING_COST, id: 'home', m: 1, n: 5 };
  return null;
}
function townWants(run) {
  const T = townOf(run); T.wants = {};
  for (const B of TBR) if (T.b[B.id]) { const l = B.want.slice(); T.wants[B.id] = [0, 1].map(() => l.splice(Math.floor(Math.random() * l.length), 1)[0]); }
}
// 今晚哪些花是分店要的（偷的時候提示）
function wantedBy(run, t) { const T = run.town; if (!T) return null; const id = Object.keys(T.wants || {}).find(k => T.wants[k].includes(t)); return id ? TBR.find(b => b.id === id) : null; }
// 突發事件：兩個選項，點一個
const TOWN_EVENTS = [
  { t: b => `${b.short}店的水管爆了，地板淹成池塘！`, a: ['找師傅來修', r => 3000 + (r.month || 1) * 1500, () => '修好了，明天照常營業。'], b: ['先拿水桶接', 0, (r, b) => { townOf(r).bad[b.id] = 2; return '客人踩著水進來……這兩天生意少一大半。'; }] },
  { t: b => `有電視節目想拍${b.name}，但要先整理店面。`, a: ['花錢好好佈置', r => 4000 + (r.month || 1) * 2000, (r, b) => { townOf(r).boost = b.id; repOf(r).xp += 12; return '播出大成功！口碑上升，明天生意 ×1.5。'; }], b: ['就這樣拍吧', 0, r => { repOf(r).xp += 3; return '鏡頭很誠實。不過還是有人記住了店名。'; }] },
  { t: b => `一位奶奶每天來${b.short}店看花，但從來不買。`, a: ['送她一束', r => 800 + (r.month || 1) * 200, r => { repOf(r).xp += 15; r.cans += 8; return '她是街口罐頭行的老闆娘！隔天送來 8 個罐罐，還到處誇妳。'; }], b: ['請她坐著慢慢看', 0, r => { repOf(r).xp += 5; return '她笑了：「這裡的椅子比家裡舒服。」'; }] },
  { t: b => `${b.short}店隔壁開了一家便宜花店，價錢只有一半！`, a: ['辦買一送一', r => 5000 + (r.month || 1) * 2500, () => '人潮全部回來了，對面老闆還來問怎麼包花。'], b: ['相信老客人', 0, (r, b) => { if (mgrOf(r, b.id)) return `${mgrOf(r, b.id).name}撐住了場面，客人一個都沒跑！`; townOf(r).bad[b.id] = 2; return '沒有店長坐鎮……這兩天客人被搶走了。'; }] },
  { t: b => `${b.short}店的冷藏櫃半夜壞了，花開始垂頭。`, a: ['連夜換新的', r => 3500 + (r.month || 1) * 1500, () => '花都救回來了！'], b: ['做成乾燥花賣', 0, r => { if (floraLv(r) >= 6) { const v = 3000 * (r.month || 1); r.money += v; return `美玲的手藝好，乾燥花反而大賣 +${money(v)}！`; } return '做得有點醜……只賣掉幾束。（花藝 Lv.6 就會變成好事）'; }] },
  { t: b => `有人在${b.short}店門口放了一箱小貓。`, a: ['全部帶去看醫生', r => 2000 + (r.month || 1) * 800, r => { r.cans += 20; repOf(r).xp += 10; return '三隻都找到家了。新主人們送來 20 個罐罐當謝禮。'; }], b: ['讓花喵想辦法', 0, r => { r.cans += 6; return '花喵叼著牠們一隻一隻送去老貓那裡。罐罐 +6。'; }] },
  { t: b => `市公所想跟${b.short}店訂一大批花，但要先墊錢。`, a: ['接！', r => 6000 + (r.month || 1) * 3000, r => { const v = Math.round((6000 + (r.month || 1) * 3000) * (Math.random() < 0.8 ? 2.2 : 0.5)); r.money += v; return `貨款入帳 ${money(v)}！${v < 10000 ? '……預算被砍了，小虧。' : '大賺一筆。'}`; }], b: ['太冒險了', 0, () => '安全第一。'] },
];
// 偷花場地
const VENUES = [
  { id: 'alley', name: '自己的巷子', d: '熟門熟路，花最多', need: null },
  { id: 'expo', name: '花博夜館', d: '假裝成展品，混過巡館的燈。花很貴，偷越多燈越快', need: 'station' },
];
function venueState(run, v) {
  const T = townOf(run); if (!v.need) return 'ok'; if (!T.b[v.need]) return `開了${TBR.find(b => b.id === v.need).name}就能去`;
  const left = (T.venue[v.id] || 0) - (run.nightIdx || 0); return left > 0 ? `剛失竊，加強戒備中（再 ${left} 晚）` : 'ok';
}
(function () {
  const _r = rentDue; rentDue = function (run) { return run.town && run.town.own ? (run.debt || 0) : _r(run); };
  const _nd = Flow.nightDone;
  Flow.nightDone = function (res) {
    const run = G.run, T = run.town;
    if (T && brN(run)) { T.hit = {}; for (const id in T.wants) T.hit[id] = T.wants[id].filter(t => res.deposited.some(f => f.t === t)).length; T.wants = {}; }
    return _nd.call(this, res);
  };
  // 傍晚升級完 → 小鎮 → 出門
  const _dd = Flow.dayDone;
  Flow.dayDone = function (n) {
    const run = G.run; if (!townOpen(run)) return _dd.call(this, n);
    UI.shop(run, () => UI.fade(() => setScene(new TownScene(run, n), 'none')), n);
  };
})();

// 傍晚還在同一個商店存檔。先結算成就，再把日期、進度、餘額一起寫回，
// 避免讀檔後出現「領過獎，但罐罐還沒入帳」或同一筆分紅領兩次。
function saveEvening(run) {
  checkAchievements(run);
  Vault81.patch(run, ['money', 'cans', 'debt', 'stats', 'ach', 'rep', 'town', 'al',
    'trip', 'fs', 'rt', 'td', 'sw', 'ga', 'bx']);
}

class TownScene {
  constructor(run, n) { this.kind = 'town'; this.run = run; this.n = n; this.t = 0; this.fx = new FX(); this.sel = null; this.focus = 0; this.coins = []; this.works = []; this.phase = 'in'; this.pt = 0.7; this.walkers = Array.from({ length: 12 }, (_, i) => ({ key: ['cust1', 'cust2', 'shopA', 'shopB', 'shopC', 'shopD', 'shopE', 'teacher'][i % 8], r: i % 5, k: Math.random(), s: rnd(0.35, 0.6) * (i % 2 ? 1 : -1), off: rnd(-0.25, 0.25) })); this.cat = { x: 0, y: 0 }; }
  update(dt) {
    this.t += dt; this.fx.update(dt); const T = townOf(this.run), run = this.run;
    if (this.phase === 'in' && (this.pt -= dt) <= 0) {
      const dk = (run.month || 1) + '-' + this.n; this.queue = [];
      this.newDay = T.paid !== dk;
      if (this.newDay) { T.paid = dk; for (const B of TBR) if (T.b[B.id]) this.queue.push([B, brIncome(run, B)]); if (worldIncome(run)) this.queue.push([{ id: 'world', pos: [7.5, 6.5] }, worldIncome(run)]); }
      this.phase = 'pay'; this.pt = 0.1; this.sum = 0; this.paidB = this.queue.length;
    } else if (this.phase === 'pay' && (this.pt -= dt) <= 0) {
      const q = this.queue.shift();
      if (q) { const [B, v] = q; run.money += v; T.earn += v; this.sum += v; this.coins.push({ x: B.pos[0], z: B.pos[1], t: 0, v, hit: T.hit[B.id] || 0 }); SFX.tone(880 + this.queue.length * 90, 0.12, { vol: 0.12, type: 'triangle' }); SFX.play('coin'); this.pt = 0.42; }
      else {
        if (this.paidB) { for (const k in T.bad) if (T.bad[k] > 0) T.bad[k]--; T.boost = null; T.hit = {}; townWants(run); }
        // 所有分店（含花街）都付完才記錄，過場中離開可完整重播這次結算。
        const first = !T.seen;
        T.seen = 1;
        if (this.newDay || this.sum || first) saveEvening(run);
        this.phase = 'idle'; this.ui();
        if (first) this.intro();
        else if (this.paidB && Math.random() < 0.5) this.event();
      }
    }
    for (const c of this.coins) c.t += dt; this.coins = this.coins.filter(c => c.t < 2.2);
  }
  intro() {
    UI.modal(`<p class="eyebrow">美玲的夢想</p><h2>把花開滿整個小鎮</h2><p class="lead">「花喵，每個月都在追房租，好累喔……我想要有一天，鎮上每個街區都有我們的花店。」</p><p class="lead">「然後，把這間老店面買下來。再也沒有人可以叫我們搬走。」</p>
      <ul class="town-steps">${TBR.map(b => `<li><b>${b.name}</b><span class="px">${b.cost.toLocaleString('en-US')}</span></li>`).join('')}<li class="fin"><b>買下老店面</b><span class="px">${BUILDING_COST.toLocaleString('en-US')}</span></li></ul><p class="lead">花喵喵了一聲。意思大概是：「然後<b>統治全世界的花店</b>。」</p>
      <p class="hint">分店每天傍晚自己會賺錢。第一個目標：車站前店！</p>`, [{ label: '一起努力！', primary: true }], { pause: true });
  }
  event() {
    const run = this.run, bs = TBR.filter(b => townOf(run).b[b.id]); if (!bs.length) return;
    const last = townOf(run).lastEv, E = pick(TOWN_EVENTS.filter((e, i) => i !== last)), B = pick(bs), c = E.a[1](run); townOf(run).lastEv = TOWN_EVENTS.indexOf(E);
    const res = txt => { saveEvening(run); this.ui(); UI.toast(txt, 4200); };
    UI.modal(`<p class="eyebrow">${B.name}</p><h2>店裡來電話了</h2><p class="lead">${E.t(B)}</p>`, [
      { label: E.b[0], onClick: () => res(E.b[2](run, B)) },
      { label: `${E.a[0]}　${money(c)}`, primary: run.money >= c, onClick: () => { if (run.money < c) { res('錢不夠……' + E.b[2](run, B)); return; } run.money -= c; SFX.play('coin'); res(E.a[2](run, B)); } }], { pause: true, cls: 'small' });
  }
  buy(B) {
    const run = this.run, T = townOf(run); if (T.b[B.id] || run.money < B.cost || (run.month || 1) < B.m) { SFX.play('nope'); return; }
    run.money -= B.cost; T.b[B.id] = { lv: 1, mg: null }; const free = MANAGERS.find(m => m.ok(run) && !Object.values(T.b).some(b => b.mg === m.id) && m.fit === B.id) || MANAGERS.find(m => m.ok(run) && !Object.values(T.b).some(b => b.mg === m.id)); if (free) T.b[B.id].mg = free.id;
    townWants(run); this.party(B.pos); UI.banner(`${B.name}　開幕！`); setTimeout(() => UI.toast(B.open, 4600), 1600); saveEvening(run); this.ui();
  }
  party(pos) { this.pop = { x: pos[0], z: pos[1], t: 0 }; [523, 659, 784, 1047, 1319].forEach((f, i) => SFX.tone(f, 0.3, { delay: i * 0.09, vol: 0.12, type: 'triangle' })); vibrate([40, 30, 80]); for (let i = 0; i < 6; i++) this.works.push({ t: -i * 0.35, x: rnd(0.15, 0.85), y: rnd(0.08, 0.32), c: pick(['#ff8ab8', '#ffd45a', '#7fe0ff', '#b8ff9a', '#c8a0ff']), n: 28, r: rnd(60, 105), snd: false }); }
  upgrade(B) { const s = townOf(this.run).b[B.id], c = this.upCost(B); if (s.lv >= 3 || this.run.money < c) { SFX.play('nope'); return; } this.run.money -= c; s.lv++; saveEvening(this.run); this.party(B.pos); UI.toast(`${B.name}擴建完成！店面變大、每天多賺 ${money(brIncome(this.run, B, { hit: 0 }) * (1 - BLV[s.lv - 1] / BLV[s.lv]))}`, 3200); this.ui(); }
  upCost(B) { return Math.round(B.cost * [0, 0.7, 1.4][townOf(this.run).b[B.id].lv] / 1000) * 1000; }
  buyHome() {
    const run = this.run, T = townOf(run); if (T.own || run.money < BUILDING_COST) { SFX.play('nope'); return; }
    run.money -= BUILDING_COST; T.own = true; run.debt = 0; saveEvening(run); this.finale = 0.01; this.sel = null; this.ui(true);
    for (let i = 0; i < 40; i++) this.works.push({ t: -i * 0.42, x: rnd(0.08, 0.92), y: rnd(0.06, 0.42), c: pick(['#ff8ab8', '#ffd45a', '#7fe0ff', '#b8ff9a', '#c8a0ff', '#ffffff']), n: 34, r: rnd(70, 130), snd: false });
    [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => SFX.tone(f, 0.9, { delay: i * 0.16, vol: 0.12, type: 'triangle' }));
    setTimeout(() => { if (G.scene === this) UI.modal(`<p class="eyebrow">第${cn(run.month)}個月</p><h2>這間店，是我們的了</h2><p class="lead">從一間快倒的小花店，到鎮上每個街區都有美玲花坊。房東把鑰匙放在櫃台上，鞠了一個躬。</p><p class="lead">「花喵……」美玲抱起妳，很久沒有說話。</p><p class="lead">分店一共賺了 <b>${money(T.earn)}</b>，偷了 <b>${run.stats.stolen}</b> 朵花。從今天起，不用再付房租了。</p><p class="hint">巷子裡的花還開著。想繼續偷，隨時可以出門。</p>`, [{ label: '回到小鎮', primary: true, onClick: () => { this.finale = 0; this.ui(); } }], { pause: true }); }, 9000);
  }
  go(v) {
    if (this.leaving) return; const run = this.run, n = this.n; if (venueState(run, v) !== 'ok') { SFX.play('nope'); return; }
    this.leaving = true; townUI.hide(); run.venue = v.id; 
    if (v.id === 'alley') UI.brief(n, run, () => Flow.startNight(n)); else Flow.startNight(n);
  }
  ui(hide) { townUI.draw(this, hide); }
  onAction() { }
}
// ---------- 小鎮的按鈕 ----------
const townUI = {
  el: null,
  hide() { if (this.el) this.el.hidden = true; },
  draw(S, hide) {
    if (!this.el) { this.el = document.createElement('div'); this.el.id = 'town'; document.getElementById('btn-act').closest('#safe').appendChild(this.el); }
    const el = this.el, run = S.run, T = townOf(run); el.hidden = !!hide || G.scene !== S || !!S.leaving || !!S.play; if (el.hidden) return;
    const g = townGoal(run), f = n => Math.round(n).toLocaleString('en-US');
    const top = `<div class="tw-top"><div class="tw-goal">${g ? `<span>目標　${g.t}</span><div class="tw-bar"><i style="width:${Math.min(100, run.money / g.cost * 100).toFixed(1)}%"></i></div><small class="px">${f(run.money)} / ${f(g.cost)}</small>` : `<span>美玲花坊・全鎮的花店</span><small class="px">現金 ${f(run.money)}</small>`}</div>
      <div class="tw-side"><small>${T.own ? '房租　不用付了' : `月底房租 ${f(rentDue(run))}`}</small><small>${T.own ? '統治率 ' + worldPct(run) + '%' : `分店 ${brN(run)}/5`}</small></div></div>${T.own ? '<button type="button" class="tw-globe" data-globe="1">世界地圖</button>' : ''}`;
    const pins = TBR.map(B => { const s = T.b[B.id], can = !s && run.money >= B.cost && (run.month || 1) >= B.m; return `<button type="button" class="tw-pin ${s ? 'own' : ''} ${can ? 'can' : ''} ${S.sel === B.id ? 'on' : ''}" data-b="${B.id}">${B.short}${s ? `<i>${'★'.repeat(s.lv)}</i>` : ''}</button>`; }).join('') + `<button type="button" class="tw-pin home ${S.sel === 'home' ? 'on' : ''}" data-b="home">老店</button>` + FOLK.map(p => [p, folkState(run, p)]).filter(x => x[1] === 'talk' || x[1] === 'want').map(([p, st]) => `<button type="button" class="tw-folk ${st}" data-f="${p.id}">${st === 'talk' ? '有話說' : '想要花'}<b>${p.name}</b></button>`).join('');
    let card; const B = TBR.find(b => b.id === S.sel), s = B && T.b[B.id];
    if (S.sel === 'home') card = `<div class="tw-h"><b>美玲花坊・老店</b><button type="button" class="tw-x" data-x="1" aria-label="關閉">✕</button></div><p>${T.own ? '買下來了。門口的招牌，是美玲自己寫的。' : brN(run) < 5 ? '一切開始的地方。五家分店都開好，房東就願意賣。' : '房東說：「看妳們把整個鎮都種滿花，這間賣給妳，我放心。」'}</p>${!T.own && brN(run) >= 5 ? `<button type="button" class="tw-buy" data-home="1" ${run.money >= BUILDING_COST ? '' : 'disabled'}>買下老店面　${money(BUILDING_COST)}</button>` : ''}`;
    else if (B && !s) card = `<div class="tw-h"><b>${B.name}</b><button type="button" class="tw-x" data-x="1" aria-label="關閉">✕</button></div><p>${B.d}</p><p class="tw-dim">每天大約賺 ${money(B.base)}，愛買：${B.want.map(t => FLOWERS[t].name).join('、')}</p><button type="button" class="tw-buy" data-buy="1" ${run.money >= B.cost && (run.month || 1) >= B.m ? '' : 'disabled'}>${(run.month || 1) < B.m ? `第${cn(B.m)}個月店面才會空出來` : run.money < B.cost ? `還差 ${money(B.cost - run.money)}` : `開分店　${money(B.cost)}`}</button>`;
    else if (B) {
      const m = mgrOf(run, B.id), W = T.wants[B.id] || [];
      card = `<div class="tw-h"><b>${B.name}　<em>${'★'.repeat(s.lv)}${'☆'.repeat(3 - s.lv)}</em></b><button type="button" class="tw-x" data-x="1" aria-label="關閉">✕</button></div>
      <p>每天 <b>${money(brIncome(run, B, { hit: 0 }))}</b>${T.bad[B.id] > 0 ? '　<em class="bad">有狀況，生意變差</em>' : ''}</p>
      <p class="tw-want">今晚缺：${W.map(t => `<span><img src="${G.icons[t]}" alt="">${FLOWERS[t].name}</span>`).join('')}　<small>偷到一種 ×1.5、兩種 ×2</small></p>
      <div class="tw-ms">${MANAGERS.filter(x => x.ok(run)).map(x => { const at = TBR.find(b => T.b[b.id] && T.b[b.id].mg === x.id); return `<button type="button" class="tw-m ${m === x ? 'on' : ''}" data-m="${x.id}">${x.name}<small>${x.fit === B.id ? '最合' : ''} ×${(x.k * (x.fit === B.id ? FIT : 1)).toFixed(1)}${at && at !== B ? '・在' + at.short : ''}</small></button>`; }).join('')}</div>
      ${s.lv < 3 ? `<button type="button" class="tw-buy" data-up="1" ${run.money >= S.upCost(B) ? '' : 'disabled'}>擴建店面　${money(S.upCost(B))}</button>` : ''}`;
    } else card = `<div class="tw-h"><b>今晚去哪裡偷花？</b></div>${brN(run) ? `<p class="tw-want">分店缺：${[...new Set(Object.values(T.wants).flat())].map(t => `<span><img src="${G.icons[t]}" alt="">${FLOWERS[t].name}</span>`).join('')}</p>` : '<p class="tw-dim">點街區開分店；有光點的人想跟你說話；到處點點看，也許有什麼。</p>'}
      <div class="tw-vs">${VENUES.map(v => { const st = venueState(run, v); return `<button type="button" class="tw-v ${v.id}" data-v="${v.id}" ${st === 'ok' ? '' : 'disabled'}><b>${v.name}</b><small>${st === 'ok' ? v.d : st}</small></button>`; }).join('')}</div>`;
    el.innerHTML = top + pins + `<div class="tw-card">${card}</div>`;
    const on = (q, fn) => el.querySelectorAll(q).forEach(b => b.addEventListener('click', e => { SFX.init(); SFX.resume(); SFX.play('ui'); fn(b); }));
    on('.tw-folk', b => folkTalk(S, FOLK.find(p => p.id === b.dataset.f)));
    on('.tw-pin', b => { S.sel = S.sel === b.dataset.b ? null : b.dataset.b; S.ui(); }); on('[data-x]', () => { S.sel = null; S.ui(); });
    on('[data-globe]', () => { townUI.hide(); UI.fade(() => setScene(new WorldScene(S), 'none')); });
    on('[data-buy]', () => S.buy(B)); on('[data-up]', () => S.upgrade(B)); on('[data-home]', () => S.buyHome());
    on('[data-m]', b => { const id = b.dataset.m; for (const k in T.b) if (T.b[k].mg === id && k !== B.id) T.b[k].mg = T.b[B.id].mg && T.b[B.id].mg !== id ? T.b[B.id].mg : null; T.b[B.id].mg = id; saveEvening(run); S.ui(); });
    on('.tw-v', b => S.go(VENUES.find(v => v.id === b.dataset.v)));
    el.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', e => e.stopPropagation()));
    this.place();
  },
  place() { if (!this.el || this.el.hidden || !R3.on) return; const lim = this.el.querySelector('.tw-top') ? this.el.querySelector('.tw-top').offsetHeight + 12 : 0, up = (b, y) => { b.style.visibility = y - b.offsetHeight < lim ? 'hidden' : ''; }; this.el.querySelectorAll('.tw-folk').forEach(b => { const p = FOLK.find(q => q.id === b.dataset.f), [sx, sy] = GL3.project(p.pos[0], 1.75, p.pos[1]); up(b, sy); b.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -100%)`; }); this.el.querySelectorAll('.tw-pin').forEach(p => { const B = TBR.find(b => b.id === p.dataset.b), [x, z] = B ? B.pos : TOWN_HOME, h = B && p.classList.contains('own') ? 3.4 : 2.5; const [sx, sy] = GL3.project(x, h, z); up(p, sy); p.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -100%)`; }); },
};
{ const _h = UI.hud; UI.hud = function (m) { townUI.hide(); return _h.call(this, m); }; }

// ---------- 小鎮 3D ----------
const TOWN_HOME = [7.5, 21.6], TWP = 44;
function twCv(w, h, fn) { const [c, g] = cvs(Math.round(w * TWP), Math.round(h * TWP)); g.scale(TWP, TWP); fn(g, w, h); return c; }
function twText(g, s, x, y, size, col, o = {}) { g.save(); g.font = `900 ${size}px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (o.st) { g.lineWidth = size * 0.22; g.lineJoin = 'round'; g.strokeStyle = o.st; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
function twFacade(w, h, o) {
  return twCv(w, h, g => {
    g.fillStyle = o.wall; g.fillRect(0, 0, w, h); const R = rng(o.seed || 3);
    if (o.brick) { g.strokeStyle = 'rgba(60,30,20,0.14)'; g.lineWidth = 0.02; for (let y = 0.1; y < h; y += 0.12) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }
    for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(40,30,40,${0.02 + R() * 0.04})`; g.fillRect(R() * w, R() * h, R() * 0.5, R() * 0.9); }
    const gf = o.gf || 1.15, fl = Math.max(0, Math.round((h - gf - 0.1) / 0.85));
    for (let f = 0; f < fl; f++) for (let i = 0, n = Math.max(1, Math.round(w / 0.85)); i < n; i++) { const x = (i + 0.5) * w / n - 0.24, y = h - gf - (f + 1) * 0.85 + 0.2; g.fillStyle = '#3a3a48'; g.fillRect(x - 0.03, y - 0.03, 0.54, 0.52); g.fillStyle = R() < 0.55 ? '#ffd98c' : '#8fb4d0'; g.fillRect(x, y, 0.48, 0.46); g.fillStyle = 'rgba(40,36,50,0.75)'; g.fillRect(x + 0.22, y, 0.03, 0.46); g.fillRect(x, y + 0.2, 0.48, 0.025); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(x - 0.05, y + 0.48, 0.58, 0.04); }
    o.ground && o.ground(g, w, h, gf);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, 0, w, 0.06);
  });
}
function twShop(lv) {   // 自己的分店：粉白遮雨棚、玻璃門、招牌
  return (g, w, h, gf) => {
    const y = h - gf; g.fillStyle = '#4a3040'; g.fillRect(0.08, y + 0.3, w - 0.16, gf - 0.3);
    const gr = g.createLinearGradient(0, y, 0, h); gr.addColorStop(0, '#fff0c8'); gr.addColorStop(1, '#ffc890'); g.fillStyle = gr; g.fillRect(0.14, y + 0.34, w - 0.28, gf - 0.36);
    const cs = ['#e8394d', '#ff9fcb', '#ffd23a', '#ffffff', '#a88ae8', '#ff8a5a']; for (let i = 0; i < w * 9 * lv; i++) { const R = Math.sin(i * 91.7) * 0.5 + 0.5, Q = Math.sin(i * 47.3 + 2) * 0.5 + 0.5; const x = 0.2 + R * (w - 0.4); if (Math.abs(x - w / 2) < 0.24) continue; g.fillStyle = '#4a9a5a'; g.beginPath(); g.arc(x, h - 0.12 - Q * 0.4, 0.06, 0, 7); g.fill(); g.fillStyle = cs[i % 6]; g.beginPath(); g.arc(x, h - 0.18 - Q * 0.42, 0.055, 0, 7); g.fill(); }
    g.fillStyle = '#7a4a34'; g.fillRect(w / 2 - 0.22, y + 0.38, 0.44, gf - 0.38); g.fillStyle = '#bfe4f0'; g.fillRect(w / 2 - 0.16, y + 0.45, 0.32, 0.4);
  };
}
function twAwning(m, x0, x1, y, z, c1, c2) { const t = twCv(x1 - x0, 0.6, (g, w, h) => { const n = Math.round(w / 0.2); for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? c1 : c2; g.fillRect(i * w / n, 0, w / n + 0.01, h); } g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, h - 0.07, w, 0.07); }); m.quad(t, [x0, y, z], [x1, y, z], [x1, y - 0.26, z + 0.52], [x0, y - 0.26, z + 0.52]); }
function twBox(m, x0, z0, x1, z1, h, o) {
  const f = twFacade(x1 - x0, h, o), s = twFacade(z1 - z0, h, { wall: o.wall, brick: o.brick, seed: (o.seed || 1) + 5 }), rf = paintFlat(o.roof || '#b0705c', { seed: o.seed || 1 });
  m.box(x0, 0, z0, x1, h, z1, { front: { img: f }, left: { img: s }, right: { img: s }, back: { img: s }, top: { img: rf } });
  const c = { img: TEX.cap }; for (const b of [[x0 - 0.04, z1 - 0.1, x1 + 0.04, z1 + 0.05], [x0 - 0.04, z0, x1 + 0.04, z0 + 0.1], [x0 - 0.04, z0 + 0.1, x0 + 0.1, z1 - 0.1], [x1 - 0.1, z0 + 0.1, x1 + 0.04, z1 - 0.1]]) m.box(b[0], h - 0.02, b[1], b[2], h + 0.16, b[3], { top: c, front: c, left: c, right: c, back: c });
}
function twSign(m, txt, x, y, z, w, h, bg, fg, st) { const t = twCv(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 0.035; g.strokeRect(0.06, 0.06, w - 0.12, h - 0.12); twText(g, txt, w / 2, h / 2 + 0.01, Math.min(h * 0.62, (w - 0.24) / txt.length), fg, { st }); }); const c = { img: paintFlat(bg) }; m.box(x - w / 2, y, z, x + w / 2, y + h, z + 0.09, { front: { img: t }, top: c, left: c, right: c }); }
function buildTownStage() {
  makeSharedTextures();
  const st = { kind: 'town', blocks: [], statics: [], glassMeshes: [], bushes: [], br: {}, lamps: [] };
  // 地面
  const W = 15, D = 28, gc = makeCanvas(1024, 1920), g = gc.getContext('2d'); g.scale(1024 / W, 1920 / D);
  g.fillStyle = '#7fae62'; g.fillRect(0, 0, W, D); const R = rng(8); for (let i = 0; i < 1600; i++) { g.fillStyle = ['rgba(60,110,50,0.25)', 'rgba(190,220,120,0.25)', 'rgba(90,140,70,0.3)'][i % 3]; g.beginPath(); g.ellipse(R() * W, R() * D, 0.05 + R() * 0.16, 0.03 + R() * 0.08, 0, 0, 7); g.fill(); }
  const road = (x, z, w, d) => { g.fillStyle = '#cfc4b2'; g.fillRect(x - 0.32, z - 0.32, w + 0.64, d + 0.64); }, road2 = (x, z, w, d) => { g.fillStyle = '#6a6878'; g.fillRect(x, z, w, d); };
  const RD = [[6.7, 6.3, 1.6, 22], [-1, 18.4, 17, 1.4], [-1, 12.2, 17, 1.4], [-1, 6.3, 17, 1.3]]; RD.forEach(r => road(...r)); RD.forEach(r => road2(...r));
  g.strokeStyle = '#f2ead0'; g.lineWidth = 0.07; g.setLineDash([0.4, 0.35]); for (const [x, z, w, d] of RD) { g.beginPath(); if (w > d) { g.moveTo(x, z + d / 2); g.lineTo(x + w, z + d / 2); } else { g.moveTo(x + w / 2, z); g.lineTo(x + w / 2, z + d); } g.stroke(); } g.setLineDash([]);
  g.fillStyle = '#f4efe0'; for (const z of [18.05, 11.85, 5.95, 19.85, 13.65]) for (let i = 0; i < 5; i++) g.fillRect(6.78 + i * 0.31, z, 0.18, 0.3);
  // 花博公園的圓形花圃
  for (const [r, c] of [[2.45, '#d8ccb0'], [2.2, '#8ec86a'], [1.95, '#ff9fc4'], [1.75, '#ffd86a'], [1.55, '#fff4fa'], [1.35, '#d8ccb0']]) { g.fillStyle = c; g.beginPath(); g.ellipse(3.2, 3.6, r, r * 0.86, 0, 0, 7); g.fill(); }
  // 鐵軌
  g.fillStyle = '#8a7e74'; g.fillRect(0, 24.7, W, 1.1); g.fillStyle = '#5a463a'; for (let x = 0; x < W; x += 0.36) g.fillRect(x, 24.82, 0.16, 0.86); g.fillStyle = '#d8dce4'; g.fillRect(0, 24.98, W, 0.08); g.fillRect(0, 25.44, W, 0.08);
  const gm = new MeshBuilder(); gm.quad(gc, [0, 0, 0], [W, 0, 0], [W, 0, D], [0, 0, D], [0, 1, 0]); const far = paintFlat('#6d9a58'); gm.quad(far, [-40, -0.03, -40], [W + 40, -0.03, -40], [W + 40, -0.03, D + 20], [-40, -0.03, D + 20], [0, 1, 0]); st.ground = gm.build();
  const add = (id, fn) => { const m = new MeshBuilder(); fn(m); const o = { id, meshes: m.build(), box: [0, 0, 0, 0, 0, 0], fade: 1 }; return o; };
  // 街屋
  const cols = ['#e8d8c0', '#d8b8a0', '#c8d4d8', '#e8c8b0', '#d0d8b8', '#e0d0dc', '#c0b0a0'], roofs = ['#b0705c', '#7a8a9a', '#8a6a5a', '#5a8a86', '#a88a6a'];
  const M3 = MDL.has('aptA') && MDL.has('florist');
  if (M3) st.blocks.push(add('fill', m => {
    // [種類, x, z, 高度, 牆色]
    const pinkish = '#ffe4e0', mint = '#dff4e6', cream = '#fff2d8', sky = '#dceaf8', lilac = '#efe2f6';
    [['aptA', 14.2, 16.5, 2.9, cream], ['aptB', 0.65, 16.5, 3.1, mint], ['aptA', 14.3, 10.1, 3.1, pinkish], ['aptB', 0.6, 10.2, 2.9, lilac],
      ['aptA', 0.95, 21.5, 2.8, sky], ['aptB', 2.55, 21.5, 3.2, cream], ['aptA', 4.3, 21.6, 2.7, pinkish], ['aptB', 10.35, 21.5, 3.1, pinkish], ['aptA', 12.1, 21.5, 2.8, mint], ['aptB', 13.9, 21.4, 3.2, sky],
      ['hospital', 5.55, 10.1, 1.75], ['gate', 9.65, 10.2, 1.85], ['school', 9.75, 16.4, 2.3], ['villa', 14.0, 3.2, 2.4], ['temple', 7.5, 4.95, 1.85]].forEach(([k, x, z, h, c], i) => MDL.house(m, k, x, z, h, [0.02, -0.03, 0.03][i % 3], c));
    twSign(m, '夜市', 9.65, 1.22, 10.2 + 0.76, 0.8, 0.3, '#fff4dc', '#c83a2a');
  }));
  else st.blocks.push(add('fill', m => { [[4.9, 15.6, 6.2, 17.7, 2.6], [8.9, 15.4, 10.3, 17.6, 3.3], [13.6, 15.2, 14.9, 17.6, 2.5], [4.7, 9.0, 6.2, 11.4, 3.1], [8.9, 9.0, 10.3, 11.4, 2.5], [13.7, 8.8, 14.9, 11.4, 3.2], [0.1, 20.4, 1.7, 22.6, 2.7], [2.0, 20.3, 3.5, 22.6, 3.4], [3.8, 20.5, 5.3, 22.7, 2.5], [9.7, 20.4, 11.2, 22.6, 3.1], [11.5, 20.5, 13.0, 22.6, 2.5], [13.3, 20.3, 14.9, 22.6, 3.3], [0.1, 15.2, 1.2, 17.6, 3.0], [0.1, 8.8, 1.1, 11.4, 2.4]].forEach(([a, b, c, d, h], i) => { twBox(m, a, b, c, d, h, { wall: cols[i % 7], roof: roofs[i % 5], brick: i % 3 === 0, seed: i + 2, ground: (g, w, hh, gf) => { g.fillStyle = '#6a6470'; g.fillRect(0.12, hh - gf + 0.3, w - 0.24, gf - 0.3); g.fillStyle = 'rgba(255,255,255,0.13)'; for (let y = hh - gf + 0.36; y < hh; y += 0.1) g.fillRect(0.12, y, w - 0.24, 0.04); } }); if (i % 2 === 0) addWaterTower(m, (a + c) / 2, h, (b + d) / 2 - 0.3); else m.box(a + 0.15, h, b + 0.2, a + 0.85, h + 0.55, b + 0.9, { front: { img: TEX.tin }, top: { img: TEX.tinBlue }, left: { img: TEX.tin }, right: { img: TEX.tin } }); }); }));
  // 地標
  st.blocks.push(add('marks', m => {
    // 車站
    if (M3) MDL.house(m, 'station', 7.5, 23.3, 1.85, 0); else twBox(m, 5.2, 23.4, 9.8, 24.4, 1.5, { wall: '#d8a078', roof: '#7a4a3a', brick: true, seed: 31, gf: 1.5, ground: (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = '#5a3a30'; g.beginPath(); g.arc(0.45 + i * 0.74, h - 0.55, 0.25, Math.PI, 0); g.rect(0.2 + i * 0.74, h - 0.55, 0.5, 0.55); g.fill(); } } });
    // 夜市：一排攤子
    ['#e85a4a', '#f0b83a', '#4aa0c8'].forEach((c, i) => { const x = 9.4 + i * 1.6; if (MDL.has('cart')) { const p = [[11.3, 23.75], [3.9, 23.75], [1.7, 23.65]][i]; MDL.into(m, 'cart', p[0], 0, p[1], 1.3, [0.12, -0.1, 0.1][i], i ? ['', '#f0b32e', '#3f9fd0'][i] : null); return; } const W2 = { img: TEX.wood }; m.box(x, 0, 13.9, x + 1.1, 0.5, 14.4, { front: W2, top: W2, left: W2, right: W2 }); twAwning(m, x - 0.08, x + 1.18, 1.18, 13.95, c, '#fff4e0'); for (const dx of [0.02, 1.02]) m.box(x + dx, 0, 14.36, x + dx + 0.05, 0.95, 14.41, { front: W2, left: W2, right: W2 }); });
    // 街邊停的機車、車站門口的盆栽
    if (MDL.has('scooter')) { [[12.9, 23.35, 0.15, '#ff5a64'], [13.9, 23.4, 0.05, null], [8.75, 16.0, 1.4, '#5a96ff'], [6.3, 10.6, 1.7, null]].forEach(([x, z, r, h]) => MDL.into(m, 'scooter', x, 0, z, 0.66, r, h)); MDL.into(m, 'potted', 5.35, 0, 24.55, 0.62, 0); MDL.into(m, 'potted', 9.65, 0, 24.55, 0.62, 1.5); MDL.into(m, 'potted', 6.4, 0, 22.85, 0.6, 1); MDL.into(m, 'potted', 8.6, 0, 22.85, 0.6, 2); }
    // 花博：大花雕塑的台座
    m.cyl(paintFlat('#e8e0d0'), 3.2, 0, 3.6, 1.05, 0.4, 24, [0, 0, 1, 1], { img: paintFlat('#f4eee0') });
    m.cyl(paintFlat('#6ab07a'), 3.2, 0.4, 3.6, 0.13, 2.1, 10, [0, 0, 1, 1]);
    // 別墅的圍牆
    if (!M3) { const c = { img: TEX.cap }; m.box(8.6, 0, 5.2, 14.4, 0.42, 5.35, { front: c, top: c, left: c, right: c }); }
  }));
  // 花博玻璃館
  if (M3) st.blocks.push(add('glass', m => MDL.house(m, 'glasshouse', 3.2, 0.9, 1.95, 0))); else for (const p of buildGreenhouse(0.5, 5.9, 0.6, 2.2, [], 0, 1.25)) st.glassMeshes.push(p);
  // 老店
  const home = own => add('home', m => { if (M3) { MDL.house(m, 'florist', 7.5, 21.35, own ? 3.25 : 2.9, 0, own ? '#fff0f4' : '#f0e2d4'); twSign(m, '美玲花坊', 7.5, own ? 1.62 : 1.44, own ? 21.98 : 21.92, 1.5, 0.36, own ? '#fff0c8' : '#f4e4d0', '#c83a62'); if (own) twSign(m, '花', 7.5, 3.2, 21.4, 0.8, 0.8, '#e8396a', '#ffffff'); return; } twBox(m, 5.6 + 0.5, 20.3, 8.9, 22.5, 2.7, { wall: own ? '#ffe2ec' : '#e0c8c0', roof: own ? '#e08aa0' : '#a0705c', seed: 77, gf: 1.2, ground: twShop(own ? 3 : 1) }); twAwning(m, 6.05, 8.95, 1.72, 22.5, '#ff8fb4', '#fff6f8'); twSign(m, '美玲花坊', 7.5, 1.78, 22.52, 2.2, 0.5, own ? '#fff0c8' : '#f4e4d0', '#c83a62'); });
  st.home = [home(false), home(true)];
  // 五家分店：空店面、一～三級
  for (const B of TBR) {
    const [x, z] = B.pos; st.br[B.id] = [0, 1, 2, 3].map(lv => add(B.id, m => {
      const w = lv >= 3 ? 1.55 : 1.25, h = [1.9, 1.9, 2.75, 3.6][lv], zf = z + 1.0;
      if (M3) {
        if (!lv) { MDL.house(m, 'florist', x, z, 1.95, 0, '#a8a6b0'); twSign(m, '招租', x, 0.92, z + 0.5, 0.95, 0.42, '#fff4d0', '#c83a2a'); return; }
        const H = [0, 2.1, 2.7, 3.3][lv]; MDL.house(m, 'florist', x, z, H, 0, ['', '#fff6ea', '#fff0f4', '#fffaf0'][lv]); twSign(m, B.name, x, H * 0.5, z + H * 0.205, H * 0.6, H * 0.125, '#fff6e8', '#c83a62');
        if (lv >= 2) for (const d of [-1, 1]) MDL.into(m, 'potted', x + d * H * 0.42, 0, z + H * 0.3, 0.62, d);
        if (lv >= 3) { twSign(m, '花', x, H * 0.98, z + 0.1, 0.85, 0.85, '#e8396a', '#ffffff'); }
        return;
      }
      if (!lv) { twBox(m, x - w, z - 1, x + w, zf, h, { wall: '#a8a49c', roof: '#7a7670', seed: 50 + x, gf: 1.2, ground: (g, ww, hh, gf) => { g.fillStyle = '#7a7e88'; g.fillRect(0.12, hh - gf + 0.26, ww - 0.24, gf - 0.26); g.fillStyle = 'rgba(0,0,0,0.18)'; for (let y = hh - gf + 0.32; y < hh; y += 0.1) g.fillRect(0.12, y, ww - 0.24, 0.035); g.fillStyle = '#fff4d0'; g.fillRect(ww / 2 - 0.5, hh - 0.86, 1.0, 0.52); twText(g, '招租', ww / 2, hh - 0.6, 0.38, '#c83a2a'); } }); return; }
      twBox(m, x - w, z - 1, x + w, zf, h, { wall: ['', '#ffe8dc', '#ffe0ea', '#fff0dc'][lv], roof: '#e08aa0', seed: 60 + x, gf: 1.2, ground: twShop(lv) });
      twAwning(m, x - w - 0.05, x + w + 0.05, 1.18, zf, '#ff8fb4', '#fff6f8'); twSign(m, B.name, x, h > 2.2 ? 1.25 : 1.22, zf + 0.02, w * 1.7, 0.48, '#fff6e8', '#c83a62');
      if (lv >= 2) { const t = { img: TEX.woodDark }; m.box(x - w + 0.2, h, z - 0.7, x + w - 0.2, h + 0.18, z + 0.6, { front: t, top: { img: paintFlat('#6aa85a') }, left: t, right: t }); }
      if (lv >= 3) { twSign(m, '花', x, h + 0.5, z + 0.7, 0.9, 0.9, '#e8396a', '#ffffff'); m.box(x - 0.05, h, z + 0.7, x + 0.05, h + 0.5, z + 0.78, { front: { img: TEX.lampHead } }); }
    }));
  }
  // 樹
  const tr = rng(12); for (let i = 0; i < 46; i++) { const x = tr() * 15.6 - 0.3, z = tr() * 5.6 + 0.2; if (Math.hypot(x - 3.2, z - 3.6) < 2.9 || (Math.abs(x - 11.3) < 2.1 && z > 2.2)) continue; st.bushes.push({ x, z: z - (i % 3 ? 0 : 0.4), k: i % 3, s: 0.8 + tr() * 0.7, flip: i % 2 }); }
  for (const [x, z] of [[6.35, 9.4], [8.65, 9.6], [6.35, 15.2], [8.65, 14.4], [6.3, 20.0], [5.9, 23], [9.3, 23], [1.6, 13.95], [4.4, 14.0], [1.9, 7.95], [4.6, 7.95], [10.2, 7.9], [13.6, 7.9], [0.5, 13.9], [14.5, 14.0]]) st.bushes.push({ x, z, k: Math.round(x) % 3, s: 0.75, flip: x > 7 });
  for (const [x, z] of [[6.3, 13.9], [8.75, 7.9], [6.3, 7.9], [8.75, 20.2], [2.2, 20.0], [12.6, 20.0]]) st.lamps.push({ x, z });
  return st;
}
TownScene.prototype.render3D = function () {
  if (!R3.fontsOk) { R3.blank(); R3.ovBegin(); return; }
  const st = R3.stages.town || (R3.stages.town = buildTownStage()), F = R3.newFrame(), run = this.run, T = townOf(run), t = this.t;
  R3.pitch = 0.72; const B = TBR.find(b => b.id === this.sel), P = B ? B.pos : this.sel === 'home' ? TOWN_HOME : null;
  const asp = GL3.cssW / GL3.cssH, wide = asp > 0.9;
  R3.cam.tzoom = this.finale ? 1.04 : P ? 0.62 : 1;
  R3.follow(P ? P[0] : 7.5, P ? P[1] + 2.6 : wide ? 13 : 15.8, R3.dt, !R3.cam.ready, { w: wide ? 26 : 15.4, zmin: 5, zmax: 24 }, { w: 15 });
  const list = st.blocks.concat([st.home[T.own ? 1 : 0]], TBR.map(b => st.br[b.id][(T.b[b.id] || { lv: 0 }).lv]));
  const L = [];
  for (const q of this.taps || []) q.t += R3.dt;
  for (const b of TBR) if (T.b[b.id]) { L.push({ x: b.pos[0], y: 0.8, z: b.pos[1] + 1.7, r: 2.6, c: [1.0, 0.6, 0.4], pri: 1 }); glowQuad(F.glow, b.pos[0], 0.7, b.pos[1] + 1.2, 1.1, [1, 0.7, 0.5, 0.25]); }
  L.push({ x: TOWN_HOME[0], y: 0.9, z: 23.4, r: 2.8, c: [1.1, 0.6, 0.55], pri: 2 });
  for (const b of st.bushes) { const pl = this.play; if (pl && ((Math.abs(b.x - pl.x) < 4.5 && b.z > pl.z - 0.25 && b.z < pl.z + 9) || Math.hypot(b.x - pl.x, b.z - pl.z) < 1.9)) continue; const a = ART.bush(b.k); F.bushes.push(billboard(a.img, b.x, b.z, a.w * b.s * 0.8, a.h * b.s * 0.8, { flip: b.flip, lift: a.lift * b.s })); }
  // 路人、送貨車、火車
  const RT = [[[0, 18.2], [15, 18.2]], [[0, 12.05], [15, 12.05]], [[6.5, 24], [6.5, 6]], [[8.5, 24], [8.5, 6]], [[0, 7.75], [15, 7.75]]];
  const big = 0.62; for (const w of this.walkers) { w.k = (w.k + w.s * R3.dt / 12 + 1) % 1; const [a, b] = RT[w.r], x = lerp(a[0], b[0], w.k), z = lerp(a[1], b[1], w.k) + w.off, dx = (b[0] - a[0]) * w.s, dz = (b[1] - a[1]) * w.s, fa = this.play ? clamp((this.play.z - (w.r === 2 || w.r === 3 ? 2.2 : 0.45) - z) / 0.4, 0, 1) : 1; if (fa <= 0.02) continue; const A = ART.human({ key: w.key, dir: Math.abs(dx) > 1 ? (dx > 0 ? 'right' : 'left') : dz > 0 ? 'down' : 'up', moving: true, t: t + w.off * 9 }); pushSprite(F.sprites, Object.assign({}, A, { w: A.w * big, h: A.h * big, lift: A.lift * big }), x * TS, z * TS, { minLight: [0.5, 0.46, 0.44], alpha: fa < 1 ? fa : undefined }); }
  if (brN(run)) { const k = (t * 0.045) % 1, x = lerp(-1, 16, k), A = ART.delivery(); if (MDL.has('delivery')) MDL.draw(F, 'delivery', x, 0, 13.0, 0.8, 3.14, { minLight: [0.3, 0.28, 0.28] }); else pushSprite(F.sprites, Object.assign({}, A, { w: A.w * 0.8, h: A.h * 0.8, lift: A.lift * 0.8 }), x * TS, 13.0 * TS, { flip: true, minLight: [0.5, 0.46, 0.44] }); }
  { if (!st.train) { const m = new MeshBuilder(); for (let i = 0; i < 4; i++) twBox(m, i * 2.3, -0.42, i * 2.3 + 2.2, 0.42, 0.85, { wall: i ? '#e8ecf0' : '#4a90c8', roof: '#c8ccd4', seed: 9 + i, gf: 0.2 }); st.train = m.build(); } const k = (this.play ? (this.play.tr === undefined ? 99 : t - this.play.tr) : t % 26) / 9; if (k >= 0 && k < 1) { const x = lerp(17, -12, k); if (!st.trM) st.trM = st.train.map(p => ({ img: p.img, src: p.mesh.data.slice(), mesh: p.mesh })); for (const p of st.trM) { for (let i = 0; i < p.src.length; i += 8) { p.mesh.data[i] = p.src[i] + x; p.mesh.data[i + 2] = p.src[i + 2] + 25.25; } p.mesh.gen = 0; p.mesh.buf && GL3.gl.deleteBuffer(p.mesh.buf); F.lit.push({ mesh: p.mesh, img: p.img, o: { alphaTest: 0.5 } }); } } }
  folkRender(this, F);
  // 花博的大花、開幕的花浪
  { const a = ART.icon('sunflower'), s = 3.0 + Math.sin(t) * 0.05; pushSprite(F.sprites, Object.assign({}, a, { w: a.w * s, h: a.h * s, lift: 0 }), 3.2 * TS, 3.62 * TS, { lift: 1.2, minLight: [0.6, 0.55, 0.4] }); }
  if (T.b.station) for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t * 0.4; glowQuad(F.glow, 3.2 + Math.cos(a) * 1.9, 0.4, 3.6 + Math.sin(a) * 1.6, 0.14, [1, 0.85, 0.5, 0.8]); }
  if (this.pop) { const p = this.pop; p.t += R3.dt; if (p.t < 1.4) { const k = p.t / 1.4; ringVerts(F.decalAdd, p.x, p.z + 0.8, k * 6, 0.6, [1, 0.75, 0.88, 1 - k]); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = k * (1.5 + (i % 7) * 0.5); groundQuad(F.flat, p.x + Math.cos(a) * r, p.z + 0.8 + Math.sin(a) * r * 0.8, 0.16, 0.1, a + t * 4, [1, 0.6 + (i % 3) * 0.13, 0.78, 1 - k], 0.3 + Math.sin(k * 3.14) * (1.5 + (i % 5) * 0.4)); } } else this.pop = null; }
  if (T.own) for (let i = 0; i < 70; i++) { const s = i * 7.77, x = (s * 1.7 + t * 0.5) % 16 - 0.5, z = (s * 2.9 + t * 0.25) % 26, h = 4 - ((s * 0.61 + t * 0.35) % 1) * 4; groundQuad(F.flat, x, z, 0.15, 0.09, s + t * 2, [1, 0.72, 0.84, 0.95], h); }
  for (const l of st.lamps) if (!this.play || Math.abs(l.x - this.play.x) > 3 || l.z < this.play.z - 1.5) glowQuad(F.glow, l.x, 1.2, l.z, 0.35, [1, 0.85, 0.55, 0.5]);
  const env = { clear: [0.62, 0.42, 0.42], amb: [0.36, 0.35, 0.42], sky: [0.12, 0.1, 0.14], sunDir: [0.62, 0.62, 0.42], sunCol: [0.86, 0.66, 0.42], toon: 0.15, fogCol: [0.8, 0.72, 0.8], fog: [62, 150], shadow: 17, ao: 0.6, cloud: 0.25, rim: [1, 0.72, 0.45, 0.8], mist: [0, 0, 0, 0], points: R3.pickLights(L, NPL), spots: [] };
  R3.render(Object.assign({}, st, { blocks: list }), F, env, { bloom: 0.4, thresh: 0.85, tilt: [0.1, 0.9], vig: 0.35, grade: [1, 1, 0.99], sat: 1.22, film: 1, exp: 0.92 });
  townUI.place(); const g = R3.ovBegin(); if (!g) return; const W = R3.W, H = R3.H;
  fireworks2D(this, g, W, H);
  for (const c of this.coins) { const [x, y] = GL3.project(c.x, 2.4, c.z), k = Math.min(1, c.t / 0.2), a = Math.min(1, (2.2 - c.t) / 0.4); CM.text(g, x, y - 74 - c.t * 16, '+' + Math.round(c.v).toLocaleString('en-US'), '#ffe27a', 13 + 8 * k, a); if (c.hit) CM.text(g, x, y - 54 - c.t * 16, `有缺的花！×${[1, 1.5, 2][Math.min(2, c.hit)]}`, '#ff9fcb', 13, a); }
  if (this.finale) { this.finale += R3.dt; const k = Math.min(1, this.finale / 0.6); CM.text(g, W / 2, H * 0.62, '全鎮的花，都是妳的', '#fff0f6', 18 + 14 * k, Math.min(1, Math.max(0, 8.6 - this.finale))); }
};
TownScene.prototype.render = function (ctx) { ctx.fillStyle = '#7fae62'; ctx.fillRect(0, 0, View.w, View.h); };
// 煙火（小鎮用）
function fireworks2D(o, g, W, H) {
  for (const w of o.works) {
    w.t += R3.dt; if (w.t < 0) continue; if (!w.snd) { w.snd = true; SFX.noise(0.5, { vol: 0.1, freq: 500 }); }
    const k = Math.min(1, w.t / 1.5), e = 1 - Math.pow(1 - k, 3); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = w.c;
    for (let r = 0; r < 2; r++) for (let i = 0; i < w.n; i++) { const a = i / w.n * 6.283 + r * 0.1, d = e * w.r * (r ? 0.6 : 1); g.globalAlpha = (1 - k) * 0.95; g.beginPath(); g.arc(w.x * W + Math.cos(a) * d, w.y * H + Math.sin(a) * d + k * k * 26, 2.8 * (1 - k) + 0.6, 0, 7); g.fill(); } g.restore();
  }
  o.works = o.works.filter(w => w.t < 1.5);
}
