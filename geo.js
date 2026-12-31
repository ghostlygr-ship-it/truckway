"use strict";
/* Διευθύνσεις από πολλές πηγές. Πρώτα Photon (όλη η Ευρώπη). Αν δεν απαντάει, τα επίσημα μητρώα:
   PDOK (NL), Geopunt (Φλάνδρα), Géoplateforme (FR), swisstopo (CH), και Open-Meteo για πόλεις παντού.
   Δρόμος αλλού: βρίσκεται η πόλη και μετά ο δρόμος μέσα της, από το OpenStreetMap. */
window.Geo=(()=>{
const fold=x=>String(x||"").toLowerCase().replace(/ß/g,"ss").replace(/ø/g,"o").replace(/æ/g,"ae").replace(/ł/g,"l").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const LAND=/^(nederland|netherlands|holland|belgie|belgique|belgium|deutschland|germany|france|frankrijk|duitsland|schweiz|suisse|switzerland|ολλανδια|βελγιο|γερμανια|γαλλια|nl|be|de|fr|ch)$/;
const words=q=>fold(q).split(/[\s,.;/]+/).filter(w=>w&&!LAND.test(w));
const E=encodeURIComponent;let down=0,step=0;
const phDown=()=>Date.now()<down;
const phFail=()=>{step=Math.min(step+1,4);down=Date.now()+[1,5,15,30][step-1]*60000},phOk=()=>{step=0;down=0};
// Ταιριάζει μόνο ό,τι έχει όλες τις λέξεις που έγραψε ο οδηγός. Οι αριθμοί πρέπει να είναι ακριβώς ίδιοι
const hit=(x,w)=>{const h=words(x.n+" "+x.s);return w.filter(k=>/^\d/.test(k)?h.includes(k):h.some(y=>y.startsWith(k)||k.length>4&&y.includes(k))).length};
const src={
  async nl(q,http,me){const j=await http("https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?rows=8&fl=weergavenaam,type,centroide_ll&fq="+E("type:(adres OR weg OR woonplaats OR postcode)")+(me?`&lat=${me.p[1].toFixed(3)}&lon=${me.p[0].toFixed(3)}`:"")+"&q="+E(q),"",9000);
    return((j.response||{}).docs||[]).map(d=>{const g=/POINT\(([-\d.]+) ([-\d.]+)\)/.exec(d.centroide_ll||""),a=String(d.weergavenaam||"").split(", ");return g?{n:a[0],s:a.slice(1).join(", ")+(a.length>1?", ":"")+"NL",p:[+g[1],+g[2]]}:null}).filter(Boolean)},
  async be(q,http){const j=await http("https://geo.api.vlaanderen.be/geolocation/v4/Location?c=6&q="+E(q),"",9000);return(j.LocationResult||[]).map(be)},
  async fr(q,http){const j=await http("https://data.geopf.fr/geocodage/search?limit=6&q="+E(q),"",9000);return(j.features||[]).map(fr)},
  async ch(q,http){const j=await http("https://api3.geo.admin.ch/rest/services/api/SearchServer?type=locations&origins=address,zipcode,gg25&limit=5&sr=4326&searchText="+E(q),"",9000);
    return(j.results||[]).map(r=>{const a=r.attrs||{},m=/^(.*?)\s*<b>(.*?)<\/b>/.exec(a.label||""),t=x=>String(x).replace(/<[^>]*>/g,"").trim();return a.lat?{n:t(m&&m[1]||a.label),s:(m&&m[1]?t(m[2])+", ":"")+"CH",p:[+a.lon,+a.lat]}:null}).filter(Boolean)},
  async city(q,http,me,lang){const j=await http("https://geocoding-api.open-meteo.com/v1/search?count=6&format=json&language="+(/^(en|de|fr|es|it|pt|ru|tr|hi)$/.test(lang)?lang:"en")+"&name="+E(q),"",9000);
    return(j.results||[]).filter(r=>r.longitude>-25&&r.longitude<46&&r.latitude>34&&r.latitude<72).map(r=>({n:r.name,s:[r.admin1&&r.admin1!==r.name?r.admin1:"",r.country_code].filter(Boolean).join(", "),p:[r.longitude,r.latitude],pop:r.population||0,al:q}))}
};
const be=l=>{const c=[l.Zipcode,l.Municipality].filter(Boolean).join(" "),st=[l.Thoroughfarename,l.Housenumber].filter(Boolean).join(" ");return{n:st||c,s:(st?c+", ":"")+"BE",p:[l.Location.Lon_WGS84,l.Location.Lat_WGS84]}};
const fr=f=>{const p=f.properties,c=[p.postcode,p.city].filter(Boolean).join(" ");return{n:p.name||c,s:(p.name&&p.name!==p.city?c+", ":"")+"FR",p:f.geometry.coordinates}};
// Τελευταία λέξη ή λέξεις = πόλη, οι υπόλοιπες = δρόμος και αριθμός
async function street(q,http,over,me,lang){
  const w=q.replace(/\b\d{4,5}\b/g," ").split(/[\s,;]+/).filter(x=>x&&!LAND.test(fold(x))),nr=w.find(x=>/^\d+[a-z]?$/i.test(x)),t=w.filter(x=>x!==nr);
  const pairs=q.includes(",")?(()=>{const a=q.split(",").map(x=>x.replace(/\b\d+[a-z]?\b/gi," ").trim()).filter(x=>x&&!LAND.test(fold(x)));return a.length>1?[[a[0],a[a.length-1]]]:[]})():[];
  if(t.length>1){pairs.push([t.slice(0,-1).join(" "),t[t.length-1]]);if(t.length>2)pairs.push([t.slice(0,-2).join(" "),t.slice(-2).join(" ")])}
  const seen={};for(const[st,ct]of pairs){if(st.length<3||ct.length<2||seen[st+ct])continue;seen[st+ct]=1;const c=(await src.city(ct,http,me,lang).catch(()=>[])).filter(x=>fold(x.n)===fold(ct)||hit(x,words(ct)))[0];if(!c)continue;
    const r=`around:${c.pop>3e5?14000:9000},${c.p[1].toFixed(4)},${c.p[0].toFixed(4)}`,re=st.replace(/str(\.|asse|aße)?$/i,"str").replace(/["\\]/g,"").replace(/[.*+?^${}()|[\]]/g,".");
    const j=await over(`[out:json][timeout:20];${nr?`nwr(${r})["addr:housenumber"="${nr}"]["addr:street"~"${re}",i];out center 6;`:""}way(${r})["highway"]["name"~"${re}",i];out tags center 12;`,24000,0),L=[],nm=new Set;
    for(const e of j.elements||[]){const g=e.tags||{},c2=e.center||e;if(c2.lon==null)continue;const ad=g["addr:housenumber"],n=ad?g["addr:street"]+" "+ad:g.name;if(!n||nm.has(n))continue;nm.add(n);L.push({n,s:[g["addr:postcode"],g["addr:city"]||c.n].filter(Boolean).join(" ")+", "+c.s.split(", ").pop(),p:[c2.lon,c2.lat]})}
    if(L.length)return L}
  return[]}
// Εταιρεία με το όνομά της μέσα σε πόλη, από το OpenStreetMap: «Jumbo Veghel», «Veghel DHL»
async function firm(q,http,over,me,lang){
  const w=q.split(/[\s,;]+/).filter(x=>x&&!LAND.test(fold(x))&&!/^\d/.test(x));if(w.length<2)return[];
  const pairs=[[w.slice(0,-1).join(" "),w[w.length-1]],[w.slice(1).join(" "),w[0]]];if(w.length>2)pairs.splice(1,0,[w.slice(0,-2).join(" "),w.slice(-2).join(" ")]);
  for(const[nm,ct]of pairs){if(nm.length<2||ct.length<3)continue;const c=(await src.city(ct,http,me,lang).catch(()=>[])).filter(x=>fold(x.n)===fold(ct))[0];if(!c)continue;
    const re=nm.replace(/["\\]/g,"").replace(/[.*+?^${}()|[\]]/g,"."),a=`(around:${c.pop>3e5?14000:9000},${c.p[1].toFixed(4)},${c.p[0].toFixed(4)})`;
    const j=await over(`[out:json][timeout:20];(nwr${a}["name"~"${re}",i][~"^(office|shop|industrial|craft|building|landuse|amenity|man_made)$"~"."];nwr${a}["operator"~"${re}",i][~"^(office|industrial|building|landuse|man_made)$"~"."];);out tags center 12;`,24000,0),L=[];
    for(const e of j.elements||[]){const g=e.tags||{},p=e.center||e;if(p.lon==null)continue;const n=g.name||g.operator,s=[[g["addr:street"],g["addr:housenumber"]].filter(Boolean).join(" "),[g["addr:postcode"],g["addr:city"]||c.n].filter(Boolean).join(" "),c.s.split(", ").pop()].filter(Boolean).join(", ");if(!L.some(x=>x.n===n&&x.s===s))L.push({n,s,p:[p.lon,p.lat]})}
    if(L.length)return L}
  return[]}
async function find(q,o){
  const{http,over,me,lang,deep,max=9,dist}=o,w=words(q);
  // Το Photon κρατάει τον πρώτο λόγο όσο βρίσκει ακριβώς αυτό που γράφτηκε. Αλλιώς ρωτάμε και τα επίσημα μητρώα
  let ph=null;if(!phDown())try{ph=await o.photon();if(ph.some(x=>hit(x,w)>=w.length))return ph}catch(e){if(e.message==="net"&&navigator.onLine===false)throw e}
  const join=l=>{const r=[];for(const x of[...l,...(ph||[])])if(!r.some(y=>fold(y.n)===fold(x.n)&&(!dist||dist(y.p,x.p)<3000)))r.push(x);return r.slice(0,max)};
  let bad=0;const K=Object.keys(src),R=await Promise.all(K.map(k=>src[k](q,http,me,lang).catch(()=>{bad++;return[]})));
  if(bad===K.length){if(ph)return ph;throw Error("net")}
  const all=[];R.forEach((l,i)=>l.forEach((x,n)=>{const h=K[i]==="city"&&fold(x.n)!==fold(q)&&!hit(x,w)?w.length:hit(x,w);all.push({x,h,n,k:K[i]})}));
  let L=all.filter(a=>a.h>=w.length);
  // Με αριθμό ψάχνει πρώτα δρόμο, χωρίς αριθμό πρώτα εταιρεία
  if(deep&&over&&!L.length)for(const f of/\b\d+[a-z]?\b/i.test(q)?[street,firm]:[firm,street])try{const s=await f(q,http,over,me,lang);if(s.length)return join(s)}catch{}
  if(!L.length&&!(ph&&ph.length)&&w.length>2)L=all.filter(a=>a.h>=w.length-1);
  // Πόλη με ακριβώς αυτό το όνομα πρώτη, μετά το πιο κοντινό
  const far=a=>me&&dist?Math.min(12,dist(me.p,a.x.p)/8e4):0,sc=a=>a.n+far(a)-(fold(a.x.n)===fold(q)?6:0)-Math.min(5,(a.x.pop||0)/2e5);
  L.sort((a,b)=>sc(a)-sc(b));const out=[];for(const{x}of L)if(!out.some(y=>fold(y.n)===fold(x.n)&&(!dist||dist(y.p,x.p)<3000)))out.push({n:x.n,s:x.s,p:x.p});
  return join(out)}
// Τι υπάρχει σε ένα σημείο
async function at(p,o){const{http,cc}=o;
  if(!phDown())try{return await o.photon()}catch{}
  const c=cc(p),t=[c==="NL"&&(async()=>{const j=await http(`https://api.pdok.nl/bzk/locatieserver/search/v3_1/reverse?lat=${p[1]}&lon=${p[0]}&rows=1&type=adres`,"",9000),d=((j.response||{}).docs||[])[0];if(!d)return null;const a=d.weergavenaam.split(", ");return{n:a[0],s:a.slice(1).join(", ")+", NL",p}}),
    c==="BE"&&(async()=>{const j=await http(`https://geo.api.vlaanderen.be/geolocation/v4/Location?latlon=${p[1]},${p[0]}`,"",9000),l=(j.LocationResult||[])[0];return l?be(l):null}),
    c==="FR"&&(async()=>{const j=await http(`https://data.geopf.fr/geocodage/reverse?lon=${p[0]}&lat=${p[1]}&limit=1`,"",9000),f=(j.features||[])[0];return f?fr(f):null})].filter(Boolean);
  for(const f of t)try{const x=await f();if(x)return x}catch{}
  return null}
// Εταιρείες με όνομα που έχουν ακριβώς αυτόν τον κώδικα, γύρω από το σημείο του (OpenStreetMap)
const firmRow=(e,cc)=>{const g=e.tags||{},c=e.center||e;if(c.lon==null||!g.name)return null;const st=[g["addr:street"],g["addr:housenumber"]].filter(Boolean).join(" "),ci=[g["addr:postcode"],g["addr:city"]].filter(Boolean).join(" "),tel=g.phone||g["contact:phone"]||"";
  return{n:g.name,s:[st,ci,cc].filter(Boolean).join(", "),p:[c.lon,c.lat],...(tel?{tel}:{})}};
const uniq=L=>{const o=[];for(const x of L)if(x&&!o.some(y=>fold(y.n)===fold(x.n)))o.push(x);return o};
async function firms(pc,p,over,cc="NL"){const z=String(pc).replace(/\W/g,"").toUpperCase();if(z.length<4||!p)return[];
  const re="^"+z.replace(/^(\d{4})([A-Z]{2})$/,"$1 ?$2")+"$",j=await over(`[out:json][timeout:15];nwr(around:800,${(+p[1]).toFixed(5)},${(+p[0]).toFixed(5)})["name"]["addr:postcode"~"${re}",i];out tags center 14;`,18000,0);
  return uniq((j.elements||[]).map(e=>firmRow(e,cc))).slice(0,8)}
// Τηλέφωνο: μόνο ψηφία, με ή χωρίς + και κενά. Ψάχνει τα τελευταία 8 ψηφία, όπως κι αν είναι γραμμένα στον χάρτη
const isPhone=q=>{const x=String(q||"").trim(),d=x.replace(/\D/g,"");return/^[+(]?\d[\d\s()./-]{7,}$/.test(x)&&d.length>=9&&d.length<=15};
async function phone(q,me,over){if(!isPhone(q)||!me||!me.p)return[];const d=String(q).replace(/\D/g,"").slice(-8),re=d.split("").join("[^0-9]*")+"[^0-9]*$",a=`(around:120000,${me.p[1].toFixed(4)},${me.p[0].toFixed(4)})`;
  const j=await over(`[out:json][timeout:20];(nwr${a}["phone"~"${re}"];nwr${a}["contact:phone"~"${re}"];);out tags center 8;`,24000,0);
  return uniq((j.elements||[]).map(e=>firmRow(e,""))).slice(0,6)}
const NR={el:"Στενός δρόμος, {v} μέτρα πλάτος",en:"Narrow road, {v} m wide",nl:"Smalle weg, {v} m breed",de:"Schmale Straße, {v} m breit",fr:"Route étroite, {v} m de large",es:"Vía estrecha, {v} m de ancho",it:"Strada stretta, larga {v} m",pl:"Wąska droga, szerokość {v} m",ro:"Drum îngust, {v} m lățime",lt:"Siauras kelias, {v} m pločio",bg:"Тесен път, широк {v} м",tr:"Dar yol, {v} m genişlik",uk:"Вузька дорога, ширина {v} м"};
const nar=v=>(NR[window.I.cur]||NR.en).replace("{v}",window.I.num(v));
return{nar,find,at,phDown,phFail,phOk,words,hit,firms,phone,isPhone}})();
