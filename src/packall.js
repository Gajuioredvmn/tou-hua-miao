// ================= 一鍵全包 =================
// 店裡的花一次全部包成花束：先包熟客指定的，再湊有名字的花束，剩下的照配色分，一枝都不浪費。
// 之後如果有人要單枝的花、或高手上門論劍，美玲會自己拆幾束出來用，用完再包回去。
const PK_MIN = 3;
const pkMax = run => duelHas(run, 'ji') ? 6 : 5;
const pkLooseN = (S) => S.stock.filter(f => S.canSell(f)).length;

// 把一堆花分成好幾束，回傳 [{ stems, paper }]；want＝熟客指定（可以沒有）
function pkPlan(run, flowers, want, budget = 40) {
  const MAX = pkMax(run), decor = storeOf(run).decor || 0, papers = Object.keys(PAPERS).filter(k => (PAPERS[k].decor || 0) <= decor);
  const B = bookOf(run), cnt0 = {}, val = {};
  for (const f of flowers) { cnt0[f.t] = (cnt0[f.t] || 0) + 1; val[f.t] = (val[f.t] || 0) + flowerValue(run, f.t, f.fresh); }
  const types = Object.keys(cnt0); for (const t of types) val[t] /= cnt0[t];
  types.sort((a, b) => val[b] - val[a]);
  const hue = t => FLOWERS[t].hue || 0, dif = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
  const memo = new Map();
  const look = stems => {   // 這幾枝花，用哪張紙最好、倍率多少
    const key = stems.slice().sort().join(); let r = memo.get(key); if (r) return r;
    for (const paper of papers) { const e = bouquetEval(run, { stems, paper, ribbon: 'twine' }); if (!r || e.mult > r.mult + 1e-6) r = { mult: e.mult, paper, scheme: e.scheme, recipe: e.recipe && e.recipe.id }; }
    memo.set(key, r); return r;
  };
  const worth = s => s.reduce((a, t) => a + val[t], 0) * look(s).mult;
  // 可以拿哪些花來配：全部、純白、每種顏色的左右鄰居、對面的顏色
  const SETS = [null]; { const w = types.filter(t => FLOWERS[t].white); if (w.length) SETS.push(new Set(w)); const seen = new Set();
    for (const a of types) if (!FLOWERS[a].white) { const h = hue(a);
      for (const f of [t => dif(hue(t), h) <= 12, t => dif(hue(t), h) <= 37, t => dif(hue(t), h) <= 14 || dif(hue(t), h + 180) <= 28]) { const s = types.filter(t => FLOWERS[t].white || f(t)), k = s.join(); if (!seen.has(k)) { seen.add(k); SETS.push(new Set(s)); } } } }
  const fill = (need, C, set, n) => { const s = need.slice(), c = Object.assign({}, C); for (const t of s) c[t]--; for (const t of types) { if (set && !set.has(t)) continue; while (c[t] > 0 && s.length < n) { s.push(t); c[t]--; } if (s.length >= n) break; } return s; };
  const can = (r, C) => { for (const t in r.need) if ((C[t] || 0) < r.need[t]) return false; return true; };
  const needOf = r => { const s = []; for (const t in r.need) for (let i = 0; i < r.need[t]; i++) s.push(t); return s; };
  const okWant = s => { if (!want) return false; const L = look(s); return want.kind === 'recipe' ? L.recipe === want.id : L.scheme === want.id; };
  const once = wob => {
    const C = Object.assign({}, cnt0), out = []; let n = flowers.length; const J = {}; for (const r of RECIPES) J[r.id] = 1 + (Math.random() - 0.5) * wob; const JS = SETS.map(() => 1 + (Math.random() - 0.5) * wob);
    const put = s => { for (const t of s) C[t]--; n -= s.length; out.push(s); };
    const sizeOf = () => n <= MAX ? n : n - MAX < PK_MIN && n - MAX > 0 ? n - PK_MIN : MAX;   // 不要剩一兩枝
    if (want) {   // 熟客指定的那一束最先
      let best = null, bw = 0; const N = Math.max(PK_MIN, n - PK_MIN >= 0 && n < 2 * PK_MIN ? n : PK_MIN), L = [];
      if (want.kind === 'recipe') { const r = RECIPES.find(x => x.id === want.id); if (r && can(r, C)) for (const st of SETS) L.push(fill(needOf(r), C, st, Math.max(N, needOf(r).length))); }
      else { for (const st of SETS) L.push(fill([], C, st, N)); for (let i = 0; i < types.length; i++) for (let j = i; j < types.length; j++) for (let k = j; k < types.length; k++) { const s = [types[i], types[j], types[k]], c = {}; for (const t of s) c[t] = (c[t] || 0) + 1; if (s.every(t => c[t] <= C[t])) L.push(s); } }
      for (const s of L) if (s.length >= PK_MIN && okWant(s)) { const w = worth(s); if (w > bw) { bw = w; best = s; } }
      if (best) { best = best.slice(); best.want = 1; put(best); }
    }
    while (n >= PK_MIN) {
      const N = Math.min(MAX, Math.max(PK_MIN, sizeOf())); let best = null, bs = -1;
      const see = (s, j) => { if (s.length < PK_MIN || (n - s.length > 0 && n - s.length < PK_MIN && s.length < MAX)) return; const L = look(s), q = L.mult * j * (L.recipe && !B.recipes[L.recipe] && !out.some(o => look(o).recipe === L.recipe) ? 1.25 : 1) + s.length * 0.004; if (q > bs) { bs = q; best = s; } };
      for (const r of RECIPES) if (can(r, C)) { const nd = needOf(r); if (nd.length <= N) { see(fill(nd, C, null, N), J[r.id]); if (wob < 0.05 || Math.random() < 0.4) for (const st of SETS) if (st) see(fill(nd, C, st, N), J[r.id]); } }
      SETS.forEach((st, i) => see(fill([], C, st, N), JS[i]));
      if (!best) best = fill([], C, null, N);
      put(best);
    }
    // 剩下一兩枝：塞進還有空位的；都滿了就從大束勻一枝過來
    const rest = []; for (const t of types) for (let i = 0; i < C[t]; i++) rest.push(t);
    const room = s => s.length < MAX && !s.want;
    while (rest.length && (out.some(room) || out.some(s => s.length < MAX))) { const t = rest.shift(); let b = null, bw = -1e9; for (const s of out) { if (s.length >= MAX) continue; if (s.want && (out.some(room) || !okWant(s.concat(t)))) continue; const d = worth(s.concat(t)) - worth(s); if (d > bw) { bw = d; b = s; } } if (!b) { rest.unshift(t); break; } b.push(t); }
    if (rest.length) { const nd = PK_MIN - rest.length; let b = null, bw = -1e9, bt = null; for (const s of out) if (!s.want && s.length - nd >= PK_MIN) for (let i = 0; i <= s.length - nd; i++) { const mv = s.slice(i, i + nd), kp = s.slice(0, i).concat(s.slice(i + nd)), d = worth(kp) + worth(mv.concat(rest)) - worth(s); if (d > bw) { bw = d; b = s; bt = [kp, mv]; } } if (b) { out.splice(out.indexOf(b), 1, bt[0], bt[1].concat(rest)); rest.length = 0; } }
    let w = out.reduce((a, s) => a + worth(s), 0); const nw = new Set(); for (const s of out) { const L = look(s); if (L.recipe && !B.recipes[L.recipe]) nw.add(L.recipe); if (!B.schemes[L.scheme]) nw.add(L.scheme); }
    return { out, w: w * (1 + 0.02 * nw.size) - rest.length * 1e9 + (out.some(s => s.want) ? 1e8 : 0) };
  };
  if (flowers.length < PK_MIN) return [];
  const t0 = performance.now(); let B0 = once(0); for (let i = 0; i < 60 && performance.now() - t0 < budget; i++) { const o = once(i % 3 === 0 ? 0.1 : i % 3 === 1 ? 0.3 : 0.7); if (o.w > B0.w) B0 = o; }
  return B0.out.map(s => ({ stems: s.slice(), paper: look(s).paper, want: !!s.want }));
}
// 緞帶輪著用，看起來不會都一樣
const pkRibbon = (run, i, paper) => { const d = storeOf(run).decor || 0, L = Object.keys(RIBBONS).filter(k => (RIBBONS[k].decor || 0) <= d && !(paper === 'pink' && k === 'pink')); return L[(i * 2 + 1) % L.length]; };
// 照計畫從庫存拿花（同一種先拿最新鮮的），做成花束
function pkMake(S, plans) {
  const run = S.run, out = [];
  plans.forEach((p, i) => {
    const src = []; for (const t of p.stems) { let b = null; for (const f of S.stock) if (f.t === t && S.canSell(f) && !src.includes(f) && (!b || f.fresh > b.fresh)) b = f; if (b) src.push(b); }
    if (src.length !== p.stems.length) return;
    for (const f of src) S.stock.splice(S.stock.indexOf(f), 1);
    const spec = { stems: p.stems.slice(), paper: p.paper, ribbon: pkRibbon(run, i, p.paper), fl: floraSnap(run) }, ev = bouquetEval(run, spec, k => src[k].fresh);
    out.push({ spec, value: ev.value, name: ev.name, scheme: ev.scheme, recipe: ev.recipe && ev.recipe.id, src, auto: 1, want: p.want });
  });
  return out;
}
// 按下去：全部包好，回傳要給人看的結果
function pkAll(S) {
  const run = S.run, L = S.stock.filter(f => S.canSell(f)); if (L.length < PK_MIN) return null;
  const single = 0, rq = S.request && !S.request.done ? S.request : null, cans0 = run.cans;
  const R = { n: 0, single, total: 0, list: [], nw: 0, sold: null, cans: 0, keep: S.stock.length - L.length };
  const M = pkMake(S, pkPlan(run, L, rq)); if (!M.length) return null;
  for (const b of M) { const r = bookRecord(run, b.spec, { recipe: b.recipe && { id: b.recipe }, scheme: b.scheme }); b.nw = r.newRecipe || r.newScheme; if (b.nw) R.nw++; }
  R.cans = run.cans - cans0;
  R.n = M.reduce((a, b) => a + b.src.length, 0); R.single = M.reduce((a, b) => a + b.src.reduce((x, f) => x + flowerValue(run, f.t, f.fresh), 0), 0);
  S.bqQuiet = 1;
  for (const b of M) {
    b.value = bouquetEval(run, b.spec, k => b.src[k].fresh).value; R.total += b.value;   // 湊滿六種的那一刻起，全部都算招牌花束
    if (rq && !rq.done && S.requestOk(b)) { rq.done = true; S.sell(b.value + rq.bonus, 0); R.sold = { name: b.name, v: b.value + rq.bonus, bonus: rq.bonus }; b.gone = 1; }
    else S.bouquets.push(b);
    S.bouquetMade(b);
  }
  S.bqQuiet = 0; S.bouquetFx({ name: `${M.length} 束花` });
  S.bouquets.sort((a, b) => b.value - a.value); run.stats.pkAll = (run.stats.pkAll || 0) + 1;
  R.list = M.slice().sort((a, b) => (b.gone || 0) - (a.gone || 0) || (b.nw ? 1 : 0) - (a.nw ? 1 : 0) || b.value - a.value); checkAchievements(run);
  return R;
}
// 臨時要單枝的花：拆幾束出來。ok＝哪種花、n＝要幾枝（不寫＝全部拆）
function pkLoose(S, ok, n = Infinity) {
  if (!S.bouquets || !S.bouquets.length) return 0;
  const have = () => S.stock.filter(f => ok(f) && S.canSell(f)).length, A = S.bouquets.filter(b => b.auto && b.src.some(ok)).sort((a, b) => a.value - b.value);
  if (have() >= n || (n < Infinity && have() + A.reduce((s, b) => s + b.src.filter(ok).length, 0) < n)) return 0;
  let k = 0; for (const b of A) { if (have() >= n) break; S.bouquets.splice(S.bouquets.indexOf(b), 1); S.stock.push(...b.src); k += b.src.length; }
  return k;
}
function pkTie(S, k) { if (!k) return; const L = S.stock.filter(f => S.canSell(f)); if (L.length < PK_MIN) return; S.bouquets.push(...pkMake(S, pkPlan(S.run, L, null, 20))); S.bouquets.sort((a, b) => b.value - a.value); }
{ const d0 = duelUI; duelUI = function (S, M, c, cb) { const k = pkLoose(S, () => true); return d0(S, M, c, r => { pkTie(S, k); cb(r); }); }; }
{ // 一口氣包十幾束：慶祝一次就好
  const P = DayScene.prototype, m0 = P.bouquetFx; P.bouquetFx = function (bq) { if (!this.bqQuiet) m0.call(this, bq); };
}

