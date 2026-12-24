// ================= 屋裡專用的三個本事：爬窗簾、開抽屜、鑽棉被 =================
//   ・爬窗簾：爪子勾著布往上爬，走窗簾桿、翻上衣櫃頂；巨人不太會抬頭。升滿以後還能躲在窗簾後面
//   ・開抽屜：裡面有罐罐和秘密；開著的抽屜會把人引過去關。升滿以後可以躲進大抽屜
//   ・鑽棉被：鼓起一包，不動就沒人看得到。升滿以後窩在巨人腳邊打呼嚕，他會睡得很熟
//   ・沒學也拿得到那些東西，只是要看懂那一家的作息（她睡前會自己拿下來、扯電線、等十二點的鐘）
// hm.hs：花喵現在正在做的事 { k: climb 爬／veil 躲窗簾後面／pull 拉抽屜／drawer 躲抽屜／quilt 鑽棉被, … }
const hsLv = (hm, id) => hm.run.upg[id] || 0, hsSleeper = hm => hm.sleeper || hm.folk[0];   // 誰睡在那張床上
function hsInit(hm) {
  const D = hm.D, N = hm.run.nightIdx || 0; hm.hs = null; hm.deep = 0; hm.cloths = (D.cloths ? D.cloths(hm) : []).map(d => new Cloth(d)); hm.secs = (D.secrets ? D.secrets(hm) : []).map(s => Object.assign({ sec: 1 }, s)); hm.quilts = D.quilts ? D.quilts(hm) : [];
  if (!hm.S.sec) hm.S.sec = {}; if (!hm.S.dr || hm.S.dr.n !== N) hm.S.dr = { n: N }; hm.drw = (D.drawers ? D.drawers(hm) : []).map((d, i) => new Drawer(hm, d, i)); if (D.after) D.after(hm);
}
// 放下手邊的事（被抓到、離開、過了打烊時間）
function hsReset(hm) { const c = hm.cat; if (hm.hs || c.climb) { hm.hs = null; c.climb = null; c.play = null; c.top = false; c.h = 0; } }

// ---------- 爬窗簾 ----------
const CLIMB_UP = CLIMB_L * 1.1 * CF.sc / TU, hsReach = 0.56;   // 爬一圈往上幾格；爪子比腳高多少
const clothTop = (hm, d) => d.top && hm.fur[d.top];
function clothNear(hm) {
  const c = hm.cat; if (c.top || c.jump || c.und || hm.doll || hm.grab || hm.ride || (c.h || 0) > 0.3) return null; const X = c.x / TS, Z = c.y / TS; let b = null, bs = 0.62;
  for (const d of hm.cloths) { if (d.look) continue; const dx = Math.max(0, d.x0 + 0.1 - X, X - d.x1 + 0.1), dz = Z - d.z; if (dz < 0.02 || dz > 0.82) continue; const s = dx + Math.abs(dz - 0.3) * 0.5; if (s < bs) { bs = s; b = d; } } return b;
}
function clothGrab(hm, d) {
  const c = hm.cat, m = Math.min(0.24, (d.x1 - d.x0) / 2 - 0.04), x = clamp(c.x / TS, d.x0 + m, d.x1 - m), h = Math.max(0.03, d.y0 - 0.12); c.box = null; c.pose = null; c.play = null;
  hm.hs = { k: 'climb', d, x, h, ph: 0, t: 0, m, fx: c.x / TS, fz: c.y / TS, fh: c.h || 0, h0: h, in: 0.2 }; c.climb = { ph: 0, go: false, lean: 0 }; c.dir = 'up'; SFX.play('jump'); d.kick(-0.8); clawSfx(hm); hm.stats.climbs = (hm.stats.climbs || 0) + 1;
  if (!hm.tips.climb) { hm.tips.climb = 1; UI.toast('往上推就往上爬，往旁邊推可以橫著爬。爬得夠高，巨人走到旁邊也不會抬頭', 3800); }
}
function clawSfx(hm, q = 1) { for (let i = 0; i < 3; i++) SFX.noise(0.035, { vol: 0.07 * q, freq: 3600 + Math.random() * 1600, delay: i * 0.035 }); SFX.tone(2500 + Math.random() * 500, 0.03, { vol: 0.02 * q, type: 'triangle', delay: 0.05 }); }
function climbTick(hm, dt) {
  if (hm.hs.d.door) for (const n of hm.folk) if (!n.hidden && Math.abs(n.y / TS - hm.hs.d.z) < 0.75 && Math.abs(n.x / TS - hm.hs.x) < 0.8) { clothDrop(hm, 0, 1); return; }   // 有人要走過去：抖下來
  const H = hm.hs, c = hm.cat, d = H.d, V = Input.vector(), lv = Math.max(1, hsLv(hm, 'curtain')), K = c.climb, zc = d.z + 0.15; H.t += dt; c.t += dt; c.moving = c.running = false; c.hop = 0;
  if (H.in > 0) { H.in -= dt; const u = smooth(clamp(1 - H.in / 0.2, 0, 1)); c.x = lerp(H.fx, H.x, u) * TS; c.y = lerp(H.fz, zc, u) * TS; c.h = lerp(H.fh, H.h, u) + Math.sin(u * Math.PI) * 0.08; c.top = true; if (H.in <= 0) { d.kick(0.5); } return; }
  const sp = (lv >= 2 ? 1.7 : 1.05) * (1 + 0.06 * mLv(hm.run, 'curtain')); let vx = V.mag > 0.2 ? V.x : 0, vy = V.mag > 0.2 ? -V.y : 0; if (Math.abs(vx) < Math.abs(vy) * 0.6) vx = 0; if (Math.abs(vy) < Math.abs(vx) * 0.6) vy = 0; const mg = Math.min(1, V.mag * 1.25);
  const T = clothTop(hm, d), hi = d.y1 - hsReach + (T ? 0.04 : -0.06), h1 = clamp(H.h + vy * mg * sp * dt, H.h0, hi), x1 = clamp(H.x + vx * mg * sp * 0.7 * dt, d.x0 + H.m, d.x1 - H.m), go = Math.abs(h1 - H.h) + Math.abs(x1 - H.x) > 0.0004;
  H.ph += (h1 - H.h + Math.abs(x1 - H.x)) / CLIMB_UP; if (go) { const n = Math.floor(H.ph * 2); if (n !== H.pn) { H.pn = n; const q = lv >= 2 ? 0 : 1; if (q) clawSfx(hm); else SFX.noise(0.03, { vol: 0.02, freq: 1200 }); d.kick((n % 2 ? 1 : -1) * 0.35, (n % 2 ? 1 : -1) * 0.5); if (q) hm.noise(c.x, c.y, 1.9 * TS, 'cat'); } }
  K.ph = H.ph; K.go = go; K.lean += ((vx || 0) - K.lean) * Math.min(1, dt * 6); H.h = h1; H.x = x1; c.x = x1 * TS; c.y = zc * TS; c.h = h1; c.top = true; c.dir = 'up';
  if (vy > 0.4 && h1 >= hi - 0.005 && T) { H.up = (H.up || 0) + dt; if (H.up > 0.1) { hsLeave(hm, 0.8); const q = T.plat || T, x = clamp(x1, q.x0 + 0.2, q.x1 - 0.2), z = (q.z0 + q.z1) / 2; hm.hopTo(x, z, T.y1); c.jump.dur = 0.42; if (d.bow) c.jump.bow = d.bow; hm.stats.climbTop = (hm.stats.climbTop || 0) + 1; hsTopTip(hm, T); return; } } else H.up = 0;
  if (vy < -0.3 && h1 <= H.h0 + 0.002) { H.dn = (H.dn || 0) + dt; if (H.dn > 0.12) clothDrop(hm, 0, 1); } else H.dn = 0;
}
function hsLeave(hm, kick = 0.5) { const H = hm.hs, c = hm.cat; if (H && H.d && H.d.kick) H.d.kick(kick); hm.hs = null; c.climb = null; c.play = null; }
// 從窗簾上跳下來：看得到就跳到旁邊的家具上，不然跳到地上
function clothDrop(hm, vx, vy) { const c = hm.cat; hsLeave(hm, 1.1); if (mLv(hm.run, 'curtain') >= 5) c.inv = Math.max(c.inv, 0.9); c.top = true; const s = hm.dropSpot(vx, vy) || hm.dropSpot(0, 1) || hm.dropSpot(-1, 0.4) || hm.dropSpot(1, 0.4); if (s) hm.hopTo(s[0], s[1], s[2]); else { c.top = false; c.h = 0; } }
function hsTopTip(hm, T) { if (T.rail && !hm.tips.rail) { hm.tips.rail = 1; setTimeout(() => { if (homeLive() === hm) UI.toast(T.railTip || '站在窗簾盒上！左右走，看看通到哪裡。往下推就跳下去', 3400); }, 700); } }
// ---------- 躲在窗簾後面 ----------
function veilTick(hm, dt) {
  const H = hm.hs, c = hm.cat, d = H.d, V = Input.vector(); H.t += dt; c.t += dt; c.running = false; H.k2 = Math.min(1, H.k2 + dt * 1.9); const z = d.zb === undefined ? d.z - 0.19 : d.zb, k = H.k2, hem = (a, b, c, e) => smooth(clamp((k - a) / b, 0, 1)) * (1 - smooth(clamp((k - c) / e, 0, 1))); let mv = 0;
  // 鑽進去、鑽出來：頭先頂起窗簾下襬，從底下過去，布再落下來
  if (H.k3 !== undefined) { H.k3 = Math.min(1, H.k3 + dt * 2); const q = H.k3, u = smooth(clamp((q - 0.12) / 0.7, 0, 1)); d.hem = smooth(clamp(q / 0.2, 0, 1)) * (1 - smooth(clamp((q - 0.78) / 0.22, 0, 1))); d.bx = H.x; c.play = null; c.dir = 'down'; c.moving = u > 0.02 && u < 0.98; c.x = lerp(H.x, H.ox, u) * TS; c.y = lerp(z, H.oz, u) * TS; c.h = 0; c.top = false; if (q >= 1) { d.hem = 0; c.moving = false; hsLeave(hm, 0.4); } return; }
  if (k < 1) { d.hem = hem(0, 0.16, 0.74, 0.26); d.bx = H.x; const u = smooth(clamp((k - 0.1) / 0.7, 0, 1)); c.play = null; c.dir = 'up'; c.moving = u < 0.98; c.x = lerp(H.fx, H.x, Math.min(1, u * 1.6)) * TS; c.y = lerp(H.fz, z, u) * TS; c.h = 0; c.top = false; H.mv = 0; return; } d.hem = 0;
  if (H.k2 >= 1) { const x = clamp(H.x + (V.mag > 0.25 && Math.abs(V.x) > 0.5 ? Math.sign(V.x) * 0.5 * dt : 0), d.x0 + 0.16, d.x1 - 0.16); mv = Math.abs(x - H.x) > 0.0005; H.x = x; if (V.mag > 0.4 && V.y > 0.55) { H.out = (H.out || 0) + dt; if (H.out > 0.16) { veilOut(hm); return; } } else H.out = 0; }
  H.mv = mv; c.moving = false; c.x = H.x * TS; c.y = z * TS; c.h = 0; c.top = false; c.dir = 'down'; c.play = { n: 'sit', o: { cam: 0.5, ty: 1.5, tk: -0.2, tb: 0.05, np: 0.95, eo: 1.1 }, psi: Math.PI / 2, k: 1.5 }; if (H.ghost > 0) { H.ghost -= dt; d.kick(Math.sin(H.t * 16) * 0.3); }
}
function veilOut(hm) { const H = hm.hs, c = hm.cat, d = H.d; if (H.k3 !== undefined) return; c.h = 0; c.top = false; let to = [H.fx, H.fz]; for (const [x, z] of [[H.x, d.z + 0.62], [H.x, d.z + 0.5], [H.x, d.z + 0.4]]) if (!c.hits(hm, x * TS, z * TS)) { to = [x, z]; break; } H.k3 = 0; H.ox = to[0]; H.oz = to[1]; SFX.noise(0.16, { vol: 0.05, freq: 900 }); }

