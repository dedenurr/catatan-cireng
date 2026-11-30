/* Catatan Cireng: simpan aplikasi di HP supaya bisa dibuka tanpa sinyal.
   Halaman aplikasi diambil dari internet dulu (supaya versi baru langsung terpakai), dan memakai simpanan kalau tidak ada sinyal. */
const C='catatan-cireng-v2';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const isPage=r=>r.mode==='navigate'||/\/(index\.html)?$/.test(new URL(r.url).pathname);
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(isPage(r)){
    e.respondWith(caches.open(C).then(async c=>{
      const net=fetch(r,{cache:'no-store'}).then(res=>{if(res&&res.ok)c.put('./index.html',res.clone());return res});
      const timeout=new Promise(ok=>setTimeout(ok,4000));
      const res=await Promise.race([net.catch(()=>null),timeout]);
      if(res)return res;
      return (await c.match('./index.html'))||net;
    }));
    return;
  }
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
