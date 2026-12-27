// 時間與動作只存在場景。暫停、拍照不會讓花喵多跑幾步。
const Ambient85 = {
  tick(sc,dt) {
    if(!sc?.cat || !(dt>0) || G.paused || sc.zone || sc.isHome ||
       sc.kind!=='day' && sc.kind!=='night')return;
    const c=sc.cat,s=c.life83;
    sc.elapsed85=(sc.elapsed85||0)+dt;
    if(sc.kind!=='day' || !s?.fly)return;
    const f=s.fly;
    f.clock85=s.time;
    if(f.play85 && !s.act)this.release(f);
    if(!s.act && s.time>=(s.retry85||0) && s.still>=1.6 && !s.near && f.awake &&
       Math.hypot(f.x-c.x,f.y-c.y)<2.8*TS && this.free(sc,c)) {
      // 原本的待機循環仍然照順序播放。蝴蝶只在兩段動作之間邀玩。
      s.retry85=s.time+2;
      const a=this.path(sc,c,f);
      if(a){s.act=a;s.retry85=s.time+32;}
    }
    if(s.act?.name==='flutter85'){
      if(this.free(sc,c) && this.follow(sc,c,f,s.act))return;
      s.act=null;s.still=0;
    }
    if(f.play85)this.release(f);
  },
  free(sc,c) {
    return sc.mode==='play' && !sc.focus && !sc.hold84 && !sc.cutin && !sc.card && !sc.held &&
      !sc.dog && !sc.bubbles?.length && (!sc.hide || sc.hide.done) && !sc.target && !Film.on &&
      !c.moving && !c.play && !c.box && !c.jump && !c.und && !c.carry.length && !c.greet82 &&
      !c.bed && !c.tight && !c.top && !c.hidden && !c.climb && (!c.pose || c.pose==='loaf') &&
      !(c.h>0) && !c.senses81?.tense && !c.rig?.danger && typeof c.hits==='function' &&
      typeof sc.solid==='function' && !Input.stick && Input.vector().mag<=0.15;
  },
  clear(sc,c,x,y) {
    if(c.hits(sc,x,y))return false;
    for(const p of sc.people || [])if(!p.hidden &&
      Math.hypot(p.x-x,p.y-y)<(p===sc.meiling?1.5:.88)*TS)return false;
    return true;
  },
  // 先找一小段真的能跑的地板，櫃檯或花架後面不抄近路。用相同路徑回到原位。
  path(sc,c,f) {
    const dir=Math.atan2(f.y-c.y,f.x-c.x);
    for(const length of [1.48,1.07])for(const d of [0,.54,-.54,1,-1]) {
      const angle=dir+d, dx=Math.cos(angle),dy=Math.sin(angle), span=length*TS;
      let pass=true;
      for(let i=0;i<=12;i++){
        const u=span*i/12;
        if(!this.clear(sc,c,c.x+dx*u,c.y+dy*u)){pass=false;break;}
      }
      if(pass)return {name:'flutter85',t:0,len:3.72,angle,dx,dy,span,
        x:c.x,y:c.y,from:[f.x,f.y,f.h],lift:0,along:0};
    }
    return null;
  },
  release(f) {
    // 避免離開追逐時突然跳回先前的花架。
    f.play85=false; f.resume85=f.clock85; f.age=5.5; f.from=[f.x,f.y,f.h]; f.trip|=1;
  },
  follow(sc,c,f,a) {
    const t=a.t, step=(l,h)=>smooth(clamp((t-l)/(h-l),0,1));
    const stalk=step(.49,1.11),leap=clamp((t-1.17)/.49,0,1),home=step(2.41,3.43);
    const along=a.span*(.39*stalk+.61*leap-home), x=a.x+along*a.dx,y=a.y+along*a.dy;
    // 有客人穿越或玩家已經接手，立刻留在碰撞合法的位置。
    if(Math.hypot(c.x-(a.x+a.along*a.dx),c.y-(a.y+a.along*a.dy))>.05)return false;
    const n=Math.max(1,Math.ceil(Math.abs(along-a.along)/1.4));
    for(let j=1;j<=n;j++)if(!this.clear(sc,c,lerp(c.x,x,j/n),lerp(c.y,y,j/n)))return false;
    c.x=x;c.y=y;a.along=along;a.lift=4*leap*(1-leap)*.31;
    const retreat=step(1.52,2.84),bend=Math.sin(Math.PI*retreat);
    const advance=TS*(.84+.047*Math.sin(8*t)-.24*step(.78,1.29)+.28*step(1.51,1.71))+
      a.span*(.42*stalk+.58*step(1.05,1.77));
    const chase=lerp(advance,-.86*TS,retreat), arc=(.12*Math.sin(6.7*t)+.61*bend)*TS;
    const u=step(0,.45);
    f.x=lerp(a.from[0],a.x+chase*a.dx-arc*a.dy,u);
    f.y=lerp(a.from[1],a.y+chase*a.dy+arc*a.dx,u);
    f.h=lerp(a.from[2],.65+.075*Math.sin(9*t)+.24*step(.99,1.41)+.52*bend-.18*home,u);
    f.play85=f.awake=true; f.phase=Math.round(4.5+4.5*Math.sin(36*t));
    a.to=Math.atan2(f.y-y,f.x-x);
    a.up=Math.atan2(f.h-.5-a.lift,Math.max(.36,Math.hypot(f.x-x,f.y-y)/TS));
    return true;
  },
  flutter(a) {
    const t=a.t, go=smooth(clamp((t-1.87)/.56,0,1)),psi=a.angle+Math.PI*go;
    const side=clamp(wrapA(a.to-psi),-1.2,1.2), opt={k:1.46,turn:17,chase83:true};
    const head={hy:side*.78,ny:side*.36,hp:clamp(a.up*.81,-.22,.72),
      gx:side*.87,gy:clamp(a.up*1.48,-.7,1),er:-.18,el:-.13,cam:0,pu:1,eo:1.1};
    let goal;
    if(t<.49) {
      goal=cposeQ('crouch',{...head,wig:t>.18?1:0,tk:.44,tb:.27,hr:.16});
    } else if(t<1.17 || t>=2.41 && t<3.43) {
      const back=t>=2.41, phase=(back?a.span-a.along:a.along)/(PAW_PX*(back?29:21));
      goal=gaitWalk(phase,1,head,{L:back?29:21,sn:back?0:.92,tr:back?.52:0});
      if(!back){goal.cy-=2.9;goal.py-=1.8;goal.tb=.34;goal.tk=.49;}
      opt.moving=true;opt.direct=LAY_RATE;
    } else if(t<1.66) {
      const k=(t-1.17)/.49,reach=Math.sin(Math.PI*k);
      goal=gaitJump(k,head,.61*a.span/PAW_PX,a.lift*TS/PAW_PX);
      goal.ay+=8.65*reach;goal.ax+=4.81*reach;goal.wa-=.72*reach;goal.hr=-.16*reach;
      opt.moving=true;opt.direct=LAY_RATE;
    } else if(t<1.94) {
      const p=smooth(clamp((t-1.66)/.26,0,1));
      goal=cposeQ('stand',{...head,cy:9.6+3.3*p,py:13.7-2.5*Math.sin(p*Math.PI),
        arch:2.14-p,ax:13.2-4*p,bx:11-3*p,eo:p<.21?.12:1.03,tb:.82,ty:-.55});
    } else if(t<2.41) {
      goal=gaitSpin(go*1.57,{...head,ty:-1.19,tb:.61});opt.moving=true;opt.direct=LAY_RATE;
    } else {
      goal=cposeQ('stand',{...head,hr:.26,tb:1.23,tk:1,ty:.31});
    }
    return {goal,psi,opt};
  },
  // 用同一段骨架片段加上提前吸氣、交替施力、放鬆後的回彈。
  detail(a,q,opt) {
    const t=a.t;
    if(a.name==='yawn'){
      const inhale=keyW([[0,0],[.29,.43],[.75,.95],[1.29,1],[1.65,.46],[1.9,-.28],[2.5,0]],t);
      const open=keyW([[0,0],[.38,.03],[.77,1.23],[1.22,2],[1.5,1.88],[1.74,.22],[1.97,.08],[2.16,0]],t);
      q.mo=open;q.hp=.034+.44*inhale;
      q.cy+=.62*inhale;q.belly+=.065*inhale;q.arch+=.43*inhale;
      q.hr=.105*Math.sin(t*2.8);q.el+=.18*Math.sin(t*4)*inhale;
      q.ty+=.28*Math.sin(t*2.8-1.18);
      if(t>1.68)q.tg=.9*Math.sin(Math.PI*clamp((t-1.68)/.39,0,1));
      if(t>2.13){q.eo=1-.92*Math.exp(-Math.pow((t-2.35)*12,2));q.arc=.22;q.cam=.68;}
      opt.direct={mo:21,tg:24,hp:18,eo:18};
    } else if(a.name==='stretch'){
      const pull=keyW([[0,0],[.47,.25],[1.13,1],[1.71,.88],[1.97,.56],[2.16,0]],t);
      const paw=Math.sin(10*t)*pull, quiver=.17*Math.sin(27*t)*pull;
      q.cx+=pull*.68; q.cy-=.48*pull+quiver;
      q.arch-=.41*pull; q.np-=.13*pull;q.hp+=.08*pull;
      q.ax+=.98*paw; q.bx-=.98*paw;q.rc+=.078*paw;q.cz+=.27*paw;
      q.tb+=.14*pull; q.ty+=.48*Math.sin(3.6*t)*pull;
      if(t>2.4 && t<4.25) {
        const side=t<3.35?1:-1, k=Math.sin(Math.PI*clamp((t-(side>0?2.4:3.35))/.88,0,1));
        q.yp+=.15*side*k;q.rp+=.11*side*k;q.hr-=.11*side*k;
        q.ty+=.51*side*k;q.py-=.57*k;q[side>0?'dy':'ey']+=.44*k;
      }
    } else if(a.name==='groom') {
      q.groom85=t;
      const beat=12.5*t+.37*Math.sin(t*3.08);
      q.hr+=.09*Math.sin(beat-.65);q.rc+=.051*Math.cos(beat);
      q.ty+=.32*Math.sin(2.8*t);q.tk+=.14*Math.sin(4*t);
      if(q.lick){q.eo=.13+.15*Math.cos(beat+.4);q.arc=.26;q.cy+=.27*Math.sin(beat);}
      opt.direct={tg:31,hp:21,hr:17,mo:29};
    }
  },
  // 共用一張翅膀貼圖。以胸部為鉸鏈，左右兩翅各自摺起，轉彎時外側的翅尖更高。
  wing() {
    if(this.wing85)return this.wing85;
    const [img,g]=cvs(128,144);
    g.translate(7,78);
    g.lineJoin=g.lineCap='round';
    for(const front of [false,true]){
      const base=g.createRadialGradient(2,3,2,2,3,111);
      base.addColorStop(0,'#562749');base.addColorStop(.52,front?'#ff8d46':'#37cac3');
      base.addColorStop(.81,front?'#ffcf56':'#92fae8');base.addColorStop(1,'#77407b');
      g.fillStyle=base;g.strokeStyle='#3b273c';g.lineWidth=8;
      g.beginPath();g.moveTo(1,2);
      if(front) {
        g.bezierCurveTo(24,-36,94,-84,108,-66);
        g.bezierCurveTo(123,-45,92,-2,57,2);
      } else {
        g.bezierCurveTo(96,-15,89,34,62,49);
        g.bezierCurveTo(32,65,10,41,1,8);
      }
      g.closePath();g.fill();g.stroke();
      g.save();g.clip();
      g.lineWidth=2.3;g.strokeStyle='#3e234d9c';
      for(let j=0;j<4;j++){
        const a=front?-.88+.29*j:.26+.35*j;
        g.beginPath();g.moveTo(3,2);g.quadraticCurveTo(49,front?-16:11,127*Math.cos(a),127*Math.sin(a));g.stroke();
      }
      g.fillStyle='#fffee8';
      for(const [x,y,r] of front?[[101,-58,4],[98,-41,6],[88,-26,4],[74,-15,4],[57,-9,3]]:[[66,16,4],[61,29,5],[51,39,4],[40,42,3]]){
        g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
      }
      g.restore();
    }
    g.fillStyle='#301a31';
    g.beginPath();g.ellipse(0,0,6,24,0,0,TAU);g.fill();
    g.lineWidth=3;g.beginPath();g.moveTo(0,-17);g.quadraticCurveTo(0,-37,17,-45);g.stroke();
    return this.wing85=img;
  },
  fly(F,f) {
    const t=f.clock85,x=f.x/TS,z=f.y/TS,y=f.h;
    const bank=.32*Math.sin(t*3.8), flap=f.awake?.41+.78*Math.cos((f.play85?36:32)*t):1.17+.12*Math.sin(5*t);
    const shade=.29-.14*clamp(y,0,1);
    for(const side of [-1,1]){
      const b=billboard(this.wing(),x,z,.3,.33,{minLight:[.94,.85,.82],unlit:.49});
      const wing=flap+side*bank*.39, reach=Math.cos(wing)*side;
      const v=b.v, dx=(v[16]-v[0])/.30,dz=(v[18]-v[2])/.30;
      for(let i=0;i<v.length;i+=8){
        const u=(v[i+6]-.054)*.188, w=(.54-v[i+7])*.21;
        const along=u*reach-w*bank, h=w*.81+u*Math.sin(wing),depth=w*.54;
        v[i]=x+dx*along+dz*depth;
        v[i+1]=y+h;
        v[i+2]=z+dz*along-dx*depth;
      }
      b.noShadow=true;b.wing85=true;
      F.sprites.push(b);
      if(f.play85)groundQuad(F.decal,x+.10*reach,y*.12+z,.26,.26,.3*side,[.09,.04,.14,shade],.021);
    }
    if(f.play85){
      glowQuad(F.glow,x,y,z,.35,[1,.63,.24,.21]);
      for(let j=0;j<4;j++){
        const a=t*2+j*2.4,u=(j*.25+t*1.2)%1;
        glowQuad(F.glow,x+.23*Math.cos(a),y-.43*u,z+.15*Math.sin(a),.047,[1,.81,.46,.95*(1-u)]);
      }
    }
  },
  // 同一道風沿街掃過。前緣推開莖葉，後緣短暫回擺；進花店後受牆壁衰減。
  wind(sc,x,z,outdoor=sc.kind==='night') {
    const t=sc.cat.t, storm=sc.weather81?.id==='typhoon', rain=sc.event==='rain';
    const season=seasonIdx(sc.run), direct=sc.nev?.gdir || (season===2?-1:1);
    const force=outdoor?(storm?.26:rain?.151:[.108,.093,.13,.104][season]):
      .025+.036*smooth(clamp((z-7.5)/8,0,1));
    const phase=t*(storm?3.18:1.98)-.82*x*direct-.38*z;
    const surge=Math.pow(.5+.5*Math.cos(.39*phase),3);
    const push=force*(.28+.75*surge+.38*Math.sin(phase)+.10*Math.sin(2.37*phase));
    return [direct*push,force*(.29*Math.sin(phase-.94)+.13*Math.cos(2*t+x)+.26*surge-.15)];
  },
  scene(sc,F,env) {
    const c=sc.cat,night=sc.kind==='night',t=c.t;
    const [wx,wz]=this.wind(sc,c.x/TS,c.y/TS);
    const wet=sc.event==='rain',rich=GL3.q && !GL3.frugal83;
    // 同一時間來源，停下拍照時葉片、草地和影子也停下。
    env.wind85=[wx,wz,t,night?(wet?.17:.12):.04];
    env.time85=t;
    const day=sc.elapsed85 ?? t;
    const cover=.5+.31*Math.cos(t*.39)+.19*Math.cos(t*.63+.91);
    if(!night){
      const late=sc.golden82||0, rise=smooth(clamp(day/69,0,1));
      const season=seasonIdx(sc.run), winter=season===3, summer=season===1;
      const rain=wet || (!sc.evening && sc.run?.lastNight?.event==='rain');
      const strength=(.89+.26*cover)*(rain?.39:1);
      const gold=late+(1-late)*(.3*(1-rise)+(winter?.08:0));
      const slope=lerp(.56-.52*rise,-.61,late);
      const length=lerp((winter?7.62:summer?5.74:6.97)-2.17*rise,7.98,late);
      env.windowLight=slope;
      env.window85=[strength,length,gold,rich?1:0];
      env.sunDir=[slope*.88,.62+.23*rise-.29*late,.62];
      env.sunCol=env.sunCol.map((k,i)=>(k+(.105-.076*i)*(1-late))*(.81+.19*strength));
      env.amb=env.amb.map((k,i)=>k+(.035*(i-1)*rise+.024*(1-i)*gold)*(1-late));
      env.cloud=rich?(rain?.43:.24):0;
      if(env.beams83)for(const b of env.beams83) {
        b.b=[b.a[0]-slope*length*.84,.02,16.3-length*.84];
        b.k=(.113+.063*gold)*strength;
        b.r=1.52;
        if(rich)this.dust(F,b,t,gold);
      }
    }else{
      const dx=env.sunDir[0],azz=env.sunDir[2];
      const strength=sc.weather81?.id==='full'?1.17:wet?.93:1;
      env.sunCol=env.sunCol.map(v=>v*(.90+.19*cover)*strength);
      // 影子落點隨月亮漂移；樹梢的風擺也會微微改變光柱方向。
      if(rich)for(const b of env.beams83||[])if(b.r<0){
        const [x,,z]=b.a,v=this.wind(sc,x,z);
        b.a=[x+v[0],2.5,z+v[1]];
        b.b[0]+=.55*v[0]-.28*dx;b.b[2]+=.55*v[1]-.19*azz;
        b.k*=.72+.45*cover;
      }
    }
    if(rich && F.player && !c.box && !c.und && !c.hidden && !c.top && !c.bed && !sc.zone)
      this.shadow(sc,F,env);
  },
  // 光束裡的金色微塵只附在現有的加法圖層上。各自有淡入和淡出，循環不囤積粒子。
  dust(F,b,t,gold) {
    const [x,y,z]=b.a;
    if(Math.abs(x-R3.cam.x)>8 || R3.cam.z<6)return;
    for(let j=0;j<26;j++){
      const seed=j*3.19+x,life=(seed*.711+t*.136)%1;
      const u=.11+.75*((seed*.91)%1), a=seed*5.189,u2=Math.sin(life*Math.PI);
      const r=(.44+.73*u)*Math.sin(a+.28*t);
      const xx=lerp(x,b.b[0],u)+r+.17*Math.sin(2*seed+t),zz=lerp(z,b.b[2],u)+.26*Math.cos(a);
      const yy=y*(1-u)+(life-.5)*.72+.18*Math.cos(seed*8+t*.73);
      glowQuad(F.glow,xx,yy,zz,.023+.021*Math.cos(seed*4.8)**2,[1,.84-.18*gold,.46,.71*u2*u2]);
    }
  },
  // 接近燈源時由角色的即時畫布投射第二道低對比影子，腳底接觸點固定。
  // 用原始貼圖的透明度保留鬍鬚、耳尖和起跳時伸直的四肢，遠端自然漸淡。
  shadow(sc,F,env) {
    const c=sc.cat,x=c.x/TS,z=c.y/TS+.05,night=sc.kind==='night';
    let light,best=0;
    for(const p of env.points){
      if(p.y<1.05 || p.r<2.25)continue;
      const d=Math.hypot(p.x-x,p.z-z);
      if(d>p.r || d<.35)continue;
      const k=smooth(1-d/p.r)*Math.min(1,(p.c[0]+p.c[1]+p.c[2])*.55)*smooth(clamp((d-.35)/1.1,0,1));
      if(k>best){best=k;light=p;}
    }
    if(!light || best<.021)return;
    const dx=x-light.x,dz=z-light.z,dist=Math.hypot(dx,dz),ux=dx/dist,uz=dz/dist;
    const {v}=F.player, half=Math.hypot(v[16]-v[0],v[18]-v[2])*.48;
    const lift=(c.hop||0)/TS+(c.life83?.act?.lift||0);
    const scale=clamp(dist/(light.y-.25),.33,1.8),height=(v[1]-v[9])*Math.cos(R3.pitch)*scale;
    const flip=(v[6]>v[22]?-1:1)*(uz>0?-1:1);
    const alpha=best*(night?.44:.31)*(1-.63*clamp(lift,0,1));
    const out=F.shadow85=[];
    for(let j=0;j<6;j++){
      const u=v[8*j+6],w=v[8*j+7];
      const h=height*(1-w)+(v[9]*Math.cos(R3.pitch))*scale;
      const off=flip*(u*2-1)*half*(1+.19*(1-w));
      out.push(x+ux*h+uz*off,.018,z+uz*h-ux*off,.065,.044,.13,alpha*(.21+.79*w),u,w);
    }
  }
};
