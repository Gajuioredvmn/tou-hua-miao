// ================= 賞花會：十家都去過以後 =================
// 一枝春的花開了，他把九個學生（和他們的貓）都找來。每一個樹墩上都坐著人——只剩第十一個，是留給你的。
//   ・今晚不偷花：一個一個走過去蹭一下，也可以跟每一隻店貓碰碰鼻子
//   ・坐上第十一個樹墩：美玲會從樓梯跑上來找你……然後，大家一起拍一張照片
//   ・隔天早上，那張照片會出現在花店裡
const PTY = {
  // 誰坐哪一個樹墩、身體朝哪邊（0 右邊、π/2 鏡頭）、他的貓坐在哪裡
  at: { lin: [8, 0.95, 2.04, 4.36], liu: [0, 0.9, 1.72, 5.78], gui: [1, 0.8, 1.9, 7.34], ji: [2, 0.72, 3.0, 8.56], kui: [3, 2.3, 5.36, 9.0], kevin: [4, 2.35, 7.0, 9.3], bai: [5, 2.3, 7.36, 8.06], peony: [6, 2.25, 7.36, 5.92], rose: [7, 2.15, 6.92, 4.3], saint: [-1, 2.1, 6.46, 5.42] },
  rest: { ji: ['happy', 'p_eat'], rose: ['calm', 'p_cross'], kui: ['happy', 'sofayay'], liu: ['calm', 'hearsit'], gui: ['smile', 'hearsit'], kevin: ['calm', 'p_phone'], bai: ['calm', 'hearsit'], lin: ['smile', 'hearsit'], peony: ['smile', 'hearsit'], saint: ['tender', 'hearsit'] },
  hi: {
    ji: ['小老大！來來來，雞排分你一口！', 'laugh', 'petsit'], rose: ['……褲子是新的。（她沒有把腳移開）', 'shy', 'p_cross'], kui: ['本來想開直播的！……算了，今天只給我自己看。', 'love', 'sofayay'], liu: ['……腳步聲，輕了。', 'smile', 'petsit'], gui: ['哎唷，還有我家桂花的味道！', 'laugh', 'petsit'],
    kevin: ['VIP 一位，已到場。……歡迎。', 'smile', 'petsit'], bai: ['洗腳了嗎？……沒關係。今天，沒有地板。', 'tender', 'petsit'], lin: ['喔，是你啊。這個毛，我摸得出來。', 'tender', 'petsit'], peony: ['過來。……讓我不用鏡子，好好看你一次。', 'moved', 'petsit'], saint: ['十個都坐滿了。……剩下那個，你知道是誰的。', 'smile', 'petsit'],
  },
  nose: { ji: '喵！（雞排的皮是我的。先說好）', rose: '（……坐遠一點。……也不用那麼遠）', kui: '喵～（幫我看一下，這個角度可以嗎）', liu: '（噓。他在聽花瓣掉下來的聲音）', gui: '喵嗚（粥很好喝。碗底給你舔）', kevin: '（今天沒有打卡。這是……放假嗎？）', bai: '（他帶了十一張濕紙巾。有一張是你的）', lin: '喵～～（我等一下要唱歌，你不要走）', peony: '（那個舊紙箱，我也帶來了。別說出去）' },
  chat: [['ji', '老師！我排了一個小時，雞排！十一份！'], ['rose', '……誰把雞排放在我旁邊的。'], ['gui', '這個風喔，一吹，整棵樹都是甜的。'], ['liu', '……落了。三瓣。'], ['bai', '地上的花瓣……不掃。今天不掃。'], ['kevin', '出席率，百分之百。歷史新高。'], ['lin', '穿粉紅色的那位，是誰啊？……喔，是樹。'], ['kui', '完了，這裡沒有訊號……太好了！'], ['peony', '這裡沒有鏡子。……難怪，大家看起來都年輕。'], ['rose', '……分我一塊。有皮的那邊。'], ['ji', '哈哈哈！妳看吧！'], ['saint', '……花，要有人看，才開得久。']],
  mat: { x: 3.66, z: 7.16 }, mei: { x: 4.26, z: 5.5 },
};
PROP_S.sfeast = (PROP_S.sfeast || 0.1) * 0.86;
// 今晚是不是賞花會：1 收到邀請了、2 去過了（以後偶爾還會再辦）
function partyOn(run) { const A = run && run.ms; if (!A || msN(run) < 10 || A.gift) return false; if (A.pty === undefined) A.pty = 1; const N = run.nightIdx || 1; return A.pty === 1 || (A.pty === 2 && (A.ptNt === N || N % 4 === 1)); }
{ const t0 = msTonight; msTonight = function (run) { if (partyOn(run)) { const A = msOf(run), N = run.nightIdx || 1; A.tn = { n: N, id: 'saint' }; return 'saint'; } return t0(run); }; }
// 坐著也能做的動作：上半身照站著的那一套
{ const F = { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }; for (const k of ['cross', 'wave', 'clap', 'cheer', 'eat', 'phone', 'chin', 'raise', 'talk', 'mouth']) if (GEST[k]) { GEST['p_' + k] = (t, ...a) => Object.assign({}, GEST[k](t, ...a), { feet: F }); HAND_OF['p_' + k] = HAND_OF[k]; } }