// ---------- 雷射筆 ----------
function laserOn(hm) { const d = hm.dogN, c = hm.cat; if (!d || d.hidden || d.mode === 'lead') { SFX.play('nope'); UI.toast('小柴不在這裡', 1500); return; } if (hm.dot) return; hm.laser--; const R = hm.room(d.y / TS), P = []; let x = d.x / TS, z = d.y / TS; for (let i = 0; i < 12; i++) { let b = null, bs = -1; for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, r = 1.1 + Math.random() * 1.5, X = clamp(x + Math.cos(a) * r, 0.7, hm.W - 0.7), Z = clamp(z + Math.sin(a) * r, R.z0 + 0.7, R.z1 - 0.8); if (hm.npcSolid(X * TS, Z * TS) || Math.hypot(X - x, Z - z) < 0.7 || hm.F.some(b => b.y1 > 0.4 && X > b.x0 - 0.25 && X < b.x1 + 0.25 && b.z0 > Z - 0.1 && b.z0 - Z < b.y1 + 0.35)) continue; const s = Math.hypot(X - c.x / TS, Z - c.y / TS) + Math.random(); if (s > bs) { bs = s; b = [X, Z]; } } if (b) { P.push(b); [x, z] = b; } } if (!P.length) return; hm.dot = { x: P[0][0], z: P[0][1], P, i: 0, t: 0, hit: 0 }; SFX.tone(2600, 0.04, { vol: 0.08, type: 'square' }); d.begin(d.dotRun(hm), 'toy'); hm.stats.laser = (hm.stats.laser || 0) + 1; }
function dotTick(hm, dt) { const D = hm.dot; if (!D) return; D.t += dt; const p = D.P[D.i]; if (!p || D.t > 8.5) { hm.dot = null; return; } const d = Math.hypot(p[0] - D.x, p[1] - D.z), st = 3.4 * dt; if (d > st) { D.x += (p[0] - D.x) / d * st; D.z += (p[1] - D.z) / d * st; } else { D.x = p[0]; D.z = p[1]; D.w = (D.w || 0) + dt; if (D.hit > 0.5 || D.w > 1.6) { D.i++; D.w = 0; D.hit = 0; } } }
// 小柴看到棉被在動
function linLump(hm, dt) { const H = hm.hs, d = hm.dogN; if (!H || H.k !== 'quilt' || H.in < 1 || !d || d.hidden || !/nap|track/.test(d.mode) || hm.lumpC > hm.t || hm.room(d.y / TS).id !== 'work') { hm.lumpT = 0; return; } hm.lumpT = Math.max(0, (hm.lumpT || 0) + (H.mv > 0.5 ? dt : -dt * 0.5)); if (hm.lumpT > 1.3) { hm.lumpT = 0; hm.lumpC = hm.t + 12; d.begin(d.pounce(hm), 'pounce'); } }
// ---------- 進階：毯子怪 ----------
function cloakOff(hm) { const K = hm.cloak; if (!K) return; hm.cloak = null; hm.rag = { x: hm.cat.x / TS, z: hm.cat.y / TS, t: 0, a: K.a, img: K.img }; SFX.noise(0.14, { vol: 0.05, freq: 900 }); }
function cloakTick(hm, dt) {
  const K = hm.cloak, c = hm.cat; if (hm.rag) { hm.rag.t += dt; if (hm.rag.t > 1.2) hm.rag = null; } if (!K) return; if (c.jump && K.t > 0.6 || c.und || hm.hs || hm.doll || hm.held || hm.ride) { cloakOff(hm); return; } K.t += dt; if (!c.jump) K.amp = Math.min(1, K.amp + dt * 4); const mv = c.moving && !c.jump ? 1 : 0; K.mv += (mv - K.mv) * Math.min(1, dt * 7); K.ph += dt * (mv ? 13 : 2.2); if (mv) { const V = Input.vector(); K.a = angTurn(K.a, Math.atan2(V.y, V.x), dt * 8); }
}

