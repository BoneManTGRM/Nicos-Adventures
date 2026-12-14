// A classroom can open one lab without preloading the main site's game library.
// Save only public, static resources, never the URL of a room or its submissions.
const prefix="nico-lessons-v1-";
const version=new URL(location.href).searchParams.get("v");
const name=prefix+version;
const asset=url=>url.origin===location.origin&&!url.search&&
  (url.pathname==="/orbit.svg"||/^\/assets\/[\w.-]+\.(js|css|woff|webp|mp3|png|svg)$/.test(url.pathname));
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const c=await caches.open(name);
 const r=await fetch("/school/",{cache:"reload"});
 if(!r.ok||!r.headers.get("content-type")?.includes("text/html"))throw Error("Missing lesson page");
 await c.put("/school/",r);
 await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 await self.clients.claim();
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)));
})()));
self.addEventListener("message",e=>{
 if(!Array.isArray(e.data)||!e.source?.url.startsWith(location.origin+"/school/"))return;
 e.waitUntil((async()=>{
   const c=await caches.open(name);
   const files=[...new Set(e.data)].slice(0,100);
   await Promise.allSettled(files.map(async s=>{
    const u=new URL(s);
    if(asset(u)&&!await c.match(u)){
     const r=await fetch(u,{cache:"force-cache"});
     if(r.status===200&&!r.headers.get("content-type")?.includes("text/html"))await c.put(u,r);
    }
   }));
 })());
});
self.addEventListener("fetch",e=>{
 const request=e.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 if(url.origin!==location.origin)return;
 if(request.mode==="navigate"&&["/school/","/school","/school/index.html"].includes(url.pathname)){
   e.respondWith(fetch(request).catch(async()=>await (await caches.open(name)).match("/school/")||Response.error()));
   return;
 }
 if(!asset(url))return;
 e.respondWith((async()=>{
   const c=await caches.open(name).catch(()=>null);
   const saved=c&&await c.match(url);
   const range=request.headers.get("Range");
   if(saved&&!range)return saved;
   if(saved&&range&&url.pathname.endsWith(".mp3")){
     const parts=/^bytes=(\d+)-(\d*)$/i.exec(range);
     if(parts){
       const data=await saved.arrayBuffer(),size=data.byteLength;
       const start=Number(parts[1]),end=Math.min(size-1,parts[2]?Number(parts[2]):size-1);
       if(start>end)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
       return new Response(data.slice(start,end+1),{status:206,headers:{"Content-Range":"bytes "+start+"-"+end+"/"+size,"Content-Type":"audio/mpeg","Content-Length":String(end-start+1),"Accept-Ranges":"bytes"}});
     }
   }
   const r=await fetch(request);
   if(c&&r.status===200&&!r.headers.get("content-type")?.includes("text/html"))await c.put(url,r.clone()).catch(()=>{});
   return r;
 })());
});
