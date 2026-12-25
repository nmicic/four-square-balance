'use strict';
const fs = require('node:fs');
const out = process.argv[2] || '.';
const p = BigInt(process.argv[3] || 5);
if (![5n,8n].includes(p)) throw Error('exponent must be 5 or 8');
const max = p === 5n ? 2760000n : 60000n;
const knownOffsets = new Set([16272,17280,17424,18432,18576,19440,19584,20592,20736]);
const cutoff = p === 5n ? 3874n : 2545n;
const cols = 'height,first_eligible_root,offset,location,method\n';
let f = fs.openSync(out + '/p' + p + '-new-exact.csv','w');
let g = p===5n ? fs.openSync(out+'/p5-unlocated.csv','w') : undefined;
fs.writeSync(f,cols);
if(g!==undefined) fs.writeSync(g,'height,first_eligible_root,lower_bound_inclusive,upper_bound_inclusive\n');
let h0=0n,L=1n,pure=0,offsets=0,unknown=0,pureAll=0;
let next = '',missing='';
const pow = x => x ** p;
for(let d=1n;d<=max;d++){
 const n=pow(d);
 while(4n*pow(L)<n)L++;
 const h=d-L;
 if(h===h0) continue;
 if(h!==h0+1n) throw Error('unexpected gap in first-root bound');
 h0=h;
 const blocked = p===5n && (d%144n===0n || d%85359n===0n);
 if(!blocked)pureAll++;
 if(h<=cutoff) continue;
 if(!blocked) {next+=h+','+d+',0,'+n+','+(p===5n?'Braun-pure-target':'eighth-power-replay')+'\n';pure++;}
 else if(knownOffsets.has(Number(d))) {if(n+1n>4n*pow(L)) throw Error('wrong ideal cap');next+=h+','+d+',1,'+(n+1n)+',offset-replay\n';offsets++;}
 else {
  const x=d+1n,y=pow(x);
  if(x>max||x%144n===0n||x%85359n===0n||y>4n*pow(x-h)||y<=4n*pow(x-h-1n)) throw Error('bad upper witness');
  missing+=h+','+d+','+(n+1n)+','+y+'\n';unknown++;
 }
 if(next.length>65536){fs.writeSync(f,next);next='';}
 if(missing.length>65536){fs.writeSync(g,missing);missing='';}
}
fs.writeSync(f,next);fs.closeSync(f);if(g!==undefined){fs.writeSync(g,missing);fs.closeSync(g);}
const report={exponent:Number(p),lastHeight:Number(h0),pureAll,newExact:pure+offsets,newPure:pure,newOffsets:offsets,newUnlocated:unknown};
const expected=p===5n?[668311,663669,659830,659821,9,4607]:[9546,9546,7001,7001,0,0];
if(JSON.stringify(Object.values(report).slice(1))!==JSON.stringify(expected))throw Error(JSON.stringify(report));
console.log(JSON.stringify(report,null,2));
