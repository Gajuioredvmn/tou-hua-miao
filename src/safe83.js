// 主欄沿用舊鍵。不同分頁各自固定使用啟動時的欄位，切換不搬動任何進度。
const Safe83={
  slot:ACTIVE83, known:undefined, conflict:false, damaged:false, backupFailed:false,
  key(n) { return n===1?'thm-save-v1':'thm-save-v1-slot'+n; },
  upgrade() {return this.slot===1?'thm-save-before-v84':SAVE_KEY+'-before-v84';},
  before() {return this.slot===1?'thm-save-before-v83':SAVE_KEY+'-before-v83';},
  // 用校驗碼偵測意外變動，不涉及帳號、密碼或網路。
  sum(text) {
    let a=1,b=0;
    for(let i=0;i<text.length;i++) { a=(a+text.charCodeAt(i))%65521; b=(b+a)%65521; }
    return (b*65536+a).toString(16).padStart(8,'0');
  },
  pack(d) {
    const obj={...d};delete obj.check83;
    return JSON.stringify({...obj,check83:this.sum(JSON.stringify(obj))});
  },
  unpack(d) {
    if(d && Object.prototype.hasOwnProperty.call(d,'check83')) {
      const {check83,...obj}=d;
      if(check83!==this.sum(JSON.stringify(obj)))throw Error('檔案校驗失敗，請選擇另一份備份。');
      return obj;
    }
    return d;
  },
  inspect(raw) {
    try {
      const data=JSON.parse(raw);
      if(!data || data.release>86 || (data.release>=83 && !data.check83))return null;
      const obj=this.unpack(data), r=obj.run;
      const record=x=>!!x && typeof x==='object' && !Array.isArray(x);
      if(!record(r)||!Number.isFinite(r.money)||!Number.isFinite(r.cans)||
         (r.month!==undefined&&(!Number.isInteger(r.month)||r.month<1))||
         (r.stock!==undefined&&(!Array.isArray(r.stock)||!r.stock.every(f=>record(f)&&typeof f.t==='string'&&Object.hasOwn(FLOWERS,f.t))))||
         (r.orders!==undefined&&(!record(r.orders)||!Object.values(r.orders).every(x=>Array.isArray(x)&&x.every(o=>o&&Object.hasOwn(FLOWERS,o.t)))))||
         ['upg','store','stats','flags'].some(k=>r[k]!==undefined&&!record(r[k])))return null;
      if(r.life86!=null&&!Life86.valid(r.life86)||
        r.courtyard85!=null&&!Courtyard85.valid(r.courtyard85)||
        r.neighborhood85!=null&&!Neighborhood85.valid(r.neighborhood85)||
        obj?.day84&&(obj.kind!=='day'||!Day84.valid(obj.day84))||
        obj?.mid82&&!Journey82.valid(obj.mid82)||
        obj?.run?.world84&&!World84.valid(obj.run.world84)||
        obj?.run?.season83&&!Season83.valid(obj.run.season83))return null;
      return normSave(obj);
    } catch(_){return null;}
  },
  read(boot=false) {
    const raw=localStorage.getItem(SAVE_KEY);
    if(boot||this.known===undefined&&!this.unread87)this.known=raw;
    const d=this.inspect(raw);
    if(boot&&d)Archive85.backup(raw,d);
    if(boot&&!d&&raw){
      try{if(JSON.parse(raw)?.release>86){this.future=true;return null;}}catch(_){}
    }
    if(this.future)return null;
    if(boot&&d&&d.release===83){
      try{if(!localStorage.getItem(this.upgrade()))localStorage.setItem(this.upgrade(),raw);}
      catch(_){this.backupFailed=true;}
    }
    if(boot&&d&&(!d.release||d.release<83)) {
      try{
        if(!localStorage.getItem(this.before()))localStorage.setItem(this.before(),raw);
      }catch(_){this.backupFailed=true;}
    }
    if(!raw||d)return d;
    this.damaged=true;
    // 不動到原始資料。備份只供預覽，按下繼續或還原時才寫入。
    return Vault81.history()[0]||this.backup();
  },
  backup(){
    try{return this.inspect(localStorage.getItem(Archive85.key87()))||this.inspect(localStorage.getItem(Archive85.key()))||this.inspect(localStorage.getItem(this.upgrade()))||this.inspect(localStorage.getItem(this.before()));}catch(_){return null;}
  },
  changed(){
    this.conflict=true;Day84.status(false);
    if(UI.toastEl)UI.toast('另一個分頁已更新這個欄位。這邊已停止寫入，請到「存檔」重新載入。',6200);
  },
  guard() {
    const raw=localStorage.getItem(SAVE_KEY);
    if(G.explore86)throw Error('自由探索不會寫入進度');
    if(this.future)throw Error('存檔版本較新，已停止寫入。');
    if(this.conflict||(this.unread87&&this.known===undefined&&raw!==null)||(this.known!==undefined&&this.known!==raw)) {
      this.changed();throw Error('請重新載入最新存檔。');
    }
    if(this.damaged&&raw){
      // 若連損壞的檔案都無法先保留，就不自動取代它。
      localStorage.setItem(SAVE_KEY+'-damaged83',raw);
    }
  },
  written(raw) {
    this.known=raw;this.damaged=false;
    if(raw)Archive85.mirror(raw);
  },
  date(d) {
    if(!d?.t)return '尚無時間紀錄';
    return new Date(d.t).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
  },
  panel(cur){
    return `<div class="slots83"><div class="nav81">${[1,2,3].map(i=>{
      let raw=null;try{raw=localStorage.getItem(this.key(i));}catch(_){}
      const d=this.inspect(raw);
      return `<button type="button" data-file83="${i}" aria-pressed="${i===this.slot}">${i===this.slot?'● ':''}欄位 ${i}<small>${d?d.run.month+' 月・第'+d.n+(d.kind==='night'?'晚':'天')+'<br>'+esc(Archive85.location(d))+'<br>'+money(d.run.money)+'<br>'+Math.floor(d.run.cans)+' 罐 · Lv.'+(Number(d.run.store?.expand)||0):raw?'需修復':'空白'}</small></button>`;
    }).join('')}</div><p>${cur?'最後儲存　'+this.date(cur):'每個欄位都有自己的進度和備份。'}</p>
      ${this.conflict?'<p class="warn">其他分頁已更新進度。這個分頁已停止寫入。</p><button class="btn" data-reload83>讀取最新進度</button>':''}
      ${this.damaged?'<p class="warn">主檔校驗失敗，'+(cur?'已找到可用備份。':'請匯入先前的檔案。')+'</p>':''}
      ${this.backupFailed?'<p class="warn">空間不足，請先匯出舊版進度。</p>':''}</div>`;
  },
  bind(card,back,choose){
    const reload=n=>{
      if(!Tab871.select(n))return Vault81.open(back,'無法固定欄位，請檢查網站儲存權限。');
      Journey82.replacing=true;location.reload();
    };
    for(const b of card.querySelectorAll('[data-file83]'))b.onclick=()=>{
      const n=+b.dataset.file83;
      if(n===this.slot)return;
      UI.confirm('切換到欄位 '+n+'？','會回到標題畫面。原欄位保留上次儲存的進度，未存的部分會消失。','切換','取消',ok=>ok?reload(n):Vault81.open(back));
    };
    const reset=card.querySelector('[data-reload83]');
    if(reset)reset.onclick=()=>UI.confirm('讀取最新進度？','本分頁未儲存的進度會消失。','重新載入','取消',ok=>ok?reload(this.slot):Vault81.open(back));
    const prev=this.backup();
    if(prev){
      const box=document.createElement('section');box.className='slot81';
      box.innerHTML=`<div><h3>更新前備份</h3>${esc(saveLabel(prev))}<small>${this.date(prev)}<br>${Archive85.summary(prev)}</small></div><button data-old83>還原</button>`;
      box.querySelector('button').onclick=()=>choose(prev,'還原');
      card.insertBefore(box,card.querySelector('.btns'));
    }
  }
};
window.addEventListener('storage',e=>{
  if((e.key===SAVE_KEY||e.key===null)&&Safe83.known!==undefined&&localStorage.getItem(SAVE_KEY)!==Safe83.known)Safe83.changed();
});
