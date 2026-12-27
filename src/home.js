// ================= 鑽進巨人的家 =================
// 鄰居家的大門底下有貓門：晚上鑽進去，在巨人的客廳、餐廳、臥室裡偷花。
//   ・家具都是立體的：跳得上去（桌子、沙發、床），也鑽得進去（茶几、餐桌、床底下，鏡頭會降到貓的眼睛高度）
//   ・巨人看不看得到你是用三度空間算的：桌子、沙發後面的影子裡就看不到；站在桌上反而很顯眼
//   ・每一家的作息不一樣（看電視、溜狗、打瞌睡），看懂節奏才好下手
//   ・花叼到貓門口就能「塞出去」，再回頭拿下一朵；還找得到每個人的回憶
// 座標：x 往右、z 往鏡頭這邊（南邊是大門），單位是格；貓和人的 x、y 還是用像素（乘 TS），才能跟巷子共用走路、碰撞、躲藏
const HOMES = {}, HM_WALL = 3.2, HM_DOOR = 2.35, HM_UP = 0.44;   // 牆高、門高、底下多高貓鑽得過去
function homeOf(run, id) { const H = run.homes || (run.homes = {}); return H[id] || (H[id] = { n: 0, got: {}, mem: {}, gift: 0 }); }
const homeLive = () => { const s = G.scene; return s && s.zone && s.zone.isHome ? s.zone : s; };   // 現在貓在哪個場景裡走動
const homeReady = run => (run.month || 1) > 1 || (run.night || 1) >= 3;   // 第一個月第三晚開始

// ---------- 小工具 ----------
// 線段（三度空間）有沒有穿過方盒
function segHit3(ax, ay, az, bx, by, bz, q) {
  let t0 = 0.001, t1 = 0.999; const d = [bx - ax, by - ay, bz - az], o = [ax, ay, az];
  for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] < q[i] || o[i] > q[i + 3]) return false; continue; } let a = (q[i] - o[i]) / d[i], b = (q[i + 3] - o[i]) / d[i]; if (a > b) [a, b] = [b, a]; if (a > t0) t0 = a; if (b < t1) t1 = b; if (t0 >= t1) return false; }
  return true;
}
// 從眼睛 (ex, eh, ez) 往一個方向看，高度 f 的地方哪幾段看得到
function sightRay(L, ex, eh, ez, a, R, f = 0.2) {
  const dx = Math.cos(a), dz = Math.sin(a), H = [];
  for (const q of L) {
    let t0 = 0, t1 = R * 1.2, ok = true; for (const [d, o, lo, hi] of [[dx, ex, q[0], q[3]], [dz, ez, q[2], q[5]]]) { if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) { ok = false; break; } continue; } let u = (lo - o) / d, v = (hi - o) / d; if (u > v) [u, v] = [v, u]; if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 >= t1) { ok = false; break; } }
    if (!ok) continue; const y0 = q[1], y1 = q[4], D = eh - f; let s0 = t0, s1 = y1 >= eh - 0.01 ? 99 : D * t1 / (eh - y1); if (y0 > f) s0 = y0 >= eh ? 99 : D * t0 / (eh - y0); if (s1 > s0 && s0 < R) H.push([Math.max(0, s0), s1]);
  }
  H.sort((p, q) => p[0] - q[0]); const out = []; let s = 0.15; for (const [a0, b0] of H) { if (a0 > s + 0.02) out.push([s, Math.min(R, a0)]); s = Math.max(s, b0); if (s >= R) break; } if (s < R) out.push([s, R]); return out;
}

