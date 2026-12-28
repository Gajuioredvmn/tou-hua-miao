"""Real worker, empty HTTP 200, corrupt same-length cached content and offline recovery."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import json, shutil

root=Path(__file__).resolve().parents[1]
target='/'+json.JSONDecoder().raw_decode((root/'index.html').read_text().split('const PROP_PACKS83=',1)[1])[0]['wang'][0][0]
expected=(root/target[1:]).stat().st_size

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def do_GET(self):
        if self.path.startswith('/assets/props/'):
            self.server.queries.append(self.path)
        if self.path==target and self.server.fail:
            self.send_response(200)
            self.send_header('Content-Type','application/javascript')
            self.send_header('Content-Length','0')
            self.send_header('Cache-Control','no-store')
            self.end_headers()
            return
        super().do_GET()

with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root))) as server, sync_playwright() as pw:
    server.fail=True
    server.queries=[]
    Thread(target=server.serve_forever,daemon=True).start()
    url='http://127.0.0.1:%d/'%server.server_port
    b=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--disable-webgl'])
    p=b.new_page(viewport={'width':375,'height':720},has_touch=True,is_mobile=True)
    p.route('https://**/*',lambda r:r.abort())
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:240]))
    p.add_init_script("""const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
      localStorage.setItem('thm-mute','1');localStorage.setItem('thm-music','0');""")
    p.goto(url,wait_until='domcontentloaded',timeout=60000)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen && navigator.serviceWorker.controller')
    p.evaluate("""async f=>{
      const {G,newRun,saveGame}=__TH;
      G.run=newRun();G.run.money=50413;saveGame('shop',2);
      window.original=localStorage.getItem('thm-save-v1');
      const {scope}=await navigator.serviceWorker.ready;
      const cache=await caches.open('thm-models-'+scope);
      const name=(await caches.keys()).find(k=>k.startsWith('thm-page-'+scope));
      const pages=await caches.open(name);
      window.status87=async()=>{
        const r=await cache.match(f);
        return [__TH.Offline84.text.includes('已可離線'),(await cache.keys()).length,r?(await r.arrayBuffer()).byteLength:0];
      };
      window.damage87=async page=>{
        const c=page?pages:cache,path=page?scope+'index.html':f,res=await c.match(path);
        const a=new Uint8Array(await res.arrayBuffer());a[a.length-1]^=1;
        await c.put(path,new Response(a,{headers:{'Content-Type':res.headers.get('Content-Type')}}));
      };
    }""",target)
    def download():
        return p.evaluate("async()=>{await __TH.Offline84.get();return status87()}")
    assert download()==[False,47,0]
    server.queries.clear()
    server.fail=False
    p.evaluate("window.dispatchEvent(new Event('online'))")
    p.wait_for_function('!__TH.Offline84.running',timeout=45000)
    assert p.evaluate('status87()')==[True,48,expected]
    assert server.queries==[target],server.queries
    server.queries.clear()
    p.evaluate("async()=>{await damage87(true);await damage87(false)}")
    assert download()==[True,48,expected]
    assert server.queries==[target],server.queries
    print('HTTP 200 with empty JS rejected, reconnect and same-size pack + page repaired')
    p.evaluate("damage87(false)")
    server.queries.clear()
    server.fail=True
    p.context.set_offline(True)
    assert not p.evaluate("f=>fetch(f).then(r=>r.ok,()=>false)",target)
    server.fail=False
    p.context.set_offline(False)
    server.queries.clear()
    assert p.evaluate("async f=>(await (await fetch(f)).arrayBuffer()).byteLength",target)==expected
    assert server.queries==[target],server.queries
    assert p.evaluate("original===localStorage.getItem('thm-save-v1')")
    server.fail=True
    p.context.set_offline(True)
    p.reload(wait_until='domcontentloaded',timeout=60000)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen')
    assert p.evaluate("__TH.loadSave().run.money===50413")
    p.evaluate("""()=>{
      const {UI,HOME,G,newRun,NightScene,setScene}=__TH;UI.closeModal();UI.fade=f=>f();
      const r=G.run=newRun();r.night=1;r.nightIdx=5;r.month=2;r.nightEvents={'2-1':null};
      setScene(new NightScene(1));const s=G.scene;s.update(.016);s.time=1441;
      HOME.homeEnter(s,'wang');
    }""")
    p.wait_for_function("__TH.G.scene.zone || document.querySelector('.retry83')",timeout=10000)
    assert p.evaluate("!!__TH.G.scene.zone && !!__TH.HOME.MDL.geo.sofa")
    assert not errors,errors
    print('Bad pack blocked offline, next fetch repaired it, offline reboot and room OK')
    b.close()
    server.shutdown()
