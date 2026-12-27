// ================= 躲到車底、桌子底下：貓的眼睛高度，只看得到巨人的鞋子 =================
// 走進車底（或桌子底下）慢下來 → 鏡頭降到貓的眼睛高度，從底下往外看，只看得到鞋子和小腿走來走去。
// 有人起疑心：走過來、跪下去、歪著頭拿手電筒往裡面照。光會被輪子擋住，躲到輪子的影子裡就照不到；
// 桌子底下沒有東西可以擋，趁他跪著看不到外面，從另一邊溜出去。
// 位置都用格子：x0,x1,z0,z1 從上面看佔的範圍；wheels 擋得住光的輪子；posts 桌腳；cx,cz 貓趴的那條線；back 鏡頭離貓多遠；spots 會有人跪下來看的地方
const HIDES = {
  truck: { k: 'truck', name: '車底', cx: 11.45, cz: 22.1, x0: 9.95, x1: 12.95, z0: 21.4, z1: 22.8, top: 1.82, gap: 0.6, back: 1.5, wheels: [-0.84, 0.89].flatMap(x => [-0.525, 0.525].map(z => [11.45 + x, 22.1 + z, 0.3, 0.115])), posts: [], spots: [10.42, 11.2, 12.62] },
  tea: { k: 'tea', name: '泡茶桌底下', cx: 11.6, cz: 34.55, x0: 10.85, x1: 12.35, z0: 34.0, z1: 35.1, top: 0.66, gap: 0.55, back: 1.2, wheels: [], posts: [[-0.66, -0.46], [0.66, -0.46], [-0.66, 0.46], [0.66, 0.46]].map(p => [11.6 + p[0], 34.55 + p[1], 0.06, 0.05]), spots: [11.18, 12.02], stools: [[10.98, 35.4, 0.2], [12.24, 35.42, -0.35]] },
};
const LOW_EY = 0.25, LOW_FOV = 1.45, LOW_SP = 15;   // 鏡頭多高、多廣、在底下爬多快
const lowK = sc => sc.low ? sc.low.k : 0, lowOn = sc => !!(sc.low && sc.low.k > 0.4 && sc.cat.und);
const peekDown = n => !!(n && n.peek && n.peek.ph !== 'go');
const NO_HIDES = [];
function hidesOf(sc) { if (!R3.on || !MDL.has('truck')) return NO_HIDES; if (!sc.hides) sc.hides = [sc.event === 'bbq' ? null : HIDES.truck, HIDES.tea].filter(Boolean); return sc.hides; }   // 沒有立體畫面的時候沒有車子
function hideAt(sc, x, y) { const X = x / TS, Z = y / TS; for (const h of hidesOf(sc)) if (X > h.x0 + 0.06 && X < h.x1 - 0.06 && Z > h.z0 + 0.1 && Z < h.z1) return h; return null; }

// ---------- 擋路：人繞著車子和桌子走；貓鑽得進去，只有輪子和桌腳過不去 ----------
{
  const ns = NightScene.prototype.npcSolid;
  NightScene.prototype.npcSolid = function (x, y) { if (ns.call(this, x, y)) return true; const X = x / TS, Z = y / TS; for (const h of hidesOf(this)) if (X > h.x0 - 0.04 && X < h.x1 + 0.04 && Z > h.z0 - 0.16 && Z < h.z1 + 0.16) return true; return false; };
  const nb = nightBodies;
  nightBodies = function (sc) {
    const L = nb(sc); if (sc.kind !== 'night') return L;
    for (const h of hidesOf(sc)) {
      if (!h.solids) h.solids = [...h.wheels, ...h.posts].map(([x, z, w, d]) => ({ o: { x: x * TS, y: z * TS, role: 'prop', moving: false }, k: 'prop', w, d })).concat((h.stools || []).map(([x, z]) => ({ o: { x: x * TS, y: z * TS, role: 'prop', moving: false }, k: 'prop', w: 0.2, d: 0.15 })));
      if (Math.abs(sc.cat.y / TS - h.cz) < 5) L.push(...h.solids);
    }
    return L;
  };
  // 直直走會撞到車子、桌子、盆栽的話：先找一條繞過去的路
  const gt = NightNPC.prototype.goTo;
  NightNPC.prototype.goTo = function (pts, speed, cb) {
    const sc = homeLive(); if (sc && sc.isHome) { const p = pts[pts.length - 1], r = walkRound(sc, this, p[0], p[1]); if (r) pts = r; } else if (sc && sc.kind === 'night' && sc.hides && pts.length === 1 && !sc.zone) { const p = pts[0], h = hidesOf(sc).find(q => segBox(this.x / TS, this.y / TS, p[0] / TS, p[1] / TS, q.x0 - 0.3, q.z0 - 0.16, q.x1 + 0.3, q.z1 + 0.16)); if (h || this.state === 'investigate' || this.state === 'peek') { const r = walkRound(sc, this, p[0], p[1]); if (r) pts = r; } }
    return gt.call(this, pts, speed, cb);
  };
}
function segBox(ax, ay, bx, by, x0, y0, x1, y1) {
  let t0 = 0, t1 = 1; const dx = bx - ax, dy = by - ay;
  for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) { if (Math.abs(p) < 1e-9) { if (q < 0) return false; continue; } const r = q / p; if (p < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); if (t0 > t1) return false; }
  return true;
}
// 半格一點的方格上找路，再把彎拉直
function walkRound(sc, n, x1, y1) {
  const free = (x, y) => !sc.npcSolid(x, y) && !sc.npcSolid(x - 3.6, y) && !sc.npcSolid(x + 3.6, y), clear = (a, b, c, d) => { const N = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 2.5)); for (let i = 1; i < N; i++) if (!free(a + (c - a) * i / N, b + (d - b) * i / N)) return false; return true; };
  if (clear(n.x, n.y, x1, y1)) return null;
  const S = TS / 2, W = sc.map.w * 2, H = sc.map.h * 2, B = n.bounds, ok = (i, j) => { const x = (i + 0.5) * S, y = (j + 0.5) * S; return i >= 0 && j >= 0 && i < W && j < H && (!B || (x > B[0] - S && x < B[2] + S && y > B[1] - S && y < B[3] + S)) && free(x, y); };
  const near = (x, y) => { const ci = Math.floor(x / S), cj = Math.floor(y / S); let b = null, bd = 1e9; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (ok(ci + i, cj + j)) { const d = Math.hypot((ci + i + 0.5) * S - x, (cj + j + 0.5) * S - y); if (d < bd) { bd = d; b = [ci + i, cj + j]; } } return b; };
  const wide = (x, y) => { let b = null, bd = 1e9; for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) if (ok(i, j)) { const d = Math.hypot((i + 0.5) * S - x, (j + 0.5) * S - y); if (d < bd) { bd = d; b = [i, j]; } } return b; };
  const a = near(n.x, n.y) || (sc.isHome && wide(n.x, n.y)), b = near(x1, y1) || (sc.isHome && wide(x1, y1)); if (!a || !b) return null; const key = (i, j) => j * W + i, prev = new Map([[key(...a), -1]]), Q = [a]; let hit = false;
  for (let q = 0; q < Q.length && q < 2600; q++) { const [i, j] = Q[q]; if (i === b[0] && j === b[1]) { hit = true; break; } for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = key(i + u, j + v); if (prev.has(k) || !ok(i + u, j + v) || (u && v && (!ok(i + u, j) || !ok(i, j + v)))) continue; prev.set(k, key(i, j)); Q.push([i + u, j + v]); } }
  let e = b, last = [[x1, y1]]; if (!hit) { if (!sc.isHome) return null; let bd = 1e9; for (const q of Q) { const d = Math.hypot(q[0] - b[0], q[1] - b[1]); if (d < bd) { bd = d; e = q; } } last = []; }   // 在屋子裡走不到：走到最靠近的地方就好，絕對不要直直穿過牆
  const P = last; for (let k = key(...e); k !== -1; k = prev.get(k)) P.push([(k % W + 0.5) * S, (Math.floor(k / W) + 0.5) * S]); P.reverse();
  const out = []; let c = [n.x, n.y], i = 0; while (i < P.length) { let j = P.length - 1; while (j > i && !clear(c[0], c[1], P[j][0], P[j][1])) j--; out.push(P[j]); c = P[j]; i = j + 1; } return out;
}

