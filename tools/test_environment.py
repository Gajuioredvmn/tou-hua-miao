"""Run python3 build.py and then python3 tools/test_environment.py (Chromium + Playwright)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
url = 'http://environment.test/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=[
        '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist',
        '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': 560, 'height': 400})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*', lambda route: route.fulfill(path=game) if route.request.url == url else route.abort())
    page.add_init_script("""const raf = window.requestAnimationFrame;
      window.requestAnimationFrame = fn => fn.name === 'loop' ? 0 : raf(fn);
      localStorage.setItem('thm-mute', '1');""")
    page.goto(url, wait_until='domcontentloaded')
    page.wait_for_function('window.__TH && __TH.R3.fontsOk', timeout=60000)
    page.evaluate("""() => {
      const {G, UI, GL3, R3, newRun, setScene, DayScene, NightScene, C3} = __TH;
      const check = (ok, msg) => { if (!ok) throw Error(msg); };
      const render = R3.render;
      let frame, stage;
      R3.render = function(st, F, ...args) {
        frame = F; stage = st;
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
      const s = G.scene, c = s.cat, tile = 12;
      s.event = 'clear'; s.weather81 = null;
      c.x = 11.4*tile; c.y = 10.7*tile; c.top = true; c.h = s.topH(c.x,c.y);
      c.t = 1; paint();
      const [x,y] = GL3.project(c.x/tile,c.h+0.26,c.y/tile);
      check(c.h > 1 && x>0 && x<R3.W && y>0 && y<R3.H, '站上屋頂時鏡頭不能切掉花喵');
      check(stage.neighborhood.blocks.length && stage.neighborhood.canopy.length, '鄰居住宅和樹影');
      const wind = frame.flat.slice(), lights = frame.blend.map(p => p.o?.alpha);
      c.t = 13; paint();
      check(frame.flat.some((v,i)=>v!==wind[i]), '晾衣繩應該隨風擺動');
      check(frame.blend.some((p,i)=>p.o?.alpha!==lights[i]), '鄰居的窗燈要隨時間變換');
      const b = stage.bushes[0];
      c.h = 0; c.top = false; c.x = b.x*tile; c.y = (b.z-0.27)*tile;
      s.snapCam = true; s.event = 'rain'; c.running = c.moving = true;
      paint();
      check(b.bend > 0 && frame.bushes.length > stage.bushes.length, '草叢要讓出接觸花喵的位置');
      check(stage.eaves.length > 20 && s.pawSplash.length, '屋簷滴水與腳下水花');
      c.t += 1; c.running = c.moving = false; paint();
      check(!s.pawSplash.length, '停止後舊水花要消失');
      G.run.stock = ['rose','lavender','galaxyrose','hydrangea'].map(t=>({t,fresh:1}));
      setScene(new DayScene(2,true), 'none'); G.scene.cat.y = 14.5*tile;
      paint();
      check(frame.blend.some(p => Number.isFinite(p.o?.glassShift)), '玻璃應映出窗外街景');
      const petals = frame.lit.filter(p => p.flower);
      check(G.run.stock.every(f => petals.some(p => p.flower === f.t)), '每個花桶都保留原花種');
      check(petals.length >= 4 && petals.every(p => {
        const v = p.mesh.data;
        return v.length && v.every((f,i) => Number.isFinite(f) && (i%8<6 || (f>=0 && f<=1)));
      }), '花瓣有立體網格，配種花色票也不可超出範圍');
      setScene(new DayScene(1), 'none'); paint();
      check(frame.lit.some(p => p.flower==='wilt'), '首日殘花也要有立體花冠');
      R3.setQ('eco'); paint();
      check(!GL3.q && !frame.blend.some(p=>p.o?.glassShift), '省電模式保留基本畫面');
      check(!localStorage.getItem('thm-err'), '場景繪製不能產生錯誤紀錄');
    }""")
    assert not errors, errors
    browser.close()
print('花店、街景與屋頂 WebGL 回歸測試通過')
