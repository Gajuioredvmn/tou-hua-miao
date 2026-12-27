"""Run against a generated release in a new mobile browser profile. No production data."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from shutil import which
import sys
root=Path(__file__).resolve().parents[1]
game=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'index.html'
url='http://restore.test/tou-hua-miao/'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    ctx=b.new_context(viewport={'width':375,'height':690},is_mobile=True,has_touch=True)
    ctx.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    ctx.add_init_script("""const raf=window.requestAnimationFrame;
        window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);localStorage.setItem('thm-mute','1')""")
    errors=[]
    def open_game():
        p=ctx.new_page()
        p.on('pageerror',lambda err:errors.append(err.stack[:250]))
        p.goto(url)
        p.wait_for_function('window.__TH && __TH.UI.modalOpen')
        return p
    def play(kind):
        p=open_game()
        btn=p.locator('.title .primary')
        assert btn.inner_text()=='繼續',p.locator('.title').inner_text()
        btn.tap()
        p.wait_for_function("__TH.G.scene.kind==='"+kind+"'")
        return p
    p=open_game()
    p.evaluate("""()=>{
      const {G,UI,setScene,newRun,NightScene,Journey82:J}=__TH;
      UI.closeModal();const r=G.run=newRun();r.month=2;r.night=1;r.nightIdx=5;r.nightEvents={'2-1':null};
      setScene(new NightScene(1));const s=G.scene;s.update(.016);s.time=1400;
      if(!J.save(s))throw Error('initial save');
      const pot=s.pots.find(p=>p.avail&&p.owner==='public');pot.avail=false;
      s.cat.carry=[{t:pot.t,pot,fresh:1}];s.time=1410;s.depositAll();
      UI.pause();UI.cardEl.querySelector('[data-page=spring83]').click();
      window.dispatchEvent(new Event('pagehide'));
    }""")
    p.close()
    p=play('night')
    assert p.evaluate('[__TH.G.scene.time,__TH.G.scene.deposited.length]')==[1410,1]
    print('Night hand-in -> journal -> close tab -> real Continue OK')
    p.evaluate("""()=>{
      const {G,UI,setScene,newRun,DayScene}=__TH;
      UI.closeModal();const r=G.run=newRun();r.money=1000;r.night=1;r.nightIdx=1;
      r.stock=['orchid','rose','chrysanthemum','rose'].map(t=>({t,fresh:1,owner:'public'}));
      setScene(new DayScene(2));UI.closeModal();const s=G.scene;s.startShop();s.opened84=true;
      s.cat.x=100;s.cat.y=155;s.addOrder('o2a');
      s.stock.shift();s.sell(300,0,0);
      s.queue=[{shop:{carry:[s.stock.pop()]}}];
      s.bouquets=[{spec:{stems:['rose','rose','rose'],paper:'kraft',ribbon:'twine'},value:250,name:'紅玫瑰'}];
      s.step84=79;s.remaining84=4.6;
      window.dispatchEvent(new Event('pagehide'));
    }""")
    assert p.evaluate("__TH.Vault81.parse(localStorage.getItem('thm-save-v1'),true).day84.sales")==300
    p.close()
    for i in range(3):
        p=play('day')
        v=p.evaluate("""()=>{
          const {G,UI,Day84}=__TH,s=G.scene;
          if(s.step84!==79||!s.shopOn)throw Error('reset stage');
          const values=[s.daySales,G.run.money,s.stock.length,s.bouquets.length,G.run.orders[2].length,s.cat.x,s.cat.y,s.remaining84];
          UI.pause();Day84.flush();return values;
        }""")
        assert v==[300,1300,3,1,1,100,155,4.6],v
        if i!=2:p.close()
    print('Three fresh tabs, sales, order, stock, unpaid flowers, bouquet, opening time and position OK')
    print(p.evaluate("""()=>{
      const {G,UI,Day84,DayScene,newRun,Flow,setScene,loadSave}=__TH;
      UI.closeModal();const s=G.scene;
      s.shopOn=false;for(let i=0;i<70;i++)s.runner.update(.1);
      if(s.stock.length||s.bouquets.length||G.run.money<=1300)throw Error('clearance');
      const cash=G.run.money;
      if(!Day84.save(s))throw Error('after clearance');
      UI.fade=fn=>fn();Flow.resume(loadSave());const t=G.scene;
      t.shopOn=false;
      for(let i=0;i<12;i++)t.runner.update(.1);
      if(G.run.money!==cash)throw Error('double settlement');
      const r=G.run=newRun();Object.assign(r,{money:100000,night:4,nightIdx:4});
      UI.tally=(_,done)=>done();setScene(new DayScene(5));UI.closeModal();const z=G.scene;z.runner.update(0);
      if(!Day84.save(z))throw Error('before month');
      for(let i=0;i<200 && !r.rentPaid.length;i++)z.runner.update(.1);
      const net=r.money;
      if(net!==80000||!z.settling84)throw Error('rent '+JSON.stringify([net,z.settling84,z.step84]));
      Day84.flush();
      if(loadSave().day84.step!==86 || loadSave().run.money!==net)throw Error('rent missing');
      Flow.resume(loadSave());for(let i=0;i<16;i++)G.scene.runner.update(.1);
      if(G.run.money!==net||G.run.rentPaid.length!==1)throw Error('double rent');
      return 'Closing income and monthly rent exactly once';
    }"""))
    print(p.evaluate("""()=>{
      const {G,UI,Day84,DayScene,newRun,Flow,setScene,loadSave,saveGame,Season83,World84}=__TH;
      UI.closeModal();UI.fade=fn=>fn();
      const r=G.run=newRun();
      Object.assign(r,{month:3,money:12000,night:1,nightIdx:9,gang:{calico:{target:'lin',caught:'lin'}},
        stock:[{t:'rose',fresh:1,owner:'public'}]});
      const m={step:7,orders:0,done:0,open:true,ready:true,sales:0,x:120,y:150,dir:'down',heard:0,
        start:['rose'],request:null,bouquets:[],unpaid:[],shoppers:0,rush:false,remaining:10};
      if(!saveGame('day',2,undefined,m))throw Error('seed');
      for(let k=0;k<3;k++){
        Flow.resume(loadSave());
        const s=G.scene;
        for(let i=0;i<k*12+1;i++)s.update(.05);
        if(!s.hold84||s.shopOn)throw Error('rescue entry');
        window.dispatchEvent(new Event('pagehide'));
        const d=loadSave();
        if(d.day84.step!==7||!d.day84.open||d.run.gang.calico.caught!=='lin'||d.run.money!==12000)
          throw Error('interrupted rescue '+[d.day84.step,d.day84.open,d.run.gang.calico.caught,d.run.money]);
      }
      const s=G.scene;
      for(let i=0;i<900&&s.step84<8;i++){s.skip=true;s.update(.05);}
      if(s.step84<8||s.run.gang.calico.caught||s.run.money!==10200)throw Error('rescue '+[s.step84,s.run.money]);
      Day84.flush();
      const d=loadSave();
      if(d.day84.step<8||!d.day84.open||d.run.money!==10200)throw Error('post-rescue save');
      Flow.resume(d);
      if(G.run.money!==10200||G.run.gang.calico.caught)throw Error('duplicate charge');
      const a=G.run=newRun();
      Object.assign(a,{month:3,money:90000,night:4,nightIdx:12,stock:[]});
      const season=Season83.make(a);season.shop=2;for(const [key] of Season83.letters)season.letters[key]=2;
      const z=new DayScene(5,false,{...m,start:[],step:0,open:false});
      setScene(z);z.runner.update(2);
      World84.open(a,()=>{},2);
      const button=UI.cardEl.querySelector('[data-endless84]');
      if(!z.settling84||!button?.disabled)throw Error('billing guard');
      button.click();UI.closeModal();
      if(World84.allowed(a))throw Error('rent toggle mid-dialogue');
      for(let i=0;i<10&&!a.rentPaid.length;i++)z.runner.update(5);
      if(a.money!==48000||loadSave().run.rentPaid.length!==1)throw Error('rent due');
      Flow.resume(loadSave());G.scene.runner.update(2);
      if(G.run.money!==48000||G.run.rentPaid.length!==1)throw Error('double rent after toggle');
      return 'Three interrupted rescues, shop reopening, single penalty and rent toggle OK';
    }"""))
    p.evaluate("""()=>{
      const {G,UI,newRun,saveGame,Vault81:V}=__TH;
      UI.closeModal(); G.run=newRun();G.run.money=321;
      saveGame('day',2);
      window.original84=localStorage.getItem('thm-save-v1');
      const put=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){
        if(k==='thm-save-v1')throw new DOMException('quota','QuotaExceededError');
        return put.call(this,k,v);
      };
      G.run.money=654;
      if(saveGame('day',2))throw Error('quota');
      G.run.money=999;Storage.prototype.setItem=put;
      V.open(()=>{});
    }""")
    with p.expect_download(timeout=6000) as info:
        p.locator('[data-rescue84]').tap()
    raw=Path(info.value.path()).read_text()
    assert p.evaluate("""raw=>{
      const {Vault81:V,loadSave,saveGame}=__TH;
      return V.parse(raw,true).run.money===654&&localStorage.getItem('thm-save-v1')===original84&&
        loadSave().run.money===321&&saveGame('day',2)&&!V.rescue84&&loadSave().run.money===999;
    }""",raw)
    print('Quota failure preserved original, downloaded valid emergency snapshot, next save recovered')
    assert not errors,errors
    b.close()
