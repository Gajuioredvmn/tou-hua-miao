// ================= 身體：人、貓、狗碰在一起會擋住、會繞開，不會互相穿過去 =================
// 每個角色在地上佔一個橢圓：[左右半寬, 前後半深]（格）。貓側著走的時候比較長，正面、背面比較窄。
const BODY_SZ = {
  man: () => [0.31, 0.19],
  cat: o => o.box ? [0.39, 0.22] : o.pose === 'belly' ? [0.42, 0.2] : o.dir === 'left' || o.dir === 'right' ? [0.33, 0.12] : [0.16, 0.24],
  dog: o => o.state === 'sleep' ? [0.42, 0.24] : o.dir === 'left' || o.dir === 'right' ? [0.42, 0.16] : [0.24, 0.3],
};
// a 要移動多少，才剛好貼在 b 的邊上（一樣的單位）；沒碰到就是 null。S：一格是多少
function bodyGap(a, b, S, more = 0) {
  const ax = (a.w + b.w + more) * S, ay = (a.d + b.d + more) * S; let dx = a.o.x - b.o.x, dy = a.o.y - b.o.y, s = Math.hypot(dx / ax, dy / ay); if (s >= 1) return null;
  if (s < 0.06) { dx = (a.side || 1) * ax * 0.06; dy = 0; s = 0.06; }   // 完全疊在一起：往旁邊讓
  return [dx / s - dx, dy / s - dy, s];
}
// 站著被擠開：用走的讓開，不要整隻平平滑過去
const bodyNudge = o => { o.nudgeAt = performance.now(); };
{
  const dr = CatRig.prototype.drive;
  CatRig.prototype.drive = function (c, ...a) { if (c.moving || c.nudgeAt === undefined || performance.now() - c.nudgeAt > 130) return dr.call(this, c, ...a); const p = c.play; c.moving = true; c.play = null; try { return dr.call(this, c, ...a); } finally { c.moving = false; c.play = p; } };
}
const bodyRec = (o, k) => { const [w, d] = BODY_SZ[k](o); return { o, k, w, d, side: o.bodySide }; };
// 被擠到的：在對方的邊上找最近、站得住的地方，用走的過去（step：最多走多遠）
function bodySlip(m, b, S, step, free) {
  const o = m.o, g = bodyGap(m, b, S); if (!g) return false; const ax = (m.w + b.w) * S * 1.02, ay = (m.d + b.d) * S * 1.02, a0 = Math.atan2((o.y - b.o.y) / ay, (o.x - b.o.x) / ax || 1e-6);
  for (let i = 0; i <= 12; i++) for (const s of i ? [1, -1] : [1]) { const a = a0 + s * i * 0.25, x = b.o.x + Math.cos(a) * ax, y = b.o.y + Math.sin(a) * ay; if (!free(x, y)) continue; const dx = x - o.x, dy = y - o.y, l = Math.hypot(dx, dy) || 1, k = Math.min(1, step / l), nx = o.x + dx * k, ny = o.y + dy * k; if (!free(nx, ny)) continue; o.x = nx; o.y = ny; bodyNudge(o); return true; }
  return false;
}
// 站著的人被貓頂著、貓又沒地方去：轉過身，往旁邊讓一步
function bodyAside(m, S, dt, free) {
  const o = m.o, A = o.bodyAside; if (!A) return; A.t -= dt; if (A.t <= 0) { o.bodyAside = null; return; }
  const a0 = Math.atan2(o.y - A.y, o.x - A.x); for (let i = 0; i <= 8; i++) for (const s of i ? [1, -1] : [1]) { const a = a0 + s * i * 0.35, x = o.x + Math.cos(a) * 0.35 * S, y = o.y + Math.sin(a) * 0.35 * S; if (!free(x, y)) continue; if (o.ang !== undefined && angDiff(a, o.ang) > 0.9) { o.ang = angTurn(o.ang, a, dt * 9); o.turning = 0.16; if (o.dir) o.dir = angToDir(o.ang); return; } const st = 2 * S * dt; o.x += Math.cos(a) * st; o.y += Math.sin(a) * st; o.moving = true; return; }
}
// 走路的人（或狗、別的貓）：前面有誰就提早往旁邊偏一點；已經碰到就貼著邊繞過去
// free(x, y)：那個位置能不能站；sp：走多快（一秒幾個單位）
function bodyWalk(m, L, S, dt, sp, free) {
  bodyWalk1(m, L, S, dt, sp, free); const o = m.o, p = o.bodyP || (o.bodyP = [o.x, o.y]), dx = o.x - p[0], dy = o.y - p[1];
  if (o.moving && o.path && o.path.length && Math.hypot(dx, dy) < 0.3 * S && dx * (o.path[0][0] - o.x) + dy * (o.path[0][1] - o.y) < 0) o.moving = false;   // 被擠得往後退：站著，不要倒著走
  p[0] = o.x; p[1] = o.y;
}
function bodyWalk1(m, L, S, dt, sp, free) {
  const o = m.o, st = sp * dt; if (o.bodyOff > 0) { o.bodyOff -= dt; return; }
  const h = o.path && o.path.length ? Math.atan2(o.path[0][1] - o.y, o.path[0][0] - o.x) : o.ang !== undefined ? o.ang : DIR_ANG[o.dir] || 0, hx = Math.cos(h), hy = Math.sin(h); let hit = null;
  for (const b of L) {
    if (b.o === o || b.o === o.bodyMate) continue;   // 自己牽的狗：狗會讓人，人不用讓狗
    // 要去的地方就在別人腳下：走到旁邊就算到了，不然會一直繞圈圈
    if (o.path && o.path.length && !b.yields) { const p = o.path[0], t = { o: { x: p[0], y: p[1] }, w: m.w, d: m.d }; if (bodyGap(t, b, S) && bodyGap(m, b, S, 0.12)) { o.path[0] = [o.x, o.y]; continue; } }
    const g = bodyGap(m, b, S);
    if (b.o === o.bodyAim) { if (g && free(o.x + g[0], o.y + g[1])) { o.x += g[0]; o.y += g[1]; } continue; }   // 正在追的那一個：直直追過去，碰到就停在旁邊
    if (g) { if (!b.yields && (!hit || g[2] < hit.g[2])) hit = { b, g }; continue; }
    if (!o.moving) continue;
    const rx = b.o.x - o.x, ry = b.o.y - o.y, ah = rx * hx + ry * hy; if (ah <= 0 || ah > 1.7 * S) continue;
    const lat = rx * -hy + ry * hx, wide = (Math.abs(hx) > Math.abs(hy) ? m.d + b.d : m.w + b.w) * S + 0.08 * S; if (Math.abs(lat) > wide) continue;
    // 前面擋著：往比較空的那一邊偏
    let sd = o.bodyT > 0 && o.bodySide ? o.bodySide : lat > 0 ? -1 : 1; const k = 0.75 * st; if (!free(o.x - hy * sd * (k + 0.15 * S), o.y + hx * sd * (k + 0.15 * S))) sd = -sd; const x = o.x - hy * sd * k, y = o.y + hx * sd * k; if (free(x, y)) { o.x = x; o.y = y; o.bodySide = sd; o.bodyT = 0.6; }
  }
  if (o.bodyT > 0) o.bodyT -= dt;
  if (!hit) { o.bodyStuck = Math.max(0, (o.bodyStuck || 0) - dt * 2); return; }
  // 碰到了：退到邊上，再沿著邊滑過去
  const { b, g } = hit, l = Math.hypot(g[0], g[1]) || 1, nx = g[0] / l, ny = g[1] / l, lim = Math.min(l, Math.max(st * 1.6, 0.05 * S)); let sd = o.bodyT > 0 && o.bodySide ? o.bodySide : (nx * hy - ny * hx) > 0 ? 1 : -1, ok = false;
  for (const s of [sd, -sd]) { const tx = -ny * s, ty = nx * s, x = o.x + nx * lim + (o.moving ? tx * st * 0.9 : 0), y = o.y + ny * lim + (o.moving ? ty * st * 0.9 : 0); if (free(x, y)) { o.x = x; o.y = y; o.bodySide = s; o.bodyT = 0.6; ok = true; break; } }
  if (!ok) { const x = o.x + nx * lim, y = o.y + ny * lim; if (free(x, y)) { o.x = x; o.y = y; } }
  // 旁邊是牆、繞不過去：停在原地，不要硬擠
  { const g2 = bodyGap(m, b, S), p = o.bodyP; if (g2 && p && Math.hypot(p[0] - o.x, p[1] - o.y) < 0.3 * S) { const g1 = bodyGap({ o: { x: p[0], y: p[1] }, w: m.w, d: m.d }, b, S); if (!g1 || g1[2] > g2[2] + 1e-4) { o.x = p[0]; o.y = p[1]; o.moving = false; } } }
  o.bodyStuck = (o.bodyStuck || 0) + dt; if (o.bodyStuck > 1.3) { o.bodyStuck = 0; if (!(o.turnBack && o.turnBack(b.o))) o.bodyOff = 1.2; }   // 窄路真的過不去：掉頭走回去；沒辦法掉頭的才側身擠過去，不要兩個都卡死
}
// 玩家的貓：自己走過去撞到人 → 停在旁邊、沿著邊滑過去；free：貓能不能站在那裡。回傳有沒有碰到
function bodyCat(c, L, S, dt, free, was) {
  if (c.bodyOff > 0) { c.bodyOff -= dt; return false; } let hit = false, jam = false;
  for (let it = 0; it < 2; it++) for (const b of L) {
    const m = bodyRec(c, 'cat'), g = bodyGap(m, b, S); if (!g) continue; hit = true; const l = Math.hypot(g[0], g[1]) || 1;
    if (free(c.x + g[0], c.y + g[1])) { c.x += g[0]; c.y += g[1]; continue; }
    // 後面是牆：在對方的邊上找一個站得住的位置
    const ax = (m.w + b.w) * S * 1.01, ay = (m.d + b.d) * S * 1.01, a0 = Math.atan2((c.y - b.o.y) / ay, (c.x - b.o.x) / ax); let ok = false; for (let i = 1; i <= 10 && !ok; i++) for (const s of [1, -1]) { const a = a0 + s * i * 0.16, x = b.o.x + Math.cos(a) * ax, y = b.o.y + Math.sin(a) * ay; if (Math.hypot(x - c.x, y - c.y) < 0.6 * S && free(x, y)) { c.x = x; c.y = y; ok = true; break; } }
    if (!ok && was && free(was[0], was[1]) && !bodyGap({ o: { x: was[0], y: was[1] }, w: m.w, d: m.d }, b, S)) { c.x = was[0]; c.y = was[1]; ok = true; }
    if (!ok) { jam = true; if (b.k !== 'cat' && !b.o.moving && !b.o.role && b.o.kind !== 'static' && (c.bodyStuck || 0) > 0.25) b.o.bodyAside = { x: c.x, y: c.y, t: 0.5 }; }
  }
  c.bodyStuck = jam ? (c.bodyStuck || 0) + dt : Math.max(0, (c.bodyStuck || 0) - dt); if (c.bodyStuck > 0.9) { c.bodyStuck = 0; c.bodyOff = 0.9; }   // 真的夾在牆和人中間：側身擠過去，不要卡死
  return hit;
}

