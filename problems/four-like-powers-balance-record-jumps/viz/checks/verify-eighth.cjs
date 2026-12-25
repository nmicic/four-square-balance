'use strict';
const check = (D)=>{
 const P=Array.from({length:D+1},(_,x)=>BigInt(x)**8n), M=5n**8n, K=2**52, KB=BigInt(K), Q=Math.floor((D-1)/5), B=Q>>1;
 const lows=P.slice(0,Q+1).map(x=>Number(x%KB)), evenPairs=new Float64Array((B+1)*(B+2)/2);
 let ix=0; for(let a=0;a<=B;a++)for(let b=a;b<=B;b++){let l=lows[2*a]+lows[2*b];evenPairs[ix++]=l>=K?l-K:l;}
 if(ix!==evenPairs.length)throw ix;
 evenPairs.sort();
 const byM=new Map(), odd=Array.from({length:256},()=>[]);
 for(let a=1;a<=Q;a+=2)odd[Number(P[a]%256n)].push(a);
 const has=(v)=>{let l=0,r=evenPairs.length;while(l<r){let m=(l+r)>>>1;if(evenPairs[m]<v)l=m+1;else r=m;}return evenPairs[l]===v;};
 let attempts=0,lowHits=0;
 const two=(v,cap)=>{let a=0,b=cap-(cap%2);while(a<=b){let x=P[a]+P[b];if(x===v)return [a,b];if(x<v)a+=2;else b-=2;}return null;};
 const triple=(v,cap)=>{
  if(v<0n||v>3n*P[cap])return null;
  let rem=Number(v%32n), z=Number(v%KB);
  const check=(c)=>{let w=z-lows[c];attempts++;if(!has(w<0?w+K:w))return null;lowHits++;const ab=two(v-P[c],cap);return ab?[...ab,c]:null;};
  if(rem===0){for(let c=0;c<=cap;c+=2){if(P[c]>v)break;const ab=check(c);if(ab)return ab;}}
  else if(rem===1){for(let c of odd[Number(v%256n)]){if(c>cap||P[c]>v)break;const ab=check(c);if(ab)return ab;}}
  return null;
 };
 let controls=[];
 for(let [a,b,c,cap] of [[0,0,0,6],[0,2,4,6],[4,4,5,6],[2,4,4,6],[2,4,6,6]]){let t=P[a]+P[b]+P[c],x=triple(t,cap);if(!x||x.reduce((s,j)=>s+P[j],0n)!==t)throw [a,b,c];controls.push(x);}
 attempts=0;lowHits=0;
 let ks=0,rs=0,evenRem=0,oddRem=0,accepted=[];
 // Include even x in buckets. Only the target, not its unique non-multiple-of-five summand, must be odd.
 for(let d=1;d<=D;d++)if(d%5!==0){
  let key=Number(P[d]%M);if(!byM.has(key))byM.set(key,[]);
  let roots=byM.get(key);
  if(d%2===1){
   ks++;let cap=Math.floor((d-1)/5);
   for(let x of roots){rs++;let v=(P[d]-P[x])/M;if(v%32n===0n)evenRem++;else if(v%32n===1n)oddRem++;else throw 'mod32';let t=triple(v,cap);if(t){let tt=t.map(u=>u*5).concat(x);if(tt.reduce((s,j)=>s+P[j],0n)!==P[d])throw tt;accepted.push({d,roots:tt});}}
  } roots.push(d);
 }
 let L=1,num=0,last;
 for(let d=1;d<=D;d++){if(4n*P[L]<P[d])L++;if(!(4n*P[L-1]<P[d]&&P[d]<=4n*P[L]))throw d;
 if(d-L>num){num=d-L;last={d,h:num,n:String(P[d]),L};}}
 return {D,ks,rs,evenRem,oddRem,pairEntries:evenPairs.length,attempts,lowHits,accepted,controls,num,last,cutoff:String(BigInt(D+1)**8n)};
};
const r=check(60000);
if(r.accepted.length!==0||r.num!==9546||r.last.d!==59999||r.lowHits!==1)throw Error(JSON.stringify(r));
const a=7702n,b=9232n,c=4823n,x=378n,d=49421n;
const v=(d**8n-x**8n)/(5n**8n)-c**8n, diff=v-a**8n-b**8n;
if(diff!==5697570322519084n*2n**52n)throw Error('residue-only control changed');
console.log(JSON.stringify({...r,residueOnlyControl:{d:Number(d),x:Number(x),odd:Number(c),even:[Number(a),Number(b)],difference:String(diff)}},null,2));
