// 巷子裡的四季與花店外觀，與訂單共用 seasonIdx。樹木和店面只是佈景，
// 不動可行走區域、房頂高度、守衛的視線或任何存檔資料。
const Air83 = {
  level(sc) { return clamp(Math.floor(sc.run?.season83?.shop || 0),0,2); },
  trees: [[1.18,6.98],[13.84,7.45],[5.48,13.49],[1.16,15.6],[13.82,14.65],
    [9.51,17.58],[13.54,22.46],[1.17,24.91],[5.52,27.57],[9.53,27.57],
    [1.16,34.4],[13.84,34.84],[2.48,38.5],[12.5,40.54],[1.18,45.6],[13.7,48.7]],
  colors: [
    ['#78485c','#c36e85','#e88d9e','#ffb1b3','#ffced3','#ffe9d9','#fff6ed'],
    ['#163d42','#1c5854','#27735a','#419763','#74ae62','#a8cf75','#e0df97'],
    ['#673443','#9f3840','#d55634','#ef7636','#ff9d47','#ffbe60','#ffe096'],
    ['#324263','#3f5379','#567199','#8cacc8','#bdd9e9','#e2effb','#fffdf5']
  ],
  // 小片樹冠以手繪花簇疊出陰影。不同季節共用分枝，避免每次切場景重建樹木。
  foliage(i) {
    const [img,g]=cvs(256,256), R=rng(2932+i), C=this.colors[i];
    img.__mip=true;
    const oval=(x,y,a,b,r,c)=>{
      g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fillStyle=c;g.fill();
    };
    const lump=(x,y,r,k)=>{
      oval(x,y,r*1.08,r*0.7,-0.09,C[k]);
      for(let j=0;j<24;j++) {
        const a=j*2.4, len=Math.sqrt(R())*r, dx=Math.cos(a)*len,dy=Math.sin(a)*len*0.65;
        const p=clamp(k+(R()<0.3?-1:0)+(dy<0?1:0),0,6);
        const X=x+dx,Y=y+dy;
        if(i===0 && j%3===0){
          const w=3+R()*4;
          for(let l=0;l<5;l++){
            const q=a+l*TAU/5;
            oval(X+w*Math.cos(q),Y+w*Math.sin(q),w,w*0.72,q,C[Math.min(6,p+1)]);
          }
          oval(X,Y,w*0.47,w*0.4,0,p>2?'#ffba76':'#c15368');
        }else if(i===2){
          for(let l=-2;l<=2;l++) oval(X,Y,3,8+R()*3,a+0.44*l,C[p]);
        }else oval(X,Y,i===3?15:8+R()*5,i===3?7:4+R()*2,i===3?0:a,C[p]);
      }
    };
    for(let j=0;j<25;j++){
      const y=200-j*6.2, w=70*Math.sqrt(Math.max(0,1-((y-122)/95)**2));
      lump(128+(2*R()-1)*w,y,26+R()*17,clamp(Math.floor((193-y)/33+R()),0,5));
    }
    return img;
  },
  branch(mesh,img,a,b,ra,rb) {
    const v=b.map((q,i)=>q-a[i]), len=Math.hypot(...v)||1, w=Math.hypot(v[0],v[1])||1;
    const u=[-v[1]/w,v[0]/w,0], n=[-v[0]*v[2]/(w*len),-v[1]*v[2]/(w*len),w/len];
    const point=(p,r,t)=>p.map((q,i)=>q+r*(Math.cos(t)*u[i]+Math.sin(t)*n[i]));
    for(let j=0;j<6;j++) {
      const t=j*TAU/6,h=t+TAU/6;
      mesh.quad(img,point(b,rb,t),point(b,rb,h),point(a,ra,h),point(a,ra,t),null,[j/6,0,(j+1)/6,1]);
    }
  },
  tree() {
    if(this.wood)return this.wood;
    const [bark,g]=cvs(32,64), R=rng(304), m=new MeshBuilder();
    const grad=g.createLinearGradient(0,0,32,0);
    grad.addColorStop(0,'#432d3a'); grad.addColorStop(0.6,'#916459'); grad.addColorStop(1,'#563546');
    g.fillStyle=grad;g.fillRect(0,0,32,64);
    for(let j=0;j<48;j++){
      g.fillStyle=j%2?'#ffce9826':'#29152647';g.fillRect(R()*32,R()*64,1+R(),1+R()*12);
    }
    const a=[0,0,0], b=[-0.08,0.74,0.04], c=[0.06,1.52,-0.12];
    this.branch(m,bark,a,b,0.17,0.116); this.branch(m,bark,b,c,0.125,0.088);
    const crowns=[new MeshBuilder(),new MeshBuilder()];
    for(let j=0;j<9;j++) {
      const t=2.4*j, dx=Math.cos(t),dz=Math.sin(t);
      const end=[dx*(1-j*0.1),1.76+j*0.123,dz*(1-j*0.09)], mid=[dx*0.46,1.48+j*0.096,dz*0.45];
      this.branch(m,bark,j<4?[0.02,1.23,-0.04]:c,mid,0.074,0.045);
      this.branch(m,bark,mid,end,0.045,0.017);
      this.branch(m,bark,mid,[end[0]-0.28*dz,end[1]+0.05,end[2]+0.28*dx],0.04,0.011);
      for(let k=0;k<3;k++) {
        const r=0.64+0.23*R(), angle=t+k*TAU/3;
        const p=(u,v)=>[end[0]+Math.cos(angle)*u*r, end[1]+v*r*0.72+0.06,
          end[2]+Math.sin(angle)*u*r+0.31*v];
        for(const [i,q] of crowns.entries()) if(!i || k!==1)
          q.quad(GL3.white,p(-1,1),p(1,1),p(1,-1),p(-1,-1),[dx*0.43,0.88,dz*0.43]);
      }
    }
    return this.wood={trunk:m.build()[0],crowns:crowns.map(q=>q.build()[0].mesh)};
  },
  // 路緣細節和屋頂積雪共用一張小貼圖，保留巷道中央，視線光錐不被蓋住。
  carpet(i) {
    const [img,g]=cvs(256,256),R=rng(823+i), C=this.colors[i];
    img.__mip=true;
    if(i===3) {
      const snow=g.createRadialGradient(128,128,30,128,128,125);
      snow.addColorStop(0,'#fff');snow.addColorStop(0.6,'#c8dcf9ce');snow.addColorStop(1,'#a4bbfa00');
      g.fillStyle=snow;g.fillRect(0,0,256,256);
    }
    for(let j=0;j<105;j++) {
      const a=j*2.4, r=Math.sqrt(R())*119;
      g.save();g.translate(128+r*Math.cos(a),128+r*Math.sin(a));g.rotate(TAU*R());
      const w=(i===0?3.8:i===3?5.5:6)*(.55+R()*.75);
      g.fillStyle=C[2+Math.floor(5*R())];
      g.beginPath();
      if(i===2){
        // 七裂楓葉，葉柄和鋸齒從主脈向兩側對稱。
        g.moveTo(0,-1.3*w);
        const edge=[[0.19,-0.51],[0.38,-0.65],[0.29,-0.18],[0.95,-0.79],[0.71,-0.14],
          [1.09,-0.15],[0.61,0.33],[0.73,0.50],[0.12,0.47],[0.06,1.05]];
        for(const [x,y] of edge)g.lineTo(x*w,y*w);
        for(let n=edge.length-1;n>=0;n--)g.lineTo(-edge[n][0]*w,edge[n][1]*w);
        g.closePath();
      }else g.ellipse(0,0,w,w*(i===3?0.82:0.46),0,0,TAU);
      g.fill();g.restore();
    }
    return img;
  },
  floor(st) {
    if(st.drift83)return st.drift83;
    const m=new MeshBuilder(), snow=new MeshBuilder();
    const patch=(q,x,y,z,w,d)=>q.quad(GL3.white,[x-w,y,z-d],[x+w,y,z-d],[x+w,y,z+d],[x-w,y,z+d],[0,1,0]);
    if(st.kind==='night') {
      for(const [x,z] of this.trees)patch(m,x,0.008,z,2.6,1.85);
      for(const h of NIGHT_HOUSES){
        for(let j=0;j<4;j++)patch(snow,h.x0+0.65+j*1.21,h.h-0.283,h.z0+0.64,1.28,1.52);
        for(let j=0;j<5;j++)patch(snow,h.x0+0.5+j,0.009,h.z1+0.07,1.03,1.08);
      }
      for(let j=0;j<8;j++)patch(snow,1.8+j*1.64,0.009,5.03,1.45,1.22);
      for(const [x,z] of [[7.2,7.96],[7.5,14],[7.2,21.3],[7.5,30],[6,37.7]])patch(m,x,0.007,z,2,1.2);
    }else{
      for(let x=1;x<16;x+=3)patch(m,x,0.016,17.41,1.7,1.21);
    }
    return st.drift83={all:m.build()[0].mesh,snow:snow.build()[0]?.mesh};
  },
  grove(sc,st,F,i) {
    const night=st.kind==='night', c=sc.cat, wood=this.tree(), t=c.t;
    if(!this.leaves)this.leaves=[];
    if(!this.leaves[i])this.leaves[i]={canopy:this.foliage(i),ground:this.carpet(i)};
    const art=this.leaves[i], floor=this.floor(st);
    art.used84=Air84.tick;
    const shade=night?[0.45,0.47,0.67]:[0.73,0.72,0.76];
    for(const mesh of [floor.all,i===3 && floor.snow]) if(mesh)
      F.lit.push({mesh,img:art.ground,o:{blend:'alpha',alphaTest:0.025,minLight:shade,
        alpha:i===3?0.83:i===1?0.43:0.76}});
    const list=night?this.trees:[[0.2,18.6],[6.02,19.12],[14.82,18.4]];
    for(const [x,z] of list) {
      const dx=Math.abs(x-c.x/TS),dz=Math.abs(z-c.y/TS);
      if(dz>13 || dx>12 || (!GL3.photo82 && z>c.y/TS+6))continue;
      const p=GL3.project(x,1.64,z), edge=2.82*R3.ppu;
      if(p[2]<=0 || p[0]<-edge || p[0]>R3.W+edge || p[1]<-edge || p[1]>R3.H+edge) continue;
      // 相機在樹梢內時保留樹幹，葉片沿距離一起淡出。
      const near=Math.hypot(GL3.camPos[0]-x,GL3.camPos[2]-z,Math.max(0,GL3.camPos[1]-2.7));
      const off=[x,0,z], w=(sc.event==='rain'?0.039:0.022)*Math.sin(t*1.85+x*7);
      const [wx,wz]=Ambient85.wind(sc,x,z,true);
      const flex83=[.49*w+.19*wx,.012*Math.cos(t*2+z)+.23*wz,.5];
      if(near<1.71)continue;
      const trunk=near<2.6?{alpha:smooth((near-1.7)/0.9),blend:'alpha',alphaTest:0.08}:{};
      F.lit.push({...wood.trunk,o:{...trunk,off,minLight:shade},sh:true});
      const gain=smooth(clamp((near-2.77)/1.51,0,1));
      if(gain>0.04 && GL3.sceneLight86) {
        const o={off,minLight:night?[0.64,0.61,0.79]:[0.78,0.79,0.81],flex83,a2c:true};
        if(gain<0.999)Object.assign(o,{alpha:gain,blend:'alpha',alphaTest:0.09});
        F.lit.push({mesh:wood.crowns[i===3?1:0],img:art.canopy,tree83:true,o,sh:true});
      } else if(!GL3.sceneLight86 && gain>0.5) {
        const leaf=billboard(art.canopy,x,z,2.6,1.85,{lift:1.14*Math.cos(R3.pitch),unlit:0.55});
        leaf.noShadow=true;F.sprites.push(leaf);
      }
      shadowAt(F,x*TS,z*TS,1.05,0.69);
    }
    if(night && i===3 && sc.event!=='rain')this.snow(F,c);
  },
  snow(F,c) {
    const t=c.t;
    for(let j=0;j<(GL3.q?134:42);j++) {
      const z=((j*7.41-c.y/TS+60)%12)-7+c.y/TS;
      const x=(j*2.433)%15+Math.sin(t*0.94+j)*0.41;
      const y=4.55-(j*8.53+t*(0.45+0.2*Math.sin(j)))%4.5;
      const r=0.035+0.029*(1+Math.sin(j*71));
      glowQuad(F.soft,x,y,z,r,[0.86,0.94,1,0.82]);
    }
  },
  // 根部固定，越靠近花冠越柔軟。花喵撥動後的彈性只保存幾幀，離開就清除。
  wind(sc,F,night) {
    if(!GL3.q)return;
    const c=sc.cat,t=c.t, wind=night?(sc.weather81?.id==='typhoon'?0.16:sc.event==='rain'?0.085:0.047):0.021;
    const body=Air84.body(sc);
    const springs=sc.springs83 || (sc.springs83=new Map());
    for(const p of F.lit) {
      const o=p.o;
      if(!o?.plant83 || o.flex83)continue;
      const [x,y,z]=o.off;
      const [dx,dz,dist]=Air84.contact(body,x,z);
      const phase=x*3.62+z*1.54;
      const gust=Ambient85.wind(sc,x,z,night);
      let ax=gust[0]+wind*(.69*Math.sin(2*t+phase)+.24*Math.sin(t*4.24+x));
      let az=gust[1]+.58*wind*Math.cos(2.7*t+phase);
      if(dist<1.48 && Math.abs((c.h||0)+(c.hop||0)/TS-y)<0.74 && !c.und) {
        const id=x+'|'+z;
        let q=springs.get(id);
        if(!q) springs.set(id,q={t:t-0.036,x:0,z:0,vx:0,vz:0});
        const h=clamp(t-q.t,0,0.045);
        // 以接觸深度與奔跑方向決定偏移；鬆手時枝葉仍會晃幾下。
        const touch=smooth(clamp((0.84-dist)/0.53,0,1));
        const force=(0.24+(c.running?0.14:0))*touch/Math.max(dist,0.065),drag=0.12*body.weight*touch;
        q.vx=(q.vx+h*160*(dx*force+drag*body.dx-q.x))*Math.exp(-h*9);
        q.vz=(q.vz+h*160*(dz*force+drag*body.dz-q.z))*Math.exp(-h*9);
        q.x+=q.vx*h; q.z+=q.vz*h; q.t=t;
        ax+=q.x;az+=q.z;
      }
      o.flex83=[ax,az,0.40];
    }
    for(const [k,v] of springs) if(v.t<t-0.5)springs.delete(k);
  },
  // 招牌的漆面、黃銅框與兩側的枝葉花飾。擴建前完全沿用舊招牌。
  sign() {
    const [img,g]=cvs(768,96);
    img.__mip=true;
    g.fillStyle='#482f39';g.fillRect(0,0,768,96);
    for(const [d,col] of [[2,'#ca8a47'],[5,'#ffe3a2'],[8,'#123a41'],[12,'#487d6a'],[14,'#245557']]){
      g.fillStyle=col;rrect(g,d,d,768-2*d,96-2*d,12);g.fill();
    }
    for(let j=0;j<16;j++){
      g.strokeStyle=j%2?'#0c232a32':'#c5b96e23';g.beginPath();g.moveTo(18,18+j*4);
      g.bezierCurveTo(320,9+j*4,570,25+j*4,750,18+j*4);g.stroke();
    }
    g.font='bold 58px '+UI_FONT;g.textAlign='center';g.textBaseline='middle';
    for(let j=0;j<4;j++){
      g.fillStyle='#16303d';g.fillText('美玲花坊'[j],232+j*101,53);
      g.fillStyle='#fff2c8';g.fillText('美玲花坊'[j],232+j*101,48);
    }
    for(let j=0;j<5;j++){
      g.fillStyle='#ffc471';g.beginPath();g.arc(181+j*101,48,2.7,0,TAU);g.fill();
    }
    for(const side of [0,1]) {
      g.save(); if(side){g.translate(768,0);g.scale(-1,1);}
      g.fillStyle='#9aca89';
      for(let j=0;j<9;j++){
        g.beginPath();g.ellipse(40+j*14,47+10*Math.sin(j*3.71),18,6,Math.sin(j)*0.93,0,TAU);g.fill();
      }
      for(const [x,y,r] of [[53,52,6],[89,45,10],[136,54,6]]){
        for(let k=0;k<5;k++){
          const t=k*TAU/5;
          g.fillStyle=k%2?'#ff8398':'#ffbdc4';
          g.beginPath();g.arc(x+r*Math.cos(t),y+r*Math.sin(t),r,0,TAU);g.fill();
        }
        g.fillStyle='#ffdc72';g.beginPath();g.arc(x,y,r*0.58,0,TAU);g.fill();
      }
      g.restore();
    }
    return img;
  },
  awning() {
    const [img,g]=cvs(1024,128);
    img.__mip=true;
    for(let j=0;j<32;j++) {
      const x=j*32,grad=g.createLinearGradient(0,0,0,128);
      for(const [v,col] of (j%2?[[0,'#683646'],[0.44,'#e68175'],[0.83,'#ffa284'],[1,'#994350']]:
        [[0,'#8c6d5a'],[0.44,'#ffe6b4'],[0.83,'#fff7cf'],[1,'#cc9a72']]))grad.addColorStop(v,col);
      g.fillStyle=grad;rrect(g,x,-15,32,142,15);g.fill();
      g.strokeStyle='#ffe89a';g.lineWidth=2;g.beginPath();g.arc(x+16,109,15,0,Math.PI);g.stroke();
    }
    g.fillStyle='#622e3f';g.fillRect(0,79,1024,3);
    return img;
  },
  front() {
    if(this.facade)return this.facade;
    const m=new MeshBuilder(), upper=new MeshBuilder(), a=this.awning();
    const [tile,g]=cvs(64,16);
    ['#255c53','#d39d59','#693c3b','#fff2bf'].forEach((col,i)=>{g.fillStyle=col;g.fillRect(i*16,0,16,16);});
    const mat=i=>({img:tile,uv:[0.125+i*0.25,0.5,0.125+i*0.25,0.5]});
    const trim=(q,x,y,z,w,h,d,col)=>q.box(x,y,z,x+w,y+h,z+d,
      {front:mat(col),back:mat(col),left:mat(col),right:mat(col),top:mat(col),bottom:mat(col)});
    m.box(4.16,1.97,5.1,10.84,2.79,5.23,{front:{img:this.sign()},top:mat(0),left:mat(0),right:mat(0)});
    m.quad(a,[0.96,1.94,5],[14.04,1.94,5],[14.04,1.64,5.77],[0.96,1.64,5.77],null,[0,0,1,0.625]);
    m.quad(a,[0.96,1.64,5.77],[14.04,1.64,5.77],[14.04,1.38,5.77],[0.96,1.38,5.77],[0,0,1],[0,0.625,1,1]);
    trim(m,0.92,1.885,5.005,13.16,0.07,0.093,1);
    for(const x of [1.22,4.1,10.89,13.76]) {
      trim(m,x,0.012,5.014,0.11,1.85,0.12,0);
      trim(m,x-0.015,0.28,5.012,0.14,0.065,0.14,1);
    }
    for(let j=0;j<25;j++) trim(m,1.15+j*0.526,1.51,5.78,0.052,0.052,0.03,3);
    const rooms=[];
    for(const x of [1.4,11.04]){
      const w=2.56;
      trim(upper,x-0.085,1.98,5.012,w+0.17,1.28,0.19,0);
      trim(upper,x-0.2,1.965,5.15,w+0.4,0.13,0.26,1);
      trim(upper,x-0.14,3.22,5.105,w+0.28,0.12,0.29,2);
      trim(upper,x-0.21,3.33,5.055,w+0.42,0.06,0.4,1);
      trim(upper,x+w/2-0.027,2.1,5.213,0.054,1.14,0.045,0);
      const glass=new MeshBuilder();
      glass.quad(GL3.white,[x,3.17,5.21],[x+w,3.17,5.21],[x+w,2.1,5.21],[x,2.1,5.21],[0,0,1]);
      rooms.push(glass.build()[0].mesh);
    }
    return this.facade={lower:m.build(),upper:upper.build(),rooms};
  },
  // 窗內不另建角色骨架，只畫背光輪廓。共用有限的動畫格，避免重複建立貼圖。
  window(t,cat) {
    const k=Math.floor(t*3)%16, id=k+(cat?16:0);
    if(!this.film)this.film=[];
    if(this.film[id])return this.film[id];
    const [img,g]=cvs(256,112), phase=k*TAU/16;
    const oval=(x,y,w,h,col,a=0)=>{
      g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fill();
    };
    const grad=g.createLinearGradient(0,0,0,112);
    grad.addColorStop(0,'#ffcb89');grad.addColorStop(0.5,'#fff1b9');grad.addColorStop(1,'#d58c60');
    g.fillStyle=grad;g.fillRect(0,0,256,112);
    const dark='#593647',warm='#9e5960';
    g.fillStyle='#bf7860';g.fillRect(0,8,256,5);
    for(let i=0;i<2;i++) {
      g.save();if(i){g.translate(256,0);g.scale(-1,1);}
      g.fillStyle='#c36556';g.beginPath();g.moveTo(0,0);g.lineTo(54,0);g.quadraticCurveTo(39,54,18,62);
      g.lineTo(34,112);g.lineTo(0,112);g.closePath();g.fill();
      g.fillStyle='#ffd376';g.fillRect(0,61,23,6);g.restore();
    }
    g.strokeStyle=warm;g.lineWidth=2;g.beginPath();g.moveTo(22,10);g.quadraticCurveTo(128,54,234,10);g.stroke();
    for(let j=0;j<9;j++)oval(36+23*j,22+14*Math.sin(0.39*j),3.5,4.5,'#fffbe5');
    if(cat){
      g.fillStyle=warm;g.fillRect(48,74,11,35);g.fillRect(32,65,48,10);
      oval(62,66,20,5,'#824653');
      const kitty=(x,y,r,asleep)=>{
        const a=asleep?Math.sin(phase)*0.08:Math.cos(phase)*0.22;
        g.save();g.translate(x,y);g.scale(r,r);
        g.strokeStyle=dark;g.lineCap='round';g.lineWidth=8;
        g.beginPath();g.moveTo(14,3);g.bezierCurveTo(44,9,42,24,35+9*Math.cos(phase),28);g.stroke();
        oval(0,-4,23,14,dark);g.translate(-8,asleep?-12:-21);g.rotate(a);
        oval(0,0,16,14,dark);
        for(const side of [-1,1]){
          g.beginPath();g.moveTo(14*side,-2);g.lineTo(16*side,-20);g.lineTo(2*side,-9);g.fillStyle=dark;g.fill();
          oval(7*side,0,2.3,asleep||k===3?0.81:3.2,'#ffdb84');
        }
        oval(0,4,1.8,1.1,'#fdacab');g.restore();
      };
      kitty(58,58,0.81,true);
      oval(169,101,52,13,'#c75d59');kitty(166,91,1.1,false);
    } else {
      const x=111+57*Math.sin(phase), y=56+2*Math.sin(phase*4);
      oval(x,y,16,16,dark);oval(x-13,y-11,8,8,dark);oval(x,y+46,24,35,dark);
      g.strokeStyle=dark;g.lineWidth=10;g.lineCap='round';g.beginPath();
      g.moveTo(x+11,y+26);g.lineTo(x+31,y+32);g.lineTo(x+42,y+15+9*Math.cos(2*phase));g.stroke();
      g.fillStyle=warm;g.fillRect(x+34,y+3+9*Math.cos(2*phase),18,14);
      g.fillStyle=dark;g.fillRect(30,78,44,8);g.fillRect(44,85,9,31);
      oval(46,70,9,13,warm);oval(49,56,10,7,dark);
    }
    g.fillStyle='#ffffff32';g.fillRect(22,0,5,112);
    return this.film[id]=img;
  },
  shopfront(sc,st,F) {
    const level=this.level(sc), t=sc.cat.t;
    if(!level || sc.cat.y/TS>18 && !GL3.photo82)return;
    const parts=this.front(), gain=sc.event==='outage'?0.47:1;
    for(const p of parts.lower)F.lit.push({...p,shop83:1,o:{minLight:[0.66*gain,0.6*gain,0.64*gain]},sh:true});
    if(GL3.q)for(let j=0;j<25;j++)glowQuad(F.glow,1.18+j*0.526,1.53,5.835,0.126,[1,0.7,0.4,0.69*gain]);
    if(level<2)return;
    for(const p of parts.upper)F.lit.push({...p,shop83:2,o:{minLight:[0.46,0.43,0.49]},sh:true});
    if(GL3.camPos[2]>5.2)parts.rooms.forEach((mesh,j)=>{
      F.lit.push({mesh,img:this.window(t+j*1.83,true),lounge83:true,
        o:{unlit:gain,tint:[0.95,0.87,0.82,1],alphaTest:0}});
      glowQuad(F.glow,2.67+j*9.64,2.61,5.35,1.49,[1,0.7,0.34,0.19*gain]);
    });
  },
  residents(sc,st,F) {
    if(!GL3.q || sc.event==='outage')return;
    const t=sc.cat.t;
    // 僅限巷弄兩側沒有危險提示的窗，鄰居探頭的遊戲訊號仍獨立顯示。
    for(const b of st.blocks)for(const room of b.rooms || []) {
      const {x,y,z,sign}=room;
      if(Math.abs(z-sc.cat.y/TS)>10 || (GL3.camPos[0]-x)*sign<0.08)continue;
      const a=(t+z*6+x)%21;
      if(a>8)continue;
      if(!room.screen83){
        const m=new MeshBuilder(), X=x+sign*0.009,Z=z+sign*0.6;
        m.quad(GL3.white,[X,y,z],[X,y,Z],[X,y-0.45,Z],[X,y-0.45,z],[sign,0,0]);
        room.screen83=m.build()[0].mesh;
      }
      F.blend.push({mesh:room.screen83,img:this.window(t+z,z%4>2),resident83:true,
        o:{unlit:1,alpha:0.8*smooth(clamp(Math.min(a,8-a)*1.7,0,1))}});
    }
  },
  rainGlass(sc,st,F) {
    if(!GL3.q)return;
    const night=st.kind==='night', c=sc.cat, t=c.t;
    // 雨夜後的早晨保留櫥窗水痕。只讀已經排好的天氣，避免畫圖時重抽每月事件。
    const prior=sc.n>1 && ((sc.run.month||1)===1 ? NIGHT_RULES[sc.n-1]:sc.run.plan?.[sc.run.month]?.[sc.n-2]);
    if(sc.event!=='rain' && (night || sc.tint==='evening' || prior?.event!=='rain'))return;
    const drops=(x0,x1,y0,y1,z)=>{
      if(Math.abs(c.y/TS-z)>8)return;
      const count=Math.ceil((x1-x0)*10);
      for(let j=0;j<count;j++) {
        const seed=j*47.81+x0*32;
        const x=x0+(x1-x0)*(j+0.5+0.24*Math.sin(seed))/count;
        const f=(t*(0.17+0.093*Math.sin(seed*2))+seed)%1, q=f*f;
        const y=lerp(y1,y0,q), dx=0.025*Math.sin(seed+q*7),w=0.009+0.006*Math.sin(seed);
        const near=night?1:smooth(clamp(Math.abs(c.x/TS-x)*1.4,0,1));
        const k=near*smooth(clamp(Math.min(f,1-f)*7,0,1));
        const p=[x+dx,y,z];
        AlleyLife.thread(F.decalAdd,[x,Math.min(y1,y+0.27*q+0.04),z],p,w*0.55,[0.58,0.77,1,k*0.24]);
        AlleyLife.thread(F.decalAdd,p,[p[0],y+2*w,z],w,[0.79,0.91,1,k*0.68]);
      }
    };
    const before=F.decalAdd.length;
    if(night){
      for(const x of [2,3,6,9,10])drops(x+0.1,x+0.9,0.38,1.56,5.018);
      for(const w of st.windows)if(!w.id.startsWith('shop'))drops(w.x0,w.x1,w.y0,w.y1,w.z+0.029);
      if(this.level(sc)>1)for(const x of [1.4,11.04])drops(x,x+2.56,2.1,3.17,5.235);
    } else {
      for(const a of [1,8])drops(a+0.09,a+5.91,0.45,2.29,16.31);
    }
    F.rainGlass83=F.decalAdd.length-before;
  },
  beams(sc,st,F,env) {
    if(!GL3.q || !GL3.gl2 || GL3.frugal83)return;
    const beams=env.beams83=[];
    if(st.kind==='night') {
      const k=sc.event==='rain'?0.20:sc.weather81?.id==='fog'?0.24:0.13;
      const sources=env.points.filter(p=>p.pri===1 && p.y>2.4);
      for(const p of sources.slice(0,2)) {
        if(Math.hypot(p.x-sc.cat.x/TS,p.z-sc.cat.y/TS)>8)continue;
        beams.push({a:[p.x,p.y,p.z],b:[p.x,0.02,p.z],r:1.37,k});
      }
    } else {
      const eve=sc.tint==='evening';
      for(const x of [2.6,10.4])beams.push({
        a:[x,2.26,16.22],b:[x+(eve?-1.6:1.1),0,11.5],r:1.27,k:eve?0.17:0.10});
    }
  },
  prepare(sc,st,F,env) {
    const i=seasonIdx(sc.run), night=st.kind==='night';
    env.season83=i;
    Air84.prepare(sc,st,F,env);
    this.grove(sc,st,F,i);
    this.wind(sc,F,night);
    if(night){
      this.shopfront(sc,st,F);
      this.residents(sc,st,F);
    }
    this.rainGlass(sc,st,F);
    this.beams(sc,st,F,env);
    Air84.canopy(sc,F,env);
  }
};
