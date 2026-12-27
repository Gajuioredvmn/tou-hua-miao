// 在專案根目錄執行 node tools/test_paws84.cjs。不依賴 GPU、套件或外部素材。
const assert = require('node:assert/strict');
const src = name => require('node:fs').readFileSync('src/' + name + '.js', 'utf8');
const defs = `
const TS=12,TU=32,TAB={},R3={on:false},GL3={},Photo82={yaw:0},TAU=Math.PI*2,smooth=t=>t*t*(3-2*t),hatTilt=J=>0;
const G={paused:false}, Film={on:false}, pick=a=>a[0], RIVAL_LOOK={pal:{}}, SFX={play(){}};
const Layout81={xy:i=>[3.5+i%9,11.5+Math.floor(i/9)]};
`;
const test = `
const sc={kind:'night',n:1,run:{month:1,upg:{orange:1},flags:{ocMet:true},gang:{}},mode:'play',fx:{text(){},hearts(){}},
 folk:[],people:[],bubbles:[],displays:[],pots:[],viewers:[],cat:new Cat(72,72)};
const c=sc.cat,r=c.rig=new CatRig();
r.main=true;
const weather=month=>{
 sc.run.month=month;
 c.moving=false; c.dir='right';
 for(let i=0;i<65;i++)frame(1/60);
 return {...r.q};
};
function frame(dt){
 c.t+=dt;
 Bond82.tick(sc,dt);Life83.tick(sc,dt);catSense81(c,sc,r);
 r.drive(c);
 const [J,q]=r.solve();
 assert(CAT_KEYS.every(k=>Number.isFinite(q[k])));
 assert(J.legs.every(l=>l.press83>=0 && l.press83<=1 && l.paw.every(Number.isFinite)));
 return J;
}
const warm=weather(1),cold=weather(10);
assert(c.feel84.cold>.95 && cold.nl<warm.nl-.8 && cold.tb<warm.tb-.15 && cold.puff>.15);
sc.run.month=3;
for(const fps of [30,60,120]) {
 const dt=1/fps;c.running=c.moving=true;
 let grounded=false;
 for(let i=0;i<fps;i++){ c.x+=62*dt;const J=frame(dt);grounded ||= J.legs.some(l=>l.press83>.15);}
 assert(grounded);
 let peak=0;
 for(let i=0;i<fps*.2;i++){c.y+=62*dt;frame(dt);peak=Math.max(peak,r.bank84);}
 assert(peak>.31,'turn '+fps+' '+peak);
 c.moving=c.running=false;
 for(let i=0;i<fps*.7;i++)frame(dt);
 assert(Math.abs(r.bank84)<.01);
}
c.x=72;c.y=72;sc.event='rain';c.moving=true;
for(let i=0;i<220;i++){c.x+=.1;frame(1/60);}
c.moving=false;
let shake=false;for(let i=0;i<55;i++){frame(1/60);shake ||= c.senses81.shake>.3 && Math.abs(r.q.hr)>.25;}
assert(shake);sc.event='clear';frame(.1);frame(.1);
const o=sc.orange=new OrangeCat(c.x-10,c.y);sc.still82=0;
for(let i=0;i<116;i++)frame(1/60);
assert(o.greet82&&o.tag84>0&&c.greet82);
const rub=Bond82.greetPose(o.greet82);
assert(Math.abs(rub.o.cz)>.6 && rub.o.smile>.5);
c.moving=true;c.x+=6;o.update(.02,sc);frame(.02);
assert(!o.greet82&&o.pounce84&&o.tag84);
o.warn={t:3};o.update(.02,sc);assert(!o.tag84);
c.moving=false;sc.orange=null;sc.kind='day';sc.run.gang={calico:{},black:{}};
sc.solid=(x,z)=>Math.floor(x/TS)===3&&Math.floor(z/TS)===12;
let moved=false,met=false,reset=false;
for(let i=0;i<600;i++){
 c.t+=1/30; Life83.tick(sc,1/30);
 const room=sc.play84,[a,b]=room.visible;
 if(room.pair) {
   assert(!sc.solid(a.x*TS,a.z*TS)&&!sc.solid(b.x*TS,b.z*TS));
   moved ||= a.c.moving && b.c.moving;
   met ||= a.action?.o?.smile>.6;
   const d=Math.hypot(a.x-b.x,a.z-b.z);assert(d>.75);
 }else if(met){
   assert.equal(a.x,GANG_SPOTS[0][0]);assert.equal(b.z,GANG_SPOTS[1][1]);reset=true;break;
 }
}
assert(moved&&met&&reset);
assert(GANG.every(m=>Paws84.habits[m.id] && Paws84.habit(m.id,2,sc,0,0)));
const money=x=>x,flowerValue=()=>1,bookOf=()=>({flowers:{mistpetal:1,rose:1}}),CATV={say(){}},UI={toast(){}},FLOWERS={mistpetal:{name:'霞櫻'},rose:{name:'玫瑰'}},rng=()=>()=>0;
const f={t:'mistpetal',fresh:1,pot:{owner:'public',idx:8}};
const ctx={run:{month:1},cat:{x:0,y:0,carry:[]},orange:{x:1,y:0,state:'follow',carry:[f],setEmote(){}},deposited:[],fx:{text(){}},tips:{},checkOrders(){}};
drop.depositAll.call(ctx);
assert.equal(ctx.deposited.length,1);assert.equal(ctx.deposited[0].delivery84,'orange');
const run={month:1};
const dep=ctx.deposited.concat([{t:'rose',delivery84:'bonus'},{t:'rose',owner:'gift'},{t:'rose',raid:true},{t:'rose',gang:'coal'}]);
assert.equal(Season83.finish(run,{n:1,deposited:dep}),0);
assert.equal(run.season83.letters.public,undefined);
ctx.cat.carry=[f];ctx.orange.carry=[f];ctx.deposited=[];drop.depositAll.call(ctx);
assert.equal(Season83.finish({month:1},{n:1,deposited:ctx.deposited}),3);
assert.equal(Season83.finish({month:1},{n:1,deposited:[{t:'mistpetal',owner:'public'}]}),3);
console.log('V84 passed. 30/60/120 fps, contact load, winter pose, rain, greetings, tag, shop play and personal delivery.');
`;
eval([defs,src('engine').split('\n').slice(1,4).join('\n'),src('actors').split('class Human')[0],
 src('catrig').split('function tubePath')[0],src('catpose'),src('catlive').split('// 畫到自己的畫布上。')[0],
 src('catlive').match(/const nightFolk = .*/)[0],src('instinct'),src('gang').split('// ---------- 劇情')[0],
 src('gang').match(/const GANG_SPOTS = .*/)[0],src('rival').match(/GANG\.push\(.*$/m)[0],src('bond82'),src('cat3d').split('const m34 =')[0],src('life83'),
 src('partner').split('NightScene.prototype.nameOf')[0],src('seasons').match(/function seasonIdx.*$/m)[0],
 src('season83').split('// 限定花沿用')[0],src('paws84'),
 'const drop={'+src('night').match(/  depositAll\(\) \{[\s\S]+?\n  \}/)[0]+'};',test].join('\n'));
