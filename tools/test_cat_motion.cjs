const fs = require('fs'), assert = require('assert/strict'), src = name=>fs.readFileSync('src/'+name+'.js','utf8');
const test = String.raw`
const rig=(dir='right',long=false)=>{
  const r=new CatRig({long}); r.t=0; r.main=true;
  const c={x:30,y:70,t:0,dir,moving:false,running:false};
  r.drive(c); return {c,r};
};
let checked=0;
function frame(c,r,dt,dx=0,dy=0){
 c.t+=dt; c.x+=dx; c.y+=dy; r.drive(c); let [J,q]=r.solve();
 for(let k of CAT_KEYS)assert(Number.isFinite(q[k]),k+'='+q[k]);
 for(let p of [J.P,J.C,J.H,...J.legs.map(l=>l.paw),...J.tail.map(t=>t[0])])assert(p.every(Number.isFinite));
 checked++;return J;
}
for (let [fps,speed,dir,angle] of [[60,30,'right',0],[60,62,'left',Math.PI],[30,30,'down',Math.PI/2],[120,62,'up',-Math.PI/2],[30,12,'left',Math.PI*.84],[24,30,'right',0]]) {
 const {c,r}=rig(dir);c.moving=true;c.running=speed>40;
 let last, sum=0, count=0, max=0;
 for(let i=0;i<fps*2;i++) {
   const J=frame(c,r,1/fps,speed*Math.cos(angle)/fps,speed*Math.sin(angle)/fps);
   let paws=J.legs.map(l=>[c.x+UPX*l.paw[0],c.y+UPX*l.paw[2],l.paw[1]-.9*BODY_K]);
   if(i>fps){
     for(let j=0;j<4;j++)if(last[j][2]<.08 && paws[j][2]<.08){
       const drift=Math.hypot(last[j][0]-paws[j][0],last[j][1]-paws[j][1])*fps/speed;
       sum+=drift;count++;max=Math.max(drift,max);
     }
   }last=paws;
 }
 const before = r.ph;
 for(let i=0;i<fps*.4;i++)frame(c,r,1/fps);
 console.log({fps,speed,dir,meanDrift: +(sum/count).toFixed(4),maxDrift:+max.toFixed(5),contacts:count,wallSteps:+(r.ph-before).toFixed(3)});
 assert(count>0 && sum/count<.07);assert.equal(before,r.ph);
}
for (let fps of [20,30,60,120]){
  const {c,r}=rig('right',true); const dt=1/fps;
  c.moving=true;
  for(let i=0;i<fps*2;i++){const s=i<fps?1:-1;c.dir=s===1?'right':'left';frame(c,r,dt,30*s*dt);}
  assert(Math.abs(wrapA(r.psi-Math.PI))<.4);
  c.moving=false;
  for(let i=0;i<fps*.4;i++) frame(c,r,dt);
  const x0=c.x;
  for(let i=0;i<fps*.5;i++) {
    c.jump={x0,x1:x0+24,y0:c.y,y1:c.y,dur:.5,t:i*dt};
    c.hop=Math.sin(Math.PI*(i*dt*2))*12;
    frame(c,r,dt,48*dt);
  }
  c.jump=null;c.hop=0;c.moving=true;frame(c,r,dt); c.moving=false;
  let low=100, high=0;
  for(let i=0;i<fps*.42;i++){ const J=frame(c,r,dt);low=Math.min(low,r.q.cy);high=Math.max(high,r.q.cy);}
  console.log('landing',fps,'chest',low.toFixed(2),high.toFixed(2),'feet',CFEET.map(([n,x,y])=>+r.q[y].toFixed(3)));
  for (let pose of ['belly','meow','rub','loaf']) {c.pose=pose;for(let i=0;i<fps*.5;i++)frame(c,r,dt);}
  for (let pose of ['sit','stand','curl','loaf','crouch','side','sideRest','scratch','groom']) {c.play={n:pose};for(let i=0;i<fps*.25;i++)frame(c,r,dt);}
}
console.log('Checked',checked,'frames');
`;
const defs = `
const TS=12,TU=32,TAB={},R3={on:false},GL3={},TAU=Math.PI*2, smooth=t=>t*t*(3-2*t), hatTilt=J=>0;
const DIR_ANG={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}, pick=l=>l[0];`;
eval([defs,src('engine').split('\n').slice(1,3).join('\n'),src('catrig').split('function tubePath')[0],src('catpose'),src('catlive').split('// 畫到自己的畫布上。')[0],test].join('\n'));
