// ================= 搶不過就去堵門：店貓從外面繞到貓門 =================
// 你比牠早到太多、或是叼了就跑，牠不會傻傻地在後面追：牠從窗戶鑽出去，繞一圈，從你要走的那扇貓門鑽進來，坐在門口等你。
//   ・上面那條線會畫出牠在外面跑到哪裡；橘貓可以先去守門，牠就只好再繞回去
//   ・牠跑了一大圈會喘，一開始拔河你比較有利；也可以繞圈子把牠引開，或用牠的弱點
//   ・雪球不走外面（外面髒）：牠搭送菜的小電梯。春……沒有人知道牠是怎麼下來的
Object.assign(RV.ji, { cut: { T: 1.1, say: '那我去門口等！', gate: '嘿嘿，那個給我～', wind: 1 } });
Object.assign(RV.gui, { cut: { T: 2.3, say: '……走外面比較近。', gate: '呼……呼……', guard: 'pant', wind: 2 } });
Object.assign(RV.rose, { cut: { T: 0.9, say: '想跑？！', gate: '此路不通！', wind: 0 } });
Object.assign(RV.kui, { cut: { T: 0.55, say: '我知道後門在哪～', gate: '出口也要打卡！', guard: 'photo', wind: 1 } });
Object.assign(RV.kevin, { cut: { T: 1.0, sp: 76, say: '改走戶外路線。', gate: '已抵達取件地點。', wind: 0 } });
Object.assign(RV.liu, { cut: { T: 1.4, always: 1, say: '……門口見。', gate: '……等你很久了。', guard: 'iai', wind: 0 } });
Object.assign(RV.bai, { cut: { way: 'lift', T: 1.5, say: '……走樓梯會沾到灰塵。', gate: '……到此為止。', wind: 1 } });
Object.assign(RV.saint, { cut: { way: 'ghost' } });

