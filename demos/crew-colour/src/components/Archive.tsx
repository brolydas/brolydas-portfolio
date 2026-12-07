"use client";
import {useEffect,useRef,useState} from "react";
import gsap from "gsap";
import { SignatureFooter } from "./SignatureFooter";
import { PracticeDial } from "./PracticeDial";
import { FieldSequence, animateFieldSections } from "./FieldSequence";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import Lenis from "lenis";

const dossiers=[
 {id:"01",title:"Small worlds.\nReal interaction.",short:"Tiny Games",field:"Games",status:"Interactive collection",image:"/project_assets/tiny_games_hero.png",url:"/tiny-games-for-moods.html",action:"Play the collection",description:"Short browser games built around a mood, a small action and immediate feedback.",question:"How much play can fit inside a short break?",approach:"Compact game loops connect input, canvas rendering and sound. The collection is a working playground for inspecting how an interaction feels.",evidence:"Open the collection to inspect the actual games. A dedicated QA report has not been published here.",tools:"Canvas · JavaScript · Web Audio"},
 {id:"02",title:"Teaching a machine\nto see.",short:"Abaca Vision",field:"AI",status:"Computer vision project",image:"/assets/archive/portal.webp",url:"https://github.com/brolydas/quality-detection",action:"Inspect the repository",description:"Abaca quality detection: a computer vision project using a YOLOv8 dataset workflow.",question:"How can visual quality inspection become a repeatable workflow?",approach:"The project explores image-based detection with the Abaca dataset. Code and documentation are available in the linked repository.",evidence:"This vision project demonstrates work outside games. See the repository for the implementation, dataset workflow and current evaluation.",tools:"Python · Computer vision · YOLOv8"},
 {id:"03",title:"A place to\ntry things.",short:"UXCraft",field:"Design",status:"Creative workspace",image:"/project_assets/uxcraft_layers.jpg",url:"/ui-ux-lab.html",action:"Enter the workspace",description:"An interactive workspace for motion studies, interface experiments and creative tools.",question:"How do you make interaction ideas easy to explore?",approach:"A connected workspace brings together scroll experiments, motion templates and browser-based creative tools.",evidence:"Open UXCraft to explore the workspace, browse interface studies and try its motion tools.",tools:"JavaScript · Canvas · Motion"}
];
type Dossier=typeof dossiers[number];

function Seal({className=""}:{className?:string}){return <svg className={"seal "+className} viewBox="0 0 400 400" fill="none" aria-hidden="true"><circle cx="200" cy="200" r="188"/><circle cx="200" cy="200" r="175"/><circle cx="200" cy="200" r="152"/>{Array.from({length:48},(_,i)=><path key={i} d="M200 13V24" transform={`rotate(${i*7.5} 200 200)`}/>)}<g className="seal-mechanism"><path d="M200 50 330 275H70Z"/><path d="M200 350 70 125h260Z"/><rect x="129" y="129" width="142" height="142" transform="rotate(45 200 200)"/></g><path d="M105 200Q200 115 295 200Q200 285 105 200Z"/><circle cx="200" cy="200" r="32"/><circle cx="200" cy="200" r="8" fill="currentColor"/><path d="M200 0v40M200 360v40M0 200h40M360 200h40"/></svg>}

