"""Run with Playwright and Chromium, passing the built HTML path as needed."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
url = 'http://pads84.test/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    page = browser.new_page(viewport={'width':568,'height':320},is_mobile=True,has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda r: r.fulfill(path=game) if r.request.url == url else r.abort())
    page.add_init_script("""const nativeRAF=window.requestAnimationFrame;
        window.requestAnimationFrame=f=>f.name==='loop'?0:nativeRAF(f);
        localStorage.setItem('thm-music','0');""")
    def load():
        page.goto(url,timeout=90000)
        assert not errors, errors
        page.wait_for_function("window.__TH && __TH.UI.modalOpen",timeout=30000)
        page.evaluate("""()=>{
          __TH.UI.closeModal();
          window.check=(ok,text)=>{if(!ok)throw Error(text)};
          window.$=id=>document.getElementById(id);
        }""")
    load()
    page.evaluate("""()=>{
      const {UI,ALX,Access83,G,newRun}=__TH;
      const r=G.run=newRun();
      r.money=10000000;
      for(const id of ['tokyo','paris']) {
        ALX.tpOf(r).s[id]={st:1,n:1};
        ALX.fsS(r,id).n=1;
      }
      Access83.save({...Access83.defaults(),hand:'left'});
      UI.hud('work');
      const w=G.scene=new ALX.WorkScene(r,'b_tokyo',()=>{});
      const z=w.zone;
      for(let i=0;i<10 && !document.querySelector('#fsui:not([hidden])');i++) z.g.next(2);
      check($('fsui') && !$('fsui').hidden,'branch');
      z.near=ALX.FSH.tokyo.perch(z)[0]; UI.setAction('跳');
      window.verify=()=>{
        const a=$('btn-act'), r=a.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
        check(document.elementFromPoint(x,y)===a,'jump blocked at '+x+','+y);
        for(const b of document.querySelectorAll('#fsui .fs-tag,#fsui .fs-board,#fsui button')){
          const q=b.getBoundingClientRect();
          check(q.left>=0 && q.top>=0 && q.right<=innerWidth && q.bottom<=innerHeight,'outside '+b.className);
          check(q.right<=r.left||q.left>=r.right||q.bottom<=r.top||q.top>=r.bottom,'overlap '+b.className+JSON.stringify([r,q,__TH.Access83.prefs]));
        }
      };
    }""")
    page.evaluate("verify()")
    page.touchscreen.tap(55,269)
    page.evaluate("""()=>{
      const {G}=__TH;
      check(G.scene.zone.hp && !G.scene.zone.pick && G.run.money===10000000,'tap jumps, no purchase');
      __TH.UI.setAction('下來');
    }""")
    for width,height in [(320,568),(390,844),(568,320),(844,390)]:
        page.set_viewport_size(dict(width=width,height=height))
        for hand in ['left','right']:
            page.evaluate("""hand=>{
              const a=__TH.Access83,m=a.measure();
              for (const x of [0,.3,.5,.8,1]) for(const y of [0,.1,.35,.6,1]){
                const prefs=a.defaults();prefs.hand=hand;prefs[m.orientation].act=[x,y];
                a.save(prefs); verify();
              }
            }""",hand)
            if len(sys.argv)>2:
                page.screenshot(path=Path(sys.argv[2])/f'branch-{width}-{hand}.png')
    page.evaluate("""()=>{
      const {UI,Access83:a}=__TH;
      UI.hud('day');UI.setAction('叼');UI.setSkills([{id:'foo',label:'包花束',n:2}]);
      $('sheet').hidden=false;
      check(getComputedStyle($('btn-act')).visibility==='hidden' && getComputedStyle($('btn-sk1')).visibility==='hidden','sheet blocks gameplay');
      $('sheet').hidden=true;
    }""")
    page.evaluate("""()=>{
      const a=__TH.Access83,m=a.measure(), prefs=a.prefs;
      const pos=a.layout(m,prefs).act;
      const x=$('btn-act').getBoundingClientRect().right;
      check(Math.abs(m.left+m.w-pos.x-x)<1 && getComputedStyle($('btn-act')).visibility==='visible','restore custom controls');
    }""")
    page.set_viewport_size(dict(width=320,height=568))
    page.evaluate('()=>__TH.Prefs81.open(()=>__TH.UI.closeModal())')
    page.locator('.ears84 summary').tap()
    page.locator('[data-ear=balance]').fill('25')
    page.locator('[data-ear=height]').fill('115')
    page.locator('[data-walk84=front]').tap()
    page.evaluate("""()=>{
      window.lastPreview=()=>[...__TH.SFX.emitters].find(e=>e.preview);
      const e=lastPreview();
      check(e.pan.positionZ.value < -3 && e.balance===.25,'front and balance');
      e.source.start84 -= .9; __TH.SFX.place(e,true);
      check(Math.abs(e.pan.positionZ.value)<1.2,'approach');
      window.front=e.shade.gain.value;
    }""")
    page.locator('[data-walk84=rear]').tap()
    page.evaluate("""()=>{
      const e=lastPreview();
      check(e.pan.positionZ.value>0 && e.shade.gain.value<window.front,'behind');
    }""")
    page.locator('[data-output=speaker]').tap()
    assert page.locator('[data-ear=balance]').input_value()=='0'
    page.locator('[data-ear=width]').fill('80')
    page.locator('[data-walk84=up]').tap()
    page.evaluate("""()=>{
      const e=lastPreview();
      check(e.speaker && e.material==='ceiling' && e.pan.pan,'speaker');
      window.up=e.filter.frequency.value;
    }""")
    page.locator('[data-walk84=down]').tap()
    page.evaluate("""()=>{
      const e=lastPreview();
      check(e.material==='floor' && e.filter.frequency.value < window.up,'down');
      check(document.querySelector('.ears84').scrollWidth<=document.querySelector('.ears84').clientWidth+1,'fit on phone');
    }""")
    if len(sys.argv)>2:
        page.locator('.ears84').screenshot(path=Path(sys.argv[2])/'ears84.png')
    load()
    page.evaluate("""()=>{
      const a=__TH.Soundscape;
      check(a.ears.headphones.balance===.25 && a.ears.headphones.height===1.15 && a.ears.speaker.width===.8,'persistence');
      __TH.Prefs81.open(()=>__TH.UI.closeModal());
    }""")
    page.locator('.ears84 summary').tap()
    page.locator('[data-ear-reset]').tap()
    assert page.locator('[data-ear=width]').input_value()=='65'
    page.locator('[data-output=headphones]').tap()
    assert page.locator('[data-ear=balance]').input_value()=='25'
    page.locator('[data-ear-reset]').tap()
    load()
    print(page.evaluate("""async()=>{
      const {G,HOME,SFX,Soundscape:m}=__TH;
      G.paused=SFX.muted=false;
      const fresh=()=>{
        const ctx=SFX.ctx=new OfflineAudioContext(2,24000,48000);
        SFX.master=ctx.createGain(); SFX.master.connect(ctx.destination);
        return ctx;
      };
      const render=async ctx=>{
        const data=(await ctx.startRendering()).getChannelData(0);
        SFX.tickSpace();
        check(data.reduce((a,b)=>a+b*b,0)>0,'audible');
      };
      const D=HOME.HOMES.mansion, c={x:36,y:25.6*12};
      const z={isHome:true,kind:'night',mode:'play',D,cat:c,floors:D.floors.map((f,i)=>({...f,i})),
        fl:HOME.Home.prototype.fl,room:HOME.Home.prototype.room,get floor(){return this.fl(c.y/12)}};
      const sc=G.scene={kind:'night',mode:'zone',zone:z,cat:c};
      const measure=async i=>{
        const ctx=fresh(), n={x:c.x+9,y:(D.floors[i].z0+4)*12,moving:true};
        z.folk=[n];
        m.update(sc,.04);n.x-=9;m.update(sc,.04);
        const [e]=SFX.emitters;
        check(SFX.emitters.size===1 && e.channel==='people','one muffled step');
        check(e.material===(i===0?'ceiling':'floor') && Math.abs(e.pan.positionZ.value)<.001,'projected floors');
        check(e.pan.positionY.value*(1-i)>2,'vertical');
        await render(ctx);
        return e.filter.frequency.value;
      };
      const up=await measure(0),down=await measure(2);
      check(up>down,'height cue');
      for(const link of D.stairs){
        const stair=fresh(),[[x,y],[tx,ty]]=link.at;
        c.x=x*12;c.y=y*12;
        const n={x:tx*12-9,y:ty*12,moving:true};
        z.folk=[n];
        m.update(sc,.04);n.x+=9;m.update(sc,.04);
        const [e]=SFX.emitters;
        check(e?.material==='stairs' && e.filter.frequency.value>up,'stairs '+link.id);
        await render(stair);
      }
      const taps=[], original=m.catStep;
      m.catStep=function(...args){taps.push(args[0]);original.apply(this,args)};
      const mat=fresh();
      z.D=HOME.HOMES.bo;
      z.floors=[{i:0,z0:0,z1:z.D.L}];
      c.x=c.y=12; c.moving=true;
      m.walk(z);c.x+=7;m.walk(z);
      await render(mat);
      sc.zone=null;sc.mode='play';
      for (const tile of ['"','.','rain','gravel','roof','wood']){
        const ctx=fresh();
        sc.kind=tile==='wood'?'day':'night';
        sc.people=[];sc.run={store:{decor:1}};
        sc.map={at:()=>tile};sc.topAt=()=>({kind:'roof'});
        sc.event=tile==='rain'?'rain':null;
        sc.gravel=tile==='gravel'?[0,0,100,100]:null;
        sc.cat={x:5,y:5,moving:true,top:tile==='roof'};
        m.walk(sc);sc.cat.x+=7;m.walk(sc);m.paw();
        check(SFX.emitters.size===1,'no duplicate paw');
        await render(ctx);
      }
      check(taps.join(',')==='mat,grass,tile,wet,gravel,roof,wood',taps);
      const movement=async velocity=>{
        const ctx=fresh(), n={x:sc.cat.x,y:sc.cat.y-24-velocity,moving:true};
        m.nearby(sc,n,.05);n.y+=velocity;m.nearby(sc,n,.05);
        m.step(sc,n,.5);
        const [e]=SFX.emitters;
        await render(ctx);
        return e.gain.gain.value;
      };
      const closer=await movement(1),away=await movement(-1);
      check(closer>away,'approach highlights footsteps');
      SFX.muted=true;m.previewSteps('up');check(!SFX.emitters.size,'muted');
      return {up,down,taps,closer,away};
    }"""))
    assert not errors,errors
    browser.close()
print('V84 分店、按鍵避讓與方位音效測試通過')
