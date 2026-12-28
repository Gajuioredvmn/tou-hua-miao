// ================= 一日店員：晚上搶輸你的店貓，白天來花店上班 =================
// 願賭服輸：昨晚搶贏了哪一隻，牠今天早上就綁著店裡的綠領巾來報到。每一隻會的事都不一樣，也會帶來自己的客人。
// 混熟了（贏過三次）以後，沒輸也會自己跑來串門子。同一隻幫忙三次，店裡就多一樣牠教的本事。
GEARC.scarf[9] = { c: '#4f9a5c', d: '#35703f', dots: '#fff2d0' };
const SF_IDS = ['ji', 'gui', 'rose', 'kui', 'kevin', 'liu', 'lin', 'bai', 'peony', 'saint'];
// job 今天做什麼、how 怎麼玩（一句話）、hi 美玲第一次看到牠說什麼、go 開工前說什麼、ok 做得好、seat 做完以後在店裡待在哪、crowd 會帶來什麼客人
// perk 幫忙三次以後，店裡多出來的本事；bye 主人第一次來接牠的時候說的話
const STAFF = {
  ji: { job: '夜市喊價', how: '價錢一直往上跳。客人猶豫了就快喊「成交」，全部嚇跑就沒人買了！', hi: '這不是夜市阿吉攤子上的星星嗎？', go: '牠爬到箱子上了……牠要幫我們喊價？', seat: 0, crowd: ['shopD', 'aunt', 'fishlady', 'sweeper', 'jogger'], perk: ['夜市口才', '客人常常會多買一枝'],
    bye: [['歹勢歹勢！我家星星有沒有亂拿東西？'], ['沒有啦，牠今天超會賣的！', 1, 'laugh clap'], ['咦，牠把這個留在妳櫃台上……這是牠最寶貝的瓶蓋耶，牠從來不給人的。', 0, 'moved cheeks']] },
  gui: { job: '香氣釣客', how: '看準路過的人，點一下讓桂圓放出香氣。鼻子碰到，人就飄進來了！', hi: '啊，是桂嬸家的桂圓！……好像又胖了一圈。', go: '好香喔……牠走到哪裡，哪裡就香香的。', seat: 1, crowd: ['wang', 'aunt', 'teacher', 'shopC', 'doumom'], perk: ['香氣飄飄', '客人來得更勤快'],
    bye: [['桂圓！原來你在這裡。今天的小魚都涼了。'], ['牠今天帶了好多客人來。', 1, 'happy cheeks'], ['喔？牠把點心留了一半，給你們家花喵了。這孩子……', 0, 'tender talk']] },
  rose: { job: '門口有貓', how: '有人說話太過分，就按「瞪！」。說好聽話的客人，不要瞪他', hi: 'Rose 姐店裡的刺刺？牠……在瞪我耶。', go: '有牠坐在這裡，應該沒有人敢亂殺價了……吧？', seat: 2, crowd: ['shopE', 'coupleB', 'student', 'shopF', 'cust2'], perk: ['有牠看著', '奧客不敢亂殺價，花的賣價 +6%'],
    bye: [['刺刺，回家了。'], ['牠今天把關得很好喔。', 1, 'proud nod'], ['哼，牠就是嘴硬，跟我一樣。……走吧，門我一直幫你開著。', 0, 'tender talk']] },
  kui: { job: '三連拍', how: '大家的表情都好看的那一刻，按下快門！', hi: '小葵直播裡的網美本人！牠好上相喔。', go: '客人都說要跟牠合照耶。花喵，你也一起！', seat: 3, crowd: ['coupleA', 'student', 'shopE', 'yu', 'cust1'], perk: ['打卡牆', '每天打烊，都有人因為照片來消費'],
    bye: [['網美～找你好久！今天的照片呢？'], ['都在這裡……啊，這張糊掉了，不好意思。', 1, 'worry scratch'], ['就是這張最好！你看，牠在笑耶。', 0, 'love cheeks']] },
  kevin: { job: '照單撿貨', how: '照牠頭上的單子，去花桶叼花，放進外送箱。照順序！', hi: '花漾連鎖的 Logo？牠站得好直，像來打卡上班的。', go: '牠把外送單排好了。花喵，你幫牠跑腿！', seat: 4, crowd: ['cust1', 'cust2', 'student', 'shopF', 'shopB'], perk: ['準時送達', '客人的訂單獎金 ×1.2'],
    bye: [['Logo。十八點零分，準時。'], ['牠今天的件，全部都送到了！', 1, 'happy clap'], ['……今天沒有牠趴在我腳上，會開到好晚。', 0, 'sad scratch']] },
  liu: { job: '一刀剪花', how: '順著虛線，手指一劃！斜斜一刀，花才喝得到水', hi: '劉師傅家的剪刀。劉師傅不是從來不讓牠出門的嗎？', go: '這批花的梗都還沒剪。……牠要示範給我看？', seat: 5, crowd: ['bo', 'teacher', 'shopC', 'chief', 'shopB'], perk: ['斜斜一刀', '花喝得到水：傍晚出清的花 +20%'],
    bye: [['……剪刀。'], ['劉師傅，牠好厲害，每一枝都剪得又斜又齊！', 1, 'moved clap'], ['嗯。牠比我準。……這幾年，都是牠在教我。', 0, 'tender talk']] },
  lin: { job: '聽花唱歌', how: '蘭蘭先哼一段。三朵花裡，找出跟牠唱一樣的那一朵', hi: '林老蘭園的蘭蘭！走路一點聲音都沒有……', go: '有客人說「想要一朵聽起來很安靜的花」。……蘭蘭好像聽得懂？', seat: 6, crowd: ['teacher', 'shopC', 'libboy', 'zhou', 'shopB'], perk: ['聽得懂的客人', '熟客指定的花束，獎金 ×1.5'],
    bye: [['蘭蘭，跟我回家囉。'], ['林老，牠什麼花都聽得出來！', 1, 'happy explain'], ['呵呵……牠看不見的事，我老早就知道啦。牠不想讓我知道，我就當作不知道。', 0, 'tender whisper']] },
  bai: { job: '踩抹布滑行', how: '拖曳畫面滑出去，把腳印擦乾淨。地板很滑，煞不住！', hi: '白先生的雪球！等一下等一下，我先擦地板！', go: '牠盯著地上的腳印，毛都豎起來了……', seat: 7, crowd: ['shopB', 'teacher', 'coupleA', 'fen', 'cust1'], perk: ['亮晶晶', '店裡乾乾淨淨：每天口碑多 2 分'],
    bye: [['雪球，今天玩得開心嗎？'], ['白先生，對不起……牠的腳有一點髒了。', 1, 'worry bow'], ['沒關係。第一次看到牠弄髒了，還在笑。', 0, 'tender smile']] },
  peony: { job: '富貴在哪箱', how: '看清楚富貴躲進哪一個紙箱。箱子停下來，就點它！', hi: '富、富貴？！牡丹夫人的富貴，怎麼自己走路來的？', go: '牠怎麼一看到紙箱就鑽進去了……', seat: 8, crowd: ['madam', 'coupleB', 'teacher', 'shopB', 'butler'], perk: ['貴客上門', '包好的花束賣價 +10%'],
    bye: [['富貴！你又自己跑出來了。'], ['夫人，牠整天都待在那個舊紙箱裡……', 1, 'smile shrug'], ['……這孩子，跟我年輕的時候一樣，最喜歡花店了。', 0, 'moved cheeks']] },
  saint: { job: '木頭貓', how: '客人沒在看，才可以動！撿起地上的花放回籃子。有人回頭，馬上放手裝招財貓', hi: '……咦？這隻貓，是什麼時候坐在這裡的？', go: '客人說，地上的花好像自己會少……是我的錯覺嗎？', seat: 9, crowd: ['zhou', 'libboy', 'teacher', 'ranger', 'shopC'], perk: ['春天留下的', '每天早上，門口多一朵當季最好的花'],
    bye: [['……春，走了。'], ['請、請問您是……？', 1, 'doubt look'], ['路過的。……妳這裡的地上，一朵花都沒有掉。很好。', 0, 'proud nod']] },
};
// 店裡的座位：做完事以後待著的地方（x, z, 高度, 怎麼待）。都挑過，不會擋到客人要走的路
const SF_SEATS = [[9.15, 11.55, 0, 'sit'], [5.2, 12.8, 0, 'loaf'], [9.55, 13.1, 0, 'sit'], [5.2, 12.8, 0, 'sit'], [9.55, 13.1, 0, 'sit'], [9.15, 11.55, 0, 'sit'], [5.2, 12.8, 0, 'loaf'], [9.15, 11.55, 0, 'sit'], [5.2, 12.8, 0, 'loaf'], [9.55, 13.1, 0, 'sit']];
const sfOf = run => run.staff || (run.staff = { n: {}, best: {}, next: null, last: null, day: -9 });
const sfN = (run, id) => ((run && run.staff && run.staff.n) || {})[id] || 0, sfPerk = (run, id) => sfN(run, id) >= 3;
const sfPay = (run, st) => Math.round((520 + 260 * Math.min(12, run.month || 1)) * [0.45, 1, 1.6, 2.4][st] / 10) * 10;
// 今天誰會來：昨晚搶輸的 → 搶輸過、還沒來上過班的 → 混熟的偶爾自己來串門子
function sfPick(run, n) {
  if (n < 2 || n > 4 || !R3.on || !run.hr) return null; const s = sfOf(run), W = run.hr.win || {}; if (s.next && STAFF[s.next]) return s.next;
  const nw = SF_IDS.filter(k => W[k] > 0 && !s.n[k]); if (nw.length) return nw[0]; const L = SF_IDS.filter(k => W[k] >= 3 && k !== s.last); return L.length && Math.random() < 0.4 ? pick(L) : null;
}

