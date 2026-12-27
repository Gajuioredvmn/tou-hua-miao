"""Check real WebGL painting, quality switching, and audio controls (python3 build.py --index first)."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1] / 'index.html'
url = 'http://scenes.test/'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which('chromium'), args=['--enable-unsafe-swiftshader',
        '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'])
    for legacy in (False, True):
        p = b.new_page(viewport={'width': 412, 'height': 660})
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('console', lambda m: errors.append(m.text[:500]) if m.type == 'error'
             and 'Failed to load resource' not in m.text else None)
        p.route('**/*', lambda r: r.fulfill(path=game) if r.request.url == url else r.abort())
        p.add_init_script("""const raf = window.requestAnimationFrame;
          window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
          localStorage.setItem('thm-music','0');""")
        if legacy:
            p.add_init_script("""const get = HTMLCanvasElement.prototype.getContext;
              HTMLCanvasElement.prototype.getContext = function(type, ...args) {
                return type === 'webgl2' ? null : get.call(this,type,...args);
              };""")
        p.goto(url, timeout=90000)
        p.wait_for_function('!!window.__TH && __TH.R3.fontsOk',timeout=30000)
        assert p.evaluate('__TH.R3.on && __TH.GL3.post && __TH.GL3.gl2') == (not legacy)
        p.evaluate("""() => {
          const {G, GL3, R3, UI, setScene, newRun, DayScene, NightScene} = __TH;
          UI.closeModal(); G.run = newRun(); Object.assign(G.run.store, {lights:2, decor:2});
          G.run.stock = ['rose','tulip','orchid','sunflower'].map(t=>({t, fresh:1}));
          setScene(new DayScene(2,true)); G.scene.tint='morning';
          window.paint = q => {
            R3.setQ(q); G.scene.render3D();
            const error = GL3.gl.getError();
            if(!GL3.post || !GL3.ok || !GL3.fbos?.ok || error) throw Error('WebGL draw failed '+[q,error,GL3.ok,GL3.post,GL3.fbos?.ok]);
            if(GL3.useDepth !== (GL3.gl2 && q==='high')) throw Error('Depth fallback failed');
          };
          paint('high'); paint('low');
          G.run.night=1; G.run.nightIdx=1; setScene(new NightScene(1));
          G.scene.event='rain'; G.scene.mode='play'; UI.closeModal(); paint('high');
          UI.pause();
        }""")
        p.locator('.listen summary').click()
        assert p.locator('[data-listen]').count() == 8
        p.locator('[data-listen="0"]').click()
        assert p.evaluate("""() => {
            const s=[...__TH.SFX.emitters].find(e=>e.preview);
            return s && s.source.x < 0 && s.source.y < 0 && __TH.G.paused;
        }""")
        p.keyboard.press('Escape')
        assert p.evaluate('!__TH.G.paused && !localStorage.getItem("thm-err")')
        assert not errors, errors
        print('Scene, depth, graphics fallback and directional sound pad OK on WebGL',1 if legacy else 2,flush=True)
        p.close()
    b.close()
