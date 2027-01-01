// Αναφορές με τη φωνή, με ό,τι λόγια θέλει ο οδηγός. Καθαρές συναρτήσεις.
(function(){
const fold=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ς/g,"σ").replace(/ł/g,"l").replace(/ı/g,"i").replace(/ß/g,"ss").replace(/ø/g,"o").replace(/[.,;:!?«»"“”„]/g," ").replace(/\s+/g," ").trim();
const R=/δεξι|\bright\b|rechts|rechter|droite|derech|destra|\bpraw|dreapt|desin|дясн|вдясно|\bsag(da|a|dan|daki)?\b|прав/,L=/αριστερ|\bleft\b|links|linker|gauche|izquierd|sinistr|\blew|stang|kair|ляв|вляво|\bsol(da|a|dan|daki)?\b|лів|ліворуч|ливоруч|лив(о|и|а)/;
const POLW="(αστυνομ|μπατσ|τροχαι|μπλοκο|police|\\bcops?\\b|politi|polizei|polici|polizia|carabinieri|policj|polit|полиц|полі?ц|поли?ци|polis)";
// Η σειρά μετράει: το πιο συγκεκριμένο πρώτα
const V=[
["mobcam",/(κινητ|κρυφ|φορητ|mobil|movil|mobiel|hidden|verstopt|versteckt|cache|flex|ukryt|przenosn|ascuns|мобил|мобіл|скрит|прихован|gizli|nascost|escond).*(καμερ|ρανταρ|camera|kamera|radar|flits|blitz|autovelox|камер|радар)|(καμερ|ρανταρ|camera|kamera|radar|autovelox|камер|радар).*(κινητ|κρυφ|mobil|movil|hidden|мобил|мобіл)|flitser|blitzer|flitspaal|speed trap/],
["hidpol",new RegExp("(κρυφ|κρυμμεν|hidden|hiding|verdekt|verstopt|versteckt|cachee?|escond|ocult|nascost|ukryt|ascuns|pasleptu?|скрит|gizli|прихован).*"+POLW+"|"+POLW+".*(κρυφ|κρυμμεν|hidden|hiding|verdekt|verstopt|versteckt|cachee?|escond|ocult|nascost|ukryt|ascuns|pasleptu?|скрит|gizli|прихован)")],
["police",new RegExp(POLW)],
["notruck",/((δεν|μη)\s?(περνα|μπαιν|χωρα)\S*.*(φορτηγ|νταλικ))|(απαγορευ\S*.*(φορτηγ|νταλικ))|no trucks|verboden voor vracht|vrachtwagen(s)? verboden|lkw.?verbot|lkw verboten|interdit aux camions|prohibido.*camion|divieto.*camion|zakaz.*ciezar|interzis.*camioa|draudziama.*sunkvez|забранено.*камион|kamyon.*(yasak|giremez)|заборон.*вантаж/],
["noturn",/(δεν|μη) (στριβ|γυριζ)|can ?t turn|cannot turn|no turn|kan niet draaien|kann nicht abbiegen|(ne )?tourne pas|no gira|non gira|nie skreci|nu intoarce|nu vireaza|neapsisuk|не завива|donemez|не поверне/],
["gate",/(εισοδ|πυλη|πορτα).*(φορτηγ|νταλικ|εδω)|(φορτηγ|νταλικ).*(εισοδ|πυλη)|truck (entrance|gate)|vrachtwagen.?ingang|ingang (voor )?vracht|lkw.?(einfahrt|tor)|entree (des )?camions|entrada (de )?camion|ingresso camion|wjazd.*ciezar|intrare.*camioa|sunkvezimiu.*(vart|ivaz)|вход.*камион|kamyon giris|в.?изд.*вантаж/],
["accident",/ατυχημ|τρακαρ|συγκρουσ|accident|\bcrash|collision|ongeluk|ongeval|aanrijding|unfall|incidente|choque|wypadek|kolizj|avarij|катастроф|\bkaza\b|авари|аварі|дтп/],
["lane",/λωριδ.*(κλειστ|κλεισμ)|(κλειστ|κλεισμ).*λωριδ|lane (is )?closed|closed lane|rijstrook|spur gesperrt|gesperrte spur|voie fermee|carril (cerrad|cortad)|corsia chius|zamkniety pas|pas zamkniety|banda inchis|uzdaryta juost|затворена лента|serit kapali|kapali serit|закрита смуга|смуга закрита/],
["closed",/κλειστ|κλεισμεν|road closed|closed|weg dicht|afgesloten|gesperrt|route (barree|fermee)|barree|cortad|cerrad|strada chiusa|chius|zamkni|inchis|uzdaryt|затворен|kapali|закрит|перекрит/],
["works",/\bεργα\b|road ?works?|wegwerk|werkzaamh|baustelle|bauarbeit|travaux|\bobras?\b|\blavori\b|roboty|santier|lucrari|\bdarbai|ремонт|yol calismasi|дорожни роботи|дорожні роботи/],
["pothole",/λακκουβ|λακουβ|λακκο|pothole|\bhole\b|gat in|\bkuil|schlagloch|nid de poule|\bbache|\bbuca|dziura|groapa|duobe?|дупк|cukur|\bяма|вибоин|вибоїн/],
["slippery",/γλιστρ|παγο(σ|ο)?\b|παγωμεν|slipper|\bicy?\b|black ice|\bglad\b|gladheid|\bglatt|glatteis|gliss|verglas|resbal|hielo|scivol|ghiaccio|slisk|\blod\b|alunec|polei|slidu|хлъзг|поледиц|kaygan|\bbuz|слизьк|слизк|ожелед/],
["object",/αντικειμεν|λαστιχ|(κατι|πραγμα|ξυλ|κουτι|παλετ).*δρομ|object|debris|\btyre|\btire\b|voorwerp|\bband(en)? op|gegenstand|\breifen|pneu|objeto|neumatico|oggetto|gomma|przedmiot|\bopona|obiect|anvelop|daikt|padang|предмет|гума на|cisim|lastik|колесо на/],
["jam",/κινησ|κινιση|μποτιλιαρ|\bουρα\b|κολλημεν|\bjam\b|traffic|\bqueue|\bfile\b|\bstau\b|bouchon|embouteill|atasco|\bcaravana|\bcoda\b|traffico|korek|ambuteiaj|coloana|kamst|spust|задръст|trafik|затор|пробк/],
["badroad",/χαλασμεν\S* δρομ|κακοσ δρομ|bad road|rough road|slecht wegdek|schlechte strasse|mauvaise route|mal estado|strada dissest|zla droga|drum prost|blogas keli|лош път|bozuk yol|погана дорога/],
["broken",/σταματημεν|σταματησ|ακινητ|χαλασ|βλαβη|αμαξι|αυτοκινητ|οχημα|φορτηγο.*(δεξ|αριστ|σταμ)|νταλικα.*(δεξ|αριστ|σταμ)|broken ?down|breakdown|stopped (car|truck|vehicle)|(\bcar\b|\btruck\b|\bvehicle\b)|stilstaand|\bpech|\bauto\b|voertuig|vrachtwagen.*(rechts|links)|panne|liegengeblieben|fahrzeug|voiture|vehicule|camion.*(droite|gauche|arret)|\bcoche|averiad|vehiculo|macchina|veicolo|samochod|pojazd|masin|vehicul|automobil|sugedus|\bкола\b|автомобил|\bарac|\baraba|\barac\b|машин|\bавто\b/],
["park_full",/(παρκινγκ|parking|parkeer\S*|parkplatz|aparcamiento|parcheggio|parcare|паркинг|otopark|парков\S*|aikstel\S*).*(γεματ|full|\bvol\b|\bvoll\b|complet|llen|complet|pien|pelny|plin|piln|пълен|dolu|повн)|(γεματ|full|\bvol\b|\bvoll\b|dolu|pelny|plin)\S* .*(παρκινγκ|parking|parkeer|parkplatz|otopark|parcare)/],
["park_free",/(ελευθερ|αδει|εχει).*(θεσ(η|εισ)|παρκινγκ)|(spaces?|parking|spots?) (free|available)|free (parking )?spaces?|plek vrij|plaats vrij|plaetze frei|platze frei|places? libres?|plazas? libres?|posti liberi|wolne miejsc|locuri libere|yra vietu|свободни места|bos yer|вільні місця|вильни мисця/]
];
const QW=/^(που|ποσο|ποτε|εχει κοντα|βρεσ|where|find|nearest|how|waar|zoek|hoe|wo\b|such|wie|ou\b|trouve|donde|busca|dove|trova|gdzie|znajdz|unde|gaseste|kur\b|rask|къде|намери|nerede|bul\b|де\b|знайди)/,GO=/^(παμε|πηγαινε|βαλε|οδηγησε|go to|navigate|take me|drive to|naar|ga naar|breng|fahr|nach|bring|vers\b|va a|emmene|llevame|vamos|vai a|andiamo|portami|jedz|prowadz|mergi|du ma|vaziuok|vesk|карай|закарай|git\b|gotur|идь|веди|поихали|ідь|їдь)/;
// Το \b της JavaScript δεν καταλαβαίνει ελληνικά και κυριλλικά: το κάνουμε κενό
const rx=re=>new RegExp(re.source.replace(/(^|[|(])\\b/g,"$1 ").replace(/\\b/g,"(?= )"));for(const v of V)v[1]=rx(v[1]);const R2=rx(R),L2=rx(L),QW2=rx(QW),GO2=rx(GO);
function rep(x){const s0=fold(x),s=" "+s0+" ";if(!s0||s0.split(" ").length>12||GO2.test(s0+" ")||QW2.test(s0+" "))return null;
  for(const[k,re]of V)if(re.test(s)){const side=R2.test(s)?1:L2.test(s)?-1:0;return{k,side}}
  const b=/(γεφυρ|bridge|\bbrug|brucke|bruecke|\bpont\b|puente|ponte|\bmost|\bpod\b|tiltas|мост|kopru|мист|міст)/.test(s)&&/(\d)[ .,](\d{1,2})|\b(\d)\b/.exec(String(x).replace(",","."));if(b){const h=b[3]?+b[3]:+(b[1]+"."+b[2]);if(h>=1.5&&h<=6)return{k:"bridge",h}}
  return null}
// Η φωνή του κινητού γράφει το όνομα όπως το ακούσει: «έι οδηγών», «hey Oregon», «ok Odigon»
const W=/(?:^|\s)(?:h?ey|hei|hej|he|ei|ok(?:ay)?|hello|hola|ε|ει|χει|εη|αι|ελα|εϊ|хеи|хей|еи|ей|гей|геи)\s+((?:o|ο|о)?\s?(?:dig|dyg|dig|deeg|digg|the gun|diga|didg|teeg|ντιγκ|ντιγ|δηγ|διγ|ντηγ|диг|діг)\S*|od[iey]g\S*|oregon|odeon|audigon|audi ?gon|odyssey|horizon|ορεγκον|οντιγκ\S*|οντιγ\S*|οδηγ\S*|οριζον\S*|одиг\S*|одіг\S*)(?:\s+(?:gon|gone|γκον|on|ον))?(?:\s+(.*))?$/;
// Πιάνει το όνομα κι όταν το κινητό το γράψει στραβά: «οδήγικον», «ο Δίγκον», «audi gone», «Odi gun»
const LAT={α:"a",β:"v",γ:"g",δ:"d",ε:"e",ζ:"z",η:"i",θ:"t",ι:"i",κ:"k",λ:"l",μ:"m",ν:"n",ξ:"x",ο:"o",π:"p",ρ:"r",σ:"s",ς:"s",τ:"t",υ:"i",φ:"f",χ:"h",ψ:"ps",ω:"o",а:"a",б:"b",в:"v",г:"g",ґ:"g",д:"d",е:"e",є:"e",ж:"z",з:"z",и:"i",і:"i",ї:"i",й:"i",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"ts",ч:"ts",ш:"s",щ:"s",ъ:"",ы:"i",ь:"",э:"e",ю:"u",я:"a"};
const lat=x=>x.replace(/ου/g,"u").replace(/ντ/g,"d").replace(/γκ|γγ/g,"g").replace(/ει|οι/g,"i").replace(/αι/g,"e").replace(/[α-ωςа-яґєії]/g,c=>c in LAT?LAT[c]:c).replace(/[^a-z]/g,"").replace(/ph/g,"f").replace(/ck|c|q|k/g,"g").replace(/th|t/g,"d").replace(/y|ee|ie|ei|ea/g,"i").replace(/au|ou|oo|aw|u/g,"o").replace(/m$/,"n").replace(/(.)\1+/g,"$1");
const NM=["odigon","odigon","odigigon","odigion","odigan","odigen","odiogon","odgon","adigon","edigon","digon","odigos","odigo","odigone"];
const lev=(a,b)=>{let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let d=r[0];r[0]=i;for(let k=1;k<=b.length;k++){const t=r[k];r[k]=Math.min(r[k]+1,r[k-1]+1,d+(a[i-1]===b[k-1]?0:1));d=t}}return r[b.length]};
const HI=/^(h?ey|h?ei|hej|he|hi|hay|hai|ok|okay|hello|hallo|hola|yo|ay|ai|a|e|ε|ει|χει|χαι|χε|εη|αι|ελα|για|γεια|ι|γκει|κει|και|κε|хеи|хей|хай|ей|еи|гей|геи|е|эй|agey|okey|οκ|οκει)$/;
function wake(x){const f=fold(x),m=W.exec(f);if(m)return{rest:(m[2]||"").trim()};
  const w=f.trim().split(/\s+/);let best=null;
  for(let i=0;i<Math.min(w.length,12);i++){const hi=HI.test(w[i]),wk=/^(και|κει|κε|a|e|ε|ι|ai|ay|αι|е|για|yo)$/.test(w[i]);if(!hi&&i)continue;const a=hi?i+1:i;
    for(let n=1;n<=3&&a+n<=w.length;n++){const y=lat(w.slice(a,a+n).join(""));if(y.length<4||y.length>10||!/d/.test(y)||!/[gz]|ion|ian/.test(y))continue;const d=Math.min(...NM.map(z=>lev(y,z)));
      if(hi&&wk?d<=1&&/^o.*n$/.test(y):hi?d<=(y.length>5?2:1)&&/^[oaehi]?d|^[a-z]{0,2}d/.test(y):y==="odigon"||y==="odigigon")if(!best||d<best.d)best={d,e:a+n}}}
  // «heyodigon» κολλητά
  if(!best){const y=lat(w[0]).replace(/^(hei|hi|he|ei|h)/,"");if(y!==lat(w[0])&&lev(y,"odigon")<=1)best={d:0,e:1}}
  return best?{rest:w.slice(best.e).join(" ")}:null}
window.Hey={fold,rep,wake};
})();
