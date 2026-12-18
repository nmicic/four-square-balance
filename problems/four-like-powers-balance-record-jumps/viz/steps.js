"use strict";
const archive="https://github.com/nmicic/four-square-balance/tree/v1.0.0/problems/four-like-powers-balance-record-jumps";
const published="https://nmicic.github.io/four-square-balance/viz/";
const publishedFiles=archive.replace("/tree/","/blob/");
const sources={
  latest:archive.replace("/v1.0.0/","/main/"), finite:archive+"#finite-evidence",
  quartic:publishedFiles+"/checks/quartic.cpp", higher:publishedFiles+"/checks/higher.cpp",
  verifyFirst:publishedFiles+"/checks/height_98945.cpp",
  squareTable:"https://github.com/nmicic/four-square-balance/blob/v1.0.0/data/gap_table_1_20000.csv",
  note:archive, checks:archive+"/checks", cubes:archive+"/cubic-counterexample",
  first:archive+"/checks#height-98945", occurrence:archive+"#why-the-order-matters",
  infinite:archive+"#when-every-eligible-fourth-power-fails",
  squares:"https://github.com/nmicic/four-square-balance/blob/v1.0.0/data/record_decompositions_verified.txt",
  oeis:"https://oeis.org/A396760", minimum:"https://oeis.org/A122921",
  geometry:published+"index.html", shells:published+"fsq4d.html", collection:published+"power-balance/index.html",
  family:published+"power-balance/balance.html",trajectory:published+"power-balance/shape.html",
  code:"https://github.com/nmicic/four-square-balance/tree/main/viz/",
  familyCode:"https://github.com/nmicic/four-square-balance/tree/main/viz/power-balance",
  go:"https://math.stackexchange.com/questions/5145111/in-order-to-parameterize-more-numerical-solutions-are-requested-for-the-a4b/5145556#5145556",
  wr:"https://www.math.uni.wroc.pl/~jwr/eslp/414.txt",
  fifth:"https://doi.org/10.1090/S0002-9904-1966-11654-3",
  lps:"https://doi.org/10.1090/S0025-5718-1967-0222008-0",
  zenodo:"https://doi.org/10.5281/zenodo.25310434"
};
const ref=(id,label)=>`<a href="${sources[id]}" target="_blank" rel="noopener">${label}</a>`;
const eq=(...lines)=>`<div class="math">${lines.map(x=>`<div>${x}</div>`).join("")}</div>`;
const section=(heading,body)=>`<section><h3>${heading}</h3>${body}</section>`;
const powLabel=(x,k)=>fmt(x)+sup[k];
const product=(x,k)=>Array(k).fill(fmt(x)).join(" × ");
function expand(r,k) {
  return `<div class="math">${r.map(x=>`<div>${powLabel(x,k)} = ${product(x,k)} = <strong>${fmt(power(x,k))}</strong></div>`).join("")}</div>
    ${eq(rootSum(r,k),`= ${r.map(x=>fmt(power(x,k))).join(" + ")}`,`= <strong>${fmt(total(r,k))}</strong>`)}`;
}
function capWork(n,k,m) {
  return eq(...[m-1,m].map(x=>`4 × ${powLabel(x,k)} = 4 × ${fmt(power(x,k))} = ${fmt(4n*power(x,k))} ${x<m?"&lt;":"≥"} ${fmt(n)}`))+
    `<details><summary>Multiply out both powers</summary>${eq(...[m-1,m].map(x=>`${powLabel(x,k)} = ${product(x,k)} = ${fmt(power(x,k))}`))}</details>`;
}
function guide() {
  return `<p>Pick four whole numbers, called <b>roots</b>. Zero and repeats are allowed. We want their powers to add up to a target, using the smallest possible largest root.</p>
    ${section("1. Try to make 11 with four squares",`<p>Squaring means multiplying a number by itself. Here the exponent is 2. A fourth power would use four copies of the number.</p>
      ${eq("0² + 1² + 1² + 3² = 0 + 1 + 1 + 9 = 11","3⁴ = 3 × 3 × 3 × 3 = 81")}`)}
    ${section("2. How small could the largest root be?",`<p>Four 1s can’t reach 11. Four 2s can go past it. So 2 is the first size with enough room. We call this lower bound <b>L</b>.</p>${capWork(11n,2,2)}`)}
    ${section("3. Why do we need a 3?",`<p>With at most two 2s, the best we can do is 10. With three or more, we get at least 12.</p>
      ${eq("2² + 2² + 1² + 1² = 4 + 4 + 1 + 1 = 10","2² + 2² + 2² + 0² = 4 + 4 + 4 + 0 = 12")}
      <p>So 2 can’t make exactly 11. The first example shows 3 works. This makes 3 the smallest possible maximum <b>M</b>.</p>`)}
    ${section("4. Take the difference",`${eq("Gap = M − L = 3 − 2 = 1")}<p>Compare gaps in order of increasing sum. Ignore a sum if no four roots can make it. A new record must beat <b>every</b> earlier gap. Its gap is the record’s <b>height</b>.</p>
      <p>For squares, a record of 4 is followed by 6. The gap reaches 5 later, too late to be a record. Can this happen with four fourth powers, or any higher power?</p>`)}
    <p><button class="link" data-power="2" data-input="11">Show 11 on the chart</button> · ${ref("note","Read the precise question ↗")}</p>`;
}
function sumSteps(c) {
  const {k,n,r,m,d,h}=c;
  let method;
  if(view==="shapes") method=`We checked all combinations of four roots up to ${fmt(d)}, starting with the smallest maximum. No smaller maximum made ${fmt(n)}. ${openBtn("geometry","See how the dots are placed")}`;
  else if(view==="bands") method=`The published search ruled out every representation with all four roots at most ${fmt(d-1)}. ${openBtn("reduction","How this was checked")}`;
  else if(k===2&&n===11n) method=`Two 2s and two 1s give 10. Three 2s already give 12. ${openBtn("guide","Work through 11")}`;
  else if(k===2 && n<=512n) {
    // All ways to split a small sum into two pairs, including repeated zeros.
    const pairs=new Set();
    for(let i=0;i<d;i++) for(let j=0;j<=i;j++) pairs.add(i*i+j*j);
    if([...pairs].some(x=>pairs.has(Number(n)-x))) throw Error("Smaller square representation");
    method=`To test roots from 0 to ${fmt(d-1)}, make a list of the possible sums of two squares. For each value, subtract it from ${fmt(n)}. The remainder is never in the same list. No two pairs work.`;
    method+=`<details><summary>See the pair sums and remainders</summary>${eq(...[...pairs].sort((a,b)=>a-b).map(x=>`${fmt(n)} − ${fmt(x)} = ${fmt(Number(n)-x)}`))}</details>`;
  } else method=`The ${openBtn("proof"+k,"search for "+names[k].toLowerCase())} ruled out all four-root choices with maximum at most ${fmt(d-1)} for this input.`;
  return section("1. Multiply, then add",`<p>The small raised ${k} means multiply ${k} copies of that root. Add the four results to get the input, <b>n</b>.</p>${expand(r,k)}`)+
    section("2. Find the lower bound",`<p>Try four copies of the same power. The first root that can reach or exceed the sum is <b>L = ${fmt(m)}</b>. This test alone can’t tell us whether we can hit the sum exactly.</p>${capWork(n,k,m)}`)+
    section("3. Check the largest root",`<p>Our four roots work with largest root <b>${fmt(d)}</b>. ${method}</p>${eq(`M = maximum of (${r.map(fmt).join(", ")}) = ${fmt(d)}`)}`)+
    section("4. Subtract",eq(`Gap = M − L = ${fmt(d)} − ${fmt(m)} = <strong>${fmt(h)}</strong>`)+
      (view==="bands"?openBtn("interval","Why this proves the height wasn’t skipped"):
      view==="records"&&k>=4?openBtn("threshold","Why this is the first possible root"):""));
}
function rootBound(d,k) {
  const n=power(d,k), m=lower(n,k,d);
  return section(`Root ${fmt(d)} · upper bound ${fmt(d-m)}`,eq(`${fmt(d)}${sup[k]} = ${fmt(n)}`)+capWork(n,k,m)+eq(`${fmt(d)} − ${fmt(m)} = ${fmt(d-m)}`));
}
function threshold(h,k) {
  const d=firstRoot(h,k);
  return `<p>A sum that uses ${fmt(d)} as its largest root must be at least ${powLabel(d,k)}. Adding more can only raise the lower bound. So the gap can be at most the root minus the lower bound at its pure power.</p>
    ${h?`<p>That upper bound never decreases. Compare the last root below the target with the first one that could reach it.</p>${rootBound(d-1,k)}`:"<p>We start at the first positive input, 1.</p>"}${rootBound(d,k)}
    <p>The first possible input is ${fmt(power(d,k))}. If four smaller roots make it too, we need a later sum to reach that height.</p>`;
}
function intervalSteps() {
  const {blockers,h,witness:w}=blockedExample, lo=blockers[0].d, hi=blockers.at(-1).d;
  return `<p>For each root, subtract the lower bound at its fourth power. The result is a ceiling on the gap. It never falls as the root increases.</p>
    ${eq(...[lo-1,...blockers.map(x=>x.d),hi+1].map(d=>`${fmt(d)} − ${fmt(d-bound(d,4))} = <strong>${fmt(bound(d,4))}</strong>${lo<=d&&d<=hi?"  ✓":""}`))}
    <p>Only roots ${fmt(lo)} through ${fmt(hi)} have an upper bound of ${fmt(h)}. The next height can’t appear before ${fmt(hi+1)}⁴.</p>
    ${eq(`Our sum = ${fmt(total(w.roots,4))}`,`Next threshold = ${fmt(hi+1)}⁴ = ${fmt(power(hi+1,4))}`,`${fmt(total(w.roots,4))} &lt; ${fmt(power(hi+1,4))}`)}
    <p>Our example reaches ${fmt(h)} before any larger gap is possible. Its first occurrence therefore sets a record.</p>
    <details><summary>Calculate all the lower bounds</summary>${[lo-1,...blockers.map(x=>x.d),hi+1].map(d=>rootBound(d,4)).join("")}</details>`;
}
function blockedSteps(i) {
  const b=blockedExample,{d,roots,scale}=b.blockers[i], base=d/scale;
  const primitive=roots.map(x=>x/scale), cap=d-b.h;
  const result=total(roots,4);
  if(result!==power(d,4)||Math.max(...roots)>=d) throw Error("Invalid blocking equation");
  return `<p>The single fourth power and the four smaller powers make exactly the same number. That’s what <b>blocked</b> means.</p>
    ${eq(`${fmt(d)}⁴ = ${product(d,4)} = ${fmt(result)}`)}
    ${section("The smaller choice",expand(roots,4)+eq(`${fmt(roots[3])} &lt; ${fmt(d)}`,`Gap ≤ ${fmt(roots[3])} − ${fmt(cap)} = ${fmt(roots[3]-cap)} &lt; ${fmt(b.h)}`))}
    <p>Even this choice is enough to rule out the desired gap. We don’t need to know whether the largest root can be reduced again. ${openBtn("interval","Check the lower bound")}</p>
    ${section("Where these four roots come from",`<p>Remove the common factor ${fmt(scale)} to recover the original identity. Multiply every root by that factor to get the larger one.</p>
    ${eq(`${fmt(base)}⁴ = ${rootSum(primitive,4)} = ${fmt(power(base,4))}`,
      ...[base,...primitive].map(x=>`${fmt(x)} × ${fmt(scale)} = ${fmt(x*scale)}`))}
    <details><summary>Multiply out the original identity</summary>${expand(primitive,4)}</details>
    <p>${ref("wr","Wróblewski’s table")} · ${ref("infinite","Published identities and scaling factors")}</p>`)}`;
}
function offsetSteps() {
  const b=blockedExample,w=b.witness,t=w.roots.slice(0,3),u=total(t,4);
  return `<p>The <b>offset</b> is the amount added to a single fourth power. We get it by adding up three smaller fourth powers.</p>
    ${expand(t,4)}${section("Add this to the largest power",eq(`${fmt(w.d)}⁴ = ${fmt(power(w.d,4))}`,`${fmt(power(w.d,4))} + ${fmt(u)} = ${fmt(total(w.roots,4))}`))}
    <p>Adding 1 takes us to the very next integer. ${ref("first","The first-location check")} rules out any smaller maximum.</p>
    ${openBtn("sum","Calculate its gap")} · ${openBtn("interval","Check the next threshold")}`;
}
function reductionSteps() {
  const {witness:w}=blockedExample;
  const n=total(w.roots,4);
  return `<p>The roots ${w.roots.map(fmt).join(", ")} make the sum. Could we make it with all four roots at most ${fmt(w.d-1)}?</p>
    ${eq(`${fmt(w.d)}⁴ + 1 = ${fmt(n)}`)}
    ${section("Use the remainders to narrow the search",`<p>Divide a fourth power by 16 or by 5. Its remainder is always 0 or 1. This sum leaves 1 in both divisions.</p>
      ${eq(...[16n,5n].map(q=>`${fmt(n)} = ${q} × ${fmt(n/q)} + ${n%q}`))}
      <p>Exactly one root must be odd and exactly one must be indivisible by 5. They can be the same root or two different roots.</p>
      <details><summary>Check all possible remainders</summary>
      ${[16,5].map(q=>eq(...Array.from({length:q},(_,x)=>`${x}⁴ = ${fmt(power(x,4))} = ${q} × ${fmt(power(x,4)/BigInt(q))} + ${power(x,4)%BigInt(q)}`))).join("")}</details>`)}
    ${section("Check every remaining possibility",`<p>The ${ref("verifyFirst","published verifier")} checks both cases. It found no solution with four smaller roots. That proves the smallest possible maximum is ${fmt(w.d)}.</p>
      <p>${ref("first","Read the search method and reproduction instructions")}</p>`)}`;
}

