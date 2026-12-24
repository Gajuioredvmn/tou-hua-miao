// ================= 搶花的場面：拔河、撲成一團、貓貓拳、被人請出去 =================
const RV_GAP = 0.66;   // 拔河的時候，兩隻貓離花的正中間多遠（嘴巴剛好咬到兩頭）
// 三隻貓假裝是擺飾：每個人看到都有話說
const RV_STATUE = {
  wang: ['……我什麼時候買了這組擺飾？', '（湊近看）……做得跟真的一樣。', '又是這組。……上次是這個姿勢嗎？'], lin: ['……盲盒到貨了？我訂的不是這款吧。', '（拿手機比對）……是隱藏版！', '等一下，這組怎麼會流汗？'], bo: ['……這裡，本來有擺石獅子嗎？', '老花眼囉……怎麼看都像三隻貓。', '……阿虎，你們在演哪一齣？'],
  butler: ['……這組擺飾，昨天不在這裡。', '……品味很好。（把緞帶撫平）', '……需要每天擦一次嗎？'], madam: ['……是誰送的？', '……有一點俗氣。……有一點可愛。'], yan: ['（噗……）', '（我什麼都沒有看到。）'],
};
// 發現別人家的貓
const RV_OUT = {
  wang: { see: ['咦？哪裡來的小貓？', '哎唷，又一隻！'], hug: ['你媽媽在找你喔，走，回家。', '來，阿姨送你出去。'], bye: ['路上小心喔～', '下次走大門啦。'], out: 'door' },
  lin: { see: ['……等一下，你是誰？', '我家是貓咪轉運站嗎……'], hug: ['好、好軟……不行，要還人家。', '你的主人一定很擔心。'], bye: ['（拍了一張照）好了，回家吧。', '……可以再來喔。（小聲）'], out: 'door' },
  bo: { see: ['喂，你不是我們這條巷子的吧？', '欸，花不能吃啦。'], hug: ['來，阿伯帶你出去。', '別人家的貓，養得真好。'], bye: ['慢慢走，不要追機車喔。', '回去回去。'], out: 'door' },
  butler: { see: ['……這位客人，沒有預約。', '……今晚的客人，特別多。'], hug: ['請往這邊走。', '……失禮了。（抱起來）'], bye: ['一樓到了。', '……歡迎下次，走正門。'], out: 'lift' },
  madam: { see: ['……哪一家的貓？'], hug: ['……你的毛，會沾在合約上。', '……好暖和。'], bye: ['……去吧。'], out: 'keep' }, yan: { see: ['又有新的貓！'], hug: ['好軟喔！不要走嘛～', '陪我一下下就好！'], bye: ['啊，跑掉了……'], out: 'keep' },
};

