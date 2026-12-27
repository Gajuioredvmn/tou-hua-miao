const Layout81 = {
  pieces: { bench:'木凳', rug:'花毯', tea:'茶几', bloom:'花盆', light:'夜燈' },
  openSpot(i) {
    return Number.isInteger(i) && i>=0 && i<54 && i%9!==4 && ![8,9,15,16,17,39,41,48,50,51,52,53].includes(i);
  },
  valid(o) {
    return !!o && typeof o==='object' && !Array.isArray(o)
      && Object.keys(o).every(k=>Object.prototype.hasOwnProperty.call(this.pieces,k) && this.openSpot(o[k]))
      && new Set(Object.values(o)).size===Object.keys(o).length;
  },
  xy(i) { return [3.5+i%9,(i>=45?17.45:11.5+Math.floor(i/9))]; },
  icons: {
    bench:'<path fill="#945032" d="M7 14h4v13H7zm14 0h4v13h-4z"/><rect x="3" y="8" width="26" height="9" rx="2" fill="#e5a15d"/><path d="M5 12h22M7 20h18"/>',
    rug:'<path d="M5 6v20m22-20v20" stroke="#ffd8ac" stroke-width="4" stroke-dasharray="2 2"/><path fill="#cd6178" d="M5 6h22v20H5z"/><path fill="#ffe6ad" d="m16 9 7 7-7 7-7-7z"/>',
    tea:'<path d="M13 13h6v10l3 3H10l3-3z" fill="#ad6a43"/><ellipse cx="16" cy="14" rx="13" ry="6" fill="#ffdb97"/><path fill="#a9e5de" d="M12 6h8v6a4 3 0 0 1-8 0z"/>',
    bloom:'<path fill="#66b992" d="M16 22Q3 21 3 12q10-1 13 7 4-10 13-8-1 9-13 11"/><path fill="#e78d66" d="M8 18h16l-3 10H11z"/><path fill="#fc96b3" d="M12 5q4-8 8 0 8-1 4 6 0 6-8 3-8 4-8-3-4-7 4-6"/><circle fill="#ffde6b" cx="16" cy="9" r="3"/>',
    light:'<path fill="#af734d" d="M15 12h2v12h6v3H9v-3h6z"/><path fill="#ffd880" d="M9 5h14l5 12H4z"/><path d="M8 14h16" stroke="#e78e62"/>'
  },
  icon(k) { return `<svg aria-hidden="true" viewBox="0 0 32 32" stroke="#552f33" stroke-width="1.4" stroke-linejoin="round">${this.icons[k]}</svg>`; },
  open(run,back,checkpoint) {
    const draft=this.valid(run.layout81)?{...run.layout81}:{};
    const finish=Decor82.valid(run.decor82)?{...run.decor82}:{floor:0,wall:0};
    finish.turn={...finish.turn};
    let pick='bench';
    const items=Object.keys(this.pieces).filter(k=>k==='star86'?draft.star86!=null||run.life86?.letters?.length===3:k!=='arch'||draft.arch!=null||run.courtyard85?.harvest?.every(n=>n>0));
    const extension=run.world84?.extension||0;
    const undo=[];
    const remember=()=>{undo.push({draft:{...draft},finish:{...finish,turn:{...finish.turn}}});if(undo.length>30)undo.shift();};
    const cells=Array.from({length:36+extension*9},(_,i)=>this.openSpot(i)?
      `<button class="${i>=36?'new84':''}" data-spot="${i}"></button>`:`<span>${i%9===4?'┊':'×'}</span>`).join('');
    const buttons=items.map(k=>`<button data-piece="${k}">${this.icon(k)}${this.pieces[k]}</button>`).join('');
    const apply=()=>{
      const old=run.layout81,material=run.decor82;
      run.decor82=finish;run.layout81=draft;
      // 不要把劇情或尚未結清的營業資料當作新一天寫入。
      const ok=checkpoint?checkpoint():Vault81.patch(run,['layout81','decor82']);
      if(ok===false){
        run.layout81=old;run.decor82=material;
        root.querySelector('[aria-live]').textContent='未能寫入，原本布置已保留。請檢查儲存空間或其他分頁。';return;
      }
      UI.closeModal();back();
    };
    UI.modal(`<p class="eyebrow">花店・入口區</p><h2>布置花店</h2>
      <p>點選家具後放到地板，也可拖曳已擺好的家具交換位置。再點原位收回。${extension===2?'最下排是騎樓庭院。':'到「巷口拾光」擴建店面。'}</p>
      ${Decor82.menu()}
      <div class="shelf81 nav81">${buttons}</div>
      <div class="room81"><small>花架　　　　櫃台</small><div class="floor81">${cells}</div><small>大門</small></div>
      <div class="nav81"><button data-turn85>旋轉 90°</button><button data-undo84>上一步</button><button data-clear>全部收回</button></div>
      <div class="nav81"><button data-sample>窗邊茶座</button><button data-garden85>庭園咖啡</button><button data-reading85>貓咪書房</button></div>
      <p aria-live="polite"></p>`, [
      {label:'取消',onClick:back},{label:'套用布置',primary:true,keep:true,onClick:apply}
    ],{pause:true,cls:'folio81',cancel:0});
    const root=UI.cardEl; const palette=Decor82.attach(root,finish,remember);
    const update=()=>{
      root.querySelector('[data-undo84]').disabled=!undo.length;
      for (const b of root.querySelectorAll('[data-piece]')) {
        b.setAttribute('aria-pressed',b.dataset.piece===pick);
        b.classList.toggle('placed',draft[b.dataset.piece]!==undefined);
      }
      for (const b of root.querySelectorAll('[data-spot]')) {
        const i=Number(b.dataset.spot), k=items.find(key=>draft[key]===i);
        b.innerHTML=k?this.icon(k):'';
        if(k)b.firstChild.style.transform='rotate('+90*(finish.turn[k]||0)+'deg)';
        b.setAttribute('aria-label',(1+Math.floor(i/9))+' 排 '+(1+i%9)+' 格，'+(this.pieces[k]||'空位'));
        b.setAttribute('aria-pressed',k===pick);
      }
      root.querySelector('[aria-live]').textContent=`${this.pieces[pick]} ${90*(finish.turn[pick]||0)}°　・　已擺放 ${Object.keys(draft).length} / ${items.length}`;
    };
    for (const b of root.querySelectorAll('[data-piece]')) b.onclick=()=>{pick=b.dataset.piece;update();};
    root.querySelector('[data-turn85]').onclick=()=>{
      remember();finish.turn[pick]=((finish.turn[pick]||0)+1)%4;update();
    };
    const place=b=>{
      remember();
      const i=Number(b.dataset.spot), old=draft[pick], k=items.find(key=>draft[key]===i);
      if (k===pick) delete draft[pick];
      else {
        if (k) { if (old===undefined) delete draft[k]; else draft[k]=old; }
        draft[pick]=i;
      }
      update(); SFX.play('ui');
    };
    const grid=root.querySelector('.floor81');let drag=null,suppress=0;
    for(const b of grid.querySelectorAll('[data-spot]')){
      b.onclick=()=>{if(performance.now()>suppress)place(b);};
      b.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        const k=items.find(key=>draft[key]===+b.dataset.spot);
        if(k){drag={k,x:e.clientX,y:e.clientY,b};b.setPointerCapture(e.pointerId);}
      };
      b.onpointermove=e=>{
        if(!drag||!e.isPrimary)return;
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){
          drag.moved=true;pick=drag.k;update();
          const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-spot]');
          grid.querySelector('.drop85')?.classList.remove('drop85');
          hit?.classList.add('drop85');
        }
      };
      b.onpointercancel=()=>{drag=null;grid.querySelector('.drop85')?.classList.remove('drop85');};
      b.onpointerup=e=>{
        if(!drag||!e.isPrimary)return;
        if(drag.moved){
          suppress=performance.now()+300;
          const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-spot]');
          if(hit&&hit!==b&&grid.contains(hit))place(hit);
        }
        b.onpointercancel();
      };
    }
    root.querySelector('[data-undo84]').onclick=()=>{
      if(!undo.length)return;
      const state=undo.pop();items.forEach(k=>delete draft[k]);
      Object.assign(draft,state.draft);Object.assign(finish,state.finish);palette();update();
    };
    root.querySelector('[data-clear]').onclick=()=>{remember();items.forEach(k=>delete draft[k]);update();};
    root.querySelector('[data-sample]').onclick=()=>{remember();items.forEach(k=>delete draft[k]);Object.assign(draft,{bench:25,rug:24,tea:33,bloom:35,light:26});update();};
    const set=(pieces,floor,wall)=>{
      remember();items.forEach(k=>delete draft[k]);Object.assign(draft,pieces);
      Object.assign(finish,{turn:{},floor,wall});palette();update();
    };
    root.querySelector('[data-garden85]').onclick=()=>set({gardenSeat:10,tea:11,tree:18,bird:24,trellis:7,crate:33},2,2);
    root.querySelector('[data-reading85]').onclick=()=>set({shelf:0,cushion:10,bench:20,tea:21,tall:28,clock85:26,rug:29},1,3);
    update();
  },
  // 一套小家具只建模一次。WebGL 重建後才需要重建網格。
  mesh(k,turn=0) {
    if (this.gen!==GL3.gen) { this.cache={}; this.gen=GL3.gen; }
    const key=k+'-'+turn;if (this.cache[key]) return this.cache[key];
    const m=new MeshBuilder(), palette={};
    const surf=col=>palette[col] || (palette[col]={img:paintFlat(col)});
    const box=(col,x,h,z,w,t,d)=>{
      const s=surf(col);
      m.box(x-w/2,h,z-d/2,x+w/2,h+t,z+d/2,{top:s,left:s,right:s,back:s,front:s});
    };
    const disc=(col,x,y,z,r,h)=>m.cyl(surf(col).img,x,y,z,r,h,14,undefined,surf(col));
    const wood='#975436', gold='#eca759', cream='#ffe6b3', mint='#5fa498';
    if(k==='star86'){
      disc('#4c788f',0,.01,0,.3,.09);disc(gold,0,.095,0,.23,.055);disc('#446786',0,.145,0,.038,.75);
      disc('#579aaa',0,.87,0,.26,.07);disc('#fff1bb',0,.94,0,.21,.34);disc(gold,0,1.27,0,.24,.056);
      for(let j=0;j<5;j++){
        const a=j*1.256637;box('#ffcb62',.21*Math.cos(a),1.01,.21*Math.sin(a),.04,.26,.04);
        disc('#fff6da',.13*Math.cos(a),1.34+.05*(j%2),.13*Math.sin(a),.044,.055);
      }
    }else if (k==='gardenSeat'){
      for(const x of [-.28,.28])for(const z of [-.22,.22])box(wood,x,0,z,.055,.4,.055);
      box('#55949b',0,.34,0,.72,.1,.56);box('#ffdca6',0,.44,0,.64,.045,.45);
      for(const x of [-.3,.3])box(wood,x,.35,-.23,.06,.52,.06);
      for(const y of [.56,.72])box(mint,0,y,-.24,.7,.11,.05);
    }else if(k==='clock85'){
      box(wood,0,0,0,.46,1.12,.35);box(cream,0,.15,.17,.28,.77,.02);
      disc(wood,0,1.1,0,.32,.1);box('#8d5540',0,.27,.2,.035,.48,.03);
      box(gold,0,.23,.195,.14,.13,.05);box(cream,0,.73,.19,.36,.34,.02);
      box(wood,0,.86,.21,.025,.17,.025);box(wood,.05,.86,.21,.12,.025,.025);
    }else if(k==='bird'){
      disc(cream,0,0,0,.25,.08);disc('#ae8478',0,.08,0,.1,.42);
      disc(cream,0,.5,0,.42,.12);disc('#6dcada',0,.617,0,.37,.016);
      disc('#597ca7',.22,.64,.19,.105,.13);disc('#375075',.19,.75,.19,.072,.075);
      disc(gold,.11,.76,.19,.04,.03);
    }else if(k==='trellis'||k==='arch'){
      const arch=k==='arch',h=arch?1.65:1.01;
      for(const x of [-.39,.39])box(wood,x,0,0,.07,h,.09);
      box(gold,0,h,0,.94,.075,.14);
      if(!arch)for(let i=0;i<4;i++)box(wood,0,.15+i*.23,0,.83,.045,.05);
      for(let j=0;j<9;j++){
        const x=j*.1-.4;
        disc('#618761',x,h+.05,0,.088,.087);
        for(let a=0;a<2+(j%4);a++)disc(arch?(a%2?'#c396ed':'#ead1ff'):'#ee9098',x,h-.064*a,.097,.052-a*.006,.059);
      }
    }else if (k==='bench') {
      for (const x of [-.31,.31]) for (const z of [-.14,.14]) box(wood,x,0,z,.075,.32,.075);
      for (const z of [-.15,0,.15]) box(gold,0,.3,z,.89,.07,.14);
      for (const z of [-.14,.14]) box(wood,0,.15,z,.65,.05,.055);
      box(mint,0,.38,0,.65,.07,.37);
    } else if (k==='tea') {
      disc(wood,0,0,0,.24,.05); disc(gold,0,.05,0,.07,.41); disc(wood,0,.44,0,.4,.06);
      disc(cream,0,.50,0,.38,.035);
      for (const x of [-.16,.16]) {
        disc(mint,x,.535,0,.105,.022); disc(mint,x,.56,0,.07,.094);
        disc(wood,x,.655,0,.055,.006);
      }
    } else if (k==='rug') {
      box('#c75e74',0,.012,0,.94,.015,.82);
      for (const z of [-.34,.34]) box(cream,0,.028,z,.92,.005,.035);
      for (let i=0;i<6;i++) disc('#ffe5bc',.14*Math.sin(i*Math.PI/3),.031,.14*Math.cos(i*Math.PI/3),.081,.004);
      disc(gold,0,.033,0,.1,.006);
    } else if (k==='light') {
      disc(wood,0,0,0,.18,.06); disc(gold,0,.04,0,.035,.66);
      for (let i=0;i<6;i++) disc(i?cream:gold,0,.63+i*.05,0,.28-i*.022,.051);
      disc(gold,0,.93,0,.16,.03);
    } else if(k==='cushion') {
      disc('#b76266',0,0,0,.43,.12);disc('#f29491',0,.11,0,.4,.07);disc('#ffd0ba',0,.17,0,.33,.022);
      for(let i=0;i<12;i++)disc('#f7a2a1',Math.sin(i*TAU/12)*.365,.18,Math.cos(i*TAU/12)*.365,.085,.045);
    } else if(k==='shelf') {
      for(const x of [-.38,.38])box(wood,x,0,0,.06,.8,.35);
      for(const y of [0,.38,.76])box(gold,0,y,0,.8,.045,.37);
      for(let i=0;i<12;i++)box([mint,cream,'#d17667','#596987'][i%4],-.295+(i%6)*.115,.05+.38*(i>5),0,.095,.24+.04*(i%3),.26);
    } else if(k==='tall') {
      disc(wood,0,0,0,.21,.06); disc(gold,0,.06,0,.027,1.15);
      for(let i=-4;i<=4;i++)disc(i%2?'#f9b168':'#ffe399',0,1.18+i*.06,0,.265*Math.sqrt(1-i*i/21),.063);
      disc(wood,0,1.47,0,.08,.05);
    } else if(k==='tree') {
      disc(mint,0,0,0,.21,.36);disc(wood,0,.33,0,.05,.68);
      for(let j=0;j<3;j++)for(let i=0;i<6;i++)
        disc(j===1?'#32816b':'#72ac65',Math.sin(i)*.17,.65+j*.19,Math.cos(i)*.17,.18-.022*j,.25);
    } else if(k==='crate') {
      box(wood,0,0,0,.8,.32,.45);
      for(const y of [.03,.21])box(gold,0,y,0,.84,.095,.47);
      for(let i=0;i<6;i++) {
        const x=-.26+.26*(i%3),z=i>2?.09:-.1;
        disc('#488459',x,.32,z,.14,.12);disc(i%2?'#e77b96':cream,x,.43,z,.11,.09);
        disc(gold,x,.52,z,.042,.018);
      }
    } else {
      disc('#ce7051',0,0,0,.19,.3); disc('#e38a63',0,.27,0,.225,.065);
      for (let i=0;i<5;i++) {
        const x=.18*Math.sin(i*2.4), z=.18*Math.cos(i*2.4), h=.56+i*.046;
        disc('#498458',x,.33,z,.021,h-.33); disc('#5d9d65',x,.4,z,.1,.06);
        for(let j=0;j<5;j++) disc(i%2?'#ffa6ba':'#f96584',x+.065*Math.sin(j*1.26),h,z+.065*Math.cos(j*1.26),.052,.07);
        disc('#ffce5e',x,h+.03,z,.044,.065);
      }
    }
    // 將角度烘入頂點和法線，每件家具每個方向只建一次。
    for(let n=0;n<turn;n++)for(const v of m.groups.values())for(let i=0;i<v.length;i+=8){
      const x=v[i],nx=v[i+3];v[i]=-v[i+2];v[i+2]=x;v[i+3]=-v[i+5];v[i+5]=nx;
    }
    return this.cache[key]=m.build();
  },
  paint(sc,F) {
    const o=sc.run.layout81; if (!this.valid(o)) return;
    for (const [k,i] of Object.entries(o)) {
      const [x,z]=this.xy(i);
      for (const p of this.mesh(k,sc.run.decor82?.turn?.[k]||0)) F.lit.push({...p,sh:k!=='rug',o:{off:[x,0,z]}});
      if (k!=='rug') shadowAt(F,x*TS,z*TS,.84,.52,.74);
      if(k==='star86')glowQuad(F.glow,x,1.15,z+.16,1.08,[.55,.86,1,.72]);
      if (k==='tall') glowQuad(F.glow,x,1.19,z+.25,.64,[1,.74,.45,.62]);
      if (k==='light') {
        glowQuad(F.glow,x,.76,z+.08,.53,[1,.65,.29,.52]);
        glowQuad(F.glow,x,.76,z+.11,.22,[1,.81,.5,.75]);
      }
    }
  },
  flat(sc,ctx) {
    Decor82.flat(sc,ctx);
    const o=sc.run.layout81; if (!this.valid(o)) return;
    ctx.save();
    for (const [k,i] of Object.entries(o)) {
      const [tx,tz]=this.xy(i), x=tx*TS-5,y=tz*TS-4;
      if (k==='bloom') {drawSpr(ctx,G.S.obj.smallPot,x+5,y+7);continue;}
      ctx.save();ctx.translate(x+5,y+4);ctx.rotate((sc.run.decor82?.turn?.[k]||0)*Math.PI/2);ctx.translate(-x-5,-y-4);
      ctx.fillStyle='#783e37'; ctx.fillRect(x+1,y+3,8,6);
      ctx.fillStyle=({star86:'#69bbc8',bench:'#70b3a6',light:'#ffdc83',tea:'#ffd79c',rug:'#cb627d',cushion:'#ffa8a7',shelf:'#826443',tall:'#ffe28d',tree:'#75b271',crate:'#e6a876',trellis:'#eeb2aa',gardenSeat:'#68bdaa',bird:'#74cecd',clock85:'#ffcd74',arch:'#cd93d6'})[k];
      ctx.fillRect(x,y,10,7);ctx.fillStyle='#fff5cf';ctx.fillRect(x+3,y+2,4,3);ctx.restore();
    }
    ctx.restore();
  }
};
