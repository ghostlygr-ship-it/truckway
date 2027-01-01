/* Ποιος δρόμος είναι πιο βαρύς και πιο φαρδύς. Καθαρές συναρτήσεις.
   Ο δημόσιος υπολογιστής διαδρομών δεν ζυγίζει πλάτος, σήμα «για φορτηγά» ή χωριά. Γι' αυτό παίρνω τους δρόμους της κάθε υποψήφιας
   διαδρομής από τον χάρτη, τους βαθμολογώ εδώ, και κερδίζει η καλύτερη ως ένα όριο χρόνου.
   Ό,τι δεν γράφει ο χάρτης μετράει σαν άγνωστο, ποτέ σαν φαρδύ. */
(function(){
const N=()=>window.Nav,no=s=>window.Poi.no(s),LONG=12; // πάνω από 12 μέτρα δεν υπάρχει μονοκόμματο φορτηγό: είναι νταλίκα, συρμός ή μεγάλο λεωφορείο
const BIG=/^(motorway|trunk|primary)(_link)?$/,TOWN=/^(residential|living_street|unclassified|tertiary|secondary|road)$/;
// Τυπικό πλάτος κατηγορίας, μόνο για σύγκριση ανάμεσα σε δρόμους που δεν γράφουν τίποτα
const EST={motorway:11,trunk:8,primary:7,secondary:6,tertiary:5.5,unclassified:4.5,road:4.5,residential:4.2,living_street:3.5,service:4,track:3};
function width(t){const w=no(t["width:carriageway"]||t.width),l=parseInt(t.lanes,10);let park=0;for(const s of["left","right"]){const p=t["parking:"+s]||t["parking:both"];if(p==="lane")park+=2;else if(p==="half_on_kerb")park+=1}
  if(w>1&&w<60)return{w:Math.max(1,w-park),sure:true};if(l>1&&l<9)return{w:l*(t.oneway==="yes"?3.2:2.9),sure:true};
  if(t.narrow==="yes")return{w:3,sure:false};return{w:(EST[(t.highway||"").replace("_link","")]||4)-park,sure:false}}
const heavy=t=>/^designated$/.test(t.hgv||"")||BIG.test(t.highway||"");
const urban=t=>/^(residential|living_street)$/.test(t.highway||"")||/urban/i.test((t["maxspeed:type"]||"")+(t["source:maxspeed"]||"")+(t["zone:traffic"]||""))||no(t.maxspeed)<=50&&/^(unclassified|tertiary|secondary|primary|trunk|road)$/.test(t.highway||"");
// Απόδειξη ότι χωράει: μεγάλος δρόμος, σήμα για φορτηγά, γραμμένο πλάτος, ή πέρασε από εκεί οδηγός με ίδιο ή μεγαλύτερο όχημα
const proven=(t,v)=>heavy(t)||t.driven===1||(x=>x.sure&&x.w>=(t.oneway==="yes"?v.width+.9:2*v.width+.4))(width(t));
/* Ποιος δρόμος είναι κάτω από κάθε κομμάτι της διαδρομής. P: κομμάτια [από, ως] σε μέτρα */
function runs(r,els,P,driven){const W=[],n=N(),O=[];for(const e of els||[]){const g=(e.geometry||[]).filter(Boolean).map(p=>[p.lon,p.lat]);if(g.length<2||!(e.tags||{}).highway)continue;let a=180,b=90,c=-180,d=-90;for(const p of g){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])}W.push({t:e.tags,g,x:[a-.0003,b-.0002,c+.0003,d+.0002]})}
  const off=(g,p,dir)=>{let o=1e9;const c=Math.cos(p[1]*Math.PI/180)*111195,K=111195;for(let i=0;i<g.length-1;i++){const ax=(g[i][0]-p[0])*c,ay=(g[i][1]-p[1])*K,dx=(g[i+1][0]-g[i][0])*c,dy=(g[i+1][1]-g[i][1])*K,L=dx*dx+dy*dy,s=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0,q=Math.hypot(ax+s*dx,ay+s*dy);if(q>12)continue;const z=Math.abs((n.bearing(g[i],g[i+1])-dir+360)%180),k=Math.min(z,180-z);if(k<35)o=Math.min(o,q+k*.1)}return o};
  const Gd=new Map,gk=(x,y)=>x*1e5+y;for(const w of W)for(let x=Math.floor(w.x[0]*200);x<=Math.floor(w.x[2]*200);x++)for(let y=Math.floor(w.x[1]*200);y<=Math.floor(w.x[3]*200);y++){const k=gk(x,y);if(!Gd.has(k))Gd.set(k,[]);Gd.get(k).push(w)}
  for(const[from,to]of P)for(let m=from;m<to;m+=20){const q=n.at(r,Math.min(r.len,m+10)),p=q.p;let best=null,bo=13;for(const w of Gd.get(gk(Math.floor(p[0]*200),Math.floor(p[1]*200)))||[]){if(p[0]<w.x[0]||p[0]>w.x[2]||p[1]<w.x[1]||p[1]>w.x[3])continue;const o=off(w.g,p,q.dir);if(o<bo){bo=o;best=w}}
    let t=best?best.t:null;if(t&&driven&&driven(p))t={...t,driven:1};const l=O[O.length-1];if(l&&l.w===best&&!!(l.t||{}).driven===!!(t||{}).driven&&m-l.b<1)l.b=Math.min(to,m+20);else O.push({a:m,b:Math.min(to,m+20),t,w:best})}
  return O}
