"use client";
import {useEffect,useRef,useState} from "react";
import {projects,type Project} from "@/data/projects";
import {usePortfolio} from "./PortfolioContext";

export function Portfolio(){
 const{mode,profile,paused,reduced,setMode}=usePortfolio();
 const list=mode==="design"?projects.design.filter(p=>["pepper","scroll","games"].includes(p.id)):projects.intelligence;
 const story=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null);
 const[detail,setDetail]=useState<Project|null>(null),[copied,setCopied]=useState(false);
 useEffect(()=>{
  let raf=0;
  const update=()=>{
   raf=0;const s=story.current,el=stage.current;if(!s||!el)return;
   const flat=innerWidth<=700||paused||reduced,max=s.offsetHeight-innerHeight,p=max>0?Math.max(0,Math.min(1,-s.getBoundingClientRect().top/max))*(el.children.length-1):0,active=Math.round(p);
   for(const [i,node]of [...el.children].entries()){const child=node as HTMLElement;child.inert=!flat&&i!==active;const ahead=Math.max(0,i-p),past=Math.max(0,Math.min(1,p-i));child.style.transform=flat?"none":"translate3d(0,"+(ahead>0?ahead*110:-past*3)+"%,0) scale("+(1-past*.055)+")";}
  };
  const queue=()=>{if(!raf)raf=requestAnimationFrame(update);};update();addEventListener("scroll",queue,{passive:true});addEventListener("resize",queue);
  return()=>{cancelAnimationFrame(raf);removeEventListener("scroll",queue);removeEventListener("resize",queue);};
 },[mode,paused,reduced]);
 useEffect(()=>{if(detail&&!dialog.current?.open)dialog.current?.showModal();},[detail]);
 const copy=async()=>{try{await navigator.clipboard.writeText(profile.email);setCopied(true);setTimeout(()=>setCopied(false),2200);}catch{setCopied(false);}};
 const next=(i:number)=>{const s=story.current,el=stage.current;if(!s||!el)return;if(i>=list.length){document.querySelector("#about")?.scrollIntoView({behavior:paused||reduced?"instant":"smooth"});return;}if(innerWidth<=700||paused||reduced){el.children[i].scrollIntoView({behavior:paused||reduced?"instant":"smooth"});}else scrollTo({top:scrollY+s.getBoundingClientRect().top+i/(list.length-1)*(s.offsetHeight-innerHeight),behavior:"smooth"});};
 return <>
  <section className="work-intro content-edge" id="work" tabIndex={-1} aria-labelledby="work-title"><h2 id="work-title">{profile.workTitle}</h2><p>{profile.workIntro}</p><a className="text-link" href={"/work.html?mode="+mode}>View the project archive</a></section>
  <div className="work-story" id="work-story" ref={story} style={{height:(list.length*1.12+1)*100+"svh"}}><div className="work-stage" ref={stage} id="work-stage" aria-label="Selected projects">
   {list.map((p,i)=>{const colors=mode==="design"?[["#1b2434","#f1f4f8"],["#d7dee6","#17202e"],["#252d3c","#f3f5f9"]]:[["#25201d","#f4eee8"],["#cfd3d8","#1c2229"]];const [sheet,ink]=colors[i%colors.length];return <article key={p.id} className="project-sheet" data-project={p.id} style={{"--sheet":sheet,"--ink":ink,zIndex:i+1} as React.CSSProperties} aria-labelledby={"project-"+p.id}>
    <div className="project-copy"><span className="project-kind">{p.kind}</span><h3 id={"project-"+p.id}>{p.title}</h3><p>{p.description}</p><div className="project-links">{p.url&&<a href={p.url} target={p.url.startsWith("https:")?"_blank":undefined} rel={p.url.startsWith("https:")?"noopener":undefined}>{p.linkLabel||"Open project"}</a>}<button type="button" data-detail={p.id} onClick={()=>setDetail(p)}>Behind the project</button></div></div>
    <div className="project-image">{p.image?<a href={p.url} aria-label={"Open "+p.title}><img src={p.image} alt={p.title+" project interface"} width="1000" height="850" loading="lazy"/></a>:<div className="diagram-art" role="img" aria-label={p.diagram?.join(" to ")}>{p.diagram?.map(label=><span key={label}>{label}</span>)}</div>}</div>
    <div className="sheet-bottom"><span>{p.tools}</span><button type="button" onClick={()=>next(i+1)}>{i<list.length-1?"Next project":"Meet the practice"}</button></div>
   </article>;})}
  </div></div>
  <section className="practice content-edge" id="about" tabIndex={-1} aria-labelledby="about-title"><div className="practice-heading"><h2 id="about-title">{profile.heading.replace(/<br\s*\/?\s*>/g," ")}</h2><span>Design & intelligence</span></div><div className="practice-content"><p className="practice-lead">{profile.about}</p><p>{profile.practice}</p><div className="capabilities" id="services">{profile.capabilities.map(([title,text])=><details key={title}><summary>{title}</summary><p>{text}</p></details>)}</div><button type="button" className="text-link" onClick={()=>{scrollTo({top:0,behavior:"instant"});setMode(mode==="design"?"intelligence":"design");}}>Explore the {mode==="design"?"intelligence":"design"} side</button></div></section>
  <section className="portfolio-contact content-edge" id="contact" tabIndex={-1} aria-labelledby="contact-title"><div className="contact-top"><h2 id="contact-title">What&apos;s on<br/>your mind?</h2><div className="contact-links"><a className="email-link" data-email href={"mailto:"+profile.email}>{profile.email}</a><button type="button" className="text-link" onClick={copy}>{copied?"Email copied":"Copy email"}</button><p>Bring the idea you keep coming back to.<br/>We can work out where it goes.</p><span className="sr-only" aria-live="polite">{copied?"Email address copied":""}</span></div></div><footer className="contact-bottom"><span>{profile.name}</span><a href="https://github.com/brolydas" target="_blank" rel="noopener">GitHub</a><a href="#hero">Back to the start</a><span>© 2026</span></footer></section>
  <dialog id="project-dialog" className="project-dialog" ref={dialog} onClose={()=>setDetail(null)} onClick={e=>{if(dialog.current&&e.target===dialog.current){const r=dialog.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.current.close();}}} aria-labelledby="dialog-title"><button className="dialog-close" type="button" autoFocus onClick={()=>dialog.current?.close()}>Close project</button>{detail&&<div id="dialog-content"><h2 id="dialog-title">{detail.title}</h2><p>{detail.description}</p><h3>The question</h3><p>{detail.problem}</p><h3>The approach</h3><p>{detail.approach}</p><h3>Tools & disciplines</h3><p>{detail.tools}</p>{detail.url&&<a className="btn" href={detail.url}>{detail.linkLabel||"Open project"}</a>}</div>}</dialog>
 </>;
}
