// ================= 3D 畫面的共用工具：相機、光、畫面組裝、疊在上面的 2D 圖層 =================
const R3 = {
  on: false, ov: null, ovCv: null, stages: {}, last: 0, dt: 0.016,
  cam: { x: 7.5, z: 10, zoom: 1, tzoom: 1, ready: false },
  pitch: 0.64, fov: 0.62,
  init(glCanvas, ovCanvas) {
    this.ovCv = ovCanvas;
    if (!/[?&]gl=0/.test(location.search) && GL3.init(glCanvas)) {
      this.on = true;
      Air84.install();
      this.device83=this.profile83(navigator.deviceMemory,navigator.hardwareConcurrency,GL3.gl2,GL3.maxTex);
      if(this.qMode==='auto')this.tune83(this.device83.level);
      PPU = GL3.maxTex >= 4096 && this.device83.level<2 ? 64 : 40;
      // 長時間離開分頁時釋放最大的畫面緩衝。回來的第一格才依當時解析度重建。
      document.addEventListener('visibilitychange',()=>{
        this.last=0; this.skipSample82=true; this.redraw86=true;
        clearTimeout(this.idle83);
        if(document.hidden)this.idle83=setTimeout(()=>{
          if(document.hidden && GL3.ok){GL3.releasePost();GL3.releaseShadow83();}
        },45000);
      });
      this.waitFonts();
    } else {
      glCanvas.hidden = true;
    }
    return this.on;
  },
  lost86() {
    // 保留原有的暫停選單。只阻斷輸入和主迴圈，恢復後同一個場景繼續。
    if (this.cover86) return;
    Input.release(); Input.gameKeys.clear(); Input.stick=null; Input.showStick(false);
    const el=this.cover86=document.createElement('div');
    SFX.tickSpace();
    this.inert86=$('app').inert;
    $('app').inert=true;
    el.className='recover86';el.setAttribute('role','status');
    el.textContent='正在恢復畫面，遊戲已暫停…';
    document.body.append(el);
    this.wait86=setTimeout(()=>this.restore86(false),15000);
  },
  restore86(ok) {
    clearTimeout(this.wait86);
    if (!ok) {
      if (this.cover86) this.cover86.textContent='畫面尚未恢復，遊戲已暫停。若持續無法顯示，請重新整理並從最近的存檔繼續。';
      return;
    }
    this.last=0; this.skipSample82=true; this.redraw86=true;
    this.qN=this.qA=this.qRaf86=0;
    if (this.cover86) {
      $('app').inert=!!this.inert86;
      this.cover86.remove();this.cover86=null;
    }
  },
  resize(W, H, dpr) {
    if (!this.on) return;
    this.redraw86=true;
    GL3.resize(W, H, dpr);
    this.dpr = Math.min(dpr || 1, this.qMode === 'eco' ? 1.25 : this.qMode === 'low' ? 2 : this.ovMax || 3);   // 疊在上面的 2D 圖層跟手機螢幕一樣細（以前最多 2.5 倍，貓會糊）
    if(this.qMode==='auto' && this.qLow>=2)this.dpr=Math.min(this.dpr,1.5);
    const w=Math.round(W*this.dpr), h=Math.round(H*this.dpr);
    if(this.ovCv.width!==w)this.ovCv.width=w;
    if(this.ovCv.height!==h)this.ovCv.height=h;
    this.ovCv.style.width = W + 'px'; this.ovCv.style.height = H + 'px';
    this.ov = this.ovCv.getContext('2d');
    this.W = W; this.H = H;
  },
  fontsOk: false,
  waitFonts() {
    const done = () => { const go = () => { this.fontsOk = true; }; MDL.load().then(go, go); setTimeout(go, 6000); };
    try {
      if (!document.fonts || !document.fonts.load) { done(); return; }
      Promise.race([document.fonts.load('20px Huninn'), new Promise(r => setTimeout(r, 2500))]).then(done, done);
    } catch (e) { done(); }
  },
  stage(kind) {
    if (!this.stages[kind]) {
      if (!this.fontsOk) return null;
      this.stages[kind] = kind === 'night' ? buildNightStage(G.maps.night) : buildShopStage(G.maps.shop);
    }
    return this.stages[kind];
  },
  blank() {
    const gl = GL3.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, GL3.cv.width, GL3.cv.height);
    gl.clearColor(0.07, 0.08, 0.16, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  },
  // ---- 相機 ----
  // view: {w: 直式螢幕看得到的寬（格）, zmin, zmax}
  camDist(view) {
    const a = GL3.cssW / GL3.cssH;
    return (view.w / 2) / (Math.tan((view.fov || this.fov) / 2) * Math.min(a, 1)) * this.cam.zoom * ((view.fov === 0.755 || view.fov === 0.73) ? Prefs81.distance : 1);
  },
  follow(tx, tz, dt, snap, view, map) {
    const c = this.cam;
    c.zoom += (c.tzoom - c.zoom) * Math.min(1, dt * 5);
    const d = this.camDist(view);
    const hw = d * Math.tan((view.fov || this.fov) / 2) * (GL3.cssW / GL3.cssH);
    const W = map.w;
    let x = W <= hw * 2 + 0.4 ? W / 2 : clamp(tx, Math.max(hw - 0.2, view.xmin !== undefined ? Math.min(view.xmin, W / 2) : -1e9), Math.min(W - hw + 0.2, view.xmax !== undefined ? Math.max(view.xmax, W / 2) : 1e9));
    if (view.mx) x = clamp(tx, Math.min(W / 2, hw - view.mx), Math.max(W / 2, W - hw + view.mx));   // 露天的大場景：左右還有東西可以看
    let z = clamp(tz, view.zmin, view.zmax);
    const ty = view.ty || 0; if (snap || !c.ready) { c.x = x; c.z = z; c.ty = ty; c.ready = true; }
    else { const k = Math.min(1, dt * 6); c.x += (x - c.x) * k; c.z += (z - c.z) * k; c.ty = (c.ty || 0) + (ty - (c.ty || 0)) * k; }   // ty：貓爬到高處，鏡頭整個跟著升高
    GL3.camera(c.x, c.ty, c.z, d, this.pitch, view.fov || this.fov);
    if (GL3.photo82) Photo82.camera();
    this.ppu = GL3.cssW / (hw * 2);
  },
  // 世界像素座標 + 看起來的高度（格）→ 螢幕
  at(xpx, ypx, h = 0) { return GL3.project(xpx / TS, h / Math.cos(this.pitch), ypx / TS); },
  visible(xpx, ypx, m = 40) { const [sx, sy] = this.at(xpx, ypx, 0); return sx > -m && sy > -m && sx < this.W + m && sy < this.H + m; },
  // 挑離鏡頭最近的幾盞燈
  pickLights(list, n) {
    const cx = this.cam.x, cz = this.cam.z + 1;
    return list.map(l => ({ l, d: Math.hypot(l.x - cx, (l.z - cz) * 0.8) - (l.pri || 0) })).sort((a, b) => a.d - b.d).slice(0, n).map(e => e.l);
  },
  // ---- 一個 frame ----
  newFrame(overlay=false) {
    PREWARM.run();
    const now = performance.now();
    Air84.frame(now);
    this.dt = this.last ? clamp((now - this.last) / 1000,0,.1) : .016;
    this.last = now;
    // 在建立本幀的物件與光源前決定畫質，避免半格使用舊設定，或重設剛畫好的 2D 畫布。
    if (!overlay && !G.scene?.zone?.shot) this.autoQ();
    return { sprites: [], bushes: [], over: [], decal: [], flat: [], decalAdd: [], decalCone: [], decalGlow: [], glow: [], soft: [], sil: [], lit: [], blend: [] };
  },
  // 哪些房子擋住主角：變半透明（自己腳下踩著的那棟不要變透明，不然會像走在空中）
  updateFades(st, fx, fz, fy = 0.5, top = false) {
    const o = [fx, fy, fz], c = GL3.camPos, d = [c[0] - o[0], c[1] - o[1], c[2] - o[2]];
    const k = Math.min(1, this.dt * 7);
    for (const b of st.blocks) {
      const q = b.box, on = top && fx > q[0] && fx < q[3] && fz > q[2] - 0.2 && fz < q[5], hit = !b.noFade && !on && rayHitsBox(o, d, q);
      // 耳朵和肩膀會先經過屋角。預先淡化擦過鏡頭的邊緣，離開時慢慢恢復。
      const edge=!hit&&!b.noFade&&!on&&rayHitsBox(o,d,[q[0]-.32,q[1]-.29,q[2]-.22,q[3]+.32,q[4]+.29,q[5]+.22]);
      const target=hit?.19:edge?.56:1;
      b.fade += (target-b.fade)*Math.min(1,k*(target<b.fade?1.83:.92));
    }
  },
  render(st, F, env, post) {
    const gl = GL3;
    Atmosphere86.frame(G.scene,st,F,env);
    if (gl.q && st.kind === 'night' && st.bushes && st.bushes.length) {
      if (!st.hedge) st.hedge = Greenery.hedge(st);
      F.lit.push(...st.hedge);
    }
    // 跟著遊戲時間走，暫停或切回分頁不會把雲影和霧突然搬到別處。
    env.time = env.time85 ?? G.scene?.zone?.t ?? G.scene?.t ?? G.scene?.cat?.t ?? 0;
    if (!gl.q && env.shadow && st.shadowCenter86) {
      // 小地圖的固定建物只投影一次。可移動鏡頭的街道與室內沿用當前視角。
      gl.shadowPass(env,st.statics,[],st);
    } else if (gl.sceneLight86 && env.shadow) {
      const ms = [];
      for (const b of st.blocks) ms.push(...b.meshes);
      ms.push(...st.statics,...F.lit.filter(m=>(m.sh || (!gl.frugal83 && m.o?.hedge)) && !(m.o?.alpha < .5)));
      const actors=gl.q ? F.sprites.concat(F.bushes).filter(s=>!s.noShadow && !s.unlit && !(s.alpha < .5)) : [];
      gl.shadowPass(env,ms,actors);
    } else gl.torchOn = gl.shOn = false;
    gl.begin(env, post);
    if (st.sky) for (const p of st.sky) gl.drawMesh(p.mesh, p.img, { unlit: 1, alphaTest: 0 });
    for (const p of st.ground) if (p.al === undefined) gl.drawMesh(p.mesh, p.img, { alphaTest: 0 }); else if (p.al > 0.01) gl.drawMesh(p.mesh, p.img, { alphaTest: 0, blend: 'alpha', alpha: p.al });   // al：慢慢變出來的地面（四季）
    for (const b of st.blocks) if (b.fade > 0.97) for (const p of b.meshes) gl.drawMesh(p.mesh, p.img, { alphaTest: 0.5 });
    for (const p of st.statics) gl.drawMesh(p.mesh, p.img, { alphaTest: 0.5 });
    if (F.lit.length) for (const m of F.lit) gl.drawMesh(m.mesh, m.img, m.o || {});
    gl.drawSprites(F.sprites);
    gl.drawSilhouettes(F.sil, [1, 0.95, 0.85, 0.42]);
    gl.drawSprites(F.bushes, { sway: 0.035 });
    Atmosphere86.draw(gl,F);
    gl.drawColor(F.decal, TEX.shadow, 'alpha', { offset: true });
    if(F.shadow85) gl.drawColor(F.shadow85,F.player.img,'alpha',{offset:true});
    if (F.flat.length) gl.drawColor(F.flat, null, 'alpha', { offset: true });
    if (F.decalCone.length) gl.drawColor(F.decalCone, TEX.cone, 'add', { offset: true });
    if (F.decalAdd.length) gl.drawColor(F.decalAdd, null, 'add', { offset: true });
    if (F.decalGlow.length) gl.drawColor(F.decalGlow, TEX.glow, 'add', { offset: true });
    if (F.soft.length) gl.drawColor(F.soft, TEX.glow, 'alpha');
    gl.drawSprites(F.over);
    // 半透明：溫室玻璃、被擋住而變淡的房子（遠的先畫）
    if (st.glassMeshes && F.paneAlpha86!==0) for (const p of st.glassMeshes) gl.drawMesh(p.mesh, p.img, { alpha:F.paneAlpha86, pane84:gl.sceneLight86 && st.kind==='shop'?1:0, blend: 'alpha', alphaTest: 0 });
    const faded = st.blocks.filter(b => b.fade <= 0.97).sort((a, b) => a.box[2] - b.box[2]);
    for (const b of faded) for (const p of b.meshes) gl.drawMesh(p.mesh, p.img, { blend: 'alpha', alphaTest: 0.02, alpha: b.fade });
    if (F.blend.length) for (const m of F.blend) { if (m.pre) { gl.depthOnly(m.mesh, m.img, m.o); if (m.rim) gl.rimOnly(m.mesh, m.img, m.o, m.rim); } gl.drawMesh(m.mesh, m.img, Object.assign({ blend: 'alpha', alphaTest: 0 }, m.o || {})); }
    if (F.after && F.after.length) { gl.gl.disable(gl.gl.DEPTH_TEST); gl.drawSprites(F.after, { blend: 'alpha', alphaTest: 0.1 }); gl.gl.enable(gl.gl.DEPTH_TEST); }   // 躲在變淡的家具後面的貓：再描一次，才看得清楚
    if (F.beams && F.beams.length) gl.drawColor(F.beams, null, 'add');
    if (F.glow.length) gl.drawColor(F.glow, TEX.glow, 'add', { depthTest: true });
    gl.postFx(post, F.focus);
  },
  // 自動畫質先評估載入成本，再依實際幀時間分階段調整。手動設定不受取樣影響。
  qMode:'auto', qA:0, qN:0, qLow:0, stable83:0, qRaf86:0,
  profile83(memory,threads,webgl2,maxTexture) {
    // 瀏覽器可能省略或取整裝置規格，未知的數值不視為弱機。
    const tight=memory>0 && memory<=2, few=threads>0 && threads<=2;
    const level=tight || maxTexture<=2048 || few && !webgl2 ? 2 :
      !webgl2 || few || memory>0 && memory<=4 && threads>0 && threads<=4 ? 1 : 0;
    return {level,webgl2,maxTexture};
  },
  tune83(level,deferSize=false) {
    const m=this.qMode;
    this.qLow=level;this.qN=this.qA=this.qRaf86=this.stable83=0;
    GL3.q=m==='eco'||m==='low'||level>=2 ? 0 : 1;
    GL3.qPr=m==='eco'?0.63:m==='low'?0.7:m==='balanced'?0.83:[1,0.86,0.77,0.62][level];
    if(GL3.ok) {
      GL3.releaseShadow83();
      GL3.releasePost();
    }
    if (this.W && deferSize) this.resizePending86=true;
    else if(this.W)this.resize(this.W,this.H,window.devicePixelRatio||1);
  },
  setQ(m,deferSize=false) {
    this.qMode=m;
    Air84.syncPressure?.();
    this.tune83(m==='auto'?this.device83?.level||0:0,deferSize);
    try {localStorage.setItem('thm-q',m);} catch(e) {}
  },
  autoQ() {
    // 暫停選單、拍照或分頁切換會刻意降幀，不列入效能取樣。
    if(G.paused || document.hidden || GL3.photo82){this.skipSample82=true;return;}
    if(this.skipSample82){this.skipSample82=false;return;}
    if(this.qMode!=='auto'||!(this.dt>0))return;
    const guard=Air84.guard84();
    if(guard>this.qLow){this.tune83(guard);return;}
    // 手機自動限在 30 FPS 時，正常的 33 毫秒並不代表卡頓。
    // 以實際收到的畫面更新次數判定是否有餘裕回升，繪圖真的落後才繼續降級。
    const capped=this.cap86===30;
    this.qA+=Math.min(this.dt,.10);this.qN++;
    this.qRaf86+=capped ? Math.max(1,this.rafCount86||1) : 1;
    if(this.qA<2.4 || this.qN<30)return;
    const mean=this.qA/this.qN, cadence=this.qA/this.qRaf86;
    this.qA=this.qN=this.qRaf86=0;
    if(mean>(capped ? .041 : .032) && this.qLow<3){this.tune83(this.qLow+1);return;}
    this.stable83=cadence<.019 && mean<.036 ? this.stable83+1 : 0;
    const floor=Math.max(guard,this.device83?.level===2?1:0);
    if(this.stable83>=5 && this.qLow>floor)this.tune83(this.qLow-1);
  },
  // ---- 疊在 3D 上面的 2D 圖層（CSS 像素）----
  ovBegin() {
    const g = this.ov; if (!g) return null;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.ovCv.width, this.ovCv.height);
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.lineJoin = 'round'; g.lineCap = 'round';
    return g;
  },
};

