// 只記遊戲狀態。動畫、WebGL 網格、路徑回呼及音效在場景重建時重新掛接。
const Journey82 = {
  fields:'boxes oranges calls shadowT linWalked boTea boBack wished wishT cuteCombo cuteRetry pathWait81 protected81 gentleN',
  rivalFields:'x y dir t state at trips final hiss skill grab met moving running',
  people:'x y h ang dir t hidden state ri speed lookT lookBase petT returnInside susp barkT cool charmT alarmT torw a timer hops i fade wi next lookA wait friendT beep moving running',
  moon:'drawn wait combo comboT top gauge need ghostCd twinCd count sky rushBest newBest',
  names:['lin','bo','wang','patrol','butler','cam','linCam','dog','stray','white','orange'],
  props(o,names) {
    const x={};
    if(o) for(const k of names.split(' ')) if (typeof o[k]==='boolean' || Number.isFinite(o[k]) ||
        (typeof o[k]==='string' && /^[a-zA-Z0-9_-]{1,30}$/.test(o[k]))) x[k]=o[k];
    return x;
  },
  ready(s) {
    if (this.replacing || !s || s.run!==G.run || s!==G.scene || s.kind!=='night' || s.mode!=='play' || !s.mn || s.time>=s.end || s.zone ||
        s.listening || s.raid || s.grab || s.cute || s.duel || s.jhDuel || s.cat.jump || s.cat.und || s.orange?.busy ||
        s.cat.climb || s.mn.rush || s.pcut || s.lookUp || s.tail?.on || s.viewers.some(v=>v?.state==='alert')) return false;
    if (s.nev?.phase==='on' && ['truck','meteor','temple'].includes(s.nev.id)) return false;
    return !UI.modalOpen || G.paused || UI.cardEl.classList.contains('folio81') || !!UI.cardEl.querySelector('.pause82');
  },
  // 屋內只在貓門交貨時寫入，讀檔回到該戶門外，避免將室內格子套在街道上。
  inside85(s,sent){
    if(!s||s!==G.scene||s.run!==G.run||this.replacing||!s.mn||s.mode!=='zone'||s.time>=s.end||
        s.cute||s.grab||s.raid||s.duel||s.jhDuel||s.cat.jump||!s.zone)return false;
    const z=s.zone;
    if(z.def?.lane85)return 'lane';
    if(z instanceof Expo&&!z.left&&!z.pose&&z.life>0)return 'expo';
    if(sent&&z instanceof Home&&z.D?.alley?.out&&!s.cat.carry.length)return 'home';
    return false;
  },
  save(s,sent=false,options) {
    const inside=this.inside85(s,sent);
    if(!inside&&!this.ready(s)) return;
    try {
      const mid=this.capture(s),z=s.zone;
      if(inside==='home'||inside==='lane'){
        const [x,y]=inside==='home'?z.D.alley.out:Neighborhood85.places[z.def.i].gate;
        Object.assign(mid.cat,{x:x*TS,y:y*TS,dir:'down',h:0,top:false,hidden:false,home:false});
        mid.box=null;
        // 主街出口另存，舊版仍可在入口接續。室內與街道使用不同的座標單位。
        if(inside==='lane')mid.lane87=Neighborhood85.capture87(z);
      }else if(inside==='expo')mid.expo85=z.checkpoint85();
      if(!this.valid(mid)){if(!options?.rollback)Vault81.incomplete871=true;Day84.status(false);return false;}
      const ok=saveGame('night',s.n,mid,undefined,options);
      if (ok) { s.savedAt82=s.time; s.savedCount82=s.deposited.length; }
      s.since82=0;
      return ok;
    } catch(e) { reportErr(e,'night-save'); return false; }
  },
  tick(s,dt) {
    if (s.kind!=='night') return;
    if(s.mode==='zone'&&s.zone?.def?.lane85){
      s.since82=(s.since82||0)+dt;
      if(s.since82>=12){s.since82=0;this.save(s);}
      return;
    }
    if(s.mode!=='play')return;
    s.since82=(s.since82||0)+dt;
    if (s.since82>=20 || (s.deposited.length>(s.savedCount82||0) && s.since82>1) || s.saveSoon82) {
      if (this.ready(s)) { this.save(s); s.saveSoon82=false; s.since82=0; }
    }
  },
  // 尚未跑第一格時沒有抽籤結果。抽過而沒出場用 null，讀檔不能再抽一次。
  captureRival(s) {
    if (!s.rivalInit) return undefined;
    const r=s.rival;
    if (!r) return null;
    return {
      ...this.props(r,this.rivalFields), from:r.from.slice(), path:r.path.map(p=>p.slice()),
      target:s.pots.indexOf(r.target), carry:r.carry.slice(),
      took:s.rivalLog.took.map(f=>({t:f.t,owner:f.owner})), duel:s.rivalLog.duel
    };
  },
  restoreRival(s,r) {
    if (r===undefined) return;
    s.rivalInit=true; s.rival=null;
    if (r===null) return;
    s.rival=Object.assign(new Cat(r.x,r.y),this.props(r,this.rivalFields),{
      speed:30, from:r.from.slice(), path:r.path.map(p=>p.slice()),
      target:s.pots[r.target]||null, carry:r.carry.slice()
    });
    s.rivalLog={duel:r.duel,took:r.took.map(f=>({t:f.t,owner:f.owner}))};
  },
  capture(s) {
    const c=s.cat,m=s.mn,cast={};
    for(const k of this.names) {
      const a=s[k]; if(!a) continue;
      cast[k]=this.props(a,this.people);
      if(Array.isArray(a.path) && a.path.length && k!=='orange' && a.path.every(p=>Array.isArray(p)))
        cast[k].path=a.path.map(p=>[p[0],p[1]]);
    }
    const carried=cat=>(cat?.carry||[]).map(f=>({t:f.t,fresh:f.fresh,owner:f.pot?.owner,idx:f.pot?.idx}));
    const areas={};
    for(const [k,z] of Object.entries(s.zones||{})) if (ZONES[k] && !z.def.secret82 && k!=='market') {
      areas[k]=ZoneSave82.capture(z);
    }
    return {
      time:s.time,end:s.end,event:s.event,cast,areas,
      party:s.party.map(n=>this.props(n,this.people)),
      lights:s.motions.map(m=>Math.max(0,m.on)),
      peaks:s.viewers.map(v=>m.peak.get(v)||0),
      rival:this.captureRival(s),
      legend:s.legend && this.props(s.legend,'bless raid post'),
      dash:Math.max(0,s.dashT||0), linger:Math.max(0,s.lingerT||0),
      listened:LISTEN_WINDOWS.flatMap((w,i)=>s.listened[w.x+','+w.y]?[i]:[]),
      pk:this.props(s.pk,'n t'),
      obstacles:s.ob ? {jams:s.ob.jams, jam:Math.max(0,s.ob.drone?.jam||0),
        friend:!!s.ob.dog?.friend, fragrant:s.pots.findIndex(p=>p.fragrant)} : undefined,
      state:this.props(s,this.fields),cat:this.props(c,'x y dir t top h hidden home noiseT petalT'),
      box:c.box?c.box.t:null,carry:carried(c),orange:carried(s.orange),
      deposited:s.deposited.map(f=>({t:f.t,fresh:f.fresh,owner:f.owner,idx:f.idx,raid:!!f.raid,delivery84:f.delivery84})),
      pots:s.pots.map(p=>[p.t,!!p.avail,!!p.gold,!!p.again,!!p.gone,p.tx,p.ty]),
      used:s.objs.map(o=>!!o.used),stats:{...s.stats},petals:{...s.petalsByType},heat:{...s.heatHit},seen:{...s.seenWith},
      patrol:s.patrolDone||[],watch:s.watch81.map(a=>({seen:[...a.seen],checked:a.checked})),
      moon:this.props(m,this.moon),boons:m.boons.slice(),again:m.again.map(a=>[s.pots.indexOf(a.p),a.t]).filter(a=>a[0]>=0),
      weather:this.props(s.weather81,'age next strike mask'),eventDone:s.nev?.phase==='done',
      secrets:s.excursion82||{}
    };
  },
  valid(m) {
    const obj=v=>v && typeof v==='object' && !Array.isArray(v);
    const num=(x,a=0,b=1e8)=>Number.isFinite(x)&&x>=a&&x<=b;
    const arr=(v,test,max=500)=>Array.isArray(v)&&v.length<=max&&v.every(test);
    const dict=o=>obj(o)&&Object.keys(o).every(k=>/^[a-zA-Z0-9_-]+$/.test(k)&&!(k in Object.prototype)
      && (typeof o[k]==='boolean'||num(o[k],-1000)));
    const point=a=>Array.isArray(a)&&a.length===2&&a.every(v=>num(v,-1000,5000));
    const type=t=>typeof t==='string'&&Object.prototype.hasOwnProperty.call(FLOWERS,t);
    const flower=f=>obj(f)&&type(f.t)&&num(f.fresh,0,1000)&&(f.idx==null||Number.isInteger(f.idx))&&
      (f.owner==null||typeof f.owner==='string'&&/^[a-zA-Z0-9_-]+$/.test(f.owner)&&!(f.owner in Object.prototype));
    const count=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
    const c=m?.cat;
    if(m?.expo85!=null&&!Expo.valid85(m.expo85))return false;
    if(!obj(m)||!obj(c)||!num(c.x,0,15*TS)||!num(c.y,0,54*TS)||!['up','down','left','right'].includes(c.dir)
      ||!num(m.time,NIGHT_START,3000)||!num(m.end,m.time,3000)||!['clear','rain','outage','bbq'].includes(m.event)
      ||!arr(m.carry,flower,50)||!arr(m.orange,flower,50)||!arr(m.deposited,f=>flower(f)&&(f.raid===undefined||typeof f.raid==='boolean')
        &&(f.delivery84===undefined||['hua','orange','bonus'].includes(f.delivery84)),800)
      ||!arr(m.pots,p=>Array.isArray(p)&&type(p[0])&&p.slice(1,5).every(v=>typeof v==='boolean')&&num(p[5],0,15)&&num(p[6],0,54),ALL_POTS.length+20)
      ||m.pots.length<ALL_POTS.length ||!arr(m.used,x=>typeof x==='boolean')||!arr(m.patrol,x=>typeof x==='boolean')
      ||![m.state,m.moon,m.weather,m.heat,m.seen,m.petals,m.stats].every(dict)
      ||!arr(m.boons,id=>MOONS.some(b=>b.id===id),5)||!arr(m.again,point)||!obj(m.cast)
      ||!Object.values(m.cast).every(a=>obj(a)&&(!a.path||arr(a.path,point,200)))
      ||!arr(m.party,obj,3)||!arr(m.lights,t=>num(t,0,60),4)||!arr(m.peaks,t=>num(t,0,10),16)
      ||(m.cast.wang?.wi!=null&&!count(m.cast.wang.wi,1))
      ||(m.cast.white?.i!=null&&!count(m.cast.white.i,5))
      ||!arr(m.watch,a=>obj(a)&&arr(a.seen,i=>num(i,0,5),6),3)
      ||!obj(m.areas)||!Object.entries(m.areas).every(([k,a])=>ZoneSave82.valid(k,a))
      ||!Secrets82.validTrip(m.secrets)) return false;
    // 新增的欄位可省略，讓先前的途中存檔仍能接續。
    const l=m.legend, r=m.rival, o=m.obstacles;
    const pot=i=>i===-1 || count(i,m.pots.length-1);
    if (l!==undefined && (!obj(l)||!count(l.bless,1)||!count(l.raid,2)||!count(l.post,2))) return false;
    if (m.state.protected81!==undefined && typeof m.state.protected81!=='boolean' ||
        m.state.gentleN!==undefined && !count(m.state.gentleN,3) ||
        m.dash!==undefined && !num(m.dash,0,3) || m.linger!==undefined && !num(m.linger,0,1.5) ||
        m.listened!==undefined && !arr(m.listened,i=>count(i,LISTEN_WINDOWS.length-1),LISTEN_WINDOWS.length) ||
        m.pk!==undefined && (!obj(m.pk)||!count(m.pk.n,10000)||!num(m.pk.t))) return false;
    if (o!==undefined && (!obj(o)||!count(o.jams,2)||!num(o.jam,0,25)||typeof o.friend!=='boolean'||!pot(o.fragrant))) return false;
    if (r!=null && (!obj(r)||!num(r.x,0,15*TS)||!num(r.y,0,54*TS)||!num(r.t)||!num(r.at)||
        !['left','right','down','up'].includes(r.dir)||!['wait','hunt','leave','flee','gone'].includes(r.state)||
        !point(r.from)||!arr(r.path,point,200)||!pot(r.target)||!count(r.trips,2)||
        !num(r.skill,0,1)||!num(r.hiss,-1,3)||(r.grab!==undefined&&!num(r.grab,0,1))||
        typeof r.final!=='boolean'||(r.met!==undefined&&typeof r.met!=='boolean')||
        typeof r.moving!=='boolean'||typeof r.running!=='boolean'||
        !arr(r.carry,type,3)||![null,'win','lose'].includes(r.duel)||
        !arr(r.took,f=>obj(f)&&type(f.t)&&typeof f.owner==='string'&&Object.prototype.hasOwnProperty.call(OWNERS,f.owner),4))) return false;
    return true;
  },
  restore(d) {
    const m=d.mid82;
    // 建構新場景時會登記稀有夜晚。沿用原有的遇見次數，避免讀檔重複加一。
    const seen=d.run.rareSeen&&{...d.run.rareSeen};
    const s=new NightScene(d.n,m.event);
    if (seen) d.run.rareSeen=seen;
    skillInitNight(s); s.skillInit=true;
    seasonInitNight(s); s.seasonInit=true;
    s.time=m.time; s.end=m.end;
    Object.assign(s,this.props(m.state,this.fields));
    if (m.legend) for (const k of ['bless','raid','post']) s.legend[k]=Math.min(s.legend[k],m.legend[k]);
    if (m.dash>0 && hasLegend(s.run,'shadowRaid')) { s.dashT=m.dash; s.cat.dashMul=1.9; }
    s.lingerT=m.linger||0;
    if (m.pk) s.pk={n:m.pk.n,t:m.pk.t};
    for(const i of m.listened||[]) {
      const w=LISTEN_WINDOWS[i]; s.listened[w.x+','+w.y]=1;
    }
    for(const [to,from] of [['stats','stats'],['petalsByType','petals'],['heatHit','heat'],['seenWith','seen']]) Object.assign(s[to],m[from]);
    if(s.patrolDone) s.patrolDone=s.patrolDone.map((_,i)=>!!m.patrol[i]);
    if(s.nev && m.eventDone) s.nev.phase='done';
    if(s.nev?.id==='stray' && m.cast.stray?.hidden===false) s.nev.phase='on';
    if(s.stormPots) {
      s.pots=s.pots.filter(p=>!p.fallen);
      s.stormPots=m.pots.slice(ALL_POTS.length).map(p=>Object.assign(new Pot({x:p[5],y:p[6],t:p[0],owner:'storm'}),{fallen:true}));
      s.pots.push(...s.stormPots);
    }
    s.pots.forEach((p,i)=>{
      const entry=m.pots[i];
      if(entry) [p.t,p.avail,p.gold,p.again,p.gone]=entry;
    });
    this.restoreRival(s,m.rival);
    s.objs.forEach((o,i)=>o.used=!!m.used[i]);
    for(const k of this.names) {
      const a=s[k],o=m.cast[k]; if(!a||!o) continue;
      Object.assign(a,this.props(o,this.people));
      if(Array.isArray(a.path)) a.path=o.path||[];
    }
    s.party.forEach((a,i)=>Object.assign(a,this.props(m.party[i],this.people)));
    s.motions.forEach((light,i)=>light.on=m.lights[i]||0);
    const carry=list=>list.map(f=>({t:f.t,fresh:f.fresh,pot:s.pots[f.idx]||{owner:f.owner,idx:f.idx}}));
    if(s.orange) s.orange.carry=carry(m.orange);
    s.deposited=m.deposited.map(f=>({t:f.t,owner:f.owner,idx:f.idx,fresh:f.fresh,raid:!!f.raid,delivery84:f.delivery84}));
    const c=s.cat; Object.assign(c,this.props(m.cat,'x y dir t top h hidden home noiseT petalT'));
    c.carry=carry(m.carry); c.inv=1.5;
    if (Number.isFinite(m.box)) c.box={t:m.box};
    if (c.hits(s,c.x,c.y)) { c.x=7.5*TS; c.y=5.9*TS; c.top=false; c.h=0; c.hidden=false; }
    if (m.obstacles) {
      // 只重建設施。最香的花盆沿用舊索引，避免重抽或發出錯誤提示。
      const old=m.obstacles, init={cat:c,run:{...s.run,upg:{...s.run.upg,sniff:0}}};
      obInit(init); s.obInited=true; s.ob=init.ob;
      if (s.ob) {
        s.ob.jams=Math.min(s.ob.jams,old.jams);
        if (s.ob.drone) s.ob.drone.jam=old.jam;
        if (s.ob.dog && old.friend) { s.ob.dog.friend=true; if(s.dog) s.dog.friendT=999; }
        if (s.pots[old.fragrant]) s.pots[old.fragrant].fragrant=true;
      }
    }
    s.snapCam=true;
    moonInit(s); Object.assign(s.mn,this.props(m.moon,this.moon)); s.mn.boons=m.boons.slice();
    s.viewers.forEach((v,i)=>{ if(v && m.peaks[i])s.mn.peak.set(v,m.peaks[i]); });
    s.mn.again=m.again.map(([i,t])=>({p:s.pots[i],t})).filter(a=>!!a.p);
    Object.assign(s.weather81,this.props(m.weather,'age next strike mask'));
    s.watch81.forEach((a,i)=>{ a.checked=!!m.watch[i]?.checked; a.seen=new Set(m.watch[i]?.seen); });
    s.excursion82=m.secrets;
    for(const [k,saved] of Object.entries(m.areas)) if(Object.prototype.hasOwnProperty.call(ZONES,k)&&!ZONES[k].secret82) {
      const z=(s.zones||(s.zones={}))[k]=new Zone(s,k);
      ZoneSave82.restore(z,saved);
    }
    if(m.expo85){
      s.venueIn=true;s.jhInited=s.jhShopInited=true;s.jh=s.jhShop=null;
      s.zone=new Expo(s);s.zone.restore85(m.expo85);
      s.mode='zone';s.snapCam=true;
    }else if(m.lane87)Neighborhood85.restore87(s,m.lane87);
    s.savedAt82=s.time; s.savedCount82=s.deposited.length;
    return s;
  }
};