// ---------- 抽屜 ----------
const DRAWER_GAG = {
  bags: ['一百多個塑膠袋，全部折成三角形。', 1], coupons: ['過期七年的百貨公司折價券……', 1], socks: ['一抽屜的襪子，沒有一雙是成對的。', 1], cables: ['一整抽屜的充電線，沒有一條是對的。', 1], noodle: ['泡麵的調味包，存了三十幾包。', 1],
  moth: ['樟腦丸！哈……哈啾！', 0], lottery: ['一疊樂透彩券，全部沒中。', 1], clothes: ['摺得整整齊齊的衣服，有太陽的味道。', 0], tools: ['螺絲、釘子、一把沒電的手電筒。', 1],
};
class Drawer {
  constructor(hm, d, i) {
    Object.assign(this, { L: 0.34, open: 0, want: 0, v: 0, art: 'clothes', col: '#b57c58', fill: 0.09, i }, d); this.fx = d.fx === undefined ? d.x : d.fx; this.fz = d.fz === undefined ? d.z + 1.0 : d.fz;
    const R = rng(((hm.run.nightIdx || 1) * 7919 + i * 131 + hm.D.id.charCodeAt(0) * 17) >>> 0); R(); R(); const q = R(), full = mLv(hm.run, 'drawer') >= 3; this.loot = d.key && hm.S.keys && !hm.S.keys[d.key] && hm.S.sec[d.sec] ? { k: 'key' } : d.sec ? { k: 'sec', s: hm.secs.find(s => s.id === d.sec) } : d.gift ? { k: 'gift' } : q < 0.55 || full ? { k: 'can', n: 1 + Math.floor(R() * 2.6) } : { k: 'gag', g: d.art }; this.seen = !!hm.S.dr[d.id] && !(d.key && hm.S.keys && !hm.S.keys[d.key]);
    this.b = { id: 'dr_' + d.id, name: '抽屜', soft: 1, nodraw: 1, x0: d.x - d.hw, x1: d.x + d.hw, z0: d.z, z1: d.z + this.L, y0: d.y - d.hh, y1: d.y + d.hh - 0.005, top: 0, vis: [], legs: [], px: 0, pz: 0 }; this.fl = d.y - d.hh + this.fill; hm.F.push(this.b); hm.fur[this.b.id] = this.b;   // fl：抽屜底（躲進去的時候）；y1：抽屜的邊（踩著當樓梯的時候）
  }
  tick(hm, dt) {
    const k0 = this.open; if (this.want !== this.open) { this.v = Math.min(1, this.v + dt * 7); this.open = this.want > this.open ? Math.min(this.want, this.open + dt * (this.sp || 2.6) * (0.3 + 0.7 * this.v)) : Math.max(this.want, this.open - dt * 2.8 * (0.3 + 0.7 * this.v)); if (this.open === this.want) { this.v = 0; this.sp = 0; SFX.tone(this.want ? 190 : 150, 0.06, { vol: this.hush ? 0.03 : 0.1, type: 'triangle', to: 90 }); } } else this.v = 0;
    const b = this.b; b.top = this.open > 0.9 ? 1 : 0; b.z1 = this.z + this.L * this.open; b.zc = b.z1 - 0.1; b.plat = b.top ? { x0: b.x0, x1: b.x1, z0: this.z + 0.1, z1: b.z1 - 0.04 } : undefined; b.block = this.open > 0.25 && b.y0 < HM_UP; const c = hm.cat, X = c.x / TS, Z = c.y / TS; if (b.block && !c.top && !c.jump && !hm.hs && this.open > k0 && X > b.x0 - 0.3 && X < b.x1 + 0.3 && Z > this.z - 0.1 && Z < b.z1 + 0.34) c.y = (b.z1 + 0.35) * TS;   // 抽屜滑出來：把站在前面的貓往後推
    if (c.top && !hm.hs && !hm.tr && !c.jump && Math.abs((c.h || 0) - b.y1) < 0.05 && X > b.x0 - 0.05 && X < b.x1 + 0.05 && Z > this.z && Z < this.z + this.L + 0.1 && this.open < 0.85 && this.want === 0) { c.top = false; hm.hopTo(clamp(X, 0.4, hm.W - 0.4), this.z + this.L + 0.5, 0); }   // 站在上面的時候被關起來：跳下來
  }
  set(hm, k, o = {}) { if (this.want === k) return; this.want = k; this.hush = o.quiet; SFX.noise(0.2, { vol: o.quiet ? 0.025 : 0.09, freq: 420 }); SFX.noise(0.12, { vol: o.quiet ? 0.015 : 0.05, freq: 900, delay: 0.05 }); if (k) this.own = o.own || 0; }
}
// 同一排疊在一起的抽屜：一個一個輪流開
function drawerPick(hm) {
  const c = hm.cat, X = c.x / TS, Z = c.y / TS, h = c.h || 0, lv = hsLv(hm, 'drawer'), G = new Map(); for (const d of hm.drw) { if (d.open > 0.05 && d.open < 0.95) continue; const dx = Math.max(0, Math.abs(X - d.x) - d.hw * 0.55), dz = Z - d.z - (d.open > 0.5 ? d.L : 0), dy = d.y - h; if (dx > 0.34 || dz < -0.05 || dz > 0.82 || dy > 0.98 || dy < -0.1) continue; const s = dx * 1.6 + Math.abs(dz - 0.35); let q = null;
    if (!d.seen && d.open > 0.5) q = { a: 'peek', w: 0 }; else if (lv && !d.seen && d.open < 0.1) q = { a: 'pull', w: 1 }; else if (lv && d.big && d.seen) q = lv >= 2 ? { a: 'nest', w: 2 } : d.open < 0.1 ? { a: 'pull', w: 3 } : null; else if (lv && d.open < 0.1) q = { a: 'pull', w: 4 }; if (!q) continue; q.d = d; q.s = s; const g = d.g || d.id, b = G.get(g); if (!b || q.w < b.w || (q.w === b.w && d.y > b.d.y)) G.set(g, q); }
  let b = null; for (const q of G.values()) if (!b || q.s < b.s) b = q; return b;
}
function drawerPull(hm, d) {
  const c = hm.cat, lv = hsLv(hm, 'drawer'), h = c.h || 0, q = lv >= 2; hm.hs = { k: 'pull', d, t: 0, fx: c.x / TS, fz: c.y / TS, x: clamp(c.x / TS, d.x - Math.min(0.16, d.hw * 0.5), d.x + Math.min(0.16, d.hw * 0.5)), h, top: c.top }; c.box = null; c.pose = null; c.dir = 'up'; clawSfx(hm, q ? 0.4 : 1);
}
function pullTick(hm, dt) {
  const H = hm.hs, c = hm.cat, d = H.d, lv = hsLv(hm, 'drawer'), hi = d.y - H.h > 0.36, t0 = 0.24; H.t += dt; c.t += dt; c.moving = c.running = false; const u = smooth(clamp(H.t / t0, 0, 1)); if (H.t > t0 && !H.go) { H.go = 1; d.set(hm, 1, { quiet: lv >= 2 }); d.sp = 2.6 * (1 + 0.08 * mLv(hm.run, 'drawer')); if (hasBr(hm.run, 'drawer', 'B')) hm.drw.filter(q => q.furn === d.furn && q !== d && q.open < 0.1).forEach((q, i) => setTimeout(() => { if (homeLive() === hm) q.set(hm, 1, { quiet: 1 }); }, 220 + i * 170)); if (lv < 2) hm.noise(c.x, c.y, 3.4 * TS, 'cat'); hm.stats.drawers = (hm.stats.drawers || 0) + 1; }
  const z1 = d.z + lerp(0.27, 0.352, smooth(clamp((H.t - 0.64) / 0.2, 0, 1))) + d.L * d.open; c.x = lerp(H.fx, H.x, u) * TS; const zz = lerp(H.fz, z1, u); c.y = (H.top ? Math.min(zz, Math.max(H.fz, d.z + 0.3)) : zz) * TS; const ay = clamp((d.y - H.h) / 0.0189, 4, 27); c.play = hi ? { n: 'rear', k: 1.9, psi: -1.2, o: { ay: ay - 4, by: ay - 6, cy: 21.6 + (ay - 24) * 0.25 } } : { n: 'reach', k: 1.9, psi: -1.2, o: { ay: ay * 0.8, cam: 0, cy: 12.6, np: 0.45 } };
  if (H.t > 0.85) { hsLeave(hm); if (H.top) c.top = true; else for (let i = 0; i < 14 && c.hits(hm, c.x, c.y); i++) c.y += 0.4; drawerLoot(hm, d); }   // 放手之後退一步，不要卡在拉出來的抽屜上
}
// 抽屜裡面有什麼
function drawerLoot(hm, d) {
  if (d.seen) return; d.seen = 1; hm.S.dr[d.id] = 1; const L = d.loot, run = hm.run, x = d.x * TS, y = (d.z + d.L) * TS, up = d.y + 0.35; if (!hm.tips.drawer && hsLv(hm, 'drawer')) { hm.tips.drawer = 1; setTimeout(() => { if (homeLive() === hm && !hm.card) UI.toast('開著的抽屜可以踩上去；巨人經過看到，會走過來把它關好', 3400); }, 2600); }
  if (d.key && hm.S.keys && !hm.S.keys[d.key]) { mnKey(hm, d.key, d.x, d.z + d.L, up + 0.2); if (L.k === 'key') return; }
  if (L.k === 'sec') { if (!hm.S.sec[L.s.id]) { openSecret(hm, L.s); return; } UI.toast(L.s.again || '抽屜裡還是那樣，沒有變。', 2200); SFX.play('chime'); return; }
  if (L.k === 'gift') { drawerGift(hm, d); return; }
  if (L.k === 'can') { const n = (L.n + (mLv(run, 'drawer') >= 5 ? 1 : 0)) * (hasBr(run, 'drawer', 'A') ? 2 : 1); run.cans += n; SFX.play('pick'); hm.fx.text(x, y, `罐罐 +${n}`, '#ffe08a', 1.4, up); return; }
  const g = DRAWER_GAG[L.g] || DRAWER_GAG.clothes; if (g[1]) run.cans += g[1]; UI.toast(g[0] + (g[1] ? '　罐罐 +1' : ''), 2600); SFX.play('chime'); if (L.g === 'moth') { const c = hm.cat; hm.pawT = 0.7; c.play = { n: 'sit', k: 2, o: { mo: 1.2, eo: 0.02, np: 0.6, hp: -0.3 } }; setTimeout(() => { if (homeLive() !== hm) return; SFX.noise(0.12, { vol: 0.2, freq: 1800 }); CATV.say('mew', { vol: 0.6 }); hm.fx.text(c.x, c.y - 10, '哈啾！', '#e8f4ff', 1.2, 0.7); hm.noise(c.x, c.y, 4 * TS, 'cat'); }, 260); }
}
// 躲進大抽屜：自己拉上，留一條縫偷看
function drawerNest(hm, d) { const c = hm.cat, X = clamp(c.x / TS, d.x - d.hw + 0.28, d.x + d.hw - 0.28); d.set(hm, 1, { quiet: 1 }); hm.hs = { k: 'nest', d, t: 0, x: d.hw < 0.3 ? d.x : X, in: 0, fx: c.x / TS, fz: c.y / TS }; c.box = null; c.pose = null; hm.stats.nests = (hm.stats.nests || 0) + 1; }
function nestTick(hm, dt) {
  const H = hm.hs, c = hm.cat, d = H.d, V = Input.vector(), zi = d.z + d.L * 0.52; H.t += dt; c.t += dt; c.moving = c.running = false; c.dir = 'down';
  if (!H.sat) { if (d.open > 0.8) { H.sat = 1; H.st = H.t; hm.hopTo(H.x, zi, d.fl); c.jump.dur = 0.3; } else c.play = null; return; } const s = H.t - H.st; c.top = true; c.h = d.fl; c.x = H.x * TS; c.y = (d.z + d.L * d.open * 0.52) * TS; const dk = !H.out && s > 0.16; c.play = { n: dk ? 'sleep' : 'crouch', k: dk ? 2.4 : 1.6, psi: Math.PI / 2 - 0.25, o: dk ? { eo: 1.05, cam: 0.6, np: 0.1, hp: 0 } : { cam: 0.7, np: 0.55, eo: 1.1 } }; H.gone = d.open < 0.66;   // 先縮起來，抽屜才關得上
  if (H.out) { if (d.open > 0.82) { hsLeave(hm); const p = c.hits; c.top = false; let z = d.z + d.L + 0.44; for (let i = 0; i < 6 && p.call(c, hm, H.x * TS, z * TS); i++) z += 0.1; hm.hopTo(H.x, z, 0); } return; }
  if (s > 0.44 && !H.shut && d.want !== 0.16) { d.set(hm, 0.16, { quiet: 1 }); if (!hm.tips.nest) { hm.tips.nest = 1; UI.toast('躲在抽屜裡，留一條縫偷看。推搖桿就跳出來', 3000); } }
  if (H.shut) { H.dark = Math.min(1, (H.dark || 0) + dt * 3); if (V.mag > 0.35) { H.push = (H.push || 0) + dt; if (Math.random() < dt * 7) SFX.tone(110 + Math.random() * 40, 0.05, { vol: 0.1, type: 'triangle' }); if (H.push > 1.0) { H.shut = 0; H.out = 1; d.sp = 5; d.set(hm, 1); SFX.play('knock'); hm.fx.text(H.x * TS, (d.z + 0.3) * TS, '砰！', '#ffd25a', 0.9, d.y + 0.3); hm.noise(c.x, c.y, 4.4 * TS, 'cat'); } } return; }
  if (s > 0.6 && V.mag > 0.42) { H.push = (H.push || 0) + dt; if (H.push > 0.14) { H.out = 1; d.set(hm, 1, { quiet: 1 }); } } else H.push = 0;
}
// 住在裡面的人看到抽屜開著：走過去關
HomeFolk.prototype.shutDrawer = function* (hm, d) {
  this.setEmote('q', 1.0); SFX.play('q'); this.talk(pick(['咦？抽屜怎麼開著？', '我剛剛沒關好嗎？', '奇怪，抽屜自己跑出來了？']), 1.9); yield* this.go(d.fx, d.fz, 1.1); yield* this.turn(Math.atan2(d.z - d.fz, d.x - d.fx)); const L = hasBr(hm.run, 'drawer', 'B') ? hm.drw.filter(q => q.furn === d.furn && q.open > 0.5 && !q.own) : [d]; if (!L.includes(d)) L.push(d); const r0 = this.range, h0 = this.half;
  for (const q of L) { yield* this.wait(1.05, () => { this.feel('doubt', 'chin'); this.half = 0.32; this.range = 1.2 * TS; }); if (q.open > 0.02) { this.feel('neutral', 'give', 0.4); q.set(hm, 0); const H = hm.hs; if (H && H.k === 'nest' && H.d === q && !H.out) { H.shut = 1; H.push = 0; UI.toast('被關進抽屜裡了！一直推搖桿，把它頂開', 3200); vibrate([40, 40, 60]); } } yield* this.wait(0.55, () => this.feel('neutral', 'give')); }
  this.range = r0; this.half = h0; this.hsBusy = null; hm.stats.shut = (hm.stats.shut || 0) + 1; yield* this.wait(0.5, () => this.feel('neutral', 'idle'));
};
function drawerWatch(hm, dt) {
  hm.dwT = (hm.dwT || 0) - dt; if (hm.dwT > 0) return; hm.dwT = 0.3; const H = hm.hs;
  for (const d of hm.drw) { const inn = H && H.k === 'nest' && H.d === d && H.sat && !H.out, on = d.open > 0.5 || (inn && d.open > 0.1); if (!on || (d.own && !inn) || d.busy > hm.t) continue; for (const n of hm.folk) { if (n.hidden || n.blind || n.state !== 'live' || n.sitK > 0.05 || n.hsBusy || n.peek || (hm.held && hm.held.n === n) || n.noShut) continue; const [ex, eh, ez] = n.eye3(), dx = d.x - ex, dz = d.z + 0.25 - ez, l = Math.hypot(dx, dz); if (l > (inn ? 2.4 : 4.6) || angDiff(Math.atan2(dz, dx), n.ang) > n.half + 0.25 || !hm.see3(ex, eh, ez, d.x, d.y + 0.05, d.z + 0.3)) continue; if (inn && Math.random() < 0.45) { d.busy = hm.t + 6; continue; }
    d.busy = hm.t + 12; n.hsBusy = d; n.path = []; n.script = (function* () { yield* n.shutDrawer(hm, d); })(); n.script.next(); break; } }
}
// 抽屜裡的寶貝：在別人家用得到
const DRAWER_GIFTS = {
  scent: { name: '香水小樣', use: '噴了一下……好香！今晚小柴聞不出你是貓', f: hm => { hm.run.scent = hm.run.nightIdx || 0; } },
  laser: { name: '雷射筆', use: '是雷射筆！按「雷射」，小柴會去追那個紅點（今晚三次）', f: hm => { hm.laser = 3; } },
  specs: { name: '老花眼鏡', use: '把老花眼鏡藏起來了。今晚阿伯看得比較近', f: hm => { hm.run.noSpecs = hm.run.nightIdx || 0; const B = hm.sc && hm.sc.bo; if (B && !B.specsOff) { B.specsOff = 1; B.range *= 0.6; } } },
};
function drawerGift(hm, d) { const g = DRAWER_GIFTS[d.gift]; if (!g) return; g.f(hm); SFX.play('chime'); SFX.play('pick'); hm.fx.text(d.x * TS, (d.z + d.L) * TS, g.name, '#ffe2a8', 1.6, d.y + 0.4); UI.toast(g.use, 3600); hm.stats.gifts = (hm.stats.gifts || 0) + 1; hm.S['g_' + d.gift] = 1; }
// 用到的時候才把道具拿出來
function hsGearUse(hm, c) { const k = hm.hs && hm.hs.k; if (k === 'climb' || k === 'veil' || (c.top && (c.h || 0) > 1.9 && hsLv(hm, 'curtain'))) propOut(c, 'grip', 0.7); if (k === 'pull' || k === 'nest') propOut(c, 'mono', 1.6); if (k === 'quilt' || hm.cloak) propOut(c, 'ncap', 2.4); }
const giftOn = (run, k) => run && run[k] !== undefined && run[k] === (run.nightIdx || 0);
// ---------- 棉被 ----------
// 棉被：x0…z1 範圍、h 床面、doors 從哪裡鑽（x, z, 往裡面的方向）、body 睡著的人在哪、feet 腳在哪、mem 藏東西的地方
const quiltOn = (hm, q) => !!(q.who && q.who(hm));   // 有沒有人睡在裡面
function quiltNear(hm) {
  const c = hm.cat; if (!c.top || c.jump || hm.doll) return null; const X = c.x / TS, Z = c.y / TS; for (const q of hm.quilts) { if (Math.abs((c.h || 0) - q.h) > 0.2) continue; const dx = Math.max(0, q.x0 - X, X - q.x1), dz = Math.max(0, q.z0 - Z, Z - q.z1); if (Math.hypot(dx, dz) > 0.42) continue; let b = null, bd = 1.5; for (const e of q.doors) { if (e.free && !e.free(hm)) continue; const d = Math.hypot(e.x - X, e.z - Z); if (d < bd) { bd = d; b = e; } } if (b) return { q, e: b }; } return null;
}
function quiltIn(hm, q, e) { const c = hm.cat; c.box = null; c.pose = null; hm.hs = { k: 'quilt', q, e, t: 0, in: 0, x: e.x, z: e.z, fx: c.x / TS, fz: c.y / TS, a: Math.atan2(e.dz, e.dx), mv: 0, amp: 0 }; SFX.noise(0.22, { vol: 0.07, freq: 700 }); SFX.noise(0.16, { vol: 0.05, freq: 1300, delay: 0.1 }); hm.stats.quilts = (hm.stats.quilts || 0) + 1; if (!hm.tips.quilt) { hm.tips.quilt = 1; UI.toast('棉被裡暖暖的。推搖桿到處走，有人看的時候就不要動', 3400); } }
function quiltFree(hm, q, x, z) { if (x < q.x0 + 0.3 || x > q.x1 - 0.26 || z < q.z0 + 0.25 || z > q.z1 - 0.24) return false; if (quiltOn(hm, q)) { const b = q.body; if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) return false; } return true; }
function quiltTick(hm, dt) {
  const H = hm.hs, c = hm.cat, q = H.q, V = Input.vector(), lv = hsLv(hm, 'quilt'); H.t += dt; c.t += dt; c.running = false; c.moving = false; c.top = true; c.h = q.h;
  if (H.in < 1) {   // 鑽進去：先走到棉被邊，頭先進去
    H.in = Math.min(1, H.in + dt / 0.62); const u = clamp(H.in / 0.42, 0, 1), v = smooth(clamp((H.in - 0.36) / 0.64, 0, 1)), e = H.e, x = lerp(H.fx, e.x, smooth(u)), z = lerp(H.fz, e.z, smooth(u)); H.x = e.x + e.dx * 0.42 * v; H.z = e.z + e.dz * 0.42 * v; c.x = (v > 0 ? H.x - e.dx * 0.2 : x) * TS; c.y = (v > 0 ? H.z - e.dz * 0.2 : z) * TS; H.amp = v; H.gone = v > 0.3; c.play = { n: 'crouch', k: 2, psi: H.a * -1 === 0 ? 0 : undefined, o: { np: 0.1, hp: -0.2, cam: 0 } }; c.dir = Math.abs(e.dx) > 0.5 ? (e.dx > 0 ? 'right' : 'left') : e.dz > 0 ? 'down' : 'up'; if (H.in >= 1 && !quiltFree(hm, q, H.x, H.z)) { const f = quiltSpot(hm, q, H.x, H.z); H.x = f[0]; H.z = f[1]; } return;
  }
  H.gone = true; H.amp = 1; const sp = (lv >= 2 ? 1.75 : 1.15) * (1 + 0.06 * mLv(hm.run, 'quilt')), go = V.mag > 0.22, vx = go ? V.x : 0, vz = go ? V.y : 0, k = Math.min(1, V.mag * 1.2) * sp * dt; let mv = false;
  if (H.curl) { if (go && V.mag > 0.4) { H.curl = 0; } else { quiltCurl(hm, H, dt); c.x = H.x * TS; c.y = H.z * TS; H.mv += (0 - H.mv) * Math.min(1, dt * 8); return; } }
  if (go) { const nx = H.x + vx * k, nz = H.z + vz * k; if (quiltFree(hm, q, nx, H.z)) { mv = mv || Math.abs(nx - H.x) > 1e-4; H.x = nx; } if (quiltFree(hm, q, H.x, nz)) { mv = mv || Math.abs(nz - H.z) > 1e-4; H.z = nz; } H.a = angTurn(H.a, Math.atan2(vz, vx), dt * 7); }
  H.mv += ((mv ? 1 : 0) - H.mv) * Math.min(1, dt * 8); H.ph = (H.ph || 0) + dt * (mv ? 13 : 2.2); if (mv && Math.floor(H.ph / 3.14) !== H.pn) { H.pn = Math.floor(H.ph / 3.14); SFX.noise(0.06, { vol: 0.018, freq: 800 }); }
  // 一直往人身上擠：他會癢
  if (go && quiltOn(hm, q)) { const b = q.body, nx = H.x + vx * 0.12, nz = H.z + vz * 0.12; if (nx > b[0] && nx < b[2] && nz > b[1] && nz < b[3]) { H.tk = (H.tk || 0) + dt; if (H.tk > 0.9 && !H.tkS && !(hm.deep > 0)) { H.tkS = 1; hsSleeper(hm).talk('嗯……好癢……', 1.4); } if (H.tk > 2.2 && !(hm.deep > 0)) { H.tk = 0; H.tkS = 0; hsSleeper(hm).wakeUp = [H.x * TS, H.z * TS]; } } else H.tk = Math.max(0, (H.tk || 0) - dt); }
  // 往棉被外面推：從最近的邊鑽出去
  if (go && V.mag > 0.4 && !mv) { H.out = (H.out || 0) + dt; if (H.out > 0.24) { quiltOut(hm, vx, vz); return; } } else H.out = 0; c.x = H.x * TS; c.y = H.z * TS; c.dir = Math.abs(Math.cos(H.a)) > 0.6 ? (Math.cos(H.a) > 0 ? 'right' : 'left') : Math.sin(H.a) > 0 ? 'down' : 'up';
}
const quiltSpot = (hm, q, x, z) => { for (let r = 0; r < 1.6; r += 0.08) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (quiltFree(hm, q, X, Z)) return [X, Z]; } return [x, z]; };
function quiltOut(hm, vx, vz) {
  const H = hm.hs, c = hm.cat, q = H.q; c.top = true; c.h = q.h; c.x = H.x * TS; c.y = H.z * TS; const old = [c.x, c.y], l = Math.hypot(vx, vz) || 1; vx /= l; vz /= l; let to = null; for (let r = 0.3; r < 1.4 && !to; r += 0.08) { const x = H.x + vx * r, z = H.z + vz * r; if (x > q.x0 - 0.05 && x < q.x1 + 0.05 && z > q.z0 - 0.05 && z < q.z1 + 0.05) continue; if (hm.platAt(x, z, q.h, 0) && !hm.onTop(x, z, q.h, 0.2)) to = [x, z, q.h]; else { c.top = false; if (!c.hits(hm, x * TS, z * TS)) to = [x, z, 0]; c.top = true; } } if (!to) { const s = hm.dropSpot(vx, vz) || hm.dropSpot(0, 1); if (s) to = s; } if (!to) { H.out = -0.6; return; }
  hsLeave(hm); SFX.noise(0.18, { vol: 0.06, freq: 900 }); hm.hopTo(to[0], to[1], to[2]); void old;
}
// 窩在腳邊打呼嚕：他睡得更熟
function quiltCurl(hm, H, dt) {
  const zz = hsSleeper(hm).blind; H.cT = (H.cT || 0) + dt; if (!H.slept) { if (zz) hm.deep = Math.max(hm.deep || 0, 0.3); else H.cT = Math.min(H.cT, 2.1); }   // 窩著的時候他不會醒；剛好翻身睜開眼睛，就等他再睡著
  if (H.cT > 0.4) CATV.hum(0.4); if (H.cT > 0.8 && Math.random() < dt * 1.1) hm.fx.hearts(H.x * TS, H.z * TS - 6, 1); if (H.cT > 2.3 && !H.slept && zz) { H.slept = 1; hm.deep = quiltDeep(hm); const n = hsSleeper(hm), run = hm.run; n.wakeUp = null; hm.stats.cuddle = (hm.stats.cuddle || 0) + 1; hm.S.cud = (hm.S.cud || 0) + 1; SFX.play('heart'); if (hasBr(run, 'quilt', 'A')) run.cans += 3; UI.toast(`${heOf(n.key)}睡得好熟……${Math.round(hm.deep)} 秒裡怎麼吵都不會醒${hasBr(run, 'quilt', 'A') ? '　罐罐 +3' : ''}`, 3400); }
}
const quiltDeep = hm => (hasBr(hm.run, 'quilt', 'A') ? 90 : 45) * (mLv(hm.run, 'quilt') >= 5 ? 2 : 1);

