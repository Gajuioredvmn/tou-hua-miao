"""Run python3 build.py and then python3 tools/test_air83.py (Chromium + Playwright)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
url = 'http://air83.test/'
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
      const {G, UI, GL3, R3, newRun, setScene, DayScene, NightScene, C3, Air83} = __TH;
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
      G.run=newRun(); G.run.night=1; G.run.nightIdx=1;
      setScene(new NightScene(1),'none');
      const s=G.scene,c=s.cat,run=G.run;
      const shop=run.season83 ||= {};
      c.x=7.4*12; c.y=9.1*12; c.t=1; s.snapCam=true;
      s.event='clear'; s.weather81=null; shop.shop=0;
      s.pots=[{x:7.92*12,y:9.06*12,t:'rose',avail:true,owner:'public'}];
      paint();
      const all=()=>frame.lit.concat(frame.blend);
      check(!all().some(p=>p.shop83),'未購入時不能出現擴建招牌');
      const rose=()=>all().find(p=>p.flower==='rose').o.flex83;
      const first=rose().slice();
      check(s.springs83?.size>0,'走近花冠會撥動枝葉');
      const art=new Set();
      for(const [month,i] of [[1,0],[3,0],[4,1],[7,2],[10,3],[13,0]]){
        run.month=month; c.t+=0.08;paint();
        check(light.season83===i,'四季要與季節任務同步');
        const tree=all().find(p=>p.tree83);
        check(tree && tree.o.flex83.every(Number.isFinite),'樹幹和樹冠的風向');
        art.add(tree.img);
        if(i===3)check(frame.soft.length>=42*54 && stage.drift83.snow,'冬季雪花及路緣積雪');
      }
      check(art.size===4 && first.some((v,i)=>v!==rose()[i]),'只有四份樹冠貼圖且風向會改變');
      shop.shop=1; s.event='rain'; c.x=3.4*12; c.y=7.7*12; c.t+=1;s.snapCam=true; paint();
      check(!s.springs83.size,'離開後移除過期花草接觸紀錄');
      check(all().some(p=>p.shop83===1)&&!all().some(p=>p.lounge83),'擴建先更換屋簷');
      check(frame.rainGlass83>0 && stage.eaves.length,'櫥窗與屋簷雨滴');
      shop.shop=2; c.t+=1; paint();
      const windows=()=>all().filter(p=>p.lounge83);
      check(windows().length===2 && all().some(p=>p.shop83===2),'二樓新增貓咪休息室');
      const left=windows()[0].img; c.t+=1; paint();
      check(windows()[0].img!==left,'窗內貓咪眨眼與甩尾');
      for(let i=0;i<128;i++)Air83.window(i/3,!!(i%2));
      check(Air83.film.length<=32,'窗戶動畫不隨遊戲時間累積');
      check(R3.profile83(2,2,true,4096).level===2 && R3.profile83(8,8,true,8192).level===0,
        '依裝置能力調整自動畫質起點');
      const shadows=GL3.shF, post=GL3.fbos;
      R3.setQ('eco');
      check(!GL3.gl.isTexture(shadows.t) && !GL3.gl.isRenderbuffer(shadows.rb)
        && !GL3.gl.isTexture(post.scene),'切換畫質時要回收舊投影和後製緩衝');
      paint();
      check(!GL3.useDepth && !GL3.shF && !GL3.fbos.d && !frame.rainGlass83,'省電模式減少著色與後製');
      const sample=(dt,n)=>{while(n--){R3.dt=dt;R3.autoQ();}};
      G.paused=false; sample(1/60,950);
      check(GL3.q===0 && R3.qMode==='eco','自動偵測不能更改手動畫質');
      R3.setQ('auto'); const start=R3.qLow;
      G.paused=true; sample(1/12,300);G.paused=false;
      GL3.photo82=true;sample(1/12,200);GL3.photo82=false;
      check(R3.qLow===start,'暫停與拍照不影響自動降級');
      sample(1/15,180);
      check(R3.qLow===3 && GL3.q===0,'低幀率要能逐級減負');
      sample(1/60,320);
      check(R3.qLow===3,'短暫回升不能造成畫質震盪');
      sample(1/60,650);
      check(R3.qLow<3,'恢復順暢後自動回升');
      R3.setQ('high');
      setScene(new DayScene(3,false),'none');
      G.scene.cat.y=14*12;G.scene.event='rain';paint();
      check(frame.rainGlass83>0 && (!GL3.gl2 || light.beams83.length===2),'花店兩邊玻璃水痕與斜射光');
      check(!localStorage.getItem('thm-err'),'不得有未捕捉錯誤');
    }""")
    assert not errors, errors
    browser.close()
print('V83 四季、花草、窗景、擴建、自動畫質與顯示記憶體回收測試通過')
