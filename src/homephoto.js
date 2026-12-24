// ================= 合照：橘貓黏著人的時候，花喵也過去坐好，就會拍一張 =================
// 橘貓在跟某個人演對手戲的時候，那個人只看著橘貓；花喵走到旁邊、坐著不動，他就會發現「怎麼又多一隻」，拿出手機倒數三秒。
// 照片是當場從畫面拍下來的，收在圖鑑「鄰居」頁的相簿。阿伯沒有手機：他看到的是紙窗底下的兩個影子。
const PHOTOS = [
  { id: 'tv', home: 'wang', title: '合照：八點檔時間', hint: '有人的電視被擋住的時候……', L: ['……怎麼又多一隻？', '來來來，手機放這裡，倒數三秒！', '好可愛喔，這張要洗出來。'], blur: '哎唷，糊掉了啦！', pose: 'sofayay', mood: 'laugh', text: ['王太太和兩隻貓。', '那天電視演了什麼，', '她後來完全不記得。'] },
  { id: 'keys', home: 'lin', title: '合照：加班中', hint: '有人加班加不下去的時候……', L: ['……兩、兩隻？！', '不要動不要動，我設倒數！', '（馬上設成桌布了）'], blur: '啊……糊掉了。', pose: 'deskyay', mood: 'joy', text: ['林先生、兩隻貓，', '還有寫到一半的報告。', '主管問他為什麼一直笑。'] },
  { id: 'lap', home: 'lin', title: '合照：不能動', hint: '有人腳麻了的時候……', L: ['……又、又來一隻！', '腳不能動，手還可以。倒數三秒！', '（傳給媽媽了）'], blur: '啊……糊掉了。', pose: 'lapyay', mood: 'joy', text: ['拍的時候，他的腳已經麻了。', '他說，這是今年', '最好的一個晚上。'] },
  { id: 'window', home: 'bo', title: '紙窗底下的影子', hint: '月光照在紙窗上的時候……', text: ['紙窗底下，有兩條尾巴。', '阿伯在外面站了很久，', '一直沒有敲窗。'] },
  { id: 'bell', home: 'mansion', title: '合照：工作資料', hint: '有人說「僅此一次」的時候……', L: ['……連您也來了。', '……請看前面。計時器，三秒。', '（存進一個叫「工作」的資料夾）'], blur: '……失禮，請再一次。', pose: 'waitb', mood: 'shy', text: ['管家站得比平常還要直。', '檔案的名字是', '「工作用 001」。'] },
  { id: 'letter', home: 'mansion', title: '合照：夫人的手機', hint: '有人的合約被坐住的時候……', L: ['……你們，是一起的？', '管家說，按這裡會倒數三秒。', '……拍得真好。傳給小嚴。'], blur: '……再一次，不要動。', pose: 'deskchin', mood: 'smile', text: ['夫人手機裡的第一張合照。', '桌上的合約，被坐出了', '一個圓圓的印子。'] },
];
const photoOf = id => PHOTOS.find(p => p.id === id), photosOf = run => run.photos || (run.photos = {});
Object.assign(GEST, {
  sofayay: t => ({ feet: { lx: 5.2, rx: 5.2, ly: 2.4, ry: 2.4, lz: -2.7, rz: 2.7 }, L: [7.4, 34.8, -6.2], R: [7.4, 34.8, 6.2], lo: 1, ro: 1, hr: Math.sin(t * 2.6) * 0.08 }),
  lapyay: t => ({ feet: { lx: 5.2, rx: 5.2, ly: 2.4, ry: 2.4, lz: -2.7, rz: 2.7 }, R: [5.6, 39.0 + Math.sin(t * 7) * 0.4, 13.2], hR: 'open', L: [6.6, 18.8, -6.0], hr: 0.12, hp: 0.04 }),
  deskyay: t => ({ feet: { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }, R: [4.4, 40.0 + Math.sin(t * 7) * 0.4, 14.4], hR: 'open', L: [9.0, 21.4, -5.6], lo: 1, hr: 0.08, prop: 'hphones' }),
  deskchin: t => ({ feet: { lx: 4.8, rx: 4.8, ly: 2.2, ry: 2.2, lz: -2.7, rz: 2.7 }, L: [9.4, 21.4, -5.2], lo: 1, R: [7.0, 32.0, 3.0], ro: 1, hr: 0.14 + Math.sin(t * 1.4) * 0.03, hp: -0.02 }),
});
Object.assign(HAND_OF, { sofayay: HAND_OF.cheeks, lapyay: HAND_OF.wave, deskyay: HAND_OF.wave, deskchin: HAND_OF.chin });

