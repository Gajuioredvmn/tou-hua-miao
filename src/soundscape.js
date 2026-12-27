// 音量分軌。音效與配樂仍共用 SFX.master，場景切換時沿用已建立的節點。
const Soundscape = {
  levels: { music: 1, ambient: 1, people: 1 },
  tracks: {}, walkers: new WeakMap(), skies: new WeakMap(), windows: new WeakMap(),
  output: 'headphones', speakers: new WeakMap(),
  load() {
    try {
      if (localStorage.getItem('thm-output') === 'speaker') this.output = 'speaker';
      const saved = JSON.parse(localStorage.getItem('thm-levels'));
      for (const k of Object.keys(this.levels)) if (saved && Number.isFinite(saved[k])) this.levels[k] = clamp(saved[k], 0, 1);
    } catch (_) { /* 儲存空間受限時只保留本次設定 */ }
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
    open: { gain: 1, cutoff: 17500 }, fence: { gain: 0.91, cutoff: 10500 },
    glass: { gain: 0.79, cutoff: 6600 }, door: { gain: 0.68, cutoff: 3900 },
    furniture: { gain: 0.66, cutoff: 3400 }, wall: { gain: 0.48, cutoff: 2100 }
  },
  // 牆面和家具固定。兩端都沒移動時，轉動鏡頭只需更新方位。
  material(e, ear, sy) {
    const { scene, source } = e, c = scene.cat, r = e.ray || (e.ray = {});
    if (r.x !== c.x || r.y !== c.y || r.ear !== ear || r.sx !== source.x || r.sz !== source.y || r.sy !== sy) {
      r.x = c.x; r.y = c.y; r.ear = ear; r.sx = source.x; r.sz = source.y; r.sy = sy;
      r.hit = this.barrier(e, ear, sy);
    }
    return r.hit;
  },
  // 沿著耳朵到聲源的連線取樣高度。只套用最厚的一層，穿過數格建物仍聽得到警示。
  barrier(e, ear, sy) {
    const { scene, zone, source } = e, c = scene.cat, map = scene.map;
    const ax = c.x / TS, az = c.y / TS, bx = source.x / TS, bz = source.y / TS;
    let hit = 'open';
    if (zone) {
      if (zone.isHome && zone.vis) for (const q of zone.vis) {
        if (!segHit3(ax, ear, az, bx, sy, bz, q)) continue;
        if (q[4] >= 2.2) return 'wall';
        hit = 'furniture';
      }
      return hit;
    }
    if (!map) return hit;
    const steps = Math.ceil(Math.hypot(bx - ax, bz - az) * 5);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, x = lerp(ax, bx, t), z = lerp(az, bz, t), h = lerp(ear, sy, t);
      const tx = Math.floor(x), tz = Math.floor(z), k = map.at?.(tx, tz);
      const top = scene.topAt?.(tx, tz)?.h;
      let material;
      if (k === 'f' && h < 0.8) material = 'fence';
      else if (k === 'G' && h < 1.5) material = 'glass';
      else if ((k === 'h' || k === 'n') && h < 0.9) material = 'furniture';
      else if (h < (top || (k === 'H' ? 1.75 : 2.7)) && map.opaquePx?.(x * TS, z * TS)) {
        const pane = (k === 'w' || k === 'W') && h > 0.56 && h < 1.34;
        const display = (k === 'Q' || k === 'q') && h > 0.42 && h < 2.3;
        if (pane || display) material = 'glass';
        else if (k === 'D' || k === 'E' || k === 'e' || k === 'k') material = 'door';
        else return 'wall';
      }
      if (material && this.materials[material].gain < this.materials[hit].gain) hit = material;
    }
    return hit;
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
  bus(key, alley = false) {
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
    if (!alley || !ctx.createDelay) return t.out;
    // 只在巷子裡聽見牆面反射。每軌共用兩次衰減的回聲，沒有回授。
    if (!t.alley) {
      t.alley = ctx.createGain(); t.alley.connect(t.out);
      const wall = ctx.createBiquadFilter();
      wall.type = 'lowpass'; wall.frequency.value = 2550; t.alley.connect(wall);
      for (const [time, level] of [[0.048, 0.18], [0.103, 0.085]]) {
        const tap = ctx.createDelay(0.15), atten = ctx.createGain();
        tap.delayTime.value = time; atten.gain.value = level;
        wall.connect(tap); tap.connect(atten); atten.connect(t.out);
      }
    }
    return t.alley;
  },

  // 隨機擷取同一段白噪音。每個聲部有不同的起伏、頻帶與長度，沒有常駐播放的音源。
  rustle(freq, vol, dur, attack, delay = 0, q = 0.8) {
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
    src.connect(f); f.connect(env); SFX.route(env, t + dur);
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
    const tile = area.map?.at?.(Math.floor(x), Math.floor(z));
    if (!actor.top && ['"', '~', 'b'].includes(tile)) return 'grass';
    const gravel = area.gravel;
    if (!actor.top && gravel && actor.x > gravel[0] && actor.y > gravel[1] && actor.x < gravel[2] && actor.y < gravel[3]) return 'gravel';
    return 'tile';
  },
  step(area, actor, v, paw = false) {
    const floor = this.surface(area, actor), k = rnd(0.91, 1.09);
    SFX.at(() => {
      // 硬地有鞋跟的短促敲擊，木板多一聲共鳴，草叢與碎石則是前後兩次摩擦。
      const soft = floor === 'grass' || floor === 'mat';
      SFX.tone((paw ? 175 : 87) * k, paw ? 0.05 : 0.1, { type: 'sine', to: paw ? 96 : 44, vol: (soft ? 0.056 : 0.11) * v });
      if (!paw && Math.hypot(actor.x - area.cat.x, actor.y - area.cat.y) < 2.1 * TS) {
        // 近處聽得到前腳掌晚一拍著地。
        this.rustle((soft ? 570 : 960) * k, 0.13 * v, 0.09, 0.012, 0.081, 1.9);
      }
      if (floor === 'wood') {
        this.rustle(320 * k, 0.48 * v, 0.125, 0.003, 0, 3.8);
        this.rustle(1250 * k, 0.057 * v, 0.06, 0.003);
      } else if (soft || floor === 'gravel') {
        this.rustle(soft ? 940 : 1650, 0.088 * v, 0.135, 0.025);
        this.rustle((soft ? 2400 : 4100) * k, 0.039 * v, 0.095, 0.018, 0.047);
      } else {
        this.rustle(2900 * k, 0.092 * v, 0.035, 0.002);
        this.rustle(1370 * k, 0.064 * v, 0.065, 0.006, 0.026);
      }
    }, actor, 0.04, false, paw ? 'ambient' : 'people');
  },
  paw() {
    const sc = G.scene;
    if (!this.levels.ambient) return;
    if (sc?.cat && (!sc.zone || sc.zone.isHome)) this.step(sc.zone || sc, sc.cat, 0.37, true);
    else SFX.noise(0.03, { vol: 0.05, freq: 700 });
  },
  nearby(area, n, dt) {
    if (n.hidden || n.extra || n.robbed) return;
    const d = Math.hypot(n.x - area.cat.x, n.y - area.cat.y) / TS;
    let s = this.walkers.get(n);
    if (!s) {
      s = { x: n.x, y: n.y, stride: 0, breath: 0, keys: 0, cloth: 0 };
      this.walkers.set(n, s);
    }
    const moved = Math.hypot(n.x - s.x, n.y - s.y);
    const closing = (n.x - s.x) * (area.cat.x - s.x) + (n.y - s.y) * (area.cat.y - s.y) > 0;
    const phase = n.peek?.ph, changing = phase !== s.phase && (phase === 'kneel' || phase === 'up');
    s.phase = phase; s.x = n.x; s.y = n.y; s.breath -= dt; s.keys -= dt; s.cloth -= dt;
    if (moved > TS || d >= 6.6) { s.stride = 0; return; }
    const day = area.kind === 'day', near = d < 2.1, searching = phase === 'scan' || phase === 'kneel';
    s.stride = n.moving ? s.stride + moved : 0;
    const step = s.stride >= 8.5;
    if (step) {
      s.stride %= 8.5;
      this.step(area, n, Math.min(1, (6.6 - d) / 2) * (day ? 0.48 : 1));
    }
    if (day) return;
    if (near && (changing || (step && s.cloth <= 0))) {
      s.cloth = rnd(0.54, 0.79);
      SFX.at(() => {
        this.rustle(rnd(940, 1200), changing ? 0.085 : 0.057, 0.23, 0.068);
        this.rustle(rnd(2800, 3450), 0.023, 0.19, 0.046, 0.069);
      }, n, 1.1, false, 'people');
    }
    // 先聽見鑰匙碰撞，再聽到近處的吸氣、吐氣。追逐時呼吸加快。
    if (n.moving && closing && d < 4.8 && s.keys <= 0) {
      s.keys = rnd(3.5, 5.5);
      SFX.at(() => {
        for (const delay of [0, 0.045, 0.105]) {
          this.rustle(rnd(2800, 4650), 0.16, 0.075, 0.002, delay, 23);
          this.rustle(rnd(5200, 6800), 0.085, 0.038, 0.001, delay, 13);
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
    if (area.kind === 'night' && !sc.zone && this.levels.ambient) this.weather(sc, dt);
    if (!this.levels.people || (area.kind !== 'night' && area.kind !== 'day')) return;
    if (!sc.zone && area.kind === 'night') this.curtain(sc);
    for (const n of area.kind === 'day' ? area.people : nightFolk(area)) this.nearby(area, n, dt);
  },
};
Soundscape.load();
