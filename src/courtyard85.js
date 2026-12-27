// 庭院的一晚以完成夜行為準，不依賴裝置日期或實際等待時間。
const Courtyard85={
  seeds:[
    ['杏桃波斯菊','#ff997d','#fff2af',1,2],
    ['銀河矢車菊','#81c9ff','#f7f0b9',2,5],
    ['檸檬大理花','#ffe28a','#b96038',2,5],
    ['暮紫鐵線蓮','#ce9cff','#ffe7a1',3,9]
  ],
  empty(){return {level:0,petals:0,harvest:[0,0,0,0],beds:[null,null,null,null,null,null],last:0};},
  valid(o){
    const int=(v,n=1e9)=>Number.isInteger(v)&&v>=0&&v<=n;
    return !!o&&int(o.level,2)&&int(o.petals)&&int(o.last)&&
      Array.isArray(o.harvest)&&o.harvest.length===4&&o.harvest.every(v=>int(v))&&
      Array.isArray(o.beds)&&o.beds.length===6&&o.beds.every((b,i)=>b===null||
        b&&i<2+2*o.level&&int(b.id,3)&&int(b.age,this.seeds[b.id][3])&&typeof b.water==='boolean');
  },
  dawn(r,q){
    const o=r.courtyard85,t=World84.turn(r,q.n);
    if(!o||o.last>=t)return;
    for(const b of o.beds)if(b?.water){b.age=Math.min(this.seeds[b.id][3],b.age+1);b.water=false;}
    o.last=t;
  },
  // 花瓣只在庭院流通，收成和扣款寫入同一筆存檔。
  change(r,fn){
    const prev=r.courtyard85,o=JSON.parse(JSON.stringify(prev||this.empty()));
    if(!fn(o)||!this.valid(o))return false;
    r.courtyard85=o;
    if(Vault81.patch(r,['courtyard85']))return true;
    if(prev)r.courtyard85=prev;else delete r.courtyard85;
    return false;
  },
  act(r,i,id){
    return this.change(r,o=>{
      if(!Number.isInteger(i)||i<0||i>=2+2*o.level||!this.seeds[id])return false;
      const b=o.beds[i];
      if(!b)o.beds[i]={id,age:0,water:true};
      else if(b.age===this.seeds[b.id][3]){
        o.petals+=this.seeds[b.id][4];o.harvest[b.id]++;o.beds[i]=null;
      }else if(!b.water)b.water=true;
      else return false;
      return true;
    });
  },
  exchange(r){
    if(!r.courtyard85||r.courtyard85.petals<8)return false;
    const o=r.courtyard85,s=Season83.make(r);
    r.courtyard85={...o,petals:o.petals-8};
    r.season83={...s,stamps:s.stamps+1};
    if(Vault81.patch(r,['courtyard85','season83']))return true;
    r.courtyard85=o;r.season83=s;return false;
  },
  flower(id,x,y,size){
    const [,c,m]=this.seeds[id];
    return `<g transform="translate(${x} ${y}) scale(${size})">${Array.from({length:8},(_,j)=>`<ellipse cy="-5" rx="3.2" ry="5.4" fill="${c}" transform="rotate(${45*j})"/>`).join('')}<circle r="3.4" fill="${m}"/></g>`;
  },
  picture(o,night){
    const fence=Array.from({length:24},(_,i)=>`<path d="M${i*16} 79v-26l6-6 6 6v26" fill="${night?'#7d7796':'#fff0c9'}"/>`).join('');
    let svg=`<svg aria-hidden="true" viewBox="0 0 360 226">
      <defs><linearGradient id="sky85" x2="0" y2="1"><stop stop-color="${night?'#252953':'#91d7dc'}"/><stop offset="1" stop-color="${night?'#be8b9d':'#ffe6b7'}"/></linearGradient>
      <linearGradient id="lawn85" x2="0" y2="1"><stop stop-color="${night?'#456269':'#add48a'}"/><stop offset="1" stop-color="${night?'#254351':'#569d7f'}"/></linearGradient></defs>
      <path fill="url(#sky85)" d="M0 0h360v100H0z"/><circle cx="283" cy="30" r="20" fill="#fff6c1"/>
      <path fill="${night?'#4e5577':'#72b6a6'}" d="M0 66Q85 6 182 54T360 29V87H0z"/>
      <path stroke="#634454" fill="none" d="M0 5Q168 53 360 0"/>
      ${Array.from({length:13},(_,i)=>{const t=(i+.35)/13;return `<circle cx="${360*t}" cy="${9+96*t-101*t*t}" r="3.7" fill="#ffe59f"/>`;}).join('')}
      ${fence}<path fill="url(#lawn85)" d="M0 76h360v150H0z"/>
      <path fill="${night?'#7b6a7b':'#d4bb88'}" d="M0 82h360v16H0zM0 149h360v11H0z"/>
      <path d="M35 67Q6 57 23 42L20 26 33 35 49 32 58 23 59 43Q68 59 48 65Q61 75 52 81H27Z" fill="#4a3947"/>
      <path d="M25 78Q4 81 12 65" fill="none" stroke="#4a3947" stroke-width="7" stroke-linecap="round"/>
      <path d="M30 47l4 2m16-3-4 3" fill="none" stroke="#fff3ab" stroke-linecap="round" stroke-width="2.5"/>`;
    const random=rng(948);
    for(let i=0;i<130;i++){
      const x=random()*360,y=101+random()*125;
      svg+=`<path d="M${x} ${y}l-1 -3 3 2 2 -4" fill="none" stroke="#d7ffaf55" stroke-width="1.4"/>`;
    }
    for(let i=0;i<6;i++){
      const x=61+(i%3)*119,y=117+(i>2?67:0),b=o.beds[i],on=i<2+o.level*2;
      svg+=`<g transform="translate(${x} ${y})"><ellipse cy="14" rx="49" ry="11" fill="#142e4260"/>
        <path d="M-48 0h96v12l-12 7h-72l-12-7z" fill="${on?'#914739':'#54434e'}"/>
        <path d="M-47 0l9-10h76l9 10-9 9h-76z" fill="#654237" stroke="${on?'#f7bf76':'#95877d'}" stroke-width="4"/>`;
      if(b){
        for(let j=-1;j<=1;j++){
          const h=b.age===this.seeds[b.id][3]?24-Math.abs(j)*6:9+4*b.age;
          svg+=`<g transform="translate(${j*23} 0)"><path d="M0 1V-${h}M0-4Q-10 -2 -11 -12Q-2 -12 0 -4M0 -6Q10 -6 11 -14Q4 -15 0 -6" fill="#8ec678" stroke="#46986d" stroke-width="2"/>
            ${b.age===this.seeds[b.id][3]?this.flower(b.id,0,-h,1.05):''}</g>`;
        }
      }else if(on)svg+='<path d="M-5 0h10M0-5v10" stroke="#fff1bf" stroke-width="2.8" stroke-linecap="round"/>';
      svg+='</g>';
    }
    return svg+'</svg>';
  },
  open(r,back,id=0,note=''){
    const o=r.courtyard85||this.empty(),cost=[4,12][o.level];
    const beds=o.beds.map((b,i)=>{
      const on=i<2+2*o.level,s=b&&this.seeds[b.id],done=b&&b.age>=s[3];
      const tag=!on?'未開放':!b?'播種':done?'採收 +'+s[4]:b.water?'還要 '+(s[3]-b.age)+' 晚':'澆水';
      return `<button data-bed85="${i}" aria-label="第 ${i+1} 畦 ${b?s[0]:''} ${tag}" ${!on||(!done&&b?.water)?'disabled':''}><span>${tag}</span></button>`;
    }).join('');
    UI.modal(`<header class="top83"><div><small>美玲花坊　/　庭院 Lv.${o.level+1}</small><h2>花喵庭院</h2></div><b>✿　${o.petals} 花瓣</b></header>
      <div class="patio85">${this.picture(o,G.scene?.kind==='night')}<div>${beds}</div></div>
      <p role="status">${esc(note||'選好種子，點空花床就會播種並澆水。每過一晚，澆過水的花會長大。')}</p>
      <nav class="seeds85">${this.seeds.map(([n,c,m,t,v],j)=>`<button data-seed85="${j}" aria-pressed="${j===id}"><svg viewBox="0 0 28 28">${this.flower(j,14,14,1.2)}</svg>${n}<small>${t} 晚 · ${v} 花瓣</small></button>`).join('')}</nav>
      <article class="ep83"><div class="stamp83"><h3>庭院手記</h3><small>已採收 ${o.harvest.reduce((a,b)=>a+b,0)} 畦</small></div>
      <p>${o.harvest.filter(Boolean).length} / 4 種　·　收齊花種，解鎖花店家具「藤花拱門」。</p>
      <div class="choices83">${cost?`<button data-grow85 ${o.petals<cost?'disabled':''}>擴建兩畦 · ${cost} 花瓣</button>`:''}<button data-exchange85 ${o.petals<8?'disabled':''}>換 1 花章 · 8 花瓣</button></div></article>`,
      [{label:'返回',primary:true,onClick:back}],{pause:true,cls:'journal83 yard85',cancel:0});
    const root=UI.cardEl,show=(ok,t)=>{if(ok)SFX.play('chime');this.open(r,back,id,ok?t:'未能完成，請檢查存檔。');};
    for(const b of root.querySelectorAll('[data-seed85]'))b.onclick=()=>this.open(r,back,+b.dataset.seed85);
    for(const b of root.querySelectorAll('[data-bed85]'))b.onclick=()=>{
      const i=+b.dataset.bed85,bed=o.beds[i];
      show(this.act(r,i,id),!bed?'種下了'+this.seeds[id][0]+'。':bed.age===this.seeds[bed.id][3]?'採收了'+this.seeds[bed.id][0]+'。':'澆好水了，明天見！');
    };
    const grow=root.querySelector('[data-grow85]');
    if(grow)grow.onclick=()=>show(this.change(r,q=>{if(q.petals<cost||q.level!==o.level)return false;q.level++;q.petals-=cost;return true;}),'開墾了兩畦花床。');
    root.querySelector('[data-exchange85]').onclick=()=>show(this.exchange(r),'得到 1 枚花章，可用來擴建花店。');
  }
};
{
  const settle85=World84.finish;
  World84.finish=function(r,q){Courtyard85.dawn(r,q);return settle85.call(this,r,q);};
}
