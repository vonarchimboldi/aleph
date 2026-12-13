function frame(canvas, domain, ratio=.625, minimumHeight=260) {
  const ctx=canvas.getContext("2d");
  const w=canvas.clientWidth || canvas.width;
  const h=Math.max(minimumHeight,Math.round(w*ratio));
  const scale=Math.min(window.devicePixelRatio||1,2);
  const pixelsWide=Math.round(w*scale), pixelsHigh=Math.round(h*scale);
  if(canvas.width!==pixelsWide) canvas.width=pixelsWide;
  if(canvas.height!==pixelsHigh) canvas.height=pixelsHigh;
  canvas.style.height=h+"px";
  ctx.setTransform(scale,0,0,scale,0,0);
  const left = 60, right = w-19, top = 17, bottom = h-54;
  const [xmin,xmax,ymin,ymax]=domain;
  return {ctx,w,h,left,right,top,bottom,xmin,xmax,ymin,ymax,
    px:x=>left+(x-xmin)/(xmax-xmin)*(right-left),
    py:y=>bottom-(y-ymin)/(ymax-ymin)*(bottom-top),
    ux:x=>xmin+(x-left)/(right-left)*(xmax-xmin),
    uy:y=>ymin+(bottom-y)/(bottom-top)*(ymax-ymin)};
}

function axes(graph, xTicks, yTicks, labels) {
  const {ctx,left,right,top,bottom,px,py}=graph;
  ctx.font="14px system-ui";
  ctx.fillStyle="#36584e";
  ctx.strokeStyle="#ccdbd0";
  ctx.lineWidth=1;
  ctx.textAlign="center";
  for (const x of xTicks) {
    ctx.beginPath(); ctx.moveTo(px(x),top); ctx.lineTo(px(x),bottom); ctx.stroke();
    ctx.fillText(String(x),px(x),bottom+22);
  }
  ctx.textAlign="right";
  for (const y of yTicks) {
    ctx.beginPath(); ctx.moveTo(left,py(y)); ctx.lineTo(right,py(y)); ctx.stroke();
    ctx.fillText(String(y),left-9,py(y)+5);
  }
  ctx.strokeStyle="#6f8b81";
  ctx.strokeRect(left,top,right-left,bottom-top);
  ctx.textAlign="center";
  ctx.fillText(labels[0],(left+right)/2,bottom+46);
  ctx.save();
  ctx.translate(19,(top+bottom)/2);
  ctx.rotate(-Math.PI/2);
  ctx.fillText(labels[1],0,0);
  ctx.restore();
}

export function flowerChart(canvas,{domain,xTicks,yTicks,labels,predict,threshold=.5,rows,line,probe,showRegions=true}) {
  const graph=frame(canvas,domain);
  const {ctx,w,h,left,right,top,bottom,px,py,ux,uy}=graph;
  ctx.clearRect(0,0,w,h);
  if (showRegions) {
    const size=8;
    for (let py=top;py<bottom;py+=size) {
      for (let px=left;px<right;px+=size) {
        const p=predict([ux(px+size/2),uy(py+size/2)]);
        ctx.fillStyle=p>=threshold?"#e4f3ec":"#faecdf";
        ctx.fillRect(px,py,Math.min(size,right-px),Math.min(size,bottom-py));
      }
    }
  }
  axes(graph,xTicks,yTicks,labels);
  ctx.save();
  ctx.beginPath(); ctx.rect(left,top,right-left,bottom-top); ctx.clip();
  if (line) {
    const segments=Array.isArray(line[0][0]) ? line : [line];
    ctx.strokeStyle="#174d45";
    ctx.lineWidth=2.8;
    ctx.setLineDash([8,6]);
    for (const [from,to] of segments) {
      ctx.beginPath();
      ctx.moveTo(px(from[0]),py(from[1]));
      ctx.lineTo(px(to[0]),py(to[1]));
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  for (const row of rows) {
    const x=px(row.x[0]),y=py(row.x[1]), r=row.holdout?7.5:5.5;
    ctx.beginPath();
    if (row.y===1) {
      ctx.moveTo(x,y-r); ctx.lineTo(x+r,y); ctx.lineTo(x,y+r); ctx.lineTo(x-r,y); ctx.closePath();
      ctx.fillStyle="#17685c"; ctx.strokeStyle="#124a40";
    } else {
      ctx.arc(x,y,r,0,2*Math.PI);
      ctx.fillStyle="#f0a680"; ctx.strokeStyle="#953b1e";
    }
    if (row.holdout) {
      ctx.fillStyle="#fffefb";
      ctx.lineWidth=2.8;
    } else ctx.lineWidth=1.15;
    ctx.fill(); ctx.stroke();
  }
  if (probe) {
    const x=px(probe[0]),y=py(probe[1]);
    ctx.strokeStyle="#242d50";
    ctx.lineWidth=2.2;
    ctx.beginPath(); ctx.arc(x,y,9,0,2*Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x-4,y); ctx.lineTo(x+4,y); ctx.moveTo(x,y-4); ctx.lineTo(x,y+4); ctx.stroke();
  }
  ctx.restore();
}

export function lossChart(canvas, history) {
  const total=Math.max(history.length-1,1);
  const max=history.reduce((largest,loss)=>Math.max(largest,loss),.72)*1.04;
  const graph=frame(canvas,[0,total,0,max],.37,155);
  const {ctx,w,h,px,py}=graph;
  ctx.clearRect(0,0,w,h);
  const xTicks=total>3 ? [0,Math.round(total/2),total] : [0,total];
  const yTicks=[0,Number((max/2).toFixed(2)),Number(max.toFixed(2))].filter(tick=>tick<=max);
  axes(graph,xTicks,yTicks,["Gradient updates","Log loss"]);
  ctx.strokeStyle="#17685c";
  ctx.lineWidth=3;
  ctx.beginPath();
  for (let i=0;i<history.length;i++) {
    if(i===0) ctx.moveTo(px(i),py(history[i]));
    else ctx.lineTo(px(i),py(history[i]));
  }
  ctx.stroke();
  ctx.fillStyle="#17685c";
  ctx.beginPath();ctx.arc(px(history.length-1),py(history.at(-1)),4.5,0,2*Math.PI);ctx.fill();
}
