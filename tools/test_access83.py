"""Playwright tests for touch controls, spatial effects and persistent calibration."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
url = 'http://pads.test/'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    p = b.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.route('**/*', lambda r: r.fulfill(path=game) if r.request.url == url else r.abort())
    p.add_init_script("""const nativeRAF=window.requestAnimationFrame;
        window.requestAnimationFrame=f=>f.name==='loop'?0:nativeRAF(f);
        localStorage.setItem('thm-music','0');""")
    def start():
        p.goto(url,timeout=90000)
        assert not errors, errors
        p.wait_for_function("window.__TH && __TH.UI.modalOpen",timeout=30000)
        p.evaluate("""()=>{
          const {G,UI,newRun,Prefs81}=__TH;
          UI.closeModal(); G.run=newRun();
          G.scene={kind:'night',mode:'play',cat:{x:0,y:0},onAction:()=>window.actions++,onSkill:id=>{window.skill=id}};
          window.actions=0;
          UI.hud('night'); UI.setAction('叼'); UI.setWait(true,false);
          UI.setSkills(['紙箱','橘貓','魚乾'].map((label,i)=>({label,id:String(i),n:9})));
          document.querySelector('#safe').insertAdjacentHTML('beforeend','<button id="btn-moon" class="up"><i></i><span>月下花開</span></button>');
          window.settings=()=>Prefs81.open(()=>UI.closeModal());
          window.fitPads=selector=>{
            const groups=[...document.querySelectorAll(selector)].map(b=>b.getBoundingClientRect());
            for (const [i,r] of groups.entries()) {
              if (r.left<0 || r.right>innerWidth+.1 || r.bottom>innerHeight || r.top<0 || r.width<40 || r.height<40)
                throw Error('outside usable area '+JSON.stringify(r));
              for(const q of groups.slice(i+1)) if (q.right>r.left && q.left<r.right && q.bottom>r.top && q.top<r.bottom)
                throw Error('overlap '+JSON.stringify([q,r]));
            }
            if(!groups.length) throw Error('missing buttons');
          };
        }""")
    def tap(s):
        p.locator(s).tap(timeout=10000)
    def shot(name):
        if len(sys.argv)>2:
            p.screenshot(path=Path(sys.argv[2]) / ('v83-'+name+'.png'))
    def fit():
        p.evaluate("""()=>fitPads('#btn-act,#btn-wait,.sk.pad,#btn-moon')""")
    def drag(selector,dx,dy):
        r=p.locator(selector).bounding_box()
        x,y=r['x']+r['width']/2,r['y']+r['height']/2
        touch = p.context.new_cdp_session(p)
        def send(event, progress):
            point = dict(x=x+dx*progress,y=y+dy*progress)
            touch.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=[] if event=='touchEnd' else [point]))
        send('touchStart', 0)
        for i in range(1, 11):
            send('touchMove',i/10)
        send('touchEnd', 1)
        touch.detach()
        # 拖完立刻按儲存，驗證即使瀏覽器略過合成 click 也能操作。
    def pos():
        return p.locator('#btn-act').bounding_box()
    start()
    fit()
    assert pos()['x']>210
    tap('#btn-act'); tap('#btn-sk1')
    assert p.evaluate("actions===1 && skill==='0'")
    p.evaluate('settings()')
    tap('[data-hand=left]')
    assert pos()['x']<24
    tap('[data-pads=edit]')
    p.evaluate("fitPads('[data-pad83]')")
    shot('layout')
    drag('[data-pad83=act]',185,-128)
    p.evaluate("fitPads('[data-pad83]')")
    shot('moved')
    tap('.btns .primary')
    p.locator('.padEditor83').wait_for(state='hidden',timeout=2800)
    saved=pos()
    assert saved['x']>155 and saved['y']<400, saved
    fit()
    tap('[data-pads=edit]');tap('.btns [data-i="0"]');tap('.btns [data-i="1"]')
    assert pos()==saved, 'cancel'
    p.set_viewport_size({'width':568,'height':320})
    p.wait_for_function('document.querySelector("#btn-act").getBoundingClientRect().x < 35')
    fit()
    tap('[data-pads=edit]')
    p.evaluate("fitPads('[data-pad83]')")
    shot('landscape')
    p.locator('[data-pad83=skills]').press('Shift+ArrowRight')
    tap('.btns .primary')
    fit()
    p.set_viewport_size({'width':320,'height':568})
    p.wait_for_function('document.querySelector("#btn-act").getBoundingClientRect().x>155')
    assert pos()==saved, 'rotation'
    tap('.btns .primary')
    tap('#btn-act')
    assert p.evaluate('actions===2')
    p.evaluate('''()=>{
      __TH.UI.say('美玲','花喵，回家時記得帶一朵小花。');
      fitPads('#dialog,#btn-act,#btn-wait,.sk.pad,#btn-moon');
    }''')
    shot('playing')
    assert not errors,errors
    p.evaluate('settings()')
    tap('.cal83 summary')
    tap('[data-cal-test="0"]')
    assert p.evaluate('[...__TH.SFX.emitters][0].pan.positionX.value')==-2
    tap('[data-cal=swap]');tap('[data-cal=reverse]')
    tap('[data-cal-test="0"]')
    assert p.evaluate('[...__TH.SFX.emitters][0].pan.positionX.value')==2
    tap('[data-cal-test="1"]')
    assert p.evaluate('[...__TH.SFX.emitters][0].pan.positionZ.value')==2
    shot('calibration')
    tap('[data-output=speaker]')
    assert not p.locator('.cal83').is_visible()
    tap('[data-preview="左前方"]')
    assert p.evaluate('[...__TH.SFX.emitters][0].pan.pan.value')<0
    tap('[data-pulse]')
    start()
    assert p.evaluate('__TH.Soundscape.options')==dict(swap=True,reverse=True,heartbeat=False)
    assert p.evaluate('__TH.Soundscape.output')=='speaker'
    assert pos()==saved, 'persistence'
    p.evaluate('settings()')
    tap('[data-pads=reset]')
    assert pos()['x']>210
    fit()
    tap('[data-output=headphones]')
    if not p.locator('.cal83').evaluate('el=>el.open'):
        tap('.cal83 summary')
    tap('[data-cal=reset]'); tap('[data-pulse]')
    assert p.evaluate('__TH.Soundscape.options')==dict(swap=False,reverse=False,heartbeat=True)
    tap('.btns .primary')
    info=p.evaluate("""async()=>{
      const {SFX,Soundscape:mix,G}=__TH, sc=G.scene;
      const check=(v,label)=>{if(!v)throw Error(label)};
      const fresh=()=>{
        SFX.tickSpace();
        const ctx=SFX.ctx=new OfflineAudioContext(2,24000,48000);
        SFX.master=ctx.createGain(); SFX.master.connect(ctx.destination);
        ctx.createPanner=undefined;
        return ctx;
      };
      const measure=async ctx=>{
        const data=(await ctx.startRendering()).getChannelData(0);
        SFX.tickSpace();
        return (start=0,duration=500)=>data.subarray(start*48,(start+duration)*48).reduce((a,v)=>a+v*v,0);
      };
      const impulse=async(cat={},zone=null)=>{
        const ctx=fresh(),src=ctx.createBufferSource();
        src.buffer=ctx.createBuffer(1,32,48000);src.buffer.getChannelData(0)[0]=1;
        sc.cat={x:0,y:0,...cat}; sc.zone=zone; sc.onRoof=()=>!!cat.top;
        SFX.at(()=>SFX.route(src,.02),{x:-48,y:0});src.start();
        const [e]=SFX.emitters;
        const energy=await measure(ctx);
        return {energy,cut:e.filter.frequency.value,space:e.space};
      };
      const alley=await impulse(),box=await impulse({box:{t:1}}),
        truck=await impulse({und:{k:'truck'}}),roof=await impulse({top:true,h:2});
      for(const [id,sound,delay] of [['alley',alley,48],['box',box,7],['truck',truck,14],['roof',roof,76]]) {
        check(sound.space===id && sound.energy(delay,3)>1e-8 && sound.energy(delay-3,2)<1e-9,id+' echo');
      }
      check(box.cut<alley.cut && truck.cut<box.cut,'box and truck filters');
      const one=await impulse({}, {isHome:true,vis:[[-1.2,0,-.4,-1,3.2,.4]]});
      const two=await impulse({}, {isHome:true,vis:[[-1.2,0,-.4,-1,3.2,.4],[-2.2,0,-.4,-2,3.2,.4]]});
      check(two.cut<one.cut && two.energy()<one.energy() && two.energy()>0,'additional wall losses');
      sc.zone=null;
      const dynamic=fresh();SFX.at('light',{x:12,y:12});
      const [e]=SFX.emitters;
      sc.cat.box={}; SFX.place(e,false);check(e.space==='box','move inside box');
      sc.cat.box=null;SFX.place(e,false);check(e.space==='alley','leave box');
      await measure(dynamic);
      let ctx=fresh();sc.viewers=[{susp:.7}];mix.update(sc,.02);
      const beat=await measure(ctx);
      check(beat(0,90)>0 && beat(105,100)>0,'two heartbeat transients');
      ctx=fresh();mix.setLevel('people',0);mix.beat({},.9,.05);
      check((await measure(ctx))()===0,'people mute silences heartbeat');
      mix.setLevel('people',1);
      const original=SFX.tone;
      const beats=(risk,disabled=false)=>{
        let count=0;
        SFX.tone=(freq,d,o)=>{if(!o.delay && freq===79)count++};
        sc.viewers[0].susp=risk;
        mix.pulses.delete(sc);
        mix.configure({heartbeat:!disabled});
        for(let i=0;i<200;i++)mix.update(sc,.02);
        SFX.tone=original; return count;
      };
      const slow=beats(.13),fast=beats(.94);
      check(fast>slow*1.5 && beats(.82,true)===0 && beats(.05)===0,'pulse follows danger only');
      ctx=fresh();
      const oldRustle=mix.rustle,seen=[];
      mix.rustle=function(...args){seen.push(args[0]);oldRustle.apply(this,args)};
      sc.viewers=[];sc.lin={x:25,y:0,moving:true};
      mix.update(sc,.04);sc.lin.x-=9;mix.update(sc,.04);
      mix.rustle=oldRustle;
      check(seen.includes(670) && seen.includes(1730) && seen.includes(3570),'close sleeves and keys');
      check((await measure(ctx))(175,80)>0,'audible second layer');
      return {slow,fast,one:one.cut,two:two.cut};
    }""")
    print(info)
    assert not errors, errors
    b.close()
print('V83 手機按鍵配置、方向試聽與音效測試通過')