// ---------- 趴下去、鑽出來 ----------
{
  const mv = Cat.prototype.move;
  Cat.prototype.move = function (dt, scene, run) {
    if (scene.kind !== 'night' || scene.zone) return mv.call(this, dt, scene, run);
    const L = scene.low || (scene.low = { k: 0, t: 0, h: null, out: 0, side: 0, go: null, off: 0, ex: 0, lit: 0 }), h = !this.top && !this.jump && (this.h || 0) < 0.3 && !this.box ? hideAt(scene, this.x, this.y) : null; this.und = h; if (L.off > 0) L.off -= dt;
    if (L.go) {   // 鑽出去：不管搖桿，先把這一步走完
      L.go.t -= dt; const g = L.go; this.t += dt; this.moving = true; this.running = false; this.dir = g.x ? (g.x > 0 ? 'right' : 'left') : g.y > 0 ? 'down' : 'up'; const nx = this.x + g.x * 34 * dt, ny = this.y + g.y * 34 * dt; if (!this.hits(scene, nx, this.y)) this.x = nx; if (!this.hits(scene, this.x, ny)) this.y = ny; this.updateIdle(dt); if (g.t <= 0 || (!h && g.t < 0.32)) { L.go = null; L.off = 0.7; } return;
    }
    if (!(h && L.k > 0.35 && scene.mode === 'play')) { if (!h || run || L.off > 0) return mv.call(this, dt, scene, run); const w = this.walkMul; this.walkMul = (w || 1) * 0.5; const r = mv.call(this, dt, scene, run); this.walkMul = w; return r; }   // 剛鑽進去：壓低身體慢下來，才不會一下子就從另一邊走出去
    // 在底下：左右爬；上下推久一點就鑽出去；到底了還一直推也會鑽出去
    const v = Input.vector(), ax = Math.abs(v.x) * v.mag, ay = Math.abs(v.y) * v.mag; this.t += dt; this.running = false; this.creep = false; if (this.pose === 'loaf' && v.mag > 0.15) this.pose = null;
    if (ay < 0.25) L.free = true;   // 一路推著搖桿走進來的：先放開，再推一次才會鑽出去
    L.out = L.free && ay > 0.5 && ay > ax * 1.3 ? L.out + dt : 0; if (L.out > 0.2) { hideLeave(scene, 0, Math.sign(v.y)); return; }
    const x0 = (h.x0 + 0.32) * TS, x1 = (h.x1 - 0.32) * TS, sp = ax > 0.12 ? Math.sign(v.x) * LOW_SP * (0.55 + 0.45 * Math.min(1, ax / 0.7)) : 0; this.moving = sp !== 0; if (this.moving) this.dir = sp > 0 ? 'right' : 'left';
    this.x = clamp(this.x + sp * dt, Math.min(x0, this.x), Math.max(x1, this.x)); const atEnd = (sp < 0 && this.x <= x0 + 0.2) || (sp > 0 && this.x >= x1 - 0.2); if (atEnd) this.moving = false; L.side = atEnd && ax > 0.6 ? L.side + dt : 0; if (L.side > 0.4) { hideLeave(scene, Math.sign(sp), 0); return; }
    this.y += (h.cz * TS - this.y) * (1 - Math.exp(-dt * 5)); this.updateIdle(dt);
  };
}
function hideLeave(sc, x, y) {
  const L = sc.low, c = sc.cat, h = c.und; if (!h || L.go) return; if (!x && !y) { const n = peekersOf(sc).filter(q => Math.hypot(q.x - c.x, q.y - c.y) < 5 * TS).sort((a, b) => dist(a.x, a.y, c.x, c.y) - dist(b.x, b.y, c.x, c.y))[0]; y = n && n.y > c.y ? -1 : 1; }
  if (y) { // 前面是輪子的話，先往旁邊挪到輪子中間
    for (const w of h.wheels) if (Math.sign(w[1] - h.cz) === y && Math.abs(c.x / TS - w[0]) < w[2] + 0.3) c.x = (w[0] + Math.sign(c.x / TS - w[0] || (h.cx - w[0])) * (w[2] + 0.31)) * TS;
  }
  L.go = { x, y, t: 0.9 }; L.out = L.side = 0; if (sc.waiting) sc.stopWait(); SFX.play('step');
}
{
  const sm = NightScene.prototype.simulate;
  NightScene.prototype.simulate = function (realDt, dt) { sm.call(this, realDt, dt); if (realDt > 0) hideTick(this, realDt); if (dt > 0 && this.mode === 'play' && !this.zone) hideWatch(this, dt); };
  const cs = NightScene.prototype.canSee;
  NightScene.prototype.canSee = function (v) { if (this.cat.und || peekDown(v)) return false; return cs.call(this, v); };   // 底下黑黑的看不到；跪在地上的人只看得到車底
  const ft = NightScene.prototype.findTarget;
  NightScene.prototype.findTarget = function () { ft.call(this); if (this.mode === 'play' && lowOn(this)) { this.target = { kind: 'leave' }; UI.setAction('鑽出去'); } };
  const oa = NightScene.prototype.onAction;
  NightScene.prototype.onAction = function () { if (this.mode === 'play' && this.target && this.target.kind === 'leave') { hideLeave(this, 0, 0); return; } return oa.call(this); };
  const os = NightScene.prototype.onSkill;
  NightScene.prototype.onSkill = function (id) { if (id === 'box' && this.cat.und && !this.cat.box) { SFX.play('nope'); UI.toast(this.cat.und.name + '太矮了，紙箱塞不進來'); return; } return os.call(this, id); };
}
function hideTick(sc, dt) {
  const L = sc.low, c = sc.cat; if (!L) return; const h = c.und; if (h) L.h = h; else L.free = false;
  L.t = h && !c.running ? L.t + dt : h ? L.t * 0.9 : 0; const on = h && !L.go && L.off <= 0 && sc.mode === 'play' && (L.k > 0.05 || L.t > 0.16); L.k = clamp(L.k + (on ? dt / 0.62 : -dt / 0.4), 0, 1);
  if (on && L.k > 0.9 && !sc.tips.low) { sc.tips.low = 1; UI.toast(h.tip || h.k === 'truck' && '貓的眼睛只看得到鞋子。左右爬，往上或往下推就鑽出去' || '桌子底下很安全……暫時。往上或往下推就鑽出去', 3600); }
  if (!h && !sc.tips.lowNear && sc.mode === 'play' && !c.top) for (const q of hidesOf(sc)) if (Math.abs(c.x / TS - q.cx) < 2.1 && Math.abs(c.y / TS - q.cz) < 1.5) { sc.tips.lowNear = 1; UI.toast(q.name + '躲得進去！走過去就會趴下來', 2800); }
  dropsTick(sc, dt);
}