// 亮燈的窗戶：每扇窗的網格只建一次，畫的時候換貼圖
function winQuad(w, img, o) {
  if (!w.mesh) { const m = new MeshBuilder(); m.quad(GL3.white, [w.x0, w.y1, w.z], [w.x1, w.y1, w.z], [w.x1, w.y0, w.z], [w.x0, w.y0, w.z], [0, 0, 1]); w.mesh = m.build()[0].mesh; }
  return { mesh: w.mesh, img, o };
}
// 慢慢把常用的圖先畫好（每格最多用 4ms），避免第一次出現時卡一下
const PREWARM = { q: [], add(fns) { this.q.push(...fns); }, run() { const t0 = performance.now(); while (this.q.length && performance.now() - t0 < 4) { try { this.q.shift()(); } catch (e) { } } } };

// 地上的扇形（視線光錐）：pts 是世界像素座標的多邊形，第一點是眼睛
function coneVerts(out, pts, col, edgeCol) {
  const ex = pts[0][0] / TS, ez = pts[0][1] / TS;
  const [r, g, b, a] = col;
  for (let i = 1; i < pts.length - 1; i++) {
    const x1 = pts[i][0] / TS, z1 = pts[i][1] / TS, x2 = pts[i + 1][0] / TS, z2 = pts[i + 1][1] / TS;
    const d1 = Math.hypot(x1 - ex, z1 - ez), d2 = Math.hypot(x2 - ex, z2 - ez);
    out.push(ex, 0.02, ez, r, g, b, a, 0.5, 0, x1, 0.02, z1, r, g, b, a * 0.35, 0, 1, x2, 0.02, z2, r, g, b, a * 0.35, 1, 1);
  }
  if (edgeCol) {
    // 外緣亮線
    const [er, eg, eb, ea] = edgeCol, w = 0.05;
    for (let i = 1; i < pts.length - 1; i++) {
      const x1 = pts[i][0] / TS, z1 = pts[i][1] / TS, x2 = pts[i + 1][0] / TS, z2 = pts[i + 1][1] / TS;
      const k1 = 1 - w / Math.max(0.1, Math.hypot(x1 - ex, z1 - ez)), k2 = 1 - w / Math.max(0.1, Math.hypot(x2 - ex, z2 - ez));
      const ix1 = ex + (x1 - ex) * k1, iz1 = ez + (z1 - ez) * k1, ix2 = ex + (x2 - ex) * k2, iz2 = ez + (z2 - ez) * k2;
      out.push(x1, 0.022, z1, er, eg, eb, ea, 0, 0, x2, 0.022, z2, er, eg, eb, ea, 0, 0, ix2, 0.022, iz2, er, eg, eb, 0, 0, 0);
      out.push(x1, 0.022, z1, er, eg, eb, ea, 0, 0, ix2, 0.022, iz2, er, eg, eb, 0, 0, 0, ix1, 0.022, iz1, er, eg, eb, 0, 0, 0);
    }
  }
}
// 地上的圓環（聲波）
function ringVerts(out, x, z, r, w, col) {
  const n = 40, [cr, cg, cb, ca] = col;
  for (let i = 0; i < n; i++) {
    const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
    const o0 = [x + Math.cos(a0) * r, z + Math.sin(a0) * r], o1 = [x + Math.cos(a1) * r, z + Math.sin(a1) * r];
    const i0 = [x + Math.cos(a0) * (r - w), z + Math.sin(a0) * (r - w)], i1 = [x + Math.cos(a1) * (r - w), z + Math.sin(a1) * (r - w)];
    out.push(o0[0], 0.03, o0[1], cr, cg, cb, ca, 0, 0, o1[0], 0.03, o1[1], cr, cg, cb, ca, 0, 0, i1[0], 0.03, i1[1], cr, cg, cb, 0, 0, 0);
    out.push(o0[0], 0.03, o0[1], cr, cg, cb, ca, 0, 0, i1[0], 0.03, i1[1], cr, cg, cb, 0, 0, 0, i0[0], 0.03, i0[1], cr, cg, cb, 0, 0, 0);
  }
}
// 影子
function shadowAt(F, xpx, ypx, w = 0.8, d = 0.34, a = 1, y0 = 0) { groundQuad(F.decal, xpx / TS, ypx / TS, w, d, 0, [1, 1, 1, a], 0.012 + y0); }
