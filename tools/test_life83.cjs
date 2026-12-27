// 在專案根目錄執行 node tools/test_life83.cjs。不依賴 GPU、套件或外部素材。
const assert = require('node:assert/strict');
const src = name => require('node:fs').readFileSync('src/' + name + '.js', 'utf8');
const defs = `
const TS=12,TU=32,TAB={},R3={on:false},GL3={},Photo82={yaw:0},TAU=Math.PI*2,smooth=t=>t*t*(3-2*t),hatTilt=J=>0;
const G={paused:false}, Film={on:false}, pick=a=>a[0], RIVAL_LOOK={pal:{}}, SFX={play(){}};
const Layout81={xy:i=>[3.5+i%9,11.5+Math.floor(i/9)]};
`;
const test = `
const c=new Cat(72,72),r=c.rig=new CatRig(),dt=1/60;
const sc={kind:'day',n:1,run:{month:1},mode:'play',fx:{text(){},hearts(){}},folk:[],people:[],
  bubbles:[],displays:[{x:95,y:92,h:.61}],viewers:[],cat:c};
r.main=true; c.dir='right';
const sim=(n=1)=>{
 let J,q;
 for(let i=0;i<n;i++){
   c.t+=dt;
   Life83.tick(sc,dt);
   catSense81(c,sc,r);
   r.drive(c);
   [J,q]=r.solve();
   assert(CAT_KEYS.every(k=>Number.isFinite(q[k])));
   assert([J.P,J.C,J.H,...J.legs.map(l=>l.paw),...J.tail.map(t=>t[0])].every(p=>p.every(Number.isFinite)));
 }
 return {J,q};
};
sim(10);assert.equal(c.life83.target.kind,'butterfly');
const f=c.life83.fly, fx=f.x;
sim(25);assert.notEqual(f.x,fx);
const bubble={x:76,y:73};sc.bubbles.push(bubble);
sim(12);assert.equal(c.life83.target.kind,'bubble');assert(r.q.gy>.46);
sc.bubbles=[];
sc.kind='night'; c.life83=null;
const guard={x:84,y:101,moving:true};
sc.folk=[guard];sim(24);
assert.equal(c.life83.target.kind,'person');
assert(r.q.gx>0 && r.q.gy>0 && r.q.hy>0 && r.q.er>r.q.el);
guard.y=60;sim(30);assert(r.q.gx<0 && r.q.hy<0 && r.q.er<r.q.el);
guard.state='alert';sim(32);
assert.equal(c.life83.mood,'alert');assert(r.q.pu>.96 && r.q.ef>.25 && r.q.tb<.25);
sc.folk=[];sc.falls=[{x:6.7,z:6.2,y:.08}];
sim(16);assert.equal(c.life83.target.kind,'toy');assert(r.q.gy<-.2);
sc.falls=[];sc.kind='day';c.life83=null;
const acts=new Set();
let mouth=0,scratch=false,flip=0,spin=0;
for(let frame=0;frame<2900;frame++){
 const prev=r.psi;
 sim();
 const a=c.life83.act?.name;
 if(a)acts.add(a);
 if(a==='yawn')mouth=Math.max(mouth,r.q.mo);
 if(a==='scratch')scratch ||= r.reach?.f==='d' && r.rk>.8;
 if(a==='belly')flip=Math.max(flip,Math.abs(r.q.rc));
 if(a==='chase')spin+=wrapA(r.psi-prev);
}
assert.deepEqual([...acts],Life83.idle);
assert(mouth>1.6 && scratch && flip>2.3 && spin>11.7);
c.moving=true;sim();assert(!c.life83.act);c.moving=false;
sc.meiling={x:82,y:75,setEmote(k){this.emote=k}};
sc.people=[sc.meiling];
c.life83=null;
sim(40);assert(c.life83.act?.friend);
c.moving=true;sim();c.moving=false;
assert(!c.life83.act && !c.life83.affection && Bond82.read(sc,'hua').p===0);
sim(10);assert.equal(c.life83.mood,'trust');
const time=c.life83.time;
G.paused=true;Life83.tick(sc,dt);G.paused=false;assert.equal(time,c.life83.time);

for(const [name,p] of [['call',0],['rub',12],['snuggle',24]]){
 sc.run.bond82={hua:{p,day:1,mask:0}};
 c.life83=null;sim(87);
 assert.equal(c.life83.act?.name,name);
 assert.equal(sc.meiling.emote,'heart');
 assert.equal(Bond82.read(sc,'hua').p,p+4);
 c.moving=true;sim();assert(!c.life83.act);c.moving=false;
 c.life83=null;sim(87);assert.equal(Bond82.read(sc,'hua').p,p+4);
}
Film.on=true;sim();assert.equal(c.life83,null);Film.on=false;
sc.people=[];sc.meiling=null;
c.jump={x0:72,y0:72,x1:94,y1:72,flight:0,t:0,dur:.5,h0:1,h1:0};
sim(5);assert(r.pressH83>r.pressF83);
c.jump.flight=.55;sim(16);assert(!r.pressH83 && !r.pressF83);
c.jump.flight=.93;sim(6);
c.jump=null;
const land=sim(),front=land.J.legs[0],rear=land.J.legs[3];
assert(front.press83>.65 && rear.press83===0);
const M=catNodes(land.J,land.q)[14];
assert(V3.len(M[1])<.87 && V3.len(M[2])>1.12);
sim(8);assert(r.pressH83>r.pressF83);sim(14);assert(!r.pressH83 && !r.pressF83);
console.log('V83 passed. Tracked eyes, mood, six idle actions, three greetings, once-per-day points, landing pressure and paw matrices.');
`;
eval([defs,src('engine').split('\n').slice(1,4).join('\n'),src('actors').split('class Human')[0],
 src('catrig').split('function tubePath')[0],src('catpose'),src('catlive').split('// 畫到自己的畫布上。')[0],
 src('catlive').match(/const nightFolk = .*/)[0],src('instinct'),src('gang').split('// ---------- 劇情')[0],
 src('gang').match(/const GANG_SPOTS = .*/)[0],src('rival').match(/GANG\.push\(.*$/m)[0],src('bond82'),src('cat3d').split('const m34 =')[0],src('life83'),test].join('\n'));
