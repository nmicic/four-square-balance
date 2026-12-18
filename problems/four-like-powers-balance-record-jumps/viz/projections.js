
"use strict";

// Coordinates keep their colors as the other coordinate changes.
const axisColors=["#fa9890","#91e2ac","#8fbfff","#cfabff"];
const projections=[3,2,1,0].map(drop=>{
  const keep=[0,1,2,3].filter(i=>i!==drop);
  return {drop,keep,axes:keep.map(i=>"xyzw"[i]).join(""),triple:r=>keep.map(i=>r[i])};
});
function projectionGrid() {
  return `<div id="projections" role="group" aria-label="Four synchronized views of one sum">
    ${projections.map(({keep,axes},i)=>`<div class="projection">
      <div class="projectionLabel"><b>${keep.map(j=>`<span style="color:${axisColors[j]}">${"xyzw"[j]}</span>`).join(" ")}</b>
      <span class="triple"></span><span class="omitted"></span></div>
      <canvas data-axes="${axes}" tabindex="${i===0?0:-1}"></canvas></div>`).join("")}</div>
    <div class="projectionKey legend">
      <span><i class="selectedDot"></i>Selected</span><span><i class="bestDot"></i>Best</span>
      <span><i class="otherDot"></i>Other</span><span><i class="idealDot"></i>Equal share</span>
      <button class="link" data-open="geometry" id="solutionCount"></button>
    </div>`;
}

// Signed copies are for plotting |x|^p + |y|^p + |z|^p + |w|^p only.
// The common projected cloud is invariant under permutation of the four axes.
// Generate its unique triples just once per sum. Each choice keeps 3 of 4 slots.
function projectedCopies(reps) {
  const dots=new Map();
  for(const roots of reps) {
    function append(prefix,remaining) {
      if(prefix.length===3) {
        dots.set(prefix.join(),{values:prefix,best:roots[3]===reps[0][3]});
        return;
      }
      remaining.forEach((v,i)=>{
        if(i>0 && v===remaining[i-1]) return;
        const rest=remaining.filter((_,j)=>i!==j);
        append([...prefix,v],rest);
        if(v) append([...prefix,-v],rest);
      });
    }
    append([],roots);
  }
  return [...dots.values()];
}

