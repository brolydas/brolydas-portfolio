"use client";
import {useEffect,useState} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {Brand,Menu,MobileMenu} from "./Menu";
import {usePortfolio} from "./PortfolioContext";
export function Smooth(){
 const{reduced,paused}=usePortfolio();
 useEffect(()=>{
  gsap.registerPlugin(ScrollTrigger);if(reduced||paused)return;
  const lenis=new Lenis({lerp:.09});lenis.on("scroll",ScrollTrigger.update);
  const tick=(t:number)=>lenis.raf(t*1000);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
  const go=(e:MouseEvent)=>{if(e.detail===0)return;const a=(e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]'),id=a?.getAttribute("href");if(!a||!id||id==="#")return;const target=document.querySelector(id);if(!target)return;e.preventDefault();lenis.scrollTo(target as HTMLElement,{offset:-20,duration:1.2});history.replaceState({},'',location.pathname+location.search+id);};
  document.addEventListener("click",go);return()=>{document.removeEventListener("click",go);gsap.ticker.remove(tick);lenis.destroy();};
 },[reduced,paused]);
 return null;
}
export function FixedNav(){
 const[on,setOn]=useState(false);
 useEffect(()=>{const f=()=>setOn(scrollY>innerHeight*.85);f();addEventListener("scroll",f,{passive:true});return()=>removeEventListener("scroll",f);},[]);
 return <nav className={"pill-nav"+(on?" on":"")} aria-label="Sticky navigation" aria-hidden={!on}><Brand tab={on?0:-1}/><Menu tab={on?0:-1}/><a className="pn-talk" href="#contact" tabIndex={on?0:-1}>Say hello</a>{on&&<MobileMenu/>}</nav>;
}
