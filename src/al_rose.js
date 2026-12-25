// ================= 顧店 2：荊棘「貓跑唱片」 =================
// 唱機的馬達壞了。花喵站到唱片上面跑：跑得快，歌就快；慢下來，歌就慢。
//   ・來的每個人心裡都有一朵烏雲。讓唱片的速度，跟他的心跳一樣，烏雲就會慢慢散掉
//   ・按住＝跑快、放開＝慢下來。最後一位客人，是 Rose 姐自己
const RW = { x: 4.3, z: 9.42, h: 0.99, r: 0.5, seat: [4.3, 8.36] };
const RW_G = [
  { k: 'cust2', a: '……今天，是上班的最後一天。', b: '明天可以睡到中午了！', f: t => 0.3 + Math.sin(t * 0.9) * 0.06 },
  { k: 'aman', a: '他又忘記了！結婚紀念日！', b: '……算了。我自己買給自己。', f: (t, p) => lerp(0.84, 0.46, p) + Math.sin(t * 2.2) * 0.05 },
  { k: 'student', a: '她說……當朋友就好。', b: '當朋友，也可以送花吧。', f: t => 0.44 + Math.sin(t * 1.3) * 0.17 },
  { k: 'coupleB', a: '我、我等一下要跟她求婚。', b: '好！我去了！！', f: t => 0.6 + (Math.sin(t * 1.7) > 0 ? 0.16 : -0.14) },
  { k: 'teacher', a: '孩子們今天畢業了。教室好安靜。', b: '每個人，都要送一枝。', f: t => 0.36 + Math.sin(t * 0.8) * 0.15 },
  { k: 'chief', a: '退休以後，都不知道要去哪裡。', b: '先回家，把花插起來。', f: t => 0.27 + Math.max(0, Math.sin(t * 1.1)) * 0.26 },
  { k: 'fen', a: '值了三天班……心還在跑。', b: '呼……跳慢一點了。', f: (t, p) => lerp(0.9, 0.3, p) + Math.sin(t * 2) * 0.04 },
  { k: 'shopB', a: '那封信，我不敢寄出去。', b: '夾在花裡面好了。', f: t => 0.52 + Math.sin(t * 1.6) * 0.2 },
];
const RW_ROSE = { k: 'm_rose', a: '……放那首。', b: '……聽完了。原來這麼短。', f: (t, p) => 0.4 + Math.sin(t * 1.15) * 0.13 };
AL.rose = {
  pitch: '唱機的馬達壞了。站到唱片上跑：按住跑快、放開慢下來，讓歌的速度跟客人的心跳一樣。', unit: '撫平的心', time: 62, cat: [RW.x, RW.z, RW.h], song: 'none', calm: 'mhush', next: ['陪 2 個人聽完', '陪 4 個人聽完', '陪 6 個人聽完'], fail: '歌還沒聽完……再試一次！', desk: { x: 5.24, z: 9.42, h: 0.865, zm: 0.78, psi: 0.3 },
  deal: ['……合作可以。但是玫瑰的刺，不准拔。', 'calm', 'cross'], rule: ['玫瑰的刺不准拔', '唱片要轉到最後', '下雨天，兩隻貓都要進屋'], term: ['她看都沒看就簽了，字很漂亮。', '「第三條，是刺刺加的。」她說。'], last: ['……下次來，不用挑半夜。', 'smile', 'cross'],
  bumps: () => [],
  set(hm) {
    hm.rec = { on: false, t: 9, len: 38 }; hm.load = hm.lift = 0; hm.pots = []; hm.trail = []; hm.toys = []; hm.flowers = hm.flowers.filter(f => f.id !== 'ro1'); hm.v = 0; hm.ph2 = 0; hm.heal = 0; hm.gi = 0; hm.gust = null; hm.puffs = []; hm.w2 = 0;
    hm.mas = hm.man('m_rose', 2.4, 9.55, { rest: ['calm', 'cross'], ang: 0.9 }); hm.lady = hm.man('meiling', 6.2, 9.9, { rest: ['smile', 'idle'], ang: 2.2 }); hm.pal.put(5.32, 9.3, 0.86, 'left'); hm.pal.home = p => { p.oc.play = { n: 'loaf', o: { cam: 0.4, look: -0.5, lid: 0.3, eo: p.t % 5 < 0.15 ? 0.04 : 0.85 }, psi: 2.5, k: 1.3 }; }; hm.shotAt(4.3, 8.6, 1.12, 8.3, 1.2);
  },
  reset(hm) { hm.v = 0; hm.heal = 0; hm.gi = 0; hm.hold2 = 0; hm.inT = 0; hm.swap = 0; hm.fin = 0; hm.last2 = 0; hm.folk = hm.folk.filter(n => !n.guest); hm.gust = null; if (hm.roseUp) { hm.roseUp = 0; Object.assign(hm.mas, { x: 2.4 * TS, y: 9.55 * TS, script: null }); } },
  // 在唱片上跑
  run(hm, dt) {
    const c = hm.cat, v = hm.v; c.x = RW.x * TS; c.y = RW.z * TS; c.h = RW.h; c.top = true; hm.spin = (hm.spin || 0) + dt * (0.4 + v * 9) * (v > 0.02 ? 1 : 0); if (v < 0.06) { c.play = { n: 'stand', o: { cam: 0.4, np: 0.7 }, psi: 0, k: 1.8 }; return; }
    hm.gp = (hm.gp || 0) + dt * (0.8 + v * 2.1); const wb = Math.sin(hm.t * 7) * Math.max(0, v - 0.75) * 0.5; c.play = { n: 'stand', o: v > 0.62 ? gaitRun(hm.gp * 1.1, 0.72, { cam: 0.15, hr: wb }) : gaitWalk(hm.gp, 0.86, { cam: 0.25, smile: hm.inK > 0.5 ? 0.6 : 0 }, { tr: clamp((v - 0.25) / 0.35, 0, 1) }), psi: 0, k: 9 };
  },
  *intro(hm, n) {
    const M = hm.mas, E = hm.lady, c = hm.cat, W = this; hm.rwOn = () => W.run(hm, 0.016);
    if (n) { yield* hm.say(M, pick(['……來了。馬達還是壞的。', '……今天的客人，心情都不好。', '……跑慢一點，也沒關係。']), 'calm', 'cross', 1.6); return; }
    c.x = 5.5 * TS; c.y = 11.0 * TS; c.h = 0; c.top = false; const sit = () => { c.play = { n: 'sit', o: { look: -0.4, lookup: 0.5 }, psi: 2.4, k: 1.4 }; }; M.face(0.35, E); E.face(2.9, M);
    yield* hm.hold(0.4, sit); E.talk('Rose 姐，我想在店裡放妳的玫瑰。', 2.3); E.do('smile', 'please', 2.3); yield* hm.hold(2.0, sit); M.talk('……今天不行。唱機壞了。', 2.1); M.do('sad', 'cross', 2.2); yield* hm.hold(1.9, sit); M.talk('沒有歌，來買花的人會哭。', 2.2); M.do('sad', 'cross', 2.2); yield* hm.hold(2.0, sit); M.see = E.see = c; M.face(0.7, c); E.face(2.4, c);
    CATV.say('mew', { vol: 0.6 }); yield* hm.hold(0.5, sit); yield* spHop(hm, RW.x, RW.z, RW.h); c.dir = 'right'; let u = 0; hm.v = 0; yield* hm.hold(2.6, dt => { u += dt; hm.v = Math.min(0.5, u * 0.3); W.run(hm, dt); W.music(hm, dt); }); M.talk('……轉了。', 1.6); M.do('shock', 'idle', 1.6); yield* hm.hold(1.6, dt => { W.run(hm, dt); W.music(hm, dt); }); E.talk('花喵……在跑唱片？！', 1.8); E.do('shock', 'mouth', 1.8); yield* hm.hold(1.7, dt => { W.run(hm, dt); W.music(hm, dt); }); M.see = E.see = null; M.face(0.6); E.face(2.5);
  },
  *teach(hm) {
    const W = this; W.guest(hm); while (!hm.gust.ok) { const dt = yield; hm.v = Math.max(0, hm.v - dt * 0.4); W.run(hm, dt); W.music(hm, dt); W.cloud(hm, dt); } if (alS(hm.run, 'rose').n) return; hm.hint = '按住：跑快。放開：慢下來'; let ok = 0; while (ok < 1.1) { const dt = yield; W.drive(hm, dt); if (hm.t && hm.hold2 && !hm.told) { hm.told = 1; hm.hint = '把指針留在他的心跳裡'; } if (hm.inK > 0.5) ok += dt; } hm.hint = null;
  },
  start(hm) { hm.score = 0; },
  guest(hm) {
    const last = hm.ph === 'play' && hm.tml < 17 && !hm.roseUp, G = last ? RW_ROSE : RW_G[hm.gi++ % RW_G.length]; hm.heal = 0; hm.gt2 = 0; hm.G = G; let n; if (last) { hm.roseUp = 1; n = hm.mas; n.ok = 0; n.psi = undefined; n.rest = ['sad', 'idle']; n.script = (function* () { yield* n.stroll([[2.15, 8.5], RW.seat], 1.1); n.ang = Math.PI / 2; n.ok = 1; })(); }
    else { n = hm.man(G.k, 1.55, 13.9, { rest: ['sad', 'droop'] }); n.guest = 1; n.script = (function* () { yield* n.stroll([[1.7, 11.6], [1.95, 8.5], RW.seat], 3.1); n.ang = Math.PI / 2; n.ok = 1; })(); } n.script.next(); n.say1 = 0; hm.gust = n; hm.puffs = Array.from({ length: 9 }, (_, i) => ({ a: i * 0.7, r: 0.16 + (i % 3) * 0.05, o: Math.random() * 6 }));
  },
  drive(hm, dt) {
    const g = hm.gust, G = hm.G, t = hm.v; hm.v = clamp(t + (hm.hold2 ? dt * (0.72 - t * 0.2) : -dt * (0.3 + t * 0.34)), 0, 1); this.run(hm, dt); this.music(hm, dt); this.cloud(hm, dt); if (hm.swap > 0) { hm.swap -= dt; hm.inK = Math.max(0, hm.inK - dt * 4); if (hm.swap <= 0) this.guest(hm); return; } if (!g || !g.ok) { hm.inK = 0; return; }
    if (!g.say1) { g.say1 = 1; g.talk(G.a, 2.2); } hm.gt2 += dt; hm.zn = clamp(G.f(hm.gt2, hm.heal), 0.12, 0.92); const w = 0.115 + ((hm.run.upg && hm.run.upg.gentle) || 0) * 0.02, d = Math.abs(hm.v - hm.zn), on = d < w; hm.zw = w; hm.inK = clamp((hm.inK || 0) + (on ? dt * 5 : -dt * 5), 0, 1); hm.heal = clamp(hm.heal + (on ? dt / 5.6 * (1.25 - d / w * 0.45) : -dt / 26), 0, 1); g.rest = hm.heal < 0.35 ? ['sad', 'droop'] : hm.heal < 0.75 ? ['calm', 'idle'] : ['smile', 'cheeks'];
    hm.hbT = (hm.hbT || 0) - dt; if (hm.hbT <= 0) { hm.hbT = lerp(1.05, 0.42, hm.zn); hm.hb = 1; SFX.tone(62, 0.1, { type: 'sine', vol: 0.12, to: 42 }); } hm.hb = Math.max(0, (hm.hb || 0) - dt * 3.4);
    if (hm.heal >= 1) this.done1(hm, g, G);
  },
  done1(hm, g, G) {
    hm.score++; hm.burst = { t: 0, x: g.x / TS, z: g.y / TS }; SFX.play('heart'); vibrate([20, 40, 30]); g.see = null; g.talk(G.b, 2.2); g.do('happy', 'clap', 0.9); hm.fx.hearts(g.x, g.y - 14, 6); hm.swap = 0.75; hm.gust = null; if (g === hm.mas) { hm.fin = 1; hm.swap = 0; hm.over2 = false; g.rest = ['tender', 'idle']; hm.tml = Math.min(hm.tml, 2.2); return; }
    g.rest = ['happy', 'hold']; g.bq = { stems: ['rose', 'rose', 'rose'], paper: hm.score % 2 ? 'black' : 'kraft', ribbon: 'red' }; g.script = (function* () { yield* g.wait(0.3); yield* g.stroll([[6.45, 8.46], [6.75, 10.7], [6.95, 14.4]], 2.6); g.gone2 = 1; })(); g.script.next();
  },
  play(hm, dt) { this.drive(hm, dt); if (hm.fin) { hm.v = Math.max(0.36, hm.v); } },
  // 歌：速度、音高都跟著唱片
  music(hm, dt) {
    const v = hm.v; if (v < 0.05) return; const p0 = hm.ph2, S = [0, 7, 12, 16, 12, 7, -3, 4, 9, 12, 9, 4, -7, 0, 5, 9, 5, 0, -5, 2, 7, 11, 7, 2], T = [76, 0, 0, 79, 0, 77, 76, 0, 72, 0, 0, 0, 74, 0, 0, 77, 0, 76, 74, 0, 71, 0, 67, 0]; hm.ph2 += dt * (1.6 + v * 8.4); const a = Math.floor(p0), b = Math.floor(hm.ph2); if (a === b) return; const i = b % 24, pk = Math.pow(2, (v - 0.45) * 0.62), f = m => 440 * Math.pow(2, (m - 69) / 12) * pk, vol = 0.05 + 0.03 * (hm.inK || 0); SFX.tone(f(48 + S[i]), 0.34, { vol: vol * 0.8, type: 'triangle' }); if (T[i]) { SFX.tone(f(T[i]), 0.5, { vol, type: 'triangle', vib: 5 }); if (hm.inK > 0.6) SFX.tone(f(T[i] - 5), 0.5, { vol: vol * 0.5, type: 'sine' }); } if (i % 3 === 0) SFX.noise(0.03, { vol: 0.012, freq: 4200 });
  },
  cloud(hm, dt) { if (hm.burst && (hm.burst.t += dt) > 1.3) hm.burst = null; },
  input(hm, t, e) { if (t === 'down' || (t === 'key' && [' ', 'enter', 'arrowup', 'arrowright', 'e'].includes(e))) hm.hold2 = 1; else if (t === 'up' || t === 'keyup') hm.hold2 = 0; },
  stars: hm => (hm.score >= 6 ? 3 : hm.score >= 4 ? 2 : hm.score >= 2 ? 1 : 0),
  *end(hm) { hm.hold2 = 0; hm.inK = 0; const g = hm.gust, W = this; hm.gust = null; hm.puffs = []; if (g && g !== hm.mas) { g.talk('……謝謝。我好一點了。', 1.8); g.rest = ['smile', 'idle']; g.script = (function* () { yield* g.stroll([[6.45, 8.46], [6.75, 10.7], [6.95, 14.4]], 2.4); g.gone2 = 1; })(); g.script.next(); } yield* hm.hold(1.5, dt => { hm.v = Math.max(0, hm.v - dt * 0.6); W.run(hm, dt); W.music(hm, dt); W.cloud(hm, dt); }); },
  *react(hm, st) {
    const M = hm.mas, c = hm.cat, idle = () => { c.play = { n: 'sit', o: { cam: 0.7, smile: 0.5 }, psi: 1.1, k: 1.4 }; }, say = function* (s, m, g, t) { M.peekSay = null; M.talk(s, t + 0.4); M.do(m, g, t + 0.5); yield* hm.hold(t, idle); }; M.see = c; M.rest = ['calm', 'cross'];
    if (hm.fin) { yield* say('那天，新郎沒有來。', 'sad', 'idle', 1.9); yield* say('今天，剛好十二年。……你來了。', 'tender', 'cheeks', 2.2); } else if (st >= 2) yield* say('……沒有人哭著走出去。', 'smile', 'cross', 1.9); else if (st) yield* say('……還可以。', 'calm', 'cross', 1.6); else yield* say('……跑太急了。再聽一次。', 'calm', 'cross', 1.9);
  },
  *toDesk(hm) { const c = hm.cat; c.play = null; yield* spHop(hm, 4.72, 9.62, 0.86); hm.pal.home = null; hm.pal.put(3.4, 9.35, 0.86, 'right'); if (hm.roseUp) return; },
  env: (hm, E) => Object.assign({}, E, { amb: [0.24, 0.155, 0.19], sunCol: [0.34, 0.22, 0.24], sunDir: [-0.5, 0.75, 0.45] }),
  draw(hm, F, L) {
    const t = hm.t, G = hm.rwp || (hm.rwp = rwDeck()), n = 48, i = Math.floor((((hm.spin || 0) % TAU) / TAU) * n) % n, lit = p => F.lit.push({ mesh: p.mesh, img: p.img, sh: true, o: { off: [RW.x, 0.86, RW.z], minLight: [0.26, 0.2, 0.22] } }); G.box.forEach(lit); lit(G.disc[i]); shadowAt(F, RW.x * TS, RW.z * TS, 1.4, 0.7, 0.8, 0.865); for (const q of hm.folk) if (q.bq && !q.hidden) alBouquet(F, q, q.bq);
    L.push({ x: 4.3, y: 2.1, z: 9.2, r: 3.6, c: [0.42 + 0.12 * (hm.inK || 0), 0.24, 0.2], pri: 9 }, { x: 4.3, y: 1.5, z: 7.9, r: 2.2, c: [0.16, 0.08, 0.12], pri: 7 }); if (hm.inK > 0) glowQuad(F.glow, RW.x, 1.15, RW.z, 0.9, [1, 0.5, 0.6, 0.14 * hm.inK]);
    // 心裡的烏雲
    const g = hm.gust; if (g && !g.hidden) { const k = 1 - hm.heal, X = g.x / TS, Z = g.y / TS + 0.05; for (const p of hm.puffs) { const s = p.r * (0.35 + k), y = 1.95 + Math.sin(p.a * 3 + t * 0.8) * 0.1 + (p.a % 1.4) * 0.12; glowQuad(F.soft, X + Math.cos(p.a * 1.9 + t * 0.3) * 0.42 * (0.4 + k * 0.6), y, Z, s * 2.1, [lerp(0.95, 0.2, k), lerp(0.6, 0.18, k), lerp(0.72, 0.3, k), 0.75 * Math.min(1, k * 3)]); } if (k > 0.3) for (let j = 0; j < 6; j++) { const u = (t * 1.5 + j / 6) % 1; glowQuad(F.soft, X + (j - 2.5) * 0.13, 1.85 - u * 0.55, Z + 0.06, 0.022, [0.62, 0.74, 1, 0.8 * k * (1 - u)]); } }
    const b = hm.burst; if (b) for (let j = 0; j < 26; j++) { const a = j * 2.4, u = b.t / 1.3, r = (0.3 + (j % 5) * 0.16) * smooth(Math.min(1, u * 2)); glowQuad(F.soft, b.x + Math.cos(a) * r, 1.95 + Math.sin(a) * r * 0.6 - u * u * 1.5, b.z + 0.1, 0.05, [0.95, 0.16, 0.26, 1 - u]); }
    if (hm.v > 0.1) for (let j = 0; j < 3; j++) { const u = (t * (0.4 + hm.v * 0.5) + j / 3) % 1; pushSprite(F.sprites, rwNote(j), (7.3 - u * 1.2 + Math.sin(u * 6 + j) * 0.12) * TS, 9.7 * TS, { lift: (1.2 + u * 1.1) * Math.cos(R3.pitch), unlit: 0.8, alpha: 0.9 * Math.sin(u * Math.PI) }); }
  },
  over(hm, g, W, H) {
    if (hm.ph !== 'play' && hm.ph !== 'teach') return; const wd = W > H, cx = W / 2, cy = wd ? H - 60 : H - 150, w = Math.min(340, W * 0.8), x0 = cx - w / 2, X = v => x0 + v * w, q = hm.gust && hm.gust.ok, z = hm.zn || 0.3, zw = hm.zw || 0.11;
    g.save(); g.fillStyle = 'rgba(26,10,20,0.78)'; CM.rr(g, x0 - 16, cy - 27, w + 32, 54, 27); g.fill(); g.strokeStyle = 'rgba(255,150,160,0.5)'; g.lineWidth = 2; g.stroke(); g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 1.5; for (let i = 0; i <= 16; i++) { const x = X(i / 16); g.beginPath(); g.moveTo(x, cy + 14); g.lineTo(x, cy + (i % 4 ? 19 : 23)); g.stroke(); }
    if (q) { const b = hm.hb || 0; const gr = g.createLinearGradient(X(z - zw), 0, X(z + zw), 0); gr.addColorStop(0, 'rgba(255,90,120,0.25)'); gr.addColorStop(0.5, hm.inK > 0.5 ? '#ff9ab0' : '#f0526e'); gr.addColorStop(1, 'rgba(255,90,120,0.25)'); g.fillStyle = gr; CM.rr(g, X(z - zw), cy - 14 - b * 3, zw * 2 * w, 25 + b * 6, 12); g.fill(); g.fillStyle = '#fff'; const s = 8 + b * 3, hx = X(z), hy = cy - 3; g.beginPath(); g.moveTo(hx, hy + s * 0.9); g.bezierCurveTo(hx - s * 1.7, hy - s * 0.2, hx - s * 0.8, hy - s * 1.3, hx, hy - s * 0.42); g.bezierCurveTo(hx + s * 0.8, hy - s * 1.3, hx + s * 1.7, hy - s * 0.2, hx, hy + s * 0.9); g.fill(); }
    { const x = X(hm.v); g.strokeStyle = '#2a0e1a'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, cy - 25); g.lineTo(x, cy + 21); g.stroke(); g.strokeStyle = '#ffe27a'; g.lineWidth = 4; g.stroke(); alPaw(g, x, cy - 35, 13, '#ffe27a', 0); } CM.text(g, x0 + 4, cy - 40, '慢', '#d8c0d0', 13, 1); CM.text(g, x0 + w - 4, cy - 40, '快', '#d8c0d0', 13, 1);
    if (q) { const [hx, hy] = hm.headAt(hm.gust), r = 15; g.lineWidth = 6; g.strokeStyle = 'rgba(20,8,20,0.6)'; g.beginPath(); g.arc(hx + 46, hy + 6, r, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#ff8fa8'; g.beginPath(); g.arc(hx + 46, hy + 6, r, -Math.PI / 2, -Math.PI / 2 + TAU * hm.heal); g.stroke(); }
    if (!hm.hint) CM.text(g, cx, cy + 46, hm.hold2 ? '跑！' : '按住畫面＝跑快', '#f0d0dc', 13, wd ? 0 : 0.8); g.restore(); if (hm.hint) alHint(g, W, H, hm.hint);
  },
};
function alHint(g, W, H, s, k = 0.19) { const y = H * k; g.save(); g.font = `900 17px ${BOLD_FONT}`; const w = g.measureText(s).width + 34; g.fillStyle = 'rgba(28,18,44,0.86)'; CM.rr(g, W / 2 - w / 2, y - 20, w, 40, 20); g.fill(); g.restore(); CM.text(g, W / 2, y + 1, s, '#fff3c8', 17, 1); }
// 大唱盤：木頭盒子、會轉的唱片（先做好四十八個角度）
function rwDeck() {
  const wood = hmCv(1.5, 0.12, (g, w, h) => { g.fillStyle = '#6a2f28'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8aa50'; g.fillRect(0, 0.012, w, 0.012); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(30,8,8,0.2)'; g.fillRect(i * 0.18, 0, 0.06, h); } }, 180), top = hmCv(1.5, 1.14, (g, w, h) => { g.fillStyle = '#7a382e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8aa50'; g.lineWidth = 0.015; g.strokeRect(0.03, 0.03, w - 0.06, h - 0.06); g.fillStyle = '#2a1418'; g.beginPath(); g.arc(w / 2, h / 2, 0.525, 0, 7); g.fill(); g.fillStyle = '#d8aa50'; g.beginPath(); g.arc(w - 0.13, 0.16, 0.06, 0, 7); g.fill(); g.strokeStyle = '#e8d8c0'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(w - 0.13, 0.16); g.lineTo(w - 0.16, 0.62); g.lineTo(w - 0.3, 0.76); g.stroke(); }, 200);
  const rec = hmCv(1.04, 1.04, (g, w) => { const c = w / 2; g.fillStyle = '#17131c'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill(); for (let r = 0.2; r < 0.5; r += 0.014) { g.strokeStyle = `rgba(255,255,255,${0.05 + 0.05 * Math.sin(r * 90)})`; g.lineWidth = 0.005; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); } for (const a of [0.4, 0.4 + Math.PI]) { g.fillStyle = 'rgba(255,220,230,0.16)'; g.beginPath(); g.moveTo(c, c); g.arc(c, c, 0.5, a, a + 0.34); g.fill(); } g.fillStyle = '#c8203a'; g.beginPath(); g.arc(c, c, 0.18, 0, 7); g.fill(); g.fillStyle = '#ffe9d0'; g.save(); g.translate(c, c); g.scale(0.01, 0.01); g.font = `900 9px ${BOLD_FONT}`; g.textAlign = 'center'; g.fillText('那首歌', 0, -5); g.restore(); g.beginPath(); g.arc(c, c, 0.018, 0, 7); g.fill(); }, 260);
  const m = new MeshBuilder(); m.box(-0.75, 0, -0.42, 0.75, 0.11, 0.42, { front: { img: wood }, left: { img: wood }, right: { img: wood }, back: { img: wood }, top: { img: top } }); const box = m.build(), disc = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU, b = new MeshBuilder(), P = (u, v) => [(u * Math.cos(a) - v * Math.sin(a)) * 0.4, 0.122, (u * Math.sin(a) + v * Math.cos(a)) * 0.4]; b.quad(rec, P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), [0, 1, 0]); return b.build()[0]; }); return { box, disc };
}
function rwNote(i) { const id = 'rwnote' + i; if (TEX[id]) return TEX[id]; const c = makeCanvas(56, 64), g = c.getContext('2d'); g.font = `900 46px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = '#2a0e1a'; g.strokeText('♪♫♩'[i], 28, 34); g.fillStyle = ['#ff9ab0', '#ffe0a0', '#ffffff'][i]; g.fillText('♪♫♩'[i], 28, 34); return (TEX[id] = { img: c, w: 0.3, h: 0.34, lift: -0.17 }); }
MUSIC.M.mhush = MUSIC.M.mhush || { bpm: 58, ch: [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 56]], sc: [69, 71, 72, 76], d: 0.2, w: 'sine', v: 0.04, pad: 0.022 };
