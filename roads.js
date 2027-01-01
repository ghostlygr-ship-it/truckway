// Διαδρομή χωρίς ίντερνετ: οι δρόμοι γύρω από τη διαδρομή μένουν στο κινητό, και αν βγω από τον δρόμο βρίσκω μόνος μου πώς γυρίζω.
(function(){
const N=window.Nav,SP={motorway:80,motorway_link:50,trunk:75,trunk_link:50,primary:65,primary_link:40,secondary:55,secondary_link:35,tertiary:45,tertiary_link:30,unclassified:32,residential:20,living_street:8,service:12};
const f=p=>p[1].toFixed(5)+","+p[0].toFixed(5);
// Ένα κομμάτι διαδρομής: μεγάλοι δρόμοι ως 1,8 χλμ δεξιά και αριστερά, μικροί ως 400 μέτρα
function query(r,a,b){const L=s=>{const o=[];for(let m=a;m<b;m+=s)o.push(f(N.at(r,m).p));o.push(f(N.at(r,b).p));return o.join(",")};
  return`[out:json][timeout:50];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary)(_link)?$"](around:1200,${L(900)});way["highway"~"^(unclassified|residential)$"](around:400,${L(300)}););out body geom 7000;`}
const mt=s=>{const n=parseFloat(String(s||"").replace(",","."));return n>0?n:0};
// Περνάει το όχημά μου; Μόνο αληθινές απαγορεύσεις και ύψος, βάρος, μήκος, πλάτος
function ok(t,v){const car=v.kind==="car",big=!car&&v.kind!=="bus";if(/^(no|private)$/.test(t.access||"")&&!/^(yes|designated|destination)$/.test(t.hgv||t.motor_vehicle||""))return false;if(/^(no|private)$/.test(t.motor_vehicle||t.vehicle||""))return false;
  if(big&&/^(no|private|delivery|agricultural)$/.test(t.hgv||t.goods||""))return false;const lo=(...a)=>Math.min(...a.map(mt).filter(x=>x>0),1/0),h=lo(t.maxheight,t["maxheight:physical"]),ax=lo(t.maxaxleload,t["maxaxleload:hgv"]),w=mt(t.maxweight||big&&t["maxweight:hgv"]||t.maxweightrating),l=mt(t.maxlength),d=lo(t.maxwidth,t["maxwidth:physical"]);
  return!(big&&Math.min(11.5,v.weight)>ax||h&&v.height>h-.05||!car&&w&&v.weight>w||l&&v.length>l||d&&v.width>d)}
function add(G,els,v){for(const e of els||[]){if(e.type!=="way"||!e.nodes||!e.geometry||G.w[e.id]||e.nodes.length!==e.geometry.length)continue;const t=e.tags||{},c=t.highway;if(!SP[c]||!ok(t,v)){G.w[e.id]=1;continue}G.w[e.id]=1;
    const one=t.oneway==="-1"?-1:t.oneway==="yes"||t.oneway==="1"||/^motorway/.test(c)&&t.oneway!=="no"||/^(roundabout|circular)$/.test(t.junction||"")?1:0,ms=mt(t["maxspeed:hgv"]||t.maxspeed),sp=Math.min(SP[c],ms>5?ms:999)/3.6,rb=/^(roundabout|circular)$/.test(t.junction||"")?1:0;
    e.nodes.forEach((id,i)=>{G.n[id]=G.n[id]||[+e.geometry[i].lon.toFixed(6),+e.geometry[i].lat.toFixed(6)]});
    for(let i=1;i<e.nodes.length;i++){const a=e.nodes[i-1],b=e.nodes[i],L=N.dist(G.n[a],G.n[b]);if(one>=0)(G.e[a]=G.e[a]||[]).push([b,L,L/sp,t.name||t.ref||"",rb]);if(one<=0)(G.e[b]=G.e[b]||[]).push([a,L,L/sp,t.name||t.ref||"",rb])}}return G}
const make=()=>({n:{},e:{},w:{}});
const turn=(a,b,c)=>((N.bearing(b,c)-N.bearing(a,b)+540)%360)-180;
class Heap{constructor(){this.a=[]}push(k,v){const a=this.a;a.push([k,v]);let i=a.length-1;while(i){const p=(i-1)>>1;if(a[p][0]<=a[i][0])break;[a[p],a[i]]=[a[i],a[p]];i=p}}pop(){const a=this.a,t=a[0],l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let k=2*i+1;if(k>=a.length)break;if(k+1<a.length&&a[k+1][0]<a[k][0])k++;if(a[i][0]<=a[k][0])break;[a[k],a[i]]=[a[i],a[k]];i=k}}return t}}
// Από εκεί που είμαι ως ξανά πάνω στη διαδρομή, χωρίς αναστροφή. Διαλέγει πού θα ξαναμπώ ώστε να φτάσω νωρίτερα
function back(G,r,p,dir,along,mv){
  const S=[];for(const a in G.e){const A=G.n[a];if(Math.abs(A[1]-p[1])>.004||Math.abs(A[0]-p[0])>.006)continue;for(const x of G.e[a]){const B=G.n[x[0]],c=Math.cos(p[1]*Math.PI/180)*111320,ax=(A[0]-p[0])*c,ay=(A[1]-p[1])*111320,bx=(B[0]-p[0])*c,by=(B[1]-p[1])*111320,dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0,o=Math.hypot(ax+t*dx,ay+t*dy),h=Math.abs((N.bearing(A,B)-dir+540)%360-180);if(o<45&&(!mv||h<70))S.push([o+h*(mv?.35:0),a,x,t])}}
  if(!S.length)return null;S.sort((a,b)=>a[0]-b[0]);const spd=r.time>0?r.len/r.time:18,H=new Heap,D={},from={};
  for(const[o,a,x,t]of S.slice(0,mv?1:3)){const k=a+">"+x[0],c=x[2]*(1-t)+o/10;if(!(D[k]<=c)){D[k]=c;from[k]=null;H.push(c,[k,a,x[0],x])}}
  let best=null,bc=1/0,n=0;while(H.a.length&&n++<60000){const[c,[k,a,b,x]]=H.pop();if(c>D[k]+1e-9)continue;if(c>=bc)break;
    const B=G.n[b],s=N.snap(r,B,Math.max(0,along-3000),Math.min(r.len,along+30000));
    if(s.off<9&&s.along>5&&Math.abs((N.bearing(G.n[a],B)-s.dir+540)%360-180)<60){const all=c+(r.len-s.along)/spd;if(all<bc){bc=all;best={k,s}}}
    for(const y of G.e[b]||[]){if(y[0]==a)continue;const q=Math.abs(turn(G.n[a],B,G.n[y[0]]));if(q>145)continue;const e=c+y[2]+(q>40?7:0),z=b+">"+y[0];if(e<(D[z]??1/0)){D[z]=e;from[z]=[k,x];H.push(e,[z,b,y[0],y])}}}
  if(!best)return null;const P=[];let k=best.k;while(k){P.unshift(+k.split(">")[1]);k=from[k]&&from[k][0]}return{ids:P,s:best.s,cost:bc}}
