// 效果由場景位置和遊戲時鐘驅動。暫停時不新增腳印、灰塵或水波。
const Atmosphere86 = {
  quality(){return !GL3.q || GL3.frugal83 ? 0 : R3.qMode==='ultra'||GL3.photo82?2:1;},
  // 將同一隻貓的足跡合為一個繪製批次，減少雨天的材質切換。
  trail(sc,F){
    const t=sc.cat.t,q=this.quality(),marks=F.marks86=[];
    for(const p of (sc.prints82||[]).slice(q?-12:-6)){
      const [x,y,z]=p.off,age=t-p.time;
      if(age<0||age>4)continue;
      const fade=smooth(1-age/4);
      groundQuad(marks,x,z,.21,.245,p.idx*TAU/8,[.77,.89,1,.83*fade],y);
      if(q && age<.34 && y<.06){
        const r=.115+.81*age;
        groundQuad(F.rings86||(F.rings86=[]),x,z,r,r,0,[.64,.81,1,.68*(1-age/.34)],.029);
      }
    }
  },
  paw(){
    if(this.pawImg)return this.pawImg;
    const [img,g]=cvs(96,112);
    for(const [x,y,r,h,a] of [[48,70,27,18,0],[16,45,10,13,-.6],[36,27,11,15,-.16],[61,27,11,15,.16],[81,45,10,13,.6]]){
      g.fillStyle='#172741';g.beginPath();g.ellipse(x,y,r,h,a,0,TAU);g.fill();
      g.lineWidth=4;g.strokeStyle='#b4e3ff';g.beginPath();g.ellipse(x,y,r,h,a,.32,2.91);g.stroke();
    }
    return this.pawImg=img;
  },
  ring(){
    if(this.ringImg)return this.ringImg;
    const [img,g]=cvs(96,96);
    for(const [r,a] of [[40,.83],[28,.47]]){
      g.lineWidth=2.8;g.strokeStyle='rgba(215,244,255,'+a+')';g.beginPath();g.arc(48,48,r,0,TAU);g.stroke();
    }
    return this.ringImg=img;
  },
  // 以即時人物貼圖反射到積水。沿用主角的反射射線、法線及落雨漣漪，不需要第二台攝影機。
  reflect(F,st){
    const q=this.quality();
    if(!q||!st.pools82)return;
    const people=F.sprites.filter(b=>b.npc&&b.v&&b.alpha!==0);
    if(!people.length)return;
    let count=0;
    for(const pool of st.pools82){
      const water=F.blend.find(b=>b.mesh===pool.mesh&&b.o?.puddle);
      if(!water)continue;
      let choice,near=Infinity;
      for(const b of people){
        const v=b.v, x=(v[0]+v[16])*.5,z=(v[2]+v[18])*.5;
        const d=Math.hypot(x-pool.x,z+.56-pool.z);
        if(d<pool.r+1.02&&d<near){choice=b;near=d;}
      }
      if(!choice)continue;
      const v=choice.v, w=Math.hypot(v[16]-v[0],v[18]-v[2]);
      if(!(w>.01)||v[1]<=v[9])continue;
      F.blend.push({mesh:pool.mesh,img:choice.img,o:{
        puddle:[(v[0]+v[16])*.5,(v[2]+v[18])*.5,v[6]>v[22]?-w:w,v[1]-v[9]],
        basis:[(v[16]-v[0])/w,(v[18]-v[2])/w,v[9]],ripples84:water.o.ripples84,
        pane84:3,keepSolid:true,alpha:choice.alpha??1}});
      if(++count>=q)break;
    }
  },
  // 窗戶由各房間的牆面畫布繪製。記下畫窗時的實際座標和縮放，不在無窗的房間憑空造光源。
  window(g,x,y,w,h){
    if(!g.getTransform)return;
    const m=g.getTransform(),u=x+w*.5,v=y+h*.5,c=g.canvas;
    (c.windows86||(c.windows86=[])).push([(m.a*u+m.c*v+m.e)/c.width,(m.b*u+m.d*v+m.f)/c.height,Math.abs(m.a*w/c.width)]);
  },
  register(st,img,x,z,dx,dz,nx,nz){
    for(const [u,v,w] of img?.windows86||[]){
      const a=[x+dx*u+.14*nx,HM_WALL*(1-v),z+dz*u+.14*nz];
      const width=clamp(w*Math.hypot(dx,dz),.65,2.6);
      (st.windows86||(st.windows86=[])).push({a,nx,nz,width});
    }
  },
  shafts(hm,st,F,env,q){
    if(!st.windows86?.length||hm.cview||hm.gone||!hm.room)return;
    const c=hm.cat,t=c.t,x=c.x/TS,z=c.y/TS,room=hm.room(z);
    if(!room)return;
    let chosen,dist=7;
    for(const win of st.windows86){
      const a=win.a;
      if(a[2]<room.z0||a[2]>room.z1)continue;
      const d=Math.hypot(x-a[0],z-a[2]);
      if(d<dist){dist=d;chosen=win;}
    }
    if(!chosen)return;
    const {a,nx,nz,width}=chosen;
    const power=(hm.sc.weather81?.id==='full'?1.3:hm.sc.event==='rain'?.54:1)*smooth(clamp((7-dist)/1.6,0,1));
    const b=[clamp(a[0]+nx*3.5+nz*.78,.41,hm.W-.41),.02,clamp(a[2]+nz*3.6+nx*.84,room.z0+.44,room.z1-.44)];
    const yaw=Math.atan2(-(b[0]-a[0]),b[2]-a[2]);
    const midX=lerp(a[0],b[0],.85),midZ=lerp(a[2],b[2],.85);
    for(const side of [-1,1])for(const depth of [-1,1]){
      const s=side*width*.238,d=depth*.47;
      groundQuad(F.lattice86||(F.lattice86=[]),midX+s*Math.cos(yaw)-d*Math.sin(yaw),
        midZ+s*Math.sin(yaw)+d*Math.cos(yaw),width*.45,.90,yaw,[.38,.55,.94,.146*power],.019);
    }
    if(!q)return;
    const beams=env.beams83||(env.beams83=[]);
    if(beams.length<2)beams.push({a,b,r:-.91,k:.22*power});
    for(let i=0;i<(q===2?26:15);i++){
      const p=i*17.215+a[2],u=.15+.69*(.5+.5*Math.sin(p)),s=.36*width*Math.sin(7.31*p+t*.26);
      const xx=lerp(a[0],b[0],u)+.08*Math.cos(p+t*.5)+nz*s;
      const zz=lerp(a[2],b[2],u)+nx*s;
      const yy=lerp(a[1],b[1],u)+.19*Math.sin(p+t*.81);
      glowQuad(F.glow,xx,yy,zz,.021+.012*(i%3),[.64,.84,1,.74*power*Math.sin(p+t*.47)**2]);
    }
  },
  // 共用陰影貼圖，地面接觸處較緊，四周自然暈開。
  contacts(sc,st,F,q){
    const X=sc.cat.x/TS,Z=sc.cat.y/TS,limit=q?8:5;
    let budget=q?54:21;
    const cast=(x,z,w,d,a,y=0)=>{
      if(budget<=0||Math.abs(z-Z)>limit||Math.abs(x-X)>limit+w*.5)return;
      groundQuad(F.decal,x,z,w,d,0,[1,1,1,a],.014+y);budget--;
    };
    const actors=sc.zone?.folk || sc.people || nightFolk(sc);
    for(const n of actors){
      if(n.hidden||!Number.isFinite(n.x+n.y)||n.jump||n.hop)continue;
      const x=n.x/TS,z=n.y/TS+.02,h=n.h||0;
      if(!q)cast(x,z,.46,.17,.68,h);
      else for(const side of [-1,1])cast(x+side*.104,z+side*.019,.267,.158,.84,h);
    }
    for(const b of st.blocks){
      const [x0,,z0,x1,,z1]=b.box;
      if(!b.id||b.id.startsWith('edge-'))continue;
      cast((x0+x1)*.5,z1-.13,(x1-x0)*1.29,.86,.52);
      if(q)for(const x of [x0,x1])cast(x,(z0+z1)*.5,.67,(z1-z0)*1.33,.47);
    }
    for(const b of st.bushes||[])cast(b.x,b.z-.19,.92,.45,.61);
    for(const pot of sc.zone?.flowers||sc.pots||[]){
      if(!budget)break;
      const x=sc.zone?pot.x:pot.x/TS,z=sc.zone?pot.z:pot.y/TS;
      if(Number.isFinite(x+z)&&!pot.gone)cast(x,z,.49,.24,.77,pot.h||0);
    }
  },
  frame(sc,st,F,env){
    if(!sc?.cat||!['day','night'].includes(sc.kind))return;
    const hm=sc.zone;
    if(hm&&(!hm.isHome||hm.cview||st.kind!=='home'))return;
    if(!hm&&!['shop','night'].includes(st.kind))return;
    const q=this.quality();
    this.contacts(sc,st,F,q);
    if(hm)this.shafts(hm,st,F,env,q);
    else if(sc.event==='rain'&&st.kind==='night')this.reflect(F,st);
  },
  draw(gl,F){
    if(F.lattice86)gl.drawColor(F.lattice86,null,'add',{offset:true});
    if(F.marks86?.length)gl.drawColor(F.marks86,this.paw(),'alpha',{offset:true});
    if(F.rings86)gl.drawColor(F.rings86,this.ring(),'add',{offset:true});
  }
};
