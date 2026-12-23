// ================= 貓的動作：全部照影片裡那隻貓 =================
// 端坐、轉頭、瞇眼喵、低頭聞地板、走過來蹭、翹著短尾巴走開、蹲下、撲通側躺、伸懶腰、抬頭看人、打滾用手遮臉。
const CPOSE = {
  stand: {},
  // 端坐：屁股大、胸挺起來、尾巴繞在旁邊
  sit: { px: -5.4, py: 5.7, cx: 2.4, cy: 14.0, arch: 2.3, belly: 1.14, fat: 1.05, np: 1.12, nl: 7.4, ax: 5.4, az: 1.8, bx: 5.0, bz: -1.8, dx: 0.4, dz: 4.7, ex: 0.4, ez: -4.7, hf: 0, tb: 0.5, ty: 0.85, tk: 0.08, cam: 0.6 },
  // 坐著低頭聞地板
  sniff: { px: -5.6, py: 5.8, cx: 4.4, cy: 11.2, arch: 2.9, belly: 1.12, fat: 1.05, np: -0.42, nl: 8.6, hp: -0.62, ax: 6.6, az: 2.0, bx: 6.0, bz: -2.0, dx: 0.2, dz: 4.7, ex: 0.2, ez: -4.7, hf: 0, tb: 0.5, ty: 0.85, tk: 0.08, cam: 0.25, er: 0.5, el: 0.5, lid: 0.42, gy: -0.6 },
  // 站著低頭聞
  sniffStand: { cy: 12.6, np: -0.62, nl: 9.0, hp: -0.55, arch: 1.4, tb: 0.35, cam: 0.2, er: 0.35, el: 0.35, lid: 0.4, gy: -0.6 },
  // 母雞蹲
  loaf: { px: -6.0, py: 5.4, cx: 5.4, cy: 6.0, arch: 1.7, fat: 1.05, np: 0.95, nl: 7.4, ax: 6.6, az: 1.5, bx: 6.6, bz: -1.5, dx: -1.8, dz: 4.3, ex: -1.8, ez: -4.3, hf: 0, tb: 0.2, ty: 0.9, tk: 0.05, cam: 0.45 },
  // 壓低身體（躲、準備撲）
  crouch: { px: -8.4, py: 8.4, cx: 7.0, cy: 7.8, arch: 1.5, np: 0.3, nl: 8.0, ax: 9.4, bx: 9.0, dx: -6.8, dz: 3.6, ex: -7.2, ez: -3.6, hf: 0.35, tb: 0.15, tk: 0.3, lid: 0.3, pu: 0.8 },
  // 站起來、前腳搭在花盆上，伸長脖子聞花
  reach: { px: -6.8, py: 10.8, cx: 3.4, cy: 19.6, arch: 1.3, np: 0.72, nl: 8.6, hp: -0.12, ax: 11.6, ay: 13.2, az: 1.8, bx: 10.6, by: 12.6, bz: -1.8, dx: -7.4, dz: 3.2, ex: -9.2, ez: -3.0, hf: 0.45, pf: 0.2, tb: 0.35, ty: 0.3, tk: 0.5, cam: 0.12 },
  // 屁股往下坐、準備倒下（影片 42 秒）
  lower: { px: -7.6, py: 7.0, cx: 5.6, cy: 10.6, arch: 2.0, np: 0.5, ax: 9.2, bx: 7.6, dx: -3.4, dz: 4.4, ex: -4.6, ez: -4.2, hf: 0.2, tb: 0.1, ty: 0.5, cam: 0.2 },
  // 側躺伸懶腰：前後腳拉到最長
  stretchSide: { th: 0.62, px: -9.8, py: 4.7, cx: 8.8, cy: 4.6, arch: 0.2, rp: -1.38, rc: -1.28, np: 0.02, nl: 8.6, hr: -0.35, hp: 0.12, cam: 0.35, ax: 21.5, ay: 2.6, az: 3.4, bx: 20.5, by: 0, bz: 0.2, dx: -23.5, dy: 2.2, dz: 1.6, ex: -21, ey: 0, ez: 5.4, pf: 1, ph: 1, tb: 0.35, ty: 0, tk: 0.5, eo: 0.05, arc: -0.35 },
  // 側躺抬頭看人
  side: { th: 0.6, px: -8.6, py: 4.8, cx: 5.8, cy: 5.9, arch: 0.7, rp: -1.3, rc: -0.52, np: 0.92, nl: 7.8, cam: 0.72, ax: 15.6, ay: 0, az: 4.4, bx: 13.6, by: 0, bz: -1.4, dx: -15.5, dy: 2.4, dz: 8.0, ex: -10.6, ey: 0, ez: 9.6, pf: 0.8, ph: 1, tb: 0.5, ty: 0, tk: 0.7 },
  // 打滾：手蓋住臉、後腳踢出去
  roll: { th: 0.62, px: -8.8, py: 4.9, cx: 7.0, cy: 4.8, arch: -0.6, rp: -1.95, rc: -1.85, np: -0.02, nl: 7.4, hr: -1.15, hp: 0.15, cam: 0.55, ax: 14.6, ay: 9.2, az: 4.2, bx: 19.0, by: 1.4, bz: 3.4, dx: -19.0, dy: 5.4, dz: 4.6, ex: -14.8, ey: 1.0, ez: 10.4, pf: 1, ph: 1, tb: 0.35, ty: 0, tk: 0.6, eo: 0.05, arc: 0.35, oa: 1 },
  // 翻肚：肚子朝上、手手縮著、頭倒過來看你
  belly: { th: 0.6, px: -8.2, py: 5.1, cx: 6.4, cy: 5.0, arch: -0.9, rp: -2.55, rc: -2.45, np: 0.02, nl: 7.6, hr: -2.35, hp: 0.05, cam: 0.72, ax: 8.4, ay: 11.0, az: 4.4, bx: 11.2, by: 8.8, bz: 6.6, dx: -11.4, dy: 11.2, dz: 4.4, ex: -13.6, ey: 7.0, ez: 9.0, pf: 0.7, ph: 0.7, tb: 0.2, ty: 0.2, tk: 0.5, pu: 0.85, lid: 0.02 },
  // 前腳往前伸、屁股翹高
  bow: { px: -8.4, py: 14.6, cx: 7.2, cy: 6.8, arch: -0.8, np: 0.98, nl: 7.4, ax: 17.0, bx: 16.4, dx: -9.2, ex: -9.6, tb: 1.25, tk: 0.9, eo: 0.06, arc: -0.3, cam: 0.45 },
  // 蹭：背拱起來、尾巴翹高、頭歪過去、眼睛瞇瞇
  rub: { py: 14.6, cy: 13.6, arch: 1.9, np: 0.62, nl: 8.2, hr: 0.42, hp: -0.12, tb: 1.42, tk: 0.7, eo: 0.05, arc: -0.55, smile: 0.7, cam: 0.35, er: 0.25, el: 0.25 },
  // 弓背炸毛：對決、被嚇到
  hiss: { px: -7.2, py: 15.4, cx: 6.2, cy: 13.6, arch: 4.4, np: 0.42, nl: 7.4, hp: -0.1, tb: 1.35, tk: 0.5, puff: 0.75, er: 1.0, el: 1.0, ef: 0.45, eo: 1.05, lid: 0.3, pu: 0.85, ax: 7.2, bx: 6.4, dx: -7.6, ex: -8.2, cam: 0.35 },
  // 舔手手
  groom: { px: -5.4, py: 5.7, cx: 2.6, cy: 13.4, arch: 2.5, belly: 1.14, fat: 1.05, np: 0.72, nl: 7.4, hp: -0.55, ax: 8.8, ay: 10.0, az: 0.9, bx: 5.0, bz: -1.8, dx: 0.4, dz: 4.7, ex: 0.4, ez: -4.7, hf: 0, pf: 0, tb: 0.5, ty: 0.85, tk: 0.08, cam: 0.5, eo: 0.05, arc: 0.1, tg: 0.8, oa: 1 },
  // 睡
  sleep: { px: -5.8, py: 5.0, cx: 4.8, cy: 5.2, arch: 1.9, fat: 1.05, np: -0.05, nl: 6.4, hp: -0.25, hr: 0.25, ax: 7.6, az: 1.4, bx: 7.6, bz: -1.4, dx: -1.6, dz: 4.3, ex: -1.6, ez: -4.3, hf: 0, tb: 0.1, ty: 1.2, tk: 0.05, cam: 0.6, eo: 0.02, arc: 0.45 },
};
const cposeQ = (name, over) => Object.assign({}, CAT_REST, CPOSE[name] || {}, over || {});