// Διαδρομή στη μορφή που ξέρει η εφαρμογή: το κομμάτι της επιστροφής και μετά η παλιά διαδρομή όπως ήταν
function trip(G,r,p,b,txt){
  const pts=[p,...b.ids.map(i=>G.n[i])],M=[{type:1,instruction:txt(1),begin_shape_index:0,length:0,time:0}];let prev=null;
  const mark=(i,ty,ex)=>M.push({type:ty,instruction:txt(ty,ex),begin_shape_index:i,length:0,time:0,...(ex?{roundabout_exit_count:ex}:{})});
  let inR=0,ex=0;for(let i=1;i<b.ids.length;i++){const id=b.ids[i-1],E=G.e[id]||[],nx=E.find(x=>x[0]===b.ids[i]);if(!nx)continue;const deg=E.filter(x=>x[0]!==b.ids[i-2]).length;
    if(nx[4]&&!inR){inR=1;ex=0;mark(i,26);continue}if(inR){if(nx[4]){if(deg>1)ex++;continue}inR=0;ex++;M[M.length-1].roundabout_exit_count=ex;M[M.length-1].instruction=txt(26,ex);mark(i,27,ex);continue}
    const q=turn(pts[i-1],pts[i],pts[i+1]);if(deg>1&&Math.abs(q)>32)mark(i,q>0?q<60?9:q>125?11:10:q>-60?16:q<-125?14:15)}
  const j=r.cum.findIndex(x=>x>b.s.along+1),k0=pts.length,rest=j<0?[]:r.pts.slice(j),off=k0-j,jn=(b.s.dir-N.bearing(pts[k0-2]||p,pts[k0-1])+540)%360-180;if(Math.abs(jn)>32)mark(k0-1,jn>0?10:15);
  const all=pts.concat(rest),cum=[0];for(let i=1;i<all.length;i++)cum[i]=cum[i-1]+N.dist(all[i-1],all[i]);
  const old=r.mans.filter(m=>m.i>=j&&j>=0&&m.type>3).map(m=>({...m,begin_shape_index:m.i+off,end_shape_index:m.j+off}));for(const o of old){delete o.i;delete o.j;delete o.at;delete o.end;delete o.t0}
  if(!old.length)old.push({type:4,instruction:txt(4),begin_shape_index:all.length-1,end_shape_index:all.length-1,time:0,length:0});
  const spd=r.time>0?r.len/r.time:18,A=[...M,...old];for(let i=0;i<A.length;i++){if(i<M.length||A[i].end_shape_index==null)A[i].end_shape_index=(A[i+1]||A[i]).begin_shape_index;if(i<M.length){const L=cum[A[i].end_shape_index]-cum[A[i].begin_shape_index];A[i].length=L/1000;A[i].time=L/(i===M.length-1?spd:11);A[i].verbal_pre_transition_instruction=A[i].verbal_transition_alert_instruction=A[i].instruction}}
  return{legs:[{shape:N.encode(all),maneuvers:A,summary:{length:cum[cum.length-1]/1000,time:A.reduce((s,m)=>s+(m.time||0),0)}}],offline:1}}
window.Roads={query,add,make,back,trip,ok};
})();
