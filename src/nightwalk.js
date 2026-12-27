// 在原來的草叢間穿行。座標是地圖格，不改原本的碰撞和地下貓道。
const NightWalk81 = {
  paths: [
    {key:'ivy',name:'常春藤小徑',a:[2,7],b:[3,17],clue:'花店左下方的矮籬',end:'王太太屋後'},
    {key:'dew',name:'露珠洞',a:[9,17],b:[13,26],clue:'林家院子左下角',end:'花圃右下角'},
    {key:'bank',name:'河風隧道',a:[5,27],b:[2,38],clue:'王太太家南側',end:'河堤路燈旁'}
  ],
  watches: [
    {id:'lin',name:'林先生',spots:[[6.4,13.4,'林家門前'],[8.4,20.8,'花圃北側'],[6.2,26,'王家院外']]},
    {id:'bo',name:'阿伯',spots:[[9.5,35.4,'阿伯家門口'],[11.5,33.4,'曇花旁']]},
  ],
  sky: {
    fog:['薄霧','鄰居的視距縮短了。靠近燈光時，還是要留意腳步聲。'],
    storm:['雷雨','閃電過後的兩秒，雷聲會蓋過花喵的腳步聲。'],
    typhoon:['避風處','強風來時往牆邊靠。躲進草叢，或貼著迎風面的牆就能避風。'],
    full:['曬月光','在開闊處停下腳步，月光就會慢慢累積。']
  },
  forecast(run,rules,ev) {
    if (ev?.rare==='fullmoon') return 'full';
    if (ev?.id==='typhoon') return 'typhoon';
    if (rules.event==='rain') return 'storm';
    if ((run.month||1)>1 && (!rules.event || rules.event==='clear')) return 'fog';
    return '';
  },
  learned(run,w) {
    const a = run.routes81?.[w.id];
    if (!Array.isArray(a)) return null;
    let best = null, high = 1;
    w.spots.forEach((spot,i)=>{ if (a[i]>high) { best=spot; high=a[i]; } });
    return best;
  },
  hint(run) {
    return this.watches.map(w=>{
      const fave=this.learned(run,w);
      return fave ? w.name+'今晚會折返查看'+fave[2]+'。' : '';
    }).join('');
  },
  brief(run,n,rules,ev) {
    const id=this.forecast(run,rules,ev), note=this.hint(run);
    const clue = !run.paths81?.ivy && n===1 ? '金色螢光帶你走捷徑，粉紅色通往祕境。暫停可看祕境地圖。' : '';
    if (!id && !note && !clue) return '';
    return `<div class="event ev-x"><b>${id?this.sky[id][0]:'巷口消息'}</b><span>${id?this.sky[id][1]:''}${note}${clue}</span></div>`;
  },
  init(sc) {
    const id=this.forecast(sc.run,sc.rules,sc.nev);
    sc.weather81={id,age:0,next:6,flash:0,strike:0,mask:0};
    if (id==='fog') sc.visMult *= .72;
    sc.watch81=this.watches.map(w=>({w, learned:this.learned(sc.run,w), seen:new Set(), checked:false}));
    // 記住常走的巷口。沿既有、可通行的路折返，不穿牆、不傳送。
    for(const a of sc.watch81){
      const npc=sc[a.w.id];
      if(!npc?.route?.length)continue;
      npc.normal84 ||= npc.route.slice();npc.route=npc.normal84.slice();
      if(!a.learned)continue;
      if(a.w.id==='lin'){
        const x=npc.route[2][0],y=clamp(a.learned[1],15,35)*TS;
        npc.route.splice(3,0,[x,y],[x,y-1.3*TS],[x,y]);
      }else{
        const near=a.learned[1]>34?3:1;
        npc.route.splice(near+1,0,npc.route[near-1],npc.route[near]);
      }
    }
    sc.pathWait81=0;
  },
  step(sc,dt) {
    if (sc.zone || !sc.weather81 || sc.mode!=='play') return;
    const w=sc.weather81, c=sc.cat;
    sc.pathWait81=Math.max(0,sc.pathWait81-dt);
    w.age+=dt;
    if (w.id==='storm' || w.id==='typhoon') {
      w.flash=Math.max(0,w.flash-dt/.65);
      w.mask=Math.max(0,w.mask-dt);
      if (w.age>=w.next) {
        w.next=w.age+10+Math.random()*8; w.flash=1; w.strike++;
        if (w.id==='storm') w.mask=2.4;
      }
    }
    if (w.id==='full' && sc.mn && !sc.mn.rush && !c.moving && !c.home && !c.hidden && !c.jump && !c.box && !sc.waiting)
      moonGauge(sc,dt*3);
    for (const a of sc.watch81) {
      const npc=sc[a.w.id], p=a.learned;
      if (!c.hidden && !c.top && !c.home && !c.box && !c.jump && c.moving) {
        a.w.spots.forEach(([x,y],i)=>{
          if (dist(x*TS,y*TS,c.x,c.y)<1.45*TS) a.seen.add(i);
        });
      }
      // 只在巡邏途中轉頭一次，不修改警戒值或隔牆追蹤花喵。
      if (!p || a.checked || npc?.state!=='route' || npc.hidden || sc.lookUp || w.age<3) continue;
      const dx=p[0]*TS-npc.x,dy=p[1]*TS-npc.y;
      if (Math.hypot(dx,dy)>3.5*TS) continue;
      a.checked=true;
      npc.state='look'; npc.lookT=2.6; npc.lookBase=Math.atan2(dy,dx); npc.setEmote('q',1);
    }
  },
  finish(sc) {
    const routes=sc.run.routes81 || (sc.run.routes81={});
    for (const a of sc.watch81 || []) {
      const prev=routes[a.w.id] || [];
      routes[a.w.id]=a.w.spots.map((_,i)=>clamp((Number(prev[i])||0)+(a.seen.has(i)?1:-1),0,3));
    }
  },
  entrance(sc) {
    const c=sc.cat;
    if (sc.zone || sc.mode!=='play' || c.top || c.und || c.jump || c.box || !c.hidden || sc.grab || sc.pathWait81>0) return;
    const tx=Math.floor(c.x/TS), ty=Math.floor((c.y-2)/TS);
    for (const p of this.paths) {
      if (p.a[0]===tx && p.a[1]===ty) return {p, dest:p.b};
      if (p.b[0]===tx && p.b[1]===ty) return {p, dest:p.a};
    }
  },
  travel(sc) {
    const route=this.entrance(sc); if (!route) return;
    const {p,dest}=route,c=sc.cat,x=(dest[0]+.5)*TS,y=(dest[1]+.5)*TS+2;
    if (c.hits(sc,x,y)) { UI.toast('另一頭被擋住了，今晚先繞路吧。'); return; }
    const paths=sc.run.paths81 || (sc.run.paths81={});
    if (sc.waiting) sc.stopWait();
    c.x=x; c.y=y; c.inv=Math.max(c.inv||0,.85); c.hidden=true; c.home=false;
    sc.pathWait81=.85; sc.snapCam=true; sc.target=null;
    SFX.play('door'); UI.setAction(null);
    sc.fx.text(x,y-10,'沙沙…','#aaf3cd');
    UI.toast((paths[p.key]?'穿過':'發現捷徑・')+p.name+'　抵達'+(dest===p.a?p.clue:p.end),2800);
    paths[p.key]=true;
  },
  notes(back) {
    const run=G.run, found=run.paths81||{}, w=G.scene?.weather81;
    const acts={listen:'轉耳聽聲',sniff:'聞花',tense:'伏低身體',shake:'甩水',groom:'洗臉',stretch:'伸懶腰',jump:'跳躍'};
    const friends=catNotes81(run);
    UI.modal(`<p class="eyebrow">花店巷口・第${cn(run.month)}個月</p><h2>夜行筆記</h2>
      ${w?.id?`<section><h3>${this.sky[w.id][0]}</h3><p>${this.sky[w.id][1]}</p></section>`:''}
      <section><h3>草叢捷徑　${this.paths.filter(p=>found[p.key]).length} / 3</h3>
      <p>找到螢火蟲，走進草叢按「探路」。兩端都能進出。</p>
      ${this.paths.map(p=>found[p.key]?`<h4>${p.name}</h4><p>${p.clue} ↔ ${p.end}</p>`:`<p>◇ 未探索　${p.clue}</p>`).join('')}</section>
      <section><h3>鄰居的習慣</h3><p>${this.hint(run)||'鄰居還沒記住你的路線。'}連續幾晚走同一條路，鄰居會多看幾眼。換條路走就能讓他們慢慢忘記。</p></section>
      <section><h3>花喵觀察日誌</h3><p>${Object.entries(acts).map(([k,n])=>(run.instinct81?.[k]?'◆ ':'◇ ')+n).join('　')}</p></section>
      <section><h3>夥伴　${friends.filter(f=>f.unlocked).length} / ${friends.length}</h3>
      ${friends.map(f=>`<h4>${f.unlocked?'◆':'◇'} ${esc(f.name)}・${esc(f.trait)}</h4><p>${esc(f.effect)}</p>`).join('')}</section>`,
      [{label:'返回',primary:true,onClick:back}],{cls:'folio81',pause:true,cancel:0});
  }
};
{
  const find=NightScene.prototype.findTarget, action=NightScene.prototype.onAction;
  NightScene.prototype.findTarget=function() {
    find.call(this);
    const r=NightWalk81.entrance(this);
    if (!r || ['loot','leave','home'].includes(this.target?.kind)) return;
    this.target={kind:'shortcut81',ref:{x:this.cat.x,y:this.cat.y}};
    UI.setAction(this.run.paths81?.[r.p.key]?'穿越':'探路');
  };
  NightScene.prototype.onAction=function() {
    if (this.target?.kind==='shortcut81') return NightWalk81.travel(this);
    return action.call(this);
  };
}

