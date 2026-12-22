// Opens instantly from the saved copy, with or without signal, then fetches the
// latest files in the background. A new version shows the next time it's opened.
const CACHE="aisle-order";
const FILES=["./","style.css","sorter.js","app.js","manifest.webmanifest","fonts/archivo.woff2",
  "icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png"];
async function refresh(){
  // all or nothing, so a dropped connection can't leave half an update behind
  const got=await Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:"no-cache"});if(!r.ok)throw Error(f);return[f,r]}));
  const c=await caches.open(CACHE);
  await Promise.all(got.map(([f,r])=>c.put(f,r)));
}
addEventListener("install",e=>{skipWaiting();e.waitUntil(refresh())});
addEventListener("activate",e=>e.waitUntil(clients.claim()));
addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!="GET"||u.origin!=location.origin)return;
  const page=e.request.mode=="navigate";
  if(page)e.waitUntil(refresh().catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(page?"./":e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
