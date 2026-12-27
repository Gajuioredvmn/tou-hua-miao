// 四季花語共用原有的季節、花盆、銷售及過夜結算。進度跟當前存檔一起走。
const Season83={
  index:seasonIdx,
  festivals:[
    ['櫻雨野餐日','霞櫻','mistpetal','#ff96b5','#ffe6df',346,'在風吹起的時候，花瓣會像信紙一樣輕輕展開。'],
    ['河畔放燈夜','琉璃蓮','glasslotus','#5dd6dc','#e2fff5',175,'月光透過半透明的花瓣，在水底留下一盞小燈。'],
    ['月下桂花會','金桂星','giltstar','#ffa03a','#fff1a4',38,'天一涼，整條巷子的早茶都多了一點桂花香。'],
    ['初雪點燈節','霜羽梅','frostplum','#b8b6ff','#fffaff',252,'含苞時像一小團雪。呵一口氣，花蕊就露出來了。']
  ],
  rare:['tanhua','orchid','peony','lotus','ghostorchid','starflower','catflower','bluepoppy'],
  letters:[
    ['public','里長','留一盞燈','從社區花圃送回一朵花','停電那晚我摸黑回家，才發現花店門口的小燈，是整條路上最後一盞。','掛一排燈','花店到河堤的路，從此多了一串橘色的小月亮。','留一條暗巷','里長把小燈調暗，第一隻螢火蟲回來了。'],
    ['lin','林先生','小柴的散步單','從林家送回一朵花','小柴每次走到花店就停下來。昨天牠帶回一朵茉莉，花梗上還有兩個小牙印。','帶牠看花','小柴學會在門外等，花喵則每天幫牠挑一朵掉花瓣的。','偷偷畫張地圖','小柴照著肉球印，找到花喵藏起來的那條新路。'],
    ['wang','王太太','窗邊的空花瓶','從王家送回一朵花','孩子離家讀書，空房間裡只剩一個玻璃瓶。我常聽到窗台有貓走過。','送一束玫瑰','孩子來電時，王太太第一次把鏡頭轉向盛開的窗台。','留下印著爪印的卡片','窗戶沒關緊。第二天，卡片下面多了一張手繪的貓。'],
    ['bo','阿伯','一杯月光','從阿伯家送回一朵花','泡了半輩子茶，還沒看過曇花從頭開到尾。今晚想請一隻貓幫忙叫醒我。','準時敲茶罐','阿伯擺了兩個小杯，一杯烏龍，另一杯盛水給花喵。','鑽進藤椅陪他','那晚誰都沒看見花開。阿伯睡醒說，這一覺比茶還香。'],
    ['mansion','管家','溫室的鑰匙','從大宅送回一朵花','小姐搬走前留了一把鑰匙。她說，總有一天會有個不怕我的小傢伙來拿。','把門打開','週日，巷子裡的孩子第一次看到沿著整面牆開的蘭花。','藏在花盆下','從此只有一串小小的濕腳印，知道怎麼進出這座溫室。']
  ],
  daily:[
    ['送回 4 朵花',4],['一晚帶回 3 種花',3],['沒被抓到並送回 2 朵',2],['送回 2 朵社區花圃的花',2]
  ],
  weekly:[['累計帶回 20 朵花',20],['平安送花 4 晚',4],['累計帶回 9 種花',9]],
  indexDay(now=Date.now()) { return Math.floor((now+8*3600000)/86400000); },
  make(r) {
    return r.season83||(r.season83={seed:Math.floor(Math.random()*1e6),stamps:0,shop:0,last:0,
      found:{},letters:{},fest:{},lounge:0,day:null,week:null});
  },
  valid(s){
    const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
    const int=(x,n=1e8)=>Number.isInteger(x)&&x>=0&&x<=n;
    const named=(o,keys,n)=>obj(o)&&Object.entries(o).every(([k,v])=>keys.includes(k)&&int(v,n));
    const quest=(q,list)=>q===null||obj(q)&&int(q.key)&&int(q.i,list.length-1)&&int(q.n,list[q.i][1])
      &&Array.isArray(q.types)&&q.types.length<=100&&q.types.every(k=>typeof k==='string'&&Object.hasOwn(FLOWERS,k)&&!FLOWERS[k].toxic);
    return obj(s)&&int(s.seed,999999)&&int(s.stamps)&&int(s.shop,2)&&int(s.last)&&int(s.lounge)
      &&named(s.letters,this.letters.map(l=>l[0]),3)&&named(s.found,this.festivals.map(f=>f[2]),1e8)
      &&named(s.fest,['0','1','2','3'],1e8)&&quest(s.day,this.daily)&&quest(s.week,this.weekly);
  },
  quests(r,now=Date.now()){
    const s=this.make(r),day=this.indexDay(now),week=Math.floor((day+3)/7);
    for(const [id,key,list] of [['day',day,this.daily],['week',week,this.weekly]]) {
      const prev=s[id]; if(prev&&prev.key>=key)continue;
      let i=Math.floor(rng((key*7919+s.seed+(id==='week'?503:0))>>>0)()*list.length);
      if(i===prev?.i)i=(i+1)%list.length;
      s[id]={key,i,n:0,types:[]};
    }
    return s;
  },
  isFestival(n){return n===1||n===4;},
  brief(r,n){
    const s=this.quests(r),f=this.festivals[seasonIdx(r)];
    return `<div class="event seasonNote83"><b>${this.isFestival(n)?f[0]+'・'+f[1]:'四季花語・今日委託'}</b><span>${this.isFestival(n)?'到花店南邊、路左側的社區花圃找金色光點。帶回限定花可多得 2 枚花章。':'今日目標　'+this.daily[s.day.i][0]}　暫停可看花曆。</span></div>`;
  },
  plant(sc) {
    if(!this.isFestival(sc.n))return;
    const choices=sc.pots.filter(p=>p.owner==='public'&&p.ty<=15&&!p.top&&!p.gone&&p.avail);
    // 颱風夜可能把整排收起來，使用原有的花台，不新增阻擋格。
    const p=choices.find(p=>!sc.orders.some(o=>o.t===p.t))||choices[0]||
      sc.pots.find(p=>p.owner==='public'&&p.ty<=15&&!p.top&&!p.gone);
    if(!p)return;
    p.t=this.festivals[seasonIdx(sc.run)][2];p.avail=true;p.regrowing=false;
  },
  finish(r,res,now=Date.now()) {
    const s=this.quests(r,now),turn=((r.month||1)-1)*4+res.n;
    if(s.last>=turn)return 0;
    s.last=turn;
    // V83 以前的夜間存檔沒有送花者，保留無法判斷來源的舊進度。
    const flowers=(res.deposited||[]).filter(a=>!a.gang&&!a.raid&&a.owner!=='gift'&&
      (a.delivery84===undefined||a.delivery84==='hua'));
    if(!flowers.length)return 0;
    const types=new Set(flowers.map(x=>x.t)),safe=!res.stats?.caught;
    const season=seasonIdx(r),fest=this.festivals[season],prev=s.stamps;
    s.stamps++;
    for(const [id] of this.letters) if(!s.letters[id]&&flowers.some(x=>x.owner===id))s.letters[id]=1;
    for(const f of this.festivals)if(types.has(f[2]))s.found[f[2]]=(s.found[f[2]]||0)+1;
    if(this.isFestival(res.n)&&types.has(fest[2])){s.stamps+=2;s.fest[season]=(s.fest[season]||0)+1;}
    const daily=s.day,weekly=s.week;
    if(weekly.i===2) weekly.types=[...new Set([...weekly.types,...types])].slice(0,9);
    const add=(q,list,value,total,reward)=>{
      const max=list[q.i][1];if(q.n>=max)return;
      q.n=Math.min(max,total?Math.max(q.n,value):q.n+value);
      if(q.n===max)s.stamps+=reward;
    };
    add(daily,this.daily,[flowers.length,types.size,safe?flowers.length:0,flowers.filter(x=>x.owner==='public').length][daily.i],daily.i===1||daily.i===2,3);
    add(weekly,this.weekly,[flowers.length,+safe,weekly.types.length][weekly.i],weekly.i===2,8);
    return s.stamps-prev;
  },
  replies(s){return Object.values(s.letters).filter(v=>v>=2);},
  laurel(s){return s.shop===2&&this.replies(s).length>=3;},
  ending(s){
    const a=this.replies(s);
    if(a.length!==5||s.shop!==2)return;
    return a.filter(x=>x===2).length>=3?['燈火相連','黃昏時，管家把溫室的門打開，阿伯擺好茶。屋簷下那串燈從花店一路亮到河堤。美玲把「頂讓」的紙翻過來，寫下「歡迎來坐」。']:
      ['只有貓知道的小徑','最後一盞街燈熄了。月桂帶著花喵穿過溫室，五戶人家的窗台各留著一小碟水。美玲靠在二樓窗邊，終於看見牠每晚走的路。'];
  },
  change(r,fn){
    if(Safe83.conflict){Safe83.changed();return false;}
    const old=this.make(r),next=JSON.parse(JSON.stringify(old));
    if(!fn(next)||!this.valid(next))return false;
    r.season83=next;
    if(!Vault81.patch(r,['season83'])){r.season83=old;return false;}
    SFX.play('chime');return true;
  }
};
// 限定花沿用花罐與包花系統，獨立登錄，不改動既有「全花種」成就門檻。
for(const [i,f] of Season83.festivals.entries()){
  const [event,name,k,color,light,hue]=f;
  FLOWERS[k]={name,color,hue,festival:true,price:[440,510,580,650][i],where:event+'・社區花圃'};
  PLANT3[k]=['stem','#619359','white',1.24];
  PLANTS[k]=[
    ['..N....N..','.MWN..NMN.','.NYPLLPYN.','..PLNNLP..','..LNYNL...','..LLnPLL..','...LllL...','....LL....'],
    ['....MM....','..Q.MQ.Q..','.MQMQMQMQ.','..QQYYQQ..','...qqqq...','.LGGllGGL.','..LLllLL..','....LL....'],
    ['...YY..Y..','.Y.XY.YXY.','YXYlLYLY..','.YLXYlYXY.','..YXYXLY..','..LLYLLL..','...LllL...','....LL....'],
    ['..m....M..','.mMm..mMm.','.MYM..MYM.','..mUmmUm..','...UMYU...','.LLUmMU..L','..LLuuLLL.','....UU....']
  ][i];
  ICONS[k]=[
    ['.NMN.','NPWPN','MNYNM','.PNP.','..L..'],
    ['..M..','Q.M.Q','MQYQM','.qqq.','..L..'],
    ['..Y..','Y.X.Y','.YXY.','YXLYX','..L..'],
    ['.mMm.','MmMmM','mMYMm','.mMm.','..U..']
  ][i];
  HEAD2[k]=(x,y,s=1,r=0)=>{
    const n=[5,8,6,7][i];
    for(let layer=0;layer<3;layer++)for(let j=0;j<n;j++){
      const a=r+TAU*(j+(layer===2?.5:0))/n,d=layer===2?1.05:2.02;
      O.e(x+s*d*Math.cos(a),y+s*d*.92*Math.sin(a),s*(layer===2?1.37:2.04)+(layer===0?.44:0),s*(layer===2?.78:1.26)+(layer===0?.44:0),[CM.ink,color,light][layer],{rot:a});
    }
    O.dot(x,y,.98*s,'#ffb948');O.dot(x-.2*s,y-.3*s,.43*s,'#fff5ba');
  };
  BUNCH[k]={stem:'#538458',leaf:true,head:HEAD2[k]};
}
{
  const icons=vectorIcons,prepare=seasonInitNight,night=Flow.nightDone,light=weatherLight81;
  vectorIcons=function(){
    const out=icons();
    for(const [,,k] of Season83.festivals)out[k]=toonFrame('seal-'+k,10,12.5,()=>{OT.set(0);drawSprig(k);}).toDataURL();
    return out;
  };
  seasonInitNight=function(sc){prepare(sc);Season83.plant(sc);};
  weatherLight81=function(sc,F,env){
    light(sc,F,env);
    if(!Season83.isFestival(sc.n)||Math.abs(sc.cat.y/TS-11)>12)return;
    const key=Season83.festivals[seasonIdx(sc.run)][2];
    const p=sc.pots.find(q=>q.t===key&&q.avail&&!q.gone);
    if(!p)return;
    for(let i=0;i<6;i++){
      const a=sc.cat.t*1.25+TAU*i/6,light=.76+.24*Math.sin(sc.cat.t*3+i*4);
      const x=p.x/TS+.43*Math.sin(a),y=1.17+.15*Math.sin(a*2+i),z=p.y/TS+.43*Math.cos(a);
      glowQuad(F.glow,x,y,z,.115*light,[1,.68,.14,.34*light]);
      glowQuad(F.glow,x,y,z,.042*light,[1,.94,.58,light]);
    }
  };
  Flow.nightDone=function(res){
    const n=Season83.finish(G.run,res);
    const result=night.call(this,res);
    if(n&&G.run.lastNight)G.run.lastNight.stamps83=n;
    return result;
  };
}
