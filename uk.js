// Μεγάλη Βρετανία: μίλια, όρια, ταχυδρομικοί κώδικες, Λονδίνο, Dartford, HGV levy. Πηγές: gov.uk, tfl.gov.uk, londoncouncils.gov.uk (έλεγχος 23-12-2026)
(function(){
const MI=1609.344;
// Σύνορα Σκωτίας, απλοποιημένα (ακρίβεια λίγα χλμ.)
const B=[[-3.7,54.86],[-3.06,54.985],[-2.99,55.05],[-2.7,55.17],[-2.477,55.354],[-2.21,55.47],[-2.19,55.65],[-2.03,55.811]];
function part(p){const[x,y]=p;if(x<-5.42&&y>54&&y<55.32)return"NI";if(x<=B[0][0])return y>54.62?"SC":"EW";let l=55.811;for(let i=1;i<B.length;i++)if(x<=B[i][0]){const a=B[i-1],b=B[i];l=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);break}return y>l?"SC":"EW"}
// Όριο οχήματος σε μίλια: [ένας δρόμος, με διαχωριστικό, αυτοκινητόδρομος]
function cap(p,road,dual,v){let L;if(v.kind==="car")return 0;
  if(v.kind==="bus")L=[50,60,v.length>12?60:70];else if(v.weight<=7.5)L=[50,60,v.kind==="truck"?60:70];else L=part(p)==="EW"?[50,60,60]:[40,50,60];
  return L[road==="motorway"?2:dual?1:0]}
function speed(p,road,posted,dual,v){const c=cap(p,road,dual,v)*MI/1000,q=posted>0&&posted<200?posted:0;if(!c)return q;return q?Math.min(q,c):road==="motorway"?c:0}
const mph=k=>Math.round(k/1.609344/5)*5;
// Μέσα στο Λονδίνο, όχι στον δακτύλιο M25
const london=p=>((p[0]+.10)/.33)**2+((p[1]-51.49)/.165)**2<1;
const dart=p=>Math.abs(p[0]-.2586)<.012&&Math.abs(p[1]-51.4647)<.008;
const levy=v=>v.weight<12?0:v.weight<=31?3.22:v.weight<=38?7.74:9.67;
async function post(q,http){const m=/^\s*([a-z]{1,2}\d[a-z\d]?)\s*(\d[a-z]{2})\s*$/i.exec(q);if(!m||/^bt/i.test(m[1]))return null;const pc=(m[1]+" "+m[2]).toUpperCase(),j=await http("https://api.postcodes.io/postcodes/"+encodeURIComponent(pc),"",9000),r=j&&j.result;return r&&r.latitude!=null?[{n:r.postcode||pc,s:[r.parish&&!/unparished/i.test(r.parish)?r.parish:"",r.admin_district,"GB"].filter(Boolean).join(", "),p:[r.longitude,r.latitude]}]:null}
// yd | λέξη για γιάρδες | 1 μίλι | μίλια | Λονδίνο >12t | Λονδίνο >18t | Dartford | levy
const W={
el:"γιάρδες|1 μίλι|μίλια|Λονδίνο: πάνω από 12 τόνους θέλει άδεια HGV Safety Permit (δωρεάν), και Euro 6 αλλιώς πληρώνεις LEZ.|Πάνω από 18 τόνους, πολλοί δρόμοι κλείνουν 21:00–07:00 και από Σάββατο 13:00 ως Δευτέρα 07:00 χωρίς άδεια.|Dartford Crossing: {p}, 06:00–22:00. Δεν έχει ταμείο, πληρώνεις στο ίντερνετ ως τα μεσάνυχτα της επόμενης μέρας.|Ξένες πινακίδες: πλήρωσε το HGV levy πριν μπεις στην Αγγλία, {p} τη μέρα για Euro 6.",
en:"yards|1 mile|miles|London: over 12 tonnes you need an HGV Safety Permit (free), and Euro VI or you pay the LEZ charge.|Over 18 tonnes, many roads are closed 21:00–07:00 and from Saturday 13:00 to Monday 07:00 without permission.|Dartford Crossing: {p}, 06:00–22:00. No booths, pay online by midnight the next day.|Not UK registered: pay the HGV levy before you enter the UK, {p} a day for Euro 6.",
nl:"yard|1 mijl|mijl|Londen: boven 12 ton heb je een HGV Safety Permit nodig (gratis), en Euro 6, anders betaal je LEZ.|Boven 18 ton zijn veel wegen dicht van 21:00–07:00 en van zaterdag 13:00 tot maandag 07:00 zonder toestemming.|Dartford Crossing: {p}, 06:00–22:00. Geen kassa, betaal online vóór middernacht de volgende dag.|Buitenlands kenteken: betaal de HGV levy vóór je het VK in rijdt, {p} per dag voor Euro 6.",
de:"Yards|1 Meile|Meilen|London: über 12 Tonnen brauchst du ein HGV Safety Permit (kostenlos) und Euro 6, sonst zahlst du LEZ.|Über 18 Tonnen sind viele Straßen 21:00–07:00 und von Samstag 13:00 bis Montag 07:00 ohne Genehmigung gesperrt.|Dartford Crossing: {p}, 06:00–22:00. Keine Mautstelle, online zahlen bis Mitternacht am nächsten Tag.|Ausländisches Kennzeichen: HGV levy vor der Einfahrt ins UK zahlen, {p} pro Tag für Euro 6.",
fr:"yards|1 mile|miles|Londres : au-dessus de 12 tonnes il faut un HGV Safety Permit (gratuit) et Euro 6, sinon tu paies la LEZ.|Au-dessus de 18 tonnes, beaucoup de rues sont fermées 21:00–07:00 et du samedi 13:00 au lundi 07:00 sans autorisation.|Dartford Crossing : {p}, 06:00–22:00. Pas de péage sur place, paie en ligne avant minuit le lendemain.|Plaque étrangère : paie la HGV levy avant d'entrer au Royaume-Uni, {p} par jour en Euro 6.",
es:"yardas|1 milla|millas|Londres: con más de 12 toneladas necesitas un HGV Safety Permit (gratis) y Euro 6, o pagas la LEZ.|Con más de 18 toneladas, muchas calles cierran 21:00–07:00 y de sábado 13:00 a lunes 07:00 sin permiso.|Dartford Crossing: {p}, 06:00–22:00. No hay cabinas, paga por internet antes de medianoche del día siguiente.|Matrícula extranjera: paga la HGV levy antes de entrar al Reino Unido, {p} al día con Euro 6.",
it:"iarde|1 miglio|miglia|Londra: sopra 12 tonnellate serve un HGV Safety Permit (gratis) ed Euro 6, altrimenti paghi la LEZ.|Sopra 18 tonnellate molte strade sono chiuse 21:00–07:00 e da sabato 13:00 a lunedì 07:00 senza permesso.|Dartford Crossing: {p}, 06:00–22:00. Nessun casello, paga online entro mezzanotte del giorno dopo.|Targa estera: paga la HGV levy prima di entrare nel Regno Unito, {p} al giorno per Euro 6.",
pl:"jardów|1 mila|mil|Londyn: powyżej 12 ton potrzebujesz HGV Safety Permit (bezpłatne) i Euro 6, inaczej płacisz LEZ.|Powyżej 18 ton wiele ulic jest zamkniętych 21:00–07:00 i od soboty 13:00 do poniedziałku 07:00 bez zezwolenia.|Dartford Crossing: {p}, 06:00–22:00. Nie ma bramek, zapłać online do północy następnego dnia.|Zagraniczne tablice: zapłać HGV levy przed wjazdem do UK, {p} za dzień dla Euro 6.",
ro:"iarzi|1 milă|mile|Londra: peste 12 tone ai nevoie de HGV Safety Permit (gratuit) și Euro 6, altfel plătești LEZ.|Peste 18 tone, multe străzi sunt închise 21:00–07:00 și de sâmbătă 13:00 până luni 07:00 fără permis.|Dartford Crossing: {p}, 06:00–22:00. Nu există cabine, plătești online până la miezul nopții din ziua următoare.|Număr străin: plătește HGV levy înainte să intri în UK, {p} pe zi pentru Euro 6.",
lt:"jardų|1 mylia|mylių|Londonas: virš 12 tonų reikia HGV Safety Permit (nemokamas) ir Euro 6, kitaip mokėsi LEZ.|Virš 18 tonų daug gatvių uždaryta 21:00–07:00 ir nuo šeštadienio 13:00 iki pirmadienio 07:00 be leidimo.|Dartford Crossing: {p}, 06:00–22:00. Kasų nėra, mokėk internetu iki kitos dienos vidurnakčio.|Užsienio numeriai: sumokėk HGV levy prieš įvažiuodamas į JK, {p} per dieną Euro 6.",
bg:"ярда|1 миля|мили|Лондон: над 12 тона трябва HGV Safety Permit (безплатен) и Евро 6, иначе плащаш LEZ.|Над 18 тона много улици са затворени 21:00–07:00 и от събота 13:00 до понеделник 07:00 без разрешение.|Dartford Crossing: {p}, 06:00–22:00. Няма каси, плати онлайн до полунощ на следващия ден.|Чужда регистрация: плати HGV levy преди да влезеш във Великобритания, {p} на ден за Евро 6.",
tr:"yarda|1 mil|mil|Londra: 12 tonun üstünde HGV Safety Permit (ücretsiz) ve Euro 6 gerekir, yoksa LEZ ödersin.|18 tonun üstünde birçok yol izinsiz 21:00–07:00 ve cumartesi 13:00'ten pazartesi 07:00'ye kadar kapalı.|Dartford Crossing: {p}, 06:00–22:00. Gişe yok, ertesi gün gece yarısına kadar internetten öde.|Yabancı plaka: Birleşik Krallık'a girmeden HGV levy öde, Euro 6 için günlük {p}.",
uk:"ярдів|1 миля|миль|Лондон: понад 12 тонн потрібен HGV Safety Permit (безкоштовно) і Євро 6, інакше платиш LEZ.|Понад 18 тонн багато вулиць закрито 21:00–07:00 і від суботи 13:00 до понеділка 07:00 без дозволу.|Dartford Crossing: {p}, 06:00–22:00. Кас немає, плати онлайн до півночі наступного дня.|Іноземні номери: сплати HGV levy до в'їзду у Велику Британію, {p} за день для Євро 6."};
const x=(i,p)=>(W[window.I.cur]||W.en).split("|")[i].replace("{p}",p||"");
const num=n=>window.I.num(n);
const km=m=>m<720?Math.max(10,Math.round(m/.9144/(m<270?10:50))*(m<270?10:50))+" yd":m/MI<9.95?num((m/MI).toFixed(1))+" mi":Math.round(m/MI)+" mi";
const say=m=>{if(m<720)return Math.max(50,Math.round(m/.9144/50)*50)+" "+x(0);const k=Math.round(m/MI*2)/2;return k===1?x(1):num(k)+" "+x(2)};
// Σημειώσεις πάνω στη διαδρομή
function notes(r,v,country){const N=window.Nav,o=[];if(v.kind==="car")return o;const st=Math.max(400,r.len/3000);let L=false,D=false,was=null,inGB=false;
  for(let m=0;m<=r.len;m+=st){const p=N.at(r,m).p;if(p[0]>2||p[1]<49.8){if(!was)was="x";continue}if(london(p))L=true;if(dart(p))D=true}
  if(!D)for(const p of r.pts)if(dart(p)){D=true;break}
  if(!country(N.at(r,0).p)||country(N.at(r,0).p)!=="GB")inGB=country(N.at(r,r.len).p)==="GB"&&part(N.at(r,r.len).p)!=="NI";
  if(v.kind!=="bus"){if(L&&v.weight>12)o.push(x(3));if(L&&v.weight>18)o.push(x(4));if(inGB&&levy(v))o.push(x(6,"£"+levy(v).toFixed(2)))}
  if(D)o.push(x(5,v.weight>18||v.kind==="truck"?"£8.40":"£4.20"));return o}
const feet=m=>{const i=Math.floor(m/.0254+.001);return Math.floor(i/12)+"′"+i%12+"″"};
window.UK={part,speed,mph,km,say,post,notes,london,dart,feet,x};
})();
