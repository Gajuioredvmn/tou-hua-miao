// ================= 立體模型：解壓縮、擺進場景 =================
const MDL = {
  geo: {}, img: {}, cache: new Map(), ok: false, off: false,
  wait: {},
  // 一開始只準備外面會用到的；屋子裡的家具等要進門的時候才解開（手機的記憶體才夠）
  load() {
    if (typeof MODEL_DATA === 'undefined') return Promise.resolve();
    const lazy = new Set(Object.values(PROP_HOME).flat()); return this.need(Object.keys(MODEL_DATA).filter(k => !lazy.has(k))).then(() => { this.ok = true; }).catch(() => { });
  },
  need(keys) { return Promise.all(keys.map(k => this.one(k))); },
  one(k) {
    if (this.geo[k]) return Promise.resolve(); if (this.wait[k]) return this.wait[k]; const d = MODEL_DATA[k]; if (!d) return Promise.resolve();
    return (this.wait[k] = new Promise(res => {
      const im = new Image(), end = () => { delete this.wait[k]; res(); };
      im.onload = () => { try { const c = makeCanvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); c.__mip = c.__mdl = true; this.img[k] = c; this.geo[k] = this.unpack(d); } catch (e) { console.error(e); } end(); };
      im.onerror = end; im.src = 'data:image/jpeg;base64,' + d.t;
    }));
  },
  // 位置、法線、貼圖座標、索引：都是「跟前一個差多少」（tools/sculpt/squeeze.py）
  unpack(d) {
    const s = atob(d.z), B = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) B[i] = s.charCodeAt(i);
    const n = d.nv, f = d.nf, D = inflateRaw(B, n * 13 + f * 2), V = new Float32Array(n * 8), g = new Float32Array(f * 8); let p = 0;
    const z16 = (at, k, wrap) => { let v = 0; for (let i = 0; i < n; i++) { const z = D[p + i] | D[p + n + i] << 8; v = (v + ((z >>> 1) ^ -(z & 1))) << 16 >> 16; V[i * 8 + at] = (wrap ? v & 65535 : v) * k; } p += n * 2; };
    for (let c = 0; c < 3; c++) z16(c, d.qp / 32767);
    for (let c = 0; c < 3; c++) { let v = 0; for (let i = 0; i < n; i++) { v = (v + D[p + i]) << 24 >> 24; V[i * 8 + 3 + c] = v / 127; } p += n; }
    for (let c = 0; c < 2; c++) z16(6 + c, d.qu / 65535, true);
    let hi = 0; for (let i = 0; i < f; i++) { const x = D[p + i] | D[p + f + i] << 8, a = (hi - x) * 8, o = i * 8; if (!x) hi++; for (let j = 0; j < 8; j++) g[o + j] = V[a + j]; }
    return g;
  },
  // 換一家：前一家的家具全部丟掉（貼圖、網格也從顯示卡拿掉）
  async only(id) {
    if(await Bundles83.need(id,PROP_HOME[id]||[])===false)return false;
    const keep = new Set(PROP_HOME[id] || []); for (const h in PROP_HOME) for (const k of PROP_HOME[h]) if (!keep.has(k) && this.geo[k]) {
      const c = this.img[k]; delete this.geo[k]; delete this.img[k]; if (GL3.texMap) { const e = GL3.texMap.get(c); if (e) { GL3.gl.deleteTexture(e); GL3.texMap.delete(c); } } c.width = c.height = 1;
      for (const [q, m] of this.cache) if (q.split('|').includes(k)) { for (const x of m.buf !== undefined ? [m] : [m.rest, ...(m.legs || [])]) if (x && x.buf && x.gen === GL3.gen) { GL3.gl.deleteBuffer(x.buf); x.buf = null; x.gen = 0; } this.cache.delete(q); }
    }
    await this.need([...keep]);
    // 換場後釋放舊包的壓縮字串，下次造訪可用瀏覽器的快取。
    if(typeof PROP_PACKS83!=='undefined'){
      for (const key of Object.values(PROP_HOME).flat()) if(!keep.has(key)) delete MODEL_DATA[key];
    }
    return true;
  },
  has(k) { return this.ok && !!this.geo[k]; },
  // 換烤漆：只動薄荷綠的地方，座墊、輪子、燈不變
  paint(k, hex) {
    const key = k + hex; if (this.img[key]) return this.img[key];
    const s = this.img[k], c = makeCanvas(s.width, s.height), g = c.getContext('2d'); g.drawImage(s, 0, 0);
    const D = g.getImageData(0, 0, c.width, c.height), a = D.data, [R, G, B] = hexRGB(hex);
    // 攤車：換棚子的紅色
    if (k === 'cart') { for (let i = 0; i < a.length; i += 4) if (a[i] > 120 && a[i + 1] < a[i] * 0.36 && a[i + 2] < a[i] * 0.4) { const v = a[i] / 215; a[i] = Math.min(255, R * v); a[i + 1] = Math.min(255, G * v); a[i + 2] = Math.min(255, B * v); } g.putImageData(D, 0, 0); c.__mip = c.__mdl = true; return (this.img[key] = c); }
    for (let i = 0; i < a.length; i += 4) { const mx = Math.max(a[i + 1], a[i + 2]); if (mx < 60 || a[i] >= mx - 8) continue; const t = Math.min(1, (mx - a[i]) / mx * 3.4), v = Math.min(1, mx / 235); a[i] = lerp(a[i], R * v, t); a[i + 1] = lerp(a[i + 1], G * v, t); a[i + 2] = lerp(a[i + 2], B * v, t); }
    g.putImageData(D, 0, 0); c.__mip = c.__mdl = true; return (this.img[key] = c);
  },
  // 同一種房子換不同的牆色（整體染一點點）
  tone(k, col) {
    if (!col) return this.img[k]; const key = k + '*' + col; if (this.img[key]) return this.img[key];
    const s = this.img[k], c = makeCanvas(s.width, s.height), g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); c.__mip = c.__mdl = true; return (this.img[key] = c);
  },
  house(mb, k, x, z, s, r, col) { const v = this.verts(k, x, 0, z, s, r), im = this.tone(k, col), a = mb.arr(im); im.__gain = 0.98; for (let i = 0; i < v.length; i++) a.push(v[i]); },
  // 寫進一組頂點：s = 高度（格），r = 轉幾度（弧度）
  verts(k, x, y, z, s = 1, r = 0) {
    const g = this.geo[k], o = new Float32Array(g.length), c = Math.cos(r), q = Math.sin(r);
    for (let i = 0; i < g.length; i += 8) {
      const a = g[i], b = g[i + 2], e = g[i + 3], f = g[i + 5];
      o[i] = x + (a * c + b * q) * s; o[i + 1] = y + g[i + 1] * s; o[i + 2] = z + (b * c - a * q) * s;
      o[i + 3] = e * c + f * q; o[i + 4] = g[i + 4]; o[i + 5] = f * c - e * q; o[i + 6] = g[i + 6]; o[i + 7] = g[i + 7];
    }
    return o;
  },
  // 不會動的：併進場景網格
  into(mb, k, x, y, z, s, r, hex) { const v = this.verts(k, x, y, z, s, r), a = mb.arr(hex ? this.paint(k, hex) : this.img[k]); for (let i = 0; i < v.length; i++) a.push(v[i]); },
  // 會動、會消失的：每張畫面各自排進去
  draw(F, k, x, y, z, s, r, o = {}) {
    if (Math.abs(z - R3.cam.z) > 15) return;
    const key = k + '|' + s + '|' + r; let m = this.cache.get(key); if (!m) { m = GL3.mesh(this.verts(k, 0, 0, 0, s, r)); this.cache.set(key, m); }
    F.lit.push({ mesh: m, img: o.hex ? this.paint(k, o.hex) : this.img[k], sh: true, o: { off: [x, y, z], tint: o.tint, alpha: o.alpha, minLight: o.minLight, blend: o.alpha !== undefined && o.alpha < 1 ? 'alpha' : undefined } });
  },
};
function hexRGB(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
const SCOOTER_PAINT = ['#ff5a64', '#5a96ff', null];
function scooterHex(o) { return SCOOTER_PAINT[(o.x + o.y) % 3]; }
// 花店的立牌：木框黑板，粉筆字
function paintChalk() {
  const [c, g] = cvs(256, 340); g.lineCap = g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#fff6ea'; g.font = `52px ${BOLD_FONT}`; g.fillText('今日鮮花', 128, 62);
  g.strokeStyle = '#ffd98a'; g.lineWidth = 4; g.beginPath(); g.moveTo(38, 102); g.quadraticCurveTo(128, 114, 218, 100); g.stroke();
  g.strokeStyle = '#8fd49a'; g.lineWidth = 8; g.beginPath(); g.moveTo(128, 300); g.lineTo(128, 210); g.moveTo(128, 278); g.quadraticCurveTo(78, 266, 70, 220); g.moveTo(128, 286); g.quadraticCurveTo(180, 272, 188, 226); g.stroke();
  g.fillStyle = '#ff9fc0'; g.beginPath(); g.moveTo(92, 140); g.quadraticCurveTo(84, 212, 128, 214); g.quadraticCurveTo(172, 212, 164, 140); g.lineTo(146, 168); g.lineTo(128, 134); g.lineTo(110, 168); g.closePath(); g.fill();
  c.__mip = true; return c;
}
function addStandSign(m, x, z, s) {
  MDL.into(m, 'sign', x, 0, z, s, 0); const t = TEX.chalk || (TEX.chalk = paintChalk()), w = 0.235 * s, a = [0.86 * s, z + 0.075 * s], b = [0.22 * s, z + 0.263 * s];
  m.quad(t, [x - w, a[0], a[1]], [x + w, a[0], a[1]], [x + w, b[0], b[1]], [x - w, b[0], b[1]], [0, 0.28, 0.96]);
}
