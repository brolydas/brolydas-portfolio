"use client";
import {useEffect,useId,useRef} from "react";
import gsap from "gsap";
import {usePortfolio} from "./PortfolioContext";

const art={
 design:{width:1148,height:1371,center:"615 950",repair:"M420 864L546 851L565 801L751 780L818 889L847 943L804 1012L759 1027L718 1080L618 1101L480 1053L438 1000Z",core:"M547 933L555 896L615 824L652 868L681 941L663 1005L620 1077L579 1019L549 970Z",shards:["M672 855L702 811L737 791L720 820Z","M386 1031L400 1010L424 1003L411 1024Z","M365 969L377 959L396 963L381 972Z"],hands:"M417 1040L440 1036L478 1064L560 1103L650 1123L718 1099L732 1053L748 1032L771 1045L792 1093L905 1167L841 1288L520 1265Z",orbit:"M438 891C354 942 880 1005 812 1033C726 1088 465 1035 500 1010",color:"#bc72fa",accent:"#6cdeff"},
 intelligence:{width:1182,height:1330,center:"712 970",repair:"M514 919L595 883L648 866L711 841L773 864L823 915L920 884L949 934L922 984L854 1037L823 1058L760 1101L633 1097L575 1047L519 1041Z",core:"M600 933L645 901L711 855L764 875L811 941L814 1017L771 1061L687 1086L625 1033Z",shards:["M810 910L828 894L840 915L824 927Z","M583 1054L597 1043L604 1067L588 1075Z"],hands:"M506 1070L519 1055L548 1067L592 1098L673 1130L787 1136L825 1100L827 1043L847 1008L875 1006L895 1042L897 1094L1052 1157L982 1290L577 1295Z",orbit:"M532 1011C448 1093 992 946 926 907C895 875 830 904 799 916",color:"#ffc25b",accent:"#ff8839"}
} as const;

export function CrystalPortrait({done}:{done:boolean}){
 const{mode,paused,reduced}=usePortfolio(),a=art[mode],id=useId().replace(/:/g,""),root=useRef<HTMLDivElement>(null);
 const source="/hero-"+mode+".webp";
 useEffect(()=>{
  const el=root.current;if(!el||!done||paused||reduced)return;
  const ctx=gsap.context(()=>{
   gsap.to(".crystal-core",{y:mode==="design"?-13:-10,x:4,rotation:mode==="design"?4:-5,svgOrigin:a.center,duration:3.8,ease:"sine.inOut",repeat:-1,yoyo:true});
   gsap.utils.toArray<SVGGElement>(".crystal-shard").forEach((shard,i)=>gsap.to(shard,{x:i%2?8:-7,y:i%2?-16:12,rotation:i%2?16:-13,transformOrigin:"50% 50%",duration:3+i*.7,delay:i*.35,ease:"sine.inOut",repeat:-1,yoyo:true}));
   gsap.to(".crystal-orbit",{rotation:5,svgOrigin:a.center,scaleX:.96,scaleY:1.08,duration:5.2,ease:"sine.inOut",repeat:-1,yoyo:true});
  },el);
  const animations=ctx.getTweens();let visible=true;
  const sync=()=>animations.forEach((t:gsap.core.Tween)=>t.paused(!visible||document.hidden));
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.05});
  observer.observe(el);document.addEventListener("visibilitychange",sync);sync();
  return()=>{observer.disconnect();document.removeEventListener("visibilitychange",sync);ctx.revert();};
 },[mode,done,paused,reduced,a.center]);
 const moving=done&&!paused&&!reduced;
 return <div ref={root} className="crystal-portrait" data-portrait-mode={mode} data-crystal-active={moving} style={{"--portrait-ratio":a.width+"/"+a.height} as React.CSSProperties}>
  <img className="portrait-original" src={source} width={a.width} height={a.height} alt={mode==="design"?"Portrait holding a violet crystal":"Cyberpunk portrait holding a molten crystal"} fetchPriority="high"/>
  {moving&&<svg className="crystal-layers" viewBox={"0 0 "+a.width+" "+a.height} aria-hidden="true">
   <defs>
    <filter id={id+"-soft"} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>
    <mask id={id+"-repair"} maskUnits="userSpaceOnUse" x="0" y="0" width={a.width} height={a.height}><path d={a.repair} fill="white" filter={"url(#"+id+"-soft)"}/></mask>
    <clipPath id={id+"-core"}><path d={a.core}/></clipPath>
    <clipPath id={id+"-hands"}><path d={a.hands}/></clipPath>
    {a.shards.map((d,i)=><clipPath id={id+"-shard-"+i} key={i}><path d={d}/></clipPath>)}
   </defs>
   <image href={"/hero-"+mode+"-repair.webp"} width={a.width} height={a.height} preserveAspectRatio="none" mask={"url(#"+id+"-repair)"}/>
   <g className="crystal-orbit" fill="none" strokeWidth="3" strokeLinecap="round"><path d={a.orbit} stroke={a.color}/><path d={a.orbit} stroke={a.accent} strokeDasharray="120 700" strokeDashoffset="-240"/></g>
   <g className="crystal-core"><image href={source} width={a.width} height={a.height} clipPath={"url(#"+id+"-core)"}/></g>
   {a.shards.map((_,i)=><g className="crystal-shard" key={i}><image href={source} width={a.width} height={a.height} clipPath={"url(#"+id+"-shard-"+i+")"}/></g>)}
   <image href={source} width={a.width} height={a.height} clipPath={"url(#"+id+"-hands)"}/>
  </svg>}
 </div>;
}