// ================= 一個家 =================
class Home {
  constructor(sc, D) {
    this.id = 'home'; this.isHome = true; this.kind = 'night'; this.D = D; this.sc = sc; this.W = D.W; this.L = D.L; this.map = { w: Math.ceil(D.W), h: Math.ceil(D.L), solidPx: (x, y) => this.solid(x, y) };
    this.floors = (D.floors || [{ z0: 0, z1: D.L, gate: D.gate }]).map((f, i) => Object.assign({ i }, f)); this.run = sc.run; this.tips = sc.tips; this.fx = sc.fx; this.stats = sc.stats; this.S = homeOf(sc.run, D.id); this.t = 0; this.hides = []; this.drops = []; this.temps = null; this.got = 0; this.falls = []; this.puff = []; this.susT = 0; this.flap = 0; this.item = null;
    this.F = D.stuff(this).map(b => Object.assign({ y0: 0, y1: 1, legs: [] }, b)); this.fur = {}; for (const b of this.F) { this.fur[b.id] = b; if (b.hide) this.hides.push(Object.assign({ k: b.id, name: b.name + '底下', x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, cx: (b.x0 + b.x1) / 2, cz: (b.z0 + b.z1) / 2, top: b.y1, gap: b.y0, back: 1.3, wheels: [], posts: b.legs, spots: [], home: 1 }, b.hide)); }
    // 太小的東西（盆栽、立燈）擋路的範圍補大一點，貓的四個角才不會剛好跨過去；桌腳、椅腳當成小柱子，貓貼著繞過去
    for (const b of this.F) { b.px = Math.max(0, (0.68 - (b.x1 - b.x0)) / 2); b.pz = Math.max(0, (0.35 - (b.z1 - b.z0)) / 2); } this.posts = this.F.flatMap(b => (b.legs || []).map(l => ({ o: { x: l[0] * TS, y: l[1] * TS, role: 'prop', moving: false }, k: 'prop', w: l[2], d: l[3] })));
    // 會擋住視線的方盒：牆、家具
    this.vis = []; for (const w of D.walls) { this.vis.push([-0.3, 0, w.z - 0.09, w.d0, HM_WALL, w.z + 0.09], [w.d1, 0, w.z - 0.09, D.W + 0.3, HM_WALL, w.z + 0.09], [w.d0, HM_DOOR, w.z - 0.09, w.d1, HM_WALL, w.z + 0.09]); }
    for (const b of this.F) for (const q of b.vis || [[b.x0, b.y0, b.z0, b.x1, b.y1, b.z1]]) this.vis.push(q);
    for (const { z0, z1 } of this.floors) { const W = this.W; this.vis.push([-0.4, 0, z0 - 0.4, W + 0.4, HM_WALL, z0 - 0.02], [-0.4, 0, z0 - 0.4, -0.02, HM_WALL, z1 + 0.02], [W + 0.02, 0, z0 - 0.4, W + 0.4, HM_WALL, z1 + 0.02]); if (!D.openFront) this.vis.push([-0.4, 0, z1 + 0.02, W + 0.4, HM_WALL, z1 + 0.4]); }   // 四面外牆：視線、燈光不會跑到屋子外面
    // 花、可以推的東西、回憶
    const N = sc.run.nightIdx || 0; this.flowers = D.flowers(this).map(f => Object.assign({ avail: !(this.S.got[f.id] > N - (f.re || 2)), owner: D.owner, zone: 'home' }, f)); this.toys = (D.toys ? D.toys(this) : []).map(o => Object.assign({}, o)); this.mems = D.mems(this);
    this.folk = []; this.pets = []; this.eyes = []; this.ride = null; if (D.init) D.init(this); hsInit(this);
  }
  // 跟巷子的場景長得一樣，這樣躲藏、跟蹤、腳步聲那些都能直接用
  get mode() { return this.sc.mode === 'zone' ? 'play' : this.sc.mode; } get cat() { return this.sc.cat; } get time() { return this.sc.time; } get event() { return this.sc.event; } get orange() { const D = this.duo; return D && D.on && !D.off ? D.oc : null; } get waiting() { return false; } get snapCam() { return this.sc.snapCam; } set snapCam(v) { this.sc.snapCam = v; } get mn() { return this.sc.mn; } get timeScale() { return 1; }
  stopWait() { } pawsMult() { return this.sc.pawsMult(); } capacity() { return this.sc.capacity(); } sfxNear(x, y, n) { SFX.at(n, { x, y }, 1.2); } startCute(v) {
    const ox = v.x, oy = v.y, c = this.cat; hsReset(this); this.tr = null; this.gone = false; this.cu = null; this.doll = null; this.held = null; this.nap = null; if (this.ride || this.mount) { this.ride = this.mount = null; c.play = null; c.top = false; c.h = 0; } c.pose = null; this.sc.startCute(v); const cu = this.cu = this.sc.cute, a = cu && cu.actor; if (!a || a.x === undefined) return;
    // 她站到貓旁邊：找一塊空的地板，不會站進沙發、盆栽裡
    const free = (x, y) => !this.npcSolid(x, y) && !this.npcSolid(x - 4, y) && !this.npcSolid(x + 4, y) && !this.npcSolid(x, y + 2), d = Math.hypot(a.x - c.x, a.y - c.y); if (free(a.x, a.y) && d > 8 && d < 24) return; let b = null, bs = 1e9;
    for (let r = 9; r <= 24; r += 2.5) for (let i = 0; i < 20; i++) { const t = i / 20 * TAU, x = c.x + Math.cos(t) * r, y = c.y + Math.sin(t) * r; if (!free(x, y)) continue; const s = Math.abs(r - 13) + Math.abs(Math.sin(t)) * 7 + Math.hypot(x - ox, y - oy) * 0.14; if (s < bs) { bs = s; b = [x, y]; } } if (b) { a.x = b[0]; a.y = b[1]; } a.face(c.x, c.y); c.dir = a.x < c.x ? 'left' : 'right';
  }
  room(z) { let b = null, bd = 1e9; for (const r of this.D.rooms) { const d = z < r.z0 ? r.z0 - z : z >= r.z1 ? z - r.z1 + 0.001 : 0; if (!d) return r; if (d < bd) { bd = d; b = r; } } return b; }
  // 好幾層樓的房子：每一層排在不同的 z 範圍，中間隔開（同一套走路、視線、聲音都能用）
  fl(z) { const A = this.floors; for (const f of A) if (z < f.z1 + 3) return f; return A[A.length - 1]; } get floor() { return this.fl(this.cat.y / TS); }
  // ---------- 擋路 ----------
  wallAt(X, Z, m = 0) { const f = this.fl(Z); if (X < 0.12 + m || X > this.W - 0.12 - m || Z < f.z0 + 0.1 + m || Z > f.z1 - 0.12 - m) return true; for (const w of this.D.walls) if (Math.abs(Z - w.z) < 0.17 + m && (X < w.d0 + m || X > w.d1 - m)) return true; return false; }
  platAt(X, Z, h, m = 0.1) { let b = null; for (const p of this.F) { if (!p.top || Math.abs(p.y1 - h) > 0.13) continue; const q = p.plat || p; if (X > q.x0 - m && X < q.x1 + m && Z > q.z0 - m && Z < q.z1 + m) { b = p; break; } } return b; }
  topH(x, y) { const p = this.platAt(x / TS, y / TS, this.cat.h, 0.3); return p ? p.y1 : this.cat.h; }
  solid(x, y) { const X = x / TS, Z = y / TS; if (this.wallAt(X, Z)) return true; for (const b of this.F) { if (b.soft && !b.block) continue; if (b.y0 >= HM_UP) continue; if (X > b.x0 - b.px && X < b.x1 + b.px && Z > b.z0 - b.pz && Z < b.z1 + b.pz) return true; } return false; }
  catSolid(x, y, c) {
    if (!c.top) return this.solid(x, y); const X = x / TS, Z = y / TS; return !this.platAt(X, Z, c.h);
  }
  hitsTop(x, y, h) { return this.onTop(x / TS, y / TS - 0.06, h, 0.2, 0.08); }
  // 桌上的東西：電視、花瓶、杯子（還沒推下去的）、躺在床上的人
  onTop(X, Z, h, m = 0, d = m * 0.6) {
    for (const b of this.F) { const q = b.stand; if (q && h > q[4] - 0.3 && h < q[5] && X > q[0] - m && X < q[2] + m && Z > q[1] - d && Z < q[3] + d) return true; }
    for (const f of this.flowers) if (Math.abs(f.h - h) < 0.14 && Math.abs(X - f.x) < 0.1 + m && Math.abs(Z - f.z) < 0.07 + d) return true; for (const o of this.toys) if (!o.gone && Math.abs(o.h - h) < 0.14 && Math.abs(X - o.x) < 0.09 + m && Math.abs(Z - o.z) < 0.06 + d) return true;
    for (const q of this.D.bumps ? this.D.bumps(this) : []) if (Math.abs(q[4] - h) < 0.14 && X > q[0] - m && X < q[2] + m && Z > q[1] - d && Z < q[3] + d) return true;
    { const D = this.duo; if (D && D.on && !D.off && h > 0.12 && Math.abs((D.oc.h || 0) - h) < 0.36 && Math.abs(X - D.X) < 0.2 + m && Math.abs(Z - D.Z) < 0.1 + d) return true; } return false;   // 橘貓坐在那裡
  }
  npcSolid(x, y) { const X = x / TS, Z = y / TS, f = this.fl(Z); if (X < 0.2 || X > this.W - 0.2 || Z < f.z0 + 0.2 || Z > f.z1 - 0.25) return true; for (const w of this.D.walls) if (Math.abs(Z - w.z) < 0.27 && (X < w.d0 + 0.02 || X > w.d1 - 0.02)) return true; for (const b of this.F) if (!b.soft && X > b.x0 - 0.05 && X < b.x1 + 0.05 && Z > b.z0 - 0.12 && Z < b.z1 + 0.14) return true; return false; }
  // ---------- 看得到嗎 ----------
  see3(ex, eh, ez, x, h, z) { for (const q of this.vis) if (segHit3(ex, eh, ez, x, h, z, q)) return false; return true; }
  seen(n) {
    const c = this.cat; if (c.inv > 0 || c.jump || c.und || n.blind || !n.active() || peekDown(n) || this.held || (this.doll && !(n.susp > 0.35))) return 0; const [ex, eh, ez] = n.eye3(), X = c.x / TS, Z = c.y / TS - 0.12, h = c.h || 0, d = Math.hypot(X - ex, Z - ez), R = n.range / TS * (n.spk || 1); if (d > R || (n.nearR && d < n.nearR && !(n.susp > 0.8))) return 0; if (this.hs) { const v = hsSeen(this, n); if (v !== undefined) return v; }
    const up = h + 0.34 - eh; if (up > 0.3 && (up > d * 0.62 || (h > 1.8 && hasCombo(this.run, 'beam'))) && !(n.at && n.at.lie && n.sitK > 0.5)) return 0; if (this.cloak && !c.moving && this.cloak.mv < 0.2 && this.cloak.amp > 0.8) return 0;   // 爬得夠高：人不會抬頭看那麼高
   
    if (angDiff(Math.atan2(Z - ez, X - ex), n.ang) > n.half) return 0; let k = 0; for (const y of [0.16, 0.42]) if (this.see3(ex, eh, ez, X, h + y, Z)) k += 0.5; return k;
  }
  detect(dt) {
    const c = this.cat;
    for (const n of this.eyes.length ? [...this.folk, ...this.eyes] : this.folk) {
      const k = this.seen(n);
      if (k > 0) {
        const [ex, , ez] = n.eye3(), d = Math.hypot(c.x / TS - ex, c.y / TS - ez), was = n.susp; let r = 0.95 * (1.5 - 0.9 * Math.min(1, d * TS / n.range)) * (c.running ? 1.45 : c.moving ? 0.85 : 0.6) * (0.5 + 0.5 * k) * (n.notice || 1); if ((this.sc.alert3 || []).includes(this.D.owner)) r *= 1.25; r *= this.dangerMul(n); if (this.cloak) r *= 0.55; if (hasCombo(this.run, 'housecat')) r *= 0.75;
        n.susp = Math.min(1, n.susp + r * dt); n.lastSeen = [c.x, c.y];
        if (was < 0.35 && n.susp >= 0.35) { SFX.at('q', n, 1.5); n.spot(this); }
        if (n.susp >= 1) { if (n.onFull) { n.onFull(this); continue; } this.caught(n); return; }
      } else n.susp = Math.max(0, n.susp - 0.38 * dt);
    }
  }
  caught(n) { n.susp = 1; this.startCute(n); }
  // ---------- 聲音 ----------
  noise(x, y, r, src = 'cat') {
    if (src === 'cat') r *= this.pawsMult() * (this.loud || 1) * (this.pets.some(p => p.on && Math.hypot(p.x - x / TS, p.z - y / TS) < 3) ? 0.6 : 1); if (this.musT > 0) r *= 0.45; if (this.event === 'rain') r *= 0.7; if (r < 2) return; this.fx.ring(x, y, r, src === 'cat' ? 'rgba(255,255,255,0.5)' : 'rgba(255,214,90,0.8)', src === 'cat' ? 0.5 : 0.9); const R0 = this.room(y / TS);
    for (const n of this.folk) { if (this.floors.length > 1 && this.fl(n.y / TS) !== this.fl(y / TS)) continue; const far = this.room(n.y / TS) !== R0 ? 0.72 : 1; if (dist(n.x, n.y, x, y) <= r * far) n.hearHome(x, y, r / TS, src, this); } if (this.D.onNoise) this.D.onNoise(this, x, y, r / TS, src);
  }
  // ---------- 每一格 ----------
  update(dt) {
    dt = Math.min(dt, 0.05); this.t += dt; const c = this.cat, was = [c.x, c.y]; if (c.inv > 0) c.inv -= dt; if (this.flap > 0) this.flap -= dt; c.hidden = false; c.home = false;
    if (this.card) { this.card.t += dt; c.t += dt; c.moving = false; return; }
    if (this.intro) this.introTick(dt);
    if (this.held) this.heldTick(dt);
    else if (this.tr) this.trTick(dt);
    else if (this.ride) { this.ride.carry(dt); }
    else if (this.hs) hsTick(this, dt);
    else {
      tailTick(this, dt); if (this.grab) grabTick(this, dt); c.walkMul = this.walkBase || 1;
      const lead = this.doll; if (lead && c.jump) c.move(dt, this, true); else if (lead) { c.t += dt; c.moving = false; c.running = false; if (lead.t > 0.4 && Input.vector().mag > 0.35) this.undoll(); else lead.t += dt; } else c.move(dt, this, !this.cloak);
      R3.dt0 = dt; if (c.top && !c.jump && !lead) this.edge(dt); else if (this.D.stones && !c.jump && !lead && !c.und && c.moving) this.hopStep(Input.vector(), 0.1); this.steps(dt);
      const Q = this.duo, qo = Q && Q.on && !Q.off && !Q.oc.jump && (Q.oc.h || 0) < 0.3 && Q.al >= 1 && Q.fl === this.floor ? bodyRec(Q.oc, 'cat') : null, qs = !!qo && Q.busy() && !Q.oc.moving;   // 橘貓坐著做事的時候，誰都要繞開；跟在後面的時候是牠讓
      const low = !c.top && !c.jump && (c.h || 0) < 0.3, B = this.bodies(), CB = bodyRec(c, 'cat'), PB = low ? B.concat(qs ? [qo] : [], this.posts.filter(p => Math.abs(p.o.x - c.x) < 20 && Math.abs(p.o.y - c.y) < 20)) : B; CB.main = true; if (low && c.moving) bodyCat(c, PB, TS, dt, (x, y) => !c.hits(this, x, y), was); if (low && !c.moving && c.pose !== 'belly') for (const b of PB) bodySlip(CB, b, TS, 40 * dt, (x, y) => !c.hits(this, x, y)); if (low) bodySqueeze(c, B, TS, dt);
      const free = (x, y) => !this.npcSolid(x, y) && !this.npcSolid(x - 3.4, y) && !this.npcSolid(x + 3.4, y); for (const m of B) if (m.o.bodyAside) bodyAside(m, TS, dt, free, B);
      const OC = qo ? [Object.assign(qo, { yields: !qs && !(Q.cush > 0) })] : []; if (low) for (const m of B) if (m.o.moving && m.o.path && m.o.path.length) { m.o.bodyAim = null; bodyWalk(m, B.concat(CB, OC), TS, dt, m.o.speed || 26, free); }
      if (low) this.stepAside(B, dt);
      // 保險：被人擠、被抽屜推，剛好卡進家具一點點的時候，慢慢滑出來
      if (!c.jump && !c.top && !c.und && !lead && c.hits(this, c.x, c.y)) { this.inT = (this.inT || 0) + dt; if (this.inT > 0.1) { let b = null; for (let r = 0.5; r <= 16 && !b; r += 0.5) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; if (!c.hits(this, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r)) { b = [Math.cos(a), Math.sin(a), r]; break; } } if (b) { const m = Math.min(b[2], 36 * dt); c.x += b[0] * m; c.y += b[1] * m; } } } else this.inT = 0;
    }
    this.tickPets(dt); hsWorld(this, dt); hideTick(this, dt); if (this.D.tick) this.D.tick(this, dt); if (this.sc.mode !== 'zone') return;
    for (const n of this.folk) n.update(dt, this); if (this.sc.mode !== 'zone') return;
    hideWatch(this, dt); this.detect(dt); if (this.sc.mode !== 'zone') return;
    this.fallTick(dt); this.findTarget();
  }
  // 有人要從貓站的地方走過去，窄窄的繞不開：貓自己跳到旁邊讓他過（不然兩個就卡在那裡）
  stepAside(B, dt) {
    const c = this.cat; if (this.asideT > 0) this.asideT -= dt;
    for (const m of B) {
      const n = m.o; if (!n.path || !n.path.length || (n.state !== 'live' && !n.nearR)) { n.jamT = 0; n.jx = undefined; continue; } const mv = n.jx === undefined ? 99 : Math.hypot(n.x - n.jx, n.y - n.jy); n.jx = n.x; n.jy = n.y; n.jamT = mv < (n.speed || 26) * dt * 0.35 ? (n.jamT || 0) + dt : Math.max(0, (n.jamT || 0) - dt * 2); if (n.jamT < 0.3 || this.asideT > 0 || c.jump || c.und) continue;
      const X = c.x / TS, Z = c.y / TS, NX = n.x / TS, NZ = n.y / TS; if (Math.hypot(X - NX, Z - NZ) > 0.95) continue; const h = Math.atan2(n.path[0][1] - n.y, n.path[0][0] - n.x), sd = Math.sin(Math.atan2(Z - NZ, X - NX) - h) >= 0 ? 1 : -1; let b = null;
      for (const r of [0.55, 0.75, 1.0, 1.3]) { for (const a of [1.57, 1.2, 2.0, 0.8, 2.5]) { for (const s of [sd, -sd]) { const x = X + Math.cos(h + a * s) * r, z = Z + Math.sin(h + a * s) * r, off = Math.abs((x - NX) * -Math.sin(h) + (z - NZ) * Math.cos(h)); if (off < 0.5 || c.hits(this, x * TS, z * TS) || this.wallBetween(X, Z, x, z) || c.hits(this, (x + X) / 2 * TS, (z + Z) / 2 * TS)) continue; b = [x, z]; break; } if (b) break; } if (b) break; }
      if (!b) for (const r of [1.0, 1.4]) { const x = NX - Math.cos(h) * r, z = NZ - Math.sin(h) * r; if (!c.hits(this, x * TS, z * TS) && !this.wallBetween(X, Z, x, z)) { b = [x, z]; break; } }
      if (b) { this.asideT = 1; n.jamT = 0; this.hopTo(b[0], b[1], 0, { quiet: true }); return; }
    }
  }
  // 被當成布偶抱著走：不能動，一動就穿幫
  heldTick(dt) {
    const H = this.held, c = this.cat, n = H.n, V = Input.vector(); H.t += dt; c.t += dt; c.moving = c.running = false; const d = n.dir, k = smooth(Math.min(1, H.t / 0.5)), tx = n.x + (d === 'left' ? -2.6 : d === 'right' ? 2.6 : 0), ty = n.y + (d === 'up' ? -1.4 : 1.4); if (H.t < 0.05) { H.x = c.x; H.y = c.y; H.h = c.h || 0; } c.x = lerp(H.x, tx, k); c.y = lerp(H.y, ty, k); c.h = lerp(H.h, 0.66, k); c.top = true; c.dir = d === 'up' ? 'up' : 'down';
    H.push = V.mag > 0.5 ? (H.push || 0) + dt : 0; if (H.t > 0.9 && H.push > 0.25) { this.held = null; this.doll = null; c.top = false; c.h = 0; c.pose = null; let p = null; for (let r = 7; r < 26 && !p; r += 2) for (let i = 0; i < 12; i++) { const a = i * 0.5236, x = n.x + Math.cos(a) * r, y = n.y + Math.sin(a) * r; if (!c.hits(this, x, y)) { p = [x, y]; break; } } if (p) { c.x = p[0]; c.y = p[1]; } n.talk('哇！會動！！', 1.8); n.setEmote('ex', 1.4); SFX.play('ex'); this.caught(n); }
  }
  bodies() { const L = this.folk.filter(n => !n.hidden && !n.sitK).map(n => bodyRec(n, 'man')); for (const p of this.pets) if (p.isDog) { if (!p.hidden) L.push(bodyRec(p, 'dog')); } else if (p.dock && p !== this.ride && p !== this.mount) L.push({ o: { x: p.x * TS, y: p.z * TS, role: 'prop', moving: false }, k: 'prop', w: 0.25, d: 0.2 }); return L; }
  // 用跑的會有腳步聲
  steps(dt) {
    const c = this.cat; if (c.running && c.moving && !c.jump) { c.noiseT = (c.noiseT || 0) - dt; if (c.noiseT <= 0) { c.noiseT = 0.45; const rl = c.top && this.platAt(c.x / TS, c.y / TS, c.h); if (rl && rl.rail === 2) hsRattle(this, rl); else SFX.play('step'); this.noise(c.x, c.y - 3, (rl && rl.rail === 2 ? 5.2 : 3.2) * TS, 'cat'); if (c.carry.length && Math.random() < [0.4, 0.2, 0][this.run.upg.gentle || 0]) { const f = c.carry[0]; f.fresh = Math.max(0.4, f.fresh - 0.05); this.puff.push({ x: c.x / TS, z: c.y / TS, y: 0.35 + (c.h || 0), t: 0, col: FLOWERS[f.t].color }); SFX.play('petal'); } } } else c.noiseT = Math.min(c.noiseT || 0, 0.15);
    for (const p of this.puff) p.t += dt; if (this.puff.length) this.puff = this.puff.filter(p => p.t < 9);
  }
  // ---------- 跳 ----------
  jumpNow() { const j = this.jumpSpot(), c = this.cat; if (j) { this.jl = { j, t: this.t }; return j; } const l = this.jl; return l && this.t - l.t < 0.35 && !c.jump && !c.und && !this.doll && !this.grab && !this.wallBetween(c.x / TS, c.y / TS, l.j.x, l.j.z) ? l.j : null; }   // 剛放開搖桿的那一下也還跳得到
  jumpMax() { const J = this.run.upg.jump ? [1.2, 1.55] : [0.82, 1.15]; if ((this.cat.h || 0) > 1.8) J[1] += (mLv(this.run, 'curtain') >= 3 ? 0.6 : 0) + (hasBr(this.run, 'curtain', 'A') ? 1 : 0); return J; }   // 跳多高、跳多遠
  jumpSpot() {
    const c = this.cat; if (c.jump || c.und || this.doll || this.grab) return null; const V = Input.vector(), a = V.mag > 0.2 ? Math.atan2(V.y, V.x) : c.rig && c.rig.psi !== undefined && !c.moving ? DIR_ANG[c.dir] : DIR_ANG[c.dir], X = c.x / TS, Z = c.y / TS, h = c.h || 0, [mh, md] = this.jumpMax(); let b = null, bs = 1e9;
    for (const p of this.F) {
      if (!p.top || (c.top && this.platAt(X, Z, h) === p)) continue; const q = p.plat || p, up = p.y1 - h; if (up > mh || (up < -0.05 && !c.top) || (!c.top && up < (p.step ? 0.05 : 0.2))) continue;
      const mx = Math.min(0.3, (q.x1 - q.x0) / 2), mz = Math.min(0.2, (q.z1 - q.z0) / 2); let x = clamp(X, q.x0 + mx, q.x1 - mx), z = p.zc !== undefined ? p.zc : clamp(Z, q.z0 + mz + 0.06, q.z1 - 0.06); const sp = this.standFree(p, x, z); if (!sp) continue; [x, z] = sp;
      const ex = Math.max(0, q.x0 - X, X - q.x1), ez = Math.max(0, q.z0 - Z, Z - q.z1), d = Math.hypot(ex, ez); if (d > md) continue; const off = angDiff(Math.atan2(z - Z, x - X), a); if (d > 0.5 && off > 1.25) continue; if (up < -0.05 && d < 0.12) continue; if (this.wallBetween(X, Z, x, z)) continue; const s = d + off * 0.5 + (up > -0.05 ? 0 : 0.56 + Math.min(1.4, -up) * 0.3); if (s < bs) { bs = s; b = { p, x, z, h: p.y1 }; }
    }
    return b;
  }
  // 桌上有花瓶、電視的地方不能站：找旁邊的空位
  standFree(p, x, z) { const q = p.plat || p, bad = (x, z) => this.onTop(x, z, p.y1, 0.24); if (!bad(x, z)) return [x, z]; for (let r = 0.08; r < 2.4; r += 0.08) for (const [u, v] of [[-r, 0], [r, 0], [0, r], [0, -r], [-r, r * 0.5], [r, r * 0.5], [-r, -r * 0.5], [r, -r * 0.5]]) { const X = x + u, Z = z + v; if (X > q.x0 + 0.2 && X < q.x1 - 0.2 && Z > q.z0 + 0.08 && Z < q.z1 && !bad(X, Z)) return [X, Z]; } return null; }
  wallBetween(x0, z0, x1, z1) { for (const w of this.D.walls) if ((z0 - w.z) * (z1 - w.z) < 0) { if ((this.cat.h || 0) > HM_DOOR - 0.45) return true;   // 比門還高的地方是牆
      const t = (w.z - z0) / (z1 - z0), x = x0 + (x1 - x0) * t; if (x < w.d0 + 0.2 || x > w.d1 - 0.2) return true; } return false; }
  hopTo(x, z, h, o = {}) { const c = this.cat, X = c.x / TS, Z = c.y / TS, d = Math.hypot(x - X, z - Z), up = h - (c.h || 0); c.jump = { x0: c.x, y0: c.y, x1: x * TS, y1: z * TS, t: 0, dur: clamp(0.3 + d * 0.1 + Math.abs(up) * 0.12, 0.3, 0.62), h0: c.h || 0, h1: h, top: h > 0.05, hopPx: 5 + d * 3 + Math.max(0, up) * 3 }; c.dir = Math.abs(x - X) > Math.abs(z - Z) * 0.8 ? (x > X ? 'right' : 'left') : z > Z ? 'down' : 'up'; c.box = null; c.pose = null; SFX.play('jump'); if (!o.quiet) this.landAt = 0.02; }
  // 走到家具邊邊還一直推：自己跳下去
  edge(dt) {
    const c = this.cat, V = Input.vector(); if (V.mag < 0.3) { this.edgeT = 0; return; } const r = 0.42, X = c.x / TS, Z = c.y / TS, fx = X + V.x * r, fz = Z + V.y * r; if (this.platAt(fx, fz, c.h, 0)) { this.edgeT = 0; return; }
    const cur = this.platAt(X, Z, c.h, 0.1), rail = cur && cur.rail; this.edgeT = (this.edgeT || 0) + dt; if (cur && cur.step) { if (this.hopStep(V, 0.05)) return; if (this.edgeT < 0.5) return; } if (rail && Math.abs(V.y) < Math.abs(V.x) * 1.3 && this.platAt(X + Math.sign(V.x) * r, Z, c.h, 0.02)) { this.edgeT = 0; return; } if (this.edgeT < (c.h > 1.5 ? 0.24 : 0.16)) return;   // 窄窄的桿子上：沿著走的時候不會不小心掉下去
    if (c.h > 1.5) { const j = this.jumpSpot(); if (j && Math.abs(j.h - c.h) < 0.62 && Math.hypot(j.x - X, j.z - Z) < 1.5 && angDiff(Math.atan2(j.z - Z, j.x - X), Math.atan2(V.y, V.x)) < 0.75) { this.edgeT = 0; this.jl = null; this.hopTo(j.x, j.z, j.h); return; } }   // 在高處往旁邊的櫃子走：直接跳過去
    const s = this.dropSpot(V.x, V.y); if (s && !(this.D.dropOk && !this.D.dropOk(this, s))) { this.edgeT = 0; this.hopTo(s[0], s[1], s[2]); }
  }
  // 踏腳石：往下一顆推，自己就跳過去；站在地上往石頭走，也會自己踩上去
  hopStep(V, wait) { const c = this.cat, j = V.mag > 0.3 ? this.jumpSpot() : null, X = c.x / TS, Z = c.y / TS; if (!j || !(j.p.step || (this.platAt(X, Z, c.h || 0, 0.1) || {}).step) || Math.abs(j.h - (c.h || 0)) > 0.5 || angDiff(Math.atan2(j.z - Z, j.x - X), Math.atan2(V.y, V.x)) > 0.72 || (!c.top && Math.hypot(j.x - X, j.z - Z) > 0.86)) { this.stepT = 0; return false; } this.stepT = (this.stepT || 0) + R3.dt0; if (this.stepT < wait) return false; this.stepT = 0; this.edgeT = 0; this.jl = null; this.hopTo(j.x, j.z, j.h); return true; }
  dropSpot(vx, vy) {
    const c = this.cat, X = c.x / TS, Z = c.y / TS, l = Math.hypot(vx, vy) || 1; vx /= l; vy /= l; const old = [c.top, c.h], cur = this.platAt(X, Z, c.h, 0.12), cq = cur && (cur.plat || cur), hi = c.h > HM_DOOR - 0.45, thru = (x, z) => (cq && x > cq.x0 - 0.2 && x < cq.x1 + 0.2 && z > cq.z0 - 0.2 && z < cq.z1 + 0.2) || (hi && this.D.walls.some(w => Math.abs(z - w.z) < 0.4));   // 不會穿過自己站的層板、也不會貼著牆往下掉
    for (const da of [0, 0.5, -0.5, 1, -1]) for (let r = 0.45; r < 2.2; r += 0.15) {
      const a = Math.atan2(vy, vx) + da, x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r; if (this.wallBetween(X, Z, x, z) || thru(x, z)) continue; let p = null; for (const q of this.F) if (q.top && q.y1 < c.h - 0.1) { const u = q.plat || q; if (x > u.x0 + 0.12 && x < u.x1 - 0.12 && z > u.z0 + 0.1 && z < u.z1 && (!p || q.y1 > p.y1)) p = q; }
      if (p) { const sp = this.standFree(p, x, z); if (sp) return [sp[0], sp[1], p.y1]; continue; } if (this.platAt(x, z, c.h, 0.05)) continue; if (this.F.some(b => b.y1 > 0.2 && x > b.x0 - 0.05 && x < b.x1 + 0.05 && z > b.z0 - 0.05 && z < b.z1 + 0.12)) continue; c.top = false; const bad = c.hits(this, x * TS, z * TS); [c.top, c.h] = old; if (!bad) return [x, z, 0];
    } [c.top, c.h] = old; return null;
  }
  // ---------- 推下去 ----------
  pushToy(o) { const c = this.cat, b = this.fur[o.on]; o.gone = true; o.used = true; const q = b.plat || b, dirs = [[0, q.z1 - o.z, 0, 1], [0, 0, 0, 0]], L = [[o.x - q.x0, -1, 0], [q.x1 - o.x, 1, 0], [q.z1 - o.z, 0, 1]].filter(e => !e[3]).sort((u, v) => u[0] - v[0])[0]; this.falls.push({ o, x: o.x, z: o.z, y: b.y1, vx: L[1], vz: L[2], d: L[0] + 0.12, t: 0, vy: 0, r: 0 }); this.pawT = 0.42; c.dir = L[1] ? (L[1] > 0 ? 'right' : 'left') : 'down'; c.play = { n: 'reach', o: { ay: 9, cam: 0 }, k: 1.7, psi: L[1] ? (L[1] > 0 ? 0.3 : Math.PI - 0.3) : Math.PI / 2 }; SFX.tone(300, 0.08, { to: 210, vol: 0.08, type: 'triangle' }); }
  fallTick(dt) {
    if (this.pawT > 0) { this.pawT -= dt; if (this.pawT <= 0) this.cat.play = null; }
    for (const f of this.falls) {
      f.t += dt; if (f.done) continue; if (f.d > 0) { const st = Math.min(f.d, (f.t < 0.18 ? 0.5 : 1.9) * dt); f.d -= st; f.x += f.vx * st; f.z += f.vz * st; continue; }
      const sup = f.vy <= 0 && this.F.find(b => !b.nodraw && b.y1 > 0.1 && b.y1 < (f.yT === undefined ? f.y : f.yT) - 0.12 && f.y <= b.y1 + 0.03 && f.x > b.x0 - 0.03 && f.x < b.x1 + 0.03 && f.z > b.z0 - 0.03 && f.z < b.z1 + 0.03); if (sup) { f.y = f.yT = sup.y1; f.vy = 0; f.d = (f.vz ? sup.z1 - f.z : f.vx > 0 ? sup.x1 - f.x : f.x - sup.x0) + 0.12; SFX.noise(0.05, { vol: 0.14, freq: 1500 }); continue; }   // 掉在下面的家具上：彈一下再滑下去，不會穿過去
      f.vy -= 9 * dt; f.y += f.vy * dt; f.x += f.vx * 0.5 * dt; f.z += f.vz * 0.5 * dt; f.r += dt * 7 * (f.vx || 1); if (f.y <= 0.05) { f.y = 0.05; if (Math.abs(f.vy) > 1.4 && !f.b) { f.b = 1; f.vy = -f.vy * 0.28; this.crash(f); } else { f.done = true; f.o.floor = [f.x, f.z]; } }
    }
  }
  crash(f) { const o = f.o; if (o.snd === 'metal') { SFX.play('knock'); } else if (o.snd === 'soft') SFX.noise(0.08, { vol: 0.2, freq: 500 }); else { SFX.noise(0.18, { vol: 0.32, freq: 5200 }); SFX.tone(2300, 0.14, { to: 1700, vol: 0.12, type: 'triangle' }); SFX.tone(3100, 0.1, { delay: 0.04, vol: 0.08, type: 'triangle' }); } this.fx.text(f.x * TS, f.z * TS - 8, o.word || '匡啷！', '#ffd25a'); vibrate(25); this.stats.knocks = (this.stats.knocks || 0) + 1; this.lastPush = { o, x: f.x, z: f.z, t: this.t }; this.noise(f.x * TS, f.z * TS, (o.r || 7) * TS, 'obj'); if (this.D.onCrash) this.D.onCrash(this, f); }
  // ---------- 旁邊有什麼 ----------
  near(o, r = 0.95) { const c = this.cat, h = o.h || 0; if (h - (c.h || 0) > (o.reach || 0.5) || h - (c.h || 0) < -0.45) return 99; return Math.hypot(o.x - c.x / TS, (o.z - c.y / TS) * 0.9) / r; }
  findTarget() {
    if (this.tr) { this.target = null; this.js = null; UI.setAction(this.tr.label || null); UI.setSkills(this.tr.sk ? this.tr.sk() : []); UI.setWait(false, false); return; }
    const c = this.cat; let b = null, bd = 1; const put = (k, o, r) => { const d = this.near(o, r); if (d < bd) { bd = d; b = { kind: k, o }; } };
    if (this.doll) { this.target = null; UI.setAction(null); this.skills(); return; } if (this.hs) { this.js = null; hsTarget(this); return; }
    if (!c.jump) {
      for (const f of this.flowers) if (f.avail && !(f.lock && f.lock(this))) put('flower', f, f.r || 0.95);
      for (const o of this.toys) if (!o.gone) put('push', o, o.pr || 0.75);
      for (const m of this.mems) if (!m.need || m.need(this)) put('look', m, (m.r || 0.9) * (this.S.mem[m.id] ? 0.66 : 1));
      for (const s of this.D.spots ? this.D.spots(this) : []) put(s.kind, s, s.r || 0.9);
      for (const s of hsSpots(this)) put(s.kind, s, s.r || 0.9);
      const g = this.D.gate; put('gate', { x: g.x, z: g.z, h: 0 }, 0.85);
      if (!b && this.tail && this.tail.n && this.tail.k >= 1 && this.tail.on) b = { kind: 'loot' };
      if (lowOn(this) && !(b && b.o && b.o.low)) b = { kind: 'leave' };
    }
    if (b && b.kind === 'gate' && !c.carry.length) { const m = this.mems.find(m => m.gate); if (m && !this.S.mem[m.id] && this.t > 6) b = { kind: 'look', o: m }; }   // 第一次走回貓門：看到背面有字
    this.target = b; const cap = this.capacity(); UI.setAction(!b ? null : b.kind === 'flower' ? (c.carry.length >= cap ? '嘴巴滿了' : '叼') : b.kind === 'push' ? '推' : b.kind === 'look' ? '看看' : b.kind === 'gate' ? (c.carry.length ? '塞出去' : '鑽出去') : b.kind === 'loot' ? '摸' : b.kind === 'leave' ? '鑽出去' : b.o.label); this.skills();
  }
  skills() { const L = [], j = this.jumpNow(); this.js = j; if (j) L.push({ id: 'jump', label: j.h > (this.cat.h || 0) + 0.05 ? '跳上去' : j.h < (this.cat.h || 0) - 0.2 ? '跳下去' : '跳過去', n: '' }); if (this.cat.top && !this.cat.jump && !this.doll && !(j && j.h < (this.cat.h || 0) - 0.2)) L.push({ id: 'down', label: this.ride ? '跳下來' : '跳下去', n: '' }); if (this.D.skills) this.D.skills(this, L); hsSkills(this, L); UI.setSkills(L.slice(0, 3)); UI.setWait(false, false); }
  skill(id) {
    const c = this.cat; if (this.tr) { if (this.tr.skill) this.tr.skill(id); return; } if (this.card || c.jump || (this.hs && (id === 'jump' || id === 'down'))) return; if (id === 'jump') { const j = this.jumpNow(); if (j) { this.jl = null; if (this.ride) { this.ride = null; c.play = null; } this.hopTo(j.x, j.z, j.h); } return; } if (id === 'down' && this.ride) { this.rideOff(); return; }
    if (id === 'down') { const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[c.dir], s = this.dropSpot(v[0], v[1]) || this.dropSpot(0, 1); if (s) this.hopTo(s[0], s[1], s[2]); return; }
    if (hsSkill(this, id)) return; if (this.D.skill) this.D.skill(this, id);
  }
  action() {
    if (this.card) { this.closeCard(); return; } if (this.tr) return; const b = this.target, sc = this.sc, c = this.cat; if (!b || c.jump || this.grab || (this.hs && b.kind !== 'qmem' && b.kind !== 'curl')) return;
    if (b.kind === 'loot') { lootTake(this); return; } if (b.kind === 'leave') { hideLeave(this, 0, 0); return; }
    if (b.kind === 'flower') {
      if (c.carry.length >= this.capacity()) { SFX.play('nope'); UI.toast('嘴巴滿了，先叼到貓門塞出去'); return; } const f = b.o; f.avail = false; c.carry.push({ t: f.t, fresh: f.fresh || 1.25, pot: f }); this.got++; SFX.play('pick'); if (Math.random() < 0.4) CATV.say('trill', { vol: 0.35, delay: 0.14 });
      this.fx.text(f.x * TS, f.z * TS - 10, FLOWERS[f.t].name, '#ffe2ea', 1.4, 0.6 + (f.h || 0)); if (!this.tips.homeCarry) { this.tips.homeCarry = 1; UI.toast('養在屋裡的花比較新鮮，賣得比較貴！叼到貓門「塞出去」，就能再回來拿', 3800); } if (this.D.onTake) this.D.onTake(this, f); return;
    }
    if (b.kind === 'push') { this.pushToy(b.o); if (!this.tips.homePush) { this.tips.homePush = 1; UI.toast('聲音會把人引過去！趁機去別的地方', 2800); } return; }
    if (b.kind === 'look') { this.openMem(b.o); return; }
    if (b.kind === 'gate') { if (c.carry.length) this.passOut(); else this.leave(); return; }
    if (hsUse(this, b.kind, b.o)) return; if (this.D.use) this.D.use(this, b.kind, b.o);
  }
  // 從貓門把花塞出去：直接算進店裡
  passOut() { const c = this.cat, N = this.run.nightIdx || 0; for (const f of c.carry) if (f.pot && f.pot.zone === 'home' && f.pot.id) this.S.got[f.pot.id] = N; this.flap = 0.7; this.out = (this.out || 0) + c.carry.length; SFX.play('door'); this.sc.depositAll(); }
  leave(o = {}) {
    if (this.left) return; this.left = true; this.tr = null; this.cat.calm = false; this.gone = false; hsReset(this); if (this.D.exit) this.D.exit(this, this.sc); this.ride = this.mount = null; if (this.cat.carry.length && !o.kicked) this.passOut(); const sc = this.sc, c = this.cat, A = this.D.alley; Object.assign(c, { jump: null, top: false, h: 0, und: null, pose: null, play: null, moving: false, mlO: null }); if (c.rig) c.rig.thO = undefined; this.doll = null;
    if (!o.kicked) { UI.fade(() => { if (G.scene !== sc) return; sc.zone = null; sc.mode = 'play'; c.x = A.out[0] * TS; c.y = A.out[1] * TS; c.dir = 'down'; c.inv = 1.4; sc.snapCam = true; SFX.play('door'); UI.banner(this.D.outName || '巷子'); if (this.out) UI.toast(`從${this.D.name}帶出 ${this.out} 朵花`, 2400); }); sc.mode = 'homefade'; }
    else sc.zone = null;
  }
  // ---------- 回憶 ----------
  openMem(m) { const first = !this.S.mem[m.id]; this.S.mem[m.id] = 1; this.card = { m, t: 0, first }; Input.release(); UI.setAction(null); UI.setSkills([]); SFX.play('chime'); Input.game = type => { if (type === 'down' || type === 'tap' || type === 'key' || type === 'press') this.closeCard(); return true; }; }
  closeCard() { if (!this.card || this.card.t < 0.5) return; const m = this.card.m, first = this.card.first, sec = this.card.sec; this.card = null; Input.game = null; Input.release(); if (first && sec) secretDone(this); else if (first) { this.run.cans += 3; SFX.play('heart'); const n = this.mems.filter(q => this.S.mem[q.id]).length; UI.toast(n >= this.mems.length ? `${this.D.who}的回憶都找到了！罐罐 +3　可以留一朵花給${this.D.who}` : `找到${this.D.who}的回憶 ${n}/${this.mems.length}　罐罐 +3`, 3200); } }
  // 2D 備用畫面：不畫立體的時候只看得到平面圖
  render(g, W, H) { const c = this.cat, s = W / this.W, oy = c.y / TS * s - H / 2; g.fillStyle = '#241c30'; g.fillRect(0, 0, W, H); g.fillStyle = '#8a7a68'; g.fillRect(0, -oy, W, this.L * s); g.fillStyle = '#5a4438'; for (const b of this.F) g.fillRect(b.x0 * s, b.z0 * s - oy, (b.x1 - b.x0) * s, (b.z1 - b.z0) * s); g.fillStyle = '#ff9fcb'; for (const f of this.flowers) if (f.avail) { g.beginPath(); g.arc(f.x * s, f.z * s - oy, 6, 0, 7); g.fill(); } g.fillStyle = '#7ad0ff'; for (const n of this.folk) if (!n.hidden) { g.beginPath(); g.arc(n.x / TS * s, n.y / TS * s - oy, 14, 0, 7); g.fill(); } g.fillStyle = '#e8913a'; g.beginPath(); g.arc(c.x / TS * s, c.y / TS * s - oy, 9, 0, 7); g.fill(); }
}

