export function createSculpture(canvas, state) {
  const ctx=canvas.getContext('2d'); if(!ctx)return {redraw(){}};
  let w=0,h=0,dpr=1,angle=-.4,tilt=.25,px=0,py=0,drag=null,visible=true,last=0,id=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const resize=()=>{const r=canvas.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);draw(0);};
  const rotate=(p)=>{let [x,y,z]=p;const cy=Math.cos(angle),sy=Math.sin(angle),cx=Math.cos(.75+tilt),sx=Math.sin(.75+tilt);[x,z]=[x*cy+z*sy,-x*sy+z*cy];[y,z]=[y*cx-z*sx,y*sx+z*cx];const cz=Math.cos(-.34),sz=Math.sin(-.34);return [x*cz-y*sz,x*sz+y*cz,z];};
  const project=p=>{const k=900/(900-p[2]);const s=Math.min(w,h)/530;return [w*.5+p[0]*s*k,h*.48+p[1]*s*k];};
  function point(t,u){const twist=t*1.5;const radius=158+u*78*Math.cos(twist);return [radius*Math.cos(t),radius*Math.sin(t),u*78*Math.sin(twist)];}
  function draw(dt){if(!w||!h)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const light=state.mode==='intelligence';const faces=[];const count=w<450?76:110;
    const shadow=ctx.createRadialGradient(w*.52,h*.89,0,w*.52,h*.89,w*.27);shadow.addColorStop(0,light?'#00000032':'#000000aa');shadow.addColorStop(1,'#00000000');ctx.save();ctx.translate(0,h*.73);ctx.scale(1,.22);ctx.fillStyle=shadow;ctx.fillRect(0,-h*2,w,h*4);ctx.restore();
    for(let i=0;i<count;i++){const t=i/count*Math.PI*2;const a=t-.018,b=t+.018;for(let j=0;j<5;j++){const u=-1+j*.4,v=u+.4;const pts=[rotate(point(a,u)),rotate(point(b,u)),rotate(point(b,v)),rotate(point(a,v))];const A=pts[1].map((n,k)=>n-pts[0][k]),B=pts[3].map((n,k)=>n-pts[0][k]);const N=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]],len=Math.hypot(...N)||1;const diffuse=Math.abs((N[0]*-.35+N[1]*-.65+N[2]*.7)/len);const spec=Math.pow(diffuse,8);const c=light?Math.round(22+diffuse*49+spec*75):Math.round(38+diffuse*150+spec*58);faces.push({pts,z:pts.reduce((s,p)=>s+p[2],0)/4,c});}}
    faces.sort((a,b)=>a.z-b.z);for(const f of faces){ctx.beginPath();f.pts.forEach((p,i)=>{const q=project(p);i?ctx.lineTo(...q):ctx.moveTo(...q);});ctx.closePath();ctx.fillStyle=`rgb(${f.c},${f.c},${f.c})`;ctx.fill();ctx.strokeStyle=light?'#ffffff12':'#00000032';ctx.lineWidth=.55;ctx.stroke();}
  }
  function tick(now){id=0;const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!state.paused&&!reduced.matches&&!drag){angle+=dt*.15;tilt+=(py*.22-tilt)*.035;}draw(dt);if(visible&&!document.hidden&&!state.paused&&!reduced.matches)id=requestAnimationFrame(tick);}
  function sync(){cancelAnimationFrame(id);id=0;last=0;draw(0);if(visible&&!document.hidden&&!state.paused&&!reduced.matches)id=requestAnimationFrame(tick);}
  const observer=new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync();});observer.observe(canvas);
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,angle,tilt};canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();px=(e.clientX-r.left)/w-.5;py=(e.clientY-r.top)/h-.5;if(drag){angle=drag.angle+(e.clientX-drag.x)*.009;tilt=drag.tilt+(e.clientY-drag.y)*.004;draw(0);}});
  const end=()=>{drag=null;sync();};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
  document.getElementById('turn-sculpture').addEventListener('click',()=>{angle+=.5;draw(0);});
  document.addEventListener('visibilitychange',sync);document.addEventListener('portfolio:motion',sync);document.addEventListener('portfolio:mode',sync);reduced.addEventListener('change',sync);const ro=new ResizeObserver(resize);ro.observe(canvas);resize();sync();
  addEventListener('pagehide',()=>{cancelAnimationFrame(id);observer.disconnect();ro.disconnect();});return {redraw:sync};
}
