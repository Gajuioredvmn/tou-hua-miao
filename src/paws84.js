// 地面動作只調骨架。所有碰撞、速度、採花、跳躍時間仍由原本的操控決定。
const Paws84 = {
  tick(sc,dt) {
    const c=sc.cat, day=sc.kind==='day';
    const winter=seasonIdx(sc.run)===3 && !day && !sc.isHome;
    const rain=!day && !sc.isHome && (sc.event==='rain'||['storm','typhoon'].includes(sc.weather81?.id));
    const weather=(a,orange)=>{
      const s=a.feel84 || (a.feel84={cold:0,wet:0,orange});
      s.cold=lerp(s.cold,winter&&!a.home&&!a.und?1:0,1-Math.exp(-dt*3));
      s.wet=clamp(s.wet+dt*(rain&&!a.home ? .25 : -.12),0,1);
      if(orange) {
        catSurfaces82.set(a,sc);
        s.still=a.moving || a.jump || a.warn || a.beh || a.greet82 || a.state!=='follow'||a.carry.length ? 0 : (s.still||0)+dt;
        if(!s.still)s.shake=0;
        else if(!s.shake && s.wet>.8 && s.still>.61)s.shake=.78;
        if(s.shake>0){
          s.shake=Math.max(0,s.shake-dt);
          s.wet=Math.max(0,s.wet-dt*1.41);
        }
      }
    };
    weather(c,false);
    if(sc.orange && !sc.isHome)weather(sc.orange,true);
    if(day)this.shop(sc,dt);
  },
  // 轉彎時先壓低內肩，外側腳掌接住重量，再用尾巴煞住旋轉。
  motion(c,r,q,opt,walking,dt) {
    const s=c.feel84, mood=c.life83?.mood, t=c.t || 0;
    const busy=c.play||c.jump||c.climb||c.greet82||c.life83?.act||c.box||c.bed||c.und||
      c.spin!==undefined||(c.pose&&c.pose!=='loaf')||r.landT||r.rise>0||c.senses81?.shake||
      c.senses81?.sniff||s?.shake||c.beh||c.ws;
    r.stress84=0;
    if(busy){r.bank84=0;return;}
    const alert=c.warn || c.senses81?.tense || mood==='alert' || r.danger;
    const speed=clamp(r.sp/62,0,1);
    const turn=clamp((r.turnRate||0)/8,-1,1);
    const bank=r.bank84=lerp(r.bank84||0,walking?turn*(.15+.85*speed):0,1-Math.exp(-dt*14));
    const k=Math.abs(bank);
    if(walking) {
      opt.pivot84=true;
      q.cy-=.92*k; q.py-=.51*k;
      q.rc+=.105*bank; q.rp+=.072*bank;
      q.cz+=.74*bank; q.pz+=.25*bank;
      q.hr-=.13*bank;
      q.yc+=.06*bank; q.yp-=.085*bank;
      // 只有著地的腳才會變形。步伐交替時，另一邊的腳掌逐漸接過體重。
      r.stress84=.13+.14*speed+.12*k;
    } else if(r.brake82) {
      r.stress84=.32*r.brake82*clamp(1-r.brakeTime82/.26,0,1);
    }
    if(c.hopZ>.01)r.stress84=0;
    if(!s)return;
    const w=s.cold*(1-.64*speed);
    if(w>.01 && (q.cy??14)>8 && !alert) {
      const chill=Math.pow(Math.max(0,Math.sin(t*1.19)),6)*Math.sin(t*35);
      q.cy-=1.14*w; q.py-=.78*w;
      q.cx-=.79*w; q.px+=.68*w;
      q.nl-=1.12*w; q.hp-=.09*w;
      q.arch+=.81*w; q.puff+=.26*w; q.fat+=.035*w;
      q.rc+=.045*w*chill; q.hr-=.07*w*chill;
      q.ef=Math.max(q.ef,.23*w);
      if(!walking) {
        q.ax-=1.22*w; q.bx-=1.22*w;
        q.az*=1-.24*w; q.bz*=1-.24*w;
        q.eo*=1-.19*w;
      }
    }
    if((q.pf||0)>.3 || (q.ph||0)>.3 || q.cy<8 || (c.act&&!walking))return;
    const wave=Math.sin((r.ph||0)*TAU-.55);
    const wag=alert ? Math.sin(t*14)*.20 : walking ? wave*(.31-.17*speed) :
      Math.sin(t*(mood==='curious'?5.3:s.orange?3.6:2))*(s.orange?.41:.22);
    const wet=c.senses81?.wet??s.wet;
    const high=alert ? .12 : walking ? 1.22-.82*speed : mood==='trust'||s.orange ? 1.22 :
      mood==='curious' ? .94 : .75;
    const shrink=w*(walking?.3:.8);
    q.tb=lerp(q.tb,high-.19*wet,walking?.71:.48);
    q.tb=lerp(q.tb,.28,shrink);
    q.tk=lerp(q.tk,alert?.13:.99-.66*speed,.57);
    q.ty=lerp(q.ty,wag-.62*bank,alert?.82:.5);
    if(!walking&&!alert)q.ty=lerp(q.ty,1.17,shrink);
    if(alert){q.pu=Math.max(.94,q.pu);q.ef=Math.max(q.ef,.27);}
  },
  // 碰鼻尖以後兩邊都稍微錯開，從鼻尖沿著臉頰蹭過。動作隨對方的個性改變。
  rub(g,p) {
    if(!g.id || g.t<.78)return p;
    const shy=g.id==='black', bold=g.id==='ginger', friendly=['orange','white','calico'].includes(g.id);
    const u=clamp((g.t-.78)/1.76,0,1), sweep=Math.sin(Math.PI*u);
    const k=sweep*(shy?.54:friendly?1:.82), press=Math.sin(Math.PI*u*2)*k;
    const v=p.o, side=Math.cos(g.angle)<0?-1:1;
    // catlive 會對向左的姿勢做一次對稱，預先還原後兩隻才能往各自的右側偏。
    v.cz=side*k*1.8; v.pz=-side*k*.3; v.ny=side*k*.28;
    v.hy=side*(-.13*k+.16*press); v.hr=side*(.38*press-.23*k);
    v.yc=side*.17*k; v.rc=side*.11*press;
    v.cx+=1.92*k+.47*press; v.np-=.17*k; v.hp+=.24*press;
    v.eo=Math.min(v.eo,1-.97*sweep);v.arc=.55;v.smile=.91*sweep;
    v.ty=side*(.46*Math.sin(g.t*(bold?6:4)));v.tb=1.25+.15*sweep;
    v.el=.32*k;v.er=.56*k;
    if(g.mate && bold && u>.62) {
      const bow=Math.sin((u-.62)/.38*Math.PI);
      v.cy=14.1-3.5*bow; v.ax=7.9+2.2*bow;v.bx=7.9+2.2*bow;
    }
    return p;
  },
  // 花喵願意跑，橘貓才追。使用原本走過的腳印，不另闢捷徑穿過牆或花台。
  chase(o,c,dt,sc) {
    if(!o.tag84)return null;
    if(o.warn||o.carry.length||o.state!=='follow'||o.h>.05||o.beh||o.ws||
        c.jump||c.top||c.hidden||c.und||c.box||c.carry.length||c.senses81?.tense||c.rig?.danger||
        sc.mode!=='play'||sc.zone) {o.tag84=0;return null;}
    o.tag84=Math.max(0,o.tag84-dt);
    if(!c.moving||!o.tag84)return null;
    const t=o.tag84, back=10.5+3*Math.sin(t*5.2);
    const p=o.trailPoint(back), d=p?Math.hypot(o.x-p.x,o.y-p.y):Infinity;
    if(!p || d>32 || p.h>.06){o.tag84=0;return null;}
    o.stillT=0; o.pose=o.act=null;
    if(!o.pounce84 && d>4) {o.pounce84=true;o.hop(.24);o.setEmote('note',.76);}
    return {x:p.x,y:p.y,sp:d<1.6?0:Math.min(84,(c.running?56:29)+d*2.2)};
  },
  habits:{
    calico:'會追花架邊的蝴蝶，停下來聞花香。',
    black:'先聽腳步，再探出一隻前腳。',
    ginger:'總想先跑，常壓低前身邀人追牠。',
    white:'喜歡洗臉，也會對熟人慢慢眨眼。',
    grey:'留意走動的客人，耳朵跟著轉。',
    coal:'喜歡守在門邊，向巷口探頭。',
    orange:'安全時蹭完臉就起跑，橘貓會沿著你的腳印追上來。',
    hua:'冬夜縮著肩走，淋濕後停下來會甩掉水珠。'
  },
  habit(id,t,sc,x,z) {
    const p=gangPose81(id,t);
    if(!p)return null;
    const q=p.o||(p.o={}), k=t%13;
    if(id==='calico') {
      const f=sc?.cat.life83?.fly;
      if(f && Math.hypot(f.x-x*TS,f.y-z*TS)<4.5*TS){
        p.psi=Math.atan2(f.y-z*TS,f.x-x*TS);
        Object.assign(q,{hp:.31,cam:.12,hr:Math.sin(t*3)*.19,gy:.74,pu:.98,tb:1.14});
      }
    } else if(id==='black' && k<2.6) {
      const u=Math.sin(k*Math.PI/2.6);
      Object.assign(q,{ax:8+3*u,ay:1.4*u,er:.16,el:1.05*u,ty:.3*u,pu:.98});
    } else if(id==='ginger' && k<2.5) {
      return {n:'bow',o:{tb:1.5,ty:.59*Math.sin(6*k),pu:.86,hr:.14*Math.sin(4*k),cam:.78}};
    } else if(id==='white' && p.n==='loaf' && k<3) {
      q.eo=.88-.86*Math.pow(Math.sin(k*Math.PI/3),4);q.gy=.22;
    } else if(id==='grey' && sc) {
      const shopper=sc.people?.find(p=>p.moving&&!p.hidden);
      if(shopper){
        const side=clamp((shopper.x/TS-x)*.35,-1,1);
        Object.assign(q,{look:side,gy:.42,hp:.18,er:.47-.4*side,el:.47+.4*side});
      }
    } else if(id==='coal' && k<3.2) {
      return {n:'crouch',psi:.55,o:{hp:.06,ny:.32,pu:.76,er:.44,el:-.18,tb:.45,ty:.31*Math.sin(t*7)}};
    }
    return p;
  },
  // 先確認跑道、來去的路都是空地。只在準備開跑時檢查路徑。
  plan(sc,a,b) {
    const furniture=Object.entries(sc.run.layout81||{}).filter(([key])=>key!=='rug').map(([,i])=>Layout81.xy(i));
    const clear=(x,z)=>!sc.solid?.(x*TS,z*TS) && !furniture.some(([u,v])=>Math.abs(x-u)<.57 && Math.abs(z-v)<.54);
    const free=(p,q)=>{
      const n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])*5);
      for(let i=1;i<=n;i++)if(!clear(lerp(p[0],q[0],i/n),lerp(p[1],q[1],i/n)))return false;
      return true;
    };
    const path=(e,x,z)=>{
      const p=[e.x,e.z], q=[x,z];
      for(const m of [[e.x,z],[x,e.z],[e.x,10.6],[x,13.7]]){
        if(!free(p,m)||!free(m,q))continue;
        const d=Math.hypot(p[0]-m[0],p[1]-m[1]),h=Math.hypot(q[0]-m[0],q[1]-m[1]);
        return {e,p,m,q,d,h};
      }
    };
    const cx=clamp((a.x+b.x)/2,3.9,11.1), r=1.36;
    for(const [x,z] of [[cx,13.7],[7.5,13.1],[7.5,14.8],[5.9,14.6],[9.8,14.6]]) {
      let ok=true;
      for(let i=0;i<32;i++){
        const angle=TAU*i/32;
        if(!clear(x+r*Math.cos(angle),z+.75*Math.sin(angle))){ok=false;break;}
      }
      if(!ok||!free([x-r,z],[x+r,z]))continue;
      const l=path(a,x-r,z), h=path(b,x+r,z);
      if(l&&h)return {x,z,r,paths:[l,h],time:0,approach:Math.max(.65,Math.max(l.d+l.h,h.d+h.h)/2.5)};
    }
    return null;
  },
  // 同伴先碰鼻、互蹭，壓低前身繞一圈再換另一隻帶頭，回各自的座位休息。
  pair(pair,dt) {
    pair.time+=dt;
    const t=pair.time-pair.approach, duration=8.45;
    for(let i=0;i<2;i++) {
      const {e,p,m,q,d,h}=pair.paths[i], side=i===0?-1:1;
      e.action=null;
      if(t<0||t>duration){
        const u=smooth(clamp((t<0?pair.time:pair.approach+duration-t)/pair.approach,0,1))*(d+h);
        const [from,to,k]=u<d?[p,m,u/Math.max(.01,d)]:[m,q,(u-d)/Math.max(.01,h)];
        e.x=lerp(from[0],to[0],k);e.z=lerp(from[1],to[1],k);
      }else if(t<3.65) {
        const near=smooth(clamp(t/.52,0,1))*smooth(clamp((3.65-t)/.56,0,1));
        e.x=pair.x+side*lerp(pair.r,.41,near);e.z=pair.z;
        if(t>=.52&&t<=3.09){
          e.action=Bond82.greetPose({id:e.id,d:TS*.82,t:t-.52,angle:i?Math.PI:0,mate:true});
        }
      }else if(t<4.1) {
        e.x=q[0];e.z=q[1];e.action={n:'bow',psi:i?Math.PI:0,o:{pu:1,ty:.66*Math.sin(t*11),tb:1.22}};
      }else {
        const u=clamp((t-4.1)/(duration-4.1),0,1);
        const ramp=(u<.1?5*u*u:u>.9?.9-5*(1-u)*(1-u):u-.05)/.9;
        const angle=2*TAU*ramp+side*.53*Math.sin(TAU*ramp);
        e.x=pair.x+side*pair.r*Math.cos(angle);e.z=pair.z+side*.75*Math.sin(angle);
      }
      e.busy=true;
    }
    if(t>=duration+pair.approach) {
      for(const {e,p} of pair.paths) {e.x=p[0];e.z=p[1];e.busy=false;}
      return true;
    }
    return false;
  },
  shop(sc,dt) {
    if(!sc.run.gang||(!sc.play84&&!GANG.some(m=>sc.run.gang[m.id])))return;
    const room=sc.play84 || (sc.play84={cats:{},delay:3.5,round:0});
    const ready=[];
    for(const [i,m] of gangMembers(sc.run).entries()) {
      const st=sc.run.gang[m.id];
      if(st.away||st.caught||(st.target==='shop'&&catCornerLv(sc.run)))continue;
      const [x,z]=GANG_SPOTS[i], e=room.cats[m.id] || (room.cats[m.id]={x,z,id:m.id,m,
        c:Object.assign(new Cat(x*TS,z*TS),{slot:'floor84',home:true,feel84:{cold:0,wet:0}})});
      if(!e.busy){e.x=x;e.z=z;}
      ready.push(e);
    }
    room.visible=ready;
    if(room.pair) {
      if(this.pair(room.pair,dt)) {room.pair=null;room.delay=12;}
    } else if (ready.length>=2 && !sc.hello82 && (room.delay-=dt)<=0) {
      for(let i=0;i<ready.length && !room.pair;i++){
        const a=ready[(room.round+i)%ready.length], b=ready[(room.round+i+1)%ready.length];
        room.pair=a.x<b.x?this.plan(sc,a,b):this.plan(sc,b,a);
      }
      room.round++;room.delay=5;
    }
    for(const [i,e] of ready.entries()) {
      const c=e.c, dx=e.x*TS-c.x, dy=e.z*TS-c.y, speed=Math.hypot(dx,dy)/dt;
      c.x=e.x*TS; c.y=e.z*TS;c.t+=dt;
      c.moving=e.busy&&!e.action&&speed>.62;
      c.running=c.moving&&speed>39;
      if(c.moving)c.dir=angToDir(Math.atan2(dy,dx));
      c.play=c.moving?null:e.action || (e.m.greet82 && sc.hello82?.mate===e.m ? Bond82.greetPose(e.m.greet82) :
        this.habit(e.id,c.t+i*1.75,sc,e.x,e.z));
      catSurfaces82.set(c,sc);
    }
  },
  flat(g,sc) {
    const room=sc?.play84;
    if(!room)return;
    for(const e of room.visible) {
      const c=e.c, coat=coatOf(e.m.pal);
      const rig=c.rig||(c.rig=new CatRig({long:coat.long}));
      const cv=rig.flat84 || (rig.flat84=makeCanvas(132,108));
      if(rig.at84===undefined||c.t-rig.at84>1/13) {
        rig.at84=c.t;rig.drive(c);
        const [J,q]=rig.solve(), ctx=cv.getContext('2d');
        ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,132,108);
        ctx.setTransform(1.6,0,0,1.6,66,69);
        drawCatRig(ctx,J,q,{coat,gear:{scarf:e.m.scarf},ink:.86,det:1});
      }
      shadow(g,c.x,c.y,11);
      g.drawImage(cv,c.x-16.5,c.y-17.25,33,27);
    }
  }
};
