// ================= 搶贏了：故事卡、禮物、店貓名冊、成就 =================
// 贏第一次：看到牠的一段故事。贏三次：牠把自己的招牌配件送你（衣櫃裡穿得到）
OUTFITS.push(
  { id: 'goldstar', slot: 'glass', name: '金星眼鏡', r: 'SR', limited: 'rv:ji' }, { id: 'guihua', slot: 'hat', name: '桂花圈', r: 'SR', limited: 'rv:gui' }, { id: 'rosepin', slot: 'hat', name: '紅玫瑰夾', r: 'SR', limited: 'rv:rose' }, { id: 'pinkheart', slot: 'glass', name: '粉紅愛心鏡', r: 'SR', limited: 'rv:kui' }, { id: 'scope', slot: 'glass', name: '導航鏡片', r: 'SR', limited: 'rv:kevin' },
  { id: 'kasa', slot: 'hat', name: '竹斗笠', r: 'SR', limited: 'rv:liu' }, { id: 'oldround', slot: 'glass', name: '紫框眼鏡', r: 'SR', limited: 'rv:lin' }, { id: 'snowmuff', slot: 'hat', name: '雪白耳罩', r: 'SR', limited: 'rv:bai' }, { id: 'fugui', slot: 'hat', name: '牡丹寶冠', r: 'SSR', limited: 'rv:peony' }, { id: 'springleaf', slot: 'cape', name: '春葉披風', r: 'SSR', limited: 'rv:saint', c: '#5a9a4e', d: '#d8f0a0' },
);
{ const cc = capeC, cd = capeD; capeC = function (g) { return g && g.capeO === 'royal' ? '#8c1f3e' : cc(g); }; capeD = function (g) { return g && g.capeO === 'royal' ? '#f0c65a' : cd(g); }; CAPE3.royal = { pt: 5 }; }
const outfitHow = o => (/^rv:/.test(o.limited) ? `・贏${SHOP_CATS[o.limited.slice(3)].name}三次` : `・${SEASONS.find(x => x.id === o.limited).name}的任務`), outfitTag = o => (/^rv:/.test(o.limited) ? '店貓的禮物' : '季節限定');
const RV_GIFT = Object.fromEntries(OUTFITS.filter(o => /^rv:/.test(o.limited || '')).map(o => [o.limited.slice(3), o]));
const RV_TALE = {
  ji: ['星星的口袋', '搶來的東西，牠都藏在攤車底下：', '瓶蓋、髮夾、半顆鈕扣。', '阿吉說，牠記得每一樣是哪一天撿的。'],
  gui: ['桂圓的半匙', '桂嬸每天給牠一匙小魚，', '牠每天留半匙，放在隔壁小貓的碗裡。', '……難怪晚上老是吃不飽。'],
  rose: ['刺刺的門', '牠小時候，被關在門外一整夜。', '從那天起，只要有東西擋在前面，', '牠就想撞開。'],
  kui: ['第四千零一張', '小葵的手機裡，有四千張牠的照片。', '牠最喜歡的那張是糊的：', '小葵抱著牠笑，忘了看鏡頭。'],
  kevin: ['Logo 的最後一站', '牠每天巡店三次，路線從來不變。', '最後一站，是 Kevin 的辦公桌底下。', '業績再難看，牠都準時趴在他腳上。'],
  liu: ['剪刀的那一聲喵', '去年開始，劉師傅的手會抖。', '牠就學會看花瓣落地的那一刻，', '喵一聲。……剪。'],
  lin: ['蘭蘭的眼睛', '三年前，牠的眼睛就看不見了。', '林老不知道，牠也不打算讓他知道。', '蘭園裡的每一盆花，牠都聽得出來。'],
  bai: ['雪球是灰色的', '白先生撿到牠的那天，牠是一團灰。', '洗了三次，才發現是白的。', '牠一直很怕，自己會變回去。'],
  peony: ['富貴的紙箱', '牠的碗是金的，床是絲的。', '可是牠最喜歡的，是一個舊紙箱。', '裡面墊著夫人年輕時的圍裙。'],
  saint: ['春天', '牠不是不動，牠是在等。', '等到沒有人看的時候，', '再把落下的花，一朵一朵擺回樹下。'],
};
const rvN = r => Object.values((r.hr || {}).win || {}).reduce((a, b) => a + b, 0), rvKinds = r => Object.keys(RV).filter(k => ((r.hr || {}).win || {})[k] > 0).length;
// ---------- 卡片上的圖 ----------
function rvRays(g, w, h, t, a, b, cx = w / 2, cy = h * 0.55) { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; const R = Math.hypot(w, h); for (let i = 0; i < 14; i++) { const q = i / 14 * TAU + t * 0.12; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, q, q + TAU / 28); g.fill(); } }
function rvTaleArt(id) {
  return (g, w, h, t) => {
    const M = hrM(id), P = SHOP_CATS[id].pal, z = h * 1.62; rvRays(g, w, h, t, shade(M.col, -0.32), 'rgba(255,255,255,0.13)'); CT.glow(g, w / 2, h * 0.55, h * 0.6, '#fff6dc', 0.55); const im = rvFace(id, t % 4.6 < 0.16 ? 'happy' : 'open'); g.drawImage(im, w / 2 - z / 2, h * 0.56 - z * 0.62 + Math.sin(t * 1.6) * 2, z, z); void P;
    CT.flower(g, RV[id].t, w * 0.13, h * 0.72, h * 0.42, -0.3 + Math.sin(t * 1.3) * 0.05); const k = clamp((t - 0.55) / 0.16, 0, 1), s = h * 0.17 * (1 + (1 - k) * 1.6); if (k > 0) { g.save(); g.globalAlpha = k; g.translate(w * 0.86, h * 0.74); g.rotate(-0.2); g.strokeStyle = '#d8323a'; g.lineWidth = h * 0.022; CM.rr(g, -s, -s, s * 2, s * 2, s * 0.24); g.stroke(); g.fillStyle = '#d8323a'; g.font = `900 ${s * 1.42}px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('勝', 0, s * 0.08); g.restore(); }
  };
}
// 花喵戴上牠送的配件
function rvGiftArt(id, coat) {
  const O1 = RV_GIFT[id]; let im = null; return (g, w, h, t) => {
    rvRays(g, w, h, t, '#f6c6d2', 'rgba(255,255,255,0.4)'); CT.glow(g, w / 2, h * 0.5, h * 0.7, '#fffbe4', 0.8); if (O1.slot === 'cape') { if (!im) { im = makeCanvas(600, 460); const q = im.getContext('2d'); withGear({ capeO: O1.id }, () => { const J = cposeQ('sit', { np: 1.14, eo: 1.05, smile: 1, cam: 0.8 }); for (let i = 0; i < 3; i++) cuteCat(i === 2 ? q : makeCanvas(4, 4).getContext('2d'), 'rvgift', i * 0.1, Object.assign({}, J), 1.05, 300, 420, 12.4); }); } const z = h * 1.05; g.drawImage(im, w / 2 - z * 0.65, h * 0.98 - z + Math.sin(t * 1.6) * 2, z * 1.304, z); }
    else { if (!im) { im = makeCanvas(420, 420); const q = im.getContext('2d'); q.scale(3, 3); q.lineJoin = q.lineCap = 'round'; rigHead(q, 70, 90, 0, 6.8, { coat, gear: { [O1.slot]: O1.id }, q: { eo: 1.05, lid: 0.12, pu: 0.8, smile: 1 } }); } const z = h * 1.6; g.drawImage(im, w / 2 - z / 2, h * 0.56 - z * 0.64 + Math.sin(t * 1.6) * 2, z, z); }
    for (let i = 0; i < 7; i++) { const u = (t * 0.5 + i / 7) % 1, a = i * 2.4; CT.spark(g, w / 2 + Math.cos(a) * w * 0.4 * (0.6 + u * 0.4), h * 0.5 + Math.sin(a) * h * 0.4, h * 0.075 * Math.sin(u * Math.PI) + 0.1, i % 2 ? '#ffd84a' : '#ffffff'); }
    const z2 = h * 0.46; g.drawImage(rvFace(id, 'happy'), w - z2 * 0.98, h - z2 * 0.86, z2, z2);
  };
}
function rvCard(hm, m) { hm.card = { m, t: 0, first: 0, rv: 1 }; Input.release(); UI.setAction(null); UI.setSkills([]); SFX.play('chime'); Input.game = type => { if (type === 'down' || type === 'tap' || type === 'key' || type === 'press') hm.closeCard(); return true; }; }
rvReward = function (hm, R) {
  const n = R.cardN, run = hm.run, id = R.id, fl = FLOWERS[R.f.t].name, how = R.winHow === 'out' ? `${fl}搶到手了！` : R.pst() === 'cat' || R.pst() === 'oc' ? `${R.name}放棄了，${fl}是你的！` : `${R.name}走了！${fl}還在，快去拿`; UI.toast(`${how}　罐罐 +5${n === 1 || sfN(run, id) < 1 ? `　願賭服輸：${R.name}答應來花店上一天班` : n < 3 ? `　再贏 ${3 - n} 次，牠會送你東西` : ''}`, 4200);
  if (n === 1) { const T = RV_TALE[id]; rvCard(hm, { title: T[0], text: T.slice(1), draw: rvTaleArt(id) }); } else if (R.gave) rvCard(hm, { title: `${R.name}的禮物`, text: [`牠把「${RV_GIFT[id].name}」放在你面前，`, '頭也不回地走了。', '（衣櫃裡穿得到）'], draw: rvGiftArt(id, coatNow()) }); void run;
};
// 贏的那一刻就記下來（還沒看到卡片就離開也不會漏）
{ const w = HomeRival.prototype.win; HomeRival.prototype.win = function (how) { const was = this.scored; w.call(this, how); if (was) return; const run = this.hm.run, H = hrOf(run); if ((H.win[this.id] || 0) >= 3 && !H.gift[this.id]) { H.gift[this.id] = 1; wardrobe(run).own[RV_GIFT[this.id].id] = 1; this.gave = 1; } }; }

// ---------- 圖鑑：店貓名冊 ----------
const RV_IMG = {}; function rvImgURL(id, met) { const k = id + (met ? 1 : 0); if (RV_IMG[k]) return RV_IMG[k]; const c = makeCanvas(132, 132), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(rvFace(id, 'open'), 0, 0, 132, 132); if (!met) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#4a4468'; g.fillRect(0, 0, 132, 132); } return (RV_IMG[k] = c.toDataURL('image/png')); }
function rvBookHTML(run) {
  const H = hrOf(run), n = rvKinds(run), rows = MASTERS.filter(M => RV[M.id]).map(M => { const id = M.id, C = RV[id], met = H.met[id], w = H.win[id] || 0, l = H.lose[id] || 0, S = SHOP_CATS[id], where = { wang: '王太太家', lin: '林先生家', bo: '阿伯家', mansion: '大宅' }[C.at.home]; return `<li class="rv-row ${w ? 'beat' : ''}"><img src="${rvImgURL(id, met)}" alt="" style="--c:${M.col}"><div><b>${met ? esc(S.name) : '？？？'}<small>　${met ? `${esc(M.name)}的店貓・${w} 勝 ${l} 敗` : `聽說會出現在${where}`}</small></b><p>${met ? `「${esc(C.motto)}」` : '還沒碰過'}</p>${w ? `<p class="wk">弱點：${esc(C.weak)}</p><p class="tl">${RV_TALE[id].slice(1).map(esc).join('')}</p>` : met ? `<p class="wk">${esc(C.hint)}？</p>` : ''}${H.gift[id] ? `<p class="gf">送你：${esc(RV_GIFT[id].name)}</p>` : w ? `<p class="gf no">${w < 3 ? `再贏 ${3 - w} 次，牠會送你東西` : '牠好像準備了東西要給你'}</p>` : ''}${sfBookLine(run, id)}</div></li>`; }).join('');
  return `<h3>店貓名冊　${n}/${Object.keys(RV).length}</h3><p class="lead">對手花店的貓，晚上也會溜進鄰居家搶花。每一隻都有弱點。搶輸你的，白天會來花店上班；同一隻來三次，就教你一樣本事。搶贏正要來論劍的那一家，他的好花就會變少。</p><ul class="rv-list">${rows}</ul>`;
}
// ---------- 花藝論劍：店貓搶輸了，主人的好花就少一點 ----------
const rvDuelK = c => (c ? 1 - 0.04 * Math.min(3, c.hrW || 0) + 0.03 * Math.min(3, c.hrL || 0) : 1);
function rvDuelNote(M, c) { const S = SHOP_CATS[M.id]; if (!S || !c || !(c.hrW || c.hrL)) return ''; const k = Math.round((rvDuelK(c) - 1) * 100); return `<p class="du-lv rv">${k <= 0 ? `你從${esc(S.name)}嘴裡搶回了花：${esc(M.name)}功力 ${k}%` : `${esc(S.name)}叼走了好花：${esc(M.name)}功力 +${k}%`}</p>`; }
// ---------- 成就 ----------
ACH.push(
  { id: 'rv1', name: '這朵是我的', desc: '在別人家裡搶贏一隻店貓', c: r => rvN(r) >= 1, cans: 15 }, { id: 'rvstat', name: '組合擺飾', desc: '拔河拔到一半，騙過了來看的人', c: r => (r.stats.rvStatue || 0) >= 1, cans: 20 }, { id: 'rvtug3', name: '後面那隻也出力', desc: '橘貓咬著你的尾巴，一起拔贏了', c: r => (r.stats.rvTug3 || 0) >= 1, cans: 20 }, { id: 'rvout', name: '請慢走', desc: '讓五隻店貓被人請出去', c: r => (r.stats.rvEvict || 0) >= 5, cans: 40 },
  { id: 'rviai', name: '比花瓣還快', desc: '花瓣落地的那一刻，贏過剪刀', c: r => (r.stats.rvIaiWin || 0) >= 1, cans: 30 }, { id: 'rvbomb', name: '最佳配角', desc: '搶走網美的鏡頭', c: r => (r.stats.rvBomb || 0) >= 1, cans: 20 }, { id: 'rvhush', name: '沒有聲音的腳', desc: '在蘭蘭面前拿走花，牠沒有聽見', c: r => (r.stats.rvHush || 0) >= 1, cans: 30 },
  { id: 'rvdoor', name: '今天公休', desc: '橘貓守住貓門，店貓只好再繞回去', c: r => (r.stats.rvDoor || 0) >= 1, cans: 20 }, { id: 'rvlate', name: '慢了一步', desc: '店貓還在外面繞，你的花已經塞出去了', c: r => (r.stats.rvLate || 0) >= 1, cans: 20 },
  { id: 'rvall', name: '知己知彼', desc: '十隻店貓都搶贏過', c: r => rvKinds(r) >= 10, cans: 150, title: '店貓剋星' }, { id: 'rvgift', name: '不打不相識', desc: '十隻店貓都送了你東西', c: r => Object.keys((r.hr || {}).gift || {}).length >= 10, cans: 300, title: '花貓盟主' },
);
// ---------- 竹斗笠：尖尖的，零件庫裡沒有，自己車一個 ----------
function kasaMesh() {
  if (CG_LIB.g_kasa || !CG_LIB.g_straw) return; const O1 = [[0.02, 10.3], [0.55, 9.95], [1.9, 8.95], [3.7, 7.65], [5.6, 6.35], [7.1, 5.36], [7.5, 5.02]], I1 = [[7.5, 5.02], [7.05, 4.92], [5.2, 6.0], [3.2, 7.35], [1.4, 8.55], [0.02, 9.4]], P = [], N = [], A = [], I = [], S = 40;
  const lathe = (R, sg, ao) => { const b0 = P.length / 3; for (let j = 0; j < R.length; j++) { const p = R[Math.max(0, j - 1)], q = R[Math.min(R.length - 1, j + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nr = -dy / l, ny = dx / l; for (let i = 0; i <= S; i++) { const a = i / S * TAU, c = Math.cos(a), s = Math.sin(a); P.push(0.1 + c * R[j][0], R[j][1], s * R[j][0]); N.push(c * nr, ny, s * nr); A.push(ao); } } for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < S; i++) { const a = b0 + j * (S + 1) + i, b = a + S + 1; if (sg > 0) I.push(a, a + 1, b, b, a + 1, b + 1); else I.push(a, a + 1, b, b, a + 1, b + 1); } }; lathe(O1, 1, 1); lathe(I1, -1, 0.55);
  CG_LIB.g_kasa = { n: P.length / 3, f: I.length, P: new Float32Array(P), N: new Float32Array(N), A: new Float32Array(A), I: new Uint16Array(I), b: 'rigid' };
}
GEAR3.hat.springcrown = [['g_garA', '#ffd3e2', 0], ['g_garB', '#ffffff', 0], ['g_garC', '#ffb3cf', 0], ['g_garD', '#ffe9f2', 0], ['g_garH', '#ffe27a', 0], ['g_garL', '#5c9c52', 0]];
GEAR3.hat.kasa = [['g_kasa', '#c9a05e', 0, { pt: 9, c2: '#8d6a36', z: 1 }]];
{ const g3 = gear3; gear3 = function (G2) { if (G2 && G2.hat === 'kasa' && !CG_LIB.g_kasa) kasaMesh(); return g3(G2); }; }
