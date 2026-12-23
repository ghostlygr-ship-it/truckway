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
  if(!lanes&&!(fork&&oth&&(mine.to.length||mine.ref.length)))return null;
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
  // Βέλη ζωγραφισμένα στην άσφαλτο
  for(const g of G)if(g.me)for(let i=g.r[0];i<=g.r[1];i++){const c=i+.5;for(const q0 of[.93,.5]){const a=q0,m=q0*.72,t=q0*.56;o.push(rib(K(c-.075),K(c+.075),g.d,"#fff",a,m),rib(q=>c-.24*Math.max(0,(q-t)/(m-t)),q=>c+.24*Math.max(0,(q-t)/(m-t)),g.d,"#fff",m,t))}}
  // Ριγέ τρίγωνο στο άνοιγμα
  const gore=G.length>1&&!j.both.length;let gr="";if(gore){const L=G.slice().sort((a,b)=>a.r[0]-b.r[0]);for(let i=1;i<L.length;i++){const k=L[i].r[0],l=L[i-1].d,r=L[i].d,w=q=>[x(k,q,l),x(k,q,r)],z=[];for(let q=1;q>.34;q-=.03)z.push(w(q).concat(y(q)));gr+=`<path d="M${z.map(v=>f(v[0])+" "+f(v[2])).join("L")}L${z.reverse().map(v=>f(v[1])+" "+f(v[2])).join("L")}Z" fill="#69717a"/>`;for(let q=.8;q>.37;q*=.86){const[a,b]=w(q),[c,d]=w(q*.93);if(b-a>1.5)gr+=`<path d="M${f(a)} ${f(y(q))}L${f((a+b)/2)} ${f(y(q*.93))}L${f(b)} ${f(y(q))}L${f(b)} ${f(y(q*.955))}L${f((a+b)/2)} ${f(y(q*.885))}L${f(a)} ${f(y(q*.955))}Z" fill="#fff" opacity=".92"/>`}}}
  // Δέντρα στον ορίζοντα
  let tr="";for(let i=0;i<34;i++){const X=i*11+((i*7)%5),h=5+((i*13)%7);tr+=`<ellipse cx="${X}" cy="${Y+1-h/3}" rx="${7+(i%3)*2}" ry="${h}" fill="${i%2?"#5f8f55":"#6f9f60"}"/>`}
  return`<svg viewBox="0 0 360 ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a9197"/><stop offset=".35" stop-color="#5d646b"/><stop offset="1" stop-color="#41474d"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb0ff"/><stop offset="1" stop-color="#1668f0"/></linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7db8ea"/><stop offset="1" stop-color="#e3f0f8"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8db977"/><stop offset="1" stop-color="#5f9450"/></linearGradient></defs><g class="bg"><rect width="360" height="${Y+1}" fill="url(#${id}s)"/>${tr}<rect y="${Y}" width="360" height="${H-Y}" fill="url(#${id}g)"/></g>${gr}${o.join("")}</svg>`;
}
const GREEN=/^(IT|GR|CH|SI|HR|BG|SE|FI|RO|RS|SK|LT|TR|AL|BA|ME|MK|CY|LI|CZ)$/;
function html(j,cc,esc){
  const s=(d,me)=>d&&(d.to.length||d.ref.length)?`<div class="sg${me?" me":""}${j.mw?GREEN.test(cc||"")?" gr":"":" bl"}">${me&&j.num?`<u>${esc(j.num)}</u>`:""}${d.ref.map(x=>`<em>${esc(x)}</em>`).join("")}${d.to.map(x=>`<b>${esc(x)}</b>`).join("")}</div>`:"<div></div>";
  const a=s(j.mine,1),b=s(j.oth,0),L=j.oth?j.oth.left:j.sd!=="L",any=j.fork&&(j.oth||j.mine.to.length||j.mine.ref.length);
  return(any?`<div class="sgs">${L?b+a:a+b}</div>`:"")+draw(j);
}
window.Lanes={side,query,build,words,html,need:m=>!!side(m)};
})();
