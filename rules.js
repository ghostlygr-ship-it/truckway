// Πότε απαγορεύεται να κινούνται φορτηγά, ανά χώρα. Ελεγμένα τον Δεκέμβριο του 2026.
(function(){
const B=()=>window.BORDERS;const box={};
function country(p){for(const k in B()){B()[k].forEach((r,i)=>{const id=k+i;if(!box[id]){let a=180,b=90,c=-180,d=-90;for(const q of r){a=Math.min(a,q[0]);c=Math.max(c,q[0]);b=Math.min(b,q[1]);d=Math.max(d,q[1])}box[id]=[a,b,c,d]}});}
  for(const k in B())for(let i=0;i<B()[k].length;i++){const x=box[k+i];if(p[0]<x[0]||p[0]>x[2]||p[1]<x[1]||p[1]>x[3])continue;const r=B()[k][i];let ins=false;for(let a=0,b=r.length-1;a<r.length;b=a++)if((r[a][1]>p[1])!==(r[b][1]>p[1])&&p[0]<(r[b][0]-r[a][0])*(p[1]-r[a][1])/(r[b][1]-r[a][1])+r[a][0])ins=!ins;if(ins)return k}
  return null}
const D=(y,m,d)=>Date.UTC(y,m-1,d),DAY=864e5;
function easter(y){const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114;return D(y,n/31|0,n%31+1)}
// Κινητές γιορτές: GF Μ. Παρασκευή, ES Πάσχα, EM Δευτέρα, AS Ανάληψη, WS/WM Πεντηκοστή, CC Αγία Δωρεά
const MOV={GF:-2,ES:0,EM:1,AS:39,WS:49,WM:50,CC:60};
const H={DE:"1/1 GF EM 1/5 AS WM 3/10 25/12 26/12",AT:"1/1 6/1 EM 1/5 AS WM CC 15/8 26/10 1/11 8/12 25/12 26/12",PL:"1/1 ES EM 1/5 3/5 WS CC 15/8 1/11 11/11 25/12 26/12",CZ:"1/1 GF EM 1/5 8/5 5/7 6/7 28/9 28/10 17/11 24/12 25/12 26/12",SK:"1/1 6/1 GF EM 1/5 5/7 29/8 1/11 24/12 25/12 26/12",HU:"1/1 15/3 GF EM 1/5 WM 20/8 23/10 1/11 24/12 25/12 26/12",FR:"1/1 EM 1/5 8/5 AS WM 14/7 15/8 1/11 11/11 25/12",IT:"1/1 6/1 EM 25/4 1/5 2/6 15/8 4/10 1/11 8/12 25/12 26/12",CH:"1/1 GF EM AS WM 1/8 25/12",SI:"1/1 2/1 8/2 EM 27/4 1/5 2/5 25/6 15/8 31/10 1/11 25/12 26/12",ES:"1/1 6/1 GF 1/5 15/8 12/10 1/11 6/12 8/12 25/12"};
H.LI=H.CH;const SOME={DE:"CC 31/10 1/11"}; // μόνο σε μερικά κρατίδια
const hc={};
function hol(cc,day,src=H){const y=new Date(day).getUTCFullYear(),k=cc+y+(src===H?"":"s");if(!hc[k]){const e=easter(y);hc[k]=new Set((src[cc]||"").split(" ").filter(Boolean).map(x=>x in MOV?e+MOV[x]*DAY:D(y,+x.split("/")[1],+x.split("/")[0])))}return hc[k].has(day)}
// Ιταλία 2027: οι μέρες του υπουργικού διατάγματος που δεν είναι απλή Κυριακή, μήνας/μέρα
const IT27={"1/1":[9,22],"1/6":[9,22],"3/26":[14,22],"3/27":[9,16],"3/29":[9,22],"3/30":[9,14],"5/1":[9,22],"5/29":[9,14],"6/2":[7,22],"7/10":[8,14],"7/17":[8,16],"7/23":[16,22],"7/24":[8,16],"7/30":[16,22],"7/31":[8,16],"8/6":[16,22],"8/7":[8,22],"8/13":[16,22],"8/14":[8,22],"8/21":[8,16],"8/28":[8,16],"10/2":[9,14],"10/4":[9,22],"10/30":[9,14],"11/1":[9,22],"12/4":[9,14],"12/8":[9,22],"12/23":[16,22],"12/25":[9,22]};
// Διαστήματα για μία μέρα: [από, ως, σημείωση] σε ώρες τοπικές
function day(cc,d,v){
  const t=new Date(d),w=t.getUTCDay(),m=t.getUTCMonth()+1,sum=m===7||m===8,h=hol(cc,d),T=v.kind==="truck",o=[],add=(a,b,n)=>o.push([a,b,n]),heavy=v.weight>7.5||T&&v.weight>3.5;
  if(cc==="PL"){if(v.weight<=12)return o;if(h)add(8,22);else if(hol(cc,d+DAY)&&!/^(1\/1|25\/12|26\/12)$/.test(new Date(d+DAY).getUTCDate()+"/"+(new Date(d+DAY).getUTCMonth()+1)))add(18,22);
    const y=t.getUTCFullYear(),j=D(y,6,30),a=j-((new Date(j).getUTCDay()+2)%7)*DAY,g=D(y,8,31),z=g-new Date(g).getUTCDay()*DAY;if(d>=a&&d<=z&&!h){if(w===5)add(18,22);if(w===6)add(8,14);if(w===0)add(8,22)}return o}
  if(cc==="CH"||cc==="LI"){if(v.weight<=3.5)return o;if(w===0||h)add(0,24);else{add(0,5,"night");add(22,24,"night")}return o}
  if(!heavy)return o;
  if(cc==="DE"){if(w===0||h)add(0,22);else{if(hol(cc,d,SOME))add(0,22,"some");if(w===6&&sum)add(7,20,"roads")}}
  else if(cc==="AT"){if(w===0||h)add(0,22);else if(w===6)add(15,24);if(v.weight>7.5){add(22,24,"night");if(w!==0&&!h)add(0,5,"night")}}
  else if(cc==="CZ"){if(w===0||h)add(13,22);else if(sum&&w===5)add(17,21);if(sum&&w===6)add(7,13)}
  else if(cc==="SK"){const n=t.getUTCFullYear()>2026;if(w===0||h)add(n?6:0,22);else if(w===6&&sum)add(n?9:7,19)} // νέος νόμος από 1/1/2027: από τις 6
  else if(cc==="HU"){if(v.weight<=7.5)return o;if(d>=D(2026,12,24)){if(w===0||h)add(6,22);else if(w===6&&sum)add(15,22);return o} // αλλαγή από 24/12/2026: χωρίς νύχτα
    if(w===0||h)add(0,22);if(w===6&&sum)add(15,24);else if(hol(cc,d+DAY)||w===6)add(22,24)}
  else if(cc==="FR"){if(v.weight<=7.5)return o;if(w===0||h)add(0,22);if(w===6||hol(cc,d+DAY))add(22,24)}
  else if(cc==="IT"){if(v.weight<=7.5)return o;if(t.getUTCFullYear()===2027){const x=IT27[(m)+"/"+t.getUTCDate()];if(x)add(x[0],x[1]);else if(w===0)add(m>5&&m<10?7:9,22);return o}
    if(w===0||h)add(m>5&&m<10?7:9,22)}
  else if(cc==="SI"){if(v.weight<=7.5)return o;if(w===0||h)add(8,22);else if(hol("DE",d)&&d===easter(t.getUTCFullYear())-2*DAY)add(14,22)}
  else if(cc==="ES"){if(v.adr&&(w===0||h))add(8,24,"adr")}
  return o;
}
const TZ={GB:"Europe/London",IE:"Europe/Dublin",PT:"Europe/Lisbon",GR:"Europe/Athens",RO:"Europe/Bucharest",BG:"Europe/Sofia",FI:"Europe/Helsinki",EE:"Europe/Tallinn",LV:"Europe/Riga",LT:"Europe/Vilnius",UA:"Europe/Kiev",MD:"Europe/Chisinau",TR:"Europe/Istanbul",BY:"Europe/Minsk"};
// Τοπική ώρα της χώρας, γραμμένη σαν UTC
function local(ms,cc){const p={};for(const x of new Intl.DateTimeFormat("en-US",{timeZone:TZ[cc]||"Europe/Berlin",hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}).formatToParts(ms))p[x.type]=+x.value;return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)}
// Ενωμένα διαστήματα από μία στιγμή και για n μέρες
function windows(cc,from,n,v){const d0=Math.floor(from/DAY)*DAY,l=[];for(let i=0;i<=n;i++)for(const[a,b,k]of day(cc,d0+i*DAY,v))l.push([d0+i*DAY+a*36e5,d0+i*DAY+b*36e5,k||""]);l.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const o=[];for(const x of l){const p=o[o.length-1];if(p&&x[0]<=p[1]&&(p[2]===x[2]||x[1]<=p[1]))p[1]=Math.max(p[1],x[1]);else o.push([...x])}return o.filter(x=>x[1]>from)}
// segs: [{cc,in,out}] σε πραγματικό χρόνο. Για κάθε χώρα η πρώτη απαγόρευση που πέφτει πάνω σου, ή κοντά
function check(segs,v,slack){const o=[];if(!v||!/truck|rigid/.test(v.kind))return o;
  for(const s of segs){const a=local(s.in,s.cc),b=local(s.out,s.cc),w=windows(s.cc,a,3,v),hit=w.find(x=>x[0]<b),near=w.find(x=>x[0]<b+slack);if(hit||near)o.push({cc:s.cc,w:hit||near,hit:!!hit})}return o}
// Όρια για φορτηγά: [εκτός πόλης, ταχείας, αυτοκινητόδρομος]. Πηγή: DHL Freight, για το Βέλγιο Bison Futé
const LIM={AL:[70,70,80],AT:[70,70,80],BE:[60,90,90],BA:[80,80,80],BG:[80,80,100],HR:[70,70,80],CZ:[80,80,80],DK:[80,80,80],EE:[70,90,90],FI:[60,80,80],FR:[80,80,90],DE:[60,80,80],GR:[70,70,90],HU:[70,70,80],IE:[80,80,80],IT:[70,70,80],LV:[70,70,80],LI:[80,80,80],LT:[70,70,90],LU:[75,75,90],MD:[70,90,90],ME:[60,80,80],NL:[80,80,80],MK:[70,80,80],NO:[80,80,80],PL:[70,70,80],PT:[70,80,80],RO:[70,80,90],RS:[70,70,80],SK:[80,80,80],SI:[70,80,80],ES:[70,80,90],SE:[80,80,80],CH:[80,80,80]};
function speed(cc,road,posted,v){let p=posted>0&&posted<200?posted:0;if(!/truck|rigid/.test(v.kind)||v.weight<=7.5)return p;const L=LIM[cc];if(!L)return p;const c=L[road==="motorway"?2:road==="trunk"?1:0];return p?Math.min(p,c):road==="motorway"||road==="trunk"?c:0}
window.Rules={hol,LIM,speed,country,day,windows,check,local,easter};
})();
