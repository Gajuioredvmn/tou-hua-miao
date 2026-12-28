// 保留原有主存檔及升版備份。歷史紀錄失敗時，仍優先保存最新進度。
const Vault81 = {
  key: 'thm-history-v1'+(ACTIVE83===1?'':'-slot'+ACTIVE83),
  history() {
    try {
      const a = JSON.parse(localStorage.getItem(this.key) || '[]');
      return Array.isArray(a) ? a.map(x=>Safe83.inspect(JSON.stringify(x))).filter(Boolean).slice(0,3) : [];
    } catch (_) { return []; }
  },
  write(raw,partial=false) {
    if(Save87.pending&&Save87.pending.snapshot!==raw)throw Error('請先處理尚未寫入的進度。');
    Safe83.guard();
    const input=Safe83.unpack(JSON.parse(raw));
    input.revision87=1;
    raw=Safe83.pack(input);
    const current = Safe83.inspect(raw);
    if (!current) throw Error('無法儲存進度。');
    const old = loadSave(), previous = this.history();
    // 寫入本身是單鍵原子操作。不可先刪歷史騰空間，因為配額用完時可能連還原也會失敗。
    localStorage.setItem(SAVE_KEY,raw);
    if(localStorage.getItem(SAVE_KEY)!==raw){
      Safe83.changed();throw Error('寫入後核對失敗。');
    }
    Safe83.written(raw);
    if(!partial){this.rescue84=null;this.incomplete871=false;}
    Progress86.saved(current,partial);
    if (!old && !previous.length) return;
    const id = d => JSON.stringify([d.kind,d.n,d.run,d.mid82,d.day84]);
    // 同晚的定時存檔只留上一個時間點，給出門前、傍晚等進度保留空間。
    let sameNight = false;
    const seen = new Set([id(current)]);
    const keep = [...(old?[old]:[]),...previous].filter(d => {
      const k = id(d);
      if (((d.mid82 && current.mid82)||(d.day84 && current.day84)) && d.n===current.n && d.run.month===current.run.month && !seen.has(k)) {
        if (sameNight) return false;
        sameNight = true;
      }
      if (seen.has(k)) return false;
      seen.add(k); return true;
    }).slice(0,3);
    for (;;) {
      try { localStorage.setItem(this.key,'['+keep.map(d=>Safe83.pack(d)).join(',')+']'); return; }
      catch (_) { if (keep.length <= 1) return; keep.pop(); }
    }
  },
  // 分店、跨城送花、旅行等都在同一個檢查點更新。一次寫完，避免中途的狀態佔掉備份。
  patch(run, keys, retry) {
    const d=loadSave()||(retry&&Archive85.blocked?Safe83.inspect(Safe83.known):null);
    if (Save87.pending||G.explore86)return false;
    // 之前有完整進度尚未寫入時，不可只把新欄位併到過期的主檔。
    // 請場景重新擷取營收、庫存、人物位置等同一時刻的完整狀態。
    if((this.incomplete871||this.rescue84)&&!Safe83.conflict){
      const s=G.scene;
      if(run===G.run&&s?.run===run&&!Journey82.replacing){
        if(s.kind==='town'||s.kind==='day'&&(s.finished84||s.evening)){
          const day=s.n===5&&run.night===0?1:s.n;
          return saveGame('shop',day,undefined,undefined,{retry,rollback:!retry});
        }
        if(!retry&&Day84.flush({rollback:true})===true)return true;
      }
      if(retry)Save87.hold(null,retry);
      else Day84.status(false);
      return false;
    }
    if (!d||Safe83.conflict) {
      if(retry)Save87.hold(null,retry);
      return false;
    }
    for (const key of keys) d.run[key]=run[key];
    d.t=Date.now(); d.release=86;
    let snapshot;
    try { snapshot=JSON.stringify(d); this.write(snapshot,true); }
    catch (_) {
      if(retry)Save87.hold(snapshot,retry);
      else {Day84.status(false);UI.toast('無法儲存進度，請檢查瀏覽器儲存空間。',4500);}
      return false;
    }
    Cloud.save(d);return true;
  },
  parse(raw, fromFile=false) {
    if (typeof raw !== 'string' || !raw || raw.length > 2*1024*1024) throw Error('檔案大小不符。');
    const data=JSON.parse(raw.replace(/^\uFEFF/,''));
    if(fromFile && data?.release>=83 && !data.check83)throw Error('缺少存檔校驗碼，請重新匯出。');
    const d = Safe83.unpack(data);
    const obj = v => v && typeof v === 'object' && !Array.isArray(v);
    const fail = () => { throw Error('這份檔案不是可讀取的《偷花喵》存檔，請重新選擇。'); };
    const integer = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
    const known = (table, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(table, k);
    const list = (v, valid, max = 80000) => Array.isArray(v) && v.length <= max && v.every(valid);
    const rows = (v, valid) => obj(v) && Object.values(v).every(valid);
    // 在 normSave 合併資料之前檢查鍵名。花種、服裝等字串稍後也會拿來當物件的鍵。
    const unsafe = text => text === 'prototype' || text in Object.prototype ||
      /[<>"'`\\\u0000-\u001f]/.test(text);
    let count = 0;
    function visit(v, depth) {
      if (depth > 30 || ++count > 80000) fail();
      if (typeof v === 'string' && unsafe(v)) fail();
      if (typeof v === 'number' && (!Number.isFinite(v) || Math.abs(v) > Number.MAX_SAFE_INTEGER)) fail();
      if (v && typeof v === 'object') for (const k of Object.keys(v)) {
        // 送花路線使用兩個城市代號和大於號作為索引。
        if (unsafe(k) && !(v === d?.run?.rt?.lv && /^[a-z]+>[a-z]+$/.test(k)
            && k.split('>').every(id => id==='taipei' || TRIPS.includes(id)))) fail();
        visit(v[k], depth + 1);
      }
    }
    visit(d, 0);
    if (!obj(d) || !obj(d.run) || d.v !== 1 || !Number.isInteger(d.n) ||
        (d.release != null && !integer(d.release, 1, 86)) ||
        (d.t != null && !integer(d.t, 0, 8640000000000000))) fail();
    const r = d.run, base = newRun();
    if (!Number.isInteger(r.month) || r.month < 1 || !Number.isFinite(r.money) || !Number.isFinite(r.cans)) fail();
    for (const k of Object.keys(base)) {
      if (r[k] === undefined) continue;
      if (base[k] === null ? r[k] !== null && !obj(r[k]) :
          Array.isArray(base[k]) ? !Array.isArray(r[k]) :
          obj(base[k]) ? !obj(r[k]) : typeof r[k] !== typeof base[k]) fail();
    }
    // 依實際升級表與花種檢查。花展的花況可以超過 100%，花園空格與卸下的裝備會是 null。
    const levels = (v, defs) => obj(v) && Object.entries(v).every(([k, n]) =>
      integer(n, 0, defs.find(u => u.id === k)?.max));
    const flower = k => known(FLOWERS, k) && !FLOWERS[k].toxic;
    const item = f => obj(f) && flower(f.t) && Number.isFinite(f.fresh) && f.fresh >= 0;
    const order = o => obj(o) && flower(o.t) && integer(o.n, 1, 100) && ['each','all'].includes(o.mode)
      && Number.isFinite(o.reward) && o.reward >= 0 && typeof o.who === 'string';
    if (!levels(r.upg, UPGRADES) || !levels(r.store, STORE_UPGRADES) || !list(r.stock, item, 2000) ||
        !rows(r.orders, a => list(a, order, 100))) fail();
    if (r.fans && !r.fans.every(id => known(FAN_GIFTS, id))) fail();
    if (r.gang && !rows(r.gang, g => obj(g) && (!g.target || g.target === 'shop' || GANG_TARGETS.includes(g.target)))) fail();
    if (r.exped != null && (!obj(r.exped) || !obj(r.exped.seen) || !Array.isArray(r.exped.log) ||
        !list(r.exped.active, a => obj(a) && EXPEDS.some(d => d.id === a.id) &&
          list(a.ids, id => GANG.some(m => m.id === id)) && Number.isFinite(a.left)))) fail();
    if (r.homes != null && !rows(r.homes, h => obj(h) && obj(h.got) && obj(h.mem))) fail();
    if (r.book != null && (!obj(r.book) || !obj(r.book.recipes) || !obj(r.book.schemes) || !obj(r.book.flowers))) fail();
    for (const k of ['ach','seasonQ','flora','duel','moon','rival','ms','zones','hr','td','chain'])
      if (r[k] != null && !obj(r[k])) fail();
    const garden = r.garden, breed = r.breed, nm = r.nm, clothes = r.wardrobe;
    if (garden && (!integer(garden.lv, 0, GARDEN_LV.length) ||
        !list(garden.plots, p => p === null || (obj(p) && flower(p.t) && Number.isFinite(p.age))))) fail();
    if (breed != null && (!obj(breed) ||
        !list(breed.slots, b => b === null || (obj(b) && flower(b.a) && flower(b.b) && Number.isFinite(b.left))) ||
        !obj(breed.found) || !Object.keys(breed.found).every(k => known(HYBRIDS, k)) ||
        !rows(breed.q, q => integer(q, 1, 3)))) fail();
    if (nm && (!integer(nm.lv, 0, NM_LV.length) || (nm.star != null && !flower(nm.star)))) fail();
    if (clothes != null && (!obj(clothes) || !obj(clothes.own) || !obj(clothes.eq) ||
        !Object.entries(clothes.eq).every(([slot, id]) => id === null || outfitById(id)?.slot === slot))) fail();
    if (r.plan && !rows(r.plan, nights => Array.isArray(nights) && nights.length === 4 &&
      nights.every(n => obj(n) && known(EVENTS, n.event) && list(n.patrol, a =>
        Array.isArray(a) && a.length === 2 && a.every(Number.isFinite))))) fail();
    if (r.nightEvents != null && !rows(r.nightEvents, e => e === null || (obj(e) &&
        (known(NIGHT_EVENTS, e.id) || known(RARE_NIGHTS, e.id)) &&
        (e.rare == null || known(RARE_NIGHTS, e.rare)) && Number.isFinite(e.t0)))) fail();

    // 評價和分店星數會直接決定畫面上重複的圖示數量。
    if (r.rep != null && (!obj(r.rep) || !list(r.rep.reviews, v => obj(v) && integer(v.s, 1, 5) &&
        typeof v.who === 'string' && typeof v.text === 'string'))) fail();
    if (r.staff != null && (!obj(r.staff) || !obj(r.staff.n) || !rows(r.staff.best, n => integer(n, 0, 3)))) fail();
    if (r.town != null && (!obj(r.town) || !rows(r.town.b, v => obj(v) && integer(v.lv, 1, 3)))) fail();
    if (r.fs != null && !rows(r.fs, v => obj(v) && integer(v.lv, 1, 5) && integer(v.st, 0, 3))) fail();
    for (const k of ['al', 'trip']) if (r[k] != null &&
        (!obj(r[k]) || !rows(r[k].s, v => obj(v) && integer(v.st, 0, 3)))) fail();
    if (r.layout81 !== undefined && !Layout81.valid(r.layout81)) fail();
    if (r.routes81 !== undefined && (!obj(r.routes81) || !Object.entries(r.routes81).every(([id, scores]) =>
      list(scores, n => integer(n, 0, 3)) && scores.length === NightWalk81.watches.find(w => w.id === id)?.spots.length))) fail();
    if (r.paths81 !== undefined && (!obj(r.paths81) || !Object.entries(r.paths81).every(([k, found]) =>
      NightWalk81.paths.some(p => p.key === k) && typeof found === 'boolean'))) fail();
    if (r.instinct81 !== undefined && !rows(r.instinct81, n => n === 1 || n === true)) fail();
    if (d.day84 != null && (d.kind!=='day'||!Day84.valid(d.day84))) fail();
    if (d.mid82 != null && (d.kind!=='night'||!Journey82.valid(d.mid82))) fail();
    if (r.life86!=null && !Life86.valid(r.life86)) fail();
    if (r.neighborhood85!=null && !Neighborhood85.valid(r.neighborhood85)) fail();
    if (r.courtyard85!=null && !Courtyard85.valid(r.courtyard85)) fail();
    if (r.world84!=null && !World84.valid(r.world84)) fail();
    if (r.season83!=null && !Season83.valid(r.season83)) fail();
    if (r.bond82 != null && !Bond82.valid(r.bond82)) fail();
    if (r.wet82 != null && !(typeof r.wet82 === 'number' && r.wet82>=0 && r.wet82<=1)) fail();
    if (r.decor82 != null && !Decor82.valid(r.decor82)) fail();
    if (r.secrets82 != null && !Secrets82.valid(r.secrets82)) fail();
    const save = normSave(d);
    if (!save) fail();
    return save;
  },
  export(save) {
    const a = document.createElement('a');
    const blob = new Blob([Safe83.pack(save)],{type:'application/json'});
    a.href = URL.createObjectURL(blob);
    a.download = '偷花喵-第'+save.run.month+'月-'+save.kind+save.n+'-'+save.t+'.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  },
  open(back,message='') {
    const cur = loadSave(), prev = this.history(), rescue=this.rescue84;
    const line = (s,i) => `<section class="slot81"><div><h3>${i<0?(Safe83.damaged?'備份預覽':'目前進度'):'備份 '+(i+1)}</h3>
      ${esc(saveLabel(s))}<small>${esc(new Date(s.t).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}))}　${Archive85.summary(s)}</small></div>
      <button data-slot="${i}">${i<0?'匯出檔案':'還原'}</button></section>`;
    UI.modal(`<p class="eyebrow">換裝置・找回進度</p><h2>花喵存檔</h2>${Safe83.panel(cur)}
      <article class="check85" data-diagnosis85>正在核對進度與備份…</article>
      <article data-vault86 class="vault86"></article>
      <nav class="nav81"><button data-cloud85>換裝置・雲端備份</button></nav>
      ${rescue?`<section class="slot81"><div><h3>這次尚未寫入</h3>${esc(saveLabel(rescue))}<small>${Safe83.date(rescue)}<br>${Archive85.summary(rescue)}</small></div>
      <button data-rescue84>匯出救援檔</button></section><p class="warn">關頁後這份暫存會消失。請先匯出，再於有儲存空間時匯入。</p>`:''}
      ${Offline84.supported?'<nav class="nav81"><button data-offline84></button></nav>':''}
      <p>匯出目前存檔，就可以到新裝置匯入。白天成交、晚上送花及暫停時自動存檔。追逐、小遊戲與劇情轉場會等到安全時再存。</p>
      ${(['night','day'].includes(G.scene?.kind)&&!G.scene.finished84&&!G.scene.evening) ? '<nav class="nav81"><button data-now82>儲存這一刻</button></nav>':''}
      ${cur ? line(cur,-1) : '<p>目前沒有自動存檔。</p>'}
      <label class="file81">從檔案匯入<input aria-label="從檔案匯入" type="file" accept=".json,application/json"></label>
      <div role="alert">${esc(message)}</div>
      <p>瀏覽器空間足夠時，另保留前三次不同的進度。</p>${prev.map(line).join('')}`,
      [{label:'返回',primary:true,onClick:back}],{pause:true,cancel:0,cls:'folio81'});
    const card = UI.cardEl, input = card.querySelector('input');
    if(rescue)card.querySelector('[data-rescue84]').onclick=()=>this.export(rescue);
    const offline=card.querySelector('[data-offline84]');
    if(offline){Offline84.message(Offline84.text||'下載全部場景供離線玩（約 10 MB）');offline.onclick=()=>Offline84.get();}
    const now=card.querySelector('[data-now82]');
    if (now) now.onclick=()=>{
      const result=Day84.flush();
      this.open(back,result===true?(G.scene.kind==='day'?'已儲存花店營收、庫存和目前進度。':'已記錄 '+fmtTime(G.scene.time)+(G.scene.zone?.def?.lane85?' '+G.scene.zone.def.name:'')+' 的位置和花朵。'):result===false?'無法寫入，請檢查儲存空間。':G.scene.kind==='day'?'劇情或帳款結算中。完成後會自動存檔，中途離開會從上個存檔點續玩。':'請先回到巷子，等花喵站穩、脫離追逐再儲存。');
    };
    const choose = (s, verb) => {
      UI.confirm(verb+'這份進度？',saveLabel(s)+'，'+Archive85.summary(s)+'。將取代欄位 '+ACTIVE83+' 的自動存檔，並回到標題畫面。未存檔的進度會消失。',verb,'取消',ok=>{
        if (!ok) return this.open(back);
        if(!Tab871.pin(ACTIVE83))return this.open(back,'無法固定目前欄位，請檢查網站儲存權限。');
        Archive85.pin();s.t = Date.now(); s.release = 86;
        try { this.write(JSON.stringify(s)); }
        catch (_) { return this.open(back,'儲存失敗，原有進度仍在。請檢查瀏覽器儲存空間。'); }
        // reload 會觸發 pagehide。不可把還原前仍在執行的夜晚重新覆寫回去。
        Journey82.replacing=true;
        Cloud.save(s);
        location.reload();
      });
    };
    Safe83.bind(card,back,choose);
    Archive85.inspect(card,choose);
    Progress86.bind(card,choose,back);
    card.querySelector('[data-cloud85]').onclick=()=>Cloud85.open((msg='')=>this.open(back,msg),choose);
    for (const b of card.querySelectorAll('[data-slot]')) b.onclick = () => {
      if (b.dataset.slot === '-1') return this.export(cur);
      let save;
      try { save = this.parse(JSON.stringify(prev[Number(b.dataset.slot)])); }
      catch (_) { return this.open(back,'這份備份已損壞，原有進度仍在。請改選其他備份。'); }
      choose(save,'還原');
    };
    input.onchange = async () => {
      const f = input.files[0]; if (!f) return;
      input.value='';
      try {
        if (f.size>2*1024*1024) throw Error('檔案過大，請選擇遊戲匯出的 JSON 檔。');
        const s = this.parse(await f.text(),true);
        if (input.isConnected) choose(s,'匯入');
      } catch (e) {
        if (input.isConnected) card.querySelector('[role=alert]').textContent =
          e instanceof SyntaxError ? '檔案損壞或格式錯誤，原有進度仍在。' : e.message;
      }
    };
  }
};
{
  const title = UI.title;
  UI.title = function (...args) {
    const files=()=>Vault81.open(()=>this.title(...args));
    const show=async()=>{
      if(Safe83.damaged)return files();
      await Archive85.pending;
      if(Safe83.conflict)return files();
      const latest=Archive85.newer(args[1]);
      if(!latest?.rescue)return args[2]?.();
      UI.modal(`<h2>發現較新的救援檔</h2><p>欄位 ${ACTIVE83} 的原存檔還在。請核對上次未寫入的進度。</p>
        <p>原存檔　${money(args[1].run.money)}<br>救援檔　${money(latest.d.run.money)}</p>`,
        [{label:'返回',onClick:()=>this.title(...args)},{label:'繼續原存檔',onClick:args[2]},
         {label:'檢查救援檔',primary:true,onClick:files}],{cls:'small',cancel:0});
    };
    const start=async()=>{
      if(!args[1]){
        await Archive85.pending;
        if(Archive85.best()||Safe83.damaged){
          return UI.modal('<h2>先核對原有進度</h2><p>主檔無法讀取或已遺失。可以檢查備份，或從另一個裝置匯入。</p>',
            [{label:'返回',onClick:()=>this.title(...args)},{label:'檢查備份',primary:true,onClick:files},
             {label:'開始新遊戲',onClick:()=>UI.confirm('從頭開始？','原本可用的備份仍可在存檔選單查看。','開始','取消',
               ok=>ok?args[0]():this.title(...args))}],{cls:'small',cancel:0});
        }
      }
      args[0]();
    };
    title.call(this,start,args[1],show,()=>this.title(...args));
    if(Safe83.damaged&&args[1])this.cardEl.querySelector('.primary').textContent='檢查備份';
    const b = document.createElement('button');
    b.className='btn'; b.dataset.titleFiles85='';b.textContent='存檔'; b.type='button';
    b.onclick=files;
    Progress86.title(this.cardEl,()=>this.title(...args));
    this.cardEl.querySelector('.btns').appendChild(b);
    if (ACTIVE83!==1) b.textContent='存檔・'+ACTIVE83;
    Archive85.notice(b,files);
    if(Safe83.future){
      const note=document.createElement('p');note.className='warn';note.textContent=Archive85.report();
      b.parentNode.before(note);this.cardEl.querySelector('.primary').disabled=true;
    }
    if (Safe83.damaged||Safe83.backupFailed) {
      const msg=document.createElement('p');msg.className='warn';
      msg.textContent=Safe83.damaged?'存檔損壞，請到「存檔」查看可用的備份。':'備份空間不足，建議先匯出原有進度。';
      b.parentNode.before(msg);
    }
  };
}