// ---------- 藏起來的東西（新的回憶）----------
function openSecret(hm, s) { const first = !hm.S.sec[s.id]; hm.S.sec[s.id] = 1; hm.card = { m: s, t: 0, first, sec: 1 }; Input.release(); UI.setAction(null); UI.setSkills([]); SFX.play('chime'); Input.game = type => { if (type === 'down' || type === 'tap' || type === 'key' || type === 'press') hm.closeCard(); return true; }; }
function secretDone(hm) { hm.run.cans += 5; SFX.play('heart'); const n = hm.secs.filter(q => hm.S.sec[q.id]).length; UI.toast(`找到${hm.D.who}藏起來的東西 ${n}/${hm.secs.length}　罐罐 +5`, 3000); addBond(hm.run, hm.D.owner, 1); }

// ---------- 最高的那盆花 ----------
function hsTook(hm, f) { const up = (hm.cat.h || 0) > 1.9; hm.S.topN = (hm.S.topN || 0) + 1; hm.stats.tops = (hm.stats.tops || 0) + 1; if (hm.S.topN === 1) setTimeout(() => { if (homeLive() === hm && !hm.card) UI.toast(up ? `拿到了！${hm.D.who}家最高的那盆${FLOWERS[f.t].name}` : `等到了！是${hm.D.who}家的${FLOWERS[f.t].name}`, 3200); }, 900); }
// 沒學爬窗簾的人：讓那盆花自己掉下來。K：[時間, x, 高度, z]；掉到地上會碎，花瓣也掉幾片，還很大聲
function hsKnockTop(hm, K, say) { const f = hm.flowers.find(f => f.id === 'top'); if (!f || !f.avail || hm.fallF) return; hm.fallF = { f, K, t: 0, say }; SFX.noise(0.3, { vol: 0.08, freq: 500 }); }
function hsFallTick(hm, dt) {
  const Q = hm.fallF; if (!Q || Q.done) { if (Q && Q.f.avail && Q.f.h < 0.05 && !Q.pick) { const n = hm.folk.find(n => !n.hidden && n.state !== 'alert' && /look|investigate|search/.test(n.state) && Math.hypot(n.x / TS - Q.f.x, n.y / TS - Q.f.z) < 1.5); Q.near = n ? (Q.near || 0) + dt : 0; if (Q.near > 1.3 && hm.D.saveTop) { Q.pick = 1; hm.D.saveTop(hm, n, Q.f); } } return; } const f = Q.f, K = Q.K; Q.t += dt / 0.95; const u = Math.min(1, Q.t); f.on = 'air'; for (let i = 0; i < K.length - 1; i++) if (u <= K[i + 1][0]) { const q = (u - K[i][0]) / (K[i + 1][0] - K[i][0]), a = K[i], b = K[i + 1]; f.x = lerp(a[1], b[1], i ? Math.min(1, q * 1.8) : smooth(q)); f.h = lerp(a[2], b[2], i ? q * q : q); f.z = lerp(a[3], b[3], i ? Math.min(1, q * 1.8) : smooth(q)); break; }
  if (u >= 1 && !hm.cat.jump && !hm.hs && (hm.cat.h || 0) < 0.3 && Math.hypot(hm.cat.x / TS - f.x, hm.cat.y / TS - f.z) < 0.6 && hm.cat.carry.length < hm.capacity()) { Q.done = 1; f.on = undefined; f.h = 0; f.avail = false; f.vase = 'none'; hm.cat.carry.push({ t: f.t, fresh: f.fresh || 1.35, pot: f }); hm.got++; SFX.play('pick'); SFX.play('heart'); hm.fx.text(f.x * TS, f.z * TS - 10, '接住了！', '#ffe2a8', 1.5, 0.8); hm.stats.catches = (hm.stats.catches || 0) + 1; hm.D.onTake(hm, f); return; }
  if (u >= 1) { Q.done = 1; f.on = undefined; f.h = 0; f.x = K[K.length - 1][1]; f.z = K[K.length - 1][3]; f.fresh = 0.75; f.vase = 'broken'; const sb = hm.folk[0] ? hsSleeper(hm).standBy(hm, f.x, f.z) : [f.x, f.z + 0.8]; f.sx = sb[0]; f.sz = sb[1]; const x = f.x * TS, y = f.z * TS; SFX.noise(0.24, { vol: 0.34, freq: 3200 }); SFX.tone(180, 0.2, { vol: 0.16, type: 'triangle', to: 90 }); hm.fx.text(x, y - 8, '匡啷！！', '#ffd25a'); vibrate([40, 30, 60]); hm.stats.knocks = (hm.stats.knocks || 0) + 1; for (let i = 0; i < 4; i++) hm.puff.push({ x: f.x + rnd(-0.3, 0.3), z: f.z + rnd(-0.1, 0.25), y: 0.4 + Math.random() * 0.4, t: 0, col: FLOWERS[f.t].color }); hm.lastPush = null; hm.noise(x, y, 11 * TS, 'obj'); const n = hm.folk.find(n => !n.hidden && !n.blind); if (n && Q.say) n.talk(Q.say, 1.8); UI.toast('掉下來了！聲音好大……快叼走！', 2600); }
}
// 他走過來，把掉在地上的花撿起來，換個地方放
function hsSave(hm, n, f, to, say) { if (!f.avail) return; f.avail = false; n.path = []; n.moving = false; n.state = 'live'; n.script = (function* () { n.talk(say, 2.4); yield* n.wait(1.5, () => n.feel('worry', 'kneel')); yield* n.go(to.sx, to.sz, 1.1); yield* n.turn(Math.atan2(to.z - to.sz, to.x - to.sx)); yield* n.wait(0.5, () => n.feel('calm', 'give')); Object.assign(f, to, { avail: true, fresh: 0.9 }); yield* n.wait(1.0, () => n.feel('calm', 'idle')); })(); n.script.next(); }
// 第一次看到最高的花、第一次靠近窗簾：提示還有別的辦法
function hsHints(hm, dt) {
  if (hm.sc.mode !== 'zone' || hm.card || hm.hs || hm.t < 5) return; hm.hintT = (hm.hintT || 0) - dt; if (hm.hintT > 0) return; hm.hintT = 0.5; const c = hm.cat, F = hm.run.flags, X = c.x / TS, Z = c.y / TS, f = hm.flowers.find(f => f.id === 'top'), say = (k, s) => { F[k] = 1; hm.hintT = 9; UI.toast(s, 4600); };
  if (f && f.avail && f.h > 1.9 && !F['ht_' + hm.D.id] && hm.room(Z) === hm.room(f.z) && Math.hypot(X - f.x, Z - f.z) < 4.2) { say('ht_' + hm.D.id, hsLv(hm, 'curtain') ? hm.D.topTip[0] : hm.D.topTip[1]); return; }
  if (!hsLv(hm, 'curtain') && !F.hcloth && clothNear(hm) && !clothNear(hm).door) { say('hcloth', '這塊布看起來很好爬……爪子再利一點就好了。老貓攤有教「爬窗簾」'); return; }
  if (!hsLv(hm, 'drawer') && !F.hdraw) for (const d of hm.drw) if (d.open < 0.1 && Math.abs(X - d.x) < 0.5 && Math.abs(Z - d.z - 0.4) < 0.45 && !c.top) { say('hdraw', '抽屜關得好緊。老貓攤有教「開抽屜」，不然就等他們自己打開'); return; }
  if (!hsLv(hm, 'quilt') && !F.hquilt && c.top) for (const q of hm.quilts) if (Math.abs((c.h || 0) - q.h) < 0.2 && X > q.x0 - 0.2 && X < q.x1 + 0.2 && Z > q.z0 - 0.2 && Z < q.z1 + 0.2) { say('hquilt', '棉被底下好像有東西……老貓攤有教「鑽棉被」'); return; }
}
// 沒學鑽棉被的人：等他翻身兩次，棉被裡的東西會自己滑出來
const qmWant = (hm, q) => !!q.mem && (q.mem.want ? q.mem.want(hm) : !hm.S.sec[q.mem.id]);   // 棉被裡的東西還在不在
function hsTurned(hm) { hm.turnN = (hm.turnN || 0) + 1; if (hm.turnN >= 2) hsQuiltFall(hm); }
function hsQuiltFall(hm) { const q = hm.quilts[0], p = q && q.drop, s = p && hm.secs.find(s => s.id === q.mem.id); if (!s || hm.qdrop || !qmWant(hm, q)) return; hm.qdrop = { s, x: p.x, z: p.z, h: p.h || 0, h0: q.h, art: p.art, t: 0 }; SFX.noise(0.12, { vol: 0.05, freq: 800 }); if (hm.room(hm.cat.y / TS) === hm.room(p.z) && !hm.hs) UI.toast(p.say || '棉被裡有東西滑出來了……', 2800); }
// ---------- 接到家的引擎 ----------
function hsTick(hm, dt) { const c = hm.cat; if (c.jump) { c.move(dt, hm, true); return; } const k = hm.hs.k; if (k === 'climb') climbTick(hm, dt); else if (k === 'veil') veilTick(hm, dt); else if (k === 'pull') pullTick(hm, dt); else if (k === 'nest') nestTick(hm, dt); else if (k === 'quilt') quiltTick(hm, dt); else if (k === 'lap') lapTick(hm, dt); }
// 沒有棉被的時候（阿伯在藤椅上打盹）：窩在他腳邊
function lapTick(hm, dt) {
  const H = hm.hs, c = hm.cat, V = Input.vector(), l = H.l; H.t += dt; c.t += dt; c.moving = c.running = false; c.top = true; c.h = l.h; c.x = l.x * TS; c.y = l.z * TS; c.play = { n: 'sleep', k: 2.2, psi: l.psi, o: { breathe: 1 } }; quiltCurl(hm, H, dt);
  if (V.mag > 0.42) { H.out = (H.out || 0) + dt; if (H.out > 0.14) { hsLeave(hm); const s = hm.dropSpot(V.x, V.y) || hm.dropSpot(1, 0) || hm.dropSpot(0, 1); if (s) hm.hopTo(s[0], s[1], s[2]); } } else H.out = 0;
}
// 每一格都要算的（不管花喵在做什麼）
function hsWorld(hm, dt) { for (const d of hm.cloths) d.feel(hm, dt); for (const d of hm.drw) d.tick(hm, dt); drawerWatch(hm, dt); cloakTick(hm, dt); hsFallTick(hm, dt); dotTick(hm, dt); if (hm.qdrop) hm.qdrop.t += dt; if (hm.deep > 0) hm.deep -= dt; hsHints(hm, dt); if (hm.drips) { for (const p of hm.drips) { p.t += dt; p.y -= dt * 2.2; } hm.drips = hm.drips.filter(p => p.t < 0.3); } }
// 看不看得到：躲在布後面、抽屜裡、棉被裡
function hsSeen(hm, n) { const H = hm.hs; if (H.k === 'veil') return H.k2 < 0.9 || H.k3 !== undefined ? undefined : H.mv ? 0.3 : 0; if (H.k === 'nest') return H.sat && H.d.open < 0.6 ? 0 : undefined; if (H.k === 'quilt' && H.in >= 1) { if (H.mv < 0.25 || mLv(hm.run, 'quilt') >= 3 && H.mv < 2 && Math.hypot(n.x / TS - H.x, n.y / TS - H.z) > 2) return 0; const [ex, eh, ez] = n.eye3(); if (angDiff(Math.atan2(H.z - ez, H.x - ex), n.ang) > n.half) return 0; return hm.see3(ex, eh, ez, H.x, H.q.h + 0.3, H.z) ? 0.4 : 0; } return undefined; }
function hsSkills(hm, L) {
  const c = hm.cat, H = hm.hs; if (H) { L.length = 0; hm.js = null; if (H.k === 'climb') L.push({ id: 'cdrop', label: '跳下去', n: '' }); if (H.k === 'veil') { L.push({ id: 'vout', label: '出來', n: '' }); if (hasBr(hm.run, 'curtain', 'B') && H.k2 >= 1) L.push({ id: 'boo', label: '嚇人', n: '', off: hm.booT > hm.t }); } if (H.k === 'quilt' && H.in >= 1) { L.push({ id: 'qout', label: '鑽出來', n: '' }); if (hasBr(hm.run, 'quilt', 'B')) L.push({ id: 'cloak', label: '拖毯子', n: '' }); } return; } if (hm.cloak) L.push({ id: 'uncloak', label: '丟掉毯子', n: '' });
  if (hm.laser > 0 && !hm.dot && hm.dogN && !hm.dogN.hidden && hm.dogN.mode !== 'lead') L.push({ id: 'laser', label: '雷射', n: hm.laser }); const d = clothNear(hm); hm.clothN = d; if (d && hsLv(hm, 'curtain')) { L.unshift({ id: 'climb', label: '爬上去', n: '' }); if (hsLv(hm, 'curtain') >= 2 && !d.door && !d.noveil) L.push({ id: 'veil', label: '躲後面', n: '' }); }
}
function hsSkill(hm, id) {
  const c = hm.cat, H = hm.hs; if (id === 'laser') { laserOn(hm); return true; } if (id === 'climb') { const d = clothNear(hm); if (d && !H) clothGrab(hm, d); return true; } if (id === 'cdrop') { if (H && H.k === 'climb') { const V = Input.vector(); clothDrop(hm, V.mag > 0.3 ? V.x : 0, V.mag > 0.3 ? V.y : 1); } return true; }
  if (id === 'veil') { const d = clothNear(hm); if (d && !H) { hm.hs = { k: 'veil', d, x: clamp(c.x / TS, d.x0 + 0.18, d.x1 - 0.18), fx: c.x / TS, fz: c.y / TS, k2: 0, t: 0 }; c.box = null; c.pose = null; d.kick(1.4); SFX.noise(0.16, { vol: 0.06, freq: 900 }); hm.stats.veil = (hm.stats.veil || 0) + 1; if (!hm.tips.veil) { hm.tips.veil = 1; UI.toast('躲在窗簾後面！不動就沒有人會發現。往下推就出來', 3200); } } return true; } if (id === 'vout') { if (H && H.k === 'veil') veilOut(hm); return true; } if (id === 'boo') { if (H && H.k === 'veil') veilBoo(hm); return true; } if (id === 'uncloak') { cloakOff(hm); return true; } if (id === 'cloak') { if (H && H.k === 'quilt') { const V = Input.vector(), q = H.q; hm.cloakNext = 1; for (const e of [[V.x, V.y], [0, 1], [-1, 0], [1, 0], [0, -1]]) { if (Math.hypot(e[0], e[1]) < 0.4) continue; quiltOut(hm, e[0], e[1]); if (!hm.hs) break; } if (!hm.hs) { hm.cloak = { t: 0, mv: 0, ph: 0, a: 0, img: q.k(hm), amp: 0 }; if (!hm.tips.cloak) { hm.tips.cloak = 1; UI.toast('披著毯子走！停下來不動，就像掉在地上的衣服。跳起來毯子會掉', 3400); } } hm.cloakNext = 0; } return true; } if (id === 'qout') { if (H && H.k === 'quilt') { const q = H.q, V = Input.vector(), L = [[1, 0, q.x1 - H.x], [-1, 0, H.x - q.x0], [0, 1, q.z1 - H.z]].sort((a, b) => a[2] - b[2]); if (V.mag > 0.4) quiltOut(hm, V.x, V.y); else for (const e of L) { quiltOut(hm, e[0], e[1]); if (!hm.hs) break; } } return true; } return false;
}
// ---------- 進階：窗簾鬼 ----------
function veilBoo(hm) {
  const H = hm.hs, d = H.d, R = hm.room(d.z); if (hm.booT > hm.t) { SFX.play('nope'); UI.toast('窗簾還在晃，等一下再嚇', 1500); return; } hm.booT = hm.t + 22; H.ghost = 2.2; hm.stats.boo = (hm.stats.boo || 0) + 1; [392, 370, 349, 330].forEach((f, i) => SFX.tone(f, 0.5, { delay: i * 0.22, vol: 0.07, type: 'sine', to: f * 0.92 })); SFX.noise(1.4, { vol: 0.05, freq: 500 }); hm.fx.text(H.x * TS, (d.z + 0.4) * TS, '呼～～～', '#dfe6ff', 1.6, 1.5); let n = 0;
  for (const f of hm.folk) { if (f.hidden || f.blind || f.state !== 'live' || f.peek || (hm.held && hm.held.n === f) || hm.room(f.y / TS) !== R || (f.sitK > 0.5 && f.at && f.at.lie)) continue; n++; f.path = []; f.leaveSeat && f.leaveSeat(); f.script = (function* () { yield* f.spooked(hm, R); })(); f.script.next(); } if (!n) UI.toast('窗簾飄啊飄……可惜這裡沒有人看到', 1800);
}
HomeFolk.prototype.spooked = function* (hm, R) {
  this.wantSit = false; this.setEmote('ex', 1.4); SFX.play('ex'); this.talk(pick(['窗、窗簾自己在動！', '誰、誰在那裡？！', '……阿彌陀佛，阿彌陀佛。']), 2); while (!this.seatStep(yield)) this.feel('shock', 'idle'); yield* this.wait(0.8, () => this.feel('shock', 'fists')); const to = (hm.D.flee || []).find(p => hm.room(p[1]) !== R); if (to) { yield* this.go(to[0], to[1], 1.7); const g = this.range, a = this.ang; yield* this.wait(13, (dt, t) => { this.feel('worry', 'cheeks'); this.ang = a + Math.sin(t * 1.1) * 0.5; this.dir = angToDir(this.ang); this.range = 2.4 * TS; }); this.range = g; } else yield* this.wait(5, () => this.feel('worry', 'cheeks')); this.talk('……是風吧。', 1.6); yield* this.wait(0.8, () => this.feel('doubt', 'idle'));
};
function hsTarget(hm) {
  const H = hm.hs, c = hm.cat; hm.target = null; let lb = null;
  if (H.k === 'quilt' && H.in >= 1) { const q = H.q, s = q.mem && hm.secs.find(s => s.id === q.mem.id); if (s && qmWant(hm, q) && !hm.qdrop && Math.hypot(H.x - q.mem.x, H.z - q.mem.z) < 0.42) { hm.target = { kind: 'qmem', o: { s, q, x: q.mem.x, z: q.mem.z, h: q.h + 0.1 } }; lb = '摸摸看'; } else if (!H.curl && hsLv(hm, 'quilt') >= 2 && quiltOn(hm, q) && Math.hypot(H.x - q.feet[0], H.z - q.feet[1]) < 0.5) { hm.target = { kind: 'curl', o: { x: H.x, z: H.z, h: q.h + 0.3 } }; lb = '窩在腳邊'; } }
  UI.setAction(lb); hm.skills();
}
function hsSpots(hm) { const L = [], p = drawerPick(hm), c = hm.cat; if (p) { const d = p.d; L.push({ kind: 'drawer', p, label: { peek: '看看', pull: '拉開', nest: '躲進去' }[p.a], x: d.x, z: d.z + (d.open > 0.5 ? d.L + 0.1 : 0.2), h: clamp(d.y - 0.1, c.h || 0, (c.h || 0) + 0.4), r: 0.9 }); } if (hm.qdrop && hm.qdrop.t > 0.5 && qmWant(hm, hm.quilts[0])) L.push({ kind: 'secret', s: hm.qdrop.s, q: hm.quilts[0], label: '看看', x: hm.qdrop.x, z: hm.qdrop.z, h: hm.qdrop.h, reach: 0.75, r: 0.85 }); if (hsLv(hm, 'quilt')) { const n = quiltNear(hm); if (n) L.push({ kind: 'quilt', n, label: '鑽棉被', x: n.e.x, z: n.e.z, h: n.q.h, r: 1.7 }); } const l = hsLv(hm, 'quilt') >= 2 && hm.D.lap && hm.D.lap(hm); if (l) L.push({ kind: 'lap', l, label: '窩在腳邊', x: l.x, z: l.z, h: l.h, reach: l.h + 0.25, r: 1.1 }); return L; }
function hsUse(hm, k, o) { if (k === 'drawer') { const p = o.p; if (p.a === 'pull') drawerPull(hm, p.d); else if (p.a === 'nest') drawerNest(hm, p.d); else drawerLoot(hm, p.d); return true; } if (k === 'quilt') { quiltIn(hm, o.n.q, o.n.e); return true; } if (k === 'secret' || k === 'qmem') { const m = o.q && o.q.mem, old = hm.S.sec[o.s.id]; if (m && m.take) m.take(hm); if (!(m && m.take && old)) openSecret(hm, o.s); return true; } if (k === 'lap') { const l = o.l; hm.cat.box = null; hm.cat.pose = null; hm.hs = { k: 'lap', l, t: 0, x: l.x, z: l.z }; hm.hopTo(l.x, l.z, l.h); CATV.purrOnce(0.5, 1.2); return true; } if (k === 'curl') { hm.hs.curl = 1; hm.hs.cT = 0; hm.hs.slept = 0; CATV.purrOnce(0.5, 1.2); return true; } return false; }
function hsDraw(hm, st, F, L, vis) { for (const d of hm.drw) if (d.open > 0.004 && vis(d.z + d.L)) drawerDraw(hm, st, F, d); if (hm.hs && hm.hs.k === 'quilt' && hm.hs.amp > 0.02) quiltDraw(hm, F, hm.hs); if (hm.cloak && !hm.cat.jump) ragDraw(hm, F, hm.cloak, hm.cat.x / TS, hm.cat.y / TS, 1); if (hm.rag) ragDraw(hm, F, Object.assign(hm.rag, { mv: 0, amp: Math.max(0, 0.35 - hm.rag.t * 0.6) }), hm.rag.x, hm.rag.z, 1 - smooth(clamp((hm.rag.t - 0.6) / 0.6, 0, 1))); if (hm.dot && vis(hm.dot.z)) { const D = hm.dot, j = Math.sin(hm.t * 31) * 0.012; groundQuad(F.decalGlow, D.x + j, D.z, 0.3, 0.22, 0, [1, 0.14, 0.12, 1], 0.025); groundQuad(F.decalGlow, D.x + j, D.z, 0.85, 0.62, 0, [1, 0.12, 0.1, 0.6], 0.024); glowQuad(F.glow, D.x + j, 0.05, D.z + 0.02, 0.07, [1, 0.35, 0.3, 1]); } if (hm.qdrop && vis(hm.qdrop.z)) { const D = hm.qdrop, u = Math.min(1, D.t / 0.45), y = lerp(D.h0, D.h, u * u); pushSprite(F.sprites, homeToy(D.art), D.x * TS, D.z * TS, { lift: y * Math.cos(R3.pitch), minLight: [0.44, 0.42, 0.46] }); if (D.h < 0.05) shadowAt(F, D.x * TS, D.z * TS, 0.42, 0.18, 0.8 * u); } if (hm.stick) stickDraw(hm, F, hm.stick); for (const p of hm.drips || []) glowQuad(F.soft, p.x, p.y, p.z, 0.022, [0.75, 0.9, 1, 0.9]); for (const d of hm.cloths) if (vis(d.z + 0.05)) d.draw(hm, F, d.wz !== undefined ? (() => { const w = st.walls.find(w => w.z === d.wz); return w ? (HM_WALL - 0.14) * smooth(w.k) : 0; })() : 0); }