// ================= 拔河 =================
// 找一塊夠寬的地板：兩隻貓（和後面的橘貓）橫著排得下，拉來拉去也不會撞到家具。s：你在左邊（-1）還是右邊（1）
// 前面有沒有人、有沒有家具會擋住鏡頭
function rvFront(hm, x, z, f, w = 1.2) { let k = 0; for (const n of hm.folk) { if (n.hidden || hm.fl(n.y / TS) !== f) continue; const a = n.at && n.sitK > 0.5 ? n.at : null, nx = a ? a.x : n.x / TS, nz = a ? a.z : n.y / TS; if (nz > z && nz < z + 2.1 && Math.abs(nx - x) < w + 0.3) k += 1.4; } for (const q of hm.F) if (q.y1 > 0.55 && !q.nodraw && q.z0 > z && q.z0 < z + 0.4 + q.y1 * 1.3 && q.x0 < x + w && q.x1 > x - w) k += 0.5; return k; }
function tugLane(hm, rv, s, oc) {
  const c = hm.cat, o = rv.oc, cx = (c.x + o.x) / 2 / TS, cz = (c.y + o.y) / 2 / TS, f = hm.fl(cz), R = hm.room(cz), hi = RV_GAP + 0.86 + (oc ? 0.72 : 0), lo = RV_GAP + 0.86, ok = (x, z) => hm.fl(z) === f && hm.room(z) === R && HomeDuo.prototype.ok.call(rv, x, z), L = (a, b, x, z) => { const n = Math.ceil(Math.hypot(x - a, z - b) / 0.12); for (let i = 1; i <= n; i++) if (!ok(lerp(a, x, i / n), lerp(b, z, i / n))) return false; return true; }, front = (x, z) => rvFront(hm, x, z, f);   // 前面有人、有家具擋住鏡頭的地方，能不要就不要
  let b = null, bs = 1e9; for (const dz of [0, 0.15, -0.15, 0.3, -0.3, 0.45, -0.45, 0.65, -0.65, 0.9, -0.9]) for (const dx of [0, 0.2, -0.2, 0.4, -0.4, 0.65, -0.65, 0.95, -0.95, 1.3, -1.3]) { const x = cx + dx, z = cz + dz, w = Math.abs(dz) * 1.2 + Math.abs(dx) + front(x, z); if (w >= bs) continue; let g = true; for (let u = -lo; u <= hi && g; u += 0.15) g = ok(x + s * u, z); if (!g || !L(c.x / TS, c.y / TS, x + s * RV_GAP, z) || !L(o.x / TS, o.y / TS, x - s * RV_GAP, z)) continue; bs = w; b = [x, z]; } return b;
}
// 拉的姿勢：u 用多少力（0～1）
const tugPose = (u, t, psi, q = {}) => ({ n: 'tug', o: Object.assign({ px: -11 - 2.6 * u, py: 9.4 - 2.8 * u, cx: 4.2 - 3.6 * u, cy: 11.6 - 0.6 * u, np: -0.04 - 0.06 * u, nl: 8.8 + u, ax: 13.2 + 2.2 * u, bx: 11.4 + 2 * u, dx: -7, ex: -9, hf: 0.1 - 0.1 * u, arch: 0.6 - 0.3 * u, eo: u > 0.62 ? 0.04 : 0.95, arc: -0.4, lid: 0.22, er: 0.35 + 0.6 * u, el: 0.35 + 0.6 * u, ef: 0.3 * u, pz: Math.sin(t * 34) * 0.22 * u, cz: Math.sin(t * 34 + 1) * 0.22 * u, puff: 0.35 * u, ty: Math.sin(t * 6) * 0.4 }, q), psi, k: 4 });
function tugStart(hm, rv, who) {
  const c = hm.cat, o = rv.oc, D = hm.duo, f = rv.f; if (hm.tr || c.top || c.jump || c.und || hm.hs || (c.h || 0) > 0.3 || (o.h || 0) > 0.3 || o.jump) return false; const oc = !!(D && D.on && !D.off && (!D.job || D.job === 'back') && D.fl === hm.floor && Math.hypot(D.X - c.x / TS, D.Z - c.y / TS) < 9), s0 = c.x < o.x ? -1 : 1; let lane = null, s = s0, w = oc; for (const [a, b] of oc ? [[s0, 1], [-s0, 1], [s0, 0], [-s0, 0]] : [[s0, 0], [-s0, 0]]) if ((lane = tugLane(hm, rv, a, b))) { s = a; w = !!b; break; } if (!lane) return false;
  const G = Object.assign({ st: 1.45, pa: 0.85, s: 1, j: 0.25 }, rv.C.tug), tn = rv.tn || 0, [X, Z] = lane; G.s *= Math.pow(0.84, tn) * (1 + 0.08 * (rv.lv || 0)); const   // 每拔一次，牠就更累一點
     take = q => { q.carry = q.carry.filter(e => e.pot !== f); }; take(c); take(o); c.box = null; c.pose = null; c.running = false; hm.grab = null; hm.tail = null;
  const T = hm.tr = {
    k: 'tug', safe: 1, rv, s, x: X, z: Z, oc: null, ph: 'get', t: 0, pos: who === 'cat' ? -0.25 : 0.1, his: 'str', ht: 1.0, pu: 0, hu: 0, n: null, eye: 0, looks: tn && Math.random() > 0.35 ? 9 : 0, wt: 1.0 + Math.random() * 0.8, tap: 0, nz: 0.5, bad: 0, still: 0, en: 1, stash: c.carry, fr: [c.x, c.y, o.x, o.y], G,
    sk: () => [], skill() { }, act() { this.tap = 0.36; }, get cx() { return this.x - this.pos * this.s * 0.5; },
    tick(hm2, dt) { tugTick(hm, this, dt); },
  }; c.carry = []; rv.eng = null; rv.begin('tug', (function* () { while (hm.tr === T) yield; })()); if (w) { D.begin('pull', tugHelp(D, hm, T)); } if (rv.wind > 0) { T.his = 'pant'; T.ht = 1.15 + rv.wind * 0.2; T.pos -= 0.1 + rv.wind * 0.12; rv.wind = 0; } T.pos = Math.max(-0.6, T.pos - 0.07 * tn); SFX.play('growl'); hm.fx.text(X * TS, Z * TS - 10, '咬住！', RV_GOLD, 1, 0.9); vibrate([20, 30, 20]); if (!hm.run.flags.rvTug) { hm.run.flags.rvTug = 1; UI.toast('拔河！看牠喘氣的時候，搖桿往後推（或連按）用力拉；牠用力的時候就放手休息。有人看過來，一動也不要動', 5400); } return true;
}
function tugTick(hm, T, dt) {
  const c = hm.cat, rv = T.rv, o = rv.oc, f = rv.f, s = T.s, V = Input.vector(); T.t += dt; if (T.tap > 0) T.tap -= dt; const hold = T.ph === 'go' && (T.tap > 0 || (V.mag > 0.32 && V.x * s > -0.35)), pc = s < 0 ? 0.1 : Math.PI - 0.1, po = s < 0 ? Math.PI - 0.1 : 0.1; c.moving = o.moving = false; c.top = false; c.h = 0; o.h = 0;
  hm.focus = { x: clamp(T.x + s * (T.oc ? 0.3 : 0), 2.1, hm.W - 2.1), z: T.z - 0.15, zoom: T.eye ? 0.9 : 0.8 };
  if (T.ph === 'get') {
    const k = smooth(clamp(T.t / 0.34, 0, 1)); c.t += dt; c.x = lerp(T.fr[0], (T.cx + s * RV_GAP) * TS, k); c.y = lerp(T.fr[1], T.z * TS, k); o.x = lerp(T.fr[2], (T.cx - s * RV_GAP) * TS, k); o.y = lerp(T.fr[3], T.z * TS, k); c.dir = s < 0 ? 'right' : 'left'; o.dir = s < 0 ? 'left' : 'right'; c.play = tugPose(0.3, c.t, pc); o.play = tugPose(0.3, o.t, po); if (T.t > 0.36) { T.ph = 'go'; T.t = 0; } return;
  }
  if (T.ph === 'go') {
    const fz = T.eye === 2; T.still = fz ? T.still + dt : 0; if (fz) { // 有人在看：誰都不准動
      if (hold && T.still > 0.6) { T.bad += dt; if (T.bad > 0.12) { tugFail(hm, T); return; } } T.pu += (0.55 - T.pu) * Math.min(1, dt * 12); T.hu += (0.55 - T.hu) * Math.min(1, dt * 12); if (T.still < 0.3) { c.t += dt; } else o.t -= dt;   // 定格：連呼吸都停下來
      const e = { eo: 1.3, lid: 0, pu: 0.22, arc: 0, pz: 0, cz: 0, er: 0.15, el: 0.15, ef: 0, ty: 0.2, puff: 0.15 }; c.play = tugPose(0.5, 0, pc, e); o.play = tugPose(0.5, 0, po, e);
    } else {
      c.t += dt; T.bad = 0; T.ht -= dt; if (T.ht <= 0) { T.his = T.his === 'str' ? 'pant' : 'str'; T.ht = (T.his === 'str' ? T.G.st : T.G.pa) * (1 + (Math.random() - 0.5) * 2 * T.G.j); if (T.his === 'pant') { SFX.tone(740, 0.06, { vol: 0.08, type: 'triangle', to: 980 }); vibrate(14); } else SFX.play('growl'); }
      T.en = clamp(T.en + (hold ? -0.62 : 0.95) * dt, 0, 1); T.dry = hold && (T.en <= 0.02 || (T.dry && T.en < 0.3)); const st = T.his === 'str', pw = T.dry ? 0.22 : 1, ti = 1 + Math.max(0, (T.all = (T.all || 0) + dt) - 13) * 0.07, v = st ? (hold ? 0.12 : 0.26) * T.G.s * ti * (T.eye ? 0.3 : 1) : hold ? -1.02 * pw * (T.oc && T.oc.pullOn ? 1.3 : 1) / Math.sqrt(T.G.s) : 0; T.pos = clamp(T.pos + v * dt, -1, 1); T.pu += ((hold ? (T.dry ? 0.35 : 1) : 0.15) - T.pu) * Math.min(1, dt * 13); T.hu += ((st ? 1 : 0.05) - T.hu) * Math.min(1, dt * 10);
      if (hold && st) { f.fresh = Math.max(0.8, f.fresh - 0.12 * dt); if (Math.random() < dt * 3) { hm.puff.push({ x: T.cx + rnd(-0.12, 0.12), z: T.z + rnd(-0.05, 0.1), y: 0.3, t: 0, col: FLOWERS[f.t].color }); SFX.play('petal'); } }
      T.nz -= dt; if (T.nz <= 0 && (hold || st)) { T.nz = 1.5; hm.noise(T.cx * TS, T.z * TS, 3.4 * TS, 'rv'); }
      c.play = tugPose(T.pu, c.t, pc, T.dry ? { cy: 10.4 + Math.sin(c.t * 15) * 0.6, eo: 0.8, lid: 0.5, tg: 0.6, mo: 0.4 } : undefined); o.play = tugPose(T.hu, o.t, po, st ? {} : { cy: 9.9 + Math.sin(o.t * 15) * 0.7, eo: 0.9, lid: 0.5, np: 0.02, hp: -0.1 });
      T.wt -= dt; if (T.wt <= 0 && !T.n && T.looks < 1) { T.wt = 1.2; const n = tugEye(hm, T); if (n) { T.n = n; T.looks++; n.path = []; n.moving = false; n.state = 'live'; n.susp = 0; n.pin = 1; n.script = tugLook(n, hm, T); n.script.next(); } }
      if (T.pos <= -1) tugEnd(hm, T, true); else if (T.pos >= 1) tugEnd(hm, T, false); else if (T.all > 22 && !T.eye) { tugSlip(hm, T); return; }
    }
    c.x = (T.cx + s * RV_GAP) * TS; o.x = (T.cx - s * RV_GAP) * TS; c.y = o.y = T.z * TS; return;
  }
  // 分出勝負：輸的那隻往後跌坐在地上
  c.t += dt; const k = smooth(clamp(T.t / 0.3, 0, 1)), w = T.win, b = s * (w ? 1 : -1); if (w) { o.x = lerp(T.ex[1], T.ex[1] - s * 0.42 * TS, k); o.play = { n: 'flump', o: { cy: 13 + Math.sin(o.t * 7) * 0.4, hr: Math.sin(o.t * 5) * 0.14 }, psi: po, k: 3 }; c.x = lerp(T.ex[0], T.ex[0] + s * 0.16 * TS, k); c.play = T.t < 0.5 ? { n: 'sit', o: { np: 1.05, eo: 1.1 }, psi: pc, k: 2 } : { n: 'sit', o: { np: 1.12, eo: 0.03, arc: 0.6, smile: 1, tb: 0.8 }, psi: pc + (s < 0 ? 0.5 : -0.5), k: 1.6 }; } else { c.x = lerp(T.ex[0], T.ex[0] + s * 0.42 * TS, k); c.play = { n: 'flump', o: { cy: 13 + Math.sin(c.t * 7) * 0.4, hr: Math.sin(c.t * 5) * 0.14 }, psi: pc, k: 3 }; } void b;
  if (!T.got && T.t > 0.12) { T.got = 1; const q = { t: f.t, fresh: f.fresh, pot: f }; if (w) { c.carry = T.stash.concat([q]); hm.got++; } else { c.carry = T.stash; o.carry = [q]; } T.stash = null; } if (T.t > (w ? 0.95 : 0.85)) tugOver(hm, T);
}
// 拔太久了：緞帶一滑，花飛了出去，兩邊都跌坐在地上
function tugSlip(hm, T) {
  const c = hm.cat, rv = T.rv; tugFree(T); c.carry = T.stash || []; T.stash = null; rv.oc.carry = []; hm.tr = null; hm.focus = null; rv.tn = (rv.tn || 0) + 1; c.inv = 0.3; c.dir = T.s < 0 ? 'right' : 'left'; hm.pawT = 0.75; c.play = { n: 'flump', o: { cy: 13 }, psi: T.s < 0 ? 0.3 : Math.PI - 0.3, k: 5 }; SFX.tone(700, 0.16, { vol: 0.14, type: 'triangle', to: 240 }); vibrate([30, 30, 30]); rvPop(hm, rv, [T.cx, T.z], T.s); rv.cool = 1; rv.begin('daze', rv.dazed(1.0));
}
function tugEnd(hm, T, win) {
  const rv = T.rv, c = hm.cat; T.ph = 'end'; T.t = 0; T.win = win; rv.tn = (rv.tn || 0) + 1; T.ex = [c.x, rv.oc.x]; tugFree(T); SFX.play(win ? 'heart' : 'fail'); SFX.tone(win ? 660 : 330, 0.2, { vol: 0.12, type: 'triangle', to: win ? 1320 : 170 }); vibrate(win ? 40 : 60); hm.fx.text(T.cx * TS, T.z * TS - 12, win ? '啵！拔過來了！' : '被搶走了……', win ? RV_GOLD : '#ff9a8a', 1.6, 0.95); if (win) { hm.stats.rvTug = (hm.stats.rvTug || 0) + 1; rv.hp--; rv.tugs++; if (T.oc) hm.stats.rvTug3 = (hm.stats.rvTug3 || 0) + 1; } hm.noise(T.cx * TS, T.z * TS, 4.4 * TS, 'rv');
}
// 有人要看過來的那個人先放回去做自己的事
function tugFree(T) { const n = T.n; T.eye = 0; if (n) { n.pin = 0; n.script = null; n.lookAng = undefined; n.half = n.half0; n.range = n.range0; if (n.eyes0) n.eyes0(); T.n = null; } }
function tugOver(hm, T) {
  const c = hm.cat, rv = T.rv; hm.tr = null; hm.focus = null; c.play = null; c.inv = T.win ? 0.9 : 0.6; c.dir = T.s < 0 ? 'right' : 'left'; if (T.stash) { c.carry = T.stash; T.stash = null; } if (T.win) { rv.cool = 4.2; rv.begin('daze', rv.dazed(1.3)); } else { rv.oc.play = null; rv.brT = 1.3; rv.begin('run', rv.getaway()); if (rv.tn > 1 && !hm.run.flags.rvTired) { hm.run.flags.rvTired = 1; UI.toast('牠也累了，每拔一次牠就更沒力。再咬住牠！', 3000); } }
}
HomeRival.prototype.dazed = function* (T) { const o = this.oc; this.daze = T + 0.3; let k = 0; while (k < T) { k += yield; o.play = { n: 'flump', o: { cy: 13 + Math.sin(this.t * 7) * 0.4, hr: Math.sin(this.t * 5) * 0.16 }, psi: this.fa !== undefined && Math.cos(this.fa) < 0 ? Math.PI - 0.3 : 0.3, k: 2.4 }; } o.play = null; };
// 動了！被發現是真的貓
function tugFail(hm, T) {
  const n = T.n, rv = T.rv, c = hm.cat, f = rv.f; c.carry = T.stash; T.stash = null; rv.oc.carry = [{ t: f.t, fresh: f.fresh, pot: f }]; tugFree(T); hm.tr = null; hm.focus = null; c.play = null; rv.oc.play = null; rv.begin('run', rv.getaway()); if (!n) return; n.talk('會動！！', 1.6); n.setEmote('ex', 1.4); SFX.play('ex'); vibrate([60, 40, 60]); if (T.oc) T.oc.pullOn = 0; if (n.onFull) { n.susp = 1; n.onFull(hm); } else hm.caught(n);
}
// 花喵離開、時間到的時候：把東西還回去
function tugAbort(hm) { const T = hm.tr; if (!T || T.k !== 'tug') return; const c = hm.cat, rv = T.rv; if (T.stash) { c.carry = T.stash; T.stash = null; if (!T.got) rv.oc.carry = [{ t: rv.f.t, fresh: rv.f.fresh, pot: rv.f }]; } tugFree(T); hm.tr = null; hm.focus = null; c.play = null; }
// 誰會聽到、看過來：醒著、有空、同一層樓、離得最近的那個人
function tugEye(hm, T) { let b = null, bs = 8.5; for (const n of hm.folk) { if (!RV_STATUE[n.key] || n.hidden || n.blind || n.pin || n.state !== 'live' || !n.active() || n.onSt || n.peek || n.busy || n.tray || n.gat || n.out || n.wantSit !== (n.sitK > 0.5) || hm.alarm || hm.scn || hm.held || hm.fl(n.y / TS) !== hm.fl(T.z)) continue; const [ex, , ez] = n.eye3(), d = Math.hypot(ex - T.x, ez - T.z); if (d < bs) { bs = d; b = n; } } return b; }
function* tugLook(n, hm, T) {
  const L = RV_STATUE[n.key], F = hm.run.flags, id = 'rvS_' + n.key, live = () => hm.tr === T && T.n === n && T.ph === 'go', seat = dt => { if (n.sitK > 0 || n.wantSit) n.seatStep(dt); }, to = dt => { const [ex, , ez] = n.eye3(); let a = Math.atan2(T.z - ez, T.cx - ex); if (n.sitK > 0.5 && n.at && !n.at.lie) { const m = n.at.ang === undefined ? Math.PI / 2 : n.at.ang; a = clamp(wrapA(a - m), -1.35, 1.35) + m; } n.ang = angTurn(n.ang, a, dt * 6); n.dir = angToDir(n.ang); n.turning = 0.1; n.lookAng = n.sitK > 0.5 ? n.ang : undefined; }, sees = () => { const [ex, eh, ez] = n.eye3(); if (n.sitK > 0.5 && n.at && !n.at.lie) { const m = n.at.ang === undefined ? Math.PI / 2 : n.at.ang; if (Math.abs(wrapA(Math.atan2(T.z - ez, T.cx - ex) - m)) > 1.5) return false; } return Math.hypot(ex - T.cx, ez - T.z) < 6.2 && hm.see3(ex, eh, ez, T.cx, 0.35, T.z - 0.1); }, sp = n.sitK > 0.5 ? (n.mood && /^(sofa|desk|recline|tent)/.test(n.mood.p) ? n.mood.p.replace(/^sofa.*/, 'sofa') : 'sofa') : 'idle';
  T.eye = 1; n.setEmote('q', 1.2); SFX.play('q'); n.talk(pick(['嗯？', '什麼聲音？', '……？']), 1.1); if (T.oc) T.oc.say('有人！', 1.2); yield* n.wait(1.0, dt => { seat(dt); n.feel('doubt', sp); });
  if (!sees()) { // 看不到：走過來看，站在貓的後面（鏡頭看得到他的臉）
    if (n.sitK > 0) yield* n.rise(); let p = null; for (const [u, v] of [[0, -0.95], [0.5, -0.95], [-0.5, -0.95], [0.9, -0.8], [-0.9, -0.8], [2.1, -0.3], [-2.1, -0.3], [2.6, 0.2], [-2.6, 0.2]]) { const x = T.x + u, z = T.z + v; if (!p && hm.fl(z) === hm.fl(T.z) && !hm.npcSolid(x * TS, z * TS) && !hm.npcSolid(x * TS - 3.6, z * TS) && !hm.npcSolid(x * TS + 3.6, z * TS)) p = [x, z]; } if (!p) { T.eye = 0; T.n = null; n.pin = 0; return; }
    n.goTo([[p[0] * TS, p[1] * TS]], n.baseSpeed * 1.2); for (let k = 0; k < 12 && live(); ) { const dt = yield; k += dt; n.seatStep(dt); if (n.stepPath(dt) || (sees() && Math.hypot(n.x / TS - T.cx, n.y / TS - T.z) < 2.2)) break; } n.path = []; n.moving = false; if (!live()) return;
  }
  // 盯著看：三隻貓一動也不動
  T.eye = 2; T.bad = 0; SFX.tone(196, 0.5, { vol: 0.1, type: 'sine' }); const up = n.sitK > 0.5; yield* n.wait(1.6, dt => { seat(dt); to(dt); n.feel('doubt', up ? sp : 'chin'); return live(); }); if (!live()) return; const i = F[id] || 0; F[id] = i + 1; n.talk(L[i % L.length], 2.5); yield* n.wait(1.8, dt => { seat(dt); to(dt); n.feel(i % 2 ? 'smile' : 'think', up ? sp : 'chin'); return live(); }); if (!live()) return;
  hm.stats.rvStatue = (hm.stats.rvStatue || 0) + 1; T.eye = 0; T.n = null; T.wt = 3.5; T.his = 'str'; T.ht = 0.9; n.pin = 0; n.lookAng = undefined; hm.fx.text(T.cx * TS, T.z * TS - 12, '呼……', '#e8f4ff', 1.2, 0.9); checkAchievements(hm.run); if (n.eyes0) n.eyes0();
}
// 橘貓來幫忙：咬住花喵的尾巴一起拉
function* tugHelp(D, hm, T) {
  const o = D.oc, c = hm.cat, live = () => hm.tr === T && T.ph !== 'end'; D.pal = c; D.pullOn = 0; const gx = () => c.x / TS + T.s * 0.7; D.say('我來！', 1.2); for (let k = 0; k < 9 && live() && !D.brk; ) { D.route(gx() + T.s * 0.12, T.z); for (let u = 0; u < 0.3 && live();) { const dt = yield; u += dt; k += dt; if (T.eye === 2) { o.moving = o.running = false; o.play = { n: 'crouch', o: { eo: 1.3, lid: 0 }, k: 3 }; continue; } if (D.step(dt, 90)) break; } if (Math.abs(D.X - gx()) < 0.35 && Math.abs(D.Z - T.z) < 0.16) break; }
  if (live() && Math.abs(D.X - gx()) < 0.5 && Math.abs(D.Z - T.z) < 0.3) { D.still = 1; T.oc = D; D.pullOn = 1; o.dir = T.s < 0 ? 'right' : 'left'; let u = 0; SFX.play('meowO'); while (live() && !D.brk) { const dt = yield; u = Math.min(1, u + dt / 0.18); o.moving = o.running = false; o.x = lerp(o.x, gx() * TS, u); o.y = lerp(o.y, T.z * TS, u); const e = T.eye === 2; if (e && T.still > 0.3) o.t -= dt; o.play = tugPose(e ? 0.5 : T.pu, e ? 0 : o.t, T.s < 0 ? 0.1 : Math.PI - 0.1, e ? { eo: 1.3, lid: 0, pu: 0.22, arc: 0, er: 0.15, el: 0.15 } : { np: 0.32 - 0.1 * T.pu }); } D.pullOn = 0; if (T.win) { yield* D.wait(0.75, () => { o.play = { n: 'flump', o: { xx: 0, eo: 0.03, arc: 0.6, smile: 1 }, psi: T.s < 0 ? 0.3 : Math.PI - 0.3, k: 3 }; }); } D.still = 0; } D.pal = null; o.play = null;
}