// ---------- 起疑心的人：走過來、跪下、照一照 ----------
const PEEKER = {   // sp 光掃多快（弧度／秒）、rec 照到多久會認出來（秒）、again 會不會再看一次、say 說的話
  lin: { sp: 0.62, rec: 0.85, again: 0.25, a: ['小柴，你聞到什麼？', '嗯？底下有東西？'], no: ['……應該是我看錯了。', '沒有啊。小柴，走了。'], yes: '原來是你這隻貓！', oc: '小柴，是你的朋友啦。', shoe: '布鞋，旁邊還有四隻小短腿……是林先生和小柴' },
  patrol: { sp: 0.85, rec: 0.7, again: 0.8, a: ['嘿，誰在底下？', '巡守隊檢查！'], no: ['怪了，明明有聲音……', '沒事沒事，繼續巡。'], yes: '抓～到～了！', oc: '喔，是橘貓啊。沒事沒事。', shoe: '黑色的大頭鞋，一步一步很用力……是里長' },
  bo: { sp: 0.42, rec: 1.25, again: 0.35, a: ['欸？桌子底下怎麼有尾巴？', '是我的拖鞋掉了嗎？'], no: ['唉，老花眼囉……', '沒有啊，奇怪捏。'], yes: '哎唷，是你這隻花貓！', oc: '是橘仔喔～睡這裡會著涼啦。', shoe: '藍白拖……是阿伯' },
  butler: { sp: 0.7, rec: 0.75, again: 0.5, a: ['失禮了，請問哪位？'], no: ['……是我多心了。'], yes: '……失禮了，貓先生。', oc: '……原來是隻橘貓。打擾了。', shoe: '擦得會反光的皮鞋……是管家' },
};
const peekKey = n => n.key === 'chief' ? 'patrol' : n.key, peekersOf = sc => (sc.folk || [sc.lin, sc.bo, sc.patrol, sc.butler]).filter(n => n && !n.hidden && n.state !== 'inside' && (!sc.isHome || sc.fl(n.y / TS) === sc.floor));
const inBounds = (n, x, y) => !n.bounds || (x > n.bounds[0] - 1 && x < n.bounds[2] + 1 && y > n.bounds[1] - 1 && y < n.bounds[3] + 1);
function hideWatch(sc, dt) {
  const c = sc.cat, W = sc.hideW || (sc.hideW = { cool: 0, t: 0, n: 0, far: 0 }), h = c.und; if (W.cool > 0) W.cool -= dt; if (peekersOf(sc).some(n => n.peek)) return;
  if (!h) { W.t = 0; for (const n of peekersOf(sc)) if (n.susp > 0.3) n.sawAt = sc.time; return; }
  W.t += dt; if (h.nopeek || (sc.event === 'bbq' && h.k !== 'tea')) return;
  for (const n of peekersOf(sc)) {
    if (!PEEKER[peekKey(n)] || n.state === 'pet' || n.state === 'gohome' || sc.lookUp) continue; const sy = (h.z0 - 0.42) * TS, d = Math.hypot(n.x - h.cx * TS, n.y - h.cz * TS) / TS; if (d > 7 || !inBounds(n, h.cx * TS, sy)) continue;
    // 剛剛看到你鑽進去的、聽到聲音過來找的：一定會彎下來看；只是路過的：偶爾好奇
    const saw = n.state === 'alert' || n.state === 'look' || n.state === 'investigate' || (n.sawAt !== undefined && sc.time - n.sawAt < 9), pass = (sc.isHome ? n.state === 'live' && n.moving && n.nosy && d < 1.9 : n.state === 'route' && d < 5) && W.t > (W.n ? 3.5 : 1.8) && W.cool <= 0;
    if (saw ? W.t > 0.7 && W.cool < 9 : pass) { startPeek(sc, n, h, saw); return; }
  }
}
function startPeek(sc, n, h, saw) {
  const c = sc.cat, W = sc.hideW; W.n++; W.cool = 99; if (sc.waiting) { sc.stopWait(); }
  let xs = h.spots.slice().sort((a, b) => Math.abs(a * TS - c.x) - Math.abs(b * TS - c.x)), x = saw ? xs[0] : W.n === 1 && h.k === 'truck' ? 11.2 : pick(xs);
  if (saw && sc.isHome) { const cx = c.x / TS, s = c.dir === 'left' ? 1 : -1, y = (h.z0 - 0.42) * TS; for (const o of [0.62 * s, -0.62 * s, 0.4 * s, -0.4 * s]) { const X = cx + o; if (X > h.x0 + 0.3 && X < h.x1 - 0.3 && !sc.npcSolid(X * TS, y)) { x = X; break; } } }   // 蹲在貓的旁邊，臉才不會被貓擋住
  n.state = 'peek'; n.susp = Math.min(n.susp, 0.3); n.sawAt = undefined; n.peek = { h, x: x * TS, y: (h.z0 - 0.42) * TS, ph: 'go', t: 0, saw, n: 0, ex: 0, lit: 0, a: 0, dir: 1, seen: false, P: PEEKER[peekKey(n)] }; n.goTo([[n.peek.x, n.peek.y]], n.baseSpeed * (saw ? 1.25 : 1)); if (saw) n.setEmote('q', 1);
}
const peekSay = (n, s, d = 1.7) => { n.peekSay = { s, t: 0, d }; };
{
  const up = NightNPC.prototype.update;
  NightNPC.prototype.update = function (dt, sc) {
    if (this.peekSay) { this.peekSay.t += dt; if (this.peekSay.t > this.peekSay.d) this.peekSay = null; }
    if (this.peek && this.state !== 'peek') { endPeek(sc, this); } if (!this.peek) return up.call(this, dt, sc); Human.prototype.update.call(this, dt); peekStep(this, dt, sc);
  };
  const he = NightNPC.prototype.hear;
  NightNPC.prototype.hear = function (x, y, scene, em) { if (!this.peek) return he.call(this, x, y, scene, em); const P = this.peek; if (P.ph === 'scan' && scene.cat.und === P.h) { P.a += clamp(beamTo(P, x / TS) - P.a, -0.5, 0.5); this.setEmote('ex', 0.5); } return true; };   // 蹲著看的時候聽到聲音：光馬上掃過來
}
// 手電筒在哪、照到 x 那裡要轉幾度（0＝正南邊，往右是正的）
const beamS = P => P.hang ? -1 : 1, beamO = P => P.hang ? [P.x / TS + P.hand, P.h.z1 + 0.05] : [P.x / TS - 0.22, P.h.z0 - 0.05], beamTo = (P, X, Z) => { const [ox, oz] = beamO(P); return Math.atan2(X - ox, ((Z === undefined ? P.h.cz : Z) - oz) * beamS(P)); };   // hang：從床上倒掛下來照，光是往裡面（北邊）照的
const BEAM_HALF = 0.21;
function peekStep(n, dt, sc) {
  const P = n.peek, c = sc.cat, h = P.h; P.t += dt; const next = ph => { P.ph = ph; P.t = 0; }, south = () => { n.moving = false; if (angDiff(n.ang, Math.PI / 2) > 0.02) { n.ang = angTurn(n.ang, Math.PI / 2, dt * 7); n.turning = 0.16; } n.dir = 'down'; }, mood = (e, p) => { n.mood = { e, p }; n.moodT = 0.3; };
  if (P.ph === 'go') { if (n.stepPath(dt)) { next('stand'); if (Math.hypot(n.x - P.x, n.y - P.y) > 0.5 * TS) { endPeek(sc, n); n.resume(); return; } P.x = n.x; P.y = n.y; } else if (P.t > 9) { endPeek(sc, n); n.resume(); } return; }
  south();
  if (P.ph === 'stand') { mood('doubt', 'idle'); if (P.t > 0.35 && !P.said) { P.said = 1; peekSay(n, pick(P.P.a).replace('桌子', { bed: '床', bbench: '椅子', truck: '車子', sofa: '沙發' }[P.h.k] || '桌子'), 1.6); SFX.play('q'); } if (P.t > 1.0) { next('kneel'); } }
  else if (P.ph === 'kneel') {
    mood('doubt', P.t < 0.34 ? 'kneel' : 'under'); if (P.t > 0.2 && !P.thud) { P.thud = 1; SFX.tone(66, 0.12, { type: 'sine', vol: 0.2, to: 40 }); if (sc.cview) sc.cview.sh = Math.max(sc.cview.sh, 0.03); sc.lowDust = { x: n.x / TS, z: n.y / TS + 0.1, t: 0 }; }
    if (P.t > 0.8) { next('scan'); P.lim = 1.1; P.a = c.und === h ? (beamTo(P, c.x / TS) > 0 ? -P.lim : P.lim) : -P.lim; P.dir = -Math.sign(P.a); P.turns = 0; SFX.tone(1900, 0.03, { vol: 0.12, type: 'square' }); if (!sc.tips.peek) { sc.tips.peek = 1; UI.toast(h.k === 'truck' ? '手電筒照進來了！躲到輪子的影子裡' : `${h.name}沒地方擋！趁${heOf(n.key)}蹲著，從另一邊溜出去`, 3400); } }
  } else if (P.ph === 'scan') {
    mood(P.ex > 0.35 ? 'shock' : 'doubt', 'under'); const here = c.und === h && sc.mode === 'play', lit = here ? beamLit(sc, P) : 0; P.lit += (lit - P.lit) * Math.min(1, dt * 14);
    if (lit > 0.3) { P.stick = 0.55; P.ex = Math.min(1, P.ex + dt / P.P.rec * (0.45 + 0.55 * lit) * (c.moving ? 1 : 0.8)); if (!P.seen) { P.seen = true; SFX.tone(990, 0.08, { vol: 0.12 }); } } else { P.stick = Math.max(0, (P.stick || 0) - dt); P.ex = Math.max(0, P.ex - dt * 0.55); if (P.ex <= 0) P.seen = false; }
    // 光照到的是橘貓、不是你：他以為是橘貓在作怪，看一看就走了（所以讓橘貓待在你跟他中間）
    const oc = sc.orange, od = here && lit < 0.05 && (P.stick || 0) <= 0 && oc && oc.state === 'follow' && oc.und === h && beamLit(sc, P, oc) > 0.3; P.ol = od ? (P.ol || 0) + dt : Math.max(0, (P.ol || 0) - dt * 0.6);
    if (P.ol > (P.saw ? 1.1 : 0.7)) { next('up'); P.end = 1; P.oc = 1; peekSay(n, P.P.oc, 2.1); n.setEmote('heart', 1.2); oc.setEmote('heart', 1.6); SFX.play('meowO'); hideWin(sc, n, P); if (!sc.tips.ocDecoy) { sc.tips.ocDecoy = 1; UI.toast(`${heOf(n.key)}只看到橘貓！橘貓幫你頂替了`, 3000); } return; }
    if (P.stick > 0 && here) { const w = beamTo(P, c.x / TS); P.a += clamp(w - P.a, -0.78 * dt, 0.78 * dt); }   // 好像看到什麼：光慢慢跟過來
    else if (od) P.a += clamp(beamTo(P, oc.x / TS) - P.a, -0.5 * dt, 0.5 * dt);
    else { P.a += P.dir * P.P.sp * dt; if (Math.abs(P.a) > P.lim && Math.sign(P.a) === P.dir) { P.a = P.lim * P.dir; P.hold = (P.hold || 0) + dt; if (P.hold > 0.3) { P.hold = 0; P.dir = -P.dir; P.turns++; } } }
    P.hb = (P.hb || 0) - dt; if (here && P.hb <= 0) { P.hb = lerp(0.95, 0.42, P.ex); [0, 0.13].forEach((d, i) => SFX.tone(58 - i * 6, 0.1, { type: 'sine', vol: 0.16 + 0.12 * P.ex, delay: d, to: 40 })); }
    if (P.ex >= 1) { next('found'); peekSay(n, P.P.yes, 2.2); SFX.play('ex'); vibrate([60, 40, 60]); return; }
    if (P.light && !here) { P.lt = (P.lt || 0) + dt; if (P.lt > 1.1) { next('up'); P.end = 1; peekSay(n, '欸？燈怎麼亮了？', 1.5); return; } }
    if (P.turns >= (P.saw ? 2 : 1) && (P.stick || 0) <= 0 || P.t > 9 || (!here && P.t > 2.6)) next('up');
  } else if (P.ph === 'found') { mood('shock', 'under'); if (c.und === h) c.moving = false; if (P.t > 1.0) { if (sc.mode === 'play' && c.und === h) hidePull(sc, n); else { endPeek(sc, n); n.resume(); } } }
  else if (P.ph === 'up') {
    mood('think', P.t < 0.25 ? 'kneel' : 'idle'); const here = c.und === h && sc.mode === 'play'; if (P.t > 0.4 && !P.end) {
      P.end = 1; if (!P.n && Math.random() < P.P.again && here && h.spots.length > 1) { P.more = 1; peekSay(n, '再看一下那邊……', 1.5); } else peekSay(n, pick(P.P.no), 1.9);
      if (here && !P.more) hideWin(sc, n, P);
    }
    if (P.more && P.t > 1.1) { const xs = h.spots.filter(x => Math.abs(x * TS - P.x) > 0.6 * TS), x = xs.sort((a, b) => Math.abs(a * TS - c.x) - Math.abs(b * TS - c.x))[0] * TS; Object.assign(P, { x, ph: 'go', t: 0, n: 1, more: 0, end: 0, said: 1, thud: 0, ex: 0, lit: 0, stick: 0, seen: false }); n.goTo([[x, P.y]], n.baseSpeed); return; }
    if (!P.more && P.t > 1.3) { endPeek(sc, n); n.resume(); }
  }
}
function endPeek(sc, n) { n.peek = null; n.mood = null; n.moodT = 0; if (n.state === 'peek') n.state = 'route'; if (sc.hideW) sc.hideW.cool = 13 + Math.random() * 8; if (n.mrig) n.mrig.torchD = null; }
// 光照到貓的哪裡（0～1）：頭、身體、屁股三個點，看有沒有被輪子擋住
function beamLit(sc, P, c = sc.cat) {
  const [ox, oz] = beamO(P), X = c.x / TS, Z = c.y / TS, s = c.dir === 'left' ? -1 : c.dir === 'right' ? 1 : 0; let k = 0;
  for (const q of [-0.26, 0, 0.26]) { const x = X + q * (s || 0.5), a = Math.atan2(x - ox, (Z - oz) * beamS(P)); if (Math.abs(a - P.a) < BEAM_HALF && (!P.hang || Math.hypot(x - ox, Z - oz) < 2.4) && !P.h.wheels.some(w => segBox(ox, oz, x, Z, w[0] - w[2], w[1] - w[3], w[0] + w[2], w[1] + w[3]))) k += 1 / 3; }
  return k;
}
// 躲過了：口袋裡的東西會掉出來
function hideWin(sc, n, P) {
  const run = sc.run; run.stats.dodge = (run.stats.dodge || 0) + 1; if (typeof moonGauge === 'function') moonGauge(sc, 10); SFX.play('heart'); sc.lowWin = { t: 0 }; if (!P.seen && Math.random() > 0.65 && run.stats.dodge > 1) return;
  const k = run.stats.dodge === 1 || Math.random() < 0.7 ? 'can' : 'coin'; (sc.drops || (sc.drops = [])).push({ x: clamp(n.x / TS + 0.28, P.h.x0 + 0.5, P.h.x1 - 0.5), z: P.h.z0 + 0.16, y: 0.5, vy: 0.4, k, t: 0, r: 0, he: heOf(n.key) });
}
function dropsTick(sc, dt) {
  const c = sc.cat; for (const d of sc.drops || []) { d.t += dt; if (!d.on) { d.vy -= 7 * dt; d.y += d.vy * dt; d.r += dt * 9; if (d.y < 0.06) { d.y = 0.06; if (Math.abs(d.vy) > 0.5) { d.vy = -d.vy * 0.42; SFX.tone(d.k === 'can' ? 900 : 1700, 0.06, { vol: 0.1, type: 'triangle' }); } else { d.on = 1; d.r = 0; } } } if (d.t > 0.7 && !d.got && Math.abs(c.x / TS - d.x) < 0.42 && Math.abs(c.y / TS - d.z) < 0.85 && !c.top) { d.got = 1; if (d.k === 'can') { sc.run.cans += 2; UI.toast(`${d.he || '他'}口袋掉出來的罐罐！＋2 罐`); } else { sc.run.money += 60; UI.toast(`${d.he || '他'}口袋掉出來的零錢！＋60 元`); } SFX.play('coin'); } } if (sc.drops) sc.drops = sc.drops.filter(d => !d.got);
}
// 被找到：從底下抱出來，再來就看你怎麼撒嬌
function hidePull(sc, n) {
  const c = sc.cat, L = sc.low, h = n.peek.h; endPeek(sc, n); n.state = 'idle'; n.path = []; const s = c.x < n.x ? -1 : 1; let p = null; for (const [dx, dz] of [[s * 0.95, -0.02], [-s * 0.95, -0.02], [s * 0.95, -0.4], [-s * 0.95, -0.4], [0, -0.85]]) { const x = n.x + dx * TS, y = n.y + dz * TS; if (!sc.solid(x - 4, y) && !sc.solid(x + 4, y) && !sc.solid(x, y - 4) && !hideAt(sc, x, y) && !(y / TS > h.z0 - 0.2 && x / TS > h.x0 && x / TS < h.x1)) { p = [x, y]; break; } }
  if (!p) p = [n.x + s * 0.95 * TS, n.y - 0.1 * TS]; c.x = p[0]; c.y = p[1]; c.und = null; L.k = 0; L.go = null; L.t = 0; sc.snapCam = true; sc.lowCut = 1; n.susp = 1; sc.startCute(n);
}
Object.assign(GEST, {
  kneel: t => ({ feet: { lx: -9, rx: -9, lz: -4, rz: 4 }, py: -6, px: -4.5, ln: 0.95, hp: 0.35, L: [8.4, 19, -7], R: [8.4, 19, 7] }),
  under: t => ({ feet: { lx: -15, rx: -15, lz: -4.5, rz: 4.5 }, py: -3.6, px: -8.4, ln: 1.86, hp: 1.24, hr: 0.62 + Math.sin(t * 1.7) * 0.05, L: [3.4, 26, -12.4], R: [2.0, 31, 9.6], item: 'torch', le: 1.2, re: 1.2 }),
});

