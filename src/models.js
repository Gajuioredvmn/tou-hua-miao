// ================= 立體模型：解壓縮、擺進場景 =================
const MDL = {
  geo: {}, img: {}, cache: new Map(), ok: false, off: false,
  load() {
    if (typeof MODEL_DATA === 'undefined') return Promise.resolve();
    const bin = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
    return Promise.all(Object.keys(MODEL_DATA).map(k => new Promise(res => {
      const d = MODEL_DATA[k], im = new Image();
      im.onload = () => {
        const c = makeCanvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); c.__mip = c.__mdl = true; this.img[k] = c;
        const p = new Int16Array(bin(d.p)), n = new Int8Array(bin(d.n)), u = new Uint16Array(bin(d.u)), ix = new Uint16Array(bin(d.i));
        const g = new Float32Array(ix.length * 8);
        for (let i = 0; i < ix.length; i++) { const v = ix[i], o = i * 8; for (let j = 0; j < 3; j++) { g[o + j] = p[v * 3 + j] / 32767; g[o + 3 + j] = n[v * 3 + j] / 127; } g[o + 6] = u[v * 2] / 65535; g[o + 7] = u[v * 2 + 1] / 65535; }
        this.geo[k] = g; d.p = d.n = d.u = d.i = d.t = null; res();
      };
      im.onerror = () => res(); im.src = 'data:image/jpeg;base64,' + d.t;
    }))).then(() => { this.ok = true; }).catch(() => { });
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
