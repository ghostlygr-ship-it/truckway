// Υπολογισμοί πλοήγησης. Καθαρές συναρτήσεις, χωρίς οθόνη.
(function(){
const R=Math.PI/180;
const dist=(a,b)=>{const x=(b[0]-a[0])*R*Math.cos((a[1]+b[1])/2*R),y=(b[1]-a[1])*R;return Math.hypot(x,y)*6371008};
const bearing=(a,b)=>{const y=Math.sin((b[0]-a[0])*R)*Math.cos(b[1]*R),x=Math.cos(a[1]*R)*Math.sin(b[1]*R)-Math.sin(a[1]*R)*Math.cos(b[1]*R)*Math.cos((b[0]-a[0])*R);return(Math.atan2(y,x)/R+360)%360};
function decode(s){const o=[];let i=0,la=0,ln=0;while(i<s.length){for(let k=0;k<2;k++){let r=0,h=0,b;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<h;h+=5}while(b>=32);const d=r&1?~(r>>1):r>>1;k?ln+=d:la+=d}o.push([ln/1e6,la/1e6])}return o}
function build(trip){
  const pts=[],mans=[];
  for(const leg of trip.legs){const p=decode(leg.shape),off=pts.length;pts.push(...p);for(const m of leg.maneuvers)mans.push({...m,...(m.roundabout_exit_count?{vx:m.roundabout_exit_count,roundabout_exit_count:0}:{}),i:off+m.begin_shape_index,j:off+m.end_shape_index})}
  const cum=[0];for(let i=1;i<pts.length;i++)cum[i]=cum[i-1]+dist(pts[i-1],pts[i]);
  let t=0;for(const m of mans){m.at=cum[m.i];m.end=cum[m.j];m.t0=t;t+=m.time}
  return{pts,cum,mans,len:cum[cum.length-1],time:t};
}
// Κοντινότερο σημείο πάνω στη διαδρομή. from/to: περιοχή σε μέτρα, για να μην πηδάει σε άλλο κομμάτι.
function snap(r,p,from=-1,to=Infinity){
  let best={off:Infinity,along:0,i:0};const c=Math.cos(p[1]*R),K=6371008*R;
  for(let i=0;i<r.pts.length-1;i++){
    if(r.cum[i+1]<from||r.cum[i]>to)continue;
    const a=r.pts[i],b=r.pts[i+1],ax=(a[0]-p[0])*c*K,ay=(a[1]-p[1])*K,bx=(b[0]-p[0])*c*K,by=(b[1]-p[1])*K,dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy;
    const t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0,o=Math.hypot(ax+t*dx,ay+t*dy);
    if(o<best.off)best={off:o,along:r.cum[i]+t*(r.cum[i+1]-r.cum[i]),i,p:[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],dir:bearing(a,b)};
  }
  return best;
}
function at(r,m){let lo=0,hi=r.cum.length-1;m=Math.max(0,Math.min(r.len,m));while(hi-lo>1){const k=(lo+hi)>>1;r.cum[k]<=m?lo=k:hi=k}const L=r.cum[hi]-r.cum[lo]||1,t=(m-r.cum[lo])/L,a=r.pts[lo],b=r.pts[hi];return{p:[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],dir:bearing(a,b)}}
function timeAt(r,m){let c=r.mans[0];for(const x of r.mans)if(x.at<=m)c=x;const L=c.end-c.at;return c.t0+(L>0?Math.min(1,(m-c.at)/L)*c.time:0)}
function alongAt(r,sec){for(const m of r.mans)if(m.t0+m.time>=sec)return m.at+(m.time?(sec-m.t0)/m.time:0)*(m.end-m.at);return r.len}
const next=(r,m)=>r.mans.find((x,k)=>k>0&&x.at>m+5)||r.mans[r.mans.length-1];
const km=m=>m<950?Math.max(10,Math.round(m/(m<300?10:50))*(m<300?10:50))+" μ":m<9950?(m/1000).toFixed(1).replace(".",",")+" χλμ":Math.round(m/1000)+" χλμ";
const say=m=>{if(m<950)return Math.max(50,Math.round(m/50)*50)+" μέτρα";const k=Math.round(m/500)/2;return k===1?"1 χιλιόμετρο":String(k).replace(".",",")+" χιλιόμετρα"};
const dur=s=>{const m=Math.max(1,Math.round(s/60)),h=Math.floor(m/60);return h?h+" ώ "+String(m%60).padStart(2,"0")+" λ":m+" λ"};
function encode(P){let o="",a=0,b=0;const w=v=>{v=v<0?~(v<<1):v<<1;while(v>=32){o+=String.fromCharCode((32|(v&31))+63);v>>=5}o+=String.fromCharCode(v+63)};for(const p of P){const y=Math.round(p[1]*1e6),x=Math.round(p[0]*1e6);w(y-a);w(x-b);a=y;b=x}return o}
// Μέσα ή δίπλα σε κυκλικό κόμβο ή αναστροφή η πορεία αλλάζει απότομα, εκεί δεν σημαίνει ότι πάω ανάποδα
const near26=(r,a)=>r.mans.some(m=>(m.type===26||m.type===27||m.type===12||m.type===13||m.type===10||m.type===11||m.type===14||m.type===15)&&Math.abs(m.at-a)<45);
window.Nav={near26,encode,dist,bearing,decode,build,snap,at,timeAt,alongAt,next,km,say,dur};
})();
