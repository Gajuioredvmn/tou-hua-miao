// 巷弄日記。每條巷子與花園共用夜晚的時鐘、行走碰撞、叼花格與送花結算。
const Neighborhood85={
  places:[
    {key:'lin',name:'林先生',hint:'花店往南，林家北牆外',gate:[8.5,10.5],alley:'單車巷',garden:'風車花園',
     cat:'豆輪',coat:['#bb7851','#f1bf82','#854941','#63353c','#b1f9ed'],scarf:1,
     sign:'牠歪著頭，朝你伸出一隻前腳。',gesture:1,habit:'聽見單車的鈴聲，就會沿車輪跑三圈。',
     times:['林家門前還留著小柴的牽繩。','林先生帶小柴去河堤散步了。','小柴跑回家，趴著等早餐。'],
     ask:'小柴一出門就往南跑，你猜牠想去哪裡？',
     story:['林先生把風車插在花店門口。小柴終於肯在這兒等他一起走了。','小柴帶他走過花店，停在暗巷口。一隻棕色小貓探頭，跟牠碰了碰鼻子。']},
    {key:'wang',name:'王太太',hint:'王家東牆，紅玫瑰院子北側',gate:[6.5,20.5],alley:'裁縫弄',garden:'織霞花園',
     cat:'紗糖',coat:['#f6e3dd','#fffefa','#deb9bb','#aa7282','#72dcfd'],scarf:2,
     sign:'牠端端正正坐著，望著你慢慢瞇起眼。',gesture:0,habit:'喜歡靠著舊縫紉機，等線軸慢慢滾下來。',
     times:['窗外透著追劇的藍光。','她掀開窗簾，往院子裡看。','電視關了，王太太已經入睡。'],
     ask:'女兒寄回來一小塊碎花布。縫點什麼才好呢？',
     story:['新圍裙有個大口袋。美玲伸手一摸，裡面還藏著小時候弄丟的那枚鈕扣。','王太太把布剪成三條領巾。第二天，每條暗巷都多了一個蝴蝶結。']},
    {key:'bo',name:'阿伯',hint:'過橋後，阿伯家北牆外',gate:[8.5,30.5],alley:'老茶巷',garden:'浮月花園',
     cat:'墨點',coat:['#394568','#747aa1','#28283e','#15182c','#ffcb57'],scarf:3,
     sign:'牠往苔蘚上一躺，四隻腳朝著天。',gesture:2,habit:'茶水滾了才肯醒，總要先看水面上的月亮。',
     times:['阿伯提著手電筒巡院子。','阿伯進屋泡茶，院子安靜了。','茶泡好了，阿伯回到院子裡。'],
     ask:'這朵花曬乾後能泡三壺茶。第一壺要端到哪裡？',
     story:['阿伯提著茶壺來到花店。天亮了，美玲才發現店外的板凳都坐滿了人。','阿伯帶了茶和三個水碟。月亮落進碟子裡，三對鬍鬚也湊了過去。']}
  ],
  thanks:[
    '小柴把牽繩推到你面前。今天換你帶隊吧。',
    '王太太用零碎的線頭做了一顆球，輕輕滾向你的前腳。',
    '阿伯在門口添了一張小小的藤椅，椅背寫著「喵」。'
  ],
  letter(i,f){
    return this.places[i].story[f.choice-1]+(f.hearts>1?'<br>'+this.thanks[i]:'')+
      (f.hearts===3?'<br>門閂繫上了你的領巾。以後直接穿過花拱門就能入園。':'');
  },
  flowers:[
    ['windbell85','風車草','#69dbd1',170,'每片花瓣都向右彎，起風時像要轉起來。'],
    ['sunwheel85','蜜輪菊','#ffaf41',32,'花心泛著蜂蜜色，散發剛烤好的麵包香。'],
    ['silk85','絲絨錦','#f277ad',337,'花瓣邊緣有一圈比繡線還細的白。'],
    ['lace85','蕾絲藤','#ba97fa',263,'薄得透光，像是從窗簾剪下的一小角。'],
    ['teabud85','茶香星','#9ad55a',91,'露水沿著星芒往下滴，帶著烏龍茶香。'],
    ['mooncup85','月盞花','#86c7ff',210,'盛開時恰好能裝下一口水和一輪月亮。']
  ],
  endings:[
    ['夜班花店','第一個來值班的是豆輪，牠會按鈴。接著，紗糖把訂單疊進籃子。打烊前墨點推開門，門牌背後刻著四枚大小不一的爪印。'],
    ['一張加長的板凳','阿伯把板凳鋸成兩截，中間嵌了個軟墊。從此來喝茶的人，常常一坐下，就聽見身邊傳來小小的呼嚕聲。'],
    ['巷口早市','單車載來花，碎花布搭成棚子，茶壺在一旁冒著熱氣。美玲翻開第一本帳簿，寫下早市的第一筆收入。一枚花喵送來的葉子。']
  ],
  empty(){return {folk:this.places.map(()=>({visits:0,met:0,harvest:0,hearts:0,choice:0,memory:[0,0,0]})),found:0};},
  valid(m){
    const n=(x,k=1e8)=>Number.isInteger(x)&&x>=0&&x<=k;
    return !!m&&n(m.found,63)&&Array.isArray(m.folk)&&m.folk.length===3&&m.folk.every(f=>f&&
      n(f.visits)&&n(f.met)&&n(f.harvest)&&f.harvest<=f.met&&f.met<=f.visits&&
      n(f.hearts,3)&&n(f.choice,2)&&!!f.hearts===!!f.choice&&(!f.hearts||!!f.harvest)&&
      Array.isArray(f.memory)&&f.memory.length===3&&f.memory.every(x=>n(x,3000)));
  },
  state(r){return r.neighborhood85||(r.neighborhood85=this.empty());},
  turn(s){return ((s.run.month||1)-1)*4+s.n;},
  ending(m){
    if(!m.folk.every(f=>f.choice))return;
    const home=m.folk.filter(f=>f.choice===1).length;
    return this.endings[home===3?2:home===0?0:1];
  },
  // 在附近才能記住真正見到的作息，未到場的住戶不算。
  tick(s,dt){
    if(s.kind!=='night'||s.mode!=='play'||s.zone||s.cat.und||s.cat.jump)return;
    s.observe85=(s.observe85||0)-dt;
    if(s.observe85>0)return;
    s.observe85=.3;
    const x=s.cat.x/TS,y=s.cat.y/TS;
    if(x<1||x>14)return;
    if(!s.tips.lane85&&!s.tips.gate85&&this.places.some(p=>Math.hypot(x-p.gate[0],y-p.gate[1])<1.85)){
      s.tips.gate85=true;UI.toast('靠近青綠貓掌，按「暗巷」去找守門貓。',2600);
    }
    let i=-1,k=0;
    if(Math.abs(y-13)<3&&x>6){
      i=0;k=!s.linWalked?0:s.lin.hidden?2:1;
    }else if(!s.lin.hidden&&s.linWalked&&Math.hypot(s.cat.x-s.lin.x,s.cat.y-s.lin.y)<TS*3){
      i=0;k=1;
    }else if(Math.abs(y-23)<3&&x<8&&s.wang.state!=='away'){
      i=1;k=s.wang.state==='sleep'?2:s.wang.state==='look'?1:0;
    }else if(Math.abs(y-34)<3&&x>7){i=2;k=s.boTea;}
    if(i<0)return;
    const f=this.state(s.run).folk[i];
    if(!f.memory[k]){
      f.memory[k]=Math.floor(s.time);s.saveSoon82=true;
      if(!s.tips.memory85){s.tips.memory85=true;UI.toast('記住了'+this.places[i].name+'的作息。暫停可看「巷弄日記」。',2700);}
    }
  },
  near(s){
    const c=s.cat;
    if(s.mode!=='play'||s.zone||c.jump||c.und||c.top||c.box||c.home||s.grab||s.listening||s.mn?.rush||s.lookUp||s.pathWait81>0)return -1;
    return this.places.findIndex(p=>Math.hypot(c.x/TS-p.gate[0],c.y/TS-p.gate[1])<.77);
  },
  member(i){
    const d=this.places[i],[fur,furL,furD,stripe,eye]=d.coat;
    return {id:'lane'+i,scarf:d.scarf,pal:{fur,furL,furD,stripe,eye,eyeD:stripe,cream:'#fff2dc',creamS:'#e8c7ae'}};
  },
  capture87(z){
    return {id:z.id,turn:z.turn85,x:z.cx,y:z.cy,dir:z.sc.cat.dir,t:z.t,
      seat:z.seat85.slice(),leading:!!z.guide85?.length};
  },
  name87(m){
    return typeof m?.id==='string'&&/^(lane|grove)85[0-2]$/.test(m.id)?ZONES[m.id].name:'';
  },
  restore87(s,m){
    // 只使用本晚到訪過的地圖。座標不合法就沿用主街出口，保留花朵和本晚進度。
    if(!this.name87(m)||m.turn!==this.turn(s)||!Number.isFinite(m.x)||!Number.isFinite(m.y))return;
    const def=ZONES[m.id],f=s.run.neighborhood85?.folk[def.i];
    if(f?.visits!==m.turn||(def.garden&&f.met!==m.turn))return;
    const z=new Zone(s,m.id);
    if(z.catSolid(m.x,m.y))return;
    z.place(m.x,m.y);z.snap=true;
    if(Number.isFinite(m.t)&&m.t>=0&&m.t<1e6)z.t=m.t;
    if(!def.garden&&f.met===m.turn&&Array.isArray(m.seat)&&m.seat.length===2&&
        m.seat.every(Number.isFinite)&&!z.solidAt(...m.seat)){
      z.seat85=m.seat.slice();z.friend85.x=m.seat[0]*TS;z.friend85.y=m.seat[1]*TS;
      if(m.leading===true)z.guide85=z.path(...m.seat,4.5,2.5);
    }
    Object.assign(s.cat,{moving:false,running:false,hidden:false,home:false,pose:null,h:0,
      dir:['up','down','left','right'].includes(m.dir)?m.dir:'up'});
    s.mode='zone';s.zone=z;s.target=null;s.snapCam=true;
  },
  enter(s,i,garden=false){
    if(s.waiting)s.stopWait();
    // 使用短暫的 Zone，永久紀錄留在 run。離開後可直接在原來的位置續玩。
    const z=new Zone(s,(garden?'grove85':'lane85')+i);
    s.mode='zone';s.zone=z;s.target=null;
    Object.assign(s.cat,{pose:null,moving:false,running:false,hidden:false,h:0,dir:'up'});
    z.place(4.5,8.35);z.snap=true;
    Input.release();z.findTarget();moonBtn(s);
    UI.toastEl.hidden=true;UI.bannerEl.hidden=true;SFX.play('door');
    Journey82.save(z.sc);
  },
  init(z,i,garden){
    const f=this.state(z.run).folk[i],t=this.turn(z.sc);
    f.visits=t;if(f.hearts===3)f.met=t;
    z.folk85=f;z.turn85=t;
    z.seat85=z.def.seat.slice();
    z.friend85=Object.assign(new Cat(z.seat85[0]*TS,z.seat85[1]*TS),{pose:'sit',dir:'down'});
    z.member85=this.member(i);
    if(garden)z.pots=[0,1].map(j=>({t:this.flowers[2*i+j][0],x:j?6.25:2.75,y:3.5,avail:f.harvest!==t,glow:true}));
  },
  leave(z){
    const s=z.sc;
    if(s.zone!==z)return;
    s.mode='play';s.zone=null;s.pathWait81=.85;s.snapCam=true;s.target=null;
    s.cat.inv=1.2;s.cat.moving=false;s.cat.running=false;s.saveSoon82=true;
    Input.release();UI.setAction(null);SFX.play('door');
    if(Journey82.save(s))s.saveSoon82=false;
    UI.toast('回到主街了。'+(s.cat.carry.length?'記得送花回店。':''));
  },
  target(z){
    const {i,garden}=z.def,seat=z.seat85;
    if(!garden&&Math.hypot(z.cx-4.5,z.cy-1.65)<1)
      return {kind:'door85',label:'入園',x:4.5,y:1.7,act:()=>{
        if(z.folk85.met===z.turn85)this.enter(z.sc,i,true);
        else UI.toast('先去和巷子裡的貓打招呼。');
      }};
    if(Math.hypot(z.cx-seat[0],z.cy-seat[1])<1.1)
      return {kind:'cat85',label:'招呼',x:seat[0],y:seat[1],act:()=>this.greet(z)};
  },
  greet(z){
    const i=z.def.i,d=this.places[i],f=z.folk85;
    if(f.met===z.turn85){SFX.play('purr');z.pop(...z.seat85,'♥','#ff96b9');return;}
    const buttons=['慢慢眨眼','碰肉球','一起翻肚'].map((label,k)=>({label,onClick:()=>{
      if(z.sc.zone!==z)return;
      if(k!==d.gesture){SFX.play('q');UI.toast('牠還在等你模仿牠的動作，再試一次吧。');return;}
      f.met=z.turn85;SFX.play('purr');z.pop(...z.seat85,'♥','#ff96b9');
      z.guide85=z.path(...z.seat85,4.5,2.5);
      Journey82.save(z.sc);
      UI.toast(d.cat+'撥開了門閂，往北走到花拱門。',3000);
    }}));
    UI.modal('<div class="nb85hello"><canvas width="180" height="128"></canvas><h2>'+d.cat+'</h2><p>'+d.sign+'你要怎麼回應？</p></div>',
      [...buttons,{label:'先離開'}],{pause:true,cancel:3,cls:'journal83 nb85'});
    this.paintCat(UI.cardEl.querySelector('canvas'),i);
  },
  choose(z,p){
    const {i}=z.def,d=this.places[i],f=z.folk85,id=i*2+z.pots.indexOf(p);
    const first=!f.choice;
    const gift=first?[['一起去花店','一起去暗巷'],['縫花店圍裙','縫貓領巾'],['送到花店','送到暗巷']][i]:['再送一朵'];
    const commit=k=>{
      if(z.sc.zone!==z||f.harvest===z.turn85||!p.avail)return;
      if(!k){
        if(z.sc.cat.carry.length>=z.sc.capacity()){UI.toast('嘴巴滿了，先把花帶回店，或選擇送給鄰居。');return;}
        z.sc.cat.carry.push({t:p.t,fresh:1,pot:{owner:'garden',zone:z.id}});
        SFX.play('pick');UI.toast('已叼起'+FLOWERS[p.t].name+'，送回店後可出售。');
      }else{
        f.choice ||= k; f.hearts=Math.min(3,f.hearts+1);
        heatAdd(z.run,d.key,-(4+f.hearts*2));
        SFX.play('chime');UI.toast(d.name+'收下了花，好感 '+f.hearts+' / 3，警戒降低。',3300);
      }
      f.harvest=z.turn85;this.state(z.run).found|=1<<id;
      for(const q of z.pots)q.avail=false;
      z.findTarget();Journey82.save(z.sc);
      if(k){
        const end=this.ending(this.state(z.run));
        UI.modal('<h2>'+d.name+'的回信</h2><p>'+this.letter(i,f)+'</p>'+
          (end?'<article class="ep83"><h3>'+end[0]+'</h3><p>'+end[1]+'</p></article>':'<p>再送花給其他鄰居，看看這條巷子會變成什麼樣子。</p>'),
          [{label:'回花園',primary:true}],{pause:true,cancel:0,cls:'journal83 nb85'});
      }
    };
    UI.modal('<small>'+d.garden+'　·　每晚擇一</small><h2>'+FLOWERS[p.t].name+'</h2><p>'+this.flowers[id][4]+'</p>'+
      '<article class="ep83"><h3>送給'+d.name+'</h3><p>'+(first?d.ask:'再送一朵，讓鄰居更信任你。')+'</p><p>'+
      (first?'第一次選擇會改變結局。':'')+'送花會降低警戒。也可以自己叼回店賣。</p></article>',
      [...gift.map((label,k)=>({label:first?'贈花・'+label:label,onClick:()=>commit(k+1)})),
       {label:'叼回店',onClick:()=>commit(0)},{label:'再看看'}],{pause:true,cancel:gift.length+1,cls:'journal83 nb85'});
  },
  status(z){
    const f=z.folk85,d=this.places[z.def.i];
    if(f.harvest===z.turn85)return '已採花，往南回到主街。';
    if(z.def.garden)return '到北邊花台選一朵，可送人或叼回店。';
    if(f.met===z.turn85)return '往北走，穿過花拱門入園。';
    return '模仿'+(z.def.seat[0]<4?'左':'右')+'側的'+d.cat+'，請牠開門。';
  },
  paintCat(cv,i){
    const g=cv.getContext('2d'),a=gangLoaf(this.member(i),1,'none').img;
    const scale=Math.min(cv.width/a.width,cv.height/a.height);
    g.drawImage(a,(cv.width-a.width*scale)/2,(cv.height-a.height*scale)/2,a.width*scale,a.height*scale);
  },
  open(run,back,tab=0){
    const m=run.neighborhood85||this.empty(),end=this.ending(m);
    const friends=m.folk.filter(f=>f.met).length,count=m.found.toString(2).split('1').length-1;
    let body='';
    if(tab===0){
      body='<div class="nb85cover"><canvas width="720" height="206" aria-hidden="true"></canvas><strong>沿著青綠腳印</strong><span>從花店一路往南</span></div>'+
        '<p>在主街靠近發光的貓掌，按「暗巷」。打個招呼，跟著貓進入花園。每座花園每晚只摘一朵。</p>'+
        this.places.map((d,i)=>{
          const f=m.folk[i];
          return '<article class="nb85row"><span>0'+(i+1)+'</span><div><b>'+d.alley+'　›　'+d.garden+'</b><p>'+d.hint+'</p></div><small>'+(f.harvest?'已採花':f.met?'貓朋友':f.visits?'已踏訪':'未探訪')+'</small></article>';
        }).join('')+'<p>夜裡的時間會繼續走。進巷、結交朋友和採花時會儲存，續玩時從主街入口出發。</p>';
    }else if(tab===1){
      body='<h3>守門貓　'+friends+' / 3</h3><div class="nb85grid">'+
        this.places.map((d,i)=>'<figure><canvas width="168" height="124" data-cat85="'+i+'" class="'+(m.folk[i].met?'':'shade85')+'"></canvas><figcaption>'+(m.folk[i].met?d.cat:d.alley)+'</figcaption></figure>').join('')+
        '</div>'+this.places.map((d,i)=>m.folk[i].met?'<p><b>'+d.cat+'</b>　'+d.habit+'</p>':'').join('')+
        '<h3>祕園花譜　'+count+' / 6</h3><p>在花園裡贈花或叼起就會記下花名，賣花仍要帶回花店。</p><div class="nb85grid">'+
        this.flowers.map(([key,name],i)=>{
          const found=m.found&(1<<i);
          return '<figure><img src="'+G.icons[key]+'" class="'+(found?'':'shade85')+'" alt=""><figcaption>'+(found?name:'未採集')+'</figcaption><small>'+this.places[i>>1].garden+'・'+(i%2?'右':'左')+'</small></figure>';
        }).join('')+'</div>';
    }else{
      body='<p>路過住戶時，花喵會記住第一次看到的作息。從花園送花，能增進交情、減少警戒。第一份禮物決定回信內容。好感滿三顆心後，花園會為你留門。</p>'+
        this.places.map((d,i)=>{
          const f=m.folk[i];
          return '<section class="nb85mail"><h3>'+d.name+'<small aria-label="好感 '+f.hearts+' / 3">'+'♥'.repeat(f.hearts)+'♡'.repeat(3-f.hearts)+'</small></h3>'+
           (f.memory.some(Boolean)?f.memory.map((x,k)=>[x,d.times[k]]).filter(a=>a[0]).sort((a,b)=>a[0]-b[0]).map(([t,msg])=>'<p><time>'+fmtTime(t)+'</time>'+msg+'</p>').join(''):'<p>夜裡去'+d.name+'家附近看看。</p>')+
           (f.choice?'<blockquote>'+this.letter(i,f)+'</blockquote>':'<p>在'+d.garden+'送出第一朵花，收到回信。</p>')+'</section>';
        }).join('')+
        '<article class="ep83"><small>巷子的結局　·　'+m.folk.filter(f=>f.choice).length+' / 3 封回信</small><h3>'+(end?end[0]:'還有空白的一頁')+'</h3><p>'+(end?end[1]:'三份禮物都送到花店、都留在暗巷，或送往不同地方，會寫出三種不同的結局。')+'</p></article>';
    }
    UI.modal('<header class="top83"><div><small>花喵的生活世界</small><h2>巷弄日記</h2></div><b>✿ '+count+'　♡ '+friends+'</b></header>'+
      '<nav class="tabs83">'+['尋幽','花貓圖鑑','鄰里作息'].map((k,i)=>'<button data-tab85="'+i+'" aria-pressed="'+(i===tab)+'">'+k+'</button>').join('')+'</nav>'+body,
      [{label:'返回',primary:true,onClick:back}],{pause:true,cls:'journal83 nb85',cancel:0});
    const root=UI.cardEl;
    root.querySelectorAll('[data-tab85]').forEach(b=>b.onclick=()=>this.open(run,back,+b.dataset.tab85));
    root.querySelectorAll('[data-cat85]').forEach(cv=>this.paintCat(cv,+cv.dataset.cat85));
    if(!tab)this.cover(root.querySelector('canvas'));
  },
  cover(cv){
    const g=cv.getContext('2d'),r=rng(571),grad=g.createLinearGradient(0,0,0,206);
    grad.addColorStop(0,'#132543');grad.addColorStop(.65,'#328382');grad.addColorStop(1,'#faab71');
    g.fillStyle=grad;g.fillRect(0,0,720,206);
    const dot=(x,y,w,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,w,0,TAU);g.fill();};
    for(let i=0;i<90;i++)dot(720*r(),r()*170,r()*2,'#effffeaa');
    for(const rad of [68,54,39])dot(525,70,rad,rad===39?'#ffedbd':'#ffd99e24');
    for(let i=0;i<24;i++){
      const x=i*32,y=115+r()*70;
      g.fillStyle=i%2?'#244465':'#183351';g.fillRect(x,y,36,120);
      for(let k=0;k<5;k++){g.fillStyle=r()>.6?'#ffdd93':'#5c7589';g.fillRect(x+4+k%2*13,y+6+Math.floor(k/2)*17,8,10);}
    }
    for(let i=0;i<100;i++){
      const x=720*r(),y=55-(x-370)**2/1700-r()*67;
      dot(x,y,r()*22+13,i%3?'#103548':'#145157');
    }
    for(let i=0;i<22;i++){
      const x=i*35,y=67-(x-370)**2/1800;
      dot(x,y,10,'#ffd73440');dot(x,y,4,'#ffd578');
    }
    g.fillStyle='#101c34';g.fillRect(0,189,720,17);
    const cat=gangLoaf(this.member(0),1,'none').img;
    g.fillStyle='#0d2b33';g.fillRect(435,174,168,32);
    g.drawImage(cat,390,174-172*cat.height/cat.width,252,252*cat.height/cat.width);
    for(let i=0;i<200;i++){
      const x=720*r(),y=217-(x>600?105:30)*r();
      dot(x,y,5+r()*12,['#0e3239','#136a69','#114355'][i%3]);
      if(i%3===0)dot(x,y-8,3+r()*3,i%2?'#ffb1ac':'#fce39a');
    }
  }
};