// ---------- 鏡頭 ----------
// 從跟著貓的鏡頭，慢慢降到貓的眼睛高度（往北看）
function lowCam(sc) {
  const L = sc.low, c = sc.cat; if (!L || L.k <= 0 || !L.h) { if (L) L.px = false; c.mlO = null; if (c.rig) c.rig.thO = undefined; return; }
  const h = L.h, k = smooth(smooth(L.k)), T = GL3.target.slice(), E = GL3.camPos.slice(), D = GL3.dist, X = clamp(c.x / TS, h.cx - 1.05, h.cx + 1.05), lk = 1 - Math.exp(-R3.dt * 9); L.cx = L.cx === undefined || L.k < 0.12 ? X : L.cx + (X - L.cx) * lk;
  // 有人探頭：鏡頭往他那邊偏一點、拉近一點
  const dg = sc.dog, p = peekersOf(sc).find(n => n.peek && n.peek.h === h && /kneel|scan|found/.test(n.peek.ph)) || (dg && dg.mode === 'nosey' && dg.nh === h ? { x: dg.x, peek: { ph: 'scan', hang: 1, h, lit: 0, dog: 1 } } : null); L.zm = (L.zm || 0) + ((p ? (p.peek.ph === 'found' ? 1 : 0) : 0) - (L.zm || 0)) * (1 - Math.exp(-R3.dt * 3)); const px = p ? p.x / TS - 0.06 - L.cx : 0; L.lx = (L.lx || 0) + ((p ? p.peek.hang ? clamp(px * (p.peek.dog ? 0.5 : 0.62), -0.95, 0.95) : (Math.abs(px) < 0.75 ? (px > 0 || (px === 0 && L.cx < h.cx) ? 1 : -1) * clamp(Math.tan(LOW_FOV / 2) * GL3.aspect * h.back - 0.42, 0.05, 0.26) : clamp(px, -0.9, 0.9) * 0.27) : 0) - (L.lx || 0)) * (1 - Math.exp(-R3.dt * 3));
  L.wd = (L.wd || 0) + ((p ? p.peek.hang ? 1 : smooth(clamp((Math.abs(px) - 0.55) / 0.75, 0, 1)) : 0) - (L.wd || 0)) * (1 - Math.exp(-R3.dt * 2.5));   // 離得遠：鏡頭往後退一點，兩個都看得到
  const x = L.cx + L.lx * k, cz = lerp(c.y / TS, h.cz, 0.5), sh = sc.cview ? Math.sin(sc.cview.t * 46) * sc.cview.sh * 0.35 : 0, e2 = [x, LOW_EY + sh, cz + h.back - 0.12 * L.zm + (p && p.peek.hang ? 0.85 : 0.6) * L.wd], t2 = [x, LOW_EY + 0.055, cz]; if (sc.isHome) e2[2] = Math.min(e2[2], sc.floor.z1 - 0.14); const e = E.map((v, i) => lerp(v, e2[i], k)), t = T.map((v, i) => lerp(v, t2[i], k)); e[0] = t[0];
  const dy = e[1] - t[1], dz = e[2] - t[2], pit = Math.atan2(dy, dz), d = Math.hypot(dy, dz), fov = lerp(GL3.fov, LOW_FOV - 0.24 * L.zm, k); R3.pitch = pit; GL3.camera(t[0], t[1], t[2], d, pit, fov, lerp(Math.max(0.5, D * 0.2), 0.05, Math.min(1, k * 1.15)));
  // 靠近鏡頭的人和貓畫細一點；從地上看，所以用平平的角度畫
  if (k > 0.25) { const pr = GL3.pr || 1; CAT_PX = clamp(Math.round(12 * pr) / 2, 5, 12); for (const n of nightFolk(sc)) { const r = n.mrig; if (!r) continue; const zz = e2[2] - n.y / TS; r.pxO = zz > 0.1 && zz < 4.4 ? clamp(Math.round(13 * pr) / 2, 6, 13) : undefined; r.thO = lerp(0.16, 0.02, k); } for (const r of [sc.orange && sc.orange.rig, sc.dog && sc.dog.rig3]) if (r) { r.pxO = clamp(Math.round(11 * pr) / 2, 5, 11); r.thO = lerp(0.35, 0.08, k); } }
  if (c.rig) c.rig.thO = lerp(0.35, 0.08, k); const lit = p && c.und === h ? p.peek.lit : 0; L.lit += (lit - L.lit) * (1 - Math.exp(-R3.dt * 12)); const m = [0.42, 0.4, 0.5], b = [1.22, 1.12, 0.86]; c.mlO = m.map((v, i) => lerp(lerp(0.5, v, k), b[i], L.lit)); L.px = true;
}
{
  const nf = R3.newFrame; R3.newFrame = function (...a) { const sc = homeLive(); if (sc && sc.low && sc.low.k <= 0 && sc.low.px) { for (const n of nightFolk(sc)) if (n.mrig) { n.mrig.pxO = undefined; n.mrig.thO = undefined; } for (const r of [sc.orange && sc.orange.rig, sc.dog && sc.dog.rig3]) if (r) r.pxO = r.thO = undefined; } return nf.apply(this, a); };
  const cd = catDanger; catDanger = c => { if (c.und) return true; const s = homeLive(); if (s && s.kind === 'night' && s.hides && !c.top && !c.jump && !s.zone) { const X = c.x / TS, Z = c.y / TS; for (const h of s.hides) if (X > h.x0 - 0.35 && X < h.x1 + 0.35 && Z > h.z0 - 0.5 && Z < h.z1 + 0.5) return true; } return cd(c); };   // 靠近、在底下：壓低身體、躡手躡腳，耳朵才不會撞到車底
}

