// ================= 好幾層樓的房子 =================
// 每一層排在不同的 z 範圍（見 Home.fl），樓梯、送菜小電梯、洗衣滑道都是「走到看不見的地方，畫面暗一下，從另一層出來」。
// hm.tr：花喵現在正在樓層之間移動（或被裝在東西裡面帶著走），這時候不能自己走路，也不會被看到。
//   { tick(hm, dt), sk() 要顯示的按鈕, skill(id) 按了按鈕, S 用的是哪一座樓梯, slit 從縫裡偷看的黑邊 }
const FL_ROOF = HM_WALL - 0.95;   // 走到這麼高，頭就穿過天花板了：慢慢變淡
function lineAt(P, s) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] - a[2]) * 0.6) || 1e-6; if (s <= l || i === P.length - 1) { const u = clamp(s / l, 0, 1); return { x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), h: lerp(a[2], b[2], u), dx: b[0] - a[0], dz: b[1] - a[1], end: s >= l && i === P.length - 1 }; } s -= l; } }
const lineLen = P => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], (P[i][2] - P[i - 1][2]) * 0.6); return l; };
const dirOf = (dx, dz) => Math.abs(dx) > Math.abs(dz) * 0.8 ? (dx > 0 ? 'right' : 'left') : dz > 0 ? 'down' : 'up';
{
  const P = Home.prototype;
  P.trTick = function (dt) { const c = this.cat; c.inv = Math.max(c.inv || 0, 0.3); c.running = false; c.box = null; c.pose = null; this.tr.tick(this, dt); };
  // 換到另一層：畫面暗一下
  P.floorFade = function (fn) { if (this.fading) return; this.fading = 1; UI.fade(() => { this.fading = 0; if (this.left || this.sc.zone !== this) return; fn(); this.sc.snapCam = true; this.wk = 0; this.cview = null; R3.cam.ready = false; const f = this.floor; if (f.name && this.lastFl !== f.i) { this.lastFl = f.i; UI.banner(f.name); if (f.first && !this.tips['fl' + f.i]) { this.tips['fl' + f.i] = 1; setTimeout(() => { if (homeLive() === this && !this.card) UI.toast(f.first, 4200); }, 900); } } }); };
  // ---------- 樓梯 ----------
  // D.stairs：{ id, fl: [樓層, 樓層], at: [[x, z], [x, z]] 站在哪裡開始走, pts: [[[x, z, 高]…], …] 從那一頭走到看不見的地方, mouth: [半徑] }
  P.stairOf = function (a, b) { return (this.D.stairs || []).find(s => s.fl.includes(a) && s.fl.includes(b)); };
  P.stairNear = function () { const c = this.cat, X = c.x / TS, Z = c.y / TS, f = this.floor.i; if (c.top || (c.h || 0) > 0.2) return null; for (const S of this.D.stairs || []) { const e = S.fl.indexOf(f); if (e < 0) continue; if (Math.hypot(X - S.at[e][0], Z - S.at[e][1]) < (S.r || 0.62)) return { S, e }; } return null; };
  P.stairGo = function (S, e) {
    const c = this.cat, n = this.folk.find(n => n.onSt === S.id); if (n) { SFX.play('nope'); if (this.stT === undefined || this.t - this.stT > 2) { this.stT = this.t; UI.toast('有人在樓梯上！先躲起來', 1700); } return; }
    if (this.stBlock && this.stBlock.S === S.id) { this.stBlock.D.recall(); UI.toast('橘貓讓開了', 1200); return; } if (this.D.stairOk && !this.D.stairOk(this, S, e)) return; const A = S.at[e], up = S.fl[1 - e] < S.fl[e]; this.stats.stairs = (this.stats.stairs || 0) + 1; c.box = null; c.pose = null; c.play = null; this.grab = null; const sp = 2.7, B = S.at[1 - e], P1 = [[c.x / TS, c.y / TS, 0], [A[0], A[1], 0], ...S.pts[e]], P2 = [...S.pts[1 - e]].reverse().concat([[B[0], B[1], 0]]), L1 = lineLen(P1), L2 = lineLen(P2);
    this.tr = { k: 'stairs', S, ph: 0, s: 0, n: 0, tick(hm, dt) {
      const Q = this.ph ? P2 : P1, w = this.hold ? 0 : 1; this.s += sp * dt * w; const p = lineAt(Q, this.s), st = Math.floor(this.s / 0.33); c.t += dt; c.top = true; c.x = p.x * TS; c.y = p.z * TS; c.h = p.h; c.moving = w > 0; c.dir = dirOf(p.dx, p.dz); if (st !== this.n && w) { this.n = st; SFX.tone(up ? 240 + st * 9 : 330 - st * 9, 0.03, { vol: 0.03, type: 'triangle' }); SFX.noise(0.03, { vol: 0.03, freq: 700 }); }
      if (!this.ph && this.s > L1 - 0.95 && !this.go) { this.go = 1; hm.floorFade(() => { this.ph = 1; this.s = 0; const q = lineAt(P2, 0); c.x = q.x * TS; c.y = q.z * TS; c.h = q.h; }); } if (!this.ph && this.s >= L1) this.hold = 1; else this.hold = 0;
      if (this.ph && this.s >= L2) { c.top = false; c.h = 0; c.moving = false; hm.tr = null; c.inv = 0.5; hm.stT = hm.t; }
    } };
  };
  // 走進樓梯口、一直往裡面推：直接走上去
  P.stairPush = function (dt) { const V = Input.vector(), q = V.mag > 0.35 && !this.cat.jump ? this.stairNear() : null; if (q) { const p = q.S.pts[q.e][0], a = q.S.at[q.e], d = Math.atan2(p[1] - a[1], p[0] - a[0]); if (angDiff(d, Math.atan2(V.y, V.x)) < 0.7 && Math.hypot(this.cat.x / TS - a[0], this.cat.y / TS - a[1]) < 0.5) { this.stP = (this.stP || 0) + dt; if (this.stP > 0.22) { this.stP = 0; this.stairGo(q.S, q.e); } return; } } this.stP = 0; };
  const up = P.update; P.update = function (dt) { up.call(this, dt); this.cat.calm = !!this.tr; if (this.D.stairs && !this.tr && !this.card && !this.held && !this.ride && !this.hs && this.sc.mode === 'zone' && !this.doll) this.stairPush(Math.min(dt, 0.05)); };
}
// ---------- 巨人走樓梯 ----------
Object.assign(HomeFolk.prototype, {
  // 沿著折線走（樓梯上）：腳踩在階梯上，走到天花板的高度慢慢看不見
  *along(P, v) { const L = lineLen(P); let s = 0; this.path = []; while (s < L) { const dt = yield; s = Math.min(L, s + v * dt); const p = lineAt(P, s); this.x = p.x * TS; this.y = p.z * TS; this.h3 = p.h; this.moving = true; this.ang = Math.atan2(p.dz, p.dx); this.dir = angToDir(this.ang); this.alP = p.h > 0 ? clamp((FL_ROOF - p.h) / 0.75, 0, 1) : 1; } },
  *useStairs(S, e, sp = 1) {
    const hm = this.hm, A = S.at[e], B = S.at[1 - e], v = 1.75 * sp; for (let q = 0; q < 2; q++) { if (hm.stBlock && hm.stBlock.S === S.id) yield* this.stBlocked(hm, S, e); if (!q) yield* this.go(A[0], A[1], sp); } for (let k = 0; k < 6 && hm.tr && hm.tr.S === S;) k += yield; this.onSt = S.id; if (S.on) S.on(hm, this, e, 1); yield* this.along([[A[0], A[1], 0], ...S.pts[e]], v); this.hidden = true; this.moving = false;
    if (this.tray && hm.tr && hm.tr.n === this) { hm.floorFade(() => { this.swapFl = 1; }); while (!this.swapFl) yield; this.swapFl = 0; } else yield* this.wait(S.gap || 0.55); const Q = [...S.pts[1 - e]].reverse().concat([[B[0], B[1], 0]]); this.x = Q[0][0] * TS; this.y = Q[0][1] * TS; this.h3 = Q[0][2]; this.hidden = false; if (S.on) S.on(hm, this, 1 - e, 0); yield* this.along(Q, v); this.h3 = 0; this.alP = 1; this.onSt = null; this.moving = false; if (S.off) S.off(hm, this, 1 - e);
  },
  // 走到房子裡的任何一個地方：不同樓層就先去走樓梯
  *to(x, z, sp = 1) { const hm = this.hm; for (let i = 0; i < 4; i++) { const a = hm.fl(this.y / TS).i, b = hm.fl(z).i; if (a === b) break; const S = hm.stairOf(a, a < b ? a + 1 : a - 1); if (!S) return false; yield* this.useStairs(S, S.fl.indexOf(a), sp); } return yield* this.go(x, z, sp); },
});
{ const ac = HomeFolk.prototype.active; HomeFolk.prototype.active = function () { return !this.onSt && ac.call(this); }; }
{ const hh = HomeFolk.prototype.goSee; HomeFolk.prototype.goSee = function (x, y, sp) { if (this.onSt) return; return hh.call(this, x, y, sp); }; }
