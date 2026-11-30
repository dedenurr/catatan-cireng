/* Catatan Cireng: simpan aplikasi di HP supaya bisa dibuka tanpa sinyal.
   Halaman aplikasi diambil dari internet dulu (supaya versi baru langsung terpakai), dan memakai simpanan kalau tidak ada sinyal.
   Halaman lain (mis. format.html untuk karyawan) disimpan terpisah, tidak menimpa aplikasi. */
const C='catatan-cireng-v3';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const scopePath=new URL(self.registration.scope).pathname;
const isApp=r=>{const p=new URL(r.url).pathname;return p===scopePath||p===scopePath+'index.html'};
const netFirst=(r,key)=>caches.open(C).then(async c=>{
  const net=fetch(r,{cache:'no-store'}).then(res=>{if(res&&res.ok)c.put(key,res.clone());return res});
  const res=await Promise.race([net.catch(()=>null),new Promise(ok=>setTimeout(ok,4000))]);
  if(res)return res;
  return (await c.match(key))||net;
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin&&r.mode==='navigate')return;
  if(isApp(r)){e.respondWith(netFirst(r,'./index.html'));return}
  if(r.mode==='navigate'){e.respondWith(netFirst(r,r.url.split('#')[0].split('?')[0]));return}
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
