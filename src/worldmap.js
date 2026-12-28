// ================= 統治全世界花店 =================
// 買下老店以後，小鎮上方多一顆地球：一個城市一個城市插旗，最後連月球都開分店。
// 全球分店每天一起入帳；昨晚偷得越多，全世界越想買「那隻貓挑的花」（每朵 +2%，最多 +60%）。
const CITIES = [
  { id: 'taipei', name: '台北', ll: [25, 121.5], cost: 1500000, w: 8, line: '電梯小姐每天在最高的那層樓擺一束花。「這是貓挑的喔。」' },
  { id: 'tokyo', name: '東京', ll: [36, 139.7], cost: 3000000, w: 9, line: '花道大師盯著花喵看了十分鐘，鞠躬說：「您才是老師。」' },
  { id: 'ams', name: '阿姆斯特丹', ll: [52.4, 4.9], cost: 6000000, w: 10, line: '鬱金香之國宣布投降，把最大的拍賣場改名「喵喵廳」。' },
  { id: 'paris', name: '巴黎', ll: [47, -1], cost: 10000000, w: 11, line: '時裝週整場都是花喵的花。壓軸走秀的，是花喵本人。' },
  { id: 'ny', name: '紐約', ll: [40.7, -74], cost: 18000000, w: 12, line: '時代廣場的大螢幕播了一整天：一隻虎斑貓在睡覺。' },
  { id: 'dubai', name: '杜拜', ll: [25, 55], cost: 30000000, w: 13, line: '沙漠裡蓋了全世界最大的室內花園，入口是貓門。' },
  { id: 'south', name: '南極', ll: [-72, 20], cost: 50000000, w: 12, line: '第一位客人是企鵝。牠用一條魚換了一朵玫瑰。花喵覺得很划算。' },
  { id: 'moon', name: '月球', ll: null, cost: 100000000, w: 10, line: '「這是貓的一小步……」花喵把太空人的旗子撥倒，插上了一朵花。' },
];
function worldOf(run) { const T = townOf(run); return T.w || (T.w = {}); }
function worldPct(run) { const T = townOf(run); return brN(run) * 2 + (T.own ? 5 : 0) + CITIES.reduce((a, c) => a + (worldOf(run)[c.id] ? c.w : 0), 0); }
function worldIncome(run) { const n = (townOf(run).lastN || 0); return Math.round(CITIES.reduce((a, c) => a + (worldOf(run)[c.id] ? c.cost * 0.1 : 0), 0) * (1 + Math.min(0.6, n * 0.02)) / 100) * 100; }
{
  const _g = townGoal; townGoal = function (run) { const g = _g(run); if (g) return g; const c = CITIES.find(c => !worldOf(run)[c.id]); return c ? { t: `征服${c.name}`, cost: c.cost, id: 'world' } : null; };
  const _n = Flow.nightDone; Flow.nightDone = function (res) { if (G.run.town) G.run.town.lastN = res.deposited.length; return _n.call(this, res); };
}
const LAND = [ // [經度, 緯度] 粗略輪廓
  [[-168, 66], [-140, 70], [-95, 72], [-80, 73], [-62, 58], [-55, 50], [-66, 44], [-75, 36], [-81, 26], [-90, 30], [-97, 26], [-96, 18], [-84, 10], [-78, 8], [-92, 15], [-106, 22], [-116, 32], [-124, 41], [-126, 50], [-150, 60]],
  [[-78, 8], [-62, 10], [-50, 0], [-35, -7], [-40, -22], [-56, -36], [-66, -46], [-70, -55], [-74, -48], [-71, -28], [-76, -14], [-81, -4]],
  [[-10, 36], [-9, 43], [0, 47], [-4, 49], [4, 52], [9, 56], [6, 62], [18, 70], [40, 67], [68, 72], [100, 77], [140, 73], [178, 68], [162, 58], [142, 54], [134, 44], [127, 38], [121, 32], [118, 24], [108, 20], [106, 10], [100, 4], [97, 16], [88, 22], [80, 9], [73, 20], [62, 25], [56, 26], [50, 30], [45, 13], [58, 20], [40, 36], [27, 37], [18, 41], [12, 44], [3, 43], [-2, 37]],
  [[-17, 15], [-10, 30], [-5, 36], [10, 37], [30, 31], [36, 22], [43, 11], [51, 11], [40, -4], [40, -18], [32, -28], [19, -35], [13, -18], [9, 2], [-5, 5]],
  [[114, -22], [122, -18], [131, -12], [142, -11], [153, -27], [147, -38], [130, -32], [116, -35]], [[-55, 60], [-22, 70], [-20, 80], [-55, 82], [-70, 77]], [[95, 5], [106, -6], [115, -8], [118, 5], [108, 2]], [[130, 32], [136, 35], [141, 41], [145, 44], [140, 35]], [[120, 22], [121.8, 25], [120.4, 24.4]], [[-6, 50], [1, 51], [-2, 58], [-6, 57]], [[44, -25], [50, -15], [47, -25]], [[118, 6], [126, 7], [122, 18], [119, 14]], [[167, -46], [178, -38], [173, -42]],
];
class WorldScene {
  constructor(town) { this.kind = 'world'; this.town = town; this.run = town.run; this.t = 0; this.fx = new FX(); this.cat = { x: 0, y: 0 }; this.works = []; this.sel = null; this.lon = 121; this.lat = 20; this.pop = null; this.zoom = 0; }
  update(dt) { this.t += dt; if (!this.uiOn) { this.uiOn = 1; this.ui(); } }
  ui() { worldUI.draw(this); } onAction() { }
  buy(c) {
    const run = this.run, W = worldOf(run); if (run.money < c.cost || W[c.id]) { SFX.play('nope'); return; } run.money -= c.cost; W[c.id] = 1; if (R3.stages.world) R3.stages.world.dirty = true; if(!saveEvening(run,()=>this.ui()))return; vibrate([40, 30, 80]);
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => SFX.tone(f, 0.4, { delay: i * 0.1, vol: 0.12, type: 'triangle' })); for (let i = 0; i < (c.id === 'moon' ? 40 : 9); i++) this.works.push({ t: -i * 0.3, x: rnd(0.1, 0.9), y: rnd(0.1, 0.5), c: pick(['#ff8ab8', '#ffd45a', '#7fe0ff', '#b8ff9a', '#ffffff']), n: 30, r: rnd(60, 120), snd: false });
    UI.banner(c.id === 'moon' ? '全宇宙第一花店！' : `${c.name}　攻下！`); this.ui(); setTimeout(() => { if (G.scene === this) UI.modal(`<p class="eyebrow">花店統治率 ${worldPct(run)}%</p><h2>${c.name}分店開幕</h2><p class="lead">${c.line}</p>${c.id === 'moon' ? '<p class="lead">從一條小巷子，到全世界、到月亮上。每一束花，都是那隻虎斑貓挑的。</p><p class="lead">美玲抬頭看月亮：「花喵……我們當初不是只想繳房租嗎？」</p>' : ''}`, [{ label: c.id === 'moon' ? '喵。' : '下一個！', primary: true }], { pause: true, cls: 'small' }); }, c.id === 'moon' ? 6000 : 1700);
  }
  back() { worldUI.hide(); if (this.town && this.town.al) { const s = this.town; UI.fade(() => alStreet(this.run, s.n, s.town, s.here)); return; } UI.fade(() => { const s = this.town; setScene(s, 'none'); s.sel = null; s.ui(); }); }
}
const worldUI = {
  el: null, hide() { if (this.el) this.el.hidden = true; },
  draw(S) {
    if (!this.el) { this.el = document.createElement('div'); this.el.id = 'world'; document.getElementById('btn-act').closest('#safe').appendChild(this.el); }
    const el = this.el, run = S.run, W = worldOf(run), f = n => Math.round(n).toLocaleString('en-US'); el.hidden = G.scene !== S; const pct = worldPct(run), c = CITIES.find(x => x.id === S.sel), nx = CITIES.find(x => !W[x.id]);
    el.innerHTML = `<div class="tw-top"><div class="tw-goal"><span>花店統治率　<b class="px">${pct}%</b></span><div class="tw-bar"><i style="width:${pct}%"></i></div><small class="px">現金 ${f(run.money)}</small></div><div class="tw-side"><small>全球每天</small><small class="px">+${f(worldIncome(run))}</small></div></div>`
      + CITIES.map(x => `<button type="button" class="tw-pin ${W[x.id] ? 'own' : ''} ${fsCan(run, x) ? 'can' : ''} ${S.sel === x.id ? 'on' : ''}" data-c="${x.id}">${x.name}${tpPin(run, x.id)}</button>`).join('')
      + `<div class="tw-card">${c ? `<div class="tw-h"><b>${c.name}</b><button type="button" class="tw-x" data-x="1" aria-label="關閉">✕</button></div>${FSH[c.id] ? fsCard(run, c.id) : `<p>${W[c.id] ? c.line : `每天會多賺 ${money(c.cost * 0.1)}`}</p>${typeof tpCard === 'function' ? tpCard(run, c.id) : ''}${W[c.id] ? '' : !townOf(run).own ? '<p class="tw-dim">買下老店以後，就可以在這裡開分店。</p>' : `<button type="button" class="tw-buy" data-buy="1" ${run.money >= c.cost ? '' : 'disabled'}>${run.money >= c.cost ? `攻下${c.name}　${money(c.cost)}` : `還差 ${money(c.cost - run.money)}`}</button>`}`}` : `<div class="tw-h"><b>${nx ? `下一個目標：${nx.name}` : '全世界都是美玲花坊'}</b></div><p class="tw-dim">昨晚偷的花越多，全世界賣得越好（每朵 +2%）。</p><button type="button" class="tw-buy alt" data-back="1">${S.town && S.town.kind === 'town' && S.town.al ? '回花街' : '回小鎮'}</button>`}</div>`;
    const on = (q, fn) => el.querySelectorAll(q).forEach(b => { b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => { SFX.init(); SFX.resume(); SFX.play('ui'); fn(b); }); });
    on('.tw-pin', b => { S.sel = S.sel === b.dataset.c ? null : b.dataset.c; S.ui(); }); on('[data-x]', () => { S.sel = null; S.ui(); }); on('[data-buy]', () => S.buy(c)); on('[data-trip]', () => S.trip(c.id)); on('[data-shop]', () => S.trip(c.id, false, true)); on('[data-back]', () => S.back());
  },
};
{ const _h = UI.hud; UI.hud = function (m) { worldUI.hide(); return _h.call(this, m); }; }
function globeTex(run) {
  const c = makeCanvas(2048, 1024), g = c.getContext('2d'), X = l => (l + 180) / 360 * 2048, Y = l => (90 - l) / 180 * 1024; const s = g.createLinearGradient(0, 0, 0, 1024); s.addColorStop(0, '#8fd0f0'); s.addColorStop(0.5, '#3a8ad8'); s.addColorStop(1, '#8fd0f0'); g.fillStyle = s; g.fillRect(0, 0, 2048, 1024);
  const shape = p => { g.beginPath(); p.forEach(([a, b], i) => { const [q, r] = p[(i + 1) % p.length]; const mx = X((a + q) / 2), my = Y((b + r) / 2); i ? g.quadraticCurveTo(X(a), Y(b), mx, my) : g.moveTo(mx, my); }); const [a, b] = p[0], [q, r] = p[1]; g.quadraticCurveTo(X(a), Y(b), X((a + q) / 2), Y((b + r) / 2)); g.closePath(); };
  for (const p of LAND) { shape(p); g.lineWidth = 16; g.lineJoin = 'round'; g.strokeStyle = 'rgba(220,250,255,0.5)'; g.stroke(); g.fillStyle = '#7ac05a'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#2a5a3a'; g.stroke(); }
  g.fillStyle = '#f4faff'; g.fillRect(0, Y(-70), 2048, 400); g.fillRect(0, 0, 2048, Y(80)); const R = rng(5), W = worldOf(run);
  for (const q of CITIES) if (W[q.id] && q.ll) { const k = 230; for (let i = 0; i < k; i++) { const a = R() * 6.283, d = Math.pow(R(), 0.7) * 235, x = X(q.ll[1]) + Math.cos(a) * d, y = Y(q.ll[0]) + Math.sin(a) * d * 0.75, r = 5 + R() * 8, col = ['#ff7ab0', '#ffb0d0', '#ffd45a', '#ffffff', '#c890f0'][i % 5]; for (let j = 0; j < 5; j++) { g.fillStyle = col; g.beginPath(); g.arc(((x + Math.cos(j * 1.257) * r * 0.6) + 2048) % 2048, y + Math.sin(j * 1.257) * r * 0.6, r * 0.5, 0, 7); g.fill(); } g.fillStyle = '#ffe27a'; g.beginPath(); g.arc((x + 2048) % 2048, y, r * 0.3, 0, 7); g.fill(); } }
  return c;
}
function sphereMesh(n = 40, m = 24) { const v = [], P = (i, j) => { const a = (i / n) * 2 * Math.PI - Math.PI, b = Math.PI / 2 - j / m * Math.PI; return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a), i / n, j / m]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (const [p, q] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const [x, y, z, u, w] = P(i + p, j + q); v.push(x, y, z, x, y, z, u, w); } return new Float32Array(v); }
function spinMesh(o, src, r, lon, lat, cx, cy, cz) { const a = -lon * Math.PI / 180, b = lat * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), d = o.data; for (let i = 0; i < src.length; i += 8) { const x = src[i] * ca + src[i + 2] * sa, z0 = -src[i] * sa + src[i + 2] * ca, y = src[i + 1] * cb - z0 * sb, z = src[i + 1] * sb + z0 * cb; d[i] = cx + x * r; d[i + 1] = cy + y * r; d[i + 2] = cz + z * r; d[i + 3] = x; d[i + 4] = y; d[i + 5] = z; d[i + 6] = src[i + 6]; d[i + 7] = src[i + 7]; } meshDirty(o); }
WorldScene.prototype.render3D = function () {
  if (!R3.fontsOk) { R3.blank(); R3.ovBegin(); return; }
  makeSharedTextures(); const run = this.run, st = R3.stages.world || (R3.stages.world = { ground: [], blocks: [], statics: [], bushes: [], src: sphereMesh(), dirty: true });
  if (st.dirty || st.run !== run) { st.dirty = false; st.run = run; st.tex = globeTex(run); st.g = GL3.mesh(st.src); st.g.data = st.src.slice(); st.m = GL3.mesh(st.src); st.m.data = st.src.slice(); const mc = makeCanvas(256, 128), g = mc.getContext('2d'), R = rng(3); g.fillStyle = '#f2ead0'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(150,140,120,${0.15 + R() * 0.25})`; g.beginPath(); g.arc(R() * 256, R() * 128, 2 + R() * 9, 0, 7); g.fill(); } if (worldOf(run).moon) for (let i = 0; i < 90; i++) { g.fillStyle = ['#ff7ab0', '#ffd45a', '#ffffff'][i % 3]; g.beginPath(); g.arc(R() * 256, R() * 128, 3, 0, 7); g.fill(); } st.mt = mc; }
  const F = R3.newFrame(), c = CITIES.find(x => x.id === this.sel), t = this.t, dt = R3.dt, fly = this.flyAt ? this.flyAt() : null; if (fly) { const k = Math.min(1, dt * (this.fly.t < 0.1 ? 60 : 9)); this.lon += (((fly.ll[1] - this.lon + 540) % 360) - 180) * k; this.lat += (clamp(fly.ll[0], -60, 60) * 0.72 - this.lat) * k; } else if (c && c.ll) { let d = ((c.ll[1] - this.lon + 540) % 360) - 180; this.lon += d * Math.min(1, dt * 4); this.lat += (clamp(c.ll[0], -50, 50) * 0.7 - this.lat) * Math.min(1, dt * 4); } else { this.lon -= dt * 7; this.lat += (14 - this.lat) * Math.min(1, dt); }
  const asp = GL3.cssW / GL3.cssH, dist0 = 8.4 / (Math.tan(R3.fov / 2) * Math.min(asp, 0.9)) * 0.5; { const q = fly ? smooth(clamp(this.fly.back ? 1 - fly.u * 1.2 : this.fly.t / 0.9, 0, 1)) : 0, e = fly && !this.fly.back ? smooth(clamp((fly.u - 0.8) / 0.2, 0, 1)) : 0; this.zk = (this.zk || 0) + (q - (this.zk || 0)) * Math.min(1, dt * 5); R3.pitch = 0.12; GL3.camera(asp > 1.2 ? 2.1 * (1 - this.zk) : 0, lerp(asp > 1.2 ? -0.35 : -1.1, 0.55, this.zk), 0, dist0 * (1 - 0.44 * this.zk - 0.12 * e), 0.12, R3.fov); }
  const mp = [2.35, 3.55, -1.2]; spinMesh(st.g, st.src, 2.7, this.lon, this.lat, 0, 0, 0); spinMesh(st.m, st.src, 0.62, t * 9, 10, ...mp); F.lit.push({ mesh: st.g, img: st.tex, o: { alphaTest: 0 } }, { mesh: st.m, img: st.mt, o: { alphaTest: 0, minLight: [0.4, 0.4, 0.42] } });
  for (let i = 0; i < 120; i++) { const s = i * 91.17, x = (Math.sin(s) * 43758.5 % 1) * 12, y = (Math.sin(s * 1.7) * 23421.6 % 1) * 13, tw = 0.45 + 0.4 * Math.sin(t * 2 + i); glowQuad(F.glow, x, y, -6, 0.05 + (i % 4) * 0.02, [0.9, 0.92, 1, tw]); }
  F.soft.length = 0; glowQuad(F.decalGlow, 0, 0, -3, 4.3, [0.35, 0.6, 1, 0.55]); glowQuad(F.glow, mp[0], mp[1], mp[2] - 0.7, 1.3, [1, 0.95, 0.75, 0.4]);
  const pos = q => { if (!q.ll) return [mp[0], mp[1] + 0.62, mp[2] + 0.3, true]; const la = q.ll[0] * Math.PI / 180, lo = (q.ll[1] - this.lon) * Math.PI / 180, b = this.lat * Math.PI / 180, x = Math.cos(la) * Math.sin(lo), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo), y = y0 * Math.cos(b) - z0 * Math.sin(b), z = y0 * Math.sin(b) + z0 * Math.cos(b); return [x * 2.78, y * 2.78, z * 2.78, z > 0.12]; };
  if (fly) {   // 紙箱飛機：後面拖著一條小花瓣
    const f = this.fly, P = pos({ ll: fly.ll }), n = Math.hypot(P[0], P[1], P[2]) || 1, r = (2.78 + fly.h) / n, X = P[0] * r, Y = P[1] * r + Math.sin(t * 3) * 0.02, Z = P[2] * r, Q = pos({ ll: fly.p2 }), left = Q[0] < P[0] - 0.0005, c1 = f.cat, B = tpBoxImg(), sc = 1.0; c1.x = X * TS; c1.y = (Z + 0.02) * TS; c1.h = Y - 0.1; c1.top = true; c1.moving = false; c1.play = { n: 'sit', o: { cam: 0.35, eo: 1.1, smile: 0.7, el: 0.35, er: 0.35, np: 1.05 }, psi: left ? Math.PI - 0.35 : 0.35, k: 2 }; catSprites(F, c1, { minLight: [0.7, 0.66, 0.64] }); F.decal.length = 0; pushSprite(F.sprites, Object.assign({}, B, { w: B.w * sc, h: B.h * sc }), X * TS, (Z + 0.14) * TS, { lift: Y - 0.3, minLight: [0.72, 0.68, 0.64] });
    const T = this.trail || (this.trail = []); if (!T.length || Math.hypot(((T[0][1] - fly.ll[1] + 540) % 360) - 180, T[0][0] - fly.ll[0]) > 0.9) T.unshift([fly.ll[0], fly.ll[1], fly.h, t]); if (T.length > 90) T.length = 90; T.forEach((q, i) => { const p = pos({ ll: q }), l = (2.78 + q[2]) / 2.78; if (p[3] && i > 1) glowQuad(F.soft, p[0] * l, p[1] * l - 0.18, p[2] * l, 0.03 + 0.012 * Math.sin(i * 2.1), [1, 0.78 + (i % 3) * 0.07, 0.86, 0.9 * (1 - i / 90)]); }); const tp = pos({ ll: f.to }); if (tp[3]) { const w = 0.5 + 0.5 * Math.sin(t * 6); glowQuad(F.glow, tp[0], tp[1], tp[2] + 0.1, 0.24 + w * 0.12, [1, 0.8, 0.5, 0.9]); }
  } else if (this.trail) this.trail = null;
  const PP = CITIES.map(q => [q, pos(q)]); for (const [q, p] of PP) if (p[3] && worldOf(run)[q.id]) { glowQuad(F.glow, p[0], p[1], p[2] + 0.1, 0.4, [1, 0.7, 0.85, 0.8]); }
  const own = PP.filter(([q]) => worldOf(run)[q.id] && q.ll); for (let i = 1; i < own.length; i++) { const a = own[i - 1][1], b = own[i][1]; for (let k = 0; k <= 26; k++) { const u = k / 26, l = 1 + 0.28 * Math.sin(u * Math.PI), v = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], n = Math.hypot(...v) || 1, m = 2.8 * l / n; if (v[2] * m < 0.2) continue; const hot = Math.abs(((t * 0.35) % 1) - u) < 0.05; glowQuad(F.glow, v[0] * m, v[1] * m, v[2] * m, hot ? 0.16 : 0.055, [1, 0.8, 0.9, hot ? 1 : 0.55]); } }
  this.rtArcs(F, pos, t);
  const env = { clear: [0.035, 0.03, 0.09], amb: [0.3, 0.3, 0.42], sky: [0.06, 0.06, 0.1], sunDir: [0.5, 0.45, 0.74], sunCol: [0.95, 0.88, 0.75], toon: 0, points: [], spots: [] };
  R3.render(st, F, env, { bloom: 0.55, thresh: 0.85, tilt: [-0.3, 1.4], vig: 0.35, grade: [1, 1, 1], sat: 1.15, film: 1, exp: 1.0 });
  const g = R3.ovBegin(); if (!g) return; fireworks2D(this, g, R3.W, R3.H);
  if (worldUI.el && !worldUI.el.hidden && !worldUI.el.classList.contains('index86')) {
    const rect=worldUI.el.getBoundingClientRect();
    for (const [q, p] of PP) { const b = worldUI.el.querySelector(`[data-c="${q.id}"]`); if (!b) continue; const [sx, sy] = GL3.project(p[0], p[1] + 0.12, p[2]); b.style.transform = `translate(${(sx-rect.left).toFixed(1)}px, ${(sy-rect.top).toFixed(1)}px) translate(-50%, -100%)`; b.style.opacity = p[3] ? 1 : 0; b.style.pointerEvents = p[3] ? 'auto' : 'none'; b.tabIndex=p[3]?0:-1; }
  }
};
WorldScene.prototype.render = function (ctx) { Atlas86.paint(this,ctx); };