// ================= 撲上去：捲成一團 =================
function pounceStart(hm, rv, sure) {
  const c = hm.cat, o = rv.oc, ok = sure || rv.back(c), h = o.h || 0; if (hm.tr || c.jump) return false; c.box = null; c.pose = null; hm.grab = null; rv.lastBy = rv.eng ? 'oc' : 'cat';
  let m = [o.x / TS, o.y / TS]; if (h > 0.3) { const p = rv.spot ? rv.spot.g : rv.freeAt(m[0], m[1] + 0.8); m = p; } const P = hm.tr = { k: 'puff', ph: 'leap', t: 0, m, ok, fr: [c.x, c.y, c.h || 0, o.x, o.y, h], sk: () => [], skill() { }, tick(hm2, dt) { pounceTick(hm, rv, this, dt); } }; void P; SFX.play('jump'); if (sure !== 1) CATV.say('mew', { vol: 0.7 }); if (!ok) rv.begin('dodge', rvDodge(rv, c)); return true;
}
function* rvDodge(rv, c) { const o = rv.oc, hm = rv.hm, a = Math.atan2(o.y - c.y, o.x - c.x); rv.say('咻——', 0.9); for (const d of [1.3, -1.3, 0.9, -0.9, 0]) for (const r of [1.1, 0.85, 1.4]) { const x = rv.X + Math.cos(a + d) * r, z = rv.Z + Math.sin(a + d) * r; if (hm.fl(z) !== rv.fl || !HomeDuo.prototype.ok.call(rv, x, z) || rv.wall(rv.X, rv.Z, x, z)) continue; yield* rv.leap(x, z, 0, { now: 1, dur: 0.3, top: 0.5 }); rv.fa = Math.atan2(c.y - o.y, c.x - o.x); yield* rv.wait(0.35, () => { o.play = { n: 'sit', o: { np: 1.05, smile: 1, eo: 0.6, lid: 0.4 }, psi: rv.fa, k: 2 }; }); return; } }
function pounceTick(hm, rv, P, dt) {
  const c = hm.cat, o = rv.oc; P.t += dt; c.t += dt; c.moving = false; c.running = false;
  if (P.ph === 'leap') {
    const T = 0.26, k = clamp(P.t / T, 0, 1), tx = P.ok ? P.fr[3] : P.fr[0] + (P.fr[3] - P.fr[0]) * 1.0, tz = P.ok ? P.fr[4] : P.fr[1] + (P.fr[4] - P.fr[1]) * 1.0, q = P.ok ? 0.72 : 1; c.x = lerp(P.fr[0], tx, k * q); c.y = lerp(P.fr[1], tz, k * q); c.h = lerp(P.fr[2], P.fr[5], k) + Math.sin(k * Math.PI) * 0.34; c.dir = tx < P.fr[0] ? 'left' : 'right'; c.play = { n: 'bow', o: { px: -9, py: 13, cx: 8.4, cy: 15, ax: 19, ay: 11, bx: 18, by: 10, dx: -15, ex: -16, eo: 1.2, arc: 0, np: 0.7, tb: 0.5, mo: 0.4 }, psi: tx < P.fr[0] ? Math.PI - 0.2 : 0.2, k: 5 };
    if (k >= 1) { P.t = 0; if (P.ok) { P.ph = 'dust'; hm.gone = true; rvPuff(rv, P.m[0], P.m[1], 1.05); rv.begin('puffed', (function* () { while (hm.tr === P) yield; })()); SFX.play('yowl'); SFX.play('hiss'); vibrate([30, 40, 30, 40, 30]); hm.noise(P.m[0] * TS, P.m[1] * TS, 4.6 * TS, 'rv'); } else { P.ph = 'miss'; c.h = 0; c.top = false; SFX.noise(0.18, { vol: 0.1, freq: 700 }); hm.fx.text(c.x, c.y - 8, '撲空了！', '#cfe0ff', 1, 0.7); } } return;
  }
  if (P.ph === 'miss') { const k = clamp(P.t / 0.5, 0, 1), dx = P.fr[3] - P.fr[0], dz = P.fr[4] - P.fr[1], l = Math.hypot(dx, dz) || 1, st = 26 * (1 - k) * dt, nx = c.x + dx / l * st, nz = c.y + dz / l * st; c.h = 0; if (!c.hits(hm, nx, nz)) { c.x = nx; c.y = nz; } c.play = { n: 'crouch', o: { np: 0.2, eo: 0.04, arc: -0.4, cy: 6.4 }, psi: dx < 0 ? Math.PI - 0.2 : 0.2, k: 4 }; if (k >= 1) { hm.tr = null; c.play = null; c.top = false; c.h = 0; if (!hm.run.flags.rvMiss) { hm.run.flags.rvMiss = 1; UI.toast('牠看到你了，閃得很快。繞到牠背後，或趁牠在忙的時候再撲', 3400); } } return; }
  // 捲成一團：時間到了，兩隻貓從兩邊滾出來，花飛到半空中
  c.x = P.m[0] * TS; c.y = P.m[1] * TS; c.h = 0; c.top = false; o.x = c.x; o.y = c.y; o.h = 0; hm.focus = { x: clamp(P.m[0], 2.1, hm.W - 2.1), z: P.m[1], zoom: 0.86 }; if (P.t < 1.05) return; hm.gone = false; hm.focus = null; hm.tr = null; c.play = null; c.inv = 0.5;
  const s = P.fr[0] < P.fr[3] ? -1 : 1, a = rv.freeAt(P.m[0] + s * 0.62, P.m[1]), b = rv.freeAt(P.m[0] - s * 0.62, P.m[1] - 0.1), had = rv.oc.carry.length > 0 || c.carry.some(q => q.pot === rv.f); c.x = a[0] * TS; c.y = a[1] * TS; c.dir = s < 0 ? 'right' : 'left'; o.x = b[0] * TS; o.y = b[1] * TS; rv.fa = s < 0 ? Math.PI : 0; o.play = null; rv.eng = null; rv.busyT = 0;
  if (sureHp(rv, P)) rv.hp--; hm.stats.rvPounce = (hm.stats.rvPounce || 0) + 1; if (had) { c.carry = c.carry.filter(q => q.pot !== rv.f); rvPop(hm, rv, P.m, s); } rv.cool = 3; rv.begin('daze', rv.dazed(had ? 1.7 : 2.2)); if (!had) rv.say('喵嗚……', 1.4);
}
const sureHp = (rv, P) => P.ok && rv.job !== 'x';
// 花飛出來：掉在附近的空地板上（比較靠近花喵那一邊）
function rvPop(hm, rv, m, s) { let b = null, bs = 1e9; for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, r = 1.05 + Math.random() * 0.9, x = m[0] + Math.cos(a) * r, z = m[1] + Math.sin(a) * r * 0.8; if (hm.fl(z) !== hm.fl(m[1]) || hm.room(z) !== hm.room(m[1]) || !HomeDuo.prototype.ok.call(rv, x, z) || rv.wall(m[0], m[1], x, z) || hm.F.some(q => x > q.x0 - 0.1 && x < q.x1 + 0.1 && z > q.z0 - 0.1 && z < q.z1 + 0.1)) continue; const w = -Math.cos(a) * s * -0.35 + Math.random() * 0.5; if (w < bs) { bs = w; b = [x, z]; } } if (!b) b = rv.freeAt(m[0], m[1] + 0.5); rv.toss(m[0], m[1], b[0], b[1]); hm.fx.text(m[0] * TS, m[1] * TS - 10, '花飛出來了！', RV_GOLD, 1.3, 1.0); }
// 一團煙：畫在畫面上（rvPuffDraw）
function rvPuff(rv, x, z, T) { rv.puff = { x, z, t: 0, T }; rv.hide = 1; }
HomeRival.prototype.puffTick = function (dt) { const p = this.puff; p.t += dt; if (Math.floor(p.t * 9) !== Math.floor((p.t - dt) * 9)) SFX.noise(0.05, { vol: 0.07, freq: 500 + Math.random() * 900 }); if (p.t > p.T) { this.puff = null; this.hide = 0; if (p.end) p.end(); } };
// 跟橘貓撲成一團：花也會飛出來
HomeRival.prototype.puffWith = function (D) {
  const hm = this.hm, me = this, m = [(this.X + D.X) / 2, (this.Z + D.Z) / 2], s = D.X < this.X ? -1 : 1, had = this.pst() === 'oc'; D.quit(); D.release(); D.mouth = null; rvPuff(this, m[0], m[1], 1.0); D.begin('puffed', (function* () { D.al = 0; D.still = 1; let k = 0; while (k < 1.0) k += yield; D.al = 1; const p = me.freeAt(m[0] + s * 0.62, m[1]); D.put(p[0], p[1]); D.oc.carry = D.oc.carry.filter(q => q.pot !== me.f); yield* D.wait(1.3, () => { D.oc.play = { n: 'flump', psi: s < 0 ? 0.3 : Math.PI - 0.3, k: 3 }; }); D.still = 0; D.oc.play = null; yield* D.back(); })());
  this.begin('puffed', (function* () { let k = 0; while (k < 1.0) k += yield; const p = me.freeAt(m[0] - s * 0.62, m[1]); me.put(p[0], p[1]); if (had) rvPop(hm, me, m, s); yield* me.dazed(1.2); })()); SFX.play('yowl'); hm.noise(m[0] * TS, m[1] * TS, 4.4 * TS, 'rv');
};