// ---------- 走路、跑步 ----------
// 四拍走路：右後、右前、左後、左前輪流；踩地時腳往後滑、抬起來往前擺
function gaitFoot(p, duty, s, h) {
  p = ((p % 1) + 1) % 1;
  if (p < duty) return [s * (1 - 2 * p / duty), 0];
  const u = (p - duty) / (1 - duty), e = u * u * (3 - 2 * u); return [-s + 2 * s * e, h * Math.sin(Math.PI * Math.pow(u, 0.85))];
}
function gaitWalk(ph, a = 1, q = {}) { // a：步伐大小
  const s = 6.6 * a, h = 3.2 * a, D = 0.64, w = Math.PI * 2, F = (o, x0) => { const [x, y] = gaitFoot(ph + o, D, s, h); return [x0 + x, y]; };
  const d = F(0, -9.0), A = F(0.75, 7.6), e = F(0.5, -9.0), b = F(0.25, 7.6);
  return Object.assign({ dx: d[0], dy: d[1], ax: A[0], ay: A[1], ex: e[0], ey: e[1], bx: b[0], by: b[1],
    py: 14.0 + Math.cos(ph * w * 2) * 0.42 * a, cy: 14.0 + Math.cos(ph * w * 2 + 1.7) * 0.42 * a, pz: Math.sin(ph * w) * 0.5 * a, cz: Math.sin(ph * w + 1.6) * 0.45 * a, rp: Math.sin(ph * w + 0.6) * 0.07 * a, rc: Math.sin(ph * w + 2.2) * 0.07 * a,
    np: 0.62 + Math.cos(ph * w * 2 + 0.8) * 0.05 * a, hp: -0.02 - Math.cos(ph * w * 2 + 0.8) * 0.04, ty: Math.sin(ph * w) * 0.34, tb: 0.95 + Math.cos(ph * w * 2) * 0.06, hf: 1, cam: 0.2 }, q);
}
// 跑：後腳蹬、身體拉長、前腳收回、背拱起來
function gaitRun(ph, a = 1, q = {}) {
  const w = Math.PI * 2, D = 0.34, F = (o, x0, s, h) => { const [x, y] = gaitFoot(ph + o, D, s, h); return [x0 + x, y]; };
  const g = Math.cos((ph - 0.16) * w);   // 1：縮起來（後腳往前踩）、-1：拉長
  const d = F(0, -7.0, 10.6, 3.3), e = F(-0.1, -7.6, 10.6, 3.3), A = F(0.5, 8.6, 10.4, 5.6), b = F(0.4, 9.4, 10.4, 5.6), air = Math.max(0, Math.sin((ph * 2 - 0.55) * w)) * 1.2;
  return Object.assign({ dx: d[0], dy: d[1] + air, ex: e[0], ey: e[1] + air, ax: A[0], ay: A[1] + air, bx: b[0], by: b[1] + air,
    px: -9.0 + g * 1.9, cx: 8.0 - g * 1.7, arch: 1.1 + g * 2.0, py: 13.2 + Math.sin(ph * w + 0.4) * 1.5 + air, cy: 13.0 - Math.sin(ph * w + 0.4) * 1.4 + air,
    np: 0.42 + Math.sin(ph * w + 0.4) * 0.16, hp: -0.02 - Math.sin(ph * w + 0.4) * 0.12, nl: 8.2, tb: 0.72 + g * 0.35, tk: 0.5, ty: Math.sin(ph * w) * 0.15, hf: 1, cam: 0.12, er: 0.35, el: 0.35, lid: 0.12, pu: 0.8 }, q);
}
// 跳：蹲→蹬→縮腳→伸前腳落地（k 0～1）
function gaitJump(k, q = {}) {
  const up = Math.sin(Math.min(1, k * 1.05) * Math.PI), t = k * 2 - 1;
  return Object.assign({ px: -9.4 - (k < 0.5 ? 1.2 : 0), cx: 8.4, py: 13.0 - t * -1.2, cy: 14.6 - (t + 0.35) * 3.4, arch: 0.4 + Math.max(0, t) * 1.2, np: 0.55 + t * 0.12, hp: -t * 0.28,
    ax: lerp(13.5, 14.5, k), ay: lerp(9.5, 0.4, smooth(k)), bx: lerp(12, 13.6, k), by: lerp(8.0, 0.2, smooth(k)), dx: lerp(-19, -7.5, smooth(k)), dy: lerp(0.5, 4.6, k) + up * 1.2, ex: lerp(-20.5, -8.6, smooth(k)), ey: lerp(0.2, 4.0, k) + up * 1.2,
    pf: 0.6, ph: 0.75 * (1 - k), hf: 1, tb: 0.95 - k * 0.5, tk: 0.4, er: 0.3, el: 0.3, pu: 0.9, lid: 0.02, cam: 0.12, pz: 0, cz: 0 }, q);
}

