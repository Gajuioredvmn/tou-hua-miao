// 每個欄位有自己的升級快照和 IndexedDB 副本。只從明確的還原操作取回副本。
const Archive85={
  pending:Promise.resolve(),db:null,openTask:null,items:{},unavailable:false,blocked:false,
  key(){return ACTIVE83===1?'thm-save-before-v86':SAVE_KEY+'-before-v86';},
  key87(){return ACTIVE83===1?'thm-save-before-v87':SAVE_KEY+'-before-v87';},
  get(k){try{return localStorage.getItem(k);}catch(_){this.blocked=true;return null;}},
  location(d){
    if(d.kind!=='night')return '美玲花店';
    const m=d.mid82;
    if(!m)return '花店門口';
    if(m.expo85)return '花博夜館';
    const lane=Neighborhood85.name87(m.lane87);
    if(lane)return lane;
    const x=m.cat.x/TS,y=m.cat.y/TS;
    const near=Neighborhood85.places.find(p=>Math.hypot(x-p.gate[0],y-p.gate[1])<=2);
    return near?near.alley+'入口':'主街'+(y<15?'北段':y<28?'中段':'南段');
  },
  summary(d){
    const r=d.run,st=r.store||{};
    return `${money(r.money)} · ${Math.floor(r.cans)} 罐 · 花店擴建 Lv.${Number(st.expand)||0}`;
  },
  open(){
    if(this.openTask)return this.openTask;
    this.openTask=new Promise(resolve=>{
      const fail=()=>{this.unavailable=true;resolve(null);};
      try{
        const req=indexedDB.open('thm-progress-v1',1);
        req.onupgradeneeded=()=>req.result.createObjectStore('saves');
        req.onerror=req.onblocked=fail;
        req.onsuccess=()=>{
          const db=this.db=req.result;
          db.onversionchange=()=>{db.close();this.openTask=null;this.db=null;};
          resolve(db);
        };
      }catch(_){fail();}
    });
    return this.openTask;
  },
  // 依寫入順序更新。資料庫失敗不會取消主檔，分頁沒有寫入權時也不能取代其他分頁的備份。
  queue(fn){
    this.pending=this.pending.then(async()=>{
      const db=await this.open();
      if(db)await fn(db);
    }).catch(()=>{this.unavailable=true;});
    return this.pending;
  },
  mirror(raw,slot='last'){
    return this.queue(db=>new Promise((resolve,reject)=>{
      if(slot==='last'&&(Safe83.conflict||this.get(SAVE_KEY)!==raw))return resolve();
      const tx=db.transaction('saves','readwrite'),store=tx.objectStore('saves');
      store.put(raw,SAVE_KEY+'/'+slot);
      tx.oncomplete=()=>{this.items[slot]=raw;resolve();};
      tx.onabort=()=>reject(tx.error);
    }));
  },
  init(){
    this.queue(db=>new Promise((resolve,reject)=>{
      const tx=db.transaction('saves','readwrite'),store=tx.objectStore('saves');
      for(const k of ['protected','last','prior','rescue','upgrade','upgrade86','upgrade87','favorite86']){
        const get=store.get(SAVE_KEY+'/'+k);
        get.onsuccess=()=>{
          this.items[k]=get.result||null;
          // 先保留一份獨立副本，之後選擇較舊的檔案也可以再回來。
          if(k==='last'&&get.result&&!Safe83.inspect(this.get(SAVE_KEY))&&Safe83.inspect(get.result)){
            this.items.protected=get.result;store.put(get.result,SAVE_KEY+'/protected');
          }
        };
      }
      tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
    }));
  },
  newer(saved){
    if(Safe83.future||Safe83.conflict)return null;
    const latest=this.copies(saved)[0];
    return latest&&(!saved||latest.d.t>(saved.t||0))?latest:null;
  },
  // 每次回到標題都重新核對。非同步讀取結束時不打擾已經進入其他畫面的玩家。
  async notice(btn,files){
    await this.pending;
    if(!btn.isConnected||G.scene?.kind!=='title')return;
    const saved=Safe83.inspect(this.get(SAVE_KEY)),latest=this.newer(saved);
    if(!latest)return;
    const b=document.createElement('button');
    b.type='button';b.className='recover871';b.dataset.recover871='';
    b.textContent=(saved?'發現較新的':'找到可救回的')+(latest.rescue?'救援檔':'備份')+' · 欄位 '+ACTIVE83;
    const detail=document.createElement('small');
    detail.textContent=money(latest.d.run.money)+' · '+Safe83.date(latest.d)+'　查看 ›';
    b.append(detail);b.onclick=files;btn.closest('.title')?.classList.add('recovery871');btn.parentNode.before(b);
  },
  backup(raw,d){
    // 不搬移、不改寫任何舊欄位。保留首次開啟 V87 時的原文，資料庫副本也只建立一次。
    if(!d.revision87){
      let source=this.get(this.key87());
      if(!source){
        source=raw;
        try{localStorage.setItem(this.key87(),raw);}catch(_){Safe83.backupFailed=true;}
      }
      this.queue(db=>new Promise((resolve,reject)=>{
        const tx=db.transaction('saves','readwrite'),store=tx.objectStore('saves');
        const key=SAVE_KEY+'/upgrade87',old=store.get(key);
        old.onsuccess=()=>{if(!old.result)store.put(source,key);};
        tx.oncomplete=()=>{this.items.upgrade87=old.result||source;resolve();};
        tx.onabort=()=>reject(tx.error);
      }));
    }
    if((d.release||0)>=86)return;
    const key=this.key();
    try{
      const saved=this.get(key);
      if(!saved)localStorage.setItem(key,raw);
      if(!saved||saved===raw)this.mirror(raw,'upgrade86');
    }catch(_){Safe83.backupFailed=true;this.mirror(raw,'upgrade86');}
  },
  pin(){
    const raw=this.get(SAVE_KEY);
    if(!Safe83.inspect(raw)||Safe83.conflict)return;
    try{localStorage.setItem(SAVE_KEY+'-prior85',raw);}catch(_){}
    this.mirror(raw,'prior');
  },
  copies(exclude){
    const id=d=>JSON.stringify([d.kind,d.n,d.run,d.day84,d.mid82]);
    const list=[],seen=new Set(exclude?[id(exclude)]:[]);
    const add=(label,d,rescue=false)=>{
      if(!d)return;
      const key=id(d);
      if(seen.has(key))return;
      seen.add(key);list.push({label,d,rescue});
    };
    add('寫入失敗時的救援檔',Safe83.inspect(this.items.rescue),true);
    add('本機獨立副本',Safe83.inspect(this.items.last));
    add('主檔異常前',Safe83.inspect(this.items.protected));
    add('重開或還原前',Safe83.inspect(this.get(SAVE_KEY+'-prior85'))||Safe83.inspect(this.items.prior));
    add('V87 更新前',Safe83.inspect(this.get(this.key87()))||Safe83.inspect(this.items.upgrade87));
    add('V86 更新前',Safe83.inspect(this.get(this.key()))||Safe83.inspect(this.items.upgrade86));
    add('V85 更新前',Safe83.inspect(this.get(ACTIVE83===1?'thm-save-before-v85':SAVE_KEY+'-before-v85'))||Safe83.inspect(this.items.upgrade));
    add('手動珍藏',Progress86.favorite());
    for(const d of Vault81.history())add('最近的歷史紀錄',d);
    add('前期版本備份',Safe83.inspect(this.get(Safe83.upgrade()))||Safe83.inspect(this.get(Safe83.before())));
    return list.sort((a,b)=>(b.d.t||0)-(a.d.t||0));
  },
  best(){return this.copies()[0]?.d;},
  report(){
    const raw=this.get(SAVE_KEY);
    if(Safe83.future)return '此欄來自較新版本，已停止覆寫。請連線重新整理。';
    if(this.blocked)return '瀏覽器禁止讀取進度，請檢查網站儲存權限。';
    if(Safe83.conflict)return '另一個分頁已變更此欄，請先讀取最新進度。';
    if(!raw)return '此欄沒有主檔。';
    if(!Safe83.inspect(raw))return '此欄資料不完整或校驗失敗，已保留原檔。';
    if(Vault81.rescue84)return '最近一次寫入失敗，請先匯出救援檔。';
    return '主檔可讀，進度結構與版本檢查通過。';
  },
  async inspect(card,choose){
    await this.pending;
    const target=card.querySelector('[data-diagnosis85]');
    if(!target||!target.isConnected)return;
    const saved=Safe83.inspect(this.get(SAVE_KEY)),other=this.copies(saved);
    const newest=other[0],suggest=!!newest&&(!saved||newest.d.t>(saved.t||0));
    const state=this.unavailable?'獨立備份不可用':this.items.last&&Safe83.inspect(this.items.last)?'本機副本可讀':'尚無獨立副本';
    target.innerHTML=`<div class="stamp83"><b>存檔健檢</b><small>${state}</small></div>
      <p>${this.report()}</p>
      ${newest?`<details ${suggest?'open':''}><summary>${suggest?'找到可救回的進度':'檢視可還原的進度'} · ${other.length} 筆</summary>
        ${other.map(({d,label},i)=>`<section class="slot81"><div><h3>${label}</h3>${esc(saveLabel(d))}
          <small>${Safe83.date(d)}<br>${this.summary(d)}</small></div>
          <button data-restore85="${i}">${suggest&&!i?'救回進度':'還原'}</button></section>`).join('')}</details>`:''}`;
    for(const b of target.querySelectorAll('[data-restore85]')){
      b.disabled=!!(Safe83.future||Safe83.conflict);
      b.onclick=()=>choose(other[+b.dataset.restore85].d,'還原');
    }
  }
};
