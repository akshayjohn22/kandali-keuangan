/* Finora service worker. Kode aplikasi hanya diganti saat pengguna menekan "Perbarui". */
const C='finora-app',CORE=['index.html'];
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const net=(u)=>fetch(u,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(u.pathname.endsWith('/version.json'))return;
 if(r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){e.respondWith(caches.open(C).then(c=>c.match('index.html').then(m=>m||net('index.html').then(res=>{c.put('index.html',res.clone());return res}))).catch(()=>caches.match('index.html')));return}
 e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))))});
self.addEventListener('message',e=>{if(!e.data||e.data.t!=='update')return;const port=e.ports&&e.ports[0];
 e.waitUntil(caches.open(C).then(async c=>{const keys=await c.keys();const fresh=await Promise.all(['index.html'].concat(keys.map(k=>new URL(k.url).pathname.slice(new URL(self.registration.scope).pathname.length)).filter(n=>n&&n!=='index.html')).map(n=>net(n).then(res=>[n,res]).catch(()=>null)));
  for(const x of fresh)if(x)await c.put(x[0],x[1]);port&&port.postMessage({ok:!!fresh[0]})}).catch(err=>port&&port.postMessage({ok:false,err:String(err)})))});
