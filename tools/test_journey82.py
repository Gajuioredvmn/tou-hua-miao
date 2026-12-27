"""Chromium simulation with isolated storage for V82 checkpoints and discovery."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    p=b.new_page()
    url='http://journey.test/'
    errors=[]
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.on('pageerror',lambda e:errors.append(e.stack[:350]))
    p.add_init_script("window.requestAnimationFrame=()=>0; localStorage.setItem('thm-mute','1');")
    def load():
        p.goto(url)
        p.wait_for_function('window.__TH && __TH.UI.modalOpen',polling=25,timeout=30000)
    load()
    print(p.evaluate("""()=>{
      const {G,R3,GL3,UI,Journey82:J,Secrets82:S,newRun,setScene,NightScene,loadSave,Vault81:V,Flow}=__TH;
      const assert=(v,text)=>{if(!v)throw Error(text)};
      G.paused=true;R3.setQ('auto');
      for(let i=0;i<240;i++){R3.dt=1/12;R3.autoQ();}
      assert(GL3.q===1 && GL3.qPr===1,'pause');
      UI.closeModal();G.run=newRun();G.run.night=1;G.run.nightIdx=1;G.run.nightEvents={1:null};
      setScene(new NightScene(1));let s=G.scene;s.update(.016);
      const {Input,View}=__TH;
      const walk=(z,x,y)=>{
        const path=z.path(z.cx,z.cy,x,y),vec=Input.vector;
        assert(path,'no route '+z.id+' '+x+','+y);
        for(const [tx,ty] of path) {
          for(let i=0;i<32;i++){
            const dx=tx-z.cx,dy=ty-z.cy,dist=Math.hypot(dx,dy);
            if(dist<.045)break;
            Input.vector=()=>({x:dx/dist,y:dy/dist,mag:1});z.update(1/60);
          }
          assert(Math.hypot(tx-z.cx,ty-z.cy)<.05,'blocked at '+tx+','+ty);
        }
        Input.vector=vec;z.update(1/60);s.render(View.ctx);
      };
      assert(!S.validTrip({glasshouse:[1,1]}),'invalid puzzle import');
      for (const [id,d] of Object.entries(S.sites)) {
        const c=s.cat;c.x=(d.gate[0]+.5)*12;c.y=(d.gate[1]+.5)*12+2;
        s.pathWait81=0;assert(!c.hits(s,c.x,c.y),id+' blocked');
        s.simulate(.016,.016);assert(s.target?.id===id,'entrance '+id+' '+s.target?.kind);
        s.onAction();const z=s.zone;
        assert(z?.id===id && !J.ready(s),'enter '+id);
        z.update(.016);
        for(const i of d.order){
          const [x,y]=d.points[i];assert(!z.catSolid(x,y),'blocked puzzle '+id);
          walk(z,x,y);s.onAction();
        }
        assert(z.pots[0].avail,'puzzle '+id+' '+z.steps82);
        walk(z,4.5,1.65);s.onAction();assert(c.carry.length===1,'flower '+id);
        walk(z,4.5,9.5);s.onAction();assert(!s.zone && s.mode==='play','exit '+id);
        c.x=90;c.y=60;s.depositAll();
        assert(!s.zone && J.save(s),'save '+id+' valid='+J.valid(J.capture(s))+' ready='+J.ready(s));
        const d2=V.parse(localStorage.getItem('thm-save-v1'));
        G.run=d2.run;s=J.restore(d2);setScene(s,undefined,true);
        assert(s.excursion82[id].includes(-1),'repeat '+id);
      }
      assert(s.deposited.length===3,'bank');
      s.target={kind:'manhole',i:0};s.onAction();
      const sewer=s.zone;assert(sewer.id==='sewer','sewer');
      const park=s.zones.park=new sewer.constructor(s,'park');
      const nb=s.zones.nb=new sewer.constructor(s,'nb');
      sewer.items[0].got=true;park.fishSpots[1].used=true;
      nb.blackcat=null;park.pots[0].avail=false;
      sewer.place(...sewer.def.exits.find(e=>e.to==='alley'&&e.i===0).stand.map(v=>v+.5));
      sewer.findTarget();s.onAction();
      assert(!s.zone && s.saveSoon82 && J.save(s),'sewer exit');
      const old=loadSave(),zones=JSON.stringify(old.mid82.areas);
      G.run=old.run;s=J.restore(old);setScene(s,undefined,true);
      assert(JSON.stringify(J.capture(s).areas)===zones && s.zones.park.fishSpots[1].used &&
        !s.zones.park.pots[0].avail && s.zones.sewer.items[0].got && !s.zones.nb.blackcat,'zone rewards');
      const wrong=loadSave();wrong.mid82.areas.sewer.items[0][0]='oops';
      assert(!J.valid(wrong.mid82),'invalid loot');
      s.time=1468;Object.assign(s.cat,{x:90,y:216,h:0,top:false});
      const pot=s.pots.find(p=>p.avail&&p.t==='rose');
      pot.avail=false;s.cat.carry=[{t:pot.t,fresh:1.5,pot}];
      s.mn.gauge=54; s.mn.drawn=1;s.mn.boons=['again'];s.mn.again=[{p:pot,t:8}];
      s.stats.knocks=1;s.objs[0].used=true;
      s.cat.jump={t:0};assert(!J.save(s),'jump');s.cat.jump=null;
      J.tick(s,21);assert(loadSave().mid82?.time===1468,'auto');
      const d=V.parse(localStorage.getItem('thm-save-v1'));d.mid82.carry[0].t='bogus';
      let bad=false;try{V.parse(JSON.stringify(d));}catch(_){bad=true;}assert(bad,'bad import');
      for(let i=0;i<5;i++){s.time++;J.save(s);}
      assert(V.history().some(x=>x.kind==='night'&&!x.mid82),'before night backup');
      return 'Pause, three areas, nightly rewards, interrupted saves, backup rotation OK';
    }"""),flush=True)
    load()
    p.keyboard.press('Enter')
    p.wait_for_function("__TH.G.scene.kind==='night'",polling=25)
    print(p.evaluate("""()=>{
      const {G,UI,Journey82:J,loadSave,Vault81:V,Flow,setScene,NightScene,newRun}=__TH;
      const ok=(v,t)=>{if(!v)throw Error(t)};
      const s=G.scene,c=s.cat;
      ok(s.time===1473&&c.x===90&&c.y===216&&s.deposited.length===3&&c.carry.length===1,'resume');
      ok(s.mn.gauge===54&&s.mn.boons[0]==='again'&&s.mn.again[0].p===c.carry[0].pot,'moon');
      s.depositAll();s.depositAll();ok(s.deposited.length===4,'double deposit');
      ok(s.objs[0].used&&s.stats.knocks===1,'objects');
      const events=[null,{id:'typhoon',rare:'storm'},{id:'fullmoon',rare:'fullmoon'},{id:'whitecat',rare:'whitecat'},{id:'truck'},{id:'stray'}];
      for(let n=1;n<=4;n++) for(const ev of events) {
        UI.closeModal();G.run=newRun();G.run.night=n;G.run.nightIdx=n;G.run.nightEvents={[n]:ev&&{...ev,t0:1420}};
        setScene(new NightScene(n));let g=G.scene;g.update(.016);
        g.wang.wi=1;g.mn.peak.set(g.lin,.65);g.mn.newBest=true;
        if(g.party.length)g.party[0].next=.94;
        if(g.motions.length)g.motions[0].on=3.1;
        ok(J.save(g),'save '+n+' '+ev?.id);
        const orig=V.parse(localStorage.getItem('thm-save-v1')), count=JSON.stringify(orig.run.rareSeen);
        G.run=orig.run;const resumed=J.restore(orig);setScene(resumed,undefined,true);
        ok(JSON.stringify(orig.run.rareSeen)===count && g.pots.length===resumed.pots.length, 'rare '+ev?.id);
        ok(resumed.wang.wi===1 && resumed.mn.peak.get(resumed.lin)===.65 && resumed.mn.newBest,'watchers');
        ok(!g.party.length||resumed.party[0].next===.94,'party');
        ok(!g.motions.length||resumed.motions[0].on===3.1,'light');
        resumed.update(.016);
        ok(J.valid(J.capture(resumed)),'reload '+n);
      }
      return 'Title resume, moon effects, deposit and 24 night/rare roundtrips OK';
    }"""),flush=True)
    assert not errors,errors
    assert not p.evaluate("localStorage.getItem('thm-err')")
    b.close()