// ---------- 哈氣：把牠嚇退一步 ----------
function hissAt(hm, rv) { const c = hm.cat, o = rv.oc, a = Math.atan2(o.y - c.y, o.x - c.x); rv.hissC = 3.6; hm.pawT = 0.7; c.play = { n: 'hiss', o: { mo: 0.95, cx: 7.6 }, psi: a, k: 4 }; c.dir = Math.cos(a) < 0 ? 'left' : 'right'; SFX.play('hiss'); hm.fx.text(c.x, c.y - 8, '嘶——！', '#ffe2a8', 0.9, 0.75); hm.noise(c.x, c.y, 2.8 * TS, 'cat'); if (o.jump || rv.held || rv.eng) return; rv.begin('flinch', (function* () { rv.fa = a + Math.PI; let k = 0; while (k < 0.32) { const dt = yield; k += dt; const x = o.x + Math.cos(a) * 46 * dt, y = o.y + Math.sin(a) * 46 * dt; if (HomeDuo.prototype.ok.call(rv, x / TS, y / TS)) { o.x = x; o.y = y; } o.play = { n: 'hiss', o: { px: -8.4, cx: 4.6, eo: 0.05, arc: -0.4, np: 0.7 }, psi: rv.fa, k: 4 }; } yield* rv.wait(rv.C.brave ? 0.5 : 1.0, () => { o.play = { n: 'hiss', o: { ny: Math.sin(rv.t * 3) * 0.1 }, psi: rv.fa, k: 2 }; }); o.play = null; })()); }

