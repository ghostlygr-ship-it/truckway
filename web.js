// Έκδοση για iPhone (και κάθε browser): ό,τι στο Android κάνει η εφαρμογή, εδώ το κάνει η σελίδα.
(function(){
window.WEB=1;
const ua=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,APP=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches,INAPP=/FBAN|FBAV|Instagram|musical_ly|bytedance|trill|tiktok|Snapchat|Line\//i.test(ua);
const later=(f,...a)=>setTimeout(()=>window[f]&&window[f](...a),0),syn=window.speechSynthesis,SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let srv="",key="",lang=navigator.language||"en",hold=new Set(),ear=null,want=false,lock=null,asking=false,wid=null,ac=null,woke=false;
/* φωνή */
const vs=()=>{try{return syn?syn.getVoices():[]}catch{return[]}},vox=l=>{const n=l.toLowerCase().replace("_","-"),b=n.slice(0,2),v=vs(),L=x=>x.lang.toLowerCase().replace("_","-");return v.find(x=>L(x)===n&&x.default)||v.find(x=>L(x)===n)||v.find(x=>L(x).slice(0,2)===b)};
function speak(x,l,flush,end){
  if(!syn)return end&&end();
  if(flush){hold.clear();syn.cancel()}
  const v=vox(l);if(!v&&vs().length)return end&&end();
  const u=new SpeechSynthesisUtterance(x);u.lang=v?v.lang:l;if(v)u.voice=v;hold.add(u);
  let was=false;const fin=()=>{if(was)return;was=true;const mine=hold.delete(u);if(mine&&end)end()};u.onend=fin;u.onerror=fin;syn.resume();syn.speak(u);
}
if(syn){vs();syn.onvoiceschanged=vs}
/* αυτί */
function hear(l,fn){
  if(!SR)return false;if(ear)try{ear.abort()}catch{}
  if(syn){hold.clear();syn.cancel()}
  try{const r=ear=new SR();let got=false;r.lang=l;r.interimResults=false;r.maxAlternatives=1;r.onresult=e=>{const x=e.results[0]&&e.results[0][0]&&e.results[0][0].transcript;if(x&&!got){got=true;later(fn,x);try{r.stop()}catch{}}};r.onerror=e=>{if(!/aborted|no-speech/.test(e.error))later("noSpeech")};r.onend=()=>{if(ear===r)ear=null};r.start();return true}catch{later("noSpeech");return true}
}
/* οθόνη αναμμένη */
async function wake(){if(!want||lock||asking||document.hidden||!navigator.wakeLock)return;asking=true;try{const l=await navigator.wakeLock.request("screen");lock=l;l.addEventListener("release",()=>{if(lock===l)lock=null});if(!want)l.release()}catch{}asking=false}
/* GPS */
function track(){if(!navigator.geolocation)return;if(wid!=null)navigator.geolocation.clearWatch(wid);wid=navigator.geolocation.watchPosition(p=>{const c=p.coords,ok=x=>typeof x==="number"&&isFinite(x);if(Date.now()-p.timestamp>120000&&p.timestamp>1e12)return;last=Date.now();window.gps&&gps(+c.latitude.toFixed(6),+c.longitude.toFixed(6),ok(c.accuracy)?c.accuracy:50,ok(c.speed)&&c.speed>0?c.speed:0,ok(c.heading)&&c.heading>=0?c.heading:-1)},()=>{},{enableHighAccuracy:true,maximumAge:1000,timeout:30000})}
let last=0;
document.addEventListener("visibilitychange",()=>{if(document.hidden)return;wake();if(wid!=null)track();if(ac&&ac.state!=="running")ac.resume().catch(()=>{})});
setInterval(()=>{wake();if(wid!=null&&!document.hidden&&last&&Date.now()-last>20000){last=Date.now();track()}},5000);
/* Το iPhone αφήνει ήχο και φωνή μόνο μετά από ένα άγγιγμα */
const AC=window.AudioContext||window.webkitAudioContext;if(AC)window.AudioContext=window.webkitAudioContext=function(){return ac||(ac=new AC())};
function touch(){wake();if(AC){ac=ac||new AC();if(ac.state!=="running")ac.resume().catch(()=>{})}if(!woke&&syn){woke=true;const u=new SpeechSynthesisUtterance(" ");u.volume=0;syn.speak(u)}}
for(const k of["touchend","click"])addEventListener(k,touch,{capture:true,passive:true});
const host=u=>new URL(u).hostname,go=u=>{location.href=u};
async function share(text){if(navigator.share)try{await navigator.share({text});return}catch(e){if(e.name==="AbortError")return}try{await navigator.clipboard.writeText(text);window.toast&&toast("✓ "+text.slice(0,60))}catch{later("noApp")}}
window.Android={
  key(u,k){srv=host(u);key=k},
  async http(id,url,body){
    let code=0,out="";const mine=srv&&host(url)===srv,c=new AbortController(),k=setTimeout(()=>c.abort(),/overpass|interpreter/.test(url)?110000:30000);
    try{
      const o={signal:c.signal,headers:{Accept:"application/json"}};if(mine)o.headers.apikey=key;
      if(body&&/valhalla/.test(url)){const g=url+"?json="+encodeURIComponent(body);if(g.length<6000)url=g;else{o.method="POST";o.headers["Content-Type"]="text/plain";o.body=body}}
      else if(body){o.method="POST";o.headers["Content-Type"]=body[0]==="{"?"application/json":"application/x-www-form-urlencoded";o.body=body}
      const r=await fetch(url,o);out=await r.text();code=r.status}catch{code=0;out=""}
    clearTimeout(k);__http(id,code,out)},
  lang(l){lang=l},voiceOk:()=>!!syn&&(!vs().length||!!vox(lang)),
  // end: η σειρά της φωνής στο app.js περιμένει να μάθει πότε τελείωσε η φράση
  say(x,end){speak(x,lang,false,end)},answer(x,ask){speak(x,lang,true,ask?()=>{if(!hear(lang,"heard"))later("noSpeech")}:null)},hush(){hold.clear();if(syn)syn.cancel()},
  sayIn(x,l){if(!syn||vs().length&&!vox(l))return later("noVoice");speak(x,l,true)},
  listen:()=>hear(lang,"heard"),listenIn:l=>hear(l,"spokeIn"),
  askGps(){track()},awake(y){want=!!y;if(want)wake();else if(lock){lock.release().catch(()=>{});lock=null}},
  link(){const q=location.search;if(!/[?&]p=/.test(q))return"";history.replaceState(null,"",location.pathname);return"odigon://go"+q},
  // Το iPhone δεν δίνει τις επαφές σε σελίδες: ο οδηγός γράφει όνομα και αριθμό
  pick(){const x=prompt(I.t("addp")+"\nMaria +31612345678","");if(!x)return;const m=/(\+|00)[\d\s().-]{7,}/.exec(x);if(!m)return toast("+31612345678");const n="+"+m[0].replace(/\D/g,"").replace(/^00/,"");picked(x.replace(m[0],"").trim()||n,n)},
  send(app,num,text){const d=num.replace(/\D/g,""),e=encodeURIComponent(text);
    if(app==="sms")go("sms:"+(d?"+"+d:"")+(IOS?"&":"?")+"body="+e);else if(app==="wa")go("whatsapp://send?"+(d?"phone="+d+"&":"")+"text="+e);else if(app==="vb")go(d?"viber://chat?number=%2B"+d+"&draft="+e:"viber://forward?text="+e);else share(text)}
};
/* ανοίγει και χωρίς ίντερνετ, και παίρνει μόνο του την καινούργια έκδοση */
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>document.addEventListener("visibilitychange",()=>{if(!document.hidden)r.update().catch(()=>{})})).catch(()=>{}));
// Ήρθε καινούργια έκδοση: ανοίγει αμέσως, εκτός αν οδηγεί ή έχει διαδρομή μπροστά του. Τότε την παίρνει στο επόμενο άνοιγμα
if("serviceWorker"in navigator&&navigator.serviceWorker.controller){let nw=false;const fresh=()=>{if(!nw||document.hidden||/(^| )(nav|plan)( |$)/.test(document.body.className))return;nw=false;location.reload()};navigator.serviceWorker.addEventListener("controllerchange",()=>{nw=true;fresh()});document.addEventListener("visibilitychange",()=>setTimeout(fresh,300))}
/* οδηγίες εγκατάστασης, μόνο σε iPhone που δεν το έχει βάλει ακόμα */
const G={el:"Βάλε το Odigon στο iPhone|Πάτα «Κοινή χρήση». Αν δεν το βλέπεις, πάτα πρώτα τις τρεις τελείες.|Κατέβα και πάτα «Προσθήκη στην οθόνη Αφετηρίας».|Άνοιξε το Odigon από το εικονίδιο.|Συνέχεια χωρίς εγκατάσταση|Άνοιξέ το στο Safari|Εδώ μέσα δεν μπαίνει. Αντίγραψε τον σύνδεσμο και άνοιξέ τον στο Safari.|Αντιγραφή συνδέσμου",
en:"Put Odigon on your iPhone|Tap Share. If you don't see it, tap the three dots first.|Scroll down and tap “Add to Home Screen”.|Open Odigon from its icon.|Continue without installing|Open it in Safari|It can't be installed from here. Copy the link and open it in Safari.|Copy link",
nl:"Zet Odigon op je iPhone|Tik op Deel. Zie je dat niet, tik dan eerst op de drie puntjes.|Scrol omlaag en tik op ‘Zet op beginscherm’.|Open Odigon via het symbool.|Doorgaan zonder installeren|Open het in Safari|Hier kun je het niet installeren. Kopieer de link en open die in Safari.|Kopieer link",
de:"Odigon aufs iPhone|Tippe auf „Teilen“. Falls es fehlt, zuerst auf die drei Punkte.|Scrolle nach unten und tippe auf „Zum Home-Bildschirm“.|Öffne Odigon über das Symbol.|Ohne Installation weiter|In Safari öffnen|Hier geht die Installation nicht. Kopiere den Link und öffne ihn in Safari.|Link kopieren",
fr:"Mets Odigon sur ton iPhone|Touche Partager. Si tu ne le vois pas, touche d'abord les trois points.|Descends et touche « Sur l'écran d'accueil ».|Ouvre Odigon avec son icône.|Continuer sans installer|Ouvre-le dans Safari|L'installation est impossible ici. Copie le lien et ouvre-le dans Safari.|Copier le lien",
es:"Pon Odigon en tu iPhone|Toca Compartir. Si no lo ves, toca antes los tres puntos.|Baja y toca «Añadir a pantalla de inicio».|Abre Odigon desde su icono.|Seguir sin instalar|Ábrelo en Safari|Aquí no se puede instalar. Copia el enlace y ábrelo en Safari.|Copiar enlace",
it:"Metti Odigon sull'iPhone|Tocca Condividi. Se non lo vedi, tocca prima i tre puntini.|Scorri e tocca «Aggiungi alla schermata Home».|Apri Odigon dalla sua icona.|Continua senza installare|Aprilo in Safari|Qui non si può installare. Copia il link e aprilo in Safari.|Copia link",
pl:"Dodaj Odigon do iPhone'a|Stuknij Udostępnij. Jeśli go nie widzisz, stuknij najpierw trzy kropki.|Przewiń w dół i stuknij „Do ekranu początkowego”.|Otwórz Odigon z ikony.|Kontynuuj bez instalacji|Otwórz w Safari|Tutaj nie da się zainstalować. Skopiuj link i otwórz go w Safari.|Kopiuj link",
ro:"Pune Odigon pe iPhone|Apasă Partajați. Dacă nu apare, apasă întâi cele trei puncte.|Derulează și apasă „Adăugați la ecranul principal”.|Deschide Odigon din pictogramă.|Continuă fără instalare|Deschide-l în Safari|Aici nu se poate instala. Copiază linkul și deschide-l în Safari.|Copiază linkul",
lt:"Įdėk Odigon į iPhone|Bakstelėk „Bendrinti“. Jei nematai, pirma bakstelėk tris taškus.|Slink žemyn ir bakstelėk „Įtraukti į pradžios ekraną“.|Atidaryk Odigon iš piktogramos.|Tęsti neįdiegus|Atidaryk Safari naršyklėje|Čia įdiegti negalima. Nukopijuok nuorodą ir atidaryk ją Safari.|Kopijuoti nuorodą",
bg:"Сложи Odigon на iPhone|Натисни „Споделяне“. Ако не го виждаш, първо натисни трите точки.|Слез надолу и натисни „Добавяне към начален екран“.|Отвори Odigon от иконата.|Продължи без инсталиране|Отвори го в Safari|Оттук не може да се инсталира. Копирай връзката и я отвори в Safari.|Копирай връзката",
tr:"Odigon'u iPhone'una ekle|Paylaş'a dokun. Görmüyorsan önce üç noktaya dokun.|Aşağı in ve “Ana Ekrana Ekle”ye dokun.|Odigon'u simgesinden aç.|Yüklemeden devam et|Safari'de aç|Buradan yüklenemez. Bağlantıyı kopyala ve Safari'de aç.|Bağlantıyı kopyala",
uk:"Додай Odigon на iPhone|Торкнись «Поділитися». Якщо не бачиш, спершу торкнись трьох крапок.|Прокрути вниз і торкнись «На початковий екран».|Відкрий Odigon зі значка.|Продовжити без встановлення|Відкрий у Safari|Тут встановити не можна. Скопіюй посилання і відкрий його в Safari.|Скопіювати посилання"};
if(IOS&&!APP)addEventListener("DOMContentLoaded",()=>{
  const g=(G[(navigator.language||"en").slice(0,2)]||G.en).split("|"),d=document.createElement("div");d.id="inst";const sh='<svg viewBox="0 0 24 24"><path d="M12 15V3M8 6.500 12 2.500l4 4M7 10H5v11h14V10h-2"/></svg>',pl='<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',ic='<img src="icon-180.png" alt="">';
  d.innerHTML=INAPP?`<div>${ic}<h1>${g[5]}</h1><p>${g[6]}</p><input readonly value="${location.origin+location.pathname}"><button class="y" id="in-c">${g[7]}</button><button id="in-x">${g[4]}</button></div>`:`<div>${ic}<h1>${g[0]}</h1><ol><li>${sh}<span>${g[1]}</span></li><li>${pl}<span>${g[2]}</span></li><li>${ic}<span>${g[3]}</span></li></ol><button id="in-x">${g[4]}</button></div>`;
  document.body.append(d);document.getElementById("in-x").onclick=()=>d.remove();const c=document.getElementById("in-c");if(c)c.onclick=async()=>{const i=d.querySelector("input");try{await navigator.clipboard.writeText(i.value)}catch{i.focus();i.setSelectionRange(0,999);try{document.execCommand("copy")}catch{}}c.textContent="✓ "+g[7]}});
})();
