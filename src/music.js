// ================= 配樂：現場生成，不會重複 =================
// 每個場景一種和弦、速度、音色；旋律照著一小段動機變化，所以每晚都不太一樣。
const MUSIC = {
  on: true, mode: null, beat: 0, next: 0, mot: [], timer: null, gain: null,
  M: {
    night: { bpm: 66, ch: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 65]], sc: [69, 72, 74, 76, 79, 81], d: 0.42, w: 'sine', v: 0.05, pad: 0.026 },
    day: { bpm: 96, ch: [[48, 55, 64], [57, 60, 64], [53, 57, 60], [55, 59, 62]], sc: [72, 74, 76, 79, 81, 84], d: 0.55, w: 'triangle', v: 0.036, pad: 0.016, waltz: true },
    town: { bpm: 84, ch: [[53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62], [57, 60, 64, 67]], sc: [72, 74, 76, 77, 79, 81, 84], d: 0.6, w: 'triangle', v: 0.044, pad: 0.022 },
    expo: { bpm: 74, ch: [[50, 57, 60, 65], [49, 56, 59, 64], [50, 57, 60, 65], [46, 53, 57, 62]], sc: [74, 77, 79, 80, 84, 86], d: 0.34, w: 'sine', v: 0.05, pad: 0.024, tick: true },
    home: { bpm: 78, ch: [[53, 57, 60, 64], [50, 53, 57, 60], [46, 53, 58, 62], [48, 55, 58, 64]], sc: [72, 74, 77, 79, 81, 84], d: 0.46, w: 'triangle', v: 0.036, pad: 0.02, waltz: true },
    lull: { bpm: 56, ch: [[53, 60, 65], [50, 57, 65], [46, 53, 62], [48, 55, 64]], sc: [84, 86, 89, 91, 93], d: 0.32, w: 'sine', v: 0.045, pad: 0.022, waltz: true },
    mansion: { bpm: 70, ch: [[45, 52, 57, 60], [41, 53, 57, 60], [43, 50, 55, 59], [40, 52, 56, 59]], sc: [69, 72, 74, 76, 79, 81], d: 0.4, w: 'triangle', v: 0.034, pad: 0.021, waltz: true, tick: true },
    world: { bpm: 90, ch: [[48, 55, 60, 64, 71], [45, 52, 57, 64, 67], [53, 60, 65, 69, 72], [55, 62, 67, 71, 74]], sc: [76, 79, 81, 83, 86, 88], d: 0.7, w: 'sine', v: 0.045, pad: 0.026 },
    // 賣萌小劇場：演唱會、床邊、花徑、拍貼機、廟會、悲劇
    c_caught: { bpm: 58, ch: [[45, 52, 57, 60], [44, 50, 56, 59]], sc: [69, 71, 72, 75], d: 0.22, w: 'triangle', v: 0.03, pad: 0.03 },
    c_meow: { bpm: 112, ch: [[48, 55, 64, 67], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]], sc: [72, 74, 76, 79, 81, 84], d: 0.66, w: 'triangle', v: 0.04, pad: 0.02 },
    c_belly: { bpm: 70, ch: [[53, 60, 64, 69], [52, 59, 62, 67], [50, 57, 60, 65], [48, 55, 59, 64]], sc: [77, 79, 81, 84, 86], d: 0.42, w: 'sine', v: 0.05, pad: 0.03 },
    c_rub: { bpm: 104, ch: [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]], sc: [74, 76, 79, 81, 83, 86], d: 0.6, w: 'triangle', v: 0.038, pad: 0.016, waltz: true },
    c_tilt: { bpm: 120, ch: [[53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 64], [57, 60, 64, 67]], sc: [84, 86, 88, 91, 93], d: 0.62, w: 'sine', v: 0.042, pad: 0.018 },
    c_maneki: { bpm: 116, ch: [[50, 57, 62, 66], [50, 57, 62, 69], [55, 59, 62, 67], [57, 62, 64, 69]], sc: [74, 76, 78, 81, 83, 86], d: 0.72, w: 'triangle', v: 0.044, pad: 0.02 },
    c_dead: { bpm: 54, ch: [[45, 52, 57, 60], [41, 48, 53, 57], [38, 45, 50, 53], [40, 47, 52, 56]], sc: [69, 71, 72, 76, 77], d: 0.36, w: 'sine', v: 0.055, pad: 0.036 },
    c_duel: { bpm: 80, ch: [[45, 52, 57], [45, 52, 58], [43, 50, 55], [45, 52, 57, 64]], sc: [69, 70, 74, 76, 81, 82], d: 0.3, w: 'triangle', v: 0.046, pad: 0.03, tick: true },
    rush: { bpm: 132, ch: [[53, 60, 65, 69], [55, 62, 67, 71], [57, 64, 69, 72], [60, 67, 72, 76]], sc: [77, 79, 81, 84, 86, 88, 91], d: 0.9, w: 'triangle', v: 0.05, pad: 0.03 },
  },
  CUTE: { beat: 0.35, morse: 0.35, wave: 0.35, chorus: 0.3 },
  want() { const s = G.scene; if (!s) return null; if ((s.duel || s.jhDuel) && R3.on) return 'c_duel'; if (s.cute && R3.on) { const m = s.cute.phase === 'choose' ? 'caught' : s.cute.gift ? 'rub' : s.cute.move; return 'c_' + (this.M['c_' + m] ? m : 'rub'); } if (s.kind === 'town') return 'town'; if (s.kind === 'world') return 'world'; if (s.kind === 'day') return 'day'; if (s.kind === 'title') return 'night'; if (s.mn && s.mn.rush) return 'rush'; if (s.zone && s.zone.id === 'expo') return 'expo'; if (s.zone && s.zone.isHome) return s.zone.D.song ? s.zone.D.song(s.zone) : 'home'; return 'night'; },
  start() { if (this.timer) return; try { this.on = localStorage.getItem('thm-music') !== '0'; } catch (e) { } this.timer = setInterval(() => { try { this.tick(); } catch (e) { } }, 180); },
  note(m, t, d, type, v, soft) { const x = SFX.ctx, o = x.createOscillator(), g = x.createGain(), f = x.createBiquadFilter(); o.type = type; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); f.type = 'lowpass'; f.frequency.value = soft ? 900 : 2600; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (soft ? d * 0.35 : 0.012)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(f); f.connect(g); g.connect(this.gain); o.start(t); o.stop(t + d + 0.05); },
  tick() {
    const x = SFX.ctx; if (!x || x.state !== 'running' || !this.on || SFX.muted || document.hidden) { this.next = 0; return; }
    if (!this.gain) { this.gain = x.createGain(); this.gain.gain.value = 1; const d = x.createDelay(1), fb = x.createGain(), w = x.createGain(); d.delayTime.value = 0.36; fb.gain.value = 0.34; w.gain.value = 0.3; const out = Soundscape.bus('music'); this.gain.connect(out); this.gain.connect(d); d.connect(fb); fb.connect(d); d.connect(w); w.connect(out); }
    const m = this.want(); if (m !== this.mode) { this.mode = m; this.beat = 0; this.next = 0; this.mot = []; } const S = this.M[m]; if (!S) return; { const c = G.scene && G.scene.cutin, d = m[1] === '_' && c && c.kind && c.phase === 'play' ? this.CUTE[c.kind] || 1 : 1; if (d !== this.dk) { this.dk = d; this.gain.gain.setTargetAtTime(d, x.currentTime, 0.15); } } if (this.next < x.currentTime) this.next = x.currentTime + 0.08;
    const st = 60 / S.bpm / 2, bar = S.waltz ? 6 : 8;
    while (this.next < x.currentTime + 0.45) {
      const b = this.beat, i = b % bar, c = S.ch[Math.floor(b / bar) % S.ch.length], t = this.next + (i % 2 ? st * 0.12 : 0);
      if (i === 0) { c.forEach(n => this.note(n, t, st * bar * 1.15, 'sine', S.pad * 3, true)); this.note(c[0] - 12, t, st * bar * 0.8, 'triangle', S.pad * 3.2, true); if (Math.floor(b / bar) % 4 === 0 || !this.mot.length) this.mot = Array.from({ length: bar }, (_, k) => Math.random() < S.d * (k % 2 ? 0.55 : 1) ? Math.floor(Math.random() * S.sc.length) : -1); }
      if (S.waltz && (i === 2 || i === 4)) c.slice(1).forEach(n => this.note(n + 12, t, st * 0.9, 'triangle', S.v * 0.45));
      if (m === 'world' || m === 'rush') this.note(c[i % c.length] + 12, t, st * 1.6, 'sine', S.v * 0.6);
      if (S.tick && i % 2 === 0) this.note(i % 4 ? 96 : 91, t, 0.05, 'square', 0.006);
      let k = this.mot[i]; if (k >= 0) { if (Math.random() < 0.22) k = clamp(k + pick([-1, 1, 2]), 0, S.sc.length - 1); this.note(S.sc[k], t, st * (2.2 + Math.random() * 2), S.w, S.v * (i % 4 === 0 ? 1.5 : 1.15) * 1.6); }
      this.beat++; this.next += st;
    }
  },
};
MUSIC.start();
