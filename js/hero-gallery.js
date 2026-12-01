import {projects} from './projects.js';

// One native-scroll timeline drives the camera, instanced metal frames and project handoff.
export function createHeroGallery(state) {
 const journey=document.querySelector('.hero-journey'),hero=document.querySelector('#hero'),canvas=document.querySelector('#hero-scene');
 const feature=document.querySelector('.hero-feature'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
 let renderer,scene,camera,frames,metal,mainScreen,orbit=[],textures=[],resources=[],envTarget;
 let width=1,height=1,progress=0,time=0,spin=0,visible=true,frame=0,last=0,disposed=false,loading=false,pointer={x:0,y:0},drag=null,mode=state.mode;
 const stop=()=>{cancelAnimationFrame(frame);frame=0;last=0;};
 const still=()=>reduced.matches||state.paused;
 function featureContent(){const design=state.mode==='design';const p=design?projects.design[0]:projects.intelligence[0];document.querySelector('#hero-feature-title').textContent=design?'Pepper Club':'Knowledge, retrieved.';document.querySelector('#hero-feature-kind').textContent=p.kind;document.querySelector('#hero-feature-copy').textContent=p.problem;document.querySelector('#hero-feature-link').href=design?p.url:'#work';document.querySelector('#hero-feature-link').textContent=design?'Enter Pepper Club':'Explore the systems';document.querySelector('.hero-feature-image').hidden=!design;document.querySelector('.hero-feature-system').hidden=design;document.querySelector('.hero-fallback img').hidden=!design;document.querySelector('.hero-fallback-system').hidden=design;document.querySelector('#hero-scene-label').textContent=design?'Interfaces in orbit':'Systems in orbit';mode=state.mode;}
 function readScroll(){const box=journey.getBoundingClientRect(),span=journey.offsetHeight-innerHeight;progress=still()?0:clamp(-box.top/Math.max(1,span));hero.dataset.heroProgress=progress.toFixed(3);const open=smooth((progress-.52)/.43),exit=smooth(progress/.6);hero.style.setProperty('--hero-open',open.toFixed(4));hero.style.setProperty('--hero-exit',exit.toFixed(4));hero.style.setProperty('--hero-progress',progress.toFixed(4));feature.inert=open<.95;feature.setAttribute('aria-hidden',String(open<.95));const copyHidden=exit>.75;document.querySelectorAll('.hero-meta,.hero-bottom,#hero-title').forEach(el=>el.inert=copyHidden);if(renderer&&visible)render();}
 function render(){if(!renderer||!scene||disposed)return;const T=window.THREE,small=width<701,p=still()?0:progress,unfold=smooth((p-.12)/.58),burst=smooth((p-.3)/.45),handoff=smooth((p-.61)/.32);
  const centreX=(small?.1:2.65)*(1-unfold),centreY=small?.08:.15;
  camera.fov=small?48:39;camera.position.set(pointer.x*.3*(1-handoff),pointer.y*.15,10.3-unfold*3.2);camera.lookAt(0,0,-1);camera.aspect=width/height;camera.updateProjectionMatrix();
  const total=small?22:38;frames.count=total*4;const obj=new T.Object3D(),local=new T.Object3D(),matrix=new T.Matrix4();
  for(let i=0;i<total;i++){
   const n=i/(total-1),a=i*.17+time*.12+spin;
   obj.position.set(centreX+Math.cos(a)*burst*(1+n)*4,centreY+Math.sin(a)*burst*(1+n)*3,-i*.31+burst*(n-.5)*7);
   obj.rotation.set(.08+pointer.y*.07+burst*Math.sin(a)*.7,.36*(1-unfold)+pointer.x*.12+burst*Math.cos(a)*.7,i*.065+time*.045*(1-burst)+spin*.1+i*.1*unfold);
   const s=(1-n*.22)*(1+burst*.3)*(small?.52:.78);obj.scale.setScalar(s);obj.updateMatrix();
   const bars=[[0,1.65,5.55,.075],[0,-1.65,5.55,.075],[-2.74,0,.075,3.3],[2.74,0,.075,3.3]];
   bars.forEach((b,j)=>{local.position.set(b[0],b[1],0);local.scale.set(b[2],b[3],.11);local.rotation.set(0,0,0);local.updateMatrix();matrix.multiplyMatrices(obj.matrix,local.matrix);frames.setMatrixAt(i*4+j,matrix);});
  }
  frames.instanceMatrix.needsUpdate=true;frames.visible=handoff<.65;
  mainScreen.position.set(centreX,centreY,-1.05+unfold*.7);mainScreen.rotation.set(.08,.36*(1-unfold),-.025+pointer.x*.025);mainScreen.scale.setScalar((small?.52:.78)*(1+unfold*.17));mainScreen.visible=handoff<.98;
  mainScreen.material.uniforms.uColor.value=state.mode==='design'?smooth((p-.42)/.25):0;
  const design=state.mode==='design';mainScreen.material.uniforms.uMap.value=textures[design?0:3];
  orbit.forEach((card,i)=>{const a=[1.9,4.8,.15,3.4][i]+Math.sin(time*.15)*.12+spin*.15;const r=small?2.6:2.9;card.visible=(!small&&i<2)&&handoff<.5;card.position.set(centreX+Math.cos(a)*r*(1+burst*1.8),Math.sin(a)*1.25,Math.sin(a)*.8+1.0-burst*3);card.rotation.set(Math.sin(a)*.12,-Math.cos(a)*.35,-.1+Math.sin(a)*.12);card.scale.setScalar((small?.28:.36)*(1-burst*.35));card.material.uniforms.uMap.value=textures[design?((i+1)%3):3+(i+1)%3];card.material.uniforms.uColor.value=0;});
  const light=state.mode==='intelligence';metal.color.set(light?'#555555':'#555555');scene.fog.color.set(light?'#f7f7f7':'#101010');renderer.render(scene,camera);
 }
 function tick(now){frame=0;if(disposed)return;const dt=last?Math.min((now-last)/1000,.04):0;last=now;if(!still()&&!drag)time+=dt;render();if(visible&&!document.hidden&&!still())frame=requestAnimationFrame(tick);}
 function sync(){stop();readScroll();if(renderer&&visible&&!document.hidden&&!still())frame=requestAnimationFrame(tick);if(!renderer&&!still())load();}
 function resize(){const r=hero.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);if(renderer){renderer.setPixelRatio(Math.min(devicePixelRatio||1,width<701?1.25:1.5));renderer.setSize(width,height,false);}readScroll();}
 function systemTexture(T,title,labels){const c=document.createElement('canvas');c.width=1200;c.height=760;const x=c.getContext('2d');x.fillStyle='#e7e9ec';x.fillRect(0,0,1200,760);x.fillStyle='#101010';x.font='bold 74px Arial';x.fillText(title,70,115);x.font='26px Arial';x.fillText('Tharun Rongala / AI & machine learning',70,170);labels.forEach((label,i)=>{x.strokeStyle='#89909a';x.lineWidth=2;x.strokeRect(70+i*220,300,180,180);x.fillStyle='#101010';x.font='24px Arial';x.fillText(label,90+i*220,394);if(i<4){x.beginPath();x.moveTo(250+i*220,390);x.lineTo(290+i*220,390);x.stroke();}});x.font='22px Arial';x.fillText('Architecture / research / working interfaces',70,680);const texture=new T.CanvasTexture(c);texture.encoding=T.sRGBEncoding;resources.push(texture);return texture;}
 async function load(){if(loading||disposed||still())return;loading=true;try{
   await import('/assets/vendor/three-149.min.js');if(disposed||still())return;const T=window.THREE;
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setClearColor(0,0);renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
   scene=new T.Scene();scene.fog=new T.Fog(state.mode==='design'?'#101010':'#f7f7f7',16,40);camera=new T.PerspectiveCamera(39,1,.1,80);
   // A generated studio environment supplies broad highlights without external HDR files.
   const studio=new T.Scene();studio.background=new T.Color('#171717');const white=new T.MeshBasicMaterial({color:0xffffff});const black=new T.MeshBasicMaterial({color:0x050505});const panelGeometry=new T.BoxGeometry(1,1,1);resources.push(white,black,panelGeometry);
   [[-4,3,0,1,7,8],[4,1,0,.6,5,7],[0,5,0,9,.2,8],[0,0,-5,7,5,.2]].forEach(v=>{const light=new T.Mesh(panelGeometry,white);light.position.set(...v.slice(0,3));light.scale.set(...v.slice(3));studio.add(light);});const dark=new T.Mesh(panelGeometry,black);dark.position.set(0,0,5);dark.scale.set(9,6,.2);studio.add(dark);
   const cube=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});new T.CubeCamera(.1,30,cube).update(renderer,studio);const pmrem=new T.PMREMGenerator(renderer);envTarget=pmrem.fromCubemap(cube.texture);scene.environment=envTarget.texture;cube.dispose();pmrem.dispose();
   scene.add(new T.HemisphereLight(0xffffff,0x353535,.9));const key=new T.DirectionalLight(0xffffff,1.5);key.position.set(-3,5,7);scene.add(key);const rim=new T.DirectionalLight(0xffffff,1.3);rim.position.set(5,0,-2);scene.add(rim);
   metal=new T.MeshStandardMaterial({color:0xc8c8c8,metalness:.94,roughness:.32,envMapIntensity:1.0});const box=new T.BoxGeometry(1,1,1);frames=new T.InstancedMesh(box,metal,38*4);frames.instanceMatrix.setUsage(T.DynamicDrawUsage);frames.frustumCulled=false;scene.add(frames);resources.push(box,metal);
   const loader=new T.TextureLoader();const urls=['/project_assets/pepper_club_hero.png','/project_assets/uxcraft_layers.jpg','/project_assets/tiny_games_hero.png'];const fallback=systemTexture(T,'Form & Feeling',['Design','Build','Move','Test','Explore']);textures=[fallback,fallback,fallback];urls.forEach((url,i)=>loader.load(url,texture=>{texture.encoding=T.sRGBEncoding;texture.minFilter=T.LinearFilter;textures[i]=texture;resources.push(texture);render();},undefined,()=>{}));textures.push(systemTexture(T,'Knowledge, retrieved.',['Question','Plan','Retrieve','Rerank','Synthesize']),systemTexture(T,'Search by meaning.',['Query','Encode','Normalize','FAISS','Matches']),systemTexture(T,'Words find images.',['Text','CLIP','Vector','FAISS','Images']));
   const plane=new T.PlaneGeometry(4.9,2.95);resources.push(plane);
   function surface(){const material=new T.ShaderMaterial({uniforms:{uMap:{value:textures[0]},uColor:{value:0}},vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D uMap; uniform float uColor; varying vec2 vUv; void main(){vec3 c=texture2D(uMap,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));gl_FragColor=vec4(mix(vec3(l),c,uColor),1.0);}',side:T.DoubleSide});resources.push(material);return new T.Mesh(plane,material);}
   mainScreen=surface();scene.add(mainScreen);for(let i=0;i<4;i++){const screen=surface();orbit.push(screen);scene.add(screen);}
   hero.dataset.engine='webgl';hero.classList.add('gallery-ready');resize();sync();
  }catch{renderer?.dispose();renderer=null;hero.dataset.engine='fallback';hero.classList.remove('gallery-ready');}finally{loading=false;}}
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();});observer.observe(hero);const ro=new ResizeObserver(resize);ro.observe(hero);
 addEventListener('scroll',readScroll,{passive:true});addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);document.addEventListener('portfolio:motion',sync);reduced.addEventListener('change',sync);
 document.addEventListener('portfolio:mode',()=>{featureContent();sync();});
 canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width-.5;pointer.y=(e.clientY-r.top)/r.height-.5;if(drag)spin=drag.spin+(e.clientX-drag.x)*.006;});
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,spin};canvas.setPointerCapture(e.pointerId);});const release=()=>{drag=null;};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
 document.querySelector('#turn-gallery').addEventListener('click',()=>{spin+=Math.PI/5;render();});
 addEventListener('pagehide',e=>{if(e.persisted){stop();return;}disposed=true;stop();observer.disconnect();ro.disconnect();resources.forEach(x=>x.dispose?.());envTarget?.dispose();renderer?.dispose();});addEventListener('pageshow',sync);
 document.querySelectorAll('a[href="#hero"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:still()?'instant':'smooth'});history.replaceState({},'',location.pathname+location.search+'#hero');}));
 featureContent();resize();sync();hero.dataset.engine ||= 'fallback';
 return {refresh:sync};
}
