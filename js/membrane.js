// Browser snapshots preserve the old page while an organic contour reveals the new one.
function contour(t,w,h,reverse){
 const e=t*t*(3-2*t),amp=Math.sin(Math.PI*t)*Math.min(w*.13,170),points=[];
 const boundary=y=>{const n=y/h;let wave=.25*Math.sin(n*19+t*8)+.15*Math.sin(n*41-t*11);for(let i=0;i<7;i++){const centre=((i*.618+.12)%1);const width=.018+(i%3)*.008;wave+=(.45+(i%4)*.17)*Math.exp(-(((n-centre)/width)**2))*Math.sin(i*2+t*4);}return -w*.8+e*w*2.6+(n-.5)*w*.6+wave*amp;};
 for(let i=0;i<=64;i++){const y=-h*.2+i/64*h*1.4;let x=boundary(y);if(reverse)x=w-x;points.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`);}
 const side=reverse?w*2:-w;return `polygon(${side}px ${-h}px,${points.join(',')},${side}px ${h*2}px)`;
}
export async function transitionMode(next,apply,{reduced=false}={}){
 if(reduced){apply();return;}
 if(document.startViewTransition){let applied=false;const root=document.documentElement;root.classList.add('organic-switch');const transition=document.startViewTransition(()=>{apply();applied=true;});let timer;
 try{timer=setTimeout(()=>transition.skipTransition(),2400);await transition.ready;const w=innerWidth,h=innerHeight;const frames=Array.from({length:55},(_,i)=>({clipPath:contour(i/54,w,h,next==='design')}));const animation=root.animate(frames,{duration:1450,easing:'linear',fill:'both',pseudoElement:'::view-transition-new(root)'});await animation.finished;await transition.finished;}catch{transition.skipTransition();await transition.updateCallbackDone.catch(()=>{});if(!applied)apply();}finally{clearTimeout(timer);root.classList.remove('organic-switch');}return;}
 // Older browsers still get a directional membrane instead of a circular cut.
 const overlay=document.getElementById('membrane'),ctx=overlay.getContext('2d');if(!ctx){apply();return;}
 const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,1.5);overlay.width=w*dpr;overlay.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);overlay.hidden=false;const color=next==='intelligence'?'#f7f7f7':'#101010';let start=0,switched=false;
 await new Promise(resolve=>{const frame=now=>{start||=now;const t=Math.min(1,(now-start)/1250),p=t<.6?t/.6:(1-t)/.4,e=p*p*(3-2*p),edge=-w*.6+e*(w*2.8),amp=Math.sin(Math.PI*p)*w*.08;ctx.clearRect(0,0,w,h);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-w,-h);for(let i=0;i<=80;i++){const y=-h*.2+i/80*h*1.4,n=y/h,x=edge+(n-.5)*w*.6+amp*(Math.sin(n*19+t*8)*.55+Math.sin(n*43-t*11)*.35);ctx.lineTo(x,y);}ctx.lineTo(-w,h*2);ctx.fill();if(t>=.57&&!switched){switched=true;apply();}if(t<1)requestAnimationFrame(frame);else{overlay.hidden=true;resolve();}};requestAnimationFrame(frame);});
}

