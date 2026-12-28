"""Run with a V79–V87 index.html and optionally the new HTML as arguments. Only uses an isolated local server."""
import json
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
import sys
from threading import Thread
from playwright.sync_api import sync_playwright

old = Path(sys.argv[1]).read_bytes()
new = (Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parents[1] / 'index.html').read_bytes()


class Game(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path != '/tou-hua-miao/':
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        data = self.server.version_html
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


with ThreadingHTTPServer(('127.0.0.1', 0), Game) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/tou-hua-miao/'
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    p = browser.new_page()
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.route('https://**', lambda r: r.abort())
    p.add_init_script("""window.requestAnimationFrame=()=>0;
      localStorage.setItem('thm-mute','1'); localStorage.setItem('thm-music','0');""")

    def load():
        p.goto(url, wait_until='domcontentloaded')
        p.wait_for_function("window.__TH && __TH.UI.modalOpen", polling=25)

    server.version_html = old
    load()
    # Use the old build’s scene constructors, real gacha click handler and save function.
    samples = p.evaluate("""() => {
      const {G,UI,newRun,setScene,DayScene,NightScene,Flow}=__TH;
      const result = [];
      function sample(kind,n,gacha=false){
        UI.closeModal(); G.run = newRun();
        const run=G.run;
        run.month=3; run.night=kind==='night'?n:n-1; run.nightIdx=8+run.night;
        run.money=15932;run.cans=301;run.ach={gear:12345};
        run.rentPaid=[20000,22000]; run.upg.mouth=1;run.store.lights=1;
        run.stats.stolen=23;run.flags.wangSaw=true;
        run.stock=[{t:'rose',fresh:1,owner:'wang'}];
        run.orders[n]=[{t:'rose',who:'熟客',mode:'each',n:2,reward:50}];
        setScene(kind==='night'?new NightScene(n):new DayScene(n));
        const target=gacha && n===5?1:n;
        if(gacha) {
          if(n===5) { run.month++;run.night=0;G.scene.monthStart=true; }
          run.orders[target]=[{t:'jasmine',who:'客人',mode:'each',n:2,reward:90}];
          Flow.dayDone(target);
          document.querySelector('[data-tab="cat"]').click();
          document.querySelector('[data-gacha="1"]').click();
        }
        const raw = localStorage.getItem('thm-save-v1');
        const save=JSON.parse(raw);
        const expected=gacha && save.release>=80 ? 'shop' : kind;
        if(save.kind!==expected || save.n!==(expected==='shop'?target:n) || gacha && !save.run.wardrobe?.pulls)
          throw Error('Expected a valid legacy checkpoint');
        result.push({raw, target, kind:gacha?'shop':kind});
      }
      for(let n=1;n<=4;n++) sample('night',n);
      for(let n=2;n<=5;n++) { sample('day',n);sample('day',n,true); }
      return result;
    }""")
    server.version_html = new
    # A V87 player can already have a separate pre-upgrade original. Keep it byte for byte.
    migrated = bool(json.loads(samples[-1]['raw']).get('revision87'))
    protected87 = samples[0 if migrated else -1]['raw']
    if migrated:
        p.evaluate("v=>localStorage.setItem('thm-save-before-v87',v)", protected87)
    for sample in reversed(samples):
        raw = sample['raw']
        before = json.loads(raw)
        # V87 keeps the V86 schema and writes a separate one-time snapshot for each slot.
        upgrade = None if before.get('release') == 86 else raw
        if sample is not samples[-1]:
            p.evaluate("""raw => {
                localStorage.removeItem('thm-save-before-v80');
                localStorage.removeItem('thm-save-before-v84');
                localStorage.removeItem('thm-save-before-v86');
                localStorage.setItem('thm-save-v1',raw);
            }""", raw)
        load()
        assert p.evaluate("localStorage.getItem('thm-save-v1')") == raw
        assert p.evaluate("localStorage.getItem('thm-save-before-v87')")==protected87
        assert p.evaluate("localStorage.getItem('thm-save-before-v86')")==upgrade
        if before.get('release')==83:
            assert p.evaluate("localStorage.getItem('thm-save-before-v84')")==raw
        assert p.evaluate("localStorage.getItem('thm-save-before-v80')") == (None if before.get('release') else raw)
        assert p.locator('.btns button.primary').inner_text() == '繼續'
        p.keyboard.press('Enter')
        p.wait_for_function("__TH.G.scene.kind!=='title'", polling=25)
        d = p.evaluate("JSON.parse(localStorage.getItem('thm-save-v1'))")
        assert (d['kind'], d['n']) == (sample['kind'], sample['target']), sample['kind']
        for key in ('month','night','nightIdx','money','cans','rentPaid','ach','upg','store','stock','stats','orders','wardrobe','flags'):
            assert d['run'].get(key) == before['run'].get(key), (key,before['kind'],before['n'],sample['kind'])
        assert p.evaluate("localStorage.getItem('thm-save-before-v86')")==upgrade
        if before.get('release')==83:
            assert p.evaluate("localStorage.getItem('thm-save-before-v84')")==raw
        assert p.evaluate("localStorage.getItem('thm-save-before-v80')") == (None if before.get('release') else raw)
        assert p.evaluate("localStorage.getItem('thm-mute') === '1' && !localStorage.getItem('thm-err')")
        print('V'+str(before.get('release',79)), before['kind'], before['n'], '->', d['kind'], d['n'], 'OK', flush=True)
    load()
    assert p.evaluate("localStorage.getItem('thm-save-before-v80')") == (None if before.get('release') else raw)
    if before.get('release') in (83,84,85,86):
        # Each slot must retain its own upgrade backup even after another visit.
        main=p.evaluate("localStorage.getItem('thm-save-v1')")
        for i in [2,3]:
            key='thm-save-v1-slot'+str(i)
            original=samples[i-1]['raw']
            copy=None if before['release']==86 else original
            p.evaluate("([k,v])=>localStorage.setItem(k,v)",[key,original])
            # Select from the real menu. Other tabs' defaults must not retarget this tab.
            p.evaluate("""n=>{
              document.querySelector('[data-title-files85]').click();
              document.querySelector('[data-file83="'+n+'"]').click();
            }""", i)
            with p.expect_navigation():
                p.evaluate("document.querySelector('.card.small .primary').click()")
            p.wait_for_function("window.__TH && __TH.UI.modalOpen", polling=25)
            assert p.evaluate("__TH.Safe83.slot")==i
            assert p.evaluate("k=>localStorage.getItem(k)",key)==original
            assert p.evaluate("k=>localStorage.getItem(k+'-before-v87')",key)==(None if migrated else original)
            assert p.evaluate("k=>localStorage.getItem(k+'-before-v86')",key)==copy
            p.keyboard.press('Enter')
            p.wait_for_function("__TH.G.scene.kind==='night'",polling=25)
            assert p.evaluate("__TH.loadSave().n")==i
            load()
            assert p.evaluate("k=>localStorage.getItem(k+'-before-v86')",key)==copy
            assert p.evaluate("localStorage.getItem('thm-save-v1')")==main
        print('V'+str(before['release'])+' upgrade backup and isolation for all three slots OK',flush=True)
    assert not errors, errors
    browser.close()
    server.shutdown()
