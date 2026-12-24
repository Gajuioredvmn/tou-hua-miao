// ================= 橘貓也進屋：兩隻貓分工 =================
// 收了橘貓夥伴以後，牠會跟著你鑽進每一個家。
//   ・平常跟在後面；有人看到牠，牠就縮成一團裝抱枕，沒有人會發現
//   ・你跟牠分開的時候（爬到高的地方、鑽進棉被），牠在下面把風：有人要過來就喵一聲
//   ・按橘貓的臉：時間停下來，選要牠做什麼。每個家能做的事都不一樣（homeduo2.js 的 HOMES.x.duo）
//   ・牠在忙的時候，那個人的眼睛只看得到牠，你就趁現在
// 座標跟屋子一樣：x、z 是格，貓身上的 x、y 是像素（乘 TS）
const DU_S = 0.25;   // 找路用的格子多大
const duMul = run => 1 + 0.2 * Math.max(0, (run.upg.orange || 0) - 1);   // 橘貓升級：在別人家可以撐得比較久
const DU_CUSH = { n: 'loaf', o: { eo: 0.02, arc: -0.3, breathe: 1, np: 0.62, hp: -0.12, tb: 0, ty: 0 }, k: 1.8 };   // 裝抱枕
const DU_CUSH_SAY = {
  wang: ['我什麼時候買了一個橘色的抱枕？', '這個抱枕……好像會呼吸。'], lin: ['小柴，這顆橘色的是你的球嗎？', '……我有買過這個懶骨頭嗎？'], bo: ['誰放一顆南瓜在這裡？', '這南瓜長得真好。'],
  butler: ['……這個靠墊，在呼吸。', '……我什麼都沒有看到。'], madam: ['……這個顏色的椅墊，我買過嗎？'], yan: ['（那是貓吧？）', '（嘻嘻。）'],
};

class HomeDuo {
  constructor(hm, oc) {
    Object.assign(this, { hm, oc, t: 0, P: [], trail: [], cush: 0, on: false, off: true, job: null, script: null, mate: null, ms: null, ask: false, wt: 1.5, cd: {}, fi: hm.floor.i, al: 1, mul: duMul(hm.run), left: 0, T: 0, mouth: null, lookT: 0 });
    if (/^(go|fetch|prank)$/.test(oc.state)) hm.sc.oranges++;   // 本來在巷子裡出任務：叫回來一起進去，體力還牠
    Object.assign(oc, { state: 'follow', target: null, pose: null, act: null, play: null, jump: null, beh: null, ws: null, warn: null, bug: null, gift: null, routine: null, path: [], hopZ: 0, hopT: 0, h: 0, und: null, moving: false, running: false });
    this.begin('enter', this.enter());
  }
  get X() { return this.oc.x / TS; } get Z() { return this.oc.y / TS; } get fl() { return this.hm.fl(this.Z); }
  put(x, z, h = 0) { const o = this.oc; o.x = x * TS; o.y = z * TS; o.h = h; o.jump = null; o.hopZ = 0; o.moving = o.running = false; }

