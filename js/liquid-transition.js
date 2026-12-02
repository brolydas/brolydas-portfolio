// Kept as a compatibility export for the archive. Ink masks and page clones are removed.
let active=null;
export function prepareLiquidTransition(){
 active?.();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
 const root=document.documentElement;
 if(!document.getElementById('portfolio-colour-transition')){
  const style=document.createElement('style');style.id='portfolio-colour-transition';
  style.textContent='.smooth-portfolio-mode body,.smooth-portfolio-mode .site-header,.smooth-portfolio-mode .mode-dock,.smooth-portfolio-mode .project-tile{transition:background-color .85s ease,color .85s ease,border-color .85s ease}';
  document.head.append(style);
 }
 root.classList.add('smooth-portfolio-mode');
 let timer,animation;
 const finish=()=>{clearTimeout(timer);animation?.cancel();root.classList.remove('smooth-portfolio-mode');if(active===finish)active=null;};
 active=finish;
 return ()=>{
  animation=document.body.animate([{opacity:.84},{opacity:1}],{duration:550,easing:'ease-out'});
  timer=setTimeout(finish,900);
 };
}
export function cancelLiquidTransition(){active?.();}
