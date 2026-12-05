/* Original UXCraft scenes. Local Motion and Three.js runtimes; no added dependencies. */
(()=>{'use strict';
const $=s=>document.querySelector(s),root=document.documentElement,body=document.body;
const reduce=matchMedia('(prefers-reduced-motion)'),mobile=matchMedia('(max-width:600px)');
const styles=getComputedStyle(root);
const seconds=name=>parseFloat(styles.getPropertyValue(name));
const timing={enter:seconds('--uc-enter'),stagger:seconds('--uc-stagger'),cycle:seconds('--uc-cycle'),ease:[.16,1,.3,1]};
const pause=$('.uc-pause'),menu=$('.uc-menu-toggle'),nav=$('#uc-navigation'),hero=$('.uc-hero'),canvas=$('#uc-hero-canvas');
let paused=false,destroyed=false,focused=true,lastReduced=reduce.matches;

const visible=new Set();
function syncPreviews(){for(const scene of document.querySelectorAll('[data-uc-scene]'))scene.dataset.running=String(!paused&&!reduce.matches&&!document.hidden&&focused&&visible.has(scene));}
const previews=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)visible.add(entry.target);else visible.delete(entry.target);}syncPreviews();},{threshold:0.08});
document.querySelectorAll('[data-uc-scene]').forEach(scene=>previews.observe(scene));
function menuClose(restore=false){nav?.removeAttribute('data-open');menu?.setAttribute('aria-expanded','false');if(restore)menu?.focus();}
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.dataset.open=String(open);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){e.preventDefault();menuClose(true);}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.lab-nav'))menuClose();});
addEventListener('hashchange',()=>menuClose());
mobile.addEventListener('change',()=>menuClose());
const filters=[...document.querySelectorAll('[data-uc-filter]')],cards=[...document.querySelectorAll('.uc-example')];
for(const button of filters)button.addEventListener('click',()=>{
 const value=button.dataset.ucFilter;
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 let count=0;for(const card of cards){const show=value==='All'||card.dataset.ucCategory===value;card.hidden=!show;if(show)count++;}
 $('.uc-gallery-status').textContent=count+' '+(count===1?'experiment':'experiments');
});
const titleSpans=[...document.querySelectorAll('#uc-title>span')];
if(window.Motion?.animate&&!reduce.matches){
 Motion.animate(titleSpans,{opacity:[0,1],y:[28,0]},{duration:timing.enter,delay:Motion.stagger(timing.stagger),ease:timing.ease});
}
let renderer,scene,camera,group,geometry,tileMat,copperMat,resizeObserver,heroObserver,themeObserver,preferenceTimer=0,frame=0,clock=0,last=0,heroVisible=true;
let pointer={x:99,y:99},scrollPhase=0,tiles=[];
function color(name){return getComputedStyle(root).getPropertyValue(name).trim();}
function size(){
 if(!renderer)return;const {width,height}=hero.getBoundingClientRect();if(!width||!height)return;
 renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();render();
}
function render(){
 if(!renderer||destroyed)return;
 for(const tile of tiles){
  const {x,y}=tile.userData;
  const wave=Math.pow(Math.max(0,Math.sin((x+y)*.32-clock*2*Math.PI/timing.cycle)),12);
  const distance=Math.hypot(x-pointer.x,y-pointer.y),influence=Math.max(0,1-distance/3);
  tile.rotation.x=wave*2.7+influence*1.3+scrollPhase*.48;
  tile.rotation.y=scrollPhase*.1;
  tile.position.z=wave*.24+influence*.12;
 }
 group.rotation.x=-.12-scrollPhase*.08;group.position.y=scrollPhase*.5;
 renderer.render(scene,camera);
 hero.dataset.scrollPhase=scrollPhase.toFixed(3);
}
function runnable(){return renderer&&!destroyed&&heroVisible&&!document.hidden&&!reduce.matches&&!paused&&focused;}
function tick(now){
 frame=0;if(lastReduced!==reduce.matches)reducedChanged();if(!runnable()){canvas.dataset.animationActive='false';return;}
 const dt=last?Math.min(.05,(now-last)/1000):0;last=now;clock+=dt;render();frame=requestAnimationFrame(tick);
}
function schedule(){if(runnable()&&!frame){last=0;canvas.dataset.animationActive='true';frame=requestAnimationFrame(tick);}}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;if(canvas)canvas.dataset.animationActive='false';}
function scroll(){
 const r=hero.getBoundingClientRect();scrollPhase=Math.max(0,Math.min(1,-r.top/r.height));
 if(heroVisible&&!document.hidden){if(!runnable())render();else schedule();}
}
function updatePause(){
 const stopped=paused||reduce.matches;body.dataset.ucPaused=String(stopped);
 pause.setAttribute('aria-pressed',String(stopped));pause.disabled=reduce.matches;
 pause.textContent=reduce.matches?'Reduced motion':paused?'Play motion':'Pause motion';
 if(stopped)stop();else schedule();syncPreviews();
}
pause?.addEventListener('click',()=>{paused=!paused;updatePause();});
function createScene(){
 if(!window.THREE||!canvas||reduce.matches)return;
 try{
  const T=window.THREE;renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputEncoding=T.sRGBEncoding;
  scene=new T.Scene();camera=new T.PerspectiveCamera(45,1,.1,60);camera.position.set(0,0,12.5);
  const light=new T.DirectionalLight(0xffffff,1.1);light.position.set(-6,8,12);scene.add(light,new T.AmbientLight(0xffffff,.65));
  group=new T.Group();scene.add(group);geometry=new T.BoxGeometry(1.16,1.16,.07);
  tileMat=new T.MeshStandardMaterial({color:new T.Color(color(root.dataset.labTheme==='light'?'--lab-panel':'--uc-tile')).convertSRGBToLinear(),roughness:.85,metalness:.15});
  copperMat=new T.MeshStandardMaterial({color:new T.Color(color('--uc-copper')).convertSRGBToLinear(),roughness:.55,metalness:.2});
  for(let y=-5;y<=5;y++)for(let x=-12;x<=12;x++){
   const mesh=new T.Mesh(geometry,[tileMat,tileMat,tileMat,tileMat,tileMat,copperMat]);
   mesh.position.set(x*1.2,y*1.2,0);mesh.userData={x,y};group.add(mesh);tiles.push(mesh);
  }
  canvas.parentElement.dataset.webgl='ready';
  themeObserver=new MutationObserver(()=>{tileMat.color.set(color(root.dataset.labTheme==='light'?'--lab-panel':'--uc-tile')).convertSRGBToLinear();if(heroVisible)render();});
  themeObserver.observe(root,{attributes:true,attributeFilter:['data-lab-theme']});
  resizeObserver=new ResizeObserver(size);resizeObserver.observe(hero);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();canvas.parentElement.dataset.webgl='unavailable';});
  canvas.addEventListener('webglcontextrestored',()=>{canvas.parentElement.dataset.webgl='ready';size();schedule();});
  size();scroll();schedule();
 }catch{renderer?.dispose();renderer=null;canvas.parentElement.dataset.webgl='unavailable';}
}
hero?.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||reduce.matches||paused)return;
 const r=hero.getBoundingClientRect(),worldHeight=2*Math.tan(Math.PI*45/360)*12.5;
 pointer={x:((e.clientX-r.left)/r.width-.5)*worldHeight*(r.width/r.height)/1.2,y:(.5-(e.clientY-r.top)/r.height)*worldHeight/1.2};schedule();
},{passive:true});
hero?.addEventListener('pointerleave',()=>{pointer={x:99,y:99};});
function blurred(){focused=false;stop();clearTimeout(preferenceTimer);preferenceTimer=0;syncPreviews();}
function focusedAgain(){focused=true;watchPreference();schedule();syncPreviews();}
function visibilityChanged(){if(document.hidden){stop();clearTimeout(preferenceTimer);preferenceTimer=0;}else{watchPreference();schedule();}syncPreviews();}
function reducedChanged(){
 lastReduced=reduce.matches;
 if(reduce.matches)for(const owner of [$('#uc-title'),$('.lab-theme-toggle')])for(const animation of owner?.getAnimations({subtree:true})||[]){try{animation.finish();}catch{animation.cancel();}}
 if(!reduce.matches&&!renderer)createScene();
 updatePause();
}
// Some browser media-emulation paths update matches before dispatching change.
// This visible-only check also restores the state when motion is re-enabled.
function watchPreference(){
 clearTimeout(preferenceTimer);preferenceTimer=0;
 if(lastReduced!==reduce.matches)reducedChanged();
 if(!destroyed&&heroVisible&&!document.hidden&&focused)preferenceTimer=setTimeout(watchPreference,seconds('--uc-hover')*1000);
}
addEventListener('scroll',scroll,{passive:true});
addEventListener('blur',blurred);
addEventListener('focus',focusedAgain);
document.addEventListener('visibilitychange',visibilityChanged);
reduce.addEventListener('change',reducedChanged);

heroObserver=new IntersectionObserver(entries=>{heroVisible=entries.some(e=>e.isIntersecting);watchPreference();if(heroVisible)schedule();else stop();});heroObserver.observe(hero);
createScene();updatePause();watchPreference();
addEventListener('pagehide',e=>{if(e.persisted)return;destroyed=true;stop();clearTimeout(preferenceTimer);removeEventListener('scroll',scroll);removeEventListener('blur',blurred);removeEventListener('focus',focusedAgain);document.removeEventListener('visibilitychange',visibilityChanged);reduce.removeEventListener('change',reducedChanged);previews.disconnect();heroObserver?.disconnect();resizeObserver?.disconnect();themeObserver?.disconnect();geometry?.dispose();tileMat?.dispose();copperMat?.dispose();renderer?.dispose();});
})();