{ const h = Cat.prototype.hits; Cat.prototype.hits = function (scene, x, y) { return h.call(this, scene, x, y) || !!(scene.isHome && this.top && scene.hitsTop(x, y, this.h)); }; }
// ================= 住在裡面的人 =================
const HM_TALK = { wang: { miss: ['咦？我的花呢？'], missEnd: ['是我記錯了嗎……', '算了，明天再換一把。'], drop: '哎唷，怎麼掉下來了？', turn: ['嗯……', '再五分鐘……', '（翻身）'], hangBed: ['床底下……有聲音？', '是老鼠嗎？'], hangSofa: ['沙發底下有東西在動？', '欸？底下是誰？'], woke: ['……誰啊？', '小芸？是妳嗎？', '外面有聲音……'], dream: '是作夢喔……' } };
// 一天的作息寫成一段一段的劇本（產生器函式），被打斷（聽到聲音、看到貓）就放下，處理完再從現在的狀況重新接下去
class HomeFolk extends NightNPC {
  constructor(hm, key, cuteKey, o) { super(key, cuteKey, Object.assign({ speed: 22, flash: false }, o)); this.hm = hm; this.inHome = true; this.state = 'live'; this.script = null; this.sitK = 0; this.at = null; this.blind = false; this.eyeH = 1.42; this.notice = 1; this.range = this.range0 = (o.range || 5) * TS; this.half = this.half0 = o.half || 0.54; this.bounds = [0.4 * TS, 0.4 * TS, (hm.W - 0.4) * TS, (hm.L - 0.4) * TS]; }
  active() { return !this.hidden && !/inside|pet|gohome/.test(this.state); }
  eye() { return [this.x + Math.cos(this.ang) * 2, this.y - 2 + Math.sin(this.ang) * 2]; }
  eye3() { const a = this.at && this.sitK > 0.5 ? this.at : null; return a ? [a.x, a.eye || 1.55, a.ez === undefined ? a.z : a.ez] : [this.x / TS, this.eyeH, this.y / TS - 0.1]; }
  feel(e, p, t = 0.3) { this.mood = { e, p }; this.moodT = t; }
  talk(s, d = 1.9) { peekSay(this, s, d); }
  resume() { this.path = []; this.moving = false; this.state = 'live'; this.script = null; this.range = this.range0; this.half = this.half0; }
  // 看到貓的那一刻
  spot() { if (this.state !== 'alert') { this.leaveSeat(); this.state = 'alert'; this.path = []; this.script = null; } }
  leaveSeat() { }
  hearHome(x, y, r, src, hm) { if (y > hm.L * TS || this.y > (hm.L - 0.3) * TS) return; if (!this.active() || this.state === 'alert' || this.peek) { if (this.peek) this.hear(x, y, hm); return; } if (this.blind && r < 5) return; this.goSee(x, y); }
  // 要過去看的地方站不了人（牆邊、家具上）：找旁邊站得下的位置，先找同一個房間的
  clampPt(x, y, hm) {
    if (!hm || !hm.isHome) return super.clampPt(x, y, hm); const ok = (a, b) => !hm.npcSolid(a, b) && !hm.npcSolid(a - 3.6, b) && !hm.npcSolid(a + 3.6, b); if (ok(x, y)) return [x, y]; const R = hm.room(y / TS), f = hm.fl(y / TS);
    for (const same of [true, false]) for (let r = 1.5; r <= 36; r += 1.5) { let b = null, bd = 1e9; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, p = x + Math.cos(a) * r, q = y + Math.sin(a) * r; if (!ok(p, q) || hm.fl(q / TS) !== f || (same && hm.room(q / TS) !== R)) continue; const d = dist(p, q, this.x, this.y); if (d < bd) { bd = d; b = [p, q]; } } if (b) return b; }
    return super.clampPt(x, y, hm);
  }
  goSee(x, y, sp = 1.3) { const p = this.clampPt(x, y, this.hm); this.script = null; this.state = 'investigate'; this.goTo([p], this.baseSpeed * sp); this.setEmote('q', 1); SFX.at('q', this, 1.5); }
  // 起身、坐下的時候慢慢移過去
  seatStep(dt) { const want = this.wantSit ? 1 : 0; if (this.sitK !== want) { const d = this.at && this.at.dur; this.sitK = clamp(this.sitK + (want ? dt / (d || 0.5) : -dt / (d || 0.42)), 0, 1); } if (this.sitK <= 0 && !this.wantSit) this.at = null; return this.sitK === want; }
  update(dt, hm) {
    if (this.peekSay && this.state === 'live') { this.peekSay.t += dt; if (this.peekSay.t > this.peekSay.d) this.peekSay = null; }
    if (this.state !== 'live') { this.wantSit = false; if (!this.seatStep(dt)) { Human.prototype.update.call(this, dt); this.moving = false; return; } this.blind = false; super.update(dt, hm); return; }
    Human.prototype.update.call(this, dt); if (this.missT > 0) { this.missT -= dt; if (this.missT <= 0) { if (this.sitK > 0) { this.talk(LOOT[this.loot].q, 2.1); this.feel('doubt', 'idle', 1); } else { this.script = null; this.state = 'search'; this.gl = { ph: 'pat', t: 0, dir: Math.random() < 0.5 ? 1 : -1 }; return; } } }
    if (!this.script) { this.script = this.life(hm); this.script.next(); } const r = this.script.next(dt); if (r.done) this.script = null;
  }
  // ---- 劇本用的動作 ----
  *life() { for (;;) yield; }
  *wait(t, f) { while (t > 0) { const dt = yield; t -= dt; if (f && f(dt, t) === false) return; } }
  *go(x, z, sp = 1) { this.nosy = Math.random() < 0.3; this.path = []; this.goTo([[x * TS, z * TS]], this.baseSpeed * sp); let k = 0; for (;;) { const dt = yield; this.seatStep(dt); if (this.stepPath(dt)) return true; if ((k += dt) > 16) { this.path = []; this.moving = false; return false; } } }
  *turn(a, v = 6) { for (let k = 0; k < 1.2;) { const dt = yield; k += dt; this.moving = false; this.ang = angTurn(this.ang, a, dt * v); this.turning = 0.16; this.dir = angToDir(this.ang); if (angDiff(this.ang, a) < 0.04) return; } }
  // 坐到椅子（沙發）上：先走到前面，轉身，再坐
  *sit(s) { if (this.at === s && this.sitK >= 1) return; if (this.sitK > 0 && this.at !== s) yield* this.rise(); yield* this.go(s.fx, s.fz); yield* this.turn(s.ang === undefined ? Math.PI / 2 : s.ang); this.at = s; this.wantSit = true; while (!this.seatStep(yield)); }
  // 從大門進來、出去（門外看得到，所以真的從外面走進來）
  *walkTo(x, z, sp = 1) { this.path = [[x * TS, z * TS]]; this.speed = this.baseSpeed * sp; for (let k = 0; k < 6;) { const dt = yield; k += dt; if (this.stepPath(dt)) return; } this.path = []; }
  *comeIn(hm) {
    const g = hm.D.gate, dx = hm.D.doorX || g.x; [0, 0.16, 0.3, 0.52].forEach((d, i) => SFX.tone(i === 3 ? 900 : 2100 + i * 260, 0.05, { delay: d, vol: 0.12, type: 'square' })); hm.keyT = 2.2; UI.toast(hm.D.backLine || '喀嚓……是鑰匙的聲音！快躲起來！', 2200); vibrate([30, 60, 30]);
    this.x = dx * TS; this.y = (hm.L + 1.6) * TS; this.ang = -Math.PI / 2; this.dir = 'up'; this.hidden = false; this.inHome = false; yield* this.wait(1.7); hm.doorT = 1; SFX.play('door'); yield* this.wait(0.35); yield* this.walkTo(dx, hm.L - 0.75); hm.doorT = 0; SFX.play('door'); this.nosy = false; yield* this.wait(0.7, () => this.feel('neutral', 'bow')); this.inHome = true; SFX.noise(0.05, { vol: 0.06, freq: 700 });   // 在門口換上室內拖
  }
  *goOut(hm) { const dx = hm.D.doorX || hm.D.gate.x; yield* this.go(dx, hm.L - 0.8); yield* this.wait(0.5, () => this.feel('neutral', 'bow')); this.inHome = false; hm.doorT = 1; SFX.play('door'); yield* this.wait(0.35); yield* this.walkTo(dx, hm.L + 1.7); hm.doorT = 0; SFX.play('door'); yield* this.wait(0.3); this.hidden = true; }
  *rise() { this.wantSit = false; while (!this.seatStep(yield)); }
  // 花瓶空了、東西掉了、睡覺、被吵醒、倒掛下來看底下：每個人都一樣，只有台詞不同
  get T() { return HM_TALK[this.key] || HM_TALK.wang; }
  *missing(hm, f) { yield* this.go(f.sx === undefined ? f.x : f.sx, f.sz === undefined ? f.z + 0.9 : f.sz); this.face(f.x * TS, f.z * TS); this.talk(pick(this.T.miss), 2); this.setEmote('q', 1.4); SFX.play('q'); yield* this.wait(1.4, () => this.feel('shock', 'hips')); const a = this.ang; yield* this.wait(4.4, (d, t) => { this.feel('doubt', 'look'); this.ang = a + Math.sin((4.4 - t) * 1.5) * 2.2; this.turning = 0.16; this.dir = angToDir(this.ang); }); this.talk(pick(this.T.missEnd), 1.8); }
  // 蹲在掉下來的東西旁邊：挑一塊空的地板，不會蹲進桌子裡
  standBy(hm, x, z) { const s = x > hm.W / 2 ? -1 : 1, ok = (a, b) => a > 0.45 && a < hm.W - 0.45 && b > 0.5 && b < hm.L - 0.5 && !hm.npcSolid(a * TS, b * TS); for (const r of [0.5, 0.66, 0.85, 1.05]) for (const [u, v] of [[s, 0.3], [-s, 0.3], [s, -0.35], [-s, -0.35], [s * 0.4, 0.95], [-s * 0.4, 0.95], [0, -1]]) { const a = x + u * r, b = z + v * r; if (ok(a, b)) return [a, b]; } const p = this.clampPt(x * TS, z * TS, hm); return [p[0] / TS, p[1] / TS]; }
  *tidy(hm, f) {
    this.talk(f.o.say || this.T.drop, 2); const sb = this.standBy(hm, f.x, f.z); yield* this.go(sb[0], sb[1], 1.2); this.face(f.x * TS, f.z * TS); const g0 = this.range; yield* this.wait(3.0, () => { this.feel('worry', 'kneel'); this.half = 0.5; this.range = 1.3 * TS; }); f.clean = true; hm.falls = hm.falls.filter(q => q !== f); this.range = g0; this.half = this.half0; const a = this.ang; yield* this.wait(1.6, (d, t) => { this.feel('doubt', 'look'); this.ang = a + Math.sin((1.6 - t) * 3) * 0.9; this.dir = angToDir(this.ang); this.turning = 0.16; });
  }
  *sleep(hm) {
    this.at = hm.bed; this.wantSit = true; hm.sleeping = true; while (!this.seatStep(yield)) this.feel('sleepy', 'bedup'); yield* this.wait(1.6, () => this.feel('sleepy', 'bedup')); hm.lampOn = 0; SFX.play('light'); let next = 9 + Math.random() * 5;
    for (;;) {
      this.blind = true; const dt = yield; this.seatStep(dt); this.feel('sleepy', 'sleep'); hm.turn = 0; next -= dt; if (hm.deep > 0) { this.wakeUp = null; next = Math.max(next, 1.5); } if (this.wakeUp) { yield* this.woke(hm); next = 10; continue; }
      if (next < 0) { this.talk(pick(this.T.turn), 1.3); yield* this.wait(1.2, (d, t) => { this.feel('sleepy', 'sleep'); hm.turn = Math.sin((1.2 - t) / 1.2 * Math.PI); }); hsTurned(hm); this.blind = false; this.ang = Math.PI / 2; this.range = 3.1 * TS; this.half = 0.8; yield* this.wait(1.7, () => { this.feel('doubt', 'sleep'); }); this.range = this.range0; this.half = this.half0; next = 11 + Math.random() * 7; }
    }
  }
  // 坐在沙發上，覺得底下有東西：站起來、繞到後面，跪下去看
  *lookUnder(hm, h) { this.setEmote('q', 1.2); SFX.at('q', this, 1.5); this.talk(pick(this.T.hangSofa), 1.7); this.lookAng = undefined; yield* this.wait(0.7, () => this.feel('doubt', 'sofa')); yield* this.rise(); hm.hideW = hm.hideW || { cool: 0, t: 0, n: 0, far: 0 }; startPeek(hm, this, h, true); this.script = null; yield; }
  *hang(hm, h, x) {
    const c = hm.cat, x0 = this.x, y0 = this.y, P = this.peek = { h, x: x * TS, y: (h.z1 + 0.4) * TS, ph: 'stand', t: 0, hang: 1, hand: (c.x / TS < x ? -1 : 1) * 0.47, k: 0, ex: 0, lit: 0, stick: 0, a: 0, dir: 1, seen: false, saw: true, turns: 0, lim: 1.15, P: PEEKER[this.key] }, next = p => { P.ph = p; P.t = 0; }, done = () => { this.peek = null; this.x = x0; this.y = y0; if (hm.hideW) hm.hideW.cool = 8; }; this.talk(pick(h.k === 'bed' ? this.T.hangBed : this.T.hangSofa), 1.7); SFX.play('q');
    for (;;) {
      const dt = yield; P.t += dt; const here = c.und === h && hm.mode === 'play'; this.seatStep(dt); this.feel(P.ph === 'found' ? 'shock' : 'doubt', h.k === 'bed' ? (P.ph === 'stand' ? 'bedup' : 'sleep') : P.ph === 'stand' ? 'sofa' : 'sofalean');
      if (P.ph === 'stand') { if (P.t > 1.25) { next('kneel'); this.x = P.x; SFX.tone(150, 0.3, { type: 'sine', vol: 0.12, to: 70 }); if (hm.cview) hm.cview.sh = Math.max(hm.cview.sh, 0.025); } }
      else if (P.ph === 'kneel') { P.k = Math.min(1, P.k + dt / 0.55); if (P.t > 0.85) { next('scan'); P.a = beamTo(P, c.x / TS) > 0 ? -P.lim : P.lim; P.dir = -Math.sign(P.a); SFX.tone(1900, 0.03, { vol: 0.12, type: 'square' }); if (!hm.tips.hang) { hm.tips.hang = 1; UI.toast(h.k === 'bed' ? `${heOf(this.key)}倒過來看床底下！從另一邊溜出去，或躲到光照不到的地方` : `${heOf(this.key)}彎下來看了！往旁邊溜出去`, 3600); } } }
      else if (P.ph === 'scan') {
        const lit = here ? beamLit(hm, P) : 0; P.lit += (lit - P.lit) * Math.min(1, dt * 14); if (lit > 0.3) { P.stick = 0.55; P.ex = Math.min(1, P.ex + dt / P.P.rec * (0.45 + 0.55 * lit)); if (!P.seen) { P.seen = true; SFX.tone(990, 0.08, { vol: 0.12 }); } } else { P.stick = Math.max(0, P.stick - dt); P.ex = Math.max(0, P.ex - dt * 0.55); if (P.ex <= 0) P.seen = false; }
        if (P.stick > 0 && here) P.a += clamp(beamTo(P, c.x / TS) - P.a, -0.7 * dt, 0.7 * dt); else { P.a += P.dir * P.P.sp * 1.15 * dt; if (Math.abs(P.a) > P.lim && Math.sign(P.a) === P.dir) { P.a = P.lim * P.dir; P.hold = (P.hold || 0) + dt; if (P.hold > 0.35) { P.hold = 0; P.dir = -P.dir; P.turns++; } } }
        P.hb = (P.hb || 0) - dt; if (here && P.hb <= 0) { P.hb = lerp(0.95, 0.42, P.ex); [0, 0.13].forEach((d, i) => SFX.tone(58 - i * 6, 0.1, { type: 'sine', vol: 0.16 + 0.12 * P.ex, delay: d, to: 40 })); }
        if (P.ex >= 1) { next('found'); this.talk(P.P.yes, 2.2); SFX.play('ex'); vibrate([60, 40, 60]); } else if ((P.turns >= 2 && P.stick <= 0) || P.t > 9 || (!here && P.t > 1.6)) { next('up'); this.talk(pick(P.P.no), 1.9); if (here) hideWin(hm, this, P); }
      }
      else if (P.ph === 'found') { if (here) c.moving = false; if (P.t > 1.0) { if (here) { this.sitK = 0; this.wantSit = false; this.at = null; this.y = P.y; hm.sleeping = false; hidePull(hm, this); return; } done(); return; } }
      else if (P.ph === 'up') { P.k = Math.max(0, P.k - dt / 0.4); if (P.t > 0.5) { done(); return; } }
    }
  }
  *woke(hm) { const w = this.wakeUp; this.wakeUp = null; this.setEmote('q', 1.2); SFX.play('q'); yield* this.wait(0.7, () => this.feel('doubt', 'bedup')); hm.lampOn = 1; SFX.play('light'); this.blind = false; { const h = hm.cat.und; if (h && h.k === 'bed') { yield* this.hang(hm, h, hm.hangX || 6.55); if (this.state !== 'live') return; yield* this.wait(0.8, () => this.feel('sleepy', 'bedup')); hm.lampOn = 0; SFX.play('light'); return; } } this.talk(pick(this.T.woke), 1.8); this.ang = Math.atan2(w[1] - this.y, w[0] - this.x); const a = clamp(wrapA(this.ang - Math.PI / 2), -1, 1) + Math.PI / 2; yield* this.wait(4.2, (d, t) => { this.feel('doubt', 'bedup'); this.ang = a + Math.sin((4.2 - t) * 1.6) * 0.9; this.lookAng = this.ang; }); this.lookAng = undefined; if (this.wakeUp) { return; } this.talk(this.T.dream, 1.6); yield* this.wait(1.2, () => this.feel('sleepy', 'bedup')); hm.lampOn = 0; SFX.play('light'); }
}

