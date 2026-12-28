// Loaded only by the Playwright runner. Exercise the real scene constructors, packs and camera.
()=>{
 const {R3,GL3,G,C3,UI,NightScene,DayScene,newRun,setScene,Neighborhood85:N,Secrets82:S,TW:T,ALX:A,HOME:H,MSX:M,ZN:Z}=__TH;
 UI.closeModal();UI.fade=fn=>fn();C3.sync(true);R3.setQ('auto');UI.hud('none');
 const start=G.scene,gl=GL3.gl;
 const stages=['title','night-clear','night-rain','night-outage','night-clear-28','night-clear-39','night-clear-5','night-rain-23','shop','evening','shop2','evening2','shop2-outer','town','world','street',
   ...Object.keys(S.sites),...Object.keys(Z.ZONES).filter(k=>k.includes('85')),
   'expo-0','expo-1','expo-2',...Object.keys(H.HOMES).flatMap(k=> (H.HOMES[k].floors||[0]).map((f,i)=>'home-'+k+'-'+i)),
   ...M.MS_IDS.map(k=>'master-'+k),...Object.keys(A.AL).map(k=>'work-'+k),'sewer','park','nb','market'];
 const enter=async k=>{
   UI.closeModal();UI.hud('none');G.paused=G.explore86=false;G.run=newRun();
   const r=G.run; r.night=r.nightIdx=1;
   const [part,id,ii]=k.split('-');let sc;
   if(k==='title')sc=start;
   else if(['town','world'].includes(k)){const town=new T.TownScene(r,1);sc=k==='world'?new T.WorldScene(town):town}
   else if(k==='street'){if(!await H.MDL.only('street'))throw Error('street');sc=new A.StreetScene(r,1)}
   else if(part==='work'){
     const ret=()=>{};
     if(id==='sky')await A.rtSky(r,{to:'tokyo',fl:'rose',hot:1,seed:57,from:'paris'},ret);
     else if(id==='bx')await A.bxGo(r,'tokyo',ret);
     else if(id==='bz')await A.bzGo(r,ret);
     else if(id.startsWith('b_'))await A.fsGo(r,id.slice(2),ret);
     else if(id.startsWith('ga_'))await A.gaGo(r,id.slice(3),ret);
     else if(A.TRIPS.includes(id))await A.tpGo(r,id,ret);
     else await A.alGo(r,id,ret);
     sc=G.scene;if(sc?.id!==id)throw Error('work: '+id);
   } else if(part.startsWith('shop')||part.startsWith('evening')){
     r.stock=['rose','orchid','tulip','sunflower','hydrangea','jasmine'].flatMap(t=>Array(5).fill({t,fresh:1}));
     if(part.includes('2')){
        r.layout81={bench:25,rug:24,tea:33,bloom:35,light:26};r.store.lights=2;r.store.decor=2;
     }
     sc=new DayScene(2,part.startsWith('evening'));sc.tint=part.startsWith('evening')?'evening':'morning';
     Object.assign(sc.cat,{x:12*(id==='outer'?10:5.8),y:12*(id==='outer'?15.5:10.6),t:2.4,dir:'down'});
   }else{
     sc=new NightScene(1,part==='night'?id:'clear');setScene(sc,'none',true);sc.update(.016);
     sc.mode='play'; sc.weather81=null;sc.event=part==='night'?id:'clear';
     const c=sc.cat;Object.assign(c,{x:7.5*12,y:12*(Number(ii)||14),fly:null,hidden:false,inv:0,home:false,t:2.4});
     if(part==='expo'){sc.zone=new T.Expo(sc);sc.zone.cy=[42,22.5,7][+id];sc.mode='zone'}
     else if(part==='home'||part==='master'){
       const d=(part==='home'?H.HOMES:M.MSHOP)[id];
       if(!await H.MDL.only(d.id))throw Error('pack '+d.id);
       sc.zone=part==='home'?new H.Home(sc,d):new M.MsHome(sc,d);sc.mode='zone';
       const fl=sc.zone.floors[Number(ii)||0],gate=fl.gate||d.gate;
       Object.assign(c,{x:gate.x*12,y:12*Math.min(fl.z1-.5,Math.max(fl.z0+1,(gate.z??fl.z1-.5)-.55)),dir:'up',jump:null});
       if(d.enter)d.enter(sc.zone,sc)
     }else if(part!=='night'){
        if(S.sites[k])S.enter(sc,k);else if(k.includes('85'))N.enter(sc,Number(k.slice(-1)),k.startsWith('grove'));else Z.zoneEnter(sc,k);
     }
   }
   setScene(sc,'none',true);
   UI.closeModal();G.paused=false;R3.cam.ready=false;sc.snapCam=true;R3.last=0;
   if (part==='home' && sc.zone.floor.i!==Number(ii)) throw Error('wrong floor '+k);
 };
 let order,scenePitch;
 const render=R3.render,overlay=R3.ovBegin,blank=R3.blank;
 R3.render=function(...args){
   order+='scene';scenePitch=GL3.pitch;
   return render.apply(this,args);
 };
 R3.ovBegin=function(){order+='hud';return overlay.call(this)};
 R3.blank=function(){order+='blank';return blank.call(this)};

 function read(k) {
   order='';
   G.scene.render3D();
   const flat=['sewer','park','nb','market'].includes(k);
   if(order!==(flat?'blankhud':'scenehud'))throw Error(k+' order '+order);
   if(!flat&&!GL3.target.every(Number.isFinite))throw Error(k+' invalid camera');
   const w=flat?R3.ovCv.width:gl.drawingBufferWidth,h=flat?R3.ovCv.height:gl.drawingBufferHeight;
   const p=flat?R3.ov.getImageData(0,0,w,h).data:new Uint8Array(w*h*4);
   if(!flat)gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p);
   const err=gl.getError();
   if(err || !GL3.ok || localStorage.getItem('thm-err'))throw Error(k+' render error '+err);
   const cells=new Float64Array(20*32),counts=new Float64Array(20*32);
   let l=0,mid=0,count=0,opaque=0;
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
     const v=.299*p[i]+.587*p[i+1]+.114*p[i+2];
     if(p[i+3]>240)opaque++;
     l+=v;
     if(x>=w/8&&x<w*.875&&y>=h/3&&y<h*.75){mid+=v;count++}
     const j=Math.floor(y*32/h)*20+Math.floor(x*20/w);
     cells[j]+=v;counts[j]++;
   }
   const avg=l/(w*h),grid=cells.map((v,i)=>v/counts[i]);
   if(!(avg>18&&avg<245&&Math.max(...grid)-Math.min(...grid)>10) || flat&&opaque<w*h*.99)
     throw Error(k+' empty frame '+avg);
   return {avg,center:mid/count,grid,pitch:scenePitch};
 }

 // Freeze the pose and clock so motion, weather and camera tracking cannot hide a one-frame jump.
 async function measure(k,levels) {
   await enter(k);
   const old=performance.now;
   performance.now=()=>22591;R3.last=22591;
   let prior,avg=0,center=0,regional=0;
   try {
     for (const q of levels) {
       if(R3.qLow!==q)R3.tune83(q);
       const now=read(k);
       if(prior){
         if(Math.abs(now.pitch-prior.pitch)>.002)throw Error(k+' camera jump '+[prior.pitch,now.pitch]);
         const diff=now.grid.reduce((sum,v,i)=>sum+Math.abs(v-prior.grid[i]),0)/now.grid.length;
         avg=Math.max(avg,Math.abs(now.avg-prior.avg));
         center=Math.max(center,Math.abs(now.center-prior.center));
         regional=Math.max(regional,diff);
       }
       prior=now;
     }
   }finally{performance.now=old}
   return {avg,center,regional};
 }
 window.matrix86={stages,enter,measure,read};
}
