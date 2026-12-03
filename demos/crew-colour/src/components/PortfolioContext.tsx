"use client";
import {createContext,useContext,useEffect,useState} from "react";
import {PROFILES,type Mode} from "@/data/site";
type State={mode:Mode;profile:typeof PROFILES.design;ready:boolean;paused:boolean;reduced:boolean;setMode:(m:Mode)=>void;toggleMotion:()=>void};
const Context=createContext<State|null>(null);
export function PortfolioProvider({children}:{children:React.ReactNode}){
 const [mode,changeMode]=useState<Mode>("design"),[ready,setReady]=useState(false),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false);
 useEffect(()=>{
  const read=()=>changeMode(new URLSearchParams(location.search).get("mode")==="intelligence"?"intelligence":"design");
  read();setReady(true);
  const media=matchMedia("(prefers-reduced-motion: reduce)"),motion=()=>{setReduced(media.matches);setPaused(media.matches);};motion();
  addEventListener("popstate",read);media.addEventListener("change",motion);
  return()=>{removeEventListener("popstate",read);media.removeEventListener("change",motion);};
 },[]);
 useEffect(()=>{document.documentElement.dataset.mode=mode;document.documentElement.classList.toggle("paused",paused);document.title=PROFILES[mode].name+" — "+(mode==="design"?"Design & creative development":"AI & machine learning");document.querySelector('meta[name="theme-color"]')?.setAttribute("content",mode==="design"?"#121825":"#211b19");},[mode,paused]);
 const setMode=(next:Mode)=>{if(next===mode)return;changeMode(next);const url=new URL(location.href);url.searchParams.set("mode",next);history.replaceState({},'',url);};
 return <Context.Provider value={{mode,profile:PROFILES[mode],ready,paused,reduced,setMode,toggleMotion:()=>{if(!reduced)setPaused(p=>!p);}}}>{children}</Context.Provider>;
}
export function usePortfolio(){const value=useContext(Context);if(!value)throw Error("Portfolio context missing");return value;}
export function ModeDock(){const{mode,setMode}=usePortfolio();return <div className="mode-dock" role="group" aria-label="Choose portfolio"><span>Design & intelligence</span><div>{(["design","intelligence"] as const).map(m=><button type="button" key={m} data-mode-button={m} aria-pressed={m===mode} onClick={()=>setMode(m)}>{m==="design"?"Design":"Intelligence"}</button>)}</div><p className="sr-only" aria-live="polite">{mode==="design"?"Design":"Intelligence"} portfolio selected</p></div>;}
