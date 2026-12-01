// Ink spread inspired by Codemure's ink-bleed-theme-changer (MIT).
// Native snapshots preserve live canvases, fonts and pseudo-elements. Older browsers
// use an inert DOM snapshot; the same evolving, feathered mask drives both paths.
const NS = 'http://www.w3.org/2000/svg';
const DURATION = 1400;
let active = null;
let generation = 0;

export function cancelLiquidTransition() {
  generation++;
  active?.();
  active = null;
}

function inkShape(progress, width, height, center, seed) {
  if (progress >= 1) return `M0 0H${width}V${height}H0Z`;
  const reach = Math.max(...[[0,0],[width,0],[0,height],[width,height]].map(([x,y]) => Math.hypot(x-center.x,y-center.y))) + 24;
  // Fast initial absorption, then slower branching and a final coverage sweep.
  const growth = 1 - (1-progress)**3;
  const cleanup = Math.max(0, (progress-.45)/.55)**2 * .4
    + Math.max(0, (progress-.97)/.03);
  const radius = reach * .7 * growth;
  const points = [];
  for (let i=0;i<360;i++) {
    const angle=i*Math.PI/180;
    // Periodic, multi-scale directional noise: broad lobes and fine capillaries.
    const lobe = .17*Math.sin(angle*3+seed) + .12*Math.sin(angle*5-seed*1.7);
    const warp = angle + .18*Math.sin(angle*7+seed+progress*.7);
    const branches = .09*Math.sin(warp*17+seed*2+progress*.9)
      + .055*Math.sin(warp*37-seed+progress*.4)
      + .025*Math.sin(warp*79+seed*3);
    const tendril = .30*Math.max(0,Math.sin(warp*23+seed))**14
      + .12*Math.max(0,Math.sin(warp*41-seed*1.4))**18;
    const r = radius*(1+lobe+branches+tendril) + reach*cleanup;
    points.push(`${i?'L':'M'}${(center.x+Math.cos(angle)*r).toFixed(1)} ${(center.y+Math.sin(angle)*r).toFixed(1)}`);
  }
  return points.join('')+'Z';
}

function maskSVG(path, width, height, seed, inverse=false) {
  // Paper-grain displacement and a subpixel soft edge, rather than a smooth iris.
  return `<svg xmlns="${NS}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><filter id="f" filterUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045 .065" numOctaves="3" seed="${Math.floor(seed*100)}" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="20" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".65"/></filter></defs>${inverse?`<rect width="100%" height="100%" fill="white"/>`:''}<path d="${path}" fill="${inverse?'black':'white'}" filter="url(#f)"/></svg>`;
}

export function transitionMode(update, point) {
  cancelLiquidTransition();
  const token=generation;
  const root=document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { update(); return; }
  const width=root.clientWidth, height=innerHeight;
  const rect=document.querySelector('.mode-dock')?.getBoundingClientRect();
  const center=point ?? {x:rect?rect.left+rect.width/2:width/2,y:rect?rect.top+rect.height/2:height};
  const seed=Math.random()*Math.PI*2;
  let raf=0, timer=0, native=null, layer=null, done=false;
  const finish=()=>{
    if(done)return;
    done=true;
    cancelAnimationFrame(raf);clearTimeout(timer);
    removeEventListener('resize',finish);
    removeEventListener('pagehide',finish);
    native?.skipTransition();layer?.remove();
    root.classList.remove('mode-flow','liquid-running');
    root.style.removeProperty('--mode-ink-mask');
    if(active===finish)active=null;
  };
  active=finish;
  addEventListener('resize',finish,{once:true});
  addEventListener('pagehide',finish,{once:true});
  const maskAt=(t,inverse=false)=>`url("data:image/svg+xml,${encodeURIComponent(maskSVG(inkShape(t,width,height,center,seed),width,height,seed,inverse))}")`;
  const run=()=>{
    if(done)return;
    const start=performance.now();
    const draw=now=>{
      if(done)return;
      const t=Math.min(1,(now-start)/DURATION);
      if(layer)layer.style.maskImage=maskAt(t,true);
      else root.style.setProperty('--mode-ink-mask',maskAt(t));
      if(t<1)raf=requestAnimationFrame(draw);else finish();
    };
    draw(start);
  };
  timer=setTimeout(finish,DURATION+1800);
  if(typeof document.startViewTransition==='function') {
    root.classList.add('mode-flow');
    root.style.setProperty('--mode-ink-mask',maskAt(0));
    native=document.startViewTransition(()=>{if(token===generation)update();});
    native.ready.then(run,finish);
    native.finished.then(finish,finish);
  } else {
    layer=snapshot(width,height);
    // Mask is installed before swapping content so the first frame cannot flash.
    layer.style.maskImage=maskAt(0,true);
    document.body.append(layer);
    root.classList.add('liquid-running');
    update();
    run();
  }
}

const FROZEN_STYLES = ['color','background','background-color','border-color','outline-color',
 'font-family','font-size','font-weight','line-height','letter-spacing','text-transform',
 'transform','transform-origin','opacity','box-shadow','text-shadow',
 'padding-top','padding-right','padding-bottom','padding-left',
 'margin-top','margin-right','margin-bottom','margin-left','width','height',
 'max-width','min-width','min-height','max-height','position','top','left','right','bottom',
 'display','visibility','flex','grid-template-columns','gap','align-items','justify-content',
 'fill','stroke','stroke-width','filter','clip-path'];
function snapshot(w,h) {
  const scroll=scrollY;
  const layer=document.createElement('div');
  layer.className='liquid-transition';layer.inert=true;layer.setAttribute('aria-hidden','true');
  const old=document.createElement('div');
  old.className=document.body.className+' liquid-snapshot';
  old.style.cssText=`position:absolute;inset:0;overflow:hidden;background:${getComputedStyle(document.documentElement).backgroundColor}`;
  const content=document.createElement('div');
  content.style.cssText=`position:absolute;top:${-scroll}px;left:0;width:${w}px`;
  for (const original of document.body.children) {
    if (['SCRIPT','DIALOG'].includes(original.tagName) || original.matches('.liquid-transition, .mode-dock')) continue;
    const copy = original.cloneNode(true);
    const sources = [original,...original.querySelectorAll('*')];
    const copies = [copy,...copy.querySelectorAll('*')];
    // Keep offscreen sections as empty layout spacers; do not style thousands of
    // village nodes when the visitor is at the top of the page.
    const offscreen=new Set([...original.querySelectorAll('section')].filter(section=>{
      const box=section.getBoundingClientRect();return box.bottom<0||box.top>h;
    }));
    sources.forEach((source,i) => {
      const target = copies[i], style = getComputedStyle(source);
      const section=source.closest('section');
      if(offscreen.has(section)){
        if(source===section){target.replaceChildren();target.style.visibility='hidden';}
        else return;
      }
      for (const property of FROZEN_STYLES) target.style.setProperty(property, style.getPropertyValue(property));
      target.style.animation = 'none'; target.style.transition = 'none';
      target.removeAttribute('id');
      // These are a visual snapshot, never live controls or query targets.
      [...target.attributes].filter(a=>a.name.startsWith('data-')).forEach(a=>target.removeAttribute(a.name));
      if (source instanceof HTMLCanvasElement) {
        try { target.getContext('2d')?.drawImage(source,0,0); } catch {}
      }
    });
    if (getComputedStyle(original).position === 'fixed') old.append(copy);
    else content.append(copy);
  }
  old.append(content);layer.append(old);
  return layer;
}