class PtyGuest extends HomeFolk {
  constructor(hm, id) {
    const [i, A] = PTY.at[id], s = i < 0 ? [SGE.sage.x, SGE.sage.z] : SGE.stumps[i]; super(hm, 'm_' + id, 'm_' + id, { x: (s[0] + Math.cos(A) * 0.68) * TS, y: (s[1] + 0.44) * TS, dir: 'down', speed: 14, range: 3, half: 0.4 }); this.id = id; this.s = s; this.A = this.fa = this.ang = A; this.blind = true; this.deaf = 1e9; this.act = null; this.robbed = 1; this.met = 0; this.cam = 0; this.bk = ((i * 7 + 9) * 0.37 % 1) * 4; if (id === 'liu') this.shut = 0.02;
    this.at = { x: s[0], z: s[1] + 0.12, fx: s[0] + Math.cos(A) * 0.68, fz: s[1] + 0.44, eye: 1.45, ez: s[1], h: 0.42, sit: 0.364, ang: A, fz2: s[1] + 0.42 }; this.sitK = 1; this.wantSit = true; this.seat();
  }
  seat() { this.at.x = this.s[0] + Math.cos(this.fa) * 0.2; }
  hearHome() { } goSee() { } spot() { } leaveSeat() { }
  do(m, g, t = 2) { this.act = { m, g, t }; return this; }
  update(dt, hm) {
    super.update(dt, hm); this.blind = true; const w = this.cam ? Math.PI / 2 + (this.s[0] < 4.4 ? -0.16 : 0.16) : this.A; this.fa += clamp(w - this.fa, -dt * 2.2, dt * 2.2); this.seat(); const q = this.see || hm.cat, a = Math.atan2((q.y / TS - 0.2) - this.s[1], q.x / TS - this.s[0]), u = this.t % (3.6 + this.bk), e = u < 0.16 ? Math.sin(u / 0.16 * Math.PI) : 0;
    const L = this.cam ? Math.PI / 2 : this.fa + clamp(wrapA(a - this.fa), -0.95, 0.95); this.lk = this.lk === undefined ? L : this.lk + clamp(L - this.lk, -dt * 3, dt * 3); this.film = { psi: this.fa, look: this.lk, lookY: this.cam ? 0 : -0.12, up: 0, k: 1, eo: this.shut || (e > 0.08 ? Math.max(0.02, 1 - e) : undefined) };
  }
  *life() { const R = PTY.rest[this.id]; for (;;) { const dt = yield, q = this.act; if (q && (q.t -= dt) > 0) this.feel(q.m, q.g); else { this.act = null; this.feel(R[0], R[1]); } } }
}
// 美玲：從樓梯跑上來
class PtyMei extends HomeFolk {
  constructor(hm) { super(hm, 'meiling', 'wang', { x: 2.85 * TS, y: (SGE.L + 1.1) * TS, dir: 'up', speed: 24, range: 3, half: 0.4 }); this.blind = true; this.deaf = 1e9; this.hidden = true; this.robbed = 1; this.act = null; }
  hearHome() { } goSee() { } spot() { }
  do(m, g, t = 2) { this.act = { m, g, t }; return this; }
  update(dt, hm) { super.update(dt, hm); this.blind = true; const F = this.face; if (F) { this.fa = this.fa === undefined ? this.ang : this.fa; this.fa += clamp(wrapA(F.psi - this.fa), -dt * 3.4, dt * 3.4); this.film = { psi: this.fa, look: this.fa + clamp(wrapA(F.look - this.fa), -0.9, 0.9), lookY: F.y || 0, up: 0, k: 1 }; } else { this.film = null; this.fa = this.ang; } }
  *life() { for (;;) { const dt = yield, q = this.act; if (q && (q.t -= dt) > 0) this.feel(q.m, q.g); else { this.act = null; this.feel('smile', 'idle'); } } }
  *stroll(pts, sp) { this.face = null; for (const [x, z] of pts) yield* this.walkTo(x, z, sp); }
}

