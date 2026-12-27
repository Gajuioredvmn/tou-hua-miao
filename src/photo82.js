// 照相時停住模擬，只轉動相機。每張照片直接從遊戲畫布讀取，不包含操作介面。
const Photo82 = {
  yaw:0, pitch:.49, distance:1,
  allowed(sc) {
    return ['day','night'].includes(sc.kind) && sc.mode==='play' && !sc.zone && !sc.cat?.und && !sc.raid && !Film.k;
  },
  camera() {
    const g=GL3,c=G.scene.cat;
    const t=[c.x/TS,(c.h||0)+.38+(c.hop||0)/TS,c.y/TS],a=this.yaw,p=this.pitch;
    const d=this.distance*(G.scene.kind==='day'?5.8:4.95)/Math.max(.64,Math.min(1,g.aspect));
    const eye=[t[0]+Math.sin(a)*Math.cos(p)*d,t[1]+Math.sin(p)*d,t[2]+Math.cos(a)*Math.cos(p)*d];
    g.camPos=eye; g.target=t; g.dist=d; g.pitch=R3.pitch=p;
    g.V=M4.lookAt(eye,t,[0,1,0]);
    g.P=M4.persp(g.fov,g.aspect,Math.max(.15,d*.14),d*3+40);
    g.VP=M4.mul(g.P,g.V);
  },
  open(back) {
    const sc=G.scene;
    if (!this.allowed(sc)) return back();
    this.yaw=0; this.pitch=.49; this.distance=1;
    GL3.photo82=R3.on;
    const root=document.getElementById('app');
    const close=()=>{
      GL3.photo82=false; this.yaw=0;
      root.classList.remove('photo82','clean82','noOverlay82');
      UI.modalEl.classList.remove('studio82');
      R3.cam.ready=false; sc.snapCam=true; back();
    };
    UI.modal(`<div class="frame82" tabindex="0" role="group" aria-label="拖曳畫面轉動相機">
      <p>${R3.on?'拖曳取景　·　雙指縮放':'拍攝目前畫面'}</p></div>
      <div class="row82">${R3.on?'<button data-camera="home">重設</button><label>距離<input type="range" min="52" max="150" value="100" aria-label="拍攝距離"></label>':''}<button data-camera="hide">隱藏介面</button></div>
      <div role="status" class="snap82"></div>`,
      [{label:'返回',onClick:close},{label:'拍照存檔',primary:true,keep:true,onClick:()=>this.save(sc)}],
      {cls:'camera82',pause:true,cancel:0});
    root.classList.add('photo82'); if (R3.on) root.classList.add('noOverlay82');
    UI.modalEl.classList.add('studio82');
    const el=UI.cardEl, area=el.querySelector('.frame82'),zoom=el.querySelector('input');
    const pointers=new Map();
    const gap=()=>{const [a,b]=[...pointers.values()];return a&&b?Math.hypot(b[0]-a[0],b[1]-a[1]):0;};
    el.querySelector('[data-camera=hide]').onclick=()=>root.classList.add('clean82');
    if(zoom) {
      zoom.oninput=()=>this.distance=+zoom.value/100;
      el.querySelector('[data-camera=home]').onclick=()=>{this.yaw=0;this.pitch=.49;this.distance=1;zoom.value=100;};
    }
    area.onpointerdown=e=>{
      if(root.classList.contains('clean82')) {root.classList.remove('clean82');return;}
      pointers.set(e.pointerId,[e.clientX,e.clientY]);area.setPointerCapture(e.pointerId);
    };
    area.onpointermove=e=>{
      const prev=pointers.get(e.pointerId); if(!prev||!R3.on)return;
      const d=gap(); pointers.set(e.pointerId,[e.clientX,e.clientY]);
      if(pointers.size>1) {
        if(d>5) this.distance=clamp(this.distance*d/Math.max(5,gap()),.52,1.5);
        zoom.value=String(Math.round(this.distance*100)); return;
      }
      this.yaw=normAng(this.yaw-(e.clientX-prev[0])*.009);
      this.pitch=clamp(this.pitch+(e.clientY-prev[1])*.005,.2,1.12);
    };
    area.onpointercancel=area.onlostpointercapture=area.onpointerup=e=>pointers.delete(e.pointerId);
    const key=Input.onKey;
    Input.onKey=(k,e)=>{
      if(k==='escape' && root.classList.contains('clean82')) {root.classList.remove('clean82');return true;}
      if(R3.on && e?.target!==zoom && /^arrow/.test(k)) {
        this.yaw+=k==='arrowleft'?-.16:k==='arrowright'?.16:0;
        this.pitch=clamp(this.pitch+(k==='arrowdown'?-.08:k==='arrowup'?.08:0),.2,1.12);return true;
      }
      return key(k,e);
    };
    area.focus({preventScroll:true});
  },
  save(sc) {
    const output=UI.cardEl.querySelector('.snap82');
    if(!output||this.saving)return;
    this.saving=true;
    try {
      if(R3.on) sc.render3D();
      else { sc.render(View.ctx); View.present(); }
      const cv=R3.on?GL3.cv:document.getElementById('screen');
      cv.toBlob(blob=>{
        this.saving=false;
        if(!blob) {output.textContent='照片未能儲存，請再試一次。';return;}
        const link=document.createElement('a');
        link.href=URL.createObjectURL(blob);
        link.download='偷花喵-'+(sc.kind==='night'?'夜巷':'花店')+'-'+Date.now()+'.png';
        link.textContent='下載照片';output.replaceChildren(link);link.click();
        setTimeout(()=>{URL.revokeObjectURL(link.href);link.remove();},60000);
      },'image/png');
    } catch (_) {this.saving=false;output.textContent='此瀏覽器無法儲存，請隱藏介面後截圖。';}
  }
};
// 把人物及光暈繞各自的中心轉向鏡頭。場景網格仍使用真正的世界座標。
{
  const sprite=billboard, halo=glowQuad;
  billboard=function(img,x,z,w,h,o) {
    const b=sprite(img,x,z,w,h,o);
    if(GL3.photo82 && Photo82.yaw) {
      const v=b.v, co=Math.cos(Photo82.yaw),si=Math.sin(Photo82.yaw);
      for(let i=0;i<48;i+=8) {
        const dx=v[i]-x; v[i]=x+dx*co; v[i+2]-=dx*si;
        v[i+3]=.94*si; v[i+5]=.94*co;
      }
    }
    return b;
  };
  glowQuad=function(out,x,y,z,r,col) {
    const start=out.length; halo(out,x,y,z,r,col);
    if(!GL3.photo82||!Photo82.yaw)return;
    const co=Math.cos(Photo82.yaw),si=Math.sin(Photo82.yaw);
    for(let i=start;i<out.length;i+=9) {
      const dx=out[i]-x,dz=out[i+2]-z;
      out[i]=x+dx*co+dz*si; out[i+2]=z-dx*si+dz*co;
    }
  };
}
