// Σειρά φωνής. Το κείμενο φτιάχνεται τη στιγμή που ακούγεται, όχι όταν μπαίνει στη σειρά.
// Η στροφή (p:0) περνάει μπροστά και κόβει ό,τι άλλο λέγεται. Ό,τι πάλιωσε δεν λέγεται.
(function(){
// Πόσο κρατάει περίπου μια φράση, για κινητά που δεν λένε πότε τελείωσε η φωνή
const est=x=>700+String(x).length*72;
function make({speak,hush,now=Date.now,later=setTimeout,cancel=clearTimeout}){
  let q=[],cur=null,tm=0,n=0;
  const run=()=>{
    while(!cur&&q.length){
      q.sort((a,b)=>a.p-b.p||a.n-b.n);const e=q.shift();if(now()>e.dead)continue;
      const x=typeof e.x==="function"?e.x():e.x;if(!x)continue;
      const me=cur=e;const fin=()=>{if(cur!==me)return;cancel(tm);cur=null;run()};
      const real=speak(x,fin); // true: θα μας πει η ίδια η φωνή πότε τελείωσε
      if(cur===me)tm=later(fin,real?est(x)*2+4000:est(x));
    }};
  return{
    say(x,{p=1,ttl=20000,k=null}={}){
      if(k!=null)q=q.filter(e=>e.k!==k);
      q.push({x,p,k,n:n++,dead:now()+ttl});
      if(cur&&p===0&&cur.p>0){cancel(tm);cur=null;hush()}
      run()},
    // Κάτι άλλο μιλάει τώρα (απάντηση, μεταφραστής): περίμενε
    hold(ms){cancel(tm);const me=cur={p:0};q=q.filter(e=>e.p===0);tm=later(()=>{if(cur===me){cur=null;run()}},ms)},
    clear(){cancel(tm);cur=null;q=[]},
    est};
}
window.Voice={make,est};
})();
