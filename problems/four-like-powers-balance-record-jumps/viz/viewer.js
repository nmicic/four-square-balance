"use strict";
const main = document.querySelector("#main");
const work = document.querySelector("#work");
const fmt = x => x.toLocaleString("en-US");
const power = (x,k) => BigInt(x)**BigInt(k);
const total = (roots,k) => roots.reduce((s,x)=>s+power(x,k),0n);
const names = {2:"Squares",3:"Cubes",4:"Fourth powers",5:"Fifth powers",6:"Sixth powers",
  7:"Seventh powers",8:"Eighth powers",9:"Ninth powers",10:"Tenth powers",11:"Eleventh powers",
  12:"Twelfth powers",16:"Sixteenth powers",18:"Eighteenth powers"};
const powers=Object.keys(names).map(Number);
const sup = Array.from({length:Math.max(...powers)+1},(_,i)=>String(i).replace(/\d/g,d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[d]));
const rootSum = (r,k) => r.map(x=>fmt(x)+sup[k]).join(" + ");
const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  ICONS[name].map(([tag,props]) => '<'+tag+' '+Object.entries(props).map(([k,v])=>k+'="'+v+'"').join(" ")+'/>').join("")+'</svg>';
document.querySelectorAll("[data-icon]").forEach(el => el.outerHTML=icon(el.dataset.icon));

const square = RECORDS.square.map(([h,r])=>({h,r,n:Number(total(r,2))}));
const cubic = [[112,349,412,7537],[43,43,154,7540]];
const examples = {2:384,3:1,4:2185,5:3940};
const jobs = [[7535,66907517,6823403],[7536,167021312,16941522],[7537,113848004,11573103],
              [7538,96762124,9845277],[7539,174343458,17680067],[7540,3811277,401186]];
const rootsThrough = {4:500000,5:2760000};
for (const k of powers.filter(k=>k>=6)) {
  examples[k]=RECORDS[k].limit;
  rootsThrough[k]=RECORDS[k].rootLimit;
}
let view = "records", p = 2, bandIndex = 0, witnessType = "witness", trail = true;
let shapeMode = "proportions", mirrors = true;
const selection = {}, shapes = {};
const openBtn = (id,label,cls="link")=>`<button class="${cls}" data-open="${id}" aria-haspopup="dialog">${label}</button>`;
const inputBtn = (v,label)=>`<button class="link" data-input="${v}">${label}</button>`;

