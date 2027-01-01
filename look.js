// Τα χρώματα του χάρτη μας, μέρα και νύχτα. Κάθε είδος δρόμου έχει δικό του χρώμα και πάχος.
(function(){
const DAY={land:"#f3f5ee",farm:"#e4f0cf",res:"#eff1f3",ind:"#c6ced8",indL:"#7d8794",shop:"#fbeedb",roof:"#e6e9ee",wood:"#a6dcaa",grass:"#c0eab4",sand:"#f7ecc6",bank:"#46a6d2",water:"#8ed2ef",build:"#dde2e9",line:"#bcc4ce",mw:"#ffc400",mwC:"#a87400",pr:"#ffe07a",prC:"#c79b34",se:"#ffffff",seC:"#a3abb5",mi:"#ffffff",miC:"#cdd3da",dirt:"#8d6a42",rail:"#9aa3ad",txt:"#27333f",halo:"#ffffff",road:"#3f3d36",water2:"#1f6f9c",asp:"#707a86",asp2:"#8a94a0",dash:"#ffffff"};
const NIGHT={land:"#17212b",farm:"#1a2b26",res:"#1d2733",ind:"#343f4d",indL:"#64707e",shop:"#262029",roof:"#35424f",wood:"#17372a",grass:"#1b3a2c",sand:"#1f1e19",bank:"#3a86b8",water:"#12456c",build:"#2e3a47",line:"#45525f",mw:"#c08f14",mwC:"#2a1f06",pr:"#84702f",prC:"#1f1a0b",se:"#76838f",seC:"#0c1116",mi:"#46535f",miC:"#0c1116",dirt:"#6e5232",rail:"#2f3a44",txt:"#c3cfda",halo:"#0c1116",road:"#b9b39f",water2:"#5f8ba6",asp:"#4b5866",asp2:"#424e5b",dash:"#aeb8c0"};
// Η όψη που διάλεξε ο οδηγός (looks.js)
let LK="auto";const pal=n=>Looks.pick(LK,n,n?NIGHT:DAY),facC=n=>pal(n).c.fac||(n?"#33404e":"#d3d9e0");
const W=(...a)=>["interpolate",["exponential",1.35],["zoom"],...a.flat()];
// Από κοντά οι δρόμοι έχουν σχεδόν το αληθινό τους πλάτος, να φαίνονται οι λωρίδες
// Κοντά (από ζουμ 13,6) όλοι οι δρόμοι έχουν ακριβώς το ίδιο πλάτος. Μόνο από μακριά ξεχωρίζουν οι μεγάλοι
const NR=[[13.6,5.4],[14.6,9.2],[15.5,14.6],[16.5,24.6],[17.5,42.5],[19,78],[20,110]],LW=(...a)=>["interpolate",["linear"],["zoom"],...a.flat()],SV=LW([13.6,.6],[15,3],[16.5,11],[17.5,20],[19,38],[20,54]);
const ROAD=[[/motorway_link/,"mw",LW([10,1],[13,4],...NR)],[/trunk_primary/,"pr",LW([5,.4],[11,3],[13,4.4],...NR)],[/motorway/,"mw",LW([4,.6],[11,4],[13,4.8],...NR)],[/secondary_tertiary/,"se",LW([8,.5],[12,3],[13,4],...NR)],[/_link/,"pr",LW([11,1],[13,3.4],...NR)],[/minor|street/,"mi",LW([12,.5],[13,2],...NR)],[/service/,"mi",SV]];
function props(l,night){
  const C=pal(night).c,i=l.id,o={};
  if(l.type==="background")o["background-color"]=C.land;
  else if(l.type==="raster")o["raster-opacity"]=0;
  else if(/^tw-(b\d|top|fac|rf|sh)$/.test(i)){}
  else if(/^tw-/.test(i)){const k={"tw-farm":"farm","tw-ind":"ind","tw-indl":"indL","tw-shop":"shop","tw-roof":"roof","tw-dash":"dash","tw-bank":"bank","tw-bankl":"bank"}[i];o[l.type+"-color"]=C[k]}
  else if(l.type==="fill"){const c=/water/.test(i)?C.water:/wood/.test(i)?C.wood:/grass|park|pitch|track|cemetery|wetland/.test(i)?C.grass:/sand/.test(i)?C.sand:/building/.test(i)?C.build:/residential|school|hospital|aeroway|ice/.test(i)?C.res:null;if(c&&!(l.paint||{})["fill-pattern"]){o["fill-color"]=c;if(/building/.test(i))o["fill-outline-color"]=C.line}}
  else if(l.type==="line"){
    if(/^(road|bridge|tunnel)_/.test(i)&&!/rail|path/.test(i)){const r=ROAD.find(r=>r[0].test(i));if(r){const cas=/casing/.test(i);{const a={mw:C.asp,pr:C.asp,se:C.asp2}[r[1]],far=C[r[1]+(cas?"C":"")];o["line-color"]=a?["interpolate",["linear"],["zoom"],14.5,far,14.75,cas?C.edge?C[r[1]+"C"]:C[r[1]]:a]:far}o["line-width"]=cas?["interpolate",["linear"],["zoom"],...r[2].slice(3).map((v,k)=>k%2?+(v+Math.min(4,1.2+v*.07)).toFixed(2):v)]:r[2];o["line-opacity"]=/^tunnel/.test(i)?.6:1}}
    else if(/rail/.test(i))o["line-color"]=C.rail;else if(/path/.test(i))o["line-color"]=C.miC;else if(/water/.test(i))o["line-color"]=C.water;else if(/boundary|park|aeroway/.test(i))o["line-color"]=C.line}
  else if(l.type==="symbol"&&!/shield/.test(i)){o["text-color"]=/water/.test(i)?C.water2:/highway/.test(i)?C.road:C.txt;o["text-halo-color"]=C.halo;o["text-halo-width"]=1.6}
  else if(i==="dirt")o["line-color"]=C.dirt;
  return o;
}
const LITE=/^(tw-(fac|dash|bank|bankl|indl)|building|park_outline|landuse_(pitch|track|cemetery|hospital|school)|landcover_(ice|wetland|sand)|aeroway_taxiway|.*_path_pedestrian(_casing)?|.*transit_rail|tunnel_.*casing|highway-name-minor|bridge_(service_track|street|link|motorway_link)_casing)$/;
function style(base,night){
  const s=JSON.parse(JSON.stringify(base));s.light={anchor:"viewport",color:"#ffffff",intensity:night?.3:.2,position:[1.3,215,35]};s.layers=s.layers.filter(l=>!/^poi_|^building-3d|service_track/.test(l.id));
  for(const l of s.layers)if(/^(road|bridge)_/.test(l.id)&&l.type==="line"&&!/rail|path/.test(l.id)&&!/^bridge.*casing/.test(l.id))l.layout={...l.layout,"line-cap":"round","line-join":"round"};
  for(const l of s.layers)if(l.id==="landuse_residential"||l.id==="building")delete l.maxzoom;
  // Χωράφια, βιομηχανικές ζώνες (κλειστό γκρι με περίγραμμα), μαγαζιά και σπίτια
  const add=(before,l)=>s.layers.splice(s.layers.findIndex(x=>x.id===before),0,{source:"openmaptiles",paint:{},...l}),cls=a=>["match",["get","class"],a,true,false];
  add("landuse_residential",{id:"tw-farm",type:"fill","source-layer":"landcover",filter:cls(["farmland"])});
  add("landuse_pitch",{id:"tw-shop",type:"fill","source-layer":"landuse",filter:cls(["commercial","retail"])});
  add("landuse_pitch",{id:"tw-ind",type:"fill","source-layer":"landuse",filter:cls(["industrial","garages","quarry"])});
  add("landuse_pitch",{id:"tw-indl",type:"line","source-layer":"landuse",minzoom:10,filter:cls(["industrial"]),paint:{"line-width":["interpolate",["linear"],["zoom"],10,.6,16,3]}});
  {let f=0;s.layers.forEach((l,i)=>{if(l.type!=="symbol")f=i+1});const H=["min",["coalesce",["get","render_height"],5],60],B=["coalesce",["get","render_min_height"],0],F=["!=",["get","hide_3d"],true],V=["%",["to-number",["coalesce",["id"],0]],7];
    // Ένα απλό στρώμα κτιρίων, ένα χρώμα, μόνο από κοντά. Οι προσόψεις, οι σκεπές και οι σκιές βάραιναν τα κινητά
    s.layers.splice(f,0,{id:"tw-fac",type:"fill-extrusion",source:"openmaptiles","source-layer":"building",minzoom:16,filter:F,paint:{"fill-extrusion-color":facC(night),"fill-extrusion-height":H,"fill-extrusion-base":B,"fill-extrusion-opacity":1,"fill-extrusion-vertical-gradient":true}})}
  // Ποτάμια και κανάλια: πλάτος και όχθη, για να ξεχωρίζουν δίπλα στον δρόμο
  {const RW=W([10,1],[14,4],[20,46]),OW=W([13,.8],[16,5],[20,26]),at=s.layers.findIndex(l=>l.id==="waterway_river"),R=["==",["get","class"],"river"];
  for(const l of s.layers){if(l.id==="waterway_river")l.paint["line-width"]=RW;if(l.id==="waterway_other")l.paint["line-width"]=OW}
  s.layers.splice(at,0,{id:"tw-bankl",type:"line",source:"openmaptiles","source-layer":"waterway",minzoom:14,filter:["!=",["get","brunnel"],"tunnel"],layout:{"line-cap":"round","line-join":"round"},paint:{"line-width":["interpolate",["exponential",1.35],["zoom"],14,["case",R,5.5,2.5],20,["case",R,54,32]]}});
  s.layers.splice(s.layers.findIndex(l=>l.id==="water")+1,0,{id:"tw-bank",type:"line",source:"openmaptiles","source-layer":"water",minzoom:14,filter:["!=",["get","brunnel"],"tunnel"],layout:{"line-join":"round"},paint:{"line-width":["interpolate",["linear"],["zoom"],14,.8,18,3.5]}})}
  // Διακεκομμένη γραμμή λωρίδων πάνω στην άσφαλτο, όταν είσαι κοντά
  {const f=s.layers.findIndex(l=>l.type==="symbol"||l.type==="fill-extrusion");s.layers.splice(f,0,{id:"tw-dash",type:"line",source:"openmaptiles","source-layer":"transportation",minzoom:14.8,filter:["all",["match",["get","class"],["motorway","trunk","primary","secondary"],true,false],["!=",["get","brunnel"],"tunnel"],["!=",["get","ramp"],1]],paint:{"line-width":["interpolate",["linear"],["zoom"],15,1.1,17.5,2.6,20,5],"line-dasharray":[6,7],"line-opacity":["interpolate",["linear"],["zoom"],14.8,0,15.3,.95]}})}
  // Χωματόδρομοι και μικροί δρόμοι: διακεκομμένη
  const at=s.layers.findIndex(l=>l.id==="road_minor");
  s.layers.splice(at+1,0,{id:"dirt",type:"line",source:"openmaptiles","source-layer":"transportation",minzoom:12,filter:["any",["match",["get","class"],["track","service"],true,false],["all",["==",["get","surface"],"unpaved"],["match",["get","class"],["minor","tertiary"],true,false]]],layout:{"line-join":"round"},paint:{"line-color":pal(night).c.dirt,"line-width":W([12,1.2],[14,2.6],[20,12]),"line-dasharray":[2,1.1]}});
  for(const l of s.layers){Object.assign(l.paint=l.paint||{},props(l,night));if(/^highway-name-(major|minor)/.test(l.id))l.layout["text-size"]=["interpolate",["linear"],["zoom"],12,13,17,18]}
  {const b=s.layers.findIndex(l=>l.id==="boundary_2"),q=s.layers[b],at=s.layers.findIndex(l=>l.id==="tw-fac");if(b>=0)s.layers.splice(at<0?s.layers.length:at,0,...BD(night).map(([id,c,w,d])=>({id,type:"line",source:"openmaptiles","source-layer":"boundary",filter:q.filter,layout:{"line-join":"round"},paint:{"line-color":c,"line-width":["interpolate",["linear"],["zoom"],...w],...(d?{"line-dasharray":d}:{})}})))}
  // Λιτός χάρτης για αδύναμα κινητά: μένουν δρόμοι, νερά, ζώνες και ονόματα
  s.layers=s.layers.filter(l=>!/hatching|^road_area_pattern|^highway-name-path/.test(l.id)&&!(window.QLV>1&&LITE.test(l.id)));
  return s;
}
/* Αληθινές προσόψεις: τούβλο, σοβάς, γυαλί που γυαλίζει, μεταλλικά πάνελ. Διαλέγονται από το ύψος και τη χρήση γης του κτιρίου. Τη νύχτα ανάβουν παράθυρα */
const FAC={};function fac(k,night){const key=k+(night?"n":"");if(FAC[key])return FAC[key];const S=128,c=document.createElement("canvas");c.width=c.height=S;const x=c.getContext("2d",{willReadFrequently:true});let r=k.length*977+k.charCodeAt(1)*131+k.charCodeAt(2)*17;const R=()=>(r=(r*16807)%2147483647)/2147483647;
  const base=night?{fr:"#33241f",fy:"#443d30",fb:"#3a2f2d",fp:"#3b4048",fq:"#373c42",fg:"#1d2b3b",fi:"#333b45"}[k]:{fr:"#93503c",fy:"#ecd29a",fb:"#b98168",fp:"#f1ebdf",fq:"#d9dde2",fg:"#7fa9c9",fi:"#c9d1d9"}[k];x.fillStyle=base;x.fillRect(0,0,S,S);
  const lit=()=>R()<.45,win=(a,b,w,h)=>{const L=night&&lit(),g=x.createLinearGradient(a,b,a+w,b+h);if(night){g.addColorStop(0,L?"#ffe2a0":"#141c27");g.addColorStop(1,L?"#f2b75a":"#1f2b3a")}else{g.addColorStop(0,"#dff1ff");g.addColorStop(.35,"#8fb6d3");g.addColorStop(.52,"#c9e4f7");g.addColorStop(1,"#4d7391")}x.fillStyle=night?"#20262e":"#ffffff";x.fillRect(a-2,b-2,w+4,h+4);x.fillStyle=g;x.fillRect(a,b,w,h);x.fillStyle=night?"#0008":"#5d6b78";x.fillRect(a+w/2-.7,b,1.4,h)};
  if(k==="fb"||k==="fr"){for(let j=0;j<32;j++)for(let i=0;i<9;i++){x.fillStyle=`rgba(${night?"0,0,0":R()<.5?"120,60,40":"255,235,220"},${(.05+R()*.13).toFixed(2)})`;x.fillRect(i*16-(j%2)*8,j*4,15,3.2)}for(const a of[14,50,86])for(const b of[14,78])win(a,b,22,32)}
  else if(k==="fp"||k==="fq"||k==="fy"){for(let i=0;i<40;i++){x.fillStyle=`rgba(${R()<.5?"255,255,255":"90,80,70"},.05)`;x.fillRect(R()*S,R()*S,30,14)}x.fillStyle=night?"#0004":"#00000014";for(const b of[60,124])x.fillRect(0,b,S,4);for(const a of[10,42,74,106])for(const b of[16,80]){win(a,b,15,30);if(k==="fp"){x.fillStyle=night?"#555c66":"#8f9aa5";x.fillRect(a-4,b+31,23,3)}if(k==="fy"){x.fillStyle=night?"#27352c":"#4f7d5c";x.fillRect(a-7,b-1,5,32);x.fillRect(a+17,b-1,5,32)}}}
  else if(k==="fg"){for(let j=0;j<4;j++){const b=j*32,g=x.createLinearGradient(0,b,0,b+32);if(night){g.addColorStop(0,"#26405c");g.addColorStop(1,"#142233")}else{g.addColorStop(0,"#d5edfb");g.addColorStop(.3,"#8fbcd9");g.addColorStop(.62,"#6394b6");g.addColorStop(1,"#a8cfe6")}x.fillStyle=g;x.fillRect(0,b,S,32)}
    if(!night){x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.moveTo(20,0);x.lineTo(58,0);x.lineTo(14,S);x.lineTo(-24,S);x.fill();x.beginPath();x.moveTo(148,0);x.lineTo(186,0);x.lineTo(142,S);x.lineTo(104,S);x.fill()}
    for(let j=0;j<4;j++)for(let i=0;i<8;i++)if(night&&R()<.4){x.fillStyle=R()<.7?"#ffdc96":"#cfe6ff";x.fillRect(i*16+2,j*32+4,12,22)}
    x.fillStyle=night?"#0c141d":"#eef4f8";for(let i=0;i<8;i++)x.fillRect(i*16,0,1.6,S);for(let j=0;j<4;j++)x.fillRect(0,j*32,S,3)}
  else{for(let i=0;i<16;i++){const g=x.createLinearGradient(i*8,0,i*8+8,0);g.addColorStop(0,night?"#262d36":"#9fa9b4");g.addColorStop(.45,night?"#46505c":"#f2f6f9");g.addColorStop(1,night?"#2b333d":"#aeb8c2");x.fillStyle=g;x.fillRect(i*8,0,8,S)}x.fillStyle=night?"#0b4ea288":"#2d6fb8";x.fillRect(0,8,S,10);x.fillStyle=night?"#59636f":"#e9eef2";for(const a of[16,80]){x.fillRect(a,74,32,54);x.strokeStyle=night?"#222":"#8d98a3";x.lineWidth=1.5;for(let b=80;b<128;b+=8){x.beginPath();x.moveTo(a,b);x.lineTo(a+32,b);x.stroke()}}}
  return FAC[key]={width:S,height:S,data:new Uint8Array(x.getImageData(0,0,S,S).data)}}
function facades(map,night){if(map.getLayer("tw-fac"))map.setPaintProperty("tw-fac","fill-extrusion-color",facC(night))}
const BD=n=>[["tw-b1",n?"#dfe6ee":"#ffffff",[4,.6,6,2.5,10,6,14,9,18,16],null],["tw-b2","#e02a1f",[4,.4,6,1.7,10,4.2,14,6.5,18,12],[2.2,1.8]]];
const recolor=(map,night)=>{for(const l of map.getStyle().layers){const p=l.source==="openmaptiles"||l.type==="background"||l.id==="dirt"?props(l,night):null;if(l.id==="dirt")map.setPaintProperty("dirt","line-color",pal(night).c.dirt);else for(const k in p)map.setPaintProperty(l.id,k,p[k])}paintRoute(map,night)};
// Η γραμμή της διαδρομής και το πορτοκαλί της κίνησης πάνε με την όψη
function paintRoute(map,night){const q=pal(night),P=(l,c)=>{if(map.getLayer(l))map.setPaintProperty(l,"line-color",c)};P("r-case",q.r[0]);P("r-line",q.r[1]);P("u-line",q.r[1]);P("jam-l",["match",["get","k"],"r","#c4160c","o",q.jam,"#8a8f96"])}
// Μπάρα στροφής και ουρανός
function dress(){const q=pal(false),h=document.documentElement,m=document.getElementById("map");if(LK==="auto")delete h.dataset.look;else h.dataset.look=LK;q.bar?h.style.setProperty("--bar",q.bar):h.style.removeProperty("--bar");if(m)[1,2,3].forEach(i=>q.sky?m.style.setProperty("--s"+i,q.sky[i-1]):m.style.removeProperty("--s"+i))}
// Ύψος του ήλιου σε μοίρες, για να ξέρει πότε σκοτεινιάζει εκεί που είσαι
function sun(t,lat,lng){const R=Math.PI/180,d=t/864e5-10957.5,g=(357.529+.98560028*d)*R,L=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=23.439*R,ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L)),st=(280.46062+360.98564737*d+lng)*R-ra;return Math.asin(Math.sin(lat*R)*Math.sin(dec)+Math.cos(lat*R)*Math.cos(dec)*Math.cos(st))/R}
// Ουρανός, φως του ήλιου στα κτίρια και λάμψεις στα νερά
function light(map,night,p,w){try{const h=p?Math.max(12,Math.min(65,sun(Date.now(),p[1],p[0]))):40,d=new Date(),az=((d.getUTCHours()+d.getUTCMinutes()/60+(p?p[0]:5)/15)/24*360)%360;map.setLight({anchor:"map",position:[1.4,night?210:az,night?35:90-h],color:night?"#9db8ff":w==="r"||w==="d"?"#cfdcec":w==="c"||w==="s"?"#eef3f8":h<20?"#ffe0b0":"#fff6e2",intensity:night?.35:w==="d"?.2:w==="r"||w==="s"?.24:w==="c"?.26:.34})}catch{}}
// Μικρό πλακίδιο με λάμψεις που αναβοσβήνουν. Ανανεώνεται το πολύ οκτώ φορές το δευτερόλεπτο, και μόνο όταν φαίνεται νερό
function glint(w,h,n,seed){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d",{willReadFrequently:true}),P=[];let r=seed;const R=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<n;i++)P.push([R()*w,R()*h,5+R()*11,R()*6.28,.7+R()*1.5]);
  const o={width:w,height:h,data:new Uint8Array(w*h*4),t:0,seen:0,night:false,render(){const t=performance.now();o.seen=t;if(t-o.t<125)return false;o.t=t;x.clearRect(0,0,w,h);for(const[a,b,l,f,s]of P){const k=Math.pow(Math.max(0,Math.sin(t/1000*s+f)),3),q=k*(o.night?.5:.95);if(q<.03)continue;x.fillStyle=o.night?`rgba(170,205,255,${q})`:`rgba(255,255,255,${q})`;for(const dx of[0,-w,w]){x.beginPath();x.ellipse(a+dx,b,l*(.5+k*.5),1.1+k*.9,0,0,7);x.fill()}if(k>.8&&!o.night){x.fillRect(a-.6,b-4,1.2,8)}}
    // κύματα: απαλές γραμμές που κυλάνε
    x.strokeStyle=o.night?"rgba(120,165,225,.16)":"rgba(255,255,255,.3)";x.lineWidth=1.2;for(let j=0;j<h/16;j++){x.beginPath();for(let i=0;i<=w;i+=4){const y=j*16+8+Math.sin((i/w)*6.283*2+t/900+j*1.7)*2.4;i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke()}
    o.data.set(x.getImageData(0,0,w,h).data);return true}};return o}
let G=[],gi=0;
function water(map,night,on,w){try{if(!G.length)G=[glint(128,128,20,77),glint(128,32,8,41)];for(const g of G)g.night=night||!!w&&w!=="p";["tw-gl","tw-glr"].forEach((k,i)=>{if(!map.hasImage(k))map.addImage(k,G[i],{pixelRatio:1.6})});
    const add=(id,o,bf)=>{if(!map.getLayer(id))map.addLayer({id,source:"openmaptiles",minzoom:14,...o},bf)},L=map.getStyle().layers,after=k=>{const i=L.findIndex(l=>l.id===k);return i<0?undefined:(L[i+1]||{}).id};
    add("tw-shine",{type:"fill","source-layer":"water",filter:["!=",["get","brunnel"],"tunnel"],paint:{"fill-pattern":"tw-gl"}},after("water"));add("tw-shinel",{type:"line","source-layer":"waterway",filter:["!=",["get","brunnel"],"tunnel"],paint:{"line-pattern":"tw-glr","line-width":L.find(l=>l.id==="waterway_river").paint["line-width"]}},after("waterway_other"));
    for(const k of["tw-shine","tw-shinel"])map.setLayoutProperty(k,"visibility",on?"visible":"none");clearInterval(gi);if(on)gi=setInterval(()=>{if(!document.hidden&&performance.now()-Math.max(G[0].seen,G[1].seen)<1500&&map.getZoom()>=14&&wet(map))map.triggerRepaint()},130)}catch(e){console.warn(e)}}
let wt=0,wv=false;const wet=map=>{const n=performance.now();if(n-wt>2000){wt=n;try{wv=map.queryRenderedFeatures({layers:["water","waterway_river","waterway_other"].filter(k=>map.getLayer(k))}).length>0}catch{wv=false}}return wv};
window.Look={LITE,view:(map,n,p,on,w)=>{light(map,n,p,LK==="auto"?w:"");facades(map,n)},style:(b,n)=>({...style(b,n),transition:{duration:0,delay:0}}),recolor,sun,paintRoute,pal,base:n=>n?NIGHT:DAY,use:k=>{LK=Looks.ok(k);dress()},get cur(){return LK}};
})();
