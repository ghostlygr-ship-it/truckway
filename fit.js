/* «Φίλε, εδώ δεν χωράς». Τι λέει το Odigon όταν ο δρόμος μπροστά δεν περνάει, και πότε ψάχνει άλλον.
   Σίγουρο: γραμμένο όριο ή απαγόρευση. Υποψία: ο δρόμος φαίνεται στενός ή αδιέξοδος· τότε λέει μόνο «πρόσεχε».
   Όπου ο χάρτης δεν γράφει τίποτα, δεν λέει τίποτα: δεν λέει ποτέ ότι ο δρόμος είναι σίγουρος. */
(function(){
const T={ // δεν χωράς | δεν μπαίνεις | ψάχνω | βρήκα | δεν υπάρχει | υποψία | αδιέξοδο
el:"Φίλε, άσ' το, εδώ δεν χωράς|Φίλε, άκυρο, εδώ δεν επιτρέπεται να μπεις|Πάμε να βρούμε άλλο δρόμο|Βρήκα άλλο δρόμο|Άλλο δρόμο δεν βρήκα. Σταμάτα κάπου με ασφάλεια πριν φτάσεις εκεί|Πρόσεχε, ίσως δεν χωράς|Πρόσεχε, στο τέλος ο δρόμος είναι αδιέξοδο. Δες πρώτα αν έχει χώρο να γυρίσεις",
en:"Leave it, my friend, you won't fit here|Leave it, my friend, you are not allowed in here|Let's find another road|Found another road|I found no other road. Stop somewhere safe before you get there|Careful, you may not fit|Careful, the road at the end is a dead end. Check first if there is room to turn",
nl:"Laat maar, vriend, hier pas je niet|Laat maar, vriend, hier mag je niet in|We zoeken een andere weg|Andere weg gevonden|Ik vond geen andere weg. Stop ergens veilig voordat je er bent|Pas op, misschien pas je hier niet|Pas op, de weg loopt aan het eind dood. Kijk eerst of je er kunt keren",
de:"Lass es, mein Freund, hier passt du nicht durch|Lass es, mein Freund, hier darfst du nicht rein|Wir suchen einen anderen Weg|Anderen Weg gefunden|Ich habe keinen anderen Weg gefunden. Halte vorher an einer sicheren Stelle|Vorsicht, vielleicht passt du nicht durch|Vorsicht, die Straße am Ende ist eine Sackgasse. Prüfe zuerst, ob du wenden kannst",
fr:"Laisse tomber, l'ami, tu ne passes pas ici|Laisse tomber, l'ami, tu n'as pas le droit d'entrer ici|On cherche une autre route|Autre route trouvée|Je n'ai pas trouvé d'autre route. Arrête-toi avant, dans un endroit sûr|Attention, tu ne passes peut-être pas|Attention, la route finit en impasse. Vérifie d'abord s'il y a la place de tourner",
es:"Déjalo, amigo, por aquí no cabes|Déjalo, amigo, aquí no puedes entrar|Vamos a buscar otro camino|He encontrado otro camino|No he encontrado otro camino. Para antes en un lugar seguro|Cuidado, quizá no cabes|Cuidado, la calle del final no tiene salida. Mira primero si hay sitio para dar la vuelta",
it:"Lascia stare, amico, qui non ci passi|Lascia stare, amico, qui non puoi entrare|Cerchiamo un'altra strada|Ho trovato un'altra strada|Non ho trovato un'altra strada. Fermati prima in un posto sicuro|Attento, forse non ci passi|Attento, la strada alla fine è senza uscita. Controlla prima se c'è spazio per girare",
pl:"Daj spokój, przyjacielu, tu się nie zmieścisz|Daj spokój, przyjacielu, tu nie wolno wjechać|Szukamy innej drogi|Znalazłem inną drogę|Nie znalazłem innej drogi. Zatrzymaj się wcześniej w bezpiecznym miejscu|Uwaga, możesz się nie zmieścić|Uwaga, droga na końcu jest ślepa. Sprawdź najpierw, czy jest miejsce do zawrócenia",
ro:"Las-o, prietene, aici nu încapi|Las-o, prietene, aici nu ai voie să intri|Căutăm alt drum|Am găsit alt drum|Nu am găsit alt drum. Oprește înainte într-un loc sigur|Atenție, poate nu încapi|Atenție, drumul de la capăt este înfundat. Verifică întâi dacă ai loc să întorci",
lt:"Palik, drauge, čia netilpsi|Palik, drauge, čia įvažiuoti draudžiama|Ieškome kito kelio|Radau kitą kelią|Kito kelio neradau. Sustok anksčiau saugioje vietoje|Atsargiai, gali netilpti|Atsargiai, kelio gale akligatvis. Pirma pažiūrėk, ar yra vietos apsisukti",
bg:"Остави, приятелю, тук не минаваш|Остави, приятелю, тук не е разрешено да влизаш|Да намерим друг път|Намерих друг път|Не намерих друг път. Спри преди това на безопасно място|Внимавай, може да не минеш|Внимавай, пътят накрая е задънен. Провери първо дали има място за обръщане",
tr:"Bırak dostum, buraya sığmazsın|Bırak dostum, buraya girmen yasak|Başka yol bulalım|Başka yol buldum|Başka yol bulamadım. Oraya varmadan güvenli bir yerde dur|Dikkat, sığmayabilirsin|Dikkat, yolun sonu çıkmaz. Önce dönecek yer var mı bak",
uk:"Облиш, друже, тут ти не проїдеш|Облиш, друже, сюди в'їжджати заборонено|Шукаємо іншу дорогу|Знайшов іншу дорогу|Іншої дороги не знайшов. Зупинись раніше в безпечному місці|Обережно, можеш не проїхати|Обережно, дорога в кінці тупикова. Спершу подивись, чи є де розвернутися"};
const x=i=>(T[window.I.cur]||T.en).split("|")[i],sure=l=>l.k!=="nar",lead=l=>x(!sure(l)?5:/^(h|b|w|l|ax)$/.test(l.k)?0:1);
/* L: εμπόδια πάνω στη διαδρομή, S: τι έχω ήδη πει και δοκιμάσει για κάθε δρόμο. Μία πρόταση κάθε φορά.
   far: πάνω από ένα χιλιόμετρο, αλλάζει δρόμο χωρίς να μιλήσει. try: το λέει και ψάχνει. none: έψαξε και δεν υπάρχει άλλος */
const TRIES=4;
function next(L,along,S){for(const o of L.slice().sort((a,b)=>a.at-b.at)){const d=o.at-along;if(d<50||S.busy)continue;const s=S[o.i];
    if(!s){if((S.n||0)<TRIES)return{act:d>1000?"far":"try",o,d};if(d<=1000)return{act:sure(o.l)?"none":"warn",o,d};continue}
    if(d<=1000&&!s.said)return{act:sure(o.l)?"none":"warn",o,d};if(d<=300&&s.said>600)return{act:sure(o.l)?"none":"warn",o,d}}
  return null}
// Αδιέξοδο στο τέλος της διαδρομής, χωρίς πλατεία για να γυρίσει νταλίκα. E: απάντηση του χάρτη
const deadQ=p=>{const a=p[1].toFixed(5)+","+p[0].toFixed(5);return`[out:json][timeout:15];node["noexit"="yes"](around:350,${a})->.n;way(bn.n)["highway"]["highway"!~"^(footway|cycleway|path|pedestrian|steps|track)$"];out tags geom 40;node["highway"~"^turning_(circle|loop)$"](around:350,${a});out 20;.n out 40;`};
function dead(E,p,off){const W=E.filter(e=>e.type==="way"&&e.geometry&&e.geometry.length>1).map(e=>e.geometry.map(q=>[q.lon,q.lat])),end=E.filter(e=>e.type==="node"&&(e.tags||{}).noexit==="yes").map(e=>[e.lon,e.lat]),D=window.Nav.dist,
    big=E.filter(e=>e.type==="node"&&/^turning/.test((e.tags||{}).highway||"")&&window.Poi.no(e.tags.diameter)>=25).map(e=>[e.lon,e.lat]);
  return W.some(g=>off(g,p)<15&&[g[0],g[g.length-1]].some(a=>end.some(b=>D(a,b)<3))&&!g.some(a=>big.some(b=>D(a,b)<5)))}
window.Fit={x,lead,sure,next,deadQ,dead,T};
})();
