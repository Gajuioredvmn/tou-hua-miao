// 把已付款的收入和貨品放在同一個檢查點。未付的花仍屬於花店。
const Day84={
  valid(m){
    const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
    const list=(a,f,max=2000)=>Array.isArray(a)&&a.length<=max&&a.every(f);
    const flower=k=>typeof k==='string'&&Object.hasOwn(FLOWERS,k);
    const bunch=b=>b&&Number.isFinite(b.value)&&b.value>=0&&typeof b.name==='string'&&
      b.spec&&list(b.spec.stems,flower,40);
    return m&&(!m.staff||typeof m.staff==='string'&&Object.hasOwn(STAFF,m.staff))&&
      int(m.step,100)&&int(m.orders,2)&&int(m.done,2)&&
      (m.gold===undefined || list(m.gold,k=>int(k,0xffffffff))&&new Set(m.gold).size===m.gold.length)&&
      Number.isFinite(m.sales)&&Number.isFinite(m.x)&&Number.isFinite(m.y)&&
      m.x>=0&&m.x<=TS*16&&m.y>=0&&m.y<=TS*20&&int(m.heard,1e6)&&
      list(m.start,flower)&&list(m.bouquets,bunch)&&list(m.unpaid,f=>f&&flower(f.t)&&Number.isFinite(f.fresh))&&
      (!m.request||['recipe','scheme'].includes(m.request.kind)&&typeof m.request.label==='string'&&Number.isFinite(m.request.bonus))&&
      int(m.shoppers,1e7)&&typeof m.open==='boolean'&&typeof m.rush==='boolean'&&
      typeof m.ready==='boolean'&&Number.isFinite(m.remaining)&&m.remaining>=0&&m.remaining<=12;
  },
  capture(s){
    const bouquets=s.bouquets.slice(),unpaid=[];
    for(const h of s.queue){
      const a=h.shop;
      if(a.carry)unpaid.push(...a.carry);
      if(a.carryB)bouquets.push(a.carryB);
    }
    return {staff:s.step84<82?s.staffIn:undefined,kiss:!!s.staff?.kiss,step:s.step84||0,orders:s.orderCount84||0,done:s.delivered84||0,open:s.shopOn,
      sales:s.daySales,x:s.cat.x,y:s.cat.y,dir:s.cat.dir,heard:s.heardCount||0,ready:!!s.opened84,
      start:s.dayStart||[],request:s.request,bouquets,unpaid,shoppers:s.shopperN,rush:s.rush,
      gold:Array.from(s.gold84||[]),remaining:s.remaining84??10};
  },
  apply(s,m){
    s.resumed84=true;s.step84=m.step;s.opened84=m.ready;s.orderCount84=m.orders;s.delivered84=m.done;
    s.shopOn=m.open;s.daySales=m.sales;s.heardCount=m.heard;s.dayStart=m.start.slice();
    s.request=m.request;s.bouquets=m.bouquets.slice();s.shopperN=m.shoppers;s.rush=m.rush;
    s.remaining84=m.remaining;
    s.gold84=new Set(m.gold);
    if(['up','down','left','right'].includes(m.dir))s.cat.dir=m.dir;
    s.cat.x=m.x;s.cat.y=m.y;s.cat.pose=null;
    if(m.step>=81)s.tint='evening';
    if(m.staff&&m.step<82){
      s.staffIn=m.staff;
      const a=s.staff=new StaffCat(s,m.staff);
      a.seat=SF_SEATS[a.C.seat];a.put(a.seat[0],a.seat[1],0,'down');a.kiss=!!m.kiss;
    }
  },
  save(s,options){
    if(s!==G.scene||s.kind!=='day'||s.evening||s.finished84||s.monthStart||s.settling84||
        s.run!==G.run||Journey82.replacing||Safe83.conflict||s.hold84)return;
    const m=this.capture(s);
    if(!this.valid(m)){if(!options?.rollback)Vault81.incomplete871=true;this.status(false);return false;}
    const ok=saveGame('day',s.n,undefined,m,options);
    if(ok){s.clock84=0;s.dirty84=false;}
    return ok;
  },
  mark(s){
    if(!s||s!==G.scene||s.kind!=='day'||s.finished84||s.evening)return;
    if(s.dirty84)return;
    s.dirty84=true;
    // 整筆交易完成後再寫，讓收銀、庫存、回饋和任務一起更新。
    queueMicrotask(()=>{if(s.dirty84){s.batch84=false;s.dirty84=false;this.save(s);}});
  },
  tick(s,dt){
    if(s.kind!=='day'||s.evening||s.finished84)return;
    s.clock84=(s.clock84||0)+dt;
    if(s.clock84>=12){s.clock84=0;this.mark(s);}
  },
  // 有角色走位的段落從分段起點續演，已完成的段落不再執行。
  *part(s,i,fn){
    if((s.step84||0)>i)return;
    s.step84=i;
    yield* fn();
    s.step84=i+1;
    this.mark(s);
  },
  // 事件開始前留存完整狀態，對話、扣款、重新開店都完成後才推進。
  // 連續略過無事發生的段落時，共用同一份起點。
  *event(s,step,fn){
    if((s.step84||0)>=step)return;
    if(!s.batch84)this.save(s);
    s.hold84=true;
    try{
      const it=fn(),first=it.next();
      s.batch84=first.done;
      if(!first.done){yield first.value;yield* it;}
      s.step84=step;
    }finally{s.hold84=false;}
    this.mark(s);
  },
  *selling(s){
    if(s.step84>79)return;
    s.step84=79;
    if(s.stock.some(f=>s.canSell(f))||s.bouquets.length||storeOf(s.run).neon){
      s.remaining84??=10;
      yield {update:dt=>{
        if(!UI.modalOpen)s.remaining84=Math.max(0,s.remaining84-dt);
        return !s.remaining84 || (!s.stock.length&&!s.bouquets.length&&!storeOf(s.run).neon&&!s.shoppers.length);
      }};
    }
    yield* s.closeShop();s.step84=80;
  },
  flush(options){
    const s=G.scene;
    if(!s||G.explore86||Journey82.replacing)return;
    if(s.kind==='day')return this.save(s,options);
    if(s.kind==='night')return Journey82.save(s,false,options);
  },
  status(ok){
    if(typeof document==='undefined'||!UI.toastEl||G.explore86)return;
    if(!this.note){
      const el=this.note=document.createElement('div');
      el.className='save84';el.setAttribute('role','status');document.body.append(el);
    }
    const el=this.note;
    clearTimeout(this.timer);el.hidden=false;
    if(ok){
      Progress86.indicator(el);
    }else{
      el.classList.add('fail84');el.textContent=Safe83.conflict?'其他分頁已更新，請從存檔重新載入':Vault81.rescue84?'尚未寫入，請在關頁前到「存檔」匯出救援檔':'儲存失敗，請檢查裝置空間與網站權限';
    }
  }
};
{
  const send=NightScene.prototype.depositAll;
  NightScene.prototype.depositAll=function(...args){
    const n=this.deposited.length;
    const result=send.apply(this,args);
    if(this.deposited.length>n){
      this.saveSoon82=true;
      // 包括從近處跟隨的橘貓送回來的花，整批送達才記錄。
      queueMicrotask(()=>{if(this===G.scene&&this.saveSoon82&&Journey82.save(this))this.saveSoon82=false;});
    }
    return result;
  };
}