// 在鐵的窗簾桿上跑：環子喀啦喀啦響
function hsRattle(hm, p) { for (let i = 0; i < 4; i++) SFX.tone(1900 + Math.random() * 1500, 0.045, { vol: 0.07, type: 'triangle', delay: i * 0.05 }); SFX.noise(0.12, { vol: 0.05, freq: 4200 }); for (const d of hm.cloths) if (d.top === p.id) d.kick((Math.random() - 0.5) * 0.9); if (!hm.tips.rattle) { hm.tips.rattle = 1; hm.fx.text(hm.cat.x, hm.cat.y, '喀啦喀啦！', '#ffd25a', 1, hm.cat.h + 0.5); } }
// ---------- 疊在畫面上的 ----------
function hsOver(hm, g, W, H, s) {
  const S = hm.hs, sc = hm.sc; if (sc.mode !== 'zone') return;
  const cud = S && (S.k === 'lap' || S.curl) && !S.slept && S.cT > 0.1; if ((hm.deep > 0 || cud) && hm.folk[0] && !hsSleeper(hm).hidden && hm.fl(hsSleeper(hm).y / TS) === hm.floor && lowK(hm) < 0.5) { if (cud) hm.deep0 = 0; else if (hm.deep > (hm.deep0 || 0)) hm.deep0 = hm.deep; const n = hsSleeper(hm), [sx, sy] = hm.headAt(n), k = cud ? clamp(S.cT / 2.3, 0, 1) : clamp(hm.deep / (hm.deep0 || 45), 0, 1), r = 13 * s, x = clamp(sx, 26, W - 26), y = Math.max(78, sy - 25 * s), last = !cud && hm.deep < 6; g.save(); g.lineWidth = 4 * s; g.strokeStyle = 'rgba(20,14,40,0.72)'; g.fillStyle = 'rgba(38,30,74,0.86)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.strokeStyle = cud ? '#ff9fc0' : last && Math.floor(hm.t * 5) % 2 ? '#ffd25a' : '#a9b8ff'; g.lineWidth = 3.2 * s; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(x, y, r * 0.52, 0.55, 0.55 + Math.PI * 1.25); g.quadraticCurveTo(x + r * 0.02, y + r * 0.1, x + r * 0.52 * Math.cos(0.55), y + r * 0.52 * Math.sin(0.55)); g.fill(); g.restore(); } else hm.deep0 = 0;
  const want = S && S.k === 'nest' && S.sat && !S.out && S.d.open < 0.5 ? (S.shut ? 1 : 0.42) : 0, k = hm.slit = (hm.slit || 0) + (want - (hm.slit || 0)) * 0.14; if (k < 0.01) return;
  // 從抽屜縫往外看：上下暗下來；被關起來就只剩一條光
  const [, cy] = S && S.d ? GL3.project(S.d.x, S.d.y, S.d.z + S.d.L) : [0, H * 0.4], gap = lerp(H * 0.3, 7, smooth(clamp((k - 0.42) / 0.58, 0, 1))), a = Math.min(0.94, k * 1.5), soft = lerp(H * 0.2, 16, smooth(clamp((k - 0.42) / 0.58, 0, 1))), band = (y0, y1, dir) => { const l = g.createLinearGradient(0, dir > 0 ? y1 - soft : y0 + soft, 0, dir > 0 ? y1 : y0); l.addColorStop(0, `rgba(12,6,18,${a})`); l.addColorStop(1, 'rgba(12,6,18,0)'); g.fillStyle = l; g.fillRect(0, y0, W, y1 - y0); };
  g.save(); band(0, cy - gap, 1); band(cy + gap, H, -1);
  if (k > 0.7) { const b = Math.sin(hm.t * 1.7) > 0.97 ? 0.1 : 1, sh = S && S.push ? Math.sin(hm.t * 60) * 2.4 : 0, ey = cy + 62 * s; for (const q of [-1, 1]) { g.fillStyle = 'rgba(214,240,120,0.95)'; g.beginPath(); g.ellipse(W / 2 + q * 24 * s + sh, ey, 12 * s, 12 * s * b, 0, 0, TAU); g.fill(); g.fillStyle = '#1c1220'; g.beginPath(); g.ellipse(W / 2 + q * 24 * s + sh, ey, 6 * s, 10 * s * b, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(W / 2 + q * 24 * s + sh - 3 * s, ey - 4 * s * b, 2.4 * s * b, 0, TAU); g.fill(); } CM.text(g, W / 2, ey + 40 * s, '被關起來了！一直推搖桿把它頂開', '#fff1cf', 15 * s, clamp((k - 0.7) / 0.2, 0, 1)); }
  g.restore();
}
