// ================= 真的貓叫聲 =================
// 以前的喵是合成器嗶出來的，現在全部是真貓的錄音（CC0，出處在 README 和暫停頁）。聲音資料在 catsound.js。
// 每次都換一段、音高差一點點，才不會像按鈕音效；錄音還沒準備好的時候才退回合成音。
const CATV = {
  buf: {}, got: 0, want: 0, last: {}, one: {}, lp: null, lpG: null, humV: 0, humT: -9, bump: 0,
  // 每隻貓的嗓子：[片段, 速度（越快音越高）, 音量]
  G: {
    hua: [['a1', 1, 1], ['a4', 1, 1], ['b1', 1.03, 1], ['a2', 1, 0.95], ['d1', 1.2, 0.9], ['d2', 1.24, 0.9], ['c1', 1.02, 0.85]],
    mew: [['a3', 1, 1.05], ['s1', 1, 1.1], ['s2', 1.05, 1.1], ['s3', 1.34, 0.85], ['s4', 1.36, 0.85], ['s1', 1.12, 1.05]],
    long: [['a2', 0.95, 1], ['c1', 0.98, 0.9], ['d1', 1.14, 0.95], ['d2', 1.18, 0.95]],
    trill: [['t1', 1.2, 0.95], ['t2', 1.16, 0.85], ['t3', 1.22, 0.95]],
    orange: [['o1', 1, 1], ['o2', 1.06, 0.95], ['r1', 0.84, 0.9]],
    orangeS: [['s3', 0.92, 0.9], ['s4', 0.9, 0.9], ['t2', 0.92, 0.9]],
    rival: [['r1', 0.94, 0.95], ['o2', 0.9, 0.95], ['yw', 1.06, 0.8]],
    gang: [['r1', 1.1, 0.95], ['o1', 1.12, 0.95], ['b1', 0.9, 0.95], ['d2', 0.96, 0.9], ['a4', 0.88, 0.95]],
    sad: [['a2', 0.8, 0.85], ['r1', 0.86, 0.85], ['c1', 0.84, 0.75]],
    hiss: [['hs', 1, 0.9], ['rr', 1.12, 0.8], ['hs', 1.14, 0.85]],
    growl: [['gr', 1, 0.95], ['gr', 1.12, 0.9]],
    yowl: [['yw', 1, 0.9], ['yw', 0.92, 0.9]],
  },
  load() {
    const x = SFX.ctx; if (!x || this.want) return;
    for (const id in CAT_SOUND.clips) {
      this.want++;
      try {
        const s = atob(CAT_SOUND.clips[id]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
        const ok = b => { this.buf[id] = b; this.got++; }, p = x.decodeAudioData(a.buffer, ok, () => { }); if (p && p.catch) p.catch(() => { });
      } catch (e) { }
    }
  },
  play(id, o = {}) {
    const x = SFX.ctx, b = this.buf[id]; if (!x || SFX.muted || !b) return null;
    const t = x.currentTime + (o.delay || 0), s = x.createBufferSource(), g = x.createGain(), v = (o.vol === undefined ? 1 : o.vol) * 0.74; s.buffer = b; s.playbackRate.value = o.rate || 1;
    g.gain.setValueAtTime(v, t); let out = g;
    if (o.pan && x.createStereoPanner) { const p = x.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); out = p; }
    if (o.far) { const f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.far; out.connect(f); out = f; }
    s.connect(g); SFX.route(out, t + (o.dur || b.duration / (o.rate || 1))); s.start(t); if (o.dur) { g.gain.setValueAtTime(v, t + o.dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + o.dur); s.stop(t + o.dur + 0.02); }
    return { s, g, t, end: t + b.duration / (o.rate || 1) };
  },
  // who：哪一隻貓、哪一種叫法；同一隻貓一次只會有一聲，新的一聲會把舊的收掉
  say(who, o = {}) {
    const L = this.G[who]; if (!L || !SFX.ctx || SFX.muted || !this.buf[L[0][0]]) return false;
    let i; do { i = Math.floor(Math.random() * L.length); } while (L.length > 1 && i === this.last[who]); this.last[who] = i;
    const [id, r, v] = L[i], ch = o.ch || (who === 'hua' || who === 'mew' || who === 'long' || who === 'trill' || who === 'sad' ? 'hua' : who), x = SFX.ctx, old = this.one[ch];
    if (old && !o.delay && old.end > x.currentTime) { try { old.g.gain.cancelScheduledValues(x.currentTime); old.g.gain.setTargetAtTime(0.0001, x.currentTime, 0.018); old.s.stop(x.currentTime + 0.12); } catch (e) { } }
    const n = this.play(id, Object.assign({}, o, { rate: r * (o.rate || 1) * (0.97 + Math.random() * 0.06), vol: v * (o.vol === undefined ? 1 : o.vol) })); if (n && !o.delay) this.one[ch] = n; return !!n;
  },
  // 唱歌：同一口氣很平的喵，用速度唱出音高（C5 523、E5 659、G5 784）
  sing(hz, o = {}) { const old = this.one.sing, x = SFX.ctx; if (old && x && old.end > x.currentTime) { try { old.g.gain.setTargetAtTime(0.0001, x.currentTime, 0.02); old.s.stop(x.currentTime + 0.15); } catch (e) { } } const n = this.play('sg', Object.assign({ vol: 1 }, o, { rate: hz / 646 })); if (n) this.one.sing = n; return !!n; },
  // 呼嚕：無縫循環。要一直呼叫 hum(音量) 才會繼續；停下來一下子就自己淡出
  hum(v) { this.humV = v; this.humT = performance.now(); if (v > 0 && !this.lp) this.humOn(); },
  humOn() {
    const x = SFX.ctx, b = this.buf.pu; if (!x || !b || SFX.muted || x.state !== 'running') return; const s = x.createBufferSource(), g = x.createGain(); s.buffer = b; s.loop = true; s.loopStart = 0.12; s.loopEnd = 0.12 + CAT_SOUND.loop; g.gain.value = 0.0001; s.connect(g); g.connect(SFX.master); s.start(0, 0.12 + Math.random() * CAT_SOUND.loop * 0.9); this.lp = s; this.lpG = g;
  },
  tick() {
    const x = SFX.ctx; if (!this.lp || !x) return; const on = performance.now() - this.humT < 260 && !SFX.muted && !document.hidden, v = on ? this.humV + this.bump * 0.5 : 0; this.bump = Math.max(0, this.bump - 0.09);
    this.lpG.gain.setTargetAtTime(Math.max(0.0001, v * 1.05), x.currentTime, on ? 0.09 : 0.16); this.offN = on ? 0 : (this.offN || 0) + 1; if (this.offN > 8) { try { this.lp.stop(); } catch (e) { } this.lp = this.lpG = null; this.offN = 0; }
  },
  // 呼嚕一小段（單次）
  purrOnce(vol = 0.8, dur = 1.7) { const x = SFX.ctx, b = this.buf.pu; if (!x || !b || SFX.muted) return false; const s = x.createBufferSource(), g = x.createGain(), t = x.currentTime; s.buffer = b; s.loop = true; s.loopStart = 0.12; s.loopEnd = 0.12 + CAT_SOUND.loop; s.connect(g); SFX.route(g, t + dur + 0.03); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.22); g.gain.setValueAtTime(vol, t + dur - 0.5); g.gain.linearRampToValueAtTime(0.0001, t + dur); s.start(t, 0.12 + Math.random()); s.stop(t + dur + 0.03); return true; },
  // SFX.play 的名字 → 哪一種聲音
  NAME: { meow: () => CATV.say('hua'), mew: () => CATV.say('mew'), meowL: () => CATV.say('long'), trill: () => CATV.say('trill'), purr: () => CATV.purrOnce(), meowO: () => CATV.say('orange'), mewO: () => CATV.say('orangeS'), meowR: () => CATV.say('rival'), meowG: () => CATV.say('gang'), sad: () => CATV.say('sad'), hiss: () => CATV.say('hiss'), growl: () => CATV.say('growl'), yowl: () => CATV.say('yowl') },
  // 錄音還沒解開（或手機不給解）的時候
  synth(name) {
    if (name === 'hiss') SFX.noise(0.5, { vol: 0.18, freq: 3200, ftype: 'highpass' }); else if (name === 'growl' || name === 'yowl') SFX.tone(280, 0.7, { to: 200, vol: 0.12, type: 'sawtooth', vib: 9 });
    else { const f = /O$/.test(name) ? 460 : name === 'trill' ? 780 : 640; SFX.tone(f, 0.3, { to: f * 0.82, vol: 0.16, type: 'sawtooth', vib: 7 }); }
  },
};
{
  const init0 = SFX.init, play0 = SFX.play; SFX.init = function () { init0.call(this); CATV.load(); };
  SFX.play = function (name) { const f = CATV.NAME[name]; if (!f) return play0.call(this, name); if (!this.ctx || this.muted) return; if (f()) return; if (name === 'meow' || name === 'purr') play0.call(this, name); else CATV.synth(name); };
  setInterval(() => { try { CATV.tick(); } catch (e) { } }, 90);
}
// 賣萌小遊戲裡的喵和呼嚕
CuteGame.prototype.meow = function (long, pitch) {
  this.open = 1; if (pitch) { if (!CATV.sing({ 880: 784, 660: 659, 494: 523 }[pitch] || pitch)) SFX.tone(pitch, 0.2, { to: pitch * 0.9, vol: 0.18, type: 'sawtooth', vib: 8 }); }
  else if (!CATV.say(long ? 'long' : 'mew')) { const f = 640 + this.v * 60 + Math.random() * 60; SFX.tone(f, long ? 0.5 : 0.2, { to: long ? f * 0.88 : f * 0.78, vol: 0.18, type: 'sawtooth', vib: 8 }); }
  this.notes.push({ x: this.v === 1 ? 50 : 56, y: 26, t: 0, w: long ? '喵～～' : pick(MEOW_WORDS[this.v]) });
};
CuteGame.prototype.purr = function (d = 0) { SFX.noise(0.12, { vol: 0.07, freq: 420 }); CATV.bump = 1; this.hearts.push({ x: 58 + d * 4, y: 30, t: 0, s: 0.6 + Math.random() * 0.4 }); };
