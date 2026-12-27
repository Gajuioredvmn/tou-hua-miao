// 巷子裡另有三處小徑。入口都是能躲藏的草叢，不占用 V81 捷徑或人孔。
const Secrets82={
  sites:{
    glasshouse:{name:'廢棄溫室',gate:[5,13],hint:'林家正門對面的草叢',color:'#75ecda',flower:'orchid',
      tip:'打開兩側水閥，讓水流到北方花台。',verb:'開閥',points:[[2.5,6.5],[6.5,3.5]],order:[0,1],
      rows:['#########','#.......#','#.gg.gg.#','#..~....#','#..~.gg.#','#..=..g.#','#....~..#','#.gg.~..#','#.......#','#.......#','####A####']},
    shrine:{name:'風鈴神社',gate:[11,24],hint:'社區花圃中央的樹叢',color:'#ffbf79',flower:'camellia',
      tip:'依序搖鈴，左、右、中央。',verb:'搖鈴',points:[[2.5,4.5],[4.5,4.5],[6.5,4.5]],order:[0,2,1],
      rows:['#########','#gg...gg#','#T.....T#','#.......#','#.......#','#.gg.gg.#','#.......#','#T.....T#','#gg...gg#','#.......#','####A####']},
    garden:{name:'星光祕園',gate:[12,38],hint:'阿伯家下方，河堤東側',color:'#e4aeff',flower:'starflower',
      tip:'跟著螢火蟲，依序點亮三座花燈。',verb:'點燈',points:[[6.5,7.5],[2.5,5.5],[6.5,2.5]],order:[0,1,2],
      rows:['#########','#gg...gg#','#..~....#','#..~....#','#..=.~..#','#....~..#','#.gg.=..#','#T...~..#','#.g.....#','#.......#','####A####']}
  },
  valid(o) {
    return !!o && typeof o==='object'&&!Array.isArray(o) && Object.entries(o).every(([id,v])=>
      Object.prototype.hasOwnProperty.call(this.sites,id) && [1,2].includes(v));
  },
  validTrip(o) {
    return !!o && typeof o==='object'&&!Array.isArray(o) && Object.entries(o).every(([id,v])=>
      Object.prototype.hasOwnProperty.call(this.sites,id) && Array.isArray(v)
      && v.length<=this.sites[id].order.length+1 && new Set(v).size===v.length && v.every((k,i)=> k===this.sites[id].order[i] ||
        id==='glasshouse' && (k===0||k===1)&&v.indexOf(k)===i || i===this.sites[id].order.length && k===-1));
  },
  guide(back) {
    const book=G.run.secrets82||{};
    UI.modal(`<p class="eyebrow">夜行筆記・${Object.values(book).filter(n=>n===2).length} / 3</p>
      <h2>祕境地圖</h2><p>從花店往河堤走，找有粉紅光點的草叢。走進去按「探訪」。每晚每處可採一朵花，記得留空位。</p>
      ${Object.entries(this.sites).map(([id,d])=>`<section><h3 style="color:${d.color}">${d.name}　${['未探訪','已發現','已解開'][book[id]||0]}</h3>
        <p>${d.hint}</p>${book[id]?`<p>${d.tip}</p>`:''}${book[id]===2?`<p>紀念花　${FLOWERS[d.flower].name}</p>`:''}</section>`).join('')}
      <section><p>從最南方的門離開。探索時巷子的時間也會繼續走，回到巷子後會嘗試存檔。</p></section>`,
      [{label:'返回',primary:true,onClick:back}],{cls:'folio81',pause:true,cancel:0});
  },
  near(s) {
    if (s.mode!=='play'||s.zone||s.cat.jump||s.cat.top||s.cat.box||s.cat.und||!s.cat.hidden||s.grab||s.pathWait81>0||s.mn?.rush) return;
    for(const [id,d] of Object.entries(this.sites)) if (Math.floor(s.cat.x/TS)===d.gate[0]&&Math.floor((s.cat.y-2)/TS)===d.gate[1])return id;
  },
  enter(s,id) {
    if(s.waiting)s.stopWait();
    s.door82=[s.cat.x,s.cat.y]; s.target=null;
    zoneEnter(s,id); s.cat.hidden=false; s.cat.moving=false;
    s.zone.findTarget(); moonBtn(s);
    s.zone.noteUntil82=0;
    UI.toastEl.hidden=true; UI.bannerEl.hidden=true;
  },
  exit(z) {
    const s=z.sc; s.zone=null; s.mode='play'; s.pathWait81=.85;s.snapCam=true;s.target=null;
    [s.cat.x,s.cat.y]=s.door82; s.cat.inv=1.2;s.cat.hidden=true;s.cat.moving=false;
    s.saveSoon82=true;
    Input.release(); UI.setAction(null); SFX.play('door');UI.toast('回到巷子了。');
  },
  init(z,id) {
    const d=this.sites[id],r=z.run,log=r.secrets82||(r.secrets82={});
    const trip=z.sc.excursion82||(z.sc.excursion82={});
    log[id]=log[id]||1;
    z.steps82=trip[id]||(trip[id]=[]);
    z.pots=[{x:4.5,y:1.65,t:d.flower,avail:z.steps82.length===d.order.length}];
    z.lights=d.points.map(([x,y])=>({x,y,r:2,c:'#ffe6b3'}));
  },
  task(z) {
    const d=this.sites[z.id],seq=z.steps82;
    if(seq.length>=d.order.length)return;
    for(const [i,[x,y]] of d.points.entries()) if(Math.hypot(z.cx-x,z.cy-y)<.92){
      return {x,y,kind:'task',label:d.verb,act:()=>{
        if (z.id==='glasshouse' && seq.includes(i)) { this.note(z,'這邊的水已經流動了。');return; }
        if(z.id!=='glasshouse' && i!==d.order[seq.length]) {
          if(z.id==='shrine'){seq.length=0;this.note(z,'鈴聲斷了。從左邊再開始一次。');}
          else this.note(z,'尋找螢火蟲聚集的那一座。');
          SFX.play('nope'); return;
        }
        z.noteUntil82=0; seq.push(i); SFX.play('chime');z.pop(x,y-1,seq.length+' / '+d.order.length);
        if(seq.length===d.order.length) {
          z.run.secrets82[z.id]=2; z.pots[0].avail=true;
          this.note(z,FLOWERS[d.flower].name+'開了！往北走到花台。');
        }
        z.findTarget();
      }};
    }
  },
  note(z,msg) {
    z.noteUntil82=z.t+2.4; z.note82=msg;
  },
  status(z) {
    if(z.t<z.noteUntil82)return z.note82;
    const d=this.sites[z.id],k=z.steps82.length;
    if(k>=d.order.length)return k===d.order.length?'往北走，到花台叼花。':'沿小路往南，回到巷子。';
    return d.tip+'　'+k+'/'+d.order.length;
  }
};
for(const [id,d] of Object.entries(Secrets82.sites)){
  ZONES[id]={...d,owner:'public',theme:'park',dark:.42,secret82:true,
    exits:[{x:4,y:10,id:'A',label:'回巷子',stand:[4,9],to:'alley',i:0}]};
  ZONE_INIT[id]=z=>Secrets82.init(z,id);
  ZONE_TGT[id]=z=>Secrets82.task(z);
}
{
  const find=NightScene.prototype.findTarget,act=NightScene.prototype.onAction;
  NightScene.prototype.findTarget=function() {
    find.call(this);const id=Secrets82.near(this);
    if(!id || ['leave','loot'].includes(this.target?.kind))return;
    this.target={kind:'visit82',id,ref:{x:this.cat.x,y:this.cat.y}};UI.setAction('探訪');
  };
  NightScene.prototype.onAction=function(){
    if(this.target?.kind!=='visit82')return act.call(this);
    const id=Secrets82.near(this);if(id)Secrets82.enter(this,id);
  };
  const zoneAction=Zone.prototype.action;
  Zone.prototype.action=function() {
    if(!this.def.secret82)return zoneAction.call(this);
    this.findTarget();
    if(this.target?.kind==='exit')return Secrets82.exit(this);
    if(this.target?.kind==='pot') {
      const c=this.sc.cat,p=this.pots[0];if(c.carry.length>=this.sc.capacity()){Secrets82.note(this,'嘴巴滿了，先回花店卸貨吧。');return;}
      if(!p.avail)return;
      c.carry.push({t:p.t,fresh:1,pot:{owner:'garden',zone:this.id}});
      this.steps82.push(-1);p.avail=false;SFX.play('pick');this.findTarget();
      Secrets82.note(this,'叼到了！從南邊回巷子，再送到花店。');return;
    }
    this.target?.act?.();
  };
  const lighting=weatherLight81;
  weatherLight81=function(sc,F,env) {
    lighting(sc,F,env);
    for(const d of Object.values(Secrets82.sites)){
      const [x,z]=d.gate;
      if(Math.abs(z-sc.cat.y/TS)>10)continue;
      for(let j=0;j<5;j++){
        const a=sc.cat.t*1.5+j*1.257;
        glowQuad(F.glow,x+.5+.35*Math.sin(a),.77+.12*Math.sin(2*a),z+.5+.24*Math.cos(a),.13,[1,.4,.73,.88]);
      }
    }
  };
}

