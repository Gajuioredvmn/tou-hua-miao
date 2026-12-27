// 音量分軌。音效與配樂仍共用 SFX.master，場景切換時沿用已建立的節點。
const Soundscape = {
  levels: { music: 1, ambient: 1, people: 1 },
  tracks: {}, walkers: new WeakMap(), skies: new WeakMap(),
  load() {
    try {
      const saved = JSON.parse(localStorage.getItem('thm-levels'));
      for (const k of Object.keys(this.levels)) if (saved && Number.isFinite(saved[k])) this.levels[k] = clamp(saved[k], 0, 1);
    } catch (_) { /* 儲存空間受限時只保留本次設定 */ }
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
      s = { x: n.x, y: n.y, stride: 0, breath: 0, keys: 0 };
      this.walkers.set(n, s);
    }
    const moved = Math.hypot(n.x - s.x, n.y - s.y);
    const closing = (n.x - s.x) * (area.cat.x - s.x) + (n.y - s.y) * (area.cat.y - s.y) > 0;
    s.x = n.x; s.y = n.y; s.breath -= dt; s.keys -= dt;
    if (!n.moving || moved > TS || d >= 6.6) { s.stride = 0; return; }
    const day = area.kind === 'day';
    s.stride += moved;
    if (s.stride >= 8.5) {
      s.stride %= 8.5;
      this.step(area, n, Math.min(1, (6.6 - d) / 2) * (day ? 0.48 : 1));
    }
    if (day || !closing) return;
    // 先聽見鑰匙碰撞，再聽到近處的吸氣、吐氣。追逐時呼吸加快。
    if (d < 4.8 && s.keys <= 0) {
      s.keys = rnd(3.5, 5.5);
      SFX.at(() => {
        for (const delay of [0, 0.045, 0.105]) {
          this.rustle(rnd(2800, 4650), 0.16, 0.075, 0.002, delay, 23);
          this.rustle(rnd(5200, 6800), 0.085, 0.038, 0.001, delay, 13);
        }
      }, n, 0.87, false, 'people');
    }
    if (d < 3.25 && s.breath <= 0) {
      const pace = n.state === 'chase' ? 0.69 : 1;
      s.breath = rnd(1.9, 2.5) * pace;
      SFX.at(() => {
        this.rustle(1470, 0.046, 0.39 * pace, 0.16 * pace, 0, 1.6);
        this.rustle(730, 0.087, 0.6 * pace, 0.19 * pace, 0.46 * pace, 1.45);
      }, n, 1.62, false, 'people');
    }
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
    for (const n of area.kind === 'day' ? area.people : nightFolk(area)) this.nearby(area, n, dt);
  },
};
Soundscape.load();
