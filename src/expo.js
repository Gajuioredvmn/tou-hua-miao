// ================= 花博夜館：假裝成展品 =================
// 三個展館由南往北。保全每隔一陣子「叮咚～巡館」，一整排探照燈從頭掃到尾：
//   燈掃過來時要在空的展台上擺姿勢（按「裝雕塑」），就會被當成作品，還會拿到評語（花價加成）。
//   偷走一盆花，那個展台就空了＝多一個躲的地方；但少越多盆，巡館越頻繁、燈越快。
// 沒技能的攻略：先數空展台、規劃路線。有技能的捷徑：紙箱＝隨地變裝置藝術、夜視＝早一點看到燈、肉球＝保全聽不到、橘貓＝在館外弄出聲音把保全引開。
const EXH = { W: 13, D: 44, halls: [[30, 44, '蘭花館'], [15, 30, '旋轉花海'], [0, 15, '花龍主題館']], tc: [6.5, 22.5], tr: 4.6, start: [6.5, 42.8], cart: [[10.6, 42.4], [1.7, 28.9], [1.7, 13.9]] };
const EXPO_POTS = [
  // 蘭花館
  [2.2, 39.5, 'orchid'], [5.0, 38.0, null], [8.0, 39.0, 'iris'], [10.8, 37.6, 'orchid'], [2.4, 35.4, 'sakura'], [6.4, 34.6, 'orchid'], [10.4, 33.6, null], [3.6, 32.0, 'calla'], [8.4, 31.6, 'orchid'],
  // 旋轉花海（t＝在轉盤上：角度、半徑）
  { a: 0, r: 3.4, t: 'peony' }, { a: 1.05, r: 3.4, t: null }, { a: 2.1, r: 3.4, t: 'orchid' }, { a: 3.14, r: 3.4, t: 'dahlia' }, { a: 4.2, r: 3.4, t: 'blacktulip' }, { a: 5.25, r: 3.4, t: 'orchid' }, { a: 0.5, r: 1.5, t: 'ghostorchid' }, [1.2, 17.2, null], [11.8, 17.4, 'sakura'], [11.8, 27.8, 'hydrangea'],
  // 花龍主題館
  [2.0, 11.6, 'blacktulip'], [11.0, 11.4, 'orchid'], [2.2, 7.4, null], [10.8, 7.2, 'ghostorchid'], [4.4, 3.4, 'dahlia'], [8.6, 3.4, 'peony'], [6.5, 1.9, 'crown'],
];
const ART_NAMES = ['《虎斑・一號》', '《沉默的喵》', '《花與罐頭之間》', '《為什麼看我》', '《尾巴的重量》', '《午夜的肉球》', '《房租》', '《未完成的哈欠》', '《美玲》', '《我不是貓》'];
const ART_NOTES = ['評審：「眼神太真實了。」', '評審：「這個毛的質感……」', '評審：「好像會呼吸。」', '評審：「給它第一名。」', '保全：「這尊昨天有嗎？」', '評審：「看得出生活的疲憊。」'];
class Expo {
  constructor(sc) {
    this.id = 'expo'; this.sc = sc; this.t = 0; this.cx = EXH.start[0]; this.cy = EXH.start[1]; this.ring = 0; this.taken = 0; this.praise = 0; this.life = 3; this.pops = []; this.dep = 0; this.streak = 0;
    this.ex = EXPO_POTS.map((p, i) => Array.isArray(p) ? { i, x: p[0], y: p[1], t: p[2], full: !!p[2] } : { i, a: p.a, r: p.r, t: p.t, full: !!p.t, x: 0, y: 0 });
    this.g = [{ x: 1.2, y: 26, p: [[1.2, 27.5], [1.2, 18.6]], k: 0 }, { x: 6.5, y: 9, p: [[4.0, 9.4], [9.2, 9.4], [9.2, 5.2], [4.0, 5.2]], k: 0 }].map(o => Object.assign(o, { ang: 1.57, s: 0, dir: 'down', moving: true, look: 0, lure: 0 }));
    this.sw = { st: 'calm', t: 13, y: 0, h: 0 }; this.pose = null; this.lz = 0; this.orange = sc.oranges || 0;
  }
  checkpoint85(){
    return {...Journey82.props(this,'cx cy t taken praise life dep ring streak orange'),
      empty:this.ex.flatMap(e=>e.t&&!e.full?[e.i]:[]),
      watch:this.g.map(g=>Journey82.props(g,'x y k s ang look la lure')),
      sw:Journey82.props(this.sw,'st y h t hit')};
  }
  static valid85(e){
    const num=(v,m=1e7)=>Number.isFinite(v)&&v>=0&&v<=m;
    const n=(v,m)=>Number.isInteger(v)&&num(v,m);
    return e&&num(e.cx,13)&&num(e.cy,44)&&num(e.ring)&&num(e.t)&&n(e.life,3)&&e.life>0&&n(e.taken,EXPO_POTS.length)&&
      n(e.praise,10)&&n(e.streak,1e6)&&n(e.dep,1000)&&n(e.orange,1000)&&
      Array.isArray(e.empty)&&e.empty.length===e.taken&&new Set(e.empty).size===e.taken&&e.empty.every(i=>n(i,EXPO_POTS.length-1))&&
      e.sw&&['calm','warn','go'].includes(e.sw.st)&&num(e.sw.y,60)&&n(e.sw.h,2)&&Number.isFinite(e.sw.t)&&
      Array.isArray(e.watch)&&e.watch.length===2&&e.watch.every((g,i)=>g&&n(g.k,i?3:1)&&num(g.x,13)&&num(g.y,44)&&num(g.s,1)&&Number.isFinite(g.ang));
  }
  restore85(e){
    Object.assign(this,Journey82.props(e,'cx cy t taken praise life dep ring streak orange'));
    this.sw=Journey82.props(e.sw,'st y h t hit');
    for(const i of e.empty)this.ex[i].full=false;
    this.g.forEach((g,i)=>Object.assign(g,Journey82.props(e.watch[i],'x y k s ang look la lure')));
    Object.assign(this.sc.cat,{x:e.cx*TS,y:e.cy*TS,h:0,top:false,home:false,inv:0});
  }
  hall(y) { return y >= 30 ? 0 : y >= 15 ? 1 : 2; }
  say(x, y, s, c = '#fff', h = 1.6) { this.pops.push({ x, y, s, c, h, t: 0 }); }
  gap() { return Math.max(5.5, 13 - this.taken * 0.7); }
  solid(x, y) {
    if (x < 0.45 || x > EXH.W - 0.45 || y < 0.7 || y > EXH.D - 0.5) return true;
    for (const w of [30, 15]) if (Math.abs(y - w) < 0.42 && Math.abs(x - 6.5) > 1.15) return true;
    if (y < 15 && Math.hypot((x - 6.5) / 1.5, (y - 7.3) / 1.2) < 1) return true;   // 花龍的水池
    return this.ex.some(e => Math.hypot(e.x - x, (e.y - y) * 1.15) < 0.55);
  }
  update(dt) {
    dt = Math.min(dt, 0.05); this.t += dt; const sc = this.sc, c = sc.cat; c.t += dt; if (c.inv > 0) c.inv -= dt;
    const w = 0.3, [tx, ty] = EXH.tc; this.ring += w * dt;
    for (const e of this.ex) if (e.r) { e.x = tx + Math.cos(e.a + this.ring) * e.r; e.y = ty + Math.sin(e.a + this.ring) * e.r; }
    const V = Input.vector(); c.running = false;
    if (this.pose) {
      const e = this.pose.e; if (e) { this.cx = e.x; this.cy = e.y; } c.moving = false; this.pose.t += dt;
      if (this.pose.t > 0.35 && V.mag > 0.35) this.unpose(V);
    } else {
      // 站在轉盤上會跟著轉
      const dx = this.cx - tx, dy = this.cy - ty; if (Math.hypot(dx, dy) < EXH.tr) { const a = w * dt, nx = tx + dx * Math.cos(a) - dy * Math.sin(a), ny = ty + dx * Math.sin(a) + dy * Math.cos(a); if (!this.solid(nx, ny)) { this.cx = nx; this.cy = ny; } }
      c.moving = V.mag > 0.15;
      if (c.moving) { c.running = V.mag > 0.72; const sp = (c.running ? 5.0 : 2.5) * dt; if (Math.abs(V.x) > Math.abs(V.y) * 0.9) c.dir = V.x > 0 ? 'right' : 'left'; else c.dir = V.y > 0 ? 'down' : 'up';
        const nx = this.cx + V.x * sp, ny = this.cy + V.y * sp; if (!this.solid(nx, this.cy)) this.cx = nx; if (!this.solid(this.cx, ny)) this.cy = ny; }
      let k = 0; while (this.solid(this.cx, this.cy) && k++ < 24) { this.cy += k % 2 ? 0.08 * k : -0.08 * k; }
    }
    if (c.running) { this.stepT = (this.stepT || 0) - dt; if (this.stepT <= 0) { this.stepT = 0.4; SFX.play('step'); const r = 3.6 * [1, 0.5, 0][sc.run.upg.paws || 0]; for (const g of this.g) if (r && Math.hypot(g.x - this.cx, g.y - this.cy) < r) { g.look = 1.6; g.la = Math.atan2(this.cy - g.y, this.cx - g.x); } } }
    this.sweep(dt); this.guards(dt); this.findTarget();
    for (const p of this.pops) p.t += dt; this.pops = this.pops.filter(p => p.t < 2.2);
    c.x = this.cx * TS; c.y = this.cy * TS; c.h = this.pose && this.pose.e ? 0.52 : 0; c.hidden = false; c.top = false;
  }
  unpose(V) { const e = this.pose.e; this.pose = null; this.sc.cat.pose = null; if (e) { const a = Math.atan2(V.y, V.x); for (let k = 0; k < 16; k++) { const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.4, x = e.x + Math.cos(b) * 0.72, y = e.y + Math.sin(b) * 0.72; if (!this.solid(x, y)) { this.cx = x; this.cy = y; break; } } } SFX.play('jump'); }
  // 巡館：廣播 → 燈掃過這一館
  sweep(dt) {
    const S = this.sw, H = EXH.halls[S.h]; S.t -= dt;
    if (S.st === 'calm') { if (S.t <= 0) this.warn(2.6 + (this.sc.run.upg.nightvis || 0) * 0.5); }
    else if (S.st === 'warn') { if (S.t <= 0) { S.st = 'go'; S.y = H[0] + 0.3; S.t = 9; S.hit = false; } }
    else {
      const v = 3.4 + this.taken * 0.12, y0 = S.y; S.y += v * dt;
      if (this.hall(this.cy) === S.h && !S.hit && this.cy >= y0 - 0.35 && this.cy <= S.y + 0.35) {
        S.hit = true;
        if (this.pose) {
          this.streak++; this.praise = Math.min(10, this.praise + 1); for (const f of this.sc.cat.carry) f.fresh += 0.15; SFX.play('heart'); SFX.tone(1047, 0.2, { vol: 0.1, type: 'triangle' });
          this.say(this.cx, this.cy, this.pose.box ? '《箱》' : pick(ART_NAMES), '#ffe9a8', 2.3); this.say(this.cx, this.cy, pick(ART_NOTES) + `　花價 +${this.praise * 15}%`, '#ffffff', 1.75);
          if (!this.sc.tips.expoOk) { this.sc.tips.expoOk = 1; UI.toast('混過去了！每被當成作品一次，花博的花就再貴 15%', 3200); }
        } else if (!(this.sc.cat.inv > 0)) this.caught('探照燈照到一隻……貓？！');
      }
      if (S.y > H[1]) { S.st = 'calm'; S.t = this.gap(); }
    }
  }
  warn(t) { const S = this.sw; S.st = 'warn'; S.t = t; S.h = this.hall(this.cy); [784, 622].forEach((f, i) => SFX.tone(f, 0.45, { delay: i * 0.3, vol: 0.16, type: 'sine' })); if (!this.sc.tips.expoW) { this.sc.tips.expoW = 1; UI.toast('叮咚～巡館時間！燈要掃過來了，快到空的展台旁邊按「裝雕塑」', 4200); } }
  guards(dt) {
    for (const g of this.g) {
      if (this.hall(g.y) !== this.hall(this.cy)) g.s = Math.max(0, g.s - dt);
      if (g.lure > 0) { g.lure -= dt; const ty = this.hall(g.y) === 1 ? 28.8 : 13.6, d = Math.abs(ty - g.y); g.moving = d > 0.1; if (g.moving) { g.y += Math.sign(ty - g.y) * 2.6 * dt; g.dir = ty > g.y ? 'down' : 'up'; g.ang = ty > g.y ? 1.57 : -1.57; } continue; }
      if (g.look > 0) { g.look -= dt; g.moving = false; g.ang = lerpAng(g.ang, g.la, Math.min(1, dt * 5)); }
      else { const [px, py] = g.p[g.k], dx = px - g.x, dy = py - g.y, d = Math.hypot(dx, dy); g.moving = true; if (d < 0.1) { g.k = (g.k + 1) % g.p.length; g.look = 1.1; g.la = g.ang + (Math.random() < 0.5 ? 0.7 : -0.7); } else if (angDiff(Math.atan2(dy, dx), g.ang) > 1.0) { g.ang = angTurn(g.ang, Math.atan2(dy, dx), dt * 7); g.moving = false; } else { g.x += dx / d * 1.35 * dt; g.y += dy / d * 1.35 * dt; g.ang = lerpAng(g.ang, Math.atan2(dy, dx), Math.min(1, dt * 5)); } }   // 先轉身再走
      const a = normAng(g.ang); g.dir = Math.abs(Math.cos(a)) > 0.72 ? (Math.cos(a) > 0 ? 'right' : 'left') : Math.sin(a) > 0 ? 'down' : 'up';
      const dx = this.cx - g.x, dy = this.cy - g.y, d = Math.hypot(dx, dy), see = !this.pose && !(this.sc.cat.inv > 0) && this.hall(g.y) === this.hall(this.cy) && d < 4.4 && Math.abs(normAng(Math.atan2(dy, dx) - g.ang)) < 0.52;
      const was = g.s; g.s = clamp(g.s + (see ? dt * (1.7 - d * 0.2) : -dt * 0.6), 0, 1); if (was < 0.4 && g.s >= 0.4 && see) { SFX.play('q'); this.say(g.x, g.y, '嗯？', '#ffd25a', 2.2); }
      if (g.s >= 1) { g.s = 0; this.caught('保全：「欸！那隻貓！」'); return; }
    }
  }
  caught(txt) {
    const sc = this.sc, c = sc.cat, n = c.carry.length; c.carry = []; this.life--; this.praise = Math.floor(this.praise / 2); this.streak = 0; SFX.play('fail'); vibrate([60, 40, 60]); sc.stats.caught++; this.pose = null; c.pose = null; Input.release();
    for (const g of this.g) g.s = 0; if (this.life <= 0) { UI.toast(`${txt} 花博今晚禁止貓咪入場……`, 3600); this.leave(); return; }
    const h = this.hall(this.cy); this.cx = 6.5; this.cy = EXH.halls[h][1] - 1.3; c.inv = 2.5; this.sw.st = 'calm'; this.sw.t = this.gap(); sc.snapCam = true;
    UI.toast(`${txt}${n ? '嘴上的花掉了。' : ''}還能再混進來 ${this.life} 次`, 3200);
  }
  findTarget() {
    const c = this.sc.cat, cap = this.sc.capacity(); let b = null, bd = 1.15;
    if (this.pose) { this.target = null; UI.setAction(null); UI.setWait(false, false); this.skills(); return; }
    for (const e of this.ex) { const d = Math.hypot(e.x - this.cx, e.y - this.cy); if (d < bd) { bd = d; b = { kind: e.full ? 'pot' : 'stand', e }; } }
    if (!b && c.carry.length) for (const [x, y] of EXH.cart) if (Math.hypot(x - this.cx, y - this.cy) < 1.3) b = { kind: 'cart', x, y };
    if (!b && Math.hypot(this.cx - EXH.start[0], this.cy - EXH.start[1] - 0.4) < 1.0) b = { kind: 'exit' };
    this.target = b; UI.setAction(!b ? null : b.kind === 'pot' ? (c.carry.length >= cap ? '嘴巴滿了' : '叼') : b.kind === 'stand' ? '裝雕塑' : b.kind === 'cart' ? '放上花車' : '離開'); UI.setWait(false, false); this.skills();
  }
  skills() { const sc = this.sc, sk = []; if (sc.boxes > 0) sk.push({ id: 'box', label: '變展品', n: sc.boxes, off: !!this.pose }); if (sc.orange && this.orange > 0) sk.push({ id: 'orange', label: '橘貓引開', n: this.orange, off: !this.g.some(g => this.hall(g.y) === this.hall(this.cy)) }); UI.setSkills(sk); }
  skill(id) {
    const sc = this.sc; if (id === 'box' && sc.boxes > 0 && !this.pose) { sc.boxes--; this.pose = { e: null, box: true, t: 0 }; SFX.play('door'); this.say(this.cx, this.cy, '（變成裝置藝術）', '#e8c08a'); }
    if (id === 'orange' && this.orange > 0) { const g = this.g.find(g => this.hall(g.y) === this.hall(this.cy)); if (!g) { SFX.play('nope'); return; } this.orange--; sc.oranges = this.orange; g.lure = 9; g.s = 0; SFX.play('meow'); this.say(g.x, g.y, '外面有貓叫？', '#ffd25a', 2.2); }
  }
  action() {
    const b = this.target, sc = this.sc, c = sc.cat; if (!b) return;
    if (b.kind === 'stand') { this.pose = { e: b.e, t: 0 }; c.pose = pick(['loaf', 'meow', 'belly']); c.dir = 'down'; c.running = false; SFX.play('jump'); this.say(b.e.x, b.e.y, '（不要動……）', '#c8d8ff'); if (!sc.tips.expoP) { sc.tips.expoP = 1; UI.toast('擺好姿勢了！推搖桿就會跳下來', 2600); } return; }
    if (b.kind === 'pot') {
      if (c.carry.length >= sc.capacity()) { SFX.play('nope'); UI.toast('嘴巴滿了，放到每一館門口的花車上', 2200); return; }
      const e = b.e, crown = e.t === 'crown', t = crown ? 'ghostorchid' : e.t; e.full = false; this.taken++;
      c.carry.push({ t, fresh: (crown ? 5 : 1) + this.praise * 0.15, pot: { owner: 'gift', zone: 'expo' } }); SFX.play('pick'); this.say(e.x, e.y, crown ? '花博冠軍花！！' : FLOWERS[t].name, crown ? '#ffd45a' : '#ffe2ea');
      if (crown) { vibrate([80, 40, 80]); UI.banner('重量感應器！'); UI.toast('展台變輕，警報響了！燈馬上就來，快跳上這個空展台！', 3600); this.warn(2.0); townOf(sc.run).crown = (townOf(sc.run).crown || 0) + 1; }
      else if (this.taken % 4 === 0) UI.toast('保全：「怎麼少了好幾盆……」巡館變頻繁了', 2400);
      return;
    }
    if (b.kind === 'cart') { this.dep += c.carry.length; sc.depositAll(); this.say(b.x, b.y, '送回店裡！', '#ffe9a8'); return; }
    UI.confirm('要離開花博嗎？', c.carry.length ? '嘴上的花也會一起帶回去。' : `今晚拿了 ${this.dep} 朵。`, '離開', '再逛一下', ok => { if (ok) { if (c.carry.length) sc.depositAll(); this.leave(); } });
  }
  leave() { const sc = this.sc; if (this.left) return; this.left = true; townOf(sc.run).venue.expo = (sc.run.nightIdx || 0) + 3; sc.zone = null; sc.mode = 'play'; sc.marketDone = true; sc.cat.h = 0; sc.cat.pose = null; sc.cat.x = 7.5 * TS; sc.cat.y = 5.9 * TS; sc.cat.home = true; const T = townOf(sc.run); T.expoBest = Math.max(T.expoBest || 0, this.dep); sc.finish(false); }
  // 2D 備用畫面
  render(g, W, H) { const s = W / 13, oy = clamp(this.cy * s - H / 2, 0, EXH.D * s - H); g.fillStyle = '#2a2440'; g.fillRect(0, 0, W, H); for (const e of this.ex) { g.fillStyle = e.full ? '#ff9fcb' : '#cfc8e0'; g.beginPath(); g.arc(e.x * s, e.y * s - oy, s * 0.4, 0, 7); g.fill(); } if (this.sw.st === 'go') { g.fillStyle = 'rgba(255,250,200,0.6)'; g.fillRect(0, this.sw.y * s - oy, W, s * 0.4); } g.fillStyle = '#e8913a'; g.beginPath(); g.arc(this.cx * s, this.cy * s - oy, s * 0.35, 0, 7); g.fill(); }
}
// ---------- 展館 3D ----------
function buildExpoStage() {
  makeSharedTextures(); const st = { kind: 'expo', blocks: [], statics: [], glassMeshes: [], bushes: [] }, W = EXH.W, D = EXH.D, gm = new MeshBuilder();
  const cols = [['#e8dcf4', '#d4c4ea', '#b8a0dc'], ['#dff0ea', '#c8e4dc', '#90c8b8'], ['#f4dcd8', '#eac8c4', '#dc9a98']];
  EXH.halls.forEach(([z0, z1], h) => {
    const c = makeCanvas(1024, 1152), g = c.getContext('2d'), sx = 1024 / W, sy = 1152 / (z1 - z0); g.scale(sx, sy);
    for (let y = 0; y < z1 - z0; y++) for (let x = 0; x < W; x++) { g.fillStyle = cols[h][(x + y) % 2]; g.fillRect(x, y, 1.01, 1.01); } g.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 0; y < z1 - z0; y++) for (let x = 0; x < W; x++) g.fillRect(x + 0.05, y + 0.05, 0.9, 0.03);
    // 參觀動線
    g.strokeStyle = cols[h][2]; g.lineWidth = 1.7; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(6.5, z1 - z0); g.lineTo(6.5, 0); g.stroke(); g.globalAlpha = 1;
    if (h === 2) { g.fillStyle = '#4a9ac0'; g.beginPath(); g.ellipse(6.5, 7.3, 1.75, 1.45, 0, 0, 7); g.fill(); g.strokeStyle = '#fff4e8'; g.lineWidth = 0.2; g.stroke(); }
    gm.quad(c, [0, 0, z0], [W, 0, z0], [W, 0, z1], [0, 0, z1], [0, 1, 0]);
  }); const dark = paintFlat('#1c1830'); gm.quad(dark, [-40, -0.03, -40], [W + 40, -0.03, -40], [W + 40, -0.03, D + 40], [-40, -0.03, D + 40], [0, 1, 0]); st.ground = gm.build();
  const wall = (w, h, col, txt) => twCv(w, h, g => { const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, col); G.addColorStop(1, '#f8f4fa'); g.fillStyle = G; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(80,60,110,0.35)'; g.fillRect(0, h - 0.14, w, 0.14); if (txt) twText(g, txt, w / 2, h * 0.36, 0.62, '#ffffff', { st: '#6a4a9a' }); });
  const m = new MeshBuilder(), cap = { img: paintFlat('#efe8f4') }; const H = 2.4;
  m.quad(wall(W, H, '#c86a88', '花龍主題館'), [0, H, 0.5], [W, H, 0.5], [W, 0, 0.5], [0, 0, 0.5], [0, 0, 1]);
  const s1 = wall(D, H, '#a898d0'); m.quad(s1, [0.3, H, 0], [0.3, H, D], [0.3, 0, D], [0.3, 0, 0], [1, 0, 0]); m.quad(s1, [W - 0.3, H, D], [W - 0.3, H, 0], [W - 0.3, 0, 0], [W - 0.3, 0, D], [-1, 0, 0]);
  m.box(-0.2, H, 0, 0.3, H + 0.08, D, { top: cap, right: cap }); m.box(W - 0.3, H, 0, W + 0.2, H + 0.08, D, { top: cap, left: cap }); m.box(0, H, 0, W, H + 0.08, 0.5, { top: cap, front: cap });
  st.blocks.push({ id: 'walls', meshes: m.build(), box: [0, 0, 0, W, H, 0.5], fade: 1, noFade: true });
  for (const [z, name, col] of [[30, '蘭花館 → 旋轉花海', '#6ab8a4'], [15, '旋轉花海 → 花龍主題館', '#d07a90']]) for (const [a, b] of [[0.3, 5.35], [7.65, W - 0.3]]) { const q = new MeshBuilder(), t = { img: wall(b - a, 1.7, col, a < 1 ? name.split(' → ')[1] : null) }; q.box(a, 0, z - 0.2, b, 1.7, z + 0.2, { front: t, back: t, left: cap, right: cap, top: cap }); st.blocks.push({ id: 'd' + z + a, meshes: q.build(), box: [a, 0, z - 0.2, b, 1.7, z + 0.2], fade: 1 }); }
  // 展台（共用一個網格，畫的時候移動）
  st.ped = st.ped || {}; const pd = new MeshBuilder(), pw = paintFlat('#fbf8ff'), pt = paintFlat('#ffffff'); pd.cyl(pw, 0, 0, 0, 0.42, 0.42, 20, [0, 0, 1, 1], { img: pt }); pd.cyl(paintFlat('#d8c890'), 0, 0.42, 0, 0.46, 0.06, 20, [0, 0, 1, 1], { img: pt }); st.pedM = pd.build();
  // 轉盤
  const tb = makeCanvas(1024, 1024), g = tb.getContext('2d'); g.translate(512, 512); const pal = ['#ffb3cf', '#fff0b8', '#bfe8c8', '#cfd8ff']; for (let i = 0; i < 16; i++) { g.fillStyle = pal[i % 4]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 508, i / 16 * 6.283, (i + 1) / 16 * 6.283 + 0.01); g.fill(); } g.lineWidth = 16; g.strokeStyle = '#fffaf0'; for (const r of [500, 250, 60]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } const pr = rng(4); for (let i = 0; i < 260; i++) { const a = pr() * 6.283, r = 80 + pr() * 400; g.fillStyle = ['#ff6fa8', '#ffc63a', '#ffffff', '#9a7ae0'][i % 4]; g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r, 9, 5, a, 0, 7); g.fill(); } st.tabTex = tb;
  // 花車
  const cm = new MeshBuilder(), wd = { img: TEX.wood }; for (const [x, z] of EXH.cart) { cm.box(x - 0.55, 0.22, z - 0.34, x + 0.55, 0.55, z + 0.34, { front: wd, left: wd, right: wd, top: { img: paintFlat('#7a4a2a') } }); for (const dx of [-0.36, 0.36]) cm.cyl(TEX.lampHead, x + dx, 0, z + 0.3, 0.13, 0.24, 10); twAwning(cm, x - 0.62, x + 0.62, 1.5, z - 0.1, '#ff8fb4', '#fff6f8'); for (const dx of [-0.52, 0.48]) cm.box(x + dx, 0.5, z - 0.12, x + dx + 0.05, 1.5, z - 0.07, { front: wd, left: wd, right: wd }); } st.statics.push(...cm.build());
  return st;
}
Expo.prototype.render3D = function () {
  if (!R3.fontsOk) { R3.blank(); R3.ovBegin(); return; }
  const st = R3.stages.expo || (R3.stages.expo = buildExpoStage()), F = R3.newFrame(), sc = this.sc, c = sc.cat, t = this.t, S = this.sw, h = this.hall(this.cy);
  R3.pitch = 0.7; R3.cam.tzoom = 1; R3.follow(this.cx, this.cy - 0.6, R3.dt, !!sc.snapCam || !R3.cam.ready, { w: 5.3, zmin: 4.3, zmax: 39.7 }, { w: EXH.W }); sc.snapCam = false; R3.updateFades(st, this.cx, this.cy, 0.5);
  const L = [], B = F.beams || (F.beams = []);
  // 轉盤（地板貼圖跟著轉）
  { const m = new MeshBuilder(), [x, z] = EXH.tc, r = EXH.tr, a = this.ring; if (!st.tab) { m.quad(st.tabTex, [-r, 0, -r], [r, 0, -r], [r, 0, r], [-r, 0, r], [0, 1, 0]); st.tab = m.build()[0].mesh; st.tabSrc = st.tab.data.slice(); }
    const q = st.tab; for (let i = 0; i < q.data.length; i += 8) { const px = st.tabSrc[i], pz = st.tabSrc[i + 2]; q.data[i] = x + px * Math.cos(a) - pz * Math.sin(a); q.data[i + 1] = 0.02; q.data[i + 2] = z + px * Math.sin(a) + pz * Math.cos(a); } if (q.buf) GL3.gl.deleteBuffer(q.buf); q.gen = 0; F.lit.push({ mesh: q, img: st.tabTex, o: { alphaTest: 0.5 } }); }
  // 展台：共用網格，每格重新組一次位置
  const near = this.ex.filter(e => Math.abs(e.y - this.cy) < 13); const cp = Math.cos(R3.pitch);
  if (!st.pedD) { st.pedD = st.pedM.map(p => ({ img: p.img, src: p.mesh.data, mesh: GL3.mesh(new Array(p.mesh.data.length * 14).fill(0)) })); }
  for (const p of st.pedD) { let n = 0; for (const e of near.slice(0, 14)) { for (let i = 0; i < p.src.length; i += 8) { const o = n + i; for (let k = 0; k < 8; k++) p.mesh.data[o + k] = p.src[i + k]; p.mesh.data[o] += e.x; p.mesh.data[o + 2] += e.y; } n += p.src.length; } p.mesh.n = n / 8; if (p.mesh.buf) GL3.gl.deleteBuffer(p.mesh.buf); p.mesh.buf = null; p.mesh.gen = 0; }
  st.blocks = st.blocks.filter(b => b.id !== 'ped').concat([{ id: 'ped', meshes: st.pedD, box: [0, 0, 0, 0, 0, 0], fade: 1, noFade: true }]);
  for (const e of near) {
    if (e.full) { const crown = e.t === 'crown'; pushSprite(F.sprites, ART.pot({ t: crown ? 'ghostorchid' : e.t, avail: true }, { tanhuaState: () => 'tanhua' }), e.x * TS, e.y * TS + 1.5, { lift: 0.5 * cp, minLight: [0.5, 0.46, 0.5] }); if (crown) { glowQuad(F.glow, e.x, 1.2, e.y, 1.0, [1, 0.85, 0.35, 0.6]); for (let i = 0; i < 5; i++) { const a = t * 1.4 + i * 1.257; glowQuad(F.glow, e.x + Math.cos(a) * 0.6, 1.1 + Math.sin(a * 2) * 0.2, e.y + Math.sin(a) * 0.4, 0.1, [1, 0.95, 0.6, 0.9]); } } }
    else { const p = 0.5 + 0.5 * Math.sin(t * 4), hot = S.st !== 'calm' && this.hall(e.y) === S.h; ringVerts(F.decalAdd, e.x, e.y, 0.62 + p * 0.1, 0.09, hot ? [1, 0.85, 0.3, 0.9] : [0.5, 0.75, 1, 0.45]); }
    // 展台上的投射燈
    const al = e.full ? 0.1 : 0.05; B.push(e.x - 0.12, 3.4, e.y - 0.9, 1, 0.93, 0.8, al, 0, 0, e.x - 0.55, 0.45, e.y, 1, 0.93, 0.8, 0, 0, 0, e.x + 0.55, 0.45, e.y, 1, 0.93, 0.8, 0, 0, 0, e.x - 0.12, 3.4, e.y - 0.9, 1, 0.93, 0.8, al, 0, 0, e.x + 0.55, 0.45, e.y, 1, 0.93, 0.8, 0, 0, 0, e.x + 0.12, 3.4, e.y - 0.9, 1, 0.93, 0.8, al, 0, 0);
    groundQuad(F.decalGlow, e.x, e.y, 2.3, 1.9, 0, [1, 0.88, 0.7, 0.2], 0.03);
  }
  near.sort((a, b) => Math.hypot(a.x - this.cx, a.y - this.cy) - Math.hypot(b.x - this.cx, b.y - this.cy)).slice(0, 5).forEach(e => L.push({ x: e.x, y: 1.5, z: e.y + 0.3, r: 2.6, c: [0.62, 0.52, 0.42] }));
  // 花龍
  if (this.cy < 24) { const ks = ['peony', 'rose', 'sunflower', 'hydrangea', 'carnation']; for (let i = 17; i >= 0; i--) { const u = i / 17, a = t * 0.35 + i * 0.33, r = 1.35 + 0.4 * Math.sin(i * 0.6 + t), x = 6.5 + Math.cos(a) * r, z = 7.3 + Math.sin(a) * r * 0.75, y = 0.5 + (1 - u) * 2.0 + Math.sin(t * 1.4 + i * 0.5) * 0.16, a2 = ART.icon(ks[i % 5]), s = (i ? 2.7 - u * 1.3 : 4.2); pushSprite(F.sprites, Object.assign({}, a2, { w: a2.w * s, h: a2.h * s, lift: 0 }), x * TS, z * TS, { lift: y * cp, minLight: [0.6, 0.52, 0.55] }); if (!i) for (const d of [-0.13, 0.13]) glowQuad(F.glow, x + d, y + 0.95, z + 0.3, 0.11, [1, 0.95, 0.4, 1]); } L.push({ x: 6.5, y: 2, z: 8.4, r: 4.4, c: [0.8, 0.45, 0.55], pri: 1 }); }
  // 牆邊的植栽、地燈
  for (let z = Math.ceil(this.cy - 9); z < this.cy + 8; z++) { if (z < 1.5 || z > EXH.D - 1 || Math.abs(z - 30) < 1 || Math.abs(z - 15) < 1) continue; for (const [x, fl] of [[0.62, 0], [EXH.W - 0.62, 1]]) { if (z % 2) { const a = ART.bush((z >> 1) % 3); const q = pushSprite(F.sprites, Object.assign({}, a, { w: a.w * 0.8, h: a.h * 0.95, lift: a.lift }), x * TS, z * TS, { flip: !!fl }); if (q) q.sway = 0.03; } else { glowQuad(F.glow, x, 0.25, z, 0.5, h === 2 ? [1, 0.5, 0.6, 0.5] : h === 1 ? [0.5, 1, 0.8, 0.45] : [0.8, 0.6, 1, 0.5]); groundQuad(F.decalGlow, x + (fl ? -0.5 : 0.5), z, 1.8, 1.4, 0, h === 2 ? [1, 0.4, 0.5, 0.3] : h === 1 ? [0.3, 0.9, 0.7, 0.28] : [0.7, 0.45, 1, 0.3], 0.03); } } }
  // 保全
  for (const g of this.g) { if (Math.abs(g.y - this.cy) > 13) continue; const A = ART.human({ key: 'patrol', dir: g.dir, moving: g.moving, t }); pushSprite(F.sprites, A, g.x * TS, g.y * TS, { minLight: [0.36, 0.33, 0.4] }); if (g.lure <= 0) { const pts = [[g.x * TS, g.y * TS]]; for (let i = 0; i <= 10; i++) { const a = g.ang - 0.52 + 1.04 * i / 10; pts.push([(g.x + Math.cos(a) * 4.4) * TS, (g.y + Math.sin(a) * 4.4) * TS]); } coneVerts(F.decalCone, pts, g.s > 0.3 ? [1, 0.45, 0.3, 0.5] : [1, 0.9, 0.55, 0.4], [1, 0.9, 0.6, 0.6]); } }
  // 探照燈
  if (S.st === 'warn') { const H = EXH.halls[S.h], p = 0.5 + 0.5 * Math.sin(t * 14); F.decalAdd.push(...[[0.3, H[0] + 0.5], [0.3, H[0] + 0.95], [12.7, H[0] + 0.95], [0.3, H[0] + 0.5], [12.7, H[0] + 0.95], [12.7, H[0] + 0.5]].flatMap(([x, z]) => [x, 0.04, z, 1, 0.4, 0.3, 0.75 * p, 0, 0])); L.push({ x: 6.5, y: 2.5, z: H[0] + 2, r: 9, c: [0.7 * p, 0.15 * p, 0.15 * p], pri: 6 }); }
  if (S.st === 'go') { const y = S.y; for (const [w, a] of [[0.35, 0.85], [0.95, 0.3]]) for (const q of [[[0.3, y - w], [0.3, y + w], [12.7, y + w]], [[0.3, y - w], [12.7, y + w], [12.7, y - w]]]) for (const [x, z] of q) F.decalAdd.push(x, 0.045, z, 1, 0.96, 0.75, a, 0, 0); for (const x of [2.4, 6.5, 10.6]) { L.push({ x, y: 1.6, z: y, r: 4.2, c: [1.5, 1.4, 1.0], pri: 9 }); B.push(x - 0.3, 5, y - 2, 1, 0.97, 0.8, 0.4, 0, 0, x - 2.2, 0.05, y, 1, 0.97, 0.8, 0.1, 0, 0, x + 2.2, 0.05, y, 1, 0.97, 0.8, 0.1, 0, 0, x - 0.3, 5, y - 2, 1, 0.97, 0.8, 0.4, 0, 0, x + 2.2, 0.05, y, 1, 0.97, 0.8, 0.1, 0, 0, x + 0.3, 5, y - 2, 1, 0.97, 0.8, 0.4, 0, 0); } }
  // 花喵
  const oldBox = c.box; if (this.pose && this.pose.box) c.box = { t: 0 }; catSprites(F, c, { minLight: this.pose ? [0.85, 0.8, 0.8] : [0.5, 0.46, 0.52] }); c.box = oldBox;
  L.push({ x: this.cx, y: 1, z: this.cy + 0.4, r: 2.2, c: [0.35, 0.3, 0.38], pri: 5 }); { const [x, z] = [6.5, 43.5]; glowQuad(F.glow, x, 0.8, z, 0.8, [0.5, 1, 0.7, 0.4]); }
  const env = { clear: [0.06, 0.05, 0.12], amb: [0.1, 0.085, 0.16], sky: [0.03, 0.03, 0.05], sunDir: [0.5, 0.75, 0.42], sunCol: [0.17, 0.17, 0.32], toon: 0.2, shadow: 13, ao: 0.6, cloud: 0, rim: [0.8, 0.75, 1, 0.9], wet: 0.35, mist: [0.4, 0.3, 0.55, 0.14], points: R3.pickLights(L, NPL), spots: [] };
  R3.render(st, F, env, { bloom: 0.62, thresh: 0.76, tilt: [0.12, 0.93], vig: 0.5, grade: [1, 1, 1], sat: 1.15, film: 1, exp: 1.0 });
  const g = R3.ovBegin(); if (!g) return; const W = R3.W, H = R3.H;
  for (const p of this.pops) { const [x, y] = GL3.project(p.x, p.h, p.y); CM.text(g, clamp(x, 90, W - 90), y - p.t * 12, p.s, p.c, 14, Math.min(1, (2.2 - p.t) / 0.5)); }
  for (const q of this.g) if (q.s > 0.05 && Math.abs(q.y - this.cy) < 10) { const [x, y] = GL3.project(q.x, 2.3, q.y); g.lineWidth = 4; g.strokeStyle = 'rgba(20,16,40,0.7)'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.stroke(); g.strokeStyle = q.s > 0.6 ? '#ff6a4a' : '#ffd25a'; g.beginPath(); g.arc(x, y, 10, -1.57, -1.57 + q.s * 6.283); g.stroke(); }
  if (S.st === 'warn') CM.text(g, W / 2, H * 0.24, this.pose ? '不要動……' : '叮咚～巡館時間', '#ffb0a0', 24, 1); else if (S.st === 'calm' && S.t < 3.2) CM.text(g, W / 2, H * 0.24, '（廣播沙沙聲……）', '#c8c0e8', 14, 0.9);
  CM.text(g, W / 2, 118, `${EXH.halls[h][2]}　${'♥'.repeat(this.life)}${this.praise ? `　評價 +${this.praise * 15}%` : ''}`, '#f4e8ff', 14, 0.95);
};
(function () {
  const P = NightScene.prototype;
  const _u = P.update; P.update = function (dt) {
    if (!this.venueIn) { this.venueIn = true; const v = this.run.venue; this.run.venue = null; if (v === 'expo') { this.jhInited = this.jhShopInited = true; this.jh = this.jhShop = null; if (!this.mn) moonInit(this); this.zone = new Expo(this); this.mode = 'zone'; this.snapCam = true; UI.banner('花博夜館'); setTimeout(() => { if (G.scene === this) UI.toast('閉館了，只剩保全。廣播一響燈就會掃過來：在空展台上「裝雕塑」就沒事。偷走花的展台，也會變成空的', 6500); }, 1800); } }
    return _u.call(this, dt);
  };
  const _s = P.onSkill; P.onSkill = function (id) { if (this.mode === 'zone' && this.zone && this.zone.skill) { this.zone.skill(id); return; } return _s.call(this, id); };
  const _r = P.render3D; P.render3D = function () { if (this.zone && this.zone.id === 'expo' && this.mode === 'zone') { this.zone.render3D(); return; } return _r.call(this); };
})();
