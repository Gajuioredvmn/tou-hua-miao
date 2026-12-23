// ================= 小柴、野狗也換成立體的 =================
// 骨架跟貓共用（走路、坐下、睡覺的動作直接拿來用），皮換成柴犬：胸很深、脖子蓬、狐狸臉、尾巴捲在背上。
const DOG_K = 1.4;   // 比花喵大多少
const DOG_COAT = {
  shiba: { key: 'dogShiba', kind: 'shiba', fur: '#dc8f45', furL: '#eeae68', furD: '#ba6c2e', stripe: '#7e4722', white: '#fff7ea', belly: '#fbe8cd', bellyL: '#fff5e6', spine: '#a65d29', tailC: '#dc8f45', tip: '#cf7f38', paw: '#fcecd4', ear: '#efb49a', earB: '#b8692c', brow: '#fff1da', chest: '#fff3e0', nose: '#2b2328', out: '#4a2a18', eye: '#4a2c1c', eyeD: '#1c100c', plain: 1 },
  stray: { key: 'dogStray', kind: 'shiba', fur: '#6e5b4a', furL: '#8a7562', furD: '#4a3c32', stripe: '#2e241e', white: '#d8c8b2', belly: '#c2ae96', bellyL: '#d8c8b2', spine: '#3a2e26', tailC: '#6e5b4a', tip: '#3a2e26', paw: '#c2ae96', ear: '#b88a78', earB: '#3a2e26', brow: '#cdb596', chest: '#cbb79e', nose: '#221a1c', out: '#241a16', eye: '#5a3a20', eyeD: '#1a100c', plain: 1 },
  wolf: { key: 'dogWolf', kind: 'shiba', fur: '#3b3230', furL: '#54463e', furD: '#241e20', stripe: '#1a1517', white: '#c08a58', belly: '#b98452', bellyL: '#cf9f6c', spine: '#1c1719', tailC: '#3b3230', tip: '#1c1719', paw: '#b98452', ear: '#8a5f4c', earB: '#241e20', brow: '#d3a06a', chest: '#c08a58', nose: '#141012', out: '#120d0f', eye: '#8a5a22', eyeD: '#120c0a', plain: 1 },
};
// 尾巴：整條跟著尾巴根部轉（搖尾巴的時候整個捲捲一起晃）；毛色沿著捲的方向鋪開
CG_BIND.dtail = () => [0, 0, 0, 1];
CG_UV.dtail = (x, y, z) => { const dx = x + 12.6, dy = y - 22.6, a = Math.atan2(dy, dx), u = y < 19.6 && x > -16.4 ? 0.04 : clamp(((Math.PI * 1.08 - (a < -1.5 ? a + TAU : a)) / 4.8) * 0.9 + 0.08, 0, 1), r = Math.hypot(dx, dy); return crUV(CR.tail, u, clamp((4.6 - r) / 4.4 * 0.5 + 0.42, 0, 1)); };
{
  const cf0 = coatFns; coatFns = P => P.kind === 'shiba' ? dogCoat(P) : cf0(P);
}
function dogCoat(P) {
  const K = {}; for (const k of ['fur', 'furL', 'furD', 'stripe', 'white', 'belly', 'bellyL', 'spine', 'tailC', 'tip', 'paw', 'ear', 'earB', 'brow', 'chest']) K[k] = rgbOf(P[k]); const L = cu();
  const body = (u, v) => { const s = u * L.body.L, n = nz1(s * 0.9, v * 9) - 0.5, n2 = nz1(s * 2.6 + 9, v * 20) - 0.5; let c = mix3(K.furD, K.fur, sst(0.02, 0.26, v + n2 * 0.04)); c = mix3(c, K.furL, sst(0.28, 0.6, v) * 0.7); c = mix3(c, K.spine, sst(0.1, 0.0, v + n * 0.05) * 0.6); const lo = 0.66 - 0.2 * sst(18.5, 24, s) - 0.1 * sst(3, 0, s); c = mix3(c, K.belly, sst(lo - 0.05, lo + 0.13, v + n * 0.1)); return mix3(c, K.bellyL, sst(lo + 0.1, lo + 0.3, v + n * 0.06)); };
  const leg = front => (u, v) => { const n = nz1(u * 24, v * 7) - 0.5; let c = mix3(K.fur, K.furL, sst(0.1, 0.5, v) * 0.5); c = mix3(c, K.belly, sst(0.42, 0.66, v + n * 0.1)); return mix3(c, K.paw, sst(front ? 0.66 : 0.72, front ? 0.86 : 0.9, u + n * 0.05)); };
  const tail = (u, v) => { const n = nz1(u * 18, v * 6) - 0.5; let c = mix3(K.furD, K.tailC, sst(0.0, 0.3, v)); c = mix3(c, K.furL, sst(0.25, 0.45, v) * 0.6); c = mix3(c, K.white, sst(0.44, 0.66, v + n * 0.12) * sst(0.05, 0.2, u)); return mix3(c, K.white, sst(0.86, 0.97, u) * 0.7); };
  const head = (u, v) => {
    const [a, b, c0] = headDirUV(u, v), X = a * 6, Y = b * 6, n = nz1(X * 1.6 + 20, Y * 1.6 + c0 * 6 + 20) - 0.5, A = Math.abs(a), el = (x, y, r) => Math.hypot(Math.abs(X) - x, Y - y) / r;
    let c = mix3(K.fur, K.furD, sst(0.2, 0.95, b) * 0.55); c = mix3(c, K.furD, sst(0.1, -0.6, c0) * 0.4); c = mix3(c, K.furL, sst(0.75, 0.2, Math.hypot(A - 0.3, b + 0.02)) * 0.5);
    // 白色的地方：臉頰、嘴巴兩邊、下巴、喉嚨；額頭到鼻樑是一條紅棕色
    const edge = lerp(-0.04, -0.4, Math.exp(-Math.pow(a / 0.16, 2))) - 0.16 * sst(0.25, -0.35, c0), w = sst(edge + 0.07, edge - 0.12, b + n * 0.1) * sst(-0.75, -0.2, c0 + (b < -0.35 ? 0.4 : 0)); c = mix3(c, K.white, w * 0.96);
    if (c0 > 0) { c = mix3(c, K.brow, sst(1.05, 0.5, el(2.55, 2.75, 1.35) + n * 0.2) * 0.92); c = mix3(c, K.furD, sst(1.2, 0.4, Math.hypot(X / 1.5, (Y - 1.2) / 2.6)) * 0.35); c = mix3(c, K.stripe, sst(1.0, 0.5, el(2.6, 0.7, 1.75)) * 0.28); }
    return c;
  };
  const ear = (u, v) => { const back = u > 0.5, x = (back ? u - 0.5 : u) * 2 - 0.5, y = 1 - v, n = nz1(u * 30, v * 14) - 0.5; if (back) return mix3(K.fur, K.earB, sst(0.25, 0.8, y)); const e = Math.abs(x) / Math.max(0.05, 0.42 * (1 - y * 0.9)); let c = mix3(K.ear, K.earB, sst(0.5, 0.02, y) * 0.35); c = mix3(c, K.fur, Math.max(sst(0.66, 0.9, e), sst(0.66, 0.82, y))); return mix3(c, K.white, sst(0.5, 0.85, nz1(x * 26, y * 3.2)) * sst(0.7, 0.15, y) * sst(0.1, 0.55, e + n * 0.2) * 0.75); };
  return { body, legf: leg(true), legh: leg(false), tail, head, ear };
}
// 眼睛：小小的、黑黑亮亮的杏仁眼；開心瞇起來、睡覺閉起來
function dogFace3(q, P, o = {}) {
  const N = o.N || 512, C = dogFace3.cv || (dogFace3.cv = {}), cv = C[N] || (C[N] = makeCanvas(N, N)), g = cv.getContext('2d'), k = N / 16; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.setTransform(k, 0, 0, k, N / 2, N / 2); g.lineCap = g.lineJoin = 'round';
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * 2.82, -0.98); g.scale(s, 1); g.rotate(-0.16); const eo = clamp(q.eo === undefined ? 1 : q.eo, 0, 1.1);
    if (eo < 0.2) { const a = q.arc || 0; g.strokeStyle = P.eyeD; g.lineWidth = 0.42; g.beginPath(); g.moveTo(-0.95, a > 0.1 ? 0.3 : -0.05); g.quadraticCurveTo(0, a > 0.1 ? -0.85 : 0.6, 1.2, a > 0.1 ? 0.2 : -0.1); g.stroke(); g.restore(); continue; }
    const h = 0.98 * Math.min(1, eo); g.fillStyle = P.eyeD; g.beginPath(); g.moveTo(-1.12, 0.22); g.quadraticCurveTo(-0.8, -h * 1.2, 0.2, -h * 1.2); g.quadraticCurveTo(1.2, -h * 1.05, 1.62, -0.28); g.quadraticCurveTo(1.0, h * 1.02, -0.05, h * 1.02); g.quadraticCurveTo(-0.85, h * 0.96, -1.12, 0.22); g.closePath(); g.fill(); g.save(); g.clip();
    const gx = (q.gx || 0) * 0.35 * s, r = g.createRadialGradient(gx, 0.25, 0.1, gx, 0.05, 1.0); r.addColorStop(0, P.eye); r.addColorStop(0.62, P.eye); r.addColorStop(1, P.eyeD); g.fillStyle = r; g.beginPath(); g.arc(gx, 0.02, 0.98, 0, TAU); g.fill(); g.fillStyle = '#0c0706'; g.beginPath(); g.arc(gx, 0.0, 0.56, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(s * 0.34 * 1 + gx, -0.4 * h, 0.3, 0.27, 0, 0, TAU); g.fill(); g.globalAlpha = 0.7; g.beginPath(); g.arc(gx - s * 0.38, 0.4 * h, 0.13, 0, TAU); g.fill(); g.restore();
  }
  // 鼻子下面那一條線（嘴巴是真的有上下顎，不用畫）
  g.strokeStyle = hexA(P.out, 0.85); g.lineWidth = 0.24; g.beginPath(); g.moveTo(0, 2.2); g.lineTo(0, 2.9); g.stroke(); return cv;
}
const DOG3 = (() => { const mk = (m, at, flip, mat, part, o) => Object.assign({ m, at, flip: !!flip, mat: mat || 0, part }, o), thin = { noLine: 1, noSh: 1 }; return [mk('d_body', 0, 0, 0, 6), mk('d_legf', 9, 0, 0, 2), mk('d_legf', 15, 1, 0, 2), mk('d_legh', 21, 0, 0, 3), mk('d_legh', 27, 1, 0, 3), mk('d_tail', 33, 0, 0, 0), mk('d_head', 39, 0, 0, 1), mk('d_jaw', 40, 0, 0, 4), mk('d_nose', 39, 0, 1), mk('d_mouth', 39, 0, 2, 0, thin), mk('d_mouth2', 40, 0, 2, 0, thin), mk('d_tongue', 44, 0, 3, 0, thin), mk('d_ear', 41), mk('d_ear', 42, 1), mk('d_collar', 0, 0, 6), mk('d_tag', 0, 0, 7)]; })(), DOG3N = DOG3.filter(p => p.mat < 6);
function dogMats(P) { const C = dogMats.C || (dogMats.C = {}); if (C[P.key]) return C[P.key]; const M0 = catMats(P), M = { C: M0.C.slice(), D: M0.D.slice(), E: M0.E.slice() }; M.C.set([...hex3('#e0424e'), 3, ...hex3('#ffd257'), 3], 24); M.D.set([...hex3('#e0424e'), 0, ...hex3('#ffd257'), 0], 24); M.E.set([0.35, 20, 1, 0, 0.6, 30, 1, 0], 24); return C[P.key] = M; }
class DogRig extends CatRig {
  constructor(P) { super({}); this.P = P; this.main = false; }
  model(J, q) { const P = this.P, me = this; return Object.assign(cat3(J, q, { coat: P, own: this }, P, null), { mats: dogMats(P), face: { own: me, key: P.key + [q.eo, q.arc, q.gx, q.smile].map(v => Math.round((v || 0) * 20)).join(), paint: N => dogFace3(q, P, { N }) }, list: P === DOG_COAT.shiba ? DOG3 : DOG3N }); }
  frame(o = {}) {
    if (!use3()) return null; const k = o.px || this.pxO || Math.min(CAT_PX * DOG_K, 7), cw = 74, ch = CF.h, W = Math.round(cw * k), H = Math.round(ch * k), P = this.pic || (this.pic = new Pic3()), ago = Math.abs(this.t - (this.drawnT || 0)); if (this.info && P.width === W && (ago < c3gap(1) || ago === 0)) return this.info; this.drawnT = this.t; const [J, q] = this.solve();
    const M = () => this.model(J, q); P.set(W, H, { paint: g => { g.setTransform(k, 0, 0, k, W / 2, CF.base * k); this.paint(g, J, q); }, gl: () => Object.assign(M(), { L: L3W, k, W, H, ox: W / 2, oy: H - CF.base * k, line: Math.max(0.17 * k, 0.85) }) });
    let low = 0; for (const L of J.legs) low = Math.max(low, J.pj(L.paw)[1] + 1.9); for (const e of J.sp) low = Math.max(low, e.y + e.r + 0.9); this.lj = null; low = Math.min(low, CF.h - CF.base - 1); this.low = this.low === undefined ? low : this.low + (low - this.low) * 0.5; const u = CF.sc / TU * DOG_K; this.headTop = J.hj(0, 11, 0)[1]; this.mouth = J.hj(0, -3, 9);
    return this.info = { img: P, w: cw * u, h: ch * u, flip: false, ax: 0.5, foot: (ch - CF.base) * u, low: this.low * u, rig: this };
  }
  paint(g, J, q) { const b = catBox(J).slice(); b[0] -= 7; b[1] -= 7; b[2] += 7; b[3] += 4; blit3(g, b, 22, this.model(J, q)); }
}
const DRIGS = new Map(); let toonBigDog = null;
// d：遊戲裡的狗（或臨時的物件）→ 牠現在的動作
function dogRigOf(d, P) { let r = d.rig3; if (r && r.P === P) return r; const live = d instanceof Dog, key = P.key + (live ? '' : 'tmp' + (d.dir || '')); r = live ? null : DRIGS.get(key); if (!r) { r = new DogRig(P); if (!live) DRIGS.set(key, r); } if (live) d.rig3 = r; return r; }
function dogDrive(d, r) {
  const t = d.t || 0, H = d.mrigPose || null, c = r.px || (r.px = { x: 0, y: 0, dir: 'right', t: 0 }); c.x = (d.x || 0) / DOG_K; c.y = (d.y || 0) / DOG_K; c.dir = d.dir || 'right'; c.moving = !!d.moving; c.running = false; c.t = t; c.play = null; c.pose = null; r.still = d.moving ? 0 : (r.still || 0) + Math.max(0, Math.min(0.1, t - (r.lt || t))); r.lt = t; const wag = d.emote === 'heart' || d.charmT > 0 ? 0.75 : 0.22, w = Math.sin(t * (wag > 0.5 ? 17 : 7)) * wag, S = c.dir === 'left' ? Math.PI - 0.5 : c.dir === 'right' ? 0.5 : c.dir === 'up' ? -1.0 : 1.05;
  if (d.pl && !d.moving) { c.moving = false; c.play = Object.assign({ psi: d.dir === 'down' ? 1.35 : S, k: 1.6 }, d.pl); }
  else if (d.state === 'sleep') { c.moving = false; c.play = { n: 'sleep', o: { breathe: 1, tb: 0.35, ty: 0, tk: 0 }, psi: c.dir === 'left' ? Math.PI - 0.35 : 0.35 }; }
  else if (d.barkT > 0) { const b = Math.max(0, Math.sin(t * 15)); c.moving = false; c.play = { n: 'stand', o: { mo: b * 1.15, np: 0.95 + b * 0.12, hp: 0.1 + b * 0.16, cy: 14.6 + b * 0.9, py: 14.2, tb: 0.5, ty: Math.sin(t * 20) * 0.3, er: 0.2, el: 0.2, eo: 1 }, psi: S, k: 2.2 }; }
  else if (!c.moving) { const sit = r.still > 0.9 || d.state === 'awake'; c.play = { n: sit ? 'sit' : 'stand', o: Object.assign({ tb: 0.42, ty: w, tk: 0, mo: sit && Math.sin(t * 0.6) > 0 ? 0.42 + 0.1 * Math.sin(t * 9) : 0, tg: sit ? 0.7 : 0, smile: 0.6 }, d.look !== undefined ? { look: d.look } : { cam: 0.35 }, d.charmT > 0 ? { eo: 0.05, arc: 0.6 } : null), psi: S }; }
  r.danger = false; CatRig.prototype.drive.call(r, c); if (d.moving) { r.q.tb = 0.5; r.q.ty = Math.sin(t * 9) * 0.25; r.q.tk = 0; }
  if (r.thO !== undefined) r.q.th = r.thO; return r;
}
{
  const td0 = toonDog, ts0 = toonStray;
  toonDog = function (d) { if (!use3()) return td0(d); const r = dogRigOf(d, DOG_COAT.shiba); dogDrive(d, r); return r.frame() || td0(d); };
  toonBigDog = function (d) { if (!use3()) return toonDog(d); const r = dogRigOf(d, DOG_COAT.wolf); dogDrive(d, r); return r.frame() || td0(d); };
  toonStray = function (d) { if (!use3()) return ts0(d); const r = dogRigOf(d, DOG_COAT.stray); dogDrive(d, r); return r.frame() || ts0(d); };
}
