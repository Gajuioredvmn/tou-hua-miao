// 休息室和花曆是同一個暫停視窗，關閉時不重新結算當天。
const Lounge83={
  open(r,back,tab=0,note=''){
    const S=Season83,s=S.quests(r),season=S.index(r),f=S.festivals[season];
    const replies=S.replies(s).length,total=S.letters.length;
    const next=s.shop===0?4:6;
    const flowers=[...S.festivals.map(f=>f[2]),...S.rare];
    const found=k=>!!(s.found[k]||r.book?.flowers?.[k]);
    const steps=(q,list,label,prize)=>{
      const [name,max]=list[q.i];
      return `<article class="task83"><small>${label}<b>${q.n===max?'已領取':'花章 +'+prize}</b></small>
        <strong>${name}</strong><div class="scale83"><progress max="${max}" value="${q.n}"></progress>${q.n} / ${max}</div></article>`;
    };
    let content='';
    if(tab===0)content=`<div class="fest83">
      <div><small>每月第 1、4 晚</small><h3>${f[0]}</h3><p>在花店南方、路左側的社區花圃找金色光點。親自送回${f[1]}，多得 2 枚花章。</p></div>
      <img src="${G.icons[f[2]]}" alt="${f[1]}"></div>
      ${steps(s.day,S.daily,'今日委託',3)}${steps(s.week,S.weekly,'本週挑戰',8)}
      <p>每晚親自送花回店得 1 枚花章。收工後自動結算，夥伴與自動偷花不計。每日午夜換委託，週一換挑戰，採台灣時間。</p>`;
    if(tab===1)content=`<p>親自帶花回店，隔天就會收到信。每封回信得 1 枚花章，選擇會影響二樓的故事結局。</p>`+
      S.letters.map(([id,who,title,goal,body,a,x,b,y],i)=>{
        const v=s.letters[id]||0;
        return `<details class="mail83" ${v===1?'open':''}><summary>${who}　${title}<small>${['待解鎖','新信','已回覆','已回覆'][v]}</small></summary>
          <p>${v?body:goal+'。'}</p>
          ${v===1?`<div class="choices83"><button data-answer83="${i}-2">${a}</button><button data-answer83="${i}-3">${b}</button></div>`:
            v?`<p class="post83">${v===2?x:y}</p>`:''}</details>`;
      }).join('');
    if(tab===2)content=`<p>已收錄 ${flowers.filter(found).length} / ${flowers.length}　・　點選花朵查看線索</p>
      <div class="catalog83">${flowers.map((k,i)=>`<button data-bloom83="${i}" aria-pressed="false"><img src="${G.icons[k]}" alt="" class="${found(k)?'':'missing83'}"><span>${FLOWERS[k].name}</span><small>${found(k)?'已收藏':i<4?SEASONS[i].name:'未發現'}</small></button>`).join('')}</div>
      <article class="trail83" aria-live="polite"></article>`;
    if(tab===3){
      const end=S.ending(s);
      content=`<canvas width="720" height="448" class="attic83" aria-label="美玲花坊二樓，花喵正在休息"></canvas>
        <div class="stamp83"><strong>${['原來的美玲花坊','花棚與新招牌','二樓貓咪休息室'][s.shop]}</strong><small>${s.shop===2?'已完工':'二樓預覽'}</small></div>
        ${s.shop===2?`<div class="choices83"><button data-play83="rub">摸摸頭</button><button data-play83="groom">洗臉</button><button data-play83="sleep">打個盹</button></div>
          <p class="response83" aria-live="polite">${S.laurel(s)?'月桂來了！每天第一次陪牠玩可得 1 枚花章。':'回覆三封來信，傳說貓「月桂」就會來作伴。'}</p>`:
          `<p>${s.shop?'加蓋二樓，開放窗邊貓窩與互動。':'先換上花棚和木招牌，再加蓋二樓。從夜巷回頭就能看見新店面。'}</p>
          <button class="entry83" data-build83 ${s.stamps<next?'disabled':''}>${s.shop?'加蓋二樓':'翻新店面'}　·　${next} 枚花章${s.stamps<next?'（還差 '+(next-s.stamps)+' 枚）':''}</button>`}
        <article class="ep83"><small>回信 ${replies} / ${total}</small>
        ${end?`<h3>${end[0]}</h3><p>${end[1]}</p>`:'<p>二樓完工並回覆五封信，可以讀到隱藏結局。</p>'}</article>`;
    }
    const count=Object.values(s.letters).filter(v=>v===1).length;
    UI.modal(`<header class="top83"><div><small>美玲花坊　/　${SEASONS[season].name}</small><h2>四季花語</h2></div>
      <b>✿　${s.stamps} 花章</b></header>
      <nav class="tabs83">${['花曆','來信'+(count?'・'+count:''),'花譜','擴建'].map((x,i)=>`<button data-topic83="${i}" aria-pressed="${i===tab}">${x}</button>`).join('')}</nav>
      ${note?`<p role="status" class="seal83">${note}</p>`:''}${content}`,
      [{label:'返回',primary:true,onClick:back}],{pause:true,cls:'journal83',cancel:0});
    const el=UI.cardEl;
    const show=(i,msg)=>this.open(r,back,i,msg);
    const pick=(sel,cb)=>el.querySelectorAll(sel).forEach(b=>b.onclick=()=>cb(b));
    pick('[data-topic83]',b=>show(+b.dataset.topic83));
    pick('[data-answer83]',b=>{
      const [i,v]=b.dataset.answer83.split('-').map(Number),l=S.letters[i];
      UI.confirm('回信給'+l[1]+'？','你選了「'+l[v===2?5:7]+'」。寄出後不能改寫這封信。','寄出','再想想',ok=>{
        if(!ok)return show(1);
        const saved=S.change(r,t=>{if(t.letters[l[0]]!==1)return false;t.letters[l[0]]=v;t.stamps++;return true;});
        show(1,saved?l[v===2?6:8]+'　花章 +1':'未能儲存，請檢查存檔欄位。');
      });
    });
    pick('[data-bloom83]',b=>{
      const i=+b.dataset.bloom83,k=flowers[i],d=FLOWERS[k];
      el.querySelectorAll('[data-bloom83]').forEach(m=>m.setAttribute('aria-pressed',m===b));
      const box=el.querySelector('.trail83');
      box.innerHTML=`<strong>${d.name}　・　${money(d.price)}</strong><p>${d.where||'探索巷子時留意花台。'}</p>${i<4&&found(k)?`<p>${S.festivals[i][6]}</p>`:''}`;
    });
    if(tab===2)el.querySelectorAll('[data-bloom83]')[season].click();
    pick('[data-build83]',()=>UI.confirm(s.shop?'加蓋二樓？':'翻新花店？','這次使用 '+next+' 枚花章，不會動到房租。','施工','取消',ok=>{
      if(!ok)return show(3);
      const saved=S.change(r,t=>{if(t.shop!==s.shop||t.shop===2||t.stamps<next)return false;t.shop++;t.stamps-=next;return true;});
      show(3,saved?'完工了！':'未能儲存，沒有扣除花章。');
    }));
    if(tab===3)this.animate(el,r,s);
  },
  animate(el,r,s){
    const cv=el.querySelector('canvas.attic83'),g=cv.getContext('2d');
    const back=this.room(Season83.index(r)),guest=Season83.laurel(s),coat=coatNow(),rig=new CatRig({long:coat.long});
    rig.snap(cposeQ('sit',{cam:.76}),1.03);
    let pose='sit',until=0,prev=0;
    for(const b of el.querySelectorAll('[data-play83]'))b.onclick=()=>{
      pose=b.dataset.play83;until=performance.now()+4300;
      const today=Season83.indexDay(),old=Season83.make(r);
      let text=({rub:'花喵把整顆頭都靠在你手上。',sleep:'耳朵抖了兩下，房間裡只剩呼嚕聲。',groom:'洗過了左邊，再換右邊。'})[pose];
      if(guest&&old.lounge<today&&Season83.change(r,t=>{t.lounge=today;t.stamps++;return true;})){
        text+='　月桂送你 1 枚花章。';el.querySelector('.top83 b').textContent='✿　'+r.season83.stamps+' 花章';
      }
      el.querySelector('.response83').textContent=text;SFX.play(pose==='sleep'?'trill':'heart');
    };
    const draw=ms=>{
      if(!cv.isConnected||!UI.modalOpen)return;
      requestAnimationFrame(draw);
      if(document.hidden||ms-prev<50)return;
      const t=ms*.001,dt=Math.min(.083,(ms-prev)*.001);prev=ms;
      if(ms>until)pose='sit';
      g.drawImage(back,0,0);
      for(let i=0;i<16;i++){g.fillStyle='#ffe9b596';g.beginPath();g.arc((65*i+ms*.009)%702,44+(137*i+ms*.012)%262,1+i%3,0,TAU);g.fill();}
      const x=guest?244:381,h=guest?154:192,psi=pose==='sleep'?.5:1.03;
      const q=cposeQ(pose,{cam:.76,...(pose==='rub'?{hr:.31*Math.sin(t*5),eo:.04,arc:.48}:pose==='groom'?{lick:1}:pose==='sit'?{hp:.035*Math.sin(2*t),gx:.36*Math.cos(t),ty:.7}:{})});
      rig.step(dt,q,{psi});const [J,Q]=rig.solve();
      for(const px of guest?[x,515]:[x]){g.fillStyle='#6b3c4f56';g.beginPath();g.ellipse(px,369,111,15,0,0,TAU);g.fill();}
      g.save();g.translate(x,361);g.scale(h/35,h/35);drawCatRig(g,J,Q,{coat,det:2,ink:.65});g.restore();
      if(guest)Life83.laurel(g,510,369,161,t,pose);
    };
    requestAnimationFrame(draw);
  },
  room(season) {
    const [cv,g]=cvs(720,448),R=rng(381);
    const box=(x,y,w,h,col,r=0)=>{g.fillStyle=col;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill();};
    const dot=(x,y,a,b,col,ang=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,ang,0,TAU);g.fill();};
    const grad=(y,h,a,b)=>{const d=g.createLinearGradient(0,y,0,y+h);d.addColorStop(0,a);d.addColorStop(1,b);return d;};
    const wood='#774852',gold='#ffcf87',leaf=['#ea8e9d','#6da674','#bc5035','#c9d6e4'][season],light=['#ffd1d0','#b4ca78','#ffba52','#fffaf7'][season];
    box(0,0,720,448,grad(0,332,'#936269','#ffd59d'));
    for(let i=0;i<19;i++){box(i*40,0,2,335,'#7042505a');box(i*40+2,0,1,335,'#fff4c44d');}
    box(92,-27,536,296,wood,24);box(102,-19,516,278,'#f3b379',20);
    box(117,-12,486,259,grad(0,220,['#61689e','#5f93b1','#8d657f','#40597e'][season],'#ffdfb1'),14);
    dot(451,86,60,60,'#fff6dc38');dot(451,86,39,39,'#fff6df');
    for(let i=0;i<60;i++)dot(121+R()*478,12+R()*159,2,2,'#fffcee8d');
    for(let j=0;j<2;j++)for(let x=117;x<600;){
      const w=Math.min(32+R()*49,603-x),y=(j?167:124)+R()*57;
      box(x,y,w,241-y,j?'#4c506e':'#9a8297');
      box(x,y,w,4,j?'#626387':'#ad92a0');
      for(let a=8;a<w-7;a+=14)for(let b=y+10;b<226;b+=21)box(x+a,b,8,13,R()<.4?'#ffdf99':'#4e527344');
      x+=w;
    }
    for(const x of [111,575])for(let i=0;i<47;i++){
      const a=R()*TAU,rx=R()*66;
      dot(x+Math.cos(a)*rx,156+Math.sin(a)*rx,16,11,R()>.44?leaf:light,a);
    }
    for(const x of [109,262,446,600]){box(x,0,14,245,wood);box(x+9,0,5,245,'#ffcb83');}
    box(113,57,500,12,wood);box(86,235,548,15,wood,4);box(77,228,566,13,'#ffd296',4);
    box(0,279,720,169,grad(269,200,'#9a584d','#f0a667'));
    for(const y of [298,325,363,412]){box(0,y,720,2,'#975243');box(0,y+2,720,2,'#ffdc9788');}
    for(let i=0;i<58;i++)dot(R()*720,288+R()*152,5+R()*21,1,'#99433445');
    for(const [i,c] of ['#854454','#f2ae7b','#902f47','#f68f71','#ffc989','#c4565b'].entries())
      dot(364,363,284-i*10,73-i*3,c);
    for(let i=0;i<54;i++){const a=i*TAU/54;dot(364+Math.cos(a)*254,363+Math.sin(a)*64,5,2.6,'#f8d893');}
    for(const x of [45,676]){
      const y=x===45?277:309;
      for(let j=0;j<12;j++){
        const a=j*TAU/12;dot(x+36*Math.sin(a),y-78+36*Math.cos(a),36,13,j%2?'#31655b':'#508979',Math.PI/2-a);
      }
      box(x-33,y-50,66,60,'#be6550',13);box(x-38,y-57,76,18,'#f9b87f',6);
      for(let j=0;j<6;j++){const u=x+Math.sin(j)*39,v=y-116+Math.cos(j)*17;dot(u,v,11,11,light);dot(u,v,4,4,'#ffc243');}
    }
    for(const x of [85,630]){
      box(x,0,4,70,wood);dot(x,81,59,59,'#ffcf6e22');
      dot(x,88,29,37,'#fff0bc');box(x-25,47,50,11,wood,5);box(x-22,119,44,10,wood,5);
      for(let i=0;i<5;i++)box(x-26,66+i*10,52,2,gold);
      box(x-2,127,4,16,gold);dot(x,147,6,13,'#c94741');
    }
    return cv;
  }
};