function delaySteps() {
  const {h,u,d}=atHeight(examples[p],p);
  const blocks=p===4?RECORDS[4].blocks[h]:[[27,84,110,133].map(x=>x*(d/144))];
  return `<p>At height ${fmt(h)}, the first possible root is ${fmt(d)}. ${openBtn("threshold","Check that root")}.</p>
    ${p===5?`<p>Multiply each root of the ${ref("fifth","Lander–Parkin identity")} by ${fmt(d/144)}.</p>
    ${eq(`${rootSum([27,84,110,133],5)} = 144⁵`,...[27,84,110,133,144].map(x=>`${x} × ${fmt(d/144)} = ${fmt(x*d/144)}`))}`:""}
    ${blocks.map((r,i)=>section(`Offset +${i} fails`,eq(`${powLabel(d,p)} + ${i} = ${fmt(power(d,p)+BigInt(i))}`,`${rootSum(r,p)} = ${fmt(total(r,p))}`,`Largest root ${fmt(r[3])} &lt; ${fmt(d)}`)+`<details><summary>Multiply out all four powers</summary>${expand(r,p)}</details>`)).join("")}
    ${u===16?"<p>With three extra roots of 0 or 1, the most we can add is 1 + 1 + 1 = 3. The next root, 2, adds 2 × 2 × 2 × 2 = 16. This rules out additions of 4 through 15.</p>":""}
    ${section(`Offset +${u} works`,eq(`${fmt(power(d,p))} + ${u} = ${fmt(power(d,p)+BigInt(u))}`)+openBtn("sum","See the successful calculation"))}
    <p>${ref("checks","Search method and verification code")}</p>`;
}
function allDelays() {
  const entries=Object.entries(RECORDS[p].offsets);
  const offsets=[...new Set(entries.map(([,u])=>u))].sort((a,b)=>a-b);
  const groups=offsets.map(u=>entries.filter(([,v])=>v===u));
  return `<p>A delay means the first eligible power has a smaller representation. Choose a height to inspect the first sum that works.</p>
    ${eq(`${groups.map(g=>g.length).join(" + ")} = ${entries.length} delayed records`,
      `${fmt(RECORDS[p].limit)} − ${entries.length} = ${fmt(RECORDS[p].limit-entries.length)} with no delay`)}
    ${groups.map((g,i)=>section(`+${offsets[i]} · ${g.length} ${g.length===1?"height":"heights"}`,`<div class="picks">${g.map(([h])=>inputBtn(+h,fmt(+h))).join("")}</div>`)).join("")}`;
}
function cubesProof() {
  const counts=jobs.map(j=>j[2]);
  return `<p>Record A is the first gap of 2,788. Before record B there is no gap above 2,788. At B the gap is 2,790, so 2,789 is skipped. There could be earlier jumps.</p>
    ${cubic.map((r,i)=>`<details><summary>Record ${i?"B":"A"} · ${fmt(total(r,3))}</summary>
      ${expand(r,3)}${capWork(total(r,3),3,r[3]-2788-2*i)}${eq(`${fmt(r[3])} − ${fmt(r[3]-2788-2*i)} = ${fmt(2788+2*i)}`)}</details>`).join("")}
    ${section("How many earlier sums could work?",`<p>Only six largest roots are in range. For each, the extra amount must be a sum of three cubes. It must keep the sum below the cutoff and leave room for the desired gap. We use the smaller of these two limits.</p>
    ${eq(`${counts.map(fmt).join(" + ")} = ${fmt(counts.reduce((x,y)=>x+y))}`)}
    ${jobs.map(([d,u,count],i)=>{
      const h=i<3?2788:2789,n=total(cubic[i<3?0:1],3);
      return `<details><summary>Before ${i<3?"A":"B"} · root ${fmt(d)} · ${fmt(count)} candidates</summary>
        ${eq(`Height tested = ${fmt(h)}`,`${fmt(n)} − 1 = ${fmt(n-1n)}`,
        `4 × (${fmt(d)} − ${fmt(h)})³ = ${fmt(4n*power(d-h,3))}`,
        `Maximum addition = ${fmt(power(d,3)+BigInt(u))} − ${fmt(power(d,3))} = ${fmt(u)}`)}
        <p>Counting distinct sums of three cubes from 0 to ${fmt(u)} gives ${fmt(count)} candidates. The verifier found a smaller maximum for all of them. ${fmt(count)} − ${fmt(count)} = 0 left.</p></details>`;
    }).join("")}`)}
    <p>These are search counts. The ${ref("cubes","cubic verifier and proof")} give the enumeration, bounds and tests for both minima.</p>`;
}
// A doubled sum can lie outside the plotted prefix. Search it independently.
function bestDoubled(c) {
  const n=c.n*power(2,c.k), top=2*c.d;
  const values=Array.from({length:top+1},(_,x)=>power(x,c.k));
  const root=new Map(values.map((v,x)=>[v,x]));
  for(let d=lower(n,c.k,top);d<=top;d++) {
    for(let z=0;z<=d;z++) for(let y=0;y<=z;y++) {
      const x=root.get(n-values[d]-values[z]-values[y]);
      if(x!==undefined && x<=y) return describe([x,y,z,d],c.k);
    }
  }
  throw Error("Missing doubled representation");
}
function doubling() {
  const c=current(), {r,k,n,d}=c, twice=r.map(x=>2*x), best=bestDoubled(c);
  const hit=shapeRows().findIndex(row=>row.n===best.n);
  const same=twice.every((x,i)=>x===best.r[i]);
  return `<p>Start with ${fmt(n)}. Doubling a root multiplies its power by ${powLabel(2,k)}. The sum grows by that same factor.</p>
    ${section("1. Double each root",eq(rootSum(r,k)+" = "+fmt(n),
      r.map(x=>`${x} × 2 = ${x*2}`).join("   ·   "),`${powLabel(2,k)} = ${product(2,k)} = ${fmt(power(2,k))}`,
      `${fmt(n)} × ${fmt(power(2,k))} = ${fmt(best.n)}`,`${rootSum(twice,k)} = ${fmt(best.n)}`)+
      `<details><summary>Check the four doubled powers</summary>${expand(twice,k)}</details>`)}
    ${section("2. Can we lower the largest root?",`<p>Start at the lower bound and try each possible maximum through ${2*d}. For each, the browser tries the next two roots, subtracts all three powers, and checks whether the remainder is a fourth term.</p>
      ${capWork(best.n,k,best.m)}${expand(best.r,k)}
      <p>${best.d<2*d?`Yes. The best maximum is ${best.d}, below the doubled root ${2*d}. The most balanced shape changes.`:same?"The doubled roots are still the first choice. Their proportions stay the same.":"The doubled roots are still optimal. Another choice ties them and comes first in the plot’s ordering."}</p>
      ${eq(`New gap = ${best.d} − ${best.m} = ${best.h}`)}`)}
    <p>${hit<0?"The doubled sum lies beyond the 512 plotted sums.":`<button class="link" data-shape="${hit}">Select ${fmt(best.n)} on the plot</button>`} · ${ref("trajectory","Original trajectory viewer")}</p>`;
}
function projectionMath() {
  const {n,r,reps}=shapeRows()[selection[p]], size=Number(n)**(1/p), share=(Number(n)/4)**(1/p);
  const point=values=>"("+values.join(", ")+")";
  const powerSum=values=>values.map(x=>fmt(power(x,p))).join(" + ");
  return `<p>One point has four coordinates, one for each root. The cyan ring follows the same choice of roots through all four views.</p>
    ${eq(`(x, y, z, w) = ${point(r)}`,`${rootSum(r,p)} = ${powerSum(r)} = ${fmt(n)}`)}
    ${section("1. Hide one root at a time",`<p>Read the remaining three numbers in order. All four powers still count toward the sum.</p>
      ${eq(...projections.map(({drop,axes,triple})=>`Hide ${"xyzw"[drop]} = ${r[drop]}   →   ${point([...axes])} = ${point(triple(r))}`))}
      <details><summary>Recover each missing root from the sum</summary>
      ${eq(...projections.map(({drop,triple})=>`${"xyzw"[drop]}${sup[p]} = ${fmt(n)} − (${powerSum(triple(r))}) = ${fmt(power(r[drop],p))} = ${powLabel(r[drop],p)}`))}
      </details>`)}
    ${section("2. Compare all the ways to make "+fmt(n),`<p>Count each set of four whole numbers once, in increasing order with ties allowed. White dots use the smallest possible largest root, ${r[3]}. Red dots need a larger one.</p>
      ${reps.map((roots,i)=>`<details ${i===0?"open":""}><summary>${point(roots)} · ${!i?"selected":roots[3]===r[3]?"also best":"larger maximum"}</summary>
        ${expand(roots,p)}${eq(`Largest root = ${roots[3]}`)}</details>`).join("")}
      <p>For each possible largest root, we try all smaller or equal roots including zero. We stop once the largest root alone would exceed the sum. ${openBtn("sum","Check the gap")}</p>`)}
    ${section("3. Why the four clouds can look alike",`<p>With <b>All orders &amp; signs</b> on, the picture repeats the solutions in every order and mirrors them across the axes. This makes the full clouds identical by symmetry. The highlighted point keeps the roots in their original order.</p>
      <p>The display uses absolute values, so a minus sign only changes where a dot is drawn. This matters for odd exponents. The arithmetic always uses nonnegative roots.</p>
      ${eq(`|x|${sup[p]} + |y|${sup[p]} + |z|${sup[p]} + |w|${sup[p]} = ${fmt(n)}`)}`)}
    ${section("4. Read the scale",`<p>The gold diamonds show where four equal shares would land, allowing fractions. The faint curves mark the outside limit in each pair of directions. All four panels divide the coordinates by the same number to fit the picture.</p>
      ${eq(`Equal share of the sum = ${fmt(n)} ÷ 4 = ${fmt(n/4n)}${["",".25",".5",".75"][Number(n%4n)]}`,
        `Equal root = (${fmt(n)} ÷ 4)^(1/${p}) ≈ ${share.toFixed(5)}`,
        `Scale = ${fmt(n)}^(1/${p}) ≈ ${size.toFixed(5)}`,
        ...r.map((v,i)=>`${"xyzw"[i]} on the plot = ${v} ÷ ${size.toFixed(5)} ≈ ${(v/size).toFixed(5)}`))}
      <p>These decimals are rounded for drawing. The gap uses the exact integers M and L.</p>`)}
    <p>${ref("family","Original four-panel viewer ↗")} · ${ref("familyCode","Source code ↗")}</p>`;
}
function shapeMath() {
  const {r,k,d}=current(), [a,b,c]=r;
  const nums=[d-c,d+c-2*b,d+c+b-3*a];
  return `<p>Use four roots in increasing order. Divide each by the largest to compare proportions. The corners show four extreme patterns, from equal roots to a single nonzero root.</p>
    ${eq(...r.map(x=>`${fmt(x)} ÷ ${fmt(d)} ≈ ${(x/d).toFixed(4)}`))}
    ${section("Turn the four numbers into a point",`<p>The Helmert projection measures differences between roots. Equal roots give zero in all three directions. Only the drawing uses rounded values.</p>
      ${eq(...[`${d} − ${c}`,`${d} + ${c} − 2 × ${b}`,`${d} + ${c} + ${b} − 3 × ${a}`].map((s,i)=>{
        const v=[2,6,12][i];return `${"xyz"[i]} = (${s}) ÷ (${d} × √${v}) ≈ ${(nums[i]/(d*Math.sqrt(v))).toFixed(5)}`;
      }))}`)}
    <p>For ${names[k].toLowerCase()}, we list the first 512 distinct positive sums. We try the smallest maximum first, then minimize the remaining roots from largest to smallest. Position measures proportions. The gap still comes from subtracting the lower bound.</p>
    <p>${ref("code","Original square projection")} · ${ref("familyCode","Family and trajectory viewers")}</p>`;
}
function proof(k) {
  if(k===2) return `<p>The ${ref("squares","37 recorded sums")} below 10⁹ = 1,000,000,000 come from the ${ref("oeis","square record list")}. Expand a sum to check the arithmetic.</p>
    ${square.map(({n,h,r})=>`<details><summary>${fmt(n)} · gap ${fmt(h)}</summary>${expand(r,2)}${capWork(n,2,r[3]-h)}${eq(`${fmt(r[3])} − ${fmt(r[3]-h)} = ${fmt(h)}`)}</details>`).join("")}`;
  if(k===3) return cubesProof();
  const max=rootsThrough[k], h=RECORDS[k].limit, d=firstRoot(h,k);
  const u=RECORDS[k].offsets[h]||0, count=Object.keys(RECORDS[k].offsets).length;
  const detail=k===4?
    section("How late were the records?",`<p>At 296 heights the first possible power can also be made with smaller roots. Adding a little more makes the record possible. The ${ref("quartic","fourth-power program")} prints the smaller roots for each failed attempt.</p>
      ${eq("265 delays of 1 + 23 of 2 + 7 of 3 + 1 of 16 = 296 delays")}
      <p><button class="link" data-power="4" data-input="2185">See why height 2,185 needs an extra 16</button></p>`):
    k===5?section("Why the 26 delays occur",`<p>In this range, the first possible root at each delayed height is a multiple of 144. Multiplying the roots of the ${ref("fifth","Lander–Parkin identity")} by the same factor gives a smaller way to make that power.</p>
      ${eq(`${rootSum([27,84,110,133],5)} = 144⁵ = ${fmt(power(144,5))}`)}
      <details><summary>Check the multiplication</summary>${expand([27,84,110,133],5)}</details>
      <p>The search checks separately that adding 1 is enough in each case. <button class="link" data-power="5" data-input="209">Try height 209</button></p>`):
    `<p>For every height in this scan, the first possible power worked. The ${ref("higher","search program")} checks whether two pairs of smaller powers could make that same total.</p>`;
  const coverage=k===4?section("What the separate larger search found",`<p>For each height through 1,171,572, the ${ref("finite","research note")} reports a sum reaching it before any larger gap could appear. Such a sum is called a witness. There may be an earlier sum with that same gap.</p>
    ${eq("4,000,000 − 2,828,428 = 1,171,572")}
    <details><summary>Calculate the upper bound at root 4,000,000</summary>${rootBound(4000000,4)}</details>
    <p>Independent searches confirmed coverage through height 351,471. Beyond that point, one solver supplied the witnesses. The published programs reproduce the exact record table. The larger search is described separately in the note.</p>
    <p>One later location has its own ${ref("first","exact verification")}. <button class="link" data-view="bands">Work through height 98,945</button></p>`):"";
  return `<p>The ${ref("finite","published table")} gives consecutive record heights from 0 to ${fmt(h)}. At each height the ${ref("checks","exact search")} tries the earliest possible power, then additions in order until the largest root cannot be lowered.</p>
    ${eq(`${fmt(h)} positive heights − ${count} delays = ${fmt(h-count)} reached at the first power`)}
    ${detail}
    ${section("How the root limit gives the last height",rootBound(max,k))}
    ${section("Where that height first appears",eq(`${fmt(d-1)} − ${fmt(d-1-bound(d-1,k))} = ${fmt(h-1)}`,`${fmt(d)} − ${fmt(d-h)} = ${fmt(h)}`,`${powLabel(d,k)}${u?" + "+u:""} = ${fmt(power(d,k)+BigInt(u))}`)+
      `<p><button class="link" data-power="${k}" data-input="${h}">View the last record in this scan</button> · ${ref("checks","Methods and checksums")}</p>`)}
    ${coverage}`;
}
function sourceList() {
  const part=(title,links)=>section(title,`<div class="sources">${links.map(([key,label])=>ref(key,label+" ↗")).join("")}</div>`);
  return `<p>The calculations in this viewer work offline. These links open public sources, including the programs used for the published checks.</p>`+
    part("Research note and records",[["note","Research note v1.0.0"],["zenodo","Zenodo archive"],["finite","Published table"],["latest","Current research note"],["squares","Square decompositions"],["squareTable","Square input table"],["minimum","OEIS A122921"],["oeis","OEIS A396760"]])+
    part("Verification programs",[["cubes","Cubic verifier and proof"],["checks","Methods and checksums"],["quartic","Fourth-power scan"],["higher","General power scan"],["first","Proof for height 98,945"],["verifyFirst","Code for height 98,945"]])+
    part("Related mathematics",[["infinite","Infinitely many blocked groups"],["wr","Wróblewski’s identities"],["go","Eugene Go’s public fourth-power list"],["fifth","Lander and Parkin’s identity"],["lps","Lander, Parkin and Selfridge"],["occurrence","Why every gap recurs"]])+
    part("Earlier visualizations",[["geometry","Four-square geometry"],["shells","Square shells"],["code","Square viewer code"],["collection","Power-balance collection"],["family","Families"],["trajectory","Trajectories"],["familyCode","Family viewer code"]]);
}

