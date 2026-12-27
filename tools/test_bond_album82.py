"""Mobile album, keyboard input and persistence. Pass a built game HTML path as argument."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    page = browser.new_page(viewport={'width':360,'height':720},has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror', lambda e:errors.append(e.stack[:350]))
    url='http://album.test/'
    page.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    page.add_init_script("""const raf=window.requestAnimationFrame;
       window.requestAnimationFrame=fn=>fn.name==='loop'?0:raf(fn);
       localStorage.setItem('thm-mute','1');""")
    page.goto(url)
    page.wait_for_function('window.__TH && __TH.UI.modalOpen',timeout=30000)
    page.evaluate("""()=>{
      const {G,UI,newRun,setScene,DayScene}=__TH;
      UI.closeModal();G.run=newRun();setScene(new DayScene(1),'none');UI.pause();
    }""")
    page.locator('[data-page="bond"]').tap()
    page.wait_for_function("document.querySelector('[data-bond-title]') && document.querySelector('.folio81 canvas').getContext('2d').getImageData(1,1,1,1).data[3]>0")
    assert page.locator('[data-friend]:disabled').count()==7
    assert page.locator('[data-bond="2"]').is_disabled()
    for i in [0,0,1,2]:
        page.locator(f'[data-bond="{i}"]').tap()
        for j in range(3):
            if i==1: page.keyboard.press('Enter')
            else: page.locator('[data-hit]').tap()
    assert '24 / 48' in page.locator('[data-bond-title]').inner_text()
    assert '2 / 3' in page.locator('summary').last.inner_text()
    assert page.evaluate("""()=>{
      const {G,loadSave,Vault81}=__TH;
      const original=loadSave(), file=Vault81.parse(JSON.stringify(original));
      return G.paused && file.run.bond82.hua.p===24 && file.run.bond82.hua.mask===7;
    }""")
    page.keyboard.press('Escape')
    assert page.locator('[data-page="bond"]').is_visible()
    assert not errors, errors
    browser.close()
    print('V82 mobile album passed. Touch, keyboard, locked companions, daily limits, stories and save import.')
