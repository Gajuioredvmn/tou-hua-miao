// 只管理同目錄遊戲頁與有版本檔名的道具。存檔、其他遊戲及外部來源不在此範圍內。
const root84=self.registration.scope;
const prefix84='thm-page-'+root84;
const page84=prefix84+'0ffefe66eed20718';
const packs84='thm-models-'+root84;
const entry84=root84+'index.html';
const model84=url=>url.startsWith(root84)&&/^assets\/props\/[a-f0-9]{16}\.js$/.test(url.slice(root84.length));
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const res=await fetch(entry84,{cache:'no-cache'});
  if(!res.ok||!res.headers.get('content-type')?.includes('text/html'))throw Error('page unavailable');
  const html=await res.clone().text();
  if(!html.includes('const THM_BUILD85="0ffefe66eed20718";const PROP_PACKS83=')||!html.includes('</html>'))throw Error('incomplete release');
  await (await caches.open(page84)).put(entry84,res);
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix84)&&k!==page84)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(req.mode==='navigate'&&[entry84,root84].includes(url.origin+url.pathname)){
    e.respondWith((async()=>{
      try{
        const res=await fetch(req,{cache:'no-cache'});
        if(res.ok||res.status<500)return res;
      }catch(_){}
      return (await caches.match(entry84,{cacheName:page84}))||Response.error();
    })());
  }else if(model84(req.url)){
    e.respondWith((async()=>{
      const cache=await caches.open(packs84).catch(()=>null);
      const prev=await cache?.match(req);
      if(prev)return prev;
      const res=await fetch(req);
      if(cache&&res.ok&&res.headers.get('content-type')?.includes('javascript')){
        try{await cache.put(req,res.clone());}catch(_){}
      }
      return res;
    })());
  }
});

self.addEventListener('message',e=>{
  if(e.data==='thm-build85'&&e.ports[0])e.ports[0].postMessage('0ffefe66eed20718');
});
