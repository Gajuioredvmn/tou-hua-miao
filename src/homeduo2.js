// ================= 橘貓在四個家裡能做的事 =================
// 每一件都是兩份劇本：橘貓的（… Cat）和那個人的（… Her／Him）。那個人這段時間只看著橘貓，花喵就趁現在。
const duSeat = (hm, n, s) => n.at === s && n.sitK > 0.9 && n.state === 'live' && !n.peek && !n.pin && !n.hidden && !hm.held && !(n.susp > 0.35);   // 他好好地坐在那裡嗎
const duN = (hm, id) => (hm.S.duo && hm.S.duo[id]) || 1;   // 這一招在這個家用過幾次了
// 照著時間表演：L＝[[幾秒開始, 表情, 動作, 台詞, 其他], …]
function* duBeats(n, T, L, f) { let t = 0, i = -1; while (t < T) { const dt = yield; t += dt; if (n.sitK > 0 || n.wantSit) n.seatStep(dt); let j = 0; for (let k = 0; k < L.length; k++) if (t >= L[k][0]) j = k; if (j !== i) { i = j; if (L[i][3]) n.talk(L[i][3], 2.3); } n.feel(L[i][1], L[i][2]); if (f) f(dt, t, L[i]); } }

// ---------- 新的動作 ----------
Object.assign(GEST, {
  sofaL: t => ({ feet: { lx: 5.2, rx: 5.2, ly: 2.4, ry: 2.4, lz: -2.7, rz: 2.7 }, L: [6.0, 17.4, -8.6], R: [6.8, 17.8, 1.6], sd: -0.3 + Math.sin(t * 3) * 0.02, pz: -3.2, hr: -0.16, hp: 0.08, ln: 0.06 }),
  sofaR: t => ({ feet: { lx: 5.2, rx: 5.2, ly: 2.4, ry: 2.4, lz: -2.7, rz: 2.7 }, L: [6.8, 17.8, -1.6], R: [6.0, 17.4, 8.6], sd: 0.3 + Math.sin(t * 3) * 0.02, pz: 3.2, hr: 0.16, hp: 0.08, ln: 0.06 }),
  lapcat: t => { const s = Math.sin(t * 2.4); return { feet: { lx: 5.2, rx: 5.2, ly: 2.4, ry: 2.4, lz: -2.7, rz: 2.7 }, L: [6.6, 18.8, -6.0], R: [9.2 + s * 0.9, 25.4 - Math.abs(s) * 0.7, 2.4 + s * 1.6], ro: 1, hp: -0.3, gy: -0.9, ln: 0.05 }; },
  deskpet: t => { const s = Math.sin(t * 2.4); return { feet: { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }, L: [10.2, 21.2, -3.8], lo: 1, R: [14 + s * 0.4, 35.2 + s * 0.6, 13 + s * 0.6], ro: 1, ln: 0.24, tw: -0.35, hp: -0.06, prop: 'hphones' }; },
  deskstop: t => ({ feet: { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }, L: [6.4, 27.4, -9.6], R: [6.4, 27.4, 9.6], hL: 'open', hR: 'open', ln: -0.12, sh: 0.8, prop: 'hphones' }),
  petlow: t => { const s = Math.sin(t * 2.6); return { feet: { lx: -9, rx: -9, lz: -4, rz: 4 }, py: -6.4, px: -4.5, ln: 0.5, hp: 0.16, L: [8.6, 17.6, -6.4], R: [13.4 + s * 1.0, 31.2 - Math.abs(s) * 0.9, 1.6 + s * 0.6], ro: 1 }; },
  lettercat: t => { const s = Math.sin(t * 2.2); return { feet: { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }, L: [10.4, 21.6, -5.4], R: [16.6 + s * 0.8, 28.8 - Math.abs(s) * 0.7, 2.4 + s * 1.4], ro: 1, ln: 0.36, hp: -0.12, gy: -0.8 }; },
  listen: t => ({ L: [7.0, 24.6, -2.0], R: [7.4, 25.6, 2.2], lo: 1, ro: 1, hr: 0.1, hp: -0.04, sd: Math.sin(t * 0.9) * 0.05 }),
});
Object.assign(HAND_OF, { lapcat: ['flat', [0, -1, 0], [1, -0.25, 0]], deskpet: ['flat', [0, -1, 0], [1, -0.2, 0.2]], petlow: ['flat', [0, -1, 0], [1, -0.35, 0]], lettercat: ['flat', [0, -1, 0], [1, -0.25, -0.2]] });
WEAR.wsock = (() => { const H = homeLook('wang'); return Object.assign({}, H, { kit: H.kit.filter(p => !/^slip_/.test(p[0])) }); })();   // 拖鞋被叼走了：只剩白襪子
HM_TOY.torch = g => { g.fillStyle = '#c8323e'; CM.rr(g, -0.17, -0.1, 0.22, 0.08, 0.02); g.fill(); g.stroke(); g.fillStyle = '#3a3f4c'; g.beginPath(); g.moveTo(0.04, -0.105); g.lineTo(0.12, -0.135); g.lineTo(0.12, 0.015); g.lineTo(0.04, -0.015); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(0.125, -0.06, 0.022, 0.07, 0, 0, 7); g.fill(); g.stroke(); };
HM_TOY.slip = g => { g.fillStyle = '#f7e3ea'; g.beginPath(); g.ellipse(0, -0.035, 0.155, 0.04, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ef86ab'; g.beginPath(); g.moveTo(-0.15, -0.05); g.quadraticCurveTo(-0.15, -0.15, -0.06, -0.14); g.quadraticCurveTo(0.03, -0.13, 0.035, -0.045); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (const [x, y] of [[-0.09, -0.12], [-0.05, -0.128], [-0.07, -0.1]]) { g.beginPath(); g.arc(x, y, 0.026, 0, 7); g.fill(); } g.fillStyle = '#ffd25a'; g.beginPath(); g.arc(-0.07, -0.113, 0.014, 0, 7); g.fill(); };

// ================= 王太太的家 =================
// 擋電視：從茶几跳到電視上面坐著，尾巴垂在螢幕前面。她往哪邊歪，尾巴就甩到哪邊
function* tvCat(D, hm) {
  const w = hm.wang, o = D.oc; if (!(yield* D.go(3.35, 14.88, 72)) || D.brk) return; yield* D.leap(3.35, 13.86, 0.67); if (D.brk) return; if (!duSeat(hm, w, hm.seat) || !hm.tv.on) { D.say('咦？'); return; }
  yield* D.leap(3.6, 15.6, 1.62, { dur: 0.5, top: 0.42 }); if (D.brk) return; D.onTv = 1; const T = 13 * D.mul; D.timer(T); D.lean = 0; D.take(w, tvHer(w, hm, D, T)); D.onQuit = () => { D.onTv = 0; };
  while (D.got() && !D.brk) { const dt = yield, dx = 3.6 + D.lean * 0.4 - D.X; if (Math.abs(dx) > 0.03) { o.play = null; o.moving = true; o.running = false; o.dir = dx > 0 ? 'right' : 'left'; o.x += clamp(dx * TS, -18 * dt, 18 * dt); } else { o.moving = false; const k = Math.sin(D.t * 2.4); o.play = { n: 'sit', o: { np: 1.02, hp: 0.12, eo: D.left < T * 0.5 ? 0.05 : 0.5, arc: 0.8, lid: 0.3, ty: k * 0.9, tb: -0.5, hr: k * 0.07, smile: 1 }, psi: Math.PI / 2 - D.lean * 0.3, k: 1.3 }; } } D.onQuit(); D.onQuit = null;
}
function* tvHer(w, hm, D, T) {
  const L = duN(hm, 'tv') < 2 ? [[0, 'shock', 'sofa', '欸？哪裡來的橘貓？', 0], [2.6, 'doubt', 'sofaL', '尾巴……尾巴擋到了啦！', -1], [5.3, 'worry', 'sofaR', '欸欸欸，正精彩耶！', 1], [8.0, 'doubt', 'sofaL', '你是故意的吧？', -1], [10.6, 'laugh', 'sofaR', '哈哈，還會跟著我動！', 1], [13.6, 'smile', 'sofaL', '（往左）', -1], [16, 'laugh', 'sofaR', '（往右）', 1]]
    : [[0, 'smile', 'sofa', '又是你啊，小橘子。', 0], [2.4, 'doubt', 'sofaR', '借過借過，讓我看一下。', 1], [5.0, 'laugh', 'sofaL', '好啦，這邊總可以了吧？', -1], [7.8, 'worry', 'sofaR', '啊！他們要相認了啦！', 1], [10.4, 'laugh', 'sofaL', '你比電視還好看，行了吧。', -1], [13.4, 'smile', 'sofaR', '（往右）', 1], [16, 'laugh', 'sofaL', '（往左）', -1]];
  let lt = 0, to = 0; w.setEmote('q', 1.2); SFX.play('q'); yield* duBeats(w, T, L, (dt, t, b) => { if (b[4] !== to) { to = b[4]; lt = 0.42; } if (lt > 0 && (lt -= dt) <= 0) D.lean = -to; w.ang = angTurn(w.ang, w.eyeOc(D, 0.3, 1.7), dt * 4); w.lookAng = w.ang; w.blind = false; });
  w.talk('好啦好啦，下來一起看。', 2.2); hm.fx.hearts(D.oc.x, D.oc.y - 14, 3); yield* w.wait(1.4, dt => { w.seatStep(dt); w.feel('happy', 'sofa'); }); if (duN(hm, 'tv') === 1) addBond(hm.run, 'wang', 1);
}
// 叼拖鞋：叼了就跑，她會一路追過去
function* slipCat(D, hm) {
  const w = hm.wang, o = D.oc; if (!(yield* D.go(3.88, 13.17, 46)) || D.brk || !duSeat(hm, w, hm.seat)) return; o.dir = 'left'; o.play = { n: 'crouch', k: 2.4, o: { np: 0.2, ax: 14 }, psi: Math.PI - 0.2 }; yield* D.wait(0.6); if (D.brk || !duSeat(hm, w, hm.seat)) return;
  D.mouth = 'slip'; w.wear = 'wsock'; D.slipL = [2.98, 13.0]; D.slipF = null; SFX.play('pick'); hm.fx.text(o.x, o.y - 6, '叼！', '#ffcf8a', 0.9, 0.6); const live = hm.room(hm.cat.y / TS).id === 'live', F = live ? [4.75, 10.15] : [1.45, 14.5], H = live ? [3.75, 8.62] : [3.6, 12.18]; D.timer(17 + 3.4 * (D.mul - 1)); D.onQuit = () => { w.wear = undefined; D.slipF = D.slipL = null; D.mouth = null; };
  D.take(w, slipHer(w, hm, D, F)); yield* D.go(F[0], F[1], 66); D.mouth = null; D.slipF = F; SFX.noise(0.06, { vol: 0.08, freq: 400 }); yield* D.go(H[0], H[1], 74); let k = 0; while (D.got() && k < 26 && !D.brk) { k += yield; o.play = { n: 'crouch', o: { np: 0.5, eo: 1.15, cam: 0.5 }, k: 1.2 }; } if (D.onQuit) D.onQuit(); D.onQuit = null;
}
function* slipHer(w, hm, D, F) {
  const n = duN(hm, 'slip'); w.setEmote('ex', 1.2); SFX.play('ex'); w.talk(n < 2 ? '欸！我的拖鞋！' : '又來！我的拖鞋啦！', 1.9); yield* w.wait(0.8, dt => { w.seatStep(dt); w.feel('shock', 'sofalean'); }); yield* w.rise(); w.talk('站住──！', 1.6); const s = w.standBy(hm, F[0], F[1]); yield* w.go(s[0], s[1], 1.5); for (let k = 0; !D.slipF && k < 5;) k += yield; w.face(F[0] * TS, F[1] * TS); w.talk('……都是口水啦。', 2); yield* w.wait(2.4, () => { w.feel('worry', 'kneel'); w.half = 0.4; w.range = 1.2 * TS; }); D.slipF = D.slipL = null; w.wear = undefined; w.half = w.half0; w.range = w.range0; SFX.noise(0.05, { vol: 0.06, freq: 700 });
  const a = w.ang; w.talk('跑到哪裡去了？', 1.8); yield* w.wait(3.4 * D.mul, (d, t) => { w.feel('doubt', 'look'); w.ang = a + Math.sin(t * 1.5) * 1.5; w.turning = 0.16; w.dir = angToDir(w.ang); }); w.talk(n < 2 ? '老頭子要是看到，一定笑死。' : '這隻橘的，跟你一樣皮喔，老頭子。', 2.4); yield* w.wait(1.8, () => w.feel('tender', 'hips'));
}
Object.assign(HOMES.wang, {
  duoPush: hm => !hm.sleeping && !hm.wang.hidden,
  warn: hm => { const w = hm.wang, tv = hm.tv; return tv.on && tv.k === 'cry' && tv.t < 1.5 && w.at === hm.seat && w.sitK > 0.5 && hm.room(hm.cat.y / TS).id !== 'bed' ? { n: w, s: '要廣告了！', id: 'ad', cd: 12 } : null; },
  duo(hm, D) {
    const w = hm.wang, up = duSeat(hm, w, hm.seat), zz = hm.sleeping && w.blind; return [
      up && hm.tv.on && { id: 'tv', name: '擋電視', desc: '坐到電視上面，尾巴垂下來。她只顧著左看右看', go: tvCat },
      up && { id: 'slip', name: '叼拖鞋', desc: `叼她的拖鞋跑到${hm.room(hm.cat.y / TS).id === 'live' ? '餐廳' : '客廳角落'}，她會追過去`, go: slipCat },
      zz && duNap({ n: w, from: [4.72, 3.98], x: 4.72, z: 2.95, h: 0.8, desc: '窩在她腳邊打呼嚕，怎麼吵都不會醒' }),
    ];
  },
});

// ================= 林先生的家 =================
// 踩鍵盤：他加班的時候，坐到鍵盤旁邊
function* keysCat(D, hm) {
  const w = hm.lin, o = D.oc; if (!(yield* D.go(2.9, 1.66, 66)) || D.brk) return; yield* D.leap(2.6, 0.9, 0.95); if (D.brk) return; if (!duSeat(hm, w, hm.desk)) { D.say('咦？'); return; }
  const T = 14 * D.mul; D.timer(T); for (let i = 0; i < 12; i++) SFX.tone(1900 + Math.random() * 700, 0.02, { delay: i * 0.08, vol: 0.05, type: 'square' }); hm.fx.text(2.0 * TS, 0.7 * TS, 'ㄋㄎㄈㄇㄏ；；；', '#bfeee2', 1.7, 1.5); D.take(w, keysHim(w, hm, D, T)); let t = 0;
  while (D.got() && !D.brk) { t += yield; o.dir = 'left'; o.play = t < 1.1 ? { n: 'knead', k: 2, psi: Math.PI - 0.5 } : t < 6.5 ? { n: 'sit', o: { np: 1.1, hp: 0.28, eo: 1.08, ty: Math.sin(D.t * 1.8) * 0.6 }, psi: 2.25, k: 1.2 } : { n: 'sit', o: { np: 0.95, hp: 0.12, eo: 0.05, arc: 0.9, hr: Math.sin(D.t * 2.4) * 0.14, ty: Math.sin(D.t * 1.4) * 0.4 }, psi: 2.25, k: 1.2 }; if (t > 7) { if (D.near()) CATV.hum(0.26); if (Math.random() < 0.02) hm.fx.hearts(o.x, o.y - 6, 1); } }
}
function* keysHim(w, hm, D, T) {
  const L = duN(hm, 'keys') < 2 ? [[0, 'shock', 'deskstop', '欸欸欸！不要踩——'], [2.4, 'wide', 'deskstop', '……橘貓？從哪裡進來的？'], [4.8, 'worry', 'deskstop', '不行不行，我在加班……'], [7.2, 'shy', 'deskpet', '……就摸一下。'], [10.2, 'tender', 'deskpet', '（小聲）……好軟喔。'], [13.2, 'love', 'deskpet', '小柴，你不要跟別人說喔。'], [16.6, 'tender', 'deskpet', '']]
    : [[0, 'shock', 'deskstop', '啊，你又來了！'], [2.2, 'smile', 'deskpet', '……今天只能摸五分鐘喔。'], [5.6, 'tender', 'deskpet', '你有沒有家啊？'], [8.8, 'shy', 'deskpet', '……沒有的話，我這邊——沒事。'], [12.4, 'love', 'deskpet', '（主管：林先生，那是貓嗎？）'], [16.4, 'tender', 'deskpet', '']];
  w.setEmote('ex', 1.1); SFX.play('ex'); yield* duBeats(w, T, L, dt => { w.ang = angTurn(w.ang, w.eyeOc(D, 0.3), dt * 4); w.dir = 'up'; w.lookAng = w.ang; }); w.lookAng = undefined; w.talk('好了好了，要上班了。', 1.9); yield* w.wait(1.1, dt => { w.seatStep(dt); w.ang = angTurn(w.ang, -Math.PI / 2, dt * 5); w.feel('smile', 'type'); }); if (duN(hm, 'keys') === 1) addBond(hm.run, 'lin', 1);
}
// 跳上大腿：被貓壓住的人是站不起來的
function* lapCat(D, hm) {
  const w = hm.lin, o = D.oc, S = hm.couch; if (!(yield* D.go(3.1, 12.88, 60)) || D.brk || !duSeat(hm, w, S)) return; D.still = 1; yield* D.leap(S.x + 0.02, S.z + 0.31, 0.98); if (D.brk || !duSeat(hm, w, S)) { D.still = 0; return; } const T = 18 * D.mul; D.timer(T); D.take(w, lapHim(w, hm, D, T)); let t = 0; o.dir = 'right';
  while (D.got() && !D.brk) { t += yield; o.play = t < 2.2 ? { n: 'knead', k: 1.4, psi: 0.5 } : { n: 'curl', o: { breathe: 1 }, psi: 0.32, k: 1 }; if (D.near()) CATV.hum(0.3); if (t > 2 && Math.random() < 0.02) hm.fx.hearts(o.x, o.y - 6, 1); } D.still = 0;
}
function* lapHim(w, hm, D, T) {
  const L = duN(hm, 'lap') < 2 ? [[0, 'shock', 'sofa', '……！'], [1.8, 'wide', 'sofa', '（一動也不敢動）'], [4.2, 'moved', 'lapcat', '……牠選我。小柴，牠選我耶。'], [7.6, 'tender', 'lapcat', '……不能動了。'], [11, 'love', 'lapcat', '腳麻了。……沒關係。'], [14.6, 'tender', 'lapcat', '（用氣音）好乖喔～'], [18.4, 'tender', 'lapcat', '']]
    : [[0, 'smile', 'sofa', '來來來，位子留給你。'], [2.4, 'tender', 'lapcat', '……今天也不能動了。'], [6.4, 'love', 'lapcat', '你比影片裡的還重耶。'], [10.4, 'tender', 'lapcat', '書上說，牠睡著就是信任你。'], [14.8, 'tender', 'lapcat', '']];
  w.setEmote('ex', 1); yield* duBeats(w, T, L, dt => { w.ang = angTurn(w.ang, Math.PI / 2, dt * 4); w.dir = 'down'; w.lookAng = undefined; w.eyeOn(0.3, 1.0); }); w.talk('……要走了喔？', 2); yield* w.wait(1.6, dt => { w.seatStep(dt); w.feel('sad', 'sofa'); }); if (duN(hm, 'lap') === 1) addBond(hm.run, 'lin', 1);
}
// 找小柴玩：追來追去，牠的鼻子就沒空聞你
function* tagCat(D, hm) {
  const d = hm.dogN, o = D.oc; if (d.hidden || d.mode === 'lead') { D.say('不在家……'); return; } D.pal = d; for (let k = 0; k < 9 && !D.brk && Math.hypot(d.x / TS - D.X, d.y / TS - D.Z) > 1.0;) { k += 1; yield* D.go(d.x / TS + (D.X > d.x / TS ? 0.78 : -0.78), d.y / TS + 0.05, 78, 2.5); if (Math.hypot(d.x / TS - D.X, d.y / TS - D.Z) > 1.0) yield* D.go(d.x / TS, d.y / TS + 0.62, 78, 2.5); } if (D.brk || d.hidden || d.mode === 'lead') { D.pal = null; return; }
  o.dir = d.x > o.x ? 'right' : 'left'; o.play = { n: 'reach', o: { ay: 8, cam: 0 }, k: 1.8, psi: o.dir === 'right' ? 0.3 : Math.PI - 0.3 }; SFX.tone(620, 0.09, { to: 340, vol: 0.14, type: 'triangle' }); hm.fx.text(d.x, d.y - 12, '啪！', '#ffd25a'); const T = 15 * D.mul; D.timer(T); D.tag = 'go'; d.begin(d.tag(hm, D), 'toy'); yield* D.wait(0.35); D.say('來追我呀！');
  const w = hm.lin; if (duSeat(hm, w, hm.couch)) D.take(w, filmHim(w, hm, D, T)); const C = [5.6, 12.05], R = [1.25, 1.62], at = a => [C[0] + Math.cos(a) * R[0], C[1] + Math.sin(a) * R[1]]; let a = -Math.PI / 2, s = 1, hop = 2.2; yield* D.go(...at(a), 90);
  const half = T * 0.5; let faced = 0; while (D.left > 1.2 && !D.brk && !d.hidden && d.mode === 'toy') {
    if (!faced && D.left < half) { faced = 1; D.tag = 'face'; o.moving = o.running = false; o.dir = d.x > o.x ? 'right' : 'left'; yield* D.wait(1.9, (dt, r) => { o.play = { n: 'bow', o: { ty: Math.sin(D.t * 15) * 0.8, tb: 0.8, eo: 1.1 }, psi: o.dir === 'right' ? 0.3 : Math.PI - 0.3, k: 1.6 }; }); s = -1; D.tag = 'go'; SFX.play('mewO'); }
    const dt = yield, r = Math.hypot(Math.sin(a) * R[0], Math.cos(a) * R[1]); a += s * 78 * dt / TS / Math.max(0.8, r); const p = at(a); D.P = [[p[0] * TS, p[1] * TS]]; D.step(dt, 96); o.running = o.moving = true; hop -= dt; if (hop < 0) { hop = 1.6 + Math.random(); o.hopT = o.hopDur = 0.36; }
  } D.tag = 'end'; o.moving = o.running = false; o.play = { n: 'sit', o: { mo: 0.5, tg: 0.6, eo: 0.6 }, psi: 1.0 }; yield* D.wait(1.2); D.pal = null;
}
HomeDog.prototype.tag = function* (hm, D) {
  this.mode = 'toy'; this.nose = 0; this.emote = 'ex'; this.emoteT = 1; SFX.play('bark'); let re = 0, bk = 1.2, k = 0; const o = D.oc; yield* this.wait(0.45, () => { this.face(o.x, o.y); });
  while (D.tag && D.tag !== 'end' && D.job === 'tag' && k < 40) { const dt = yield; k += dt; re -= dt; bk -= dt; const d = hmDist(this, o); if (D.tag === 'face') { this.moving = false; this.face(o.x, o.y); this.pl = { n: 'bow', o: { ty: Math.sin(this.t * 22) * 0.9, tb: 0.8, smile: 1, cy: 7.6, mo: 0.4 }, psi: this.dir === 'left' ? Math.PI - 0.5 : 0.5 }; continue; } this.pl = null; if (re <= 0) { re = 0.16; this.toward(o.x / TS, o.y / TS); } if (d > 1.05) this.step(dt, d > 2.4 ? 84 : 72, 0.6); else this.moving = false; if (bk < 0) { bk = 1.8 + Math.random() * 1.6; SFX.tone(420, 0.07, { to: 300, vol: 0.1, type: 'triangle' }); hm.fx.text(this.x, this.y - 14, pick(['汪！', '汪汪！', '等我！']), '#ffe2a8', 0.8); } }
  this.moving = false; this.emote = 'heart'; this.emoteT = 1.6; yield* this.wait(1.6, () => { this.pl = { n: 'stand', o: { mo: 0.5 + 0.2 * Math.sin(this.t * 9), tg: 1, ty: Math.sin(this.t * 14) * 0.8, tb: 0.5, smile: 1 } }; }); this.pl = null; this.nose = 0; this.keen = 0.35; this.keenT = 22; hm.stats.tag = (hm.stats.tag || 0) + 1;
};
// 林先生坐在沙發上拍影片：眼睛一直跟著牠們
function* filmHim(w, hm, D, T) {
  const L = D.job === 'robo' ? [[0, 'shock', 'sofa', '等一下，橘貓在開掃地機？！'], [2.4, 'laugh', 'sofaphone', '不要停不要停，我在錄！'], [6.4, 'joy', 'sofaphone', '這支一定會破百萬。'], [10.6, 'laugh', 'sofaphone', '哈哈哈哈！'], [14.6, 'smile', 'sofaphone', '']] : [[0, 'shock', 'sofa', '哇，你們在幹嘛！'], [2.2, 'laugh', 'sofaphone', '哈哈哈，小柴加油！'], [5.8, 'joy', 'sofaphone', '等一下，我要錄起來！'], [9.6, 'tender', 'sofaphone', '……好久沒看牠玩得這麼開心了。'], [14.2, 'smile', 'sofaphone', '']];
  yield* duBeats(w, T, L, dt => { w.ang = angTurn(w.ang, clamp(wrapA(w.eyeOc(D, 0.32, 1.5) - Math.PI / 2), -1.35, 1.35) + Math.PI / 2, dt * 5); w.dir = angToDir(w.ang); w.lookAng = w.ang; }); w.lookAng = undefined;
}
// 騎掃地機：沒有人在家的時候，寵物攝影機會一直拍牠
function* roboCat(D, hm) {
  const r = hm.robo, o = D.oc; for (let k = 0; k < 10 && !D.brk; k++) { const g = [[0.62, 0.2], [-0.62, 0.2], [0, 0.66], [0, -0.6]].map(([u, v]) => [r.x + u, r.z + v]).filter(p => D.ok(p[0], p[1])).sort((a, b) => Math.hypot(a[0] - D.X, a[1] - D.Z) - Math.hypot(b[0] - D.X, b[1] - D.Z))[0]; if (!g) break; if (Math.hypot(r.x - D.X, r.z - D.Z) < 0.85) break; yield* D.go(g[0], g[1], 84, 1.2); }
  if (D.brk || hm.ride === r || hm.mount === r || Math.hypot(r.x - D.X, r.z - D.Z) > 1.3) return; D.still = 1; yield* D.leap(r.x, r.z, 0.17, { now: 1 }); const T = 19 * D.mul; if (!r.on) r.start(40); r.left = Math.max(r.left, T + 3); r.home = null; r.oc = D.job === 'robo' ? D : null; if (r.oc) r.oc.oc = o; D.timer(T); D.onQuit = () => { r.oc = null; if (hm.cam) hm.cam.lure = null; D.still = 0; };
  const w = hm.lin, cam = hm.cam && hm.cam.active(); if (cam) { hm.cam.lure = D; hm.cam.susp = 0; setTimeout(() => { if (homeLive() === hm && hm.voice) hm.voice.say('（林先生）噗……怎麼有一隻橘貓在開掃地機？！', 3.4, '#ffe2b0'); }, 2600); } else if (duSeat(hm, w, hm.couch)) D.take(w, filmHim(w, hm, D, T));
  while (D.left > 0 && !D.brk && r.on && !r.home) { yield; o.x = r.x * TS; o.y = r.z * TS + 0.5; o.h = 0.17; const a = wrapA(r.a); o.dir = Math.abs(Math.cos(a)) > 0.7 ? (Math.cos(a) > 0 ? 'right' : 'left') : Math.sin(a) > 0 ? 'down' : 'up'; o.play = { n: 'sit', o: { np: 1.1, eo: 0.6, lid: 0.3, tb: 0.2, ty: Math.sin(D.t * 1.3) * 0.3 }, psi: a, k: 1.4 }; } D.onQuit(); D.onQuit = null; o.x = r.x * TS; o.y = r.z * TS + 0.5; hm.stats.ocRobo = (hm.stats.ocRobo || 0) + 1;
}
Object.assign(HOMES.lin, {
  duoPush: hm => !hm.sleeping && !hm.lin.gone,
  warn: hm => { const w = hm.lin, d = hm.dogN, c = hm.cat; if (w.mood && w.mood.p === 'stretchsit' && w.moodT > 0 && hm.room(c.y / TS).id === 'work') return { n: w, s: '他要轉過來了！', id: 'spin', cd: 9 }; if (d && !d.hidden && d.mode === 'track' && !d.friend && hmDist(d, c) < 6) return { n: { eye: () => [d.x, d.y] }, s: '小柴聞到你了！', id: 'dog', cd: 14 }; return null; },
  duo(hm, D) {
    const w = hm.lin, d = hm.dogN, r = hm.robo, desk = duSeat(hm, w, hm.desk), couch = duSeat(hm, w, hm.couch), dog = d && !d.hidden && !/lead|toy|eat|nosey|pounce/.test(d.mode); return [
      desk && { id: 'keys', name: '踩鍵盤', desc: '坐到鍵盤旁邊，他就不會轉過來了', go: keysCat },
      couch && { id: 'lap', name: '跳上大腿', desc: '窩在他腿上。被貓壓住的人站不起來', go: lapCat },
      hm.sleeping && w.blind && duNap({ n: w, from: [5.35, 4.02], x: 5.5, z: 3.0, h: 0.63, desc: '窩在他腳邊打呼嚕，怎麼吵都不會醒' }),
      dog && { id: 'tag', name: '找小柴玩', desc: '跟小柴追來追去，牠沒空聞你' + (couch ? '，林先生也會看' : ''), go: tagCat },
      (hm.cam && hm.cam.active() || (couch && r.rest <= 0)) && !r.oc && hm.ride !== r && r.rest <= 0 && { id: 'robo', name: '騎掃地機', desc: hm.cam && hm.cam.active() ? '騎著到處跑，攝影機會一直拍牠' : '騎著到處跑，林先生會忙著錄影', go: roboCat },
    ];
  },
});

// ================= 阿伯的家 =================
// 去外面蹭阿伯：在門口坐著叫，他走過來蹲下摸貓，手電筒就不會照進來
function* boRubCat(D, hm) {
  const w = hm.bo, g = hm.D.gate, o = D.oc, z0 = hm.L, X0 = clamp(hm.cat.x / TS - 0.9, 2.1, 5.4), Z0 = z0 + BO_YARD + 0.06; if (!(yield* D.go(g.x, g.z - 0.3, 72)) || D.brk) return; hm.flap = 0.8; SFX.play('door'); D.still = 1; yield* D.leap(g.x, z0 + 0.62, 0, { now: 1, dur: 0.36 }); D.onQuit = () => { D.still = 0; D.put(g.x, g.z - 0.55); w.torchOut = w.side === 'S'; hm.flap = 0.8; };
  // 沿著牆腳走（阿伯走在外面那一條，不要從他身上穿過去），挑一個離他遠一點的位置坐下來
  let sx = X0; if (w.side === 'S' && Math.abs(w.x / TS - sx) < 1.25) sx = [w.x / TS - 1.5, w.x / TS + 1.5].filter(x => x > 0.9 && x < 6.6).sort((a, b) => Math.abs(a - X0) - Math.abs(b - X0))[0] || sx; yield* D.glide(sx, z0 + 0.6, 70); yield* D.glide(sx, Z0, 60); const free = () => w.side === 'S' && !w.want && w.state === 'live' && !w.pin && !(w.aimT > 0); let k = 0, m = 0.2; while (k < 40 && !D.brk && !free()) { const dt = yield; k += dt; m -= dt; o.play = { n: 'sit', o: { np: 1.05, eo: 1.05, mo: m > 3.4 ? 0.5 : 0, ty: Math.sin(D.t * 1.6) * 0.5 }, psi: 0.9 }; if (m < 0) { m = 4; if (D.near()) { SFX.play('mewO'); D.say('喵～'); } } } if (D.brk || k >= 40) { yield* boIn(D, hm); return; }
  SFX.play('meowO'); D.say('喵嗚～'); const T = 19 * D.mul; D.timer(T + 2); D.take(w, boPets(w, hm, D, T)); let t = 0;
  while (D.got() && !D.brk) { const dt = yield; if (D.pet) t += dt; const s = o.x < w.x ? 1 : -1, p = t % 9; o.dir = s > 0 ? 'right' : 'left'; if (D.pet && p < 3) { o.play = null; o.pose = 'rub'; } else { o.pose = null; o.play = !D.pet ? { n: 'sit', o: { np: 1.08, eo: 1.05, hp: 0.2, ty: Math.sin(D.t * 2) * 0.6 }, psi: s > 0 ? 0.35 : Math.PI - 0.35 } : p < 6 ? { n: 'sit', o: { np: 1.05, hp: 0.24, eo: 0.05, arc: 0.9, hr: Math.sin(D.t * 2.4) * 0.16 }, psi: s > 0 ? 0.35 : Math.PI - 0.35 } : { n: 'stand', o: { tb: 0.9, ty: Math.sin(D.t * 3) * 0.6, eo: 0.6 }, psi: s > 0 ? 0.3 : Math.PI - 0.3 }; } if (D.pet && Math.random() < 0.02) hm.fx.hearts(o.x, o.y - 6, 1); } o.pose = null; D.pet = 0; yield* boIn(D, hm);
}
function* boIn(D, hm) { const g = hm.D.gate, o = D.oc; D.onQuit = null; o.pose = null; D.still = 1; yield* D.glide(D.X, hm.L + 0.6, 60); yield* D.glide(g.x, hm.L + 0.6, 80); hm.flap = 0.8; SFX.play('door'); yield* D.leap(g.x, g.z - 0.55, 0, { now: 1, dur: 0.38 }); D.still = 0; }
function* boPets(w, hm, D, T) {
  const L = duN(hm, 'borub') < 2 ? [[0, 'smile', 'petlow', '喔？是你啊，橘仔。'], [2.8, 'tender', 'petlow', '乖喔～阿伯摸摸。'], [6.4, 'smile', 'petlow', '肚子餓不餓？阿伯有小魚乾喔。'], [10.4, 'tender', 'petlow', '跟我以前那隻，一樣愛撒嬌……'], [14.4, 'happy', 'petlow', '好好好，這邊也要抓喔？'], [18.8, 'tender', 'petlow', '']]
    : [[0, 'happy', 'petlow', '橘仔！你又來找阿伯啦。'], [2.8, 'tender', 'petlow', '來，今天帶了小魚乾。'], [6.6, 'smile', 'petlow', '花喵呢？沒有一起來喔？'], [10.8, 'tender', 'petlow', '……牠喔，跟阿虎長得很像。'], [15, 'happy', 'petlow', '']];
  w.setEmote('q', 1.1); w.talk('嗯？哪裡有貓在叫？', 1.7); yield* w.wait(0.9, () => { w.feel('doubt', 'idle'); w.eyeOn(0.3, 1.4); }); const o = D.oc, s = w.x < o.x ? -1 : 1, tx = o.x + s * 0.72 * TS; for (let k = 0; Math.abs(w.x - tx) > 0.5 && k < 9;) { const dt = yield, d = Math.sign(tx - w.x); k += dt; w.x += d * Math.min(Math.abs(tx - w.x), 23 * dt); w.y += (((hm.L + BO_YARD) * TS) - w.y) * Math.min(1, dt * 6); w.moving = true; w.dir = d > 0 ? 'right' : 'left'; w.ang = angTurn(w.ang, d > 0 ? 0.1 : Math.PI - 0.1, dt * 6); w.eyeOn(0.3, 1.4); } w.moving = false; D.pet = 1; w.torchOut = false; D.timer(T);
  w.setEmote('heart', 1.4); yield* duBeats(w, T, L, dt => { const a = o.x < w.x ? Math.PI - 0.06 : 0.06; w.ang = angTurn(w.ang, a, dt * 4); w.dir = angToDir(w.ang); w.turning = 0.1; w.eyeOn(0.3, 1.2); }); w.talk('回去小心車喔。', 2); yield* w.wait(1.4, () => w.feel('smile', 'wave')); w.half = 0.42; w.range = 8.4 * TS; w.torchOut = w.side === 'S'; if (duN(hm, 'borub') === 1) addBond(hm.run, 'bo', 1);
}
Object.assign(HOMES.bo, {
  duoPush: hm => hm.bo.side === 'in' && !hm.napping,
  warn: hm => { const w = hm.bo; return w.side === 'W' && !w.want && !hm.quiet && !hm.run.flags.boPillow && hm.room(hm.cat.y / TS).id === 'hall' ? { n: { eye: () => [0.9 * TS, (hm.L + 0.4) * TS] }, s: '他要繞回前面了！', id: 'west', cd: 16 } : null; },
  duo(hm, D) {
    const w = hm.bo; return [
      hm.napping && w.blind && duNap({ n: w, from: [5.95, 12.36], x: 5.76, z: 11.24, h: 0.41, psi: 0.5, desc: '窩在他腳邊。他捨不得動，會睡久一點' }),
      w.out && { id: 'borub', name: '去蹭阿伯', desc: '坐在門口叫，他會過來摸貓，手電筒就不會照進來', go: boRubCat, why: w.want ? '他正要進來，來不及了' : '' },
    ];
  },
});

// ================= 大宅 =================
// 拉鈴：挑離你最遠的那一條
function bellPick(hm) { const N = hm.N, c = hm.cat, X = c.x / TS, Z = c.y / TS, f = hm.floor.i, B = hm.butler, bf = hm.fl(B.y / TS).i; let b = null, bs = -1e9; for (const id in MN_BELLS) { const q = MN_BELLS[id], g = hm.fl(q.z).i, s = (g !== f ? 20 : 0) + Math.min(9, g === f ? Math.hypot(q.x - X, q.z - Z) : 0) + (g === f && hm.room(q.z) === hm.room(Z) ? -30 : 0) - (g !== f && Math.abs(g - f) > 1 ? 4 : 0) + (g === bf && Math.hypot(q.go[0] - B.x / TS, q.go[1] - B.y / TS) < 2.5 ? -6 : 0); if (s > bs) { bs = s; b = id; } } void N; return b; }
function* bellCat(D, hm, id) {
  const B = MN_BELLS[id], o = D.oc, n = hm.butler; if (!(yield* D.to(B.x, B.z + 0.46, 80)) || D.brk || hm.N.bellOff || hm.bb) return; o.dir = 'up'; o.play = { n: 'rear', k: 2.1, psi: -1.25, o: { ay: 27, by: 22, cam: 0 } }; yield* D.wait(0.5); if (D.brk) return; hm.ropeT = hm.t; hm.ropeK = id; hm.ring(id, 'oc'); D.pet = 0; yield* D.wait(0.6);
  let g = null; for (const [u, v] of [[0.85, 0.1], [-0.85, 0.1], [0.7, 0.6], [-0.7, 0.6], [0, 0.9]]) if (!g && D.ok(B.go[0] + u, B.go[1] + v)) g = [B.go[0] + u, B.go[1] + v]; if (g) yield* D.go(g[0], g[1], 60); let k = 0, near = 0; D.timer(14); D.onQuit = () => { D.pet = 2; };
  while (!D.brk && k < 60 && D.pet < 2) { const dt = yield; k += dt; if (!D.pet) D.left = Math.max(D.left, 10.5 * D.mul); if (D.pet && !near) { near = 1; o.pose = null; const X = n.x / TS + (o.x < n.x ? -0.71 : 0.71), Z = n.y / TS + 0.05; if (D.ok(X, Z)) { D.mate = n; yield* D.go(X, Z, 40, 2); } } o.dir = n.x < o.x ? 'left' : 'right'; const s = o.dir === 'right' ? 0.35 : Math.PI - 0.35; if (D.pet && k % 7 < 2.6) { o.play = null; o.pose = 'rub'; } else { o.pose = null; o.play = { n: 'sit', o: D.pet ? { np: 1.05, hp: 0.26, eo: 0.05, arc: 0.9, hr: Math.sin(D.t * 2.4) * 0.15 } : { np: 1.05, eo: 1.05, ty: Math.sin(D.t * 1.6) * 0.5 }, psi: s }; } } o.pose = null; D.onQuit = null;
}
// 管家走到了，發現拉鈴的是橘貓
ButlerAtHome.prototype.ocBell = function* (hm) {
  const D = hm.duo; if (!D || D.job !== 'bell' || D.fl !== hm.fl(this.y / TS) || D.brk || D.pet) { this.talk('……沒有人？', 1.8); yield* this.scan(hm, 4.2); return; }
  const o = D.oc, T = 11 * D.mul, n = (hm.run.flags.ocBell = (hm.run.flags.ocBell || 0) + 1), L = n < 2 ? [[0, 'doubt', 'waitb', '……原來是你。'], [2.6, 'calm', 'waitb', '拉鈴，是有什麼吩咐嗎？'], [5.4, 'tender', 'petlow', '（左右看了看）……失禮了。'], [8.8, 'tender', 'petlow', '……僅此一次。'], [12, 'tender', 'petlow', '']] : [[0, 'smile', 'waitb', '……是，馬上來。……又是您。'], [2.8, 'tender', 'petlow', '……這是今晚的最後一次。'], [6.4, 'tender', 'petlow', '（您昨晚也是這麼說的。）'], [10, 'smile', 'petlow', '……肚子也要？好的。']];
  D.pet = 1; D.timer(T); this.pin = 1; let i = -1, t = 0; const s = this.standBy(hm, D.X + (this.x < o.x ? -0.62 : 0.62), D.Z); void s; this.face(o.x, o.y); while (t < T && D.job === 'bell' && !D.brk && D.pet === 1 && !hm.alarm) { const dt = yield; t += dt; let j = 0; for (let k = 0; k < L.length; k++) if (t >= L[k][0]) j = k; if (j !== i) { i = j; if (L[i][3]) this.talk(L[i][3], 2.4); } this.feel(L[i][1], L[i][2]); this.ang = angTurn(this.ang, this.eyeOc(D, 0.32), dt * 4); this.dir = angToDir(this.ang); this.turning = 0.1; if (Math.random() < 0.02) hm.fx.hearts(o.x, o.y - 6, 1); }
  D.pet = 2; this.pin = 0; this.eyes0(); if (hm.alarm) return; this.talk('……咳。繼續工作。', 1.9); yield* this.wait(1.3, () => this.feel('calm', 'bow'));
};
// 彈鋼琴：夫人聽到，會放下工作走過來
function* pianoCat(D, hm) {
  const o = D.oc, M = hm.mad, B = hm.butler, who = () => M.home && !M.slept && D.free4(M) ? M : D.free4(B) ? B : null; if (!(yield* D.to(2.9, 37.05, 80)) || D.brk) return; yield* D.leap(1.85, 36.92, 0.5); if (D.brk) return; yield* D.leap(1.4, 36.14, 0.74); if (D.brk) return; const n = who(); let i = 0, nx = 0, dir = 1, k = 0; D.heard = 0; if (n) D.take(n, pianoHear(n, hm, D)); D.timer(20); hm.stats.ocPiano = (hm.stats.ocPiano || 0) + 1;
  while (!D.brk && k < 46 && (n ? D.got() : k < 16)) { const dt = yield; k += dt; if (n && !D.heard) D.left = Math.max(D.left, 15 * D.mul); nx -= dt; const go = nx > 0.16; if (nx <= 0) { const q = LULLABY[i++ % LULLABY.length]; nx = 0.36 * q[1]; const v = hm.floor.i === 1 ? 0.13 : 0.05; SFX.tone(mnHz(q[0]), 0.7, { vol: v, type: 'triangle' }); SFX.tone(mnHz(q[0]) * 2, 0.4, { vol: v * 0.3, type: 'sine' }); if (D.near()) hm.fx.text(o.x + rnd(-4, 4), o.y - 8, pick(['♪', '♫', '♩']), '#ffe9b0', 1.1, 1.1); } if (D.X > 2.3) dir = -1; else if (D.X < 1.32) dir = 1; { const c = hm.cat, q = c.x / TS - D.X; if (Math.abs((c.h || 0) - 0.74) < 0.2 && Math.abs(c.y / TS - D.Z) < 0.5 && Math.abs(q) < 0.85 && q * dir > 0) dir = -dir; } if (go) { o.play = null; o.moving = true; o.running = false; o.dir = dir > 0 ? 'right' : 'left'; o.x += dir * 11 * dt; } else { o.moving = false; o.play = { n: 'stand', o: { np: 0.4, hp: -0.4 }, psi: dir > 0 ? 0.25 : Math.PI - 0.25, k: 2 }; } } o.moving = false;
}
function* pianoHear(n, hm, D) {
  const mad = n === hm.mad; n.setEmote('q', 1.2); if (mad) { n.talk('……這首曲子。', 2); yield* n.wait(1.5, dt => { n.seatStep(dt); n.feel('wide', n.sitK > 0.5 ? 'deskup' : 'idle'); }); } else { n.talk('……琴聲？少爺，這麼晚了……', 2.2); yield* n.wait(1.2, dt => { n.seatStep(dt); n.feel('doubt', 'idle'); }); } if (n.sitK > 0) yield* n.rise(); yield* n.to(3.35, 36.15, mad ? 1.1 : 1.25); yield* n.turn(Math.PI); D.heard = 1; const T = 15 * D.mul; D.timer(T);
  if (mad) hm.run.flags.ocMad = 1; yield* duBeats(n, T, mad ? [[0, 'wide', 'idle', '小嚴？……'], [2.4, 'tender', 'listen', '……是貓啊。'], [5.4, 'moved', 'listen', '最後那個音，也彈錯了。跟他一樣。'], [9.4, 'tender', 'listen', '（閉上眼睛聽）'], [13, 'smile', 'listen', '……再彈一次，好嗎？'], [17, 'tender', 'listen', '']] : [[0, 'doubt', 'waitb', '……沒有人？'], [2.4, 'shock', 'waitb', '……是您。'], [5, 'tender', 'waitb', '……彈得比我好。'], [9, 'tender', 'listen', '這台鋼琴，兩年沒有人碰了。'], [13.4, 'smile', 'listen', '']], dt => { n.ang = angTurn(n.ang, n.eyeOc(D, 0.32), dt * 4); n.dir = angToDir(n.ang); });
  n.talk(mad ? '謝謝你，小客人。' : '……請您小聲一點。', 2.2); yield* n.wait(1.6, () => n.feel(mad ? 'love' : 'smile', mad ? 'listen' : 'bow')); if (n.eyes0) n.eyes0();
}
// 躺在樓梯上：要經過的人只能等牠
function blockPick(hm) { const ft = hm.floor.i; let L = [hm.butler, hm.mad].filter(n => !n.hidden && (n !== hm.mad || n.home) && !n.onSt && hm.fl(n.y / TS).i !== ft).map(n => hm.fl(n.y / TS).i); if (!L.length) return null; const fb = L.sort((a, b) => Math.abs(a - ft) - Math.abs(b - ft))[0], S = hm.stairOf(fb, fb < ft ? fb + 1 : fb - 1); return S ? { S, e: S.fl.indexOf(fb) } : null; }
const DU_BLOCK = { grand0: [5.4, 33.13, 0.372, 'side'], grand1: [8.98, 9.08, 0, 'sit'], cellar0: [4.9, 49.0, 0.462, 'sit'], cellar1: [8.32, 32.14, 0, 'side'] };   // 躺在哪一階：[x, z, 多高, 姿勢]
function* blockCat(D, hm, q) {
  const o = D.oc, S = q.S, e = q.e, A = S.at[e], [x, z, h, pose] = DU_BLOCK[S.id + e]; yield* D.to(A[0], A[1], 88); if (D.brk) return; D.still = 1; yield* D.leap(x, z, h); if (D.brk) { D.still = 0; return; } o.dir = 'right'; hm.stBlock = { S: S.id, e, D, n: 0, x, z }; const T = 17 * D.mul; D.timer(T); D.onQuit = () => { if (hm.stBlock && hm.stBlock.D === D) hm.stBlock = null; D.still = 0; };
  while (D.left > 0 && !D.brk) { yield; const w = Math.sin(D.t * 1.2); o.play = pose === 'side' ? { n: 'side', o: { ty: w * 0.5, eo: 0.55, lid: 0.35 }, psi: 0.32, k: 1 } : { n: 'sit', o: { np: 1.02, eo: 0.5, lid: 0.35, ty: w * 0.5 }, psi: 1.1, k: 1 }; } D.onQuit(); D.onQuit = null; o.play = null; if (h > 0.05 && !D.brk) yield* D.leap(A[0], A[1], 0); }
// 樓梯被橘貓佔走了：走到牠旁邊，等牠自己讓開
HomeFolk.prototype.stBlocked = function* (hm, S, e) {
  const B = hm.stBlock, b = this === hm.butler, here = B.e === e, L = !here ? ['……樓梯上，有一隻貓。', '……我等牠一下。'] : b ? ['……請借過。', '……貓先生，請借過。', '（試著跨過去）……不行。', '……失禮了，我等您。'] : this === hm.mad ? ['……讓一讓好嗎？', '……算了，你躺吧。', '……那，我也站一下。'] : ['借過一下～', '好可愛……', '等一下再上去好了。'];
  if (here && Math.hypot(this.x / TS - B.x, this.y / TS - B.z) > 1.15) { let w = null, bs = 1e9; for (const r of [0.78, 0.92, 1.08]) for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, X = B.x + Math.cos(a) * r, Z = B.z + Math.sin(a) * r * 0.85, d = Math.hypot(X - this.x / TS, Z - this.y / TS) + r + (Z > B.z && Math.abs(X - B.x) < 0.75 ? 0.9 : 0); if (d < bs && hm.fl(Z) === hm.fl(B.z) && !hm.npcSolid(X * TS, Z * TS)) { bs = d; w = [X, Z]; } } if (w) yield* this.go(w[0], w[1], 1.05); }
  let t = 0, i = -1; while (hm.stBlock === B && t < 40) { const dt = yield; t += dt; const j = Math.min(L.length - 1, Math.floor(t / 3.4)); if (j !== i) { i = j; this.talk(L[j], 2.4); this.setEmote('dots', 1.2); } this.feel(j < 1 ? 'doubt' : j < 3 ? 'worry' : 'tender', b ? 'waitb' : 'idle'); if (here) this.ang = angTurn(this.ang, this.eyeOc(B.D, 0.3, 1.2), dt * 4); else this.eyeOn(0.4, 1.6); this.dir = angToDir(this.ang); this.turning = 0.1; } if (this.eyes0) this.eyes0(); else { this.half = this.half0; this.range = this.range0; }
};
// 趴在夫人的信上
function* letterCat(D, hm) {
  const M = hm.mad, o = D.oc; if (!(yield* D.to(5.45, 24.98, 76)) || D.brk) return; yield* D.leap(5.25, 23.82, 0.92); if (D.brk) return; if (!duSeat(hm, M, hm.mdesk) || M.slept) { D.say('咦？'); return; } const T = 17 * D.mul; D.timer(T); D.take(M, letterHer(M, hm, D, T)); let t = 0; o.dir = 'right';
  while (D.got() && !D.brk) { t += yield; o.play = t < 1.6 ? { n: 'sit', o: { np: 1.05 }, psi: -0.6 } : { n: 'loaf', o: { eo: t > 6 ? 0.06 : 0.8, arc: 0.6, breathe: 1, hr: t > 6 ? Math.sin(D.t * 2.2) * 0.1 : 0 }, psi: 0.5, k: 1.1 }; if (t > 5 && D.near()) CATV.hum(0.24); if (t > 6 && Math.random() < 0.015) hm.fx.hearts(o.x, o.y - 6, 1); }
}
function* letterHer(M, hm, D, T) {
  const L = duN(hm, 'letter') < 2 ? [[0, 'shock', 'deskup', '……貓？'], [2.2, 'doubt', 'deskup', '合約上面，不可以躺。'], [4.8, 'calm', 'deskup', '……管家手機裡的那隻，就是你？'], [7.8, 'tender', 'lettercat', '……他說得沒錯，很暖和。'], [11.4, 'tender', 'lettercat', '你也加班嗎？'], [14.6, 'smile', 'lettercat', '……再一下下就好。'], [18, 'tender', 'lettercat', '']] : [[0, 'smile', 'deskup', '……你的位子，我留著。'], [2.6, 'tender', 'lettercat', '今天的合約比較短。'], [6.6, 'tender', 'lettercat', '小嚴小時候，也喜歡趴在這裡。'], [11.4, 'smile', 'lettercat', '……再一下下就好。'], [16, 'tender', 'lettercat', '']];
  yield* duBeats(M, T, L, dt => { M.ang = angTurn(M.ang, M.eyeOc(D, 0.3), dt * 4); M.dir = 'down'; M.lookAng = undefined; }); M.talk('……好了，換我工作了。', 2.2); yield* M.wait(1.4, dt => { M.seatStep(dt); M.feel('smile', 'deskup'); }); M.eyes0(); if (duN(hm, 'letter') === 1) addBond(hm.run, 'mansion', 1);
}
Object.assign(HOMES.mansion, {
  // 三把鑰匙都有了、站在玻璃罩前面：提醒一次，先叫橘貓把管家引開
  warn(hm) { const t = hm.target, K = hm.S.keys, F = hm.run.flags; if (t && t.kind === 'dome' && K.a && K.b && K.c && !hm.alarm && !F.ocDome && hm.sc.oranges > 0) { F.ocDome = 1; UI.toast('打開玻璃罩，三個人都會跑過來。先叫橘貓去拉鈴，或是去擋樓梯，你就有時間躲好', 5200); } return null; },
  duoPush: hm => !!hm.N.bellOff && !hm.alarm,
  duo(hm, D) {
    const N = hm.N, M = hm.mad, Y = hm.yan, B = hm.butler, f = hm.floor.i, id = bellPick(hm), bk = hm.alarm || hm.fl(B.y / TS).i !== f || (M.home && !M.hidden && hm.fl(M.y / TS).i !== f) ? blockPick(hm) : null; void Y; return [
      hm.alarm && bk && { id: 'block', name: '擋樓梯', desc: '躺在樓梯上，還沒上來的人只能等', go: (D, hm) => blockCat(D, hm, bk) },
      !hm.alarm && { id: 'bell', name: '拉鈴', desc: `去拉${MN_BELLS[id].name}的鈴，管家會過去找牠`, why: N.bellOff ? '拉鈴被管家拆掉了' : hm.bb ? '鈴還在響' : '', go: (D, hm) => bellCat(D, hm, id) },
      !hm.alarm && duSeat(hm, M, hm.mdesk) && !M.slept && { id: 'letter', name: '趴在信上', desc: '趴在夫人的桌上，她會停下來摸牠', go: letterCat },
      M.slept && M.blind && duNap({ n: M, from: [5.45, 24.98], x: 5.42, z: 23.95, h: 0.92, psi: 0.4, desc: '窩在夫人旁邊，她會睡得很熟' }),
      hm.sleeping && Y.blind && f === 0 && duNap({ n: Y, from: [6.95, 12.98], x: 6.98, z: 11.9, h: 0.63, desc: '窩在小嚴腳邊。他睡熟了會翻身' }),
      !hm.alarm && !(M.home && M.slept) && { id: 'piano', name: '彈鋼琴', desc: M.home ? '夫人聽到，會放下工作走到大廳' : '管家聽到，會走到大廳看看', go: pianoCat },
      !hm.alarm && bk && { id: 'block', name: '擋樓梯', desc: '躺在樓梯上，別人就過不來', go: (D, hm) => blockCat(D, hm, bk) },
    ];
  },
});
// 夫人、小嚴這些人身上的拖鞋、還沒撿起來的東西
{ const dr = HOMES.wang.draw; HOMES.wang.draw = function (hm, st, F, L, vis) { dr.call(this, hm, st, F, L, vis); const D = hm.duo; if (!D) return; for (const p of [D.slipL, D.slipF]) if (p && vis(p[1])) { pushSprite(F.sprites, homeToy('slip'), p[0] * TS, p[1] * TS, { minLight: [0.46, 0.42, 0.46] }); shadowAt(F, p[0] * TS, p[1] * TS, 0.3, 0.12, 0.7); } }; }
