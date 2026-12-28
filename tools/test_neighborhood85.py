"""走進三座暗巷，檢查守門貓、送花分支、作息記憶與續玩後的採花限制。"""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    p = b.new_page(viewport={'width':375,'height':690},is_mobile=True,has_touch=True)
    url = 'http://lane.test/'
    errors=[]
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.on('pageerror',lambda e:errors.append(e.stack[:500]))
    p.add_init_script("window.requestAnimationFrame=()=>0;localStorage.setItem('thm-mute','1');")
    p.goto(url)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen',polling=25,timeout=30000)
    print(p.evaluate("""()=>{
      const {G,UI,Neighborhood85:N,Journey82:J,NightScene,View,Vault81:V,newRun,setScene,Flow,loadSave}=__TH;
      const ok=(v,msg)=>{if(!v)throw Error(msg)};
      const click=i=>UI.cardEl.querySelectorAll('.btns .btn')[i].click();
      UI.closeModal();UI.fade=fn=>fn();
      let r=G.run=newRun(),s;
      Object.assign(r,{night:1,nightIdx:1,heat:{lin:15,wang:15,bo:15}});
      setScene(new NightScene(1));s=G.scene;
      const unit=s.cat.x/7.5;
      s.update(.016);
      ok(!r.neighborhood85,'legacy game');
      const teleport=(x,y)=>{s.cat.x=x*unit;s.cat.y=y*unit;s.cat.home=false;s.findTarget();};
      const place=(x,y)=>{
        const z=s.zone;
        ok(z.path(z.cx,z.cy,x,y)&&!z.catSolid(x,y),'no walking path to '+x+','+y);
        z.place(x,y);s.update(.015);s.render(View.ctx);
      };
      const garden=(i,met=false)=>{
        const p=N.places[i];teleport(...p.gate);
        ok(!s.cat.hits(s,s.cat.x,s.cat.y),'blocked street '+i);
        ok(s.target?.kind==='lane85','street '+i+' '+s.target?.kind);s.onAction();
        ok(s.zone?.id==='lane85'+i,'alley '+i);
        const entered=loadSave();
        ok(entered?.run.neighborhood85?.folk[i].visits===s.run.nightIdx,'alley save');
        ok(Math.abs(entered.mid82.cat.x-p.gate[0]*unit)<.1,'resume by entrance');
        if(!met){
          place(4.5,1.65);s.onAction();ok(!s.zone.def.garden,'locked garden');
          place(...s.zone.def.seat);s.onAction();
          click((p.gesture+1)%3);ok(s.zone.folk85.met!==s.zone.turn85,'wrong gesture');
          s.onAction();click(p.gesture);ok(s.zone.folk85.met===s.zone.turn85,'correct gesture');
        }
        ok(loadSave().run.neighborhood85.folk[i].met===s.run.nightIdx,'greeting save');
        place(4.5,1.65);s.onAction();
        ok(s.zone?.id==='grove85'+i,'garden '+i);
      };
      const leave=()=>{
        place(4.5,9.5);s.onAction();ok(!s.zone&&s.mode==='play','exit');
        s.pathWait81=0;
        ok(J.save(s),'night checkpoint');
      };
      for(const [x,y] of [[7.6,13],[7.3,22],[8,34]]){
        teleport(x,y);N.tick(s,1);
      }
      const m=N.state(r);
      ok(m.folk.every(f=>f.memory.some(Boolean)),'remember daily routines');
      for(let i=0;i<3;i++){
        garden(i);
        const a=s.zone.pots[0];
        place(a.x,a.y);s.onAction();click(i%2);
        ok(UI.modalOpen&&UI.cardEl.textContent.includes('回信'),'letter');
        ok(loadSave().run.neighborhood85.folk[i].hearts===1,'gift checkpoint');
        click(0);
        ok(!s.zone.pots.some(p=>p.avail)&&m.folk[i].hearts===1&&r.heat[N.places[i].key]<15,'gift');
        leave();
      }
      ok(N.valid(m)&&m.found===21,'visited three gardens');
      const branches=new Set([N.ending(m)[0]]);
      for(const k of [1,2]){
        const alt=structuredClone(m);alt.folk.forEach(f=>f.choice=k);
        branches.add(N.ending(alt)[0]);
      }
      ok(branches.size===3,'distinct endings');
      const bad=structuredClone(m);
      bad.folk[0].choice=11;ok(!N.valid(bad)&&!N.valid({...m,found:64}),'invalid record');
      const saved=V.parse(localStorage.getItem('thm-save-v1'),true);
      Flow.resume(saved);r=G.run;s=G.scene;
      garden(0,true);
      ok(s.zone.pots.every(p=>!p.avail),'no double harvest');
      leave();
      r.night=r.nightIdx=2;setScene(new NightScene(2));s=G.scene;s.update(.016);
      garden(0);place(6.25,3.5);s.onAction();click(1);
      ok(s.cat.carry[0]?.t==='sunwheel85','take flower');
      const carrySave=V.parse(localStorage.getItem('thm-save-v1'),true);
      ok(carrySave.mid82.carry[0]?.t==='sunwheel85','pick checkpoint');
      Flow.resume(carrySave);s=G.scene;
      ok(s.mode==='zone'&&s.zone?.id==='grove850'&&s.zone.cx===6.25&&s.zone.cy===3.5,'restore inside garden');
      ok(s.zone.pots.every(p=>!p.avail),'no double harvest on restore');
      leave();
      ok(s.cat.carry[0]?.t==='sunwheel85','keep flower on restore');
      s.depositAll();ok(s.deposited.some(x=>x.t==='sunwheel85')&&J.save(s),'deliver and save');
      ok(V.parse(localStorage.getItem('thm-save-v1'),true).run.neighborhood85.found===23,'export/import');
      for(const tab of [0,1,2]){
        N.open(G.run,()=>{},tab);
        ok(UI.cardEl.scrollWidth<=UI.cardEl.clientWidth+1,'mobile journal '+tab);
        ok(!UI.cardEl.innerHTML.includes('undefined'),'unregistered icon');
      }
      ok(!localStorage.getItem('thm-err'),'runtime error');
      return 'V85 lanes, gardens, branches, routines, harvest, flowers, save and mobile journal OK';
    }"""))
    assert not errors,errors
    b.close()
