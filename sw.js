const CACHE='flower-card-v4';
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(async cache=>{for(const path of ['./','./index.html','./card-v4.html','./music.aac']){const response=await fetch(new Request(path,{cache:'reload'}));if(!response.ok)throw Error('Offline save failed: '+path);await cache.put(path,response)}}).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('flower-card-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(req.mode==='navigate'){try{const fresh=await fetch(new Request(req,{cache:'no-store'}));if(fresh.ok)await cache.put('./index.html',fresh.clone());return fresh}catch(e){return await cache.match('./index.html')||Response.error()}}
  const hit=await cache.match(req.url);if(!hit)return fetch(req);
  const range=req.headers.get('range');if(!range)return hit;
  const blob=await hit.blob(),m=/^bytes=(\d*)-(\d*)$/.exec(range);if(!m||(!m[1]&&!m[2]))return fetch(req);
  const start=m[1]?Number(m[1]):Math.max(0,blob.size-Number(m[2])),end=m[1]?(m[2]?Math.min(Number(m[2]),blob.size-1):blob.size-1):blob.size-1;
  if(start>=blob.size||start>end)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${blob.size}`}});
  return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'audio/aac','Content-Range':`bytes ${start}-${end}/${blob.size}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
 })());
});
