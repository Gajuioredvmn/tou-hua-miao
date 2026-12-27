// 花店和巷子共用的立體花器。葉片沿中脈摺成兩面，各自承接環境光。
const Greenery = {
  cache: new Map(),
  atlas: null,
  colors: ['#184946', '#26634b', '#378553', '#5caa59', '#83c977', '#c0dc84', '#f38f95', '#ffdfbb'],
  palette() {
    if (!this.atlas) {
      const [cv, g] = cvs(128, 16);
      this.colors.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 16, 0, 16, 16); });
      this.atlas = cv;
    }
    return this.atlas;
  },
  leaf(m, x, y, z, angle, len, width, rise, color) {
    const dx = Math.cos(angle), dz = Math.sin(angle);
    const at = (t, w, h) => [x + t * dx - w * dz, y + h, z + t * dz + w * dx];
    const a = at(0, 0, 0), mid = at(len * 0.46, 0, rise * 0.62 + width * 0.5), end = at(len, 0, rise);
    for (const side of [-1, 1]) {
      const edge = at(len * 0.46, side * width, rise * 0.52), uv = [(color + (side > 0 ? 1.5 : 0.5)) / 8, 0.5];
      const left = side > 0 ? edge : mid, right = side > 0 ? mid : edge;
      m.tri(this.palette(), a, left, right, null, uv, uv, uv);
      m.tri(this.palette(), end, right, left, null, uv, uv, uv);
    }
  },
  hedge(st) {
    // 一次建完所有草叢。底層保留會被風吹動、能讓花喵躲藏的原始草叢。
    const m = new MeshBuilder();
    for (const b of st.bushes) {
      const R = rng(Math.round(377 * b.x + 97 * b.z));
      for (let i = 0; i < 52; i++) {
        const a = i * 2.4, r = Math.sqrt(R()), x = 0.49 * Math.cos(a) * r, z = 0.37 * Math.sin(a) * r;
        const y = 0.14 + 0.45 * (1 - r * r) + 0.09 * R(), h = R() * 0.19;
        this.leaf(m, b.x + x * b.s, y * b.s, b.z - 0.13 + z, a + R() - 0.5,
          0.1 + 0.1 * R(), 0.045 + R() * 0.035, h, Math.floor(3 * y + R() * 2.5));
      }
    }
    return m.build().map(p => ({ ...p, o: { minLight: [0.22, 0.28, 0.41] } }));
  },
  vessel(style, planted) {
    const id = style + (planted ? '+' : '-');
    if (this.cache.has(id)) return this.cache.get(id);
    const zinc = style === 'zinc', shop = zinc || style === 'plastic', height = shop ? 0.53 : 0.45;
    const colors = { zinc: ['#556374','#9fb1bd','#e4ede7'], plastic: ['#82292b','#cf4c42','#ff9380'],
      clay: ['#993d2a','#d17347','#ffad71'], porcelain: ['#777088','#dfdae4','#fffdfa'] }[style];
    const [img, g] = cvs(128, 128), m = new MeshBuilder(), grad = g.createLinearGradient(0, 0, 0, 128);
    for (const [y, i] of [[0,0],[0.08,2],[0.19,1],[0.215,0],[0.3,1],[0.82,1],[1,0]]) grad.addColorStop(y, colors[i]);
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    if (zinc) {
      for (const y of [52, 98]) { g.fillStyle = colors[0]; g.fillRect(0,y,128,3); g.fillStyle = colors[2]; g.fillRect(0,y+3,128,2); }
      g.fillStyle = '#ffffff46'; g.fillRect(115, 10, 4, 109);
    }
    const rings = [[0,0.19],[0.04,0.208],[0.785,0.275],[0.79,0.313],[0.965,0.315],[1,0.302],[1,0.259],[0.85,0.253]];
    const segments = 20;
    for (let i = 0; i < segments; i++) {
      const a = i * TAU / segments, b = (i + 1) * TAU / segments;
      const point = ([y, r], t) => [r * Math.sin(t), y * height, r * Math.cos(t)];
      for (let j = 1; j < rings.length; j++) {
        const lo = rings[j-1], hi = rings[j];
        m.quad(img, point(hi,a), point(hi,b), point(lo,b), point(lo,a), null,
          [i / segments, j >= 6 ? 0.075 : 1-hi[0], (i+1) / segments, j >= 6 ? 0.21 : 1-lo[0]]);
      }
      const uv = [0.06, 0.5];
      m.tri(this.palette(), [0, height * 0.85, 0], point(rings[7],a), point(rings[7],b), [0,1,0], uv, uv, uv);
    }
    if (planted) for (let i = 0; i < 13; i++) {
      const a = i * 2.4;
      this.leaf(m, 0.08*Math.cos(a), height-0.042, 0.08*Math.sin(a), a, 0.23+0.06*Math.sin(i), 0.064, 0.16+0.09*Math.cos(i*3), 1+i%4);
    }
    const model = m.build(); this.cache.set(id, model); return model;
  },
  draw(F, x, h, z, style, planted, tint) {
    const o = { off: [x, h, z], minLight: [0.36, 0.34, 0.4], tint };
    for (const part of this.vessel(style, planted)) F.lit.push({ mesh: part.mesh, img: part.img, o, sh: true });
    shadowAt(F, x * TS, z * TS, 0.86, 0.68, 1, h);
  },
  bucket(F, dsp, t, style, n, tint) {
    const h = dsp.h || 0, y = dsp.y + 0.5, lift = h * Math.cos(R3.pitch);
    if (!GL3.q || t === 'wilt' || (t !== 'empty' && !BUNCH[t])) {
      pushSprite(F.sprites, ART.bucket(t, style, n), dsp.x, y, { lift, minLight: [0.6, 0.56, 0.52], tint });
      shadowAt(F, dsp.x, y, 0.7, 0.32, 1, h); return;
    }
    const full = t !== 'empty' && n > 0;
    this.draw(F, dsp.x / TS, h, y / TS, style, full, tint);
    if (!full) return;
    const cv = toonFrame('stems-' + t + '-' + n, 30, 40, () => drawBucketBunch(t, n));
    const a = ART.fix(toonFrameInfo(cv, false, 0.5, 1.28));
    pushSprite(F.sprites, a, dsp.x, y, { lift, minLight: [0.6, 0.56, 0.52], tint });
  },
  planter(F, p, sc, h) {
    const a = ART.pot(p, sc), z = (p.y + 0.5) / TS, cp = Math.cos(R3.pitch);
    if (!GL3.q) {
      pushSprite(F.sprites, a, p.x, p.y + 0.5, { lift: h * cp });
      shadowAt(F, p.x, p.y + 0.4, 0.7, 0.28, 1, h); return;
    }
    const white = ['orchid', 'magnolia', 'peony'].includes(p.t);
    this.draw(F, p.x / TS, h, z, white ? 'porcelain' : 'clay', p.avail);
    // 只取原插畫的花冠，開花、採走與曇花的時序仍由遊戲本身控制。
    const crop = 0.432 + a.foot;
    F.sprites.push(billboard(a.img, p.x / TS, z, a.w, a.h - crop, {
      lift: (h + 0.409) * cp, v1: 1 - crop / a.h, minLight: [0.38, 0.35, 0.42]
    }));
  },
};