  // ---------- 站得下嗎、怎麼走 ----------
  ok(X, Z) {
    const hm = this.hm, x = X * TS, y = Z * TS; if (hm.solid(x - 3.6, y - 3.4) || hm.solid(x + 3.6, y - 3.4) || hm.solid(x - 3.6, y) || hm.solid(x + 3.6, y)) return false;
    for (const p of hm.posts) if (Math.abs(X - p.o.x / TS) < p.w + 0.22 && Math.abs(Z - p.o.y / TS) < p.d + 0.1) return false;
    for (const n of hm.folk) { const a = n.at; if (a && !a.lie && n.sitK > 0.3 && !n.hidden && a.ang !== -Math.PI / 2 && Math.abs(X - a.x) < 0.46 && Z > a.z && Z < a.fz + 0.12) return false; }   // 坐著的人的腳
    return true;
  }
  line(a, b, c, d) { const n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 0.07)); for (let i = 1; i <= n; i++) if (!this.ok(lerp(a, c, i / n), lerp(b, d, i / n))) return false; return true; }
  // 走到 (x, z)：同一層樓，找一條繞過家具的路，再把彎拉直
  route(x, z) {
    const hm = this.hm, f = this.fl, S = DU_S, W = Math.round(hm.W / S), z0 = f.z0, H = Math.round((f.z1 - f.z0) / S), X0 = this.X, Z0 = this.Z; this.P = [];
    if (this.line(X0, Z0, x, z)) { this.P = [[x * TS, z * TS]]; return true; }
    let G = this.grid; if (!G || G.f !== f || this.t - G.t > 1.6) G = this.grid = { f, t: this.t, a: new Uint8Array(W * H) };
    const cx = i => (i + 0.5) * S, cz = j => z0 + (j + 0.5) * S, ok = (i, j) => { if (i < 0 || j < 0 || i >= W || j >= H) return false; const k = j * W + i; if (!G.a[k]) G.a[k] = this.ok(cx(i), cz(j)) ? 1 : 2; return G.a[k] === 1; };
    const near = (X, Z, R) => { const ci = Math.floor(X / S), cj = Math.floor((Z - z0) / S); let b = null, bd = 1e9; for (let i = -R; i <= R; i++) for (let j = -R; j <= R; j++) if (ok(ci + i, cj + j)) { const d = Math.hypot(cx(ci + i) - X, cz(cj + j) - Z); if (d < bd) { bd = d; b = [ci + i, cj + j]; } } return b; };
    const a = near(X0, Z0, 4), b = near(x, z, 5); if (!a || !b) return false; const prev = new Int32Array(W * H).fill(-2), Q = [a[1] * W + a[0]], goal = b[1] * W + b[0]; prev[Q[0]] = -1; let e = -1, bd = 1e9;
    for (let q = 0; q < Q.length; q++) { const k = Q[q], i = k % W, j = (k - i) / W; if (k === goal) { e = k; break; } const d = Math.hypot(i - b[0], j - b[1]); if (d < bd) { bd = d; e = k; } for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = (j + v) * W + i + u; if (!ok(i + u, j + v) || prev[n] !== -2 || (u && v && (!ok(i + u, j) || !ok(i, j + v)))) continue; prev[n] = k; Q.push(n); } }
    const hit = e === goal, L = hit && this.ok(x, z) ? [[x, z]] : []; for (let k = e; k >= 0; k = prev[k]) { const i = k % W; L.push([cx(i), cz((k - i) / W)]); } L.reverse();
    let c = [X0, Z0], i = 0; while (i < L.length) { let j = L.length - 1; while (j > i && !this.line(c[0], c[1], L[j][0], L[j][1])) j--; this.P.push([L[j][0] * TS, L[j][1] * TS]); c = L[j]; i = j + 1; } return hit;
  }
  step(dt, sp) {
    const o = this.oc, p = this.P[0]; if (!p) { o.moving = o.running = false; return true; } const dx = p[0] - o.x, dy = p[1] - o.y, d = Math.hypot(dx, dy), st = sp * dt; o.play = null; o.pose = null;
    if (d <= st) { o.x = p[0]; o.y = p[1]; this.P.shift(); } else { o.x += dx / d * st; o.y += dy / d * st; if (d > 0.6) o.dir = Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; }
    o.moving = this.P.length > 0; o.running = o.moving && sp > 52; return !this.P.length;
  }
  // ---------- 劇本用的動作 ----------
  *wait(t, f) { while (t > 0) { const dt = yield; t -= dt; if (f && f(dt, t) === false) return; if (this.brk) return; } }
  *go(x, z, sp = 66, lim = 14) { this.route(x, z); let re = 0; for (let k = 0; k < lim && !this.brk;) { const dt = yield; k += dt; re += dt; if (this.step(dt, sp)) break; if (re > 1.1) { re = 0; if (Math.hypot(x - this.X, z - this.Z) > 1) this.route(x, z); } } this.oc.moving = this.oc.running = false; return Math.hypot(x - this.X, z - this.Z) < 0.5; }
  *leap(x, z, h, o = {}) {
    // 你剛好在牠要跳上去的地方：等你讓開；一直不讓就算了（體力還你）
    { const q = this.hm.cat, on = () => Math.abs((q.h || 0) - h) < 0.36 && Math.hypot(q.x / TS - x, q.y / TS - z) < 0.62 && !this.hm.hs; if (h > 0.12 && on()) { let k = 0; this.say(this.hm.rv === this ? '讓開！' : '借過一下～', 1.6); this.sit({ np: 1.1, eo: 1 }, this.face3(x, z)); while (k < 5 && on() && !this.brk) k += yield; if (on()) { if (this.busy() && !this.brk) this.hm.sc.oranges++; this.brk = 1; return; } } }
    const c = this.oc, X = this.X, Z = this.Z, d = Math.hypot(x - X, z - Z), h0 = c.h || 0, up = h - h0; c.moving = c.running = false; if (Math.abs(x - X) > 0.05 || Math.abs(z - Z) > 0.05) c.dir = dirOf(x - X, z - Z); if (!o.now) { c.play = { n: 'crouch', k: 3, o: { np: 0.5 }, psi: this.face3(x, z) }; yield* this.wait(0.2); } c.play = null;
    const dur = o.dur || clamp(0.3 + d * 0.1 + Math.abs(up) * 0.12, 0.3, 0.62), hop = o.top || (5 + d * 3 + Math.max(0, up) * 3) / TS; c.jump = { x0: c.x, y0: c.y, x1: x * TS, y1: z * TS, t: 0, dur }; if (this.near()) SFX.tone(420, 0.08, { vol: 0.05, type: 'triangle', to: 620 });
    for (let k = 0; k < 1;) { const dt = yield, j = c.jump; if (!j) break; j.t += dt; k = Math.min(1, j.t / dur); c.x = lerp(j.x0, j.x1, k); c.y = lerp(j.y0, j.y1, k); c.h = lerp(h0, h, smooth(k)); c.hopZ = Math.sin(k * Math.PI) * hop; }
    c.jump = null; c.hopZ = 0; c.h = h; c.x = x * TS; c.y = z * TS; if (this.near()) SFX.noise(0.04, { vol: 0.05, freq: 500 });
  }
  // 沿著折線走（樓梯上）
  *along(L, v) { const o = this.oc, l = lineLen(L), s0 = this.still; let s = 0; this.still = 1; o.play = null; while (s < l) { const dt = yield; s = Math.min(l, s + v * dt); const p = lineAt(L, s); o.x = p.x * TS; o.y = p.z * TS; o.h = p.h; o.moving = true; o.running = v > 2.6; o.dir = dirOf(p.dx, p.dz); this.al = p.h > 0 ? clamp((FL_ROOF - p.h) / 0.75, 0, 1) : 1; } this.still = s0; o.moving = o.running = false; }
  *stairs(S, e) {
    const hm = this.hm, o = this.oc, A = S.at[e], B = S.at[1 - e]; const busy = (p, r) => hm.folk.some(n => !n.hidden && (n.onSt === S.id || Math.hypot(n.x / TS - p[0], n.y / TS - p[1]) < r)); yield* this.go(A[0], A[1], 74); for (let k = 0; k < 7 && busy(A, 0.62);) { k += yield; o.moving = o.running = false; }   // 有人在樓梯上、站在樓梯口：等他走完
    yield* this.along([[this.X, this.Z, 0], ...S.pts[e]], 3.1); this.off = true; yield* this.wait(0.3); for (let k = 0; k < 6 && busy(B, 0.7);) k += yield; yield* this.climbOut(S, 1 - e);
  }
  // 從樓梯走出來；你還擋在樓梯口的話，先等一下，再不走就從你頭上跳過去
  *climbOut(S, e) {
    const c = this.hm.cat, A = S.at[e], P = S.pts[e][0], near = () => !c.top && Math.hypot(c.x / TS - A[0], c.y / TS - A[1]) < 0.95; for (let k = 0; k < 1.8 && near();) k += yield;
    if (near()) { const s = this.spotBy(); if (Math.hypot(s[0] - c.x / TS, s[1] - c.y / TS) > 0.6) { this.put(P[0], P[1], P[2]); this.off = false; this.still = 1; yield* this.leap(s[0], s[1], 0, { now: 1, dur: 0.5, top: 1.2 }); this.still = 0; this.al = 1; return; } }
    const Q = [...S.pts[e]].reverse().concat([[S.at[e][0], S.at[e][1], 0]]); this.put(Q[0][0], Q[0][1], Q[0][2]); this.off = false; yield* this.along(Q, 3.1); this.oc.h = 0; this.al = 1;
  }
  // 走到房子裡的任何一個地方：不同樓層就先走樓梯
  *to(x, z, sp = 66) { const hm = this.hm; for (let i = 0; i < 4 && !this.brk; i++) { const a = this.fl.i, b = hm.fl(z).i; if (a === b) break; const S = hm.stairOf(a, a < b ? a + 1 : a - 1); if (!S) return false; yield* this.stairs(S, S.fl.indexOf(a)); } return yield* this.go(x, z, sp); }
  // 直直走過去（門外面沒有家具，不用找路）
  *glide(x, z, sp = 60) { this.P = [[x * TS, z * TS]]; for (let k = 0; k < 8;) { const dt = yield; k += dt; if (this.step(dt, sp)) break; } this.oc.moving = this.oc.running = false; }
  // 面向某個地方（姿勢用的角度，稍微轉過來一點看得到臉）
  face3(x, z) { return Math.atan2(z - this.Z, x - this.X); }
  sit(o = {}, psi, n = 'sit') { this.oc.play = { n, o, psi, k: 1.4 }; this.oc.moving = false; }
  near() { return this.fl === this.hm.floor && !this.off && Math.hypot(this.X - this.hm.cat.x / TS, this.Z - this.hm.cat.y / TS) < 9; }
  say(s, d = 1.3) { if (this.near()) this.hm.fx.text(this.oc.x, this.oc.y - 6, s, '#ffcf8a', d, 0.62 + (this.oc.h || 0)); }

  // ---------- 工作 ----------
  begin(job, g) { this.job = job; this.brk = this.still = 0; this.P = []; this.oc.state = 'busy'; this.oc.play = null; this.oc.pose = null; this.script = g; if (g.next().done) this.end(); }
  busy() { return !!this.job && !/^(enter|move|hop|back|feed|moon)$/.test(this.job); }
  end() { this.quit(); this.release(); this.job = this.script = this.pal = this.mouth = null; this.brk = this.still = this.pet = this.onTv = 0; this.left = this.T = 0; this.P = []; Object.assign(this.oc, { state: 'follow', play: null, pose: null, moving: false, running: false }); this.trail = []; this.cush = 0; }
  quit() { const q = this.onQuit; this.onQuit = null; if (q) q(); }
  timer(T) { this.T = this.left = T; }
  // 跟某個人演對手戲：他把手邊的事放下，眼睛只看著橘貓（pin：這段時間聲音吵不動他）
  take(n, g) { n.path = []; n.moving = false; n.state = 'live'; n.susp = 0; n.lookAng = undefined; n.pin = 1; n.script = g; this.mate = n; this.ms = g; g.next(); }
  got() { const n = this.mate; return !!n && n.script === this.ms && n.state === 'live'; }
  release() { const n = this.mate; if (n) { if (n.script === this.ms) n.script = null; n.pin = 0; n.half = n.half0; n.range = n.range0; n.lookAng = undefined; } this.mate = this.ms = null; }
  free4(n) { return n && !n.hidden && n.state === 'live' && !n.peek && !n.onSt && !n.tray && !n.busy && !n.gat && n.susp < 0.35 && !this.hm.held && !this.hm.alarm && !n.pin; }   // 這個人現在有空理橘貓嗎
  *run(o) { const e = this.hm.sc.oranges; if (this.oc.h > 0.05) yield* this.leap(this.X, this.Z + 0.5, 0); yield* o.go(this, this.hm); this.quit(); this.release(); this.left = this.T = 0; this.mouth = null; this.brk = this.still = this.pet = 0; void e; if (this.oc.h > 0.05 && !this.oc.jump) yield* this.hopDown(); yield* this.back(); }
  // 從家具上下來：找旁邊站得下的地板
  *hopDown() { const X = this.X, Z = this.Z; let b = null, bd = 1e9; for (let r = 0.45; r < 2 && !b; r += 0.15) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r, s = r - Math.sin(a) * 0.35; if (s < bd && this.fl === this.hm.fl(z) && !this.wall(X, Z, x, z) && this.ok(x, z)) { bd = s; b = [x, z]; } } } if (b) yield* this.leap(b[0], b[1], 0); else this.oc.h = 0; }
  wall(x0, z0, x1, z1) { for (const w of this.hm.D.walls) if ((z0 - w.z) * (z1 - w.z) < 0) { const x = x0 + (x1 - x0) * (w.z - z0) / (z1 - z0); if (x < w.d0 + 0.25 || x > w.d1 - 0.25) return true; } return false; }
  // 回到你身邊
  *back(sp = 74) {
    const hm = this.hm; for (let k = 0; k < 40;) {
      if (hm.floor !== this.fl) { if (hm.tr) { k += yield; continue; } const a = this.fl.i, b = hm.floor.i, S = hm.stairOf && hm.stairOf(a, a < b ? a + 1 : a - 1); if (!S) { const s = this.spotBy(); this.put(s[0], s[1]); break; } const q = k; yield* this.stairs(S, S.fl.indexOf(a)); k = q + 5; continue; }
      const s = this.spotBy(); if (Math.hypot(s[0] - this.X, s[1] - this.Z) < 0.35) break; const hit = this.route(s[0], s[1]); if (!hit && !this.P.length) { this.put(s[0], s[1]); break; } for (let q = 0; q < 0.6;) { const dt = yield; q += dt; k += dt; if (this.step(dt, sp)) break; } if (!hit && !this.P.length) break;
    }
  }
  // 你旁邊的空位（你在高的地方、棉被裡：你離開地板的那個位置）
  spotBy() { const c = this.hm.cat, T = this.trail, g = this.ground(), L = g ? [c.x / TS, c.y / TS] : T.length ? T[T.length - 1] : [c.x / TS, c.y / TS + 0.6]; let b = null, bs = 1e9; for (const r of [1.25, 0.95, 1.6, 0.7, 2.1]) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = L[0] + Math.cos(a) * r, z = L[1] + Math.sin(a) * r; if (this.hm.fl(z) !== this.hm.floor || !this.ok(x, z) || !this.line(x, z, L[0], L[1] + (g ? 0 : 0.05))) continue; const s = Math.hypot(x - this.X, z - this.Z) * 0.6 + Math.abs(r - 1.25); if (s < bs) { bs = s; b = [x, z]; } } if (b) return b; } return L; }
  ground() { const hm = this.hm, c = hm.cat; return !c.top && !c.jump && (c.h || 0) < 0.3 && !hm.held && !hm.tr && !hm.hs && !hm.ride && !hm.doll; }

  // ---------- 每一格 ----------
  update(dt) {
    const o = this.oc; this.t += dt; o.t += dt; if (o.emoteT > 0) { o.emoteT -= dt; if (o.emoteT <= 0) o.emote = null; } if (o.warn) { o.warn.t -= dt; if (o.warn.t <= 0) o.warn = null; } if (o.hopT > 0 && !o.jump) { o.hopT -= dt; o.hopZ = Math.max(0, Math.sin((1 - o.hopT / o.hopDur) * Math.PI)) * 0.26; if (o.hopT <= 0) o.hopZ = 0; } if (this.left > 0) this.left = Math.max(0, this.left - dt);
    if (this.tipT > 0 && (this.tipT -= dt) <= 0) UI.toast('橘貓也鑽進來了！按右邊橘貓的臉，叫牠幫你引開人、叼花', 4600);
    this.floorWatch(); if (this.script) { const s = this.script, r = s.next(dt); if (r.done && this.script === s) this.end(); } else this.follow(dt);
    this.slip(dt); if (!this.busy()) this.watch(dt); o.und = !this.off && !o.jump && (o.h || 0) < 0.3 ? hideAt(this.hm, o.x, o.y) : null; if (o.rig) o.rig.danger = !this.job && (!!o.und || catDanger(this.hm.cat));
  }
  // 不要疊在別人身上
  slip(dt) {
    const o = this.oc, hm = this.hm, c = hm.cat; if (this.off || o.jump || (o.h || 0) > 0.3 || this.al < 1 || this.still) return; const m = bodyRec(o, 'cat'), ok = (x, y) => this.ok(x / TS, y / TS), B = hm.bodies(); if (this.ground()) B.push(bodyRec(c, 'cat'));
    for (const b of B) if (b.o !== this.mate && b.o !== this.pal) bodySlip(m, b, TS, (o.moving || c.moving ? 120 : 46) * dt, ok);
  }
  // 平常：跟在後面
  follow(dt) {
    const hm = this.hm, o = this.oc, c = hm.cat, g = this.ground(), T = this.trail; o.pose = null; o.act = null;
    if (g) { const X = c.x / TS, Z = c.y / TS, l = T[T.length - 1]; if (!l || Math.hypot(X - l[0], Z - l[1]) > 0.2) { if (l && Math.hypot(X - l[0], Z - l[1]) > 2.4) T.length = 0; T.push([X, Z]); if (T.length > 70) T.shift(); } }
    // 你躲在桌子底下：牠也趴進來，擠在你旁邊（有人探頭進來看，會先看到牠）
    const h = c.und && !c.jump ? c.und : null; if (h && this.under(dt, h)) return; this.us = 0;
    // 有人看到牠：縮成一團裝抱枕
    const who = this.seenBy(); if (who) { this.cush = 0.9; this.cw = who; this.ct = (this.ct || 0) + dt; if (this.ct > 2.2) this.remark(who); } else this.ct = Math.max(0, (this.ct || 0) - dt * 0.5);
    if (this.cush > 0) { this.cush -= dt; o.moving = o.running = false; o.play = DU_CUSH; this.P = []; if (!hm.run.flags.ocCush && this.cush > 0.8 && (this.ct || 0) > 0.6) { hm.run.flags.ocCush = 1; UI.toast('橘貓縮成一團，看起來就是一個橘色的抱枕。沒有人會發現牠', 3400); } return; }
    if (g && this.makeWay(dt)) return;
    let gx, gz; if (g) { [gx, gz] = this.behind(1.45); } else { const l = T[T.length - 1] || [this.X, this.Z]; gx = l[0]; gz = l[1]; if (c.top && !this.ok(gx, gz)) { gx = this.X; gz = this.Z; } }
    const d = Math.hypot(gx - this.X, gz - this.Z), go = this.mv ? d > 0.2 : d > 0.75; this.mv = go;
    if (go) { this.rt = (this.rt || 0) - dt; if (!this.P.length || this.rt <= 0) { this.rt = 0.45; if (!this.route(gx, gz) && !this.P.length && d > 6) this.put(gx, gz); } if (this.step(dt, d > 3 ? 78 : d > 1.6 ? 50 : 32)) this.mv = false; this.sT = 0; return; }
    o.moving = o.running = false; this.P = []; this.sT = (this.sT || 0) + dt;
    // 你在上面：牠坐著抬頭看你
    if ((c.h || 0) > 0.9 && this.sT > 0.5 && this.sT % 9 < 4.5 && !hm.tr) o.play = { n: 'sit', o: { np: 1.12, hp: 0.42, eo: 1.08, cam: 0.1, ty: Math.sin(this.t * 1.6) * 0.4 }, psi: this.face3(c.x / TS, c.y / TS), k: 1 }; else o.play = null;
  }
  // 你掉頭往牠這邊走：先往旁邊讓；太窄讓不開，就從你頭上跳過去（兩隻貓不要疊在一起）
  makeWay(dt) {
    const o = this.oc, c = this.hm.cat, X = c.x / TS, Z = c.y / TS, u = this.cu || (this.cu = [X, Z, 0, 0]), k = Math.min(1, dt * 14); u[2] += ((X - u[0]) / dt - u[2]) * k; u[3] += ((Z - u[1]) / dt - u[3]) * k; u[0] = X; u[1] = Z;
    if (this.aside) { const a = this.aside; a.t -= dt; if (a.t <= 0 || this.step(dt, 96)) { this.aside = null; this.sT = 0; o.moving = o.running = false; } else { o.running = o.moving; return true; } }
    const v = Math.hypot(u[2], u[3]); if (!c.moving || v < 0.6) return false; const dx = this.X - X, dz = this.Z - Z, d = Math.hypot(dx, dz), ux = u[2] / v, uz = u[3] / v, ah = dx * ux + dz * uz, lat = -dx * uz + dz * ux; if (d > 1.3 + v * 0.14 || ah < 0.1 || Math.abs(lat) > 0.62) return false;
    let b = null, bs = 1e9; for (const s of lat >= 0 ? [1, -1] : [-1, 1]) for (const r of [0.8, 1.05, 1.35]) for (const f of [0, 0.35, -0.3, 0.7]) { const x = X + ux * (ah + f) - uz * s * r, z = Z + uz * (ah + f) + ux * s * r, q = Math.hypot(x - this.X, z - this.Z), w = q + (s * lat < 0 ? 0.7 : 0) + Math.abs(f) * 0.2; if (w < bs && ah + f > 0.05 && this.hm.fl(z) === this.fl && this.ok(x, z) && this.line(this.X, this.Z, x, z)) { bs = w; b = [x, z]; } }
    if (b && (d > 0.75 || Math.abs(lat) > 0.3)) { this.P = [[b[0] * TS, b[1] * TS]]; this.aside = { t: 0.7 }; this.step(dt, 96); return true; }
    if (d < 1.1 + v * 0.1) for (const r of [1.15, 0.95, 1.45, 1.8]) for (const s of [0, 0.35, -0.35]) { const x = X - ux * r - uz * s, z = Z - uz * r + ux * s; if (this.hm.fl(z) !== this.fl || !this.ok(x, z) || this.wall(this.X, this.Z, x, z)) continue; this.begin('hop', this.leap(x, z, 0, { now: 1, dur: 0.42, top: 1.15 })); return true; }
    return false;
  }
  // 從你走過的路往回數幾格
  behind(b) { const T = this.trail; let a = 0; for (let i = T.length - 1; i > 0; i--) { const p = T[i], q = T[i - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (a + d >= b) { const k = (b - a) / Math.max(0.01, d); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; } a += d; } if (T.length > 1 && a > 0.8) return T[0]; const s = T.length ? T[0] : [this.X, this.Z]; return Math.hypot(this.X - s[0], this.Z - s[1]) < 2 ? [this.X, this.Z] : s; }
  under(dt, h) {
    const hm = this.hm, o = this.oc, L = hm.low, c = hm.cat; if (!L || L.k < 0.1 || L.go) return false; const X = c.x / TS, ok1 = (s, g) => { const x = X + s * g; return x > h.x0 + 0.24 && x < h.x1 - 0.24 && this.ok(x, h.cz); }; if (!this.us) this.uG = ok1(1, 1.08) || ok1(-1, 1.08) ? 1.08 : 0.9; const G0 = this.uG, ok = s => ok1(s, G0); if (!this.us) this.us = Math.abs(this.X - X) > 0.35 ? (this.X < X ? -1 : 1) : c.dir === 'left' ? 1 : -1; if (!ok(this.us)) { if (ok(-this.us)) this.us = -this.us; else return false; }
    const s = this.us, tx = X + s * G0, cross = (this.X - X) * s < 0.3, gx = cross && this.Z > h.cz - 0.2 && Math.abs(this.Z - h.cz) < 0.7 ? this.X : tx, gz = h.cz + (cross && Math.abs(this.Z - h.cz) < 0.7 ? -0.36 : -0.06), d = Math.hypot(gx - this.X, gz - this.Z);
    if (d < 0.12) { o.moving = o.running = false; o.dir = s < 0 ? 'right' : 'left'; o.play = null; this.P = []; return true; } if (d > 1.2) { this.rt = (this.rt || 0) - dt; if (!this.P.length || this.rt <= 0) { this.rt = 0.4; this.route(tx, h.cz); } } else this.P = [[gx * TS, gz * TS]]; this.step(dt, d > 1.2 ? 56 : 26); return true;
  }
  seenBy() { const hm = this.hm, X = this.X, Z = this.Z; if (this.off || (this.oc.h || 0) > 0.3) return null; for (const n of hm.folk) { if (n.hidden || n.blind || n.pin || !n.active() || n.onSt || hm.fl(n.y / TS) !== this.fl) continue; const [ex, eh, ez] = n.eye3(), d = Math.hypot(X - ex, Z - 0.1 - ez); if (d > n.range / TS * (n.spk || 1) || d < 0.1 || angDiff(Math.atan2(Z - 0.1 - ez, X - ex), n.ang) > n.half) continue; if (hm.see3(ex, eh, ez, X, 0.24, Z - 0.1)) return n; } return null; }
  remark(n) { const L = DU_CUSH_SAY[n.key], S = this.hm.said || (this.hm.said = {}); if (!L || S[n.key] || n.susp > 0.1 || n.state !== 'live' || (n.peekSay && n.peekSay.t < n.peekSay.d)) return; S[n.key] = 1; const f = this.hm.run.flags, i = f['cush_' + n.key] || 0; f['cush_' + n.key] = i + 1; n.talk(L[i % L.length], 2.4); this.hm.stats.cushion = (this.hm.stats.cushion || 0) + 1; }

  // ---------- 把風 ----------
  watch(dt) {
    const hm = this.hm, c = hm.cat; for (const n of hm.folk) if (!n.onSt) n.wfl = hm.fl(n.y / TS).i;   // 他是從哪一層樓走上樓梯的
    for (const k in this.cd) if (this.cd[k] > 0) this.cd[k] -= dt; this.wt -= dt; if (this.wt > 0) return; this.wt = 0.2; if (this.off || hm.held || hm.scn || hm.doll || c.und || c.inv > 0.6 || this.fl !== hm.floor || (hm.hs && /quilt|nest/.test(hm.hs.k))) return;
    const X = c.x / TS, Z = c.y / TS, R1 = hm.room(Z), w = hm.D.warn && hm.D.warn(hm, X, Z); if (w && !(this.cd[w.id] > 0)) { this.cry(w.n, w.s, w.id, w.cd || 9); return; }
    for (const n of hm.folk) {
      if (n.hidden || n.pin || n === this.mate || n.susp > 0.25 || this.cd[n.key] > 0) continue;
      if (n.onSt && hm.fl(n.y / TS) !== hm.floor) { const S = hm.D.stairs.find(s => s.id === n.onSt); if (S && S.fl.includes(hm.floor.i) && n.wfl !== hm.floor.i) { this.cry(n, hm.fl(n.y / TS).i > hm.floor.i ? '有人上樓了！' : '有人下樓了！', n.key, 10); return; } continue; }
      if (hm.fl(n.y / TS) !== hm.floor || !n.active() || n.blind) continue; const [ex, , ez] = n.eye3(), d = Math.hypot(X - ex, Z - ez), R0 = hm.room(n.y / TS), R = n.range / TS;
      if (R0 !== R1) { if (n.moving && n.path && n.path.length && d < 7.5 && hm.room(n.path[n.path.length - 1][1] / TS) === R1) { this.cry(n, '有人要過來了！', n.key, 9); return; } continue; }
      const ad = angDiff(Math.atan2(Z - ez, X - ex), n.ang), in1 = ad < n.half && d < R; if (!in1 && d > 0.6 && n.moving && d < 5.5 && ad < 0.6) { this.cry(n, '他往這邊走了！', n.key, 8); return; }
    }
  }
  cry(n, s, id, cd) {
    const hm = this.hm, o = this.oc; if (this.cd.all > 0) return; this.cd.all = 2.4; this.cd[id] = cd; o.warn = { v: n, t: 1.9 }; o.emote = 'ex'; o.emoteT = 1.1; o.hopT = o.hopDur = 0.3; SFX.play('mewO'); hm.fx.text(o.x, o.y - 6, s, '#ffcf8a', 1.7, 0.72 + (o.h || 0)); if (!hm.run.flags.ocWarn) { hm.run.flags.ocWarn = 1; UI.toast('橘貓在幫你把風！牠喵一聲，就是有人要往這邊來了', 3200); }
  }

  // ---------- 進門、換樓層 ----------
  *enter() {
    const hm = this.hm, o = this.oc, g = hm.D.gate, c = hm.cat, F = hm.run.flags; this.off = true; this.put(g.x, hm.L - 0.12); this.still = 1; yield* this.wait(1.05); for (let k = 0; k < 2.4 && Math.hypot(c.x / TS - g.x, c.y / TS - g.z) < 0.9 && !c.top;) k += yield; hm.flap = 0.9; SFX.play('door');
    if (!F.ocFlap) { F.ocFlap = 1; for (let i = 0; i < 3; i++) { hm.flap = 0.6; SFX.tone(230 - i * 14, 0.12, { vol: 0.09, type: 'triangle', to: 170 }); hm.fx.text(g.x * TS, (hm.L - 0.3) * TS, ['唔……', '唔唔……', '啵！'][i], '#ffcf8a', 1, 0.75); yield* this.wait(0.62); } SFX.tone(300, 0.12, { vol: 0.14, type: 'sine', to: 900 }); }   // 貓門有點小：第一次會卡住
    let b = null, bs = 1e9; for (const [u, v] of [[0, -0.62], [0.75, -0.66], [-0.75, -0.66], [0.45, -1.1], [-0.45, -1.1]]) { const x = g.x + u, z = g.z + v, d = Math.hypot(c.x / TS - x, c.y / TS - z); if (!this.ok(x, z)) continue; const s = Math.abs(d - 1.1) + (d < 0.75 && !c.top ? 5 : 0); if (s < bs) { bs = s; b = [x, z]; } } if (!b) b = [g.x, g.z - 0.62];
    this.off = false; this.on = true; o.dir = 'up'; yield* this.leap(b[0], b[1], 0, { now: 1, dur: 0.38 }); this.still = 0; SFX.play('mewO');
    if (!F.ocHome) { F.ocHome = 1; this.tipT = 3.6; }
  }
  floorWatch() { const hm = this.hm; if (hm.floors.length < 2 || !this.on) return; if (hm.tr) { this.tk = hm.tr.k; this.tS = hm.tr.S; } const f = hm.floor.i; if (f === this.fi) return; const from = this.fi; this.fi = f; if (!this.busy()) { if (this.job) this.end(); this.begin('move', this.move(from)); } }
  // 你換了樓層：牠自己想辦法跟過來
  *move(from) {
    const hm = this.hm, o = this.oc, c = hm.cat, how = this.tk, S = this.tS, f = hm.floor.i; this.trail = [];
    if (this.fl.i !== from && this.fl.i !== f) { yield* this.back(); return; }
    this.tk = this.tS = null; if (how === 'stairs' && S && S.fl.includes(f)) { this.off = true; yield* this.wait(0.7); yield* this.climbOut(S, S.fl.indexOf(f)); yield* this.back(); return; }
    if (how === 'lift') { const P = MN_LIFT[f]; let b = null; for (const [u, v] of [[-1.05, 0.5], [-1.3, 0.9], [-0.7, 1.1]]) if (!b && this.ok(P.x + u, P.f + v)) b = [P.x + u, P.f + v]; if (!b) { yield* this.back(); return; } this.off = false; this.put(b[0], b[1]); o.dir = 'right'; let k = 0; while (hm.tr && k < 20) { k += yield; o.play = { n: 'groom', o: { lick: 1 }, k: 1.2 }; } this.say('（早就到了）', 1.6); if (!hm.run.flags.ocLift) { hm.run.flags.ocLift = 1; UI.toast('小電梯擠不下兩隻。橘貓走樓梯，比你還快', 3000); } return; }
    if (how === 'chute') { const inB = () => hm.tr || Math.hypot(c.x / TS - 0.88, c.y / TS - 49.4) < 1.15; this.off = true; let k = 0; while (k < 7 && inB()) k += yield; if (inB()) { const S1 = hm.stairOf(f, f - 1); yield* this.climbOut(S1, S1.fl.indexOf(f)); yield* this.back(); return; } this.still = 1; this.put(0.76, 48.86, 1.1); this.off = false; o.dir = 'down'; SFX.noise(0.5, { vol: 0.1, freq: 700 }); for (let u = 0; u < 1;) { u = Math.min(1, u + (yield) / 0.42); this.put(lerp(0.76, 0.88, u), lerp(48.86, 49.4, u), lerp(1.1, 0.48, u * u)); o.play = { n: 'crouch', k: 3, psi: Math.PI / 2, o: { np: 0.6, eo: 1.2, cam: 0.6 } }; } hm.bskT = 1; SFX.noise(0.16, { vol: 0.16, freq: 420 }); this.say('噗！'); yield* this.wait(0.7); this.still = 0; o.play = null; yield* this.hopDown(); yield* this.back(); return; }
    this.off = true; while (hm.tr) yield; const D = hm.D.stairs || []; const S1 = D.find(s => s.fl.includes(f)); if (S1) yield* this.climbOut(S1, S1.fl.indexOf(f)); this.off = false; yield* this.back();
  }

  // 有吃的就分牠一口：體力 +1
  feed(x, z) {
    const hm = this.hm, sc = hm.sc, me = this, o = this.oc; if (!this.on || this.job || this.off) { this.gain(); return; } this.begin('feed', (function* () {
      yield* me.wait(1.3); let b = null, bs = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, X = x + Math.cos(a) * 0.52, Z = z + Math.sin(a) * 0.42, d = Math.hypot(X - hm.cat.x / TS, Z - hm.cat.y / TS); if (d > 0.62 && d < bs && me.ok(X, Z)) { bs = d; b = [X, Z]; } } if (b) { yield* me.go(b[0], b[1], 52, 5); me.sit({ np: -0.5, hp: -0.6 }, me.face3(x, z), 'sniff'); yield* me.wait(1.7); } me.gain();
    })()); void sc; void o;
  }
  gain() { const sc = this.hm.sc, m = orangeEnergy(this.hm.run); if (sc.oranges >= m) return; sc.oranges++; this.say('體力 +1', 1.6); this.oc.setEmote('heart', 1.4); SFX.play('heart'); }

  // ---------- 下指令 ----------
  open() {
    const hm = this.hm, sc = hm.sc; if (this.ask || hm.card || hm.cine || (hm.tr && hm.tr.k === 'tug') || hm.scn || sc.mode !== 'zone' || hm.fading || hm.left) return; if (!this.on || this.job === 'enter') { SFX.play('nope'); return; }
    if (this.job === 'moon' && !this.moon) this.end(); if (this.job && !this.busy()) { if (this.job === 'hop') return; SFX.play('nope'); UI.toast('橘貓正在趕過來', 1500); return; }
    if (this.job) { this.sheet([{ id: 'back', name: '叫牠回來', desc: '馬上停下來，回到你身邊', ok: true }], () => { this.recall(); }, { title: this.left > 0 ? `橘貓正在幫忙（還有 ${Math.ceil(this.left)} 秒）` : '橘貓正在忙', note: '叫回來的話，那個人也會回去做自己的事。' }); return; }
    if (sc.oranges <= 0) { SFX.play('nope'); UI.toast('橘貓累了，今晚不想再出動了', 1900); return; }
    this.sheet(this.list(), o => this.send(o), { title: '要橘貓做什麼？', note: '牠也會幫你把風：喵一聲，就是有人要過來了。' });
  }
  sheet(L, f, o) { const sc = this.hm.sc; this.ask = true; Input.release(); UI.setAction(null); UI.setSkills([]); UI.setWait(false, false); SFX.play('ui'); UI.orangeChoice(L.map((q, i) => Object.assign({}, q, { key: String(i + 1) })), sc.oranges, id => { this.ask = false; const q = L.find(q => q.id === id); if (q && q.ok) f(q); }, o); }
  list() {
    const hm = this.hm, L = (hm.D.duo ? hm.D.duo(hm, this) : []).concat([this.pushOpt(), this.fetchOpt()]).filter(Boolean).map(o => Object.assign({ ok: !o.why }, o, o.why ? { desc: o.why, ok: false } : {}));
    return L.filter(o => o.ok).concat(L.filter(o => !o.ok)).slice(0, 4);
  }
  send(o) { const hm = this.hm, sc = hm.sc; sc.oranges--; hm.stats.duo = (hm.stats.duo || 0) + 1; hm.S.duo = hm.S.duo || {}; hm.S.duo[o.id] = (hm.S.duo[o.id] || 0) + 1; SFX.play('meowO'); this.say(pick(o.lines || ['喵～交給我！', '看我的！', '我去囉！'])); this.begin(o.id, this.run(o)); }
  // 叫回來：正在做的事馬上收尾（跳到一半的會先落地），然後走回你身邊
  recall() { if (!this.job || this.job === 'back') return; this.brk = 1; this.job = 'back'; this.release(); this.left = this.T = 0; this.mouth = null; SFX.play('mewO'); }

  // ---------- 每一家都能做的事 ----------
  // 跳得上去的位置：[從哪裡起跳, 落在哪裡]（o：桌上的花或東西）
  perch(o, m = 0.44) {
    const hm = this.hm, b = o.on && hm.fur[o.on]; if (!b) { for (let i = 0; i < 12; i++) { const a = Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) / 12 * TAU, x = o.x + Math.cos(a) * 0.5, z = o.z + Math.sin(a) * 0.5; if (this.ok(x, z)) return { g: [x, z], p: [x, z], h: 0 }; } return null; }
    if (b.y1 > 1.25 || !b.top) return null; const q = b.plat || b; let r = null, bs = 1e9;
    for (const dx of [m, -m, m + 0.2, -m - 0.2, 0]) for (const dz of [0, 0.22, -0.2]) {
      const x = o.x + dx, z = clamp(o.z + dz + (dx ? 0 : 0.4), q.z0 + 0.12, q.z1 - 0.04); if (x < q.x0 + 0.2 || x > q.x1 - 0.2 || Math.hypot(x - o.x, z - o.z) < 0.3 || hm.onTop(x, z, b.y1, 0.15)) continue;
      for (const [gx, gz] of [[x, q.z1 + 0.5], [x, b.z1 + 0.42], [b.x0 - 0.5, z], [b.x1 + 0.5, z], [o.sx, o.sz], [x, b.z0 - 0.42]]) { if (gx === undefined || !this.ok(gx, gz) || hm.fl(gz) !== hm.fl(o.z) || hm.room(gz) !== hm.room(z)) continue; const d = Math.hypot(gx - x, gz - z), s = d + Math.abs(dx) * 0.4 + Math.abs(dz) * 0.3; if (d < 1.35 && s < bs) { bs = s; r = { g: [gx, gz], p: [x, z], h: b.y1 }; } }
    } return r;
  }
  fetchPick() { const hm = this.hm, c = hm.cat; if (this.oc.carry.length) return null; const L = hm.flowers.filter(f => f.avail && !(f.lock && f.lock(hm)) && f.on !== 'air' && (f.h || 0) <= 1.25 && hm.fl(f.z) === hm.floor).map(f => ({ f, d: Math.hypot(f.x - c.x / TS, f.z - c.y / TS) })).filter(q => q.d > 1.3).sort((a, b) => a.d - b.d); for (const { f } of L) { const p = this.perch(f, 0.4); if (p) return { f, p }; } return null; }
  fetchOpt() {
    if (this.oc.carry.length) return { id: 'fetch', name: '去叼花', why: '牠嘴裡已經有花了' }; const q = this.fetchPick(); if (!q) return { id: 'fetch', name: '去叼花', why: '這層樓沒有牠拿得到的花' };
    return { id: 'fetch', name: '去叼花', desc: `叼${this.hm.room(q.f.z) === this.hm.room(this.hm.cat.y / TS) ? '這裡' : this.hm.room(q.f.z).name}的${FLOWERS[q.f.t].name}回來`, lines: ['我去叼！', '那盆交給我！', '分頭行動！'], go: function* (D, hm) {
      const f = q.f, P = q.p, o = D.oc; if (!(yield* D.go(P.g[0], P.g[1], 66)) || D.brk) return; if (P.h) yield* D.leap(P.p[0], P.p[1], P.h); if (D.brk || !f.avail) { if (!D.brk) D.say('沒有了……'); return; }
      o.dir = f.x > D.X ? 'right' : 'left'; D.sit({ np: 0.9 }, D.face3(f.x, f.z), 'sniff'); yield* D.wait(0.7); if (D.brk || !f.avail) return; f.avail = false; o.carry = [{ t: f.t, fresh: f.fresh || 1.25, pot: f }]; hm.got++; SFX.play('pick'); hm.fx.text(f.x * TS, f.z * TS - 10, FLOWERS[f.t].name, '#ffcf8a', 1.4, 0.6 + (f.h || 0)); if (hm.D.onTake) hm.D.onTake(hm, f); hm.stats.ocHome = (hm.stats.ocHome || 0) + 1; yield* D.wait(0.3);
      if (!hm.run.flags.ocCarry) { hm.run.flags.ocCarry = 1; UI.toast('橘貓叼到花了！到貓門「塞出去」的時候，牠會一起放', 3200); }
    } };
  }
  // 推東西：匡啷一聲，附近的人會過去看
  pushPick() { const hm = this.hm, c = hm.cat, R = hm.room(c.y / TS); let b = null, bs = -1e9; for (const o of hm.toys) { if (o.gone || (o.h || 0) > 1.25 || hm.fl(o.z) !== hm.floor) continue; const d = Math.hypot(o.x - c.x / TS, o.z - c.y / TS); if (d < 2.4) continue; const s = (hm.room(o.z) === R ? 0 : 4) + Math.min(d, 7) * 0.5 + (o.r || 7) * 0.3; if (s <= bs) continue; const p = this.perch(o, 0.42); if (p) { bs = s; b = { o, p }; } } return b; }
  pushOpt() {
    const hm = this.hm; if (hm.D.duoPush && !hm.D.duoPush(hm)) return null; const q = this.pushPick(); if (!q) return null;
    return { id: 'push', name: '推東西', desc: `把${hm.room(q.o.z).name}的東西推下去，聲音會把人引過去`, lines: ['嘿嘿嘿……', '搗蛋時間～', '看我的！'], go: function* (D, hm) {
      const o = q.o, P = q.p; if (!(yield* D.go(P.g[0], P.g[1], 66)) || D.brk) return; if (P.h) yield* D.leap(P.p[0], P.p[1], P.h); if (D.brk || o.gone) return; D.oc.dir = o.x > D.X ? 'right' : 'left'; D.sit({}, D.face3(o.x, o.z)); yield* D.wait(0.7); if (D.brk || o.gone) return; D.oc.play = { n: 'reach', o: { ay: 9, cam: 0 }, k: 1.7, psi: D.oc.dir === 'right' ? 0.3 : Math.PI - 0.3 }; duPush(hm, o); yield* D.wait(0.8);
      // 推完就躲：看看旁邊有沒有地方鑽
      yield* D.hopDown(); let h = null, hd = 5.5; for (const k of hm.hides) { const d = Math.hypot(k.cx - D.X, k.cz - D.Z); if (d < hd && hm.fl(k.cz) === D.fl) { hd = d; h = k; } } if (h && !D.brk) { yield* D.go(h.cx, h.cz, 84, 5); D.sit({}, undefined, 'crouch'); yield* D.wait(3.2); }
    } };
  }
}
// 把桌上的東西推下去（跟花喵推的一樣，只是動手的是橘貓）
function duPush(hm, o) { const b = hm.fur[o.on]; o.gone = true; o.used = true; const q = b.plat || b, L = [[o.x - q.x0, -1, 0], [q.x1 - o.x, 1, 0], [q.z1 - o.z, 0, 1]].sort((u, v) => u[0] - v[0])[0]; hm.falls.push({ o, x: o.x, z: o.z, y: b.y1, vx: L[1], vz: L[2], d: L[0] + 0.12, t: 0, vy: 0, r: 0 }); SFX.tone(300, 0.08, { to: 210, vol: 0.08, type: 'triangle' }); }
// 棉被鼓鼓的：量一下那裡的表面有多高，貓才不會陷進去
function duTop(hm, x, z, h) { for (const q of hm.quilts) if (x > q.x0 - 0.1 && x < q.x1 + 0.1 && z > q.z0 - 0.1 && z < q.z1 + 0.1) { const f = quiltField(q.k(hm)); for (let i = -2; i <= 2; i++) for (let j = 0; j <= 3; j++) h = Math.max(h, f.at(x + i * 0.12 - q.off[0], z + j * 0.09 - q.off[1]) + 0.02); } return h; }
// 陪睡：窩在睡著的人旁邊，他睡得更熟。s：{ n 誰, from 從哪裡跳, x, z, h, psi }
function duNap(s, name = '陪他睡') {
  return { id: 'nap', name, desc: s.desc || '窩在旁邊打呼嚕，怎麼吵都不會醒', lines: ['我也想睡……', '這個我最會！'], go: function* (D, hm) {
    const o = D.oc; if (!(yield* D.to(s.from[0], s.from[1], 60)) || D.brk) return; let x = s.x, z = s.z; if (hm.hs && hm.hs.curl && Math.hypot(hm.hs.x - x, hm.hs.z - z) < 0.5) z -= 0.55; yield* D.leap(x, z, duTop(hm, x, z, s.h)); if (D.brk || !s.n.blind) return; const T = 24 * D.mul * (hm.hs && hm.hs.curl ? 1.5 : 1); D.timer(T); s.n.wakeUp = null; s.n.pin = 1; o.dir = 'right'; if (hsSleeper(hm) === s.n) hm.deep = Math.max(hm.deep || 0, T); if (s.start) s.start(T); let q = 0;
    D.onQuit = () => { s.n.pin = 0; if (hsSleeper(hm) === s.n) hm.deep = Math.min(hm.deep || 0, 0.5); };
    yield* D.wait(T, dt => { o.play = { n: 'curl', o: { breathe: 1 }, psi: s.psi === undefined ? 0.32 : s.psi, k: 1 }; s.n.wakeUp = null; q -= dt; if (q <= 0) { q = 1.4; if (D.near()) hm.fx.hearts(o.x, o.y - 5, 1); } if (D.near()) CATV.hum(0.24); return !s.n.blind && !(hm.deep > 0) ? false : undefined; }); s.n.pin = 0; if (D.brk) return; D.onQuit = null; o.play = { n: 'bow', k: 1 }; yield* D.wait(0.8);
  } };
}
Object.assign(HomeFolk.prototype, { eyeOn(half, r) { this.half += (half - this.half) * 0.2; this.range += (r * TS - this.range) * 0.2; }, eyeOc(D, half = 0.32, r) { const o = D.oc, [ex, , ez] = this.eye3(), a = Math.atan2(o.y / TS - ez, o.x / TS - ex), d = Math.hypot(o.y / TS - ez, o.x / TS - ex); this.eyeOn(half, r || Math.max(0.9, d + 0.35)); return a; } });

