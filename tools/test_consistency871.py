"""Reproduce failed full save + edits, cross-tab reloads and stale WebDAV comparisons."""
from pathlib import Path
import json
import os
import shutil
from playwright.sync_api import sync_playwright

site = 'https://save-check.test/tou-hua-miao/'
game = Path(__file__).resolve().parents[1] / 'index.html'
with sync_playwright() as pw:
    browser = (pw.webkit.launch(executable_path=os.getenv('THM_WEBKIT_PATH')) if os.getenv('THM_WEBKIT')
               else pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--disable-webgl']))
    errors = []

    def setup():
        c = browser.new_context(has_touch=True, is_mobile=True, viewport={'width': 375, 'height': 725},
                                service_workers='block')
        c.route('**/*', lambda r: r.fulfill(path=game) if r.request.url == site else r.abort())
        c.add_init_script("""const raf=window.requestAnimationFrame;
          window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
          localStorage.setItem('thm-mute','1');localStorage.setItem('thm-music','0');
          const put=Storage.prototype.setItem;
          Storage.prototype.setItem=function(k,v){
            if(window.full&&k==='thm-save-v1')throw new DOMException('quota','QuotaExceededError');
            return put.call(this,k,v);
          };""")
        return c

    def page(c):
        p = c.new_page()
        p.on('pageerror', lambda e: errors.append(e.stack[:240]))
        p.goto(site, wait_until='domcontentloaded')
        p.wait_for_selector('.title .primary')
        p.evaluate('()=>{__TH.UI.fade=f=>f()}')
        return p

    def tap(p, key):
        p.locator(key).first.tap(timeout=15000)

    c = setup()
    a = page(c)
    assert a.evaluate("""async()=>{
      const {G,UI,newRun,DayScene,setScene,Day84:D,loadSave,Vault81:V,Archive85:A}=__TH;
      UI.closeModal();const r=G.run=newRun();Object.assign(r,{month:3,money:10000});
      setScene(new DayScene(2));const s=G.scene;
      s.startShop();s.opened84=true;s.step84=79;s.remaining84=4;
      if(!D.save(s))throw Error('fixture');
      window.full=true;r.money=12000;s.daySales=2000;UI.pause();await A.pending;
      window.rescue=A.items.rescue;
      return loadSave().run.money===10000&&D.note.classList.contains('fail84')&&
        V.rescue84.run.money===12000&&V.parse(rescue,true).day84.sales===2000;
    }""")
    tap(a, '[data-page=life86]')
    tap(a, '[data-trait86="1"]')
    assert a.evaluate("""async()=>{
      const {G,Day84:D,loadSave,Archive85:A,Vault81:V}=__TH;await A.pending;
      return loadSave().run.money===10000&&G.run.life86?.trait!==1&&V.rescue84.run.life86?.trait!==1&&
        D.note.classList.contains('fail84')&&A.items.rescue===rescue;
    }""")
    a.evaluate('window.full=false')
    tap(a, '[data-trait86="1"]')
    assert a.evaluate("""async()=>{
      const {G,Day84:D,loadSave,Progress86:P,Vault81:V,Archive85:A}=__TH;await A.pending;
      const d=loadSave();
      return G.run.money===12000&&d.run.money===12000&&d.day84.sales===2000&&d.run.life86.trait===1&&
        !D.note.classList.contains('fail84')&&P.state().includes('成功')&&!V.rescue84&&!A.newer(d)&&
        A.items.last===localStorage.getItem('thm-save-v1');
    }""")
    a.reload()
    a.wait_for_selector('.title .primary')
    tap(a, '.title .primary')
    a.wait_for_function("__TH.G.scene.kind==='day'")
    assert a.evaluate('__TH.G.run.money===12000&&__TH.G.scene.daySales===2000&&__TH.G.run.life86.trait===1')
    c.close()
    print('Full checkpoint, second failure rollback, new trait and restored sales OK', flush=True)

    c = setup()
    a = page(c)
    original = a.evaluate("""()=>{
      const {G,newRun,UI,Flow,DayScene,setScene}=__TH;
      UI.closeModal();G.run=newRun();
      Object.assign(G.run,{month:5,night:1,nightIdx:17,money:45678,cans:222});
      G.run.store.expand=2;
      setScene(new DayScene(2,true));Flow.dayDone(2);window.full=true;
      return localStorage.getItem('thm-save-v1');
    }""")
    tap(a, '.shop .buy[data-id]:enabled')
    a.wait_for_selector('[data-back87]')
    assert a.evaluate('async()=>{const A=__TH.Archive85;await A.pending;return !!A.items.rescue}')
    z = page(c)
    tap(z, '[data-title-files85]')
    tap(z, '[data-file83="2"]')
    with z.expect_navigation():
        tap(z, '.card.small .primary')
    z.wait_for_selector('.title .primary')
    assert z.evaluate("__TH.Safe83.slot===2&&!__TH.loadSave()")
    assert a.evaluate("localStorage.getItem('thm-current83')==='2'&&__TH.Safe83.slot===1")
    tap(a, '[data-back87]')
    with a.expect_navigation():
        tap(a, '[data-reload87]')
    a.wait_for_selector('[data-recover871]')
    assert a.evaluate("__TH.Safe83.slot===1&&__TH.loadSave().run.money===45678")
    assert '救援檔' in a.locator('[data-recover871]').inner_text()
    # The notice must sit above the buttons, even with the compact mobile layout.
    for width, height in [(320,568), (844,390), (375,725)]:
        a.set_viewport_size({'width':width, 'height':height})
        a.wait_for_function("""()=>{
          const rect=document.querySelector('[data-recover871]').getBoundingClientRect();
          return rect.top>=0&&rect.bottom<=innerHeight&&rect.bottom<=document.querySelector('.title .btns').getBoundingClientRect().top+1;
        }""", timeout=5000)
    tap(a, '[data-recover871]')
    info = a.locator('[data-file83="1"]').inner_text()
    assert all(x in info for x in ('5 月', '45,678', str(json.loads(original)['run']['cans'])+' 罐', 'Lv.2', '美玲花店')), info
    assert '救援檔' in a.locator('[data-diagnosis85]').inner_text()
    tap(a, '.folio81 .primary')
    a.wait_for_selector('[data-recover871]')
    tap(a, '.title [data-i="0"]')
    tap(a, '.card.small [data-i="0"]')
    a.wait_for_selector('[data-recover871]')
    tap(a, '.title .primary')
    a.wait_for_selector('.card.small .primary')
    assert '檢查救援檔' in a.locator('.card.small .primary').inner_text()
    tap(a, '.card.small .primary')
    a.wait_for_selector('[data-restore85="0"]')
    assert a.evaluate("localStorage.getItem('thm-save-v1')") == original
    assert page(c).evaluate("__TH.Safe83.slot===2&&!__TH.loadSave()")
    c.close()
    print('Reload on original slot, independent new tab, recovery notice and no silent restore OK', flush=True)

    def compare(p):
        tap(p, '[data-title-files85]')
        tap(p, '[data-cloud85]')
        tap(p, 'details.mail83 summary')
        for k, v in [('dav','https://mock.invalid/backup/'), ('user','simulation'), ('secret','test-only')]:
            p.locator('[data-'+k+'85]').fill(v)
        tap(p, '[data-connect85]')
        p.wait_for_selector('[data-push85]')

    c = setup()
    a = page(c)
    a.evaluate("""()=>{
      const {G,newRun,saveGame}=__TH;G.run=newRun();G.run.money=25000;saveGame('shop',2);
      window.puts=0;window.fetch=async(url,opt)=>{
        if(opt.method==='PUT')window.puts++;
        return new Response(null,{status:404});
      };
    }""")
    compare(a)
    # No storage event is dispatched to the tab that made a change.
    a.evaluate("()=>{__TH.G.run.money=27000;__TH.saveGame('shop',2)}")
    tap(a, '[data-push85]')
    assert '未上傳' in a.locator('[data-result85]').inner_text()
    assert a.evaluate('!__TH.Safe83.conflict&&puts===0')
    tap(a, '.dav85 .primary')
    tap(a, '.folio81 .primary')
    compare(a)
    tap(a, '[data-push85]')
    a.wait_for_selector('.small .primary')
    z = page(c)
    z.evaluate("""()=>{
        const {G,loadSave,saveGame}=__TH;G.run=loadSave().run;G.run.money=29000;saveGame('shop',2);
    }""")
    a.wait_for_function('__TH.Safe83.conflict')
    tap(a, '.small .primary')
    a.wait_for_selector('.folio81 [role=alert]')
    assert '未上傳' in a.locator('.folio81 [role=alert]').inner_text()
    assert a.evaluate('__TH.loadSave().run.money===29000&&puts===0')
    print('Local changes before and during WebDAV confirmation both stopped before PUT', flush=True)
    c.close()
    browser.close()
    assert not errors, errors
