import {projects} from './projects.js';

// A continuous, reversible camera path through an architectural project gallery.
export function createHeroGallery(state) {
 const journey=document.querySelector('.hero-journey'),hero=document.querySelector('#hero'),canvas=document.querySelector('#hero-scene');
 const feature=document.querySelector('.hero-feature'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
 let renderer,scene,camera,architecture,ground,wallMaterial,metal,lightPanels,keyLight;
 let cameraPath,targetPath,sculpture,designObjects,aiObjects,finalScreen,displayScreens=[],textures=[],resources=[],environment;
 let width=1,height=1,progress=0,time=0,visible=true,frame=0,last=0,disposed=false,loading=false;
 const pointer={x:0,y:0},look={x:0,y:0};let drag=null,lookOffset=0;
 const still=()=>reduced.matches||state.paused;
 const stop=()=>{cancelAnimationFrame(frame);frame=0;last=0;};
 function featureContent(){
  const design=state.mode==='design',p=design?projects.design[0]:projects.intelligence[0];
  document.querySelector('#hero-feature-title').textContent=design?'Pepper Club':'Knowledge, retrieved.';
  document.querySelector('#hero-feature-kind').textContent=p.kind;
  document.querySelector('#hero-feature-copy').textContent=p.problem;
  document.querySelector('#hero-feature-link').href=design?p.url:'#work';
  document.querySelector('#hero-feature-link').textContent=design?'Enter Pepper Club':'Explore the systems';
  document.querySelector('.hero-feature-image').hidden=!design;
  document.querySelector('.hero-feature-system').hidden=design;
  document.querySelector('.hero-fallback img').hidden=!design;
  document.querySelector('.hero-fallback-system').hidden=design;
 }
 function readScroll(){
  const box=journey.getBoundingClientRect(),span=journey.offsetHeight-innerHeight;
  progress=still()?0:clamp(-box.top/Math.max(1,span));
  const open=smooth((progress-.76)/.2),exit=smooth(progress/.36);
  hero.dataset.heroProgress=progress.toFixed(3);
  hero.style.setProperty('--hero-open',open.toFixed(4));
  hero.style.setProperty('--hero-exit',exit.toFixed(4));
  hero.style.setProperty('--hero-progress',progress.toFixed(4));
  document.querySelector('.gallery-caption').inert=open>.1;
  feature.inert=open<.95;feature.setAttribute('aria-hidden',String(open<.95));
  document.querySelectorAll('.hero-meta,.hero-bottom,#hero-title').forEach(el=>el.inert=exit>.75);
  document.querySelector('#hero-scene-label').textContent=progress<.24?'The entrance':progress<.62?'The workshop':'The projection room';
  if(renderer&&visible)render();
 }
 function render(){
  if(!renderer||!scene||disposed)return;
  const T=window.THREE,p=still()?0:progress,light=state.mode==='intelligence',mobile=width<701;
  const location=cameraPath.getPointAt(p),target=targetPath.getPointAt(p);
  look.x+=(pointer.x-look.x)*.08;look.y+=(pointer.y-look.y)*.08;
  camera.position.copy(location);camera.position.x+=mobile?-1.2:0;
  target.x+=look.x*1.5+lookOffset;target.y+=look.y*.65;
  camera.fov=mobile?62:52;camera.aspect=width/height;camera.lookAt(target);camera.updateProjectionMatrix();
  hero.dataset.cameraZ=camera.position.z.toFixed(2);
  hero.dataset.worldPhase=p<.24?'entrance':p<.62?'workshop':'projection';
  const bg=light?'#f7f7f7':'#101010';
  scene.background.set(bg);scene.fog.color.set(bg);
  ground.color.set(light?'#cfd1d2':'#191b1e');
  wallMaterial.color.set(light?'#dce0e2':'#353a40');
  metal.color.set(light?'#777e84':'#9ca2a8');
  lightPanels.color.set(light?'#f7f7f7':'#dddddd');
  designObjects.visible=!light;aiObjects.visible=light;
  sculpture.rotation.y=Math.sin(time*.22)*.12;
  sculpture.children.forEach((sheet,i)=>sheet.rotation.y=Math.sin(time*.28+i*.5)*.15);
  displayScreens.forEach((screen,i)=>{
   screen.material.uniforms.uMap.value=textures[light?3+i%3:i%3];
   screen.material.uniforms.uColor.value=0;
  });
  finalScreen.material.uniforms.uMap.value=textures[light?3:0];
  finalScreen.material.uniforms.uColor.value=light?0:smooth((p-.58)/.2);
  keyLight.intensity=light?1.6:2.0;
  renderer.render(scene,camera);
 }
 function tick(now){
  frame=0;if(disposed)return;const dt=last?Math.min((now-last)/1000,.04):0;last=now;
  if(!still())time+=dt;render();
  if(visible&&!document.hidden&&!still())frame=requestAnimationFrame(tick);
 }
 function sync(){
  stop();readScroll();
  if(renderer&&visible&&!document.hidden&&!still())frame=requestAnimationFrame(tick);
  if(!renderer&&visible&&!still())load();
 }
 function resize(){
  const r=hero.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);
  if(renderer){renderer.setPixelRatio(Math.min(devicePixelRatio||1,width<701?1:1.35));renderer.setSize(width,height,false);renderer.shadowMap.enabled=width>=701;}
  readScroll();
 }
 function systemTexture(T,title,labels){
  const c=document.createElement('canvas');c.width=1200;c.height=760;const x=c.getContext('2d');
  x.fillStyle='#e7e9ec';x.fillRect(0,0,1200,760);x.fillStyle='#101010';x.font='bold 72px Arial';x.fillText(title,70,120);
  x.font='26px Arial';x.fillText('Tharun Rongala / AI & machine learning',70,175);
  labels.forEach((label,i)=>{x.strokeStyle='#87909a';x.lineWidth=2;x.strokeRect(70+i*220,300,180,180);x.fillStyle='#101010';x.font='24px Arial';x.fillText(label,90+i*220,395);if(i<4){x.beginPath();x.moveTo(250+i*220,390);x.lineTo(290+i*220,390);x.stroke();}});
  x.font='24px Arial';x.fillText('Architecture / research / working interfaces',70,680);
  const texture=new T.CanvasTexture(c);texture.encoding=T.sRGBEncoding;resources.push(texture);return texture;
 }
 async function load(){
  if(loading||disposed||still()||!visible)return;loading=true;
  try{
   // Let the intro paint and finish before GPU shader compilation can occupy the main thread.
   await new Promise(resolve=>requestAnimationFrame(resolve));
   const intro=document.querySelector('#intro');
   if(intro&&!intro.hidden){
    await new Promise(resolve=>{
     let timer;const watch=new MutationObserver(()=>{if(intro.hidden){watch.disconnect();clearTimeout(timer);resolve();}});
     watch.observe(intro,{attributes:true,attributeFilter:['hidden']});
     timer=setTimeout(()=>{watch.disconnect();resolve();},3500);
    });
   }
   if(disposed||still()||!visible)return;
   await import('/assets/vendor/three-149.min.js');if(disposed||still()||!visible)return;
   const T=window.THREE;T.ColorManagement.legacyMode=false;
   renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});
   renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
   renderer.shadowMap.enabled=width>=701;renderer.shadowMap.type=T.PCFSoftShadowMap;
   scene=new T.Scene();scene.background=new T.Color('#101010');scene.fog=new T.Fog('#101010',24,86);
   camera=new T.PerspectiveCamera(52,1,.1,140);
   const points=[[8,6.6,20],[4,3.5,9],[-3.6,2.8,-5],[2.4,3.2,-17],[-1,2.6,-29],[0,2.5,-38]];
   const aims=[[0,2,-6],[-3,2,-6],[3,2.3,-16],[-3,2,-27],[0,2.5,-43],[0,2.5,-45]];
   cameraPath=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'catmullrom',.35);
   targetPath=new T.CatmullRomCurve3(aims.map(p=>new T.Vector3(...p)),false,'catmullrom',.35);
   const cubeGeometry=new T.BoxGeometry(1,1,1);resources.push(cubeGeometry);
   ground=new T.MeshStandardMaterial({color:0x191b1e,roughness:.9,metalness:.02});
   wallMaterial=new T.MeshStandardMaterial({color:0x353a40,roughness:.8,metalness:.06});
   metal=new T.MeshStandardMaterial({color:0x9ca2a8,roughness:.27,metalness:.8});
   lightPanels=new T.MeshBasicMaterial({color:0xdddddd});resources.push(ground,wallMaterial,metal,lightPanels);
   const environmentScene=new T.Scene();environmentScene.background=new T.Color('#545454');
   const studioMaterial=new T.MeshBasicMaterial({color:0xffffff});resources.push(studioMaterial);
   [[-5,4,0,1,7,9],[5,2,0,.5,6,8],[0,6,0,11,.5,11]].forEach(v=>{const m=new T.Mesh(cubeGeometry,studioMaterial);m.position.set(...v.slice(0,3));m.scale.set(...v.slice(3));environmentScene.add(m);});
   const cube=new T.WebGLCubeRenderTarget(64,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
   new T.CubeCamera(.1,40,cube).update(renderer,environmentScene);
   const pmrem=new T.PMREMGenerator(renderer);environment=pmrem.fromCubemap(cube.texture);scene.environment=environment.texture;cube.dispose();pmrem.dispose();
   function box(x,y,z,w,h,d,material=wallMaterial,parent=scene){
    const m=new T.Mesh(cubeGeometry,material);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
   }
   // All screens are mounted in the architecture; the route is clear of solid walls.
   box(0,-.17,-20,25,.3,92,ground);
   box(-10,4,-22,.65,8,70);box(10,4,-22,.65,8,70);box(0,4.5,-48,20,9,.7);
   const columnData=[];
   [9,-2,-13,-24,-35,-46].forEach(z=>{
    columnData.push([-8.7,3.5,z,.9,7,1.1],[8.7,3.5,z,.9,7,1.1],[0,7,z,18.3,.6,1.1]);
    box(0,6.6,z-3.1,10,.055,1.3,lightPanels);
   });
   architecture=new T.InstancedMesh(cubeGeometry,wallMaterial,columnData.length);
   const dummy=new T.Object3D();columnData.forEach((v,i)=>{dummy.position.set(...v.slice(0,3));dummy.scale.set(...v.slice(3));dummy.updateMatrix();architecture.setMatrixAt(i,dummy.matrix);});
   architecture.castShadow=true;architecture.receiveShadow=true;architecture.frustumCulled=false;scene.add(architecture);
   scene.add(new T.HemisphereLight(0xffffff,0x333842,.65));
   keyLight=new T.DirectionalLight(0xffffff,2.0);keyLight.position.set(-9,17,12);keyLight.target.position.set(0,0,-20);scene.add(keyLight,keyLight.target);
   keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);Object.assign(keyLight.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:95});keyLight.shadow.bias=-.0006;keyLight.shadow.normalBias=.035;
   [2,-14,-30].forEach(z=>{const lamp=new T.PointLight(0xffffff,1.5,27,1.5);lamp.position.set(0,6,z);scene.add(lamp);});
   // A physical product installation on a low concrete plinth.
   box(-4.6,.55,-3,4.4,1.1,3.2);
   designObjects=new T.Group();aiObjects=new T.Group();scene.add(designObjects,aiObjects);
   const profile=[[0,0],[.53,0],[.58,.1],[.58,1.55],[.5,1.8],[.21,2.05],[.21,2.6],[.19,2.67],[0,2.67]].map(p=>new T.Vector2(...p));
   const bottleGeometry=new T.LatheGeometry(profile,32);resources.push(bottleGeometry);
   const labelCanvas=document.createElement('canvas');labelCanvas.width=1024;labelCanvas.height=512;const label=labelCanvas.getContext('2d');
   label.fillStyle='#e7e7e7';label.fillRect(0,0,1024,512);label.fillStyle='#171717';label.font='bold 96px Arial';label.fillText('Pepper Club',210,200);label.font='42px Arial';label.fillText('Commerce / interaction',225,280);
   const labelTexture=new T.CanvasTexture(labelCanvas);labelTexture.encoding=T.sRGBEncoding;resources.push(labelTexture);
   const bottleMaterial=new T.MeshStandardMaterial({color:0x999999,metalness:.3,roughness:.3,map:labelTexture});resources.push(bottleMaterial);
   [-1,0,1].forEach((n,i)=>{const bottle=new T.Mesh(bottleGeometry,bottleMaterial);bottle.position.set(-4.6+n*1.1,1.1,-3+(i===1?-.55:.4));bottle.rotation.y=.25+n*.3;bottle.castShadow=true;bottle.receiveShadow=true;designObjects.add(bottle);const capGeometry=new T.CylinderGeometry(.25,.25,.28,24);resources.push(capGeometry);const cap=new T.Mesh(capGeometry,metal);cap.position.set(bottle.position.x,3.85,bottle.position.z);cap.castShadow=true;designObjects.add(cap);});
   // The alternate installation expresses retrieval as connected solid volumes.
   const nodeGeometry=new T.BoxGeometry(.7,.7,.7);resources.push(nodeGeometry);
   const nodes=[[-5.8,1.8,-3.3],[-4.6,2.8,-3],[-3.4,1.8,-3.3],[-4.6,1.8,-1.7],[-4.6,3.8,-3]];
   nodes.forEach(p=>{const node=new T.Mesh(nodeGeometry,metal);node.position.set(...p);node.castShadow=true;aiObjects.add(node);});
   [[0,1],[1,2],[1,3],[1,4]].forEach(([a,b])=>{const A=new T.Vector3(...nodes[a]),B=new T.Vector3(...nodes[b]),direction=B.clone().sub(A);const geometry=new T.CylinderGeometry(.045,.045,direction.length(),8);resources.push(geometry);const line=new T.Mesh(geometry,metal);line.position.copy(A.add(B).multiplyScalar(.5));line.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());aiObjects.add(line);});
   // A second installation makes interface layers tangible, anchored to its base.
   box(4.4,.5,-17,4.8,1,3.6);sculpture=new T.Group();sculpture.position.set(4.4,1.1,-17);scene.add(sculpture);
   for(let i=0;i<9;i++){const sheet=box((i-4)*.28,1.8,(i-4)*.18,.12,3.6,2.8,i%2?wallMaterial:metal,sculpture);sheet.rotation.z=(i-4)*.035;}
   const loader=new T.TextureLoader(),fallback=systemTexture(T,'Form & Feeling',['Design','Build','Move','Test','Explore']);
   textures=[fallback,fallback,fallback];
   ['/project_assets/pepper_club_hero.png','/project_assets/uxcraft_layers.jpg','/project_assets/tiny_games_hero.png'].forEach((url,i)=>loader.load(url,t=>{t.encoding=T.sRGBEncoding;t.minFilter=T.LinearFilter;textures[i]=t;resources.push(t);if(visible)render();},undefined,()=>{}));
   textures.push(systemTexture(T,'Knowledge, retrieved.',['Question','Plan','Retrieve','Rerank','Synthesize']),systemTexture(T,'Search by meaning.',['Query','Encode','Normalize','FAISS','Matches']),systemTexture(T,'Words find images.',['Text','CLIP','Vector','FAISS','Images']));
   function display(x,y,z,w,h,angle,index){
    const group=new T.Group();group.position.set(x,y,z);group.rotation.y=angle;scene.add(group);
    box(0,0,-.15,w+.22,h+.22,.25,metal,group);
    const geometry=new T.PlaneGeometry(w,h);resources.push(geometry);
    const material=new T.ShaderMaterial({uniforms:{uMap:{value:textures[index]},uColor:{value:0}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D uMap;uniform float uColor;varying vec2 vUv;void main(){vec3 c=texture2D(uMap,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));gl_FragColor=vec4(mix(vec3(l),c,uColor),1.0);}',side:T.DoubleSide});
    resources.push(material);const screen=new T.Mesh(geometry,material);group.add(screen);return screen;
   }
   displayScreens.push(display(-8.15,3.2,-6,5.4,3.4,.62,0));
   displayScreens.push(display(7.8,3.1,-18,5.2,3.2,-.68,1));
   displayScreens.push(display(-7.8,3.1,-29,5.2,3.2,.64,2));
   finalScreen=display(0,3.55,-45,11.2,6.8,0,0);
   box(0,.12,-42,13,.22,8,ground);
   // Light slots and floor seams establish scale without a particle or glow field.
   [-7.4,7.4].forEach(x=>box(x,.015,-21,.035,.015,63,metal));
   hero.dataset.engine='webgl';hero.dataset.worldReady='true';hero.classList.add('gallery-ready');resize();sync();
  }catch(error){
   hero.dataset.worldError=String(error?.message||error);
   renderer?.dispose();renderer=null;hero.dataset.engine='fallback';hero.dataset.worldReady='true';hero.classList.remove('gallery-ready');
  }finally{loading=false;}
 }
 const observer=new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync();});observer.observe(hero);
 const ro=new ResizeObserver(resize);ro.observe(hero);
 addEventListener('scroll',readScroll,{passive:true});addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);
 document.addEventListener('portfolio:motion',sync);reduced.addEventListener('change',sync);
 document.addEventListener('portfolio:mode',()=>{featureContent();sync();});
 canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width-.5;pointer.y=.5-(e.clientY-r.top)/r.height;if(drag)lookOffset=clamp(drag.offset+(e.clientX-drag.x)*.012,-2.4,2.4);});
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,offset:lookOffset};canvas.setPointerCapture(e.pointerId);});
 const release=()=>{drag=null;};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
 document.querySelector('#turn-gallery').addEventListener('click',()=>{lookOffset=lookOffset>.4?-1.7:1.7;render();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();hero.classList.remove('gallery-ready');hero.dataset.engine='fallback';});
 canvas.addEventListener('webglcontextrestored',()=>{hero.classList.add('gallery-ready');hero.dataset.engine='webgl';sync();});
 document.querySelectorAll('a[href="#hero"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:still()?'instant':'smooth'});history.replaceState({},'',location.pathname+location.search+'#hero');}));
 addEventListener('pagehide',e=>{if(e.persisted){stop();return;}disposed=true;stop();observer.disconnect();ro.disconnect();resources.forEach(x=>x.dispose?.());environment?.dispose();renderer?.dispose();});
 addEventListener('pageshow',sync);featureContent();resize();sync();hero.dataset.engine||='fallback';if(still())hero.dataset.worldReady='true';
 return {refresh:sync};
}