// ---------- 照劇本走位的貓（店貓、花喵都用這個） ----------
class SfCat {
  constructor(S, oc) { this.S = S; this.oc = oc; this.P = []; this.J = null; this.sp = 34; this.off = false; this.t = 0; }
  get X() { return this.oc.x / TS; } get Z() { return this.oc.y / TS; } get h() { return this.oc.h || 0; }
  put(x, z, h = 0, dir) { Object.assign(this.oc, { x: x * TS, y: z * TS, h, moving: false, running: false, jump: null, hopZ: 0, pose: null }); this.P = []; this.J = null; if (dir) this.oc.dir = dir; return this; }
  go(pts, sp = 34) { this.oc.play = null; this.oc.pose = null; this.P = pts.map(p => [p[0] * TS, p[1] * TS]); this.sp = sp; return until(() => !this.P.length); }
  // 跳到 (x, z)、高 h 的地方
  hop(x, z, h = 0, o = {}) {
    const c = this.oc, dx = x * TS - c.x, dy = z * TS - c.y, d = Math.hypot(dx, dy) / TS, up = h - this.h; this.P = []; c.play = null; c.pose = null; c.moving = c.running = false; if (d > 0.05) c.dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    this.J = { x0: c.x, y0: c.y, x1: x * TS, y1: z * TS, h0: this.h, h1: h, t: 0, dur: o.dur || clamp(0.32 + d * 0.1 + Math.abs(up) * 0.12, 0.32, 0.7), top: o.top || (5 + d * 3 + Math.max(0, up) * 3) / TS }; c.jump = this.J; SFX.tone(420, 0.08, { vol: 0.05, type: 'triangle', to: 620 }); return until(() => !this.J);
  }
  act(n, o, psi, k) { this.oc.play = n ? (typeof n === 'object' ? n : { n, o, psi, k: k || 1.3 }) : null; return this; }
  mood(k, t = 1.2) { this.oc.emote = k; this.oc.emoteT = t; }
  // 位置會被別的東西推開的時候，直接滑過去
  update(dt) {
    const c = this.oc, main = c === this.S.cat; this.t += dt; if (!main) c.t += dt; if (c.emoteT > 0 && (c.emoteT -= dt) <= 0) c.emote = null; const j = this.J;
    if (j) { j.t += dt; const k = Math.min(1, j.t / j.dur); c.x = lerp(j.x0, j.x1, k); c.y = lerp(j.y0, j.y1, k); c.h = lerp(j.h0, j.h1, smooth(k)); c.hopZ = c.hop = Math.sin(k * Math.PI) * j.top; if (main) c.hop *= TS; if (k >= 1) { c.jump = this.J = null; c.hopZ = c.hop = 0; c.h = j.h1; SFX.noise(0.04, { vol: 0.05, freq: 500 }); } return; }
    const me = this.S.cat, low = !main && (c.h || 0) < 0.3 && !me.jump && (me.h || 0) < 0.3 && !(this.nose > 0) && this.S.mode === 'play', ex = (c.x - me.x) / TS, ey = (c.y - me.y) / TS * 1.25, ed = Math.hypot(ex, ey); if (low && ed < 0.5) { const l = ed || 1, nx = me.x - (ex / l || 0.7) * 70 * dt, ny = me.y - (ey / l || 0.7) * 56 * dt; if (!me.hits(this.S, nx, ny)) { me.x = nx; me.y = ny; } }   // 不小心疊在一起了：花喵讓開一點
    const p = this.P[0]; if (!p) { if (!this.free) c.moving = c.running = false; return; } let dx = p[0] - c.x, dy = p[1] - c.y; const d = Math.hypot(dx, dy), st = this.sp * dt; if (d <= st) { c.x = p[0]; c.y = p[1]; this.P.shift(); } else {
      if (low && ed < 0.95 && d > 5 && -(dx * ex + dy * ey) / d / (ed || 1) > 0.25) { const s = -dy * ex + dx * ey > 0 ? 1 : -1, qx = dx * 0.3 - dy * s, qy = dy * 0.3 + dx * s, l = Math.hypot(qx, qy) || 1; if (!this.S.solid(c.x + qx / l * 5, c.y + qy / l * 5)) { dx = qx / l * d; dy = qy / l * d; } }   // 前面是花喵：繞過去
      c.x += dx / d * st; c.y += dy / d * st; if (d > 0.6) c.dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; } c.moving = this.P.length > 0; c.running = c.moving && this.sp > 52;
  }
}
class StaffCat extends SfCat {
  constructor(S, id) {
    const oc = new Cat(SHOP_DOOR_OUT[0], SHOP_DOOR_OUT[1] + 6), G2 = RV[id].gear || {}; Object.assign(oc, { j: { id: 'sf' + id }, slot: 'sf', fatK: RV[id].fat || 0, state: 'busy', hopZ: 0, h: 0, emote: null, emoteT: 0, dir: 'up' }); super(S, oc);
    Object.assign(this, { id, C: STAFF[id], R: RV[id], name: SHOP_CATS[id].name, pal: SHOP_CATS[id].pal, M: MASTERS.find(m => m.id === id), gear: Object.assign({}, G2, G2.capeO ? {} : { scarf: 9 }), seat: null, sat: 0, nose: 0 });
  }
  draw(F) {
    const o = this.oc, r0 = o.rig; if (this.off) return null; const cp = Math.cos(R3.pitch), hop = o.hopZ || 0, lift = (o.h || 0) * cp + hop + (this.up || 0), A = rvPal(this.id, () => ART.fix(toonCat(o, this.gear))), fm = Film.k > 0.3, b = pushSprite(F.sprites, A, o.x, o.y + 0.55, { lift, minLight: fm ? [0.8, 0.77, 0.74] : [0.62, 0.58, 0.55], unlit: fm ? 0.55 : undefined, alpha: this.al !== undefined && this.al < 0.98 ? this.al : undefined }), r = o.rig; void r0;
    shadowAt(F, o.x + (r ? r.midx * TS * 0.6 : 0), o.y + 0.6, (r ? clamp(r.wide * 0.98, 0.5 * CZ, 1.1) : 0.6) * (1 - hop * 0.35), 0.3 * CZ * (1 - hop * 0.35), (1 - hop * 0.4) * (this.al === undefined ? 1 : this.al), (o.h || 0) + (this.up || 0)); if (o.carry.length && r) mouthFlowers(F, o, r, o.carry.map(q => q.t), lift); return b;
  }
  // 沒事的時候：照自己的個性待著
  idle() {
    const q = this.seat, c = this.oc; if (!q) return; if (this.nose > 0) return; const t = this.t, d = Math.hypot(this.S.cat.x - c.x, this.S.cat.y - c.y) / TS, near = d < 2.2 ? clamp((this.S.cat.x - c.x) / TS, -1, 1) : null, a = Math.floor(t / 7.5) % 4;
    if (this.id === 'saint') { if (near !== null || Math.sin(t * 0.4) > -0.6) c.play = { n: 'sit', o: { np: 1.12, eo: near !== null ? 0.85 : 0.4, lid: 0.3, cam: 0.7, ty: 0.85, tb: 0.5 }, psi: 1.2, k: 1 }; return; }
    if (near !== null && a !== 1) { c.play = { n: q[3] === 'loaf' ? 'loaf' : 'sit', o: { look: near, eo: 1, smile: this.id === 'rose' ? 0 : 0.5, lid: this.id === 'rose' ? 0.4 : 0.05 }, k: 1.2 }; return; }
    const clip = { ji: ['look', 'look2', 'groom', 'meow'], gui: ['loafLook', 'nap', 'nap', 'loafLook'], rose: ['look', 'crouchLook', 'look2', 'look'], kui: ['groom', 'look2', 'groom', 'stretch'], kevin: ['look', 'look2', 'look', 'look2'], liu: ['look', 'loafLook', 'groom', 'look2'], lin: ['loafLook', 'loafLook', 'nap', 'loafLook'], bai: ['groom', 'groom', 'look', 'groom'], peony: ['loafLook', 'melt', 'nap', 'loafLook'] }[this.id][a];
    if (this.clipA !== a || !c.play || c.play.done || !c.play.clip) { this.clipA = a; c.play = { clip }; }
  }
  update(dt) {
    super.update(dt); const c = this.oc; if (this.nose > 0) { this.nose -= dt; if (this.nose <= 0) { c.play = null; this.S.cat.play = null; } }
    if (this.seat && !this.P.length && !this.J && !this.S.job && !Film.on) this.idle();
  }
}

