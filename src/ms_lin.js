// ================= 第三名　林老的蘭園「幽谷」 =================
// 鎮店花「素心蘭」開在池塘對面的岩壁上。林老戴的是看遠的眼鏡：遠的看得清清楚楚，近的反而看不到。
//   ・離他越近越安全：跟在他腳邊，陪他一起走木棧道過去
//   ・烏龜阿福會游到對岸。坐在牠背上不要動，林老以為是龜殼
//   ・踩荷葉過池塘：荷葉站久了會沉下去，一片接一片不要停。掉進水裡，會濕答答又很大聲
//   ・噴霧一開，整個山谷白茫茫，他什麼都看不到（他會過來把水關掉）
//   ・蘭蘭唱歌的時候，他會坐下來、閉上眼睛聽
const LY = { king: { x: 3.64, z: 1.08, h: 0.95 }, step: { x: 2.42, z: 1.86 }, pads: [[4.25, 6.12], [3.36, 5.46], [4.2, 4.8], [3.34, 4.16], [4.16, 3.5]], turt: { x: 1.38, z0: 6.08, z1: 3.5 }, pipe: { x: 0.74, z: 8.02 }, pond: { x1: 6.38, z0: 2.95, z1: 6.68 }, near: 1.7, stool: { x: 5.35, z: 8.02 } };
LY.seat = { x: 5.35, z: 8.02, fx: 5.35, fz: 8.52, eye: 1.45, ez: 7.9, h: 0.5, sit: 0.364, ang: -Math.PI / 2, fz2: 8.46 };
LY.bells = [[0.5, 10.98], [6.5, 7.16], [6.52, 2.5]];
HM_VASE.moss = g => { g.fillStyle = '#8a5a40'; g.beginPath(); g.moveTo(-0.17, -0.17); g.lineTo(0.17, -0.17); g.lineTo(0.125, 0); g.lineTo(-0.125, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#a06c4e'; g.fillRect(-0.19, -0.205, 0.38, 0.055); g.strokeRect(-0.19, -0.205, 0.38, 0.055); g.fillStyle = '#7da457'; g.beginPath(); g.moveTo(-0.17, -0.2); for (let i = 0; i <= 6; i++) g.quadraticCurveTo(-0.17 + i * 0.057 - 0.028, -0.27 - (i % 2) * 0.02, -0.17 + i * 0.057, -0.215); g.closePath(); g.fill(); g.stroke(); };
Object.assign(HM_TOY, {
  zisha(g) { g.fillStyle = '#8a4a34'; g.lineWidth = 0.03; g.beginPath(); g.arc(0.12, -0.11, 0.055, -1.5, 1.5); g.stroke(); g.beginPath(); g.moveTo(-0.1, -0.13); g.quadraticCurveTo(-0.17, -0.15, -0.18, -0.21); g.lineTo(-0.145, -0.215); g.quadraticCurveTo(-0.12, -0.17, -0.08, -0.17); g.closePath(); g.fill(); g.lineWidth = 0.018; g.stroke(); g.beginPath(); g.ellipse(0, -0.1, 0.115, 0.1, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#a05a40'; g.beginPath(); g.ellipse(0, -0.19, 0.075, 0.025, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -0.225, 0.02, 0, 7); g.fill(); g.stroke(); },
  tfood(g) { g.fillStyle = '#e8b84a'; g.fillRect(-0.075, -0.2, 0.15, 0.2); g.strokeRect(-0.075, -0.2, 0.15, 0.2); g.fillStyle = '#5a9a5c'; g.beginPath(); g.ellipse(0, -0.1, 0.05, 0.035, 0, 0, 7); g.fill(); g.beginPath(); g.arc(0.055, -0.115, 0.018, 0, 7); g.fill(); g.fillStyle = '#c8442e'; g.beginPath(); g.ellipse(0, -0.2, 0.075, 0.024, 0, 0, 7); g.fill(); g.stroke(); },
});
Object.assign(GEST, {
  feedt: t => { const k = Math.max(0, Math.sin(t * 2.6)); return { L: [8.4, 21.4, -4.4], R: [9.6 + k * 4.2, 24.0 + k * 3.4, 4.4], lo: 1, ro: 1, hp: -0.18, gy: -0.7, ln: 0.06 }; },
});

class LinAtShop extends MsMaster {
  constructor(hm) { super(hm, { x: 5.4 * TS, y: 7.3 * TS, dir: 'up', speed: 14.5, range: 7.0, half: 0.6 }); this.nearR = LY.near; this.n = 0; this.ang = -Math.PI / 2; }
  update(dt, hm) { super.update(dt, hm); this.range = lerp(this.range0, 2.35 * TS, smooth(clamp(hm.fog * 1.25, 0, 1))); }
  brk(hm) { return (hm.kingT > 9 && !this.known) || !!hm.missed || hm.fogBy > 0; }
  *life(hm) {
    for (;;) {
      if (hm.kingT > 9 && !this.known) { this.known = 1; yield* this.lost(hm); continue; }
      if (hm.missed) { const f = hm.missed; hm.missed = null; yield* this.missing(hm, f); continue; }
      if (hm.fogBy > 0) { yield* this.shut(hm); continue; }
      const k = this.n++ % 6; if (k === 0 || k === 2) yield* this.look(hm); else if (k === 1) yield* this.tend(hm); else if (k === 3) yield* this.feed(hm); else if (k === 4) yield* this.water(hm); else yield* this.stroll(hm);
    }
  }
  // 站在池塘邊看風景
  *look(hm) { yield* this.go(5.45, 7.24); if (this.brk(hm)) return; yield* this.turn(-Math.PI / 2 - 0.2); if (Math.random() < 0.6) this.talk(pick(['今晚的月亮，好看。', '對面那盆……開了、開了。', '呵，遠的看得真清楚。']), 2.2); yield* this.wait(8.5, (dt, t) => { if (this.brk(hm)) return false; this.sweep(dt, -Math.PI / 2 - 0.22, 0.5, 0.62); this.feel('calm', t % 6 > 3 ? 'look' : 'waitb'); }); }
  // 走木棧道去對岸，跟素心蘭說說話
  *tend(hm) {
    yield* this.go(7.35, 7.5); if (this.brk(hm)) return; yield* this.over(hm, 4.95); if (this.brk(hm)) return; yield* this.go(7.38, 2.42); if (this.brk(hm)) return; yield* this.go(4.4, 2.0); yield* this.turn(-Math.PI / 2 - 0.42); this.talk(pick(['素心啊，今天好不好？', '不急，慢慢開。', '六十年囉……']), 2.3);
    yield* this.wait(8, (dt, t) => { if (this.brk(hm)) return false; this.feel('tender', t % 5 > 1.6 ? 'adjust' : 'nod'); }); if (this.brk(hm)) return; yield* this.go(7.3, 2.45); if (this.brk(hm)) return; yield* this.over(hm, 4.4); if (this.brk(hm)) return; yield* this.go(7.38, 7.35);
  }
  // 走到棧道中間，停下來看看池塘
  *over(hm, z) { yield* this.go(7.38, z); if (this.brk(hm)) return; yield* this.turn(Math.PI); yield* this.wait(2.8, (dt, t) => { if (this.brk(hm)) return false; this.sweep(dt, Math.PI, 0.42, 1.4); this.feel('calm', t < 2 ? 'look' : 'waitb'); }); }
  // 餵烏龜
  *feed(hm) { yield* this.go(2.3, 7.3); if (this.brk(hm)) return; yield* this.turn(-Math.PI / 2 - 0.5); this.talk(pick(['阿福～吃飯囉。', '阿福啊，慢慢來。']), 2.0); hm.turt.call = 7; yield* this.wait(6.5, dt => { if (this.brk(hm)) return false; this.feel('smile', 'feedt'); this.fd = (this.fd || 0) - dt; if (this.fd <= 0) { this.fd = 1.2; for (let i = 0; i < 4; i++) hm.drops.push({ x: this.x / TS - 0.2, y: 1.0, z: this.y / TS - 0.3, vx: -0.5 - Math.random() * 0.6, vy: 1.2, vz: -0.9 - Math.random() * 0.5, c: 1, t: 0 }); } }); this.fd = 0; }
  // 幫架子上的蘭花澆水
  *water(hm) { const s = Math.random() < 0.5 ? 1.8 : 6.7; yield* this.go(s, 9.1); if (this.brk(hm)) return; yield* this.turn(Math.PI / 2); yield* this.wait(6, dt => { if (this.brk(hm)) return false; this.feel('smile', 'ladle'); this.fd = (this.fd || 0) - dt; if (this.fd <= 0) { this.fd = 0.07; hm.drops.push({ x: this.x / TS + 0.16 + Math.random() * 0.2, y: 1.2, z: this.y / TS + 0.45, vx: 0, vy: 0.2, vz: 0.5, t: 0 }); } if (Math.floor(this.t * 1.6) !== Math.floor((this.t - dt) * 1.6)) SFX.noise(0.28, { vol: 0.05, freq: 1700 }); }); this.fd = 0; }
  // 到前面走一走
  *stroll(hm) { yield* this.go(4.25, 8.9); if (this.brk(hm)) return; yield* this.go(4.3, 10.4); yield* this.turn(Math.PI * 0.62); yield* this.wait(4.6, dt => { if (this.brk(hm)) return false; this.sweep(dt, Math.PI * 0.6, 0.75, 0.9); this.feel('calm', 'waitb'); }); yield* this.go(4.25, 8.7); }
  // 噴霧怎麼自己開了
  *shut(hm) {
    if (this.sitK > 0) yield* this.rise(); this.setEmote('q', 1.2); SFX.play('q'); this.talk('咦？噴霧怎麼開了？', 2.0); yield* this.wait(1.8, () => this.feel('doubt', 'scratch')); const Z = this.y / TS, X = this.x / TS; if (Z < 2.9) { yield* this.go(7.36, 2.45); yield* this.go(7.38, 7.4); } else if (Z < 6.9 && X > 6.3) yield* this.go(7.38, 7.4); else if (Z > 9.4) yield* this.go(4.25, 8.9); yield* this.go(1.4, 7.75, 0.9); yield* this.turn(Math.PI * 0.86); yield* this.wait(1.0, () => this.feel('calm', 'hold')); hm.fogBy = 0; hm.fogOn = Math.min(hm.fogOn, 1.4); SFX.noise(0.2, { vol: 0.1, freq: 800 }); this.talk(pick(['……老了，記不得有沒有關。', '起霧也好，蘭花喜歡。']), 2.2); yield* this.wait(1.4, () => this.feel('laugh', 'shrug'));
  }
  // 素心蘭少了一枝
  *lost(hm) {
    if (this.sitK > 0) yield* this.rise(); this.setEmote('q', 1.3); SFX.play('q'); this.talk('……香味，淡了一點。', 2.2); yield* this.wait(1.6, () => this.feel('doubt', 'sniffup')); const Z = this.y / TS; if (Z > 6.8) yield* this.go(7.36, 7.4, 1.15); yield* this.go(7.38, 4.7, 1.15); const a = -Math.PI * 0.82; yield* this.turn(a); this.setEmote('ex', 1.3); SFX.play('ex'); this.talk('哎？素心少了一枝。', 2.2); yield* this.wait(1.5, () => this.feel('shock', 'mouth')); yield* this.wait(5.2, dt => { this.sweep(dt, Math.PI, 0.85, 0.85); this.feel('doubt', 'look'); }); yield* this.go(7.38, 7.3); yield* this.turn(Math.PI * 0.8); yield* this.wait(5.5, dt => { this.sweep(dt, Math.PI * 0.76, 0.62, 1.0); this.feel('doubt', 'look'); }); this.talk('……花也有腳。想出去走走，就去吧。', 2.6); yield* this.wait(2.0, () => this.feel('tender', 'nod')); hm.gave = 1;
  }
}

// ---------- 烏龜阿福：慢慢游，從這邊到那邊 ----------
class LyTurtle {
  constructor(hm) { this.hm = hm; this.x = LY.turt.x; this.z = LY.turt.z0; this.side = 0; this.wait = 2.5; this.dir = 0; this.a = -Math.PI / 2; this.call = 0; this.v = 0; this.t = 0; this.put(); }
  put() { const b = this.hm.fur.turt, y = 0.3 + Math.sin(this.t * 1.7) * 0.012 - (this.load || 0) * 0.04; b.x0 = this.x - 0.4; b.x1 = this.x + 0.4; b.z0 = this.z - 0.46; b.z1 = this.z + 0.46; b.y1 = y; b.plat = { x0: this.x - 0.24, x1: this.x + 0.24, z0: this.z - 0.3, z1: this.z + 0.3 }; }
  get on() { const c = this.hm.cat; return c.top && !c.jump && this.hm.platAt(c.x / TS, c.y / TS, c.h || 0, 0.12) === this.hm.fur.turt; }
  tick(dt) {
    const hm = this.hm, c = hm.cat, on = this.on; this.t += dt; hm.onT = on; this.load = (this.load || 0) + ((on ? 1 : 0) - (this.load || 0)) * Math.min(1, dt * 5); if (this.call > 0) this.call -= dt;
    if (!this.dir) { this.wait -= dt * (on ? 3 : 1); if (this.call > 0) { if (this.side === 0) this.wait = Math.max(this.wait, 0.6); else this.wait = 0; } if (this.wait <= 0 && !(c.jump && !on)) { this.dir = this.side ? 1 : -1; if (on) hm.stats.lyRide = (hm.stats.lyRide || 0) + 1; } }
    const want = this.dir ? (this.dir < 0 ? -Math.PI / 2 : Math.PI / 2) : this.a; this.a = angTurn(this.a, want, dt * 1.7); const ok = Math.abs(wrapA(this.a - want)) < 0.6, sp = this.dir && ok ? 0.86 : 0; this.v += (sp - this.v) * Math.min(1, dt * 2.4); const dz = this.dir * this.v * dt; this.z += dz; if (on) c.y += dz * TS;
    if (this.dir < 0 && this.z <= LY.turt.z1) { this.z = LY.turt.z1; this.dir = 0; this.side = 1; this.wait = 4.2; this.v = 0; } if (this.dir > 0 && this.z >= LY.turt.z0) { this.z = LY.turt.z0; this.dir = 0; this.side = 0; this.wait = 4.2; this.v = 0; }
    this.rp = (this.rp || 0) - dt * (0.4 + this.v * 2); if (this.rp <= 0) { this.rp = 1; hm.rips.push({ x: this.x, z: this.z + (this.dir ? -this.dir * 0.3 : 0), t: 0, s: 0.9 }); } this.put(); if (on) c.h = hm.fur.turt.y1;
  }
}

Object.assign(MsHome.prototype, {
  lyClose() { const k = this.lin, c = this.cat; return Math.hypot(c.x - k.x, c.y - k.y) / TS; },
  // 掉進水裡：爬上最近的岸，甩一甩
  lySplash(X, Z) {
    const c = this.cat, P = LY.pond, L = [[clamp(X, 0.9, 5.9), P.z1 + 0.42], [clamp(X, 3.3, 5.9), P.z0 - 0.4], [P.x1 + 0.5, clamp(Z, 3.2, 6.4)]]; let b = null, bd = 99; for (const [x, z] of L) { const d = Math.hypot(x - X, z - Z); if (d < bd) { bd = d; b = [x, z]; } } c.top = false; c.h = -0.12; this.wet = 6; this.shk = 0; SFX.noise(0.45, { vol: 0.3, freq: 900 }); SFX.play('meowR'); vibrate([40, 30, 60]); for (let i = 0; i < 22; i++) { const a = Math.random() * TAU, v = 0.5 + Math.random() * 1.3; this.drops.push({ x: X, y: 0.1, z: Z, vx: Math.cos(a) * v, vy: 1.6 + Math.random() * 1.6, vz: Math.sin(a) * v * 0.8, t: 0 }); } for (let i = 0; i < 3; i++) this.rips.push({ x: X, z: Z, t: -i * 0.16, s: 1.8 }); this.fx.text(X * TS, Z * TS - 8, '撲通！', '#c8ecff', 1.1, 0.8);
    this.hopTo(b[0], b[1], 0, { quiet: true }); c.jump.dur = Math.max(c.jump.dur, 0.62); this.noise(X * TS, Z * TS, 7 * TS, 'obj'); this.stats.lySplash = (this.stats.lySplash || 0) + 1; if (!this.tips.sp) { this.tips.sp = 1; UI.toast('濕答答的！荷葉站久了會沉，跳上去就馬上跳下一片', 3000); }
  },
});

msShop('lin', {
  name: '蘭園「幽谷」', motto: '花不說話，我陪它不說話', W: 8.6, L: 13.8, stones: 1, gate: { x: 1.4, z: 13.32 }, panel: ['#6a5a94', '#463a6c', '#241e40'],
  hello: hm => (hm.MS.got ? '月亮、池塘、蘭花……阿福游得還是一樣慢' : '好安靜的山谷。素心蘭在池塘對面。林老的眼鏡是看遠的：遠的看得清清楚楚，近的反而看不到'),
  rooms: [{ id: 'gd', name: '幽谷', z0: 0, z1: 13.8 }], walls: [], shots: { gd: { x: 4.3, z0: 8.8 } },
  stuff: hm => [
    { id: 'rock', model: { k: 'orock', x: 3.4, z: 1.0 }, name: '岩壁', x0: 1.0, z0: 0.12, x1: 5.75, z1: 1.42, y0: 0, y1: 0.94, vis: [] }, { id: 'stp', model: { k: 'ostep', x: LY.step.x, z: LY.step.z }, name: '大石頭', x0: LY.step.x - 0.58, z0: LY.step.z - 0.44, x1: LY.step.x + 0.58, z1: LY.step.z + 0.46, y0: 0, y1: 0.41, top: 1, vis: [] },
    { id: 'pond', nodraw: 1, name: '池塘', x0: -0.4, z0: LY.pond.z0, x1: LY.pond.x1, z1: LY.pond.z1, y0: -0.2, y1: 0.01, vis: [] }, ...LY.pads.map(([x, z], i) => ({ id: 'pd' + i, nodraw: 1, soft: 1, step: 1, name: '荷葉', x0: x - 0.42, z0: z - 0.36, x1: x + 0.42, z1: z + 0.36, y0: 0, y1: 0.08, top: 1, plat: { x0: x - 0.27, x1: x + 0.27, z0: z - 0.2, z1: z + 0.22 }, vis: [] })),
    { id: 'turt', nodraw: 1, soft: 1, step: 1, name: '阿福', x0: 1, z0: 6, x1: 1.8, z1: 6.9, y0: 0, y1: 0.3, top: 1, plat: { x0: 1.1, x1: 1.6, z0: 6, z1: 6.6 }, vis: [] },
    { id: 'stool', model: { k: 'mstool', x: LY.stool.x, z: LY.stool.z }, name: '石凳', x0: LY.stool.x - 0.3, z0: LY.stool.z - 0.28, x1: LY.stool.x + 0.3, z1: LY.stool.z + 0.28, y0: 0, y1: 0.48, top: 1 }, { id: 'tab', model: { k: 'sidet', x: 4.0, z: 8.34 }, name: '小茶几', x0: 3.6, z0: 8.02, x1: 4.4, z1: 8.66, y0: 0, y1: 0.56, top: 1 }, { id: 'lan', model: { k: 'olant', x: 2.55, z: 8.3 }, name: '石燈籠', x0: 2.2, z0: 7.98, x1: 2.9, z1: 8.62, y0: 0, y1: 1.45, vis: [[2.38, 0, 8.12, 2.72, 1.3, 8.48]] }, { id: 'pipe', model: { k: 'opipe', x: LY.pipe.x, z: LY.pipe.z }, name: '水龍頭', x0: LY.pipe.x - 0.16, z0: LY.pipe.z - 0.14, x1: LY.pipe.x + 0.22, z1: LY.pipe.z + 0.14, y0: 0, y1: 0.9, vis: [] },
    { id: 'b0', model: { k: 'obench', x: 1.75, z: 10.08 }, name: '蘭花架', x0: 0.55, z0: 9.54, x1: 2.95, z1: 10.6, y0: 0, y1: 0.86, vis: [[0.6, 0, 9.62, 2.9, 1.16, 10.52]] }, { id: 'b1', model: { k: 'obench', x: 6.8, z: 10.08 }, name: '蘭花架', x0: 5.6, z0: 9.54, x1: 8.0, z1: 10.6, y0: 0, y1: 0.86, vis: [[5.65, 0, 9.62, 7.95, 1.16, 10.52]] },
    { id: 'jar0', model: { k: 'ojar', x: 3.5, z: 11.62 }, name: '大甕', x0: 3.04, z0: 11.18, x1: 3.96, z1: 12.06, y0: 0, y1: 1.08, vis: [[3.1, 0, 11.24, 3.9, 1.2, 12.0]] }, { id: 'jar1', model: { k: 'ojar', x: 7.85, z: 11.4 }, name: '大甕', x0: 7.4, z0: 10.96, x1: 8.3, z1: 11.84, y0: 0, y1: 1.08, vis: [[7.45, 0, 11.02, 8.25, 1.2, 11.78]] },
    { id: 'hg', model: { k: 'ohang', x: 5.7, z: 12.35 }, name: '吊蘭架', x0: 4.52, z0: 12.1, x1: 6.88, z1: 12.6, y0: 1.86, y1: 2.0, vis: [] }, { id: 'hp0', nodraw: 1, name: '柱子', x0: 4.54, z0: 12.12, x1: 4.66, z1: 12.58, y0: 0, y1: 1.9, vis: [] }, { id: 'hp1', nodraw: 1, name: '柱子', x0: 6.74, z0: 12.12, x1: 6.86, z1: 12.58, y0: 0, y1: 1.9, vis: [] },
    ...LY.bells.map(([x, z], i) => ({ id: 'bl' + i, nodraw: 1, name: '竹桿', x0: x - 0.06, z0: z - 0.05, x1: x + 0.06, z1: z + 0.05, y0: 0, y1: 1.5, vis: [] })),
  ],
  flowers: hm => [
    { id: 'king', king: 1, re: -1, t: 'suxin', x: LY.king.x, z: LY.king.z, h: LY.king.h, vase: 'moss', reach: 0.62, r: 1.45, fresh: 1.5, mk: 1.0 },
    { id: 'ly1', t: 'oncidium', x: 0.62, z: 12.2, h: 0, vase: 'pot', sx: 1.35, sz: 12.1, fresh: 1.4 }, { id: 'ly2', on: 'tab', t: 'orchid', x: 3.82, z: 8.22, h: 0.56, vase: 'moss', sx: 3.4, sz: 8.95, fresh: 1.4 }, { id: 'ly3', t: 'ghostorchid', x: 6.12, z: 1.2, h: 0, vase: 'moss', sx: 6.2, sz: 2.0, fresh: 1.4 },
  ],
  toys: hm => [{ id: 'tea', on: 'tab', x: 4.2, z: 8.38, h: 0.56, reach: 0.4, word: '匡啷！', r: 10, art: 'zisha', say: '我的老茶壺啊……' }, { id: 'tf', on: 'tab', x: 4.02, z: 8.54, h: 0.56, reach: 0.4, word: '啪沙！', r: 6, art: 'tfood', snd: 'soft', say: '阿福的飼料，打翻囉。' }],
  mems: hm => [
    { id: 'bells', x: 0.75, z: 11.25, h: 0, r: 0.8, title: '轉角的鈴鐺', text: ['蘭園的每一個轉角，都掛著一個小鈴鐺。', '林老說，是趕麻雀用的。', '三年前掛上去的。那一年，蘭蘭看不見了。'], draw: lyBells },
    { id: 'alan', x: 5.35, z: 1.75, h: 0, r: 0.8, title: '從來沒開過花的那一盆', text: ['岩壁的角落有一盆，六十年沒有開過花。', '牌子上寫著太太的名字：「阿蘭」。', '「不急。」他每天都跟它說一樣的話。'], draw: lyAlan },
  ],
  start(hm) { hm.rips = []; hm.drops = []; },
  init(hm) { hm.fog = 0; hm.fogOn = 0; hm.fogT = 17; hm.fogBy = 0; hm.fogCool = 0; hm.wet = 0; hm.onT = false; hm.pads = LY.pads.map(([x, z], i) => ({ x, z, w: 0, k: 0, b: hm.fur['pd' + i] })); hm.bells = LY.bells.map(([x, z]) => ({ x, z, t: 9, cool: 0 })); hm.loud = 0.8; hm.pal.put(2.9, 12.75, 0, 'left'); hm.turt = new LyTurtle(hm); hm.lin = new LinAtShop(hm); hm.folk.push(hm.lin); },
  // 坐在烏龜背上不動：他以為是龜殼
  cover: (hm, n) => n === hm.lin && hm.onT && !hm.cat.moving && !(n.susp > 0.5),
  // 離岸太遠跳不過去：會掉進水裡（就留在荷葉上）
  dropOk(hm, s) { const c = hm.cat, X = c.x / TS, Z = c.y / TS, P = LY.pond, wet = X < P.x1 && Z > P.z0 - 0.1 && Z < P.z1 + 0.1; return !wet || Math.hypot(s[0] - X, s[1] - Z) < 1.32; },
  tick(hm, dt) {
    const c = hm.cat, k = hm.lin, X = c.x / TS, Z = c.y / TS; hm.turt.tick(dt);
    // 荷葉：站久了就沉
    for (const p of hm.pads) { const on = c.top && !c.jump && hm.platAt(X, Z, c.h || 0, 0.1) === p.b; if (on && !p.on) { hm.rips.push({ x: p.x, z: p.z, t: 0, s: 1.2 }); SFX.noise(0.09, { vol: 0.07, freq: 700 }); } p.on = on; p.w = on ? p.w + dt : Math.max(0, Math.min(p.w, 1.5) - dt * 0.75); p.k += ((on ? 1 : 0) - p.k) * Math.min(1, dt * 7); const s = smooth(clamp((p.w - 0.85) / 0.75, 0, 1)); p.b.y1 = 0.08 - p.k * 0.025 - s * 0.13; if (on) { c.h = p.b.y1; if (s >= 1) { p.w = 1.5; hm.lySplash(X, Z); } } }
    // 霧
    if (hm.fogCool > 0) hm.fogCool -= dt; if (hm.fogOn > 0) { hm.fogOn -= dt; if (hm.fogOn <= 0) { hm.fogBy = 0; hm.fogT = 24; } if (Math.floor(hm.t * 3) !== Math.floor((hm.t - dt) * 3)) SFX.noise(0.36, { vol: 0.022, freq: 3600 }); } else { hm.fogT -= dt; if (hm.fogT <= 0) { hm.fogOn = 9; if (!hm.tips.fg) { hm.tips.fg = 1; UI.toast('噴霧時間到了！起霧的時候，他看不遠', 2600); } } } hm.fog += ((hm.fogOn > 0 ? 1 : 0) - hm.fog) * Math.min(1, dt * (hm.fogOn > 0 ? 0.85 : 0.5));
    // 濕答答：甩一甩、滴水
    if (hm.wet > 0) { hm.wet -= dt; if (!c.jump) { if (!hm.shk) { hm.shk = 1; hm.pawT = 0.95; c.play = { n: 'sit', o: { shake: 1, cam: 0.5, eo: 0.05 }, k: 2.2 }; SFX.noise(0.4, { vol: 0.1, freq: 2400 }); for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, v = 0.6 + Math.random() * 1.2; hm.drops.push({ x: X, y: 0.4 + Math.random() * 0.3, z: Z, vx: Math.cos(a) * v, vy: 0.6 + Math.random(), vz: Math.sin(a) * v, t: 0 }); } } hm.wd = (hm.wd || 0) - dt; if (hm.wd <= 0) { hm.wd = 0.22; hm.drops.push({ x: X + (Math.random() - 0.5) * 0.5, y: 0.25, z: Z + 0.05, vx: 0, vy: 0, vz: 0, t: 0 }); } } }
    for (const d of hm.drops) { d.t += dt; d.vy -= 6.5 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y <= 0.02 && d.vy < 0) { d.t = 9; if (d.x < LY.pond.x1 && d.z > LY.pond.z0 && d.z < LY.pond.z1) hm.rips.push({ x: d.x, z: d.z, t: 0, s: 0.4 }); } } hm.drops = hm.drops.filter(d => d.t < 3); for (const r of hm.rips) r.t += dt; hm.rips = hm.rips.filter(r => r.t < 1.5).slice(-40);
    // 轉角的鈴鐺：他以為是蘭蘭
    for (const b of hm.bells) { b.t += dt; if (b.cool > 0) b.cool -= dt; if (b.cool <= 0 && c.moving && !c.top && Math.hypot(X - b.x, Z - b.z) < 0.62) { b.cool = 5; b.t = 0; SFX.tone(1865, 0.7, { vol: 0.05, type: 'sine' }); SFX.tone(2794, 0.5, { vol: 0.03, type: 'sine', delay: 0.04 }); if (k.state === 'live' && !k.busy && !(hm.bellSay > 0) && Math.hypot(k.x / TS - b.x, k.y / TS - b.z) < 7) { hm.bellSay = 14; k.talk(pick(['蘭蘭，慢慢走喔。', '是蘭蘭啊。']), 1.9); } } } if (hm.bellSay > 0) hm.bellSay -= dt;
    // 烏龜背上的青苔
    if (hm.onT && !hm.tips.mo && k.state === 'live' && !k.blind && hm.fog < 0.5 && hm.lyClose() < 6 && hm.lyClose() > 1.8 && angDiff(Math.atan2(c.y - k.y, c.x - k.x), k.ang) < k.half) { hm.tips.mo = 1; k.talk('阿福啊，你背上……長青苔啦？', 2.4); UI.toast('他以為你是龜殼上的青苔！坐好，不要動', 2600); }
    if (!hm.tips.nr && hm.lyClose() < LY.near && k.state === 'live' && !k.blind) { hm.tips.nr = 1; UI.toast('這麼近，他反而看不清楚！跟著他的腳走', 2600); }
  },
  spots: hm => { const L = []; if (hm.fogOn <= 0 && hm.fogCool <= 0) L.push({ kind: 'mist', label: '開噴霧', x: LY.pipe.x + 0.1, z: LY.pipe.z + 0.3, h: 0, r: 0.9, mk: 1.05 }); return L; },
  use(hm, k) { const c = hm.cat; if (k === 'mist') { hm.fogOn = 16; hm.fogBy = 1; hm.fogCool = 26; hm.pawT = 0.5; c.play = { n: 'reach', o: { ay: 9, cam: 0 }, k: 1.8, psi: Math.PI + 0.5 }; SFX.tone(520, 0.12, { vol: 0.1, type: 'triangle', to: 380 }); SFX.noise(1.6, { vol: 0.09, freq: 3200 }); UI.toast('嘶——整個山谷都白了！', 2200); } },
  onCrash(hm, f) { if (f.o.id === 'tf') hm.turt.call = 12; },
  tips: hm => ['（他的眼鏡，是看遠的。你離他越近，他越看不到你。）', '（阿福會游到對岸。牠不趕時間，你也不要趕。）', '（荷葉撐不久。一片、一片，不要停。）', '（左邊那個水龍頭，一轉就起霧。……起霧的時候，大家就都跟我一樣了。）', '（要我唱歌嗎？他聽的時候，會把眼睛閉起來。）'],
  helpNo: hm => hm.hum > 0 || hm.lin.state !== 'live',
  *help(hm, P) {
    P.say('……喵～♪', 1.7); yield* P.hold(0.5); yield* P.walk([[4.25, 12.92], [4.25, 11.0], [4.3, 9.6], [4.72, 9.24]], 54); const k = hm.lin; if (k.state !== 'live') { P.home = null; return; } hm.hum = 0.01; k.busy = 1; k.cut((function* () { k.setEmote('note', 1.4); k.talk('蘭蘭……要唱歌啦？好，好。', 2.4); yield* k.wait(1.0, () => k.feel('tender', 'nod')); const Z = k.y / TS, X = k.x / TS; if (Z < 2.95) { yield* k.go(7.36, 2.45, 1.2); yield* k.go(7.38, 7.4, 1.25); } else if (Z < 6.9 && X > 6.3) yield* k.go(7.38, 7.4, 1.2); else if (Z > 9.4) yield* k.go(4.25, 8.9, 1.2); yield* k.sit(LY.seat); hm.hum = 17; k.blind = true; k.shutEye = true; yield* k.wait(17, dt => { hm.hum = Math.max(0.01, hm.hum - dt); k.blind = true; k.shutEye = true; k.feel('tender', 'hearsit'); if (Math.floor(k.t * 1.6) !== Math.floor((k.t - dt) * 1.6)) { const n = [523, 587, 659, 784, 880, 784, 659, 587][Math.floor(k.t * 1.6) % 8]; SFX.tone(n, 0.55, { vol: 0.035, type: 'sine' }); hm.fx.text(P.oc.x + 3 + Math.random() * 6, P.oc.y - 14, '♪', '#e2ccff', 1.2, 0.5); } }); k.blind = false; k.shutEye = false; hm.hum = 0; k.talk(pick(['唱得好。跟以前一樣好。', '……阿蘭以前，也愛哼這首。']), 2.4); yield* k.wait(1.5, () => k.feel('moved', 'nod')); yield* k.rise(); k.busy = 0; })());
    P.home = p => { const s = hm.hum > 0.02; p.oc.play = { n: 'sit', o: { eo: 0.12, lid: 0.8, smile: 0.6, mo: s ? 0.5 + 0.4 * Math.sin(p.t * 5) : 0, np: 1.12, look: 0.3 }, psi: 0.5, k: 1.3 }; if (hm.hum <= 0 && !k.busy && !p.script) { p.home = null; p.run((function* () { yield* p.walk([[4.3, 9.6], [4.25, 11.0], [4.25, 12.9], [2.9, 12.75]], 42); })()); } };
  },
  song: hm => 'mslin',
  visit: ['小姐，早啊。', ['林老！您怎麼自己走過來了？', 1, 'shock bow'], '昨晚啊，有人跟在我腳邊，陪我走了一段路。', ['……', 1, 'worry mouth'], '近的看不清楚。可是一回家，褲管上全是貓毛。', ['對不起！！素心蘭那麼珍貴……', 1, 'worry please'], '花開六十年，就是要給人看的。放窗邊，不要曬太陽。', '跟牠說，下次走慢一點。老頭子腳程不快。'],
});
MUSIC.M.mslin = { bpm: 54, ch: [[50, 57, 62, 66], [55, 59, 62, 69], [47, 54, 59, 62], [52, 57, 61, 64]], sc: [74, 76, 78, 81, 83, 86, 88], d: 0.34, w: 'sine', v: 0.034, pad: 0.02 };
