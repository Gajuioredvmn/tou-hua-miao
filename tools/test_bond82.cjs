// 在專案根目錄執行 node tools/test_bond82.cjs。不依賴 GPU、套件或外部素材。
const assert = require('node:assert/strict');
const src = name => require('node:fs').readFileSync('src/' + name + '.js', 'utf8');
const defs = `
const TS=12,TU=32,TAB={},R3={on:false},GL3={},Photo82={yaw:0},TAU=Math.PI*2,smooth=t=>t*t*(3-2*t),hatTilt=J=>0;
const G={paused:false}, Film={on:false}, pick=a=>a[0], RIVAL_LOOK={pal:{}}, SFX={play(){}};
const Layout81={xy:i=>[3.5+i%9,11.5+Math.floor(i/9)]};
`;
const test = `
const sc={kind:'day',n:1,run:{month:1},mode:'play',fx:{text(){},hearts(){}},folk:[],viewers:[]};
assert(Bond82.valid({}));assert(!Bond82.valid([]));assert(!Bond82.valid(null));
for(const book of [{bogus:{p:6,mask:1,day:1}},{hua:{day:-2,p:0,mask:1}},{hua:{day:1,p:99,mask:1}},{grey:{day:1,p:4,mask:18}},{hua:{day:2,p:2,mask:1,foo:'a'}}]) assert(!Bond82.valid(book));
assert.equal(Bond82.gain(sc,'calico',0),0);
assert.equal(Bond82.gain(sc,'hua',2),0);
assert.equal(Bond82.gain(sc,'hua',0),6);
assert.equal(Bond82.gain(sc,'hua',0),0);
assert.equal(Bond82.gain(sc,'hua',1),8);
assert.equal(Bond82.gain(sc,'hua',2),10);
assert(Bond82.valid(JSON.parse(JSON.stringify(sc.run.bond82))));
sc.run.flags={ocMet:1};sc.run.gang=Object.fromEntries(GANG.map(m=>[m.id,{target:'public'}]));
for(const member of Bond82.friends(sc.run)){
 assert(member.unlocked && Bond82.cast[member.id].length===4);
 assert(CPOSE[Bond82.special[member.id]]);
 for(let n=1;n<=2;n++){
   sc.n=n; for(let i=0;i<3;i++)Bond82.gain(sc,member.id,i);
 }
 assert.equal(Bond82.read(sc,member.id).p,48);
 assert.equal(Bond82.gain(sc,member.id,2),0);
}
sc.run.bond82={};
const c=sc.cat=new Cat(GANG_SPOTS[0][0]*TS+10,GANG_SPOTS[0][1]*TS),r=c.rig=new CatRig();
r.main=true;c.dir='right';
const sim=(dt=1/60)=>{
 c.t+=dt;
 Bond82.tick(sc,dt);
 const tint=catSense81(c,sc,r);
 r.drive(c);const [J,q]=r.solve();
 assert(CAT_KEYS.every(k=>Number.isFinite(q[k])));
 assert([J.P,J.C,J.H,...J.legs.map(l=>l.paw),...J.tail.map(t=>t[0])].every(p=>p.every(Number.isFinite)));
 return {J,q,tint};
};
const idle=n=>{let last;for(let i=0;i<n;i++)last=sim();return last;};
idle(91);assert(c.greet82 && GANG[0].greet82);
assert.equal(sc.run.bond82.calico.p,4);
c.moving=true;c.x+=1;sim();assert(!c.greet82 && !GANG[0].greet82);
sc.kind='night';sc.helloCD82=0;c.moving=false;
sc.orange={x:c.x+10,y:c.y,carry:[],state:'follow'};
idle(86);assert(sc.orange.greet82);assert.equal(sc.run.bond82.orange.p,4);
sc.orange.warn={};sim();assert(!sc.orange.greet82);
sc.event='rain'; c.moving=true;for(let i=0;i<230;i++){c.x+=.5;sim();}
assert(sc.run.wet82>.8);const wet=sc.run.wet82;
sc.kind='day';sc.event=null;c.moving=false;c.bed=true;c.senses81=null;
const damp=sim();assert(damp.tint && damp.tint[0]<.9 && sc.run.wet82<wet);
for(let i=0;i<130;i++)Bond82.tick(sc,.1);
assert.equal(sc.run.wet82,0);c.bed=false;
c.carry=[{t:'babys'}];const small=idle(75).q;
c.carry=[{t:'sunflower'},{t:'hydrangea'}];const heavy=idle(75).q;
assert(heavy.mo>small.mo+.1 && heavy.hp<small.hp-.1 && heavy.np>small.np+.08);
c.jump={x0:c.x,y0:c.y,x1:c.x+20,y1:c.y,t:.2,dur:.4};sim();c.jump=null;sim();idle(25);c.carry=[];
c.moving=c.running=true;
for(let i=0;i<45;i++){c.x+=1;sim();}
for(let i=0;i<5;i++){c.y+=1;sim();}
assert(r.lean82>.3);
c.moving=c.running=false;sim();assert(r.brake82>.5);
idle(26);assert(!r.brake82 && Math.abs(r.lean82)<.04);
// 分別檢查四隻腳在四個高度的接觸，重複求解不能累加高度。
sc.kind='night'; c.x=50;c.y=50;c.top=true;c.h=1;
sc.topH=(x,y)=>1+(x>50?.045:-.045)+(y>50?.02:-.02);
r.snap(cposeQ('stand'),0);r.paws82=catPaws82(c,r);
const before=JSON.stringify(r.q);
for(let pass=0;pass<2;pass++){
 const [J]=r.solve();
 for(const leg of J.legs){
  const [x,y,z]=leg.paw;
  const height=(y-.9*BODY_K)*UPX/TS+1;
  assert(Math.abs(height-sc.topH(50+x*UPX,50+z*UPX))<1e-6);
 }
}
assert.equal(before,JSON.stringify(r.q));
// 牆緣沒有落腳處時，將腳印往內收回。
sc.topH=(x,y)=>x>51?0:1;r.paws82=catPaws82(c,r);
assert(r.solve()[0].legs.every(l=>l.paw[0]*UPX<=1.001 && l.paw[1]>.8));
sc.kind='day';c.top=false;c.h=0;sc.run.layout81={rug:0};c.x=3.05*TS;c.y=11.5*TS;
r.paws82=catPaws82(c,r);assert(r.paws82.a.h>1 && r.paws82.e.h===0);
c.jump={};assert.equal(catPaws82(c,r),null);c.jump=null;
r.snap(cposeQ('stand'),Math.PI/2);r.paws82=null;GL3.photo82=true;Photo82.yaw=Math.PI/2;
assert(r.solve()[0].F[0]<-.999);GL3.photo82=false;assert(r.solve()[0].F[2]>.999);
console.log('V82 passed. Checked 8 cats, 24 memories, unlocks, greetings, wet fur, flower weight, inertia, surface IK and photo yaw.');
`;
eval([defs,src('engine').split('\n').slice(1,4).join('\n'),src('actors').split('class Human')[0],
 src('catrig').split('function tubePath')[0],src('catpose'),src('catlive').split('// 畫到自己的畫布上。')[0],
 src('catlive').match(/const nightFolk = .*/)[0],src('instinct'),src('gang').split('// ---------- 劇情')[0],
 src('gang').match(/const GANG_SPOTS = .*/)[0],src('rival').match(/GANG\.push\(.*$/m)[0],src('bond82'),test].join('\n'));