// ---------- 上班的那一段：每一隻的小活動 ----------
// SFJ[id]（staffjobs1.js、staffjobs2.js）：init(J) 佈置、cam(J) 鏡頭、tick(J, dt)、draw(J, F)、over(J, g, W, H, s)、input(J, type, x, y)、stars(J)
const SFJ = {};
class StaffJob {
  constructor(S) { const a = S.staff; Object.assign(this, { S, a, id: a.id, C: a.C, D: SFJ[a.id], t: 0, pt: 0, ph: 'in', ck: 1, T: null, V: null, me: new SfCat(S, S.cat), cast: [], pops: [], shake: 0, left: 0, got: 0, need: 1, st: 0, done: false, over_: false, ready: 0, flash: 0 }); S.cat.play = S.cat.pose = null; S.cat.idleT = 0; if (S.cat.bed) S.cat.bed = false; }
  begin() {
    const S = this.S; this.on = true; S.job = this; S.mode = 'job'; Input.release(); UI.hideDialog(); UI.setAction(null); UI.setSkills([]); document.body.classList.add('sfjob'); this.D.init(this); Input.game = (type, x, y) => this.input(type, x, y); this.cut = true;
  }
  add(key, x, z, dir = 'down', o = {}) { const h = new Human(key, x * TS, z * TS, dir); h.sfj = 1; if (o.film) h.film = Object.assign({ hold: 1, k: 1, cam: 0.2 }, o.film); this.S.people.push(h); this.cast.push(h); return h; }
  film(h, psi, mood, o) { h.film = Object.assign({ hold: 1, k: 1, cam: 0.2, look: psi, psi, mood: typeof mood === 'string' ? M_(mood) : mood }, o || {}); }
  pop(s, x, z, h, col = '#ffe08a', size = 17, life = 1.1) { this.pops.push({ s, x, z, h, col, size, t: 0, life }); }
  input(type, x, y) {
    if (type === 'move' && this.ph !== 'go') return true;
    if (this.ph === 'in') { if ((type === 'down' || type === 'key' || type === 'press' || type === 'tap') && this.pt > 0.55) this.start(); return true; }
    if (this.ph === 'end') { if ((type === 'down' || type === 'key' || type === 'press' || type === 'tap') && this.pt > 1.5 && !this.over_) { this.over_ = true; SFX.play('ui'); UI.fade(() => { this.done = true; }); } return true; }
    if (this.D.input) this.D.input(this, type, x, y); return true;
  }
  start() { this.ph = 'go'; this.pt = 0; SFX.play('ui'); if (this.D.go) this.D.go(this); if (this.D.free) { this.S.mode = 'play'; Input.game = null; Input.release(); this.S.cat.play = null; } }
  finish() { if (this.ph !== 'go') return; this.ph = 'end'; this.pt = 0; this.st = clamp(Math.round(this.D.stars(this)), 0, 3); this.S.mode = 'job'; Input.release(); Input.game = (type, x, y) => this.input(type, x, y); UI.setAction(null); if (this.D.end) this.D.end(this); SFX.play(this.st >= 2 ? 'buy' : 'coin'); if (this.st === 3) setTimeout(() => SFX.play('heart'), 260); }
  quit() { const S = this.S; this.on = false; document.body.classList.remove('sfjob'); Input.game = null; Input.release(); S.job = null; S.mode = 'play'; S.cat.play = null; S.cat.hop = 0; S.cat.h = 0; S.cat.jump = null; if (this.D.quit) this.D.quit(this); for (const h of this.cast) { h.film = null; if (h.keep) continue; h.up = 0; h.goTo(this.D.way ? this.D.way(this, h) : [SHOP_DOOR_IN, SHOP_DOOR_OUT], 58, () => S.remove(h)); } S.cat.unstick(S); }
  update(dt) {
    dt = Math.min(dt, 0.05); this.t += dt; this.pt += dt; this.shake = Math.max(0, this.shake - dt); this.flash = Math.max(0, this.flash - dt * 2.4); for (const p of this.pops) p.t += dt; this.pops = this.pops.filter(p => p.t < p.life);
    if (this.ph !== 'go' || !this.D.free) this.me.update(dt); if (this.ph === 'go') this.D.tick(this, dt); else if (this.D.idle) this.D.idle(this, dt);
    const T = this.D.cam(this), lg = this.ph === 'go' ? 0 : 1; if (T) { if (!this.T || this.cut) { this.T = Object.assign({}, T); this.cut = false; this.ls = lg; } else { const k = 1 - Math.exp(-dt * (T.k || 5)); this.ls = lerp(this.ls, lg, k); for (const q of ['x', 'y', 'z', 'w', 'h', 'p']) this.T[q] = lerp(this.T[q] || 0, T[q] || 0, k); this.T.near = T.near; } }
  }
  // 橫著拿手機：字放左邊，舞台往右讓，鏡頭退後一點，頭才不會被切掉
  shot() { const T = this.T, asp = GL3.cssW / GL3.cssH, L = asp > 1.15, e = this.ls || 0, vh = Math.max(T.w / asp, (T.h || 0) * (L ? 1.16 + 0.16 * e : 1)); return Object.assign({}, T, { vh }, L ? { x: T.x - vh * asp * 0.19 * e } : null); }
  camera() {
    const e = smooth(this.ck); if (!this.T || e < 0.001) return; const T = this.shot(), G0 = [GL3.target[0], GL3.target[1], GL3.target[2]], d0 = GL3.dist, p0 = GL3.pitch, fv = lerp(GL3.fov, R3.fov, e), p = lerp(p0, T.p, e), d1 = T.vh / 2 / Math.tan(fv / 2), d = Math.exp(lerp(Math.log(d0), Math.log(d1), e)), y1 = T.y / Math.cos(T.p), sh = this.shake > 0 ? Math.sin(this.t * 60) * this.shake * 0.08 : 0;
    R3.pitch = p; GL3.camera(lerp(G0[0], T.x, e) + sh, lerp(G0[1], y1, e), lerp(G0[2], T.z, e), d, p, fv); const nz = T.near === undefined ? 0.9 : T.near, near = Math.max(0.5, lerp(d * 0.2, Math.max(0.5, d - nz - 0.95), e)); GL3.P = M4.persp(fv, GL3.aspect, T.glass ? near : Math.max(0.5, d * 0.2), d * 3 + 60); GL3.VP = M4.mul(GL3.P, GL3.V); R3.ppu = GL3.cssH / (2 * Math.tan(fv / 2) * d); const px = R3.ppu * GL3.pr / TU * 1.05; if (e > 0.3) { const cp = px * CZ; CAT_PX = cp > 5.5 ? 8 : cp > 3.6 ? 5.5 : 3.6; MAN_PX = px > 5.5 ? 8 : px > 3.6 ? 5.5 : 3.6; }
  }
  draw(F) { if (this.D.draw) this.D.draw(this, F); }
  over(g, W, H) {
    const s = clamp((R3.ppu || 60) / 100, 0.8, 1.7); if (this.flash > 0 && !Prefs81.dimFlashes) { g.fillStyle = `rgba(255,255,255,${this.flash * 0.3})`; g.fillRect(0, 0, W, H); }
    if (this.D.over && this.ph !== 'in') this.D.over(this, g, W, H, s);
    for (const p of this.pops) { const [x, y] = R3.at(p.x * TS, p.z * TS, p.h * Math.cos(R3.pitch)), k = Math.min(1, p.t / 0.14), hw = Math.min(W / 2, [...p.s].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1 : 0.58), 0) * p.size * 0.5 + 10); CM.text(g, clamp(x, hw, W - hw), Math.max(y - p.t * 26, sfTop(W, H) + 62), p.s, p.col, p.size * (1.5 - 0.5 * k), clamp((p.life - p.t) * 4, 0, 1)); }
    if (this.ph === 'in') sfTitle(this, g, W, H); else if (this.ph === 'go') sfHud(this, g, W, H); else sfResult(this, g, W, H);
  }
}
const sfTop = (W, H) => { let t = 0; try { cuteLay(W, H); t = CST_SAFE ? CST_SAFE.t : 0; } catch (e) { t = 0; } return t; };
// 版面：直的時候字在上面、按鈕在下面；橫的時候字在左邊、按鈕在右邊拇指按得到的地方
const sfWide = (W, H) => W > H * 1.15, sfWX = (W, H) => (sfWide(W, H) ? Math.max(W * 0.21, 160) : W / 2), sfWY = (W, H, k) => (sfWide(W, H) ? H * (0.24 + k) : H * k), sfBX = (W, H) => (sfWide(W, H) ? W - 112 : W / 2), sfBY = (W, H, y) => (sfWide(W, H) ? H * 0.72 : y), sfU = (W, H) => (sfWide(W, H) ? Math.min(W * 0.48, H * 1.08, 460) : Math.min(W, 460)), sfX0 = (W, H) => (sfWide(W, H) ? W * 0.255 : W / 2);
function sfShade(g, W, H, y0, q) { if (sfWide(W, H)) { g.fillStyle = CT.lg(g, 0, 0, W * 0.64, 0, [[0, 'rgba(20,12,30,0.88)'], [0.6, 'rgba(20,12,30,0.62)'], [1, 'rgba(20,12,30,0)']]); g.fillRect(0, 0, W * 0.64, H); return; } g.fillStyle = CT.lg(g, 0, H * y0, 0, H, [[0, 'rgba(20,12,30,0)'], [q, 'rgba(20,12,30,0.64)'], [1, 'rgba(20,12,30,0.87)']]); g.fillRect(0, H * y0, W, H * (1 - y0)); }
// 一行放不下的字，折成兩三行
function sfWrap(g, s, w) { const L = []; let q = ''; for (const c of s) { if (g.measureText(q + c).width > w && !/[，。！？、；：）」…]/.test(c)) { L.push(q); q = ''; } q += c; } if (q) L.push(q); return L; }
// 開工：今天做什麼、怎麼玩（點一下開始）
function sfTitle(J, g, W, H) {
  const t = J.pt, k = smooth(clamp(t / 0.3, 0, 1)), U = sfU(W, H), X0 = sfX0(W, H), y = H * (sfWide(W, H) ? 0.4 : 0.74), a = J.a, A = k * smooth(clamp(J.ck * 2, 0, 1)); g.save(); g.globalAlpha = A; sfShade(g, W, H, 0.5, 0.42);
  const z = U * 0.27; g.drawImage(rvFace(J.id, 'happy'), X0 - U * 0.47, y - z * 0.72, z, z); CT.strip(g, `${a.name}的一日店員`, X0 + U * 0.1, y - U * 0.135, clamp(U * 0.036, 13, 17), { rot: -0.03, k, max: U * 0.6 }); CT.word(g, J.C.job, X0 + U * 0.12, y - U * 0.01, U * 0.105, { t: t - 0.12, rot: -0.03, col: ['#ffffff', '#ffe08a'], out: '#3f7a48' });
  g.font = `700 ${clamp(U * 0.038, 14, 17)}px ${BOLD_FONT}`; const L = sfWrap(g, J.C.how, U * 0.84), fs = clamp(U * 0.038, 14, 17); L.forEach((q, i) => CM.text(g, X0, y + U * 0.12 + i * fs * 1.5, q, '#fff6e6', fs, A, { weight: 700 })); if (t > 0.55) CM.text(g, X0, Math.min(H - 26, y + U * 0.12 + L.length * fs * 1.5 + 16), '點一下，開工', '#ffe08a', 15, 0.55 + 0.45 * Math.sin(t * 4)); g.restore();
}
// 上面一排：做到哪裡了、還剩多少時間
function sfHud(J, g, W, H) {
  const D = J.D, y = sfTop(W, H) + 25, x = 20, n = D.slots ? D.slots(J) : null; g.save(); if (n) { const w = n.length * 23 + 14; g.fillStyle = 'rgba(24,14,40,0.62)'; CM.rr(g, x - 6, y - 15, w, 30, 15); g.fill(); n.forEach((q, i) => { const X = x + 11 + i * 23; if (q === 1) CT.flower(g, D.icon || 'rose', X, y - 1, 46, Math.sin(J.t * 2 + i) * 0.08); else if (q === -1) { g.strokeStyle = '#ff8a8a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - 4.5, y - 4.5); g.lineTo(X + 4.5, y + 4.5); g.moveTo(X + 4.5, y - 4.5); g.lineTo(X - 4.5, y + 4.5); g.stroke(); } else { g.fillStyle = q === 2 ? '#ffe08a' : 'rgba(255,255,255,0.28)'; g.beginPath(); g.arc(X, y, q === 2 ? 5 + Math.sin(J.t * 6) : 4, 0, 7); g.fill(); } }); }
  if (J.left > 0 && D.time) { const k = clamp(J.left / D.time, 0, 1), X = W - 76, R = 15; CT.el(g, X, y, R + 3, R + 3, 'rgba(24,14,40,0.62)'); g.beginPath(); g.moveTo(X, y); g.arc(X, y, R, -Math.PI / 2, -Math.PI / 2 + k * TAU); g.closePath(); g.fillStyle = J.left < 5 ? '#ff7a6a' : '#8ae07a'; g.fill(); CM.text(g, X, y + 1, String(Math.ceil(J.left)), '#fff', 14, 1); } g.restore();
}
// 收工：幾顆星、賺多少、熟了多少
function sfResult(J, g, W, H) {
  const t = J.pt, U = sfU(W, H), X0 = sfX0(W, H), k = smooth(clamp((t - 0.25) / 0.3, 0, 1)), y = H * (sfWide(W, H) ? 0.42 : 0.71), a = J.a, run = J.S.run, A = k; if (A <= 0.01) return; g.save(); g.globalAlpha = A; sfShade(g, W, H, 0.48, 0.4);
  for (let i = 0; i < 3; i++) { const u = clamp((t - 0.45 - i * 0.22) / 0.2, 0, 1), on = i < J.st, x = X0 + (i - 1) * U * 0.17, yy = y - U * 0.13 - (i === 1 ? U * 0.03 : 0), r = U * 0.072 * (on ? (u < 1 ? 1.7 - 0.7 * u : 1 + 0.03 * Math.sin(t * 4 + i)) : 1); CT.star(g, x, yy, U * 0.072, 'rgba(255,255,255,0.16)', 3, 0, 5, 0.52); if (on && u > 0) { CT.glow(g, x, yy, r * 2, '#ffd84a', 0.5 * u); CT.star(g, x, yy, r, '#ffd84a', 3.4, Math.sin(t * 2 + i) * 0.05, 5, 0.52); } }
  CT.word(g, J.st === 3 ? '太厲害了！' : J.st === 2 ? '做得好！' : J.st === 1 ? '還可以！' : '……盡力了', X0, y + U * 0.02, U * 0.09, { t: t - 0.9, col: ['#ffffff', '#ffe08a'], out: '#3f7a48' }); const b = clamp((t - 1.1) / 0.25, 0, 1); CM.text(g, X0, y + U * 0.135, `${J.line ? J.line : '今天多做的生意'}　+${money(J.pay || 0)}`, '#ffe9b0', clamp(U * 0.043, 15, 19), A * b);
  const n = sfN(run, J.id), lv = Math.min(3, n), yy = y + U * 0.225; g.font = `800 14px ${BOLD_FONT}`; const nm = `跟${a.name}`, nw = g.measureText(nm).width; CM.text(g, X0 - 40, yy, nm, '#fff6e6', 14, A * b, { weight: 800 }); g.globalAlpha = A * b; for (let i = 0; i < 3; i++) { const u = i === lv - 1 && n <= 3 ? clamp((t - 1.35) / 0.25, 0, 1) : 1, r = 8 * (i < lv && u < 1 ? 1.8 - 0.8 * u : 1); CT.heart(g, X0 - 40 + nw / 2 + 18 + i * 22, yy, r, i < lv && u > 0 ? '#ff7a9a' : 'rgba(255,255,255,0.2)', 2); }
  if (n === 3) CM.text(g, X0, yy + 26, `店裡學會了「${J.C.perk[0]}」：${J.C.perk[1]}`, '#a8f0bc', clamp(U * 0.036, 13, 15.5), A * clamp((t - 1.6) * 4, 0, 1), { weight: 800 }); else if (n < 3) CM.text(g, X0, yy + 26, `再來 ${3 - n} 次，就教你「${J.C.perk[0]}」`, '#d8ccf0', 13, 0.9 * A * b, { weight: 700 });
  if (t > 1.5) CM.text(g, X0, H - 28, '點一下繼續', '#ffe08a', 14, A * (0.5 + 0.4 * Math.sin(t * 4))); g.restore();
}

// ---------- 劇本 ----------
const sfShot = (a, w = 2.3, h = 2.1, o = {}) => Object.assign({ x: a.X, y: 0.36 + a.h, z: a.Z, w, h, p: 0.2 }, o);
function* sfClear(S, lim = 6) { let w = 0; yield { update: dt => { w += dt; return w > lim || !S.shoppers.length; } }; }
function* sfChoose(opt) {
  Film.skipAll = false; const d = document.createElement('div'); d.className = 'fopt'; d.innerHTML = opt.map((o, i) => `<button type="button" data-o="${i}">${esc(o)}</button>`).join(''); Film.ui().appendChild(d); let p = -1; const hit = e => { const b = e.target.closest('button'); if (b && p < 0) { p = +b.dataset.o; SFX.play('ui'); } }; d.addEventListener('pointerdown', e => { e.stopPropagation(); hit(e); }); d.addEventListener('click', hit); Film.capEl.classList.remove('in');
  yield { update: () => p >= 0 || !Film.on }; d.remove(); Film.tapped = false; return Math.max(0, p);
}
function* staffScript(S, n) {
  const run = S.run, s = sfOf(run); s.off = null; if (run.flags.sfChun) { const t = run.flags.sfChun; run.flags.sfChun = 0; UI.toast(`門口多了一朵${FLOWERS[t].name}，旁邊有一片葉子。是春留下的`, 3400); yield wait(1.2); } const id = sfPick(run, n); if (!id || !SFJ[id] || duelPending(run, n)) return false; const C = STAFF[id], first = !Object.keys(s.n).length, neu = !s.n[id], on = S.shopOn; S.shopOn = false; yield* sfClear(S);
  yield* sfAside(S, 7.5, 13.6, 2.1, 5.6, 12.4); S.sfFilm = 1; const a = S.staff = new StaffCat(S, id), M = S.meiling, say = (text, mood, o = {}) => S.line(M, '美玲', text, Object.assign({ always: true, mood: mood && M_(mood) }, o)); UI.hideDialog(); SFX.play('chime');
  // 走進來，在門口坐好。春不是走進來的：牠本來就在那裡
  if (id === 'saint') { a.put(7.5, 12.9, 0, 'down'); a.al = 0; a.act('sit', { np: 1.1, eo: 0.9, lid: 0.25, cam: 0.8 }, 1.25); let u = 0; yield { update: dt => { u += dt; a.al = clamp(u * 2, 0.02, 1); return u > 0.7; } }; a.al = undefined; }
  else { a.put(7.5, 18.3, 0, 'up'); yield a.go([[7.5, 15.4], [7.5, 12.9]], (RV[id].walk || 17) * 2.1); a.oc.dir = 'down'; a.act('sit', { np: 1.1, eo: 1, cam: 0.8, smile: 0.4, er: id === 'rose' ? 0.7 : 0, el: id === 'rose' ? 0.7 : 0, lid: id === 'rose' ? 0.42 : 0.05 }, 1.2); }
  catMew(a, 0.8); Film.keep = true; S.play = 1;
  try {
    if (neu) { yield say(first ? '咦？門口坐著一隻貓……' : '咦，又有一隻貓來了！', 'think look', { shot: sfShot(a, 2.5, 2.3), shot2: 'sp', at: 0.62 }); yield say(C.hi, id === 'rose' ? 'worry mouth' : id === 'peony' || id === 'bai' ? 'shock mouth' : 'happy cheeks', { shot: sfShot(a, 1.6, 1.5), at: 0.6, shot2: 'sp' }); }
    else yield say(`${a.name}，今天也來上班啦！`, 'happy wave', { shot: sfShot(a, 2.0, 1.9), at: 0.55, shot2: 'sp' });
    if (first) { yield say('脖子上怎麼綁著我們店的領巾……花喵，是你給牠的？', 'doubt look', { shot: 'catface' }); yield say('好啦，既然來了，今天就當我們的一日店員！', 'laugh clap'); }
    yield say(C.go, 'smile chin', { shot: 'sp', shot2: sfShot(a, 1.8, 1.7), at: 0.5 }); Film.shot = sfShot(a, 2.6, 2.4); const c = yield* sfChoose([`開始「${C.job}」`, '讓牠自己來（少賺一點）']); Film.keep = false; S.play = 0; Film.L = null; Film.end(); UI.hideDialog(); yield until(() => !Film.on);
    if (c === 0) { const J = new StaffJob(S); J.begin(); yield until(() => { if (J.ph === 'end' && !J.paid) { J.paid = 1; J.pay = staffPaid(S, id, J.st, J.extra || 0); } return J.done; }); J.quit(); } else { const pay = staffPaid(S, id, 1, 0, 1); UI.toast(`${a.name}自己去忙了：今天多做了 ${money(pay)} 的生意${sfN(run, id) === 3 ? `。店裡學會「${C.perk[0]}」：${C.perk[1]}` : ''}`, 3600); a.act(null); }
  } finally { Film.keep = false; S.play = 0; }
  S.sfFilm = 0; a.oc.play = null; a.oc.hopZ = 0; a.oc.h = 0; sfSeat(S, a); S.staffIn = id; if (first) setTimeout(() => { if (G.scene === S && !S.job) UI.toast('昨晚搶花搶輸你，願賭服輸，所以牠來上班。走過去可以碰碰鼻子', 4200); }, 1600);
  if (on) S.startShop(); return true;
}
// 花喵剛好站在走道上：先讓開一點，別的貓才不會疊上來
function* sfAside(S, X, Z, r, x, z) { const c = S.cat; if (Math.hypot(c.x / TS - X, c.y / TS - Z) > r) return; const me = new SfCat(S, c), m0 = S.mode; if (c.hits(S, x * TS, z * TS)) return; S.mode = 'job'; me.go([[x, z]], 44); let k = 0; yield { update: dt => { k += dt; me.update(dt); return !me.P.length || k > 3; } }; c.moving = c.running = false; S.mode = m0; }
// 走去今天的座位
function sfSeat(S, a) { const q = SF_SEATS[a.C.seat], c = a.oc; if (Math.hypot(q[0] - a.X, q[1] - a.Z) < 0.4) { a.seat = q; return; } const L = []; if (a.Z < 10.6) L.push([7.9, 11.0]); if (q[0] < 6 && a.X > 7) L.push([7.2, 12.4]); L.push([q[0], q[1]]); a.go(L, 40); a.seat = q; c.dir = 'down'; }
// 做完了：算錢、記熟度
function staffPaid(S, id, st, extra, auto) {
  const run = S.run, s = sfOf(run), J = S.job, pay = J && J.sum !== undefined ? J.sum : sfPay(run, auto ? 0 : st) + Math.round(extra || 0); run.money += pay; S.daySales += pay; s.n[id] = (s.n[id] || 0) + 1; if (!auto) { s.best[id] = Math.max(s.best[id] || 0, st); if (st === 3) run.cans += 5; } s.last = id; if (s.next === id) s.next = null; s.off = id; run.stats.sfJobs = (run.stats.sfJobs || 0) + 1; if (st === 3 && !auto) run.stats.sfStar3 = (run.stats.sfStar3 || 0) + 1; if (typeof checkAchievements === 'function') checkAchievements(run); return pay;
}
const catMew = (a, v = 0.7) => { try { SFX.play('meowR'); } catch (e) { SFX.play('meow'); } void a; void v; };

// ---------- 接到花店裡 ----------
{
  const P = DayScene.prototype, up = P.update, r3 = P.render3D, ft = P.findTarget, ac = P.onAction, sk = P.canBouquet;
  P.update = function (dt) { up.call(this, dt); if (this.staff) this.staff.update(Math.min(dt, 0.05)); if (this.job) this.job.update(dt); };
  P.findTarget = function () {
    if (this.job) { this.target = null; if (this.job.D.label && this.job.ph === 'go') UI.setAction(this.job.D.label(this.job)); else UI.setAction(null); UI.setWait(false, false); return; } ft.call(this); const a = this.staff, c = this.cat; if (!a || !a.seat || a.P.length || a.nose > 0 || this.mode !== 'play' || this.target || Film.on) return; if (Math.hypot(c.x - a.oc.x, c.y - a.oc.y) < 1.5 * TS) { this.target = { kind: 'staff' }; UI.setAction('碰鼻子'); }
  };
  P.onAction = function () { if (this.job) { if (this.job.D.act && this.job.ph === 'go') this.job.D.act(this.job); return; } if (this.target && this.target.kind === 'staff') { sfNose(this); return; } return ac.call(this); };
  P.canBouquet = function () { return !this.job && sk.call(this); };
  const cc = catCornerDay3D; catCornerDay3D = function (sc, F) { cc(sc, F); if (sc.staff) sc.staff.draw(F); if (sc.job) sc.job.draw(F); };
  P.render3D = function () { const r = r3.call(this), a = this.staff; if (R3.ov && a && !a.off && a.oc.emote && !Film.on) { const [x, y] = R3.at(a.oc.x, a.oc.y + 0.5, 0.98 * CZ + a.h * Math.cos(R3.pitch) + (a.oc.hopZ || 0)); CM.emote(R3.ov, x, y, a.oc.emote, clamp((R3.ppu || 60) / 90, 0.7, 1.5)); } if (this.job && R3.ov) this.job.over(R3.ov, R3.W, R3.H); return r; };
  const iv = Input.vector; Input.vector = function () { const v = iv.call(this), S = G.scene, J = S && S.job; return J && J.D.slow && J.ph === 'go' && v.mag > 0.68 ? Object.assign({}, v, { mag: 0.68 }) : v; };   // 躡手躡腳，不能用跑的
  const fo = R3.follow; R3.follow = function (...q) { const r = fo.apply(this, q), S = G.scene; if (S && S.job && S.job.ck > 0) S.job.camera(); return r; };
  const ss = setScene; setScene = function (...q) { document.body.classList.remove('sfjob'); return ss.apply(this, q); };
  // 上班的時候鏡頭比較低：櫥窗的玻璃、窗框、門口的立牌會擋到，先收起來（在門口做事的那隻除外）
  const rr = R3.render; R3.render = function (st, F, ...q) {
    const S = G.scene, J = S && S.job, fl = S && S.sfFilm && Film.k > 0.25 ? Film.k : 0; if (st.kind !== 'shop' || !(J && J.ck >= 0.3) && !fl) return rr.call(this, st, F, ...q); if (J && J.D.street) { const ok = b => !(b.z > 18.1 && b.z < 18.75 && b.x > 10.9 && b.x < 12.4); F.sprites = F.sprites.filter(b => b.sfk || ok(b)); return rr.call(this, st, F, ...q); }
    const gm = st.glassMeshes, fd = st.blocks.map(b => b.fade), k = 1 - smooth(clamp(((J ? J.ck : fl) - 0.3) / 0.4, 0, 1)); st.glassMeshes = null; for (const b of st.blocks) b.fade = Math.min(b.fade, Math.max(0.01, k * 0.9)); const zf = (J && J.D.zf) || 15.95, hd = st.sfHide || (st.sfHide = new Set([...(st.up.stand1 || []), ...(st.up.pot2 || [])].map(p => p.mesh))); F.sprites = F.sprites.filter(b => !(b.z > zf)); F.lit = F.lit.filter(m => !hd.has(m.mesh) && !(m.o && m.o.off && m.o.off[2] > 17)); F.blend = F.blend.filter(b => !b.gold); try { return rr.call(this, st, F, ...q); } finally { st.glassMeshes = gm; st.blocks.forEach((b, i) => { b.fade = fd[i]; }); }
  };
  // 店貓也佔位子：客人、花喵都會繞開
  const cu = SHOPPER_KEYS; void cu; const sp = P.spawnShopper; P.spawnShopper = function () { const r = sp.call(this), a = this.staff; if (r) { const h = this.people[this.people.length - 1]; if (a && a.seat && h && h.shop && Math.random() < 0.6) h.key = pick(a.C.crowd); if (h && h.shop && h.shop.want && h.shop.want !== 'bouquet' && sfPerk(this.run, 'ji') && Math.random() < 0.5) h.shop.wantN = Math.min(h.shop.wantN + 1, this.stock.filter(f => f.t === h.shop.want && this.canSell(f)).length); } return r; };
}
// 碰鼻子：鼻子對鼻子，一天一次有小驚喜
function sfNose(S) {
  const a = S.staff, c = S.cat, o = a.oc, sd = c.x <= o.x ? -1 : 1, D = a.id === 'liu' ? 0.87 : 0.84, X = a.X + sd * D, ok = (x, z) => !c.hits(S, x * TS, z * TS); let x = X, s = sd; if (!ok(x, a.Z + 0.02)) { s = -sd; x = a.X + s * D; if (!ok(x, a.Z + 0.02)) return; } c.x = x * TS; c.y = (a.Z + 0.02) * TS; c.dir = s < 0 ? 'right' : 'left'; o.dir = s < 0 ? 'left' : 'right'; a.nose = 1.9; const f = s < 0 ? 0.28 : Math.PI - 0.28, b = s < 0 ? Math.PI - 0.28 : 0.28;
  c.play = { n: 'stand', o: { np: 0.5, nl: 8.6, eo: 0.05, arc: 0.4, smile: 0.7, tb: 1.2 }, psi: f, k: 1.4 }; o.play = { n: 'stand', o: { np: 0.5, nl: 8.4, eo: a.id === 'rose' ? 0.6 : 0.05, arc: 0.4, smile: a.id === 'rose' ? 0 : 0.7, tb: 1.1 }, psi: b, k: 1.4 }; S.fx.hearts((c.x + o.x) / 2, c.y - 16, 3); SFX.play('purr'); Input.release();
  if (!a.kiss) { a.kiss = 1; const n = 2 + Math.min(3, sfN(S.run, a.id)); S.run.cans += n; const say = { ji: '星星塞給你一個瓶蓋', gui: '桂圓分你半口點心', rose: '刺刺用頭撞了你一下（輕輕的）', kui: '網美喬了一個最好看的角度', kevin: 'Logo：問候完成', liu: '剪刀點了點頭', lin: '蘭蘭聽出是你的腳步', bai: '雪球先聞了聞……你今天很乾淨', peony: '富貴准你坐在牠旁邊', saint: '春的鼻子上，有一片花瓣' }[a.id]; setTimeout(() => { if (G.scene === S) UI.toast(`${say}　罐罐 +${n}`, 2600); }, 500); }
}
// ---------- 傍晚：主人來接牠回家 ----------
function* staffPickup(S) {
  yield* staffEvening(S); const a = S.staff, run = S.run; if (!a || !S.staffIn) return; const s = sfOf(run), M = a.M, C = a.C, neu = !(s.met || (s.met = {}))[a.id]; a.nose = 0; yield* sfAside(S, 8.3, 13.6, 1.9, 5.8, 12.6); a.seat = null; a.oc.play = null; const key = M.skin, far = a.id === 'saint', h = S.customer(key), spot = far ? [7.45 * TS, 17.4 * TS] : [7.9 * TS, 13.7 * TS];   // 站偏一點，後面花架的花才不會長在頭上
  h.sfj = 1; h.x = SHOP_DOOR_OUT[0]; h.y = 18.6 * TS;
  if (!far) SFX.play('chime'); yield S.walk(h, far ? [spot] : [SHOP_DOOR_IN, spot], 46); h.ang = Math.PI / 2; h.dir = 'down'; yield a.go(far ? [[7.9, 13.8], [7.6, 15.3], [7.7, 16.7], [8.35, 17.45]] : [[9.3, 13.2], [8.85, 13.75]], 52); a.oc.dir = 'left'; a.act('rub', { eo: 0.05, arc: 0.4 }, Math.PI - 0.3); SFX.play('purr');
  if (neu && R3.on) { s.met[a.id] = 1; S.sfFilm = far ? 0 : 1; Film.keep = true; S.play = 1; const nm = M.name; try { let i = 0; for (const [text, me, md] of C.bye) { const last = ++i === C.bye.length; yield S.line(me ? S.meiling : h, me ? '美玲' : nm, text, { always: true, mood: md ? M_(md) : me ? M_('happy talk') : undefined, listener: me ? h : S.meiling, shot: me ? 'sp' : last ? sfPair(h, a, 0.4) : sfPair(h, a) }); } } finally { Film.keep = false; S.play = 0; } Film.L = null; Film.end(); UI.hideDialog(); yield until(() => !Film.on && Film.k < 0.3); S.sfFilm = 0; }
  else { h.film = { hold: 1, psi: 1.2, mood: M_('happy wave'), look: 1.3, cam: 0.3 }; UI.say(M.name, far ? '……春，走了。' : `${a.name}，回家囉！`, { auto: 1.9 }); S.meiling.film = { hold: 1, psi: 2.2, mood: M_('happy wave'), look: 2.4, cam: 0.2, up: 0 }; yield wait(1.7); S.meiling.film = null; }
  h.film = null; a.oc.play = null; const out = [[7.5, 15.2], [7.5, 17.6], [7.5, 19.2]]; const w = S.walk(h, far ? [[7.5 * TS, 20.4 * TS]] : [SHOP_DOOR_IN, SHOP_DOOR_OUT, [7.5 * TS, 20.2 * TS]], 40); yield wait(0.35); a.go(out, 40); a.mood('heart', 1.4); let k = 0; yield { update: dt => { k += dt; return w.update() && !a.P.length || k > 5; } }; S.remove(h); a.off = true; S.staff = null; UI.hideDialog();
}
const sfPair = (h, a, k = 0) => ({ x: (h.x / TS + a.X) / 2 - 0.05, y: 0.82 - k * 0.1, z: Math.max(h.y / TS, a.Z), w: 2.7 - k * 0.6, h: 2.5 - k * 0.5, p: 0.16 });

// ---------- 教會你的本事：同一隻來幫忙三次，店裡就多一樣 ----------
{
  const P = DayScene.prototype;
  // 刺刺：奧客不敢殺價
  const fv = flowerValue; flowerValue = function (run, t, fresh) { const v = fv(run, t, fresh); return !DU_RAW && sfPerk(run, 'rose') ? v * 1.06 : v; };
  // 富貴：花束賣得更貴
  const be = bouquetEval; bouquetEval = function (run, spec, fo) { const ev = be(run, spec, fo); if (ev && sfPerk(run, 'peony')) { ev.value = Math.round(ev.value * 1.1); ev.mult *= 1.1; } return ev; };
  // Logo：訂單準時送到
  const go = genOrder; genOrder = function (run, n) { const o = go(run, n); if (o && o.reward && sfPerk(run, 'kevin')) o.reward = Math.round(o.reward * 1.2); return o; };
  // 蘭蘭：熟客指定的花束
  const pr = P.pickRequest; P.pickRequest = function () { const had = !!this.request, r = pr.call(this); if (!had && this.request && sfPerk(this.run, 'lin')) this.request.bonus = Math.round(this.request.bonus * 1.5 / 10) * 10; return r; };
  // 剪刀：花喝得到水，傍晚還是很新鮮
  const sl = P.sell; P.sell = function (v, pot, wrap) { return sl.call(this, v > 0 && this.closingSale && sfPerk(this.run, 'liu') ? v * 1.2 : v, pot, wrap); };
  // 桂圓：客人來得更勤快
  const us = P.updateShoppers; P.updateShoppers = function (dt) { if (this.shopOn && this.shopT > 0 && sfPerk(this.run, 'gui')) this.shopT -= dt * 0.35; return us.call(this, dt); };
  // 春：早上門口多一朵
  const gn = gradeNight; gradeNight = function (run, res, R) { const r = gn(run, res, R); if (sfPerk(run, 'saint') && run.stock) { const m = 260 + 60 * Math.min(14, run.month || 1), L = Object.keys(FLOWERS).filter(t => FLOWERS[t].price >= m * 0.5 && FLOWERS[t].price <= m && !FLOWERS[t].hybrid && !FLOWERS[t].ms && BUNCH[t] && t !== 'rose' && seasonFlowerOk(run, t)), t = L.length ? pick(L) : 'tulip'; run.stock.push({ t, fresh: 1, owner: 'gift' }); run.flags.sfChun = t; } return r; };
}
// 打烊的時候：打卡牆的收入、店裡乾乾淨淨的口碑
function* staffEvening(S) {
  const run = S.run; if (sfPerk(run, 'bai')) repOf(run).xp += 2; if (sfPerk(run, 'kui')) { const v = Math.round((180 + 80 * Math.min(14, run.month || 1)) / 10) * 10; run.money += v; S.daySales += v; SFX.play('coin'); UI.toast(`打卡牆：有人看了照片特地來買花（+${money(v)}）`, 2600); yield wait(1.1); }
}
// 名冊上多一行：上過幾天班、最好幾顆星、教了什麼
function sfBookLine(run, id) { const n = sfN(run, id), b = ((run.staff || {}).best || {})[id] || 0, C = STAFF[id]; if (!n) return ((run.hr || {}).win || {})[id] ? '<p class="sf no">還沒來花店上過班</p>' : ''; return `<p class="sf">上過 ${n} 天班「${esc(C.job)}」${b ? `　<span class="rv-s">${'★'.repeat(b)}<i>${'★'.repeat(3 - b)}</i></span>` : ''}</p><p class="${n >= 3 ? 'gf' : 'gf no'}">${n >= 3 ? `教了你「${esc(C.perk[0])}」：${esc(C.perk[1])}` : `再來 ${3 - n} 次，教你「${esc(C.perk[0])}」`}</p>`; }
ACH.push(
  { id: 'sf1', name: '願賭服輸', desc: '搶輸你的店貓，來花店上了一天班', c: r => (r.stats.sfJobs || 0) >= 1, cans: 10 }, { id: 'sfstar', name: '本月最佳店員', desc: '跟店貓一起上班，拿到三顆星', c: r => (r.stats.sfStar3 || 0) >= 1, cans: 20 }, { id: 'sfperk', name: '出師了', desc: '同一隻店貓來上班三次，學會牠的本事', c: r => SF_IDS.some(k => sfPerk(r, k)), cans: 30 },
  { id: 'sfall', name: '貓手很夠', desc: '十隻店貓都來上過班', c: r => SF_IDS.every(k => sfN(r, k) > 0), cans: 120 }, { id: 'sf30', name: '每一隻都三顆星', desc: '十種活動都拿過三顆星', c: r => SF_IDS.every(k => (((r.staff || {}).best || {})[k] || 0) >= 3), cans: 200, title: '百貓店長' }, { id: 'sfmaster', name: '十八般武藝', desc: '十隻店貓的本事都學會了', c: r => SF_IDS.every(k => sfPerk(r, k)), cans: 300, title: '花貓總經理' },
);
// 搶贏的那一刻：說好了，來上班
{ const w = HomeRival.prototype.win; HomeRival.prototype.win = function (how) { const was = this.scored; w.call(this, how); if (!was && STAFF[this.id]) sfOf(this.hm.run).next = this.id; }; }