// 每個祕境各有獨立地形、立體模型及光源。網格按 WebGL 世代共用。
const SecretArt82={
  meshes:{},
  build(z) {
    if(this.gen!==GL3.gen){this.meshes={};this.gen=GL3.gen;}
    if(this.meshes[z.id])return this.meshes[z.id];
    const m=new MeshBuilder(), glass=new MeshBuilder(),ground=new MeshBuilder(),palette={},R=rng(465);
    const greenhouse=z.id==='glasshouse', shrine=z.id==='shrine';
    const wood=shrine?'#a53625':greenhouse?'#4a7669':'#775573', gold='#e4a45a',roof='#28344b';
    const mat=k=>palette[k]||(palette[k]={img:paintFlat(k)});
    const box=(b,col,x,y,t,w,h,d)=>{
      const a=mat(col);
      b.box(x-w/2,y,t-d/2,x+w/2,y+h,t+d/2,{top:a,left:a,right:a,front:a,back:a});
    };
    const beam=(...a)=>box(m,...a);
    const disc=(col,x,y,t,r,h)=>m.cyl(mat(col).img,x,y,t,r,h,12,undefined,mat(col));
    const leaf=(x,y,t,n,len)=>{
      for(let i=0;i<n;i++)Greenery.leaf(m,x,y,t,R()*TAU,len*(.55+R()*.55),len*.2,len*(R()*.7+.1),Math.floor(R()*4));
    };
    const lantern=(x,y,t)=>{
      disc(roof,x,y,t,.19,.06);disc('#ffc16d',x,y+.06,t,.15,.31);
      for(let i=0;i<4;i++)disc(wood,x+.145*Math.sin(i*TAU/4),y+.06,t+.145*Math.cos(i*TAU/4),.018,.32);
      disc(roof,x,y+.37,t,.2,.07);disc(gold,x,y+.44,t,.055,.09);
    };
    const tree=(x,t)=>{
      disc('#573a42',x,0,t,.13,1.75);
      for(let j=0;j<4;j++) {
        const a=R()*TAU,xx=x+.35*Math.sin(a),zz=t+.35*Math.cos(a),h=1.35+j*.19;
        disc(j%2?'#286254':'#3c8361',xx,h,zz,.54,.3); leaf(xx,h+.23,zz,24,.89);
        if(shrine||!greenhouse)for(let i=0;i<10;i++){
          const u=R()*TAU;
          disc(i%2?'#e29ab6':'#bf608d',xx+.44*Math.cos(u),h+.3+R()*.16,zz+.45*Math.sin(u),.095,.09);
        }
      }
    };
    box(ground,'#172a39',4.5,-.19,5.5,26,.105,24);
    const groundColors=shrine?['#96858a','#aa9593','#887d87']:greenhouse?['#60958b','#7ca399','#668a83']:['#716f99','#978aa2','#777997'];
    for(let t=0;t<11;t++) for(let x=0;x<9;x++){
      const ch=z.ch(x,t), cx=x+.5,cz=t+.5;
      if(ch==='~'||ch==='='){
        box(ground,'#317993',cx,-.09,cz,1,.05,1);
        for(let j=0;j<6;j++)box(ground,'#78adc5',cx+R()*.8-.4,-.03,cz+R()-.5,.08+R()*.16,.006,.018);
        if(ch==='=')for(let i=0;i<6;i++)beam('#99674e',cx-.43+i*.172,0,cz,.155,.045,1);
      }else{
        const grass=ch==='g'||ch==='T'||ch==='#';
        box(ground,grass?'#376655':groundColors[Math.floor(R()*3)],cx,-.075,cz,.991,.075,.991);
        if(grass) for(let i=0;i<7;i++)leaf(cx+R()-.5,0,cz+R()-.5,5,.31);
        if(ch==='T'||(t===0&&x%2===0)||(!greenhouse&&(x===0||x===8)&&t%3===0))tree(cx,cz);
        if(ch==='g'||ch==='#') for(let i=0;i<6;i++)
          disc(shrine?'#f59699':greenhouse?'#ffc69f':'#c599f1',cx+R()-.5,.15+R()*.05,cz+R()-.5,.05,.055);
        if(ch==='.')for(let j=0;j<4;j++)box(ground,'#d3c1af',cx+R()-.5,.003,cz+R()-.5,.02+R()*.05,.004,.016);
      }
    }
    // 北側花台、入口石階與兩側廊燈。
    beam('#63516a',4.5,0,1.5,1.9,.19,1.23);beam(gold,4.5,.19,1.5,1.8,.045,1.2);
    beam('#dbbb99',4.5,0,9.86,1.42,.054,.52);
    for(const x of [1.05,7.95]){
      for(let t=1;t<10;t+=2){beam(wood,x,0,t,.15,greenhouse?3.24:1,.15);lantern(x,greenhouse?1.55:1,t);}
      for(const h of [.28,.74])beam(wood,x,h,5.1,.09,.09,8.6);
      if(greenhouse) {
        beam(wood,x,3.22,5,.15,.14,8.2);
        for(let t=2;t<10;t+=2)box(glass,'#a9e1ea',x,.74,t,.02,2.45,1.96);
        for(let t=1;t<10;t+=2){
          const dir=x<4?1:-1;
          glass.quad(mat(wood).img,[x,3.32,t],[4.5,4.22,t],[4.5,4.09,t],[x,3.19,t]);
          for(let j=0;j<3;j++)leaf(x+dir*j*.12,2.42-j*.26,t,6,.5);
        }
      }
    }
    if(greenhouse){
      for(let i=0;i<=7;i++)beam(wood,1+i,0,.93,.067,3.25,.1);
      for(let i=1;i<8;i++)if(i!==3)box(glass,'#a9efeb',i+.5,0,.95,.94,3.1,.035);
      for(const h of [.7,1.84,3.17])beam(wood,4.5,h,.95,7.1,.1,.1);
      box(glass,wood,4.5,4.1,5,.075,.1,8.3);
      for(const x of [1.53,7.47])for(let t=2;t<10;t+=2){
        disc('#bd674c',x,0,t,.22,.43);leaf(x,.4,t,18,.61);
      }
    } else if(shrine) {
      for(const t of [2.3,6.2]) {
        for(const x of [3.1,5.9]){
          disc(roof,x,0,t,.24,.3);disc(wood,x,.3,t,.145,2.63);
          disc(gold,x,2.36,t,.17,.07);lantern(x+(x<4?-.46:.46),1.84,t);
        }
        beam(wood,4.5,2.36,t,4.05,.16,.16);beam(wood,4.5,2.89,t,4.35,.22,.3);
        beam(roof,4.5,3.1,t,4.68,.17,.49);beam(gold,4.5,2.4,t,.53,.65,.22);
        beam(roof,4.5,2.46,t,.44,.53,.235);
        for(const x of [2.19,6.81])beam(roof,x,3.18,t,.42,.18,.49);
      }
    } else {
      for(let i=0;i<24;i++){
        const a=Math.PI*i/23,x=4.5+2.06*Math.cos(a),y=.18+3.05*Math.sin(a);
        beam(wood,x,y,1.1,.43,.45,.32);leaf(x,y+.2,1.12,12,.64);
        disc(i%2?'#9c67de':'#f0b3ce',x,y+.26,1.42,.115,.1);
      }
    }
    for(const [x,t] of z.def.points){
      disc(roof,x,0,t,.32,.12);disc(gold,x,.12,t,.28,.055);
      if(greenhouse) {
        disc(wood,x,.17,t,.08,.37);disc('#dd653d',x,.53,t,.235,.07);
        beam(gold,x,.605,t,.31,.05,.043);beam(gold,x,.605,t,.043,.05,.31);
      } else if(shrine) {
        disc(wood,x,.17,t,.045,1.08);disc(gold,x,.69,t,.21,.28);
        beam('#ffe2b1',x,.41,t+.095,.026,.29,.025);
        beam('#ec5452',x,.23,t+.095,.083,.2,.062);
        disc('#f9cd6e',x,.44,t+.095,.063,.09);
        disc('#bd7536',x,.62,t,.27,.07);disc('#ffb65b',x,.91,t,.155,.16);
      } else lantern(x,.17,t);
    }
    return this.meshes[z.id]={kind:'secret',ground:ground.build(),blocks:[],statics:m.build(),glass:glass.build()};
  },
  hud(z,g,W,H) {
    const d=z.def;
    const y=H<480?51:83;
    g.save();
    const w=Math.min(324,W-22);
    g.fillStyle='rgba(17,19,45,.88)';CM.rr(g,(W-w)/2,y,w,47,14);g.fill();
    CM.text(g,W/2,y+13,d.name,d.color,14,1);
    CM.text(g,W/2,y+32,Secrets82.status(z),'#fff8e5',W<370?11:12,1);
    g.restore();
  },
  render(z) {
    const F=R3.newFrame(),st=this.build(z),d=z.def,c=z.sc.cat,t=z.t;
    R3.pitch=.8;R3.cam.tzoom=1;
    R3.follow(z.cx,z.cy-.28,R3.dt,!!z.snap,{w:5.8,fov:.82,zmin:2.5,zmax:8.6,mx:1.8},{w:9,h:11});
    z.snap=false;
    const L=[{x:z.cx,y:1.8,z:z.cy,r:3.7,c:[.52,.48,.42]}];
    for(const part of st.glass)F.blend.push({...part,o:{blend:'alpha',alpha:.23}});
    const lit=z.steps82.length>=d.order.length;
    const flower=z.pots[0];
    Greenery.planter(F,{...flower,x:flower.x*TS,y:flower.y*TS},z.sc,.235);
    if(flower.avail)glowQuad(F.glow,4.5,1,1.65,1.2,[1,.82,.39,.6]);
    L.push({x:4.5,y:1.8,z:2,r:4,c:lit?[1,.74,.57]:[.4,.47,.66]});
    for(const x of [1.05,7.95])for(let a=1;a<10;a+=2){
      const y=z.id==='glasshouse'?1.8:1.25;
      glowQuad(F.glow,x,y,a,.63,[1,.61,.3,.65]);
      L.push({x,y,z:a,r:3.2,c:[.9,.53,.26]});
    }
    for(const [j,[x,y]] of d.points.entries()) {
      const on=z.steps82.includes(j), active=d.order[z.steps82.length]===j;
      glowQuad(F.glow,x,.82,y+.13,.57,on?[.53,1,.74,.92]:[1,.71,.38,.46]);
      if(active||(!on&&z.id==='glasshouse'))for(let i=0;i<6;i++)
        glowQuad(F.glow,x+.35*Math.sin(t*2+i),1+.22*Math.cos(t*1.6+i),y+.36*Math.cos(t*2+i),.115,[1,.93,.5,.88]);
      ringVerts(F.flat,x,y,.43,.042,on?[.44,1,.74,.88]:[1,.7,.43,.7]);
    }
    for(let i=0;i<26;i++)glowQuad(F.glow,1+(i*1.738)%7+.4*Math.cos(t+i),.85+.3*Math.sin(t+i),1+(i*2.201)%8,.05+.04*Math.sin(i+t),[.99,.9,.45,.55]);
    // 沿用當前花喵的外觀和骨架。繪製後復原巷子座標。
    const ox=c.x,oy=c.y;
    try{c.x=z.cx*TS;c.y=z.cy*TS;F.player=catSprites(F,c,{minLight:[.65,.63,.72]});}
    finally{c.x=ox;c.y=oy;}
    const env={...NIGHT_ENV,amb:[.24,.25,.36],sunCol:[.39,.43,.62],points:R3.pickLights(L,NPL),spots:[],fog:[GL3.dist+2,GL3.dist+9],fogCol:[.08,.09,.19]};
    Scenery82.clearSight({cat:{x:z.cx*TS,y:z.cy*TS,running:c.running}},st,F,env);
    R3.render(st,F,env,{...NIGHT_POST,exp:1.03});
    const g=R3.ovBegin();if(!g)return;
    this.hud(z,g,R3.W,R3.H);
    for(const p of z.pops){const [x,y]=R3.at(p.x*TS,(p.y+.85)*TS,1.03);CM.text(g,x,y-p.t*21,p.txt,p.col,14,1);}
    if(z.target){const [x,y]=R3.at(z.target.x*TS,z.target.y*TS,z.target.kind==='exit'?.44:1.21);CM.marker(g,x,y,t);}
  }
};
{
  const render=Zone.prototype.render;
  Zone.prototype.render=function(g,w,h){
    if(this.def.secret82 && R3.on)return SecretArt82.render(this);
    return render.call(this,g,w,h);
  };
  for(const [id,d] of Object.entries(Secrets82.sites)) {
    ZONES[id].lights=d.points.map(([x,y])=>[x,y,2,[1,.7,.55]]);
    ZONE_SPR[id]=(z,push,S,cs,g)=>{
      for(const [i,[x,y]] of d.points.entries())push(y,()=>{
        const [sx,sy]=S(x,y);g.fillStyle=z.steps82.includes(i)?'#8bf2bd':'#ffae62';
        g.beginPath();g.arc(sx,sy-.26*cs,.24*cs,0,TAU);g.fill();
        if(i===d.order[z.steps82.length])CM.marker(g,sx,sy-cs,z.t);
      });
    };
    ZONE_HUD[id]=(z,g,w,h,top)=>CM.text(g,w/2,top+42,Secrets82.status(z),'#fff6e2',Math.min(12,w/25),1);
  }
}
