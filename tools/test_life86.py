"""Mobile UI, slot pin and read-only exploration, growth, repeat business and awards."""
from pathlib import Path
from shutil import which
import os
import sys
from playwright.sync_api import sync_playwright
game=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html'
url='https://tour.test/'
with sync_playwright() as pw:
    b=pw.webkit.launch() if os.environ.get('THM_WEBKIT')=='1' else pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    p=b.new_page(viewport={'width':360,'height':735},has_touch=True,is_mobile=True)
    p.set_default_timeout(12000)
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.add_init_script("""const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
        localStorage.setItem('thm-mute','1');""")
    errs=[]
    p.on('pageerror',lambda e:errs.append(e.stack[:250]))
    def tap(s):p.locator(s).first.tap()
    def ready():p.wait_for_selector('.title [data-roam86]')
    p.goto(url);ready()
    p.evaluate("""()=>{
      const {G,UI,setScene,newRun,DayScene,Day84,Life86:L,Neighborhood85:N,Archive85:A,Vault81:V}=__TH;
      UI.closeModal();const r=G.run=newRun();r.month=3;r.money=8012;
      r.stock=['tulip','rose','tulip'].map(t=>({t,fresh:1,owner:'public'}));
      setScene(new DayScene(2));UI.closeModal();const s=G.scene;
      s.startShop();s.opened84=true;s.step84=79;s.remaining84=4;
      const o=L.state(r);
      r.neighborhood85=N.empty();
      for(const f of r.neighborhood85.folk)Object.assign(f,{visits:1,met:1,harvest:1,hearts:1,choice:1});
      for(let i=1;i<=2;i++){
        s.shopperN=0;s.spawnShopper();const h=s.shoppers.at(-1);
        if(i===2&&h.shop.want!=='tulip')throw Error('forgot favorite');
        h.shop.carry=[r.stock.splice(r.stock.findIndex(f=>f.t==='tulip'),1)[0]];
        h.shop.st='pay';s.queue=[h];s.checkoutFirst();
      }
      if(o.visits[2]!==2||o.favorites!==1)throw Error('lost visits');
      const job={n:1,stats:{caught:0},deposited:[{t:'rose',fresh:1}]};
      L.finish(r,job,'storm');const c=r.cans;
      L.finish(r,job,'storm');
      if(c!==r.cans||o.wins!==1||!L.valid(o)||L.valid({...o,trait:12}))throw Error('quest');
      const extra={n:2,stats:{caught:0},deposited:[{t:'rose',fresh:1},{t:'tulip',fresh:1}]};
      o.challenge=L.quest(r,2,'fog').t;
      const target=c+L.quest(r,2,'fog').bonus+3;
      L.finish(r,extra,'fog');L.finish(r,extra,'fog');
      if(r.cans!==target||o.lastMsg!==3)throw Error('challenge bonus');
      o.xp=20;
      if(!Day84.save(s))throw Error('save');
      V.parse(localStorage.getItem('thm-save-v1'),true);
      UI.pause();
    }""")
    tap('[data-page=life86]');tap('[data-trait86="1"]');tap('[data-coat86]')
    assert p.evaluate('__TH.loadSave().run.life86.coat===1')
    tap('[data-tab86="1"]')
    for i in range(3):
        tap('[data-letter86="1"]');tap('.small .primary')
    assert p.evaluate('__TH.loadSave().run.life86.letters.length===3')
    for i in [2,3,0]:
        tap('[data-tab86="%d"]'%i)
        for w,h in [(320,568),(667,375),(390,806)]:
            p.set_viewport_size({'width':w,'height':h})
            assert p.evaluate('__TH.UI.cardEl.scrollWidth<=__TH.UI.cardEl.clientWidth+1')
    tap('.card .primary');tap('[data-page=layout]')
    tap('[data-piece="star86"]');tap('[data-spot="30"]');tap('.card .primary')
    tap('[data-page=save]');tap('[data-keep86]');tap('.small .primary')
    p.wait_for_selector('[data-take86]')
    old=p.evaluate('__TH.Progress86.favorite().run.money')
    p.evaluate("""async()=>{
      const {G,saveGame,Archive85:A,Vault81:V,Progress86:P}=__TH;
      for(let i=0;i<12;i++){G.run.money+=100;if(!saveGame('shop',2))throw Error('rotate');}
      await A.pending;
      if(!P.favorite().run.layout81.star86)throw Error('lamp');
      if(V.history().length!==3)throw Error('rotation');
      for(let i=2;i<=3;i++)localStorage.setItem('thm-save-v1-slot'+i,localStorage.getItem('thm-save-v1'));
    }""")
    p.reload();ready()
    snapshot="""()=>Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(k=>k.startsWith('thm-save')||k.startsWith('thm-history')).sort().map(k=>[k,localStorage.getItem(k)])"""
    before=p.evaluate(snapshot)
    tap('[data-roam86]');tap('.small .primary')
    p.evaluate("""()=>{
      const {G,UI,Day84,saveGame,clearSave,Journey82:J,Vault81:V}=__TH;
      if(!G.explore86||G.scene.kind!=='night'||saveGame('night',2)||V.patch(G.run,['money']))throw Error('explore');
      G.scene.update(.016);J.save(G.scene);Day84.flush();clearSave();
      window.dispatchEvent(new Event('pagehide'));UI.closeModal();UI.pause();
    }""")
    assert before==p.evaluate(snapshot)
    p.get_by_text('回到標題',exact=True).tap();ready()
    assert before==p.evaluate(snapshot)
    tap('[data-title-files85]');tap('[data-take86]')
    with p.expect_navigation():tap('.small .primary')
    ready()
    assert p.evaluate('__TH.loadSave().run.money')==old
    assert not errs,errs
    print('Repeat guests, weather, 3 chapters, coat, rare lamp, 3 viewports, protected keepsake, read-only walk and restore passed')
    b.close()
