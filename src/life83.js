// 花喵的注意力和小動作只活在本次場景。時間由遊戲更新，繪製、拍照或暫停都不會推進劇情。
const Life83 = {
  idle: ['yawn', 'scratch', 'belly', 'chase', 'groom', 'stretch'],
  tick(root, dt) {
    if (!root?.cat || !root.run || G.paused || !(dt > 0)) return;
    const sc = root.zone?.isHome ? root.zone : root, c = sc.cat, day = sc.kind === 'day';
    if ((!day && sc.kind !== 'night') || sc.mode !== 'play' || sc.zone || Film.on || sc.held || sc.card ||
        sc.tr || sc.doll || sc.focus || sc.cutin || sc.gone || sc.hs?.gone || sc.cute || c.play) {
      if (c.life83) c.life83 = null;
      if (c.feel84) c.feel84=null;
      if (root.orange?.feel84) root.orange.feel84=null;
      return;
    }
    const s = c.life83 || (c.life83 = { time:0, next:0, still:0, wait:3.3, near:0, affection:0 });
    s.time += dt;
    s.affection = Math.max(0, s.affection - dt);
    if (day) this.butterfly(sc, s, dt);
    if (typeof Paws84!=='undefined') Paws84.tick(sc,dt);
    const hidden = c.und || c.box || c.hidden || c.bed || c.climb || c.jump || c.spin !== undefined ||
      (c.pose && c.pose !== 'loaf') || c.greet82;
    s.target = hidden ? null : this.attend(sc, s);
    const tense = c.senses81?.tense || c.rig?.danger;
    s.mood = tense ? 'alert' : s.target?.kind === 'meiling' ? 'trust' : s.target ? 'curious' : 'rest';
    const close = day && sc.meiling && !sc.meiling.hidden && !sc.meiling.moving &&
      Math.hypot(sc.meiling.x-c.x, sc.meiling.y-c.y) <= TS * 1.24;
    if (hidden || c.moving || c.top || c.tight || c.carry.length || tense || c.senses81?.shake ||
        c.senses81?.sniff || (sc.hide && !sc.hide.done) || (s.act?.friend && !close)) {
      s.still = s.near = 0; s.act = null;
      return;
    }
    s.still += dt; s.near = close ? s.near + dt : 0;
    if (s.act) {
      const a = s.act;
      a.t += dt;
      if (a.friend && a.t >= .53 && !a.met) {
        a.met = true; s.affection = 19;
        const points = Bond82.gain(sc,'hua',3);
        sc.meiling.setEmote('heart',1.45);
        sc.fx.hearts(c.x,c.y-7,3);
        SFX.play(a.name === 'call' ? 'trill' : 'purr');
        if (points) sc.fx.text(c.x,c.y-14,'好感 +'+points,'#ffb4c4');
      }
      if (a.t >= a.len) { s.act = null; s.still = 0; s.wait = 2.9 + .6*(s.next%3); }
    } else if (s.near >= .55 && !s.affection) {
      const p = Bond82.read(sc,'hua').p, name = p < 12 ? 'call' : p < 24 ? 'rub' : 'snuggle';
      s.act = { name, friend:true, t:0, len:name === 'snuggle' ? 4.8 : 2.5,
        angle:Math.atan2(sc.meiling.y-c.y, sc.meiling.x-c.x) };
    } else if (s.still >= s.wait) {
      const name = this.idle[s.next++ % this.idle.length];
      const len = name === 'belly' ? 4.5 : name === 'chase' ? 3.7 : CCLIP[name].reduce((n,a)=>n+a[0],0);
      s.act = {name, t:0, len, angle:c.rig?.psi ?? Math.PI*.32};
    }
  },
  // 追視有慣性。同樣接近的兩個物體，不會讓眼睛每格左右跳。
  attend(sc, s) {
    const c = sc.cat, day = sc.kind === 'day';
    let best = null, score = 0;
    const see = (obj,kind,x,y,h,weight) => {
      if (!obj || obj.hidden || obj.dead || obj.gone) return;
      const dx = x-c.x, dy = y-c.y, d = Math.hypot(dx,dy)/TS;
      if (!(d < 5.8) || d < .04) return;
      const a = Math.atan2(dy,dx), front = Math.cos(a - (c.rig?.psi ?? DIR_ANG[c.dir] ?? 0));
      const v = weight - d + .52*front + (s.target?.obj === obj ? .72 : 0);
      if (v > score) {
        score = v;
        best = {obj,kind,a,d,up:Math.atan2(h-(c.h || 0)-.48, Math.max(.44,d))};
      }
    };
    for (const p of day ? sc.people || [] : nightFolk(sc)) {
      if (!p || p.hidden) continue;
      const alert = !day && (p.state === 'chase' || p.state === 'alert' || p.susp > .24);
      const m = day && p === sc.meiling;
      see(p, m ? 'meiling' : 'person', p.x, p.y, 1.75, alert ? 10 : (m ? 5 : 3.8) + (p.moving ? 1.5 : 0));
      if (p.shop?.carry?.length && p.moving) see(p.shop,'flower',p.x+(p.dir==='left'?-4.5:4.5),p.y+1.2,.88,5.8);
    }
    if (s.fly && day && s.fly.awake) see(s.fly,'butterfly',s.fly.x,s.fly.y,s.fly.h,5.25);
    for (const b of sc.bubbles || []) if (!b.held) see(b,'bubble',b.x,b.y+6,1.4,6.3);
    for (const o of sc.falls || []) see(o,'toy',o.x*TS,o.z*TS,o.y,8.5);
    for (const a of [sc.dog, sc.orange, sc.rival]) if (a?.moving) see(a,'pet',a.x,a.y,.5,4.7);
    return best;
  },
  look(c,r,q,psi,opt,walking) {
    const s = c.life83, u = s.target, sense = c.senses81;
    if (s.act || c.play || c.jump || c.climb || c.greet82 || c.box || c.und || c.spin !== undefined ||
        (c.pose && c.pose !== 'loaf') || sense?.sniff || sense?.shake || r.landT || r.rise>0) return;
    if (sense?.tense || s.mood === 'alert') {
      q.pu = 1; q.ef = .38; q.tb = .08; q.tk = .16;
      q.ty = .24*Math.sin(9*s.time);
      if (sense?.ear == null) q.el = q.er = .81;
    }
    if (!u || psi === undefined) return;
    const delta = wrapA(u.a - psi), abs = Math.abs(delta), dir = Math.sign(delta);
    const calm = s.mood === 'trust', curious = s.mood === 'curious';
    const gain = (walking ? (c.running ? .24 : .52) : 1)*(c.carry.length ? .44 : 1);
    const side = clamp(wrapA(u.a-r.psi-r.q.hy),-1.1,1.1);
    if (abs < 2.45) {
      // 眼球先追上，脖子、肩膀再接力。叼著花時保留低頭和咬合動作。
      delete q.look; q.lookup = (q.lookup || 0)*(1-gain);
      q.gx = clamp(.42*Math.sin(delta)+side*.84,-1,1);
      q.gy = clamp(u.up*1.56,-.96,.95);
      q.hy = lerp(q.hy || 0,clamp(delta*.88,-1.72,1.72),gain);
      q.ny = lerp(q.ny || 0,clamp(delta*.45,-.8,.8),gain);
      q.cam = (q.cam || 0)*(1-gain);
      if(!c.carry.length) q.hp = lerp(q.hp || 0,clamp(u.up*.65,-.45,.62),gain);
      q.hr = (q.hr || 0) + (u.kind==='butterfly' ? .20 : .085)*Math.sin(delta*1.6)*gain;
      if (!walking) opt.still = true;
      Object.assign(opt.direct || (opt.direct={}),{gx:27,gy:27,pu:9});
    }
    if (calm || curious) {
      if (sense?.ear == null) {
        const ear = clamp(delta*.65,-.92,.92);
        q.er = clamp(.05+ear,-.29,1.3); q.el = clamp(.05-ear,-.29,1.3);
      }
      q.pu = calm ? .65 : .89 + .09*Math.sin(s.time*4);
      if (!walking) {
        q.ef = calm ? .08 : -.04;
        q.tb = calm ? 1.24 : .73;
        q.tk = calm ? .83 : .4;
        q.ty = Math.sin(s.time*(calm ? 2.4 : 5.7))*(calm ? .45 : .20) - dir*.16;
        q.eo = calm ? .93 : 1.1;
        q.lid = calm ? .16 : .03;
      }
    }
  },
  perform(a, side) {
    const t=a.t, rest=side>0?.62:Math.PI-.62, opt={k:1.2}, name=a.name;
    let goal, psi=rest;
    if (name==='flutter85')return Ambient85.flutter(a);
    if (name === 'chase') {
      const u = smooth(clamp((t-.45)/2.65,0,1));
      psi = a.angle + 2*TAU*u;
      if (t < .45 || t > 3.1) {
        goal = cposeQ(t < .45 ? 'crouch' : 'stand',{hy:1.2, ny:.57, hp:-.15, pu:1, gx:.93, ty:1.1, tb:.7, flick:1});
      } else {
        goal = gaitSpin(u*8.5,{gx:.91,gy:-.3,tk:.4,smile:.32});
        opt.moving=true; opt.direct=LAY_RATE;
      }
      opt.turn=27; opt.chase83=true;
    } else if (name === 'call') {
      psi = a.angle;
      goal = cposeQ('sit',{ cam:0, hp:.52, np:1.09, gy:.7, pu:.82, er:-.15, el:-.15,
        eo:t>.6 && t<1.2 ? .06 : 1, arc:.5, mo:keyW([[0,0],[.42,.13],[.7,1],[1.1,0],[1.45,.67],[1.88,0],[2.5,0]],t),tb:1,tk:.52 });
    } else if (name === 'rub' || (name === 'snuggle' && t < 1.85)) {
      const u = Math.sin(t*4.3);
      psi = a.angle - .18 * side;
      goal = cposeQ('rub',{cx:8.3+1.8*u,cz:1.5*u,yc:u*.31,ny:.48*u,hr:.38+.38*u, hp:.12+.15*u,
        eo:.03,arc:.55,smile:.8,cam:0,pu:.56,er:.5,el:.28,tb:1.39+.05*Math.cos(27*t),tk:.84,ty:.4*u});
    } else if (name === 'belly' || name === 'snuggle') {
      psi=side>0?.32:Math.PI-.32;
      const v = t-(name==='snuggle'?1.85:0), w=Math.sin(v*5.4), k=Math.sin(v*9);
      const flip=smooth(clamp(v/.78,0,1))*smooth(clamp((a.len-t)/.72,0,1));
      const tilt = -.64 - flip*2.17;
      goal = rollPose(tilt+.23*w,tilt-.26*w,{ leg:{a:[k,1.6*k,0],b:[-k,-1.6*k,0],d:[w,0,0],e:[-w,0,0]},
        head:[.08*w,0,.17*k], q:{smile:.62,eo:.14+.13*w,arc:.48,pu:.65,ty:.56*w,tb:.31+.17*k} });
      opt.direct=LAY_RATE;
    } else {
      // 使用遊戲的原始骨架片段，以場景秒數取樣，不搶走劇情或相簿的播放指標。
      let at=t;
      for (const [duration,pose,detail,o] of CCLIP[name]) {
        if (at < duration) {
          goal = cposeQ(pose,typeof detail === 'function' ? detail(at,t) : detail);
          goal.shakeTime83=at;
          opt.k = o?.k || 1;
          break;
        }
        at-=duration;
      }
    }
    if(goal && typeof Ambient85!=='undefined')Ambient85.detail(a,goal,opt);
    return {goal:goal || cposeQ('sit'), psi, opt};
  },
  // 花架和貓咪附近輪流停留。振翅時上下浮動，收翅後在花瓣上歇腳。
  butterfly(sc,s,dt) {
    const c=sc.cat, t=s.time;
    const f=s.fly || (s.fly={x:c.x+(c.x>7*TS?-16:16),y:c.y+6,h:.93,age:9,trip:0});
    if(f.play85)return;
    f.age+=dt;
    if (f.age>5.4) {
      const list=sc.displays || [], pot=list.length && f.trip%2 ? list[(f.trip>>1)%list.length] : null;
      f.from=[f.x,f.y,f.h];
      f.to=pot ? [pot.x,pot.y,(pot.h||.6)+.29] :
        [clamp(c.x+(c.x>7*TS?-1:1)*TS*1.25,TS,13*TS),clamp(c.y+TS*.85,4*TS,13.8*TS),.86];
      f.trip++; f.age=0;
    }
    const u=smooth(clamp(f.age/3.9,0,1)), flutter=Math.sin(Math.PI*u);
    const gain=f.resume85===undefined?1:smooth(clamp((t-f.resume85)/.68,0,1));
    const drift=gain*(f.trip%2 ? 1 : 1-u);
    f.x=lerp(f.from[0],f.to[0],u)+Math.sin(t*2.74)*drift*7;
    f.y=lerp(f.from[1],f.to[1],u)+Math.sin(t*4.5)*drift*2.2;
    f.h=lerp(f.from[2],f.to[2],u)+flutter*.48+drift*(.14*Math.sin(4*t)+.041*Math.sin(13*t));
    f.x=clamp(f.x,1.3*TS,13.7*TS);f.y=clamp(f.y,4.2*TS,15.7*TS);
    f.awake=drift>.025;
    f.phase=f.awake ? Math.round((.5+.5*Math.cos(33*t))*9) : 2;
  },
  wings:[],
  wing(i) {
    if (this.wings[i]) return this.wings[i];
    const img=makeCanvas(96,80), g=img.getContext('2d');
    g.translate(48,41); g.rotate(-.24);
    g.lineWidth=3.2; g.lineJoin='round'; g.lineCap='round'; g.strokeStyle='#462b4d';
    for (const sign of [-1,1]) {
      g.beginPath();g.moveTo(0,-9);g.quadraticCurveTo(0,-18,sign*9,-22);g.stroke();
      g.save();g.scale(sign*(.27+i*.077),1);
      g.fillStyle='#438f94';
      g.beginPath();g.moveTo(1,0);g.bezierCurveTo(34,-11,43,15,21,25);
      g.quadraticCurveTo(6,32,1,8);g.fill();g.stroke();
      g.fillStyle='#b1f8da';g.beginPath();g.ellipse(18,12,9,5,.35,0,TAU);g.fill();
      g.fillStyle='#ff914b';
      g.beginPath();g.moveTo(1,1);g.bezierCurveTo(7,-23,42,-43,42,-21);
      g.bezierCurveTo(39,-1,22,9,1,4);g.fill();g.stroke();
      g.fillStyle='#ffe399';g.beginPath();g.ellipse(20,-10,14,6,-.72,0,TAU);g.fill();
      g.fillStyle='#fffee8';
      for (const [x,y] of [[32,-21],[35,-14],[31,-7],[26,17]]) {
        g.beginPath();g.arc(x,y,2.4,0,TAU);g.fill();
      }
      g.restore();
    }
    g.fillStyle='#34253c';g.beginPath();g.ellipse(0,1,3.8,14,0,0,TAU);g.fill();
    return this.wings[i]=img;
  },
  drawFly(F,f) {
    if(!GL3.frugal83 && f.clock85!==undefined && typeof Ambient85!=='undefined')return Ambient85.fly(F,f);
    const b=pushSprite(F.sprites,{img:this.wing(f.phase), w:.46,h:.383,ax:.5},f.x,f.y,
      {lift:f.h*Math.cos(R3.pitch)-.17,minLight:[.94,.83,.7],unlit:.42});
    if (b) b.noShadow=true;
  },
  // 休息室用獨立骨架，不替換主角的毛色、衣物或姿勢。x 為身體中心，y 為腳底。
  guests:new WeakMap(),
  laurel(g,x,y,height,t,pose='sit') {
    const coat=this.laurelCoat || (this.laurelCoat=Object.assign(catCoat({
      out:'#644458',fur:'#fff5e3',furL:'#fffdf2',furD:'#d4b9a9',stripe:'#cc9346',
      cream:'#fffcef',creamS:'#e7cfb5',spine:'#eed6aa',ear:'#ee9790',earB:'#edb25a',
      inner:'#b45c61',nose:'#ee8d78',noseD:'#884956',tip:'#eca943',tailC:'#fff0cc',
      eye:'#86f6bf',eyeD:'#167674',rim:'#472d3b',brow:'#ffdead',sole:'#e1ba85'
    }),{key:'laurel83'}));
    let r=this.guests.get(g);
    if (!r) { r=new CatRig({long:true}); this.guests.set(g,r); }
    const dt=t-r.last83, active=['sit','stand','loaf'].includes(pose);
    const q=cposeQ(pose, active ? {cam:.79,pu:.73,hp:.025+.068*Math.sin(1.5*t),
      gx:.42*Math.sin(t*1.25),hr:.09*Math.sin(1.1*t), smile:.24,ty:.78+.21*Math.sin(t*1.7)} :
      pose==='groom' ? {lick:1} : pose==='rub' ? {hr:.31*Math.sin(4*t),eo:.04,arc:.47} : {});
    const psi=pose==='sleep'?.48:.91;
    if (!(dt>=0 && dt<.5)) { r.snap(q,psi); r.q.long=1; }
    else if (dt>0) r.step(dt,q,{psi});
    r.last83=t;
    const [J,Q]=r.solve(), oldInk=RIG_INK;
    g.save();
    try {
      g.translate(x,y-height*.043);g.scale(height/35,height/35);
      drawCatRig(g,J,Q,{coat,ink:.62,det:2});
      // 一彎新月、兩枝金桂，跟著頭頂轉動。
      const p=J.hj(0,5.4,3.6), right=J.hj(-1,5.4,3.6);
      g.translate(p[0],p[1]);g.rotate(Math.atan2(right[1]-p[1],right[0]-p[0]));
      g.lineJoin='round';g.lineCap='round';g.lineWidth=.20;g.strokeStyle='#8f542d';
      for (const sign of [-1,1]) {
        g.save();g.scale(sign,1);
        g.beginPath();g.moveTo(.3,.3);g.quadraticCurveTo(3.2,.9,4.8,-1.8);g.stroke();
        for (let i=0;i<3;i++) {
          g.save();g.translate(1.35+i*1.02,.36-i*i*.22);
          g.rotate(-.71-.21*i);
          for (const k of [-1,1]) {
            g.fillStyle=k>0?'#efb04d':'#ffe68e';g.beginPath();g.ellipse(.66,k*.45,.91,.38,.58*k,0,TAU);g.fill();g.stroke();
          }
          g.restore();
        }
        g.restore();
      }
      g.fillStyle='#ffdf73';g.beginPath();g.moveTo(.65,-3.04);
      g.bezierCurveTo(-2.4,-3.19,-2.25,1,.33,.77);
      g.quadraticCurveTo(1.68,.63,1.73,-.78);
      g.bezierCurveTo(.2,.46,-1.52,-1.74,.65,-3.04);g.fill();g.stroke();
      g.fillStyle='#92f5d5';g.beginPath();g.ellipse(0,1,.56,.76,0,0,TAU);g.fill();g.stroke();
    } finally { g.restore(); RIG_INK=oldInk; }
  }
};
// 沒有立體場景時仍用同一套骨架與蝴蝶，維持原本的碰撞及繪製順序。
if (typeof Cat!=='undefined') {
  const oldDraw83=Cat.prototype.draw;
  Cat.prototype.draw=function (g) {
    const s=this.life83;
    if (!s || R3.on) return oldDraw83.call(this,g);
    if (G.scene?.cat===this && G.scene.play84) Paws84.flat(g,G.scene);
    if (!this.play && !this.box && !this.und && !this.carry.length && !this.climb && !this.bed) {
      const coat=coatNow(), rig=catRigOf(this,coat);
      rig.long=coat.long;rig.danger=catDanger(this);
      catSense81(this,homeLive(),rig);
      rig.drive(this);
      shadow(g,this.x,this.y,12);
      // 舊式地圖只有十多像素高，縮小畫布並限制重繪頻率。
      const cv=rig.flat83 || (rig.flat83=makeCanvas(164,136));
      if (rig.ink83===undefined || Math.abs(rig.t-rig.ink83)>=1/24) {
        const [J,q]=rig.solve(), ctx=cv.getContext('2d');
        ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
        ctx.setTransform(2,0,0,2,82,86);
        drawCatRig(ctx,J,q,{coat,gear:catGearFor(G.run),ink:.8,det:1});
        rig.ink83=rig.t;
      }
      g.save();
      if(catInvPulse(this))g.globalAlpha=.55+.3*Math.sin(this.t*20);
      g.drawImage(cv,this.x-20.5,this.y-21.5-(this.hop||0)-(s.act?.lift||0)*TS,41,34);
      g.restore();
    } else oldDraw83.call(this,g);
    if (s.fly) g.drawImage(Life83.wing(s.fly.phase),s.fly.x-3,s.fly.y-s.fly.h*TS-2.5,6,5);
  };
}
