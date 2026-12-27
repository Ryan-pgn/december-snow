const prefix='snow-'+new URL(self.registration.scope).pathname+'-';
const cacheId=prefix+'my5hykmt';
const required=['index.html','manifest.webmanifest','apple-touch-icon.png','sample.mp3'];
const local=file=>new URL(file,self.registration.scope).href;
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheId);
    await cache.addAll(required.map(file=>new Request(local(file)+(file==='index.html'?'?v=my5hykmt':''),{cache:file==='index.html'?'reload':'default'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const names=await caches.keys();
    await Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==cacheId).map(n=>caches.delete(n)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const u=new URL(event.request.url);u.search='';u.hash='';
  const filename=u.href===self.registration.scope?'index.html':required.find(file=>local(file)===u.href);
  if(!filename)return;
  event.respondWith((async()=>{
    const cached=await (await caches.open(cacheId)).match(local(filename),{ignoreSearch:true});
    return cached||fetch(event.request);
  })());
});