/* Βαθμός σε δευτερόλεπτα: τόση παραπάνω ώρα δέχομαι για να τον αποφύγω.
   Χωριό χωρίς απόδειξη ως 40 λεπτά, χωριό με μεγάλο δρόμο ως 10. Στενότερο σημείο ως 10. Μικροί δρόμοι 1 δευτερόλεπτο το μέτρο, ως 10 λεπτά */
const LIM={village:2400,through:600,narrow:600,small:600};
function score(R,r,v){const long=v.length>LONG,o={c:0,one:[],vil:[],spots:[],min:null,sm:0},end=r.len,mid=x=>(x.a+x.b)/2;if(!R.length)return o;
  // χωριό: 250 μέτρα και πάνω μέσα σε κατοικημένη περιοχή, κι ας κόβεται για λίγο
  const G=[];for(const x of R)if(x.t&&urban(x.t)&&!/^motorway/.test(x.t.highway)){const g=G[G.length-1];if(g&&x.a-g.b<150){g.b=x.b;g.r.push(x)}else G.push({a:x.a,b:x.b,r:[x]})}
  for(const g of G){if(g.b-g.a<250||g.a<300)continue;const inn=g.b>end-1500,bad=g.r.filter(x=>!proven(x.t,v)),un=bad.reduce((s,x)=>s+x.b-x.a,0);g.sure=un<30;g.inn=inn;o.vil.push(g);
    if(!inn){o.c+=g.sure?LIM.through:LIM.village;o.spots.push(...(bad.length?bad:g.r).slice().sort((x,y)=>(y.b-y.a)-(x.b-x.a)).slice(0,2).map(mid))}else if(!g.sure)o.c+=Math.min(300,un)}
  for(const x of R){if(!x.t||x.a<60)continue;const h=x.t.highway||"",W=width(x.t),L=x.b-x.a;
    if(!heavy(x.t)&&!/^secondary/.test(h)&&!/_link$/.test(h))o.sm+=L;
    if(TOWN.test(h)&&!/^(roundabout|circular)$/.test(x.t.junction||"")){const z=q=>q.w-(q.sure?0:.3);if(L>=40&&!x.t.driven&&(!o.min||z(W)<z(o.min)))o.min={...W,at:mid(x)};
      if(long&&x.t.oneway==="yes"&&!proven(x.t,v)&&h!=="secondary"&&L>=40){const q=o.one[o.one.length-1];if(q&&x.a-q.b<80)q.b=x.b;else o.one.push({a:x.a,b:x.b,w:W.sure?W.w:null})}}}
  if(o.min){const w=o.min.w-(o.min.sure?0:.3),p=w>=6.3?0:w>=5.3?40:w>=4.5?140:w>=3.7?320:LIM.narrow;o.c+=long||w<v.width+.6?p:p*.2;if(p>=(long?140:320))o.spots.push(o.min.at)}
  if(long)o.c+=o.one.length*240;o.c+=Math.min(LIM.small,o.sm*(long?1:.3));if(long)for(const q of o.one)o.spots.push(mid(q));
  return o}
