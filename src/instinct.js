// 夜行筆記只存看過的動作，動作進度跟著當前這隻貓走。
function catNotes81(run) {
  const orange = !!((run.upg && run.upg.orange) || (run.flags && run.flags.ocMet));
  return [{ id: 'orange', name: '橘貓', trait: '護短', effect: '跟在身邊時，每晚替你降低一次人的警戒。', unlocked: orange },
    ...GANG.map(m => ({ id: m.id, name: m.name, trait: m.trait, effect: m.desc, unlocked: !!(run.gang && run.gang[m.id]) }))];
}

// 看守的腳步用 catView 實際踏地的時間。即使關掉音效仍然聽得見。
function catSense81(c, sc, r) {
  if (!sc || sc.cat !== c || (sc.kind !== 'day' && sc.kind !== 'night') || sc.mode !== 'play' || sc.zone || sc.held || sc.card || sc.tr || sc.doll || Film.on || c.box || c.play || c.bed || c.climb || c.spin !== undefined || (c.pose && c.pose !== 'loaf')) {
    if (c.senses81) c.senses81.active = false;
    return;
  }
  const run = sc.run || G.run;
  if (!run) return;
  const s = c.senses81 || (c.senses81 = { last: c.t, wet: 0, still: 0, shake: 0, cool: 0, sniff: 0 });
  const dt = G.paused ? 0 : clamp(c.t - s.last, 0, 0.1);
  s.last = c.t; s.active = true;
  const seen = run.instinct81 || (run.instinct81 = {});
  const rain = !sc.isHome && !c.home && (sc.event === 'rain' || (sc.weather81 && ['storm', 'typhoon'].includes(sc.weather81.id)));
  s.wet = clamp(s.wet + dt * (rain ? 0.22 : -0.13), 0, 1);
  s.still = c.moving || c.jump || c.und ? 0 : s.still + dt;
  s.cool = Math.max(0, s.cool - dt);
  s.ear = null; s.tense = false;
  if (c.jump) seen.jump = 1;
  if (sc.kind === 'night' && !c.home && !c.jump) {
    let near = 6.6 * TS;
    for (const n of nightFolk(sc)) {
      const d = Math.hypot(n.x - c.x, n.y - c.y);
      if (d < near && n.stepQ && sc.cview && sc.cview.t - n.stepQ.t < 0.5) {
        near = d; s.ear = Math.atan2(n.y - c.y, n.x - c.x);
      }
      if (d < 6 * TS && (n.susp > 0.24 || n.state === 'chase' || n.state === 'alert')) s.tense = true;
    }
    if (sc.viewers && sc.viewers.some(v => v && v.susp > 0.35)) s.tense = true;
    if (s.ear !== null) seen.listen = 1;
    if (s.tense) seen.tense = 1;
  }
  const calm = s.still > 0.28 && !s.tense && !r.danger && !c.carry.length;
  const target = calm && sc.target;
  const p = target && (target.kind === 'pot' ? target.ref : sc.isHome && target.kind === 'flower' ? target.o : null);
  const dx = p && (sc.isHome ? p.x * TS : p.x) - c.x, dy = p && (sc.isHome ? p.z * TS : p.y) - c.y;
  if (!p || !p.avail || p.gone || !(Math.hypot(dx, dy) < 20)) {
    s.flower = null; s.sniff = 0;
  } else if (s.flower !== p) {
    s.flower = p; s.sniff = 1.45; s.face = Math.atan2(dy, dx);
  }
  s.sniff = Math.max(0, s.sniff - dt);
  if (!calm) s.shake = 0;
  if (calm && !s.shake && !s.cool && !s.sniff && s.wet > 0.72) {
    s.shake = 0.78; s.cool = 12;
  }
  if (s.shake > 0) {
    s.shake = Math.max(0, s.shake - dt);
    s.wet = Math.max(0, s.wet - dt * 1.3);
    seen.shake = 1;
  } else if (s.sniff > 0) seen.sniff = 1;
  else if (calm && r.clip && (r.clipName === 'groom' || r.clipName === 'stretch') && r.ci >= 1) seen[r.clipName] = 1;
  if (s.wet > 0) return [1 - 0.21 * s.wet, 1 - 0.14 * s.wet, 1 - 0.04 * s.wet, 1];
}

