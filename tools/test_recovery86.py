"""Real loss/restore events, paused screen rotation, adaptive rate and protection rendering."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
game = root/'dist'/'test.html'
url = 'http://restore.test/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=[
        '--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist',
        '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width':320,'height':534},is_mobile=True,has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack[:500]))
    page.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    page.add_init_script("""const raf=window.requestAnimationFrame;
        window.requestAnimationFrame=f=>f.name==='loop'?(window.step86=f,0):raf(f);
        localStorage.setItem('thm-mute','1');""")
    page.goto(url,wait_until='domcontentloaded',timeout=90000)
    page.wait_for_function('window.__TH && __TH.R3.fontsOk',timeout=60000)
    page.emulate_media(reduced_motion='reduce')
    assert page.evaluate('__TH.Prefs81.dimFlashes')
    page.emulate_media(reduced_motion='no-preference')
    assert not page.evaluate('__TH.Prefs81.dimFlashes')
    page.evaluate((root/'tools'/'scene_matrix86.js').read_text())
    page.evaluate("""async()=>{
      const {G,GL3,R3,Air84,Input}=__TH;
      const check=(v,msg)=>{if(!v)throw Error(msg)};
      window.loss=GL3.gl.getExtension('WEBGL_lose_context');
      check(loss,'WebGL_lose_context unavailable');
      await matrix86.enter('night-clear');
      Air84.pressure('nominal');Air84.battery({charging:true});
      const samples=(dt,n,rafs)=>{
        R3.cap86=30;R3.rafCount86=rafs;
        for(let i=0;i<n;i++){R3.dt=dt;R3.autoQ();}
      };
      R3.tune83(2);
      samples(1/30,480,1);
      check(R3.qLow===2,'30 Hz display wrongly demoted');
      samples(1/30,460,2);
      check(R3.qLow===1,'unable to recover under intentional frame cap');
      samples(.06,100,1);
      check(R3.qLow===3,'real overload ignored');
      const c=G.scene.cat,old=R3.render,alphas=[];
      R3.render=function(st,F){alphas.push(F.player.alpha??1)};
      try{
        R3.tune83(2);
        c.inv=1;
        for(let i=0;i<16;i++){c.t+=.035;G.scene.render3D();}
        check(Math.max(...alphas)-Math.min(...alphas)<.001,'flashing protection');
        for(c.inv of [.4,.3,.2,.1,0])G.scene.render3D();
        check(alphas.at(-1)===1&&alphas.at(-5)<1&&alphas.slice(-5).every((x,i,a)=>!i||x>=a[i-1]),
              'protection should end with a single fade');
      }finally{R3.render=old}
      // Check the actual light sent to the shader, independently of screen layout and weather timing.
      const {Prefs81:P,UI}=__TH,sc=G.scene;
      const raw=localStorage.getItem('thm-save-v1');
      let light;
      R3.render=(st,F,env)=>{light=env};
      try{
        sc.weather81={id:'storm',age:6.1,flash:0,strike:1,mask:1};
        sc.render3D();const normal=light.amb[0];
        sc.weather81.flash=.75;sc.render3D();
        check(light.amb[0]>normal+.01,'test storm did not light the street');
        P.open(()=>UI.closeModal());
        const reduce=UI.cardEl.querySelector('[data-flash=reduce]');
        reduce.click();
        check(P.dimFlashes&&reduce.getAttribute('aria-pressed')==='true','flash toggle');
        P.reduceFlashes=false;P.read();
        check(P.dimFlashes,'flash preference did not survive a new read');
        UI.closeModal();sc.render3D();
        check(Math.abs(light.amb[0]-normal)<.0001&&sc.weather81.strike===1,'reduced storm');
        check(localStorage.getItem('thm-save-v1')===raw,'preference changed gameplay save');
        await matrix86.enter('shop');
        for(const t of [.15,.2,.25,1.2,1.34,1.52,1.75,2.4,3.6,3.7]){
          G.scene.cat.t=t;G.scene.render3D();
          check(light.points.some(v=>v.y===2.1&&v.z===4.2&&v.c[2]===.34),'shop lamp cut out at '+t);
        }
        await matrix86.enter('shop2');
        G.scene.render3D();
        check(!light.points.some(v=>v.y===2.1&&v.z===4.2),'duplicate old lamp after upgrade');
      }finally{R3.render=old}
      check(P.flashAlpha(.5)===0,'photo flash in reduced mode');
      P.reduceFlashes=false;
      check(P.flashAlpha(1)<.0001&&P.flashAlpha(.5)===.3&&P.flashAlpha(0)===0,'flash envelope');
      const w=GL3.cv.width;
      G.paused=true;step86(performance.now());
      P.open(()=>UI.closeModal());
      UI.cardEl.querySelector('[data-mode=eco]').click();
      check(GL3.cv.width===w&&R3.resizePending86,'manual quality change cleared the paused frame');
      step86(performance.now());
      check(GL3.cv.width<w&&!R3.resizePending86,'manual quality change not applied');
      UI.closeModal();G.paused=false;R3.setQ('auto');
      window.clock86=()=>{
        const s=G.scene;
        return [s.time,s.zone?.t,s.t,s.cat.t,s.cat.x,s.cat.y,G.paused,localStorage.getItem('thm-save-v1')];
      };
      window.stepAt86=()=>{step86(performance.now());return clock86()};
    }""")
    for k in ('world','expo-1','lane851'):
        state = page.evaluate("""async k=>{
          const {G,GL3,R3,Input}=__TH;
          await matrix86.enter(k);R3.tune83(2);G.paused=k==='expo-1';
          stepAt86();
          if(GL3.gl.getError())throw Error('bad initial frame '+k);
          if(k==='world'){
            __TH.TW.worldOf(G.run).paris=1;
            G.scene.ui();
            const root=document.getElementById('world'), switcher=root.querySelector('.mapToggle86');
            if(switcher?.getAttribute('aria-expanded')!=='false')throw Error('3D map toggle missing');
            switcher.click();
            if(!root.classList.contains('index86')||root.querySelectorAll('.locations86 .tw-pin').length!==8)
              throw Error('world directory');
            const trends=root.querySelector('.locations86 .td-chip'),city=root.querySelector('[data-c="taipei"]');
            if(!trends||trends.getBoundingClientRect().bottom>city.getBoundingClientRect().top)
              throw Error('trends overlap cities');
            root.querySelector('[data-c="moon"]').click();
            if(G.scene.sel!=='moon'||!root.classList.contains('index86'))throw Error('lost selection');
            root.querySelector('[data-x]').click();
            root.querySelector('.mapToggle86').click();
            if(root.classList.contains('index86')||G.scene.sel)throw Error('return to globe');
          }
          const old=clock86();
          Input.keys.add('w');
          window.before86=GL3.gen;
          loss.loseContext();
          return old;
        }""",k)
        page.wait_for_function('!__TH.GL3.ok && !!__TH.R3.cover86')
        page.keyboard.press('ArrowUp')
        assert page.evaluate("!__TH.Input.keys.size && document.getElementById('app').inert")
        assert page.evaluate('[stepAt86(),stepAt86()]') == [state,state]
        page.evaluate('loss.restoreContext()')
        page.wait_for_function('__TH.GL3.ok && !__TH.R3.cover86 && __TH.GL3.gen>before86')
        result = page.evaluate("""k=>{
            const {GL3,R3,G}=__TH;
            if(document.getElementById('app').inert)throw Error('controls remained blocked');
            const paused=G.paused;
            stepAt86();
            if(GL3.gl.getError()) throw Error(k+' invalid buffer after context restore');
            return [matrix86.read(k).avg,paused,R3.qLow];
        }""",k)
        assert result[0]>25 and result[1:]==[k=='expo-1',2],(k,result)
    page.evaluate('()=>{__TH.G.paused=true;stepAt86();}')
    page.set_viewport_size({'width':568,'height':320})
    page.evaluate("""()=>{
      const {R3,GL3,G}=__TH;
      window.dispatchEvent(new Event('resize'));
      const old=G.scene.zone.t,w=GL3.cv.width;
      if(w<1)throw Error('canvas disappeared');
      stepAt86();
      if (R3.W!==568||R3.H!==320||GL3.cv.width<=GL3.cv.height||G.scene.zone.t!==old||
          GL3.gl.getError()||localStorage.getItem('thm-err'))throw Error('paused rotation');
    }""")
    assert not errors,errors
    print('Lighting, flash preferences, no protection strobe, 30 Hz recovery, world / expo / lane restoration and paused rotation OK')
    browser.close()
