"""Check the built site and three slots each from V85, V86.1, V86.2 and V87 in a fresh browser. Never access a real profile."""
from concurrent.futures import ThreadPoolExecutor
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread
from time import sleep
from urllib.request import Request,urlopen
from urllib.error import URLError
import argparse, subprocess
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--live',action='store_true',help='verify production after publishing')
opt=parser.parse_args()

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

if opt.live:
    site='https://gajuioredvmn.github.io/tou-hua-miao/'
else:
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
    Thread(target=server.serve_forever,daemon=True).start()
    site='http://127.0.0.1:'+str(server.server_port)+'/'

def same(name):
    path='' if name=='index.html' else name
    with urlopen(Request(site+path,headers={'Cache-Control':'no-cache'}),timeout=40) as response:
        return response.status==200 and response.read()==(root/name).read_bytes()

def pack(path):
    for i in range(4):
        try:
            if same(path.relative_to(root).as_posix()):return 1
        except (OSError,URLError):
            pass
        sleep(2)
    raise RuntimeError('Scene pack unavailable or stale '+path.name)

for attempt in range(32 if opt.live else 1):
    try:
        if same('index.html') and same('sw84.js'):break
    except (OSError,URLError) as e:
        print('Retrying page and worker',e)
    print('Awaiting matching site version',attempt+1,flush=True)
    sleep(10)
else: raise RuntimeError('Web entry or cache worker differs from this release')

files=sorted((root/'assets/props').glob('*.js'))
with ThreadPoolExecutor(max_workers=5) as jobs:
    count=sum(jobs.map(pack,files))
assert count and count==len(files)
print(site,'entry, worker and',count,'scene files match the tested build',flush=True)

def upgrade(b,label,previous=None):
    version=int(label[1:].split('.')[0])
    pattern='^'+label.replace('.',r'\.')+' '
    origin=subprocess.check_output(['git','log','-1','--format=%H','--grep='+pattern],cwd=root).decode().strip()
    assert origin
    legacy=subprocess.check_output(['git','show',origin+':index.html'],cwd=root)
    c=b.new_context(viewport={'width':375,'height':730},has_touch=True,is_mobile=True)
    errors=[]
    c.on('page',lambda p:p.on('pageerror',lambda e:errors.append(e.stack[:300])))
    c.add_init_script("""const raf=window.requestAnimationFrame;
        window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
        if(['http:','https:'].includes(location.protocol))localStorage.setItem('thm-mute','1');""")
    p=c.new_page()
    p.route(site,lambda r:r.fulfill(body=legacy,content_type='text/html; charset=utf-8'))
    p.goto(site,wait_until='domcontentloaded',timeout=90000)
    p.wait_for_function('window.__TH && __TH.UI.modalOpen')
    raw=p.evaluate("""version=>{
        const {G,UI,newRun,NightScene,Journey82:J,setScene,Safe83:Z}=__TH;
        UI.closeModal();const r=G.run=newRun();
        Object.assign(r,{month:3,night:2,nightIdx:10,cans:147,nightEvents:{'3-2':null}});
        setScene(new NightScene(2));const s=G.scene;s.update(.016);s.mode='play';s.time=1434;s.mn.gauge=54;
        const pot=s.pots.find(p=>p.avail&&!p.top&&!p.gone);pot.avail=false;
        s.cat.carry=[{t:pot.t,fresh:1.5,pot}];
        const records=[];
        for(let i=3;i>=1;i--){
            r.money=49580+i;
            if(!J.save(s))throw Error('cannot create fixture');
            const value=localStorage.getItem(Z.key(1));
            const record=JSON.parse(value);
            if(record.release!==Math.min(version,86)||(version===87&&!record.revision87))throw Error('wrong fixture version');
            localStorage.setItem(Z.key(i),value);records.unshift(value);
        }
        J.replacing=true;return records;
    }""",version)
    # A returning player can already have three different archives and favorites.
    if previous:
        p.evaluate("""([raw,previous])=>{
          for (let i=1;i<=3;i++) {
            const key=__TH.Safe83.key(i);
            localStorage.setItem(i===1?'thm-save-before-v86':key+'-before-v86',previous[i-1]);
            if(JSON.parse(raw[i-1]).revision87)
              localStorage.setItem(i===1?'thm-save-before-v87':key+'-before-v87',previous[i-1]);
            localStorage.setItem(key+'-favorite86',raw[i%3]);
          }
        }""",[raw,previous])
    p.close()
    def archives(n):
        assert p.evaluate('localStorage.getItem(__TH.Archive85.key87())')==(previous if version==87 else raw)[n-1]
        assert p.evaluate('localStorage.getItem(__TH.Archive85.key())')==(previous or raw)[n-1]
        if previous:
            assert p.evaluate('localStorage.getItem(__TH.Progress86.key)')==raw[n%3]
            assert p.evaluate('__TH.Progress86.favorite().run.money')==49580+(n%3)+1

    def check(n):
        assert p.evaluate("""i=>{
            const {G,Day84,loadSave}=__TH,s=G.scene;
            return s.n===2&&s.time===1434&&s.cat.carry.length===1&&s.mn.gauge===54&&
              G.run.money===49580+i&&G.run.cans===147&&Day84.flush()&&loadSave().release===86;
        }""",n)
    for i in [1,2,3]:
        p=c.new_page()
        response=p.goto(site,wait_until='domcontentloaded',timeout=90000)
        assert response.ok
        p.wait_for_selector('[data-roam86]')
        assert p.evaluate('__TH.Safe83.slot')==i
        archives(i)
        assert p.evaluate('localStorage.getItem(__TH.Safe83.key(__TH.Safe83.slot))')==raw[i-1]
        assert p.locator('.title .primary').inner_text()=='繼續'
        p.locator('.title .primary').tap()
        p.wait_for_function("__TH.G.scene.kind==='night'")
        check(i)
        archives(i)
        print(label,'to current slot',i,'unchanged source and exact night progress OK',flush=True)
        if i<3:
            p.evaluate('n=>localStorage.setItem("thm-current83",String(n))',i+1)
            p.close()
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=60000)
    c.set_offline(True)
    p.reload(wait_until='domcontentloaded',timeout=60000)
    p.wait_for_selector('[data-roam86]')
    p.locator('.title .primary').tap()
    p.wait_for_function("__TH.G.scene.kind==='night'")
    check(3)
    archives(3)
    assert not errors,errors
    print(label,'offline reload and saved flower OK',flush=True)
    c.close()
    return raw

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    old=upgrade(b,'V85')
    upgrade(b,'V86.1',old)
    upgrade(b,'V86.2',old)
    upgrade(b,'V87',old)
    b.close()
if not opt.live:server.shutdown()
