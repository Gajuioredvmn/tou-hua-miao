// 花店和巷子的前景、光線與街景。只讀場景資料，不影響碰撞、敵人視野或存檔。
const Scenery82 = {
  // 射線先測共用網格的局部包圍盒。確實擋住貓的物件才移去透明批次，
  // 著色器再依相機射線與貓的距離，保留前景周圍的輪廓。
  // 同材質的圍牆、花架常合併成橫跨整條街的網格。先用局部包圍盒排除空隙，
  // 比對時涵蓋著色器的最外圈淡化半徑，避免換批次時出現突然消失的物件。
  nearSight86(m,o,d,r) {
    if (m.n<180) return true;
    if (!m.sight86) {
      const groups=new Map(), v=m.data;
      for (let i=0;i<v.length;i+=24) {
        // 每個三角形依中心分到 1.5 格的區塊，包圍盒包含完整三角形。
        const x=Math.floor((v[i]+v[i+8]+v[i+16])/4.5);
        const z=Math.floor((v[i+2]+v[i+10]+v[i+18])/4.5);
        const key=x+','+z;
        let b=groups.get(key);
        if (!b) {
          b=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
          groups.set(key,b);
        }
        for(let j=i;j<i+24;j+=8) for(let a=0;a<3;a++) {
          b[a]=Math.min(b[a],v[j+a]);b[a+3]=Math.max(b[a+3],v[j+a]);
        }
      }
      m.sight86=Array.from(groups.values());
    }
    const pad=r*1.9+.01;
    return m.sight86.some(b=>rayHitsBox(o,d,[b[0]-pad,b[1]-pad,b[2]-pad,b[3]+pad,b[4]+pad,b[5]+pad]));
  },
  clearSight(sc,st,F,env,c=sc.cat) {
    if (!F.player || c.und || sc.mode === 'raid' || Film.k > 0.4) return;
    const o = [c.x/TS, (c.h || 0)+0.32+(c.hop || 0)/TS, c.y/TS+0.045];
    const d = GL3.camPos.map((v,i) => v-o[i]);
    const tall = c.jump ? .13 : c.carry?.length ? .067 : 0;
    const target = (c.running ? .78 : .66)+tall;
    sc.reveal86 = lerp(sc.reveal86||target,target,1-Math.exp(-R3.dt*10));
    env.reveal = [...o, sc.reveal86];
    const kept=[], faded=[];
    for (const part of F.lit) {
      const opts=part.o || {}, m=part.mesh;
      if (!m || opts.alphaTest===0 || opts.unlit || opts.blend) {kept.push(part);continue;}
      const b=GL3.bounds82(m), off=opts.off || ZERO3;
      const maxY=b[4]+off[1], z=off[2]+b[5];
      if (maxY<0.11 || (!GL3.photo82 && z<o[2]-0.12)) {kept.push(part);continue;}
      const hit = rayHitsBox([o[0]-off[0],o[1]-off[1],o[2]-off[2]],d,
        [b[0]-0.37,b[1]-0.38,b[2]-0.24,b[3]+0.37,b[4]+0.38,b[5]+0.24]);
      if (hit || opts.front) faded.push({...part,pre:!opts.front,o:{...opts, reveal:true,alphaTest:0.02}});
      else kept.push(part);
    }
    // 柵欄、水塔和櫃檯是固定物件，仍保留在投影清單，只將被擋住的批次改為最後繪製。
    for(const part of st.statics) {
      const b=GL3.bounds82(part.mesh);
      if(b[4]<o[1]-0.35 || !rayHitsBox(o,d,[b[0]-0.3,b[1]-0.35,b[2]-0.2,b[3]+0.3,b[4]+0.35,b[5]+0.2]))continue;
      if (!this.nearSight86(part.mesh,o,d,sc.reveal86)) continue;
      (env.late82 ||= new Set()).add(part.mesh);
      faded.push({...part,pre:true,o:{reveal:true,alphaTest:0.02}});
    }
    if (faded.length) {
      F.lit = kept;
      // 先畫盆栽與家具，再畫玻璃上的倒影。
      F.blend.unshift(...faded);
    }
    // 淡出後仍看得到緊貼在花喵背後的牆。環繞相機轉到兩側也套用。
    for (const b of st.blocks) {
      if (b.noFade && !GL3.photo82) continue;
      const q=b.box;
      if (q[4]<o[1]-0.32 || (c.top && o[0]>q[0] && o[0]<q[3] && o[2]>q[2] && o[2]<q[5])) continue;
      if (rayHitsBox(o,d,[q[0]-0.23,q[1]-0.24,q[2],q[3]+0.23,q[4]+0.28,q[5]])) b.fade=Math.min(b.fade,0.74);
    }
  },
  shop(sc,st,F,env,eve) {
    Air83.prepare(sc,st,F,env);
    this.clearSight(sc,st,F,env);
    // 顧店到打烊，餘暉從櫥窗移入。有揭曉動畫時也沿用當時的天色。
    const target=eve?1:0;
    sc.golden82=lerp(sc.golden82 ?? target,target,1-Math.exp(-R3.dt*1.25));
    const k=sc.golden82;
    env.sunCol=env.sunCol.map((v,i)=>v+[0.31,0.11,0.035][i]*k);
    env.amb=env.amb.map((v,i)=>v+[0.065,0.008,-0.038][i]*k);
    env.sunDir=[0.45-k*1.12,0.77-k*0.44,0.56];
    env.windowLight=0.42-1.03*k;
    if (GL3.sceneLight86) this.street(sc,F,st,k);
  },
  night(sc,st,F,env) {
    Air83.prepare(sc,st,F,env);
    this.clearSight(sc,st,F,env);
    const wet=sc.event==='rain', clock=clamp((sc.time-NIGHT_START)/Math.max(1,sc.end-NIGHT_START),0,1);
    const dusk=1-smooth(clamp(clock*5.5,0,1)), dawn=smooth(clamp((clock-0.78)/0.22,0,1));
    const light=wet?0.36:sc.event==='outage'?0.38:1;
    // 月亮沿著巷口移動。最後一段漸入清晨靛藍和桃色，仍保留夜間的明暗差。
    env.sunDir=[0.67-1.15*clock,0.5+0.32*Math.sin(clock*Math.PI),0.37];
    const hue = (base,warm,cool) => base.map((v,i)=>v+light*(dusk*warm[i]+dawn*cool[i]));
    env.sky=hue(env.sky,[0.08,0.018,0.008],[0.18,0.15,0.16]);
    env.amb=hue(env.amb,[0.034,0.006,0.01],[0.14,0.109,0.11]);
    env.sunCol=hue(env.sunCol,[0.14,0.025,-0.04],[0.37,0.16,0.055]);
    env.clear=hue(env.clear,[0.19,0.05,0.03],[0.52,0.34,0.32]);
    env.horizon=[dusk*light,dawn*light];
    if (wet) this.rain(sc,F,st);
    if (!GL3.q) return;
    this.neighbors(sc,F,st,dawn);
  },
  // 足跡方向切成八格，緩存貼圖與網格。一段步伐只留一枚爪印，跳躍與傳送不連線。
  paw() {
    const [img,g]=cvs(64,64);
    img.__mip=true;
    const pad=(x,y,w,h,r)=>{
      g.beginPath();g.ellipse(x,y,w,h,r,0,TAU);
      g.fillStyle='#263752';g.fill();g.lineWidth=4;g.strokeStyle='#99b2cf';g.stroke();
    };
    pad(32,43,17,12,0);
    for(const sign of [-1,1]) {
      pad(32+sign*7,13,5,9,0.13*sign);
      pad(32+sign*21,24,5,8,0.46*sign);
    }
    return Array.from({length:8},(_,i)=>{
      const a=i*TAU/8, d=0.099, m=new MeshBuilder();
      const p=(x,z)=>[d*(x*Math.cos(a)-z*Math.sin(a)),0,d*(x*Math.sin(a)+z*Math.cos(a))];
      m.quad(img,p(-1,-1),p(1,-1),p(1,1),p(-1,1),[0,1,0]);
      return m.build()[0];
    });
  },
  rain(sc,F,st) {
    const c=sc.cat,x=c.x/TS,z=c.y/TS,t=c.t;
    if (GL3.sceneLight86) {
    if (!st.pools82) st.pools82=PUDDLES.map(([x,z,r])=>{
      const m=new MeshBuilder(), h=0.016, d=r*0.76;
      m.quad(GL3.white,[x-r,h,z-d],[x+r,h,z-d],[x+r,h,z+d],[x-r,h,z+d],[0,1,0]);
      return {mesh:m.build()[0].mesh,x,z,r};
    });
    const v=F.player?.v;
    // 直接取角色當幀的四角，保留翻面、離地高度與環繞拍照的角度。
    const w=v && Math.hypot(v[16]-v[0],v[18]-v[2]);
    const puddle=w?[(v[0]+v[16])/2,(v[2]+v[18])/2,v[6]>v[22]?-w:w,v[1]-v[9]]:[0,0,1,1];
    const basis=w?[(v[16]-v[0])/w,(v[18]-v[2])/w,v[9]]:ZERO3;
    for (const p of st.pools82) if (Math.abs(p.z-z)<11 && Math.abs(p.x-x)<8)
      F.blend.push({mesh:p.mesh,img:F.player?.img || GL3.white,o:{puddle,basis,ripples84:Air84.ripples(sc,F,p),keepSolid:true}});
    }
    const last=sc.step82, marks=(sc.prints82 || []).filter(p=>t-p.time<4);
    const dist=last && Math.hypot(x-last.x,z-last.z);
    if (G.paused || !c.moving || c.jump || c.hop || c.box || c.und || c.hidden || !last || dist>1.5)
      sc.step82={x,z,side:1};
    else if (dist>=0.29) {
      const a=Math.atan2(x-last.x,last.z-z), d=last.side*0.094;
      marks.push({time:t,off:[x+Math.cos(a)*d,0.024+(c.h || 0),z+Math.sin(a)*d],
        idx:(8+Math.round(a*8/TAU))%8});
      sc.step82={x,z,side:-last.side};
    }
    sc.prints82=marks.slice(-12);
    Atmosphere86.trail(sc,F);
  },
  // 花店二樓窗內的人影，與會提示玩家危險的鄰居窗戶分開。
  window(t) { return GL3.q && t%16<=9 ? Air83.window(t,false) : TEX.litWarm; },
  // 街上的小花車與櫥窗共用一張側面圖。玻璃按每一格窗框裁掉車子的倒影。
  flowerVan() {
    const [img,g]=cvs(256,128);
    const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
    const box=(x,y,w,h,r,c)=>{g.fillStyle=c;rrect(g,x,y,w,h,r);g.fill();};
    const roof='#faf3d9',body='#54a699',shade='#345967',dark='#243347';
    box(11,15,165,85,14,roof);
    box(9,55,233,49,10,body);
    g.beginPath();g.moveTo(155,15);g.lineTo(183,15);g.quadraticCurveTo(196,15,223,57);
    g.lineTo(232,76);g.lineTo(154,76);g.fillStyle=roof;g.fill();
    box(8,70,237,31,8,body);box(5,94,244,11,5,shade);
    box(148,23,32,36,5,shade);box(91,23,49,36,5,shade);
    g.beginPath();g.moveTo(186,23);g.lineTo(190,23);g.lineTo(215,58);
    g.lineTo(186,58);g.fillStyle=shade;g.fill();
    g.fillStyle='#abcfd2';
    for(const x of [102,117,160]){
      g.beginPath();g.moveTo(x+9,23);g.lineTo(x+16,23);g.lineTo(x-3,59);g.lineTo(x-9,59);g.fill();
    }
    box(9,74,7,15,3,'#f05f5f');box(227,77,16,10,4,'#ffed9a');
    box(146,63,17,4,2,dark);box(172,10,14,5,2,'#ffca76');
    for(const x of [53,197]){
      disk(x,103,23,dark);disk(x,103,12,roof);disk(x,103,6,shade);
    }
    for(let a=0;a<TAU;a+=TAU/6)disk(53+Math.cos(a)*15,48+Math.sin(a)*15,10,'#f7828b');
    disk(53,48,10,'#ffd057');
    const m=new MeshBuilder();
    m.quad(img,[-1,1,0],[1,1,0],[1,0,0],[-1,0,0],[0,0,1]);
    return m.build()[0];
  },
  street(sc,F,st,k) {
    if (R3.cam.z<7 && !GL3.photo82) return;
    if (!this.van) this.van=this.flowerVan();
    const x=(sc.cat.t*2.3)%29-4, z=20.85;
    if (x>22) return;
    const tint=[1,1-0.19*k,1-0.29*k,1];
    F.lit.push({...this.van,o:{off:[x,0.018,z],scl:[1.2,1.2,1],unlit:0.47,tint}});
    shadowAt(F,x*TS,z*TS,2.74,0.79,0.9);
    if(k>0.15){
      glowQuad(F.glow,x+1.04,0.46,z,0.45,[1,0.82,0.48,0.64*k]);
      groundQuad(F.decalGlow,x+2.2,z,2.4,1.12,0,[1,0.83,0.57,0.52*k],0.032);
    }
    // 從屋內看向街上時看見真車，從街上看才有這層玻璃反光。
    if (F.paneAlpha86===0 || GL3.camPos[2] < 16.31) return;
    for(const a of [1,8]) {
      const inside=Math.min(x-a,a+6-x)-0.85;
      if (inside<=0) continue;
      F.blend.push({...this.van,o:{off:[x,0.56,16.32],scl:[0.85,0.85,1],
        unlit:1,alpha:(F.paneAlpha86??1)*smooth(clamp(inside,0,1))*0.35,tint}});
    }
  },
  neighbors(sc,F,st,dawn) {
    // 花店後方的高架橋只在靠近北邊時顯示。
    if(sc.cat.y/TS>19 && !GL3.photo82) return;
    if(!this.bridge) {
      const m=new MeshBuilder(),[img,g]=cvs(32,64);
      g.fillStyle='#28304b';g.fillRect(0,0,32,64);
      g.fillStyle='#858eab';g.fillRect(0,0,32,6);
      g.fillStyle='#475070';g.fillRect(0,11,32,9);
      m.quad(img,[-8,3.41,0.42],[23,3.41,0.42],[23,2.9,0.42],[-8,2.9,0.42],[0,0,1]);
      this.bridge=m.build()[0];
    }
    F.lit.push({...this.bridge,o:{unlit:0.6}});
    if (!this.van) this.van=this.flowerVan();
    const x=26-(sc.cat.t*3.2)%39, z=0.33;
    if(x<-8||x>23)return;
    F.lit.push({...this.van,o:{off:[x,3.36,z],scl:[-0.72,0.72,1],unlit:0.18,
      tint:[0.89,0.83,0.92,1]}});
    glowQuad(F.glow,x-0.61,3.61,z+0.05,0.58,[1,0.87,0.6,0.75-0.34*dawn]);
    glowQuad(F.glow,x+0.65,3.61,z+0.05,0.3,[1,0.25,0.16,0.63]);
  },
  sparrow(flap) {
    const [img,g]=cvs(96,88);
    const oval=(x,y,w,h,col,a=0)=>{
      g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill();
    };
    const dark='#3d2d3c', cream='#ffe7bc';
    g.fillStyle='#df9d53';
    if(!flap) { g.fillRect(45,76,4,12); g.fillRect(56,76,4,12); }
    g.beginPath();g.moveTo(74,46);g.lineTo(95,55);g.lineTo(74,59);g.fill();
    oval(23,62,24,6,dark,0.22);oval(50,63,26,18,dark);
    oval(55,64,20,16,cream);oval(65,49,17,17,dark);
    oval(70,53,12,9,cream);oval(72,47,4,4,'#171622');oval(73,46,1.6,1.6,'#fff');
    oval(36,59-flap*15,24,12,'#95624d',flap*0.75-0.14);
    oval(33,58-flap*15,15,3,'#dba076',flap*0.75-0.14);
    return img;
  },
  birds(F,line,t,h) {
    // 同一條晾衣繩上的兩隻麻雀，沿弧線各自起飛又落下。腳要跟著繩子的垂度。
    if(!this.flock) this.flock=[this.sparrow(0),this.sparrow(1),this.sparrow(-1)];
    for(let i=0;i<2;i++) {
      const phase=(t+0.21*h.z0+1.7*i)%18;
      const flight=clamp((phase-11)/7,0,1);
      const lift=Math.sin(flight*Math.PI), u=0.05+i*0.083+0.75*lift;
      const [x,y,z]=line(u);
      const flap=lift>0.02 ? (Math.sin(t*24)>0?1:2) : 0;
      const sprite=billboard(this.flock[flap],x,z-lift*0.74,0.30,0.275,
        {flip:flap?flight>0.5:i===0,lift:(y+lift*0.68)*Math.cos(R3.pitch),unlit:0.46});
      sprite.noShadow=true;F.sprites.push(sprite);
    }
  },
};
