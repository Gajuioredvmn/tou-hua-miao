// 道具分包只影響網站版。單檔版沿用原先的 MODEL_DATA。
const Bundles83 = {
  inflight:new Map(),
  pending:0,
  busy(inc) {
    this.pending+=inc;
    if(!this.label) {
      const el=this.label=document.createElement('div');
      el.className='packing83'; el.setAttribute('role','status');
      el.textContent='花喵正在探路…';document.body.append(el);
    }
    this.label.hidden=this.pending<1;
  },
  async request(file,keys) {
    if(this.inflight.has(file))return this.inflight.get(file);
    const promise=new Promise(resolve=>{
      const script=document.createElement('script');
      const done=ok=>{
        clearTimeout(timer);script.remove();
        script.onerror=script.onload=null;
        resolve(ok&&keys.every(k=>!!MODEL_DATA[k]));
      };
      const timer=setTimeout(()=>done(false),30000);
      if(typeof HASH87!=='undefined'&&HASH87[file])script.integrity='sha256-'+HASH87[file];
      script.src=file;script.onload=()=>done(true);script.onerror=()=>done(false);
      document.head.appendChild(script);
    });
    this.inflight.set(file,promise);
    try {return await promise;} finally {this.inflight.delete(file);}
  },
  warm(id) {
    if(typeof PROP_PACKS83==='undefined'||!PROP_PACKS83[id]||navigator.onLine===false)return;
    // 經過門口只預取，不因為尚未要進入的房間暫停遊戲。
    if(navigator.connection?.saveData)return;
    for(const [url] of PROP_PACKS83[id])fetch(url,{cache:'force-cache'}).catch(()=>{});
  },
  cancel(sc) {
    if(!sc||G.scene!==sc)return;
    if(sc.kind==='night'){
      sc.mode='play';sc.zone=null;sc.nab=null;sc.cat.inv=1.8;
      sc.saveSoon82=true;Input.release();UI.hud('night');
      UI.toast('回到巷子了，連線恢復後可以再進去。',2600);
    }else if(sc.al&&sc.kind==='town'&&MDL.has('aji')){
      sc.leaving=false;sc.ui();
    }else if(sc.kind==='world'||(sc.kind==='town'&&!sc.al)){
      sc.leaving=false;sc.ui();
    }else{
      const d=loadSave();
      if(d)Flow.resume(d);
      else UI.pause();
    }
  },
  async need(id,keys) {
    if(typeof PROP_PACKS83==='undefined'||!PROP_PACKS83[id])return;
    let missing=PROP_PACKS83[id].filter(([url,names])=>names.some(k=>!MODEL_DATA[k]));
    if(!missing.length)return;
    const scene=G.scene;let cancel=false;
    if(!this.pending)this.paused=G.paused;
    G.paused=true;this.busy(1);
    try{
      while(missing.length){
        const loaded=await Promise.all(missing.map(([file,keys])=>this.request(file,keys)));
        missing=missing.filter((_,i)=>!loaded[i]);
        if(!missing.length)break;
        // 同一場景可能需要數個檔案。連線恢復時一次補齊，保留已下載的部分與進度。
        if(!this.retrying)this.retrying=new Promise(resolve=>{
          const box=document.createElement('div');box.className='packing83 lost84';
          const retry=document.createElement('button'),leave=document.createElement('button');
          retry.textContent='重新連線';retry.className='retry83';
          leave.textContent=scene?.kind==='night'?'回到巷子':scene?.kind==='work'?'回到存檔':'返回';leave.className='leave84';
          const done=ok=>{box.remove();this.retrying=null;resolve(ok);};
          retry.onclick=()=>done(true);leave.onclick=()=>done(false);
          box.textContent='連線中斷，場景尚未載入';box.append(retry,leave);
          document.body.appendChild(box);
        });
        if(!await this.retrying){cancel=true;return false;}
      }
    } finally {
      this.busy(-1);
      if(!this.pending){
        G.paused=this.paused;
        if(cancel)this.cancel(scene);
      }
    }
  }
};
if(typeof PROP_PACKS83!=='undefined'){
  window.installProps83=items=>Object.assign(MODEL_DATA,items);
}
const Offline84={
  supported:typeof PROP_PACKS83!=='undefined'&&window.isSecureContext&&'serviceWorker' in navigator&&'caches' in window,
  init(){
    if(!this.supported)return;
    this.registration=navigator.serviceWorker.register('./sw84.js',{scope:'./',updateViaCache:'none'}).catch(()=>null);
    window.addEventListener('online',()=>{if(this.incomplete87)this.get();});
  },
  message(t){
    this.text=t;
    const el=document.querySelector('[data-offline84]');
    if(el){el.textContent=t;el.disabled=!!this.running;}
  },
  async current(reg){
    if(!reg.active||typeof THM_BUILD85==='undefined')return false;
    const ask=(msg,ms)=>new Promise(resolve=>{
      const channel=new MessageChannel();
      const done=id=>{clearTimeout(timer);channel.port1.close();resolve(id);};
      const timer=setTimeout(()=>done(null),ms);
      channel.port1.onmessage=e=>done(e.data);
      reg.active.postMessage(msg,[channel.port2]);
    });
    if(await ask('thm-build85',3000)!==THM_BUILD85)return false;
    return await ask('thm-check87-'+THM_BUILD85,30000)===true;
  },
  async get(){
    if(!this.supported||this.running)return;
    this.running=true;
    const files=[...new Set(Object.values(PROP_PACKS83).flat().map(([url])=>url))];
    let count=0;
    try{
      this.message('正在準備離線遊戲…');
      if(!await this.registration)throw Error();
      const reg=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,18000))]);
      if(!await this.current(reg)){
        this.message('正在更新離線主程式…');
        await reg.update();
        for(let i=0;i<80&&(reg.installing||reg.waiting||reg.active?.state==='activating');i++)await new Promise(resolve=>setTimeout(resolve,150));
        if(!await this.current(reg))throw Error('version');
      }
      const cache=await caches.open('thm-models-'+reg.scope);
      const todo=files.slice();
      const total=todo.length;
      const job=async()=>{
        while(todo.length){
          const file=todo.shift();
          try{
            const prev=await cache.match(file);
            if(!await Integrity87.pack(prev,file)){
              if(prev)await cache.delete(file);
              const r=await fetch(file,{cache:'reload',signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(30000):undefined});
              if(!await Integrity87.pack(r,file))continue;
              if(!await cache.match(file))await cache.put(file,r);
              if(!await Integrity87.pack(await cache.match(file),file))continue;
            }
            this.message('已備妥 '+(++count)+' / '+total+' 個場景檔');
          }catch(_){}
        }
      };
      await Promise.all([job(),job(),job()]);
      if(count!==total||!await this.current(reg))throw Error();
      this.incomplete87=false;this.running=false;this.message('✓ 已可離線遊玩　·　重新檢查');
    }catch(_){
      this.incomplete87=true;this.running=false;this.message('未完成，請檢查網路和空間後重試');
    }
  }
};
