// ================= 貓的視角：玩的時候是用貓的眼睛看世界 =================
// 貓在畫面上大小適中，人是巨人。鏡頭貼著貓、壓低一點，所以看得到的範圍會變小，用這幾件事補回來：
// 1. 鏡頭會往你走的方向多看一點，用跑的、在屋頂上會拉遠一點
// 2. 畫面外有人走動，貓的耳朵聽得到：畫面邊緣會冒出腳印（黃色＝他在找你，紅色＝他追過來了）
// 3. 巨人走到旁邊，地板會跟著「咚、咚」輕輕震一下
function catView(sc, dt) {
  const c = sc.cat, V = sc.cview || (sc.cview = { x: 0, y: 0, zoom: 1, lx: c.x, ly: c.y, sh: 0, t: 0 }); dt = clamp(dt || 0, 0, 0.1); V.t += dt; if (dt <= 0) return V;
  let vx = (c.x - V.lx) / dt, vy = (c.y - V.ly) / dt; V.lx = c.x; V.ly = c.y; const l = Math.hypot(vx, vy); if (l > 200) { vx = vy = 0; }
  const on = sc.mode === 'play' && c.moving && l > 4, run = on && c.running, k = on ? Math.min(1, l / 26) / Math.max(1, l) : 0, a = 1 - Math.exp(-dt * (on ? 1.6 : 0.8));
  let gx = vx * k * (run ? 1.0 : 0.7), gy = vy * k * (run ? 1.5 : 1.0);
  if (!on && sc.mode === 'play' && !sc.zone) { let b = null, bd = 7; for (const n of nightFolk(sc)) { const d = Math.hypot(n.x - c.x, n.y - c.y) / TS; if (d < bd && (!n.active || n.active() || n.moving)) { bd = d; b = n; } } if (b && bd > 1.2) { const q = clamp((7 - bd) / 2.5, 0, 1) * clamp((bd - 1.2) / 1.4, 0, 1) / (bd * TS); gx = (b.x - c.x) * q * 0.8; gy = (b.y - c.y) * q * 1.1; } }   // 停下來：往有人的方向看
  V.x += (gx - V.x) * a; V.y += (gy - V.y) * a; V.zoom += ((c.top ? 1.22 : run ? 1.12 : 1) - V.zoom) * (1 - Math.exp(-dt * 1.4)); V.sh *= Math.exp(-dt * 9);
  if (sc.mode === 'play' && !sc.zone) for (const n of nightFolk(sc)) {
    if (n.extra || n.robbed) continue; const s = n.stepQ || (n.stepQ = { x: n.x, y: n.y, d: 0, n: 0, t: -9 }), m = Math.hypot(n.x - s.x, n.y - s.y); s.x = n.x; s.y = n.y; if (!n.moving || m > 12) continue; s.d += m; if (s.d < 8.5) continue;
    s.d = 0; s.n++; s.t = V.t; const d = Math.hypot(n.x - c.x, n.y - c.y) / TS; if (d < 6.6 && !G.paused) SFX.at(() => {
      // 低頻落地聲搭配鞋底摩擦，手機喇叭也能聽見巡邏者從哪邊接近。
      const v = Math.min(1, (6.6 - d) / 2);
      SFX.tone(74 - (s.n % 2) * 6, 0.09, { type: 'sine', vol: 0.11 * v, to: 44 });
      SFX.noise(0.075, { freq: 1450, vol: 0.065 * v });
    }, n, 0.04); if (d < 2.6 && !Film.on) V.sh = Math.max(V.sh, 0.04 * (1 - d / 2.6));
  }
  return V;
}
// 大人的腳步讓地板輕輕震（鏡頭擺好以後再晃，不會影響跟著貓走）
function catShake(sc) { const V = sc.cview; if (!V || V.sh < 0.002 || Film.k > 0) return; const T = GL3.target; GL3.camera(T[0], T[1] + Math.sin(V.t * 46) * V.sh, T[2], GL3.dist, GL3.pitch, GL3.fov); }
// 畫面外的腳步聲
function catEars(sc, g, W, H) {
  const V = sc.cview, c = sc.cat; if (!V || sc.mode !== 'play' || sc.zone) return; const [cx, cy] = R3.at(c.x, c.y, 0.3), x0 = 62, x1 = W - 62, y0 = 138, y1 = H - 196;
  for (const n of nightFolk(sc)) {
    const s = n.stepQ, d = Math.hypot(n.x - c.x, n.y - c.y) / TS, hot = n.state === 'chase' || n.susp >= 0.98, warm = n.state === 'investigate' || n.susp > 0.35; if (!s || d > 6.6 || (V.t - s.t > 0.9 && !hot)) continue; const [sx, sy] = R3.at(n.x, n.y, 0.9); if (sx > -8 && sx < W + 8 && sy > 60 && sy < H - 150) continue;   // 最下面被按鈕蓋住，也算看不到
    const dx = sx - cx, dy = sy - cy, k = Math.min(dx > 0 ? (x1 - cx) / dx : dx < 0 ? (x0 - cx) / dx : 9, dy > 0 ? (y1 - cy) / dy : dy < 0 ? (y0 - cy) / dy : 9), x = cx + dx * k, y = cy + dy * k, near = clamp(1 - (d - 2.4) / 4.6, 0.3, 1), col = hot ? '255,106,90' : warm ? '255,210,90' : '255,244,220', z = 1.0 + near * 0.45, pu = Math.max(0, 1 - (V.t - s.t) * 3);
    g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx) - Math.PI / 2); g.scale(z, z); for (const q of [-1, 1]) { const up = (s.n % 2 ? 1 : -1) === q, al = (up ? 0.7 + 0.3 * pu : 0.55) * (0.6 + 0.4 * near); g.save(); g.translate(q * 7, up ? -4 - pu * 2 : 4); g.rotate(q * 0.12); g.fillStyle = `rgba(20,14,34,${0.8 * al})`; g.beginPath(); g.ellipse(0, -3.6, 6, 8.4, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, 8.4, 5, 5.4, 0, 0, TAU); g.fill(); g.fillStyle = `rgba(${col},${al})`; g.beginPath(); g.ellipse(0, -3.6, 4, 6.4, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, 8.4, 3.1, 3.5, 0, 0, TAU); g.fill(); g.restore(); } g.restore();
  }
}