function infinite() {
  return `<p>A smaller representation stays smaller when all roots are multiplied by the same number. These four identities give building blocks for long runs of blocked roots.</p>
    ${[[16891,412,10850,11015,15160],[353,30,120,272,315],[168911,7320,32427,133050,149500],[2501,1130,1190,1432,2365]].map(([d,...r])=>`<details><summary>${fmt(d)}⁴ = ${rootSum(r,4)}</summary>${expand(r,4)}</details>`).join("")}
    <p>These four targets share no common factors in pairs. The Chinese remainder theorem lets us arrange four consecutive multiples, one of each target in order. The pattern repeats after the product of those targets.</p>
    ${eq("16,891 × 353 × 168,911 × 2,501 = "+fmt(16891n*353n*168911n*2501n))}
    <p>The upper bound at root d is the whole part of (1 − 1/√2) × d. Its multiplier is irrational, so infinitely many of these starts align with a complete group of three, and infinitely many with a group of four. This only rules out using the single powers. Other sums can still work.</p>
    <p>${ref("infinite","Full argument and interval conditions")} · ${ref("wr","Wróblewski’s identities")}</p>`;
}
// Keep expanded examples, scroll position and focus when following a calculation.
const workHistory=[];
function previousWork() {
  const prior=workHistory.pop();
  if(!prior) return;
  const body=document.getElementById("workBody");
  document.getElementById("back").hidden=!workHistory.length;
  document.getElementById("workTitle").textContent=prior.title;
  body.replaceChildren(...prior.children);
  body.scrollTop=prior.scroll;
  prior.focus.focus({preventScroll:true});
}
function showWork(id) {
  const screens={
    guide:["How the gap works",guide],
    sum:["Calculate the gap",()=>sumSteps(current())],
    threshold:["Find the first possible root",()=>threshold(examples[p],p)],
    interval:["Check the height interval",intervalSteps],
    offset:["Build the working sum",offsetSteps],
    reduction:["Could smaller roots work?",reductionSteps],
    geometry:shapeMode==="projections"?["Four views of one sum",projectionMath]:["From four roots to three dimensions",shapeMath],
    double:["Double the four roots",doubling],
    delay:["Why the record arrives later",delaySteps],
    delays:["Choose a delayed record",allDelays],
    cubes:["Check the cubic jump",cubesProof],
    infinite:["Why pure powers can fail infinitely often",infinite],
    sources:["Sources and code",sourceList]
  };
  if(id.startsWith("root")) screens[id]=["Check the upper bound",()=>`<p>Subtract the lower bound for this single power from the root. Adding more terms can only increase the lower bound, so the gap cannot be larger.</p>${rootBound(+id.slice(4),p)}`];
  if(id.startsWith("block")) screens[id]=["Check the blocked power",()=>blockedSteps(+id.slice(5))];
  if(id.startsWith("proof")) screens[id]=[names[+id.slice(5)]+" · evidence",()=>proof(+id.slice(5))];
  const [title,content]=screens[id], body=document.getElementById("workBody");
  const heading=document.getElementById("workTitle"), html=content();
  if(work.open) workHistory.push({title:heading.textContent,children:[...body.childNodes],scroll:body.scrollTop,focus:document.activeElement});
  else workHistory.length=0;
  document.getElementById("back").hidden=!workHistory.length;
  heading.textContent=title;
  body.innerHTML=html;
  if(!work.open) work.showModal();
  else document.getElementById("close").focus({preventScroll:true});
  body.scrollTop=0;
}
