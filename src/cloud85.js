// 雲端傳輸完全由玩家發起。只接受 HTTPS，不保存伺服器網址、帳號、應用程式密碼。
// 不跟隨轉址。以 WebDAV 的 ETag 條件寫入，避免兩端同時玩時靜默覆寫。
const Cloud85={
  async share(d){
    const file=new File([Safe83.pack(d)],'偷花喵-欄位'+ACTIVE83+'-'+d.t+'.json',{type:'application/json'});
    if(navigator.canShare?.({files:[file]})){
      try{await navigator.share({files:[file]});return;}
      catch(e){if(e.name==='AbortError')return;}
    }
    Vault81.export(d);
  },
  checkLocal(expected){
    if(Save87.pending||Vault81.rescue84||Vault81.incomplete871)
      throw Error('還有進度未寫入，請先儲存或匯出救援檔。');
    if(!expected||Safe83.conflict||Safe83.future||Safe83.damaged||G.explore86||
        Safe83.known!==expected||Archive85.get(SAVE_KEY)!==expected)
      throw Error('本機進度已變更，未上傳。請重新讀取最新存檔再比較。');
  },
  async connect(url,user,secret,signal,expected=Archive85.get(SAVE_KEY)){
    const u=new URL(url);
    if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!user||user.includes(':')||!secret)
      throw Error('請填入 HTTPS 資料夾、帳號和應用程式密碼。');
    if(!u.pathname.endsWith('/'))u.pathname+='/';
    u.pathname+='tou-hua-miao-slot'+ACTIVE83+'.json';
    const auth='Basic '+btoa(Array.from(new TextEncoder().encode(user+':'+secret),c=>String.fromCharCode(c)).join(''));
    const send=(method,headers,body)=>fetch(u.href,{method,headers:{Authorization:auth,...headers},body,signal,
      mode:'cors',cache:'no-store',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer'});
    const read=async()=>{
      const res=await send('GET',{});
      if(res.status===404)return null;
      if(!res.ok)throw Error('無法讀取雲端，請檢查路徑與權限（'+res.status+'）。');
      if(+res.headers.get('Content-Length')>2*1024*1024)throw Error('檔案過大，已停止同步。');
      const raw=await res.text();
      return {d:Vault81.parse(raw,true),tag:res.headers.get('ETag'),raw};
    };
    const remote=await read();
    return {remote,host:u.host,async upload(d){
      if(remote&&!/^"[^"]+"$/.test(remote.tag||''))throw Error('雲端未提供可核對的版本標記，請改用匯出。');
      const raw=Safe83.pack(d);
      Vault81.parse(raw,true);
      const headers=remote?{'If-Match':remote.tag}:{'If-None-Match':'*'};
      // 確認視窗打開後，其他分頁仍可能寫入。送出前直接讀取原欄位再核對。
      Cloud85.checkLocal(expected);
      const res=await send('PUT',{...headers,'Content-Type':'application/json'},raw);
      if(res.status===412)throw Error('另一台裝置已變更檔案，請重新比較。');
      if(!res.ok)throw Error('上傳未完成，請檢查雲端權限（'+res.status+'）。');
      if((await read())?.raw!==raw)throw Error('無法核對雲端檔案，請重新比較。');
    }};
  },
  open(back,choose){
    const expected=Archive85.get(SAVE_KEY),current=Safe83.inspect(expected),ctrl=new AbortController();
    const exit=()=>{ctrl.abort();back();};
    const row=(label,d)=>`<section class="ep83"><small>${label}</small><h3>${d?esc(saveLabel(d)):'尚無進度'}</h3>
      ${d?`<p>${Safe83.date(d)}<br>${Archive85.summary(d)}</p>`:''}</section>`;
    UI.modal(`<header class="top83"><div><small>欄位 ${ACTIVE83}　/　換裝置</small><h2>帶著花喵去旅行</h2></div></header>
      ${row('本機',current)}
      <p>儲存到 iCloud 或雲端硬碟，再到新裝置用「從檔案匯入」。</p>
      ${current?'<button class="entry83" data-share85>分享或下載進度</button>':''}
      <details class="mail83"><summary>連接私人 WebDAV 雲端</summary>
      <p>需自備支援跨來源讀寫、ETag 和條件寫入的服務。請使用自己信任的 HTTPS 資料夾和專用密碼。</p>
      <label>資料夾網址<input type="url" autocomplete="off" placeholder="https://…" data-dav85></label>
      <label>帳號<input type="text" autocomplete="off" data-user85></label>
      <label>應用程式密碼<input type="password" autocomplete="off" data-secret85></label>
      <p>連線只會向填入的服務送出登入資料。遊戲不記住密碼。需確認才會上傳或還原，兩台裝置的進度不會合併。</p>
      <button class="entry83" data-connect85>連線比較進度</button>
      <div data-result85 aria-live="polite"></div></details>`,
      [{label:'返回存檔',primary:true,onClick:exit}],{pause:true,cls:'journal83 dav85',cancel:0});
    const root=UI.cardEl,q=k=>root.querySelector('[data-'+k+'85]'),btn=q('connect'),box=q('result');
    if(current)q('share').onclick=()=>{
      try{this.checkLocal(expected);this.share(current);}
      catch(e){ctrl.abort();back(e.message);}
    };
    const fail=err=>{if(box.isConnected)box.textContent=err instanceof TypeError?'連線失敗，請檢查網址、網路和跨來源權限。':err.message;};
    btn.onclick=async()=>{
      btn.disabled=true;box.textContent='正在檢查雲端存檔…';
      const secret=q('secret').value;q('secret').value='';
      try{
        const link=await this.connect(q('dav').value.trim(),q('user').value.trim(),secret,ctrl.signal,expected);
        if(!box.isConnected)return;
        const remote=link.remote?.d;
        box.innerHTML=row('雲端 · '+esc(link.host),remote)+
          (remote?'<button class="entry83" data-pull85>還原到這台裝置</button>':'')+
          (current?'<button class="entry83" data-push85>備份到雲端</button>':'');
        if(remote)q('pull').onclick=()=>{ctrl.abort();choose(remote,'還原');};
        if(current)q('push').onclick=()=>{
          try{this.checkLocal(expected);}catch(e){return fail(e);}
          UI.confirm('上傳欄位 '+ACTIVE83+'？',link.host+'　'+(remote?'將取代雲端的「'+saveLabel(remote)+'」。':'將建立一份新備份。')+
            (remote?.t>current.t?'雲端進度比較新，請仔細核對。':''),'確定上傳','取消',async ok=>{
            if(!ok)return exit();
            const abort=()=>{ctrl.abort();back();};
            UI.modal('<h2>正在上傳並核對…</h2>',[{label:'停止等待',onClick:abort}],{pause:true,cls:'small',cancel:0});
            try{await link.upload(current);if(!ctrl.signal.aborted)back('雲端備份已核對完成。');}
            catch(e){if(!ctrl.signal.aborted)back(e instanceof TypeError?'無法核對上傳狀態，請重新連線比較。':e.message);}
            finally{ctrl.abort();}
          });
        };
        for(const el of root.querySelectorAll('input'))el.oninput=()=>box.replaceChildren();
      }catch(e){fail(e);}
      finally{btn.disabled=false;}
    };
  }
};