// ================= 接到屋子裡 =================
function duoEnter(hm, sc) { const oc = sc.orange; if (!oc || !R3.on) return; hm.duo = new HomeDuo(hm, oc); }
{
  const P = Home.prototype, up = P.update; P.update = function (dt) { const D = this.duo; if (D && D.ask) { this.cat.t += dt; this.cat.moving = false; D.oc.t += dt; duoBtn(this); return; } up.call(this, dt); if (D && this.sc.zone === this && this.sc.mode === 'zone' && !this.card && !this.left) D.update(Math.min(dt, 0.05)); duoBtn(this); };
  const lv = P.leave; P.leave = function (o = {}) {
    const D = this.duo; if (D && !this.left) {
      const oc = D.oc, c = this.cat; D.quit(); D.release(); if (o.kicked) { if (oc.state !== 'follow') { for (const f of oc.carry) f.pot.avail = true; oc.carry = []; } else for (const f of oc.carry) if (f.pot && f.pot.zone === 'home' && f.pot.id) this.S.got[f.pot.id] = this.run.nightIdx || 0; }
      Object.assign(oc, { state: 'follow', play: null, pose: null, act: null, jump: null, h: 0, hopZ: 0, und: null, moving: false, running: false, x: c.x, y: c.y, inOut: 1 }); if (oc.rig) oc.rig.danger = false; D.off = true; D.job = D.script = null; if (oc.carry.length && !c.carry.length && !o.kicked) this.passOut();
    } const r = lv.call(this, o); duoBtn(null); return r;
  };
  // 到貓門塞花：橘貓嘴裡的一起放
  const po = P.passOut; P.passOut = function () { const D = this.duo, oc = D && D.oc; if (oc && oc.carry.length && oc.state === 'follow') { const c = this.cat, far = Math.hypot(oc.x - c.x, oc.y - c.y) > 2.8 * TS; if (!far) { const N = this.run.nightIdx || 0; for (const f of oc.carry) if (f.pot && f.pot.zone === 'home' && f.pot.id) this.S.got[f.pot.id] = N; this.out = (this.out || 0) + oc.carry.length; } } return po.call(this); };
  const ac = P.action; P.action = function () { const D = this.duo, b = this.target; if (b && b.kind === 'gate' && !this.cat.carry.length && !this.cat.jump && !this.card && D && D.oc.carry.length && !D.job && Math.hypot(D.oc.x - this.cat.x, D.oc.y - this.cat.y) < 2.8 * TS) { this.passOut(); return; } return ac.call(this); };
  const ft = P.findTarget; P.findTarget = function () { ft.call(this); const D = this.duo, b = this.target; if (b && b.kind === 'gate' && D && !this.cat.carry.length && D.oc.carry.length && !D.job && Math.hypot(D.oc.x - this.cat.x, D.oc.y - this.cat.y) < 2.8 * TS) UI.setAction('塞出去'); };
  // 被橘貓黏住的人：聽到聲音也走不開
  const nz = P.noise; P.noise = function (x, y, r, src) { const L = this.folk, pin = L.filter(n => n.pin); if (!pin.length) return nz.call(this, x, y, r, src); this.folk = L.filter(n => !n.pin); try { nz.call(this, x, y, r, src); } finally { this.folk = L; } for (const n of pin) if (!n.blind && !n.hidden && this.fl(n.y / TS) === this.fl(y / TS) && dist(n.x, n.y, x, y) < r && !n.emote) n.setEmote('dots', 1); };
  // 走出去以後：牠在你旁邊
  const nu = NightScene.prototype.update; NightScene.prototype.update = function (dt) { const oc = this.orange; if (oc && oc.inOut && !this.zone && this.mode === 'play') { oc.inOut = 0; const c = this.cat; let p = [c.x, c.y]; for (const [u, v] of [[14, 2], [-14, 2], [11, 3], [-11, 3], [0, 11], [12, -3], [-12, -3]]) if (!this.solid(c.x + u, c.y + v) && !this.solid(c.x + u - 4, c.y + v) && !this.solid(c.x + u + 4, c.y + v)) { p = [c.x + u, c.y + v]; break; } oc.x = p[0]; oc.y = p[1]; oc.h = 0; oc.beh = null; oc.stillT = 0; oc.trail = [{ x: p[0], y: p[1], h: 0 }, { x: c.x, y: c.y, h: 0 }]; } const r = nu.call(this, dt); if (!this.zone || !this.zone.isHome) duoBtn(null); return r; };
}
// 畫出來
HomeDuo.prototype.draw = function (F, L, vis, cp) {
  const o = this.oc, hm = this.hm; if (this.off || this.fl !== hm.floor || !vis(this.Z) || this.al < 0.04) return; const hop = o.hopZ || 0, lift = (o.h || 0) * cp + hop, pa = pawAlpha(hm, o), al = this.al < 0.98 ? this.al : pa, b = pushSprite(F.sprites, ART.orange(o), o.x, o.y + 0.55, { lift, minLight: [0.52, 0.46, 0.44], alpha: al, tint: this.soot > 0 ? [0.52, 0.48, 0.52] : undefined });
  if (b && al === undefined) F.sil.push(b); const r = o.rig; shadowAt(F, o.x + (r ? r.midx * TS * 0.6 : 0), o.y + 0.6, (r ? clamp(r.wide * 0.98, 0.5 * CZ, 1.1) : 0.6) * (1 - hop * 0.35), 0.3 * CZ * (1 - hop * 0.35), 1 - hop * 0.4, o.h || 0);
  const items = o.carry.map(f => f.t); if (items.length && r) mouthFlowers(F, o, r, items, lift); if (this.mouth && r && r.mouth) { const u = CF.sc / TU, A = homeToy(this.mouth), sg = r.faceX < 0 ? -1 : 1; pushSprite(F.sprites, A, o.x + r.mouth[0] * u * TS, o.y + 0.6 + 0.06 * TS, { lift: -r.mouth[1] * u - 0.1 + lift, flip: sg < 0, minLight: [0.5, 0.46, 0.5] }); }
  if (this.drawX) this.drawX(F, vis, cp);
};
HomeDuo.prototype.over = function (g, W, H, s) {
  const o = this.oc, hm = this.hm, c = hm.cat; if (this.off || this.fl !== hm.floor || hm.card) return; const cp = Math.cos(R3.pitch), lo = lowK(hm) > 0.5, [sx, sy] = R3.at(o.x, o.y + 0.5, 0.98 * CZ + (o.h || 0) * cp + (o.hopZ || 0)); if (o.emote && !lo) CM.emote(g, sx, sy, o.emote, s * 0.95);
  if (o.warn && hm.sc.mode === 'zone' && !lo) { const v = o.warn.v, [ex, ey] = v.eye(), same = hm.fl(ey / TS) === hm.floor, [px, py] = R3.at(c.x, c.y + 0.6, 0.55 * CZ + (c.h || 0) * cp), st = !same && hm.D.stairs && hm.D.stairs.find(q => q.id === v.onSt), e = st && st.fl.indexOf(hm.floor.i), [vx, vy] = st ? R3.at(st.at[e][0] * TS, st.at[e][1] * TS, 1.2) : R3.at(ex, ey + 0.5, 1.3), a = Math.atan2(vy - py, vx - px), r = 42 + Math.sin(this.t * 14) * 3; g.save(); g.translate(px + Math.cos(a) * r, py + Math.sin(a) * r); g.rotate(a); g.globalAlpha = Math.min(1, o.warn.t * 1.6); g.fillStyle = '#ff9a3a'; g.strokeStyle = CM.ink; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(14, 0); g.lineTo(-4, -11); g.lineTo(-4, -4.5); g.lineTo(-13, -4.5); g.lineTo(-13, 4.5); g.lineTo(-4, 4.5); g.lineTo(-4, 11); g.closePath(); g.fill(); g.stroke(); g.restore(); }
};
// ---------- 按鈕：橘貓的臉 ----------
function duoBtn(hm) {
  if (duoBtn.ms !== !!(hm && hm.ms)) { duoBtn.ms = !!(hm && hm.ms); document.body.classList.toggle('msm', duoBtn.ms); }
  let b = duoBtn.el; if (!hm && duoBtn.rv) { duoBtn.rv = 0; document.body.classList.remove('rvtrk', 'rvcut', 'hrcine', 'hriai'); } if (!b) {
    if (!hm) return; b = duoBtn.el = document.createElement('button'); b.type = 'button'; b.id = 'btn-oc'; b.hidden = true; b.innerHTML = '<canvas width="116" height="116"></canvas><i></i><span></span>'; b.setAttribute('aria-label', '叫橘貓幫忙');
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); SFX.init(); SFX.resume(); const h = G.scene && G.scene.zone; if (h && h.duo) h.duo.open(); });
    window.addEventListener('keydown', e => { const h = G.scene && G.scene.zone; if ((e.key === 'g' || e.key === 'G') && h && h.duo && !UI.modalOpen && !h.duo.ask) h.duo.open(); }); document.getElementById('btn-act').closest('#safe').appendChild(b);
  }
  const D = hm && hm.duo, sc = hm && hm.sc, show = !!D && D.on && sc.mode === 'zone' && sc.zone === hm && !hm.card && !hm.cine && !(hm.tr && hm.tr.k === 'tug') && !D.ask && !UI.modalOpen; if (b.hidden === show) b.hidden = !show; if (!show) return;
  const busy = D.busy(), k = busy && D.T ? D.left / D.T : 0, en = sc.oranges, key = [busy ? 1 : 0, en, Math.round(k * 50), Math.floor(D.t * 2) % 9 === 0 ? 1 : 0].join(); if (b.__k === key) return; b.__k = key; b.style.setProperty('--k', k.toFixed(3)); b.classList.toggle('busy', busy); b.classList.toggle('tired', !busy && en <= 0); b.lastChild.textContent = '●'.repeat(Math.max(0, en)); const g = b.firstChild.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 116, 116); g.save(); g.translate(58, 66); cuteHead(g, 0, 0, busy ? 0.1 : 0, busy || key.endsWith('1'), 2.5, ORANGE_HEAD); g.restore(); if (!g.getImageData(58, 62, 1, 1).data[3]) b.__k = '';   // 貓的臉還沒準備好：下一格再畫
}
document.addEventListener('visibilitychange', () => { if (duoBtn.el && (!G.scene || !G.scene.zone)) duoBtn.el.hidden = true; });
{ const _h = UI.hud; UI.hud = function (mode) { if (duoBtn.el && mode !== 'night') duoBtn.el.hidden = true; return _h.call(this, mode); }; }
// 屋子裡的小魚、牛奶：橘貓也吃一口
for (const [k, x, z] of [['wang', 2.32, 16.72], ['mansion', 1.5, 53.9]]) { const D = HOMES[k], us = D.use; D.use = function (hm, kind, o) { const r = us.call(this, hm, kind, o); if (kind === 'dish' && hm.duo) hm.duo.feed(o && o.x !== undefined ? o.x : x, o && o.z !== undefined ? o.z : z); return r; }; }
