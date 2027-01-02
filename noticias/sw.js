// Abre sem internet com a última versão (rede primeiro, cópia só se cair)
const C='plantao-v3';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','nucleo.js','locais.js'])).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^plantao-v\d+$/.test(k)&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(u.origin!==location.origin||e.request.method!=='GET')return;
  const k=e.request.mode==='navigate'?'./':u.pathname.endsWith('nucleo.js')?'nucleo.js':u.pathname.endsWith('locais.js')?'locais.js':u.pathname.includes('/tradutor/')?u.pathname+u.search:null;if(!k)return;
  if(u.pathname.includes('/tradutor/')){e.respondWith(caches.match(k).then(r=>r||fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(k,cp))}return r})));return}
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(k,cp))}return r}).catch(()=>caches.match(k).then(r=>r||Response.error())))});
