"""Chromium / Web Audio regression. Pass a built HTML file or run after python3 build.py."""
from pathlib import Path
from shutil import which
import sys
from playwright.sync_api import sync_playwright

game = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
url='http://acoustics85.test/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    page = browser.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('**/*', lambda r: r.fulfill(path=game) if r.request.url==url else r.abort())
    page.add_init_script("""const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
      localStorage.setItem('thm-music','0');""")
    page.goto(url,timeout=90000)
    page.wait_for_function('window.__TH && __TH.UI.modalOpen')
    result=page.evaluate("""async()=>{
      const {G,UI,HOME,ZN,NightScene,newRun,SFX,Soundscape:m,Prefs81:p,R3,GL3}=__TH;
      const check=(ok,why)=>{if(!ok)throw Error(why)};
      UI.closeModal();G.run=newRun();G.paused=SFX.muted=false;
      const sc=G.scene=new NightScene(1);
      ZN.zoneEnter(sc,'sewer');
      const zone=sc.zone;
      const fresh=()=>{
        const ctx=SFX.ctx=new OfflineAudioContext(2,72000,48000);
        SFX.master=ctx.createGain();SFX.master.connect(ctx.destination);
        m.bus('people');
        return ctx;
      };
      const render=async ctx=>{
        const wave=await ctx.startRendering();
        SFX.tickSpace();
        check(SFX.emitters.size===0,'cleanup');
        return wave.getChannelData(0);
      };
      const energy=(data,t=.23)=>data.subarray(0,Math.round(t*48000)).reduce((a,b)=>a+b*b,0);
      const real=fresh(),dog={x:3.5,y:3.5};
      zone.cx=1.5;zone.cy=3.5;
      SFX.at('bark',dog,.55);
      let e=[...SFX.emitters][0];
      check(e.material==='wall','sewer masonry');
      const blocked=e.filter.frequency.value;
      zone.cy=dog.y=2.5;
      SFX.place(e,true);
      check(e.material==='open' && e.filter.frequency.value>3*blocked,'clear passage');
      await render(real);
      sc.zone=null;
      const hm=sc.zone=new HOME.Home(sc,HOME.HOMES.lin);
      const c=sc.cat, door=fresh(), x=hm.floor.gate.x*12;
      c.x=x;c.y=(hm.L-.66)*12;
      const visitor={x,y:(hm.L+1)*12};
      SFX.at('bark',visitor,.55);
      e=[...SFX.emitters][0];
      check(e.material==='door','closed Lin door '+e.material);
      const closed=e.filter.frequency.value;
      hm.doorT=1;
      SFX.place(e,true);
      check(e.material==='open' && e.filter.frequency.value>closed*2,'open door with stationary actor');
      visitor.x=c.x=x-1.4*12;SFX.place(e,true);
      check(e.material==='wall' && e.filter.frequency.value<closed,'beside the door');
      await render(door);
      const scene=G.scene={kind:'day',cat:{x:3,y:6},map:{opaquePx:(x,y)=>Math.floor(x/12)===1&&Math.floor(y/12)===0}};
      const corner=fresh(),source={x:27,y:1.79*12};
      SFX.at('bark',source,.55);
      e=[...SFX.emitters][0];
      check(e.material==='wall' && e.coverage>0 && e.coverage<.5,'short diagonal intersection');
      source.x=252;source.y=6;SFX.place(e,true);
      check(e.material==='wall' && e.coverage===1,'wall past twenty tiles');
      await render(corner);
      scene.cat={x:0,y:0};scene.map={opaquePx:()=>false};
      const camera=fresh(), actor={x:0,y:24};
      m.step(scene,actor,1);
      e=[...SFX.emitters][0];
      const back=e.sole.gain.value;
      R3.on=true;GL3.V=[-1,0,0,0,0,1,0,0,0];
      SFX.place(e,false);await render(camera);
      check(back>.9 && e.sole.gain.value<.01,'heel tail follows camera '+[back,e.sole.gain.value,e.rear]);
      R3.on=false;
      // Replay identical noise through the real shoe and the settings UI. Compare the first step sample by sample.
      const random=Math.random;
      const foot=async(kind, distance=2, obstruction=null)=>{
        const ctx=fresh();
        let state=173;
        Math.random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
        if(kind) {
          p.open(()=>UI.closeModal());
          const card=UI.cardEl;
          card.querySelector('.ears84').open=true;
          const detail=card.querySelector('.ears84');
          check(detail.scrollWidth<=detail.clientWidth+1,'phone fit');
          card.querySelector('[data-walk84='+kind+']').click();
        } else {
          G.paused=false;
          scene.zone=obstruction;
          m.step(scene,{x:0,y:-distance*12},m.strength(Math.abs(distance)));
        }
        Math.random=random;
        const [e]=SFX.emitters;
        const data=await render(ctx);
        if(kind) UI.closeModal();
        scene.zone=null;
        return {data,power:energy(data),cut:e.filter.frequency.value,late:energy(data)-energy(data,.10)};
      };
      const compare=(a,b,label)=>{
        const error=a.data.subarray(0,11040).reduce((n,v,i)=>Math.max(n,Math.abs(v-b.data[i])),0);
        check(error<.00001 && a.power>0,label+' mismatch '+error);
      };
      const stats={};
      for(const mode of ['headphones','speaker']){
        m.setOutput(mode);
        const near=await foot('near'),far=await foot('far'),wall=await foot('wall'),door=await foot('door');
        check(wall.power<door.power && door.power<near.power && far.power<near.power*.45, mode+' distance and materials');
        const n=await foot(null),f=await foot(null,5.5),rear=await foot(null,-2);
        const brick=await foot(null,2,{isHome:true,vis:[[-1,0,-1.09,1,3.2,-.91]]});
        compare(near,n,'near');compare(far,f,'far');compare(wall,brick,'wall');
        check(rear.cut<n.cut && rear.late>n.late,'rear sole '+mode);
        stats[mode]=[near.power,far.power,door.power,wall.power,rear.late/n.late].map(v=>Number(v.toFixed(5)));
      }
      G.paused=false;m.setLevel('people',0);
      check((await foot(null)).power===0,'people mute');
      SFX.muted=true;m.previewSteps('near');
      check(!SFX.emitters.size,'master mute');
      return stats;
    }""")
    assert not errors,errors
    print('V85 streets, sewers, house, orientation, preview, distance and mute OK',result)
    browser.close()
