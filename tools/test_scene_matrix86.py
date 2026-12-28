"""Compare the first scene frames on either side of a graphics change. --all scans every route."""
import argparse
import os
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--all', action='store_true')
parser.add_argument('--wide', action='store_true')
parser.add_argument('--webkit', action='store_true')
parser.add_argument('--legacy', action='store_true', help='WebGL 1')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
url = 'http://matrix.test/'
game = root/'dist'/'test.html'
with sync_playwright() as pw:
    if args.webkit:
        browser = pw.webkit.launch(executable_path=os.getenv('THM_WEBKIT_PATH'))
    else:
        browser = pw.chromium.launch(executable_path=which('chromium'), args=[
            '--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist',
            '--disable-dev-shm-usage'])
    w,h = (620,348) if args.wide else (320,534)
    p = browser.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
    errors = []
    p.on('pageerror',lambda e:errors.append(e.stack[:400]))
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.add_init_script("""const raf=window.requestAnimationFrame;
        window.requestAnimationFrame=f=>f.name==='loop'?(window.step86=f,0):raf(f);
        {let seed=1277;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);}
        localStorage.setItem('thm-mute','1');""")
    if args.legacy:
        p.add_init_script("""const get=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(k,...opts){
            return k==='webgl2'?null:get.call(this,k,...opts);
          };""")
    p.goto(url,wait_until='domcontentloaded',timeout=90000)
    p.wait_for_function('window.__TH && __TH.R3.fontsOk',timeout=60000)
    assert p.evaluate('__TH.R3.on && __TH.GL3.gl2') == (not args.legacy)
    assert p.evaluate('__TH.R3.on')
    p.evaluate((root/'tools'/'scene_matrix86.js').read_text())
    routes = p.evaluate('matrix86.stages') if args.all else [
        'night-clear-28','night-rain-23','shop2-outer','world','town','shrine','expo-1',
        'home-wang-0','work-ga_ny','market']
    levels = [0,1,2,3,1] if args.all else [1,2]
    results = {}
    for k in routes:
        results[k] = p.evaluate('([k,q])=>matrix86.measure(k,q)',[k,levels])
    for metric,limit in [('avg',8),('center',10),('regional',9)]:
        worst = max((s[metric],k) for k,s in results.items())
        print(metric,'max',round(worst[0],2),worst[1],flush=True)
        assert worst[0]<limit,(metric,worst)
    print(len(routes),'scenes and camera positions,',len(routes)*len(levels),'frames OK',flush=True)
    assert not errors,errors
    browser.close()
