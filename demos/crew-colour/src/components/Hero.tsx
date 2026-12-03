"use client";
import {useEffect,useRef,useState} from "react";
import gsap from "gsap";
import {AGENT_HTML,buildScene,prepare,partsOf} from "@/lib/build";
import {T} from "./T";
import {Words} from "./Heading";
import {Brand,Menu,MobileMenu} from "./Menu";
import {usePortfolio} from "./PortfolioContext";
import {CrystalPortrait} from "./CrystalPortrait";
import {OppositeTrail} from "./OppositeTrail";

export function Hero(){
 const{mode}=usePortfolio();return <HeroScene key={mode}/>;
}
function HeroScene(){
 const{profile,mode,ready:identityReady,paused,reduced,toggleMotion}=usePortfolio();
 const root=useRef<HTMLElement>(null),timeline=useRef<gsap.core.Timeline|null>(null),finishRef=useRef<()=>void>(()=>{});
 const[run,setRun]=useState(0),[done,setDone]=useState(false),[ready,setReady]=useState(false);
 useEffect(()=>{
  if(!identityReady)return;
  const el=root.current!;let killed=false,skipped=false,ctx:gsap.Context|null=null,layer:HTMLElement|null=null,timer:ReturnType<typeof setTimeout>;
  const finish=()=>{if(killed)return;skipped=true;timeline.current?.progress(1);setReady(true);setDone(true);};finishRef.current=finish;
  if(paused||reduced){setReady(true);setDone(true);return;}
  Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,1800))]).then(()=>{
   if(killed||skipped)return;
   ctx=gsap.context(()=>{prepare(el);setReady(true);const result=buildScene(el,{agents:[...el.querySelectorAll<HTMLElement>(".agent")],cluster:true,status:el.querySelector<HTMLElement>(".status"),layers:partsOf(el).length,every:.05,fillEvery:.13,onDone:()=>setDone(true)});layer=result.layer;timeline.current=result.tl;},el);
   timer=setTimeout(finish,14000);
  });
  return()=>{killed=true;clearTimeout(timer);ctx?.revert();layer?.remove();timeline.current=null;};
  // Replay and identity remount start a fresh measured scene. Pause finishes the current one below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[run,identityReady]);
 useEffect(()=>{if(paused||reduced)finishRef.current();},[paused,reduced]);
 useEffect(()=>{const replay=()=>{setDone(false);setRun(r=>r+1);};document.addEventListener("portfolio:replay",replay);return()=>document.removeEventListener("portfolio:replay",replay);},[]);
 return <section id="hero" className={"hero"+(ready?"":" pre")+(done?" is-done":"")} ref={root} data-scene="" data-profile={mode} aria-label={profile.name+" portfolio"}>
  <p className="bigname" aria-hidden="true"><span data-o="1" data-b="type" data-label="Name"><T s={profile.first}/></span></p>
  <div className="portrait" data-o="12" data-b="scan" data-label="Character"><CrystalPortrait done={done}/></div>
  <OppositeTrail done={done}/>
  {profile.notes.map((n,k)=><span className={"note n"+(k+1)} key={n} data-o={14+k} data-b="pop" data-label="Discipline" style={{"--c":"var(--c"+[2,1,6][k%3]+")"} as React.CSSProperties}><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 2.5l15 8.2-6.6 1.6-3.1 6.9z"/></svg><b>{(mode==="design"?["Design","Build","Motion"]:["Agents","Models","Vision"])[k]}</b>{n}</span>)}
  <header className="nav" inert={!done}><span className="nav-brand" data-o="30" data-b="fade" data-label="Identity"><Brand/></span><nav className="links" aria-label="Sections" data-o="31" data-b="fade" data-label="Navigation"><Menu/></nav><div className="nav-right" data-o="32" data-b="fade" data-label="Contact"><MobileMenu/><a className="talk" href="#contact">Say hello</a></div></header>
  <div className="copy"><p className="hello"><span data-o="2" data-b="type" data-label="Introduction"><T s={profile.hello}/></span></p><h1 className="line"><Words lines={profile.line} o={3}/></h1><p className="intro" data-o="20" data-b="fade" data-label="Practice">{profile.intro}</p><div className="ctas" inert={!done} data-o="21" data-b="fade" data-label="Explore"><a className="btn" href="#work">See my work</a><a className="btn ghost" href="#about">About me</a></div></div>
  <div className="side"><p className="avail" data-o="22" data-b="fade" data-label="Practice">Explore the {mode==="design"?"design":"intelligence"} practice</p><ul className="stats disciplines">{profile.disciplines.map(([label,description],i)=><li key={label} data-o={23+i} data-b="fade" data-label="Discipline"><b>{label}</b><span>{description}</span></li>)}</ul></div>
  <div className="agents" aria-hidden="true">{Array.from({length:20},(_,i)=><div className="agent" key={i} dangerouslySetInnerHTML={{__html:AGENT_HTML(i)}}/>)}</div>
  <div className="status" aria-live="off"><i/><span className="st-text">Assembling the page</span><span className="st-bar"><b/></span></div>
  <div className="hero-playback"><button type="button" className={"replay"+(done?" on":"")} onClick={()=>{setDone(false);setRun(r=>r+1);}} disabled={paused||reduced}>Replay the build</button><button type="button" className="motion-control" aria-pressed={paused||reduced} onClick={toggleMotion} disabled={reduced}>{reduced?"Reduced motion":paused?"Resume motion":"Pause motion"}</button>{!done&&<button type="button" className="skip-build" onClick={()=>finishRef.current()}>Skip build</button>}</div>
 </section>;
}