/* Τα κομμάτια της διαδρομής που δεν είναι αυτοκινητόδρομος, 80 χιλιόμετρα το πολύ, πρώτα αυτά κοντά στον προορισμό */
function parts(r){const L=[];let left=80000;for(const m of r.mans.filter(m=>!m.highway&&m.end>m.at).sort((a,b)=>b.end-a.end)){if(left<100)break;const a=Math.max(m.at,m.end-left);L.push([a,m.end]);left-=m.end-a}
  return L.sort((a,b)=>a[0]-b[0]).reduce((o,x)=>{const l=o[o.length-1];if(l&&x[0]-l[1]<1)l[1]=x[1];else o.push(x.slice());return o},[])}
// Από δύο εισόδους: πρώτα όποια γράφει φορτηγά, μετά όποια είναι πάνω στον πιο φαρδύ δρόμο
function gateRank(g,ways,dest){const D=N().dist,near=(G,p)=>{const c=Math.cos(p[1]*Math.PI/180)*111195,K=111195;for(let i=1;i<G.length;i++){const ax=(G[i-1][0]-p[0])*c,ay=(G[i-1][1]-p[1])*K,dx=(G[i][0]-G[i-1][0])*c,dy=(G[i][1]-G[i-1][1])*K,L=dx*dx+dy*dy,s=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0;if(Math.hypot(ax+s*dx,ay+s*dy)<30)return true}return false};
  return g.map(x=>{let rw=0;for(const e of ways){if(!(e.tags||{}).highway||!e.geometry)continue;if(near(e.geometry.map(p=>[p.lon,p.lat]),x.p)){const q=width(e.tags);rw=Math.max(rw,q.w-(q.sure?0:.3)+(heavy(e.tags)?2:0))}}return{...x,rw}}).sort((a,b)=>a.w-b.w||b.rw-a.rw||D(a.p,dest)-D(b.p,dest))}