function partyInit(hm) {
  hm.gs = {}; hm.pals = []; hm.hiN = 0; hm.chN = 0; hm.chT = 3.2; for (const id of MS_IDS) { const g = new PtyGuest(hm, id); hm.gs[id] = g; hm.folk.push(g); const [, , x, z] = PTY.at[id], P = id === 'saint' ? hm.pal : new MsPal(hm, id); P.put(x, z, 0, x < 4.4 ? 'right' : 'left'); P.t = Math.random() * 20; if (P !== hm.pal) hm.pals.push(P); }
  hm.sai = hm.gs.saint;
}
function partyStart(hm) {
  if (typeof CGW !== 'undefined') { CGW.coatMax = 14; CGW.coatS = 512; } hm.lv0 = C3LV; C3LV = Math.min(C3LV, 1);   // 十一隻貓同時在場：毛色的貼圖要全部留得住，不然每一格都在重畫
  hm.pt = 1; hm.bloom = 1; hm.spDone = 1; hm.sw = [1, 0, 0, 0]; hm.leaf = Array.from({ length: 40 }, () => ({ k: 'p', x: SGE.tree.x + (Math.random() - 0.5) * 5, y: Math.random() * 2.2 + 0.05, z: SGE.tree.z + Math.random() * 4.4, vx: -0.2 + Math.random() * 0.5, vy: -0.45, r: Math.random() * 6, t: Math.random() * 9, c: Math.floor(Math.random() * 3) }));
}
function partyTick(hm, dt) {
  for (const P of hm.pals) P.update(dt); if (hm.flash > 0) hm.flash -= dt; if (hm.tr || hm.card) return;
  if ((hm.chT -= dt) < 0) { const [id, s] = PTY.chat[hm.chN++ % PTY.chat.length]; hm.chT = 4.6; const g = hm.gs[id]; if (!g.act) { g.talk(s, 3.0); g.do(/哈哈|太好了/.test(s) ? 'laugh' : 'smile', PTY.rest[id][1] === 'p_eat' ? 'p_wave' : PTY.rest[id][1], 2.4); } }
}
const partySpots = hm => [...(hm.ptDone ? [] : [{ kind: 'psit', label: '坐下', x: SGE.cat.x, z: SGE.cat.z + 0.1, h: 0, r: 1.0, mk: 0.85 }]), ...MS_IDS.filter(k => !hm.gs[k].met).map(k => ({ kind: 'hi', label: '蹭一下', id: k, x: hm.gs[k].at.fx, z: hm.gs[k].at.fz + 0.2, h: 0, r: 0.95, mk: 1.9 })), ...hm.pals.filter(P => !P.met && hm.gs[P.id].met).map(P => ({ kind: 'nz', label: `問${P.name}`, P, x: P.X, z: P.Z, h: 0, r: 0.72, mk: 0.95 }))];
function partyUse(hm, k, o) {
  if (k === 'psit') { hm.tr = { k: 'psit0', g: null, tick(h, dt) { if (!this.g) { this.g = spHop(h, SGE.cat.x, SGE.cat.z, SGE.cat.h); this.g.next(); } if (this.g.next(dt).done) h.tr = new PartyFilm(h); } }; }
  if (k === 'hi') hm.tr = new PartyRub(hm, hm.gs[o.id]);
  if (k === 'nz') { const P = o.P; P.met = 1; P.say(PTY.nose[P.id], 3.4); P.mood('heart', 1.4); hm.cat.dir = P.X < hm.cat.x / TS ? 'left' : 'right'; CATV.say('mew', { vol: 0.5 }); }
}
// ---------- 蹭一下 ----------
class PartyRub {
  constructor(hm, n) { this.k = 'rub'; this.n = n; const X = hm.cat.x / TS, a = n.at; this.s = X < a.fx ? -1 : 1; this.x = a.fx + this.s * 0.42; this.z = a.fz + 0.2; this.g = this.run(hm); this.g.next(); }
  tick(hm, dt) { hm.focus = { x: clamp(this.n.s[0], 2.2, 6.6), z: this.n.s[1] + (R3.W > R3.H ? 0.3 : 0.9), zoom: R3.W > R3.H ? 0.95 : 0.84 }; hm.cat.inv = 1; if (this.g.next(dt).done) { hm.focus = null; hm.tr = null; hm.cat.play = null; } }
  *run(hm) {
    const c = hm.cat, n = this.n, [s, m, g] = PTY.hi[n.id]; if (c.top) yield* spHop(hm, this.x, this.z, 0); else yield* spRun(hm, [[this.x, this.z]], 34, false); n.met = 1; hm.hiN++; c.dir = this.s < 0 ? 'right' : 'left'; const psi = this.s < 0 ? 0.3 : Math.PI - 0.3; let t = 0, a = 0; CATV.purrOnce(0.7, 3); n.do(m, g, 4.2); n.talk(s, 3.4);
    yield* spHold(3.6, dt => { t += dt; c.t += dt; c.play = { n: 'rub', o: { hr: 0.42 + Math.sin(t * 3) * 0.14, tb: 1.4 + Math.sin(t * 2) * 0.1 }, psi, k: 1.6 }; if (t > 0.9 && !a) { a = 1; hm.fx.hearts(n.x, n.y - 12, 4); SFX.play('heart'); hm.fx.text(c.x, c.y + 6, `${hm.hiN}/10`, '#ffe9f2', 1.2, 0.1); const P = n.id === 'saint' ? hm.pal : hm.pals.find(q => q.id === n.id); if (P) P.mood('note', 1.4); } });
    if (hm.hiN === 10) { UI.toast(hm.ptDone ? '十個人，都蹭過了' : '十個人都蹭過了。……你的位子，還空著', 3200); hm.run.stats.ptHi = 1; }
  }
}
// ---------- 坐上第十一個樹墩 ----------
class PartyFilm {
  constructor(hm) { this.k = 'film'; this.hm = hm; this.skip = 0; this.cnt = 0; this.fn = t => { if (t === 'down' || t === 'tap' || t === 'key') this.skip = 1; return true; }; Input.release(); Input.game = this.fn; this.fc = this.V(4.4, 5.9, 0.96, 4.6, 1.3); this.g = this.film(hm); this.g.next(); }
  V(x, z, zm, zw, zmw) { return R3.W > R3.H ? { x, z: zw === undefined ? z : zw, zoom: zmw || 1 } : { x, z, zoom: zm }; }
  tick(hm, dt) {
    const c = hm.cat; hm.focus = this.fc; c.inv = 1; if (!Input.game && !hm.card) Input.game = this.fn; if (!this.up) { c.x = SGE.cat.x * TS; c.y = SGE.cat.z * TS; c.h = SGE.cat.h; c.top = true; c.moving = c.running = false; c.t += dt; const m = this.see, d = m ? clamp((m.x - c.x) / TS / 2.4, -1, 1) : 0; c.play = { n: 'sit', o: Object.assign({ cam: this.shoot ? 0.95 : 0.5, look: d, lookup: 0.3, np: 1.06, eo: 1.04, smile: 0.6, ty: 0.7, tb: 0.5 }, this.cq || {}), psi: this.shoot ? 1.3 : 0.7, k: 1.4 }; }
    if (this.g.next(dt).done) { if (Input.game === this.fn) Input.game = null; Input.release(); hm.focus = null; hm.tr = null; c.play = null; }
  }
  *hold(t, f) { let u = 0; this.skip = 0; while (u < t) { const dt = yield; u += dt; if (f) f(dt, u); if (this.skip && u > 0.35) { this.skip = 0; return; } } }
  *say(p, s, m, g, t = 1.9) { this.see = p; if (p.peekSay) p.peekSay = null; p.talk(s, t + 0.35); p.do(m, g, t + 0.6); yield* this.hold(t); }
  *film(hm) {
    const G = hm.gs, c = hm.cat, all = MS_IDS.map(k => G[k]), V = (...a) => { this.fc = this.V(...a); }, W = this, first = msOf(hm.run).pty === 1; yield* this.hold(0.6); for (const g of all) g.see = c;
    yield* this.say(G.saint, '……都坐滿了。', 'smile', 'hearsit', 1.9); yield* this.say(G.saint, '五十年，第一次。', 'tender', 'hearsit', 1.9);
    // 美玲
    const M = hm.mei = new PtyMei(hm); hm.folk.push(M); this.see = M; SFX.play('step'); M.talk('等、等一下——！花喵——！', 2.2); M.peekSay && (M.hidden = false); for (const g of all) g.see = M; V(2.7, 10.0, 0.9, 8.6, 1.15); let on = 0; M.script = (function* () { yield* M.stroll([[2.85, 11.6], [2.9, 10.15]], 1.9); M.ang = -Math.PI / 2 + 0.3; M.face = { psi: 0.3, look: -0.5 }; on = 1; yield* M.life(); })(); M.script.next(); while (!on) { yield; }
    yield* this.say(M, '你半夜跑這麼高，要去哪裡……', 'worry', 'hips', 1.9); M.face = { psi: 0.9, look: -0.4 }; yield* this.say(M, '……咦？', 'shock', 'mouth', 1.0); V(4.4, 7.2, 1.7, 5.8, 1.42); yield* this.hold(0.9); M.face = { psi: 0.8, look: 0.2 }; yield* this.say(M, '前、前輩們？！全部都在？！', 'shock', 'mouth', 2.0); yield* this.say(M, '對不起！！我們家花喵是不是又……', 'worry', 'bow', 2.0);
    V(3.2, 8.4, 1.05, 6.8, 1.2); yield* this.say(G.ji, '老闆娘！來來來，雞排還熱的！', 'laugh', 'p_wave', 2.0); V(6.0, 6.2, 1.1, 4.6, 1.2); yield* this.say(G.rose, '……慢吞吞的。茶都涼了。', 'calm', 'p_cross', 1.9); V(3.6, 7.2, 1.2, 5.8, 1.25); yield* this.say(G.gui, '站在那裡幹嘛？過來坐啦！', 'laugh', 'p_wave', 1.8); V(4.8, 6.0, 1.1, 4.8, 1.2); yield* this.say(G.saint, '是我請的。……牠，和妳。', 'tender', 'hearsit', 2.2);
    V(3.8, 7.6, 1.15, 6.4, 1.3); M.face = { psi: 0.8, look: 0.1 }; yield* this.say(M, '我、我也可以嗎？', 'moved', 'cheeks', 1.7); on = 0; M.script = (function* () { yield* M.stroll([[3.72, 9.3], [3.72, 8.14], [4.86, 8.06], [4.88, 6.4], [PTY.mei.x + 0.2, PTY.mei.z + 0.12], [PTY.mei.x, PTY.mei.z]], 1.15); M.face = { psi: 1.75, look: 2.6 }; on = 1; yield* M.life(); })(); M.script.next(); while (!on) { this.see = M; yield; }
    this.cq = { eo: 0.05, arc: 0.7, smile: 1 }; CATV.say('mew', { vol: 0.6 }); hm.fx.hearts(c.x, c.y - 12, 3); yield* this.hold(0.9); this.cq = null;
    // 拍照
    V(4.45, 6.7, 1.84, 5.5, 1.46); yield* this.say(G.kui, '人到齊了！拍照拍照！大家看這邊！', 'love', 'p_cheer', 2.0); yield* this.say(G.bai, '等一下。……左邊那位，再過去三公分。', 'think', 'hearsit', 2.0); yield* this.say(G.peony, '這一邊，是我最好看的角度。', 'proud', 'hearsit', 1.8); yield* this.say(G.lin, '鏡頭在哪裡啊？……喔，那是樹。', 'smile', 'hearsit', 1.9); yield* this.say(G.kevin, '定時器，三秒。請勿閉眼。', 'calm', 'p_phone', 1.7);
    this.shoot = 1; this.see = null; for (const g of all) { g.cam = 1; g.do(...PT_POSE[g.id], 9); } M.face = { psi: Math.PI / 2, look: Math.PI / 2 }; M.do('happy', 'cheeks', 9); for (const P of [...hm.pals, hm.pal]) { P.home = p => { p.oc.play = { n: 'sit', o: { cam: 0.9, eo: 1.05, np: 1.06, smile: 0.5 }, psi: 1.35, k: 1.4 }; }; P.bub = null; } let last = 4; this.cnt = 3; while (this.cnt > 0) { const dt = yield; this.cnt -= dt * 0.95; const k = Math.ceil(this.cnt); if (k !== last && k > 0) { last = k; SFX.tone(880, 0.07, { vol: 0.1, type: 'sine' }); } }
    SFX.noise(0.05, { vol: 0.24, freq: 2600 }); SFX.tone(1900, 0.03, { vol: 0.1, type: 'square' }); SFX.noise(0.07, { vol: 0.16, freq: 1500, delay: 0.09 }); hm.snapReq = { pt: 1 }; yield; yield; hm.flash = 0.4; { const A = msOf(hm.run); A.pty = 2; A.ptN = (A.ptN || 0) + 1; A.ptNt = hm.run.nightIdx || 1; if (first) A.frame = 1; } yield* this.hold(1.0); while (!hm.ptPic) yield; hm.card = { m: { title: '第十一個樹墩', text: ['十位高手、十隻貓、一個老闆娘，', '還有一個不請自來的。', '閉著眼睛的，不只劉師傅一個。'], draw: (g, w, h) => { const s = Math.max(w / 576, h / 450); g.drawImage(hm.ptPic, (w - 576 * s) / 2, (h - 450 * s) / 2, 576 * s, 450 * s); } }, t: 0, first: 0 }; SFX.play('chime'); Input.game = t => { if (t === 'down' || t === 'tap' || t === 'key' || t === 'press') hm.closeCard(); return true; }; while (hm.card) yield;
    this.shoot = 0; for (const g of all) { g.cam = 0; g.act = null; g.see = null; } for (const P of [...hm.pals, hm.pal]) P.home = null; V(4.5, 5.9, 1.0, 4.6, 1.15); M.face = { psi: 2.0, look: 2.7, y: -0.2 }; yield* this.say(G.saint, '這個位子，以後就是你的。', 'tender', 'hearsit', 2.2); yield* this.say(M, '花喵……謝謝你，帶我來。', 'moved', 'cheeks', 2.2); hm.ptDone = 1; hm.fx.hearts(c.x, c.y - 14, 6); SFX.play('heart'); if (first) { hm.run.cans += 100; UI.toast('拿到一張合照！罐罐 +100', 3400); } checkAchievements(hm.run); this.cq = { eo: 0.04, arc: 0.7, smile: 1 }; yield* this.hold(1.2); for (const g of all) g.see = null; this.up = 1; { const q = hm.F.find(b => b.id === 'stc'); if (q) q.top = 1; }
  }
}
const PT_POSE = { ji: ['laugh', 'p_cheer'], rose: ['smile', 'p_cross'], kui: ['happy', 'sofayay'], liu: ['smile', 'hearsit'], gui: ['laugh', 'lapyay'], kevin: ['smile', 'p_raise'], bai: ['smile', 'hearsit'], lin: ['laugh', 'lapyay'], peony: ['proud', 'hearsit'], saint: ['tender', 'hearsit'] };
// 按下快門：把整棵樹、所有的人剪下來
function ptSnap(hm) {
  const cv = GL3.gl.canvas, W = R3.W, H = R3.H, k = cv.width / W, P = [[-0.5, 0, 8.2], [9.3, 0, 8.2], [2.3, 0, 9.0], [6.5, 0, 9.7], [4.5, 2.75, 2.9]].map(q => GL3.project(...q)), xs = P.map(q => q[0]), ys = P.map(q => q[1]), as = 1.28; let w = Math.min(W, H * as, Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * as)); const h = w / as, x = clamp((Math.min(...xs) + Math.max(...xs)) / 2 - w / 2, 0, W - w), y = clamp((Math.min(...ys) + Math.max(...ys)) / 2 - h / 2, 0, H - h);
  const pic = makeCanvas(576, 450), g = pic.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, x * k, y * k, w * k, h * k, 0, 0, 576, 450); { const d = g.getImageData(288, 300, 1, 1).data; if (d[0] + d[1] + d[2] < 9 && (hm.ptTry = (hm.ptTry || 0) + 1) < 40) return; } hm.snapReq = null; g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,246,226,0.36)'; g.fillRect(0, 0, 576, 450); g.globalCompositeOperation = 'source-over'; const v = g.createRadialGradient(288, 215, 190, 288, 225, 410); v.addColorStop(0, 'rgba(255,220,170,0.05)'); v.addColorStop(1, 'rgba(40,16,30,0.36)'); g.fillStyle = v; g.fillRect(0, 0, 576, 450);
  const M = Math.floor(hm.time); g.font = `700 20px ${BOLD_FONT}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.shadowColor = '#ff7a1a'; g.shadowBlur = 7; g.fillStyle = '#ffb45a'; g.fillText(`${String(Math.floor(M / 60) % 24).padStart(2, '0')}:${String(M % 60).padStart(2, '0')}`, 556, 430); g.shadowBlur = 0; hm.ptPic = pic; photoSave('party', pic); PTY.tex = null;
}
{ const d0 = duoSnap; duoSnap = function (hm) { if (hm.snapReq && hm.snapReq.pt) { ptSnap(hm); return; } d0(hm); }; }
function partyOver(hm, g, W, H) {
  for (const P of hm.pals) P.over(g, W, H); const S = hm.tr; if (S && S.cnt > 0 && !hm.card) { const k = 1 - (S.cnt % 1); CM.text(g, W / 2, H * 0.2, String(Math.ceil(S.cnt)), '#fff6dc', 60 - k * 14, 1 - k * 0.6); } if (hm.flash > 0) { g.save(); g.fillStyle = `rgba(255,255,255,${clamp(hm.flash / 0.4, 0, 1) * 0.94})`; g.fillRect(0, 0, W, H); g.restore(); }
}
const PT_LAMP = [[-1.36, 0.62, 0.32], [-0.92, 1.42, 0.2], [0.86, 0.98, 0.3], [1.62, 0.92, 0.36], [1.2, 1.62, 0.12], [-0.3, 1.86, 0.1]];
function partyDraw(hm, F, L, vis) {
  for (const P of hm.pals) if (vis(P.Z)) P.draw(F); const T = SGE.tree, t = hm.t, cp = Math.cos(R3.pitch); PT_LAMP.forEach(([x, y, z], i) => { const X = T.x + x + Math.sin(t * 0.9 + i * 1.7) * 0.02, Z = T.z + z; pushSprite(F.sprites, ptLamp(i % 3), X * TS, Z * TS, { lift: y * cp, unlit: 0.8 }); glowQuad(F.glow, X, y, Z + 0.04, 0.42, [1, 0.72, 0.42, 0.42 + 0.06 * Math.sin(t * 5 + i)]); }); L.push({ x: 3.1, y: 1.5, z: 4.4, r: 3.6, c: [0.3, 0.19, 0.1], pri: 8 }, { x: 5.9, y: 1.5, z: 4.6, r: 3.6, c: [0.3, 0.19, 0.1], pri: 8 }, { x: 3.7, y: 1.2, z: 7.6, r: 2.6, c: [0.2, 0.13, 0.07], pri: 7 });
}
function ptLamp(k) {
  const id = 'ptlamp' + k; if (TEX[id]) return TEX[id]; const w = 0.36, h = 0.56, K = 260, c = makeCanvas(w * K, h * K), g = c.getContext('2d'); g.scale(K, K); g.lineJoin = g.lineCap = 'round'; const X = w / 2, Y = 0.27; g.strokeStyle = '#2a1c2e'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(X, 0.01); g.lineTo(X, 0.12); g.moveTo(X, 0.41); g.lineTo(X, 0.54); g.stroke(); const q = g.createRadialGradient(X - 0.02, Y - 0.02, 0.02, X, Y, 0.17); q.addColorStop(0, '#fff6cc'); q.addColorStop(0.55, ['#ffb870', '#ffa8b8', '#ffd27a'][k]); q.addColorStop(1, ['#e8703a', '#e0607e', '#e89a3a'][k]); g.fillStyle = q; g.beginPath(); g.ellipse(X, Y, 0.15, 0.135, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 0.006; g.globalAlpha = 0.45; for (const r of [0.05, 0.1]) { g.beginPath(); g.ellipse(X, Y, r, 0.135, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; g.lineWidth = 0.012; g.fillStyle = '#4a2c30'; for (const y of [Y - 0.14, Y + 0.13]) { g.beginPath(); g.ellipse(X, y, 0.06, 0.018, 0, 0, 7); g.fill(); } g.fillStyle = '#7a2a34'; g.font = `900 0.12px ${BOLD_FONT}`; g.save(); g.translate(X, Y + 0.004); g.scale(0.01, 0.01); g.font = `900 12px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['春', '花', '喵'][k], 0, 0); g.restore(); c.__mip = true; return (TEX[id] = { img: c, w, h, lift: -h / 2 });
}
MUSIC.M.mshana = { bpm: 84, ch: [[50, 57, 62, 66], [55, 59, 62, 67], [52, 55, 59, 64], [57, 61, 64, 69]], sc: [74, 76, 78, 81, 83, 86, 88], d: 0.6, w: 'triangle', v: 0.036, pad: 0.018 };
ACH.push({ id: 'mspt', name: '第十一個樹墩', desc: '在賞花會上，和十位高手一起拍照', c: r => ((r.ms || {}).ptN || 0) >= 1, cans: 60, title: '座上賓' }, { id: 'mspt10', name: '每個人都蹭一下', desc: '賞花會上，十位高手一個都沒有漏掉', c: r => (r.stats.ptHi || 0) >= 1, cans: 20 });
// ================= 隔天：照片在花店裡 =================
const PT_EASEL = { x: 2.4, z: 5.3 }, ptGot = run => ((run.ms || {}).ptN || 0) > 0;
// 照片裱好框：從瀏覽器裡拿；沒有存到的話，畫一棵小小的樹
function ptTex() {
  if (PTY.tex) return PTY.tex; const c = makeCanvas(336, 264), g = c.getContext('2d'), frame = im => { g.fillStyle = '#7a5232'; g.fillRect(0, 0, 336, 264); g.fillStyle = '#9c6c44'; g.fillRect(4, 4, 328, 256); g.fillStyle = '#fffaf0'; g.fillRect(14, 14, 308, 236); if (im) { const w = 288, h = 216, s = Math.max(w / im.width, h / im.height), u = im.width * s, v = im.height * s; g.save(); g.beginPath(); g.rect(24, 24, w, h); g.clip(); g.drawImage(im, 24 + (w - u) / 2, 24 + (h - v) / 2, u, v); g.restore(); } else { g.fillStyle = '#3a4a8a'; g.fillRect(24, 24, 288, 130); g.fillStyle = '#7a9a6a'; g.fillRect(24, 154, 288, 86); g.fillStyle = '#6a4a3c'; g.fillRect(160, 100, 16, 70); for (const [x, y, r] of [[168, 80, 46], [130, 96, 30], [206, 96, 32], [168, 54, 30]]) { g.fillStyle = '#ffc8d8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } } };
  frame(null); PTY.tex = c; const u = photoLoad('party'); if (u) { const im = new Image(); im.onload = () => { frame(im); PTY.fresh = 1; }; im.src = u; } return c;
}
function ptEaselMesh() { const m = new MeshBuilder(), W = { img: paintWood('#8a5f3c') }, al = { top: W, front: W, left: W, right: W, back: W }; for (const x of [-0.34, 0.3]) m.box(x, 0, 0, x + 0.045, 1.24, 0.05, al); m.box(-0.02, 0, -0.34, 0.025, 1.1, -0.29, al); m.box(-0.42, 0.4, 0.02, 0.42, 0.45, 0.15, al); m.box(-0.34, 1.12, 0, 0.345, 1.17, 0.05, al); return m.build(); }
{
  const sd = shopDecor3D; shopDecor3D = function (sc, F, st, store) {
    sd(sc, F, st, store); if (!ptGot(sc.run)) return; const E = PT_EASEL; if (!st.easel) st.easel = ptEaselMesh(); for (const p of st.easel) F.lit.push({ mesh: p.mesh, img: p.img, o: { off: [E.x, 0, E.z], minLight: [0.2, 0.17, 0.16] } });
    if (!st.easelP || st.easelC !== ptTex() || PTY.fresh) { if (PTY.fresh && GL3.texMap) { const e = GL3.texMap.get(PTY.tex); if (e) { GL3.gl.deleteTexture(e); GL3.texMap.delete(PTY.tex); } PTY.fresh = 0; } const m = new MeshBuilder(); st.easelC = ptTex(); m.quad(st.easelC, [-0.43, 1.1, 0.075], [0.43, 1.1, 0.075], [0.43, 0.45, 0.13], [-0.43, 0.45, 0.13], [0, 0, 1]); st.easelP = m.build(); } for (const p of st.easelP) F.lit.push({ mesh: p.mesh, img: p.img, o: { off: [E.x, 0, E.z], minLight: [0.62, 0.58, 0.56] } }); shadowAt(F, E.x * TS, (E.z + 0.02) * TS, 0.95, 0.4);
  };
  const P = DayScene.prototype, ld = P.layoutDisplays; P.layoutDisplays = function () { ld.call(this); if (ptGot(this.run)) for (const k of ['2,5', '2,4']) if (!this.blocked.has(k)) { this.blocked.add(k); this.decorBlocks.push(k); } };
}
const ptFig = u => `<figure style="margin:12px 4px 14px;padding:8px 8px 6px;background:#fffaf0;border-radius:6px;transform:rotate(-1deg)"><img src="${u}" alt="賞花會的合照" style="display:block;width:100%;border-radius:3px"><figcaption style="text-align:center;color:#7a3a4a;font-weight:700;padding-top:5px">第十一個樹墩</figcaption></figure>`;
{ const w0 = msWallHTML; msWallHTML = function (run) { const u = ptGot(run) && photoLoad('party'); return (u ? ptFig(u) : '') + w0(run); }; }
{ const a0 = albumHTML; albumHTML = function (run) { const s = a0(run); if (!ptGot(run)) return s; const u = photoLoad('party'); return s.replace(/<\/ul>\s*$/, `<li class="got" style="--r:1.5deg">${u ? `<img src="${u}" alt="">` : '<div class="ph-q">♥</div>'}<b>第十一個樹墩</b><p>一枝春的賞花會</p></li></ul>`); }; }
// 隔天早上：美玲以為自己在做夢
function* ptMorning(S) {
  const on = S.shopOn, M = S.meiling, E = { x: PT_EASEL.x, y: 0.74, z: PT_EASEL.z, w: 1.5, h: 1.35, p: 0.2 }; S.shopOn = false; { let w = 0; yield { update: dt => { w += dt; return w > 5 || !S.shoppers.length; } }; } yield wait(0.6); Film.keep = true; S.play = 1;
  try {
    yield S.line(M, '美玲', '……我昨天晚上，做了一個好奇怪的夢。', { mood: M_('sleepy chin') }); yield S.line(M, '美玲', '在雲上面，跟十位前輩一起賞花。阿吉先生還一直叫我吃雞排。', { mood: M_('smile talk') }); yield S.line(M, '美玲', '怎麼可能嘛。哈哈……', { mood: M_('laugh wave') });
    yield S.line(M, '美玲', '……咦？', { mood: M_('shock idle'), shot: E, cut: 1 }); yield S.line(M, '美玲', '這張照片，是誰放在這裡的？！', { mood: M_('shock mouth') }); yield S.line(M, '美玲', '……花喵？', { mood: M_('doubt hips'), shot: 'cat', cut: 1 });
  } finally { Film.keep = false; S.play = 0; } Film.L = null; Film.end(); UI.hideDialog(); yield until(() => !Film.on && Film.k < 0.3); S.cat.pose = 'meow'; CATV.say('mew'); S.fx.hearts(S.cat.x, S.cat.y - 10, 5); yield wait(1.0); S.cat.pose = null; UI.toast('合照放在鎮店花台旁邊了，走過去按「看」', 3600); if (on) S.startShop();
}
{ const h0 = homeGiftScript; homeGiftScript = function* (S) { const A = S.run.ms; if (A && A.frame === 1) { A.frame = 2; if (R3.on) { yield* ptMorning(S); return true; } } return yield* h0(S); }; }
