// Opens instantly from the saved copy, with or without signal, then fetches the
// latest files in the background and tells the page if there's a newer version.
const APP="aisle-order";
const FILES=["./","style.css","sorter.js","app.js","manifest.webmanifest","fonts/archivo.woff2",
  "icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png"];

const NOTES=APP+"-notes"; // which saved copy is in use ("live") and which is waiting ("next")
const read=async k=>{const r=await(await caches.open(NOTES)).match(k);return r?r.text():""};
const write=async(k,v)=>(await caches.open(NOTES)).put(k,new Response(v));

// Opens a saved copy, if it's really there
const open=async k=>{const c=k&&await caches.has(k)?await caches.open(k):null;return c&&await c.match("./")?c:null};
// GitHub dates every file afresh each time it publishes. Its servers don't quite agree, so one file can be dated a
// second or two apart depending on which of them answers. Anything within ten seconds counts as the same publish.
const SLACK=10000,when=r=>Date.parse(r.headers.get("last-modified"))||0;
const newest=a=>Math.max(...a.map(when)),oldest=a=>Math.min(...a.map(when));
const same=async(a,b)=>!!b&&await a.clone().text()==await b.clone().text();
const all=how=>Promise.all(FILES.map(async f=>{const r=await fetch(f,how);if(!r.ok)throw Error(f);return r}));

// GitHub tells browsers to hold on to each file for ten minutes. Without this, a reload straight after an update
// can put the old scripts in the new page.
async function relabel(r){
  const h=new Headers(r.headers);h.set("cache-control","no-cache");h.delete("content-encoding");h.delete("content-length");
  return new Response(await r.arrayBuffer(),{headers:h});
}

// Saves a complete new copy beside the one in use. All or nothing, so a dropped
// connection can't leave half an update behind, and old and new files never mix.
async function refresh(){
  const kept=await open(await read("next"))||await open(await read("live"));
  const old=kept?await Promise.all(FILES.map(f=>kept.match(f))):[];
  if(kept&&old.every(Boolean)){ // just ask for the dates first, which is next to nothing to download
    const latest=newest(await all({method:"HEAD",cache:"no-store"}));
    if(latest&&latest<oldest(old)+SLACK)return} // nothing has been published since
  let got=await all({cache:"no-cache"});
  if(kept&&newest(got)>oldest(got)+SLACK){ // caught GitHub part way through publishing, so give it a moment
    await new Promise(r=>setTimeout(r,3000));got=await all({cache:"no-cache"})}
  let changed=false;
  if(kept)for(const[i,r]of got.entries())changed=changed||!await same(r,old[i]); // it could just be the README
  const name=APP+"-"+Date.now(),c=await caches.open(name);
  try{await Promise.all(FILES.map(async(f,i)=>c.put(f,await relabel(got[i]))))}catch(e){await caches.delete(name);throw e}
  await write("next",name);
  if(changed)for(const w of await clients.matchAll())w.postMessage("new version");
}
let busy=null;const check=()=>busy=busy||refresh().catch(()=>{}).finally(()=>{busy=null});
// Swaps a waiting copy in, but only as a page opens, and only if it's really there
async function current(){
  const next=await read("next");
  if(!await open(next))return read("live");
  await write("live",next);await(await caches.open(NOTES)).delete("next");
  for(const k of await caches.keys())if((k==APP||k.startsWith(APP+"-"))&&k!=next&&k!=NOTES)await caches.delete(k);
  return next;
}
async function answer(req,page){
  const name=page?await current():await read("live");
  return name&&await(await caches.open(name)).match(page?"./":req,{ignoreSearch:true})||fetch(req);
}
addEventListener("install",e=>{skipWaiting();e.waitUntil(refresh())});
addEventListener("activate",e=>e.waitUntil(clients.claim()));
addEventListener("message",e=>{if(e.data=="check")e.waitUntil(check())});
addEventListener("fetch",e=>{
  if(e.request.method!="GET"||new URL(e.request.url).origin!=location.origin)return;
  const page=e.request.mode=="navigate",a=answer(e.request,page);
  e.respondWith(a);
  if(page)e.waitUntil(a.then(check,()=>{}));
});