// ---------- 包好的花一束一束擺上木架 ----------
const PK_SHOW = 12;
UI.packAll = function (S, done, last = '好') {
  const run = S.run, R = pkAll(S); if (!R) { SFX.play('nope'); return false; }
  const L = R.list.slice(0, PK_SHOW), more = R.list.length - L.length, N = v => Math.round(v).toLocaleString('en-US');
  UI.modal(`<div class="pk-sign"><b>全部包好了！</b><span>${R.n} 枝花 → ${R.list.length} 束</span></div>
    <div class="pk-shelf" style="--n:${Math.min(4, L.length)};--m:${Math.min(6, L.length)}">${L.map((b, i) => `<figure class="pk-it${b.gone ? ' gone' : ''}" data-i="${i}" style="--r:${((i * 37) % 7 - 3) * 0.8}deg"><canvas width="150" height="190"></canvas><figcaption>${esc(b.name.replace(/花束$/, ''))}</figcaption>${b.gone ? '<u class="sold">買走了</u>' : b.nw ? '<u>新！</u>' : ''}</figure>`).join('')}</div>
    <div class="pk-side">${more > 0 ? `<p class="pk-more">後面還有 ${more} 束</p>` : ''}
    <div class="pk-sum"><span>一枝一枝賣 <s class="px">${N(R.single)}</s></span><b class="px">0</b></div>
    ${R.sold ? `<p class="pk-note">熟客馬上買走了「${esc(R.sold.name)}」，多給 ${money(R.sold.bonus)}</p>` : ''}${R.nw ? `<p class="pk-note">圖鑑多了 ${R.nw} 種${R.cans ? `，罐罐 +${R.cans}` : ''}</p>` : ''}<div class="pk-sorry"></div></div>`,
    [{ label: last, primary: true, onClick: () => { on = false; done && done(); } }], { pause: true, cls: 'pack' });
  const card = UI.cardEl, its = [...card.querySelectorAll('.pk-it')], sum = card.querySelector('.pk-sum b'); let i = 0, on = true, v = 0;
  const pop = () => { const el = its[i], b = L[i]; paintCardCanvas(el.querySelector('canvas'), bouquetCanvas(b.spec, 3)); el.classList.add('in'); SFX.tone(523 * Math.pow(2, [0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5)), 0.12, { vol: 0.07, type: 'triangle' }); i++; };
  const step = () => {
    if (!on || !its.length || !its[0].isConnected) return;
    if (i < its.length) pop();
    v = i >= its.length ? R.total : R.total * i / its.length; sum.textContent = N(v);
    if (i < its.length) setTimeout(step, 95); else { sum.classList.add('ok'); SFX.play('heart'); }
  };
  card.querySelector('.pk-shelf').addEventListener('click', () => { while (i < its.length) pop(); });
  setTimeout(step, 120);
  // 有鄰居在起疑：挑最便宜的一束送去賠罪
  const sorry = () => {
    const box = card.querySelector('.pk-sorry'), T = S.bouquets.length ? apologyTargets(run) : []; box.innerHTML = T.length ? `<span>送一束去賠罪：</span>${T.map(o => `<button type="button" class="bq-giftbtn" data-o="${o}">${esc(OWNERS[o].person)}<em>${starStr(starsOf(run, o))}</em></button>`).join('')}` : '';
    box.querySelectorAll('[data-o]').forEach(el => el.addEventListener('click', () => { const b = S.bouquets.slice().sort((x, y) => x.value - y.value)[0]; if (!b) return; S.bouquets.splice(S.bouquets.indexOf(b), 1); apologize(run, el.dataset.o); const k = L.indexOf(b); if (k >= 0) { its[k].classList.add('gone'); } SFX.play('heart'); UI.toast(`${OWNERS[el.dataset.o].person}收下了一束「${b.name}」，消氣了一點`, 2400); sorry(); }));
  };
  sorry();
  return true;
};
