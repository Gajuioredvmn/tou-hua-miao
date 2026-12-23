# 真的用搖桿讓貓在巷子裡亂走（常常故意往人身上走）
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.environ.pop('TRACE',None)
from browser import *
h=H(390,844,1); h.trace(); h.ev("()=>{__TH.C3.CG.skip=true;window.__V={x:0,y:0,mag:0};__TH.Input.vector=()=>window.__V;}")
CLK="""()=>{let n=0;for(const b of document.querySelectorAll('button')){if(b.offsetParent&&/跳過/.test(b.textContent)){b.click();n++}}return n}"""
def skip():
    for _ in range(4):
        if not h.ev(CLK): break
        h.step(0.3)
MS=[int(x) for x in sys.argv[1].split(',')]; NS=[int(x) for x in sys.argv[2].split(',')]; R=int(sys.argv[3]) if len(sys.argv)>3 else 40
for m in MS:
    for n in NS:
        h.night(m,n,{}); h.step(1.5); skip(); h.clear()
        for k in range(R):
            h.ev("""(k)=>{const s=__TH.G.scene,c=s&&s.cat;if(!c)return;c.inv=3;c.box=null;const P=[s.lin,s.bo,s.patrol,s.butler,...(s.party||[]),...(s.temps?Object.values(s.temps):[])].filter(p=>p&&!p.hidden&&p.state!=='inside'&&p.x!==undefined);
              let t=null,b=1e9;for(const p of P){const d=Math.hypot(p.x-c.x,p.y-c.y);if(d<b){b=d;t=p;}}
              if(b>140&&P.length&&k%8===0){const p=P[Math.floor(Math.random()*P.length)];for(let i=0;i<20;i++){const a=Math.random()*6.28,r=36+Math.random()*20,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;if(!c.hits(s,x,y)){c.x=x;c.y=y;break;}}}
              const u=Math.random();if(u<0.55&&t){const a=Math.atan2(t.y-c.y,t.x-c.x)+(Math.random()-0.5)*0.5;window.__V={x:Math.cos(a),y:Math.sin(a),mag:Math.random()<0.4?1:0.6};}else if(u<0.75)window.__V={x:0,y:0,mag:0};else{const a=Math.random()*6.28;window.__V={x:Math.cos(a),y:Math.sin(a),mag:Math.random()<0.4?1:0.6};}}""",k)
            h.step(0.8)
            if k%6==5: skip(); h.clear()
d=h.ev('()=>window.__trace()'); print('走路',{k:v for k,v in sorted(d['walk'].items(),key=lambda x:-x[1])}); print('倒退'); [print(' ',k,v) for k,v in sorted(d['back'].items(),key=lambda x:-x[1]['max'])]; print('重疊'); [print(' ',k,v) for k,v in sorted(d['thru'].items(),key=lambda x:-x[1]['n'])]; print(h.er[:4]); h.close()
