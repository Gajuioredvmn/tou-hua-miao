// 個性、回訪與夜間委託。只在實際成交或夜晚結算時發放獎勵。
const Life86={
  traits:[['好奇','每晚帶回不同花種時，額外成長。'],['親人','有熟客回訪或在花園贈花時，額外成長。'],['沉著','沒被抓到並親自交花時，額外成長。']],
  patrons:[['小琴','rose'],['宥安','sunflower'],['雨辰','tulip'],['美惠','peony'],['書妍','chrysanthemum'],['子洋','orchid'],['晴晴','lavender'],['阿凱','rose']],
  letters:[
    ['修車棚的光','林先生在龍頭上綁了一個舊車燈。「花喵，巷尾的小貓怕黑，我把燈留在哪裡好？」',['照著老單車','掛上花店門口'],['小貓鑽進車籃，踩出兩聲清脆的車鈴。','回家的客人停下腳步。花店門口，多了幾把避雨的傘。']],
    ['一塊碎花布','王太太拆下舊窗簾。燈光透過布上的小洞，落在花喵的鼻尖。「你想把它變成什麼？」',['縫一頂車篷','裁成星星燈罩'],['風一吹，碎花布鼓成一面小船帆。','牆上出現一整片星空。小貓追著星星跑到茶巷。']],
    ['星夜茶會','阿伯端來一壺桂花茶。「燈有了，布也有了。今晚，請誰來喝茶？」',['請鄰居坐一桌','給貓咪排水碟'],['三戶人家的窗同時亮了。美玲第一次坐下來，慢慢喝完一盞茶。','門外多了一排小水碟。月亮掉進每一碗，貓咪們喝到了星光。']]
  ],
  empty(){return {xp:0,trait:0,last:0,coat:0,challenge:0,letters:[],visits:Array(8).fill(0),favorites:0,wins:0,quiet:0,lastMsg:0,bonus:0};},
  valid(o){
    const int=(n,max=1e8)=>Number.isInteger(n)&&n>=0&&n<=max;
    return !!o&&typeof o==='object'&&!Array.isArray(o)&&int(o.xp)&&int(o.trait,2)&&int(o.last)&&int(o.challenge)&&int(o.coat,1)&&
      Array.isArray(o.letters)&&o.letters.length<=3&&o.letters.every(n=>int(n,1))&&
      Array.isArray(o.visits)&&o.visits.length===8&&o.visits.every(n=>int(n))&&
      int(o.favorites)&&int(o.wins)&&int(o.quiet)&&int(o.lastMsg,3)&&int(o.bonus,50);
  },
  state(r){return r.life86||(r.life86=this.empty());},
  prefer(r,key,avail){
    const i=SHOPPER_KEYS.indexOf(key),type=this.patrons[i]?.[1];
    if(r.life86?.visits[i])return avail.find(f=>f.t===type);
    return null;
  },
  checkout(s,h,key){
    const i=SHOPPER_KEYS.indexOf(key),a=h.shop;
    if(G.explore86||i<0||!a||(!a.carry?.length&&!a.carryB))return 0;
    const o=this.state(s.run),returning=o.visits[i]++>0;
    if(!returning)return 0;
    const [name,type]=this.patrons[i];
    if(!a.carry?.some(f=>f.t===type))return 0;
    o.favorites++;o.xp+=o.trait===1?3:1;
    UI.toast(name+'又來了！最愛的'+FLOWERS[type].name+'，多付 NT$ 35。',2300);
    return 35;
  },
  // 季節種子與夜次決定插曲，讀檔不會反覆抽到新目標。
  quest(r,n,w){
    const t=World84.turn(r,n),seed=Season83.make(r).seed;
    const x=(Math.imul(t,1664525)+Math.imul(seed,1013904223))>>>0;
    const picked=(x^(x>>>16))>>>0;
    const sky={
      storm:['雨中送花','送回一朵新鮮度至少 80% 的花',a=>a.some(f=>f.fresh>=.8)],
      typhoon:['避風的花','從風裡平安送回一朵花',a=>a.length>0],
      fog:['霧中尋芳','沒被抓到並送回一朵花',(a,z)=>a.length>0&&!z.caught],
      full:['月下花束','送回兩種不同的花',a=>new Set(a.map(f=>f.t)).size>=2]
    };
    const events=[
      ['臨時訂單','送回兩朵花',a=>a.length>=2],
      ['清晨的約定','送回一朵新鮮度至少 90% 的花',a=>a.some(f=>f.fresh>=.9)],
      ['輕腳步','沒被抓到並送回一朵花',(a,z)=>a.length>0&&!z.caught]
    ];
    const q=sky[w]||events[picked%events.length];
    const [extra,request,accept]=[
      ['郵差臨時要送兩份禮物','帶回兩種不同的花',a=>new Set(a.map(f=>f.t)).size>=2],
      ['小柴睡在門口，別吵醒牠','沒被抓到並送回兩朵花',(a,z)=>a.length>=2&&!z.caught],
      ['阿伯明早想用鮮花泡茶','送回兩朵新鮮度至少 80% 的花',a=>a.filter(f=>f.fresh>=.8).length>=2]
    ][(picked>>>4)%3];
    return {title:q[0],task:q[1],done:q[2],extra,request,accept,t,bonus:2+((picked>>>8)%3)};
  },
  tick(s,dt){
    if(G.explore86||s.kind!=='night'||s.mode!=='play'||s.zone||s.hint86||UI.modalOpen)return;
    s.wait86=(s.wait86||0)+dt;if(s.wait86<9)return;
    s.hint86=true;
    const q=this.quest(s.run,s.n,s.weather81?.id);
    UI.toast(q.title+'　'+q.task+'。暫停後可在「第二人生」接加碼請託。',3700);
  },
  finish(r,q,w){
    if(G.explore86)return;
    const o=this.state(r),quest=this.quest(r,q.n,w);
    if(o.last>=quest.t)return;
    const flowers=(q.deposited||[]).filter(f=>!f.gang&&!f.raid&&(!f.delivery84||f.delivery84==='hua')&&f.owner!=='gift');
    const stats=q.stats||{},quiet=!!flowers.length&&!stats.caught;
    const sent=r.neighborhood85?.folk.some(f=>f.harvest===quest.t&&f.hearts>0);
    const perk=[new Set(flowers.map(f=>f.t)).size>=2,sent,quiet][o.trait];
    o.last=quest.t;o.xp+=1+Math.min(5,flowers.length)+(perk?3:0);if(quiet)o.quiet++;
    o.bonus=0;o.lastMsg=1;
    if(quest.done(flowers,stats)){
      o.wins++;o.xp+=2;o.bonus=quest.bonus;o.lastMsg=2;
      if(o.challenge===quest.t&&quest.accept(flowers,stats)){o.bonus+=3;o.lastMsg=3;}
      r.cans+=o.bonus;
    }
  },
  change(r,fn){
    const prev=r.life86,o=JSON.parse(JSON.stringify(prev||this.empty()));
    if(!fn(o)||!this.valid(o))return false;
    r.life86=o;
    if(Vault81.patch(r,['life86']))return true;
    if(prev)r.life86=prev;else delete r.life86;
    return false;
  },
  open(r,back,tab=0,msg=''){
    const o=r.life86||this.empty(),s=G.scene,level=Math.min(10,1+Math.floor(o.xp/10));
    const refresh=(k,note='')=>this.open(r,back,k,note);
    const change=fn=>refresh(tab,this.change(r,fn)?'進度已記下。':'尚未儲存，請在安全處存檔後再試。');
    let body='';
    if(tab===0){
      const q=s.kind==='night'?this.quest(r,s.n,s.weather81?.id):null;
      body=`<div class="profile86"><div><small>花喵　·　${this.traits[o.trait][0]}</small>
        <h3>${level<3?'見習小貓':level<6?'熟門熟路':level<10?'巷弄嚮導':'夜行大師'}　Lv.${level}</h3>
        <progress max="10" value="${level===10?10:o.xp%10}"></progress><small>${level===10?'已滿級':(o.xp%10)+' / 10　成長'}</small></div>
        <canvas width="164" height="128" aria-label="花喵"></canvas></div>
        <nav class="nav81">${this.traits.map(([n],i)=>`<button data-trait86="${i}" aria-pressed="${o.trait===i}">${n}</button>`).join('')}</nav>
        <p>${this.traits[o.trait][1]} 完成夜行與熟客訂單也能累積成長。</p>
        <article class="ep83"><small>${q?'今晚插曲':'夜行回顧'}　·　完成 ${o.wins} 次</small>
        ${q?`<h3>${q.title}</h3><p>${q.task}，收工時可獲 ${q.bonus} 罐。</p>
          <p class="reply86">${q.extra}。一起完成「${q.request}」再多得 3 罐。</p>
          <button class="entry83" data-challenge86 ${o.challenge===q.t?'disabled':''}>${o.challenge===q.t?'已接下加碼請託':'接下請託'}</button>`:
          `<p>${o.bonus?'上回達成委託，獲得 '+o.bonus+' 罐。':'天黑後到這裡查看天氣任務。'} 每晚只結算一次。</p>`}</article>
        <p>${level>=3?'霧藍銀虎斑已解鎖。':'升至 Lv.3 解鎖霧藍銀虎斑。'}</p>
        <button class="entry83" data-coat86 ${level<3?'disabled':''}>${o.coat?'換回橘虎斑':'換上霧藍銀虎斑'}</button>`;
    }else if(tab===1){
      const k=o.letters.length;
      body='<h3>一盞燈的旅行　'+k+' / 3</h3>'+this.letters.map(([name,story,choices,replies],i)=>{
        const who=Neighborhood85.places[i],met=r.neighborhood85?.folk[i]?.hearts>0;
        if(i>k)return '';
        return `<article class="ep83"><small>第 ${i+1} 封　·　${who.name}</small><h3>${name}</h3>
          <p>${i===1?(o.letters[0]?'美玲把門口的燈借給了王太太。':'車籃裡的貓把燈帶到了裁縫弄。'):i===2?(o.letters[1]?'星光一路照到茶桌上。':'車篷下，幾隻小貓正打著盹。'):''}${story}</p>
          ${i<k?'<p class="reply86">'+replies[o.letters[i]]+'</p>':met?`<nav class="nav81">${choices.map((v,n)=>`<button data-letter86="${n}">${v}</button>`).join('')}</nav><small>回信會決定下一段故事，寄出後無法修改。</small>`:'<p>到'+who.garden+'送一朵花給'+who.name+'，再回來寫信。</p>'}</article>`;
      }).join('')+(k===3?'<p>星夜茶會落幕了。到花店「布置」領取星砂燈。</p>':'');
    }else if(tab===2){
      body='<h3>回頭客　·　'+o.favorites+' 次買到心愛的花</h3><p>熟客會優先挑選喜歡的單枝花，結帳時多付 NT$ 35。</p><div class="guest86">'+this.patrons.map(([n,f],i)=>
        `<section><img src="${G.icons[f]}" alt=""><div><b>${n}</b><small>${o.visits[i]?FLOWERS[f].name+' · '+o.visits[i]+' 次':'還沒來過'}</small></div></section>`).join('')+'</div>';
    }else{
      const goals=[['無聲的肉球','3 晚沒被發現又帶回花朵',o.quiet>=3],['老朋友的花','讓熟客 5 次買到最愛的花',o.favorites>=5],
        ['星夜茶會','回完 3 封信，解鎖星砂燈',o.letters.length===3],['追風的孩子','完成 8 次夜間委託',o.wins>=8],['銀色的月亮','花喵成長到 Lv.3',level>=3]];
      body='<h3>隱藏足跡　'+goals.filter(a=>a[2]).length+' / 5</h3>'+goals.map(([n,tip,ok])=>
        `<article class="ep83"><b>${ok?'✦ '+n:'？ 未揭曉'}</b><p>${tip}</p></article>`).join('');
    }
    UI.modal(`<header class="top83"><div><small>美玲花坊　·　生活手帳</small><h2>第二人生</h2></div><b>Lv.${level}</b></header>
      <nav class="tabs83">${['成長','回信','熟客','足跡'].map((t,i)=>`<button data-tab86="${i}" aria-pressed="${tab===i}">${t}</button>`).join('')}</nav>
      <div role="status">${msg}</div>${body}`,[{label:'返回',primary:true,onClick:back}],{pause:true,cancel:0,cls:'journal83 life86'});
    const card=UI.cardEl;
    const bind=(k,fn)=>card.querySelectorAll('[data-'+k+'86]').forEach(b=>b.onclick=()=>fn(+b.getAttribute('data-'+k+'86')));
    bind('tab',i=>refresh(i));bind('trait',i=>change(a=>{a.trait=i;return true;}));
    bind('challenge',()=>change(a=>{if(s.kind!=='night')return false;a.challenge=World84.turn(r,s.n);return true;}));
    bind('letter',n=>UI.confirm('寄出這封回信？',this.letters[o.letters.length][2][n],'寄出','取消',ok=>{
      if(!ok)return refresh(tab);
      change(a=>{if(a.letters.length!==o.letters.length)return false;a.letters.push(n);return true;});
    }));
    bind('coat',()=>{change(a=>{if(a.xp<20)return false;a.coat=1-a.coat;return true;});Motion86.refreshCoat();});
    if(tab===0){
      const cv=card.querySelector('canvas'),g=cv.getContext('2d');
      const [fur,furL,furD,stripe,eye]=o.coat?['#596d92','#b2c8e1','#364167','#34415a','#94efe5']:['#d98246','#ffd491','#aa5036','#793724','#c0f7b2'];
      const im=gangLoaf({id:'journal86'+o.coat,pal:{fur,furL,furD,stripe,eye,eyeD:stripe,cream:'#fff2dc',creamS:'#e8c7ae'},scarf:1},1,'none').img;
      const size=Math.min(150/im.width,120/im.height);g.drawImage(im,(164-im.width*size)/2,(128-im.height*size)/2,im.width*size,im.height*size);
    }
  }
};
Layout81.pieces.star86='星砂燈';
Layout81.icons.star86='<path fill="#68aec9" d="M10 25h12l4 4H6zM15 11h2v14h-2z"/><path fill="#ffd887" d="m16 2 4 7 8 1-6 6 1 8-7-4-7 4 1-8-6-6 8-1z"/>';