// ================= 貓貓拳：橘貓去擋牠 =================
function* rvBlock(D, hm) {
  const R = rvLive(hm); if (!R) { D.say('咦？走了？'); return; } const o = D.oc, q = R.oc; let k = 0;
  while (k < 18 && !D.brk && R.on && !R.over) { if (R.cut_ && !R.cut_.lift && !R.cut_.back) { yield* rvDoor(D, hm); k += 1; continue; } if (R.off || R.held || R.hide || q.jump || (q.h || 0) > 0.3 || hm.tr && hm.tr.k === 'tug') { k += yield; if (Math.hypot(D.X - R.X, D.Z - R.Z) < 1.6 || R.held || R.off) { D.sit({ np: 1.1, hp: 0.3, eo: 1.05 }, D.face3(R.X, R.Z)); continue; } } if (D.fl !== R.fl) { yield* D.to(R.X, R.Z, 84); k += 1; continue; } const s = D.X < R.X ? -1 : 1, g = [[s, 0], [-s, 0], [s, 0.1], [-s, 0.1]].map(([u, v]) => [R.X + u * 0.84, R.Z + v]).find(p => D.ok(p[0], p[1])) || [R.X, R.Z + 0.9]; if (Math.hypot(D.X - g[0], D.Z - g[1]) < 0.22 && Math.abs(D.Z - R.Z) < 0.2) break; D.pal = q; D.route(g[0], g[1]); for (let u = 0; u < 0.3;) { const dt = yield; u += dt; k += dt; if (D.step(dt, 88)) break; } }
  if (D.brk || !R.on || R.over || Math.hypot(D.X - R.X, D.Z - R.Z) > 1.25 || R.held || R.hide || q.jump) { D.pal = null; return; } const T = (R.C.fightT || 12) * D.mul; D.timer(T); D.still = 1; o.dir = R.X > D.X ? 'right' : 'left'; R.engage(D, T); D.onQuit = () => { if (R.eng === D) R.eng = null; D.pal = null; D.still = 0; }; hm.stats.rvBlock = (hm.stats.rvBlock || 0) + 1; if (!hm.run.flags.rvBox) { hm.run.flags.rvBox = 1; UI.toast('橘貓把牠纏住了！牠現在看不到你，去拿花，或從背後撲牠', 3800); }
  while (D.left > 0 && !D.brk && R.eng === D) { const dt = yield; rvBox(D, R, dt); } const w = R.eng === D; D.onQuit(); D.onQuit = null; o.play = null; if (w && !D.brk) { R.begin('look', R.wait(0.5)); }
}
HomeRival.prototype.engage = function (D, T) { const me = this, s = D.X < this.X ? 1 : -1; if (this.pst() === 'rv') { this.drop(this.X + s * 0.78, this.Z + 0.04); this.say('（先放下來）', 1.1); } this.eng = D; this.busyT = T; this.bx = 0; this.begin('fight', (function* () { let k = 0; while (k < T + 1 && me.eng === D && !me.brk) k += yield; me.eng = null; me.busyT = 0; me.oc.play = null; })()); this.still = 1; };
// 兩隻一起演：互瞪 → 貓貓拳 → 假裝舔毛 → 再來
function rvBox(D, R, dt) {
  const o = D.oc, q = R.oc, s = q.x > o.x ? 1 : -1, t = R.bx = (R.bx || 0) + dt, p = t % 5.2, a = s > 0 ? 0.12 : Math.PI - 0.12, b = s > 0 ? Math.PI - 0.12 : 0.12; o.moving = o.running = q.moving = false; const gx = q.x - s * (p < 0.95 ? 0.86 : p < 3.4 ? 0.7 : 0.84) * TS; o.x += (gx - o.x) * Math.min(1, dt * 8); o.y += (q.y - o.y) * Math.min(1, dt * 8); R.fa = b;
  if (p < 1.1) { const h = k => ({ n: 'hiss', o: { ny: Math.sin(t * 2.4 + k) * 0.1, py: 15.2 + Math.sin(t * 9 + k) * 0.18, mo: p < 0.5 ? 0.8 : 0.1 }, k: 2 }); o.play = Object.assign(h(0), { psi: a }); q.play = Object.assign(h(2), { psi: b }); }
  else if (p < 3.5) { const u = (p - 1.1) * 5.4, i = Math.floor(u), f = u - i, hit = i % 2, w = Math.sin(Math.min(1, f * 1.5) * Math.PI), P = (on, psi, k) => ({ n: 'swat', o: { ax: on ? 9.6 + 8.6 * w : 6.6, ay: on ? 14.6 + 3.6 * Math.sin(f * 5.5) : 11.5, cx: on ? 3.0 : 0.6, np: on ? 0.95 : 1.1, hp: on ? 0.05 : 0.3, hr: Math.sin(t * 11 + k) * 0.05 }, psi, k: 6 }); o.play = P(!hit, a, 0); q.play = P(!!hit, b, 2); if (i !== R.bi) { R.bi = i; if (D.near()) { SFX.noise(0.04, { vol: 0.09, freq: 1300 + (i % 3) * 300 }); if (i % 3 === 0) R.hm.fx.text((o.x + q.x) / 2, o.y - 9, pick(['啪！', '啪啪！', '喵！']), '#ffe2a8', 0.5, 0.72); } } }
  else { const g = { n: 'groom', o: { lick: 1, eo: 0.5 }, k: 1.4 }; o.play = Object.assign({}, g, { psi: s > 0 ? 0.9 : Math.PI - 0.9 }); q.play = Object.assign({}, g, { psi: s > 0 ? Math.PI - 0.9 : 0.9 }); if (p > 3.9 && !R.bg) { R.bg = 1; D.say('（……假裝沒事）', 1.2); } } if (p < 1) R.bg = 0;
}
// 先去把花叼起來
function* rvFetch(D, hm) {
  const R = rvLive(hm); if (!R) return; const f = R.f, o = D.oc; if (R.pst() === 'floor') { for (let k = 0; k < 8 && R.pst() === 'floor' && !D.brk;) { D.route(f.x + (D.X < f.x ? -0.3 : 0.3), f.z); for (let u = 0; u < 0.3;) { const dt = yield; u += dt; k += dt; if (D.step(dt, 84)) break; } if (Math.hypot(D.X - f.x, D.Z - f.z) < 0.5) break; } } else { const P = D.perch(R.vase, 0.4) || D.perch(R.vase, 0.55); if (!P) return; if (!(yield* D.to(P.g[0], P.g[1], 76)) || D.brk) return; if (P.h) yield* D.leap(P.p[0], P.p[1], P.h); o.dir = R.vase.x > D.X ? 'right' : 'left'; D.sit({ np: 0.9 }, D.face3(R.vase.x, R.vase.z), 'sniff'); yield* D.wait(0.5); }
  if (D.brk || !f.avail || Math.hypot(f.x - D.X, f.z - D.Z) > 1.2) { if (!D.brk) D.say('啊，慢了一步……'); return; } f.avail = false; f.loose = 0; o.carry = o.carry.concat([{ t: f.t, fresh: f.fresh, pot: f }]); hm.got++; SFX.play('pick'); D.say('叼到了！', 1.4); hm.stats.ocHome = (hm.stats.ocHome || 0) + 1; yield* D.wait(0.2);
}
function rvOrders(D, hm, R) {
  const s = R.pst(), L = R.C.orders ? R.C.orders(R, D, hm) : []; if (!L.some(o => o.id === 'rvblock')) L.push({ id: 'rvblock', name: '擋住牠', desc: `跟${R.name}打貓貓拳，牠就沒空理你`, lines: ['交給我！', '你先走！', '看我的貓貓拳！'], go: rvBlock, why: R.held ? '牠被人抱走了' : R.C.noBlock || '' }); if (!L.some(o => o.id === 'rvgrab') && (s === 'vase' || s === 'floor') && !D.oc.carry.length) L.push({ id: 'rvgrab', name: '搶先去叼', desc: `去把綁金緞帶的${FLOWERS[R.f.t].name}叼回來`, lines: ['我去叼！', '我跑得比較快！'], go: rvFetch }); return L.filter(Boolean).map(o => Object.assign({ ok: !o.why }, o, o.why ? { desc: o.why, ok: false } : {}));
}

