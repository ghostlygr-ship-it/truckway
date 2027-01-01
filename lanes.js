// Λωρίδες και πινακίδες στις διχάλες. Από τα στοιχεία turn:lanes, lanes και destination του OpenStreetMap.
(function(){
const FORK={17:"S",18:"R",19:"L",20:"R",21:"L",22:"S",23:"R",24:"L"},TURN={9:"R",10:"R",11:"R",14:"L",15:"L",16:"L"};
const side=m=>FORK[m.type]||TURN[m.type]||"";
const WANT={9:["slight_right","right"],10:["right","slight_right","sharp_right"],11:["sharp_right","right"],14:["sharp_left","left"],15:["left","slight_left","sharp_left"],16:["slight_left","left"],R:["slight_right","right","next_right","slide_right"],L:["slight_left","left","next_left","slide_left"],S:["through"]};
const ONE=t=>t.oneway==="yes"||t.oneway==="1"||/^motorway/.test(t.highway||"")&&t.oneway!=="no"||t.junction==="roundabout";
const HW='["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential)(_link)?$"]';
function query(r,l){const N=window.Nav,f=p=>p[1].toFixed(5)+","+p[0].toFixed(5);return`[out:json][timeout:40];(${l.map(m=>{const a=[];for(let x=Math.max(0,m.at-450);x<m.at;x+=50)a.push(f(N.at(r,x).p));a.push(f(N.at(r,m.at).p),f(N.at(r,Math.min(r.len,m.at+40)).p));return`way${HW}(around:9,${a.join(",")});`}).join("")});out tags geom;`}
// Τιμή για την κατεύθυνση που οδηγώ
const val=(t,k,fwd)=>ONE(t)?t[k]||t[k+":forward"]:t[k+(fwd?":forward":":backward")];
const cnt=(t,fwd)=>{const u=val(t,"turn:lanes",fwd);if(u!=null)return u.split("|").length;const n=parseInt(ONE(t)?t.lanes:t[fwd?"lanes:forward":"lanes:backward"]);return n>0&&n<9?n:0};
const list=s=>String(s||"").split(";").map(x=>x.trim()).filter(x=>x&&!/^(none|no)$/.test(x));
const ref=s=>list(s).map(x=>x.replace(/^([A-Z]+)\s+(\d)/,"$1$2"));
const uniq=a=>[...new Set(a)];
function build(els,r,m){
  const N=window.Nav,sd=side(m);if(!sd)return null;const J=r.pts[m.i],fork=!!FORK[m.type],back=N.at(r,m.at-25).dir;
  const W=els.filter(e=>e.type==="way"&&e.geometry&&e.geometry.length>1&&e.tags).map(e=>({t:e.tags,g:e.geometry.map(p=>[p.lon,p.lat])}));
  const run=(w,a,b)=>{let lo=null,hi=null,n=0;const g=[];for(let i=0;i<w.g.length;i++){if(i){const d=N.dist(w.g[i-1],w.g[i]),k=Math.min(150,Math.floor(d/10));for(let q=1;q<=k;q++)g.push([w.g[i-1][0]+(w.g[i][0]-w.g[i-1][0])*q/(k+1),w.g[i-1][1]+(w.g[i][1]-w.g[i-1][1])*q/(k+1)])}g.push(w.g[i])}
    for(const p of g){const s=N.snap(r,p,a,b);if(s.off>7||s.along<=a||s.along>=b&&b<r.len&&N.dist(p,N.at(r,b).p)>7)continue;if(lo==null)lo=hi=s.along,n=1;else{if(!n.f)n={f:s.along>lo?1:-1};lo=Math.min(lo,s.along);hi=Math.max(hi,s.along)}}
    return lo!=null&&hi-lo>8?{lo,hi,fwd:!n.f||n.f>0}:null};
  const ins=[],outs=[];for(const w of W){const i=run(w,Math.max(0,m.at-600),m.at),o=run(w,m.at,Math.min(r.len,m.at+150));if(i&&!(ONE(w.t)&&!i.fwd))ins.push({...w,...i});if(o&&o.lo<m.at+25&&!(ONE(w.t)&&!o.fwd))outs.push({...w,...o})}
  ins.sort((a,b)=>b.hi-a.hi);outs.sort((a,b)=>b.hi-b.lo-(a.hi-a.lo));const out=outs[0];
  // Οι άλλοι δρόμοι που φεύγουν από το ίδιο σημείο προς τα μπροστά
  let oth=null;const og=out&&out.g,mineDir=N.bearing(J,N.at(r,m.at+60).p);
  if(fork)for(const w of W){if(og&&w.g===og)continue;const k=w.g.findIndex(p=>N.dist(p,J)<6);if(k<0)continue;
    for(const st of ONE(w.t)?[1]:[1,-1]){let d=0,j=k;while(w.g[j+st]&&d<70){d+=N.dist(w.g[j],w.g[j+st]);j+=st}if(d<8)continue;const e=w.g[j],b=N.bearing(J,e),turn=(b-back+540)%360-180,rel=(b-mineDir+540)%360-180;if(Math.abs(turn)>80||Math.abs(rel)<1.2)continue;if(N.snap(r,e,m.at,m.at+400).off<2.5)continue;
      const s={to:list(w.t.destination||w.t[st>0?"destination:forward":"destination:backward"]),ref:ref(w.t["destination:ref"]||w.t.ref),left:rel<0,n:cnt(w.t,st>0)};if(!oth||s.to.length>oth.to.length)oth=s}}
  const inW=ins.find(w=>w.hi>m.at-450&&val(w.t,"turn:lanes",w.fwd)&&/left|right|through/.test(val(w.t,"turn:lanes",w.fwd)))||ins.find(w=>w.hi>m.at-60&&cnt(w.t,w.fwd)>0);
  let n=inW?cnt(inW.t,inW.fwd):0,use=[],dirs=[];
  if(n){dirs=(val(inW.t,"turn:lanes",inW.fwd)||"").split("|").map(x=>x.split(";").map(y=>y.trim()||"none"));if(dirs.length!==n)dirs=[...Array(n)].map(()=>["none"]);
    const has=k=>dirs.map((d,i)=>d.includes(k)?i:-1).filter(i=>i>=0);
    for(const k of WANT[m.type]||WANT[sd]){use=has(k);if(use.length)break}
    const marked=dirs.some(d=>d.some(x=>x!=="none"&&!/merge/.test(x)));
    if(!use.length&&marked&&(m.type>=22&&m.type<=24||m.type===17))use=dirs.map((d,i)=>d.includes("through")||d.includes("none")?i:-1).filter(i=>i>=0);
    if(!use.length&&fork&&sd!=="S"&&out){const o=cnt(out.t,out.fwd);if(o){const k=Math.min(o,n);use=[...Array(k)].map((_,i)=>sd==="R"?n-k+i:i)}}
    // Λωρίδες που δεν επιτρέπονται σε φορτηγά ή είναι μόνο για λεωφορεία
    const no=i=>["hgv:lanes","vehicle:lanes","access:lanes"].some(k=>(val(inW.t,k,inW.fwd)||"").split("|")[i]==="no");const ok=use.filter(i=>!no(i));if(ok.length)use=ok;
  }
  const dl=inW&&val(inW.t,"destination:lanes",inW.fwd),rl=inW&&val(inW.t,"destination:ref:lanes",inW.fwd),per=(s,f,I)=>s&&s.split("|").length===n?uniq(I.flatMap(i=>f(s.split("|")[i]))):[],rest=[...Array(n).keys()].filter(i=>!use.includes(i));
  const g=m.sign||{},el=k=>(g[k]||[]).map(x=>x.text),mine={to:[],ref:[]};
  if(out&&fork){mine.to=list(out.t.destination||val(out.t,"destination",out.fwd));mine.ref=ref(out.t["destination:ref"])}
  if(!mine.to.length)mine.to=el("exit_toward_elements").length?el("exit_toward_elements"):per(dl,list,use);if(!mine.ref.length)mine.ref=ref(el("exit_branch_elements").join(";")).length?ref(el("exit_branch_elements").join(";")):per(rl,ref,use);
  if(!mine.ref.length&&fork&&out&&!/_link/.test(out.t.highway))mine.ref=ref(out.t.ref);
  if(oth){if(!oth.to.length)oth.to=per(dl,list,rest);if(!oth.ref.length)oth.ref=per(rl,ref,rest)}
  mine.to=uniq(mine.to).slice(0,3);mine.ref=uniq(mine.ref).slice(0,2);if(oth){oth.to=uniq(oth.to).slice(0,3);oth.ref=uniq(oth.ref).slice(0,2);if(!oth.to.length&&!oth.ref.length)oth=null}
  const lanes=n>1&&use.length>0&&use.length<n;
  if(!lanes&&!(fork&&(mine.to.length||mine.ref.length)))return null;
  return{n:lanes?n:0,use:lanes?use:[],both:lanes?use.filter(i=>dirs[i].some(d=>sd==="R"?/through|left/.test(d):sd==="L"?/through|right/.test(d):/left|right/.test(d))):[],sd,fork,num:el("exit_number_elements")[0]||"",mw:!!(inW&&/^(motorway|trunk)/.test(inW.t.highway)),mine,oth:oth&&{to:oth.to,ref:oth.ref,left:oth.left}};
}
function words(j,t){if(!j||!j.n)return"";const u=j.use,k=u.length;if(!u.every((x,i)=>!i||x===u[i-1]+1))return"";if(u[k-1]===j.n-1)return k===1?t("lr1"):t("lrn",{n:k});if(u[0]===0)return k===1?t("ll1"):t("lln",{n:k});return t("lmid")}
// Σχέδιο: αληθινός δρόμος σε προοπτική, με άσφαλτο, γραμμές και διαχωριστικό εκεί που ανοίγει
function draw(j){
  const n=j.n||2,use=j.n?j.use:[j.sd==="L"||j.oth&&!j.oth.left?0:1],H=124,Y=25,o=[],id="g"+Math.random().toString(36).slice(2,8);
  const A=j.oth?j.oth.left?-1:1:j.sd==="R"?-1:1,M=j.sd==="S"?0:-A,WD=Math.min(400,150+62*n),sp=j.sd==="S"?96:80;
  const y=q=>Y+(H-Y)*q,x=(k,q,d)=>180+(k/n-.5)*WD*q+d*sp*Math.pow(Math.max(0,1-q),1.9),f=v=>v.toFixed(1),Q=[];for(let q=1.04;q>.02;q-=.035)Q.push(q);Q.push(.02);
  const rib=(k0,k1,d,c,q0=1.04,q1=.02)=>{const z=Q.filter(q=>q<=q0&&q>=q1);if(z[0]!==q0)z.unshift(q0);if(z[z.length-1]!==q1)z.push(q1);return`<path d="M${z.map(q=>f(x(k0(q),q,d))+" "+f(y(q))).join("L")}L${z.slice().reverse().map(q=>f(x(k1(q),q,d))+" "+f(y(q))).join("L")}Z" fill="${c}"/>`};
  const K=k=>()=>k,line=(k,d,c,w,q0,q1)=>rib(()=>k-w,()=>k+w,d,c,q0,q1);
  // Ομάδες λωρίδων: η δική μου και οι άλλες, αριστερά και δεξιά
  const oth=[...Array(n).keys()].filter(i=>!use.includes(i)||j.both.includes(i)),runs=l=>{const r=[];for(const i of l){const q=r[r.length-1];q&&q[1]===i-1?q[1]=i:r.push([i,i])}return r};
  const G=[...runs(oth).map(r=>({r,d:M===0?(r[0]<use[0]?-1:1):A,me:0})),...runs(use).map(r=>({r,d:M,me:1}))],lw=.026;
  for(const g of G)o.push(rib(K(g.r[0]-.16),K(g.r[1]+1.16),g.d,"#cfd3d6"));
  for(const g of G)o.push(rib(K(g.r[0]-.1),K(g.r[1]+1.1),g.d,`url(#${id}a)`));
  for(const g of G){if(g.me)for(let i=g.r[0];i<=g.r[1];i++)o.push(rib(K(i+.03),K(i+.97),g.d,`url(#${id}b)`));
    o.push(line(g.r[0],g.d,"#fff",lw),line(g.r[1]+1,g.d,"#fff",lw));
    for(let i=g.r[0]+1;i<=g.r[1];i++)for(let q=1,k=0;q>.07;k++){const e=q*.8;if(k%2===0)o.push(line(i,g.d,"#fff",lw*.85,q,e));q=e}}
  // Βέλη ζωγραφισμένα στην άσφαλτο. Αναβοσβήνουν, να τα πιάνει το μάτι
  o.push('<g class="go">');
  for(const g of G)if(g.me)for(let i=g.r[0];i<=g.r[1];i++){const c=i+.5;for(const q0 of[.93,.5]){const a=q0,m=q0*.72,t=q0*.56;o.push(rib(K(c-.075),K(c+.075),g.d,"#fff",a,m),rib(q=>c-.24*Math.max(0,(q-t)/(m-t)),q=>c+.24*Math.max(0,(q-t)/(m-t)),g.d,"#fff",m,t))}}
  o.push("</g>");
  // Ριγέ τρίγωνο στο άνοιγμα
  const gore=G.length>1&&!j.both.length;let gr="";if(gore){const L=G.slice().sort((a,b)=>a.r[0]-b.r[0]);for(let i=1;i<L.length;i++){const k=L[i].r[0],l=L[i-1].d,r=L[i].d,w=q=>[x(k,q,l),x(k,q,r)],z=[];for(let q=1;q>.34;q-=.03)z.push(w(q).concat(y(q)));gr+=`<path d="M${z.map(v=>f(v[0])+" "+f(v[2])).join("L")}L${z.reverse().map(v=>f(v[1])+" "+f(v[2])).join("L")}Z" fill="#69717a"/>`;for(let q=.8;q>.37;q*=.86){const[a,b]=w(q),[c,d]=w(q*.93);if(b-a>1.5)gr+=`<path d="M${f(a)} ${f(y(q))}L${f((a+b)/2)} ${f(y(q*.93))}L${f(b)} ${f(y(q))}L${f(b)} ${f(y(q*.955))}L${f((a+b)/2)} ${f(y(q*.885))}L${f(a)} ${f(y(q*.955))}Z" fill="#fff" opacity=".92"/>`}}}
  // Δέντρα στον ορίζοντα
  let tr="";for(let i=0;i<34;i++){const X=i*11+((i*7)%5),h=5+((i*13)%7);tr+=`<ellipse cx="${X}" cy="${Y+1-h/3}" rx="${7+(i%3)*2}" ry="${h}" fill="${i%2?"#5f8f55":"#6f9f60"}"/>`}
  return`<svg viewBox="0 0 360 ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a9197"/><stop offset=".35" stop-color="#5d646b"/><stop offset="1" stop-color="#41474d"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb0ff"/><stop offset="1" stop-color="#1668f0"/></linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7db8ea"/><stop offset="1" stop-color="#e3f0f8"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8db977"/><stop offset="1" stop-color="#5f9450"/></linearGradient></defs><g class="bg"><rect width="360" height="${Y+1}" fill="url(#${id}s)"/>${tr}<rect y="${Y}" width="360" height="${H-Y}" fill="url(#${id}g)"/></g>${gr}${o.join("")}</svg>`;
}
// Πινακίδα μόνο από την οδηγία της διαδρομής, όταν ο χάρτης δεν έχει απαντήσει ακόμα ή δεν ξέρει λωρίδες
function signOnly(m){const sd=side(m);if(!sd||!FORK[m.type])return null;const g=m.sign||{},el=k=>(g[k]||[]).map(x=>x.text),to=uniq(el("exit_toward_elements")).slice(0,3),rf=uniq(ref(el("exit_branch_elements").join(";"))).slice(0,2);if(!to.length&&!rf.length)return null;return{n:0,use:[],both:[],sd,fork:true,num:el("exit_number_elements")[0]||"",mw:!!m.highway||rf.some(x=>/^[AMSE]\d/.test(x)),mine:{to,ref:rf},oth:null}}
const GREEN=/^(IT|GR|CH|SI|HR|BG|SE|FI|RO|RS|SK|LT|TR|AL|BA|ME|MK|CY|LI|CZ)$/;
// Χρώμα αριθμού δρόμου όπως στις πινακίδες της κάθε χώρας. r κόκκινο, b μπλε, g πράσινο, y κίτρινο, w άσπρο, v πράσινο με κίτρινα γράμματα
const RC={NL:[/^A/,"r",/^N/,"y"],BE:[/./,"w"],DE:[/^A/,"b",/^B/,"y"],FR:[/^[AN]/,"r",/^D/,"y"],CH:[/^A/,"r",/^(H|\d)/,"b"],AT:[/^[AS]/,"b",/^B/,"b"],IT:[/^A/,"g",/^(SS|SP|SR)/,"b"],ES:[/^AP?-/,"b",/^N-/,"r"],PT:[/^A/,"b"],PL:[/^[AS]/,"r",/^\d{1,2}$/,"r",/^\d{3}$/,"y"],CZ:[/^D/,"r",/./,"b"],SK:[/^[DR]/,"r",/./,"b"],HU:[/^M/,"b",/./,"g"],RO:[/^A/,"g",/^DN/,"r"],GB:[/^(M\d|A\d+\(M\))/,"b",/^A/,"v",/^B/,"w"],IE:[/^M/,"b",/^N/,"v",/^R/,"w"],SE:[/./,"b"],NO:[/./,"w"],FI:[/^[1-9]$|^[1-3]\d$/,"r",/^\d\d$/,"y"],LT:[/^A/,"r"],LV:[/^A/,"r",/^P/,"b"],BG:[/^A/,"g",/./,"b"],GR:[/^A|^Α/,"g",/./,"b"],HR:[/^A/,"g",/^D/,"b"],SI:[/^[AH]/,"g",/./,"y"],TR:[/^O/,"g",/^D/,"b"],UA:[/^[MМ]/,"g",/^[HНPР]/,"b"]};
function shield(x,cc){const s=String(x).trim().toUpperCase();if(/^E ?\d/.test(s)&&cc!=="GB")return"g";const R=RC[cc]||[];for(let i=0;i<R.length;i+=2)if(R[i].test(s.replace(/\s+/g,"")))return R[i+1];return"w"}
function html(j,cc,esc){
  const s=(d,me)=>d&&(d.to.length||d.ref.length)?`<div class="sg${me?" me":""}${j.mw?GREEN.test(cc||"")?" gr":"":" bl"}">${me&&j.num?`<u>${esc(j.num)}</u>`:""}${d.ref.map(x=>`<em class="k${shield(x,cc)}">${esc(x)}</em>`).join("")}${d.to.map(x=>`<b>${esc(x)}</b>`).join("")}</div>`:"<div></div>";
  const a=s(j.mine,1),b=s(j.oth,0),L=j.oth?j.oth.left:j.sd!=="L",any=j.fork&&(j.oth||j.mine.to.length||j.mine.ref.length);
  return(any?`<div class="sgs">${!j.oth?a:L?b+a:a+b}</div>`:"")+draw(j);
}
// Κυκλικός κόμβος από ψηλά: η δική μου έξοδος μπλε και φαρδιά, οι άλλες λεπτές αλλά καθαρές, πλακάκια και δέντρο στη μέση
const isR=m=>m.type===26||m.type===27&&false;
const rquery=(r,l)=>{const N=window.Nav,f=p=>p[1].toFixed(5)+","+p[0].toFixed(5);return`[out:json][timeout:40];(${l.map(m=>{const e=rEnd(r,m),a=[];for(let x=m.at;x<=e;x+=12)a.push(f(N.at(r,x).p));a.push(f(N.at(r,e).p));return`way${HW.replace("|residential)","|residential|living_street|service)")}(around:28,${a.join(",")});`}).join("")});out tags geom;`};
function rEnd(r,m){const k=r.mans.indexOf(m),n=r.mans[k+1];return n&&n.type===27?n.at:Math.min(r.len,Math.max(m.at+20,m.end<m.at+260?m.end:m.at+60))}
function rbuild(els,r,m){
  const N=window.Nav,K=p=>p[0].toFixed(6)+","+p[1].toFixed(6),W=els.filter(e=>e.type==="way"&&e.geometry&&e.geometry.length>1&&e.tags).filter(e=>e.tags.highway!=="service"||e.tags.junction||!e.tags.service&&!/^(no|private|customers|permit|delivery)$/.test(e.tags.access||"")).map(e=>({t:e.tags,g:e.geometry.map(p=>[p.lon,p.lat])}));
  const en=N.at(r,m.at),e1=rEnd(r,m),ex=N.at(r,Math.min(r.len,e1+22)),ring=[],mid=N.at(r,(m.at+Math.min(e1,m.at+400))/2).p;
  const RR=W.filter(w=>/^(roundabout|circular)$/.test(w.t.junction||"")&&w.g.some(p=>N.dist(p,mid)<90||N.dist(p,en.p)<40));{ // μόνο τα κομμάτια του δικού μου κύκλου, όχι του διπλανού
    let b=null,d=1e9;for(const w of RR)for(const p of w.g){const x=N.dist(p,en.p);if(x<d){d=x;b=w}}if(!b)return null;const S=[b],k=new Set(b.g.map(K));for(let go=true;go;){go=false;for(const w of RR)if(!S.includes(w)&&w.g.some(p=>k.has(K(p)))){S.push(w);w.g.forEach(p=>k.add(K(p)));go=true}}RR.length=0;RR.push(...S)}
  for(const w of RR)ring.push(...w.g);if(ring.length<5)return null;
  let a=[1e9,1e9],b=[-1e9,-1e9];for(const p of ring){a=[Math.min(a[0],p[0]),Math.min(a[1],p[1])];b=[Math.max(b[0],p[0]),Math.max(b[1],p[1])]}const c=[(a[0]+b[0])/2,(a[1]+b[1])/2],R=ring.reduce((s,p)=>s+N.dist(c,p),0)/ring.length;if(R<6||R>160)return null;
  const on=new Set(ring.map(K)),arms=[],base=N.bearing(c,N.at(r,Math.max(0,m.at-18)).p),norm=x=>(x+360)%360;
  for(const w of W){if(RR.includes(w))continue;for(const st of[1,-1]){const s=st>0?0:w.g.length-1;if(!on.has(K(w.g[s])))continue;if(w.t.oneway==="yes"&&st<0||w.t.oneway==="-1"&&st>0)continue;let d=0,j=s;while(w.g[j+st]&&d<22){d+=N.dist(w.g[j],w.g[j+st]);j+=st}arms.push({x:norm(N.bearing(c,w.g[j])-base),n:list(w.t["destination:ref"]||w.t.ref)[0]||w.t.name||"",big:/^(motorway|trunk|primary)/.test(w.t.highway)})}}
  const my=norm(N.bearing(c,ex.p)-base),out=[];for(const q of arms.sort((x,y)=>x.x-y.x)){const l=out[out.length-1];if(l&&q.x-l.x<16){l.n=l.n||q.n;continue}out.push(q)}
  let k=-1,bd=40;out.forEach((q,i)=>{const d=Math.abs((q.x-my+540)%360-180);if(d<bd){bd=d;k=i}});if(k<0){out.push({x:my,n:""});out.sort((x,y)=>x.x-y.x);k=out.findIndex(q=>q.x===my)}else out[k].x=my;
  // Ποια έξοδος είναι στ' αλήθεια: μετράω πάνω στον κύκλο, με τη φορά που πάω, μόνο δρόμους απ' όπου βγαίνει όχημα. Ιδιωτικά, μονόδρομοι προς τα μέσα και ποδηλατόδρομοι δεν μετράνε
  const lh=!!r.lh,go=(p,q)=>lh?norm(N.bearing(c,q)-N.bearing(c,p)):norm(N.bearing(c,p)-N.bearing(c,q)),pe=N.at(r,m.at+1).p,px=N.at(r,Math.max(m.at,e1-1)).p,span=go(pe,px),full=e1-m.at>1.2*Math.PI*R&&span<60?span+360:span,X=[];
  for(const w of W){if(RR.includes(w)||on.has(K(w.g[0]))&&on.has(K(w.g[w.g.length-1]))||/^(no|private)$/.test(w.t.motor_vehicle||w.t.vehicle||w.t.access||"")&&!/^(yes|designated|destination|permissive)$/.test(w.t.hgv||w.t.motorcar||""))continue;for(const st of[1,-1]){const q=st>0?0:w.g.length-1,p=w.g[q];if(!on.has(K(p))||/^(yes|1|true)$/.test(w.t.oneway||"")&&st<0||w.t.oneway==="-1"&&st>0)continue;let d=0,i=q;while(w.g[i+st]&&d<24){d+=N.dist(w.g[i],w.g[i+st]);i+=st}if(!X.some(z=>N.dist(z.p,p)<3))X.push({p,k:go(pe,p),h:N.bearing(c,w.g[i]),e:N.dist(p,px)})}}
  // Περπατάω τον κύκλο κόμβο κόμβο, από εκεί που μπαίνω ως εκεί που βγαίνω, και μετράω κάθε σημείο με δρόμο που βγαίνει
  const nx=new Map;for(const w of RR){const g=w.t.oneway==="-1"?w.g.slice().reverse():w.g;for(let i=1;i<g.length;i++)nx.set(K(g[i-1]),g[i])}
  const nr=p=>{let b=null,d=9;for(const q of ring){const x=N.dist(q,p);if(x<d){d=x;b=q}}return b},EX=new Map(X.map(z=>[K(z.p),z]));let q=nr(N.at(r,m.at).p),no=0,bf=[];const qe=nr(N.at(r,e1).p);
  if(q&&qe){let c1=0,d=0,ok=false;const same=K(q)===K(qe)&&e1-m.at>R*3;for(let i=0;i<500;i++){const p=nx.get(K(q));if(!p)break;d+=N.dist(q,p);q=p;const at=K(q)===K(qe),z=EX.get(K(q));if(at){ok=Math.abs(d-(e1-m.at))<Math.max(12,R*.5);c1++;break}if(z){c1++;bf.push(z)}if(d>e1-m.at+R*2)break}if(ok||same&&c1)no=c1;else bf=[]}
  const G=[];for(const w of W){if(RR.includes(w))continue;for(const st of[1,-1]){const q=st>0?0:w.g.length-1;if(!on.has(K(w.g[q])))continue;let d=0,j=q;const g=[w.g[q]];while(w.g[j+st]&&d<40){d+=N.dist(w.g[j],w.g[j+st]);j+=st;g.push(w.g[j])}G.push(g)}}
  return{rb:1,R,c,ring:RR.map(w=>w.g),G,arms:out.filter((q,i)=>i===k||q.x>14&&q.x<346).map(q=>({x:Math.round(q.x),n:String(q.n||"").slice(0,16),...(q===out[k]?{me:1}:{})})),x:Math.round(my),no:no||0,...(no?{xs:bf.map(z=>Math.round(z.h*10)/10)}:{}),cw:r.lh?1:0,to:((m.sign||{}).exit_toward_elements||[]).map(x=>x.text)[0]||(m.street_names||[])[0]||((m.begin_street_names)||[])[0]||""}}
// Χωρίς στοιχεία από τον χάρτη: κύκλος με την έξοδο από την ίδια τη διαδρομή
function rplain(r,m){const N=window.Nav,a=N.at(r,Math.max(0,m.at-12)).dir,b=N.at(r,Math.min(r.len,rEnd(r,m)+18)).dir,x=Math.round(((b-a+180)%360+360)%360);return{rb:1,R:0,arms:[{x,n:"",me:1}],x,no:m.roundabout_exit_count||0,cw:r.lh?1:0,to:(m.street_names||[])[0]||""}}
function rdraw(j,esc){
  const W=360,H=250,cx=180,cy=118,R=52,F=v=>v.toFixed(1),id="r"+Math.random().toString(36).slice(2,8),P=(d,q)=>[cx+q*Math.sin((d+180)*Math.PI/180),cy-q*Math.cos((d+180)*Math.PI/180)],o=[];
  const arm=(d,w,c,q0=R,q1=230)=>{const a=P(d,q0),b=P(d,q1);return`<path d="M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="butt"/>`},dash=d=>{const a=P(d,R+20),b=P(d,230);return`<path d="M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}" stroke="#fff" stroke-width="2.200" stroke-dasharray="9 8"/>`};
  const all=[{x:0,in:1},...j.arms];for(const a of all)o.push(arm(a.x,(a.me||a.in?42:27)+7,"#e9edf0"));o.push(`<circle cx="${cx}" cy="${cy}" r="${R}" stroke="#e9edf0" stroke-width="45"/>`);
  for(const a of all)o.push(arm(a.x,a.me||a.in?42:27,"#4b5259"));o.push(`<circle cx="${cx}" cy="${cy}" r="${R}" stroke="#4b5259" stroke-width="38"/>`);for(const a of all)if(!a.me&&!a.in)o.push(dash(a.x));
  // Η πορεία μου: μπαίνω από κάτω, γυρίζω, βγαίνω
  const s=j.cw?1:-1,sw=j.cw?j.x:360-j.x,A=P(0,230),e0=P(0,R+17),n=Math.max(6,Math.ceil(sw/6)),pts=[];const lead=Math.min(26,sw/3);for(let i=0;i<=n;i++)pts.push(P(s*(lead+(sw-2*lead)*i/n),R));const cs=Math.abs(Math.cos(j.x*Math.PI/180)),sn=Math.abs(Math.sin(j.x*Math.PI/180)),tip=Math.min(136,(cy-7)/Math.max(.01,cs),165/Math.max(.01,sn)),q1=P(j.x,Math.min(R+22,tip-34)),q2=P(j.x,tip-30),path=`M${F(A[0])} ${F(A[1])}L${F(e0[0])} ${F(e0[1])}Q${F(P(0,R)[0])} ${F(P(0,R)[1])} ${pts.map(p=>F(p[0])+" "+F(p[1])).join("L")}Q${F(P(j.x,R)[0])} ${F(P(j.x,R)[1])} ${F(q1[0])} ${F(q1[1])}L${F(q2[0])} ${F(q2[1])}`;
  const T=(d,q,w)=>{const c0=P(d,q),r=(d+180)*Math.PI/180;return[c0[0]+w*Math.cos(r),c0[1]+w*Math.sin(r)]},h=[T(j.x,tip-34,25),P(j.x,tip),T(j.x,tip-34,-25)].map(p=>F(p[0])+" "+F(p[1])).join("L");
  o.push(`<g stroke-linejoin="round"><path d="${path}" stroke="#fff" stroke-width="25"/><path d="M${h}Z" fill="#fff" stroke="#fff" stroke-width="9"/><path d="${path}" stroke="url(#${id}b)" stroke-width="17"/><path d="M${h}Z" fill="#1668f0" stroke="#1668f0" stroke-width="2"/></g>`);
  // Νησίδα: πλακάκια, λουλούδια και ένα δέντρο
  o.push(`<circle cx="${cx}" cy="${cy}" r="31" fill="url(#${id}t)" stroke="#fff" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="20" fill="#7fb069" stroke="#c98a55" stroke-width="3"/><ellipse cx="${cx+4}" cy="${cy+5}" rx="14" ry="11" fill="#00000038"/><g fill="#2f7d3b"><circle cx="${cx-6}" cy="${cy-1}" r="8.500"/><circle cx="${cx+6}" cy="${cy-2}" r="8.500"/><circle cx="${cx}" cy="${cy+6}" r="8"/></g><circle cx="${cx}" cy="${cy-6}" r="8.500" fill="#46a052"/><circle cx="${cx-3}" cy="${cy-8}" r="3.500" fill="#6fc378"/>`);
  if(j.no){const p=P(j.x,j.x>150&&j.x<210?92:112),d=j.x>90&&j.x<270?1:-1,X=Math.max(26,Math.min(W-26,p[0]+(Math.abs(Math.sin(j.x*Math.PI/180))<.5?46:0))),Yb=Math.max(26,Math.min(H-26,p[1]+(Math.abs(Math.sin(j.x*Math.PI/180))<.5?0:-44*d*d)));o.push(`<circle cx="${F(X)}" cy="${F(Yb)}" r="21" fill="#ffc917" stroke="#17130a" stroke-width="3"/><text x="${F(X)}" y="${F(Yb+9.5)}" text-anchor="middle" font-size="27" font-weight="900" fill="#17130a" stroke="none">${j.no}</text>`)}
  return`<svg class="rb" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true"><defs><pattern id="${id}t" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#d9a06b"/><path d="M0 0H10M0 5H10M0 0V5M5 5V10" stroke="#f3d9bd" stroke-width="1.300"/></pattern><pattern id="${id}g" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="#a9cc92"/><circle cx="9" cy="12" r="5" fill="#93bd7a"/><circle cx="33" cy="31" r="6.500" fill="#98c27f"/></pattern><linearGradient id="${id}b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1668f0"/><stop offset="1" stop-color="#3f92ff"/></linearGradient></defs><rect class="bg" width="${W}" height="${H}" fill="url(#${id}g)"/>${o.join("")}</svg>`}
const rhtml=(j,esc)=>rdraw(j,esc);
window.Lanes={signOnly,shield,isR,rEnd,rquery,rbuild,rplain,rhtml,side,query,build,words,html,need:m=>!!side(m)};
})();
