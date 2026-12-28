// 花店和巷子共用的立體花器。葉片沿中脈摺成兩面，各自承接環境光。
const Greenery = {
  cache: new Map(),
  atlas: null,
  colors: ['#184946', '#26634b', '#378553', '#5caa59', '#83c977', '#c0dc84', '#f38f95', '#ffdfbb'],
  palette() {
    if (!this.atlas) {
      const [cv, g] = cvs(128, 16);
      this.colors.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 16, 0, 16, 16); });
      this.atlas = cv;
    }
    return this.atlas;
  },
  leaf(m, x, y, z, angle, len, width, rise, color) {
    const dx = Math.cos(angle), dz = Math.sin(angle);
    const at = (t, w, h) => [x + t * dx - w * dz, y + h, z + t * dz + w * dx];
    const a = at(0, 0, 0), mid = at(len * 0.46, 0, rise * 0.62 + width * 0.5), end = at(len, 0, rise);
    for (const side of [-1, 1]) {
      const edge = at(len * 0.46, side * width, rise * 0.52), uv = [(color + (side > 0 ? 1.5 : 0.5)) / 8, 0.5];
      const left = side > 0 ? edge : mid, right = side > 0 ? mid : edge;
      m.tri(this.palette(), a, left, right, null, uv, uv, uv);
      m.tri(this.palette(), end, right, left, null, uv, uv, uv);
    }
  },
  hedge(st) {
    // 一次建完所有草叢。底層保留會被風吹動、能讓花喵躲藏的原始草叢。
    const m = new MeshBuilder();
    for (const b of st.bushes) {
      const R = rng(Math.round(377 * b.x + 97 * b.z));
      for (let i = 0; i < 52; i++) {
        const a = i * 2.4, r = Math.sqrt(R()), x = 0.49 * Math.cos(a) * r, z = 0.37 * Math.sin(a) * r;
        const y = 0.14 + 0.45 * (1 - r * r) + 0.09 * R(), h = R() * 0.19;
        this.leaf(m, b.x + x * b.s, y * b.s, b.z - 0.13 + z, a + R() - 0.5,
          0.1 + 0.1 * R(), 0.045 + R() * 0.035, h, Math.floor(3 * y + R() * 2.5));
      }
    }
    return m.build().map(p => ({ ...p, o: { hedge: true, minLight: [0.22, 0.28, 0.41] } }));
  },
  vessel(style, planted) {
    const id = style + (planted ? '+' : '-');
    if (this.cache.has(id)) return this.cache.get(id);
    const zinc = style === 'zinc', shop = zinc || style === 'plastic', height = shop ? 0.53 : 0.45;
    const colors = { zinc: ['#556374','#9fb1bd','#e4ede7'], plastic: ['#82292b','#cf4c42','#ff9380'],
      clay: ['#993d2a','#d17347','#ffad71'], porcelain: ['#777088','#dfdae4','#fffdfa'] }[style];
    const [img, g] = cvs(128, 128), m = new MeshBuilder(), grad = g.createLinearGradient(0, 0, 0, 128);
    for (const [y, i] of [[0,0],[0.08,2],[0.19,1],[0.215,0],[0.3,1],[0.82,1],[1,0]]) grad.addColorStop(y, colors[i]);
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    if (zinc) {
      for (const y of [52, 98]) { g.fillStyle = colors[0]; g.fillRect(0,y,128,3); g.fillStyle = colors[2]; g.fillRect(0,y+3,128,2); }
      g.fillStyle = '#ffffff46'; g.fillRect(115, 10, 4, 109);
    }
    const rings = [[0,0.19],[0.04,0.208],[0.785,0.275],[0.79,0.313],[0.965,0.315],[1,0.302],[1,0.259],[0.85,0.253]];
    const segments = 20;
    for (let i = 0; i < segments; i++) {
      const a = i * TAU / segments, b = (i + 1) * TAU / segments;
      const point = ([y, r], t) => [r * Math.sin(t), y * height, r * Math.cos(t)];
      for (let j = 1; j < rings.length; j++) {
        const lo = rings[j-1], hi = rings[j];
        m.quad(img, point(hi,a), point(hi,b), point(lo,b), point(lo,a), null,
          [i / segments, j >= 6 ? 0.075 : 1-hi[0], (i+1) / segments, j >= 6 ? 0.21 : 1-lo[0]]);
      }
      const uv = [0.06, 0.5];
      m.tri(this.palette(), [0, height * 0.85, 0], point(rings[7],a), point(rings[7],b), [0,1,0], uv, uv, uv);
    }
    if (planted) for (let i = 0; i < 13; i++) {
      const a = i * 2.4;
      this.leaf(m, 0.08*Math.cos(a), height-0.042, 0.08*Math.sin(a), a, 0.23+0.06*Math.sin(i), 0.064, 0.16+0.09*Math.cos(i*3), 1+i%4);
    }
    const model = m.build(); this.cache.set(id, model); return model;
  },
  draw(F, x, h, z, style, planted, tint) {
    const o = { off: [x, h, z], minLight: [0.36, 0.34, 0.4], tint };
    for (const part of this.vessel(style,planted)) F.lit.push({...part,
      o:planted && part.img===this.atlas?{...o,plant83:true}:o,sh:true});
    shadowAt(F, x * TS, z * TS, 0.86, 0.68, 1, h);
  },
  bucket(F, dsp, t, style, n, tint) {
    const h = dsp.h || 0, y = dsp.y + 0.5, lift = h * Math.cos(R3.pitch);
    if (!GL3.sceneLight86 || (t !== 'empty' && t !== 'wilt' && !BUNCH[t] && !FLOWERS[t])) {
      pushSprite(F.sprites, ART.bucket(t, style, n), dsp.x, y, { lift, minLight: [0.6, 0.56, 0.52], tint });
      shadowAt(F, dsp.x, y, 0.7, 0.32, 1, h); return;
    }
    const full = t !== 'empty' && t !== 'wilt' && n > 0;
    this.draw(F, dsp.x / TS, h, y / TS, style, full, tint);
    if (t === 'wilt') return Blossoms.draw(F,t,1,dsp.x/TS,h,y/TS,true,tint);
    if (!full) return;
    if (FLOWERS[t] || FILLERS.includes(t)) return Blossoms.draw(F,t,n,dsp.x/TS,h,y/TS,true,tint);
    const cv = toonFrame('stems-' + t + '-' + n, 30, 40, () => drawBucketBunch(t, n));
    const a = ART.fix(toonFrameInfo(cv, false, 0.5, 1.28));
    pushSprite(F.sprites, a, dsp.x, y, { lift, minLight: [0.6, 0.56, 0.52], tint });
  },
  planter(F, p, sc, h) {
    const z = (p.y + 0.5) / TS, cp = Math.cos(R3.pitch);
    if (!GL3.q) {
      pushSprite(F.sprites, ART.pot(p,sc), p.x, p.y + 0.5, { lift: h * cp });
      shadowAt(F, p.x, p.y + 0.4, 0.7, 0.28, 1, h); return;
    }
    // 留出一格半的陰影邊界。鏡頭另一端的花圃不用逐盆送給 GPU。
    const [sx,sy,depth] = GL3.project(p.x/TS,h+0.6,z), margin = R3.ppu*1.9;
    if (depth<0 || sx < -margin || sx > R3.W+margin || sy < -margin || sy > R3.H+margin) return;
    const white = ['orchid', 'magnolia', 'peony'].includes(p.t);
    this.draw(F, p.x / TS, h, z, white ? 'porcelain' : 'clay', p.avail);
    const special = ['catflower','flytrap','bubbleflower','singbell','moonbell','lily'].includes(p.t);
    if (p.avail && FLOWERS[p.t] && !special && (p.t !== 'tanhua' || !sc?.tanhuaState || sc.tanhuaState() === 'tanhua'))
      return Blossoms.draw(F,p.t,1,p.x/TS,h,z,false);
    const a = ART.pot(p, sc);
    // 只取原插畫的花冠，開花、採走與曇花的時序仍由遊戲本身控制。
    const crop = 0.432 + a.foot;
    F.sprites.push(billboard(a.img, p.x / TS, z, a.w, a.h - crop, {
      lift: (h + 0.409) * cp, v1: 1 - crop / a.h, minLight: [0.38, 0.35, 0.42]
    }));
  },
};

