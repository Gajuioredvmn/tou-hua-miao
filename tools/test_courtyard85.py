"""Check patio, layout, rotations, rewards and persistent save on a mobile screen."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright
game=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html'
shots=Path(sys.argv[2]) if len(sys.argv)>2 else None
url='http://patio.test/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    p=browser.new_page(viewport={'width':390,'height':806},has_touch=True,is_mobile=True)
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:300]))
    p.add_init_script("""const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
        localStorage.setItem('thm-mute','1');""")
    def tap(q):
        p.locator(q).first.tap(timeout=5000)
    def shot(name):
        assert p.evaluate('__TH.UI.cardEl.scrollWidth<=__TH.UI.cardEl.clientWidth+1')
        if shots:p.screenshot(path=shots/('yard85-'+name+'.png'))
    p.goto(url)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen')
    p.evaluate("""()=>{
      const {G,UI,DayScene,setScene,newRun}=__TH;UI.closeModal();G.run=newRun();G.run.month=2;
      setScene(new DayScene(2));UI.closeModal();UI.pause();
    }""")
    tap('[data-page=courtyard85]')
    tap('[data-bed85="0"]')
    tap('[data-bed85="1"]')
    assert p.evaluate("__TH.loadSave().run.courtyard85.beds[0].water")
    p.evaluate("""()=>{
      const {G,Courtyard85:Y}=__TH;
      Y.dawn(G.run,{n:1});Y.dawn(G.run,{n:1});
      Y.open(G.run,()=>__TH.UI.pause());
    }""")
    tap('[data-bed85="0"]')
    tap('[data-bed85="1"]')
    assert p.evaluate("__TH.loadSave().run.courtyard85.petals===4")
    tap('[data-grow85]')
    for i in range(4):
        tap('[data-seed85="%d"]'%i)
        tap('[data-bed85="%d"]'%i)
    print(p.evaluate("""()=>{
      const {G,Courtyard85:Y,UI,Vault81:V,Season83}=__TH,r=G.run;
      const ok=(x,m)=>{if(!x)throw Error(m)};
      ok(r.courtyard85.level===1&&r.courtyard85.petals===0,'upgrade');
      for(let t=2;t<=4;t++){
        Y.dawn(r,{n:t});Y.dawn(r,{n:t});
        for(let i=0;i<4;i++){
          const b=r.courtyard85.beds[i];ok(b.age===Math.min(t-1,Y.seeds[i][3]),'double growth');
          if(b.age<Y.seeds[i][3])ok(Y.act(r,i,0),'water');
        }
      }
      for(let i=0;i<4;i++)ok(Y.act(r,i,0),'gather');
      const stamps=Season83.make(r).stamps;
      ok(r.courtyard85.petals===21&&Y.exchange(r)&&r.season83.stamps===stamps+1,'exchange');
      ok(!Y.valid({...r.courtyard85,level:9}),'reject level');
      ok(V.parse(localStorage.getItem('thm-save-v1'),true).run.courtyard85.harvest.every(Boolean),'save');
      Y.open(r,()=>UI.pause());
      return 'Planting, watering, harvest-once, expansions, stamp exchange OK';
    }"""))
    tap('[data-grow85]')
    p.evaluate("""()=>{
      const {UI,G,Courtyard85:Y}=__TH,r=G.run;
      for(let i=0;i<6;i++)Y.act(r,i,i%4);
      for(const b of r.courtyard85.beds)b.age=Y.seeds[b.id][3];
      UI.closeModal();Y.open(r,()=>{UI.closeModal();UI.pause();});
    }""")
    shot('flowers')
    tap('.card .primary')
    tap('[data-page=layout]')
    tap('[data-garden85]')
    tap('[data-piece=arch]')
    tap('[data-spot="30"]')
    tap('[data-turn85]')
    tap('[data-turn85]')
    tap('[data-undo84]')
    shot('furniture')
    tap('.card .primary')
    assert p.evaluate('__TH.loadSave().run.decor82.turn.arch===1&&__TH.loadSave().run.layout81.arch===30')
    tap('[data-page=save]')
    p.wait_for_selector('[data-diagnosis85] b')
    shot('save')
    p.set_viewport_size({'width':320,'height':568})
    shot('compact')
    assert not errors,errors
    print('Furniture rotation and undo, slot, mobile layout OK')
    browser.close()
