"""Exercise quota failures, duplicate retries, real restore and concurrent writers with isolated saves."""
from pathlib import Path
import json, os, shutil
from playwright.sync_api import sync_playwright

site='https://game-check.test/tou-hua-miao/'
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=(pw.webkit.launch(executable_path=os.getenv('THM_WEBKIT_PATH')) if os.getenv('THM_WEBKIT')
             else pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl']))
    p=browser.new_page(viewport={'width':320,'height':568},has_touch=True,is_mobile=True,service_workers='block')
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:300]))
    p.route('**/*',lambda r:r.fulfill(path=root/'index.html') if r.request.url==site else r.abort())
    p.add_init_script("""const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
      localStorage.setItem('thm-mute','1');localStorage.setItem('thm-music','0');
      window.key87='thm-save-v1';
      const put=Storage.prototype.setItem;
      window.writes=0;
      Storage.prototype.setItem=function(k,v){
        if(window.full87)throw new DOMException('quota','QuotaExceededError');
        if(k===key87){
          writes++;
        }
        return put.call(this,k,v);
      };
      window.raw87=()=>localStorage.getItem(key87);""")

    def start():
        p.goto(site,wait_until='domcontentloaded',timeout=60000)
        p.wait_for_function('window.__TH && __TH.UI.modalOpen')
        p.evaluate('()=>{__TH.UI.fade=f=>f()}')
    def tap(s):
        p.locator(s).first.tap(timeout=8000)

    start()
    p.evaluate("""()=>{
      const {UI,G,newRun,TW,saveGame,setScene}=__TH;UI.closeModal();
      G.run=newRun();Object.assign(G.run,{month:7,money:300000,night:1,nightIdx:25});
      TW.townOf(G.run).seen=1;
      if(!saveGame('shop',2))throw Error('shop fixture');
      const s=new TW.TownScene(G.run,2);
      setScene(s,'none',true);
      for(let i=0;i<55;i++)s.update(.04);
      UI.closeModal();s.ui();
      if(__TH.R3.on){s.render3D();document.querySelector('#town .mapToggle86').click();}
    }""")
    tap('#town [data-b=station]')
    tap('#town [data-buy]')
    p.evaluate("""()=>{
      const {Progress86:P}=__TH;
      const safePartyCount=()=>__TH.G.scene.works.length;
      if(!P.keep(raw87(),null))throw Error('favorite');
      window.parties87=safePartyCount();window.original=raw87();window.history87=localStorage.getItem(__TH.Vault81.key);
      window.full87=true;
    }""")
    p.locator('#town .tw-card button').filter(has_text='擴建').first.tap()
    tap('[data-retry87]')
    assert p.evaluate("""async()=>{
      const {G,UI,Day84,Vault81:V,Archive85:A,Progress86:P}=__TH;await A.pending;
      const d=V.parse(A.items.rescue,true);
      return G.run.money===250000&&G.run.town.b.station.lv===1&&G.scene.works.length===parties87&&document.querySelector('.hold87 small').innerText.includes('車站前店 Lv.2')&&
        !UI.toastEl.innerText.includes('擴建完成')&&Day84.note.classList.contains('fail84')&&
        raw87()===original&&localStorage.getItem(V.key)===history87&&localStorage.getItem(P.key)===original&&
        d.run.money===208000&&d.run.town.b.station.lv===2&&d.run.money===V.rescue84.run.money;
    }""")
    with p.expect_download() as download:
        tap('[data-export87]')
    raw=download.value.path().read_text()
    assert p.evaluate("r=>__TH.Vault81.parse(r,true).run.money===208000",raw)
    p.evaluate("""()=>{
      const b=document.querySelector('[data-retry87]');window.full87=false;
      const before=writes;b.click();b.click();window.count87=writes-before;
    }""")
    assert p.evaluate("""()=>{
      const {G,Day84,Vault81:V,Progress86:P,loadSave}=__TH,d=loadSave();
      return count87===1&&G.run.money===208000&&G.run.town.b.station.lv===2&&
        d.run.money===208000&&d.run.town.b.station.lv===2&&!V.rescue84&&
        !Day84.note.classList.contains('fail84')&&localStorage.getItem(P.key)===original;
    }""")
    print('Station upgrade, rescue download, checksum, history, favorite and double retry OK')
    start()
    tap('.title .primary')
    p.wait_for_selector('.shop .buy[data-id]:enabled')
    p.evaluate('window.original=raw87();window.full87=true')
    tap('.shop .buy[data-id]:enabled')
    assert p.evaluate("""async()=>{
      const {G,Vault81:V,Archive85:A}=__TH;await A.pending;
      const d=V.parse(A.items.rescue,true);
      window.dispatchEvent(new Event('pagehide'));
      return raw87()===original&&G.run.money===208000&&d.run.money<208000&&d.run.town.b.station.lv===2;
    }""")
    rescue=p.evaluate('__TH.Archive85.items.rescue')
    start()
    assert p.evaluate('JSON.parse(raw87()).run.money===208000')
    tap('[data-title-files85]')
    tap('[data-restore85="0"]')
    with p.expect_navigation():
        tap('.card.small .primary')
    p.wait_for_function('window.__TH && __TH.UI.modalOpen')
    recovered=json.loads(p.evaluate('raw87()'))
    assert recovered['run']==json.loads(rescue)['run']
    assert p.evaluate('__TH.Progress86.favorite().run.money')==250000
    print('Shop quota, pagehide, restart, explicit rescue restore and original favorite OK')
    p.evaluate('()=>{__TH.UI.fade=f=>f()}')
    tap('.title .primary')
    p.wait_for_selector('.shop .buy[data-id]:enabled')
    p.evaluate('window.full87=true')
    tap('.shop .buy[data-id]:enabled')
    p.wait_for_selector('[data-retry87]')
    p.evaluate("""()=>{
      const {Safe83:S,loadSave}=__TH;const other=loadSave();
      other.run.money=98765;window.full87=false;
      localStorage.setItem(key87,S.pack(other));
    }""")
    tap('[data-retry87]')
    assert p.evaluate("__TH.Safe83.conflict&&__TH.loadSave().run.money===98765&&document.querySelector('[data-retry87]').disabled")
    assert not errors,errors
    print('A newer write prevents retry from overwriting another tab')
    p.add_init_script("""const get87=Storage.prototype.getItem;
      Storage.prototype.getItem=function(k){
        if(k==='thm-save-v1'&&!window.allowed87)throw new DOMException('denied','SecurityError');
        return get87.call(this,k);
      };""")
    start()
    assert p.evaluate("""()=>{
      const {G,newRun,saveGame,Safe83:S}=__TH;
      window.allowed87=true;G.run=newRun();
      return !saveGame('shop',2)&&S.conflict&&JSON.parse(raw87()).run.money===98765;
    }""")
    assert not errors,errors
    print('Restoring permission cannot overwrite a slot that was unreadable on boot')
    browser.close()
