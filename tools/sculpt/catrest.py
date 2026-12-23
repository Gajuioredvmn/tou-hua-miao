import sys,json; sys.path.insert(0,'/home/claude/t'); from h3 import *
h=H(390,844,1); d=h.ev("""()=>{const R=__TH.RIG,q=Object.assign({},R.CAT_REST,{cam:0,hy:0,hp:0,hr:0,breath:0,ny:0,ty:0}),J=R.catSolve(q,0,0);return {sp:J.sp.map(e=>[e.p,e.r,e.D,e.S]),legs:J.legs.map(L=>({front:L.front,sd:L.sd,pts:L.pts,paw:L.paw,fd:L.fd})),tail:J.tail,H:J.H,hf:J.hf,hu:J.hu,hs:J.hs,P:J.P,C:J.C,N:J.N}}""")
json.dump(d,open('/home/claude/m3/catrest.json','w')); h.close()
f=lambda v:[round(x,2) for x in v]
for i,e in enumerate(d['sp']):
    if i%3==0 or i==25: print('sp',i,f(e[0]),round(e[1],2),f(e[2]),f(e[3]))
for L in d['legs']: print('leg',L['front'],L['sd'],[(f(p),round(r,2)) for p,r in L['pts']],f(L['fd']))
print('tail',[(f(p),round(r,2)) for p,r in d['tail']]); print('H',f(d['H']),f(d['hf']),f(d['hu']),f(d['hs'])); print('P',f(d['P']),'C',f(d['C']),'N',f(d['N']))
