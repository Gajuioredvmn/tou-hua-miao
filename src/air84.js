// 環境與裝置狀態都只活在本次遊戲，不寫入進度。
const Air84 = {
  batteryLow:false, pressureAt:null, critical:false,
  battery(info) {
    this.batteryLow=!!info && info.charging===false && Number.isFinite(info.level) &&
      info.level<=(this.batteryLow?0.25:0.20);
  },
  pressure(state,now=performance.now()) {
    // Compute Pressure 的 cpu 只代表運算壓力，不能當作裝置溫度讀值。
    const severe=state==='serious' || state==='critical';
    this.pressureAt=severe ? this.pressureAt ?? now : null;
    this.critical=state==='critical';
  },
  guard84(now=performance.now()) {
    if(this.batteryLow)return 3;
    if(this.pressureAt===null || now-this.pressureAt<9000)return 0;
    return this.critical?3:2;
  },
  install() {
    if(this.installed)return;
    this.installed=true;
    if(navigator.getBattery) {
      try {
        navigator.getBattery().then(info=>{
          const read=()=>this.battery(info);read();
          info.addEventListener('chargingchange',read);
          info.addEventListener('levelchange',read);
        }).catch(()=>{});
      } catch(_) {}
    }
    // 瀏覽器未實作 API、頁面在背景或未允許時，沿用 R3 的幀時間取樣。
    if(typeof PressureObserver==='function')try {
      const observer=new PressureObserver(records=>{
        if(!document.hidden && records.length)this.pressure(records[records.length-1].state);
      },{sampleInterval:3000});
      const sync=()=>{
        observer.disconnect();this.pressure('nominal');
        if(!document.hidden && R3.qMode==='auto')try{observer.observe('cpu').catch(()=>{});}catch(_){}
      };
      document.addEventListener('visibilitychange',sync);
      this.syncPressure=sync;sync();
    }catch(_){}
  },
  // 弱參照紀錄實際上傳／取用時間。整理時才掃描卡通幀，不讓臨時圖片被另一張表持有。
  touched:new WeakMap(), nextSweep:0, tick:0,
  sweep(now,lean=GL3.frugal83) {
    const cutoff=now-(lean?30000:90000), limit=(lean?18:42)*1024*1024;
    let bytes=0, n=0;
    for(const img of TOON_CACHE.values())bytes+=img.width*img.height*4;
    if(bytes>limit)for(const [key,img] of TOON_CACHE) {
      if((this.touched.get(img) || 0)>cutoff || (typeof MOOD_LRU!=='undefined' && MOOD_LRU.has(key)))continue;
      const tex=GL3.texMap.get(img);
      if(tex){GL3.gl.deleteTexture(tex);GL3.texMap.delete(img);}
      TOON_CACHE.delete(key);bytes-=img.width*img.height*4;
      if(++n>=32 || bytes<=limit*0.9)break;
    }
    // 換季後沿用同一段冷卻時間，避免快速切換預覽就得重建樹冠。
    if(Air83.leaves && G.run) {
      const active=seasonIdx(G.run);
      Air83.leaves.forEach((entry,i)=>{
        if(i===active || !entry || (entry.used84 || 0)>cutoff)return;
        for(const img of [entry.canopy,entry.ground]){
          const tex=GL3.texMap.get(img);
          if(tex){GL3.gl.deleteTexture(tex);GL3.texMap.delete(img);}
        }
        Air83.leaves[i]=null;
      });
    }
    return n;
  },
  frame(now) {
    this.tick=now;
    if(now<this.nextSweep || !GL3.ok)return;
    this.nextSweep=now+20000;
    this.sweep(now);
  },
  // 額頭到臀部是一段有方向的膠囊；草尖會沿接觸法線偏開，身後留一小段回彈。
  body(sc) {
    const c=sc.cat,t=c.t, x=c.x/TS,z=c.y/TS, old=sc.body84;
    if(old && old.t===t && old.x===x && old.z===z)return old;
    const dt=old?clamp(t-old.t,0,0.12):0;
    const travel=old && Math.hypot(x-old.x,z-old.z);
    const sweep=dt>0 && travel>0.001 && travel<1.25;
    const a=sweep?Math.atan2(z-old.z,x-old.x):old?.angle ?? c.ang ?? Math.PI/2;
    const dx=Math.cos(a),dz=Math.sin(a);
    const weight=sweep?Math.min(1,travel/dt/3):(old?.weight || 0)*Math.exp(-dt*8);
    const startX=x-dx*0.29,startZ=z-dz*0.29;
    return sc.body84={x,z,t,angle:a,dx,dz,weight,
      line:[startX,startZ,x+dx*0.28,z+dz*0.28],
      trail:[sweep?old.x:startX,sweep?old.z:startZ,weight,0.62+weight*0.46]};
  },
  contact(b,x,z) {
    const [x0,z0,x1,z1]=b.line, dx=x1-x0,dz=z1-z0;
    const q=clamp(((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz),0,1);
    const a=x-x0-q*dx,d=z-z0-q*dz;
    return [a,d,Math.hypot(a,d)];
  },
  meadow(st) {
    const R=rng(81749), m=new MeshBuilder(), map=st.map;
    const img=Greenery.palette(), uv=k=>[(0.5+k)/8,0.5];
    for(let j=1;j<map.h-1;j++)for(let i=1;i<map.w-1;i++){
      const tile=map.at(i,j);
      if(tile!=='"' && tile!=='~')continue;
      for(let n=0;n<4;n++){
        const x=i+R(),z=j+R(), size=0.82+0.46*R();
        for(let k=0;k<6;k++){
          const angle=k*2.41+x+z, dx=Math.cos(angle),dz=Math.sin(angle);
          const h=size*(0.09+R()*0.15),r=0.04+R()*0.08;
          const p=(t,w)=>[x+dx*(r+t*t*h*0.65)-dz*w,0.008+t*h,z+dz*(r+t*t*h*0.65)+dx*w];
          const a=p(0,-0.019),b=p(0,0.019),c=p(0.52,-0.014),d=p(0.52,0.014);
          const base=uv(1),mid=uv(2+(k%2)),top=uv(3+(k%3)),norm=[dx*0.52,0.85,dz*0.52];
          m.tri(img,a,b,c,norm,base,base,mid);m.tri(img,b,d,c,norm,base,mid,mid);
          m.tri(img,c,d,p(1,0),norm,mid,mid,top);
        }
      }
    }
    return m.build().map(p=>({...p,meadow84:true,o:{alphaTest:0,hedge:true,minLight:[0.26,0.37,0.44]}}));
  },
  prepare(sc,st,F,env) {
    const night=st.kind==='night';
    const body=this.body(sc);
    this.distance(sc,env,night);
    if(!night && GL3.sceneLight86)this.windows(sc,st,F);
    if(night && GL3.q) {
      if(!st.meadow84)st.meadow84=this.meadow(st);
      F.lit.push(...st.meadow84);
      if((sc.cat.h || 0)+(sc.cat.hop || 0)/TS<0.48 && !sc.cat.und) {
        env.body84=body.line;env.trail84=body.trail;
      }
    }
  },
  // 窗上是蝕刻的小花和嫩葉，留白處透出街景。兩片分別反向，門口不畫玻璃。
  etching() {
    const [img,g]=cvs(1024,256), m=new MeshBuilder();
    img.__mip=true;
    g.lineCap='round';g.lineWidth=2;
    for(let j=0;j<6;j++){
      const x=7+j*32, y=238-10*Math.sin(0.49*j);
      const h=28+18*Math.sin(1.78*j+1), w=14*Math.cos(j+1);
      g.strokeStyle='#ffebbcbb';g.beginPath();g.moveTo(x+5,256);g.quadraticCurveTo(x-w,y,x+w,y-h);g.stroke();
      for(let k=0;k<2;k++){
        g.fillStyle='#f5ffedb0';g.beginPath();g.ellipse(x+(k?8:-7),y-h*0.23-k*8,4,11,k?0.95:-0.91,0,TAU);g.fill();
      }
      g.fillStyle='#fff0c8df';
      for(let k=0;k<5;k++){
        const a=k*TAU/5;
        g.beginPath();g.ellipse(x+w+Math.sin(a)*9,y-h+Math.cos(a)*9,4,7,-a,0,TAU);g.fill();
      }
    }
    for(const [a,b] of [[1,7],[14,8]])m.quad(img,[a,2.3,16.32],[b,2.3,16.32],[b,0.42,16.32],[a,0.42,16.32],[0,0,1]);
    return m.build()[0];
  },
  windows(sc,st,F) {
    if(F.paneAlpha86===0 || !st.glassMeshes?.length || !GL3.photo82 && R3.cam.z<7)return;
    if(!st.etch84)st.etch84=this.etching();
    F.blend.push({...st.etch84,o:{unlit:1,alpha:0.72*(F.paneAlpha86??1)}});
    // 鏡頭在店內時，虛像朝鏡頭，位置由玻璃平面反射取得。共用當幀角色圖，
    // 不需額外渲染整家店。只畫和鏡頭在櫥窗同一側的角色。
    const eye=GL3.camPos;
    if(eye[2]>=16.25 || !F.player || GL3.frugal83)return;
    if(GL3.photo82 && st.reflections?.length){
      if(!st.back84){
        const m=new MeshBuilder();
        m.quad(st.reflections[0].img,[-8,5.4,24.8],[23,5.4,24.8],[23,0.01,24.8],[-8,0.01,24.8],[0,0,-1]);
        st.back84=m.build()[0];
      }
      F.lit.push({...st.back84,o:{unlit:0.9}});
    }
    const actors=F.sprites.filter(p=>p!==F.player && p.v[2]>12.5 && p.v[2]<16.21 &&
      p.v[1]-p.v[9]>0.75 && p.v[9]<0.32).slice(0,3);
    for(const p of [...actors,F.player]) {
      const v=p.v,x=(v[0]+v[16])/2,z=(v[2]+v[18])/2,h=v[1]-v[9],d=16.3-z;
      const w=Math.hypot(v[16]-v[0],v[18]-v[2]);
      if(d<0.04 || d>5.2 || !h || !w)continue;
      F.blend.push({mesh:st.glassMeshes[0].mesh,img:p.img,
        o:{keepSolid:true,mirror84:[x,z,v[6]>v[22]?w:-w,-h],basis:[0,0,v[9]],
          alpha:(F.paneAlpha86??1)*(p===F.player?0.67:0.31)*smooth(clamp((5.2-d)/2,0,1))}});
    }
  },
  canopy(sc,F,env) {
    if(env.indoor84 || !env.beams83 || sc.event==='rain')return;
    let near=8,tree;
    for(const p of F.lit)if(p.tree83){
      const [x,,z]=p.o.off, d=Math.hypot(x-sc.cat.x/TS,z-sc.cat.y/TS);
      if(d<near){tree=p;near=d;}
    }
    if(!tree)return;
    const [x,,z]=tree.o.off,t=sc.cat.t,side=x<7.5?1:-1;
    const dx=side*(1.48+0.075*Math.sin(t*1.73+x)),dz=0.63+0.06*Math.sin(t*2+z);
    const strength=(tree.o.alpha ?? 1)*smooth(clamp((8-near)/2,0,1));
    // 負半徑代表穿過樹冠的冷光；最多兩道，優先保留最近的街燈。
    env.beams83[Math.min(1,env.beams83.length)]={a:[x,2.55,z],b:[x+dx,0,z+dz],r:-1.09,k:0.21*strength};
    for(let j=0;j<19;j++){
      const a=j*2.4+z,r=0.22*Math.sqrt(j),w=0.20+Math.sin(a*13)*0.081;
      const flash=0.16+0.11*Math.sin(a*12+t*2.1);
      groundQuad(F.decalGlow,x+dx+r*Math.cos(a),z+dz+r*Math.sin(a)*0.72,w*1.6,w,a,
        [0.39,0.65,1,flash*strength],0.018);
    }
  },
  distance(sc,env,night) {
    const i=seasonIdx(sc.run),d=GL3.dist;
    env.indoor84=!night;
    // 霧夜有專門的能見度設定，這裡只調晴夜、雨天和花店。
    if(!env.fog){
      const wet=sc.event==='rain', morning=sc.time>sc.end-30;
      env.fog=[d+(wet?0.7:1.8),d+(night?(wet?15:22):26)];
      env.fogCol=!night?[0.65,0.49,0.39]:morning?[0.62,0.47,0.51]:
        [[0.30,0.28,0.45],[0.22,0.31,0.41],[0.35,0.25,0.42],[0.35,0.42,0.58]][i];
    }
    env.air84=night?env.fogCol:null;
  },
  // 每窪最多五列波，屋簷和腳步優先使用實際落水點。其餘是小雨點。
  ripples(sc,F,p) {
    const out=new Float32Array(20),t=sc.cat.t;
    let n=0;
    const strike=(x,z,age,power)=>{
      if(n<5 && age>=0 && age<1 && Math.hypot(x-p.x,(z-p.z)*1.32)<p.r*0.91)
        out.set([x,z,age,power],4*n++);
    };
    for(const a of sc.pawSplash || [])if(a.y<0.08)strike(a.x,a.z,(t-a.t)/0.36,1.24);
    for(const a of F.drips84 || [])strike(...a);
    const seed=p.x*3.81+p.z*8.5;
    for(let j=0;j<3 && n<5;j++){
      const f=t*1.63+seed+j*1.33,phi=(Math.floor(f)+j*5.38)*3.82+seed;
      strike(p.x+Math.cos(phi)*p.r*0.51,p.z+Math.sin(phi)*p.r*0.34,f%1,0.61);
    }
    return out;
  },
};
