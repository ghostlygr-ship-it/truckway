// Κτίρια πιο ζωντανά. Ο χάρτης δίνει πολλά κτίρια κολλημένα σε ένα σχήμα. Εδώ τα χωρίζω, για να έχει το καθένα δικό του τοίχο, χρώμα και σκεπή.
// k: τυχαίος αλλά σταθερός αριθμός από τη θέση, q: 1 σπίτι, 2 αποθήκη ή βιομηχανικό, 0 τα άλλα. Αν κάτι δεν διαβάζεται, μένει ο χάρτης όπως ήταν.
(function(){
const dec=new TextDecoder(),enc=new TextEncoder();
function R(b){let i=0;const o={get i(){return i},set i(v){i=v},n:b.length,v(){let r=0,s=1,c;do{c=b[i++];r+=(c&127)*s;s*=128}while(c>127);return r},b(){const l=o.v(),a=b.subarray(i,i+l);i+=l;return a},skip(w){if(w===0)o.v();else if(w===1)i+=8;else if(w===2)o.b();else if(w===5)i+=4;else throw Error("pbf")}};return o}
class W{constructor(n){this.a=new Uint8Array(n||4096);this.n=0}need(k){if(this.n+k>this.a.length){const b=new Uint8Array(Math.max(this.a.length*2,this.n+k));b.set(this.a.subarray(0,this.n));this.a=b}}v(x){this.need(10);while(x>127){this.a[this.n++]=x%128|128;x=Math.floor(x/128)}this.a[this.n++]=x}raw(b){this.need(b.length);this.a.set(b,this.n);this.n+=b.length}f(t,b){this.v(t<<3|2);this.v(b.length);this.raw(b)}get out(){return this.a.subarray(0,this.n)}}
const zz=n=>n<0?-n*2-1:n*2;
function rings(g){const r=R(g),o=[];let x=0,y=0,c=null;while(r.i<r.n){const h=r.v(),op=h&7,n=h>>3;if(op===7){if(c&&c.length>5)o.push(c);c=null;continue}for(let i=0;i<n;i++){let a=r.v(),b=r.v();x+=a%2?-(a+1)/2:a/2;y+=b%2?-(b+1)/2:b/2;if(op===1)c=[x,y];else c.push(x,y)}}return o}
const area=p=>{let s=0;for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)s+=p[j]*p[i+1]-p[i]*p[j+1];return s/2};
function geom(rs){const w=new W(64);let x=0,y=0;for(const p of rs){w.v(9);w.v(zz(p[0]-x));w.v(zz(p[1]-y));x=p[0];y=p[1];w.v((p.length/2-1)<<3|2);for(let i=2;i<p.length;i+=2){w.v(zz(p[i]-x));w.v(zz(p[i+1]-y));x=p[i];y=p[i+1]}w.v(15)}return w.out}
function layer(name,ext){const K=new Map,V=new Map,w=new W(65536),vb=[];w.f(1,enc.encode(name));let n=0;const key=k=>{if(!K.has(k))K.set(k,K.size);return K.get(k)},num=v=>{const s="n"+v;if(!V.has(s)){V.set(s,V.size);const q=new W(8);q.v(40);q.v(v);vb.push(q.out)}return V.get(s)},raw=b=>{const s="r"+b.join();if(!V.has(s)){V.set(s,V.size);vb.push(b)}return V.get(s)};
  return{key,num,raw,add(id,tags,g){const t=new W(32);for(const x of tags)t.v(x);const f=new W(g.length+48);if(id!=null){f.v(8);f.v(id)}f.f(2,t.out);f.v(24);f.v(3);f.f(4,g);w.f(2,f.out);n++},end(){for(const k of K.keys())w.f(3,enc.encode(k));for(const b of vb)w.f(4,b);w.v(40);w.v(ext);w.v(120);w.v(2);return n?w.out:null}}}
// Σκεπή με κλίση: τρία σκαλοπάτια που στενεύουν προς την κορυφή, στον άξονα του σπιτιού
function roof(p,m){const n=p.length/2;let cx=0,cy=0,A=0;for(let i=0,j=n-1;i<n;j=i++){const f=p[2*j]*p[2*i+1]-p[2*i]*p[2*j+1];A+=f;cx+=(p[2*j]+p[2*i])*f;cy+=(p[2*j+1]+p[2*i+1])*f}if(!A)return null;cx/=3*A;cy/=3*A;let bl=0,ux=1,uy=0;for(let i=0,j=n-1;i<n;j=i++){const dx=p[2*i]-p[2*j],dy=p[2*i+1]-p[2*j+1],l=Math.hypot(dx,dy);if(l>bl){bl=l;ux=dx/l;uy=dy/l}}
  let L=0,S=0,l0=0,s0=0;for(let i=0;i<n;i++){const a=(p[2*i]-cx)*ux+(p[2*i+1]-cy)*uy,b=-(p[2*i]-cx)*uy+(p[2*i+1]-cy)*ux;L=Math.max(L,a);l0=Math.min(l0,a);S=Math.max(S,b);s0=Math.min(s0,b)}
  let l=(L-l0)/2,s=(S-s0)/2;const ma=(L+l0)/2,mb=(S+s0)/2;if(s>l){[l,s]=[s,l];[ux,uy]=[-uy,ux]}if(s*m<1.5||Math.abs(A)/2<4*l*s*.72)return null;const rx=s===(S-s0)/2,oa=rx?ma:mb,ob=rx?mb:-ma,h=Math.min(3.4,s*m*.62),out=[];
  for(let q=0;q<3;q++){const t=(q+.45)/3,fl=(l-t*s*.8)/l,fs=1-t,g=[];for(let i=0;i<n;i++){const dx=p[2*i]-cx,dy=p[2*i+1]-cy,a=(dx*ux+dy*uy-oa)*fl+oa,b=(-dx*uy+dy*ux-ob)*fs+ob;const X=Math.round(cx+a*ux-b*uy),Y=Math.round(cy+a*uy+b*ux),z=g.length;if(!z||g[z-2]!==X||g[z-1]!==Y)g.push(X,Y)}if(g.length<6||Math.abs(area(g))<6)break;out.push({g,b:h*q/3,h:h*(q+1)/3})}return out.length?out:null}
function split(buf,k){
  const[z,,ty]=k.split("/").map(Number);if(z!==14||!buf.byteLength)return buf;const src=new Uint8Array(buf),r=R(src),w=new W(src.length*1.6);let done=false;
  while(r.i<r.n){const s0=r.i,t=r.v();if((t>>3)!==3||(t&7)!==2){r.skip(t&7);w.raw(src.subarray(s0,r.i));continue}const L=r.b(),q=R(L);let name="",ext=4096;const F=[],K=[],V=[];
    while(q.i<q.n){const u=q.v(),f=u>>3;if(f===1)name=dec.decode(q.b());else if(f===2)F.push(q.b());else if(f===3)K.push(dec.decode(q.b()));else if(f===4)V.push(q.b());else if(f===5)ext=q.v();else q.skip(u&7);if(f===1&&name!=="building")break}
    if(name!=="building"||done){w.raw(src.subarray(s0,r.i));continue}done=true;
    const lat=Math.atan(Math.sinh(Math.PI*(1-2*(ty+.5)/2**z))),m=40075017*Math.cos(lat)/2**z/ext,B=layer("building",ext),O=layer("roof",ext);
    const val=b=>{const v=R(b);let x=0;while(v.i<v.n){const u=v.v(),f=u>>3;if(f===4||f===5)x=v.v();else if(f===6){const a=v.v();x=a%2?-(a+1)/2:a/2}else if(f===3){x=new DataView(b.buffer,b.byteOffset+v.i,8).getFloat64(0,true);v.i+=8}else if(f===2){x=new DataView(b.buffer,b.byteOffset+v.i,4).getFloat32(0,true);v.i+=4}else v.skip(u&7)}return x};
    for(const fb of F){const f=R(fb);let T=[],G=null,ty_=0;while(f.i<f.n){const u=f.v(),x=u>>3;if(x===2){const tr=R(f.b());while(tr.i<tr.n)T.push(tr.v())}else if(x===3)ty_=f.v();else if(x===4)G=f.b();else f.skip(u&7)}if(ty_!==3||!G)continue;
      let H=5,mn=0,hid=false;const keepT=[];for(let i=0;i<T.length;i+=2){const n=K[T[i]],v=V[T[i+1]];if(n==="render_height"){H=val(v);continue}if(n==="render_min_height")mn=val(v);if(n==="hide_3d")hid=true;keepT.push(B.key(n),B.raw(v))}
      const P=[];let sg=0;for(const g of rings(G)){const a=area(g);if(!a)continue;if(!sg)sg=Math.sign(a);if(Math.sign(a)===sg)P.push({a:Math.abs(a)*m*m,r:[g]});else if(P.length)P[P.length-1].r.push(g)}
      for(const p of P){const g=p.r[0],c=Math.abs((Math.round(g[0]/6)*73856093^Math.round(g[1]/6)*19349663)%997),kk=c%12,small=p.a>28&&p.a<330&&p.r.length===1&&g.length<=20&&H<=12&&mn===0,hall=p.a>900&&H<=12&&mn===0,ho=small||hall?1:0,h=hall&&H===5?8:small&&H===5?4+c%3:H;
        B.add(null,[...keepT,B.key("render_height"),B.num(h),B.key("k"),B.num(kk),B.key("q"),B.num(small?1:hall?2:0)],geom(p.r));
        if(small&&!hid&&c%9){const rf=roof(g,m);if(rf)for(const s of rf)O.add(null,[O.key("k"),O.num(kk),O.key("b"),O.num(Math.round((h+s.b)*10)),O.key("h"),O.num(Math.round((h+s.h)*10))],geom([s.g]))}}}
    const b=B.end(),o=O.end();if(b)w.f(3,b);if(o)w.f(3,o)}
  return w.out.slice().buffer}
window.Houses={split(b,k){try{return split(b,k)}catch(e){return b}},raw:split};
})();
