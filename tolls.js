// Τούνελ και γέφυρες με διόδια: τιμή ανά όχημα, τρόπος πληρωμής, λωρίδα.
// Τιμές από: ASFINAG/BGBl. II 331/2026, SITAF, tunnel Mont-Blanc, westerscheldetunnel.nl, Touring/ADAC, warnowtunnel.de (έλεγχος 23-12-2026)
(function(){
const ax=v=>v.kind==="car"?2:v.kind==="bus"?(v.weight>18?3:2):v.weight>26?4:v.weight>18?3:2,hv=v=>v.weight>3.5;
const P=(cash,card,o)=>({cash,card:card==null?cash:card,...o});
// Αυστρία: πάνω από 3,5 τόνους χρεώνεται μόνο του με GO-Box. Ποσό για Euro 6, CO₂ 1, χωρίς ΦΠΑ. 2 και 3 άξονες κατά αναλογία.
const at=(car,h26,h27)=>(v,d)=>hv(v)?{box:h=>0,amt:Math.round((d.getFullYear()>2026?h27:h26)*[0,0,.48,.67,1][ax(v)]*10)/10,auto:true,about:true,y:d.getFullYear()>2027?2027:0}:P(car,car,{y:2026});
const alp=(v,d)=>v.kind==="car"?P(v.height>3?201.5:v.height>2?73.4:55.5,null,{y:2026,about:true}):P(ax(v)>2?404.8:201.5,null,{y:2026,about:true});
const T=[
 {re:/tauern|katschberg/i,n:"Tauern",cc:"AT",f:at(15,49.74,51.52)},
 {re:/karawanken/i,n:"Karawanken",cc:"AT",south:1,f:at(9,20.91,21.66)},
 {re:/arlberg.*tunnel|arlbergtunnel/i,n:"Arlberg",cc:"AT",f:at(13,21.43,22.19)},
 {re:/gleinalm/i,n:"Gleinalm",cc:"AT",f:at(12,28.11,29.11)},
 {re:/bosruck/i,n:"Bosruck",cc:"AT",f:at(7,11.54,11.95)},
 {re:/mont.?blanc|monte bianco/i,n:"Mont Blanc",f:alp},
 {re:/fr[ée]jus/i,n:"Fréjus",f:alp},
 {re:/westerschelde/i,n:"Westerschelde",f:v=>v.height<=3?P(0):v.length<=12?P(18.2,null,{tag:11}):P(25,null,{tag:15})},
 {re:/liefkenshoek/i,n:"Liefkenshoek",hint:"lief",f:(v,d)=>{const h=d.getHours();return v.height<3||h>=22||h<6?P(8,6.2,{tag:4.4,y:2026}):P(25,21.9,{tag:17.6,y:2026})}},
 {re:/warnow/i,n:"Warnow",f:(v,d)=>{const s=d.getMonth()>=4&&d.getMonth()<=9,a=ax(v),h=v.height;return h<=2.05?P(s?5.5:4.5):h<2.6?P(s?6.9:5.2):a<3?P(s?14.7:11.3):a===3&&v.kind!=="bus"?P(s?21.1:15.4):P(s?23:20.3)}},
 {re:/herrentunnel/i,n:"Herrentunnel",f:v=>v.kind==="car"?P(2.3,null,{y:2026}):ax(v)>3?P(17.6,null,{y:2026}):P(null)}];
const RX="Tauern|Katschberg|Karawanken|Arlberg|Gleinalm|Bosruck|Mont.?Blanc|Monte Bianco|Fr[ée]jus|Westerschelde|Liefkenshoek|Warnow|Herrentunnel";
const query=line=>`[out:json][timeout:60];(way(around:900,${line})["highway"~"^(motorway|trunk|primary)"]["tunnel"]["name"~"${RX}"];way(around:900,${line})["highway"~"^(motorway|trunk|primary)"]["tunnel"]["tunnel:name"~"${RX}"];);out tags geom 60;node(around:900,${line})["barrier"="toll_booth"]->.b;.b out 600;way(bn.b)["highway"];out tags geom 900;`;
const yes=s=>/^(yes|only)$/.test(s||"");
function pay(t){const c=yes(t["payment:cash"])||yes(t["payment:coins"])||yes(t["payment:notes"]),k=["cards","credit_cards","debit_cards","visa","mastercard","maestro","girocard","fuel_cards"].some(x=>yes(t["payment:"+x])),e=Object.keys(t).some(x=>/^payment:(electronic|telepass|liber|via_?t|go-?box|toll_?tag|teletol|e-?toll|etc|dkv|uta|transponder)/i.test(x)&&yes(t[x])),any=Object.keys(t).some(x=>/^payment:/.test(x));return{c,k,e,any}}
function find(els,r,v){
  const N=window.Nav,out=[],hit={};
  for(const e of els){if(e.type!=="way"||!e.tags||!e.tags.tunnel||!e.geometry)continue;const nm=(e.tags["tunnel:name"]||"")+" "+(e.tags.name||""),x=T.find(q=>q.re.test(nm));if(!x)continue;const g=e.geometry,m=[g[0],g[g.length>>1],g[g.length-1]].map(p=>N.snap(r,[p.lon,p.lat]));if(m[1].off>25||Math.min(m[0].off,m[2].off)>25)continue;
    const a=Math.min(m[0].along,m[2].along);if(x.south){const d=N.at(r,a+50).dir;if(d<90||d>270)continue}if(!hit[x.n]||a<hit[x.n].at)hit[x.n]={x,at:a}}
  // Σταθμοί διοδίων: μαζεύει τα γκισέ, κρατάει μόνο της δικής μου κατεύθυνσης, και τα μετρά από δεξιά
  const W=els.filter(e=>e.type==="way"&&e.nodes&&e.geometry),B=[];
  for(const b of els){if(b.type!=="node")continue;const p=[b.lon,b.lat],s=N.snap(r,p);if(s.off>90)continue;const w=W.find(w=>w.nodes.includes(b.id));let lane=b.tags||{},ok=true;
    if(w){const i=w.nodes.indexOf(b.id),G=w.geometry,a=G[Math.max(0,i-1)],c=G[Math.min(G.length-1,i+1)],d=N.bearing([a.lon,a.lat],[c.lon,c.lat]),df=Math.abs((d-s.dir+540)%360-180);if(w.tags.oneway==="yes"&&df>90)ok=false;lane={...w.tags,...lane}}
    if(!ok)continue;const no=s=>parseFloat(String(s||"").replace(",","."));if(v.kind!=="car"&&lane.hgv==="no"||no(lane.maxheight)<v.height+.05||no(lane.maxwidth)<v.width||no(lane.maxweight)<v.weight)lane={...lane,_no:1};
    const br=N.bearing(s.p,p),sd=Math.sin((br-s.dir)*Math.PI/180);B.push({id:b.id,at:s.along,x:s.off*sd,t:lane})}
  B.sort((a,b)=>a.at-b.at);const S=[];for(const b of B){const l=S[S.length-1];if(l&&b.at-l.at<150)l.b.push(b);else S.push({at:b.at,b:[b]})}
  for(const s of S){if(Math.min(...s.b.map(b=>Math.abs(b.x)))>45)continue;const L=s.b.sort((a,b)=>b.x-a.x).map((b,i)=>({i:i+1,no:!!b.t._no,...pay(b.t)}));s.n=L.length;s.cash=L.filter(l=>l.c&&!l.no).map(l=>l.i);s.card=L.filter(l=>l.k&&!l.no).map(l=>l.i);s.lanes=L.length>1&&L.some(l=>l.any)}
  const used=new Set;
  for(const k in hit){const h=hit[k],s=S.filter(s=>s.n&&Math.abs(s.at-h.at)<25000).sort((a,b)=>Math.abs(a.at-h.at)-Math.abs(b.at-h.at))[0];if(s)used.add(s);out.push({k:h.x.n,at:s?Math.min(s.at,h.at+1):h.at,s:s||null})}
  for(const s of S)if(s.n&&!used.has(s))out.push({k:"",at:s.at,s});
  return out.sort((a,b)=>a.at-b.at);
}
const price=(o,v,d)=>{const x=T.find(q=>q.n===o.k);return x?x.f(v,d||new Date):null};
window.Tolls={query,find,price,T};
})();
