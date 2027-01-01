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
/* Λάθη πληκτρολόγησης: ένα γράμμα λάθος από 4 γράμματα και πάνω, δύο από 7. Μετράει και για μισογραμμένη λέξη */
function near1(k,y){const mx=k.length>=7?2:k.length>=4?1:0;if(!mx)return 9;let p2=null,p=[];for(let j=0;j<=k.length;j++)p[j]=j;let best=9;const m=Math.min(y.length,k.length+mx);
  for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=k.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(y[i-1]===k[j-1]?0:1));if(p2&&j>1&&y[i-1]===k[j-2]&&y[i-2]===k[j-1])c[j]=Math.min(c[j],p2[j-2]+1)}p2=p;p=c;best=Math.min(best,p[k.length])}
  return best<=mx?best:9}
// Πόσο λάθος είναι: 0 ακριβώς, λίγα για λάθος γράμματα, 9 για κάθε λέξη που λείπει. Οι αριθμοί δεν συγχωρούνται ποτέ
const miss=(x,w)=>{const h=words(x.n+" "+x.s);let s=0;for(const k of w){if(/^\d/.test(k)){if(!h.includes(k))s+=9;continue}if(h.some(y=>y.startsWith(k)||k.length>4&&y.includes(k)))continue;s+=Math.min(9,...h.map(y=>near1(k,y)))}return s};
/* Ελληνικά γράμματα: πρώτα οι γνωστές πόλεις, μετά γράμμα γράμμα */
const CITY={"ροτερνταμ":"Rotterdam","αμστερνταμ":"Amsterdam","αιντχοφεν":"Eindhoven","ουτρεχτη":"Utrecht","χαγη":"Den Haag","τιλμπουργκ":"Tilburg","μπρεντα":"Breda","βενλο":"Venlo","μααστριχτ":"Maastricht","ναιμεγκεν":"Nijmegen","αρνεμ":"Arnhem","ζβολε":"Zwolle","γκρονινγκεν":"Groningen","αμβερσα":"Antwerpen","βρυξελλες":"Brussel","γανδη":"Gent","λιεγη":"Liège","μπρυζ":"Brugge","γκενκ":"Genk","χασελτ":"Hasselt","κολωνια":"Köln","ντισελντορφ":"Düsseldorf","ντουισμπουργκ":"Duisburg","ντορτμουντ":"Dortmund","εσσεν":"Essen","ααχεν":"Aachen","αμβουργο":"Hamburg","βρεμη":"Bremen","μοναχο":"München","βερολινο":"Berlin","φρανκφουρτη":"Frankfurt","στουτγαρδη":"Stuttgart","νυρεμβεργη":"Nürnberg","ανοβερο":"Hannover","λειψια":"Leipzig","παρισι":"Paris","λυον":"Lyon","μασσαλια":"Marseille","λιλη":"Lille","λουξεμβουργο":"Luxembourg","βιεννη":"Wien","μιλανο":"Milano","βαρσοβια":"Warszawa","πραγα":"Praha"};
const GR=[["ου","ou"],["αι","ai"],["ει","ei"],["οι","oi"],["αυ","av"],["ευ","ev"],["γγ","ng"],["γκ","g"],["μπ","b"],["ντ","d"],["τσ","ts"],["τζ","tz"],["θ","th"],["χ","ch"],["ψ","ps"],["ξ","x"]],GL={"α":"a","β":"v","γ":"g","δ":"d","ε":"e","ζ":"z","η":"i","ι":"i","κ":"k","λ":"l","μ":"m","ν":"n","ο":"o","π":"p","ρ":"r","σ":"s","ς":"s","τ":"t","υ":"y","φ":"f","ω":"o"},isGr=q=>/[\u0370-\u03ff]/.test(q);
const latin=q=>q.split(/(\s+|,)/).map(o=>{if(!isGr(o))return o;let x=fold(o);if(CITY[x])return CITY[x];for(const[a,b]of GR)x=x.split(a).join(b);return x.replace(/[\u0370-\u03ff]/g,c=>GL[c]||"")}).join("");
// Ιστοσελίδα εταιρείας: www.firma.nl, https://firma.be/contact, firma.de
const SITE=/^(?:https?:\/\/)?(?:www\.)?((?:[a-z0-9-]+\.)+(?:com|net|org|eu|info|biz|io|shop|online|group|nl|be|de|fr|lu|at|ch|it|es|pt|pl|cz|sk|hu|si|hr|ro|bg|gr|tr|dk|se|no|fi|lt|lv|ee|ie|uk|ua))(?:[/?#]\S*)?$/i,siteOf=q=>{const m=SITE.exec(String(q||"").trim());return m?m[1].toLowerCase():""};
async function site(q,me,over){const d=siteOf(q);if(!d||!me||!me.p)return[];const re="(^|[/.])"+d.replace(/\./g,"[.]")+"([/?#:]|$)",a=`(around:150000,${me.p[1].toFixed(4)},${me.p[0].toFixed(4)})`,j=await over(`[out:json][timeout:25];(${["website","contact:website","url"].map(k=>`nwr${a}["${k}"~"${re}",i];`).join("")});out tags center 40;`,28000,0);if(j.remark&&!(j.elements||[]).length)throw Error("busy");
  const D=e=>{const c=e.center||e;return c.lon==null?1e9:Math.hypot((c.lon-me.p[0])*.62,c.lat-me.p[1])},o=[];for(const e of(j.elements||[]).slice().sort((a,b)=>D(a)-D(b))){const x=firmRow(e.tags&&e.tags.name?e:{...e,tags:{...e.tags,name:d}},"");if(x&&!o.some(y=>fold(y.n+y.s)===fold(x.n+x.s)))o.push(x)}return o.slice(0,9)}
// Το όνομα μέσα από τη διεύθυνση της σελίδας: van-den-bosch-transport.nl → van den bosch transport
const siteName=q=>{const d=siteOf(q);if(!d)return"";const a=d.replace(/\.co\.uk$/,".uk").split(".");return a[a.length-2].replace(/-/g," ")};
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
/* Οι πόλεις και τα χωριά της Ευρώπης είναι μέσα στην εφαρμογή (GeoNames): βγαίνουν από τα πρώτα γράμματα, με λάθη, χωρίς ίντερνετ και χωρίς να ρωτιέται κανείς.
   Μπροστά πάει ό,τι είναι κοντά και μεγάλο */
let TW=null,TI=null;const ALIAS={"den bosch":"'s-Hertogenbosch","the hague":"The Hague","den haag":"The Hague","luik":"Liège","keulen":"Köln","cologne":"Köln","munich":"Munich","munchen":"Munich","antwerp":"Antwerpen","antwerpen":"Antwerpen","brussel":"Brussels","bruxelles":"Brussels","wien":"Vienna","milano":"Milan","roma":"Rome","praha":"Prague","warszawa":"Warsaw","koln":"Köln","gent":"Gent","brugge":"Brugge","lisboa":"Lisbon","kobenhavn":"Copenhagen","goteborg":"Göteborg","torino":"Turin","napoli":"Naples","firenze":"Florence","venezia":"Venice","genova":"Genoa","sevilla":"Sevilla","athina":"Athens","thessaloniki":"Thessaloníki","bucuresti":"Bucharest","beograd":"Belgrade","nurnberg":"Nürnberg","hannover":"Hannover"};
function townsLoad(){if(TW||!window.TOWNS)return TW;TW=[];TI={};for(const l of window.TOWNS.split("\n")){const k=l.indexOf("~"),cc=l.slice(0,k);for(const r of l.slice(k+1).split(";")){const a=r.split("|"),f=fold(a[0]).replace(/['’.-]+/g," ").trim(),t={n:a[0],f,cc,p:[parseInt(a[2],36)/1000-30,parseInt(a[1],36)/1000],pop:parseInt(a[3],36)*500};const id=TW.push(t)-1;for(const w of f.split(" "))if(w)(TI[w[0]]=TI[w[0]]||[]).push(id)}}window.TOWNS=null;return TW}
const kmTo=(me,p)=>me?Math.hypot((p[0]-me.p[0])*Math.cos((p[1]+me.p[1])/2*Math.PI/180),p[1]-me.p[1])*111.2:0;
/* fz: και με λάθη. Βαθμός: κοντά, μεγάλη, ολόκληρο το όνομα */
function towns(q,me,fz,max=5){if(!townsLoad())return[];let f=fold(q).replace(/['’.,-]+/g," ").replace(/\s+/g," ").trim();const al=ALIAS[f],pal=!fz&&!al&&f.length>3?Object.keys(ALIAS).filter(k=>k.startsWith(f)).map(k=>ALIAS[k]):[];if(f.length<2||/\d/.test(f))return[];const ids=fz?TW.keys():new Set((al?[]:TI[f[0]]||[]));const o=[];
  const sc=(t,m,ex)=>Math.min(kmTo(me,t.p),1200)/22-6*Math.log10(t.pop/1000+1)+m*14-(ex?9:0);
  if(al)for(const t of TW)if(t.n===al)o.push({t,s:-99});if(pal.length)for(const t of TW)if(pal.includes(t.n))o.push({t,s:sc(t,0,0)});
  for(const id of ids){const t=TW[id];if(!fz){if(t.f.startsWith(f)||t.f.includes(" "+f))o.push({t,s:sc(t,t.f.startsWith(f)?0:.5,t.f===f)});continue}
    if(Math.abs(t.f.length-f.length)>2||f.length<4)continue;const m=near1(f,t.f);if(m<9&&Math.abs(t.f.length-f.length)<=m)o.push({t,s:sc(t,m,0),m})}
  o.sort((a,b)=>a.s-b.s);const r=[];for(const{t,m}of o){if(r.length>=max)break;if(r.some(x=>x.p===t.p))continue;r.push({n:t.n,s:t.cc,p:t.p,o:"city",town:1,...(fz?{m}:{})})}return r}
// Ένα όνομα πόλης γραμμένο λάθος μέσα σε διεύθυνση: «Industrieweg 12 Boxtl»
function fixTown(q,me){const w=q.split(/([\s,]+)/);let ch=false;for(let i=w.length-1;i>=0&&!ch;i--){const x=w[i];if(!/^[^\d\s,]{5,}$/.test(x)||towns(x,me,false,1).some(t=>fold(t.n)===fold(x)))continue;const t=towns(x,me,true,1)[0];if(t&&kmTo(me,t.p)<400){w[i]=t.n;ch=true}}return ch?w.join(""):""}
/* Σκέτος κώδικας χωρίς πόλη: 4 ψηφία Βέλγιο, Λουξεμβούργο, Ελβετία, Αυστρία, Δανία…, 5 ψηφία Γερμανία, Γαλλία, Ισπανία, Ιταλία… Ο πιο κοντινός πρώτος */
const PCQ=/^\s*(?:(D|DE|B|BE|F|FR|L|LU|A|AT|CH|I|IT|E|ES|PL|CZ|DK|N|NO|S|SE|SK|H|HU|GR|P|PT|SI|SLO|HR|RO|BG|FIN|FI)[\s-]*)?(\d{4,5}|\d{2}-\d{3}|\d{3} ?\d{2}|\d{4}-\d{3})\s*$/i,CC1={D:"de",B:"be",F:"fr",L:"lu",A:"at",I:"it",E:"es",N:"no",S:"se",H:"hu",P:"pt",SLO:"si",FIN:"fi"};
const isPc=q=>PCQ.test(String(q||""));
async function postcode(q,me,http){const m=PCQ.exec(q);if(!m)return[];const cc=m[1]?(CC1[m[1].toUpperCase()]||m[1].toLowerCase()):/^\d{4}$/.test(m[2])?"nl,be,lu,ch,at,dk,no,hu,si,bg,lv":"de,fr,es,it,pl,cz,sk,se,fi,gr,hr,lt,ee,rs,ba,me,ua,tr";
  // Κανόνας του Nominatim: ποτέ όσο γράφει ο οδηγός, μόνο όταν πατήσει αναζήτηση, το πολύ μία ερώτηση το δευτερόλεπτο, και η ίδια δεν ξαναγίνεται
  const nk=cc+m[2];if(nmC.has(nk)){const c=nmC.get(nk);return c.slice().sort((a,b)=>kmTo(me,a.p)-kmTo(me,b.p)).slice(0,8)}const wt=nmT+1100-Date.now();nmT=Math.max(Date.now(),nmT+1100);if(wt>0)await new Promise(z=>setTimeout(z,wt));
  const j=await http("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=20&addressdetails=1&postalcode="+E(m[2])+"&countrycodes="+cc,"",12000),o=[];for(const r of Array.isArray(j)?j:[]){const a=r.address||{},p=[+r.lon,+r.lat],n=a.city||a.town||a.village||a.municipality||a.suburb||a.county||"";if(!isFinite(p[0]))continue;const C=String(a.country_code||"").toUpperCase(),near=n?null:townAt(p);if(!o.some(x=>x.s.endsWith(C)&&kmTo({p},x.p)<30))o.push({n:m[2]+" "+(n||near&&near.n||""),s:[a.state,C].filter(Boolean).join(", "),p})}
  o.sort((a,b)=>kmTo(me,a.p)-kmTo(me,b.p));if(o.length)nmC.set(nk,o.slice(0,20));return o.slice(0,8)}
const townAt=p=>{let b=null,d=9;for(const t of townsLoad()||[]){const k=kmTo({p},t.p);if(k<d){d=k;b=t}}return b};
const EU=x=>x.p[0]>-25&&x.p[0]<46&&x.p[1]>34&&x.p[1]<72;
// Μητρώο μιας χώρας ρωτιέται μόνο αν ο οδηγός είναι κοντά της ή έγραψε πόλη της
const RNG={nl:[5.3,52.1,450],be:[4.6,50.8,400],fr:[2.5,46.6,900],ch:[8.2,46.8,400]};
const srcFor=(k,q,me)=>{const g=RNG[k];if(!g||!me)return true;if(kmTo(me,[g[0],g[1]])<g[2])return true;const l=String(q).split(/[\s,]+/).filter(x=>x.length>3&&!/\d/.test(x));return l.some(x=>towns(x,me,false,2).some(t=>t.cc===k.toUpperCase()||t.s===k.toUpperCase()))};
let nmT=0,nmC=new Map;
async function find(q,o){
  // Το πολύ 7 ερωτήσεις για μία αναζήτηση, όσο δύσκολη κι αν είναι: είναι δωρεάν υπηρεσίες
  let left=o.most||7;const cap=f=>f&&((...a)=>left-->0?f(...a):Promise.reject(Error("many"))),http=cap(o.http),over=cap(o.over);if(o.again){const g=o.again;o={...o,again:cap(g)}}left--;
  const{me,lang,deep,max=9,dist}=o,w=words(q),name=!/\d/.test(q)&&w.length<=4;
  // Ό,τι ταιριάζει το ίδιο καλά: το πιο κοντινό στον οδηγό πρώτο
  const order=l=>l.filter(EU).map((x,n)=>({x,m:miss(x,w),k:n*.6+(me?Math.min(60,kmTo(me,x.p)/(/^(city|town)$/.test(x.o||"")?80:20)):0)})).sort((a,b)=>a.m-b.m||a.k-b.k).map(a=>a.x);
  const put=(...L)=>{const r=[];for(const x of L.flat())if(!r.some(y=>fold(y.n)===fold(x.n)&&(!dist||dist(y.p,x.p)<(x.town||y.town?9000:3000))))r.push(x);return r.slice(0,max)};
  const T=name?towns(q,me,false,4):[],near=(l,km)=>l.some(x=>hit(x,w)>=w.length&&(!me||kmTo(me,x.p)<km));
  let ph=null;if(!phDown())try{ph=(await o.photon()).filter(EU)}catch(e){if(e.message==="net"&&navigator.onLine===false){if(T.length)return T;throw e}}
  // Βρέθηκε κοντά ακριβώς αυτό που έγραψε, ή πόλη που αρχίζει έτσι
  // «Wintertur»: ο χάρτης βρίσκει ένα Winterturm, αλλά ο οδηγός θέλει την πόλη Winterthur. Ένα γράμμα λάθος και πόλη κοντά: μπαίνει πρώτη, εκτός αν κάτι λέγεται ακριβώς έτσι
  if(ph&&!T.length&&w.length===1&&w[0].length>5&&!ph.some(x=>fold(x.n)===fold(q))){const C=towns(q,me,true,2).filter(x=>x.m<=1&&kmTo(me,x.p)<250);if(C.length)return put(C,order(ph))}
  if(ph&&(T.length||near(ph,name?300:900)))return put(T,order(ph));
  // Λάθος γράμματα: η πόλη που μοιάζει, κοντά και μεγάλη, και ξανά η αναζήτηση με το σωστό όνομα
  const F=name?towns(q,me,true,3):[];
  if(ph&&F.length&&w.length===1)return put(F,order(ph));
  if(ph&&o.again){const q2=fixTown(q,me);if(q2)try{const p2=(await o.again(q2)).filter(EU),w2=words(q2),g=p2.filter(x=>hit(x,w2)>=w2.length);if(g.length)return put(g.sort((a,b)=>kmTo(me,a.p)-kmTo(me,b.p)),order(ph))}catch{}}
  if(ph&&near(ph,5000))return put(F,order(ph));
  const join=l=>put(T,F,l,order(ph||[]));
  let bad=0;const K=Object.keys(src).filter(k=>srcFor(k,q,me)),R=await Promise.all(K.map(k=>src[k](q,http,me,lang).catch(()=>{bad++;return[]})));
  if(bad===K.length){if(ph||T.length||F.length)return join([]);throw Error("net")}
  const all=[];R.forEach((l,i)=>l.forEach((x,n)=>{const h=K[i]==="city"&&fold(x.n)!==fold(q)&&!hit(x,w)?w.length:hit(x,w);all.push({x,h,n,k:K[i]})}));
  let L=all.filter(a=>a.h>=w.length);
  // Με αριθμό ψάχνει πρώτα δρόμο, χωρίς αριθμό πρώτα εταιρεία
  if(deep&&over&&!L.length)for(const f of/\b\d+[a-z]?\b/i.test(q)?[street,firm]:[firm,street])try{const s=await f(q,http,over,me,lang);if(s.length)return join(s)}catch{}
  if(!L.length&&!(ph&&ph.length)&&w.length>2)L=all.filter(a=>a.h>=w.length-1);
  // Λάθος γράμμα: ό,τι βρήκαν τα μητρώα με μικρό λάθος μετράει κι αυτό
  if(!L.length)L=all.filter(a=>miss(a.x,w)<=Math.max(2,w.length));
  // Πόλη με ακριβώς αυτό το όνομα πρώτη, μετά το πιο κοντινό
  const far=a=>me?Math.min(12,kmTo(me,a.x.p)/80):0,sc=a=>a.n+far(a)-(fold(a.x.n)===fold(q)?6:0)-Math.min(5,(a.x.pop||0)/2e5);
  L.sort((a,b)=>sc(a)-sc(b));return join(L.map(({x})=>({n:x.n,s:x.s,p:x.p})))}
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
return{townAt,towns,townsLoad,fixTown,isPc,postcode,miss,latin,isGr,siteOf,site,siteName,nar,find,at,phDown,phFail,phOk,words,hit,firms,phone,isPhone}})();
