// ================= 一日店員的小活動（上）：星星、桂圓、刺刺、網美、Logo =================
// ---------- 小道具：木箱、紙箱、籃子（真的立體） ----------
const SF_MESH = {};
function sfMesh(k, fn) { if (!SF_MESH[k]) { const m = new MeshBuilder(); fn(m); SF_MESH[k] = m.build(); } return SF_MESH[k]; }
function sfPut(F, parts, x, y, z, o = {}) { for (const p of parts) F.lit.push({ mesh: p.mesh, img: p.img, o: Object.assign({ off: [x, y, z] }, o) }); }
// 木條箱的一面：四條橫板、兩根直的
function paintSlat(col, w = 128, h = 84) { const [c, g] = cvs(w, h), R = rng(7); g.fillStyle = shade(col, -0.5); g.fillRect(0, 0, w, h); const n = 3, H = h / n; for (let i = 0; i < n; i++) { const y = i * H + 3, q = shade(col, [0.05, -0.05, 0.02][i]); g.fillStyle = q; g.fillRect(2, y, w - 4, H - 6); g.strokeStyle = shade(col, -0.22); g.lineWidth = 1.4; for (let k = 0; k < 3; k++) { const yy = y + 4 + R() * (H - 14); g.beginPath(); g.moveTo(4, yy); g.bezierCurveTo(w * 0.3, yy + R() * 5 - 2, w * 0.6, yy - R() * 5 + 2, w - 4, yy); g.stroke(); } g.fillStyle = 'rgba(255,240,210,0.25)'; g.fillRect(2, y, w - 4, 2.4); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(1.5, y, w - 3, H - 6); } for (const x of [0, w - 17]) { g.fillStyle = shade(col, -0.1); g.fillRect(x + 1.5, 1.5, 14, h - 3); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x + 1.5, 1.5, 14, h - 3); g.fillStyle = '#4a4048'; for (const y of [H * 0.5, h - H * 0.5]) { g.beginPath(); g.arc(x + 8.5, y, 1.8, 0, 7); g.fill(); } } return c; }
const sfCrate = () => sfMesh('crate', m => { const S = { img: paintSlat('#c08a50') }, T = { img: paintSlat('#cf9a60', 128, 96) }; m.box(-0.42, 0, -0.32, 0.42, 0.44, 0.32, { top: T, front: S, left: S, right: S, back: S }); });
const SF_H = 0.44;
// 貓張嘴喊、舉起一隻手拍下去
const sfYell = (k, o) => Object.assign({ np: 1.2, hp: 0.16 * k, mo: 0.9 * k, eo: k > 0.4 ? 0.06 : 1, arc: -0.3 * k, er: 0.2 * k, el: 0.2 * k, cam: 0.5, tb: 0.9 }, o);
const sfPaw = (u, o) => { const up = u < 0.5 ? smooth(u / 0.5) : 1 - smooth((u - 0.5) / 0.5); return Object.assign({ ax: 7.4 + up * 5.2, ay: up * 13.5, az: 2.2, np: 1.1 + up * 0.08, eo: 1.05, cam: 0.6, smile: 0.6 }, o); };
const sfKeys = (J, n) => { const L = J.C.crowd.slice(), out = []; while (out.length < n && L.length) out.push(L.splice(Math.floor(Math.random() * L.length), 1)[0]); return out; };
function sfSweat(g, x, y, s, t) { const u = (t * 1.1) % 1; g.save(); g.globalAlpha *= Math.min(1, (1 - u) * 3); cuteDrop(g, x, y + u * 13 * s, 1.1 * s); g.restore(); }
// 今天店裡有的花（不夠就補幾種常見的）
const sfTypes = (S, n) => { const T = [...new Set(S.stock.map(f => f.t))].filter(t => FLOWERS[t] && FLOWERS[t].price > 0 && BUNCH[t]).sort(() => Math.random() - 0.5).slice(0, n); for (const d of ['rose', 'sunflower', 'tulip', 'hydrangea', 'camellia', 'carnation', 'lisianthus']) if (T.length < n && !T.includes(d)) T.push(d); return T; };
const sfHead = h => R3.at(h.x, h.y, 1.72 * Math.cos(R3.pitch) + (h.up || 0));

