import {projects} from './projects.js';

// Layered scenery follows native scroll. Mode and season blend without an overlay.
export function createHeroGallery(state){
 const root=document.documentElement,hero=document.querySelector('#hero'),journey=document.querySelector('#hero-journey'),art=document.querySelector('#hero-art');
 const feature=document.querySelector('.hero-feature'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
 const palettes=[
  {name:'Spring',sky:'#b8cdcf',halo:'#c6d7d7','halo-inner':'#d0dedd',sun:'#e6e9df',cloud:'#dce3df',far:'#8aa6a7',land:'#729080',shore:'#425f61',leaf:'#698a77',flower:'#c2b6bc',house:'#c6d0c7',roof:'#365e67',sail:'#e35d3b','water-back':'#81a9a8','water-mid':'#4f858d','water-front':'#28606f','water-near':'#194555',grass:'#294f58',foam:'#b5d0cc',snow:0},
  {name:'Summer',sky:'#bbcfd8',halo:'#cedce0','halo-inner':'#d9e3e3',sun:'#ececdb',cloud:'#e4e8e2',far:'#8aa7b4',land:'#648a7a',shore:'#3c6266',leaf:'#527e69',flower:'#99ac83',house:'#c9d4cd',roof:'#426777',sail:'#e15e3c','water-back':'#7db3b8','water-mid':'#4b909f','water-front':'#25677d','water-near':'#17465f',grass:'#255866',foam:'#bddcda',snow:0},
  {name:'Autumn',sky:'#cbb9ae',halo:'#d7c7bd','halo-inner':'#dfd2c7',sun:'#e8dfd2',cloud:'#e0d7ca',far:'#aa9c95',land:'#a28466',shore:'#675d54',leaf:'#a26743',flower:'#bc8d59',house:'#cdc1ae',roof:'#695e5d',sail:'#cf5033','water-back':'#8caaaa','water-mid':'#5e878c','water-front':'#365f6b','water-near':'#244554',grass:'#485e58',foam:'#c5d4cd',snow:0},
  {name:'Winter',sky:'#b7c9d6',halo:'#c6d5df','halo-inner':'#d5e0e6',sun:'#e5ebed',cloud:'#e6ecee',far:'#9aaebc',land:'#c0ced0',shore:'#6b8592',leaf:'#839caa',flower:'#bccbd1',house:'#dae3e5',roof:'#597889',sail:'#dc664c','water-back':'#a0bec9','water-mid':'#7199ad','water-front':'#46718b','water-near':'#2d5069',grass:'#526f81',foam:'#d0e0e6',snow:1}
 ];
 let svg,layers={},width=1,progress=0,time=0,frame=0,last=0,visible=true,disposed=false,loading=false;
 let palette={...palettes[state.season||0]},from={...palette},target={...palette},blendStart=-2000,modeMix=state.mode==='intelligence'?1:0,modeFrom=modeMix,targetMode=modeMix,paletteDirty=true;
 let pointer={x:0},look=0,viewOffset=0,drag=null;
 const still=()=>reduced.matches||state.paused,stop=()=>{cancelAnimationFrame(frame);frame=0;last=0;};
 const color=(a,b,t)=>{const A=a.match(/[a-f\d]{2}/gi).map(v=>parseInt(v,16)),B=b.match(/[a-f\d]{2}/gi).map(v=>parseInt(v,16));return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
 function featureContent(){
  const design=state.mode==='design',p=design?projects.design[0]:projects.intelligence[0];
  document.querySelector('#hero-feature-title').textContent=design?'Pepper Club':'Knowledge, retrieved.';
  document.querySelector('#hero-feature-kind').textContent=p.kind;document.querySelector('#hero-feature-copy').textContent=p.problem;
  document.querySelector('#hero-feature-link').href=design?p.url:'#work';document.querySelector('#hero-feature-link').textContent=design?'Enter Pepper Club':'Explore the systems';
  document.querySelector('.hero-feature-image').hidden=!design;document.querySelector('.hero-feature-system').hidden=design;
  document.querySelector('#hero-season').textContent=palettes[state.season||0].name;
  hero.dataset.season=palettes[state.season||0].name.toLowerCase();hero.dataset.vessel=design?'sailboat':'hydrofoil';
  art.setAttribute('aria-label',design?'A sailing boat crosses layered coastal water. Scroll to follow its journey.':'A futuristic hydrofoil passes a coastal observatory. Scroll to follow its journey.');
 }
 function readScroll(){
  const r=journey.getBoundingClientRect();progress=still()?0:clamp(-r.top/Math.max(1,journey.offsetHeight-innerHeight));
  const exit=smooth(progress/.3),open=smooth((progress-.8)/.18);
  hero.dataset.heroProgress=progress.toFixed(3);hero.dataset.worldPhase=progress<.28?'harbour':progress<.65?'open-water':'landfall';
  hero.style.setProperty('--hero-progress',progress.toFixed(4));hero.style.setProperty('--hero-exit',exit.toFixed(4));hero.style.setProperty('--hero-open',open.toFixed(4));
  feature.inert=open<.95;feature.setAttribute('aria-hidden',String(open<.95));
  document.querySelectorAll('.hero-meta,.hero-bottom,#hero-title').forEach(el=>el.inert=exit>.8);
  document.querySelector('.gallery-caption').inert=open>.1;
  document.querySelector('#hero-scene-label').textContent=progress<.28?'Leaving the harbour':progress<.65?'Across open water':'The work is just ahead';
  const note=document.querySelector('.voyage-note'),design=state.mode==='design';
  note.hidden=progress<.23||progress>.78;
  document.querySelector('#voyage-heading').textContent=progress<.53?(design?'A sense of direction.':'Connections become answers.'):(design?'Made to be explored.':'Built around the question.');
  document.querySelector('#voyage-copy').textContent=progress<.53?(design?'I turn an idea into an interface, then give every interaction a purpose.':'I connect retrieval, models and information in systems people can use.'):(design?'Commerce, creative tools and small moments of play. Explore the projects just ahead.':'Explore the decisions behind the agents, search systems and machine learning projects.');
  if(svg&&visible&&!frame)render(performance.now());
 }
 function move(id,x,y=0,scale=1){
  const el=layers[id];if(!el)return;
  el.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) scale('+scale.toFixed(4)+')';
 }
 function render(now=performance.now()){
  if(!svg||disposed)return;
  const t=still()?1:smooth((now-blendStart)/1250);
  if(paletteDirty||t<1)for(const k of Object.keys(target)){
   if(k==='name')continue;
   palette[k]=k==='snow'?from[k]+(target[k]-from[k])*t:color(from[k],target[k],t);
   const property=k==='snow'?'--snow-opacity':'--scene-'+k;if(art.style.getPropertyValue(property)!==String(palette[k]))art.style.setProperty(property,palette[k]);
  }
  if(t===1)paletteDirty=false;
  modeMix=modeFrom+(targetMode-modeFrom)*t;
  layers['design-vessel'].style.opacity=(1-modeMix).toFixed(4);layers['intelligence-vessel'].style.opacity=modeMix.toFixed(4);
  layers['design-harbour'].style.opacity=(1-modeMix).toFixed(4);layers['intelligence-harbour'].style.opacity=modeMix.toFixed(4);
  hero.dataset.seasonBlend=t.toFixed(3);hero.dataset.modeBlend=modeMix.toFixed(3);
  const p=still()?0:progress,alive=still()?0:time;
  look+=(pointer.x-look)*.06;
  const steer=(look*12+viewOffset)*(width<701?.4:1);
  move('scene-sun',-p*72+steer*.15,-p*22);
  move('scene-clouds',-p*142+Math.sin(alive*.035)*9+steer*.25,-p*8);
  move('distant-coast',-p*260+steer*.4,p*10);
  move('harbour-world',-smooth(p/.65)*820+steer*.65,p*38);
  move('landfall-world',(1-smooth((p-.28)/.6))*990+steer*.5,p*-12);
  move('birds',-p*190+Math.sin(alive*.04)*10,-p*13);
  move('ocean-back',Math.sin(alive*.15)*12-p*52);
  move('ocean-mid',Math.sin(alive*.17+1)*18-p*95,3*Math.sin(alive*.12));
  move('ocean-front',Math.sin(alive*.13+2)*22-p*142,4*Math.sin(alive*.11));
  move('ocean-near',Math.sin(alive*.11+3)*27-p*205);
  move('foreground-shore',-p*380+steer);
  const shipX=1005+Math.sin(p*Math.PI)*67+steer,shipY=682-p*30,shipScale=1+p*.11;
  layers['vessel-position'].setAttribute('transform','translate('+shipX.toFixed(2)+' '+shipY.toFixed(2)+') scale('+shipScale.toFixed(3)+')');
  layers['vessel-wake'].setAttribute('transform','translate('+(shipX-1005).toFixed(2)+' '+(shipY-682).toFixed(2)+')');
  hero.dataset.vesselX=shipX.toFixed(2);hero.dataset.coastX=(-smooth(p/.65)*820).toFixed(2);
  move('season-weather',Math.sin(alive*.04)*12,(alive*4)%60);layers['season-weather'].style.opacity=(palette.snow*.75).toFixed(3);
 }
 function tick(now){frame=0;if(disposed)return;const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!still())time+=dt;render(now);if(visible&&!document.hidden&&!still())frame=requestAnimationFrame(tick);}
 function sync(){stop();readScroll();if(svg){render();if(visible&&!document.hidden&&!still())frame=requestAnimationFrame(tick);}else if(visible)load();}
 function resize(){width=hero.getBoundingClientRect().width;if(svg)svg.setAttribute('viewBox',width<701?'580 0 700 1150':'0 0 1600 1000');readScroll();}
 async function load(){
  if(loading||disposed)return;loading=true;
  try{
   const response=await fetch('/assets/hero/coastal-world.svg');if(!response.ok)throw Error('Scenery unavailable');
   const source=await response.text();if(disposed)return;
   const intro=document.querySelector('#intro');
   if(intro&&!intro.hidden)await new Promise(resolve=>{let timer;const watch=new MutationObserver(()=>{if(intro.hidden){watch.disconnect();clearTimeout(timer);resolve();}});watch.observe(intro,{attributes:true,attributeFilter:['hidden']});timer=setTimeout(()=>{watch.disconnect();resolve();},3500);});
   if(disposed)return;
   art.innerHTML=source;svg=art.querySelector('svg');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
   for(const el of svg.querySelectorAll('[id]'))layers[el.id]=el;
   hero.dataset.engine='svg';hero.dataset.worldReady='true';hero.classList.add('gallery-ready');resize();sync();
  }catch(e){hero.dataset.engine='fallback';hero.dataset.worldError=e.message;hero.dataset.worldReady='true';}
  finally{loading=false;}
 }
 const initial=hero.getBoundingClientRect();root.classList.toggle('at-voyage',initial.bottom>0&&initial.top<innerHeight);
 const observer=new IntersectionObserver(es=>{visible=es[0].isIntersecting;root.classList.toggle('at-voyage',visible);sync();});observer.observe(hero);
 const ro=new ResizeObserver(resize);ro.observe(hero);
 addEventListener('scroll',readScroll,{passive:true});addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);
 document.addEventListener('portfolio:motion',sync);reduced.addEventListener('change',sync);
 document.addEventListener('portfolio:mode',()=>{from={...palette};target={...palettes[state.season||0]};modeFrom=modeMix;targetMode=state.mode==='intelligence'?1:0;blendStart=performance.now();paletteDirty=true;featureContent();sync();});
 art.addEventListener('pointermove',e=>{const r=art.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width-.5;if(drag)viewOffset=clamp(drag.offset+(e.clientX-drag.x)*.08,-32,32);});
 art.addEventListener('pointerdown',e=>{drag={x:e.clientX,offset:viewOffset};art.setPointerCapture(e.pointerId);});art.addEventListener('pointerup',()=>drag=null);art.addEventListener('pointercancel',()=>drag=null);art.addEventListener('pointerleave',()=>pointer.x=0);
 document.querySelector('#turn-gallery').addEventListener('click',()=>{viewOffset=viewOffset>0?-28:28;render();});
 document.querySelectorAll('a[href="#hero"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:still()?'instant':'smooth'});history.replaceState({},'',location.pathname+location.search+'#hero');}));
 addEventListener('pagehide',e=>{stop();if(e.persisted)return;disposed=true;observer.disconnect();ro.disconnect();});addEventListener('pageshow',sync);
 featureContent();resize();sync();return {refresh:sync};
}