// ---------- 橘貓夥伴也鑽進來：壓低身體，趴在你旁邊 ----------
{
  const of = OrangeCat.prototype.follow;
  OrangeCat.prototype.follow = function (dt, sc) {
    const c = sc.cat, L = sc.low, h = c.und; this.und = sc.kind === 'night' && !sc.zone && (this.h || 0) < 0.3 ? hideAt(sc, this.x, this.y) : null; const near = !!(h && L && L.k > 0.1 && !L.go); if (this.rig) this.rig.danger = near || !!this.und;
    if (!near) { this.uS = 0; return of.call(this, dt, sc); }
    if (this.beh) this.endBeh(sc, false); this.ws = this.act = this.pose = this.warn = null; this.stillT = 0; this.h = 0; const X = c.x / TS, G0 = 0.86, ok = s => !sc.solid((X + s * G0) * TS, h.cz * TS) && !sc.solid((X + s * (G0 + 0.3)) * TS, h.cz * TS), ox = this.x / TS;
    if (!this.uS) this.uS = Math.abs(ox - X) > 0.35 ? (ox < X ? -1 : 1) : c.dir === 'left' ? 1 : -1; if (!ok(this.uS) && ok(-this.uS)) this.uS = -this.uS;
    const tx = X + this.uS * (c.dir === (this.uS < 0 ? 'left' : 'right') ? 1.0 : G0), cross = (ox - X) * this.uS < 0.3, gx = cross && this.y / TS > h.cz - 0.2 ? ox : tx, gz = h.cz + (cross ? -0.36 : -0.06), d = Math.hypot(gx * TS - this.x, gz * TS - this.y); if (d <= 1.2) { this.dir = this.uS < 0 ? 'right' : 'left'; return null; }
    return { x: gx * TS, y: gz * TS, sp: d > 14 ? 46 : 24 };
  };
}
// 橘貓在鏡頭和你中間的時候變淡
function pawAlpha(sc, q) { const c = sc.cat, dz = (q.y - c.y) / TS, dx = Math.abs(q.x - c.x) / TS, a = lowK(sc) > 0.3 && dz > 0.12 && dx < 0.9 ? 0.25 : 1; q.vA = q.vA === undefined ? a : q.vA + (a - q.vA) * Math.min(1, R3.dt * 9); return q.vA > 0.97 ? undefined : q.vA; }

