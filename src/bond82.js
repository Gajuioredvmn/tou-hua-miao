// 好感和劇情隨存檔走。地圖上的短暫招呼、相簿裡的骨架都不寫進存檔。
const Bond82 = {
  cast: {
    hua: ['踩花毯', '墊上有個小爪印。美玲拿尺一量，剛好跟花喵的右前腳一樣大。',
      '花喵每天把花毯往門邊拉一點。今天，美玲終於發現牠是想曬那一小格太陽。',
      '新花毯鋪好了。舊的那張呢？美玲把它縫成兩個靠枕，一大一小，擺在同一張椅子上。'],
    orange: ['碰拳', '橘貓在櫃台下伸出一隻腳。花喵跟著伸手，肉球輕輕碰了一下。',
      '雨聲蓋過腳步。拐角伸出一隻橘色的腳掌，花喵馬上就知道，可以走了。',
      '打烊後，美玲也把拳頭伸到櫃台下。兩隻小腳掌一起靠上去。現在她也懂暗號了。'],
    calico: ['尋花香', '三花總愛聞空花瓶。美玲把瓶口湊近鼻子，只聞到一絲桂花香。',
      '牠循著那股甜味，在抽屜深處扒出一只舊香包。布角繡著美玲小時候的名字。',
      '美玲換上新摘的桂花，把香包掛在門邊。三花一聽見鈴響，就知道那陣甜風要來了。'],
    black: ['慢眨眼', '小黑躲在花架底下，只露出兩隻眼睛。花喵眨了眨眼，牠也回了一下。',
      '今天小黑把前腳伸出了陰影。店裡來了客人，牠只眨眨眼，沒有躲回去。',
      '最後一盞燈熄了，小黑走過整間花店，趴到花喵身旁。這一次，牠放心地閉上了眼睛。'],
    ginger: ['伸懶腰', '大橘霸佔了最寬的窗台。每次伸懶腰，爪尖都要碰到兩邊才肯停。',
      '今天牠只伸了一隻腳。另一邊，花喵正枕著牠的前腿睡得香甜。',
      '窗邊多了一塊木板。大橘試著伸展，再往旁邊挪了半步，替花喵留出兩隻腳的位置。'],
    white: ['蹭臉頰', '每個離店的客人，褲腳都黏著一根白毛。小白負責送客，送得很認真。',
      '一位老奶奶今天沒進門。小白溜到門外，輕輕蹭著她膝上的舊毛毯。',
      '老奶奶笑著送來一條手織的小毛毯。小白在上面滾了兩圈，算是親手簽收了。'],
    grey: ['核花單', '阿灰把一張花單從廢紙簍撥了出來。上面只有一行小字，星期三，向日葵。',
      '星期三到了。阿灰叼著紙條，等到穿黃色雨衣的小女孩放學經過。',
      '小女孩接過那枝向日葵，在紙條背面畫了一隻灰貓。阿灰把第一張回信收在帳本裡。'],
    coal: ['巡巷口', '煤炭每晚都在巷口等，尾巴尖不時掃過地上的粉筆線。',
      '粉筆線一路延伸到隔壁巷。盡頭的小紙箱裡，三隻小貓正睡成一團。',
      '煤炭領著三條小尾巴回到店門前。美玲把紙箱墊上軟布，門口的粉筆線也擦掉了。']
  },
  valid(book) {
    const obj = x => x && typeof x === 'object' && !Array.isArray(x);
    return !!obj(book) && Object.entries(book).every(([id,s]) =>
      Object.prototype.hasOwnProperty.call(this.cast,id) && obj(s) && Object.keys(s).length === 3 &&
      Number.isInteger(s.p) && s.p >= 0 && s.p <= 48 && Number.isSafeInteger(s.day) && s.day >= 0 &&
      Number.isInteger(s.mask) && s.mask >= 0 && s.mask <= 15);
  },
  wet(run) { return clamp(run.wet82 || 0,0,1); },
  friends(run) {
    return [{id:'hua',name:'花喵',unlocked:true},...catNotes81(run)];
  },
  day(sc) { return ((sc.run.month || 1) - 1) * 4 + (sc.n || 1); },
  read(sc,id) {
    const day = this.day(sc), saved = sc.run.bond82?.[id];
    return saved?.day === day ? saved : {p:saved?.p || 0, day, mask:0};
  },
  gain(sc,id,index) {
    const f = this.friends(sc.run).find(m=>m.id===id);
    if (!f?.unlocked || !Number.isInteger(index) || index < 0 || index > 3) return 0;
    const old=this.read(sc,id), bit=1<<index;
    if (old.mask & bit || (index === 2 && old.p < 12) || old.p >= 48) return 0;
    const points=Math.min(48-old.p,[6,8,10,4][index]);
    const book=sc.run.bond82 || (sc.run.bond82={});
    book[id]={p:old.p+points,day:old.day,mask:old.mask|bit};
    return points;
  },
  // 兩貓各自轉頭，脖子的長度由鼻尖間距決定。走動或有人靠近馬上放手。
  greetPose(g) {
    const u = smooth(clamp(g.t/.48,0,1)) * smooth(clamp((1.85-g.t)/.45,0,1));
    const pose={ n:'stand', psi:g.angle, k:1.6, turn:14, o:{
      np:.61-u*.26, hp:-.13, hr:.18*u*Math.sin(5*g.t), cam:.02, eo:1-.94*u,
      arc:.4, smile:.62*u, nl:clamp(g.d/(2*PAW_PX)-16.2,5.8,10.6),
      cx:lerp(7.6,clamp(g.d/(2*PAW_PX)-14.6,3.8,7.6),u), tb:1.28, ty:Math.sin(4*g.t)*.36, sniff:u
    }};
    return typeof Paws84==='undefined'?pose:Paws84.rub(g,pose);
  },
  clear(sc) {
    const g = sc.hello82;
    if (g) { g.mate.greet82 = sc.cat.greet82 = null; sc.hello82=null; }
    sc.still82=0;
  },
  tick(sc,dt) {
    if (!sc || !sc.cat || !sc.run || !['day','night'].includes(sc.kind) || G.paused) return;
    // 白天是新場景的新骨架，從前晚帶回的濕度繼續晾乾，睡在窩裡也算。
    if (sc.kind==='day' && sc.run.wet82>0 && sc.mode==='play') {
      sc.run.wet82=Math.max(0,sc.run.wet82-.085*dt);
    }
    const c=sc.cat, g=sc.hello82;
    sc.helloCD82=Math.max(0,(sc.helloCD82 || 0)-dt);
    if (sc.mode!=='play' || sc.zone || sc.focus || sc.cutin || sc.hide&&!sc.hide.done || c.moving || c.play || c.jump || c.top || c.und || c.climb || c.box ||
        c.bed || c.carry.length || c.spin!==undefined || (c.pose && c.pose!=='loaf') || Film.on ||
        c.senses81?.tense || c.senses81?.shake || c.senses81?.sniff || c.rig?.danger) {
      this.clear(sc); return;
    }
    if (g) {
      if (g.mate.state && (g.mate.state!=='follow' || g.mate.warn || g.mate.jump)) { this.clear(sc); return; }
      g.t+=dt;
      if (g.t>=2.54) { this.clear(sc); return; }
      c.greet82.t=g.mate.greet82.t=g.t;
      if (g.t>=.8 && !g.met) {
        g.met=true; const n=this.gain(sc,g.id,3);
        if(g.id==='orange') {g.mate.tag84=3.6;g.mate.pounce84=false;}
        sc.fx.hearts(g.x,g.y-6,3);
        SFX.play('trill');
        if (n) sc.fx.text(g.x,g.y-12,'好感 +'+n,'#ffb4c4');
      }
      return;
    }
    sc.still82=(sc.still82 || 0)+dt;
    if (sc.still82<.48 || sc.helloCD82 || sc.still82>3) return;
    const greet=(id,mate,x,y)=>{
      const d=Math.hypot(x-c.x,y-c.y);
      if (d<7.9 || d>11.8) return false;
      const angle=Math.atan2(y-c.y,x-c.x);
      c.greet82={id,angle,d,t:0}; mate.greet82={id,angle:angle+Math.PI,d,t:0,mate:true};
      sc.hello82={id,mate,x:(x+c.x)/2,y:(y+c.y)/2,t:0};
      sc.helloCD82=8;
      return true;
    };
    const o=sc.orange;
    if (o && !o.busy && o.state==='follow' && !o.moving && !o.warn && !o.jump && !o.beh && !o.ws && !o.carry.length && (o.h || 0)<0.05)
      greet('orange',o,o.x,o.y);
    if (sc.kind==='day' && !sc.hello82) {
      gangMembers(sc.run).some((m,i)=>{
        const st=sc.run.gang[m.id];
        if (st.away || st.caught || sc.play84?.cats[m.id]?.busy || (st.target==='shop' && catCornerLv(sc.run))) return false;
        const [x,z]=GANG_SPOTS[i];
        return greet(m.id,m,x*TS,z*TS);
      });
    }
  },
  // 相簿背景只畫一次。把鮮色留在四周，臉和鼻子的位置保持亮而安靜。
  room() {
    const cv=makeCanvas(720,310),g=cv.getContext('2d');
    const ellipse=(x,y,w,h,a,col)=>{
      g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=col;g.fill();
    };
    const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
    const sky=g.createLinearGradient(0,0,0,235);
    sky.addColorStop(0,'#bbdcd8');sky.addColorStop(.7,'#fff3c9');sky.addColorStop(1,'#fed498');
    box(0,0,720,238,sky);
    for(let i=0;i<38;i++)ellipse(i*21,185+Math.sin(i*7)*22,36,52,0,i%2?'#efc89440':'#b1ba8745');
    for(let i=0;i<42;i++)ellipse(i*79%720,i*61%195,4+i%9,4+i%9,0,'#fffef44a');
    for(const x of [8,166,547,704]){
      box(x-4,0,26,228,'#b9796045'); box(x,0,14,228,'#d99f73');box(x+1,0,5,228,'#f4cb99');
    }
    box(0,197,720,34,'#efa96f');box(0,197,720,7,'#ffd999');box(0,220,720,9,'#b16e54');
    box(0,229,720,81,'#e29f70');
    for(const y of [229,253,285]){
      box(0,y,720,3,'#ca845f');box(0,y+3,720,2,'#ffc68f');
    }
    ellipse(365,272,227,34,0,'#ac574f');ellipse(365,269,222,33,0,'#f3b893');
    ellipse(365,269,207,29,0,'#c76865');ellipse(365,269,190,24,0,'#e77f72');
    for(let i=0;i<38;i++)ellipse(365+200*Math.cos(i*TAU/38),269+26*Math.sin(i*TAU/38),5,2,0,'#ffce94');
    for(const [x,y,k] of [[62,219,1.15],[662,245,1.32]]) {
      g.save();g.translate(x,y);g.scale(k,k);
      ellipse(0,0,58,8,0,'#92564445');
      for(let i=0;i<15;i++){
        const a=i*2.4,dx=Math.sin(a)*(30+i*2),dy=-63-Math.cos(a)*29;
        ellipse(dx,dy,15,38,Math.sin(a)*.95,['#356e65','#639883','#8bac69'][i%3]);
        if(i%3)continue;
        for(let j=0;j<6;j++){
          const t=j*TAU/6;
          ellipse(dx+15*Math.sin(t),dy-21+15*Math.cos(t),9,14,-t,i%2?'#fff2d6':'#f59681');
        }
        ellipse(dx,dy-21,10,10,0,'#efb451');
      }
      g.fillStyle=x<360?'#558782':'#c76c55';
      g.beginPath();g.moveTo(-39,-48);g.lineTo(-30,-3);g.quadraticCurveTo(0,5,30,-3);g.lineTo(39,-48);g.fill();
      box(-43,-54,86,14,x<360?'#7aaba0':'#e99168');box(-38,-39,76,4,'#854a4948');
      g.restore();
    }
    for(const x of [48,90,646,682]){
      for(let i=0;i<(x%5)+4;i++)ellipse(x+Math.cos(i*4)*10,i*12,19,9,Math.sin(i*4),i%2?'#669680':'#528276');
    }
    return cv;
  },
  // 相簿用獨立骨架，暫停時也能搖尾巴，不共用地圖上同伴的動作計時器。
  open(back) {
    const sc=G.scene,run=G.run,all=this.friends(run),available=all.filter(m=>m.unlocked);
    let f=available[0], rig, coat, game=null, until=0, last=0, pulse=0, lastPose='sit';
    const tabs=all.map(m=>'<button type="button" data-friend="'+m.id+'" '+(m.unlocked?'':'disabled style="opacity:.47"')+'>'+m.name+'</button>').join('');
    UI.modal(`<h2>貓咪相簿</h2>
      <div class="nav81" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">${tabs}</div>
      <h3 data-bond-title></h3>
      <div style="position:relative;border-radius:16px;overflow:hidden;margin-top:7px;background:radial-gradient(ellipse at 46% 80%,#ffedcf,#dea689)">
        <canvas width="720" height="310" style="display:block;width:100%;height:auto" aria-hidden="true"></canvas>
        <button data-hit hidden style="position:absolute;transform:translate(-50%,-50%);touch-action:manipulation;width:46px;height:46px;border:0;padding:0;border-radius:50%;background:radial-gradient(circle,#ffd88abf 36%,white 38%,white 42%,#82483aa6 45%,transparent 49%);color:#42202b;font-size:16px;cursor:pointer"></button>
      </div>
      <p data-bond-status role="status" style="min-height:2.8em"></p>
      <div class="nav81" style="margin:6px 0">${[0,1,2].map(i=>'<button type="button" data-bond="'+i+'"></button>').join('')}</div>
      <details><summary style="cursor:pointer;color:var(--lamp)">一起的故事</summary><div data-bond-stories></div></details>
      <small data-habit84></small>
      <small>每天第一次完成各項互動可增加好感。在夥伴前停一下會碰鼻互蹭，靠近美玲會撒嬌。</small>`,
      [{label:'返回',primary:true,onClick:back}],{cls:'folio81',pause:true,cancel:0});
    const root=UI.cardEl, find=q=>root.querySelector(q);
    const cv=find('canvas'),ctx=cv.getContext('2d'), hit=find('[data-hit]'),status=find('[data-bond-status]');
    const room=this.room();
    const acts=[...root.querySelectorAll('[data-bond]')],details=find('details'),thresholds=[6,18,40];
    const refresh=()=>{
      const s=this.read(sc,f.id),text=this.cast[f.id],labels=['摸下巴','逗貓玩',text[0]];
      find('[data-bond-title]').textContent=f.name+'　'+['初見','熟悉','親近','心有靈犀'][thresholds.filter(t=>t<=s.p).length]+'　♥ '+s.p+' / 48';
      for (const b of root.querySelectorAll('[data-friend]')) b.setAttribute('aria-pressed',String(b.dataset.friend===f.id));
      for (const [i,b] of acts.entries()) {
        b.disabled=i===2 && s.p<12;
        b.style.opacity=b.disabled?'.62':'1';
        b.setAttribute('aria-pressed',String(game?.kind===i));
        b.textContent=labels[i]+(b.disabled?' · 12♥':s.mask & (1<<i)?' ✓':'');
      }
      find('[data-habit84]').textContent=Paws84.habits[f.id] || '';
      const count=thresholds.filter(t=>t<=s.p).length;
      find('summary').textContent='一起的故事　'+count+' / 3';
      find('[data-bond-stories]').innerHTML=thresholds.map((n,i)=>'<p>'+(n<=s.p?text[i+1]:'♡ 好感 '+n+' 時解鎖')+'</p>').join('');
    };
    const select=m=>{
      f=m; game=null; until=0; hit.hidden=true; details.open=false;
      const member=GANG.find(x=>x.id===f.id);
      coat=member?coatOf(member.pal):f.id==='orange'?coatOf(ORANGE_PAL):coatNow();
      rig=new CatRig({long:coat.long}); rig.snap(cposeQ('sit',{cam:.72}),1.04);
      status.textContent=this.read(sc,f.id).p<12 ? '跟著提示點三次。好感 12 時解鎖「'+this.cast[f.id][0]+'」。' : '要一起玩「'+this.cast[f.id][0]+'」嗎？點選互動，跟著提示點三次。';
      refresh();
    };
    for (const b of root.querySelectorAll('[data-friend]')) b.onclick=()=>{
      const m=available.find(x=>x.id===b.dataset.friend); if (m) select(m);
    };
    const targets=()=>{
      if (!game) return;
      const kind=game.kind,i=game.i;
      const [x,y]=kind===0?[[50,50],[53,52],[49,51]][i]:kind===1?[[23,34],[77,46],[52,22]][i]:
        this.spots[f.id][i];
      const prompt=kind===0?'輕點下巴':kind===1?'移動逗貓花':this.cast[f.id][0];
      hit.hidden=false; hit.style.left=x+'%'; hit.style.top=y+'%';
      hit.textContent=kind===1?'✿':kind===2?'✦':'♡';
      hit.setAttribute('aria-label',prompt+'，第 '+(i+1)+' 次');
      status.textContent=prompt+'　'+(i+1)+' / 3　點一下發亮的圈圈。';
      game.x=x;
    };
    for (const [i,b] of acts.entries()) b.onclick=()=>{
      if (b.disabled) return;
      game={kind:i,i:0};until=0;targets();refresh();hit.focus({preventScroll:true});
    };
    hit.onclick=()=>{
      if (!game) return;
      pulse=performance.now()+430;
      SFX.play(game.kind===1?'trill':'purr');
      if (++game.i<3) {targets();return;}
      const old=this.read(sc,f.id).p, n=this.gain(sc,f.id,game.kind);
      if (n) {
        const save=loadSave();
        if (save && save.run.month===run.month && save.n===sc.n) Vault81.patch(run,['bond82']);
      }
      const i=thresholds.findIndex(t=>old<t && t<=old+n);
      lastPose=game.kind===2?this.special[f.id]:'rub';
      until=performance.now()+1800;
      const from=acts[game.kind]; game=null; hit.hidden=true; refresh();from.focus({preventScroll:true});
      status.textContent=(n?'好感 +'+n+'　':'')+(i>=0?this.cast[f.id][i+1]:n?'牠用額頭輕輕頂了你一下。':'牠還想再玩一次。');
    };
    select(f);
    const draw=now=>{
      if (!cv.isConnected || !UI.modalOpen) return;
      requestAnimationFrame(draw);
      if (now-last<48) return;
      const dt=clamp((now-last)*.001,.001,.08); last=now;
      const kind=game?.kind, a=game?(game.x-50)/32:0, pet=kind===0 || now<pulse && !game;
      const pose=kind===2?this.special[f.id]:kind===1?'wiggle':now<until?lastPose:'sit';
      const q=cposeQ(pose,{cam:.76,hr:pet?.28*Math.sin(now*.009):a*.2,smile:pet?.85:.28});
      if (pet) Object.assign(q,{eo:.04,arc:.54,hp:.24,ty:.7});
      else if (game) {
        q.look=a*.7; q.pu=.9; q.gx=a;
        if (kind===1) {q.wig=1; q.hp=.37; q.ay=now<pulse?5.2:0;}
        if (kind===2) {
          if (f.id==='orange') {q.ax=12;q.ay=7.8;q.wa=.64;}
          if (f.id==='hua') {q.ay=1.1+1.1*Math.sin(now*.013);q.by=2.2-q.ay;}
          if (f.id==='black'||f.id==='white') q.eo=now<pulse?.03:.71;
          if (f.id==='calico') q.sniff=1;
        }
      }
      rig.step(dt,q,{psi:1.04,k:1.35});
      const [J,Q]=rig.solve();
      ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(room,0,0);
      for (let i=0;i<9;i++) {
        const x=(i*137+now*.014)%720,y=166-((now*.017+i*93)%160)+5*Math.sin(i+now*.0016);
        ctx.fillStyle='#fffce6b0';ctx.beginPath();ctx.arc(x,y,2+i%3,0,TAU);ctx.fill();
      }
      ctx.fillStyle='#713d3b30';ctx.beginPath();ctx.ellipse(355,265,145,19,0,0,TAU);ctx.fill();
      ctx.setTransform(7.32,0,0,7.32,338,263);
      drawCatRig(ctx,J,Q,{coat,det:2,ink:.65});
      if (now<until || now<pulse) {
        ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#b84b64';ctx.font='42px sans-serif';
        ctx.fillText('♥',500,90+10*Math.sin(now*.009));
      }
    };
    requestAnimationFrame(draw);
  },
  special:{hua:'loaf',orange:'sit',calico:'sniff',black:'crouch',ginger:'bow',white:'rub',grey:'sit',coal:'stand'},
  spots:{
    hua:[[42,72],[56,72],[45,72]],orange:[[56,68],[59,55],[58,62]],
    calico:[[35,66],[68,64],[51,69]],black:[[44,36],[59,36],[52,36]],
    ginger:[[50,50],[57,61],[64,71]],white:[[41,43],[56,39],[60,46]],
    grey:[[32,61],[61,64],[72,61]],coal:[[21,44],[53,32],[77,42]]
  }
};
