"""Run python3 build.py and then python3 tools/test_air84.py (Chromium + Playwright)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
url = 'http://air84.test/'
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
      const {G, UI, GL3, R3, newRun, setScene, DayScene, NightScene, C3, Air83, Air84, Photo82} = __TH;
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
      paint();
      check(!light.indoor84 && light.air84 && light.fog[1]>light.fog[0],'街景空氣透視');
      check(light.body84 && frame.lit.some(p=>p.meadow84),'立體草叢與花喵接觸區');
      if(GL3.gl2)check(light.beams83.some(p=>p.r<0) && light.beams83.length<=2,'樹冠透光與光束上限');
      const old=Air83.leaves[0].canopy;
      c.t+=0.08; c.x+=4.8; paint();
      check(light.trail84[2]>0.9 && light.body84[0]<light.body84[2],'移動方向和速度');
      check(Air84.contact(s.body84,c.x/12,c.y/12)[2]<0.001,'軀幹碰撞');
      check(Air84.contact(s.body84,c.x/12,c.y/12+1)[2]>0.99,'遠處草葉不受影響');
      run.month=4; shop.shop=2; s.event='rain'; c.x=5.62*12; c.y=6.52*12; c.t=6.1; s.snapCam=true;
      paint();
      check(frame.drips84?.length && frame.blend.some(p=>p.o?.ripples84?.length===20),'簷口落水與積水漣漪');
      const [x,z,age]=frame.drips84[0];
      const wave=Air84.ripples(s,frame,{x,z,r:0.2});
      check(Math.abs(wave[2]-age)<1e-5 && wave[3]>1,'漣漪從實際落點開始');
      Air84.sweep(Air84.tick+120000,true);
      check(!Air83.leaves[0] && !GL3.texMap.has(old) && Air83.leaves[1],'回收過季樹冠和貼圖');
      run.month=1; paint();
      check(Air83.leaves[0].canopy!==old,'切回舊季節會重建樹冠');
      setScene(new DayScene(2,true),'none');
      GL3.photo82=true; Photo82.yaw=2.91; Photo82.pitch=0.31; Photo82.distance=0.73;
      G.scene.cat.x=10.2*12; G.scene.cat.y=14.75*12; R3.cam.ready=false;
      paint();
      check(light.indoor84 && frame.blend.some(p=>p.o?.pane84===2),'室內對焦與街景反射');
      check(frame.blend.some(p=>p.o?.mirror84) && stage.back84,'櫥窗中的角色倒影與街景');
      GL3.photo82=false; G.paused=false;
      const sample=()=>{R3.dt=1/60;R3.autoQ();R3.autoQ();};
      R3.setQ('auto'); Air84.battery({level:0.18,charging:false}); sample();
      check(R3.qLow===3 && GL3.q===0,'電池低於兩成時自動省電');
      Air84.battery({level:0.23,charging:false});
      check(Air84.guard84()===3,'避免電量波動反覆切換畫質');
      R3.setQ('high'); sample();
      check(GL3.q===1 && R3.qLow===0,'手動設定優先');
      Air84.battery({level:0.13,charging:true});
      Air84.pressure('serious',0);
      check(Air84.guard84(1000)===0 && Air84.guard84(10000)===2,'只因持續的高運算壓力降級');
      Air84.pressure('critical',10200);
      check(Air84.guard84(10200)===3,'嚴重運算壓力');
      Air84.pressure('nominal',11000); check(Air84.guard84(11000)===0,'充電中和壓力解除');
      check(!localStorage.getItem('thm-err'),'不得有未捕捉錯誤');
    }""")
    assert not errors, errors
    browser.close()
print('V84 櫥窗、草葉、穿樹光、雨水、運算壓力與長玩資源回收測試通過')
