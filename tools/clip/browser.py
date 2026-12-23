# 逐格測試：假的時鐘，平常只算不畫，要看的那一格才真的畫
from playwright.sync_api import sync_playwright
from PIL import Image
import io, time, os, json, base64
INIT = """(()=>{ let now=1000; const q=[]; window.__clk={now:()=>now,add:d=>{now+=d}}; performance.now=()=>now; window.requestAnimationFrame=f=>{q.push(f);return q.length}; window.cancelAnimationFrame=()=>{};
 const rST=window.setTimeout.bind(window),rCT=window.clearTimeout.bind(window); let TM=[],tid=1e6; window.setTimeout=(f,ms,...a)=>{ if(!window.__ft||typeof f!=='function')return rST(f,ms,...a); const id=++tid; TM.push({id,t:now+(ms||0),f,a}); return id; }; window.clearTimeout=id=>{ if(id>1e6)TM=TM.filter(x=>x.id!==id); else rCT(id); };
 window.__step=(n,dt,draw)=>{ const T=window.__TH; for(let i=0;i<n;i++){ now+=dt*1000; if(TM.length){ const due=TM.filter(x=>x.t<=now).sort((p,q)=>p.t-q.t); if(due.length){ TM=TM.filter(x=>x.t>now); for(const x of due){ try{ x.f(...x.a); }catch(e){ console.error('timer '+e.message); } } } } const last=i===n-1&&draw; if(T&&T.C3)T.C3.CG.skip=T.C3.CGW.skip=!last; if(T&&T.R3){ if(!T.R3.__r)T.R3.__r=T.R3.render; T.R3.render=last?T.R3.__r:()=>{}; } const c=q.splice(0); for(const f of c)f(now); } }; })()"""
NIGHT = """([m,n,up]) => { const T=window.__TH; T.UI.closeModal(); const r=T.newRun(); r.month=m; r.night=n; r.cans=200; r.money=60000; r.rival={friend:true}; Object.assign(r.upg,up||{});
 T.G.run=r; const J=T.JH.jhOf(r); for(const j of T.JH.JH){J.met[j.id]=1;J.solved[j.id]=1;} document.getElementById('modal').hidden=true; T.UI.modalOpen=false; T.G.paused=false; T.Flow.startNight(n);}"""
DAY = """([m,n,stock])=>{const T=window.__TH;let r=T.G.run;if(!r){r=T.newRun();T.G.run=r;}r.month=m;r.lastNight={total:0,oRes:[],deposited:[],stock:[],heat:{changes:[],newMaster:[]}};r.stock=(stock||['rose','babys','hydrangea','sunflower']).map(t=>({t,fresh:1,owner:'public'}));T.UI.closeModal();document.getElementById('modal').hidden=true;T.UI.modalOpen=false;T.G.paused=false;T.setScene(new T.DayScene(n));}"""
HERE=os.path.dirname(os.path.abspath(__file__)); TRACEJS=open(os.path.join(HERE,'trace.js'),encoding='utf-8').read()
class H:
    def __init__(s, w=412, h=800, dpr=2, q='high', url=None, store=None):
        s.pw=sync_playwright().start(); s.b=s.pw.chromium.launch(args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        s.pg=s.b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True,is_mobile=True).new_page(); s.er=[]
        s.pg.on('pageerror',lambda e:s.er.append(str(e)[:400])); s.pg.on('console',lambda m:s.er.append(m.text[:400]) if m.type=='error' and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
        s.pg.add_init_script(INIT); s.pg.add_init_script("localStorage.setItem('thm-q',%r)"%q)
        url=url or 'file://'+os.path.join(HERE,'../../dist/test.html'); s.pg.goto(url); s.pg.wait_for_function("()=>window.__TH&&window.__TH.G&&window.__TH.G.scene",timeout=60000); s.pg.wait_for_timeout(300); s.ev('()=>{window.__ft=true}'); s.ev("()=>{try{__TH.C3.sync(!%d)}catch(e){}}"%int(os.environ.get('ASYNC','0')))
        if os.environ.get('TRACE'): s.trace()
    def trace(s): s.ev(TRACEJS)
    def ev(s, js, a=None): return s.pg.evaluate(js, a)
    def clear(s): s.ev("()=>{const T=window.__TH;for(let i=0;i<4&&T.UI.modalOpen;i++)T.UI.closeModal();T.G.paused=false;document.getElementById('modal').hidden=true;}")
    def step(s, sec, dt=1/30, draw=False): s.ev("([n,d,w])=>window.__step(n,d,w)",[max(1,round(sec/dt)),dt,draw])
    def shot(s, path=None, dt=1/30, crop=None):
        s.step(dt,dt,True); im=Image.open(io.BytesIO(s.pg.screenshot(type='jpeg',quality=92,timeout=120000))).convert('RGB')
        if crop: im=im.crop(crop)
        if path: im.save(path)
        return im
    def night(s, m=2, n=2, up=None): s.ev(NIGHT,[m,n,up or {}]); s.step(0.5)
    def day(s, m=1, n=1, stock=None): s.ev(DAY,[m,n,stock]); s.step(0.5)
    def close(s):
        if os.environ.get('TRACE'):
            try: open(os.environ['TRACE'],'a').write(json.dumps(s.ev('()=>window.__trace&&window.__trace()'),ensure_ascii=False)+chr(10))
            except Exception as e: print('trace',e)
        s.b.close(); s.pw.stop()
def sheet(ims, cols, path, w=None):
    if w: ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]
    W=ims[0].width; H=ims[0].height; R=(len(ims)+cols-1)//cols; o=Image.new('RGB',(W*cols,H*R))
    for k,i in enumerate(ims): o.paste(i,((k%cols)*W,(k//cols)*H))
    o.save(path,quality=90)