// ---------- 星星：夜市喊價。價錢一直往上跳，剩一個人舉手的時候最刺激 ----------
SFJ.ji = {
  icon: 'sunflower', slots: J => J.V.res.concat(Array(Math.max(0, 3 - J.V.res.length)).fill(0)).map((q, i) => (i === J.V.res.length ? 2 : q > 0 ? 1 : q < 0 ? -1 : q)),
  init(J) {
    const S = J.S; J.V = { types: sfTypes(S, 3), lot: -1, res: [], sum: 0, st: 'pre', w: 0.3, step: 0, tk: 0, yell: 0, paw: 0, best: Math.round(sfPay(S.run, 3) / 3) };
    J.a.put(8.0, 12.55, SF_H, 'left'); J.me.put(5.95, 12.75, 0, 'right'); sfKeys(J, 3).forEach((k, i) => { const h = J.add(k, 5.95 + i * 1.5, 11.0); J.film(h, 1.35, 'smile idle'); h.bid = { L: 0, st: 'wait', x: h.x, y: h.y }; }); J.V.B = J.cast.slice();
  },
  cam: J => (J.ph === 'in' ? { x: 7.45, y: 0.35, z: 11.9, w: 3.9, h: 3.4, p: 0.4, k: 4 } : { x: 7.4, y: 0.62, z: 11.8, w: 4.35, h: 3.7, p: 0.42 }),
  next(J) { const V = J.V; if (++V.lot >= 3) { J.finish(); return; } V.st = 'show'; V.w = 1.15; V.step = 0; V.t = V.types[V.lot]; const top = 13 + Math.floor(Math.random() * 9), L = [top, 0, 0]; L[1] = Math.max(6, Math.floor(top * (0.55 + Math.random() * 0.22))); L[2] = Math.max(3, Math.floor(L[1] * (0.42 + Math.random() * 0.3))); L.sort(() => Math.random() - 0.5); V.top = top; V.B.forEach((h, i) => { h.bid.L = L[i]; h.bid.st = 'wait'; h.bid.r = 2 + Math.floor(Math.random() * (V.lot === 2 ? 2 : 3)); }); SFX.play('chime'); },
  price: (V, s = V.step) => Math.max(10, Math.round(V.best * (0.5 + 0.11 * s) / (0.5 + 0.11 * V.top) / 10) * 10),
  idle(J, dt) { const V = J.V, k = Math.max(0, Math.sin(J.t * 5)) * (J.ph === 'in' ? 0.6 : 0); J.a.act('sit', sfYell(k, { smile: J.ph === 'end' ? 0.7 : 0.3 }), Math.PI - 0.75, 2); J.me.act('sit', { cam: 0.5, eo: J.ph === 'end' && J.st >= 2 ? 0.05 : 1, arc: 0.4, smile: 0.6 }, 0.7); if (J.ph === 'end') for (const h of V.B) J.film(h, 1.35, J.st >= 2 ? 'happy clap' : 'smile nod'); void dt; },
  go(J) { J.V.st = 'pre'; J.V.w = 0.2; },
  tick(J, dt) {
    const V = J.V, a = J.a; V.yell = Math.max(0, V.yell - dt * 3.2); V.paw = Math.max(0, V.paw - dt); V.w -= dt; a.act('sit', sfYell(clamp(V.yell * 1.5, 0, 1)), Math.PI - 0.75 + Math.sin(J.t * 2.2) * 0.25, 3); J.me.act('sit', V.paw > 0 ? sfPaw(1 - V.paw / 0.5) : { cam: 0.25, eo: 1.05, look: Math.sin(J.t * 1.3) * 0.5, smile: 0.3 }, 0.6, 3);
    for (const h of V.B) { const b = h.bid, back = b.st === 'out' ? -5 : 0; h.y += (b.y + back - h.y) * Math.min(1, dt * 5); J.film(h, 1.35, b.st === 'up' ? 'happy raise' : b.st === 'hes' ? 'worry raise' : b.st === 'out' ? 'sad shrug' : b.st === 'win' ? 'love cheer' : b.st === 'lose' ? 'smile clap' : 'smile look', { lookY: b.st === 'wait' ? -0.4 : 0 }); }
    if (V.st === 'pre' && V.w <= 0) this.next(J); else if (V.st === 'show') { if (V.w < 0.5) V.B.forEach((h, i) => { if (h.bid.st === 'wait' && V.w < 0.42 - i * 0.12) { h.bid.st = 'up'; SFX.tone(520 + i * 90, 0.06, { vol: 0.07, type: 'triangle' }); } }); if (V.w <= 0) { V.st = 'bid'; V.tk = 0; } }
    else if (V.st === 'bid') {
      V.tk -= dt; if (V.tk > 0) return; V.tk = [0.43, 0.37, 0.32][V.lot]; V.step++; V.yell = 1; V.bump = J.t; SFX.tone(440 * Math.pow(1.05, V.step), 0.07, { vol: 0.09, type: 'square' }); let n = 0; for (const h of V.B) { const b = h.bid; if (b.st === 'out') continue; if (V.step > b.L) { b.st = 'out'; h.setEmote('dots', 1.2); SFX.tone(260, 0.16, { to: 150, vol: 0.08, type: 'triangle' }); continue; } if (V.step > b.L - b.r && b.st === 'up') { b.st = 'hes'; h.moodAt = h.t; } n++; } if (n === 1 && !V.one) { V.one = 1; J.pop('剩一個人！', 8.0, 12.55, 1.5, '#ff9ec4', 17); } if (!n) { V.st = 'none'; V.w = 1.7; V.res.push(-1); V.one = 0; V.B.forEach(h => { h.bid.st = 'out'; }); SFX.play('nope'); J.shake = 0.3; }
    } else if ((V.st === 'sold' || V.st === 'none') && V.w <= 0) { V.one = 0; this.next(J); }
  },
  input(J, type) { if (type === 'down' || type === 'key' || type === 'press') this.deal(J); },
  deal(J) {
    const V = J.V; if (V.st !== 'bid' || V.step < 1) return; const L = V.B.filter(h => h.bid.st === 'up' || h.bid.st === 'hes').sort((a, b) => b.bid.L - a.bid.L), w = L[0]; if (!w) return; const p = this.price(V), k = V.step / V.top; V.st = 'sold'; V.w = 1.75; V.paw = 0.5; V.sold = p; V.res.push(k); V.sum += p; V.soldAt = J.t; J.shake = 0.25; vibrate(30); V.B.forEach(h => { h.bid.st = h === w ? 'win' : 'lose'; }); w.setEmote('heart', 1.4); SFX.play('knock'); SFX.play('coin'); J.S.fx.hearts(w.x, w.y - 18, 3);
    J.pop(k > 0.9 ? '剛剛好！' : k > 0.66 ? '賣得不錯' : '還可以再喊喔', w.x / TS, 11.0, 1.95, k > 0.9 ? '#ffe08a' : '#fff6e6', 16, 1.5);
  },
  label: null,
  stars(J) { const V = J.V, r = V.res.reduce((a, b) => a + Math.max(0, b), 0) / 3; J.sum = Math.max(sfPay(J.S.run, 0), V.sum); J.line = '喊價喊出來的'; return r >= 0.86 ? 3 : r >= 0.62 ? 2 : r > 0.25 ? 1 : 0; },
  draw(J, F) {
    const V = J.V, cp = Math.cos(R3.pitch); sfPut(F, sfCrate(), 8.0, 0, 12.55); sfPut(F, sfCrate(), 6.98, 0, 12.5); shadowAt(F, 8.0 * TS, 12.6 * TS, 1.1, 0.5); shadowAt(F, 6.98 * TS, 12.55 * TS, 1.1, 0.5); if (V.t && V.st !== 'pre' && !(V.st === 'sold' && V.w < 0.9) && !(J.ph === 'end')) { const u = V.st === 'show' ? clamp((1.15 - V.w) / 0.22, 0, 1) : 1, z = u < 1 ? 0.4 + 0.6 * smooth(u) : 1, A = ART.bucket(V.t, 'zinc', 2); pushSprite(F.sprites, z < 1 ? Object.assign({}, A, { w: A.w * z, h: A.h * z, lift: (A.lift || 0) * z }) : A, 6.98 * TS, 12.55 * TS, { lift: SF_H * cp, minLight: [0.66, 0.62, 0.58] }); }
  },
  over(J, g, W, H, s) {
    const V = J.V, t = J.t, U = Math.min(W, 460); if (J.ph !== 'go') return; for (const h of V.B) { const [x, y] = sfHead(h); if (h.bid.st === 'hes') sfSweat(g, x + 17 * s, y + 20 * s, s, t + h.x); }
    if (V.st === 'show') CT.word(g, FLOWERS[V.t].name, sfWX(W, H), sfWY(W, H, 0.2), U * 0.12, { t: 1.15 - V.w, col: ['#ffffff', '#ffd9e6'] }); else if (V.st === 'bid') { const z = 1 + 0.16 * Math.exp(-(t - (V.bump || 0)) * 12), hot = V.step / 20; g.save(); g.translate(sfWX(W, H), sfWY(W, H, 0.2)); g.scale(z, z); CT.word(g, '$' + this.price(V).toLocaleString('en-US'), 0, 0, U * (0.13 + Math.min(0.05, hot * 0.05)), { col: ['#ffffff', hot > 0.6 ? '#ff8a7a' : '#ffe08a'], out: hot > 0.6 ? '#c4302a' : '#b8742a' }); g.restore(); const [cx, cy] = R3.at(6.98 * TS, 13.6 * TS, -0.2), p = 1 + 0.05 * Math.sin(t * 9); g.save(); g.translate(sfBX(W, H), sfBY(W, H, Math.min(H - 74, cy + 60 * s))); g.scale(p, p); void cx; CT.box(g, -74, -27, 148, 54, 27, '#ff6a8a', 4); CM.text(g, 0, 1, '成交！', '#fff', 25, 1); g.restore(); }
    else if (V.st === 'sold') { CT.word(g, '成交！', sfWX(W, H), sfWY(W, H, 0.17), U * 0.15, { t: 1.75 - V.w, col: ['#fffbd8', '#8ae07a'], out: '#1f7a48', rot: -0.05 }); CM.text(g, sfWX(W, H), sfWY(W, H, 0.17) + U * 0.13, '+$' + V.sold.toLocaleString('en-US'), '#ffe08a', U * 0.062, clamp((1.4 - V.w) * 5, 0, 1)); } else if (V.st === 'none') CT.word(g, '全嚇跑了……', sfWX(W, H), sfWY(W, H, 0.19), U * 0.1, { t: 1.7 - V.w, col: ['#ffffff', '#c8d0ff'], out: '#4a5a9a' });
  },
};