// 要不要改去堵門
HomeRival.prototype.ambush = function (s) {
  const C = this.C.cut, hm = this.hm, c = hm.cat, G2 = hm.D.gate; if (!C || this.cutN || this.over || this.off || this.held || this.by || (this.oc.h || 0) > 0.3 || this.oc.jump || hm.held || hm.cine) return false; const X = c.x / TS, Z = c.y / TS;
  if (C.way === 'lift') return s === 'cat' && this.fl.i === 1 && hm.lift && !hm.lift.go && !(hm.tr && hm.tr.k === 'lift') && (hm.floor.i === 2 || (hm.floor.i === 1 && this.dist() > 3.6 && !(this.dashT > 0)));
  if (C.way === 'ghost') return s === 'cat' && hm.floor.i === 2 && this.fl.i !== 2 && !hm.tr;
  if (hm.fl(G2.z) !== this.fl || hm.floor !== this.fl) return false; const V = this.vase;
  if (s === 'vase') { const dP = rvFar(hm, X, Z, V.x, V.z), dR = rvFar(hm, this.X, this.Z, V.x, V.z); return dP < 1.7 && dR > dP + 1.9; }   // 你已經在花旁邊了，牠還很遠
  if (s !== 'cat') return false; const me = rvFar(hm, X, Z, G2.x, G2.z), he = rvFar(hm, this.X, this.Z, G2.x, G2.z), d = rvFar(hm, this.X, this.Z, X, Z);
  if (C.always) return d > 2.4 && me > 1.4; return me > 1.5 && he > me + 0.9 && d > (this.dashT > 0 ? 3.3 : 2.1);   // 牠在你後面，追不上
};
// 從窗簾後面進來
HomeRival.prototype.slipIn = function* () {
  const hm = this.hm, W = this.way, o = this.oc, cl = W.cloth && hm.cloths.find(d => d.id === W.cloth); this.still = 1; this.put(W.bx, W.bz, W.bh || 0); this.al = 0; this.off = false; o.dir = 'down'; this.fa = Math.PI / 2; if (cl) cl.kick(1.4);
  if (W.mx !== undefined) { yield* this.thru(1); yield* this.leap(W.x, W.z, 0); } else for (let u = 0; u < 1;) { u = Math.min(1, u + (yield) / 0.6); this.al = clamp(u * 2.2, 0, 1); o.x = lerp(W.bx, W.x, u) * TS; o.y = lerp(W.bz, W.z, u) * TS; o.moving = u < 1; o.dir = 'down'; } this.al = 1; this.still = 0; o.moving = false;
};
HomeRival.prototype.cutoff = function* () {
  const hm = this.hm, o = this.oc, W = this.way, C = this.C.cut, G2 = hm.D.gate, D = hm.duo; if (C.way === 'lift') { yield* rvCutLift(this, hm, C); return; } if (C.way === 'ghost') { yield* rvCutGhost(this, hm); return; }
  this.say(C.say, 1.6); SFX.play('meowR'); const r = yield* this.trot(() => (/^(vase|cat)$/.test(this.pst()) ? [W.x, W.z] : null), { sp: C.sp || 92, near: 0.25, lim: 9, push: 1 }); if (r !== 'ok') { if (r !== 'stop') { this.cutN = 1; yield* this.wait(0.3); } return; }
  this.cutN = 1; hm.stats.rvCut = (hm.stats.rvCut || 0) + 1; yield* this.slipOut(); const Q = this.cut_ = { t: 0, T: C.T, s: '從外面繞去堵門！' };
  while (Q.t < Q.T) Q.t += yield;
  // 門口有貓擋著就進不來
  const gx = G2.x, gz = hm.L - 0.3, near = q => q && !q.jump && (q.h || 0) < 0.3 && Math.hypot(q.x / TS - gx, q.y / TS - (G2.z - 0.35)) < 0.85, full = () => near(hm.cat) || !!(D && D.on && !D.off && D.fl === hm.floor && near(D.oc)); let k = 0, n = 0;
  while (full() && k < 2.9) { if (k >= n * 0.85) { hm.flap = 0.55; SFX.tone(210, 0.08, { vol: 0.12, type: 'triangle', to: 150 }); SFX.tone(200, 0.08, { delay: 0.13, vol: 0.1, type: 'triangle', to: 150 }); hm.fx.text(gx * TS, gz * TS, ['叩叩。', '（推）', '（用力推）', '……'][Math.min(3, n)], RV_PUR, 0.9, 0.7); if (n === 1 && D && D.job === 'rvdoor') D.say(pick(['沒人在家！', '此路不通～', '今天公休！']), 1.3); n++; } k += yield; }
  if (full()) {   // 進不去：再繞回窗戶
    hm.fx.text(gx * TS, gz * TS, '（門外）……哼。', RV_PUR, 1.4, 0.7); if (D && D.job === 'rvdoor') { this.hp--; hm.stats.rvDoor = (hm.stats.rvDoor || 0) + 1; this.doorW = 1; } Object.assign(Q, { t: 0, T: 1.6, back: 1, s: '進不來，又繞回去了' }); while (Q.t < Q.T) Q.t += yield; this.cut_ = null; yield* this.slipIn(); return;
  }
  this.cut_ = null; hm.flap = 0.9; SFX.play('door'); let b = null, bs = 1e9; const c = hm.cat; for (const [u, v] of [[0, -1.12], [0.4, -1.12], [-0.4, -1.12], [0, -1.35], [0.75, -1.05], [-0.75, -1.05]]) { const x = gx + u, z = G2.z + v, d = c.top ? 9 : Math.hypot(c.x / TS - x, c.y / TS - z); if (!HomeDuo.prototype.ok.call(this, x, z)) continue; const w = Math.abs(u) * 0.6 + Math.abs(v + 1.12) * 0.5 + (d < 0.95 ? 6 : 0); if (w < bs) { bs = w; b = [x, z]; } } if (!b) b = this.freeAt(gx, G2.z - 1.1);
  this.put(gx, hm.L - 0.12); this.still = 1; this.al = 1; this.off = false; o.dir = 'up'; yield* this.leap(b[0], b[1], 0, { now: 1, dur: 0.4, top: 0.3 }); this.still = 0; this.front = 1; this.home = b; this.wind = C.wind || 0; SFX.play('meowR'); vibrate(20);
};
// 坐在門口不走：等你靠近，或是等得不耐煩了自己過來
HomeRival.prototype.guard = function* () {
  const hm = this.hm, c = hm.cat, o = this.oc, C = this.C.cut, F = hm.run.flags, me = this; this.say(C.gate, 1.9); if (!F.rvGate) { F.rvGate = 1; UI.toast('牠坐在貓門前面不讓你走！繞圈子把牠引開，或趁牠還在喘，上去咬住花', 4200); }
  if (C.guard === 'photo') { yield* rvPhoto(this, hm, 'g'); return; } if (C.guard === 'pant') { this.busyT = 2.3; let q = 0; yield* this.wait(2.3, dt => { q -= dt; if (q < 0) { q = 0.9; me.say('呼……呼……', 0.9); } o.play = { n: 'sit', o: { np: 0.86 + Math.sin(me.t * 11) * 0.05, cy: 13.6 + Math.sin(me.t * 11) * 0.5, tg: 0.9, mo: 0.5, eo: 0.5, lid: 0.45 }, psi: 1.15, k: 2 }; if (me.pst() !== 'cat' || me.brk) return false; return undefined; }); this.busyT = 0; }
  const T = C.guard === 'iai' ? 18 : 6; let k = 0; while (k < T && this.pst() === 'cat' && !this.brk && !this.over) { const dt = yield; k += dt; const d = this.dist(); this.fa = Math.atan2(c.y - o.y, c.x - o.x); o.moving = o.running = false; const p = Math.cos(this.fa) < 0 ? Math.PI - 0.5 : 0.5; o.play = C.guard === 'iai' ? { n: 'iai', o: { eo: 0.03, arc: 0.3, cy: 8.2 + Math.sin(this.t * 1.8) * 0.12 }, psi: p, k: 2 } : { n: 'sit', o: { np: 1.08, eo: 0.8, lid: 0.35, smile: 0.8, ty: Math.sin(this.t * 4) * 0.8 }, psi: p, k: 1.5 }; if (C.guard !== 'iai' && d < 2.2 && hm.floor === this.fl && !hm.tr && (c.h || 0) < 0.3 && !c.und && !c.jump) break; } o.play = null;
};
// 雪球：搭送菜的小電梯
function* rvCutLift(R, hm, C) {
  const o = R.oc, L = hm.lift, A = MN_LIFT[1], B = MN_LIFT[2], G2 = hm.D.gate; R.say(C.say, 1.7); const r = yield* R.trot(() => (R.pst() === 'cat' ? [A.x - 0.12, A.f + 0.42] : null), { sp: 84, near: 0.3, lim: 9, push: 1 }), used = () => L.go || (hm.tr && hm.tr.k === 'lift'); if (r !== 'ok' || used()) { if (r !== 'stop') R.cutN = 1; return; }
  R.cutN = 1; hm.stats.rvCut = (hm.stats.rvCut || 0) + 1; if (L.at !== 1) { L.go = { to: 1, t: 0, T: 0.9 }; for (let k = 0; k < 3 && L.go; k += yield) o.play = { n: 'sit', o: { np: 1.1 }, psi: -1.1, k: 1.6 }; } if (used()) return; R.still = 1; yield* R.leap(A.x, A.z, 0.62, { now: 1, dur: 0.42, top: 0.25 }); o.dir = 'down'; const sit = () => { o.play = { n: 'sit', o: { np: 1.05, eo: 0.5, lid: 0.5 }, psi: 1.3, k: 1.4 }; }; sit(); yield* R.wait(0.3, sit); let k = 0; while (k < 1) { k = Math.min(1, k + (yield) * 3); L.sh = Math.max(L.sh, k); sit(); }
  R.off = true; L.go = { to: 2, t: 0, T: C.T }; const Q = R.cut_ = { t: 0, T: C.T, lift: 1, s: '搭小電梯下去了！' }; if (hm.floor.i === 1) rvTip(R, 'rvT_lift', '雪球搭小電梯下去了……牠要在貓門前面等你', 3200); while (Q.t < Q.T) Q.t += yield; R.cut_ = null; R.put(B.x, B.z, 0.62); o.dir = 'down'; R.off = false; R.al = 1; yield* R.wait(0.45, sit); yield* R.leap(B.x - 0.12, B.f + 0.45, 0, { now: 1, dur: 0.36, top: 0.25 }); R.still = 0; o.play = null;
  const p = R.freeAt(G2.x + 0.1, G2.z - 1.15); if ((yield* R.trot(() => (R.pst() === 'cat' ? p : null), { sp: 74, near: 0.25, lim: 12, push: 1 })) === 'ok') { R.front = 1; R.wind = C.wind || 0; }
}
// 春：你下樓的時候，牠已經坐在那裡了
function* rvCutGhost(R, hm) {
  const G2 = hm.D.gate, o = R.oc, p = R.freeAt(G2.x + 0.15, G2.z - 1.3); if (Math.hypot(hm.cat.x / TS - p[0], hm.cat.y / TS - p[1]) < 5) { R.cutN = 1; return; } R.cutN = 1; hm.stats.rvCut = (hm.stats.rvCut || 0) + 1; R.put(p[0], p[1]); R.al = 1; R.off = false; R.fa = -Math.PI / 2; o.dir = 'up'; o.play = { n: 'sit', o: { np: 1.08, eo: 0.7, lid: 0.3 }, psi: 1.2, k: 9 }; SFX.tone(392, 1.1, { vol: 0.05, type: 'sine', to: 370 }); rvTip(R, 'rvT_down', '……牠什麼時候下來的？一直看著牠，走過去', 3400); R.seen1 = 0; for (let k = 0; k < 14 && !R.seen1 && R.pst() === 'cat' && R.dist() > 1.4;) { k += yield; o.moving = false; o.play = { n: 'sit', o: { np: 1.08, eo: 0.7, lid: 0.3 }, psi: 1.2, k: 1.5 }; } o.play = null;
}

