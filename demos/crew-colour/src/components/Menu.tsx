"use client";
import {useRef} from "react";
import {usePortfolio} from "./PortfolioContext";
export function Menu({tab=0,onNavigate}:{tab?:number;onNavigate?:()=>void}){
 const hl=useRef<HTMLSpanElement>(null);
 const go=(e:React.PointerEvent<HTMLAnchorElement>,k:number)=>{const a=e.currentTarget,h=hl.current!;h.style.setProperty("--x",a.offsetLeft+"px");h.style.setProperty("--w",a.offsetWidth+"px");h.style.background="var(--c"+[2,1,6,4][k%4]+")";h.classList.add("on");a.parentElement!.classList.add("hot");};
 return <span className="menu" onPointerLeave={e=>{hl.current!.classList.remove("on");e.currentTarget.classList.remove("hot");}}><span className="menu-hl" ref={hl} aria-hidden="true"/>{["Work","About","Services","Contact"].map((l,k)=><a key={l} href={"#"+l.toLowerCase()} tabIndex={tab} onClick={onNavigate} onPointerEnter={e=>go(e,k)}>{l}</a>)}</span>;
}
export function Brand({tab=0}:{tab?:number}){const{profile}=usePortfolio();return <a className="brand" href="#hero" tabIndex={tab} aria-label={profile.name+" home"}><span className="brand-avatar" aria-hidden="true"><img src="/hero-character.webp" alt=""/></span><span className="brand-full">{profile.name}</span><span className="brand-short">{profile.first}</span></a>;}
export function MobileMenu(){const dialog=useRef<HTMLDialogElement>(null);return <><button type="button" className="menu-toggle" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}>Menu</button><dialog ref={dialog} className="mobile-navigation" aria-label="Portfolio navigation" onClick={e=>{if(dialog.current&&e.target===dialog.current)dialog.current.close();}}><button type="button" className="close-menu" onClick={()=>dialog.current?.close()}>Close menu</button><nav aria-label="Mobile sections">{["Work","About","Services","Contact"].map(l=><a key={l} href={"#"+l.toLowerCase()} onClick={()=>dialog.current?.close()}>{l}</a>)}</nav></dialog></>;}