// Only small roots, array indices and heights use Number. Compare powers as integers.
function firstTrue(lo,hi,passes) {
  while (lo<hi) {
    const m=Math.floor((lo+hi)/2);
    if (passes(m)) hi=m;
    else lo=m+1;
  }
  return lo;
}
function lower(n,k,max) {
  return firstTrue(0,max,m=>4n*power(m,k)>=n);
}
function bound(d,k) {
  return d-lower(power(d,k),k,d);
}
function firstRoot(h,k) {
  if (!h) return 1;
  let hi=h+1;
  while (bound(hi,k)<h) hi*=2;
  return firstTrue(h,hi,d=>power(d,k)<=4n*power(d-h,k));
}
function atHeight(h,k) {
  const d=firstRoot(h,k), u=RECORDS[k].offsets[h]||0;
  const r=u===18 ? [1,1,2,d] : u===16 ? [0,0,2,d] : [+(u===3),+(u>=2),+(u>=1),d];
  return {d,h,r,u};
}
function describe(r,k,kind) {
  const n=total(r,k), d=r[3], m=lower(n,k,d);
  return {r,k,n,d,m,h:d-m,kind};
}
function current() {
  if(view==="bands") {
    const b=BANDS[bandIndex];
    const c=describe(b[witnessType].roots,4,isFirst(b)?"First location":"Working example");
    if (c.h!==b.h) throw Error("Incorrect quartic witness");
    return c;
  }
  if(view==="shapes") {
    const row=shapeRows()[selection[p]];
    return describe(row.r,p,row.record?"Record":"Other input");
  }
  const v=examples[p];
  if(p===2) {
    const hit=square.find(x=>x.n===v);
    return describe(hit?.r||RECORDS.points[v-1],2,hit?"Record":"Other input");
  }
  if(p===3) return describe(cubic[v],3,`Record ${v?"B":"A"}`);
  const c=describe(atHeight(v,p).r,p,"First location");
  if(c.h!==v) throw Error("Incorrect record height");
  return c;
}
function calculation(c=current()) {
  const {n,r,k,d,m,h,kind}=c;
  const long=k>=6 && n>=10n**28n;
  // Only a pure power can reach this many digits in the current data.
  const pure=long && !r[2];
  return `<aside class="calc ${long?"long":""}" aria-label="Calculation">
    <div class="row"><h2>Gap calculation</h2><span class="kicker">${kind}</span></div>
    ${view==="shapes"&&shapeMode==="projections"?`<div class="coordinates">${r.map((v,i)=>`<span><b style="color:${axisColors[i]}">${"xyzw"[i]}</b> = ${v}</span>`).join("")}</div>`:""}
    ${pure?`<div class="pure num">${rootSum(r,k)}</div>`:`<div class="addends" aria-label="Add the four powers">
      ${r.map((x,i)=>`<div class="term"><span class="factor">${fmt(x)}${sup[k]}</span>
        <span class="track" aria-hidden="true" title="Length compares the four powers"><i style="width:${100*(x/d)**k}%"></i></span>
        <span class="value">${i?"+ ":""}${fmt(power(x,k)).replaceAll(",",",<wbr>")}</span></div>`).join("")}
    </div>`}
    <div class="lineitem sum"><span>Sum <b>n</b>${long?" · "+String(n).length+" digits":""}</span><strong>${fmt(n).replaceAll(",",",<wbr>")}</strong></div>
    <div class="lineitem"><span>Smallest possible maximum <b>M</b></span><strong class="cyan">${fmt(d)}</strong></div>
    <div class="lineitem"><span>Equal-share lower bound <b>L</b></span><strong>${fmt(m)}</strong></div>
    <div class="equation"><span>Gap <b>M − L</b></span><span class="formula">${fmt(d)} − ${fmt(m)} = <b>${fmt(h)}</b></span></div>
    ${openBtn("sum",`Show every step ${icon("ArrowRight")}`,"action")}
  </aside>`;
}
function pager(content,first,last) {
  return `<div class="pager"><button data-move="-1" aria-label="Previous" title="Previous" ${first?"disabled":""}>${icon("ChevronLeft")}</button>${content}<button data-move="1" aria-label="Next" title="Next" ${last?"disabled":""}>${icon("ChevronRight")}</button></div>`;
}
const pick = (items,key,title) => `<select id="choice" aria-label="${title}">${items.map(([v,t])=>`<option value="${v}" ${v===key?"selected":""}>${t}</option>`).join("")}</select>`;
function exponentSwitch() {
  return `<div class="exp">Exponent <b>p</b><div class="switch" role="group" aria-label="Exponent">${powers.map(k=>`<button title="${names[k]}" aria-label="p = ${k}, ${names[k]}" data-power="${k}" aria-pressed="${p===k}">${k}</button>`).join("")}</div></div>`;
}
function recordControls() {
  const v=examples[p];
  if (p===2) {
    const items=square.map(({n,h})=>[n,fmt(n)+"  ·  gap "+fmt(h)]);
    items.push([480,"480  ·  gap 5"]);
    if (!items.some(([n])=>n===v)) items.push([v,"n = "+v]);
    items.sort(([a],[b])=>a-b);
    return pager(pick(items,v,"Square input"),v===1,v===square.at(-1).n);
  }
  if (p===3) return pager(pick([[0,"A  ·  height 2,788"],[1,"B  ·  height 2,790"]],v,"Cubic record"),v===0,v===1);
  const max=RECORDS[p].limit;
  return pager(`<label class="label" for="height">Height</label><input id="height" type="number" min="0" max="${max}" value="${v}">`,v===0,v===max);
}
function recordView() {
  const v=examples[p];
  const jump=p<4;
  const caption=p===2?"Each dot shows the gap for a sum of four squares. A record beats every earlier gap.":
    p===3?"Two consecutive records for cubes. The jump skips one height.":
    "Gold dots mark the first root that could reach each height. Select a dot to see the calculation.";
  const controls=p===2 ? `<label class="label">Try n from 1 to 512 <input id="square" type="number" min="1" max="512" value="${v<=512?v:""}"></label>` :
    p===3 ? '<span class="label">Choose a point or use the arrows</span>' :
    `<span class="label">Heights 0–${fmt(RECORDS[p].limit)} ${p===5?openBtn("proof5","How checked?"):""}</span>`;
  const chartTitle=p===2?(v>512?"Square records":"Gap by input"):p===3?"Cubic records":"Possible gap by root";
  return `<div class="title"><h1>Can a record skip a height?</h1>${exponentSwitch()}</div>
    <p class="intro">${caption}</p>
    <div class="board"><section class="plot">
      <div class="row"><h2>${chartTitle}</h2><div class="legend">
      ${p>=4||p===2&&v<=512?'<span><i></i>'+(p===2?'Gap':'Upper bound')+'</span>':""}
      <span><i class="step"></i>${jump?"Record high":"First possible root"}</span>${jump&&v<=512?'<span><i class="skip"></i>Skipped</span>':""}</div></div>
      <svg id="chart" role="group" aria-label="${chartTitle}"></svg>
      <div class="controls">${recordControls()}${controls}</div></section>
      ${calculation()}</div>
    ${jump ? jumpNote() : delayNote(atHeight(v,p))}`;
}
function jumpNote() {
  if (p===2) return `<section class="note"><div class="callout skip">
    <h2>Squares skip height <span class="red">5</span></h2>
    <p>The record rises from <b>4</b> at ${inputBtn(224,"224")} to <b>6</b> at ${inputBtn(384,"384")}. The gap reaches 5 at ${inputBtn(480,"480")}, too late to beat 6.</p>
    </div><div><h3>Why start with squares?</h3>
    <p>Squares and cubes show how a skip works. We still don’t know if records always rise by one for powers 4 and up. ${openBtn("guide","Work through 11 by hand")}</p></div></section>
    <div class="section"><p>${examples[2]<=512?"The plot shows the first 512 inputs.":"The plot shows seven successive records."} The selector includes all 37 records below a billion in ${ref("oeis","OEIS A396760")}.
    ${examples[2]<=512?`<button class="link" data-view="shapes" data-shape="${examples[2]-1}">See ${examples[2]} in Root shapes</button>`:ref("geometry","Original four-square geometry ↗")}</p></div>`;
  return `<div class="note"><div class="callout skip"><h2>Cubes skip height <span class="red">2,789</span></h2>
    <p>The gap rises from ${inputBtn(0,"2,788 at A")} to ${inputBtn(1,"2,790 at B")}. This rules out cubes. The question for powers 4 and higher remains open.</p></div>
    <div><h3>How do we know they’re consecutive?</h3>
    <p>Every earlier candidate in the six possible ranges had a way to use smaller roots. ${openBtn("cubes","See all six checks")}</p></div></div>`;
}
function delayNote({d,h,u}) {
  const samples=p===4?[0,310,1344,2185,126730,146446]:p===5?[0,209,3940,5264]:
    p===12?[0,1,1091012,RECORDS[p].limit]:[0,1,RECORDS[p].limit];
  const label=h?`The earliest possible input is <b>${fmt(d)}${sup[p]}</b>.`:"The first positive input is 1. Its gap is zero.";
  return `<section class="note"><div class="callout"><h2>${names[p]} · ${u?"delayed by "+u:"height "+fmt(h)}</h2>
    <p>${label} ${u?`Smaller roots also make that sum. Adding ${u} gives the first input with gap ${fmt(h)}. ${openBtn("delay","See why")}`:h?"This power already gives the required gap.":""}
</p></div>
    <div><h3>Explore heights</h3><div class="samples">${samples.map(x=>inputBtn(x,fmt(x))).join("")}${openBtn("threshold","Why this root?")}</div></div></section>
    <div class="section row"><p>${p===4?`In the first 146,446 positive records, 3,615 arrive late. ${openBtn("delays","Browse delays")} · <button class="link" data-view="bands">Blocked powers</button>`:
      p===5?`The 35 delays here all need just +1. ${openBtn("delays","Browse delays")}`:
      RECORDS[p].lattice?`No delays through root ${fmt(rootsThrough[p])}. ${openBtn("proof"+p,"See the lattice and remainder checks")}`:
      `No delays in this checked range. A failure at a pure power would challenge the ${ref("lps","Lander–Parkin–Selfridge conjecture")}.`}</p>
    ${openBtn("proof"+p,"Evidence and sources")}</div>`;
}