// ---------- 湊熱鬧 ----------
{
  const P = HomeDuo.prototype, up = P.update; P.update = function (dt) { up.call(this, dt); this.joinIn(dt); if (this.flash > 0) this.flash -= dt; if (this.calmT > 0) this.calmT -= dt; };
  // 橘貓在黏人的時候，花喵過去坐著不動
  P.joinIn = function (dt) {
    const hm = this.hm, c = hm.cat, n = this.mate, p = this.job && photoOf(this.job), calm = !c.moving && !c.jump && !c.und && !hm.hs && !hm.tr && !hm.doll && !this.off && this.fl === hm.floor; if (hm.D.id === 'bo') { boMoon(this, hm, dt, calm); return; }
    if (!p || p.id === 'window' || !n || this.shot || !(this.job === 'bell' ? this.pet === 1 : this.got())) { this.jt = 0; return; } const X = c.x / TS, Z = c.y / TS, a = n.at, nx = a ? a.x : n.x / TS, nz = a ? a.z + 0.4 : n.y / TS, d = Math.min(Math.hypot(X - this.X, Z - this.Z), Math.hypot(X - nx, Z - nz) * 0.86);
    if (!hm.run.flags.ocPh) { this.phT = (this.phT || 0) + dt; if (this.phT > 3) { hm.run.flags.ocPh = 1; UI.toast(`${heOf(n.key)}現在只看得到橘貓，趁現在去拿花！……或是走過去坐在旁邊，跟著湊熱鬧`, 4600); } }
    this.jt = calm && d < 2 && hm.room(Z) === hm.room(this.Z) ? (this.jt || 0) + dt : 0; if (this.jt > 1.1) { this.jt = 0; this.shot = 1; this.take(n, photoTime(n, hm, this, p)); }
  };
  const en = P.end; P.end = function () { this.shot = this.sat = this.moon = this.cnt = 0; return en.call(this); };
  // 坐著不動的花喵，正在看橘貓的人不會當一回事；在他面前走來走去還是會被看到
  const sn = Home.prototype.seen; Home.prototype.seen = function (n) { const D = this.duo, c = this.cat; if (D && D.calmT > 0) return 0;   // 剛拍完照：讓你好好走開
    if (D && n.pin && D.mate === n && !c.moving && !c.jump && (D.shot || (photoOf(D.job) && D.got()))) return 0; return sn.call(this, n); };
  const ov = P.over; P.over = function (g, W, H, s) { ov.call(this, g, W, H, s); if (this.cnt > 0 && !this.hm.card) { const k = 1 - (this.cnt % 1); CM.text(g, W / 2, H * 0.27, String(Math.ceil(this.cnt)), '#fff6dc', 54 - k * 14, 1 - k * 0.6); } if (this.flash > 0) { g.save(); g.fillStyle = `rgba(255,255,255,${clamp(this.flash / 0.34, 0, 1) * 0.92})`; g.fillRect(0, 0, W, H); g.restore(); } };
}
function* photoTime(n, hm, D, p) {
  const c = hm.cat, first = !photosOf(hm.run)[p.id], seat = dt => { if (n.sitK > 0 || n.wantSit) n.seatStep(dt); n.lookAng = undefined; n.eyeOn(0.3, 1.2); }, front = dt => { if (n.at || n === hm.butler) { n.ang = angTurn(n.ang, Math.PI / 2, dt * 4); n.dir = 'down'; if (!n.at) n.turning = 0.1; } }; D.timer(12); n.setEmote('ex', 1.1); SFX.play('ex'); n.talk(p.L[0], 1.9); yield* n.wait(1.9, dt => { seat(dt); n.feel('shock', n.at ? (hm.D.id === 'wang' ? 'sofa' : p.id === 'lap' ? 'lapcat' : p.id === 'keys' ? 'deskstop' : 'deskup') : 'waitb'); });
  for (let tr = 0; tr < 3; tr++) {
    n.talk(p.L[1], 1.9); yield* n.wait(1.5, dt => { seat(dt); front(dt); n.feel('smile', p.pose); }); let bad = 0; D.cnt = 3; const x0 = c.x, y0 = c.y; let last = 4;
    while (D.cnt > 0 && D.got()) { const dt = yield; seat(dt); front(dt); n.feel(p.mood, p.pose); D.cnt -= dt * 1.15; const k = Math.ceil(D.cnt); if (k !== last && k > 0) { last = k; SFX.tone(880, 0.07, { vol: 0.1, type: 'sine' }); } if (!c.moving) c.play = { n: 'sit', o: { np: 1.06, eo: 1.04, hr: 0.1 }, psi: 1.25, k: 1.5 }; if (Math.hypot(c.x - x0, c.y - y0) > 0.45 * TS) bad = 1; } D.cnt = 0;
    if (Math.hypot(c.x / TS - D.X, c.y / TS - D.Z) > 3.4 || hm.fl(c.y / TS) !== D.fl) { n.talk('……欸？跑掉了。', 1.8); yield* n.wait(1.4, dt => { seat(dt); n.feel('sad', p.pose); }); break; }
    SFX.noise(0.05, { vol: 0.24, freq: 2600 }); SFX.tone(1900, 0.03, { vol: 0.1, type: 'square' }); SFX.noise(0.07, { vol: 0.16, freq: 1500, delay: 0.09 }); if (!bad) duoShoot(hm, D, n, p, first); D.flash = 0.34; hm.fx.text(c.x, c.y - 14, '喀嚓！', '#fff6dc', 1.1, 1.2); yield* n.wait(0.75, dt => { seat(dt); front(dt); n.feel(p.mood, p.pose); }); if (!bad) { c.play = null; break; } n.talk(p.blur, 1.7); yield* n.wait(1.5, dt => { seat(dt); n.feel('worry', p.pose); });
  }
  c.play = null; D.calmT = 4.2; n.talk(p.L[2], 2.2); yield* n.wait(2.1, dt => { seat(dt); n.feel('love', n.at ? p.pose : 'phone'); }); if (n.eyes0) n.eyes0(); if (D.pet === 1) D.pet = 2;
}
// 按下快門：下一次畫好畫面的時候，把人和兩隻貓那一塊剪下來
function duoShoot(hm, D, n, p, first) { hm.snapReq = { D, n, p, first }; }
function duoSnap(hm) {
  const { D, n, p, first } = hm.snapReq; hm.snapReq = null; const c = hm.cat, o = D.oc, cp = Math.cos(R3.pitch), cv = GL3.gl.canvas, W = R3.W, H = R3.H, k = cv.width / W, P = []; for (const q of [c, o]) { P.push(R3.at(q.x, q.y + 0.5, 0.98 * CZ + (q.h || 0) * cp), R3.at(q.x, q.y + 0.5, (q.h || 0) * cp - 0.1)); }
  if (p.id === 'window') { P.push(GL3.project(clamp(n.x / TS, 4.4, 7.8), 2.5, 0.2)); } else { P.push(hm.headAt(n)); if (n.at) P.push(R3.at(n.at.x * TS, n.at.z * TS, 0.5)); else P.push(R3.at(n.x, n.y, 0)); } const u = (R3.ppu || 40), xs = P.map(q => q[0]), ys = P.map(q => q[1]); let x0 = Math.min(...xs) - u * 0.85, x1 = Math.max(...xs) + u * 0.85, y0 = Math.min(...ys) - u * 0.4, y1 = Math.max(...ys) + u * 0.35; const as = 1.28; let w = Math.max(x1 - x0, (y1 - y0) * as); w = Math.min(w, W, H * 0.8 * as); const h = w / as, x = clamp((x0 + x1) / 2 - w / 2, 0, W - w), y = clamp((y0 + y1) / 2 - h / 2, 0, H - h);
  const pic = makeCanvas(576, 450), g = pic.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, x * k, y * k, w * k, h * k, 0, 0, 576, 450); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,246,226,0.42)'; g.fillRect(0, 0, 576, 450); g.globalCompositeOperation = 'source-over'; const v = g.createRadialGradient(288, 215, 170, 288, 225, 400); v.addColorStop(0, 'rgba(255,220,170,0.08)'); v.addColorStop(1, 'rgba(40,16,30,0.42)'); g.fillStyle = v; g.fillRect(0, 0, 576, 450); const hh = Math.floor(hm.time / 60) % 24, mm = Math.floor(hm.time % 60); g.font = `700 21px ${BOLD_FONT}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.shadowColor = '#ff7a1a'; g.shadowBlur = 7; g.fillStyle = '#ffb45a'; g.fillText(`${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, 554, 428); g.shadowBlur = 0;
  photosOf(hm.run)[p.id] = { m: hm.run.month, n: hm.run.night, t: Math.floor(hm.time) }; photoSave(p.id, pic); hm.stats.photos = (hm.stats.photos || 0) + 1; hm.photoCard = { p, pic, first, t: 1.05 };
}
const PHOTO_MEM = {};   // 這次開遊戲拍的，直接留著；下次再開就從瀏覽器裡拿
function photoSave(id, pic) { PHOTO_MEM[id] = null; try { const s = makeCanvas(360, 281); s.getContext('2d').drawImage(pic, 0, 0, 360, 281); const u = s.toDataURL('image/jpeg', 0.74); PHOTO_MEM[id] = u; localStorage.setItem('thm-ph-' + id, u); } catch (e) { /* 存不下就只留文字 */ } }
function photoLoad(id) { if (PHOTO_MEM[id]) return PHOTO_MEM[id]; try { const u = localStorage.getItem('thm-ph-' + id); if (u && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u)) return (PHOTO_MEM[id] = u); } catch (e) { /* 沒有就算了 */ } return null; }
// 照片洗出來：小卡片
{
  const P = Home.prototype, up = P.update; P.update = function (dt) { const q = this.photoCard; if (q && !this.card && this.sc.mode === 'zone') { q.t -= dt; if (q.t <= 0) { this.photoCard = null; const { p, pic, first } = q; this.card = { m: { title: p.title, text: p.text, draw: (g, w, h) => { const s = Math.max(w / 576, h / 450); g.drawImage(pic, (w - 576 * s) / 2, (h - 450 * s) / 2, 576 * s, 450 * s); } }, t: 0, first: 0, photo: p, neu: first }; Input.release(); UI.setAction(null); UI.setSkills([]); SFX.play('chime'); Input.game = type => { if (type === 'down' || type === 'tap' || type === 'key' || type === 'press') this.closeCard(); return true; }; } } up.call(this, dt); };
  const cl = P.closeCard; P.closeCard = function () { const C = this.card; cl.call(this); if (!C || this.card || !C.photo) return; const run = this.run, k = PHOTOS.filter(p => photosOf(run)[p.id]).length; if (C.neu) { run.cans += 10; const who = C.photo.home; addBond(run, who, 2); SFX.play('heart'); UI.toast(`相簿多了一張合照（${k}/${PHOTOS.length}）！罐罐 +10${this.D.id === 'mansion' ? '' : '，交情也變好了'}${k === 1 ? '。圖鑑的「鄰居」頁翻得到' : ''}`, k === 1 ? 4600 : 3400); } else UI.toast('又拍了一張，換掉相簿裡舊的那張', 2200); };
}

