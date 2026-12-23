// ================= 小黑板上的示範：縮小版的真遊戲，自己玩給你看 =================
// 以前是另外畫的小圖示，跟真正的畫面對不起來。現在示範就是同一套規則、同一套畫面，只是由一根手指自動玩（不出聲、不算分）。
const DEMO_LEAD = { beat: 0.2, wave: 0.2, chorus: 1.0, coin: 1.0, blink: 0.4, still: 0.2, sneak: 0.3, yarn: 0.1, laser: 0.1, gaze: 0.2 };
class CuteDemo {
  constructor(g) { this.g = g; this.P = { x: window.innerWidth / 2 - 181, y: 0, w: 362, h: 290 }; this.t = 0; this.cx = window.innerWidth / 2; this.cy = 165; this.F = { x: this.cx + 70, y: 250, k: 0, on: false }; this.reset(); }
  reset() {
    const g = this.g, d = this.d = Object.create(CuteGame.prototype); Object.assign(d, { move: g.move, who: g.who, faceKey: g.faceKey, kind: g.kind, p: 0.95, v: g.v, bgv: 0, t: 0, pt: 0, r: 0, rT: 0, wig: 0, open: 0, kx: 0, ky: 0, tries: 1, ok: null, pops: [], notes: [], hearts: [], uiRect: null, trackRect: null, laneRect: null, dragging: false, uiScale: 1, phase: 'play', limit: 9, fl4: g.fl4 || cpTypes(g), S: { fx: new CuteFx(), crowd: [], beatP: 0, shake: 0, soul: 0, pr: 0, lt: 0, stage: 0, dt: 0.016 } }); d.finish = ok => { if (!this.over) { this.over = 0.001; this.won = ok; } };
    this.b = {}; this.over = 0; this.F.on = false; this.mute(() => { CUTE_KIND[d.kind].init(d, 0.95); if (d.kind === 'yarn') { d.aim = -0.9; d.aimDir = 1; } if (d.kind === 'sparkle') { d.look = false; d.lookT = 0.9; } for (let i = 0, n = Math.round((DEMO_LEAD[d.kind] || 0) * 60); i < n; i++) this.tick(1 / 60); });
  }
  mute(fn) { const m = SFX.muted, b = CATV.bump; SFX.muted = true; try { fn(); } finally { SFX.muted = m; CATV.bump = b; } }
  send(type, x, y) { const d = this.d, F = this.F; F.x = x; F.y = y; if (type === 'down') { F.on = true; F.k = 1; } if (type === 'up') F.on = false; const T = d.trail || (d.trail = []); if (type === 'down') T.length = 0; if (type !== 'up') { T.push([x, y, d.t]); if (T.length > 26) T.shift(); } CUTE_KIND[d.kind].input(d, type, { clientX: x, clientY: y }); }
  tap(x, y) { this.send('down', x, y); if (!this.over) this.send('up', x, y); this.F.on = false; this.F.k = 1; }
  go(x, y, dt, q = 12) { const F = this.F, k = Math.min(1, dt * q); F.x += (x - F.x) * k; F.y += (y - F.y) * k; }
  tick(dt) { const d = this.d; d.t += dt; d.pt += dt; d.S.dt = dt; d.open = Math.max(0, d.open - dt * 3.2); d.wig = Math.max(0, d.wig - dt * 1.5); d.r += (d.rT - d.r) * Math.min(1, dt * 14); d.S.beatP = Math.max(0, d.S.beatP - dt * 3.4); for (const q of d.pops) q.t += dt; d.pops = d.pops.filter(q => q.t < 0.8 && q.where === 'ui'); d.notes.length = d.hearts.length = 0; if (this.over) { this.over += dt; return; } CUTE_KIND[d.kind].update(d, dt); if (!this.over) this.play(dt); }
  update(dt) { this.t += dt; this.F.k = Math.max(0, this.F.k - dt * 5); this.mute(() => this.tick(dt)); if (this.over > 0.75) this.reset(); }
  // 手指怎麼玩
  play(dt) {
    const g = this.d, b = this.b, cx = this.cx, cy = this.cy, t = g.pt, F = this.F;
    switch (g.kind) {
      case 'beat': case 'wave': { this.go(cx + 26, g.kind === 'wave' ? 226 : 196, dt); const q = (g.beats || g.wb).find(q => !q.j); if (q && t >= q.t - 0.01) this.tap(F.x, F.y); break; }
      case 'morse': { this.go(cx + 14, 226, dt); if (g.mi >= g.seq.length) break; if (g.pressT === null) { if (t > (b.n || 0.3)) this.send('down', F.x, F.y); } else if (t - g.pressT >= (g.seq[g.mi] === 'S' ? 0.09 : g.longMin + 0.13)) { this.send('up', F.x, F.y); b.n = t + 0.24; } break; }
      case 'hearts': { const q = g.hList.find(q => !q.done); if (q && q.sx !== undefined) { this.go(q.sx + 6, q.sy + 8, dt, 14); if (q.t > 0.34) this.tap(q.sx + 6, q.sy + 8); } break; }
      case 'blink': { this.go(cx + 60, 250, dt); const q = g.sched.find(q => !q.fake && !q.j); if (!q) break; if (!g.held && t >= q.t0 + 0.14 && t < q.c1) this.send('down', F.x, F.y); else if (g.held && t >= q.c1 + 0.12) this.send('up', F.x, F.y); break; }
      case 'chorus': { const n = g.cnotes.find(n => !n.j); if (n && g.laneRect) { const y = g.laneRect.y + (n.ln + 0.5) * g.laneRect.h / 3; if (!b.d) { this.send('down', cx - 60, y); b.d = 1; } else { this.go(cx - 60, y, dt, 11); this.send('move', F.x, F.y); } } break; }
      case 'hold': { this.go(cx + 14, 186, dt); if (!g.holding) { if (g.fill < 0.02 && t > 0.25) this.send('down', F.x, F.y); } else if (g.fill >= (g.z0 + g.zTop) / 2) this.send('up', F.x, F.y); break; }
      case 'mash': this.go(cx + 22, 172, dt); if (t > (b.n || 0.2)) { this.tap(F.x, F.y); b.n = t + 0.15; } break;
      case 'circle': { const a = t * 6.4 - 1.57, x = cx + Math.cos(a) * 104, y = 145 + Math.sin(a) * 104; if (!b.d) { this.send('down', x, y); b.d = 1; } else this.send('move', x, y); break; }
      case 'laser': { const U = g.uiRect, q = g.dot; if (U) { this.go(U.x + q.u * U.w + 5, U.y + q.v * U.h + 8, dt, 13); if (Math.hypot(q.tu - q.u, q.tv - q.v) < 0.02 && t > (b.n || 0.5)) { this.tap(U.x + q.u * U.w, U.y + q.v * U.h); b.n = t + 0.5; } } break; }
      case 'knead': { const nx = -(b.s || 1); this.go(cx + nx * 85, 132, dt, 14); if (t > 0.3 && g.t - g.kT >= (g.kmin + g.kmax) / 2) { b.s = nx; this.tap(cx + nx * 85, 132); } break; }
      case 'swipe': { if (!b.d) { this.send('down', cx, 210); b.d = 1; b.v = 1; } let x = F.x + b.v * dt * 420; if (Math.abs(x - cx) > 62) { x = cx + b.v * 62; b.v *= -1; } this.send('move', x, 210); break; }
      case 'follow': { const R = g.trackRect; if (!R) break; const x = R.x + g.legX * R.w; if (!b.d) { this.send('down', R.x + g.catX * R.w, 236); b.d = 1; } else { this.go(x, 236, dt, 6); this.send('move', F.x, F.y); } break; }
      case 'simon': { if (g.sphase !== 'input') { this.go(cx, 238, dt); break; } if (g.si < g.sseq.length) { const x = cx + g.sseq[g.si] * 86; this.go(x, 238, dt, 13); if (t > (b.n || g.showEnd + 0.3)) { this.tap(x, 238); b.n = t + 0.4; } } break; }
      case 'pet': { const R = g.uiRect; if (!R) break; const x = R.x + g.hand.u * R.w; if (!b.d) { this.send('down', x, 236); b.d = 1; } else { this.go(x, 236, dt, 8); this.send('move', F.x, F.y); } break; }
      case 'yarn': { this.go(cx + 44, 236, dt); if (g.ball) break; let u = g.tu, v = g.tdu; for (let i = 0; i < 42; i++) { u += v * g.tspd / 60; if (u > 0.85) { u = 0.85; v = -1; } if (u < 0.15) { u = 0.15; v = 1; } } if (Math.abs(0.5 + g.aim * 0.42 - u) < g.tw * 0.35) this.tap(F.x, F.y); break; }
      case 'gaze': this.go(cx + 40, 170, dt); if (Math.abs(g.gx) <= g.gzone * 0.25 && t > (b.n || 0)) { this.tap(F.x, F.y); b.n = t + 0.3; } break;
      case 'sparkle': this.go(cx + 90, 232, dt); if (!g.holding) { if (g.look ? g.lookT > 0.86 / g.sRate : g.lookT < 0.92 / g.sRate) this.send('down', F.x, F.y); } else if ((g.look && g.sp >= 0.8) || g.sp > 1.1) this.send('up', F.x, F.y); break;
      case 'coin': { const n = g.coins.find(n => !n.j); if (n && g.laneRect) { const x = g.laneRect.x + (n.ln + 0.5) * g.laneRect.w / 3; if (!b.d) { this.send('down', x, 262); b.d = 1; } else { this.go(x, 262, dt, 9); this.send('move', F.x, F.y); } } break; }
      case 'still': { this.go(cx + 40, 210, dt); const c = g.calls[g.calls.length - 1]; if (!g.started) this.send('down', F.x, F.y); else if (g.held && t >= c.t + 0.28) this.send('up', F.x, F.y); break; }
      case 'sneak': this.go(cx + 20, 226, dt); if (!g.look && g.lookT > 0.06 && g.air < 0.8 && t > (b.n || 0)) { this.tap(F.x, F.y); b.n = t + 0.3; } break;
    }
  }
  // 畫在 (x, y) 為中心、寬 w 高 h 的框裡
  draw(g, x, y, w, h) {
    const d = this.d, P = this.P, z = Math.min(w / (P.w + 18), h / (P.h + 14)), F = this.F; g.save(); g.fillStyle = 'rgba(12,26,26,0.5)'; CM.rr(g, x - (P.w / 2 + 9) * z, y - (P.h / 2 + 7) * z, (P.w + 18) * z, (P.h + 14) * z, 10); g.fill(); g.save(); g.clip(); g.translate(x, y); g.scale(z, z); g.translate(-P.x - P.w / 2, -P.y - P.h / 2); d.popAt = [this.cx, 90]; CPLAY[d.kind](d, g, P, d.t, d.S); d.S.fx.draw(g, d.S.dt);
    for (const q of d.pops) if (q.where === 'ui') CT.word(g, q.text, clamp(q.x !== undefined ? q.x : d.popAt[0], P.x + 60, P.x + P.w - 60), Math.max(24, (q.y !== undefined ? q.y - 40 : d.popAt[1]) - q.t * 22), 30, { t: q.t, a: Math.min(1, (0.8 - q.t) * 3), rot: -0.05 });
    // 手指：大一點、有影子，按下去會有一圈
    const p = F.on ? 1 : F.k; g.save(); g.translate(F.x, F.y); g.fillStyle = 'rgba(10,4,20,0.35)'; g.beginPath(); g.ellipse(6, 9, 24, 22, 0, 0, TAU); g.fill(); if (p > 0) { g.strokeStyle = `rgba(255,255,255,${0.9 * p})`; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 36 + (1 - p) * 16, 0, TAU); g.stroke(); } CT.el(g, 0, 0, p > 0 ? 21 : 25, p > 0 ? 21 : 25, p > 0 ? '#ffe08a' : '#ffffff', 5); CT.el(g, -6, -7, 6, 4.4, 'rgba(255,255,255,0.9)', 0, -0.5); g.restore(); g.restore(); g.restore();
  }
}
{ // 第一次玩到的玩法：黑板多停一下，看得完一輪示範（點一下還是可以直接開始）
  const s0 = CuteGame.prototype.start; CuteGame.prototype.start = function () { const seen = CUTE_SEEN.has(this.kind); s0.call(this); this.demo = null; if (R3.on) this.readyT = seen ? 1.35 : 3.4; };
}
