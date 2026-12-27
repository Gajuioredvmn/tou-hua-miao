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
      script.src=file;script.onload=()=>done(true);script.onerror=()=>done(false);
      document.head.appendChild(script);
    });
    this.inflight.set(file,promise);
    try {return await promise;} finally {this.inflight.delete(file);}
  },
  async need(id,keys) {
    if(typeof PROP_PACKS83==='undefined'||!PROP_PACKS83[id])return;
    let missing=PROP_PACKS83[id].filter(([url,names])=>names.some(k=>!MODEL_DATA[k]));
    if(!missing.length)return;
    if(!this.pending)this.paused=G.paused;
    G.paused=true;this.busy(1);
    try{
      while(missing.length){
        const loaded=await Promise.all(missing.map(([file,keys])=>this.request(file,keys)));
        missing=missing.filter((_,i)=>!loaded[i]);
        if(!missing.length)break;
        // 同一場景可能需要數個檔案。連線恢復時一次補齊，保留已下載的部分與進度。
        if(!this.retrying)this.retrying=new Promise(resolve=>{
          const retry=document.createElement('button');
          retry.textContent='連線中斷，點此重試';retry.className='packing83 retry83';
          retry.onclick=()=>{retry.remove();this.retrying=null;resolve();};
          document.body.appendChild(retry);
        });
        await this.retrying;
      }
    } finally {this.busy(-1);if(!this.pending)G.paused=this.paused;}
  }
};
if(typeof PROP_PACKS83!=='undefined'){
  window.installProps83=items=>Object.assign(MODEL_DATA,items);
}
