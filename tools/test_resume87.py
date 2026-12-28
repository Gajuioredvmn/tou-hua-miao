"""Background transitions and exact position in every alley and garden, including an actual reload."""
from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
site='https://game-check.test/tou-hua-miao/'
with sync_playwright() as pw:
    b=(pw.webkit.launch(executable_path=os.getenv('THM_WEBKIT_PATH')) if os.getenv('THM_WEBKIT')
       else pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl']))
    p=b.new_page(viewport={'width':375,'height':700},has_touch=True,is_mobile=True,service_workers='block')
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:300]))
    p.route('**/*',lambda r:r.fulfill(path=root/'index.html') if r.request.url==site else r.abort())
    p.add_init_script("""const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='loop'?(window.step87=f,0):raf(f);
      localStorage.setItem('thm-mute','1');localStorage.setItem('thm-music','0');""")
    def start():
        p.goto(site,wait_until='domcontentloaded',timeout=60000)
        p.wait_for_function('window.__TH && __TH.UI.modalOpen')
        p.evaluate('()=>{__TH.UI.fade=f=>f()}')
    start()
    print(p.evaluate("""()=>{
      const {UI,G,Day84,Neighborhood85:N,NightScene,DayScene,Vault81:V,Journey82:J,
             newRun,setScene,loadSave,Input,Flow}=__TH;
      const ok=(v,label)=>{if(!v)throw Error(label);};
      UI.closeModal();
      const run=G.run=newRun();Object.assign(run,{month:2,night:1,nightIdx:5,nightEvents:{'2-1':null},money:17428});
      setScene(new NightScene(1),'none',true);
      let s=G.scene;
      s.update(.016);s.mode='play';s.time=1431;
      const hidden=on=>{
        Object.defineProperty(document,'hidden',{value:on,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));
      };
      const interrupt=(mode=0)=>{
        Input.keys.add('arrowleft');
        const clock=()=>s.zone?s.zone.t:s.time;
        const t=clock();
        if(mode===0)window.dispatchEvent(new Event('blur'));
        if(mode===2)window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
        hidden(true);step87(performance.now()+3000);hidden(false);
        if(mode===2)window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
        window.dispatchEvent(new Event('focus'));step87(performance.now()+9000);
        ok(!Input.keys.size&&t===clock()&&G.paused&&UI.modalOpen,'paused '+s.zone?.id);
        UI.closeModal();
      };
      interrupt();
      for(let i=0;i<3;i++){
        const place=N.places[i];
        Object.assign(s.cat,{x:place.gate[0]*12,y:place.gate[1]*12,home:false,hidden:false});
        s.findTarget();s.onAction();
        const checkpoint=garden=>{
          const z=s.zone,id=(garden?'grove85':'lane85')+i;
          ok(z?.id===id,'enter '+id);
          const [x,y]=garden?[3.4,7.5]:[3.9,4.6];
          ok(!z.catSolid(x,y),'position '+id);
          z.place(x,y);s.cat.dir='left';s.update(.016);s.since82=11.98;J.tick(s,.03);
          ok(loadSave().mid82.lane87.x===x,'periodic '+id);
          interrupt(i);
          const raw=localStorage.getItem('thm-save-v1'),d=V.parse(raw,true);
          ok(d.mid82.lane87.id===id&&d.mid82.cat.x===place.gate[0]*12,'exit anchor '+id);
          if(i===0&&!garden){
            const old=V.parse(raw,true);delete old.mid82.lane87;
            Flow.resume(old);ok(!G.scene.zone&&G.scene.mode==='play','legacy gate');
            for(const invalid of [{x:0},{turn:7},{id:'market'},{id:'grove850'}]){
              const stale=V.parse(raw,true);
              Object.assign(stale.mid82.lane87,invalid);Flow.resume(stale);
              ok(!G.scene.zone&&G.run.money===17428,'invalid position fallback');
            }
          }
          Flow.resume(d);s=G.scene;
          ok(s.mode==='zone'&&s.zone?.id===id&&s.zone.cx===x&&s.zone.cy===y&&s.cat.dir==='left'&&
             s.zone.t===z.t&&s.zone.folk85.met===z.folk85.met,'resume '+id);
        };
        checkpoint(false);
        s.zone.place(...s.zone.seat85);s.update(.02);s.onAction();
        const card=UI.cardEl.innerHTML;hidden(true);hidden(false);
        ok(UI.modalOpen&&G.paused&&UI.cardEl.innerHTML===card,'existing dialog');
        UI.cardEl.querySelectorAll('.btns .btn')[place.gesture].click();
        s.zone.place(4.5,1.65);s.update(.02);s.onAction();
        checkpoint(true);
        if(i<2){N.leave(s.zone);s.pathWait81=0;}
      }
      s.time=1441;s.run.money=17033;
      UI.pause();UI.cardEl.querySelector('[data-page=save]').click();
      UI.cardEl.querySelector('[data-now82]').click();
      ok(UI.cardEl.querySelector('[role=alert]').textContent.includes(s.zone.def.name),'named manual save');
      return 'Street, three alleys, three gardens, periodic saves, interruptions and legacy fallback OK';
    }"""))
    start()
    p.locator('.title .primary').tap()
    assert p.evaluate("""()=>{
        const {G,UI}=__TH,s=G.scene;
        if(s.mode!=='zone'||s.zone?.id!=='grove852'||s.zone.cx!==3.4||s.zone.cy!==7.5||
          s.time!==1441||G.run.money!==17033||G.run.neighborhood85.folk[2].met!==5)return false;
        window.dispatchEvent(new Event('blur'));
        return G.paused&&UI.modalOpen&&!localStorage.getItem('thm-err');
    }""")
    p.evaluate("""()=>{
        const {UI,G,DayScene,setScene}=__TH;
        UI.closeModal();setScene(new DayScene(2));
        window.dispatchEvent(new Event('blur'));
        if(!G.paused||!UI.modalOpen)throw Error('day did not pause');
        UI.closeModal();UI.modal('<p>測試中的對話</p>',[{label:'保留'}]);
        const s=G.scene;s.update=()=>{throw Error('advanced while blocked');};
        window.dispatchEvent(new Event('blur'));step87(performance.now()+5000);
    }""")
    p.locator('[data-resume87]').tap()
    assert p.evaluate("!localStorage.getItem('thm-err')&&__TH.UI.cardEl.innerText.includes('保留')")
    print('Actual reload, exact position, manual save, shop and dialog preserved')
    assert not errors,errors
    b.close()
