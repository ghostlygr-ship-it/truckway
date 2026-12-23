"use strict";
{
const $=i=>document.getElementById(i),A=window.Android,N=window.Nav,Q=window.Poi,I=window.I,t=I.t;
const TW=window.TW||{},ON=!!TW.url,VER=19,GET=TW.url+"/functions/v1/get";
const S={get(k,d){try{const v=localStorage.getItem("tw:"+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem("tw:"+k,JSON.stringify(v))}catch{}}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const num=s=>parseFloat(String(s).replace(",","."));
let truck=S.get("truck",null);const KIND={truck:{height:4,weight:40,length:16.5,width:2.55,top:80,cost:"truck"},rigid:{height:3.8,weight:18,length:10,width:2.55,top:80,cost:"truck"},bus:{height:3.7,weight:18,length:13,width:2.55,top:100,cost:"bus"},car:{height:2.6,weight:3.5,length:6,width:2.1,top:130,cost:"auto"}};const DEF={kind:"truck",...KIND.truck,adr:false,code:"E",toll:false};
let via=null,bans=[],me=null,route=null,dest=null,mode="map",follow=true,muted=S.get("muted",false),along=0,said={},offN=0,lastRe=0,routing=0,sim=0,warned={};
const IC={notruck:'<circle cx="12" cy="12" r="9.500"/><path d="M5 10h8v5H5zM13 11.500h3l2 2V15h-5"/><path d="m5.500 5.500 13 13"/>',wash:'<path d="M3 19V9h11v10M14 13h4l3 3v3M3 19h18"/><path d="M5 3v2.500M9 2v3.500M13 3v2.500"/>',hidpol:'<path d="M12 3l7 2.500v5c0 4-2.600 7-7 9-4.400-2-7-5-7-9v-5z"/><path d="M8.500 11.500c2-2.400 5-2.400 7 0-2 2.400-5 2.400-7 0zM5 20 19 4"/>',object:'<path d="m12 4 7 3.500v8L12 19l-7-3.500v-8zM5 7.500l7 3.500 7-3.500M12 11v8"/><path d="M2 22h20"/>',adblue:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M9.500 14.500a2.500 2.500 0 0 0 2.500 2.500"/>',fits:'<path d="M2 7h11v9H2zM13 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.800"/><circle cx="16" cy="18" r="1.800"/><path d="m4.500 11 2 2 4-4"/>',noturn:'<path d="M7 21v-8a4 4 0 0 1 4-4h7M14.500 5 18.500 9l-4 4"/><path d="M3 3l18 18"/>',gate:'<path d="M3 21V8l9-5 9 5v13M7 21v-9h10v9M7 15h10M7 18h10"/>',fix:'<path d="M14.5 6.5a4 4 0 0 1 5-5l-2.5 2.5 1 2 2 1L22.5 4.5a4 4 0 0 1-5.5 5L8 18.5a2.100 2.100 0 0 1-3-3z"/>',wait:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',pothole:'<path d="M2 9h5l2 3 2-1 2 5 3-1 2-6h4M5 19h14"/>',badroad:'<path d="M6 21 9 3M18 21 15 3M12 4v2M10.5 10l3 2-3 2 2.5 2M12 19v2"/>',works:'<path d="M9 21l3-14 3 14M7 21h10M10.6 13h2.8M12 7V3"/><path d="M3 21h18"/>',broken:'<path d="M3 16V9h10v7M13 11h4l3 3v2M3 16h17"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/><path d="m16 3-2 3h3l-2 3"/>',bridge:'<path d="M3 20V9h18v11M3 9V6h18v3M9 20v-5a3 3 0 0 1 6 0v5"/>',accident:'<path d="m12 2 2.2 6 6-2-3 5.5 5 3.5-6.3.6.4 6-4.3-4-4.3 4 .4-6-6.3-.6 5-3.5-3-5.5 6 2z"/>',jam:'<path d="M4 17h16v-4l-2-1-1.5-4h-9L6 12l-2 1zM7 17v2M17 17v2M9 5h6"/>',lane:'<path d="M5 21 8 3M19 21 16 3M9 10l6 5M15 10l-6 5"/>',police:'<path d="M12 3c3 2 5 2 8 2 0 8-2 13-8 16C6 18 4 13 4 5c3 0 5 0 8-2zM9 11l2 2 4-4"/>',slippery:'<path d="M7 11h10l-1.5-5h-7zM6 11v4h12v-4M8 18c-3 1 1 2-2 4M16 18c-3 1 1 2-2 4"/>',narrow:'<path d="M8 3v5l-3 4 3 4v5M16 3v5l3 4-3 4v5"/>',closed:'<circle cx="12" cy="12" r="9"/><path d="M7 12h10"/>',park_free:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M10 17V7h3a3 3 0 0 1 0 6h-3"/>',park_full:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8 8 8 8M16 8l-8 8"/>',theft:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',park:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M10 17V7h3a3 3 0 0 1 0 6h-3"/>',shower:'<path d="M5 21V7a4 4 0 0 1 8 0M9 10a4 4 0 0 1 8 0zM10 14v1M13 14v1M16 14v1M10 18v1M13 18v1M16 18v1"/>',wc:'<circle cx="7" cy="4.5" r="1.8"/><circle cx="17" cy="4.5" r="1.8"/><path d="M5 9h4v6H5zM6 15v6M8 15v6M17 8l-3 8h6zM16 16v5M18 16v5M12 3v18"/>',food:'<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-8M17 13c-3 0-3-10 0-10z"/>',fuel:'<path d="M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M3 21h13M8 7h3M14 11h2a2 2 0 0 1 2 2v3a1.5 1.5 0 0 0 3 0V9l-3-3"/>',hotel:'<path d="M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-8v5M6.5 11.5v.1"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+"</svg>";
const T={};for(const[k,c,x]of[["accident","#c8281f",3],["jam","#b05200",3],["lane","#946200",12],["works","#946200",168],["broken","#a01c50",3],["police","#2457c5",2],["hidpol","#1b3f94",2],["object","#b05200",4],["wait","#2457c5",4],["pothole","#6b4a2f",720],["badroad","#6b4a2f"],["slippery","#0c7189",6],["closed","#7440a8",72],["bridge","#c8281f"],["narrow","#7440a8"],["park_free","#187a3d",2],["park_full","#57534e",2],["theft","#3a4149",8760],["gate","#0b6e6e"],["fits","#12883f"],["noturn","#d7261e"],["notruck","#d7261e"],["shower","#0c7189"],["noshower","#57534e"]])T[k]=[,c,svg(k),x];
let reps=S.get("reps",[]);
// Όσες αναφορές γράφτηκαν πριν υπάρξει κοινός server, ανεβαίνουν τώρα μία φορά
if(window.TW&&window.TW.url&&!S.get("up1",0)){for(const r of reps)if(!r.srv&&r.mine!==false)r.pend=true,r.mine=true;S.set("reps",reps);S.set("up1",1)}
// Εκεί που ο νόμος απαγορεύει στον οδηγό τέτοιες ειδοποιήσεις, η αστυνομία δεν φαίνεται και δεν ακούγεται
const POL=/^(police|hidpol)$/,NOPOL=/^(DE|FR|CH|LI|CY|MK)$/,polOk=p=>!NOPOL.test(Rules.country(p)||"");
const live=r=>T[r.type]&&!(POL.test(r.type)&&!(r.pk??(r.pk=polOk(r.p))))&&!(POL.test(r.type)&&me&&!polHere())&&!(T[r.type][3]&&Date.now()-r.t>T[r.type][3]*36e5);
const blocks=r=>r.type==="notruck"&&/truck|rigid/.test(truck.kind)&&truck.weight>3.5||r.type==="closed"||r.type==="narrow"||r.type==="bridge"&&r.h<truck.height+.05;

// «Δεν στρίβει φορτηγό»: h είναι η κατεύθυνση που θα έπαιρνε μετά τη στροφή. Πιάνει μόνο αν η διαδρομή μου στρίβει εκεί, προς τα εκεί.
const turnHit=(r,rt)=>r.type==="noturn"&&live(r)&&truck.kind==="truck"?rt.mans.find(m=>m.type>=9&&m.type<=16&&N.dist(rt.pts[m.i],r.p)<45&&Math.abs((N.bearing(rt.pts[m.i],N.at(rt,m.at+35).p)-r.h+540)%360-180)<50):null;

/* δίκτυο, μέσα από το Android */
let hid=0;const hw={};
window.__http=(id,code,body)=>{const f=hw[id];delete hw[id];f&&f({code,body})};
const http=(url,body="",ms=35000)=>new Promise((ok,bad)=>{if(!A||!A.http)return bad(Error("net"));const id=++hid,k=setTimeout(()=>{delete hw[id];bad(Error("net"))},ms);hw[id]=r=>{clearTimeout(k);if(!r.code)return bad(Error("net"));let j;try{j=JSON.parse(r.body)}catch{return bad(Error("busy"))}r.code===200?ok(j):bad(Object.assign(Error("api"),{code:r.code,err:j.error_code}))};A.http(id,url,body)});
const why=e=>e.message==="net"?t("net"):e.code===429||e.message==="busy"||e.code>=500?t("busy"):"";
const say=x=>{if(!muted&&A&&A.say)A.say(x)};
let tt=0,undo=null;
function toast(m,u){$("toast-m").textContent=m;undo=u||null;$("toast-b").hidden=!u;$("toast").hidden=false;clearTimeout(tt);tt=setTimeout(()=>$("toast").hidden=true,u?8000:5000)}
$("toast-b").onclick=()=>{undo&&undo();$("toast").hidden=true};

/* χάρτης */
const dark=()=>{const p=me?me.p:S.get("last",[5.3,51.9]);return Look.sun(Date.now(),p[1],p[0])<-1};
let night=dark();document.body.classList.toggle("night",night);
// Μόλις σκοτεινιάζει ή ξημερώνει, ο χάρτης αλλάζει μόνος του
const dusk=()=>{const n=dark();if(n===night)return;night=n;document.body.classList.toggle("night",n);if(ready)Look.recolor(map,n)};setInterval(dusk,60000);document.addEventListener("visibilitychange",dusk);
let map=null,ready=false,puck,flag,pins=[],parks=[];
const line=c=>({type:"Feature",properties:{},geometry:{type:"LineString",coordinates:c}});
try{
  map=new maplibregl.Map({container:"map",style:Look.style(window.BASE,night),center:S.get("last",[5.3,51.9]),zoom:S.get("last",null)?12:6,attributionControl:false,pitchWithRotate:false,maxPitch:60});
  map.addControl(new maplibregl.AttributionControl({compact:false}),"bottom-right");
  map.on("style.load",()=>{ready=true;favPins();
    const first=(map.getStyle().layers.find(l=>l.type==="symbol")||{}).id;
    map.addSource("route",{type:"geojson",data:line([])});
    map.addSource("alts",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    map.addLayer({id:"r-alt0",type:"line",source:"alts",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#4c5866","line-width":["interpolate",["linear"],["zoom"],6,5.5,16,15]}},first);
    map.addLayer({id:"r-alt",type:"line",source:"alts",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#aab6c4","line-width":["interpolate",["linear"],["zoom"],6,3.2,16,10]}},first);
    map.addLayer({id:"r-case",type:"line",source:"route",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#0b2f7a","line-width":["interpolate",["linear"],["zoom"],6,6,16,17]}},first);
    map.addLayer({id:"r-line",type:"line",source:"route",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#3b82ff","line-width":["interpolate",["linear"],["zoom"],6,3.5,16,12]}},first);
    map.addSource("last",{type:"geojson",data:line([])});
    map.addLayer({id:"l-case",type:"line",source:"last",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#6d0f0a","line-width":["interpolate",["linear"],["zoom"],6,6,16,17]}},first);
    map.addLayer({id:"l-line",type:"line",source:"last",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#f0352b","line-width":["interpolate",["linear"],["zoom"],6,3.5,16,12]}},first);
    {const Z=[13.6,2.6,14.6,3.9,15.5,6,16.5,10,18,26],mk2=k=>["interpolate",["linear"],["zoom"],...Z.map((v,i)=>i%2?["*",["get",k],v]:v)],W=mk2("n"),O=mk2("o");map.addSource("lanes",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    const la=(id,k,p)=>map.addLayer({id,type:"line",source:"lanes",minzoom:13.6,filter:["==",["get","k"],k],layout:{"line-join":"round"},paint:{"line-offset":O,...p}},first);
    la("w-line","w",{"line-color":"#3b82ff","line-width":W});la("w-edge","e",{"line-color":"#ffffff","line-width":["interpolate",["linear"],["zoom"],14,.9,16,2,18,4]});la("w-dash","d",{"line-color":"#ffffff","line-width":["interpolate",["linear"],["zoom"],14,.7,16,1.6,18,3.2],"line-dasharray":[6,6]})}
    map.addSource("trk",{type:"geojson",data:line([])});map.addLayer({id:"trk",type:"line",source:"trk",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#19c463","line-width":["interpolate",["linear"],["zoom"],10,3,16,8],"line-dasharray":[1.2,1.4]}});trkDraw();
    map.addSource("back",{type:"geojson",data:line([])});map.addLayer({id:"back",type:"line",source:"back",paint:{"line-color":"#d7261e","line-width":4,"line-dasharray":[2,1.5]}});
    if(!map.hasImage("gas-i"))map.addImage("gas-i",gasImg(),{pixelRatio:2});map.addLayer({id:"gas",type:"symbol",source:"openmaptiles","source-layer":"poi",minzoom:13.5,filter:["==",["get","class"],"fuel"],layout:{visibility:mode==="nav"?"none":"visible","icon-image":"gas-i","icon-size":["interpolate",["linear"],["zoom"],13.5,.6,16,1],"icon-allow-overlap":true,"icon-pitch-alignment":"viewport","icon-rotation-alignment":"viewport"}});
    map.addSource("bans",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    map.addLayer({id:"b-line",type:"line",source:"bans",minzoom:10.5,layout:{"line-cap":"round"},paint:{"line-color":["case",["get","stop"],"#d7261e","#d98200"],"line-width":["interpolate",["linear"],["zoom"],11,2,16,8],"line-opacity":.75}},first);
    map.addLayer({id:"b-sign",type:"symbol",source:"bans",minzoom:12.5,filter:["get","stop"],layout:{"symbol-placement":"line-center","icon-image":["get","icon"],"icon-rotation-alignment":"viewport","icon-pitch-alignment":"viewport","icon-size":["interpolate",["linear"],["zoom"],11,.42,14,.62,17,.8],"icon-padding":3,"symbol-sort-key":["get","o"]}});
    map.on("click",e=>{const b=map.queryRenderedFeatures([[e.point.x-14,e.point.y-14],[e.point.x+14,e.point.y+14]],{layers:["b-sign","b-line"]})[0];if(b)toast((b.properties.stop?t("nopass")+": ":"")+b.properties.why+".")});
    drawRoute();drawPins();drawBans();cells()});
  map.on("moveend",()=>{if(ready&&mode!=="nav")cells()});
  let tiles=false;map.on("sourcedata",e=>{if(!tiles&&e.sourceId==="openmaptiles"&&e.tile){tiles=true;$("nomap").hidden=true}});map.on("error",e=>{if(!tiles&&/openmaptiles/.test(e.sourceId||"")){$("nomap").textContent=t("nomap");$("nomap").hidden=false}});
  addEventListener("online",()=>{if(!tiles)return location.reload();if(Off.missed()){const x=map.getSource("openmaptiles");x.setTiles(x.tiles)}});
  map.on("dragstart",()=>{follow=false;off=Date.now()});map.on("zoomstart",e=>{if(e.originalEvent){follow=false;off=Date.now()}});map.on("rotate",rose);map.getCanvasContainer().addEventListener("pointerdown",()=>{cam.hold=true},true);for(const k of["pointerup","pointercancel"])addEventListener(k,()=>{cam.hold=false},true);
  let lp=0;const cl=()=>clearTimeout(lp);
  map.on("touchstart",e=>{cl();if(e.points.length===1&&!busyNav())lp=setTimeout(()=>spot([e.lngLat.lng,e.lngLat.lat]),650)});
  for(const k of["touchend","touchmove","touchcancel","movestart"])map.on(k,cl);
  map.on("click",e=>{if(mode!=="plan"||alts.length<2)return;const k=14,f=map.queryRenderedFeatures([[e.point.x-k,e.point.y-k],[e.point.x+k,e.point.y+k]],{layers:["r-alt"]})[0];if(f)altPick(f.properties.i)});
  map.on("contextmenu",e=>{if(!busyNav()&&Date.now()-spT>900)spot([e.lngLat.lng,e.lngLat.lat])});
}catch(e){$("nomap").textContent=t("oldwv");$("nomap").hidden=false}
const PUMP="M5 21V5.500A2.500 2.500 0 0 1 7.500 3h6A2.500 2.500 0 0 1 16 5.500V12h.8a2.200 2.200 0 0 1 2.200 2.200V17a1 1 0 0 0 2 0V9.600l-2.600-2.600 1.200-1.200 2.700 2.700c.4.4.7 1 .7 1.600V17a2.700 2.700 0 0 1-5.400 0v-2.800a.5.500 0 0 0-.5-.5H16V21h1v1.600H4V21zM7.600 5.600v5h5.800v-5z",gasSvg=`<svg viewBox="0 0 26 26"><path d="${PUMP}" transform="translate(-.5 .3)" fill="#fff" fill-rule="evenodd" stroke="none"/></svg>`;
function gasImg(){const c=document.createElement("canvas");c.width=c.height=88;const x=c.getContext("2d");x.fillStyle="#fff";x.beginPath();x.roundRect?x.roundRect(2,2,84,84,20):x.rect(2,2,84,84);x.fill();x.fillStyle="#0a7d3b";x.beginPath();x.roundRect?x.roundRect(8,8,72,72,15):x.rect(8,8,72,72);x.fill();x.translate(12,12);x.scale(2.460,2.460);x.fillStyle="#fff";x.fill(new Path2D(PUMP),"evenodd");return x.getImageData(0,0,88,88)}
const mk=(cls,html,p,o)=>{const e=document.createElement("div");e.className=cls;e.innerHTML=html;return new maplibregl.Marker({element:e,...o}).setLngLat(p).addTo(map)};
const drawBack=(a,b)=>{if(ready)map.getSource("back").setData(line(a?[a,b]:[]))};
function drawRoute(){if(!ready)return;drawBack();lanesOn();map.getSource("route").setData(line(route?route.pts:[]));{let L=[];if(route&&route.len>1500){const c=N.at(route,route.len-1000).p;L=[c,...route.pts.filter((p,i)=>route.cum[i]>route.len-1000)]}map.getSource("last").setData(line(L))}if(flag){flag.remove();flag=null}if(dest)flag=mk("flag","",dest.p)}
function drawPins(){if(!map)return;pins.forEach(x=>x.remove());reps=reps.filter(r=>live(r)&&(r.srv||r.pend||Date.now()-r.t<366*864e5));pins=reps.map(r=>{const m=mk("pin",T[r.type][2],r.p);m.getElement().style.background=T[r.type][1];if(/^(fits|noturn)$/.test(r.type))m.getElement().classList.add("sig");m.getElement().onclick=e=>{e.stopPropagation();openPin(r)};return m})}
function drawParks(l){parks.forEach(x=>x.remove());parks=map?l.map(k=>{const m=mk("pin pk"+(k.bad?" bad":""),"P",k.p);m.getElement().onclick=e=>{e.stopPropagation();choose(k)};return m}):[]}
let head=S.get("head",true),off=0;
// Πυξίδα: τα γράμματα γυρίζουν με τον χάρτη και μένουν όρθια
function rose(){const b=map?map.getBearing():0,L4=t("nesw").split(",");$("rose").innerHTML=`<g transform="rotate(${-b} 30 30)"><path d="M30 17 35 30H25z" fill="#c8281f"/><path d="M30 43 35 30H25z" fill="#9aa7b4"/></g>`+L4.map((c,i)=>{const a=(i*90-b)*Math.PI/180;return`<text class="${i?"":"n"}" x="${(30+22*Math.sin(a)).toFixed(1)}" y="${(30-22*Math.cos(a)).toFixed(1)}">${c}</text>`}).join("")}
$("compass").onclick=()=>{head=!head;S.set("head",head);$("compass").classList.toggle("lock",!head);follow=true;if(me)camera(cam.b||me.p,mode==="nav"&&route?N.at(route,along).dir:me.dir);else if(map)map.easeTo({bearing:0})};
const ARW='<svg viewBox="0 0 46 46" class="puck"><circle cx="23" cy="23" r="21" fill="#fff"/><path d="M23 6 36 37 23 30 10 37z" fill="#1f5fd6"/></svg>';
// Βελάκι και χάρτης κινούνται μαζί, καρέ-καρέ, ώστε το βελάκι να μένει ακίνητο στην οθόνη και ο δρόμος να φαίνεται μπροστά
const cam={on:false,t:0,d:1000};
function camera(p,dir,jump){
  if(!map||!me)return;const now=performance.now();
  if(!puck)puck=mk("",ARW,p,{rotationAlignment:"map",pitchAlignment:"viewport"});
  if(!follow&&me.v>2.5&&Date.now()-off>12000&&mode!=="plan")follow=true;
  const c=cam.p||p,far=N.dist(c,p)>400;
  cam.a=jump||far?p:c;cam.b=p;cam.da=jump||far||cam.dir==null?dir||0:cam.dir;cam.db=(jump||far?dir||0:cam.da+(((dir||0)-cam.da+540)%360-180));
  cam.d=Math.max(350,Math.min(1400,now-cam.t||1000));cam.t=now;
  if(!cam.on){cam.on=true;requestAnimationFrame(frame)}
}
// Ζουμάρει σιγά σιγά όσο πλησιάζει η στροφή, και ξανανοίγει μόλις περάσει
const nearZoom=(g,d,k,type)=>{if(!(d>0)||type===8||type===7)return g;const far=700*k,near=160*k,top=17.7;return d>=far?g:d<=near?Math.max(g,top):g+(Math.max(g,top)-g)*(far-d)/(far-near)};
function frame(){
  const f=Math.min(1,(performance.now()-cam.t)/cam.d),p=cam.p=[cam.a[0]+f*(cam.b[0]-cam.a[0]),cam.a[1]+f*(cam.b[1]-cam.a[1])];cam.dir=cam.da+Math.min(1,f*1.6)*(cam.db-cam.da);
  puck.setLngLat(p).setRotation(cam.dir);let more=f<1;
  if(cam.hold)more=true;else if(follow&&mode!=="plan"&&!map.isEasing()){
    const nav=mode==="nav",h=map.getContainer().clientHeight,up=head&&(nav||me.v>2.5||cam.up),v=me.v*3.6;cam.up=up;
    let z=map.getZoom(),g=z<11?14.5:z;if(nav){g=v>75?14.8:v>40?15.7:16.5;if(route){const m=N.next(route,along),d=m.at-along,big=v>75?1.6:1;g=nearZoom(g,d,big,m.type);const q=(route.tolls||[]).find(x=>x.at>along-30&&x.s&&x.s.lanes);if(q&&q.at-along<450)g=Math.max(g,17.2)}}
    const dz=g-z;if(Math.abs(dz)>.02){z+=Math.abs(dz)>4?dz:dz*.06;more=true}
    const w=up?cam.dir:head?map.getBearing():0;let db=((w-map.getBearing()+540)%360)-180;if(Math.abs(db)>.3)more=true;
    const pt=nav&&up?50:0,dp=pt-map.getPitch();if(Math.abs(dp)>.5)more=true;
    map.jumpTo({center:p,zoom:z,bearing:map.getBearing()+db*(Math.abs(db)>25?.12:.5),pitch:Math.abs(dp)>.5?map.getPitch()+dp*.12:pt,padding:{top:up?h*.42:0,bottom:0,left:0,right:0}});
  }
  if(more)requestAnimationFrame(frame);else cam.on=false;
}

/* GPS */
let lastFix=0,lastV=0,coast=0;
window.gps=(lat,lng,acc,v,dir)=>{if(sim)return;if(mode==="nav"&&acc>100)return; // μέσα στο τούνελ έρχονται πρόχειρες θέσεις από τις κεραίες
  lastFix=Date.now();lastV=v;coast=0;$("speed").classList.remove("lost");fix([lng,lat],acc,v,dir)};
// Τούνελ: χωρίς GPS συνεχίζει πάνω στη διαδρομή με την τελευταία ταχύτητα, ως 20 λεπτά
setInterval(()=>{const n=Date.now(),dt=Math.min(3,(n-(coast||lastFix))/1000);if(mode!=="nav"||sim||!route||!lastFix||lastV<5||n-lastFix<3000||n-lastFix>12e5||offN||route.len-along<300)return;
  coast=n;$("speed").classList.add("lost");const q=N.at(route,along+lastV*dt);fix(q.p,20,lastV,q.dir)},1000);
// Κατεβάζει από πριν τον χάρτη για τα επόμενα 35 χιλιόμετρα, για τούνελ και σημεία χωρίς σήμα
let ahead=-1,got={};
async function prefetch(){
  if(!route||!map||ahead>=0&&along-ahead<8000&&along>=ahead)return;ahead=along;const r=route;let tpl;try{tpl=await Off.tpl()}catch{ahead=-1;return}
  const T14=p=>{const n=16384,y=Math.asin(Math.tanh?Math.sin(p[1]*Math.PI/180):0);return[Math.floor((p[0]+180)/360*n),Math.floor((1-Math.atanh(Math.sin(y))/Math.PI)/2*n)]},L=[];
  for(let m=along;m<Math.min(r.len,along+35000);m+=600){const q=N.at(r,m),k=.011;for(const o of[0,-1,1]){const a=(q.dir+90)*Math.PI/180,t14=T14([q.p[0]+o*k*Math.sin(a),q.p[1]+o*k*.62*Math.cos(a)]),id=t14.join("/");if(!got[id]){got[id]=1;L.push(tpl.replace("{z}",14).replace("{x}",t14[0]).replace("{y}",t14[1]))}}}
  const w=async()=>{while(L.length&&route){try{await(await fetch(L.shift())).arrayBuffer()}catch{}}};w();w();
}
// Στη Μεγάλη Βρετανία όλα σε μίλια. Στη θάλασσα μένει ό,τι ίσχυε.
let unT=0;function unit(p){const n=Date.now();if(n-unT<4000)return;unT=n;const c=Rules.country(p);landIn(c);if(!c||(c==="GB")===I.mi)return;I.mi=c==="GB";$("kmhu").textContent=I.mi?"mph":"km/h";const e=lims.find(x=>along>=x[0]-3&&along<x[1]);if(e)$("limit").textContent=lim(e[2])}
const lim=l=>I.mi?UK.mph(l):Math.round(l);
function fix(p,acc,v,dir){
  const first=!me,old=me;if(dir==null||dir<0||v<2)dir=old?old.dir:0;else if(old&&!sim){const q=(dir-old.dir+540)%360-180;dir=(old.dir+q*(Math.abs(q)>30?.8:.45)+360)%360}
  me={p,acc,v,dir,t:Date.now()};if(!sim&&acc<60)crumb(p);if(inbox)setTimeout(goInbox,0);unit(p);trkFix(p,acc,v);$("kmh").textContent=Math.round(v*(I.mi?2.23694:3.6));if(!sim)clock();
  if(first){setTimeout(sync,300);dusk()}if(first||Math.random()<.05)S.set("last",p);
  if(mode==="nav")drive();else{camera(p,dir,first);hazards()}
  passed();actMove();
}
const coastBack=()=>Date.now()-(drive.c||0)<15000;
function drive(){
  if(coast)drive.c=Date.now();
  let s=N.snap(route,me.p,along-(coastBack()?4000:150),along+1500+me.v*10);if(s.off>60){const g=N.snap(route,me.p);if(g.off<s.off)s=g}
  const lim=Math.max(45,Math.min(me.acc*1.5,90));
  if(s.off>lim){camera(me.p,me.dir);if(me.v>1.5||s.off>200)offN++;if(drive.b)drawBack(me.p,s.p);if(offN>=4&&Date.now()-lastRe>15000){lastRe=Date.now();toast(t("off"));calc(dest,true)}return}
  if(offN||drive.b){drawBack();drive.b=0}offN=0;along=s.along;camera(s.p,s.dir);if(!said.gate&&route.len-along<2500&&Q.big(truck)){const g=gateAt();if(g){said.gate=1;const x=t("gate")+": "+I.say(N.dist(g.p,dest.p));say(x+".");toast(x)}}
  const left=route.len-along,sec=route.time-N.timeAt(route,along);
  if(left<40||left<120&&me.v<.8){tripEnd();trkEnd();say(t("arrived"));toast(t("arrived"));return stop()}
  if(via&&along>N.snap(route,via.p).along-45){say(t("stoparr",{d:dest.n}));toast(t("stoparr",{d:dest.n}));via=null}
  if(!sim&&Date.now()-lastCell>25000){lastCell=Date.now();cells([N.at(route,along).p,N.at(route,along+Math.max(4000,me.v*600)).p])}
  prefetch();
  const m=N.next(route,along),d=Math.max(0,m.at-along);
  $("t-i").innerHTML=icon(m);$("t-d").textContent=I.km(d);$("t-n").textContent=m.type>=4&&m.type<=6&&d>150&&dest?dest.n:m.instruction;if(!said.sz){said.sz=1;setTimeout(size,0)}
  const g=m.sign||{},tw=[...(g.exit_number_elements||[]).map(x=>"⇱ "+x.text),...(g.exit_toward_elements||[]).slice(0,2).map(x=>x.text)].join(" · ");$("t-s").textContent=tw;
  $("g-a").textContent=new Date(Date.now()+(sec+rests(sec))*1000).toTimeString().slice(0,5);$("g-t").textContent=I.dur(sec);$("g-k").textContent=I.km(left);
  junctions();junc(m,d);voice(m,d);hazards();road();tollBar();fuelBar();
}
function voice(m,d){
  const v=Math.max(me.v,5),k=m.i,q=said[k]||(said[k]={});
  const near=Math.max(45,v*7),hvy=truck.kind!=="car",mid=Math.max(hvy&&v>11?500:250,v*28),far=v>(hvy?14:19)?2000:0,al=m.verbal_transition_alert_instruction||m.instruction;
  if(d<=near){if(!q.n){q.n=q.m=q.f=1;say(m.verbal_pre_transition_instruction||m.instruction)}}
  else if(d<=mid){if(!q.m){q.m=q.f=1;if(d>near*1.6)say(I.say(d)+": "+al+laneSay(m))}}
  else if(far&&d<=far&&!q.f){q.f=1;if(d>mid*1.5)say(I.say(d)+": "+al+laneSay(m))}
}
function hazards(){
  let b=null;const reach=Math.max(3000,me.v*600); // περίπου 10 λεπτά μπροστά
  for(const r of reps){if(!live(r)||r.type==="fits"||r.type==="noturn"&&(mode!=="nav"||!turnHit(r,route))||/^(park|gate|shower|noshower)/.test(r.type)&&mode==="nav")continue;let d;
    if(mode==="nav"){const s=N.snap(route,r.p,along,along+reach);if(s.off>70)continue;d=s.along-along;if(d<15)continue}
    else{d=N.dist(me.p,r.p);if(d>5000||/^(park|gate|shower|noshower)/.test(r.type))continue; // χωρίς προορισμό: ό,τι είναι μπροστά, προς τα εκεί που πάω
      if(me.v>3){const q=Math.abs((N.bearing(me.p,r.p)-me.dir+540)%360-180);if(q>(d<400?75:45))continue}else if(d>3000)continue}
    if(!b||d<b.d)b={r,d}}
  if(mode==="nav")for(const o of onB){const d=o.at-along;if(d>15&&d<reach&&(!b||d<b.d))b={ban:o,d}}
  $("warn").hidden=!b||!$("junc").hidden&&b.d>N.next(route,along).at-along+1000;if(!b)return;
  const x=b.ban||b.r,c=b.ban?Q.why(b.ban.l,truck):t(b.r.type)+(b.r.h&&b.r.type==="bridge"?" "+I.num(b.r.h.toFixed(2))+" "+t("m"):""),bad=b.ban?t("nopass"):b.r.type==="bridge"&&b.r.h<truck.height+.05?t("nofit"):b.r.type==="noturn"||b.r.type==="notruck"&&blocks(b.r)?t("nopass"):"",id=x.id||"b"+x.i;
  const cap=c[0].toUpperCase()+c.slice(1);$("warn").className=bad||/bridge|closed|narrow|accident|noturn|notruck/.test(b.r?b.r.type:"bridge")?"":"soft";
  $("warn").innerHTML=(b.ban?'<svg viewBox="0 0 24 24"><path d="M12 3 2 20h20zM12 10v4M12 17v.1"/></svg>':T[b.r.type][2])+`<div><b>${esc(t("ind",{c:cap,d:I.km(b.d)}))}</b>${bad?`<span>${esc(bad)}</span>`:""}</div>`;
  // Μία φορά από μακριά, και ξανά λίγο πριν
  if((mode==="nav"||mode==="map"&&me.v>3)&&b.d>60&&(!warned[id]||warned[id]>1500&&b.d<Math.max(500,me.v*25))){const again=warned[id]>1500;warned[id]=again?1:Math.max(1,b.d);if(mode==="map"||b.r)ting();say(t("warn")+". "+t("ind",{c:cap,d:I.say(b.d)})+(bad?". "+bad:"")+".")}
}
/* δρόμοι που δεν χωράει το όχημα */
const CELL=.15,cs={},want=[];let bad=0,lastCell=0,busy=false,onB=[],coolB=0;
const OV=["https://ovp.dresel.systems/api/interpreter","https://overpass.private.coffee/api/interpreter"];let ov=0;
const over=async(q,ms)=>{for(let i=0;;i++){try{return await http(OV[ov],"data="+encodeURIComponent(q),ms)}catch(e){ov=(ov+1)%OV.length;if(i)throw e}}};
const idb=new Promise(ok=>{try{const r=indexedDB.open("tw",1);r.onupgradeneeded=()=>r.result.createObjectStore("cells");r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch{ok(null)}});
const dget=async k=>{const d=await idb;return d?new Promise(ok=>{const q=d.transaction("cells").objectStore("cells").get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)}):null},dput=async(k,v)=>{const d=await idb;if(d)try{d.transaction("cells","readwrite").objectStore("cells").put(v,k)}catch{}};
function cells(pts){
  const add=(x,y)=>{const k=x+"_"+y;if(!cs[k]&&!want.includes(k))want.push(k)};
  if(pts)pts.forEach(p=>add(Math.floor(p[0]/CELL),Math.floor(p[1]/CELL)));
  else{if(!map||map.getZoom()<11)return;want.length=0;const b=map.getBounds(),x0=Math.floor(b.getWest()/CELL),x1=Math.floor(b.getEast()/CELL),y0=Math.floor(b.getSouth()/CELL),y1=Math.floor(b.getNorth()/CELL);if((x1-x0+1)*(y1-y0+1)>9)return;for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)add(x,y)}
  pump();
}
async function pump(){
  if(busy||!want.length||!truck||Date.now()<coolB)return;busy=true;const k=want.shift();
  try{let c=await dget(k);if(!c||Date.now()-c.t>14*864e5){const[x,y]=k.split("_").map(Number);try{const j=await over(Q.roads(y*CELL,x*CELL,(y+1)*CELL,(x+1)*CELL));if(j.remark&&!j.elements.length)throw Error("busy");c={t:Date.now(),w:Q.pack(j.elements)};dput(k,c);bad=0}catch(e){bad=Math.min(bad+1,5);coolB=Date.now()+bad*60000;setTimeout(()=>{if(mode!=="nav")cells()},bad*60000+500);if(!c)throw e}}
    cs[k]=c.w;drawBans();onBans()}catch{}
  busy=false;pump();
}
function sign(id,l){
  if(map.hasImage(id))return;const c=document.createElement("canvas");c.width=c.height=96;const x=c.getContext("2d");
  x.fillStyle="#fff";x.beginPath();x.arc(48,48,46,0,7);x.fill();x.strokeStyle="#d7261e";x.lineWidth=12;x.beginPath();x.arc(48,48,38,0,7);x.stroke();x.fillStyle="#15181a";
  if(l.k==="ban"){if(truck.kind==="bus"){x.fillRect(20,34,56,26);x.fillStyle="#fff";for(let i=0;i<4;i++)x.fillRect(25+i*12.5,39,9,8);x.fillStyle="#15181a"}else{x.fillRect(19,33,35,25);x.beginPath();x.moveTo(57,40);x.lineTo(69,40);x.lineTo(77,50);x.lineTo(77,58);x.lineTo(57,58);x.fill()}for(const a of[31,65]){x.beginPath();x.arc(a,62,6.5,0,7);x.fill()}}
  else if(l.k==="tun"){x.font="800 44px system-ui,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(l.v,48,51)}
  else if(l.k==="adr"){x.fillStyle="#e8590c";x.fillRect(24,36,48,24)}
  else{const t=String(l.v).replace(".",",")+(l.k==="w"?"t":"");x.textAlign="center";x.textBaseline="middle";x.font="800 "+(t.length>3?25:31)+"px system-ui,sans-serif";x.fillText(t,48,50);const tri=(a,b,r)=>{x.save();x.translate(a,b);x.rotate(r);x.beginPath();x.moveTo(-7,0);x.lineTo(7,0);x.lineTo(0,8);x.fill();x.restore()};if(l.k==="h"){tri(48,17,0);tri(48,80,Math.PI)}if(l.k==="b"){tri(15,48,-Math.PI/2);tri(81,48,Math.PI/2)}if(l.k==="l"){x.fillRect(28,68,40,4)}}
  map.addImage(id,x.getImageData(0,0,96,96));
}
function drawBans(){
  bans=[];const seen={};for(const k in cs)for(const w of cs[k]){if(seen[w.i])continue;seen[w.i]=1;const l=Q.limit(w.t,truck||DEF);if(l)bans.push({i:w.i,l,g:w.g})}
  if(!ready)return;
  map.getSource("bans").setData({type:"FeatureCollection",features:bans.map(b=>{const id="s"+b.l.k+(b.l.v||"")+(b.l.k==="ban"?truck.kind:"");if(b.l.stop)sign(id,b.l);return{type:"Feature",properties:{i:b.i,stop:b.l.stop,icon:id,o:b.l.k==="h"?0:b.l.k==="ban"?2:1,why:Q.why(b.l,truck||DEF)},geometry:{type:"LineString",coordinates:b.g}}})});
}
// Απαγορεύσεις που πέφτουν πάνω στη διαδρομή
function onBans(){findBans();signs()}
// Στην πλοήγηση φαίνονται μόνο οι πινακίδες που είναι πάνω στη δική μου διαδρομή
function signs(){if(!ready||!map.getLayer("b-sign"))return;const nav=mode==="nav";map.setFilter("b-sign",nav?["all",["get","stop"],["in",["get","i"],["literal",onB.map(o=>o.i)]]]:["get","stop"]);map.setPaintProperty("b-line","line-opacity",nav?.28:.75)}
function findBans(){onB=[];if(!route)return;let a=180,b=90,c=-180,d=-90;for(const p of route.pts){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])}
  for(const w of bans){if(!w.l.stop)continue;const p=w.g[0],q=w.g[w.g.length-1];if(p[0]<a-.001||p[0]>c+.001||p[1]<b-.001||p[1]>d+.001)continue;
    const s=N.snap(route,p);if(s.off>10)continue;const e=N.snap(route,q),h=N.snap(route,w.g[w.g.length>>1]);if(e.off>10||h.off>10)continue;const L=Math.abs(e.along-s.along);
    // Δρόμος που απλώς περνάει από κάτω ή από πάνω δεν μετράει: πρέπει να πηγαίνει μαζί με τη διαδρομή μου
    let W=0;for(let i=1;i<w.g.length;i++)W+=N.dist(w.g[i-1],w.g[i]);const A=Math.abs((N.bearing(p,q)-h.dir+360)%180);if(L<6||L<W*.6||Math.min(A,180-A)>28)continue;
    if(w.l.k==="h"&&w.l.v<4&&(route.mans.filter(m=>m.at<=h.along).pop()||{}).highway)continue;
    onB.push({i:w.i,l:w.l,at:Math.min(s.along,e.along)})}}

function icon(m){
  const t=m.type,a={9:45,10:90,11:135,12:180,13:-180,14:-135,15:-90,16:-45,18:45,19:-45,20:45,21:-45,23:25,24:-25,2:90,3:-90,37:35,38:-35}[t]??0,W='<svg viewBox="0 0 74 74" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  if(t>=4&&t<=6)return W+'<path d="M22 64V12h32l-8 11 8 11H22"/></svg>';
  if(t===26||t===27)return W+`<circle cx="37" cy="37" r="24"/><text x="37" y="47" text-anchor="middle" font-size="28" font-weight="800" fill="#fff" stroke="none">${m.roundabout_exit_count||""}</text></svg>`;
  if(Math.abs(a)===180){const s=a<0?-1:1;return W+`<g transform="translate(37 0) scale(${s} 1)"><path d="M-14 64V28a14 14 0 0 1 28 0v22M3 40l11 12 11-12"/></g></svg>`}
  const r=a*Math.PI/180,x=37+28*Math.sin(r),y=38-28*Math.cos(r),h=q=>[x-17*Math.sin(r+q),y+17*Math.cos(r+q)].map(n=>n.toFixed(1)).join(" ");
  return W+`<path d="M37 66V38L${x.toFixed(1)} ${y.toFixed(1)}M${h(.7)}L${x.toFixed(1)} ${y.toFixed(1)}L${h(-.7)}"/></svg>`;
}

/* διαδρομή */
// Επαγγελματικό όχημα: ο χρόνος με το δικό του όριο, και πάντα εθνική όταν υπάρχει λογική επιλογή
let alts=[];
function bestTrip(j){return tripsOf(j)[0].trip}
function tripsOf(j){
  const top=KIND[truck.kind].top,L=[j.trip,...(j.alternates||[]).map(a=>a.trip)].filter(x=>x&&x.legs).map(trip=>{let T=0,H=0;for(const l of trip.legs)for(const m of l.maneuvers){m.time=Math.max(m.time||0,(m.length||0)/top*3600);T+=m.time;if(m.highway)H+=m.time}return{trip,T,s:T+1.2*(T-H)}});
  const fast=Math.min(...L.map(x=>x.T));return L.filter(x=>x.T<=fast*1.5&&x.T<=fast+3600).sort((a,b)=>a.s-b.s);
}
/* εναλλακτικές διαδρομές: ως τρεις, η καθεμιά πραγματικά διαφορετική και χωρίς γνωστό εμπόδιο */
const differs=(r,o)=>{let n=0;for(let i=0;i<60;i++)if(N.snap(o,N.at(r,r.len*(i+.5)/60).p).off>120)n++;return n>=7};
function altAdd(L){for(const x of L){if(alts.length>2)break;const r=x.r||N.build(x.trip);if(alts.some(a=>!differs(r,a.r)&&!differs(a.r,r))||alts.length&&(r.time>alts[0].r.time*1.6+600||reps.some(k=>turnHit(k,r))))continue;alts.push({trip:x.trip,r})}}
const roadsOf=r=>{const L={};for(const m of r.mans)for(const n of(m.street_names||[]).filter(n=>/^[A-ZΑ-Ω]{1,3}[ -]?\d{1,4}[a-z]?$/.test(n)).slice(0,2))L[n]=(L[n]||0)+(m.end-m.at||0);return Object.keys(L).sort((a,b)=>L[b]-L[a])};
function drawAlts(){if(!ready)return;map.getSource("alts").setData({type:"FeatureCollection",features:mode==="plan"?alts.map((a,i)=>({type:"Feature",properties:{i},geometry:{type:"LineString",coordinates:a.r.pts}})).filter((f,i)=>alts[i].trip!==(route&&route.raw)):[]})}
const tollOf=a=>a.tl===undefined||a.tk!==JSON.stringify([truck.kind,truck.weight,truck.ax,truck.eu])?(a.tk=JSON.stringify([truck.kind,truck.weight,truck.ax,truck.eu]),a.tl=More.tolls(a.r,truck,Rules.country)):a.tl;const eurA=n=>I.num(n<100?(Math.round(n*2)/2).toFixed(n<10?1:0):Math.round(n))+" €";
function altUI(){const b=$("p-alt"),on=alts.length>1&&mode==="plan"&&route;b.hidden=!on;if(on){const R=alts.map(a=>roadsOf(a.r));b.innerHTML=alts.map((a,i)=>{const own=R[i].filter(n=>!R.every(x=>x.includes(n))).slice(0,2),w=(own.length?own:R[i].slice(0,2)).join(" · ");return`<button data-i="${i}" aria-pressed="${a.trip===route.raw}"><b>${I.dur(a.r.time)}</b><span>${I.km(a.r.len)}${(x=>x&&x.sum>=.5?" · ≈"+eurA(x.sum):a.trip.summary&&a.trip.summary.has_toll?" · €":"")(tollOf(a))}</span><span>${esc(w)}</span></button>`}).join("")}drawAlts();size()}
function altPick(i){const a=alts[i];if(!a||!dest||mode!=="plan"||a.trip===route.raw)return;adopt(a.trip,a.r,dest);route.alt=true;shown()}
async function altMore(q,id){
  const c=q.costing,V=[{shortest:true},{use_highways:.35},{use_tolls:truck.toll?.9:0}];
  for(const v of V){if(alts.length>2)return;await new Promise(r=>setTimeout(r,1200));if(id!==routing||mode!=="plan"||!route)return;
    try{const{alternates,...z}=q,j=await http("https://valhalla1.openstreetmap.de/route",JSON.stringify({...z,costing_options:{[c]:{...q.costing_options[c],...v}}}));if(id!==routing||mode!=="plan"||!route)return;const n=alts.length;tripsOf(j);for(const l of j.trip.legs)l.maneuvers=l.maneuvers.map(I.fixm);altAdd([{trip:j.trip}]);if(alts.length>n){altUI();fitPlan()}}catch{return}}
}
function adopt(trip,nr,to,re){route=nr;route.raw=trip;route.tk={...truck};route.dest=to;route.via=via;route.at=Date.now();delete cs.route;ahead=-1;lims=[];limTo=-1;lights=[];lightTo=-1;asking=0;tl=null;route.stop=via?trip.legs[0].summary.length*1000:0;onBans();along=0;said={};offN=0;if(!re)warned={};drawRoute()}
async function calc(to,re){
  if(!me){toast(t("gps"));return}
  const id=++routing,from={lat:me.p[1],lon:me.p[0],type:"break"};if(me.v>2.5){from.heading=Math.round(me.dir);from.heading_tolerance=60}
  const o={height:truck.height,width:truck.width,length:truck.length,weight:truck.weight,use_highways:1,...(Q.big(truck)?{axle_load:Math.min(11.5,truck.weight),axle_count:More.ax(truck),hazmat:!!truck.adr}:{}),use_tolls:truck.toll?0:.5};
  const q={locations:[from,...(via?[{lat:via.p[1],lon:via.p[0],type:"break"}]:[]),...(to.thru&&N.dist(me.p,to.p)>N.dist(to.thru,to.p)+200?[{lat:to.thru[1],lon:to.thru[0],type:"through"}]:[]),{lat:to.p[1],lon:to.p[0],type:"break"}],costing:KIND[truck.kind].cost,costing_options:{[KIND[truck.kind].cost]:o},units:"kilometers",language:I.route};
  const ex=[...(shut.d===to.n+to.p?shut:[]),...reps.filter(r=>live(r)&&blocks(r)&&N.dist(r.p,me.p)>150&&N.dist(r.p,to.p)>150&&N.dist(r.p,me.p)<4e5).slice(0,40).map(r=>({lat:r.p[1],lon:r.p[0]}))];if(ex.length)q.exclude_locations=ex;if(q.locations.length===2)q.alternates=2;
  if(map&&!re)map.setPadding({top:0,bottom:0,left:0,right:0});
  if(!re){alts=[];altUI();$("p-n").textContent=via?t("thento",{n:via.n,d:to.n}):to.n;$("p-t").textContent=t("calc");$("p-s").textContent="";notes=[];$("p-a").innerHTML="";$("p-off").hidden=true;fitBadge(to);$("p-go").disabled=$("p-d").disabled=true}
  try{const j=await http("https://valhalla1.openstreetmap.de/route",JSON.stringify(q));if(id!==routing)return;const TL=tripsOf(j),keep=re&&route&&route.alt?route:null;if(keep&&TL.length>1){const same=x=>{const r=N.build(x.trip);let n=0;for(let i=0;i<60;i++)if(N.snap(keep,N.at(r,r.len*(i+.5)/60).p).off<120)n++;return n};TL.forEach(x=>x.k=same(x));TL.sort((a,b)=>b.k-a.k)}j.trip=TL[0].trip;
    for(const l of j.trip.legs)l.maneuvers=l.maneuvers.map(I.fixm);const nr=N.build(j.trip);
    if(turnTry<4){const H=reps.map(r=>turnHit(r,nr)).filter(Boolean);if(H.length){turnTry++;if(shut.d!==to.n+to.p){shut=[];shut.d=to.n+to.p}const n0=shut.length;for(const m of H){const p=N.at(nr,m.at+30).p;if(!shut.some(q=>N.dist([q.lon,q.lat],p)<8))shut.push({lat:p[1],lon:p[0]})}if(shut.length>n0)return calc(to,re)}}
    adopt(j.trip,nr,to,re);if(keep)route.alt=true;
    if(re){tollsOf(route).catch(()=>{});if(mode==="nav")drive();return}
    trkLoad(to);siteLoad(to);
    alts=[];altAdd([{trip:j.trip,r:nr},...TL.slice(1).map(x=>{for(const l of x.trip.legs)l.maneuvers=l.maneuvers.map(I.fixm);return x})]);shown();altMore(q,id);return
  }catch(e){if(id!==routing)return;
    if(e.message==="net"||navigator.onLine===false){
      if(re){const q=N.snap(route,me.p),x=t("backr",{d:I.km(q.off)});drive.b=1;drawBack(me.p,q.p);toast(x);if(!said.back){said.back=1;say(t("backr",{d:I.say(q.off)})+".")}return}
      const s=await saved(to);if(id!==routing)return;if(s){use(s);shown();toast(t("offr")+".");return}
      $("p-t").textContent="";$("p-s").textContent=t("offnew");size();return}
    const m=why(e)||(e.err===442||e.err===171?t("noroute"):e.err===154?t("far"):t("rerr"));
    if(re)toast(m);else{$("p-t").textContent="";$("p-s").textContent=m;size()}}
}
function fitBadge(to){const f=to.fit,b=$("p-fit");b.hidden=!f;if(!f)return;const ok=["height","weight","length","width"].every(k=>truck[k]<=f[k]+.001);b.className=ok?"":"q";b.textContent=ok?"✓ "+t("fitsv",{v:dims(f)}):t("fitsq",{v:dims(f)})}
// Αποθηκευμένη διαδρομή για τον ίδιο προορισμό, αν το όχημα δεν είναι μεγαλύτερο από τότε
const fits=s=>s.tk.kind===truck.kind&&["height","weight","length","width"].every(k=>truck[k]<=s.tk[k]+.001)&&(!truck.adr||s.tk.adr&&(s.tk.code||"E")<=(truck.code||"E"));
async function saved(to){const l=(await Off.all("packs")).filter(p=>p.trip&&fits(p)&&N.dist(p.dest.p,to.p)<300);for(const p of l.sort((a,b)=>b.t-a.t)){const r=N.build(p.trip);if(N.snap(r,me.p).off<30000)return p}return null}
function use(s){alts=[];route=N.build(s.trip);route.raw=s.trip;route.tk=s.tk;route.dest=s.dest;route.via=s.via;route.at=s.t;route.pack=s;route.jn=s.jn||{};if(s.tolls)route.tolls=s.tolls;via=s.via||null;ahead=0;lims=s.lims||[];limTo=s.limTo??-1;lights=s.lights||[];lightTo=s.lightTo??-1;asking=0;tl=null;cs.route=s.ban||[];drawBans();onBans();along=Math.max(0,N.snap(route,me.p).along);if(via&&along>N.snap(route,via.p).along)via=null;said={};offN=0;warned={};route.stop=0;drawRoute()}
function shown(){
    $("p-t").textContent=I.dur(route.time)+" · "+I.km(route.len);
    favBtn();const o3=[I.num(truck.height.toFixed(2))+" "+t("m"),I.num(truck.weight)+" t",I.num(truck.length)+" "+t("m")].join(" · ")+(truck.adr?" · ADR":"");
    const rs=rests(route.time),at=new Date(Date.now()+(route.time+rs)*1000),hm=at.toTimeString().slice(0,5),far=at.toDateString()!==new Date().toDateString();$("p-s").textContent=t(rs?"arrb":"arrv",{t:(far?at.toLocaleDateString(I.code,{weekday:"short"})+" ":"")+hm,b:I.dur(rs),v:o3});
    $("p-go").disabled=$("p-d").disabled=false;offBtn();altUI();brief(route,shut.length>0);fitPlan()
}
function fitPlan(){
    if(map){const b=new maplibregl.LngLatBounds();for(const r of[route,...(mode==="plan"?alts.map(a=>a.r):[])])r.pts.forEach(p=>b.extend(p));map.fitBounds(b,{padding:{top:150,bottom:$("plan").offsetHeight+30,left:40,right:40},pitch:0,bearing:0,duration:600})}
}
const size=()=>document.body.style.setProperty("--h",($("plan").hidden?$("go").hidden?0:$("go").offsetHeight:$("plan").offsetHeight)+"px");
function ui(){if(ready&&map.getLayer("gas"))map.setLayoutProperty("gas","visibility",mode==="nav"?"none":"visible");wayPins();drawAlts();signs();if(mode!=="nav"){$("junc").hidden=$("tollb").hidden=true;document.body.classList.remove("jn");$("limit").hidden=$("light").hidden=true;$("speed").classList.remove("over")}document.body.classList.toggle("nav",mode==="nav");document.body.classList.toggle("plan",mode==="plan");$("ask").hidden=mode!=="map";$("turn").hidden=mode!=="nav";$("plan").hidden=mode!=="plan";$("go").hidden=mode!=="nav";pill();$("warn").hidden=true;size();awake()}
// Η οθόνη μένει ανοιχτή όσο είναι μπροστά το Odigon, εκτός αν έβαλε διανυκτέρευση ή το έκλεισε στο «Όχημα»
function awake(){const n=now_();if(A&&A.awake)A.awake(mode==="nav"||S.get("lit",true)&&!(n&&n.k==="night"))}
function choose(d,auto){$("mc").hidden=true;
  $("toast").hidden=true;
  if(d.stopover&&route&&dest&&N.dist(dest.p,d.p)>300){const nav=mode==="nav";via={n:d.n,p:d.p};tab("map");drawParks([]);if(nav){toast(t("stopadd",{n:d.n,d:dest.n}),()=>{via=null;calc(dest,true)});follow=true;calc(dest,true)}else calc(dest);return}
  via=null;shut=[];shut.d="";tunTry=turnTry=0;
  if(mode==="nav")stop();tab("map");drawParks([]);dest={n:d.pt?d.p[1].toFixed(4)+", "+d.p[0].toFixed(4):d.n,p:d.p,s:d.s||"",...(d.thru?{thru:d.thru}:{}),...(d.fit?{fit:d.fit}:{})};route=null;mode="plan";ui();drawRoute();
  if(!d.pt)S.set("rec",[dest,...S.get("rec",[]).filter(x=>x.n!==d.n||x.s!==dest.s)].slice(0,8));
  shut.d=dest.n+dest.p;calc(dest).then(()=>{if(auto&&route&&mode==="plan")start()});
}
/* ιστορικό: πού πήγα και πότε */
let trips=S.get("trips",[]);const tripSave=()=>{if(trips.length>1000)trips=trips.slice(-1000);S.set("trips",trips)};
function tripOn(){if(sim||!dest)return;const l=trips[trips.length-1];if(l&&!l.b&&N.dist(l.p,dest.p)<60&&Date.now()-l.a<216e5)return;trips.push({a:Date.now(),n:dest.n,s:dest.s||"",p:dest.p,...(dest.thru?{thru:dest.thru}:{}),...(dest.fit?{fit:dest.fit}:{})});tripSave()}
function tripEnd(){const l=trips[trips.length-1];if(sim||!l||l.b||!dest||N.dist(l.p,dest.p)>60)return;l.b=Date.now();tripSave()}
const toDest=x=>({n:x.n,s:x.s,p:x.p,...(x.thru?{thru:x.thru}:{}),...(x.fit?{fit:x.fit}:{})});
function histUI(){const o=[],seen={};for(const x of trips.slice().reverse()){const k=x.n+x.s;if(seen[k]){seen[k].c++;continue}o.push(seen[k]={x,c:1})}for(const x of S.get("rec",[]))if(!seen[x.n+(x.s||"")])o.push(seen[x.n+(x.s||"")]={x,c:0});
  const l=o.slice(0,200).map(({x,c})=>({...toDest(x),o:toDest(x),s:[x.a?new Date(x.a).toLocaleDateString(I.code,{weekday:"short",day:"numeric",month:"numeric"})+" "+hm(x.a)+(c>1?" · "+c+"×":""):"",x.s].filter(Boolean).join(" · ")}));$("f-h").hidden=true;$("f-m").textContent=l.length?Acts.x("hist"):t("nothing");rows($("f-l"),l,x=>choose(x.o),1)}
function start(){tripOn();setTimeout(()=>{for(const n of notes.filter(n=>n.hit).slice(0,2))say(t("warn")+". "+n.x)},2500);mode="nav";follow=true;along=route.pack?Math.max(0,N.snap(route,me.p).along):0;last1();ui();if(me)drive();const f=along>200?N.next(route,along):route.mans[0];say(f.verbal_pre_transition_instruction||f.instruction);if(A&&A.voiceOk&&!A.voiceOk())toast(t("nov"))}
function stop(){trkOk=null;trkDraw();notes=[];clearInterval(sim);sim=0;routing++;mode="map";route=null;dest=null;via=null;onB=[];follow=true;ui();drawRoute();if(me)camera(me.p,me.dir)}
$("p-alt").onclick=e=>{const b=e.target.closest("button");if(b)altPick(+b.dataset.i)};
$("p-go").onclick=start;$("p-x").onclick=stop;$("g-x").onclick=stop;
// Πρόβα: κινείται μόνη της πάνω στη διαδρομή
$("p-d").onclick=()=>{let a=0;const r=route;clearInterval(sim);const real=me;sim=setInterval(()=>{if(mode!=="nav"||route!==r){clearInterval(sim);sim=0;return}const n=N.next(r,a).at-a,v=n<200?9:n<1500?22:60;a=Math.min(r.len,a+v);const q=N.at(r,a);fix(q.p,5,Math.min(v,22),q.dir)},1000);start();const x=$("g-x").onclick;$("g-x").onclick=()=>{$("g-x").onclick=x;stop();if(real){me=real;camera(me.p,me.dir,true)}}};
$("me").onclick=()=>{if(!me){if(A&&A.askGps)A.askGps();return toast(t("gps"))}follow=true;camera(me.p,me.dir)};
const MU=()=>{$("mute").innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>'+(muted?'<path d="m17 9 5 6M22 9l-5 6"/>':'<path d="M17 8a5 5 0 0 1 0 8M19.5 5a9 9 0 0 1 0 14"/>')+"</svg>";$("mute").setAttribute("aria-label",t(muted?"von":"voff"))};
$("mute").onclick=()=>{muted=!muted;S.set("muted",muted);MU();if(muted&&A&&A.hush)A.hush();toast(t(muted?"voff":"von"))};MU();

/* καρτέλες */
let cur="map";
function tab(v){cur=v;for(const s of["find","park","rep","pin","off","send","own","talk","act","spot","ask"])$("s-"+s).hidden=s!==v;
  document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-current",b.dataset.tab===(v==="find"||v==="pin"||v==="off"||v==="own"||v==="spot"?"map":v==="talk"?"ask":v)));
  if(v==="act"){actDay=0;actUI()}if(v==="park")parkUI();if(v==="rep"){for(const b of $("r-g").children)if(POL.test(b.dataset.k))b.hidden=!!me&&!polHere();$("r-h").hidden=$("r-s").hidden=$("r-w").hidden=true;const q=$("r-s").querySelectorAll("button");q[0].textContent="← "+t("tleft");q[1].textContent=t("tright")+" →"}if(v==="map"){if(me)camera(me.p,me.dir)}if(v!=="map")$("toast").hidden=true}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>tab("map"));
window.back=()=>{if(!$("qr").hidden){$("qr").hidden=true;return true}if(!$("s-doc").hidden){$("s-doc").hidden=true;return true}if(!$("mc").hidden){$("mc").hidden=true;return true}if(!$("upd").hidden){$("upd").hidden=true;return true}if(!$("s-lang").hidden&&truck){$("s-lang").hidden=true;return true}if(!$("first").hidden&&truck){$("first").hidden=true;return true}if(cur!=="map"){tab("map");return true}if(mode==="plan"){stop();return true}return false};

/* αναζήτηση */
const place=f=>{const p=f.properties,st=[p.street,p.housenumber].filter(Boolean).join(" "),ci=[p.postcode,p.city||p.town||p.village||p.county,p.countrycode].filter(Boolean).join(" ");return{n:p.name||st||ci,s:[p.name&&st,ci].filter(Boolean).join(", "),p:f.geometry.coordinates,o:p.osm_value}};
let favs=S.get("fav",[]);const isFav=x=>favs.some(f=>f.n===x.n&&N.dist(f.p,x.p)<40),favTog=x=>{if(isFav(x))favs=favs.filter(f=>!(f.n===x.n&&N.dist(f.p,x.p)<40));else favs.unshift({n:x.n,s:x.s||"",p:x.p,...(x.thru?{thru:x.thru}:{}),...(x.fit?{fit:x.fit}:{})});favs=favs.slice(0,300);S.set("fav",favs);favPins()};
const STAR='<svg viewBox="0 0 24 24"><path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/></svg>',favBtn=()=>{const b=$("p-f");b.hidden=!dest;if(dest){const y=isFav(dest);b.setAttribute("aria-pressed",y);b.innerHTML=STAR+"<span>"+esc(Acts.x(y?"kept":"keep"))+"</span>"}};
$("p-f").onclick=()=>{if(dest){favTog(dest);favBtn()}};
/* κράτα πατημένο τον χάρτη: το σημείο γίνεται αγαπημένο, με δικό σου όνομα */
let spo=null,spT=0;const busyNav=()=>mode==="nav"&&!!me&&me.v>2,co=p=>p[1].toFixed(5)+", "+p[0].toFixed(5);
function spot(p,f){spT=Date.now();spo=f?{...f,f}:{n:co(p),s:"",p:[+p[0].toFixed(6),+p[1].toFixed(6)]};const w=spo;tab("spot");$("sp-n").value=f?f.n:"";$("sp-n").placeholder=Acts.x("nm");spUI();
  if(!f)http(`https://photon.komoot.io/reverse?lon=${p[0]}&lat=${p[1]}&limit=1`).then(j=>{const q=j.features&&j.features[0];if(!q||spo!==w)return;const z=place(q);if(N.dist(z.p,w.p)<400){w.a=[z.n,z.s].filter(Boolean).join(", ");spUI()}}).catch(()=>{})}
function spUI(){$("sp-h").textContent=spo.f?spo.f.n:spo.a||spo.n;$("sp-s").textContent=(spo.f?spo.s?spo.s+" · ":"":"")+co(spo.p)+(me?" · "+I.km(N.dist(me.p,spo.p)):"");$("sp-k").innerHTML=STAR+"<span>"+esc(Acts.x("keep"))+"</span>";$("sp-d").hidden=!spo.f}
const spDest=()=>{const n=$("sp-n").value.trim();return{n:n||(spo.f?spo.f.n:spo.a?spo.a.split(", ")[0]:spo.n),s:spo.f?spo.s:n?spo.a||co(spo.p):spo.a?spo.a.split(", ").slice(1).join(", "):"",p:spo.p}};
$("sp-k").onclick=()=>{const d=spDest();if(spo.f)favs=favs.filter(x=>x!==spo.f);favs.unshift(d);favs=favs.slice(0,300);S.set("fav",favs);favPins();tab("map");toast("★ "+d.n+" · "+Acts.x("kept"))};
$("sp-g").onclick=()=>choose(spDest());$("sp-e").onclick=()=>{const d=spDest();sendUI({n:d.n,p:d.p,g:0})};
$("sp-d").onclick=()=>{const q=spo.f;favs=favs.filter(x=>x!==q);S.set("fav",favs);favPins();tab("map");toast(q.n+" ✕",()=>{favs.unshift(q);S.set("fav",favs);favPins()})};
let fpin=[];function favPins(){if(!ready)return;fpin.forEach(m=>m.remove());fpin=favs.map(f=>{const m=mk("pin fv",STAR,f.p);m.getElement().onclick=e=>{e.stopPropagation();if(!busyNav())spot(f.p,f)};return m})}
const rows=(ul,l,pk,st)=>{ul.classList.toggle("stl",!!st);ul.innerHTML=l.map((x,i)=>x.h?`<li class="hh">${esc(x.h)}</li>`:`<li>${st?`<button class="st" data-f="${i}" aria-pressed="${isFav(x.o||x)}" aria-label="${esc(Acts.x("keep"))}">${STAR}</button>`:""}<button data-i="${i}"${x.bad?' class="bad"':""}><b>${esc(x.n)}</b><i>${x.d!=null?I.km(x.d):""}</i><span>${esc(x.s)}</span></button>${x.tel?`<a class="tel" href="tel:${esc(x.tel.split(/[;,]/)[0].replace(/[^+\d]/g,""))}">☎ ${esc(x.tel.split(/[;,]/)[0])}</a>`:""}</li>`).join("");ul.onclick=e=>{const b=e.target.closest("button");if(b&&b.dataset.f){const x=l[b.dataset.f],o=x.o||x;favTog(o);b.setAttribute("aria-pressed",isFav(o));return}if(b)pk(l[b.dataset.i])}};
$("f-h").onclick=histUI;
$("ask").onclick=()=>{tab("find");$("f-h").hidden=!(trips.length||S.get("rec",[]).length);$("f-h").textContent=Acts.x("hist");$("q").value="";const r=S.get("rec",[]);$("f-m").textContent="";rows($("f-l"),[...(favs.length?[{h:Acts.x("mine")},...favs]:[]),...(r.some(x=>!isFav(x))?[{h:t("recent")},...r.filter(x=>!isFav(x))]:[])],choose,1);$("q").focus()};
// Ολλανδικός κώδικας, με ή χωρίς αριθμό: ακριβής διεύθυνση από το δημόσιο μητρώο (PDOK, BAG)
async function nlPost(q){const m=/^\s*(?:NL[- ]?)?(\d{4})\s*([a-z]{2})\b[\s,]*(?:nr\.?|no\.?)?\s*(\d+\s*[a-z]?(?:[-/ ]?\w{1,4})?)?/i.exec(q);if(!m)return null;const pc=m[1]+m[2].toUpperCase(),nr=(m[3]||"").trim();
  const j=await http("https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?rows=8&fl=weergavenaam,type,centroide_ll,postcode,huis_nlt&fq="+encodeURIComponent(nr?"type:adres":"type:(postcode OR adres)")+"&q="+encodeURIComponent(pc+(nr?" "+nr:"")),"",9000);
  const l=((j.response||{}).docs||[]).filter(d=>!d.postcode||d.postcode===pc).map(d=>{const g=/POINT\(([\d.]+) ([\d.]+)\)/.exec(d.centroide_ll||""),w=String(d.weergavenaam||"").split(", ");return g?{n:w[0],s:w.slice(1).join(", ")+", NL",p:[+g[1],+g[2]]}:null}).filter(Boolean);return l.length?l:null}
async function search(q){$("f-m").textContent=t("searching");$("f-l").innerHTML="";
  try{const nl=await nlPost(q).catch(()=>null)||await UK.post(q,http).catch(()=>null);if(nl){const l=nl.map(x=>({...x,d:me?N.dist(me.p,x.p):null}));$("f-m").textContent="";rows($("f-l"),l,choose,1);return l}
    // Κώδικας άλλης χώρας, όπως D-47533 ή PL 00-001: όσα έχουν ακριβώς αυτόν τον κώδικα έρχονται πρώτα
    const zc=/^\s*(?:([A-Z]{1,2})[- ])?(\d{3,5}(?:[- ]\d{2,3})?)\b/i.exec(q);if(zc&&zc[1])q=q.replace(zc[0],zc[2]);const j=await http("https://photon.komoot.io/api?limit=12&q="+encodeURIComponent(q)+(me?`&lat=${me.p[1].toFixed(3)}&lon=${me.p[0].toFixed(3)}&zoom=8&location_bias_scale=0.5`:""));
    const pz=x=>zc&&String(x.properties.postcode||"").replace(/\W/g,"")===zc[2].replace(/\W/g,"")?0:1;const l=(zc?j.features.slice().sort((a,b)=>pz(a)-pz(b)):j.features).map(place).map(x=>({...x,d:me?N.dist(me.p,x.p):null}));$("f-m").textContent=l.length?"":t("none");rows($("f-l"),l,choose,1);return l.length?l:null}
  catch(x){const l=await offFind(q);$("f-m").textContent=l.length?"":why(x)||t("rerr");rows($("f-l"),l,choose,1);return l.length?l:null}}
$("f-form").onsubmit=e=>{e.preventDefault();const q=$("q").value.trim();if(!q)return;$("q").blur();search(q)};

/* τι σε περιμένει στη διαδρομή */
let notes=[];
const gateAt=()=>dest?reps.filter(r=>r.type==="gate"&&live(r)&&N.dist(r.p,dest.p)<900).sort((a,b)=>N.dist(a.p,dest.p)-N.dist(b.p,dest.p))[0]:null;
const lineOf=(r,step)=>{const a=[];for(let m=0;m<r.len;m+=step)a.push(N.at(r,m).p);a.push(r.pts[r.pts.length-1]);return a.map(p=>p[1].toFixed(4)+","+p[0].toFixed(4)).join(",")};
function drawNotes(){const l=[...notes].sort((a,b)=>b.hit-a.hit||a.o-b.o);$("p-a").innerHTML=l.map(n=>`<li class="${n.hit?"hit":""}">${esc(n.x)}</li>`).join("");size()}
const when=ms=>new Date(ms).toLocaleString(I.code,{timeZone:"UTC",weekday:"short",day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).replace(/\s+/g," ");
function segments(r,t0){const o=[];const st=Math.min(8000,Math.max(1000,r.len/40));for(let m=0;m<=r.len;m+=st){const c=Rules.country(N.at(r,m).p),x=t0+N.timeAt(r,m)*1000,l=o[o.length-1];if(!c)continue;if(l&&l.cc===c)l.out=x;else o.push({cc:c,in:x,out:x})}return o}
async function brief(r,ex){
  notes=[];const add=(o,x,hit)=>{if(route!==r)return;notes.push({o,x,hit:!!hit});drawNotes()};{const f=r.mans.find(m=>m.type===28);if(f||r.raw&&r.raw.summary&&r.raw.summary.has_ferry)add(1,"⛴ "+(f?f.instruction+" ":"")+Talk.x("ferry"),true)}drawNotes();const t0=Date.now(),big=Q.big(truck);
  if(big)for(const b of Rules.check(segments(r,t0),truck,r.time>15000?46800000:10800000)){if(b.w[2]==="night"&&!b.hit)continue;add(1,t("bant",{c:I.cname(b.cc),w:when(b.w[0])+" – "+when(b.w[1])})+(b.w[2]?" ("+t({some:"some",roads:"roads",night:"night",adr:"adrday"}[b.w[2]])+")":"")+(b.hit?". "+t("banhit"):"")+".",b.hit)}
  if(Q.big(truck)&&dest){const g=gateAt();if(g)add(1,t("gate")+": "+I.km(N.dist(g.p,dest.p)))}
  for(const x of UK.notes(r,truck,Rules.country))add(2,x);
  {const x=More.tolls(r,truck,Rules.country);if(x)add(1,x.sum>=.5?More.x("toll",{v:eurA(x.sum)})+(x.by.length>1?": "+x.by.map(([c,v])=>I.cname(c)+" "+eurA(v)).join(", "):"")+"."+(x.q.length?" + "+x.q.map(I.cname).join(", "):""):"€ "+x.q.map(I.cname).join(", "))}
  if(trkOk&&trkOk.k===dkey(dest))trkNote(add);if(siteI&&siteI.k===dkey(dest))add(2,siteI.x);
  weather(r,add).catch(()=>{});
  zones(r,add).catch(()=>{});
  tollsOf(r).then(()=>{for(const o of r.tolls)if(o.k){const x=tollText(o);if(x.p)add(1,t("tunl")+" "+o.k+": "+x.p+(x.pay?". "+x.pay:"")+".")}}).catch(()=>{});
}
async function weather(r,add){
  if(r.len<3000)return;const n=Math.min(12,Math.max(2,Math.ceil(r.len/60000)+1)),P=[...Array(n)].map((_,i)=>{const m=r.len*i/(n-1);return{m,p:N.at(r,m).p,t:Date.now()+N.timeAt(r,m)*1000}});
  let j=await http(`https://api.open-meteo.com/v1/forecast?latitude=${P.map(x=>x.p[1].toFixed(2))}&longitude=${P.map(x=>x.p[0].toFixed(2))}&hourly=temperature_2m,precipitation,snowfall,wind_gusts_10m&forecast_days=3&timeformat=unixtime`);if(!Array.isArray(j))j=[j];
  let w=null,s=null,ic=null;j.forEach((c,i)=>{const h=c.hourly,k=h?h.time.findIndex(x=>x*1000>P[i].t-18e5):-1;if(k<0)return;const g=h.wind_gusts_10m[k],T=h.temperature_2m[k],pr=h.precipitation[k],sn=h.snowfall[k];if(g>=(Q.big(truck)||truck.kind==="bus"?70:85)&&(!w||g>w.g))w={g,...P[i]};if(sn>=.2&&!s)s=P[i];else if(T<=1&&pr>0&&!ic)ic=P[i]});
  const at=x=>x.m<2000?"":" · "+I.km(x.m);
  if(w)add(2,t("wind",{v:Math.round(w.g/5)*5})+at(w)+".",w.g>=90);if(s)add(2,t("snow")+at(s)+". "+t("chains"),true);if(ic)add(2,t("ice")+at(ic)+".",true);
}
let tunTry=0,turnTry=0;
async function zones(r,add){
  if(truck.kind==="car")return;const j=await over(Q.along(lineOf(r,Math.max(700,r.len/260)),!!truck.adr));if(route!==r)return;const nm=new Set,bad=[];
  for(const e of j.elements||[]){const g=e.tags||{};if(g.boundary==="low_emission_zone"){nm.add(g.name||g.ref||"");continue}
    if(!e.geometry)continue;const l=Q.limit(g,truck);if(!l||l.k!=="tun")continue;const G=e.geometry.map(p=>[p.lon,p.lat]),q=[G[0],G[G.length>>1],G[G.length-1]].map(p=>N.snap(r,p));if(q.every(x=>x.off<14)){const m=G[G.length>>1];bad.push({lat:m[1],lon:m[0]});if(!bans.some(b=>b.i===e.id)){const c=cs.adr||(cs.adr=[]);if(!c.some(w=>w.i===e.id))c.push({i:e.id,t:g,g:G})}}}
  const z=[...nm].filter(Boolean);if(z.length)add(4,t("lez",{n:z.slice(0,3).join(", ")}));
  if(!bad.length&&shut.length&&tunTry)add(3,t("tunav")+".");
  if(bad.length){if(tunTry<3){tunTry++;shut.push(...bad);return calc(dest,mode==="nav")}drawBans();onBans();add(0,t("nopass")+": "+t("tun",{v:truck.code||"E"})+".",true)}
}
let shut=[]; // τούνελ που κόπηκαν για αυτόν τον προορισμό
async function prices(l){
  const q=route&&l[0]?l[0].p:me.p,c=Rules.country(q);let o=[];
  try{if(c==="AT"){const j=await http(`https://api.e-control.at/sprit/1.0/search/gas-stations/by-address?latitude=${q[1].toFixed(4)}&longitude=${q[0].toFixed(4)}&fuelType=DIE&includeClosed=true`);o=j.filter(x=>x.prices&&x.prices[0]&&x.location).map(x=>({n:x.name,c:x.location.city,v:x.prices[0].amount,p:[x.location.longitude,x.location.latitude],tel:x.contact&&x.contact.telephone||""}))}
  else if(c==="FR"){const j=await http("https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/prix-des-carburants-en-france-flux-instantane-v2/records?limit=8&order_by=gazole_prix&where="+encodeURIComponent(`gazole_prix is not null and within_distance(geom, geom'POINT(${q[0].toFixed(4)} ${q[1].toFixed(4)})', 25km)`));o=j.results.filter(x=>x.geom).map(x=>({n:x.adresse||x.ville,c:x.ville,v:+x.gazole_prix,p:[x.geom.lon,x.geom.lat]}))}}catch{return}
  if(cat!=="fuel"||!o.length)return;o=o.filter(x=>x.v>.5&&x.v<5).sort((a,b)=>a.v-b.v).slice(0,5).map(x=>({...x,s:t("cheap",{v:I.num(x.v.toFixed(3))})+", "+x.c,d:N.dist(me.p,x.p),stopover:true}));rows($("k-l"),[...o,...l],goNow);
}

/* πόσες λωρίδες έχει ο δρόμος, ζωγραφισμένες πάνω στη διαδρομή */
function lanesOn(){
  if(!ready||!map.getSource("lanes"))return;const f=[],r=route;
  if(r){const run=[];for(const[a,b,,n,two]of lims){const l=run[run.length-1];if(l&&l.n===n&&l.two===two&&a-l.b<30)l.b=b;else run.push({a,b,n,two})}
    for(const x of run){if(!x.n)continue;const pts=[N.at(r,x.a).p,...r.pts.filter((p,i)=>r.cum[i]>x.a&&r.cum[i]<x.b),N.at(r,x.b).p];if(pts.length<2)continue;const sh=x.two?x.n/2*(/^(GB|IE|MT|CY)$/.test(Rules.country(pts[0])||"")?-1:1):0,g={type:"LineString",coordinates:pts};
      f.push({type:"Feature",properties:{k:"w",n:x.n,o:sh},geometry:g});for(let i=1;i<x.n;i++)f.push({type:"Feature",properties:{k:"d",n:x.n,o:sh+i-x.n/2},geometry:g});for(const e of[-1,1])f.push({type:"Feature",properties:{k:"e",n:x.n,o:sh+e*x.n/2},geometry:g})}}
  map.getSource("lanes").setData({type:"FeatureCollection",features:f});
}
/* βενζινάδικο μπροστά: κουμπάκι που αναβοσβήνει, απόσταση, και ένα τινγκ */
let fuels=[],fuelTo=-1,fuelBusy=0,fuelR=null,fuelOff={},ac=null;const fuelOn=()=>S.get("fuel",true)||S.get("parkon",true);
function ting(){if(muted)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume();window.tings=(window.tings||0)+1;for(const[f,g]of[[1568,.3],[3136,.12],[4704,.05]]){const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.setValueAtTime(g,ac.currentTime);v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+1.1);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+1.15)}}catch{}}
async function fuelLoad(r){
  if(fuelR!==r){fuelR=r;fuels=[];fuelTo=-1}if(fuelTo>=r.len||fuelTo>=0&&along<fuelTo-6000||Date.now()<fuelBusy)return;fuelBusy=Date.now()+40000;const from=Math.max(0,fuelTo<0?along:fuelTo),to=Math.min(r.len,from+45000);
  try{const L=[];for(let m=from;m<to;m+=350)L.push(N.at(r,m).p);L.push(N.at(r,to).p);const j=await over(`[out:json][timeout:25];nwr(around:280,${L.map(p=>p[1].toFixed(5)+","+p[0].toFixed(5)).join(",")})["amenity"="fuel"];out center tags 200;`.replace("nwr(around","(nwr(around").replace(/nwr(\(around:280,[^)]*\))\["amenity"="fuel"\];/,(m,a)=>`nwr${a}["amenity"="fuel"];nwr${a}["highway"~"^(services|rest_area)$"];${truck.kind==="car"?"":`nwr${a}["amenity"="parking"]["${truck.kind==="bus"?"bus":"hgv"}"~"^(yes|designated)$"];`});`));if(fuelR!==r)return;
    for(const x of Q.parse(j.elements||[],truck)){const k=x.k.includes("fuel")?"fuel":x.k.includes("park")?"park":"";if(!k)continue;const q=N.snap(r,x.p,from-100,to+400),hw=(r.mans.filter(m=>m.at<=q.along).pop()||{}).highway,lh=/^(GB|IE|MT|CY)$/.test(Rules.country(x.p)||"");
      // Στην εθνική μόνο της δικής μου πλευράς, αλλιώς μόνο δίπλα στον δρόμο
      const o=((N.bearing(q.p,x.p)-q.dir+540)%360)-180,mine=lh?o<0:o>0;if(hw?!mine||q.off>280:q.off>(k==="park"?200:90))continue;if(!fuels.some(y=>y.k===k&&Math.abs(y.at-q.along)<(hw?600:120)&&y.mine===mine))fuels.push({k,r:o>0,at:q.along,n:x.n,mine,hw:!!hw,p:x.p,id:x.p.join()})}
    fuels.sort((a,b)=>a.at-b.at);fuelTo=to;fuelBusy=0}catch{fuelBusy=Date.now()+25000}
}
// Μένει μόνο ό,τι είναι πάνω στον δρόμο μου: πάω ως την αντλία και ξαναβγαίνω, και αν χρειαστεί έστω και ένας άλλος δρόμος, δεν μετράει
let fuelAsk=0;
async function fuelCheck(r){
  if(Date.now()<fuelAsk)return;const f=fuels.find(x=>x.ok==null&&wayOn(x.k)&&x.at>along+300&&x.at-along<14000);if(!f)return;fuelAsk=Date.now()+45000;
  try{
    const a=Math.max(along+50,f.at-(f.hw?1800:500)),b=Math.min(r.len,f.at+(f.hw?2200:500)),A=N.at(r,a),B=N.at(r,b),c=KIND[truck.kind].cost,L=(p,o)=>({lat:p[1],lon:p[0],type:"break",...o}),H=d=>({heading:Math.round((d+360)%360),heading_tolerance:45});
    const j=await http("https://valhalla1.openstreetmap.de/route",JSON.stringify({locations:[L(A.p,H(A.dir)),L(f.p,f.hw?{search_filter:{max_road_class:"primary"}}:{}),L(B.p,H(B.dir))],costing:c,costing_options:{[c]:{height:truck.height,width:truck.width,length:truck.length,weight:truck.weight,use_highways:1}},units:"kilometers"}));
    const G=j.trip.legs.map(l=>N.decode(l.shape)),len=j.trip.legs.reduce((q,l)=>q+l.summary.length*1000,0);
    if(len-(b-a)>(f.hw?1200:400))f.ok=0;
    else{
      const own=p=>N.snap(r,p,a-200,b+200).off<15;let ok=1;
      for(const g of G){if(!ok||g.length<2)continue;
        const e=await http("https://valhalla1.openstreetmap.de/trace_attributes",JSON.stringify({encoded_polyline:N.encode(g),shape_match:"walk_or_snap",costing:c,units:"kilometers",filters:{attributes:["edge.road_class","edge.use","edge.begin_shape_index","edge.end_shape_index","shape"],action:"include"}})),P=e.shape?N.decode(e.shape):g;
        for(const x of e.edges||[]){if(x.road_class==="service_other"||/ramp|turn_channel|rest_area|service_area|driveway|parking_aisle/.test(x.use||"")||f.hw&&x.road_class==="motorway")continue;
          const i=x.begin_shape_index,k=x.end_shape_index,m=i+k>>1,q=k-i>1?P[m]:[(P[i][0]+P[k][0])/2,(P[i][1]+P[k][1])/2];if(N.dist(P[i],P[k])>12&&!own(q)){ok=0;break}}}
      f.ok=ok}
    fuelAsk=Date.now()+1500}
  catch(e){f.no=(f.no||0)+1;if(e.code&&e.code<500&&e.code!==429||f.no>3)f.ok=0;fuelAsk=Date.now()+(f.ok===0?1500:12000)}
}
// Μεγάλες πινακίδες πάνω στον χάρτη, για όσα είναι πάνω στον δρόμο μου
let wpin={};
function wayPins(){const on={};if(ready&&mode==="nav"&&route&&fuelR===route)for(const f of fuels){if(!f.ok||!wayOn(f.k)||f.at<along-150||f.at-along>12000)continue;const m=fuels.find(x=>x!==f&&x.ok&&wayOn(x.k)&&x.k!==f.k&&Math.abs(x.at-f.at)<800);if(m&&f.k==="park")continue;const id=f.id+(m?"+":"");on[id]=1;
    if(!wpin[id])wpin[id]=mk("way",`<div>${f.k==="fuel"?`<u>${gasSvg}</u>`:""}${f.k==="park"||m?'<u class="p">P</u>':""}</div>`,f.p,{anchor:"bottom"});wpin[id].getElement().classList.toggle("hot",f.at-along<1050&&f.at>along-30)}
  for(const k in wpin)if(!on[k]){wpin[k].remove();delete wpin[k]}}
function fuelBar(){wayPins();
  const b=$("fuelb");if(mode!=="nav"||!route||!fuelOn()){b.hidden=true;return}fuelLoad(route);if(fuelR===route)fuelCheck(route);
  const f=fuelR===route&&wayNext();b.hidden=!f;if(!f)return;const d=f.at-along,m=fuels.find(x=>x!==f&&x.ok&&x.k!==f.k&&wayOn(x.k)&&x.at>f.at&&x.at-f.at<800),P=f.k==="park",n=f.n||m&&m.n||(P&&!m?t("park"):Talk.x("fuel")),bad=(P||m)&&thief(f.p);
  b.className=(d<1050?"hot":"")+(P&&!m?" pk":"");const pan=(P&&!m?"":gasSvg)+(P||m?"<i>P</i>":""),key=f.id+(m?1:0);if(b.dataset.k!==key){b.dataset.k=key;$("fuel-i").innerHTML=pan;$("fuel-a").innerHTML=`<svg viewBox="0 0 24 24"><path d="${f.r?"M7 20v-6L17 5M9.500 5H17v7.500":"M17 20v-6L7 5M14.500 5H7v7.500"}"/></svg>`}
  $("fuel-t").innerHTML=`<b>${I.km(d)}</b><span>${esc(n)}${bad?" ⚠":""}</span>`;
  const st=d<=550?2:d<=1050?1:0;if(st&&(f.st||0)<st){f.st=st;if(m)m.st=2;ting()}
}
const wayOn=k=>S.get(k==="park"?"parkon":"fuel",true),wayNext=()=>fuels.find(x=>x.ok&&wayOn(x.k)&&x.at>along+25&&x.at-along<2050&&!fuelOff[x.id]);
$("fuel-x").onclick=()=>{const f=wayNext();if(f){fuelOff[f.id]=1;for(const x of fuels)if(x.at>=f.at&&x.at-f.at<800)fuelOff[x.id]=1}$("fuelb").hidden=true};
/* πέρασες από αναφορά άλλου οδηγού: υπάρχει ακόμα; */
const seenR={};let askR=null,askT=0;
function passed(){
  if(!ON||me.v<1.5||askR)return;
  for(const r of reps){if(!r.srv||r.mine||r.my!=null||seenR[r.id]===-1||!live(r)||/^(gate|fits|shower|noshower)$/.test(r.type))continue;const d=N.dist(me.p,r.p),m=seenR[r.id];
    if(d<(/^park/.test(r.type)?140:55)&&(m==null||d<m)){seenR[r.id]=d;continue}
    if(m!=null&&d>m+70){seenR[r.id]=-1;if(d<600)askGone(r);return}}
}
function askGone(r){if(!$("mc").hidden)return;askR=r;const q=Talk.x("still",{x:rn(r.type)});$("ask-q").textContent=q;$("askr").hidden=false;say(q);clearTimeout(askT);askT=setTimeout(askEnd,20000)}
function askEnd(){askR=null;$("askr").hidden=true;clearTimeout(askT)}
const askVote=ok=>{const r=askR;askEnd();if(!r)return;r.my=ok;rpc("tw_vote",{id:r.id,ok}).then(()=>{full=0;sync();toast(t("okay"))},e=>toast(why(e)||t("rerr")))};
$("ask-y").onclick=()=>askVote(true);$("ask-n").onclick=()=>askVote(false);
/* μεταφραστής */
let tkL=null,tkSide=0;
let tkC="";
// Κοντά στη θάλασσα τα σύνορα είναι χοντρικά: κοιτάει και λίγο γύρω
const landOf=p=>{let c=Rules.country(p);for(const r of[.05,.12,.25])for(let i=0;i<8&&!c;i++)c=Rules.country([p[0]+r*1.6*Math.cos(i*.785),p[1]+r*Math.sin(i*.785)]);return c};
// Γλώσσα της χώρας που είσαι. Αν διαλέξεις άλλη, κρατάει μέχρι να αλλάξεις περιοχή.
function talkUI(l){const h=Talk.local(me&&landOf(me.p)||"NL",me?me.p:[5,52]);if(!l&&h!==tkC)tkL=null;tkC=h;tkL=l||tkL||h;if(tkL===I.cur&&!l)tkL=I.cur==="en"?"nl":"en";tab("talk");$("tk-h").textContent=Talk.x("title");$("tk-l").innerHTML=Talk.langs.filter(x=>x!==I.cur).sort((a,b)=>(b===tkL)-(a===tkL)).map(x=>`<button data-l="${x}" aria-pressed="${x===tkL}">${Talk.name(x)}</button>`).join("");$("tk-l").scrollLeft=0;
  $("tk-p").innerHTML=Talk.P[I.cur].map((x,i)=>`<li><button data-i="${i}">${esc(x)}</button></li>`).join("");$("tk-i").textContent=Talk.x("me");$("tk-t").textContent=Talk.x("they")+" · "+Talk.name(tkL);$("tk-q").placeholder=Talk.x("ph");$("tk-g").textContent=Talk.x("go");$("tk-n").textContent=Talk.x("priv")}
function talkOut(txt,l,src){$("tk-o").hidden=false;$("tk-o").innerHTML=`<b>${esc(txt)}</b><span>${esc(src||"")}</span>`;$("s-talk").scrollTop=0;talkSay(txt,l);$("tk-o").onclick=()=>talkSay(txt,l)}
const talkSay=(x,l)=>{if(A&&A.sayIn)A.sayIn(x,Talk.code(l))};
async function translate(x,a,b){x=x.trim().slice(0,220);if(!x)return;$("tk-o").hidden=false;$("tk-o").innerHTML="…";
  try{const j=await http("https://api.mymemory.translated.net/get?q="+encodeURIComponent(x)+"&langpair="+encodeURIComponent(a+"|"+b),"",12000),o=j.responseData&&j.responseData.translatedText;if(!o||+j.responseStatus!==200)throw 0;const d=document.createElement("textarea");d.innerHTML=o;talkOut(d.value,b,x)}
  catch{$("tk-o").innerHTML=`<span>${esc(Talk.x("err"))}</span><a href="https://translate.google.com/?sl=${a}&tl=${b}&text=${encodeURIComponent(x)}">Google</a>`}}
$("tk-l").onclick=e=>{const b=e.target.closest("button");if(b){$("tk-o").hidden=true;talkUI(b.dataset.l)}};
$("tk-p").onclick=e=>{const b=e.target.closest("button");if(b)talkOut(Talk.P[tkL][+b.dataset.i],tkL,Talk.P[I.cur][+b.dataset.i])};
$("tk-f").onsubmit=e=>{e.preventDefault();$("tk-q").blur();translate($("tk-q").value,I.cur,tkL)};
const talkEar=s=>{tkSide=s;if(!(A&&A.listenIn&&A.listenIn(Talk.code(s?tkL:I.cur))))toast(t("nosp"))};$("tk-i").onclick=()=>talkEar(0);$("tk-t").onclick=()=>talkEar(1);
window.spokeIn=x=>{$("tk-q").value=tkSide?$("tk-q").value:x;tkSide?translate(x,tkL,I.cur):translate(x,I.cur,tkL)};window.noVoice=()=>toast(Talk.x("novoice"));
$("k-tk").onclick=()=>talkUI();

/* όρια ταχύτητας και φανάρια μπροστά */
let lims=[],limTo=-1,lights=[],lightTo=-1,asking=0;
async function limChunk(r,from){
  let a=r.cum.findIndex(x=>x>=from-1),b=r.cum.findIndex(x=>x>=from+80000);if(a<0)a=0;if(b<0)b=r.pts.length-1;b=Math.min(b,a+9000);const l=[];
  const j=await http("https://valhalla1.openstreetmap.de/trace_attributes",JSON.stringify({encoded_polyline:N.encode(r.pts.slice(a,b+1)),shape_match:"walk_or_snap",costing:KIND[truck.kind].cost,units:"kilometers",filters:{attributes:["edge.speed_limit","edge.road_class","edge.lane_count","edge.traversability","edge.begin_shape_index","edge.end_shape_index","shape"],action:"include"}}));
  const P=j.shape?N.decode(j.shape):null;let w0=from-500;for(const e of j.edges||[]){const i=e.begin_shape_index,k=e.end_shape_index;let x,y;if(P){x=N.snap(r,P[i],w0,w0+6000).along;y=N.snap(r,P[k],x,x+40000).along;w0=x-300}else{x=r.cum[a+i];y=r.cum[a+k]}if(!(y>x))continue;const mp=N.at(r,(x+y)/2).p,cc=Rules.country(mp);l.push([x,y,cc==="GB"?UK.speed(mp,e.road_class,e.speed_limit,!!e.traversability&&e.traversability!=="both",truck):Rules.speed(cc,e.road_class,e.speed_limit,truck),e.lane_count>1&&e.lane_count<7?e.lane_count:0,e.traversability==="both"?1:0])}
  return{l,to:b>=r.pts.length-1?r.len:Math.max(from+1,r.cum[b])};
}
async function limits(){
  const r=route;if(!r||limTo>=r.len||along<limTo-15000&&limTo>=0||asking&1)return;asking|=1;const from=limTo<0?0:limTo;
  try{const x=await limChunk(r,from);if(route===r){lims.push(...x.l);limTo=x.to;asking&=~1;lanesOn()}}
  catch{setTimeout(()=>{if(route===r)asking&=~1},20000)}
}
const onRoute=(r,els,from,to)=>els.map(e=>N.snap(r,[e.lon,e.lat],from-100,to+200)).filter(q=>q.off<14).map(q=>q.along).sort((a,b)=>a-b);
async function signals(){
  const r=route;if(!r||lightTo>=r.len||lightTo>=0&&along<lightTo-3000||asking&2)return;asking|=2;const from=Math.max(0,lightTo<0?along-50:lightTo),to=Math.min(r.len,from+14000);
  try{const L=[];for(let m=from;m<to;m+=90)L.push(N.at(r,m).p);L.push(N.at(r,to).p);const j=await over(`[out:json][timeout:20];node(around:45,${L.map(p=>p[1].toFixed(5)+","+p[0].toFixed(5)).join(",")})["highway"="traffic_signals"];out 300;`);
    if(route===r){for(const x of onRoute(r,j.elements,from,to))if(!lights.some(y=>Math.abs(y-x)<55))lights.push(x);lights.sort((a,b)=>a-b);lightTo=to;asking&=~2}}
  catch{setTimeout(()=>{if(route===r)asking&=~2},20000)}
}
// Αμβούργο: ζωντανά χρώματα από τα ανοιχτά δεδομένα της πόλης (dl-de/by-2-0)
const HH=[9.72,53.38,10.34,53.75];let tl=null,tlBusy=false,tlS=0;
async function live1(at){
  const p=N.at(route,at).p;if(p[0]<HH[0]||p[0]>HH[2]||p[1]<HH[1]||p[1]>HH[3]||tlBusy)return;tlBusy=true;const r=route;
  const B="https://tld.iot.hamburg.de/v1.1/Datastreams?",u=s=>http(B+s.map(([k,v])=>k+"="+encodeURIComponent(v)).join("&"));
  try{if(!tl||Math.abs(tl.at-at)>60){const x=.0011,y=.0007,poly=[[-x,-y],[x,-y],[x,y],[-x,y],[-x,-y]].map(q=>(p[0]+q[0]).toFixed(6)+" "+(p[1]+q[1]).toFixed(6)).join(",");
      const j=await u([["$filter",`properties/layerName eq 'primary_signal' and st_intersects(Thing/Locations/location,geography'POLYGON((${poly}))')`],["$expand","Thing($expand=Locations)"],["$top","100"]]);
      // Η δική μου κίνηση: η λωρίδα που μπαίνει και αυτή που βγαίνει πέφτουν πάνω στη διαδρομή μου, με την ίδια φορά
      const best=(j.value||[]).map(d=>{const g=d.Thing&&d.Thing.Locations&&d.Thing.Locations[0]&&d.Thing.Locations[0].location,G=g&&(g.geometry||g);if(!G||G.type!=="MultiLineString"||!/KFZ/.test(d.Thing.properties&&d.Thing.properties.laneType||""))return null;const I=G.coordinates[0],E=G.coordinates[G.coordinates.length-1],a=N.snap(r,I[I.length-1],at-150,at+150),b=N.snap(r,E[E.length-1],at-150,at+250);return a.off<16&&b.off<16&&b.along>a.along?{id:d["@iot.id"],off:a.off+b.off,stop:a.along}:null}).filter(Boolean).sort((a,b)=>a.off-b.off)[0];
      if(route===r)tl={at,id:best?best.id:null}}
    if(tl&&tl.id!=null){const j=await http(`https://tld.iot.hamburg.de/v1.1/Datastreams(${tl.id})/Observations?$top=1&$orderby=${encodeURIComponent("phenomenonTime desc")}`),o=j.value&&j.value[0],t0=o&&Date.parse(String(o.phenomenonTime).split("/")[0]);const v=o&&Date.now()-t0<240000?+o.result:0;if(route===r){if(tl.v===1&&(v===3)&&me&&me.v<3)say(t("green")+".");tl.v=v;tl.t=Date.now()}}
  }catch{}tlBusy=false;
}
function road(){
  if(mode!=="nav"||!route){$("limit").hidden=$("light").hidden=true;$("speed").classList.remove("over");return}
  limits();signals();const e=lims.find(x=>along>=x[0]-3&&along<x[1]),l=e?e[2]:0;$("limit").hidden=!l;if(l)$("limit").textContent=lim(l);$("speed").classList.toggle("over",!!l&&me.v*3.6>l+4);
  const at=lights.find(x=>x>along-4),d=at-along,on=at!=null&&d<=500;$("light").hidden=!on;if(!on){if(tl&&tl.at<along-60)tl=null;return}
  const lv=tl&&Math.abs(tl.at-at)<60&&Date.now()-(tl.t||0)<6000?tl.v:0;$("light").className="s"+lv;$("li-t").textContent=lv===1?t("red"):lv===3?t("green"):t("tl");$("li-d").textContent=I.km(Math.max(10,d));if(!sim)live1(at);
}
setInterval(()=>{if(mode==="nav"&&!$("light").hidden)road()},1500);

/* διόδια σε τούνελ και σταθμούς */
const eur=n=>I.num(n%1?n.toFixed(2):String(n))+" €";
async function tollsOf(r,ms){if(r.tolls)return;const j=await over(Tolls.query(lineOf(r,Math.max(700,r.len/260))),ms||60000);if(j.remark&&!j.elements.length)throw Error("busy");r.tolls=Tolls.find(j.elements,r,truck)}
function tollText(o){
  const x=o.k?Tolls.price(o,truck):null,s=o.s,ln=(a)=>a.length===1?t("lane1",{l:a[0]}):t("lanen",{l:a.slice(0,4).join(", ")});let p="",pay="",say1="";
  if(x&&(x.cash===0))return{p:"",free:true};
  if(x&&x.auto){p=(x.about?t("aprx")+" ":"")+eur(x.amt);pay=t("auto")}
  else{if(x&&x.cash!=null)p=(x.about?t("aprx")+" ":"")+(x.card!==x.cash?t("cash")+" "+eur(x.cash)+", "+t("card")+" "+eur(x.card):eur(x.cash))+(x.tag?" ("+t("bytag",{p:eur(x.tag)})+")":"");
    const l=[];if(s&&s.lanes){if(s.cash.length)l.push(t("cash")+": "+ln(s.cash));if(s.card.length)l.push(t("card")+": "+ln(s.card))}pay=l.join(". ")||(o.k?t("either"):"")}
  if(x&&x.y&&new Date().getFullYear()>x.y)p+=" ("+t("price",{y:x.y})+")";
  return{p,pay};
}
function tollBar(){
  const o=(route.tolls||[]).find(x=>x.at>along-20),d=o?o.at-along:0,on=!!o&&d<2300,x=on&&tollText(o),ok=on&&!x.free&&(o.k||x.pay);$("tollb").hidden=!ok;if(!ok)return;
  const n=o.k?t("tunl")+" "+o.k:t("plaza");$("tollb").innerHTML=`<b>${esc(t("ind",{c:n,d:I.km(Math.max(10,d))}))}${x.p?` · <em>${esc(x.p)}</em>`:""}</b>${esc(x.pay||"")}`;
  const k="toll"+Math.round(o.at);if(!said[k]){said[k]=1;say(t("ind",{c:n,d:I.say(d)})+". "+(x.p?x.p.replace(/ €/g," "+(I.cur==="el"?"ευρώ":"euro")).replace(/ \(/g,", ").replace(/\)/g,"")+". ":"")+(x.pay?x.pay+".":""))}
}

/* λωρίδες και πινακίδες στις διχάλες */
const juncChunk=async(r,l,ms)=>{const j=await over(Lanes.query(r,l),ms);if(j.remark&&!j.elements.length)throw Error("busy");r.jn=r.jn||{};for(const m of l){let x=null;try{x=Lanes.build(j.elements,r,m)}catch{}r.jn[m.i]=x}};
async function junctions(){const r=route;if(!r||r.jb||Date.now()<(r.jt||0))return;const jn=r.jn||(r.jn={}),l=r.mans.filter(m=>Lanes.need(m)&&m.at>along+30&&m.at<along+30000&&!(m.i in jn));if(!l.length||l[0].at>along+15000)return;r.jb=1;try{await juncChunk(r,l.slice(0,8));if(route===r&&mode==="nav")drive()}catch{r.jt=Date.now()+20000}r.jb=0}
function junc(m,d){const j=route.jn&&route.jn[m.i],on=!!j&&d<(j.mw?1600:500);if($("junc").hidden===on){$("junc").hidden=!on;document.body.classList.toggle("jn",on)}$("t-s").hidden=on&&j.fork;if(on&&junc.k!==route.at+"-"+m.i){junc.k=route.at+"-"+m.i;$("junc").innerHTML=Lanes.html(j,Rules.country(N.at(route,m.at).p),esc)}}
const laneSay=m=>{const w=route.jn&&Lanes.words(route.jn[m.i],t);return w?" "+w+".":""};

/* στάσεις */
if(!Promise.any)Promise.any=l=>new Promise((ok,bad)=>{let n=l.length;l.forEach(p=>p.then(ok,()=>{--n||bad(Error("all"))}))});
let pf=S.get("pf","all"),hr=0,cat="",near=null,wait=null;const pc={};
const HR=[0,1,2,3,4];
const leftH=()=>route&&dest?(route.time-N.timeAt(route,along))/3600:0;
function parkUI(){cat="";rateLoad();$("k-rt").textContent="★ "+More.x("rate");$("k-rt").hidden=!(ON&&me&&me.v<1&&truck&&truck.kind!=="car");for(const x of["k-f","k-go","k-112"])$(x).hidden=true;const l=HR.filter(h=>!h||h<leftH());if(hr>=leftH())hr=0;$("k-h").hidden=l.length<2;$("k-c").innerHTML=l.map(h=>`<button data-h="${h}" aria-pressed="${h===hr}">${h?t("inh",{h}):t("now")}</button>`).join("");$("k-l").innerHTML="";buttons();load().then(()=>{buttons();if(!cat)$("k-m").textContent=near.length?"":t("searching")},e=>{$("k-m").textContent=e.message==="gps"?t("gps"):e.message==="none"?t("nothing"):why(e)||t("rerr")})}
function buttons(){$("k-g").innerHTML=Q.CAT.map(k=>{const f=near&&pick(k)[0];return`<button data-k="${k}" aria-pressed="${k===cat}">${svg(k)}<b>${t(k)}</b><span>${f?I.km(f.d):!near||waiting(k)?"…":"–"}</span></button>`}).join("")}
// Φέρνει ό,τι υπάρχει μπροστά στη διαδρομή, ή γύρω αν δεν υπάρχει διαδρομή.
// Κάθε είδος έρχεται χωριστά. Αν δεν βρεθεί κοντά, ψάχνει μόνο του πιο μακριά. «Τίποτα» λέει μόνο όταν τελειώσουν όλα.
let job=null;const waiting=k=>!!job&&job.pend.has(k),failed=k=>!!job&&job.fail.has(k);
async function load(){
  near=null;if(!me)throw Error("gps");$("k-m").textContent=t("searching");const r=route,al=along;let ln,s0=0;
  if(r){s0=hr?Math.max(al,N.alongAt(r,N.timeAt(r,al)+hr*3600)-15000):al;const e=Math.min(r.len,s0+(hr?70000:100000)),a=[];const st=Math.max(1500,(e-s0)/45);for(let m=s0;m<e;m+=st)a.push(N.at(r,m).p);a.push(N.at(r,e).p);ln=a.map(p=>p[1].toFixed(4)+","+p[0].toFixed(4)).join(",")}
  else ln=me.p[1].toFixed(2)+","+me.p[0].toFixed(2);
  const key=(r?Math.round(s0/8000)+"r"+Math.round(r.len):ln)+truck.kind,j=job=pc[key]&&!pc[key].fail.size?pc[key]:(pc[key]={els:[],all:[],pend:new Set(Q.CAT),fail:new Set,got:false});j.t=Date.now();
  const lay=()=>{if(job!==j)return;near=j.all.map(x=>{if(!r)return{...x,d:N.dist(me.p,x.p)};const q=N.snap(r,x.p,s0-2500);return{...x,d:q.along-along+(q.off>400?q.off:0),off:q.off}}).filter(x=>r?x.d>300:x.d<160000)};
  const redraw=()=>{lay();if(job===j&&cur==="park"){buttons();if(cat)show(cat);else $("k-m").textContent=near.length||!j.pend.size?"":t("searching")}};
  const add=e=>{if(!e.length)return;j.els.push(...e);j.all=Q.parse(j.els,truck);j.got=true;redraw()};
  j.more=async()=>{const x=await over(Q.part(0,true,ln,!!r,truck),45000);if(x.remark&&!x.elements.length)throw Error("busy");add(Q.strip(x.elements))};
  if(!j.run)j.run=(async()=>{
    add(await offStops(r,ln));
    const has=c=>j.all.some(x=>x.k.includes(c)),one=async(i,far)=>{const k="g2"+i+(far?"f":"")+key,c=await dget(k);if(c&&Date.now()-c.t<10*864e5)return c.e;const x=await over(Q.part(i,far,ln,!!r,truck),45000);if(x.remark)throw Error("busy");const e=Q.strip(x.elements);if(e.length)dput(k,{t:Date.now(),e});return e};
    const grp=async i=>{const C=Q.PARTS[i].c;let bad=false;for(const far of[false,true]){if(far&&C.every(has))break;let ok=false;for(let n=0;n<2&&!ok;n++)try{add(await one(i,far));ok=true}catch(e){if(e.message==="net")break;await new Promise(q=>setTimeout(q,1500))}bad=!ok;if(ok)for(const c of C)if(has(c))j.pend.delete(c);redraw()}
      j.qk&&await j.qk;for(const c of C){j.pend.delete(c);if(bad&&!has(c))j.fail.add(c)}redraw()};
    j.qk=quick(r,s0,add).catch(()=>{});
    const L=[0,1,2,3];await Promise.all([0,1].map(async()=>{while(L.length)await grp(L.shift())}));j.over=true;
  })();
  // Επιστρέφει μόλις έρθει κάτι, ή όταν τελειώσουν όλα
  await Promise.race([j.run,new Promise(ok=>{const i=setInterval(()=>{if(j.got||j.over){clearInterval(i);ok()}},100)})]);
  if(!j.got){j.run=null;if(job===j)delete pc[key];throw navigator.onLine===false?Error("net"):j.fail.size?Error("busy"):Error("none")}
  lay();$("k-m").textContent="";return near;
}
const wider=async j=>{try{await j.more()}catch{}j.wide=2;if(job===j&&cur==="park"&&cat==="park")show("park")};
// Περιμένει ώσπου να ξέρει σίγουρα για ένα είδος, ως 45 δευτερόλεπτα
const settle=async k=>{for(let i=0;i<450&&waiting(k)&&!(near&&near.some(x=>x.k.includes(k)));i++)await new Promise(r=>setTimeout(r,100))};
// Δεύτερη πηγή (Photon): δύο ερωτήματα τη φορά, γιατί με περισσότερα μας κόβει
async function quick(r,s0,add){
  const c=r?[15000,55000].map(m=>s0+m).filter((m,i)=>!i||m<r.len).map(m=>N.at(r,Math.min(m,r.len)).p):[me.p],B="https://photon.komoot.io/",U=[];
  for(const p of c){const a=`lat=${p[1].toFixed(3)}&lon=${p[0].toFixed(3)}`,f=(g,n,k)=>U.push(`${B}reverse?${a}&radius=${k}&limit=${n}&${g.map(x=>"osm_tag="+x).join("&")}`);
    f(["highway:services","highway:rest_area"],30,60);f(["amenity:fuel"],20,25);f(["amenity:restaurant","amenity:fast_food"],25,20);f(["amenity:shower"],10,80);f(["amenity:toilets"],10,30);f(["tourism:hotel","tourism:motel"],10,30);f(["shop:truck_repair"],10,80);
    if(Q.big(truck))U.push(`${B}api?q=truck%20parking&${a}&zoom=9&location_bias_scale=0.1&limit=15&osm_tag=amenity:parking`)}
  await Promise.all([0,1].map(async()=>{while(U.length){const u=U.shift();for(let n=0;n<2;n++)try{const x=await http(u,"",15000);add((x.features||[]).map(Q.asEl).filter(e=>e.tags.amenity!=="parking"||/truck|lkw|vrachtwagen|autohof|camion|poids|tir\b/i.test(e.tags.name||"")).map(e=>e.tags.amenity==="parking"?{...e,tags:{...e.tags,hgv:"yes"}}:e));break}catch(e){if(e.message==="net")break;await new Promise(q=>setTimeout(q,1200))}}}));
}
// Ντους για φορτηγατζή: βενζινάδικα, σταθμοί και πάρκινγκ φορτηγών, το πιο κοντινό πρώτο
function showers(){
  const by=(ty,p)=>reps.some(r=>r.type===ty&&live(r)&&N.dist(r.p,p)<250),L=[];
  for(const x of near){const tag=x.k.includes("shower"),say=by("shower",x.p);if(!tag&&!say&&!x.mb.includes("shower"))continue;if(by("noshower",x.p)&&!say)continue;if(tag&&!say&&!x.road&&truck.kind!=="car")continue;if(!tag&&!say&&x.d>60000)continue;L.push({x,sure:tag||say,say})}
  for(const r of reps)if(r.type==="shower"&&live(r)&&!L.some(o=>N.dist(o.x.p,r.p)<250)){let d=N.dist(me.p,r.p);if(route){const q=N.snap(route,r.p,along);if(q.off>2500)continue;d=q.along-along+(q.off>400?q.off:0)}if(d<160000)L.push({x:{k:["shower"],mb:[],t:{},p:r.p,n:"",d,has:new Set},sure:1,say:1})}
  L.sort((a,b)=>b.sure-a.sure||!!b.x.n-!!a.x.n);const O=[];for(const o of L)if(!O.some(q=>N.dist(q.x.p,o.x.p)<300))O.push(o);else{const q=O.find(q=>N.dist(q.x.p,o.x.p)<300);if(!q.x.n&&o.x.n)q.nm=o.x.n;if(o.x.sv||o.x.k.includes("fuel"))q.f=o.x}
  return O.sort((a,b)=>a.x.d-b.x.d).slice(0,15).map(({x,sure,say,nm,f})=>{const y=f||x,bad=thief(x.p);return{n:x.n||nm||(y.sv?t("rest"):y.k.includes("fuel")?t("fuel"):t("shower")),s:[(sure?"✓ "+(say?t("drvsay"):t("hassh")):"? "+t("unsure")),y.k.includes("fuel")&&(x.n||nm)?t("fuel"):"",x.near?t("bypark"):"",x.t.fee==="yes"?t("paid"):"",bad&&"⚠ "+t("theft"),x.t["addr:city"]].filter(Boolean).join(", "),un:!sure,bad,p:x.p,d:x.d,tel:x.tel,stopover:true}});
}
const pick=k=>k==="shower"?showers():k==="park"&&pf==="paid"?[...picks(k,x=>x.k.includes(k)&&x.free==="no",0),...picks(k,x=>x.k.includes(k)&&x.free==="",2)].slice(0,20):[...picks(k,x=>x.k.includes(k),0),...picks(k,x=>!x.k.includes(k)&&x.mb&&x.mb.includes(k)&&x.d<60000,1)].slice(0,20);
const picks=(k,ok,un)=>near.filter(ok).filter(x=>k!=="park"||pf==="all"||(pf==="free"?/yes|maybe/.test(x.free):x.free==="no"||pf==="paid"&&x.free===""&&un===2)).sort((a,b)=>truck.kind!=="car"&&(k==="food")&&a.near!==b.near?(a.near?-1:1):a.d-b.d).slice(0,15).map(x=>{const bad=thief(x.p);return{n:x.n||(x.sv?t("rest"):t(k)),un,s:[un===1&&(x.sv?t("rest"):t("fuel"))+", "+t("unsure"),bad&&"⚠ "+t("theft"),Q.about(x,k,truck)].filter(Boolean).join(", "),bad,p:x.p,d:x.d,tel:x.tel,free:x.free,stopover:true}}).sort((a,b)=>k==="park"?!!a.bad-!!b.bad:0);
// Σημειωμένη κλοπή ως 500 μέτρα από εκεί
const thief=p=>reps.some(r=>r.type==="theft"&&live(r)&&N.dist(r.p,p)<500);
const goNow=x=>choose(x,true);
function show(k){cat=k;buttons();const l=pick(k);if(k==="park")for(const x of l){const q=rated(x.p);if(q&&!/^★/.test(x.s))x.s=q+(x.s?", "+x.s:"")}rows($("k-l"),l,goNow);drawParks(l);
  if(k==="park"&&pf!=="all"&&job&&!job.wide&&!l.some(x=>pf==="paid"?x.free==="no":true)){job.wide=1;wider(job)}
  $("k-f").hidden=k!=="park";$("k-f").innerHTML=["all","free","paid"].map(f=>`<button data-f="${f}" aria-pressed="${f===pf}">${t(f+"p")}</button>`).join("");$("k-112").hidden=k!=="fix";
  $("k-go").hidden=!l.length;if(l.length){const g=l.find(x=>!x.un&&x.d<Math.max(40000,l[0].d*3))||l[0];$("k-go").textContent=t("gonear")+" · "+(k==="shower"?g.n+" · ":"")+I.km(g.d);$("k-go").onclick=()=>goNow(g)}
  if(k==="fuel")prices(l);$("k-m").textContent=!l.length?t(waiting(k)||k==="park"&&job&&job.wide===1?"searching":failed(k)?"busy":"nothing"):t("pick")+(k==="park"?" "+t("free"):"");return l}
$("k-g").onclick=e=>{const b=e.target.closest("button");if(b&&near){show(b.dataset.k);$("k-m").scrollIntoView({block:"start",behavior:"smooth"})}};
$("k-f").onclick=e=>{const b=e.target.closest("button");if(b){pf=b.dataset.f;S.set("pf",pf);show("park")}};
$("k-c").onclick=e=>{const b=e.target.closest("button");if(b){hr=+b.dataset.h;parkUI()}};

/* χωρίς ίντερνετ */
const mb=b=>I.num((b/1e6).toFixed(b<1e7?1:0))+" MB";
async function offStops(r,ln){
  const P=await Off.all("packs"),c=ln.split(",").map(Number),pts=[];for(let i=0;i<c.length;i+=2)pts.push([c[i+1],c[i]]);const lim=r?4000:90000,o=[];
  const add=l=>{for(const e of l){const p=e.center||e;if(p.lat!=null&&pts.some(q=>Math.abs(q[1]-p.lat)<.9&&N.dist(q,[p.lon,p.lat])<lim))o.push(e)}};
  for(const p of P){if(p.stops)add(p.stops);if(p.poi)add(await Off.get("pois",p.id)||[])}
  if(o.length>3000)o.sort((a,b)=>N.dist(pts[0],[a.lon,a.lat])-N.dist(pts[0],[b.lon,b.lat])).length=3000;return o;
}
async function offFind(q){
  const f=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""),k=f(q),o=[],P=await Off.all("packs"),add=x=>{if(!o.some(y=>N.dist(y.p,x.p)<60))o.push({...x,d:me?N.dist(me.p,x.p):null})};
  for(const x of[...P.filter(p=>p.trip).map(p=>p.dest),...S.get("rec",[])])if(f(x.n+" "+x.s).includes(k))add({n:x.n,s:x.s||"",p:x.p});
  const c=[];for(const p of P)if(p.poi)for(const e of await Off.get("pois",p.id)||[])if(e.tags.name&&f(e.tags.name).includes(k))c.push({n:e.tags.name,s:e.tags["addr:city"]||"",p:[e.lon,e.lat]});
  if(me)c.sort((a,b)=>N.dist(me.p,a.p)-N.dist(me.p,b.p));c.slice(0,10).forEach(add);return o;
}
// Η τελευταία διαδρομή κρατιέται πάντα, για να συνεχίσει αν κλείσει η εφαρμογή
const recOf=(r,id)=>({id,trip:r.raw,tk:r.tk,dest:{n:r.dest.n,p:r.dest.p,s:r.dest.s||""},via:r.via||null,t:Date.now(),len:r.len,time:r.time});
const last1=()=>{if(route&&!route.pack&&route.raw)Off.put("packs","last",recOf(route,"last")).catch(()=>{})};
const jobs={};
const rid=r=>"r"+r.dest.p.map(x=>x.toFixed(3)).join("_")+(r.via?"v"+r.via.p.map(x=>x.toFixed(3)).join("_"):"");
function offBtn(){const b=$("p-off"),r=route;b.hidden=!r;if(!r)return;const j=jobs[rid(r)],d=r.pack&&r.pack.done||r.saved;b.disabled=!!d||!!j;b.lastElementChild.textContent=d?"✓ "+t("dlok"):j?Math.round(j.f*100)+"%":"⤓ "+t("dlr");b.firstElementChild.style.width=(d?0:j?j.f*100:0)+"%"}
$("p-off").onclick=()=>{if(route)saveRoute(route)};
async function saveRoute(r){
  const id=rid(r);if(jobs[id])return;const j=jobs[id]={f:.01},set=f=>{j.f=Math.max(j.f,f);if(route===r)offBtn()};set(.01);if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  try{
    const o=recOf(r,id);await Off.files();
    // Όρια, φανάρια, εμπόδια και στάσεις για όλη τη διαδρομή
    const h=Math.ceil(r.len/80000),L=[],lt=[],ban=[],st=[];let from=0,k=0;while(from<r.len){const x=await limChunk(r,from);L.push(...x.l);from=x.to;set(.02+.08*Math.min(1,++k/h))}
    const line=(a,b,s)=>{const q=[];for(let m=a;m<b;m+=s)q.push(N.at(r,m).p);q.push(N.at(r,b).p);return q.map(p=>p[1].toFixed(5)+","+p[0].toFixed(5)).join(",")},ok=x=>{if(x.remark&&!x.elements.length)throw Error("busy");return x.elements};
    for(let a=0;a<r.len;a+=60000){const b=Math.min(r.len,a+60000),e=ok(await over(Q.onway(line(a,b,150)),70000));for(const x of onRoute(r,e.filter(x=>x.type==="node"),a,b))if(!lt.some(y=>Math.abs(y-x)<55))lt.push(x);for(const w of Q.pack(e.filter(x=>x.type==="way")))if(!ban.some(y=>y.i===w.i))ban.push(w);set(.1+.2*b/r.len)}
    for(let a=0;a<r.len;a+=100000){const b=Math.min(r.len,a+100000);st.push(...Q.strip(ok(await over(Q.stops(line(a,b,Math.max(1500,(b-a)/45)),true,truck),60000))));set(.3+.15*b/r.len)}
    await tollsOf(r,70000);
    const ms=r.mans.filter(m=>Lanes.need(m)&&!(r.jn&&m.i in r.jn));for(let i=0;i<ms.length;i+=8)await juncChunk(r,ms.slice(i,i+8),50000);
    const T=await Off.fill(Off.corridor(r),f=>set(.45+.54*f));
    Object.assign(o,{lims:L,limTo:r.len,lights:lt.sort((a,b)=>a-b),lightTo:r.len,ban,jn:r.jn||{},tolls:r.tolls||null,stops:st,keys:T.have,bytes:T.bytes,done:!T.err});await Off.put("packs",id,o);if(T.err)throw T.err;
    r.saved=true;toast(t("dlok"));
  }catch(e){toast(t("dlfail")+(why(e)?" "+why(e):""))}
  delete jobs[id];if(route===r)offBtn();if(cur==="off")offUI();
}
const POP=["NL","DE","BE","PL","FR","LU","AT","CZ","IT","ES","GB","CH","DK"];let offP=[];
async function offUI(){
  offP=await Off.all("packs");const R=offP.filter(p=>p.trip&&p.id!=="last").sort((a,b)=>b.t-a.t);$("x-rb").hidden=!R.length;
  $("x-r").innerHTML=R.map(p=>`<li><button class="nm" data-r="${esc(p.id)}">${esc(p.dest.n)}<small>${I.km(p.len)} · ${mb(p.bytes||0)}${p.done?"":" · …"}</small></button><button class="rm" data-x="${esc(p.id)}" aria-label="${t("del")}">🗑</button></li>`).join("");
  const here=me&&Rules.country(me.p),nm=Object.fromEntries(Object.keys(window.BORDERS).map(c=>[c,I.cname(c)])),C=Object.keys(window.BORDERS).filter(c=>!/^(RU)$/.test(c)).sort((a,b)=>{const w=c=>c===here?-1:POP.includes(c)?POP.indexOf(c):99;return w(a)-w(b)||nm[a].localeCompare(nm[b],I.cur)});
  $("x-c").innerHTML=C.map(c=>{const p=offP.find(x=>x.id===c),j=jobs[c];return`<li><span class="nm">${esc(nm[c])}<small>${p?(p.full?"✓ ":"")+mb(p.bytes||0):""}</small></span>${p&&p.full&&p.poi&&!j?"":`<button class="gt" data-c="${c}"${j?" disabled":""}><i style="width:${j?j.f*100:0}%"></i><span>${j?Math.round(j.f*100)+"%":p?t("more"):"⤓ "+t("dl")}</span></button>`}${p&&!j?`<button class="rm" data-x="${c}" aria-label="${t("del")}">🗑</button>`:""}</li>`}).join("");
}
async function saveLand(c){
  if(Object.keys(jobs).length)return toast(t("searching"));const j=jobs[c]={f:.01};offUI();if(A&&A.awake)A.awake(true);if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  const set=f=>{j.f=f;const b=$("x-c").querySelector(`[data-c="${c}"]`);if(b){b.firstElementChild.style.width=f*100+"%";b.lastElementChild.textContent=Math.round(f*100)+"%"}};
  const p=await Off.get("packs",c)||{id:c,bytes:0,keys:[]};let err=null;
  try{await Off.files();if(!p.poi)try{const e=await over(Q.land(c),115000);if(e.remark&&!e.elements.length)throw Error("busy");await Off.put("pois",c,Q.strip(e.elements));p.poi=e.elements.length||1}catch(e){err=e}
    set(.1);const K=Off.country(c,12),T=await Off.fill(K,f=>set(.1+.9*f));p.keys=[...new Set([...p.keys,...T.have])];p.bytes+=T.bytes;p.full=!T.err&&p.keys.length>=K.length;p.t=Date.now();await Off.put("packs",c,p);err=T.err||err}catch(e){err=e}
  delete jobs[c];awake();toast(err?t("dlfail")+(why(err)?" "+why(err):""):I.cname(c)+": "+t("dlok"));if(cur==="off")offUI();
}
$("x-c").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.c)saveLand(b.dataset.c);else Off.drop(b.dataset.x).then(offUI)};
$("x-r").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.x)return Off.drop(b.dataset.x).then(offUI);const p=offP.find(x=>x.id===b.dataset.r);if(p)choose({n:p.dest.n,s:p.dest.s,p:p.dest.p})};
document.querySelectorAll(".offb").forEach(b=>b.onclick=()=>{$("first").hidden=true;tab("off");offUI()});

/* στέλνει πού είμαι, ή ένα ακριβές σημείο, σε δικό μου άνθρωπο */
let ppl=S.get("ppl",[]),sp=null,smode="me";const crumbs=[];
const crumb=p=>{const l=crumbs[crumbs.length-1];if(l&&N.dist(l,p)<40)return;if(l&&N.dist(l,p)>1500)crumbs.length=0;crumbs.push(p);if(crumbs.length>60)crumbs.shift()};
// Σημείο 250 ως 500 μέτρα πριν, για να έρθει ο άλλος από την ίδια μεριά
const before=p=>{let d=0;for(let i=crumbs.length-1;i>0;i--){d+=N.dist(crumbs[i],crumbs[i-1]);if(d>=250)return d<700&&N.dist(crumbs[i-1],p)>120?crumbs[i-1]:null}return null};
const dims=v=>[I.num((+v.height).toFixed(2))+" "+t("m"),I.num(v.weight)+" t",I.num(v.length)+" "+t("m")].join(" · "),xy=p=>p[1].toFixed(5)+","+p[0].toFixed(5);
function whereText(){
  if(smode==="me"){let x=t("iam",{l:"https://www.google.com/maps?q="+xy(me.p)});if(route&&dest&&mode==="nav")x+="\n"+t("headto",{n:dest.n,t:new Date(Date.now()+(route.time-N.timeAt(route,along))*1000).toTimeString().slice(0,5)});return x}
  const p=sp.p,f=$("h-f").checked,v=f&&N.dist(p,me.p)<150?before(p):null,n=sp.n,q=["p="+xy(p)];if(!(sp.g&&n===t("gate")))q.push("n="+encodeURIComponent(n));if(f)q.push("f="+[truck.kind,truck.height,truck.weight,truck.length,truck.width].map((x,i)=>i?+(+x).toFixed(2):x).join(","));if(v)q.push("v="+xy(v));if(sp.g)q.push("g=1");
  return[t("come",{n}),f?"✓ "+t("fitsv",{v:dims(truck)}):"",ON?t("openin",{l:TW.url+"/functions/v1/go?"+q.join("&")}):"",t("onmap",{l:"https://www.google.com/maps?q="+xy(p)})].filter(Boolean).join("\n");
}
function sendUI(pt){if(!me)return toast(t("gps"));tab("send");
  if(pt){sp=pt;smode="pt";$("h-f").checked=N.dist(pt.p,me.p)<150}else{const g=reps.filter(r=>r.type==="gate"&&live(r)&&N.dist(r.p,me.p)<250)[0];sp=g?{n:t("gate"),p:g.p,g:1}:{n:t("gate"),p:me.p,g:1};smode="me";$("h-f").checked=true}
  drawSend()}
function drawSend(){
  $("h-m").innerHTML=[["me",t("sendp")],["pt",sp.g?t("gate"):t("sendpt")]].map(([k,n])=>`<button data-m="${k}" aria-pressed="${k===smode}">${esc(n)}</button>`).join("");$("h-fb").hidden=smode!=="pt";$("h-ft").textContent=t("fitsv",{v:dims(truck)});
  $("h-t").textContent=whereText().replace(/(https:\/\/\S{26})\S+/g,"$1…");$("h-add").textContent="+ "+t("addp");
  $("h-l").innerHTML=ppl.map((p,i)=>`<li><div class="nm"><span>${esc(p.n)}</span><button data-x="${i}" aria-label="${t("del")}">×</button></div><div class="apps">${[["wa","WhatsApp"],["vb","Viber"],["sms","SMS"]].map(([a,n])=>`<button data-a="${a}" data-i="${i}">${n}</button>`).join("")}</div></li>`).join("");
  $("h-a").innerHTML=[["wa","WhatsApp"],["vb","Viber"],["fb","Messenger"],["any",t("othera")]].map(([a,n])=>`<button data-a="${a}">${n}</button>`).join("")}
document.querySelectorAll(".shb").forEach(b=>b.onclick=()=>sendUI());$("h-f").onchange=drawSend;
$("i-send").onclick=()=>sendUI({n:t(pin.type),p:pin.p,g:pin.type==="gate"?1:0});
$("h-add").onclick=()=>{if(A&&A.pick)A.pick();else toast(t("noapp"))};
window.picked=(n,num)=>{if(!/\d{5}/.test(num))return;ppl=[{n,num},...ppl.filter(p=>p.num!==num)].slice(0,8);S.set("ppl",ppl);if(cur==="send")drawSend()};
window.noApp=()=>toast(t("noapp"));
$("s-send").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.m){smode=b.dataset.m;return drawSend()}if(b.dataset.x){ppl.splice(+b.dataset.x,1);S.set("ppl",ppl);return drawSend()}if(b.dataset.a&&b.dataset.a!=="cancel"&&A&&A.send)A.send(b.dataset.a,b.dataset.i!=null?ppl[b.dataset.i].num:"",whereText())};
/* ανοίγει σημείο που έστειλε άλλος */
let inbox=null;
function readLink(x){
  const P=s=>{const m=/^(-?\d{1,2}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)$/.exec(s||"");return m&&Math.abs(+m[1])<=85&&Math.abs(+m[2])<=180&&(+m[1]||+m[2])?[+m[2],+m[1]]:null};
  let m=/(?:odigon:\/\/go|\/functions\/v1\/go)\?([^\s#]+)/.exec(x);
  if(m){const q=new URLSearchParams(m[1]),p=P(q.get("p"));if(!p)return null;const f=(q.get("f")||"").split(","),o={n:(q.get("n")||"").slice(0,80)||t(q.get("g")==="1"?"gate":"sendpt"),p,s:"",thru:P(q.get("v"))};if(f.length===5&&KIND[f[0]]&&f.slice(1).every(z=>+z>0&&+z<99))o.fit={kind:f[0],height:+f[1],weight:+f[2],length:+f[3],width:+f[4]};return o}
  m=/^geo:(-?[\d.]+,-?[\d.]+)/.exec(x);const g=/geo:.*[?&]q=(-?[\d.]+(?:,|%2C)-?[\d.]+)(?:\(([^)]*)\))?/i.exec(x)||/google\.[a-z.]+\/maps\S*?(?:[?&](?:q|query|destination)=|@)(-?\d+\.\d+(?:,|%2C)-?\d+\.\d+)/i.exec(x);
  const p=P(g&&g[1].replace(/%2C/i,","))||P(m&&m[1]);if(!p)return null;let n="";try{n=decodeURIComponent((g&&g[2]||"").replace(/\+/g," "))}catch{}return n?{n,p,s:""}:{n:"●",pt:1,p}
}
window.openLink=()=>{const x=A&&A.link?A.link():"";if(!x)return;const o=readLink(String(x));if(!o)return toast(t("none"));inbox=o;goInbox()};
function goInbox(){if(!inbox||!me||!truck||!$("first").hidden||!$("s-lang").hidden)return;const o=inbox;inbox=null;choose(o)}

/* φωνή: ρωτάει ο οδηγός, απαντάει η εφαρμογή */
window.noSpeech=()=>toast(t("nosp"));
const listen=()=>{if(!(A&&A.listen&&A.listen()))toast(t("nosp"))};
const micGo=()=>{wait=null;if(A&&A.hush)A.hush();listen()};
// Σταματημένος: ανοίγει το «Ρώτα» με τις δύο επιλογές. Όταν οδηγάς, ένα πάτημα και ακούει.
$("mic").onclick=()=>{if(me&&me.v>2)return micGo();tab("ask");$("k2-h").textContent=t("askv");$("k2-m").innerHTML='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><div><b>'+esc(Talk.x("talk"))+"</b><span>"+esc(Talk.x("eg"))+"</span></div>";$("k2-t").innerHTML='<svg viewBox="0 0 24 24"><path d="M3 5h9M7.500 3v2M10 5c-1 4-3.500 7-7 9M5 8c1 2.500 3.500 4.500 6 5.500M12 21l4.500-11L21 21M13.700 17h5.600"/></svg><div><b>'+esc(Talk.x("title"))+"</b><span>"+esc(Talk.x("phr"))+"</span></div>"};
$("k2-m").onclick=micGo;$("k2-t").onclick=()=>talkUI();
const tell=(x,ask)=>{toast(x);if(A&&A.answer)A.answer(x,!!ask)};
window.heard=async x=>{
  if(!wait){const c=Talk.cmd(x);if(c!=null){talkUI();if(c)translate(c,I.cur,tkL);return}}
  const w=wait,q=I.ask(x,!!w);wait=null;
  if(q.no)return tell(t("okay"));
  if(q.yes!=null){tell(t("okgo"));return choose(w[q.yes]||w[0],true)}
  if(q.go){if(!me)return tell(t("gps"));tab("find");$("q").value=q.go;const l=await search(q.go);if(!l)return tell($("f-m").textContent);wait=l;return tell(t("ind",{c:l[0].n+(l[0].s?", "+l[0].s:""),d:I.say(l[0].d)})+". "+t("shall"),true)}
  hr=Math.min(q.hr||0,leftH());tab("park");if(!me)return tell(t("gps"));
  for(let i=0;!near&&i<600&&$("k-m").textContent===t("searching");i++)await new Promise(r=>setTimeout(r,100));if(!near)return tell($("k-m").textContent||t("busy"));
  for(const c of q.all?["park","shower"]:[q.cat])await settle(c);
  if(q.all){const o=["shower","park","fuel","food"].map(k=>[k,pick(k)[0]]).filter(z=>z[1]).sort((a,b)=>a[1].d-b[1].d);return tell(o.length?o.map(([k,z])=>t("ind",{c:t(k),d:I.say(z.d)})).join(". ")+".":t("nothing"))}
  const l=show(q.cat);if(!l.length)return tell(t("nothing"));
  const m=l.slice(1).find(x=>x.d>l[0].d);wait=m?[l[0],m]:[l[0]];tell(t("ind",{c:t(q.cat),d:I.say(l[0].d)})+": "+l[0].n+(l[0].s?", "+l[0].s.replace("⚠ ",""):"")+". "+(m?t("next",{d:I.say(m.d),n:m.n})+". ":"")+t("shall"),true);
};

/* αναφορές */
const grid=()=>{IC.noshower=IC.shower;T.noshower[2]=T.shower[2]=svg("shower");$("r-g").innerHTML=Object.entries(T).filter(([k])=>k!=="noshower").map(([k,x])=>`<button data-k="${k}" style="--c:${x[1]}">${x[2]}<b>${t(k)}</b></button>`).join("")};
$("r-hc").innerHTML=[2.8,3,3.2,3.4,3.5,3.6,3.7,3.8,3.9,4,4.1,4.2,4.5].map(h=>`<button data-h="${h}">${I.num(h.toFixed(1))}</button>`).join("");
function report(type,h){const r={id:Date.now().toString(36),type,p:me.p,t:Date.now(),ok:0,gone:0,mine:true,pend:ON};if(h!=null)r.h=h;reps.push(r);warned[r.id]=1;keep();send(r);drawPins();tab("map");toast(t("added",{x:rn(type)+hText(type,h)}),()=>del(r))}
const del=r=>{reps=reps.filter(x=>x!==r&&x.id!==r.id);keep();if(ON&&!r.pend&&r.mine)rpc("tw_delete",{id:r.id}).catch(()=>toast(t("rerr")));drawPins();$("warn").hidden=true};
$("r-g").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(!me)return toast(t("gps"));if(b.dataset.k==="shower"){$("r-w").hidden=false;$("r-w").scrollIntoView({block:"center"});return}if(b.dataset.k==="noturn"){$("r-s").hidden=false;$("r-s").scrollIntoView({block:"center"});return}if(b.dataset.k==="fits")return report("fits",truck?+(+truck.length).toFixed(1):null);if(b.dataset.k==="bridge"){$("r-h").hidden=false;$("r-h").scrollIntoView({block:"center"});return}report(b.dataset.k)};
$("r-hc").onclick=e=>{const b=e.target.closest("button");if(b)report("bridge",+b.dataset.h)};
$("r-w").onclick=e=>{const b=e.target.closest("button");if(b&&me)report(b.dataset.w)};
let phT=0,phV=true;function polHere(){const n=Date.now();if(n-phT>15000){phT=n;phV=polOk(me.p)}return phV}
const rn=k=>t(k==="shower"?"hassh":k==="noshower"?"nosh":k);
$("r-s").onclick=e=>{const b=e.target.closest("button");if(b)report("noturn",Math.round((me.dir+90*+b.dataset.s+360)%360))};
const hText=(ty,h)=>!h?"":ty==="noturn"?"":" "+I.num((+h).toFixed(ty==="bridge"?2:1))+" "+t("m");
let pin;function openPin(r){pin=r;tab("pin");$("i-n").textContent=rn(r.type)+hText(r.type,r.h);$("i-s").textContent=t("marked",{t:new Date(r.t).toLocaleString(I.code,{day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})})+(pin.srv?"  ✓ "+(pin.ok||0)+"  ✕ "+(pin.gone||0):"");$("i-v").hidden=!(pin.srv&&!pin.mine);$("i-del").hidden=!!pin.srv&&!pin.mine}
const vote=ok=>{const q=pin;tab("map");rpc("tw_vote",{id:q.id,ok}).then(()=>{full=0;sync();toast(t("okay"))},e=>toast(why(e)||t("rerr")))};$("i-ok").onclick=()=>vote(true);$("i-no").onclick=()=>vote(false);
$("i-del").onclick=()=>{del(pin);tab("map")};$("i-go").onclick=()=>choose({n:t(pin.type),p:pin.p});

const rests=sec=>{if(!truck||truck.kind==="car")return 0;let left=sec,use=dr?Math.min(dr.d,MAX):0,day=use,o=0;for(let i=0;i<60&&left>MAX-use;i++){left-=MAX-use;day+=MAX-use;use=0;if(day>=32400-1){o+=39600;day=0}else o+=2700}return o};
/* χρόνος οδήγησης: 4½ ώρες και μετά 45 λεπτά διάλειμμα, ή 15 και μετά 30 */
let dr=S.get("drv",null);const MAX=4.5*3600;
function clock(){
  if(!truck||truck.kind==="car"||!me)return;const n=Date.now();if(!dr)dr={d:0,rest:0,half:false,t:n,p:me.p};
  const dt=(n-dr.t)/1000;if(dt<1)return;const gap=dt>20,far=N.dist(dr.p,me.p),mv=gap?far>1500:me.v>1.5;
  if(mv){const run=gap?Math.min(dt,far/20):dt,rs=dr.rest+(gap?dt-run:0);wkRun(run,rs,n);if(rs>=2700||dr.half&&rs>=1800){dr.d=0;dr.half=false;dr.w=0}else if(rs>=900)dr.half=true;dr.rest=0;dr.d+=run}
  else{dr.rest+=dt;if(dr.d&&(dr.rest>=2700||dr.half&&dr.rest>=1800)){dr.d=0;dr.half=false;dr.w=0}}
  dr.t=n;dr.p=me.p;if(!dr.w&&dr.d>=MAX-1800){dr.w=1;brk()}if(dr.w===1&&dr.d>=MAX){dr.w=2;say(t("brknow")+".");toast(t("brknow"))}
  if(n-(clock.s||0)>10000){clock.s=n;S.set("drv",dr)}pill();
}
// Μισή ώρα πριν: λέει και πού έχει πάρκινγκ
async function brk(){const o=hr;let x="";try{hr=0;await load();await settle("park");x=pick("park").filter(p=>p.d<45000&&!p.bad).slice(0,2).map(p=>t("ind",{c:p.n,d:I.say(p.d)})).join(". ")}catch{}hr=o;const m=x?t("brkpark",{x}):t("brksoon");say(m);toast(m)}
/* δραστηριότητες: τι κάνω τώρα, και τι έκανα */
let acts=S.get("acts",[]),actDay=0,actN=0;const now_=()=>{const a=acts[acts.length-1];return a&&!a.b?a:null},REST=/^(break|night)$/,hm=x=>new Date(x).toTimeString().slice(0,5),actSave=()=>{if(acts.length>1500)acts=acts.slice(-1500);S.set("acts",acts);awake()};
function actEnd(at){const a=now_();if(!a)return;a.b=Math.max(a.a,at||Date.now());if(/^(load|unload|both|wait|sign)$/.test(a.k)&&a.p&&a.b-a.a>6e5&&ON&&truck&&truck.kind!=="car"){siteQ={p:a.p,n:a.n,m:Math.round((a.b-a.a)/6e4)+(siteQ&&N.dist(siteQ.p,a.p)<400?siteQ.m:0),t:Date.now()}}if(REST.test(a.k)&&a.p&&a.b-a.a>27e5&&ON&&truck&&truck.kind!=="car")setTimeout(()=>{if($("mc").hidden&&(!me||me.v<3||!busyNav()))rateUI(a.p,a.n)},1500);actRest(a);if(a.b-a.a<5000)acts.pop();actSave();pill();if(cur==="act")actUI()}
// Το διάλειμμα που πάτησες μετράει και στον χρόνο οδήγησης: 45 λεπτά, ή 15 και μετά 30
function actRest(a){if(!REST.test(a.k)||!dr)return;const d=((a.b||Date.now())-a.a)/1000;if(a.r)return;if(d>=2700||dr.half&&a.h&&d>=1800){dr.d=0;dr.half=false;dr.w=0;dr.rest=Math.max(dr.rest,d);a.r=1;S.set("drv",dr);if(!a.b){say(Acts.x("done"));toast(Acts.x("done"));ting()}actSave()}else if(a.b&&d>=900){dr.half=true;S.set("drv",dr)}}
function actGo(k){const c=now_(),same=c&&c.k===k;actEnd();if(same)return;const a={k,a:Date.now(),h:!!(dr&&dr.half)};if(me)a.p=[+me.p[0].toFixed(5),+me.p[1].toFixed(5)];acts.push(a);actSave();tab("map");pill();actPlace(a)}
async function actPlace(a){if(!a.p)return;try{const j=await http(`https://photon.komoot.io/reverse?lon=${a.p[0]}&lat=${a.p[1]}&limit=1`),q=j.features&&j.features[0];if(q){const z=place(q);a.n=[z.n,z.s].filter(Boolean).join(", ").slice(0,90);actSave();if(cur==="act")actUI()}}catch{}}
// Έφυγες και το ξέχασες: κλείνει μόνο του
function actMove(){const a=now_();if(!a||!a.p||!me||a.k==="jam"){actN=0;return}if(me.v>4&&N.dist(a.p,me.p)>400){if(++actN>4){actN=0;const n=Acts.x(a.k);actEnd(Date.now()-Math.min(120000,N.dist(a.p,me.p)/Math.max(me.v,4)*1000));toast(n+" · "+Acts.x("end"))}}else actN=0}
const actDur=a=>I.dur(((a.b||Date.now())-a.a)/1000);
const actList=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-actDay);const x=+d,e=new Date(d);e.setDate(e.getDate()+1);return{d,l:[...acts.filter(a=>a.a<+e&&(a.b||Date.now())>x),...trips.filter(q=>q.a>=x&&q.a<+e).map(q=>({k:"trip",a:q.a,b:q.b||0,n:[q.n,q.s].filter(Boolean).join(", "),q}))].sort((m,n)=>m.a-n.a)}};
function actUI(){wkUI();$("a-w").hidden=!(ON&&me&&me.v<1&&truck&&truck.kind!=="car");const c=now_(),{d,l}=actList();$("a-h").textContent=Acts.x("title");$("a-now").hidden=!c;if(c)$("a-now").innerHTML=Acts.svg(c.k)+`<div><b>${esc(Acts.x(c.k))}</b><span>${hm(c.a)} · ${actDur(c)}</span></div><em>${esc(Acts.x("end"))}</em>`;
  $("a-g").innerHTML=Acts.KEY.map(k=>`<button data-k="${k}" aria-pressed="${!!c&&c.k===k}">${Acts.svg(k)}<b>${esc(Acts.x(k))}</b></button>`).join("");
  $("a-d").textContent=actDay?d.toLocaleDateString(I.code,{weekday:"short",day:"numeric",month:"numeric"}):Acts.x("today");$("a-n").disabled=!actDay;$("a-s").hidden=!l.length;$("a-s").textContent=Acts.x("send");$("a-t").textContent=Acts.x("note");
  $("a-l").innerHTML=l.length?l.map(a=>`<li${a.q?` data-t="${a.a}" role="button"`:""}>${Acts.svg(a.k)}<div><b>${esc(a.q?a.q.n:Acts.x(a.k))}</b><span>${hm(a.a)}${a.q?a.b?" – "+hm(a.b):"":" – "+(a.b?hm(a.b):"…")}${a.q?a.q.s?" · "+esc(a.q.s):"":a.n?" · "+esc(a.n):""}</span></div><em>${a.q&&!a.b?"":actDur(a)}</em><button data-x="${a.a}" data-q="${a.q?1:""}" aria-label="${esc(t("del"))}">×</button></li>`).join(""):`<li class="e">${esc(Acts.x("none"))}</li>`}
$("a-g").onclick=e=>{const b=e.target.closest("button");if(b)actGo(b.dataset.k)};$("a-now").onclick=()=>actEnd();
$("a-p").onclick=()=>{actDay++;actUI()};$("a-n").onclick=()=>{actDay=Math.max(0,actDay-1);actUI()};
$("a-l").onclick=e=>{const b=e.target.closest("[data-x]");if(!b){const r=e.target.closest("[data-t]"),q=r&&trips.find(x=>x.a===+r.dataset.t);if(q)choose(toDest(q));return}if(b.dataset.q){const j=trips.findIndex(x=>x.a===+b.dataset.x);if(j<0)return;const[q]=trips.splice(j,1);tripSave();actUI();toast(q.n+" ✕",()=>{trips.push(q);trips.sort((m,n)=>m.a-n.a);tripSave();actUI()});return}const i=acts.findIndex(a=>a.a===+b.dataset.x);if(i<0)return;const[q]=acts.splice(i,1);actSave();actUI();pill();toast(Acts.x(q.k)+" ✕",()=>{acts.push(q);acts.sort((m,n)=>m.a-n.a);actSave();actUI();pill()})};
$("a-s").onclick=()=>{const{d,l}=actList();if(A&&A.send)A.send("any","",d.toLocaleDateString(I.code)+"\n"+l.map(a=>hm(a.a)+(a.q&&!a.b?"":"–"+(a.b?hm(a.b):"…"))+" "+Acts.x(a.k)+(a.q&&!a.b?"":" ("+actDur(a)+")")+(a.n?", "+a.n:"")).join("\n"))};
setTimeout(awake,1500);
setInterval(()=>{const a=now_();if(!a)return;actRest(a);pill();if(cur==="act"&&!document.hidden)actUI()},10000);
function pill(){if(actPill())return;const b=$("shift"),on=truck&&truck.kind!=="car"&&mode!=="plan";b.hidden=!on;if(!on)return;const D=dr||{d:0},l=MAX-D.d;b.style.setProperty("--p",Math.min(100,D.d/MAX*100)+"%");b.className=l<=0?"no":l<1800?"mid":"";b.innerHTML=l<=0?`<b>${t("brknow")}</b>`:`<b>${t("drv",{t:I.dur(D.d)})}</b><span>${t("brk",{t:I.dur(l)})}</span>`}
$("shift").onclick=()=>now_()?tab("act"):toast(t("tacho"));
function actPill(){const a=now_(),b=$("shift");if(!a||mode==="plan"||!truck)return false;const s=(Date.now()-a.a)/1000,need=a.k==="break"?(a.h?1800:2700):0,l=need-s;b.hidden=false;b.className="act";b.style.setProperty("--p",need?Math.min(100,s/need*100)+"%":"100%");b.innerHTML=Acts.svg(a.k)+`<b>${esc(Acts.x(a.k))} ${I.dur(s)}</b>`+(need?`<span>${l>0?esc(Acts.x("left",{t:I.dur(Math.ceil(l/60)*60)})):"✓"}</span>`:"");return true}

/* κοινός server: αναφορές όλων και οδηγοί γύρω μου */
let dev=S.get("dev","");if(!dev){dev=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,"0")).join("");S.set("dev",dev)}
if(ON&&A&&A.key)A.key(TW.url,TW.key);
const rpc=(f,o)=>http(TW.url+"/rest/v1/rpc/"+f,JSON.stringify({dev,...o}));
let syncing=false,full=0,moved=0,sig="",others={};
async function send(r){if(!ON||!r.pend||r.busy)return;r.busy=true;try{const j=await rpc("tw_report",{type:r.type,lat:r.p[1],lng:r.p[0],h:r.h??null});if(!reps.includes(r)){if(!j.same)rpc("tw_delete",{id:j.id}).catch(()=>{});return}warned[j.id]=1;r.id=j.id;r.pend=false;r.mine=!j.same}catch(e){if(e.code&&e.code<500)r.pend=false}r.busy=false;keep()}
const keep=()=>S.set("reps",reps.map(({busy,...x})=>x));
async function sync(){
  if(!ON||!me||syncing||document.hidden)return;syncing=true;if(me.v>1.5)moved=Date.now();
  const all=Date.now()-full>55000,share=!!(truck&&truck.share)&&!sim&&Date.now()-moved<180000,at=me.p;
  try{for(const r of reps.filter(r=>r.pend))await send(r);
    const j=await rpc("tw_sync",{lat:+at[1].toFixed(4),lng:+at[0].toFixed(4),dir:Math.round(me.dir||0),kind:truck?truck.kind:"car",share,complete:all});
    if(all&&j.reports){full=Date.now();reps=[...reps.filter(r=>r.pend||!r.srv&&!r.mine&&!j.reports.some(x=>x.id===r.id)&&Date.now()-r.t<6e4),...j.reports.map(x=>({...x,srv:true}))];keep();const g=reps.map(r=>r.id+r.ok+r.gone).join();if(g!==sig){sig=g;drawPins();detour()}}
    drawOthers(share?j.drivers||[]:[])}catch{}
  syncing=false;
}
// Νέο εμπόδιο πάνω στη διαδρομή που δεν χωράω: βρίσκει άλλον δρόμο, μία φορά για το καθένα
const seenB={};
function detour(){if(mode!=="nav"||!route)return;const b=reps.find(r=>r.srv&&!seenB[r.id]&&(blocks(r)&&(q=>q.off<40&&q.along-along>300)(N.snap(route,r.p))||(m=>m&&m.at-along>300)(turnHit(r,route))));if(b){turnTry=0;seenB[b.id]=1;say(t("warn")+". "+t(b.type)+".");toast(t("warn")+": "+t(b.type)+". "+t("calc"));calc(dest,true)}}
const DC={truck:"#0b4ea2",rigid:"#187a3d",bus:"#7440a8",car:"#54616e"};
function drawOthers(l){if(!map)return;const now=Date.now(),on={};for(const o of l){on[o.i]=1;let x=others[o.i];if(!x){x=others[o.i]={m:mk("drv",`<svg viewBox="0 0 46 46"><path d="M23 2 30 12H16z" fill="${DC[o.k]||DC.car}"/><rect x="13" y="11" width="20" height="31" rx="5" fill="${DC[o.k]||DC.car}" stroke="#fff" stroke-width="3"/><path d="M17 19h12" stroke="#fff" stroke-width="3"/></svg>`,o.p,{rotationAlignment:"map"}),a:o.p,b:o.p,t:now}}else{const c=x.m.getLngLat();x.a=N.dist([c.lng,c.lat],o.p)>1500?o.p:[c.lng,c.lat];x.b=o.p;x.t=now}x.m.setRotation(o.d||0)}
  for(const k in others)if(!on[k]){others[k].m.remove();delete others[k]}}
if(ON){setInterval(sync,15000);setInterval(()=>{const n=Date.now();for(const k in others){const x=others[k],f=Math.min(1,(n-x.t)/15000);x.m.setLngLat([x.a[0]+f*(x.b[0]-x.a[0]),x.a[1]+f*(x.b[1]-x.a[1])])}},250)}

/* κάρτα πάνω στην οθόνη: βαθμοί, χώρα, ερωτήσεις */
let mcT=0;function mcard(h,ms){clearTimeout(mcT);if(!$("askr").hidden)askEnd();$("mc").innerHTML=h;$("mc").hidden=false;if(ms)mcT=setTimeout(()=>$("mc").hidden=true,ms)}
/* βαθμοί για πάρκινγκ */
let rts=[],rtT=0,rtP=null,rtS=0,rtG=0,rtB=0;const RT=["safe","clean","quiet","space"];
async function rateLoad(f){if(!ON||!me||!f&&Date.now()-rtT<6e5&&rtP&&N.dist(rtP,me.p)<6e4)return;rtT=Date.now();rtP=me.p;try{rts=await rpc("tw_rated",{lat:+me.p[1].toFixed(2),lng:+me.p[0].toFixed(2)})||[];if(cur==="park"&&cat==="park")show("park")}catch{rtT=0}}
function rated(p){let n=0,s=0;const g=[0,0,0,0];for(const x of rts)if(Math.abs(x.la-p[1])<.005&&N.dist([x.ln,x.la],p)<300){n+=x.n;s+=x.s;["a","b","c","d"].forEach((k,i)=>g[i]+=x[k])}return n?"★ "+I.num((s/n).toFixed(1))+" ("+n+")"+RT.filter((k,i)=>g[i]*2>=n).map(k=>" · "+More.x(k)).join(""):""}
function rateUI(p,n){rtS=0;rtG=0;rtB=p;const d=()=>mcard(`<h3>${esc(More.x("how"))}</h3>${n?`<p>${esc(n)}</p>`:""}<div class="star5">${[1,2,3,4,5].map(i=>`<button data-s="${i}" class="${i<=rtS?"on":""}" aria-label="${i}">${STAR}</button>`).join("")}</div><div class="chips">${RT.map((k,i)=>`<button data-g="${i}" aria-pressed="${!!(rtG>>i&1)}">${esc(More.x(k))}</button>`).join("")}</div><div class="row"><button data-x="1">${esc(More.x("skip"))}</button><button class="y" data-ok="1"${rtS?"":" disabled"}>${esc(More.x("send"))}</button></div>`,rtS?0:60000);
  $("mc").onclick=async e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.s){rtS=+b.dataset.s;return d()}if(b.dataset.g){rtG^=1<<+b.dataset.g;return d()}$("mc").hidden=true;clearTimeout(mcT);if(!b.dataset.ok)return;try{await rpc("tw_rate",{lat:p[1],lng:p[0],stars:rtS,tags:rtG});toast(More.x("thx")+" ★");rateLoad(1)}catch{toast(t("rerr"))}};d()}
$("k-rt").onclick=()=>{if(!me)return;tab("map");rateUI(me.p,"")};
/* μπήκα σε άλλη χώρα */
let ccN=null,ccK=0;
function landIn(c){if(!c||!truck)return;const was=S.get("cc","");if(c===was){ccN=null;return}if(ccN!==c){ccN=c;ccK=1;return}if(++ccK<3)return;ccN=null;S.set("cc",c);if(was&&!sim)landUI(c)}
function landUI(c){const hv=/truck|rigid/.test(truck.kind)&&truck.weight>3.5,L=hv&&truck.weight>7.5&&(c==="GB"?["50","60","60"]:Rules.LIM[c]),n=I.cname(c),wd=x=>{const d=new Date(x);return d.toLocaleDateString(I.code,{weekday:"short",timeZone:"UTC"})+" "+d.toISOString().slice(11,16)};
  let b="";if(hv){const now=Rules.local(Date.now(),c),w=Rules.windows(c,now,3,truck).filter(x=>x[2]!=="night"&&x[0]<now+2592e5)[0];b=w?More.x("ban",{w:wd(w[0])+" – "+wd(w[1])}):More.x("free")}
  const sys=hv&&More.SYS[c];mcard(`<div class="hd"><h3>${esc(n)}</h3><button class="x" data-x="1" aria-label="×">×</button></div>${L?`<p style="color:var(--mut)">${esc(More.x("lim"))}${c==="GB"?" (mph)":""}</p><div class="l3">${["out","exp","mot"].map((k,i)=>`<div><b>${L[i]}</b>${esc(More.x(k))}</div>`).join("")}</div>`:""}${b?`<p>${esc(b)}.</p>`:""}${sys?`<p>${esc(More.x("sys",{v:sys}))}</p>`:""}`,30000);
  $("mc").onclick=e=>{if(e.target.closest("button"))$("mc").hidden=true};say(n+"."+(b&&b!==More.x("free")?" "+b+".":""));ting()}
/* ώρες οδήγησης και εβδομαδιαία ανάπαυση */
let wk=S.get("wk",{days:{},dd:0,end:0,owe:0}),wkS=0;
const dkeyOf=x=>{const d=new Date(x);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")},monday=x=>{const d=new Date(x);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return+d};
function wkRun(run,rs,n){if(rs>=86400){const h=rs/3600;wk.end=n-run*1000;if(h>=45)wk.owe=0;else wk.owe=Math.min(42,Math.round((wk.owe||0)+45-h))}if(rs>=32400)wk.dd=0;wk.dd=(wk.dd||0)+run;const k=dkeyOf(n);wk.days[k]=(wk.days[k]||0)+run;const K=Object.keys(wk.days);if(K.length>40)delete wk.days[K.sort()[0]];if(n-wkS>15000){wkS=n;S.set("wk",wk);
  if(wk.end&&wk.end+5184e5-n<432e5&&wk.end+5184e5>n&&wk.said!==wk.end){wk.said=wk.end;const m=More.x("rest",{t:wkT(wk.end+5184e5)});say(m);toast(m)}}}
const wkT=x=>new Date(x).toLocaleDateString(I.code,{weekday:"short",day:"numeric",month:"numeric"})+" "+hm(x);
const wkSum=(a,b)=>{let s=0;for(const k in wk.days){const d=+new Date(k+"T12:00");if(d>=a&&d<b)s+=wk.days[k]}return s};
function wkUI(){const on=truck&&truck.kind!=="car";$("w-h").hidden=$("w-k").hidden=!on;if(!on)return;const m=monday(Date.now()),p=monday(m-864e5),bar=(l,s,h)=>`<div class="bar${s>h*3600?" no":s>h*3240?" hi":""}"><i style="width:${Math.min(100,s/h/36)}%"></i><span>${esc(l)}</span><b>${I.dur(s)} / ${h}</b></div>`,W=wkSum(m,m+7*864e5);
  if(document.activeElement===$("w-in"))return;$("w-h").textContent=More.x("hours");const nx=wk.end?wk.end+5184e5:0,z=wk.end?new Date(wk.end-new Date(wk.end).getTimezoneOffset()*6e4).toISOString().slice(0,16):"";
  $("w-k").innerHTML=bar(More.x("today"),wk.dd||0,9)+bar(More.x("week"),W,56)+bar(More.x("two"),W+wkSum(p,m),90)+(nx?`<p style="color:${nx-Date.now()<864e5?"#ff8d80":"var(--ink)"};font-size:18px;font-weight:700">${esc(More.x("rest",{t:wkT(nx)}))}</p>`:"")+(wk.owe>0?`<p>${esc(More.x("owe",{h:wk.owe}))}.</p>`:"")+`<label>${esc(More.x("last"))}<input type="datetime-local" id="w-in" value="${z}"></label><p style="font-size:14px">${esc(More.x("tacho"))}</p>`;
  $("w-in").onchange=e=>{const v=+new Date(e.target.value);if(v>0&&v<=Date.now()+6e4&&Date.now()-v<2592e6){wk.end=v;wk.owe=0;S.set("wk",wk);e.target.blur();wkUI()}}}
/* ο δρόμος του τελευταίου χιλιομέτρου, από φορτηγό που μπήκε */
let trk=[],trkK="",trkOk=null,trkAsk=null;const dkey=d=>d?d.p[0].toFixed(4)+","+d.p[1].toFixed(4):"";
function trkFix(p,acc,v){if(siteQ&&mode==="map"&&cur==="map"&&$("mc").hidden&&$("askr").hidden&&!now_()&&v<1.5&&Date.now()-siteQ.t>8000){const q=siteQ;siteQ=null;if(Date.now()-q.t<18e5)siteUI(q.p,q.n,q.m)}if(trkAsk&&mode==="map"&&cur==="map"&&v<1.2&&$("mc").hidden&&$("askr").hidden&&Date.now()-trkAsk.t<9e5){const a=trkAsk;trkAsk=null;trkQ(a)}
  if(mode!=="nav"||!dest||sim||acc>35)return;const k=dkey(dest);if(trkK!==k){trkK=k;trk=[]}if(N.dist(p,dest.p)>1300){trk=[];return}const l=trk[trk.length-1];if(!l||N.dist(l,p)>=15){trk.push(p);if(trk.length>350)trk.shift()}}
function trkEnd(){if(!ON||sim||!dest||!truck||truck.kind==="car"||trk.length<10||N.dist(trk[0],trk[trk.length-1])<150||N.dist(trk[trk.length-1],dest.p)>200)return;trkAsk={l:trk.slice(),p:dest.p,n:dest.n,t:Date.now()};trk=[]}
function trkQ(a){mcard(`<h3>${esc(More.x("ask"))}</h3><p>${esc(a.n)}</p><div class="row"><button data-x="1">${esc(More.x("no"))}</button><button class="y" data-ok="1">${esc(More.x("yes"))}</button></div>`,45000);$("mc").onclick=async e=>{const b=e.target.closest("button");if(!b)return;$("mc").hidden=true;if(b.dataset.ok)try{await rpc("tw_track",{lat:+a.p[1].toFixed(5),lng:+a.p[0].toFixed(5),line:N.encode(a.l),kind:truck.kind,h:truck.height,wi:truck.width,l:truck.length});toast(More.x("thx"))}catch{toast(t("rerr"))}}}
const trkDraw=()=>{if(ready&&map.getSource("trk"))map.getSource("trk").setData(line(trkOk?trkOk.l:[]))};
const trkNote=add=>add(2,More.x("trk",{v:I.num((+trkOk.q.l).toFixed(1))+" "+t("m")+" × "+I.num((+trkOk.q.h).toFixed(1))+" "+t("m")}));
async function trkLoad(d){const k=dkey(d);if(!ON||!truck||truck.kind==="car"||trkOk&&trkOk.k===k)return;trkOk=null;trkDraw();try{const L=await rpc("tw_tracks",{lat:+d.p[1].toFixed(5),lng:+d.p[0].toFixed(5)});if(dkey(dest)!==k||!Array.isArray(L))return;
    const G=L.map(q=>{let l=[];try{l=N.decode(q.line)}catch{}return{q,l}}).filter(x=>x.l.length>=8&&x.l.every(p=>N.dist(p,d.p)<2500)&&N.dist(x.l[x.l.length-1],d.p)<260),fit=G.find(x=>x.q.h>=truck.height-.05&&x.q.l>=truck.length-.6),g=fit||G[0];if(!g)return;trkOk={k,...g,fit:!!fit};trkDraw();
    if(mode==="plan"&&route){const r=route;trkNote((o,x)=>{if(route===r){notes.push({o,x,hit:false});drawNotes()}});
      // Αν η διαδρομή έρχεται από άλλη μεριά, περνάει από εκεί που μπήκε το ίδιο ή μεγαλύτερο φορτηγό
      let m=0,i=g.l.length-1;while(i>0&&m<350)m+=N.dist(g.l[i],g.l[--i]);const P=g.l[i];if(fit&&!d.thru&&m>200&&N.snap(r,P).off>60){d.thru=P;calc(d)}}}catch{}}
/* αποθήκη: τι γράφουν οι οδηγοί που πήγαν */
let siteQ=null,siteI=null;
function siteUI(p,n,m){let w=m?[30,60,120,180,300].reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a):null;const v={wc:null,sleep:null,appt:null},d=()=>mcard(`<h3>${esc(More.x("site"))}</h3>${n?`<p>${esc(n)}</p>`:""}<p>${esc(More.x("wait"))}</p><div class="chips">${[[30,"≤ 30 "+t("min")],[60,"1 "+t("h")],[120,"2 "+t("h")],[180,"3 "+t("h")],[300,"5+ "+t("h")]].map(([k,x])=>`<button data-w="${k}" aria-pressed="${w===k}">${x}</button>`).join("")}</div>${["wc","sleep","appt"].map(k=>`<div class="yn"><span>${esc(More.x(k))}</span><button data-k="${k}" data-v="1" aria-pressed="${v[k]===true}">${esc(More.x("yes"))}</button><button data-k="${k}" data-v="0" aria-pressed="${v[k]===false}">${esc(More.x("no"))}</button></div>`).join("")}<div class="row"><button data-x="1">${esc(More.x("skip"))}</button><button class="y" data-ok="1"${w==null&&Object.values(v).every(x=>x===null)?" disabled":""}>${esc(More.x("send"))}</button></div>`);
  $("mc").onclick=async e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.w){w=w===+b.dataset.w?null:+b.dataset.w;return d()}if(b.dataset.k){const x=b.dataset.v==="1";v[b.dataset.k]=v[b.dataset.k]===x?null:x;return d()}$("mc").hidden=true;if(!b.dataset.ok)return;try{await rpc("tw_site",{lat:p[1],lng:p[0],wait:w,...v});toast(More.x("thx"))}catch{toast(t("rerr"))}};d()}
$("a-w").onclick=()=>{if(!me)return;tab("map");siteUI(me.p,"",0)};
async function siteLoad(d){const k=dkey(d);if(!ON||!truck||truck.kind==="car"||siteI&&siteI.k===k)return;siteI=null;try{const q=await rpc("tw_sites",{lat:+d.p[1].toFixed(5),lng:+d.p[0].toFixed(5)});if(!q||!q.n||dkey(dest)!==k)return;const yn=(l,a,b)=>a+b?More.x(l)+": "+More.x(a>=b?"yes":"no"):"";
    siteI={k,x:More.x("siten")+" ("+q.n+"): "+[q.wait!=null?More.x("wait")+" ≈ "+I.dur(q.wait*60):"",yn("wc",q.wc,q.nowc),yn("sleep",q.sl,q.nosl),yn("appt",q.ap,q.noap)].filter(Boolean).join(" · ")};if(mode==="plan"&&route&&!notes.some(n=>n.x===siteI.x)){notes.push({o:2,x:siteI.x,hit:false});drawNotes()}}catch{}}
/* QR: δίνω το Odigon σε άλλον */
$("tab-s").onclick=()=>me?sendUI():qrUI();$("h-qr").onclick=()=>qrUI();$("qr-x").onclick=()=>{$("qr").hidden=true};
function qrUI(){$("qr-c").innerHTML=`<svg viewBox="-3 -3 ${QRC.n+6} ${QRC.n+6}" shape-rendering="crispEdges"><path fill="#10161d" d="${QRC.d}"/></svg>`;$("qr-h").textContent=More.x("qrh");$("qr-s").textContent=More.x("link");$("qr").hidden=false}
$("qr-s").onclick=()=>{if(A&&A.send)A.send("any","","Odigon – Truck GPS. "+QRC.u)};
/* τα χαρτιά μου: μόνο ημερομηνίες, μόνο στο κινητό */
const DOCI='<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.4-1.600 1.500-2.400 3-2.400s2.600.8 3 2.400M14.500 10h4M14.500 14h4"/></svg>',CAMI='<svg viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/></svg>',DK=["lic","c95","tach","adrc","idc"];
let docs=S.get("docs",{}),docK="";const docDays=k=>docs[k]?Math.round((new Date(docs[k]+"T12:00")-new Date().setHours(12,0,0,0))/864e5):null,docF=x=>new Date(x+"T12:00").toLocaleDateString(I.code,{day:"numeric",month:"numeric",year:"numeric"}),docMark=()=>{const m=Math.min(...DK.map(k=>docDays(k)??9999));$("o-doc").style.borderLeft=m<=60?"7px solid "+(m<=14?"#ff5a4d":"var(--yel)"):""};
function docUI(m){$("d-h").textContent=More.x("docs");$("d-p").textContent=More.x("docp");$("d-l").innerHTML=DK.map(k=>{const n=docDays(k);return`<div class="doc${n==null?"":n<=14?" w2":n<=60?" w1":""}"><b>${esc(More.x(k))}</b><div><input type="date" data-k="${k}" value="${docs[k]||""}" aria-label="${esc(More.x("until"))}"><button data-c="${k}" aria-label="${esc(More.x(k))}">${CAMI}</button></div><span>${esc(m&&m.k===k?m.x:n==null?More.x("until"):More.x(n<0?"dexpd":"dexp",{x:"",d:docF(docs[k])}).replace(/^:?\s*:?\s*/,""))}</span></div>`}).join("");$("s-doc").hidden=false;docMark()}
$("o-doc").onclick=()=>docUI();$("d-x").onclick=()=>{$("s-doc").hidden=true};
const docSet=(k,v)=>{if(v)docs[k]=v;else delete docs[k];S.set("docs",docs);S.set("docw",{})};
$("d-l").onchange=e=>{const k=e.target.dataset.k;if(k){docSet(k,e.target.value);docUI()}};$("d-l").onclick=e=>{const b=e.target.closest("[data-c]");if(b&&!docBusy){docK=b.dataset.c;$("d-f").value="";$("d-f").click()}};
let docBusy=false,ocrW=null;
// Η αναγνώριση τρέχει μέσα στο κινητό. Η μηχανή κατεβαίνει μόνο την πρώτη φορά.
async function ocrGo(cv){if(!window.Tesseract)await new Promise((ok,bad)=>{const e=document.createElement("script");e.src="lib/ocr.js";e.onload=ok;e.onerror=bad;document.head.append(e)});
  if(!ocrW){const src=await(await fetch("lib/ocr-worker.js")).text(),u=URL.createObjectURL(new Blob([src],{type:"text/javascript"}));ocrW=await Tesseract.createWorker("eng",1,{workerPath:u,workerBlobURL:false,corePath:"https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1",langPath:"https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int"});await ocrW.setParameters({tessedit_pageseg_mode:"11"})}
  const x=(await ocrW.recognize(cv)).data.text;window.ocrText=x;return x}
// Ημερομηνία λήξης: στο δίπλωμα και στην κάρτα είναι το 4b, στον κωδικό 95 γράφει δίπλα. Αλλιώς η πιο μακρινή.
function docDate(x,k){const D=[],now=new Date().getFullYear(),re=/(\d{1,2})\s?[.,\/ -]\s?(\d{1,2})\s?[.,\/ -]\s?(20\d\d|\d\d)(?!\d)/g;x=x.replace(/[Oo](?=[\d.])/g,"0").replace(/([\d.])[Oo]/g,(a,b)=>b+"0").replace(/(\d)[lI|](?=[\d.])/g,(a,b)=>b+"1");let m;while(m=re.exec(x)){const d=+m[1],o=+m[2],y=m[3].length===2?2000+ +m[3]:+m[3];if(d<1||d>31||o<1||o>12||y<now-3||y>now+16)continue;const b=x.slice(Math.max(0,m.index-9),m.index);D.push({v:`${y}-${String(o).padStart(2,"0")}-${String(d).padStart(2,"0")}`,q:k==="c95"?/(^|[^\d.,-])95\s*[^\d\s]?\s*$/.test(b)?2:0:/4\s?[bB6]/.test(b)?2:0})}return D.sort((a,b)=>b.q-a.q||(a.v<b.v?1:-1))[0]?.v||null}
$("d-f").onchange=async e=>{const f=e.target.files[0],k=docK;if(!f||!k)return;docBusy=true;docUI({k,x:More.x("reading")});let v=null;
  try{const im=await new Promise((ok,bad)=>{const i=new Image,u=URL.createObjectURL(f);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=bad;i.src=u}),s=Math.min(2.200,1900/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*s;c.height=im.height*s;const g=c.getContext("2d");g.filter="grayscale(1) contrast(1.25)";g.drawImage(im,0,0,c.width,c.height);v=docDate(await Promise.race([ocrGo(c),new Promise((o,b)=>setTimeout(b,120000))]),k);c.width=c.height=0}catch{}
  docBusy=false;e.target.value="";if(A&&A.photoDone)A.photoDone();if(v)docSet(k,v);docUI({k,x:v?More.x("found",{d:docF(v)}):More.x("noread")})};
// Ειδοποίηση 60, 30, 14 και 3 μέρες πριν, μία φορά η καθεμιά
function docWarn(){const w=S.get("docw",{});for(const k of DK){const n=docDays(k);if(n==null)continue;const g=n<0?-1:[3,14,30,60].find(x=>n<=x);if(g===undefined||w[k]===g)continue;if(!$("mc").hidden||busyNav()||!$("first").hidden)return;w[k]=g;S.set("docw",w);const m=More.x(n<0?"dexpd":"dexp",{x:More.x(k),d:docF(docs[k])});mcard(`<h3>${esc(m)}</h3><div class="row"><button class="y" data-x="1">OK</button></div>`);$("mc").onclick=e=>{if(e.target.closest("button"))$("mc").hidden=true};return}}
setTimeout(docWarn,6000);setInterval(docWarn,18e5);
/* μέτρημα χρηστών και νέα έκδοση */
let updSeen=0;
function updAsk(v){const l=S.get("upd",{});if(updSeen||mode!=="map"||cur!=="map"||me&&me.v>2||!$("first").hidden||!$("s-lang").hidden||l.v===v&&Date.now()-l.t<432e5)return;updSeen=1;S.set("upd",{v,t:Date.now()});$("upd-q").textContent=Acts.x("upd",{v});$("upd-h").textContent=Acts.x("updh");$("upd-y").textContent=Acts.x("updy");$("upd-n").textContent=Acts.x("updn");$("upd").hidden=false}
$("upd-n").onclick=()=>{$("upd").hidden=true};const updGo=()=>{if(!(A&&A.update)){$("upd").hidden=true;location.href=GET;return}$("upd-y").disabled=true;updAt(0);A.update(GET)};
window.updAt=p=>{$("upd-y").textContent=Acts.x("dl",{v:p});$("newv").textContent=Acts.x("dl",{v:p})};
window.updFail=no=>{$("upd-y").disabled=false;$("upd").hidden=true;hello();if(!no)location.href=GET};
$("upd-y").onclick=updGo;
async function hello(){if(!ON||document.hidden)return;try{const j=await rpc("tw_hello",{ver:VER,lang:I.cur,kind:truck?truck.kind:null}),n=!TW.own&&!window.WEB&&j.latest>VER;$("newv").hidden=!n;if(n)updAsk(j.latest);if(n)$("newv").textContent="⤓ "+t("newv")+" (Odigon "+j.latest+")"}catch{}if(TW.own)stats()}
if(ON){setTimeout(hello,2500);setInterval(hello,300000);document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-(hello.t||0)>60000){hello.t=Date.now();hello()}});$("newv").onclick=updGo}
let st=null;
async function stats(){try{st=await rpc("tw_stats",{k:TW.own})}catch{return}$("own").hidden=false;$("own").innerHTML=`<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 5a3.200 3.200 0 0 1 0 6.200M18 14c2.200.8 3.500 3 3.500 6"/></svg><b>${+st.total}</b><i></i><span class="on">●</span><b class="on">${+st.now}</b>`;$("own").setAttribute("aria-label",st.total+" το έχουν, "+st.now+" online");if(cur==="own")ownUI()}
function ownUI(){if(!st)return;$("w-n").innerHTML=[["total","το έχουν βάλει"],["now","ανοιχτό τώρα"],["today","σήμερα"],["fresh","καινούριοι σήμερα"],["downloads","λήψεις από τον σύνδεσμο"],["reports","αναφορές στον χάρτη"]].map(([k,n])=>`<div><b>${+st[k]||0}</b><span>${n}</span></div>`).join("");
  const KG={truck:"Νταλίκα",rigid:"Φορτηγό",bus:"Λεωφορείο",car:"Βαν ή αυτοκίνητο"};$("w-on").innerHTML=(st.on||[]).map(o=>`<li><i></i>${KG[o.k]||"Χωρίς όχημα ακόμα"} · ${esc(I.L[o.l]?I.L[o.l][0]:o.l||"?")}<b>${+o.n}</b></li>`).join("")||"<li>Κανείς αυτή τη στιγμή</li>";
  $("w-t").textContent=Object.entries(st.langs||{}).map(([l,n])=>(I.L[l]?I.L[l][0]:l)+" "+n).join(" · ");const up=!(st.live>=VER);$("w-p").hidden=!up;$("w-p").textContent="Ανέβασε το Odigon "+VER+" για όλους";$("w-l").textContent=GET;if(!up&&!$("w-m").dataset.k)$("w-m").textContent="✓ Ο σύνδεσμος δίνει το Odigon "+st.live+"."}
