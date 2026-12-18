"use strict";

// Orthographic view of the ordered, scale-normalized four-root simplex.
(() => {
  const corners = [[1,1,1,1], [0,1,1,1], [0,0,1,1], [0,0,0,1]];
  const gold = "#ffc375", cyan = "#73e3f0";
  const start = {yaw: -.045, pitch: -1.365};
  let {yaw, pitch} = start;
  let repaint;

  function shape([a,b,c,d]) {
    // The Helmert contrasts remove the equal-roots component. Dividing by
    // the largest root puts all positive multiples at one position.
    const x = (d-c) / (Math.sqrt(2)*d);
    const y = (d+c-2*b) / (Math.sqrt(6)*d);
    const z = (d+c+b-3*a) / (Math.sqrt(12)*d);
    // Fixed orthogonal basis along the two opposite edges and their normal.
    const u = y*Math.sqrt(2/3) + z/Math.sqrt(3);
    const v = -x/Math.SQRT2 - y/Math.sqrt(6) + z/Math.sqrt(3);
    const w = x/Math.SQRT2 - y/Math.sqrt(6) + z/Math.sqrt(3);
    return [u,v,w];
  }

  window.resetShape = () => {
    ({yaw, pitch} = start);
    repaint?.();
  };

  window.drawShape = (canvas, rows, index, line, onPick) => {
    const {width, height} = canvas.getBoundingClientRect();
    if (!width || !height || !rows[index]) return;
    const ctx = canvas.getContext("2d");
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(canvas.width/width, 0, 0, canvas.height/height, 0, 0);
    const compact = width < 400;
    const positions = rows.map(row => shape(row.r));
    const vertices = corners.map(shape);
    const format = i => "n = " + rows[i].n.toLocaleString("en-US");
    let dots, drag = null, hover = -1;
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
    canvas.setAttribute("aria-label", "Rotatable root shapes. " + format(index) +
      ", gap " + rows[index].h + ". Arrow keys rotate. Home resets. " +
      "Left and right brackets select the previous and next inputs.");

    function segment(a,b,stroke,weight=1) {
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.lineTo(b.x,b.y);
      ctx.lineWidth = weight;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }

    function circle(pt,radius,color,ring=false) {
      ctx.beginPath();
      ctx.arc(pt.x,pt.y,radius,0,2*Math.PI);
      if (ring) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.fill();
      }
    }

    function draw() {
      const cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
      const rotate = ([u,v,w]) => {
        const depth = u*sy + w*cy;
        return {x:u*cy-w*sy, y:depth*sp-v*cp, z:v*sp+depth*cp};
      };
      const frame = vertices.map(rotate);
      const limits = axis => {
        const values = frame.map(pt => pt[axis]);
        const lo = Math.min(...values), hi = Math.max(...values);
        return {mid:(hi+lo)/2, size:hi-lo};
      };
      const x = limits("x"), y = limits("y"), z = limits("z");
      const scale = Math.min((width-46)/x.size, (height-50)/y.size);
      function project(pt) {
        return {x:width/2+(pt.x-x.mid)*scale, y:height/2+(pt.y-y.mid)*scale,
                z:.5+(pt.z-z.mid)/z.size};
      }
      const corners2d = frame.map(project);
      dots = positions.map((point,i) => ({...project(rotate(point)),i}));
      const selected = dots[index];
      ctx.fillStyle = "#12161a";
      ctx.fillRect(0,0,width,height);
      for (let i=0; i<4; i++) {
        for (let j=i+1; j<4; j++) {
          const a=corners2d[i], b=corners2d[j];
          segment(a,b,i===0 ? "#57727c" : "#374850",1);
          for (let k=1; k<4; k++) {
            circle({x:a.x+(b.x-a.x)*k/4, y:a.y+(b.y-a.y)*k/4},1.6,"#68838b");
          }
        }
      }

      if (line) {
        for (let j=Math.max(1,index-11); j<=index; j++) {
          ctx.globalAlpha = .85-(index-j)*.06;
          segment(dots[j-1],dots[j],gold,1.4);
        }
        ctx.globalAlpha = 1;
      }
      // Draw the far side first. Recent inputs keep a brighter edge.
      const ordered = dots.slice().sort((a,b) => a.z-b.z);
      for (const pt of ordered) {
        const near = Math.abs(pt.i-index) <= 6;
        const r = (compact ? 1.05 : 1.25) + pt.z*1.35;
        ctx.globalAlpha = near ? .22 : .055;
        circle(pt,2*r,cyan);
        ctx.globalAlpha = near ? .98 : .28+.49*pt.z;
        circle(pt,near ? r+.9 : r,near ? "#b0faff" : cyan);
      }
      ctx.globalAlpha = 1;
      if (hover>=0 && hover!==index) circle(dots[hover],6,"#effcff",true);
      circle(selected,13,"#ffc3752b");
      circle(selected,8.5,gold,true);
      circle(selected,6,"#12161a");
      circle(selected,4.5,gold);

      // Place labels outside the point cloud when possible, while keeping
      // the active input readable even in a narrow or edge-on view.
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const occupied = [{x:selected.x,y:selected.y,w:11,h:11}];
      function label(pt,text,color,primary) {
        ctx.font = (primary ? "600 " : "") + (compact ? "11px" : "12px") +
          " ui-monospace, Menlo, monospace";
        const w = ctx.measureText(text).width/2+5, h=10;
        const sx=pt.x<width/2 ? -1 : 1, sy=pt.y<height/2 ? -1 : 1;
        const offsets = [[sx,0],[0,sy],[-sx,0],[0,-sy],[sx,sy],[-sx,sy],[sx,-sy],[-sx,-sy]];
        for (const [dx,dy] of offsets) {
          const x = Math.max(w,Math.min(width-w,pt.x+dx*(w+12)));
          const y = Math.max(h,Math.min(height-h,pt.y+dy*(h+9)));
          if (Math.abs(x-pt.x)<w+5 && Math.abs(y-pt.y)<h+4) continue;
          if (occupied.some(t => Math.abs(x-t.x)<w+t.w && Math.abs(y-t.y)<h+t.h)) continue;
          ctx.fillStyle = "#12161ae8";
          ctx.fillRect(x-w,y-h,w*2,h*2);
          ctx.fillStyle = color;
          ctx.fillText(text,x,y);
          occupied.push({x,y,w,h});
          return;
        }
      }
      label(selected,format(index),gold,true);
      if (hover>=0 && hover!==index) label(dots[hover],format(hover),cyan,true);
      corners2d.forEach((pt,i) => label(pt,"("+corners[i].join(",")+")","#afc1cb",false));
    }

    function nearest(event) {
      const box = canvas.getBoundingClientRect();
      const x=event.clientX-box.left, y=event.clientY-box.top;
      let distance = event.pointerType==="touch" ? 16 : 9;
      let matches = [];
      for (const pt of dots) {
        const d = Math.hypot(pt.x-x,pt.y-y);
        if (d > distance+1e-6) continue;
        if (d < distance-1e-6) matches=[];
        distance = d;
        matches.push(pt.i);
      }
      // Repeated clicks cycle through proportional shapes at one point.
      return matches.find(i => i>index) ?? matches[0] ?? -1;
    }

    canvas.onpointerdown = e => {
      if (e.button!==0 || !e.isPrimary) return;
      canvas.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,yaw,pitch,moved:false};
      canvas.style.cursor="grabbing";
    };
    canvas.onpointermove = e => {
      if (!e.isPrimary) return;
      if (drag) {
        const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
        if (!drag.moved && Math.hypot(dx,dy)<4) return;
        drag.moved = true;
        yaw=drag.yaw-dx*.009;
        pitch=drag.pitch+dy*.009;
        hover=-1;
        draw();
      } else {
        const hit = nearest(e);
        if (hit===hover) return;
        hover=hit;
        canvas.style.cursor=hover<0 ? "grab" : "pointer";
        draw();
      }
    };
    canvas.onpointerup = e => {
      if (!drag || !e.isPrimary) return;
      const pick = !drag.moved ? nearest(e) : -1;
      drag = null;
      canvas.style.cursor="grab";
      if (pick>=0 && pick!==index) onPick(pick);
    };
    canvas.onlostpointercapture = canvas.onpointercancel = () => {
      drag=null;
      canvas.style.cursor="grab";
    };
    canvas.onpointerleave = () => {
      if (hover>=0) { hover=-1; draw(); }
    };
    canvas.onkeydown = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const step = Math.PI / 24;
      if (e.key==="ArrowLeft") yaw+=step;
      else if (e.key==="ArrowRight") yaw-=step;
      else if (e.key==="ArrowUp") pitch-=step;
      else if (e.key==="ArrowDown") pitch+=step;
      else if (e.key==="Home") ({yaw,pitch}=start);
      else if (e.key==="[" || e.key==="]") {
        e.preventDefault();
        const next = index+(e.key==="[" ? -1 : 1);
        if (rows[next]) {
          onPick(next);
          document.getElementById(canvas.id)?.focus({preventScroll:true});
        }
        return;
      } else return;
      e.preventDefault();
      hover=-1;
      draw();
    };
    repaint = draw;
    draw();
  };
})();
