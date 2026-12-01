import {createRibbon} from './ascii/contact-scenes.js';

const host=document.querySelector('[data-contact-art]');
if(host){
 const section=host.closest('#contact'),stage=section.querySelector('.contact-village-stage');
 const base=document.createElement('canvas'),reveal=document.createElement('canvas');
 base.className='contact-ascii-base';reveal.className='contact-ascii-reveal';
 for(const canvas of [base,reveal]){canvas.setAttribute('aria-hidden','true');host.append(canvas);}
 const ctx=base.getContext('2d'),ink=reveal.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const coarse=matchMedia('(pointer: coarse)');
 const pieces={design:createRibbon(),intelligence:null};
 let mode,visible=false,paused=false,width=0,height=0,dpr=1,raf=0,last=0,time=0,disposed=false;
 let pointer={x:0,y:0,on:false},trail=[],lastPointer=0,words=[],rings=null;
 const pause=section.querySelector('[data-contact-pause]');
 function syncMode(){mode=document.documentElement.dataset.mode==='intelligence'?'intelligence':'design';host.dataset.art=mode==='design'?'folded-ribbon':'typography-vortex';host.dataset.frame='0';trail=[];syncRings();draw();}
 function size(){const box=stage.getBoundingClientRect();width=box.width;height=box.height;trail=[];
  words=[...section.querySelectorAll('[data-contact-word]')].map(line=>{
   const rect=line.getBoundingClientRect(),style=getComputedStyle(line);
   ctx.font=style.font;ctx.textBaseline='alphabetic';const metrics=ctx.measureText(line.textContent);
   const ascent=metrics.fontBoundingBoxAscent||parseFloat(style.fontSize)*.8;
   const descent=metrics.fontBoundingBoxDescent||parseFloat(style.fontSize)*.2;
   return {text:line.textContent,font:style.font,spacing:style.letterSpacing,x:rect.left-box.left,y:rect.top-box.top+(rect.height-ascent-descent)/2+ascent};
  });dpr=Math.min(devicePixelRatio||1,2);for(const canvas of [base,reveal]){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}draw();}
 function art(context,frame,color=false){
  const {meta}=pieces[mode],lines=frame.text.split('\n'),colors=frame.color.split('\n');
  // Tall monospace cells preserve the source pieces' original 3D proportions.
  const cell=Math.min(width*(width<700?.92:.55)/meta.cols,height*(width<700?.48:.86)/(meta.rows*1.85));
  const left=width*(width<700?.5:.74)-meta.cols*cell/2;
  const top=height*(width<700?.70:.51)-meta.rows*cell*1.85/2;
  context.font=`${cell*1.6}px ui-monospace, SFMono-Regular, Consolas, monospace`;
  context.textBaseline='top';context.letterSpacing='0px';
  for(let y=0;y<meta.rows;y++)for(let x=0;x<meta.cols;x++){
   const char=lines[y]?.[x];if(!char||char===' ')continue;
   const source=meta.palette[colors[y]?.[x]]||'#808080';
   if(color){
    const r=parseInt(source.slice(1,3),16),g=parseInt(source.slice(3,5),16),b=parseInt(source.slice(5,7),16);
    const brightness=Math.max(r,g,b)/255;
    // A single pigment family per portfolio, retaining the source's lighting.
    context.fillStyle=mode==='design'?`hsl(${76+brightness*9} 92% ${14+brightness*64}%)`:`hsl(${196+brightness*22} 96% ${12+brightness*72}%)`;
    context.globalAlpha=.55+brightness*.45;
   }else{
    context.fillStyle=mode==='design'?'#d8dfcc':'#25394a';
    const brightness=Math.max(...[1,3,5].map(i=>parseInt(source.slice(i,i+2),16)))/255;
    context.globalAlpha=.24+brightness*.65;
   }
   context.fillText(char,left+x*cell,top+y*cell*1.85);
  }
  context.globalAlpha=1;
 }
 function blot(context,x,y,r,seed){
  context.beginPath();
  for(let i=0;i<=180;i++){
   const a=i/180*Math.PI*2;
   const warp=a+.13*Math.sin(a*7+seed);
   const reach=1+.12*Math.sin(a*3+seed)+.045*Math.sin(warp*11-seed)+.018*Math.sin(warp*29+seed);
   const radius=r*reach,px=x+Math.cos(a)*radius,py=y+Math.sin(a)*radius;
   if(i===0)context.moveTo(px,py);else context.lineTo(px,py);
  }
  context.closePath();context.fill();
 }
 function draw(){
  if(!width||!mode||disposed)return;
  const frame=mode==='design'?pieces.design.draw(reduced.matches?2.6:time*.55+2.6):null;
  for(const c of [ctx,ink]){c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,width,height);}
  if(frame)art(ctx,frame);
  // The mask is empty at rest. Color follows only the visitor's actual trail.
  ink.fillStyle=mode==='design'?'#050604':'#eef1f6';
  for(const drop of trail)blot(ink,drop.x,drop.y,drop.r*drop.life,drop.seed);
  ink.globalCompositeOperation='source-in';
  // Paint an opaque pigment bed so the reveal cuts across the headline like the reference.
  ink.fillRect(0,0,width,height);
  ink.globalCompositeOperation='source-atop';
  const pigment=ink.createLinearGradient(0,height*.2,width,height*.8);
  pigment.addColorStop(0,mode==='design'?'#caff61':'#47baff');
  pigment.addColorStop(.52,mode==='design'?'#efffc2':'#b7e7ff');
  pigment.addColorStop(1,mode==='design'?'#79c923':'#4169fa');
  ink.fillStyle=pigment;ink.textBaseline='alphabetic';
  for(const word of words){ink.font=word.font;ink.letterSpacing=word.spacing;ink.fillText(word.text,word.x,word.y);}
  if(frame)art(ink,frame,true);ink.globalCompositeOperation='source-over';
  host.dataset.frame=String(Number(host.dataset.frame||0)+1);
 }
 function tick(now){raf=0;if(disposed||!visible||document.hidden||(paused&&!trail.length)||reduced.matches)return;
  if(now-last>=1000/24){const dt=Math.min(.1,(now-last)/1000);last=now;if(!paused)time+=dt;trail=trail.map(p=>({...p,life:p.life-dt*.58})).filter(p=>p.life>0);draw();}
  raf=requestAnimationFrame(tick);
 }
 function sync(){syncRings();cancelAnimationFrame(raf);raf=0;host.dataset.playing=String(visible&&!document.hidden&&!paused&&!reduced.matches);if(host.dataset.playing==='true'){last=performance.now();raf=requestAnimationFrame(tick);}else draw();}
 function move(e){if(reduced.matches||coarse.matches||e.target.closest('button,a'))return;const box=stage.getBoundingClientRect();pointer={x:e.clientX-box.left,y:e.clientY-box.top,on:true};const now=performance.now();if(now-lastPointer<24)return;lastPointer=now;trail.push({...pointer,r:Math.min(width*.085,100),life:1,seed:time});if(trail.length>16)trail.shift();if(paused){draw();if(!raf){last=now;raf=requestAnimationFrame(tick);}}}
 stage.addEventListener('pointermove',move);
 stage.addEventListener('pointerleave',()=>{pointer.on=false;});
 pause?.addEventListener('click',()=>{paused=!paused;pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'Play artwork':'Pause artwork';sync();});
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{rootMargin:'100px'});observer.observe(stage);
 const resize=new ResizeObserver(size);resize.observe(stage);
 document.addEventListener('portfolio:mode',syncMode);
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
 function syncRings(){
  if(mode!=='intelligence'){rings?.remove();rings=null;ringsSent=false;delete host.dataset.ringsReady;return;}
  if(!rings&&visible){rings=document.createElement('iframe');rings.className='contact-typography-rings';rings.dataset.contactRings='';rings.title='Interactive typography rings';rings.tabIndex=-1;rings.setAttribute('sandbox','allow-scripts');rings.src='/js/threeui/typography-rings.html';stage.append(rings);rings.addEventListener('load',sendRingsState);}
  sendRingsState();
 }
 function sendRingsState(){rings?.contentWindow?.postMessage({type:'portfolio:rings-control',paused:paused||reduced.matches,visible:visible&&!document.hidden},'*');}
 function ringStatus(event){if(!rings||event.source!==rings.contentWindow||event.data?.type!=='threeui:rings-state')return;host.dataset.ringsReady=String(event.data.ready);host.dataset.ringsFrames=String(event.data.frames);host.dataset.ringsDissolve=event.data.dissolve||'ambient';host.dataset.ringsSuction=event.data.suction||'idle';host.dataset.ringsPaused=String(event.data.paused);if(event.data.paused!==(paused||reduced.matches))sendRingsState();else sendRingsStateOnce();}
 let ringsSent=false;
 function sendRingsStateOnce(){if(!ringsSent){ringsSent=true;sendRingsState();}}
 addEventListener('message',ringStatus);
 syncMode();size();document.fonts.ready.then(()=>{if(!disposed)size();});
 addEventListener('pagehide',e=>{if(e.persisted)return;disposed=true;rings?.remove();removeEventListener('message',ringStatus);cancelAnimationFrame(raf);observer.disconnect();resize.disconnect();stage.removeEventListener('pointermove',move);document.removeEventListener('portfolio:mode',syncMode);document.removeEventListener('visibilitychange',sync);reduced.removeEventListener('change',sync);},{once:true});
}
