// 原本就有的地圖按鈕也可按地點瀏覽。沿用每顆按鈕的事件、門檻與交易，不複製遊戲狀態。
const Atlas86 = {
  install(ui) {
    const draw=ui.draw;
    ui.draw=function(s,...args) {
      const top=this.el?.querySelector('.locations86')?.scrollTop || 0;
      const result=draw.call(this,s,...args), el=this.el;
      if(el && !el.hidden && G.scene===s && !el.querySelector('.locations86')) {
        Atlas86.attach(s,el);
        el.querySelector('.locations86').scrollTop=top;
      }
      return result;
    };
  },
  attach(s,el) {
    const head=el.querySelector('.tw-top'), card=el.querySelector('.tw-card');
    const nav=document.createElement('nav');
    nav.id=el.id+'-locations';nav.className='locations86';
    nav.setAttribute('aria-label',el.id==='world'?'世界地圖':el.id==='town'?'小鎮地點':'花街店家');
    const group=(selector,type,label)=>{
      const buttons=el.querySelectorAll(selector);
      if(!buttons.length)return;
      const section=document.createElement('div');
      section.className='places86 '+type;
      section.setAttribute('role','group');section.setAttribute('aria-label',label);
      for(const b of buttons){
        section.append(b);
        if(b.classList.contains('tw-pin')){
          b.setAttribute('aria-pressed',b.classList.contains('on'));
          const id=b.dataset.b||b.dataset.c||b.dataset.k;
          b.insertAdjacentHTML('afterbegin',this.icon(id));
        }
      }
      nav.append(section);
    };
    group('.tw-globe,.td-chip','travel86','地圖與流行');
    group('.tw-pin','stores86','店面與地點');
    group('.tw-folk','locals86','街坊');
    el.insertBefore(nav,card);
    if(R3.on){
      const b=document.createElement('button');
      b.type='button';b.className='mapToggle86';b.setAttribute('aria-controls',nav.id);
      b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 5h13M8 12h13M8 19h13M3 5h.6M3 12h.6M3 19h.6"/></svg><span></span>';
      b.onpointerdown=e=>e.stopPropagation();
      b.onclick=()=>{
        s.list86=!el.classList.contains('index86');
        this.layout(s,el);
        SFX.play('ui');
      };
      head.append(b);
    }
    this.layout(s,el);
  },
  layout(s,el) {
    const open=!R3.on || (s.list86 ?? (innerWidth>innerHeight && innerHeight<=580));
    el.classList.toggle('index86',open);
    const b=el.querySelector('.mapToggle86');
    if(b){
      b.setAttribute('aria-expanded',open);
      b.querySelector('span').textContent=open?'地圖':'地點';
      b.setAttribute('aria-label',open?'返回立體地圖':'顯示全部地點');
    }
    if(open) {
      for(const p of el.querySelectorAll('.tw-pin,.tw-folk'))p.tabIndex=0;
    }else if(el===townUI.el)this.town(el);
    else R3.redraw86=true;
  },
  // 相機投影使用全畫面座標，地圖按鈕卻在安全區內。地標排在前，再將街坊避開既有的按鈕。
  town(el) {
    if(!R3.on||!GL3.VP||!el||el.hidden||el.classList.contains('index86'))return;
    const r=el.getBoundingClientRect(), top=el.querySelector('.tw-top'), card=el.querySelector('.tw-card');
    if(!top||!card)return;
    const y0=top.offsetTop+top.offsetHeight+5, y1=card.offsetTop-5;
    const taken=[];
    for(const b of el.querySelectorAll('.tw-globe')){
      if(b.style.top!==y0+'px') b.style.top=y0+'px';
      taken.push([b.offsetLeft,y0,b.offsetLeft+b.offsetWidth,y0+b.offsetHeight]);
    }
    const all=[...el.querySelectorAll('.tw-pin,.tw-folk')].map(b=>[b,b.offsetWidth,b.offsetHeight]);
    for(const [b,w,h] of all){
      const folk=b.dataset.f && FOLK.find(f=>f.id===b.dataset.f), shop=TBR.find(t=>t.id===b.dataset.b);
      const [x,z]=folk?.pos || shop?.pos || TOWN_HOME;
      const [px,py]=GL3.project(x,folk?1.75:shop&&b.classList.contains('own')?3.4:2.5,z);
      const left=px-r.left-w/2, y=py-r.top-h;
      const x0=clamp(left,1,r.width-w-1), a=clamp(y,y0,y1-h);
      let best=Infinity, bx, by;
      const test=(u,v)=>{
        if(u<0||u+w>r.width||v<y0||v+h>y1)return;
        const cost=(u-left)**2+(v-y)**2;
        if(cost>=best||taken.some(q=>u+w+3>q[0]&&u<q[2]+3&&v+h+3>q[1]&&v<q[3]+3))return;
        best=cost;bx=u;by=v;
      };
      test(x0,a);
      if(!Number.isFinite(best))for(const q of taken){
        test(q[0]-w-4,a); test(q[2]+4,a); test(x0,q[1]-h-4); test(x0,q[3]+4);
      }
      const limit=Math.max(90,h*2)**2;
      if(best>=limit){
        // 對齊已排好的相鄰兩邊，讓窄螢幕也能用到四個角落。
        const xs=[1,r.width-w-1],ys=[y0,y1-h];
        for(const q of taken){xs.push(q[0]-w-4,q[2]+4);ys.push(q[1]-h-4,q[3]+4);}
        for(const u of xs)if((u-left)**2<limit)for(const v of ys)test(u,v);
      }
      const ok=best<limit;
      b.style.visibility=ok?'':'hidden';
      if(ok){
        taken.push([bx,by,bx+w,by+h]);
        b.style.transform='translate('+bx.toFixed(1)+'px,'+by.toFixed(1)+'px)';
      }
    }
  },
  icon(id) {
    const signs={
      station:'<rect x="7" y="2" width="14" height="17" rx="3"/><path d="M9 6h10v6H9zM10 16h1m6 0h1M10 19l-4 5m12-5 4 5M8 22h12"/>',
      school:'<path d="M2 9 14 3l12 6-12 6zM7 12v6q7 5 14 0v-6M25 10v9"/>',
      hospital:'<path d="M4 23V6h20v17zM11 6V2h6v4"/><path fill="currentColor" d="M13 10h2v3h3v2h-3v3h-2v-3h-3v-2h3z"/>',
      nightm:'<path d="M11 4h6m-6 15h6m-3 0v5M9 6h10q6 6 0 11H9Q3 12 9 6Z"/><path d="M12 6q-3 6 0 11m4-11q3 6 0 11"/>',
      villa:'<path d="M2 13 14 3l12 10M6 10v12h16V10m-10 12v-8h4v8M19 7V4h3v6"/>',
      moon:'<path d="M16 2A10.5 10.5 0 1 0 24 17 10 10 0 0 1 16 2ZM20 8h6m-3-3v6"/>',
      south:'<path d="M2 21 12 5l4 7 3-3 7 12Zm6-9 4 2 3-3m0 2 5 8"/>',
      paris:'<path d="M14 2q-1 13-9 21h5q4-9 8 0h5q-8-8-9-21M9 15h10m-8-5h6"/>',
      tokyo:'<path d="M3 5q11 4 22 0M5 11h18M9 7 7 23M19 7l2 16M14 7v4"/>',
      ams:'<path d="M8 23 11 12h6l3 11zM14 12 6 6l1-2 7 8 8-6 1 2-9 4m0 0 7 4m-7-4-8 4"/>',
      ny:'<path d="M4 23V10h6v13m0-17h8v17h-8zM14 2v4m4 7h6v10h-6M4 23h20"/>',
      dubai:'<path d="M6 23h16m-14 0V13h4V7h2V2m0 5 2 5v11m0-8h4v8"/>',
      taipei:'<path d="M14 2v4M8 6h12l-1 5H9zm0 5h12l-1 5H9zm0 5h12l-1 5H9zm-2 7h16"/>'
    };
    const shop='<path d="M3 10 6 4h16l3 6q0 5-5 2-3 3-6 0-3 3-6 0-5 3-5-2ZM6 13v10h16V13m-12-3 1-5m7 5-1-5M11 23v-6h6v6"/>';
    return '<svg class="placeIcon86" aria-hidden="true" viewBox="0 0 28 27" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+(signs[id]||shop)+'</svg>';
  },
  // 純 2D 裝置用相同的地圖入口。背景只在首次進入、購店或轉向時製作。
  paint(s,g) {
    const w=View.w,h=View.h, world=s.kind==='world', key=w+'x'+h+':'+(world?worldPct(s.run):brN(s.run));
    if(s.baseMap86?.key!==key) {
      const [cv,c]=cvs(w,h), R=rng(861);
      const sky=c.createLinearGradient(0,0,0,h);
      for(const [y,k] of (world?[[0,'#101433'],[.5,'#324b85'],[1,'#121738']]:
        [[0,'#333355'],[.31,'#a8718a'],[.5,'#ffb67d'],[.75,'#695777'],[1,'#211c44']]))sky.addColorStop(y,k);
      c.fillStyle=sky;c.fillRect(0,0,w,h);
      for(let n=0;n<95;n++){c.fillStyle=n%3?'#fff7d684':'#fff7e440';c.fillRect(R()*w,R()*h*(world?1:.42),1,1);}
      const circle=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()};
      if(world) {
        const x=w/2,y=h*.47,r=Math.min(h*.4,w*.48);
        circle(x,y,r+4,'#8adaff26');circle(x,y,r+1,'#b3e6ff');circle(x,y,r,'#3f8bbe');
        c.save();c.clip();
        for(const shape of LAND){
          c.beginPath();
          for(const [lon,lat] of shape)c.lineTo(x+r*lon/172,y-r*lat/95);
          c.closePath();c.fillStyle='#74bd94';c.fill();c.strokeStyle='#b8ddac';c.stroke();
        }
        const shade=c.createRadialGradient(x-r*.42,y-r*.47,0,x,y,r);
        shade.addColorStop(0,'#d8fefe54');shade.addColorStop(.65,'#15365410');shade.addColorStop(1,'#13133896');
        c.fillStyle=shade;c.fillRect(0,0,w,h);c.restore();
        for(const a of CITIES)if(a.ll&&worldOf(s.run)[a.id])circle(x+r*a.ll[1]/172,y-r*a.ll[0]/95,2,'#ffe282');
        circle(w*.83,h*.18,12,'#ffedd0');
      }else{
        const y=h*.43;
        circle(w*.74,y-18,31,'#ffe2bc32');circle(w*.74,y-18,17,'#ffdc9b');
        for(let i=0;i<9;i++){
          const x=R()*w,z=R()*y;
          c.fillStyle='#f6bbbf4f';c.fillRect(x,z,R()*32+19,1);c.fillRect(x+6,z-2,17,2);
        }
        for(let b=0;b<3;b++){
          const foot=y+h*(.16+b*.22);
          for(let x=-4;x<w;){
            const m=10+Math.floor(R()*17),top=foot-h*(.1+.16*R());
            c.fillStyle=['#765379','#4b416a','#2a2b54'][b];c.fillRect(x,top,m,h-top);
            c.fillRect(x+3,top-3,m-6,4);
            if(R()<.34)c.fillRect(x+m*.5,top-9,1,9);
            for(let dx=3;dx<m-2;dx+=5) for(let dy=4;dy<foot-top;dy+=7){
              c.fillStyle=R()<.36?'#ffcf77':'#201c434d';c.fillRect(x+dx,top+dy,2,3);
            }
            x+=m+2;
          }
        }
        for(let x=-9,i=0;x<w;x+=34,i++){
          const z=h*.71+Math.sin(i*4)*9;
          c.fillStyle='#352d51';c.fillRect(x,z,32,h-z);
          for(let j=0;j<5;j++){c.fillStyle=j%2?'#ffdfb4':i%2?'#e26c77':'#4aaca1';c.fillRect(x+6*j,z,6,6);}
          c.fillStyle='#ffbb64';c.fillRect(x+3,z+8,15,13);c.fillRect(x+20,z+8,7,23);
        }
      }
      s.baseMap86={key,cv};
    }
    g.drawImage(s.baseMap86.cv,0,0);
    if(s.works?.length)fireworks2D(s,g,w,h);
    if(s.fly){
      const u=clamp(s.fly.t/s.fly.d,0,1),t=s.fly.back?1-u:u;
      CM.text(g,w/2,h*.74,s.fly.back?'回到小鎮':'前往'+(CITIES.find(c=>c.id===s.fly.id)?.name||'目的地'),'#fff2ce',11);
      g.fillStyle='#ffe39a';g.fillRect(w*.15,h*.79,w*.7*u,2);
      drawSpr(g,G.S.icon.rose,w*(.15+.7*t),h*(.54-.19*Math.sin(t*Math.PI)));
    }
  }
};
for(const ui of [townUI,worldUI,streetUI])Atlas86.install(ui);
window.addEventListener('resize',()=>{
  const s=G.scene,el=s?.kind==='world'?worldUI.el:s?.kind==='town'?(s.al?streetUI.el:townUI.el):null;
  if(el&&!el.hidden)Atlas86.layout(s,el);
});
