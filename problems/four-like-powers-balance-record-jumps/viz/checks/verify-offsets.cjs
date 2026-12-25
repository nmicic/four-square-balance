'use strict';
const check = (d,u,primes=[11,31,41])=>{
 const m=primes.reduce((a,b)=>a*b,1), K=2**50, Kb=BigInt(K), T=BigInt(d)**5n+BigInt(u), t=Number(T%BigInt(m)), z=Number(T%Kb);
 const B=Array.from({length:m},()=>[]), pw=[], lo=[];
 for(let a=0;a<d;a++){const v=BigInt(a)**5n;pw[a]=v;lo[a]=Number(v%Kb);B[Number(v%BigInt(m))].push(a);}
 const used=B.map((a,i)=>a.length?i:-1).filter(i=>i>=0);
 const jobs=Array.from({length:m},()=>[]), size=new Float64Array(m);
 for(let i=0;i<used.length;i++)for(let j=i;j<used.length;j++){let a=used[i],b=used[j],r=(a+b)%m; jobs[r].push([a,b]);size[r]+=a===b?B[a].length*(B[a].length+1)/2:B[a].length*B[b].length;}
 const walker=(r,f)=>{
  for(let [a,b] of jobs[r]){const aa=B[a],bb=B[b];
    for(let i=0;i<aa.length;i++)for(let j=a===b?i:0;j<bb.length;j++){let x=aa[i],y=bb[j],s=lo[x]+lo[y];if(s>=K)s-=K;f(s,x,y);}
  }
 };
 let checked=0,pairs=0,last=null,hits=0,maxSize=0;
 for(let r=0;r<m;r++){const s=(t-r+m)%m;if(r>s||!size[r]||!size[s])continue; checked++;
   let a=new Float64Array(size[r]),b=new Float64Array(size[s]),i=0,j=0;
   walker(r,v=>a[i++]=v);
   walker(s,v=>b[j++]=z>=v?z-v:z-v+K);
   if(i!==size[r]||j!==size[s])throw Error('count');
   pairs+=i+j;maxSize=Math.max(maxSize,i,j);
   a.sort();b.sort();i=0;j=0;
   const hit=new Set();
   while(i<a.length&&j<b.length){if(a[i]<b[j])i++;else if(a[i]>b[j])j++;else {hit.add(a[i]);i++;j++;}}
   if(hit.size){
     hits+=hit.size;
     const byVal=new Map();walker(r,(v,x,y)=>{if(hit.has(v)){if(!byVal.has(v))byVal.set(v,[]);byVal.get(v).push([x,y])}});
     walker(s,(v,x,y)=>{const q=z>=v?z-v:z-v+K;if(byVal.has(q))for(const [a,b] of byVal.get(q))if(pw[a]+pw[b]+pw[x]+pw[y]===T)last=[a,b,x,y].sort((a,b)=>a-b);});
   }
 }
 return {d,u,T:String(T),m,checked,pairs,hits,maxSize,solution:last};
};
const rows=[[3940,16272],[4184,17280],[4219,17424],[4463,18432],[4498,18576],[4707,19440],[4742,19584],[4986,20592],[5021,20736]];
const primes=[11,31,41,25];
const out=(kind,r)=>console.log(JSON.stringify({kind,...r}));
for(const [d,u] of [[2615,1],[16272,0]]){const r=check(d,u,primes);if(!r.solution)throw Error('positive control failed');out('positive-control',r);}
for(const [h,d] of rows){
 const D=BigInt(d),L=BigInt(d-h),n=D**5n;
 if(!(D%144n===0n&&(D-1n)**5n>4n*(L-1n)**5n&&4n*(L-1n)**5n<n+1n&&n+1n<=4n*L**5n))throw Error('bad cap '+d);
 const k=D/144n;if([27n,84n,110n,133n].reduce((s,a)=>s+(a*k)**5n,0n)!==n)throw Error('bad pure blocker '+d);
 const r=check(d,1,primes);if(r.solution)throw Error('smaller representation '+JSON.stringify(r));out('verified-offset',{height:h,...r});
}