if(TW.own)setInterval(()=>{if(!document.hidden)stats()},45000);
if(TW.own){$("own").onclick=()=>{tab("own");ownUI();stats()};$("w-p").onclick=()=>{$("w-p").disabled=true;$("w-m").textContent="Ανεβαίνει…";if(A&&A.publish)A.publish(TW.url+"/functions/v1/put")};
  window.published=c=>{$("w-p").disabled=false;$("w-m").textContent=c===200?"✓ Ανέβηκε. Ο σύνδεσμος δουλεύει.":"Δεν ανέβηκε ("+c+"). Δοκίμασε ξανά.";stats()};
  $("w-c").onclick=()=>{if(A&&A.send)A.send("any","","Odigon – Truck GPS. "+GET)}}

/* γλώσσα */
function words(){$("tab-a").textContent=Acts.x("tab");$("tab-sn").textContent=More.x("share");$("o-doc").innerHTML=DOCI+`<b>${esc(More.x("docs"))}</b>`;docMark();$("a-w").textContent=More.x("siteb");$("h-qr").querySelector("b").textContent=More.x("qr");$("o-fl").textContent=Talk.x("fuelon");$("o-pl").textContent=Talk.x("parkon");$("o-ll").textContent=Talk.x("lit");$("ask-y").textContent=Talk.x("yes");$("ask-n").textContent=Talk.x("no");$("k-tk").textContent=Talk.x("title");document.documentElement.lang=I.cur;document.querySelectorAll("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));document.querySelectorAll("[data-a]").forEach(e=>e.setAttribute("aria-label",t(e.dataset.a)));$("q").placeholder=t("ph");$("q").setAttribute("aria-label",t("ask"));$("o-v").textContent="Odigon "+VER+(TW.own?" · Γιώργος":"");$("o-p").textContent=t("priv",{s:"OpenFreeMap, Photon, PDOK (Kadaster, CC BY 4.0), MyMemory, Valhalla (FOSSGIS), Overpass (private.coffee, dresel.systems), Open-Meteo, E-Control, data.economie.gouv.fr, Freie und Hansestadt Hamburg (dl-de/by-2-0), postcodes.io (OS, Royal Mail, National Statistics data © Crown copyright)"+(ON?", Supabase":"")})+" © OpenStreetMap, © OpenMapTiles.";grid();MU();rose();$("compass").setAttribute("aria-label",t("nesw"));$("compass").classList.toggle("lock",!head);$("r-o").textContent=t(ON?"all":"only");$("o-sb").hidden=!ON;pill();if(A&&A.lang)A.lang(I.code)}
function langs(){$("l-g").innerHTML=Object.entries(I.L).map(([k,l])=>`<button data-l="${k}" lang="${k}" aria-pressed="${k===S.get("lang","")}">${l[0]}</button>`).join("");$("l-x").hidden=!truck;$("s-lang").hidden=false}
$("l-g").onclick=e=>{const b=e.target.closest("button");if(!b)return;I.set(b.dataset.l);S.set("lang",b.dataset.l);words();$("s-lang").hidden=true;setup();if(mode==="nav")calc(dest,true);else if(mode==="plan")calc(dest)};
$("l-x").onclick=()=>$("s-lang").hidden=true;$("o-l").onclick=langs;

/* στοιχεία νταλίκας */
const L={height:[1.4,4.8],weight:[1,60],length:[3,26],width:[1.5,3.5]};
const VEH={truck:'<svg viewBox="0 0 120 50"><path d="M4 6h74v31H4zM82 12h17l12 13v12H82z"/><circle cx="16" cy="40" r="6"/><circle cx="31" cy="40" r="6"/><circle cx="66" cy="40" r="6"/><circle cx="98" cy="40" r="6"/></svg>',rigid:'<svg viewBox="0 0 120 50"><path d="M18 8h52v29H18zM74 14h15l11 12v11H74z"/><circle cx="33" cy="40" r="6"/><circle cx="86" cy="40" r="6"/></svg>',bus:'<svg viewBox="0 0 120 50"><path fill-rule="evenodd" d="M12 8h92q6 0 6 8v21H8V12q0-4 4-4zm4 7v10h14V15zm19 0v10h14V15zm19 0v10h14V15zm19 0v10h14V15zm19 0v10h13V17q0-2-3-2z"/><circle cx="30" cy="40" r="6"/><circle cx="88" cy="40" r="6"/></svg>',car:'<svg viewBox="0 0 120 50"><path fill-rule="evenodd" d="M20 12h50q8 0 14 8l6 6 10 2v10H20zm42 5v9h20q-6-9-12-9z"/><circle cx="37" cy="40" r="6"/><circle cx="85" cy="40" r="6"/></svg>'};
let kd="truck";const kinds=()=>{$("o-k").innerHTML=Object.entries(KIND).map(([k,x])=>`<button type="button" data-k="${k}" aria-pressed="${k===kd}">${VEH[k]}<b>${t(k)}</b></button>`).join("");$("o-ab").hidden=!/truck|rigid/.test(kd);codes()};let cd="E";const codes=()=>{$("o-cb").hidden=$("o-ab").hidden||!$("o-adr").checked;$("o-c").innerHTML=["B","C","D","E"].map(c=>`<button type="button" data-c="${c}" aria-pressed="${c===cd}">${c}</button>`).join("")};$("o-adr").onchange=()=>codes();$("o-c").onclick=e=>{const b=e.target.closest("button");if(b){cd=b.dataset.c;codes()}};$("o-k").onclick=e=>{const b=e.target.closest("button");if(!b)return;kd=b.dataset.k;for(const k in L)$("o-"+k).value=String(KIND[kd][k]).replace(".",",");kinds()};
const ftUI=()=>{const h=num($("o-height").value);$("o-ft").textContent=h>1&&h<6?"= "+UK.feet(h):""};$("o-height").addEventListener("input",ftUI);
let kx=0,ke=6;const exUI=()=>{const on=kd!=="car";$("o-ex").hidden=!on;$("o-xl").textContent=More.x("axles");$("o-el").textContent=More.x("euro");$("o-ax").innerHTML=[2,3,4,5,6].map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===(kx||More.ax({kind:kd,weight:num($("o-weight").value)||40}))}">${n}</button>`).join("");$("o-eu").innerHTML=[3,4,5,6].map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===ke}">Euro ${n}</button>`).join("")};
$("o-ax").onclick=e=>{const b=e.target.closest("button");if(b){kx=+b.dataset.n;exUI()}};$("o-eu").onclick=e=>{const b=e.target.closest("button");if(b){ke=+b.dataset.n;exUI()}};$("o-weight").addEventListener("input",()=>exUI());
function setup(){const v=truck||DEF;kd=v.kind;cd=v.code||"E";$("o-adr").checked=!!v.adr;kinds();for(const k in L)$("o-"+k).value=String(v[k]).replace(".",",");$("o-adr").checked=v.adr;$("o-toll").checked=!!v.toll;$("o-share").checked=!!v.share;$("o-fuel").checked=wayOn("fuel");$("o-pk").checked=wayOn("park");$("o-lit").checked=S.get("lit",true);ftUI();kx=v.ax||0;ke=v.eu||6;exUI();$("o-x").hidden=!truck;$("o-go").textContent=t(truck?"save":"go");$("o-t").textContent=t("drive");$("o-m").textContent="";$("first").hidden=false}
$("o-x").onclick=()=>$("first").hidden=true;
$("o-go").onclick=()=>{const n={kind:kd,code:cd,adr:!/bus|car/.test(kd)&&$("o-adr").checked,toll:$("o-toll").checked,share:$("o-share").checked,...(kd==="car"?{}:{eu:ke,...(kx?{ax:kx}:{})})};S.set("fuel",$("o-fuel").checked);S.set("parkon",$("o-pk").checked);S.set("lit",$("o-lit").checked);awake();for(const k in L){n[k]=num($("o-"+k).value);if(!(n[k]>=L[k][0]&&n[k]<=L[k][1])){$("o-m").textContent=t("check",{x:t(k)+" "+I.num(L[k][0])+"–"+I.num(L[k][1])});$("o-m").scrollIntoView({block:"center"});return}}
  const was=truck;truck=n;S.set("truck",n);setTimeout(sync,200);for(const k in pc)delete pc[k];drawBans();onBans();cells();$("first").hidden=true;pill();if(A&&A.askGps)A.askGps();if(was&&dest){if(mode==="plan")calc(dest);else if(mode==="nav")calc(dest,true)}};
$("truck").onclick=setup;
I.set(S.get("lang","")||(navigator.language||"en").slice(0,2));words();tab("map");ui();if(!S.get("lang",""))langs();else if(!truck)setup();else if(A&&A.askGps)A.askGps();
window.__t={get alts(){return alts},get map(){return map},get s(){return{mode,along,route,me,reps,cur,ready,bans,onB,via,dest,near,dr,lims,lights,tl,others,follow,trips,fuels,askR,bearing:map&&map.getBearing()}},sync,set dr(x){dr=x;pill()}};
}
