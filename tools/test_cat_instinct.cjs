// Run from repository root with node tools/test_cat_instinct.cjs
const assert = require('node:assert/strict');
const src = name => require('node:fs').readFileSync('src/' + name + '.js', 'utf8');
const defs = `
const TS=12,TU=32,TAB={},R3={on:false},GL3={},TAU=Math.PI*2,smooth=t=>t*t*(3-2*t),hatTilt=J=>0;
const G={paused:false}, Film={on:false}, pick=a=>a[0], RIVAL_LOOK={pal:{}}, SFX={at(){}};
const NIGHT_POTS=[{owner:'public',t:'rose'},{owner:'bo',t:'rose'}], FLOWERS={iris:{},tulip:{}};
const starsOf=(run,o)=>o==='bo'?3:0;
let drops=0;
const glowQuad=(list,x,y,z,r,color)=>{assert([x,y,z,r,...color].every(Number.isFinite));drops++;};
class NightScene {}
`;
const test = `
const c = new Cat(48,52), r=new CatRig(), sc={kind:'night',cat:c,cview:{t:0},mode:'play',run:{},folk:[],viewers:[]};
r.main=true; c.dir='right'; c.rig=r;
function frame(dt=1/60,move=false) {
  if(move)c.move(dt,sc); else c.t+=dt;
  sc.cview.t+=dt;
  const tint=catSense81(c,sc,r);
  if(tint)assert(tint.length===4 && tint.every(Number.isFinite));
  r.drive(c);
  const [J,q]=r.solve();
  assert(CAT_KEYS.every(k=>Number.isFinite(q[k])));
  assert([J.P,J.C,J.H,...J.legs.map(l=>l.paw),...J.tail.map(t=>t[0])].every(p=>p.every(Number.isFinite)));
  if(c.senses81.shake)wetDrops81({},c,c.h,c.senses81.shake);
}
function idle(t){for(let i=0;i<t*60;i++)frame();}
frame();
const n = {x:c.x,y:c.y+24,susp:0.4,stepQ:{t:sc.cview.t}};
sc.folk=[n];idle(.32);
assert(r.q.pu>.89 && r.q.cy<9.5 && r.q.er>r.q.el);
n.y-=48; n.stepQ.t=sc.cview.t; idle(.29);assert(r.q.el>r.q.er);
sc.folk=[]; sc.target={kind:'pot',ref:{x:c.x+8,y:c.y,avail:true}};idle(.35);
assert(c.senses81.sniff>0 && r.q.np<.4);
c.moving=true;frame();assert.equal(c.senses81.sniff,0);
c.moving=false;sc.target=null;sc.weather81={id:'storm'};idle(4.5);
assert(drops>0 && c.senses81.wet<.5);
c.play={n:'sit'};frame();assert(!c.senses81.active); c.play=null;
sc.weather81=null;
for(let i=0;i<2;i++){c.moving=true;c.x+=.45;frame();c.moving=false;idle(9);}
for(let fps of [30,60,120]){
 c.jump={x0:c.x,y0:c.y,x1:c.x+21,y1:c.y,t:0,dur:.5,top:true,h1:1};
 const x=c.x;
 for(let i=0;i<=fps/2 && c.jump;i++){
  frame(1/fps,true);
  if(i===0){assert.equal(c.x,x);assert.equal(c.hop,0);}
 }
 assert.equal(c.jump,null);assert.equal(c.x,x+21);assert.equal(c.h,1);
 c.moving=false;idle(.55);
}
assert.deepEqual(Object.keys(sc.run.instinct81).sort(),['groom','jump','listen','shake','sniff','stretch','tense']);
const v={type:'npc',susp:.62,active:()=>true,eye:()=>[12,18]};
const oc={state:'follow',x:10,y:10,say(){},hop(){},setEmote(){}};
const night=Object.assign(new NightScene(),{cat:new Cat(10,15),orange:oc,viewers:[v]});
night.orangeLookout(.1);assert(Math.abs(v.susp-.42)<1e-6);v.susp=.7;
night.orangeLookout(.1);assert.equal(v.susp,.7);
const run={flags:{ocMet:1},orders:{1:[{t:'iris'},{t:'iris'},{t:'tulip'}]},gang:{}};
for(const m of GANG){
 run.gang[m.id]={target:'bo'};
 for(let t=0;t<12;t+=.1){c.play=gangPose81(m.id,t);assert(c.play && CPOSE[c.play.n]);frame(.1);}
}
assert(catNotes81(run).every(a=>a.unlocked && a.trait && a.effect));assert.equal(catNotes81(run).length,7);
const saved=Math.random;
try{
 Math.random=()=>0;
 let res=gangNight(run,1);
 assert(res.report.find(r=>r.id==='calico').protectedByBlack);
 assert(run.gang.ginger.caught && !run.gang.white.caught && !run.gang.black.caught);
 assert(res.flowers.filter(x=>x.gang==='white').every(x=>!x.owner));
 Math.random=()=>.99;
 for(const st of Object.values(run.gang))st.caught=null;
 run.gang.calico.target='public';
 res=gangNight(run,1);
 const got=id=>res.report.find(r=>r.id===id).got;
 assert.equal(got('calico')[0],'peony');assert.equal(got('ginger').length,4);
 assert.deepEqual(got('grey'),['iris','tulip']);assert.equal(got('coal').length,3);
 assert.equal(run.gang.coal.hauls,3);
 run.gang.coal.away='expedition';assert(!gangNight(run,1).flowers.some(x=>x.gang==='coal'));
 run.gang.coal.away=null;run.gang.coal.rest=1;assert(!gangNight(run,1).flowers.some(x=>x.gang==='coal'));
}finally{Math.random=saved;}
console.log('Passed 7 reactions, directional hearing, jump timing, rain, orange lookout and 6 gang traits.');
`;
eval([defs,src('engine').split('\n').slice(1,4).join('\n'),src('actors').split('class Human')[0],
 src('catrig').split('function tubePath')[0],src('catpose'),src('catlive').split('// 畫到自己的畫布上。')[0],
 src('catlive').match(/const nightFolk = .*/)[0],src('instinct'),src('gang').split('// ---------- 劇情')[0],
 src('rival').match(/GANG\.push\(.*$/m)[0],src('partner').match(/NightScene\.prototype\.orangeLookout =[^]*?\n};/)[0],test].join('\n'));
