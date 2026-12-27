"""Run python3 build.py and then python3 tools/test_ambient85.py (Chromium + Playwright)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
url = 'http://ambient85.test/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=[
        '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist',
        '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': 448, 'height': 336})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', lambda route: route.fulfill(path=game) if route.request.url == url else route.abort())
    page.add_init_script("""const raf = window.requestAnimationFrame;
      window.requestAnimationFrame = fn => fn.name === 'loop' ? 0 : raf(fn);
      localStorage.setItem('thm-mute', '1');""")
    page.goto(url, wait_until='domcontentloaded')
    page.wait_for_function('window.__TH && __TH.R3.fontsOk', timeout=60000)
    page.evaluate("""() => {
      const {G, UI, GL3, R3, newRun, setScene, DayScene, NightScene, C3, Life83, Ambient85} = __TH;
      const check = (ok, msg) => { if (!ok) throw Error(msg); };
      const render = R3.render;
      let frame, stage, light;
      R3.render = function(st, F, ...args) {
        frame = F; stage = st; light = args[0];
        return render.call(this, st, F, ...args);
      };
      function paint() {
        frame = null;
        G.scene.render3D();
        check(frame && GL3.gl.getError() === 0, 'WebGL 場景繪製失敗');
      }
      UI.closeModal(); C3.sync(true); R3.setQ('high');
      G.run=newRun(); G.run.store.lights=2;
      G.run.stock=['rose','orchid','jasmine','sunflower'].map(t=>({t,fresh:1}));
      setScene(new DayScene(2,true),'none');
      const sc=G.scene,c=sc.cat, A=Ambient85,L=Life83;
      const x=4.68*12,y=11.56*12;
      sc.tint='morning'; sc.target=sc.focus=sc.cutin=null;sc.bubbles=[];sc.mode='play';
      c.x=x;c.y=y;c.pose=null; c.dir='right';c.t=0;
      G.paused=false;
      const tick=dt=>{c.move(dt,sc);L.tick(sc,dt);A.tick(sc,dt);};
      let far=0,high=0,dist=99;
      for(let j=0;j<174;j++){
        tick(1/30);
        const s=c.life83, a=s.act;
        check(!c.hits(sc,c.x,c.y),'追蝶不能穿過花架');
        if(a?.name!=='flutter85')continue;
        const p=A.flutter(a);
        check(Number.isFinite(p.psi) && Object.values(p.goal).every(v=>typeof v!=='number'||Number.isFinite(v)),
          '追蝶骨架的每個關節都有合法位置');
        far=Math.max(far,Math.hypot(c.x-x,c.y-y)); high=Math.max(high,a.lift);
        if(a.lift>.24)dist=Math.min(dist,Math.hypot(c.x-s.fly.x,c.y-s.fly.y));
        if(a.t>1.34 && a.t<1.38){
          paint();
          check(frame.sprites.filter(p=>p.wing85).length===2,'高畫質蝴蝶左右翅膀分開旋轉');
          check(frame.shadow85?.length===54 && frame.shadow85.every(Number.isFinite),'近光源貓咪影子');
          const before=[sc.elapsed85,a.t,c.x,c.y];
          G.paused=true;L.tick(sc,.5);A.tick(sc,.5);G.paused=false;
          check(before.every((v,i)=>v===[sc.elapsed85,a.t,c.x,c.y][i]),'暫停時不推進動作');
        }
      }
      check(far>12 && high>.27 && dist<12,'花喵實際向蝴蝶奔跑並躍起');
      check(Math.hypot(c.x-x,c.y-y)<.001 && !c.life83.fly.play85,'無人干預會回到原點');
      check(A.path({...sc,solid:()=>true},c,c.life83.fly)===null,'沒有安全路線就不追');
      c.life83=null;c.t=0;
      for(let j=0;j<80;j++)tick(1/30);
      check(c.life83.act?.name==='flutter85','可在正常待機時開始追蝶');
      c.moving=true;const takeover=c.x;
      L.tick(sc,1/30);A.tick(sc,1/30);
      check(!c.life83.act && !c.life83.fly.play85 && c.x===takeover,'移動立即接手，不能被拉回原點');
      c.moving=false;c.x=x;c.y=y;
      sc.bubbles=[{x,y}];check(!A.free(sc,c),'對話泡泡比追蝶優先');sc.bubbles=[];
      const clip=(name,t)=>L.perform({name,t,len:10},1).goal;
      check(clip('yawn',1.23).mo>1.83 && clip('yawn',1.89).tg>.7,'打呵欠後舔嘴');
      check(clip('stretch',1.15).cy<6.5 && clip('stretch',2.89).dx<clip('stretch',3.95).dx,
        '弓背伸展，換腿交替施力');
      for(const [t,paw] of [[1.12,'a'],[4.19,'b']]){
        const q=clip('groom',t);
        c.rig.step(1/30,q,{psi:.66});
        check(c.rig.reach.f===paw && c.rig.reach.p.every(Number.isFinite),'換前掌洗臉');
      }
      sc.elapsed85=0;c.t=0;paint();
      const direction=light.sunDir[0],length=light.window85[1],g=light.wind85[0];
      sc.elapsed85=68;c.t=68;paint();
      check(light.sunDir[0]<direction && light.window85[1]<length && g!==light.wind85[0],
        '早上的窗光會移動，風場隨時間改變');
      const warm=light.window85[2]; sc.tint='evening';sc.golden82=1;paint();
      check(light.window85[2]>warm && light.sunDir[0]<0,'傍晚窗光較暖且方向反轉');
      R3.setQ('eco');paint();
      check(!frame.shadow85 && !frame.sprites.some(p=>p.wing85),'省電模式省下透光翼與額外投影');
      G.run.night=1;G.run.nightIdx=1;setScene(new NightScene(1),'none');
      const n=G.scene; n.event='clear';n.weather81=null;n.cat.t=6;
      const before=A.wind(n,3,11),near=A.wind(n,3.03,11.01);
      n.weather81={id:'typhoon'};
      check(Math.abs(before[0]-near[0])<.01 && Math.abs(A.wind(n,3,11)[0])>Math.abs(before[0]),
        '相鄰花草同向，颱風風壓更大');
      n.weather81=null;R3.setQ('high');n.cat.x=7.4*12;n.cat.y=9.1*12;paint();
      check(frame.lit.some(p=>p.tree83 && p.o.flex83.every(Number.isFinite)) && light.wind85[2]===6,
        '樹冠、草葉、影子使用場景時間');
      check(!localStorage.getItem('thm-err'),'不得有未捕捉錯誤');
    }""")
    assert not errors, errors
    browser.close()
print('V85 實際追蝶、輸入接手、交替理毛、伸展與哈欠、風場、日光和動態投影測試通過')