// ---------- 照影片編的戲 ----------
// 每一步：[秒, 姿勢, 改哪些, {k 動作快慢, psi 轉身}]
const SMALLMEOW = { eo: 0.05, arc: -0.32, mo: 0.42, hp: 0.06 }, BIGMEOW = { eo: 0.02, arc: -0.38, mo: 0.9, hp: 0.16, er: 0.3, el: 0.3, nl: 8.0 }, WIDE = { eo: 1.12, lid: 0.02, pu: 0.8 };
const CCLIP = {
  look: [[1.1, 'sit'], [0.42, 'sit', SMALLMEOW], [1.0, 'sit', WIDE], [0.16, 'sit', { eo: 0.02, arc: 0.1 }], [1.15, 'sit', { look: -0.95, er: -0.2 }, { k: 1.7 }], [0.9, 'sit', {}, { k: 1.5 }]],
  look2: [[0.8, 'sit'], [1.2, 'sit', { look: 0.95, hp: 0.05, el: -0.2 }, { k: 1.6 }], [0.16, 'sit', { eo: 0.02 }], [0.9, 'sit', { cam: 0.9, hr: 0.22 }]],
  meow: [[0.5, 'sit', { cam: 0.85 }], [0.62, 'sit', Object.assign({ cam: 0.85 }, BIGMEOW), { k: 1.6 }], [0.7, 'sit', Object.assign({ cam: 0.85 }, WIDE)]],
  sniff: [[0.5, 'sit', { np: 0.5, hp: -0.45, gy: -0.8, lid: 0.35 }], [0.6, 'sniff'], [1.5, 'sniff', { sniff: 1 }], [0.7, 'sniff', { ny: 0.4, hp: -0.7, sniff: 1 }], [0.5, 'sit', { np: 0.7, hp: -0.1 }], [0.7, 'sit', { lookup: 0.3, cam: 0.8 }]],
  groom: [[0.5, 'groom', { tg: 0, eo: 0.5 }], [2.2, 'groom', { lick: 1 }], [0.7, 'sit', { cam: 0.8 }]],
  yawn: [[0.35, 'sit', { hp: 0.1, eo: 0.5 }], [0.95, 'sit', { mo: 1.25, eo: 0.02, arc: -0.4, hp: 0.34, er: 0.6, el: 0.6, tg: 0.3 }], [0.5, 'sit', { eo: 0.35, tg: 0.3 }], [0.7, 'sit']],
  // 蹲下 → 撲通側躺 → 伸懶腰 → 手摸臉 → 抬頭看人喵 → 打滾
  flop: [[0.55, 'lower'], [0.42, 'lower', { py: 5.6, cy: 9.2, rp: -0.65, rc: -0.2, hy: 0.4, th: 0.5 }, { k: 1.4 }], [0.5, 'stretchSide', { cx: 6, ax: 15, bx: 14, dx: -16, ex: -13, hr: 0 }, { k: 1.3 }], [2.2, 'stretchSide', {}, { k: 0.75 }], [0.9, 'roll', { ax: 13, ay: 6, az: 3.4 }, { k: 0.9 }], [0.5, 'side', { np: 0.5, hp: -0.2, cam: 0.4 }], [1.2, 'side', { cam: 0.8 }], [0.55, 'side', Object.assign({ cam: 0.8, lookup: 0.16 }, SMALLMEOW)], [1.6, 'side', Object.assign({ cam: 0.8, lookup: 0.12, flick: 1 }, WIDE)], [0.9, 'side', { np: 0.35, hp: -0.3, cam: 0.45, lid: 0.45, flick: 1 }]],
  roll: [[0.8, 'side', { np: 0.4 }], [2.8, 'roll', { flick: 1, kick: 1 }], [1.0, 'belly', { cam: 0.8 }, { k: 0.8 }], [0.8, 'side']],
  sideLook: [[1.4, 'side', { flick: 1 }], [1.0, 'side', { look: -0.8 }, { k: 1.5 }], [0.16, 'side', { eo: 0.02 }], [1.2, 'side', { cam: 0.85 }], [0.5, 'side', Object.assign({ cam: 0.85 }, SMALLMEOW)]],
  loafLook: [[1.6, 'loaf'], [1.1, 'loaf', { look: -0.9 }, { k: 1.5 }], [0.16, 'loaf', { eo: 0.02 }], [1.3, 'loaf', { cam: 0.8 }], [1.0, 'loaf', { look: 0.9 }, { k: 1.5 }], [1.2, 'loaf', { eo: 0.4, lid: 0.5 }]],
  nap: [[1.2, 'loaf', { eo: 0.35, lid: 0.55, np: 0.5 }], [5.5, 'sleep'], [0.8, 'loaf', { eo: 0.5, lid: 0.4 }], [0.95, 'loaf', { mo: 1.2, eo: 0.02, arc: -0.4, hp: 0.34, er: 0.6, el: 0.6, tg: 0.3 }], [0.8, 'loaf', { cam: 0.8 }]],
  crouchLook: [[1.0, 'crouch'], [0.9, 'crouch', { look: -0.9 }, { k: 1.5 }], [0.16, 'crouch', { eo: 0.02 }], [0.9, 'crouch', { look: 0.9 }, { k: 1.5 }], [1.0, 'crouch', { cam: 0.6 }]],
};

