"use client";
import {useEffect,useId,useRef,useState} from "react";
import {PROFILES} from "@/data/site";
import {usePortfolio} from "./PortfolioContext";

type Point={x:number;y:number;time:number};
const COUNT=64,LIFE=680;

/** A decorative second artwork layer. It never clones links, headings or navigation. */
export function OppositeTrail({done}:{done:boolean}){
 const{mode,paused,reduced}=usePortfolio(),other=mode==="design"?"intelligence":"design";
 const[fine,setFine]=useState(false),root=useRef<SVGSVGElement>(null),head=useRef<SVGCircleElement>(null),dots=useRef<(SVGCircleElement|null)[]>([]);
 const id="opposite-"+useId().replace(/:/g,"");
 useEffect(()=>{
  const mq=matchMedia("(hover: hover) and (pointer: fine)"),sync=()=>setFine(mq.matches);
  sync();mq.addEventListener("change",sync);return()=>mq.removeEventListener("change",sync);
 },[]);
 const enabled=done&&fine&&!paused&&!reduced;
 useEffect(()=>{
  const svg=root.current,hero=svg?.closest<HTMLElement>("#hero");
  if(!enabled||!svg||!hero)return;
  let samples:Point[]=[],last:Point|null=null,client:{x:number;y:number}|null=null,raf=0,radius=0,target=0,visible=true;
  const rect=()=>hero.getBoundingClientRect();
  const clear=()=>{samples=[];last=null;client=null;radius=target=0;cancelAnimationFrame(raf);raf=0;head.current?.setAttribute("r","0");dots.current.forEach(c=>c?.setAttribute("r","0"));svg.dataset.trailActive="false";svg.dataset.trailPoints="0";};
  const draw=(now:number)=>{
   raf=0;if(document.hidden||!visible){clear();return;}
   samples=samples.filter(p=>now-p.time<LIFE);
   radius+=(target-radius)*.24;if(Math.abs(target-radius)<.1)radius=target;
   const max=Math.min(118,Math.max(80,rect().width*.085));
   if(head.current){if(last){head.current.setAttribute("cx",String(last.x));head.current.setAttribute("cy",String(last.y));}head.current.setAttribute("r",radius.toFixed(2));}
   dots.current.forEach((c,i)=>{if(!c)return;const p=samples[samples.length-1-i];if(!p){c.setAttribute("r","0");return;}const age=Math.max(0,(now-p.time)/LIFE);c.setAttribute("cx",String(p.x));c.setAttribute("cy",String(p.y));c.setAttribute("r",(max*Math.pow(1-age,1.25)).toFixed(2));});
   svg.dataset.trailPoints=String(samples.length);svg.dataset.trailActive=target>0?"true":"false";
   if(samples.length||radius!==target)raf=requestAnimationFrame(draw);
  };
  const queue=()=>{if(!raf)raf=requestAnimationFrame(draw);};
  const leave=()=>{client=null;target=0;last=null;queue();};
  const sample=(x:number,y:number)=>{
   const r=rect(),now=performance.now(),next={x:x-r.left,y:y-r.top,time:now};
   if(next.x<0||next.x>r.width||next.y<0||next.y>r.height){leave();return;}
   if(last){const steps=Math.min(COUNT,Math.ceil(Math.hypot(next.x-last.x,next.y-last.y)/9));for(let i=1;i<=steps;i++){const t=i/steps;samples.push({x:last.x+(next.x-last.x)*t,y:last.y+(next.y-last.y)*t,time:now-Math.min(now-last.time,80)*(1-t)});}}
   else samples.push(next);
   samples=samples.slice(-COUNT);last=next;target=Math.min(118,Math.max(80,r.width*.085));queue();
  };
  const move=(event:PointerEvent)=>{
   if(event.pointerType!=="mouse"&&event.pointerType!=="pen")return;
   const el=event.target as Element;
   if(el.closest("a,button,dialog,summary,.nav,.hero-playback")){leave();return;}
   client={x:event.clientX,y:event.clientY};sample(client.x,client.y);
  };
  const scroll=()=>{if(client)sample(client.x,client.y);};
  const visibility=()=>{if(document.hidden)clear();};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(!visible)clear();},{threshold:.02});
  observer.observe(hero);
  hero.addEventListener("pointermove",move,{passive:true});hero.addEventListener("pointerleave",leave);
  addEventListener("scroll",scroll,{passive:true});addEventListener("resize",clear);document.addEventListener("visibilitychange",visibility);
  return()=>{clear();observer.disconnect();hero.removeEventListener("pointermove",move);hero.removeEventListener("pointerleave",leave);removeEventListener("scroll",scroll);removeEventListener("resize",clear);document.removeEventListener("visibilitychange",visibility);};
 },[enabled,mode]);
 if(!enabled)return null;
 return <svg ref={root} className="opposite-trail" width="100%" height="100%" aria-hidden="true" focusable="false" data-reveal-mode={other} data-trail-active="false" data-trail-points="0">
  <defs><filter id={id+"-edge"} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter><mask id={id} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" style={{maskType:"alpha"}}>
   <g filter={"url(#"+id+"-edge)"}><circle ref={head} r="0" fill="white"/>
   {Array.from({length:COUNT},(_,i)=><circle ref={el=>{dots.current[i]=el;}} r="0" fill="white" key={i}/>)}
  </g></mask></defs>
  <g mask={"url(#"+id+")"}><foreignObject width="100%" height="100%">
   <div className="hero-underlay" data-profile={other}>
    <p className="underlay-name">{PROFILES[other].first}</p>
    <div className="underlay-portrait"><img src={"/hero-"+other+".webp"} alt="" width={other==="design"?1148:1182} height={other==="design"?1371:1330} decoding="async" draggable="false"/></div>
   </div>
  </foreignObject></g>
 </svg>;
}
