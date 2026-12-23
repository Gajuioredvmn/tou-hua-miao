// ================= 特寫的東西也換成立體的：貓手、肉球、鄰居的手、眼睛大特寫 =================
{
  const M0 = () => ({ C: new Float32Array(CG_NM * 4), D: new Float32Array(CG_NM * 4), E: new Float32Array(CG_NM * 4) }), MC = new Map();
  // 材質：[[顏色, 種類, 反光, 反光多集中, 花樣], …]
  const matsOf = L => { const id = L.join('|'); let m = MC.get(id); if (m) return m; m = M0(); L.forEach(([c, ty, s = 0, p = 0, pt = 0, c2 = c], i) => { m.C.set([...hex3(c), ty], i * 4); m.D.set([...hex3(c2), 0], i * 4); m.E.set([s, p, 1, pt], i * 4); }); if (MC.size > 60) MC.clear(); MC.set(id, m); return m; };
  const LC = { dir: [-0.42, 0.62, 0.8], key: [1.05, 1.01, 0.96], sky: [1.04, 1.04, 1.08], gnd: [0.94, 0.86, 0.84], rim: [0.5, 0.4, 0.34, 0.62], rimD: [0.9, 0.3, -0.2], sh: [0.72, 0.64, 0.76] };
  const I12 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], hexOf = c => c && c[0] === '#' && c.length === 7;
  // 骨架座標 = 畫面座標（x 往右、y 往上、z 朝你）
  CG_BIND.carm = (x, y) => lerpW(-y / 3.2, 6); CG_UV.carm = (x, y, z) => crUV(CR.legf, 0.34 + 0.66 * clamp((3 - y) / 22, 0, 1), Math.abs(Math.atan2(z, x)) / Math.PI);
  // ---------- 貓手：從畫面外伸進來，手背朝你 ----------
  const arm0 = CT.arm;
  CT.arm = function (g, x0, y0, x1, y1, w, o = {}) {
    if (!use3()) return arm0.call(this, g, x0, y0, x1, y1, w, o); const P = o.coat || coatNow(), M = this.mitt(o.coat, o.gear), s = w * 0.33, l = Math.hypot(x1 - x0, y1 - y0) / s, B = new Float32Array(CG_NB * 12), d = V3.norm([x1 - x0, -(y1 - y0), 0]), Y = V3.mul(d, -1), X = [0, 0, 1], Z = V3.cross(X, Y), k = (l + 0.4) / 16.4;
    for (let i = 0; i < 6; i++) { const at = Math.min(i * 3.2, 14.2) * k + Math.max(0, i * 3.2 - 14.2), T = V3.add([0, 0, 0], d, at), yk = i < 5 ? k : 1, z = o.stub && i > 3 ? 0.7 : 1; setB(B, i, V3.mul(X, z), V3.mul(Y, yk * z), V3.mul(Z, z), V3.add(T, V3.mul(Y, yk * z), i * 3.2)); }
    g.save(); g.translate(x0, y0); g.scale(s, s); const E = [(x1 - x0) / s, (y1 - y0) / s], b = new Box3().add(0, 0, 5.5).add(E[0], E[1], 5.8).b;
    blit3(g, b, 60, { list: [{ m: 'c_arm', mat: 0, at: 0, part: 2 }], bones: B, mats: matsOf([['#ffffff', 6]]), th: 0, L: o.L || L3 || LC, lineK: 0.17, lineC: CG_LINE, center: [E[0] / 2, -E[1] / 2, 0], rad: l * 0.6 + 5, coat: coat3(P), sock: M.sock ? { c: M.sock.c, toe: M.sock.toe } : null });
    if (o.claw) { const a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.translate(E[0], E[1]); g.rotate(a); for (const z of [-1.3, -0.45, 0.45, 1.3]) { const X = Math.abs(z) > 1 ? 2.35 : 3.0; g.beginPath(); g.moveTo(X, z - 0.18); g.quadraticCurveTo(X + 0.8, z - 0.12, X + 1.15, z + 0.12); g.quadraticCurveTo(X + 0.6, z + 0.24, X, z + 0.2); g.closePath(); CT.fs(g, '#fffdf6', 0.1); } g.restore(); }
    g.restore();
  };
  // ---------- 肉球：掌心朝你 ----------
  const paw0 = CT.paw;
  CT.paw = function (g, x, y, R, o = {}) {
    const P = o.coat || coatNow(), M = o.mitt ? this.mitt() : null, fur = o.fur || (M ? (M.sock ? shade(M.c, 0.1) : P.furL) : P.white || '#fff6e8'); if (!hexOf(fur) || !use3() || R < 5) return paw0.call(this, g, x, y, R, o);
    const p = o.press || 0, up = (1 - p) * R * 0.16, s = R / 3.9, B = new Float32Array(CG_NB * 12), tl = 0.16 - p * 0.1, c = Math.cos(tl), n = Math.sin(tl); setB(B, 0, [0, -n, c], [0, c, n], [-1, 0, 0], [0, 0, 0]);
    g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.s) g.scale(o.s, o.s); g.scale(1 + p * 0.05, 1 - p * 0.07); if (!o.flat) { g.fillStyle = 'rgba(20,8,30,0.32)'; g.beginPath(); g.ellipse(0, R * 0.42, R * 1.12, R * 0.78, 0, 0, TAU); g.fill(); g.fillStyle = o.dark || shade(P.fur, -0.3); g.beginPath(); g.ellipse(0, R * 0.2, R * 0.98, R * 0.86, 0, 0, TAU); g.fill(); g.translate(0, -up); }
    g.scale(s, s); blit3(g, [-4.6, -5.6, 4.6, 4.2], 90, { list: [{ m: 'c_palm', mat: 0, at: 0 }, { m: 'c_beans', mat: 1, at: 0, noLine: 1 }], bones: B, mats: matsOf([M && M.sock ? [fur, 0, 0, 0, 7, M.sock.toe] : [fur, 0, 0, 0, 5], [o.pad || '#ff9fb8', 3, 0.42, 26]]), th: 0, L: LC, lineK: 0.2, center: [0, 0, 0], rad: 7 }); g.restore();
  };
  // ---------- 鄰居的手：從上面伸下來，穿他自己的袖子 ----------
  const hand0 = ctHand;
  ctHand = function (g, x, y, s, key, bend = 0) {
    const S = PEOPLE[key] || PEOPLE.lin; if (!S.kit || !use3()) return hand0(g, x, y, s, key, bend); const f = 9.4 * s, B = new Float32Array(CG_NB * 12), b = clamp(bend, 0, 1.5), h = [0, 2.3, 0], a = 0.16 + b * 0.34, c = Math.cos(a), n = Math.sin(a);
    limbBones(B, BN.arR, [0.6, 18.2, -3.4], [0.35, 10.2, -1.2], h, 6, 16, [0, 0, 1], false); setB(B, BN.haR, [1, 0, 0], [0, c, n], [0, -n, c], [0, h[1] - 0.15, 0]);
    const mats = S.mat3 || (S.mat3 = manMats(S)), list = manParts(S, { R: b > 0.5 ? 'flat' : 'open', L: 'rest' }).filter(p => p.at === BN.arR || p.at === BN.haR); g.save(); g.translate(x, y); g.rotate(-bend * 0.06); g.scale(f, f);
    blit3(g, [-5, -14.5, 5.4, 4.6], 60, { list, bones: B, mats, th: 0, L: LC, lineK: 0.2, center: [0, 6, 0], rad: 13 }); g.restore();
  };
  // ---------- 眼睛大特寫：同一張立體的臉，鏡頭推到最近 ----------
  const eb0 = eyeBand;
  eyeBand = function (c, x, y, w, h, key, o = {}) {
    const S = PEOPLE[key] || PEOPLE.lin; if (!S.kit || !use3()) return eb0(c, x, y, w, h, key, o); const lid = clamp(o.lid || 0, 0, 1), lk = o.look || 0, t = o.t || 0, z = h / 60 * 7.0;
    c.save(); c.translate(x, y); c.rotate(-0.02); c.fillStyle = CM.ink; CM.rr(c, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 9); c.fill(); c.fillStyle = '#fff6e8'; CM.rr(c, -w / 2 - 1.5, -h / 2 - 1.5, w + 3, h + 3, 7); c.fill(); CM.rr(c, -w / 2, -h / 2, w, h, 6); c.clip();
    const bg = c.createLinearGradient(0, -h / 2, 0, h / 2); bg.addColorStop(0, '#ffd8c4'); bg.addColorStop(1, '#ffb8b0'); c.fillStyle = bg; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 5; for (let i = -9; i < 10; i++) { const X = i * w * 0.075 + (t * 14 % (w * 0.075)); c.beginPath(); c.moveTo(X, -h / 2); c.lineTo(X - h * 0.5, h / 2); c.stroke(); }
    const q = Object.assign({}, MAN_REST, { eo: lid > 0.97 ? 0 : (1 - lid) * 1.02, arc: -0.3, gx: lk * 1.1, gy: -0.1, bi: 0.1 + lid * 0.15, bl: 0.4, mc: 0.7, cam: 0 }, o.q), J = manSolve(q, S, Math.PI / 2 - lk * 0.22, 0.02), p = J.pj(J.H); c.scale(z, z); c.translate(-p[0], -p[1] - 1.0);
    const M = man3(J, q, S, { gest: 'idle', t }, CAST_ALL_EYE); blit3(c, [p[0] - w / z / 2 - 0.5, p[1] - h / z / 2 + 0.2, p[0] + w / z / 2 + 0.5, p[1] + h / z / 2 + 1.8], 60, Object.assign(M, { L: LC, list: M.list.filter(k => k.at === BN.hed || k.at === BN.nek || k.at >= BN.tail || k.at === BN.tor || k.at === BN.pel), center: J.H, rad: 16 })); c.restore();
  };
  // ---------- 鄰居的腳：從上面站進來，鞋子朝外 ----------
  const leg0 = ctLeg;
  ctLeg = function (g, x, y0, y1, w, who, o = {}) {
    const S = PEOPLE[who] || PEOPLE.lin; if (!S.kit || !use3()) return leg0(g, x, y0, y1, w, who, o); const s = w / 5.7, d = o.dir || 1, lift = o.lift || 0, len = (y1 - y0) / s + 3, yw = 0.5, X = [d * Math.cos(yw), 0, Math.sin(yw)], Z = V3.cross(X, [0, 1, 0]), B = new Float32Array(CG_NB * 12), f = [0, 1.9, 0], hp = [0, Math.max(9, len), 0], kn = V3.add(V3.mix(hp, f, 0.52), X, 0.25), tip = lift > 1 ? 0.3 : 0;
    limbBones(B, BN.leR, hp, kn, f, 5, 13.1, X, false); { const o = (BN.leR + 4) * 12, l = Math.hypot(B[o + 1], B[o + 5], B[o + 9]); for (let r = 0; r < 3; r++) { const v = B[o + r * 4 + 1]; B[o + r * 4 + 3] += -v * 13.1 + v / l * 13.1; B[o + r * 4 + 1] = v / l; } }   // 腿拉長的時候，腳踝那一節不要跟著拉長
    { const c = Math.cos(tip), n = Math.sin(tip); setB(B, BN.foR, [X[0] * c, -n, X[2] * c], V3.cross(Z, [X[0] * c, -n, X[2] * c]), Z, f); }
    const mats = S.mat3 || (S.mat3 = manMats(S)), list = manParts(S, { R: 'rest', L: 'rest' }).filter(p => p.at === BN.leR || p.at === BN.foR); if (o.shadow !== false) { g.fillStyle = 'rgba(20,6,30,0.32)'; g.beginPath(); g.ellipse(x + w * 0.16 * d, y1 + w * 0.1, w * 0.8, w * 0.17, 0, 0, TAU); g.fill(); }
    g.save(); g.translate(x, y1 - lift + w * 0.06); if (o.lean) g.rotate(o.lean); g.scale(s, s); blit3(g, [-7, -len - 0.5, 7, 1.6], 60, { list, bones: B, mats, th: 0, L: LC, lineK: 0.2, center: [0, 9, 0], rad: 15 }); g.restore();
  };
  // ---------- 計時尾巴的主人：背對著你坐著的花喵（畫一次就存著） ----------
  const TC = {}; CT.tailCat = () => {
    if (!use3()) return null; const coat = coatNow(), gear = gearNow(), dp = Math.min(3, (R3.dpr || 2)), id = coatId(coat) + gearKeyOf(gear) + dp; if (TC.id === id) return TC.v; const z = 0.98, w = 40, h = 42, cv = makeCanvas(Math.round(w * dp), Math.round(h * dp)), g = cv.getContext('2d'), q = Object.assign({}, CAT_REST, cposeQ('sit', { cam: 0, hy: 0, ny: 0 }), { long: coat.long }), J = catSolve(q, -1.35, 0.14);
    g.scale(dp, dp); g.translate(w / 2, h - 4); g.scale(z, z); const skip = CG.skip; CG.skip = false; drawCatRig(g, J, q, { coat, gear, det: 2, ink: 0.7, noTail: 1 }); CG.skip = skip; TC.id = id; return TC.v = { cv, w, h, ox: w / 2, oy: h - 4 };
  };
}
const CAST_ALL_EYE = { g: 'idle', H: {}, t: 0 };