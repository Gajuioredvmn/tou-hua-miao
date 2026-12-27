"""Run python3 build.py and then python3 tools/test_scenery82.py (Chromium + Playwright)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
url = 'http://scenery82.test/'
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
      const {G, UI, GL3, R3, newRun, setScene, DayScene, NightScene, C3, Photo82} = __TH;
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
      UI.closeModal(); C3.sync(true); R3.setQ('ultra');
      G.run = newRun(); G.run.night = 1; G.run.nightIdx = 1;
      setScene(new NightScene(1), 'none');
      const s=G.scene, c=s.cat, tile=12;
      const place=(x,z,t)=>{ c.x=x*tile; c.y=z*tile; c.t=t; s.snapCam=true; paint(); };
      s.weather81=null; s.event='clear'; s.time=1350; place(7.2,9.15,3);
      const dusk=light.sunDir.slice();
      check(light.horizon[0]>0.95 && light.horizon[1]===0, '開場天色');
      s.time=(1350+s.end)/2; paint();
      const midnight=light.amb.slice();
      check(light.horizon.every(v=>v===0), '深夜天色');
      s.time=s.end-1; paint();
      check(light.horizon[1]>0.95 && light.amb[0]>midnight[0] && light.sunDir[0]<dusk[0],
        '天將亮時環境光與投影方向應變化');
      s.event='rain'; c.moving=true;
      place(6.8,9.15,4); place(7.2,9.15,4.2); place(7.6,9.15,4.4);
      const wet=frame.blend.find(p=>p.o?.puddle);
      check(wet && wet.img===frame.player.img && wet.o.puddle[3]>0 && wet.o.basis.every(Number.isFinite),
        '水窪應使用花喵當下的姿勢');
      check(s.prints82.length===2 && s.prints82[0].off[2]!==s.prints82[1].off[2], '左右腳印交替');
      place(9.8,9.15,4.8);
      check(s.prints82.length===2, '瞬移不能留腳印');
      c.moving=false; place(7.2,9.15,9);
      check(!s.prints82.length, '雨水會沖掉腳印');
      GL3.photo82=true; Photo82.yaw=Math.PI/2; paint();
      const turned=frame.blend.find(p=>p.o?.puddle);
      check(Math.abs(turned.o.basis[1])>0.99, '側拍時水窪倒影應隨鏡頭轉動');
      GL3.photo82=false; Photo82.yaw=0;
      s.event='outage'; const n=s.lin;
      // Simulate an actual patrol. An actor still marked 'inside' is not a valid street light.
      n.appearAt([5.5*tile,14.9*tile]);n.startRoute();n.ang=.29;n.noTorch=false;n.torch=true;
      function verifyTorch(t){
        place(7.2,15.5,t);
        const detail=()=>JSON.stringify({time:s.time,mode:s.mode,active:n.active(),ang:n.ang,torch:n.torch,hidden:n.hidden,
          q:GL3.q,shadow:GL3.shOn,spot:light.spots[0],target:GL3.target,buffer:GL3.torchF?.ok,photo:GL3.photo82});
        check(n.active() && !n.hidden, '巡邏者未出門 '+detail());
        check(light.spots[0]?.torch && Math.abs(light.spots[0].x-n.x/tile)<.5,'手電筒光源遺失 '+detail());
        check(GL3.shOn && GL3.torchF?.ok, '手電筒投影緩衝未建立 '+detail());
        check(GL3.torchOn && GL3.torchVP.every(Number.isFinite), '手電筒投影應啟動 '+detail());
      }
      verifyTorch(10);
      s.time=1440;
      for(const a of [-Math.PI/2,Math.PI/2]){
        GL3.photo82=true; Photo82.yaw=a;paint();
        GL3.photo82=false;Photo82.yaw=0;
        verifyTorch(10.5);
      }
      check(!frame.blend.some(p=>p.o?.puddle), '非雨天移除水窪');
      R3.setQ('eco'); s.event='rain'; paint();
      check(!GL3.torchOn && !frame.blend.some(p=>p.o?.puddle), '省電時關閉即時反射與額外投影');
      R3.setQ('high'); setScene(new DayScene(2,false),'none');
      const d=G.scene; d.cat.x=10*tile; d.cat.y=15.5*tile; d.cat.t=6.1; paint();
      check(light.reveal && frame.blend.some(p=>p.o?.front && p.o.reveal),
        '花店的玻璃窗框不可遮擋花喵');
      const van=frame.lit.find(p=>p.o?.off?.[2]===20.85);
      check(van && frame.blend.some(p=>p.img===van.img),'街上車子也應映在櫥窗');
      const am=light.windowLight;
      d.tint='evening'; d.cat.t+=1; paint();
      check(light.windowLight<am, '黃昏陽光方向應逐漸變化');
      check(!localStorage.getItem('thm-err'), '不可留下繪製錯誤');
    }""")
    assert not errors, errors
    browser.close()
print('V82 時段、雨景、投影、櫥窗及側拍回歸測試通過')
