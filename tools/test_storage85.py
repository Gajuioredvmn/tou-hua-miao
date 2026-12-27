"""Actual reloads, isolated durable storage and a simulated two-device WebDAV client."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

game=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html'
shots=Path(sys.argv[2]) if len(sys.argv)>2 else None
url='https://restore85.test/tou-hua-miao/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    ctx=browser.new_context(viewport={'width':375,'height':760},has_touch=True,is_mobile=True)
    p=ctx.new_page()
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:400]))
    p.add_init_script("""const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
        localStorage.setItem('thm-mute','1');""")
    def ready():
        p.wait_for_function('window.__TH && __TH.UI.modalOpen')
    p.goto(url)
    ready()
    print(p.evaluate("""async()=>{
      const {G,UI,HOME,NightScene,newRun,Journey82:J,loadSave,setScene}=__TH;
      UI.closeModal();
      const r=G.run=newRun();r.month=2;r.night=1;r.nightIdx=5;r.nightEvents={'2-1':null};
      setScene(new NightScene(1));const s=G.scene;s.update(.016);s.time=1400;
      if(!J.save(s))throw Error('initial');
      const hm=s.zone=new HOME.Home(s,HOME.HOMES.lin);
      s.mode='zone';s.time=1410;
      const f=hm.flowers.find(f=>f.avail);
      hm.target={kind:'flower',o:f};hm.action();
      hm.target={kind:'gate'};hm.action();
      UI.pause();window.dispatchEvent(new Event('pagehide'));
      const d=loadSave();
      if(!d.mid82||d.mid82.time!==1410||d.mid82.deposited.length!==1||d.run.homes.lin.got[f.id]!==5)
        throw Error('lost indoor delivery');
      return 'Indoor gate saved the flower at the correct time';
    }"""))
    p.reload();ready()
    p.locator('.title .primary').tap()
    p.wait_for_function("__TH.G.scene.kind==='night'")
    print(p.evaluate("""async()=>{
      const {G,UI,HOME,NightScene,newRun,Journey82:J,loadSave,setScene,Flow,Vault81:V}=__TH;
      const s=G.scene;
      if(s.time!==1410||s.deposited.length!==1||s.zone||s.cat.carry.length)throw Error('wrong resume');
      const hm=new HOME.Home(s,HOME.HOMES.lin);
      if(hm.flowers.find(f=>f.id==='desk').avail)throw Error('repeated harvest');
      UI.closeModal();UI.fade=f=>f();
      const r=G.run=newRun();r.month=3;r.night=2;r.nightIdx=10;r.venue='expo';r.nightEvents={'3-2':null};
      setScene(new NightScene(2));const e=G.scene;e.update(.016);
      const z=e.zone,flower=z.ex.find(i=>i.full);
      z.target={kind:'pot',e:flower};z.action();
      z.target={kind:'cart',x:10,y:42};z.action();await Promise.resolve();
      const d=V.parse(localStorage.getItem('thm-save-v1'),true);
      if(!d.mid82?.expo85||d.mid82.deposited.length!==1)throw Error('expo '+[J.valid(J.capture(e)),e.mode,JSON.stringify(z.checkpoint85())]);
      Flow.resume(d);G.scene.update(.016);
      if(G.scene.zone.id!=='expo'||G.scene.zone.dep!==1||G.scene.zone.ex[flower.i].full)throw Error('expo reset');
      return 'Actual Continue, no duplicate indoor harvest and saved expo cart OK';
    }"""))
    p.evaluate("""async()=>{
      const {G,UI,newRun,saveGame,Archive85:A,Journey82:J}=__TH;
      J.replacing=false;UI.closeModal();const r=G.run=newRun();r.month=5;r.money=10987;r.store.expand=2;
      if(!saveGame('shop',2))throw Error('mirror source');
      await A.pending;
      if(A.items.last!==localStorage.getItem('thm-save-v1'))throw Error('no mirror');
      J.replacing=true;
      localStorage.removeItem('thm-save-v1');localStorage.removeItem('thm-history-v1');
    }""")
    p.reload();ready()
    p.locator('[data-title-files85]').tap()
    p.wait_for_selector('[data-restore85="0"]')
    assert 'Lv.2' in p.locator('[data-diagnosis85]').inner_text()
    if shots:p.screenshot(path=shots/'backup85.png')
    p.locator('[data-restore85="0"]').tap()
    with p.expect_navigation():
        p.locator('.card.small .primary').tap()
    ready()
    assert p.evaluate('__TH.loadSave().run.money===10987')
    print('Separate browser database restored a completely missing main slot')
    p.evaluate("""async()=>{
      const {G,loadSave,saveGame,Archive85:A}=__TH;
      G.run=loadSave().run;G.run.money=87123;
      if(!saveGame('shop',2))throw Error('bad source');
      await A.pending;
      localStorage.setItem('thm-save-v1','{bad');
    }""")
    p.reload();ready()
    assert p.locator('.title .primary').inner_text()=='檢查備份'
    p.locator('.title .primary').tap()
    p.wait_for_selector('[data-restore85="0"]')
    assert p.evaluate('__TH.Archive85.best().run.money===87123&&JSON.parse(__TH.Archive85.items.protected).run.money===87123')
    assert p.evaluate("localStorage.getItem('thm-save-v1')==='{bad'")
    p.locator('[data-restore85="0"]').tap()
    with p.expect_navigation():
        p.locator('.card.small .primary').tap()
    ready()
    assert p.evaluate("__TH.loadSave().run.money===87123&&localStorage.getItem('thm-save-v1-damaged83')==='{bad'")
    print('Damaged primary preserved and latest verified progress restored')
    p.locator('[data-title-files85]').tap()
    p.locator('[data-cloud85]').tap()
    assert not p.locator('input[type=password]').is_visible()
    print(p.evaluate("""async()=>{
      const {Cloud85:C,loadSave,Vault81:V,Safe83:S}=__TH;
      const old=window.fetch,ok=(v,m)=>{if(!v)throw Error(m);};
      let raw=null,tag=0,calls=0;
      window.fetch=async(url,req)=>{
        calls++;ok(url==='https://cloud.test/folder/tou-hua-miao-slot1.json'&&req.credentials==='omit'&&req.redirect==='error','endpoint');
        if(req.method==='GET')return raw?new Response(raw,{headers:{ETag:JSON.stringify(String(tag))}}):new Response('',{status:404});
        if(raw?req.headers['If-Match']!==JSON.stringify(String(tag)):req.headers['If-None-Match']!=='*')return new Response('',{status:412});
        raw=req.body;tag++;return new Response('',{status:201});
      };
      const login=()=>C.connect('https://cloud.test/folder','test','temporary');
      try{
        await C.connect('http://cloud.test','test','temporary').then(()=>{throw Error('unsafe HTTP')},()=>{});
        ok(!calls,'no insecure connection');
        const first=await login(),save=loadSave();
        await first.upload(save);
        const a=await login(),b=await login();
        ok(b.remote.d.run.money===87123,'second device');
        save.run.money=27654;await a.upload(save);
        let stale=false;try{await b.upload(b.remote.d);}catch(e){stale=e.message.includes('另一台');}
        ok(stale&&V.parse(raw,true).run.money===27654&&loadSave().run.money===87123,'conflict');
        raw=raw.replace('27654','27655');
        let corrupt=false;try{await login()}catch(e){corrupt=true;}
        ok(corrupt,'corrupt file');
      }finally{window.fetch=old;}
      return 'Two simulated WebDAV devices, checksum and stale write guard OK';
    }"""))
    p.evaluate("""()=>{const d=__TH.loadSave();d.release=87;localStorage.setItem('thm-save-v1',__TH.Safe83.pack(d));}""")
    p.reload();ready()
    assert p.evaluate("!!__TH.Safe83.future && document.querySelector('.title .primary').disabled")
    assert not errors,errors
    browser.close()
