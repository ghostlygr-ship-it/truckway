// Τα χρώματα του χάρτη μας, μέρα και νύχτα. Κάθε είδος δρόμου έχει δικό του χρώμα και πάχος.
(function(){
const DAY={land:"#e4ecd2",farm:"#cfe3ab",res:"#f0e6d5",ind:"#a8afb9",indL:"#6b7480",shop:"#e3d6dd",roof:"#d6c7af",wood:"#a5cd8b",grass:"#bfdca2",sand:"#f0e3bd",water:"#9fcfe8",build:"#d9cdb9",line:"#b9ad97",mw:"#ffc400",mwC:"#8a5a00",pr:"#ffe07a",prC:"#b08a2a",se:"#ffffff",seC:"#7f7d74",mi:"#fbfaf5",miC:"#c4c1b5",dirt:"#8d6a42",rail:"#a9a69b",txt:"#27333f",halo:"#ffffff",road:"#3f3d36",water2:"#2f6f93",asp:"#6b7178",asp2:"#858b91",dash:"#ffffff"};
const NIGHT={land:"#121b17",farm:"#17261b",res:"#1d2127",ind:"#363e49",indL:"#64707e",shop:"#262029",roof:"#2a323b",wood:"#142c1b",grass:"#172c1d",sand:"#1f1e19",water:"#0b2233",build:"#29313a",line:"#38434e",mw:"#c08f14",mwC:"#2a1f06",pr:"#84702f",prC:"#1f1a0b",se:"#76838f",seC:"#0c1116",mi:"#38434e",miC:"#0c1116",dirt:"#6e5232",rail:"#2f3a44",txt:"#a8b5c1",halo:"#0c1116",road:"#b9b39f",water2:"#5f8ba6",asp:"#3b434b",asp2:"#333a41",dash:"#aeb8c0"};
const W=(a,b,c)=>["interpolate",["exponential",1.35],["zoom"],...a,...b,...c];
const ROAD=[[/motorway_link/,"mw",W([10,1],[14,5],[20,22])],[/trunk_primary/,"pr",W([5,.4],[11,3.2],[20,30])],[/motorway/,"mw",W([4,.6],[11,4.4],[20,38])],[/secondary_tertiary/,"se",W([8,.5],[12,3.2],[20,28])],[/_link/,"pr",W([11,1],[14,4],[20,18])],[/minor|street/,"mi",W([12,.5],[14,3],[20,22])],[/service/,"mi",W([14,.4],[16,2],[20,9])]];
function props(l,night){
  const C=night?NIGHT:DAY,i=l.id,o={};
  if(l.type==="background")o["background-color"]=C.land;
  else if(l.type==="raster")o["raster-opacity"]=0;
  else if(/^tw-/.test(i)){const k={"tw-farm":"farm","tw-ind":"ind","tw-indl":"indL","tw-shop":"shop","tw-roof":"roof","tw-dash":"dash"}[i];o[l.type+"-color"]=C[k]}
  else if(l.type==="fill"){const c=/water/.test(i)?C.water:/wood/.test(i)?C.wood:/grass|park|pitch|track|cemetery|wetland/.test(i)?C.grass:/sand/.test(i)?C.sand:/building/.test(i)?C.build:/residential|school|hospital|aeroway|ice/.test(i)?C.res:null;if(c&&!(l.paint||{})["fill-pattern"]){o["fill-color"]=c;if(/building/.test(i))o["fill-outline-color"]=C.line}}
  else if(l.type==="line"){
    if(/^(road|bridge|tunnel)_/.test(i)&&!/rail|path/.test(i)){const r=ROAD.find(r=>r[0].test(i));if(r){const cas=/casing/.test(i);{const a={mw:C.asp,pr:C.asp,se:C.asp2}[r[1]],far=C[r[1]+(cas?"C":"")];o["line-color"]=a?["interpolate",["linear"],["zoom"],14.5,far,14.75,cas?C[r[1]]:a]:far}o["line-width"]=cas?["interpolate",["exponential",1.35],["zoom"],...r[2].slice(3).map((v,k)=>k%2?+(v*1.16+1.6).toFixed(2):v)]:r[2];o["line-opacity"]=/^tunnel/.test(i)?.6:1}}
    else if(/rail/.test(i))o["line-color"]=C.rail;else if(/path/.test(i))o["line-color"]=C.miC;else if(/water/.test(i))o["line-color"]=C.water;else if(/boundary|park|aeroway/.test(i))o["line-color"]=C.line}
  else if(l.type==="symbol"&&!/shield/.test(i)){o["text-color"]=/water/.test(i)?C.water2:/highway/.test(i)?C.road:C.txt;o["text-halo-color"]=C.halo;o["text-halo-width"]=1.6}
  else if(i==="dirt")o["line-color"]=C.dirt;
  return o;
}
function style(base,night){
  const s=JSON.parse(JSON.stringify(base));s.layers=s.layers.filter(l=>!/^poi_|^building-3d|service_track/.test(l.id));
  for(const l of s.layers)if(l.id==="landuse_residential")delete l.maxzoom;
  // Χωράφια, βιομηχανικές ζώνες (κλειστό γκρι με περίγραμμα), μαγαζιά και σπίτια
  const add=(before,l)=>s.layers.splice(s.layers.findIndex(x=>x.id===before),0,{source:"openmaptiles",paint:{},...l}),cls=a=>["match",["get","class"],a,true,false];
  add("landuse_residential",{id:"tw-farm",type:"fill","source-layer":"landcover",filter:cls(["farmland"])});
  add("landuse_pitch",{id:"tw-shop",type:"fill","source-layer":"landuse",filter:cls(["commercial","retail"])});
  add("landuse_pitch",{id:"tw-ind",type:"fill","source-layer":"landuse",filter:cls(["industrial","garages","quarry"])});
  add("landuse_pitch",{id:"tw-indl",type:"line","source-layer":"landuse",minzoom:10,filter:cls(["industrial"]),paint:{"line-width":["interpolate",["linear"],["zoom"],10,.6,16,3]}});
  {const f=s.layers.findIndex(l=>l.type==="symbol");s.layers.splice(f,0,{id:"tw-roof",type:"fill-extrusion",source:"openmaptiles","source-layer":"building",minzoom:14.5,filter:["!=",["get","hide_3d"],true],paint:{"fill-extrusion-height":["min",["coalesce",["get","render_height"],5],40],"fill-extrusion-base":["coalesce",["get","render_min_height"],0],"fill-extrusion-opacity":.85}})}
  // Διακεκομμένη γραμμή λωρίδων πάνω στην άσφαλτο, όταν είσαι κοντά
  {const f=s.layers.findIndex(l=>l.type==="symbol"||l.type==="fill-extrusion");s.layers.splice(f,0,{id:"tw-dash",type:"line",source:"openmaptiles","source-layer":"transportation",minzoom:14.8,filter:["all",["match",["get","class"],["motorway","trunk","primary","secondary"],true,false],["!=",["get","brunnel"],"tunnel"],["!=",["get","ramp"],1]],paint:{"line-width":["interpolate",["linear"],["zoom"],15,.9,20,3.2],"line-dasharray":[7,8],"line-opacity":["interpolate",["linear"],["zoom"],14.8,0,15.3,.95]}})}
  // Χωματόδρομοι και μικροί δρόμοι: διακεκομμένη
  const at=s.layers.findIndex(l=>l.id==="road_minor");
  s.layers.splice(at+1,0,{id:"dirt",type:"line",source:"openmaptiles","source-layer":"transportation",minzoom:12,filter:["any",["match",["get","class"],["track","service"],true,false],["all",["==",["get","surface"],"unpaved"],["match",["get","class"],["minor","tertiary"],true,false]]],layout:{"line-join":"round"},paint:{"line-color":(night?NIGHT:DAY).dirt,"line-width":W([12,1.2],[14,2.6],[20,12]),"line-dasharray":[2,1.1]}});
  for(const l of s.layers){Object.assign(l.paint=l.paint||{},props(l,night));if(/^highway-name-(major|minor)/.test(l.id))l.layout["text-size"]=["interpolate",["linear"],["zoom"],12,13,17,18]}
  return s;
}
const recolor=(map,night)=>{for(const l of map.getStyle().layers){const p=l.source==="openmaptiles"||l.type==="background"||l.id==="dirt"?props(l,night):null;if(l.id==="dirt")map.setPaintProperty("dirt","line-color",(night?NIGHT:DAY).dirt);else for(const k in p)map.setPaintProperty(l.id,k,p[k])}};
// Ύψος του ήλιου σε μοίρες, για να ξέρει πότε σκοτεινιάζει εκεί που είσαι
function sun(t,lat,lng){const R=Math.PI/180,d=t/864e5-10957.5,g=(357.529+.98560028*d)*R,L=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*R,e=23.439*R,ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),dec=Math.asin(Math.sin(e)*Math.sin(L)),st=(280.46062+360.98564737*d+lng)*R-ra;return Math.asin(Math.sin(lat*R)*Math.sin(dec)+Math.cos(lat*R)*Math.cos(dec)*Math.cos(st))/R}
window.Look={style:(b,n)=>({...style(b,n),transition:{duration:0,delay:0}}),recolor,sun};
})();
