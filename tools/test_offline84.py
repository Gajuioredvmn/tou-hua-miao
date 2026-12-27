"""Test offline boot, scene pack installation and cancel/retry against the production files."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Files(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        if self.path.startswith('/assets/') and self.server.fail:
            self.send_error(503)
            return
        super().do_GET()
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(root),**kwargs)
with ThreadingHTTPServer(('127.0.0.1',0),Files) as srv,sync_playwright() as pw:
    srv.fail=True
    Thread(target=srv.serve_forever,daemon=True).start()
    url='http://127.0.0.1:%d/'%srv.server_port
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    c=b.new_context(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
    c.route('https://**/*',lambda r:r.abort())
    c.add_init_script("""const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);localStorage.setItem('thm-mute','1')""")
    p=c.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:200]))
    p.goto(url)
    p.wait_for_function('window.__TH && navigator.serviceWorker.controller',timeout=20000)
    p.evaluate("""()=>{
      const {UI,HOME,G,newRun,NightScene,setScene}=__TH;UI.closeModal();
      const r=G.run=newRun();r.night=1;r.nightIdx=5;r.month=2;r.nightEvents={'2-1':null};
      setScene(new NightScene(1));const s=G.scene;s.update(.016);s.time=1441;
      HOME.homeEnter(s,'wang');
    }""")
    p.locator('.leave84').tap(timeout=7500)
    p.wait_for_function("__TH.G.scene.mode==='play'&&!__TH.G.paused&&!__TH.UI.fadeEl.hidden===false",timeout=7000)
    assert p.evaluate('__TH.loadSave().mid82.time===1441 && !__TH.G.scene.zone')
    print('Network failure -> back to the alley, same clock and save')
    srv.fail=False
    p.evaluate('__TH.UI.pause()')
    p.locator('[data-page=save]').tap()
    p.locator('[data-offline84]').tap()
    p.wait_for_function('!__TH.Offline84.running',timeout=60000)
    assert '已可離線' in p.locator('[data-offline84]').inner_text(),p.locator('[data-offline84]').inner_text()
    assert p.evaluate("""async()=>{const k=await caches.keys();return(await (await caches.open(k.find(x=>x.startsWith('thm-models-')))).keys()).length}""")==48
    c.set_offline(True)
    p.reload()
    p.wait_for_function("window.__TH&&__TH.UI.modalOpen")
    p.locator('.title .primary').tap()
    p.wait_for_function("__TH.G.scene.kind==='night'")
    assert p.evaluate('__TH.G.scene.time===1441')
    p.evaluate("()=>{__TH.HOME.homeEnter(__TH.G.scene,'wang')}")
    p.wait_for_function("__TH.G.scene.zone || document.querySelector('.leave84')",timeout=9000)
    assert p.evaluate('!!__TH.G.scene.zone&&!!__TH.HOME.MDL.geo.sofa')
    print('Installed all 48 packs, offline reload -> continue -> indoor room OK')
    assert not errors,errors
    b.close()
    srv.shutdown()
