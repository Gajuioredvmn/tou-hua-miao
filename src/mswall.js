// ================= 花店裡：鎮店花台、貓碗 =================
// 鎮店花台：從高手店裡叼回來的花，一枝一個玻璃罩，擺在花店最裡面。走過去按「看」，看得到每家的星星和還差什麼
// 貓碗：每天可以吃一頓（照使用者家裡那隻貓吃飯的樣子演），吃飽了晚上比較會撒嬌
const KS = { x0: 3.1, x1: 6.6, z0: 4.5, z1: 5.5, zm: 5.0, h0: 0.8, h1: 0.4 }, BOWL = [12.28, 10.72];
const ksOn = run => msN(run) > 0;
function drawKingVase(id, got) {
  const t = MS_FLOWER[id];
  O.eo(0, -1.6, 10.6, 2.6, '#5a3420'); O.e(0, -2.4, 9.8, 1.9, '#7a4a2c');
  O.blobO([[-5.6, -0.2], [5.6, -0.2], [5.6, 2.8], [-5.6, 2.8]], '#e8bc52'); O.curve([[-3.6, 1.3], [3.6, 1.3]], '#8a5a1c', 0.7);
  if (!got) { O.eo(0, -7.4, 4.6, 4.6, '#f2e2c0'); VXR.shape({}, g => { g.fillStyle = '#8a5a34'; g.font = `900 7px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', TOX, TOY - 7.2); }); return; }
  O.e(0, -20, 10, 17.6, 'rgba(196,226,255,0.16)'); {
    O.eo(0, -5.4, 3.4, 2.7, '#a8d4e2'); O.eo(0, -8.2, 2, 1.1, '#c4e6ee'); O.limb(0, -8.6, 0.5, -18, 1, '#4f8a4a'); O.eo(-3, -13, 2.6, 1.1, '#5a9a52', { rot: 0.5 }); O.eo(3.4, -14.6, 2.6, 1.1, '#6aa85e', { rot: -0.6 });
    HEAD2[t](0.4, -23, 2.15, 0.3);
  }
  O.curve([[-10, -4], [-10.2, -22], [-7.4, -32], [0, -37.4], [7.4, -32], [10.2, -22], [10, -4]], 'rgba(226,242,255,0.85)', 0.8); O.curve([[-7.2, -10], [-7.4, -22], [-5, -30]], 'rgba(255,255,255,0.75)', 1.3); O.curve([[7.6, -13], [7.7, -20]], 'rgba(255,255,255,0.4)', 0.8);
  O.eo(0, -38.8, 1.5, 1.5, '#ffd84d');
}
const toonKingVase = (id, got) => toonFrameInfo(toonFrame('kingv-' + id + (got ? 1 : 0), 26, 46, () => { TOY -= 3; drawKingVase(id, got); TOY += 3; }), false, 0.5, 0.74);
function drawCatBowl(full) {
  O.eo(0, -3.2, 10.5, 4.4, '#e86a86'); O.e(0, -1.6, 9.8, 2.6, '#c84a6a'); O.eo(0, -5.4, 9, 2.9, '#fff4ea'); O.e(0, -5.2, 7.6, 2.2, '#d8c4b4');
  if (full) { O.eo(0, -5.8, 6.6, 1.9, '#a8683a'); for (const [x, y] of [[-4, -6.2], [-1.4, -6.9], [1.6, -6.3], [4, -6.6], [0.2, -5.6]]) O.e(x, y, 1.5, 0.9, x > 0 ? '#c8864a' : '#b87440'); }
  O.dot(0, -1.8, 1.2, '#fff'); for (const [x, y] of [[-1.7, -3.3], [0, -3.8], [1.7, -3.3]]) O.dot(x, y, 0.7, '#fff');
}
const toonCatBowl = f => toonFrameInfo(toonFrame('catbowl' + (f ? 1 : 0), 24, 12, () => drawCatBowl(f)), false, 0.5, 0.74);
function ksMesh(st) {
  if (st.king) return st.king; const m = new MeshBuilder(), V = paintFlat('#8a1f36', { seed: 4 }), Vt = paintFlat('#a42c44', { seed: 5 }), Gd = { img: paintFlat('#d8a63e', { seed: 2 }) }, Wd = { img: paintWood('#5a3422') };
  const cloth = (w, h) => { const c = makeCanvas(Math.round(w * 90), Math.round(h * 90)), g = c.getContext('2d'); g.drawImage(V, 0, 0, c.width, c.height); for (let x = 0; x < c.width; x += 15) { const q = g.createLinearGradient(x, 0, x + 15, 0); q.addColorStop(0, 'rgba(30,0,12,0.5)'); q.addColorStop(0.5, 'rgba(255,150,150,0.2)'); q.addColorStop(1, 'rgba(30,0,12,0.5)'); g.fillStyle = q; g.fillRect(x, 0, 15, c.height); } g.fillStyle = '#e8bc52'; g.fillRect(0, c.height - 7, c.width, 4); return c; };
  const { x0, x1, z0, z1, zm, h0, h1 } = KS, w = x1 - x0; m.box(x0, 0, z0, x1, h0, zm, { front: { img: cloth(w, h0) }, left: { img: V }, right: { img: V }, top: { img: Vt } }); m.box(x0, 0, zm, x1, h1, z1, { front: { img: cloth(w, h1) }, left: { img: V }, right: { img: V }, top: { img: Vt } });
  for (const [z, h] of [[zm, h0], [z1, h1]]) m.box(x0 - 0.03, h - 0.03, z - 0.02, x1 + 0.03, h + 0.015, z + 0.03, { top: Gd, front: Gd, left: Gd, right: Gd });
  const pl = makeCanvas(256, 74), g = pl.getContext('2d'); g.drawImage(paintFlat('#e2b24a', { seed: 9 }), 0, 0, 256, 74); g.strokeStyle = '#7a4a14'; g.lineWidth = 5; g.strokeRect(6, 6, 244, 62); g.fillStyle = '#5a2c12'; g.font = `900 40px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('鎮店花', 128, 39); m.quad(pl, [4.37, 0.33, z1 + 0.035], [5.33, 0.33, z1 + 0.035], [5.33, 0.06, z1 + 0.035], [4.37, 0.06, z1 + 0.035], [0, 0, 1]);
  return (st.king = m.build());
}
{
  const bowl = S => S.n > 1 || (S.run.month || 1) > 1, sd = shopDecor3D; shopDecor3D = function (sc, F, st, store) {
    sd(sc, F, st, store); const run = sc.run, cp = Math.cos(R3.pitch), t = sc.cat.t || 0; if (bowl(sc)) { pushSprite(F.sprites, toonCatBowl(sc.close ? sc.close.t < 9 : !sc.ate && run.fed !== dayKey(run)), BOWL[0] * TS, BOWL[1] * TS, { minLight: [0.74, 0.7, 0.68] }); shadowAt(F, BOWL[0] * TS, BOWL[1] * TS, 0.7, 0.3); }
    if (!ksOn(run)) return; for (const p of ksMesh(st)) F.lit.push({ mesh: p.mesh, img: p.img, o: { minLight: [0.2, 0.17, 0.16] } }); shadowAt(F, 4.85 * TS, 5.2 * TS, 3.8, 0.3);
    MS_IDS.forEach((id, i) => { const back = i > 4, x = KS.x0 + 0.39 + (i % 5) * 0.68, z = back ? 4.79 : 5.28, h = back ? KS.h0 : KS.h1, got = msGot(run, id); pushSprite(F.sprites, toonKingVase(id, got), x * TS, z * TS, { lift: h * cp, minLight: got ? [0.82, 0.78, 0.74] : [0.4, 0.38, 0.42] }); if (got) glowQuad(F.glow, x, h + 0.52, z + 0.04, 0.42, [1, 0.88, 0.6, 0.13 + 0.05 * Math.sin(t * 2 + i)]); });
  };
  const P = DayScene.prototype, ld = P.layoutDisplays, ft = P.findTarget, oa = P.onAction, up = P.update;
  P.layoutDisplays = function () { ld.call(this); for (const k of (ksOn(this.run) ? ['3,5', '4,5', '5,5', '6,5', '3,4', '4,4', '5,4', '6,4'] : []).concat(bowl(this) ? ['12,10'] : [])) if (!this.blocked.has(k)) { this.blocked.add(k); this.decorBlocks.push(k); } };
  const free = S => S.mode === 'play' && (!S.target || S.target.kind === 'knock') && !S.cat.jump && !S.close && !S.job && !UI.modalOpen && !Film.on;
  P.findTarget = function () {
    ft.call(this); if (this.close) { this.target = null; UI.setAction(null); return; } if (!free(this)) return; const c = this.cat, X = c.x / TS, Z = c.y / TS;
    if (ksOn(this.run) && X > KS.x0 - 0.5 && X < KS.x1 + 0.5 && Z > KS.z1 && Z < (this.target ? 6.55 : 6.9)) { this.target = { kind: 'king', ref: { x: 4.85 * TS, y: 5.0 * TS }, mk: 1.95 }; UI.setAction('看'); }
    else if (Math.hypot(X - BOWL[0], Z - BOWL[1]) < (this.target ? Math.min(1.3, Math.hypot(c.x - this.target.ref.x, c.y - this.target.ref.y) / TS) : 1.3) && bowl(this) && !this.ate && this.run.fed !== dayKey(this.run)) { this.target = { kind: 'bowl', ref: { x: BOWL[0] * TS, y: BOWL[1] * TS }, mk: 0.75 }; UI.setAction('吃飯'); }
  };
  P.onAction = function () {
    const q = this.target; if (q && q.kind === 'king') { SFX.play('ui'); UI.msWall(this.run); return; } if (!q || q.kind !== 'bowl') return oa.call(this);
    const c = this.cat; this.ate = 1; catEat(c, BOWL[0], BOWL[1] - 0.02, { side: -1, clip: 'eat' }); this.close = { x: BOWL[0] - 0.5, z: BOWL[1] - 0.3, t: 0, d: 13.2 }; CATV.purrOnce(0.6, 2.4); UI.setAction(null); Input.release();
  };
  P.update = function (dt) {
    const C = this.close; if (C) { C.t += dt; const c = this.cat, st = Input.vector ? Input.vector() : null; if (C.t > 1.05 && C.t < 3.6 || C.t > 4.7 && C.t < 7.9) { if (!(C.s > C.t)) { C.s = C.t + 0.42; SFX.noise(0.035, { vol: 0.05, freq: 1700 }); SFX.noise(0.03, { vol: 0.035, freq: 900, delay: 0.09 }); } }
      if (C.t > C.d || UI.modalOpen || Film.on || (C.t > 3.4 && st && st.mag > 0.3)) { this.close = null; c.play = null; this.run.fed = dayKey(this.run); itemsPending(this.run).full = 1; this.fx.hearts(c.x, c.y - 10, 4); SFX.play('heart'); UI.toast('吃飽了！今晚撒嬌更容易成功', 2800); } }
    return up.call(this, dt);
  };
}
// ---------- 鎮店花台那一頁 ----------
function msWallHTML(run) {
  const n = msN(run), st = MS_IDS.reduce((a, k) => a + msStar(run, k), 0), LB = ['拿到花', '沒被發現', '兩段回憶']; let sum = 0;
  const rows = MS_IDS.map(id => { const M = msM(id), D = MSHOP[id], t = MS_FLOWER[id], F = FLOWERS[t], got = msGot(run, id), s = run.ms && run.ms.s[id], open = D && msOpen(run, id), S = s ? s.st : [0, 0, 0]; if (got) sum += F.price; const q = D && D.visit ? D.visit.filter(v => typeof v === 'string').pop() : '';
    return `<li class="fl ${got ? 'got' : ''}"><img src="${G.icons[t]}" alt=""><div><b>${got ? esc(F.name) : '？？？'}</b><span class="px">${got ? money(F.price) : ''}</span><em>${got || (s && s.n) ? esc(M.shop) : '還沒去過'}</em><p>${got ? `${esc(M.name)}${q ? `：「${esc(q)}」` : ''}` : s && s.n ? '去過了，還沒叼到。晚上再跟牠走一次' : open ? `${esc(msCat(id))}這幾天會在花店旁邊等你` : id === 'saint' ? '其他九家都去過以後' : '先去上一家看看'}</p>${got ? `<p class="ks-st">${LB.map((b, i) => `<span class="${S[i] ? 'on' : ''}">${S[i] ? '★' : '☆'}${b}</span>`).join('')}</p>` : ''}</div></li>`; }).join('');
  return `<div class="bk-goal ${n >= 10 ? 'done' : ''}">鎮店花 <b class="px">${n}/10</b>　星星 <b class="px">${st}/30</b></div>${sum ? `<p class="hint">每天早上各多一枝可以賣，加起來 ${money(sum)}。</p>` : ''}<ul class="fl-list">${rows}</ul>`;
}
UI.msWall = function (run) { this.modal(`<p class="eyebrow">從十位高手的店裡叼回來的</p><h2>鎮店花台</h2>${msWallHTML(run)}`, [{ label: '關起來', primary: true }], { cls: 'shop', pause: true }); };
ACH.push(
  { id: 'ms1', name: '鎮店之寶', desc: '從高手的店裡叼回第一枝鎮店花', c: r => msN(r) >= 1, cans: 15 },
  { id: 'ms5', name: '屋脊上的朋友', desc: '五家高手的花店都叼到鎮店花', c: r => msN(r) >= 5, cans: 50 },
  { id: 'ms10', name: '十大高手都認識我', desc: '十枝鎮店花都叼回來', c: r => msN(r) >= 10, cans: 160, title: '花道神偷' },
  { id: 'ms3s', name: '來無影去無蹤', desc: '在一家高手的店裡拿滿三顆星', c: r => MS_IDS.some(k => msStar(r, k) >= 3), cans: 20 },
  { id: 'ms30', name: '三十顆星', desc: '十家高手的店都拿滿三顆星', c: r => MS_IDS.every(k => msStar(r, k) >= 3), cans: 200, title: '夜裡的傳說' },
  { id: 'msgag', name: '貓就是貓', desc: '在一枝春的樹下，四個很想按的按鈕全部按過', c: r => (r.stats.spGag || 0) === 15, cans: 25 },
  { id: 'mshold', name: '難得忍住', desc: '陪一枝春坐完四個季節，一個按鈕都沒有按', c: r => (r.stats.spYear || 0) >= 1, cans: 25, title: '坐得住的貓' },
  { id: 'tp1', name: '紙箱飛行', desc: '世界巡店：在別的城市交到第一個朋友', c: r => tpStars(r) >= 1, cans: 20 },
  { id: 'tp3', name: '環遊世界的貓', desc: '世界巡店：東京、巴黎、荷蘭都交到朋友', c: r => ['tokyo', 'paris', 'ams'].every(k => tpS(r, k).st > 0), cans: 60 },
  { id: 'tp9', name: '世界都是我的花園', desc: '世界巡店：一共拿到九顆星', c: r => tpStars(r) >= 9, cans: 150 },
  { id: 'tp5', name: '五個時區的朋友', desc: '世界巡店：五個城市都交到朋友', c: r => TRIPS.every(k => tpS(r, k).st > 0), cans: 100 },
  { id: 'tp15', name: '地球是圓的，花也是', desc: '世界巡店：五個城市都拿到三顆星', c: r => tpStars(r) >= 15, cans: 300 },
  { id: 'fsall', name: '統治全世界花店', desc: '五間海外分店全部裝修到最浮誇', c: r => TRIPS.every(k => ((r.fs || {})[k] || {}).lv >= 5), cans: 500 },
  { id: 'fs1', name: '海外第一家', desc: '在世界的另一邊有了自己的花店', c: r => Object.values(r.fs || {}).some(q => q.n > 0), cans: 20 },
  { id: 'fs3', name: '裝潢大師', desc: '把一間海外分店裝修到第三級', c: r => Object.values(r.fs || {}).some(q => q.lv >= 3), cans: 40 },
  { id: 'fs5', name: '這是花店嗎', desc: '把一間海外分店裝修到最浮誇', c: r => Object.values(r.fs || {}).some(q => q.lv >= 5), cans: 120 },
  { id: 'fsb', name: '生意興隆', desc: '海外分店的生意拿到三顆星', c: r => Object.values(r.fs || {}).some(q => q.st >= 3), cans: 40 },
  { id: 'rt1', name: '會飛的寄貨單', desc: '貓咪花路：第一次把花送到另一個城市', c: r => ((r.rt || {}).n || 0) >= 1, cans: 20 },
  { id: 'rt12', name: '國際快遞貓', desc: '貓咪花路：送了十二次', c: r => ((r.rt || {}).n || 0) >= 12, cans: 60 },
  { id: 'rtl3', name: '看得見的花路', desc: '把一條花路升到三級', c: r => Object.values((r.rt || {}).lv || {}).some(n => n >= RT_ND[2]), cans: 60 },
  { id: 'rtev', name: '天空什麼都有', desc: '花路上遇過海鷗、打雷、鯨魚、候鳥和流星', c: r => Object.keys(SKV).every(k => ((r.rt || {}).ev || {})[k]), cans: 80 },
  { id: 'fsev', name: '處變不驚', desc: '海外分店的每一種突發狀況都處理過', c: r => ['dark', 'kits', 'star', 'bees'].every(k => ((r.rt || {}).se || {})[k]), cans: 80 },
  { id: 'td1', name: '帶起流行的貓', desc: '讓一種花變成全世界的流行', c: r => ((r.td || {}).n || 0) >= 1, cans: 30 },
  { id: 'td3', name: '今年就是這朵', desc: '讓一種花紅到每間店都掛它的旗子', c: r => Object.values((r.td || {}).best || {}).some(v => v >= 3), cans: 60 },
  { id: 'td6', name: '喵時尚總編輯', desc: '讓六種不同的花都流行過', c: r => Object.keys((r.td || {}).best || {}).length >= 6, cans: 100 },
  { id: 'sw1', name: '出差的店長', desc: '店貓第一次交換上班', c: r => Object.keys((r.sw || {}).seen || {}).length >= 1, cans: 20 },
  { id: 'sw10', name: '見過世面', desc: '交換日記寫了十篇', c: r => Object.keys((r.sw || {}).seen || {}).length >= 10, cans: 80 },
  { id: 'sw20', name: '交換日記寫滿了', desc: '二十種換班組合全部看過', c: r => Object.keys((r.sw || {}).seen || {}).length >= 20, cans: 200 },
  { id: 'ga1', name: '盛大登場', desc: '辦了第一場世界大活動', c: r => Object.values((r.ga || {}).n || {}).some(v => v > 0), cans: 40 },
  { id: 'ga3', name: '全世界的派對', desc: '花車大遊行、花之時裝週、跨年花火都辦過', c: r => GA_ID.every(k => ((r.ga || {}).n || {})[k] > 0), cans: 150 },
  { id: 'bx1', name: '這個才香', desc: '把第一間不謝花變成自己的二號店', c: r => Object.keys((r.bx || {}).own || {}).length >= 1, cans: 60 },
  { id: 'bx5', name: '把塑膠花比下去', desc: '五個城市的不謝花都變成二號店', c: r => Object.keys((r.bx || {}).own || {}).length >= 5, cans: 200 },
  { id: 'bxfin', name: '花會謝，貓會再偷', desc: '登上不謝號，打贏最後一戰', c: r => !!(r.bx || {}).fin, cans: 300 },
  { id: 'al1', name: '第一面旗子', desc: '在花街談成第一家合作的店', c: r => alN(r) >= 1, cans: 15 },
  { id: 'al4', name: '半條街都是我的', desc: '花街上插了四面旗子', c: r => alN(r) >= 4, cans: 40 },
  { id: 'al10', name: '整條花街', desc: '十位高手的店，全部插上花喵的旗子', c: r => alN(r) >= 10, cans: 160, title: '花街老大' },
  { id: 'al3s', name: '超級店員', desc: '替高手顧店，拿到三顆星', c: r => MS_IDS.some(k => alS(r, k).st >= 3), cans: 20 },
  { id: 'al30', name: '全能工讀貓', desc: '十家店都顧到三顆星', c: r => alStars(r) >= 30, cans: 200, title: '年度最佳員工' },
);