// ---------- 畫出來 ----------
{ const rd = moonRender3D; moonRender3D = function (sc, F, L) { rd.call(this, sc, F, L); hideRender3D(sc, F, L); }; }
const hideMesh = (k, s, r) => { const key = 'h|' + k + '|' + r; let m = MDL.cache.get(key); if (!m) { m = GL3.mesh(MDL.verts(k, 0, 0, 0, s, r)); MDL.cache.set(key, m); } return m; };
// 車子拆成兩份：靠鏡頭那一側的輪子要能變淡，不然花喵躲到輪子後面就看不到了
function hideRender3D(sc, F, Li) {
  if (!MDL.has('truck')) return; const c = sc.cat, L = sc.low, cp = Math.cos(R3.pitch);
  for (const h of hidesOf(sc)) {
    if (h.cz - R3.cam.z > 9 || h.cz - R3.cam.z < -15) continue; const low = L && L.h === h ? smooth(L.k) : 0, o = [c.x / TS, (c.h || 0) + 0.25, c.y / TS], cm = GL3.camPos, tk = h.k === 'truck';
    // 擋住花喵的時候變淡；鏡頭降下去以後是實心的，而且逆光、暗暗的
    const hide = low < 0.5 && !c.top && (c.und === h || rayHitsBox(o, [cm[0] - o[0], cm[1] - o[1], cm[2] - o[2]], [h.x0, 0.4, h.z0, h.x1, h.top, h.z1])) ? 0.42 : 1; h.fade = h.fade === undefined ? 1 : h.fade + (hide - h.fade) * Math.min(1, R3.dt * 8); const al = low > 0.5 ? 1 : h.fade, dk = lerp(1, 0.5, low), tint = [dk * 0.97, dk, dk * 1.08, 1], key = tk ? 'truck' : 'teatable', img = MDL.img[key], scl = tk ? undefined : [1 + 0.12 * low, 1, 1 + 0.42 * low];
    const put = (mesh, a, im = img) => { const it = { mesh, img: im, o: { off: [h.cx, 0, h.cz], tint, scl, fat: lerp(0.015, 0.004, low) } }; if (a > 0.97) F.lit.push(Object.assign(it, { sh: true })); else { it.o.alpha = a; it.pre = true; F.blend.push(it); } };
    if (tk) { put(hideMesh('truck', PROP_S.truck, 0), al); const bl = low > 0.3 && c.und === h ? smooth(clamp((Math.min(...h.wheels.map(w => Math.abs(w[0] - c.x / TS))) - 0.45) / 0.35, 0, 1)) : 1; h.nk = h.nk === undefined ? 1 : h.nk + (bl - h.nk) * Math.min(1, R3.dt * 7); put(hideMesh('truckw', PROP_S.truckw, 0), Math.min(al, lerp(0.13, 1, h.nk)), MDL.img.truckw); }   // 靠鏡頭那一邊的輪子：花喵在後面的時候變透明
    else put(hideMesh(key, PROP_S[key], 0), al);
    for (const [x, z, r] of h.stools || []) { const it = { mesh: hideMesh('stool', PROP_S.stool, r), img: MDL.img.stool, o: { off: [x, 0, z], fat: lerp(0.015, 0.005, low) } }, a2 = 1 - low * 0.88 * smooth(clamp((1.0 - Math.abs(x - cm[0])) / 0.4, 0, 1)); if (a2 > 0.97) F.lit.push(Object.assign(it, { sh: true })); else { it.o.alpha = a2; it.pre = true; F.blend.push(it); } }   // 椅子剛好擋在鏡頭前面：變透明
    // 底下的影子：一團軟軟的，輪子邊再黑一點
    groundQuad(F.decal, h.cx, h.cz, (h.x1 - h.x0) * 1.12, (h.z1 - h.z0) * 1.5, 0, [1, 1, 1, tk ? 0.95 : 0.6], 0.004); for (const w of h.wheels) groundQuad(F.decal, w[0], w[1] + 0.04, 0.95, 0.5, 0, [1, 1, 1, 1], 0.005); for (const w of h.posts) groundQuad(F.decal, w[0], w[1] + 0.02, 0.3, 0.2, 0, [1, 1, 1, 0.8], 0.005); for (const [x, z] of h.stools || []) groundQuad(F.decal, x, z + 0.03, 0.62, 0.42, 0, [1, 1, 1, 0.9], 0.01);
    if (tk && low < 0.6) for (const [t, x, z, y] of TRUCK_FLOWERS) { const a = ART.icon(t); if (a && (a.w || 0) > 0) pushSprite(F.sprites, a, (h.cx + x) * TS, (h.cz + z) * TS, { lift: y * cp, minLight: [0.36, 0.34, 0.42], alpha: al > 0.97 ? undefined : al }); }
    if (low > 0.04) lowGround(sc, F, h, low);
  }
  for (const n of peekersOf(sc)) if (n.peek && /scan|found/.test(n.peek.ph)) beamDraw(sc, F, Li, n);
  for (const d of sc.drops || []) { const u = d.k === 'can' ? 0.12 : 0.075; dropDraw(F, d, u); glowQuad(F.glow, d.x, d.y + 0.05, d.z + 0.02, 0.3, [1, 0.85, 0.45, 0.35 + 0.15 * Math.sin(d.t * 6)]); }
  const du = sc.lowDust; if (du) { du.t += R3.dt; if (du.t > 0.7) sc.lowDust = null; else for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, k = du.t / 0.7; glowQuad(F.soft, du.x + Math.cos(a) * (0.2 + k * 0.4), 0.06 + k * 0.1, du.z + Math.sin(a) * 0.12, 0.08 + k * 0.14, [0.75, 0.72, 0.68, 0.4 * (1 - k)]); } }
}
// 貼著地面看的時候，原本的地板太糊：鋪一塊畫得很細的地，草地再插上一根一根的草
const LOW_AREA = { truck: [9.05, 20.3, 13.95, 25.2], tea: [10.05, 32.6, 13.95, 36.5] };
function lowPatch(st, h) {
  const key = 'low|' + h.k; let P = MDL.cache.get(key); if (P) return P; const [x0, z0, x1, z1] = LOW_AREA[h.k], N = 1024, cv = makeCanvas(N, N), g = cv.getContext('2d'), k = N / (x1 - x0), R = rng(h.k === 'truck' ? 41 : 43), base = st.ground.map(p => p.img).find(i => i && i.width > 700), X = x => (x - x0) * k, Y = z => (z - z0) * k; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; if (base) { const q = base.width / st.map.w; g.drawImage(base, x0 * q, z0 * q, (x1 - x0) * q, (z1 - z0) * q, 0, 0, N, N); }
  g.lineCap = g.lineJoin = 'round';
  if (h.k === 'truck') {
    for (let j = z0 * 2 | 0; j < z1 * 2; j++) for (let i = x0 * 2 | 0; i < x1 * 2; i++) { const x = i / 2 + 0.25, z = j / 2 + 0.25; if (!'"b'.includes(st.map.at(Math.floor(x), Math.floor(z)))) continue; const q = 0.62 * k, r = g.createRadialGradient(X(x), Y(z), 0, X(x), Y(z), q), c = ['58,112,62', '52,102,58', '66,122,66'][Math.floor(R() * 3)]; r.addColorStop(0, `rgba(${c},0.92)`); r.addColorStop(0.5, `rgba(${c},0.8)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(X(x) - q, Y(z) - q, q * 2, q * 2); }
    const soil = (x, z, w, d, a) => { const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(96,78,56,${a})`); r.addColorStop(0.6, `rgba(96,78,56,${a * 0.7})`); r.addColorStop(1, 'rgba(96,78,56,0)'); g.save(); g.translate(X(x), Y(z)); g.scale(w * k, d * k); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); }; soil(h.cx, h.cz, 1.75, 1.0, 0.85); for (const w of h.wheels) soil(w[0], w[1], 0.5, 0.3, 0.8);
    for (let i = 0; i < 900; i++) { const x = R() * N, y = R() * N, s = 1 + R() * 2.6; g.fillStyle = ['rgba(60,48,36,0.5)', 'rgba(150,130,100,0.4)', 'rgba(40,60,34,0.4)', 'rgba(190,176,150,0.35)'][Math.floor(R() * 4)]; g.beginPath(); g.ellipse(x, y, s, s * 0.7, R() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 5200; i++) { const x = R() * N, y = R() * N, X1 = x / k + x0, Z1 = y / k + z0, u = Math.hypot((X1 - h.cx) / 1.5, (Z1 - h.cz) / 0.75); if (u < 1 && R() > u * 0.5) continue; const s = 5 + R() * 11, a = (R() - 0.5) * 1.1; g.strokeStyle = ['#2f6334', '#3f7f3e', '#5a9c4a', '#84c164', '#a2d27a'][Math.floor(R() * R() * 5)]; g.globalAlpha = 0.75; g.lineWidth = 1 + R() * 1.1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + a * s * 0.3, y - s * 0.6, x + a * s, y - s); g.stroke(); } g.globalAlpha = 1;
    for (let i = 0; i < 26; i++) { const x = R() * N, y = R() * N, c = ['#ff9fc4', '#ffd84d', '#fff4f0', '#e88a5a'][Math.floor(R() * 4)]; g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 5 + R() * 3, 2.6 + R() * 1.5, R() * 3, 0, 7); g.fill(); }   // 花農搬花掉下來的花瓣
    for (let i = 0; i < 60; i++) { const wx = x0 + R() * (x1 - x0), wz = z0 + R() * (z1 - z0); if (st.map.at(Math.floor(wx), Math.floor(wz)) !== '"' || Math.hypot((wx - h.cx) / 1.6, (wz - h.cz) / 0.85) < 1 || (wz > h.cz + 0.85 && wz < h.cz + 1.8)) continue; const c = ['#fff6ea', '#ffd9e6', '#ffe27a'][Math.floor(R() * 3)], s = 5 + R() * 3.5; g.save(); g.translate(X(wx), Y(wz)); g.rotate(R() * 6); g.fillStyle = 'rgba(20,40,24,0.35)'; g.beginPath(); g.arc(1.5, 2.5, s * 1.5, 0, 7); g.fill(); g.fillStyle = c; for (let j = 0; j < 5; j++) { g.rotate(TAU / 5); g.beginPath(); g.ellipse(0, -s, s * 0.62, s * 0.85, 0, 0, 7); g.fill(); } g.fillStyle = '#e8963a'; g.beginPath(); g.arc(0, 0, s * 0.5, 0, 7); g.fill(); g.restore(); }   // 草地上的小野花
    { const r = g.createRadialGradient(X(h.cx + 0.7), Y(h.cz + 0.05), 2, X(h.cx + 0.7), Y(h.cz + 0.05), 0.3 * k); r.addColorStop(0, 'rgba(18,16,26,0.75)'); r.addColorStop(0.7, 'rgba(18,16,26,0.5)'); r.addColorStop(1, 'rgba(18,16,26,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(X(h.cx + 0.7), Y(h.cz + 0.05), 0.3 * k, 0.17 * k, 0, 0, 7); g.fill(); }   // 一小灘機油
  } else {
    const s = 0.5 * k; for (let z = Math.floor(z0 * 2) / 2; z < z1; z += 0.5) for (let x = Math.floor(x0 * 2) / 2; x < x1; x += 0.5) { const v = R(); g.fillStyle = v < 0.3 ? 'rgba(120,104,84,0.16)' : v > 0.75 ? 'rgba(255,250,236,0.16)' : 'rgba(0,0,0,0)'; g.fillRect(X(x), Y(z), s, s); for (let i = 0; i < 34; i++) { g.fillStyle = R() < 0.5 ? 'rgba(150,134,110,0.35)' : 'rgba(255,252,240,0.35)'; const q = 0.8 + R() * 1.6; g.fillRect(X(x) + R() * s, Y(z) + R() * s, q, q); } }
    for (const [w, c] of [[7, 'rgba(110,98,80,0.5)'], [3, 'rgba(74,64,54,0.75)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = Math.ceil(x0 * 2) / 2; x < x1; x += 0.5) { g.moveTo(X(x), 0); g.lineTo(X(x), N); } for (let z = Math.ceil(z0 * 2) / 2; z < z1; z += 0.5) { g.moveTo(0, Y(z)); g.lineTo(N, Y(z)); } g.stroke(); }
    g.strokeStyle = 'rgba(70,60,52,0.55)'; for (let i = 0; i < 6; i++) { g.lineWidth = 1 + R(); let x = R() * N, y = R() * N; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (R() - 0.5) * 70; y += (R() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 46; i++) { const a = R() * TAU, r = 0.2 + R() * 0.75, x = X(h.cx - 0.35 + Math.cos(a) * r), y = Y(h.cz + Math.sin(a) * r * 0.8); g.save(); g.translate(x, y); g.rotate(R() * 6); g.fillStyle = '#3a2c28'; g.beginPath(); g.ellipse(0, 0, 6, 3.2, 0, 0, 7); g.fill(); g.strokeStyle = '#d8c8b0'; g.lineWidth = 1; g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.stroke(); g.restore(); }   // 阿伯的瓜子殼
  }
  g.globalCompositeOperation = 'destination-in'; for (const [a, b, c, d] of [[0, 0, N, 0], [0, 0, 0, N]]) { const l = g.createLinearGradient(a, b, c, d); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(0.07, '#000'); l.addColorStop(0.93, '#000'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, N, N); } g.globalCompositeOperation = 'source-over'; cv.__mip = cv.__aniso = true;
  const m = new MeshBuilder(); m.quad(cv, [x0, 0.002, z0], [x1, 0.002, z0], [x1, 0.002, z1], [x0, 0.002, z1], [0, 1, 0]); P = { img: cv, mesh: m.build()[0].mesh };
  if (h.k === 'truck') {   // 一叢一叢的草
    const tc = makeCanvas(512, 128), q = tc.getContext('2d'); q.lineCap = 'round'; for (let j = 0; j < 4; j++) for (let i = 0; i < 26; i++) { const x = j * 128 + 64 + (R() - 0.5) * 74, hh = 44 + R() * 72, a = (x - j * 128 - 64) / 64 + (R() - 0.5) * 0.5, C = ['#24502c', '#2f6a35', '#468a42', '#6aae54', '#8cc868'][Math.floor(R() * 5)]; q.fillStyle = C; q.beginPath(); q.moveTo(x - 3.4, 128); q.quadraticCurveTo(x + a * 9 - 2, 128 - hh * 0.6, x + a * 26, 128 - hh); q.quadraticCurveTo(x + a * 9 + 3, 128 - hh * 0.55, x + 3.4, 128); q.fill(); } tc.__mip = true;
    const V = [], put = (x, z, w, hh) => { const j = Math.floor(R() * 4), u0 = j / 4 + 0.004, u1 = (j + 1) / 4 - 0.004, y = hh, a = (R() - 0.5) * 0.3, dz = Math.sin(a) * w / 2, dx = Math.cos(a) * w / 2, p = (X2, Y2, Z2, U, W2) => V.push(X2, Y2, Z2, 0, 0.75, 0.66, U, W2); p(x - dx, y, z - dz, u0, 0); p(x - dx, 0, z - dz, u0, 1); p(x + dx, 0, z + dz, u1, 1); p(x - dx, y, z - dz, u0, 0); p(x + dx, 0, z + dz, u1, 1); p(x + dx, y, z + dz, u1, 0); };
    for (let i = 0; i < 420; i++) { const x = 9.15 + R() * 4.7, z = 20.4 + R() * 3.0, u = Math.hypot((x - h.cx) / 1.55, (z - h.cz) / 0.78); if (u < 0.9 || Math.abs(z - h.cz) < 0.32 && Math.abs(x - h.cx) < 1.6 || st.map.at(Math.floor(x), Math.floor(z)) !== '"' && st.map.at(Math.floor(x), Math.floor(z)) !== 'b') continue; const s = 0.055 + R() * 0.06; put(x, z, s * 2.1, s); }
    P.grass = GL3.mesh(V); P.gimg = tc;
  }
  MDL.cache.set(key, P); return P;
}
function lowGround(sc, F, h, k) { const st = R3.stage('night'), P = lowPatch(st, h); F.lit.push({ mesh: P.mesh, img: P.img, o: { blend: 'alpha', alphaTest: 0, alpha: Math.min(1, k * 1.6) } }); if (P.grass && k > 0.12) F.lit.push({ mesh: P.grass, img: P.gimg, o: { alphaTest: 0.45, scl: [1, Math.min(1, (k - 0.12) * 1.6), 1] } }); }
{ const ip = initNightPlus; initNightPlus = function (sc) { ip.call(this, sc); for (const h of hidesOf(sc)) if (h.k === 'truck') sc.occ.push({ x0: h.x0 * TS, y0: h.z0 * TS, x1: h.x1 * TS, y1: h.z1 * TS });   // 車子擋得住視線
  if (R3.on) setTimeout(() => { if (G.scene === sc) PREWARM.add(hidesOf(sc).map(h => () => { const st = R3.stages.night; if (st) lowPatch(st, h); })); }, 2500); }; }
const TRUCK_FLOWERS = [['sunflower', -1.28, -0.42, 0.98], ['sunflower', -1.02, -0.36, 0.98], ['sunflower', -1.14, -0.16, 0.96], ['rose', -0.72, -0.44, 0.95], ['rose', -0.52, -0.4, 0.95], ['rose', -0.6, -0.2, 0.93], ['hydrangea', -0.06, -0.4, 1.0], ['hydrangea', 0.2, -0.36, 1.0], ['hydrangea', 0.06, -0.12, 0.98]];
function dropDraw(F, d, u) {
  const t = TEX['drop_' + d.k] || (TEX['drop_' + d.k] = (() => { const cv = makeCanvas(64, 64), g = cv.getContext('2d'); g.lineWidth = 4; g.strokeStyle = '#1d1526'; g.lineJoin = 'round'; if (d.k === 'can') { g.fillStyle = '#c9ced8'; CM.rr(g, 8, 14, 48, 38, 8); g.fill(); g.stroke(); g.fillStyle = '#ff9a5a'; g.fillRect(10, 24, 44, 18); g.fillStyle = '#fff6e2'; g.beginPath(); g.ellipse(32, 33, 10, 6, 0, 0, 7); g.fill(); g.fillStyle = '#eef1f6'; g.beginPath(); g.ellipse(32, 16, 23, 6, 0, 0, 7); g.fill(); g.stroke(); } else { g.fillStyle = '#ffd25a'; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#d99a2a'; g.beginPath(); g.arc(32, 32, 16, 0, 7); g.stroke(); } cv.__mip = true; return cv; })());
  const b = billboard(t, d.x, d.z, u * 2, u * 2, { lift: d.y - u * 0.9, minLight: [0.75, 0.72, 0.7] }); F.sprites.push(b);
}
// 手電筒的光：地上一片、空氣中一道一道，輪子和貓會擋出影子
function beamDraw(sc, F, Li, n) {
  const sg = beamS(n.peek), P = n.peek, h = P.h, c = sc.cat, [ox, oz] = beamO(P), R = 3.4, N = 34, W = h.wheels.concat(h.posts).map(w => [w[0] - w[2], w[1] - w[3], w[0] + w[2], w[1] + w[3]]); if (c.und === h) W.push([c.x / TS - (c.dir === 'up' || c.dir === 'down' ? 0.12 : 0.24), c.y / TS - 0.03, c.x / TS + (c.dir === 'up' || c.dir === 'down' ? 0.12 : 0.24), c.y / TS + 0.05]);
  const on = P.ph === 'found' ? 1 : smooth(clamp(P.t / 0.12, 0, 1)) * (0.94 + 0.06 * Math.sin(P.t * 37)), hit = (dx, dz) => { let r = R; for (const w of W) { let t0 = 0, t1 = R; for (const [p, q] of [[-dx, ox - w[0]], [dx, w[2] - ox], [-dz, oz - w[1]], [dz, w[3] - oz]]) { if (Math.abs(p) < 1e-9) { if (q < 0) { t0 = 9; break; } continue; } const u = q / p; if (p < 0) t0 = Math.max(t0, u); else t1 = Math.min(t1, u); } if (t0 < t1 && t0 > 0.01) r = Math.min(r, t0 + 0.03); } return r; };
  const E = []; for (let i = 0; i <= N; i++) { const q = i / N * 2 - 1, a = P.a + q * BEAM_HALF * 1.25, dx = Math.sin(a), dz = Math.cos(a) * sg; E.push([dx, dz, hit(dx, dz), Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), 5)), 1)]); }
  const col = (al, d) => [1, 0.93, 0.72, al * on * Math.pow(Math.max(0, 1 - d / R), 1.1)], A = F.decalAdd, V = F.beams || (F.beams = []), rz = lowK(sc) > 0.5 ? Math.min(h.z1 + 0.25, GL3.camPos[2] - 0.5) : h.z1 + 0.5;   // 空氣中的光不要一路畫到鏡頭前面
  for (let i = 0; i < N; i++) {
    const a = E[i], b = E[i + 1], rm = Math.min(a[2], b[2]); if (rm < 0.05) continue; const M = 4;
    for (let j = 0; j < M; j++) { const d0 = j / M, d1 = (j + 1) / M, q = (e, d) => [ox + e[0] * e[2] * d, 0.005, oz + e[1] * e[2] * d], v = (e, d) => { const C = col(0.62 * e[3], e[2] * d); return [...q(e, d), ...C, 0.5, 0.5]; }; A.push(...v(a, d0), ...v(a, d1), ...v(b, d1), ...v(a, d0), ...v(b, d1), ...v(b, d0)); }
    if (i % 2 === 0) { const r = sg < 0 ? a[2] : Math.min(a[2], Math.max(0.1, (rz - oz) / Math.max(0.2, a[1]))), y = sg < 0 ? 0.4 : 0.26, v = (d, hh, al) => [ox + a[0] * d, hh, oz + a[1] * d, ...col(al * a[3], d), 0.5, 0.5]; const h1 = Math.min(0.46, 0.12 + r * 0.24); V.push(...v(0.02, y - 0.05, 0.075), ...v(r, 0.02, 0.05), ...v(r, h1, 0.012), ...v(0.02, y - 0.05, 0.075), ...v(r, h1, 0.012), ...v(0.02, y + 0.05, 0.075)); }
  }
  const eye = GL3.camPos, de = Math.atan2(eye[0] - ox, eye[2] - oz) - P.a, fc = sg > 0 && lowK(sc) > 0.6 ? Math.exp(-de * de / 0.05) : 0, y = sg < 0 ? 0.4 : 0.26; glowQuad(F.glow, ox, y, oz + 0.06, 0.12, [1, 0.97, 0.85, on]); glowQuad(F.glow, ox, y, oz + 0.07, (sg < 0 ? 0.2 : 0.3) + 0.24 * fc, [1, 0.9, 0.62, (0.34 + 0.2 * fc) * on]); if (fc > 0.05) glowQuad(F.glow, ox, y, oz + 0.08, 0.95, [1, 0.92, 0.7, 0.16 * fc * on]);
  Li.push({ x: ox + Math.sin(P.a) * 0.6, y: 0.3, z: oz + Math.cos(P.a) * sg * 0.6, r: 1.7, c: [0.75, 0.66, 0.48], pri: 7 }); if (n.mrig) n.mrig.torchD = [Math.sin(P.a), -0.04, Math.cos(P.a) * sg]; if (sg > 0) n.lookAng = Math.PI / 2 - P.a * 0.7;
}
// 低鏡頭的時候：地上的視線範圍收起來，畫面四周暗一點
function lowDress(sc, F, st, env, post) {
  for (const n of peekersOf(sc)) if (!n.peek && n.lookAng !== undefined) n.lookAng = undefined;
  const k = sc.low ? smooth(sc.low.k) : 0; if (k <= 0) return post;
  if (k > 0.4) { const z0 = sc.low.h.cz + 0.3, z1 = GL3.camPos[2] + 0.3, x = GL3.camPos[0], out = b => b.z > z0 && b.z < z1 && Math.min(Math.abs(b.v[0] - x), Math.abs(b.v[16] - x)) < 2.4; F.bushes = F.bushes.filter(b => !out(b)); }   // 剛好擋在鏡頭前面的草叢：先拿開
  const C = F.decalCone; if (k > 0.97) C.length = 0; else for (let i = 6; i < C.length; i += 9) C[i] *= 1 - k;
  return Object.assign({}, post, { tilt: [lerp(post.tilt[0], 0.27, k), lerp(post.tilt[1], 0.8, k)], vig: lerp(post.vig, 0.85, k), bloom: lerp(post.bloom, 1.0, k) });
}

// ---------- 疊在畫面上的：從上面傳下來的說話聲、腳步聲、被照到多少 ----------
function lowOverlay(sc, g, W, H) {
  const L = sc.low, c = sc.cat, k = smooth(L.k), P = peekersOf(sc), sz = clamp(W / 390, 0.85, 1.25), t = sc.cview ? sc.cview.t : 0, p = P.find(n => peekDown(n) && n.peek.h === L.h);
  // 被光照到：四周亮起來
  if (L.lit > 0.03) { const r = g.createRadialGradient(W / 2, H * 0.48, W * 0.42, W / 2, H * 0.48, H * 0.62); r.addColorStop(0, 'rgba(255,226,140,0)'); r.addColorStop(1, `rgba(255,214,110,${0.5 * L.lit * k})`); g.fillStyle = r; g.fillRect(0, 0, W, H); }
  // 聽得到、看不到的人：腳步聲
  for (const n of nightFolk(sc)) {
    const s = n.stepQ, dx = n.x / TS - c.x / TS, dz = n.y / TS - c.y / TS, d = Math.hypot(dx, dz); if (!s || d > 6.6 || t - s.t > 0.9) continue; const [sx, , w] = GL3.project(n.x / TS, 0.2, n.y / TS); if (w > 0.1 && sx > 6 && sx < W - 6) continue;
    const back = w <= 0.1, x = back ? clamp(W / 2 + dx * 46, 60, W - 60) : dx < 0 ? 30 : W - 30, y = back ? H - 236 : H * 0.53, z = 0.95 + clamp(1 - (d - 1) / 5, 0, 1) * 0.6, up = Math.max(0, 1 - (t - s.t) * 3);
    g.save(); g.globalAlpha = k * (0.55 + 0.45 * clamp(1 - (d - 2) / 5, 0, 1)); g.translate(x, y); g.rotate(back ? 0 : dx < 0 ? Math.PI / 2 : -Math.PI / 2); g.scale(z, z); for (const q of [-1, 1]) { const on = (s.n % 2 ? 1 : -1) === q; g.save(); g.translate(q * 7, on ? -4 - up * 2 : 4); g.rotate(q * 0.12); for (const [e, col] of [[1.6, 'rgba(20,14,34,0.75)'], [0, n.peek ? '#ffd25a' : '#fff4dc']]) { g.fillStyle = col; g.beginPath(); g.ellipse(0, -3.6, 4.4 + e, 6.8 + e, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, 8.4, 3.4 + e, 3.8 + e, 0, 0, TAU); g.fill(); } g.restore(); } g.restore();
  }
  // 看鞋子認人
  const Q = sc.lowShoe || (sc.lowShoe = { seen: {}, s: null, t: 0 }); if (!Q.s && L.k > 0.95 && sc.mode === 'play') for (const n of P) { const key = peekKey(n), I = PEEKER[key]; if (!I || Q.seen[key] || (n.peek && n.peek.hang)) continue; const [sx, , w] = GL3.project(n.x / TS, 0.12, n.y / TS); if (w < 0.4 || w > 4.6 || sx < 30 || sx > W - 30) continue; Q.seen[key] = 1; Q.s = ((sc.isHome && I.shoeH) || I.shoe); Q.t = 0; break; }
  if (Q.s) { Q.t += R3.dt; const a = Math.min(1, Q.t / 0.2, (3.4 - Q.t) / 0.3); if (a <= 0) Q.s = null; else { g.save(); g.globalAlpha = a * k; const fs = clamp(W * 0.036, 12, 16), [q1, q2] = Q.s.split('……'); if (W < H && H < 780 && q2) { const x = (W - 78) / 2; CT.strip(g, q1 + '……', x, H * 0.668, fs + 0.5, { rot: 0, max: W - 100 }); if (Q.t > 0.6) CT.strip(g, q2, x, H * 0.668 + fs * 2.3, fs + 0.5, { rot: 0, max: W - 100 }); } else CT.strip(g, Q.s, W / 2, W > H ? H * 0.8 : H * 0.665, fs, { rot: 0, max: W > H ? W - 380 : W - 24 }); g.restore(); } }
  // 認出來了多少
  if (p && c.und && p.peek.ex > 0.02 && p.peek.ph === 'scan') { const [sx, sy] = R3.at(c.x, c.y, 0.5); CM.bar(g, clamp(sx, 50, W - 50), sy - 6, p.peek.ex, p.peek.ex > 0.4); if (p.peek.ex > 0.35) CM.emote(g, clamp(sx, 50, W - 50), sy - 16, p.peek.ex > 0.9 ? 'ex' : 'q', sz); }
  if (p && p.peek.ph === 'found') { const [sx, sy] = R3.at(c.x, c.y, 0.5); CM.emote(g, sx, sy - 8, 'ex', 1.3 * sz); }
}
function lowTalk(sc, g, W, H) {
  const L = sc.low, k = L ? smooth(L.k) : 0, sz = clamp(W / 390, 0.85, 1.3);
  for (const n of peekersOf(sc)) {
    const s = n.peekSay; if (!s) continue; const a = smooth(clamp(Math.min(s.t / 0.16, (s.d - s.t) / 0.14), 0, 1)); if (a <= 0) continue;
    if (k > 0.5) { const [sx, , w] = GL3.project(n.x / TS, 0.5, n.y / TS), x = clamp(w > 0.1 ? sx : W / 2, 112 * sz, W - 112 * sz), y = H * 0.268; CT.bubble(g, s.s, x, y, 17 * sz, clamp(x + (sx - x) * 0.3, 60, W - 60), y - 70, { k: a, right: W - 60 }); }   // 聲音從上面傳下來
    else { const [sx, sy] = sc.headAt && n.at && n.sitK > 0.5 ? sc.headAt(n) : R3.at(n.x, n.y + 0.5, peekDown(n) && n.peek.ph === 'scan' ? 0.75 : (n.umbUp ? 2.6 : 1.85) + (n.h3 || 0) * Math.cos(R3.pitch)); const wd = W > H; if (sx > -60 && sx < W + 60 && sy > (wd ? -50 : 60) && sy < H - (wd ? 60 : 120)) CT.bubble(g, s.s, clamp(sx, 90 * sz, W - 90 * sz), Math.max(wd ? 92 : 130, sy - 42), 15 * sz, sx, sy, { k: a, right: W - 60 }); }
  }
  const w = sc.lowWin; if (w) { w.t += R3.dt; if (w.t > 1.5) sc.lowWin = null; else CT.word(g, w.s || '躲過了！', W / 2, H * 0.355, 40 * sz, { t: w.t, a: clamp((1.5 - w.t) / 0.3, 0, 1), rot: -0.05 }); }
}
{ const ce = catEars; catEars = function (sc, g, W, H) { if (sc.low && sc.low.k > 0.5) { if (sc.mode === 'play' && !sc.zone) lowOverlay(sc, g, W, H); } else ce(sc, g, W, H); if (sc.mode === 'play' && !sc.zone) lowTalk(sc, g, W, H); }; }
