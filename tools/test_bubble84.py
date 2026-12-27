"""檢查一般對話及小電影的金泡泡，在同一個白天續玩後只能領一次。"""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'index.html'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    p = b.new_page(viewport={'width':390,'height':750},is_mobile=True,has_touch=True)
    url = 'http://bubbles.test/'
    errors = []
    p.route('**/*', lambda r: r.fulfill(path=game) if r.request.url == url else r.abort())
    p.on('pageerror', lambda e: errors.append(e.stack[:500]))
    p.add_init_script("window.requestAnimationFrame=()=>0; localStorage.setItem('thm-mute','1');")
    p.goto(url)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen', polling=25,timeout=30000)
    print(p.evaluate("""async ()=>{
      const {G,UI,Day84,DayScene,newRun,Flow,setScene,loadSave,R3,Film,Vault81}=__TH;
      const check=(v,label)=>{if(!v)throw Error(label)};
      UI.closeModal(); UI.fade=fn=>fn();
      G.run=newRun();
      const legacy=Day84.capture(new DayScene(1));
      legacy.step=2;delete legacy.gold;
      check(Day84.valid(legacy),'legacy progress');
      for(const gold of [null,[1,1],['1'],[-1],[2**32],[0.25]])
        check(!Day84.valid({...legacy,gold}),'invalid gold record');
      setScene(new DayScene(1,false,legacy),undefined,true);
      const start=G.run.cans;
      const forceGold=fn=>{
        const old=Math.random;Math.random=()=>.05;
        try{return fn();}finally{Math.random=old;}
      };
      // 直接進入第一天王太太的首句對話，略過走到櫃台的時間。
      const firstLine=()=>{
        const s=G.scene;
        s.runner.advance();forceGold(()=>s.runner.update(.016));
        return s.bubbles.find(b=>b.type==='gold');
      };
      const first=firstLine();
      check(first,'first gold bubble');
      G.scene.popBubble(first,'cat');
      G.scene.popBubble(first,'cat');
      await Promise.resolve();
      const saved=Vault81.parse(localStorage.getItem('thm-save-v1'),true);
      check(saved.run.cans===start+3&&saved.day84.gold.length===1,'atomic reward');
      for(let i=0;i<3;i++){
        Flow.resume(loadSave());
        check(!firstLine()&&G.run.cans===start+3,'repeated reward');
        check(Day84.save(G.scene),'resave');
      }
      // 切換至小電影的排程，對話結束後才產生泡泡。只跑劇本，不啟動 WebGL。
      const talk=(movie,text,key='wang')=>{
        const s=G.scene,who=s.customer(key),n=s.bubbles.length;
        R3.on=movie;
        try{
          const t=s.talk(who,'客人',[[text]]);
          forceGold(()=>t.next().value.update(.016));
          if(movie){
            check(Film.on,'film line');
            Film.end();t.next();t.next();
          }
          return s.bubbles[n];
        }finally{R3.on=false;}
      };
      check(!talk(true,'美玲啊，我女兒下禮拜結婚，想訂一束紅玫瑰。'),'plain to film');
      const second=talk(true,'今天真熱鬧！');
      check(second?.type==='gold','new line');
      G.scene.popBubble(second,'gone');
      check(Day84.save(G.scene),'missed gold save');
      Flow.resume(loadSave());
      const retry=talk(true,'今天真熱鬧！');
      check(retry,'missed bubble was counted as a reward');
      G.scene.popBubble(retry,'cat');
      await Promise.resolve();
      Flow.resume(loadSave());
      check(!talk(false,'今天真熱鬧！')&&G.run.cans===start+6,'film to plain');
      const s=G.scene;
      s.orderCount84=2;s.delivered84=0;
      s.popBubble(talk(false,'訂兩朵玫瑰！'),'cat');
      check(!talk(true,'訂一朵茉莉！','lin'),'rerolled order');
      s.delivered84=1;
      s.popBubble(talk(true,'訂兩朵玫瑰！'),'cat');
      check(G.run.cans===start+13,'new order and combo');
      check(!localStorage.getItem('thm-err'),'game error');
      return 'V84 gold bubbles OK: first day, save/resume, Film, misses, random orders, combo, validation.';
    }"""))
    assert not errors,errors
    b.close()
