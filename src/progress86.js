// 珍藏只會由本人確認後更新。它不參與自動輪替或開新局清理。
const Progress86={
  key:SAVE_KEY+'-favorite86',last:0,activeAt:0,
  init(){
    const touch=()=>{this.activeAt=performance.now();};
    touch();
    for(const ev of ['pointerdown','pointermove','keydown'])window.addEventListener(ev,touch,{passive:true});
    document.addEventListener('visibilitychange',touch);
    window.addEventListener('resize',()=>this.place());
    window.addEventListener('storage',ev=>{
      if(ev.key===this.key&&UI.cardEl.querySelector('[data-vault86]')){
        const line=UI.cardEl.querySelector('[data-vault86]');
        line.textContent='其他分頁已變更珍藏。請重新開啟存檔選單。';
      }
    });
  },
  rate(s,now){
    if(R3.qMode!=='auto')return 0;
    if(Air84.guard84(now)>=2)return 30;
    const quiet=now-this.activeAt>8000;
    if(s.kind==='title'||(quiet&&UI.modalOpen)){
      R3.skipSample82=true;return quiet?18:30;
    }
    if(!navigator.maxTouchPoints&&!matchMedia('(pointer: coarse)').matches)return 0;
    if(quiet&&!s.cat?.moving&&!s.cat?.jump&&!s.cute&&!s.grab){R3.skipSample82=true;return 30;}
    return R3.qLow>=2?30:60;
  },
  place(){
    const el=Day84.note;
    if(!el||el.hidden||el.classList.contains('fail84'))return;
    //只在尺寸變動與面板切換時量測。窄螢幕留出技能列下方的空隙。
    el.classList.toggle('compact86',window.innerWidth<480||window.innerHeight<480);
  },
  state(){
    if(Safe83.conflict)return '其他分頁已更新，請從存檔重新載入。';
    if(Vault81.rescue84)return '最近寫入失敗，請先匯出救援檔。';
    if(Day84.note?.classList.contains('fail84'))return '儲存失敗，請檢查空間與網站權限。';
    return this.last?(this.partial?'已儲存本次變更　':'最後成功儲存　')+this.stamp(this.last):'等待安全存檔點';
  },
  stamp(t){return new Date(t).toLocaleTimeString('zh-TW',{hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'});},
  indicator(el){
    el.classList.remove('fail84');
    el.textContent=G.explore86?'自由探索 · 不存檔':this.last?(this.partial?'✓ 已儲存本次變更 ':'✓ 已儲存 ')+this.stamp(this.last):'等待存檔點';
    this.place();
  },
  saved(d,partial=false){
    this.partial=partial;
    this.last=d.t||Date.now();
    if(typeof document!=='undefined'&&UI.toastEl)Day84.status(true);
  },
  favorite(){return Safe83.inspect(Archive85.get(this.key))||Safe83.inspect(Archive85.items.favorite86);},
  keep(raw,expected){
    const s=Safe83.inspect(raw);
    if(!s||Safe83.damaged||Safe83.conflict||Safe83.future||G.explore86)return false;
    try{
      Safe83.guard();
      if(raw!==localStorage.getItem(SAVE_KEY)||expected!==localStorage.getItem(this.key))return false;
      localStorage.setItem(this.key,raw);
      if(localStorage.getItem(this.key)!==raw)return false;
      Archive85.mirror(raw,'favorite86');return true;
    }catch(_){return false;}
  },
  async bind(card,choose,back){
    const area=card.querySelector('[data-vault86]');
    await Archive85.pending;
    if(!area?.isConnected)return;
    const old=Archive85.get(this.key),fav=this.favorite(),raw=Archive85.get(SAVE_KEY),d=Safe83.inspect(raw);
    const lock=Safe83.conflict||Safe83.future||G.explore86;
    area.innerHTML=`<div class="stamp83"><b>★ 珍藏存檔</b><small>欄位 ${ACTIVE83} · 手動保留</small></div>
      ${fav?`<p>${esc(saveLabel(fav))}<br>${Safe83.date(fav)}<br>${Archive85.summary(fav)}</p>`:'<p>保留一份重要進度，自動存檔不會輪替這一份。</p>'}
      <nav class="nav81"><button data-keep86 ${!d||lock?'disabled':''}>${fav?'更新珍藏':'珍藏目前存檔'}</button>
      ${fav?`<button data-take86 ${lock?'disabled':''}>還原珍藏</button><button data-export86>匯出珍藏</button>`:''}</nav>
      <small>珍藏以最後一次成功寫入為準。清除網站資料也會清除珍藏，請另存重要進度。</small>`;
    const get=k=>area.querySelector('[data-'+k+'86]');
    get('keep').onclick=()=>UI.confirm(fav?'取代此欄的珍藏？':'將這份進度放進珍藏？',
      saveLabel(d)+' · '+Archive85.summary(d)+' · '+Safe83.date(d)+(fav?'。這會取代原來的珍藏。':''),'確定珍藏','取消',
      ok=>Vault81.open(back,!ok?'':this.keep(raw,old)?'已珍藏，不會被自動存檔覆蓋。':'珍藏未更新，請檢查空間或其他分頁。'));
    if(fav){
      get('take').onclick=()=>choose(fav,'還原');
      get('export').onclick=()=>Vault81.export(fav);
    }
  },
  title(card,back){
    const b=document.createElement('button');b.type='button';b.className='btn roam86';b.dataset.roam86='';
    b.textContent='自由探索';b.onclick=()=>this.menu(back);
    card.querySelector('.btns').appendChild(b);
  },
  menu(back){
    UI.modal(`<p class="eyebrow">花喵的第二人生　·　自由探索</p><h2>今晚慢慢走</h2>
      <p>沒有宵禁，不用躲巡邏。可以跳上屋頂、叼花、拍照，也能從暫停選單前往暗巷。</p>
      <p>使用獨立的體驗進度，離開後不會保存。正式存檔和獎勵都不會改變。</p>`,
      [{label:'返回',onClick:back},...['薄霧','雨夜','停電'].map((label,i)=>({label,primary:i===0,onClick:()=>this.start(i)}))],
      {cls:'small',cancel:0});
  },
  start(i){
    UI.closeModal();G.explore86=true;Journey82.replacing=true;
    const r=G.run=newRun();Object.assign(r,{month:2,night:2,nightIdx:6,nightEvents:{'2-2':null},cans:25});
    r.upg.jump=1;r.upg.mouth=2;
    const sc=new NightScene(2,['clear','rain','outage'][i]);
    this.time=1410;sc.time=this.time;sc.cat.inv=60;sc.canSee=()=>false;sc.startCute=()=>{};
    sc.finish=()=>this.pause();
    setScene(sc,undefined,true);Day84.status(true);
    if(Day84.note){Day84.note.hidden=false;this.indicator(Day84.note);}
    else {const el=Day84.note=document.createElement('div');el.className='save84';document.body.append(el);this.indicator(el);}
    UI.toast('自由探索中。按暫停可換地點或回到標題。',4000);
  },
  pause(){
    const s=G.scene,back=()=>{UI.closeModal();this.pause();};
    const buttons=[{label:'繼續漫步',primary:true},{label:'設定',onClick:()=>Prefs81.open(back)}];
    if(Photo82.allowed(s))buttons.push({label:'拍照',onClick:()=>Photo82.open(back)});
    if(!s.zone&&s.mode==='play'&&!s.cat.jump){
      buttons.push({label:'換時段',onClick:()=>{this.time=this.time===1410?1450:this.time===1450?1640:1410;s.time=this.time;UI.toast('現在是 '+fmtTime(this.time));}});
      for(const d of Neighborhood85.places)buttons.push({label:d.alley,onClick:()=>{
        Object.assign(s.cat,{x:d.gate[0]*TS,y:d.gate[1]*TS,h:0,top:false,box:null,hidden:false,home:false});
        s.snapCam=true;UI.toast('沿著貓掌進入'+d.alley);
      }});
    }
    buttons.push({label:'回到標題',onClick:()=>this.exit()});
    UI.modal('<p class="eyebrow">自由探索　·　'+fmtTime(this.time)+'</p><h2>想去哪裡？</h2><p>探索不寫入正式進度。'+(s.zone?'回到主街後可以換地點。':'')+'</p>',buttons,{pause:true,resume:true,cls:'small'});
  },
  exit(){Journey82.replacing=true;location.reload();}
};
