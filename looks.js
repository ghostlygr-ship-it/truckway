/* Οι όψεις του χάρτη. Ο οδηγός διαλέγει μία και μένει, ό,τι καιρό κι αν κάνει. «Αυτόματα» = μέρα και νύχτα, όπως πάντα.
   dark: true/false = η όψη είναι πάντα σκούρα ή ανοιχτή. Λείπει = ακολουθεί τη μέρα και τη νύχτα.
   r: [περίγραμμα, γραμμή] της διαδρομής, bar: μπάρα στροφής, sky: ουρανός, jam: πορτοκαλί της κίνησης όταν μοιάζει με τη διαδρομή.
   Κόκκινα σήματα, απαγορεύσεις και SOS δεν τα αγγίζει καμία όψη */
(function(){
const STD={r:["#0b2f7a","#3b82ff"],jam:"#ff8a00"};
const L={
black:{dark:true,r:["#4a2c00","#ffc65c"],jam:"#ff5a1f",bar:"#1b130a",sky:["#000000","#000000","#07090b"],c:{land:"#050607",farm:"#080d09",res:"#0c0f12",ind:"#1a2026",indL:"#4c565f",shop:"#14100f",wood:"#0a1710",grass:"#0b1a11",sand:"#12110d",bank:"#1d5365",water:"#062531",build:"#1b2025",line:"#343c44",mw:"#8f6206",mwC:"#1c1303",pr:"#6b571f",prC:"#141006",se:"#565c63",seC:"#000000",mi:"#383d43",miC:"#000000",dirt:"#5c452a",rail:"#262d33",txt:"#eed9b0",halo:"#000000",road:"#c9b78f",water2:"#6d9aa8",asp:"#3f454b",asp2:"#383d43",dash:"#9a927e",fac:"#22282e"}},
sun:{dark:false,r:["#000a4d","#0040ff"],bar:"#000000",sky:["#dfe6ec","#eef2f5","#ffffff"],c:{land:"#ffffff",farm:"#f7fbf2",res:"#f7f7f7",ind:"#dcdfe3",indL:"#5a6067",shop:"#f8f1e6",wood:"#d3e9d2",grass:"#e4f2e0",sand:"#faf5e2",bank:"#00579c",water:"#a9d6f3",build:"#e8e8e8",line:"#7f868d",mw:"#ffae00",mwC:"#000000",pr:"#ffd45a",prC:"#000000",se:"#d9d9d9",seC:"#000000",mi:"#e6e6e6",miC:"#4d4d4d",dirt:"#6b4a1f",rail:"#777777",txt:"#000000",halo:"#ffffff",road:"#000000",water2:"#003f73",asp:"#5a6169",asp2:"#6b737b",dash:"#ffffff",fac:"#dedede"}},
paper:{dark:false,r:["#3b0c1d","#8b2a4b"],bar:"#5b3a1e",sky:["#d8c7a4","#e3d4b6","#f0e6cf"],c:{land:"#f1e6cf",farm:"#ebe3bd",res:"#efe2c9",ind:"#d9c9aa",indL:"#8f7a55",shop:"#f0dcc0",wood:"#c3cc9b",grass:"#d5dbae",sand:"#f3e8c4",bank:"#5f8f8c",water:"#a5c6c3",build:"#dfcfae",line:"#b8a47c",mw:"#d97f2b",mwC:"#7a4313",pr:"#ecb868",prC:"#9a6a2c",se:"#fffaf0",seC:"#9a8558",mi:"#fffaf0",miC:"#c4b189",dirt:"#8d6a42",rail:"#a3916d",txt:"#46331b",halo:"#fbf4e4",road:"#54401f",water2:"#2f6663",asp:"#80745f",asp2:"#958970",dash:"#fff8e8",fac:"#dccba8"}},
plan:{dark:true,r:["#5c4a00","#ffe14a"],bar:"#0b2746",sky:["#071f3d","#0a2a50","#0e3764"],c:{land:"#103d6e",farm:"#11406f",res:"#124274",ind:"#1b4c80",indL:"#8fc3f0",shop:"#164678",wood:"#114672",grass:"#114573",sand:"#164674",bank:"#8fc3f0",water:"#0a2c55",build:"#1a4d82",line:"#6ea6d8",mw:"#0c3158",mwC:"#ffffff",pr:"#0f3a68",prC:"#d5e9fb",se:"#0f3a68",seC:"#a9d2f5",mi:"#0f3a68",miC:"#7db2e2",dirt:"#8fb2d3",rail:"#6b97c0",txt:"#ffffff",halo:"#0a2c55",road:"#e3f1ff",water2:"#a9d2f5",asp:"#0c3158",asp2:"#0f3a68",dash:"#d5e9fb",edge:1,fac:"#1f558d"}},
dusk:{dark:true,r:["#5a3510","#ffe29a"],bar:"#7c2f49",sky:["#5b3560","#b8566a","#ef8a5a"],c:{land:"#3b2a4e",farm:"#403052",res:"#433055",ind:"#54405f",indL:"#a58aa8",shop:"#4d3150",wood:"#2f4150",grass:"#374656",sand:"#4d3b52",bank:"#d98066",water:"#54426f",build:"#5a3f68",line:"#826a8c",mw:"#e88439",mwC:"#33182c",pr:"#b0724f",prC:"#2d1a30",se:"#a98ba6",seC:"#24162f",mi:"#776080",miC:"#24162f",dirt:"#94694f",rail:"#6c5777",txt:"#ffe9d6",halo:"#2a1a38",road:"#ffd9b8",water2:"#e6b7c4",asp:"#6d5877",asp2:"#66516f",dash:"#f3d8d0",fac:"#614672"}},
season:{sky:null,s:[ // χειμώνας, άνοιξη, καλοκαίρι, φθινόπωρο. Μόνο τη μέρα· τη νύχτα τα γνωστά χρώματα της νύχτας
{land:"#eef3f7",farm:"#e6edf2",res:"#e9eef3",wood:"#b7cdcd",grass:"#d3e1e4",water:"#bddcef",bank:"#6ea6c8",sand:"#eef0ee",mw:"#f2b430",mwC:"#8a6412"},
{land:"#f3f7ec",farm:"#e3f3c4",res:"#f4f0f3",wood:"#a5e09c",grass:"#c2f0aa",water:"#93d8f0",bank:"#43a3cc",shop:"#fbe7ee"},
{land:"#f8f4e2",farm:"#f3e3a2",res:"#f3f0e8",wood:"#8fcf8a",grass:"#b9e29a",water:"#79cdf0",bank:"#2f96c9",sand:"#fbedbb"},
{land:"#f6efe2",farm:"#ead9b0",res:"#f1ece5",wood:"#dca766",grass:"#d9d79a",water:"#94c9dc",bank:"#4a93b0",sand:"#f3e4bf"}]}};
const ORDER=["auto","black","sun","paper","plan","dusk","season"];
// 0 επικεφαλίδα | 1 αυτόματα | έξι όψεις με τη σειρά | 8 μένει όπως το διάλεξες
const T={
el:"Χρώματα χάρτη|Αυτόματα, μέρα και νύχτα|Μαύρη άσφαλτος|Δυνατός ήλιος|Χάρτινος|Σχέδιο μηχανικού|Δειλινό|Εποχές|Μένει όπως το διάλεξες",
en:"Map colours|Automatic, day and night|Black asphalt|Bright sun|Paper|Blueprint|Dusk|Seasons|It stays the way you chose",
nl:"Kaartkleuren|Automatisch, dag en nacht|Zwart asfalt|Felle zon|Papier|Bouwtekening|Avondrood|Seizoenen|Het blijft zoals jij kiest",
de:"Kartenfarben|Automatisch, Tag und Nacht|Schwarzer Asphalt|Pralle Sonne|Papier|Bauplan|Abendrot|Jahreszeiten|Es bleibt, wie du es gewählt hast",
fr:"Couleurs de la carte|Automatique, jour et nuit|Asphalte noir|Plein soleil|Papier|Plan d’ingénieur|Crépuscule|Saisons|Elle reste comme tu l’as choisie",
es:"Colores del mapa|Automático, día y noche|Asfalto negro|Sol fuerte|Papel|Plano técnico|Atardecer|Estaciones|Se queda como lo elegiste",
it:"Colori della mappa|Automatico, giorno e notte|Asfalto nero|Sole forte|Carta|Disegno tecnico|Tramonto|Stagioni|Resta come l’hai scelta",
pl:"Kolory mapy|Automatycznie, dzień i noc|Czarny asfalt|Ostre słońce|Papier|Rysunek techniczny|Zmierzch|Pory roku|Zostaje tak, jak wybrałeś",
ro:"Culorile hărții|Automat, zi și noapte|Asfalt negru|Soare puternic|Hârtie|Desen tehnic|Amurg|Anotimpuri|Rămâne cum ai ales",
lt:"Žemėlapio spalvos|Automatiškai, diena ir naktis|Juodas asfaltas|Ryški saulė|Popierius|Brėžinys|Saulėlydis|Metų laikai|Lieka taip, kaip pasirinkai",
bg:"Цветове на картата|Автоматично, ден и нощ|Черен асфалт|Силно слънце|Хартия|Технически чертеж|Здрач|Сезони|Остава, както си избрал",
tr:"Harita renkleri|Otomatik, gündüz ve gece|Siyah asfalt|Parlak güneş|Kâğıt|Teknik çizim|Alacakaranlık|Mevsimler|Seçtiğin gibi kalır",
uk:"Кольори карти|Автоматично, день і ніч|Чорний асфальт|Яскраве сонце|Папір|Креслення|Сутінки|Пори року|Залишається так, як ти вибрав"};
const season=d=>Math.floor((d.getMonth()+1)%12/3);
/* Τα χρώματα που ισχύουν τώρα: base είναι τα γνωστά μας της μέρας ή της νύχτας, και η όψη βάζει τα δικά της από πάνω */
function pick(k,night,base,d){const l=L[k];if(!l)return{c:base,...STD};if(l.s)return{c:night?base:{...base,...l.s[season(d||new Date())]},...STD};return{c:{...base,...l.c},r:l.r,jam:l.jam||STD.jam,bar:l.bar,sky:l.sky}}
window.Looks={L,ORDER,T,STD,season,pick,ok:k=>ORDER.includes(k)?k:"auto",dark:k=>L[k]?L[k].dark:undefined,x:i=>(T[window.I&&I.cur]||T.en).split("|")[i]};
})();
