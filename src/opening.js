// ================= 片頭：像動畫電影的開場 =================
// 鏡頭放低，停在美玲花坊門口。花喵翹著短尾巴走進來，在花盆旁邊坐下，左看右看、瞇眼喵一聲，
// 站起來聞花、叼走、跟你對到眼、愣住……然後一溜煙跑掉。再慢慢晃回來，撲通躺下伸懶腰、打滾、抬頭看你，滾累了就蜷成一圈睡。
const OPSET = { cx: 6.35, cz: 7.55, px: 8.2, pz: 7.42 };
const OP_FLOWERS = ['rose', 'hydrangea', 'sunflower', 'lisianthus', 'tulip'];
function* opGo(S, x, z, sp, run) {
  const c = S.cat; c.play = null; c.running = !!run; c.moving = true;
  for (;;) { const dx = x * TS - c.x, dy = z * TS - c.y, d = Math.hypot(dx, dy), s = sp * S.dt; if (d <= s + 0.01) { c.x = x * TS; c.y = z * TS; break; } c.x += dx / d * s; c.y += dy / d * s; c.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); yield 0; }
  c.moving = false; c.running = false;
}
function opPose(S, n, o, k, psi) { S.cat.play = { n, o, k, psi }; }
function* opClip(S, clip) { const p = S.cat.play = { clip }; while (!p.done) yield 0; }
function opSay(S, t, dur = 1.1) { S.cap = { t, k: 0, dur }; if (/^喵/.test(t)) CATV.say('hua', { vol: 0.55 }); }
function* opShow(S) {
  const c = S.cat, P = OPSET; let n = 0;
  for (;;) {
    S.pot = { t: OP_FLOWERS[n % OP_FLOWERS.length], avail: true, x: P.px * TS, y: P.pz * TS, pop: 0 };
    if (n === 0) { c.x = 2.6 * TS; c.y = 8.3 * TS; c.carry = []; yield 0.5; } else yield 0.4;
    // 走進來、坐好
    yield* opGo(S, P.cx, P.cz, 27); c.dir = 'right';
    opPose(S, 'sit', { cam: 0.7 }, 1); yield 1.3;
    // 左看看、右看看：有沒有人
    opPose(S, 'sit', { look: -1, er: -0.2, np: 1.25 }, 1.8); yield 0.95; opPose(S, 'sit', { look: 1, el: -0.2, np: 1.25 }, 1.8); yield 0.95;
    // 沒事沒事：瞇眼喵
    opPose(S, 'sit', { cam: 0.9 }, 1.4); yield 0.55; opPose(S, 'sit', Object.assign({ cam: 0.9 }, BIGMEOW), 1.7); opSay(S, '喵～'); yield 0.7; opPose(S, 'sit', Object.assign({ cam: 0.85 }, WIDE), 1.2); yield 0.9;
    // 前腳搭上花盆聞一聞
    yield* opGo(S, P.px - 0.98 * CZ, P.cz + 0.01, 22); opPose(S, 'reach', { np: 0.86 }, 0.9, 0.2); yield 0.75;
    opPose(S, 'reach', { np: 0.62, hp: -0.25, nl: 9.2, sniff: 1, eo: 0.35, lid: 0.35 }, 0.9, 0.2); yield 1.5;
    // 叼走
    opPose(S, 'reach', { np: 0.55, hp: -0.3, nl: 9.8, mo: 0.8, eo: 0.6 }, 1.5, 0.2); yield 0.24; S.pot.avail = false; c.carry = [{ t: S.pot.t }]; S.burst = 0.0001; opPose(S, 'reach', { np: 1.0, hp: 0.08 }, 1.5, 0.2); yield 0.5;
    opPose(S, 'stand', { cam: 0.4 }, 1.2, 0.35); yield 0.45;
    // 跟你對到眼：愣住、耳朵往後
    opPose(S, 'stand', { cam: 1, hr: 0.06, eo: 1.25, lid: 0, pu: 1, er: 0.7, el: 0.7, tb: 1.3, np: 1.0 }, 2.0, 0.5); opSay(S, '！', 0.9); yield 1.05;
    // 一溜煙跑掉
    opPose(S, 'crouch', { cam: 0.5, eo: 1.2, lid: 0, pu: 1, er: 0.6, el: 0.6 }, 1.8, 0.2); yield 0.24; yield* opGo(S, 12.6, 8.1, 66, true); c.carry = []; yield 0.9;
    // 沒事一樣晃回來，撲通躺下
    n++; c.x = 2.4 * TS; c.y = 8.5 * TS; yield* opGo(S, 6.5, 7.95, 25); c.dir = 'right';
    S.pot = { t: OP_FLOWERS[n % OP_FLOWERS.length], avail: true, x: P.px * TS, y: P.pz * TS, pop: 0.0001 };
    yield* opClip(S, 'flop'); yield* opClip(S, 'roll'); yield* opClip(S, 'sideLook');
    // 滾累了，繞成一圈睡著，醒來打呵欠、伸懶腰
    yield* opClip(S, 'curlDown'); yield* opClip(S, 'stretch');
    c.x = c.x; n = n; S.loop = true;
  }
}
{
  const _up = TitleScene.prototype.update;
  TitleScene.prototype.update = function (dt) {
    if (!R3.on) return _up.call(this, dt);
    this.t += dt; this.dt = dt; const c = this.cat; c.home = true;
    if (!this.show) { this.show = opShow(this); this.w = 0; c.pose = null; }
    this.w -= dt; let guard = 0; while (this.w <= 0 && guard++ < 20) { const r = this.show.next(); if (!r.value) { this.w = 0; break; } this.w += r.value; }
    c.t += dt;
    if (this.cap) { this.cap.k += dt; if (this.cap.k > this.cap.dur) this.cap = null; }
    if (this.pot && this.pot.pop > 0 && this.pot.pop < 1) this.pot.pop = Math.min(1, this.pot.pop + dt * 2.4);
    this.petals3 = this.petals3 || []; if (Math.random() < dt * 3.2) this.petals3.push({ x: rnd(-40, R3.W || 400), y: -10, vx: rnd(10, 30), vy: rnd(26, 50), c: Math.random() < 0.7 ? '#ff9fbb' : '#fff6f0', ph: rnd(0, 6), s: rnd(0.7, 1.35) });
    if (this.burst) { this.burst = 0; const p = this.pot, col = (FLOWERS[p.t] || {}).col || '#ff9fbb'; for (let i = 0; i < 14; i++) this.bits.push({ x: p.x / TS + rnd(-0.2, 0.2), y: rnd(0.8, 1.22) * CZ, z: p.y / TS + 0.1, vx: rnd(-1, 1), vy: rnd(0.4, 1.7), c: col, t: 0, ph: rnd(0, 6) }); }
    for (const p of this.petals3) { p.ph += dt * 2.5; p.x += (p.vx + Math.sin(p.ph) * 14) * dt; p.y += p.vy * dt; } this.petals3 = this.petals3.filter(p => p.y < (R3.H || 900) + 20);
    this.bits = (this.bits || []).filter(b => { b.t += dt; b.vy -= 2.2 * dt; b.vy = Math.max(b.vy, -0.7); b.x += (b.vx * Math.exp(-b.t * 1.5) + Math.sin(b.ph + b.t * 5) * 0.15) * dt; b.y = Math.max(0.02, b.y + b.vy * dt); return b.t < 3.2; });
    Cam.follow(7.5 * TS, 8 * TS, this.map, dt, false);
  };
}
TitleScene.prototype.render3D = function () {
  const st = R3.stage('night'); if (!st) { R3.blank(); R3.ovBegin(); return; }
  const F = R3.newFrame(), t = this.t, c = this.cat; this.bits = this.bits || [];
  // 鏡頭：一開始遠一點，慢慢推近；跟著貓輕輕晃
  const asp = Math.min(1, GL3.cssW / GL3.cssH), push = smooth(clamp(t / 7, 0, 1)), W = lerp(6.0, 4.1, push) * (0.27 + 0.73 * CZ), dist = (W / 2) / (Math.tan(R3.fov / 2) * asp), tx = clamp(c.x / TS, 5.6, 9.2); this.cx = this.cx === undefined ? 7.2 : this.cx + (lerp(7.1, tx, 0.4) - this.cx) * Math.min(1, R3.dt * 1.6);
  R3.pitch = 0.15; R3.follow(7.5, 8, R3.dt, true, { w: 8.6, zmin: 7.2, zmax: 45 }, G.maps.night); const vh = W / asp;
  GL3.camera(this.cx + Math.sin(t * 0.23) * 0.06, vh * 0.17 + Math.sin(t * 0.31) * 0.03, 7.6, dist, R3.pitch, R3.fov); R3.cam.x = this.cx; R3.cam.z = 9;
  CAT_PX = 8;
  for (const b of st.blocks) b.fade += (1 - b.fade) * 0.1;
  const L = []; for (const l of st.lamps) L.push({ x: l.x, y: l.y - 0.1, z: l.z + 0.25, r: 5.4, c: WARM_HI, pri: 1 });
  L.push({ x: 7.5, y: 1.25, z: 5.75, r: 3.4, c: [1.1, 0.58, 0.72], pri: 0.6 }, { x: 7.4, y: 2.6, z: 10.2, r: 5.2, c: [0.85, 0.72, 0.62], pri: 3 });
  for (const p of this.pots) { if (Math.abs(p.y / TS - 7) < 5 && p.x / TS > 5.6 && p.x / TS < 9.6) continue; pushSprite(F.sprites, ART.pot(p, this.potCtx), p.x, p.y + 0.5); shadowAt(F, p.x, p.y + 0.4, 0.7, 0.28); }
  const P = this.pot;
  if (P) { const k = P.pop > 0 && P.pop < 1 ? 1 + Math.sin(P.pop * Math.PI * 2.2) * 0.14 * (1 - P.pop) : 1, a = Object.assign({}, ART.pot({ t: P.t, avail: P.avail }, this.potCtx)); const pz = 1.12 * CZ; a.w *= pz; a.h *= pz * k; a.lift *= pz; pushSprite(F.sprites, a, P.x, P.y, { minLight: [0.42, 0.4, 0.46] }); shadowAt(F, P.x, P.y, 0.85 * CZ, 0.32 * CZ); if (P.avail) glowQuad(F.glow, P.x / TS, 1.0 * CZ, P.y / TS + 0.05, 0.82 * CZ, [1, 0.85, 0.7, 0.14 + 0.05 * Math.sin(t * 2)]); }
  catSprites(F, c, { minLight: [0.68, 0.64, 0.66] });
  for (const b of st.bushes) { const a = ART.bush(b.k); F.bushes.push(billboard(a.img, b.x, b.z, a.w * b.s, a.h * b.s, { flip: b.flip, lift: a.lift * b.s })); }
  for (const l of st.lamps) { glowQuad(F.glow, l.x, l.y - 0.08, l.z + 0.15, 1.1, [1, 0.75, 0.42, 0.5]); glowQuad(F.glow, l.x, l.y - 0.08, l.z + 0.16, 0.28, [1, 0.95, 0.8, 0.95]); }
  for (const w of st.windows) F.lit.push(winQuad(w, w.id === 'wang4' ? TEX.litTv : TEX.litWarm, { unlit: 1, alphaTest: 0 }));
  for (const b of this.bits) groundQuad(F.flat, b.x, b.z, 0.09, 0.06, b.ph + b.t * 4, hexRGBA(b.c, clamp(3.2 - b.t, 0, 1)), b.y);
  // 螢火蟲
  for (let i = 0; i < 9; i++) { const a = t * (0.35 + i * 0.05) + i * 2.1, gl = Math.sin(t * 1.7 + i * 2.4); if (gl > 0) glowQuad(F.glow, 7.2 + Math.sin(a) * (1.4 + i * 0.16), 0.9 + Math.sin(a * 1.7 + i) * 0.55, 7.2 + Math.cos(a * 0.8) * 1.0, 0.075, [0.8, 1, 0.45, gl]); }
  R3.render(st, F, Object.assign({}, NIGHT_ENV, { points: R3.pickLights(L, NPL), spots: [] }), Object.assign({}, NIGHT_POST, { vig: 0.42 }));
  const g = R3.ovBegin(); if (!g) return;
  for (const p of this.petals3 || []) { g.save(); g.translate(p.x, p.y); g.rotate(p.ph); g.scale(p.s || 1, p.s || 1); g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, 4.5, 2.6, 0, 0, 7); g.fill(); g.restore(); }
  if (this.cap && c.rig) { const q = this.cap, k = Math.min(1, q.k / 0.16), out = clamp((q.dur - q.k) / 0.2, 0, 1), [sx, sy] = GL3.project(c.x / TS + (c.rig.faceX > 0 ? 0.5 : -0.5) * CZ, 1.62 * CZ, c.y / TS); CM.text(g, sx + 10, sy - 6 - k * 8, q.t, '#fff6e8', q.t === '！' ? 46 : 30, out, { rot: 0.08, stroke: '#24160d' }); }
};
// ---------- 標題字：手寫感的三個字，喵字長耳朵和短尾巴 ----------
function drawLogo(cv, t) {
  const d = Math.min(3, window.devicePixelRatio || 2), W = 340, H = 150; if (cv.width !== W * d) { cv.width = W * d; cv.height = H * d; } const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
  const pop = i => { const k = clamp((t - 0.35 - i * 0.16) / 0.55, 0, 1); return k <= 0 ? 0 : 1 + Math.sin(k * Math.PI * 1.6) * 0.3 * (1 - k) * (k < 1 ? 1 : 0) - Math.pow(1 - k, 3); };
  const ch = [['偷', 66, 92, -0.09, 84, '#fff3dc'], ['花', 166, 84, 0.04, 94, '#ff9fbe'], ['喵', 270, 92, 0.07, 88, '#ffd98a']];
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  ch.forEach(([s, x, y, r, sz, col], i) => {
    const k = pop(i); if (k <= 0.01) return; const bob = Math.sin(t * 1.6 + i * 1.3) * 1.2; g.save(); g.translate(x, y + bob); g.rotate(r + Math.sin(t * 1.1 + i) * 0.012); g.scale(k, k); g.font = `900 ${sz}px ${BOLD_FONT}`;
    if (s === '喵') { // 耳朵跟尾巴
      for (const q of [-1, 1]) { const tw = Math.max(0, Math.sin(t * 2.3 + q)) > 0.96 ? 0.12 : 0; g.save(); g.translate(q * 24, -34); g.rotate(q * (0.16 + tw)); for (const [c2, w2, sc] of [['#24160d', 14, 1], ['#a97845', 0, 1], ['#ecb4a0', 0, 0.58]]) { g.beginPath(); g.moveTo(-13 * sc, 8); g.quadraticCurveTo(-7 * sc, -20 * sc, 0, -25 * sc + (1 - sc) * 4); g.quadraticCurveTo(8 * sc, -18 * sc, 13 * sc, 8); g.closePath(); if (w2) { g.strokeStyle = c2; g.lineWidth = w2; g.stroke(); } g.fillStyle = c2; g.fill(); } g.restore(); }
      const w = Math.sin(t * 3.1) * 5; for (const [c2, w2] of [['#24160d', 19], ['#8d7354', 10]]) { g.strokeStyle = c2; g.lineWidth = w2; g.lineCap = 'round'; g.beginPath(); g.moveTo(38, 32); g.quadraticCurveTo(58, 30, 60 + w * 0.4, 8 + w * 0.3); g.stroke(); } g.fillStyle = '#1f1712'; g.beginPath(); g.arc(60 + w * 0.4, 8 + w * 0.3, 6, 0, 7); g.fill();
    }
    g.strokeStyle = '#24160d'; g.lineWidth = 17; g.strokeText(s, 0, 3); g.strokeStyle = '#24160d'; g.lineWidth = 13; g.strokeText(s, 0, 0);
    const gr = g.createLinearGradient(0, -sz / 2, 0, sz / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, col); gr.addColorStop(1, shade(col, -0.12)); g.fillStyle = gr; g.fillText(s, 0, 0);
    if (s === '花') { g.save(); g.translate(40, -30); g.rotate(t * 0.5); for (let j = 0; j < 5; j++) { const a = j * 1.2566; g.fillStyle = '#24160d'; g.beginPath(); g.arc(Math.cos(a) * 9, Math.sin(a) * 9, 9.6, 0, 7); g.fill(); } for (let j = 0; j < 5; j++) { const a = j * 1.2566; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(Math.cos(a) * 9, Math.sin(a) * 9, 6.6, 0, 7); g.fill(); } g.fillStyle = '#ffd25a'; g.beginPath(); g.arc(0, 0, 5.2, 0, 7); g.fill(); g.restore(); }
    g.restore();
  });
}
{ const _m = UI.modal; UI.modal = function (...a) { this.modalEl.classList.remove('op'); return _m.apply(this, a); }; }
UI.title = function (onStart, save, onContinue) {
  if (!R3.on) return UI_title0.call(this, onStart, save, onContinue);
  const html = `<div class="op-top"><canvas class="op-logo" aria-hidden="true"></canvas><h1 class="sr">偷花喵</h1><p>白天招財貓，晚上偷花喵</p></div>
    <div class="op-foot">${save ? `<p class="op-note">上次玩到 <b>${esc(saveLabel(save))}</b>　現金 ${money(save.run.money || 0)}</p>` : `<p class="op-note">美玲的花店撐不過這個月了。四個晚上，叼鄰居家的花回來賣，湊出月底房租 NT$ 20,000。</p>`}</div>`;
  const btns = save ? [{ label: '重新開始', onClick: () => this.confirm('重新開始？', '上次的進度會被蓋掉，從第一個月重來。', '重新開始', '算了', ok => { if (ok) onStart(); else this.title(onStart, save, onContinue); }) }, { label: '繼續', primary: true, onClick: onContinue }] : [{ label: '開始', primary: true, onClick: onStart }];
  this.modal(html, btns, { cls: 'title' }); this.cardEl.classList.add('opening'); this.modalEl.classList.add('op'); this.cardEl.querySelector('.op-foot').appendChild(this.cardEl.querySelector('.btns'));
};
{
  const _r = TitleScene.prototype.render3D;
  TitleScene.prototype.render3D = function () {
    _r.call(this);
    const cv = document.querySelector('.op-logo');
    if (!cv) return;
    // 讀取模型較久時，標題仍按實際時間出現。從存檔畫面返回也要立即重繪。
    const now = performance.now();
    if (this.logoStart == null) this.logoStart = now;
    if (cv.lastPaint == null || now - cv.lastPaint > 60) {
      cv.lastPaint = now;
      drawLogo(cv, (now - this.logoStart) / 1000);
    }
  };
}
