// ================= 立體角色接到遊戲裡 =================
// 原本畫人、畫貓的地方（drawMan、drawCatRig、rigHead、兩種骨架的 frame）換成立體的；手機不支援就照舊用平面的畫法。
let USE3 = true, L3 = null, CUR_RIG = null;   // L3：現在這個畫面的光（沒有就用預設）
const use3 = () => USE3 && CG.init();
const cgw = () => { if (!GL3.gl2 || !GL3.ok) return false; if (CGW.gen !== GL3.gen) { CGW.gen = GL3.gen; try { CGW.setup(GL3.gl); } catch (e) { console.error(e); CGW.ok = false; } } return CGW.ok; };
// 動作一秒畫幾張：主角每一格都畫、其他貓和人 30 張；手機跟不上就自動降一級（降到底也還是立體的）
let C3LV = 2, C3A = 0, C3N = 0; const C3FPS = [[24, 14.5, 12], [31, 20, 20], [0, 30, 30]], c3gap = i => { const f = C3FPS[C3LV][i]; return f ? 1 / f - 0.002 : 0; };
let c3Fast86=0;
const c3watch = dt => {
  // 標題、暫停和相機會刻意降低繪製頻率，不能因此永久降低角色動作更新率。
  if (!(dt>0) || dt>=.099 || G.paused || GL3.photo82 || G.scene?.kind==='title') return;
  C3A+=R3.cap86===30 ? Math.max(.016,dt-1/60) : dt;
  if (++C3N<90) return;
  const mean=C3A/C3N;
  C3A=C3N=0;
  if (mean>.029 && C3LV>0) C3LV--;
  c3Fast86=mean<.019 && C3LV<2 ? c3Fast86+1 : 0;
  if (c3Fast86>=5) {C3LV++;c3Fast86=0;}
};
// 一張角色圖：要放進 3D 場景就直接畫在顯示卡裡；要畫在疊上去的畫面才轉成畫布
class Pic3 {
  constructor() { this.width = this.height = 1; this.v = 0; this.cv = null; this.cvV = -1; this.tg = null; this.tgV = -1; this.gen = -1; this.job = null; }
  set(w, h, job) { this.width = w; this.height = h; this.job = job; this.v++; return this; }
  canvas() { if (this.cvV !== this.v) { const c = this.cv || (this.cv = document.createElement('canvas')); if (c.width !== this.width || c.height !== this.height) { c.width = this.width; c.height = this.height; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); this.job.paint(g); c.__dirty = true; this.cvV = this.v; } return this.cv; }
  world() { if (CG.spy && this.job.gl) CG.spy(this.job.gl()); if (CGW.skip || !this.job.gl || !cgw() || (this.tgV === this.v && this.gen === GL3.gen)) return; if (this.gen !== GL3.gen) { this.tg = {}; this.gen = GL3.gen; } if (CGW.draw(this.job.gl(), this.tg)) this.tgV = this.v; }
  free() { try { if (this.tg && this.tg.t && this.gen === GL3.gen) { GL3.gl.deleteTexture(this.tg.t); GL3.gl.deleteFramebuffer(this.tg.f); } const e = this.cv && GL3.texMap && GL3.texMap.get(this.cv); if (e) { GL3.gl.deleteTexture(e); GL3.texMap.delete(this.cv); } } catch (e) { } if (this.cv) this.cv.width = this.cv.height = 1; this.cv = this.tg = null; this.cvV = this.tgV = -1; }
}
{
  const tx0 = GL3.tex; GL3.tex = function (c) { return c instanceof Pic3 ? c.tgV === c.v && c.gen === this.gen ? c.tg.t : tx0.call(this, c.canvas()) : tx0.call(this, c); };
  const bb0 = billboard; billboard = function (img, ...a) { if (img instanceof Pic3) img.world(); return bb0(img, ...a); };
  const D2 = CanvasRenderingContext2D.prototype, di0 = D2.drawImage; D2.drawImage = function (im, ...a) { return di0.call(this, im instanceof Pic3 ? im.canvas() : im, ...a); };
  const fr0 = freeRig; freeRig = function (r) { if (r && r.pic) { r.pic.free(); r.pic = null; r.info = null; } return fr0(r); };
}
// ---------- 畫到 2D 畫面上 ----------
const px3 = g => { const m = g.getTransform ? g.getTransform() : { a: 1, b: 0 }; return Math.max(0.5, Math.hypot(m.a, m.b)); };
// box＝[左, 上, 右, 下]（骨架單位，y 往下）。o：一張或好幾張共用同一個框
const MAX3 = 1100;
function blit3(g, box, kMax, o) {
  if (CG.spy) CG.spy(o);   // 測試用：檢查穿模（tools/clip）
  if (CG.skip && g.canvas && g.canvas.isConnected) return true;   // 測試用：沒有要看的那幾格不用真的畫
  const m = g.getTransform(), kd = Math.hypot(m.a, m.b), flat = Math.abs(m.b) < 1e-6 && Math.abs(m.c) < 1e-6 && m.a > 0 && Math.abs(m.d - m.a) < 1e-4, k = Math.max(0.5, Math.min(kd, kMax, MAX3 / (box[2] - box[0] + 1), MAX3 / (box[3] - box[1] + 1)));
  // 對齊螢幕的像素：一格對一格，邊緣才銳利
  if (flat && k === kd) { const X = Math.floor(m.e + box[0] * k), Y = Math.floor(m.f + box[1] * k), W = Math.ceil(m.e + box[2] * k) - X, H = Math.ceil(m.f + box[3] * k) - Y, cv = CG.draw(Object.assign(o, { k, W, H, ox: m.e - X, oy: H - (m.f - Y), line: Math.max(o.lineK * k, 0.9) })); if (!cv) return false; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0, W, H, X, Y, W, H); g.restore(); return true; }
  const W = Math.ceil((box[2] - box[0]) * k), H = Math.ceil((box[3] - box[1]) * k), cv = CG.draw(Object.assign(o, { k, W, H, ox: -box[0] * k, oy: H + box[1] * k, line: Math.max(o.lineK * k, 0.9) })); if (!cv) return false; g.drawImage(cv, 0, 0, W, H, box[0], box[1], W / k, H / k); return true;
}
class Box3 { constructor() { this.b = [1e9, 1e9, -1e9, -1e9]; } add(x, y, r) { const b = this.b; b[0] = Math.min(b[0], x - r); b[1] = Math.min(b[1], y - r); b[2] = Math.max(b[2], x + r); b[3] = Math.max(b[3], y + r); return this; } clip(l, t, r, d) { const b = this.b; return [Math.max(b[0], l), Math.max(b[1], t), Math.min(b[2], r), Math.min(b[3], d)]; } }
const qKey = (q, K, n = 40) => { let s = ''; for (const k of K) s += Math.round((q[k] || 0) * n) + ','; return s; };
// ---------- 人 ----------
const FACE_Q = ['eo', 'wide', 'heart', 'wet', 'arc', 'es', 'gx', 'gy', 'bl', 'bv', 'bi', 'bo', 'mo', 'mw', 'mc', 'mg', 'mx', 'wv'];
function man3(J, q, S, o, rig) {
  const ge = o.gest || (rig && rig.g) || 'idle', H = o.H || (rig && rig.H) || {}, bb = manBones(J, q, S, H, ge, { shR: o.handR === 'point' ? 'point' : null, shL: o.handL === 'point' ? 'point' : null, mem: rig && rig.act ? rig.am || (rig.am = [{}, {}]) : null, time: rig && rig.act ? rig.t : undefined, umb: rig && rig.umb }), mats = S.mat3 || (S.mat3 = manMats(S)), t = o.t || (rig && rig.t) || 0, list = manParts(S, bb.hands); J.torchD = (rig && rig.torchD) || null; if (q.ln > 1.15) for (const p of list) if (p.at === BN.hed && /^head/.test(p.m)) p.m = noNeck(p.m); if (o.it3 || o.pr3) list.push(...items3(J, bb.B, o.it3, o.pr3));
  if (rig) { rig.umbP = J.umb || null; rig.headP = J.H ? J.pj(J.H) : null; } return { list, bones: bb.B, leg: bb.leg, mats, th: J.th, L: o.L || L3 || M3_LIGHT, lineK: 0.2, face: { own: rig || S, key: S.key + qKey(q, FACE_Q) + (q.heart > 0.5 ? Math.floor(t * 12) % 13 : ''), paint: N => face3(S, q, { t, N }) } };
}
function manBox(J) { const B = new Box3(), a = (p, r) => { const v = J.pj(p); B.add(v[0], v[1], r); }; a(J.H, 13.5); a(J.h ? J.h(0, 6, 0) : J.H, 9); a(J.P, 9); a(J.N, 9); for (const A of J.arms) { a(A.s, 4.5); a(A.e, 4); a(A.h, 6.5); } for (const L of J.legs) { a(L.k, 4.5); a(L.f, 6); } return B; }
// 趴在地上抬頭看的時候，脖子在後腦勺後面：把下巴底下那一小段脖子收起來
const NONECK = {}; function noNeck(k) { if (NONECK[k]) return NONECK[k]; const m = CG_LIB[k]; if (!m || !m.P) return k; const P = m.P.slice(); for (let i = 0; i < m.n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (y < -7.6 && Math.hypot(x + 0.6, z) < 5.2) P[i * 3 + 1] = -7.6 + (y + 7.6) * clamp((Math.hypot(x + 0.6, z) - 3.6) / 1.6, 0, 1) * 0.5; } CG_LIB[k + '_nn'] = Object.assign({}, m, { P, F: null }); return (NONECK[k] = k + '_nn'); }
const camFlash = (g, J) => { const p = J.tj(12.4, 25.4, -0.4); g.strokeStyle = '#fff2a0'; g.lineWidth = 1.3; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = i * 0.9; g.beginPath(); g.moveTo(p[0] + Math.cos(a) * 3, p[1] + Math.sin(a) * 3); g.lineTo(p[0] + Math.cos(a) * 7, p[1] + Math.sin(a) * 7); g.stroke(); } _ell(g, p[0], p[1], 2.2, 2.2, 'rgba(255,252,224,0.9)'); };
const signs3 = q => q.tear > 0.1 || q.sweat > 0.1 || q.vein > 0.1 || q.star > 0.1 || q.dots > 0.1;
{
  const dm0 = drawMan;
  drawMan = function (g, J, q, S, o = {}) {
    if (!S.kit || !use3()) return dm0(g, J, q, S, o);
    const rig = o.rig || CUR_RIG; for (const k in ITEM3) if (o.item === MITEM[k]) o = Object.assign({}, o, { item: null, it3: k }); const M = man3(J, q, S, o, rig), bx = manBox(J); if (S.hairStyle === 'pony') bx.add(J.pj(J.H)[0], J.pj(J.H)[1] + 4, 19); if (S.hatR) bx.add(J.pj(J.H)[0], J.pj(J.H)[1], S.hatR); const box = bx.clip(-46, -78, 46, 16), all = M.list, part = (list, face) => blit3(g, box, 16, Object.assign({}, M, { list, face }));
    const armOf = L => p => L ? p.at >= BN.arL && p.at <= BN.haL : p.at >= BN.arR && p.at <= BN.haR; if (o.only) { part(all.filter(armOf(o.only === 'L')), null); return; }
    part(all, M.face); const it = o.item; if (it) { const A = J.arms[it.hand > 0 ? 1 : 0], h = J.pj(A.h), e = J.pj(A.e), far = A.z < -1.5; it.draw(g, h, e, far); if (!far) part(all.filter(p => p.at === (it.hand > 0 ? BN.haR : BN.haL)), null); }
    if (o.prop) o.prop(g, J, 'body'); manSigns(g, J, q, S, { ink: CM.ink, I: o.ink || 0.8, det: 2, t: o.t }); if (o.prop) o.prop(g, J, 'top');
  };
  const mf0 = ManRig.prototype.frame;
  ManRig.prototype.frame = function (o = {}) {
    if (!this.S.kit || !use3()) return mf0.call(this, o);
    const k = o.px || this.pxO || MAN_PX, W = Math.round(MF.w * k), Hh = Math.round(MF.h * k), P = this.pic || (this.pic = new Pic3()), gap = MAN_FPS < 12 ? 1 / Math.min(15, C3FPS[C3LV][2]) : c3gap(2); if (this.info && this.info.img === P && P.width === W && Math.abs(this.t - (this.dT || 0)) < gap) return this.info; this.dT = this.t;
    const [J, q] = this.last = this.solve(), H = this.H || {}, rig = this, S = this.S, it3 = !this.hold && ITEM3[H.item] ? H.item : null, pr3 = PROP3[H.prop] ? H.prop : null, item = this.hold || (!it3 && H.item && MITEM[H.item]) || null, pf = this.deco || H.flash || (H.prop && !pr3 && MPROP[H.prop]) ? (gg, JJ, st) => { if (st !== 'top') return; if (H.prop && !pr3 && MPROP[H.prop]) MPROP[H.prop](gg, JJ, H, this); if (H.flash) camFlash(gg, JJ); if (this.deco) this.deco(gg, JJ, this); } : null, O = { det: 2, ink: 0.66, handL: H.hL, handR: H.hR, item, it3, pr3, prop: pf, rig, H, gest: this.g, t: this.t };
    P.set(W, Hh, { paint: g => { g.setTransform(k, 0, 0, k, W / 2, MF.base * k); drawMan(g, J, q, S, O); }, gl: item || pf || signs3(q) ? null : () => Object.assign(man3(J, q, S, O, rig), { L: L3W, k, W, H: Hh, ox: W / 2, oy: Hh - MF.base * k, line: Math.max(0.2 * k, 0.85) }) });
    const u = MF.sc / TU; this.headAt = J.pj(J.H); return this.info = { img: P, w: MF.w * u, h: MF.h * u, flip: false, ax: 0.5, foot: (MF.h - MF.base) * u, man: this, up: 0 };
  };
}
// 放進 3D 場景的人和貓：場景自己還會再打一次光，所以這裡柔一點
const L3W = { dir: [0.5, 0.75, 0.62], key: [1.04, 1.02, 1.0], sky: [1.04, 1.04, 1.08], gnd: [0.94, 0.88, 0.88], rim: [0.30, 0.32, 0.42, 0.66], rimD: [-0.9, 0.35, -0.2], sh: [0.74, 0.69, 0.82] };
// ---------- 貓 ----------
const CFACE_Q = ['eo', 'lid', 'arc', 'pu', 'gx', 'gy', 'smile', 'xx'];
const CAT3 = (() => {
  const mk = L => L.map(([m, at, flip, mat, part, o]) => Object.assign({ m, at, flip: !!flip, mat: mat || 0, part }, o)), leg = (m, a, b, p) => [[m, a, 0, 0, p], [m, b, 1, 0, p]], BODY = t => mk([['c_body', 0, 0, 0, 6], ...leg('c_legf', 9, 15, 2), ...leg('c_legh', 21, 27, 3), [t, 33, 0, 0, 7]]), thin = { noLine: 1, noSh: 1 }, HEAD = mk([['c_head', 39, 0, 0, 1], ['c_jaw', 40, 0, 0, 4], ['c_nose', 39, 0, 1], ['c_mouth', 39, 0, 2, 0, thin], ['c_mouth2', 40, 0, 2, 0, thin], ['c_gul', 43, 0, 2, 0, thin], ['c_web', 43, 0, 0, 4, thin], ['c_tongue', 44, 0, 3, 0, thin], ['c_fang', 39, 0, 5, 0, thin], ['c_fang2', 40, 0, 5, 0, thin], ['c_ear', 41], ['c_ear', 42, 1], ['c_whisk', 39, 0, 4, 9, thin]]);
  return { HEAD, S: ['c_tail', 'c_tailL'].map(t => { const B = BODY(t); return { ALL: B.concat(HEAD), HEADO: B.map(p => Object.assign({}, p, { depthOnly: 1 })).concat(HEAD) }; }) };
})();
function catMats(P) { const id = P.nose + (P.whisker || '') + P.white, C = catMats.C || (catMats.C = {}); if (C[id]) return C[id]; const M = { C: new Float32Array(CG_NM * 4), D: new Float32Array(CG_NM * 4), E: new Float32Array(CG_NM * 4) }, dark = rgbOf(P.white || '#ffffff')[0] < 90; M.C.set([1, 1, 1, 6, ...hex3(P.nose), 3, 0.33, 0.09, 0.11, 0, 0.92, 0.52, 0.54, 0, ...hex3(dark ? '#d8d4e0' : '#fffaf0'), 5, 0.99, 0.97, 0.9, 0]); M.E.set([0, 0, 1, 0, 0.45, 26, 1, 0, 0.2, 18, 1, 0, 0.4, 24, 1, 0, 0, 0, 1, 0, 0.5, 40, 1, 0]); return C[id] = M; }
// 只剩襪子、眼睛發光、眼罩（都直接畫在立體貓身上）→ 不用再疊平面的圖
const flatGear = G => !G || !Object.keys(G).some(k => G[k] && k !== 'socks' && k !== 'glow' && k !== 'mask' && k !== 'boots');
// H：配件（rigGear 的回傳）
function cat3(J, q, o, P, H) {
  const h = H || {}, G = o.gear, mask = G && G.mask ? g => { const JF = Object.assign({}, J, FACE_J), m = rigGear(g, JF, q, { mask: G.mask }, P); m && m.mask && m.mask(); } : null;
  return { bones: catBones(J, q, q.long), leg: G && (G.cape || G.capeO) || o.capeLeg ? capeLeg(J) : null, mats: catMats(P), th: J.th, L: o.L || L3 || M3_LIGHT, lineK: 0.17, floor: J.flat ? 0 : undefined, center: [0, 14, 0], rad: 32, bump: catBump(J), mo: clamp(((q.mo || 0) - 0.1) * 5, 0, 1), coat: coat3(o.coat), faceK: 2, sock: h.sock ? h.sock(true) : null, face: { own: o.own || 'cat' + coatId(o.coat), key: coatId(o.coat) + P.eye + qKey(q, CFACE_Q) + (h.spark || 0) + (G && G.mask || ''), paint: N => catFace3(q, P, { N, spark: h.spark, mask }) } };
}
// 披風底下的大腿和尾巴在哪
function capeLeg(J) { const L = J.legs[2].pts, R = J.legs[3].pts, T = J.tail, n = T.length - 1, a = new Float32Array(28), P = [[L[0][0], L[0][1] * 0.94], [L[1][0], L[1][1]], [R[0][0], R[0][1] * 0.94], [R[1][0], R[1][1]], T[Math.round(n * 0.25)], T[Math.round(n * 0.5)], T[n]]; P.forEach(([p, r], i) => a.set([p[0], p[1], p[2], r], i * 4)); return a; }
function catBump(J) { const a = new Float32Array(8); for (let i = 0; i < 2; i++) { const L = J.legs[i], s = L.scap || [0, 0]; a.set([8.6 + s[0] * 0.9, 20.2, L.sd * 2.5, s[1]], i * 4); } return a; }
function catBox(J, m) { const B = new Box3(); for (const e of J.sp) B.add(e.x, e.y, e.r + 1.6); for (const L of J.legs) for (const [p, r] of L.pts) { const v = J.pj(p); B.add(v[0], v[1], (r || 2) + 3); } for (const [p] of J.tail) { const v = J.pj(p); B.add(v[0], v[1], 3.4); } const h = J.pj(J.H); B.add(h[0], h[1], 11.5); for (const s of [1, -1]) { const e = J.hj(s * 6, 11.5, 0); B.add(e[0], e[1], 2.5); } return B.b; }
{
  const dc0 = drawCatRig;
  drawCatRig = function (g, J, q, o) {
    if (!use3()) return dc0(g, J, q, o); const SET0 = CAT3.S[q.long ? 1 : 0], nt = L => L.filter(p => p.at !== 33), SET = o.noTail ? { ALL: nt(SET0.ALL), HEADO: nt(SET0.HEADO) } : SET0, was = FINE, oldI = RIG_INK; let P = o.coat; FINE = { g, spark: 0 }; RIG_INK = (o.ink || 0.55) * 0.6;
    try {
      const G3 = gear3(o.gear), G2 = G3 ? G3.rest : o.gear, H = G2 ? rigGear(g, J, q, G2, P) : null; if (H && H.eye) P = Object.assign({}, P, { eye: H.eye, eyeD: H.eyeD }); const h = H || {}; FINE.spark = h.spark || 0; const M = cat3(J, q, G3 ? Object.assign({}, o, { gear: G2, capeLeg: G3.cape }) : o, P, H), box = catBox(J); { const h1 = G3 && G3.hat && hatAt(J, q); if (h1) { const a = J.pj([h1.m[3], h1.m[7], h1.m[11]]), b = J.pj([h1.m[3] + h1.m[1] * 11, h1.m[7] + h1.m[5] * 11, h1.m[11] + h1.m[9] * 11]); for (const p of [a, b]) { box[0] = Math.min(box[0], p[0] - 7.5); box[1] = Math.min(box[1], p[1] - 7.5); box[2] = Math.max(box[2], p[0] + 7.5); box[3] = Math.max(box[3], p[1] + 5); } } } if (G3) { M.mats = gear3Mats(G3, P); box[1] -= 5; box[0] -= 1; box[2] += 1; } const deep = G2 && !(G3 ? G3.flat : flatGear(G2));
      if (deep && h.back) h.back(g); blit3(g, box, 22, Object.assign({}, M, { list: G3 ? SET.ALL.concat(G3.list) : SET.ALL })); if (!deep) return;
      if (h.over || h.neck) { if (h.over) h.over(g); if (h.neck) h.neck(g); blit3(g, box, 22, Object.assign({}, M, { list: G3 ? SET.HEADO.concat(G3.headO) : SET.HEADO })); }
      if (h.glass && J.hn(0, 0, 1) > -0.3) h.glass(); if (h.top) h.top(); if (h.tail) { const t = J.pj(J.tail[J.tail.length - 1][0]); h.tail(t[0], t[1]); }
    } finally { FINE = was; RIG_INK = oldI; }
  };
  // 只有頭（觀眾席的貓、名冊、游標）
  const rh0 = rigHead;
  rigHead = function (g, x, y, rot, s, o = {}) {
    if (!use3()) return rh0(g, x, y, rot, s, o); const coat = o.coat || coatNow(), q = Object.assign({}, CAT_REST, { cam: 1, np: 1.3 }, o.q), J = catSolve(q, o.psi === undefined ? 1.5 : o.psi, 0.12), c = J.hj(0, 1.2, 0), was = FINE, oldI = RIG_INK; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.translate(-c[0], -c[1]); g.lineJoin = g.lineCap = 'round'; RIG_INK = 0.4; FINE = { g, spark: 0 };
    try { let P = coat; const G3 = gear3(o.gear), G2 = G3 ? G3.rest : o.gear, H = G2 ? rigGear(g, J, q, G2, P) : null, h = H || {}; if (h.eye) P = Object.assign({}, P, { eye: h.eye, eyeD: h.eyeD }); const M = Object.assign(cat3(J, q, { coat, gear: G2, L: o.L, own: 'hd' + coatId(coat) }, P, H), { list: G3 ? CAT3.HEAD.concat(G3.head) : CAT3.HEAD, center: J.H, rad: 14 }); if (G3) M.mats = gear3Mats(G3, P); blit3(g, [c[0] - 13, c[1] - 15, c[0] + 13, c[1] + 10], 26, M); if (h.glass && J.hn(0, 0, 1) > -0.3) h.glass(); if (h.top) h.top(); } finally { FINE = was; RIG_INK = oldI; g.restore(); }
  };
  const cf0 = CatRig.prototype.frame;
  CatRig.prototype.frame = function (gear, coat, o = {}) {
    if (!use3()) return cf0.call(this, gear, coat, o);
    const k = o.px || this.pxO || (this.main ? CAT_PX : Math.min(CAT_PX, 5)), cw = this.long ? CF.wL : CF.w, W = Math.round(cw * k), H = Math.round(CF.h * k), gk = gearKeyOf(gear) + coat.key, P = this.pic || (this.pic = new Pic3()), gap = c3gap(this.main ? 0 : 1);
    const ago = Math.abs(this.t - (this.drawnT || 0)); if (this.info && this.info.img === P && P.width === W && this.gk === gk && (ago < gap || ago === 0)) return this.info; this.drawnT = this.t; this.gk = gk;
    const [J, q] = this.solve(), G3 = gear3(gear), G2 = G3 ? G3.rest : gear, plain = !gearKeyOf(gear) || (G3 ? G3.flat : flatGear(gear)), O = { coat, gear, det: 2, ink: 0.62, own: this };
    P.set(W, H, { paint: g => { g.setTransform(k, 0, 0, k, W / 2, CF.base * k); drawCatRig(g, J, q, O); }, gl: plain ? () => { let P = coat; const HG = G2 ? rigGear(null, J, q, G2, P) : null; if (HG && HG.eye) P = Object.assign({}, P, { eye: HG.eye, eyeD: HG.eyeD }); const S = CAT3.S[q.long ? 1 : 0].ALL, M = Object.assign(cat3(J, q, G3 ? Object.assign({}, O, { gear: G2, capeLeg: G3.cape }) : O, P, HG), { list: G3 ? S.concat(G3.list) : S, L: L3W, k, W, H, ox: W / 2, oy: H - CF.base * k, line: Math.max(0.17 * k, 0.85) }); if (G3) M.mats = gear3Mats(G3, P); return M; } : null });
    // 腳踩到哪、嘴巴和眼睛在哪（叼花、眼睛發光、影子要用）
    let low = 0; for (const L of J.legs) low = Math.max(low, J.pj(L.paw)[1] + 1.7); let x0 = 0, x1 = 0; for (const e of J.sp) { low = Math.max(low, e.y + e.r + 0.4); x0 = Math.min(x0, e.x - e.r); x1 = Math.max(x1, e.x + e.r); } this.lj = J.P[1] < 7 && J.C[1] < 8.6 ? J : null; { const h1 = G3 && G3.hat && hatAt(J, q); J.hatP = h1 && h1.k > 0.6 ? h1.p : null; if (h1) low = Math.max(low, J.pj(h1.p)[1] * h1.k + 3.6); } if (J.H[1] < 10.5) for (const [a, b, e] of HEAD_LOW) low = Math.max(low, J.hj(a, b, e)[1] + 0.5); low = Math.min(low, CF.h - CF.base - 1);
    this.low = this.low === undefined ? low : this.low + (low - this.low) * 0.5; const u = CF.sc / TU; this.mouth = J.hj(0, -3.3, 7.6); this.mouthF = J.hn(0, 0, 1); this.eyes = [-1, 1].map(s => { const p = J.hj(s * 2.72, 0.35, 5.6); return [p[0], p[1], J.hn(s * 0.5, 0.1, 1) > 0.12 && q.eo > 0.3]; }); this.faceX = J.hf[0]; { let a = J.H[0] - 5.6, b = J.H[0] + 5.6; const m = (x, r) => { a = Math.min(a, x - r); b = Math.max(b, x + r); }; m(J.hj(0, -2.4, 7.8)[0], 0.4); for (const [p, r] of J.tail) m(p[0], r); for (const L of J.legs) m(L.paw[0], 1.5); for (const e of J.sp) m(e.x, e.r); this.ext = [a * u * TS, b * u * TS]; } this.headTop = J.hj(0, 12, 0)[1]; this.wide = (x1 - x0) * u; this.midx = (x0 + x1) / 2 * u;
    return this.info = { img: P, w: cw * u, h: CF.h * u, flip: false, ax: 0.5, foot: (CF.h - CF.base) * u, low: this.low * u, rig: this };
  };
}
// 場景裡的解析度跟著鏡頭走；直接畫在顯示卡裡，不用怕貼圖搬來搬去
// 暖身：剛進遊戲、換畫面比較閒的時候，先把會用到的零件和毛色準備好，第一次出場才不會頓一下
const WARM3 = { i: 0, n: 0, t: 0 }; function warm3() {
  if (!use3() || CG.skip) return; const w = WARM3, ks = w.ks || (w.ks = Object.keys(CG_LIB)); w.n++; if (coatPump(w.n < 200 ? 5 : 3)) return;
  for (let j = 0; j < 2 && w.i < ks.length * 2; j++) { const k = ks[w.i >> 1]; if (w.i & 1) { if (cgw()) CGW.vao(k); } else CG.vao(k); w.i++; } if (w.i < ks.length * 2) return;
  if (w.n % 90 === 0 && w.did !== G.run) { w.did = G.run; const P = coatNow(); if (P.key) { for (const [g, W] of [[CG, CG.coatN], [CGW, CGW.coatN]]) { const e = g.T.get(coatId(P)); if (g.ok && (!e || !e.full)) coatJob(P, W); } } if (G.run && G.run.upg && G.run.upg.orange) { const O = coatOf(ORANGE_PAL); if (!CG.T.get(coatId(O))) coatJob(O, 1024); } }
}
{ const nf = R3.newFrame; R3.newFrame = function (...a) { const r = nf.apply(this, a); c3watch(this.dt); warm3(); if (use3() && GL3.gl2) MAN_PX = CAT_PX = clamp(Math.ceil((R3.ppu || 40) * GL3.pr / TU * 1.05 * 2) / 2, 3, 8); return r; }; }
manKits(); for (const k in PEOPLE) PEOPLE[k].key = PEOPLE[k].key || k;
