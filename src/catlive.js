// ================= 遊戲裡的每一隻貓都換成活的骨架 =================
// 花喵、橘貓、花喵幫、江湖貓、煤炭、月影分身……以前是一張一張輪流換的圖，現在每隻貓都有自己的骨架，
// 會自己站起來、坐下、轉頭、瞇眼喵、聞地板、撲通躺下伸懶腰（動作照影片裡那隻貓），動作跟動作之間是連續的。
const CF = { w: 68, wL: 82, h: 68, base: 43, sc: 0.55 };   // wL：長尾巴的貓要寬一點   // 畫布大小（單位）、腳底那條線、放進場景的大小
// sc 決定貓跟人的比例（人是 MF.sc）。玩的時候是用貓的眼睛看世界：貓在畫面上大小適中，人是巨人，坐著的貓只到人的三分之一高。
// 貓的大小只改這裡；CZ 是跟最早的 0.9 比起來的倍率，身體大小、影子、站的位置、鏡頭都照著它算
const CZ = CF.sc / 0.9;
let CAT_PX = 3;                                   // 一個單位幾個像素（鏡頭拉近時會變大）
const CRIGS = new Map(), COATS = new Map(), TAB0 = Object.assign({}, TAB);
function coatNow() {
  const sw = TAB.fur !== TAB0.fur || TAB.stripe !== TAB0.stripe, key = [TAB.fur, TAB.stripe, TAB.cream, TAB.eye, TAB.furD, TAB.out].join();
  let c = COATS.get(key); if (c) return c;
  const P = {}; for (const k in TAB) if (!sw || TAB[k] !== TAB0[k] || !['belly', 'bellyL', 'chest', 'spine', 'sole', 'tailC', 'tip', 'earB', 'inner', 'paw', 'rim', 'brow', 'bob'].includes(k)) P[k] = TAB[k];
  c = catCoat(P); c.key = key; c.main = !sw; COATS.set(key, c); return c;
}
function catRigOf(c, coat) {
  let r = c.rig; if (r) return r;
  const key = TOON_PREFIX + (c.j ? c.j.id : '') + (c.slot || ''); r = CRIGS.get(key);
  if (!r) { r = new CatRig({ long: coat.long }); r.main = !TOON_PREFIX; CRIGS.set(key, r); if (CRIGS.size > 40) { let o = null; for (const [k, v] of CRIGS) if (!o || (v.wall || 0) < (o[1].wall || 0)) o = [k, v]; if (o && o[1] !== r) CRIGS.delete(o[0]); } }
  c.rig = r; return r;
}
// 閒著的時候演什麼：先坐下來看看四周，久了就撲通躺下（跟影片一樣的順序）
function catIdleNext(r, c) {
  r.idleN = (r.idleN || 0) + 1; const n = r.idleN, danger = r.danger, home = c.home || c.pose === 'loaf';
  if (danger) return r.play('crouchLook');
  if (c.bed) r.down = 0;
  if (!c.bed && n === 2 && c.senses81 && c.senses81.active && !c.carry.length && !c.und) {
    c.senses81.stretch = !c.senses81.stretch;
    return r.play(c.senses81.stretch ? 'stretch' : 'groom');
  }
  if (r.down > 0) { r.down--; const first = r.rolled !== r.lieN; if (first && Math.random() < 0.75) { r.rolled = r.lieN; return r.play('roll'); } return r.play(r.down === 0 ? (home && Math.random() < 0.5 ? 'curlDown' : Math.random() < 0.65 ? 'stretch' : 'look') : pick(['sideLook', 'melt', 'roll'])); }   // 躺下之後多半會打滾，起來的時候伸個懶腰
  if (!c.bed && ((home && n > 1 && Math.random() < 0.4) || (!home && n === 3) || (n > 5 && Math.random() < 0.3))) { r.down = 2 + Math.floor(Math.random() * 2); r.lieN = n; return r.play('flop'); }
  if (c.bed || (home && r.main !== true && Math.random() < 0.5)) return r.play(pick(['loafLook', 'nap', 'curlNap', 'curlNap', 'groom', 'yawn', 'curlNap', 'look']));
  const L = ['look', 'look2', 'sniff', 'groom', 'look', 'scratch', 'yawn', 'look2', 'stretch', 'groom', 'sniff', 'wiggle']; return r.play(n === 1 ? 'look' : L[Math.floor(Math.random() * L.length)]);
}
const ACT_CLIP = { sniff: ['sniffStand', { sniff: 1, np: -0.1 }], sleep: ['sleep', { breathe: 1 }], curl: ['curl', { breathe: 1 }], lick: ['groom', { lick: 1 }], groom: ['groom', { lick: 1 }], yawn: ['loaf', { mo: 1.9, eo: 0.02, arc: -0.4, hp: 0.42, np: 1.05, er: 0.8, el: 0.8, ef: 0.1 }], meow: ['sit', Object.assign({ cam: 0.85 }, BIGMEOW)], lookL: ['loaf', { look: -0.9 }], lookR: ['loaf', { look: 0.9 }], stretch: ['bow', {}] };
const GAIT_FEET = ['ax', 'ay', 'bx', 'by', 'dx', 'dy', 'ex', 'ey', 'az', 'bz', 'dz', 'ez', 'wa', 'wb', 'wd', 'we'], GAIT_BODY = ['py', 'cy', 'px', 'cx', 'arch', 'pz', 'cz', 'rp', 'rc', 'yp', 'yc', 'kp', 'kc', 'np', 'ny'];
const HEAD_LOW = [[0, 6.2, 0], [5.4, 11.6, -1.4], [-5.4, 11.6, -1.4], [0, -5, 3], [0, -2, 7.6], [6, 0, 0], [-6, 0, 0]];   // 頭低低的（躺著、趴著）的時候，頭頂、耳朵尖、下巴、鼻子也要算進最低點，不然會被地板切掉
const UPX = CF.sc / TU * TS;   // 骨架的一個單位在地圖上是幾個像素
const PAW_PX = UPX * BODY_K;   // catSolve 會把腳掌和身體一起放大
const LAY_RATE = {}; for (const k of ['px', 'py', 'pz', 'cx', 'cy', 'cz', 'arch', 'rp', 'rc', 'yp', 'yc', 'np', 'ny', 'nl', 'hy', 'hp', 'hr', 'ax', 'ay', 'az', 'bx', 'by', 'bz', 'dx', 'dy', 'dz', 'ex', 'ey', 'ez']) LAY_RATE[k] = 24;   // 打滾、伸懶腰：緊緊跟著時間走
const RISE = cposeQ('loaf', { cx: 5.4, cy: 7.6, py: 5.4, np: 0.85, ax: 9.2, bx: 8.6, az: 2.4, bz: -2.4, tb: 0.1, ty: 0.5 }), RISE_KEYS = ['px', 'py', 'pz', 'cx', 'cy', 'cz', 'arch', 'fat', 'belly', 'rp', 'rc', 'yp', 'yc', 'kp', 'kc', 'np', 'nl', 'hr', 'hp', 'ax', 'ay', 'az', 'bx', 'by', 'bz', 'dx', 'dy', 'dz', 'ex', 'ey', 'ez', 'pf', 'ph', 'hf', 'tb', 'ty', 'tk'];
CatRig.prototype.drive = function (c) {
  const yaw = typeof GL3 !== 'undefined' && GL3.photo82 && typeof Photo82 !== 'undefined' ? Photo82.yaw || 0 : 0;
  if (yaw !== this.photoYaw82) { this.info = null; this.photoYaw82 = yaw; }
  const now = performance.now() / 1000; let dt = c.live ? Math.min(0.1, now - (this.wall === undefined ? now : this.wall)) : c.t - (this.lastCT === undefined ? c.t : this.lastCT);
  const fresh = this.lastCT === undefined || Math.abs(dt) > 1.2 || (this.owner && c.keep && this.owner !== c.keep); this.wall = now; this.lastCT = c.t; if (dt < 0 || dt > 1.2) dt = 0; dt = Math.min(dt, 0.12);
  const D = DIR_ANG[c.dir] === undefined ? Math.PI / 2 : DIR_ANG[c.dir];
  // 走路按實際位移計步。電影裡只有動作、沒有地圖位置的貓才用預設速度。
  if (fresh) {
    this.sp = this.mv = this.runK = this.sneak = this.trot = this.idleT = 0;
    this.air = false; this.landT = this.lean82 = this.brake82 = this.brakeTime82 = 0; this.heading = undefined; this.stride = null;
  }
  const pos = Number.isFinite(c.x) && Number.isFinite(c.y) && !!(c.x || c.y);
  const measured = pos && !fresh && dt > 0.001 && Number.isFinite(this.lx) && Number.isFinite(this.ly);
  const dx = measured ? c.x - this.lx : 0, dy = measured ? c.y - this.ly : 0;
  if (fresh || dt > 0.001) { this.lx = c.x; this.ly = c.y; }
  const speed = measured ? Math.hypot(dx, dy) / dt : 0, tracked = measured && speed <= 260;
  const landing = this.air && !c.jump && !c.play && !c.climb && c.spin === undefined;
  const blocked = c.moving && tracked && speed < 0.25 && !landing;
  const walking = c.moving && !blocked && !landing && !c.jump && !c.climb && !c.play && c.spin === undefined && c.pose !== 'belly' && c.pose !== 'meow' && c.pose !== 'rub';
  const sp = walking ? (tracked ? speed : (c.running ? 62 : 30) * 0.8) : 0;
  const accel = clamp((sp - this.sp) / 45, -1, 1);
  if (!walking && this.mv > 0.45 && this.sp > 12 && !this.brake82 && !c.jump && !c.play && !c.climb && !c.pose && !landing) {
    this.brake82 = clamp(this.sp / 62, 0.18, 1); this.brakeTime82 = 0;
  }
  if (walking || landing || c.jump || c.play || c.pose || c.climb) this.brake82 = 0;
  this.sp = lerp(this.sp, sp, 1 - Math.exp(-dt * 13));
  let head = walking && tracked ? Math.atan2(dy, dx) : D;
  if (Math.abs(Math.cos(head)) > 0.35) this.side = Math.cos(head) > 0 ? 1 : -1; else if (!this.side) this.side = 1;
  const S = this.side; let goal, opt = { k: 1 }, psi, lie;
  const show = a => a + 0.3 * Math.cos(a) - (Math.abs(Math.cos(a)) < 0.35 ? 0.2 * S * Math.sign(Math.sin(a)) : 0);   // 稍微轉過來一點，看得到臉和身體
  const rest = S > 0 ? 0.62 : Math.PI - 0.62;
  if (c.play) {   // 有導演在喊戲：照指定的姿勢演（標題、對話電影）
    const p = c.play; if (p.clip && this.playing !== p) { this.play(p.clip); this.playing = p; }
    if (p.clip) { const a = this.clip ? this.acting(dt, () => { p.done = true; }) : { name: p.n || 'sit', over: p.o, k: 1 }; if (!this.clip) p.done = true; goal = cposeQ(a.name, a.over); opt.k = a.k; if (LIE.has(a.name)) lie = S > 0 ? 0.32 : Math.PI - 0.32; if (a.name === 'lay') opt.direct = LAY_RATE; } else { goal = cposeQ(p.n || 'sit', p.o); opt.k = p.k || 1; this.clip = null; if (LIE.has(p.n)) lie = S > 0 ? 0.32 : Math.PI - 0.32; }
    psi = p.psi !== undefined ? p.psi : lie !== undefined ? lie : rest; if (p.turn) opt.turn = p.turn; this.idleN = 0;
  } else if (c.jump) {
    const j = c.jump, k = j.flight !== undefined ? j.flight : j.dur ? clamp(j.t / j.dur, 0, 1) : 0.35; if (j.x1 !== undefined && j.y1 !== undefined && Math.hypot(j.x1 - j.x0, j.y1 - j.y0) > 2) { head = Math.atan2(j.y1 - j.y0, j.x1 - j.x0); if (Math.abs(Math.cos(head)) > 0.35) this.side = Math.cos(head) > 0 ? 1 : -1; }
    goal = gaitJump(k, {}, j.x1 !== undefined ? Math.hypot(j.x1 - j.x0, (j.y1 || 0) - (j.y0 || 0)) / PAW_PX : 0, (typeof c.hop === 'number' ? c.hop : (c.hopZ || 0) * TS) / PAW_PX * (j.big ? 1.5 : 1)); opt = { k: 1.6, moving: true, turn: 20 }; opt.direct = {}; for (const f of GAIT_FEET.concat(GAIT_BODY)) opt.direct[f] = 26; if (k < 0.2) for (const f of ['dx', 'dy', 'ex', 'ey', 'wd', 'we']) opt.direct[f] = 70; else if (k > 0.55) for (const f of ['ax', 'ay', 'bx', 'by', 'wa', 'wb']) opt.direct[f] = 60; psi = this.heading = head; this.clip = null; this.idleN = this.idleT = this.down = 0;
    // 跳得越高、落差越大或下落越快，就要多吸收一些衝擊。
    const drop = (j.h0 || 0) - (j.h1 || 0);
    this.impact83 = clamp(.55 + (j.hopPx || 14) / (64 * Math.max(.23,j.dur || .5)) + .14*drop + (j.big ? .12 : 0),.65,1.32);
    if (j.flight === 0) {
      goal = cposeQ('crouch', { py: 7.4, cy: 9.4, arch: 2.2, kp: 0.48, np: 0.64, hp: 0.12, pu: 0.9, tb: 0.3 });
      for (const f of GAIT_BODY.concat(GAIT_FEET)) opt.direct[f] = 55;
    } else {
      // 前腿伸出去時尾巴向反方向送，轉彎越急，平衡的幅度越大。
      goal.ty = 0.42 * Math.sin(k * TAU) - 0.54 * clamp(wrapA(head - this.psi), -1, 1);
      goal.tk = 0.26 + 0.52 * k;
    }
    opt.direct.ty = 24;
  } else if (landing) {
    // 最後一格跳躍仍然標為移動，先讓前掌接地，不要在這一格誤踩一步。
    goal = gaitJump(1, { ay: 0, by: 0, wa: 0, wb: 0, dy: 1.3, ey: 1.7 });
    psi = this.heading === undefined ? head : this.heading; opt = { k: 1.5, moving: true, direct: { ay: 240, by: 240, wa: 120, wb: 120 } };
    this.idleT = this.runK = 0;
  } else if (c.climb) {
    // 掛在窗簾上：背對鏡頭往上爬；停下來的時候偶爾回頭看一眼
    const K = c.climb, a = this.clA = (this.clA || 0) + ((K.go ? 1 : 0.1) - (this.clA || 0)) * Math.min(1, dt * 7); this.clT = K.go ? 0 : (this.clT || 0) + dt; const lk = K.go ? 0 : smooth(clamp((Math.sin(this.clT * 0.9 - 1.2) - 0.35) * 3, 0, 1)) * (this.clS = this.clS || (Math.random() < 0.5 ? 1 : -1)), sw = Math.sin(this.t * 2.1) * 0.06;
    goal = gaitClimb(K.ph, a, Object.assign({ ty: Math.sin(this.t * 1.7) * 0.5 }, lk ? { hy: lk * 1.5, ny: lk * 0.5, hp: 0.36 - Math.abs(lk) * 0.3 } : {})); goal.cz += sw * 4; psi = -Math.PI / 2 + (K.lean || 0) * 0.35 + lk * 0.22; opt = { k: 1.2, moving: true, turn: 14, direct: {} }; for (const f of GAIT_FEET.concat(GAIT_BODY)) opt.direct[f] = K.go ? 34 : 16; this.clip = null; this.idleN = 0; this.down = 0; this.idleT = 0;
  } else if (c.pose === 'belly') {
    // 翻肚：從側躺翻上去，在地上左右扭、手腳在空中踩，倒著頭看你
    const t = this.t, w = Math.sin(t * 5.2), w2 = Math.sin(t * 5.2 - 0.9), kn = Math.sin(t * 8.6), kk = Math.sin(t * 3.6); goal = rollPose(-2.75 + w * 0.24, -2.75 - w2 * 0.26, { leg: { a: [kn * 0.7, kn * 1.5, 0], b: [-kn * 0.7, -kn * 1.5, 0], d: [kk * 1.6, -Math.max(0, kk) * 1.3, 0], e: [-kk * 1.6, -Math.max(0, -kk) * 1.3, 0] }, head: [w * 0.12, 0, w2 * 0.16], q: { yc: -w * 0.26, yp: w2 * 0.26, arch: -0.5, pz: 0, cz: 0, tb: 0.15 + Math.max(0, Math.sin(t * 4.1)) * 0.6, ty: Math.sin(t * 4.1) * 0.5, pu: 0.95, lid: 0.03, smile: 0.4 } }); goal.flick = 1; psi = S > 0 ? 0.32 : Math.PI - 0.32; opt.k = 1.25; this.clip = null;
  } else if (c.pose === 'meow') {
    const f = this.t % 1.05; goal = cposeQ('sit', Object.assign({ cam: 0.9 }, f < 0.62 ? BIGMEOW : WIDE)); psi = rest; opt.k = 1.3; this.clip = null;
  } else if (c.pose === 'rub') {
    // 蹭：臉頰先貼上去往前推，肩膀、身體跟著扭過去，尾巴翹高還會抖
    const w = Math.sin(this.t * 3.6), w2 = Math.sin(this.t * 3.6 - 0.9); goal = cposeQ('rub', { cx: 7.6 + w * 1.9, px: -8.8 + w2 * 1.3, cz: w * 1.1, pz: w2 * 0.9, yc: w * 0.3, yp: -w * 0.18, rc: w * 0.12, rp: w2 * 0.1, hr: 0.4 + w * 0.3, ny: w * 0.4, hp: -0.06 + w * 0.18, py: 14.5 + Math.abs(w2) * 0.4, tb: 1.42 + Math.sin(this.t * 31) * 0.035 }); psi = S > 0 ? 0.25 : Math.PI - 0.25; this.clip = null;
  } else if (!walking && !c.und && !this.landT && c.senses81 && c.senses81.active && (c.senses81.tense || c.senses81.shake || c.senses81.sniff)) {
    [goal, psi] = catPause81(this, c.senses81, head, opt);
  } else if (!walking && c.feel84?.shake && !c.warn && !c.greet82) {
    [goal,psi]=catPause81(this,c.feel84,head,opt);
  } else if (!walking && c.greet82) {
    const p = Bond82.greetPose(c.greet82);
    goal = cposeQ(p.n, p.o); psi = p.psi; opt.turn = p.turn; opt.k = p.k;
    this.clip = null; this.idleT = this.idleN = this.down = 0;
  } else if (!walking && !this.landT && c.life83?.act && !c.moving && !c.und && !c.box && !c.bed && !c.carry.length) {
    ({goal,psi,opt}=Life83.perform(c.life83.act,S));
    this.clip=null; this.idleT=this.idleN=this.down=0;
  } else if (c.warn && c.state === 'follow' && !walking) {
    const [x, y] = c.warn.v.eye();
    goal = cposeQ('stand', { pu: 0.89, er: -0.2, el: -0.2, tb: 1.22, cam: 0.12 });
    psi = Math.atan2(y - c.y, x - c.x); this.clip = null;
  } else if (walking) {
    const run = c.running ? 1 : 0;
    this.runK = lerp(this.runK, run, 1 - Math.exp(-dt * 13));
    const R = this.runK, v = Math.max(this.sp, sp * 0.72);
    // 走多遠就踩幾步：腳不會在地上打滑。走得慢步子小、走得快變小跑
    const vu = v / PAW_PX;
    const sn = this.sneak = lerp(this.sneak, this.danger && !run ? 1 : 0, 1 - Math.exp(-dt * 4));
    const tr = this.trot = lerp(this.trot, vu > 86 && !run ? 1 : 0, 1 - Math.exp(-dt * 6));
    const Lw = lerp(clamp(15 + vu * 0.24, 12, 33), clamp(20 + vu * 0.2, 30, 46), tr) * (1 - sn * 0.14), Lr = clamp(RUN_L * (0.72 + 0.28 * vu / 138), 40, 78), L = lerp(Lw, Lr, R);
    this.ph += dt * Math.min(sp / (PAW_PX * L), 4.5);
    const W = gaitWalk(this.ph, 1, {}, { L: Lw, tr, sn }), Q = R > 0.02 ? gaitRun(this.ph, Lr / RUN_L) : null; goal = {}; for (const k of CAT_KEYS) { const a = W[k] === undefined ? CAT_REST[k] : W[k]; goal[k] = Q ? lerp(a, Q[k] === undefined ? CAT_REST[k] : Q[k], R) : a; }
    // 附近有人：身體壓低、肩胛骨聳起來、頭放低往前伸、尾巴放下，躡手躡腳
    if (sn > 0.01) { goal.py -= 3.0 * sn; goal.cy -= 3.6 * sn; goal.sl = sn; goal.np -= 0.42 * sn; goal.nl += 0.7 * sn; goal.tb -= 1.0 * sn; goal.tk -= 0.5 * sn; goal.lid = lerp(goal.lid || 0.2, 0.1, sn); goal.pu = lerp(goal.pu, 0.95, sn); goal.arch += 0.3 * sn; goal.er = goal.el = -0.1 * sn; }
    // 先望向拐彎方向，再移重心，起步時後腳蹬地、肩膀稍微壓低。
    const turn = clamp(turnWay(this, head), -1, 1), spring = Math.max(0, accel);
    goal.hy += turn * 0.47; goal.gx += turn * 0.58; goal.hr -= turn * 0.12;
    // 急轉時肩與臀向彎心偏移，尾巴反向平衡；頭部稍晚回正。
    this.lean82 = lerp(this.lean82, clamp(turn * Math.min(1, v / 53) * 1.4, -1, 1), 1 - Math.exp(-dt * 12));
    goal.rc += turn * 0.10 + this.lean82 * 0.19; goal.rp += this.lean82 * 0.14;
    goal.cz += this.lean82 * 1.2; goal.pz += this.lean82 * 0.54; goal.ty -= this.lean82 * 0.74;
    goal.hr -= this.lean82 * 0.08;
    goal.cy -= spring * 0.85; goal.cx += spring * 0.55; goal.tb -= spring * 0.19;
    // 背對鏡頭時，不因為方向在正上方左右偏了一點就把頭左右甩。
    goal.cam *= (1 - Math.abs(turn)) * smooth(clamp((1 + Math.sin(head)) * 4, 0, 1));
    this.mv = lerp(this.mv, 1, 1 - Math.exp(-dt * 12));
    const rate = lerp(18, 96, this.mv); opt.moving = true; opt.direct = {};
    for (const f of GAIT_FEET) opt.direct[f] = rate;
    for (const f of GAIT_BODY) opt.direct[f] = lerp(14, 44, this.mv);
    if (tracked && this.mv > 0.56) opt.stride = [dx / PAW_PX, dy / PAW_PX];
    psi = this.heading = head;
    opt.turn = 15 + 9 * clamp((Math.abs(wrapA(psi - this.psi)) - 0.8) / 0.8, 0, 1);
    this.clip = null; this.idleN = this.down = this.idleT = 0;
  } else {
    if (blocked) { this.idleT = 0; this.clip = null; this.heading = D; }
    this.idleT = (this.idleT || 0) + dt; const act = c.act && ACT_CLIP[c.act === 'sleep' && (this.curler === undefined ? this.curler = Math.random() < 0.6 : this.curler) ? 'curl' : c.act];
    if (act && (c.act !== 'meow' || c.pose === 'loaf') && (this.main !== true)) { goal = cposeQ(act[0], act[1]); this.clip = null; psi = act[0] === 'curl' ? (S > 0 ? 0.32 : Math.PI - 0.32) : rest; }
    else if (c.carry && c.carry.length && !c.und && this.idleT > 0.44 && !this.landT) {
      goal = cposeQ(this.danger ? 'crouch' : 'stand', { cam: 0.28, hy: Math.sin(this.t*1.7)*0.14 });
      this.clip = null; psi = this.heading === undefined ? show(head) : this.heading;
    }
    else if (this.idleT < 0.45 && c.pose !== 'loaf') {
      goal = c.und ? cposeQ('crouch') : cposeQ('stand', { np: 0.9 });
      psi = this.heading === undefined ? show(head) : this.heading;
      if (!c.und && !this.landT) {
        const brake = this.brake82 * keyW([[0,0.55],[0.06,1],[0.17,0.16],[0.235,-0.16],[0.34,0]], this.brakeTime82);
        goal.cy -= brake * 1.95; goal.cx += brake * 1.3; goal.tb += brake * 0.42;
        goal.py += brake * 0.56; goal.px += brake * 0.52; goal.hp -= brake * 0.11;
        goal.rc += this.lean82 * 0.1; goal.ty -= this.lean82 * 0.5;
        if (brake > 0.08) opt.k = 1.35;
      }
    }
    else { const a = this.acting(dt, r => catIdleNext(r, c)); goal = cposeQ(a.name, a.over); opt.k = a.k; psi = c.dir === 'up' && this.idleT < 1.6 ? show(D) : LIE.has(a.name) ? (S > 0 ? 0.32 : Math.PI - 0.32) : rest; if (a.name === 'lay') opt.direct = LAY_RATE; }
    this.runK = 0;
  }
  // 落地：前腳先頂住、胸口往下沉一下再彈回來
  this.air = !!c.jump && !c.play;
  if (landing) this.landT = 0.28;
  if (c.jump || c.play || c.climb || c.pose || c.spin !== undefined) this.landT = 0;
  this.pressF83 = this.pressH83 = 0;
  if (this.air && c.jump.flight === 0) {
    this.pressH83 = .65; this.pressF83 = .23;
  }
  if (this.landT > 0) {
    const t = 0.28 - this.landT;
    const fore = keyW([[0, 0.84], [0.05, 1], [0.16, 0.14], [0.22, -0.09], [0.28, 0]], t);
    const rear = keyW([[0, 0], [0.09, 1], [0.21, 0], [0.28, 0]], t);
    const load = this.impact83 || 1;
    this.pressF83 = clamp(fore*load,0,1);
    this.pressH83 = clamp(rear*load*.9,0,1);
    if (!landing) {
      goal.cy -= 3.25 * fore * load; goal.py -= 1.85 * rear * load;
      goal.arch += 1.35 * fore * load; goal.np += 0.18 * fore; goal.tb += 0.23 * rear;
      goal.cx += .68 * fore * load; goal.hp -= .09 * rear * load;
    }
    goal.fat = (goal.fat || 1) * (1+.073*fore*load);
    goal.belly = (goal.belly || 1) * (1+.062*rear*load);
    opt.direct = opt.direct || {};
    for (const f of ['cy', 'py', 'np', 'arch','fat','belly']) opt.direct[f] = 36;
    this.landT = Math.max(0, this.landT - dt);
  }
  if (!walking) {
    this.mv = Math.max(0, this.mv - dt * 6);
    this.lean82 *= Math.exp(-dt * 8);
    if (this.brake82 && (this.brakeTime82 += dt) > 0.34) this.brake82 = 0;
  }
  if (c.spin !== undefined) { psi = undefined; opt.psi = undefined; this.psi = wrapA(c.spin); this.vpsi = 0; this.turnRate = 0; this.sph = (this.sph || 0) + dt * 3.4; goal = gaitSpin(this.sph); opt.moving = true; opt.direct = opt.direct || {}; for (const f of GAIT_FEET.concat(GAIT_BODY)) opt.direct[f] = 40; }
  // 從躺著爬起來：先翻成趴著、兩手撐住地板，胸口起來、屁股再起來（不會一下子彈起來）
  if (c.tight && psi !== undefined && lie === undefined && Math.abs(Math.cos(psi)) > 0.5) psi += 0.4 * Math.sign(Math.cos(psi));   // 窄路塞不下整隻：身體斜一點站
  if (opt.moving || fresh || !goal) this.rise = 0;
  else {
    const m = (o, d) => Math.max(Math.abs(o.rp || 0), Math.abs(o.rc || 0)), up = m(goal) < 0.45 && (goal.cy === undefined ? 14 : goal.cy) > 8.6;
    if (!up) this.rise = 0; else if (m(this.q) > 0.6 && !(this.rise > 0)) this.rise = 0.6;
    if (this.rise > 0) { this.rise -= dt; const u = smooth(clamp((0.32 - this.rise) / 0.32, 0, 1)); for (const k of RISE_KEYS) goal[k] = lerp(RISE[k] === undefined ? CAT_REST[k] : RISE[k], goal[k] === undefined ? CAT_REST[k] : goal[k], u); opt.k = Math.max(opt.k || 1, 1.2); }
  }
  // 往左躺的時候整個身體要反過來翻（肚子一直朝著鏡頭）
  if (!walking && !opt.chase83 && psi !== undefined && Math.cos(psi) < 0) for (const k of ['rp', 'rc', 'hr', 'ny', 'hy', 'ty', 'yp', 'yc', 'pz', 'cz']) if (goal[k]) goal[k] = -goal[k];
  if (psi !== undefined && Math.cos(psi) < 0 && (goal.th || 0.35) > 0.45) mirrorLegs(goal);
  if ((goal.th || 0) > 0.45 && R3.on && GL3.pitch) goal.th = clamp(GL3.pitch + 0.1, 0.26, 0.62);   // 躺著的時候，看下去的角度要跟場景的鏡頭一樣，身體才貼得住地板
  if (this.thO !== undefined && (goal.th === undefined ? 0.35 : goal.th) < 0.45) goal.th = this.thO;   // 鏡頭降到地上的時候，貓也要用平平的角度畫
  if (c.fatK) { goal.fat = (goal.fat === undefined ? 1 : goal.fat) * c.fatK; goal.belly = (goal.belly === undefined ? 1 : goal.belly) * (1 + (c.fatK - 1) * 0.5); }
  if (c.senses81 && c.senses81.active && !c.play && !c.jump && !c.climb && c.spin === undefined) {
    catListen81(this, c.senses81, goal);
    if (c.senses81.tense) (opt.direct || (opt.direct = {})).pu = 13;
  }
  if (!c.play && !c.climb && !c.jump && !c.box && c.spin === undefined && (!c.pose || c.pose === 'loaf')) {
    if (c.carry && c.carry.length) {
      carryPose82(c,this,goal,walking);
      if (!walking) opt.still=true;  // 穩住花梗，視線可以轉動，嘴巴不亂晃。
    }
    if (c.senses81 && c.senses81.active && c.senses81.wet) {
      const wet = c.senses81.wet;
      goal.puff = (goal.puff || 0) - 0.37 * wet;
      goal.ef = Math.max(goal.ef || 0, 0.23 * wet);
      goal.tb = (goal.tb || 0) - 0.19 * wet;
    }
  }
  if (c.life83) Life83.look(c,this,goal,psi,opt,walking);
  this.stress84=0;this.bank84=fresh?0:this.bank84;
  if (typeof Paws84!=='undefined') Paws84.motion(c,this,goal,opt,walking,dt);
  if (fresh) { this.snap(goal, psi); this.owner = c.keep; }
  else if (dt > 0) this.step(dt, goal, Object.assign(opt, { psi }));
  this.paws82 = c.senses81?.active || c.feel84 ? catPaws82(c,this) : null;
  this.dt = dt; return this;
};
function mirrorLegs(q) { for (const [a, b] of [['ax', 'bx'], ['ay', 'by'], ['dx', 'ex'], ['dy', 'ey'], ['oa', 'ob']]) { const A = q[a], B = q[b]; q[a] = B; q[b] = A; } for (const [a, b] of [['az', 'bz'], ['dz', 'ez']]) { const A = q[a], B = q[b]; q[a] = -B; q[b] = -A; } }
// 畫到自己的畫布上。主角每秒最多 30 張、其他貓 14 張（像手繪動畫一樣一拍二）
CatRig.prototype.frame = function (gear, coat, o = {}) {
  const k = o.px || (this.main ? CAT_PX : Math.min(CAT_PX, 5)), cw = this.long ? CF.wL : CF.w, W = Math.round(cw * k), H = Math.round(CF.h * k), gk = gearKeyOf(gear) + coat.key;
  if (!this.cv) this.cv = document.createElement('canvas'); if (this.cv.width !== W) { this.cv.width = W; this.cv.height = H; this.info = null; }
  const gap = this.main ? 1 / 31 : 1 / 14.5;
  if (this.info && this.gk === gk && Math.abs(this.t - (this.drawnT || 0)) < gap) return this.info;
  this.drawnT = this.t; this.gk = gk;
  const [J, q] = this.solve(), g = this.g2 || (this.g2 = null) || this.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(k, 0, 0, k, W / 2, CF.base * k);
  drawCatRig(g, J, q, { coat, gear, det: k > 6 ? 2 : 1, ink: k > 6 ? 0.62 : k > 4 ? 0.76 : 0.88 });
  this.cv.__dirty = true;
  // 腳踩到哪、嘴巴和眼睛在哪（叼花、眼睛發光、影子要用）
  let low = 0; for (const L of J.legs) low = Math.max(low, J.pj(L.paw)[1] + 1.7); let x0 = 0, x1 = 0; for (const e of J.sp) { low = Math.max(low, e.y + e.r + 0.4); x0 = Math.min(x0, e.x - e.r); x1 = Math.max(x1, e.x + e.r); } this.lj = J.P[1] < 7 && J.C[1] < 8.6 ? J : null; if (J.H[1] < 10.5) for (const [a, b, e] of HEAD_LOW) low = Math.max(low, J.hj(a, b, e)[1] + 0.5); low = Math.min(low, CF.h - CF.base - 1);
  this.low = this.low === undefined ? low : this.low + (low - this.low) * 0.5; const u = CF.sc / TU;
  this.mouth = J.hj(0, -3.3, 7.6); this.mouthF = J.hn(0, 0, 1); this.eyes = [-1, 1].map(s => { const p = J.hj(s * 2.72, 0.35, 5.6); return [p[0], p[1], J.hn(s * 0.5, 0.1, 1) > 0.12 && q.eo > 0.3]; }); this.faceX = J.hf[0]; this.headTop = J.hj(0, 12, 0)[1]; this.wide = (x1 - x0) * u; this.midx = (x0 + x1) / 2 * u;
  return this.info = { img: this.cv, w: cw * u, h: CF.h * u, flip: false, ax: 0.5, foot: (CF.h - CF.base) * u, low: this.low * u, rig: this };
};
toonCat = function (c, gear) {
  const g = gear !== undefined ? gear : catGearFor(G.run), coat = coatNow(), r = catRigOf(c, coat); r.long = coat.long; r.drive(c); return r.frame(g, coat);
};
// 紙箱：貓變小了，箱子也跟著小一號
const BOXK = 0.36 + 0.64 * CZ;
{ const cb = ART.catBox; ART.catBox = function (c) { const a = cb.call(this, c); return a && Object.assign({}, a, { w: a.w * BOXK, h: a.h * BOXK, lift: (a.lift || 0) * BOXK }); }; }
ART.fix = function (a) { if (a) { a.lift = -(a.foot || 0); } return a; };
// 腳的位置比中心線低的時候（躺著、前後腳分開），立牌往鏡頭移一點，才不會插進地板
pushSprite = function (list, a, xpx, ypx, o = {}) {
  if (!a) return null; let lift = (o.lift || 0) + (a.lift || 0), dz = o.dz; if (a.rig && a.rig.lj) LIE_Q = [a.rig.lj, xpx, ypx];
  if (a.up) lift += a.up;
  if (a.low) { lift += a.low; dz = (dz || 0) + a.low / Math.max(0.35, Math.sin(GL3.pitch || 0.8)); }
  const b = billboard(a.img, xpx / TS, ypx / TS, a.w, a.h, { flip: o.flip !== undefined ? o.flip : a.flip, lift, dz, tint: o.tint, minLight: o.minLight, unlit: o.unlit, alpha: o.alpha, ax: a.ax });
  if (a.rig && a.rig.lj) b.noShadow = true;   // 躺著：立牌的影子會歪掉，改用貼著身體的影子
  list.push(b); return b;
};
// 躺著、趴著的時候整條身體都貼著地：沿著脊椎、頭、手腳各墊一塊影子，不然會像飄在半空中
let LIE_Q = null; const shadow1 = shadowAt;
shadowAt = function (F, xpx, ypx, w, d, a = 1, y0 = 0) {
  if (LIE_Q) {
    const [J, x, y] = LIE_Q, u = CF.sc / TU, kz = clamp(Math.sin(J.th) / Math.max(0.2, Math.sin(R3.pitch || 0.8)), 0.4, 1); LIE_Q = null;   // kz：貓是用自己的俯角畫的，影子的前後距離要跟著縮
    const put = (p, r, w1, d1, al) => { if (al > 0.05) shadow1(F, x + (p[0] * u - 0.03) * TS, y + (p[2] * u * kz + 0.035) * TS, r * w1 * u, r * d1 * u * kz, al, y0); };
    for (let i = 1; i < J.sp.length; i += 4) put(J.sp[i].p, J.sp[i].r, 3.5, 3.1, 1); put(J.H, 5.6, 2.9, 2.7, 1 - clamp((J.H[1] - 6) / 5, 0, 1)); if (J.hatP) put(J.hatP, 5, 2.7, 2.4, 1); for (const L of J.legs) if (L.paw[1] < 5) { put(L.paw, 2.4, 2.6, 2.3, 0.9); put(V3.mix(L.root, L.paw, 0.5), 2.6, 2.6, 2.3, 0.8); } return;
  }
  return shadow1(F, xpx, ypx, w, d, a, y0);
};
// 附近有沒有醒著的人（決定要不要躡手躡腳）
const nightFolk = s => s.folk ? s.folk.filter(n => !n.hidden && (!s.isHome || s.fl(n.y / TS) === s.floor)) : [s.lin, s.bo, s.patrol, s.butler, ...(s.party || [])].filter(n => n && !n.hidden);
function catDanger(c) {
  const s = homeLive(); if (!s || s.kind !== 'night' || s.mode !== 'play') return false;
  if ((s.time || 0) === c.dzT) return c.dz; c.dzT = s.time || 0; let d = false; for (const n of nightFolk(s)) if (n.active && (n.active() || n.state === 'alert') && Math.hypot(n.x - c.x, n.y - c.y) < 6 * TS) { d = true; break; } return c.dz = d;
}
catSprites = function (F, c, o = {}) {
  const hop = (c.life83?.act?.lift||0) + (c.hop || 0) / TS * (c.jump && c.jump.big ? 1.5 : 1), w = c.wiggle ? Math.sin(c.t * 40) * 1.2 : 0, alpha = catInvPulse(c) && !c.calm ? 0.6 + 0.3 * Math.sin(c.t * 20) : c.shadow && c.moonMul !== 1.55 ? 0.62 : 1, bd = c.bed && !c.box ? 0.13 : 0, hw = (c.h || 0) + bd, lift0 = hw * Math.cos(R3.pitch) + (o.lift || 0), cy = c.y + 0.6 - bd * 11;   // 在自己的窩裡：墊著毯子、往裡面靠一點
  if (!c.box) { const r = catRigOf(c, coatNow()); r.danger = catDanger(c); if (c.und && r.clip && !/crouch/.test(r.clipName || '')) { r.clip = null; r.play('crouchLook'); } }   // 鑽到底下：坐著、舔毛的動作馬上停，不然頭會頂到床板
  const tint = catSense81(c, homeLive(), c.rig);
  const a = c.box ? ART.catBox(c) : ART.cat(c), r = c.rig, ml = c.mlO || (c.moonMul === 1.55 ? [1.05, 1, 1.05] : o.minLight || [0.5, 0.46, 0.5]);
  const b = pushSprite(F.sprites, a, c.x + w, cy, { lift: hop + lift0, minLight: ml, tint, unlit: o.unlit, alpha: alpha < 1 ? alpha : undefined });
  if (b && !c.home) F.sil.push(b);
  if (!c.climb) shadowAt(F, c.x + (r && !c.box ? r.midx * TS * 0.6 : 0), cy + bd * 12, (c.box || !r ? 0.78 * BOXK : clamp(r.wide * 0.98, 0.5 * CZ, 1.1)) * (1 - hop * 0.35), (c.box ? 0.27 : 0.3 * CZ) * (1 - hop * 0.35), 1 - hop * 0.4, hw);
  if (c.life83?.fly) Life83.drawFly(F,c.life83.fly);
  if (c.box) return b;
  if (c.senses81 && c.senses81.active && c.senses81.shake) wetDrops81(F, c, hw, c.senses81.shake);
  const sc84=homeLive(), partner84=sc84?.cat===c&&sc84.orange;
  if(partner84?.feel84?.shake) wetDrops81(F,partner84,partner84.h||0,partner84.feel84.shake);
  if (!o.noGear) gearEyeGlow(F, c, lift0);
  if (c.carry.length) mouthFlowers(F, c, r, c.carry.map(f => f.t), hop + lift0);
  // 奔跑時腳邊揚起的小煙
  if (!c.puffs) c.puffs = [];
  if (c.running && c.moving && !c.jump) { c.puffT = (c.puffT || 0) - R3.dt; if (c.puffT <= 0) { c.puffT = 0.11; const back = c.dir === 'left' ? 5 : c.dir === 'right' ? -5 : 0; c.puffs.push({ x: c.x + back + rnd(-2, 2), y: c.y + rnd(-1, 2), t: 0 }); } }
  for (const p of c.puffs) { p.t += R3.dt; const k = p.t / 0.55; glowQuad(F.soft, p.x / TS, 0.08 + k * 0.18 + hw, p.y / TS + 0.3, 0.1 + k * 0.16, [0.92, 0.9, 0.86, 0.5 * (1 - k)]); }
  c.puffs = c.puffs.filter(p => p.t < 0.55);
  return b;
};
// 叼在嘴上的花：跟著嘴巴走，頭轉到哪花就到哪
const FLK = 0.4 + 0.56 * CZ;
function mouthFlowers(F, c, r, items, lift) {
  if (!r || !r.mouth) return; const u = CF.sc / TU, mx = r.mouth[0] * u, my = -r.mouth[1] * u, side = Math.abs(r.faceX) > 0.45, sg = r.faceX < 0 ? -1 : 1, front = r.mouthF > -0.15, dzc = (r.low || 0) * u / Math.max(0.35, Math.sin(GL3.pitch || 0.8));
  items.forEach((t, i) => { const size = FLK * bloomSize82(t), a0 = side ? ART.carry(t, sg < 0) : ART.icon(t), a = a0 && Object.assign({}, a0, { w: a0.w * size, h: a0.h * size, lift: (a0.lift || 0) * size }), ox = (i - (items.length - 1) / 2) * 0.2 * FLK; pushSprite(F.sprites, a, c.x + (mx + ox * (side ? 0.35 : 1)) * TS, c.y + 0.6 + (dzc + (front ? 0.045 : -0.06) + i * 0.004) * TS, { lift: my + (side ? -0.03 : -0.2) * size - 0.012 * (r.q.mo || 0) + lift + (i % 2) * 0.05 + (dzc ? (r.low || 0) * u : 0), minLight: [0.45, 0.42, 0.48] }); });
}
gearEyeGlow = function (F, c, lift0) {
  const g = gearNow(), r = c.rig; if (!g || !g.glow || !r || !r.eyes || c.box || c.pose === 'belly' || c.home || !(G.scene && G.scene.kind === 'night')) return;
  const u = CF.sc / TU, kp = 1 / Math.cos(GL3.pitch || 0.9), col = g.glow >= 2 ? [0.95, 1, 0.55] : [0.8, 1, 0.38], tw = 0.82 + 0.18 * Math.sin((c.t || 0) * 3.3), dz = (r.low || 0) * u / Math.max(0.35, Math.sin(GL3.pitch || 0.8)), hop = (c.hop || 0) / TS;
  for (const [ex, ey, on] of r.eyes) { if (!on) continue; const h = (-ey * u + lift0 + hop + (r.low || 0) * u) * kp, z = (c.y + 0.6) / TS + dz + 0.03; glowQuad(F.glow, c.x / TS + ex * u, h, z, (g.glow >= 2 ? 0.05 : 0.042) * CZ, [col[0], col[1], col[2], 0.9 * tw]); glowQuad(F.glow, c.x / TS + ex * u, h, z + 0.01, (g.glow >= 2 ? 0.16 : 0.12) * CZ, [col[0], col[1], col[2], 0.28 * tw]); }
};
// 平面場景裡嘴巴在哪（格）
function catMouth(c) { const r = c.rig, u = CF.sc / TU; return r && r.mouth ? [r.mouth[0] * u, -r.mouth[1] * u] : [(c.dir === 'left' ? -0.32 : 0.32) * CZ, 0.6 * CZ]; }
{ const _nf = R3.newFrame; R3.newFrame = function (...a) { CAT_PX = 3; return _nf.apply(this, a); }; }
// 閒著的小動作交給骨架演，這裡只記時間
Cat.prototype.updateIdle = function (dt) { if (this.moving || this.jump || this.pose === 'belly' || this.pose === 'meow' || this.pose === 'rub') { this.idleT = 0; this.act = null; this.actT = 0; return; } this.idleT = (this.idleT || 0) + dt; };
warmCat = () => []; warmOrange = () => [];