// ---------- 一隻活的貓 ----------
const CSPR = { tb: [8.5, 0.42], ty: [8, 0.4], tk: [8, 0.42], hy: [15, 0.8], hp: [15, 0.78], hr: [12, 0.75], np: [13, 0.85], ny: [13, 0.85], cam: [12, 0.95], eo: [42, 1], arc: [30, 1], lid: [14, 1], mo: [26, 0.85], tg: [22, 1], er: [26, 0.55], el: [26, 0.55], ef: [16, 0.8], pu: [5, 1], gx: [30, 1], gy: [30, 1], wk: [20, 0.5], th: [6, 1], arch: [12, 0.8], smile: [10, 1], ax: [17, 1], az: [17, 1], bx: [17, 1], bz: [17, 1], dx: [15, 1], dz: [15, 1], ex: [15, 1], ez: [15, 1], oa: [30, 1], ob: [30, 1] };
const CSTEP = ['th', 'smile'];
class CatRig {
  constructor(o = {}) {
    this.q = Object.assign({}, CAT_REST, o.long ? { long: 1 } : {}); this.v = {}; for (const k of CAT_KEYS) this.v[k] = 0;
    this.psi = o.psi === undefined ? 0.4 : o.psi; this.vpsi = 0; this.t = Math.random() * 9; this.ph = 0; this.clip = null; this.ci = 0; this.ct = 0; this.blink = 1.5; this.blinkT = 0; this.flickT = 0; this.earT = 2; this.long = !!o.long; this.goal = CAT_REST; this.gk = 1; this.idle = 0; this.lift = {};
  }
  // 直接擺好（第一格、特寫開場）
  snap(goal, psi) { for (const k of CAT_KEYS) { this.q[k] = goal[k] === undefined ? CAT_REST[k] : goal[k]; this.v[k] = 0; } if (psi !== undefined) { this.psi = psi; this.vpsi = 0; } return this; }
  play(name) { this.clip = CCLIP[name]; this.clipName = name; this.ci = 0; this.ct = 0; return this; }
  // 演到哪一步 → 目標姿勢
  acting(dt, next) {
    if (!this.clip) next && next(this);
    if (!this.clip) return { name: 'sit', over: null, k: 1 };
    this.ct += dt; while (this.clip && this.ct >= this.clip[this.ci][0]) { this.ct -= this.clip[this.ci][0]; this.ci++; if (this.ci >= this.clip.length) { this.clip = null; if (next) next(this); else this.ci = 0; if (!this.clip) return { name: 'sit', over: null, k: 1 }; this.ci = 0; } }
    const s = this.clip[this.ci]; return { name: s[1], over: s[2], k: (s[3] && s[3].k) || 1, psi: s[3] && s[3].psi };
  }
  step(dt, goal, o = {}) {
    dt = Math.min(0.1, Math.max(0, dt)); this.t += dt; const t = this.t, G = Object.assign({}, goal), q = this.q, v = this.v;
    for (const k of CAT_KEYS) if (G[k] === undefined) G[k] = CAT_REST[k];
    // look：看畫面的左邊（-1）…右邊（1），不管身體朝哪
    if (goal.look !== undefined) { G.hy = clamp(wrapA(Math.PI / 2 - goal.look * 1.32 - (o.psi === undefined ? this.psi : o.psi)), -1.95, 1.95); G.cam = 0; }
    // 小動作：呼吸、眨眼、抖耳朵、甩短尾巴、聞、舔
    G.breath = Math.sin(t * (o.moving ? 5 : 2.3));
    this.blink -= dt; if (this.blink <= 0) { this.blink = 1.6 + Math.random() * 3.6; this.blinkT = 0.13; }
    if (this.blinkT > 0) { this.blinkT -= dt; if (G.eo > 0.2) { G.eo = 0.02; G.arc = 0.05; } }
    this.earT -= dt; if (this.earT <= 0) { this.earT = 1.8 + Math.random() * 4; this.earS = Math.random() < 0.5 ? 'er' : 'el'; this.earK = 0.22; }
    if (this.earK > 0) { this.earK -= dt; if (!o.moving) G[this.earS] += 0.75; }
    this.flickT -= dt; if (this.flickT <= 0) { this.flickT = goal.flick ? 0.35 + Math.random() * 0.7 : 1.6 + Math.random() * 3; this.flickS = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5); this.flickK = 0.16; }
    if (this.flickK > 0) { this.flickK -= dt; if (!o.moving) { G.ty += this.flickS * 1.2; G.tb += Math.abs(this.flickS) * 0.35; } }
    if (goal.sniff) { G.hp += Math.sin(t * 17) * 0.05; G.wk = Math.sin(t * 26) * 0.5; G.nl += Math.sin(t * 2.1) * 0.35; }
    if (goal.lick) { const l = Math.sin(t * 9); G.hp += l * 0.14; G.tg = 0.5 + l * 0.5; G.ay += l * 0.3; }
    if (goal.kick) { G.dx += Math.sin(t * 7) * 1.4; G.dy += Math.max(0, Math.sin(t * 7)) * 1.2; G.ax += Math.sin(t * 3.3) * 1.2; }
    // 彈簧
    const K = (o.k || 1), n = Math.max(1, Math.ceil(dt / 0.017)), h = dt / n;
    for (const k of CAT_KEYS) {
      if (o.direct && o.direct[k]) { const a = 1 - Math.exp(-dt * o.direct[k]); v[k] = 0; q[k] += (G[k] - q[k]) * a; continue; }
      const S = CSPR[k] || [13, 0.92], w = S[0] * (k === 'eo' || k === 'mo' ? 1 : K), z = S[1];
      const m = Math.max(n, Math.ceil(dt * w * 1.7)), hh = dt / m; // 彈簧很快的（眼睛、耳朵）要切細一點算，不然會彈飛
      for (let i = 0; i < m; i++) { v[k] += (w * w * (G[k] - q[k]) - 2 * z * w * v[k]) * hh; q[k] += v[k] * hh; }
    }
    q.long = this.long ? 1 : 0;
    // 換位置的時候腳會抬起來一下，不會在地上滑
    this.lift = this.lift || {};
    for (const [x, z, y] of [['ax', 'az', 'a'], ['bx', 'bz', 'b'], ['dx', 'dz', 'd'], ['ex', 'ez', 'e']]) { const d = o.moving ? 0 : Math.hypot(G[x] - q[x], G[z] - q[z]); this.lift[y] = Math.min(2.6, Math.max(0, d - 0.6) * 0.55); }
    // 轉身：走最短的路；左右對轉的時候從正面轉（看得到臉）
    if (o.psi !== undefined) {
      let d = wrapA(o.psi - this.psi); if (Math.abs(d) > 2.5) { const via = wrapA(Math.PI / 2 - this.psi); if (Math.sign(via) !== Math.sign(d) && Math.abs(via) < 2.2) d += Math.sign(via) * Math.PI * 2; }
      const w = (o.turn || 11), z = 0.95; for (let i = 0; i < n; i++) { this.vpsi += (w * w * d - 2 * z * w * this.vpsi) * h; this.psi += this.vpsi * h; d -= this.vpsi * h; } this.psi = wrapA(this.psi);
      this.turnRate = this.vpsi;
    }
    return this;
  }
  pose() { const q = Object.assign({}, this.q); q.ay += this.lift.a || 0; q.by += this.lift.b || 0; q.dy += this.lift.d || 0; q.ey += this.lift.e || 0; q.ny += clamp((this.turnRate || 0) * 0.05, -0.5, 0.5); q.ty -= clamp((this.turnRate || 0) * 0.05, -0.5, 0.5); return q; }
  solve() { const q = this.pose(); return [catSolve(q, this.psi, q.th), q]; }
}
