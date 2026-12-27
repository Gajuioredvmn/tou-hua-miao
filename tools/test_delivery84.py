"""檢查橘貓、額外贈花、花喵親送在存檔及續玩後的四季任務結算。"""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    p = b.new_page(viewport={'width':390,'height':750},is_mobile=True,has_touch=True)
    url = 'http://paws.test/'
    errors=[]
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.on('pageerror',lambda e:errors.append(e.stack[:500]))
    p.add_init_script("window.requestAnimationFrame=()=>0; localStorage.setItem('thm-mute','1');")
    p.goto(url)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen',polling=25,timeout=30000)
    print(p.evaluate("""()=>{
      const {G,UI,Journey82:J,Season83:S,Life83:L,Bond82:B,newRun,setScene,NightScene,DayScene,Vault81:V,View}=__TH;
      const ok=(v,label)=>{if(!v)throw Error(label)};
      UI.closeModal();
      const r=G.run=newRun();
      Object.assign(r,{month:1,night:1,nightIdx:1,nightEvents:{1:null}});r.upg.orange=1;
      setScene(new NightScene(1));
      const n=G.scene;n.update(.016);
      const key=S.festivals[0][2], pot=n.pots.find(x=>x.t===key && x.avail);
      ok(n.orange&&pot,'spawn');
      pot.avail=false;
      const o=n.orange;
      o.x=n.cat.x+2;o.y=n.cat.y;o.state='follow';o.carry=[{pot,t:pot.t,fresh:1}];
      n.depositAll();
      ok(n.deposited.length===1&&J.save(n),'save orange');
      const sv=V.parse(localStorage.getItem('thm-save-v1'));
      ok(sv.mid82.deposited[0].delivery84==='orange','saved marker');
      const legacy=structuredClone(sv.mid82);
      delete legacy.deposited[0].delivery84;ok(J.valid(legacy),'V83 migration');
      legacy.deposited[0].delivery84='unknown';ok(!J.valid(legacy),'invalid delivery marker');
      G.run=sv.run;
      const resume=J.restore(sv);setScene(resume,undefined,true);
      ok(resume.deposited[0].delivery84==='orange','restored marker');
      ok(S.finish(newRun(),{n:1,deposited:resume.deposited,stats:{}})===0,'automatic credit');
      const f=resume.pots.find(x=>x.avail&&!x.gone&&x.t!=='lily'&&x.owner!=='public');
      f.fragrant=true;f.avail=false;resume.cat.carry=[{pot:f,t:f.t,fresh:1}];
      resume.depositAll();
      ok(resume.deposited.map(f=>f.delivery84).join(',')==='orange,hua,bonus','bonus');
      const r2=newRun();const tasks=S.quests(r2);tasks.day.i=0;tasks.week.i=0;
      ok(S.finish(r2,{n:1,deposited:resume.deposited,stats:{}})===1,'hall reward');
      ok(tasks.day.n===1&&tasks.week.n===1&&!tasks.letters.public&&!tasks.found[key],'credit');
      const d=G.run=newRun();d.gang={calico:{target:'public'},black:{target:'public'}};
      setScene(new DayScene(1,true));const shop=G.scene;
      let played=false;
      for(let i=0;i<445;i++){
        shop.cat.t+=1/30; B.tick(shop,1/30); L.tick(shop,1/30);
        if(i%10===0)shop.cat.draw(View.ctx);
        played ||= shop.play84.visible.every(e=>e.c.moving);
      }
      ok(played,'play in shop');ok(!localStorage.getItem('thm-err'),'browser error');
      return 'V84 passed. Orange-only save, legacy import, resume, bonus, stamp credit and 2D cat play.';
    }"""))
    assert not errors,errors
    b.close()