function weatherLight81(sc,F,env) {
  const w=sc.weather81;
  if (!w || sc.zone) return;
  if (w.id==='fog') {
    env.fog=[GL3.dist+.35,GL3.dist+6.6]; env.fogCol=[.12,.17,.27];
    env.mist=[.22,.31,.38,.62+.07*Math.cos(w.age*.35)];
  } else if (w.id==='full') {
    env.amb=[.135,.17,.26]; env.sunCol=[.41,.48,.68];
    env.mist=[.16,.2,.36,.16];
  } else if (w.flash>0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const k=w.flash*w.flash;
    env.sunCol=env.sunCol.map(v=>v+k*.34);
    env.amb=env.amb.map(v=>v+k*.12);
  }
  for (const path of NightWalk81.paths) for (const [x,z] of [path.a,path.b]) {
    if (Math.abs(z-sc.cat.y/TS)>10) continue;
    const seen=sc.run.paths81?.[path.key];
    for (let i=0;i<3;i++) {
      const t=w.age*1.7+2.1*i+x;
      const px=x+.5+Math.cos(t)*.28, py=.62+.15*Math.sin(t*1.5), pz=z+.55+.2*Math.sin(t);
      const col=seen?[.42,1,.86,.84]:[1,.88,.32,.91];
      glowQuad(F.glow,px,py,pz,.095,col);
      glowQuad(F.glow,px,py,pz,.26,[col[0],col[1],col[2],.24]);
    }
  }
}
