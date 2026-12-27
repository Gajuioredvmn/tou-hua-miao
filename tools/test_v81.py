"""Test real mobile menus, storage transfers, shortcuts, patrols, weather and GL furniture."""
import json
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1] / 'index.html'
url = 'http://v81.test/tou-hua-miao/'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader',
        '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'])
    p = b.new_page(viewport={'width':390,'height':760}, is_mobile=True, has_touch=True)
    errors = []
    p.on('pageerror',lambda e:errors.append(e.stack[:450]))
    p.on('console',lambda m:errors.append(m.text[:350]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    p.route('**/*', lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.add_init_script("""const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
      localStorage.setItem('thm-mute','1');""")
    def wait():
        p.wait_for_function("!!window.__TH && __TH.R3.fontsOk",timeout=40000)
    def tap(selector):
        p.locator(selector).tap(timeout=24000)
    def shot(name):
        assert p.evaluate('() => {const c=__TH.UI.cardEl;return !__TH.UI.modalOpen || c.scrollWidth<=c.clientWidth+1;}'),name
        if len(sys.argv)>2:
            p.screenshot(path=str(Path(sys.argv[2]) / ('v81-'+name+'.png')))
    def check():
        assert not errors, errors
        assert not p.evaluate("localStorage.getItem('thm-err')")
    p.goto(url,timeout=90000)
    wait()
    p.evaluate("""()=>{
      const {G,UI,DayScene,setScene,newRun}=__TH;
      UI.closeModal();G.run=newRun();G.run.month=2;
      setScene(new DayScene(2));G.scene.render3D();UI.pause();
    }""")
    shot('pause')
    tap('[data-page=settings]')
    tap('[data-mode=eco]')
    for k,val in [('music',35),('people',75),('ambient',55),('haptic',65),('distance',110)]:
        p.locator('[data-range='+k+']').fill(str(val))
    shot('prefs')
    tap('.btns .primary')
    tap('[data-page=layout]')
    tap('[data-sample]')
    tap('[data-piece=tea]')
    tap('[data-spot="29"]')
    shot('layout')
    tap('.btns .primary')
    tap('.btns .primary')
    assert p.evaluate('__TH.loadSave().run.layout81.tea===29')
    p.evaluate("""()=>{
      const {G,R3,GL3,UI,Layout81}=__TH;
      if(!Layout81.valid(G.run.layout81)) throw Error('layout');
      const {layout81,decor82}=G.run;
      G.run.layout81={arch:30,trellis:7,gardenSeat:10,clock85:26,bird:24};
      if(!Layout81.valid(G.run.layout81)) throw Error('new layout');
      for(let t=0;t<4;t++){
        G.run.decor82={floor:0,wall:0,turn:Object.fromEntries(Object.keys(G.run.layout81).map(k=>[k,t]))};
        G.scene.render3D();
        if(GL3.gl.getError()||!GL3.ok)throw Error('rotated furniture '+t);
      }
      Object.assign(G.run,{layout81,decor82});
      G.scene.cat.y=13*12; G.scene.cat.x=9.7*12;
      for(const q of ['balanced','ultra','eco']){
        R3.setQ(q); G.scene.render3D();
        if(GL3.gl.getError()||!GL3.fbos.ok||!GL3.ok)throw Error('GL '+q);
      }
      UI.pause();
    }""")
    tap('[data-page=layout]')
    tap('[data-clear]')
    tap('.btns button:first-child')
    assert p.evaluate('Object.keys(__TH.G.run.layout81).length===5')
    tap('[data-page=notes]')
    shot('notes')
    tap('.btns .primary')
    tap('.btns .primary')
    check()
    print('Mobile settings, notes, furniture and rendering OK',flush=True)
    p.evaluate("""()=>{
      const {G,GL3,UI,setScene,newRun,NightScene,NightWalk81:W}=__TH;
      const ok=(v,m)=>{if(!v)throw Error(m)};
      G.run=newRun(); G.run.nightEvents={1:null,2:null}; G.run.night=1;G.run.nightIdx=1;
      setScene(new NightScene(1));const s=G.scene, c=s.cat;s.update(.016);c.carry=[{t:'rose'}];
      for(const path of W.paths) for(const from of [path.a,path.b]) {
        const to=from===path.a?path.b:path.a;
        c.x=(from[0]+.5)*12;c.y=(from[1]+.5)*12+2;
        s.pathWait81=0;
        ok(!c.hits(s,c.x,c.y),'blocked '+from);
        s.simulate(.016,.016);
        ok(s.target?.kind==='shortcut81','entrance '+from+' '+c.hidden+' '+s.target?.kind);
        s.render3D(); s.onAction();
        ok(c.hidden && c.carry.length===1 && c.x===(to[0]+.5)*12 && c.y===(to[1]+.5)*12+2 && s.run.paths81[path.key],'travel '+from);
        s.findTarget();ok(s.target?.kind!=='shortcut81','cooldown');
      }
      ok(!GL3.gl.getError(),'GL shortcuts');
      W.init(s); c.x=11.5*12;c.y=33.4*12;c.moving=true;c.hidden=false;
      for(let i=0;i<2;i++) { W.step(s,.1); W.finish(s); W.init(s); }
      W.step(s,3.1); ok(s.bo.state==='look' && s.watch81[1].checked,'watch');
      c.moving=false;W.init(s);W.finish(s);
      ok(!W.learned(s.run,W.watches[1]),'forget');
      for (const [ev,e,id] of [[null,'rain','storm'],[{id:'typhoon'},'clear','typhoon'],[null,'clear','fog'],[{id:'fullmoon',rare:'fullmoon'},'clear','full']]) {
        G.run=newRun();G.run.month=2;G.run.night=1;G.run.nightIdx=5;
        G.run.plan[2]=Array.from({length:4},()=>({event:e,patrol:[],boLight:true}));
        G.run.nightEvents={'2-1':ev && {...ev,t0:1350}};
        setScene(new NightScene(1));const s=G.scene;s.update(.016);
        s.cat.x=7*12;s.cat.y=18*12;s.cat.moving=false;
        ok(s.weather81.id===id,'forecast '+id);
        const start=s.mn.gauge; W.step(s,6.01);
        if (id==='storm'||id==='typhoon') ok(s.weather81.flash===1 && s.weather81.strike===1,'flash');
        if (id==='full') ok(s.mn.gauge>start,'moon');
        if (id==='fog') ok(s.visMult<1,'fog');
        s.render3D();ok(!GL3.gl.getError(),'render '+id);
      }
    }""")
    check()
    print('Six entrances, cooldown, neighbor memory, weather OK',flush=True)
    p.evaluate("""()=>{
      const {G,UI,Vault81:V,saveGame,newRun,loadSave}=__TH;
      G.run=newRun();G.run.layout81={light:26};
      saveGame('day',2);
      G.run.rt={d:'n1',n:1,lv:{'paris>taipei':1},le:''};
      G.run.fs={paris:{lv:2,fl:3,st:1,n:1}}; G.run.stats.rtN=1; __TH.fsSave(G.run);
      const moved=V.parse(localStorage.getItem('thm-save-v1'));
      if(!moved.run.fs.paris || !moved.run.rt.lv['paris>taipei'] || V.history()[0].run.rt) throw Error('partial save');
      for(let i=1;i<=6;i++){G.run.money=i*50;saveGame('day',2)}
      saveGame('day',2);
      if(V.history().map(s=>s.run.money).join()!= '250,200,150')throw Error('history');
      const before=localStorage.getItem('thm-save-v1'), put=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){if(k==='thm-save-v1')throw new DOMException('storage','QuotaExceededError');return put.call(this,k,v)};
      try{V.write(before+' ')}catch(_){}finally{Storage.prototype.setItem=put}
      if(before!==localStorage.getItem('thm-save-v1')||V.history().length!==3)throw Error('storage');
      UI.closeModal();UI.pause();
    }""")
    tap('[data-page=save]')
    shot('save')
    with p.expect_download() as down:
        tap('[data-slot="-1"]')
    raw=down.value.path().read_bytes()
    assert json.loads(raw)['run']['money']==300
    upload=p.locator('input[type=file]')
    for bad in [b'{','{"v":1,"run":{}}'.encode(),raw.replace(b'"money":300',b'"money":300,"a":"<script>"')]:
        upload.set_input_files({'name':'bad.json','mimeType':'application/json','buffer':bad})
        p.wait_for_function("document.querySelector('[role=alert]')?.textContent.length>0")
        assert p.evaluate('__TH.loadSave().run.money===300')
    upload.set_input_files(down.value.path())
    p.locator('.card.small').wait_for(timeout=16000)
    p.keyboard.press('Escape')
    assert p.evaluate('__TH.loadSave().run.money===300')
    tap('[data-slot="1"]')
    with p.expect_navigation(timeout=30000):
        tap('.btns .primary')
    wait()
    assert p.evaluate('__TH.loadSave().run.money===200')
    shot('title')
    tap('.card.title .btns button:last-child')
    upload.set_input_files(down.value.path())
    p.locator('.card.small').wait_for(timeout=16000)
    with p.expect_navigation(timeout=30000):
        tap('.btns .primary')
    wait()
    assert p.evaluate('''()=>{const {Prefs81:P,Soundscape:S,loadSave,R3}=__TH;
      return loadSave().run.money===300&&R3.qMode==='eco'&&P.haptic===.65&&P.distance===1.1
        &&S.levels.people===.75&&S.levels.ambient===.55&&S.levels.music===.35}''')
    check()
    print('History, quota failure, export, invalid files, cancel, restore and import OK')
    b.close()
