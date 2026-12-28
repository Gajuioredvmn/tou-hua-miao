"""Render the actual 3D zone path, including the HUD and real framebuffer."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import sys

root = Path(__file__).resolve().parents[1]
game = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root/'dist'/'test.html'
url = 'http://lane-frame.test/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=[
        '--enable-unsafe-swiftshader', '--use-angle=swiftshader',
        '--ignore-gpu-blocklist', '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': 320, 'height': 534}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.route('**/*',lambda r:r.fulfill(path=game) if r.request.url==url else r.abort())
    page.add_init_script("""const raf=window.requestAnimationFrame;
        window.requestAnimationFrame=f=>f.name==='loop'?0:raf(f);
        localStorage.setItem('thm-mute','1');""")
    page.goto(url,wait_until='domcontentloaded')
    page.wait_for_function('window.__TH && __TH.R3.fontsOk',timeout=60000)
    print(page.evaluate("""()=>{
      const {R3,GL3,G,C3,UI,Input,NightScene,newRun,setScene,Neighborhood85:N,
             Secrets82:S,Progress86:P}=__TH;
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      check(R3.on,'requires WebGL');
      UI.closeModal();UI.fade=fn=>fn();C3.sync(true);
      const gl=GL3.gl, render=R3.render, overlay=R3.ovBegin, blank=R3.blank;
      let calls,player,frames=0,largest=0,center=0,casts=0,qualityJump=0;
      const cast=GL3.depthPass82;
      GL3.depthPass82=function(...args){casts++;return cast.apply(this,args)};
      R3.render=function(st,f,...args){
        calls.push('scene');player=f.player;
        return render.call(this,st,f,...args);
      };
      R3.ovBegin=function(){calls.push('hud');return overlay.call(this)};
      R3.blank=function(){calls.push('blank');return blank.call(this)};
      function sample(sc){
        calls=[];player=null;
        sc.render3D();
        const z=sc.zone.id+' frame '+frames+' '+R3.qMode;
        check(!gl.isContextLost(),z+' draw interrupted');
        check(gl.drawingBufferWidth>0&&gl.drawingBufferHeight>0,z+" drawing buffer");
        if(GL3.software86&&C3.CGW.ms)check(C3.CGW.ms.n===0,z+' unexpected actor samples');
        check(calls.join(',')==='scene,hud',z+' draw order '+calls);
        check(player&&(player.alpha??1)===1,z+' protection pulsing '+player?.alpha);
        const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,pixels=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        check(gl.getError()===gl.NO_ERROR,z+' GL error');
        let light=0;
        for(let i=0;i<pixels.length;i+=4) light+=pixels[i]+pixels[i+1]+pixels[i+2];
        const mean=light/(w*h*3);
        check(mean>35&&mean<215,z+' blank or washed out '+mean);
        // 取畫面中央的路面，避免上下留白稀釋了光影差異。
        let middle=0,count=0;
        for(let y=Math.floor(h/3);y<h*.75;y++)for(let x=Math.floor(w/8);x<w*.875;x++){
          const k=(y*w+x)*4;
          middle+=.299*pixels[k]+.587*pixels[k+1]+.114*pixels[k+2];count++;
        }
        center=middle/count;
        frames++;
        return mean;
      }
      for(let i=0;i<3;i++){
        R3.setQ(['high','eco','auto'][i]);
        if(i===1)P.start(1);
        else{
          G.explore86=false;G.run=newRun();G.run.night=G.run.nightIdx=1;
          setScene(new NightScene(1),'none',true);
        }
        const sc=G.scene;sc.update(.016);sc.mode='play';
        const [x,y]=N.places[i].gate;
        Object.assign(sc.cat,{x:x*12,y:y*12,home:false,hidden:false,inv:i===1?60:1.2});
        sc.findTarget();sc.onAction();
        check(sc.zone?.id==='lane85'+i,'entry '+i);
        let prev;
        for(let j=0;j<5;j++){
          sc.update(.04);
          const value=sample(sc);
          if(j)largest=Math.max(largest,Math.abs(value-prev));
          prev=value;
        }
        if(i===2){
          R3.tune83(1);sample(sc);
          const lit=center,before=casts;
          R3.tune83(2);sample(sc);
          qualityJump=Math.abs(center-lit);
          check(qualityJump<7,'light jump on quality change '+qualityJump);
          check(GL3.shOn&&GL3.shF.n<=512&&casts===before+1,'missing fixed map');
          sample(sc);
          check(casts===before+1,'static shadows redrawn');
        }
        const start=sc.zone.cy,vector=Input.vector;
        Input.vector=()=>({x:0,y:-1,mag:1});sc.update(.04);Input.vector=vector;
        check(sc.zone.cy<start,'movement');
        sample(sc);
        sc.zone.folk85.met=sc.zone.turn85;sc.zone.place(4.5,1.65);sc.update(.02);sc.onAction();
        check(sc.zone?.id==='grove85'+i,'garden '+i);
        const oldStage=GL3.shF?.fixedStage;
        sc.update(.04);sample(sc);
        if(oldStage)check(GL3.shF?.fixedStage&&GL3.shF.fixedStage!==oldStage,'stale alley shadows');
        N.leave(sc.zone);
        check(!sc.zone&&sc.mode==='play','return');
        if(i===2){S.enter(sc,'shrine');sc.update(.02);sample(sc);}
      }
      check(largest<8,'stationary brightness jump '+largest);
      check(!localStorage.getItem('thm-err'),'runtime error');
      return [frames+' complete frames, 3 lanes, 3 gardens, shrine, no extra clears or pulses',largest,qualityJump,{software:GL3.software86}];
    }"""),flush=True)
    assert not errors, errors
    browser.close()
