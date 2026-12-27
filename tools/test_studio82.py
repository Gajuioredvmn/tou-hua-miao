"""Use Chromium plus SwiftShader. Optionally pass a folder for the screenshots."""
from pathlib import Path
import sys
from shutil import which
from playwright.sync_api import sync_playwright

game=Path(__file__).resolve().parents[1]/'index.html'
folder=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else None
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=which('chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':390,'height':710},is_mobile=True,has_touch=True)
    p.set_default_timeout(45000)
    errors=[]
    url='http://studio.test/'
    p.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    p.on('pageerror',lambda e:errors.append(e.stack[:350]))
    p.on('console',lambda m:errors.append(m.text[:180]) if m.type=='error' and 'Failed to load resource' not in m.text else None)
    p.add_init_script("""const raf=window.requestAnimationFrame; window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
      localStorage.setItem('thm-mute','1');""")
    def shot(key):
        assert not errors,errors
        assert p.evaluate("!__TH.GL3.gl.getError() && !localStorage.getItem('thm-err')")
        if folder:p.screenshot(path=folder/('v82-'+key+'.png'),timeout=90000)
    def tap(s):
        p.locator(s).first.tap()
    p.goto(url,timeout=90000)
    p.wait_for_function('window.__TH && __TH.R3.fontsOk',timeout=60000)
    p.evaluate("""()=>{
      const {G,UI,newRun,DayScene,setScene,C3}=__TH;
      UI.closeModal();G.run=newRun();G.run.month=2;G.run.store.decor=2;
      setScene(new DayScene(2));G.scene.mode='play';C3.sync(true);
      UI.pause();
    }""")
    tap('[data-page=layout]')
    tap('[data-sample]')
    tap('[data-piece=tree]')
    tap('[data-spot="20"]')
    tap('.materials82 summary')
    tap('[data-material=wall][data-mat="3"]')
    tap('[data-material=floor][data-mat="2"]')
    shot('decor')
    tap('.btns .primary')
    assert p.evaluate('__TH.loadSave().run.decor82.floor===2 && __TH.loadSave().run.layout81.tree===20')
    p.evaluate("""()=>{const {G}=__TH;G.scene.cat.x=10*12;G.scene.cat.y=14*12;G.scene.render3D();}""")
    shot('pause')
    tap('[data-page=photo]')
    p.evaluate('__TH.G.scene.render3D()')
    for width in [320,360,390]:
        p.set_viewport_size({'width':width,'height':710})
        assert p.evaluate("Array.from(document.querySelectorAll('.camera82 button,.camera82 input')).every(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.width>=40})")
    p.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{__TH.G.scene.render3D();resolve()})))')
    shot('photo')
    tap('[data-camera=hide]')
    assert p.evaluate("document.querySelector('#app').classList.contains('clean82')")
    p.keyboard.press('Escape')
    p.mouse.move(160,300);p.mouse.down();p.mouse.move(50,335,steps=3);p.mouse.up()
    assert p.evaluate('Math.abs(__TH.Photo82.yaw)>.6 && __TH.G.paused')
    p.locator('.camera82 input').fill('78')
    assert p.evaluate('__TH.Photo82.distance===.78')
    with p.expect_download(timeout=50000) as dl:
        tap('.camera82 .primary')
    data=dl.value.path().read_bytes()
    assert data.startswith(b'\x89PNG') and len(data)>3500,len(data)
    if folder:(folder/'v82-photo-file.png').write_bytes(data)
    p.keyboard.press('Escape')
    assert p.evaluate('__TH.G.paused&&!__TH.GL3.photo82')
    p.keyboard.press('Escape')
    assert p.evaluate('!__TH.G.paused&&!__TH.UI.modalOpen')
    print('Interior, orbit, PNG download and return OK',len(data),flush=True)
    p.evaluate("""()=>{
      const {G,UI,newRun,setScene,NightScene}=__TH;
      UI.closeModal();G.run=newRun();G.run.night=1;G.run.nightIdx=1;G.run.nightEvents={1:null};
      setScene(new NightScene(1));G.scene.update(.016);
      UI.pause();
    }""")
    tap('[data-page=save]')
    tap('[data-now82]')
    assert p.evaluate('__TH.loadSave().mid82?.time===__TH.G.scene.time')
    p.keyboard.press('Escape')
    tap('[data-page=secrets]')
    shot('guide')
    p.keyboard.press('Escape')
    p.keyboard.press('Escape')
    for id in ['glasshouse','shrine','garden']:
        p.evaluate("""id=>{
          const {G,Secrets82:S,UI}=__TH,s=G.scene,c=s.cat,site=S.sites[id];
          s.pathWait81=0;c.x=(site.gate[0]+.5)*12;c.y=(site.gate[1]+.5)*12+2;c.hidden=true;s.findTarget();s.onAction();
          const z=s.zone;if(!z||z.id!==id)throw Error('area '+s.mode);
          z.place(4.5,6.8);s.update(.016);s.render3D();
        }""",id)
        shot(id)
        p.evaluate("""()=>{const s=__TH.G.scene,z=s.zone;z.place(4.5,9.5);z.findTarget();s.onAction();s.update(.016);s.render3D()}""")
    assert not errors,errors
    print('Manual save, quest map and all new 3D areas OK')
    b.close()
