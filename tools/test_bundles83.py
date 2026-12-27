"""Serve the real GitHub Pages entry and assets from a local route. Check retry and complete prop coverage."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import json,sys
root=Path(__file__).resolve().parents[1]
game=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'index.html'
url='http://packs.test/tou-hua-miao/'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    p=b.new_page()
    p.add_init_script("window.requestAnimationFrame=()=>0;localStorage.setItem('thm-mute','1')")
    errors=[];requests=[];retry=False
    p.on('pageerror',lambda e:errors.append(e.stack[:260]))
    def route(r):
        u=r.request.url
        if u==url:r.fulfill(path=game)
        elif u.startswith(url+'assets/props/'):
            requests.append(u)
            if not retry:r.abort()
            else:r.fulfill(path=root/u[len(url):])
        else:r.abort()
    p.route('**/*',route)
    p.goto(url);p.wait_for_function('window.__TH',polling=50)
    assert not requests
    p.evaluate("()=>{__TH.UI.closeModal();window.pending=__TH.HOME.MDL.only('wang')}")
    p.locator('.retry83').wait_for(state='attached')
    assert len(requests)>1 and p.locator('.retry83').count()==1
    retry=True
    p.locator('.retry83').click()
    p.evaluate('window.pending')
    rooms=json.JSONDecoder().raw_decode((root/'src/propsdata.js').read_text().split('const PROP_HOME = ')[1])[0]
    assert p.evaluate('!__TH.G.paused && !!__TH.HOME.MDL.geo.sofa')
    print(p.evaluate("""async rooms=>{
      const {MDL}=__TH.HOME;const loaded=new Set();
      for (const [name,items] of Object.entries(rooms)){
        await MDL.only(name);
        for (const k of items){
          if(!MDL.geo[k]?.length||!MDL.img[k]?.width)throw Error('missing '+name+'/'+k);
          loaded.add(k);
        }
        for(const k of loaded)if(!items.includes(k)&&MDL.geo[k])throw Error('leaked '+k);
      }
      return loaded.size+' models verified, retry and room cleanup OK';
    }""",rooms))
    assert not errors,errors
    assert len(set(requests))==len(list((root/'assets/props').glob('*.js')))
    b.close()
