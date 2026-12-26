// ================= 貓咪花路 =================
// 每天只決定一件事：今天，哪裡的花送去哪裡。
//   ・每間海外分店每天會想要「別的城市」的花（荷蘭的鬱金香送去東京，賣得特別好）
//   ・選一家，花喵抱著花鑽進紙箱，從地球上飛過去；路上會突然遇到海鷗、打雷、鯨魚……
//   ・到了那邊，客人一擁而上，用貓掌一把一把丟給他們
//   ・同一條路送越多次，花路越粗，兩邊的店每天都多賺。不送也不會少賺
const RT_HOME = ['tulip', 'hibiscus', 'camellia', 'sunflower', 'plumeria', 'hydrangea'];
const RT_ND = [1, 3, 6];
const rtOf = run => run.rt || (run.rt = { d: '', n: 0, lv: {}, le: '' });
const rtDay = run => 'n' + (run.nightIdx || run.night || 0);
const rtShops = run => TRIPS.filter(k => fsHas(run, k));
const rtName = id => (id === 'taipei' ? '台灣' : FSH[id].city);
const rtLL = id => (id === 'taipei' ? TP_TW : CITIES.find(c => c.id === id).ll);
const rtKey = (a, b) => [a, b].sort().join('>');
const rtLv = (run, k) => { const n = rtOf(run).lv[k] || 0; return n >= RT_ND[2] ? 3 : n >= RT_ND[1] ? 2 : n >= RT_ND[0] ? 1 : 0; };
const rtFree = run => rtShops(run).length > 0 && rtOf(run).d !== rtDay(run);
const rtMul = (run, id) => { let x = 0; for (const k in rtOf(run).lv) if (k.split('>').includes(id)) x += rtLv(run, k); return 1 + 0.04 * x; };
// 每條花路讓兩頭的店多賺一點
{
  const f0 = fsDay; fsDay = function (run, id, lv) { const v = f0(run, id, lv); return v ? Math.round(v * rtMul(run, id) / 100) * 100 : 0; };
  const s0 = fsSave; fsSave = function (run) { s0(run); try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (d && d.run) { d.run.rt = run.rt; d.run.stats = run.stats; localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } } catch (e) { } };
}
// 今天誰想要什麼：最多三家，同一天看到的都一樣
function rtWants(run) {
  const S = rtShops(run), day = run.nightIdx || run.night || 0, R = rng(day * 97 + 13), L = []; if (!S.length) return L; for (let i = 0; i < 5; i++) R();
  const D = S.slice(); for (let i = D.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [D[i], D[j]] = [D[j], D[i]]; }
  const hot = [3, 2, 1]; for (const to of D.slice(0, 3)) { const src = ['taipei', ...S].filter(k => k !== to && !L.some(w => w.from === k)), from = src[Math.floor(R() * src.length)] || 'taipei', P = from === 'taipei' ? RT_HOME : FSH[from].F, h = hot.splice(Math.floor(R() * hot.length), 1)[0]; L.push({ to, from, fl: P[Math.floor(R() * P.length)], hot: h, seed: Math.floor(R() * 1e6) }); } return L.sort((a, b) => b.hot - a.hot);
}
const rtPay = (run, w) => Math.max(500, Math.round(fsDay(run, w.to) * [0, 0.5, 0.7, 0.95][w.hot] * tdMul(run, w.fl) / 100) * 100);
const RT_WHY = { tokyo: ['花道課今天要用', '有人要求婚', '櫻花謝了，大家想看花'], paris: ['今晚有舞會', '畫家缺模特兒', '咖啡店全部要換新'], ams: ['全城都是鬱金香，看膩了', '船屋要辦婚禮', '風車想戴花'], ny: ['百老匯首演', '頂樓派對', '地鐵站要變花園'], dubai: ['沙漠裡好久沒下雨了', '駱駝選美', '高塔開幕'] };
const rtWhy = w => RT_WHY[w.to][w.seed % 3];
// ---------- 世界地圖上：三張寄貨單，選一張 ----------
const rtIcon = k => { const id = 'rtic' + k; if (!TEX[id]) { const s = ctSprig(k), c = makeCanvas(96, 96), g = c.getContext('2d'), K = Math.min(92 / s.height, 92 / s.width); g.drawImage(s, 48 - s.width * K / 2, 48 - s.height * K / 2, s.width * K, s.height * K); TEX[id] = { url: c.toDataURL() }; } return TEX[id].url; };
const rtFlName = k => (FLOWERS[k] ? FLOWERS[k].name : '鬱金香');
function rtCard(run) {
  const L = rtWants(run); return `<div class="rt-h"><b>今天的花，送去哪？</b><small>選一家</small></div><div class="rt-list">${L.map((w, i) => { const k = rtKey(w.from, w.to), lv = rtLv(run, k); return `<button type="button" class="rt-t rt-${w.to}" data-rt="${i}"><img src="${rtIcon(w.fl)}" alt=""><span><b>${rtName(w.to)}</b><small>${rtWhy(w)}</small><small class="rt-f">要${rtName(w.from)}的${rtFlName(w.fl)}${tdOf(run).now === w.fl ? '<i class="rt-lv td-now">正流行</i>' : ''}${lv ? `<i class="rt-lv">花路 ${lv}</i>` : ''}</small></span><em class="px">+${rtPay(run, w).toLocaleString('en-US')}</em>${w.hot === 3 ? '<i class="rt-hot">搶手</i>' : ''}</button>`; }).join('')}</div>`;
}
{
  const u0 = worldUI.draw; worldUI.draw = function (S) {
    u0.call(this, S); const el = this.el, run = S.run; if (!el || el.hidden || !rtShops(run).length) return; const card = el.querySelector('.tw-card'), go = rtFree(run), L = rtWants(run); if (!card) return;
    if (go) for (const w of L) { const p = el.querySelector(`.tw-pin[data-c="${w.to}"]`); if (p) p.insertAdjacentHTML('beforeend', `<u class="rt-p"><img src="${rtIcon(w.fl)}" alt=""></u>`); }
    if (!S.sel && go) { const back = card.querySelector('[data-back]'); card.innerHTML = rtCard(run); card.classList.add('rt-card'); if (back) { back.className = 'rt-back'; back.textContent = '今天先不送'; card.appendChild(back); } }
    else if (!S.sel && rtOf(run).to) { const h = card.querySelector('.tw-dim'); if (h) h.innerHTML = `今天的花已經送到${rtName(rtOf(run).to)}了。明天又有新的寄貨單。`; }
    else if (go) { const i = L.findIndex(w => w.to === S.sel); if (i >= 0) { const w = L[i], b = card.querySelector('[data-shop]'); if (b) b.insertAdjacentHTML('beforebegin', `<button type="button" class="tw-buy rt-one" data-rt="${i}"><img src="${rtIcon(w.fl)}" alt="">送${rtName(w.from)}的${rtFlName(w.fl)}過去　+${rtPay(run, w).toLocaleString('en-US')}</button>`), b.classList.add('alt'); } }
    el.querySelectorAll('[data-rt]').forEach(b => { b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => { SFX.init(); SFX.resume(); SFX.play('ui'); S.send(L[+b.dataset.rt]); }); });
  };
  // 從有花的城市，飛去想要花的城市：先看地球，再進到雲裡
  WorldScene.prototype.send = function (w) { if (this.fly || !w) return; this.trip(w.to, false, true); const f = this.fly; if (!f) return; f.from = rtLL(w.from); f.to = rtLL(w.to); f.d = 2.7; f.route = w; };
  // 走過的花路：一整條小花瓣，等級高的還有小紙箱在上面跑
  const f0 = WorldScene.prototype.rtArcs = function (F, pos, t) {
    const run = this.run, A = rtOf(run).lv, C = [[1, 0.62, 0.8], [1, 0.86, 0.45], [0.75, 0.72, 1], [0.6, 0.95, 0.85], [1, 0.7, 0.55]]; let i = 0; for (const k in A) {
      const lv = rtLv(run, k); if (!lv) continue; const [a, b] = k.split('>').map(rtLL), c = C[i % 5], N = 34, P = u => { const p = rtArc(a, b, u), q = pos({ ll: p }), l = 1 + (0.05 + 0.035 * lv + 0.012 * (i % 3)) * Math.sin(u * Math.PI) * 2.2; return [q[0] * l, q[1] * l, q[2] * l]; }; for (let j = 0; j <= N; j++) { const u = j / N, p = P(u); if (p[2] < 0.25) continue; const w = 0.5 + 0.5 * Math.sin(j * 1.7 - t * 3); glowQuad(F.soft, p[0], p[1], p[2], 0.022 + 0.012 * lv + w * 0.012, [c[0], c[1], c[2], 0.95]); if (lv > 1 && j % 3 === 0) glowQuad(F.glow, p[0], p[1], p[2], 0.07 + 0.03 * lv, [c[0], c[1], c[2], 0.35]); }
      if (lv > 1 && !this.fly) { const B = tpBoxImg(), s = 0.3; for (let q = 0; q < lv - 1; q++) { const u = ((t * 0.09 + i * 0.31 + q * 0.5) % 1), p = P(q ? 1 - u : u); if (p[2] > 0.4) pushSprite(F.sprites, Object.assign({}, B, { w: B.w * s, h: B.h * s }), p[0] * TS, (p[2] + 0.05) * TS, { lift: p[1] - 0.06 + Math.sin(t * 9 + q) * 0.012, minLight: [0.8, 0.76, 0.72] }); } } i++;
    }
  }; void f0;
}
function rtArc([la, lo], [lb, lp], u) { const V = (x, y) => { const a = x * Math.PI / 180, b = y * Math.PI / 180; return [Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)]; }, A = V(la, lo), B = V(lb, lp), d = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)) || 0.001, s = Math.sin(d), p = Math.sin((1 - u) * d) / s, q = Math.sin(u * d) / s, v = [0, 1, 2].map(i => A[i] * p + B[i] * q); return [Math.asin(clamp(v[1], -1, 1)) * 180 / Math.PI, Math.atan2(v[2], v[0]) * 180 / Math.PI]; }

