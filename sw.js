// Offline play. Only files the player saved are kept; anything that has since changed comes from the network first.
const C='pp-offline',url=p=>new URL(p,self.registration.scope).href;
let stale=null;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const read=async(c,k)=>{const r=await c.match(url(k));return r?r.json():null};
const timed=(req,ms)=>new Promise((ok,no)=>{const t=setTimeout(no,ms);fetch(req,{cache:'no-cache'}).then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);no(x)})});
async function page(req){const c=await caches.open(C),have=await read(c,'__have');
 if(!have)return fetch(req);
 try{const r=await timed(req.url,4000);if(!r.ok)throw 0;
  const now=await(await timed(url('files.json')+'?'+Date.now(),4000)).json();
  stale=Object.keys(have).filter(p=>p!=='index.html'&&(!now[p]||now[p][0]!==have[p]));
  await c.put(url('__stale'),new Response(JSON.stringify(stale)));return r}
 catch(x){return await c.match(url('index.html'))||fetch(req)}}
async function file(req,key,path){const c=await caches.open(C),hit=await c.match(key);
 if(!hit)return fetch(req);
 if(!stale)stale=await read(c,'__stale')||[];
 if(stale.includes(path)){try{const r=await timed(req.url,6000);if(r.ok)return r}catch(x){}}
 const range=/bytes=(\d+)-(\d*)/.exec(req.headers.get('range')||'');
 if(!range)return hit;
 const b=await hit.arrayBuffer(),a=+range[1],z=range[2]?Math.min(+range[2],b.byteLength-1):b.byteLength-1;
 return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'video/mp4','Content-Range':'bytes '+a+'-'+z+'/'+b.byteLength,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){e.respondWith(page(req));return}
 const path=u.pathname.slice(new URL(self.registration.scope).pathname.length);
 if(path==='version.txt'||path==='files.json'||path==='sw.js')return;
 e.respondWith(file(req,u.origin+u.pathname,path))});
