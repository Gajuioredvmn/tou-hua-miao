"""Check every 2D map button, a real purchase, text conversation and return to the evening save."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
game=root/'dist'/'test.html'
url='http://atlas.test/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    p=browser.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:280]))
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.add_init_script("""const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='loop'?(window.tick86=f,0):raf(f);
      localStorage.setItem('thm-mute','1');localStorage.setItem('thm-music','0');""")
    p.goto(url,wait_until='domcontentloaded',timeout=90000)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen')
    p.evaluate("""()=>{
      const {UI,G,View,newRun,R3,saveGame,TW,ALX,setScene}=__TH;
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      check(!R3.on,'expected Canvas 2D');UI.fade=f=>f();UI.closeModal();
      const run=G.run=newRun(); Object.assign(run,{money:8900000,month:7,night:1,nightIdx:25});
      const T=TW.townOf(run);T.seen=1;T.own=true;
      check(saveGame('shop',2),'create evening');
      const town=new TW.TownScene(run,2);
      window.map86=k=>{
        UI.closeModal();
        const s=k==='town'?town:k==='alst'?new ALX.StreetScene(run,2):new TW.WorldScene(town);
        setScene(s,'none',true);s.sel=null;
        for(let i=0;i<50;i++)s.update(.04);
        UI.closeModal();s.ui();s.render(View.ctx);
        const data=View.ctx.getImageData(0,0,View.w,View.h).data;
        let a=255,b=0;
        for(let j=0;j<data.length;j+=24){a=Math.min(a,data[j]);b=Math.max(b,data[j]);}
        check(b-a>24,k+' blank background');
      };
      window.buttons86=k=>{
        dispatchEvent(new Event('resize'));tick86(performance.now());
        const root=document.getElementById(k),nav=root.querySelector('.locations86');
        const card=root.querySelector('.tw-card');
        check(!root.hidden&&root.classList.contains('index86'),k+' no directory');
        check(nav.scrollWidth<=nav.clientWidth+1,k+' overflow');
        const r=card.getBoundingClientRect();
        check(r.top>=0&&r.bottom<=innerHeight+.5&&r.right<=innerWidth+.5,k+' details clipped');
        const pins=root.querySelectorAll('.tw-pin');
        check(pins.length===({town:6,world:8,alst:10})[k],k+' missing locations');
        for(const b of root.querySelectorAll('.locations86 button')){
          b.scrollIntoView({block:'center',behavior:'instant'});
          const r=b.getBoundingClientRect();
          check(r.width>=40&&r.height>=40&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),k+' covered '+b.textContent);
        }
        return pins.length;
      };
      window.checkAll86=k=>{
        const key=k==='town'?'b':k==='world'?'c':'k';
        const q='#'+k+' .tw-pin';
        for(const id of [...document.querySelectorAll(q)].map(b=>b.dataset[key])){
          document.querySelector(q+'[data-'+key+'="'+id+'"]').click();
          check(G.scene.sel===id,'select '+id);
          document.querySelector('#'+k+' [data-x]').click();
          check(!G.scene.sel,'close '+id);
        }
      };
    }""")
    for k in ('alst','world','town'):
        p.evaluate('k=>map86(k)',k)
        for w,h in ((320,568),(568,320),(390,844),(844,390)):
            p.set_viewport_size({'width':w,'height':h})
            p.evaluate('k=>buttons86(k)',k)
        p.evaluate('k=>checkAll86(k)',k)
    p.set_viewport_size({'width':320,'height':568})
    p.evaluate("buttons86('town')")
    old=p.evaluate('__TH.G.run.money')
    p.locator('#town [data-b=station]').tap()
    p.locator('#town [data-buy]').tap()
    cost=p.evaluate('__TH.TW.BRANCHES[0].cost')
    assert p.evaluate('__TH.G.run.money')==old-cost
    p.locator('#town [data-x]').tap()
    p.locator('#town [data-f=zhou]').tap()
    assert p.evaluate("__TH.UI.modalOpen && !__TH.G.run.town.folk?.zhou")
    assert '乘客' in p.locator('#modal').inner_text()
    p.evaluate("""()=>{
      const {UI,G}=__TH;
      for(let i=0;i<10&&UI.modalOpen;i++)UI.cardEl.querySelector('.btns .primary').click();
      if(UI.modalOpen || G.run.town.folk.zhou!==1)throw Error('story not recorded');
    }""")
    p.locator('#town [data-globe]').tap()
    p.evaluate("()=>{__TH.G.scene.update(.05);buttons86('world')}")
    p.locator('#world [data-c=moon]').tap()
    p.locator('#world [data-x]').tap()
    p.locator('#world [data-back]').tap()
    assert p.evaluate("__TH.G.scene.kind==='town'&&!localStorage.getItem('thm-err')")
    p.reload(wait_until='domcontentloaded',timeout=90000)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen')
    assert p.evaluate("""()=>{
      const d=__TH.loadSave();return [d.kind,d.n,d.run.money,d.run.town.b.station.lv,d.run.town.folk.zhou]
    }""")==['shop',2,old-cost,1,1]
    assert not errors,errors
    browser.close()
print('24 location buttons in four viewports, purchase, conversation, globe and evening reload OK')