export function Archive(){
 const root=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null);
 const[paused,setPaused]=useState(false),[menu,setMenu]=useState(false),[selected,setSelected]=useState(0),[filter,setFilter]=useState("All"),[detail,setDetail]=useState<Dossier|null>(null),[beacon,setBeacon]=useState(false),[activeNav,setActiveNav]=useState(0);
 const filtered=dossiers.filter(p=>filter==="All"||p.field===filter);
 useEffect(()=>{
  gsap.registerPlugin(ScrollTrigger);
  const mm=gsap.matchMedia();let lenis:Lenis|undefined;let tick:((t:number)=>void)|undefined;
  mm.add("(prefers-reduced-motion: no-preference)",()=>{
   if(paused)return;
   lenis=new Lenis({lerp:.09,anchors:true});lenis.on("scroll",ScrollTrigger.update);tick=(t)=>lenis?.raf(t*1000);gsap.ticker.add(tick);
   const ctx=gsap.context(()=>{
    gsap.from(".hero-title span",{yPercent:110,stagger:.12,duration:1.15,ease:"power4.out"});
    gsap.from(".hero-caption,.hero-bottom",{opacity:0,y:16,duration:.9,delay:.35});
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach(el=>gsap.from(el,{y:42,opacity:0,duration:.9,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 90%",once:true}}));
    gsap.to(".hero-illustration",{yPercent:17,scale:1.08,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:1}});
    gsap.to(".hero-seal",{rotation:45,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:1}});
    mm.add("(min-width: 801px)",()=>{
     const tl=gsap.timeline({scrollTrigger:{trigger:".passage",start:"top top",end:"+=115%",scrub:.8,pin:true,anticipatePin:1}});
     tl.to(".passage-orbit",{scale:2.7,rotation:65,opacity:0,duration:1},0).fromTo(".passage-left",{xPercent:0},{xPercent:-100,duration:1},0).fromTo(".passage-right",{xPercent:0},{xPercent:100,duration:1},0).fromTo(".passage-copy",{opacity:0,y:55},{opacity:1,y:0,duration:.55},.35);
    });
    gsap.to(".contact-seal",{rotation:-45,ease:"none",scrollTrigger:{trigger:"#contact",start:"top bottom",end:"bottom bottom",scrub:1}});
    if (root.current) animateFieldSections(root.current);
   },root);
   const refresh=()=>ScrollTrigger.refresh();document.fonts.ready.then(refresh);window.addEventListener("load",refresh);
   return()=>{ctx.revert();root.current?.querySelector(".field-sequence")?.classList.remove("is-scrubbed");if(tick)gsap.ticker.remove(tick);lenis?.destroy();window.removeEventListener("load",refresh);};
  });return()=>mm.revert();
 },[paused]);
 // Native fragment navigation runs before the pinned scenes above Contact gain their height.
 useEffect(() => {
   const hash = window.location.hash;
   if (!["#practice", "#contact", "#footer"].includes(hash)) return;
   const controller = new AbortController();
   const { signal } = controller;
   const cancel = () => controller.abort();
   for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
     window.addEventListener(event, cancel, { passive: true, signal });
   }
   const align = async () => {
     await document.fonts.ready;
     requestAnimationFrame(() => {
       if (signal.aborted || location.hash !== hash) return;
       ScrollTrigger.refresh();
       document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
       controller.abort();
     });
   };
   if (document.readyState === "complete") void align();
   else window.addEventListener("load", align, { once: true, signal });
   return cancel;
 }, []);
 useEffect(()=>{if(detail)dialog.current?.showModal();},[detail]);
 useEffect(()=>{ScrollTrigger.refresh();},[filter,selected]);
 const nav=["Work","Practice","Contact"];
 return <div ref={root} className={"archive"+(paused?" motion-paused":"")}>
  <a className="skip" href="#work">Skip to selected work</a>
  <header className="masthead"><a href="#top" className="wordmark" aria-label="Broly Das home">B/D<span>BROLY DAS</span></a><nav aria-label="Main navigation">{nav.map(n=><a key={n} href={"#"+(n==="Practice"?"practice":n.toLowerCase())}>{n}</a>)}</nav><div className="header-actions"><button onClick={()=>setPaused(!paused)} aria-pressed={paused}>{paused?"Resume motion":"Pause motion"}</button><button className="menu-toggle" aria-expanded={menu} aria-controls="mobile-navigation" onClick={()=>setMenu(!menu)}>{menu?"Close":"Menu"}</button><a className="header-github" href="https://github.com/brolydas" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div></header>
  {menu&&<nav id="mobile-navigation" className="mobile-navigation" aria-label="Mobile navigation">{nav.map(n=><a key={n} onClick={()=>setMenu(false)} href={"#"+(n==="Practice"?"practice":n.toLowerCase())}>{n}</a>)}</nav>}
  <main id="top">
   <section className="hero" aria-labelledby="hero-title">
    <div className="hero-caption"><span>FIELD NOTES / VOL. 01</span><span>GAMES / DESIGN / AI</span></div>
    <div className="hero-heading"><p className="eyebrow">A player’s curiosity. An engineer’s mind.</p><h1 id="hero-title" className="hero-title"><span>Worlds worth</span><span>looking <em>closer.</em></span></h1><p className="hero-description">I’m Broly Das. I design interfaces, test games<br className="desktop-break"/> and explore machine learning.</p></div>
    <div className="hero-art"><img className="hero-illustration" src="/assets/archive/portal.webp" alt="An engraved stone observatory surrounding a crimson portal and floating crystal" width="1536" height="1024" fetchPriority="high"/><Seal className="hero-seal"/></div>
    <div className="hero-bottom"><a className="ink-button" href="#work">Open the field archive <span>↗</span></a><p>GAME TESTING<br/>AI EXPLORATION / INTERACTION DESIGN</p><a className="scroll-note" href="#passage">Scroll to cross the threshold <span>↓</span></a></div>
    <span className="margin-note">OBSERVE. QUESTION. BUILD. REPEAT.</span>
   </section>
   <section id="passage" className="passage" aria-labelledby="passage-title"><div className="passage-wing passage-left" aria-hidden="true"/><div className="passage-wing passage-right" aria-hidden="true"/><Seal className="passage-orbit"/><div className="passage-copy"><p className="eyebrow">THE PRACTICE OF PAYING ATTENTION</p><h2 id="passage-title">Every world has<br/>a story.<br/><em>And edge cases.</em></h2><p>Follow the interaction. Question the behaviour.<br/>Build something you can actually try.</p><a href="#work" className="text-link">Inspect the work ↓</a></div><span className="passage-coordinate">I / CROSSING THE THRESHOLD</span></section>
   <section id="work" className="work-section" aria-labelledby="work-title"><div className="section-top" data-reveal><p className="eyebrow">I. THE FIELD ARCHIVE</p><span>SELECT A DOSSIER TO INSPECT</span></div><div className="work-heading" data-reveal><h2 id="work-title">Proof of<br/><em>curiosity.</em></h2><p>Selected games, computer vision and interface design.<br/>Open a dossier. Follow the evidence.</p></div>
    <FieldSequence/>
    <div className="filter-bar" role="group" aria-label="Filter projects">{["All","Games","AI","Design"].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>{setFilter(f);setSelected(0);}}>{f}<span>{f==="All"?"03":"01"}</span></button>)}</div>
    <noscript><div className="static-projects">{dossiers.map(p=><a className="text-link" key={p.id} href={p.url}>{p.short} — {p.action} ↗</a>)}</div></noscript><div className="dossier-layout"><div className="card-deck" aria-label="Project dossiers">{filtered.map((p,i)=><button key={p.id} onClick={()=>setSelected(i)} aria-pressed={selected===i} className={"dossier-card "+(selected===i?"selected":"")}><span className="card-top">DOSSIER {p.id}<span>↗</span></span><div className={"card-art card-art-"+p.id}><Seal/><span className="card-glyph">{p.id==="01"?"✧":p.id==="02"?"◈":"⌘"}</span></div><span className="card-bottom"><span>{p.short}</span><small>{p.field}</small></span></button>)}</div>
    {filtered[selected]&&<article className="dossier-preview" key={filtered[selected].id}><div className="preview-top"><span>INSPECTION / {filtered[selected].id}</span><span>{filtered[selected].status}</span></div><h3>{filtered[selected].title.split("\n").map((l,i)=><span key={i}>{l}</span>)}</h3><p>{filtered[selected].description}</p><figure><img src={filtered[selected].image} alt={filtered[selected].id==="02"?"Conceptual engraved observatory artwork; project code is linked below":filtered[selected].short+" interface preview"} width="720" height="420" loading="lazy"/>{filtered[selected].id==="02"&&<figcaption>CONCEPT ART / PROJECT SOURCE BELOW</figcaption>}</figure><div className="preview-actions"><button className="ink-button" onClick={()=>setDetail(filtered[selected])}>Read the dossier <span>↗</span></button><a className="text-link" href={filtered[selected].url} target={filtered[selected].url.startsWith("https")?"_blank":undefined} rel="noopener noreferrer">{filtered[selected].action} ↗</a></div><p className="tools-line">{filtered[selected].tools}</p></article>}
    </div>
   </section>
   <PracticeDial paused={paused}/>
   <section className="chamber" aria-labelledby="chamber-title"><div data-reveal><p className="eyebrow">III. A SMALL EXPERIMENT</p><h2 id="chamber-title">Action.<br/><em>Reaction.</em></h2><p>A tiny state-machine interaction. Activate the beacon and watch the agent change its objective.</p><p className="chamber-disclosure">Interactive UI demonstration · deterministic behaviour · no model inference</p><button className="ink-button" aria-pressed={beacon} onClick={()=>setBeacon(!beacon)}>{beacon?"Deactivate beacon":"Activate beacon"}<span>{beacon?"−":"+"}</span></button></div><div className={"chamber-board "+(beacon?"beacon-on":"")}><div className="board-top"><span>BEHAVIOUR OBSERVATORY</span><span aria-live="polite">{beacon?"STATE: INVESTIGATE":"STATE: PATROL"}</span></div><div className="board-space" role="img" aria-label={beacon?"Agent moves toward the activated beacon":"Agent patrols between two waypoints"}><div className="board-axis axis-x"/><div className="board-axis axis-y"/><div className="board-scan" aria-hidden="true"/><div className="patrol-path"/><div className="agent"><span>AGENT</span>◈</div><div className="beacon"><span>BEACON</span>✧</div><span className="board-coordinate">X: 024 / Y: 016</span></div><div className="board-bottom"><span>INPUT → STATE → OBJECTIVE</span><span>{beacon?"Signal detected. Approach target.":"No signal. Follow patrol route."}</span></div></div></section>
   <section id="contact" className="contact-section" aria-labelledby="contact-title"><Seal className="contact-seal"/><div className="contact-content"><p className="eyebrow">THE NEXT CHAPTER</p><h2 id="contact-title">Let’s make<br/><em>better worlds.</em></h2><p>Have a game to test, an interface to design or an AI idea to explore?<br/>Tell me what you’re building.</p><a className="paper-button" href="https://github.com/brolydas" target="_blank" rel="noopener noreferrer">Find me on GitHub <span>↗</span></a></div><div className="radial-nav" aria-label="Explore the archive"><Seal/>{nav.map((n,i)=><a style={{"--nav-index":i} as React.CSSProperties} onMouseEnter={()=>setActiveNav(i)} onFocus={()=>setActiveNav(i)} data-active={activeNav===i} key={n} href={"#"+(n==="Practice"?"practice":n.toLowerCase())}>{n}<span>↗</span></a>)}</div>
    <SignatureFooter paused={paused}/>
   </section>
  </main>
  <dialog className="dossier-dialog" ref={dialog} aria-labelledby="dossier-title" onClose={()=>setDetail(null)} onClick={e=>{if(e.target===dialog.current){const r=dialog.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.current.close();}}}><button className="dialog-close" autoFocus onClick={()=>dialog.current?.close()}>Close dossier ×</button>{detail&&<><p className="eyebrow">DOSSIER {detail.id} / {detail.field}</p><h2 id="dossier-title">{detail.short}</h2><p>{detail.description}</p><h3>The question</h3><p>{detail.question}</p><h3>The approach</h3><p>{detail.approach}</p><h3>Evidence & scope</h3><p>{detail.evidence}</p><p className="tools-line">{detail.tools}</p><a className="ink-button" href={detail.url} target={detail.url.startsWith("https")?"_blank":undefined} rel="noopener noreferrer">{detail.action} ↗</a></>}</dialog>
 </div>;
}
