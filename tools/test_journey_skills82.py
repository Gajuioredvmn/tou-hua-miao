"""Round-trip V82 nightly limits, raid flowers, obstacle skills and the rival in isolated Chromium."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import sys

game = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    p=browser.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:350]))
    url='http://night.test/'
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.add_init_script("window.requestAnimationFrame=()=>0; localStorage.setItem('thm-mute','1');")
    p.goto(url)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen',polling=25,timeout=30000)
    print(p.evaluate("""()=>{
      const {G,UI,Journey82:J,newRun,setScene,NightScene,Vault81:V}=__TH;
      const check=(v,label)=>{if(!v)throw Error(label)};
      const save=s=>{
        check(J.ready(s),'unexpectedly blocked');check(J.save(s),'invalid checkpoint');
        return V.parse(localStorage.getItem('thm-save-v1'));
      };
      const resume=d=>{
        G.run=d.run;const s=J.restore(d);setScene(s,undefined,true);s.update(.016);
        return s;
      };
      const invalid=(d,mutate)=>{
        const test=JSON.parse(JSON.stringify(d));mutate(test.mid82);
        let error=false;try{V.parse(JSON.stringify(test))}catch(_){error=true}
        check(error,'bad import accepted');
      };
      UI.closeModal();
      G.run=newRun();Object.assign(G.run,{month:9,night:4,nightIdx:36,nightEvents:{'9-4':null},
        rival:{friend:true},zones:{kingFriend:true}});
      G.run.stats.whiteCat=3;Object.assign(G.run.upg,{gentle:2,sniff:2,jam:1,doglang:1,ear:1});
      setScene(new NightScene(4));let s=G.scene;s.update(.016);
      check(s.legend.bless===1 && s.legend.post===2 && s.legend.raid===2,'legend unlock');
      s.legend.bless=0;s.legend.post=0;s.legend.raid=1;s.onSkill('raidDash');
      check(s.dashT>0 && s.legend.raid===0,'dash start');
      let windowSpot;
      for (let y=0;y<54 && !windowSpot;y++) for(let x=0;x<15 && !windowSpot;x++)
        windowSpot=s.listenTarget(x*12,y*12)?.w;
      check(windowSpot,'listening window not found');
      s.startListen(windowSpot);check(!J.ready(s),'saving mid-listen could duplicate rewards');
      s.finishListen();
      s.protected81=true;s.gentleN=3;s.pk={t:.5,n:3};
      s.ob.dog.friend=true;s.ob.jams=0;s.ob.drone.jam=12;
      const fragrant=s.pots.findIndex(p=>p.fragrant);
      check(fragrant>=0,'fragrance spawn');
      const pot=s.pots.find(p=>p.owner==='bo' && !p.fragrant);
      pot.avail=false;s.raid={flowers:[{t:pot.t,pot}]};s.finishRaid();
      const d=save(s);
      invalid(d,m=>m.legend.raid=3);invalid(d,m=>m.deposited[0].raid=1);
      invalid(d,m=>m.listened=[-1]);invalid(d,m=>m.obstacles.jams=-1);
      s=resume(d);
      for(let i=0;i<2;i++)s=resume(save(s));
      check(s.protected81 && Object.values(s.legend).every(v=>v===0),'nightly skills refilled');
      check(s.dashT>2.9 && s.cat.dashMul===1.9,'dash timer lost');
      check(s.listened[windowSpot.x+','+windowSpot.y]===1,'eavesdropping bonus reset');
      check(s.pk.n===3 && s.pk.t>.5 && s.gentleN===3,'skill counters');
      check(s.ob.dog.friend && s.ob.jams===0 && s.ob.drone.jam>11,'obstacle abilities refilled');
      check(s.pots[fragrant].fragrant && s.pots.filter(p=>p.fragrant).length===1,'fragrance rerolled');
      check(s.deposited.length===1 && s.deposited[0].raid,'raid classification');
      const plain=s.pots.find(p=>!p.fragrant && p.avail && !p.top);
      s.cat.carry=[{t:plain.t,fresh:1,pot:plain}];s.depositAll();
      check(s.gentleN===0 && s.deposited.length===3,'gentle bonus count');
      UI.closeModal();
      G.run=newRun();Object.assign(G.run,{month:4,night:1,nightIdx:13,nightEvents:{'4-1':null},
        rival:{wins:6,losses:0,friend:false,ch:4,nights:3,stolen:2}});
      setScene(new NightScene(1));s=G.scene;s.update(.016);
      check(s.rival?.final && s.rivalInit,'final rival spawn');
      const idx=s.pots.findIndex(p=>p.avail && p.owner==='bo' && !p.top);
      Object.assign(s.rival,{state:'hunt',target:s.pots[idx],carry:['rose'],path:[[87,157]],trips:1});
      s.rivalLog.took=[{t:'rose',owner:'bo'}];
      const d2=save(s);
      invalid(d2,m=>m.rival.target=m.pots.length);invalid(d2,m=>m.rival.carry=['bogus']);
      invalid(d2,m=>m.rival.duel='again');invalid(d2,m=>m.rival.state='unknown');
      s=resume(d2);
      check(s.rival.target===s.pots[idx] && s.rival.trips===1 && s.rival.carry[0]==='rose','rival target lost');
      s.rival.state='flee';s.rival.path=[];s.rivalLog.duel='lose';
      s=resume(save(s));
      check(s.rival.state==='gone' && s.rivalLog.took.length===1 && s.rivalLog.duel==='lose','duel repeated');
      s.rival=null; s=resume(save(s));check(s.rivalInit && !s.rival,'absent rival respawn');
      const old=save(s);
      for(const k of ['rival','legend','pk','obstacles','dash','linger','listened'])delete old.mid82[k];
      check(J.valid(old.mid82),'legacy compatibility');
      return 'V82 passed. Nightly limits, dash, obstacle skills, pot identity, deposited flowers, rival path, no reroll and import checks.';
    }"""))
    assert not errors,errors
    browser.close()
