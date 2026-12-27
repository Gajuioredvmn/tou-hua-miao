"""V84 story, furniture, continuing goals and patrol tests. Only use disposable profiles."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
game=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'index.html'
shots=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else None
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    p=b.new_page(viewport={'width':390,'height':760},is_mobile=True,has_touch=True)
    url='http://alley.test/'
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:250]))
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.add_init_script("""const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);localStorage.setItem('thm-mute','1')""")
    def tap(q):
        p.locator(q).first.tap(timeout=6500)
    def shot(name):
        assert p.evaluate('__TH.UI.cardEl.scrollWidth<=__TH.UI.cardEl.clientWidth+1')
        if shots:p.screenshot(path=shots/('test84-'+name+'.png'))
    p.goto(url)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen')
    print(p.evaluate("""()=>{
      const {UI,G,World84:W,NightScene,DayScene,NightWalk81:N,setScene,newRun,Journey82:J,Vault81:V,loadSave,Season83:S}=__TH;
      window.ok84=(v,m)=>{if(!v)throw Error(m)};
      UI.closeModal();let r=G.run=newRun();r.month=2;
      for(let n=1;n<=3;n++){
        r.night=n;r.nightIdx=4+n;r.nightEvents={['2-'+n]:null};
        r.routes81={lin:[3,0,0],bo:[0,3]};
        setScene(new NightScene(n));const s=G.scene;s.update(.016);
        ok84(s.lin.route.length===11&&s.bo.route.length===6,'memory '+[s.lin.route.length,s.bo.route.length,n]);
        const [x,y]=W.stories[n-1];let found=false;
        for(let dx=-1;dx<=1;dx+=.25)for(let dy=-1;dy<=1;dy+=.25){
          const a=(x+dx)*12,c=(y+dy)*12;
          if(!found&&Math.hypot(dx,dy)<1.15&&!s.cat.hits(s,a,c)){s.cat.x=a;s.cat.y=c;found=true;}
        }
        ok84(found,'blocked '+n);
        for(let i=0;i<30;i++)W.step(s,.05);
        ok84(r.world84?.seen===n&&J.save(s),'collect '+n);
        const d=V.parse(localStorage.getItem('thm-save-v1'),true);
        G.run=r=d.run;const t=J.restore(d);setScene(t,undefined,true);
        W.step(t,1.25);ok84(r.world84.seen===n,'duplicate');
        const q={n,deposited:[{t:'rose',owner:'public'},{t:'orchid',owner:'bo'},{t:'jasmine',owner:'lin'}],stats:{caught:0}};
        const prev=r.cans;W.finish(r,q);W.finish(r,q);ok84(r.cans===prev+2,'commission');
      }
      const season=S.make(r);season.stamps=8;season.shop=2;season.letters={lin:2,public:3,bo:2,mansion:3,wang:2};
      setScene(new DayScene(4));UI.pause();
      return 'Patrol changes, accessible clues and nightly event rewards OK';
    }"""))
    tap('[data-page=alley84]')
    shot('story')
    tap('[data-letter84="1"]')
    tap('.card.small .primary')
    assert p.evaluate('__TH.loadSave().run.world84.reply===1&&__TH.G.run.season83.stamps===11')
    tap('[data-page84="1"]')
    for i in [1,2]:
        tap('[data-room84]')
        tap('.card.small .primary')
        assert p.evaluate('__TH.loadSave().run.world84.extension')==i
    tap('[data-arrange84]')
    tap('[data-piece=bench]');tap('[data-spot="45"]')
    tap('[data-piece=light]');tap('[data-spot="37"]')
    tap('[data-spot="38"]');tap('[data-undo84]')
    shot('furniture')
    tap('.card .primary')
    assert p.evaluate('__TH.loadSave().run.layout81.bench===45 && __TH.loadSave().run.layout81.light===37')
    tap('[data-page84="2"]')
    tap('[data-endless84]')
    shot('endless')
    print(p.evaluate("""()=>{
       const {World84:W,G,Vault81:V,loadSave}=__TH,r=G.run;
       const d=V.parse(localStorage.getItem('thm-save-v1'),true);
       ok84(W.allowed(d.run),'endless');
       const bar=__TH.UI.rentBar({...r,money:0});
       ok84(!bar.includes('NaN')&&bar.includes('本月免租'),'zero rent');
       ok84(__TH.UI.rentBar({...r,debt:500}).includes(' / 500'),'preserve prior debt');
       const stamp=r.season83.stamps;
       for(let i=0;i<12;i++){
          r.month=3+Math.floor(i/4);
          const q={n:1+i%4,deposited:['rose','jasmine','orchid','periwinkle','tanhua'].map(t=>({t,owner:'public'})),stats:{caught:0}};
          W.finish(r,q);W.finish(r,q);
       }
       ok84(r.season83.stamps===stamp+6&&r.world84.round===3,'4-night payouts');
       return 'Stories, new shop areas, undo, slot import, 12 nights of rotating goals OK';
    }"""))
    for w,h in [(320,568),(568,320)]:
        p.set_viewport_size({'width':w,'height':h})
        for i in range(3):
            tap('[data-page84="'+str(i)+'"]')
            shot('compact-%d-%d'%(w,i))
    assert not errors,errors
    b.close()