// ================= 阿伯家：紙窗底下的兩個影子 =================
// 走進和室，橘貓會自己跑去紙窗底下坐著等你。過去坐在旁邊：阿伯剛好繞到屋子後面，看到兩條尾巴
function boMoon(D, hm, dt, calm) {
  const w = hm.bo, c = hm.cat, X = c.x / TS, Z = c.y / TS, out = w.out && !w.want && !hm.napping && w.state === 'live' && !w.pin && hm.time < BO_TEA - 8; if (hm.moonDone || !D.on || D.off) return; const inR = hm.room(Z).z0 === 0 && !hm.hs;
  if (!D.job && inR && out && !c.und && !hm.moonAsk) { hm.moonT = (hm.moonT || 0) + dt; if (hm.moonT > 1.6 && D.fl === hm.floor) { hm.moonAsk = 1; D.begin('moon', moonSeat(D, hm)); } }
  if (D.job !== 'moon' || !D.sat) { hm.moonJ = 0; return; } hm.moonJ = calm && inR && Math.hypot(X - D.X, Z - D.Z) < 1.9 && Math.hypot(X - D.X, Z - D.Z) > 0.45 && Z < 3.6 && out ? (hm.moonJ || 0) + dt : D.moon ? hm.moonJ : 0; if (hm.moonJ > 1 && !D.moon) { D.moon = 1; D.take(w, boWindow(w, hm, D)); }
}
function* moonSeat(D, hm) {
  const o = D.oc, c = hm.cat; D.say('（來這邊）', 1.8); SFX.play('mewO'); const x = Math.hypot(c.x / TS - 6.2, c.y / TS - 1.9) < 0.8 ? 7.05 : 6.2; if (!(yield* D.go(x + 0.1, 3.98, 52))) return; yield* D.leap(x, 1.9, 0.64, { dur: 0.6 }); if (D.brk) return; D.sat = 1; let k = 0;
  while ((k < 15 || D.moon) && !D.brk && k < 60) { const dt = yield; k += dt; if (D.moon === 2) break; if (!D.moon && (Math.hypot(c.x / TS - D.X, c.y / TS - D.Z) > 6 || hm.room(c.y / TS).z0 !== 0)) break; const near = Math.hypot(c.x / TS - D.X, c.y / TS - D.Z) < 1.8, sg = c.x > o.x ? 1 : -1; o.dir = sg > 0 ? 'right' : 'left'; o.play = { n: 'sit', o: { np: 1.06, hp: 0.22, ty: Math.sin(D.t * 1.5) * 0.7, hr: near ? sg * 0.1 : 0 }, psi: near ? -Math.PI / 2 + sg * 0.42 : -Math.PI / 2 + 0.3, k: 1 }; if (D.moon && !c.moving) { c.dir = 'up'; c.play = { n: 'sit', o: { np: 1.06, hp: 0.22, ty: Math.sin(D.t * 1.5 + 1) * 0.7, hr: -sg * 0.1 }, psi: -Math.PI / 2 - sg * 0.42, k: 1 }; } }
  if (D.moon && c.play) c.play = null; D.sat = 0; D.moon = 0; yield* D.hopDown();
}
function* boWindow(w, hm, D) {
  const c = hm.cat, still = () => D.job === 'moon' && !D.brk && Math.hypot(c.x / TS - D.X, c.y / TS - D.Z) < 2.3; if (w.side === 'S') { yield* w.slide(8.9, 42); w.side = 'E'; w.torchOut = false; w.susp = 0; } yield* w.wait(0.5); w.place('N', 8.3); w.ang = Math.PI; const mid = (c.x / TS + D.X) / 2, X = clamp(mid > 6.1 ? mid - 1.2 : mid + 1.1, 4.9, 7.5); yield* w.slide(X, 15); w.dir = 'down'; w.turning = 0.1; const hold = (t, m, g) => w.wait(t, () => { w.dir = 'down'; w.turning = 0.1; w.feel(m, g); return still(); });
  if (still()) { w.setEmote('dots', 1.4); yield* hold(1.5, 'shock', 'idle'); } if (still()) { w.talk('……阿虎？', 2.4); SFX.tone(392, 1.6, { vol: 0.07, type: 'sine' }); SFX.tone(523, 1.8, { vol: 0.06, type: 'sine', delay: 0.5 }); yield* hold(2.7, 'moved', 'heart'); }
  if (still()) { w.talk('……今天，有朋友陪你啊。', 2.8); hm.moonLn = 1; hm.fx.hearts((c.x + D.oc.x) / 2, Math.min(c.y, D.oc.y) - 12, 2); yield* hold(1.6, 'tender', 'heart'); }
  if (still()) { const p = photoOf('window'), first = !photosOf(hm.run)[p.id]; duoShoot(hm, D, w, p, first); hm.moonDone = 1; SFX.play('chime'); yield* hold(1.5, 'tender', 'wave'); w.talk('慢慢看，月亮很漂亮。', 2.4); yield* hold(2.0, 'smile', 'wave'); } else { w.talk('……是我看錯了吧。', 2); yield* w.wait(1.2, () => w.feel('calm', 'idle')); }
  D.moon = 2; yield* w.slide(3.4, 15); w.side = 'W'; yield* w.wait(2.0); w.place('S', 0.9);
}
// ---------- 圖鑑：相簿 ----------
function albumHTML(run) {
  const P = photosOf(run), n = PHOTOS.filter(p => P[p.id]).length; return `<h3>相簿　${n}/${PHOTOS.length}</h3><p class="hint">橘貓在黏人的時候，花喵也過去坐在旁邊，就會拍一張合照。</p><ul class="ph-grid">${PHOTOS.map((p, i) => { const q = P[p.id], u = q && photoLoad(p.id); return `<li class="${q ? 'got' : ''}" style="--r:${[-2, 1.5, -1, 2, -1.5, 1][i % 6]}deg">${u ? `<img src="${u}" alt="">` : `<div class="ph-q">${q ? '♥' : '？'}</div>`}<b>${q ? esc(p.title.replace('合照：', '')) : '？？？'}</b><p>${q ? `第 ${q.m} 個月　第 ${q.n} 晚` : esc(p.hint)}</p></li>`; }).join('')}</ul>`;
}
