"""Two real tabs, separate autosave slots, damaged progress and V82 upgrades. No shared browser state."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
game=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'index.html'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--disable-webgl'])
    ctx=b.new_context(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
    url='http://slots.test/'
    errors=[]
    ctx.on('page',lambda p:p.on('pageerror',lambda e:errors.append(e.stack[:240])))
    ctx.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    ctx.add_init_script("const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);if(location.protocol==='http:')localStorage.setItem('thm-mute','1')")
    p=ctx.new_page()
    def ready(tab):
        tab.wait_for_function('window.__TH && __TH.UI.modalOpen')
    def load(tab):
        tab.goto(url)
        ready(tab)
    def write(tab,n):
        return tab.evaluate("""n=>{
          const {G,newRun,saveGame}=__TH;G.run=newRun();G.run.money=n;return saveGame('night',1)
        }""",n)
    def vault():
        p.locator('.card.title .btns button:last-child').tap()
        assert p.evaluate('document.querySelector(".card").scrollWidth<=document.querySelector(".card").clientWidth+1')
    def switch(n):
        p.locator('[data-file83="'+str(n)+'"]').tap()
        with p.expect_navigation():
            p.locator('.card.small .primary').tap()
        ready(p)
        assert p.evaluate('__TH.Safe83.slot')==n
    load(p)
    raw=p.evaluate("""()=>{
      const run=__TH.newRun();run.money=7856;
      const raw=JSON.stringify({v:1,release:82,n:2,kind:'day',t:123456,run});
      localStorage.setItem('thm-save-v1',raw);return raw
    }""")
    load(p)
    assert p.evaluate("localStorage.getItem('thm-save-before-v83')") == raw
    q=ctx.new_page()
    load(q)
    assert write(p,1932) and write(p,4321)
    assert not write(q,10) and q.evaluate('__TH.Safe83.conflict')
    q.evaluate('__TH.clearSave()')
    assert p.evaluate('__TH.loadSave().run.money')==4321
    q.close()
    vault()
    if len(sys.argv)>2:p.screenshot(path=sys.argv[2])
    switch(2)
    assert not p.evaluate('__TH.loadSave()')
    assert write(p,235)
    vault()
    switch(3)
    assert not p.evaluate('__TH.loadSave()')
    assert write(p,735)
    vault()
    switch(1)
    assert p.evaluate('__TH.loadSave().run.money')==4321
    bad=p.evaluate("""()=>{
      const data=JSON.parse(localStorage.getItem('thm-save-v1'));
      const plain={...data};delete plain.check83;
      try{__TH.Vault81.parse(JSON.stringify(plain),true);throw Error('missing checksum')}catch(e){if(!e.message.includes('校驗'))throw e}
      if(__TH.Vault81.parse(localStorage.getItem('thm-save-before-v83'),true).run.money!==7856)throw Error('old file');
      data.run.money++;
      localStorage.setItem('thm-save-v1',JSON.stringify(data));
      try{__TH.Vault81.parse(JSON.stringify(data));throw Error('accepted invalid file')}catch(e){if(!e.message.includes('校驗'))throw e}
      return JSON.stringify(data)
    }""")
    load(p)
    assert p.evaluate('__TH.Safe83.damaged && __TH.loadSave().run.money===1932')
    assert p.evaluate("localStorage.getItem('thm-save-v1')")==bad
    assert write(p,981)
    assert p.evaluate("localStorage.getItem('thm-save-v1-damaged83')")==bad
    assert p.evaluate("localStorage.getItem('thm-save-before-v83')")==raw
    assert not errors,errors
    print('Three independent slots, old version backup, checksum recovery, cross-tab writes and clear OK')
    b.close()