// 花店、包花、花價、存檔共用正式花種；不改變原有花種的收集成就與訂單池。
for(const [i,[key,name,color,hue]] of Neighborhood85.flowers.entries()){
  const base=Season83.festivals[[1,2,0,3,2,1][i]][2];
  FLOWERS[key]={name,color,hue,price:600+60*i,where:Neighborhood85.places[i>>1].garden,rare85:true};
  SEASON_FLOWERS[key]=-1; // 僅在祕園取得，不進當季隨機贈花池。
  PLANTS[key]=PLANTS[base];ICONS[key]=ICONS[base];PLANT3[key]=['stem','#5b8055','white',1.22];
  HEAD2[key]=(x,y,s=1,r=0)=>{
    const n=[5,11,6,8,5,7][i];
    for(let layer=0;layer<3;layer++)for(let j=0;j<n;j++){
      const a=r+TAU*(j+layer*.07)/n,d=layer===2?1.06:2.15;
      O.e(x+s*d*Math.cos(a),y+s*d*.95*Math.sin(a),s*[2.36,1.97,1.45][layer],s*[1.47,1.1,.55][layer],
        [CM.ink,color,'#ffefce'][layer],{rot:a+(!i?.42:0)});
    }
    O.dot(x,y,s*1.18,'#ca692b');O.dot(x-.22*s,y-.31*s,.8*s,'#ffe090');
  };
  BUNCH[key]={stem:'#527d52',leaf:true,head:HEAD2[key]};
}
{
  const icons=vectorIcons,find=NightScene.prototype.findTarget,act=NightScene.prototype.onAction;
  const N=Neighborhood85;
  vectorIcons=function(){
    const out=icons();
    for(const [k] of N.flowers)out[k]=toonFrame('neighborhood-'+k,10,12.5,()=>{OT.set(0);drawSprig(k);}).toDataURL();
    return out;
  };
  NightScene.prototype.findTarget=function(){
    find.call(this);
    const i=N.near(this);
    if(i<0||this.target&&!['climb','listen'].includes(this.target.kind))return;
    const [x,y]=N.places[i].gate;
    this.target={kind:'lane85',i,ref:{x:x*TS,y:y*TS}};UI.setAction('暗巷');
    if(!this.tips.lane85&&!this.tips.gate85){this.tips.lane85=true;UI.toast('青綠腳印！按「暗巷」認識守門貓。',2300);}
  };
  NightScene.prototype.onAction=function(){
    if(this.target?.kind!=='lane85')return act.call(this);
    const i=N.near(this);
    if(i>=0)N.enter(this,i);
  };
  const action=Zone.prototype.action;
  Zone.prototype.action=function(){
    if(!this.def.lane85)return action.call(this);
    this.findTarget();const t=this.target;
    if(t?.kind==='exit')return N.leave(this);
    if(t?.kind==='pot')return N.choose(this,t.ref);
    t?.act?.();
  };
  const lights=weatherLight81,clue=World84.clue2D;
  // 四趾和掌心共用同一組座標，兩種畫面都能循腳印進入。
  const paw=[[0,.08,.18],[-.22,-.08,.075],[-.09,-.22,.08],[.09,-.22,.08],[.22,-.08,.075]];
  weatherLight81=function(s,F,env){
    lights(s,F,env);
    for(const {gate:[x,y]} of N.places)if(Math.abs(s.cat.y/TS-y)<10){
      for(const [u,v,r] of paw)glowQuad(F.glow,x+u,.24+Math.sin(s.cat.t*3)*.05,y+v,r*1.4,[.27,1,.76,1]);
      ringVerts(F.flat,x,y,.44+.055*Math.sin(s.cat.t*3),.035,[.36,1,.81,.72]);
    }
  };
  World84.clue2D=function(s,g){
    clue.call(this,s,g);if(s.zone)return;
    g.save();
    for(const {gate:[x,y]} of N.places)for(const [u,v,r] of paw){
      g.fillStyle='#80ffdc';g.beginPath();g.arc((x+u)*TS,(y+v)*TS-2,r*TS,0,TAU);g.fill();
    }
    g.restore();
  };
}

