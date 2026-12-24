// Χωρίς ίντερνετ: χώρες και διαδρομές που κατέβηκαν από πριν, φυλαγμένες μέσα στο κινητό.
// Όροι OpenFreeMap: κάθε κατέβασμα το ξεκινά ο χρήστης, ως 3.000 πλακίδια και 50 MB, ως 4 μαζί.
(function(){
const OFM="https://tiles.openfreemap.org/",MAXT=2990,MAXB=48e6,PAR=4;
const db=new Promise(ok=>{try{const r=indexedDB.open("odigon",1);r.onupgradeneeded=()=>{for(const s of["tiles","files","packs","pois"])r.result.createObjectStore(s)};r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch{ok(null)}});
const get=async(s,k)=>{const d=await db;return d?new Promise(ok=>{const q=d.transaction(s).objectStore(s).get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)}):null};
const put=async(s,k,v)=>{const d=await db;if(!d)throw Error("full");return new Promise((ok,bad)=>{const x=d.transaction(s,"readwrite");x.objectStore(s).put(v,k);x.oncomplete=()=>ok();x.onerror=x.onabort=()=>bad(Error("full"))})};
const del=async(s,ks)=>{const d=await db;if(d)await new Promise(ok=>{const x=d.transaction(s,"readwrite"),o=x.objectStore(s);for(const k of ks)o.delete(k);x.oncomplete=x.onerror=x.onabort=()=>ok()})};
const all=async s=>{const d=await db;return d?new Promise(ok=>{const q=d.transaction(s).objectStore(s).getAll();q.onsuccess=()=>ok(q.result);q.onerror=()=>ok([])}):[]};
const Z=typeof CompressionStream!=="undefined"&&typeof DecompressionStream!=="undefined";
const pipe=(b,s)=>new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer();
const zip=async b=>Z?{z:1,b:await pipe(b,new CompressionStream("gzip"))}:{b},unzip=async r=>r.z?pipe(r.b,new DecompressionStream("gzip")):r.b;
// Η διεύθυνση των πλακιδίων αλλάζει κάθε εβδομάδα. Κρατιέται η τελευταία γνωστή.
let tplP=null;const tpl=()=>tplP||(tplP=fetch(OFM+"planet").then(r=>r.json()).then(j=>{try{localStorage.setItem("tw:tpl",j.tiles[0])}catch{}return j.tiles[0]}).catch(e=>{tplP=null;let x;try{x=localStorage.getItem("tw:tpl")}catch{}if(x)return x;throw e}));
const urlOf=(u,k)=>{const[z,x,y]=k.split("/");return u.replace("{z}",z).replace("{x}",x).replace("{y}",y)};
async function grab(u,sig){const r=await fetch(u,sig?{signal:sig}:undefined);if(r.status===404||r.status===204)return new ArrayBuffer(0);if(!r.ok)throw Error("http "+r.status);return r.arrayBuffer()}
let missed=false;
// Ό,τι είδες στον χάρτη μένει στο κινητό, ως 2.500 πλακίδια. Τα πιο παλιά φεύγουν πρώτα, εκτός αν είναι σε κατεβασμένη χώρα ή διαδρομή
const SEEN=2500;let seen=null,seenT=0;
async function keep(k,b){if(!b.byteLength)return;try{const r=await zip(b);await put("tiles",k,r);if(!seen)seen=((await get("packs","seen"))||{keys:[]}).keys;if(!seen.includes(k))seen.push(k);clearTimeout(seenT);seenT=setTimeout(trim,1500)}catch{}}
async function trim(){try{let old=[];if(seen.length>SEEN){old=seen.splice(0,seen.length-SEEN+200);const k=new Set(seen);for(const p of await all("packs"))if(p.id!=="seen")for(const x of p.keys||[])k.add(x);old=old.filter(x=>!k.has(x))}await put("packs","seen",{id:"seen",keys:seen});if(old.length)await del("tiles",old)}catch{}}
if(window.maplibregl)maplibregl.addProtocol("od",async(p,ac)=>{
  const[kind,...rest]=p.url.slice(5).split("/"),k=rest.join("/");
  if(kind==="t"){const r=await get("tiles",k);if(r)return{data:await unzip(r)};try{const b=await grab(urlOf(await tpl(),k),ac&&ac.signal);keep(k,b);return{data:b}}catch(e){if(!(ac&&ac.signal.aborted))missed=true;throw e}}
  const r=await get("files",k);if(r)return{data:p.type==="json"?JSON.parse(new TextDecoder().decode(r)):r};
  try{const b=await grab(OFM+k,ac&&ac.signal);put("files",k,b).catch(()=>{});return{data:p.type==="json"?JSON.parse(new TextDecoder().decode(b)):b}}
  catch(e){if(/^fonts/.test(k))return{data:new ArrayBuffer(0)};throw e} // χωρίς γράμματα, αλλά με δρόμους
});
// Γράμματα (λατινικά, ελληνικά, κυριλλικά) και εικονίδια
async function files(){const L=[];for(const f of["Noto Sans Regular","Noto Sans Bold","Noto Sans Italic"])for(const a of[0,256,768,1024,8192])L.push("fonts/"+encodeURIComponent(f)+"/"+a+"-"+(a+255)+".pbf");for(const s of["","@2x"])for(const e of[".json",".png"])L.push("sprites/ofm_f384/ofm"+s+e);
  for(const k of L)if(!await get("files",k))try{await put("files",k,await grab(OFM+k))}catch(e){if(e.message==="full")throw e}}
const TX=(lon,z)=>Math.floor((lon+180)/360*2**z),TY=(lat,z)=>{const r=lat*Math.PI/180;return Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*2**z)};
const LON=(x,z)=>x/2**z*360-180,LAT=(y,z)=>Math.atan(Math.sinh(Math.PI*(1-2*y/2**z)))*180/Math.PI;
// Όλα τα πλακίδια μιας χώρας, από το πιο γενικό στο πιο λεπτομερές
function country(cc,zmax){
  const R=(window.BORDERS[cc]||[]).filter(r=>r.some(p=>p[0]>-25&&p[0]<46&&p[1]>34&&p[1]<72)),inside=p=>R.some(r=>{let k=false;for(let a=0,b=r.length-1;a<r.length;b=a++)if((r[a][1]>p[1])!==(r[b][1]>p[1])&&p[0]<(r[b][0]-r[a][0])*(p[1]-r[a][1])/(r[b][1]-r[a][1])+r[a][0])k=!k;return k});
  const out=[];let prev=null;
  for(let z=4;z<=zmax;z++){const edge=new Set,full=new Set,s=360/2**z/4;
    for(const r of R)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],n=Math.max(1,Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])*1.6)/s));for(let k=0;k<n;k++)edge.add(TX(a[0]+(b[0]-a[0])*k/n,z)+"/"+TY(a[1]+(b[1]-a[1])*k/n,z))}
    if(!prev){for(const r of R){const X=r.map(p=>TX(p[0],z)),Y=r.map(p=>TY(p[1],z));for(let x=Math.min(...X);x<=Math.max(...X);x++)for(let y=Math.min(...Y);y<=Math.max(...Y);y++)if(!edge.has(x+"/"+y)&&inside([LON(x+.5,z),LAT(y+.5,z)]))full.add(x+"/"+y)}}
    else{for(const k of prev.full){const[x,y]=k.split("/").map(Number);for(const d of[[0,0],[1,0],[0,1],[1,1]])full.add((2*x+d[0])+"/"+(2*y+d[1]))}
      for(const k of prev.edge){const[x,y]=k.split("/").map(Number);for(const d of[[0,0],[1,0],[0,1],[1,1]]){const u=2*x+d[0],v=2*y+d[1];if(!edge.has(u+"/"+v)&&inside([LON(u+.5,z),LAT(v+.5,z)]))full.add(u+"/"+v)}}}
    for(const k of edge)out.push(z+"/"+k);for(const k of full)out.push(z+"/"+k);prev={edge,full}}
  return[...new Set(out)];
}
// Λωρίδα γύρω από μια διαδρομή: πρώτα γενικός χάρτης, μετά λεπτομέρεια πάνω στον δρόμο, μετά δεξιά και αριστερά
function corridor(r){
  const N=window.Nav,o=new Set;
  for(let z=5;z<=12;z++){const st=Math.min(5000,3e7/2**z);for(let m=0;m<=r.len+st;m+=st){const p=N.at(r,Math.min(m,r.len)).p,x=TX(p[0],z),y=TY(p[1],z);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)o.add(z+"/"+(x+a)+"/"+(y+b))}}
  const z14=(from,to,side)=>{for(let m=Math.max(0,from);m<=Math.min(r.len,to);m+=500){const q=N.at(r,m);for(const s of side){const a=(q.dir+90)*Math.PI/180;o.add("14/"+TX(q.p[0]+s*.012*Math.sin(a),14)+"/"+TY(q.p[1]+s*.0075*Math.cos(a),14))}}};
  z14(0,25000,[0,-1,1]);z14(r.len-25000,r.len,[0,-1,1]);for(const m of r.mans)z14(m.at-1500,m.at+1500,[0,-1,1]);z14(0,r.len,[0]);z14(0,r.len,[-1,1]);
  return[...o];
}
// Κατεβάζει όσα λείπουν, ως το όριο ενός κατεβάσματος. Ό,τι κατέβηκε μένει, ακόμα κι αν κοπεί το σήμα.
async function fill(keys,step,stop,fresh){
  const u=await tpl(),todo=[],have=[];let bytes=0,n=0,err=null,fails=0;
  for(const k of keys){if(todo.length>=MAXT)break;if(!fresh&&await get("tiles",k))have.push(k);else todo.push(k)}
  const tot=todo.length;let i=0;const w=async()=>{while(i<tot&&!err&&bytes<MAXB&&!(stop&&stop())){const k=todo[i++];
    for(let a=0;;a++)try{const r=await zip(await grab(urlOf(u,k)));await put("tiles",k,r);bytes+=r.b.byteLength;have.push(k);fails=0;break}catch(e){if(e.message==="full"){err=e;break}if(a>1){if(++fails>5)err=Error("net");break}await new Promise(r=>setTimeout(r,700*(a+1)))}
    n++;step&&step(Math.min(1,Math.max(n/tot,bytes/MAXB)))}};
  await Promise.all([...Array(PAR)].map(w));return{have,bytes,err};
}
async function drop(id){const P=await all("packs"),me=P.find(p=>p.id===id);if(!me)return;const keep=new Set;for(const p of P)if(p.id!==id)for(const k of p.keys||[])keep.add(k);await del("tiles",(me.keys||[]).filter(k=>!keep.has(k)));await del("packs",[id]);await del("pois",[id])}
window.Off={get,put,del,all,tpl,files,country,corridor,fill,drop,missed(){const m=missed;missed=false;return m}};
})();
