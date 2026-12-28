// 只管理同目錄遊戲頁與有版本檔名的道具。存檔、其他遊戲及外部來源不在此範圍內。
const root84=self.registration.scope;
const prefix84='thm-page-'+root84;
const page84=prefix84+'VERSION84';
const packs84='thm-models-'+root84;
const entry84=root84+'index.html';
const pageOK87=res=>Integrity87.matches(res,'ENTRYHASH87','text/html');

async function repairPage87(){
  const cache=await caches.open(page84);
  if(await pageOK87(await cache.match(entry84)))return true;
  const res=await fetch(entry84,{cache:'reload'});
  if(!await pageOK87(res))return false;
  await cache.put(entry84,res);
  return pageOK87(await cache.match(entry84));
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  if(!await repairPage87())throw Error('incomplete release');
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix84)&&k!==page84)await caches.delete(k);
  await self.clients.claim();
})()));

async function navigate87(req){
  let res;
  try{
    res=await fetch(req,{cache:'no-cache'});
    if(res.ok&&res.headers.get('content-type')?.includes('text/html')){
      if(await pageOK87(res))return res;
      // 允許取得更新版本，切換離線版前由新工作程式核對新頁面。
      const html=await res.clone().text(),id=/const THM_BUILD85="([a-f0-9]{16})";const PROP_PACKS83=/.exec(html)?.[1];
      if(id&&id!=='VERSION84'&&html.trimEnd().endsWith('</html>'))return res;
    }
  }catch(_){}
  const prev=await caches.match(entry84,{cacheName:page84}).catch(()=>null);
  return await pageOK87(prev)?prev:res&&!res.ok?res:Response.error();
}
async function model87(req,file){
  const cache=await caches.open(packs84).catch(()=>null);
  const prev=await cache?.match(req).catch(()=>null);
  if(await Integrity87.pack(prev,file))return prev;
  if(prev)await cache.delete(req).catch(()=>{});
  for(let i=0;i<2;i++){
    const res=await fetch(req,{cache:i||prev?'reload':req.cache});
    if(!res.ok)return res;
    if(!await Integrity87.pack(res,file))continue;
    if(cache)try{await cache.put(req,res.clone());}catch(_){}
    return res;
  }
  return Response.error();
}
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(req.mode==='navigate'&&[entry84,root84].includes(url.origin+url.pathname)){
    e.respondWith(navigate87(req));
  }else if(req.url.startsWith(root84)){
    const file=req.url.slice(root84.length);
    if(Object.hasOwn(HASH87,file))e.respondWith(model87(req,file));
  }
});

self.addEventListener('message',e=>{
  if(!e.ports[0])return;
  if(e.data==='thm-build85')e.ports[0].postMessage('VERSION84');
  if(e.data==='thm-check87-VERSION84')e.waitUntil(repairPage87().catch(()=>false).then(ok=>e.ports[0].postMessage(ok)));
});
