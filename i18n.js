// Μεταφράσεις. Κάθε σειρά έχει τις λέξεις με τη σειρά του KEYS.
(function(){
const KEYS=`ask|ph|find|recent|hold|none|searching
map|stops|report|hours|lang|vehicle
go|trial|cancel|end|arr|left|dist|undo|del
calc|arrv|noroute|far|rerr|net|busy
gps|nomap|oldwv|off|arrived|stoparr|stopadd|thento
ind|nofit|warn|near|von|voff|nov|nosp
needs|now|inh|nothing|pick|free
park|shower|wc|food|fuel|hotel
spaces|paid|gratis|guard|trucks|bypark|rest
mh|mw|ml|mb|ban|banb|adrx|dest|nopass
see|sign|only|added|marked|take
bridge|accident|jam|lane|police|slippery|narrow|closed|park_free|park_full|theft
drive|truck|rigid|bus|car
height|weight|length|width|adr|toll|care|save|yours|check|priv
work|since|start|finish|month|nolog|tot
drv|brk|brknow|brksoon|tacho
shall|okgo|okay|next
m|km|h|min
pothole|badroad|works|broken
share|still|gone|all|wait|nesw|brkpark
fix|call|gonear|allp|freep|paidp|maybefree|nofee
bant|banhit|some|roads|night|adrday|rsum
tun|code|tunav|lez|wind|snow|ice|chains|cheap|askv|veh
tl|red|green
offm|dlr|dlok|ctry|myr|dl|more|offr|offnew|backr|offi|dlfail
lr1|lrn|ll1|lln|lmid|unsure|gate
plaza|cash|card|either|auto|lane1|lanen|aprx|price|bytag|tunl
sendp|addp|other|iam|headto|noapp|othera
sendpt|come|fitsv|fitsq|openin|onmap
fits|noturn|tleft|tright
adblue|drvsay|hassh|nosh|yes|no|arrb|newv
hidpol|object|notruck|wash
mobcam|fav3|fav3h`;
const L={
el:["Ελληνικά","el-GR",`Πού πας;|Εταιρεία, δρόμος ή ταχ. κώδικας|Ψάξε|Τελευταίοι προορισμοί|Μπορείς και να κρατήσεις πατημένο ένα σημείο στον χάρτη.|Δεν βρέθηκε. Γράψε δρόμο και πόλη, ή ταχυδρομικό κώδικα.|Ψάχνω…
Χάρτης|Στάσεις|Αναφορά|Ώρες|Γλώσσα|Το όχημά σου
Πάμε|Πρόβα|Άκυρο|Τέλος|άφιξη|ακόμα|απόσταση|Αναίρεση|Σβήσε το
Βρίσκω διαδρομή…|Άφιξη {t}, χωρίς διαλείμματα. Για {v}.|Δεν βρήκα δρόμο που να χωράει το όχημά σου μέχρι εκεί.|Είναι πολύ μακριά για μία διαδρομή. Βάλε έναν ενδιάμεσο σταθμό.|Δεν δούλεψε. Δοκίμασε ξανά.|Δεν υπάρχει ίντερνετ. Δοκίμασε ξανά.|Η υπηρεσία έχει πολύ κόσμο. Δοκίμασε σε λίγο.
Περιμένω GPS. Έλεγξε αν είναι ανοιχτό.|Ο χάρτης χρειάζεται ίντερνετ. Μόλις βρει σύνδεση, θα φορτώσει.|Ο χάρτης δεν ανοίγει. Κάνε ενημέρωση το Android System WebView από το Play Store.|Βγήκες από τη διαδρομή. Βρίσκω άλλη.|Έφτασες.|Έφτασες στη στάση σου. Μετά συνεχίζεις για {d}.|Στάση: {n}. Μετά συνεχίζεις για {d}.|{n}, μετά {d}
{c} στα {d}|Δεν χωράς|Προσοχή|Κοντά σου|Η φωνή άνοιξε.|Η φωνή έκλεισε.|Λείπει η ελληνική φωνή από το κινητό. Οι οδηγίες φαίνονται στην οθόνη.|Το κινητό δεν έχει αναγνώριση φωνής. Χρειάζεται η εφαρμογή Google.
Τι χρειάζεσαι;|Τώρα|Σε {h} ώρες|Δεν βρήκα τίποτα εδώ.|Πάτα ένα για να πας.|Δεν ξέρω αν έχει ελεύθερη θέση.
Πάρκινγκ|Ντους|Τουαλέτα|Φαγητό|Καύσιμα|Ξενοδοχείο
{n} θέσεις|με πληρωμή|δωρεάν|φυλάσσεται|για φορτηγά|έχει δίπλα πάρκινγκ για εσένα|Χώρος στάθμευσης
ύψος μέχρι {v} μ|βάρος μέχρι {v} τόνους|μήκος μέχρι {v} μ|πλάτος μέχρι {v} μ|απαγορεύονται φορτηγά|απαγορεύονται λεωφορεία|απαγορεύονται επικίνδυνα φορτία|φορτηγά μόνο για παράδοση|Δεν περνάς
Τι βλέπεις;|Τι ύψος γράφει η πινακίδα;|Μπαίνει στο σημείο που είσαι τώρα. Σε αυτή την έκδοση φαίνεται μόνο στο δικό σου κινητό.|Μπήκε: {x}|Το σημείωσες {t}.|Πήγαινέ με εκεί
Χαμηλή γέφυρα|Ατύχημα|Κίνηση|Κλειστή λωρίδα|Αστυνομία|Γλιστράει|Δεν χωράει νταλίκα εδώ|Κλειστός δρόμος|Έχει θέσεις|Πάρκινγκ γεμάτο|Κλοπές εδώ
Τι οδηγάς;|Νταλίκα|Φορτηγό|Λεωφορείο|Βαν ή ΙΧ
Ύψος (μ)|Βάρος (τόνοι)|Μήκος (μ)|Πλάτος (μ)|Κουβαλάω επικίνδυνα (ADR)|Απόφυγε τα διόδια|Ο χάρτης δεν ξέρει όλες τις γέφυρες και τις απαγορεύσεις. Η πινακίδα στον δρόμο μετράει πάντα περισσότερο. Μην πατάς την οθόνη όταν οδηγείς.|Αποθήκευση|Το όχημά σου|Έλεγξε: {x}|Η θέση και ο προορισμός σου στέλνονται στις υπηρεσίες χάρτη και διαδρομής: {s}.
Ξεκίνα βάρδια|Βάρδια από {t}|Ξεκίνησα|Τελείωσα|Αυτός ο μήνας|Καμία βάρδια ακόμα.|Σύνολο
Οδήγηση {t}|Διάλειμμα σε {t}|Κάνε διάλειμμα 45 λεπτά|Σε μισή ώρα πρέπει να κάνεις διάλειμμα.|Μετράει μόνο όσο τρέχει η εφαρμογή. Ο ταχογράφος είναι το σωστό.
Να σε πάω εκεί;|Πάμε.|Εντάξει.|Επόμενο στα {d}, {n}
μ|χλμ|ώ|λ
Λακκούβα|Χαλασμένος δρόμος|Έργα|Σταματημένο όχημα
Να με βλέπουν οι άλλοι οδηγοί στον χάρτη όταν οδηγώ, και να τους βλέπω κι εγώ|Ακόμα εκεί|Έφυγε|Μπαίνει στο σημείο που είσαι τώρα και το βλέπουν όλοι οι οδηγοί.|Αναμονή (σύνορα, φέρι)|Β,Α,Ν,Δ|Σε μισή ώρα πρέπει να κάνεις διάλειμμα. {x}.
Βλάβη|Πάρε τηλέφωνο|Πήγαινέ με στο πιο κοντινό|Όλα|Δωρεάν|Με πληρωμή|συνήθως δωρεάν|άγνωστο αν πληρώνεις
{c}: απαγόρευση φορτηγών {w}|Σε πιάνει στον δρόμο|σε μερικά κρατίδια|σε ορισμένους δρόμους|νυχτερινή|για ADR|Άλλες τοπικές ή έκτακτες απαγορεύσεις μπορεί να λείπουν.
τούνελ κατηγορίας {v}, κλειστό για το φορτίο σου|Κωδικός τούνελ στα χαρτιά ADR|Αποφεύγει τούνελ που απαγορεύουν το φορτίο σου|Περνάει από ζώνη χαμηλών ρύπων: {n}. Έλεγξε αν μπαίνεις.|Δυνατός αέρας, ως {v} χλμ/ώ|Χιόνι|Κίνδυνος για πάγο|Έλεγξε χειμερινά λάστιχα και αλυσίδες.|ντίζελ {v} €|Ρώτα|Όχημα
Φανάρι|Κόκκινο|Πράσινο
Χωρίς ίντερνετ|Κατέβασέ τη για χωρίς ίντερνετ|Κατέβηκε. Δουλεύει και χωρίς ίντερνετ.|Χώρες|Οι διαδρομές μου|Κατέβασμα|Κι άλλη λεπτομέρεια|Χωρίς ίντερνετ. Χρησιμοποιώ την αποθηκευμένη διαδρομή|Χωρίς ίντερνετ δεν βγαίνει νέα διαδρομή. Κατέβασέ την πριν ξεκινήσεις.|Χωρίς ίντερνετ. Γύρνα στη διαδρομή, {d}|Χάρτης, πάρκινγκ και ντους όλης της χώρας. Τη διαδρομή κατέβασέ την χωριστά, πριν ξεκινήσεις.|Σταμάτησε. Πάτα ξανά και συνεχίζει.
Πάρε τη δεξιά λωρίδα|Πάρε τις {n} δεξιές λωρίδες|Πάρε την αριστερή λωρίδα|Πάρε τις {n} αριστερές λωρίδες|Μείνε στη μέση|δεν είναι σίγουρο αν έχει|Είσοδος φορτηγών
Διόδια|Μετρητά|Κάρτα|Μετρητά ή κάρτα|Χρεώνεται μόνο του από τη συσκευή διοδίων|λωρίδα {l} από δεξιά|λωρίδες {l} από δεξιά|περίπου|τιμή {y}|με συσκευή {p}|Τούνελ
Στείλε πού είμαι|Πρόσθεσε άτομο από τις επαφές|Σε κάποιον άλλον|Είμαι εδώ: {l}|Πάω: {n}. Φτάνω γύρω στις {t}, χωρίς διαλείμματα.|Αυτή η εφαρμογή δεν υπάρχει στο κινητό σου.|Άλλη εφαρμογή
Στείλε το σημείο|Έλα ακριβώς εδώ: {n}|Το φορτηγό χωράει: {v}|Πέρασε όχημα {v}. Το δικό σου είναι μεγαλύτερο.|Διαδρομή στο Odigon: {l}|Στον χάρτη: {l}
Χωράει φορτηγό|Δεν στρίβει φορτηγό|Αριστερά|Δεξιά
AdBlue|οδηγοί λένε ότι έχει|Έχει ντους εδώ|Δεν έχει ντους εδώ|Έχει|Δεν έχει|Άφιξη {t}, μαζί με διαλείμματα {b}. Για {v}.|Βγήκε νέα έκδοση. Κατέβασέ τη
Κρυφή αστυνομία|Αντικείμενο στον δρόμο|Απαγορεύονται φορτηγά|Πλυντήριο φορτηγών
Κινητή κάμερα|Τα τρία κουμπιά μου|Διάλεξε ως τρία. Για αλλαγή, κράτα πατημένο ένα από αυτά πάνω στον χάρτη.`,
{yes:/^(ναι|νε|οκ|ενταξει|παμε|πρωτ|το πρωτ|βεβαια|αμε|σωστα|πηγαινε με( εκει)?$)/,no:/^(οχι|ασε|ακυρο|τιποτα|μπα)/,two:/δευτερ/,three:/τριτ/,hr:/σε (\d+(?: \d)?|[α-ω]+) ωρ/,n:{ενα:1,μια:1,μιαμιση:1.5,δυο:2,δυομιση:2.5,τρεισ:3,τεσσερισ:4},c:{fix:/βλαβ|συνεργει|λαστιχ|χαλασ|μηχανικ|βουλκανιζ/,hotel:/ξενοδοχ|μοτελ/,shower:/ντουσ|ντουζ|μπανιο|πλυθ|λουστ/,wc:/τουαλετ|κατουρ|αναγκη|wc/,food:/εστιατορ|φαγητ|φαω|φαμε|φαει|ταβερν|πειναω|εστιασ/,fuel:/βενζιν|πετρελαι|καυσιμ|ντιζελ|adblue/,park:/παρκ|κοιμηθ|υπνο|διανυκτερ|σταματησ|διαλειμμα|ξεκουρ/},go:/^(?:θελω να (?:παω|παμε)|πηγαινε(?: με| μασ)?|παμε|παω|να παω|οδηγησε(?: με)?|πασ με)\s+(?:(?:στο|στη|στην|στον|στα|στισ|στουσ|προσ|για|σε)\s+)*(.+)$/,all:/μπροστα|κοντα|τι εχει|τι υπαρχει|στασεισ/}],
en:["English","en-GB",`Where to?|Company, street or postcode|Search|Recent destinations|You can also press and hold a point on the map.|Nothing found. Type a street and town, or a postcode.|Searching…
Map|Stops|Report|Hours|Language|Your vehicle
Go|Test run|Cancel|End|arrival|to go|distance|Undo|Delete
Finding a route…|Arrival {t}, not counting breaks. For {v}.|No route found that fits your vehicle.|Too far for one route. Add a stop in between.|That didn't work. Try again.|No internet. Try again.|The service is busy. Try again in a moment.
Waiting for GPS. Check that it is on.|The map needs internet. It will load once you are connected.|The map can't open. Update Android System WebView in the Play Store.|You left the route. Finding another.|You have arrived.|You have reached your stop. Next: {d}.|Stop: {n}. Then on to {d}.|{n}, then {d}
{c} in {d}|You won't fit|Warning|Near you|Voice on.|Voice off.|Your phone has no English voice. Directions show on screen.|Your phone has no speech recognition. It needs the Google app.
What do you need?|Now|In {h} h|Nothing found here.|Tap one to go there.|I can't tell if a space is free.
Parking|Shower|Toilet|Food|Fuel|Hotel
{n} spaces|paid|free|guarded|for trucks|parking for you next to it|Rest area
max height {v} m|max weight {v} t|max length {v} m|max width {v} m|no trucks|no buses|no dangerous goods|trucks for delivery only|You can't pass
What do you see?|What height is on the sign?|It is placed where you are now. In this version only you can see it.|Added: {x}|You marked it {t}.|Take me there
Low bridge|Accident|Traffic jam|Lane closed|Police|Slippery road|Too narrow to turn|Road closed|Spaces free|Parking full|Theft here
What do you drive?|Truck and trailer|Rigid truck|Bus|Van or car
Height (m)|Weight (t)|Length (m)|Width (m)|I carry dangerous goods (ADR)|Avoid tolls|The map doesn't know every bridge or restriction. The road sign always comes first. Don't touch the screen while driving.|Save|Your vehicle|Check: {x}|Your position and destination are sent to the map and route services: {s}.
Start shift|Shift since {t}|Start work|Finish work|This month|No shifts yet.|Total
Driving {t}|Break in {t}|Take a 45 minute break|You need a break in half an hour.|Counts only while the app is running. Your tachograph is what counts.
Shall I take you there?|Let's go.|OK.|Next in {d}, {n}
m|km|h|min
Pothole|Bad road|Roadworks|Broken-down vehicle
Other drivers can see me on the map while I drive, and I can see them|Still there|Gone|It is placed where you are now and all drivers see it.|Long wait (border, ferry)|N,E,S,W|You need a break in half an hour. {x}.
Breakdown|Call|Take me to the nearest|All|Free|Paid|usually free|fee unknown
{c}: truck ban {w}|It catches you on the way|in some states|on certain roads|night ban|for ADR|Other local or temporary bans may be missing.
category {v} tunnel, closed to your load|Tunnel code on your ADR papers|Avoids tunnels closed to your load|Passes a low-emission zone: {n}. Check if you may enter.|Strong wind, up to {v} km/h|Snow|Risk of ice|Check winter tyres and chains.|diesel €{v}|Ask|Vehicle
Traffic light|Red|Green
Offline|Download for offline|Downloaded. Works without internet.|Countries|My routes|Download|More detail|No internet. Using the saved route|A new route needs internet. Download it before you leave.|No internet. Return to the route, {d}|Map, parking and showers for the whole country. Download your route separately, before you leave.|Stopped. Press again to continue.
Use the right lane|Use the {n} right lanes|Use the left lane|Use the {n} left lanes|Stay in the middle|not sure it has one|Truck entrance
Toll|Cash|Card|Cash or card|Charged automatically by your toll box|lane {l} from the right|lanes {l} from the right|about|{y} price|with tag {p}|Tunnel
Send where I am|Add a person from contacts|To someone else|I am here: {l}|Going to: {n}. Arriving around {t}, not counting breaks.|That app is not on your phone.|Other app
Send this point|Come exactly here: {n}|The truck fits: {v}|A vehicle of {v} got through. Yours is bigger.|Route in Odigon: {l}|On the map: {l}
Truck fits|Truck can't turn|Left|Right
AdBlue|drivers say it has one|Shower here|No shower here|Yes|No|Arrival {t}, including breaks {b}. For {v}.|New version. Download it
Hidden police|Object on the road|No trucks|Truck wash
Mobile camera|My three buttons|Pick up to three. To change them, hold one of them on the map.`,
{yes:/^(yes|yeah|yep|ok|sure|first|the first|go|take me)/,no:/^(no|cancel|stop|never)/,two:/second/,three:/third/,hr:/in (\d+|an|one|two|three|four) hour/,n:{an:1,one:1,two:2,three:3,four:4},c:{fix:/breakdown|repair|mechanic|garage|tyre|tire/,hotel:/hotel|motel/,shower:/shower|wash/,wc:/toilet|restroom|bathroom|loo\b|pee/,food:/restaurant|food|eat|hungry|dinner|lunch|breakfast/,fuel:/fuel|petrol|diesel|gas|adblue/,park:/park|sleep|overnight|rest|break/},go:/^(?:i want to go|take me|navigate|drive|go|let's go|directions)\s+(?:to\s+)?(.+)$/,all:/ahead|near|what is there|what's there|stops/}],
nl:["Nederlands","nl-NL",`Waar ga je heen?|Bedrijf, straat of postcode|Zoek|Laatste bestemmingen|Je kunt ook een punt op de kaart ingedrukt houden.|Niets gevonden. Typ straat en plaats, of een postcode.|Zoeken…
Kaart|Stops|Melden|Uren|Taal|Jouw voertuig
Start|Proefrit|Annuleer|Stop|aankomst|nog|afstand|Herstel|Verwijder
Route zoeken…|Aankomst {t}, zonder pauzes. Voor {v}.|Geen route gevonden waar jouw voertuig past.|Te ver voor één route. Voeg een tussenstop toe.|Dat lukte niet. Probeer opnieuw.|Geen internet. Probeer opnieuw.|De dienst is druk. Probeer het zo weer.
Wachten op gps. Kijk of die aan staat.|De kaart heeft internet nodig en laadt zodra er verbinding is.|De kaart opent niet. Werk Android System WebView bij in de Play Store.|Je bent van de route af. Ik zoek een andere.|Je bent er.|Je bent bij je stop. Daarna verder naar {d}.|Stop: {n}. Daarna verder naar {d}.|{n}, daarna {d}
{c} over {d}|Je past er niet|Let op|Dichtbij|Stem aan.|Stem uit.|Er is geen Nederlandse stem op je telefoon. De route staat op het scherm.|Je telefoon heeft geen spraakherkenning. De Google-app is nodig.
Wat heb je nodig?|Nu|Over {h} uur|Hier niets gevonden.|Tik op een plek om erheen te gaan.|Ik weet niet of er plek vrij is.
Parkeren|Douche|Toilet|Eten|Tanken|Hotel
{n} plekken|betaald|gratis|bewaakt|voor vrachtwagens|parkeerplek voor jou ernaast|Verzorgingsplaats
hoogte max {v} m|gewicht max {v} t|lengte max {v} m|breedte max {v} m|verboden voor vrachtwagens|verboden voor bussen|verboden voor gevaarlijke stoffen|vrachtwagens alleen voor levering|Je kunt er niet door
Wat zie je?|Welke hoogte staat op het bord?|Komt op de plek waar je nu bent. In deze versie zie alleen jij het.|Toegevoegd: {x}|Gemeld op {t}.|Breng me erheen
Lage brug|Ongeluk|File|Rijstrook dicht|Politie|Glad|Te smal om te draaien|Weg dicht|Plek vrij|Parkeerplaats vol|Diefstal hier
Wat rijd je?|Trekker-oplegger|Bakwagen|Bus|Bestelbus of auto
Hoogte (m)|Gewicht (t)|Lengte (m)|Breedte (m)|Ik vervoer gevaarlijke stoffen (ADR)|Vermijd tol|De kaart kent niet elke brug of elk verbod. Het verkeersbord gaat altijd voor. Raak het scherm niet aan tijdens het rijden.|Opslaan|Jouw voertuig|Controleer: {x}|Je positie en bestemming gaan naar de kaart- en routediensten: {s}.
Start dienst|Dienst sinds {t}|Begin werk|Einde werk|Deze maand|Nog geen diensten.|Totaal
Rijtijd {t}|Pauze over {t}|Neem 45 minuten pauze|Over een half uur moet je pauze nemen.|Telt alleen als de app open is. Je tachograaf is leidend.
Zal ik je erheen brengen?|We gaan.|Oké.|Volgende over {d}, {n}
m|km|u|min
Gat in de weg|Slecht wegdek|Wegwerkzaamheden|Stilstaand voertuig
Andere chauffeurs zien mij op de kaart als ik rijd, en ik zie hen|Nog steeds|Weg|Komt op de plek waar je nu bent en alle chauffeurs zien het.|Lang wachten (grens, veer)|N,O,Z,W|Over een half uur moet je pauze nemen. {x}.
Pech|Bel|Breng me naar de dichtstbijzijnde|Alles|Gratis|Betaald|meestal gratis|onbekend of het kost
{c}: rijverbod vrachtwagens {w}|Je rijdt erin|in sommige deelstaten|op bepaalde wegen|nachtverbod|voor ADR|Andere lokale of tijdelijke verboden kunnen ontbreken.
tunnel categorie {v}, dicht voor jouw lading|Tunnelcode op je ADR-papieren|Vermijdt tunnels die dicht zijn voor jouw lading|Gaat door een milieuzone: {n}. Controleer of je erin mag.|Harde wind, tot {v} km/u|Sneeuw|Kans op ijs|Controleer winterbanden en kettingen.|diesel € {v}|Vraag|Voertuig
Verkeerslicht|Rood|Groen
Offline|Downloaden voor offline|Gedownload. Werkt zonder internet.|Landen|Mijn routes|Downloaden|Meer detail|Geen internet. Opgeslagen route wordt gebruikt|Een nieuwe route heeft internet nodig. Download hem voor vertrek.|Geen internet. Ga terug naar de route, {d}|Kaart, parkings en douches van het hele land. Download je route apart, voor vertrek.|Gestopt. Druk nog eens om verder te gaan.
Neem de rechterrijstrook|Neem de {n} rechterrijstroken|Neem de linkerrijstrook|Neem de {n} linkerrijstroken|Blijf in het midden|niet zeker of het er is|Vrachtwageningang
Tol|Contant|Kaart|Contant of kaart|Gaat automatisch via het tolkastje|rijstrook {l} van rechts|rijstroken {l} van rechts|ongeveer|prijs {y}|met tolkastje {p}|Tunnel
Stuur waar ik ben|Persoon uit contacten toevoegen|Naar iemand anders|Ik ben hier: {l}|Onderweg naar: {n}. Aankomst rond {t}, zonder pauzes.|Die app staat niet op je telefoon.|Andere app
Stuur dit punt|Kom precies hier: {n}|De vrachtwagen past: {v}|Een voertuig van {v} paste. Dat van jou is groter.|Route in Odigon: {l}|Op de kaart: {l}
Vrachtwagen past|Vrachtwagen kan niet draaien|Links|Rechts
AdBlue|volgens chauffeurs is er een|Hier is een douche|Hier is geen douche|Ja|Nee|Aankomst {t}, met pauzes {b}. Voor {v}.|Nieuwe versie. Download hem
Verdekte politie|Voorwerp op de weg|Verboden voor vrachtwagens|Truckwash
Mobiele flitser|Mijn drie knoppen|Kies er maximaal drie. Wijzigen: houd er een op de kaart ingedrukt.`,
{yes:/^(ja|oke|ok|prima|goed|eerste|de eerste|graag|doe maar)/,no:/^(nee|stop|laat|annuleer)/,two:/tweede/,three:/derde/,hr:/over (\d+|een|twee|drie|vier) uur/,n:{een:1,twee:2,drie:3,vier:4},c:{fix:/pech|garage|monteur|band(en)?\b|kapot/,hotel:/hotel|motel/,shower:/douch|wassen/,wc:/toilet|wc|plassen/,food:/restaurant|eten|eet|honger/,fuel:/tank|diesel|benzine|brandstof|adblue/,park:/parke|slapen|slaap|overnacht|pauze|rust/},go:/^(?:ik wil|breng me|navigeer|rij|ga|we gaan)\s+(?:(?:naar|me)\s+)*(.+)$/,all:/voor me|dichtbij|buurt|wat is er|stops/}],
de:["Deutsch","de-DE",`Wohin?|Firma, Straße oder PLZ|Suchen|Letzte Ziele|Du kannst auch einen Punkt auf der Karte gedrückt halten.|Nichts gefunden. Gib Straße und Ort oder eine PLZ ein.|Suche…
Karte|Stopps|Melden|Stunden|Sprache|Dein Fahrzeug
Los|Probefahrt|Abbrechen|Ende|Ankunft|noch|Strecke|Rückgängig|Löschen
Route wird gesucht…|Ankunft {t}, ohne Pausen. Für {v}.|Keine Route gefunden, auf der dein Fahrzeug passt.|Zu weit für eine Route. Setze einen Zwischenstopp.|Das hat nicht geklappt. Versuch es noch einmal.|Kein Internet. Versuch es noch einmal.|Der Dienst ist überlastet. Versuch es gleich noch einmal.
Warte auf GPS. Prüfe, ob es an ist.|Die Karte braucht Internet und lädt, sobald du verbunden bist.|Die Karte öffnet nicht. Aktualisiere Android System WebView im Play Store.|Du bist von der Route abgekommen. Ich suche eine neue.|Du bist da.|Du bist an deinem Stopp. Danach weiter nach {d}.|Stopp: {n}. Danach weiter nach {d}.|{n}, dann {d}
{c} in {d}|Du passt nicht durch|Achtung|In deiner Nähe|Stimme an.|Stimme aus.|Auf deinem Handy fehlt die deutsche Stimme. Die Anweisungen stehen auf dem Bildschirm.|Dein Handy hat keine Spracherkennung. Dafür brauchst du die Google-App.
Was brauchst du?|Jetzt|In {h} Std.|Hier nichts gefunden.|Tippe auf einen Ort, um hinzufahren.|Ich weiß nicht, ob ein Platz frei ist.
Parkplatz|Dusche|Toilette|Essen|Tanken|Hotel
{n} Plätze|kostenpflichtig|kostenlos|bewacht|für Lkw|Parkplatz für dich daneben|Rastplatz
Höhe max. {v} m|Gewicht max. {v} t|Länge max. {v} m|Breite max. {v} m|für Lkw verboten|für Busse verboten|für Gefahrgut verboten|Lkw nur Lieferverkehr|Keine Durchfahrt für dich
Was siehst du?|Welche Höhe steht auf dem Schild?|Wird dort gesetzt, wo du gerade bist. In dieser Version siehst nur du es.|Hinzugefügt: {x}|Gemeldet am {t}.|Bring mich hin
Niedrige Brücke|Unfall|Stau|Spur gesperrt|Polizei|Glätte|Zu eng zum Abbiegen|Straße gesperrt|Plätze frei|Parkplatz voll|Diebstahl hier
Was fährst du?|Sattelzug|Lkw ohne Anhänger|Bus|Transporter oder Pkw
Höhe (m)|Gewicht (t)|Länge (m)|Breite (m)|Ich fahre Gefahrgut (ADR)|Maut vermeiden|Die Karte kennt nicht jede Brücke und jedes Verbot. Das Verkehrsschild geht immer vor. Bediene den Bildschirm nicht während der Fahrt.|Speichern|Dein Fahrzeug|Prüfe: {x}|Deine Position und dein Ziel gehen an die Karten- und Routendienste: {s}.
Schicht starten|Schicht seit {t}|Arbeitsbeginn|Feierabend|Dieser Monat|Noch keine Schichten.|Gesamt
Lenkzeit {t}|Pause in {t}|Mach 45 Minuten Pause|In einer halben Stunde musst du Pause machen.|Zählt nur, solange die App läuft. Maßgeblich ist dein Fahrtenschreiber.
Soll ich dich hinbringen?|Los geht's.|Okay.|Nächste in {d}, {n}
m|km|Std|min
Schlagloch|Schlechte Straße|Baustelle|Pannenfahrzeug
Andere Fahrer sehen mich beim Fahren auf der Karte, und ich sehe sie|Noch da|Weg|Wird dort gesetzt, wo du gerade bist, und alle Fahrer sehen es.|Lange Wartezeit (Grenze, Fähre)|N,O,S,W|In einer halben Stunde musst du Pause machen. {x}.
Panne|Anrufen|Bring mich zum nächsten|Alle|Kostenlos|Bezahlt|meist kostenlos|Gebühr unbekannt
{c}: Lkw-Fahrverbot {w}|Es trifft dich unterwegs|in einigen Bundesländern|auf bestimmten Straßen|Nachtfahrverbot|für ADR|Andere örtliche oder kurzfristige Verbote können fehlen.
Tunnel Kategorie {v}, für deine Ladung gesperrt|Tunnelcode in deinen ADR-Papieren|Meidet Tunnel, die für deine Ladung gesperrt sind|Führt durch eine Umweltzone: {n}. Prüfe, ob du einfahren darfst.|Starker Wind, bis {v} km/h|Schnee|Glatteisgefahr|Prüfe Winterreifen und Ketten.|Diesel {v} €|Fragen|Fahrzeug
Ampel|Rot|Grün
Offline|Für offline laden|Geladen. Geht ohne Internet.|Länder|Meine Routen|Laden|Mehr Details|Kein Internet. Gespeicherte Route wird benutzt|Eine neue Route braucht Internet. Vor der Abfahrt laden.|Kein Internet. Zurück zur Route, {d}|Karte, Parkplätze und Duschen des ganzen Landes. Die Route extra laden, vor der Abfahrt.|Abgebrochen. Nochmal drücken, dann geht es weiter.
Die rechte Spur nehmen|Die {n} rechten Spuren nehmen|Die linke Spur nehmen|Die {n} linken Spuren nehmen|In der Mitte bleiben|nicht sicher, ob vorhanden|Lkw-Einfahrt
Maut|Bar|Karte|Bar oder Karte|Wird automatisch über die Mautbox abgebucht|Spur {l} von rechts|Spuren {l} von rechts|etwa|Preis {y}|mit Box {p}|Tunnel
Meinen Standort senden|Person aus Kontakten hinzufügen|An jemand anderen|Ich bin hier: {l}|Ziel: {n}. Ankunft gegen {t}, ohne Pausen.|Diese App ist nicht auf dem Handy.|Andere App
Diesen Punkt senden|Genau hierher kommen: {n}|Der Lkw passt: {v}|Ein Fahrzeug mit {v} kam durch. Deins ist größer.|Route in Odigon: {l}|Auf der Karte: {l}
Lkw passt durch|Lkw kann nicht abbiegen|Links|Rechts
AdBlue|laut Fahrern vorhanden|Hier gibt es eine Dusche|Hier gibt es keine Dusche|Ja|Nein|Ankunft {t}, mit Pausen {b}. Für {v}.|Neue Version. Jetzt laden
Versteckte Polizei|Gegenstand auf der Straße|Lkw verboten|Lkw-Wäsche
Mobiler Blitzer|Meine drei Tasten|Wähle bis zu drei. Zum Ändern eine davon auf der Karte gedrückt halten.`,
{yes:/^(ja|okay|ok|gut|klar|erste|die erste|das erste|den ersten|bitte)/,no:/^(nein|ne\b|abbrechen|stopp|lass)/,two:/zweite/,three:/dritte/,hr:/in (\d+|einer|zwei|drei|vier) stunde/,n:{einer:1,zwei:2,drei:3,vier:4},c:{fix:/panne|werkstatt|reifen|kaputt/,hotel:/hotel|motel/,shower:/dusch|waschen/,wc:/toilette|klo|wc/,food:/restaurant|essen|hunger|imbiss/,fuel:/tank|diesel|benzin|sprit|adblue/,park:/park|schlaf|ubernacht|pause|rast/},go:/^(?:ich will|bring mich|navigiere|fahr|fahre|wir fahren|los)\s+(?:(?:mich|nach|zu|zum|zur|in|die|der)\s+)*(.+)$/,all:/voraus|nahe|was gibt|stopps/}],
fr:["Français","fr-FR",`Où vas-tu ?|Entreprise, rue ou code postal|Chercher|Dernières destinations|Tu peux aussi appuyer longuement sur la carte.|Rien trouvé. Écris la rue et la ville, ou un code postal.|Recherche…
Carte|Arrêts|Signaler|Heures|Langue|Ton véhicule
Y aller|Essai|Annuler|Fin|arrivée|restant|distance|Annuler|Supprimer
Calcul de l'itinéraire…|Arrivée {t}, sans les pauses. Pour {v}.|Aucun itinéraire où ton véhicule passe.|Trop loin pour un seul trajet. Ajoute une étape.|Ça n'a pas marché. Réessaie.|Pas d'internet. Réessaie.|Le service est saturé. Réessaie dans un moment.
En attente du GPS. Vérifie qu'il est activé.|La carte a besoin d'internet. Elle se chargera dès la connexion.|La carte ne s'ouvre pas. Mets à jour Android System WebView dans le Play Store.|Tu as quitté l'itinéraire. J'en cherche un autre.|Tu es arrivé.|Tu es à ton arrêt. Ensuite : {d}.|Arrêt : {n}. Ensuite : {d}.|{n}, puis {d}
{c} à {d}|Tu ne passes pas|Attention|Près de toi|Voix activée.|Voix coupée.|La voix française manque sur ton téléphone. Les indications sont à l'écran.|Ton téléphone n'a pas la reconnaissance vocale. Il faut l'application Google.
De quoi as-tu besoin ?|Maintenant|Dans {h} h|Rien trouvé ici.|Touche un lieu pour y aller.|Je ne sais pas s'il reste une place.
Parking|Douche|Toilettes|Repas|Carburant|Hôtel
{n} places|payant|gratuit|surveillé|pour poids lourds|parking pour toi à côté|Aire de repos
hauteur max {v} m|poids max {v} t|longueur max {v} m|largeur max {v} m|interdit aux poids lourds|interdit aux bus|interdit aux matières dangereuses|poids lourds : livraisons seulement|Tu ne peux pas passer
Que vois-tu ?|Quelle hauteur indique le panneau ?|Placé là où tu es maintenant. Dans cette version, toi seul le vois.|Ajouté : {x}|Signalé le {t}.|Emmène-moi
Pont bas|Accident|Bouchon|Voie fermée|Police|Route glissante|Trop étroit pour tourner|Route fermée|Places libres|Parking complet|Vols ici
Que conduis-tu ?|Semi-remorque|Camion porteur|Bus|Fourgon ou voiture
Hauteur (m)|Poids (t)|Longueur (m)|Largeur (m)|Je transporte des matières dangereuses (ADR)|Éviter les péages|La carte ne connaît pas tous les ponts ni toutes les interdictions. Le panneau passe toujours en premier. Ne touche pas l'écran en conduisant.|Enregistrer|Ton véhicule|Vérifie : {x}|Ta position et ta destination sont envoyées aux services de carte et d'itinéraire : {s}.
Commencer|Service depuis {t}|Début du travail|Fin du travail|Ce mois-ci|Aucun service pour l'instant.|Total
Conduite {t}|Pause dans {t}|Fais une pause de 45 minutes|Tu dois faire une pause dans une demi-heure.|Compte seulement quand l'application est ouverte. Ton tachygraphe fait foi.
Je t'y emmène ?|C'est parti.|D'accord.|Suivant à {d}, {n}
m|km|h|min
Nid-de-poule|Route abîmée|Travaux|Véhicule en panne
Les autres chauffeurs me voient sur la carte quand je roule, et je les vois|Toujours là|Parti|Placé là où tu es maintenant et visible par tous les chauffeurs.|Longue attente (frontière, ferry)|N,E,S,O|Tu dois faire une pause dans une demi-heure. {x}.
Panne|Appeler|Emmène-moi au plus proche|Tout|Gratuit|Payant|souvent gratuit|tarif inconnu
{c} : interdiction poids lourds {w}|Elle te touche en route|dans certains Länder|sur certaines routes|interdiction de nuit|pour ADR|D'autres interdictions locales ou temporaires peuvent manquer.
tunnel catégorie {v}, fermé à ton chargement|Code tunnel sur tes papiers ADR|Évite les tunnels fermés à ton chargement|Passe par une zone à faibles émissions : {n}. Vérifie si tu peux entrer.|Vent fort, jusqu'à {v} km/h|Neige|Risque de verglas|Vérifie pneus hiver et chaînes.|gazole {v} €|Demander|Véhicule
Feu|Rouge|Vert
Hors ligne|Télécharger pour hors ligne|Téléchargé. Marche sans internet.|Pays|Mes itinéraires|Télécharger|Plus de détails|Pas d'internet. Itinéraire enregistré utilisé|Un nouvel itinéraire demande internet. Téléchargez-le avant de partir.|Pas d'internet. Revenez sur l'itinéraire, {d}|Carte, parkings et douches de tout le pays. Téléchargez l'itinéraire à part, avant de partir.|Arrêté. Appuyez encore pour continuer.
Prenez la voie de droite|Prenez les {n} voies de droite|Prenez la voie de gauche|Prenez les {n} voies de gauche|Restez au milieu|pas sûr qu'il y en ait|Entrée poids lourds
Péage|Espèces|Carte|Espèces ou carte|Débité automatiquement par le boîtier|voie {l} depuis la droite|voies {l} depuis la droite|environ|prix {y}|avec badge {p}|Tunnel
Envoyer ma position|Ajouter une personne des contacts|À quelqu'un d'autre|Je suis ici : {l}|Je vais à : {n}. Arrivée vers {t}, hors pauses.|Cette application n'est pas sur le téléphone.|Autre application
Envoyer ce point|Viens exactement ici : {n}|Le camion passe : {v}|Un véhicule de {v} est passé. Le tien est plus grand.|Itinéraire dans Odigon : {l}|Sur la carte : {l}
Camion passe|Camion ne peut pas tourner|Gauche|Droite
AdBlue|selon les chauffeurs il y en a|Douche ici|Pas de douche ici|Oui|Non|Arrivée {t}, pauses {b} comprises. Pour {v}.|Nouvelle version. Téléchargez-la
Police cachée|Objet sur la route|Interdit aux camions|Lavage camions
Radar mobile|Mes trois boutons|Choisis-en trois au plus. Pour changer, garde l'un d'eux appuyé sur la carte.`,
{yes:/^(oui|ouais|ok|d'accord|premier|le premier|la premiere|vas-y|allez)/,no:/^(non|annule|laisse)/,two:/deuxieme|second/,three:/troisieme/,hr:/dans (\d+|une|deux|trois|quatre) heure/,n:{une:1,deux:2,trois:3,quatre:4},c:{fix:/panne|garage|mecanicien|pneu|repar/,hotel:/hotel|motel/,shower:/douche|laver/,wc:/toilette|wc|pipi/,food:/restaurant|manger|repas|faim|resto/,fuel:/essence|gazole|gasoil|carburant|diesel|adblue|station/,park:/parking|garer|dormir|nuit|pause|repos/},go:/^(?:je veux aller|emmene-moi|emmene moi|va|aller|on va)\s+(?:(?:a|au|aux|vers|en)\s+)*(.+)$/,all:/devant|pres|qu'est-ce qu|arrets/}],
es:["Español","es-ES",`¿Adónde vas?|Empresa, calle o código postal|Buscar|Últimos destinos|También puedes mantener pulsado un punto del mapa.|No se encontró nada. Escribe calle y ciudad, o el código postal.|Buscando…
Mapa|Paradas|Avisar|Horas|Idioma|Tu vehículo
Vamos|Prueba|Cancelar|Fin|llegada|falta|distancia|Deshacer|Borrar
Buscando ruta…|Llegada {t}, sin contar pausas. Para {v}.|No hay ruta por la que quepa tu vehículo.|Demasiado lejos para una sola ruta. Añade una parada.|No funcionó. Inténtalo otra vez.|Sin internet. Inténtalo otra vez.|El servicio está saturado. Prueba en un momento.
Esperando el GPS. Mira si está activado.|El mapa necesita internet. Se cargará cuando haya conexión.|El mapa no se abre. Actualiza Android System WebView en Play Store.|Te has salido de la ruta. Busco otra.|Has llegado.|Has llegado a tu parada. Después sigues a {d}.|Parada: {n}. Después sigues a {d}.|{n}, luego {d}
{c} a {d}|No cabes|Atención|Cerca de ti|Voz activada.|Voz apagada.|Falta la voz en español en tu teléfono. Las indicaciones salen en pantalla.|Tu teléfono no tiene reconocimiento de voz. Hace falta la app de Google.
¿Qué necesitas?|Ahora|En {h} h|No hay nada aquí.|Toca uno para ir.|No sé si hay plaza libre.
Aparcamiento|Ducha|Aseo|Comida|Combustible|Hotel
{n} plazas|de pago|gratis|vigilado|para camiones|aparcamiento para ti al lado|Área de descanso
altura máx. {v} m|peso máx. {v} t|longitud máx. {v} m|anchura máx. {v} m|prohibido camiones|prohibido autobuses|prohibido mercancías peligrosas|camiones solo para reparto|No puedes pasar
¿Qué ves?|¿Qué altura pone la señal?|Se marca donde estás ahora. En esta versión solo lo ves tú.|Añadido: {x}|Marcado el {t}.|Llévame allí
Puente bajo|Accidente|Atasco|Carril cerrado|Policía|Resbala|Muy estrecho para girar|Carretera cortada|Hay plazas|Aparcamiento lleno|Robos aquí
¿Qué conduces?|Tráiler|Camión rígido|Autobús|Furgoneta o coche
Altura (m)|Peso (t)|Longitud (m)|Anchura (m)|Llevo mercancías peligrosas (ADR)|Evitar peajes|El mapa no conoce todos los puentes ni prohibiciones. La señal de la carretera manda siempre. No toques la pantalla al conducir.|Guardar|Tu vehículo|Revisa: {x}|Tu posición y destino se envían a los servicios de mapa y ruta: {s}.
Empezar turno|Turno desde {t}|Empiezo|Termino|Este mes|Aún no hay turnos.|Total
Conducción {t}|Pausa en {t}|Haz una pausa de 45 minutos|En media hora tienes que hacer una pausa.|Solo cuenta con la app abierta. Lo que vale es tu tacógrafo.
¿Te llevo?|Vamos.|Vale.|El siguiente a {d}, {n}
m|km|h|min
Bache|Carretera en mal estado|Obras|Vehículo parado
Otros conductores me ven en el mapa mientras conduzco, y yo los veo|Sigue ahí|Ya no está|Se marca donde estás ahora y lo ven todos los conductores.|Mucha espera (frontera, ferri)|N,E,S,O|En media hora tienes que hacer una pausa. {x}.
Avería|Llamar|Llévame al más cercano|Todos|Gratis|De pago|normalmente gratis|no sé si es de pago
{c}: prohibición de camiones {w}|Te coge en ruta|en algunos estados|en ciertas carreteras|prohibición nocturna|para ADR|Pueden faltar otras prohibiciones locales o temporales.
túnel categoría {v}, cerrado para tu carga|Código de túnel en tus papeles ADR|Evita túneles cerrados para tu carga|Pasa por una zona de bajas emisiones: {n}. Mira si puedes entrar.|Viento fuerte, hasta {v} km/h|Nieve|Riesgo de hielo|Revisa neumáticos de invierno y cadenas.|diésel {v} €|Pregunta|Vehículo
Semáforo|Rojo|Verde
Sin internet|Descargar para usar sin internet|Descargado. Funciona sin internet.|Países|Mis rutas|Descargar|Más detalle|Sin internet. Uso la ruta guardada|Una ruta nueva necesita internet. Descárgala antes de salir.|Sin internet. Vuelve a la ruta, {d}|Mapa, aparcamientos y duchas de todo el país. Descarga la ruta aparte, antes de salir.|Se paró. Pulsa otra vez para seguir.
Usa el carril derecho|Usa los {n} carriles de la derecha|Usa el carril izquierdo|Usa los {n} carriles de la izquierda|Sigue por el centro|no es seguro que haya|Entrada de camiones
Peaje|Efectivo|Tarjeta|Efectivo o tarjeta|Se cobra solo con el dispositivo|carril {l} desde la derecha|carriles {l} desde la derecha|aprox.|precio {y}|con dispositivo {p}|Túnel
Enviar dónde estoy|Añadir persona de los contactos|A otra persona|Estoy aquí: {l}|Voy a: {n}. Llego sobre las {t}, sin contar pausas.|Esa aplicación no está en el teléfono.|Otra aplicación
Enviar este punto|Ven justo aquí: {n}|El camión cabe: {v}|Pasó un vehículo de {v}. El tuyo es más grande.|Ruta en Odigon: {l}|En el mapa: {l}
Cabe camión|Camión no puede girar|Izquierda|Derecha
AdBlue|los conductores dicen que hay|Aquí hay ducha|Aquí no hay ducha|Sí|No|Llegada {t}, con pausas de {b}. Para {v}.|Nueva versión. Descárgala
Policía escondida|Objeto en la carretera|Prohibido camiones|Lavado de camiones
Radar móvil|Mis tres botones|Elige hasta tres. Para cambiarlos, mantén pulsado uno en el mapa.`,
{yes:/^(si|vale|ok|claro|primero|el primero|vamos|dale)/,no:/^(no|cancela|deja)/,two:/segund/,three:/tercer/,hr:/en (\d+|una|dos|tres|cuatro) hora/,n:{una:1,dos:2,tres:3,cuatro:4},c:{fix:/averia|taller|mecanico|neumatic|rueda/,hotel:/hotel|motel|hostal/,shower:/ducha|lavarme/,wc:/bano|aseo|wc|lavabo/,food:/restaurante|comer|comida|hambre|cenar/,fuel:/gasolin|gasoil|diesel|combustible|repostar|adblue/,park:/aparc|parking|dormir|noche|pausa|descans/},go:/^(?:quiero ir|llevame|vamos|ir|navega)\s+(?:(?:a|al|hasta|hacia)\s+)*(.+)$/,all:/delante|cerca|que hay|paradas/}],
it:["Italiano","it-IT",`Dove vai?|Azienda, via o CAP|Cerca|Ultime destinazioni|Puoi anche tenere premuto un punto sulla mappa.|Nessun risultato. Scrivi via e città, oppure il CAP.|Cerco…
Mappa|Soste|Segnala|Ore|Lingua|Il tuo mezzo
Andiamo|Prova|Annulla|Fine|arrivo|ancora|distanza|Annulla|Elimina
Cerco il percorso…|Arrivo {t}, senza pause. Per {v}.|Nessun percorso dove passa il tuo mezzo.|Troppo lontano per un solo percorso. Aggiungi una sosta.|Non ha funzionato. Riprova.|Niente internet. Riprova.|Il servizio è occupato. Riprova tra poco.
Aspetto il GPS. Controlla che sia acceso.|La mappa ha bisogno di internet. Si carica appena c'è rete.|La mappa non si apre. Aggiorna Android System WebView dal Play Store.|Sei uscito dal percorso. Ne cerco un altro.|Sei arrivato.|Sei arrivato alla sosta. Poi prosegui per {d}.|Sosta: {n}. Poi prosegui per {d}.|{n}, poi {d}
{c} a {d}|Non ci passi|Attenzione|Vicino a te|Voce attiva.|Voce spenta.|Manca la voce italiana sul telefono. Le indicazioni sono sullo schermo.|Il telefono non ha il riconoscimento vocale. Serve l'app Google.
Di cosa hai bisogno?|Adesso|Tra {h} ore|Qui non c'è niente.|Tocca un posto per andarci.|Non so se c'è posto libero.
Parcheggio|Doccia|Bagno|Mangiare|Carburante|Hotel
{n} posti|a pagamento|gratis|custodito|per camion|parcheggio per te accanto|Area di sosta
altezza max {v} m|peso max {v} t|lunghezza max {v} m|larghezza max {v} m|vietato ai camion|vietato agli autobus|vietato alle merci pericolose|camion solo per consegne|Non puoi passare
Cosa vedi?|Che altezza c'è sul cartello?|Viene messo dove sei adesso. In questa versione lo vedi solo tu.|Aggiunto: {x}|Segnalato il {t}.|Portami lì
Ponte basso|Incidente|Coda|Corsia chiusa|Polizia|Strada scivolosa|Troppo stretto per girare|Strada chiusa|Posti liberi|Parcheggio pieno|Furti qui
Cosa guidi?|Autoarticolato|Camion|Autobus|Furgone o auto
Altezza (m)|Peso (t)|Lunghezza (m)|Larghezza (m)|Trasporto merci pericolose (ADR)|Evita i pedaggi|La mappa non conosce tutti i ponti e i divieti. Il cartello stradale vale sempre di più. Non toccare lo schermo mentre guidi.|Salva|Il tuo mezzo|Controlla: {x}|Posizione e destinazione vanno ai servizi di mappa e percorso: {s}.
Inizia turno|Turno dalle {t}|Inizio lavoro|Fine lavoro|Questo mese|Ancora nessun turno.|Totale
Guida {t}|Pausa tra {t}|Fai una pausa di 45 minuti|Tra mezz'ora devi fare una pausa.|Conta solo con l'app aperta. Vale il tuo tachigrafo.
Ti porto lì?|Andiamo.|Va bene.|Il prossimo a {d}, {n}
m|km|h|min
Buca|Strada rovinata|Lavori|Veicolo fermo
Gli altri autisti mi vedono sulla mappa mentre guido, e io vedo loro|C'è ancora|Non c'è più|Viene messo dove sei adesso e lo vedono tutti gli autisti.|Lunga attesa (confine, traghetto)|N,E,S,O|Tra mezz'ora devi fare una pausa. {x}.
Guasto|Chiama|Portami al più vicino|Tutti|Gratis|A pagamento|di solito gratis|costo sconosciuto
{c}: divieto camion {w}|Ti prende in viaggio|in alcuni Länder|su alcune strade|divieto notturno|per ADR|Possono mancare altri divieti locali o temporanei.
galleria categoria {v}, chiusa al tuo carico|Codice galleria sui documenti ADR|Evita le gallerie chiuse al tuo carico|Passa in una zona a basse emissioni: {n}. Controlla se puoi entrare.|Vento forte, fino a {v} km/h|Neve|Rischio ghiaccio|Controlla gomme invernali e catene.|gasolio {v} €|Chiedi|Mezzo
Semaforo|Rosso|Verde
Senza internet|Scarica per usarla senza internet|Scaricato. Funziona senza internet.|Paesi|I miei percorsi|Scarica|Più dettagli|Niente internet. Uso il percorso salvato|Un nuovo percorso richiede internet. Scaricalo prima di partire.|Niente internet. Torna sul percorso, {d}|Mappa, parcheggi e docce di tutto il paese. Scarica il percorso a parte, prima di partire.|Interrotto. Premi ancora per continuare.
Usa la corsia di destra|Usa le {n} corsie di destra|Usa la corsia di sinistra|Usa le {n} corsie di sinistra|Resta al centro|non è sicuro che ci sia|Ingresso camion
Pedaggio|Contanti|Carta|Contanti o carta|Addebito automatico con il dispositivo|corsia {l} da destra|corsie {l} da destra|circa|prezzo {y}|con dispositivo {p}|Tunnel
Invia dove sono|Aggiungi persona dai contatti|A qualcun altro|Sono qui: {l}|Vado a: {n}. Arrivo verso le {t}, pause escluse.|Questa app non è sul telefono.|Altra app
Invia questo punto|Vieni esattamente qui: {n}|Il camion passa: {v}|È passato un veicolo di {v}. Il tuo è più grande.|Percorso in Odigon: {l}|Sulla mappa: {l}
Camion passa|Camion non può girare|Sinistra|Destra
AdBlue|secondo gli autisti c'è|Qui c'è la doccia|Qui non c'è la doccia|Sì|No|Arrivo {t}, pause {b} comprese. Per {v}.|Nuova versione. Scaricala
Polizia nascosta|Oggetto sulla strada|Vietato ai camion|Lavaggio camion
Autovelox mobile|I miei tre pulsanti|Scegline fino a tre. Per cambiare, tieni premuto uno di loro sulla mappa.`,
{yes:/^(si|ok|va bene|certo|primo|il primo|andiamo)/,no:/^(no|annulla|lascia)/,two:/second/,three:/terz/,hr:/(?:tra|fra) (\d+|un|due|tre|quattro) or/,n:{un:1,due:2,tre:3,quattro:4},c:{fix:/guasto|officina|meccanico|gomm/,hotel:/hotel|albergo|motel/,shower:/doccia|lavarmi/,wc:/bagno|toilette|wc|gabinetto/,food:/ristorante|mangiare|fame|trattoria|cena/,fuel:/benzina|gasolio|diesel|carburante|distributore|adblue/,park:/parchegg|dormire|notte|pausa|riposo/},go:/^(?:voglio andare|portami|andiamo|vai|naviga)\s+(?:(?:a|al|alla|in|verso)\s+)*(.+)$/,all:/davanti|vicino|cosa c|soste/}],
pl:["Polski","pl-PL",`Dokąd jedziesz?|Firma, ulica lub kod pocztowy|Szukaj|Ostatnie cele|Możesz też przytrzymać punkt na mapie.|Nic nie znaleziono. Wpisz ulicę i miasto albo kod pocztowy.|Szukam…
Mapa|Postoje|Zgłoś|Godziny|Język|Twój pojazd
Jedź|Próba|Anuluj|Koniec|przyjazd|zostało|dystans|Cofnij|Usuń
Szukam trasy…|Przyjazd {t}, bez przerw. Dla: {v}.|Brak trasy, na której zmieści się twój pojazd.|Za daleko na jedną trasę. Dodaj postój po drodze.|Nie udało się. Spróbuj ponownie.|Brak internetu. Spróbuj ponownie.|Usługa jest przeciążona. Spróbuj za chwilę.
Czekam na GPS. Sprawdź, czy jest włączony.|Mapa potrzebuje internetu. Wczyta się po połączeniu.|Mapa się nie otwiera. Zaktualizuj Android System WebView w Sklepie Play.|Zjechałeś z trasy. Szukam innej.|Jesteś na miejscu.|Jesteś na postoju. Potem dalej: {d}.|Postój: {n}. Potem dalej: {d}.|{n}, potem {d}
{c} za {d}|Nie zmieścisz się|Uwaga|Blisko ciebie|Głos włączony.|Głos wyłączony.|Brak polskiego głosu w telefonie. Wskazówki są na ekranie.|Telefon nie ma rozpoznawania mowy. Potrzebna jest aplikacja Google.
Czego potrzebujesz?|Teraz|Za {h} godz.|Nic tu nie znalazłem.|Dotknij miejsca, aby tam jechać.|Nie wiem, czy jest wolne miejsce.
Parking|Prysznic|Toaleta|Jedzenie|Paliwo|Hotel
miejsc: {n}|płatny|bezpłatny|strzeżony|dla ciężarówek|obok jest parking dla ciebie|Miejsce odpoczynku
wysokość do {v} m|masa do {v} t|długość do {v} m|szerokość do {v} m|zakaz dla ciężarówek|zakaz dla autobusów|zakaz dla towarów niebezpiecznych|ciężarówki tylko z dostawą|Nie przejedziesz
Co widzisz?|Jaka wysokość jest na znaku?|Zaznaczy się tam, gdzie teraz jesteś. W tej wersji widzisz to tylko ty.|Dodano: {x}|Zgłoszono {t}.|Prowadź tam
Niski most|Wypadek|Korek|Zamknięty pas|Policja|Ślisko|Za wąsko, by skręcić|Droga zamknięta|Są miejsca|Parking pełny|Kradzieże
Czym jeździsz?|Ciągnik z naczepą|Ciężarówka|Autobus|Bus lub osobowy
Wysokość (m)|Masa (t)|Długość (m)|Szerokość (m)|Wożę towary niebezpieczne (ADR)|Unikaj opłat drogowych|Mapa nie zna wszystkich mostów i zakazów. Znak na drodze jest zawsze ważniejszy. Nie dotykaj ekranu podczas jazdy.|Zapisz|Twój pojazd|Sprawdź: {x}|Twoja pozycja i cel są wysyłane do usług mapy i trasy: {s}.
Zacznij zmianę|Zmiana od {t}|Zaczynam|Kończę|Ten miesiąc|Nie ma jeszcze zmian.|Razem
Jazda {t}|Przerwa za {t}|Zrób 45 minut przerwy|Za pół godziny musisz zrobić przerwę.|Liczy tylko, gdy aplikacja działa. Ważny jest tachograf.
Prowadzić tam?|Jedziemy.|Dobrze.|Następny za {d}, {n}
m|km|godz|min
Dziura w drodze|Zła nawierzchnia|Roboty drogowe|Zepsuty pojazd
Inni kierowcy widzą mnie na mapie, gdy jadę, a ja widzę ich|Nadal jest|Już nie ma|Zaznaczy się tam, gdzie teraz jesteś, i zobaczą to wszyscy kierowcy.|Długie czekanie (granica, prom)|N,E,S,W|Za pół godziny musisz zrobić przerwę. {x}.
Awaria|Zadzwoń|Prowadź do najbliższego|Wszystkie|Bezpłatne|Płatne|zwykle bezpłatny|nie wiadomo, czy płatny
{c}: zakaz ruchu ciężarówek {w}|Złapie cię w trasie|w niektórych landach|na niektórych drogach|zakaz nocny|dla ADR|Może brakować innych lokalnych lub czasowych zakazów.
tunel kategorii {v}, zamknięty dla twojego ładunku|Kod tunelowy w dokumentach ADR|Omija tunele zamknięte dla twojego ładunku|Przejazd przez strefę niskiej emisji: {n}. Sprawdź, czy możesz wjechać.|Silny wiatr, do {v} km/h|Śnieg|Ryzyko oblodzenia|Sprawdź opony zimowe i łańcuchy.|diesel {v} €|Zapytaj|Pojazd
Światła|Czerwone|Zielone
Bez internetu|Pobierz do jazdy bez internetu|Pobrano. Działa bez internetu.|Kraje|Moje trasy|Pobierz|Więcej szczegółów|Brak internetu. Używam zapisanej trasy|Nowa trasa wymaga internetu. Pobierz ją przed wyjazdem.|Brak internetu. Wróć na trasę, {d}|Mapa, parkingi i prysznice w całym kraju. Trasę pobierz osobno, przed wyjazdem.|Przerwano. Naciśnij jeszcze raz, aby kontynuować.
Zajmij prawy pas|Trzymaj się prawej strony, pasy: {n}|Zajmij lewy pas|Trzymaj się lewej strony, pasy: {n}|Zostań na środku|nie wiadomo, czy jest|Wjazd dla ciężarówek
Opłata|Gotówka|Karta|Gotówka lub karta|Pobierana automatycznie z urządzenia|pas {l} od prawej|pasy {l} od prawej|około|cena {y}|z urządzeniem {p}|Tunel
Wyślij, gdzie jestem|Dodaj osobę z kontaktów|Do kogoś innego|Jestem tutaj: {l}|Jadę do: {n}. Będę około {t}, bez przerw.|Tej aplikacji nie ma w telefonie.|Inna aplikacja
Wyślij ten punkt|Przyjedź dokładnie tutaj: {n}|Ciężarówka się mieści: {v}|Przejechał pojazd {v}. Twój jest większy.|Trasa w Odigon: {l}|Na mapie: {l}
Ciężarówka przejedzie|Ciężarówka nie skręci|W lewo|W prawo
AdBlue|kierowcy mówią, że jest|Tu jest prysznic|Tu nie ma prysznica|Tak|Nie|Przyjazd {t}, z przerwami {b}. Dla: {v}.|Nowa wersja. Pobierz ją
Ukryta policja|Przedmiot na drodze|Zakaz dla ciężarówek|Myjnia TIR
Mobilny fotoradar|Moje trzy przyciski|Wybierz do trzech. Aby zmienić, przytrzymaj jeden z nich na mapie.`,
{yes:/^(tak|ok|dobrze|jasne|pierwsz|jedz|prowadz)/,no:/^(nie|anuluj|zostaw)/,two:/drug/,three:/trzeci/,hr:/za (\d+|godzine|dwie|trzy|cztery)/,n:{godzine:1,dwie:2,trzy:3,cztery:4},c:{fix:/awari|warsztat|mechanik|opon|zepsu/,hotel:/hotel|motel/,shower:/prysznic|umyc|wykapac/,wc:/toalet|wc|siku|ubikac/,food:/restaurac|jedzen|zjesc|glodn|bar\b/,fuel:/paliw|stacj|tankow|diesel|adblue/,park:/parking|parkow|spac|nocleg|przerw|odpocz/},go:/^(?:chce jechac|prowadz|jedz|jedziemy|zawiez mnie|nawiguj)\s+(?:(?:mnie|do|na)\s+)*(.+)$/,all:/przede mna|blisko|co jest|postoje/}],
ro:["Română","ro-RO",`Unde mergi?|Firmă, stradă sau cod poștal|Caută|Ultimele destinații|Poți și să ții apăsat un punct pe hartă.|Nu am găsit nimic. Scrie strada și orașul sau codul poștal.|Caut…
Hartă|Opriri|Raportează|Ore|Limbă|Vehiculul tău
Pornim|Probă|Anulează|Gata|sosire|rămas|distanță|Anulează|Șterge
Caut traseul…|Sosire {t}, fără pauze. Pentru {v}.|Nu există traseu pe unde să încapă vehiculul tău.|Prea departe pentru un singur traseu. Adaugă o oprire.|Nu a mers. Încearcă din nou.|Nu ai internet. Încearcă din nou.|Serviciul este aglomerat. Încearcă peste puțin.
Aștept GPS-ul. Verifică dacă e pornit.|Harta are nevoie de internet. Se încarcă la conectare.|Harta nu se deschide. Actualizează Android System WebView din Play Store.|Ai ieșit de pe traseu. Caut altul.|Ai ajuns.|Ai ajuns la oprire. Apoi continui spre {d}.|Oprire: {n}. Apoi continui spre {d}.|{n}, apoi {d}
{c} la {d}|Nu încapi|Atenție|Lângă tine|Voce pornită.|Voce oprită.|Lipsește vocea română din telefon. Indicațiile apar pe ecran.|Telefonul nu are recunoaștere vocală. Este nevoie de aplicația Google.
De ce ai nevoie?|Acum|În {h} ore|Nu am găsit nimic aici.|Apasă pe un loc ca să mergi.|Nu știu dacă este loc liber.
Parcare|Duș|Toaletă|Mâncare|Combustibil|Hotel
{n} locuri|cu plată|gratuit|păzită|pentru camioane|are lângă parcare pentru tine|Loc de odihnă
înălțime max. {v} m|greutate max. {v} t|lungime max. {v} m|lățime max. {v} m|interzis camioanelor|interzis autobuzelor|interzis mărfurilor periculoase|camioane doar pentru livrare|Nu poți trece
Ce vezi?|Ce înălțime scrie pe indicator?|Se pune unde ești acum. În această versiune îl vezi doar tu.|Adăugat: {x}|Marcat pe {t}.|Du-mă acolo
Pod jos|Accident|Ambuteiaj|Bandă închisă|Poliție|Alunecos|Prea îngust ca să virezi|Drum închis|Sunt locuri|Parcare plină|Furturi aici
Ce conduci?|Cap tractor cu semiremorcă|Camion|Autobuz|Dubă sau mașină
Înălțime (m)|Greutate (t)|Lungime (m)|Lățime (m)|Transport mărfuri periculoase (ADR)|Evită taxele de drum|Harta nu știe toate podurile și interdicțiile. Indicatorul de pe drum contează mereu mai mult. Nu atinge ecranul când conduci.|Salvează|Vehiculul tău|Verifică: {x}|Poziția și destinația ta se trimit serviciilor de hartă și traseu: {s}.
Începe tura|Tură de la {t}|Încep|Am terminat|Luna aceasta|Nicio tură încă.|Total
Condus {t}|Pauză în {t}|Fă o pauză de 45 de minute|Într-o jumătate de oră trebuie să faci pauză.|Numără doar cât aplicația e pornită. Tahograful este cel corect.
Te duc acolo?|Pornim.|Bine.|Următorul la {d}, {n}
m|km|h|min
Groapă|Drum stricat|Lucrări|Vehicul oprit
Ceilalți șoferi mă văd pe hartă când conduc, iar eu îi văd pe ei|Încă este|Nu mai este|Se pune unde ești acum și îl văd toți șoferii.|Așteptare lungă (graniță, feribot)|N,E,S,V|Într-o jumătate de oră trebuie să faci pauză. {x}.
Pană|Sună|Du-mă la cel mai apropiat|Toate|Gratuite|Cu plată|de obicei gratuit|nu se știe dacă e cu plată
{c}: restricție camioane {w}|Te prinde pe drum|în unele landuri|pe anumite drumuri|restricție de noapte|pentru ADR|Pot lipsi alte restricții locale sau temporare.
tunel categoria {v}, închis pentru marfa ta|Codul de tunel din actele ADR|Evită tunelurile închise pentru marfa ta|Trece printr-o zonă cu emisii reduse: {n}. Verifică dacă poți intra.|Vânt puternic, până la {v} km/h|Ninsoare|Risc de gheață|Verifică anvelopele de iarnă și lanțurile.|motorină {v} €|Întreabă|Vehicul
Semafor|Roșu|Verde
Fără internet|Descarcă pentru fără internet|Descărcat. Merge fără internet.|Țări|Traseele mele|Descarcă|Mai multe detalii|Fără internet. Folosesc traseul salvat|Un traseu nou are nevoie de internet. Descarcă-l înainte de plecare.|Fără internet. Întoarce-te pe traseu, {d}|Harta, parcările și dușurile din toată țara. Traseul se descarcă separat, înainte de plecare.|S-a oprit. Apasă din nou și continuă.
Mergi pe banda din dreapta|Mergi pe cele {n} benzi din dreapta|Mergi pe banda din stânga|Mergi pe cele {n} benzi din stânga|Rămâi pe mijloc|nu e sigur că are|Intrare camioane
Taxă|Numerar|Card|Numerar sau card|Se taxează automat prin dispozitiv|banda {l} din dreapta|benzile {l} din dreapta|circa|preț {y}|cu dispozitiv {p}|Tunel
Trimite unde sunt|Adaugă o persoană din contacte|Altcuiva|Sunt aici: {l}|Merg la: {n}. Ajung pe la {t}, fără pauze.|Aplicația nu este pe telefon.|Altă aplicație
Trimite punctul|Vino exact aici: {n}|Camionul încape: {v}|A trecut un vehicul de {v}. Al tău e mai mare.|Traseu în Odigon: {l}|Pe hartă: {l}
Încape camion|Camionul nu poate vira|Stânga|Dreapta
AdBlue|șoferii spun că are|Aici este duș|Aici nu este duș|Da|Nu|Sosire {t}, cu pauze {b}. Pentru {v}.|Versiune nouă. Descarc-o
Poliție ascunsă|Obiect pe drum|Interzis camioanelor|Spălătorie camioane
Radar mobil|Cele trei butoane ale mele|Alege cel mult trei. Ca să le schimbi, ține apăsat unul pe hartă.`,
{yes:/^(da|ok|bine|sigur|primul|prima|hai)/,no:/^(nu|anuleaza|lasa)/,two:/doilea|doua/,three:/treilea|treia/,hr:/(?:in|peste) (\d+|o|doua|trei|patru) or/,n:{o:1,doua:2,trei:3,patru:4},c:{fix:/pana\b|service|mecanic|anvelop|cauciuc|stricat/,hotel:/hotel|motel|pensiune/,shower:/dus\b|spal/,wc:/toalet|wc|baie/,food:/restaurant|mananc|mancare|foame/,fuel:/benzin|motorina|combustibil|diesel|alimentez|adblue/,park:/parc|dorm|noapte|pauza|odihn/},go:/^(?:vreau sa merg|du-ma|du ma|mergem|hai|navigheaza)\s+(?:(?:la|in|spre|catre)\s+)*(.+)$/,all:/fata|aproape|ce este|opriri/}],
lt:["Lietuvių","lt-LT",`Kur važiuoji?|Įmonė, gatvė arba pašto kodas|Ieškoti|Paskutiniai tikslai|Taip pat gali palaikyti paspaudęs tašką žemėlapyje.|Nieko nerasta. Parašyk gatvę ir miestą arba pašto kodą.|Ieškau…
Žemėlapis|Sustojimai|Pranešti|Valandos|Kalba|Tavo transportas
Važiuojam|Bandymas|Atšaukti|Baigti|atvykimas|liko|atstumas|Anuliuoti|Ištrinti
Ieškau maršruto…|Atvykimas {t}, be pertraukų. Transportui: {v}.|Nėra maršruto, kuriuo tilptų tavo transportas.|Per toli vienam maršrutui. Pridėk sustojimą.|Nepavyko. Bandyk dar kartą.|Nėra interneto. Bandyk dar kartą.|Paslauga perkrauta. Bandyk po akimirkos.
Laukiu GPS. Patikrink, ar įjungtas.|Žemėlapiui reikia interneto. Jis įsikels, kai bus ryšys.|Žemėlapis neatsidaro. Atnaujink Android System WebView iš Play Store.|Išvažiavai iš maršruto. Ieškau kito.|Atvykai.|Atvykai į sustojimą. Toliau: {d}.|Sustojimas: {n}. Toliau: {d}.|{n}, tada {d}
{c} už {d}|Netilpsi|Dėmesio|Netoli tavęs|Balsas įjungtas.|Balsas išjungtas.|Telefone nėra lietuviško balso. Nurodymai rodomi ekrane.|Telefone nėra kalbos atpažinimo. Reikia Google programėlės.
Ko tau reikia?|Dabar|Po {h} val.|Čia nieko neradau.|Paliesk vietą, kad ten važiuotum.|Nežinau, ar yra laisvų vietų.
Stovėjimo aikštelė|Dušas|Tualetas|Maistas|Degalai|Viešbutis
vietų: {n}|mokama|nemokama|saugoma|sunkvežimiams|šalia yra vieta tau|Poilsio aikštelė
aukštis iki {v} m|svoris iki {v} t|ilgis iki {v} m|plotis iki {v} m|sunkvežimiams draudžiama|autobusams draudžiama|pavojingi kroviniai draudžiami|sunkvežimiai tik pristatymui|Nepravažiuosi
Ką matai?|Koks aukštis parašytas ženkle?|Pažymima ten, kur dabar esi. Šioje versijoje matai tik tu.|Pridėta: {x}|Pažymėta {t}.|Vežk mane ten
Žemas tiltas|Avarija|Spūstis|Uždaryta juosta|Policija|Slidu|Per siaura pasukti|Kelias uždarytas|Yra vietų|Aikštelė pilna|Čia vagia
Ką vairuoji?|Vilkikas su puspriekabe|Sunkvežimis|Autobusas|Furgonas ar automobilis
Aukštis (m)|Svoris (t)|Ilgis (m)|Plotis (m)|Vežu pavojingus krovinius (ADR)|Vengti mokamų kelių|Žemėlapis nežino visų tiltų ir draudimų. Kelio ženklas visada svarbesnis. Neliesk ekrano vairuodamas.|Išsaugoti|Tavo transportas|Patikrink: {x}|Tavo vieta ir tikslas siunčiami žemėlapio ir maršruto paslaugoms: {s}.
Pradėti|Nuo {t}|Pradedu|Baigiau|Šis mėnuo|Dar nieko nėra.|Iš viso
Vairuota {t}|Pertrauka po {t}|Padaryk 45 minučių pertrauką|Po pusvalandžio turi padaryti pertrauką.|Skaičiuoja tik kai programėlė veikia. Galioja tachografas.
Ar nuvežti tave ten?|Važiuojam.|Gerai.|Kitas už {d}, {n}
m|km|val|min
Duobė|Blogas kelias|Kelio darbai|Sugedęs automobilis
Kiti vairuotojai mato mane žemėlapyje, kai važiuoju, o aš matau juos|Dar yra|Nebėra|Pažymima ten, kur dabar esi, ir mato visi vairuotojai.|Ilgas laukimas (siena, keltas)|Š,R,P,V|Po pusvalandžio turi padaryti pertrauką. {x}.
Gedimas|Skambinti|Vežk į artimiausią|Visos|Nemokamos|Mokamos|dažniausiai nemokama|nežinoma, ar mokama
{c}: draudimas sunkvežimiams {w}|Užklups kelyje|kai kuriose žemėse|kai kuriuose keliuose|naktinis draudimas|ADR kroviniams|Gali trūkti kitų vietinių ar laikinų draudimų.
{v} kategorijos tunelis, uždarytas tavo kroviniui|Tunelio kodas ADR dokumentuose|Aplenkia tunelius, uždarytus tavo kroviniui|Važiuoji per mažos taršos zoną: {n}. Patikrink, ar gali įvažiuoti.|Stiprus vėjas, iki {v} km/val|Sniegas|Ledo pavojus|Patikrink žiemines padangas ir grandines.|dyzelinas {v} €|Klausk|Mašina
Šviesoforas|Raudona|Žalia
Be interneto|Atsisiųsti naudoti be interneto|Atsisiųsta. Veikia be interneto.|Šalys|Mano maršrutai|Atsisiųsti|Daugiau detalių|Nėra interneto. Naudoju išsaugotą maršrutą|Naujam maršrutui reikia interneto. Atsisiųskite prieš išvykdami.|Nėra interneto. Grįžkite į maršrutą, {d}|Visos šalies žemėlapis, aikštelės ir dušai. Maršrutą atsisiųskite atskirai, prieš išvykdami.|Sustojo. Paspauskite dar kartą ir tęs.
Važiuokite dešine juosta|Dešinės juostos: {n}|Važiuokite kaire juosta|Kairės juostos: {n}|Likite viduryje|neaišku, ar yra|Vilkikų įvažiavimas
Rinkliava|Grynieji|Kortelė|Grynieji arba kortelė|Nuskaičiuojama automatiškai per įrenginį|juosta {l} iš dešinės|juostos {l} iš dešinės|apie|{y} m. kaina|su įrenginiu {p}|Tunelis
Siųsti, kur esu|Pridėti žmogų iš kontaktų|Kam nors kitam|Esu čia: {l}|Važiuoju į: {n}. Atvyksiu apie {t}, be pertraukų.|Šios programėlės telefone nėra.|Kita programėlė
Siųsti šį tašką|Atvažiuok tiksliai čia: {n}|Vilkikas telpa: {v}|Pravažiavo {v} transportas. Tavo didesnis.|Maršrutas Odigon: {l}|Žemėlapyje: {l}
Vilkikas telpa|Vilkikas nepasisuks|Kairėn|Dešinėn
AdBlue|vairuotojai sako, kad yra|Čia yra dušas|Čia nėra dušo|Taip|Ne|Atvykimas {t}, su pertraukomis {b}. Skirta: {v}.|Nauja versija. Atsisiųskite
Pasislėpusi policija|Daiktas ant kelio|Sunkvežimiams draudžiama|Sunkvežimių plovykla
Mobilus radaras|Mano trys mygtukai|Pasirink iki trijų. Norėdamas keisti, palaikyk vieną iš jų žemėlapyje.`,
{yes:/^(taip|gerai|ok|pirm|vaziuojam)/,no:/^(ne|atsauk|palik)/,two:/antr/,three:/trec/,hr:/po (\d+|valandos|dvieju|triju|keturiu)/,n:{valandos:1,dvieju:2,triju:3,keturiu:4},c:{fix:/gedim|servis|padang|mechanik/,hotel:/viesbut|motel/,shower:/dus|praust/,wc:/tualet|wc/,food:/restoran|maist|valgy|pavalg|alkan/,fuel:/degal|dyzel|benzin|adblue/,park:/aikstel|parking|miego|nakvyn|pertrauk|ilset|statyti/},go:/^(?:vezk mane|noriu vaziuoti|vaziuojam|vaziuok|navigacija)\s+(?:(?:i|iki)\s+)*(.+)$/,all:/priekyje|netoli|kas yra|sustojim/}],
bg:["Български","bg-BG",`Накъде?|Фирма, улица или пощенски код|Търси|Последни дестинации|Можеш и да задържиш точка на картата.|Няма резултат. Напиши улица и град или пощенски код.|Търся…
Карта|Спирки|Сигнал|Часове|Език|Твоето превозно средство
Тръгвай|Проба|Отказ|Край|пристигане|остават|разстояние|Отмени|Изтрий
Търся маршрут…|Пристигане {t}, без почивки. За {v}.|Няма маршрут, по който да минеш.|Твърде далеч за един маршрут. Добави спирка.|Не стана. Опитай пак.|Няма интернет. Опитай пак.|Услугата е претоварена. Опитай след малко.
Чакам GPS. Провери дали е включен.|Картата иска интернет. Ще се зареди, щом има връзка.|Картата не се отваря. Обнови Android System WebView от Play Store.|Излезе от маршрута. Търся друг.|Пристигна.|Стигна до спирката. После продължаваш към {d}.|Спирка: {n}. После продължаваш към {d}.|{n}, после {d}
{c} след {d}|Няма да минеш|Внимание|Близо до теб|Гласът е включен.|Гласът е изключен.|Няма български глас в телефона. Указанията са на екрана.|Телефонът няма разпознаване на реч. Трябва приложението Google.
Какво ти трябва?|Сега|След {h} ч|Нищо не намерих тук.|Докосни място, за да тръгнеш.|Не знам дали има свободно място.
Паркинг|Душ|Тоалетна|Храна|Гориво|Хотел
{n} места|платен|безплатен|охраняем|за камиони|до него има паркинг за теб|Място за почивка
височина до {v} м|тегло до {v} т|дължина до {v} м|ширина до {v} м|забранено за камиони|забранено за автобуси|забранено за опасни товари|камиони само за доставка|Не можеш да минеш
Какво виждаш?|Каква височина пише на знака?|Отбелязва се там, където си сега. В тази версия го виждаш само ти.|Добавено: {x}|Отбелязано на {t}.|Заведи ме там
Нисък мост|Катастрофа|Задръстване|Затворена лента|Полиция|Хлъзгаво|Тясно за завой|Затворен път|Има места|Пълен паркинг|Кражби тук
Какво караш?|Влекач с полуремарке|Камион|Автобус|Бус или кола
Височина (м)|Тегло (т)|Дължина (м)|Ширина (м)|Возя опасни товари (ADR)|Избягвай тол такси|Картата не знае всички мостове и забрани. Знакът на пътя винаги е по-важен. Не пипай екрана, докато караш.|Запази|Твоето превозно средство|Провери: {x}|Мястото и целта ти се пращат към услугите за карта и маршрут: {s}.
Започни смяна|Смяна от {t}|Започвам|Свърших|Този месец|Още няма смени.|Общо
Каране {t}|Почивка след {t}|Направи почивка 45 минути|След половин час трябва да починеш.|Брои само докато приложението работи. Важи тахографът.
Да те заведа ли?|Тръгваме.|Добре.|Следващо след {d}, {n}
м|км|ч|мин
Дупка|Лош път|Ремонт на пътя|Спряло превозно средство
Другите шофьори ме виждат на картата, докато карам, и аз ги виждам|Още е там|Няма го|Отбелязва се там, където си сега, и го виждат всички шофьори.|Дълго чакане (граница, ферибот)|С,И,Ю,З|След половин час трябва да починеш. {x}.
Авария|Обади се|Заведи ме до най-близкото|Всички|Безплатни|Платени|обикновено безплатен|не се знае дали е платен
{c}: забрана за камиони {w}|Ще те хване по пътя|в някои провинции|по определени пътища|нощна забрана|за ADR|Може да липсват други местни или временни забрани.
тунел категория {v}, затворен за твоя товар|Код за тунели в ADR документите|Избягва тунели, затворени за твоя товар|Минава през нискоемисионна зона: {n}. Провери дали можеш да влезеш.|Силен вятър, до {v} км/ч|Сняг|Опасност от лед|Провери зимните гуми и веригите.|дизел {v} €|Питай|Машина
Светофар|Червено|Зелено
Без интернет|Изтегли за без интернет|Изтеглено. Работи без интернет.|Държави|Моите маршрути|Изтегли|Повече подробности|Няма интернет. Използвам запазения маршрут|Нов маршрут иска интернет. Изтеглете го преди тръгване.|Няма интернет. Върнете се на маршрута, {d}|Карта, паркинги и душове за цялата страна. Маршрута изтеглете отделно, преди тръгване.|Спря. Натиснете пак и продължава.
Заемете дясната лента|Заемете десните {n} ленти|Заемете лявата лента|Заемете левите {n} ленти|Останете в средата|не е сигурно дали има|Вход за камиони
Такса|В брой|Карта|В брой или карта|Таксува се автоматично от устройството|лента {l} отдясно|ленти {l} отдясно|около|цена {y}|с устройство {p}|Тунел
Изпрати къде съм|Добави човек от контактите|На някой друг|Тук съм: {l}|Отивам към: {n}. Пристигам около {t}, без почивките.|Това приложение го няма на телефона.|Друго приложение
Изпрати точката|Ела точно тук: {n}|Камионът минава: {v}|Мина превозно средство {v}. Твоето е по-голямо.|Маршрут в Odigon: {l}|На картата: {l}
Камион минава|Камион не може да завие|Наляво|Надясно
AdBlue|шофьорите казват, че има|Тук има душ|Тук няма душ|Да|Не|Пристигане {t}, с почивки {b}. За {v}.|Нова версия. Изтеглете я
Скрита полиция|Предмет на пътя|Забранено за камиони|Автомивка за камиони
Мобилна камера|Моите три бутона|Избери до три. За промяна задръж един от тях на картата.`,
{yes:/^(да|ок|добре|първ|хаиде)/,no:/^(не|отказ|остави)/,two:/втор/,three:/трет/,hr:/след (\d+|един|два|три|четири) час/,n:{един:1,два:2,три:3,четири:4},c:{fix:/авария|сервиз|гум|повреда|монтьор/,hotel:/хотел|мотел/,shower:/душ|къпя|измия/,wc:/тоалетн/,food:/ресторант|храна|ям\b|хапна|гладен/,fuel:/бензин|гориво|дизел|заредя|адблу/,park:/паркинг|паркир|спя|нощув|почивка/},go:/^(?:искам да отида|заведи ме|караи|тръгваме|отиваме)\s+(?:(?:в|във|до|към|за)\s+)*(.+)$/,all:/напред|наблизо|какво има|спирки/}],
tr:["Türkçe","tr-TR",`Nereye?|Şirket, sokak veya posta kodu|Ara|Son gidilen yerler|Haritada bir noktaya basılı da tutabilirsin.|Bulunamadı. Sokak ve şehir ya da posta kodu yaz.|Aranıyor…
Harita|Duraklar|Bildir|Saatler|Dil|Aracın
Başla|Deneme|İptal|Bitir|varış|kaldı|mesafe|Geri al|Sil
Yol aranıyor…|Varış {t}, molalar hariç. Araç: {v}.|Aracının sığacağı bir yol bulunamadı.|Tek rota için çok uzak. Araya bir durak ekle.|Olmadı. Tekrar dene.|İnternet yok. Tekrar dene.|Servis yoğun. Biraz sonra dene.
GPS bekleniyor. Açık mı, kontrol et.|Harita için internet gerekli. Bağlanınca yüklenecek.|Harita açılmıyor. Play Store'dan Android System WebView'ı güncelle.|Rotadan çıktın. Yenisini arıyorum.|Vardın.|Durağına vardın. Sonra devam: {d}.|Durak: {n}. Sonra devam: {d}.|{n}, sonra {d}
{d} sonra {c}|Sığmazsın|Dikkat|Yakınında|Ses açık.|Ses kapalı.|Telefonunda Türkçe ses yok. Yol tarifi ekranda görünür.|Telefonunda ses tanıma yok. Google uygulaması gerekli.
Neye ihtiyacın var?|Şimdi|{h} saat sonra|Burada bir şey bulamadım.|Gitmek için birine dokun.|Boş yer var mı, bilemiyorum.
Park yeri|Duş|Tuvalet|Yemek|Yakıt|Otel
{n} yer|ücretli|ücretsiz|güvenlikli|kamyonlar için|yanında sana uygun park var|Dinlenme yeri
en fazla yükseklik {v} m|en fazla ağırlık {v} t|en fazla uzunluk {v} m|en fazla genişlik {v} m|kamyon giremez|otobüs giremez|tehlikeli madde giremez|kamyon yalnız teslimat için|Geçemezsin
Ne görüyorsun?|Tabelada hangi yükseklik yazıyor?|Şu an olduğun yere konur. Bu sürümde yalnızca sen görürsün.|Eklendi: {x}|İşaretlendi: {t}.|Beni oraya götür
Alçak köprü|Kaza|Trafik|Şerit kapalı|Polis|Kaygan yol|Dönmek için dar|Yol kapalı|Yer var|Park dolu|Hırsızlık var
Ne kullanıyorsun?|Tır|Kamyon|Otobüs|Minibüs veya otomobil
Yükseklik (m)|Ağırlık (t)|Uzunluk (m)|Genişlik (m)|Tehlikeli madde taşıyorum (ADR)|Ücretli yollardan kaçın|Harita her köprüyü ve yasağı bilmez. Yoldaki tabela her zaman önce gelir. Sürerken ekrana dokunma.|Kaydet|Aracın|Kontrol et: {x}|Konumun ve hedefin harita ve rota servislerine gönderilir: {s}.
Vardiyayı başlat|Vardiya başlangıcı {t}|Başladım|Bitirdim|Bu ay|Henüz vardiya yok.|Toplam
Sürüş {t}|Molaya {t}|45 dakika mola ver|Yarım saat sonra mola vermelisin.|Yalnızca uygulama açıkken sayar. Geçerli olan takograftır.
Seni götüreyim mi?|Gidiyoruz.|Tamam.|Sonraki {d} sonra, {n}
m|km|sa|dk
Çukur|Bozuk yol|Yol çalışması|Duran araç
Sürerken diğer sürücüler beni haritada görsün, ben de onları göreyim|Hâlâ orada|Artık yok|Şu an olduğun yere konur ve bütün sürücüler görür.|Uzun bekleme (sınır, feribot)|K,D,G,B|Yarım saat sonra mola vermelisin. {x}.
Arıza|Ara|Beni en yakına götür|Hepsi|Ücretsiz|Ücretli|genelde ücretsiz|ücreti bilinmiyor
{c}: kamyon yasağı {w}|Yolda yakalar|bazı eyaletlerde|belirli yollarda|gece yasağı|ADR için|Başka yerel veya geçici yasaklar eksik olabilir.
{v} kategorisi tünel, yüküne kapalı|ADR evrakındaki tünel kodu|Yüküne kapalı tünellerden kaçınır|Düşük emisyon bölgesinden geçiyor: {n}. Girebilir misin, kontrol et.|Kuvvetli rüzgâr, {v} km/sa'e kadar|Kar|Buz tehlikesi|Kış lastiklerini ve zincirleri kontrol et.|dizel {v} €|Sor|Araç
Trafik ışığı|Kırmızı|Yeşil
İnternetsiz|İnternetsiz kullanım için indir|İndirildi. İnternetsiz çalışır.|Ülkeler|Rotalarım|İndir|Daha fazla ayrıntı|İnternet yok. Kayıtlı rota kullanılıyor|Yeni rota için internet gerekir. Yola çıkmadan indirin.|İnternet yok. Rotaya dönün, {d}|Tüm ülkenin haritası, parkları ve duşları. Rotayı ayrıca, yola çıkmadan indirin.|Durdu. Devam etmek için tekrar basın.
Sağ şeridi kullanın|Sağdaki {n} şeridi kullanın|Sol şeridi kullanın|Soldaki {n} şeridi kullanın|Ortada kalın|olup olmadığı kesin değil|Kamyon girişi
Ücret|Nakit|Kart|Nakit veya kart|Geçiş cihazından otomatik alınır|sağdan {l}. şerit|sağdan {l}. şeritler|yaklaşık|{y} fiyatı|cihazla {p}|Tünel
Konumumu gönder|Rehberden kişi ekle|Başka birine|Buradayım: {l}|Gidiyorum: {n}. Varış {t} civarı, molalar hariç.|Bu uygulama telefonda yok.|Başka uygulama
Bu noktayı gönder|Tam buraya gel: {n}|Kamyon sığar: {v}|{v} ölçülerinde araç geçti. Seninki daha büyük.|Odigon'da rota: {l}|Haritada: {l}
Kamyon geçer|Kamyon dönemez|Sol|Sağ
AdBlue|şoförler var diyor|Burada duş var|Burada duş yok|Evet|Hayır|Varış {t}, molalar {b} dahil. {v} için.|Yeni sürüm. İndirin
Gizli polis|Yolda cisim|Kamyon giremez|Kamyon yıkama
Mobil radar|Üç düğmem|En fazla üç tane seç. Değiştirmek için haritada birini basılı tut.`,
{yes:/^(evet|tamam|olur|ilk|birinci|hadi)/,no:/^(hayır|hayir|iptal|yok|bosver)/,two:/ikinci/,three:/ucuncu/,hr:/(\d+|bir|iki|uc|dort) saat/,n:{bir:1,iki:2,uc:3,dort:4},c:{fix:/ariza|arıza|tamir|lastik|servis/,hotel:/otel|motel/,shower:/dus\b|duş|yıkan|banyo/,wc:/tuvalet|wc|lavabo/,food:/restoran|yemek|lokanta|acık|aciktim/,fuel:/benzin|mazot|yakıt|yakit|dizel|adblue/,park:/park|uyu|gece|mola|dinlen/},go:/^(?:beni|git|hadi)\s+(.+?)(?:\s+(?:gotur|gidelim))?$/,all:/ileride|yakın|yakin|ne var|durak/}],
uk:["Українська","uk-UA",`Куди їдеш?|Фірма, вулиця або індекс|Шукати|Останні місця|Можна також утримувати точку на карті.|Нічого не знайдено. Напиши вулицю й місто або індекс.|Шукаю…
Карта|Зупинки|Повідомити|Години|Мова|Твій транспорт
Їдьмо|Проба|Скасувати|Кінець|прибуття|лишилося|відстань|Скасувати|Видалити
Шукаю маршрут…|Прибуття {t}, без перерв. Для {v}.|Немає маршруту, де пройде твій транспорт.|Задалеко для одного маршруту. Додай зупинку.|Не вийшло. Спробуй ще раз.|Немає інтернету. Спробуй ще раз.|Сервіс перевантажений. Спробуй за хвилину.
Чекаю GPS. Перевір, чи він увімкнений.|Карті потрібен інтернет. Вона завантажиться, коли буде зв'язок.|Карта не відкривається. Онови Android System WebView у Play Store.|Ти з'їхав з маршруту. Шукаю інший.|Ти на місці.|Ти на зупинці. Далі: {d}.|Зупинка: {n}. Далі: {d}.|{n}, потім {d}
{c} через {d}|Не пройдеш|Увага|Поруч|Голос увімкнено.|Голос вимкнено.|У телефоні немає українського голосу. Вказівки видно на екрані.|У телефоні немає розпізнавання мови. Потрібен застосунок Google.
Що тобі потрібно?|Зараз|Через {h} год|Тут нічого не знайдено.|Торкнись місця, щоб поїхати.|Не знаю, чи є вільне місце.
Парковка|Душ|Туалет|Їжа|Пальне|Готель
місць: {n}|платна|безкоштовна|охороняється|для вантажівок|поруч є парковка для тебе|Місце відпочинку
висота до {v} м|вага до {v} т|довжина до {v} м|ширина до {v} м|вантажівкам заборонено|автобусам заборонено|небезпечні вантажі заборонено|вантажівки лише для доставки|Не проїдеш
Що бачиш?|Яка висота на знаку?|Позначиться там, де ти зараз. У цій версії це бачиш тільки ти.|Додано: {x}|Позначено {t}.|Веди туди
Низький міст|Аварія|Затор|Смугу закрито|Поліція|Слизько|Завузько для повороту|Дорогу закрито|Є місця|Парковка повна|Тут крадуть
Що водиш?|Фура|Вантажівка|Автобус|Бус або авто
Висота (м)|Вага (т)|Довжина (м)|Ширина (м)|Вожу небезпечні вантажі (ADR)|Уникати платних доріг|Карта не знає всіх мостів і заборон. Дорожній знак завжди головніший. Не торкайся екрана за кермом.|Зберегти|Твій транспорт|Перевір: {x}|Твоє місце й ціль надсилаються сервісам карти й маршруту: {s}.
Почати зміну|Зміна з {t}|Починаю|Закінчив|Цей місяць|Змін ще немає.|Разом
За кермом {t}|Перерва через {t}|Зроби перерву 45 хвилин|За пів години потрібна перерва.|Рахує лише поки застосунок працює. Правильний час на тахографі.
Відвезти тебе туди?|Їдьмо.|Добре.|Наступне через {d}, {n}
м|км|год|хв
Яма|Погана дорога|Дорожні роботи|Зупинене авто
Інші водії бачать мене на карті, коли я їду, а я бачу їх|Ще там|Вже немає|Позначиться там, де ти зараз, і побачать усі водії.|Довге чекання (кордон, пором)|Пн,Сх,Пд,Зх|За пів години потрібна перерва. {x}.
Поломка|Подзвонити|Веди до найближчого|Усі|Безкоштовні|Платні|зазвичай безкоштовно|невідомо, чи платно
{c}: заборона для вантажівок {w}|Застане тебе в дорозі|у деяких землях|на окремих дорогах|нічна заборона|для ADR|Інших місцевих чи тимчасових заборон може не бути.
тунель категорії {v}, закритий для твого вантажу|Код тунелю в документах ADR|Оминає тунелі, закриті для твого вантажу|Проїзд через зону низьких викидів: {n}. Перевір, чи можна в'їхати.|Сильний вітер, до {v} км/год|Сніг|Ризик ожеледиці|Перевір зимові шини та ланцюги.|дизель {v} €|Спитай|Авто
Світлофор|Червоне|Зелене
Без інтернету|Завантажити для роботи без інтернету|Завантажено. Працює без інтернету.|Країни|Мої маршрути|Завантажити|Більше деталей|Немає інтернету. Використовую збережений маршрут|Для нового маршруту потрібен інтернет. Завантажте його перед виїздом.|Немає інтернету. Поверніться на маршрут, {d}|Карта, стоянки та душі всієї країни. Маршрут завантажте окремо, перед виїздом.|Зупинилося. Натисніть ще раз, і продовжиться.
Займіть праву смугу|Тримайтеся праворуч, смуг: {n}|Займіть ліву смугу|Тримайтеся ліворуч, смуг: {n}|Залишайтеся посередині|невідомо, чи є|В'їзд для вантажівок
Плата|Готівка|Картка|Готівка або картка|Списується автоматично з пристрою|смуга {l} справа|смуги {l} справа|близько|ціна {y}|з пристроєм {p}|Тунель
Надіслати, де я|Додати людину з контактів|Комусь іншому|Я тут: {l}|Їду до: {n}. Прибуду близько {t}, без перерв.|Цього застосунку немає в телефоні.|Інший застосунок
Надіслати точку|Приїдь саме сюди: {n}|Вантажівка проходить: {v}|Проїхав транспорт {v}. Твій більший.|Маршрут в Odigon: {l}|На карті: {l}
Вантажівка проїде|Вантажівка не поверне|Ліворуч|Праворуч
AdBlue|водії кажуть, що є|Тут є душ|Тут немає душу|Так|Ні|Прибуття {t}, з перервами {b}. Для {v}.|Нова версія. Завантажте
Прихована поліція|Предмет на дорозі|Вантажівкам заборонено|Мийка вантажівок
Мобільна камера|Мої три кнопки|Вибери до трьох. Щоб змінити, утримуй одну з них на карті.`,
{yes:/^(так|ок|добре|перш|давай)/,no:/^(ні|ни|нет|скасу|лиши)/,two:/друг/,three:/трет/,hr:/через (\d+|годину|дві|дви|три|чотири)/,n:{годину:1,дві:2,дви:2,три:3,чотири:4},c:{fix:/поломк|ремонт|сервіс|сервис|шин|зламав/,hotel:/готел|мотел/,shower:/душ|помит/,wc:/туалет/,food:/ресторан|їсти|исти|їжа|ижа|поїсти|поисти|голодн/,fuel:/пальн|бензин|заправ|дизел|солярк/,park:/паркувал|парков|спати|ночів|ночив|перерв|відпочи|видпочи/},go:/^(?:хочу поїхати|хочу поихати|веди|їдьмо|идьмо|відвези мене|видвези мене)\s+(?:(?:в|у|до|на)\s+)*(.+)$/,all:/попереду|поруч|що є|зупинки/}]
};
const K=KEYS.split("\n").map(r=>r.split("|"));let cur=null,D={};
const flat=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ς/g,"σ").replace(/[;?!.,¿¡]/g," ").replace(/\s+/g," ").trim();
function table(c){const o={};L[c][2].split("\n").forEach((r,i)=>r.split("|").forEach((v,j)=>o[K[i][j]]=v));return o}
const X24={"el": {"noover": "Όχι προσπέραση", "maperr": "Λάθος στον χάρτη", "fbk": "Πες τη γνώμη σου", "fbkp": "Τι σου αρέσει, τι λείπει, τι δεν δουλεύει;", "mapp": "Τι είναι λάθος εδώ; Π.χ. «η γέφυρα είναι 3,8»", "fsend": "Στείλε", "fthx": "Στάλθηκε. Ευχαριστούμε!", "fanon": "Το διαβάζει ο δημιουργός του Odigon, χωρίς το όνομά σου."}, "en": {"noover": "No overtaking", "maperr": "Map is wrong", "fbk": "Give your opinion", "fbkp": "What do you like, what is missing, what does not work?", "mapp": "What is wrong here? E.g. “the bridge is 3.8”", "fsend": "Send", "fthx": "Sent. Thank you!", "fanon": "The maker of Odigon reads it, without your name."}, "nl": {"noover": "Inhaalverbod", "maperr": "Fout op de kaart", "fbk": "Geef je mening", "fbkp": "Wat vind je goed, wat ontbreekt, wat werkt niet?", "mapp": "Wat klopt hier niet? Bijv. “de brug is 3,8”", "fsend": "Versturen", "fthx": "Verstuurd. Bedankt!", "fanon": "De maker van Odigon leest het, zonder je naam."}, "de": {"noover": "Überholverbot", "maperr": "Fehler in der Karte", "fbk": "Deine Meinung", "fbkp": "Was gefällt dir, was fehlt, was geht nicht?", "mapp": "Was stimmt hier nicht? Z. B. „die Brücke ist 3,8“", "fsend": "Senden", "fthx": "Gesendet. Danke!", "fanon": "Der Entwickler von Odigon liest es, ohne deinen Namen."}, "fr": {"noover": "Dépassement interdit", "maperr": "Erreur sur la carte", "fbk": "Donne ton avis", "fbkp": "Qu’est-ce qui te plaît, manque ou ne marche pas ?", "mapp": "Qu’est-ce qui est faux ici ? Ex. « le pont fait 3,8 »", "fsend": "Envoyer", "fthx": "Envoyé. Merci !", "fanon": "Le créateur d’Odigon le lit, sans ton nom."}, "es": {"noover": "Prohibido adelantar", "maperr": "Error en el mapa", "fbk": "Danos tu opinión", "fbkp": "¿Qué te gusta, qué falta, qué no funciona?", "mapp": "¿Qué está mal aquí? P. ej. «el puente es 3,8»", "fsend": "Enviar", "fthx": "Enviado. ¡Gracias!", "fanon": "Lo lee el creador de Odigon, sin tu nombre."}, "it": {"noover": "Divieto di sorpasso", "maperr": "Errore sulla mappa", "fbk": "Dicci la tua", "fbkp": "Cosa ti piace, cosa manca, cosa non funziona?", "mapp": "Cosa è sbagliato qui? Es. «il ponte è 3,8»", "fsend": "Invia", "fthx": "Inviato. Grazie!", "fanon": "Lo legge il creatore di Odigon, senza il tuo nome."}, "pl": {"noover": "Zakaz wyprzedzania", "maperr": "Błąd na mapie", "fbk": "Napisz opinię", "fbkp": "Co ci się podoba, czego brakuje, co nie działa?", "mapp": "Co się tu nie zgadza? Np. „most ma 3,8”", "fsend": "Wyślij", "fthx": "Wysłano. Dziękujemy!", "fanon": "Czyta to twórca Odigon, bez twojego imienia."}, "ro": {"noover": "Depășire interzisă", "maperr": "Greșeală pe hartă", "fbk": "Spune-ți părerea", "fbkp": "Ce îți place, ce lipsește, ce nu merge?", "mapp": "Ce e greșit aici? De ex. „podul are 3,8”", "fsend": "Trimite", "fthx": "Trimis. Mulțumim!", "fanon": "Citește creatorul Odigon, fără numele tău."}, "lt": {"noover": "Lenkti draudžiama", "maperr": "Klaida žemėlapyje", "fbk": "Parašyk nuomonę", "fbkp": "Kas patinka, ko trūksta, kas neveikia?", "mapp": "Kas čia neteisinga? Pvz., „tiltas 3,8“", "fsend": "Siųsti", "fthx": "Išsiųsta. Ačiū!", "fanon": "Skaito Odigon kūrėjas, be tavo vardo."}, "bg": {"noover": "Забранено изпреварване", "maperr": "Грешка в картата", "fbk": "Кажи мнението си", "fbkp": "Какво ти харесва, какво липсва, какво не работи?", "mapp": "Какво е грешно тук? Напр. „мостът е 3,8“", "fsend": "Изпрати", "fthx": "Изпратено. Благодарим!", "fanon": "Чете го създателят на Odigon, без името ти."}, "tr": {"noover": "Sollama yasak", "maperr": "Haritada hata", "fbk": "Görüşünü yaz", "fbkp": "Neyi beğendin, ne eksik, ne çalışmıyor?", "mapp": "Burada ne yanlış? Örn. “köprü 3,8”", "fsend": "Gönder", "fthx": "Gönderildi. Teşekkürler!", "fanon": "Odigon’un yapımcısı okur, adın görünmez."}, "uk": {"noover": "Обгін заборонено", "maperr": "Помилка на карті", "fbk": "Напиши свою думку", "fbkp": "Що подобається, чого бракує, що не працює?", "mapp": "Що тут не так? Напр. «міст 3,8»", "fsend": "Надіслати", "fthx": "Надіслано. Дякуємо!", "fanon": "Читає автор Odigon, без твого імені."}};
const set=c=>{cur=L[c]?c:"en";D={...X24.en,...X24[cur],...table(cur)}};
const t=(k,v)=>{let s=D[k];if(s==null)return k;if(v)for(const q in v)s=s.split("{"+q+"}").join(v[q]);return s};
const num=n=>cur==="en"?String(n):String(n).replace(".",",");
let mi=false;const km=m=>mi?window.UK.km(m):m<950?Math.max(10,Math.round(m/(m<300?10:50))*(m<300?10:50))+" "+D.m:m<9950?num((m/1000).toFixed(1))+" "+D.km:Math.round(m/1000)+" "+D.km;
// Για τη φωνή: στρογγυλά νούμερα
const cname=c=>{if(c==="NL"&&cur==="el")return"Ολλανδία";try{return new Intl.DisplayNames([cur],{type:"region"}).of(c)}catch{return c}};
const say=m=>{if(mi)return window.UK.say(m);const el=cur==="el";if(m<950)return Math.max(50,Math.round(m/50)*50)+(el?" μέτρα":" "+D.m);const k=m<3000?Math.round(m/100)/10:Math.round(m/500)/2;return el?(k===1?"1 χιλιόμετρο":num(k)+" χιλιόμετρα"):num(k)+" "+D.km};
const dur=s=>{const m=Math.max(0,Math.round(s/60)),h=Math.floor(m/60);return h?h+" "+D.h+" "+String(m%60).padStart(2,"0")+" "+D.min:m+" "+D.min};
function ask(s,waiting){
  const V=L[cur][3],q=flat(s);
  if(waiting){if(V.no.test(q))return{no:1};const i=V.two.test(q)?1:V.three.test(q)?2:V.yes.test(q)?0:-1;if(i>=0)return{yes:i}}
  const h=q.match(V.hr),hr=h?V.n[h[1]]||parseFloat(h[1].replace(" ","."))||0:0;
  for(const k in V.c)if(V.c[k].test(q))return{cat:k,hr};
  const d=q.match(V.go);if(d){const w=s.trim().split(/\s+/),n=d[1].split(" ").length;return{go:(cur==="tr"?d[1].replace(/['’]?(?:ya|ye|a|e)$/,""):w.slice(-n).join(" ")).replace(/[;?!.,]+$/,"")}}
  if(V.all.test(q))return{all:1,hr};
  return{go:s.trim(),raw:1}; // raw: δεν κατάλαβα εντολή, το παίρνω για όνομα μέρους
}
// Η μηχανή διαδρομών δεν μιλάει λιθουανικά, οπότε οι οδηγίες φτιάχνονται εδώ.
const LTM={4:"Atvykote į tikslą",5:"Tikslas dešinėje",6:"Tikslas kairėje",9:"Sukite šiek tiek dešinėn",10:"Sukite dešinėn",11:"Staigiai sukite dešinėn",12:"Apsisukite",13:"Apsisukite",14:"Staigiai sukite kairėn",15:"Sukite kairėn",16:"Sukite šiek tiek kairėn",18:"Įvažiuokite dešinėje",19:"Įvažiuokite kairėje",20:"Išvažiuokite dešinėje",21:"Išvažiuokite kairėje",23:"Laikykitės dešinės",24:"Laikykitės kairės",25:"Įsiliekite į eismą",37:"Įsiliekite į eismą",38:"Įsiliekite į eismą",27:"Išvažiuokite iš žiedo",28:"Įvažiuokite į keltą",29:"Išvažiuokite iš kelto"};
const fixm=m=>{if(cur!=="lt")return m;const n=(m.street_names||[])[0],x=(m.type===26?"Žiede "+(m.roundabout_exit_count||1)+"-as išvažiavimas":LTM[m.type]||"Važiuokite tiesiai")+(n?", "+n:"");return{...m,instruction:x+".",verbal_transition_alert_instruction:x+".",verbal_pre_transition_instruction:x+"."}};
window.I={get mi(){return mi},set mi(x){mi=!!x},fixm,cname,get route(){return cur==="lt"?"en-GB":L[cur][1]},L,K,set,t,num,km,say,dur,ask,table,get cur(){return cur},get code(){return L[cur][1]}};
})();
