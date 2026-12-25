"use strict";

const arrivals=(()=>{
  const presets={
    squares:    ["2",["4","5","6"],"Squares · 4, 5, 6"],
    squares9:   ["2",["7","8","9"],"Squares · 7, 8, 9"],
    squares12:  ["2",["10","11","12"],"Squares · 10, 11, 12"],
    cubes2679:  ["3",["2677","2678","2679"],"Cubes · 2,677 → 2,679"],
    cubes2790:  ["3",["2788","2789","2790"],"Cubes · 2,788 → 2,790"],
    cubes3183:  ["3",["3180","3181","3182","3183"],"Cubes · 3,180 → 3,183"],
    cubes2766:  ["3",["2765","2766"],"Cubes · 2,765 → 2,766"],
    fourth1:    ["4",["1"],"Fourth powers · 1"],
    fourth2185: ["4",["2185"],"Fourth powers · 2,185"],
    fourth98945:["4",["98945"],"Fourth powers · 98,945"],
    fourth126730:["4",["126730"],"Fourth powers · 126,730"]
  };
  const id=s=>document.getElementById(s);
  const F=x=>BigInt(x).toLocaleString("en-US");
  const compare=(a,b)=>BigInt(a)<BigInt(b)?-1:BigInt(a)>BigInt(b)?1:0;
  let preset="squares", spacing="linear", index=0, timer=null;
  let k,rows,events,records,base;
  const position=n=>events.findIndex(e=>e.n===String(n));
  const stepButton=(n,label=F(n))=>`<button class="link" data-event="${position(n)}">${label.replaceAll(",",",<wbr>")}</button>`;
  const offset=n=>"+"+F(BigInt(n)-base);
  const axisValue=n=>k==="4"?offset(n):F(n);
  const localNotes=(key,label)=>ref(key,label+" ↗");

  // Combine ties by input. Each event is a verified tuple, a witness, or a threshold.
  function quarticArrival(h) {
    const {d,r,u}=atHeight(Number(h),4);
    const exact={n:String(total(r,4)), roots:r.map(String), M:String(d), L:String(d-h), gap:h};
    return {p:"4",h,D:String(d),earliest:String(power(d,4)),N:exact,T:exact,
            status:u?"delayed":"on time"};
  }
  function prepare() {
    const [exponent,heights]=presets[preset];
    k=exponent;
    const races=ARRIVALS.races.filter(r=>r.p===k);
    rows=k==="4"?heights.map(quarticArrival):heights.map(h=>races.find(r=>r.h===h));
    base=BigInt(rows[0].earliest);
    const byInput=new Map();
    function add(n,props) {
      if(!byInput.has(n)) byInput.set(n,{n});
      Object.assign(byInput.get(n),props);
    }
    for(const r of rows) {
      add(r.earliest,{possible:r});
      if(r.T) add(r.T.n,{exact:r.T});
      add(r.N.n,{exact:r.N,crossing:true});
    }
    records=[];
    if(k==="2") {
      const end=[...byInput.keys()].sort(compare).at(-1);
      // The square prefix supplies the record at the left edge, plus every change.
      for(const r of races) {
        if(r.h!==r.N.gap || compare(r.N.n,end)>0) continue;
        if(BigInt(r.N.n)<base) records.length=0;
        else add(r.N.n,{exact:r.N,crossing:true});
        records.push(r.N);
      }
      if(preset==="squares") {
        add("400",{edge:true});
        add("401",{edge:true});
      }
      for(const [n,e] of byInput) if(!e.exact) e.exact=SQUARE_EVENTS[n];
    } else if(k==="3") {
      // Only consecutive supplied first crossings certify a step between them.
      records=rows.filter(r=>r.h===r.N.gap).map(r=>r.N);
    } else if(rows[0].h!=="1") {
      const smaller=RECORDS[4].blocks[rows[0].h];
      Object.entries(smaller).forEach(([i,r])=>add(String(base+BigInt(i)),{smaller:r.map(String)}));
    }
    events=[...byInput.values()].sort((a,b)=>compare(a.n,b.n));
    for(const e of events) {
      const n=BigInt(e.n);
      // A cubic threshold supplies a pure power, but no minimizing tuple.
      e.roots=(e.exact?.roots||e.smaller||["0","0","0",e.possible.D]).map(BigInt);
      if(total(e.roots,k)!==n) throw Error("Inconsistent arrival at "+e.n);
      let lo=0n, hi=e.roots[3];
      while(hi-lo>1n) {
        const mid=(hi+lo)/2n;
        if(4n*power(mid,k)>=n) hi=mid;
        else lo=mid;
      }
      e.L=hi;
      e.M=e.exact?BigInt(e.exact.M):e.smaller?e.roots[3]:e.roots[3]-1n;
      e.g=e.M-e.L;
      if(e.exact && (e.L!==BigInt(e.exact.L)||e.g!==BigInt(e.exact.gap))) throw Error("Incorrect gap at "+e.n);
    }
  }

  function intro() {
    if(preset==="squares") return "A record must beat every earlier gap. Height 4 waits and still wins. Height 5 waits so long that 6 gets there first.";
    if(preset==="squares9") return "Height 9 arrives before 8 and 7. All three first occurrences need a largest root of 24.";
    if(preset==="squares12") return "Height 12 arrives at 1,536. Height 11 first appears at 6,720 with a different largest root.";
    if(preset==="cubes2766") return "Both heights arrive late, yet both set records. The smaller gap comes first.";
    if(k==="3") return `The record rises from ${F(rows[0].h)} to ${F(rows.at(-1).h)}. ${rows.length===4?"Two heights lose their chance to set a record.":"The missing height first occurs later."}`;
    return {
      fourth1:"Height 1 arrives on time. The first possible fourth power already works.",
      fourth2185:"The first four candidates have smaller representations. Adding 16 gives the first sum with gap 2,185.",
      fourth98945:"Three consecutive fourth powers are blocked. Adding 1 to the first gives the record anyway.",
      fourth126730:"Six candidate offsets fail. At +18 the first sum with gap 126,730 uses all three extra roots."
    }[preset];
  }

  function story() {
    if(preset==="squares") return `<div><h3>Why 4 sets a record and 5 misses</h3>
      <p>Height 4 becomes possible at ${stepButton("64")} and sets a record at ${stepButton("224")}. At ${stepButton("384")}, the gap jumps to 6. Height 5 first appears at ${stepButton("480")}, too late to beat 6.</p></div>
      <div><h3>What changes between 384 and 480?</h3>
      <p>Both endpoints need <b>M = 16</b>. In between, M varies. At ${stepButton("400","4 × 10² = 400")}, L is still 10. At ${stepButton("401")} it becomes 11. That leaves <b>16 − 11 = 5</b> at 480.</p></div>`;
    if(k==="2") return `<div><h3>First exact gaps in order</h3><p>${rows.slice().sort((a,b)=>compare(a.T.n,b.T.n)).map(r=>`Gap ${r.h} at ${stepButton(r.T.n)} (M = ${r.T.M})`).join(" · ")}</p></div>
      <div><h3>The record can only rise</h3><p>${preset==="squares9"?"At 896 the record rises from 6 to 9. The next two first arrivals have smaller gaps, so the record stays at 9.":`The record is already ${records.at(-1).gap} by the time 11 appears. The smallest possible maximum is 32 at 1,536 and 52 at 6,720.`}</p></div>`;
    if(k==="3") {
      const missed=rows.filter(r=>r.status==="overtaken");
      return `<div><h3>${missed.length?"Crossing versus exact gap":"Delayed, still in order"}</h3>
        <p>${missed.length?missed.map(r=>r.T?
          `Gap ${F(r.h)} first occurs at ${stepButton(r.T.n)}, which is ${F(BigInt(r.T.n)-BigInt(r.N.n))} above the crossing.`:
          `<b>T(${F(r.h)}) &gt; ${F(r.T_greater_than)}</b>. First exact input not supplied.`).join(" "):
          rows.map(r=>`Gap ${F(r.h)} sets a record at ${stepButton(r.N.n)}.`).join(" ")}</p></div>
        <div><h3>Selected cubic examples</h3><p>All three selected jumps leave remainder 4 on division by 9. The record at height 2,765 does too. ${openBtn("arrivalTable","Check the remainders")}.</p>
        <p>These windows establish neither the first jump nor a complete list.</p></div>`;
    }
    if(preset==="fourth126730") return `<div><h3>Why 18?</h3>
      <p>With three extra roots the possible offsets up to 18 are 0, 1, 2, 3, 16, 17 and 18. The first six allow a smaller maximum. ${openBtn("arrivalTable","Check the blockers")}</p></div>
      <div><h3>Three extra roots</h3><p>1⁴ + 1⁴ + 2⁴ = 18. This is the first location for this height, not a claim that every later witness must use three roots.</p></div>`;
    const blocked=preset==="fourth98945";
    return `<div><h3>${blocked?"Three blocked powers":preset==="fourth2185"?"Why jump from +3 to +16?":"On time at +0"}</h3>
      <p>${blocked?`Each of 337,820⁴, 337,821⁴ and 337,822⁴ has a smaller representation. ${openBtn("arrivalTable","See all three equations")}.`:
      preset==="fourth2185"?`Three extra roots of 0 or 1 add at most 3. A single 2 adds 2⁴ = 16. Nothing in between works. ${openBtn("arrivalTable","Check +0 through +3")}.`:
      "At 4⁴ = 256, the largest root cannot be lowered. The first possible input, first crossing and first exact input are the same."}</p></div>
      <div><h3>What remains open?</h3><p>These individual records settle only their own heights. ${ref("problem","P-0088")} asks whether any power p ≥ 4 can skip a height.</p>
      <button class="link" data-view="splits">Split a fourth power ${icon("ArrowRight")}</button></div>`;
  }
  function view() {
    prepare();
    return `<div id="arrivals">
      <div class="title"><h1>First arrivals</h1>
        <div class="inline"><label for="arrivalPreset">Example</label>
        <select id="arrivalPreset">${Object.entries(presets).map(([v,[,,title]])=>`<option value="${v}" ${v===preset?"selected":""}>${title}</option>`).join("")}</select>
        ${openBtn("arrivalTable","All inputs")}</div></div>
      <p class="intro">${intro()}</p>
      <div class="board arrivalBoard"><section class="plot">
        <div class="row"><h2>${k==="4"?`Added to ${F(rows[0].D)}⁴`:"Gap by input"}</h2>
          <div class="switch" aria-label="Spacing" role="group"><button data-spacing="linear">Linear</button><button data-spacing="events">Event spacing</button></div></div>
        <div class="arrivalKey"><span><i class="hollow"></i>First possible</span><span><i class="diamond"></i>New record</span>
        ${k==="4"?rows[0].status!=="on time"?'<span><b class="red">×</b> Smaller roots work</span>':"":
        '<span><i class="triangle"></i>Overtaken</span><span><i class="late"></i>Late exact</span>'}</div>
        <svg id="arrivalPlot" role="group" aria-label="First possible inputs, crossings and exact arrivals by height"></svg>
        <div id="arrivalCaption"></div>
        <div class="controls">
          <div class="pager">
            <button id="arrivalRestart" aria-label="Restart" title="Restart (Home)">↺</button>
            <button id="arrivalBack" aria-label="Back" title="Back (←)">${icon("ChevronLeft")}</button>
            <button id="arrivalPlay" aria-pressed="false">Play</button>
            <button id="arrivalNext" aria-label="Next" title="Next (→)">${icon("ChevronRight")}</button>
          </div>
          <input type="range" min="0" max="${events.length-1}" step="1" value="${index}" id="arrivalRange" aria-label="Event" ${events.length===1?"disabled":""}>
          <output for="arrivalRange" id="arrivalCount"></output>
        </div>
      </section>
      <aside class="calc"><div class="arrivalStack">${events.map((e,i)=>frame(e,events[i-1])).join("")}</div>${openBtn("arrivalMath",`Show every step ${icon("ArrowRight")}`,"action")}</aside></div>
      <section class="note">${story()}</section>
      <div class="arrivalDefinitions section"><p><b>Dᵖ</b> is the earliest possible input for a height. <b>N</b> is the first input to reach or exceed it. <b>T</b> is the first to hit it exactly.</p>
      <div class="context"><span><b class="green">On time</b> &nbsp; N = T = Dᵖ</span><span><b class="gold">Delayed record</b> &nbsp; Dᵖ &lt; N = T</span><span><b class="red">Overtaken</b> &nbsp; N &lt; T</span>
      ${localNotes("latest","Definitions")}${localNotes("arrivals","Research notes")}</div></div>
    </div>`;
  }

  // Group D, N and T on each row before laying out any glyphs.
  function markers(r) {
    const groups=new Map();
    for(const [role,n] of [["D",r.earliest],["N",r.N.n],["T",r.T?.n]]) {
      if(n) groups.set(n,[...(groups.get(n)||[]),role]);
    }
    if(k==="4") for(const e of events) if(!groups.has(e.n)) groups.set(e.n,[]);
    return Array.from(groups,([n,roles])=>({n,roles})).sort((a,b)=>compare(a.n,b.n));
  }
  function draw() {
    const svg=id("arrivalPlot");
    if(!svg) return;
    const width=svg.getBoundingClientRect().width, compact=width<470;
    const left=compact&&k==="2"?75:compact?96:108, right=width-(compact?19:31), space=right-left;
    const lane=rows.length===4?43:rows.length===3?49:60;
    const y=i=>28+i*lane;
    const stepTop=y(rows.length-1)+30;
    const height=k==="4"?165:stepTop+52;
    const last=events.at(-1).n, span=BigInt(last)-base;
    const x=n=>{
      if(!span) return (left+right)/2;
      if(spacing==="events") return left+space*position(n)/(events.length-1);
      return left+space*Number((BigInt(n)-base)*1000000000n/span)/1e9;
    };
    const label=(u,v,str,cls="",a="middle")=>`<text x="${u}" y="${v}" class="${cls}" text-anchor="${a}">${str}</text>`;
    const line=(u,v,u2,v2,cls)=>`<path d="M${u} ${v}L${u2} ${v2}" class="${cls}"/>`;
    const focusGroup=(n,tag,title,content)=>`<g role="button" tabindex="0" data-event="${position(n)}" ${tag} aria-label="${title}"><title>${title}</title>${content}</g>`;
    let grid="",marks="",trace="";
    for(const [i,r] of rows.entries()) {
      const cy=k==="4"?47:y(i);
      grid+=label(0,cy-3,"h = "+F(r.h),"height","start")+
        label(0,cy+13,r.status, r.status==="overtaken"?"miss":"win","start")+
        line(left,cy,right,cy,"lane");
      if(r.status==="overtaken") {
        grid+=line(x(r.N.n),cy,x(r.N.n),y(rows.findIndex(a=>a.h===r.N.gap)),"overtake");
      }
      const points=markers(r);
      points.forEach(({n,roles},j)=>{
        const u=x(n),isD=roles.includes("D"),isN=roles.includes("N"),isT=roles.includes("T");
        const blocked=!!events[position(n)].smaller;
        // At linear scale near-coincident inputs keep their x, but use separate lanes.
        const prev=j?u-x(points[j-1].n):Infinity;
        const next=j+1<points.length?x(points[j+1].n)-u:Infinity;
        const near=Math.min(prev,next)<25;
        const v=cy+(near?(j%2?11:-11):0);
        const size=near?5:6;
        let glyph=`<circle class="target" r="${near?10:12}"/>`;
        if(isD) glyph+=`<circle class="possible" r="${blocked||isT?9:size}"/>`;
        if(isN&&isT) glyph+=`<path class="record" d="M0 -7L7 0L0 7L-7 0Z"/>`;
        else if(isN) glyph+='<path class="loss" d="M-7 -5H7L0 7Z"/>';
        else if(isT) glyph+=`<circle class="actual" r="${size}"/>`;
        if(blocked) glyph+='<path d="M-4 -4L4 4M4 -4L-4 4" class="failed"/>';
        const title=`Height ${F(r.h)}, n = ${F(n)}. `+
          [isD&&"First possible input",isN&&`First crossing at gap ${F(r.N.gap)}`,isT&&"First exact input",blocked&&"Smaller roots work"].filter(Boolean).join(". ");
        const tags=`transform="translate(${u} ${v})" data-n="${n}"${roles.length?` data-h="${r.h}" data-kinds="${roles.join(" ")}"`:""}`;
        marks+=focusGroup(n,tags,title,glyph);
        const text=k==="3"&&spacing==="events"?"#"+(position(n)+1):axisValue(n);
        const half=text.length*3.65;
        if((!near||k==="4") && (k!=="3"||spacing==="events") && (near||Math.min(prev,next)>2*half+3))
          marks+=label(Math.min(right+15-half,Math.max(left-6,u)),v+(near&&j%2?25:-15),text,"nlabel");
      });
    }
    if(k==="4") {
      const r=rows[0];
      if(events.length>2) {
        const after=x(events[4].n);
        grid+=line(x(events[3].n),92,after,92,"overtake");
        marks+=label((x(events[3].n)+after)/2,111,"+4 … +15","miss");
        marks+=label(width/2,139,"No offset from 4 to 15.");
      } else {
        marks+=label(width/2,97,r.status==="on time"?"First possible = crossing = exact":"One added fourth power is enough.","nlabel");
        marks+=label(width/2,128,r.status==="on time"?"4⁴ + 0 = 256":"0⁴ + 0⁴ + 1⁴ = 1","height");
      }
    } else {
      // Draw no step outside the verified prefix or between disconnected samples.
      const first=BigInt(records[0].gap),range=BigInt(records.at(-1).gap)-first;
      const sy=r=>stepTop+39-Number((BigInt(r.gap)-first)*3200n/range)/100;
      const sx=r=>BigInt(r.n)<base?left:x(r.n);
      grid+=label(0,stepTop+27,"Record","height","start");
      let d="";
      records.forEach((r,j)=>{
        const u=sx(r),v=sy(r);
        d+=j?`H${u}V${v}`:`M${u} ${v}`;
        const text=F(r.gap),start=k==="3"&&j===0;
        const distance=j?u-sx(records[j-1]):Infinity;
        if(distance>text.length*8+9 || j===records.length-1)
          marks+=label(u+(start?7:-7),v-5,text,"win",start?"start":"end");
        if(BigInt(r.n)>=base) marks+=focusGroup(r.n,`transform="translate(${u} ${v})"`,
          `New record ${F(r.gap)} at ${F(r.n)}`,'<circle class="target" r="10"/><circle class="record" r="4"/>');
      });
      if(k==="2") d+=`H${right}`;
      trace=`<path d="${d}" class="steps"/>`;
      if(preset==="squares") {
        const edge=x("400");
        grid+=line(edge,3,edge,height-1,"edge");
        marks+=focusGroup("400",`transform="translate(${edge} ${height-10})"`,"400 is the last input with L = 10",
          '<rect class="target" x="-14" y="-10" width="28" height="20"/>'+label(0,4,"400","edgeText"));
      }
    }
    const selected=x(events[index].n);
    svg.style.height=height+"px";
    svg.innerHTML=grid+trace+line(selected,0,selected,k==="4"?65:height,"cursor")+marks;
    const mode=spacing==="events"?"Equal spacing by event, regardless of input distance.":
      k==="4"?"Linear scale · amount added to the first power.":
      k==="3"?`Linear scale · n from ${F(base)} to ${F(last)}.`:
      "Linear scale · equal distances mean equal changes in input.";
    id("arrivalCaption").textContent=mode+(k==="3"?" Steps join verified records only.":"");
    for(const el of svg.querySelectorAll("[data-event]")) el.setAttribute("aria-pressed",el.dataset.event===String(index));
    for(const b of document.querySelectorAll("[data-spacing]")) b.setAttribute("aria-pressed",b.dataset.spacing===spacing);
  }

  function describeEvent(e) {
    if(e.edge) return e.n==="400"?"Four 10s just reach 400. This is the last input with L = 10.":"Four 10s fall short by 1. L rises to 11, and the record stays at 6.";
    if(e.smaller) return `${F(rows[0].D)}⁴ ${offset(e.n)} also works with roots below ${F(rows[0].D)}. This rules out the target gap.`;
    if(e.crossing) {
      const passed=rows.filter(r=>r.N.n===e.n&&r.status==="overtaken").map(r=>F(r.h));
      if(passed.length) return `Gap ${F(e.g)} sets a record. It crosses ${passed.join(" and ")} before ${passed.length===1?"that exact gap occurs":"either exact gap occurs"}.`;
      const r=rows.find(a=>a.N.n===e.n);
      if(!r) return `Gap ${F(e.g)} beats all earlier gaps. This is the new record.`;
      const delay=BigInt(e.n)-BigInt(r.earliest);
      return delay?`Gap ${F(e.g)} sets a record ${F(delay)} ${delay===1n?"unit":"units"} after the first possible input.`:
        `Gap ${F(e.g)} sets a record at the first possible input. All three markers coincide.`;
    }
    if(e.possible) return `${F(e.possible.D)}${sup[k]} is the first possible input for gap ${F(e.possible.h)}. ${e.exact?`Smaller roots give gap ${F(e.g)} instead.`:"The pure power can be made with smaller roots. Its exact minimum is not supplied."}`;
    const earlier=records.filter(r=>compare(r.n,e.n)<0).at(-1);
    return `Gap ${F(e.g)} appears for the first time. The record ${k==="2"?"is":"is at least"} ${F(earlier.gap)}, so this cannot beat it.`;
  }
  // Stack frames in one grid cell. Long equations reserve space before playback.
  function frame(e,prev) {
    const {n,roots,L,M,g}=e;
    const change=(x,prior)=>prev&&x!==prior?`<mark>${F(x)}</mark>`:F(x);
    const tone=e.crossing?"gold":e.smaller?"red":e.possible?"cyan":"green";
    const tag=e.crossing?"New record":e.smaller?"Blocked":e.possible?"First possible":e.edge?"Lower bound":"Late exact";
    const op=e.exact?"=":"≤";
    return `<div class="arrivalFrame" data-n="${n}"><div class="row"><h2>n = ${F(n)}</h2><span class="${tone}">${tag}</span></div>
      <p>${describeEvent(e)}</p>
      <div class="arrivalSum"><div>${rootSum(roots,k)}</div>
        <div>= ${roots.map(x=>F(power(x,k))).join(" + ")}</div>
        <div>= <strong>${F(n)}</strong></div></div>
      <div class="lineitem"><span>${e.exact?"Smallest possible maximum":"Upper bound on M"}</span><strong>M ${op} ${change(M,prev?.M)}</strong></div>
      <div class="lineitem"><span>Equal-share lower bound</span><strong>L = ${change(L,prev?.L)}</strong></div>
      <div class="arrivalInequality">4 × ${F(L-1n)}${sup[k]} &lt; ${F(n)} ≤ 4 × ${F(L)}${sup[k]}</div>
      <div class="equation"><span>Gap <b>M − L</b></span><span class="formula">g ${op} ${F(M)} − ${F(L)} = <b>${F(g)}</b></span></div></div>`;
  }
  function fourthEvidence() {
    const r=rows[0];
    if(r.h==="1") return `<p>Four roots at most 3 cannot make 256. To reach it at least three must be 3, since 2 × 81 + 2 × 16 = 194. The last term would need to be 256 − 3 × 81 = 13, between 1⁴ and 2⁴.</p>`;
    if(events.length>2) return section("Why earlier additions fail",events.filter(e=>e.smaller).map(e=>
      `<details><summary>${offset(e.n)} · ${rootSum(e.roots,k)}</summary>${eq(`${F(r.D)}⁴ ${offset(e.n)} = ${F(e.n)}`)}${expand(e.roots,4)}
      ${eq(`M ≤ ${F(e.M)} &lt; ${F(r.D)}`,`g ≤ ${F(e.M)} − ${F(e.L)} = ${F(e.g)} &lt; ${F(r.h)}`)}</details>`).join("")+
      `<p>To keep ${F(r.D)} as the largest root, the other three fourth powers must supply the addition. With 0 and 1 we can add at most 3. A root of 2 already adds 16. At ${offset(r.T.n)} the ${ref("replay","exact checks")} exclude any smaller maximum.</p>`);
    const blocks=BANDS.find(b=>String(b.h)===r.h).blockers;
    return section("All three eligible roots are blocked",blocks.map(b=>{
      const roots=b.roots.map(BigInt);
      return `<details><summary>${F(b.d)}⁴ = ${rootSum(roots,4)}</summary>${expand(roots,4)}${eq(`M ≤ ${F(roots.at(-1))} &lt; ${F(b.d)}`)}</details>`;
    }).join("")+`<p>At 337,820⁴ + 1 the ${ref("first","first-location check")} rules out all smaller maxima. <button class="link" data-index="0">Inspect the three identities in Blocked powers</button></p>`);
  }
  function table() {
    const cells=rows.map(r=>`<tr><td>${F(r.h)}</td><td>${stepButton(r.earliest)}</td>
      <td><span>${stepButton(r.N.n)}<br>Gap ${F(r.N.gap)}</span></td>
      <td><span>${r.T?stepButton(r.T.n):`${r.T_greater_than?"&gt; "+F(r.T_greater_than)+"<br>":""}First exact input not supplied`}</span></td>
      <td>${r.status}</td></tr>`).join("");
    const extra=k==="3"?section("Selected jumps and a comparison",`<p>These three jumps leave remainder 4 when divided by 9. So does the delayed record at 2,765. The remainder alone cannot predict a skip.</p>`+
      eq(...["2679","2790","3183","2765"].map(h=>{
        const n=BigInt(ARRIVALS.races.find(r=>r.p===k&&r.h===h).N.n);
        return `h = ${F(h)} · ${F(n)} = 9 × ${F(n/9n)} + ${n%9n}`;
      }))+(rows.some(r=>!r.T)?`<p>The saved check for 3,181 excludes exact matches through root 8,605. The exact input for 3,181 remains unknown here.</p>${eq("4 × (8,605 − 3,181)³ = 638,291,460,096","T(3,181) &gt; 638,291,460,096")}`:"")):
      k==="4"?fourthEvidence():"";
    const r=rows[0];
    const comparison=k==="4"?`<section class="arrivalSingle"><h3>Height ${F(r.h)} · ${r.status}</h3>
      <p>First possible input D⁴ &nbsp; ${stepButton(r.earliest)}</p>
      <p>First crossing and exact gap N = T &nbsp; ${stepButton(r.N.n)}</p></section>`:
      `<table class="arrivalTable"><thead><tr><th>Height</th><th>Possible Dᵖ</th><th>Crossing N</th><th>Exact T</th><th>Outcome</th></tr></thead><tbody>${cells}</tbody></table>`;
    return `<p>Choose an input to see its calculation. The hollow ring marks the first possible input. A gold diamond combines crossing and exact arrival.${rows.some(a=>a.status==="overtaken")?" A red triangle shares its input with the record that overtook it.":""}</p>
      ${comparison}
      ${section("Step through the inputs",`<div class="samples">${events.map(e=>stepButton(e.n,axisValue(e.n))).join("")}</div>`)}
      ${extra}<p>${localNotes("arrivals","Evidence and limits")} · ${localNotes("arrivalData","Saved inputs")}</p>`;
  }
  function math() {
    const e=events[index], {roots,n,M,L,g}=e;
    const r=e.possible||rows.find(a=>a.T?.n===n);
    const reason=e.exact?"The saved check gives the smallest possible largest root M for this input.":
      e.smaller?"These four smaller roots give an upper bound on M. A still smaller maximum would make the gap even smaller.":
      `This tuple shows the pure power. The first crossing is later, so the gap here is strictly below ${F(e.possible.h)}. That forces M below ${F(e.possible.D)}. The minimizing tuple is not supplied.`;
    let first="";
    if(r) {
      const d=BigInt(r.D),h=BigInt(r.h),l=d-h;
      first=section(`Why start at ${F(r.D)}${sup[k]}?`,`<p>With largest root d, the smallest possible sum is d${sup[k]}. Larger sums can only increase L. So the gap is at most d minus the lower bound at d${sup[k]}. This upper bound never falls as d increases.</p>
        ${eq(`${F(d-1n)}${sup[k]} = ${F(power(d-1n,k))} &gt; 4 × ${F(l-1n)}${sup[k]} = ${F(4n*power(l-1n,k))}`,
          `At ${F(d-1n)}, gap ≤ ${F(d-1n)} − ${F(l)} = ${F(h-1n)}`,
          `${F(d)}${sup[k]} = ${F(r.earliest)} ≤ 4 × ${F(l)}${sup[k]} = ${F(4n*power(l,k))}`,
          `At ${F(d)}, the upper bound is ${F(d)} − ${F(l)} = ${F(h)}`)}
        <p>Reaching that upper bound requires the largest root to be necessary.</p>
        ${eq(`Crossing − earliest possible = ${F(r.N.n)} − ${F(r.earliest)} = ${F(BigInt(r.N.n)-BigInt(r.earliest))}`,
          r.T?`Exact − crossing = ${F(r.T.n)} − ${F(r.N.n)} = ${F(BigInt(r.T.n)-BigInt(r.N.n))}`:
            `${r.T_greater_than?"T("+F(h)+") &gt; "+F(r.T_greater_than)+". ":""}First exact input not supplied.`)}`);
    }
    return `<p>${describeEvent(e)}</p>`+
      section("1. Add the powers",expand(roots,k==="2"?2:k==="3"?3:4))+
      section("2. Find L",`<p>Try four copies of the same power. The first root that gives enough room for the sum is L.</p>`+
        eq(...[L-1n,L].map(x=>`4 × ${F(x)}${sup[k]} = 4 × ${F(power(x,k))} = ${F(4n*power(x,k))} ${x<L?"&lt;":"≥"} ${F(n)}`)))+
      section("3. Compare M and L",`<p>${reason}</p>`+eq(`M ${e.exact?"=":"≤"} ${F(M)}`,`g ${e.exact?"=":"≤"} ${F(M)} − ${F(L)} = ${F(g)}`))+
      first+(k==="4"?fourthEvidence():"")+
      `<p>${openBtn("arrivalTable","Compare the arrivals")} · ${k==="2"?ref("squares","Square records"):k==="3"?localNotes("arrivals","Verified cubic windows"):ref("replay","Quartic verification programs")}</p>`;
  }

  function pause() {
    clearInterval(timer);
    timer=null;
    const play=id("arrivalPlay");
    if(play) { play.textContent="Play"; play.setAttribute("aria-pressed","false"); }
  }
  function toggle() {
    if(timer!==null) return pause();
    if(events.length===1) return;
    if(index===events.length-1) select(0);
    id("arrivalPlay").textContent="Pause";
    id("arrivalPlay").setAttribute("aria-pressed","true");
    timer=setInterval(()=>select(index+1,true),2800);
  }
  function select(i,auto=false) {
    if(!auto || i===events.length-1) pause();
    if(!events[i]) return;
    index=i;
    const plot=id("arrivalPlot");
    const focus=plot?.contains(document.activeElement);
    draw();
    id("arrivalReadout")?.removeAttribute("id");
    document.querySelectorAll(".arrivalFrame")[i].id="arrivalReadout";
    id("announce").textContent=`Input ${F(events[i].n)}. ${describeEvent(events[i])}`;
    if(focus) plot.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    id("arrivalRange").value=index;
    id("arrivalRange").setAttribute("aria-valuetext",`Input ${F(events[i].n)}`);
    id("arrivalCount").textContent=`${i+1} / ${events.length}`;
    id("arrivalBack").disabled=!index;
    id("arrivalNext").disabled=index===events.length-1;
    id("arrivalPlay").disabled=id("arrivalRestart").disabled=events.length===1;
  }
  document.addEventListener("click",event=>{
    if(!id("arrivals")) return;
    const btn=event.target.closest("[data-event],[data-spacing],button");
    if(!btn||btn.disabled) return;
    if(btn.dataset.event!==undefined) {
      if(work.open) work.close();
      select(parseInt(btn.dataset.event,10));
    } else if(btn.dataset.spacing) {
      spacing=btn.dataset.spacing;
      pause();draw();
    } else if(btn.id==="arrivalRestart") select(0);
    else if(btn.id==="arrivalBack") select(index-1);
    else if(btn.id==="arrivalNext") select(index+1);
    else if(btn.id==="arrivalPlay") toggle();
  });
  document.addEventListener("change",event=>{
    if(event.target.id!=="arrivalPreset") return;
    preset=event.target.value;
    spacing=presets[preset][0]==="3"?"events":"linear";
    index=0;
    render();
  });
  document.addEventListener("input",event=>{
    if(event.target.id==="arrivalRange") select(event.target.valueAsNumber);
  });
  document.addEventListener("keydown",event=>{
    if(!id("arrivals")||work.open||event.altKey||event.metaKey||event.ctrlKey||event.target.matches("select,input")) return;
    const dest={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:events.length-1}[event.key];
    if(dest!==undefined) {event.preventDefault();select(dest);}
    else if([" ","Enter"].includes(event.key)&&event.target.matches("#arrivalPlot [data-event]")) {
      event.preventDefault();select(parseInt(event.target.dataset.event,10));
    } else if(event.key===" "&&!event.target.closest("button,a")) {event.preventDefault();toggle();}
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
  window.addEventListener("resize",draw);
  return {view, mount:()=>select(index), pause, math, table};
})();
