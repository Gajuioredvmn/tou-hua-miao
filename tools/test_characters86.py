"""Draw the whole human cast in eight directions without WebGL 2 or a 3D character cache."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

game = Path(__file__).resolve().parents[1] / 'dist' / 'test.html'
url = 'http://cast.test/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'), args=['--disable-webgl'])
    p = browser.new_page()
    p.add_init_script("window.requestAnimationFrame=()=>0;localStorage.setItem('thm-mute','1')")
    p.route('**/*', lambda r: r.fulfill(path=game) if r.request.url == url else r.abort())
    p.goto(url, wait_until='domcontentloaded')
    p.wait_for_function('!!window.__TH', polling=100)
    print(p.evaluate("""()=>{
      const {C3,MANX:{PEOPLE,ManRig,drawMan,MAN_REST}}=__TH;
      C3.use3(false);
      const canvas=document.createElement('canvas'), g=canvas.getContext('2d',{willReadFrequently:true});
      canvas.width=180;canvas.height=185;
      let frames=0;
      for(const [key,S] of Object.entries(PEOPLE)) {
        if(S.hairStyle==='cap'&&!S.cap) throw Error(key+' missing cap color');
        for(let j=0;j<8;j++) {
          const rig=new ManRig(S),psi=Math.PI*j/4;
          g.resetTransform();g.clearRect(0,0,180,185);g.setTransform(2,0,0,2,90,130);
          rig.snap(MAN_REST,psi);
          rig.act(.02,{psi,moving:!!(j%2),face:'smile',gest:'idle'});
          const [J,q]=rig.solve();
          try {drawMan(g,J,q,S,{night:j>=4});}
          catch(e) {throw Error(key+' direction '+j+' '+e.message);}
          const data=g.getImageData(0,0,180,185).data;
          let visible=0;
          for(let i=3;i<data.length;i+=4)if(data[i]>128)visible++;
          if(visible<250)throw Error(key+' invisible direction '+j);
          frames++;
        }
      }
      if (!PEOPLE.d_yusuf || frames<8*79) throw Error('incomplete cast');
      return Object.keys(PEOPLE).length+' characters, '+frames+' fallback poses OK';
    }"""))
    browser.close()
