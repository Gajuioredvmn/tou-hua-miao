// 夜行筆記只存看過的動作，動作進度跟著當前這隻貓走。
function catNotes81(run) {
  const orange = !!((run.upg && run.upg.orange) || (run.flags && run.flags.ocMet));
  return [{ id: 'orange', name: '橘貓', trait: '護短', effect: '跟在身邊時，每晚替你降低一次人的警戒。', unlocked: orange },
    ...GANG.map(m => ({ id: m.id, name: m.name, trait: m.trait, effect: m.desc, unlocked: !!(run.gang && run.gang[m.id]) }))];
}

// 看守的腳步用 catView 實際踏地的時間。即使關掉音效仍然聽得見。
function catSense81(c, sc, r) {
  if (!sc || sc.cat !== c || (sc.kind !== 'day' && sc.kind !== 'night') || sc.mode !== 'play' || sc.zone || sc.held || sc.card || sc.tr || sc.doll || Film.on || c.box || c.play || (c.bed && sc.kind !== 'day') || c.climb || c.spin !== undefined || (c.pose && c.pose !== 'loaf')) {
    if (c.senses81) c.senses81.active = false;
    return;
  }
  const run = sc.run || G.run;
  if (!run) return;
  catSurfaces82.set(c,sc);
  const s = c.senses81 || (c.senses81 = { last: c.t, wet: run.wet82 || 0, still: 0, shake: 0, cool: 0, sniff: 0 });
  const dt = G.paused ? 0 : clamp(c.t - s.last, 0, 0.1);
  s.last = c.t; s.active = true;
  const seen = run.instinct81 || (run.instinct81 = {});
  const rain = sc.kind === 'night' && !sc.isHome && !c.home && (sc.event === 'rain' || (sc.weather81 && ['storm', 'typhoon'].includes(sc.weather81.id)));
  s.wet = sc.kind === 'day' ? run.wet82 || 0 : clamp(s.wet + dt * (rain ? 0.22 : -0.047), 0, 1);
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
  const calm = !c.bed && !c.greet82 && s.still > 0.28 && !s.tense && !r.danger && !c.carry.length;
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
  if (sc.kind !== 'day' && calm && !s.shake && !s.cool && !s.sniff && s.wet > 0.72) {
    s.shake = 0.78; s.cool = 12;
  }
  if (s.shake > 0) {
    s.shake = Math.max(0, s.shake - dt);
    s.wet = Math.max(0, s.wet - dt * 1.3);
    seen.shake = 1;
  } else if (s.sniff > 0) seen.sniff = 1;
  else if (calm && c.life83?.act?.t>.62 && ['groom','stretch'].includes(c.life83.act.name)) seen[c.life83.act.name]=1;
  else if (calm && r.clip && (r.clipName === 'groom' || r.clipName === 'stretch') && r.ci >= 1) seen[r.clipName] = 1;
  run.wet82 = s.wet;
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
    opt.direct = { hr: 70, hy: 65, rp: 60, rc: 65, ty: 52,cz:48,pz:46 };
    return [cposeQ('stand',{eo:.05,er:.9,el:.9,ef:.6,np:.58,hr:w(0)*.64,hy:w(.5)*.42,
      rc:w(1.2)*.32,rp:w(2.4)*.2,ty:w(3)*.78,tb:.36,cy:14.1-a*.9,py:14-a*.58,
      cz:.81*w(1.3),pz:.48*w(2.5),arch:.75+.67*a,puff:.26*a}),psi];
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
  const psi=c.rig?.psi||0, cs=Math.cos(psi), sn=Math.sin(psi);
  for (let i=0;i<18;i++) {
    const t=(.78-time-.018*i)/.45;
    if(t<=0||t>=1)continue;
    const a=i*2.4, d=.12+t*(.52+.12*(i%4)), along=.29-.031*i;
    const x=c.x/TS+cs*along+d*Math.cos(a),z=c.y/TS+sn*along+d*Math.sin(a);
    const h=.46+t*(.81+.13*(i%3)-1.65*t);
    glowQuad(F.soft,x,hw+Math.max(.015,h),z,h>0?.045:.071,[.62,.88,1,.95*(1-t*t)]);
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

// 依腳掌各自的位置找接觸面，保留步態本來抬腳的高度。只改送入 IK 的姿勢副本。
const catSurfaces82 = new WeakMap();
function catPaws82(c, r) {
  const sc = catSurfaces82.get(c), q = r.q;
  if (!sc || c.jump || c.hopZ>.01 || c.bed || c.und || (c.play && c.slot!=='floor84') || c.climb || r.reach && r.rk > 0 ||
      Math.abs(q.rc) > 0.52 || Math.abs(q.rp) > 0.52) return null;
  const base = c.h || 0;
  let floor;
  if (sc.isHome && sc.platAt && (c.top || sc.F && sc.F.some(p => p.step))) {
    floor = (x, z) => {
      const p = sc.platAt(x / TS, z / TS, base, 0);
      return p ? p.y1 : 0;
    };
  } else if ((c.top || c.feel84?.orange && base>.12) && sc.topH) {
    floor = (x, z) => sc.topH(x, z);
  } else if (sc.kind === 'day' && sc.run.layout81 && sc.run.layout81.rug !== undefined) {
    const [x0,z0] = Layout81.xy(sc.run.layout81.rug);
    floor = (x,z) => Math.abs(x / TS - x0) < 0.47 && Math.abs(z / TS - z0) < 0.41 ? 0.027 : 0;
  } else return null;
  const cs = Math.cos(r.psi), sn = Math.sin(r.psi), feet = {};
  const probe = (x,z) => (floor(c.x + (cs*x - sn*z) * PAW_PX, c.y + (sn*x + cs*z) * PAW_PX) - base) * TS / PAW_PX;
  const limit = 7.2;
  for (const [n,x,y,z,,loose] of CFEET) {
    let u = q[x], v = q[z], h = probe(u,v);
    if (!Number.isFinite(h)) return null;
    // 屋簷、欄杆：跨不過去就把支撐腳收回邊緣，不能把腳伸到樓下。
    if (Math.abs(h) > limit) {
      if (Math.abs(probe(0,0)) > limit) return null;
      let lo = 0, hi = 1;
      for (let i=0;i<5;i++) {
        const mid = (lo+hi)/2;
        if (Math.abs(probe(u*mid,v*mid)) <= limit) lo = mid;
        else hi = mid;
      }
      const k = lerp(lo,1,smooth(clamp(q[y]/3,0,1)));
      h = probe(u*lo,v*lo); u *= k; v *= k;
    }
    const support = (1 - clamp(q[loose],0,1)) * (1 - 0.7 * smooth(clamp(q[y]/3,0,1)));
    feet[n] = {u,v,h,w:h*support};
  }
  return feet;
}
function fitPaws82(q, feet) {
  for (const [n,x,y,z] of CFEET) {
    const f = feet[n];
    q[x] = f.u; q[z] = f.v; q[y] += f.h;
  }
  const {a,b,d,e} = feet;
  const front = (a.w + b.w) / 2, rear = (d.w + e.w) / 2;
  q.cy += 0.77 * front + 0.13 * rear;
  q.py += 0.77 * rear + 0.13 * front;
  q.rc -= clamp((a.w - b.w) * 0.092,-0.26,0.26);
  q.rp -= clamp((d.w - e.w) * 0.085,-0.24,0.24);
  q.hp -= clamp((front - rear) * 0.016,-0.11,0.11);
  q.floor82 = feet;
}

// 小花不需要張開嘴，沉重的花頭會讓下巴偏向一側。
const BLOOMS82 = { sunflower:1.3, hydrangea:1.25, peony:1.21, lotus:1.18, orchid:1.1, chrysanthemum:1.06,
  babys:0.64, osmanthus:0.66, jasmine:0.72, plumblossom:0.78, rose:0.92, tulip:0.89 };
function bloomSize82(t) { return BLOOMS82[t] || 1; }
function carryPose82(c,r,q,walking) {
  const flowers = c.carry;
  let mass = 0, tilt = 0;
  for (let i=0;i<flowers.length;i++) {
    const k = bloomSize82(flowers[i].t);
    mass += k*k; tilt += (i%2 ? -1 : 1) * (k - 0.7);
  }
  const w = clamp(mass / 3,0,1), stride = walking ? Math.sin(r.ph * TAU * 2) : 0;
  q.mo = 0.10 + 0.24*w;
  q.np += 0.1 + 0.18*w;
  q.hp += 0.06 - 0.21*w + 0.035*w*stride;
  q.hr = (q.hr || 0) + clamp(tilt*0.27,-0.19,0.19);
  q.nl += w*0.5;
  q.cy -= w*0.52;
  q.gy = -0.2*w;
}
