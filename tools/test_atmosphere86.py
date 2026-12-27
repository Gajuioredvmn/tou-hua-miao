"""After python3 build.py, run with Chromium + Playwright. Optional URL-free HTML path."""
import sys
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'dist'/'test.html'
url='http://atmosphere86.test/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'),args=[
        '--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':448,'height':336})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    page.add_init_script("""const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
      localStorage.setItem('thm-mute','1');""")
    page.goto(url,wait_until='domcontentloaded')
    page.wait_for_function("window.__TH && __TH.R3.fontsOk",timeout=60000)
    print(page.evaluate("""async()=>{
      const {G,R3,GL3,UI,C3,NightScene,HOME,newRun,setScene,Atmosphere86:A,Soundscape:m,SFX}=__TH;
      const check=(v,name)=>{if(!v)throw Error(name)};
      UI.closeModal();C3.sync(true);R3.setQ('ultra');G.run=newRun();
      G.run.night=2;G.run.nightIdx=2;
      const sc=new NightScene(2);setScene(sc);G.paused=false;
      sc.event='rain';sc.mode='play';sc.update(.016);sc.event='rain';
      const c=sc.cat;Object.assign(c,{x:90,y:84,t:1,moving:true,hidden:false,box:null,und:null,jump:null});
      const render=R3.render;let frame,stage;
      R3.render=function(st,F,...args){frame=F;stage=st;return render.call(this,st,F,...args)};
      sc.render3D();c.y+=5;c.t+=.1;c.moving=true;sc.render3D();
      check(frame.marks86?.length===54 && frame.rings86?.length===54,'prints and water');
      check(GL3.gl.getError()===0,'rain shader');
      const water=stage.pools82[0],b=frame.player;
      const fake={sprites:[{...b,npc:true,alpha:1}],blend:[{mesh:water.mesh,o:{puddle:[1,1,1,1]}}]};
      A.reflect(fake,{pools82:[{...water,x:(b.v[0]+b.v[16])/2,z:(b.v[2]+b.v[18])/2}]});
      check(fake.blend[1]?.o?.pane84===3,'live reflection');
      const hm=sc.zone=new HOME.Home(sc,HOME.HOMES.lin);sc.mode='zone';
      const f={decal:[],glow:[],sprites:[]},e={},s={kind:'home',blocks:[]};
      const room=hm.room(1);c.x=24;c.y=(room.z0+1)*12;
      A.register(s,{windows86:[[.3,.25,.2]]},0,room.z0,hm.W,0,0,1);
      A.frame(sc,s,f,e);
      check(f.lattice86?.length===216 && e.beams83?.length===1 && f.glow.length,'moon');
      R3.setQ('eco');const small={decal:[],glow:[],sprites:[]};
      A.frame(sc,s,small,{});check(small.glow.length===0,'eco budget');
      const ctx=SFX.ctx=new OfflineAudioContext(2,192000,48000);
      SFX.master=ctx.createGain();SFX.master.connect(ctx.destination);SFX.muted=G.paused=false;
      sc.weather81={id:'storm',strike:1,flash:1};
      m.weather(sc,.016);m.weather(sc,.016);
      check(SFX.emitters.size===2&&[...SFX.emitters].every(x=>x.space==='room86'),'single indoor storm');
      const w=await ctx.startRendering();
      check(w.getChannelData(0).some(v=>v!==0),'audible storm');
      SFX.tickSpace();check(!SFX.emitters.size,'cleanup');
      return 'V86 atmosphere OK';
    }"""))
    assert not errors,errors
    browser.close()
