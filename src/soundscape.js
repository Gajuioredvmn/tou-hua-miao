// 音量分軌。音效與配樂仍共用 SFX.master，場景切換時沿用已建立的節點。
const Soundscape = {
  levels: { music: 1, ambient: 1, people: 1 },
  tracks: {}, walkers: new WeakMap(), skies: new WeakMap(), windows: new WeakMap(),
  output: 'headphones', speakers: new WeakMap(), pulses: new WeakMap(),
  // 左右平衡只套用到遊戲中的方位音效，兩種裝置分別記住上次的手動調整。
  ears: {}, paws: new WeakMap(), balances: new WeakMap(),
  defaults(mode) {
    return mode === 'speaker'
      ? { balance:0, width:.65, depth:1.25, height:1.2 }
      : { balance:0, width:1, depth:1, height:1 };
  },
  limits: { balance:[-.5,.5], width:[.4,1.6], depth:[.5,1.75], height:[.5,1.75] },
  tune(mode, values, save = true) {
    if (mode !== 'headphones' && mode !== 'speaker') return;
    const cfg = this.ears[mode] || (this.ears[mode] = this.defaults(mode));
    for (const k of Object.keys(this.limits)) {
      if (Number.isFinite(values?.[k])) cfg[k] = clamp(values[k], ...this.limits[k]);
    }
    if (save) {
      try { localStorage.setItem('thm-ears84', JSON.stringify(this.ears)); } catch (_) {}
      for (const e of SFX.emitters) if (e.preview) SFX.place(e, false);
    }
  },
  options: { swap: false, reverse: false, heartbeat: true },
  load() {
    let ears;
    try { ears = JSON.parse(localStorage.getItem('thm-ears84')); } catch (_) {}
    for (const mode of ['headphones','speaker']) this.tune(mode, ears?.[mode], false);
    try {
      if (localStorage.getItem('thm-output') === 'speaker') this.output = 'speaker';
      const audio = JSON.parse(localStorage.getItem('thm-audio83'));
      for (const k of Object.keys(this.options)) if (typeof audio?.[k] === 'boolean') this.options[k] = audio[k];
    } catch (_) {}
    try {
      const saved = JSON.parse(localStorage.getItem('thm-levels'));
      for (const k of Object.keys(this.levels)) if (saved && Number.isFinite(saved[k])) this.levels[k] = clamp(saved[k], 0, 1);
    } catch (_) { /* 儲存空間受限時只保留本次設定 */ }
  },
  configure(patch) {
    for (const k of Object.keys(this.options)) if (typeof patch[k] === 'boolean') this.options[k] = patch[k];
    try { localStorage.setItem('thm-audio83', JSON.stringify(this.options)); } catch (_) {}
    this.stopPreview();
  },
  // 和真實人物共用鞋底、步距衰減、遮音及方位處理。試聽時只有聽者和聲源，不受暫停畫面的牆壁影響。
  stridePx:8.5, previewBeat:.235,
  previewSteps(id, point) {
    if (SFX.muted) return;
    SFX.init(); SFX.resume();
    if (!SFX.ctx) return;
    const walk84 = id === 'front' || id === 'rear';
    const layer84 = ({up:'ceiling',down:'floor',door:'door',wall:'wall'})[id];
    const level = id === 'up' || id === 'down';
    const y = walk84 ? (id === 'front' ? -1 : 1) : level ? 0 : id === 'far' ? -5.5 : -2;
    const src = { x:point?.[0] ?? 0, y:point?.[1] ?? y, walk84, layer84, start84:SFX.ctx.currentTime };
    const height = (level ? (id === 'up' ? HM_WALL : -HM_WALL) : 0) - .34;
    SFX.at(() => {
      for (let i=0; i<(walk84 ? 5 : 2); i++) {
        const t = i*(walk84 ? this.previewBeat : .31);
        const d = walk84 ? this.previewDistance(t) : Math.hypot(src.x,src.y);
        this.footfall('tile', this.strength(d), rnd(.91,1.09), level, d < 2.1, t);
      }
    }, src, height, true, 'people');
  },
  previewDistance(t) { return .7 + this.stridePx/TS*clamp(4 - t/this.previewBeat,0,4); },
  strength(d) { return clamp((6.6-d)/2, 0, 1); },
  stopPreview() {
    for (const e of SFX.emitters) if (e.preview) {
      (e.pan || e.filter).disconnect();
      SFX.emitters.delete(e);
    }
  },
  setOutput(mode) {
    if (mode !== 'headphones' && mode !== 'speaker') return;
    this.output = mode;
    try { localStorage.setItem('thm-output', mode); } catch (_) {}
    SFX.tickSpace();
  },
  // 手機只處理有方位的音效。每條輸出共用一組濾波器，避免低頻掩蓋人聲和鞋底摩擦。
  speakerBus(out) {
    let input = this.speakers.get(out);
    if (!input) {
      const mid = SFX.ctx.createBiquadFilter();
      mid.type = 'peaking'; mid.frequency.value = 1800; mid.Q.value = 0.9; mid.gain.value = 3.5;
      input = SFX.ctx.createBiquadFilter(); input.type = 'highpass'; input.frequency.value = 115;
      input.connect(mid); mid.connect(out); this.speakers.set(out, input);
    }
    return input;
  },
  // 大宅的樓層資料在地圖上前後排列，聽覺空間則上下堆疊。二樓的索引最小。
  floors(area, source) {
    if (!area?.isHome || !(area.floors?.length > 1) || !area.fl) return null;
    const listener = area.floor, emitter = area.fl(source.y / TS);
    if (!emitter || !listener || listener === emitter) return null;
    const level = listener.i - emitter.i;
    if (!level) return null;
    let dx = (source.x-area.cat.x)/TS, dz = (source.y-area.cat.y)/TS + listener.z0-emitter.z0;
    // 樓梯兩端的聲音走梯間傳過來，木板的遮音較少。
    let stairs = false;
    for (const link of area.D.stairs || []) {
      const i = link.fl.indexOf(listener.i);
      if (i < 0 || link.fl[1-i] !== emitter.i) continue;
      const [x,z] = link.at[i], [sx,sz] = link.at[1-i];
      if (Math.hypot(area.cat.x/TS - x, area.cat.y/TS - z) < 1.9 &&
          Math.hypot(source.x/TS - sx, source.y/TS - sz) < 1.9) {
        // 梯口在兩張平面圖上不一定對齊，聲音由聽者這一端的入口傳出。
        stairs = true;
        dx = x - area.cat.x/TS + .35*(source.x/TS - sx);
        dz = z - area.cat.y/TS + .35*(source.y/TS - sz);
        break;
      }
    }
    return { level, dx, dz, stairs };
  },
  lift(actor) {
    const base = Number.isFinite(actor.h) ? actor.h : 0;
    if (Number.isFinite(actor.hop)) return base + actor.hop / TS * (actor.jump?.big ? 1.5 : 1);
    return base + (actor.hopZ || 0);
  },
  // 跟著俯身找貓的動作降低衣服和嘴巴的高度。腳始終在地上。
  posture(n) {
    const p = n.peek;
    if (!p) return 1;
    if (p.ph === 'kneel') return lerp(1, 0.32, clamp(p.t / 0.8, 0, 1));
    if (p.ph === 'up') return lerp(0.32, 1, clamp(p.t / 0.4, 0, 1));
    return p.ph === 'scan' || p.ph === 'found' ? 0.32 : 1;
  },
  materials: {
    stairs: { gain:.81, cutoff:6550 }, ceiling: { gain:.62, cutoff:2380 }, floor: { gain:.52, cutoff:1480 },
    open: { gain: 1, cutoff: 17500 }, fence: { gain: 0.91, cutoff: 10500 },
    glass: { gain: 0.79, cutoff: 6600 }, door: { gain: 0.68, cutoff: 3900 },
    furniture: { gain: 0.66, cutoff: 3400 }, wall: { gain: 0.38, cutoff: 1550 }
  },
  // 同一聲源轉動鏡頭不用重算穿過的牆。開門或角色移動時讓舊結果失效。
  material(e, ear, sy) {
    const { scene, zone, source } = e, c = scene.cat, r = e.ray || (e.ray = {});
    const grid = zone && !zone.isHome && Number.isFinite(zone.cx + zone.cy);
    const x = grid ? zone.cx : c.x/TS, z = grid ? zone.cy : c.y/TS;
    const sx = grid ? source.x : source.x/TS, sz = grid ? source.y : source.y/TS;
    const door = !!zone?.doorT;
    if (r.x !== x || r.z !== z || r.ear !== ear || r.sx !== sx || r.sz !== sz || r.sy !== sy || r.door !== door) {
      Object.assign(r, {x,z,ear,sx,sz,sy,door});
      r.hit = this.barrier(scene, zone, r, grid);
    }
    e.transmit = r.transmit; e.coverage = r.coverage;
    return r.hit;
  },
  transmission(layers, thickness) {
    // 每多穿過一道牆，除了高音也會損失部分低音。留一點底聲讓玩家能察覺警示。
    return 1 / (1 + Math.min(2.8, .43*Math.max(0,layers-1) + .78*Math.max(0,thickness-.55)));
  },
  barrier(scene, zone, r, grid) {
    const { x, z, sx, sz, ear, sy } = r, map = scene.map;
    let hit = 'open', thickness = 0, last, layers = 0, span = 0;
    const absorb = (material, length) => {
      if (material && last !== material) layers++;
      last = material;
      if (!material) return;
      const m = this.materials[material];
      if (m.gain < this.materials[hit].gain) { hit = material; span = 0; }
      if (hit === material) span += length;
      thickness += length * (1 - m.gain);
    };
    if (zone?.isHome) {
      const floor = zone.floor;
      for (const q of zone.vis || []) {
        if (!segHit3(x, ear, z, sx, sy, sz, q)) continue;
        const wall = q[4] >= HM_WALL - .01;
        let kind = wall ? 'wall' : 'furniture';
        // 視線資料的外牆沒有門洞，聲音需另看大門有沒有開啟。
        if (wall && floor?.gate && !floor.door && Math.abs(q[2]-floor.z1-.02)<.001 && sz !== z) {
          const t = clamp((floor.z1-z)/(sz-z),0,1);
          if (Math.abs(lerp(x,sx,t)-floor.gate.x) < .62 && lerp(ear,sy,t)<HM_DOOR) {
            if (r.door) continue;
            kind = 'door';
          }
        }
        const width = Math.min(q[3]-q[0],q[5]-q[2]);
        absorb(kind, wall ? .6 + width : Math.max(.25,width));
        last = null;
      }
    } else if (grid || (!zone && map)) {
      // 走過每段格線之間的實際長度，斜穿牆角、薄柵欄都能命中，且不必每格取樣五次。
      const dx = sx-x, dz = sz-z, length = Math.hypot(dx,dz);
      const stepX = Math.sign(dx), stepZ = Math.sign(dz);
      const dtX = dx ? Math.abs(1/dx) : Infinity, dtZ = dz ? Math.abs(1/dz) : Infinity;
      let tx = Math.floor(x), tz = Math.floor(z);
      let nextX = dx ? (tx + (dx>0 ? 1 : 0) - x)/dx : Infinity;
      let nextZ = dz ? (tz + (dz>0 ? 1 : 0) - z)/dz : Infinity;
      // 足以覆蓋整張巷弄地圖，並限制不合理座標的運算量。
      for (let t=0, i=0; i<160 && t<1 && length>.001; i++) {
        const end = Math.min(nextX,nextZ,1);
        if (end > t + 1e-8) {
          const h = lerp(ear,sy,(t+end)/2);
          const kind = grid ? this.zoneTile(zone.info?.(tx,tz),h) : this.streetTile(scene,tx,tz,h);
          absorb(kind, length * (end-t));
        }
        if (nextX <= end) { tx += stepX; nextX += dtX; }
        if (nextZ <= end) { tz += stepZ; nextZ += dtZ; }
        t = end;
      }
    }
    // 耳朵剛繞過牆角時漸漸聽清楚，避免擦到格線就突然變成完整磚牆。
    r.coverage = clamp(span / .18,0,1);
    r.transmit = this.transmission(layers,thickness);
    return hit;
  },
  zoneTile(tile, h) {
    if (tile?.win && h > .5 && h < 1.34) return 'glass';
    if (tile?.fence && h < .8) return 'fence';
    if ((tile?.bench || tile?.crate || tile?.stall) && h < .9) return 'furniture';
    if (tile?.tree && h < 2.5) return 'furniture';
    if (tile?.opaque && h < (tile.house ? 2.7 : 1.1)) return 'wall';
  },
  streetTile(scene, tx, tz, h) {
    const map = scene.map, k = map.at?.(tx,tz);
    if (k === 'f' && h < .8) return 'fence';
    if (k === 'G' && h < 1.5) return 'glass';
    if ((k === 'h' || k === 'n') && h < .9) return 'furniture';
    if (!map.opaquePx?.((tx+.5)*TS,(tz+.5)*TS)) return;
    if (h >= (scene.topAt?.(tx,tz)?.h || (k === 'H' ? 1.75 : 2.7))) return;
    if ((k === 'w' || k === 'W') && h > .56 && h < 1.34) return 'glass';
    if ((k === 'Q' || k === 'q') && h > .42 && h < 2.3) return 'glass';
    if (k === 'D' || k === 'E' || k === 'e' || k === 'k') return 'door';
    return 'wall';
  },
  setLevel(key, value) {
    if (!Object.prototype.hasOwnProperty.call(this.levels, key) || !Number.isFinite(value)) return;
    this.levels[key] = clamp(value, 0, 1);
    this.sync();
    try { localStorage.setItem('thm-levels', JSON.stringify(this.levels)); } catch (_) { }
  },
  volume(key) {
    return SFX.muted || document.hidden || (key === 'music' ? !MUSIC.on : G.paused) ? 0 : this.levels[key];
  },
  sync() {
    if (!SFX.ctx || this.master !== SFX.master) return;
    for (const key in this.tracks) {
      const track = this.tracks[key], v = this.volume(key);
      if (v === track.level) continue;
      track.level = v;
      track.out.gain.setTargetAtTime(v, SFX.ctx.currentTime, 0.012);
    }
  },
  // 反射的延遲與頻寬取決於花喵所在的位置。每條音軌共用，不為每個聲音重建回聲。
  spaces: {
    dry: { gain:1, cut:20000 },
    room86: { gain:.97, cut:17100, hz:2960, echoes:[[.014,.155],[.033,.094]] },
    hall86: { gain:.96, cut:18600, hz:3550, echoes:[[.027,.18],[.063,.094],[.091,.05]] },
    alley: { gain:1, cut:20000, hz:2550, echoes:[[.048,.18],[.103,.085]] },
    box: { gain:.79, cut:3250, hz:1050, echoes:[[.007,.26],[.016,.12]] },
    truck: { gain:.73, cut:1650, hz:1710, echoes:[[.014,.28],[.031,.145]] },
    roof: { gain:1, cut:20000, hz:4800, echoes:[[.076,.084],[.139,.039]] }
  },
  space(scene) {
    if (scene.cat?.und?.k === 'truck') return 'truck';
    if (scene.cat?.box) return 'box';
    if (scene.kind==='night'&&scene.zone?.isHome&&scene.zone.D){
      return scene.zone.D.id==='mansion'?'hall86':'room86';
    }
    if (scene.kind !== 'night' || scene.zone) return 'dry';
    if (scene.cat?.top && scene.onRoof?.()) return 'roof';
    return 'alley';
  },
  connect(e) {
    const space = e.preview ? 'dry' : this.space(e.scene);
    const balance = this.ears[e.speaker ? 'speaker' : 'headphones'].balance;
    if (e.space === space && e.balance === balance) return;
    const node = e.pan || e.filter;
    let out = e.preview ? SFX.master : this.bus(e.channel, space);
    if (e.speaker) out = this.speakerBus(out);
    if (balance && SFX.ctx.createStereoPanner && e.pan) {
      let bal = this.balances.get(out);
      if (!bal) {
        bal = SFX.ctx.createStereoPanner();
        bal.connect(out); this.balances.set(out, bal);
      }
      bal.pan.setTargetAtTime(balance, SFX.ctx.currentTime, .015);
      out = bal;
    }
    if (e.space) node.disconnect();
    node.connect(out); e.balance = balance; e.space = space;
  },
  bus(key, space = 'dry') {
    const ctx = SFX.ctx;
    if (this.master !== SFX.master) {
      this.master = SFX.master; this.tracks = {}; this.buffer = null;
    }
    let t = this.tracks[key];
    if (!t) {
      const out = ctx.createGain(), level = this.volume(key);
      out.gain.value = level; out.connect(SFX.master);
      t = this.tracks[key] = { out, level };
    }
    const profile = this.spaces[space];
    if (!profile?.echoes || !ctx.createDelay) return t.out;
    if (!t[space]) {
      const mix = t[space] = ctx.createGain(); mix.connect(t.out);
      const wall = ctx.createBiquadFilter();
      wall.type = 'lowpass'; wall.frequency.value = profile.hz; mix.connect(wall);
      for (const [time, level] of profile.echoes) {
        const tap = ctx.createDelay(0.15), atten = ctx.createGain();
        tap.delayTime.value = time; atten.gain.value = level;
        wall.connect(tap); tap.connect(atten); atten.connect(t.out);
      }
    }
    return t[space];
  },

  // 隨機擷取同一段白噪音。每個聲部有不同的起伏、頻帶與長度，沒有常駐播放的音源。
  rustle(freq, vol, dur, attack, delay = 0, q = 0.8, via) {
    const ctx = SFX.ctx, t = ctx.currentTime + delay;
    if (!this.buffer || this.buffer.sampleRate !== ctx.sampleRate) {
      this.buffer = ctx.createBuffer(1, 3 * ctx.sampleRate, ctx.sampleRate);
      const data = this.buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), env = ctx.createGain();
    src.buffer = this.buffer; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(vol, t + attack);
    env.gain.linearRampToValueAtTime(0, t + dur);
    src.connect(f); f.connect(env); SFX.route(env, t + dur, undefined, via);
    src.start(t, rnd(0, this.buffer.duration - dur), dur);
  },
  surface(area, actor) {
    const x = actor.x / TS, z = actor.y / TS;
    if (area.isHome) {
      if (actor.top) return 'wood';
      const room = area.room(z).id, house = area.D.id;
      if (house === 'wang' && room !== 'bed') return 'tile';
      if (house === 'lin' && room === 'live' && x < 3.42 && z < 8.45) return 'tile';
      if (house === 'mansion' && ['hall', 'kit', 'cel'].includes(room)) return 'tile';
      return room === 'tata' ? 'mat' : 'wood';
    }
    if (area.kind === 'day') return area.run?.store?.decor >= 1 ? 'wood' : 'tile';
    if (actor.top && area.topAt?.(Math.floor(x), Math.floor(z))?.kind === 'roof') return 'roof';
    const tile = area.map?.at?.(Math.floor(x), Math.floor(z));
    if (!actor.top && ['"', '~', 'b'].includes(tile)) return 'grass';
    const gravel = area.gravel;
    if (!actor.top && gravel && actor.x > gravel[0] && actor.y > gravel[1] && actor.x < gravel[2] && actor.y < gravel[3]) return 'gravel';
    if (area.event === 'rain' || area.weather81?.id === 'typhoon') return 'wet';
    return 'tile';
  },
  // 貓咪的肉墊先落地，趾尖再輕擦地面。左右步微微錯開，音量隨步速改變。
  catStep(floor, v, k, side) {
    const soft = floor === 'grass' || floor === 'mat';
    this.rustle((soft ? 400 : 535) * k, .23 * v, .085, .009, 0, 1.8);
    const delay = side ? .041 : .032;
    if (floor === 'wood') {
      this.rustle(330*k, .43*v, .13, .005, 0, 3.5);
      this.rustle(1440*k, .079*v, .06, .006, delay);
    } else if (floor === 'roof') {
      this.rustle(910*k, .24*v, .13, .002, 0, 6.1);
      this.rustle(3270*k, .106*v, .055, .003, delay);
    } else if (floor === 'wet') {
      this.rustle(920*k, .17*v, .065, .006);
      this.rustle(3900*k, .082*v, .127, .022, delay);
    } else if (floor === 'gravel') {
      for (let i=0;i<3;i++) this.rustle(rnd(1540,4400), .12*v, .048, .006, .033*i, 2.2);
    } else if (soft) {
      this.rustle((floor === 'mat' ? 880 : 1700)*k, .085*v, .114, .026, delay);
      if (floor === 'grass') this.rustle(4100*k, .04*v, .125, .038);
    } else {
      this.rustle(2670*k, .104*v, .032, .002);
      this.rustle(1840*k, .07*v, .046, .006, delay);
    }
  },
  footfall(floor, v, k, level, near, delay = 0) {
    const soft = floor === 'grass' || floor === 'mat';
    SFX.tone(87*k, .1, { type:'sine', to:44, vol:(soft ? .056 : .11)*v, delay });
    if (level) {
      this.rustle(312*k,.64*v,.22,.008,delay,2.6);
      this.rustle(674*k,.17*v,.12,.014,delay+.087,2.1);
    } else {
      if (near) this.rustle((soft ? 570 : 960)*k,.13*v,.09,.012,delay+.081,1.9);
      // 後方腳步除了較暗，還多聽得到鞋底滾落的低中頻。轉身時同一腳的餘音會平滑跟著改變。
      const e = SFX.emitting;
      if (e) {
        if (!e.sole) {
          e.sole = SFX.ctx.createGain(); e.sole.gain.value = e.rear;
          e.sole.connect(e.gain);
        }
        this.rustle(535*k,(soft ? .098 : .24)*v,.117,.012,delay+.061,2.1,e.sole);
      }
    }
    if (floor === 'wet' && !level) {
      // 鞋跟落地和鞋尖撥水有不同的起音。
      this.rustle(850*k,.155*v,.092,.004,delay);
      this.rustle(3510*k,.109*v,.148,.022,delay+.013);
      this.rustle(1740*k,.071*v,.082,.017,delay+.081);
    } else if (floor === 'wood') {
      this.rustle(320*k,.48*v,.125,.003,delay,3.8);
      this.rustle(1250*k,.057*v,.06,.003,delay);
    } else if (soft || floor === 'gravel') {
      this.rustle(soft ? 940 : 1650,.088*v,.135,.025,delay);
      this.rustle((soft ? 2400 : 4100)*k,.039*v,.095,.018,delay+.047);
    } else {
      this.rustle(2900*k,.092*v,.035,.002,delay);
      this.rustle(1370*k,.064*v,.065,.006,delay+.026);
    }
  },
  step(area, actor, v, paw = false) {
    const floor = this.surface(area, actor), k = rnd(.91,1.09);
    SFX.at(() => {
      if (paw) return this.catStep(floor,v,k,this.paws.get(actor)?.side);
      this.footfall(floor,v,k,this.floors(area,actor),Math.hypot(actor.x-area.cat.x,actor.y-area.cat.y)<2.1*TS);
    }, actor, .04, false, paw ? 'ambient' : 'people');
  },
  // 單純補上可聽見的腳步，完全不改變遊戲中的警戒／噪音計算。
  walk(area, requested = false) {
    const c = area.cat;
    let s = this.paws.get(c);
    if (s?.area !== area) {
      s = { area, x:c.x, y:c.y, stride:0, last:-1, side:false };
      this.paws.set(c,s);
    }
    const travel = Math.hypot(c.x-s.x,c.y-s.y);
    s.x=c.x; s.y=c.y;
    if ((c.hidden && area.isHome) || c.jump || c.und || (!requested && (!c.moving || travel>TS))) {
      s.stride = 0; return;
    }
    s.stride += travel;
    const now = SFX.ctx.currentTime;
    // 奔跑、碎石等事件也會主動發出腳步，同一次落腳只播一次。
    if (now-s.last < .095 || (!requested && s.stride < (c.running ? 7.8 : 5.9))) return;
    s.stride = 0; s.last = now; s.side = !s.side;
    this.step(area, c, c.hidden || c.box || c.creep ? .145 : c.running ? .48 : requested ? .37 : .29, true);
  },
  paw() {
    const sc = G.scene;
    if (!this.levels.ambient || !SFX.ctx) return;
    if (sc?.cat && (!sc.zone || sc.zone.isHome)) this.walk(sc.zone || sc, true);
    else SFX.noise(0.03, { vol: 0.05, freq: 700 });
  },
  nearby(area, n, dt) {
    if (n.hidden || n.extra || n.robbed) return;
    const level = this.floors(area,n);
    const d = Math.hypot(level?.dx ?? (n.x-area.cat.x)/TS, level?.dz ?? (n.y-area.cat.y)/TS);
    let s = this.walkers.get(n);
    if (!s) {
      s = { x: n.x, y: n.y, stride: 0, breath: 0, keys: 0, cloth: 0 };
      this.walkers.set(n, s);
    }
    const moved = Math.hypot(n.x - s.x, n.y - s.y);
    const radial = ((n.x-s.x)*(area.cat.x-s.x) + (n.y-s.y)*(area.cat.y-s.y)) / (TS*Math.max(.25,d));
    const closing = radial > 0;
    s.approach = !level && n.moving && moved <= TS ? clamp(radial/Math.max(.1,dt*18), -1, 1) : 0;
    const phase = n.peek?.ph, changing = phase !== s.phase && (phase === 'kneel' || phase === 'up');
    s.phase = phase; s.x = n.x; s.y = n.y; s.breath -= dt; s.keys -= dt; s.cloth -= dt; s.sinceKeys = (s.sinceKeys || 0) + dt;
    if (moved > TS || d >= 6.6) { s.stride = 0; return; }
    const day = area.kind === 'day', near = d < 2.1, searching = phase === 'scan' || phase === 'kneel';
    s.stride = n.moving ? s.stride + moved : 0;
    const step = s.stride >= this.stridePx;
    if (step) {
      s.stride %= this.stridePx; s.side = !s.side;
      this.step(area, n, this.strength(d) * (day ? 0.48 : 1));
    }
    if (day || level) return;
    if (near && (changing || (step && s.cloth <= 0))) {
      s.cloth = n.state === 'chase' ? 0.38 : rnd(0.54, 0.79);
      SFX.at(() => {
        const v = (changing ? 1.4 : s.side ? 1.05 : 0.84) * clamp((3 - d) / 1.6, .5, 1.35);
        this.rustle(rnd(940, 1200), 0.057 * v, 0.23, 0.068);
        this.rustle(rnd(2800, 3450), 0.023 * v, 0.19, 0.046, 0.069);
        // 跨步時兩袖交錯，蹲下時多一層較長的布料拉扯。
        this.rustle(changing ? 490 : 670, .066 * v, changing ? .34 : .19, .048, .13, 1.8);
      }, n, 1.1, false, 'people');
    }
    // 先聽見鑰匙碰撞，再聽到近處的吸氣、吐氣。追逐時呼吸加快。
    const enter = near && !s.near;
    s.near = near;
    if (n.moving && closing && d < 4.8 && (s.keys <= 0 || (enter && s.sinceKeys > .65))) {
      s.keys = near ? rnd(1.55, 2.45) : rnd(3.5, 5.5);
      s.sinceKeys = 0;
      SFX.at(() => {
        const v = clamp((5.2-d)/2.9, .32, 1.16);
        for (const delay of [0, rnd(.035,.06), rnd(.09,.125)]) {
          this.rustle(rnd(2800, 4650), 0.16 * v, 0.075, 0.002, delay, 23);
          this.rustle(rnd(5200, 6800), 0.085 * v, 0.038, 0.001, delay, 13);
        }
        if (near) {
          this.rustle(1730, .09 * v, .15, .003, .052, 12);
          this.rustle(3570, .066 * v, .12, .003, .18, 32);
        }
      }, n, 0.87, false, 'people');
    }
    if (s.breath <= 0 && (d < 1.5 || (searching && d < 2.5) || (n.moving && closing && d < 3.25))) {
      const pace = n.state === 'chase' ? 0.69 : 1, v = near ? 1.45 : 1;
      s.breath = rnd(1.9, 2.5) * pace;
      SFX.at(() => {
        this.rustle(rnd(1300, 1550), 0.046 * v, 0.39 * pace, 0.16 * pace, 0, 1.6);
        this.rustle(rnd(695, 800), 0.087 * v, 0.6 * pace, 0.19 * pace, 0.46 * pace, 1.45);
      }, n, 1.62, false, 'people');
    }
  },
  // 依懷疑值積分節拍，突然被盯上時不用等上一個慢拍結束。每次只排一組心跳。
  beat(owner, risk, dt) {
    if (!this.options.heartbeat || !this.levels.people || !SFX.ctx || SFX.muted || G.paused || document.hidden) return;
    const k = clamp(risk || 0, 0, 1);
    const phase = (this.pulses.get(owner) ?? 1) + dt / lerp(.92, .33, k);
    this.pulses.set(owner, phase >= 1 ? 0 : phase);
    if (phase < 1) return;
    const phone = this.output === 'speaker';
    for (const delay of [0, lerp(.155,.093,k)]) {
      const vol = (.096 + .135*k) * (delay ? .65 : 1);
      SFX.tone(delay ? 67 : 79, .135, { type:'sine', vol, delay, to:40, attack:.012, channel:'people' });
      // 小喇叭也能重現的短促胸腔共鳴。
      SFX.tone(delay ? 164 : 198, .089, { type:'sine', vol:vol*(phone ? .78 : .18), delay, to:90, attack:.007, channel:'people' });
    }
  },
  watch(area, folk, dt) {
    let risk = 0;
    if (!area.cat.und) {
      for (const n of area.viewers || folk) if (n && !n.hidden && n.susp > risk) risk = n.susp;
      if (area.eyes) for (const n of area.eyes) if (!n.hidden && n.susp > risk) risk = n.susp;
    }
    if (risk > .08) this.beat(area, risk, dt);
    else this.pulses.delete(area);
  },
  curtain(sc) {
    const w = sc.wang;
    if (!w?.wins || this.windows.get(w) === w.state) return;
    this.windows.set(w, w.state);
    if (w.state !== 'pre' && w.state !== 'wakepre') return;
    const [tx, tz] = w.wins[w.wi], x = (tx + 0.5) * TS, y = (tz + 0.74) * TS;
    if (Math.hypot(x - sc.cat.x, y - sc.cat.y) > 6.6 * TS) return;
    SFX.at(() => {
      this.rustle(1350, 0.14, 0.39, 0.09);
      this.rustle(3600, 0.053, 0.23, 0.058, 0.055);
    }, { x, y }, 1.02, false, 'people');
  },
  weather(sc, dt) {
    const id = sc.weather81?.id, storm = id === 'storm' || id === 'typhoon';
    if (!storm && sc.event !== 'rain') return;
    let sky = this.skies.get(sc);
    if (!sky) {
      sky = { rain: 0, strike: 0, side: 1 };
      this.skies.set(sc, sky);
    }
    const inside=!!sc.zone?.isHome;
    if (sky.area!==sc.zone){sky.area=sc.zone;sky.rain=0;sky.roll=12;}
    if (inside){
      const hm=sc.zone, c=sc.cat, floor=hm.floor;
      const gate=floor?.gate, room=hm.room?.(c.y/TS);
      const basement=floor?.id==='b1';
      const door=gate&&Math.abs(floor.z1-c.y/TS)<3.5;
      const x=door?gate.x:(c.x/TS<hm.W/2?.2:hm.W-.2);
      const z=door?floor.z1-.12:room?.z0+.46;
      if(!Number.isFinite(x+z))return;
      const opening=door&&hm.doorT?1:basement?.18:.56;
      const src={x:x*TS,y:z*TS};
      // 窗外的雨打在玻璃上；房門打開時，高頻和聲量一併回來。
      if((sky.rain-=dt)<=0){
        sky.rain=.93;
        SFX.at(()=>{
          this.rustle(door&&hm.doorT?3120:1370,.074*opening,1.84,.82);
          this.rustle(640,.084*opening,1.53,.52,.18);
          if(storm)this.rustle(294,.091*opening,1.88,.87);
        },src,1.5);
      }
      if(!storm)return;
      const strike=sc.weather81.strike;
      const flash=strike && strike!==sky.strike && sc.weather81.flash>0;
      if(strike)sky.strike=strike;
      // 部分住宅暫停戶外天氣時鐘，以室內經過的遊戲秒數補上遠雷。
      sky.roll=(sky.roll??12)-dt;
      if(flash||sky.roll<=0){
        sky.roll=rnd(13,23);
        const lag=flash?.43:.82;
        SFX.at(()=>{
          this.rustle(192,.73*opening,1.43,.16,lag,1.23);
          this.rustle(103,.85*opening,2.19,.32,lag+.31);
        },src,2.46);
      }
      return;
    }
    if ((sky.rain -= dt) <= 0) {
      sky.rain = 0.93; sky.side *= -1;
      SFX.at(() => {
        this.rustle(3300, storm ? 0.038 : 0.024, 1.9, 0.91);
        if (id === 'typhoon') this.rustle(360, 0.15, 2.15, 0.83);
      }, { x: sc.cat.x + sky.side * TS * 1.8, y: sc.cat.y - TS }, 2.8);
    }
    // 先閃電再打雷；同一道閃電只觸發一次。躲進屋裡時不補播舊雷聲。
    const strike = sc.weather81?.strike;
    if (storm && strike && strike !== sky.strike) {
      sky.strike = strike;
      if (!sc.weather81.flash) return;
      const lag = rnd(0.23, 0.52);
      SFX.at(() => {
        this.rustle(760, 0.29, 0.23, 0.009, lag);
        this.rustle(176, 0.86, 1.21, 0.09, lag + 0.045);
        this.rustle(88, 0.93, 2.4, 0.49, lag + 0.31);
      }, { x: sc.cat.x + rnd(-6, 6) * TS, y: sc.cat.y - 4 * TS }, 4);
    }
  },
  update(sc, dt) {
    if (!SFX.ctx || SFX.muted || document.hidden || G.paused || !(dt > 0) || !sc?.cat) return;
    const area = sc.zone || sc;
    if (area.mode !== 'play' || (sc.zone && !area.isHome)) return;
    if (area.kind === 'night' && sc.kind==='night' && this.levels.ambient) this.weather(sc, dt);
    if (area.kind !== 'night' && area.kind !== 'day') return;
    if (this.levels.ambient && sc.kind !== 'work') this.walk(area);
    if (!this.levels.people) return;
    if (!sc.zone && area.kind === 'night') this.curtain(sc);
    const folk = area.kind === 'day' ? area.people : nightFolk(area);
    if (area.kind === 'night') this.watch(area, folk, dt);
    for (const n of folk) this.nearby(area, n, dt);
    if (area.isHome && area.floors?.length>1) {
      for (const n of area.folk) {
        if (!n.hidden && Math.abs(area.fl(n.y/TS).i - area.floor.i) === 1) this.nearby(area,n,dt);
      }
    }
  },
};
Soundscape.load();