// ---------- 桂圓：香氣釣客。拍一下肚子，香氣噗一聲冒出來；路過的人鼻子碰到，就閉著眼睛飄進店裡 ----------
const SF_LANE = 18.55, SF_IN = [[5.2, 11.3], [8.7, 11.0], [6.4, 11.1], [9.7, 10.2], [5.6, 13.2], [8.9, 12.5], [6.9, 12.4], [10.6, 9.6], [4.4, 12.0]];
SFJ.gui = {
  icon: 'osmanthus', street: 1, time: 0, slots: J => Array(9).fill(0).map((_, i) => (i < J.V.hit ? 1 : 0)),
  init(J) {
    const V = J.V = { n: 0, hit: 0, air: 11, w: 0.4, puff: [], cool: 0, pat: 0, wob: 0, combo: 0, q: [] }; J.a.put(7.62, 19.3, 0, 'left'); J.me.put(6.97, 19.4, 0, 'right');
    // 誰會經過：[誰, 一秒走幾格, 多久以後出來, 會不會停下來]
    const K = J.C.crowd.concat(['jogger', 'student', 'libboy', 'cust2', 'shopD']).sort(() => Math.random() - 0.5), d0 = Math.random() < 0.5 ? 1 : -1; V.q = [[1.5, 0.3], [1.9, 1.9], [2.2, 1.9], [1.6, 1.7], [2.0, 0.25], [3.3, 2.3], [1.7, 1.5], [2.5, 1.5], [2.1, 0.5]].map(([v, w], i) => ({ k: v > 3 ? 'jogger' : K.filter(q => q !== 'jogger')[i], v, w, d: i % 2 ? -d0 : d0, stop: i === 3 || i === 6 }));
  },
  cam: J => ({ x: 7.42, y: J.ph === 'in' ? 0.16 : J.ph === 'end' ? 0.3 : GL3.cssW > GL3.cssH ? 0.38 : 1.2, z: 18.8, w: J.ph === 'in' ? 4.0 : 4.9, h: 3.9, p: 0.42, k: 4 }),
  idle(J, dt) { const t = J.t; J.a.act('sit', { cam: 0.8, eo: 0.05, arc: 0.45, smile: 0.8, fat: 1.05 + Math.sin(t * 2) * 0.02 }, 1.3); J.me.act('sit', { cam: 0.6, eo: 1, smile: 0.6 }, 0.7); if (J.ph === 'end') this.walkers(J, dt); },
  walkers(J, dt) {
    const V = J.V; for (const h of J.cast) { const b = h.wk; if (!b || b.st === 'in') continue; b.t += dt;
      if (b.st === 'walk') { if (b.stop && !b.sd && Math.abs(h.x / TS - 7.45) < 1.9 + (b.v - 1.6) && b.t > 0.6) { b.sd = 1; b.hold = 0.75; } if (b.hold > 0) { b.hold -= dt; h.moving = false; this.face(J, h, 'think phone'); continue; } h.film = null; h.moving = true; h.ang = b.d > 0 ? 0 : Math.PI; h.dir = b.d > 0 ? 'right' : 'left'; h.x += b.d * b.v * TS * dt; if (Math.abs(h.x / TS - 7.45) > 5.6 && b.t > 1) { J.S.remove(h); b.st = 'in'; h.gone = 1; V.combo = 0; } }
      else if (b.st === 'smell') { h.moving = false; const k = smooth(clamp(b.t / 0.6, 0, 1)); h.up = 0.2 * k + Math.sin(J.t * 4 + h.x) * 0.03 * k; J.film(h, b.d > 0 ? 0.9 : Math.PI - 0.9, 'love melt', { up: h.up, lookY: -0.5, cam: 0.3 }); if (b.t > 0.75) { b.st = 'float'; b.t = 0; b.p = [[7.5, 18.1], [7.5, 15.3], SF_IN[(V.seat = (V.seat || 0) + 1) % SF_IN.length]]; } }
      else if (b.st === 'float') { const p = b.p[0]; if (!p) { b.st = 'in'; h.up = 0; h.home = 1; J.film(h, 1.3, 'happy cheeks', { up: 0 }); continue; } const dx = p[0] - h.x / TS, dz = p[1] - h.y / TS, l = Math.hypot(dx, dz), v = 2.7 * dt; if (l <= v) { h.x = p[0] * TS; h.y = p[1] * TS; b.p.shift(); if (b.p.length === 2) SFX.play('chime'); } else { h.x += dx / l * v * TS; h.y += dz / l * v * TS; } h.up = (b.p.length === 1 && l < 0.8 ? 0.2 * l / 0.8 : 0.2) + Math.sin(J.t * 4 + b.v) * 0.03; J.film(h, Math.abs(dx) > 0.6 ? (dx > 0 ? 0.5 : Math.PI - 0.5) : dz < 0 ? -1.2 : 1.3, 'love tiptoe', { up: h.up, cam: 0.1, lookY: -0.4 }); } }
  },
  face(J, h, m) { J.film(h, h.wk.d > 0 ? 0.5 : Math.PI - 0.5, m); },
  tick(J, dt) {
    const V = J.V; V.cool -= dt; V.pat = Math.max(0, V.pat - dt); V.wob = Math.max(0, V.wob - dt); this.walkers(J, dt);
    const q = V.q[V.n]; if (q && (V.w -= dt) <= 0) { V.n++; V.w = V.q[V.n] ? V.q[V.n].w * 0.92 : 0; const h = J.add(q.k, 7.45 - q.d * 4.6, SF_LANE + (V.n % 2 ? 0.16 : -0.16), q.d > 0 ? 'right' : 'left'); h.wk = { st: 'walk', t: 0, d: q.d, v: q.v, stop: q.stop, hold: 0 }; h.keep = 0; }
    for (const p of V.puff) { p.t += dt; if (p.t > 0.42 && p.t < 0.98) for (const h of J.cast) { const b = h.wk; if (!b || b.st !== 'walk') continue; const nx = h.x / TS + b.d * 0.3; if (Math.abs(nx - p.x) < 0.46) { b.st = 'smell'; b.t = 0; V.hit++; p.n = (p.n || 0) + 1; SFX.tone(660 + V.hit * 40, 0.14, { to: 990 + V.hit * 40, vol: 0.1, type: 'triangle' }); J.pop(p.n > 1 ? '一次兩個！' : ['好香……', '這是什麼味道', '桂花？', '嗯～～', '好幸福'][V.hit % 5], nx, SF_LANE, p.n > 1 ? 2.4 : 2.1, p.n > 1 ? '#ffe08a' : '#ffd9e6', p.n > 1 ? 19 : 15, 1.3); } } }
    V.puff = V.puff.filter(p => p.t < 1.35); const w = V.wob / 0.4; J.a.act('sit', { cam: 0.7, eo: w > 0 ? 0.03 : 0.7, arc: 0.4, lid: 0.2, smile: 0.7, fat: 1.05 + Math.sin(w * 14) * 0.16 * w, py: 5.7 - Math.abs(Math.sin(w * 14)) * 0.7 * w, mo: w > 0.5 ? 0.35 : 0, hp: w * 0.2 }, 1.3, 3);
    J.me.act('sit', V.pat > 0 ? sfPaw(1 - V.pat / 0.34, { ax: 13.2 + Math.sin((1 - V.pat / 0.34) * Math.PI) * 2.2, ay: 9.2, az: 1.2, np: 1.02, cx: 3.2 }) : { cam: 0.3, eo: 1.05, smile: 0.4, look: clamp(this.near(J) / 3, -1, 1), lookup: 0.35 }, 0.42, 3);
    if (V.n >= V.q.length && !J.cast.some(h => h.wk && h.wk.st !== 'in') && !V.puff.length) J.finish(); else if (V.air <= 0 && !V.puff.length && !J.cast.some(h => h.wk && (h.wk.st === 'smell' || h.wk.st === 'float')) && (V.dry = (V.dry || 0) + dt) > 0.8) J.finish();
  },
  near(J) { let bd = 9, x = 0; for (const h of J.cast) if (h.wk && h.wk.st === 'walk') { const d = Math.abs(h.x / TS - 7.45); if (d < bd) { bd = d; x = h.x / TS - 7.45; } } return x; },
  input(J, type) { const V = J.V; if (type !== 'down' && type !== 'key' && type !== 'press') return; if (V.cool > 0 || V.air <= 0) { if (V.air <= 0) SFX.play('nope'); return; } V.air--; V.cool = 0.5; V.pat = 0.34; V.wob = 0.4; V.puff.push({ t: 0, x: 7.62, s: Math.random() * 6 }); SFX.noise(0.22, { vol: 0.12, freq: 700, ftype: 'lowpass' }); SFX.tone(330, 0.16, { to: 520, vol: 0.09, type: 'sine' }); vibrate(12); },
  stars: J => { J.line = `${J.V.hit} 個客人飄進來`; return J.V.hit >= 8 ? 3 : J.V.hit >= 6 ? 2 : J.V.hit >= 3 ? 1 : 0; },
  way(J, h) { return h.y / TS > 16.4 ? [[(h.x / TS > 7.45 ? 14 : 1) * TS, h.y]] : [SHOP_DOOR_IN, SHOP_DOOR_OUT]; },
  quit(J) { for (const h of J.cast) if (h.home) { h.shop = { st: 'out', carry: [{ t: pick(['osmanthus', 'rose', 'tulip', 'lisianthus', 'sunflower']) }] }; } J.S.staff.put(7.5, 15.2, 0, 'up'); J.S.cat.x = 6.4 * TS; J.S.cat.y = 14.9 * TS; J.S.cat.dir = 'up'; },
  over(J, g, W, H, s) {
    const V = J.V, t = J.t; for (const p of V.puff) { const u = clamp(p.t / 0.42, 0, 1), a = clamp((1.35 - p.t) / 0.4, 0, 1), y = lerp(0.55, 1.22, smooth(u)), [x, yy] = R3.at(p.x * TS, (lerp(19.35, SF_LANE, u)) * TS, y), r = (16 + 26 * smooth(u) + Math.max(0, p.t - 1) * 26) * s; sfScent(g, x, yy, r, t + p.s, a, p.t > 0.42 && p.t < 0.98); }
    for (const h of J.cast) if (h.wk && (h.wk.st === 'float' || h.wk.st === 'smell')) { const [x, y] = R3.at(h.x, h.y, 1.2 * Math.cos(R3.pitch) + (h.up || 0)); g.save(); g.globalAlpha = 0.5; g.strokeStyle = '#ffd98a'; g.lineWidth = 2.4 * s; g.lineCap = 'round'; for (let i = 0; i < 2; i++) { g.beginPath(); for (let k = 0; k <= 8; k++) { const X = x + (h.wk.d > 0 ? 1 : -1) * (12 + k * 5) * s, Y = y + Math.sin(k * 0.9 + t * 6 + i * 2) * 4 * s + i * 6 * s; g[k ? 'lineTo' : 'moveTo'](X, Y); } g.stroke(); } g.restore(); }
    if (J.ph === 'go') { const [x, y] = R3.at(7.42 * TS, 19.35 * TS, -0.35), n = V.air; g.save(); for (let i = 0; i < 11; i++) { g.globalAlpha = i < n ? 1 : 0.22; CT.el(g, x - 85 + i * 17, y + 12, 5.2, 5.2, i < n ? '#ffb84a' : '#ffffff', 2); } g.restore(); CM.text(g, x, y + 36, '點一下，拍拍桂圓', '#fff6e6', 13, 0.75, { weight: 700 }); }
  },
};
// 一團香氣：暖暖的光、轉著的小花、捲捲的線
function sfScent(g, x, y, r, t, a, hot) {
  g.save(); g.globalAlpha = a; CT.glow(g, x, y, r * 1.7, hot ? '#ffd27a' : '#ffe6b8', 0.75); g.strokeStyle = hot ? '#ffb84a' : '#ffd9a0'; g.lineWidth = Math.max(2, r * 0.09); g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.beginPath(); for (let k = 0; k <= 16; k++) { const q = k / 16, an = t * 2.2 + i * 2.09 + q * 3.6, R = r * (0.25 + q * 0.7); g[k ? 'lineTo' : 'moveTo'](x + Math.cos(an) * R, y + Math.sin(an) * R * 0.72); } g.stroke(); }
  for (let i = 0; i < 6; i++) { const an = -t * 1.6 + i * 1.05, R = r * (0.5 + 0.35 * Math.sin(t * 2 + i * 2)), X = x + Math.cos(an) * R, Y = y + Math.sin(an) * R * 0.75, z = r * 0.12; for (let k = 0; k < 4; k++) { const q = k * Math.PI / 2 + t; CT.el(g, X + Math.cos(q) * z, Y + Math.sin(q) * z, z * 0.72, z * 0.72, i % 2 ? '#ffb430' : '#fff0c0'); } } g.restore();
}

