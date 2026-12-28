// 巷口拾光。將抽到的事件綁在同一個遊戲夜，重開不重抽、結算不重複。
const World84={
  stories:[
    [3.5,10.6,'社區花圃','掉在花瓣裡的票根','櫻花落在一張褪色車票上。票背不是地址，只有一行字。沿著老樹往南，橋邊有人等你。'],
    [7.5,28.2,'河堤橋頭','會發光的扣子','河風把一顆藍扣子吹到肉球旁。美玲的舊圍裙剛好缺了一顆。再往南走，茶香從阿伯家飄出來。'],
    [9.4,35.6,'阿伯家外','茶罐裡的第一張訂單','阿伯把生鏽的茶罐推過來。第一張訂單上寫著「送給要開花店的小美玲」。落款是一枚歪歪的貓爪印。']
  ],
  events:[
    ['路燈下的約定','親自送回兩種花',f=>new Set(f.map(a=>a.t)).size>=2],
    ['輕輕走過','親自送花回店，整晚沒被逮到',(f,q)=>f.length&&!q.stats?.caught],
    ['巷口小花市','親自送回三朵花',f=>f.length>=3],
    ['公園的野餐籃','親自帶回一朵社區花圃的花',f=>f.some(a=>a.owner==='public')]
  ],
  goals:['四晚合計帶回 8 朵花','四晚合計帶回 5 種花','四晚裡有 2 晚平安送花'],
  empty(){return {seen:0,stamp:0,reply:0,last:0,win:0,extension:0,free:false,round:0,count:0,types:[],nights:0,result:0};},
  valid(o){
    const n=(v,k=100000000)=>Number.isInteger(v)&&v>=0&&v<=k;
    return o&&n(o.seen,3)&&n(o.stamp)&&n(o.reply,2)&&n(o.last)&&n(o.win,4)&&n(o.extension,2)&&
      typeof o.free==='boolean'&&n(o.round)&&n(o.count)&&n(o.nights,3)&&n(o.result,2)&&Array.isArray(o.types)&&o.types.length<=5&&
      o.types.every(t=>typeof t==='string'&&Object.hasOwn(FLOWERS,t));
  },
  turn(r,n){return ((r.month||1)-1)*4+n;},
  index(r,n){
    const t=this.turn(r,n);
    return Math.floor(rng((t*3571+(r.season83?.seed||0)+98723)>>>0)()*this.events.length);
  },
  unlocked(r){return !!(r.town?.own||r.season83&&Season83.ending(r.season83));},
  allowed(r){return r.world84?.free&&this.unlocked(r);},
  clue2D(sc,g){
    const o=sc.run.world84,item=this.stories[o?.seen||0];
    if(!item||o?.stamp>=this.turn(sc.run,sc.n)||sc.zone)return;
    const x=item[0]*TS,y=item[1]*TS-4+Math.sin(sc.cat.t*3)*1.5;
    g.save();g.translate(x,y);
    g.fillStyle='#58cdff66';g.beginPath();g.arc(0,0,6,0,TAU);g.fill();
    g.fillStyle='#bffaff';g.fillRect(-1,-4,2,8);g.fillRect(-3,-1,6,2);g.restore();
  },
  step(sc,dt){
    if(sc.kind!=='night'||sc.mode!=='play'||sc.zone||sc.cat.jump||sc.cat.top||sc.cat.und||sc.lookUp)return;
    const r=sc.run,o=r.world84||this.empty(),item=this.stories[o.seen],turn=this.turn(r,sc.n);
    if(!item||o.stamp>=turn)return;
    const d=Math.hypot(sc.cat.x/TS-item[0],sc.cat.y/TS-item[1]);
    if(d>1.25){sc.listen84=0;return;}
    if(!sc.listen84)UI.toast('有張紙條！在藍色光點旁稍等一下。',1500);
    sc.listen84=(sc.listen84||0)+dt;
    if(sc.listen84<1.15)return;
    r.world84={...o,stamp:turn,seen:o.seen+1};
    sc.saveSoon82=true;
    UI.toast('撿到「'+item[3]+'」　暫停 → 巷口拾光',3600);
    SFX.play('chime');
  },
  finish(r,q){
    const t=this.turn(r,q.n),o=r.world84||(r.world84=this.empty());
    if(o.last>=t)return;
    const f=(q.deposited||[]).filter(a=>!a.raid&&!a.gang&&a.owner!=='gift'&&(!a.delivery84||a.delivery84==='hua'));
    const i=this.index(r,q.n);
    o.last=t;o.win=this.events[i][2](f,q)?i+1:0;
    if(o.win){r.cans+=2;if(r.lastNight)r.lastNight.small84=this.events[i][0];}
    o.result=0;
    if(!this.allowed(r))return;
    const mode=o.round%3;
    if(mode===1){o.types=[...new Set(o.types.concat(f.map(a=>a.t)))].slice(0,5);o.count=o.types.length;}
    else o.count+=mode===0?f.length:Number(!!f.length&&!q.stats?.caught);
    if(++o.nights===4){
      o.result=o.count>=[8,5,2][mode]?2:1;
      if(r.lastNight)r.lastNight.free84=o.result;
      if(o.result===2){r.cans+=10;Season83.make(r).stamps+=2;}
      o.round++;o.nights=0;o.count=0;o.types=[];
    }
  },
  apply(r,fn){
    const before=r.world84,old=Season83.make(r);
    const o=JSON.parse(JSON.stringify(before||this.empty())),s=JSON.parse(JSON.stringify(old));
    if(!fn(o,s)||!this.valid(o)||!Season83.valid(s))return false;
    r.world84=o;r.season83=s;
    if(!Vault81.patch(r,['world84','season83'])){
      if(before)r.world84=before;else delete r.world84;
      r.season83=old;return false;
    }
    SFX.play('chime');return true;
  },
  open(r,back,tab=0,note=''){
    const o=r.world84||this.empty(),s=Season83.make(r),sc=G.scene;
    const n=sc?.kind==='night'?sc.n:(sc?.finished84||sc?.evening?loadSave()?.n||1:Math.min(4,sc?.monthStart?1:sc?.n||1));
    const e=this.events[this.index(r,n)],p=this.stories[o.seen],unlocked=this.unlocked(r);
    const billing=()=>sc?.settling84&&!sc.monthStart&&sc.step84!==86;
    const cost=2+o.extension;
    const title=['月下信差','花店擴建','無盡經營'];
    const ext=['櫥窗長廊','騎樓小庭院'];
    let body='';
    if(tab===0){
      const late=sc?.kind==='day'&&sc.n===5&&!sc.monthStart;
      body=`<article class="sky84"><canvas width="640" height="208" aria-hidden="true"></canvas>
        <div><small>${late?'月底':'第 '+n+' 晚'}　·　${late?'休市':'巷口委託'}</small><h3>${late?'花市休息一天':e[0]}</h3>
        <p>${late?'繳租後再來看看。':e[1]+'，收工得 2 個罐罐。'}</p></div></article>
        <div class="stamp83"><h3>找回第一張訂單</h3><small>${o.seen} / 3</small></div>
        ${p?'<p>每晚可撿一張線索。到'+p[2]+'的藍色光點附近，停留一秒。</p>':''}
        ${this.stories.map((v,i)=>`<details class="mail83" ${o.seen===i+1?'open':''}><summary>${i<o.seen?'✦ '+v[3]:i===o.seen?'◇ '+v[2]:'◇ 尚未發現'}</summary><p>${i<o.seen?v[4]:'先去找上一張紙條留下的提示。'}</p></details>`).join('')}
        ${!p?(o.reply?'<article class="ep83">'+(o.reply===1?'訂單掛上了櫃台。隔天，熟客們排隊在旁邊蓋了一整排爪印。':'美玲把紙條收進圍裙口袋。入夜後，花喵窩在她腿上，聽完了花店第一年的故事。')+'</article>':'<p>訂單要放在哪裡？選定後會留下故事，獲得 3 枚花章。</p><div class="choices83"><button data-letter84="1">掛在櫃台</button><button data-letter84="2">交給美玲</button></div>'):''}`;
    }else if(tab===1){
      body=`<article class="ep83"><small>目前空間　·　${o.extension+1} 區</small>
      <h3>${o.extension===2?'小庭院也開放了！':'增建'+ext[o.extension]}</h3>
      <p>${o.extension===2?'擺放家具，替客人留一條小路。':'往店門口延伸新的布置區，保留門口和客人的走道。只使用花章。'}</p>
      ${o.extension===2?'':`<button class="entry83" data-room84 ${s.stamps<cost?'disabled':''}>擴建　·　${cost} 花章${s.stamps<cost?'（還差 '+(cost-s.stamps)+' 枚）':''}</button>`}</article>
      ${sc?.kind==='day'?'<button class="entry83" data-arrange84>移動家具與更換壁紙</button>':'<p>回花店後，在「布置」移動家具。</p>'}
      <p>花章可以透過四季花語、送花和月下信差取得。</p>`;
    }else{
      body=`<article class="ep83"><small>${unlocked?'已解鎖':'通關獎勵'}</small><h3>${this.allowed(r)?'第 '+(o.round+1)+' 輪':'把花店一直開下去'}</h3>
      <p>買下老店，或蓋好二樓並回覆五封來信的結局，就能自由經營。開啟後免新房租，舊欠款仍保留。</p>
      ${unlocked?`<button class="entry83" data-endless84 ${billing()?'disabled':''}>${billing()?'本月結算後可切換':o.free?'暫停無盡經營':'開始無盡經營'}</button>`:''}</article>
      <article class="task83"><small>${o.nights} / 4 晚<b>花章 +2　罐罐 +10</b></small><strong>${this.goals[o.round%3]}</strong>
      <div class="scale83"><progress value="${o.count}" max="${[8,5,2][o.round%3]}"></progress>${o.count} / ${[8,5,2][o.round%3]}</div></article>
      <p>每四晚換一個目標，只計親自帶回的花。沒達成也可繼續經營。暫停時保留本輪紀錄。</p>`;
    }
    UI.modal(`<header class="top83"><div><small>美玲花坊　/　V85</small><h2>巷口拾光</h2></div><b>✿　${s.stamps} 花章</b></header>
      <nav class="tabs83">${title.map((t,i)=>`<button data-page84="${i}" aria-pressed="${tab===i}">${t}</button>`).join('')}</nav>
      ${note?`<p class="seal83" role="status">${note}</p>`:''}${body}`,[{label:'返回',primary:true,onClick:back}],{pause:true,cls:'journal83 alley84',cancel:0});
    const root=UI.cardEl,show=(i,msg)=>this.open(r,back,i,msg);
    const finish=(fn,msg)=>show(tab,this.apply(r,fn)?msg:'未能儲存，沒有扣除花章。');
    const link=(name,fn)=>root.querySelectorAll('[data-'+name+'84]').forEach(b=>b.onclick=()=>fn(b));
    link('page',b=>show(+b.dataset.page84));
    link('letter',b=>UI.confirm('把訂單'+b.textContent+'？','這次選擇會決定故事的尾聲。','確定','再想想',ok=>ok?finish((t,v)=>{if(t.reply||t.seen!==3)return false;t.reply=+b.dataset.letter84;v.stamps+=3;return true;},'找回了第一張訂單！花章 +3'):show(0)));
    link('room',()=>UI.confirm('擴建'+ext[o.extension]+'？','使用 '+cost+' 枚花章，家具保留在原位。','施工','取消',ok=>ok?finish((t,v)=>{if(v.stamps<cost||t.extension!==o.extension)return false;t.extension++;v.stamps-=cost;return true;},'新空間已開放。'):show(1)));
    link('arrange',()=>Layout81.open(r,()=>show(1),sc.finished84||sc.evening?()=>saveGame('shop',n,undefined,undefined,{rollback:true}):undefined));
    link('endless',()=>finish(t=>{if(billing()||!this.unlocked(r))return false;t.free=!t.free;return true;},o.free?'進度已保留。':'開始自由經營。'));
    const cv=root.querySelector('canvas');
    if(cv)this.sky(cv);
  },
  sky(cv){
    const g=cv.getContext('2d'),r=rng(234);
    const grad=g.createLinearGradient(0,0,0,208);grad.addColorStop(0,'#182950');grad.addColorStop(1,'#ba7292');
    g.fillStyle=grad;g.fillRect(0,0,640,208);
    const dot=(x,y,z,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,z,0,TAU);g.fill();};
    for(let i=0;i<65;i++)dot(r()*640,r()*132,1+r()*1.6,'#ffefd3bb');
    dot(510,65,58,'#ffda8533');dot(510,65,43,'#fff1bc');
    for(let i=0;i<18;i++){
      const x=i*38,y=100+r()*55;
      g.fillStyle=i%2?'#393659':'#484266';g.fillRect(x,y,38,130);
      for(let j=0;j<6;j++){g.fillStyle=r()>.5?'#ffca80':'#797399';g.fillRect(x+7+14*(j%2),y+10+16*Math.floor(j/2),7,9);}
    }
    const ink='#171934';g.fillStyle=ink;g.fillRect(0,183,640,30);
    dot(512,157,29,ink);dot(512,119,22,ink);
    for(const x of [492,516]){g.beginPath();g.moveTo(x,115);g.lineTo(x,90);g.lineTo(x+16,106);g.fill();}
    g.beginPath();g.lineCap='round';g.strokeStyle=ink;g.lineWidth=11;g.moveTo(530,176);g.bezierCurveTo(593,183,572,139,592,143);g.stroke();
  }
};
{
  const due=rentDue;
  rentDue=run=>World84.allowed(run)?(run.debt||0):due(run);
  const night=Flow.nightDone;
  Flow.nightDone=function(res){
    const result=night.call(this,res);
    World84.finish(G.run,res);
    Life86.finish(G.run,res,G.scene?.weather81?.id);
    // 結算即時寫入。若收工動畫途中關閉，接續次日，避免重複領取。
    saveGame('day',res.n+1);
    return result;
  };
  const light=weatherLight81;
  weatherLight81=function(sc,F,env){
    light(sc,F,env);
    const o=sc.run.world84,item=World84.stories[o?.seen||0];
    if(!item||o?.stamp>=World84.turn(sc.run,sc.n)||Math.abs(sc.cat.y/TS-item[1])>11)return;
    const t=sc.cat.t;
    for(let i=0;i<5;i++){
      const a=t*1.8+TAU*i/5;
      glowQuad(F.glow,item[0]+Math.cos(a)*.27,.45+Math.sin(a*2)*.18,item[1]+Math.sin(a)*.28,.085,[.24,.83,1,.97]);
    }
    glowQuad(F.glow,item[0],.45,item[1],.32,[.24,.64,1,.48]);
  };
}