// 腳不挪動，從頭、肩膀一路甩到尾巴。
function catPause81(r, s, dir, opt) {
  r.clip = null; r.down = r.idleT = r.idleN = 0;
  const psi = r.heading === undefined ? dir : r.heading;
  if (s.tense) return [cposeQ('crouch', { np: 0.45, sl: 0.85, cam: 0.06 }), psi];
  if (s.shake) {
    const t = 0.78 - s.shake, a = Math.sin(t * Math.PI / 0.78);
    const w = lag => a * Math.sin(t * 35 - lag);
    opt.direct = { hr: 70, hy: 65, rp: 60, rc: 65, ty: 52 };
    return [cposeQ('stand', { eo: 0.05, er: 0.9, el: 0.9, ef: 0.6, np: 0.58, hr: w(0) * 0.64, hy: w(0.5) * 0.42, rc: w(1.2) * 0.32, rp: w(2.4) * 0.2, ty: w(3) * 0.78, tb: 0.36 }), psi];
  }
  const dip = 0.5 + 0.5 * Math.sin((1.45 - s.sniff) * 10 - 1);
  return [cposeQ('sniffStand', { sniff: 1, np: 0.24 - dip * 0.4, hp: -0.18 - dip * 0.2, cam: 0, tb: 1.0, ty: dip * 0.42 }), s.face];
}
function catListen81(r, s, q) {
  if (s.tense) Object.assign(q, { pu: 1, eo: 1.12, lid: 0.02, ef: 0.32, er: 0.76, el: 0.76, tb: 0.08, tk: 0.16 });
  if (s.ear === null || s.shake) return;
  const da = wrapA(s.ear - r.psi - r.q.hy), side = Math.sin(da), back = Math.max(0, -Math.cos(da));
  q.er = clamp(0.12 + 1.15 * side + 1.25 * back, -0.3, 1.5);
  q.el = clamp(0.12 - 1.15 * side + 1.25 * back, -0.3, 1.5);
  q.gx = side * 0.78;
}
function wetDrops81(F, c, hw, time) {
  for (let i = 0; i < 18; i++) {
    const t = (0.78 - time - 0.02 * i) * 2.4;
    if (t <= 0 || t >= 1) continue;
    const a = i * 2.4, d = 0.16 + t * (0.46 + 0.12 * (i % 4));
    glowQuad(F.soft, c.x / TS + d * Math.cos(a), hw + 0.4 + t * (1.18 - 1.55 * t), c.y / TS + 0.18 + d * Math.sin(a), 0.049, [0.62, 0.88, 1, 0.98 * (1 - t * t)]);
  }
}

// 白天在店裡，各自有慣用的坐姿、視線和小動作。
function gangPose81(id, t) {
  const wave = Math.sin(t * 1.8), k = t % 11;
  switch (id) {
    case 'calico': return k < 2 ? { n: 'sniff', o: { sniff: 1, hy: wave * 0.42 } } : { n: 'sit', o: { hr: 0.24 * wave, np: 1.08, pu: 0.83, eo: 1.08, cam: 0.9 } };
    case 'black': return { n: 'crouch', o: { hy: wave * 0.65, er: 0.5 + wave * 0.6, el: 0.5 - wave * 0.6, pu: 0.92, cam: 0.48 } };
    case 'ginger': return k > 7 && k < 9 ? { n: 'bow' } : { n: 'sit', o: { np: 1.1, hp: 0.16, lid: 0.4, fat: 1.12, ty: wave * 0.6 } };
    case 'white': return k > 6 && k < 9 ? { n: 'groom', o: { lick: 1 } } : { n: 'loaf', o: { eo: 0.18, arc: 0.68, smile: 0.7, cam: 0.92, hr: wave * 0.14 } };
    case 'grey': return { n: 'sit', o: { look: Math.sin(t * 0.9) * 0.67, gy: -0.45, hp: -0.18, er: 0.28 } };
    case 'coal': return { n: 'stand', psi: 2.6, o: { hy: 0.25 * wave, tb: 1.28, tk: 1.2, ty: wave * 0.45, lid: 0.45, cam: 0.45 } };
    default: return null;
  }
}
