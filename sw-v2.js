/* Nuit & Jour V2 : fonctionnement hors ligne */
const C='ndj-v2-1';
const FILES=['./v2.html','./v2-icon.png','./v2-icon-512.png','./v2-manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ndj-v2-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin===location.origin){
    if(req.mode==='navigate'||u.pathname.endsWith('/v2.html')){
      // réseau d'abord (pour recevoir les mises à jour), sinon la copie hors ligne
      e.respondWith(timeout(fetch(req),5000).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('./v2.html',cp))}return r}).catch(()=>caches.match('./v2.html')));
      return}
    if(FILES.some(f=>u.pathname.endsWith(f.slice(1))))e.respondWith(caches.match(req).then(r=>r||fetch(req)));
    return}
  // bibliothèque de reconnaissance vocale : gardée en cache après le premier chargement
  if(u.hostname==='cdn.jsdelivr.net'){
    e.respondWith(caches.open(C).then(c=>c.match(req).then(r=>r||fetch(req).then(res=>{if(res.ok)c.put(req,res.clone());return res}))))}
});
