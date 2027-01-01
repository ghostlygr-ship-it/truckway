/* Το βιβλίο των δρόμων: τι ξέρω και τι ΔΕΝ ξέρω για κάθε κομμάτι της διαδρομής.
   Όρια, στενά και χωριά βγαίνουν από την ίδια απάντηση: κάθε δρόμος ζητιέται μία φορά, για όλους τους ελέγχους και όλες τις εναλλακτικές.
   Πρώτα το κινητό, μετά τα δικά μας αρχεία (αν υπάρχουν), τελευταίοι οι δημόσιοι server. Κομμάτι χωρίς απάντηση μένει «δεν το ξέρω», ποτέ «εντάξει». */
(function(){
const N=()=>window.Nav,CELL=.1,OLD=7*864e5,DEAD=180*864e5,PTS=600,FAR=30000,END=6000,MAXC=30,IXW=[3e4,6e4,12e4,3e5,6e5];
const TAG=/^(highway|lanes|maxspeed(:type|:hgv)?|source:maxspeed|zone:traffic|junction|service|hazmat:adr_tunnel_cat|motorroad)$/;
const k1=p=>p[0].toFixed(5)+","+p[1].toFixed(5),key=(a,b)=>{const x=k1(a),y=k1(b);return x<y?x+";"+y:y+";"+x};
const cell=p=>Math.floor(p[0]/CELL)+"_"+Math.floor(p[1]/CELL);
// Τα κομμάτια που ελέγχονται: όχι αυτοκινητόδρομος, όχι πλοίο
const ferry=m=>m.type===28||m.type===29||m.travel_type==="ferry";
function segs(r){if(r.sg)return r.sg;const o=[];for(const m of r.mans){if(m.highway||ferry(m)||!(m.j>m.i))continue;for(let i=m.i;i<m.j;i++){const a=r.pts[i],b=r.pts[i+1];if(!b||r.cum[i+1]-r.cum[i]<.5)continue;o.push({k:key(a,b),a:r.cum[i],b:r.cum[i+1],i,c:cell([(a[0]+b[0])/2,(a[1]+b[1])/2])})}}return r.sg=o}
// Λιγότερα σημεία στην ερώτηση: ό,τι απέχει ως 3 μέτρα από την ευθεία περισσεύει
function thin(P){if(P.length<3)return P;const c=Math.cos(P[0][1]*Math.PI/180)*111195,K=111195,keep=new Uint8Array(P.length);keep[0]=keep[P.length-1]=1;const S=[[0,P.length-1]];while(S.length){const[a,b]=S.pop();const dx=(P[b][0]-P[a][0])*c,dy=(P[b][1]-P[a][1])*K,L=Math.hypot(dx,dy);let m=3,at=-1;for(let i=a+1;i<b;i++){const x=(P[i][0]-P[a][0])*c,y=(P[i][1]-P[a][1])*K,t=L?Math.max(0,Math.min(1,(x*dx+y*dy)/L/L)):0,d=Math.hypot(x-t*dx,y-t*dy);if(d>m){m=d;at=i}}if(at>0){keep[at]=1;S.push([a,at],[at,b])}}return P.filter((_,i)=>keep[i])}
const query=L=>`[out:json][timeout:25];(${L.map(l=>`way["highway"]["highway"!~"^(footway|cycleway|path|pedestrian|steps|construction|proposed|corridor|bridleway|platform|motorway)$"](around:10,${l.map(p=>p[1].toFixed(5)+","+p[0].toFixed(5)).join(",")});`).join("")});out tags geom 2500;`;
const tags=(t,K)=>{const o={};for(const k in t)if(K(k)||TAG.test(k)||/^overtaking/.test(k))o[k]=t[k];return o};
function dec(s){const o=[];let i=0,x=0,y=0;const v=()=>{let r=0,h=0,b;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<h;h+=5}while(b>=32);return r&1?~(r>>1):r>>1};while(i<s.length){y+=v();x+=v();o.push([x/1e5,y/1e5])}return o}
/* ask(ερώτηση, σειρά) ρωτάει τους δημόσιους server, file(όνομα) τα δικά μας αρχεία, get/put ο χώρος στο κινητό */
function make({ask,get,put,file,keep,now=Date.now}){let mem=0,seen=new Map,ways=new Map,cells={},ver=0,ix=null;const wc=new Map,use=new Map;
  // Η μνήμη κρατάει τα τετράγωνα αυτής της διαδρομής και ως 30 πρόσφατα. Τα παλιότερα μένουν στο κινητό και ξαναδιαβάζονται όταν χρειαστούν: η εφαρμογή τρέχει μέρες χωρίς να κλείσει
  function prune(K){const L=Object.keys(cells);if(L.length<=MAXC)return;for(const c of L.filter(c=>!K.has(c)).sort((a,b)=>(use.get(a)||0)-(use.get(b)||0)).slice(0,L.length-MAXC)){const I=wc.get(c);wc.delete(c);delete cells[c];use.delete(c);if(I)for(const i of I){let o=false;for(const S of wc.values())if(S.has(i)){o=true;break}if(!o)ways.delete(i)}}}
  const addW=(w,c)=>{const o=ways.get(w.i);if(!o||w.at>=o.at)ways.set(w.i,w);if(!wc.has(c))wc.set(c,new Set);wc.get(c).add(w.i)};
  async function load(r){const A=new Set(segs(r).map(s=>s.c)),n1=now();for(const c of A)use.set(c,n1);const C=[...A].filter(c=>!cells[c]);for(const c of C){const e=cells[c]={s:{},f:0};let x=null;try{x=mem?null:await get("rb"+c)}catch{}
      if(x&&x.s){const n=now();for(const k in x.s)if(n-x.s[k]<DEAD){e.s[k]=x.s[k];if(!(seen.get(k)>x.s[k]))seen.set(k,x.s[k])}for(const w of x.w)addW(w,c);if(x.f){e.f=x.f;e.n=x.n||[]}ver++}}
    if(file)await files(r);prune(A)}
  // Δικό μας αρχείο: όλο το τετράγωνο μαζί. Αν δεν έρθει, μένουν οι δημόσιοι server
  let idx=null,ixT=0,ixF=0;async function files(r){const n0=now();if(!idx&&n0-ixT>IXW[Math.min(Math.max(ixF-1,0),4)]||idx&&n0-ixT>864e5){ixT=n0;try{const j=await file("index.json");if(j&&j.cells){idx=j;ixF=0}else ixF++}catch{ixF++}}if(!idx||!idx.cells)return;
    // Τα κοντινά πρώτα, τέσσερα μαζί, ως 25 δευτερόλεπτα και ως τρεις αποτυχίες: ό,τι δεν πρόλαβε το ρωτάει στους δημόσιους server και το ξαναζητάει την επόμενη φορά
    const L=[...new Set(segs(r).map(s=>s.c))].filter(c=>{const e=cells[c],t=idx.cells[c];return e&&t&&e.f<t});if(!L.length)return;let i=0,bad=0;
    const one=async()=>{while(i<L.length&&bad<3&&now()-n0<25000){const c=L[i++],t=idx.cells[c];try{const j=await file(c+".json"),e=cells[c];if(!j||j.v!==1||!Array.isArray(j.w)){bad++;continue}if(!e)continue;for(const w of j.w)addW({i:w[0],t:j.t[w[1]],g:dec(w[2]),at:t},c);for(const w of j.o||[])addW({i:w[0],t:w[1],g:dec(w[2]),at:t},c);e.n=j.n||[];e.f=t;ver++;save(c)}catch{bad++}}};
    await Promise.all([one(),one(),one(),one()])}
  const age=s=>{const t=seen.get(s.k)||0,f=(cells[s.c]||{}).f||0;return Math.max(t,f)};
  // Μέτρα που δεν ξέρω, από ένα σημείο και πέρα, και πού αρχίζουν
  function known(r,from=0,to=1/0){let m=0,at=null,tot=0;for(const s of segs(r)){if(s.b<=from||s.a>=to)continue;const l=s.b-s.a;tot+=l;if(!age(s)){m+=l;if(at===null)at=s.a}}return{m,at,tot,ok:m<=30}}
  // Το επόμενο κομμάτι που θα ζητηθεί: τα πρώτα 30 χιλιόμετρα, μετά το τέλος, μετά τα υπόλοιπα, στο τέλος όσα πάλιωσαν
  function next(r,from,part){const n=now(),A=segs(r).filter(s=>s.b>from),miss=A.filter(s=>!age(s)),L=miss.filter(s=>s.a<from+FAR),E=miss.filter(s=>s.a>=r.len-END);let S=L.length?L:E.length?E:part?[]:miss.length?miss:A.filter(s=>n-age(s)>OLD);if(!S.length)return null;
    const o=[],G=[];let c=0,a0=S[0].a;for(const s of S){const l=G[G.length-1];if(s.a-a0>FAR)break;if(l&&l.i1===s.i&&s.i>0)l.i1=s.i+1;else{if(c>PTS)break;G.push({i0:s.i,i1:s.i+1})}c++;o.push(s);if(c>PTS*4)break}
    return{s:o,l:G.map(g=>thin(r.pts.slice(g.i0,g.i1+1)))}}
  async function save(c){const e=cells[c];if(!e||mem)return;try{await put("rb"+c,{t:now(),s:e.s,f:e.f,n:e.n,w:[...(wc.get(c)||[])].map(i=>ways.get(i)).filter(Boolean)});if(!ix)ix=await get("rbix")||{};ix[c]=now();const L=Object.keys(ix);if(L.length>160)for(const k of L.sort((a,b)=>ix[a]-ix[b]).slice(0,L.length-130)){delete ix[k];put("rb"+k,null)}put("rbix",ix)}catch{}}
  /* Μία ερώτηση. true: κάτι έμαθα, false: δεν χρειαζόταν. Μισή ή άδεια απάντηση είναι λάθος, όχι «καθαρός δρόμος» */
  const busy=new WeakMap;async function learn(r,from=0,p=1,part=false){const q=next(r,from,part);if(!q)return false;const j=await ask(query(q.l),p),E=((j||{}).elements||[]).filter(e=>e.geometry&&(e.tags||{}).highway);if(j.remark||!E.length)throw Error("busy");const t=now(),C=new Set(q.s.map(s=>s.c));
    const W=E.map(e=>({i:e.id,t:tags(e.tags,keep),g:e.geometry.filter(Boolean).map(z=>[+z.lon.toFixed(5),+z.lat.toFixed(5)]),at:t})).filter(w=>w.g.length>1);
    for(const w of W){const H=new Set(w.g.map(cell));let hit=0;for(const c of C)if(H.has(c)){addW(w,c);hit=1}if(!hit)addW(w,q.s[0].c)}
    for(const s of q.s){seen.set(s.k,t);const e=cells[s.c]||(cells[s.c]={s:{},f:0});e.s[s.k]=t}ver++;for(const c of C)save(c);return true}
  // Οι δρόμοι της διαδρομής, όπως τους θέλουν οι έλεγχοι
  function roads(r){const I=new Set;for(const c of new Set(segs(r).flatMap(s=>{const p=r.pts[s.i],q=r.pts[s.i+1];return[s.c,cell(p),cell(q)]})))for(const i of wc.get(c)||[])I.add(i);return[...I].map(i=>ways.get(i)).filter(Boolean)}
  // Γύρω από ένα σημείο, στη μορφή που απαντάει ο χάρτης: δρόμοι, τέλος δρόμου, πλατείες στροφής. null: δεν έχω δικό μας αρχείο εκεί
  function around(p,m){const c=cell(p),e=cells[c];if(!e||!e.f||!e.n)return null;const D=N().dist,o=[];for(const i of wc.get(c)||[]){const w=ways.get(i);if(w&&w.t.highway&&w.g.some(q=>D(q,p)<m))o.push({type:"way",id:i,tags:w.t,geometry:w.g.map(q=>({lon:q[0],lat:q[1]}))})}for(const[k,x,y,t]of e.n)if((k==="d"||k==="t")&&D([x,y],p)<m)o.push({type:"node",lon:x,lat:y,tags:k==="d"?{noexit:"yes"}:{highway:"turning_circle",...(t||{})}});return o}
  return{around,load,known,next,learn,roads,// Για δοκιμές: ξεχνάει τα πάντα και δεν ξαναδιαβάζει από το κινητό
  clear(){mem=1;seen=new Map;ways=new Map;cells={};wc.clear();use.clear();idx=null;ixT=0;ixF=0;ver++},get size(){return[Object.keys(cells).length,ways.size]},get ver(){return ver}}}
const T={ // 0 στην οθόνη και στη φωνή, μία φορά
el:"Δεν μπόρεσα να ελέγξω τα στενά σε όλη τη διαδρομή. Συνεχίζω να προσπαθώ, πρόσεχε τις πινακίδες",en:"I could not check the narrow roads on the whole route. I keep trying, watch the signs",nl:"Ik kon de smalle wegen niet op de hele route controleren. Ik blijf het proberen, let op de borden",de:"Ich konnte die engen Straßen nicht auf der ganzen Strecke prüfen. Ich versuche es weiter, achte auf die Schilder",fr:"Je n'ai pas pu vérifier les routes étroites sur tout le trajet. Je continue d'essayer, regarde les panneaux",es:"No he podido comprobar las calles estrechas en toda la ruta. Sigo intentándolo, atento a las señales",it:"Non ho potuto controllare le strade strette su tutto il percorso. Continuo a provare, attento ai cartelli",pl:"Nie udało się sprawdzić wąskich dróg na całej trasie. Próbuję dalej, patrz na znaki",ro:"Nu am putut verifica drumurile înguste pe tot traseul. Încerc în continuare, atenție la indicatoare",lt:"Nepavyko patikrinti siaurų kelių visame maršrute. Bandau toliau, stebėk ženklus",bg:"Не успях да проверя тесните пътища по целия маршрут. Продължавам да опитвам, гледай знаците",tr:"Rotanın tamamında dar yolları kontrol edemedim. Denemeye devam ediyorum, tabelalara dikkat et",uk:"Не вдалося перевірити вузькі дороги на всьому маршруті. Пробую далі, стеж за знаками"};
const x=()=>T[window.I.cur]||T.en,WAIT=[15,40,90,180,300];
window.Book={make,segs,thin,query,dec,key,cell,CELL,x,T,WAIT};
})();