// ---------- 刺刺：看門。話要聽完，有的客人先兇後好、有的先好後兇 ----------
const SF_TALK = [
  [1, '網路上賣一半的價錢，妳也算我一半啦'], [1, '我先拿走，明天再給錢。我們這麼熟'], [1, '這束送我啦，我幫妳打卡'], [1, '花謝了，我要退。……上個月買的'], [1, '小姐，幫我顧小孩，我去買個菜'], [1, '花路邊隨便摘就有了，還要錢喔'], [1, '我是妳表弟的同學，算員工價'], [1, '先挑一百朵給我看。不一定會買'], [1, '這朵碰一下就斷了……它自己斷的喔'], [1, '妳人最好了～所以這束免費，對吧？'], [1, '好漂亮喔！……隔壁比較便宜，妳降一點'], [1, '我超支持小店的！打三折我就支持'], [1, '這隻貓好兇。給我打折，不然我投訴'],
  [0, '這花好貴……可是好漂亮，我要兩束！'], [0, '不用找了，幫貓貓買罐罐'], [0, '我要退……退後一點，才拍得到你們的貓'], [0, '妳這花不行。……不能只買一束，我要三束'], [0, '我媽說花浪費錢。可是她每次收到都笑'], [0, '上次那束，我太太高興到哭了。謝謝妳'], [0, '快點！……快點告訴我，哪一種最香'], [0, '太過分了！怎麼可以包得這麼好看'], [0, '妳的貓在瞪我耶……好可愛，我要買花'], [0, '我不想給錢……包紅包可以嗎？生意興隆'], [0, '這家店我再也不……跟別人分享了，會變太擠'], [0, '剪短一點沒關係，我家花瓶小小的'],
];
SFJ.rose = {
  icon: 'rose', zf: 10.8, slots: J => J.V.res.concat(Array(J.V.q.length - J.V.res.length).fill(0)).map((q, i) => (i === J.V.res.length ? 2 : q)),
  init(J) { const mix = L => L.sort(() => Math.random() - 0.5), B = mix(SF_TALK.filter(q => q[0])).slice(0, 4), G2 = mix(SF_TALK.filter(q => !q[0])).slice(0, 4), K = mix(J.C.crowd.concat(['shopA', 'shopB', 'cust1', 'shopD', 'aunt', 'doumom'])); let q = mix(B.concat(G2)); while (q[0][0] === 0 && q[1][0] === 0 && q[2][0] === 0) q = mix(q); J.V = { q: q.map((x, i) => ({ bad: x[0], s: x[1], k: K[i] })), i: -1, res: [], st: 'gap', w: 0.35, glare: 0, me: 0 }; J.a.put(12.1, 9.2, SF_H, 'left'); J.me.put(12.6, 9.98, 0, 'left'); J.S.meiling.x = 11.35 * TS; J.S.meiling.y = 6.6 * TS; },
  cam: J => ({ x: 11.32, y: J.ph === 'in' ? 0.22 : 0.62, z: 8.9, w: J.ph === 'in' ? 3.4 : 3.6, h: 3.0, p: 0.37, k: 4 }),
  mei(J, m, look) { J.film(J.S.meiling, 2.1, m, { look: look === undefined ? 2.3 : look, up: 0.3 }); },
  idle(J) { this.mei(J, J.ph === 'end' && J.st >= 2 ? 'happy clap' : 'smile idle'); J.a.act('sit', { cam: 0.7, eo: 0.85, lid: 0.45, er: 0.5, el: 0.5, ef: 0.2, smile: 0 }, Math.PI - 0.8); J.me.act('sit', { cam: 0.6, eo: 0.95, lid: 0.25 }, Math.PI - 0.8); },
  tick(J, dt) {
    const V = J.V, h = V.h, c = V.q[V.i]; V.w -= dt; V.glare = Math.max(0, V.glare - dt); const on = V.glare > 0, k = on ? Math.min(1, (1.05 - V.glare) * 7) : 0;
    J.a.act(on ? 'hiss' : 'sit', on ? { ny: Math.sin(J.t * 30) * 0.03, mo: 0.9, eo: 1.15, lid: 0.35, puff: 0.9 } : { cam: 0.15, eo: 0.9, lid: 0.42, er: 0.45, el: 0.45, ef: 0.2, np: 1.2, hp: 0.12, ty: Math.sin(J.t * 3) * 0.6 }, Math.PI - (on ? 0.25 : 0.5), 3); J.me.act(on ? 'hiss' : 'sit', on ? { mo: 0.7, eo: 1.15, lid: 0.3 } : { cam: 0.15, eo: 1, np: 1.22, hp: 0.15 }, Math.PI - (on ? 0.25 : 0.5), 3);
    if (V.st === 'gap') { this.mei(J, 'smile idle'); if (V.w <= 0) { if (++V.i >= V.q.length) { J.finish(); return; } const q = V.q[V.i], n = V.h = J.add(q.k, 8.3, 10.0, 'right'); n.goTo([[9.3 * TS, 9.25 * TS], [10.35 * TS, 9.05 * TS]], 46); V.st = 'come'; } }
    else if (V.st === 'come') { if (!h.path.length) { V.st = 'say'; V.t = 0; h.ang = 0; h.dir = 'right'; } }
    else if (V.st === 'say') { V.t += dt; const n = c.s.length, u = V.t * 15, end = V.t - n / 15; V.ch = Math.min(n, Math.floor(u)); J.film(h, 0.62, end > 0 ? (c.bad ? 'proud hips' : 'happy cheeks') : 'smile talk', { mouth: end > 0 ? 0 : 0.3 + 0.7 * Math.abs(Math.sin(V.t * 13)), look: 0.1, up: 0 }); this.mei(J, end > 0 && c.bad ? 'worry mouth' : 'smile nod'); if (end <= 0 && V.ch !== V.c0) { V.c0 = V.ch; if (V.ch % 2) Film.blip(h, c.s.charCodeAt(V.ch) || 9); } if (end > 1.35) this.judge(J, 0); }
    else if (V.st === 'out' && V.w <= 0) { h.film = null; h.goTo([[9.2 * TS, 10.6 * TS], [7.6 * TS, 11.6 * TS]], V.scare ? 78 : 56, () => { J.S.remove(h); h.gone = 1; }); h.wasOut = 1; V.st = 'gap'; V.w = 0.25; }
    void k;
  },
  judge(J, glare) {
    const V = J.V, h = V.h, c = V.q[V.i], ok = glare ? c.bad : !c.bad; V.res.push(ok ? 1 : -1); V.st = 'out'; V.w = glare ? 1.15 : 0.95; V.scare = glare; V.ch = c.s.length; V.ans = ok; if (glare) { V.glare = 1.05; J.shake = 0.35; SFX.play('hiss'); vibrate(40); h.setEmote('ex', 1); J.film(h, 0.62, c.bad ? 'shock mouth' : 'cry wipe', { look: 0.1 }); this.mei(J, c.bad ? 'laugh cheeks' : 'shock mouth'); V.re = c.bad ? pick(['原、原價就好！', '對不起對不起！', '我付！我付就是了！', '……這家店的貓好可怕']) : pick(['嗚……我只是想買花……', '我、我做錯什麼了……']); if (c.bad) setTimeout(() => SFX.play('coin'), 420); else SFX.play('nope'); }
    else if (c.bad) { J.film(h, 0.62, 'laugh hips'); this.mei(J, 'sad droop'); V.re = '嘿嘿，賺到了～'; SFX.play('nope'); } else { J.film(h, 0.62, 'love heart'); this.mei(J, 'love cheeks'); V.re = null; SFX.play('coin'); J.pop('謝謝光臨！', 11.35, 7.0, 2.05, '#a8f0bc', 15, 1.3); }
  },
  input(J, type) { const V = J.V; if (type !== 'down' && type !== 'key' && type !== 'press') return; if (V.st === 'say' && V.t > 0.25) this.judge(J, 1); },
  stars(J) { const n = J.V.res.filter(q => q > 0).length; J.line = `${n} 個客人處理得剛剛好`; return n >= 8 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0; },
  end(J) { J.V.st = 'end'; }, quit(J) { J.S.meiling.film = null; J.S.meiling.x = 11.5 * TS; for (const h of J.cast) if (h.gone || h.wasOut) h.keep = 1; J.a.put(12.1, 10.0, 0, 'left'); },
  draw(J, F) { sfPut(F, sfCrate(), 12.1, 0, 9.2); shadowAt(F, 12.1 * TS, 9.25 * TS, 1.1, 0.5); const V = J.V; if (V.glare > 0) for (const c of [J.a.oc, J.S.cat]) { const x = c.x / TS - 0.42, y = (c.h || 0) + 0.52; glowQuad(F.glow, x, y, c.y / TS + 0.1, 0.34, [1, 0.25, 0.2, 0.8 * Math.min(1, V.glare * 3)]); } },
  over(J, g, W, H, s) {
    const V = J.V, h = V.h, c = V.q[V.i], U = Math.min(W, 460); if (V.glare > 0) { const a = Math.min(1, V.glare * 2.4) * Math.min(1, (1.05 - V.glare) * 9); g.save(); g.fillStyle = CT.rg(g, W / 2, H * 0.45, W * 0.2, W * 0.95, [[0, 'rgba(120,0,20,0)'], [1, `rgba(70,0,20,${0.75 * a})`]]); g.fillRect(0, 0, W, H); g.strokeStyle = `rgba(255,230,120,${a})`; g.lineWidth = 4; g.lineJoin = 'round'; const [x0, y0] = R3.at(J.a.oc.x - 5, J.a.oc.y, 0.95), [x1, y1] = R3.at(h.x + 3, h.y, 1.25); g.beginPath(); for (let i = 0; i <= 7; i++) { const u = i / 7; g[i ? 'lineTo' : 'moveTo'](lerp(x0, x1, u), lerp(y0, y1, u) + (i % 2 ? 9 : -9) * (i && i < 7 ? 1 : 0) * Math.sin(J.t * 40 + i)); } g.stroke(); g.restore(); }
    if (h && !h.gone && (V.st === 'say' || (V.st === 'out' && V.w > 0.45))) { const [x, y] = sfHead(h), n = V.ch || 0; const out = V.st === 'out' && V.re, L = out ? sfLines(V.re, 99) : sfLines(c.s, n); if (n > 0) CT.bubble(g, L, Math.max(x + 6, U * 0.36), y - 34 * s, clamp(U * 0.043, 15, 18), x, y + 2, { k: out ? 1 + 0.12 * Math.max(0, 1 - ((V.scare ? 1.15 : 0.95) - V.w) * 6) : 1, spike: out && V.scare && c.bad ? 1 : 0, fill: out ? (c.bad && V.scare ? '#fff0c0' : '#ffe0e0') : '#fffaf0' }); }
    if (J.ph === 'go' && V.st === 'say') { const p = 1 + 0.05 * Math.sin(J.t * 9), y = sfBY(W, H, Math.min(H - 80, H * 0.86)), end = V.t - c.s.length / 15; g.save(); g.translate(sfBX(W, H), y); g.scale(p, p); if (end > 0) { g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 47, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(1 - end / 1.35, 0, 1)); g.stroke(); } CT.el(g, 0, 0, 39, 39, '#d8263c', 4); CM.text(g, 0, 1, '瞪！', '#fff', 25, 1); g.restore(); }
  },
};
// 一個字一個字出來，兩行
const sfLines = (s, n) => { const m = s.length <= 11 ? 99 : Math.max(8, Math.ceil(s.length / 2)); let c = m; if (m < 99) { const P = '，。！？…～'; for (let i = 0; i < 5; i++) for (const q of [m + i, m - i]) if (P.includes(s[q - 1]) && !P.includes(s[q] || '')) { c = q; i = 9; break; } } const a = s.slice(0, Math.min(n, c)), b = n > c ? s.slice(c, n) : ''; return b ? [a, b] : [a]; };