const projectionStart={yaw:-.62,pitch:.42};
let projectionCamera={...projectionStart};
function resetProjections() {
  projectionCamera={...projectionStart};
  drawShapes();
}
function expandProjections() {
  const modal=document.getElementById("expandedPlot");
  if(modal.open) return modal.close();
  const slot=modal.parentElement, plot=slot.querySelector(".plot");
  const button=document.getElementById("expandPlot");
  slot.style.height=slot.getBoundingClientRect().height+"px";
  modal.append(plot);
  button.textContent="Collapse";
  modal.onclose=()=>{
    modal.before(plot);
    slot.style.height="";
    button.textContent="Expand";
    button.focus({preventScroll:true});
    drawShapes();
  };
  modal.showModal();
  button.focus({preventScroll:true});
  drawShapes();
}
function drawProjections(row,k,mirrored) {
  const {n,r,reps}=row, radius=Number(n)**(1/k), ideal=4**(-1/k);
  document.getElementById("projectionTitle").textContent=rootSum(r,k)+" = "+fmt(n);
  const copies=mirrored?projectedCopies(reps):null;
  const panels=projections.map(({keep,drop,axes,triple})=>{
    const canvas=document.querySelector(`#projections [data-axes="${axes}"]`);
    const host=canvas.parentElement, selected=triple(r);
    const hidden=`Hide ${"xyzw"[drop]} = ${r[drop]}`;
    canvas.dataset.triple=selected.join();
    host.querySelector(".triple").textContent=`(${selected.join(", ")})`;
    host.querySelector(".omitted").textContent=hidden;
    canvas.setAttribute("aria-label",`${hidden}. ${axes.split("").join(", ")} are ${selected.join(", ")}. Sum ${fmt(n)}. Arrow keys rotate all views. Home resets. Brackets change the sum.`);
    const {width:w,height:h}=canvas.getBoundingClientRect(), ratio=window.devicePixelRatio||1;
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
    const ctx=canvas.getContext("2d");
    ctx.scale(ratio,ratio);
    const cloud=copies||reps.map(roots=>({values:triple(roots),best:roots[3]===r[3]}));
    return {canvas,ctx,w,h,keep,selected,cloud};
  });
  document.getElementById("solutionCount").textContent=`${reps.length} ${reps.length===1?"solution":"solutions"}`;

  // In each panel a projected point lies in the 3D unit p-ball.
  // Show three perpendicular sections of its boundary through the origin.
  const rings=[0,1,2].map(axis=>Array.from({length:97},(_,i)=>{
    const angle=Math.PI*i/48, a=Math.cos(angle), b=Math.sin(angle);
    const scale=(Math.abs(a)**k+Math.abs(b)**k)**(-1/k);
    const v=[a*scale,b*scale]; v.splice(axis,0,0);
    return v;
  }));
  function paint() {
    const {yaw,pitch}=projectionCamera;
    const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(pitch),v=Math.sin(pitch);
    // Exact support of the unit p-ball in each screen direction.
    const q=k/(k-1);
    const extent=axis=>axis.reduce((sum,x)=>sum+Math.abs(x)**q,0)**(1/q);
    const width=extent([c,0,-s]), height=extent([s*v,-u,c*v]);
    // Digit widths can vary between labels. Use the tightest panel for all four.
    const zoom=Math.min(...panels.map(({w,h})=>Math.min((w-26)/(2*width),(h-24)/(2*height))));
    for(const {ctx,w,h,keep,selected,cloud} of panels) {
      const project=([x,y,z],scale=1)=>{
        const depth=x*s+z*c;
        return [w/2+zoom*(x*c-z*s)*scale,h/2+zoom*(depth*v-y*u)*scale,(y*v+depth*u)*scale];
      };
      function path(pts,color,size=1) {
        ctx.beginPath();
        pts.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));
        ctx.lineWidth=size; ctx.strokeStyle=color; ctx.stroke();
      }
      function dot([x,y],size,color) {
        ctx.beginPath();ctx.arc(x,y,size,0,Math.PI*2);
        ctx.fillStyle=color;ctx.fill();
      }
      ctx.clearRect(0,0,w,h);
      rings.forEach(ring=>path(ring.map(x=>project(x)),"#314351"));
      const origin=project([0,0,0]);
      const labels=keep.map((id,i)=>{
        const unit=[0,0,0];unit[i]=1;
        const end=project(unit);
        path([project(unit,-1),end],axisColors[id]+"68");
        return {id,end};
      });
      const guide=project([ideal,ideal,ideal]);
      ctx.setLineDash([3,3]);
      path([origin,guide],"#ffc375a8");
      ctx.setLineDash([]);
      // The omitted sign doesn't affect the projected triple.
      for(let bits=0;bits<(mirrored?8:1);bits++) {
        const [x,y]=project([1,2,4].map(mask=>(mask&bits)?-ideal:ideal));
        path([[x,y-3],[x+3,y],[x,y+3],[x-3,y],[x,y-3]],"#ffc375",1.3);
      }
      const dense=cloud.length>600;
      const markerScale=Math.min(1.7,Math.max(1,zoom/76));
      for(const {values,best} of cloud) {
        const point=project(values,1/radius);
        const depth=Math.max(0,Math.min(1,.5+point[2]*.36));
        ctx.globalAlpha=mirrored ? (.23+.59*depth)*(dense ? .73 : 1) : .94;
        const size=mirrored ? (dense ? .68 : 1)+depth*(dense ? .72 : 1.04) : 3;
        dot(point,size*markerScale,best?"#ebf3ff":"#ff8c82");
      }
      ctx.globalAlpha=1;
      // Follow the ordered solution, one remaining coordinate at a time.
      let from=origin;
      const coords=[0,0,0];
      keep.forEach((id,j)=>{
        coords[j]=selected[j];
        const to=project(coords,1/radius);
        path([from,to],"#0a0e14db",3.4);
        path([from,to],axisColors[id],1.9);
        from=to;
      });
      dot(from,7.8,"#0b171c");
      dot(from,6.6,"#63d7e5");
      dot(from,4.7,"#0b171c");
      dot(from,2.4,"#fff");
      ctx.font="bold 12px ui-monospace,Menlo,monospace";
      ctx.textAlign="center";ctx.textBaseline="middle";
      for(const {id,end} of labels) {
        const dx=end[0]-origin[0], dy=end[1]-origin[1];
        const length=Math.hypot(dx,dy);
        if(length<8) continue;
        let x=end[0]+dx/length*8,y=end[1]+dy/length*8;
        if(Math.hypot(x-from[0],y-from[1])<15) {
          x=origin[0]-dx*(1+8/length);
          y=origin[1]-dy*(1+8/length);
        }
        ctx.lineWidth=3;ctx.strokeStyle="#10161a";ctx.fillStyle=axisColors[id];
        ctx.strokeText("xyzw"[id],x,y);ctx.fillText("xyzw"[id],x,y);
      }
    }
  }

  let drag=null;
  for(const {canvas} of panels) {
    canvas.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0) return;
      canvas.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,...projectionCamera};
    };
    canvas.onpointermove=e=>{
      if(!drag||!canvas.hasPointerCapture(e.pointerId)) return;
      projectionCamera.yaw=drag.yaw-(e.clientX-drag.x)*.012;
      projectionCamera.pitch=drag.pitch+(e.clientY-drag.y)*.012;
      paint();
    };
    canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;};
    canvas.onkeydown=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey) return;
      const step=Math.PI/24;
      if(e.key==="ArrowLeft") projectionCamera.yaw+=step;
      else if(e.key==="ArrowRight") projectionCamera.yaw-=step;
      else if(e.key==="ArrowUp") projectionCamera.pitch-=step;
      else if(e.key==="ArrowDown") projectionCamera.pitch+=step;
      else if(e.key==="Home") projectionCamera={...projectionStart};
      else if(e.key==="[" || e.key==="]") {
        e.preventDefault();
        const i=selection[p]+(e.key==="["?-1:1);
        if(shapeRows()[i]) selectShape(i);
        return;
      } else return;
      e.preventDefault();paint();
    };
  }
  paint();
}

