'use strict';
const abs=x=>x<0n?-x:x;
const det=([x,y],[u,v])=>x*v-y*u;
const dot=([x,y],[u,v])=>x*u+y*v;
const power=(a,p,m)=>a**p%m;
function check(ok){if(!ok)throw Error('assertion')}
function reduce(a,b){
  while(true){
    if(dot(a,a)>dot(b,b))[a,b]=[b,a];
    let A=dot(a,a),s=dot(a,b);
    if(2n*abs(s)<=A)return [a,b];
    let k=(s<0n?-1n:1n)*((2n*abs(s)+A)/(2n*A));
    b=b.map((x,i)=>x-k*a[i]);
  }
}
function lift(T,p,q){
  let r=[0n],m=1n;
  for(let i=0n;i<p;i++,m*=q)
    r=r.flatMap(x=>Array.from({length:Number(q)},(_,k)=>x+BigInt(k)*m)
      .filter(y=>y%q!==0n&&power(y,p,m*q)===T%(m*q)));
  return r;
}
function run(p,q,D,extra){
  // q is prime, q-1 divides p, q>4.
  const M=q**p;
  check((p%(q-1n))===0n && D<M/2n);
  for(const r of [q,...extra]){
    check(r>=2n);
    for(let j=2n;j*j<=r;j++)check(r%j!==0n);
    const m=r===2n?8n:r===3n?9n:r;
    for(let u=0n;u<m;u++)check(power(u,p,m)===(u%r===0n?0n:1n));
  }
  const ts=lift(1n,p,q);
  check(ts.length===Number(q-1n));
  let pairs=[],points=0n;
  for(const t of ts){
    if(t===1n||t===M-1n)continue; // d=x or d+x=M, impossible.
    const [a,b]=reduce([1n,t],[0n,M]);
    check(abs(det(a,b))===M);
    check((a[1]-t*a[0])%M===0n&&(b[1]-t*b[0])%M===0n);
    const I=D*(abs(b[0])+abs(b[1]))/M, J=D*(abs(a[0])+abs(a[1]))/M;
    points+=(2n*I+1n)*(2n*J+1n);
    for(let i=-I;i<=I;i++)for(let j=-J;j<=J;j++){
      const d=i*a[0]+j*b[0],x=i*a[1]+j*b[1];
      if(!(0n<x&&x<d&&d<=D&&d%q!==0n))continue;
      pairs.push({d,x});
    }
  }
  pairs.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.x<b.x?-1:a.x>b.x?1:0);
  const primitive=pairs.filter(({d})=>extra.every(r=>d%r!==0n));
  if(p===12n && D===10_000_000n){
    const expected=["2160377:1476617","4061231:1275120","5336351:1275120","5336351:4061231","6481131:4429851","6611471:2786111","6825601:85681","7275673:5133280","7886591:6847342"];
    check(JSON.stringify(primitive.map(({d,x})=>d+':'+x))===JSON.stringify(expected));
  }
  const survive=primitive.filter(({d,x})=>{
    const cap=(d-1n)/q, num=d**p-x**p;
    check(num%M===0n);
    const T=num/M;
    return extra.every(r=>x%r?T%r**p===0n:lift(T,p,r).some(y=>y<=cap));
  });
  const limit=survive.length?survive[0].d-1n:D;
  function hi(f,r){
    let l=0n;while(l<r){let m=(l+r)/2n;if(f(m))r=m;else l=m+1n;}return l;
  }
  const cap=hi(c=>4n*c**p>=limit**p,limit),h=limit-cap;
  const first=h+hi(c=>4n*c**p>=(c+h)**p,cap);
  check(4n*cap**p>=limit**p && (cap===0n || 4n*(cap-1n)**p<limit**p));
  check(4n*(first-h)**p>=first**p && (h===0n || 4n*(first-h-1n)**p<(first-1n)**p));
  return {p,q,D,points,pairs:pairs.length,primitive:primitive.length,survive:survive.length,firstRaw:pairs[0],firstSurvivor:survive[0],limit,height:h,lastRoot:first,lastCap:first-h};
}
const tests=[
 [12n,13n,10_000_000n,[2n,5n,7n],9,0,1_091_012n,9_999_993n],
 [12n,13n,787_839_540n,[2n,3n,5n,7n],27855,0,85_954_303n,787_839_534n],
 [12n,13n,787_839_541n,[2n,3n,5n,7n],27856,1,85_954_303n,787_839_534n],
 [16n,17n,4_968_639_359n,[2n],2,1,412_376_977n,4_968_639_353n],
 [18n,19n,10_000_000_000_000n,[2n,3n,7n],2087,0,741_252_877_127n,9_999_999_999_999n],
 [16n,17n,100_000_000_000n,[2n,5n],541,1,6_559_363_379n,79_032_324_372n],
 [18n,19n,30_000_000_000_000n,[2n,3n,7n],18717,1,1_589_962_731_897n,21_449_666_921_487n]
];
for(const [p,q,D,extra,primitive,survive,height,lastRoot] of (process.argv.includes('--baseline-only') ? tests.slice(0,1) : tests)){
  const v=run(p,q,D,extra);
  check(v.primitive===primitive&&v.survive===survive&&v.height===height&&v.lastRoot===lastRoot);
  console.log(JSON.stringify(v,(_,x)=>typeof x==='bigint'?x.toString():x));
}