const T={ // μονόδρομος | με πλάτος | χωριό | άλλος δρόμος | συνέχισε | πιθανή είσοδος
el:"Μονόδρομος μπροστά. Κοίτα αν χωράς|Μονόδρομος μπροστά, {v} μέτρα πλάτος. Κοίτα αν χωράς|Μπαίνουμε στο χωριό. Δεν ξέρω σίγουρα αν χωράς. Η απόφαση είναι δική σου|Άλλος δρόμος|Συνέχισε|Πιθανή είσοδος στον πιο μεγάλο δρόμο, {d} από τη διεύθυνση. Να πάμε εκεί;",
en:"One-way street ahead. Look if you fit|One-way street ahead, {v} metres wide. Look if you fit|We are entering the village. I don't know for sure if you fit. The decision is yours|Another road|Continue|Likely entrance on the bigger road, {d} from the address. Go there?",
nl:"Eenrichtingsstraat vooruit. Kijk of je past|Eenrichtingsstraat vooruit, {v} meter breed. Kijk of je past|We rijden het dorp in. Ik weet niet zeker of je past. De beslissing is aan jou|Andere weg|Doorgaan|Waarschijnlijke ingang aan de grotere weg, {d} van het adres. Daarheen?",
de:"Einbahnstraße voraus. Schau, ob du durchpasst|Einbahnstraße voraus, {v} Meter breit. Schau, ob du durchpasst|Wir fahren in den Ort. Ich weiß nicht sicher, ob du durchpasst. Die Entscheidung liegt bei dir|Anderer Weg|Weiter|Wahrscheinliche Einfahrt an der größeren Straße, {d} von der Adresse. Dorthin?",
fr:"Sens unique devant. Regarde si tu passes|Sens unique devant, {v} mètres de large. Regarde si tu passes|On entre dans le village. Je ne suis pas sûr que tu passes. La décision est à toi|Autre route|Continuer|Entrée probable sur la route la plus large, à {d} de l'adresse. On y va ?",
es:"Calle de sentido único delante. Mira si cabes|Calle de sentido único delante, {v} metros de ancho. Mira si cabes|Entramos en el pueblo. No sé seguro si cabes. La decisión es tuya|Otro camino|Seguir|Entrada probable en la calle más grande, a {d} de la dirección. ¿Vamos allí?",
it:"Senso unico davanti. Guarda se ci passi|Senso unico davanti, largo {v} metri. Guarda se ci passi|Entriamo nel paese. Non so di sicuro se ci passi. La decisione è tua|Altra strada|Continua|Ingresso probabile sulla strada più grande, a {d} dall'indirizzo. Andiamo lì?",
pl:"Przed tobą ulica jednokierunkowa. Sprawdź, czy się zmieścisz|Przed tobą ulica jednokierunkowa, szerokość {v} metra. Sprawdź, czy się zmieścisz|Wjeżdżamy do miejscowości. Nie wiem na pewno, czy się zmieścisz. Decyzja należy do ciebie|Inna droga|Jedź dalej|Prawdopodobny wjazd od większej drogi, {d} od adresu. Jedziemy tam?",
ro:"Stradă cu sens unic în față. Vezi dacă încapi|Stradă cu sens unic în față, {v} metri lățime. Vezi dacă încapi|Intrăm în sat. Nu știu sigur dacă încapi. Decizia este a ta|Alt drum|Continuă|Intrare probabilă de pe drumul mai mare, la {d} de adresă. Mergem acolo?",
lt:"Priekyje vienos krypties gatvė. Pažiūrėk, ar telpi|Priekyje vienos krypties gatvė, plotis {v} m. Pažiūrėk, ar telpi|Įvažiuojame į gyvenvietę. Tiksliai nežinau, ar telpi. Sprendimas tavo|Kitas kelias|Tęsti|Tikėtinas įvažiavimas iš didesnio kelio, {d} nuo adreso. Važiuojam ten?",
bg:"Еднопосочна улица напред. Виж дали минаваш|Еднопосочна улица напред, широка {v} метра. Виж дали минаваш|Влизаме в селото. Не знам със сигурност дали минаваш. Решението е твое|Друг път|Продължи|Вероятен вход от по-големия път, на {d} от адреса. Да отидем ли там?",
tr:"İleride tek yönlü sokak. Sığar mısın bak|İleride tek yönlü sokak, {v} metre geniş. Sığar mısın bak|Köye giriyoruz. Sığacağından emin değilim. Karar senin|Başka yol|Devam et|Büyük yoldaki olası giriş, adrese {d}. Oraya gidelim mi?",
uk:"Попереду вулиця з одностороннім рухом. Подивись, чи проїдеш|Попереду вулиця з одностороннім рухом, ширина {v} м. Подивись, чи проїдеш|Заїжджаємо в село. Я не знаю напевно, чи ти проїдеш. Рішення за тобою|Інша дорога|Далі|Імовірний в'їзд з більшої дороги, {d} від адреси. Їдемо туди?"};
const x=(i,v={})=>(T[window.I.cur]||T.en).split("|")[i].replace(/\{(\w)\}/g,(m,k)=>v[k]??"");
window.Wide={width,heavy,urban,proven,runs,score,parts,gateRank,x,T,LIM,LONG};
})();
