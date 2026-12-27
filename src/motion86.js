// 肢體表演只讀遊戲位置。角度與手勢送到骨架，不改角色的路徑、視線判定或互動計時。
const Motion86={
  // 選色不改 TAB，其他貓套用自己的色盤時不會染上主角色。
  refreshCoat(){
    const r=G.scene?.cat?.rig;
    if(r){r.info=null;r.gk=null;}
    return coatNow();
  },
  chores:{
    meiling:['water86','sweep86','reach86','tea86'],
    wang:['water86','tea86','reach86'],
    lin:['reach86','sweep86','tea86'],
    bo:['tea86','water86','reach86'],
    chief:['sweep86','reach86'],
    butler:['water86','sweep86'],
    aunt:['water86','tea86']
  },
  length:{reach86:3.35,tea86:3.1,sweep86:3.7,water86:3.45},
  area(root){
    if(!root?.cat||!['night','day'].includes(root.kind)||G.paused||Film.on)return;
    const a=root.zone?.isHome?root.zone:root;
    if(a.mode!=='play'||a.zone||a.cute||a.held||a.card||a.tr||a.focus||a.cutin||a.gone||a.cat.play)return;
    return a;
  },
  // 事件一發生就記下聲源當時的位置。近處腳步優先於遠處的環境音。
  hear(root,source,important=false){
    const a=this.area(root);
    if(!a||!source||source===a.cat||source.hidden||!Number.isFinite(source.x+source.y))return;
    const c=a.cat,dx=source.x-c.x,dy=source.y-c.y,d=Math.hypot(dx,dy)/TS;
    if(d<.15||d>6.7||c.box||c.und||c.bed)return;
    const strength=(important?1:.68)*(1-d/8.7);
    const old=c.sound86;
    if(old?.area===a&&old.age<.25&&old.strength>strength+.04)return;
    c.sound86={area:a,a:Math.atan2(dy,dx),strength,age:0};
  },
  tick(root,dt){
    if(!root?.cat||!(dt>0)||G.paused)return;
    const a=this.area(root),c=root.cat;
    if(c.sound86&&(!a||c.sound86.area!==a||(c.sound86.age+=dt)>.84))c.sound86=null;
    c.gaze86=null;
    if(!a)return;
    const day=a.kind==='day',people=day?a.people:nightFolk(a);
    const social=!c.hidden&&!c.box&&!c.und&&!c.jump&&!c.climb&&!c.bed&&!c.life83?.act&&
      (!c.pose||c.pose==='loaf')&&!c.senses81?.tense&&!c.senses81?.shake&&!c.senses81?.sniff;
    const target=c.life83?.target;
    for(const h of people||[]){
      if(!h||!h.key)continue;
      const dx=c.x-h.x,dy=c.y-h.y,d=Math.hypot(dx,dy)/TS;
      if(h.hidden||!(d<8)||h.film||h.bubble||h.moodT>0||h.hold||h.deco||h.umbUp||h.shutEye||
        h.state==='chase'||h.state==='alert'||h.state==='investigate'||h.susp>.15||h.sitK>0||
        h.lookAng!=null||h.turning>0||h.shop?.carry||h.shop?.carryB||h.shop?.outB){
        if(h.motion86){h.motion86.job=null;h.motion86.meeting=0;h.motion86.wait=.8;}
        continue;
      }
      const m=h.motion86||(h.motion86={wait:h===a.meiling ? 1.5 : .62,n:0,meeting:0,cool:0});
      m.cool=Math.max(0,m.cool-dt);
      // 只在貓也注意到對方時回看，隔牆、藏好、追趕時不洩漏位置。
      const look=social&&target?.obj===h&&d<2.9&&d>.18&&
        Math.abs(wrapA(target.a-(c.rig?.psi??DIR_ANG[c.dir]??0)))<2.35&&
        Math.abs(wrapA(Math.atan2(dy,dx)-(h.ang??DIR_ANG[h.dir]??0)))<1.95&&
        (day||(a.isHome ? !!a.seen(h) : !!h.eye&&!!a.canSee?.(h)));
      if(look&&!m.cool){
        m.meeting+=dt;
        if(m.meeting>.1&&m.meeting<2.45){
          m.a=Math.atan2(dy,dx);
          m.up=clamp(Math.atan2((c.h||0)-1.17,d),-1.05,.65);
          m.job=null;m.wait=2;
          c.gaze86=m;
        }
        if(m.meeting>=2.45){m.cool=2.1;m.meeting=0;}
      }else m.meeting=0;
      if(m.meeting>.1)continue;
      const list=this.chores[h.key];
      if(!list||h.moving||h.path?.length||h.shop||d>6||h.state==='pet'||h.state==='gohome'||a.hide&&!a.hide.done){
        m.job=null;m.wait=Math.max(m.wait,.5);continue;
      }
      if(m.job){
        m.t+=dt;
        if(m.t>=this.length[m.job]){m.job=null;m.wait=4.2+(m.n%3)*.83;}
      }else if((m.wait-=dt)<=0){
        m.job=list[m.n++%list.length];m.t=0;
      }
    }
  },
  // 走路時手部維持原動作。頭部朝向只在這次繪製生效。
  human(h,W){
    const m=h?.motion86;
    if(!m||h.film||h.bubble||h.moodT>0||h.hold||h.deco||W.talk!=null||W.look!=null||h.hidden||Film.on)return;
    if(m.meeting>.1){
      const w=smooth(clamp((m.meeting-.1)*3.8,0,1))*smooth(clamp((2.45-m.meeting)*3,0,1));
      W.look=W.psi+wrapA(m.a-W.psi)*w;W.lookY=m.up*w;W.cam=.035;
      if(!W.moving&&w>.55&&h.key==='meiling')W.face='smile';
    }else if(m.job&&!W.moving&&this.chores[h.key]){
      W.gest=m.job;
      W.face=m.job==='sweep86'?'calm':'smile';
      W.cam=.08;
    }
  },
  cat(c,r,q,opt,walking,dt){
    if(c.play||c.climb||c.spin!==undefined||c.box||c.und||c.greet82||c.bed||c.life83?.act||c.senses81?.shake)return;
    const direct=()=>opt.direct||(opt.direct={});
    const carry=c.carry?.length||0;
    if(c.jump){
      const j=c.jump;
      if(j.flight===0){
        const k=smooth(clamp(j.t/Math.max(.01,Math.min(.08,j.dur*.18)),0,1));
        const load=k*clamp(.7+(j.hopPx||14)/42+carry*.045,.66,1.4);
        q.py=9.5-load*2.85;q.cy=10.6-load*1.83;
        q.px=(q.px??-8.4)-1.05*load;q.cx=(q.cx??7)-.7*load;q.arch=(q.arch??2.2)+.71*load;
        q.np=(q.np??.64)+.12*k;q.tb=.62-.54*k;q.tk=.34;q.ef=.09+.18*load;
        q.pu=Math.max(q.pu||0,.94);r.pressH83=.43+.5*k;
        Object.assign(direct(),{px:47,cx:47,py:49,cy:49,tb:34});
      }else if(j.flight>0){
        const k=j.flight,extend=Math.sin(Math.PI*Math.min(1,k*3.2)),brace=smooth(clamp((k-.68)/.32,0,1));
        q.arch=(q.arch||0)-.55*extend+.45*brace;
        q.tb=(q.tb||0)+.43*brace-.18*extend;q.hp=(q.hp||0)-.085*brace;
        q.ef=.29-.21*brace;
      }
      return;
    }
    if(r.landT>0||r.pressF83>.05||r.pressH83>.05){
      const f=r.pressF83||0,b=r.pressH83||0,load=1+.045*carry;
      q.cx=(q.cx||0)+.68*f*load;q.px=(q.px||0)+.61*b*load;
      q.np=(q.np||0)-.09*f+.14*b;q.hp=(q.hp||0)-.07*f+.09*b;
      q.tb=(q.tb||0)+.35*f-.25*b;
      q.ef=.27*f;q.eo=Math.min(q.eo??1,1-.23*f);
      Object.assign(direct(),{tb:28,hp:24,np:26});
      return;
    }
    if(c.pose&&c.pose!=='loaf'||r.rise>0)return;
    const sound=c.sound86;
    if(sound){
      const theta=wrapA(sound.a-r.psi-(r.q.hy||0)),side=Math.sin(theta),behind=Math.max(0,-Math.cos(theta));
      const w=smooth(clamp((.84-sound.age)/.48,0,1))*Math.min(1,sound.strength*1.8);
      const near=.12+1.33*behind;
      const lag=.48+.52*smooth(clamp(sound.age/.105,0,1));
      q.el=lerp(q.el||0,clamp(near-side*1.28,-.33,1.51),w*(side>0?lag:1));
      q.er=lerp(q.er||0,clamp(near+side*1.28,-.33,1.51),w*(side<0?lag:1));
      Object.assign(direct(),{el:21,er:21});
      if(!c.gaze86&&!c.carry?.length&&!c.senses81?.sniff){
        q.gx=lerp(q.gx||0,side*.88,w*.72);
        q.hr=(q.hr||0)+side*w*.13;
        if(!walking)q.hy=(q.hy||0)+side*w*.17;
      }
    }
    const t=c.t||0,mood=c.life83?.mood,alert=mood==='alert'||c.senses81?.tense||c.warn;
    if(c.gaze86&&!walking&&!carry){
      const u=c.gaze86.meeting;
      q.eo=Math.min(q.eo??1,1-.85*Math.exp(-Math.pow((u-.88)/.165,2)));
      q.hr=(q.hr||0)+.096*Math.sin(Math.min(1,u/1.8)*Math.PI);
      direct().eo=23;
    }
    if(c.senses81?.sniff||(q.cy??14)<8||(!walking&&c.act)||!c.life83&&!c.feel84)return;
    const turn=walking?clamp((r.turnRate||0)/7,-1,1):0;
    const last=r.swing86||0;
    r.swing86=lerp(last,turn,1-Math.exp(-dt*8));
    const release=clamp(last-turn,-.9,.9);
    const flick=alert?Math.sin(13*t)*.21:
      mood==='curious'?Math.sin(t*8)*Math.pow(Math.max(0,Math.sin(t*2.4)),3)*.27:
      mood==='trust'?.14*Math.sin(3*t):0;
    q.ty=clamp((q.ty||0)-.2*turn+.28*release+flick,-1.55,1.55);
    q.tb=clamp((q.tb||0)+(alert?-.07:mood==='trust'?.19:.03)-.09*Math.abs(turn),-.45,1.51);
    q.tk=clamp((q.tk||0)+(alert?.13*Math.sin(t*11):mood==='trust'?.24:.08*Math.cos(3*t)),.04,1.27);
  }
};