// 三座庭園各有自己的水道。南口始終可以離開，不需通過猜動作才能回家。
{
  const N=Neighborhood85;
  const waters=[
    ['#g.....g#','#..g.g..#','#.......#','#~=~~~=~#','#..g.g..#','#.......#','#g.....g#','#..g.g..#','#.......#'],
    ['#..g.g..#','#g.....g#','#...~...#','#...~...#','#...=...#','#...~...#','#.......#','#g.....g#','#.......#'],
    ['#.......#','#...g...#','#.......#','#g..g..g#','#~~===~~#','#..~.~..#','#.......#','#g..g..g#','#.......#']
  ];
  for(const [i,p] of N.places.entries())for(const garden of [false,true]){
    const id=(garden?'grove85':'lane85')+i;
    const rows=garden?waters[i]:['#g.....g#','#.......#','#..g..g.#','#g.....g#','#.......#','#.......#','#g.....g#','#..g.g..#','#.......#'];
    const seat=garden?[4.5,6.5]:[[2.5,5.5],[6.5,5.5],[2.5,6.5]][i];
    const points=garden?[[1.6,3.4],[7.4,3.4]]:[[3.15,1.8],[5.85,1.8]];
    ZONES[id]={i,garden,seat,points,lane85:true,owner:'garden',theme:garden?'park':'nb',dark:.37,
      name:garden?p.garden:p.alley,rows:['#########',...rows,'####A####'],
      lights:[...points,seat,[4.5,8]].map(([x,y])=>[x,y,2.8,[1,.75,.45]]),
      exits:[{x:4,y:10,id:'A',label:'回主街',stand:[4,9],to:'alley'}]};
    ZONE_3D[id]=z=>NeighborhoodArt85.render(z);
    ZONE_INIT[id]=z=>N.init(z,i,garden);
    ZONE_TGT[id]=z=>N.target(z);
    ZONE_UPD[id]=(z,dt)=>{
      const c=z.friend85,seat=z.seat85,goal=z.guide85?.[0];
      c.moving=!!goal;
      if(goal){
        const dx=goal[0]-seat[0],dy=goal[1]-seat[1],len=Math.hypot(dx,dy),step=dt*(i===0?3.1:2.5);
        c.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
        c.pose=null;
        if(len<=step){seat[0]=goal[0];seat[1]=goal[1];z.guide85.shift();}
        else {seat[0]+=step*dx/len;seat[1]+=step*dy/len;}
        c.x=seat[0]*TS;c.y=seat[1]*TS;
      }else{
        c.pose=garden?'loaf':z.folk85.met===z.turn85?'sit':['sit','loaf','belly'][i];
        c.dir='down';
      }
    };
    ZONE_SPR[id]=(z,push,S,cs,g)=>{
      const seat=z.seat85;
      push(seat[1],()=>{const [x,y]=S(...seat);zoneDrawArt(g,NeighborhoodArt85.friend(z),x,y,cs);
        if(!garden&&z.folk85.met!==z.turn85)CM.marker(g,x,y-cs,z.t);});
      if(!garden)push(1.6,()=>{
        const [x,y]=S(4.5,1.6);
        g.save();g.lineWidth=cs*.25;g.strokeStyle='#ab846b';g.beginPath();g.arc(x,y,cs,Math.PI,TAU);g.stroke();
        for(let a=0;a<=10;a++){
          g.fillStyle=a%2?'#ffbf81':'#f078af';g.beginPath();
          g.arc(x+cs*Math.cos(Math.PI*a/10),y-cs*Math.sin(Math.PI*a/10),cs*.17,0,TAU);g.fill();
        }
        g.restore();if(z.folk85.met===z.turn85)CM.marker(g,x,y-cs,z.t);
      });
    };
    ZONE_HUD[id]=(z,g,w,h,top)=>CM.text(g,w/2,top+42,N.status(z),'#e3fff7',Math.min(12,w/24),1);
  }
}
const NeighborhoodArt85={
  friend(z){
    const c=z.friend85;
    c.t=z.t;c.act=z.folk85.met===z.turn85?'blink':'ear';
    return ART.fix(toonGang(z.member85,c));
  },
  // 庭園沿用花架與石板的繪製工具。兩側巷屋、花窗、屋瓦與燈籠各自建模。
  build(z){
    makeSharedTextures();
    const st=SecretArt82.build(z);
    if(st.done85)return st;
    st.done85=true;
    // 暗巷和花園共用 9 × 11 的地圖。固定日照投影以地圖中心為準。
    st.shadowCenter86=[4.5,5.5];
    const {i,garden}=z.def,m=new MeshBuilder(),mat={};
    const tile=['#24516b','#68425d','#335553'][i],plaster=['#8cb6bd','#c69592','#8bb696'][i];
    const color=['#6bf7db','#ffadc0','#c3de87'][i],wood='#624354',gold='#ffa85e';
    const box=(c,x,y,a,w,h,d)=>{
      const v=mat[c]||(mat[c]={img:paintFlat(c)});
      m.box(x-w/2,y,a-d/2,x+w/2,y+h,a+d/2,{top:v,left:v,right:v,front:v,back:v});
    };
    for(const sign of [-1,1]){
      const x=4.5+sign*3.73;
      if(garden){
        for(let j=0;j<4;j++){
          const a=1.55+2*j;
          box(wood,x,.03,a,.12,1.86,.12);
          box(tile,x,1.88,a,.29,.095,.29);
          box(color,x,1.46,a+.09,.16,.32,.16);
          for(let k=0;k<6;k++)Greenery.leaf(m,x,1.91,a,k*1.1,.55,.085,.25,j%4);
        }
        box(wood,x,1.75,4.6,.15,.14,6.6);
        continue;
      }
      for(let a=2;a<10;a+=2){
        const edge=x-sign*.54;
        box(plaster,x+sign*.26,0,a,1.5,2.45,1.99);
        box(wood,edge,0,a-.95,.17,2.5,.12);
        box(wood,edge,0,a,.13,.31,1.93);
        box(wood,edge,.81,a,.09,1.23,1.44);
        box('#ffba77',edge-sign*.06,.9,a,.06,1.03,1.23);
        for(let k=-1;k<=1;k++)box(tile,edge-sign*.12,.88,a+.31*k,.06,1.12,.047);
        box(tile,edge-sign*.12,1.37,a,.075,.05,1.27);
        for(let k=0;k<4;k++)box(tile,x+sign*(.59-k*.51),2.7-k*.093,a,.54,.12,2.05);
        for(let k=0;k<4;k++)box(wood,edge-sign*.08,2.12,a-.73+k*.49,.6,.11,.09);
        box(gold,edge-sign*.2,1.94,a-.91,.23,.33,.22);
        box(color,edge-sign*.22,1.82,a-.91,.07,.16,.04);
      }
    }
    // 各家的入口分別掛著紙風車、絲帶和茶色小燈。
    for(const sign of [-1,1]){
      const x=4.5+sign*2.37,a=garden?4.52:3.27;
      box(wood,x,.02,a,.078,1.46,.078);
      if(i===0){
        const tex=paintFlat(color);
        for(let k=0;k<4;k++){
          const co=Math.cos(k*Math.PI/2),si=Math.sin(k*Math.PI/2);
          const at=(u,v)=>[x+u*co-v*si,1.44+v*co+u*si,a+.04];
          m.quad(tex,at(0,0),at(.4,.1),at(.44,.44),at(.19,.34));
        }
        box(gold,x,1.35,a+.07,.16,.16,.12);
      }else if(i===1){
        for(let j=-3;j<=3;j++){
          box(j%2?color:'#ffcfce',x+j*.084,1.35-Math.abs(j)*.043,a,.083,.18+Math.abs(j)*.077,.15);
        }
        for(const h of [-1,1])box(color,x+h*.082,.84,a,.074,.64,.13);
      }else{
        for(let j=-2;j<=2;j++)box(Math.abs(j)===2?wood:gold,x,1.4+j*.115,a,.48-j*j*.06,.12,.4-j*j*.05);
        box(color,x,.87,a,.055,.28,.055);
      }
    }
    for(let j=0;j<=16;j++){
      const x=1.15+j*.42,y=2.68-.71*Math.sin(j*Math.PI/16);
      box(wood,x,y,2.14,.44,.043,.047);
      if(j%2)box(j%4===1?color:gold,x,y-.21,2.14,.135,.19,.135);
    }
    st.statics.push(...m.build());
    return st;
  },
  render(z){
    const d=z.def,t=z.t,c=z.sc.cat,[px,py]=z.seat85;
    const F=R3.newFrame(),st=this.build(z);
    R3.pitch=d.garden?.8:.72;R3.cam.tzoom=1;
    R3.follow(z.cx,z.cy-.28,R3.dt,!!z.snap,{w:d.garden?6.2:7.4,fov:.82,zmin:2.5,zmax:8.6,mx:1.8},{w:9,h:11});z.snap=false;
    const tone=[[.35,1,.87],[1,.49,.74],[.79,.88,.47]][d.i];
    const L=[{x:z.cx,y:1.7,z:z.cy,r:4,c:[.53,.5,.5]},{x:4.5,y:2,z:2,r:4.7,c:tone}];
    for(const x of [1.55,7.45])for(let a=2;a<10;a+=2){
      L.push({x,y:1.76,z:a,r:3.35,c:[1,.64,.34]});
      glowQuad(F.glow,x,1.38,a,.75,[1,.63,.27,.49]);
    }
    for(let j=1;j<=16;j+=2)glowQuad(F.glow,1.15+j*.42,2.58-.71*Math.sin(j*Math.PI/16),2.16,.42,[...tone,.92]);
    for(const p of z.pots)Greenery.planter(F,{...p,x:p.x*TS,y:p.y*TS},z.sc,.05);
    const waiting=z.folk85.met!==z.turn85;
    const goals=d.garden?z.pots.filter(p=>p.avail).map(p=>[p.x,p.y]):waiting?[[px,py]]:[[4.5,1.6]];
    if(!goals.length)goals.push([4.5,9.5]);
    for(const [x,y] of goals){
      ringVerts(F.flat,x,y,.55,.04,[...tone,.78]);
      for(let j=0;j<6;j++)glowQuad(F.glow,x+.42*Math.sin(t*1.6+j),.84+.27*Math.cos(t*2+j),y+.45*Math.cos(t*1.6+j),.115,[...tone,.95]);
    }
    for(let j=0;j<24;j++)glowQuad(F.glow,1+j*1.93%7+.23*Math.cos(t+j),.5+.37*Math.cos(j*2+t),1+j*1.13%8,.067,[...tone,.73]);
    const a=this.friend(z);
    pushSprite(F.sprites,{...a,w:a.w*1.16,h:a.h*1.16,lift:(a.lift||0)*1.16},px*TS,py*TS,{minLight:[.86,.8,.76]});shadowAt(F,px*TS,py*TS,.72,.25);
    const ox=c.x,oy=c.y;
    try{c.x=z.cx*TS;c.y=z.cy*TS;F.player=catSprites(F,c,{minLight:[.72,.68,.77]});}
    finally{c.x=ox;c.y=oy;}
    // 使用區域動畫時間，暫停或掉幀後，雲影不會跳到另一個位置。
    const env={...NIGHT_ENV,time85:t,amb:[.24,.28,.39],sunCol:[.43,.46,.69],points:R3.pickLights(L,NPL),spots:[],fog:[GL3.dist+2,GL3.dist+9],fogCol:[.08,.09,.19]};
    Scenery82.clearSight(z,st,F,env,{x:z.cx*TS,y:z.cy*TS,running:c.running});
    R3.render(st,F,env,{...NIGHT_POST,exp:1.09});
    const g=R3.ovBegin();if(!g)return;
    const W=R3.W,H=R3.H,y=H<480?50:82,w=Math.min(310,W-22);
    g.save();g.fillStyle='#101930e3';CM.rr(g,(W-w)/2,y,w,47,14);g.fill();
    CM.text(g,W/2,y+13,d.name,'#a2fbe2',14,1);
    CM.text(g,W/2,y+32,Neighborhood85.status(z),'#fff1d8',Math.min(12,W/28),1);
    if(z.target){const [x,v]=R3.at(z.target.x*TS,z.target.y*TS,.94);CM.marker(g,x,v,t);}
    for(const p of z.pops){const [x,v]=R3.at(p.x*TS,p.y*TS,1.1);CM.text(g,x,v-p.t*20,p.txt,p.col,16,1);}
    g.restore();
  }
};