// ---------- 隔天早上：發現花的人來找花喵 ----------
function* homeGiftScript(S) { const run = S.run; for (const id in HOMES) { const D = HOMES[id], H = run.homes && run.homes[id]; if (!H || H.gift !== 1 || !D.thanks) continue; H.gift = 2; const on = S.shopOn; S.shopOn = false; { let w = 0; yield { update: dt => { w += dt; return w > 5 || !S.shoppers.length; } }; } yield* D.thanks(S, H); UI.hideDialog(); if (on) S.startShop(); return true; } return false; }
// ================= 接到巷子裡 =================
function homeEnter(sc, id) {
  const D = HOMES[id]; if (!D || sc.zone) return; const c = sc.cat; sc.mode = 'homefade'; Input.release(); UI.setAction(null); UI.setSkills([]); UI.setWait(false, false); SFX.play('door');
  UI.fade(() => MDL.only(D.id).then(() => {
    if (G.scene !== sc || sc.mode !== 'homefade') return; const hm = new Home(sc, D), g = D.gate; hm.S.n++; sc.zone = hm; sc.mode = 'zone'; if (sc.waiting) sc.stopWait(); Object.assign(c, { box: null, pose: null, top: false, h: 0, hidden: false, home: false, und: null, play: null, climb: null, inv: 1.6, dir: 'up', x: g.x * TS, y: (hm.L - 0.2) * TS, jump: { x0: g.x * TS, y0: (hm.L - 0.15) * TS, x1: g.x * TS, y1: (g.z - 0.55) * TS, t: 0, dur: 0.42, h0: 0, h1: 0, top: false, hopPx: 4 } }); hm.flap = 0.8; sc.snapCam = true; R3.cam.ready = false;
    if (D.enter) D.enter(hm, sc); duoEnter(hm, sc); rvEnter(hm, sc); UI.banner(D.name); if (hm.S.n === 1 && D.hello) setTimeout(() => { if (sc.zone === hm) UI.toast(typeof D.hello === 'function' ? D.hello(hm) : D.hello, 4600); }, 1300); if (typeof homePrewarm === 'function') homePrewarm(D);
  }));
}
{
  const P = NightScene.prototype, inHome = s => s.zone && s.zone.isHome ? s.zone : null;
  const up = P.update; P.update = function (dt) {
    if (this.mode === 'play' && !this.zone && !this.run.flags.homeNew && homeReady(this.run) && R3.on && !UI.modalOpen && !this.cute) { this.homeT = (this.homeT || 0) + dt; if (this.homeT > 9) { this.run.flags.homeNew = 1; const party = (this.party || []).some(p => p.key === 'wang' && !p.hidden); UI.toast(party ? '大家都在空地烤肉，王太太家沒有人……她家的大門底下有一扇貓門！' : '王太太家的大門底下有一扇貓門……鑽得進去！', 5200); SFX.play('chime'); } }
    if (this.mode === 'play' && !this.zone && this.run.flags.homeNew && this.homeT === undefined && R3.on && !UI.modalOpen && !this.cute) { this.homeH = (this.homeH || 0) + dt; if (this.homeH > 11) { this.homeT = 99; for (const id in HOMES) { const D = HOMES[id], f = 'hh_' + id; if (D.hint && !this.run.flags[f] && D.hintIf(this.run)) { this.run.flags[f] = 1; UI.toast(D.hint, 4800); SFX.play('chime'); break; } } } }
    const hm = inHome(this); if (this.mode === 'homefade') { UI.nightHud(this); moonBtn(this); return; } if (!hm || this.nab) return up.call(this, dt);
    if (this.mode === 'play' && !this.cute) { if (hm.cu && hm.cu.ok) { hm.cu = null; this.mode = 'zone'; } else { const c = this.cat; hm.leave({ kicked: true }); Object.assign(c, { x: 7.5 * TS, y: 5.9 * TS, dir: 'down', inv: 2 }); this.snapCam = true; return up.call(this, dt); } }
    if (this.mode !== 'zone') return up.call(this, dt);
    this.fx.update(dt); if (!hm.card && !hm.cine && !(hm.duo && hm.duo.ask)) this.time += dt * MIN_PER_SEC * (hm.D.slow || 0.36); if (this.time >= this.end) { const c = this.cat; this.zone = null; this.mode = 'play'; Object.assign(c, { top: false, h: 0, jump: null, und: null, play: null, climb: null }); this.finish(true); return; }
    hm.update(dt); UI.nightHud(this); moonBtn(this);
  };
  const hatchAt = (sc, x, y) => { const A = HOMES.mansion.alley, X = x / TS - A.x, Z = y / TS - A.dz; return X > -0.72 && X < 0.72 && Z > -0.86 && Z < 0.1 && R3.on && sc.kind === 'night' && homeReady(sc.run) && MDL.has('hatch'); };   // 花園裡通到地窖的木門：走不過去，要繞
  for (const k of ['solid', 'npcSolid']) { const o = P[k]; P[k] = function (x, y) { const hm = inHome(this); return hm ? hm[k](x, y) : hatchAt(this, x, y) || o.call(this, x, y); }; }
  const r3 = P.render3D; P.render3D = function () { const hm = inHome(this), c = this.cutin; if (!hm || this.nab || (this.mode === 'cute' && c && c.covers && c.covers())) return r3.call(this); if (this.nabOn) return r3.call(this); hm.render3D(); };
  const ft = P.findTarget; P.findTarget = function () {
    ft.call(this); const c = this.cat; if (this.mode !== 'play' || !R3.on || c.top || c.jump || c.home || c.und || !homeReady(this.run)) return; const T = this.target && this.target.kind !== 'listen' ? this.target.ref || {} : null;
    for (const id in HOMES) { const D = HOMES[id], A = D.alley, da = Math.hypot(c.x / TS - A.x, c.y / TS - A.z); if (da > 0.85) continue; if (T && !(T.x !== undefined && da < 0.6 && da < Math.hypot(T.x - c.x, T.y - c.y) / TS - 0.12)) continue;   // 旁邊也有花的時候，看站得離誰比較近
      const no = D.shut && D.shut(this); this.target = { kind: 'home3', id, no, ref: { x: A.x * TS, y: (A.z - 0.3) * TS } }; UI.setAction('鑽進去'); if (this.homeWant !== id) { this.homeWant = id; MDL.only(D.id); } if (!this.tips['hm' + id]) { this.tips['hm' + id] = 1; UI.toast(D.first || `${D.who}家的門上有一扇小小的貓門……鑽得進去！`, 3400); } return; }
  };
  // 門底下的貓門：每一家的大門上都看得到
  const flapMesh = {}; const mr = moonRender3D; moonRender3D = function (sc, F, L) {
    mr.call(this, sc, F, L); if (!homeReady(sc.run) || sc.kind !== 'night') return; const t = sc.cat.t || 0;
    for (const id in HOMES) { const A = HOMES[id].alley; if (Math.abs(A.dz - R3.cam.z) > 14) continue; const hot = !homeOf(sc.run, id).n; if (A.hatch && MDL.has('hatch')) { F.lit.push({ mesh: hideMesh('hatch', PROP_S.hatch, 0), img: MDL.img.hatch, sh: true, o: { off: [A.x, 0, A.dz - 0.36], minLight: [0.26, 0.25, 0.3], fat: 0.012 } }); groundQuad(F.decal, A.x, A.dz - 0.3, 1.5, 1.1, 0, [1, 1, 1, 0.7], 0.006); glowQuad(F.glow, A.x + 0.25, 0.42, A.dz + 0.2, (hot ? 0.75 : 0.5) + Math.sin(t * 3) * 0.06, [1, 0.8, 0.45, hot ? 0.3 : 0.12]); continue; } if (!flapMesh.m) { const c = hmCv(0.62, 0.6, (g, w, h) => { g.fillStyle = 'rgba(20,8,14,0.55)'; CM.rr(g, 0.02, 0.02, w - 0.04, h, 0.16); g.fill(); g.fillStyle = '#8c5a34'; CM.rr(g, 0.05, 0.05, w - 0.1, h, 0.14); g.fill(); g.strokeStyle = '#3a2014'; g.lineWidth = 0.022; g.stroke(); g.fillStyle = '#d9a25e'; CM.rr(g, 0.11, 0.11, w - 0.22, h - 0.13, 0.1); g.fill(); g.stroke(); g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(w / 2, h * 0.62, 0.07, 0.055, 0, 0, 7); g.fill(); for (const [x, y] of [[-0.09, 0.46], [-0.032, 0.39], [0.032, 0.39], [0.09, 0.46]]) { g.beginPath(); g.arc(w / 2 + x, h * y, 0.027, 0, 7); g.fill(); } }, 200), m = new MeshBuilder(); m.quad(c, [-0.24, 0.46, 0], [0.24, 0.46, 0], [0.24, 0, 0], [-0.24, 0, 0], [0, 0, 1]); flapMesh.m = m.build()[0]; } F.lit.push({ mesh: flapMesh.m.mesh, img: flapMesh.m.img, o: { off: [A.x, 0.01, A.dz + 0.03], alphaTest: 0.3, minLight: [0.3, 0.28, 0.3] } }); const nw = !homeOf(sc.run, id).n; glowQuad(F.glow, A.x, 0.26 + 0.55 * Math.tan(R3.pitch), A.dz + 0.63, (nw ? 0.75 : 0.55) + Math.sin(t * 3) * 0.06, [1, 0.8, 0.45, nw ? 0.26 : 0.12]); }
  };
  const mo = moonOverlay; moonOverlay = function (sc, g) { mo.call(this, sc, g); if (sc.mode !== 'play' || sc.zone || !homeReady(sc.run) || lowK(sc) > 0.3) return; for (const id in HOMES) { if (homeOf(sc.run, id).n || (sc.target && sc.target.kind === 'home3')) continue; const A = HOMES[id].alley, [sx, sy] = GL3.project(A.x, 0.75, A.dz + 0.1); if (sx > 20 && sx < R3.W - 20 && sy > 90 && sy < R3.H - 120) CM.marker(g, sx, sy, sc.cat.t || 0); } };
  const oa = P.onAction; P.onAction = function () { const t = this.target; if (this.mode === 'play' && t && t.kind === 'home3' && !this.cat.jump) { if (t.no) { SFX.play('nope'); UI.toast(t.no); } else homeEnter(this, t.id); return; } return oa.call(this); };
}
