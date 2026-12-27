// ================= 小電影：劇情對話用演的 =================
// 沒有對話框、沒有大頭照。有人要說話的時候，鏡頭放低、推近，人就在店裡演：
// 說話的人比手勢、嘴巴跟著字動、講到重點會點頭；聽的人看著對方、跟著變臉；提到貓的時候會剪到花喵。
// 台詞是電影字幕，一句一句浮出來。點一下看下一句；右上角可以跳過。
// 有重點的話，泡泡會等這段戲演完、鏡頭回到店裡才冒出來，不會邊看戲邊手忙腳亂。
const capTone = c => { const n = parseInt(c.slice(1), 16); let r = [n >> 16, n >> 8 & 255, n & 255]; for (let i = 0; i < 14 && r[0] * 0.3 + r[1] * 0.59 + r[2] * 0.11 < 188; i++) r = r.map(v => v + (255 - v) * 0.14); return `rgb(${r.map(Math.round)})`; };
// 拍貓的特寫用長鏡頭（從遠一點的地方拉近拍）：貓就在鏡頭前面的話，後面的人會顯得很小、貓變得跟人一樣大
const CAT_LENS = 0.3;
const Film = {
  k: 0, on: false, t: 0, gap: 0, L: null, n: 0, cam: null, tgt: null, sc: null, cast: new Map(), el: null, skipAll: false, tapped: false, bubbles: [], catN: 0, bar: 0.17, voice: true,
  ui() {
    if (this.el) return this.el; const d = document.createElement('div'); d.id = 'film'; d.hidden = true; d.innerHTML = '<i class="fbar t"></i><i class="fbar b"></i><div class="fcap"><b></b><p></p></div><button type="button" class="fskip">跳過</button><span class="fnext">▾</span>';
    $('app').insertBefore(d, $('modal')); this.el = d; this.capEl = d.querySelector('.fcap'); this.nmEl = d.querySelector('.fcap b'); this.txEl = d.querySelector('.fcap p');
    d.addEventListener('pointerdown', e => { if (!this.on) return; e.preventDefault(); e.stopPropagation(); SFX.init(); SFX.resume(); if (e.target.closest('.fskip')) { this.skipAll = true; SFX.play('ui'); } else this.tapped = true; });
    try { this.voice = localStorage.getItem('thm-voice') !== '0'; } catch (e) { } return d;
  },
  begin(sc) {
    if (this.on && this.sc === sc) return; this.ui(); this.on = true; this.sc = sc; this.n = 0; this.skipAll = false; this.tapped = false; this.tgt = null; this.catN = -9; this.el.hidden = false; void this.el.offsetWidth; this.el.classList.add('on'); document.body.classList.add('filming'); Input.release(); if (sc.cat) { sc.cat.moving = false; sc.cat.running = false; }
    this.key0 = Input.onKey; Input.onKey = (k) => { if (!this.on || UI.modalOpen) return this.key0 ? this.key0(k) : false; if (k === ' ' || k === 'enter' || k === 'e') { this.tapped = true; return true; } if (k === 'escape') { this.skipAll = true; return true; } return true; };
  },
  end() {
    if (!this.on) return; this.on = false; this.L = null; this.el.classList.remove('on'); document.body.classList.remove('filming'); this.capEl.classList.remove('in'); if (Input.onKey && this.key0 !== undefined) Input.onKey = this.key0; this.key0 = undefined; setTimeout(() => { if (!this.on && this.el) this.el.hidden = true; }, 500);
    for (const h of this.cast.keys()) h.film = null; this.cast.clear(); if (this.sc && this.sc.cat) this.sc.cat.play = null; this.skipAll = false;
  },
  // 一句話：切成一小段一小段（照標點），每段開始的時候點一下頭
  say(sc, who, name, text, md, ls, o = {}) {
    this.begin(sc); const P = [], sp = o.slow || { sad: 1.25, cry: 1.3, tender: 1.15, sleepy: 1.35, moved: 1.2, think: 1.12, shock: 0.85, angry: 0.88, laugh: 0.92 }[md.e] || 1; let t = o.pre === undefined ? 0.18 : o.pre;
    for (const s of text.match(/[^，。！？、；：…～—]+[，。！？、；：…～—」』）]*|[，。！？、；：…～—「『（]+/g) || [text]) { const c = s.replace(/[，。！？、；：…～—「」『』（）\s]/g, '').length, d = Math.max(0.12, c * 0.118 * sp), e = s.slice(-1), ps = /[…]/.test(s) ? 0.46 : /[。！？]/.test(e) || /[。！？]/.test(s.slice(-2)) ? 0.3 : /[，、：；～—]/.test(e) ? 0.14 : 0.06; P.push({ s, t0: t, t1: t + d, c, in: false }); t += d + ps * sp; }
    const L = { who, name, text, md, ls, P, t: 0, sp1: t, end: t + clamp(0.55 + text.length * 0.012, 0.6, 1.1) + (o.hold || 0), done: false, cues: [], n: this.n++, narr: !!o.narr, o };
    this.L = L; this.gap = 0; this.cap(L); this.cues(L); return L;
  },
  cap(L) {
    const c = this.capEl; c.classList.remove('in'); void c.offsetWidth; c.className = 'fcap in' + (L.narr ? ' narr' : '') + ' m-' + (L.md ? L.md.e : 'calm') + (L.md && L.md.p === 'whisper' ? ' wh' : '') + (L.text.length > 34 ? ' long' : ''); this.nmEl.textContent = L.narr ? '' : L.name; this.nmEl.hidden = !!L.narr;
    const S = L.who && PEOPLE[L.who.key]; this.nmEl.style.setProperty('--c', S ? capTone(S.cap || (S.clothes === 'suit' ? '#c9b6f0' : S.clothes === 'tank' ? S.pants : S.shirt)) : '#ffd98a'); this.txEl.innerHTML = L.P.map(p => `<span>${esc(p.s)}</span>`).join(''); this.spans = [...this.txEl.children];
  },
  // 分鏡
  cues(L) {
    const strong = { cry: 1, shock: 1, angry: 1, love: 1, moved: 1, shy: 1, laugh: 1, sad: 1 }[L.md.e], Q = L.cues, c = this.sc && this.sc.cat, o = L.o; const D = L.end;
    if (o.shot) { Q.push({ t: 0, s: o.shot, cut: o.cut }); if (o.shot2) Q.push({ t: D * (o.at || 0.55), s: o.shot2, cut: o.cut2 }); return; }
    if (L.n === 0) { Q.push({ t: 0, s: L.ls ? 'two' : 'sp' }); if (D > 1.6) Q.push({ t: Math.min(1.5, D * 0.42), s: strong ? 'close' : 'sp' }); }
    else if (strong) { Q.push({ t: 0, s: 'close' }); if (L.ls && D > 2.6 && L.n % 2) Q.push({ t: D * 0.68, s: 'react' }); }
    else Q.push({ t: 0, s: L.ls && L.n % 4 === 3 ? 'two' : 'sp' });
    const m = L.text.search(/花喵|貓咪|這隻貓|你家的貓|橘貓/); if (c && !c.hidden && m >= 0 && L.n - this.catN > 1 && D > 1.7) { let n = 0, at = 0; for (const p of L.P) { if (n + p.s.length > m) { at = p.t0; break; } n += p.s.length; } this.catN = L.n; const s = Math.max(0.35, at); Q.push({ t: s, s: 'cat', cut: 1 }); if (D - s > 1.9) Q.push({ t: s + 1.25, s: 'sp', cut: 1 }); Q.sort((a, b) => a.t - b.t); }
  },
  headOf(h) { const s = (h.fs || 1) * ((PEOPLE[h.key] || {}).kid || 1); return [h.x / TS, 1.36 * s + this.upOf(h), h.y / TS + 0.04, s * (this.upOf(h) ? 0.9 : 1)]; },
  // 站在櫃台後面的人：鏡頭放低會被櫃台擋住，拍戲的時候讓她站高一點
  upOf(h) { return this.sc && this.sc.kind === 'day' && h.y / TS < 7.15 && h.x / TS > 8.9 && h.x / TS < 14.1 ? 0.36 : 0; },
  aim(name) { // 鏡頭要擺哪：回傳 {x, y(看的高度), z, vh(畫面高), p(俯角)}
    const L = this.L || this.last, asp = GL3.cssW / GL3.cssH, V = (w, h) => Math.max(w / asp, h); if (!L) return this.tgt; const A = L.who ? this.headOf(L.who) : null, B = L.ls ? this.headOf(L.ls) : null, c = this.sc.cat, cs = (this.sc.catScale || 1) * CZ; const S = L.o && L.o.at3;
    if (typeof name === 'object') { const vh = V(name.w, name.h || name.w * 0.95); return { x: name.x, y: name.y, z: name.z, vh, p: name.p === undefined ? 0.16 : name.p }; }
    if (name === 'cat' && c) { const s = cs, vh = V(1.75 * s, 1.5 * s); return { x: c.x / TS, y: 0.62 * s - 0.06 * vh + (c.h || 0), z: c.y / TS + 0.05, vh, p: this.sc.kind === 'day' ? 0.3 : 0.14, fv: CAT_LENS }; }
    if (name === 'catface' && c) { const s = cs, vh = V(1.05 * s, 1.0 * s); return { x: c.x / TS + (c.rig ? c.rig.faceX * 0.15 : 0), y: 0.82 * s - 0.08 * vh + (c.h || 0), z: c.y / TS + 0.05, vh, p: this.sc.kind === 'day' ? 0.26 : 0.1, fv: CAT_LENS }; }
    if (name === 'withcat' && c && A) { const s = A[3], x0 = Math.min(A[0], c.x / TS), x1 = Math.max(A[0], c.x / TS), vh = V((x1 - x0) + 1.75 * s, 2.5 * s); return { x: (x0 + x1) / 2, y: A[1] - 0.17 * vh, z: Math.max(A[2], c.y / TS), vh, p: 0.17 }; }
    if (!A) return this.tgt; const dir = B ? Math.sign(B[0] - A[0]) || 1 : 0;
    if (name === 'two' && B) { const s = Math.max(A[3], B[3]), vh = V(Math.abs(B[0] - A[0]) + 1.95 * s, 2.7 * s); return { x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2 - 0.13 * vh, z: Math.max(A[2], B[2]) - Math.abs(A[2] - B[2]) * 0.35, vh, p: 0.2 }; }
    if (name === 'wide') { const vh = V(5.2 * A[3], 4.0 * A[3]); return { x: A[0], y: A[1] * 0.9, z: A[2], vh, p: 0.24 }; }
    if (name === 'react' && B) { const vh = V(1.75 * B[3], 1.95 * B[3]); return { x: B[0] + dir * 0.1, y: B[1] - 0.12 * vh, z: B[2], vh, p: 0.11 }; }
    if (name === 'close') { const vh = V(1.55 * A[3], 1.7 * A[3]), hw = vh * asp / 2, bx = B ? Math.abs(B[0] - A[0]) - 0.4 * B[3] - hw : 9, cx = !B && c && !c.gone && !c.hidden && this.sc.kind === 'town' ? c.x / TS - A[0] : 0, ov = hw + 0.32 - Math.abs(cx); return { x: A[0] + dir * clamp(bx, -0.1, 0.1) - (Math.abs(cx) > 0.3 && ov > 0 ? Math.sign(cx) * Math.min(0.24, ov) : 0), y: A[1] - 0.1 * vh, z: A[2], vh, p: 0.09 }; }
    let vh = V(2.25 * A[3], 2.35 * A[3]), hw = vh * asp / 2, bx = 9;
    // 聽的人站得太近、切不掉的話，就整個一起拍進來，不要只露半張臉
    if (B) { const d = vh / 2 / Math.tan(R3.fov / 2), k = d / (d + Math.max(-1, A[2] - B[2])), ap = Math.abs(B[0] - A[0]) * k, hb = 0.37 * B[3] * k; bx = ap - hb - hw; if (bx < -0.17 && A[2] - B[2] > -0.5) { const w = ap + hb + 0.62 * A[3]; vh = Math.max(vh, w / asp); return { x: A[0] + dir * (ap + hb - 0.52 * A[3]) / 2, y: A[1] - 0.14 * vh, z: A[2], vh, p: 0.14 }; } }
    const cx = c && !c.gone && !c.hidden && this.sc.kind === 'town' ? c.x / TS - A[0] : 0, sd = Math.abs(cx) > 0.55 && Math.abs(cx) - 0.34 < hw + 0.02 ? -Math.sign(cx) * Math.min(0.32, hw + 0.02 - Math.abs(cx) + 0.34) : 0; return { x: A[0] + dir * clamp(bx, -0.16, 0.26) + (B && Math.sign(cx) === dir ? 0 : sd), y: A[1] - 0.14 * vh, z: A[2], vh, p: 0.14 };
  },
  mouthOf(L) { if (L.narr) return null; const t = L.t; for (const p of L.P) if (t >= p.t0 && t < p.t1 && p.c) { const n = p.c, f = (t - p.t0) / (p.t1 - p.t0) * n, i = Math.floor(f), ch = p.s.replace(/[，。！？、；：…～—「」『』（）\s]/g, '').charCodeAt(i) || 7; const v = 0.32 + ((ch * 37) % 61) / 61 * 0.68; if (L.ci !== p.t0 + i) { L.ci = p.t0 + i; if (i % 2 === 0) this.blip(L.who, ch); } return v * Math.pow(Math.sin(Math.PI * (f - i)), 0.55); } return 0; },
  blip(h, ch) { if (!this.voice || !h) return; const S = PEOPLE[h.key] || {}, b = { meiling: 560, wang: 430, lin: 215, bo: 175, chief: 190, butler: 165, zhou: 180, shui: 170, yan: 690, yu: 520, fen: 500, hua: 250 }[h.key] || (S.kid ? 700 : S.hairStyle === 'pony' || S.hairStyle === 'perm' ? 490 : 220), f = b * (0.92 + ((ch * 13) % 17) / 17 * 0.24); SFX.tone(f, 0.055, { type: 'triangle', vol: 0.026, to: f * 0.93, channel: 'people' }); },
  tick(dt, sc) {
    if (this.sc && sc !== this.sc && this.on) { this.keep = false; this.end(); this.k = 0; } if (!this.on && this.k <= 0) return; this.t += dt; this.k = clamp(this.k + (this.on ? dt / 0.75 : -dt / 0.6), 0, 1);
    const L = this.L; if (!this.on) return; const c = this.sc.cat;
    if (L && !L.done) {
      L.t += dt; if (this.skipAll) { L.t = L.end; } else if (this.tapped) { if (L.t < L.sp1 - 0.25) { L.t = L.sp1; for (const p of L.P) p.in = true; } else if (L.t > 0.25) L.t = L.end; } this.tapped = false;
      L.P.forEach((p, i) => { if (this.spans[i] && L.t >= p.t0 - 0.02 && !this.spans[i].classList.contains('in')) this.spans[i].classList.add('in'); if (!p.in && L.t >= p.t0 && p.c) { p.in = true; const r = L.who && L.who.mrig; if (r) r.accent(i === 0 ? 0.8 : 1); if (i === 1 && L.ls && L.ls.mrig) L.ls.mrig.accent(0.35); } });
      while (L.cues.length && L.t >= L.cues[0].t) { const q = L.cues.shift(); this.shot = q.s; this.shotT = 0; this.cutNow = q.cut || !this.tgt; }
      if (L.t >= L.end) { L.done = true; this.last = L; this.gap = 0; }
    } else { this.gap += dt; if (this.gap > 0.45 && (!this.keep || !this.sc.play)) { const f = this.onEnd; this.end(); if (f) f(); return; } }
    this.stage(L || this.last); this.catWatch(L || this.last);
    // 鏡頭：慢慢推近、輕輕晃
    this.shotT = (this.shotT || 0) + dt; const T = this.aim(this.shot || 'sp'); if (T) { const g = Object.assign({}, T, { fv: T.fv || R3.fov }), push = 1 - Math.min(0.09, this.shotT * 0.018); g.vh *= push; g.x += Math.sin(this.t * 0.5) * 0.012 * T.vh; g.y += Math.sin(this.t * 0.37 + 1) * 0.008 * T.vh; if (!this.tgt || this.cutNow) { this.tgt = g; this.cv = {}; this.cutNow = false; } else { const v = this.cv || (this.cv = {}), w = 5.2, n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (const k of ['x', 'y', 'z', 'vh', 'p', 'fv']) for (let i = 0; i < n; i++) { v[k] = (v[k] || 0) + (w * w * (g[k] - this.tgt[k]) - 1.9 * w * (v[k] || 0)) * h; this.tgt[k] += v[k] * h; } } }
  },
  // 走位：兩個人都稍微朝向鏡頭（像舞台劇），眼睛看著對方
  stage(L) {
    if (!L) return; const seen = new Set(), put = (h, f) => { if (!h) return; h.film = f; this.cast.set(h, 1); seen.add(h); }, a = L.who, b = L.ls, dir = a && b ? (b.x >= a.x ? 1 : -1) : a && L.o && L.o.toCat && this.sc.cat ? (this.sc.cat.x >= a.x ? 1 : -1) : 0, face = (d, k = 0.74) => d > 0 ? k : d < 0 ? Math.PI - k : 1.35, eye = (d, k = 0.42) => d > 0 ? k : d < 0 ? Math.PI - k : Math.PI / 2, o = L.o || {}, live = this.L && !this.L.done;
    if (a && !o.off) put(a, { psi: o.psi !== undefined ? o.psi : face(dir), mood: L.md, mouth: L.narr ? null : live ? this.mouthOf(L) : 0, look: o.look !== undefined ? o.look : eye(dir), lookY: o.lookY, up: this.upOf(a), cam: 0.2 + (Math.sin(this.t * 0.7 + L.n) > 0.8 ? 0.4 : 0), k: 1 });
    if (b) put(b, { psi: face(-dir, 0.62), mood: L.t > 0.45 || L.done ? (o.react ? M_(o.react) : reactTo(L.md)) : b.film && b.film.mood || { e: 'smile', p: 'idle' }, mouth: null, look: eye(-dir, 0.3), up: this.upOf(b), cam: 0.12, k: 1 });
    for (const h of this.cast.keys()) if (!seen.has(h) && h.film && !h.film.hold) { h.film = Object.assign({}, h.film, { mouth: null, mood: { e: 'smile', p: 'idle' } }); }
  },
  catWatch(L) {
    const c = this.sc && this.sc.cat; if (!c || this.noCat || c.busy || !L) return; const w = L.who || L.ls; if (!w) return; const dx = clamp((w.x - c.x) / TS / 3, -1, 1), on = this.shot === 'cat' || this.shot === 'catface', e = L.md.e;
    const O = on ? (e === 'love' || e === 'tender' || e === 'happy' ? { cam: 0.9, eo: 0.02, arc: 0.5, smile: 1, hr: 0.12 } : e === 'angry' || e === 'doubt' ? { cam: 0.9, er: 0.7, el: 0.7, eo: 1.1, pu: 1, lid: 0.02, hp: -0.05 } : e === 'shock' ? { cam: 0.9, eo: 1.25, pu: 1, lid: 0, er: -0.2, el: -0.2 } : { cam: 0.85, hr: 0.2, pu: 0.85 }) : { look: dx, lookup: 0.28 }; c.play = { n: c.bed ? 'loaf' : 'sit', o: O, k: 1.1 };
  },
  // 最前面的演員（或櫃台）在哪：近平面不能切到他們
  frontZ() { let z = -99; for (const h of this.cast.keys()) z = Math.max(z, h.y / TS); const L = this.L || this.last; if (this.zf !== undefined && this.zf !== null) z = Math.max(z, this.zf); if (this.sc.kind === 'day' && L && ((L.who && this.upOf(L.who)) || (L.ls && this.upOf(L.ls)))) z = Math.max(z, 8.0); if ((this.shot === 'cat' || this.shot === 'catface' || this.shot === 'withcat') && this.sc.cat) z = Math.max(z, this.sc.cat.y / TS + 0.4); return z; },
  // 蓋過遊戲鏡頭：從俯視慢慢降下來
  camera() {
    const e = smooth(clamp(this.k, 0, 1)), T = this.tgt; if (!T || e <= 0.0005) return; const G0 = GL3.target, d0 = GL3.dist, p0 = GL3.pitch, fv = lerp(GL3.fov, T.fv || R3.fov, e), p = lerp(p0, T.p, e), d1 = (T.vh / 2) / Math.tan(fv / 2), d = Math.exp(lerp(Math.log(d0), Math.log(d1), e)), y1 = T.y / Math.cos(T.p);
    R3.pitch = p; GL3.camera(lerp(G0[0], T.x, e), lerp(G0[1], y1, e), lerp(G0[2], T.z, e), d, p, fv);
    // 擋在鏡頭前面的東西（玻璃櫥窗、門口的盆栽）用近平面切掉；切到的地板剛好在字幕底下
    const h = lerp(G0[1], y1, e) + Math.sin(p) * d, tn = Math.tan(fv / 2) * (1 - this.bar * 2) , fl = h / (Math.sin(p) + Math.cos(p) * tn), fz = this.frontZ() - T.z, near = Math.max(0.5, lerp(d * 0.2, Math.min(fl * 0.985, d - Math.max(0, fz) - 0.95), e)); GL3.P = M4.persp(fv, GL3.aspect, near, d * 3 + 60); GL3.VP = M4.mul(GL3.P, GL3.V); R3.ppu = GL3.cssH / (2 * Math.tan(fv / 2) * d);
    // 人和貓的解析度跟著鏡頭走
    const px = R3.ppu * GL3.pr / TU * 1.05; if (e > 0.3) { const cp = px * CZ; CAT_PX = cp > 5.5 ? 8 : cp > 3.6 ? 5.5 : 3.6; MAN_PX = px > 5.5 ? 8 : px > 3.6 ? 5.5 : 3.6; }
  },
};
// 演戲的時候搖桿、方向鍵都不會動到貓
{ const v0 = Input.vector; Input.vector = function () { return Film.on ? { x: 0, y: 0, mag: 0 } : v0.call(this); }; }
{
  const _f = R3.follow; R3.follow = function (...a) { const r = _f.apply(this, a), mp = this.ppu * GL3.pr / TU * MF.sc; MAN_PX = mp > 4.6 ? 5.5 : mp > 3.4 ? 4.2 : 3; if (Film.k > 0) Film.camera(); return r; };
  const _v = Input.vector; Input.vector = function () { return Film.on ? { x: 0, y: 0, mag: 0 } : _v.call(this); };
  const _u = DayScene.prototype.update; DayScene.prototype.update = function (dt) { const c = this.cat; if (c) c.bed = !c.moving && Math.hypot(c.x - 12.5 * TS, c.y - 12.9 * TS) < 9; const r = _u.call(this, dt); Film.tick(dt, this); return r; };
  // 一句話
  const _l = DayScene.prototype.line; DayScene.prototype.line = function (who, name, text, o = {}) {
    if (!R3.on || !who || o.plain) return _l.call(this, who, name, text, o); const self = this; let L = null;
    return { update(dt) {
      if (!L) {
        self.skip = false; if (who !== self.meiling) { who.face(o.faceX || self.meiling.x, o.faceY || self.meiling.y); if (who.dir === 'up') who.dir = self.meiling.x >= who.x ? 'right' : 'left'; } if (o.listener) o.listener.face(who.x, who.y);
        const md = o.mood || moodOf(text); let ls = o.listener || (who === self.meiling ? null : self.meiling); if (!ls && who === self.meiling) { let bd = 3.2 * TS; for (const p of self.people) if (p !== who && !p.hidden && !p.moving && !p.shop) { const d = Math.hypot(p.x - who.x, p.y - who.y); if (d < bd) { bd = d; ls = p; } } }
        if (o.intel && !self.run.intel[o.intel]) Film.bubbles.push([who, o.intel]);
        else if (!o.intel && who !== self.meiling && !o.always) {
          const gold = self.goldBubble84(who, text);
          if (gold) Film.bubbles.push(gold);
        }
        L = Film.say(self, who, name, text, md, ls, o);
      } return L.done;
    } };
  };
  // 一段對話：演完 → 鏡頭回到店裡 → 泡泡冒出來給貓抓 → 沒抓到的，邊走邊再講一次
  DayScene.prototype.talk = function* (who, name, lines) {
    const keys = [], plain = !R3.on, me = this.meiling;
    for (const [text, intel, sp] of lines) { const s = sp === 'M' ? me : who, nm = sp === 'M' ? '美玲' : name; if (intel) keys.push([s, nm, text, intel]); yield this.line(s, nm, text, { intel, listener: s === me ? who : me }); }
    if (!plain) { yield until(() => !Film.on && Film.k < 0.35); } UI.hideDialog();
    const Q = Film.bubbles.splice(0), n = Q.length; for (const [i, q] of Q.entries()) { const b = this.spawnBubble(...q); if (b && b.life < 1e8) b.life += (n - 1) * 2.4 + 1; if (i < n - 1) yield wait(0.32); }
    let w = 0; const lim = 9 + n * 2.4; yield { update: dt => { w += dt; return w > lim || !this.bubbles.some(b => keys.some(k => k[3] === b.key)); } };
    const miss = keys.filter(k => !this.run.intel[k[3]]);
    if (miss.length) { const P = (s, nm, text, o) => this.line(s, nm, text, Object.assign({ plain: true, listener: s === me ? who : me }, o)); yield P(who, name, '我剛剛是說啊——', { dur: 1.4 }); for (const [s, nm, text, intel] of miss) yield P(s, nm, text, { intel }); UI.hideDialog(); }
  };
  const _s = setScene; setScene = function (...a) { Film.keep = false; Film.zf = null; if (Film.on) Film.end(); Film.k = 0; Film.bubbles.length = 0; document.body.classList.remove('folkon', 'cuteon', 'cuteplay'); if (Film.el) Film.el.querySelectorAll('.fopt, .fpaper, .fflash').forEach(x => x.remove()); return _s.apply(this, a); };
}
// 拍貓的特寫：貓前面的東西（櫥窗邊的桌子、門口的盆栽）不要擋住鏡頭
{ const rr = R3.render; R3.render = function (st, F, ...a) { const c = Film.k > 0.3 && /^cat/.test(String(Film.shot)) && Film.sc && Film.sc.cat; if (c) { const z = c.y / TS + 0.7, ok = q => !(q.z > z); for (const k of ['sprites', 'bushes', 'over']) if (F[k]) F[k] = F[k].filter(ok); } return rr.call(this, st, F, ...a); }; }
// 字幕條：遊戲中的短句（不用演的那種）也不放大頭照了
UI.say = function (name, text, o = {}) { this.dialogEl.hidden = false; this.setText(this.dNameEl, 'dname', name); this.setText(this.dTextEl, 'dtext', text); this.dialogEl.classList.toggle('dim', !!o.dim); this.dialogEl.classList.toggle('intel', !!o.intel && !o.dim); clearTimeout(this.dialogTimer); if (o.auto) this.dialogTimer = setTimeout(() => this.hideDialog(), o.auto * 1000); };