function isFirst(b) {
  return b.h===98945 && witnessType==="witness";
}
function reduced(w) {
  let scale=1;
  for (const q of [2,5]) while (w.roots.every(x=>x%(scale*q)===0)) scale*=q;
  const delta=total(w.roots.slice(0,3).map(x=>x/scale),4);
  return {scale,core:w.d/scale,delta};
}
function bandsView() {
  const options=BANDS.map(({h},i)=>[i,`${i+1} of ${BANDS.length}  ·  h = ${fmt(h)}`]);
  return `<div class="title"><h1>Blocked fourth powers</h1>
    ${pager(pick(options,bandIndex,"Blocked interval"),bandIndex===0,bandIndex===BANDS.length-1)}</div>
    <div class="row mapIntro"><p>Pick a group of consecutive roots. Each group has a different target gap.</p>
    <span class="label">142 triples · Four roots: ${BANDS.map((b,i)=>b.blockers.length===4?`<button class="link gold" data-index="${i}">#${i+1}</button>`:"").join(" ")}</span></div>
    <div class="bandmap" role="group" aria-label="Intervals, use the arrow keys to move">
      ${BANDS.map((b,i)=>`<button data-index="${i}" title="Height ${fmt(b.h)} · ${b.blockers.length} roots" aria-label="Interval ${i+1}, height ${b.h}" tabindex="${i===bandIndex?0:-1}" aria-pressed="${i===bandIndex}" class="${b.blockers.length===4?"quad":""}">${i+1}</button>`).join("")}</div>
    <div class="board bandboard">${bandBoard()}</div>
    <div class="context"><span>146 bands through root 20,000,000</span>
      <button class="link" data-view="splits">Split a fourth power</button>
      ${openBtn("proof4","How were they found?")}${openBtn("infinite","Why infinitely many?")}
      ${ref("offsets","General offsets ↗")}${ref("pairs","Two-root offsets ↗")}</div>`;
}
function bandBoard() {
  const b=BANDS[bandIndex], w=b[witnessType];
  const exact=isFirst(b), offset=total(w.roots.slice(0,3),4);
  return `<section class="plot bandplot">
    <div class="row"><h2>Height <span class="gold">${fmt(b.h)}</span></h2>${openBtn("interval",`Why these ${b.blockers.length} roots?`)}</div>
    <p>Each power in red is <b>blocked</b>. Four smaller roots give the same total. Select an equation to see the multiplication.</p>
    <div class="identities">${b.blockers.map((x,i)=>`<button data-open="block${i}" aria-label="Show calculation for ${x.d} to the fourth power">
      <span class="red">${fmt(x.d)}⁴</span><span class="equals">=</span><span>${rootSum(x.roots,4)}</span>${icon("ChevronRight")}</button>`).join("")}</div>
    <div class="success">
      <div class="switch witnesses" role="group" aria-label="Witness table">
        <button data-witness="witness" aria-pressed="${witnessType==="witness"}">General offset</button>
        <button data-witness="pair" aria-pressed="${witnessType==="pair"}">Two-root offset</button>
      </div>
      <div class="row"><h3 class="green">${exact?"Adding 1 gives the first location":"An addition that works"}</h3>
        ${openBtn("offset","Check the addition")}</div>
      <div class="num">${fmt(w.d)}⁴ + ${fmt(offset)} <span>= ${fmt(total(w.roots,4))}</span></div>
      <p>${exact?"No earlier sum can reach this height.":b.h===98945?"The general offset +1 reaches this height earlier.":"This witness need not be the first location."} ${openBtn("reduction","Check smaller roots")}</p>
    </div>
  </section>${calculation()}`;
}


// Enumerate in increasing order of the largest root, then the next-largest.
// Once the 512th sum is below (d+1)^p, a new root cannot change this prefix.
function shapeRows() {
  if(shapes[p]) return shapes[p];
  const sums=new Map(), powers=[0n];
  let rows=[];
  for(let d=1;;d++) {
    powers.push(power(d,p));
    for(let c=0;c<=d;c++) for(let b=0;b<=c;b++) for(let a=0;a<=b;a++) {
      const n=powers[a]+powers[b]+powers[c]+powers[d];
      if(!sums.has(n)) sums.set(n,[]);
      sums.get(n).push([a,b,c,d]);
    }
    if(sums.size<512) continue;
    const end=power(d+1,p);
    rows=Array.from(sums.keys()).filter(n=>n<end);
    if(rows.length>=512) break;
  }
  let best=-1;
  shapes[p]=rows.sort((a,b)=>a<b?-1:1).slice(0,512).map(n=>{
    const reps=sums.get(n), r=reps[0], h=r[3]-lower(n,p,r[3]), record=h>best;
    if(record) best=h;
    return {n,r,reps,h,record};
  });
  // Four distinct coordinates make the omission in each panel easy to follow.
  const example=shapes[p].findIndex(row=>row.r.every((x,j)=>x===j+1));
  selection[p]=example<0?shapes[p].findLastIndex(row=>row.record):example;
  return shapes[p];
}
function shapesView() {
  const rows=shapeRows(), i=selection[p], four=shapeMode==="projections";
  const records=rows.flatMap((r,j)=>r.record?[`<button data-shape="${j}" class="link" aria-label="Record at ${fmt(r.n)}">${fmt(r.n)}</button>`]:[]);
  return `<div class="title"><h1>${four?"Four roots, four 3D views":"How evenly do the roots share the sum?"}</h1>${exponentSwitch()}</div>
    <p class="intro">${four?"Each panel hides one coordinate of the same 4D point. Follow the cyan ring and drag any panel to rotate all four.":"Each dot compares four roots after division by the largest. Equal roots sit at (1,1,1,1). Drag to rotate, or select a dot to see its calculation."}</p>
    <div class="board shapeBoard"><div class="plotSlot"><section class="plot">
      <div class="row"><div class="switch shapeModes" role="group" aria-label="View of the roots">
      <button data-mode="projections" aria-pressed="${four}">4D projections</button>
      <button data-mode="proportions" aria-pressed="${!four}">Proportions</button></div>
      ${four?'<h2 id="projectionTitle"></h2>':""}<div class="inline">
      ${four?`<label><input id="mirrors" type="checkbox" ${mirrors?"checked":""}> All orders &amp; signs</label>`:
      `<label><input id="trail" type="checkbox" ${trail?"checked":""}> Show path</label>`}
      <button class="link" id="resetShape">Reset view</button>
      ${four?'<button class="link" id="expandPlot" aria-haspopup="dialog">Expand</button>':""}</div></div>
      ${four?projectionGrid():`<canvas id="shape" tabindex="0" aria-label="Three-dimensional root shapes. Arrow keys rotate. Brackets change the selected input. Home resets the view."></canvas>`}
      <div class="controls">${pager(`<label class="label" for="shapeIndex">Sum #</label><input id="shapeIndex" type="number" min="1" max="512" value="${i+1}"><span class="label">of 512</span>`,i===0,i===511)}
        <input type="range" min="1" max="512" value="${i+1}" id="scrub" aria-label="Input position">
        ${openBtn("geometry","Plot math")}</div></section>
        ${four?'<dialog id="expandedPlot" aria-labelledby="projectionTitle"></dialog>':""}</div>
      ${calculation()}</div>
    <section class="note"><div class="callout"><h2>Records in these 512 sums</h2>
      <div class="samples">${records.join("")}</div><p>Only sums that can be made from four ${names[p].toLowerCase()} count. ${four?"Each view uses the same sum and scale.":"The path traces up to 12 earlier sums in order."}</p></div>
      <div><h3>What if we double the roots?</h3><p>Doubling keeps the same proportions. But a different set of roots could make the new total with a smaller maximum. ${openBtn("double","Try it with this point")}</p>
        ${four?"":"<p>Click a dot again to cycle through overlapping points.</p>"}</div></section>
    <div class="section"><h3>Explore the original viewers</h3><div class="samples">
      ${ref("geometry","Four-square geometry ↗")}${ref("shells","Square shells ↗")}${ref("family","Power families ↗")}${ref("trajectory","Trajectories ↗")}${ref("collection","Collection ↗")}</div></div>`;
}
function drawShapes() {
  if(document.getElementById("projections")) return drawProjections(shapeRows()[selection[p]],p,mirrors);
  const canvas=document.getElementById("shape");
  if(canvas) drawShape(canvas,shapeRows(),selection[p],trail,selectShape);
}
function selectShape(i) {
  selection[p]=i;
  document.getElementById("shapeIndex").value=i+1;
  document.getElementById("scrub").value=i+1;
  main.querySelectorAll("[data-move]").forEach(b=>b.disabled=!(shapeRows()[i+Number(b.dataset.move)]));
  main.querySelector(".calc").outerHTML=calculation();
  drawShapes();
  announce();
}
function evidenceView() {
  const data=[
    [2,"Inputs below 10⁹","4 → 6","5 skipped","Square records"],
    [3,"Two cutoffs","2,788 → 2,790","2,789 skipped","Cubic verifier"],
    [4,"20,000,000",fmt(RECORDS[4].limit),"5,857,864","Catalog + offsets"],
    [5,"2,760,000","5,264","668,311","Uses Braun’s tables"],
    ...powers.filter(k=>k>=6).map(k=>[k,fmt(rootsThrough[k]),fmt(RECORDS[k].limit),fmt(RECORDS[k].limit),
      RECORDS[k].lattice?"Lattice + remainder":k===8?"Scan + replay":k===10?"Residue check":"Exact scan"])
  ];
  return `<div class="title"><h1>How far have we checked?</h1>${openBtn("sources","Sources and code "+icon("ArrowRight"),"action")}</div>
    <p class="intro">An exact location tells us where a height first appears. One example early enough can also show that a height was reached in order.</p>
    <div class="tablewrap"><table><thead><tr><th>Exponent</th><th>Root limit or scope</th><th>Exact through / jump</th><th>No skip through / exception</th><th>Basis</th><th>Details</th></tr></thead>
    <tbody>${data.map(([k,limit,exact,coverage,basis])=>`<tr>
      <td><button data-power="${k}">${k} · ${names[k]}</button></td>
      <td>${limit}</td>
      <td><span>${exact}${k===4?`<small>Roots up to ${fmt(rootsThrough[4])}</small>`:""}</span></td>
      <td class="${k<4?"red":k<=5?"gold":"green"}"><span>${coverage}${k===4?`<small>Roots up to ${limit}</small>`:""}</span></td>
      <td>${basis}</td>
      <td>${openBtn("proof"+k,"Show work")}</td></tr>`).join("")}</tbody></table></div>
    <p>The larger fourth- and fifth-power ranges assume complete source lists and correct smaller-root searches. No result is implied for powers 13–15 or 17. ${ref("research","Latest P-0088 research ↗")}</p>
    <section class="section note"><div><h3>Fourth powers</h3><p>5,619,795 heights start at the first power. For 237,923 a later power works. The other <button class="link" data-view="bands">146 bands</button> need a nonzero offset. These are finite checks.</p></div>
    <div><h3>Fifth powers</h3><p>${ref("braun","Braun’s nonnegative search")} covers roots through 2,760,000. For 4,607 heights, the first location is bounded but not yet pinpointed. ${openBtn("proof5","See the count")}</p></div>
    <div><h3>Sixth powers and above</h3><p>One positive power equal to at most four smaller ones gives at most five terms. For exponents of six or more, this would contradict the ${ref("lps","Lander–Parkin–Selfridge conjecture")}. That argument is conditional.</p></div>
    <div><h3>Every gap occurs. In what order?</h3><p>The ${ref("occurrence","infinite occurrence argument")} shows that every gap occurs infinitely often. The question is whether a larger one can appear first. ${openBtn("guide","See a simple example")}</p></div></section>`;
}

const svgText=(x,y,s,cls="",align="middle")=>`<text class="${cls}" x="${x}" y="${y}" text-anchor="${align}">${s}</text>`;
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
function chart() {
  const svg=document.getElementById("chart");
  if (!svg) return;
  const {width:w,height:t}=svg.getBoundingClientRect();
  const narrow=w<460, right=w-(narrow?13:24), top=28, bottom=t-43;
  const v=examples[p];
  let low=0, high=512, floor=0, ceil=6, data="", labels="", path="", head="Input n";
  if (p===2 && v>512) {
    const index=square.findIndex(x=>x.n===v);
    low=Math.max(index-4,0); high=Math.min(36,low+6); low=high-6;
    ceil=square[high].h; floor=square[low].h;
    head="Record index";
  } else if (p===3) {
    low=0;high=1;floor=2788;ceil=2790;
    head="Consecutive records";
  } else if (p>=4) {
    const span=Math.ceil(p*3.4);
    low=Math.max(1,Math.min(firstRoot(v,p)-Math.ceil(p*1.1),rootsThrough[p]-span));
    high=low+span;
    floor=low-lower(power(low,p),p,low);
    ceil=high-lower(power(high,p),p,high);
    head="Largest root d";
  }
  const digit=parseFloat(getComputedStyle(svg).fontSize)*.61;
  const left=Math.max(28,Math.ceil(fmt(ceil).length*digit)+14);
  const X=x=>left+(right-left)*(x-low)/(high-low);
  const Y=y=>bottom-(bottom-top)*(y-floor)/(ceil-floor);
  const mark=(x,y,key,name,highlight=true)=>{
    const selected=key===v, color=highlight?"var(--gold)":"var(--cyan)";
    labels+=`<g class="mark" data-input="${key}" tabindex="0" role="button" aria-label="${name}"><title>${name}</title>
      ${dot(x,y,10,selected?"#ffc37533":"transparent")}
      ${dot(x,y,selected?6:4,color)}</g>`;
  };
  const nTicks=Math.min(6,ceil-floor);
  for(let i=0;i<=nTicks;i++) {
    const z=Math.round(floor+i*(ceil-floor)/nTicks);
    data+=`<path class="grid" d="M${left} ${Y(z)}H${right}"/>`+svgText(left-10,Y(z)+4,fmt(z),"","end");
  }
  const skip=(y,from,to,text)=>{
    data+=`<path d="M${from} ${y}H${to}" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="5 5"/>`;
    labels+=svgText((from+to)/2,y-9,text,"alert");
  };
  const tick=(x,text)=>svgText(x,bottom+17,text,"",x>right-18?"end":x<left+18?"start":"middle");
  if (p===2 && v<=512) {
    for(let i=0;i<=512;i+=narrow?128:64) data+=tick(X(i),i);
    for(const [i,r] of RECORDS.points.entries()) {
      const n=i+1,g=r[3]-lower(BigInt(n),2,r[3]);
      data+=`<circle cx="${X(n)}" cy="${Y(g)}" r="${narrow?1.6:2.4}" fill="var(--cyan)" opacity=".55" data-input="${n}" style="cursor:pointer"><title>n = ${n}, gap ${g}</title></circle>`;
    }
    for (const {n,h} of square.filter(r=>r.n<=512)) {
      path+=(path?"H":"M")+X(n)+(path?"V":" ")+Y(h);
      mark(X(n),Y(h),n,`n = ${n}, record ${h}`);
      if (n>11 && (!narrow || n>=96)) labels+=svgText(X(n)+5,Y(h)-12,n,"tag","start");
    }
    path+="H"+right;
    skip(Y(5),X(224),X(384),narrow?"5 skipped":"Height 5 skipped");
    mark(X(480),Y(5),480,"n = 480, gap 5, not a record",false);
    labels+=svgText(X(480),Y(5)+18,"480","","middle");
    if (v!==480 && !square.some(s=>s.n===v))
      mark(X(v),Y(RECORDS.points[v-1][3]-lower(BigInt(v),2,RECORDS.points[v-1][3])),v,"Selected gap",false);
  } else if (p===3) {
    const xa=X(.19),xb=X(.81);
    path=`M${xa} ${bottom}H${xb}V${top}H${right}`;
    skip(Y(2789),xa,xb,"2,789 skipped");
    for (const [j,x] of [xa,xb].entries()) {
      const n=fmt(total(cubic[j],3));
      data+=tick(x,j?"B":"A");
      mark(x,j?top:bottom,j,(j?"B":"A")+", n = "+n);
      labels+=svgText(x,j?top-12:bottom-15,n,"tag",j?"end":"start");
    }
  } else {
    let prev=-1;
    const root=p>=4?firstRoot(v,p):0;
    const relative=p>=4 && (fmt(high).length>8 || right-left<3*fmt(high).length*digit);
    if(relative) head="Steps from root "+fmt(root);
    if(p>=4) {
      // Use evenly spaced integer ticks. For large roots, center the scale on zero.
      const spacing=(right-left)/(high-low);
      const width=relative?4*digit:fmt(high).length*digit;
      const step=Math.ceil(Math.max(1,(width+14)/spacing,(high-low)/8));
      const origin=relative?root:0;
      for(let i=origin+step*Math.ceil((low-origin)/step);i<=high;i+=step) {
        const label=relative?(i>root?"+":"")+fmt(i-root):fmt(i);
        const half=label.length*digit/2;
        if(X(i)-half>=left-6 && X(i)+half<w) data+=svgText(X(i),bottom+17,label);
      }
    }
    for(let i=low;i<=high;i++) {
      const h=p===2?square[i].h:i-lower(power(i,p),p,i), y=Y(h),x=X(i);
      if (p===2 && (!narrow || !(i%2))) data+=tick(x,i+1);
      if (p!==2) data+=`<g data-root="${i}"><title>Root ${fmt(i)}, upper bound ${fmt(h)}. Show the calculation.</title>${dot(x,y,narrow?2.5:3.5,"var(--cyan)")}</g>`;
      if (p===2 || i===firstRoot(h,p)) {
        const key=p===2?square[i].n:h;
        if (p===2 || h<=RECORDS[p].limit) mark(x,y,key,"Height "+fmt(h));
        if (key===v) {
          const label="h = "+fmt(h), half=label.length*digit/2+2;
          labels+=svgText(Math.max(half,Math.min(x,right-half)),y-14,label,"tag");
        }
      }
      if (h!==prev) path+=(path?"H":"M")+x+(path?"V":" ")+y;
      prev=h;
    }
    path+="H"+right;
  }
  svg.innerHTML=data+`<path d="${path}" fill="none" stroke="var(--gold)" stroke-width="2.3" stroke-linejoin="round" pointer-events="none"/>`+
    labels+svgText(narrow?w/2:(left+right)/2,t-2,head,"axis");
}

function announce() {
  if(view==="arrivals" || view==="splits" || view==="evidence") return;
  const c=current();
  document.querySelector("#announce").textContent=`${view==="bands"?"Interval "+(bandIndex+1)+". ":""}${names[c.k]}, gap ${fmt(c.h)}. Largest root ${fmt(c.d)}, lower bound ${fmt(c.m)}.`;
}
function tableLabels(root) {
  for(const table of root.querySelectorAll("table")) {
    const labels=Array.from(table.tHead.rows[0].cells,cell=>cell.textContent);
    for(const row of table.tBodies[0].rows)
      for(const cell of row.cells) cell.dataset.label=labels[cell.cellIndex];
  }
}
function render() {
  arrivals.pause();
  const tab=view==="splits"?"bands":view;
  for(const btn of document.querySelectorAll("nav button")) btn.setAttribute("aria-current",tab===btn.dataset.view?"page":"false");
  const old=document.activeElement;
  const selector=old.id?"#"+old.id:["power","move","input","open","mode"].map(k=>old.dataset[k]!==undefined?`[data-${k}="${old.dataset[k]}"]`:"").find(Boolean);
  main.innerHTML=({records:recordView,arrivals:arrivals.view,bands:bandsView,splits:splitsView,shapes:shapesView,evidence:evidenceView})[view]();
  if(view==="arrivals") arrivals.mount();
  tableLabels(main);
  if(view==="bands" && bandIndex) selectBand(bandIndex);
  document.title=`Four like powers · ${view==="splits"?"Split a fourth power":document.querySelector("nav [aria-current=page]").textContent}`;
  chart();
  drawShapes();
  if(selector && !old.isConnected) {
    const target=main.querySelector(selector);
    (target&&!target.disabled?target:main.querySelector("#choice,#height,#shapeIndex"))?.focus({preventScroll:true});
  }
  announce();
}
// Keep the interval selector, keyboard focus and the user's scroll position intact.
function selectBand(i,focus=false) {
  if(!BANDS[i]) return;
  bandIndex=i;
  const buttons=main.querySelectorAll(".bandmap button");
  buttons.forEach((b,j)=>{
    b.setAttribute("aria-pressed",j===i?"true":"false");
    b.tabIndex=j===i?0:-1;
  });
  document.getElementById("choice").value=i;
  main.querySelectorAll("[data-move]").forEach(b=>b.disabled=!BANDS[i+Number(b.dataset.move)]);
  main.querySelector(".bandboard").innerHTML=bandBoard();
  const map=buttons[i].parentNode;
  const top=buttons[i].getBoundingClientRect().top-map.getBoundingClientRect().top;
  if(top<0 || top+buttons[i].offsetHeight>map.clientHeight) map.scrollTop+=top;
  if(focus) buttons[i].focus({preventScroll:true});
  announce();
}
function move(step) {
  if(view==="bands") return selectBand(bandIndex+step);
  if(view==="shapes") return selectShape(selection[p]+step);
  if(p===2) {
    const entries=[...square.map(r=>r.n),480].sort((a,b)=>a-b);
    examples[p]=(step===1?entries:entries.reverse()).find(n=>(n-examples[p])*step>0);
  } else examples[p]+=step;
  render();
}
document.addEventListener("click",event=>{
  const btn=event.target.closest("button,[data-input],[data-root]");
  if (!btn || btn.disabled) return;
  const d=btn.dataset;
  if(btn.id==="close") return work.close();
  if(btn.id==="back") return previousWork();
  if(btn.id==="expandPlot") return expandProjections();
  if(d.root) return showWork("root"+d.root);
  if(btn.id==="resetShape") return shapeMode==="projections"?resetProjections():resetShape();
  if(d.open) return showWork(d.open);
  if(work.open) work.close();
  const previous=view;
  if(d.view) {
    view=d.view;
    if(view==="shapes" && d.shape!==undefined) { shapeRows(); selection[p]=Number(d.shape); }
  }
  else if(d.mode) shapeMode=d.mode;
  else if(d.power) {
    p=Number(d.power);
    if(d.input!==undefined) { examples[p]=Number(d.input); view="records"; }
    else if(view!=="shapes") view="records";
  }
  else if(d.input!==undefined) examples[p]=Number(d.input);
  else if(d.witness) {
    witnessType=d.witness;
    selectBand(bandIndex);
    main.querySelector(`[data-witness="${witnessType}"]`).focus({preventScroll:true});
    return;
  }
  else if(d.index!==undefined) {
    if(view==="bands") return selectBand(Number(d.index),true);
    view="bands";
    witnessType="witness";
    bandIndex=Number(d.index);
  }
  else if(d.shape!==undefined) return selectShape(Number(d.shape));
  else if(d.move) return move(Number(d.move));
  else return;
  render();
  if(previous!==view) window.scrollTo(0,0);
});
main.addEventListener("change",event=>{
  const el=event.target;
  if(el.id==="choice") {
    if(view==="bands") return selectBand(Number(el.value));
    examples[p]=Number(el.value);
  } else if(el.id==="mirrors") {
    mirrors=el.checked;
    return drawShapes();
  } else if(el.id==="trail") {
    trail=el.checked;
    return drawShapes();
  } else if(["height","square","shapeIndex"].includes(el.id)) {
    if(!el.value || !el.validity.valid) {
      el.value=el.id==="shapeIndex"?selection[p]+1:el.id==="square"&&examples[p]>512?"":examples[p];
      return;
    }
    if(el.id==="shapeIndex") return selectShape(Number(el.value)-1);
    examples[p]=Number(el.value);
  } else return;
  render();
});
main.addEventListener("input",event=>{
  if(event.target.id==="scrub") selectShape(Number(event.target.value)-1);
});
main.addEventListener("keydown",event=>{
  if(event.target.matches(".mark") && ["Enter"," "].includes(event.key)) {
    event.preventDefault();
    event.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));
  } else if(event.target.closest(".bandmap")) {
    const cols=getComputedStyle(event.target.closest(".bandmap")).gridTemplateColumns.split(" ").length;
    const index={ArrowLeft:bandIndex-1,ArrowRight:bandIndex+1,ArrowUp:bandIndex-cols,ArrowDown:bandIndex+cols,Home:0,End:BANDS.length-1}[event.key];
    if(index!==undefined) {event.preventDefault();selectBand(index,true);}
  } else if(event.key==="Enter" && event.target.type==="number") event.target.blur();
});
work.addEventListener("click",event=>{
  if(event.target===work) {
    const rect=work.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom) work.close();
  }
});
window.addEventListener("resize",()=>{chart();drawShapes();});
// Direct links in the offline guide. The plain file still opens Record jumps.
function openSection() {
  const section=location.hash==="#evidence"?"evidence":location.hash==="#blocked-powers"?"bands":location.hash==="#first-arrivals"?"arrivals":location.hash==="#split-a-fourth-power"?"splits":null;
  if(section) {
    if(work.open) work.close();
    view=section;
  }
}
window.addEventListener("hashchange",()=>{openSection();render()});
openSection();
render();