// 與現有手臂 IK 共用同一組手部目標。先移動重心，舉高手或端起茶杯，再收回。
{
  const rise=(t,a,b)=>smooth(clamp((t-a)/(b-a),0,1));
  const envelope=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
  GEST.reach86=t=>{
    const l=envelope(t,.14,1.1,2.38,3.16),r=envelope(t,.25,1.23,2.19,3.07);
    const bend=Math.sin((t-1)*3.1)*Math.min(l,r);
    return {L:[1.4+6*Math.sin(l*Math.PI),15.6+29*l,-9-5*l-7*Math.sin(l*Math.PI)],
      R:[1.4+6*Math.sin(r*Math.PI),15.6+29*r,9+5*r+7*Math.sin(r*Math.PI)],
      hL:'open',hR:'open',sh:r*.79,ln:-.12*r,hp:.18*l,sd:.1*bend,hr:-.16*bend,py:.66*l};
  };
  GEST.tea86=t=>{
    const up=envelope(t,.38,1.2,1.95,2.82),sip=envelope(t,1.14,1.52,1.85,2.24);
    return {R:[7.3+1.1*up,19.4+12.4*up,6-4.9*up],L:[5.5+2*up,18.1+9.3*up,-6+4*up],
      hp:-.16+.2*up+.1*sip,ro:1,lo:1,sh:.24*up,gy:-.48*up,prop:'cup86',sip,t};
  };
  GEST.sweep86=t=>{
    const w=envelope(t,.08,.54,3.03,3.59),s=w*Math.cos((t-.48)*5.5);
    return {R:[8.6,20.6,3.9+s*3],L:[7,27.4,-1.6-s*2],
      tw:s*.16,sd:-.094*s,py:-.9*w,ln:.26*w,hp:-.16*w,gy:-.58*w,
      ro:1,lo:1,prop:'brush86',s,t};
  };
  GEST.water86=t=>{
    const w=envelope(t,.4,1.13,2.53,3.16),s=Math.sin(t*2.4)*w;
    return {L:[8.6+3*w,18.8+2*w,-3],R:[8.4+3*w,23+2*w,4.7],
      ro:1,lo:1,tw:s*.15,hp:-.23,gy:-.5,ln:.15*w,prop:'can86',w,t};
  };
  const line=(g,a,b,k,c)=>{g.strokeStyle=c;g.lineWidth=k;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();};
  // 道具取自解算後的真實手部位置，旋轉人物時仍朝身體前方。小尺寸沿用角色離屏快取。
  const prop=(name,draw)=>{
    MPROP[name]=(g,J,H)=>{
      const opacity=envelope(H.t,.05,.35,Motion86.length[H.prop==='cup86'?'tea86':H.prop==='can86'?'water86':'sweep86']-.42,
        Motion86.length[H.prop==='cup86'?'tea86':H.prop==='can86'?'water86':'sweep86']-.05);
      if(!(opacity>0))return;
      g.save();g.globalAlpha*=opacity;g.lineCap='round';g.lineJoin='round';
      draw(g,J,H,J.pj(J.arms[0].h),J.pj(J.arms[1].h));
      g.restore();
    };
  };
  prop('cup86',(g,J,H,L,R)=>{
    g.translate(R[0],R[1]-2);g.rotate(.27*H.sip*(J.F[0]<0?-1:1));
    g.fillStyle='#fbdfae';g.strokeStyle='#432f44';g.lineWidth=1.25;
    CM.rr(g,-3.3,-2,6.6,5.5,1.6);g.fill();g.stroke();
    _ell(g,0,-2,3.9,1.55,'#47313f');_ell(g,0,-2,2.8,.8,'#bc652e');
    line(g,[-2.65,.7],[2.65,.7],1,'#408784');
    for(let i=0;i<2;i++){
      const p=(H.t*.95+i*.5)%1,x=-1+i*1.8+Math.sin(H.t*6+i)*.65;
      line(g,[x,-3-5*p],[x+.65,-5-5*p],.58,'rgba(255,247,213,'+(.61*(1-p))+')');
    }
  });
  prop('brush86',(g,J,H,L,R)=>{
    const through=V3.sub(J.arms[1].h,J.arms[0].h);
    const reach=clamp((J.arms[1].h[1]-3.1)/Math.max(2,-through[1]),.3,3);
    const foot=V3.add(J.arms[1].h,through,reach);
    foot[1]=3.1;
    const a=J.pj(foot),b=[L[0]+(L[0]-R[0])*.84,L[1]+(L[1]-R[1])*.84];
    line(g,b,a,2.28,'#55384c');line(g,b,a,1.16,'#e2ae6f');
    for(let i=-4;i<=4;i++){
      line(g,[a[0]+i*.43,a[1]-1],[a[0]+i*1.16-H.s,a[1]+2.23-.055*i*i],1.36,i%2?'#e9b75d':'#bd7d4a');
    }
    line(g,[a[0]-2,a[1]-1],[a[0]+2,a[1]-1],1.68,'#a84d44');
  });
  prop('can86',(g,J,H,L,R)=>{
    const x=(L[0]+R[0])*.5,y=(L[1]+R[1])*.5+1.15;
    const dir=J.F[0]<0?-1:1,spout=[x+dir*(9+1.6*H.w),y-5+6*H.w];
    line(g,[x,y+.55],spout,3.4,'#1a434c');line(g,[x,y+.55],spout,1.8,'#64d9c5');
    _ell(g,spout[0],spout[1],1.5,2,'#e4bd68',dir*.38);
    g.save();g.translate(x,y);g.rotate(H.w*dir*.37);
    g.strokeStyle='#204e52';g.lineWidth=1.52;g.beginPath();g.arc(0,-3,3.3,Math.PI,2*Math.PI);g.stroke();
    g.fillStyle='#5fc5ac';CM.rr(g,-4.2,-3.2,8.4,6.7,1.15);g.fill();g.stroke();
    line(g,[-2.6,-1.25],[2.5,-1.25],.89,'#cfefe1');g.restore();
    const fall=Math.max(0,-spout[1]-1);
    for(let i=0;i<9;i++){
      const u=(H.t-.84-i*.12)*2.3;
      if(u<0||H.t>2.64+i*.04)continue;
      const t=u%1;
      if(H.w>.4)_ell(g,spout[0]+dir*(3*t+(i%3-1)*t*2),spout[1]+fall*t*t,.51,.87,'#b0edff',-.2*dir);
    }
  });
}
{
  const originalCoat=coatNow;
  let silver;
  coatNow=function(){
    const p=originalCoat();
    if(!p.main||TOON_PREFIX||G.run?.life86?.coat!==1)return p;
    if(!silver||silver.long!==p.long){
      silver={...p,key:'silver86-'+p.key,silver86:true,kind:'tabby',
        out:'#283140',fur:'#819ebc',furL:'#c6dfea',furD:'#516a87',stripe:'#2f4058',
        white:'#fffaf1',whiteS:'#c4d9e5',nose:'#ec999d',noseD:'#995468',
        eye:'#84e0cb',eyeD:'#176175',ear:'#f6a9a2',whisker:'#f6ffff',
        belly:'#dceaf2',bellyL:'#f4fbfd',chest:'#fffcf2',spine:'#33465f',
        sole:'#e6ccd4',tailC:'#8ca3c2',tip:'#2f4058',earB:'#485f7e',
        inner:'#c4818c',paw:'#eff9f9',rim:'#283140',brow:'#e7f2f9'};
    }
    return silver;
  };
  const sound=SFX.at;
  SFX.at=function(name,source,height,preview,channel){
    if(!preview&&source)Motion86.hear(G.scene,source,channel==='people'||name==='bark'||name==='door'||name==='ex');
    return sound.apply(this,arguments);
  };
  const motion=Paws84.motion;
  Paws84.motion=function(c,r,q,opt,walking,dt){
    motion.call(this,c,r,q,opt,walking,dt);
    Motion86.cat(c,r,q,opt,walking,dt);
  };
  const drive=ManRig.prototype.drive,act=ManRig.prototype.act;
  ManRig.prototype.drive=function(h,night){
    this.actor86=h;
    try{return drive.call(this,h,night);}
    finally{this.actor86=null;}
  };
  ManRig.prototype.act=function(dt,W){
    if(this.actor86)Motion86.human(this.actor86,W);
    return act.call(this,dt,W);
  };
}
