// ================= 賣萌：鄰居也在同一格裡演 =================
// 以前右上角是一張鄰居的大頭照；現在人就站在貓旁邊，從叉腰瞪你，慢慢彎下腰、蹲下來、伸手摸你。
Object.assign(GEST, {
  // 蹲下來摸貓（CAST_PAT：小遊戲可以自己控制手什麼時候拍下去）
  petcat: t => { const d = CAST_PAT === null ? 0.5 + 0.5 * Math.sin(t * 5.5) : CAST_PAT; return { L: [12.0, 21.4 - d * 2.6, -2.4], R: [5.6, 13.4, 7.4], py: -6.6, ln: 0.42, hp: -0.1, px: 0.4 }; },
  lean: t => ({ L: [4.6, 14.2, -7.4], R: [4.6, 14.2, 7.4], py: -1.8, ln: 0.34, hp: -0.04 + Math.sin(t * 1.4) * 0.03, le: 0.8, re: 0.8 }),
  melt: t => ({ L: [7.4, 34.0, -6.2], R: [7.4, 34.0, 6.2], lo: 1, ro: 1, py: -5.2, ln: 0.2, hr: Math.sin(t * 3.4) * 0.15, pz: Math.sin(t * 3.4) * 0.9 }),
});
let CAST_PAT = null, RUB_CAST = 0, CAST_HAND = null;   // CAST_HAND：貓的頭頂在哪（人的身體座標），手才會剛好摸在頭上，不會插進臉裡
// 畫面上的一點（離腳底幾個單位）換成那個人的身體座標；r：手偏左右多少
function handTo(rig, dx, dy, r) {
  const [J] = rig.solve(), c = Math.cos(J.th), s = Math.sin(J.th), v = a => a[1] * c - a[2] * s, a = J.Ft[0], b = J.up[0], d = v(J.Ft), e = v(J.up), x = dx - J.P[0] - J.Rt[0] * r, y = dy - v(J.P) - v(J.Rt) * r, D = a * e - b * d; if (Math.abs(D) < 0.1) return null;
  let f = (x * e - b * y) / D, u = (a * y - x * d) / D; const l = Math.hypot(f, u - 13, r + 6.1); if (l > 18) { f *= 18 / l; u = 13 + (u - 13) * 18 / l; } return [Math.max(5, f), u + 15, r];
}
class CastMan {
  constructor(key) { this.key = key; this.h = Object.assign(new Human(PEOPLE[key] ? key : 'lin', 0, 0, 'left'), { live: true }); this.melt = 0; this.lt = 0; }
  // K：一格骨架單位要畫幾個 CSS px；(X, Y) 是腳底
  draw(g, X, Y, K, film) {
    const h = this.h; h.film = Object.assign({ k: 1.15, cam: 0.22, mouth: null }, film); const r = manRigOf(h); r.drive(h); const px = clamp(Math.round(K * (R3.dpr || 2) * 2) / 2, 2.5, 16), a = r.frame({ px });
    g.fillStyle = 'rgba(40,24,48,0.2)'; g.beginPath(); g.ellipse(X, Y - 0.4 * K, 11.5 * K, 2.7 * K, 0, 0, TAU); g.fill(); g.drawImage(a.img, X - MF.w * K / 2, Y - MF.base * K, MF.w * K, MF.h * K);
  }
}
// 心情 → 怎麼演。near：貓就在腳邊（蹭腳），可以伸手摸
const CAST_ALL = {}; const castOf = key => { const c = CAST_ALL[key] || (CAST_ALL[key] = new CastMan(key)); c.melt = 0; c.over = false; return c; };
function castMood(ex, near, t) {
  const slow = Math.floor(t * 0.4) % 2; return M_({ neutral: near ? 'doubt hips' : slow ? 'doubt cross' : 'doubt hips', smile: near ? 'smile lean' : 'smile mouth', heart: near ? 'love petcat' : slow ? 'love cheeks' : 'love heart', blush: 'shy scratch', tears: near ? 'moved petcat' : 'moved wipe', happy: near ? 'laugh petcat' : 'laugh clap', angry: 'angry hips', shock: 'shock mouth', phone: 'love phone', meat: 'happy give' }[ex] || 'smile idle');
}
CuteGame.prototype.castDraw = function (g, L, T, pw, ph, s) {
  const c = this.castM || (this.castM = castOf(this.faceKey)), ex = this.faceExpr(), kd = this.kind, t = this.t, near = this.move === 'rub', on = this.phase === 'play', dt = clamp(t - c.lt, 0, 0.1); c.lt = t; c.ex = ex;
  const goal = { smile: 0.5, heart: 1, tears: 1, happy: 1, phone: 0.35, blush: 0.3 }[ex] || 0; c.melt += (goal - c.melt) * Math.min(1, dt * 4); CAST_PAT = null;
  const W = { psi: Math.PI - 0.84, look: Math.PI - 0.62, lookY: -0.3, mood: castMood(ex, near, t) };
  if (near) { // 蹭腳：貓和人一樣大小，鏡頭跟著慢慢推近
    if (kd === 'pet' && on) { const h = this.hand; CAST_PAT = h && h.patting ? Math.sin(Math.min(1, h.t / 0.62) * Math.PI) : 0; W.mood = M_(ex === 'neutral' ? 'calm petcat' : 'smile petcat'); }
    W.psi = Math.PI - 0.62; W.look = Math.PI - 0.5; W.lookY = -0.38; c.draw(g, L + (79 + c.melt * 6.5) * s, T + 64.6 * s, this.rubZ() * s, W); c.over = /petcat/.test(W.mood.p); CAST_PAT = null; return;
  }
  if (kd === 'blink') { const lid = on ? CUTE_KIND.blink.lid(this) : 0; if (on) W.eo = 1 - lid; W.mood = M_(on ? 'calm lean' : ex === 'neutral' ? 'doubt hips' : W.mood.e + ' ' + W.mood.p); W.cam = 0.45; }
  else if (kd === 'gaze' && on) { W.look = Math.PI - 0.62 - (this.gx || 0) * 1.0; W.lookY = -0.35 * (1 - Math.abs(this.gx || 0)); }
  else if ((kd === 'sparkle' || kd === 'sneak') && on) { W.look = this.look ? Math.PI - 0.6 : 0.4; W.lookY = this.look ? -0.35 : 0.1; if (!this.look) W.mood = M_('think chin'); }
  c.draw(g, L + 88.5 * s, T + 65.5 * s, (0.9 + c.melt * 0.05 + (kd === 'blink' ? 0.12 : 0)) * s, W);
  if (ex === 'angry' && !on) CM.emote(g, L + 97 * s, T + 13 * s, 'anger', s * 0.8);
};
// 摸頭的那隻手要在貓的前面：貓畫完再補一次手臂
CuteGame.prototype.castOver = function (g, L, T, s) {
  const c = this.castM; if (!c || !c.over || !c.h.mrig || this.move !== 'rub') return; const r = c.h.mrig, [J, q] = r.last || r.solve(), K = this.rubZ() * s; g.save(); g.translate(L + (79 + c.melt * 6.5) * s, T + 64.6 * s); g.scale(K, K); drawMan(g, J, q, r.S, { det: 2, ink: 0.8, only: 'L', rig: r, H: r.H, gest: r.g, t: r.t }); g.restore();
};
CuteGame.prototype.rubZ = function () { return 0.95 + (this.castM ? this.castM.melt : 0) * 0.17; };
// ---------- 眼睛大特寫：要看清楚他有沒有閉眼、有沒有在看你 ----------
function eyeBand(c, x, y, w, h, key, o = {}) {
  const S = PEOPLE[key] || PEOPLE.lin, lid = clamp(o.lid || 0, 0, 1), lk = o.look || 0, t = o.t || 0; c.save(); c.translate(x, y); c.rotate(-0.02); c.fillStyle = CM.ink; CM.rr(c, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 9); c.fill(); c.fillStyle = '#fff6e8'; CM.rr(c, -w / 2 - 1.5, -h / 2 - 1.5, w + 3, h + 3, 7); c.fill(); CM.rr(c, -w / 2, -h / 2, w, h, 6); c.clip();
  c.fillStyle = S.skin; c.fillRect(-w / 2, -h / 2, w, h); const u = h / 60, ox = lk * 15 * u, big = 11.5 * u;
  c.fillStyle = 'rgba(255,110,130,0.28)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 47 * u + ox * 0.6, 21 * u, 14 * u, 8 * u, 0, 0, TAU); c.fill(); }
  // 瀏海
  const hr = S.hairStyle === 'bald' ? null : S.hairStyle === 'cap' ? S.cap : S.hair; if (hr) { c.fillStyle = CM.ink; c.beginPath(); c.moveTo(-w / 2, -h / 2); for (let i = 0; i <= 8; i++) { const X = -w / 2 + i / 8 * w, Y = -h / 2 + (S.hairStyle === 'cap' ? 13 : (i % 2 ? 19 : 10)) * u; c.lineTo(X, Y + 2.6); } c.lineTo(w / 2, -h / 2); c.fill(); c.fillStyle = hr; c.beginPath(); c.moveTo(-w / 2, -h / 2); for (let i = 0; i <= 8; i++) { const X = -w / 2 + i / 8 * w, Y = -h / 2 + (S.hairStyle === 'cap' ? 13 : (i % 2 ? 19 : 10)) * u; c.lineTo(X, Y); } c.lineTo(w / 2, -h / 2); c.fill(); }
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const ex = s * 27 * u + ox, ey = 6 * u; c.strokeStyle = S.hairStyle === 'bald' || S.brows ? '#9a98a4' : shade(S.hair || '#3a2a24', -0.15); c.lineWidth = 4.4 * u; c.beginPath(); c.moveTo(ex - 11 * u, ey - 19 * u + s * 1.5 * u - lid * -2); c.quadraticCurveTo(ex, ey - 23 * u, ex + 11 * u, ey - 19 * u - s * 1.5 * u); c.stroke();
    if (lid < 0.96) { c.save(); c.beginPath(); c.ellipse(ex, ey, big, big * 1.22, 0, 0, TAU); c.clip(); c.fillStyle = '#2b1c22'; c.fillRect(ex - big, ey - big * 1.3, big * 2, big * 2.6); c.fillStyle = '#7a4a34'; c.beginPath(); c.ellipse(ex, ey + big * 0.55, big * 0.72, big * 0.62, 0, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(ex - big * 0.32 + lk * 2, ey - big * 0.42, big * 0.34, big * 0.4, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(ex + big * 0.36, ey + big * 0.4, big * 0.15, 0, TAU); c.fill(); if (lid > 0.02) { c.fillStyle = S.skin; c.fillRect(ex - big, ey - big * 1.3, big * 2, big * 0.08 + big * 2.44 * lid); } c.restore(); if (lid > 0.02) { const yy = ey - big * 1.22 + big * 2.44 * lid, ww = big * Math.sqrt(Math.max(0.1, 1 - Math.pow((yy - ey) / (big * 1.22), 2))); c.strokeStyle = CM.ink; c.lineWidth = 3.4 * u; c.beginPath(); c.moveTo(ex - ww, yy); c.quadraticCurveTo(ex, yy + 3 * u * lid, ex + ww, yy); c.stroke(); } }
    else { c.strokeStyle = CM.ink; c.lineWidth = 3.8 * u; c.beginPath(); c.moveTo(ex - big * 1.05, ey + 3 * u); c.quadraticCurveTo(ex, ey + 12 * u, ex + big * 1.05, ey + 3 * u); c.stroke(); }
    if (S.glasses) { c.strokeStyle = S.key === 'wang' || S.hairStyle === 'perm' ? '#e0b030' : '#4a5470'; c.lineWidth = 3.6 * u; c.beginPath(); c.arc(ex, ey, 19 * u, 0, TAU); c.stroke(); }
  }
  if (S.glasses) { c.beginPath(); c.moveTo(-8 * u + ox, 5 * u); c.quadraticCurveTo(ox, 1 * u, 8 * u + ox, 5 * u); c.stroke(); }
  c.restore();
}
// ---------- 蹭腳的貓：不用再畫兩條大腿 ----------
{
  const _r = drawRubArt2; drawRubArt2 = function (s, who, pen, k = 4) {
    if (!s.cast && RUB_CAST) s = Object.assign({}, s, { cast: RUB_CAST }); if (!s.cast) return _r(s, who, pen, k); const [cv, g] = cuteCanvas(k), t = s.t, v = s.v || 0, fail = s.mood === 'fail', r = fail ? 0 : (s.r || 0), Z = s.cast;
    const G2 = rubGoal(t, r, v, fail);
    if (fail) Object.assign(G2, cposeQ('crouch', { np: 0.1, hp: -0.35, ax: 13, dx: -12, ez: -5, dz: 5 })); const f = cuteFace(s, {}); if (fail) Object.assign(G2, f); else { G2.eo = 0.02; G2.arc = 0.42; G2.smile = 1; }
    const sc = 1.18 * Z, X = 75 - (v === 2 ? 25.5 : 27) * sc + r * (v === 2 ? 4.5 : 1.8); cuteCat(g, 'rb', t, G2, v === 2 && !fail ? 0.2 + r * 0.25 : 0.12, X, 61.4, sc);
    if (v === 1 && r > 0.6 && !fail) { g.strokeStyle = CUTE_DIRECT ? '#fff8e0' : TAB.out; g.lineWidth = CUTE_DIRECT ? 1.1 : 1.4; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = -2.3 + i * 0.55; g.beginPath(); g.moveTo(67 + Math.cos(a) * 3, 34 + Math.sin(a) * 3); g.lineTo(67 + Math.cos(a) * 7.4, 34 + Math.sin(a) * 7.4); g.stroke(); } }
    if (fail) cuteDrop(g, X + 14, 27, 1.0); return cv;
  };
}
// ---------- 橘貓出馬：人（或小柴）也站在格子裡 ----------
CharmCut.prototype.nearK = function () { return this.faceKey && (this.routine === 'rub' || this.routine === 'headbutt') ? 0.98 : 0; };
// 人站著大概佔格子的七成高，橘貓照真的比例畫（坐著到人的腰），腳都踩在標題條上面
CharmCut.prototype.geo = function (L, T, pw, ph) { const K = ph * 0.71 / 56, nk = this.nearK(); return { K, nk, fy: T + ph * 0.77, q: L + pw * 0.52, X: nk ? L + pw * 0.52 + K * 5.2 : L + pw * 0.77, cx: L + pw * 0.4 }; };
CharmCut.prototype.castDraw = function (g, L, T, pw, ph) {
  const ex = this.expr(), t = this.t, { K, nk, fy, X } = this.geo(L, T, pw, ph);
  if (this.faceKey) { const c = this.castM || (this.castM = castOf(this.faceKey)), W = { psi: Math.PI - (nk ? 0.62 : 0.84), look: Math.PI - (nk ? 0.5 : 0.6), lookY: -0.3, mood: castMood(ex === 'blush' && nk ? 'smile' : ex === 'phone' && nk ? 'heart' : ex, !!nk, t) }; this.nx = [X, fy, K]; if (nk && /petcat/.test(W.mood.p) && this.top && c.h.mrig) CAST_HAND = handTo(c.h.mrig, (this.top[0] - X) / K + 2.0, (fy - this.top[1]) / K + 1.9, -3.2); c.draw(g, X, fy, K, W); CAST_HAND = null; c.over = nk && /petcat/.test(W.mood.p); }
  else { const d = toonDog({ dir: 'left', state: 'awake', barkT: t < 0.7 ? 1 : 0, moving: false, t }), sc = ph * 0.36 / (d.img.height / TK), w = d.img.width / TK * sc, h = d.img.height / TK * sc; g.save(); g.translate(X, 0); if (d.flip) g.scale(-1, 1); g.drawImage(d.img, -w / 2, fy - h + 2, w, h); g.restore(); }
  if (ex === 'shock') CM.emote(g, X + pw * 0.05, T + ph * 0.13, 'ex', pw / 280);
};
CharmCut.prototype.catDraw = function (g, L, T, pw, ph) {
  const t = this.t, { K, nk, fy, q, cx } = this.geo(L, T, pw, ph), rt = this.routine, sh = (x, w) => { g.fillStyle = 'rgba(40,20,48,0.24)'; g.beginPath(); g.ellipse(x, fy + K * 0.6, w * K, K * 1.3, 0, 0, TAU); g.fill(); };
  if (rt === 'chase') { // 追自己的尾巴：真的在轉圈
    const a = this.chaseImg(), S = K * CAT_K * TU / CF.sc; sh(cx, 11); g.drawImage(a.img, cx - a.w * S / 2, fy + K * 0.6 - (a.h - a.foot) * S, a.w * S, a.h * S); g.strokeStyle = 'rgba(160,80,20,0.55)'; g.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const r = K * (15 + i * 3), a0 = t * 9 + i * 2; g.beginPath(); g.ellipse(cx, fy - K * 7, r, r * 0.5, 0, a0, a0 + 1.2); g.stroke(); } CM.text(g, cx, T + ph * 0.17, '轉轉轉～', '#fff', Math.round(pw * 0.075), 1, { stroke: '#c46a2a', rot: -0.08 }); return;
  }
  const put = (ax, ay, s, x, y, fn) => { g.save(); CUTE_DIRECT = g; CUTE_PRE = 'or'; CUTE_AT = null; CUTE_SHADE = 0.34; try { g.translate(x, y); g.scale(s, s); g.translate(-ax, -ay); fn(); const A = CUTE_AT; if (nk && A) { const p = A.J.hj(0, 7, 0); this.top = [x + s * (A.x + p[0] * A.s - ax), y + s * (A.y + p[1] * A.s - ay)]; } if (rt === 'gift' && this.gift && A) { const m = A.J.hj(0, -3.3, 7.6); CT.flower(g, this.gift, A.x + m[0] * A.s + 3, A.y + m[1] * A.s - 1, 21, 0.95 + Math.sin(t * 4) * 0.08); } } finally { CUTE_DIRECT = null; CUTE_PRE = ''; CUTE_SHADE = 0; g.restore(); } };
  withCat(ORANGE_PAL, orangeGearFor(G.run), () => {
    const lw = LEGS[this.key] ? this.key : 'lin', z = K * CAT_K;
    if (nk) { const rs = z / 1.121; put(0, 0, rs, q - 75 * rs, fy + K * 0.4 - 61.4 * rs, () => drawRubArt2({ t, v: rt === 'headbutt' ? 1 : 0, r: rt === 'headbutt' ? Math.max(-0.2, Math.sin(t * 9)) : Math.sin(t * 6.5), mood: 'play', cast: 0.95 }, lw, VXR, 4)); }
    else if (rt === 'roll') { put(44, 45, z / 1.72, cx - K * 1, fy - K * 4.6, () => drawBellyArt2({ t, v: this.v === 1 ? 1 : 0, p: 1, mood: 'play', wigAmp: 1.2, open: 0.2 }, VXR, 4)); }
    else { put(47, 61.5, z / 1.72, cx, fy + K * 0.4, () => drawMeowArt2(rt === 'gift' ? { t, v: 1, wave: -0.75 + Math.sin(t * 3) * 0.1, open: 0, mood: 'play' } : { t, v: rt === 'maneki' ? 1 : 0, open: Math.max(0, Math.sin(t * 5)) * 0.6, mood: 'play' }, VXR, 4)); }
  }); this.castOver(g);
};
CharmCut.prototype.castOver = function (g) { const c = this.castM; if (!c || !c.over || !c.h.mrig) return; const r = c.h.mrig, [J, q] = r.last || r.solve(), [X, Y, K] = this.nx; g.save(); g.translate(X, Y); g.scale(K, K); drawMan(g, J, q, r.S, { det: 1, ink: 0.9, only: 'L', rig: r, H: r.H, gest: r.g, t: r.t }); g.restore(); };
