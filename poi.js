// Στάσεις, απαγορεύσεις και ερωτήσεις με φωνή. Καθαρές συναρτήσεις.
(function(){
const CAT=["park","shower","wc","food","fuel","hotel","fix","adblue","wash"],t_=(k,v)=>window.I.t(k,v);
const big=v=>v.kind==="truck"||v.kind==="rigid",art=v=>big(v)&&v.length>=15; // νταλίκα: από 15 μέτρα και πάνω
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
// Όροι όπως «no @ (weight>7.5)» ή «no @ (07:00-19:00)»
const parts=s=>String(s||"").split(/;(?![^(]*\))/).map(x=>/^\s*([^@]+?)\s*@\s*\(?([^)]*)\)?\s*$/.exec(x)).filter(Boolean).map(m=>[m[1].trim(),m[2].trim()]);
const LOCAL=/destination|delivery|loading|residents|customers/i,NOHGV=/^(no|private|agricultural|forestry|agricultural;forestry|unsuitable)$/,DESTV=/^(destination|delivery|local|customers|discouraged)$/;
function truckBan(t,v){
  const a=art(v)?["hgv_articulated","trailer","hgv"]:["hgv"];
  for(const k of a){if(NOHGV.test(t[k]||""))return{k:k==="hgv"?"ban":"art",stop:true};for(const[z,d]of[["forward",1],["backward",-1]])if(t[k+":"+z]==="no")return{k:k==="hgv"?"ban":"art",stop:true,d}}
  let soft=null;for(const k of a)for(const[val,c]of parts(t[k+":conditional"])){if(val!=="no"&&!DESTV.test(val))continue;let ok=true,tm=false;
    for(const x of c.split(/\s+AND\s+/i)){const m=/^(weight|maxweightrating|grossweight|length|height|width)\s*(>=|>)\s*([\d.,]+)/i.exec(x.trim());if(m){const n=no(m[3]),q=/^len/i.test(m[1])?v.length:/^hei/i.test(m[1])?v.height:/^wid/i.test(m[1])?v.width:v.weight;if(!(m[2]===">"?q>n:q>=n))ok=false}else tm=true}
    if(!ok)continue;if(tm)soft=soft||{k:"time",v:c,stop:false};else if(val==="no")return{k:k==="hgv"?"ban":"art",stop:true};else soft=soft||{k:"dest",stop:false}}
  for(const k of a)if(DESTV.test(t[k]||""))return{k:"dest",stop:false,...(t[k]==="discouraged"?{adv:1}:{})};return soft}
// Εξαίρεση για όσους παραδίδουν εκεί
const localOk=t=>["hgv","hgv_articulated","trailer","maxweight","maxweight:hgv","maxweightrating","maxweightrating:hgv","maxlength","maxaxleload"].some(k=>parts(t[k+":conditional"]).some(([a,c])=>/^(yes|none|destination|delivery|designated|permissive)$/.test(a)&&LOCAL.test(c)));
// Τι δεν επιτρέπει ο δρόμος σε αυτό το όχημα. null = περνάει.
function limit(t,v){const l=limit0(t,v);if(l&&t.nwb&&l.k!=="h")return{...l,stop:false,thru:1};return l&&l.stop&&/^(ban|art|w|l|ax)$/.test(l.k)&&big(v)&&localOk(t)?{k:"dest",stop:false}:l}
// Πόσα μέτρα μένουν ελεύθερα, αν βγάλεις τα παρκαρισμένα. Χωρίς πλάτος στον χάρτη: μονόδρομος με αυτοκίνητα και από τις δύο πλευρές αφήνει περίπου 2,5
function free(t){const w=no(t["width:carriageway"]||t.width);let c=0,n=0;for(const s of["left","right"]){const p=t["parking:"+s]||t["parking:both"],o=t["parking:"+s+":orientation"]||t["parking:both:orientation"];const x=p==="lane"?(o==="perpendicular"?5:o==="diagonal"?4.5:2):p==="half_on_kerb"?1:0;if(x){c+=x;n++}}
  if(w>1&&w<40)return Math.max(0,Math.round((w-c)*10)/10);if(n===2&&c>=4&&t.oneway==="yes")return 2.5;return null}
const low=(...a)=>Math.min(...a.map(no).filter(x=>x>0)); // το μικρότερο από όσα γράφει ο χάρτης, Infinity αν δεν γράφει
// Το βάρος στον πιο φορτωμένο άξονα, ίδιο με αυτό που ζητάει η διαδρομή
const axle=v=>Math.min(11.5,v.weight);
const AXT={el:"μέγιστο βάρος ανά άξονα {v} τόνοι",en:"maximum axle load {v} tonnes",nl:"maximale aslast {v} ton",de:"maximale Achslast {v} Tonnen",fr:"charge maximale par essieu {v} tonnes",es:"carga máxima por eje {v} toneladas",it:"carico massimo per asse {v} tonnellate",pl:"maksymalny nacisk na oś {v} ton",ro:"sarcină maximă pe axă {v} tone",lt:"didžiausia ašies apkrova {v} t",bg:"максимално натоварване на ос {v} тона",tr:"dingil başına en fazla {v} ton",uk:"максимальне навантаження на вісь {v} т"};
/* Τα επίσημα όρια του ολλανδικού κράτους (Wegkenmerkendatabase, Rijkswaterstaat, CC0): ύψος, βάρος, άξονας, μήκος.
   Δεν γράφουν αν εξαιρείται όποιος παραδίδει εκεί. Γι' αυτό μόνο το ύψος κόβει πάντα τον δρόμο· τα άλλα κόβουν μόνο το πέρασμα (thru) */
const NWB=[["hoogtebeperkingen","maxheight",1.5,6],["lastbeperkingen","maxweight",1,60],["aslastbeperkingen","maxaxleload",1,15],["lengtebeperkingen","maxlength",3,30]];
const nwbUrl=(l,i,n)=>"https://geo.rijkswaterstaat.nl/services/ogc/gdr/wkd_wegkenmerkendatabase/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=wkd_wegkenmerkendatabase:"+l+"&SRSNAME=EPSG:4326&SORTBY=bron_id&COUNT="+n+"&STARTINDEX="+i+"&OUTPUTFORMAT=application/json";
// «3,8», «3.8 m», «380», «7500 kg». Ό,τι δεν βγάζει λογικό νούμερο πετιέται, δεν μαντεύω
function nwbNum(s,a,b){const m=/^[^\d-]{0,3}(\d+(?:[.,]\d+)?)\s*(m|meter|cm|t|ton|kg)?\.?\s*$/i.exec(String(s??"").trim());if(!m)return null;const x=+m[1].replace(",","."),u=(m[2]||"").toLowerCase();for(const d of u==="cm"?[100]:u==="kg"?[1000]:u?[1]:[1,100,1000])if(x/d>=a&&x/d<=b)return Math.round(x/d*100)/100;return null}
function nwb(j,L){const o=[];for(const f of j&&j.features||[]){const g=f.geometry,q=f.properties||{},v=nwbNum(q.bep_waarde,L[2],L[3]);if(!g||v==null)continue;(g.type==="LineString"?[g.coordinates]:g.type==="MultiLineString"?g.coordinates:[]).forEach((c,i)=>{const p=c.map(z=>z[0]>40?[+z[1].toFixed(5),+z[0].toFixed(5)]:[+z[0].toFixed(5),+z[1].toFixed(5)]);if(p.length>1&&p.every(z=>z[0]>3&&z[0]<8&&z[1]>50&&z[1]<54))o.push({i:"nl"+L[1]+(q.bron_id||"")+"_"+(q.wvk_id||f.id||"")+"_"+(q.van??"")+"_"+i,t:{[L[1]]:String(v),nwb:1},g:p})})}return o}
function limit0(t,v){
  const f=(k,x,u)=>({k,v:x,u,stop:true});
  const h=low(t.maxheight,t["maxheight:physical"]);if(h>1&&h<v.height+.05)return f("h",h,"μ");
  const w=low(t.maxwidth,t["maxwidth:physical"]);if(w>1&&w<v.width)return f("b",w,"μ");
  if(art(v)&&new RegExp(NARH).test(t.highway||"")){const r=free(t);if(r!=null&&r<NARW)return f("nar",r,"μ");if(r==null&&t.narrow==="yes")return f("nar",null)}
  const l=Math.min(...[t.maxlength,big(v)?t["maxlength:hgv"]:null,art(v)?t["maxlength:hgv_articulated"]:null].map(no).filter(x=>x>2));if(l<v.length)return f("l",l,"μ");
  if(v.kind!=="car"){const q=[no(t.maxweight),no(t.maxweightrating),...(v.kind==="bus"?[]:["maxweightrating:hgv","maxweight:hgv","maxgcweight","maxgcweightrating","maxgcweight:hgv",...(art(v)?["maxweight:hgv_articulated","maxweightrating:hgv_articulated"]:[])].map(k=>no(t[k])))].filter(x=>x>0);const m=Math.min(...q);if(m<v.weight)return f("w",m,"τ")}
  if(big(v)){const a=low(t.maxaxleload,t["maxaxleload:hgv"]);if(a>0&&a<axle(v))return f("ax",a,"τ")}
  const tc=(t["hazmat:adr_tunnel_cat"]||"").toUpperCase();if(v.adr&&/^[B-E]$/.test(tc)&&tc>=(v.code||"E"))return f("tun",tc);
  if(big(v)){const b=truckBan(t,v);if(b&&b.stop)return b;if(v.adr&&t.hazmat==="no")return f("adr");if(b)return b}
  if(v.kind==="bus"&&(t.bus==="no"||t.tourist_bus==="no"||t.coach==="no"))return f("ban");
  return null;
}
const why=(l,v)=>l.k==="ax"?(AXT[window.I.cur]||AXT.en).replace("{v}",window.I.num(l.v)):l.k==="nar"?(l.v==null?window.Geo.nar("").split(",")[0]:window.Geo.nar(l.v)):l.k==="art"?window.More.x("art"):l.k==="time"?t_("ban")+" ("+l.v+")":t_({h:"mh",b:"mb",l:"ml",w:"mw",ban:v.kind==="bus"?"banb":"ban",adr:"adrx",dest:"dest",tun:"tun"}[l.k],{v:window.I.num(l.v)});
// Ισχύει η απαγόρευση εκείνη την ώρα; true, false, ή null αν δεν καταλαβαίνω τι γράφει
const DY=["Su","Mo","Tu","We","Th","Fr","Sa"];
function timeHit(v,d){const x=String(v||"").trim().replace(/^\(|\)$/g,"");if(!x||/PH|SH|sunset|sunrise|week|[A-Z][a-z]{2} \d|weight|axle|length|AND/.test(x))return null;const now=d.getHours()*60+d.getMinutes();let ok=null,ds=null;
  for(const c of x.split(/\s*[,;]\s*/)){const m=/^(?:((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?)\s*)?(?:(\d\d?):(\d\d)-(\d\d?):(\d\d))?$/.exec(c);if(!m||!m[1]&&!m[2])return null;if(m[1]&&!m[2]&&/,/.test(x))return null;if(m[1])ds=m[1];
    const on=k=>{if(!ds)return true;const[a,b]=ds.split("-").map(z=>DY.indexOf(z));return b==null?k===a:a<=b?k>=a&&k<=b:k>=a||k<=b},D=d.getDay();if(ok===null)ok=false;if(!m[2]){if(on(D))ok=true;continue}const a=m[2]*60+ +m[3],b=m[4]*60+ +m[5];if(a<b?on(D)&&now>=a&&now<b:on(D)&&now>=a||on((D+6)%7)&&now<b)ok=true}return ok}
const HW='["highway"]["highway"!~"^(footway|cycleway|path|pedestrian|steps|service|track|construction|proposed|corridor|bridleway|platform)$"]';
const KEYS={test:k=>/^(maxheight(:physical)?|maxwidth(:physical)?|maxaxleload(:hgv|:conditional)?|hazmat|hazmat:adr_tunnel_cat|width|width:carriageway|narrow|highway|oneway|parking:(left|right|both)(:orientation)?|bus|tourist_bus|coach|(maxweight|maxweightrating|maxgcweight|maxgcweightrating|maxlength)(:hgv|:hgv_articulated)?(:conditional)?|(hgv|hgv_articulated|trailer)(:forward|:backward|:conditional)?)$/.test(k)};
// Αριθμοί, και όλοι οι τρόποι που γράφουν οι χαρτογράφοι την απαγόρευση για φορτηγά και νταλίκες
const NUMK=["maxheight","maxheight:physical","maxwidth:physical","maxaxleload","maxaxleload:hgv","maxweight","maxweightrating","maxweightrating:hgv","maxweight:hgv","maxgcweight","maxgcweightrating","maxlength","maxlength:hgv","maxwidth","maxweight:hgv_articulated","maxlength:hgv_articulated"],BANV="^(no|private|agricultural|forestry|unsuitable|destination|delivery|local|customers|discouraged)$";
// Στενός δρόμος: πλάτος κάτω από 4 μέτρα, όπου το έχει γραμμένο ο χάρτης. Όχι ράμπες, εκεί το πλάτος είναι της λωρίδας
const NARH="^(primary|secondary|tertiary|unclassified|residential|living_street|road)$",NARW=4;
const banQ=q=>["width","width:carriageway"].map(k=>q(`["highway"~"${NARH}"]["${k}"~"^[1-3]([.,][0-9]+)? ?m?$"]`)).join("")+q(`["highway"~"${NARH}"]["narrow"="yes"]`)+NUMK.map(k=>q(`["${k}"~"^[0-9]"]`)).join("")+q(`["hgv"~"${BANV}"]`)+["hgv_articulated","trailer"].map(k=>q(`["${k}"~"^(no|destination|delivery)$"]`)).join("")+["hgv:conditional","hgv_articulated:conditional"].map(k=>q(`["${k}"]`)).join("")+["hgv:forward","hgv:backward"].map(k=>q(`["${k}"="no"]`)).join("");
const roads=(s,w,n,e)=>{const b=`(${s.toFixed(3)},${w.toFixed(3)},${n.toFixed(3)},${e.toFixed(3)})`,q=x=>`way${HW}${x}${b};`;return`[out:json][timeout:25];(${banQ(q)}${q('["hazmat:adr_tunnel_cat"]')}${["hazmat","bus","tourist_bus","coach"].map(k=>q(`["${k}"="no"]`)).join("")});out tags geom 5000;`};
const pack=els=>els.filter(e=>e.geometry&&e.geometry.length>1).map(e=>{const t={};for(const k in e.tags)if(KEYS.test(k))t[k]=e.tags[k];return{i:e.id,t,g:e.geometry.map(p=>[+p.lon.toFixed(5),+p.lat.toFixed(5)])}});
// Εφεδρεία: ό,τι δίνει η αναζήτηση Photon, με λιγότερες λεπτομέρειες
const asEl=f=>{const q=f.properties;return{type:q.osm_type,id:q.osm_id,lon:f.geometry.coordinates[0],lat:f.geometry.coordinates[1],tags:{[q.osm_key]:q.osm_value,name:q.name,"addr:city":q.city}}};
// Για όλη τη διαδρομή: τούνελ ADR και ζώνες χαμηλών ρύπων
const along=(line,adr)=>`[out:json][timeout:25];${adr?`way["highway"]["hazmat:adr_tunnel_cat"~"^[B-Eb-e]$"](around:900,${line});out tags geom;`:""}way(around:60,${line})["boundary"="low_emission_zone"]->.w;rel["boundary"="low_emission_zone"](around:60,${line});out tags geom 12;.w out tags geom 12;`;
// Στάσεις ολόκληρης χώρας, και ό,τι χρειάζεται πάνω σε μια διαδρομή (φανάρια, εμπόδια)
const land=cc=>`[out:json][timeout:100];area["ISO3166-1"="${cc}"]["admin_level"="2"]->.a;(${['["amenity"="shower"]["access"!~"private|no"]','["amenity"="fuel"]["shower"]["shower"!="no"]','["highway"~"^(services|rest_area)$"]','["amenity"="parking"]["hgv"~"^(yes|designated)$"]','["amenity"="fuel"]["hgv"~"^(yes|designated)$"]','["shop"="truck_repair"]','["amenity"~"^(hospital|police)$"]'].map(x=>`nwr${x}(area.a);`).join("")});out center tags;`;
const strip=(els,cc)=>els.map(e=>{const c=e.center||e,t={};for(const k in e.tags||{})if(/^(amenity|highway|shop|tourism|leisure|hgv|name|brand|operator|emergency|shower|toilets|fee|access|maxheight|maxlength|capacity:hgv|capacity:bus|supervised|surveillance|fuel:adblue|fuel:HGV_diesel|opening_hours|addr:city|phone|contact:phone|contact:mobile|bus|tourist_bus)$/.test(k))t[k]=e.tags[k];return{type:e.type,id:e.id,lat:c.lat,lon:c.lon,tags:t}});
const parkQ=["left","right","both"].map(k=>`way.w["highway"~"${NARH}"]["parking:${k}"~"^(lane|half_on_kerb)$"];`).join("");
const onway=line=>`[out:json][timeout:60];node(around:45,${line})["highway"="traffic_signals"];out 600;way${HW}(around:12,${line})->.w;(${banQ(x=>"way.w"+x+";")}${parkQ}way.w["hazmat:adr_tunnel_cat"];${["hazmat","bus","tourist_bus","coach"].map(k=>`way.w["${k}"="no"];`).join("")});out tags geom 2000;`;
const onbans=L=>`[out:json][timeout:25];(${L.map(l=>`way${HW}(around:12,${l});`).join("")})->.w;(${banQ(x=>"way.w"+x+";")}${parkQ});out tags geom 800;`;
// Πού χωράει να γυρίσει νταλίκα: μεγάλοι κυκλικοί κόμβοι, πλατείες στροφής, χώροι για φορτηγά
const turns=(p,m)=>`[out:json][timeout:20];way["junction"~"^(roundabout|circular)$"](around:${m},${p});out tags geom 160;(node["highway"~"^turning_(loop|circle)$"]["diameter"](around:${m},${p});nwr["amenity"="parking"]["hgv"~"^(yes|designated)$"](around:${m*2},${p});nwr["highway"~"^(services|rest_area)$"](around:${m*2},${p}););out center tags 60;`;
const gates=p=>`[out:json][timeout:15];(node["barrier"~"^(gate|lift_gate|entrance|sliding_gate|swing_gate)$"]["hgv"~"^(yes|designated)$"](around:600,${p});node["barrier"]["name"~"truck|vracht|lkw|camion|poids|goods|expedi",i](around:600,${p});node["entrance"~"^(goods|loading_dock|delivery)$"](around:400,${p});nwr["amenity"="loading_dock"]["access"!="private"](around:400,${p});node["door"="loadingdock"](around:400,${p}););out center tags 30;way["highway"~"^(trunk|primary|secondary|tertiary|unclassified|residential|service|living_street)$"](around:450,${p});out tags geom 120;`;
// Μικρές ερωτήσεις ανά είδος, με δεύτερη πιο μακρινή προσπάθεια όταν δεν βρεθεί τίποτα κοντά
const PARTS=[
  {c:["park","shower"],r:[30000,100000],R:[2500,9000],q:(a,v,far)=>`(${a('["amenity"="shower"]["access"!~"private|no"]')}${a('["shower"]["shower"!="no"]["tourism"!~"."]["leisure"!~"."]["building"!="house"]')}${a('["highway"="services"]')}${far?"":a('["highway"="rest_area"]')}${a('["amenity"="fuel"]["hgv"~"^(yes|designated|only)$"]')}${a('["amenity"="fuel"]["fuel:HGV_diesel"="yes"]')}${a('["amenity"="parking"]'+(v.kind==="bus"?'["tourist_bus"~"yes|designated"]':'["hgv"~"yes|designated"]'))}${v.kind==="bus"?a('["amenity"="parking"]["bus"~"yes|designated"]'):""});out center tags 900;`},
  {c:["fuel","wc"],r:[8000,30000],R:[1500,7000],q:a=>`(${a('["amenity"="toilets"]["access"!~"private|no"]')}${a('["amenity"="fuel"]')});out center tags 900;`},
  {c:["food","hotel"],r:[4000,20000],R:[1000,6000],q:a=>`${a('["amenity"~"^(restaurant|fast_food)$"]')}out center tags 700;${a('["tourism"~"^(hotel|motel)$"]')}out center tags 300;`},
  {c:["adblue"],r:[40000,120000],R:[3000,12000],q:a=>`(${a('["amenity"="fuel"]["fuel:adblue"="yes"]')});out center tags 300;`},
  {c:["fix"],r:[60000,150000],R:[12000,40000],q:(a,v)=>`(${a('["shop"="truck_repair"]')}${a('["shop"~"^(car_repair|tyres)$"]["service:vehicle:truck"="yes"]')}${a('["shop"~"^(car_repair|tyres|truck)$"]["hgv"~"yes|designated|only"]')});out center tags 200;`},
  {c:["wash"],r:[50000,150000],R:[8000,30000],q:a=>`(${a('["amenity"="truck_wash"]')}${a('["amenity"="car_wash"]["hgv"~"^(yes|designated|only)$"]')}${a('["amenity"="car_wash"]["name"~"truck|lkw|vrachtwagen|camion",i]')});out center tags 200;`}];
const part=(i,far,line,onRoute,v)=>{const p=PARTS[i],r=(onRoute?p.R:p.r)[far?1:0];return"[out:json][timeout:40];"+p.q(s=>`nwr${s}(around:${r},${line});`,v,far)};
// Ώρα ανάγκης: νοσοκομεία και αστυνομία γύρω μου
const sos=(p,r)=>`[out:json][timeout:25];nwr["amenity"~"^(hospital|police)$"](around:${r},${p[1].toFixed(4)},${p[0].toFixed(4)});out center tags 400;`;
window.Poi={keep:k=>KEYS.test(k),NWB,nwbUrl,nwb,nwbNum,timeHit,sos,PARTS,part,land,strip,onway,along,asEl,CAT,stops,parse,about,limit,why,roads,pack,no,big,onbans,turns,gates,art};
})();