// ---------- 阿伯家的紙窗：被店貓撞破一個洞；隔天阿伯會用花形的紙補起來 ----------
const RV_HOLE = { x: 6.7, y: 1.51, z: 0.14 };
function rvTear(hm) { if (hm.rvHole) return; hm.rvHole = 0.01; hm.S.rvHole = 1; SFX.noise(0.22, { vol: 0.24, freq: 3400 }); SFX.noise(0.1, { delay: 0.1, vol: 0.14, freq: 1500 }); hm.fx.text(RV_HOLE.x * TS, 6, '啪沙！', '#fff6e2', 1.1, RV_HOLE.y + 0.2); for (let i = 0; i < 16; i++) hm.puff.push({ x: RV_HOLE.x + rnd(-0.4, 0.4), z: 0.25 + Math.random() * 0.9, y: RV_HOLE.y + rnd(-0.35, 0.3), t: 0, col: i % 2 ? '#f6f0e0' : '#e4dcc8' }); }
function rvHoleMesh(k) {
  const M = rvHoleMesh.m || (rvHoleMesh.m = {}); if (M[k]) return M[k]; const S = 0.86, c = hmCv(S, S, (g, w) => {
    const R = rng(k === 'hole' ? 41 : 17), m = w / 2; g.lineJoin = g.lineCap = 'round'; if (k === 'hole') {
      const P = []; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = (i % 2 ? 0.25 : 0.325) + R() * 0.045; P.push([m + Math.cos(a) * r * 1.04, m + Math.sin(a) * r]); } const path = f => { g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](m + (p[0] - m) * f, m + (p[1] - m) * f)); g.closePath(); };
      path(1.13); g.fillStyle = '#fffaf0'; g.fill(); path(1.13); g.strokeStyle = 'rgba(70,54,60,0.5)'; g.lineWidth = 0.012; g.stroke(); path(1); const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, '#1e2130'); q.addColorStop(1, '#4a4d5c'); g.fillStyle = q; g.fill(); g.save(); path(1); g.clip(); g.fillStyle = 'rgba(214,226,255,0.9)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(R() * w, R() * w * 0.7, 0.006 + R() * 0.006, 0, 7); g.fill(); } g.fillStyle = 'rgba(16,16,24,0.75)'; g.beginPath(); g.moveTo(0, w); for (let i = 0; i <= 8; i++) g.lineTo(i / 8 * w, w * (0.68 + 0.05 * Math.sin(i * 2.1))); g.lineTo(w, w); g.fill(); g.restore();
      for (let i = 0; i < 22; i += 2) { const p = P[i], a = Math.atan2(p[1] - m, p[0] - m), l = 0.07 + R() * 0.06; g.fillStyle = i % 4 ? '#f3ecda' : '#fffdf6'; g.strokeStyle = 'rgba(90,70,70,0.55)'; g.lineWidth = 0.008; g.beginPath(); g.moveTo(p[0] - Math.sin(a) * 0.035, p[1] + Math.cos(a) * 0.035); g.lineTo(p[0] + Math.sin(a) * 0.035, p[1] - Math.cos(a) * 0.035); g.lineTo(p[0] - Math.cos(a) * l, p[1] - Math.sin(a) * l + 0.02); g.closePath(); g.fill(); g.stroke(); }
      g.strokeStyle = '#7d5437'; g.lineWidth = 0.026; for (const [x0, y0, x1, y1] of [[m, 0.04, m + 0.012, 0.2], [m, w - 0.04, m - 0.014, w - 0.2], [0.04, m, 0.19, m + 0.012], [w - 0.04, m, w - 0.2, m - 0.01]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    } else { g.fillStyle = 'rgba(120,96,90,0.4)'; const F5 = (r, dx, dy) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; g.moveTo(m + dx, m + dy); g.ellipse(m + dx + Math.cos(a) * r * 0.56, m + dy + Math.sin(a) * r * 0.56, r * 0.5, r * 0.4, a, 0, TAU); } g.fill(); }; F5(0.4, 0.012, 0.016); g.fillStyle = '#fdf1f1'; F5(0.39, 0, 0); g.strokeStyle = 'rgba(214,150,160,0.7)'; g.lineWidth = 0.01; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; g.beginPath(); g.moveTo(m + Math.cos(a) * 0.05, m + Math.sin(a) * 0.05); g.lineTo(m + Math.cos(a) * 0.26, m + Math.sin(a) * 0.26); g.stroke(); } g.fillStyle = '#f0c8cc'; g.beginPath(); g.arc(m, m, 0.035, 0, 7); g.fill(); }
  }, 260), b = new MeshBuilder(), h = S / 2; b.quad(c, [-h, h, 0], [h, h, 0], [h, -h, 0], [-h, -h, 0], [0, 0, 1]); return (M[k] = b.build()[0]);
}
{ const li = HOMES.bo.light; HOMES.bo.light = function (hm, st, F, L, S, B) { const r = li.call(this, hm, st, F, L, S, B); if (hm.rvHole || hm.S.rvHole) { if (hm.rvHole) hm.rvHole = Math.min(1, hm.rvHole + R3.dt * 9); const m = rvHoleMesh(hm.rvHole ? 'hole' : 'patch'), k = hm.rvHole ? smooth(hm.rvHole) : 1; F.lit.push({ mesh: m.mesh, img: m.img, o: { off: [RV_HOLE.x, RV_HOLE.y, RV_HOLE.z], scl: [k, k, 1], alphaTest: 0.3, minLight: hm.rvHole ? [0.5, 0.52, 0.66] : [0.42, 0.4, 0.42] } }); } return r; }; }