// ---------- 晚上的巷子 ----------
// 路被擋住了：巡邏的人回頭走；去查聲音的人就站在這裡看看
NightNPC.prototype.turnBack = function () { const n = this.route.length; if (this.state === 'investigate') { this.path = []; return true; } if (this.state !== 'route' || n < 2) return false; this.ri = (this.ri + n - 1) % n; this.goTo([this.route[this.ri]], this.baseSpeed); this.setEmote('dots', 1); return true; };
const bodyInside = n => !n || n.hidden || n.state === 'inside';
function nightBodies(sc) {
  const L = []; for (const n of [sc.lin, sc.bo, sc.patrol, sc.butler, ...(sc.party || [])]) if (!bodyInside(n)) L.push(bodyRec(n, 'man'));
  if (sc.temps) for (const k in sc.temps) if (!sc.temps[k].hidden) L.push(bodyRec(sc.temps[k], 'man'));
  if (sc.dog && sc.dog.state !== 'gone') L.push(bodyRec(sc.dog, 'dog')); if (sc.stray && !sc.stray.hidden) L.push(bodyRec(sc.stray, 'dog'));
  const j = sc.jh; if (j && j.state !== 'gone' && j.state !== 'wait') L.push(bodyRec(j, j.j.kind === 'cat' ? 'cat' : 'man')); const r = sc.rival; if (r && r.state !== 'gone' && r.state !== 'wait') L.push(bodyRec(r, 'cat'));
  return L;
}
{
  const sm = NightScene.prototype.simulate;
  NightScene.prototype.simulate = function (realDt, dt) {
    const c = this.cat, was = [c.x, c.y]; sm.call(this, realDt, dt); if (this.mode !== 'play' || this.zone) return;
    const L = nightBodies(this), free = (x, y) => !this.npcSolid(x, y) && !this.npcSolid(x - 4.2, y) && !this.npcSolid(x + 4.2, y), low = !c.top && !c.jump && (c.h || 0) < 0.5 && !c.home, C = bodyRec(c, 'cat');
    if (realDt > 0 && low) { if (c.moving) { if (bodyCat(c, L, TS, realDt, (x, y) => !c.hits(this, x, y), was)) this.findTarget(); } }
    if (realDt > 0 && low && !c.moving && c.pose !== 'belly') for (const b of L) if (!b.o.moving || b.o.role) bodySlip(C, b, TS, 40 * realDt, (x, y) => !c.hits(this, x, y));   // 兩邊都沒在動卻疊在一起（剛跳下來）、或廟會隊伍走過來：貓讓開一點
    if (dt <= 0) return;
    // 林先生牽著小柴：狗繞著人走，不會從腳中間穿過去
    if (this.lin && this.dog) { this.lin.bodyMate = this.dog; if (this.dog.state === 'walk' && !this.lin.hidden) { const m = bodyRec(this.dog, 'dog'), g = bodyGap(m, bodyRec(this.lin, 'man'), TS); if (g) { this.dog.x += g[0]; this.dog.y += g[1]; } } }
    for (const m of L) if (m.o.bodyAside) bodyAside(m, TS, dt, free);
    for (const m of L) { if (m.o.role || !m.o.moving) continue; if (m.o === this.dog && m.o.state === 'walk') continue; m.o.bodyAim = m.o.state === 'chase' ? c : null; bodyWalk(m, low ? L.concat(C) : L, TS, dt, m.o.speed || (m.k === 'dog' ? 40 : 28), free); }   // role：廟會隊伍照隊形走
    // 橘貓跟在後面：不要疊在你或別人身上（牠在撒嬌、蹭人的時候本來就貼著）
    const oc = this.orange; if (oc && realDt > 0 && oc.state === 'follow' && oc.pose !== 'rub' && !oc.ws && (oc.h || 0) < 0.5 && !oc.jump) { const m = bodyRec(oc, 'cat'), m2 = Object.assign({}, m, { w: m.w + 0.14, d: m.d + 0.08 }), ok = (x, y) => !this.solid(x, y); for (const b of low ? [C].concat(L) : L) bodySlip(b === C && c.moving ? m2 : m, b, TS, (oc.moving || c.moving ? 105 : 46) * realDt, ok); }
  };
}
{
  const sc = NightScene.prototype.startCute;
  NightScene.prototype.startCute = function (v) { const r = sc.call(this, v), cu = this.cute, c = this.cat; if (cu && cu.actor && cu.actor.x !== undefined) { const a = cu.actor, dir = c.dir; for (let i = 0; i < 3; i++) if (!bodySlip(bodyRec(a, 'man'), bodyRec(c, 'cat'), TS, 40, (x, y) => !this.solid(x, y) && !this.solid(x - 3, y - 3) && !this.solid(x + 3, y - 3))) break; c.dir = dir; } return r; };
  const uc = NightScene.prototype.updateCute;
  NightScene.prototype.updateCute = function (dt) { const r = uc.call(this, dt), cu = this.cute, c = this.cat; if (cu && cu.actor && c.pose === 'belly') bodySlip(bodyRec(cu.actor, 'man'), bodyRec(c, 'cat'), TS, 24 * dt, (x, y) => !this.solid(x, y)); return r; };
}
// ---------- 白天的花店 ----------
{
  const up = DayScene.prototype.update;
  DayScene.prototype.update = function (dt) {
    const c = this.cat, was = [c.x, c.y]; up.call(this, dt); if (!this.people || !(dt > 0)) return; const low = !c.bed && !c.jump && (c.h || 0) < 0.3;
    const P = this.people.filter(p => !p.hidden).map(p => bodyRec(p, 'man')), hit = (x, y) => !c.hits(this, x, y); if (this.dog) P.push(bodyRec(this.dog, 'dog'));
    // 店裡人多路窄：客人會先繞開花喵，花喵也會讓路給要去櫃台的客人
    if (low && c.moving) bodyCat(c, P, TS, dt, hit, was); const C = bodyRec(c, 'cat'); C.yields = true; if (low && !c.moving && c.pose !== 'belly') for (const b of P) bodySlip(C, b, TS, 60 * dt, hit);
    const free = (x, y) => !this.solid(x, y) && !this.solid(x - 4.2, y) && !this.solid(x + 4.2, y); for (const m of P) if (m.o.moving && m.o.path && m.o.path.length) bodyWalk(m, low ? P.concat(C) : P, TS, dt, m.o.speed || 26, free);
  };
}
// ---------- 其他地方：市場、溫室、花博… 座標是一格一格的 ----------
if (typeof Zone !== 'undefined' && Zone.prototype.update) {
  // 擺攤的、坐著的人：別人走路要繞開他那一格
  const nb = Zone.prototype.npcBlocked; Zone.prototype.npcBlocked = function (x, y) { const at = n => Math.floor(n.x) === Math.floor(x) && Math.floor(n.y) === Math.floor(y); return nb.call(this, x, y) || this.npcs.some(n => n.kind === 'static' && at(n)) || !!(this.aunt && at(this.aunt)); };
  // 窄路上面對面、誰也過不去：找一條不經過對方的路，找不到就掉頭去別的地方
  const bk = Zone.prototype.npcBlocked; Zone.prototype.npcBlocked = function (x, y) { const a = this.bodyNo; return !!(a && a[0] === Math.floor(x) && a[1] === Math.floor(y)) || bk.call(this, x, y); };
  Zone.prototype.bodyTurn = function (n, b) {
    if (n.state === 'chase' || !this.path) return false; this.bodyNo = [Math.floor(b.x), Math.floor(b.y)];
    try {
      const ok = p => p && p.length && (p[0][0] - n.x) * (b.x - n.x) + (p[0][1] - n.y) * (b.y - n.y) <= 0.1, g = n.path && n.path.length ? n.path[n.path.length - 1] : null; let p = g && !this.npcBlocked(Math.floor(g[0]), Math.floor(g[1])) ? this.path(n.x, n.y, g[0], g[1]) : null; if (ok(p)) { n.path = p; return true; }
      for (let i = 0; i < 24; i++) { const x = Math.floor(n.x + (Math.random() - 0.5) * 10), y = Math.floor(n.y + (Math.random() - 0.5) * 10); if (x < 0 || y < 0 || x >= this.w || y >= this.h || this.npcBlocked(x, y)) continue; p = this.path(n.x, n.y, x + 0.5, y + 0.5); if (ok(p) && p.length > 1) { n.path = p; return true; } }
    } finally { this.bodyNo = null; }
    return false;
  };
  const up = Zone.prototype.update;
  Zone.prototype.update = function (dt) {
    const x0 = this.cx, y0 = this.cy; up.call(this, dt); if (this.mini || this.leaving || !this.npcs) return; const c = this.sc.cat, z = this, L = []; for (const n of this.npcs) if (n.x !== undefined && n.kind !== 'win' && !n.hidden) L.push(bodyRec(n, 'man')); if (this.aunt) L.push(bodyRec(this.aunt, 'man')); if (this.dog && this.dog.x !== undefined) L.push(bodyRec(this.dog, 'dog'));
    const q = this.bodyQ || (this.bodyQ = { get x() { return z.cx; }, set x(v) { z.cx = v; }, get y() { return z.cy; }, set y(v) { z.cy = v; } }); q.dir = c.dir; q.box = c.box;
    if (c.moving && L.length) bodyCat(q, L, 1, dt, (x, y) => !this.catSolid(x, y), Math.hypot(this.cx - x0, this.cy - y0) < 1 ? [x0, y0] : null);
    const free = (x, y) => !this.solidAt(x, y), C = bodyRec(q, 'cat'); if (!c.moving && c.pose !== 'belly' && !c.box) for (const b of L) if (!b.o.moving && bodySlip(C, b, 1, 3 * dt, (x, y) => !this.catSolid(x, y))) c.nudgeAt = q.nudgeAt;
    for (const m of L) if (m.o.bodyAside) bodyAside(m, 1, dt, free); for (const m of L) if (m.o.moving) { const o = m.o; if (!o.turnBack && m.k === 'man') o.turnBack = b => this.bodyTurn(o, b); m.o.bodyAim = m.o.state === 'chase' ? q : null; bodyWalk(m, L.concat(C), 1, dt, m.o.speed || 1.4, free); }
    if (this.rats) for (const r of this.rats) if (r.state !== 'gone') bodySlip({ o: r, w: 0.2, d: 0.1 }, C, 1, 4 * dt, free);   // 老鼠從旁邊鑽過去
  };
}
if (typeof Expo !== 'undefined') {
  const up = Expo.prototype.update;
  Expo.prototype.update = function (dt) {
    const x0 = this.cx, y0 = this.cy; up.call(this, dt); const c = this.sc.cat; if (this.leaving || this.pose || !this.g) return; dt = Math.min(dt, 0.05);
    const L = this.g.map(g => bodyRec(g, 'man')), z = this, q = { get x() { return z.cx; }, set x(v) { z.cx = v; }, get y() { return z.cy; }, set y(v) { z.cy = v; }, dir: c.dir, bodyOff: c.bodyOff, bodyStuck: c.bodyStuck }, free = (x, y) => !this.solid(x, y);
    if (c.moving) { bodyCat(q, L, 1, dt, free, Math.hypot(this.cx - x0, this.cy - y0) < 1 ? [x0, y0] : null); c.bodyOff = q.bodyOff; c.bodyStuck = q.bodyStuck; c.x = this.cx * TS; c.y = this.cy * TS; }
    const C = bodyRec(q, 'cat'); for (const m of L) if (m.o.moving) bodyWalk(m, L.concat(C), 1, dt, 1.35, free);
  };
}
// ---------- 屋頂任務：側面看的關卡。撞到保全會被擋住，他馬上就會發現你；要過去就用跳的、爬的，或躲起來等他走過去 ----------
if (typeof Heist !== 'undefined') {
  const up = Heist.prototype.update;
  Heist.prototype.update = function (dt) {
    const r = up.call(this, dt), g = !this.leaving && this.watch ? this.watch.find(w => w.kind === 'guard') : null; if (!g) return r;
    const d = this.cx - g.x, R = 0.56; if (this.cy < g.y - 1.1 || Math.abs(d) >= R || this.hidden() || this.cat.inv > 0) { this.gSide = Math.sign(d) || 1; return r; }
    const s = this.gSide || Math.sign(d) || 1; this.cx = g.x + s * R; if (this.vx * s < 0) this.vx = 0; if (g.state !== 'chase') { g.s = (g.s || 0) + dt * 4; if (g.s >= 1) g.s = 1.1; } return r;
  };
}
// ---------- 貓貼著牆 ----------
// 走路的時候位置只看腳下，鼻子、尾巴會伸到牆裡。畫的時候照身體真正的長度往後站一點，鼻子剛好碰到牆（真正的位置不變，路還是一樣寬）
function catBack(c, solid, dt, x = c.x, y = c.y, comp = true) {
  const r = c.rig, e = r && r.ext; let t = 0, tight = false;
  if (e && !c.jump && !c.top && !c.box && !c.bed && !c.home && (c.h || 0) < 0.05) {
    const far = s => { for (let d = 3; d < 13; d += 0.5) if (solid(x + s * d, y - 2)) return d - 0.4; return 13; }, R = far(1), L = far(-1), nr = Math.max(0, e[1] - R), nl = Math.max(0, -e[0] - L);
    if (nr || nl) { const room = R + L - (e[1] - e[0]); tight = room < 0; t = clamp(tight ? (R - L - e[1] - e[0]) / 2 : nr ? -nr : nl, -4.5, 4.5); }   // 前後都是牆、塞不下：擺在正中間，身體再轉斜一點（tight）
  }
  c.tight = tight; const k = Math.min(1, (dt || 0.016) * (c.moving ? 30 : 11)); c.wsx = (c.wsx || 0) + (t - (c.wsx || 0)) * k; if (Math.abs(c.wsx) < 0.02) c.wsx = 0;
  const dx = c.wsx; if (comp) { if (r && r.lx !== undefined) r.lx += dx - (c.wsp || 0); c.wsp = dx; } return dx;   // 骨架看的是移動速度：這一點點挪動不能算進去
}
const bodySolid = () => { const s = G.scene; if (s && s.zone && s.zone.id === 'expo') return (x, y) => s.zone.solid(x / TS, y / TS); return s && !s.zone && s.solid && (s.kind === 'night' || s.kind === 'day') ? (x, y) => s.solid(x, y) : null; };
{
  const cs = catSprites; catSprites = function (F, c, o) { const f = bodySolid(), dx = f ? catBack(c, f, R3.dt) : 0; if (!dx) return cs(F, c, o); c.x += dx; try { return cs(F, c, o); } finally { c.x -= dx; } };
  const r3 = NightScene.prototype.render3D; NightScene.prototype.render3D = function () { const oc = this.orange, f = oc && !this.zone ? bodySolid() : null, dx = f ? catBack(oc, f, R3.dt) : 0; if (!dx) return r3.call(this); oc.x += dx; try { return r3.call(this); } finally { oc.x -= dx; } };
}
