"""Regression checks for movement and visual-only overrides. Run with Python + Node."""
from pathlib import Path
import subprocess

src = Path(__file__).resolve().parents[1] / "src"
setup = r"""
const TS=16, G={run:{}}, Film={on:false}, SFX={at(){return 42;}}, Paws84={motion(){}},GEST={}, MPROP={},
  clamp=(x,a,b)=>Math.max(a,Math.min(x,b)), smooth=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t,
  wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a)),DIR_ANG={},nightFolk=a=>a.people,
  CM={rr(){}},_ell=()=>{},V3={sub:(a,b)=>a.map((v,i)=>v-b[i]),add:(a,b,s)=>a.map((v,i)=>v+s*b[i])};
class ManRig{drive(h){return this.act(.016,{psi:h.ang,gest:'idle'});} act(dt,W){return W;}}
let TOON_PREFIX='',coatNow=()=>({key:'bronze',main:true,long:false});
"""
checks = r"""
const assert=(v,s)=>{if(!v)throw Error(s);};
const h={x:TS,y:0,ang:Math.PI,key:'meiling'},c={x:0,y:0,t:1,rig:{psi:0},life83:{mood:'trust',target:{obj:h,a:0}}},
  sc=G.scene={kind:'day',mode:'play',people:[h],meiling:h,cat:c},rig=new ManRig();
Motion86.tick(sc,.42);
assert(c.gaze86&&rig.drive(h).lookY<0&&h.ang===Math.PI,'gaze');
h.film={};Motion86.tick(sc,.1);assert(!c.gaze86&&!rig.drive(h).lookY,'film');delete h.film;
c.life83.target=null;h.x=TS*4;
const seq=new Set(),g=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??(()=>{})});
for(let i=0;i<950;i++){
  Motion86.tick(sc,.04);
  const name=rig.drive(h).gest;
  if(name==='idle')continue;
  seq.add(name);
  const H=GEST[name](h.motion86.t);
  assert([...H.L,...H.R].every(Number.isFinite),name);
  if(H.prop)MPROP[H.prop](g,{F:[1],pj:x=>[x[0],-x[1]],arms:[{h:H.L},{h:H.R}]},H);
}
assert(seq.size===4,'routines');
h.moving=true;Motion86.tick(sc,.1);assert(rig.drive(h).gest==='idle','walking');
function pose(turnRate=0,extras={}){
  const q={py:14,cy:14},r={psi:0,q:{hy:0},turnRate,...extras};
  Paws84.motion(c,r,q,{},!!turnRate,.016);
  assert(Object.values(q).every(Number.isFinite),'finite');
  return q;
}
for(const s of [1,-1]){
  assert(SFX.at('door',{x:0,y:TS*s})===42,'sfx');
  const q=pose();assert(s*(q.er-q.el)>0,'ear side');
  Motion86.tick(sc,.9);assert(!c.sound86,'sound decay');
}
assert(pose(7).ty<pose(-7).ty,'tail');
c.jump={flight:0,t:.07,dur:.4};assert(pose().py<8,'jump load');
c.jump.flight=.95;assert(pose().tb>0,'brace');
delete c.jump;
assert(pose(0,{pressF83:1}).eo<1,'landing');
assert(coatNow().key==='bronze','legacy');
G.run.life86={coat:1};assert(Motion86.refreshCoat().silver86&&!coatNow().long,'silver');
TOON_PREFIX='g';assert(!coatNow().silver86,'other cat');
TOON_PREFIX='';G.run.life86.coat=0;assert(!Motion86.refreshCoat().silver86,'restore');
"""


def test_motion86():
    body = (src / "motion86.js").read_text(encoding="utf-8")
    subprocess.run(["node", "-"], input=setup + body + checks, text=True, check=True)
    assert "if (hero && !P.silver86)" in (src / "cat3d.js").read_text(encoding="utf-8")


if __name__ == "__main__":
    test_motion86()
    print("Motion86 passed")
