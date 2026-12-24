// ================= 人的演技：表情、手勢、走路、聽人說話 =================
// 表情＝一組五官的數字，換表情就是慢慢「轉過去」；手勢＝手要去哪，手肘自己彎；
// 說話的時候嘴巴照字開合、講到重點會點頭、手往外帶；聽的人會看著對方、點頭、跟著變臉。
const FACE = {
  calm: { mc: 0.6 },
  smile: { mc: 1.15, mw: 2.0, bl: 0.35 },
  happy: { eo: 0, arc: 1, mc: 1.5, mw: 2.2, bl: 0.6, mg: 0.5 },
  laugh: { eo: 0, arc: 1.15, mo: 0.85, mg: 1, mw: 2.4, bl: 0.7 },
  tender: { eo: 0.55, arc: -0.7, bi: -0.35, bo: 0.15, bv: 0.5, mc: 1.2, mw: 1.9, bl: 0.5 },
  love: { heart: 1, eo: 1, mc: 1.6, mw: 2.2, mg: 0.7, bl: 0.8 },
  shy: { gx: 0.95, gy: -0.45, bi: -0.55, bo: 0.3, bv: 0.7, wv: 1, bl: 1 },
  sad: { eo: 0.72, gy: -0.55, bi: -1.35, bo: 0.6, bv: 1, mc: -1.35, mw: 1.7 },
  cry: { eo: 0, arc: -0.9, bi: -1.45, bo: 0.65, bv: 1, mc: -1.5, mw: 1.8, tear: 1, bl: 0.4 },
  moved: { es: 1.2, wet: 1, bi: -1.15, bo: 0.45, bv: 0.85, mc: 1.05, bl: 0.6 },
  angry: { eo: 0.86, bi: 1.5, bo: -0.95, bv: 1, mc: -1.3, mw: 1.9, vein: 1 },
  shock: { wide: 1, bi: -1.5, bo: -1.25, bv: 1, mo: 0.95, mw: 1.35 },
  worry: { gy: -0.1, bi: -1.35, bo: 0.5, bv: 1, wv: 1, sweat: 1 },
  think: { gx: 0.6, gy: 0.75, bi: -0.2, bo: -1.05, bv: 0.85, mx: 0.9, mc: 0.1, mw: 1.3, dots: 1 },
  doubt: { eo: 0.52, gx: 0.5, bi: 0.8, bo: -0.6, bv: 1, mc: -0.35, mx: 0.8 },
  proud: { eo: 0, arc: -0.55, bi: -0.85, bo: -1.2, bv: 0.9, mc: 1.25, mx: 1, star: 1 },
  firm: { bi: 0.95, bo: -0.7, bv: 1, mc: 0, mw: 1.8 },
  sleepy: { eo: 0.38, bi: -0.4, bo: 0.6, bv: 0.6, mc: 0 },
};
// 手：[往前, 高度, 左右]。a＝講到重點的那一下（0～1）、t＝動作開始多久、w＝一直在動的節拍
const GEST = {
  idle: () => ({}),
  talk: (t, a) => ({ R: [7.2 + a * 1.8, 22.6 + a * 3.6, 8.4 + a * 1.6], hR: 'open', tw: -0.06 * a }),
  explain: (t, a) => { const s = Math.sin(t * 2.6); return { L: [6.8, 22.4 + s * 1.2 + a * 2.6, -9 - a * 2.2], R: [6.8, 22.4 - s * 1.2 + a * 2.6, 9 + a * 2.2], hL: 'open', hR: 'open', tw: s * 0.07 }; },
  wave: t => ({ R: [3.0, 42.6 + Math.sin(t * 9) * 0.6, 14.4 + Math.sin(t * 9) * 2.8], hR: 'open', hr: 0.08, sd: 0.04 }),
  point: (t, a) => ({ R: [12.4 + a * 1.2, 29.5 + a * 1.4, 8.4], hR: 'point', tw: -0.16, ln: 0.07 }),
  chin: t => ({ R: [7.0, 32.0, 3.0], ro: 1, L: [6.2, 22.4, 3.0], lo: 1, hr: 0.12, hp: -0.04 + Math.sin(t * 1.3) * 0.04, re: 0.1 }),
  mouth: t => ({ R: [9.4, 33.2 + Math.abs(Math.sin(t * 8)) * 0.4, 2.2], ro: 1, py: -Math.abs(Math.sin(t * 8)) * 0.5, hp: -0.06 }),
  scratch: t => ({ R: [-1.6, 43 + Math.sin(t * 15) * 0.6, 11], wb: [0, Math.sin(t * 15) * 0.07, 0], re: 1, hr: -0.16, hp: -0.08 }),
  clap: t => { const o = Math.abs(Math.sin(t * 7.5)) * 3.4; return { L: [8.4, 26 + o * 0.2, -1.5 - o], R: [8.4, 26 + o * 0.2, 1.5 + o], lo: 1, ro: 1, py: o * 0.18, hp: 0.04 }; },
  cheer: t => { const j = Math.abs(Math.sin(t * 6.4)); return { L: [1.0, 43.6 + j * 1.8, -14.6], R: [1.0, 43.6 + j * 1.8, 14.6], py: j * 1.9 - 0.4, hp: 0.12, hL: 'open', hR: 'open', jump: j }; },
  hips: () => ({ L: [-0.8, 17.8, -9.4], R: [-0.8, 17.8, 9.4], le: 1.6, re: 1.6, ln: -0.04, hp: 0.06, sh: 0.2 }),
  cross: t => ({ L: [7.4, 22.4, 4.4], R: [8.0, 24.2, -4.4], lo: 1, ro: 1, ln: -0.03, sh: 0.25, sd: Math.sin(t * 0.8) * 0.02 }),
  droop: t => ({ L: [2.6, 14.4, -7.4], R: [2.6, 14.4, 7.4], ln: 0.17, hp: -0.3, sh: -0.9, py: -0.5 - Math.sin(t * 1.4) * 0.15 }),
  please: t => ({ L: [9.0, 27.6 + Math.sin(t * 6) * 0.4, -1.1], R: [9.0, 27.6 + Math.sin(t * 6) * 0.4, 1.1], lo: 1, ro: 1, ln: 0.1, hp: -0.12, py: -0.3 }),
  cheeks: t => ({ L: [7.4, 34.8, -6.2], R: [7.4, 34.8, 6.2], lo: 1, ro: 1, hr: Math.sin(t * 3.2) * 0.13, sd: Math.sin(t * 3.2) * 0.05, pz: Math.sin(t * 3.2) * 0.8 }),
  wipe: t => ({ R: [9.8, 38.4 + Math.sin(t * 5) * 0.5, 5.0 + Math.sin(t * 5) * 0.9], wb: [0, Math.sin(t * 5) * 0.03, Math.sin(t * 5) * 0.07], ro: 1, hp: -0.24, ln: 0.08, sh: Math.max(0, Math.sin(t * 7)) * 0.4 }),
  facepalm: () => ({ R: [10.8, 41.4, 2.4], ro: 1, hp: -0.34, ln: 0.08, sh: -0.4 }),
  shrug: t => ({ L: [5.4, 26.4, -12.8], R: [5.4, 26.4, 12.8], hL: 'open', hR: 'open', sh: 1.5, hr: 0.14, py: -0.2 }),
  bow: t => { const k = t < 0.4 ? smooth(t / 0.4) : t < 1.15 ? 1 : 1 - smooth(clamp((t - 1.15) / 0.5, 0, 1)); return { ln: 0.05 + k * 0.62, hp: -0.12 * k, L: [5.6, 17.4 - k * 1.2, -2.2], R: [5.6, 17.4 - k * 1.2, 2.2], lo: 0, ro: 0, py: -k * 0.8, px: -k * 1.2 }; },
  salute: () => ({ R: [6.2, 42.6, 10], re: 1.4, ro: 1, sh: 0.4, ln: -0.04, hp: 0.05, L: [0.4, 15.4, -8.6] }),
  hold: t => ({ L: [8.6, 23.0 + Math.sin(t * 2) * 0.3, -2.6], R: [8.6, 23.0 + Math.sin(t * 2) * 0.3, 2.6] }),
  photo: t => ({ L: [10.4, 36.4, -4.4], R: [10.4, 36.4, 4.4], lo: 1, ro: 1, prop: 'cam', flash: t % 1.5 > 1.36, ln: 0.05, sd: 0.04 }),
  phone: t => ({ R: [8.6, 27.4, 4.0], ro: 1, item: 'phone', hp: -0.26, gy: -0.7, L: [6.8, 25, -1.4], lo: 1 }),
  whisper: () => ({ R: [8.8, 34.2, 7.4], ro: 1, ln: 0.17, hr: 0.14, sd: -0.05, hR: 'open' }),
  heart: t => ({ L: [7.4, 25.4, -2.2], R: [7.8, 26.6, 2.4], lo: 1, ro: 1, hp: -0.1, hr: 0.08, br: Math.sin(t * 1.8) }),
  nod: t => ({ hp: -0.24 * Math.max(0, Math.sin(Math.min(t, 1.5) * 8.4)) }),
  stir: t => ({ R: [9.6 + Math.cos(t * 3.4) * 1.6, 21.4, 3.2 + Math.sin(t * 3.4) * 2.8], ro: 1, L: [8.6, 18, -6], prop: 'pot', hp: -0.16, gy: -0.6 }),
  paint: t => ({ R: [11 + Math.sin(t * 1.4), 32 + Math.sin(t * 3) * 2.6, 9.5 + Math.sin(t * 2.2) * 1.4], L: [8.4, 22.6, -5.4], item: 'brush', prop: 'palette', tw: -0.1 }),
  look: t => ({ R: [8.6, 43.6, 6.6], ro: 1, re: 1.1, ln: 0.08, sweep: 1, L: [-0.6, 18, -9.2], le: 1.3 }),
  fists: t => { const b = Math.sin(t * 9) * 1.5; return { L: [7.6, 27 + b, -6.2], R: [7.6, 27 - b, 6.2], lo: 1, ro: 1, ln: 0.06, sh: 0.5, py: Math.abs(b) * 0.16 }; },
  squat: t => ({ L: [10.2, 30.4, -4.2], R: [10.2, 30.4, 4.2], lo: 1, ro: 1, prop: 'cam', flash: t % 1.7 > 1.56, py: -5.6, ln: 0.26, hp: -0.1 }),
  raise: t => ({ R: [3.4, 42.8 + Math.sin(t * 17) * 0.35, 13.6 + Math.sin(t * 19) * 0.25], L: [0.6, 15.8, -9.2], hp: 0.08, ln: -0.02 }),
  eat: t => ({ R: [9.0, 31.4 + Math.max(0, Math.sin(t * 3)) * 1.8, 1.6], ro: 1, L: [7.6, 24, -2.4], hp: -0.1 - Math.max(0, Math.sin(t * 0.9)) * 0.16 }),
  peek: t => ({ R: [9.6, 27, 6.4], L: [9.6, 27, -6.4], py: -1.2 + Math.sin(t * 1.4) * 0.5, ln: 0.12, hp: 0.04 }),
  tiptoe: t => ({ L: [7.4, 25 + Math.sin(t * 5), -6.4], R: [7.4, 25 - Math.sin(t * 5), 6.4], ln: 0.2, hp: 0.06, py: -1.4, sh: 0.8 }),
  give: (t, a) => ({ L: [11, 24, -3.4], R: [11.4, 24.4, 3.4], ln: 0.13 }),
  stretch: t => ({ L: [-1.6, 44.4, -15.4], R: [-1.6, 45, 15.4], ln: -0.08, hp: 0.16, py: 0.5 }),
  light: () => ({ R: [9.4, 19.4, 6.2], item: 'torch' }),
};
// 走路：腳踩地往後、抬起來往前；手跟腳相反
function manWalk(ph, a = 1) {
  const s = 5.2 * a, D = 0.58, F = o => gaitFoot(ph + o, D, s, 2.6 * a), l = F(0), r = F(0.5), w = ph * Math.PI * 2, sw = Math.cos(w);
  return { lx: l[0], ly: l[1], rx: r[0], ry: r[1], lz: -2.7, rz: 2.7, py: -0.35 + Math.abs(Math.sin(w)) * 0.9 * a, ln: 0.07 * a, tw: sw * 0.13 * a, sd: Math.sin(w) * 0.025, lf: 1 - sw * 5.4 * a, rf: 1 + sw * 5.4 * a, lu: 15.6 + Math.abs(sw) * 1.5 * a, ru: 15.6 + Math.abs(sw) * 1.5 * a, lr: -8.6, rr: 8.6, hp: 0.02, hr: Math.sin(w) * 0.02 };
}
const MSPR = { lf: [13, 0.7], lu: [13, 0.7], lr: [13, 0.7], rf: [14, 0.7], ru: [14, 0.7], rr: [14, 0.7], hy: [11, 0.82], hp: [13, 0.72], hr: [9, 0.7], cam: [9, 1], ln: [10, 0.8], sd: [8, 0.7], tw: [9, 0.8], sh: [12, 0.7], px: [8, 0.9], py: [15, 0.7], pz: [6, 0.8], eo: [34, 1], arc: [20, 0.8], gx: [26, 1], gy: [26, 1], bi: [18, 0.65], bo: [18, 0.65], bv: [16, 1], mo: [34, 0.85], mw: [22, 0.8], mc: [16, 0.7], mg: [18, 1], mx: [14, 0.8], wv: [16, 1], bl: [5, 1], es: [14, 0.6], heart: [30, 1], wide: [26, 0.75], tear: [6, 1], sweat: [9, 1], vein: [12, 0.6], star: [10, 0.6], wet: [9, 1], dots: [10, 1], lo: [22, 1], ro: [22, 1], le: [9, 0.9], re: [9, 0.9], lx: [16, 1], lz: [16, 1], rx: [16, 1], rz: [16, 1], br: [8, 1] };
class ManRig {
  constructor(S) { this.S = S; this.q = Object.assign({}, MAN_REST); this.v = {}; for (const k of MAN_KEYS) this.v[k] = 0; this.psi = Math.PI / 2; this.vpsi = 0; this.t = Math.random() * 20; this.ph = Math.random(); this.blinkN = 1 + Math.random() * 3; this.blinkT = 0; this.sac = 0; this.sx = 0; this.sy = 0; this.g = 'idle'; this.gt = 0; this.acc = 0; this.hx = 0; this.lift = {}; this.look = 0; this.seed = Math.random() * 9; }
  snap(G, psi) { for (const k of MAN_KEYS) { this.q[k] = G[k] === undefined ? MAN_REST[k] : G[k]; this.v[k] = 0; } if (psi !== undefined) this.psi = psi; this.vpsi = 0; return this; }
  accent(k = 1) { this.acc = Math.max(this.acc, k); this.accN = (this.accN || 0) + 1; }
  // W：{ psi, moving, speed, face, gest, talk(0~1 嘴巴), look: 轉頭看哪（世界角度）, night, k }
  act(dt, W) {
    this.t += dt; const t = this.t, G = {}; for (const k of MAN_KEYS) G[k] = MAN_REST[k];
    if (this.S.blush) G.bl = 0.28; if (this.S.brows) G.bv = 1;
    const f = FACE[W.face] || null; if (f) for (const k in f) G[k] = f[k];
    // 手勢（換手勢的時候先往反方向收一點）
    const gn = W.gest || 'idle'; if (gn !== this.g) { this.g = gn; this.gt = 0; } else this.gt += dt; this.acc *= Math.exp(-dt * 4.6); const a = this.acc, H = (GEST[gn] || GEST.idle)(this.gt, a, t); this.H = H;
    if (W.moving) {
      const v = W.speed || 24; this.ph += dt * clamp(v / 17.5, 0.7, 3.2); Object.assign(G, manWalk(this.ph, clamp(v / 26, 0.55, 1.25)), f ? {} : {}); if (f) for (const k in f) G[k] = f[k];
      if (H.R && W.gest !== 'talk') { [G.rf, G.ru, G.rr] = H.R; G.ro = H.ro || 0; } if (H.L && W.gest !== 'talk') { [G.lf, G.lu, G.lr] = H.L; G.lo = H.lo || 0; }
    } else {
      if (H.L) [G.lf, G.lu, G.lr] = H.L; if (H.R) [G.rf, G.ru, G.rr] = H.R; for (const k of ['ln', 'sd', 'tw', 'sh', 'hp', 'hr', 'py', 'px', 'pz', 'le', 're', 'lo', 'ro', 'gy', 'gx']) if (H[k] !== undefined) G[k] = (k === 'gy' || k === 'gx' ? 0 : G[k]) + H[k]; if (H.feet) Object.assign(G, H.feet);
      // 站著也會換重心、呼吸
      const s = this.seed, w = Math.sin(t * 0.42 + s) * 0.7 + Math.sin(t * 0.23 + s * 2) * 0.5; G.pz += w; G.sd -= w * 0.018; G.hr += Math.sin(t * 0.37 + s) * 0.03; G.hy += Math.sin(t * 0.31 + s * 3) * 0.05; G.py -= Math.max(0, Math.abs(w) - 0.6) * 0.25;
      if (!H.L) { G.lf += Math.sin(t * 0.7 + s) * 0.4; G.lr -= Math.abs(w) * 0.2; } if (!H.R) { G.rf += Math.sin(t * 0.6 + s) * 0.4; }
      if (this.gt < 0.13 && gn !== 'idle') { G.py -= 0.9; G.hp -= 0.08; if (H.R) { G.rf *= 0.6; G.ru -= 2; } if (H.L) { G.lf *= 0.6; G.lu -= 2; } }
    }
    if (this.umb) { G.lf = 7.4; G.lu = 25.6 + (W.moving ? Math.sin(this.ph * Math.PI * 4) * 0.4 : 0); G.lr = -10.4; G.lo = 1; G.le = 0.5; }   // 下雨天：左手撐著傘
    G.br += Math.sin(t * 1.9 + this.seed);
    // 說話：嘴巴、點頭、身體跟著重點往前
    if (W.talk !== undefined && W.talk !== null) { const o = W.talk; G.mo = Math.max(0, o) * (FACE[W.face] && FACE[W.face].mo ? 1.05 : 0.9); G.mw = lerp(G.mw, 1.55, 0.35) + (o > 0.5 ? 0.15 : 0); G.dots = 0; if (o > 0.02) G.wv = 0; }
    G.hp -= a * 0.13; G.py -= a * 0.45; G.ln += a * 0.05; G.hr += a * 0.05 * ((this.accN || 0) % 2 ? 1 : -1);
    // 看著誰
    if (W.look !== undefined && W.look !== null) { const rel = clamp(wrapA(W.look - W.psi), -1.25, 1.25); G.hy += rel * 0.78; G.cam = W.cam === undefined ? 0.1 : W.cam; G.gx += clamp(-rel * 0.45 + 0, -0.5, 0.5) * -1; }
    else if (W.cam !== undefined) G.cam = W.cam;
    if (W.lookY) { G.hp += W.lookY * 0.55; G.gy += W.lookY * 1.1; }
    if (this.S.hairStyle === 'cap' && G.hp < 0) G.hp *= 0.4; // 戴帽子的人低頭會被帽簷整個遮住：用眼睛往下看就好
    if (H.sweep) G.hy += Math.sin(t * 1.5) * 0.55;
    // 眨眼、眼珠小小地動
    if (W.eo !== undefined && W.eo !== null) { G.eo = W.eo; G.arc = W.eo < 0.1 ? 0.3 : 0; this.blinkN = 2; this.blinkT = 0; }
    this.blinkN -= dt; if (this.blinkN <= 0) { this.blinkN = Math.random() < 0.18 ? 0.22 : 1.7 + Math.random() * 3.4; this.blinkT = 0.12; } if (this.blinkT > 0) { this.blinkT -= dt; if (G.eo > 0.2 && G.wide < 0.5) { G.eo = 0; G.arc = 0.12; } }
    this.sac -= dt; if (this.sac <= 0) { this.sac = 0.5 + Math.random() * 1.8; this.sx = (Math.random() - 0.5) * 0.45; this.sy = (Math.random() - 0.5) * 0.25; } G.gx += this.sx; G.gy += this.sy;
    // 彈簧
    const q = this.q, v = this.v, K = W.k || 1, n = Math.max(1, Math.ceil(dt / 0.017)), h = dt / n, foot = W.moving ? 1 - Math.exp(-dt * 38) : 0;
    for (const k of MAN_KEYS) { if (k === 'tailx' || k === 'taily' || k === 'tailz' || k === 'th') continue; if (foot && (k === 'lx' || k === 'ly' || k === 'rx' || k === 'ry')) { q[k] += (G[k] - q[k]) * foot; v[k] = 0; continue; } const S = MSPR[k] || [12, 0.9], w = S[0] * (k === 'eo' || k === 'mo' ? 1 : K), z = S[1]; for (let i = 0; i < n; i++) { v[k] += (w * w * (G[k] - q[k]) - 2 * z * w * v[k]) * h; q[k] += v[k] * h; } }
    this.up = (this.up || 0) + ((W.up || 0) - (this.up || 0)) * Math.min(1, dt * 5);
    this.lift.l = W.moving ? 0 : Math.min(1.6, Math.max(0, Math.hypot(G.lx - q.lx, G.lz - q.lz) - 0.4) * 0.6); this.lift.r = W.moving ? 0 : Math.min(1.6, Math.max(0, Math.hypot(G.rx - q.rx, G.rz - q.rz) - 0.4) * 0.6);
    let d = turnWay(this, W.psi); const w = W.turn || 9; for (let i = 0; i < n; i++) { this.vpsi += (w * w * d - 1.8 * w * this.vpsi) * h; this.psi += this.vpsi * h; d -= this.vpsi * h; } this.psi = wrapA(this.psi);
    // 馬尾：甩一甩
    const yaw = this.psi + q.hy, dy = wrapA(yaw - (this.py0 === undefined ? yaw : this.py0)); this.py0 = yaw; const kx = clamp(dy / Math.max(dt, 0.005), -12, 12), T = [Math.cos(yaw + Math.PI / 2) * -kx * 0.55 + (W.moving ? -Math.cos(this.psi) * 2.2 : 0), Math.max(0, Math.abs(kx) - 2) * 0.25 + (W.moving ? Math.abs(Math.sin(this.ph * Math.PI * 2)) * 1.2 : 0), Math.sin(yaw + Math.PI / 2) * -kx * 0.55 + (W.moving ? -Math.sin(this.psi) * 2.2 : 0)]; ['tailx', 'taily', 'tailz'].forEach((k, j) => { for (let i = 0; i < n; i++) { v[k] += (64 * (T[j] - q[k]) - 5.2 * v[k]) * h; q[k] += v[k] * h; } });
    return this;
  }
  solve(th) { const q = Object.assign({}, this.q); q.ly += this.lift.l || 0; q.ry += this.lift.r || 0; q.hy += clamp(this.vpsi * 0.05, -0.45, 0.45); return [manSolve(q, this.S, this.psi, th === undefined ? (this.thO === undefined ? q.th : this.thO) : th), q]; }
}
// ---------- 手上的東西 ----------
const MITEM = {
  phone: { hand: 1, draw(g, h) { const I = 0.9; g.fillStyle = CM.ink; CM.rr(g, h[0] - 2.8 - I, h[1] - 7.2 - I, 5.2 + I * 2, 8.4 + I * 2, 1.6); g.fill(); g.fillStyle = '#2f3448'; CM.rr(g, h[0] - 2.8, h[1] - 7.2, 5.2, 8.4, 1); g.fill(); g.fillStyle = '#9fd0f0'; CM.rr(g, h[0] - 2.1, h[1] - 6.4, 3.8, 6.2, 0.5); g.fill(); } },
  brush: { hand: 1, draw(g, h, e) { const dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1, u = [dx / l * 0.5 + 0.35, dy / l * 0.5 - 0.75], b = [h[0] + u[0] * 9, h[1] + u[1] * 9]; limb2(g, h, b, 1.5, 1.2, '#c98d4a', CM.ink, 0.8); _ell(g, b[0] + u[0] * 1.6, b[1] + u[1] * 1.6, 1.5 + 0.8, 2.2 + 0.8, CM.ink); _ell(g, b[0] + u[0] * 1.6, b[1] + u[1] * 1.6, 1.5, 2.2, '#9a6ad0'); } },
  torch: { hand: 1, draw(g, h, e) { const dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1, b = [h[0] + dx / l * 5, h[1] + dy / l * 5]; limb2(g, h, b, 3, 3.4, '#3a3f52', CM.ink, 0.9); _ell(g, b[0], b[1], 2.3 + 0.9, 2.3 + 0.9, CM.ink); _ell(g, b[0], b[1], 2.3, 2.3, '#ffe58a'); } },
};
const MPROP = {
  cam(g, J, H) { const p = J.tj(11.6, 21.6, 0), I = 0.95; g.fillStyle = CM.ink; CM.rr(g, p[0] - 6.4 - I, p[1] - 4 - I, 12.8 + I * 2, 8.4 + I * 2, 2); g.fill(); g.fillStyle = '#3a3f52'; CM.rr(g, p[0] - 6.4, p[1] - 4, 12.8, 8.4, 1.3); g.fill(); _ell(g, p[0], p[1] + 0.3, 3.4 + I, 3.4 + I, CM.ink); _ell(g, p[0], p[1] + 0.3, 3.4, 3.4, '#8fb8e0'); _ell(g, p[0] - 1.1, p[1] - 0.8, 0.9, 0.9, '#ffffff'); g.fillStyle = H.flash ? '#fffbe0' : '#e8c46a'; CM.rr(g, p[0] + 2.4, p[1] - 5.8, 2.8, 2, 0.5); g.fill(); if (H.flash) { g.strokeStyle = '#fff2a0'; g.lineWidth = 1.3; for (let i = 0; i < 7; i++) { const a = i * 0.9; g.beginPath(); g.moveTo(p[0] + 3.8 + Math.cos(a) * 3, p[1] - 5 + Math.sin(a) * 3); g.lineTo(p[0] + 3.8 + Math.cos(a) * 7, p[1] - 5 + Math.sin(a) * 7); g.stroke(); } } },
  pot(g, J, H, rig) { const p = J.tj(10.4, 1.4, 0), I = 0.95, h = J.pj(J.arms[1].h), t = rig.t; limb2(g, h, [p[0] + (h[0] - p[0]) * 0.35, p[1] - 3.4], 1.5, 1.5, '#b8bcc8', CM.ink, 0.8); g.fillStyle = CM.ink; CM.rr(g, p[0] - 9.6 - I, p[1] - 3.4 - I, 19.2 + I * 2, 8.6 + I * 2, 3); g.fill(); g.fillStyle = '#8a8f9e'; CM.rr(g, p[0] - 9.6, p[1] - 3.4, 19.2, 8.6, 2.4); g.fill(); _ell(g, p[0], p[1] - 3.2, 9.2, 2.2, CM.ink); _ell(g, p[0], p[1] - 3.1, 8.4, 1.6, '#fff2dc'); for (const [x, k] of [[-4.6, 0], [0.6, 2], [4.8, 4]]) _ell(g, p[0] + x, p[1] - 3.4 + Math.sin(t * 2.6 + k) * 0.3, 1.5, 1.05, k === 2 ? '#ffd0dc' : '#ffffff'); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.1; for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1, x = p[0] - 5 + i * 5; g.globalAlpha = (1 - u) * 0.7; g.beginPath(); g.moveTo(x, p[1] - 5 - u * 9); g.quadraticCurveTo(x + 1.8, p[1] - 7 - u * 9, x, p[1] - 9 - u * 9); g.stroke(); } g.globalAlpha = 1; },
  palette(g, J) { const p = J.pj(J.arms[0].h), I = 0.9; _ell(g, p[0] - 1.6, p[1] - 0.8, 6 + I, 4 + I, CM.ink, -0.2); _ell(g, p[0] - 1.6, p[1] - 0.8, 6, 4, '#e8c89a', -0.2); [['#e8394d', -5], ['#ffc61a', -2], ['#7aa2e8', 1.2]].forEach(([c, x]) => _ell(g, p[0] + x, p[1] - 1.8 + Math.abs(x + 2) * 0.12, 1.15, 0.95, c)); },
};
// ---------- 接到遊戲裡的每個人 ----------
const MF = { w: 84, h: 74, base: 63, sc: 1.06 }, MRIGS = new Map(), MCACHE = new Map(); let MAN_PX = 3, MAN_FPS = 15;
// 下戲的演員：畫布和貼圖馬上還給手機
function freeRig(r) { if (!r || !r.cv) return; try { const e = GL3.texMap && GL3.texMap.get(r.cv); if (e) { GL3.gl.deleteTexture(e); GL3.texMap.delete(r.cv); } } catch (e) { } r.cv.width = r.cv.height = 1; r.cv = null; r.info = null; }
// 在自己家裡穿室內拖：同一個人，只換腳上的
const SLIPPERS = { wang: ['#f7e3ea', '#ef86ab'], lin: ['#5e6c82', '#8ba0bc'] }, HOME_LOOKS = {}, homeLook = key => { if (HOME_LOOKS[key]) return HOME_LOOKS[key]; const P = PEOPLE[key], c = SLIPPERS[key]; if (!P || !P.kit || !c) return P; return (HOME_LOOKS[key] = Object.assign({}, P, { kit: P.kit.filter(p => p[2] !== 'foot').concat([['foot', 'white', 'foot'], ['slip_sole', 'sole', 'foot'], ['slip_strap', 'shoes', 'foot']]), shoes: c[1], pal: Object.assign({}, P.pal, { sole: c[0] }), mat3: null })); }, atHome = () => !!(G.scene && G.scene.zone && G.scene.zone.isHome), lookOf = key => atHome() && homeLook(key) || PEOPLE[key];
const WEAR = {};   // 身上多披的東西：名字 → 整套衣服
function manRigOf(h) { let r = h.mrig; const hk = h.wear || (h.inHome ? 1 : 0); if (r && r.key === h.key) { if ((r.hk || 0) !== hk) { r.S = WEAR[hk] || (hk && homeLook(h.key)) || PEOPLE[h.key] || PEOPLE.lin; r.hk = hk; r.dT = -9; } return r; } const S = WEAR[hk] || (hk && homeLook(h.key)) || PEOPLE[h.key] || PEOPLE.lin; r = h.temp ? MRIGS.get(h.temp) : null; if (!r) { r = new ManRig(S); r.key = h.key; r.hk = hk; if (h.temp) MRIGS.set(h.temp, r); } h.mrig = r; return r; }
// 沒有字的時候的嘴巴（頭上有泡泡但不知道在說什麼）
const mumble = t => Math.max(0, Math.sin(t * 13) * 0.55 + Math.sin(t * 21.7) * 0.4 + 0.12);
ManRig.prototype.drive = function (h, night) {
  const now = performance.now() / 1000; let dt = h.live ? Math.min(0.1, now - (this.wall === undefined ? now : this.wall)) : (h.t || 0) - (this.lt === undefined ? h.t || 0 : this.lt); const fresh = this.lt === undefined || Math.abs(dt) > 1.5; this.wall = now; this.lt = h.t || 0; if (dt < 0 || dt > 1.5) dt = 0; dt = Math.min(dt, 0.12);
  // 方向、速度：看他真的往哪走
  let vx = 0, vy = 0; if (this.lx !== undefined && dt > 0.001) { vx = (h.x - this.lx) / dt; vy = (h.y - this.ly) / dt; if (!(Math.hypot(vx, vy) < 200)) vx = vy = 0; } if (dt > 0.001 || this.lx === undefined) { this.lx = h.x; this.ly = h.y; } const sp = Math.hypot(vx, vy); this.sp = (this.sp || 0) + (((h.moving ? (sp > 3 ? sp : 20) : 0)) - (this.sp || 0)) * Math.min(1, dt * 9);
  const D = h.turning > 0 && h.ang !== undefined ? h.ang : DIR_ANG[h.dir] === undefined ? Math.PI / 2 : DIR_ANG[h.dir], head = h.moving && sp > 3 ? Math.atan2(vy, vx) : D; let psi = h.film && h.film.psi !== undefined && !(h.moving && sp > 3) ? h.film.psi : head + (Math.abs(Math.cos(head)) > 0.5 ? 0.34 * Math.sign(Math.cos(head)) : Math.sin(head) < 0 ? 0.42 : -0.1);
  // 表情、手勢
  const md = h.film && h.film.mood ? h.film.mood : h.mood && h.moodT > 0 ? h.mood : idleMood(h); let face = md ? md.e : null, gest = md ? md.p : 'idle', talk = null;
  if (h.film) { talk = h.film.mouth; } else if (h.bubble) { talk = mumble(this.t); if (this.t - (this.la || 0) > 0.85) { this.la = this.t; this.accent(0.6); } }
  if (night && this.S.flashlight && (gest === 'idle' || gest === 'look' || gest === 'talk') && !h.film) gest = gest === 'look' ? 'look' : 'light';
  this.hold = h.hold || null; this.deco = h.deco || null; this.umb = !!h.umbUp;
  const look = h.film && h.film.look !== undefined ? h.film.look : h.lookAng !== undefined ? h.lookAng : null; const W = { psi, turn: h.moving || h.turning > 0 ? 9 + 11 * clamp((Math.abs(wrapA(psi - this.psi)) - 0.7) / 0.6, 0, 1) : 9, moving: !!h.moving, speed: this.sp, face, gest, talk, look, lookY: h.film ? h.film.lookY : 0, eo: h.film ? h.film.eo : h.shutEye ? 0.02 : undefined, up: h.film ? h.film.up || 0 : 0, cam: h.film ? h.film.cam : h.lookAng !== undefined ? 0.12 : undefined, k: h.film ? h.film.k : 1 };
  if (fresh) { this.act(0.0001, W); this.snap(Object.assign({}, MAN_REST, { bl: this.S.blush ? 0.28 : 0 }), psi); for (let i = 0; i < 12; i++) this.act(0.05, W); } else if (dt > 0) this.act(dt, W);
  return this;
};
ManRig.prototype.frame = function (o = {}) {
  const k = o.px || MAN_PX, W = Math.round(MF.w * k), Hh = Math.round(MF.h * k); if (!this.cv) this.cv = document.createElement('canvas'); if (this.cv.width !== W) { this.cv.width = W; this.cv.height = Hh; this.info = null; }
  const gap = 1 / (k > 4 ? 31 : MAN_FPS); if (this.info && Math.abs(this.t - (this.dT || 0)) < gap) return this.info; this.dT = this.t;
  const [J, q] = this.solve(), g = this.cv.getContext('2d'), H = this.H || {}; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, Hh); g.setTransform(k, 0, 0, k, W / 2, MF.base * k);
  const item = this.hold || (H.item && MITEM[H.item] ? MITEM[H.item] : null), pf = (H.prop && MPROP[H.prop]) || this.deco ? (gg, JJ, st) => { if (st !== 'top') return; if (H.prop && MPROP[H.prop]) MPROP[H.prop](gg, JJ, H, this); if (this.deco) this.deco(gg, JJ, this); } : null; drawMan(g, J, q, this.S, { det: k > 4 ? 2 : 1, ink: k > 6 ? 0.66 : k > 4 ? 0.8 : 0.95, handL: H.hL, handR: H.hR, item, prop: pf });
  this.cv.__dirty = true; const u = MF.sc / TU; this.headAt = J.pj(J.H); return this.info = { img: this.cv, w: MF.w * u, h: MF.h * u, flip: false, ax: 0.5, foot: (MF.h - MF.base) * u, man: this, up: 0 };
};
// 遠遠的路人、巡邏的背景人物（每格都是新物件）：走路姿勢固定幾張，畫過就留著用
function manCached(h, night) {
  const S = PEOPLE[h.key] || PEOPLE.lin, D = DIR_ANG[h.dir] === undefined ? Math.PI / 2 : DIR_ANG[h.dir], psi = D + (Math.abs(Math.cos(D)) > 0.5 ? 0.34 * Math.sign(Math.cos(D)) : Math.sin(D) < 0 ? 0.42 : -0.1), t = h.t || 0, f = h.moving ? Math.floor(t * 13) % 10 : Math.floor(t * 1.5) % 4, md = h.mood && h.moodT > 0 ? h.mood : null, tk = h.bubble ? Math.floor(t * 7) % 2 : 0, fl = night && S.flashlight ? 1 : 0, id = [h.key, h.dir, h.moving ? 'w' : 's', f, md ? md.e + md.p : '', tk, fl].join();
  let a = MCACHE.get(id); if (a) return a; const r = new ManRig(S); r.t = 0; r.ph = f / 10; r.seed = 1; r.blinkN = 99; const W = { psi, moving: false, face: md && md.e, gest: md ? md.p : fl ? 'light' : 'idle', talk: tk ? 0.8 : null }; r.snap(MAN_REST, psi); for (let i = 0; i < 16; i++) r.act(0.05, W); if (h.moving) { const w = manWalk(f / 10, 0.95); for (const k in w) if (!(fl && (k === 'rf' || k === 'ru' || k === 'rr'))) r.q[k] = w[k]; } r.lift = {}; r.vpsi = 0; r.t = f; a = r.frame({ px: 3 }); const c = Object.assign({}, a, { man: null, up: 0 }); MCACHE.set(id, c); if (MCACHE.size > 260) { const k = MCACHE.keys().next().value; MCACHE.delete(k); } return c;
}
toonHuman = function (h, night) { if (!(h instanceof Human) && !h.mrig) return manCached(h, night); const r = manRigOf(h); r.drive(h, night); const a = r.frame(); a.up = r.up || 0; return a; };
warmPeople = () => [];
