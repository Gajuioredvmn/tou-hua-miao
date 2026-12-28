// 用獨立視窗保留原本的對話、任務及事件接續點。視窗開啟期間不讓快捷鍵穿透。
const Hold87={
  show(title,body){
    const el=document.createElement('dialog');
    el.className='hold87';
    el.innerHTML='<h2></h2>'+body;
    for(const b of el.querySelectorAll('button'))b.className='btn';
    el.querySelector('button').classList.add('primary');
    el.querySelector('h2').textContent=title;
    el.setAttribute('aria-label',title);
    el.oncancel=e=>e.preventDefault();
    const block=e=>{
      e.stopImmediatePropagation();
      if(!el.contains(e.target))e.preventDefault();
    };
    window.addEventListener('keydown',block,true);
    el.onclose=()=>{window.removeEventListener('keydown',block,true);el.remove();};
    document.body.append(el);
    if(el.showModal)el.showModal();
    else{
      const shade=document.createElement('div');
      shade.className='shade87';document.body.append(shade,el);
      el.setAttribute('open','');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
      el.close=()=>{shade.remove();el.onclose();};
      el.querySelector('button').focus();
    }
    Input.release();
    return el;
  }
};

const Save87={
  pending:null,
  // 所有重試和匯出都使用同一筆凍結的交易，不再執行扣款、抽獎或發放獎勵。
  rescue(snapshot){
    try{
      const d=Vault81.parse(snapshot);
      Vault81.rescue84=d;
      Archive85.mirror(Safe83.pack(d),'rescue');
      return d;
    }catch(_){return null;}
  },
  hold(snapshot,after){
    if(this.pending||G.explore86||Journey82.replacing)return;
    const conflict=Safe83.conflict||Safe83.future;
    const d=!conflict&&snapshot?this.rescue(snapshot):null;
    Day84.status(false);
    if(!UI.toastEl)return;
    const previous=Safe83.inspect(Safe83.known),run=G.run,changes={};
    if(previous&&run&&previous.run.month===run.month&&previous.kind==='shop'){
      // 暫時顯示最後已付款的數字。重試成功再交還場景原有的物件與參照。
      for(const k of ['money','cans','debt','town','store','upg','fs','ach','stats']){
        changes[k]=run[k];run[k]=previous.run[k];
      }
    }
    const task=this.pending={snapshot};
    UI.toastEl.hidden=true;UI.bannerEl.hidden=true;
    const el=Hold87.show('這次進度還沒存好',`
      <small></small><p role="alert"></p>
      <button data-retry87>重試儲存</button>
      <button data-export87>匯出救援檔</button>
      <button data-back87>讀取上次存檔</button>
      <div hidden><p>放棄這次尚未寫入的變更，回到標題畫面？</p>
      <button data-cancel87>先留下來</button><button data-reload87>確定重新載入</button></div>`);
    const get=k=>el.querySelector('[data-'+k+'87]');
    const note=el.querySelector('p'),summary=el.querySelector('small');
    if(d&&previous){
      const current=previous.run,proposed=d.run;
      const branch=TBR.find(b=>current.town?.b[b.id]?.lv!==proposed.town?.b[b.id]?.lv);
      const levels=r=>branch?'　'+branch.name+' Lv.'+(r.town?.b[branch.id]?.lv||0):'　罐罐 '+r.cans;
      summary.textContent='已儲存　'+money(current.money)+levels(current)+'\n待寫入　'+money(proposed.money)+levels(proposed);
    }else summary.hidden=true;
    const warn=()=>{
      const blocked=Safe83.conflict||Safe83.future;
      note.textContent=blocked?'這個欄位已有其他版本的進度，已停止覆寫。請重新載入。':
        d?'請先匯出救援檔，再騰出裝置空間或允許網站儲存。重試不會重複扣款。':
        '這次進度無法驗證，請讀取上次存檔。';
      get('retry').hidden=blocked||!d;
      get('retry').disabled=blocked||!d;
      get('export').hidden=!d;
    };
    warn();
    get('export').onclick=()=>Vault81.export(d);
    get('retry').onclick=()=>{
      if(this.pending!==task||!d)return;
      try{Vault81.write(snapshot);}
      catch(_){warn();if(!get('retry').disabled)note.textContent='仍無法寫入。請先下載救援檔，再檢查可用空間和網站權限。';return;}
      this.pending=null;
      Object.assign(run,changes);
      Cloud.save(JSON.parse(snapshot));
      el.close();
      after();
      UI.toast('已儲存這次進度。',2600);
    };
    get('back').onclick=()=>{el.querySelector('div').hidden=false;get('cancel').focus();};
    get('cancel').onclick=()=>{el.querySelector('div').hidden=true;get('back').focus();};
    get('reload').onclick=()=>{
      if(!Tab871.pin(ACTIVE83)){note.textContent='無法固定目前欄位，請先匯出檔案，檢查網站儲存權限。';return;}
      Journey82.replacing=true;location.reload();
    };
  }
};

// 鎖屏、來電和切換分頁可能先後觸發多個事件。回到前景不會擅自關閉暫停選單。
const Pause87={
  init(){
    window.addEventListener('blur',()=>this.pause());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.pause();});
    window.addEventListener('pagehide',e=>{if(e.persisted)this.pause();else Day84.flush();});
    window.addEventListener('pageshow',e=>{if(e.persisted)this.pause();});
  },
  pause(){
    const s=G.scene;
    if(!s||s.kind==='title'||(Journey82.replacing&&!G.explore86)||Save87.pending||this.screen)return;
    Input.release();Input.gameKeys.clear();Input.stick=null;Input.showStick(false);
    R3.last=0;R3.skipSample82=true;
    if(!G.paused&&!UI.modalOpen&&!s.cute&&!s.duel&&!s.jhDuel&&!Input.game&&!Bundles83.pending&&
        (s.kind==='day'||s.kind==='night'&&(s.mode==='play'||s.mode==='zone'))){
      UI.pause();
    }else{
      Day84.flush();
      // 選擇題與限時遊戲的按鈕仍在原位。場景載入也可能自行解除 G.paused。
      if(!G.paused||Bundles83.pending){
        const el=this.screen=Hold87.show('遊戲已暫停','<button data-resume87>繼續遊戲</button>');
        el.querySelector('button').onclick=()=>{
          if(document.hidden||this.screen!==el)return;
          this.screen=null;el.close();SFX.resume();
          R3.last=0;R3.skipSample82=true;R3.redraw86=true;
        };
      }
    }
    SFX.tickSpace();
  }
};