// ---------- 橘貓去守貓門 ----------
function* rvDoor(D, hm) {
  const R = rvLive(hm), g = hm.D.gate, o = D.oc; if (!R) return; const L = [[0.5, -0.5], [-0.5, -0.5], [0, -0.55], [0.6, -0.72], [-0.6, -0.72]].map(([u, v]) => [g.x + u, g.z + v]).find(p => D.ok(p[0], p[1])); if (!L || (!(yield* D.to(L[0], L[1], 98)) && Math.hypot(L[0] - D.X, L[1] - D.Z) > 0.6)) return; let k = 0; D.still = 1; D.timer(9 * D.mul); while (D.left > 0 && !D.brk && R.on && !R.over && (k < 0.6 || R.cut_ || R.job === 'cutoff')) { k += yield; o.moving = o.running = false; o.dir = g.x > D.X ? 'right' : 'left'; o.play = { n: 'loaf', o: { eo: 0.75, np: 0.95, lid: 0.3, smile: 0.6, ty: Math.sin(D.t * 3) * 0.4 }, psi: g.x > D.X ? 0.5 : Math.PI - 0.5, k: 1.5 }; } D.still = 0; o.play = null; if (R.doorW && !D.brk) { D.say('守住了！', 1.5); SFX.play('mewO'); yield* D.wait(0.9, () => { o.play = { n: 'sit', o: { np: 1.12, eo: 0.03, arc: 0.6, smile: 1 }, psi: 1.2, k: 2 }; }); o.play = null; }
}
{
  const ro = rvOrders; rvOrders = function (D, hm, R) { const L = ro.call(this, D, hm, R); if (R.C.cut && !R.C.cut.way && !R.over && ((R.cut_ && !R.cut_.back) || R.job === 'cutoff')) return [{ id: 'rvdoor', name: '去守貓門', desc: '牠從外面繞過去了。叫橘貓先去把貓門堵住', lines: ['門口交給我！', '誰都別想進來！'], go: rvDoor, ok: true }].concat(L.filter(o => o.id !== 'rvblock')); return L; };
}
