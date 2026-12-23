// ================= 巨人的背後：跟在腳後跟摸走他口袋裡的東西；拿他的身體擋住別人的視線 =================
// 1. 他看不到正後方：貼著他的腳後跟走，圈圈滿了就能「摸」。他會覺得怪怪的：先停下來抓抓頭，再突然回頭 → 繞著他的腳躲到另一邊。
//    東西不見了他遲早會發現，原地轉一圈找，找不到就算了。摸到的東西今晚都有用。
// 2. 巨人的身體擋得住視線：地上的視線範圍會被他切出一塊影子，站在影子裡就看不到你。

// ---------- 摸得到的東西 ----------
const LOOT = {
  lin: { id: 'jerky', name: '小柴的肉乾', use: '小柴今晚是你的朋友，不會叫了', q: '咦？小柴的肉乾呢？', f: sc => { sc.dogPal = true; } },
  patrol: { id: 'torch', name: '里長的手電筒', use: '里長今晚看不遠了', q: '欸？我的手電筒呢！', f: (sc, n) => { n.range *= 0.6; n.noTorch = true; } },
  bo: { id: 'specs', name: '阿伯的老花眼鏡', use: '阿伯今晚看什麼都霧霧的', q: '我的眼鏡放到哪裡去了……', f: (sc, n) => { n.range *= 0.6; } },
  butler: { id: 'remote', name: '監視器的遙控器', use: '大宅的監視器關掉了', q: '……遙控器不見了。', f: sc => { sc.cam.off = true; sc.cam.susp = 0; } },
  party: { id: 'sausage', name: '一串香腸', use: '花喵收下 3 個罐罐的量', q: '咦？我的香腸呢？', f: sc => { sc.run.cans += 3; } },
  purse: { id: 'purse', name: '零錢包', use: '', q: '欸，我的零錢包？', f: null },
};
const lootKey = n => n.type === 'party' ? 'party' : n.key === 'chief' ? 'patrol' : n.key;
// 平常每個人口袋裡是自己的東西；第二個月起，偶爾是零錢包
function lootOf(sc, n) { if (!n.loot) { const k = lootKey(n), m = sc.run.month || 1; n.loot = LOOT[k] ? (m > 1 && n.type !== 'party' && Math.random() < 0.3 ? 'purse' : k) : null; } return n.loot ? LOOT[n.loot] : null; }
const LOOT_DRAW = {
  jerky(g) { g.save(); g.translate(32, 32); g.rotate(-0.5); g.fillStyle = '#a4552e'; g.beginPath(); g.moveTo(-22, -7); g.quadraticCurveTo(-8, -13, 6, -8); g.quadraticCurveTo(16, -5, 23, -9); g.lineTo(22, 7); g.quadraticCurveTo(8, 12, -4, 8); g.quadraticCurveTo(-14, 5, -23, 9); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#d58a58'; g.lineWidth = 3; g.beginPath(); g.moveTo(-15, -2); g.quadraticCurveTo(-4, -6, 6, -1); g.moveTo(2, 4); g.quadraticCurveTo(10, 4, 16, 0); g.stroke(); g.restore(); },
  torch(g) { g.save(); g.translate(32, 32); g.rotate(-0.7); g.fillStyle = '#3f465c'; CM.rr(g, -23, -7, 28, 14, 4); g.fill(); g.stroke(); g.beginPath(); g.moveTo(4, -8); g.lineTo(18, -13); g.lineTo(18, 13); g.lineTo(4, 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffe98f'; g.beginPath(); g.ellipse(18, 0, 5, 13, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e2483f'; g.beginPath(); g.arc(-6, -1, 3, 0, 7); g.fill(); g.restore(); },
  specs(g) { g.lineWidth = 4.5; g.fillStyle = 'rgba(190,226,255,0.85)'; for (const x of [18, 46]) { g.beginPath(); g.ellipse(x, 34, 12, 11, 0, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(30, 32); g.quadraticCurveTo(32, 28, 34, 32); g.moveTo(6, 32); g.lineTo(3, 24); g.moveTo(58, 32); g.lineTo(61, 24); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.moveTo(13, 33); g.lineTo(19, 27); g.moveTo(41, 33); g.lineTo(47, 27); g.stroke(); },
  remote(g) { g.save(); g.translate(32, 32); g.rotate(0.35); g.fillStyle = '#4a5068'; CM.rr(g, -12, -24, 24, 48, 7); g.fill(); g.stroke(); g.fillStyle = '#ff6a5a'; g.beginPath(); g.arc(0, -13, 5, 0, 7); g.fill(); g.fillStyle = '#c9ced8'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i % 2 ? 5 : -5, -1 + Math.floor(i / 2) * 8, 2.7, 0, 7); g.fill(); } g.restore(); },
  sausage(g) { g.strokeStyle = '#1d1526'; g.lineWidth = 5; g.beginPath(); g.moveTo(10, 56); g.lineTo(54, 8); g.stroke(); g.strokeStyle = '#e0b878'; g.lineWidth = 2.4; g.stroke(); g.strokeStyle = '#1d1526'; g.lineWidth = 4; for (const [x, y] of [[24, 40], [40, 24]]) { g.save(); g.translate(x, y); g.rotate(-0.82); g.fillStyle = '#c8492f'; CM.rr(g, -12, -8, 24, 16, 8); g.fill(); g.stroke(); g.strokeStyle = '#ffb08a'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-6, -4); g.lineTo(5, -4); g.stroke(); g.strokeStyle = '#1d1526'; g.lineWidth = 4; g.restore(); } },
  purse(g) { g.fillStyle = '#e8688a'; g.beginPath(); g.moveTo(12, 24); g.quadraticCurveTo(4, 52, 20, 55); g.lineTo(44, 55); g.quadraticCurveTo(60, 52, 52, 24); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffd25a'; CM.rr(g, 11, 17, 42, 10, 5); g.fill(); g.stroke(); for (const x of [28, 36]) { g.beginPath(); g.arc(x, 13, 5, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#ffd6e2'; for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.57; g.beginPath(); g.arc(32 + Math.cos(a) * 5.6, 41 + Math.sin(a) * 5.6, 3.8, 0, 7); g.fill(); } g.fillStyle = '#ffd25a'; g.beginPath(); g.arc(32, 41, 3.2, 0, 7); g.fill(); },
};
function lootIcon(id) { const k = 'loot_' + id; if (TEX[k]) return TEX[k]; const c = makeCanvas(128, 128), g = c.getContext('2d'); g.scale(2, 2); g.lineWidth = 4; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#1d1526'; LOOT_DRAW[id](g); c.__mip = true; return (TEX[k] = c); }

// ---------- 跟在腳後跟 ----------
const TAIL_R = 1.65, TAIL_T = 2.2;   // 多近算跟上（格）、跟多久摸得到（秒）
const behindOf = (n, x, y) => angDiff(Math.atan2(y - n.y, x - n.x), n.ang);   // 0＝在他正前方，π＝正後方
function tailTick(sc, dt) {
  const c = sc.cat, T = sc.tail || (sc.tail = { n: null, k: 0, on: false, r: 0 }); c.tailMul = 1; T.on = false; if (sc.mode !== 'play' || sc.zone || c.top || c.jump || c.und || c.box || c.home || sc.lookUp) { T.k = Math.max(0, T.k - dt * 2); return; }
  let b = null, bd = TAIL_R, far = null; for (const n of nightFolk(sc)) { if (n.robbed || n.hidden || n.peek && n.peek.ph === 'go' || /inside|gohome|pet|alert|search/.test(n.state || '') || !lootOf(sc, n)) continue; const d = Math.hypot(n.x - c.x, (n.y - c.y) * 1.1) / TS; if (d < 3.4 && n.moving && behindOf(n, c.x, c.y) > 2.0) far = n; if (d < bd && behindOf(n, c.x, c.y) > (T.n === n && T.k > 0 ? 1.65 : 1.85)) { bd = d; b = n; } }
  if (b && T.n !== b) { T.n = b; T.k = 0; }
  if (!b) { if (far && !c.running) c.tailMul = Math.max(1, (far.speed || 26) * 1.4 / 30);   // 在他後面：踮著腳小跑步追上去，不會有聲音
    T.k = Math.max(0, T.k - dt * 0.7); if (T.k <= 0) T.n = null; if (T.n) T.n.sense = Math.max(0, (T.n.sense || 0) - dt * 0.35); return; }
  T.on = true; if (b.moving && !c.running) c.tailMul = Math.max(1, (b.speed || 26) * 1.14 / 30);   // 跟著他的步子走，不用跑
  T.k = Math.min(1, T.k + dt / TAIL_T * (bd < 0.95 ? 1.25 : 1)); if (c.running) T.k = Math.max(0, T.k - dt * 1.5);
  if (!sc.tips.tail) { sc.tips.tail = 1; UI.toast(`${heOf(b.key)}看不到正後方！貼著${heOf(b.key)}的腳後跟，圈圈滿了就按「摸」`, 3600); }
  // 越貼越久，他越覺得背後怪怪的
  if (peekDown(b)) return; b.sense = (b.sense || 0) + dt * (b.moving ? 0.5 : 0.34) * (bd < 0.8 ? 1.25 : 1) * (c.running ? 3 : 1) * (0.5 + 0.5 * sc.pawsMult()); if (b.senseAt === undefined) b.senseAt = 0.5 + Math.random() * 0.35;
  if (b.sense > b.senseAt) { b.sense = 0; b.senseAt = 0.8 + Math.random() * 0.7; if (b.type === 'party') b.hear(c.x, c.y); else if (/route|idle|investigate|look/.test(b.state) || (b.state === 'live' && !b.sitK && b.moving)) { b.wasState = b.state; b.state = 'glance'; b.gl = { ph: 'tell', t: 0, a: 0 }; b.moving = false; if (!sc.tips.glance) { sc.tips.glance = 1; UI.toast(`${heOf(b.key)}停下來抓頭，要回頭了！繞著${heOf(b.key)}的腳躲到另一邊`, 3200); } } }
}
// 回頭、找東西
function glanceStep(n, dt, sc) {
  const G2 = n.gl, c = sc.cat; G2.t += dt; n.moving = false; const mood = (e, p) => { n.mood = { e, p }; n.moodT = 0.25; }, turnTo = (a, v) => { n.ang = angTurn(n.ang, a, dt * v); n.turning = 0.16; n.dir = angToDir(n.ang); return angDiff(n.ang, a) < 0.05; }, next = p => { G2.ph = p; G2.t = 0; };
  if (G2.ph === 'tell') { mood('think', 'scratch'); if (G2.t > 0.62) { G2.a = Math.atan2(c.y - n.y, c.x - n.x); next('turn'); n.setEmote('q', 0.9); SFX.play('q'); } }   // 先抓抓頭：躲的時間
  else if (G2.ph === 'turn') { mood('doubt', 'idle'); if (turnTo(G2.a, 4.4) || G2.t > 1) next('look'); }
  else if (G2.ph === 'look') { mood('doubt', 'look'); n.ang = angTurn(n.ang, G2.a + Math.sin(G2.t * 3.4) * 0.6, dt * 3); n.turning = 0.16; n.dir = angToDir(n.ang); if (G2.t > 1.25) { n.gl = null; n.mood = null; n.state = n.wasState && n.wasState !== 'look' ? n.wasState : 'route'; if (n.state !== 'idle' && !(n.path && n.path.length)) n.resume(); if (sc.tail && sc.tail.n === n && sc.tail.on) { sc.lowWin = { t: 0, s: '沒看到你！' }; moonGauge(sc, 6); } } }
  else if (G2.ph === 'pat') { mood('shock', 'hips'); if (G2.t > 0.25 && !G2.said) { G2.said = 1; peekSay(n, LOOT[n.loot].q, 2.1); SFX.play('q'); } if (G2.t > 1.15) { G2.a0 = n.ang; next('spin'); } }   // 拍拍口袋
  else if (G2.ph === 'spin') { mood('worry', 'look'); const w = n.key === 'bo' ? 1.35 : 1.75; n.ang = wrapA(G2.a0 + G2.t * G2.dir * w); n.turning = 0.16; n.dir = angToDir(n.ang); if (G2.t > TAU / w) { n.gl = null; n.mood = null; peekSay(n, pick(['算了，明天再找。', '奇怪捏……', '會不會是忘在家裡？']), 1.7); n.state = 'route'; if (!(n.path && n.path.length)) n.resume(); } }
}
function lootTake(sc) {
  const T = sc.tail, n = T && T.n, c = sc.cat; if (!n || T.k < 1 || !T.on || sc.grab) return; const I = lootOf(sc, n); n.robbed = true; T.k = 0; T.on = false; sc.grab = { t: 0, n, I }; c.dir = Math.abs(n.x - c.x) > Math.abs(n.y - c.y) * 0.8 ? (n.x > c.x ? 'right' : 'left') : n.y > c.y ? 'down' : 'up'; SFX.tone(420, 0.07, { to: 900, vol: 0.12, type: 'triangle' });
}
function grabTick(sc, dt) {
  const G2 = sc.grab, c = sc.cat; if (!G2) return; G2.t += dt; const n = G2.n, I = G2.I;
  { const dx = n.x - c.x, dy = n.y - c.y, d = Math.hypot(dx, dy) || 1, st = Math.min(Math.max(0, d - 0.78 * TS), (G2.t < 0.3 ? 78 : 34) * dt), nx = c.x + dx / d * st, ny = c.y + dy / d * st; if (st > 0 && !c.hits(sc, nx, c.y)) c.x = nx; if (st > 0 && !c.hits(sc, c.x, ny)) c.y = ny; }   // 湊上去，他在走就跟著走
  if (G2.t < 0.42) { const s = n.x >= c.x ? 1 : -1; c.play = { n: 'reach', o: { ay: 15.5 + Math.sin(G2.t * 22) * 1.2, cam: 0 }, k: 1.7, psi: s > 0 ? 0.3 : Math.PI - 0.3 }; return; }
  if (!G2.got) {
    G2.got = 1; const run = sc.run, S = run.stats; S.loot = (S.loot || 0) + 1; (S.lootKinds || (S.lootKinds = {}))[I.id] = 1; let use = I.use; if (I.f) I.f(sc, n); else { const v = 60 + 40 * Math.min(12, run.month || 1); run.money += v; use = '裡面有 ' + money(v); } run.cans += 1; sc.stats.loot = (sc.stats.loot || 0) + 1;
    sc.lootFx = { t: 0, id: I.id }; SFX.play('pick'); SFX.play('coin'); vibrate(25); moonGauge(sc, 14); UI.toast(`摸到「${I.name}」！${use}`, 3400); n.missT = 1.9 + Math.random() * 1.2;
  }
  if (G2.t > 0.62) { c.play = null; sc.grab = null; }
}
{
  const up = NightNPC.prototype.update;
  NightNPC.prototype.update = function (dt, sc) {
    if (this.missT > 0 && !this.peek && this.state !== 'pet' && !this.hidden) { this.missT -= dt; if (this.missT <= 0 && this.active()) { this.state = 'search'; this.gl = { ph: 'pat', t: 0, dir: Math.random() < 0.5 ? 1 : -1 }; } }
    if (this.gl && (this.state === 'glance' || this.state === 'search')) { if (this.peekSay) { this.peekSay.t += dt; if (this.peekSay.t > this.peekSay.d) this.peekSay = null; } Human.prototype.update.call(this, dt); glanceStep(this, dt, sc); return; }
    if (this.gl) { this.gl = null; this.mood = null; } return up.call(this, dt, sc);
  };
  const pu = PartyWatcher.prototype.update;
  PartyWatcher.prototype.update = function (dt, sc) { pu.call(this, dt, sc); if (this.peekSay) { this.peekSay.t += dt; if (this.peekSay.t > this.peekSay.d) this.peekSay = null; } if (this.missT > 0) { this.missT -= dt; if (this.missT <= 0) { peekSay(this, LOOT.party.q, 2); this.mood = { e: 'shock', p: 'hips' }; this.moodT = 1.4; this.hear(sc.cat.x, sc.cat.y); } } };
  const sm = NightScene.prototype.simulate;
  NightScene.prototype.simulate = function (realDt, dt) { sm.call(this, realDt, dt); if (realDt > 0) { tailTick(this, realDt); grabTick(this, realDt); } };
  const ft = NightScene.prototype.findTarget;
  NightScene.prototype.findTarget = function () { ft.call(this); const T = this.tail; if (this.mode === 'play' && T && T.on && T.k >= 1 && !this.grab && !(this.target && this.target.kind === 'leave')) { this.target = { kind: 'loot', ref: T.n }; UI.setAction('摸'); } };
  const oa = NightScene.prototype.onAction;
  NightScene.prototype.onAction = function () { if (this.mode === 'play' && this.target && this.target.kind === 'loot') { lootTake(this); return; } return oa.call(this); };
  const mv = Cat.prototype.move;
  Cat.prototype.move = function (dt, scene, run) { if (scene.grab) { this.t += dt; this.moving = false; this.running = false; return; } const w = this.walkMul; if (this.tailMul > 1) this.walkMul = Math.max(w || 1, this.tailMul); const r = mv.call(this, dt, scene, run); this.walkMul = w; return r; };
  const da = NightScene.prototype.dogAlert;
  NightScene.prototype.dogAlert = function () { if (this.dogPal) { const d = this.dog; if (!(d.cool > 0)) { d.cool = 3; d.emote = 'heart'; d.emoteT = 1.4; d.dir = this.cat.x < d.x ? 'left' : 'right'; } return; } return da.call(this); };
  const ca = SecurityCam.prototype.active; SecurityCam.prototype.active = function () { return this.off ? false : ca.call(this); };
}
// 沒有手電筒的人，手上就不要再拿著
{ const dr = ManRig.prototype.drive; ManRig.prototype.drive = function (h, night) { return dr.call(this, h, night && !h.noTorch); }; }

// ---------- 巨人擋住視線 ----------
// 從 (ox, oy) 往 (dx, dy) 看，被誰的身體擋到就停在那裡。L：[x, y, 半徑]，單位跟 ox 一樣
function rayFolk(ox, oy, dx, dy, r, L) { for (const [x, y, q] of L) { const rx = x - ox, ry = y - oy, a = rx * dx + ry * dy; if (a <= q * 1.3) continue; const m = q * q - (rx * rx + ry * ry - a * a); if (m > 0) r = Math.min(r, a - Math.sqrt(m)); } return r; }
NightScene.prototype.folkShade = function (v) { const L = []; if (this.zone) return L; for (const n of nightFolk(this)) if (n !== v && !peekDown(n) && Math.hypot(n.x - v.x, n.y - v.y) > 4) L.push([n.x, n.y - 2, 3.5]); const j = this.jh; if (j && j.state !== 'gone' && j.state !== 'wait' && j.j && j.j.kind !== 'cat' && !j.hidden) L.push([j.x, j.y - 2, 3.5]); return L; };
{
  const cs = NightScene.prototype.canSee;
  NightScene.prototype.canSee = function (v) {
    if (!cs.call(this, v)) return false; const L = this.folkShade(v); if (!L.length) return true; const c = this.cat, [ex, ey] = v.eye(), dx = c.x - ex, dy = c.y - 4 - ey, d = Math.hypot(dx, dy); if (d < 1 || rayFolk(ex, ey, dx / d, dy / d, d, L) >= d - 1.5) return true;
    if (!this.tips.shade) { this.tips.shade = 1; UI.toast(`有人擋在中間，${heOf(v.key)}看不到你！巨人的影子也能躲`, 3400); } this.shadeT = 0.4; return false;
  };
  const cp = conePoly;
  conePoly = function (map, ox, oy, ang, half, range, occ, n, folk) { if (!folk || !folk.length) return cp(map, ox, oy, ang, half, range, occ, n); const N = 40, P = cp(map, ox, oy, ang, half, range, occ, N); for (let i = 1; i < P.length; i++) { const dx = P[i][0] - ox, dy = P[i][1] - oy, d = Math.hypot(dx, dy) || 1, r = rayFolk(ox, oy, dx / d, dy / d, d, folk); if (r < d) P[i] = [ox + dx / d * r, oy + dy / d * r]; } return P; };
}

// 夜市、校園那些地方也一樣：站在別人後面就看不到
Zone.prototype.folkShade = function (v) { const L = []; for (const n of this.npcs) if (n !== v && n.kind !== 'win' && !n.hidden && n.x !== undefined && Math.hypot(n.x - v.x, n.y - v.y) > 0.4) L.push([n.x, n.y - 0.12, 0.28]); return L; };
{ const lo = Zone.prototype.canSee; Zone.prototype.canSee = function (n) { const v = lo.call(this, n); if (!v) return v; const L = this.folkShade(n), ex = n.kind === 'win' ? n.x + 0.5 : n.x, ey = n.kind === 'win' ? n.y + 1.3 : n.y, dx = this.cx - ex, dy = this.cy - ey, d = Math.hypot(dx, dy); if (d < 0.5 || rayFolk(ex, ey, dx / d, dy / d, d, L) >= d - 0.12) return v; if (!this.sc.tips.shade) { this.sc.tips.shade = 1; UI.toast(`有人擋在中間，${heOf(n.key)}看不到你！巨人的影子也能躲`, 3400); } return 0; }; }

// ---------- 畫面 ----------
// 巨人走在鏡頭和花喵中間的時候變成半透明，不然看不到自己
function folkAlpha(sc, n) {
  const c = sc.cat, dz = (n.y - c.y) / TS, dx = Math.abs(n.x - c.x) / TS, low = lowK(sc) > 0.4, hide = sc.mode === 'play' && !c.top && (low ? dz > 0.1 && dz < 1.6 && dx < 0.55 && !n.moving : dz > 0.1 && dz < 2.5 && dx < 0.62 - dz * 0.08), a = hide ? 0.42 : 1;
  n.vA = n.vA === undefined ? a : n.vA + (a - n.vA) * Math.min(1, R3.dt * 9); return n.vA > 0.97 ? undefined : n.vA;
}
function tailOverlay(sc, g, W, H) {
  const T = sc.tail, sz = clamp(W / 390, 0.85, 1.3), t = sc.cat.t; if (lowK(sc) > 0.5) return;
  if (T && T.n && T.k > 0.02 && !sc.grab) {
    const n = T.n, I = lootOf(sc, n), u = 0.24, fr = Math.sin(n.ang) > 0.5 && !peekDown(n) ? 1 : 0, x = n.x / TS - Math.cos(n.ang) * u + fr * (n.x > 11 * TS ? -0.62 : 0.62), z = n.y / TS - Math.sin(n.ang) * u * 0.6, [sx, sy] = GL3.project(x, peekDown(n) ? 0.62 : 0.86, z); if (I) {
      const r = 19 * sz * (T.k >= 1 ? 1 + 0.08 * Math.sin(t * 12) : 1); g.save(); g.globalAlpha = T.on ? 1 : 0.6; g.translate(sx, sy - (T.k >= 1 ? 4 + Math.sin(t * 6) * 2 : 0)); g.fillStyle = T.k >= 1 ? '#fff3cf' : 'rgba(30,24,52,0.88)'; g.strokeStyle = CM.ink; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke();
      const m = r * 1.45; g.globalAlpha *= T.k >= 1 ? 1 : 0.35 + 0.5 * T.k; g.drawImage(lootIcon(I.id), -m / 2, -m / 2, m, m); g.globalAlpha = T.on ? 1 : 0.6; g.lineWidth = 7 * sz; g.strokeStyle = CM.ink; g.beginPath(); g.arc(0, 0, r + 4 * sz, -Math.PI / 2, -Math.PI / 2 + TAU * T.k); g.stroke(); g.lineWidth = 4 * sz; g.strokeStyle = T.k >= 1 ? '#8fe08a' : '#ffd25a'; g.beginPath(); g.arc(0, 0, r + 4 * sz, -Math.PI / 2, -Math.PI / 2 + TAU * T.k); g.stroke(); g.restore();
    }
  }
  const F = sc.lootFx; if (F) {
    F.t += R3.dt; const k = F.t / 1.5; if (k >= 1) sc.lootFx = null; else { const [sx, sy] = R3.at(sc.cat.x, sc.cat.y, 0.75), z = F.t < 0.18 ? lerp(0.3, 1.25, F.t / 0.18) : lerp(1.25, 1, smooth(clamp((F.t - 0.18) / 0.15, 0, 1))), s = 58 * sz * z, a = Math.min(1, (1 - k) * 4), y = sy - 26 - smooth(Math.min(1, k * 1.5)) * 26; g.save(); g.globalAlpha = a; g.translate(sx, y); g.save(); g.rotate(F.t * 0.9); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); g.fillStyle = 'rgba(255,226,120,0.5)'; g.beginPath(); g.moveTo(-5, -s * 0.42); g.lineTo(0, -s * 0.86); g.lineTo(5, -s * 0.42); g.closePath(); g.fill(); } g.restore(); g.rotate(Math.sin(F.t * 9) * 0.1 * (1 - k)); g.drawImage(lootIcon(F.id), -s / 2, -s / 2, s, s); g.restore(); }
  }
}
{ const ce = catEars; catEars = function (sc, g, W, H) { if (sc.mode === 'play' && !sc.zone) tailOverlay(sc, g, W, H); ce(sc, g, W, H); }; }
ACH.push(
  { id: 'dg1', name: '只看得到鞋子', desc: '躲在車底或桌下，躲過一次手電筒', c: r => (r.stats.dodge || 0) >= 1, cans: 5 },
  { id: 'dg15', name: '車底忍者', desc: '躲過 15 次手電筒', c: r => (r.stats.dodge || 0) >= 15, cans: 40, title: '車底忍者' },
  { id: 'lt1', name: '腳後跟的貓', desc: '第一次從巨人的口袋摸走東西', c: r => (r.stats.loot || 0) >= 1, cans: 5 },
  { id: 'lt6', name: '口袋收藏家', desc: '六種口袋裡的東西都摸過', c: r => Object.keys(r.stats.lootKinds || {}).length >= 6, cans: 50 },
  { id: 'lt30', name: '神偷喵', desc: '從巨人身上摸走 30 樣東西', c: r => (r.stats.loot || 0) >= 30, cans: 80, title: '神偷喵' },
);
