// ================= 店貓交換上班 =================
// 五隻店長可以互換：帶到別的城市上班，每一種組合都有自己的一小段戲、自己的習慣，老家的客人也會跟著飛過來
// 二十種組合全部看過，《交換日記》就寫滿了。合拍的組合每天多賺一點；不合拍也不會少賺
const SW_HOME = { tokyo: '小梅', paris: '慕斯', ams: '歐拉', ny: '貝果', dubai: '椰棗' };
const swOf = run => run.sw || (run.sw = { at: {}, seen: {}, pend: {} });
const swAt = (run, city) => swOf(run).at[city] || city;
const swWhere = (run, cat) => TRIPS.find(c => swAt(run, c) === cat) || cat;
// 店裡的貓說 / 當地人說 / 貓再說 / 日記
const SW_TALK = {
  'paris@tokyo': [3, '……這裡的鞠躬，角度很美。', '牠一直在糾正我的坐姿！', '背挺直。對。現在你值得一朵花了。', '慕斯教源爺爺喝下午茶。源爺爺教牠安靜。兩個都學會了。'],
  'ams@tokyo': [2, '哇！桌子會自己跑耶！', '有一隻貓在回轉台上轉第八圈了。', '再一圈！再一圈就好！', '歐拉坐回轉台坐到頭暈，下來以後往反方向走。'],
  'ny@tokyo': [1, '太安靜了。我聽得到自己的鬍鬚。', '……可以請牠不要用垃圾話招呼客人嗎？', '嘿，老兄！——不，我是說，歡、歡迎光臨。', '貝果學會鞠躬了。可是牠鞠躬的時候會打拍子。'],
  'dubai@tokyo': [2, '這裡的茶，也要慢慢喝。我喜歡。', '牠跟源爺爺一起發呆，三個小時了。', '再發呆一下，花就開了。', '椰棗說：沙漠和茶室，都是用來聽風的。'],
  'tokyo@paris': [2, '大家都好高……我站在椅子上可以嗎？', '那隻招手的貓，我要買！', '我不是商品！可是……謝謝。', '小梅對每個客人鞠躬。客人也鞠躬。門口塞住了。'],
  'ams@paris': [1, '這個粉紅色圓圓的，可以吃嗎？', '牠吃掉了今天的展示品！', '……有一點點乾。', '歐拉以為馬卡龍塔是點心。現在塔矮了兩層。'],
  'ny@paris': [3, '巴黎，今晚換我來當主角。', '牠戴貝雷帽的樣子……太適合了。', '寶貝，這頂帽子遇到我，是帽子的福氣。', '貝果去走伸展台，全場站起來。慕斯在紐約打了一個噴嚏。'],
  'dubai@paris': [2, '好多鏡子。好多我。大家好。', '牠跟鏡子裡的自己打招呼，每一面都打。', '他們都很有禮貌，都有回我。', '椰棗在鏡廳交到了八個朋友。'],
  'tokyo@ams': [3, '這雙鞋……我可以整隻住進去耶！', '有一隻木鞋在走路！', '啊，被發現了。', '小梅躲在木鞋裡巡店，客人笑到把花買光。'],
  'paris@ams': [1, '腳踏車。到處都是腳踏車。我的毛！', '牠站在風車前面說，風太不禮貌了。', '這個風，跟我的瀏海有仇。', '慕斯的瀏海第一次往上。牠三天不照鏡子。'],
  'ny@ams': [2, '這城市連風都有節奏。嗒、嗒、嗒。', '牠跟著風車打拍子！', '這台大電扇，搖擺得不錯。', '貝果寫了一首歌，叫〈風車不加班〉。'],
  'dubai@ams': [2, '水！到處都是水！', '牠看運河看到哭了。', '你們知道這值多少駱駝嗎？', '椰棗裝了一瓶運河的水，說要帶回去給莎莎看。'],
  'tokyo@ny': [1, '那個……不好意思……借過……請問……', '牠排隊排了一個小時，結果那是地鐵的隊。', '我有搭到！風景很好！', '小梅不敢插隊，跟著人群走到了布魯克林。'],
  'paris@ny': [2, '這裡沒有人在看我。……怎麼會？', '嘿，灰色的！帥喔！', '哼。……再說一次？', '慕斯嘴上說紐約很吵，每天早上最早到窗邊。'],
  'ams@ny': [3, '比我家的風車還高！我要爬上去！', '有一隻橘貓在幫大家帶路！牠自己也不認得路！', '跟我來！往……往有香味的地方走！', '歐拉帶一群觀光客找花店，繞了六條街，全部人都變成朋友。'],
  'dubai@ny': [1, '大家為什麼要用跑的？花又不會跑。', '老兄，後面有四十個人在等。', '那正好，四十個人，一起喝茶。', '椰棗讓一整條第五大道坐下來喝茶。只有五分鐘。可是是真的。'],
  'tokyo@dubai': [2, '好、好、好亮！金色的！全部！', '牠幫每一塊磁磚擦了一遍。', '擦乾淨了！欸，風又把沙子吹進來了……', '小梅掃沙子掃了一整天。晚上牠用沙子畫了一個庭院。'],
  'paris@dubai': [3, '終於。一間配得上我的店。', '噴泉邊有一尊灰色的雕像——會動！', '別吵，我在被欣賞。', '慕斯在金色的噴泉邊趴了一下午。大家都以為是古董。'],
  'ams@dubai': [2, '這個金色的，也不能吃？都不能吃？', '椰棗樹上有一隻橘貓下不來！', '這個可以吃！這個可以——欸，好高。', '歐拉吃了四十顆椰棗。椰棗（貓）寫信來說：那是我的名字。'],
  'ny@dubai': [2, '月亮、噴泉、我。這是一首歌。', '牠跟駱駝比誰的眼神比較跩。', '平手。那隻駱駝是專業的。', '貝果和莎莎互瞪了十分鐘，然後一起去看星星。'],
};
const swStar = (run, city) => { const c = swAt(run, city); return c === city ? 0 : (SW_TALK[c + '@' + city] || [0])[0]; };
const swN = run => Object.keys(swOf(run).seen).length;
{
  const f0 = fsDay; fsDay = function (run, id, lv) { const v = f0(run, id, lv), s = v && swOf(run).seen[swAt(run, id) + '@' + id] ? swStar(run, id) : 0; return s ? Math.round(v * (1 + 0.06 * s) / 100) * 100 : v; };
  const s0 = fsSave; fsSave = function (run) { s0(run); try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d && d.run) { d.run.sw = run.sw; localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } } catch (e) { } };
  // 今天誰看店，就是誰
  for (const id of TRIPS) AL['b_' + id].pal = hm => AL[swAt(hm.run, id)].pal(hm);
  // 老家的客人也來了：一半當地人，一半跟著貓來的
  const c0 = FsZone.prototype.crowd; FsZone.prototype.crowd = function (on) {
    const cat = swAt(this.run, this.cid), D = FSH[this.cid]; if (!on || cat === this.cid) return c0.call(this, on); const g = D.guests, s = D.said, H = FSH[cat]; D.guests = g.flatMap((k, i) => (i < H.guests.length ? [H.guests[i], k] : [k])); D.said = s.map(L => [...L.slice(0, 2), ...SW_FAN[cat]]); try { return c0.call(this, on); } finally { D.guests = g; const said = D.said; D.said = s; this.said9 = said; }
  };
}
const SW_FAN = { tokyo: ['我從東京飛來看牠的！', '小梅，便當有吃嗎？', '牠在這裡也會鞠躬耶。'], paris: ['沒有慕斯，巴黎好無聊。', '牠的坐姿還是最美。', '親愛的，回家嗎？'], ams: ['歐拉！我帶乳酪來了！', '牠是不是又胖了？', '騎腳踏車騎了三天！'], ny: ['嘿貝果！你欠我一首歌！', '紐約少了你，好安靜。', '簽名！簽在帽子上！'], dubai: ['莎莎問你什麼時候回來。', '我帶了茶。你最愛的。', '慢慢來，不急著回家。'] };
// 每隻貓上班的習慣：隔一陣子就做一次
const SW_HABIT = {
  tokyo: (o, u) => { o.play = { n: 'sit', o: { cam: 0.9, smile: 1, eo: 1.1, ax: 9, ay: 12 + Math.sin(u * 9) * 2.6, az: 1.6, np: 1.05 }, psi: 1.2, k: 5 }; },                       // 招財貓的手
  paris: (o, u) => { o.play = { n: 'sit', o: { cam: -0.2, eo: 0.35, np: 1.25, hp: 0.35, tb: 0.9, smile: 0.4, look: Math.sin(u * 1.2) * 0.5 }, psi: 2.0, k: 2 }; },                // 抬下巴
  ams: (o, u) => { o.play = { n: 'belly', o: { cam: 0.7, smile: 1, eo: 1.1, look: Math.sin(u * 3) * 0.4 }, psi: 0.4, k: 3 }; },                                                   // 躺在地上打滾
  ny: (o, u) => { o.play = { n: 'sit', o: { cam: 0.5, eo: 0.25, np: 0.9 + Math.abs(Math.sin(u * 5)) * 0.25, hp: Math.sin(u * 5) * 0.18, tb: 0.5 + Math.sin(u * 10) * 0.45 }, psi: 2.3 + Math.sin(u * 2.5) * 0.2, k: 7 }; },   // 打拍子
  dubai: (o, u) => { o.play = { n: 'loaf', o: { cam: 0.4, eo: 0.03, hp: -0.2 + Math.sin(u * 1.4) * 0.05, tb: 0.15 }, psi: 2.2, k: 1.6 }; },                                       // 打瞌睡
};
{
  const u0 = FsZone.prototype.update; FsZone.prototype.update = function (dt) { u0.call(this, dt); const p = this.pal; if (!p || p.off || this.ph !== 'play' || this.biz || this.rx || this.ev9 || p.bub || p.P.length || p.J || !p.home) return; const cat = swAt(this.run, this.cid), t = (this.t + 3) % 13; if (t > 8.4) { SW_HABIT[cat](p.oc, t - 8.4); if (cat === 'ny' && Math.floor(t * 2) !== this.nb9) { this.nb9 = Math.floor(t * 2); this.fx.text(p.oc.x + rnd(-5, 5), p.oc.y - 16, pick(['♪', '♫']), '#ffe27a', 0.9, 0.5); } else if (cat === 'dubai' && Math.floor(t) !== this.nb9) { this.nb9 = Math.floor(t); this.fx.text(p.oc.x + 5, p.oc.y - 12, 'z', '#ffffff', 1.0, 0.5); } else if (cat === 'tokyo' && Math.floor(t * 1.4) !== this.nb9) { this.nb9 = Math.floor(t * 1.4); SFX.tone(1320, 0.05, { vol: 0.02 }); } } };
}
// 每種組合各演一小段：繞圈圈、鞠躬、擺姿勢、打瞌睡、帶頭亂跑、打拍子、躺平、東看西看
const SW_GAG = { 'paris@tokyo': 'pose', 'ams@tokyo': 'spin', 'ny@tokyo': 'bow', 'dubai@tokyo': 'nap', 'tokyo@paris': 'bow', 'ams@paris': 'flop', 'ny@paris': 'pose', 'dubai@paris': 'peek', 'tokyo@ams': 'spin', 'paris@ams': 'peek', 'ny@ams': 'beat', 'dubai@ams': 'peek', 'tokyo@ny': 'run', 'paris@ny': 'pose', 'ams@ny': 'run', 'dubai@ny': 'nap', 'tokyo@dubai': 'run', 'paris@dubai': 'pose', 'ams@dubai': 'flop', 'ny@dubai': 'beat' };
function* swGag(hm, p, n, kind) {
  const o = p.oc, X = o.x / TS, Z = o.y / TS, tick = (u, w, s, c) => { const k = Math.floor(u / w); if (k !== hm.gk9) { hm.gk9 = k; hm.fx.text(o.x + rnd(-6, 6), o.y - 16, s, c, 0.9, 0.4); } }; hm.gk9 = -1;
  if (kind === 'spin' || kind === 'run') { const P = kind === 'spin' ? [0, 1].flatMap(() => [0, 1, 2, 3, 4, 5].map(i => [X - 0.9 + Math.cos(i * TAU / 6) * 0.9, Z + Math.sin(i * TAU / 6) * 0.42])) : [[X - 2.2, Z + 0.1], [X + 0.9, Z + 0.25], [X - 1.4, Z + 0.35], [X, Z]]; p.go([...P, [X, Z]], kind === 'spin' ? 58 : 74); let u = 0; while (p.P.length && u < 4) { const dt = yield; u += dt; if (n) n.psi = Math.atan2(o.y - n.y, o.x - n.x); tick(u, 0.45, kind === 'spin' ? '喵～' : '！', '#ffe27a'); } o.play = { n: 'sit', o: { cam: 0.7, smile: 1, eo: kind === 'spin' ? 0.4 : 1.2, hp: 0 }, psi: 1.0, k: 3 }; for (u = 0; u < 0.7;) { const dt = yield; u += dt; if (kind === 'spin') o.play.o.look = Math.sin(u * 12) * 0.6; } return; }
  for (let u = 0; u < 2.7;) {
    const dt = yield; u += dt; hm.fl9 = Math.max(0, (hm.fl9 || 0) - dt * 4); if (kind === 'bow') { const b = Math.pow(Math.max(0, Math.sin(u * 4.2)), 0.7); o.play = { n: 'sit', o: { cam: 0.6, smile: 0.8, eo: 1 - b * 0.9, np: 1.0 - b * 0.55, hp: -b * 0.5 }, psi: 0.7, k: 9 }; if (n && b > 0.9 && n.act === null) n.do('smile', 'nod', 0.9); }
    else if (kind === 'pose') { const i = Math.floor(u / 0.9); o.play = [{ n: 'sit', o: { cam: 0.5, np: 1.3, hp: 0.4, eo: 0.4, tb: 1 }, psi: 0.5, k: 6 }, { n: 'stand', o: { cam: 0.8, eo: 0.6, tb: 1, np: 1.15, smile: 0.6 }, psi: 0.25, k: 6 }, { n: 'loaf', o: { cam: 0.9, eo: 0.5, smile: 0.8, tb: 0.8 }, psi: 0.9, k: 6 }][Math.min(2, i)]; if (i !== hm.gk9) { hm.gk9 = i; hm.fl9 = 0.4; SFX.noise(0.08, { vol: 0.1, freq: 4200 }); } }
    else if (kind === 'nap') { o.play = { n: 'loaf', o: { cam: 0.5, eo: 0.03, hp: -0.25 + Math.sin(u * 1.6) * 0.05 }, psi: 0.6, k: 2 }; tick(u, 0.7, 'z', '#ffffff'); if (n && u > 0.8 && !n.act) n.do('calm', 'droop', 2); }
    else if (kind === 'beat') { SW_HABIT.ny(o, u); o.play.psi = 0.7 + Math.sin(u * 2.5) * 0.2; tick(u, 0.42, pick(['♪', '♫']), '#ffe27a'); if (u % 0.42 < 0.03) SFX.tone([262, 311, 349, 392][Math.floor(u / 0.42) % 4], 0.12, { vol: 0.05, type: 'triangle' }); }
    else if (kind === 'flop') { o.play = u < 0.4 ? { n: 'sit', o: { cam: 0.6, mo: 1 }, psi: 0.6, k: 4 } : { n: 'belly', o: { cam: 0.8, smile: 0.6, eo: 0.5 + 0.4 * Math.sin(u * 3), fat: 1.15 }, psi: 0.35, k: 4 }; }
    else { const s = Math.sin(u * 2.6); o.play = { n: 'sit', o: { cam: 0.2, look: s, lookup: 0.3 + 0.3 * Math.cos(u * 2.1), eo: 1.35, np: 1.1 }, psi: s > 0 ? 0.5 : 2.5, k: 3 }; tick(u, 0.9, '！', '#a8f0ff'); }
  }
  hm.fl9 = 0;
}
// ---------- 換班的短片：舊店長跳進紙箱飛走，新店長從天上掉下來 ----------
FsZone.prototype.shift9 = function* (from) {
  const id = this.cid, run = this.run, D = FSH[id], c = this.cat, A = swOf(run), cat = swAt(run, id), hm = this, key = cat + '@' + id, T = SW_TALK[key], bx = 6.6, bz = 5.75; delete A.pend[id]; this.film(true); D.place(this); this.crowd(false); this.pal.home = () => { }; this.shotAt(6.35, 3.5, 1.06, 3.45, 1.3); this.cmY = 0.2; c.x = 4.7 * TS; c.y = 5.9 * TS; c.play = { n: 'sit', o: { look: 0.6, eo: 1.1 }, psi: 0.7, k: 1.5 };
  const B = this.bx9 = { x: bx, y: 6.5, z: bz, w: 1, who: null }, fall = function* () { for (let u = 0; u < 0.95;) { u += yield; B.y = 6.5 * Math.pow(Math.max(0, 1 - u / 0.95), 1.6); } B.y = 0; B.w = 0; SFX.play('land'); SFX.play('knock'); vibrate(40); for (let i = 0; i < 12; i++) hm.smk.push({ x: bx + rnd(-1.1, 1.1), y: rnd(0.05, 0.3), z: bz + rnd(-0.2, 0.5), t: -rnd(0, 0.12), s: rnd(0.4, 0.8) }); }, rise = function* () { B.w = 1; SFX.noise(0.9, { vol: 0.09, freq: 600 }); for (let u = 0; u < 1.0;) { u += yield; B.y = 6.8 * Math.pow(u / 1.0, 1.8); } };
  if (from) { // 看著舊店長出發
    const p = this.pal, o = p.oc; p.off = 1; yield* fall(); p.off = 0; this.pal = AL[from].pal(this); const q = this.pal; q.home = () => { }; q.off = 0; q.put(7.9, 6.3, 0, 'left'); yield* this.hold(0.3); q.say({ tokyo: '那我出門了！會寄明信片！', paris: '別太想我。……想一點可以。', ams: '出國啦！！', ny: '這條街就交給你了。', dubai: '路很遠，慢慢飛。' }[from], 1.8); yield* this.hold(1.5); yield* q.leap(bx + 0.1, bz, 0.3); B.who = q; q.oc.top = true; q.oc.play = { n: 'sit', o: { cam: 0.7, smile: 0.8 }, psi: 1.0, k: 2 }; yield* this.hold(0.4); yield* rise(); B.who = null; q.off = 1; this.pal = AL[cat].pal(this); this.pal.home = () => { }; void o; yield* this.hold(0.25);
  }
  const p = this.pal; p.off = 0; p.put(bx + 0.1, bz, 6.8, 'left'); B.who = p; p.oc.play = { n: 'sit', o: { cam: 0.4, eo: 1.4, el: -0.3, er: -0.3 }, psi: 1.0, k: 6 }; yield* fall(); CATV.say('trill', { vol: 0.5 }); yield* this.hold(0.5); B.who = null; p.oc.play = { n: 'sit', o: { cam: 0.6, smile: 0.6 }, psi: 1.8, k: 2 };
  if (cat === id) { p.say({ tokyo: '我回來了！家裡的味道！', paris: '還是自己的鏡子最準。', ams: '我回來啦！有沒有留乳酪？', ny: '老地方。老樣子。讚。', dubai: '回家了。先睡一下。' }[id], 2.0); yield* this.hold(1.9); }
  else if (T) {
    const f = !A.seen[key]; p.say(T[1], 2.1); yield* this.hold(1.9); yield* p.leap(6.35, 6.75, 0); p.oc.play = { n: 'sit', o: { cam: 0.7, smile: 0.7 }, psi: 0.9, k: 2 }; const n = this.man(D.guests[tdHash(key) % D.guests.length], D.W + 2, 5.6, { rest: ['smile', 'idle'], speed: 46 }); n.ev = 1; n.script = (function* () { yield* n.walkTo(8.15, 5.45, 1); n.moving = false; n.psi = 2.3; for (; ;) yield; })(); let w = 0; yield* rise(); B.gone = 1; while (n.psi === undefined && w < 4) w += yield; n.talk(T[2], 2.4); n.do(['laugh', 'happy', 'shock'][T[0] % 3], ['cheeks', 'cheer', 'mouth'][T[0] % 3], 2.6); yield* this.hold(2.3);
    p.say(T[3], 2.4); yield* swGag(this, p, n, SW_GAG[key]); p.oc.play = { n: 'sit', o: { cam: 0.8, smile: 1 }, psi: 0.9, k: 2 }; n.do('laugh', 'clap', 3); this.conf = Array.from({ length: 16 * T[0] }, () => ({ x: rnd(3, 9), y: rnd(2.6, 5), z: rnd(4.6, 7), t: -rnd(0, 0.4), c: pick(D.conf), s: rnd(0.7, 1.3) })); if (f) { A.seen[key] = 1; run.cans += 5 + T[0] * 3; }
    SFX.play('chime'); this.diary = { t: 0, cat, id, T, f, n: swN(run) }; let ok = 0; this.cine2(false); UI.setAction('好'); this.wantBtn = () => { ok = 1; }; while (!ok) { this.diary.t += yield; } this.wantBtn = null; UI.setAction(null); SFX.play('ui'); this.diary = null;
  }
  if (!B.gone) { yield* p.leap(7.9, 6.4, 0); yield* rise(); } this.bx9 = null; this.cmY = undefined; this.folk = this.folk.filter(n => !n.ev); fsSave(run); checkAchievements(run); D.place(this); this.wide();
};
{
  const d0 = fsDraw; fsDraw = function (hm, F, L, D) { d0(hm, F, L, D); const B = hm.bx9; if (B && !B.gone) { if (B.who) { B.who.oc.x = (B.x + 0.1) * TS; B.who.oc.y = B.z * TS; B.who.oc.h = B.y + 0.34; B.who.oc.top = true; } rtBox(F, B.x, B.y, B.z, 0, hm.t, { wing: B.w, ml: [0.24, 0.21, 0.2] }); shadowAt(F, B.x * TS, B.z * TS, 1.7, 1.1, clamp(1 - B.y * 0.12, 0.15, 1)); } };
  const o0 = rtOver; rtOver = function (hm, g, W, H) {
    o0(hm, g, W, H); const C = hm.diary; if (!C) return; const k = smooth(clamp(C.t / 0.3, 0, 1)), w = Math.min(340, W - 40), h = 232, wd = W > H; g.save(); g.translate(wd ? W * 0.27 : W / 2, H * (wd ? 0.45 : 0.27) - (1 - k) * 60); g.rotate(0.02); g.globalAlpha = k; g.shadowColor = 'rgba(20,10,30,0.5)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = '#fffaf0'; CM.rr(g, -w / 2, -h / 2, w, h, 6); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(120,160,210,0.5)'; g.lineWidth = 1; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-w / 2 + 34, -30 + i * 23); g.lineTo(w / 2 - 14, -30 + i * 23); g.stroke(); } g.strokeStyle = 'rgba(230,110,130,0.7)'; g.beginPath(); g.moveTo(-w / 2 + 28, -h / 2); g.lineTo(-w / 2 + 28, h / 2); g.stroke(); g.fillStyle = 'rgba(60,40,60,0.25)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-w / 2 + 13, -h / 2 + 26 + i * 36, 5, 0, 7); g.fill(); }
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.drawImage(swHead(C.cat, 'happy'), -w / 2 + 34, -h / 2 + 6, 62, 62); g.fillStyle = '#4a2c3a'; g.font = `900 19px ${BOLD_FONT}`; g.fillText(`${SW_HOME[C.cat]}在${FSH[C.id].city}上班`, -w / 2 + 102, -h / 2 + 28); g.font = `900 13px ${BOLD_FONT}`; g.fillStyle = '#c8485a'; g.fillText('合拍 ' + '★'.repeat(C.T[0]) + '☆'.repeat(3 - C.T[0]) + `　每天多賺 ${C.T[0] * 6}%`, -w / 2 + 102, -h / 2 + 52); g.fillStyle = '#4a3a5a'; g.font = `700 15px ${BOLD_FONT}`; let s = C.T[4], y = -18; while (s) { let i = 1; while (i < s.length && g.measureText(s.slice(0, i + 1)).width < w - 62) i++; while (i < s.length && '，。！？、'.includes(s[i])) i++; g.fillText(s.slice(0, i), -w / 2 + 38, y); s = s.slice(i); y += 23; } g.textAlign = 'right'; g.font = `900 12px ${BOLD_FONT}`; g.fillStyle = '#a08a9a'; g.fillText(`交換日記 ${C.n}／20${C.f ? `　罐罐 +${5 + C.T[0] * 3}` : ''}`, w / 2 - 14, h / 2 - 14); g.restore();
  };
}
// ---------- 店裡的「換班」按鈕 ----------
{
  const u0 = fsUI.draw; fsUI.draw = function (hm) { u0.call(this, hm); const el = this.el, run = hm.run; if (rtShops(run).length < 2) return; const cat = swAt(run, hm.cid), b = document.createElement('button'); b.type = 'button'; b.className = 'sw-btn'; b.dataset.k = 'cat'; b.innerHTML = `<img src="${swFace(cat)}" alt=""><span><small>店長</small>${SW_HOME[cat]}</span>`; b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => { SFX.init(); SFX.resume(); SFX.play('ui'); hm.pick = 'cat'; }); el.querySelector('.fs-board').insertAdjacentElement('afterend', b); };
}
// 店長的大頭：第一次用到才做
function swHead(id, mood) { const k = 'swh' + id + mood; if (TEX[k]) return TEX[k]; const p = AL[id].pal({ cat: { x: 0, y: 0 }, folk: [] }), r = RV[id]; RV[id] = { gear: p.gear || {} }; try { TEX[k] = rvFace(id, mood); } finally { if (r) RV[id] = r; else delete RV[id]; } return TEX[k]; }
const swFace = id => { const k = 'swf' + id; if (!TEX[k]) { const c = makeCanvas(140, 140); c.getContext('2d').drawImage(swHead(id, 'open'), 0, 0, 140, 140); TEX[k] = { url: c.toDataURL() }; } return TEX[k].url; };
FsZone.prototype.swap9 = function* () {
  const run = this.run, A = swOf(run), id = this.cid, me = swAt(run, id), L = rtShops(run).map(c => swAt(run, c)).filter(k => k !== me); let got = null;
  UI.modal(`<h2>今天誰來看店？</h2><p class="sw-p">換過來的貓會帶老家的客人一起來。</p><div class="sw-g">${L.map(k => { const key = k + '@' + id, s = k === id ? 0 : A.seen[key] ? SW_TALK[key][0] : -1; return `<button type="button" data-c="${k}"><img src="${swFace(k)}" alt=""><b>${SW_HOME[k]}</b><small>${swWhere(run, k) === k ? `${FSH[k].city}` : `在${FSH[swWhere(run, k)].city}上班`}</small><i>${s < 0 ? '沒試過' : s ? '★'.repeat(s) : '老家'}</i></button>`; }).join('')}</div>`, [{ label: '不換了', onClick: () => { got = 'no'; } }], { pause: true, cls: 'small sw' });
  document.querySelectorAll('.sw-g [data-c]').forEach(b => b.addEventListener('click', () => { got = b.dataset.c; SFX.play('ui'); UI.closeModal ? UI.closeModal() : 0; const q = document.querySelector('.card.sw .btns .btn'); if (q) q.click(); got = b.dataset.c; })); while (!got) yield; if (got === 'no') return; const other = swWhere(run, got), was = me; A.at[id] = got; A.at[other] = was; for (const c of [id, other]) if (A.at[c] === c) delete A.at[c]; A.pend[other] = 1; run.stats.swap = (run.stats.swap || 0) + 1; yield* this.shift9(was);
};
