// Στάσεις, απαγορεύσεις και ερωτήσεις με φωνή. Καθαρές συναρτήσεις.
(function(){
const CAT=["park","shower","wc","food","fuel","hotel","fix","adblue","wash"],t_=(k,v)=>window.I.t(k,v);
const big=v=>v.kind==="truck"||v.kind==="rigid";
const no=s=>{if(s==null)return NaN;const m=String(s).trim().match(/^(\d+)'\s*(\d+)?/);if(m)return(+m[1]*12+(+m[2]||0))*.0254;const n=String(s).replace(",",".").match(/^(\d+(?:\.\d+)?)\s*(m|t|kg|cm)?\s*$/);return n?+n[1]/(n[2]==="kg"?1000:n[2]==="cm"?100:1):NaN};
// Ερώτηση στο Overpass. line: "lat,lon" ή "lat,lon,lat,lon…"
function stops(line,onRoute,v){
  const a=(s,r)=>`nwr${s}(around:${r},${line});`,r=onRoute?[2000,2000,1500,900,1500]:[30000,25000,8000,3000,6000];
  const pk=v.kind==="bus"?'["tourist_bus"~"yes|designated"]':'["hgv"~"yes|designated"]';
  return`[out:json][timeout:25];(${a('["amenity"="shower"]["access"!~"private|no"]',r[0])}${a('["shower"]["shower"!="no"]["tourism"!~"."]["leisure"!~"."]["building"!="house"]',r[0])}${a('["highway"~"^(services|rest_area)$"]',r[1])}${a('["amenity"="parking"]'+pk,r[1])}${v.kind==="bus"?a('["amenity"="parking"]["bus"~"yes|designated"]',r[1]):""});out center tags 500;(${a('["amenity"="fuel"]',r[2])}${a('["amenity"="toilets"]["access"!~"private|no"]',r[2])});out center tags 400;${a('["amenity"~"^(restaurant|fast_food)$"]',r[3])}out center tags 400;${a('["tourism"~"^(hotel|motel)$"]',r[4])}out center tags 120;(${a('["shop"="truck_repair"]',onRoute?12000:60000)}${a('["shop"~"^(car_repair|tyres)$"]["service:vehicle:truck"="yes"]',onRoute?12000:60000)}${a('["shop"~"^(car_repair|tyres|truck)$"]["hgv"~"yes|designated|only"]',onRoute?12000:60000)}${a('["shop"~"^(car_repair|tyres|truck)$"]["name"~"truck|lkw|nutzfahr|camion|poids|vrachtw|ciężar|tir ",i]',onRoute?12000:60000)}${big(v)?"":a('["shop"~"^(car_repair|tyres)$"]',4000)});out center tags 80;`;
}
const dist=(a,b)=>window.Nav.dist(a,b);
function parse(els,v){
  const seen={},all=[];
  for(const e of els){const t=e.tags||{},c=e.center||e;if(c.lat==null||seen[e.type+e.id])continue;seen[e.type+e.id]=1;
    const k=[],sv=t.highway==="services"||t.highway==="rest_area",pk=t.amenity==="parking",low=no(t.maxheight)<v.height+.05||no(t.maxlength)<v.length;
    if(t.access==="private"||t.access==="no")continue;
    if(t.amenity==="shower"||(t.shower&&t.shower!=="no")&&!t.tourism&&!t.leisure)k.push("shower");
    if(t.amenity==="toilets"||(t.toilets&&t.toilets!=="no"))k.push("wc");
    if(/^(restaurant|fast_food)$/.test(t.amenity||""))k.push("food");
    if(t.amenity==="fuel"&&!low&&!(big(v)&&t.hgv==="no"))k.push("fuel");
    if((sv||pk)&&!low&&!(big(v)&&t.hgv==="no"))k.push("park");
    if(/^(hotel|motel)$/.test(t.tourism||""))k.push("hotel");
    if(/^(truck_repair|tyres|car_repair|truck)$/.test(t.shop||""))k.push("fix");
    if(k.includes("fuel")&&t["fuel:adblue"]==="yes")k.push("adblue");
    if(t.amenity==="truck_wash"||t.amenity==="car_wash"&&!low&&t.hgv!=="no"&&(/^(yes|designated|only)$/.test(t.hgv||"")||/truck|lkw|vrachtwagen|trucks|camion|tir\b/i.test(t.name||"")))k.push("wash");
    const tf=k.includes("fuel")&&(/^(yes|designated|only)$/.test(t.hgv||"")||t["fuel:HGV_diesel"]==="yes"||/truck|autohof|rasthof|raststätte|lkw|24.?h.*diesel/i.test((t.name||"")+" "+(t.operator||""))),mb=[];if((k.includes("fuel")||t.highway==="services")&&!k.includes("wc"))mb.push("wc");if(t.highway==="services"||tf){if(!k.includes("shower")&&t.shower!=="no")mb.push("shower");if(!k.includes("food"))mb.push("food")}
    if(k.length)all.push({k,mb,t,p:[c.lon,c.lat],n:t.name||t.brand||t.operator||"",sv,tel:t.phone||t["contact:phone"]||t["contact:mobile"]||"",free:t.fee==="no"?"yes":t.fee&&t.fee!=="no"?"no":sv?"maybe":""});}
  const parks=all.filter(x=>x.k.includes("park"));
  const st=all.filter(x=>x.k.includes("fuel")||x.sv||x.k.includes("park"));
  for(const x of all){x.near=parks.some(q=>dist(q.p,x.p)<400);x.road=x.k.includes("fuel")||x.sv||x.k.includes("park")||st.some(q=>dist(q.p,x.p)<400);if(big(v)&&x.near&&x.k.includes("fuel")&&!x.k.includes("shower")&&!x.mb.includes("shower")&&x.t.shower!=="no")x.mb.push("shower");
    if(x.k.includes("park")){x.has=new Set(x.k);for(const y of all)if(y!==x&&dist(y.p,x.p)<(x.sv?450:250))y.k.forEach(c=>x.has.add(c))}}
  return all;
}
// Κείμενο κάτω από το όνομα
function about(x,cat,v){
  const t=x.t,o=[];
  if(cat==="park"){for(const c of["shower","wc","food","fuel"])if(x.has.has(c))o.push(t_(c));
    const cap=t["capacity:hgv"]||t["capacity:bus"];if(/^\d+$/.test(cap||""))o.push(t_("spaces",{n:cap}));if(t.supervised==="yes"||/guard|camera|yes/.test(t.surveillance||""))o.push(t_("guard"))}
  else{if(cat==="fuel"&&(t.hgv==="yes"||t.hgv==="designated"||t["fuel:HGV_diesel"]==="yes"))o.push(t_("trucks"));if(cat==="fuel"&&t["fuel:adblue"]==="yes")o.push("AdBlue");
    if(cat!=="fuel"&&cat!=="hotel"&&x.near&&v.kind!=="car")o.push(t_("bypark"))}
  if(cat==="park")o.unshift(t_({yes:"gratis",no:"paid",maybe:"maybefree","":"nofee"}[x.free]));else if(t.fee==="yes")o.push(t_("paid"));else if(t.fee==="no")o.push(t_("gratis"));
  if((cat==="fix"||cat==="fuel")&&t.opening_hours)o.push(t.opening_hours.length<40?t.opening_hours:"");
  if(t["addr:city"])o.push(t["addr:city"]);return o.filter(Boolean).join(", ");
}
// Τι δεν επιτρέπει ο δρόμος σε αυτό το όχημα. null = περνάει.
function limit(t,v){
  const f=(k,x,u)=>({k,v:x,u,stop:true});
  const h=no(t.maxheight);if(h>1&&h<v.height+.05)return f("h",h,"μ");
  const w=no(t.maxwidth);if(w>1&&w<v.width)return f("b",w,"μ");
  const l=no(t.maxlength);if(l>2&&l<v.length)return f("l",l,"μ");
  if(v.kind!=="car"){const q=[no(t.maxweight),v.kind==="bus"?NaN:no(t["maxweightrating:hgv"]),v.kind==="bus"?NaN:no(t["maxweight:hgv"])].filter(x=>x>0);const m=Math.min(...q);if(m<v.weight)return f("w",m,"τ")}
  const tc=(t["hazmat:adr_tunnel_cat"]||"").toUpperCase();if(v.adr&&/^[B-E]$/.test(tc)&&tc>=(v.code||"E"))return f("tun",tc);
  if(big(v)){if(t.hgv==="no")return f("ban");if(v.adr&&t.hazmat==="no")return f("adr");if(/^(destination|delivery)$/.test(t.hgv||""))return{k:"dest",stop:false}}
  if(v.kind==="bus"&&(t.bus==="no"||t.tourist_bus==="no"||t.coach==="no"))return f("ban");
  return null;
}
const why=(l,v)=>t_({h:"mh",b:"mb",l:"ml",w:"mw",ban:v.kind==="bus"?"banb":"ban",adr:"adrx",dest:"dest",tun:"tun"}[l.k],{v:window.I.num(l.v)});
const HW='["highway"]["highway"!~"^(footway|cycleway|path|pedestrian|steps|service|track|construction|proposed|corridor|bridleway|platform)$"]';
const KEYS={maxheight:1,maxweight:1,"maxweightrating:hgv":1,"maxweight:hgv":1,maxlength:1,maxwidth:1,hgv:1,hazmat:1,"hazmat:adr_tunnel_cat":1,bus:1,tourist_bus:1,coach:1};
const roads=(s,w,n,e)=>{const b=`(${s.toFixed(3)},${w.toFixed(3)},${n.toFixed(3)},${e.toFixed(3)})`,q=x=>`way${HW}${x}${b};`;return`[out:json][timeout:25];(${["maxheight","maxweight","maxweightrating:hgv","maxweight:hgv","maxlength","maxwidth"].map(k=>q(`["${k}"~"^[0-9]"]`)).join("")}${q('["hazmat:adr_tunnel_cat"]')}${q('["hgv"~"^(no|destination|delivery)$"]')}${["hazmat","bus","tourist_bus","coach"].map(k=>q(`["${k}"="no"]`)).join("")});out tags geom 5000;`};
const pack=els=>els.filter(e=>e.geometry&&e.geometry.length>1).map(e=>{const t={};for(const k in e.tags)if(KEYS[k])t[k]=e.tags[k];return{i:e.id,t,g:e.geometry.map(p=>[+p.lon.toFixed(5),+p.lat.toFixed(5)])}});
// Εφεδρεία: ό,τι δίνει η αναζήτηση Photon, με λιγότερες λεπτομέρειες
const asEl=f=>{const q=f.properties;return{type:q.osm_type,id:q.osm_id,lon:f.geometry.coordinates[0],lat:f.geometry.coordinates[1],tags:{[q.osm_key]:q.osm_value,name:q.name,"addr:city":q.city}}};
// Για όλη τη διαδρομή: τούνελ ADR και ζώνες χαμηλών ρύπων
const along=(line,adr)=>`[out:json][timeout:25];${adr?`way["highway"]["hazmat:adr_tunnel_cat"~"^[B-Eb-e]$"](around:900,${line});out tags geom;`:""}way(around:60,${line})["boundary"="low_emission_zone"]->.w;rel["boundary"="low_emission_zone"](around:60,${line});out tags 12;.w out tags 12;`;
// Στάσεις ολόκληρης χώρας, και ό,τι χρειάζεται πάνω σε μια διαδρομή (φανάρια, εμπόδια)
const land=cc=>`[out:json][timeout:100];area["ISO3166-1"="${cc}"]["admin_level"="2"]->.a;(${['["amenity"="shower"]["access"!~"private|no"]','["amenity"="fuel"]["shower"]["shower"!="no"]','["highway"~"^(services|rest_area)$"]','["amenity"="parking"]["hgv"~"^(yes|designated)$"]','["amenity"="fuel"]["hgv"~"^(yes|designated)$"]','["shop"="truck_repair"]'].map(x=>`nwr${x}(area.a);`).join("")});out center tags;`;
const strip=(els,cc)=>els.map(e=>{const c=e.center||e,t={};for(const k in e.tags||{})if(/^(amenity|highway|shop|tourism|leisure|hgv|name|brand|operator|shower|toilets|fee|access|maxheight|maxlength|capacity:hgv|capacity:bus|supervised|surveillance|fuel:adblue|fuel:HGV_diesel|opening_hours|addr:city|phone|contact:phone|contact:mobile|bus|tourist_bus)$/.test(k))t[k]=e.tags[k];return{type:e.type,id:e.id,lat:c.lat,lon:c.lon,tags:t}});
const onway=line=>`[out:json][timeout:60];node(around:45,${line})["highway"="traffic_signals"];out 600;way${HW}(around:12,${line})->.w;(${["maxheight","maxweight","maxweightrating:hgv","maxweight:hgv","maxlength","maxwidth"].map(k=>`way.w["${k}"~"^[0-9]"];`).join("")}way.w["hazmat:adr_tunnel_cat"];${["hgv","hazmat","bus","tourist_bus","coach"].map(k=>`way.w["${k}"="no"];`).join("")});out tags geom 2000;`;
// Μικρές ερωτήσεις ανά είδος, με δεύτερη πιο μακρινή προσπάθεια όταν δεν βρεθεί τίποτα κοντά
const PARTS=[
  {c:["park","shower"],r:[30000,100000],R:[2500,9000],q:(a,v,far)=>`(${a('["amenity"="shower"]["access"!~"private|no"]')}${a('["shower"]["shower"!="no"]["tourism"!~"."]["leisure"!~"."]["building"!="house"]')}${a('["highway"="services"]')}${far?"":a('["highway"="rest_area"]')}${a('["amenity"="fuel"]["hgv"~"^(yes|designated|only)$"]')}${a('["amenity"="fuel"]["fuel:HGV_diesel"="yes"]')}${a('["amenity"="parking"]'+(v.kind==="bus"?'["tourist_bus"~"yes|designated"]':'["hgv"~"yes|designated"]'))}${v.kind==="bus"?a('["amenity"="parking"]["bus"~"yes|designated"]'):""});out center tags 900;`},
  {c:["fuel","wc"],r:[8000,30000],R:[1500,7000],q:a=>`(${a('["amenity"="toilets"]["access"!~"private|no"]')}${a('["amenity"="fuel"]')});out center tags 900;`},
  {c:["food","hotel"],r:[4000,20000],R:[1000,6000],q:a=>`${a('["amenity"~"^(restaurant|fast_food)$"]')}out center tags 700;${a('["tourism"~"^(hotel|motel)$"]')}out center tags 300;`},
  {c:["adblue"],r:[40000,120000],R:[3000,12000],q:a=>`(${a('["amenity"="fuel"]["fuel:adblue"="yes"]')});out center tags 300;`},
  {c:["fix"],r:[60000,150000],R:[12000,40000],q:(a,v)=>`(${a('["shop"="truck_repair"]')}${a('["shop"~"^(car_repair|tyres)$"]["service:vehicle:truck"="yes"]')}${a('["shop"~"^(car_repair|tyres|truck)$"]["hgv"~"yes|designated|only"]')});out center tags 200;`},
  {c:["wash"],r:[50000,150000],R:[8000,30000],q:a=>`(${a('["amenity"="truck_wash"]')}${a('["amenity"="car_wash"]["hgv"~"^(yes|designated|only)$"]')}${a('["amenity"="car_wash"]["name"~"truck|lkw|vrachtwagen|camion",i]')});out center tags 200;`}];
const part=(i,far,line,onRoute,v)=>{const p=PARTS[i],r=(onRoute?p.R:p.r)[far?1:0];return"[out:json][timeout:40];"+p.q(s=>`nwr${s}(around:${r},${line});`,v,far)};
window.Poi={PARTS,part,land,strip,onway,along,asEl,CAT,stops,parse,about,limit,why,roads,pack,no,big};
})();
