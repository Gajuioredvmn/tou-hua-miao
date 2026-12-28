"""Accelerated 30 minutes of walking, autosaves and interruptions on a constrained mobile profile."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import os

site='http://pressure.test/'
root=Path(__file__).resolve().parents[1]
rounds=int(os.getenv('THM_ROUNDS87','15'))
with sync_playwright() as pw:
    b=(pw.webkit.launch(executable_path=os.getenv('THM_WEBKIT_PATH')) if os.getenv('THM_WEBKIT')
       else pw.chromium.launch(executable_path=which('chromium'),args=[
        '--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']))
    p=b.new_page(viewport={'width':320,'height':568},has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack[:300]))
    p.route('**/*',lambda r:r.fulfill(path=root/'dist/test.html') if r.request.url==site else r.abort())
    p.add_init_script("""const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=f=>f.name==='loop'?(window.step87=f,0):raf(f);
      Object.defineProperties(navigator,{hardwareConcurrency:{value:2},deviceMemory:{value:2}});
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(k,...opts){return k==='webgl2'?null:get.call(this,k,...opts);};
      let seed=1287;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      localStorage.setItem('thm-mute','1');localStorage.setItem('thm-music','0');""")
    p.goto(site,wait_until='domcontentloaded',timeout=60000)
    p.wait_for_function('window.__TH&&__TH.R3.fontsOk',timeout=60000)
    p.evaluate("""()=>{
      const {R3,GL3,G,UI,Air84,Input,C3,NightScene,Journey82:J,Neighborhood85:N,
             Archive85:A,Vault81:V,newRun,setScene,Motion86,Ambient85,Life86,loadSave}=__TH;
      const ok=(v,msg)=>{if(!v)throw Error(msg);};
      ok(R3.on&&!GL3.gl2&&R3.device83.level===2,'low-memory WebGL1 profile');
      UI.closeModal();UI.fade=f=>f();C3.sync(true);R3.setQ('auto');
      const gl=GL3.gl;
      const counts={Buffer:0,Texture:0,Framebuffer:0,Renderbuffer:0};
      for(const key in counts)for(const action of ['create','delete']){
        const fn=action+key,old=gl[fn];
        gl[fn]=function(...args){
          const out=old.apply(this,args);
          if(action==='create'?out:args[0])counts[key]+=action==='create'?1:-1;
          return out;
        };
      }
      function frame(s){
        s.render3D();
        const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,p=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);
        let total=0,min=255,max=0;
        for(let i=0;i<p.length;i+=4){
          const val=(p[i]+2*p[i+1]+p[i+2])/4;
          min=Math.min(min,val);max=Math.max(max,val);total+=val;
        }
        const avg=total/(w*h);
        ok(avg>15&&avg<240&&max-min>35&&GL3.target.every(Number.isFinite),'blank or invalid camera '+avg);
        ok(!gl.getError()&&GL3.ok&&!localStorage.getItem('thm-err'),'GL error or unhandled exception');
      }
      window.cycle87=async round=>{
        const run=G.run=newRun();
        Object.assign(run,{month:2,night:1,nightIdx:5,nightEvents:{'2-1':null},money:17428+round});
        const s=new NightScene(1,['clear','rain','outage'][round%3]);setScene(s);s.update(.016);
        for(let i=0;i<3;i++){
          const place=N.places[i];
          Object.assign(s.cat,{x:place.gate[0]*12,y:place.gate[1]*12,home:false,hidden:false});
          N.enter(s,i);
          for(const garden of [false,true]){
            if(garden){s.zone.folk85.met=N.turn(s);N.enter(s,i,true);}
            const z=s.zone;
            for(let j=0;j<600;j++){
              const dt=1/30;
              if(j%75===0){Input.keys.clear();Input.keys.add(j%150?'arrowdown':'arrowup');}
              s.update(dt);Motion86.tick(s,dt);Life86.tick(s,dt);N.tick(s,dt);Ambient85.tick(s,dt);J.tick(s,dt);
              ok(s.zone===z&&Number.isFinite(z.cx+z.cy)&&!z.catSolid(z.cx,z.cy),'lost position');
            }
            Input.release();
            ok(loadSave().mid82.lane87.id===z.id&&loadSave().mid82.lane87.t>=11,'no autosave');
            if(i===round%3){
              Air84.battery({charging:!garden,level:.1});
              R3.tune83(2);R3.skipSample82=false;R3.dt=1/30;R3.autoQ();
              ok(R3.qLow===(garden?3:2),'low battery guard');
              frame(s);
              const t=z.t;window.dispatchEvent(new Event('blur'));
              ok(G.paused&&UI.modalOpen&&z.t===t,'interruption');
              UI.closeModal();
            }
          }
          N.leave(s.zone);s.pathWait81=0;
        }
        await A.pending;
        const raw=localStorage.getItem('thm-save-v1'),saved=V.parse(raw,true);
        ok(saved.run.money===17428+round&&saved.mid82.time===s.time&&A.items.last===raw,'incorrect checkpoint');
        ok(!V.rescue84&&V.history().length<=3&&document.querySelectorAll('.save84').length===1,'leaked saves');
        return {...counts,stages:Object.keys(R3.stages).length};
      };
    }""")
    samples=[p.evaluate('i=>cycle87(i)',i) for i in range(rounds)]
    if rounds>=12:
        # Every group of three visits the same six zones, with the same weather and budget.
        for field in samples[-1]:
            span=[max(r[field] for r in samples[i:i+3]) for i in range(3,rounds-2,3)]
            assert span[-1]<=span[0]+5,(field,span)
    assert not errors,errors
    print(rounds*2,'simulated minutes,',rounds*3600,'ticks,',rounds*6,'zone visits,',rounds*2,'WebGL1 samples, resource counts',samples[-1])
    b.close()
