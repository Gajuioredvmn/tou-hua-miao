// ================= 你帶起流行 =================
// 常偷的、常送的、擺在櫥窗的花，會慢慢變成全世界的流行：
//   1 大家把它別在頭髮上　2 衣服也換成那個顏色　3 每一間店都掛上它的大旗子
// 流行的那種花，花路上賣得更好，海外分店每天也多賺一點。流行過了就換下一種，每一種都會留下一本雜誌封面
const TD_NEED = [12, 30, 60];
const tdOf = run => run.td || (run.td = { p: {}, now: '', s: 0, win: '', d: '', best: {}, pend: '' });
const tdOk = k => FLOWERS[k] && !FLOWERS[k].toxic && k !== 'wilt';
const tdLv = run => { const T = tdOf(run); return !T.now ? 0 : T.s >= TD_NEED[2] ? 3 : T.s >= TD_NEED[1] ? 2 : 1; };
const tdMul = (run, k) => (tdOf(run).now === k ? 1 + 0.15 * tdLv(run) : 1);
function tdAdd(run, k, n) {
  if (!tdOk(k) || k.startsWith('tu_') && !(k = 'tulip')) return; const T = tdOf(run), l0 = tdLv(run); if (T.now === k) { T.s += n; const l = tdLv(run); if (l > l0) { T.pend = k; } T.best[k] = Math.max(T.best[k] || 0, l); return; }
  T.p[k] = (T.p[k] || 0) + n; const cur = T.now ? 10 + T.s * 0.35 : 0; if (T.p[k] >= Math.max(TD_NEED[0], Math.min(34, cur))) { if (T.now) T.p[T.now] = 0; T.now = k; T.s = TD_NEED[0]; T.p[k] = 0; T.pend = k; T.best[k] = Math.max(T.best[k] || 0, 1); T.n = (T.n || 0) + 1; }
}
// 每天早上算一次：昨晚偷了什麼、櫥窗擺什麼；沒人提的花慢慢退燒
function tdDay(run, stock) { const T = tdOf(run), d = rtDay(run); if (T.d === d) return; T.d = d; for (const k in T.p) { T.p[k] *= 0.9; if (T.p[k] < 0.3) delete T.p[k]; } const c = {}; for (const f of stock || []) if (tdOk(f.t)) c[f.t] = (c[f.t] || 0) + 1; for (const k in c) tdAdd(run, k, Math.min(4, c[k])); if (T.win) tdAdd(run, T.win, 4); }
{ const f0 = fsDay; fsDay = function (run, id, lv) { const v = f0(run, id, lv), l = tdLv(run); return v ? Math.round(v * (1 + 0.05 * l) / 100) * 100 : 0; }; FsZone.prototype.sold9 = function (w, n) { tdAdd(this.run, w.fl, 5 + Math.min(4, Math.floor(n / 5))); }; }
// ---------- 戴在頭上 ----------
function tdBloom(k) { const id = 'tdb' + k; if (TEX[id]) return TEX[id]; const s = ctSprig(k), w = s.width, h = s.height, g0 = s.getContext('2d').getImageData(0, 0, w, h).data; let y0 = h; for (let y = 0; y < h && y0 === h; y++) for (let x = 0; x < w; x++) if (g0[(y * w + x) * 4 + 3] > 40) { y0 = y; break; } const H = Math.round((h - y0) * 0.56); let a = w, b = 0; for (let y = y0; y < y0 + H; y++) for (let x = 0; x < w; x++) if (g0[(y * w + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.max(b, x); } const W = Math.max(4, b - a + 1), c = makeCanvas(W, H), g = c.getContext('2d'); g.drawImage(s, a, y0, W, H, 0, 0, W, H); c.__mip = true; return (TEX[id] = { img: c, r: W / H }); }
const tdHash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// 這個人今天有沒有戴；流行越久，戴的人越多
const tdWears = (run, key) => { const l = tdLv(run); return l && tdHash(key + tdOf(run).now) % 10 < [0, 5, 8, 10][l]; };
function tdWear(F, n, y0 = 0) { const run = G.run; if (!run || !run.td || !run.td.now || n.hidden || n.hat3 || n.nowear || !n.wearAll && !tdWears(run, (n.key || '').split('~')[0])) return; const p = n.mrig && n.mrig.headP; if (!p) return; const u = MF.sc / TU, cp = Math.cos(R3.pitch), B = tdBloom(run.td.now), a = n.fa === undefined || n.moving ? n.ang || 0 : n.fa, kid = (PEOPLE[n.key] || {}).kid || 1, h = 0.33 * (kid < 1 ? 0.85 : 1), sx = Math.cos(a) > 0.5 ? -0.12 : Math.cos(a) < -0.5 ? 0.12 : 0.3, bk = Math.sin(a) < -0.5; pushSprite(F.sprites, { img: B.img, w: h * B.r, h, lift: 0 }, n.x + (p[0] * u + sx) * TS, n.y + (bk ? -0.5 : 0.9), { lift: -p[1] * u + 0.06 + y0 * cp, minLight: [0.62, 0.58, 0.6] }); }
// 流行色的衣服：同一個人，換一件
function tdKey(run, k) { const l = tdLv(run); if (l < 2 || !PEOPLE[k] || !tdWears(run, k) || tdHash(k) % 3 === 0) return k; const f = tdOf(run).now, id = k + '~' + f; if (!PEOPLE[id]) { const P = PEOPLE[k], c = FLOWERS[f].color, q = Object.assign({}, P, { key: id, shirt: c }); if (P.pal) q.pal = Object.assign({}, P.pal, P.pal.shirt ? { shirt: c } : {}); PEOPLE[id] = q; if (SHE.has(k)) SHE.add(id); } return id; }
{
  const m0 = FsZone.prototype.man; FsZone.prototype.man = function (k, ...a) { return m0.call(this, tdKey(this.run, k), ...a); };
  const d0 = fsDraw; fsDraw = function (hm, F, L, D) { d0(hm, F, L, D); for (const n of hm.folk) tdWear(F, n); const l = tdLv(hm.run); if (l >= 3 || hm.vog) tdFlags(hm, F, D); };
}
// 三級：掛兩面大旗子，中間吊一朵超大的花
function tdFlags(hm, F, D) {
  const k = tdOf(hm.run).now; if (!k) return; const id = 'flag' + k; let m = hm.C2[id]; if (!m) { const c = hmCv(1.1, 2.7, (g, w, h) => { const col = FLOWERS[k].color, q = mixC(col, '#fff6ea', 0.72), e = mixC(col, '#5a1c3a', 0.45); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h - 0.02); g.lineTo(w / 2, h - 0.34); g.lineTo(0, h - 0.02); g.fill(); g.strokeStyle = e; g.lineWidth = 0.06; g.strokeRect(0.07, 0.07, w - 0.14, h - 0.62); const B = tdBloom(k).img, s = 0.78 / Math.max(B.width, B.height); g.drawImage(B, w / 2 - B.width * s / 2, 0.52 - B.height * s / 2, B.width * s, B.height * s); g.fillStyle = e; g.font = `900 0.3px ${BOLD_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'今年流行'].forEach((t, i) => g.fillText(t, w / 2, 1.18 + i * 0.29)); }, 150), b = new MeshBuilder(); b.quad(c, [-0.55, 0, 0], [0.55, 0, 0], [0.55, -2.7, 0], [-0.55, -2.7, 0], [0, 0, 1]); m = hm.C2[id] = b.build(); }
  const wd = R3.W > R3.H; for (const s of [-1, 1]) for (const q of m) F.lit.push({ mesh: q.mesh, img: q.img, o: { off: [6 + s * (wd ? 5.2 : 2.35), wd ? D.H - 0.5 : 4.55, 0.5], minLight: [0.62, 0.6, 0.6], alphaTest: 0.4 } });
}
// ---------- 上封面 ----------
FsZone.prototype.vogue = function* () {
  const run = this.run, T = tdOf(run), k = T.pend, l = tdLv(run), D = FSH[this.cid], c = this.cat, hm = this; T.pend = ''; if (!tdOk(k)) return; this.film(true); this.crowd(false); D.place(this); this.vog = l >= 3 ? 1 : 0; const bx = 6; this.shotAt(bx, 3.3, 1.12, 2.8, 1.35); this.sc.snapCam = true; c.x = bx * TS; c.y = 6.3 * TS; c.play = { n: 'sit', o: { eo: 1.2, look: -0.5 }, psi: 2.2, k: 1.6 }; this.pal.put(bx - 3.2, 6.4, 0, 'right');
  yield* this.pal.walk([[bx - 1.15, 6.4]], 52); this.pal.say(['', '你看你看！大家都把它別在頭上！', '現在連衣服都是這個顏色了！', '全世界！全世界都在流行！'][l], 2.2); this.crowd(false); yield* this.hold(1.3); const X = [-2.35, -1.2, 0.05, 1.25, 2.35], P = X.map((x, i) => { const n = this.man(D.guests[i % D.guests.length], x < 0 || (i === 2 && l % 2) ? -2 - i * 0.4 : D.W + 2 + (4 - i) * 0.4, 5.5, { rest: ['happy', 'idle'], speed: 44 }); n.ev = 1; n.wearAll = 1; n.script = (function* () { yield* n.walkTo(bx + x, 5.35 + Math.abs(x) * 0.07, 1); n.moving = false; n.psi = Math.PI / 2; n.do('happy', ['cheer', 'cheeks', 'clap', 'cheer', 'cheeks'][i], 9); for (; ;) yield; })(); return n; });
  yield* this.hold(1.2); let w = 0; while (P.some(n => n.psi === undefined) && w < 5) w += yield; this.pal.oc.play = { n: 'sit', o: { cam: 0.7, smile: 0.8 }, psi: 1.0, k: 2 }; c.play = { n: 'sit', o: { cam: 0.9, smile: 1, eo: 1.2, np: 1.1 }, psi: 1.1, k: 3 }; yield* this.hold(0.6); this.snap9 = 1; this.fl9 = 1; SFX.noise(0.12, { vol: 0.2, freq: 4200 }); SFX.play('knock'); yield* this.hold(0.5, dt => { this.fl9 = Math.max(0, this.fl9 - dt * 3); }); this.fl9 = 0; SFX.play('chime');
  this.cov = { t: 0, k, l, img: this.shot9 }; let ok = 0; this.cine2(false); UI.setAction('好'); this.wantBtn = () => { ok = 1; }; while (!ok) { this.cov.t += yield; } this.wantBtn = null; UI.setAction(null); SFX.play('ui'); this.cov = null; this.vog = 0; this.folk = this.folk.filter(n => !n.ev); fsSave(run); checkAchievements(run); D.place(this); this.wide();
};
const TD_HEAD = ['別在耳朵上就對了', '從頭到腳都是花', '一隻貓，改變了全世界'];
{
  const o0 = rtOver; rtOver = function (hm, g, W, H) {
    o0(hm, g, W, H); if (hm.snap9) { hm.snap9 = 0; try { const cv = GL3.gl.canvas, k = cv.width / W, [x, y] = R3.at(6 * TS, 5.6 * TS, 0.9), u = Math.min(W, H * 0.9, (R3.ppu || 40) * 5.7), p = makeCanvas(480, 480); p.getContext('2d').drawImage(cv, Math.max(0, x - u / 2) * k, (y - u * 0.55) * k, u * k, u * k, 0, 0, 480, 480); hm.shot9 = p; } catch (e) { } } if (hm.fl9 > 0) { g.save(); g.globalAlpha = hm.fl9; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); }
    const C = hm.cov; if (C) { const k = smooth(clamp(C.t / 0.35, 0, 1)), h = Math.min(H * (W > H ? 0.86 : 0.6), 460), w = h * 0.74; g.save(); g.fillStyle = `rgba(20,12,30,${0.5 * k})`; g.fillRect(0, 0, W, H); g.translate(W / 2, H * (W > H ? 0.49 : 0.42) + (1 - k) * 60); g.rotate((1 - k) * 0.3 - 0.03); g.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); g.globalAlpha = k; tdCover(g, w, h, C); g.restore(); }
  };
}
function tdCover(g, w, h, C) {
  const col = FLOWERS[C.k].color, pale = mixC(col, '#fff4e8', 0.6), ink = mixC(col, '#3a1430', 0.68), B = tdBloom(C.k).img; g.save(); g.translate(-w / 2, -h / 2); g.shadowColor = 'rgba(20,10,30,0.55)'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.fillStyle = pale; g.fillRect(0, 0, w, h); g.shadowColor = 'transparent'; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); { const s = w * 1.15 / B.width; g.globalAlpha *= 0.3; g.drawImage(B, w * 0.42, -h * 0.05, B.width * s, B.height * s); } g.restore();
  g.textBaseline = 'middle'; g.fillStyle = ink; g.font = `900 ${Math.round(w * 0.235)}px ${BOLD_FONT}`; g.textAlign = 'center'; g.fillText('喵時尚', w / 2, h * 0.115); const y = h * 0.225, s = w * 0.88; if (C.img) { g.drawImage(C.img, 0, 0, 480, 480, w * 0.06, y, s, s * 0.92); } else { g.fillStyle = col; g.fillRect(w * 0.06, y, s, s * 0.92); } { const b = w * 0.3 / Math.max(B.width, B.height); g.save(); g.translate(w * 0.87, y + s * 0.03); g.rotate(0.2); g.drawImage(B, -B.width * b / 2, -B.height * b / 2, B.width * b, B.height * b); g.restore(); }
  g.textAlign = 'left'; g.font = `900 ${Math.round(w * 0.098)}px ${BOLD_FONT}`; g.fillText(`今年就是${rtFlName(C.k)}`, w * 0.06, h * 0.882); g.font = `900 ${Math.round(w * 0.05)}px ${BOLD_FONT}`; g.fillStyle = mixC(ink, '#ffffff', 0.15); g.fillText(TD_HEAD[C.l - 1], w * 0.06, h * 0.945); g.textAlign = 'right'; g.fillText(`第 ${C.n || tdOf(G.run).n || 1} 期`, w * 0.94, h * 0.945); g.restore();
}
// ---------- 世界地圖上的流行榜：看現在流行什麼，選一種擺進所有店的櫥窗 ----------
{
  const u0 = worldUI.draw; worldUI.draw = function (S) { u0.call(this, S); const el = this.el, run = S.run; if (!el || el.hidden || !rtShops(run).length) return; const T = tdOf(run), l = tdLv(run), b = document.createElement('button'); b.type = 'button'; b.className = 'td-chip'; b.innerHTML = T.now ? `<img src="${rtIcon(T.now)}" alt=""><span><small>現在流行</small>${rtFlName(T.now)}</span><i>${[1, 2, 3].map(i => `<u class="${i <= l ? 'on' : ''}"></u>`).join('')}</i>` : '<span><small>現在流行</small>還沒有</span>'; b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => { SFX.init(); SFX.resume(); SFX.play('ui'); tdModal(S); }); el.appendChild(b); };
}
function tdModal(S) {
  const run = S.run, T = tdOf(run), l = tdLv(run), K = [...new Set([...rtShops(run).flatMap(k => FSH[k].F), ...Object.keys(T.p), ...RT_HOME])].filter(k => tdOk(k) && !k.startsWith('tu_') && k !== T.now).sort((a, b) => (T.p[b] || 0) - (T.p[a] || 0)).slice(0, 8), need = Math.max(TD_NEED[0], Math.min(34, T.now ? 10 + T.s * 0.35 : 0));
  UI.modal(`<div class="td-top">${T.now ? `<img src="${rtIcon(T.now)}" alt=""><div><h2>${rtFlName(T.now)}</h2><p>${['', '大家把它別在頭髮上', '衣服也換成這個顏色了', '每一間店都掛著它的旗子'][l]}</p><div class="td-bar"><i style="width:${Math.min(100, T.s / TD_NEED[Math.min(2, l)] * 100)}%"></i></div></div>` : '<div><h2>還沒有流行</h2><p>常偷、常送、擺在櫥窗的花，會慢慢紅起來。</p></div>'}</div><p class="td-q">櫥窗想擺哪一種？每天幫它加溫。</p><div class="td-g">${K.map(k => `<button type="button" data-w="${k}" class="${T.win === k ? 'on' : ''}"><img src="${rtIcon(k)}" alt=""><b>${rtFlName(k)}</b><em style="height:${Math.min(100, (T.p[k] || 0) / need * 100)}%"></em>${T.best[k] ? '<s>★</s>' : ''}</button>`).join('')}</div>`, [{ label: '好', primary: true, onClick: () => S.ui() }], { pause: true, cls: 'small td' });
  document.querySelectorAll('.td-g [data-w]').forEach(b => b.addEventListener('click', () => { SFX.play('pick'); const k = b.dataset.w; T.win = T.win === k ? '' : k; document.querySelectorAll('.td-g [data-w]').forEach(q => q.classList.toggle('on', q.dataset.w === T.win)); fsSave(run); }));
}
