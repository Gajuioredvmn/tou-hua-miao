// 花店的地板及壁紙。每個材質按實際牆面尺寸繪製一次，再交給原有的光影管線。
const Decor82 = {
  names:{wall:['原樣','茶花','鼠尾草','星夜'],floor:['原樣','白橡木','棋盤磚','胡桃木']},
  cache:new Map(),
  valid(o){return !!o && !Array.isArray(o) && ['wall','floor'].every(k=>Number.isInteger(o[k])&&o[k]>=0&&o[k]<=3) &&
    (o.turn===undefined||o.turn&&typeof o.turn==='object'&&!Array.isArray(o.turn)&&Object.entries(o.turn).every(([k,n])=>
      Object.hasOwn(Layout81.pieces,k)&&Number.isInteger(n)&&n>=0&&n<4));},
  menu() {
    return `<details class="materials82"><summary>壁紙與地板　<span></span></summary>${['wall','floor'].map(k=>`<div class="nav81">
      ${this.names[k].map((n,i)=>`<button data-material="${k}" data-mat="${i}" aria-label="${k==='wall'?'壁紙':'地板'}・${n}"><canvas width="112" height="46"></canvas>${n}</button>`).join('')}</div>`).join('')}</details>`;
  },
  attach(root,draft,remember=()=>{}) {
    const list=root.querySelectorAll('[data-material]');
    const update=()=>{
      root.querySelector('.materials82 span').textContent=this.names.wall[draft.wall]+' / '+this.names.floor[draft.floor];
      for(const b of list) b.setAttribute('aria-pressed',draft[b.dataset.material]===+b.dataset.mat);
    };
    for (const b of list) {
      const k=b.dataset.material,i=+b.dataset.mat;
      const g=b.querySelector('canvas').getContext('2d');
      if(i) g.drawImage(this.tex(k,i),0,0,155,66,0,0,112,46);
      else { g.fillStyle='#484a65';g.fillRect(0,0,112,46);g.fillStyle='#fff';g.textAlign='center';g.font='22px sans-serif';g.fillText('↺',56,31); }
      b.onclick=()=>{remember();draft[k]=i;update();};
    }
    update();return update;
  },
  tex(k,i,side=false) {
    const key=k+i+side;
    if(this.cache.has(key))return this.cache.get(key);
    const floor=k==='floor', w=floor?15:side?14:13,h=floor?19:2.7;
    const [cv,g]=cvs(w*48,Math.round(h*48)),W=cv.width,H=cv.height,R=rng(28+i*15);
    const rect=(col,x,y,a,b)=>{g.fillStyle=col;g.fillRect(x,y,a,b);};
    if(floor) {
      const tile=i===2;
      rect(tile?'#efdfba':'#664736',0,0,W,H);
      if(tile) {
        for(let x=0;x<W;x+=32) for(let y=0;y<H;y+=32) {
          rect(((x+y)/32)%2?'#92b8ad':'#ffedcb',x+1,y+1,31,31);
          g.save();g.translate(x,y);g.rotate(Math.PI/4);rect('#9e7353',-3,-3,6,6);g.restore();
        }
      } else {
        const pal=i===1?['#efc98d','#ebc290','#fad8a9','#e0b782']:['#915335','#a46343','#854c35','#9c5e40'];
        for(let row=0;row<Math.ceil(H/15);row++) for(let x=-((row*37)%97);x<W;x+=97) {
          const y=row*15;
          rect(pal[Math.floor(R()*4)],x,y,96.5,14.5);rect('#fff4d333',x,y,96.5,.9);
          for(let j=0;j<5;j++) rect('#5522111b',x+R()*40,y+2+R()*10,R()*54,.55);
        }
      }
    } else {
      const base=['','#ebb2a0','#80a58e','#42597b'][i],leaf=['','#9b5d55','#436752','#8eabcb'][i];
      rect(base,0,0,W,H);
      for(let x=0;x<W;x+=12)rect('#fff5cb1c',x,0,5,H);
      for(let x=6;x<W;x+=24) for(let y=x%48===6?9:22;y<H*.73;y+=26) {
        if(i===3) {
          rect('#ffe5a8',x-.6,y-4,1.2,8);rect('#ffe5a8',x-3,y-.6,6,1.2);
          rect('#ffefc7',x+7,y-6,1.6,1.6);
        } else {
          g.fillStyle=leaf;
          for(const a of [-1,1]) {g.beginPath();g.ellipse(x+a*2.7,y+3,1.8,4,a*.86,0,TAU);g.fill();}
          g.fillStyle='#fff0ce';
          for(let j=0;j<5;j++) {g.beginPath();g.arc(x+Math.sin(j*TAU/5)*2.4,y-2+Math.cos(j*TAU/5)*2.4,1.9,0,TAU);g.fill();}
          rect('#c18443',x-1,y-3,2,2);
        }
      }
      const bar=H*.74;
      rect(leaf,0,bar,W,H-bar);rect('#dcac6b',0,bar,W,3);rect('#543a35',0,H-6,W,6);
      for(let x=0;x<W;x+=32){rect('#0d173432',x,bar+3,2,H-bar);rect('#fffff12d',x+2,bar+3,1,H-bar);}
    }
    dots(g,0,0,W,H,Math.floor(W*H/68),['#ffe5b51c','#512c1515'],.28,.85,R);
    this.cache.set(key,cv);return cv;
  },
  flat(sc,ctx){
    const d=sc.run.decor82; if(!this.valid(d))return;
    if(d.floor) {ctx.save();ctx.globalAlpha=.74;ctx.drawImage(this.tex('floor',d.floor),TS,4*TS,13*TS,11*TS);ctx.restore();}
    if(d.wall)ctx.drawImage(this.tex('wall',d.wall),TS,TS,13*TS,2*TS);
  }
};
function shopMaterials82(sc,st,store,{floor,wall,sides}) {
  const d=sc.run.decor82;
  if(!Decor82.valid(d)) return {};
  const swap=(parts,img)=>parts.map(p=>({...p,img}));
  const room={};
  if(d.floor)room.floor=swap(floor,Decor82.tex('floor',d.floor));
  if(d.wall) {
    room.wall=swap(wall,Decor82.tex('wall',d.wall));
    if(sides)room.sides=swap(sides,Decor82.tex('wall',d.wall,true));
  }
  return room;
}
Object.assign(Layout81.pieces,{cushion:'貓窩',shelf:'書架',tall:'立燈',tree:'盆樹',crate:'花箱'});
Object.assign(Layout81.icons,{
  cushion:'<ellipse cx="16" cy="19" rx="14" ry="9" fill="#df7387"/><ellipse cx="16" cy="17" rx="10" ry="6" fill="#ffceb1"/><path fill="#e79788" d="M10 10V4l5 5h3l5-5v8"/>',
  shelf:'<path fill="#ab714b" d="M4 5h24v22H4z"/><path d="M8 7v9m8-9v9" stroke="#f5dfa0" stroke-width="5"/><path stroke="#55b99c" stroke-width="5" d="M21 8l3 8"/><path fill="#ffddbb" d="M6 18h20v6H6z"/>',
  tall:'<path stroke="#f0c368" stroke-width="3" d="M16 12v15M9 28h14"/><circle fill="#fce49e" cx="16" cy="10" r="8"/><path stroke="#d6975f" d="M9 9h14m-13 4h12"/>',
  tree:'<path stroke="#bd7543" stroke-width="4" d="M16 9v16"/><path fill="#62b28a" d="M9 17C-2 12 6 5 10 6c2-8 14-6 13 2 9 1 7 12-2 10z"/><path fill="#e59366" d="M8 21h16l-3 8H11z"/>',
  crate:'<path fill="#ffb0bf" d="M5 16Q0 7 9 7q2-10 9 0 9-7 9 7z"/><path fill="#cc8e58" d="M3 14h26v13H3z"/><path d="M4 20h24M6 15l18 12m0-12L6 27"/>'
});
Object.assign(Layout81.pieces,{gardenSeat:'藤椅',trellis:'花架',bird:'鳥浴池',clock85:'座鐘',arch:'藤花拱門'});
Object.assign(Layout81.icons,{
  gardenSeat:'<path d="M8 5h16v15H8z" fill="#67ada8"/><path d="M9 20v8m14-8v8M8 10h16M8 15h16"/><rect x="6" y="17" width="20" height="6" rx="2" fill="#fce1aa"/>',
  trellis:'<path stroke="#e2a66b" stroke-width="3" d="M6 28V6h20v22M6 14h20M6 21h20"/><path d="M4 10Q7 1 17 6Q26 1 29 9Q22 14 16 10Q8 15 4 10" fill="#83c893"/><circle cx="12" cy="10" r="4" fill="#ff98a1"/><circle cx="21" cy="8" r="4" fill="#f292a0"/>',
  bird:'<path fill="#ffdeae" d="M4 12h24q0 7-9 7v5l5 4H8l5-4v-5Q4 19 4 12"/><ellipse cx="16" cy="12" rx="12" ry="3" fill="#91d9fc"/><path fill="#6595ec" d="M21 13q-5 0-4-9l4 3q8-7 6 1z"/>',
  clock85:'<path fill="#c18148" d="M8 5h16v23H8z"/><circle cx="16" cy="11" r="7" fill="#ffe7ab"/><path d="M16 6v5h4m-4 7v6" fill="none"/><circle cx="16" cy="24" r="2.6" fill="#ffe099"/>',
  arch:'<path stroke="#d29f60" stroke-width="3" d="M5 29V7h22v22"/><path stroke="#c2a4fb" stroke-width="4" stroke-linecap="round" d="M6 8v11m5-11v6m5-6v4m5-4v7m5-7v12"/><path d="M3 9q5-8 13-4q9-4 13 4" fill="#8bc68e"/>'
});