// ---------- 有翅膀的紙箱（貓真的坐在裡面）----------
const RT_BW = 1.36, RT_BH = 0.56, RT_BD = 0.98;
function rtBoxGeo() {
  if (TEX.rtbox) return TEX.rtbox; const m = new MeshBuilder(), W = RT_BW / 2, H = RT_BH, D = RT_BD / 2, e = 0.05, side = (w, s) => hmCv(w, H, (g, a, b) => { g.fillStyle = '#d8a868'; g.fillRect(0, 0, a, b); g.fillStyle = 'rgba(120,72,30,0.12)'; for (let i = 0; i < 26; i++) g.fillRect(i * a / 26, 0, a / 60, b); g.fillStyle = 'rgba(246,232,196,0.85)'; g.fillRect(0, b * 0.02, a, 0.05); if (s) { g.save(); g.translate(a * 0.5, b * 0.56); g.rotate(-0.05); g.strokeStyle = g.fillStyle = '#c83a3a'; g.lineWidth = 0.026; g.strokeRect(-0.34, -0.17, 0.68, 0.34); g.font = `900 0.26px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('易碎', 0, 0.012); g.restore(); g.fillStyle = 'rgba(90,60,40,0.75)'; for (const [x, y, r] of [[0.2, 0.42, 0.045], [0.14, 0.35, 0.02], [0.18, 0.33, 0.02], [0.225, 0.335, 0.02], [0.262, 0.36, 0.02]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } } }, 260), F1 = side(RT_BW, 1), S1 = side(RT_BD, 0), f = c => ({ img: paintFlat(c) }), I = '#a87a44', T = '#e8c890', w = (a, b, c, d, q, h, o) => m.box(a, b, c, d, q, h, Object.assign({ top: f(T), left: f(I), right: f(I), front: f(I), back: f(I) }, o));
  w(-W, 0, -D, W, e, D, { top: f('#8a6236') }); w(-W, 0, D - e, W, H, D, { front: { img: F1 }, back: f(I) }); w(-W, 0, -D, W, H, -D + e, { back: { img: F1 } }); w(-W, 0, -D + e, -W + e, H, D - e, { left: { img: S1 } }); w(W - e, 0, -D + e, W, H, D - e, { right: { img: S1 } });
  // 四片打開的蓋子
  const q = (a, b, c, d, n) => { m.quad(paintFlat('#e2b67c'), a, b, c, d, n); m.quad(paintFlat('#c4935a'), b, a, d, c, n.map(v => -v)); }; q([-W, H, D], [W, H, D], [W * 0.94, H - 0.2, D + 0.3], [-W * 0.94, H - 0.2, D + 0.3], [0, 0.8, 0.6]); q([W, H, -D], [-W, H, -D], [-W * 0.94, H + 0.16, -D - 0.32], [W * 0.94, H + 0.16, -D - 0.32], [0, 0.8, -0.6]); q([W, H, D], [W, H, -D], [W + 0.3, H - 0.04, -D * 0.92], [W + 0.3, H - 0.04, D * 0.92], [0.4, 0.9, 0]); q([-W, H, -D], [-W, H, D], [-W - 0.3, H + 0.06, D * 0.92], [-W - 0.3, H + 0.06, -D * 0.92], [-0.4, 0.9, 0]);
  return (TEX.rtbox = m.build());
}
// 把模型繞 z 軸轉一點（紙箱往上、往下飛的時候）
function rtTilt(id, L, a) { const i = Math.round(a * 20), key = 'rtt|' + id + '|' + i; let o = MDL.cache.get(key); if (o) return o; const q = i / 20, c = Math.cos(q), s = Math.sin(q); o = L.map(({ mesh, img }) => { const V = mesh.data, d = new Float32Array(V); for (let p = 0; p < d.length; p += 8) { d[p] = V[p] * c - V[p + 1] * s; d[p + 1] = V[p] * s + V[p + 1] * c; d[p + 3] = V[p + 3] * c - V[p + 4] * s; d[p + 4] = V[p + 3] * s + V[p + 4] * c; } return { mesh: GL3.mesh(d), img }; }); MDL.cache.set(key, o); return o; }
// 一片會拍的翅膀：side 1 靠鏡頭、-1 另一邊
function rtWing(a, side, s, rz = 0) {
  const i = Math.round(a * 14), z9 = Math.round(rz * 12), key = 'rtw|' + i + '|' + side + '|' + s + '|' + z9; let m = MDL.cache.get(key); if (m) return m; const V = MDL.verts('rwing', 0, 0, 0, PROP_S.rwing * s, 0), o = new Float32Array(V.length), q = i / 14, c = Math.cos(q), n = Math.sin(q), c2 = Math.cos(z9 / 12), n2 = Math.sin(z9 / 12); for (let t = 0; t < V.length; t += 24) for (let k = 0; k < 3; k++) { const p = t + k * 8, r = side < 0 ? t + [0, 2, 1][k] * 8 : p, R = (x, y, z) => { const Y = y * c + z * n, Z = -y * n + z * c; return [x * c2 - Y * n2, x * n2 + Y * c2, Z * side]; }, A = R(V[p], V[p + 1], V[p + 2]), B = R(V[p + 3], V[p + 4], V[p + 5]); o.set([...A, ...B, V[p + 6], V[p + 7]], r); } m = GL3.mesh(o); MDL.cache.set(key, m); return m;
}
// 紙箱：(x, y) 是箱底中心；fl 飛得多用力（0 停著）；k 裡面有幾枝花
function rtBox(F, x, y, z, a, t, o = {}) {
  const s = o.s || 1, c = Math.cos(a), n = Math.sin(a), ml = o.ml || [0.2, 0.17, 0.16]; for (const q of rtTilt('box', rtBoxGeo(), a)) F.lit.push({ mesh: q.mesh, img: q.img, sh: !o.ns, o: { off: [x, y, z], scl: [s, s, s], minLight: ml, fat: 0.006 } });
  if (o.wing !== 0 && MDL.has('rwing')) { const u = o.wing === undefined ? 1 : o.wing, f = 0.42 + Math.sin(t * (9 + 5 * u)) * 0.72 * u, bx = -0.42, by = RT_BH * 0.8; for (const d of [1, -1]) F.lit.push({ mesh: rtWing(f, d, 1.02 * s, a), img: MDL.tone('rwing', '#ffffff'), sh: !o.ns, o: { off: [x + (bx * c - by * n) * s, y + (bx * n + by * c) * s, z + d * RT_BD / 2 * s], minLight: [ml[0] + 0.16, ml[1] + 0.16, ml[2] + 0.16], fat: 0.01, tint: [1.12, 1.1, 1.06, 1] } }); }
  if (o.fl) { const cp = Math.cos(R3.pitch); for (let i = 0; i < Math.min(7, o.n || 0); i++) { const u = [-0.5, -0.32, -0.42, -0.16, -0.58, -0.26, -0.06][i], h = [0.86, 0.94, 1.12, 1.02, 0.98, 1.2, 0.9][i]; pushSprite(F.sprites, alSprig(o.fl, h * s), (x + (u * c - 0.1 * n) * s) * TS, (z - 0.12 - i * 0.04) * TS, { lift: (y + (u * n + 0.1 * c) * s + Math.sin(t * 5 + i * 2) * 0.015) * cp, minLight: o.fml || [0.5, 0.47, 0.5] }); } }
}

// ---------- 到了：客人一擁而上 ----------
const RT_YELL = ['我要一把！', '這邊這邊！', '等好久了！', '好香！', '兩把！', '我先來的！', '貓咪看我！', '給我那個！'];
const RT_HI = { tokyo: '來了來了！大家排好——啊，擠進來了！', paris: '親愛的，門要被擠破了。', ams: '好多人！好多好多人！', ny: '嘿！別推！每個人都有！', dubai: '別急別急，茶都還沒倒呢。' };
FsZone.prototype.rush = function* (R) {
  const D = FSH[this.cid], hm = this, c = this.cat, run = this.run, W = D.W, bx = R3.W > R3.H ? 6 : 5.9, bz = 5.75, w = R.w, all = [...D.guests, ...TRIPS.filter(k => k !== this.cid && FSH[k]).flatMap(k => FSH[k].guests)].filter((k, i, A) => A.indexOf(k) === i); this.film(true); this.crowd(false); this.shotAt(bx, 3.5, 1.06, 2.9, 1.3); this.sc.snapCam = true; c.x = bx * TS; c.y = bz * TS; c.h = 0.05; c.top = true; this.pal.off = 0; if (Math.hypot(this.pal.oc.x / TS - bx, this.pal.oc.y / TS - bz) < 1.5) this.pal.put(bx - 1.5, bz - 0.9, 0, 'right');
  this.rx = { x: bx, z: bz, y: 7.5, w, t: 0, wing: 1, open: 0, sold: 0, tap: 0, got: 0, toss: [], coin: [], Q: [[], []], ni: Math.floor(Math.random() * all.length), nw: 0, ph: 'fall' }; const X = this.rx; this.cmY = 0.2;
  yield* this.hold(0.25); SFX.noise(0.7, { vol: 0.08, freq: 700 }); this.pal.oc.play = { n: 'sit', o: { lookup: 1, eo: 1.25 }, psi: 0.4, k: 2 };
  for (let u = 0; u < 1.15;) { u += yield; X.y = u < 0.95 ? 7.5 * Math.pow(1 - u / 0.95, 1.6) : 0; } X.y = 0; X.wing = 0; X.ph = 'land'; SFX.play('land'); SFX.play('knock'); vibrate([40, 30, 40]); if (this.cview) this.cview.sh = 0.07; for (let i = 0; i < 16; i++) this.smk.push({ x: bx + rnd(-1.3, 1.3), y: rnd(0.05, 0.4), z: bz + rnd(-0.3, 0.6), t: -rnd(0, 0.15), s: rnd(0.5, 1) }); yield* this.hold(0.45);
  X.open = 1; CATV.say('trill', { vol: 0.6 }); SFX.play('chime'); const FC = [FLOWERS[w.fl] ? FLOWERS[w.fl].color : '#ff8ab0', '#ffffff', '#ffd45a']; this.conf = Array.from({ length: 34 }, () => ({ x: bx + rnd(-2, 2), y: rnd(2, 4.6), z: bz + rnd(-1, 1), t: -rnd(0, 0.3), c: pick(FC), s: rnd(0.6, 1.1) })); this.pal.say(RT_HI[this.cid], 2.2); yield* this.hold(1.2);
  // 玩：左邊右邊，點哪邊就丟給哪邊
  const cap = 3, slot = (s, i) => [bx + s * (1.62 + i * 0.95), bz + 0.28 + (i % 2) * 0.42], add = s => { const k = all[X.ni++ % all.length], i = X.Q[s < 0 ? 0 : 1].length, n = hm.man(k, s < 0 ? -1.6 - rnd(0, 0.8) : W + 1.6 + rnd(0, 0.8), D.lane, { rest: ['happy', 'cheer'], speed: 46 }); n.rq = 1; n.sd = s; n.ix = i; X.Q[s < 0 ? 0 : 1].push(n); n.script = (function* () { const p = slot(s, n.ix); yield* n.walkTo(p[0], p[1], 1); for (; ;) { n.moving = false; n.psi = s < 0 ? 0.25 : Math.PI - 0.25; if (n.fin) break; const q = slot(s, n.ix); if (Math.abs(q[0] * TS - n.x) > 3) yield* n.walkTo(q[0], q[1], 1); else { if (!n.peekSay && Math.random() < 0.012 && n.ix < 2) n.talk(pick(RT_YELL), 1.3); yield; } } n.buy = Math.floor(Math.random() * 5); n.do('happy', 'idle', 9); yield* wait2(0.35); n.psi = undefined; yield* n.walkTo(n.x / TS, D.lane + 0.1, 1); yield* n.walkTo(s < 0 ? -2.6 : W + 2.6, D.lane + 0.1, 1); n.gone2 = 1; })(); return n; };
  const give = (s, tap) => { const Q = X.Q[s < 0 ? 0 : 1], n = Q[0]; if (!n || n.moving && Math.abs(n.x / TS - slot(s, 0)[0]) > 0.5) return false; Q.shift(); Q.forEach((q, i) => (q.ix = i)); X.sold++; if (tap) X.tap++; X.got = X.sold; X.toss.push({ t: 0, n, s, i: X.sold % 5 }); X.pz = 0.32; X.ps = s; SFX.play('pick'); SFX.tone(620 + Math.min(16, X.sold) * 45, 0.09, { vol: 0.07, type: 'triangle' }); vibrate(12); return true; };
  for (let i = 0; i < 2; i++) { add(-1); add(1); } this.film(false); X.ph = 'sell'; this.free = false; let au = 1.5, tm = 8.5, sp = 0; this.takeIn((t, e) => { if (t === 'down') X.want = e.clientX < innerWidth / 2 ? -1 : 1; else if (t === 'key' && (e === 'arrowleft' || e === 'a')) X.want = -1; else if (t === 'key' && (e === 'arrowright' || e === 'd')) X.want = 1; }); this.biz9 = 1; UI.setAction(null);
  while (tm > 0) { const dt = yield; tm -= dt; sp -= dt; au -= dt; X.left9 = tm; if (sp <= 0 && tm > 1.2) { sp = 0.42; const s = X.Q[0].length <= X.Q[1].length ? -1 : 1; if (X.Q[s < 0 ? 0 : 1].length < cap) add(s); } if (X.want) { if (give(X.want, true)) au = 1.0; X.want = 0; } if (au <= 0) { au = 0.85; give(Math.random() < 0.5 ? -1 : 1) || give(1) || give(-1); } }
  X.ph = 'end'; this.biz9 = 0; this.film(true); for (const Q of X.Q) { for (const n of Q) { X.toss.push({ t: -Math.random() * 0.3, n, s: n.sd, i: X.sold % 5 }); X.sold++; } Q.length = 0; } X.got = X.sold; this.shout('賣光光！', 1.6, '#ffe27a'); SFX.play('chime'); [523, 659, 784, 1047].forEach((f, i) => SFX.tone(f, 0.3, { delay: i * 0.08, vol: 0.09, type: 'triangle' })); X.empty = 1; yield* this.hold(1.5);
  // 錢、花路
  const A = rtOf(run), k = rtKey(w.from, w.to), l0 = rtLv(run, k), S = fsS(run, this.cid), pay = Math.round(R.pay * (1 + Math.min(0.3, X.tap * 0.02) + Math.min(0.5, R.add * 0.01)) / 100) * 100; A.d = rtDay(run); A.to = w.to; A.n++; A.lv[k] = (A.lv[k] || 0) + 1; run.money += pay; S.fl = Math.min(99, S.fl + 4 + Math.min(12, R.add)); run.stats.rtN = (run.stats.rtN || 0) + 1; if (R.ev) { A.ev = A.ev || {}; A.ev[R.ev] = 1; } A.le = R.ev || ''; const l1 = rtLv(run, k); if (this.sold9) this.sold9(w, X.sold); fsSave(run); checkAchievements(run);
  const bill = { t: 0, pay, sold: X.sold, w, lv: l1, up: l1 > l0, nx: l1 < 3 ? RT_ND[l1] - A.lv[k] : 0 }; SFX.play('coin'); this.pal.say(pick(['再送一箱來！', '全城都在找你。', '他們明天還會來。', '連箱子都有人要買！']), 1.5); yield* this.hold(1.6); X.bill = bill; X.wait = 1; UI.setAction('好'); let ok = 0; this.wantBtn = () => { ok = 1; }; this.cine2(false); while (!ok) { X.bill.t += yield; } this.wantBtn = null; UI.setAction(null); SFX.play('ui');
  if (X.bill.up && l1 === 2) { this.shout('花路上有小紙箱在跑了！', 1.6, '#ffd0e0'); } this.rx = null; this.cmY = undefined; c.h = 0; c.top = false; c.hidden = false; c.play = null; this.folk = this.folk.filter(n => !n.rq); D.place(this); this.wide();
};
{
  // 丟出去的花束、紙箱、貓
  const u0 = FsZone.prototype.update; FsZone.prototype.update = function (dt) {
    const X = this.rx; if (X) { const c = this.cat; X.t += dt; for (const q of X.toss) { q.t += dt; if (q.t > 0.42 && !q.ok) { q.ok = 1; q.n.fin = 1; X.coin.push({ t: 0, x: q.n.x / TS, z: q.n.y / TS }); SFX.play('coin'); } } X.toss = X.toss.filter(q => q.t < 0.42); for (const q of X.coin) q.t += dt; X.coin = X.coin.filter(q => q.t < 0.8); X.pz = Math.max(0, (X.pz || 0) - dt); c.x = X.x * TS; c.y = X.z * TS; c.h = X.y + 0.3; c.top = true; c.moving = false; const p = X.pz > 0 ? Math.sin(X.pz / 0.32 * Math.PI) : 0; c.play = X.ph === 'fall' ? { n: 'sit', o: { cam: 0.5, eo: 1.4, el: -0.3, er: -0.3 }, psi: 0.95, k: 6 } : p > 0 ? { n: 'sit', o: { cam: 0.2, np: 0.9, ax: 6 + p * 6, ay: 6 + p * 8, az: 1.5, smile: 1, eo: 1.15 }, psi: X.ps < 0 ? Math.PI - 0.6 : 0.6, k: 9 } : { n: 'sit', o: { cam: 0.85, smile: 1, eo: 1.1, np: 1.05 }, psi: X.ps < 0 ? Math.PI - 0.95 : 0.95, k: 4 }; }
    u0.call(this, dt); if (X && this.rx) { const c = this.cat; c.x = X.x * TS; c.y = X.z * TS; c.h = X.y + 0.3; c.top = true; }
  };
  const d0 = fsDraw; fsDraw = function (hm, F, L, D) {
    d0(hm, F, L, D); const X = hm.rx; if (X) {
      rtBox(F, X.x, X.y, X.z, 0, hm.t, { wing: X.wing, fl: X.w.fl, n: X.empty ? 0 : 7, ml: [0.24, 0.21, 0.2] }); shadowAt(F, X.x * TS, X.z * TS, 1.9, 1.3, clamp(1 - X.y * 0.1, 0.2, 1)); const cp = Math.cos(R3.pitch);
      for (const q of X.toss) if (q.t > 0) { const u = q.t / 0.42, x = lerp(X.x + q.s * 0.4, q.n.x / TS - q.s * 0.25, u), z = lerp(X.z + 0.1, q.n.y / TS + 0.1, u), A = ART.bouquet(alSpec(q.i), 0.3); pushSprite(F.sprites, A, x * TS, z * TS, { lift: (lerp(0.9, 0.95, u) + Math.sin(u * Math.PI) * 0.9) * cp, minLight: [0.62, 0.56, 0.58] }); }
      for (const q of X.coin) { const u = q.t / 0.8; for (let i = 0; i < 3; i++) glowQuad(F.soft, q.x + (i - 1) * 0.22 * (0.5 + u), 1.7 + u * 0.9 + (i % 2) * 0.12, q.z + 0.3, 0.09, [1, 0.82, 0.25, 1 - u]); }
      for (const n of hm.folk) if (n.rq && !n.hidden && n.buy !== undefined) alBouquet(F, n, alSpec(n.buy));
    }
    if (hm.ev9 && FS_EV[hm.ev9.k].draw) FS_EV[hm.ev9.k].draw(hm, F, L, hm.ev9);
  };
  const h0 = FsZone.prototype.hud; FsZone.prototype.hud = function () { const X = this.rx; if (X && UI.mode === 'work') { UI.setHTML(UI.phaseEl, 'phase', `<b>${FSH[this.cid].city}分店</b>`); UI.setHTML(UI.moneyEl, 'money', `<span class="lbl">賣出</span><b class="px">${X.sold} 把</b>`); UI.setHTML(UI.cansEl, 'cans', ''); return; } return h0.call(this); };
}
function rtFlo(g, r, c, m) { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; g.beginPath(); g.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.5, 0, 7); g.fill(); } g.fillStyle = m; g.beginPath(); g.arc(0, 0, r * 0.32, 0, 7); g.fill(); }
// 帳單：一張寄貨單，蓋著貓掌印
function rtOver(hm, g, W, H) {
  const X = hm.rx; if (X) {
    if (X.ph === 'sell' && X.left9 > 5.5) alHint(g, W, H, '點左邊、點右邊，丟給他們！', W > H ? 0.2 : 0.24); const B = X.bill; if (B) {
      const k = smooth(clamp(B.t / 0.3, 0, 1)), w = Math.min(330, W - 44), h = 214, y = H * (W > H ? 0.46 : 0.31); g.save(); g.translate(W / 2, y + (1 - k) * -60); g.rotate(-0.025); g.globalAlpha = k; g.shadowColor = 'rgba(20,10,30,0.5)'; g.shadowBlur = 18; g.shadowOffsetY = 6; g.fillStyle = '#e6c48c'; CM.rr(g, -w / 2, -h / 2, w, h, 8); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#fbf4e2'; g.fillRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20); for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#d8485a' : '#3a5a9a'; g.save(); g.beginPath(); g.rect(-w / 2 + 10, -h / 2 + 10, w - 20, 9); g.clip(); g.beginPath(); const a = -w / 2 + 4 + i * (w / 13); g.moveTo(a, -h / 2 + 10); g.lineTo(a + 13, -h / 2 + 10); g.lineTo(a + 7, -h / 2 + 19); g.lineTo(a - 6, -h / 2 + 19); g.fill(); g.restore(); }
      g.textBaseline = 'middle'; const T = (s, x, yy, z, c, al = 'left') => { g.font = `900 ${z}px ${BOLD_FONT}`; g.fillStyle = c; g.textAlign = al; g.fillText(s, x, yy); }; T(rtName(B.w.from), -w / 2 + 26, -58, 22, '#4a3020'); g.font = `900 22px ${BOLD_FONT}`; const a = g.measureText(rtName(B.w.from)).width; g.strokeStyle = '#c86a4a'; g.lineWidth = 3; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(-w / 2 + 36 + a, -58); g.lineTo(-w / 2 + 76 + a, -58); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(-w / 2 + 74 + a, -64); g.lineTo(-w / 2 + 84 + a, -58); g.lineTo(-w / 2 + 74 + a, -52); g.stroke(); T(rtName(B.w.to), -w / 2 + 94 + a, -58, 22, '#4a3020'); T(`${rtFlName(B.w.fl)}　賣出 ${B.sold} 把`, -w / 2 + 26, -26, 15, '#8a6a4a'); T('+' + Math.round(B.pay * clamp(B.t / 0.7, 0, 1)).toLocaleString('en-US'), -w / 2 + 26, 14, 32, '#c8344a');
      T(`花路 ${B.lv}`, -w / 2 + 26, 62, 16, '#4a3020'); for (let i = 0; i < 3; i++) { const on = i < B.lv, pop = on && B.up && i === B.lv - 1 ? 1 + Math.max(0, 0.8 - B.t) : 1; g.save(); g.translate(-w / 2 + 104 + i * 26, 62); g.scale(pop, pop); rtFlo(g, 10, on ? '#ff7aa8' : '#dccfb4', on ? '#ffd45a' : '#c8b896'); g.restore(); } T(B.nx ? `再送 ${B.nx} 次升級` : '最高級！', -w / 2 + 184, 62, 13, '#8a6a4a'); alPaw(g, w / 2 - 58, 4, 32, '#d8485a'); g.restore();
    }
  }
}
// 「世界」按鈕上的小標籤：今天還沒送花
for (const U of [streetUI, townUI]) { const u0 = U.draw; U.draw = function (S) { u0.call(this, S); const el = this.el, run = S && S.run; if (!el || el.hidden || !run || !rtFree(run)) return; const b = el.querySelector('.tw-globe, [data-globe]'); if (b) b.classList.add('rt-new'); }; }
