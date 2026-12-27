"""Calendar, story choices, stamps, endings and interactive loft in the shipping page."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
game=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'index.html'
shots=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else None
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    p=b.new_page(viewport={'width':390,'height':751},is_mobile=True,has_touch=True)
    url='http://seasons.test/'
    errors=[]
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.on('pageerror',lambda e:errors.append(e.stack[:350]))
    p.add_init_script("""const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
      localStorage.setItem('thm-mute','1');localStorage.setItem('thm-music','0')""")
    def tap(s):
        p.locator(s).first.tap(timeout=7000)
    def shot(k):
        assert not errors,errors
        assert p.evaluate("""()=>{const el=__TH.UI.cardEl;return el.clientWidth+1>=el.scrollWidth && !localStorage.getItem('thm-err')}"""),k
        if shots:p.screenshot(path=shots/('s83-'+k+'.png'))
    p.goto(url)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen')
    print(p.evaluate("""()=>{
      const {G,UI,Season83:S,newRun,Flow,setScene,NightScene,DayScene,Journey82:J,Vault81:V,loadSave,ART,View}=__TH;
      const ok=(v,t)=>{if(!v)throw Error(t)};
      const stamp=Date.UTC(2026,0,4,15,59);
      const a=newRun(),b=S.quests(a,stamp);
      const d=b.day,w=b.week;
      S.quests(a,stamp+59000);ok(b.day===d&&b.week===w,'early');
      S.quests(a,stamp+61000);ok(b.day.key===d.key+1&&b.week.key===w.key+1,'Taipei weekday');
      for(let i=0;i<4;i++){
        UI.closeModal();const r=G.run=newRun();
        Object.assign(r,{month:1+i*3,night:1,nightIdx:i*12+1,nightEvents:{[i?r.month+'-1':1]:null}});
        setScene(new NightScene(1));const n=G.scene;n.update(.016);
        const key=S.festivals[i][2],f=n.pots.find(p=>p.t===key&&p.avail);
        ok(f&&f.owner==='public'&&G.icons[key]&&ART.pot(f,n),'festival '+key);
        f.draw(View.ctx,n);
        f.avail=false;n.cat.carry=[{t:key,pot:f,fresh:1}];n.depositAll();
        ok(n.deposited.length===1&&J.save(n),'deposit');
        const sv=V.parse(localStorage.getItem('thm-save-v1'));
        G.run=sv.run;const scene=J.restore(sv);setScene(scene,undefined,true);
        ok(scene.deposited[0].t===key&&!scene.pots[f.idx].avail,'resume '+key);
        const res={n:1,deposited:scene.deposited.slice(),stats:scene.stats,timeUp:false,lost:0,tanhua:false,rose:false,rosePetals:0};
        const delay=window.setTimeout;window.setTimeout=()=>0;
        try{Flow.nightDone(res)}finally{window.setTimeout=delay}
        ok(G.run.season83.found[key]===1&&G.run.stock.some(x=>x.t===key),'sales '+key);
        ok(!S.finish(G.run,res),'double');
        ok(G.run.cuttings[key]===1,'cutting '+key);
        setScene(new DayScene(2));G.scene.render(View.ctx);
        ok(V.parse(localStorage.getItem('thm-save-v1')).run.season83.fest[i]===1,'persist '+key);
      }
      // Play the regular garden UI with the actual cutting from each festival.
      const grow=G.run=newRun();grow.month=2;grow.garden.lv=2;
      for(const [,,key] of S.festivals)grow.cuttings[key]=1;
      UI.shop(grow,()=>{},1);
      document.querySelector('[data-tab="garden"]').click();
      for(const [i,[,,key]] of S.festivals.entries()){
        document.querySelector('[data-pot="'+i+'"]').click();
        document.querySelector('[data-plant="'+key+'"]').click();
        const d=V.parse(localStorage.getItem('thm-save-v1'));
        ok(d.run.garden.plots[i].t===key && d.run.cuttings[key]===0,'garden '+key);
      }
      const r=G.run=newRun();UI.closeModal();r.month=2;r.night=1;r.nightIdx=5;
      const s=S.quests(r);s.day.i=0;s.week.i=0;
      const flowers=S.letters.map(([owner])=>({t:'rose',fresh:1,owner}));
      for(let i=1;i<=4;i++)S.finish(r,{n:i,deposited:flowers,stats:{caught:0}});
      ok(s.day.n===4&&s.week.n===20&&s.stamps===15,'accounting '+s.stamps);
      const other={...s,shop:2,letters:{public:3,lin:3,wang:3,bo:2,mansion:2}};
      ok(S.ending(other)[0]==='只有貓知道的小徑','quiet');
      setScene(new DayScene(2));G.scene.mode='play';UI.pause();
      return 'Day and week rollover, 4 festivals, cuttings, rooftop planting, resume, stock, deduplication OK';
    }"""),flush=True)
    tap('[data-page=spring83]')
    shot('calendar')
    tap('[data-topic83="2"]')
    tap('[data-bloom83="3"]')
    shot('flowers')
    tap('[data-topic83="1"]')
    shot('mail')
    tap('[data-answer83="0-2"]')
    p.keyboard.press('Escape')
    assert p.evaluate('__TH.G.run.season83.letters.public===1')
    for i in range(5):
        tap('[data-answer83="'+str(i)+'-2"]')
        tap('.card.small .primary')
    assert p.evaluate("__TH.loadSave().run.season83.stamps===20 && __TH.G.run.season83.stamps===20")
    tap('[data-topic83="3"]')
    for i in range(2):
        tap('[data-build83]')
        tap('.card.small .primary')
    assert p.evaluate("""()=>{const s=__TH.loadSave().run.season83;return s.shop===2 && s.stamps===10 && __TH.Season83.ending(s)[0]==='燈火相連'}""")
    p.wait_for_timeout(450)
    shot('loft')
    for pose in ['rub','sleep','groom']:
        tap('[data-play83="'+pose+'"]')
        p.wait_for_timeout(180)
    assert p.evaluate('__TH.loadSave().run.season83.stamps===11')
    for w,h in [(320,568),(568,320)]:
        p.set_viewport_size({'width':w,'height':h})
        for i in range(4):
            tap('[data-topic83="'+str(i)+'"]')
            shot('compact-'+str(w)+'-'+str(i))
    p.keyboard.press('Escape')
    assert p.evaluate('__TH.UI.modalOpen && __TH.G.paused')
    p.keyboard.press('Escape')
    assert p.evaluate('!__TH.UI.modalOpen && !__TH.G.paused')
    p.evaluate('__TH.UI.shop(__TH.G.run,()=>{},2)')
    tap('[data-hub83]')
    tap('[data-topic83="3"]')
    p.keyboard.press('Escape')
    assert p.locator('[data-hub83]').count()==1
    assert not errors,errors
    print('Five stories, two endings, renovation, cat lounge, mobile controls and persistence OK')
    b.close()
