'use strict';
function verify12(D=10000000) {
 const exp=12n, pow=x=>BigInt(x)**exp, M=13n**exp;
 const residues=new Float64Array(D-Math.floor(D/13));
 let pos=0; for(let r=1;r<=D;r++)if(r%13) residues[pos++]=Number(pow(r)%M);
 if(pos!==residues.length) throw Error("residue count");
 residues.sort();
 const keys=new Map();
 for(let i=1;i<pos;i++)if(residues[i]===residues[i-1])keys.set(residues[i],[]);
 for(let r=1;r<=D;r++)if(r%13){const hit=keys.get(Number(pow(r)%M));if(hit)hit.push(r);}
 const candidates=[],survivors=[];
 for(const a of keys.values())for(let j=1;j<a.length;j++){
  const d=a[j];if(d%2===0||d%5===0||d%7===0)continue;
  for(let i=0;i<j;i++){
   const x=a[i],diff=pow(d)-pow(x),cap=Math.floor((d-1)/13);
   if(diff%M)throw Error("bad residue match");
   const T=diff/M;
   let fail=null, tests=[];
   for(const q of [2,5]){
    const mod=BigInt(q)**exp, goal=T%mod;
    let passed;
    if(x%q) passed=goal===0n;
    else {
     passed=false;
     for(let y=1;y<=Math.min(cap,Number(mod));y++)if(y%q&&pow(y)%mod===goal){passed=true;break;}
    }
    tests.push({q,goal:String(goal),passed});
    if(!passed){fail=q;break;}
   }
   const row={x,d,cap,fail,tests};candidates.push(row);if(!fail)survivors.push(row);
  }
 }
 if(survivors.length) return {D,residueCount:pos,duplicateKeys:keys.size,candidates,survivors};
 let lo=1,hi=D;
 const cap=d=>{let a=0,b=d;while(a<b){const c=(a+b)>>>1;if(4n*pow(c)<pow(d))a=c+1;else b=c;}return a;};
 const h=D-cap(D);
 while(lo<hi){const d=(lo+hi)>>>1;if(d-cap(d)<h)lo=d+1;else hi=d;}
 return {D,residueCount:pos,duplicateKeys:keys.size,candidates,survivors,height:h,lastRoot:lo,lastCap:cap(lo),lastLocation:String(pow(lo))};
}
console.log(JSON.stringify(verify12(), null, 2));