// 同一花種的莖、葉、花冠共用一份色票和網格。花瓣從深色基部向外捲起，
// 每片有中脈、兩側和較透亮的邊緣，不必在每個鏡頭角度重畫。
const Blossoms = {
  models: new Map(),
  atlas: null,
  types: [],
  palette(t) {
    if (!this.atlas) {
      this.types = Object.keys(FLOWERS).concat(FILLERS,'wilt');
      const rows = 2**Math.ceil(Math.log2(this.types.length));
      const [img,g] = cvs(128, 8*rows);
      this.types.forEach((key,i) => {
        const top = 8*i;
        g.fillStyle = FLOWERS[key]?.color || (key==='pampas'?'#e5ca95':key==='wilt'?'#bf826f':'#fff8de'); g.fillRect(0,top,128,8);
        ['#49113890','#8d285244','#ffc08600','#fffad968','#fffbeab4','#ffc637','#54223b','#ed5483'].forEach((c,j) => {
          g.fillStyle=c; g.fillRect(16*j,top,16,8);
        });
      });
      this.atlas = img;
    }
    const row = (this.types.indexOf(t)+0.5)*8/this.atlas.height;
    return Array.from({length:8}, (_,i) => [(i+0.5)/8,row]);
  },
  // 以花心為原點，沿花軸升起；小角度偏轉讓同一束花朝向不同。
  bloom(m, uv, pos, radius, turn, tilt, count, width, cup, center, sharp, layers) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const point = (a, r, w, h) => {
      const v = Math.sin(a)*r + Math.cos(a)*w;
      return [pos[0]+radius*(Math.cos(a)*r-Math.sin(a)*w), pos[1]+radius*(v*c+h*s), pos[2]+radius*(h*c-v*s)];
    };
    const tri = (a,b,d,i,j,k) => m.tri(this.atlas, a,b,d, null, uv[i],uv[j],uv[k]);
    for (let l=0; l<layers; l++) {
      const n = Math.max(3, count-l*2), scale = 1-l*0.26;
      for (let i=0; i<n; i++) {
        const a = turn+TAU*i/n+l*0.62;
        const p = (r,w,h) => point(a, r*scale,w*width*scale,h*scale+l*0.21);
        const base = p(0,0,0), fold = p(0.56,0,cup*0.37), tip = p(1,0.05,cup+0.06*Math.sin(i*5));
        for (const side of [-1,1]) {
          const edge = p(0.52,side,cup*0.52+0.075), rim = p(sharp?0.69:0.90,side*(sharp?0.69:0.65),cup+0.035);
          if (side>0) {
            tri(base,fold,edge,0,2,1); tri(fold,rim,edge,2,3,1); tri(fold,tip,rim,2,3,3);
          } else {
            tri(base,edge,fold,0,1,2); tri(fold,edge,rim,2,1,2); tri(fold,rim,tip,2,2,3);
          }
        }
      }
    }
    const h = (layers-1)*0.21 + 0.1, r = center===6?0.38:center===0?0.12:0.2;
    for (let j=0; j<9; j++) tri(point(0,0,0,h+0.13),point(TAU*j/9,r,0,h),point(TAU*(j+1)/9,r,0,h),center,center,center);
  },
  model(t,n,shop) {
    const key = t+'/'+n+'/'+shop;
    if(this.models.has(key)){
      const old=this.models.get(key);
      this.models.delete(key);this.models.set(key,old);return old;
    }
    const m = new MeshBuilder(), uv = this.palette(t), group = name => name.split(' ').includes(t);
    const rose = group('rose galaxyrose bluerose dreamcam perfcarn camellia eighteen nightqueen ranunculus peony yaohuang carnation lisianthus'),
          sun = group('sunflower goldsun forever chamomile anemone'), star = group('glasslotus starflower iceflower pinktanhua nightlotus phoenix firebougain poinsettia lotus tanhua dahlia chrysanthemum protea'),
          moth = group('orchid moonorchid bluemoth suxin egret ghostorchid damolan oncidium'), cup = group('tulip blacktulip magnolia calla'),
          tiny = group('giltstar hydrangea rainbowhyd starbaby gyp osmanthus dangui babys galaxy jasmine goldrain'), spike = group('lavender pampas willow');
    const stems = shop ? [0,3,5,tiny||spike ? 6 : 8][n] : sun?2:spike?5:star?2:3;
    const base = shop?0.49:0.405;
    for (let i=0; i<stems; i++) {
      const a = i*2.4, rad = i===0 ? 0 : (shop ? 0.26+0.06*(i%3) : 0.21);
      const x = Math.cos(a)*rad, y = base + (shop?0.69:0.58) - (i?0.11:0) + Math.sin(2*i)*0.08 + (spike?0.16:0);
      const z = Math.sin(a)*rad, r = (sun || star?0.235:moth?0.185:0.164)*(shop && n===3?0.91:1);
      if (t==='wilt') {
        // 第一幕花店的殘花，花梗在頂端彎折，花頭朝下。
        const tip=[x*1.55,base+0.31+0.06*i,z], stem=[uv[1][0],uv[1][1],uv[1][0],uv[1][1]];
        let last=[x*0.15,base-0.07,z*0.15];
        for(let j=1;j<=7;j++) {
          const q=j/7, p=[tip[0]*q,lerp(base,tip[1],q)+0.19*Math.sin(q*Math.PI),tip[2]*q];
          m.quad(this.atlas,last,[last[0]+0.019,last[1],last[2]],[p[0]+0.019,p[1],p[2]],p,[0,0,1],stem);
          if(j===2) Greenery.leaf(m,...p,a,0.18,0.051,-0.16,1);
          last=p;
        }
        this.bloom(m,uv,tip,0.114,a,-0.98,6,0.38,0.64,0,false,1);
        continue;
      }
      const tex = Greenery.palette(), leaf = [0.32,0.5,0.34,0.5];
      m.quad(tex,[x-0.013,y,z],[x+0.013,y,z],[x*0.2+0.018,base,z*0.2],[x*0.2-0.018,base,z*0.2],[0,0,1],leaf);
      m.quad(tex,[x,y,z-0.013],[x,y,z+0.013],[x*0.2,base,z*0.2+0.018],[x*0.2,base,z*0.2-0.018],[1,0,0],leaf);
      for(let j=0;j<3;j++) {
        const k = 0.13+j*0.19;
        Greenery.leaf(m,x*(0.2+0.8*k),base+(y-base)*k,z*(0.2+0.8*k),a+j*2.76,0.22,0.068,0.12,1+j);
      }
      if (t==='fern' || t==='euca') {
        const fern=t==='fern';
        for(let j=0;j<6;j++) {
          const k=0.34+0.125*j;
          for (const side of [-1,1]) Greenery.leaf(m,x*(0.2+0.8*k),base+(y-base)*k,z*(0.2+0.8*k),
            a+side*1.27, (fern?0.23:0.12)*(1-0.07*j),fern?0.022:0.059,0.11,2+j%3);
        }
      } else if(t==='frostplum'||t==='mistpetal'){
        const plum=t==='frostplum';
        this.bloom(m,uv,[x,y,z],r*1.18,a,0.58+0.19*Math.sin(i*4),plum?7:5,
          plum?0.38:0.54,plum?0.33:0.12,plum?7:5,false,plum?2:1);
        if(!plum)this.bloom(m,uv,[x+0.084,y+0.115,z-0.07],0.08,a,0.91,5,0.45,0.24,5,false,1);
      } else if (tiny || spike) {
        const scale = group('babys starbaby gyp willow')?0.044:spike?0.057:0.087;
        for(let j=0;j<7;j++) {
          const b=j*2.4, d=j===0?0:spike?0.034:0.135;
          this.bloom(m,uv,[x+Math.cos(b)*d,y+(spike?-0.045*j:Math.sin(b)*d),z+(j?0:0.05)],scale,b,0.56,4,0.46,0.18,spike?2:5,false,1);
        }
      } else {
        const layers=rose?3:star?2:1, petals=sun?13:t==='glasslotus'?8:star?(t==='starflower'?5:9):rose?8:cup?6:5;
        this.bloom(m,uv,[x,y,z],r,a, (cup?1.19:rose?0.78:0.54)+0.17*Math.sin(i*4),
          petals, sun?0.175:star?0.22:rose?0.38:0.51, cup?0.89:t==='glasslotus'?0.54:rose?0.46:0.18,
          sun && t!=='chamomile'?6:rose?0:moth?7:5, star || cup,layers);
      }
    }
    const model=m.build();this.models.set(key,model);
    // 不同花種、花量和花盆排列不斷增加。保留最近常用網格，淘汰時一併釋放顯示記憶體。
    while(this.models.size>(GL3.frugal83?36:72)){
      const id=this.models.keys().next().value;
      for(const {mesh} of this.models.get(id)) {
        if(mesh.buf && mesh.gen===GL3.gen)GL3.gl.deleteBuffer(mesh.buf);
        mesh.buf=null;
      }
      this.models.delete(id);
    }
    return model;
  },
  draw(F,t,n,x,y,z,shop,tint) {
    const o = { off:[x,y,z], plant83:true, tint, minLight:shop?[0.83,0.79,0.75]:[0.58,0.55,0.68] };
    for (const part of this.model(t,Math.min(n,3),shop)) F.lit.push({...part, o, flower:t, sh:true});
  },
};
