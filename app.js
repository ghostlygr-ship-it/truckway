"use strict";
{
const $=i=>document.getElementById(i),A=window.Android,N=window.Nav,Q=window.Poi,I=window.I,t=I.t;
const TW=window.TW||{},ON=!!TW.url,VER=37,GET=TW.play?"https://play.google.com/store/apps/details?id=gr.truckway.odigon":TW.url+"/functions/v1/get",CAR=!!window.CAR;
const S={get(k,d){try{const v=localStorage.getItem("tw:"+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){if(window.CAR)return;try{localStorage.setItem("tw:"+k,JSON.stringify(v))}catch{}}};
// Ποιότητα χάρτη: 0 κανονική ως 3 πολύ λιτή. Τα πιο αδύναμα κινητά ξεκινούν κατευθείαν ελαφριά
const weak=()=>{const m=navigator.deviceMemory||8,c=navigator.hardwareConcurrency||8;return m<=2||c<=4?2:m<=4?1:0};
let QL=Math.min(3,S.get("ql2",null)??weak());const mapPx=()=>Math.min(window.devicePixelRatio||1,[1.75,1.35,1,.8][QL]),lite=()=>{window.QLV=QL;document.body.classList.toggle("lite",QL>1)};lite();
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const num=s=>parseFloat(String(s).replace(",","."));
let truck=S.get("truck",null);const KIND={truck:{height:4,weight:40,length:16.5,width:2.55,top:80,cost:"truck"},rigid:{height:3.8,weight:18,length:10,width:2.55,top:80,cost:"truck"},bus:{height:3.7,weight:18,length:13,width:2.55,top:100,cost:"bus"},car:{height:2.6,weight:3.5,length:6,width:2.1,top:130,cost:"auto"}};const DEF={kind:"truck",...KIND.truck,adr:false,code:"E",toll:false};
let via=null,more=[],bans=[],me=null,route=null,dest=null,mode="map",follow=true,muted=S.get("muted",false),along=0,said={},offN=0,lastRe=0,routing=0,sim=0,warned={};
const IC={noover:'<circle cx="12" cy="12" r="9.500"/><path d="M4.500 10h5v4h-5zM9.500 11.500h2V14h-2M14 14v-2.500l1-2h3l1 2V14z"/>',maperr:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/><path d="M12 8v4.500M12 15.500v.1" stroke-width="2.600"/>',notruck:'<circle cx="12" cy="12" r="9.500"/><path d="M5 10h8v5H5zM13 11.500h3l2 2V15h-5"/><path d="m5.500 5.500 13 13"/>',wash:'<path d="M3 19V9h11v10M14 13h4l3 3v3M3 19h18"/><path d="M5 3v2.500M9 2v3.500M13 3v2.500"/>',mobcam:'<path d="M3 8h4l2-3h6l2 3h4v9H3z"/><circle cx="12" cy="12" r="3"/><circle cx="7" cy="20" r="1.300"/><circle cx="17" cy="20" r="1.300"/>',hidpol:'<path d="M12 3l7 2.500v5c0 4-2.600 7-7 9-4.400-2-7-5-7-9v-5z"/><path d="M8.500 11.500c2-2.400 5-2.400 7 0-2 2.400-5 2.400-7 0zM5 20 19 4"/>',object:'<path d="m12 4 7 3.500v8L12 19l-7-3.500v-8zM5 7.500l7 3.500 7-3.500M12 11v8"/><path d="M2 22h20"/>',adblue:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/><path d="M9.500 14.500a2.500 2.500 0 0 0 2.500 2.500"/>',fits:'<path d="M2 7h11v9H2zM13 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.800"/><circle cx="16" cy="18" r="1.800"/><path d="m4.500 11 2 2 4-4"/>',noturn:'<path d="M7 21v-8a4 4 0 0 1 4-4h7M14.500 5 18.500 9l-4 4"/><path d="M3 3l18 18"/>',gate:'<path d="M3 21V8l9-5 9 5v13M7 21v-9h10v9M7 15h10M7 18h10"/>',fix:'<path d="M14.5 6.5a4 4 0 0 1 5-5l-2.5 2.5 1 2 2 1L22.5 4.5a4 4 0 0 1-5.5 5L8 18.5a2.100 2.100 0 0 1-3-3z"/>',wait:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',pothole:'<path d="M2 9h5l2 3 2-1 2 5 3-1 2-6h4M5 19h14"/>',badroad:'<path d="M6 21 9 3M18 21 15 3M12 4v2M10.5 10l3 2-3 2 2.5 2M12 19v2"/>',works:'<path d="M9 21l3-14 3 14M7 21h10M10.6 13h2.8M12 7V3"/><path d="M3 21h18"/>',broken:'<path d="M3 16V9h10v7M13 11h4l3 3v2M3 16h17"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/><path d="m16 3-2 3h3l-2 3"/>',bridge:'<path d="M3 20V9h18v11M3 9V6h18v3M9 20v-5a3 3 0 0 1 6 0v5"/>',accident:'<path d="m12 2 2.2 6 6-2-3 5.5 5 3.5-6.3.6.4 6-4.3-4-4.3 4 .4-6-6.3-.6 5-3.5-3-5.5 6 2z"/>',jam:'<path d="M4 17h16v-4l-2-1-1.5-4h-9L6 12l-2 1zM7 17v2M17 17v2M9 5h6"/>',lane:'<path d="M5 21 8 3M19 21 16 3M9 10l6 5M15 10l-6 5"/>',police:'<path d="M12 3c3 2 5 2 8 2 0 8-2 13-8 16C6 18 4 13 4 5c3 0 5 0 8-2zM9 11l2 2 4-4"/>',slippery:'<path d="M7 11h10l-1.5-5h-7zM6 11v4h12v-4M8 18c-3 1 1 2-2 4M16 18c-3 1 1 2-2 4"/>',narrow:'<path d="M8 3v5l-3 4 3 4v5M16 3v5l3 4-3 4v5"/>',closed:'<circle cx="12" cy="12" r="9"/><path d="M7 12h10"/>',park_free:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M10 17V7h3a3 3 0 0 1 0 6h-3"/>',park_full:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8 8 8 8M16 8l-8 8"/>',theft:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',park:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M10 17V7h3a3 3 0 0 1 0 6h-3"/>',shower:'<path d="M5 21V7a4 4 0 0 1 8 0M9 10a4 4 0 0 1 8 0zM10 14v1M13 14v1M16 14v1M10 18v1M13 18v1M16 18v1"/>',wc:'<circle cx="7" cy="4.5" r="1.8"/><circle cx="17" cy="4.5" r="1.8"/><path d="M5 9h4v6H5zM6 15v6M8 15v6M17 8l-3 8h6zM16 16v5M18 16v5M12 3v18"/>',food:'<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-8M17 13c-3 0-3-10 0-10z"/>',fuel:'<path d="M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M3 21h13M8 7h3M14 11h2a2 2 0 0 1 2 2v3a1.5 1.5 0 0 0 3 0V9l-3-3"/>',hotel:'<path d="M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-8v5M6.5 11.5v.1"/>'};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+"</svg>";
const T={};for(const[k,c,x]of[["accident","#c8281f",3],["jam","#b05200",3],["lane","#946200",12],["works","#946200",168],["broken","#a01c50",3],["police","#2457c5",2],["hidpol","#1b3f94",2],["mobcam","#c4160c",168],["object","#b05200",4],["wait","#2457c5",4],["pothole","#6b4a2f",720],["badroad","#6b4a2f"],["slippery","#0c7189",6],["closed","#7440a8",72],["bridge","#c8281f"],["narrow","#7440a8"],["park_free","#187a3d",2],["park_full","#57534e",2],["theft","#3a4149",8760],["gate","#0b6e6e"],["fits","#12883f"],["noturn","#d7261e"],["notruck","#d7261e"],["noover","#d7261e"],["shower","#0c7189"],["noshower","#57534e"]])T[k]=[,c,svg(k),x];
let reps=S.get("reps",[]);
// Όσες αναφορές γράφτηκαν πριν υπάρξει κοινός server, ανεβαίνουν τώρα μία φορά
if(window.TW&&window.TW.url&&!S.get("up1",0)){for(const r of reps)if(!r.srv&&r.mine!==false)r.pend=true,r.mine=true;S.set("reps",reps);S.set("up1",1)}
// Εκεί που ο νόμος απαγορεύει στον οδηγό τέτοιες ειδοποιήσεις, η αστυνομία δεν φαίνεται και δεν ακούγεται
const POL=/^(police|hidpol|mobcam)$/,NOPOL=/^(DE|FR|CH|LI|CY|MK)$/,polOk=p=>!HID&&!NOPOL.test(Rules.country(p)||"");let HID=S.get("nopol",S.get("truck",null)?false:true);let camDE=(x=>!!x&&Date.now()-x<432e5)(S.get("camde",0));const camOk=p=>polOk(p);
const live=r=>T[r.type]&&!(POL.test(r.type)&&!(r.pk??(r.pk=polOk(r.p))))&&!(POL.test(r.type)&&me&&!polHere())&&!(T[r.type][3]&&Date.now()-r.t>T[r.type][3]*36e5);
const blocks=r=>r.type==="notruck"&&/truck|rigid/.test(truck.kind)&&truck.weight>3.5||r.type==="closed"||r.type==="narrow"&&truck.kind!=="car"||r.type==="bridge"&&r.h<truck.height+.05;

// «Δεν στρίβει φορτηγό»: h είναι η κατεύθυνση που θα έπαιρνε μετά τη στροφή. Πιάνει μόνο αν η διαδρομή μου στρίβει εκεί, προς τα εκεί.
const turnHit=(r,rt)=>r.type==="noturn"&&live(r)&&truck.kind==="truck"?rt.mans.find(m=>m.type>=9&&m.type<=16&&N.dist(rt.pts[m.i],r.p)<45&&Math.abs((N.bearing(rt.pts[m.i],N.at(rt,m.at+35).p)-r.h+540)%360-180)<50):null;

/* δίκτυο, μέσα από το Android */
let hid=0;const hw={};
window.__http=(id,code,body)=>{const f=hw[id];delete hw[id];f&&f({code,body})};
const http=(url,body="",ms=35000)=>{const ph=url.startsWith("https://photon.komoot.io/");if(!ph)return http1(url,body,ms);if(Geo.phDown())return Promise.reject(Error("net"));return http1(url,body,Math.min(ms,6000)).then(x=>{Geo.phOk();return x},e=>{if(navigator.onLine!==false&&(e.message!=="api"||e.code===429||e.code>=500))Geo.phFail();throw e})};
const http1=(url,body="",ms=35000)=>new Promise((ok,bad)=>{if(!A||!A.http)return bad(Error("net"));const id=++hid,k=setTimeout(()=>{delete hw[id];bad(Error("net"))},ms);hw[id]=r=>{clearTimeout(k);if(!r.code)return bad(Error("net"));let j;try{j=JSON.parse(r.body)}catch{return bad(Error("busy"))}r.code===200?ok(j):bad(Object.assign(Error("api"),{code:r.code,err:j.error_code}))};A.http(id,url,body)});
const why=e=>e.message==="net"?t("net"):e.code===429||e.message==="busy"||e.code>=500?t("busy"):"";
const VQ=window.Voice.make({speak:(x,end)=>{x=String(x).replace(/στα 1 χιλιόμετρο/g,"στο 1 χιλιόμετρο");window.WEB?A.say(x,end):A.say(x);return !!window.WEB},hush:()=>{if(A&&A.hush)A.hush()}});
// x: κείμενο, ή συνάρτηση που το φτιάχνει τη στιγμή που ακούγεται
const say=(x,o)=>{if(!muted&&A&&A.say)VQ.say(x,o)};
// Πού είμαι τώρα: η τελευταία θέση συν ό,τι διένυσα από τότε, ως τη στιγμή που ακούγεται ο αριθμός
const CARP=[0,0];let satOn=false,playU="";const LEAD=.6,alongNow=()=>along+(me&&me.v>1?me.v*(Math.min(3,Math.max(0,(Date.now()-me.t)/1000))+LEAD):0);
// Απόσταση ως ένα σημείο της διαδρομής. Αν το πέρασα ή άλλαξε η διαδρομή, δεν λέγεται τίποτα
const ahead_=(r,at,f,min=15)=>()=>{if(route!==r||mode!=="nav"||offN)return"";const d=at-alongNow();return d<min?"":f(d)};
let tt=0,undo=null;
function toast(m,u){$("toast-m").textContent=m;undo=u||null;$("toast-b").hidden=!u;$("toast-b").textContent=t("undo");$("toast").hidden=false;clearTimeout(tt);tt=setTimeout(()=>$("toast").hidden=true,u?8000:5000)}
$("toast-b").onclick=()=>{undo&&undo();$("toast").hidden=true};

/* χάρτης */
const dark=()=>{const f=Looks.dark(Look.cur);if(f!==undefined)return f;const p=me?me.p:S.get("last",[5.3,51.9]);return Look.sun(Date.now(),p[1],p[0])<-1};
Look.use(S.get("look","auto"));let night=dark();document.body.classList.toggle("night",night);
// Μόλις σκοτεινιάζει ή ξημερώνει, ο χάρτης αλλάζει μόνος του
const dusk=()=>{const n=dark();if(n===night)return;night=n;document.body.classList.toggle("night",n);if(ready){Look.recolor(map,n);view3()}};setInterval(dusk,60000);document.addEventListener("visibilitychange",dusk);
let map=null,ready=false,puck,flag,pins=[],parks=[];
const line=c=>({type:"Feature",properties:{},geometry:{type:"LineString",coordinates:c}});
try{
  map=new maplibregl.Map({pixelRatio:mapPx(),antialias:false,cancelPendingTileRequestsWhileZooming:false,maxTileCacheSize:[60,40,20,12][QL],fadeDuration:0,container:"map",style:Look.style(window.BASE,night),center:S.get("last",[5.3,51.9]),zoom:S.get("last",null)?12:6,attributionControl:false,pitchWithRotate:false,maxPitch:76});
  map.addControl(new maplibregl.AttributionControl({compact:false}),"bottom-right");
  map.on("style.load",()=>{ready=true;favPins();setTimeout(view3,0);map.on("move",hzn);hzn();
    const Ly=map.getStyle().layers;let li=0;Ly.forEach((l,i)=>{if(l.type!=="symbol")li=i});const first=(Ly.slice(li+1).find(l=>l.type==="symbol")||{}).id; // πάνω από κτίρια και δρόμους: τη μπλε γραμμή δεν τη σκεπάζει τίποτα
    map.addSource("route",{type:"geojson",data:line([]),maxzoom:15,tolerance:.1,buffer:64});
    map.addSource("alts",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    map.addLayer({id:"r-alt0",type:"line",source:"alts",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#4c5866","line-width":["interpolate",["linear"],["zoom"],6,5.5,15.5,14,17.5,27,20,58]}},first);
    map.addLayer({id:"r-alt",type:"line",source:"alts",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#aab6c4","line-width":["interpolate",["linear"],["zoom"],6,3.2,15.5,9,17.5,20,20,46]}},first);
    map.addLayer({id:"r-case",type:"line",source:"route",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#0b2f7a","line-width":["interpolate",["linear"],["zoom"],6,6,15.5,16,17.5,31,20,64]}},first);
    map.addLayer({id:"r-line",type:"line",source:"route",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#3b82ff","line-width":["interpolate",["linear"],["zoom"],6,3.5,15.5,11.5,17.5,24,20,52]}},first);
    map.addSource("last",{type:"geojson",data:line([]),maxzoom:15,tolerance:.1,buffer:64});
    map.addLayer({id:"l-case",type:"line",source:"last",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#6d0f0a","line-width":["interpolate",["linear"],["zoom"],6,6,15.5,16,17.5,31,20,64]}},first);
    map.addLayer({id:"l-line",type:"line",source:"last",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#f0352b","line-width":["interpolate",["linear"],["zoom"],6,3.5,15.5,11.5,17.5,24,20,52]}},first);
    {const Z=[13.6,3.2,14.6,5.4,15.5,8.6,16.5,14.5,17.5,25,19,46],mk2=k=>["interpolate",["linear"],["zoom"],...Z.map((v,i)=>i%2?["*",["get",k],v]:v)],W=mk2("n"),O=mk2("o");map.addSource("lanes",{type:"geojson",data:{type:"FeatureCollection",features:[]},maxzoom:15,tolerance:.1,buffer:64});
    const la=(id,k,p)=>map.addLayer({id,type:"line",source:"lanes",minzoom:13.6,filter:["==",["get","k"],k],layout:{"line-join":"round","line-cap":k==="w"||k==="u"?"round":"butt"},paint:{"line-offset":O,...p}},first);
    la("w-line","w",{"line-color":"#69747e","line-width":W});la("u-line","u",{"line-color":"#2f7bff","line-width":W});la("w-edge","e",{"line-color":"#ffffff","line-width":["interpolate",["linear"],["zoom"],14,1,16,2.4,18,5]});la("w-dash","d",{"line-color":"#ffffff","line-width":["interpolate",["linear"],["zoom"],14,.9,16,2.2,18,4.4],"line-dasharray":[6,6]})}
    map.addSource("jams",{type:"geojson",data:{type:"FeatureCollection",features:[]}});map.addLayer({id:"jam-l",type:"line",source:"jams",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":["match",["get","k"],"r","#c4160c","o","#ff8a00","#8a8f96"],"line-width":["interpolate",["linear"],["zoom"],6,4,12,7,16,12]}},first);nlDraw();
    map.addSource("trk",{type:"geojson",data:line([])});map.addLayer({id:"trk",type:"line",source:"trk",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#19c463","line-width":["interpolate",["linear"],["zoom"],10,3,16,8],"line-dasharray":[1.2,1.4]}});trkDraw();
    map.addSource("back",{type:"geojson",data:line([])});map.addLayer({id:"back",type:"line",source:"back",paint:{"line-color":"#d7261e","line-width":4,"line-dasharray":[2,1.5]}});
    if(!map.hasImage("gas-i"))map.addImage("gas-i",gasImg(),{pixelRatio:2});map.addLayer({id:"gas",type:"symbol",source:"openmaptiles","source-layer":"poi",minzoom:13.5,filter:["==",["get","class"],"fuel"],layout:{visibility:mode==="nav"?"none":"visible","icon-image":"gas-i","icon-size":["interpolate",["linear"],["zoom"],13.5,.6,16,1],"icon-allow-overlap":true,"icon-pitch-alignment":"viewport","icon-rotation-alignment":"viewport"}});
    map.addSource("bans",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    map.addLayer({id:"b-line",type:"line",source:"bans",minzoom:10,layout:{"line-cap":"round"},paint:{"line-color":["case",["get","stop"],"#e0150c","#d98200"],"line-width":["interpolate",["linear"],["zoom"],11,3,14,6,16,12],"line-opacity":.95}},first);
    map.addLayer({id:"b-pale",type:"line",source:"bans",minzoom:10,filter:["==",["get","stop"],true],layout:{"line-cap":"round"},paint:{"line-color":"#ffd0cb","line-width":["interpolate",["linear"],["zoom"],11,3,14,6,16,12],"line-opacity":0,"line-opacity-transition":{duration:0,delay:0}}},first);
    map.addLayer({id:"b-sign",type:"symbol",source:"bans",minzoom:11.5,filter:["get","sg"],layout:{"symbol-placement":"line-center","icon-image":["get","icon"],"icon-rotation-alignment":"viewport","icon-pitch-alignment":"viewport","icon-size":["interpolate",["linear"],["zoom"],11,.42,14,.62,17,.8],"icon-padding":3,"symbol-sort-key":["get","o"]}});
    map.on("click",e=>{const b=map.queryRenderedFeatures([[e.point.x-14,e.point.y-14],[e.point.x+14,e.point.y+14]],{layers:["b-sign","b-line"]})[0];if(b)toast((b.properties.stop?t("nopass")+": ":"")+b.properties.why+".")});
    map.addSource("hot",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    map.addLayer({id:"hot-c",type:"line",source:"hot",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#fff","line-width":["interpolate",["linear"],["zoom"],11,7,16,26]}});
    map.addLayer({id:"hot-l",type:"line",source:"hot",layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":"#e0150c","line-width":["interpolate",["linear"],["zoom"],11,5,16,19]}});
    if(map.getLayer("b-sign"))map.moveLayer("b-sign");
    Look.paintRoute(map,night);drawRoute();drawPins();drawBans();cells()});
  map.on("moveend",()=>{if(ready&&mode!=="nav")cells()});
  let tiles=false;map.on("sourcedata",e=>{if(!tiles&&e.sourceId==="openmaptiles"&&e.tile){tiles=true;$("nomap").hidden=true}});map.on("error",e=>{if(!tiles&&/openmaptiles/.test(e.sourceId||"")){$("nomap").textContent=t("nomap");$("nomap").hidden=false}});
  const plWake=()=>{if(!document.hidden&&mode==="plan"&&!route&&dest&&plN>0){plN=Math.min(plN,2);plRetry(dest)}};document.addEventListener("visibilitychange",plWake);addEventListener("online",plWake);
  addEventListener("online",()=>{if(!tiles)return location.reload();if(Off.missed()){const x=map.getSource("openmaptiles");x.setTiles(x.tiles)}});
  map.on("dragstart",()=>{follow=false;off=Date.now();if(puck)fixArw(false)});map.on("zoomstart",e=>{if(e.originalEvent){follow=false;off=Date.now()}if(puck)fixArw(false)});map.on("resize",()=>{cam.y=null;if(me&&follow&&!cam.on&&mode!=="plan"){cam.on=true;requestAnimationFrame(frame)}});map.on("rotate",rose);map.getCanvasContainer().addEventListener("pointerdown",()=>{cam.hold=true},true);for(const k of["pointerup","pointercancel"])addEventListener(k,()=>{cam.hold=false},true);
  let lp=0;const cl=()=>clearTimeout(lp);
  map.on("touchstart",e=>{cl();if(e.points.length===1&&!busyNav())lp=setTimeout(()=>spot([e.lngLat.lng,e.lngLat.lat]),650)});
  for(const k of["touchend","touchmove","touchcancel","movestart"])map.on(k,cl);
  map.on("click",e=>{if(mode!=="plan"||alts.length<2)return;const k=14,f=map.queryRenderedFeatures([[e.point.x-k,e.point.y-k],[e.point.x+k,e.point.y+k]],{layers:["r-alt"]})[0];if(f)altPick(f.properties.i)});
  map.on("contextmenu",e=>{if(!busyNav()&&Date.now()-spT>900)spot([e.lngLat.lng,e.lngLat.lat])});
}catch(e){$("nomap").textContent=t("oldwv");$("nomap").hidden=false}
const PUMP="M5 21V5.500A2.500 2.500 0 0 1 7.500 3h6A2.500 2.500 0 0 1 16 5.500V12h.8a2.200 2.200 0 0 1 2.200 2.200V17a1 1 0 0 0 2 0V9.600l-2.600-2.600 1.200-1.200 2.700 2.700c.4.4.7 1 .7 1.600V17a2.700 2.700 0 0 1-5.400 0v-2.800a.5.500 0 0 0-.5-.5H16V21h1v1.600H4V21zM7.600 5.600v5h5.800v-5z",gasSvg=`<svg viewBox="0 0 26 26"><path d="${PUMP}" transform="translate(-.5 .3)" fill="#fff" fill-rule="evenodd" stroke="none"/></svg>`;
function gasImg(){const c=document.createElement("canvas");c.width=c.height=88;const x=c.getContext("2d");x.fillStyle="#fff";x.beginPath();x.roundRect?x.roundRect(2,2,84,84,20):x.rect(2,2,84,84);x.fill();x.fillStyle="#0a7d3b";x.beginPath();x.roundRect?x.roundRect(8,8,72,72,15):x.rect(8,8,72,72);x.fill();x.translate(12,12);x.scale(2.460,2.460);x.fillStyle="#fff";x.fill(new Path2D(PUMP),"evenodd");return x.getImageData(0,0,88,88)}
const MKS=new Set;const mk=(cls,html,p,o)=>{const e=document.createElement("div");e.className=cls;e.innerHTML=html;const m=new maplibregl.Marker({element:e,...o}).setLngLat(p).addTo(map);MKS.add(m);if(mode==="nav"&&o!==false)setTimeout(nearPins,0);return m};
/* Οδηγώντας, αγαπημένα, δραστηριότητες και αναφορές δεν κρέμονται στον ουρανό: φαίνονται όταν φτάνω. Στο τελευταίο χιλιόμετρο φαίνεται όλη η περιοχή του προορισμού */
function nearPins(){const nav=mode==="nav"&&!!me&&!!route,last=nav&&route.len-along<1050,end=nav&&route.pts[route.pts.length-1];for(const m of MKS){if(!m._map){MKS.delete(m);continue}const e=m.getElement();if(m===puck||/rbn/.test(e.className))continue;let v=true;if(nav){const l=m.getLngLat(),p=[l.lng,l.lat],d=N.dist(me.p,p),area=last&&N.dist(end,p)<1500;v=area||d<(/\bbdr\b/.test(e.className)?2500:/\b(fv|sig|flag|stn)\b/.test(e.className)?450:900);if(v&&d>250&&hzY>0&&!/\bbdr\b/.test(e.className)&&map.project(l).y<hzY+14)v=false}const s=v?"":"none";if(e.style.display!==s)e.style.display=s}}
setInterval(()=>{if(map)nearPins()},600);
const drawBack=(a,b)=>{if(ready)map.getSource("back").setData(line(a?[a,b]:[]))};
// Γιορτές: σκουφάκι στον προορισμό τα Χριστούγεννα, κολοκύθα στο Halloween
const fxOn=()=>S.get("fx",true),dayOf=c=>Math.floor(Rules.local(Date.now(),c)/864e5)*864e5,feastOf=c=>{try{return Feast.of(c,dayOf(c),Rules.hol)}catch{return null}};
function feast(d=new Date()){if(!fxOn())return"";const fh=dest?Feast.hat(feastOf(Rules.country(dest.p))):null;if(fh!==null)return fh;const m=d.getMonth()+1,a=d.getDate();if(m===12||m===1&&a<=6)return'<svg class="hat" viewBox="0 0 40 30"><path d="M5 23C8 9 17 3 27 5c5 1 8 5 8 10-4-3-6-2-6 1l2 7z" fill="#d7261e"/><rect x="2" y="20" width="32" height="8" rx="4" fill="#fff" stroke="#c9d3dc"/><circle cx="35" cy="16" r="4" fill="#fff" stroke="#c9d3dc"/></svg>';if(m===10&&a>=25||m===11&&a===1)return'<svg class="hat" viewBox="0 0 40 30"><path d="M12 24 22 2l6 3-2 5 3 14z" fill="#17130a"/><path d="M12.500 21h15.500l.4 3H12z" fill="#ff7a1a"/><ellipse cx="20" cy="25" rx="18" ry="3.500" fill="#17130a"/></svg>';return""}
function drawRoute(){if(!ready)return;drawBack();lanesOn();map.getSource("route").setData(line(route?route.pts:[]));{let L=[];if(route&&route.len>1500){const c=N.at(route,route.len-1000).p;L=[c,...route.pts.filter((p,i)=>route.cum[i]>route.len-1000)]}map.getSource("last").setData(line(L))}if(flag){flag.remove();flag=null}if(dest)flag=mk("flag",feast(),dest.p)}
function drawPins(){if(!map)return;pins.forEach(x=>x.remove());reps=reps.filter(r=>live(r)&&(r.srv||r.pend||Date.now()-r.t<366*864e5));pins=reps.map(r=>{const m=mk("pin",T[r.type][2],r.p);m.getElement().style.background=T[r.type][1];if(/^(fits|noturn)$/.test(r.type))m.getElement().classList.add("sig");m.getElement().onclick=e=>{e.stopPropagation();openPin(r)};return m});nlDraw()}
function drawParks(l){parks.forEach(x=>x.remove());parks=map?l.map(k=>{const m=mk("pin pk"+(k.bad?" bad":""),"P",k.p);m.getElement().onclick=e=>{e.stopPropagation();choose(k)};return m}):[]}
let head=S.get("head",true),off=0;
// Πυξίδα: τα γράμματα γυρίζουν με τον χάρτη και μένουν όρθια
function rose(){const b=map?map.getBearing():0,L4=t("nesw").split(",");$("rose").innerHTML=`<g transform="rotate(${-b} 30 30)"><path d="M30 17 35 30H25z" fill="#c8281f"/><path d="M30 43 35 30H25z" fill="#9aa7b4"/></g>`+L4.map((c,i)=>{const a=(i*90-b)*Math.PI/180;return`<text class="${i?"":"n"}" x="${(30+22*Math.sin(a)).toFixed(1)}" y="${(30-22*Math.cos(a)).toFixed(1)}">${c}</text>`}).join("")}
$("compass").onclick=()=>{head=!head;S.set("head",head);$("compass").classList.toggle("lock",!head);follow=true;if(me)camera(cam.b||me.p,mode==="nav"&&route?N.at(route,along).dir:me.dir);else if(map)map.easeTo({bearing:0})};
const ARW='<svg viewBox="0 0 46 46" class="puck"><circle cx="23" cy="23" r="21" fill="#fff"/><path d="M23 6 36 37 23 30 10 37z" fill="#1f5fd6"/></svg>';
// Στη θέση μου δεν είναι βέλος αλλά το όχημά μου: νταλίκα, φορτηγό, λεωφορείο ή αυτοκίνητο. Στο 3D φαίνεται από πίσω, αλλιώς από πάνω
const CARS={
  truck:['<ellipse cx="36" cy="93" rx="30" ry="5" fill="#0005"/><path d="M22 5q14-4 28 0l2 9H20z" fill="#ff7a00"/><path d="M25 7q11-3 22 0l1 3H24z" fill="#ffa53d"/><path d="M19 13h34v4H19z" fill="#8a3f00"/><path d="M20 16h32l8 32H12z" fill="#dfe6ee"/><path d="M18.0 24.0H54.0" stroke="#c3cedb" stroke-width="1.4"/><path d="M16.0 32.0H56.0" stroke="#c3cedb" stroke-width="1.4"/><path d="M14.0 40.0H58.0" stroke="#c3cedb" stroke-width="1.4"/><path d="M12 48h48v35H12z" fill="#fff"/><path d="M12 48h48v3H12z" fill="#ff7a00"/><path d="M36 51v31" stroke="#8fa0b4" stroke-width="1.8"/><path d="M30 54v26M42 54v26" stroke="#5f7084" stroke-width="2"/><path d="M29 68h4M39 68h4" stroke="#5f7084" stroke-width="3"/><path d="M12 80h48v7H12z" fill="#2a3440"/><path d="M13 81h10v5h-10zM49 81h10v5h-10z" fill="#ff2d20"/><path d="M27 81.5h18v4H27z" fill="#ffd23f"/><path d="M14 87h11v7H14zM47 87h11v7H47z" fill="#15181c"/>',
    '<rect x="14" y="26" width="24" height="62" rx="3" fill="#0004" transform="translate(2 2)"/><rect x="14" y="26" width="24" height="62" rx="3" fill="#fff"/><path d="M18 32h16M18 82h16" stroke="#b6c4d4" stroke-width="2"/><rect x="15" y="4" width="22" height="19" rx="5" fill="#ff7a00"/><path d="M17 8.500q9-5 18 0l-1.500 5h-15z" fill="#bfe3ff"/><path d="M23 22h6v5h-6z" fill="#2a3440"/><path d="M15 85h6v3h-6zM31 85h6v3h-6z" fill="#ff2d20"/>'],
  rigid:['<ellipse cx="36" cy="93" rx="30" ry="5" fill="#0005"/><path d="M22 18q14-4 28 0l2 9H20z" fill="#ff7a00"/><path d="M25 20q11-3 22 0l1 3H24z" fill="#ffa53d"/><path d="M19 26h34v4H19z" fill="#8a3f00"/><path d="M20 29h32l8 19H12z" fill="#dfe6ee"/><path d="M18.0 33.8H54.0" stroke="#c3cedb" stroke-width="1.4"/><path d="M16.0 38.5H56.0" stroke="#c3cedb" stroke-width="1.4"/><path d="M14.0 43.2H58.0" stroke="#c3cedb" stroke-width="1.4"/><path d="M12 48h48v35H12z" fill="#fff"/><path d="M12 48h48v3H12z" fill="#ff7a00"/><path d="M36 51v31" stroke="#8fa0b4" stroke-width="1.8"/><path d="M30 54v26M42 54v26" stroke="#5f7084" stroke-width="2"/><path d="M29 68h4M39 68h4" stroke="#5f7084" stroke-width="3"/><path d="M12 80h48v7H12z" fill="#2a3440"/><path d="M13 81h10v5h-10zM49 81h10v5h-10z" fill="#ff2d20"/><path d="M27 81.5h18v4H27z" fill="#ffd23f"/><path d="M14 87h11v7H14zM47 87h11v7H47z" fill="#15181c"/>',
    '<rect x="14" y="32" width="24" height="46" rx="3" fill="#0004" transform="translate(2 2)"/><rect x="14" y="32" width="24" height="46" rx="3" fill="#fff"/><path d="M18 38h16M18 72h16" stroke="#b6c4d4" stroke-width="2"/><rect x="15" y="13" width="22" height="18" rx="5" fill="#ff7a00"/><path d="M17 17.500q9-5 18 0l-1.500 5h-15z" fill="#bfe3ff"/><path d="M15 75h6v3h-6zM31 75h6v3h-6z" fill="#ff2d20"/>'],
  bus:['<ellipse cx="36" cy="92" rx="30" ry="6" fill="#0005"/><path d="M21 8h30q2 0 2.500 2L60 50H12l6.500-40q.5-2 2.500-2z" fill="#ffd23f"/><path d="M27 16h18l1 8H26zM25 32h22l1 9H24z" fill="#e0ac12"/><path d="M12 50q0-2 2-2h44q2 0 2 2v35H12z" fill="#ffc21a"/><path d="M17 53h38v14H17z" rx="3" fill="#22344a"/><path d="M19 54.500h12l-6 11h-6z" fill="#6fa3cf"/><path d="M12 80h48v6H12z" fill="#2a3440"/><path d="M14 71h7v7h-7zM51 71h7v7h-7z" fill="#ff2d20"/><path d="M27 72h18v6H27z" fill="#fff"/><path d="M14 86h10v7H14zM48 86h10v7H48z" fill="#15181c"/>',
    '<rect x="14" y="8" width="24" height="76" rx="6" fill="#0004" transform="translate(2 2)"/><rect x="14" y="8" width="24" height="76" rx="6" fill="#ffc21a"/><path d="M16.500 13q9.500-5 19 0l-1.500 6h-16z" fill="#22344a"/><rect x="20" y="28" width="12" height="12" rx="2" fill="#e0a010"/><rect x="20" y="54" width="12" height="12" rx="2" fill="#e0a010"/><path d="M17 78h18v3H17z" fill="#22344a"/><path d="M15 81h6v3h-6zM31 81h6v3h-6z" fill="#ff2d20"/>'],
  car:['<ellipse cx="36" cy="90" rx="31" ry="6" fill="#0005"/><path d="M24 40h24l3 8H21z" fill="#c81e1e"/><path d="M23 46h26q3 0 4 3l5 14H14l5-14q1-3 4-3z" fill="#ff4b3e"/><path d="M24 50h24l4 12H20z" fill="#22344a"/><path d="M25 51.500h10l-6 9h-7z" fill="#6fa3cf"/><path d="M12 62h48q3 1 3 5v15H9V67q0-4 3-5z" fill="#f0362a"/><path d="M11 67h12v6H11zM49 67h12v6H49z" fill="#ffd0c8"/><path d="M13 68h8v4h-8zM51 68h8v4h-8z" fill="#a80000"/><path d="M27 70h18v6H27z" fill="#fff"/><path d="M9 79h54v5H9z" fill="#2a3440"/><path d="M12 84h11v7H12zM49 84h11v7H49z" fill="#15181c"/>',
    '<rect x="13" y="20" width="26" height="52" rx="10" fill="#0004" transform="translate(2 2)"/><rect x="13" y="20" width="26" height="52" rx="10" fill="#f0362a"/><path d="M16 35q10-5 20 0l-2 7H18z" fill="#22344a"/><rect x="18" y="43" width="16" height="14" rx="3" fill="#ff6a5e"/><path d="M18 58h16l1.500 5q-9.500 3-19 0z" fill="#22344a"/><path d="M15 68h6v3h-6zM31 68h6v3h-6z" fill="#8c0000"/><path d="M16 22h6v3h-6zM30 22h6v3h-6z" fill="#fff6c8"/>']};
// Φορτηγό ως 12 μέτρα είναι χωρίς επικαθήμενο
const carK=()=>!truck?"truck":truck.kind==="truck"?(truck.length<=12.5?"rigid":"truck"):CARS[truck.kind]?truck.kind:"truck";
const carSvg=v3=>{const k=carK(),p=CARS[k][v3?0:1];return v3?`<svg viewBox="0 0 72 98" class="puck p3"><g stroke="#fff" stroke-width="5" stroke-linejoin="round" opacity=".9">${p.replace(/<ellipse[^>]*>/,"").replace(/fill="[^"]*"/g,'fill="#fff"').replace(/stroke="#[^"]*" stroke-width="[^"]*"/g,"")}</g>${p}</svg>`:`<svg viewBox="0 0 52 92" class="puck p2"><g stroke="#fff" stroke-width="5" stroke-linejoin="round">${p.replace(/fill="[^"]*"/g,'fill="#fff"').replace(/stroke="#[^"]*" stroke-width="[^"]*"/g,"").replace(/ transform="[^"]*"/,"")}</g>${p}</svg>`};
// Ξαναζωγραφίζει μόνο όταν αλλάζει όχημα ή όψη
let CARV=S.get("carv",true);
const posSvg=v3=>CARV?carSvg(v3):ARW;
// Κουτιά τριών διαστάσεων, ξαπλωμένα στο ίδιο επίπεδο με τον χάρτη: όσο κι αν γείρει ή ζουμάρει ο χάρτης, το όχημα πατάει στον δρόμο
const bx=(w,l,h,x,y,z,c)=>{const q=(k,W,H,t)=>`<i class="${c}-${k}" style="width:${W}px;height:${H}px;transform:${t}"></i>`,X=x-w/2,Y=y-l/2,Z=z+h;return q("t",w,l,`translate3d(${X}px,${Y}px,${Z}px)`)+q("b",w,h,`translate3d(${X}px,${Y+l}px,${Z}px) rotateX(-90deg)`)+q("s",l,h,`translate3d(${X}px,${Y}px,${Z}px) rotateZ(90deg) rotateX(-90deg)`)+q("s",l,h,`translate3d(${X+w}px,${Y+l}px,${Z}px) rotateZ(-90deg) rotateX(-90deg)`)+q("f",w,h,`translate3d(${X+w}px,${Y}px,${Z}px) rotateZ(180deg) rotateX(-90deg)`)};
const car3=()=>{const k=carK(),sh=(l)=>`<i class="shd" style="width:40px;height:${l+10}px;transform:translate3d(-17px,${-l/2-3}px,.3px)"></i>`;return`<div class="v3"><div class="g3">${k==="bus"?sh(84)+bx(31,84,30,0,0,4,"bus"):k==="car"?sh(44)+bx(27,44,10,0,0,3,"van")+bx(24,24,9,0,3,13,"cab2"):k==="rigid"?sh(66)+bx(28,15,37,0,-25,5,"cab")+bx(31,13,7,0,20,0,"whl")+bx(31,48,33,0,8,6,"trl"):sh(92)+bx(28,16,40,0,-37,5,"cab")+bx(31,24,7,0,26,0,"whl")+bx(31,70,34,0,10,6,"trl")}</div></div>`};
function carUI(v3){const k=CARV?carK()+(v3?3:2):"arw";if(cam.ck!==k){cam.ck=k;$("arw").innerHTML=CARV&&v3?car3():posSvg(v3)}const k2=CARV?carK():"arw";if(puck&&cam.pk!==k2){cam.pk=k2;const e=puck.getElement(),o=e.querySelector(".puck");if(o)o.outerHTML=posSvg(false)}}
// Βελάκι και χάρτης κινούνται μαζί, καρέ-καρέ, ώστε το βελάκι να μένει ακίνητο στην οθόνη και ο δρόμος να φαίνεται μπροστά
const cam={on:false,t:0,d:1000};
// Όσο ο χάρτης με ακολουθεί, το βελάκι είναι καρφωμένο στην οθόνη και κινείται μόνο ο δρόμος: δεν τρέμει
function fixArw(on,h,top){const e=$("arw");if(on){const v3=CARV;carUI(v3);if(v3){const P=map.getPitch().toFixed(1),hh=Math.round(map.getContainer().clientHeight*1.5);if(cam.pt!==P){cam.pt=P;e.style.setProperty("--pt",P+"deg")}if(cam.ph!==hh){cam.ph=hh;e.style.setProperty("--ph",hh+"px")}}{const z=map.getZoom(),ts=(z<15?24+(z-14)*3:z<16.5?27+(z-15)*5.3:z<17.5?35+(z-16.5)*7:42+(z-17.5)*7)/58,q=Math.max(.4,Math.min(.95,ts)).toFixed(2);if(CARV&&cam.ts!==q){cam.ts=q;e.style.setProperty("--ts",q)}}const y=Math.round((h+top)/2),d=((cam.dir-map.getBearing()+540)%360)-180,g=Math.abs(d)<2?0:Math.round(d);if(cam.y!==y||cam.g!==g){cam.y=y;cam.g=g;e.style.transform=v3?"none":`translate(-50%,-50%) rotate(${g}deg)`;e.style.setProperty("--gz",g+"deg");e.style.top=y+"px"}}if(e.hidden===!!on){e.hidden=!on;puck.getElement().style.visibility=on?"hidden":""}}
function camera(p,dir,jump){
  if(!map||!me)return;const now=performance.now();
  if(!puck)puck=mk("",posSvg(false),p,{rotationAlignment:"map",pitchAlignment:"map",subpixelPositioning:true});
  if(!follow&&me.v>2.5&&Date.now()-off>12000&&mode!=="plan")follow=true;
  // Σταματημένος: το GPS χορεύει λίγα μέτρα, το βελάκι όχι
  if(!jump&&!sim&&me.v<.8&&cam.b&&N.dist(cam.b,p)<18){p=cam.b;if(cam.dir!=null&&mode==="nav"===!!cam.nv)dir=cam.db}cam.nv=mode==="nav";
  const c=cam.p||p,far=N.dist(c,p)>400;
  cam.a=jump||far?p:c;cam.b=p;cam.da=jump||far||cam.dir==null?dir||0:cam.dir;cam.db=(jump||far?dir||0:cam.da+(((dir||0)-cam.da+540)%360-180));
  cam.iv=Math.max(300,Math.min(1500,(cam.iv||1000)*.7+(now-cam.t||1000)*.3));cam.d=cam.iv*1.18;cam.t=now;
  if(!cam.on){cam.on=true;requestAnimationFrame(frame)}
}
// Ζουμάρει σιγά σιγά όσο πλησιάζει η στροφή, και ξανανοίγει μόλις περάσει
const nearZoom=(g,d,k,type)=>{if(!(d>0)||type===8||type===7)return g;const far=700*k,near=160*k,top=type===26||type===27?18.05:17.7;return d>=far?g:d<=near?Math.max(g,top):g+(Math.max(g,top)-g)*(far-d)/(far-near)};
// 3D παντού, εκτός αν ο οδηγός διάλεξε 2D. Μόνο με πάνω από 80 χλμ/ώ έξω από πόλη τα κτίρια μένουν επίπεδα, για να μην κολλάει ο χάρτης
let D3=S.get("d3",true);
// Αν το κινητό δεν προλαβαίνει, η ποιότητα κατεβαίνει μόνη της και το θυμάται
let qT=0,qN=0,qB=0;function qual(now){const d=now-qT;qT=now;if(QL>2||!(d>0)||d>1500||mode!=="nav"&&!(me&&me.v>2.5)){return}qN++;if(d>[70,95,125][QL])qB++;if(qN>=50){if(qB>25){QL++;S.set("ql2",QL);lite();map.setPixelRatio(mapPx());if(QL>1){for(const l of map.getStyle().layers)if(Look.LITE.test(l.id))map.removeLayer(l.id)}cam.n3=null;near3d()}qN=qB=0}}
function near3d(){if(!ready||!me)return;zone();if(!map.getLayer("tw-fac"))return;const on=!satOn&&D3&&!QL&&(mode!=="nav"||!!cam.zn||me.v*3.6<(cam.n3?80:72));if(on!==cam.n3){cam.n3=on;map.setLayoutProperty("tw-fac","visibility",on?"visible":"none")}}
// Πού οδηγώ τώρα: βιομηχανική ζώνη, πόλη ή χωριό. Δύο ίδιες μετρήσεις στη σειρά για να αλλάξει
const limNow=()=>{const e=mode==="nav"&&route?lims.find(x=>along>=x[0]-3&&along<x[1]):null;return e?e[2]:0};
function zone(){const n=performance.now();if(mode==="plan"||!cam.p||map.getZoom()<12||n-(cam.zt||0)<900)return;cam.zt=n;
  let k="",u=0;const v=me.v*3.6,l=limNow();if(!(l>60||v>72)){try{const q=map.project(cam.p),r=30,A0=map.queryRenderedFeatures([[q.x-r,q.y-r],[q.x+r,q.y+r]]).map(f=>f.layer.id),F=A0.filter(x=>/^(tw-ind|tw-shop|landuse_residential)$/.test(x));u=!A0.length;k=F.includes("tw-ind")?"ind":F.length||l>0&&l<=50?"town":""}catch{}}
  if(u)return; // τα πλακίδια φορτώνουν ακόμα
  if(k===cam.zc)cam.zk++;else{cam.zc=k;cam.zk=1}if(cam.zk>=(k?2:4)){if(k!==(cam.zn||"")){const was=cam.zn;cam.zn=k;if(mode!=="nav"&&follow&&me.v>2.5&&!!k!==!!was)cam.gz=k?17.4:15.4;if(!cam.on&&cam.b){cam.on=true;requestAnimationFrame(frame)}}}}
// Μέσα σε πόλη και βιομηχανική ζώνη ο χάρτης έρχεται κοντά στον δρόμο
const zoneZoom=v=>(v<35?17.8:v<55?17.45:17)+(cam.zn==="ind"?.15:0);
const view3=()=>{if(ready)Look.view(map,night,me?me.p:S.get("last",[5.3,51.9]),D3,$("map").dataset.w||"")};setInterval(()=>{if(D3&&!document.hidden)view3()},600000);
// Ουρανός πίσω από τον χάρτη: ο ορίζοντας βγαίνει από την κλίση, και μια απαλή ομίχλη ενώνει γη και ουρανό
let hzY=null;function hzn(){const h=map.getContainer().clientHeight,p=map.getPitch(),o=(map.getPadding().top||0)/2,y=p<50?-99:Math.round(h/2+o-Math.tan((90-p)*Math.PI/180)*h*1.5);if(y===hzY)return;hzY=y;const e=$("map");e.style.setProperty("--hz",y+"px");e.classList.toggle("hz",y>-40)}
function d3UI(){const b=$("d3");b.textContent=D3?"3D":"2D";b.setAttribute("aria-label",D3?"3D → 2D":"2D → 3D");b.setAttribute("aria-pressed",D3)}
$("d3").onclick=()=>{D3=!D3;S.set("d3",D3);d3UI();cam.n3=null;near3d();view3();toast(D3?"3D":"2D");if(!ready)return;if(me&&follow&&mode!=="plan"){if(!cam.on){cam.on=true;requestAnimationFrame(frame)}}else map.easeTo({pitch:D3&&mode!=="plan"?45:0,duration:500})};
function frame(ts){
  if(ts&&cam.lf&&ts-cam.lf<[30,30,44,60][QL]&&ts>=cam.lf){requestAnimationFrame(frame);return}cam.lf=ts||0;if(ts)qual(ts);
  const f=Math.min(1,(performance.now()-cam.t)/cam.d),p=cam.p=[cam.a[0]+f*(cam.b[0]-cam.a[0]),cam.a[1]+f*(cam.b[1]-cam.a[1])];cam.dir=cam.da+Math.min(1,f*1.6)*(cam.db-cam.da);
  puck.setLngLat(p).setRotation(cam.dir);let more=f<1;let fx=false;
  if(cam.hold)more=true;else if(follow&&mode!=="plan"&&!map.isEasing()){
    const nav=mode==="nav",h=map.getContainer().clientHeight,up=head&&(nav||me.v>2.5||cam.up),v=me.v*3.6;cam.up=up;
    let z=map.getZoom(),g=z<11?14.5:z;if(nav){{const e=lims.find(x=>along>=x[0]-3&&along<x[1]),l=e?e[2]:0;// Δύο σταθερές αποστάσεις: κοντά (17 και κάτι) και δρόμος ταχείας (16 και κάτι). Κάθε φορά που ο χάρτης πηδάει από τη μία στην άλλη ξαναφορτώνει, οπότε αλλάζει σπάνια
const fast=cam.fs?v>42:v>58;cam.fs=fast;g=fast?(v>85?16.38:16.7):l>0&&l<=30?17.5:cam.zn?Math.max(17.1,Math.min(17.7,zoneZoom(v))):17.15}if(route){const m=N.next(route,along),d=m.at-along,big=v>75?1.6:1;g=nearZoom(g,d,big,m.type);const q=(route.tolls||[]).find(x=>x.at>along-30&&x.s&&x.s.lanes);if(q&&q.at-along<450)g=Math.max(g,17.2)}if(innerHeight<500)g=Math.floor(g)+Math.max(.04,g%1-.4)}else if(cam.gz){g=cam.gz;if(Math.abs(g-z)<.06)cam.gz=0}
    if(nav&&route&&route.len-along<1200&&me.v<8.4)g=Math.max(g,17.6);const dz=g-z;if(Math.abs(dz)>.02){z+=Math.abs(dz)>4?dz:dz*.06;more=true}
    const w=up?cam.dir:head?map.getBearing():0;let db=((w-map.getBearing()+540)%360)-180;if(Math.abs(db)>.3)more=true;
    const nt=nav&&route?N.next(route,along):null,td=nt?nt.at-along:1e9,pt=!D3?0:up?td>0&&td<(v>75?420:230)?Math.min(50,[64,62,53,40][QL]):[64,62,53,40][QL]:QL>2?30:45,dp=pt-map.getPitch();if(Math.abs(dp)>.5)more=true;
    map.jumpTo({center:p,zoom:z,bearing:map.getBearing()+db*(Math.abs(db)>25?.12:.5),pitch:Math.abs(dp)>.5?map.getPitch()+dp*.12:pt,padding:{top:up?h*.42:0,bottom:0,left:CARP[0],right:CARP[1]}});fixArw(fx=true,h,up?h*.42:0);
  }
  if(!fx)fixArw(false);
  if(more)requestAnimationFrame(frame);else cam.on=false;
}

// Μία σειρά: το βέλος δείχνει προς τα πού, το κείμενο λέει σε ποιον δρόμο
const lineOne=m=>{if(m.type===12||m.type===13)return m.instruction;const g=m.sign||{},A=x=>(x||[]).map(y=>y.text),L=[...A(g.exit_number_elements).map(x=>"⇱ "+x),...A(g.exit_branch_elements).slice(0,1),...A(g.exit_toward_elements).slice(0,2)];const n=(m.begin_street_names||m.street_names||[]).slice(0,1);const o=[...new Set([...(L.length&&g.exit_branch_elements?[]:n),...L])].filter(Boolean);return o.length?o.join(" · "):m.instruction};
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
  // Μία θέση που θα ήθελε πάνω από 250 χλμ/ώ για να είναι αληθινή είναι λάθος του GPS: δεν μετράει, εκτός αν επιμένει και η επόμενη.
  if(me&&!sim&&!fix.j){const dt=(Date.now()-me.t)/1000,d=N.dist(me.p,p);if(dt>0&&dt<30&&d>150&&d/Math.max(dt,1)>Math.max(70,v*4+30)){fix.j=1;return}}fix.j=0;
  // Σταματημένο, το GPS λέει ψεύτικες ταχύτητες και κατευθύνσεις: ο χάρτης γύριζε γύρω γύρω και με διαδρομή έβγαινε «εκτός πορείας».
  // Κάτω από 22 χλμ/ώ η κατεύθυνση του GPS μετράει μόνο όταν οι θέσεις των τελευταίων δευτερολέπτων κάνουν στ' αλήθεια δρόμο:
  // έχουν πάει κάπου (8 με 15 μ.) και σχεδόν ευθεία προς τα εκεί. Θέσεις που χορεύουν γύρω από ένα σημείο πάνε πολύ και φτάνουν πουθενά.
  const first=!me,old=me;let real=true;if(!sim){const H=fix.h||(fix.h=[]),T=Date.now();H.push({p,t:T});while(H.length>7||T-H[0].t>9000)H.shift();
    if(v<6){let path=0;for(let k=1;k<H.length;k++)path+=N.dist(H[k-1].p,H[k].p);const net=N.dist(H[0].p,p);real=H.length>=4&&net>=Math.max(8,Math.min(acc||0,30)*.5)&&net>=path*.7}}
  if(dir==null||dir<0||v<2||!real)dir=old?old.dir:0;else if(old&&!sim){const q=(dir-old.dir+540)%360-180;dir=(old.dir+q*(Math.abs(q)>30?.8:.45)+360)%360}
  me={p,acc,v,dir,t:Date.now()};if(!sim&&acc<60)crumb(p);if(inbox)setTimeout(goInbox,0);unit(p);trkFix(p,acc,v);kmh(Math.round(v*(I.mi?2.23694:3.6)));if(!sim)clock();
  if(first){setTimeout(sync,300);dusk()}if(first||Math.random()<.05)S.set("last",p);
  if(mode==="nav")drive();else{camera(p,dir,first);hazards()}
  hotRun();if(mode==="nav"&&!dest.help)fitRun();hardRun();helpTick();passed();actMove();near3d();gasVis();
}
const coastBack=()=>Date.now()-(drive.c||0)<15000;
function drive(){
  if(coast)drive.c=Date.now();
  let s=N.snap(route,me.p,along-(coastBack()?4000:150),along+1500+me.v*10);if(s.off>60){const g=N.snap(route,me.p);if(g.off<s.off)s=g}
  // Το GPS χορεύει: το φορτηγό δεν γλιστράει προς τα πίσω. Αν όμως επιμένει ότι είμαι πιο πίσω, το δέχεται
  const df=Math.abs((me.dir-s.dir+540)%360-180),bk=along-s.along;if(!sim&&bk>0&&bk<45&&df<100&&!coastBack()&&(drive.h=(drive.h||0)+1)<=(bk>20?6:30)){const q=N.at(route,along);s={...s,along,p:q.p,dir:q.dir}}else drive.h=0;
  const back=me.v>2.5&&me.acc<40&&Math.abs((me.dir-s.dir+540)%360-180)>115&&!N.near26(route,s.along),lim=Math.max(28,Math.min(me.acc*1.5,60)),turned=back||me.v>4&&s.off>16&&me.acc<25&&Math.abs((me.dir-s.dir+540)%360-180)>32;
  if(s.off>lim||turned){$("t-d").textContent="…";camera(me.p,me.dir);avRun();$("warn").hidden=true;if(me.v>1.5||s.off>200)offN++;if(drive.b)drawBack(me.p,s.p);if(offN>=(turned||s.off>lim*1.8?2:3)&&Date.now()-lastRe>(back?10000:7000)){lastRe=Date.now();if(dest.help){helpMiss();return}toast(t("off"));calc(dest,true)}return}
  if(offN||drive.b){drawBack();drive.b=0}offN=0;along=s.along;for(const m of route.mans)if(m.ut){if(!m.un&&Math.abs(m.at-along)<60){m.un=1;utN.push({t:Date.now()})}else if(along>m.at+80&&!m.ud){m.ud=1;utN=[]}}camera(s.p,me.v>2.5&&me.acc<40&&df>100?me.dir:s.dir);if(!said.gate&&route.len-along<REACH&&Q.big(truck)){const g=gateAt();if(g){said.gate=1;const x=t("gate")+": "+I.say(N.dist(g.p,dest.p));say(x+".");toast(x)}}
  const left=route.len-along,sec=route.time-N.timeAt(route,along);
  if(dest.help&&helpDrive(left))return;
  if(left<40||left<120&&me.v<.8){tripEnd();trkEnd();say(t("arrived"));toast(t("arrived"));return stop()}
  if(!via&&left<1000&&left>250&&route.len>1500&&!said.km1&&hvy()){said.km1=1;const x=More.x(Math.random()<.5?"near1":"near2")+".";say(x);toast(x)}
  if(via&&along>stAt(via)-45){const v=via;via=more.shift()||null;tripVia(v);const n=via||dest;say(t("stoparr",{d:n.n}));toast(t("stoparr",{d:n.n}));stPins()}
  if(!sim&&Date.now()-lastCell>25000&&(!hvy()||chkOk(route))){lastCell=Date.now();cells([N.at(route,along).p,N.at(route,along+Math.max(4000,me.v*600)).p])}
  prefetch();
  const m=N.next(route,along),d=Math.max(0,m.at-along);
  $("t-i").innerHTML=icon(m);$("t-d").textContent=I.km(d);$("t-n").textContent=m.type>=4&&m.type<=6&&d>150&&dest?dest.n:m.type===26&&ordX(m.roundabout_exit_count)?More.x("ra2",{o:ordX(m.roundabout_exit_count)}):lineOne(m);if(!said.sz){said.sz=1;setTimeout(size,0)}
  const g=m.sign||{},tw=[...(g.exit_number_elements||[]).map(x=>"⇱ "+x.text),...(g.exit_toward_elements||[]).slice(0,2).map(x=>x.text)].join(" · ");$("t-s").textContent=tw;
  $("g-a").textContent=new Date(Date.now()+(sec+rests(sec))*1000).toTimeString().slice(0,5);$("g-t").textContent=I.dur(sec);$("g-k").textContent=I.km(left);
  junctions();roundsLoad();roadsLoad();junc(m,d);voice(m,d);hazards();road();tollBar();fuelBar();arrive(left);
}
// Σύντομη οδηγία, χωρίς ονόματα δρόμων. Ό,τι δεν είναι στροφή δεν λέγεται.
const brief1=m=>{const y=m.type;if(y===12||y===13||y===26&&!(m.roundabout_exit_count>0))return m.instruction||(RBX[I.cur]||RBX.en)+".";const k=y>=9&&y<=11?"m_r":y>=14&&y<=16?"m_l":y===23?"m_kr":y===24?"m_kl":y===22?"m_st":y===26&&ordX(m.roundabout_exit_count)?"ra1":y===26&&m.roundabout_exit_count>0?"m_ra":y===18||y===20?"m_xr":y===19||y===21?"m_xl":"";if(y===27&&m.verbal_pre_transition_instruction)return m.verbal_pre_transition_instruction;return k?More.x(k,{n:m.roundabout_exit_count||1,o:ordX(m.roundabout_exit_count||1)})+".":""};
// Άφιξη: από ποια πλευρά είναι το κτίριο, και μόνο αυτό φωτισμένο πάνω στον χάρτη και στον δορυφόρο
const ARX={el:["Ο προορισμός είναι δεξιά","Ο προορισμός είναι αριστερά","Ο προορισμός είναι μπροστά","Αριθμός {n}"],en:["Destination on the right","Destination on the left","Destination ahead","Number {n}"],nl:["Bestemming aan de rechterkant","Bestemming aan de linkerkant","Bestemming recht vooruit","Nummer {n}"],de:["Ziel auf der rechten Seite","Ziel auf der linken Seite","Ziel geradeaus","Nummer {n}"],fr:["Destination à droite","Destination à gauche","Destination tout droit","Numéro {n}"],es:["Destino a la derecha","Destino a la izquierda","Destino de frente","Número {n}"],it:["Destinazione a destra","Destinazione a sinistra","Destinazione davanti","Numero {n}"],pl:["Cel po prawej stronie","Cel po lewej stronie","Cel na wprost","Numer {n}"],ro:["Destinația este pe dreapta","Destinația este pe stânga","Destinația este în față","Numărul {n}"],lt:["Tikslas dešinėje","Tikslas kairėje","Tikslas priekyje","Numeris {n}"],bg:["Целта е отдясно","Целта е отляво","Целта е отпред","Номер {n}"],tr:["Varış noktası sağda","Varış noktası solda","Varış noktası ileride","Numara {n}"],uk:["Пункт призначення праворуч","Пункт призначення ліворуч","Пункт призначення попереду","Номер {n}"]};
let arrM=null,arrK="",arrB="",arrT=0;
const arrNo=d=>{const x=/(?:^|\s)(\d{1,5}\s?[a-zA-Z]?(?:[-/]\d{1,4}[a-zA-Z]?)?)$/.exec(String(d&&d.n||"").trim());return x&&/[^\d\s]/.test(d.n.slice(0,x.index))?x[1]:""};
function arrSide(r,b){const s=N.snap(r,b,Math.max(0,r.len-450));if(s.off<5)return 2;const a=N.at(r,Math.max(0,s.along-12)),q=(N.bearing(s.p,b)-a.dir+540)%360-180;return Math.abs(q)<35?2:q>0?0:1}
const inPoly=(p,g)=>{let c=false;for(let i=0,j=g.length-1;i<g.length;j=i++)if(g[i][1]>p[1]!==g[j][1]>p[1]&&p[0]<(g[j][0]-g[i][0])*(p[1]-g[i][1])/(g[j][1]-g[i][1])+g[i][0])c=!c;return c};
function arrFind(b){let best=null,bd=22;for(const f of map.querySourceFeatures("openmaptiles",{sourceLayer:"building"})){const g=f.geometry,P=g.type==="Polygon"?[g.coordinates]:g.type==="MultiPolygon"?g.coordinates:[];for(const q of P){const o=q[0];if(!o||N.dist(o[0],b)>400)continue;let d=1e9;if(inPoly(b,o))d=0;else d=N.snap({pts:o,cum:o.map((_,i)=>i)},b).off;const same=best&&d===bd;if(d<bd||same&&o.length>best.q[0].length){bd=d;best={q,h:+(f.properties||{}).render_height||6}}}}return best}
function arrOff(){arrK=arrB="";$("arrv").hidden=true;if(arrM){arrM.remove();arrM=null}if(ready&&map.getSource("arrb"))map.getSource("arrb").setData({type:"FeatureCollection",features:[]})}
function arrive(left){
  const r=route;if(!r||!dest||via||left>400){if(arrK)arrOff();return}
  const b=dest.main||dest.p,k=r.at+"|"+b;if(arrK!==k){arrOff();arrK=k;arrive.s=arrSide(r,b)}
  const X=ARX[I.cur]||ARX.en,no=arrNo(dest),sd=arrive.s,e=$("arrv");
  if(e.hidden||e.dataset.k!==k){e.dataset.k=k;e.hidden=false;e.innerHTML=`<svg viewBox="0 0 64 64"><path d="${sd===0?"M8 32h42M34 14l18 18-18 18":sd===1?"M56 32H14M30 14 12 32l18 18":"M32 56V14M14 30l18-18 18 18"}"/></svg><div><b>${esc(X[sd])}</b><span>${esc([dest.n,dest.s].filter(Boolean).join(", "))}</span></div>${no?`<i>${esc(no)}</i>`:""}`}
  if(!said.arr&&left<170){said.arr=1;say(X[sd]+"."+(no?" "+X[3].replace("{n}",no)+".":""))}
  if(!ready||arrB===k||Date.now()-arrT<900)return;arrT=Date.now();
  if(!map.getSource("arrb")){map.addSource("arrb",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    map.addLayer({id:"arrb-f",type:"fill",source:"arrb",paint:{"fill-color":"#ffc917","fill-opacity":.55}});map.addLayer({id:"arrb-l",type:"line",source:"arrb",layout:{"line-join":"round"},paint:{"line-color":"#ff7a00","line-width":5}});
    map.addLayer({id:"arrb-3",type:"fill-extrusion",source:"arrb",paint:{"fill-extrusion-color":"#ffc917","fill-extrusion-height":["+",["get","h"],.8],"fill-extrusion-opacity":.92}})}
  map.setLayoutProperty("arrb-3","visibility",satOn||!D3?"none":"visible");
  if(!arrM){const el=document.createElement("div");el.className="arrm";el.textContent=no||"★";arrM=new maplibregl.Marker({element:el,anchor:"bottom",offset:[0,-14]}).setLngLat(b).addTo(map)}
  const f=arrFind(b);if(f){arrB=k;map.getSource("arrb").setData({type:"Feature",properties:{h:f.h},geometry:{type:"Polygon",coordinates:f.q}})}}
function voice(m,d){
  if(vm==="rep"&&!HM||HM&&HM.quiet>Date.now()&&d>120)return;const bs=vm==="basic"&&!HM,b1=bs?brief1(m):"";if(bs&&!b1)return;
  const v=Math.max(me.v,5),k=m.i,q=said[k]||(said[k]={});if(m.type===27){if(d<=Math.max(28,v*3)&&!q.n){q.n=q.m=q.f=1;say(b1||m.verbal_pre_transition_instruction||m.instruction,{p:0,ttl:3000,k:"turn"})}return}
  const hv=truck.kind!=="car",near=Math.max(hv?70:45,v*(hv?9:7)),mid=Math.max(hv?v>11?900:400:250,v*(hv?42:28)),far=v>(hv?14:19)&&(!bs||hv)?0:0,al=b1||m.verbal_transition_alert_instruction||m.instruction;
  const o={p:0,ttl:15000,k:"turn"},r=route,now=b1||m.verbal_pre_transition_instruction||m.instruction;
  // Αν στο μεταξύ έφτασα κοντά, λέει κατευθείαν τη στροφή. Αν την πέρασα, σωπαίνει
  const tell_=ahead_(r,m.at,x=>{if(x<=near){if(q.n)return"";q.n=1;return now}return I.say(x)+": "+al+laneSay(m)},-5);
  if(d<=near){if(!q.n){q.m=q.f=1;say(ahead_(r,m.at,()=>{if(q.n)return"";q.n=1;return now},-5),o)}}
  else if(d<=mid){if(!q.m){q.m=q.f=1;if(d>near*1.6)say(tell_,o)}}
  else if(far&&d<=far&&!q.f){q.f=1;if(d>mid*1.5)say(tell_,o)}
}
const STAY=/^(hard|bridge|narrow|gate|fits|noturn|shower|noshower|notruck|theft|bopen)$/;
// Άλλο ρεύμα: η αναφορά έγινε από όχημα που πήγαινε ανάποδα από μένα
const other=r=>r.d!=null&&me.v>2&&!STAY.test(r.type)&&!/^park/.test(r.type)&&Math.abs((r.d-(me.dir||0)+540)%360-180)>100;
// Καμία ειδοποίηση πριν από το τελευταίο χιλιόμετρο, ούτε στη φωνή ούτε στην οθόνη. Χωρίς εξαιρέσεις
const REACH=1000,nearT=()=>REACH;
function hazards(){
  let b=null;const reach=REACH;
  for(const r of mode==="nav"&&nlR.length?[...reps,...nlR]:reps){if(r.nl){const d=r.at-along;if(d<-20||d>Math.min(reach,nearT(r)))continue;if(!b||d<b.d&&d>15)b={r,d:Math.max(20,d)};continue}if(!live(r)||r.type==="fits"||r.type==="hard"||r.type==="noover"&&!Q.big(truck)||r.type==="noturn"&&(mode!=="nav"||!turnHit(r,route))||/^(park|gate|shower|noshower)/.test(r.type)&&mode==="nav"||other(r))continue;let d;
    if(mode==="nav"){const s=N.snap(route,r.p,along,along+reach);if(s.off>(STAY.test(r.type)?70:45))continue;d=s.along-along;if(d<15||d>nearT(r))continue}
    else{d=N.dist(me.p,r.p);if(d>nearT(r)||/^(park|gate|shower|noshower)/.test(r.type))continue; // χωρίς προορισμό: ό,τι είναι μπροστά, προς τα εκεί που πάω
      if(me.v>3){const q=Math.abs((N.bearing(me.p,r.p)-me.dir+540)%360-180);if(q>(d<400?75:45))continue}else if(d>3000)continue}
    if(!b||d<b.d)b={r,d}}
  if(mode==="nav")for(const o of onB){const d=o.at-along;if(d>15&&d<reach&&(!b||d<b.d))b={ban:o,d}}
  $("warn").hidden=!b||!$("junc").hidden&&b.d>N.next(route,along).at-along+1000;if(!b)return;
  const x=b.ban||b.r,c=b.ban?Q.why(b.ban.l,truck):b.r.nl?b.r.x:t(b.r.type)+sText(b.r)+(b.r.h&&b.r.type==="bridge"?" "+I.num(b.r.h.toFixed(2))+" "+t("m"):""),bad=b.ban?t("nopass"):b.r.type==="bridge"&&b.r.h<truck.height+.05?t("nofit"):b.r.type==="noturn"||b.r.type==="notruck"&&blocks(b.r)?t("nopass"):"",id=x.id||"b"+x.i;
  const cap=c[0].toUpperCase()+c.slice(1);$("warn").className=bad||/bridge|closed|narrow|accident|noturn|notruck/.test(b.r?b.r.type:"bridge")?"":"soft";
  $("warn").innerHTML=(b.ban?'<svg viewBox="0 0 24 24"><path d="M12 3 2 20h20zM12 10v4M12 17v.1"/></svg>':T[b.r.type][2])+`<div><b>${esc(t("ind",{c:cap,d:I.km(b.d)}))}</b>${bad?`<span>${esc(bad)}</span>`:""}</div>`;
  // Μία φορά από μακριά, και ξανά λίγο πριν
  if((mode==="nav"||mode==="map"&&me.v>3)&&b.d>60&&b.d<=REACH&&(!warned[id]||warned[id]>1500&&b.d<Math.max(500,me.v*25))){const again=warned[id]>1500;warned[id]=again?1:Math.max(1,b.d);if(mode==="map"||b.r)ting();{const say1=d=>t("warn")+". "+t("ind",{c:cap,d:I.say(d)})+(bad?". "+bad:"")+".",T0=Date.now(),D0=b.d;say(mode==="nav"&&route?ahead_(route,along+b.d,say1,40):()=>{const d=D0-me.v*(Date.now()-T0)/1000;return d<40?"":say1(d)},{ttl:15000,k:"w"+id})}}
}
/* δρόμοι που δεν χωράει το όχημα */
const CELL=.15,cs={},csT={},FRESH=3*864e5,want=[];let bad=0,lastCell=0,busy=false,onB=[],coolB=0;
const OV=["https://ovp.dresel.systems/api/interpreter","https://overpass.private.coffee/api/interpreter"];let ov=0;
/* Οι χάρτες δίνουν λίγες θέσεις σε κάθε κινητό. Ό,τι ζητάει ο οδηγός περνάει μπροστά, ό,τι γίνεται στο παρασκήνιο περιμένει, ένα ένα.
   p: -1 μπλεγμένος οδηγός, ρωτάει και όποιον ξεκουράζεται, 0 το πάτησε ο οδηγός, 1 για την οδήγηση τώρα, 2 παρασκήνιο */
const ovQ=[];let ovN=0,ovB=0,ovC=S.get("ovc",[0,0]).map(x=>x-Date.now()>36e5?0:x),ovF=[0,0];
function ovRun(){ovQ.sort((a,b)=>a.p-b.p||a.n-b.n);for(let i=0;i<ovQ.length;i++){const x=ovQ[i];if(!(x.p>0?ovN<2&&ovB<(x.p>1?1:2):ovN<4))continue;ovQ.splice(i--,1);ovN++;if(x.p>0)ovB++;x.go().finally(()=>{ovN--;if(x.p>0)ovB--;ovRun()})}}
let ovI=0;const over=(q,ms,p=1)=>new Promise((ok,bad)=>{ovQ.push({p,n:ovI++,go:async()=>{let er;
  // Όποιος μας είπε «είμαι γεμάτος» μένει ήσυχος, κάθε φορά και περισσότερο. Αν τον ξαναρωτάμε αμέσως, μπλοκάρει το κινητό για ώρες
  const L=[ov,(ov+1)%OV.length].filter(k=>p<0||ovC[k]<=Date.now());if(!L.length)er=Error("busy");
  for(const k of L)try{const j=await http(OV[k],"data="+encodeURIComponent(q),ms);ov=k;ovF[k]=0;return ok(j)}catch(e){er=e;if(navigator.onLine===false)break;if(e.code===400)break;ovF[k]=Math.min(ovF[k]+1,5);ovC[k]=Date.now()+[1,3,10,30,60][ovF[k]-1]*60000;S.set("ovc",ovC)}
  bad(er)}});ovRun()});
const idb=new Promise(ok=>{try{const r=indexedDB.open("tw",1);r.onupgradeneeded=()=>r.result.createObjectStore("cells");r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch{ok(null)}});
const dget=async k=>{const d=await idb;return d?new Promise(ok=>{const q=d.transaction("cells").objectStore("cells").get(k);q.onsuccess=()=>ok(q.result);q.onerror=()=>ok(null)}):null},dput=async(k,v)=>{const d=await idb;if(d)try{d.transaction("cells","readwrite").objectStore("cells").put(v,k)}catch{}};
function cells(pts){
  const add=(x,y)=>{const k=x+"_"+y;if(!cs[k]&&!want.includes(k))want.push(k)};
  if(pts)pts.forEach(p=>add(Math.floor(p[0]/CELL),Math.floor(p[1]/CELL)));
  else{if(!map||map.getZoom()<11)return;want.length=0;const b=map.getBounds(),x0=Math.floor(b.getWest()/CELL),x1=Math.floor(b.getEast()/CELL),y0=Math.floor(b.getSouth()/CELL),y1=Math.floor(b.getNorth()/CELL);if((x1-x0+1)*(y1-y0+1)>9)return;for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)add(x,y)}
  pump();
}
/* Ό,τι αλλάζει στον δρόμο να αλλάζει και εδώ: όσο μένει ανοιχτή η εφαρμογή, κάθε κομμάτι του χάρτη που πάλιωσε ζητιέται ξανά.
   Το παλιό μένει στην οθόνη ώσπου να έρθει το καινούργιο */
function csOld(){const n=Date.now();for(const k in csT){if(!cs[k])delete csT[k];else if(n-csT[k]>FRESH&&!want.includes(k)){csT[k]=n-FRESH+36e5;want.push(k)}}pump()}
setInterval(()=>{if(!document.hidden&&navigator.onLine!==false)csOld()},6e5);
/* Τα επίσημα όρια της Ολλανδίας, μία φορά την εβδομάδα, για όλη τη χώρα: δουλεύουν και χωρίς ίντερνετ */
let nwT=0,nwB=0,nwA=0;
async function nwbLoad(){if(nwB||!truck||truck.kind==="car"||!me||document.hidden||Date.now()<nwT)return;if(Rules.country(me.p)!=="NL"&&!(route&&[.25,.5,.75,1].some(f=>Rules.country(N.at(route,route.len*f).p)==="NL"))){nwT=Date.now()+6e4;return}
  nwB=1;try{let x=await dget("nwb");if(x&&!nwA){cs.nwb=x.w;nwA=1;drawBans();onBans()}
    if(!x||Date.now()-x.t>7*864e5){if(navigator.onLine===false)throw Error("net");const w=[];for(const L of Q.NWB)for(let i=0;i<20000;i+=2000){const j=await http(Q.nwbUrl(L[0],i,2000));if(!j||!Array.isArray(j.features))throw Error("busy");for(const y of Q.nwb(j,L))w.push(y);if(j.features.length<2000)break}
      // Άδεια απάντηση δεν σβήνει ό,τι ξέρουμε
      if(!w.length||x&&w.length<x.w.length/2)throw Error("busy");dput("nwb",{t:Date.now(),w});cs.nwb=w;nwA=1;drawBans();onBans()}
    nwT=Date.now()+36e5}catch{nwT=Date.now()+18e5}nwB=0}
setInterval(nwbLoad,9000);
async function pump(){
  if(busy||!want.length||!truck||Date.now()<coolB)return;busy=true;const k=want.shift();
  try{let c=await dget(k);if(!c||c.q!==4||Date.now()-c.t>FRESH){const[x,y]=k.split("_").map(Number);try{const j=await over(Q.roads(y*CELL,x*CELL,(y+1)*CELL,(x+1)*CELL),35000,mode==="nav"?2:1);if(j.remark)throw Error("busy");c={t:Date.now(),q:4,w:Q.pack(j.elements)};dput(k,c);bad=0}catch(e){bad=Math.min(bad+1,5);coolB=Date.now()+bad*60000;setTimeout(()=>{if(mode!=="nav")cells()},bad*60000+500);if(!c)throw e}}
    cs[k]=c.w;csT[k]=Math.max(c.t,Date.now()-FRESH+36e5);{const K=Object.keys(cs).filter(x=>/^-?\d+_-?\d+$/.test(x));if(K.length>36&&me){const f=x=>{const[a,b]=x.split("_").map(Number);return Math.hypot((a+.5)*CELL-me.p[0],((b+.5)*CELL-me.p[1])*1.6)};K.sort((a,b)=>f(b)-f(a)).slice(0,K.length-30).forEach(x=>delete cs[x])}}drawBans();onBans()}catch{}
  busy=false;pump();
}
function sign(id,l){
  if(map.hasImage(id))return;const c=document.createElement("canvas");c.width=c.height=96;const x=c.getContext("2d");
  x.fillStyle="#fff";x.beginPath();x.arc(48,48,46,0,7);x.fill();x.strokeStyle="#d7261e";x.lineWidth=12;x.beginPath();x.arc(48,48,38,0,7);x.stroke();x.fillStyle="#15181a";
  const dst=l.k==="dest"||l.k==="time";if(l.k==="art"||dst&&truck.kind==="truck"||l.k==="ban"&&truck.kind==="truck"){x.fillRect(15,33,42,24);x.beginPath();x.moveTo(60,38);x.lineTo(71,38);x.lineTo(79,48);x.lineTo(79,57);x.lineTo(60,57);x.fill();for(const a of[25,37,66]){x.beginPath();x.arc(a,62,5.5,0,7);x.fill()}if(l.k==="art"){x.fillRect(55,54,8,4)}
    if(dst){x.fillStyle="#fff";x.fillRect(20,68,56,26);x.strokeStyle="#15181a";x.lineWidth=3;x.strokeRect(20,68,56,25);x.fillStyle="#15181a";x.beginPath();if(l.k==="time"){x.arc(48,80,8,0,7);x.stroke();x.fillRect(47,74,3,7);x.fillRect(47,79,7,3)}else{x.moveTo(40,74);x.lineTo(56,74);x.lineTo(48,88);x.fill()}}}
  else if(l.k==="ban"||dst){if(truck.kind==="bus"){x.fillRect(20,34,56,26);x.fillStyle="#fff";for(let i=0;i<4;i++)x.fillRect(25+i*12.5,39,9,8);x.fillStyle="#15181a"}else{x.fillRect(19,33,35,25);x.beginPath();x.moveTo(57,40);x.lineTo(69,40);x.lineTo(77,50);x.lineTo(77,58);x.lineTo(57,58);x.fill()}for(const a of[31,65]){x.beginPath();x.arc(a,62,6.5,0,7);x.fill()}}
  else if(l.k==="tun"){x.font="800 44px system-ui,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(l.v,48,51)}
  else if(l.k==="adr"){x.fillStyle="#e8590c";x.fillRect(24,36,48,24)}
  else{const t=l.v==null?"!":String(l.v).replace(".",",")+(l.k==="w"||l.k==="ax"?"t":"");x.textAlign="center";x.textBaseline="middle";x.font="800 "+(t.length>3?25:31)+"px system-ui,sans-serif";x.fillText(t,48,50);const tri=(a,b,r)=>{x.save();x.translate(a,b);x.rotate(r);x.beginPath();x.moveTo(-7,0);x.lineTo(7,0);x.lineTo(0,8);x.fill();x.restore()};if(l.k==="h"){tri(48,17,0);tri(48,80,Math.PI)}if(l.k==="b"){tri(15,48,-Math.PI/2);tri(81,48,Math.PI/2)}if(l.k==="l"){x.fillRect(28,68,40,4)}if(l.k==="ax"){x.fillRect(30,70,36,4);x.fillRect(27,64,6,16);x.fillRect(63,64,6,16)}}
  map.addImage(id,x.getImageData(0,0,96,96));
}
function drawBans(){
  bans=[];const seen={};for(const k in cs)for(const w of cs[k]){if(seen[w.i])continue;seen[w.i]=1;const l=Q.limit(w.t,truck||DEF);if(l){let a=180,b=90,c=-180,d=-90;for(const p of w.g){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])}bans.push({i:w.i,l,g:w.g,x:[a,b,c,d]})}}
  if(!ready)return;
  map.getSource("bans").setData({type:"FeatureCollection",features:bans.map(b=>{const id="s"+b.l.k+(b.l.k==="time"?"":b.l.v||"")+(b.l.k==="ban"?truck.kind:"");const sg=!(b.l.k==="tun"&&!b.l.stop);if(sg)sign(id,b.l);return{type:"Feature",properties:{i:b.i,stop:b.l.stop,sg,icon:id,o:b.l.k==="h"?1:/^(ban|art)$/.test(b.l.k)?0:b.l.stop?1:3,why:Q.why(b.l,truck||DEF)},geometry:{type:"LineString",coordinates:b.g}}})});
}
// Απαγορεύσεις που πέφτουν πάνω στη διαδρομή
function onBans(){findBans();fitRun()}
/* Δεν χωράω μπροστά: το λέω, λέω γιατί, και ψάχνω άλλο δρόμο. Αν δεν υπάρχει άλλος, το λέω κι αυτό, μία φορά και άλλη μία κοντά */
let fitS={};
function fitRun(){if(mode!=="nav"||!route||!hvy()||sim||offN||!dest)return;const now=Date.now();if(fitS.d!==dest.n+dest.p)fitS={d:dest.n+dest.p};if(fitS.busy&&now-fitS.busy>45000)fitS.busy=0;
  if(fitS.busy)return;const f=Fit.next(onB,along,fitS);if(!f){if(!wideRun())deadRun();return}const o=f.o,y=Fit.lead(o.l)+": "+Q.why(o.l,truck);
  if(f.act==="none"||f.act==="warn"){(fitS[o.i]=fitS[o.i]||{}).said=f.d;const z=y+", "+I.km(f.d)+"."+(f.act==="none"?" "+Fit.x(4)+".":"");ting();say(y+", "+I.say(f.d)+"."+(f.act==="none"?" "+Fit.x(4)+".":""));toast(z);return}
  if(now-lastRe<(f.act==="far"?15000:4000))return;lastRe=now;fitS[o.i]={t:now};fitS.n=(fitS.n||0)+1;fitS.busy=now;const S=fitS,was=route;shutAdd(dest,[o.m]);
  if(f.act==="try"){ting();say(y+". "+Fit.x(2)+".");toast(y+". "+Fit.x(2))}else toast(t("calc"));
  calc(dest,true).catch(()=>{}).then(()=>{S.busy=0;if(S!==fitS||mode!=="nav"||!route)return;
    // Δεν ήρθε απάντηση (ίντερνετ, γεμάτη υπηρεσία): αυτό δεν είναι «δεν υπάρχει άλλος δρόμος». Ξαναδοκιμάζει σε λίγο, ως τρεις φορές
    if(calc.fail&&route===was&&(S.f=(S.f||0)+1)<=3){delete S[o.i];S.n=Math.max(0,(S.n||1)-1);S.busy=Date.now()-25000;return}if(route!==was&&!onB.some(b=>b.i===o.i)){if(f.act==="try"){say(Fit.x(3)+".");toast(Fit.x(3))}}else onBans()})}
/* Στενός μονόδρομος ή χωριό που δεν ξέρω αν χωράει: το λέει ως ένα χιλιόμετρο πριν, και ο οδηγός αποφασίζει. Με ένα πάτημα ψάχνει άλλο δρόμο */
function wideRun(){const w=route&&route.wd;if(!w||!(truck.length>Wide.LONG))return false;const L=[...w.vil.filter(g=>!g.sure&&g.b-g.a>=500&&!w.one.some(o=>o.a-g.a<150&&o.a>=g.a-20)).map(g=>({k:"v",a:g.a,b:g.b,x:Wide.x(2)})),...w.one.map(o=>({k:"o",a:o.a,b:o.b,x:o.w?Wide.x(1,{v:I.num(Math.round(o.w*10)/10)}):Wide.x(0)}))].sort((a,b)=>a.a-b.a);
  const T=fitS.w=fitS.w||[],o=L.find(o=>o.a-along>60&&o.a-along<=REACH&&!T.some(p=>N.dist(p,N.at(route,o.a).p)<60));if(!o)return false;const p=N.at(route,o.a).p,m=N.at(route,(o.a+Math.min(o.b,route.len-30))/2).p;T.push(p);if(o.k==="v")for(const y of L)if(y.k==="o"&&y.a>=o.a&&y.a-o.a<400)T.push(N.at(route,y.a).p);
  ting();say(o.x+", "+I.say(o.a-along)+".");ask2(o.x+". "+I.km(o.a-along),Wide.x(3),Wide.x(4),()=>{if(mode!=="nav"||!dest)return;const was=route,S=fitS;S.busy=lastRe=Date.now();shutAdd(dest,[m]);toast(t("calc"));calc(dest,true).catch(()=>{}).then(()=>{S.busy=0;const y=Fit.x(route&&route!==was&&N.snap(route,m).off>25?3:4);say(y+".");toast(y)})},null,25000);return true}
// Αδιέξοδο στον προορισμό: ρωτάει μία φορά, το λέει ένα χιλιόμετρο πριν
let deadB=0;async function deadRun(){if(!Q.big(truck)||!route)return;const r=route,k=dest.n+dest.p;if(fitS.dead===undefined){if(deadB||r.len-along>15000)return;deadB=1;try{const e=r.pts[r.pts.length-1],bk=BK.around(e,350),j=bk?{elements:bk}:await over(Fit.deadQ(e),20000);if(j.remark&&!(j.elements||[]).length)throw Error("busy");if(fitS.d===k)fitS.dead=Fit.dead(j.elements||[],e,(g,p)=>snapG(g,p).o)}catch{if(fitS.d===k){fitS.dn=(fitS.dn||0)+1;if(fitS.dn>2)fitS.dead=null}}setTimeout(()=>{deadB=0},8000);return}
  if(fitS.dead===true&&!fitS.ds&&r.len-along<900){fitS.ds=1;const x=Fit.x(6)+".";say(x);toast(x)}}
// Αν ξεκίνησε πριν τελειώσει ο έλεγχος, ο δρόμος με απαγόρευση πρέπει και πάλι να κοπεί
setInterval(()=>{if(mode==="nav"&&route&&!document.hidden)try{onBans()}catch(e){}},8000);
const hvy=()=>!!truck&&truck.kind!=="car";
const shutAdd=(to,P)=>{const k=to.n+to.p;if(shut.d!==k){const o=shut.d===""?[...shut]:[];shut=o;shut.d=k}for(const p of P)if(!shut.some(q=>N.dist([q.lon,q.lat],p)<8))shut.push({lat:+p[1].toFixed(6),lon:+p[0].toFixed(6)})};
// Οι πινακίδες φαίνονται πάντα, και στην πλοήγηση: ο οδηγός θέλει να ξέρει πού δεν μπαίνει
function signs(){}
function findBans(){onB=route?bansOn(route):[]}
/* Πόσο από έναν δρόμο με όριο πέφτει πάνω στη διαδρομή. Δεν φτάνει να ταιριάζουν οι άκρες του: η διαδρομή μπορεί να μπαίνει σε αυτόν από τη μέση.
   Δείγματα κάθε 25 μέτρα το πολύ· πρώτα ένα φτηνό πλέγμα γύρω από τη διαδρομή, και ακριβές μέτρημα μόνο όπου χρειάζεται */
const BG=3000,bgk=(x,y)=>x*4e6+y;
function bansGrid(R){if(R.bgr)return R.bgr;const K=new Set,put=p=>{const x=Math.round(p[0]*BG),y=Math.round(p[1]*BG);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)K.add(bgk(x+a,y+b))};for(let i=0;i<R.pts.length;i++){const p=R.pts[i],q=R.pts[i+1];put(p);if(!q)break;const n=Math.ceil(((R.cum?R.cum[i+1]-R.cum[i]:N.dist(p,q))||0)/15);for(let k=1;k<n;k++)put([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n])}return R.bgr=K}
function bansRun(R,G){let W=0;const D=[0];for(let i=1;i<G.length;i++){W+=N.dist(G[i-1],G[i]);D.push(W)}const st=Math.max(25,W/240),P=[{p:G[0],m:0}];for(let i=1;i<G.length;i++){const l=D[i]-D[i-1],n=Math.max(1,Math.ceil(l/st));for(let k=1;k<=n;k++)P.push({p:[G[i-1][0]+(G[i][0]-G[i-1][0])*k/n,G[i-1][1]+(G[i][1]-G[i-1][1])*k/n],m:D[i-1]+l*k/n})}
  const K=bansGrid(R);let best=null,cur=null;for(const x of P){let s=null;if(K.has(bgk(Math.round(x.p[0]*BG),Math.round(x.p[1]*BG)))){s=N.snap(R,x.p);if(s.off>10)s=null}
    if(s&&cur&&Math.abs(Math.abs(s.along-cur.e.along)-(x.m-cur.em))<=30+(x.m-cur.em)*.5){cur.e=s;cur.em=x.m;cur.q=x.p;cur.S.push(s)}else cur=s?{s,e:s,sm:x.m,em:x.m,p:x.p,q:x.p,S:[s]}:null;
    if(cur&&(!best||cur.em-cur.sm>best.em-best.sm))best=cur}
  return best?{s:best.s,e:best.e,h:best.S[best.S.length>>1],p:best.p,q:best.q,O:best.em-best.sm,W}:null}
function bansOn(R){const onB=[];let a=180,b=90,c=-180,d=-90;for(const p of R.pts){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])}
  for(const w of bans){const thru=!w.l.stop&&!w.l.adv&&(w.l.k==="dest"||w.l.k==="time"||!!w.l.thru);if(!w.l.stop&&!thru)continue;let x0=180,y0=90,x1=-180,y1=-90;for(const p of w.g){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}if(x1<a-.001||x0>c+.001||y1<b-.001||y0>d+.001)continue;
    // Πού πέφτει ο δρόμος πάνω στη διαδρομή δεν αλλάζει: το μετράω μία φορά. Αλλιώς σε μακριά διαδρομή το κινητό κόλλαγε για λίγο κάθε 8 δευτερόλεπτα
    const M=R.bs||(R.bs=new WeakMap);let g=M.get(w.g);if(g===undefined){g=bansRun(R,w.g);M.set(w.g,g)}
    if(!g)continue;const{s,e,h}=g,L=Math.abs(e.along-s.along);
    // Δρόμος που απλώς περνάει από κάτω ή από πάνω δεν μετράει: πρέπει να πηγαίνει μαζί με τη διαδρομή μου, ολόκληρος ή για 80 μέτρα και πάνω
    const A=Math.abs((N.bearing(g.p,g.q)-h.dir+360)%180);if(w.l.d&&(e.along>s.along?1:-1)!==w.l.d)continue;if(L<6||!(g.O>=g.W*.6||g.O>=80&&L>=60)||Math.min(A,180-A)>28)continue;
    if(w.l.k==="h"&&w.l.v<4&&(R.mans.filter(m=>m.at<=h.along).pop()||{}).highway)continue;
    onB.push({i:w.i,l:w.l,at:Math.min(s.along,e.along),to:Math.max(s.along,e.along),m:N.at(R,(s.along+e.along)/2).p,thru})}return goesThru(R,onB)}
// «Εκτός τοπικής κυκλοφορίας»: μπαίνω μόνο αν φορτώνω, ξεφορτώνω ή ξεκινάω εκεί. Για να περάσω απλώς από μέσα δεν επιτρέπεται, και πολλές ζώνες έχουν κάμερα
function goesThru(R,L){if(!L.some(o=>o.thru))return L;const E=[0,R.len,...stops_().map(v=>N.snap(R,v.p)).filter(x=>x.off<200).map(x=>x.along)],Z=L.filter(o=>o.thru).sort((a,b)=>a.at-b.at),G=[];for(const o of Z){const g=G[G.length-1];if(g&&o.at-g.b<800){g.b=Math.max(g.b,o.to);g.o.push(o)}else G.push({a:o.at,b:o.to,o:[o]})}
  const bad=new Set;for(const g of G)if(!E.some(e=>e>g.a-2500&&e<g.b+2500))for(const o of g.o){if(o.l.k==="time"){const h=Q.timeHit(o.l.v,new Date(Date.now()+Math.max(0,o.at-(mode==="nav"&&R===route?along:0))/Math.max(1,R.len)*(R.time||0)*1000));if(h!==true)continue}bad.add(o)}return L.filter(o=>!o.thru||bad.has(o))}
/* Ζώνες χαμηλών ρύπων: ποιο κομμάτι της διαδρομής περνάει από μέσα */
function lezRuns(R,els){const out=[];for(const e of els){const g=e.tags||{};if(g.boundary!=="low_emission_zone")continue;const S=[];let a=180,b=90,c=-180,d=-90;for(const w of e.type==="relation"?(e.members||[]).filter(m=>m.type==="way"&&m.geometry):[e]){const P=(w.geometry||[]).filter(Boolean);for(let i=0;i<P.length;i++){const p=P[i];a=Math.min(a,p.lon);c=Math.max(c,p.lon);b=Math.min(b,p.lat);d=Math.max(d,p.lat);if(i)S.push([P[i-1].lon,P[i-1].lat,p.lon,p.lat])}}if(S.length<3)continue;
    const inn=p=>{if(p[0]<a||p[0]>c||p[1]<b||p[1]>d)return false;let k=false;for(const s of S)if((s[1]>p[1])!==(s[3]>p[1])&&p[0]<(s[2]-s[0])*(p[1]-s[1])/(s[3]-s[1])+s[0])k=!k;return k};
    let r=null;for(let m=0;;m=Math.min(R.len,m+100)){const i=inn(N.at(R,m).p);if(i){if(r)r.b=m;else{r={a:m,b:m,n:g.name||g.ref||"",z:/zero|emissievrij|nul.?emissie|zfe-zti/i.test((g.name||"")+(g.ref||""))};out.push(r)}}else r=null;if(m>=R.len)break}}return out}
const lezNo=z=>z.z||((truck&&truck.eu)||6)<6;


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
  const top=KIND[truck.kind].top,L=[j.trip,...(j.alternates||[]).map(a=>a.trip)].filter(x=>x&&x.legs).map(trip=>{let T=0,H=0;for(const l of trip.legs)for(const m of l.maneuvers){m.time=Math.max(m.time||0,(m.length||0)/top*3600);T+=m.time;if(m.highway)H+=m.time}return{trip,T,s:T+(truck.kind==="car"?1.2:2)*(T-H)}});
  const fast=Math.min(...L.map(x=>x.T));return L.filter(x=>x.T<=fast*1.5&&x.T<=fast+3600).sort((a,b)=>a.s-b.s);
}
/* εναλλακτικές διαδρομές: ως τρεις, η καθεμιά πραγματικά διαφορετική και χωρίς γνωστό εμπόδιο */
const differs=(r,o)=>{let n=0;for(let i=0;i<60;i++)if(N.snap(o,N.at(r,r.len*(i+.5)/60).p).off>120)n++;return n>=7};
function altAdd(L){for(const x of L){if(alts.length>2)break;const r=x.r||N.build(x.trip);if(alts.some(a=>!differs(r,a.r)&&!differs(a.r,r))||alts.length&&(r.time>alts[0].r.time*1.6+600||reps.some(k=>turnHit(k,r))))continue;alts.push({trip:x.trip,r})}}
const roadsOf=r=>{const L={};for(const m of r.mans)for(const n of(m.street_names||[]).filter(n=>/^[A-ZΑ-Ω]{1,3}[ -]?\d{1,4}[a-z]?$/.test(n)).slice(0,2))L[n]=(L[n]||0)+(m.end-m.at||0);return Object.keys(L).sort((a,b)=>L[b]-L[a])};
function drawAlts(){if(!ready)return;map.getSource("alts").setData({type:"FeatureCollection",features:mode==="plan"?alts.map((a,i)=>({type:"Feature",properties:{i},geometry:{type:"LineString",coordinates:a.r.pts}})).filter((f,i)=>alts[i].trip!==(route&&route.raw)):[]})}
const tollOf=a=>a.tl===undefined||a.tk!==JSON.stringify([truck.kind,truck.weight,truck.ax,truck.eu])?(a.tk=JSON.stringify([truck.kind,truck.weight,truck.ax,truck.eu]),a.tl=More.tolls(a.r,truck,Rules.country)):a.tl;const eurA=n=>I.num(n<100?(Math.round(n*2)/2).toFixed(n<10?1:0):Math.round(n))+" €";
let altBusy=0;function altUI(){const b=$("p-alt"),wt=altBusy&&altBusy===routing&&alts.length>0&&alts.length<3,on=(alts.length>1||wt)&&!via&&mode==="plan"&&route;b.hidden=!on;if(on){const R=alts.map(a=>roadsOf(a.r));b.innerHTML=alts.map((a,i)=>{const own=R[i].filter(n=>!R.every(x=>x.includes(n))).slice(0,2),w=(own.length?own:R[i].slice(0,2)).join(" · ");return`<button data-i="${i}" aria-pressed="${a.trip===route.raw}"><b>${I.dur(a.r.time)}</b><span>${I.km(a.r.len)}${(x=>x&&x.sum>=.5?" · ≈"+eurA(x.sum):a.trip.summary&&a.trip.summary.has_toll?" · €":"")(tollOf(a))}</span><span>${esc(w)}</span></button>`}).join("")+(wt?`<i class="aw">${esc(t("searching"))}</i>`.repeat(3-alts.length):"")}drawAlts();size()}
function altPick(i){const a=alts[i];if(!a||!dest||mode!=="plan"||a.trip===route.raw)return;adopt(a.trip,a.r,dest);route.alt=true;shown()}
async function altMore(q,id){
  const c=q.costing,ok=()=>id===routing&&mode==="plan"&&route,mid=r=>[.3,.45,.6,.75].map(f=>{const p=N.at(r,r.len*f).p;return{lat:+p[1].toFixed(6),lon:+p[0].toFixed(6)}});
  // Η πρώτη είναι από εθνικές. Οι άλλες: λιγότερη εθνική, χωρίς διόδια, ή τελείως άλλος δρόμος
  const V=hvy()?[{use_highways:.5},{x:0},{use_tolls:truck.toll?.9:0},{x:1},{use_highways:.2}]:[{use_highways:.35},{x:0},{use_tolls:truck.toll?.9:0},{shortest:true}];
  altBusy=id;altUI();
  for(const v of V){if(alts.length>2)break;await nap(1100);if(!ok())return;
    try{const{alternates,...z}=q,{x,...o}=v;if(x!=null){if(!alts[x]||alts[x].r.len<8000)continue;z.exclude_locations=[...(z.exclude_locations||[]),...alts.slice(0,x+1).flatMap(a=>mid(a.r))].slice(0,50)}
      const j=await http(VAL+"route",JSON.stringify({...z,costing_options:{[c]:{...q.costing_options[c],...o}}}));if(!ok())return;const n=alts.length;tripsOf(j);for(const l of j.trip.legs)l.maneuvers=l.maneuvers.map(I.fixm);const y={trip:j.trip,r:noU(N.build(j.trip))};if(hvy()&&!await altOk(y.r))continue;if(!ok())return;altAdd([y]);if(alts.length>n){altUI();fitPlan()}}catch{}}
  if(altBusy===id){altBusy=0;if(ok())altUI()}
}
/* νταλίκα, φορτηγό, λεωφορείο: όχι στενάκια, όχι χωριά, όχι αναστροφή, όχι δρόμοι με απαγόρευση */
const VAL="https://valhalla1.openstreetmap.de/",nap=ms=>new Promise(r=>setTimeout(r,ms)),isU=m=>(m.type===12||m.type===13)&&!m.place;
const ordX=n=>More.x("ords").split(",")[n-1]||"";
// Ο χάρτης διορθώνει τον αριθμό της εξόδου, αν η διαδρομή μέτρησε και κάτι που δεν είναι έξοδος
function rbFix(r,m){const j=m.jr;if(!j||!j.xs||!(j.no>0)||j.no===m.roundabout_exit_count)return;m.roundabout_exit_count=j.no;const e=r.mans[r.mans.indexOf(m)+1];if(e&&e.type===27)e.roundabout_exit_count=j.no;rndSay(r,m)}
const RBX={el:"Στον κυκλικό κόμβο ακολούθησε την μπλε γραμμή",en:"At the roundabout, follow the blue line",nl:"Volg op de rotonde de blauwe lijn",de:"Im Kreisverkehr der blauen Linie folgen",fr:"Au rond-point, suis la ligne bleue",es:"En la rotonda, sigue la línea azul",it:"Alla rotonda segui la linea blu",pl:"Na rondzie jedź za niebieską linią",ro:"În sensul giratoriu, urmează linia albastră",lt:"Žiede sek mėlyną liniją",bg:"На кръговото следвай синята линия",tr:"Dönel kavşakta mavi çizgiyi izle",uk:"На кільці їдь за синьою лінією"},TOW={el:"προς",en:"towards",nl:"richting",de:"Richtung",fr:"direction",es:"hacia",it:"verso",pl:"kierunek",ro:"spre",lt:"link",bg:"към",tr:"yön",uk:"напрямок"};
function rndSay(r,only){for(let i=0;i<r.mans.length;i++){const m=r.mans[i];if(only&&m!==only)continue;if(m.type===26&&!(m.roundabout_exit_count>0)&&m.vx){const g=(m.street_names||[])[0]||((m.sign||{}).exit_toward_elements||[]).map(x=>x.text)[0]||(r.mans[i+1]&&(((r.mans[i+1].sign||{}).exit_toward_elements||[]).map(x=>x.text)[0]||(r.mans[i+1].street_names||[])[0]))||"",x=(RBX[I.cur]||RBX.en)+(g?", "+(TOW[I.cur]||"→")+" "+g:"")+".";m.instruction=m.verbal_pre_transition_instruction=m.verbal_transition_alert_instruction=x;continue}if(m.type!==26||!(m.roundabout_exit_count>0))continue;const o=ordX(m.roundabout_exit_count);if(!o)continue;const g=(m.street_names||[])[0]||((m.sign||{}).exit_toward_elements||[]).map(x=>x.text)[0]||"";
  m.instruction=m.verbal_pre_transition_instruction=m.verbal_transition_alert_instruction=More.x("ra1",{o})+".";const e=r.mans[i+1];if(e&&e.type===27)e.instruction=e.verbal_pre_transition_instruction=e.verbal_transition_alert_instruction=More.x("ra2",{o})+"."}return r}
function noU(r){rndSay(r);if(hvy())for(const m of r.mans)if(isU(m))m.instruction=m.verbal_transition_alert_instruction=m.verbal_pre_transition_instruction=More.x("nout")+".";return r}
// Πόσα μέτρα της διαδρομής είναι σε μικρούς δρόμους, μακριά από αφετηρία και προορισμό
async function tight(r){if(r.tg)return r.tg;const R=[],lo=400,hi=r.len-2500;for(const m of r.mans){if(m.highway||!(m.end>m.at))continue;const l=R[R.length-1];if(l&&m.at-l[1]<300)l[1]=m.end;else R.push([m.at,m.end])}
  const C=[];for(const[a,b]of R)for(let x=Math.max(a,lo);x<Math.min(b,hi);x+=70000)C.push([x,Math.min(b,hi,x+70000)]);const S=[];
  for(const[a,b]of C.filter(c=>c[1]-c[0]>150).sort((x,y)=>Math.min(x[0],r.len-x[1])-Math.min(y[0],r.len-y[1])).slice(0,4)){
    const P=[N.at(r,a).p];for(let i=0;i<r.pts.length;i++)if(r.cum[i]>a+1&&r.cum[i]<b-1)P.push(r.pts[i]);P.push(N.at(r,b).p);await nap(1100);
    const e=await http(VAL+"trace_attributes",JSON.stringify({encoded_polyline:N.encode(P),shape_match:"walk_or_snap",costing:KIND[truck.kind].cost,units:"kilometers",filters:{attributes:["edge.road_class","edge.use","edge.speed_limit","edge.begin_shape_index","edge.end_shape_index","shape"],action:"include"}}));
    const G=e.shape?N.decode(e.shape):P,cu=[a];for(let i=1;i<G.length;i++)cu[i]=cu[i-1]+N.dist(G[i-1],G[i]);
    for(const x of e.edges||[]){const small=/^(residential|service_other|unclassified)$/.test(x.road_class)||x.use==="living_street"||x.speed_limit>0&&x.speed_limit<=30&&!/^(motorway|trunk|primary)$/.test(x.road_class);if(!small||/ramp|turn_channel/.test(x.use||""))continue;const u=cu[x.begin_shape_index],v=cu[x.end_shape_index],l=S[S.length-1];if(!(v>u))continue;if(l&&u-l[1]<60&&u>=l[0])l[1]=v;else S.push([u,v])}}
  const L=S.filter(x=>x[1]-x[0]>120);return r.tg={L,m:L.reduce((s,x)=>s+x[1]-x[0],0)}}
async function altOk(r){if(r.mans.some(isU)||bansOn(r).length)return false;try{const b=alts[0]&&await tight(alts[0].r).catch(()=>null);return(await tight(r)).m<=(b?b.m:0)+300}catch{return false}}
// Απαγορεύσεις πάνω στα κομμάτια της διαδρομής που δεν είναι αυτοκινητόδρομος
const BK=Book.make({get:dget,put:dput,keep:k=>Q.keep(k),ask:(q,p)=>over(q,25000,p),file:TW.roads?f=>http(TW.roads+f,"",15000):null});
/* Ένα βιβλίο για όλους τους ελέγχους. Εδώ ρωτάει μόνο για τα επόμενα 30 χιλιόμετρα και το τέλος· τα υπόλοιπα τα παίρνει το chkRun στο παρασκήνιο */
async function rtBans(r,p=1){await BK.load(r);let er=null;for(let i=0;i<4&&!er;i++)try{if(!await BK.learn(r,r===route&&mode==="nav"?along:0,p,true))break}catch(e){er=e}rtPut(r);if(er)throw er}
function rtPut(r){if(r.bv===BK.ver)return;r.bv=BK.ver;const c=cs.rt||(cs.rt=[]),I=new Map(c.map((y,i)=>[y.i,i]));for(const w of BK.roads(r)){if(!Q.limit(w.t,truck||DEF))continue;const e={i:w.i,t:w.t,g:w.g};if(I.has(w.i))c[I.get(w.i)]=e;else c.push(e)}drawBans()}
/* Οι δρόμοι της διαδρομής, βαθμολογημένοι. Ό,τι δεν ελέγχθηκε κοστίζει: αλλιώς ο άγνωστος δρόμος θα κέρδιζε τον γνωστό */
// Έμαθε κάτι καινούργιο για τον δρόμο μπροστά, και δεν είναι καλό: ψάχνει ξανά παράκαμψη από εκεί που είναι. Ως πέντε φορές για έναν προορισμό
let lateD="",lateN=0,lateT=0,lateV="",tried=new Set;
function lateFix(r){if(!r||route!==r||rfB||altBusy&&mode==="plan"||HM||sim||!me||!dest||!hvy()||r.wd===undefined||r.wv!==BK.ver||mode==="nav"&&(offN||fitS.busy))return;const nav=mode==="nav",n=Date.now(),V=BK.ver+"|"+r.at;if(lateV===V||n-lateT<20000)return;lateV=V;
  // Στο σχέδιο δεν πειράζω δρόμο που διάλεξε ο ίδιος. Στον δρόμο αλλάζω μόνο για όρια και χωριά, όχι για κάθε στενό
  if(!nav&&r.alt)return;const F=faults({r,B:bansOn(r).filter(o=>o.at>80),U:[],g:{L:[]},w:r.wd}).filter(x=>!(x.v&&x.v.sure)&&!tried.has(x.k)&&(!nav||x.c>=2400&&x.at>along+400));if(!F.length||lateN>4)return;
  lateN++;lateT=n;const L="late: "+F.map(x=>x.k).join(" ");if(!nav&&calc.q){altBusy=routing;altUI();refine(calc.q,routing,dest,false,[]).catch(()=>{});RL.push(L);return}
  lastRe=n;calc(dest,true).then(()=>{RL.push(L);setTimeout(function w(k=0){if(rfB&&k<80)return setTimeout(()=>w(k+1),2000);if(mode==="nav"&&route&&!faults({r:route,B:bansOn(route).filter(o=>o.at>80),U:[],g:{L:[]},w:route.wd}).some(x=>F.some(y=>y.k===x.k))){toast(Fit.x(3));say(Fit.x(3)+".")}},3000)}).catch(()=>{})}
async function wideOf(r){if(r.wd!==undefined&&r.wv===BK.ver)return r.wd;await BK.load(r);r.wv=BK.ver;const E=BK.roads(r).map(w=>({tags:w.t,geometry:w.g.map(p=>({lon:p[0],lat:p[1]}))}));const g=trkOk&&trkOk.fit&&trkOk.l,dr=g?p=>snapG(g,p).o<18:null,w=Wide.score(E.length?Wide.runs(r,E,Wide.parts(r),dr):[],r,truck);w.un=Math.round(BK.known(r).m);w.hard=[];w.c+=Math.min(2400,w.un*.12);for(const h of hardList()){const s=N.snap(r,h.p);if(s.off<25&&s.along>150&&r.len-s.along>150&&(h.own||h.mine||h.ok>0)){w.c+=300*(1+Math.min(3,h.ok||0));w.spots.push(s.along);w.hard.push(s.along)}}return r.wd=w}
/* Διαδρομή που δεν ελέγχθηκε ολόκληρη: το λέει μία φορά, και συνεχίζει να ρωτάει όλο και πιο αραιά. Μόλις μάθει κάτι, ξανακοιτάει όρια, στενά και χωριά */
const chkOk=r=>!hvy()||!r||BK.known(r,r===route&&mode==="nav"?along:0).ok;let chkB=0,chkW=0,chkF=0,chkR=null,chkS="",chkT0=0;
function chkNote(){const i=notes.findIndex(n=>n.chk),bad=mode==="plan"&&route&&!chkOk(route)&&Date.now()-chkT0>9000;if(bad&&i<0){notes.push({o:0,x:Book.x()+".",hit:true,chk:1});drawNotes()}else if(!bad&&i>=0){notes.splice(i,1);drawNotes()}if(dest)fitBadge(dest)}
async function chkRun(){const r=route;if(!r||!hvy()||sim||mode!=="plan"&&mode!=="nav"||mode==="nav"&&!dest)return;const n=Date.now();if(chkR!==r){chkR=r;chkT0=n;chkF=0;chkW=n+(altBusy?6000:2500)}
  const a=mode==="nav"?along:0;if(mode==="nav"&&!HM&&n-chkT0>20000&&chkS!==dest.n+dest.p&&!BK.known(r,a,a+30000).ok){chkS=dest.n+dest.p;say(Book.x()+".");toast(Book.x())}
  chkNote();lateFix(r);if(chkB||n<chkW||altBusy&&mode==="plan"||navigator.onLine===false)return;chkB=1;
  try{await BK.load(r);const v=BK.ver,did=await BK.learn(r,a,1);chkF=0;chkW=Date.now()+(did?4000:60000);if(route===r&&(did||r.bv!==BK.ver)){rtPut(r);await wideOf(r);onBans();chkNote()}}catch{chkW=Date.now()+Book.WAIT[Math.min(chkF++,4)]*1000}chkB=0}
setInterval(()=>{chkRun().catch(()=>{chkB=0})},2000);
/* Παράκαμψη: από την καλύτερη ως τώρα παίρνω το χειρότερο πρόβλημα, το κλείνω, και ζητάω άλλο δρόμο. Αν δεν βγει καλύτερος, το αφήνω και πάω στο επόμενο.
   Χωριό κλείνει ολόκληρο (πολύγωνο γύρω από το κομμάτι, πρώτα φαρδύ, μετά στενό): με ένα σημείο ο υπολογιστής απλώς έπαιρνε τον διπλανό δρόμο του ίδιου χωριού.
   RL: τι δοκίμασε και γιατί κρατήθηκε ή όχι, για τους ελέγχους */
let RL=[],rfB=0;const rfSay=(x,...a)=>{RL.push(x+": "+a.join(" "));if(RL.length>60)RL.shift()};
function ringOf(r,a,b,w){const P=[];a=Math.max(a,120);b=Math.min(b,r.len-120);if(b-a<60)return null;const n=Math.max(2,Math.min(14,Math.ceil((b-a)/150))),L=[],R=[];let per=0;for(let i=0;i<=n;i++){const q=N.at(r,a+(b-a)*i/n),t=q.dir*Math.PI/180,kx=111195*Math.cos(q.p[1]*Math.PI/180);L.push([+(q.p[0]-w*Math.cos(t)/kx).toFixed(6),+(q.p[1]+w*Math.sin(t)/111195).toFixed(6)]);R.unshift([+(q.p[0]+w*Math.cos(t)/kx).toFixed(6),+(q.p[1]-w*Math.sin(t)/111195).toFixed(6)])}
  const g=[...L,...R];g.push(g[0]);for(let i=1;i<g.length;i++)per+=N.dist(g[i-1],g[i]);const inn=p=>{let k=false;for(let i=0,j=g.length-1;i<g.length;j=i++)if((g[i][1]>p[1])!==(g[j][1]>p[1])&&p[0]<(g[j][0]-g[i][0])*(p[1]-g[i][1])/(g[j][1]-g[i][1])+g[i][0])k=!k;return k};return per<9000&&!inn(r.pts[0])&&!inn(r.pts[r.pts.length-1])?{g,per}:null}
// Τι φταίει σε μια διαδρομή, το πιο ακριβό πρώτο: {k κλειδί, at, p σημεία, v χωριό}
function faults(c){const r=c.r,o=[],pt=m=>N.at(r,Math.max(0,Math.min(r.len,m))).p,key=p=>p.map(v=>v.toFixed(3)).join();for(const b of c.B)o.push({c:3600,at:b.at,p:[b.m],k:"b"+key(b.m)});for(const m of c.U)if(m.at>90)o.push({c:2400,at:m.at,p:[pt(m.at-35)],k:"u"+key(pt(m.at-35))});
  const w=c.w;if(w){for(const g of w.vil)if(!g.inn){const m=(g.a+g.b)/2;o.push({c:g.sure?Wide.LIM.through:Wide.LIM.village,at:g.a,v:g,p:g.r.slice().sort((x,y)=>(y.b-y.a)-(x.b-x.a)).slice(0,2).map(x=>pt((x.a+x.b)/2)),k:"v"+key(pt(m))})}const V=w.vil.filter(g=>!g.inn),inV=m=>V.some(g=>m>g.a&&m<g.b);for(const q of w.one){const m=(q.a+q.b)/2;if(!inV(m)&&truck.length>Wide.LONG)o.push({c:240,at:q.a,p:[pt(m)],k:"o"+key(pt(m))})}if(w.min&&!inV(w.min.at)&&w.c>300)o.push({c:200,at:w.min.at,p:[pt(w.min.at)],k:"n"+key(pt(w.min.at))});for(const m of w.hard||[])o.push({c:300,at:m,p:[pt(m)],k:"h"+key(pt(m))})}
  if(!w||w.un>300)for(const x of c.g.L.slice(0,3)){const m=(x[0]+x[1])/2;o.push({c:x[1]-x[0],at:x[0],p:[pt(m)],k:"t"+key(pt(m))})}
  return o.filter(x=>x.at<r.len-25&&x.p.every(p=>N.dist(p,me.p)>60)).sort((a,b)=>b.c-a.c)}
async function refine(q,id,to,re,more){rfB=id;const d=to.n+to.p;if(lateD!==d){lateD=d;lateN=0;tried.clear()}let go=0;try{go=await refine_(q,id,to,re,more)}finally{if(rfB===id)rfB=0;if(altBusy===id&&!go){altBusy=0;if(route)altUI()}}}
async function refine_(q,id,to,re,more){
  // Αν πάτησε «Πάμε» στη μέση, η δουλειά συνεχίζει: αλλιώς ξεκινούσε στον κακό δρόμο και έμενε εκεί
  const ok=()=>id===routing&&route&&dest&&(mode==="nav"||!re&&mode==="plan"),T0=Date.now();
  const cost=async r=>{await rtBans(r).catch(()=>{});const g=await tight(r).catch(()=>({L:[],m:0})),B=bansOn(r).filter(o=>o.at>80);if(hvy())await turnHere(r).catch(()=>{});const U=r.mans.filter(isU),w=await wideOf(r).catch(()=>null);return{r,B,U,g,w,c:r.time+(w?w.c:0)+(!w||w.un>300?g.m*.9:0)+B.length*36000+U.length*2400}};
  const tell_=(k,c)=>rfSay(k,Math.round(c.r.len/100)/10+" km",Math.round(c.r.time/60)+" min","cost "+Math.round(c.c),"limits "+c.B.length,"villages "+(c.w?c.w.vil.filter(v=>!v.inn&&!v.sure).length:"?"),"one-ways "+(c.w?c.w.one.length:"?"),"unchecked "+(c.w?c.w.un:"?")+" m");
  const base=route;let best=await cost(base);best.trip=base.raw;const ex=[...(q.exclude_locations||[])],{alternates,...z}=q;let PG=[];RL=[];tell_("first",best);
  // Οι εναλλακτικές του υπολογιστή είναι κι αυτές υποψήφιες, όχι μόνο κουμπιά
  if(faults(best).length)for(const x of(more||[]).slice(0,2)){if(!ok())return;const c=await cost(noU(N.build(x.trip)));c.trip=x.trip;tell_("alternative",c);if(c.c<best.c)best=c}
  const gone=new Set,fetch_=async(e,g)=>{const j=await http(VAL+"route",JSON.stringify({...z,...(e.length?{exclude_locations:e.slice(0,50)}:{}),...(g.length?{exclude_polygons:g.map(x=>x.g)}:{})}));tripsOf(j);for(const l of j.trip.legs)l.maneuvers=l.maneuvers.map(I.fixm);const c=await cost(noU(N.build(j.trip)));c.trip=j.trip;return c};
  let bad=0;for(let k=0;k<9&&ok()&&Date.now()-T0<150000&&bad<3;k++){const f=faults(best).find(x=>!gone.has(x.k));if(!f)break;
    // Ποιο κλείσιμο δοκιμάζω: χωριό φαρδύ, χωριό στενό, μετά σημεία
    const W=[];if(f.v)for(const w of[320,70]){const g=ringOf(best.r,f.v.a-40,f.v.b+40,w);if(g&&PG.reduce((s,x)=>s+x.per,0)+g.per<9500)W.push({e:ex,g:[...PG,g],n:"ring "+w})}W.push({e:[...f.p.map(p=>({lat:+p[1].toFixed(6),lon:+p[0].toFixed(6)})),...ex],g:PG,n:"points"});let won=false;
    for(const x of W){await nap(1100);if(!ok())return;let c=null;try{c=await fetch_(x.e,x.g)}catch(e){rfSay("  "+f.k[0]+" "+x.n,"no route",e.err||e.code||e.message||"");if(e.message==="net"||e.code===429||e.code>=500)bad++;continue}tell_("  "+f.k[0]+"@"+Math.round(f.at)+" "+x.n,c);if(c.c<best.c-20){best=c;PG=x.g;ex.splice(0,ex.length,...x.e);won=true;break}}
    if(!won){gone.add(f.k);rfSay("  stays",f.k[0]+"@"+Math.round(f.at),"nothing better")}}
  rfB=0;tell_("chosen",best);if(bad<3)for(const f of faults(best))tried.add(f.k);for(const k of gone)tried.add(k);
  if(!ok())return;let tp=null;
  if(best.U.length&&best.U[0].at<20000){tp=await turnPlace({...z,exclude_locations:ex.slice(0,50)},cost,ok).catch(()=>null);if(tp&&tp.c<best.c)best=tp;else tp=null}
  if(!ok())return;
  const rn=re||mode==="nav";if(best.trip!==base.raw&&route===base&&(!rn||N.snap(best.r,me.p).off<50)){adopt(best.trip,best.r,to,rn);if(rn){along=N.snap(route,me.p).along;tollsOf(route).catch(()=>{});drive()}else{alts=[];altAdd([{trip:best.trip,r:best.r}]);shown()}}else if(best.trip!==base.raw)best=null;
  if(tp&&best){const x=More.x(tp.k,{d:I.km(tp.at)});toast(x);if(re)say(More.x(tp.k,{d:I.say(tp.at)})+".")}
  if(re||!best||mode!=="plan")return;if(best.g.m>250){notes.push({o:1,x:More.x("small",{d:I.km(best.g.m)})+".",hit:true});drawNotes()}onBans();for(const o of onB.slice(0,3)){notes.push({o:0,x:t("nopass")+": "+Q.why(o.l,truck)+" · "+I.km(o.at)+".",hit:true,q:1});drawNotes()}
  for(const x of more||[]){if(!ok())return;const r=noU(N.build(x.trip));if(await altOk(r)&&ok()){const n=alts.length;altAdd([{trip:x.trip,r}]);if(alts.length>n){altUI();fitPlan()}}}
  if(ok()){altMore(q,id);return 1}}
// Κύκλοι από 25 μέτρα και πάνω, ή χώρος για φορτηγά, όπου η νταλίκα γυρίζει χωρίς αναστροφή στον δρόμο
function rounds(E){let W=E.filter(e=>e.geometry&&e.geometry.length>1&&!/^(no|private)$/.test((e.tags||{}).hgv||(e.tags||{}).access||"")).map(e=>e.geometry.map(p=>[p.lon,p.lat]));const K=p=>p[0].toFixed(6)+","+p[1].toFixed(6),O=[];
  while(W.length){let g=W.shift(),hit=1;while(hit){hit=0;const S=new Set(g.map(K));W=W.filter(w=>{if(S.has(K(w[0]))||S.has(K(w[w.length-1]))){g=g.concat(w);hit=1;return false}return true})}let D=0;for(const a of g)for(const b of g)D=Math.max(D,N.dist(a,b));if(D>=25&&D<=250&&g.length>5)O.push({p:g[g.length>>1],D})}return O}
// Αναστροφή επιτόπου: αν ο δρόμος έχει δύο κατευθύνσεις με αρκετό πλάτος (15 μέτρα για νταλίκα), γίνεται εκεί. Αποφασίζει ο οδηγός.
// Ποτέ σε εθνική. Αν δεν γύρισε δύο φορές, ψάχνουμε πιο κάτω μεγαλύτερο χώρο
const UT={el:"Αναστροφή εδώ, αν χωράς. Το βλέπεις εσύ",en:"U-turn here, if you fit. You decide",nl:"Hier keren, als het past. Jij beslist",de:"Hier wenden, wenn es passt. Du entscheidest",fr:"Demi-tour ici, si ça passe. C'est toi qui vois",es:"Cambio de sentido aquí, si cabes. Tú decides",it:"Inversione qui, se ci stai. Decidi tu",pl:"Zawróć tutaj, jeśli się zmieścisz. Ty decydujesz",lt:"Apsisuk čia, jei telpi. Spręsk pats",ro:"Întoarce aici, dacă încapi. Tu decizi",bg:"Обратен завой тук, ако се побираш. Ти решаваш",tr:"Sığıyorsan burada dön. Karar senin",uk:"Розворот тут, якщо вміщаєшся. Вирішуєш ти"},utC={};let utN=[];
const utNeed=()=>truck.length>12||!truck.length?15:12;
function utWide(E,p){const R=E.filter(e=>e.geometry&&e.geometry.length>1).map(e=>{const t=e.tags||{},one=/^(yes|1|-1|true)$/.test(t.oneway||"")||t.junction==="roundabout",n=parseInt(t.lanes)||(one?1:2),w=parseFloat(String(t.width||"").replace(",","."))||n*3.25,g=e.geometry.map(q=>[q.lon,q.lat]);let b=null;
    for(let i=0;i<g.length-1;i++){const L=N.dist(g[i],g[i+1])||1,k=Math.max(1,Math.ceil(L/4));for(let j=0;j<=k;j++){const q=[g[i][0]+(g[i+1][0]-g[i][0])*j/k,g[i][1]+(g[i+1][1]-g[i][1])*j/k],d=N.dist(q,p);if(!b||d<b.d)b={d,h:N.bearing(g[i],g[i+1])+(t.oneway==="-1"?180:0)}}}
    return{one,w,...b,mw:/^motorway|^trunk/.test(t.highway||"")}});
  if(R.some(r=>r.mw&&r.d<30))return 0;let W=0;for(const r of R)if(!r.one&&r.d<12)W=Math.max(W,r.w);
  for(const a of R)for(const b of R)if(a!==b&&a.one&&b.one&&a.d<14&&b.d<30&&Math.abs((a.h-b.h+540)%360-180)>150)W=Math.max(W,Math.abs(b.d-a.d)+a.w/2+b.w/2);return W}
async function turnHere(r){const n=Date.now();utN=utN.filter(x=>n-x.t<9e5);if(utN.length>=2)return;for(const m of r.mans.filter(isU).slice(0,2)){const p=r.pts[m.i],k=p.map(v=>v.toFixed(4)).join();
    if(!(k in utC)){const j=await over(`[out:json][timeout:12];way(around:32,${p[1].toFixed(6)},${p[0].toFixed(6)})["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service)(_link)?$"];out tags geom;`,14000);utC[k]=utWide(j.elements||[],p)}
    if(utC[k]>=utNeed()){m.place=1;m.ut=1;m.instruction=m.verbal_transition_alert_instruction=m.verbal_pre_transition_instruction=(UT[I.cur]||UT.en)+"."}}}
async function turnPlace(z,cost,ok){
  const j=await over(Q.turns(me.p[1].toFixed(5)+","+me.p[0].toFixed(5),6000),25000);if(!ok())return null;const E=j.elements||[],far=x=>{const d=N.dist(me.p,x.p),a=Math.abs((N.bearing(me.p,x.p)-me.dir+540)%360-180);return d+(me.v>2&&a>80?6000:0)};
  const A=rounds(E.filter(e=>(e.tags||{}).junction)).map(x=>({...x,k:"rturn"})),B=E.filter(e=>!(e.tags||{}).junction).map(e=>{const c=e.center||e;return{p:[c.lon,c.lat],k:"pturn",D:Q.no((e.tags||{}).diameter),h:(e.tags||{}).highway}}).filter(x=>!/^turning/.test(x.h||"")||x.D>=25);
  const C=[...A.filter(x=>N.dist(me.p,x.p)>80).sort((a,b)=>far(a)-far(b)).slice(0,4),...B.filter(x=>N.dist(me.p,x.p)>150).sort((a,b)=>far(a)-far(b)).slice(0,2)];let best=null,n=0;
  for(const x of C){if(n>=2&&best)break;await nap(1100);if(!ok())return null;try{const L=z.locations,q=await http(VAL+"route",JSON.stringify({...z,locations:[L[0],{lat:x.p[1],lon:x.p[0],type:"through",radius:15},...L.slice(1)]}));tripsOf(q);for(const l of q.trip.legs)l.maneuvers=l.maneuvers.map(I.fixm);const r=N.build(q.trip);
      if(x.k==="pturn")for(const m of r.mans)if(isU(m)&&N.dist(r.pts[m.i],x.p)<170){m.place=1;m.instruction=m.verbal_transition_alert_instruction=m.verbal_pre_transition_instruction=More.x("turnok")+"."}noU(r);
      const c=await cost(r);if(c.U.length||c.B.length)continue;n++;c.trip=q.trip;c.k=x.k;c.at=N.snap(r,x.p).along;if(!best||c.c<best.c)best=c}catch{}}
  return best}
/* δρόμος με απαγόρευση: αναβοσβήνει μπροστά μου, κι αν μπω μέσα το λέει */
// Όλοι οι δρόμοι με απαγόρευση αναβοσβήνουν στον χάρτη. Μόνο όταν φαίνεται κάποιος, για να μην τρώει μπαταρία.
// Αναβοσβήνει με δικό του στρώμα: έτσι ο χάρτης ζωγραφίζεται μόνο όταν αλλάζει, και δεν τρώει μπαταρία
setInterval(()=>{if(!ready||document.hidden||cur!=="map"||!map.getLayer("b-line"))return;const z=map.getZoom()>=10,B=z&&map.getBounds(),see=z&&bans.some(w=>w.l.stop&&w.x[2]>B.getWest()&&w.x[0]<B.getEast()&&w.x[3]>B.getSouth()&&w.x[1]<B.getNorth());if(!see&&!hotK&&!hotF)return;if(!map.noTr){map.noTr=1;for(const l of["hot-l","hot-c"])map.setPaintProperty(l,"line-color-transition",{duration:0,delay:0})}hotF=see||hotK?hotF^1:0;map.setPaintProperty("b-pale","line-opacity",hotF?.95:0);if(hotK||!hotF){map.setPaintProperty("hot-l","line-color",hotF?"#ffffff":"#e0150c");map.setPaintProperty("hot-c","line-color",hotF?"#e0150c":"#ffffff")}$("warn").classList.toggle("bl",!!hotF&&!!hotOn)},600);
let hotOn=null,hotN={},hotK="",hotS=0,hotF=0,hotCell=0;
const snapG=(g,p)=>{let o=1e9,d=0;const c=Math.cos(p[1]*Math.PI/180)*111195,K=111195;for(let i=0;i<g.length-1;i++){const a=g[i],b=g[i+1],ax=(a[0]-p[0])*c,ay=(a[1]-p[1])*K,dx=(b[0]-a[0])*c,dy=(b[1]-a[1])*K,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0,q=Math.hypot(ax+t*dx,ay+t*dy);if(q<o){o=q;d=N.bearing(a,b)}}return{o,d}};
function hotRun(){if(!truck||!me)return;const p=me.p,nav=mode==="nav"&&route,rs=nav?N.snap(route,p):null,onRt=nav&&!offN&&rs.off<18,near=[];let on=null;
  if(!sim&&Date.now()-hotCell>25000&&(me.v>2||!hotCell)){hotCell=Date.now();const k=me.v>5?1500:0,a=me.dir*Math.PI/180;cells([p,[p[0]+k*Math.sin(a)/69000,p[1]+k*Math.cos(a)/111000]])}
  for(const w of bans){const x=w.x;if(p[0]<x[0]-.004||p[0]>x[2]+.004||p[1]<x[1]-.0025||p[1]>x[3]+.0025)continue;const l=w.l;let bad=l.stop;if((l.k==="dest"||l.thru)&&nav&&N.dist(p,dest.p)>1500&&!w.g.some(q=>N.dist(q,dest.p)<1200))bad=true;if(!bad)continue;
    const rt=onRt&&onB.find(o=>o.i===w.i);if(rt){if(rt.at-along<500&&rt.to>along-10)near.push(w);if(along>=rt.at-5&&along<=rt.to){on=w}continue}
    const s=snapG(w.g,p),A=(me.dir-s.d+720)%360,par=Math.min(A,Math.abs(A-180),360-A),dirOk=!l.d||(Math.min(A,360-A)<90?1:-1)===l.d;
    if(!onRt&&s.o<Math.max(12,Math.min(me.acc||12,20))&&par<28&&dirOk&&me.v>1){hotN[w.i]=(hotN[w.i]||0)+1;if(hotN[w.i]>1&&(!on||s.o<on.o))on={...w,o:s.o};near.push(w);continue}
    hotN[w.i]=0;if(me.v>1&&dirOk&&[w.g[0],w.g[w.g.length-1]].some(e=>{const d=N.dist(p,e);return d<170&&Math.abs((N.bearing(p,e)-me.dir+540)%360-180)<60}))near.push(w)}
  const F=[...new Set(on?[...near,on]:near)],k=F.map(w=>w.i).join();if(k!==hotK){hotK=k;if(ready&&map.getSource("hot"))map.getSource("hot").setData({type:"FeatureCollection",features:F.map(w=>({type:"Feature",properties:{},geometry:{type:"LineString",coordinates:w.g}}))})}
  if(on&&(!hotOn||hotOn.i!==on.i&&Date.now()-hotS>12000||Date.now()-hotS>45000)){hotS=Date.now();ting();say(Fit.lead(on.l)+": "+Q.why(on.l,truck)+".")}
  if(on){const y=Q.why(on.l,truck);$("warn").hidden=false;$("warn").className="hot";$("warn").innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.500" fill="#fff" stroke="#fff"/><path d="M5 9h8v5H5zM14.500 10.500h2.500l2 2V14h-4.500" fill="#111" stroke="none"/><circle cx="7.500" cy="15" r="1.300" fill="#111" stroke="none"/><circle cx="16.500" cy="15" r="1.300" fill="#111" stroke="none"/></svg><div><b>'+esc(Fit.lead(on.l))+"</b>"+(y===More.x("art")?"":"<span>"+esc(y[0].toUpperCase()+y.slice(1))+"</span>")+"</div>"}else if(hotOn){$("warn").hidden=true;$("warn").className=""}
  hotOn=on}
function adopt(trip,nr,to,re){{const E=nr.mans.filter(m=>m.type>=4&&m.type<=6),S=[...stops_(),to];if(E.length>1&&E.length===S.length)E.slice(0,-1).forEach((m,i)=>{m.instruction=m.verbal_pre_transition_instruction=m.verbal_transition_alert_instruction=More.x("nxst",{n:S[i].n})+"."})}route=nr;route.raw=trip;route.tk={...truck};route.dest=to;route.via=via;route.more=more.slice();route.at=Date.now();delete cs.route;ahead=-1;lims=[];limTo=-1;lights=[];lightTo=-1;asking=0;tl=null;route.stop=via?trip.legs[0].summary.length*1000:0;onBans();along=0;said={};offN=0;if(!re)warned={};drawRoute()}
async function calc(to,re){calc.fail=0;
  if(!me){toast(t("gps"));return}
  const id=++routing,t0=Date.now(),from={lat:me.p[1],lon:me.p[0],type:"break"};if(me.v>2.5){from.heading=Math.round(me.dir);from.heading_tolerance=60}
  const o={height:truck.height,width:truck.width,length:truck.length,weight:truck.weight,use_highways:1,...(hvy()?{low_class_penalty:Q.art(truck)?900:400,service_factor:3,use_living_streets:0,maneuver_penalty:12}:{}),...(Q.big(truck)?{axle_load:Math.min(11.5,truck.weight),axle_count:More.ax(truck),hazmat:!!truck.adr}:{}),use_tolls:truck.toll?0:.5};
  const q={locations:[from,...(via?[via,...more]:[]).map(v=>({lat:v.p[1],lon:v.p[0],type:"break"})),...(to.thru&&N.dist(me.p,to.p)>N.dist(to.thru,to.p)+200?[{lat:to.thru[1],lon:to.thru[0],type:"through"}]:[]),{lat:to.p[1],lon:to.p[0],type:"break"}],costing:KIND[truck.kind].cost,costing_options:{[KIND[truck.kind].cost]:o},units:"kilometers",language:I.route};
  const ex=[...(shut.d===to.n+to.p?shut:[]),...reps.filter(r=>live(r)&&blocks(r)&&N.dist(r.p,me.p)>150&&N.dist(r.p,to.p)>150&&N.dist(r.p,me.p)<4e5).slice(0,40).map(r=>({lat:r.p[1],lon:r.p[0]}))];if(ex.length)q.exclude_locations=ex.slice(0,50);if(q.locations.length===2)q.alternates=2;
  if(map&&!re)map.setPadding({top:0,bottom:0,left:0,right:0});
  if(!re){alts=[];altUI();$("p-n").textContent=via&&!more.length?t("thento",{n:via.n,d:to.n}):to.n;stUI();$("p-t").textContent=t("calc");$("p-s").textContent="";notes=[];$("p-a").innerHTML="";$("p-w").hidden=true;$("p-off").hidden=true;fitBadge(to);$("p-go").disabled=$("p-d").disabled=true}
  try{// 442: από αυτό το σημείο δεν βγαίνει δρόμος για το όχημα (π.χ. κομμένο δρομάκι δίπλα). Δοκιμάζω μία φορά με δρόμους ως 200 μέτρα γύρω
    const j=await http(VAL+"route",JSON.stringify(q)).catch(async e=>{if(e.err!==442||id!==routing)throw e;await nap(1100);for(const l of q.locations)if(l.type==="break"){l.radius=200;l.minimum_reachability=50}return http(VAL+"route",JSON.stringify(q))});if(id!==routing)return;calc.q=q;const TL=tripsOf(j),keep=re&&route&&route.alt?route:null;if(keep&&TL.length>1){const same=x=>{const r=N.build(x.trip);let n=0;for(let i=0;i<60;i++)if(N.snap(keep,N.at(r,r.len*(i+.5)/60).p).off<120)n++;return n};TL.forEach(x=>x.k=same(x));TL.sort((a,b)=>b.k-a.k)}j.trip=TL[0].trip;
    for(const l of j.trip.legs)l.maneuvers=l.maneuvers.map(I.fixm);const nr=noU(N.build(j.trip));
    if(turnTry<4){const H=reps.map(r=>turnHit(r,nr)).filter(Boolean);if(H.length){turnTry++;if(shut.d!==to.n+to.p){shut=[];shut.d=to.n+to.p}const n0=shut.length;for(const m of H){const p=N.at(nr,m.at+30).p;if(!shut.some(q=>N.dist([q.lon,q.lat],p)<8))shut.push({lat:p[1],lon:p[0]})}if(shut.length>n0)return calc(to,re)}}
    if(hvy()&&nr.mans.some(isU)){await Promise.race([turnHere(nr).catch(()=>{}),nap(re?3000:6000)]);if(id!==routing)return}
    adopt(j.trip,nr,to,re);if(keep)route.alt=true;
    if(re){tollsOf(route).catch(()=>{});if(mode==="nav")drive();if(hvy())refine(q,id,to,re);return}
    trkLoad(to);siteLoad(to);if(!to.main)gateMap();
    if(hvy()){alts=[];altAdd([{trip:j.trip,r:nr}]);altBusy=id;shown();for(const x of TL.slice(1))for(const l of x.trip.legs)l.maneuvers=l.maneuvers.map(I.fixm);refine(q,id,to,re,TL.slice(1));return}
    alts=[];altAdd([{trip:j.trip,r:nr},...TL.slice(1).map(x=>{for(const l of x.trip.legs)l.maneuvers=l.maneuvers.map(I.fixm);return x})]);shown();altMore(q,id);return
  }catch(e){if(id!==routing)return;calc.fail=e.err===442||e.err===171||e.err===154?0:1;
    if(e.message==="net"||navigator.onLine===false){
      if(re&&offWay(to)){return}
      if(re){const q=N.snap(route,me.p),x=t("backr",{d:I.km(q.off)});drive.b=1;drawBack(me.p,q.p);toast(x);if(!said.back){said.back=1;say(t("backr",{d:I.say(q.off)})+".")}return}
      const s=await saved(to);if(id!==routing)return;if(s){use(s);shown();toast(t("offr")+".");return}
      // Η αποτυχία που έρχεται αμέσως είναι τηλέφωνο χωρίς σύνδεση: το λέει αμέσως. Αυτή που άργησε είναι υπηρεσία που δεν απαντά: μία δοκιμή ακόμα πριν το πει.
      if(navigator.onLine!==false&&Date.now()-t0>=calc.slow&&plN<1&&mode==="plan"&&dest===to){plRetry(to);return}
      $("p-t").textContent="";$("p-s").textContent=t("offnew");size();plRetry(to);return}
    const m=why(e)||(e.err===442||e.err===171?t("noroute"):e.err===154?t("far"):t("rerr"));
    if(re)toast(m);else{$("p-t").textContent="";$("p-s").textContent=m;size();if(e.err!==442&&e.err!==171&&e.err!==154)plRetry(to)}}
}
// Δεν ήρθε διαδρομή γιατί κόπηκε το ίντερνετ ή γέμισε η υπηρεσία: ξαναπροσπαθεί μόνο του, αραιά, όσο περιμένει ο οδηγός. Δεν μένει ποτέ κολλημένο στο «δεν γίνεται»
calc.slow=8000;let plT=0,plN=0,plA=0;function plRetry(to){clearTimeout(plT);const id=routing;plT=setTimeout(async()=>{if(mode!=="plan"||route||dest!==to||id!==routing)return;if(document.hidden)return plRetry(to);if(plN>=24)return;plN++;await calc(to);if(route&&mode==="plan"&&dest===to&&plA===to){plA=0;start()}},[6,10,20,30][Math.min(plN,3)]*1000)}
function fitBadge(to){const f=to.fit,b=$("p-fit");b.hidden=!f;if(!f)return;const ok=["height","weight","length","width"].every(k=>truck[k]<=f[k]+.001);const ck=ok&&mode!=="map"&&route&&chkOk(route);b.className=ck?"":"q";b.textContent=ok?(ck?"✓ ":"")+t("fitsv",{v:dims(f)}):t("fitsq",{v:dims(f)})}
/* δρόμοι γύρω μου στη μνήμη, για νέα διαδρομή χωρίς ίντερνετ */
let RDW=60000;let rdG=null,rdV="",rdTo=0,rdR=null,rdT=0,rdB=0;
const rdKey=()=>[truck.kind,truck.height,truck.weight,truck.length,truck.width].join();
function offWay(to){if(!rdG||!route||rdV!==rdKey())return false;let b=null;const old=route;try{b=Roads.back(rdG,old,me.p,me.dir,along,me.v>2)}catch{}if(!b)return false;
  const tx=(y,n)=>y===1?t("off"):y===4?t("arrived"):brief1({type:y,roundabout_exit_count:n})||More.x("m_st");
  const tr=Roads.trip(rdG,old,me.p,b,tx),nr=N.build(tr);if(!(nr.len>30))return false;nr.time=nr.time||1;adopt(tr,nr,to,true);if(old.jn)route.jn={};toast(More.x("offok")+": "+I.km(N.snap(nr,b.s.p).along));say(More.x("offok")+".");if(mode==="nav")drive();return true}
async function roadsLoad(){const r=route,n=Date.now();if(!r||!truck||mode!=="nav"||sim||rdB||n<rdT||ovQ.length||cur!=="map"||n-r.at<(rdG?0:RDW)||navigator.onLine===false)return;if(rdV!==rdKey()||Object.keys(rdG&&rdG.n||{}).length>160000){rdG=null}if(!rdG){rdG=Roads.make();rdV=rdKey();rdR=null}if(rdR!==r){rdR=r;rdTo=along}
  if(rdTo>=r.len||rdTo>along+30000)return;rdB=1;const a=Math.max(0,rdTo-200),b=Math.min(r.len,rdTo+18000),G=rdG;try{const j=await over(Roads.query(r,a,b),55000,2);if(j.remark&&!j.elements.length)throw Error("busy");Roads.add(G,j.elements,truck);if(rdR===r)rdTo=b;rdT=n+15000;if(r.pack===undefined||1)Off.put("pois","roads",{v:rdV,t:n,G}).catch(()=>{})}catch{rdT=Date.now()+60000}rdB=0}
// Αν άνοιξε η εφαρμογή χωρίς σήμα, παίρνει τους δρόμους της τελευταίας φοράς
Off.get("pois","roads").then(x=>{if(x&&!rdG&&truck&&x.v===rdKey()&&Date.now()-x.t<1728e5){rdG=x.G;rdV=x.v}}).catch(()=>{});
// Αποθηκευμένη διαδρομή για τον ίδιο προορισμό, αν το όχημα δεν είναι μεγαλύτερο από τότε
const fits=s=>s.tk.kind===truck.kind&&["height","weight","length","width"].every(k=>truck[k]<=s.tk[k]+.001)&&(!truck.adr||s.tk.adr&&(s.tk.code||"E")<=(truck.code||"E"));
async function saved(to){const l=(await Off.all("packs")).filter(p=>p.trip&&fits(p)&&N.dist(p.dest.p,to.p)<300);for(const p of l.sort((a,b)=>b.t-a.t)){const r=N.build(p.trip);if(N.snap(r,me.p).off<30000)return p}return null}
function use(s){alts=[];route=rndSay(N.build(s.trip));route.raw=s.trip;route.tk=s.tk;route.dest=s.dest;route.via=s.via;route.at=s.t;route.pack=s;route.jn=s.jn||{};if(s.tolls)route.tolls=s.tolls;via=s.via||null;more=(s.more||[]).slice();ahead=0;lims=s.lims||[];limTo=s.limTo??-1;lights=s.lights||[];lightTo=s.lightTo??-1;asking=0;tl=null;cs.route=s.ban||[];drawBans();onBans();along=Math.max(0,N.snap(route,me.p).along);while(via&&along>N.snap(route,via.p).along)via=more.shift()||null;said={};offN=0;warned={};route.stop=0;drawRoute()}
function shown(){stUI();
    $("p-t").textContent=I.dur(route.time)+" · "+I.km(route.len);
    favBtn();const o3=[I.num(truck.height.toFixed(2))+" "+t("m"),I.num(truck.weight)+" t",I.num(truck.length)+" "+t("m")].join(" · ")+(truck.adr?" · ADR":"");
    const rs=rests(route.time),at=new Date(Date.now()+(route.time+rs)*1000),hm=at.toTimeString().slice(0,5),far=at.toDateString()!==new Date().toDateString();$("p-s").textContent=t(rs?"arrb":"arrv",{t:(far?at.toLocaleDateString(I.code,{weekday:"short"})+" ":"")+hm,b:I.dur(rs),v:o3});
    $("p-go").disabled=$("p-d").disabled=false;offBtn();altUI();brief(route,shut.length>0);fitPlan()
}
function fitPlan(){
    if(map){const b=new maplibregl.LngLatBounds();for(const r of[route,...(mode==="plan"?alts.map(a=>a.r):[])])r.pts.forEach(p=>b.extend(p));map.fitBounds(b,{padding:{top:150,bottom:$("plan").offsetHeight+30,left:40,right:40},pitch:0,bearing:0,duration:600})}
}
const size=()=>document.body.style.setProperty("--h",($("plan").hidden?$("go").hidden?0:$("go").offsetHeight:$("plan").offsetHeight)+"px");
function ui(){if(puck&&mode==="plan")fixArw(false);if(ready&&map.getLayer("gas"))map.setLayoutProperty("gas","visibility",mode==="nav"?"none":"visible");wayPins();drawAlts();signs();if(mode!=="nav"){rbDraw(null);turnFx(null);$("avg").hidden=true;avN=null;for(const m of camP)m.remove();camP=[];$("junc").hidden=$("tollb").hidden=true;document.body.classList.remove("jn");$("limit").hidden=$("light").hidden=true;otUI();$("limit").classList.remove("bl");$("speed").classList.remove("over")}document.body.classList.toggle("nav",mode==="nav");document.body.classList.toggle("plan",mode==="plan");$("ask").hidden=mode!=="map";$("turn").hidden=mode!=="nav";$("plan").hidden=mode!=="plan";$("go").hidden=mode!=="nav";pill();$("warn").hidden=true;if(playU)$("newv").hidden=mode!=="map";size();awake()}
// Η οθόνη μένει ανοιχτή όσο είναι μπροστά το Odigon, εκτός αν έβαλε διανυκτέρευση ή το έκλεισε στο «Όχημα»
function awake(){const n=now_();if(A&&A.awake)A.awake(mode==="nav"||S.get("lit",true)&&!(n&&n.k==="night"))}
function choose(d,auto){$("mc").hidden=true;
  $("toast").hidden=true;
  const plus=addS;addS=false;if((d.stopover||plus)&&route&&dest&&N.dist(dest.p,d.p)>300){const nav=mode==="nav",v={n:d.n,p:d.p},old=[via,...more].filter(Boolean),L=old.slice();if(plus&&!nav)L.push(v);else{let bi=L.length,bc=1/0;const Z=[me.p,...L.map(x=>x.p),dest.p];for(let i=0;i<=L.length;i++){const c=N.dist(Z[i],v.p)+N.dist(v.p,Z[i+1])-N.dist(Z[i],Z[i+1]);if(c<bc){bc=c;bi=i}}L.splice(bi,0,v)}stSet(L);tab("map");drawParks([]);if(nav){toast(t("stopadd",{n:d.n,d:dest.n}),()=>{stSet(old);calc(dest,true)});follow=true;calc(dest,true)}else calc(dest);return}
  stSet([]);shut=[];shut.d="";delete cs.rt;for(const k in seenB)if(k[0]==="o")delete seenB[k];lezTry=tunTry=turnTry=0;
  if(mode==="nav")stop();tab("map");drawParks([]);dest={n:d.pt?d.p[1].toFixed(4)+", "+d.p[0].toFixed(4):d.n,p:d.p,s:d.s||"",...(d.thru?{thru:d.thru}:{}),...(d.fit?{fit:d.fit}:{})};route=null;mode="plan";ui();drawRoute();
  if(!d.pt)S.set("rec",[dest,...S.get("rec",[]).filter(x=>x.n!==d.n||x.s!==dest.s)].slice(0,8));
  plN=0;plA=auto?dest:0;shut.d=dest.n+dest.p;const d0=dest;calc(dest).then(()=>{if(auto&&route&&mode==="plan"&&dest===d0)start()});  // όχι αν στο μεταξύ διάλεξε άλλον προορισμό με το χέρι
}
/* πολλές στάσεις σε μία διαδρομή: σειρά, ώρα άφιξης στην καθεμία, και η καλύτερη σειρά με ένα πάτημα */
let addS=false,stM=[];
const stops_=()=>[via,...more].filter(Boolean);
function stSet(L){via=L[0]||null;more=L.slice(1);stPins()}
// Πού πάνω στη διαδρομή είναι η στάση: στο τέλος του δικού της κομματιού, όχι όπου ξαναπερνάει κοντά
function stAt(v){const E=route.mans.filter(m=>m.type>=4&&m.type<=6).map(m=>m.at),i=stops_().indexOf(v),e=E[E.length-1-(stops_().length-i)];return e!=null&&e>0?e:N.snap(route,v.p).along}
const stEta=a=>{const x=route.time-N.timeAt(route,along),y=N.timeAt(route,a)-N.timeAt(route,along);return new Date(Date.now()+(y+rests(y))*1000).toTimeString().slice(0,5)};
function stRows(edit){const L=stops_();return[...L,dest].map((v,i)=>{const last=i===L.length,a=last?route.len:stAt(v);return`<div class="str"><i>${i+1}</i><p><b>${esc(v.n)}</b><span>${route&&route.time?stEta(a)+" · "+I.km(Math.max(0,a-along)):""}</span></p>${edit&&i?`<button data-u="${i}" aria-label="↑">↑</button>`:""}${edit&&L.length?`<button data-r="${i}" aria-label="${esc(t("del"))}">×</button>`:""}</div>`}).join("")}
function stUI(){const e=$("p-st"),ok=mode==="plan"&&!!route&&!!dest;e.hidden=!ok;if(!ok)return;const n=stops_().length;if(n)$("p-alt").hidden=true;e.innerHTML=(n?`<div class="stl">${stRows(1)}</div>`:"")+`<div class="row"><button data-add="1">+ ${esc(More.x("stp1"))}</button>${n>1?`<button data-best="1">⇅ ${esc(More.x("bord"))}</button>`:""}</div>`;stPins();size()}
$("p-st").onclick=e=>{const b=e.target.closest("button");if(!b)return;const L=[...stops_(),{n:dest.n,p:dest.p,s:dest.s}];
  if(b.dataset.add){addS=true;tab("find");return}
  if(b.dataset.u){const i=+b.dataset.u;[L[i-1],L[i]]=[L[i],L[i-1]]}else if(b.dataset.r)L.splice(+b.dataset.r,1);
  else if(b.dataset.best){ // όλες οι σειρές ως 7 στάσεις, αλλιώς η πιο κοντινή κάθε φορά. Ο τελικός προορισμός μένει τελευταίος
    const X=L.slice(0,-1),end=L[L.length-1];let best=X,bc=1/0;const go=(p,left,o,c)=>{if(c>=bc)return;if(!left.length){c+=N.dist(p,end.p);if(c<bc){bc=c;best=o}return}for(const x of left.slice().sort((a,b)=>N.dist(p,a.p)-N.dist(p,b.p)).slice(0,X.length>7?2:9))go(x.p,left.filter(y=>y!==x),[...o,x],c+N.dist(p,x.p))};go(me.p,X,[],0);L.splice(0,X.length,...best)}
  const d=L.pop();if(d.p!==dest.p)dest={n:d.n,p:d.p,s:d.s||""};stSet(L);drawRoute();calc(dest)};
function stPins(){for(const m of stM)m.remove();stM=[];if(ready&&map)stops_().forEach((v,i)=>stM.push(mk("stn",String(i+1),v.p)))}
// Πάτημα στην κάτω μπάρα: όλες οι στάσεις με τις ώρες τους
$("go").addEventListener("click",e=>{if(e.target.closest("button")||!route||!via)return;mcard(`<div class="hd"><h3>${esc(More.x("stps"))}</h3><button class="x" data-x="1" aria-label="×">×</button></div>${stRows(0)}`,20000);$("mc").onclick=e=>{if(e.target.closest("[data-x]"))$("mc").hidden=true}});
function tripVia(v){if(sim)return;trips.push({a:Date.now(),b:Date.now(),n:v.n,s:v.s||"",p:v.p,st:1});trips.sort((a,b)=>a.a-b.a);tripSave()}
/* ιστορικό: πού πήγα και πότε */
let trips=S.get("trips",[]);const tripSave=()=>{if(trips.length>1000)trips=trips.slice(-1000);S.set("trips",trips)};
function tripOn(){if(sim||!dest)return;const l=trips[trips.length-1];if(l&&!l.b&&N.dist(l.p,dest.p)<60&&Date.now()-l.a<216e5)return;trips.push({a:Date.now(),n:dest.n,s:dest.s||"",p:dest.p,...(dest.thru?{thru:dest.thru}:{}),...(dest.fit?{fit:dest.fit}:{})});tripSave()}
function tripEnd(){const l=trips[trips.length-1];if(sim||!l||l.b||!dest||N.dist(l.p,dest.p)>60)return;l.b=Date.now();tripSave()}
const toDest=x=>({n:x.n,s:x.s,p:x.p,...(x.thru?{thru:x.thru}:{}),...(x.fit?{fit:x.fit}:{})});
function histUI(){const o=[],seen={};for(const x of trips.slice().reverse()){const k=x.n+x.s;if(seen[k]){seen[k].c++;continue}o.push(seen[k]={x,c:1})}for(const x of S.get("rec",[]))if(!seen[x.n+(x.s||"")])o.push(seen[x.n+(x.s||"")]={x,c:0});
  const l=o.slice(0,200).map(({x,c})=>({...toDest(x),o:toDest(x),s:[x.a?new Date(x.a).toLocaleDateString(I.code,{weekday:"short",day:"numeric",month:"numeric"})+" "+hm(x.a)+(c>1?" · "+c+"×":""):"",x.s].filter(Boolean).join(" · ")}));$("f-h").hidden=true;$("f-m").textContent=l.length?Acts.x("hist"):t("nothing");rows($("f-l"),l,x=>choose(x.o),1)}
function start(){nvSet();if(!CAR&&A&&A.car)A.car("go",JSON.stringify(recOf(route,"last")));tripOn();mode="nav";follow=true;along=route.pack?Math.max(0,N.snap(route,me.p).along):0;last1();ui();if(me)drive();const f=along>200?N.next(route,along):route.mans[0];if(vm==="all")say(f.verbal_pre_transition_instruction||f.instruction);if(A&&A.voiceOk&&!A.voiceOk())toast(t("nov"))}
function stop(){nvEnd();arrOff();if(A&&A.car&&mode==="nav")A.car("stop","");trkOk=null;trkDraw();notes=[];clearInterval(sim);sim=0;routing++;mode="map";route=null;dest=null;stSet([]);onB=[];follow=true;ui();drawRoute();if(me)camera(me.p,me.dir)}
$("p-alt").onclick=e=>{const b=e.target.closest("button");if(b)altPick(+b.dataset.i)};
$("p-go").onclick=start;$("p-x").onclick=stop;$("g-x").onclick=stop;
// Πρόβα: κινείται μόνη της πάνω στη διαδρομή
$("p-d").onclick=()=>{let a=0;const r=route;clearInterval(sim);const real=me;sim=setInterval(()=>{if(mode!=="nav"||route!==r){clearInterval(sim);sim=0;return}const n=N.next(r,a).at-a,v=n<200?9:n<1500?22:60;a=Math.min(r.len,a+v);const q=N.at(r,a);fix(q.p,5,Math.min(v,22),q.dir)},1000);start();const x=$("g-x").onclick;$("g-x").onclick=()=>{$("g-x").onclick=x;stop();if(real){me=real;camera(me.p,me.dir,true)}}};
$("me").onclick=()=>{if(!me){if(A&&A.askGps)A.askGps();return toast(t("gps"))}follow=true;camera(me.p,me.dir)};
let vm=S.get("vm","all");
const MU=()=>{$("mute").innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>'+(muted?'<path d="m17 9 5 6M22 9l-5 6"/>':vm==="rep"?'<path d="M19 6v7M19 17v.2"/>':'<path d="M17 8a5 5 0 0 1 0 8"/>'+(vm==="all"?'<path d="M19.5 5a9 9 0 0 1 0 14"/>':''))+"</svg>";$("mute").setAttribute("aria-label",More.x("vt"))};
$("mute").onclick=()=>{if($("mc").querySelector(".vmc")&&!$("mc").hidden){$("mc").hidden=true;return}vmCard()};MU();
function vmCard(){mcard(`<div class="hd vmc"><h3>${esc(More.x("vt"))}</h3><button class="x" data-x="1" aria-label="×">×</button></div><div class="vmb">${vmBtns()}</div>`,20000);$("mc").onclick=e=>{const b=e.target.closest("button");if(!b)return;$("mc").hidden=true;if(b.dataset.v)vmSet(b.dataset.v)}}

/* καρτέλες */
let cur="map";
function tab(v){cur=v;for(const s of["find","park","rep","pin","off","send","own","talk","act","spot","ask","fav","sos"])$("s-"+s).hidden=s!==v;
  document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-current",b.dataset.tab===(v==="find"||v==="pin"||v==="off"||v==="own"||v==="spot"||v==="fav"||v==="sos"?"map":v==="talk"?"ask":v)));
  if(v==="act"){actDay=0;actUI()}if(v==="park")parkUI();if(v!=="map")$("fav3").hidden=true;if(v==="rep"){f3St();$("r-3h").textContent="★ "+t("fav3")+". "+t("fav3h");$("r-hold").textContent=OX("hold");for(const b of $("r-g").children)if(POL.test(b.dataset.k))b.hidden=!!me&&!polHere();$("r-h").hidden=$("r-s").hidden=$("r-w").hidden=true;const q=$("r-s").querySelectorAll("button");q[0].textContent="← "+t("tleft");q[1].textContent=t("tright")+" →"}if(v==="map"){if(me)camera(me.p,me.dir)}if(v!=="map")$("toast").hidden=true}
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>{addS=false;tab("map")});
window.back=()=>{if(!$("qr").hidden){$("qr").hidden=true;return true}if(!$("s-doc").hidden){$("s-doc").hidden=true;return true}if(!$("mc").hidden){$("mc").hidden=true;return true}if(!$("upd").hidden){$("upd").hidden=true;return true}if(!$("s-lang").hidden&&truck){$("s-lang").hidden=true;return true}if(!$("first").hidden&&truck){$("first").hidden=true;return true}if(cur!=="map"){tab("map");return true}if(mode==="plan"){stop();return true}return false};

/* αναζήτηση */
const place=f=>{const p=f.properties,st=[p.street,p.housenumber].filter(Boolean).join(" "),ci=[p.postcode,p.city||p.town||p.village||p.county,p.countrycode].filter(Boolean).join(" ");return{n:p.name||st||ci,s:[p.name&&st,ci].filter(Boolean).join(", "),p:f.geometry.coordinates,o:p.osm_value}};
// Μόνο σωστά αγαπημένα: ένα χωρίς θέση (παλιό λάθος με το αστεράκι στην αναζήτηση) χαλούσε τον χάρτη σε κάθε άνοιγμα
const favOk=f=>!!f&&typeof f==="object"&&typeof f.n==="string"&&Array.isArray(f.p)&&Number.isFinite(f.p[0])&&Number.isFinite(f.p[1]),favOf=x=>x&&typeof x.o==="object"&&x.o?x.o:x;
let favs=S.get("fav",[]);if(!Array.isArray(favs))favs=[];if(favs.some(f=>!favOk(f))){favs=favs.filter(favOk);S.set("fav",favs)}const favAdd=f=>favs.splice(Math.min(favs.length,10),0,f);const isFav=x=>favOk(x)&&favs.some(f=>f.n===x.n&&N.dist(f.p,x.p)<40),favTog=x=>{if(!favOk(x))return;if(isFav(x))favs=favs.filter(f=>!(f.n===x.n&&N.dist(f.p,x.p)<40));else favAdd({n:x.n,s:x.s||"",p:x.p,...(x.thru?{thru:x.thru}:{}),...(x.fit?{fit:x.fit}:{})});favs=favs.slice(0,300);S.set("fav",favs);favPins()};
const STAR='<svg viewBox="0 0 24 24"><path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/></svg>',favBtn=()=>{const b=$("p-f");b.hidden=!dest;if(dest){const y=isFav(dest);b.setAttribute("aria-pressed",y);b.innerHTML=STAR+"<span>"+esc(Acts.x(y?"kept":"keep"))+"</span>"}};
$("p-f").onclick=()=>{if(dest){favTog(dest);favBtn()}};
/* κράτα πατημένο τον χάρτη: το σημείο γίνεται αγαπημένο, με δικό σου όνομα */
let spo=null,spT=0;const busyNav=()=>mode==="nav"&&!!me&&me.v>2,co=p=>p[1].toFixed(5)+", "+p[0].toFixed(5);
function spot(p,f){spT=Date.now();spo=f?{...f,f}:{n:co(p),s:"",p:[+p[0].toFixed(6),+p[1].toFixed(6)]};const w=spo;tab("spot");$("sp-n").value=f?f.n:"";$("sp-n").placeholder=Acts.x("nm");spUI();
  if(!f)geoAt(p).then(z=>{if(!z||spo!==w)return;if(N.dist(z.p,w.p)<400){w.a=[z.n,z.s].filter(Boolean).join(", ");spUI()}}).catch(()=>{})}
function spUI(){$("sp-h").textContent=spo.f?spo.f.n:spo.a||spo.n;$("sp-s").textContent=(spo.f?spo.s?spo.s+" · ":"":"")+co(spo.p)+(me?" · "+I.km(N.dist(me.p,spo.p)):"");$("sp-k").innerHTML=STAR+"<span>"+esc(Acts.x("keep"))+"</span>";$("sp-d").hidden=!spo.f;$("sp-a").hidden=!(route&&dest);$("sp-a").textContent="+ "+More.x("stp1");const i=spo.f?favs.indexOf(spo.f):-1;$("sp-o").hidden=i<0||favs.length<2;$("sp-i").textContent=i+1;$("sp-u").disabled=i<1;$("sp-w").disabled=i>=favs.length-1}
const spMv=k=>{const i=favs.indexOf(spo.f),j=i+k;if(i<0||j<0||j>=favs.length)return;favs.splice(j,0,...favs.splice(i,1));S.set("fav",favs);spUI()};$("sp-u").onclick=()=>spMv(-1);$("sp-w").onclick=()=>spMv(1);
const spDest=()=>{const n=$("sp-n").value.trim();return{n:n||(spo.f?spo.f.n:spo.a?spo.a.split(", ")[0]:spo.n),s:spo.f?spo.s:n?spo.a||co(spo.p):spo.a?spo.a.split(", ").slice(1).join(", "):"",p:spo.p}};
$("sp-k").onclick=()=>{const d=spDest(),i=spo.f?favs.indexOf(spo.f):-1;if(i>=0)favs[i]={...spo.f,...d};else favAdd(d);favs=favs.slice(0,300);S.set("fav",favs);favPins();if(spo.l)favUI();else tab("map");toast("★ "+d.n+" · "+Acts.x("kept"))};
$("sp-a").onclick=()=>{addS=true;choose(spDest())};$("sp-g").onclick=()=>{addS=false;choose(spDest())};$("sp-e").onclick=()=>{const d=spDest();sendUI({n:d.n,p:d.p,g:0})};
$("sp-d").onclick=()=>{const q=spo.f,i=favs.indexOf(q),l=spo.l;favs=favs.filter(x=>x!==q);S.set("fav",favs);favPins();if(l)favUI();else tab("map");toast(q.n+" ✕",()=>{favs.splice(Math.max(0,i),0,q);S.set("fav",favs);favPins();if(cur==="fav")favUI()})};
let fpin=[];function favPins(){if(!ready)return;fpin.forEach(m=>m.remove());fpin=favs.filter(favOk).map(f=>{const m=mk("pin fv",STAR,f.p);m.getElement().onclick=e=>{e.stopPropagation();if(!busyNav())spot(f.p,f)};return m})}
const rows=(ul,l,pk,st)=>{ul.classList.toggle("stl",!!st);ul.innerHTML=l.map((x,i)=>x.h?`<li class="hh">${esc(x.h)}</li>`:`<li>${st?`<button class="st" data-f="${i}" aria-pressed="${isFav(favOf(x))}" aria-label="${esc(Acts.x("keep"))}">${STAR}</button>`:""}<button data-i="${i}"${x.bad?' class="bad"':""}><b>${esc(x.n)}</b><i>${x.d!=null?I.km(x.d):""}</i><span>${esc(x.s)}</span></button>${x.tel?`<a class="tel" href="tel:${esc(x.tel.split(/[;,]/)[0].replace(/[^+\d]/g,""))}">☎ ${esc(x.tel.split(/[;,]/)[0])}</a>`:""}</li>`).join("");ul.onclick=e=>{const b=e.target.closest("button");if(b&&b.dataset.f){const x=l[b.dataset.f],o=favOf(x);favTog(o);b.setAttribute("aria-pressed",isFav(o));return}if(b)pk(l[b.dataset.i])}};
/* ένα κουμπί στον χάρτη: οι δέκα αγαπημένοι προορισμοί, μεγάλοι. Το μολύβι αλλάζει όνομα ή θέση */
function favUI(){tab("fav");$("v-h").textContent=Acts.x("mine");$("v-e").hidden=!!favs.length;$("v-e").textContent=t("hold");$("v-l").innerHTML=favs.map((f,i)=>`<li class="${i<10?"":"sm"}"><button data-i="${i}"><em>${i+1}</em><span><b>${esc(f.n)}</b><i>${esc([me?I.km(N.dist(me.p,f.p)):"",f.s].filter(Boolean).join(" · "))}</i></span></button><button class="ed" data-e="${i}" aria-label="${esc(Acts.x("nm"))}"><svg viewBox="0 0 24 24"><path d="M4 20l1-4L16.500 4.500l3 3L8 19z"/></svg></button></li>`).join("")}
$("v-l").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.e){const f=favs[b.dataset.e];spot(f.p,f);spo.l=1}else choose(favs[b.dataset.i])};$("favb").innerHTML=STAR;$("favb").onclick=favUI;
$("f-h").onclick=histUI;
const fold=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
$("ask").onclick=()=>{tab("find");askList();$("q").focus()};
function askList(){sgN++;$("f-h").hidden=!(trips.length||S.get("rec",[]).length);$("f-h").textContent=Acts.x("hist");$("q").value="";const r=S.get("rec",[]);$("f-m").textContent="";rows($("f-l"),[...(favs.length?[{h:Acts.x("mine")},...favs]:[]),...(r.some(x=>!isFav(x))?[{h:t("recent")},...r.filter(x=>!isFav(x))]:[])],choose,1)}
// Ολλανδικός κώδικας, με ή χωρίς αριθμό: ακριβής διεύθυνση από το δημόσιο μητρώο (PDOK, BAG)
async function nlPost(q){const m=/^\s*(?:NL[- ]?)?(\d{4})\s*([a-z]{2})\b[\s,]*(?:nr\.?|no\.?)?\s*(\d+\s*[a-z]?(?:[-/ ]?\w{1,4})?)?/i.exec(q);if(!m)return null;const pc=m[1]+m[2].toUpperCase(),nr=(m[3]||"").trim();
  const j=await http("https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?rows=8&fl=weergavenaam,type,centroide_ll,postcode,huis_nlt&fq="+encodeURIComponent(nr?"type:adres":"type:(postcode OR adres)")+"&q="+encodeURIComponent(pc+(nr?" "+nr:"")),"",9000);
  const l=((j.response||{}).docs||[]).filter(d=>!d.postcode||d.postcode===pc).map(d=>{const g=/POINT\(([\d.]+) ([\d.]+)\)/.exec(d.centroide_ll||""),w=String(d.weergavenaam||"").split(", ");return g?{n:w[0],s:w.slice(1).join(", ")+", NL",p:[+g[1],+g[2]]}:null}).filter(Boolean);return l.length?l:null}
const geoO=()=>({http,over,me,lang:I.cur,dist:N.dist}),geoAt=(p)=>Geo.at(p,{http,cc:Rules.country,photon:async()=>{const j=await http(`https://photon.komoot.io/reverse?lon=${p[0]}&lat=${p[1]}&limit=1`),q=j.features&&j.features[0];return q?place(q):null}});
async function search(q){$("f-m").textContent=t("searching");$("f-l").innerHTML="";await twGet();if(Geo.isGr(q)&&(!me||Rules.country(me.p)!=="GR"))q=Geo.latin(q);
  const sn=sgN,dd=x=>({...x,d:me?N.dist(me.p,x.p):null});
  try{if(Geo.isPhone(q)&&me){const f=await Geo.phone(q,me,over).catch(()=>[]);if(f.length){const l=f.map(dd);$("f-m").textContent="";rows($("f-l"),l,choose,1);return l}}
    // Μοιάζει με τηλέφωνο: ή η εταιρεία που το έχει, ή τίποτα. Ποτέ άσχετα μέρη
    if(Geo.isPhone(q)){$("f-m").textContent=t("none");return null}
    if(Geo.isPc(q)){const f=await Geo.postcode(q,me,http).catch(()=>[]);if(f.length){const l=f.map(dd);$("f-m").textContent="";rows($("f-l"),l,choose,1);return l}}
    if(Geo.siteOf(q)){const f=await Geo.site(q,me,over).catch(()=>[]);if(f.length){const l=f.map(dd);$("f-m").textContent="";rows($("f-l"),l,choose,1);return l}q=Geo.siteName(q)}
    const nl=await nlPost(q).catch(()=>null)||await UK.post(q,http).catch(()=>null);if(nl){const l=nl.map(dd);$("f-m").textContent="";rows($("f-l"),l,choose,1);
      // Σκέτος ολλανδικός κώδικας: από πάνω μπαίνουν και οι εταιρείες που τον έχουν, όταν απαντήσει ο χάρτης
      const pc=/^\s*(?:NL[- ]?)?(\d{4})\s*([a-z]{2})\s*$/i.exec(q);if(pc)Geo.firms(pc[1]+pc[2],nl[0].p,over).then(f=>{if(!f.length||sn!==sgN||cur!=="find"||$("q").value.trim()!==q)return;const k=new Set(f.map(x=>x.n));rows($("f-l"),[...f.map(dd),...l.filter(x=>!k.has(x.n))],choose,1)}).catch(()=>{});
      return l}
    // Κώδικας άλλης χώρας, όπως D-47533 ή PL 00-001: όσα έχουν ακριβώς αυτόν τον κώδικα έρχονται πρώτα
    const zc=/^\s*(?:([A-Z]{1,2})[- ])?(\d{3,5}(?:[- ]\d{2,3})?)\b/i.exec(q);if(zc&&zc[1])q=q.replace(zc[0],zc[2]);const l=(await Geo.find(q,{...geoO(),deep:1,max:12,again:phAsk,photon:async()=>{const j=await http("https://photon.komoot.io/api?limit=12&bbox=-25,34,45,72&q="+encodeURIComponent(q)+(me?`&lat=${me.p[1].toFixed(3)}&lon=${me.p[0].toFixed(3)}&zoom=8&location_bias_scale=0.5`:""));
    const pz=x=>zc&&String(x.properties.postcode||"").replace(/\W/g,"")===zc[2].replace(/\W/g,"")?0:1;return(zc?j.features.slice().sort((a,b)=>pz(a)-pz(b)):j.features).map(place)}})).map(x=>({...x,d:me?N.dist(me.p,x.p):null}));$("f-m").textContent=l.length?"":t("none");rows($("f-l"),l,choose,1);return l.length?l:null}
  catch(x){const l=await offFind(q);$("f-m").textContent=l.length?"":why(x)||t("rerr");rows($("f-l"),l,choose,1);return l.length?l:null}}
/* όσο γράφεις, βγαίνουν από κάτω ολόκληρες οι διευθύνσεις, με την πόλη */
let sgT=0,sgN=0;
function mineLike(q){const w=fold(q).split(/[\s,]+/).filter(Boolean),L=[];for(const x of[...favs,...S.get("rec",[])]){const h=fold(x.n+" "+(x.s||""));if(w.every(k=>h.includes(k))&&!L.some(y=>y.n===x.n&&N.dist(y.p,x.p)<60))L.push(x)}return L.slice(0,3)}
const PHQ=q=>"https://photon.komoot.io/api?limit=9&bbox=-25,34,45,72&q="+encodeURIComponent(q.replace(/^\s*[A-Z]{1,2}[- ](?=\d{3})/i,""))+(me?`&lat=${me.p[1].toFixed(3)}&lon=${me.p[0].toFixed(3)}&zoom=8&location_bias_scale=0.5`:""),phAsk=async(q,ms=9000)=>(await http(PHQ(q),"",ms)).features.map(place);
// Τα ονόματα των πόλεων είναι μέσα στην εφαρμογή. Φορτώνουν λίγο μετά το άνοιγμα, να μην το καθυστερούν
let twP=null;const twGet=()=>twP||(twP=new Promise(ok=>{const s=document.createElement("script");s.src="towns.js";s.onload=()=>{ok();setTimeout(()=>Geo.townsLoad(),1200)};s.onerror=()=>{twP=null;ok()};document.head.append(s)}));setTimeout(twGet,CAR?15000:3500);
const sgC=new Map; // ό,τι ξαναγράφτηκε δεν ξαναρωτιέται
async function suggest(q){const n=++sgN,own=mineLike(q);await twGet();if(n!==sgN)return;if(Geo.siteOf(q)||/^\s*(www\.|https?:)/i.test(q)){$("f-m").textContent="";return}if(Geo.isGr(q)&&(!me||Rules.country(me.p)!=="GR"))q=Geo.latin(q);
  const ck=fold(q)+(me?me.p.map(v=>v.toFixed(1)):""),put=l=>{const seen=new Set(own.map(x=>fold(x.n+x.s))),o=[...own];for(const x of l){const k=fold(x.n+x.s);if(seen.has(k))continue;seen.add(k);o.push(x)}$("f-m").textContent="";$("f-h").hidden=true;rows($("f-l"),o.slice(0,9),choose,1)};
  if(own.length)put([]);const dd=x=>({...x,d:me?N.dist(me.p,x.p):null});if(sgC.has(ck))return put(sgC.get(ck).map(dd));
  try{let l=await nlPost(q).catch(()=>null)||await UK.post(q,http).catch(()=>null);if(n!==sgN)return;
    if(!l)l=await Geo.find(q,{...geoO(),again:phAsk,photon:()=>phAsk(q)});
    if(l.length){sgC.set(ck,l);if(sgC.size>80)sgC.delete(sgC.keys().next().value)}if(n!==sgN||cur!=="find")return;put(l.map(dd))}catch{if(n!==sgN)return;const l=await offFind(q).catch(()=>[]);if(n===sgN&&l&&l.length)put(l)}}
$("q").oninput=()=>{clearTimeout(sgT);const q=$("q").value.trim();if(!q)return askList();if(q.length<3){sgN++;return}if(!/\d/.test(q)){const g=Geo.isGr(q)?Geo.latin(q):q,l=[...mineLike(q),...Geo.towns(g,me,false,5)].map(x=>({...x,d:me?N.dist(me.p,x.p):null}));if(l.length){sgN++;$("f-m").textContent="";$("f-h").hidden=true;rows($("f-l"),l.slice(0,7),choose,1)}}sgT=setTimeout(()=>suggest(q),380)};
$("f-form").onsubmit=e=>{e.preventDefault();clearTimeout(sgT);sgN++;const q=$("q").value.trim();if(!q)return;$("q").blur();search(q)};

/* τι σε περιμένει στη διαδρομή */
let notes=[];
/* είσοδος φορτηγών: αν την έχει δείξει οδηγός ή ο χάρτης, εκεί πάει, όχι στην κεντρική πόρτα */
let gateNo="";const gkey=()=>dest?dest.n+(dest.main||dest.p):"";
function gateTo(p,go){if(!dest)return;dest={...dest,p:[...p],main:dest.main||dest.p};delete dest.thru;if(go)calc(dest,mode==="nav");$("p-a")&&0}
function gateAsk(g,gs){if(!dest||dest.main||gateNo===gkey()||mode==="nav"&&me&&me.v>2.5&&route&&route.len-along<400)return;const d=N.dist(g,dest.p);if(d<25)return;gateNo=gkey();if(d<=120&&!gs){gateTo(g,1);toast(More.x("gateon"));return}
  const k=gkey(),qx=gs?u=>Wide.x(5,{d:u}):u=>More.x("gateq",{d:u}),x=qx(I.km(d));mcard(`<h3>${esc(x)}</h3><div class="row"><button data-x="1">${esc(More.x("no"))}</button><button class="y" data-ok="1">${esc(More.x("yes"))}</button></div>`,30000);if(mode==="nav")say(qx(I.say(d)));$("mc").onclick=e=>{const b=e.target.closest("button");if(!b)return;$("mc").hidden=true;if(b.dataset.ok&&gkey()===k){gateTo(g,1);toast(More.x("gateon"))}}}
const gateNew=()=>{if(!hvy()||!dest||dest.main||!route||gateNo===gkey()||mode==="nav"&&me&&me.v>2.5&&route.len-along<400)return;const g=gateAt();if(!g||N.dist(g.p,dest.p)<25)return;gateNo=gkey();gateTo(g.p,1);gateSay()};
function gateSay(){const m=dest.main,k=gkey();setTimeout(()=>{if(gkey()!==k||!dest.main)return;toast(More.x("gateon"),()=>{dest={...dest,p:m};delete dest.main;gateNo=gkey();calc(dest,mode==="nav")});$("toast-b").textContent=More.x("gback")},60)}
async function gateMap(){if(!hvy()||!dest||dest.main)return;const k=gkey();if(gateAt())return gateNew();try{const j=await over(Q.gates(dest.p[1].toFixed(5)+","+dest.p[0].toFixed(5)),20000);if(gkey()!==k||dest.main||gateNo===k)return;const E=j.elements||[],l=Wide.gateRank(E.filter(e=>!(e.type==="way"&&(e.tags||{}).highway)).map(e=>{const c=e.center||e;return{p:[c.lon,c.lat],w:/^(yes|designated)$/.test((e.tags||{}).hgv||"")||/truck|vracht|lkw|camion|poids|goods|expedi/i.test(((e.tags||{}).name||"")+((e.tags||{}).description||""))?0:1}}),E.filter(e=>e.type==="way"&&(e.tags||{}).highway),dest.p)[0];if(l)gateAsk(l.p,l.w>0)}catch{}}
const gateAt=()=>dest?reps.filter(r=>r.type==="gate"&&live(r)&&N.dist(r.p,dest.main||dest.p)<900).sort((a,b)=>N.dist(a.p,dest.p)-N.dist(b.p,dest.p))[0]:null;
const lineOf=(r,step)=>{const a=[];for(let m=0;m<r.len;m+=step)a.push(N.at(r,m).p);a.push(r.pts[r.pts.length-1]);return a.map(p=>p[1].toFixed(4)+","+p[0].toFixed(4)).join(",")};
function drawNotes(){const l=[...notes].sort((a,b)=>b.hit-a.hit||a.o-b.o);$("p-a").innerHTML=l.map(n=>`<li class="${n.hit?"hit":""}">${esc(n.x)}</li>`).join("");size()}
const when=ms=>new Date(ms).toLocaleString(I.code,{timeZone:"UTC",weekday:"short",day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).replace(/\s+/g," ");
function segments(r,t0){const o=[];const st=Math.min(8000,Math.max(1000,r.len/40));for(let m=0;m<=r.len;m+=st){const c=Rules.country(N.at(r,m).p),x=t0+N.timeAt(r,m)*1000,l=o[o.length-1];if(!c)continue;if(l&&l.cc===c)l.out=x;else o.push({cc:c,in:x,out:x})}return o}
async function brief(r,ex){
  notes=[];const add=(o,x,hit)=>{if(route!==r)return;notes.push({o,x,hit:!!hit});drawNotes()};{const f=r.mans.find(m=>m.type===28);if(f||r.raw&&r.raw.summary&&r.raw.summary.has_ferry)add(1,"⛴ "+(f?f.instruction+" ":"")+Talk.x("ferry"),true)}drawNotes();const t0=Date.now(),big=Q.big(truck);
  {const h=me&&Rules.country(me.p),seen={};for(const g of segments(r,t0)){if(seen[g.cc]||g.cc===h)continue;seen[g.cc]=1;const f=feastOf(g.cc);if(f&&!/^(year|easter|xmas|labour)$/.test(f.k))add(2,Feast.line(f)+".")}}
  if(big)for(const b of Rules.check(segments(r,t0),truck,r.time>15000?46800000:10800000)){if(b.w[2]==="night"&&!b.hit)continue;add(1,t("bant",{c:I.cname(b.cc),w:when(b.w[0])+" – "+when(b.w[1])})+(b.w[2]?" ("+t({some:"some",roads:"roads",night:"night",adr:"adrday"}[b.w[2]])+")":"")+(b.hit?". "+t("banhit"):"")+".",b.hit)}
  if(dest&&dest.main)add(0,More.x("gateon")+".");else if(Q.big(truck)&&dest){const g=gateAt();if(g)add(1,t("gate")+": "+I.km(N.dist(g.p,dest.p)))}
  for(const x of UK.notes(r,truck,Rules.country))add(2,x);
  {const x=More.tolls(r,truck,Rules.country);if(x)add(1,x.sum>=.5?More.x("toll",{v:eurA(x.sum)})+(x.by.length>1?": "+x.by.map(([c,v])=>I.cname(c)+" "+eurA(v)).join(", "):"")+"."+(x.q.length?" + "+x.q.map(I.cname).join(", "):""):"€ "+x.q.map(I.cname).join(", "))}
  if(trkOk&&trkOk.k===dkey(dest))trkNote(add);if(siteI&&siteI.k===dkey(dest))add(2,siteI.x);
  weather(r,add).catch(()=>{});
  zones(r,add).catch(()=>{});
  tollsOf(r).then(()=>{for(const o of r.tolls)if(o.k){const x=tollText(o);if(x.p)add(1,t("tunl")+" "+o.k+": "+x.p+(x.pay?". "+x.pay:"")+".")}}).catch(()=>{});
}
/* καιρός: σε κάθε κομμάτι της διαδρομής, για την ώρα που θα περνάς από εκεί */
const WX={sun:'<circle cx="16" cy="16" r="6.500" fill="#ffc917"/><g stroke="#ffc917" stroke-width="2.600" stroke-linecap="round"><path d="M16 3v3M16 26v3M3 16h3M26 16h3M7 7l2 2M23 23l2 2M25 7l-2 2M9 23l-2 2"/></g>',moon:'<path d="M21 4a12 12 0 1 0 7 17A11 11 0 0 1 21 4z" fill="#dfe7f2"/>',part:'<circle cx="21" cy="11" r="5.500" fill="#ffc917"/><path d="M8 25a5.500 5.500 0 0 1 .5-11 7 7 0 0 1 13 1.500A4.800 4.800 0 0 1 22 25z" fill="#e3ebf4"/>',cloud:'<path d="M8 24a6 6 0 0 1 .5-12 7.500 7.500 0 0 1 14 1.500A5.300 5.300 0 0 1 23 24z" fill="#c9d5e2"/>'};
const CL='<path d="M8 18a5.500 5.500 0 0 1 .5-11 7 7 0 0 1 13 1.500A4.800 4.800 0 0 1 22 18z" fill="#c9d5e2"/>';
WX.rain=CL+'<path d="M11 21l-1.500 4M17 21l-1.500 4M23 21l-1.500 4" stroke="#58a6ff" stroke-width="2.400" stroke-linecap="round"/>';WX.hard=CL+'<path d="M9 21l-3 8M14.500 21l-3 8M20 21l-3 8M25 21l-3 8" stroke="#58a6ff" stroke-width="3" stroke-linecap="round"/>';WX.snow=CL+'<g fill="#fff"><circle cx="10" cy="22" r="1.900"/><circle cx="16" cy="25" r="1.900"/><circle cx="22" cy="22" r="1.900"/><circle cx="11" cy="28" r="1.900"/><circle cx="21" cy="28" r="1.900"/></g>';WX.storm=CL+'<path d="M17 18l-5 7h4l-2 6 7-8h-4l2-5z" fill="#ffc917"/>';WX.fog='<path d="M5 11h22M3 17h20M8 23h21M5 28h14" stroke="#d3dde8" stroke-width="3" stroke-linecap="round"/>';WX.ice=CL+'<path d="M16 20v10M11.700 22.500l8.600 5M20.300 22.500l-8.600 5" stroke="#8fd8ff" stroke-width="2.200" stroke-linecap="round"/>';WX.wind='<path d="M3 12h15a4 4 0 1 0-4-4M3 18h22a4 4 0 1 1-4 4M3 24h10a3 3 0 1 1-3 3" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/>';
WX.heat=WX.sun.replace(/#ffc917/g,"#ff7a1a");
/* κινούμενα: ήλιος που γυρίζει, βροχή που πέφτει, κεραυνός που αναβοσβήνει, αέρας που φυσάει */
WX.sun=WX.sun.replace('<g stroke','<g class="ws" stroke');WX.heat=WX.heat.replace('<g stroke','<g class="ws" stroke');for(const k of["rain","hard"])WX[k]=WX[k].replace('<path d="M'+(k==="rain"?"11 21":"9 21"),'<path class="wr" d="M'+(k==="rain"?"11 21":"9 21"));WX.storm=WX.storm.replace('<path d="M17 18','<path class="wl" d="M17 18');WX.snow=WX.snow.replace('<g fill','<g class="wr" fill');WX.wind=WX.wind.replace('<path','<path class="wa"');
const wxSvg=k=>`<svg viewBox="0 0 32 32">${WX[k]}</svg>`;
function wxOf(h,k,ms){const c=h.weather_code?h.weather_code[k]:null,T=h.temperature_2m[k],pr=h.precipitation[k]||0,sn=h.snowfall[k]||0,g=h.wind_gusts_10m[k]||0,vis=h.visibility?h.visibility[k]:null,hr=new Date(ms).getHours(),dk=hr<7||hr>20,W=Q.big(truck)||truck.kind==="bus"?70:85;
  let i=c==null?(pr>.3?"rain":"part"):c>=95?"storm":c>=71&&c<=77||c===85||c===86?"snow":c>=51&&c<=67||c>=80&&c<=82?"rain":c===45||c===48?"fog":c===3?"cloud":c===2?"part":dk?"moon":"sun",bad=0,x="";
  if(sn>=.2){i="snow";bad=2;x=t("snow")}else if(c===66||c===67||c===56||c===57||T<=1&&pr>0){i="ice";bad=2;x=t("ice")}else if(g>=W){i="wind";bad=g>=90?2:1;x=t("wind",{v:Math.round(g/5)*5})}else if(c>=95){i="storm";bad=1;x=More.x("wstorm")}else if(pr>=4||c===65||c===82){i="hard";bad=1;x=More.x("wrain")}else if(vis!=null&&vis<800||c===45||c===48){i="fog";bad=vis!=null&&vis<400?2:1;x=More.x("wfog")}
  if(!bad&&T>=34.500){i="heat";bad=1;x=More.x("wheat",{v:Math.round(T)})}else if(!bad&&g>=45&&(i==="sun"||i==="moon"||i==="part"||i==="cloud"))i="wind";
  return{i,bad,x,T:Math.round(T),g,pr}}
async function wxGet(P){const f=v=>`https://api.open-meteo.com/v1/forecast?latitude=${P.map(x=>x.p[1].toFixed(2))}&longitude=${P.map(x=>x.p[0].toFixed(2))}&hourly=temperature_2m,precipitation,snowfall,wind_gusts_10m${v}&forecast_days=3&timeformat=unixtime`;let j=await http(f(",weather_code,visibility"));if(!Array.isArray(j))j=[j];return P.map((x,i)=>{const h=j[i]&&j[i].hourly;if(!h)return null;const k=h.time.findIndex(z=>z*1000>x.t-18e5);return k<0?null:{...x,...wxOf(h,k,x.t)}}).filter(Boolean)}
async function weather(r,add){
  const n=r.len<3000?1:Math.min(26,Math.max(2,Math.ceil(r.len/12000)+1)),P=[...Array(n)].map((_,i)=>{const m=n<2?0:r.len*i/(n-1);return{m,p:N.at(r,m).p,t:Date.now()+N.timeAt(r,m)*1000}}),L=await wxGet(P);if(!L.length)return;r.wx=L;r.wt=Date.now();if(route===r)wxChip();
  const at=x=>x.m<2000?"":" · "+I.km(x.m),seen={};for(const x of L.filter(x=>x.bad)){const k=x.i;if(seen[k])continue;seen[k]=1;const w=k==="wind"?L.filter(y=>y.i==="wind").sort((a,b)=>b.g-a.g)[0]:x;add(2,w.x+at(k==="wind"?w:x)+"."+(k==="snow"?" "+t("chains"):""),x.bad>1||w.bad>1)}
  if(route===r&&mode==="plan"&&L.length>1){const S=[];for(let i=0,s=Math.min(6,L.length);i<s;i++)S.push(L[Math.round(i*(L.length-1)/(s-1))]);$("p-w").innerHTML=S.map(x=>`<div class="${x.bad?"b":""}">${wxSvg(x.i)}<b>${x.T}°</b><span>${x.m<1000?esc(More.x("here")):I.km(x.m)}</span></div>`).join("");$("p-w").hidden=false;size()}
}
// Σηματάκι στον χάρτη: ο καιρός εδώ, κι αν έρχεται άσχημος στα επόμενα χιλιόμετρα αναβοσβήνει και το λέει μία φορά
let wxL=null,wxT=0,wxB=0,wxS={};
function wxNow(){const now=Date.now();if(mode==="nav"&&route){if(now-(route.wt||0)>9e5&&now-wxT>12e4){wxT=now;const r=route;weather(r,()=>{}).catch(()=>{})}const L=route.wx;if(!L||!L.length)return null;const c=L.reduce((a,b)=>Math.abs(b.m-along)<Math.abs(a.m-along)?b:a),gap=L.length>1?(L[1].m-L[0].m)/2:0,b=L.find(x=>x.bad&&x.m+gap>along&&x.m-gap-along<=REACH);return b?{...b,d:Math.max(0,b.m-gap-along)}:c}
  if(me&&mode==="map"){if((!wxL||now-wxB>9e5||N.dist(wxL.p,me.p)>20000)&&now-wxT>12e4){wxT=now;wxGet([{m:0,p:me.p,t:now}]).then(l=>{if(l[0]){wxL=l[0];wxB=now;wxChip()}}).catch(()=>{})}return wxL&&N.dist(wxL.p,me.p)<40000?{...wxL,d:0}:null}return null}
/* λίγες σταγόνες, νιφάδες ή αέρας πάνω στον χάρτη: μόλις που φαίνονται, και μόνο για τον καιρό εκεί που είμαι */
function sky(x){const z=$("sky"),k=x&&!(x.d>1000)&&mode!=="plan"&&fxOn()&&!S.get("nosky",false)?(x.i==="rain"&&x.pr<.3?"driz":x.i):"";if(z.dataset.k===k)return;z.dataset.k=k;z.className=k;const n={driz:1,rain:2,hard:3,storm:3,ice:1,snow:3,wind:2,fog:2}[k]||0;z.innerHTML=[...Array(Math.min(1,n))].map((_,i)=>`<i class="l${i}"></i>`).join("")}
// Ο ουρανός πάνω από τον χάρτη ακολουθεί τον καιρό εκεί που είμαι τώρα, όχι τον καιρό πιο μπροστά στη διαδρομή
function wxHere(){const L=mode==="nav"&&route&&route.wx;if(L&&L.length)return L.reduce((a,b)=>Math.abs(b.m-along)<Math.abs(a.m-along)?b:a);return wxL&&me&&N.dist(wxL.p,me.p)<40000?wxL:null}
const CLD={sun:[0,"b"],heat:[0,"b"],part:[5,"p"],wind:[6,"p"],cloud:[11,"c"],ice:[9,"c"],fog:[8,"c"],driz:[11,"r"],rain:[12,"r"],hard:[13,"d"],storm:[13,"d"],snow:[11,"s"]};
function heaven(){if(!ready)return;const m=$("map"),x=wxHere(),k=!x?"":x.i==="rain"&&x.pr<.3?"driz":x.i,c=CLD[k],v=c?c[1]:"";if(m.dataset.w===v&&m.dataset.k===k)return;m.dataset.w=v;m.dataset.k=k;let e=$("cld");if(!e){e=document.createElement("div");e.id="cld";m.prepend(e)}let h='';const n=0,full=false;for(let i=0;i<n;i++){const r=i%3,z=full?1.05+r*.28:.75+((i*37)%50)/70,tp=full?[-14,6,30][r]:((i*37+4)%50);h+=`<i class="v${i%3}" style="left:${(full?(i*100/n*1.25-18):((i*61.8+8)%104-14)).toFixed(1)}%;top:${tp}%;--z:${z.toFixed(2)};z-index:${3-r};animation-duration:${k==="wind"||k==="storm"?20+i*2:60+i*7}s;animation-delay:-${i*17}s"></i>`}e.innerHTML=h;view3()}
function wxChip(){const b=$("wx"),x=truck?wxNow():null;sky(x?wxHere():null);heaven();b.hidden=!x;if(!x)return;const d=x.bad&&x.d>=1000?I.km(x.d):"";b.className=x.bad?"bad":"bare";const h=wxSvg(x.i)+`<b>${x.T}°</b>`+(x.bad?`<span>${esc(x.x)}${d?" · "+d:""}</span>`:"");if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}
  if(x.bad&&mode==="nav"&&Date.now()-(wxS[x.i]||0)>36e5){wxS[x.i]=Date.now();say(x.d>=1000?t("ind",{c:x.x,d:I.say(x.d)})+".":x.x+".")}}
// Οι σταγόνες και τα κινούμενα σχέδια παίζουν 20 δευτερόλεπτα κάθε τρία λεπτά. Αλλιώς η οθόνη ζωγραφίζει ασταμάτητα και τρώει μπαταρία
let calmT=0,calmK="";setInterval(()=>{const k=$("sky").dataset.k||"",n=Date.now();if(k!==calmK||n-calmT>18e4){calmK=k;calmT=n}document.body.classList.toggle("calm",n-calmT>2e4&&!(me&&me.v>1.5)&&!window.NOCALM)},2000);
$("wx").onclick=()=>{const L=mode==="nav"&&route&&route.wx?route.wx.filter(x=>x.m>along-6000):wxL?[wxL]:[];if(!L.length)return;const S=[];for(const x of L){const l=S[S.length-1];if(!l||l.i!==x.i||Math.abs(l.T-x.T)>=3)S.push(x)}
  mcard(`<div class="hd"><h3>${esc(More.x("wxt"))}</h3><button class="x" data-x="1" aria-label="×">×</button></div>`+S.slice(0,9).map(x=>`<div class="wxr${x.bad?" b":""}">${wxSvg(x.i)}<b>${x.T}°</b><span>${esc(x.x||"")}</span><i>${x.m-(mode==="nav"?along:0)<1000?esc(More.x("here")):I.km(x.m-along)+" · "+hm(x.t)}</i></div>`).join(""),25000);$("mc").onclick=e=>{if(e.target.closest("button"))$("mc").hidden=true}};
let lezTry=0,tunTry=0,turnTry=0;
async function zones(r,add){
  if(truck.kind==="car")return;const j=await over(Q.along(lineOf(r,Math.max(700,r.len/260)),!!truck.adr));if(route!==r)return;const nm=new Set,bad=[];
  for(const e of j.elements||[]){const g=e.tags||{};if(g.boundary==="low_emission_zone")continue;
    if(!e.geometry)continue;const l=Q.limit(g,truck);if(!l||l.k!=="tun")continue;const G=e.geometry.map(p=>[p.lon,p.lat]),q=[G[0],G[G.length>>1],G[G.length-1]].map(p=>N.snap(r,p));if(q.every(x=>x.off<14)){const m=G[G.length>>1];bad.push({lat:m[1],lon:m[0]});if(!bans.some(b=>b.i===e.id)){const c=cs.adr||(cs.adr=[]);if(!c.some(w=>w.i===e.id))c.push({i:e.id,t:g,g:G})}}}
  const rn=lezRuns(r,j.elements||[]).filter(x=>x.b-x.a>150),E=[0,r.len,...stops_().map(v=>N.snap(r,v.p).along)],cut=[];let must=false;
  for(const x of rn){const no=lezNo(x),hw=m=>(r.mans.filter(q=>q.at<=m).pop()||{}).highway;if(no&&!E.some(e=>e>=x.a-120&&e<=x.b+120)&&!hw((x.a+x.b)/2)){for(const m of[x.a+60,(x.a+x.b)/2,x.b-60])cut.push(N.at(r,m).p)}else if(no)must=true;nm.add(x.n)}
  if(cut.length&&lezTry<4){lezTry++;shutAdd(dest,cut);return calc(dest,mode==="nav")}
  const z=[...nm].filter(Boolean);if(z.length)add(must||cut.length?0:4,t("lez",{n:z.slice(0,3).join(", ")}),must||cut.length>0);
  if(!bad.length&&shut.length&&tunTry)add(3,t("tunav")+".");
  if(bad.length){if(tunTry<3){tunTry++;shutAdd(dest,bad.map(b=>[b.lon,b.lat]));return calc(dest,mode==="nav")}drawBans();onBans();add(0,t("nopass")+": "+t("tun",{v:truck.code||"E"})+".",true)}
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
    // Πριν από έξοδο ή διχάλα, μπλε μόνο στις λωρίδες που πάνε εκεί που πάω εγώ
    for(const m of r.mans){const j=r.jn&&r.jn[m.i];if(!j||!j.n||!j.use.length||!j.use.every((v,i)=>!i||v===j.use[i-1]+1))continue;const lo=Math.max(0,m.at-(j.mw?700:220)),hi=m.at,add=[];
      for(let i=run.length-1;i>=0;i--){const x=run[i];if(x.u||x.b<=lo||x.a>=hi)continue;run.splice(i,1);if(x.a<lo)add.push({...x,b:lo});if(x.b>hi)add.push({...x,a:hi});add.push({...x,a:Math.max(lo,x.a),b:Math.min(hi,x.b),n:j.n,u:[j.use[0],j.use[j.use.length-1]]})}run.push(...add)}
    for(const x of run){if(!x.n||x.b-x.a<2)continue;const pts=[N.at(r,x.a).p,...r.pts.filter((p,i)=>r.cum[i]>x.a&&r.cum[i]<x.b),N.at(r,x.b).p];if(pts.length<2)continue;const mid=satOn||!x.two,lw=(mid?1.7:.85)/x.n,sh=!mid?x.n/2*(/^(GB|IE|MT|CY)$/.test(Rules.country(pts[0])||"")?-1:1):0,g={type:"LineString",coordinates:pts};
      f.push({type:"Feature",properties:{k:"w",n:x.n*lw,o:sh*lw},geometry:g});if(x.u)f.push({type:"Feature",properties:{k:"u",n:(x.u[1]-x.u[0]+.94)*lw,o:(sh+(x.u[0]+x.u[1]+1)/2-x.n/2)*lw},geometry:g});else f.push({type:"Feature",properties:{k:"u",n:.8,o:sh*lw},geometry:g});
      for(let i=1;i<x.n;i++)f.push({type:"Feature",properties:{k:"d",n:x.n,o:(sh+i-x.n/2)*lw},geometry:g});for(const e of[-1,1])f.push({type:"Feature",properties:{k:"e",n:x.n,o:(sh+e*x.n/2)*lw},geometry:g})}}
  const sig=f.length+"|"+(r?r.at:"")+"|"+satOn+"|"+f.map(x=>x.properties.k+x.properties.n+x.properties.o+x.geometry.coordinates.length).join();if(sig===lanesOn.s)return;lanesOn.s=sig;map.getSource("lanes").setData({type:"FeatureCollection",features:f});
}
/* βενζινάδικο μπροστά: κουμπάκι που αναβοσβήνει, απόσταση, και ένα τινγκ */
let fuels=[],fuelTo=-1,fuelBusy=0,fuelR=null,fuelOff={},ac=null;const fuelOn=()=>S.get("fuel",true)||S.get("parkon",true);
function ting(){if(muted)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume();window.tings=(window.tings||0)+1;for(const[f,g]of[[1568,.3],[3136,.12],[4704,.05]]){const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.setValueAtTime(g,ac.currentTime);v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+1.1);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+1.15)}}catch{}}
async function fuelLoad(r){
  if(fuelR!==r){fuelR=r;fuels=[];fuelTo=-1}if(fuelTo>=r.len||fuelTo>=0&&along<fuelTo-22000||Date.now()<fuelBusy)return;fuelBusy=Date.now()+40000;const from=Math.max(0,fuelTo<0?along:fuelTo),to=Math.min(r.len,from+45000);
  try{const L=[];for(let m=from;m<to;m+=350)L.push(N.at(r,m).p);L.push(N.at(r,to).p);const j=await over(`[out:json][timeout:25];nwr(around:430,${L.map(p=>p[1].toFixed(5)+","+p[0].toFixed(5)).join(",")})["amenity"="fuel"];out center tags 200;`.replace("nwr(around","(nwr(around").replace(/nwr(\(around:430,[^)]*\))\["amenity"="fuel"\];/,(m,a)=>`nwr${a}["amenity"="fuel"];nwr${a}["highway"~"^(services|rest_area)$"];${truck.kind==="car"?"":`nwr${a}["amenity"="parking"]["${truck.kind==="bus"?"bus":"hgv"}"~"^(yes|designated)$"];`});`));if(fuelR!==r)return;
    const all=Q.parse(j.elements||[],truck),svs=all.filter(x=>x.sv);all.sort((a,b)=>(b.sv||0)-(a.sv||0)||b.k.includes("fuel")-a.k.includes("fuel"));for(const x of all){const k=x.k.includes("fuel")?"fuel":x.k.includes("park")?"park":"";if(!k)continue;const q=N.snap(r,x.p,from-100,to+400),hw=(r.mans.filter(m=>m.at<=q.along).pop()||{}).highway,lh=/^(GB|IE|MT|CY)$/.test(Rules.country(x.p)||"");
      // Στην εθνική μόνο της δικής μου πλευράς, αλλιώς μόνο δίπλα στον δρόμο
      const o=((N.bearing(q.p,x.p)-q.dir+540)%360)-180,mine=lh?o<0:o>0;if(hw?!mine||q.off>420:q.off>(k==="park"?200:90))continue;
      // Σταθμός της ίδιας της εθνικής, από τη δική μου πλευρά: μετράει αμέσως, χωρίς άλλον έλεγχο
      const sure=hw&&(x.sv||svs.some(y=>{if(N.dist(y.p,x.p)>450)return false;const g=N.snap(r,y.p,from-100,to+400),h=((N.bearing(g.p,y.p)-g.dir+540)%360)-180;return(lh?h<0:h>0)}))||!hw&&k==="fuel"&&q.off<32;if(!fuels.some(y=>y.k===k&&Math.abs(y.at-q.along)<(hw?600:120)&&y.mine===mine))fuels.push({k,r:o>0,at:q.along,n:x.n,mine,hw:!!hw,p:x.p,fee:x.free,id:x.p.join(),pk:k==="fuel"&&(x.k.includes("park")||x.near),...(sure?{ok:1}:{})})}
    fuels.sort((a,b)=>a.at-b.at);fuelTo=to;fuelBusy=0}catch{fuelBusy=Date.now()+25000}
}
// Μένει μόνο ό,τι είναι πάνω στον δρόμο μου: πάω ως την αντλία και ξαναβγαίνω, και αν χρειαστεί έστω και ένας άλλος δρόμος, δεν μετράει
let fuelAsk=0;
async function fuelCheck(r){
  if(Date.now()<fuelAsk)return;const f=fuels.find(x=>x.ok==null&&wayOn(x.k)&&x.at>along+300&&x.at-along<40000);if(!f)return;fuelAsk=Date.now()+45000;
  try{
    const a=Math.max(along+50,f.at-(f.hw?1800:500)),b=Math.min(r.len,f.at+(f.hw?2200:500)),A=N.at(r,a),B=N.at(r,b),c=KIND[truck.kind].cost,L=(p,o)=>({lat:p[1],lon:p[0],type:"break",...o}),H=d=>({heading:Math.round((d+360)%360),heading_tolerance:45});
    const j=await http("https://valhalla1.openstreetmap.de/route",JSON.stringify({locations:[L(A.p,H(A.dir)),L(f.p,f.hw?{search_filter:{max_road_class:"primary"}}:{}),L(B.p,H(B.dir))],costing:c,costing_options:{[c]:{height:truck.height,width:truck.width,length:truck.length,weight:truck.weight,use_highways:1}},units:"kilometers"}));
    const G=j.trip.legs.map(l=>N.decode(l.shape)),len=j.trip.legs.reduce((q,l)=>q+l.summary.length*1000,0);
    if(len-(b-a)>(f.hw?1200:400))f.ok=0;
    else{
      const own=p=>N.snap(r,p,a-200,b+200).off<18;let ok=1,oth=0;
      for(const g of G){if(!ok||g.length<2)continue;
        const e=await http("https://valhalla1.openstreetmap.de/trace_attributes",JSON.stringify({encoded_polyline:N.encode(g),shape_match:"walk_or_snap",costing:c,units:"kilometers",filters:{attributes:["edge.road_class","edge.use","edge.begin_shape_index","edge.end_shape_index","shape"],action:"include"}})),P=e.shape?N.decode(e.shape):g;
        for(const x of e.edges||[]){if(x.road_class==="service_other"||/ramp|turn_channel|rest_area|service_area|driveway|parking_aisle/.test(x.use||"")||f.hw&&x.road_class==="motorway")continue;
          const i=x.begin_shape_index,k=x.end_shape_index,m=i+k>>1,q=k-i>1?P[m]:[(P[i][0]+P[k][0])/2,(P[i][1]+P[k][1])/2];if(N.dist(P[i],P[k])>12&&!own(q)&&(oth+=N.dist(P[i],P[k]))>160){ok=0;break}}}
      f.ok=ok}
    fuelAsk=Date.now()+1500}
  catch(e){f.no=(f.no||0)+1;if(e.code&&e.code<500&&e.code!==429||f.no>3)f.ok=0;fuelAsk=Date.now()+(f.ok===0?1500:12000)}
}
// Μεγάλες πινακίδες πάνω στον χάρτη, για όσα είναι πάνω στον δρόμο μου
let wpin={};
function wayPins(){const on={};if(ready&&mode==="nav"&&route&&fuelR===route)for(const f of fuels){if(!f.ok||!wayOn(f.k)||f.at<along-150||f.at-along>12000)continue;const m=fuels.find(x=>x!==f&&x.ok&&wayOn(x.k)&&x.k!==f.k&&Math.abs(x.at-f.at)<800);if(m&&f.k==="park")continue;const sh=svH(f,m),id=f.id+(m?"+":"")+sh.length;on[id]=1;
    if(!wpin[id])wpin[id]=mk("way",`<div>${f.k==="fuel"?`<u>${gasSvg}</u>`:""}${f.k==="park"||m||f.pk?'<u class="p">P</u>':""}${sh.replace(/<svg/g,'<u class="s"><svg').replace(/<\/svg>/g,"</svg></u>")}</div>`,f.p,{anchor:"bottom"});wpin[id].getElement().classList.toggle("hot",f.at-along<1050&&f.at>along-30)}
  for(const k in wpin)if(!on[k]){wpin[k].remove();delete wpin[k]}}
// Χωρίς ίντερνετ ή όταν αργεί: τα βενζινάδικα που έχει ήδη μέσα του ο χάρτης
let tfT=0;function tileFuel(r){if(!ready||fuelR!==r||Date.now()-tfT<5000||map.getZoom()<13)return;tfT=Date.now();let F=[];try{F=map.querySourceFeatures("openmaptiles",{sourceLayer:"poi",filter:["==",["get","class"],"fuel"]})}catch{}
  for(const e of F){const p=e.geometry&&e.geometry.type==="Point"&&e.geometry.coordinates;if(!p)continue;const q=N.snap(r,p,along,along+3500);if(q.along<=along+60||fuels.some(y=>y.k==="fuel"&&Math.abs(y.at-q.along)<250))continue;const hw=(r.mans.filter(m=>m.at<=q.along).pop()||{}).highway,lh=/^(GB|IE|MT|CY)$/.test(Rules.country(p)||""),o=((N.bearing(q.p,p)-q.dir+540)%360)-180,mine=lh?o<0:o>0;
    if(hw?!mine||q.off>300:q.off>60)continue;fuels.push({k:"fuel",r:o>0,at:q.along,n:(e.properties||{}).name||"",mine,hw:!!hw,p,id:p.join(),...(!hw&&q.off<32?{ok:1}:{})});fuels.sort((a,b)=>a.at-b.at)}}
// Μεγάλο μπλε P σε κάθε πάρκινγκ φορτηγών γύρω μου
let pkA=null,pkB=0,pkL=S.get("pks",[]);const pImg=()=>{const c=document.createElement("canvas");c.width=c.height=88;const x=c.getContext("2d");x.fillStyle="#fff";x.beginPath();x.roundRect?x.roundRect(0,0,88,88,18):x.rect(0,0,88,88);x.fill();x.fillStyle="#0b4ea2";x.beginPath();x.roundRect?x.roundRect(6,6,76,76,13):x.rect(6,6,76,76);x.fill();x.fillStyle="#fff";x.font="900 66px Sofia,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("P",44,48);return x.getImageData(0,0,88,88)};
function pkDraw(){if(!ready)return;if(!map.getSource("pks")){if(!map.hasImage("pk-i"))map.addImage("pk-i",pImg(),{pixelRatio:2});map.addSource("pks",{type:"geojson",data:{type:"FeatureCollection",features:[]}});map.addLayer({id:"pks",type:"symbol",source:"pks",minzoom:8.5,layout:{"icon-image":"pk-i","icon-size":["interpolate",["linear"],["zoom"],8.5,.5,12,.8,15,1.15],"icon-allow-overlap":["step",["zoom"],false,12,true],"icon-pitch-alignment":"viewport","icon-rotation-alignment":"viewport","text-field":["get","f"],"text-font":(map.getStyle().layers.find(l=>l.layout&&l.layout["text-font"])||{layout:{"text-font":["Noto Sans Bold"]}}).layout["text-font"],"text-size":15,"text-offset":[0,1.7],"text-optional":true,"text-allow-overlap":true},paint:{"text-color":"#0b4ea2","text-halo-color":"#fff","text-halo-width":2}});
    map.on("click","pks",e=>{const f=e.features&&e.features[0];if(f&&mode!=="nav")spot(f.geometry.coordinates,{n:f.properties.n||t("park"),p:f.geometry.coordinates})})}
  map.getSource("pks").setData({type:"FeatureCollection",features:truck&&truck.kind!=="car"?[...pkL.filter(x=>!pkF.some(f=>N.dist(f.p,x)<500)),...pkF.map(f=>[f.p[0],f.p[1],f.n+" · "+f.f+" "+More.x("free"),f.f+" "+More.x("free")])].map(x=>({type:"Feature",properties:{n:x[2],f:x[3]||""},geometry:{type:"Point",coordinates:[x[0],x[1]]}})):[]})}
async function pkLoad(){if(!me||!truck||truck.kind==="car"||!ready||Date.now()<pkB)return;if(!map.getSource("pks"))pkDraw();const p=mode==="nav"&&route?N.at(route,Math.min(route.len,along+9000)).p:me.p;if(pkA&&N.dist(pkA,p)<9000)return;pkB=Date.now()+45000;const A=`(around:26000,${p[1].toFixed(4)},${p[0].toFixed(4)})`,H=truck.kind==="bus"?"bus":"hgv";
  try{const j=await over(`[out:json][timeout:25];(nwr${A}["highway"~"^(services|rest_area)$"];nwr${A}["amenity"="parking"]["${H}"~"^(yes|designated|only)$"];nwr${A}["amenity"="parking"]["parking"="truck"];);out center tags 400;`,40000,2);pkL=Q.parse(j.elements||[],truck).filter(x=>x.k.includes("park")).map(x=>[+x.p[0].toFixed(5),+x.p[1].toFixed(5),x.n]);S.set("pks",pkL);pkA=p;pkB=Date.now()+8000;pkDraw()}catch{pkB=Date.now()+20000}}
setInterval(pkLoad,4000);
/* Ανεμογεννήτριες γύρω μου, στις πραγματικές τους θέσεις */
let wtA=null,wtB=0,wtL=S.get("wts",[]),wtR=0;
function wtDraw(){if(!ready)return;if(!map.getSource("wts")){if(!map.hasImage("wt-i"))map.addImage("wt-i",Extra.mill(0,night),{pixelRatio:2});map.addSource("wts",{type:"geojson",data:{type:"FeatureCollection",features:[]}});map.addLayer({id:"wts",type:"symbol",source:"wts",minzoom:10.5,layout:{"icon-image":"wt-i","icon-anchor":"bottom","icon-size":["interpolate",["linear"],["zoom"],10.5,.3,13,.5,15,.85,17,1.5],"icon-allow-overlap":["step",["zoom"],false,12.5,true],"icon-ignore-placement":true,"icon-pitch-alignment":"viewport","icon-rotation-alignment":"viewport"}},map.getLayer("pks")?"pks":undefined)}
  map.getSource("wts").setData({type:"FeatureCollection",features:wtL.map(p=>({type:"Feature",properties:{},geometry:{type:"Point",coordinates:p}}))})}
async function wtLoad(){if(!me||!ready||document.hidden||Date.now()<wtB||!fxOn())return;if(!map.getSource("wts"))wtDraw();const p=mode==="nav"&&route?N.at(route,Math.min(route.len,along+8000)).p:me.p;if(wtA&&N.dist(wtA,p)<8000)return;wtB=Date.now()+60000;
  try{const j=await over(`[out:json][timeout:25];node(around:20000,${p[1].toFixed(3)},${p[0].toFixed(3)})["power"="generator"]["generator:source"="wind"];out skel 500;`,40000,2);wtL=(j.elements||[]).map(e=>[+e.lon.toFixed(5),+e.lat.toFixed(5)]);S.set("wts",wtL);wtA=p;wtB=Date.now()+8000;wtDraw()}catch{wtB=Date.now()+45000}}
setInterval(wtLoad,5000);
setInterval(()=>{if(!ready||document.hidden||cur!=="map"||!wtL.length||!map.getLayer("wts")||map.getZoom()<12.5)return;const B=map.getBounds();if(!wtL.some(p=>p[0]>B.getWest()&&p[0]<B.getEast()&&p[1]>B.getSouth()&&p[1]<B.getNorth()))return;wtR+=.16;try{map.updateImage("wt-i",Extra.mill(wtR,night))}catch{}},180);
/* Ζωντανή κίνηση, γέφυρες, έργα και κλεισίματα από το ολλανδικό κράτος (NDW). Μόνο ό,τι είναι πάνω στη διαδρομή */
let nlR=[],nlFor=null,nlT={},nlC={};
const nlGet=(f,b,ms=40000)=>new Promise((ok,bad)=>{if(!A||!A.nl)return bad(Error("net"));const id=++hid,k=setTimeout(()=>{delete hw[id];bad(Error("net"))},ms);hw[id]=r=>{clearTimeout(k);if(r.code!==200)return bad(Error("api"));try{ok(JSON.parse(r.body))}catch{bad(Error("busy"))}};A.nl(id,f,b[0],b[1],b[2],b[3])});
function nlKind(e){const[ty,s,en,g,c]=e,P=[];for(let i=0;i+1<c.length;i+=2)P.push([c[i+1],c[i]]);const n=Date.now(),S=Date.parse(s),E=Date.parse(en),gm=g.generalNetworkManagementType||"",rm=g.roadOrCarriagewayOrLaneManagementType||"";if(g.validityStatus==="suspended"||g.operatorActionStatus&&/finished|cancel/i.test(g.operatorActionStatus))return null;
  let type="",k="";if(ty==="AbnormalTraffic"){type="jam";k=/slow|heavy|free/i.test(g.abnormalTrafficType||"")?"o":"r";if(/freeTraffic|unspecified/i.test(g.abnormalTrafficType||""))return null}else if(ty==="Accident")type="accident";else if(ty==="VehicleObstruction")type="broken";else if(/Obstruction$/.test(ty))type="object";else if(/Works$/.test(ty))type="works";else if(/bridge/i.test(gm))type="bopen";else if(/roadClosed|carriagewayClosures|closed/i.test(rm))type="closed";else if(/laneClosure|lanesClosed|narrow/i.test(rm))type="lane";if(!type)return null;
  if(type==="bopen"?!(S<n+12e5&&(!E||E>n)):S>n+3e5||E&&E<n)return null;
  return{type,k,P,n,E}}
function nlOne(e,r){const z=nlKind(e);if(!z)return null;const{type,k,P,n,E}=z;
  // Στις διπλές λεωφόρους (Α2 και Ν2 στο Αϊντχόφεν) η γραμμή της κίνησης πέφτει δίπλα από τη δική μου. Αν πάει προς τα εκεί που πάω, μετράει
  const Q2=P.map(p=>N.snap(r,p)),lim=type==="bopen"?40:P.length>1?type==="jam"&&Q2[Q2.length-1].along>Q2[0].along+60?34:12:14;let on=Q2.filter(q=>q.off<lim);const a=Q2[0],b=Q2[Q2.length-1];if(P.length>1&&on.length<Math.max(2,P.length*.6)&&b.along>a.along)on=Q2.filter(q=>q.off<20);if(!on.length||P.length>1&&type!=="bopen"&&on.length<2)return null;
  const at=Math.min(...on.map(q=>q.along)),to=Math.max(...on.map(q=>q.along)),len=to-at,x=type==="bopen"?More.x("bopen")+(E?" "+More.x("till",{x:hm(E)}):""):t(type)+(type==="jam"&&len>300?" "+I.km(len):"");return{nl:1,type,k,p:N.at(r,at).p,at,to,x,id:"nl"+type+Math.round(at/250),t:n}}
function nlMake(r){const L=[];for(const f in nlC)for(const e of nlC[f]){let x=null;try{x=nlOne(e,r)}catch{}if(x&&!L.some(y=>y.type===x.type&&Math.abs(y.at-x.at)<250&&(y.to-y.at)>=(x.to-x.at)-1))L.push(x)}for(const x of flowOn(r))if(!L.some(y=>y.type==="jam"&&y.at<x.to&&y.to>x.at))L.push(x);nlR=L.sort((a,b)=>a.at-b.at);nlDraw()}
/* Μετρημένες ταχύτητες (Ολλανδία, NDW, μέσα από τον δικό μας server). Ο δρόμος βάφεται μόνο όπου μετρήθηκε αργή κίνηση, για αυτόν τον δρόμο.
   Χωρίς μέτρηση ή με μέτρηση πάνω από 10 λεπτά δεν λέει τίποτα: άγνωστο, ποτέ «ελεύθερος» */
let flw=null,flwT=0,flwB=0;
function flowOn(r){if(!flw||flw.r!==r||!flw.t||Date.now()-flw.t>6e5)return[];const o=[];for(const[x,y,b,v]of flw.s){const s=N.snap(r,[x,y]);if(s.off>(b<0?9:28)||b>=0&&Math.abs((b-s.dir+540)%360-180)>50)continue;const m=r.mans.filter(m=>m.at<=s.along).pop()||{},L=(m.end||0)-m.at,e=m.highway?85:Math.min(80,Math.max(30,m.time>0&&L>300?L/m.time*3.6:60)),q=v/e;if(q>.65)continue;o.push({at:Math.max(0,s.along-350),to:Math.min(r.len,s.along+350),k:q<=.35?"r":"o"})}
  o.sort((a,b)=>a.at-b.at);const G=[];for(const z of o){const g=G[G.length-1];if(g&&z.at-g.to<700&&z.k===g.k)g.to=Math.max(g.to,z.to);else{if(g&&z.at<g.to)z.at=g.to;if(z.to>z.at)G.push(z)}}
  return G.map(g=>({nl:1,type:"jam",k:g.k,p:N.at(r,g.at).p,at:g.at,to:g.to,x:t("jam")+(g.to-g.at>800?" "+I.km(g.to-g.at):""),id:"nlflow"+Math.round(g.at/500),t:flw.t}))}
async function flowLoad(){const r=route,n=Date.now();if(!TW.flow||!ON||!r||!me||mode==="map"||document.hidden||flwB||n<flwT)return;let a=90,b=180,c=-90,d=-180,nl=0;for(let m=along;m<=Math.min(r.len,along+80000);m+=1000){const p=N.at(r,m).p;if(m%5000<1000&&Rules.country(p)==="NL")nl=1;a=Math.min(a,p[1]);c=Math.max(c,p[1]);b=Math.min(b,p[0]);d=Math.max(d,p[0])}if(!nl){flwT=n+6e4;return}
  flwB=1;flwT=n+18e4;const f=x=>+x.toFixed(2);try{const j=await rpc("tw_flow",{a:f(a-.02),b:f(b-.03),c:f(c+.02),d:f(d+.03)});flw=j&&j.t&&Array.isArray(j.s)?{r,t:+j.t,s:j.s}:null}catch{flwT=Date.now()+6e4}flwB=0;if(route===r){if(nlFor!==r){nlFor=r;nlR=[];nlT={};nlC={}}nlMake(r)}}
setInterval(()=>flowLoad().catch(()=>{flwB=0}),5000);
function nlDraw(){if(!ready||!map.getSource("jams"))return;const r=route,F=[];if(!r)for(const j of nlA)if(j.type==="jam"&&j.P.length>1)F.push({type:"Feature",properties:{k:j.k},geometry:{type:"LineString",coordinates:j.P}});if(r&&nlFor===r)for(const j of nlR)if(j.type==="jam"&&j.to-j.at>50)F.push({type:"Feature",properties:{k:j.k},geometry:{type:"LineString",coordinates:[N.at(r,j.at).p,...r.pts.filter((p,i)=>r.cum[i]>j.at&&r.cum[i]<j.to),N.at(r,j.to).p]}});for(const q of repJams())F.push(q);map.getSource("jams").setData({type:"FeatureCollection",features:F});nlPins()}
/* Κίνηση που λένε οι οδηγοί: ο πρώτος βάφει τον δρόμο πορτοκαλί, ο δεύτερος στο ίδιο σημείο κόκκινο. Για μία ώρα */
const angD=(a,b)=>Math.abs((a-b+540)%360-180);let rjC={};
function rjLine(r){const R=route;if(R){const q=N.snap(R,r.p);if(q.off<40&&(r.d==null||angD(N.at(R,q.along).dir,r.d)<70)){const a=Math.max(0,q.along-250),b=Math.min(R.len,q.along+550);return[[N.at(R,a).p,...R.pts.filter((p,i)=>R.cum[i]>a&&R.cum[i]<b),N.at(R,b).p]]}}
  if(rjC[r.id])return rjC[r.id];if(r.d==null)return[];let Q=[];try{Q=map.querySourceFeatures("openmaptiles",{sourceLayer:"transportation",filter:["in",["get","class"],["literal",["motorway","trunk","primary","secondary","tertiary","minor"]]]})}catch{}
  const k=Math.cos(r.p[1]*Math.PI/180)*111320,z=r.d*Math.PI/180,sn=Math.sin(z),cs=Math.cos(z),xy=p=>{const x=(p[0]-r.p[0])*k,y=(p[1]-r.p[1])*110540;return[x*sn+y*cs,x*cs-y*sn]},o=[],seen=new Set;
  for(const f of Q){const G=f.geometry.type==="LineString"?[f.geometry.coordinates]:f.geometry.type==="MultiLineString"?f.geometry.coordinates:[];for(const g of G){let c=[];const end=()=>{if(c.length>1){const s=c.map(p=>p.map(v=>v.toFixed(5)).join()).join("|");if(!seen.has(s)){seen.add(s);o.push(c)}}c=[]};
    for(let i=1;i<g.length;i++){const a=xy(g[i-1]),b=xy(g[i]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],h=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,one=+(f.properties||{}).oneway===1,ok=m[0]>-300&&m[0]<600&&Math.abs(m[1])<14+Math.abs(m[0])*.12&&(one?Math.abs(h)<35:Math.min(Math.abs(h),180-Math.abs(h))<35);if(!ok){end();continue}if(!c.length)c.push(g[i-1]);c.push(g[i])}end()}}
  if(o.length)rjC[r.id]=o;return o}
function repJams(){const L=reps.filter(r=>r.type==="jam"&&live(r)&&Date.now()-r.t<36e5&&(!me||N.dist(r.p,me.p)<60000)),o=[];for(const r of L){const two=(r.ok||0)>0||L.some(x=>x!==r&&N.dist(x.p,r.p)<600&&(x.d==null||r.d==null||angD(x.d,r.d)<70));for(const c of rjLine(r))o.push({type:"Feature",properties:{k:two?"r":"o"},geometry:{type:"LineString",coordinates:c}})}return o.sort((a,b)=>(a.properties.k==="r")-(b.properties.k==="r"))}
setInterval(()=>{if(!document.hidden&&reps.some(r=>r.type==="jam"))nlDraw()},6000);
let nlP=[];function nlPins(){for(const m of nlP)m.remove();nlP=[];if(ready&&!route&&me)for(const j of nlA.filter(j=>j.type!=="jam"&&j.type!=="works"&&N.dist(j.P[0],me.p)<25000).slice(0,14)){const m=mk("pin",T[j.type][2],j.P[0]);m.getElement().style.background=T[j.type][1];m.getElement().onclick=e=>{e.stopPropagation();toast(t(j.type))};nlP.push(m)}if(ready&&route&&nlFor===route&&mode!=="map")for(const j of nlR.filter(j=>j.type!=="jam"&&j.at>along-50).slice(0,12)){const m=mk("pin",T[j.type][2],j.p);m.getElement().style.background=T[j.type][1];m.getElement().onclick=e=>{e.stopPropagation();toast(j.x)};nlP.push(m)}}
// Χωρίς προορισμό: κίνηση, ατυχήματα και κλεισίματα γύρω μου, κατευθείαν στον χάρτη
let nlA=[],nlAT=0,nlAP=null,nlAB=0;
async function nlFree(){if(!A||!A.nl||route||!me||!ready||document.hidden||nlAB||Date.now()<nlAT&&nlAP&&N.dist(nlAP,me.p)<12000)return;const c=Rules.country(me.p),F=NLF[c]||[];if(!F.length){if(nlA.length){nlA=[];nlDraw()}nlAT=Date.now()+6e4;nlAP=me.p;return}
  nlAB=1;const p=me.p,o=[];let bad=0;for(const[f]of F)try{for(const e of await nlGet(f,[p[1]-.27,p[0]-.43,p[1]+.27,p[0]+.43])){let z=null;try{z=nlKind(e)}catch{}if(z&&z.P.length)o.push(z)}}catch{bad++}nlAB=0;nlAT=Date.now()+(bad===F.length?3e4:9e4);nlAP=p;if(bad<F.length)nlA=o;if(!route)nlDraw()}
setInterval(()=>nlFree().catch(()=>{nlAB=0}),4000);
async function nlLoad(){if(!A||!A.nl||!route||mode==="map"||document.hidden){if(nlR.length&&mode==="map"){nlR=[];nlFor=null;nlDraw()}return}const r=route,n=Date.now();if(nlFor!==r){nlFor=r;nlR=[];nlT={};nlC={};nlDraw()}
  let mn=[90,180],mx=[-90,-180];const C=new Set;for(let m=along;m<=Math.min(r.len,along+80000);m+=1500){const p=N.at(r,m).p;if((m-along)%6000<1500)C.add(Rules.country(p));mn=[Math.min(mn[0],p[1]),Math.min(mn[1],p[0])];mx=[Math.max(mx[0],p[1]),Math.max(mx[1],p[0])]}const box=[mn[0]-.02,mn[1]-.03,mx[0]+.02,mx[1]+.03];
  const L=[];for(const c of C)for(const[f,ev]of NLF[c]||[])L.push([f,ev,()=>nlGet(f,box)]);if(C.has("DE"))for(const a of deRoads(r))for(const k of["warning","closure","roadworks"])L.push(["de"+a+k,k==="warning"?12e4:6e5,()=>deGet(a,k)]);if(C.has("FI"))L.push(["fi",12e4,()=>fiGet(box)]);
  for(const[f,ev,get]of L){if(n<(nlT[f]||0))continue;nlT[f]=n+ev;try{const j=await get();if(route!==r)return;nlC[f]=j;nlMake(r)}catch{nlT[f]=Date.now()+45000}}}
/* Οι επίσημες ζωντανές πηγές κάθε χώρας, χωρίς κλειδί: Ολλανδία, Βέλγιο (Φλάνδρα), Γαλλία, Λουξεμβούργο, Ισπανία, Γερμανία, Φινλανδία */
const NLF={NL:[["actueel_beeld.xml.gz",9e4],["planningsfeed_brugopeningen.xml.gz",12e4],["tijdelijke_verkeersmaatregelen_afsluitingen.xml.gz",3e5]],BE:[["@be",12e4]],FR:[["@fr",3e5]],LU:[["@lu",9e4]],ES:[["@es",12e4]]};
function deRoads(r){const S=new Set;for(const m of r.mans)if((m.end??m.at)>along&&m.at<along+80000)for(const n of m.street_names||[]){const x=/^A ?(\d{1,3})$/.exec(n);if(x)S.add("A"+x[1])}return[...S].slice(0,5)}
const llOf=g=>{const c=!g?[]:g.type==="Point"?[g.coordinates]:g.type==="MultiLineString"||g.type==="MultiPoint"&&0?g.coordinates.flat():g.coordinates||[],st=Math.max(1,Math.ceil(c.length/60)),o=[];c.forEach((p,i)=>{if(i%st===0||i===c.length-1)o.push(p[1],p[0])});return o};
async function deGet(a,k){const j=await http("https://verkehr.autobahn.de/o/autobahn/"+a+"/services/"+k),o=[];for(const x of j[k]||[]){if(x.future===true)continue;const c=llOf(x.geometry);if(!c.length&&x.coordinate)c.push(+x.coordinate.lat,+x.coordinate.long);if(!c.length)continue;const s=(x.title||"")+" "+(x.subtitle||"")+" "+(x.description||[]).join(" "),ab=x.abnormalTrafficType||"";let ty="",g={};
  if(k==="closure"){if(x.display_type==="CLOSURE_ENTRY_EXIT")continue;ty="RoadOrCarriagewayOrLaneManagement";g={roadOrCarriagewayOrLaneManagementType:x.isBlocked==="true"||x.isBlocked===true||/^CLOSURE$/.test(x.display_type||"")?"roadClosed":"laneClosures"}}
  else if(k==="roadworks"){ty="MaintenanceWorks"}
  else if(/unfall/i.test(s))ty="Accident";else if(/gesperrt|vollsperrung/i.test(s)&&!/fahrstreifen gesperrt|spur gesperrt/i.test(s)){ty="RoadOrCarriagewayOrLaneManagement";g={roadOrCarriagewayOrLaneManagementType:"roadClosed"}}
  else if(ab||/stau|stockend|zähfließ/i.test(s)){ty="AbnormalTraffic";g={abnormalTrafficType:/SLOW|HEAVY|zähfließ|stockend/i.test(ab+" "+s)&&!/STATIONARY|QUEUING/i.test(ab)?"slowTraffic":"stationaryTraffic"}}
  else if(/panne|defekt|liegengeblieben/i.test(s))ty="VehicleObstruction";else if(/gegenst|gefahr|hindernis|tiere|personen/i.test(s))ty="GeneralObstruction";
  if(ty)o.push([ty,x.startTimestamp||"","",g,c])}return o}
async function fiGet(b){const o=[];for(const st of["TRAFFIC_ANNOUNCEMENT","ROAD_WORK"]){const j=await http("https://tie.digitraffic.fi/api/traffic-message/v1/messages?inactiveHours=0&includeAreaGeometry=false&situationType="+st);for(const f of j.features||[]){const c=llOf(f.geometry);if(!c.length||!c.some((v,i)=>i%2===0&&v>b[0]&&v<b[2]&&c[i+1]>b[1]&&c[i+1]<b[3]))continue;const q=f.properties||{},a=(q.announcements||[])[0]||{},s=JSON.stringify(a.features||"")+(a.title||""),t=a.timeAndDuration||{};let ty="",g={};if(st==="ROAD_WORK")ty="MaintenanceWorks";else if(/^Accident|ACCIDENT/i.test(q.trafficAnnouncementType||"")||/onnettomuus/i.test(s))ty="Accident";else if(/tie on suljettu/i.test(s)){ty="RoadOrCarriagewayOrLaneManagement";g={roadOrCarriagewayOrLaneManagementType:"roadClosed"}}else if(/ruuhk/i.test(s)){ty="AbnormalTraffic";g={abnormalTrafficType:"slowTraffic"}}else if(/ajokaisto/i.test(s)){ty="RoadOrCarriagewayOrLaneManagement";g={roadOrCarriagewayOrLaneManagementType:"laneClosures"}}if(ty)o.push([ty,t.startTime||"",t.endTime||"",g,c])}}return o}
setInterval(nlLoad,5000);
/* Πινακίδα της χώρας εκεί που η διαδρομή περνάει τα σύνορα. Παίρνει το ακριβές σημείο από τη γραμμή του χάρτη, όταν φορτώσει */
/* Δορυφόρος: καθαρές αεροφωτογραφίες από τις επίσημες ανοιχτές υπηρεσίες. Για όλους τους οδηγούς */
const G3="SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}",WM="SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&STYLES=&SRS=EPSG:3857&WIDTH=256&HEIGHT=256&FORMAT=image/jpeg&BBOX={bbox-epsg-3857}";
const satMsg=()=>({el:"Ο δορυφόρος αργεί. Συνεχίζω να προσπαθώ.",nl:"Satellietbeelden laden traag. Ik blijf proberen.",de:"Satellitenbilder laden langsam. Ich versuche es weiter."})[(document.documentElement.lang||"en").slice(0,2)]||"Satellite pictures are slow. Still trying.";
const SATS=[["w","https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg",[-25,34,45,72],13,'<a href="https://s2maps.eu">Sentinel-2 cloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017), CC BY 4.0'],
["NL","https://service.pdok.nl/hwh/luchtfotorgb/wmts/v1_0/Actueel_orthoHR/EPSG:3857/{z}/{x}/{y}.jpeg",[3.2,50.7,7.3,53.6],19,"Beeldmateriaal.nl / PDOK, CC BY 4.0"],["BE","https://geo.api.vlaanderen.be/OMWRGBMRVL/wmts?"+G3+"&LAYER=omwrgbmrvl&STYLE=&TILEMATRIXSET=GoogleMapsVL&FORMAT=image/png",[2.5,50.65,5.95,51.55],19,"© Digitaal Vlaanderen"],["BE","https://geoservices.wallonie.be/arcgis/rest/services/IMAGERIE/ORTHO_LAST/MapServer/export?bboxSR=3857&imageSR=3857&size=256,256&format=jpg&f=image&bbox={bbox-epsg-3857}",[2.8,49.45,6.45,50.85],19,"© SPW"],
["FR","https://data.geopf.fr/wmts?"+G3+"&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&FORMAT=image/jpeg",[-5.3,41.2,9.7,51.2],19,"© IGN"],["CH","https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg",[5.9,45.7,10.6,47.9],19,"© swisstopo"],["AT","https://mapsneu.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/{z}/{y}/{x}.jpeg",[9.4,46.3,17.2,49.1],19,"© basemap.at"],
["ES","https://www.ign.es/wmts/pnoa-ma?"+G3+"&LAYER=OI.OrthoimageCoverage&STYLE=default&TILEMATRIXSET=GoogleMapsCompatible&FORMAT=image/jpeg",[-9.4,35.9,4.4,43.9],19,"PNOA © IGN España"],["DE","https://www.wms.nrw.de/geobasis/wms_nw_dop?LAYERS=nw_dop_rgb&"+WM,[5.8,50.3,9.5,52.6],19,"© Geobasis NRW"],["DE","https://opendata.lgln.niedersachsen.de/doorman/noauth/dop_wms?LAYERS=ni_dop20&"+WM,[6.6,51.3,11.6,53.9],19,"© LGLN"],
["PL","https://mapy.geoportal.gov.pl/wss/service/PZGIK/ORTO/WMTS/StandardResolution?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTOFOTOMAPA&STYLE=default&TILEMATRIXSET=EPSG:3857&TILEMATRIX=EPSG:3857:{z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg",[14.1,49,24.2,54.9],19,"© GUGiK"],["LU","https://wms.geoportail.lu/opendata/wmts/ortho_latest/GLOBAL_WEBMERCATOR_4_V3/{z}/{x}/{y}.jpeg",[5.7,49.4,6.55,50.2],19,"© ACT Luxembourg"],["CZ","https://ags.cuzk.cz/arcgis1/rest/services/ORTOFOTO_WM/MapServer/tile/{z}/{y}/{x}",[12.1,48.5,18.9,51.1],19,"© ČÚZK"]];
let satH=[],satLive=false,satT=0,satN=0;const satU=u=>location.origin+"/sat?u="+encodeURIComponent(u).replace(/%7B(z|x|y|bbox-epsg-3857)%7D/g,"{$1}");
function satUI(){const b=$("satb");b.hidden=!!window.WEB;b.classList.toggle("on",satOn);b.setAttribute("aria-label",satOn?"Δρόμοι":"Δορυφόρος");b.innerHTML=satOn?'<svg viewBox="0 0 24 24"><path d="M8 3 4 21M16 3l4 18M12 4v3M12 10.500v3M12 17v3"/></svg>':'<svg viewBox="0 0 24 24"><path d="m13 7 4 4-6 6-4-4zM8.500 11.500 4 7l3-3 4.500 4.500M15.500 12.500 20 17l-3 3-4.500-4.500M4 15a5 5 0 0 0 5 5M4 18.500a1.500 1.500 0 0 0 1.500 1.500"/></svg>'}
/* Οι δρόμοι μένουν στην οθόνη ώσπου να έρθει η πρώτη εικόνα: ποτέ άσπρος χάρτης. Αν δεν έρθει, ξαναζητάει */
function satOff(){for(let i=0;i<SATS.length;i++)if(map.getLayer("sat"+i)){map.removeLayer("sat"+i);map.removeSource("sat"+i)}}
function satApply(){if(!ready)return;map.cancelPendingTileRequestsWhileZooming=satOn;if(!satApply.on){satApply.on=1;map.on("data",e=>{if(satOn&&!satLive&&e.tile&&e.tile.state==="loaded"&&e.tile.texture&&e.tile.texture.size[0]>1&&/^sat\d/.test(e.sourceId||"")){satLive=true;setTimeout(satApply,0)}})}
  if(satOn&&!satLive){if(!satT)satT=Date.now();else if(Date.now()-satT>20000){satOff();satT=Date.now();if(!satN++)toast(satMsg())}}else{satT=0;satN=0}
  const L=map.getStyle().layers;if(!satOn){satLive=false;satOff();for(const k of satH)if(map.getLayer(k))map.setLayoutProperty(k,"visibility","visible");satH=[];document.body.classList.remove("sato");cam.n3=null;near3d();return}
  const c=map.getCenter(),z=map.getZoom(),bf=(L.find(l=>!/^sat\d/.test(l.id)&&(l.type==="symbol"||l.source&&l.source!=="openmaptiles"&&l.source!=="ne2_shaded"))||{}).id;SATS.forEach((s,i)=>{const id="sat"+i,b=s[2],m=.35,need=c.lng>b[0]-m&&c.lng<b[2]+m&&c.lat>b[1]-m&&c.lat<b[3]+m&&(i===0||z>8);if(need&&!map.getLayer(id)){map.addSource(id,{type:"raster",tiles:[satU(s[1])],tileSize:QL?512:256,bounds:b,minzoom:i?8:0,maxzoom:s[3],attribution:s[4]});map.addLayer({id,type:"raster",source:id,paint:{"raster-fade-duration":150}},bf)}else if(!need&&map.getLayer(id)){map.removeLayer(id);map.removeSource(id)}});
  if(!satLive)return;for(const l of L)if(l.source==="openmaptiles"&&l.type!=="symbol"&&(l.layout||{}).visibility!=="none"&&!satH.includes(l.id)){satH.push(l.id);map.setLayoutProperty(l.id,"visibility","none")}document.body.classList.add("sato")}
$("satb").onclick=()=>{satOn=!satOn;satUI();satApply();lanesOn();if(ready&&map.getLayer("arrb-3"))map.setLayoutProperty("arrb-3","visibility",satOn||!D3?"none":"visible")};satUI();setInterval(()=>{if(satOn&&!document.hidden)try{satApply()}catch(e){}},2500);
let bdM=[],bdFor=null;const segX=(a,b,c,d)=>{const r=[b[0]-a[0],b[1]-a[1]],s=[d[0]-c[0],d[1]-c[1]],k=r[0]*s[1]-r[1]*s[0];if(!k)return null;const t=((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/k,u=((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/k;return t>=0&&t<=1&&u>=0&&u<=1?t:null};
function bdFind(r){if(r.bd)return r.bd;const o=[];let c0=Rules.country(N.at(r,0).p),m0=0;const st=Math.max(300,r.len/3000);for(let m=st;m<=r.len;m+=st){const c=Rules.country(N.at(r,m).p);if(!c)continue;if(c0&&c!==c0){let a=m0,b=m;for(let i=0;i<9;i++){const h=(a+b)/2,x=Rules.country(N.at(r,h).p);if(x===c0)a=h;else b=h}o.push({at:b,c,from:c0})}c0=c;m0=m}return r.bd=o.filter((x,i)=>!(o[i+1]&&o[i+1].at-x.at<400&&o[i+1].c===x.from)&&!(o[i-1]&&x.at-o[i-1].at<400&&o[i-1].from===x.c))}
function bdFix(r,x){if(x.ok||Math.abs(x.at-along)>4500||!ready)return false;let F=[];try{F=map.querySourceFeatures("openmaptiles",{sourceLayer:"boundary",filter:["==",["get","admin_level"],2]})}catch{}if(!F.length)return false;let best=null;const lo=Math.max(0,x.at-3500),hi=Math.min(r.len,x.at+3500),P=[];P.push([N.at(r,lo).p,lo]);r.pts.forEach((p,i)=>{if(r.cum[i]>lo&&r.cum[i]<hi)P.push([p,r.cum[i]])});P.push([N.at(r,hi).p,hi]);
  for(const f of F){const G=f.geometry.type==="LineString"?[f.geometry.coordinates]:f.geometry.type==="MultiLineString"?f.geometry.coordinates:[];for(const g of G)for(let j=1;j<g.length;j++){const c=g[j-1],d=g[j];for(let i=1;i<P.length;i++){const a=P[i-1][0],b=P[i][0];if(Math.max(c[0],d[0])<Math.min(a[0],b[0])||Math.min(c[0],d[0])>Math.max(a[0],b[0])||Math.max(c[1],d[1])<Math.min(a[1],b[1])||Math.min(c[1],d[1])>Math.max(a[1],b[1]))continue;const t=segX(a,b,c,d);if(t!=null){const m=P[i-1][1]+(P[i][1]-P[i-1][1])*t;if(best==null||Math.abs(m-x.at)<Math.abs(best-x.at))best=m}}}}if(best==null)return false;x.at=best;x.ok=1;return true}
function bdSign(c){const e=document.createElement("div");e.className="bdr";e.innerHTML=`<div>${/^(AT|BE|BG|HR|CY|CZ|DK|EE|FI|FR|DE|GR|HU|IE|IT|LV|LT|LU|MT|NL|PL|PT|RO|SK|SI|ES|SE)$/.test(c)?"<i>★</i>".repeat(12):""}<b>${esc(I.cname(c))}</b></div><u></u>`;return e}
function bdTick(){if(!ready||!me)return;const r=mode==="nav"||mode==="plan"?route:null;if(!r){for(const m of bdM)m.m.remove();bdM=[];bdFor=null;return}const L=bdFind(r);let ch=false;if(mode==="nav")for(const x of L)if(bdFix(r,x))ch=true;if(bdFor===r&&!ch)return;for(const m of bdM)m.m.remove();bdFor=r;bdM=L.map(x=>({x,m:mk("bdr",bdSign(x.c).innerHTML,N.at(r,x.at).p,{anchor:"bottom"})}));bdM.forEach(q=>q.m.getElement().querySelectorAll("i").forEach((i,k)=>i.style.transform=`rotate(${k*30}deg) translateY(-19px) rotate(${-k*30}deg)`))}
setInterval(()=>{try{bdTick()}catch(e){}},1500);

// Ελεύθερες θέσεις φορτηγών, όπου τις δίνει το πάρκινγκ ζωντανά
let pfS=null,pfT=0,pkF=[];async function pfLoad(){if(!A||!A.nl||!me||!truck||truck.kind==="car"||document.hidden||Date.now()<pfT||Rules.country(me.p)!=="NL")return;pfT=Date.now()+3e5;try{if(!pfS)pfS=await nlGet("Truckparking_Parking_Table.xml",[0,0,0,0]);const s=await nlGet("Truckparking_Parking_Status.xml",[0,0,0,0]);pkF=[];for(const[id,f,o,tm]of s){const x=pfS.find(y=>y[0]===id);if(!x||!x[2]||f===""||o===""||+f<0||+o<0||Date.now()-Date.parse(tm)>72e5)continue;pkF.push({p:[x[3],x[2]],n:x[1],f:+f,t:Date.parse(tm)})}pkDraw()}catch{pfT=Date.now()+6e4}}
setInterval(pfLoad,7000);setInterval(()=>{if(document.hidden)return;fpUI();if(fuelOn())stLoad().catch(()=>{})},2500);const freeAt=p=>{const x=pkF.find(y=>N.dist(y.p,p)<600);return x&&Date.now()-x.t<18e5?x.f:null};
/* Ερώτηση με δύο μεγάλα κουμπιά. Αν δεν απαντήσει, δεν αλλάζει τίποτα */
let a2T=0;function ask2(q,y,n,fy,fn,ms){const e=$("ask2");$("a2-q").textContent=q;$("a2-y").textContent=y;$("a2-n").textContent=n;const end=f=>{clearTimeout(a2T);e.hidden=true;if(f)f()};$("a2-y").onclick=()=>end(fy);$("a2-n").onclick=()=>end(fn);e.hidden=false;clearTimeout(a2T);a2T=setTimeout(()=>end(null),ms||20000)}
/* Έλεγχος μέσης ταχύτητας (trajectcontrole, Tutor, radar de tramo…): πού αρχίζει, πού τελειώνει, και ο δικός μου μέσος όρος */
T.cam=[,"#c4160c",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/></svg>'];
let camR=[],camP=[],camC=null;const camsOn=()=>mode==="nav"&&avR===route&&(!me||camOk(me.p));
function camPins(){for(const m of camP)m.remove();camP=[];if(ready&&camsOn())for(const j of camR){if(!camOk(j.p)||j.at<along-50||j.at>along+40000)continue;const m=mk("pin",T.cam[2],j.p);m.getElement().style.background=T.cam[1];camP.push(m)}}
// Στα σύνορα: όπου ο νόμος απαγορεύει στον οδηγό τις ειδοποιήσεις για κάμερες, κλείνουν μόνες τους και το λέει. Ανοίγουν ξανά στην έξοδο
setInterval(()=>{if(!me||document.hidden||!truck)return;const c=Rules.country(me.p)||"";if(!c||c===camC)return;const was=camC;camC=c;if(c!=="DE"&&camDE){camDE=false;S.set("camde",0)}if(HID)return;if(NOPOL.test(c)){const x=More.x("camoff",{c:I.cname(c)});toast(x);if(mode==="nav"||me.v>4)say(x+".")}else if(was&&NOPOL.test(was)){const x=More.x("camon");toast(x);if(mode==="nav"||me.v>4)say(x+".")}camPins()},4000);
/* Οι επίσημες τομές μέσης ταχύτητας της Φλάνδρας (AWV). Συντεταγμένες Lambert 2008 */
const L08=(()=>{const R=Math.PI/180,a=6378137,e=.0818191910428,p1=49.8333333333333*R,p2=51.1666666666667*R,p0=50.797815*R,l0=4.35921583333333*R,X0=649328,Y0=665262,m=p=>Math.cos(p)/Math.sqrt(1-(e*Math.sin(p))**2),t=p=>Math.tan(Math.PI/4-p/2)/((1-e*Math.sin(p))/(1+e*Math.sin(p)))**(e/2),n=Math.log(m(p1)/m(p2))/Math.log(t(p1)/t(p2)),F=m(p1)/(n*t(p1)**n),r0=a*F*t(p0)**n;
  return{to:([lo,la])=>{const r=a*F*t(la*R)**n,q=n*(lo*R-l0);return[X0+r*Math.sin(q),Y0+r0-r*Math.cos(q)]},from:([x,y])=>{const d=x-X0,g=r0-(y-Y0),r=Math.hypot(d,g),T=(r/(a*F))**(1/n),q=Math.atan2(d,g);let p=Math.PI/2-2*Math.atan(T);for(let i=0;i<8;i++)p=Math.PI/2-2*Math.atan(T*((1-e*Math.sin(p))/(1+e*Math.sin(p)))**(e/2));return[(q/n+l0)/R,p/R]}}})();
async function avBE(r,a,b){const P=[];let be=false;for(let m=a;m<=b;m+=1500){const p=N.at(r,m).p;if(!be&&Rules.country(p)==="BE")be=true;P.push(L08.to(p))}if(!be)return;const X=P.map(p=>p[0]),Y=P.map(p=>p[1]),bb=[Math.min(...X)-600,Math.min(...Y)-600,Math.max(...X)+600,Math.max(...Y)+600].map(Math.round).join(",");
  const j=await http("https://opendata.apps.mow.vlaanderen.be/opendata-geoserver/awv/wfs?service=WFS&version=1.1.0&request=GetFeature&typeName=awv:Trajectcontroles&outputFormat=application/json&srsName=EPSG:31370&bbox="+bb,"",20000);if(route!==r)return;
  for(const f of j.features||[]){const q=f.properties||{},st=q["Status trajectcontrole"]||"";if(!/opgeleverd|dienst|actief|operationeel/i.test(st)||/geannuleerd|studie|ontwerp/i.test(st)||!f.geometry)continue;const G=(f.geometry.type==="MultiLineString"?f.geometry.coordinates.flat():f.geometry.coordinates).map(c=>L08.from(c)),S1=G.map(p=>N.snap(r,p,a-500,b+500)).filter(x=>x.off<16);if(S1.length<Math.max(2,G.length*.75))continue;const A1=Math.min(...S1.map(x=>x.along)),B1=Math.max(...S1.map(x=>x.along));if(B1-A1<250||B1-A1>40000)continue;if(!avS.some(x=>Math.min(x.b,B1)-Math.max(x.a,A1)>.5*Math.min(x.b-x.a,B1-A1)))avS.push({a:A1,b:B1,v:0,id:"awv"+(q.TjCID||f.id)})}avS.sort((x,y)=>x.a-y.a)}
let avS=[],avR=null,avTo=-1,avB=0,avT=0,avN=null,avU=0;
async function avLoad(){const r=route,n=Date.now();if(mode!=="nav"||!r||avB||n<avT)return;if(avR!==r){avR=r;avS=[];avTo=-1;camR=[];camPins()}if(avTo>=r.len||avTo>=0&&along<avTo-25000)return;avB=1;const a=Math.max(0,avTo<0?along-12000:avTo-12000),b=Math.min(r.len,Math.max(along,a)+60000),P=[];for(let m=a;m<b;m+=600)P.push(N.at(r,m).p);P.push(N.at(r,b).p);
  try{const j=await over(`[out:json][timeout:25];rel["enforcement"="average_speed"](around:60,${P.map(p=>p[1].toFixed(5)+","+p[0].toFixed(5)).join(",")});out body geom 80;node["highway"="speed_camera"](around:35,${P.map(p=>p[1].toFixed(5)+","+p[0].toFixed(5)).join(",")});out 120;`,30000,2);if(route!==r)return;
    for(const e of j.elements||[]){if(e.type!=="node"||!(e.tags||{}).highway)continue;const q=N.snap(r,[e.lon,e.lat],a-300,b+300);if(q.off>32||camR.some(x=>Math.abs(x.at-q.along)<120))continue;const v=parseInt(e.tags["maxspeed:hgv"]||e.tags.maxspeed)||0;camR.push({nl:1,type:"cam",id:"cam"+e.id,p:[e.lon,e.lat],at:q.along,to:q.along,x:More.x("cam")+(v?", "+lim(v):""),t:n})}
    camPins();
    for(const e of j.elements||[]){if(e.type!=="relation")continue;const M=[];for(const m of e.members||[]){const g=m.lat!=null?[[m.lon,m.lat]]:(m.geometry||[]).filter(Boolean).map(p=>[p.lon,p.lat]);if(!g.length)continue;const S1=g.map(p=>N.snap(r,p,a-500,b+500)).filter(q=>q.off<45);if(!S1.length)continue;M.push({r:m.role||"",a:Math.min(...S1.map(q=>q.along)),b:Math.max(...S1.map(q=>q.along))})}
      const F=M.filter(m=>m.r==="from"),T=M.filter(m=>m.r==="to"),D=M.filter(m=>m.r!=="from"&&m.r!=="to");if(F.length&&T.length&&Math.max(...T.map(m=>m.b))<=Math.min(...F.map(m=>m.a)))continue; // η άλλη κατεύθυνση
      const A1=Math.min(...(F.length?F:M).map(m=>m.a)),B1=Math.max(...(T.length?T:M).map(m=>m.b));if(!(B1-A1>400&&B1-A1<40000)||!D.length&&!(F.length&&T.length))continue;if(!avS.some(x=>Math.abs(x.a-A1)<300&&Math.abs(x.b-B1)<300))avS.push({a:A1,b:B1,v:parseInt((e.tags||{}).maxspeed)||0,id:e.id})}
    avS.sort((x,y)=>x.a-y.a);avBE(r,a,b).catch(()=>{});avTo=b}catch{avBE(r,a,b).catch(()=>{});avT=Date.now()+30000}avB=0}
const camW={};function camSay(){if(mode!=="nav"||!route||!camsOn())return;let b=null;for(const x of camR){const d=x.at-along;if(d>25&&d<1000&&camOk(x.p)&&(!b||d<b.d))b={x,d}}if(!b){const w=$("camb");if(!w.hidden)w.hidden=true;return}
  const w=$("camb"),h=T.cam[2]+`<b>${esc(I.km(b.d))}</b>`;if(w.dataset.h!==h){w.dataset.h=h;w.innerHTML=h}w.hidden=false;const near=Math.max(260,me.v*14),q=camW[b.x.id]||(camW[b.x.id]={});if(b.d<=near){if(!q.b){q.a=q.b=1;ting();say(ahead_(route,b.x.at,z=>t("ind",{c:b.x.x,d:I.say(z)})+".",20),{ttl:8000,k:"cam"})}}else if(!q.a){q.a=1;ting();say(ahead_(route,b.x.at,z=>t("ind",{c:b.x.x,d:I.say(z)})+".",20),{ttl:12000,k:"cam"})}}
let avOff=0;function avRun(){camSay();const el=$("avg");if(mode!=="nav"||!route){el.hidden=true;avN=null;return}avLoad();if(avR!==route){el.hidden=true;avN=null;return}{const q=N.snap(route,me.p,Math.max(0,along-150),along+300),w=q.off>Math.max(28,Math.min(45,(me.acc||0)*1.5))||me.v>4&&q.off>14&&Math.abs((q.dir-(me.dir||0)+540)%360-180)>50;avOff=w?avOff+1:0;if(avOff>1){el.hidden=true;avN=null;return}}const n=Date.now(),lk=l=>Math.round(l*(I.mi?.621371:1));
  const cc=me&&!camOk(me.p),z=cc?null:avS.find(x=>along>=x.a-5&&along<x.b),lm=(x,at)=>{const e=lims.find(q=>at>=q[0]-3&&at<q[1]),l=e?e[2]:0;return x.v&&l?Math.min(x.v,l):l||x.v};
  if(!z){if(avN){say(More.x("avend")+".");avN=null}el.hidden=true;if(cc)return;const x=avS.find(x=>x.a>along&&x.a-along<=REACH&&!x.s);if(x&&vm!=="none"){x.s=1;const l=lm(x,x.a+50),tx=o=>More.x("avin",{d:o?I.say(x.a-along):I.km(x.a-along),l:o?I.say(x.b-x.a):I.km(x.b-x.a),v:l?lim(l):"–"});ting();say(tx(1)+".");toast(tx(0))}return}
  if(!avN||avN.id!==z.id||(along-avN.a)/Math.max(1,(n-avN.t)/1000)>50)avN={id:z.id,t:n,a:along,m:along,l:n};if(n-avN.l>60000){avN.t=n;avN.a=along}avN.l=n;const T1=(n-avN.t)/1000,D1=along-avN.a,av=T1>8&&D1>80?D1/T1*3.6:me.v*3.6,l=lm(z,along),bad=l&&av>l+1.5;
  el.hidden=false;el.className=bad?"bad":"";const h=`<svg viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/></svg><p><b>${lk(av)}</b><i>/ ${l?lim(l):"–"}</i></p><span>${esc(More.x("avg"))}</span><em>${I.km(Math.max(0,z.b-along))}</em>`;if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}
  if(bad&&T1>20&&n-avU>40000){avU=n;ting();say(More.x("avhi",{v:lk(av)})+".")}}
// Όσο οδηγώ, ο χάρτης δεν δείχνει βενζινάδικα από άλλους δρόμους
let gasV=null;function gasVis(){if(!ready||!map.getLayer("gas"))return;const v=mode!=="nav"&&!(me&&me.v>3);if(v===gasV&&map.getLayoutProperty("gas","visibility")===(v?"visible":"none"))return;gasV=v;map.setLayoutProperty("gas","visibility",v?"visible":"none")}
/* Κλειστές στροφές και μεγάλες κλίσεις: το λέει μία φορά, πριν φτάσει */
let steep=[],crS={},crT=0;
// Ολλανδία και επίπεδο Βέλγιο (βόρεια από Σαμπρ και Μεύση): καμία ανηφόρα ή κατηφόρα. Οι Αρδέννες μένουν
const flat=p=>{const c=Rules.country(p);return c==="NL"||c==="BE"&&p[1]>(p[0]<4.87?50.42:p[0]<5.6?50.47+(p[0]-4.87)*.24:50.65)};
function bends(){if(mode!=="nav"||!route||!hvy()||me.v<9||vm==="none")return;const r=route,v=me.v,n=Date.now();if(n-crT<1500)return;crT=n;
  for(let d=100;d<Math.max(260,v*15);d+=15){const s=along+d;if(s+40>r.len)break;const a=N.at(r,s-35).p,b=N.at(r,s).p,c=N.at(r,s+35).p,A1=N.dist(a,b),B1=N.dist(b,c),C1=N.dist(a,c),p=(A1+B1+C1)/2,ar=Math.sqrt(Math.max(0,p*(p-A1)*(p-B1)*(p-C1)));if(ar<8)continue;const R=A1*B1*C1/(4*ar);if(R<18||v*v/R<2.6)continue;
    const m=r.mans.find(m=>Math.abs(m.at-s)<60&&(m.type>=8&&m.type<=16||m.type===26||m.type===27));if(m)break;const key=Math.round(s/400);if(crS[key]||crS[key-1]||crS[key+1])break;crS[key]=1;const sp=Math.max(20,Math.floor(Math.sqrt(1.9*R)*3.6/5)*5);toast(More.x("crv",{d:I.km(d),v:Math.round(sp*(I.mi?.621371:1))}));say(ahead_(r,s,z=>More.x("crv",{d:I.say(z),v:Math.round(sp*(I.mi?.621371:1))})+".",30),{ttl:8000});return}
  const g=steep.find(g=>g.r===r&&!g.s&&g.a>along+80&&g.a-along<=Math.min(REACH,Math.max(900,v*45)));if(g&&flat(N.at(r,g.a).p))g.s=1;else if(g){g.s=1;const k=g.g<0?"dwn":"upp";toast(More.x(k,{v:Math.abs(g.g),d:I.km(g.a-along)}));say(ahead_(r,g.a,z=>More.x(k,{v:Math.abs(g.g),d:I.say(z)})+".",40),{ttl:15000})}}
// Τα χιλιόμετρα κυλάνε ένα ένα μέχρι τη νέα τιμή, δεν πηδάνε
let kmA=0,kmB=0,kmI=0;function kmh(n){kmB=n;const e=$("kmh"),D=Math.abs(n-kmA);clearInterval(kmI);if(D<2||D>25||document.hidden){kmA=n;e.textContent=n;return}kmI=setInterval(()=>{kmA+=Math.sign(kmB-kmA);e.textContent=kmA;if(kmA===kmB)clearInterval(kmI)},Math.max(40,750/D))}
function fuelBar(){wayPins();bends();avRun();
  const b=$("fuelb");if(mode!=="nav"||!route||!fuelOn()){b.hidden=true;fpUI();return}fuelLoad(route);tileFuel(route);fuelFast(route);if(fuelR===route)fuelCheck(route);svLoad();
  const f=fuelR===route&&wayNext();fpUI();if(!f){b.hidden=true;return}const d=f.at-along,s_=d<700?2:1;if(fbK!==f.id+s_){fbK=f.id+s_;fbT=Date.now()+(s_===2?12000:9000);fpList(false)}const aw=Date.now()>fbT||fpOn;if(b.hidden&&!aw){b.classList.add("away");b.hidden=false;b.offsetWidth}else if(b.hidden)b.hidden=false;const m=fuels.find(x=>x!==f&&x.ok&&x.k!==f.k&&wayOn(x.k)&&x.at>f.at&&x.at-f.at<800),P=f.k==="park",n=f.n||m&&m.n||(P&&!m?t("park"):Talk.x("fuel")),bad=(P||m)&&thief(f.p);
  b.className=(d<1050?"hot":"")+(P&&!m?" pk":"")+(aw?" away":"");const pan=(P&&!m?"":gasSvg)+(P||m||f.pk?"<i>P</i>":"")+(x=>x&&`<div class="svr">${x}</div>`)(svH(f,m)),key=f.id+(m||f.pk?1:0)+svH(f,m).length;if(b.dataset.k!==key){b.dataset.k=key;$("fuel-i").innerHTML=pan;$("fuel-a").innerHTML=`<svg viewBox="0 0 24 24"><path d="${f.r?"M7 20v-6L17 5M9.500 5H17v7.500":"M17 20v-6L7 5M14.500 5H7v7.500"}"/></svg>`}
  $("fuel-t").innerHTML=`<b>${I.km(d)}</b><span>${esc(n)}${bad?" ⚠":""}</span>${(x=>x==null?"":`<span>${esc(Plus.x(20,{n:x}))}</span>`)(P||m||f.pk?freeAt((m||f).p):null)}`;
  const st=d<=550?3:d<=1050?2:d>1500?1:0;if(st&&(f.st||0)<st){f.st=st;if(m)m.st=3;ting()}
}
const wayOn=k=>S.get(k==="park"?"parkon":"fuel",true),wayNext=()=>fuels.find(x=>x.ok&&wayOn(x.k)&&x.at>along+25&&x.at-along<REACH&&!fuelOff[x.id]);
// Ό,τι έφερε ήδη το ελαφρύ ερώτημα μπαίνει αμέσως, χωρίς να περιμένει τη λεπτομερή λίστα
let ffT=0;function fuelFast(r){const n=Date.now();if(fuelR!==r||stR!==r||n-ffT<1500)return;ffT=n;let k=0;for(const x of stL){if(x.at<along+25||x.at-along>12000||fuels.some(f=>f.k==="fuel"&&Math.abs(f.at-x.at)<(x.hw?600:150)))continue;if(!x.hw&&x.off>32)continue;fuels.push({k:"fuel",r:x.r,at:x.at,n:x.n,mine:true,hw:x.hw,p:x.p,id:x.p.join(),pk:x.park,sx:x.sx,...(x.hw&&!x.sv?{}:{ok:1})});k=1}if(k)fuels.sort((a,b)=>a.at-b.at)}
let stL=[],stR=null,stTo=-1,stB=0,stT=0,stP=null,stE=0;
async function stLoad(now){const n=Date.now(),nav=mode==="nav"&&!!route;if(!me||!truck||stB||mode==="plan"&&!route)return;const r=nav||mode==="plan"?route:null;if(stR!==r){stR=r;stL=[];stTo=-1;stP=null;stT=0;stE=0}if(!now&&n<stT)return;
  if(r?stTo>=r.len||stTo>=0&&along<stTo-45000:stP&&N.dist(stP,me.p)<9000)return;stB=1;const p0=me.p,a=r?Math.max(0,stTo<0?along:stTo-500):0,b=r?Math.min(r.len,a+100000):0;let ln="";if(r){const P=[];for(let m=a;m<b;m+=1800)P.push(N.at(r,m).p);P.push(N.at(r,b).p);ln=P.map(p=>p[1].toFixed(4)+","+p[0].toFixed(4)).join(",")}else ln=p0[1].toFixed(3)+","+p0[0].toFixed(3);
  const w=r?["700","900"]:["12000","35000"],q=`[out:json][timeout:25];(nwr["amenity"="fuel"](around:${w[0]},${ln});nwr["highway"="services"](around:${w[1]},${ln}););out center tags 500;`;
  const add=E=>{for(const x of Q.parse(E,truck)){const f=x.k.includes("fuel"),k=x.k.includes("park")||x.near;if(!f&&!x.sv)continue;if(stL.some(y=>N.dist(y.p,x.p)<(x.sv||y.sv?500:60))){const y=stL.find(y=>N.dist(y.p,x.p)<500);if(k)y.park=1;continue}
      const o={p:x.p,n:x.n,park:k?1:0,sv:x.sv?1:0,sx:{...(x.k.includes("food")?{food:1}:{}),...(x.k.includes("shower")?{shower:1}:{}),...(x.k.includes("hotel")?{bed:1}:{})}};
      if(r){const s=N.snap(r,x.p,a-500,b+500),hw=(r.mans.filter(m=>m.at<=s.along).pop()||{}).highway,lh=/^(GB|IE|MT|CY)$/.test(Rules.country(x.p)||""),d=((N.bearing(s.p,x.p)-s.dir+540)%360)-180,mine=lh?d<0:d>0;if(hw?!mine||s.off>420:s.off>130)continue;o.at=s.along;o.off=s.off;o.r=d>0;o.hw=!!hw}stL.push(o)}if(r)stL.sort((x,y)=>x.at-y.at)};
  try{let E=[];try{E=await offStops(r,ln)}catch{}if(E.length)add(E);if(fpOn)fpDraw();const j=await over(q,30000,now||fpOn?0:1);if(j.remark&&!j.elements.length)throw Error("busy");if(stR===r&&(!r||r===route)){add(j.elements||[]);stTo=b;stP=p0;stE=0;stT=n+15000}}catch{stE++;stT=Date.now()+Math.min(30000,4000*stE)}stB=0;if(fpOn)fpDraw()}
/* Τι άλλο έχει ο σταθμός: φαγητό, ντουζ, ξενοδοχείο */
const SVI=(p,w=2)=>`<svg class="sv" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${p}</g></svg>`,SV={food:SVI('<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.500 1-4 4-4 7.500V14h4"/>',2.2),shower:SVI('<path d="M4 21V6.500a3.500 3.500 0 0 1 7 0M7 11.500a4.500 4.500 0 0 1 9 0zM8.500 15v1.500M11.500 15v1.500M14.500 15v1.500M8 19.500V21M11.500 19.500V21M15 19.500V21"/>'),bed:SVI('<path d="M3 5v15M3 16h18M21 20v-6a3.500 3.500 0 0 0-3.500-3.500H11V16"/><circle cx="7" cy="12" r="2"/>')},svH=(...f)=>["food","shower","bed"].filter(k=>f.some(x=>x&&x.sx&&x.sx[k])).map(k=>SV[k]).join("");
let svT=0;async function svLoad(){const n=Date.now();if(n<svT||fuelR!==route)return;const r=route,L=fuels.filter(f=>!f.sx&&f.at>along-200&&(f.ok||f.hw&&f.mine)).slice(0,20);if(!L.length)return;svT=n+20000;
  try{const j=await over(`[out:json][timeout:20];(${L.map(f=>`nwr(around:${f.hw?280:110},${f.p[1].toFixed(5)},${f.p[0].toFixed(5)})[~"^(amenity|tourism)$"~"^(restaurant|fast_food|cafe|shower|hotel|motel)$"];`).join("")});out center tags 300;`,30000,2);if(route!==r)return;for(const f of L)f.sx={};
    const side=p=>{const q=N.snap(r,p,Math.max(0,L[0].at-600),L[L.length-1].at+600);return((N.bearing(q.p,p)-q.dir+540)%360)-180>0};
    for(const e of j.elements||[]){const c=e.center||e,p=[c.lon,c.lat],g=e.tags||{};if(p[0]==null)continue;const k=g.amenity==="shower"?"shower":/hotel|motel/.test(g.tourism||"")?"bed":g.amenity?"food":"";if(!k||/^(private|no)$/.test(g.access||""))continue;for(const f of L)if(N.dist(f.p,p)<(f.hw?300:120)&&(!f.hw||side(p)===side(f.p))){f.sx[k]=1;if(/^(yes|hot)$/.test(g.shower||""))f.sx.shower=1}}}
  catch{svT=Date.now()+40000}}
/* Το συρτάρι της βενζίνης: βγαίνει μόνο του, ξαναμπαίνει μέσα, και τραβιέται για να δεις τα επόμενα */
let fbK="",fbT=0,fpOn=false,fpT=0;
function fpUI(){const p=$("fpull"),on=(mode==="nav"&&!!route||mode==="map"&&!!me&&!!truck&&cur==="map")&&fuelOn();if(p.hidden===on){p.hidden=!on;if(on&&A&&(A.edge||A.edges))setTimeout(edges,300)}if(!on&&fpOn)fpList(false);if(fpOn)fpDraw()}
function fpDraw(){const L=[],nav=mode==="nav"&&!!route,pk=S.get("parkon",true);
  // Ό,τι ξέρουμε ήδη από τον δρόμο, και μετά ό,τι έφερε το ελαφρύ ερώτημα για τα επόμενα 100 χλμ
  if(nav&&fuelR===route)for(const f of fuels){if(f.ok===0&&f.hw||f.ok==null&&!f.mine||!wayOn(f.k)||f.at<along+25)continue;const o=L.find(x=>Math.abs(x.at-f.at)<800);if(o){o[f.k]=1;o.e.push(f);if(f.pk&&pk)o.park=1;o.n=o.n||f.n;continue}L.push({e:[f],at:f.at,n:f.n,p:f.p,[f.k]:1,...(f.pk&&pk?{park:1}:{})})}
  if((stR||null)===(nav?route:null))for(const f of stL){let at=f.at;if(!nav){const d=N.dist(me.p,f.p);if(me.v>4&&Math.abs((N.bearing(me.p,f.p)-me.dir+540)%360-180)>100)continue;at=d}else if(at<along+25)continue;if(!nav&&at<120)continue;const o=L.find(x=>nav?Math.abs(x.at-at)<700:N.dist(x.p,f.p)<600);if(o){o.fuel=1;if(f.park&&pk)o.park=1;o.n=o.n||f.n;o.e.push(f);continue}L.push({e:[f],at,n:f.n,p:f.p,fuel:1,...(f.park&&pk?{park:1}:{})})}
  L.sort((a,b)=>a.at-b.at);const al=nav?along:0;
  // Όρθια στήλη, ίδια με το αριστερό συρτάρι: κάθε σταθμός ένα κυκλάκι, τα χιλιόμετρα, και τι έχει
  const h=L.slice(0,innerHeight<500?2:3).map(f=>{const n=freeAt(f.p),sv=svH(...f.e);return`<div><u class="${f.fuel?"":"p"}">${f.fuel?gasSvg:"P"}</u><b>${I.km(f.at-al)}</b><em>${esc(f.n||(f.fuel?Talk.x("fuel"):t("park")))}</em>${f.fuel&&f.park||sv?`<s>${f.fuel&&f.park?"<i>P</i>":""}${sv}</s>`:""}${n==null?"":`<em>${esc(Plus.x(20,{n}))}</em>`}</div>`}).join("")||`<div><u>${gasSvg}</u><b>${stB||stE||stTo<0&&!stP?"…":"—"}</b>${stE>1?`<em style="white-space:normal">${esc(t("busy")).slice(0,60)}</em>`:""}</div>`;const e=$("fpl");if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}
function fpList(on){fpOn=on;clearTimeout(fpT);if(on){if(!stB)stLoad(!stL.length).catch(()=>{});fpDraw();fpT=setTimeout(()=>fpList(false),12000)}$("fpl").classList.toggle("open",on);$("fpull").classList.toggle("open",on);$("fpull").setAttribute("aria-expanded",on)}
let fpAt=0;{const p=$("fpull");let x0=null,mv=0;const end=()=>{if(x0===null)return;x0=null;if(p.classList.contains("mv"))return;fpAt=Date.now();fpList(mv>40&&fpOn?false:true)};p.onpointerdown=e=>{x0=e.clientX;mv=0;try{p.setPointerCapture(e.pointerId)}catch{}};p.onpointermove=e=>{if(x0!==null){mv=e.clientX-x0;if(mv<-14&&!p.classList.contains("mv"))end()}};p.onpointerup=end;p.onpointercancel=end;p.onclick=()=>{if(!fpOn&&Date.now()-fpAt>600&&!p.classList.contains("mv")){fpAt=Date.now();fpList(true)}};
  $("fpl").onclick=()=>{if(Date.now()-fpAt>450)fpList(false)};let y0=null;$("fpl").onpointerdown=e=>y0=e.clientX;$("fpl").onpointermove=e=>{if(y0!==null&&e.clientX-y0>25){y0=null;fpList(false)}}}
// Πάτημα πάνω στον σταθμό που βγήκε μόνος του: δείχνει και τους επόμενους
$("fuelb").onclick=e=>{if(e.target.closest("#fuel-x"))return;fpAt=Date.now();fpList(true);fuelBar()};$("fuel-x").onclick=e=>{e.stopPropagation();const f=wayNext();if(f){fuelOff[f.id]=1;for(const x of fuels)if(x.at>=f.at&&x.at-f.at<800)fuelOff[x.id]=1}$("fuelb").hidden=true};
/* πέρασες από αναφορά άλλου οδηγού: υπάρχει ακόμα; */
const seenR={};let askR=null,askT=0;
// Πέρασες καλά από ζόρικο σημείο, με όχημα ίδιο ή μεγαλύτερο: το αδυνατίζει λίγο, χωρίς ερώτηση. Αν μπλέχτηκες ή σταμάτησες εκεί, δεν μετράει
const hP={};function hardOk(){if(!truck||truck.kind==="car"||HM||inv())return;for(const r of reps){if(r.type!=="hard"||!r.srv||r.mine||r.my!=null||hP[r.id]===-1||r.h!=null&&truck.length<r.h-.6)continue;const d=N.dist(me.p,r.p);let h=hP[r.id];if(d<40){h=h||(hP[r.id]={t:Date.now(),s:0});if(me.v<.8)h.s=1}else if(h){if(d<150)continue;const ok=!h.s&&Date.now()-h.t<12e4;hP[r.id]=-1;if(ok){r.my=false;rpc("tw_vote",{id:r.id,ok:false}).catch(()=>{})}}}}
function passed(){
  if(!ON)return;hardOk();if(me.v<1.5||askR)return;
  for(const r of reps){if(!r.srv&&!r.mine||r.pend||r.my!=null||seenR[r.id]===-1||!live(r)||STAY.test(r.type)||other(r)||r.mine&&Date.now()-Math.max(r.t,r.tok||0)<6e5||POL.test(r.type)&&!polOk(r.p))continue;const d=N.dist(me.p,r.p),m=seenR[r.id];
    if(d<(/^park/.test(r.type)?140:55)&&(m==null||d<m)){seenR[r.id]=d;continue}
    if(m!=null&&d>m+70){seenR[r.id]=-1;if(d<600)askGone(r);return}}
}
function askGone(r){if(!$("mc").hidden)return;askR=r;const q=Talk.x("still",{x:rn(r.type)});$("ask-q").textContent=q;$("askr").hidden=false;say(q);clearTimeout(askT);askT=setTimeout(askEnd,20000)}
function askEnd(){askR=null;$("askr").hidden=true;clearTimeout(askT)}
const askVote=ok=>{const r=askR;askEnd();if(!r)return;if(r.mine){if(ok){r.tok=Date.now();delete seenR[r.id];keep()}else del(r);toast(t("okay"));return}r.my=ok;rpc("tw_vote",{id:r.id,ok}).then(()=>{full=0;sync();toast(t("okay"))},e=>toast(why(e)||t("rerr")))};
$("ask-y").onclick=()=>askVote(true);$("ask-n").onclick=()=>askVote(false);
/* μεταφραστής */
let tkL=null,tkSide=0;
let tkC="";
// Κοντά στη θάλασσα τα σύνορα είναι χοντρικά: κοιτάει και λίγο γύρω
const landOf=p=>{let c=Rules.country(p);for(const r of[.05,.12,.25])for(let i=0;i<8&&!c;i++)c=Rules.country([p[0]+r*1.6*Math.cos(i*.785),p[1]+r*Math.sin(i*.785)]);return c};
// Γλώσσα της χώρας που είσαι. Αν διαλέξεις άλλη, κρατάει μέχρι να αλλάξεις περιοχή.
function talkUI(l){const h=Talk.local(me&&landOf(me.p)||"NL",me?me.p:[5,52]);if(!l&&h!==tkC)tkL=null;tkC=h;tkL=l||tkL||h;if(tkL===I.cur&&!l)tkL=I.cur==="en"?"nl":"en";tab("talk");$("tk-h").textContent=Talk.x("title");$("tk-l").innerHTML=Talk.langs.filter(x=>x!==I.cur).sort((a,b)=>(b===tkL)-(a===tkL)).map(x=>`<button data-l="${x}" aria-pressed="${x===tkL}">${Talk.name(x)}</button>`).join("");$("tk-l").scrollLeft=0;
  const ws=Talk.wishes();$("tk-w").hidden=!ws.length;$("tk-w").innerHTML=ws.map(i=>`<button data-w="${i}">${["🎄","🎆","🐣","🎃"][i]} ${esc(Talk.W[I.cur][i])}</button>`).join("");
  $("tk-p").innerHTML=Talk.P[I.cur].map((x,i)=>`<li><button data-i="${i}">${esc(x)}</button></li>`).join("");$("tk-i").textContent=Talk.x("me");$("tk-t").textContent=Talk.x("they")+" · "+Talk.name(tkL);$("tk-q").placeholder=Talk.x("ph");$("tk-g").textContent=Talk.x("go");$("tk-n").textContent=Talk.x("priv")}
function talkOut(txt,l,src){$("tk-o").hidden=false;$("tk-o").innerHTML=`<b>${esc(txt)}</b><span>${esc(src||"")}</span>`;$("s-talk").scrollTop=0;talkSay(txt,l);$("tk-o").onclick=()=>talkSay(txt,l)}
$("tk-w").onclick=e=>{const b=e.target.closest("button");if(b)talkOut(Talk.W[tkL][+b.dataset.w],tkL,Talk.W[I.cur][+b.dataset.w])};
const talkSay=(x,l)=>{VQ.hold(window.Voice.est(x));if(A&&A.sayIn)A.sayIn(x,Talk.code(l))};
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
/* απαγορεύεται το προσπέρασμα: πινακίδα όσο ισχύει στον δρόμο που είμαι */
// Αν συνεχίσει πάνω από το όριο, το λέει, και το ξαναλέει μέχρι να κόψει. Λίγα χιλιόμετρα πάνω δεν γκρινιάζει.
let ovT=0,ovS=0;
function fast(l){const v=me.v*3.6,n=Date.now();if(!l||v<l+7){ovT=0;return}if(!ovT){ovT=n;return}if(n-ovT<6000||n-ovS<35000)return;ovS=n;ting();say(More.x("ovs",{v:Math.round(v*(I.mi?.621371:1)),l:lim(l)})+".")}
let ots=[],otTo=-1,otR=null,otB=0;
const OTS=k=>`<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="#fff" stroke="#d7261e" stroke-width="7"/>`+(k==="t"?'<path d="M12 22h13v11H12zM26 26h4l3 4v3h-7z" fill="#d7261e"/><circle cx="17" cy="35" r="2.600" fill="#d7261e"/><circle cx="28" cy="35" r="2.600" fill="#d7261e"/>':'<path d="M13 32l2-6h10l2 6v5H13z" fill="#d7261e"/>')+'<path d="M34 32l2-6h10l2 6v5H34z" fill="#15181a"/></svg>';
// «no @ (06:00-19:00)», «no @ (Mo-Fr 07:00-09:00)»: ισχύει τώρα;
function condNow(c){const D=["su","mo","tu","we","th","fr","sa"],n=new Date(),d=n.getDay(),m=n.getHours()*60+n.getMinutes(),x=String(c||"").toLowerCase();if(/weight|length|axle/.test(x)){const w=/weight(?:rating)?\s*>=?\s*([\d.]+)/.exec(x);if(w&&truck.weight<=+w[1])return false;const l=/length\s*>=?\s*([\d.]+)/.exec(x);if(l&&truck.length<=+l[1])return false}
  if(/wet|snow|winter/.test(x))return false;const R=[...x.matchAll(/\b(su|mo|tu|we|th|fr|sa)\s*-\s*(su|mo|tu|we|th|fr|sa)\b/g)];if(R.length&&!R.some(q=>{const a=D.indexOf(q[1]),b=D.indexOf(q[2]);return a<=b?d>=a&&d<=b:d>=a||d<=b}))return false;
  const H=[...x.matchAll(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/g)];return!H.length||H.some(q=>{const a=+q[1]*60+ +q[2],b=+q[3]*60+ +q[4];return a<=b?m>=a&&m<b:m>=a||m<b})}
function otOf(g,fw){const big=Q.big(truck),sd=fw?"forward":"backward",v=k=>g[k+":"+sd]??g[k];if(big){const h=v("overtaking:hgv")??g["hgv:overtaking"];if(h==="no")return"t";for(const k of["overtaking:hgv:conditional","overtaking:hgv:"+sd+":conditional","overtaking:conditional"]){const m=/^\s*no\s*@\s*\(?([^)]*)/.exec(g[k]||"");if(m&&condNow(m[1]))return k.includes("hgv")?"t":"c"}if(h==="yes")return""}return v("overtaking")==="no"?"c":""}
async function overt(){const r=route;if(!r||!truck)return;if(otR!==r){otR=r;ots=[];otTo=-1;otB=0}if(otB||otTo>=r.len||otTo>=0&&along<otTo-4000||Date.now()<overt.w)return;otB=1;const from=Math.max(0,otTo<0?along-50:otTo),to=Math.min(r.len,from+22000);
  try{const L=[];for(let m=from;m<to;m+=110)L.push(N.at(r,m).p);L.push(N.at(r,to).p);const j=await over(`[out:json][timeout:20];way(around:10,${L.map(p=>p[1].toFixed(5)+","+p[0].toFixed(5)).join(",")})["highway"]->.w;(way.w[~"overtaking"~"no"];);out tags geom 300;`,30000,2);if(route!==r||otR!==r)return;
    for(const e of j.elements||[]){const G=(e.geometry||[]).map(p=>[p.lon,p.lat]);if(G.length<2)continue;const a=N.snap(r,G[0],from-3000,to+3000),b=N.snap(r,G[G.length-1],from-3000,to+3000),h=N.snap(r,G[G.length>>1],from-3000,to+3000);if(a.off>14||b.off>14||h.off>14||Math.abs(b.along-a.along)<15)continue;const k=otOf(e.tags||{},b.along>a.along);if(k)ots.push([Math.min(a.along,b.along),Math.max(a.along,b.along),k])}
    ots.sort((a,b)=>a[0]-b[0]);for(let i=1;i<ots.length;i++)if(ots[i][2]===ots[i-1][2]&&ots[i][0]-ots[i-1][1]<120){ots[i-1][1]=Math.max(ots[i-1][1],ots[i][1]);ots.splice(i--,1)}otTo=to}
  catch{overt.w=Date.now()+30000}finally{if(otR===r)otB=0}}
overt.w=0;
/* Πού απαγορεύεται η προσπέραση στα φορτηγά, και χωρίς διαδρομή. Ολλανδικοί αυτοκινητόδρομοι: ανοιχτά δεδομένα του Rijkswaterstaat, με τις ώρες. Αλλού: OpenStreetMap γύρω μου */
let OB=[],obN=null,obO={},obB=0,obW=0,obM=0,obK="";
const obBox=g=>{let a=180,b=90,c=-180,d=-90;for(const p of g){a=Math.min(a,p[0]);c=Math.max(c,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[1])}return[a,b,c,d]};
const obHrs=o=>[...o.matchAll(/(\d{1,2})\s*-\s*(\d{1,2})/g)].map(q=>[+q[1],+q[2]]);
// Οι ώρες όπως τις γράφει το κράτος: «ma t/m vr 06 - 10 u. en 15 - 19 u.»
function nlOt(o,n=new Date()){if(/algemeen/i.test(o))return"c";if(!Q.big(truck)||truck.weight<=3.5)return"";const d=n.getDay(),h=n.getHours()+n.getMinutes()/60;if(/ma\s*t\/m\s*vr/i.test(o)&&(d<1||d>5))return"";const H=obHrs(o);return!H.length||H.some(q=>h>=q[0]&&h<q[1])?"t":""}
const obKind=(e,fw)=>!truck?"":e.o!=null?nlOt(e.o):otOf(e.t,fw);
async function obLoad(){if(!me||!truck||obB||Date.now()<obW||document.hidden||ovQ.length>2)return;const c=Rules.country(me.p);obB=1;try{
  if(c==="NL"&&!obN){let x=await dget("ovnl");if(!x||Date.now()-x.t>7*864e5)try{const L=[];for(let k=0;k<6;k++){const j=await http("https://geo.rijkswaterstaat.nl/arcgis/rest/services/GDR/weggeg/MapServer/8/query?where=1%3D1&outFields=omschr&outSR=4326&geometryPrecision=5&maxAllowableOffset=0.00003&orderByFields=objectid&resultOffset="+L.length+"&f=json");if(!j.features)throw Error("busy");L.push(...j.features);if(!j.exceededTransferLimit||!j.features.length)break}
      const w=[];for(const f of L)for(const g of f.geometry&&f.geometry.paths||[])if(g.length>1)w.push({o:String((f.attributes||{}).omschr||""),g});if(!w.length)throw Error("busy");x={t:Date.now(),w};dput("ovnl",x)}catch(e){if(!x)throw e}
    obN=x.w.map(e=>({...e,x:obBox(e.g)}));obSet()}
  }catch{obW=Date.now()+90000}
  try{const S=.25,X=Math.floor(me.p[0]/S),Y=Math.floor(me.p[1]/S),k=X+"_"+Y;if(!obO[k]&&Date.now()>=(obLoad.w||0)){let y=await dget("ovo"+k);if(!y||Date.now()-y.t>14*864e5)try{const m=.06,j=await over(`[out:json][timeout:25];way["highway"~"^(motorway|trunk|primary|secondary|tertiary)"][~"^(overtaking:hgv.*|hgv:overtaking)$"~"no"](${(Y*S-m).toFixed(3)},${(X*S-m).toFixed(3)},${((Y+1)*S+m).toFixed(3)},${((X+1)*S+m).toFixed(3)});out tags geom 1500;`,40000,2);if(j.remark&&!(j.elements||[]).length)throw Error("busy");
      y={t:Date.now(),w:(j.elements||[]).filter(e=>(e.geometry||[]).length>1).map(e=>({t:Object.fromEntries(Object.entries(e.tags||{}).filter(q=>/overtaking|oneway/.test(q[0]))),g:e.geometry.map(p=>[+p.lon.toFixed(5),+p.lat.toFixed(5)])}))};dput("ovo"+k,y)}catch(e){if(!y)throw e}
    const K=Object.keys(obO);if(K.length>5)delete obO[K[0]];obO[k]=y.w.map(e=>({...e,x:obBox(e.g)}));obSet()}
  }catch{obLoad.w=Date.now()+90000}obB=0}
function obSet(){const h=[];for(const k in obO)for(const e of obO[k])h.push(e);OB=[...(obN||[]),...h];obK="";obDraw()}
// Ισχύει εκεί που είμαι τώρα; Μόνο αν είμαι πάνω στη γραμμή του δρόμου και πάω παράλληλα
function obAt(p,dir){const kx=111320*Math.cos(p[1]*Math.PI/180),ky=111320;let bd=12,bk="";for(const e of OB){const b=e.x;if(p[0]<b[0]-.0003||p[0]>b[2]+.0003||p[1]<b[1]-.0002||p[1]>b[3]+.0002)continue;const g=e.g;for(let i=1;i<g.length;i++){const ax=(g[i-1][0]-p[0])*kx,ay=(g[i-1][1]-p[1])*ky,dx=(g[i][0]-g[i-1][0])*kx,dy=(g[i][1]-g[i-1][1])*ky,L=dx*dx+dy*dy;if(!L)continue;const u=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)),q=Math.hypot(ax+u*dx,ay+u*dy);if(q>=bd)continue;let a=Math.abs((Math.atan2(dx,dy)*180/Math.PI-dir+540)%360-180);const fw=a<90;if(!fw)a=180-a;if(a>28||e.t&&e.t.oneway==="yes"&&!fw)continue;const k=obKind(e,fw);if(k){bd=q;bk=k}}}return bk}
function otUI(){let k="";const nav=mode==="nav"&&route;if(truck&&me){if(nav){const o=ots.find(x=>along>=x[0]-5&&along<x[1]),q=N.at(route,along);k=o?o[2]:offN?"":obAt(q.p,q.dir)}else if(mode==="map"&&me.v>3&&me.dir!=null)k=obAt(me.p,me.dir)}
  if(k)obM=0;else if(!$("ot").hidden&&mode!=="plan"&&obM++<2)return;$("ot").hidden=!k;if(k&&$("ot").dataset.k!==k){$("ot").dataset.k=k;$("ot").innerHTML=OTS(k)}}
setInterval(()=>{if(!document.hidden&&!(mode==="nav"&&route))otUI()},1000);setInterval(obLoad,4000);setInterval(()=>{if(!document.hidden)obDraw()},30000);
// Πινακίδες πάνω στον χάρτη, μόνο όσες ισχύουν αυτή την ώρα για το όχημά μου
function obDraw(){if(!ready||!truck)return;const F=[];for(const e of OB){const k=obKind(e,true)||(e.t&&e.t.oneway!=="yes"?obKind(e,false):"");if(k)F.push({type:"Feature",properties:{k,h:e.o&&k==="t"?obHrs(e.o).map(q=>q.join("-")).join("  "):""},geometry:{type:"LineString",coordinates:e.g}})}
  const key=F.length+"|"+F.map(f=>f.properties.k+f.properties.h).join("");if(key===obK&&map.getSource("obs"))return;obK=key;const D={type:"FeatureCollection",features:F};if(map.getSource("obs")){map.getSource("obs").setData(D);return}if(!F.length)return;
  let n=0;const go=()=>{if(++n<2||map.getSource("obs"))return;map.addSource("obs",{type:"geojson",data:{type:"FeatureCollection",features:[]},tolerance:.6});map.addLayer({id:"obs",type:"symbol",source:"obs",minzoom:10.5,layout:{"symbol-placement":"line","symbol-spacing":["interpolate",["linear"],["zoom"],10.5,260,15,700],"icon-image":["concat","ot-",["get","k"]],"icon-size":["interpolate",["linear"],["zoom"],10.5,.55,14,.8,17,1.05],"icon-rotation-alignment":"viewport","icon-pitch-alignment":"viewport","icon-offset":[44,0],"text-field":["get","h"],"text-font":["Noto Sans Bold"],"text-size":13,"text-offset":[2.9,1.75],"text-rotation-alignment":"viewport","text-pitch-alignment":"viewport","text-optional":true,"icon-padding":6},paint:{"text-color":"#15181a","text-halo-color":"#fff","text-halo-width":3}});obK="";obDraw()};
  for(const k of["t","c"]){if(map.hasImage("ot-"+k)){go();continue}const i=new Image(80,80);i.onload=()=>{if(!map.hasImage("ot-"+k))map.addImage("ot-"+k,i,{pixelRatio:2});go()};i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(OTS(k).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" '))}}
async function limChunk(r,from){
  let a=r.cum.findIndex(x=>x>=from-1),b=r.cum.findIndex(x=>x>=from+80000);if(a<0)a=0;if(b<0)b=r.pts.length-1;b=Math.min(b,a+9000);const l=[];
  const j=await http("https://valhalla1.openstreetmap.de/trace_attributes",JSON.stringify({encoded_polyline:N.encode(r.pts.slice(a,b+1)),shape_match:"walk_or_snap",costing:KIND[truck.kind].cost,units:"kilometers",filters:{attributes:["edge.speed_limit","edge.road_class","edge.lane_count","edge.traversability","edge.max_downward_grade","edge.max_upward_grade","edge.begin_shape_index","edge.end_shape_index","shape"],action:"include"}}));
  const P=j.shape?N.decode(j.shape):null;let w0=from-500;for(const e of j.edges||[]){const i=e.begin_shape_index,k=e.end_shape_index;let x,y;if(P){x=N.snap(r,P[i],w0,w0+6000).along;y=N.snap(r,P[k],x,x+40000).along;w0=x-300}else{x=r.cum[a+i];y=r.cum[a+k]}if(!(y>x))continue;{const dn=e.max_downward_grade,up=e.max_upward_grade,gr=dn<=-10&&dn>-30?Math.round(dn):up>=10&&up<30?Math.round(up):0;if(gr){const q=steep[steep.length-1];if(q&&q.r===r&&q.g*gr>0&&x-q.b<150){q.b=y;if(Math.abs(gr)>Math.abs(q.g))q.g=gr}else{if(q&&q.b-q.a<300)steep.pop();steep.push({r,a:x,b:y,g:gr})}}}const mp=N.at(r,(x+y)/2).p,cc=Rules.country(mp);l.push([x,y,cc==="GB"?UK.speed(mp,e.road_class,e.speed_limit,!!e.traversability&&e.traversability!=="both",truck):Rules.speed(cc,e.road_class,e.speed_limit,truck),e.lane_count>1&&e.lane_count<7?e.lane_count:0,e.traversability==="both"?1:0])}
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
  if(mode!=="nav"||!route){$("limit").hidden=$("light").hidden=true;otUI();$("limit").classList.remove("bl");$("speed").classList.remove("over");return}
  limits();signals();overt();otUI();const e=lims.find(x=>along>=x[0]-3&&along<x[1]),l=e?e[2]:0;$("limit").hidden=!l;if(l)$("limit").textContent=lim(l);{const ov=!!l&&me.v*3.6>=l+($("limit").classList.contains("bl")?4:7);$("speed").classList.toggle("over",ov);$("limit").classList.toggle("bl",ov);fast(l)};
  const at=lights.find(x=>x>along-4),d=at-along,on=at!=null&&d<=500;$("light").hidden=!on;if(!on){if(tl&&tl.at<along-60)tl=null;return}
  const lv=tl&&Math.abs(tl.at-at)<60&&Date.now()-(tl.t||0)<6000?tl.v:0;$("light").className="s"+lv;$("light").setAttribute("aria-label",(lv===1?t("red"):lv===3?t("green"):t("tl"))+" "+I.km(Math.max(10,d)));if(!sim)live1(at);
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
  const o=(route.tolls||[]).find(x=>x.at>along-20),d=o?o.at-along:0,on=!!o&&d<=REACH,x=on&&tollText(o),ok=on&&!x.free&&(o.k||x.pay);$("tollb").hidden=!ok;if(!ok)return;
  const n=o.k?t("tunl")+" "+o.k:t("plaza");$("tollb").innerHTML=`<b>${esc(t("ind",{c:n,d:I.km(Math.max(10,d))}))}${x.p?` · <em>${esc(x.p)}</em>`:""}</b>${esc(x.pay||"")}`;
  const k="toll"+Math.round(o.at);if(!said[k]){said[k]=1;say(ahead_(route,o.at,z=>t("ind",{c:n,d:I.say(z)})+". "+(x.p?x.p.replace(/ €/g," "+(I.cur==="el"?"ευρώ":"euro")).replace(/ \(/g,", ").replace(/\)/g,"")+". ":"")+(x.pay?x.pay+".":""),40))}
}

/* λωρίδες και πινακίδες στις διχάλες */
const juncChunk=async(r,l,ms)=>{const j=await over(Lanes.query(r,l),ms);if(j.remark&&!j.elements.length)throw Error("busy");r.jn=r.jn||{};for(const m of l){let x=null;try{x=Lanes.build(j.elements,r,m)}catch{}r.jn[m.i]=x}};
async function junctions(){const r=route;if(!r||r.jb||Date.now()<(r.jt||0))return;const jn=r.jn||(r.jn={}),l=r.mans.filter(m=>Lanes.need(m)&&m.at>along+30&&m.at<along+30000&&!(m.i in jn));if(!l.length||l[0].at>along+15000)return;r.jb=1;try{await juncChunk(r,l.slice(0,8));if(route===r){lanesOn();if(mode==="nav")drive()}}catch{r.jt=Date.now()+20000}r.jb=0}
function junc(m,d){
  const r=route,k=r.mans.indexOf(m),pv=r.mans[k-1],rm=m.type===26&&d<600?m:pv&&pv.type===26&&along<Lanes.rEnd(r,pv)+25?pv:null;
  if(rm&&rm.jr===undefined&&r.jn&&r.jn["r"+rm.i]){rm.jr=r.jn["r"+rm.i];rbFix(r,rm)}rbDraw(rm);
  const nv=pv&&along<pv.at+30&&TRN(pv.type)?pv:null,fs=me.v>19;turnFx(rm||nv||(TRN(m.type)&&d<(fs?600:260)?m:null),fs);
  if(m.sj===undefined)m.sj=Lanes.signOnly(m)||0;const j=rm?null:r.jn&&r.jn[m.i]||innerHeight<500&&innerWidth>innerHeight&&m.sj||null,on=!!j&&d<(j.mw?1600:hvy()?Math.max(500,Math.min(1000,me.v*42)):500);
  if($("junc").hidden===on){$("junc").hidden=!on;document.body.classList.toggle("jn",on)}$("t-s").hidden=on&&!!j.fork;if(on&&junc.k!==r.at+"-"+m.i+(j===m.sj)){junc.k=r.at+"-"+m.i+(j===m.sj);$("junc").innerHTML=Lanes.html(j,Rules.country(N.at(r,m.at).p),esc)}}
/* Κυκλικός κόμβος: κανένα σχέδιο, μόνο η μπλε γραμμή και ο αριθμός της δικής μου εξόδου */
let rbK="",rbN=null;
function rbImg(){const mk2=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");f(x);return x.getImageData(0,0,w,h)};
  if(!map.hasImage("rb-t"))map.addImage("rb-t",mk2(32,32,x=>{x.fillStyle="#d7a06d";x.fillRect(0,0,32,32);x.strokeStyle="#f2dcc2";x.lineWidth=2.5;x.beginPath();for(const y of[0,16,32]){x.moveTo(0,y);x.lineTo(32,y)}x.moveTo(8,0);x.lineTo(8,16);x.moveTo(24,16);x.lineTo(24,32);x.stroke()}),{pixelRatio:2});
  if(!map.hasImage("rb-d"))map.addImage("rb-d",mk2(128,128,x=>{const o=(a,b,q,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,q,0,7);x.fill()};o(72,76,40,"rgba(0,0,0,.22)");o(44,62,28,"#2f7d3b");o(84,60,28,"#2f7d3b");o(64,84,27,"#2f7d3b");o(64,44,30,"#46a052");o(54,36,13,"#74c77d")}),{pixelRatio:2});
  if(!map.hasImage("rb-a"))map.addImage("rb-a",mk2(96,96,x=>{x.beginPath();x.moveTo(48,8);x.lineTo(88,80);x.lineTo(48,62);x.lineTo(8,80);x.closePath();x.lineJoin="round";x.lineWidth=12;x.strokeStyle="#fff";x.stroke();x.fillStyle="#1668f0";x.fill()}),{pixelRatio:2})}
function rbDraw(rm){if(!ready)return;const j=rm&&rm.jr,key=rm?route.at+"-"+rm.i+(j?1:0):"";if(key===rbK)return;rbK=key;if(rbN){rbN.remove();rbN=null}
  const F=[],lat=me?me.p[1]:52,f=(g,k,x)=>F.push({type:"Feature",properties:{k,...x},geometry:g}),L=c=>({type:"LineString",coordinates:c}),cut=(a,b)=>[N.at(route,a).p,...route.pts.filter((p,i)=>route.cum[i]>a&&route.cum[i]<b),N.at(route,b).p];
  if(rm){const e=Lanes.rEnd(route,rm);
    if(rm.roundabout_exit_count){const q=N.at(route,Math.min(route.len,e+24)),z=(q.dir+90)*Math.PI/180,m=11;rbN=mk("rbn",String(rm.roundabout_exit_count),[q.p[0]+Math.sin(z)*m/(111320*Math.cos(lat*Math.PI/180)),q.p[1]+Math.cos(z)*m/111320])}}
  const D={type:"FeatureCollection",features:F};if(map.getSource("rb")){map.getSource("rb").setData(D);return}if(!F.length)return;rbImg();
  map.addSource("rb",{type:"geojson",data:D});const px=w=>{const u=2**14/(78271.5*Math.cos(lat*Math.PI/180));return["interpolate",["exponential",2],["zoom"],14,["*",w,u],20,["*",w,u*64]]},G=["get","w"],top=map.getLayer("b-line")?"b-line":undefined,add=(l,b)=>map.addLayer({source:"rb",...l},b);
  add({id:"rb-c",type:"line",filter:["==",["get","k"],"road"],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#f4f6f7","line-width":px(["+",G,1.800])}},map.getLayer("r-alt0")?"r-alt0":top);
  add({id:"rb-r",type:"line",filter:["==",["get","k"],"road"],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#59626b","line-width":px(G)}},map.getLayer("r-alt0")?"r-alt0":top);
  add({id:"rb-mc",type:"line",filter:["==",["get","k"],"me"],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#fff","line-width":px(6.200)}},top);
  add({id:"rb-m",type:"line",filter:["==",["get","k"],"me"],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#1f74ff","line-width":px(4.600)}},top);
  add({id:"rb-i",type:"fill",filter:["==",["get","k"],"isl"],paint:{"fill-pattern":"rb-t"}},top);
  add({id:"rb-k",type:"line",filter:["==",["get","k"],"kerb"],layout:{"line-join":"round"},paint:{"line-color":"#fff","line-width":px(.900)}},top);
  const sz=["interpolate",["exponential",2],["zoom"],15,["*",["get","s"],.13],18,["*",["get","s"],1.050]];
  add({id:"rb-t",type:"symbol",filter:["==",["get","k"],"tree"],layout:{"icon-image":"rb-d","icon-size":sz,"icon-allow-overlap":true,"icon-ignore-placement":true}});
  add({id:"rb-a",type:"symbol",filter:["==",["get","k"],"arr"],layout:{"icon-image":"rb-a","icon-size":["interpolate",["exponential",2],["zoom"],15,.15,18,1.050],"icon-rotate":["get","r"],"icon-rotation-alignment":"map","icon-pitch-alignment":"map","icon-allow-overlap":true,"icon-ignore-placement":true}})}
/* Κίτρινα βελάκια πάνω στη διαδρομή, εκεί που στρίβω: ανάβουν το ένα μετά το άλλο προς την έξοδό μου */
const TRN=y=>y>=9&&y<=16||y>=18&&y<=21||y===23||y===24||y===26;let fxK="",fxT=0,fxP=0,fxE=[];
function turnFx(m,fs){if(!ready)return;const j=m&&m.type===26&&m.jr,key=m?route.at+"-"+m.i+(j?1:0):"";if(key===fxK)return;fxK=key;clearInterval(fxT);fxT=0;for(const e of fxE)e.remove();fxE=[];const F=[];
  if(m){const rb=m.type===26,e=rb?Lanes.rEnd(route,m):m.at,[a,b,st]=rb?[m.at-40,e+34,10]:fs?[m.at-190,m.at+170,34]:[m.at-46,m.at+42,11];let n=0;
    for(let q=Math.max(0,a);q<=Math.min(route.len,b);q+=st){const x=N.at(route,q);F.push({type:"Feature",properties:{n:n++,r:N.bearing(N.at(route,Math.max(0,q-3)).p,N.at(route,Math.min(route.len,q+3)).p)},geometry:{type:"Point",coordinates:x.p}})}
}
  const D={type:"FeatureCollection",features:F};if(map.getSource("tfx"))map.getSource("tfx").setData(D);else{if(!F.length)return;
    if(!map.hasImage("tfx-i")){const c=document.createElement("canvas");c.width=c.height=96;const x=c.getContext("2d");x.lineJoin=x.lineCap="round";const v=()=>{x.beginPath();x.moveTo(16,66);x.lineTo(48,30);x.lineTo(80,66);x.stroke()};x.strokeStyle="#ffffff";x.lineWidth=27;v();x.strokeStyle="#e0201b";x.lineWidth=17;v();map.addImage("tfx-i",x.getImageData(0,0,96,96),{pixelRatio:2})}
    map.addSource("tfx",{type:"geojson",data:D});map.addLayer({id:"tfx",type:"symbol",source:"tfx",layout:{"icon-image":"tfx-i","icon-size":["interpolate",["exponential",1.6],["zoom"],14,.26,17.5,.58,19,.95],"icon-rotate":["get","r"],"icon-rotation-alignment":"map","icon-pitch-alignment":"map","icon-allow-overlap":true,"icon-ignore-placement":true},paint:{"icon-opacity":1,"icon-opacity-transition":{duration:110}}})}
  if(F.length){const f=()=>{fxP=(fxP+1)%4;if(map.getLayer("tfx"))map.setPaintProperty("tfx","icon-opacity",["match",["%",["-",["get","n"],fxP],4],[0,-4],1,[1,-3],.75,.16])};f();fxT=setInterval(f,230)}}
// Οι έξοδοι που προσπερνάω παίρνουν κι αυτές αριθμό, μόνο όταν βγαίνουν ακριβώς όσες λέει η διαδρομή
function exitNums(m,j,e){const n=m.roundabout_exit_count;if(!(n>1))return;if(j.xs){j.xs.forEach((h,i)=>{const q=j.R+15,a=h*Math.PI/180,c=j.c;fxE.push(mk("rbn oth",String(i+1),[c[0]+Math.sin(a)*q/(111320*Math.cos(c[1]*Math.PI/180)),c[1]+Math.cos(a)*q/111320]))});return}const c=j.c,D=(a,b)=>((b-a)%360+360)%360,lh=route.lh,go=(a,b)=>lh?D(a,b):D(b,a),en=N.bearing(c,N.at(route,Math.max(0,m.at-15)).p),ex=N.bearing(c,N.at(route,Math.min(route.len,e+22)).p),span=go(en,ex)||360,A=[];
  for(const g of j.G)for(const p of[g[0],g[g.length-1]]){const q=N.dist(c,p);if(q<j.R+12)continue;const h=N.bearing(c,p),k=go(en,h);if(k<18||k>span-18||A.some(z=>Math.abs(z.k-k)<18))continue;A.push({k,h})}
  if(A.length!==n-1)return;A.sort((a,b)=>a.k-b.k).forEach((z,i)=>{const q=j.R+15,a=z.h*Math.PI/180;fxE.push(mk("rbn oth",String(i+1),[c[0]+Math.sin(a)*q/(111320*Math.cos(c[1]*Math.PI/180)),c[1]+Math.cos(a)*q/111320]))})}
let rnT=0,rnR=null,rnE=[];async function roundsLoad(){const r=route,n=Date.now();if(!r)return;if(r!==rnR){rnR=r;rnT=0;r.lh=/^(GB|IE|MT|CY)$/.test(Rules.country(me.p)||"");
    // Άλλαξε η διαδρομή: οι κόμβοι που ήδη ξέρω διορθώνονται αμέσως, πριν μιλήσει η φωνή
    if(rnE.length)for(const m of r.mans)if(m.type===26&&m.at<20000&&!m.jr){let x=null;try{x=Lanes.rbuild(rnE,r,m)}catch{}if(x){m.jr=x;rbFix(r,m);m.jr=undefined}}}
  if(n<rnT)return;const L=r.mans.filter(m=>m.type===26&&m.jr===undefined&&m.at>along-20&&m.at<along+25000).slice(0,8);if(!L.length||L[0].at>along+15000)return;rnT=n+20000;
  try{const j=await over(Lanes.rquery(r,L));{const s=new Set(rnE.map(e=>e.id));rnE=[...rnE,...(j.elements||[]).filter(e=>!s.has(e.id))].slice(-900)}if(route!==r)return;r.jn=r.jn||{};r.lh=/^(GB|IE|MT|CY)$/.test(Rules.country(me.p)||"");for(const m of L){let x=null;try{x=Lanes.rbuild(j.elements||[],r,m)}catch{}m.jr=x;if(x){r.jn["r"+m.i]=x;rbFix(r,m)}}}catch{rnT=Date.now()+15000}}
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
  j.more=async()=>{const x=await over(Q.part(0,true,ln,!!r,truck),45000,0);if(x.remark&&!x.elements.length)throw Error("busy");add(Q.strip(x.elements))};
  if(!j.run)j.run=(async()=>{
    add(await offStops(r,ln));
    const has=c=>j.all.some(x=>x.k.includes(c)),one=async(i,far)=>{const k="g2"+i+(far?"f":"")+key,c=await dget(k);if(c&&Date.now()-c.t<10*864e5)return c.e;const x=await over(Q.part(i,far,ln,!!r,truck),45000,0);if(x.remark)throw Error("busy");const e=Q.strip(x.elements);if(e.length)dput(k,{t:Date.now(),e});return e};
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
const recOf=(r,id)=>({id,trip:r.raw,tk:r.tk,dest:{n:r.dest.n,p:r.dest.p,s:r.dest.s||""},via:r.via||null,more:r.more||[],t:Date.now(),len:r.len,time:r.time});
const last1=()=>{if(route&&!route.pack&&route.raw)Off.put("packs","last",recOf(route,"last")).catch(()=>{})};
const jobs={};
const rid=r=>"r"+r.dest.p.map(x=>x.toFixed(3)).join("_")+[r.via,...(r.via&&r.more||[])].filter(Boolean).map(v=>"v"+v.p.map(x=>x.toFixed(3)).join("_")).join("");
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
async function offUI(){$("x-h").textContent=More.x("offh");
  offP=await Off.all("packs");const R=offP.filter(p=>p.trip&&p.id!=="last").sort((a,b)=>b.t-a.t);$("x-rb").hidden=!R.length;
  $("x-r").innerHTML=R.map(p=>`<li><button class="nm" data-r="${esc(p.id)}">${esc(p.dest.n)}<small>${I.km(p.len)} · ${mb(p.bytes||0)}${p.done?"":" · …"}</small></button><button class="rm" data-x="${esc(p.id)}" aria-label="${t("del")}">🗑</button></li>`).join("");
  const here=me&&Rules.country(me.p),nm=Object.fromEntries(Object.keys(window.BORDERS).map(c=>[c,I.cname(c)])),C=Object.keys(window.BORDERS).filter(c=>!/^(RU)$/.test(c)).sort((a,b)=>{const w=c=>c===here?-1:POP.includes(c)?POP.indexOf(c):99;return w(a)-w(b)||nm[a].localeCompare(nm[b],I.cur)});
  $("x-c").innerHTML=C.map(c=>{const p=offP.find(x=>x.id===c),j=jobs[c],nw=p&&p.full&&mapOld(p),pc=p&&p.n?Math.min(p.full?100:99,Math.floor(p.keys.length/p.n*100)):0;return`<li><span class="nm">${esc(nm[c])}<small>${p?(p.full?"✓ ":"")+(pc?pc+"% · ":"")+mb(p.bytes||0):""}</small></span>${p&&p.full&&p.poi&&!j&&!nw?"":`<button class="gt" data-c="${c}"${j?" disabled":""}><i style="width:${j?j.f*100:0}%"></i><span>${j?Math.round(j.f*100)+"%":nw?"↻ "+More.x("mapnew"):p?t("more"):"⤓ "+t("dl")}</span></button>`}${p&&!j?`<button class="rm" data-x="${c}" aria-label="${t("del")}">🗑</button>`:""}</li>`}).join("");
}
const mapOld=p=>Date.now()-(p.t0||p.t||0)>60*864e5||p.left&&p.left.length,net_=()=>(navigator.connection&&navigator.connection.type)||"";let mobA="",mobT=0;
async function saveLand(c){
  if(Object.keys(jobs).length)return toast(t("searching"));if(net_()==="cellular"&&!(mobA===c&&Date.now()-mobT<9000)){mobA=c;mobT=Date.now();return toast(More.x("mobd"))}const j=jobs[c]={f:.01};offUI();if(A&&A.awake)A.awake(true);if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  const set=f=>{j.f=f;const b=$("x-c").querySelector(`[data-c="${c}"]`);if(b){b.firstElementChild.style.width=f*100+"%";b.lastElementChild.textContent=Math.round(f*100)+"%"}};
  const p=await Off.get("packs",c)||{id:c,bytes:0,keys:[]};let err=null;
  const re=p.full&&mapOld(p);try{await Off.files();if(!p.poi||!p.sos||re&&!(p.left&&p.left.length))try{const e=await over(Q.land(c),115000,0);if(e.remark&&!e.elements.length)throw Error("busy");await Off.put("pois",c,Q.strip(e.elements));p.poi=e.elements.length||1;p.sos=1}catch(e){if(!p.poi)err=e}
    set(.1);const K=Off.country(c,12);let T;
    if(re){const L=p.left&&p.left.length?p.left:K;if(!(p.left&&p.left.length))p.nb=0;T=await Off.fill(L,f=>set(.1+.9*f),null,true);const h=new Set(T.have);p.left=L.filter(k=>!h.has(k));p.nb=(p.nb||0)+T.bytes;if(!p.left.length){p.t0=Date.now();p.bytes=p.nb}}
    else{T=await Off.fill(K,f=>set(.1+.9*f));p.keys=[...new Set([...p.keys,...T.have])];p.bytes+=T.bytes;p.n=K.length;p.full=!T.err&&p.keys.length>=K.length;if(!p.t0)p.t0=Date.now()}p.t=Date.now();await Off.put("packs",c,p);err=T.err||err}catch(e){err=e}
  delete jobs[c];awake();toast(err?t("dlfail")+(why(err)?" "+why(err):""):I.cname(c)+": "+t("dlok"));if(cur==="off")offUI();
}
$("x-c").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.c)saveLand(b.dataset.c);else Off.drop(b.dataset.x).then(offUI)};
$("x-r").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.x)return Off.drop(b.dataset.x).then(offUI);const p=offP.find(x=>x.id===b.dataset.r);if(p)choose({n:p.dest.n,s:p.dest.s,p:p.dest.p})};
// Παλιός χάρτης και WiFi: ρωτάει μία φορά την εβδομάδα αν θα πάρει τον καινούργιο
setTimeout(async()=>{if(net_()!=="wifi"||mode==="nav"||document.hidden||Date.now()-S.get("mapq",0)<7*864e5)return;const p=(await Off.all("packs")).find(p=>window.BORDERS[p.id]&&p.full&&mapOld(p));if(!p||mode==="nav"||!$("mc").hidden)return;S.set("mapq",Date.now());ask2(More.x("mapask",{c:I.cname(p.id)}),More.x("mapy"),More.x("mapn"),()=>{tab("off");offUI().then(()=>saveLand(p.id))},null,30000)},window.MAPQ||25000);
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
window.noSpeech=()=>{toast(t("nosp"));if(me&&me.v>2&&truck&&$("ask2").hidden)ask2(Helps.x(16)+";",Helps.x(8),Helps.x(9),()=>helpGo("stop"),null,15000)};
const listen=()=>{if(!(A&&A.listen&&A.listen()))toast(t("nosp"))};
const micGo=()=>{wait=null;VQ.hold(9000);if(A&&A.hush)A.hush();listen()};
// Σταματημένος: ανοίγει το «Ρώτα» με τις δύο επιλογές. Όταν οδηγάς, ένα πάτημα και ακούει.
$("mic").onclick=()=>{if(me&&me.v>2)return micGo();tab("ask");vmUI();$("k2-h").textContent=t("askv");$("k2-m").innerHTML='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><div><b>'+esc(Talk.x("talk"))+"</b><span>"+esc(Talk.x("eg"))+"</span></div>";$("k2-t").innerHTML='<svg viewBox="0 0 24 24"><path d="M3 5h9M7.500 3v2M10 5c-1 4-3.500 7-7 9M5 8c1 2.500 3.500 4.500 6 5.500M12 21l4.500-11L21 21M13.700 17h5.600"/></svg><div><b>'+esc(Talk.x("title"))+"</b><span>"+esc(Talk.x("phr"))+"</span></div>";aiUI()};
const VMK=[["all","vall"],["basic","vbas"],["rep","vrep"],["off","vno"]],vmBtns=()=>VMK.map(([k,n])=>`<button data-v="${k}" aria-pressed="${muted?k==="off":vm===k}"><i></i>${esc(More.x(n))}</button>`).join("");
const vmSet=v=>{muted=v==="off";S.set("muted",muted);if(muted){VQ.clear();if(A&&A.hush)A.hush()}else{vm=v;S.set("vm",v)}MU();vmUI();const x=More.x(VMK.find(k=>k[0]===v)[1]);toast(x);say(x+".")};
/* Βοήθεια σε οδηγό που μπλέχτηκε: δεν γράφει, δεν διαβάζει. Προχωράει, και ακούει πού να σταματήσει */
let HM=null,hardT={},hardN=0;const hardOwn=()=>S.get("hard",[]),hardList=()=>truck?[...reps.filter(r=>r.type==="hard"&&live(r)&&(r.h==null||truck.length>=r.h-.6)),...hardOwn().map(h=>({...h,own:1}))]:[];
function hardRun(){const n=Date.now();if(!me||!truck||truck.kind==="car"||HM||n-hardN<1500)return;hardN=n;let b=null;for(const h of hardList()){if(n-(hardT[h.id]||0)<18e5)continue;let d;if(mode==="nav"&&route){const s=N.snap(route,h.p,along,along+REACH);if(s.off>30)continue;d=s.along-along}else{if(me.v<3)continue;d=N.dist(me.p,h.p);if(d>600||Math.abs((N.bearing(me.p,h.p)-me.dir+540)%360-180)>30)continue}if(d<30||d>REACH)continue;if(!b||h.own&&!b.h.own||d<b.d&&!!h.own===!!b.h.own)b={h,d}}
  if(!b)return;for(const h of hardList())if(N.dist(h.p,b.h.p)<150)hardT[h.id]=n;const y=Helps.x(b.h.own?20:19)+(b.h.s>=1&&b.h.s<=4?". "+Helps.x(Helps.WHY[b.h.s-1]):"");ting();say(y+", "+I.say(b.d)+".");toast(y+", "+I.km(b.d))}
async function helpGo(kind){if(!me){tell(t("gps"));return}tab("map");const home=dest&&!dest.help?{dest:{...dest},via,more:more.slice()}:HM&&HM.home;HM={kind,home,begin:me.p.slice(),dir:Math.round(me.dir||0),skip:[],st:"find",n:0,t:Date.now(),still:0};VQ.clear();
  // Προχώρα λέει μόνο όταν δεν ξέρω εμπόδιο αμέσως μπροστά
  const o=mode==="nav"&&route&&!sim?onB.find(o=>Fit.sure(o.l)&&o.at-along>-10&&o.at-along<600):null,h0=Helps.x(0)+". ";if(o)say(h0+Fit.lead(o.l)+": "+Q.why(o.l,truck)+", "+I.say(Math.max(20,o.at-along))+".");else say(h0+Helps.x(kind==="out"?17:1)+".");toast(Helps.x(kind==="out"?17:1));
  if(kind==="out")return helpOut();return helpFind()}
const helpPts=()=>{const a=me.dir*Math.PI/180,k=me.v>1?[0,350,800]:[0];return k.map(m=>[me.p[0]+m*Math.sin(a)/(111195*Math.cos(me.p[1]*Math.PI/180)),me.p[1]+m*Math.cos(a)/111195])};
// Χωρίς ίντερνετ: τα πάρκινγκ από τη χώρα που έχει κατεβάσει
async function helpOff(){try{const d=await Off.get("pois",Rules.country(me.p)),E=d&&(d.e||d)||[];return(Array.isArray(E)?E:[]).filter(e=>N.dist(me.p,[e.lon,e.lat])<6000).map(e=>({...e,center:{lon:e.lon,lat:e.lat}}))}catch{return[]}}
async function helpFind(){const H=HM;if(!H)return;H.st="find";let E=[];try{const j=await over(Helps.query(helpPts(),700),20000,-1);if(j.remark&&!(j.elements||[]).length)throw Error("busy");E=j.elements||[]}catch{E=await helpOff()}if(HM!==H)return;
  const L=Helps.places(E,me.p,me.dir||0,truck,H.kind,H.skip);let best=null,k=0;
  for(const p of L.slice(0,4)){if(k++)await nap(1100);if(HM!==H)return;try{const r=await helpWay(p.p);if(!r)continue;const c=r.time+p.rank*60;if(!best||c<best.c)best={c,p,r};if(r.time<150&&!p.rank)break}catch{}}
  if(HM!==H)return;if(!best){H.st="none";const y=Helps.x(6)+".";say(y);ask2(y,"SOS",Helps.x(9),()=>sosOpen(),null,40000);return}
  const p=best.p,r=best.r,s=Helps.side(r,p.p),sd=s>0?Helps.x(25):s<0?Helps.x(26):"";H.place=p;H.st="go";H.quiet=Date.now()+9000;H.half=0;H.sd=sd;stSet([]);dest={n:Helps.x(Helps.KIND[p.k]).split(".")[0],p:p.p,s:p.n||"",help:1};fitS={};adopt(r.raw,r,dest,true);mode="nav";follow=true;ui();
  const fr=p.k==="park"&&freeAt(p.p);say(Helps.x(2,{d:I.say(r.len),s:sd,x:Helps.x(Helps.KIND[p.k])})+"."+(p.fee==="no"?" "+t("gratis")+".":p.fee&&p.fee!=="no"?" "+t("paid")+".":"")+(fr!=null&&fr!==false?" "+Plus.x(20,{n:fr})+".":""));toast(Helps.x(2,{d:I.km(r.len),s:sd,x:Helps.x(Helps.KIND[p.k])}));setTimeout(()=>{if(HM===H&&mode==="nav")drive()},100)}
// Ο δρόμος ως εκεί πρέπει κι αυτός να χωράει: χωρίς αναστροφή, χωρίς όριο που το όχημα ξεπερνάει
async function helpWay(p){const from={lat:me.p[1],lon:me.p[0],type:"break"};if(me.v>2){from.heading=Math.round(me.dir);from.heading_tolerance=60}const c=KIND[truck.kind].cost,j=await http(VAL+"route",JSON.stringify({locations:[from,{lat:p[1],lon:p[0],type:"break"}],costing:c,costing_options:{[c]:{height:truck.height,width:truck.width,length:truck.length,weight:truck.weight}},units:"kilometers",language:I.route}));for(const l of j.trip.legs)l.maneuvers=l.maneuvers.map(I.fixm);const r=noU(N.build(j.trip));r.raw=j.trip;if(r.mans.some(isU)||r.len>9000||r.len<20)return null;if(hvy()){await Promise.race([rtBans(r,-1).catch(()=>{}),nap(8000)]);if(bansOn(r).some(o=>Fit.sure(o.l)))return null}return r}
async function helpOut(){const H=HM,was=route;if(H.home){const h=H.home;if(mode!=="nav"||dest.help){stSet([h.via,...(h.more||[])].filter(Boolean));dest={...h.dest};shut=[];shut.d=dest.n+dest.p;route=null;mode="plan";ui();await calc(dest);if(HM!==H)return;if(route&&mode==="plan")start()}else{fitS={d:dest.n+dest.p};await calc(dest,true)}HM=null;if(route){fitS.n=0;onBans();if(route!==was)say(Fit.x(3)+".")}return}
  // Χωρίς προορισμό: ως τον πιο κοντινό μεγάλο δρόμο
  try{const j=await over(`[out:json][timeout:20];way["highway"~"^(trunk|primary|secondary|motorway_link)$"](around:4000,${me.p[1].toFixed(5)},${me.p[0].toFixed(5)});out tags center 60;`,20000,-1),L=(j.elements||[]).map(e=>({p:[e.center.lon,e.center.lat],k:/secondary/.test(e.tags.highway)?1.6:1})).map(x=>({...x,m:N.dist(me.p,x.p)*x.k})).filter(x=>x.m>150).sort((a,b)=>a.m-b.m);
    for(const x of L.slice(0,3)){const r=await helpWay(x.p).catch(()=>null);if(HM!==H)return;if(r){HM=null;stSet([]);dest={n:t("sign")===("sign")?"→":(r.mans.map(m=>(m.street_names||[])[0]).filter(Boolean).pop()||"→"),p:x.p,s:""};adopt(r.raw,r,dest,true);mode="nav";ui();say(Fit.x(3)+".");return}await nap(1100)}}catch{}
  if(HM===H){HM=null;say(Fit.x(4)+".")}}
function helpMiss(){const H=HM;if(!H||!H.place){stop();return}H.skip.push(H.place.p);H.place=null;say(Helps.x(4)+".");toast(Helps.x(4));stop();if(++H.n>6){HM=null;return}HM=H;helpFind()}
// Μέσα στη βοήθεια: λίγα λόγια, ποτέ πάνω από στροφή. true: το χειρίστηκε
function helpDrive(left){const H=HM;if(!H||!H.place){return false}if(left<45){if(H.st!=="here"){H.st="here";say((H.sd?H.sd[0].toUpperCase()+H.sd.slice(1)+". ":"")+t("arrived"))}return true}
  if(!H.half&&left<route.len/2&&route.len>400&&N.next(route,along).at-along>200){H.half=1;say(Helps.x(3)+".")}return false}
function helpTick(){const H=HM;if(!H||H.st==="done"||H.st==="find")return;const n=Date.now(),near=H.place&&N.dist(me.p,H.place.p)<90;if(me.v<.8)H.still=H.still||n;else{H.still=0;if(H.st==="here"&&me.v>3&&N.dist(me.p,H.place.p)>110)helpMiss();return}
  if(n-H.still>(near||H.st==="here"?4000:H.place?18e4:25000)&&n-H.t>8000)helpDone()}
function helpDone(){const H=HM;H.st="done";if(mode==="nav"&&dest&&dest.help){stop()}HM=null;say(Helps.x(5)+".");const own=hardOwn();let id="own"+Date.now().toString(36);if(!own.some(h=>N.dist(h.p,H.begin)<120)){own.push({id,p:H.begin,d:H.dir,t:Date.now(),l:truck.length});S.set("hard",own.slice(-200))}hardT[id]=Date.now();
  let once=0,wT=0;const on=()=>{clearTimeout(wT);if(once++)return;if(H.home&&mode==="map"&&!HM)ask2(Helps.x(7,{n:H.home.dest.n}),Helps.x(8),Helps.x(9),()=>{const h=H.home;choose({...h.dest},1);if(h.via)setTimeout(()=>{stSet([h.via,...h.more]);calc(dest,true)},1500)},null,120000)};
  ask2(Helps.x(18),Helps.x(8),Helps.x(9),()=>{mcard(`<h3>${esc(Helps.x(18).split(/[;?]/)[0])}</h3><div class="chips">${Helps.WHY.map((k,i)=>`<button data-w="${i+1}">${esc(Helps.x(k))}</button>`).join("")}<button data-w="0">${esc(Helps.x(27))}</button></div>`,60000);$("mc").onclick=e=>{const b=e.target.closest("button");if(!b)return;$("mc").hidden=true;const w=+b.dataset.w,r={id:"h"+Date.now().toString(36),type:"hard",p:H.begin,t:Date.now(),ok:0,gone:0,mine:true,pend:ON,h:+(+truck.length).toFixed(1),...(w?{s:w}:{})};const o=hardOwn(),z=o.find(h=>N.dist(h.p,H.begin)<120);if(z&&w){z.s=w;S.set("hard",o)}reps.push(r);hardT[r.id]=Date.now();keep();send(r);drawPins();toast(More.x("thx"));on()}},on,60000);wT=setTimeout(()=>{if($("mc").hidden&&$("ask2").hidden)on()},62000)}
function vmUI(){{let e=$("k2-help");if(!e){e=document.createElement("button");e.id="k2-help";e.className="k2";$("k2-m").after(e);e.onclick=()=>helpGo("stop")}e.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.500"/><path d="M9.500 17V7h3.500a3 3 0 0 1 0 6H9.500"/></svg><div><b>'+esc(Helps.x(16))+"</b></div>";e.hidden=!truck}aiUI();$("k2-w").innerHTML=`<h2>${esc(More.x("vt"))}</h2><div class="vmb">${vmBtns()}</div>`}
$("k2-w").onclick=e=>{const b=e.target.closest("button");if(b)vmSet(b.dataset.v)};
$("k2-m").onclick=micGo;$("k2-t").onclick=()=>talkUI();
const tell=(x,ask)=>{toast(x);VQ.hold(window.Voice.est(x)+(ask?8000:0));if(A&&A.answer)A.answer(x,!!ask)};
/* αναφορά με τη φωνή, με δικά σου λόγια: «αμάξι δεξιά», «κλειστός δρόμος» */
const sideX=s=>s>0?More.x("sr"):s<0?More.x("sl"):"";
function repVoice(x){const q=Hey.rep(x);if(!q)return false;if(!me){tell(t("gps"));return true}if(POL.test(q.k)&&!polHere()){tell(HID?OX("on"):More.x("wno"));return true}
  const h=q.k==="noturn"?((me.dir||0)+(q.side<0?-90:90)+360)%360:q.k==="bridge"?q.h:null;if(q.k==="noturn"&&!q.side){tell(More.x("wno"));return true}
  report(q.k,h,/^(broken|object|accident)$/.test(q.k)?q.side:0);const n=rn(q.k)+(q.h?" "+I.num(q.h.toFixed(1)):"")+(q.side&&q.k!=="noturn"?", "+sideX(q.side):"");VQ.hold(3500);if(A&&A.answer)A.answer(More.x("vadd",{x:n})+".",false);return true}
S.set("hey",false);
/* AI μέσα στο «Ρώτα». Το μικρόφωνο ανοίγει μόνο όταν το πατάς και κλείνει μόλις τελειώσεις· η απάντηση δεν το ξανανοίγει.
   Οι εντολές που ξέρει το Odigon δεν περνάνε από εδώ. Στέλνει λόγια, δρόμο, πόλη, κατεύθυνση, τις επόμενες πόλεις και μέγεθος οχήματος. Ποτέ συντεταγμένες */
const aiOn=()=>!!TW.ai&&ON;let aiL=S.get("ail",null),aiB=0;const aiM=()=>new Date().toISOString().slice(0,7),aiLeft=()=>aiL&&aiL.m===aiM()?aiL.n:null,aiSet=n=>{if(Number.isFinite(n)){aiL={m:aiM(),n};S.set("ail",aiL)}aiUI()};
function aiUI(){let e=$("k2-ai");if(!aiOn()){if(e)e.remove();return}if(!e){e=document.createElement("p");e.id="k2-ai";e.className="invt";$("k2-m").after(e)}const n=aiLeft();e.innerHTML=(n!=null?esc(Plus.x(16,{n})):"")+`<small>${esc(Plus.x(18))}</small>`;const b=$("k2-m").querySelector("b");if(b&&!b.querySelector(".aib"))b.insertAdjacentHTML("beforeend",'<span class="aib">AI</span>')}
function aiCtx(){const o={lang:I.cur};if(truck)o.veh={kind:truck.kind,length:+truck.length,height:+truck.height,weight:+truck.weight};if(me){const w=Geo.townAt(me.p);if(w)o.town=w.n;if(me.v>2)o.dir=["north","east","south","west"][Math.round((me.dir||0)/90)%4]}
  if(mode==="nav"&&route){const m=route.mans.filter(m=>m.at<=along).pop();if(m&&(m.street_names||[])[0])o.road=m.street_names[0];const L=[];for(let a=along+4000;a<route.len&&L.length<5&&a<along+250000;a+=4000){const w=Geo.townAt(N.at(route,a).p);if(w&&w.pop>=10000&&w.n!==o.town&&!L.some(x=>x.n===w.n))L.push({n:w.n,km:Math.round((a-along)/1000)})}if(dest&&!dest.help&&dest.n&&L.length<5&&!/\d{2}\.\d{3}/.test(dest.n))L.push({n:dest.n,km:Math.round((route.len-along)/1000)});o.next=L}return o}
// true: το ανέλαβε. false: δεν μπόρεσε, και συνεχίζει η απλή αναζήτηση
async function aiAsk(q){if(!aiOn()||aiB||navigator.onLine===false)return false;if(aiLeft()===0){tell(Plus.x(17));return true}aiB=1;toast(Plus.x(15)+"…");const w=setTimeout(()=>{if(A&&A.answer)A.answer(Plus.x(15),false)},2500);let j=null,lim=0;try{await twGet();j=await http(TW.url+"/functions/v1/ask",JSON.stringify({dev,q,...aiCtx()}),18000);if(j&&j.err==="limit")lim=1}catch{}clearTimeout(w);aiB=0;if(lim){aiSet(0);tell(Plus.x(17));return true}
  const a=Plus.clean(j);if(!a)return false;aiSet(a.left);tell(a.say);if(a.act==="none")return true;setTimeout(()=>{if(/^(stop|turn|out)$/.test(a.act)){if(truck)helpGo(a.act)}else if(a.act==="search"){tab("find");$("q").value=a.q;search(a.q)}else{tab("park");parkAct(a.act)}},Math.min(6000,window.Voice.est(a.say)));return true}
async function parkAct(k){for(let i=0;!near&&i<300&&$("k-m").textContent===t("searching");i++)await nap(100);if(near)show(k)}
window.heard=async x=>{
  if(!wait){const y=Hey.wake(x);if(y&&y.rest)x=y.rest;const v=More.vcmd(x);if(v){vmSet(v);return}const hk=Helps.hear(x);if(hk&&truck&&!(hk==="stop"&&me&&me.v<1&&mode==="map"&&/παρκ|park|паркинг|aikstel|parcare/.test(Helps.fold(x)))){helpGo(hk);return}if(repVoice(x))return}
  if(!wait){const c=Talk.cmd(x);if(c!=null){talkUI();if(c)translate(c,I.cur,tkL);return}}
  const w=wait,q=I.ask(x,!!w);wait=null;
  if(q.no)return tell(t("okay"));
  if(q.yes!=null){tell(t("okgo"));return choose(w[q.yes]||w[0],true)}
  if(q.raw&&!w&&aiOn()&&Plus.question(x)&&await aiAsk(x))return;
  if(q.go){if(!me)return tell(t("gps"));tab("find");$("q").value=q.go;const l=await search(q.go);if(!l){const m=$("f-m").textContent;if(q.raw&&!w&&!Plus.question(x)&&x.trim().split(/\s+/).length>2&&await aiAsk(x))return;return tell(m)}wait=l;return tell(t("ind",{c:l[0].n+(l[0].s?", "+l[0].s:""),d:I.say(l[0].d)})+". "+t("shall"),true)}
  hr=Math.min(q.hr||0,leftH());tab("park");if(!me)return tell(t("gps"));
  for(let i=0;!near&&i<600&&$("k-m").textContent===t("searching");i++)await new Promise(r=>setTimeout(r,100));if(!near)return tell($("k-m").textContent||t("busy"));
  for(const c of q.all?["park","shower"]:[q.cat])await settle(c);
  if(q.all){const o=["shower","park","fuel","food"].map(k=>[k,pick(k)[0]]).filter(z=>z[1]).sort((a,b)=>a[1].d-b[1].d);return tell(o.length?o.map(([k,z])=>t("ind",{c:t(k),d:I.say(z.d)})).join(". ")+".":t("nothing"))}
  const l=show(q.cat);if(!l.length)return tell(t("nothing"));
  const m=l.slice(1).find(x=>x.d>l[0].d);wait=m?[l[0],m]:[l[0]];tell(t("ind",{c:t(q.cat),d:I.say(l[0].d)})+": "+l[0].n+(l[0].s?", "+l[0].s.replace("⚠ ",""):"")+". "+(m?t("next",{d:I.say(m.d),n:m.n})+". ":"")+t("shall"),true);
};

/* αναφορές */
const OXT={el:["Κάμερες και αστυνομία, με δική μου ευθύνη","Η αστυνομία και οι κάμερες είναι κρυμμένες.","Οι κάμερες και η αστυνομία φαίνονται, με δική σου ευθύνη. Σε χώρες που απαγορεύεται κλείνουν μόνες τους.","Κράτα πατημένο ένα κουμπί και σύρε το όπου θέλεις."],en:["Cameras and police, at my own responsibility","Police and cameras are hidden.","Cameras and police are shown, at your own responsibility. They switch off by themselves in countries where this is banned.","Hold a button and drag it where you want."],nl:["Camera's en politie, op eigen verantwoordelijkheid","Politie en camera's zijn verborgen.","Camera's en politie zijn zichtbaar, op eigen verantwoordelijkheid. In landen waar het verboden is gaan ze vanzelf uit.","Houd een knop ingedrukt en sleep hem waar je wilt."],de:["Blitzer und Polizei, auf eigene Verantwortung","Polizei und Blitzer sind ausgeblendet.","Blitzer und Polizei werden angezeigt, auf eigene Verantwortung. In Ländern, wo es verboten ist, gehen sie von selbst aus.","Halte eine Taste gedrückt und zieh sie, wohin du willst."],fr:["Radars et police, sous ma responsabilité","La police et les radars sont masqués.","Les radars et la police sont affichés, sous ta responsabilité. Ils se coupent tout seuls dans les pays où c'est interdit.","Maintiens un bouton et glisse-le où tu veux."],es:["Radares y policía, bajo mi responsabilidad","La policía y los radares están ocultos.","Los radares y la policía se ven, bajo tu responsabilidad. Se apagan solos en los países donde está prohibido.","Mantén pulsado un botón y arrástralo donde quieras."],it:["Autovelox e polizia, sotto la mia responsabilità","Polizia e autovelox sono nascosti.","Autovelox e polizia sono visibili, sotto la tua responsabilità. Si spengono da soli nei paesi dove è vietato.","Tieni premuto un pulsante e trascinalo dove vuoi."],pl:["Fotoradary i policja, na moją odpowiedzialność","Policja i fotoradary są ukryte.","Fotoradary i policja są widoczne, na twoją odpowiedzialność. W krajach, gdzie to zakazane, wyłączają się same.","Przytrzymaj przycisk i przeciągnij go, gdzie chcesz."],lt:["Kameros ir policija, mano atsakomybe","Policija ir kameros paslėptos.","Kameros ir policija rodomos, tavo atsakomybe. Šalyse, kur tai draudžiama, išsijungia pačios.","Palaikyk mygtuką ir nutempk, kur nori."],ro:["Camere și poliție, pe răspunderea mea","Poliția și camerele sunt ascunse.","Camerele și poliția se văd, pe răspunderea ta. Se opresc singure în țările unde este interzis.","Ține apăsat un buton și trage-l unde vrei."],bg:["Камери и полиция, на моя отговорност","Полицията и камерите са скрити.","Камерите и полицията се виждат, на твоя отговорност. Изключват се сами в страните, където е забранено.","Задръж бутон и го премести, където искаш."],tr:["Kameralar ve polis, kendi sorumluluğumda","Polis ve kameralar gizlendi.","Kameralar ve polis gösteriliyor, sorumluluk sende. Yasak olan ülkelerde kendiliğinden kapanır.","Bir düğmeyi basılı tut ve istediğin yere sürükle."],uk:["Камери та поліція, під мою відповідальність","Поліцію та камери сховано.","Камери та поліцію видно, під твою відповідальність. У країнах, де це заборонено, вимикаються самі.","Утримуй кнопку й перетягни, куди хочеш."]},OX=k=>(OXT[I.cur]||OXT.en)[["hid","on","off","hold"].indexOf(k)];
const ordK=(n,K)=>{const o=S.get(n,[]).filter(k=>K.includes(k));return[...o,...K.filter(k=>!o.includes(k))]};let ordB=null;
function ordOn(el,n){let t0=0,b=null,x0=0,y0=0,x=0,y=0,dx=0,dy=0,raf=0,done=0;const sh=el.closest(".sheet");
  const place=()=>{if(!b||ordB!==b)return;b.style.transform="none";const r=b.getBoundingClientRect();b.style.transform=`translate(${x-dx-r.left}px,${y-dy-r.top}px) scale(1.06)`};
  const move=()=>{if(!b||ordB!==b)return;const s=sh.getBoundingClientRect(),v=y<s.top+80?-9:y>Math.min(s.bottom,innerHeight)-90?9:0;if(v)sh.scrollTop+=v;let o=null;for(const q of el.children){if(q===b||q.hidden)continue;const r=q.getBoundingClientRect();if(x>r.left&&x<r.right&&y>r.top&&y<r.bottom){o=q;break}}if(o){const L=[...el.children];if(L.indexOf(o)<L.indexOf(b))el.insertBefore(b,o);else el.insertBefore(b,o.nextSibling)}place();raf=requestAnimationFrame(move)};
  const end=()=>{clearTimeout(t0);if(b&&ordB===b){cancelAnimationFrame(raf);b.classList.remove("drag");b.style.transform="";ordB=null;done=Date.now();S.set(n,[...el.children].map(q=>q.dataset.k))}b=null};
  el.addEventListener("pointerdown",e=>{const q=e.target.closest("button");if(!q||b||ordB)return;b=q;x=x0=e.clientX;y=y0=e.clientY;t0=setTimeout(()=>{const r=q.getBoundingClientRect();dx=x-r.left;dy=y-r.top;ordB=q;q.classList.add("drag");try{q.setPointerCapture(e.pointerId)}catch{}if(navigator.vibrate)navigator.vibrate(35);move()},420)});
  addEventListener("pointermove",e=>{if(!b)return;x=e.clientX;y=e.clientY;if(!ordB&&Math.hypot(x-x0,y-y0)>12){clearTimeout(t0);b=null}});addEventListener("pointerup",end);addEventListener("pointercancel",end);
  el.addEventListener("touchmove",e=>{if(ordB)e.preventDefault()},{passive:false});el.addEventListener("contextmenu",e=>e.preventDefault());el.addEventListener("click",e=>{if(Date.now()-done<500){e.stopImmediatePropagation();e.preventDefault()}},true)}
const grid=()=>{IC.noshower=IC.shower;T.noshower[2]=T.shower[2]=svg("shower");$("r-g").innerHTML=ordK("ordR",[...Object.keys(T).filter(k=>k!=="noshower"&&t(k)!==k||k==="shower"),"maperr"]).map(k=>[k,k==="maperr"?[,"#3a4149",svg(k)]:T[k]]).map(([k,x])=>`<button data-k="${k}" style="--c:${x[1]}">${x[2]}<b>${t(k)}</b>${F3().includes(k)?`<i class="f3s">${STAR}</i>`:""}</button>`).join("");f3St()};
$("r-hc").innerHTML=[2.8,3,3.2,3.4,3.5,3.6,3.7,3.8,3.9,4,4.1,4.2,4.5].map(h=>`<button data-h="${h}">${I.num(h.toFixed(1))}</button>`).join("");
function ahead1(type){if(!/^(notruck|narrow)$/.test(type)||mode!=="nav"||!route||!hvy())return null;const m=N.next(route,along),d=m?m.at-along:1e9;return N.at(route,Math.min(route.len,(d<250?m.at:along)+35)).p}
function report(type,h,sd){const no=ahead1(type);if(no)setTimeout(()=>{if(mode==="nav"&&dest){lastRe=Date.now();shutAdd(dest,[no]);toast(t("calc"));calc(dest,true)}},300);const r={...(me.v>2?{d:Math.round(me.dir||0)}:{}),id:Date.now().toString(36),type,p:no||me.p,t:Date.now(),ok:0,gone:0,mine:true,pend:ON};if(h!=null)r.h=h;if(sd)r.s=sd;reps.push(r);warned[r.id]=1;keep();send(r);drawPins();tab("map");toast(t("added",{x:rn(type)+hText(type,h)+(sd?", "+sideX(sd):"")}),()=>del(r))}
const del=r=>{reps=reps.filter(x=>x!==r&&x.id!==r.id);keep();if(ON&&!r.pend&&r.mine)rpc("tw_delete",{id:r.id}).catch(()=>toast(t("rerr")));drawPins();$("warn").hidden=true};
ordOn($("r-g"),"ordR");ordOn($("a-g"),"ordA");$("r-g").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(e.target.closest(".f3s"))return f3Tog(b.dataset.k);if(!me)return toast(t("gps"));if(b.dataset.k==="shower"){$("r-w").hidden=false;$("r-w").scrollIntoView({block:"center"});return}if(b.dataset.k==="noturn"){$("r-s").hidden=false;$("r-s").scrollIntoView({block:"center"});return}if(b.dataset.k==="maperr"){tab("map");return noteAsk("map")}if(b.dataset.k==="fits")return report("fits",truck?+(+truck.length).toFixed(1):null);if(b.dataset.k==="bridge"){$("r-h").hidden=false;$("r-h").scrollIntoView({block:"center"});return}report(b.dataset.k)};
$("r-hc").onclick=e=>{const b=e.target.closest("button");if(b)report("bridge",+b.dataset.h)};
$("r-w").onclick=e=>{const b=e.target.closest("button");if(b&&me)report(b.dataset.w)};
let phT=0,phV=true;function polHere(){const n=Date.now();if(n-phT>15000){phT=n;phV=polOk(me.p)}return phV}
const rn=k=>k==="hard"?Helps.x(19):t(k==="shower"?"hassh":k==="noshower"?"nosh":k);
$("r-s").onclick=e=>{const b=e.target.closest("button");if(b)report("noturn",Math.round((me.dir+90*+b.dataset.s+360)%360))};
T.bopen=[,"#b05200",T.wait[2]];T.hard=[,"#8a3b00",T.narrow[2]];
const sText=r=>r.s?", "+sideX(r.s):"";const hText=(ty,h)=>!h?"":ty==="noturn"?"":" "+I.num((+h).toFixed(ty==="bridge"?2:1))+" "+t("m");
/* Τρία μικρά κουμπιά που διαλέγει ο οδηγός: ένα πάτημα και έφυγε η αναφορά. Μπαίνουν σε κενό σημείο, ποτέ πάνω σε άλλο κουμπί */
const F3=()=>Object.keys(T).filter(k=>T[k][1]&&t(k)!==k&&!/^(bridge|noturn|shower|noshower|fits|cam|bopen)$/.test(k)),f3=()=>S.get("fav3",["broken","police","narrow"]).filter(k=>F3().includes(k)).slice(0,3);let f3K="",f3P=null,f3H=0;
const f3Go=k=>{if(!me)return toast(t("gps"));if(POL.test(k)&&!polHere())return toast(HID?OX("on"):More.x("wno"));if(f3Go.k===k&&Date.now()-f3Go.t<4000)return;f3Go.k=k;f3Go.t=Date.now();report(k)};
function f3UI(){const e=$("fav3"),on=cur==="map"&&!!truck&&!!me&&mode!=="plan"&&$("mc").hidden&&$("ask2").hidden,L=f3();e.hidden=!on||!L.length;if(e.hidden)return;
  const K=L.join()+I.cur;if(K!==f3K){f3K=K;f3P=null;e.innerHTML=L.map(k=>`<button data-k="${k}" style="background:${T[k][1]}" aria-label="${esc(rn(k))}">${T[k][2]}</button>`).join("")}f3Put(e)}
function f3Put(e){const W=innerWidth,H=innerHeight,land=W>H,g=6,q=L=>L.map(x=>typeof x==="string"?$(x):x).filter(x=>x&&!x.hidden),O=[];
  for(const x of[...q(["sos","repm","ctr","pull","shift","own","mute","compass","d3","me","repb","addst","fuelb","fpull","fpl","speed","ot","limit","camb","onl","satb","dimb","turn","junc","arrv","tollb","warn","light","newv","wx","avg","brkb","ask","sosc","askr","toast","tabs","side"]),...document.querySelectorAll(".bot,.maplibregl-ctrl-attrib,#side button")]){const b=x.getBoundingClientRect(),c=getComputedStyle(x);if(b.width>2&&b.height>2&&c.visibility!=="hidden"&&+c.opacity>.05&&!x.hidden)O.push(b)}
  // Και γύρω από το φορτηγό μένει ανοιχτός ο δρόμος
  const n=e.children.length,sz=(col,x,y)=>({l:x,t:y,r:x+(col?44:n*50-6),b:y+(col?n*50-6:44)}),free=b=>b.l>=4&&b.t>=4&&b.r<=W-4&&b.b<=H-4&&!O.some(o=>b.l<o.right+g&&b.r>o.left-g&&b.t<o.bottom+g&&b.b>o.top-g);
  if(f3P&&f3P.land===land&&f3P.W===W&&f3P.H===H&&free(sz(f3P.col,f3P.x,f3P.y))){e.style.visibility="";return}
  let best=null;if(land){for(let y=H-52;y>H*.45&&!best;y-=8)for(let d=0;d<W*.32&&!best;d+=10)for(const s of d?[-1,1]:[1]){const x=Math.round(W/2-(n*50-6)/2+s*d);if(free(sz(0,x,y))){best={col:0,x,y};break}}}
  else for(let y=H-52;y>H*.35&&!best;y-=6)for(let x=10;x<W*.5&&!best;x+=10)for(const col of[0,1]){const Y=col?y-(n*50-50):y;if(free(sz(col,x,Y))){best={col,x,y:Y};break}}
  if(!best){e.style.visibility="hidden";f3P=null;return}f3P={...best,land,W,H};e.className=best.col?"col":"";e.style.left=best.x+"px";e.style.top=best.y+"px";e.style.visibility=""}
/* Το αστεράκι πάνω σε κάθε αναφορά: γεμάτο, το κουμπί βγαίνει στον χάρτη. Ξανά, σβήνει. Με τέταρτο φεύγει το πιο παλιό */
function f3St(){const L=f3();for(const b of $("r-g").children)b.classList.toggle("f3on",L.includes(b.dataset.k))}
function f3Tog(k){const L=f3();S.set("fav3",L.includes(k)?L.filter(x=>x!==k):[...L,k].slice(-3));f3K="";f3St()}
const f3Pick=()=>tab("rep");
{const e=$("fav3");let h=0;e.addEventListener("pointerdown",()=>{f3H=0;clearTimeout(h);h=setTimeout(()=>{f3H=1;f3Pick()},650)});for(const v of["pointerup","pointercancel","pointerleave"])e.addEventListener(v,()=>clearTimeout(h));e.addEventListener("contextmenu",v=>v.preventDefault());e.onclick=v=>{const b=v.target.closest("button");if(b&&!f3H)f3Go(b.dataset.k);f3H=0}}
setInterval(()=>{if(!document.hidden)try{f3UI()}catch{}},700);addEventListener("resize",()=>{f3P=null;setTimeout(()=>{try{f3UI()}catch{}},120)});
let pin;function openPin(r){pin=r;tab("pin");$("i-n").textContent=rn(r.type)+hText(r.type,r.h)+sText(r);$("i-s").textContent=t("marked",{t:new Date(r.t).toLocaleString(I.code,{day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit",hour12:false})})+(pin.srv?"  ✓ "+(pin.ok||0)+"  ✕ "+(pin.gone||0):"");$("i-v").hidden=!(pin.srv&&!pin.mine);$("i-del").hidden=!!pin.srv&&!pin.mine}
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
  dr.t=n;dr.p=me.p;if(!dr.w&&dr.d>=MAX-1800){pkWarn();if(!dr.w){dr.w=1;brk()}}if(dr.w===1&&dr.d>=MAX){dr.w=2;say(t("brknow")+".");toast(t("brknow"))}
  if(n-(clock.s||0)>10000){clock.s=n;S.set("drv",dr)}pill();
}
/* Πάρκινγκ φορτηγών πάνω στον δρόμο μου: απόσταση, λεπτά, δωρεάν ή με πληρωμή, και πόσο παλιό είναι το «έχει θέσεις» */
const pkSt=p=>Plus.state(p,pkF,reps.filter(live),Date.now(),N.dist),pkSec=at=>Math.max(0,N.timeAt(route,at)-N.timeAt(route,along));
const pkAhead=()=>mode==="nav"&&route&&fuelR===route?fuels.filter(f=>(f.k==="park"||f.pk)&&f.ok!==0&&(f.ok||f.mine)&&f.at>along+300).filter((f,i,L)=>!L.slice(0,i).some(g=>Math.abs(g.at-f.at)<500)):[];
const pkTx=f=>{const s=pkSt(f.p),m=s&&Plus.x(7,{m:s.m});return[f.fee==="yes"?t("gratis"):f.fee==="no"?t("paid"):"",s?`<i class="${s.fresh?"":"old"}">${esc((s.full?Plus.x(10):s.n!=null?Plus.x(20,{n:s.n}):Plus.x(9))+" · "+m)}</i>`:""].filter(Boolean).join(" · ")};
const pkList=()=>{const L=pkAhead().slice(0,4);return L.length?`<h3 style="margin-top:14px">${esc(Plus.x(6))}</h3><div class="pkl">${L.map((f,i)=>`<button data-pk="${f.id}"><b>${I.km(f.at-along)}</b><b>${Math.max(1,Math.round(pkSec(f.at)/60))} ${esc(Plus.x(14))}</b><span>${esc(f.n||t("park"))}${(x=>x?" · "+x:"")(pkTx(f))}</span></button>`).join("")}</div>`:""};
// Πριν τελειώσει ο χρόνος οδήγησης: ένα πάρκινγκ που προλαβαίνει, πάνω στον δρόμο του. Μισή ώρα πριν, ή νωρίτερα αν είναι το τελευταίο
function pkWarn(){if(!dr||dr.w||mode!=="nav"||!route||!hvy()||HM)return;const left=MAX-dr.d;if(left>3600||left<60)return;const L=pkAhead(),q=Plus.plan(L,pkSec,left);if(!q.say||!q.far&&left>1800)return;dr.w=1;const f=q.far;let m;if(!f)m=Plus.x(13);else{const s=pkSt(f.p);m=Plus.x(11,{t:left<3570?Math.round(left/60)+" "+Plus.x(14):I.dur(left),d:I.say(f.at-along),m:Math.max(1,Math.round(pkSec(f.at)/60)),n:f.n||t("park")})+(q.last?". "+Plus.x(12):"")+(s&&s.fresh&&s.full?". "+Plus.x(10)+", "+Plus.x(7,{m:s.m}):"")}say(m+".");toast(m)}
/* Σταμάτησες σε πάρκινγκ φορτηγών: μία εύκολη ερώτηση για τους άλλους. Ποτέ όσο κινείται. Ξανά μόνο αν αγγίξεις την οθόνη μετά από ώρα, πριν φύγεις */
let pqS=0,pqK="",pqT=0;function pkAsk(touch){if(!ON||!me||!hvy()||sim||HM)return;const n=Date.now();if(me.v>.8){pqS=0;return}pqS=pqS||n;if(n-pqS<(touch?2400e3:60000)||n-pqT<(touch?2400e3:0)||!$("ask2").hidden||!$("mc").hidden)return;const L=[...pkL.filter(x=>!x.k||x.k.includes("park")),...pkF,...fuels.filter(f=>f.k==="park"||f.pk)],p=L.find(x=>x.p&&N.dist(x.p,me.p)<160);if(!p)return;const k=p.p.map(v=>v.toFixed(3)).join();if(k===pqK&&!touch)return;pqK=k;pqT=n;
  const go=y=>{if(me.v>.8)return;const r={id:Date.now().toString(36),type:y,p:p.p.slice(0,2),t:Date.now(),ok:0,gone:0,mine:true,pend:ON};reps.push(r);warned[r.id]=1;keep();send(r);drawPins();toast(More.x("thx"))};ask2(Plus.x(8),Plus.x(9),Plus.x(10),()=>go("park_free"),()=>go("park_full"),45000)}
setInterval(()=>{if(document.hidden)return;pkAsk();pkWarn();if(me&&me.v>.8&&pqS===0&&!$("ask2").hidden&&$("a2-q").textContent===Plus.x(8))$("ask2").hidden=true},5000);addEventListener("pointerdown",()=>setTimeout(()=>{if(me&&me.v<.8)pkAsk(1)},400));
// Μισή ώρα πριν: λέει και πού έχει πάρκινγκ
async function brk(){const o=hr;let x="";try{hr=0;await load();await settle("park");x=pick("park").filter(p=>p.d<45000&&!p.bad).slice(0,2).map(p=>t("ind",{c:p.n,d:I.say(p.d)})).join(". ")}catch{}hr=o;const m=x?t("brkpark",{x}):t("brksoon");say(m);toast(m)}
/* δραστηριότητες: τι κάνω τώρα, και τι έκανα */
let acts=S.get("acts",[]),actDay=0,actN=0;const now_=()=>{const a=acts[acts.length-1];return a&&!a.b?a:null},REST=/^(break|night)$/,hm=x=>new Date(x).toTimeString().slice(0,5),actSave=()=>{if(acts.length>1500)acts=acts.slice(-1500);S.set("acts",acts);awake()};
function actEnd(at){const a=now_();if(!a)return;a.b=Math.max(a.a,at||Date.now());if(/^(load|unload|both|wait|sign)$/.test(a.k)&&a.p&&a.b-a.a>6e5&&ON&&truck&&truck.kind!=="car"){siteQ={p:a.p,n:a.n,m:Math.round((a.b-a.a)/6e4)+(siteQ&&N.dist(siteQ.p,a.p)<400?siteQ.m:0),t:Date.now()}}if(REST.test(a.k)&&a.p&&a.b-a.a>27e5&&ON&&truck&&truck.kind!=="car")setTimeout(()=>{if($("mc").hidden&&(!me||me.v<3||!busyNav()))rateUI(a.p,a.n)},1500);actRest(a);if(a.b-a.a<5000)acts.pop();actSave();pill();if(cur==="act")actUI()}
// Το διάλειμμα που πάτησες μετράει και στον χρόνο οδήγησης: 45 λεπτά, ή 15 και μετά 30
function actRest(a){if(!REST.test(a.k)||!dr)return;const d=((a.b||Date.now())-a.a)/1000;if(a.r)return;if(d>=2700||dr.half&&a.h&&d>=1800){dr.d=0;dr.half=false;dr.w=0;dr.rest=Math.max(dr.rest,d);a.r=1;S.set("drv",dr);if(!a.b){say(Acts.x("done"));toast(Acts.x("done"));ting()}actSave()}else if(a.b&&d>=900){dr.half=true;S.set("drv",dr)}}
function actGo(k){const c=now_(),same=c&&c.k===k;actEnd();if(same)return;const a={k,a:Date.now(),h:!!(dr&&dr.half)};if(me)a.p=[+me.p[0].toFixed(5),+me.p[1].toFixed(5)];acts.push(a);actSave();tab("map");pill();actPlace(a)}
async function actPlace(a){if(!a.p)return;try{const z=await geoAt(a.p);if(z){a.n=[z.n,z.s].filter(Boolean).join(", ").slice(0,90);actSave();if(cur==="act")actUI()}}catch{}}
// Έφυγες και το ξέχασες: κλείνει μόνο του
function actMove(){const a=now_();if(!a||!a.p||!me||a.k==="jam"){actN=0;return}if(me.v>4&&N.dist(a.p,me.p)>400){if(++actN>4){actN=0;const n=Acts.x(a.k);actEnd(Date.now()-Math.min(120000,N.dist(a.p,me.p)/Math.max(me.v,4)*1000));toast(n+" · "+Acts.x("end"))}}else actN=0}
const actDur=a=>I.dur(((a.b||Date.now())-a.a)/1000);
const actList=()=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-actDay);const x=+d,e=new Date(d);e.setDate(e.getDate()+1);return{d,l:[...acts.filter(a=>a.a<+e&&(a.b||Date.now())>x),...trips.filter(q=>q.a>=x&&q.a<+e).map(q=>({k:"trip",a:q.a,b:q.b||0,n:[q.n,q.s].filter(Boolean).join(", "),q}))].sort((m,n)=>m.a-n.a)}};
function actUI(){wkUI();$("a-w").hidden=!(ON&&me&&me.v<1&&truck&&truck.kind!=="car");const c=now_(),{d,l}=actList();$("a-h").textContent=Acts.x("title");$("a-now").hidden=!c;if(c)$("a-now").innerHTML=Acts.svg(c.k)+`<div><b>${esc(Acts.x(c.k))}</b><span>${hm(c.a)} · ${actDur(c)}</span></div><em>${esc(Acts.x("end"))}</em>`;
  if(ordB)return;$("a-hold").textContent=OX("hold");$("a-g").innerHTML=ordK("ordA",Acts.KEY).map(k=>`<button data-k="${k}" aria-pressed="${!!c&&c.k===k}">${Acts.svg(k)}<b>${esc(Acts.x(k))}</b></button>`).join("");
  $("a-d").textContent=actDay?d.toLocaleDateString(I.code,{weekday:"short",day:"numeric",month:"numeric"}):Acts.x("today");$("a-n").disabled=!actDay;$("a-s").hidden=!l.length;$("a-s").textContent=Acts.x("send");$("a-t").textContent=Acts.x("note");
  $("a-l").innerHTML=l.length?l.map(a=>`<li${a.q?` data-t="${a.a}" role="button"`:""}>${Acts.svg(a.k)}<div><b>${esc(a.q?a.q.n:Acts.x(a.k))}</b><span>${hm(a.a)}${a.q?a.b?" – "+hm(a.b):"":" – "+(a.b?hm(a.b):"…")}${a.q?a.q.s?" · "+esc(a.q.s):"":a.n?" · "+esc(a.n):""}</span></div><em>${a.q&&!a.b?"":actDur(a)}</em><button data-x="${a.a}" data-q="${a.q?1:""}" aria-label="${esc(t("del"))}">×</button></li>`).join(""):`<li class="e">${esc(Acts.x("none"))}</li>`}
// Όταν ξανανοίγει μετά από στάση (πάνω από 10 λεπτά): διάλειμμα ή δουλειά. Μόνο αν το έχω ανοίξει στις ρυθμίσεις
let bwA=S.get("bwa",0);const bwMark=()=>{if(me&&me.v>2){bwA=0}else if(!bwA)bwA=Date.now();S.set("bwa",bwA)};
function bwAsk(){if(!S.get("askbw",false)||!truck||!bwA||now_()||me&&me.v>2||busyNav()||!$("first").hidden||!$("s-lang").hidden)return;const a=bwA,b=Date.now();if(b-a<6e5||b-a>9e7)return void(b-a>9e7&&(bwA=0,S.set("bwa",0)));if(!$("upd").hidden||!$("ask2").hidden)return void setTimeout(bwAsk,5000);bwA=0;S.set("bwa",0);
  const put=k=>{const p=me?[+me.p[0].toFixed(5),+me.p[1].toFixed(5)]:null,o={k,a,b,h:!!(dr&&dr.half),...(p?{p}:{})};acts.push(o);acts.sort((m,n)=>m.a-n.a);actRest(o);actSave();pill();if(p)actPlace(o);toast(Acts.x(k)+" · "+hm(a)+" – "+hm(b))};
  ask2(Extra.x(1,{a:hm(a),b:hm(b)}),Extra.x(2),Extra.x(3),()=>put("break"),()=>put("work"),60000)}
document.addEventListener("visibilitychange",()=>document.hidden?bwMark():setTimeout(bwAsk,1500));setTimeout(bwAsk,4000);
$("a-g").onclick=e=>{const b=e.target.closest("button");if(b)actGo(b.dataset.k)};$("a-now").onclick=()=>actEnd();
$("a-p").onclick=()=>{actDay++;actUI()};$("a-n").onclick=()=>{actDay=Math.max(0,actDay-1);actUI()};
$("a-l").onclick=e=>{const b=e.target.closest("[data-x]");if(!b){const r=e.target.closest("[data-t]"),q=r&&trips.find(x=>x.a===+r.dataset.t);if(q)choose(toDest(q));return}if(b.dataset.q){const j=trips.findIndex(x=>x.a===+b.dataset.x);if(j<0)return;const[q]=trips.splice(j,1);tripSave();actUI();toast(q.n+" ✕",()=>{trips.push(q);trips.sort((m,n)=>m.a-n.a);tripSave();actUI()});return}const i=acts.findIndex(a=>a.a===+b.dataset.x);if(i<0)return;const[q]=acts.splice(i,1);actSave();actUI();pill();toast(Acts.x(q.k)+" ✕",()=>{acts.push(q);acts.sort((m,n)=>m.a-n.a);actSave();actUI();pill()})};
// Τι έκανα σήμερα, έτοιμο για το γραφείο: πού φόρτωσα, πού ξεφόρτωσα, ώρες, οδήγηση, χιλιόμετρα
function dayText(){const{d,l}=actList(),k=dkeyOf(+d+432e5),h=(wk.days||{})[k]||0,m=(wk.km||{})[k]||0,o=[More.x("dayr")+" "+d.toLocaleDateString(I.code,{weekday:"long",day:"numeric",month:"numeric",year:"numeric"})];
  for(const a of l){const dn=!a.q||a.b;o.push("• "+hm(a.a)+(a.q&&(a.q.st||!a.b)?"":"–"+(a.b?hm(a.b):"…"))+" "+(a.q&&a.q.st?More.x("stp1"):Acts.x(a.k))+(dn&&!(a.q&&a.q.st)?" ("+actDur(a)+")":"")+(a.n?": "+a.n:""))}
  if(h>60)o.push(More.x("drvg")+": "+I.dur(h)+(m>500?" · "+I.km(m):""));return o.join("\n")}
$("a-s").onclick=()=>{if(A&&A.send)A.send("any","",dayText())};
setTimeout(awake,1500);
setInterval(()=>{const a=now_();if(!a)return;actRest(a);pill();if(cur==="act"&&!document.hidden)actUI()},10000);
// Μόνο ο χρόνος που μένει, σε κυκλάκι. Με ένα πάτημα βγαίνουν τα υπόλοιπα.
const hhmm=x=>{const m=Math.max(0,Math.ceil(x/60));return Math.floor(m/60)+":"+String(m%60).padStart(2,"0")};
function pill(){wxChip();if(actPill()||!truck||truck.kind==="car"||mode==="plan"){$("brkb").hidden=true;if(now_()&&truck&&mode!=="plan")return}const b=$("shift"),on=truck&&truck.kind!=="car"&&mode!=="plan";b.hidden=!on;if(!on)return;const D=dr||{d:0},l=MAX-D.d;b.style.setProperty("--p",Math.max(0,Math.min(100,l/MAX*100))+"%");b.className=l<=900?"no":l<2700?"mid":"";const tx=l<=0?t("brknow"):t("brk",{t:I.dur(l)});b.innerHTML=`<b>${hhmm(Math.max(0,l))}</b>`;b.setAttribute("aria-label",tx);const z=$("brkb"),hot=l<=900;if(z.hidden===hot)z.hidden=!hot;if(hot&&z.textContent!==tx)z.textContent=tx}
$("shift").onclick=()=>now_()?tab("act"):shiftUI();$("brkb").onclick=()=>shiftUI();
function shiftUI(){const D=dr||{d:0},l=MAX-D.d,m=monday(Date.now()),W=wkSum(m,m+7*864e5),nx=wk.end?wk.end+5184e5:0,row=(a,b)=>`<div class="shr"><span>${esc(a)}</span><b>${b}</b></div>`;
  mcard(`<div class="hd"><h3>${esc(l<=0?t("brknow"):t("brk",{t:I.dur(l)}))}</h3><button class="x" data-x="1" aria-label="×">×</button></div>${row(t("drv",{t:""}).trim(),I.dur(D.d))}${row(More.x("today"),I.dur(wk.dd||0)+" / 9")}${row(More.x("week"),I.dur(W)+" / 56")}${row(More.x("two"),I.dur(W+wkSum(monday(m-864e5),m))+" / 90")}${nx?`<p>${esc(More.x("rest",{t:wkT(nx)}))}</p>`:""}<p style="font-size:14px;color:var(--mut)">${esc(t("tacho"))}</p>${pkList()}`,25000);$("mc").onclick=e=>{const pb=e.target.closest("[data-pk]");if(pb){const f=fuels.find(f=>f.id===pb.dataset.pk);$("mc").hidden=true;if(f)choose({n:f.n||t("park"),p:f.p,stopover:true});return}if(e.target.closest("button"))$("mc").hidden=true}}
function actPill(){const a=now_(),b=$("shift");if(!a||mode==="plan"||!truck)return false;const s=(Date.now()-a.a)/1000,need=a.k==="break"?(a.h?1800:2700):0,l=need-s;b.hidden=false;b.className="act";b.style.setProperty("--p",need?Math.min(100,s/need*100)+"%":"100%");b.innerHTML=Acts.svg(a.k)+`<span>${need?l>0?hhmm(l):"✓":hhmm(s)}</span>`;b.setAttribute("aria-label",Acts.x(a.k)+" "+I.dur(s));return true}

/* κοινός server: αναφορές όλων και οδηγοί γύρω μου */
let dev=S.get("dev","");if(!dev){dev=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(16).padStart(2,"0")).join("");S.set("dev",dev)}
if(ON&&A&&A.key)A.key(TW.url,TW.key);
const rpc=(f,o)=>http(TW.url+"/rest/v1/rpc/"+f,JSON.stringify({dev,...o}));
let syncing=false,full=0,moved=0,sig="",others={};
async function send(r){if(!ON||!r.pend||r.busy)return;r.busy=true;try{const j=await rpc("tw_report",{type:r.type,lat:r.p[1],lng:r.p[0],h:r.h??null,...(r.s?{s:r.s}:{}),...(r.d!=null?{dir:r.d}:{})});if(!reps.includes(r)){if(!j.same)rpc("tw_delete",{id:j.id}).catch(()=>{});return}warned[j.id]=1;r.id=j.id;r.pend=false;r.mine=!j.same}catch(e){if(e.code&&e.code<500)r.pend=false}r.busy=false;keep()}
const keep=()=>S.set("reps",reps.map(({busy,...x})=>x));
async function sync(){
  if(!ON||!me||syncing||document.hidden)return;syncing=true;if(me.v>1.5)moved=Date.now();
  const all=Date.now()-full>55000,share=!!(truck&&truck.share)&&!sim&&Date.now()-moved<180000,at=me.p,fx=truck&&truck.share?4:2;
  try{for(const r of reps.filter(r=>r.pend))await send(r);
    const j=await rpc("tw_sync",{lat:+at[1].toFixed(fx),lng:+at[0].toFixed(fx),dir:fx===4?Math.round(me.dir||0):0,kind:truck?truck.kind:"car",share,complete:all});
    if(all&&j.reports){full=Date.now();reps=[...reps.filter(r=>r.pend||!r.srv&&!r.mine&&!j.reports.some(x=>x.id===r.id)&&Date.now()-r.t<6e4),...j.reports.map(x=>({...x,srv:true}))];keep();const g=reps.map(r=>r.id+r.ok+r.gone).join();if(g!==sig){sig=g;drawPins();detour()}}
    drawOthers(share&&truck.share?j.drivers||[]:[]);if(share&&!truck.share)await rpc("tw_sync",{lat:+at[1].toFixed(2),lng:+at[0].toFixed(2),dir:0,kind:truck.kind,share:false,complete:false})}catch{}
  syncing=false;
}
// Νέο εμπόδιο πάνω στη διαδρομή που δεν χωράω: βρίσκει άλλον δρόμο, μία φορά για το καθένα
const seenB={};
function detour(){gateNew();if(mode!=="nav"||!route)return;const b=reps.find(r=>r.srv&&!seenB[r.id]&&(blocks(r)&&(q=>q.off<40&&q.along-along>300)(N.snap(route,r.p))||(m=>m&&m.at-along>300)(turnHit(r,route))));if(b){turnTry=0;seenB[b.id]=1;if(N.snap(route,b.p).along-along<=REACH){say(t("warn")+". "+t(b.type)+".");toast(t("warn")+": "+t(b.type)+". "+t("calc"))}else toast(t("calc"));calc(dest,true)}}
/* Αόρατος: ο ίδιος διακόπτης με το «να με βλέπουν οι άλλοι» των ρυθμίσεων, από την άλλη πλευρά. Μία κατάσταση, δύο πόρτες.
   Όταν γίνεται αόρατος, ο server τον σβήνει αμέσως· το λέει μόνο αφού έγινε, ή αφού πέρασε ο χρόνος που σβήνει μόνος του (75 δευτερόλεπτα) */
const GHOST='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V11a7 7 0 0 1 14 0v9l-2.300-2-2.400 2-2.300-2-2.300 2-2.400-2z"/><path d="M9.500 11v.1M14.500 11v.1" stroke-width="2.800"/></svg>',inv=()=>ON&&!!truck&&!truck.share;let invN=0;
function invUI(){const b=$("invb"),on=inv()&&S.get("invu",0)===1&&mode!=="plan";if(b.hidden===on)b.hidden=!on;if(on&&!b.innerHTML){b.innerHTML=GHOST;b.onclick=()=>invCard()}if(on)b.setAttribute("aria-label",Plus.x(0));for(const e of document.querySelectorAll(".invc"))e.setAttribute("aria-pressed",inv())}
const invTx=()=>inv()?`<p class="invt">${esc(Plus.x(1))}<small>${esc(Plus.x(2))}</small><small>${esc(Plus.x(3))}</small></p>`:`<p class="invt">${esc(Plus.x(4))}</p>`;
function invCard(){mcard(`<div class="hd"><h3>${esc(Plus.x(0))}</h3><button class="x" data-x="1" aria-label="×">×</button></div><button class="invc" data-v="1" aria-pressed="${inv()}">${GHOST}<b>${esc(Plus.x(0))}</b></button>${invTx()}`,30000);$("mc").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.v){invSet(!inv());invCard()}else $("mc").hidden=true}}
async function invSet(on){if(!truck||!ON)return;const k=++invN;truck={...truck,share:!on};S.set("truck",truck);S.set("invu",1);if($("o-share"))$("o-share").checked=!on;invUI();if(!on){moved=Date.now();toast(Plus.x(4));full=0;sync();return}
  drawOthers([]);if(!me){toast(Plus.x(1));return}toast(Plus.x(5));const t0=Date.now();while(k===invN&&Date.now()-t0<76000){try{await rpc("tw_sync",{lat:+me.p[1].toFixed(2),lng:+me.p[0].toFixed(2),dir:0,kind:truck.kind,share:false,complete:false});break}catch{await nap(3000)}}if(k===invN)toast(Plus.x(1))}
setInterval(()=>{if(!document.hidden)invUI()},1500);
const DC={truck:"#0b4ea2",rigid:"#187a3d",bus:"#7440a8",car:"#54616e"};
function drawOthers(l){if(!map)return;const now=Date.now(),on={};for(const o of l){on[o.i]=1;let x=others[o.i];if(!x){x=others[o.i]={m:mk("drv",`<svg viewBox="0 0 46 46"><path d="M23 2 30 12H16z" fill="${DC[o.k]||DC.car}"/><rect x="13" y="11" width="20" height="31" rx="5" fill="${DC[o.k]||DC.car}" stroke="#fff" stroke-width="3"/><path d="M17 19h12" stroke="#fff" stroke-width="3"/></svg>`,o.p,{rotationAlignment:"map"}),a:o.p,b:o.p,t:now}}else{const c=x.m.getLngLat();x.a=N.dist([c.lng,c.lat],o.p)>1500?o.p:[c.lng,c.lat];x.b=o.p;x.t=now}x.m.setRotation(o.d||0)}
  for(const k in others)if(!on[k]){others[k].m.remove();delete others[k]}}
if(ON){setInterval(sync,15000);setInterval(()=>{const n=Date.now();for(const k in others){const x=others[k],f=Math.min(1,(n-x.t)/15000);x.m.setLngLat([x.a[0]+f*(x.b[0]-x.a[0]),x.a[1]+f*(x.b[1]-x.a[1])])}},250)}

/* κάρτα πάνω στην οθόνη: βαθμοί, χώρα, ερωτήσεις */
/* Γνώμη του οδηγού ή λάθος στον χάρτη: πάει στη σελίδα του Γιώργου */
function noteAsk(k){const p=k==="map"&&me?me.p.slice():null;mcard(`<h3>${esc(t(k==="map"?"maperr":"fbk"))}</h3><p>${esc(t("fanon"))}</p><textarea id="nt" maxlength="1000" rows="4" placeholder="${esc(t(k==="map"?"mapp":"fbkp"))}" style="width:100%;box-sizing:border-box;font:inherit;font-size:18px;padding:12px;border-radius:12px;border:2px solid var(--line);background:var(--up);color:var(--ink);resize:none"></textarea><p id="nte" role="alert"></p><div class="row"><button data-x="1">${esc(t("cancel"))}</button><button class="y" data-ok="1">${esc(t("fsend"))}</button></div>`);$("mc").onclick=async e=>{const b=e.target.closest("button");if(!b)return;if(!b.dataset.ok){$("mc").hidden=true;return}const m=$("nt").value.trim();if(m.length<2){$("nt").focus();return}b.disabled=true;try{await rpc("tw_note",{msg:m,kind:k,lat:p?+p[1].toFixed(5):null,lng:p?+p[0].toFixed(5):null,ver:VER,lang:I.cur,veh:truck?truck.kind:null});$("mc").hidden=true;toast(t("fthx"))}catch{b.disabled=false;$("nte").textContent=t("rerr")}}}
// Στη σελίδα του ιδιοκτήτη: όλα τα μηνύματα, τα καινούργια πρώτα
let nts=null;async function notes_(o){if(!TW.own)return;try{nts=await rpc("tw_notes",{k:TW.own,...o})}catch{return}notesUI();notesTr()}
/* Κάθε μήνυμα οδηγού έρχεται στα ελληνικά. Κρατάω τη μετάφραση για να μη ζητηθεί δεύτερη φορά */
let ntr=S.get("ntr",{}),ntB=false;const isEl=x=>(x.match(/[α-ωά-ώ]/gi)||[]).length>=(x.match(/[a-zа-я]/gi)||[]).length;
async function notesTr(){if(ntB||!nts)return;ntB=true;try{for(const x of nts.list||[]){if(ntr[x.id]!==undefined||!x.m)continue;if(isEl(x.m)){ntr[x.id]="";continue}let out="",bad=false;const parts=x.m.match(/[\s\S]{1,440}(?=\s|$)|[\s\S]{1,440}/g)||[];const from=x.l&&x.l!=="el"?x.l:"autodetect";for(const q of parts){let o="";for(const f of[...new Set([from,"autodetect"])]){try{const j=await http("https://api.mymemory.translated.net/get?q="+encodeURIComponent(q.trim())+"&langpair="+encodeURIComponent(f+"|el"),"",12000);if(+j.responseStatus===200)o=(j.responseData&&j.responseData.translatedText)||""}catch{}if(o&&isEl(o))break}if(!o||!isEl(o)){bad=true;break}const d=document.createElement("textarea");d.innerHTML=o;out+=(out?" ":"")+d.value}if(!bad){ntr[x.id]=out;notesUI()}}const keep={};for(const x of nts.list||[])if(ntr[x.id]!==undefined)keep[x.id]=ntr[x.id];ntr=keep;S.set("ntr",ntr)}finally{ntB=false}}
function notesUI(){if(!nts)return;const n=+nts.new||0,b=$("own");let c=b.querySelector(".nb");if(n&&!c){c=document.createElement("i");c.className="nb";b.append(c)}if(c){c.textContent=n;c.hidden=!n}$("onl").classList.toggle("msg",!!n);$("w-g").innerHTML=(nts.list||[]).map(x=>`<li data-i="${+x.id}" class="${x.s?"":"nw"}"><p>${esc(ntr[x.id]||x.m)}</p>${ntr[x.id]?`<p class="or">${esc(x.m)}</p>`:""}<small>${x.k==="map"?"Λάθος στον χάρτη · ":""}${esc(new Date(x.t).toLocaleString("el-GR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))} · ${esc(I.L[x.l]?I.L[x.l][0]:"")} ${x.v?"· Odigon "+(+x.v):""}</small><div class="row">${x.p?`<button data-g="${+x.p[0]},${+x.p[1]}">Δες το στον χάρτη</button>`:""}<button data-d="${+x.id}">Σβήσε</button></div></li>`).join("")||"<li>Κανένα μήνυμα ακόμα</li>"}
let mcT=0;function mcard(h,ms){clearTimeout(mcT);if(!$("askr").hidden)askEnd();$("mc").innerHTML=h;$("mc").style.zIndex="";$("mc").hidden=false;if(ms)mcT=setTimeout(()=>$("mc").hidden=true,ms)}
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
  const sys=hv&&More.SYS[c];mcard(`<div class="hd"><h3>${esc(n)}</h3><button class="x" data-x="1" aria-label="×">×</button></div>${fxOn()?Extra.pics(c):""}${L&&!busyNav()?`<p style="color:var(--mut)">${esc(More.x("lim"))}${c==="GB"?" (mph)":""}</p><div class="l3">${["out","exp","mot"].map((k,i)=>`<div><b>${L[i]}</b>${esc(More.x(k))}</div>`).join("")}</div>`:""}${b?`<p>${esc(b)}.</p>`:""}${sys&&!busyNav()?`<p>${esc(More.x("sys",{v:sys}))}</p>`:""}`,busyNav()?12000:30000);$("mc").classList.toggle("bdc",busyNav());
  $("mc").onclick=e=>{if(e.target.closest("button"))$("mc").hidden=true};say(n+"."+(b&&b!==More.x("free")?" "+b+".":""));ting()}
/* ώρες οδήγησης και εβδομαδιαία ανάπαυση */
let wk=S.get("wk",{days:{},dd:0,end:0,owe:0}),wkS=0;
const dkeyOf=x=>{const d=new Date(x);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")},monday=x=>{const d=new Date(x);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return+d};
function wkRun(run,rs,n){if(rs>=86400){const h=rs/3600;wk.end=n-run*1000;if(h>=45)wk.owe=0;else wk.owe=Math.min(42,Math.round((wk.owe||0)+45-h))}if(rs>=32400)wk.dd=0;wk.dd=(wk.dd||0)+run;const k=dkeyOf(n);wk.days[k]=(wk.days[k]||0)+run;wk.km=wk.km||{};if(me&&!sim)wk.km[k]=(wk.km[k]||0)+run*me.v;{const Z=Object.keys(wk.km);if(Z.length>40)delete wk.km[Z.sort()[0]]}const K=Object.keys(wk.days);if(K.length>40)delete wk.days[K.sort()[0]];if(n-wkS>15000){wkS=n;S.set("wk",wk);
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
$("qr-s").onclick=()=>{if(A&&A.send)A.send("any","","Odigon – Truck GPS. "+GET)};
/* τα χαρτιά μου: μόνο ημερομηνίες, μόνο στο κινητό */
const DOCI='<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16c.4-1.600 1.500-2.400 3-2.400s2.600.8 3 2.400M14.500 10h4M14.500 14h4"/></svg>',CAMI='<svg viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.500"/></svg>',DK=["lic","c95","tach","adrc","idc"];
let docs=S.get("docs",{}),docK="";const docDays=k=>docs[k]?Math.round((new Date(docs[k]+"T12:00")-new Date().setHours(12,0,0,0))/864e5):null,docF=x=>new Date(x+"T12:00").toLocaleDateString(I.code,{day:"numeric",month:"numeric",year:"numeric"}),docMark=()=>{const m=Math.min(...DK.map(k=>docDays(k)??9999));$("o-doc").style.borderLeft=m<=60?"7px solid "+(m<=14?"#ff5a4d":"var(--yel)"):""};
function docUI(m){$("d-h").textContent=More.x("docs");$("d-p").textContent=More.x("docp");$("d-l").innerHTML=DK.map(k=>{const n=docDays(k);return`<div class="doc${n==null?"":n<=14?" w2":n<=60?" w1":""}"><b>${esc(More.x(k))}</b><div><input type="date" data-k="${k}" value="${docs[k]||""}" aria-label="${esc(More.x("until"))}"><button data-c="${k}" aria-label="${esc(More.x(k))}">${CAMI}</button></div><span>${esc(m&&m.k===k?m.x:n==null?More.x("until"):More.x(n<0?"dexpd":"dexp",{x:"",d:docF(docs[k])}).replace(/^:?\s*:?\s*/,""))}</span></div>`}).join("");$("s-doc").hidden=false;docMark()}
$("o-doc").onclick=()=>docUI();if(TW.url&&window.crypto&&crypto.subtle&&window.CompressionStream){Acc.init({rpc,S,esc,I,$,nav:()=>mode==="nav"});$("o-acc").onclick=()=>Acc.ui()}else $("o-acc").hidden=true;$("d-x").onclick=()=>{$("s-doc").hidden=true};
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
let updSeen=0,hidAt=0;
// Κάθε φορά που ανοίγει το πρόγραμμα και υπάρχει νεότερο, η ερώτηση βγαίνει αμέσως. Μία φορά σε κάθε άνοιγμα, και ποτέ ενώ οδηγεί
function updAsk(v,again){if(updSeen&&!again||!$("upd").hidden||mode!=="map"||cur!=="map"||me&&me.v>2||!$("first").hidden||!$("s-lang").hidden)return;updSeen=1;$("upd-q").textContent=Acts.x("upd",{v});$("upd-h").textContent=Acts.x("updh");$("upd-y").textContent=Acts.x("updy");$("upd-n").textContent=Acts.x("updn");$("upd").hidden=false;return true}
$("upd-n").onclick=()=>{$("upd").hidden=true};const updGo=()=>{if(!(A&&A.update)){$("upd").hidden=true;location.href=GET;return}$("upd-y").disabled=true;updAt(0);A.update(GET)};
window.updAt=p=>{$("upd-y").textContent=Acts.x("dl",{v:p});$("newv").textContent=Acts.x("dl",{v:p})};
window.updFail=no=>{$("upd-y").disabled=false;$("upd").hidden=true;hello();if(!no)location.href=GET};
$("upd-y").onclick=updGo;
function playAsk(u){if(TW.own||TW.play||window.WEB||!/^https:\/\/play\.google\.com\/store\/apps\/details\?id=[\w.]+$/.test(u||""))return false;playU=u;{const b=$("newv");b.classList.add("ply");b.innerHTML=`<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg><span>${esc(Extra.x(7))}</span><b>${esc(Extra.x(8))}</b>`;b.hidden=mode!=="map"}return true}
async function hello(){if(!ON||document.hidden)return;try{const j=await rpc("tw_hello",{ver:VER,lang:I.cur,kind:truck?truck.kind:null}),n=!TW.own&&!TW.play&&!window.WEB&&!CAR&&j.latest>VER;if(playAsk(j.play))return;$("newv").hidden=!n;// nudge: ο Γιώργος πάτησε «στείλε ενημέρωση» για αυτή την έκδοση. Βγαίνει μία φορά για κάθε πάτημα, μόλις σταματήσει
  if(n){const g=+j.nudge||0,w=g>S.get("nudge",0);if(updAsk(j.latest,w)&&g)S.set("nudge",g)}if(n)$("newv").textContent="⤓ "+t("newv")+" (Odigon "+j.latest+")"}catch{}if(TW.own)stats()}
if(ON){setTimeout(hello,2500);setInterval(hello,300000);// Με το «τρέχει μέχρι το Exit» η σελίδα ζει μέρες: «άνοιγμα» είναι και όταν ξαναβγαίνει μπροστά μετά από μισή ώρα και πάνω
  document.addEventListener("visibilitychange",()=>{if(document.hidden){hidAt=Date.now();return}if(hidAt&&Date.now()-hidAt>18e5)updSeen=0;if(Date.now()-(hello.t||0)>60000){hello.t=Date.now();hello()}});$("newv").onclick=()=>playU?location.href=playU:updGo()}
let st=null;
// Μεγάλοι αριθμοί στον πίνακα: τα γράμματα μένουν μεγάλα. 999, 1,2 χιλ., 15 χιλ., 1,2 εκ. Στο στρογγυλό κουμπί 999+
const big=n=>{n=+n||0;const f=(x,u)=>(x<10?String(Math.floor(x*10)/10).replace(".",","):Math.floor(x))+" "+u;return n<1000?String(n):n<1e6?f(n/1e3,"χιλ."):f(n/1e6,"εκ.")},cap=n=>+n>999?"999+":String(+n||0);
async function stats(){try{st=await rpc("tw_stats",{k:TW.own})}catch{return}$("own").hidden=false;$("own").innerHTML=`<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 5a3.200 3.200 0 0 1 0 6.200M18 14c2.200.8 3.500 3 3.500 6"/></svg><b>${cap(st.total)}</b><i></i><span class="on">●</span><b class="on">${cap(st.now)}</b>`;$("onl").hidden=false;$("onl").innerHTML=`<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500M16 5a3.200 3.200 0 0 1 0 6.200M18 14c2.200.8 3.500 3 3.500 6"/></svg><b>${cap(st.now)}</b>`;$("onl").setAttribute("aria-label",st.now+" online");notesUI();$("own").setAttribute("aria-label",st.total+" το έχουν, "+st.now+" online");if(cur==="own")ownUI()}
function ownUI(){if(!st)return;$("w-n").innerHTML=[["total","το έχουν βάλει"],["now","ανοιχτό τώρα"],["today","σήμερα"],["fresh","καινούριοι σήμερα"],["downloads","λήψεις από τον σύνδεσμο"],["reports","αναφορές στον χάρτη"]].map(([k,n])=>`<div><b>${big(st[k])}</b><span>${n}</span></div>`).join("");
  const KG={truck:"Νταλίκα",rigid:"Φορτηγό",bus:"Λεωφορείο",car:"Βαν ή αυτοκίνητο"};$("w-on").innerHTML=(st.on||[]).map(o=>`<li><i></i>${KG[o.k]||"Χωρίς όχημα ακόμα"} · ${esc(I.L[o.l]?I.L[o.l][0]:o.l||"?")}${o.v?` · <em class="${o.v>=(st.live||VER)?"ok":"old"}">Odigon ${+o.v}${o.v>=(st.live||VER)?" ✓":" παλιό"}</em>`:""}<b>${big(o.n)}</b></li>`).join("")||"<li>Κανείς αυτή τη στιγμή</li>";
  $("w-t").textContent=Object.entries(st.langs||{}).map(([l,n])=>(I.L[l]?I.L[l][0]:l)+" "+n).join(" · ");$("w-v").innerHTML=(st.vers||[]).filter(x=>x.v).map(x=>`<li><em class="${x.v>=(st.live||VER)?"ok":"old"}">Odigon ${+x.v}${x.v>=(st.live||VER)?" ✓":""}</em>${x.v>=36&&x.v<(st.live||VER)?`<button data-nu="${+x.v}">Στείλε ενημέρωση</button>`:""}<b>${big(x.n)}</b></li>`).join("");const up=!(st.live>=VER);$("w-p").hidden=!up||!(A&&A.publish);$("w-p").textContent="Ανέβασε το Odigon "+VER+" για όλους";$("w-l").textContent=GET;if(!up&&!$("w-m").dataset.k)$("w-m").textContent="✓ Ο σύνδεσμος δίνει το Odigon "+st.live+"."}
if(TW.own){setInterval(()=>{if(!document.hidden)stats()},45000);$("w-v").onclick=async e=>{const b=e.target.closest("[data-nu]");if(!b||b.disabled)return;b.disabled=true;try{const j=await rpc("tw_nudge",{k:TW.own,ver:+b.dataset.nu});b.textContent="✓ Στάλθηκε"+(j&&j.n?" σε "+big(j.n):"")}catch{b.disabled=false;b.textContent="Δεν στάλθηκε, ξαναπάτα"}}}
// Το πράσινο κουμπί «πόσοι είναι μέσα» πάει πάντα δίπλα στην ταχύτητα, όρθιο και πλαγιαστό κινητό
function onlPos(){const o=$("onl"),v=$("speed");if(o.hidden||!v)return;const r=v.getBoundingClientRect(),m=o.offsetParent&&o.offsetParent.getBoundingClientRect();if(!r.width||!m)return;const w=o.offsetWidth,h=o.offsetHeight;o.style.setProperty("--ox",Math.round(r.left-m.left-w-10)+"px");o.style.setProperty("--oy",Math.round(r.top-m.top+(r.height-h)/2)+"px");o.classList.add("at")}
// Φωτεινότητα για το βράδυ: 100, 50, 20. Σβήνει και ανάβει απαλά
let dimV=100;const dimUI=()=>{const b=$("dimb");b.innerHTML=`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/></svg><b>${dimV}</b>`;b.classList.toggle("on",dimV<100);b.setAttribute("aria-label",dimV+"%")};
$("dimb").hidden=CAR;dimUI();$("dimb").onclick=()=>{dimV=dimV===100?50:dimV===50?20:100;dimUI();const v=$("dimv");if(A&&A.bright&&!window.WEB)A.bright(dimV);else v.style.opacity=dimV===100?0:dimV===50?.4:.68};
if(TW.own){setInterval(onlPos,700);addEventListener("resize",()=>setTimeout(onlPos,60))}
if(TW.own){setTimeout(notes_,4000);setInterval(()=>{if(!document.hidden&&cur!=="own")notes_()},120000);$("w-g").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.d){if(b.dataset.y)notes_({del:+b.dataset.d});else{b.dataset.y=1;b.textContent="Σίγουρα;"}}else if(b.dataset.g){tab("map");follow=false;map.jumpTo({center:b.dataset.g.split(",").map(Number),zoom:16})}};$("onl").onclick=()=>$("own").onclick();$("own").onclick=()=>{tab("own");ownUI();stats();notes_({seen:true})};$("w-p").onclick=()=>{$("w-p").disabled=true;$("w-m").textContent="Ανεβαίνει…";if(A&&A.publish)A.publish(TW.url+"/functions/v1/put")};
  window.published=c=>{$("w-p").disabled=false;$("w-m").textContent=c===200?"✓ Ανέβηκε. Ο σύνδεσμος δουλεύει.":"Δεν ανέβηκε ("+c+"). Δοκίμασε ξανά.";stats()};
  $("w-c").onclick=()=>{if(A&&A.send)A.send("any","","Odigon – Truck GPS. "+GET)}}

/* γλώσσα */
/* Συρτάρι: σέρνεις από αριστερά και βγαίνει όρθια μπάρα. Πυξίδα, κέντρο, ήχος, online, και 3 κουμπιά που διαλέγει ο οδηγός */
const PEN='<svg viewBox="0 0 24 24"><path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/></svg>';
const icoOf=q=>{const e=document.querySelector(q+" svg");return e?e.outerHTML:""};
const DOCK={repb:[()=>icoOf("#repb"),()=>t("report")],fav:[()=>STAR,()=>Acts.x("mine"),()=>favUI()],stops:[()=>icoOf("#tabs [data-tab=park]"),()=>t("stops"),()=>tab("park")]};
for(const k of Q.CAT)DOCK["c-"+k]=[()=>svg(k),()=>t(k),()=>{tab("park");let n=0;const f=()=>{const b=$("k-g").querySelector(`[data-k="${k}"]`);if(near&&b)b.click();else if(n++<20&&cur==="park")setTimeout(f,500)};f()}];
Object.assign(DOCK,{ask:[()=>icoOf("#mic"),()=>t("askv"),()=>$("mic").click()],act:[()=>icoOf("#tabs [data-tab=act]"),()=>Acts.x("tab"),()=>tab("act")],inv:[()=>GHOST,()=>Plus.x(0),()=>invCard()],send:[()=>icoOf("#tabs [data-tab=send]"),()=>More.x("share"),()=>document.querySelector("#tabs [data-tab=send]").click()],docs:[()=>DOCI,()=>More.x("docs"),()=>$("o-doc").click()],qr:[()=>icoOf("#h-qr"),()=>"QR",()=>$("h-qr").click()]});
let dks=(S.get("dock",null)||["repb","fav","stops"]).filter(k=>DOCK[k]).slice(0,3),dkT=0;
const dkOpen=on=>{const e=$("side");$("addst").hidden=!(mode==="nav"&&route);clearTimeout(dkT);e.classList.remove("drag");e.style.transform="";e.classList.toggle("open",on);$("pull").classList.toggle("open",on);$("pull").setAttribute("aria-expanded",on);if(on)dkT=setTimeout(()=>dkOpen(false),9000)};
function dkUI(){const e=$("side");e.querySelectorAll(".dkx").forEach(b=>b.remove());d3UI();for(const k of["addst","shift","compass","d3","me","mute","own"])e.appendChild($(k));$("addst").setAttribute("aria-label","+ "+More.x("stp1"));$("addst").innerHTML="+<small>"+esc(More.x("stp1"))+"</small>";$("addst").hidden=!(mode==="nav"&&route);$("repb").hidden=!dks.includes("repb");
  for(const k of dks){let b=k==="repb"?$(k):null;if(!b){b=document.createElement("button");b.className="dkx";b.dataset.d=k;b.setAttribute("aria-label",DOCK[k][1]());b.innerHTML=DOCK[k][0]()}e.appendChild(b)}
  let p=$("dk-e");if(!p){p=document.createElement("button");p.id="dk-e";p.innerHTML=PEN}p.setAttribute("aria-label",More.x("dkt"));e.appendChild(p);$("pull").setAttribute("aria-label",More.x("dkt"))}
function dkEdit(){const dr=()=>{const g=$("mc").querySelector(".dkg"),y=g?g.scrollTop:0;mcard(`<div class="hd"><h3>${esc(More.x("dkt"))}</h3><button class="x" data-x="1" aria-label="×">×</button></div><p style="margin:2px 0">${esc(More.x("dkh"))}.</p><div class="dkg">${Object.keys(DOCK).map(k=>{const i=dks.indexOf(k);return`<button data-k="${k}" aria-pressed="${i>=0}">${DOCK[k][0]()}<span>${esc(DOCK[k][1]())}</span>${i>=0?`<em>${i+1}</em>`:""}</button>`}).join("")}</div>`,60000);$("mc").querySelector(".dkg").scrollTop=y};dr();
  $("mc").onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.x){$("mc").hidden=true;return}const k=b.dataset.k;if(!k)return;if(dks.includes(k))dks=dks.filter(x=>x!==k);else if(dks.length>2)return toast(More.x("dkf"));else dks=[...dks,k];S.set("dock",dks);dkUI();dr()}}
let dkMv=0;
let dkAt=0;addEventListener("pointerdown",()=>{dkAt=fpAt=0},true);$("side").addEventListener("click",e=>{if(Date.now()-dkAt<450||Math.abs(dkMv)>=6){dkMv=0;e.stopPropagation();e.preventDefault();return}const b=e.target.closest("button");if(!b)return;dkOpen(false);if(b.id==="addst"){tab("find");addS=true}else if(b.id==="dk-e")dkEdit();else if(b.dataset.d)DOCK[b.dataset.d][2]()},true);
{let x0=null,w=0,was=false;const dn=e=>{x0=e.clientX;dkMv=0;was=$("side").classList.contains("open");w=$("side").offsetWidth;if(e.currentTarget.id==="pull")try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}},
  go=e=>{if(x0===null)return;const d=e.clientX-x0;if(Math.abs(d)>Math.abs(dkMv))dkMv=d;if(Math.abs(d)<6&&!$("side").classList.contains("drag"))return;$("side").classList.add("drag");$("side").style.transform=`translateX(${Math.max(-w,Math.min(0,(was?0:-w)+d))}px)`},
  up=e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(e.currentTarget.id==="pull"){if($("pull").classList.contains("mv"))return;dkMv=99;dkAt=Date.now();setTimeout(()=>dkMv=0,80);dkOpen(was?d>-18:d>-20);return}if(!$("side").classList.contains("drag"))return;dkOpen(was?d>-18:d>20)};
  for(const q of["pull","side"]){const z=$(q);z.addEventListener("pointerdown",dn);z.addEventListener("pointermove",go);z.addEventListener("pointerup",up);z.addEventListener("pointercancel",()=>{if(x0!==null){x0=null;if(q==="pull")dkAt=Date.now();dkOpen(q==="pull"&&!z.classList.contains("mv")?true:was)}})}
  $("pull").onclick=()=>{if(Math.abs(dkMv)<6&&!$("pull").classList.contains("mv"))dkOpen(true);dkMv=0}}
/* Κράτα πατημένο το χερούλι και σύρ' το πάνω ή κάτω: μένει εκεί που το άφησες */
const edges=()=>{const f=q=>{const r=$(q).getBoundingClientRect();return[r.top/innerHeight,r.bottom/innerHeight]},l=f("pull"),r=f("fpull");if(A.edges)A.edges(l[0],l[1],r[0],r[1]);else A.edge(l[0],l[1])};
const hdY=S.get("hdy",{});
function hdSet(){for(const[h,k,P]of[["pull","l",["side"]],["fpull","r",["fpl","fuelb"]]]){const v=hdY[k],e=$(h),st=(el,b)=>el.style.setProperty("bottom",b+"px","important");if(v==null){e.style.removeProperty("bottom");e.style.removeProperty("top");for(const p of P){$(p).style.removeProperty("bottom");$(p).style.removeProperty("top")}continue}
  const H=innerHeight,H0=e.offsetParent?e.offsetParent.clientHeight:H,b=Math.max(4,Math.min(H0-150,v*H0));st(e,b);e.style.setProperty("top","auto","important");for(const p of P){const q=$(p),ph=q.offsetHeight||200;st(q,Math.max(4,Math.min(b,H0-ph-70)));q.style.setProperty("top","auto","important");if(p==="side")q.style.setProperty("translate","none")}}
  if(A&&(A.edge||A.edges))edges()}
for(const[h,k]of[["pull","l"],["fpull","r"]]){const e=$(h);let x0=0,y0=null,b0=0,on=false,md=false,hT=0;
  e.addEventListener("pointerdown",v=>{x0=v.clientX;y0=v.clientY;on=md=false;clearTimeout(hT);hT=setTimeout(()=>{if(y0===null||h==="pull"&&$("side").classList.contains("drag")||h==="fpull"&&fpOn)return;on=true;e.classList.add("mv");if(navigator.vibrate)try{navigator.vibrate(25)}catch{}},500);const r=e.getBoundingClientRect(),o=e.offsetParent.getBoundingClientRect();b0=o.bottom-r.bottom;try{e.setPointerCapture(v.pointerId)}catch{}},true);
  e.addEventListener("pointermove",v=>{if(y0===null)return;const dy=v.clientY-y0;if(on&&!md&&Math.abs(dy)>26)md=true;if(on&&md){v.stopImmediatePropagation();hdY[k]=(b0-dy)/e.offsetParent.clientHeight;hdSet()}},true);
  const up=v=>{clearTimeout(hT);if(y0===null)return;y0=null;if(on&&!md){on=false;e.classList.remove("mv")}if(on){v.stopImmediatePropagation();on=md=false;if(hdY[k]!=null){hdY[k]=Math.max(0,Math.min(.8,hdY[k]));S.set("hdy",hdY)}dkMv=99;e.dispatchEvent(new PointerEvent("pointercancel"));e.classList.remove("mv");setTimeout(()=>dkMv=0,60)}};e.addEventListener("pointerup",up,true);e.addEventListener("pointercancel",v=>{if(v.isTrusted)up(v)},true)}
addEventListener("resize",()=>setTimeout(hdSet,200));setTimeout(hdSet,600);
$("map").addEventListener("pointerdown",()=>{if(Date.now()-dkAt>450&&$("side").classList.contains("open"))dkOpen(false)},true);
// Αν κουνήσεις τον χάρτη, βγαίνει μόνο του το κουμπί για να γυρίσει σε εσένα
$("repm").innerHTML=icoOf("#g-r");$("repm").setAttribute("aria-label",t("report"));$("repm").onclick=()=>tab("rep");$("ctr").onclick=()=>{$("me").onclick();$("ctr").hidden=true};setInterval(()=>{const h=follow||!me||mode==="plan";if($("ctr").hidden!==h)$("ctr").hidden=h},400);
if(A&&(A.edge||A.edges))setTimeout(edges,1500);
if(S.get("lang",null)&&S.get("dkn",0)<3){S.set("dkn",S.get("dkn",0)+1);setTimeout(()=>{if(mode==="map"&&cur==="map"){dkOpen(true);clearTimeout(dkT);dkT=setTimeout(()=>dkOpen(false),3000)}},1800)}
function words(){$("favb").setAttribute("aria-label",Acts.x("mine"));$("tab-a").textContent=Acts.x("tab");$("tab-sn").textContent=More.x("share");$("o-sg").textContent=$("p-sg").textContent=More.x("signs")+".";$("o-acc").innerHTML=`<b>${esc(Acc.title())}</b>`;$("o-doc").innerHTML=DOCI+`<b>${esc(More.x("docs"))}</b>`;docMark();$("a-w").textContent=More.x("siteb");$("h-qr").querySelector("b").textContent=More.x("qr");$("o-fl").textContent=Talk.x("fuelon");$("o-pl").textContent=Talk.x("parkon");$("o-ll").textContent=Talk.x("lit");$("o-say").textContent=t("fbk");$("o-say").hidden=!ON;$("ask-y").textContent=Talk.x("yes");$("ask-n").textContent=Talk.x("no");$("k-tk").textContent=Talk.x("title");document.documentElement.lang=I.cur;document.querySelectorAll("[data-t]").forEach(e=>e.textContent=t(e.dataset.t));document.querySelectorAll("[data-a]").forEach(e=>e.setAttribute("aria-label",t(e.dataset.a)));$("q").placeholder=t("ph");$("q").setAttribute("aria-label",t("ask"));$("o-v").textContent="Odigon "+VER+(TW.own?" · Γιώργος":"");$("o-p").textContent=t("priv",{s:"OpenFreeMap, Photon, PDOK (Kadaster, CC BY 4.0), Geopunt (Digitaal Vlaanderen), Géoplateforme (IGN/BAN), swisstopo, GeoNames, MyMemory, Valhalla (FOSSGIS), Overpass (private.coffee, dresel.systems), Open-Meteo, E-Control, NDW (NL), Verkeerscentrum Vlaanderen, Bison Futé (FR), CITA (LU), DGT (ES), Autobahn GmbH (DE), Fintraffic / digitraffic.fi CC BY 4.0, Panoramax, data.economie.gouv.fr, Freie und Hansestadt Hamburg (dl-de/by-2-0), postcodes.io (OS, Royal Mail, National Statistics data © Crown copyright)"+(ON?", Supabase":"")})+" © OpenStreetMap, © OpenMapTiles.";grid();MU();rose();dkUI();$("compass").setAttribute("aria-label",t("nesw"));$("compass").classList.toggle("lock",!head);$("r-o").textContent=t(ON?"all":"only");$("o-sb").hidden=!ON;pill();if(A&&A.lang)A.lang(I.code)}
function langs(){$("l-g").innerHTML=Object.entries(I.L).map(([k,l])=>`<button data-l="${k}" lang="${k}" aria-pressed="${k===S.get("lang","")}">${l[0]}</button>`).join("");$("l-x").hidden=!truck;$("s-lang").hidden=false}
$("l-g").onclick=e=>{const b=e.target.closest("button");if(!b)return;I.set(b.dataset.l);S.set("lang",b.dataset.l);words();$("s-lang").hidden=true;setup();if(mode==="nav")calc(dest,true);else if(mode==="plan")calc(dest)};
$("l-x").onclick=()=>$("s-lang").hidden=true;$("o-l").onclick=langs;

/* στοιχεία νταλίκας */
const L={height:[1.4,4.8],weight:[1,60],length:[3,26],width:[1.5,3.5]};
const VEH={truck:'<svg viewBox="0 0 120 50"><path d="M4 6h74v31H4zM82 12h17l12 13v12H82z"/><circle cx="16" cy="40" r="6"/><circle cx="31" cy="40" r="6"/><circle cx="66" cy="40" r="6"/><circle cx="98" cy="40" r="6"/></svg>',rigid:'<svg viewBox="0 0 120 50"><path d="M18 8h52v29H18zM74 14h15l11 12v11H74z"/><circle cx="33" cy="40" r="6"/><circle cx="86" cy="40" r="6"/></svg>',bus:'<svg viewBox="0 0 120 50"><path fill-rule="evenodd" d="M12 8h92q6 0 6 8v21H8V12q0-4 4-4zm4 7v10h14V15zm19 0v10h14V15zm19 0v10h14V15zm19 0v10h14V15zm19 0v10h13V17q0-2-3-2z"/><circle cx="30" cy="40" r="6"/><circle cx="88" cy="40" r="6"/></svg>',car:'<svg viewBox="0 0 120 50"><path fill-rule="evenodd" d="M20 12h50q8 0 14 8l6 6 10 2v10H20zm42 5v9h20q-6-9-12-9z"/><circle cx="37" cy="40" r="6"/><circle cx="85" cy="40" r="6"/></svg>'};
let kd="truck";const kinds=()=>{setTimeout(()=>{if($("o-pv"))posUI()});$("o-k").innerHTML=Object.entries(KIND).map(([k,x])=>`<button type="button" data-k="${k}" aria-pressed="${k===kd}">${VEH[k]}<b>${t(k)}</b></button>`).join("");$("o-ab").hidden=!/truck|rigid/.test(kd);codes()};let cd="E";const codes=()=>{$("o-cb").hidden=$("o-ab").hidden||!$("o-adr").checked;$("o-c").innerHTML=["B","C","D","E"].map(c=>`<button type="button" data-c="${c}" aria-pressed="${c===cd}">${c}</button>`).join("")};$("o-adr").onchange=()=>codes();$("o-c").onclick=e=>{const b=e.target.closest("button");if(b){cd=b.dataset.c;codes()}};$("o-k").onclick=e=>{const b=e.target.closest("button");if(!b)return;kd=b.dataset.k;for(const k in L)$("o-"+k).value=String(KIND[kd][k]).replace(".",",");kinds()};
const ftUI=()=>{const h=num($("o-height").value);$("o-ft").textContent=h>1&&h<6?"= "+UK.feet(h):""};$("o-height").addEventListener("input",ftUI);
let kx=0,ke=6;const exUI=()=>{const on=kd!=="car";$("o-ex").hidden=!on;$("o-xl").textContent=More.x("axles");$("o-el").textContent=More.x("euro");$("o-ax").innerHTML=[2,3,4,5,6].map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===(kx||More.ax({kind:kd,weight:num($("o-weight").value)||40}))}">${n}</button>`).join("");$("o-eu").innerHTML=[3,4,5,6].map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===ke}">Euro ${n}</button>`).join("")};
$("o-ax").onclick=e=>{const b=e.target.closest("button");if(b){kx=+b.dataset.n;exUI()}};$("o-eu").onclick=e=>{const b=e.target.closest("button");if(b){ke=+b.dataset.n;exUI()}};$("o-weight").addEventListener("input",()=>exUI());
// Τι φαίνεται στη θέση μου: το όχημά μου ή βελάκι. Δύο τικ, ισχύει το ένα
const PV={el:"Τι να φαίνεται στη θέση σου|Το όχημά σου|Βελάκι",en:"What marks your position|Your vehicle|Arrow",nl:"Wat toont je positie|Je voertuig|Pijl",de:"Was deine Position zeigt|Dein Fahrzeug|Pfeil",fr:"Ce qui marque ta position|Ton véhicule|Flèche",es:"Qué marca tu posición|Tu vehículo|Flecha",it:"Cosa indica la tua posizione|Il tuo veicolo|Freccia",pl:"Co pokazuje twoją pozycję|Twój pojazd|Strzałka",ro:"Ce arată poziția ta|Vehiculul tău|Săgeată",lt:"Kas rodo tavo vietą|Tavo transportas|Rodyklė",bg:"Какво показва мястото ти|Твоето превозно средство|Стрелка",tr:"Konumunu ne göstersin|Aracın|Ok",uk:"Що показує твоє місце|Твій транспорт|Стрілка"};
function posUI(){let e=$("o-pv");if(!e){e=document.createElement("div");e.id="o-pv";$("o-lit").closest(".chk").after(e);e.onchange=x=>{const c=x.target.id==="o-pc";$("o-pc").checked=c?x.target.checked:!x.target.checked;$("o-pa").checked=!$("o-pc").checked}}
  const w=(PV[I.cur]||PV.en).split("|"),kv=truck;let ic="";try{truck={...(truck||DEF),kind:kd,length:num($("o-length").value)||16.5};ic=carSvg(true)}finally{truck=kv}
  const on=$("o-pc")?$("o-pc").checked:CARV;e.innerHTML=`<b>${w[0]}</b><label class="chk"><input type="checkbox" id="o-pc"${on?" checked":""}><i>${ic}</i><span>${w[1]}</span></label><label class="chk"><input type="checkbox" id="o-pa"${on?"":" checked"}><i>${ARW}</i><span>${w[2]}</span></label>`}
function setup(){keepUI();{let b=$("o-mym");if(!b){b=document.createElement("button");b.type="button";b.id="o-mym";b.style.cssText="width:100%;margin-top:14px";$("o-doc").after(b);b.onclick=myMap}b.innerHTML=`<b>${esc(Feast.x(9))}</b>`;b.hidden=!truck}if(ON){let e=$("o-inv");if(!e){e=document.createElement("div");e.id="o-inv";$("o-sb").after(e);e.onclick=v=>{if(v.target.closest(".invc")){invSet(!inv());setTimeout(()=>e.innerHTML=invH(),0)}};$("o-share").addEventListener("change",()=>{invSet(!$("o-share").checked);e.innerHTML=invH()})}const invH=()=>`<button type="button" class="invc" aria-pressed="${inv()}">${GHOST}<b>${esc(Plus.x(0))}</b></button>${invTx()}`;e.innerHTML=truck?invH():""}const v=truck||DEF;kd=v.kind;cd=v.code||"E";$("o-adr").checked=!!v.adr;kinds();for(const k in L)$("o-"+k).value=String(v[k]).replace(".",",");$("o-adr").checked=v.adr;$("o-toll").checked=!!v.toll;$("o-share").checked=!!v.share;$("o-fuel").checked=wayOn("fuel");$("o-pk").checked=wayOn("park");$("o-lit").checked=S.get("lit",true);{let e=$("o-bwl");if(!e){e=document.createElement("label");e.id="o-bwl";e.className="chk";$("o-hid").closest(".chk").after(e)}e.innerHTML=`<input type="checkbox" id="o-bw"${S.get("askbw",false)?" checked":""}><span>${esc(Extra.x(0))}</span>`}if($("o-pv"))$("o-pv").remove();posUI();$("o-hid").checked=!HID;$("o-hl").textContent=OX("hid");ftUI();kx=v.ax||0;ke=v.eu||6;exUI();$("o-x").hidden=!truck;$("o-go").textContent=t(truck?"save":"go");$("o-t").textContent=t("drive");$("o-m").textContent="";$("first").hidden=false}
$("o-x").onclick=()=>$("first").hidden=true;
$("o-go").onclick=()=>{const n={kind:kd,code:cd,adr:!/bus|car/.test(kd)&&$("o-adr").checked,toll:$("o-toll").checked,share:$("o-share").checked,...(kd==="car"?{}:{eu:ke,...(kx?{ax:kx}:{})})};S.set("fuel",$("o-fuel").checked);S.set("parkon",$("o-pk").checked);S.set("lit",$("o-lit").checked);if($("o-bw"))S.set("askbw",$("o-bw").checked);CARV=$("o-pc").checked;S.set("carv",CARV);if($("o-hid").checked===HID){HID=!HID;S.set("nopol",HID);phT=0;for(const r of reps)delete r.pk;camC=null;sig="";setTimeout(()=>{drawPins();camPins()},50);toast(OX(HID?"on":"off"))}awake();for(const k in L){n[k]=num($("o-"+k).value);if(!(n[k]>=L[k][0]&&n[k]<=L[k][1])){$("o-m").textContent=t("check",{x:t(k)+" "+I.num(L[k][0])+"–"+I.num(L[k][1])});$("o-m").scrollIntoView({block:"center"});return}}
  const was=truck;truck=n;S.set("truck",n);setTimeout(sync,200);for(const k in pc)delete pc[k];drawBans();onBans();cells();$("first").hidden=true;pill();if(A&&A.askGps)A.askGps();if(was&&dest){if(mode==="plan")calc(dest);else if(mode==="nav")calc(dest,true)}};
$("truck").onclick=setup;$("o-say").onclick=()=>{$("first").hidden=true;noteAsk("say")};
I.set(S.get("lang","")||(navigator.language||"en").slice(0,2));words();tab("map");ui();if(!S.get("lang",""))langs();else if(!truck)setup();else if(A&&A.askGps)A.askGps();
/* SOS: δύο πατήματα ανοίγουν το τηλέφωνο με το 112 έτοιμο. Δίπλα η θέση μου, και τα κοντινά νοσοκομεία και αστυνομικά τμήματα, και χωρίς ίντερνετ */
let sosT=0,sosA=0,sosD=S.get("sosd",null),sosB=0,sosE=0,sosAd=null,sosP=null;
const compass8=d=>["↑","↗","→","↘","↓","↙","←","↖"][Math.round(((d%360)+360)%360/45)%8];
function sosMe(){if(!me)return t("gps");const a=sosAd&&N.dist(sosAd.p,me.p)<1500?sosAd.n+"\n":"";return a+co(me.p)}
function sosOff(){sosA=0;clearTimeout(sosT);$("sosc").hidden=true;for(const q of["sos","g-s"])$(q).classList.remove("arm")}
function sosTap(){const n=Date.now();if(sosA&&n-sosA<6000){sosOff();sosOpen();if(A&&A.dial)A.dial("112");else location.href="tel:112";return}
  sosA=n;for(const q of["sos","g-s"])$(q).classList.add("arm");$("sosc").hidden=false;$("sosc-a").textContent=More.x("sosarm");$("sosc-m").textContent=More.x("sosmore");sosWhere();$("sosc-p").textContent=sosMe();if(navigator.vibrate)try{navigator.vibrate(60)}catch{}clearTimeout(sosT);sosT=setTimeout(sosOff,6000);sosLoad(1)}
async function sosWhere(){if(!me||sosAd&&N.dist(sosAd.p,me.p)<150)return;const p=me.p;try{const z=await geoAt([+p[0].toFixed(5),+p[1].toFixed(5)]);if(z){sosAd={p,n:[z.n,z.s].filter(Boolean).join(", ")};$("sosc-p").textContent=sosMe();if(cur==="sos")sosUI()}}catch{}}
const sosEl=l=>{const o=[];for(const e of l){const c=e.center||e,g=e.tags||{};if(c.lat==null||!/^(hospital|police)$/.test(g.amenity||""))continue;const p=[c.lon,c.lat],h=g.amenity==="hospital"?1:0;if(o.some(x=>x.h===h&&N.dist(x.p,p)<150))continue;o.push({h,p,n:g.name||"",e:g.emergency||"",tel:g.phone||g["contact:phone"]||""})}return o};
async function sosLoad(now){if(!me||sosB||sosD&&N.dist(sosD.p,me.p)<(now?6000:15000)||!now&&Date.now()<sosE)return;sosB=1;const p=me.p;try{let L=[];for(const r of[30000,90000]){const j=await over(Q.sos(p,r),30000,now?0:2);if(j.remark&&!j.elements.length)throw Error("busy");L=sosEl(j.elements||[]);if(L.some(x=>x.h)&&L.some(x=>!x.h))break}
    sosD={p,l:L.sort((a,b)=>N.dist(p,a.p)-N.dist(p,b.p)).slice(0,60)};S.set("sosd",sosD)}catch{sosE=Date.now()+120000}sosB=0;if(cur==="sos")sosUI()}
// Χωρίς ίντερνετ: από τις χώρες που έχουν κατέβει
async function sosPack(){if(!me)return;const o=[];for(const p of await Off.all("packs"))if(p.poi&&window.BORDERS[p.id])o.push(...(await Off.get("pois",p.id)||[]).filter(e=>Math.abs(e.lat-me.p[1])<.7));const L=sosEl(o).filter(x=>N.dist(me.p,x.p)<60000);if(L.length)sosP={p:me.p,l:L};if(cur==="sos")sosUI()}
function sosOpen(){sosOff();tab("sos");sosWhere();sosUI();sosLoad(1);if(!sosD||me&&N.dist(sosD.p,me.p)>25000||navigator.onLine===false)sosPack()}
let sosL=[];function sosUI(){$("ss-w").textContent=More.x("soswh");$("ss-p").textContent=sosMe();$("ss-e").textContent=t("sendpt");const src=[...(sosD&&me&&N.dist(sosD.p,me.p)<60000?sosD.l:[]),...(sosP?sosP.l:[])],L=[];for(const x of src)if(!L.some(y=>y.h===x.h&&N.dist(y.p,x.p)<150))L.push(x);
  sosL=[];const box=h=>{let l=L.filter(x=>x.h===h).map(x=>({...x,d:N.dist(me.p,x.p)})).sort((a,b)=>(a.d+(a.e==="yes"?0:a.e==="no"?25000:4000))-(b.d+(b.e==="yes"?0:b.e==="no"?25000:4000))).slice(0,5);if(!h)l.sort((a,b)=>a.d-b.d);return`<h2>${h?"🏥 ":"🚓 "}${esc(More.x(h?"soshosp":"sospol"))}</h2>`+(l.length?"<ul>"+l.map(x=>{const i=sosL.push(x)-1,tel=x.tel.split(/[;,]/)[0].replace(/[^+0-9]/g,"");return`<li><button data-i="${i}"><b>${esc(x.n||More.x(h?"soshosp":"sospol"))}</b><span>${I.km(x.d)} ${compass8(N.bearing(me.p,x.p))}${x.e==="yes"?" · 24h ✚":""}</span></button>${tel.length>4?`<a href="tel:${tel}" aria-label="${esc(x.n)}">📞</a>`:""}</li>`}).join("")+"</ul>":`<p>${sosB?"…":esc(More.x("sosno"))}</p>`)};
  $("ss-l").innerHTML=me?box(1)+box(0):""}
$("sos").onclick=$("g-s").onclick=e=>{e.stopPropagation();sosTap()};$("sosc-m").onclick=sosOpen;$("ss-c").onclick=()=>{if(A&&A.dial)A.dial("112");else location.href="tel:112"};
$("ss-l").onclick=e=>{const a=e.target.closest("a");if(a){if(A&&A.dial){e.preventDefault();A.dial(a.getAttribute("href").slice(4))}return}const b=e.target.closest("button");if(!b)return;const x=sosL[+b.dataset.i];if(!x)return;addS=false;choose({n:x.n||More.x(x.h?"soshosp":"sospol"),s:"",p:x.p})};
$("ss-e").onclick=()=>{if(me&&A&&A.send)A.send("any","","SOS "+sosMe().replace("\n",", ")+" https://maps.google.com/?q="+me.p[1].toFixed(6)+","+me.p[0].toFixed(6))};
setInterval(()=>{if(!document.hidden&&me&&truck&&!ovQ.length)sosLoad()},20000);
window.__t={tab,polOk,camOk,live,setup,get acts(){return acts},ask2,saveLand,sosEl,get sosD(){return sosD},set sosD(x){sosD=x},get sosL(){return sosL},get camDE(){return camDE},get camR(){return camR},get avS(){return avS},get stL(){return stL},set RDW(x){RDW=x},get ovq(){return[ovN,ovB,ovQ.length]},get rd(){return rdG&&Object.keys(rdG.n).length},get stops(){return stops_()},dayText,get wk(){return wk},get nl(){return nlR},get steep(){return steep},get pkF(){return pkF},get alts(){return alts},get map(){return map},get s(){return{mode,along,route,me,reps,cur,ready,bans,onB,via,dest,near,dr,lims,lights,tl,others,follow,trips,fuels,askR,bearing:map&&map.getBearing()}},sync,set dr(x){dr=x;pill()}};
/* Μένει ανοιχτό ώσπου ο οδηγός να πατήσει Έξοδος. Η διαδρομή κρατιέται, ώστε να γυρίσει χωρίς να ξαναγράψει διεύθυνση */
const KP=!CAR&&!!(A&&A.keeps&&A.keeps());let exiting=false,stillT=Date.now(),helloT=0;if(KP&&A.keepText)try{A.keepText(Keeps.x(14),Keeps.x(15))}catch{}
// Στο κινητό γράφεται αμέσως στον δίσκο: η μνήμη της σελίδας γράφει με καθυστέρηση, και χάνεται αν το Android σβήσει την εφαρμογή
const nvPut=v=>{S.set("nv",v);if(A&&A.memSet)A.memSet("nv",v?JSON.stringify(v):"")},nvGet=()=>{if(A&&A.memGet)try{const x=A.memGet("nv");return x?JSON.parse(x):null}catch{return null}return S.get("nv",null)};
function nvSet(){if(CAR||!dest||sim)return;nvPut({t:Date.now(),dest:{...dest},via:via||null,more:more.slice()});if(A&&A.navOn)A.navOn(true);
  if(KP&&me&&me.v<1&&A.battOk&&!A.battOk()&&!S.get("bask",0)){S.set("bask",1);setTimeout(()=>{if(me&&me.v<1&&$("ask2").hidden)ask2(Keeps.x(17)+".",Keeps.x(18),Keeps.x(13),()=>A.batt(),null,30000)},4000)}}
function nvEnd(){if(CAR||exiting||sim)return;nvPut(null);if(A&&A.navOn)A.navOn(false)}
async function nvBack(){if(CAR||mode!=="map")return;const s=nvGet(),k=Keeps.resume(s,Date.now());if(!k||!s.dest){if(s)nvPut(null);return}
  const go=async()=>{for(let i=0;i<60&&!(me&&ready&&truck);i++)await nap(500);if(!me||!truck||mode!=="map")return;tab("map");stSet([s.via,...(s.more||[])].filter(Boolean));shut=[];dest={...s.dest};shut.d=dest.n+dest.p;route=null;mode="plan";ui();plN=0;plA=dest;await calc(dest);if(route&&mode==="plan"&&plA===dest){plA=0;start()}};
  if(k==="go")return go();for(let i=0;i<40&&!(ready&&truck);i++)await nap(500);if(!s.exit&&me&&me.v>2)return go();if(mode==="map")ask2(Keeps.x(11,{n:s.dest.n}),Keeps.x(12),Keeps.x(13),go,()=>nvPut(null),60000)}
if(!CAR){setTimeout(()=>nvBack().catch(()=>{}),1200);setInterval(()=>{if(mode==="nav"&&!sim&&dest&&!HM)nvPut({t:Date.now(),dest:{...dest},via:via||null,more:more.slice()})},30000)}
/* «Ο χάρτης μου»: όλες οι επιλογές για την εμφάνιση σε ένα μέρος. Τις προειδοποιήσεις, τα κόκκινα σήματα και την πηγή του χάρτη δεν τα αγγίζει τίποτα από εδώ */
const sDel=k=>{try{localStorage.removeItem("tw:"+k)}catch{}};
function qSet(q){QL=q;S.set("ql2",q);lite();if(!ready)return;map.setPixelRatio(mapPx());if(q>1)for(const l of map.getStyle().layers)if(Look.LITE.test(l.id))map.removeLayer(l.id);cam.n3=null;near3d()}
// Αλλάζει μόνο τα χρώματα, χωρίς να ξαναφορτώσει ο χάρτης
function lkSet(k){Look.use(k);k==="auto"?sDel("look"):S.set("look",k);night=dark();document.body.classList.toggle("night",night);if(ready){Look.recolor(map,night);view3()}}
// Μικρό δείγμα με τα αληθινά χρώματα της όψης
function lkPic(k){const n=Looks.dark(k)??(k==="auto"?false:night&&k!=="season"),D=Looks.pick(k,!!n,Look.base(!!n)),c=D.c;return`<svg viewBox="0 0 96 60" aria-hidden="true"><rect width="96" height="60" fill="${c.land}"/><path d="M0 0h40l-8 26-32 6z" fill="${c.wood}" stroke="none"/><path d="M-4 52C24 44 40 60 100 40" fill="none" stroke="${c.water}" stroke-width="8"/><path d="M-2 22L98 8" stroke="${c.mwC}" stroke-width="7"/><path d="M-2 22L98 8" stroke="${c.mw}" stroke-width="4.500"/><path d="M52-2V62" stroke="${c.seC}" stroke-width="12"/><path d="M52-2V62" stroke="${c.se}" stroke-width="9"/><path d="M52 62V34H98" fill="none" stroke="${D.r[0]}" stroke-width="8" stroke-linejoin="round"/><path d="M52 62V34H98" fill="none" stroke="${D.r[1]}" stroke-width="5" stroke-linejoin="round"/></svg>`}
function myMap(){const top_=$("mc").hidden||!$("mc").querySelector(".mym")?0:$("mc").scrollTop;const w=(PV[I.cur]||PV.en).split("|"),B=(k,on,h,c="")=>`<button data-m="${k}" class="${c}"${on==null?"":` aria-pressed="${on}"`}>${h}</button>`,tick=on=>on?"✓ ":"";
  mcard(`<div class="mym"><div class="hd"><h3>${esc(Feast.x(9))}</h3><button class="x" data-m="x" aria-label="×">×</button></div><h4>${esc(w[0])}</h4><div class="two">${B("car",CARV,carSvg(true)+esc(w[1]))}${B("arw",!CARV,ARW+esc(w[2]))}</div><div class="two" style="margin-top:8px">${B("3d",D3,"3D")}${B("2d",!D3,"2D")}</div><h4>${esc(Looks.x(0))}</h4><div class="lks">${Looks.ORDER.map((k,i)=>B("look-"+k,Look.cur===k,lkPic(k)+`<span>${esc(Looks.x(i+1))}</span>`)).join("")}</div>${B("fx",fxOn(),tick(fxOn())+esc(Feast.x(10)),"wide")}${B("lite",QL>1,tick(QL>1)+esc(Feast.x(11)),"wide")}${CAR?"":B("dock",null,esc(Feast.x(14)),"wide")+B("three",null,"★ "+esc(Feast.x(15)),"wide")}${B("std",null,esc(Feast.x(12)),"wide")}<p style="font-size:14px;color:var(--mut)">${esc(Feast.x(13))}.</p></div>`);$("mc").scrollTop=top_;$("mc").style.zIndex=99;
  $("mc").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;const k=b.dataset.m,car=v=>{CARV=v;S.set("carv",v);cam.ck=null;if($("o-pc"))$("o-pc").checked=v,$("o-pa").checked=!v;if(me&&cur==="map")camera(me.p,me.dir)},fx=v=>{S.set("fx",v);wxChip();if(!v){if(wtL.length){wtL=[];wtDraw()}}else{wtA=null;wtB=0}drawRoute()},d3=v=>{if(D3!==v)$("d3").click()};
    if(k==="x"){$("mc").hidden=true;return}if(k==="dock"){$("mc").hidden=true;$("first").hidden=true;tab("map");dkEdit();return}if(k==="three"){$("mc").hidden=true;$("first").hidden=true;tab("rep");return}
    if(k==="car"||k==="arw")car(k==="car");else if(k==="3d"||k==="2d")d3(k==="3d");else if(k.startsWith("look-")){lkSet(k.slice(5));if(k!=="look-auto")toast(Looks.x(8)+".")}else if(k==="fx")fx(!fxOn());else if(k==="lite"){if(QL>1){S.set("ql2",Math.min(1,weak()));QL=Math.min(1,weak());lite();if(ready)map.setPixelRatio(mapPx());toast(Feast.x(16))}else qSet(2)}
    else if(k==="std"){lkSet("auto");car(true);d3(true);fx(true);sDel("ql2");QL=weak();lite();if(ready)map.setPixelRatio(mapPx());dks=["repb","fav","stops"].filter(k=>DOCK[k]);sDel("dock");dkUI();sDel("fav3");f3K="";toast(Feast.x(12))}myMap()}}
// Ακίνητος χωρίς διαδρομή: ζητάει τη θέση σπάνια, να μην τρώει μπαταρία όσο μένει ανοιχτό
setInterval(()=>{const n=Date.now();if(mode!=="map"||me&&me.v>1)stillT=n;if(KP&&A.pace)A.pace(Keeps.pace(mode,n-stillT))},5000);
window.gpsOff=o=>{if(o){toast(Keeps.x(16)+".");say(Keeps.x(16)+".")}};
/* Καλημέρα μία φορά τη μέρα, και αν σήμερα απαγορεύεται η κυκλοφορία στο όχημά του */
function helloRun(){if(CAR||document.hidden||!truck||mode==="nav"||Date.now()-helloT<5000)return;helloT=Date.now();const d=new Date(),k=Keeps.dayK(d);
  if(Keeps.greets({on:S.get("greet",true),muted,vm,mode,v:me&&me.v,last:S.get("hello","")},d)){S.set("hello",k);say(Keeps.hello(d))}
  // Γιορτή στη χώρα που είμαι: γραμμή στην οθόνη μία φορά τη μέρα, ευχή με φωνή μόνο στο «όλα»
  if(me&&!(me.v>2)&&S.get("feastday","")!==k&&S.get("greet",true)){const f=feastOf(Rules.country(me.p));if(f){S.set("feastday",k);const y=Feast.line(f)+".";toast(y);if(vm==="all")say(y)}else if(Rules.country(me.p))S.set("feastday",k)}
  if(me&&!(me.v>2)&&S.get("banday","")!==k&&hvy()){S.set("banday",k);const c=Rules.country(me.p);if(c){const n=Rules.local(Date.now(),c),w=Rules.windows(c,n,1,truck).find(w=>w[2]!=="night"&&w[0]<Math.floor(n/864e5+1)*864e5);if(w){const y=t("bant",{c:I.cname(c),w:when(w[0])+" – "+when(w[1])})+(w[2]?" ("+t({some:"some",roads:"roads",adr:"adrday"}[w[2]]||"some")+")":"")+".";toast(y);if(vm!=="rep")say(y)}}}}
if(!CAR){setTimeout(helloRun,5000);setTimeout(helloRun,20000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(helloRun,1500)});window.shownAgain=()=>{updSeen=0;hello();setTimeout(helloRun,1500)}}
/* Έξοδος: μόνο ο οδηγός κλείνει το Odigon. Μέσα σε διαδρομή ρωτάει μία φορά. Μετά δεν μένει τίποτα να τρέχει */
async function exitNow(){if(exiting)return;exiting=true;if(mode==="nav"&&dest)nvPut({t:Date.now(),exit:1,dest:{...dest},via:via||null,more:more.slice()});routing++;VQ.clear();if(A.hush)A.hush();if(A.navOn)A.navOn(false);
  if(ON&&me)await Promise.race([rpc("tw_sync",{lat:+me.p[1].toFixed(2),lng:+me.p[0].toFixed(2),share:false,complete:false}).catch(()=>{}),nap(1500)]);
  A.exit(S.get("greet",true)&&!muted&&(vm==="all"||vm==="basic")?Keeps.bye(new Date()):"")}
const exitAsk=()=>{if(mode==="nav"){tab("map");ask2(Keeps.x(1),Keeps.x(0),Keeps.x(2),exitNow,null,15000)}else exitNow()};
function keepUI(){let e=$("o-gr");if(!e){const l=document.createElement("label");l.className="chk";l.innerHTML='<input type="checkbox" id="o-gr"><span id="o-grl"></span>';$("o-lit").closest(".chk").after(l);e=$("o-gr");e.onchange=()=>S.set("greet",e.checked);
    if(KP){const b=document.createElement("button");b.type="button";b.id="o-bat";b.style.cssText="width:100%;margin-top:10px";b.onclick=()=>A.batt();$("o-l").after(b);const q=document.createElement("button");q.type="button";q.id="exit";q.style.cssText="width:100%;margin-top:18px;background:#b3261e;color:#fff;font-weight:800;font-size:22px;min-height:64px";q.onclick=exitAsk;$("o-p").after(q)}}
  e.checked=S.get("greet",true);$("o-grl").textContent=Keeps.x(20);if(KP){$("o-bat").textContent=Keeps.x(19);$("o-bat").hidden=!A.battOk||A.battOk();$("exit").textContent=Keeps.x(0);if(A.keepText)A.keepText(Keeps.x(14),Keeps.x(15))}}
/* Οθόνη του φορτηγού (Android Auto). Η σελίδα δείχνει μόνο τον χάρτη. Στροφές, άφιξη και λίστες τα δείχνει το Android Auto */
if(!CAR){window.carStop=()=>{if(mode==="nav")stop()}}
else{
  document.body.classList.add("car");setTimeout(()=>map&&map.resize(),400);addEventListener("resize",()=>map&&map.resize());let favL=[],findL=[],fN=0,imgK="",imgs={},want=null;
  const REP=["police","accident","jam","object","closed","narrow"],TX={gps:{el:"Το Odigon χρειάζεται τη θέση σου. Όταν είσαι σταματημένος, δώσε άδεια από το κινητό.",en:"Odigon needs your location. When parked, allow it on your phone."}};
  const png=m=>new Promise(ok=>{const i=new Image;i.onload=()=>{const c=document.createElement("canvas");c.width=c.height=128;c.getContext("2d").drawImage(i,0,0,128,128);ok(c.toDataURL("image/png"))};i.onerror=()=>ok("");i.src="data:image/svg+xml,"+encodeURIComponent(icon(m).replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" '))});
  const wait=(f,ms)=>new Promise((ok,bad)=>{const t0=Date.now(),k=setInterval(()=>{let v=0;try{v=f()}catch{}if(v){clearInterval(k);ok(v)}else if(Date.now()-t0>ms){clearInterval(k);bad(Error("late"))}},150)});
  window.carText=()=>({gps:TX.gps[I.cur]||TX.gps.en,none:t("none"),find:t("ph"),mine:Acts.x("mine"),rep:t("report")});
  let told=0;setInterval(async()=>{if(!A.carNav)return;const o={on:mode==="nav"&&!!route&&!!me,mi:I.mi};if(!told||told++%20===0){told=told||1;o.text=carText()}
    if(o.on){const m=N.next(route,along),d=Math.max(0,m.at-along),left=route.len-along,sec=route.time-N.timeAt(route,along),k=m.type+"_"+(m.roundabout_exit_count||0);Object.assign(o,{type:m.type,key:k,d,ds:Math.max(1,N.timeAt(route,m.at)-N.timeAt(route,along)),dt:I.km(d),left,lt:I.km(left),sec:Math.round(sec),eta:Date.now()+(sec+rests(sec))*1000,road:m.type>=4&&m.type<=6&&dest?dest.n+(arrK?" · "+(ARX[I.cur]||ARX.en)[arrive.s]:""):m.type===26&&ordX(m.roundabout_exit_count)?More.x("ra2",{o:ordX(m.roundabout_exit_count)}):lineOne(m)||" ",to:dest?dest.n:""});if(imgK!==k){o.img=imgs[k]||(imgs[k]=await png(m));imgK=k}}
    A.carNav(JSON.stringify(o))},1000);
  // Το ταξίδι που ξεκίνησε στο κινητό συνεχίζεται εδώ
  window.carGo=async()=>{let s;try{s=JSON.parse(A.trip()||"null")}catch{}if(!s||!s.trip)return;const id=want={};try{await wait(()=>me&&ready&&truck,120000)}catch{return}if(want!==id)return;
    if(mode==="nav"&&dest&&N.dist(dest.p,s.dest.p)<30&&String(via&&via.p)===String(s.via&&s.via.p))return;
    routing++;mode="map";truck=S.get("truck",truck);dest={...s.dest};use({...s,ban:[]});delete route.pack;route.tk={...truck};lims=[];limTo=-1;lights=[];lightTo=-1;start();rtBans(route).then(onBans).catch(()=>{})};
  window.carStop=me_=>{want=null;if(mode==="nav"||mode==="plan"){if(!me_&&A.car){const c=mode;mode="map";stop();return c}stop()}};
  window.carHush=()=>{if(mode==="nav")stop()};
  const carTo=async d=>{const id=want={};if(mode==="nav")stop();try{await wait(()=>me&&ready&&truck,60000);if(want!==id)return;choose(d);await wait(()=>route&&mode==="plan"&&!$("p-go").disabled,45000);if(want===id&&mode==="plan")start()}catch{if(want===id&&mode==="plan"){say(t("rerr"));stop()}}};
  window.carLists=()=>{favs=S.get("fav",[]);favL=[...favs,...S.get("rec",[]).filter(x=>!isFav(x))].slice(0,6);A.carList("fav",JSON.stringify(favL.map(x=>({n:x.n,s:[me?I.km(N.dist(me.p,x.p)):"",x.s].filter(Boolean).join(" · ")}))));A.carList("rep",JSON.stringify(REP.filter(k=>!POL.test(k)||polHere()).map(k=>({n:rn(k)}))))};
  window.carFind=async(q,now)=>{const n=++fN;await nap(now?0:500);if(n!==fN)return;let l=[];try{l=await nlPost(q).catch(()=>null)||await UK.post(q,http).catch(()=>null)||await Geo.find(q,{...geoO(),deep:!!now,photon:async()=>(await http("https://photon.komoot.io/api?limit=9&q="+encodeURIComponent(q)+(me?`&lat=${me.p[1].toFixed(3)}&lon=${me.p[0].toFixed(3)}&zoom=8`:""),"",9000)).features.map(place)})}catch{}if(n!==fN)return;findL=(l||[]).slice(0,6);A.carList("find",JSON.stringify(findL.map(x=>({n:x.n,s:[me?I.km(N.dist(me.p,x.p)):"",x.s].filter(Boolean).join(" · ")}))))};
  window.carPick=(k,i)=>{if(k===2){const y=REP.filter(k=>!POL.test(k)||polHere())[i];if(y&&me)report(y);return}const d=(k?findL:favL)[i];if(d)carTo({n:d.n,s:d.s||"",p:d.p})};
  window.carLink=()=>{const x=A.link(),o=x&&readLink(String(x));if(o)carTo(o)};
  window.carArea=(l,tp,rg,b)=>{const W=innerWidth;CARP[0]=Math.min(.5,l)*W;CARP[1]=Math.min(.4,rg)*W;const y=document.documentElement.style;y.setProperty("--cl",CARP[0]+"px");y.setProperty("--cr",CARP[1]+"px");y.setProperty("--cb",b*innerHeight+"px");if(me)camera(me.p,me.dir,1)};
  let panT=0;const free_=()=>{follow=false;clearTimeout(panT);panT=setTimeout(carMe,15000)};
  window.carPan=(x,y)=>{free_();map.panBy([x*innerWidth,y*innerHeight],{duration:0})};window.carZoom=f=>{free_();map.zoomTo(map.getZoom()+Math.log2(f),{duration:0})};window.carMe=()=>{clearTimeout(panT);follow=true;if(me)camera(me.p,me.dir,1)};
  window.carTest=()=>{if(route)$("p-d").click()};
  if(A.trip&&A.trip())carGo();else carLink();
}
}