// ---------- 網美：三連拍。大家的表情都對的那一刻才按快門（照片是真的拍下來的畫面） ----------
const SF_BAD_MAN = ['sleepy idle', 'shock mouth', 'think phone', 'worry scratch', 'cry wipe'], SF_BAD_ME = ['yawn', 'lick', 'away', 'itch'], SF_BAD_KUI = ['fix', 'away', 'blink'];
SFJ.kui = {
  icon: 'sakura', time: 30, slots: J => [0, 1, 2].map(i => (J.V.pic[i] ? (J.V.pic[i].n >= 4 ? 1 : J.V.pic[i].n >= 3 ? 2 : -1) : i === J.V.pic.length ? 2 : 0)), zf: 13.4,
  init(J) { J.V = { pic: [], sub: [], req: null, w: 0, group: 0 }; J.a.put(6.15, 11.75, SF_H, 'right'); J.me.put(7.15, 12.05, 0, 'left'); this.crowd(J); J.left = 30; },
  crowd(J) { const V = J.V, P = [['coupleA', 'coupleB'], ['student', 'yu'], ['doumom', 'dou']][V.group % 3]; for (const h of V.men || []) { h.film = null; h.goTo([[h.x + (h.x > 6.2 * TS ? 26 : -26), h.y + 6], [(h.x > 6.2 * TS ? 9.6 : 3.4) * TS, 12.6 * TS]], 60, () => { J.S.remove(h); h.gone = h.keep = 1; }); } V.men = P.map((k, i) => { const x = i ? 7.0 : 5.3, h = J.add(k, i ? 9.4 : 3.2, 11.15, i ? 'left' : 'right'); h.goTo([[x * TS, 11.1 * TS]], 62); h.px = x; return h; }); V.sub = [...V.men.map(h => ({ k: 'man', h })), { k: 'me' }, { k: 'kui' }]; V.t = -0.9; this.plan(J); },
  // 排好每個人什麼時候會搞砸：每隔三秒左右，會有一小段大家都好看
  plan(J) { const V = J.V, n = V.group, win = [0.75, 0.6, 0.5][Math.min(2, n)]; V.sub.forEach(s => { s.L = []; }); let t = 0; for (let r = 0; r < 14; r++) { const gap = 1.7 + Math.random() * 1.1, ord = V.sub.slice().sort(() => Math.random() - 0.5); let u = t; ord.forEach((s, i) => { const a = u + (i ? 0.18 + Math.random() * 0.25 : 0), d = Math.max(0.55, gap * (0.42 + Math.random() * 0.3)), b = Math.min(t + gap, a + d), B = s.k === 'man' ? SF_BAD_MAN : s.k === 'me' ? SF_BAD_ME : SF_BAD_KUI; if (b - a > 0.3) s.L.push([a, b, pick(B)]); u = Math.min(t + gap - 0.55, a + 0.4); }); t += gap + win; } V.win = win; },
  bad: (s, t) => { const q = s.L.find(q => t >= q[0] && t < q[1]); return q ? q[2] : null; },
  cam: J => ({ x: 6.2, y: J.ph === 'in' ? 0.2 : 0.44, z: 11.5, w: 3.2, h: 2.85, p: 0.34, k: 4 }),
  idle(J, dt) { const V = J.V; V.t += dt; this.pose(J, J.ph === 'end' ? 1 : 0); },
  pose(J, fine) {
    const V = J.V, t = V.t, me = J.S.cat; for (const s of V.sub) { const b = fine ? null : this.bad(s, t); s.now = b;
      if (s.k === 'man') { const h = s.h; if (h.path.length || h.gone) { h.film = null; continue; } h.ang = Math.PI / 2; h.dir = 'down'; J.film(h, h.px < 6.2 ? 1.15 : Math.PI - 1.15, b || (h.px < 6.2 ? 'happy cheeks' : 'laugh wave'), { look: b === 'think phone' ? 1.0 : 1.5, cam: b ? 0 : 0.6 }); }
      else if (s.k === 'me') { const q = { yawn: ['sit', { mo: 2, eo: 0.02, arc: -0.4, hp: 0.46, np: 1.24, er: 0.8, el: 0.8, ef: 0.12, nl: 8.6 }], lick: ['groom', { lick: 1 }], away: ['sit', { look: 1, eo: 1 }], itch: ['scratch', { scr: 1 }] }[b] || ['sit', { cam: 1, eo: 1.08, pu: 0.95, smile: 0.9, hr: 0.14 }]; me.play = { n: q[0], o: q[1], psi: b === 'lick' ? 1.0 : b === 'itch' ? 0.9 : Math.PI - 1.2, k: 1.7 }; }
      else { const q = { fix: ['groom', { lick: 1, eo: 0.5 }], away: ['sit', { look: -1, eo: 0.6, lid: 0.4 }], blink: ['sit', { cam: 0.7, eo: 0.02, arc: 0.1, mo: 0.6, hp: 0.2 }] }[b] || ['sit', { cam: 1, eo: 1.05, smile: 1, hr: -0.24 + Math.sin(t * 1.4) * 0.05, tb: 1.1, np: 1.2 }]; J.a.act(q[0], q[1], 1.25, 1.7); } }
  },
  tick(J, dt) {
    const V = J.V; V.t += dt; J.left -= dt; if (V.w > 0) { V.w -= dt; this.pose(J, 0); if (V.w <= 0) { if (V.pic.length >= 3) { J.finish(); return; } V.group++; this.crowd(J); } return; } this.pose(J, 0); if (J.left <= 0) { J.left = 0; J.finish(); }
  },
  input(J, type) { const V = J.V; if (type !== 'down' && type !== 'key' && type !== 'press') return; if (V.w > 0 || V.t < 0.1 || V.req) return; const L = V.sub.filter(s => !s.now); V.req = { n: L.length, bad: V.sub.filter(s => s.now).map(s => [s.k === 'man' ? 0 : s.k === 'me' ? 1 : 2, s.now]) }; },
  stars(J) { const V = J.V, s = V.pic.reduce((a, p) => a + [0, 0, 1, 2, 4][p.n], 0); J.line = V.pic.length ? `${V.pic.filter(p => p.n >= 4).length} 張完美的合照` : '一張都沒拍到'; return s >= 10 ? 3 : s >= 6 ? 2 : s >= 2 ? 1 : 0; },
  quit(J) { for (const h of J.cast) if (h.gone) h.keep = 1; J.a.put(6.15, 12.4, 0, 'right'); const b = J.V.pic.slice().sort((a, b) => b.n - a.n)[0]; if (b) { sfOf(J.S.run).pic = 1; photoSave('staff', b.img); } },
  draw(J, F) { sfPut(F, sfCrate(), 6.15, 0, 11.75); shadowAt(F, 6.15 * TS, 11.8 * TS, 1.1, 0.5); },
  over(J, g, W, H) {
    const V = J.V, U = Math.min(W, 460), t = J.t, [cx, cy0] = R3.at(6.2 * TS, 11.6 * TS, 0.78), w = Math.min((R3.ppu || 100) * 3.0, W - 18, H * 0.92), h = w * 0.94, cy = sfWide(W, H) ? Math.max(cy0, h * 0.56 + 6) : cy0, wd = sfWide(W, H), x0 = cx - w / 2, y0 = cy - h * 0.56;
    // 按下快門：把這一格真的存下來
    if (V.req) { const R = V.req; V.req = null; const cv = GL3.gl.canvas, k = cv.width / W, c = makeCanvas(330, 310), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cv, x0 * k, y0 * k, w * k, h * k, 0, 0, 330, 310); q.fillStyle = 'rgba(255,222,232,0.12)'; q.fillRect(0, 0, 330, 310); V.pic.push({ img: c, n: R.n, t: J.t, say: R.n >= 4 ? '完美！' : R.n === 3 ? ({ yawn: '花喵在打哈欠', lick: '花喵在舔手', away: R.bad[0][0] === 1 ? '花喵在看旁邊' : '網美在找鏡頭', itch: '花喵在抓癢', fix: '網美在補妝', blink: '網美在講話' }[R.bad[0][1]] || '有人閉眼睛了') : R.n === 2 ? '……很有個性' : '這張不能發' }); J.flash = 1; V.w = 1.75; SFX.noise(0.09, { vol: 0.22, freq: 3200, ftype: 'highpass' }); SFX.play(R.n >= 4 ? 'coin' : R.n >= 3 ? 'pick' : 'nope'); vibrate(20); if (R.n >= 4) J.S.fx.hearts(6.2 * TS, 9.6 * TS, 4); }
    if (J.ph === 'go') { g.save(); g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 3.4; g.lineCap = g.lineJoin = 'round'; const m = 6, l = 26; for (const [a, b, sx, sy] of [[x0 + m, y0 + m, 1, 1], [x0 + w - m, y0 + m, -1, 1], [x0 + m, y0 + h - m, 1, -1], [x0 + w - m, y0 + h - m, -1, -1]]) { g.beginPath(); g.moveTo(a, b + l * sy); g.lineTo(a, b); g.lineTo(a + l * sx, b); g.stroke(); } g.restore(); if (V.w <= 0 && V.t > 0.05) { const y = sfBY(W, H, Math.min(H - 78, H * 0.87)), p = 1 + 0.03 * Math.sin(t * 6); g.save(); g.translate(sfBX(W, H), y); g.scale(p, p); CT.el(g, 0, 0, 40, 40, '#ffffff', 4); CT.el(g, 0, 0, 31, 31, '#ff7aa8', 3); CM.text(g, 0, 1, '喀嚓', '#fff', 17, 1); g.restore(); } }
    // 拍好的照片：先在中間看一眼，再排到下面
    V.pic.forEach((p, i) => { const u = J.t - p.t, big = u < 1.35 && J.ph === 'go', k = big ? smooth(clamp(u / 0.25, 0, 1)) : 1, e = J.ph === 'end' ? smooth(clamp(J.pt / 0.4, 0, 1)) : 0, z = U * (big ? 0.5 : lerp(0.165, 0.24, e)), X = wd ? (big ? W * 0.2 : lerp(W * 0.2 + (i - 1) * U * 0.17, W * 0.7 + (i - 1) * U * 0.27, e)) : big ? W / 2 : W / 2 + (i - 1) * U * lerp(0.2, 0.3, e), Y = wd ? (big ? H * 0.5 + (1 - k) * 60 : lerp(H * 0.84, H * 0.8, e)) : big ? H * 0.72 + (1 - k) * 60 : lerp(Math.min(H - 158, H * 0.75), H * 0.17, e), ro = (i - 1) * 0.09 + (big ? -0.03 : 0); g.save(); g.globalAlpha = k; g.translate(X, Y); g.rotate(ro); g.shadowColor = 'rgba(10,4,20,0.5)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = '#fffdf6'; g.fillRect(-z / 2, -z / 2, z, z * 1.13); g.shadowColor = 'transparent'; g.drawImage(p.img, -z / 2 + z * 0.055, -z / 2 + z * 0.055, z * 0.89, z * 0.835); g.strokeStyle = CT.ink; g.lineWidth = 2; g.strokeRect(-z / 2, -z / 2, z, z * 1.13); if (big) CT.ink2(g, p.say, 0, z * 0.5, z * 0.085, p.n >= 4 ? '#e8407a' : '#5a4a60'); else if (p.n >= 4) CT.heart(g, z * 0.36, z * 0.46, z * 0.09, '#ff6a9a', 2); g.restore(); });
  },
};

// ---------- Logo：照單撿貨。單子上的花照順序叼，放進外送箱 ----------
const SF_POTS = [[3.95, 10.95], [5.15, 15.15], [9.85, 15.15], [9.35, 10.75], [12.55, 11.45]], SF_BOX = [7.5, 13.05];
SFJ.kevin = {
  icon: 'tulip', free: 1, time: 30, slots: J => J.V.ord.map((o, i) => (i < J.V.n ? 1 : i === J.V.n ? 2 : 0)),
  init(J) {
    const S = J.S, T = ['rose', 'sunflower', 'hydrangea', 'tulip', 'lisianthus', 'carnation', 'babys', 'camellia'].filter(t => FLOWERS[t]).sort(() => Math.random() - 0.5).slice(0, 5), V = J.V = { T, n: 0, got: [], done: 0, tot: 0, box: 0, beep: 0, near: -1, pop: 0 }, mk = n => { const o = []; while (o.length < n) { const t = pick(T); if (o[o.length - 1] !== t) o.push(t); } return o; }; V.ord = [mk(2), mk(3), mk(4)]; V.tot = 9; J.left = 30; J.a.put(8.55, 13.0, 0, 'left'); J.me.put(6.45, 13.35, 0, 'right');
    V.blk = SF_POTS.concat([SF_BOX]).map(([x, z]) => Math.floor(x) + ',' + Math.floor(z)).filter(k => !S.blocked.has(k)); for (const k of V.blk) S.blocked.add(k);
  },
  cam(J) { const c = J.S.cat; return J.ph !== 'go' ? { x: 7.5, y: 0.1, z: 13.2, w: 4.1, h: 3.4, p: 0.46, k: 4 } : { x: clamp(c.x / TS, 6.3, 9.4), y: 0.1, z: 10.2 + (clamp(c.y / TS, 10, 15.6) - 12.5) * 0.4, w: 6.5, h: 5.4, p: 0.7, k: 5 }; },
  idle(J) { J.a.act('sit', { cam: 0.8, eo: 1, np: 1.24 }, 1.3); J.me.act('sit', { cam: 0.5, eo: 1, smile: 0.5 }, 0.8); },
  go(J) { J.S.cat.play = null; UI.setAction(null); },
  // 現在該叼哪一朵
  want(J) { const V = J.V, o = V.ord[V.n]; return o ? o[V.got.length] || null : null; },
  spot(J) { const c = J.S.cat, X = c.x / TS, Z = c.y / TS; let b = null, bd = 1.35; SF_POTS.forEach(([x, z], i) => { const d = Math.hypot(X - x, Z - z); if (d < bd) { bd = d; b = { k: 'pot', i, t: J.V.T[i] }; } }); const d = Math.hypot(X - SF_BOX[0], Z - SF_BOX[1]); if (d < Math.min(1.4, bd)) b = { k: 'box' }; return b; },
  label(J) { const p = this.spot(J), V = J.V; if (!p) return null; if (p.k === 'box') return V.got.length && !this.want(J) ? '放進箱子' : null; return V.got.length < V.ord[V.n].length ? '叼' : null; },
  act(J) {
    const V = J.V, p = this.spot(J), c = J.S.cat; if (!p) return; if (p.k === 'pot') { if (!this.want(J)) { SFX.play('nope'); J.pop('先送去箱子', c.x / TS, c.y / TS, 1.3, '#ffe08a', 15); return; } if (p.t !== this.want(J)) { V.beep = 0.8; SFX.tone(180, 0.22, { vol: 0.12, type: 'square' }); J.pop('嗶！順序不對', J.a.X, J.a.Z, 1.3, '#ff9a8a', 16); return; } V.got.push(p.t); V.wob = { i: p.i, t: 0.4 }; c.carry = V.got.map(t => ({ t })); SFX.play('pick'); J.pop(V.got.length >= V.ord[V.n].length ? '齊了！' : `${V.got.length}/${V.ord[V.n].length}`, c.x / TS, c.y / TS, 1.2, '#fff6e6', 15, 0.8); }
    else if (p.k === 'box' && V.got.length && !this.want(J)) { V.done += V.got.length; V.fly = { L: V.got.slice(), t: 0, x: c.x / TS, z: c.y / TS }; V.got = []; c.carry = []; V.n++; V.box = 0.5; SFX.play('buy'); J.pop('取件完成', J.a.X, J.a.Z, 1.35, '#8af0dc', 16); J.a.mood('heart', 0.8); if (V.n >= V.ord.length) { V.all = 1; V.end = 0.9; } }
  },
  tick(J, dt) {
    const V = J.V, a = J.a, c = J.S.cat; if (!V.all) J.left -= dt; for (const k of ['beep', 'box']) V[k] = Math.max(0, V[k] - dt); if (V.wob && (V.wob.t -= dt) <= 0) V.wob = null; if (V.fly && (V.fly.t += dt) > 0.5) V.fly = null; if (c.hits(J.S, c.x, c.y)) c.unstick(J.S); a.update(0);
    const w = this.want(J), i = w ? V.T.indexOf(w) : -1, P = i >= 0 ? SF_POTS[i] : SF_BOX, l = clamp((P[0] - a.X) / 2.5, -1, 1); a.act('sit', V.beep > 0 ? { np: 1.24, eo: 0.7, lid: 0.4, er: 0.6, el: 0.6, cam: 0.2, mo: 0.4, hr: Math.sin(J.t * 40) * 0.06 } : { np: 1.24, eo: 1, look: l }, 1.3, 2);
    if (V.all && (V.end -= dt) <= 0) J.finish(); else if (J.left <= 0) { J.left = 0; J.finish(); }
  },
  stars(J) { const V = J.V, d = V.done; J.line = V.all ? `三張單，剩 ${Math.floor(J.left)} 秒全部送完` : `送出 ${V.n} 張單`; return V.all && J.left >= 5 ? 3 : V.all || d >= 5 ? 2 : d >= 2 ? 1 : 0; },
  quit(J) { const S = J.S, c = S.cat; for (const k of J.V.blk) S.blocked.delete(k); c.carry = []; },
  end(J) { J.S.cat.carry = []; J.me.put(6.45, 13.35, 0, 'right'); },
  draw(J, F) {
    const V = J.V, cp = Math.cos(R3.pitch), w = this.want(J); SF_POTS.forEach(([x, z], i) => { const on = V.wob && V.wob.i === i ? Math.sin(V.wob.t * 40) * 0.5 : 0; pushSprite(F.sprites, ART.bucket(V.T[i], 'zinc', 3), x * TS + on, z * TS, { minLight: [0.66, 0.62, 0.58] }); shadowAt(F, x * TS, z * TS, 0.7, 0.28); if (J.ph === 'go' && V.T[i] === w) { const r = 0.5 + 0.05 * Math.sin(J.t * 6); for (let k = 0; k < 10; k++) { const q = k / 10 * TAU + J.t * 1.6; groundQuad(F.flat, x + Math.cos(q) * r, z + Math.sin(q) * r * 0.62, 0.12, 0.09, 0, [0.04, 0.2, 0.42, 0.7], 0.013); groundQuad(F.flat, x + Math.cos(q) * r, z + Math.sin(q) * r * 0.62, 0.085, 0.062, 0, [0.45, 0.92, 1, 1], 0.015); } } });
    sfPut(F, sfBoxMesh(), SF_BOX[0], 0, SF_BOX[1]); shadowAt(F, SF_BOX[0] * TS, SF_BOX[1] * TS + 0.6, 1.25, 0.6); V.ord.slice(0, V.n).flat().slice(-6).forEach((t, i) => pushSprite(F.sprites, ART.icon(t), (SF_BOX[0] - 0.3 + (i % 3) * 0.3) * TS, (SF_BOX[1] - 0.12 + Math.floor(i / 3) * 0.18) * TS, { lift: 0.36 * cp, minLight: [0.62, 0.58, 0.55] }));
    if (V.fly) { const u = clamp(V.fly.t / 0.45, 0, 1); V.fly.L.forEach((t, i) => pushSprite(F.over, ART.icon(t), lerp(V.fly.x, SF_BOX[0] - 0.2 + i * 0.2, u) * TS, lerp(V.fly.z, SF_BOX[1], u) * TS + 1, { lift: lerp(0.4, 0.4, u) + Math.sin(u * Math.PI) * 0.7 })); }
    // 藍色的導航線：從花喵到下一站（貼在地上）
    if (J.ph === 'go' && !V.all) { const c = J.S.cat, i = w ? V.T.indexOf(w) : -1, P = i >= 0 ? SF_POTS[i] : SF_BOX, x0 = c.x / TS, z0 = c.y / TS, L = Math.hypot(P[0] - x0, P[1] - z0), n = Math.floor(L / 0.32); for (let k = 1; k < n; k++) { const u = (k + (J.t * 3) % 1) / n; if (u > 0.94) continue; const X = lerp(x0, P[0], u), Z = lerp(z0, P[1], u), a = Math.min(1, u * 5); groundQuad(F.flat, X, Z, 0.13, 0.1, 0, [0.04, 0.2, 0.42, 0.75 * a], 0.013); groundQuad(F.flat, X, Z, 0.09, 0.068, 0, [0.45, 0.92, 1, a], 0.015); } }
  },
  over(J, g, W, H) {
    const V = J.V; if (J.ph !== 'go') return; const o = V.ord[V.n], U = Math.min(W, 460), y = sfTop(W, H) + 76, n = o ? o.length : 0, w = n * 54 + 26, x = W / 2; if (!o) return; g.save(); CT.box(g, x - w / 2, y - 27, w, 58, 12, V.beep > 0 ? '#ffd4cc' : '#fffaf0', 3.4); void U; o.forEach((t, i) => { const X = x + (i - (n - 1) / 2) * 54, on = i < V.got.length, cur = i === V.got.length; if (cur) { g.strokeStyle = '#3ab8e8'; g.lineWidth = 3; CM.rr(g, X - 23, y - 23, 46, 50, 9); g.stroke(); } CT.flower(g, t, X, y + 3 - (cur ? Math.abs(Math.sin(J.t * 4)) * 2 : 0), 66, 0, on ? 0.32 : 1); if (on) { g.strokeStyle = '#3f9a58'; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(X - 9, y + 2); g.lineTo(X - 2, y + 10); g.lineTo(X + 11, y - 8); g.stroke(); } if (i < n - 1) CM.text(g, X + 27, y + 1, '›', '#b09a90', 19, 1); }); g.restore();
  },
};
// 外送箱：打開的紙箱
function paintCarton(w, h, o = {}) { const [c, g] = cvs(w, h); g.fillStyle = o.dark ? '#8a6238' : '#cf9e62'; g.fillRect(0, 0, w, h); const R = rng(5); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(90,56,24,${0.03 + R() * 0.05})`; g.fillRect(0, R() * h, w, 1 + R() * 1.5); } if (o.tape) { g.fillStyle = 'rgba(255,240,200,0.55)'; g.fillRect(w * 0.42, 0, w * 0.16, h); } if (o.paw) { g.fillStyle = '#7a4c22'; const x = w * 0.5, y = h * 0.56, r = h * 0.13; g.beginPath(); g.ellipse(x, y + r * 0.6, r * 1.15, r * 0.95, 0, 0, 7); g.fill(); for (const [a, b] of [[-1.35, -0.55], [-0.5, -1.25], [0.5, -1.25], [1.35, -0.55]]) { g.beginPath(); g.ellipse(x + a * r, y + b * r, r * 0.42, r * 0.52, 0, 0, 7); g.fill(); } } g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); return c; }
const sfBoxMesh = () => sfMesh('carton', m => { const F2 = { img: paintCarton(150, 72, { paw: 1 }) }, S = { img: paintCarton(120, 72) }, D = { img: paintCarton(140, 110, { dark: 1 }) }, W2 = 0.52, D2 = 0.4, H2 = 0.4, L = { img: paintCarton(150, 40) }; m.box(-W2, 0, -D2, W2, H2, D2, { front: F2, left: S, right: S, back: F2 }); m.quad(D.img, [-W2, H2 * 0.55, -D2], [W2, H2 * 0.55, -D2], [W2, H2 * 0.55, D2], [-W2, H2 * 0.55, D2], [0, 1, 0]); const q = 0.17, d = 0.12; m.quad(L.img, [-W2, H2, D2], [W2, H2, D2], [W2 + 0.02, H2 - d, D2 + q], [-W2 - 0.02, H2 - d, D2 + q], [0, 0.8, 0.6]); m.quad(L.img, [-W2 - q, H2 - d + 0.14, -D2], [-W2, H2, -D2], [-W2, H2, D2], [-W2 - q, H2 - d + 0.14, D2], [-0.6, 0.8, 0]); m.quad(L.img, [W2, H2, -D2], [W2 + q, H2 - d + 0.14, -D2], [W2 + q, H2 - d + 0.14, D2], [W2, H2, D2], [0.6, 0.8, 0]); m.quad(S.img, [W2, H2, -D2 + 0.001], [-W2, H2, -D2 + 0.001], [-W2, 0.2, -D2 + 0.001], [W2, 0.2, -D2 + 0.001], [0, 0, 1]); });