// ================= 被人請出去 =================
function* rvEvict(n, hm, rv, V) {
  const c = rv.oc, i = hm.run.flags['rvO_' + n.key] || 0, say = (L, d) => n.talk(L[i % L.length], d), seat = dt => { if (n.sitK > 0 || n.wantSit) n.seatStep(dt); }; hm.run.flags['rvO_' + n.key] = i + 1; n.setEmote('ex', 1.2); SFX.play('ex'); say(V.see, 2.1); const up = n.sitK > 0.5; n.blind = false; n.half = 0.3; n.range = 1.6 * TS; yield* n.wait(1.15, dt => { seat(dt); n.feel('shock', up ? (hm.D.id === 'mansion' ? 'deskup' : 'sofa') : 'idle'); if (!up) { n.ang = angTurn(n.ang, Math.atan2(c.y - n.y, c.x - n.x), dt * 6); n.dir = angToDir(n.ang); n.turning = 0.1; } }); if (n.sitK > 0) yield* n.rise(); n.blind = true;
  const s = n.standBy(hm, rv.X, rv.Z); yield* n.go(s[0], s[1], 1.35); n.face(c.x, c.y); yield* n.wait(0.7, () => n.feel('tender', 'give')); rv.held = n; c.und = null; SFX.play('meowR'); say(V.hug, 2.4); yield* n.wait(1.6, () => n.feel('tender', 'hug'));
  if (V.out === 'keep') { yield* n.wait(7, () => n.feel('love', 'hug')); rv.put(...rv.freeAt(n.x / TS + 0.6, n.y / TS + 0.3)); rv.held = null; rv.hp -= 2; say(V.bye, 2); }
  else if (V.out === 'lift') {
    const f = hm.fl(n.y / TS).i, P = MN_LIFT[f], L = hm.lift; yield* n.go(P.x - 0.12, P.f + 0.55, 1.2); yield* n.turn(-Math.PI / 2); if (!(hm.tr && hm.tr.k === 'lift')) { L.at = f; L.go = null; } yield* n.wait(0.6, () => n.feel('calm', 'give')); rv.held = null; rv.still = 1; Object.assign(c, { x: P.x * TS, y: P.z * TS, h: 0.62, dir: 'down', play: { n: 'sit', o: { np: 0.95, lid: 0.5, eo: 0.6, hy: 0.4 }, psi: 1.3, k: 1.4 } }); rv.lifted = 1; yield* n.wait(0.9, () => n.feel('calm', 'bow')); SFX.tone(1568, 0.3, { vol: 0.09, type: 'sine' }); let k = 0; yield* n.wait(0.9, dt => { k = Math.min(1, k + dt * 2.6); L.sh = Math.max(L.sh, k); n.feel('calm', 'waitb'); if (k >= 1) rv.off = true; }); rv.off = true; [0, 0.16, 0.32].forEach(d => SFX.tone(96, 0.12, { delay: d, vol: 0.08, type: 'sawtooth', to: 80 })); say(V.bye, 2.2); yield* n.wait(1.4, () => n.feel('smile', 'bow')); rvGone(rv);
  } else {
    const dx = hm.D.doorX || hm.D.gate.x; yield* n.go(dx, hm.L - 0.85, 1.2); yield* n.turn(Math.PI / 2); hm.doorT = 1; SFX.play('door'); yield* n.wait(0.55, () => n.feel('tender', 'hug')); rv.held = null; rv.still = 1; Object.assign(c, { x: dx * TS, y: (hm.L + 0.75) * TS, h: 0, dir: 'up', play: { n: 'sit', o: { np: 1.0, lid: 0.45, eo: 0.6, ty: 0.6 }, psi: -1.0, k: 2 } }); SFX.play('meowR'); say(V.bye, 2.2); yield* n.wait(1.7, () => n.feel('smile', 'wave')); c.play = null; let u = 0; yield* n.wait(1.1, dt => { u = Math.min(1, u + dt / 1.0); c.moving = true; c.dir = 'right'; c.x += 30 * dt; rv.al = 1 - u; n.feel('smile', 'wave'); }); c.moving = false; rv.off = true; hm.doorT = 0; SFX.play('door'); rvGone(rv);
  }
  n.blind = false; n.half = n.half0; n.range = n.range0; n.pin = 0; rv.by = null; n.rs = 0; n.rq = 0; if (n.eyes0) n.eyes0(); yield* n.wait(0.4);
}
function rvGone(rv) { rv.on = false; rv.off = true; rv.job = 'gone'; rv.over = rv.over || 0.01; rv.script = null; rv.win('evict'); if (rv.C.onEvict) rv.C.onEvict(rv); }
