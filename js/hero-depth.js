(()=>{'use strict';
const T=window.THREE,G=window.gsap,ST=window.ScrollTrigger;if(!T||!G||!ST)return;G.registerPlugin(ST);
const motion=matchMedia('(prefers-reduced-motion: reduce)'),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
function sceneFor(kind){
 const ux=kind==='workspace',host=ux?document.querySelector('[data-cinematic]'):document.querySelector('.hero-scene');
 if(!host)return;const section=ux?document.querySelector('#experience'):document.querySelector('#hero-journey');
 const canvas=ux?host.querySelector('#lab-dust'):document.createElement('canvas');if(!canvas)return;
 if(!ux){canvas.className='portfolio-depth';canvas.setAttribute('aria-hidden','true');host.appendChild(canvas);}
 let renderer;try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:!ux,powerPreference:'high-performance'});}catch{return;}
 renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?1.25:1.6));renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,100);camera.position.set(0,1.4,11);
 if(ux){scene.background=new T.Color('#182220');scene.fog=new T.Fog('#182220',15,38);}
 scene.add(new T.HemisphereLight(0xf5f9e8,0x1f3830,.5));const key=new T.DirectionalLight(0xffffff,1.5);key.position.set(-5,9,6);scene.add(key);const rim=new T.DirectionalLight(0xe6f288,.45);rim.position.set(6,2,-4);scene.add(rim);
 const stage=new T.Group();scene.add(stage);let time=0,progress=0,target=0,px=0,py=0,tx=0,ty=0,frame=0,last=0,visible=true,paused=motion.matches,dirty=true,disposed=false;
 const mat=(color,metal=0,rough=.6)=>new T.MeshStandardMaterial({color,metalness:metal,roughness:rough});
 const bone=mat('#f2f5f3'),ink=mat('#172b22'),lime=mat('#d6f477',.05,.5),blue=mat('#7ba4b7',.25,.35),copper=mat('#d57342',.25,.45);
 const cube=(w,h,d,m,parent=stage,x=0,y=0,z=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o;};
 const panels=[],bases=[],particleCount=innerWidth<760?1800:4200;
 if(ux){
  for(let i=0;i<9;i++){const panel=new T.Group(),column=i%3,row=Math.floor(i/3);panel.position.set((column-1)*3.25,(1-row)*2.2,0);stage.add(panel);
   cube(2.95,1.9,.13,i===4?lime:bone,panel);
   cube(.55,1.62,.045,ink,panel,-1.06,0,.09);
   for(let j=0;j<4;j++)cube(.3,.035,.03,j===1?lime:bone,panel,-1.06,.48-j*.22,.13);
   cube(1.65,.11,.03,ink,panel,.22,.57,.1);
   cube(1.08,.055,.03,ink,panel,-.06,.35,.1);
   const layout=i%3;
   if(layout===0){cube(1.63,.65,.035,i===4?bone:blue,panel,.22,-.14,.1);cube(.6,.16,.035,ink,panel,-.28,-.68,.1);}
   else if(layout===1){for(let j=0;j<5;j++)cube(.19,.2+j*.12,.04,j===3?copper:ink,panel,-.43+j*.31,-.45+j*.06,.1);}
   else{for(let j=0;j<3;j++){cube(1.62,.12,.04,j===1?blue:ink,panel,.22,.09-j*.27,.1);}}
   panels.push(panel);bases.push(panel.position.clone());
  }
  stage.position.set(2.5,0,-1.8);stage.rotation.set(-.12,-.45,-.08);
  
 }else{
  const waterGeo=new T.PlaneGeometry(34,28,100,80);
  const waterMat=new T.ShaderMaterial({uniforms:{uTime:{value:0},uMode:{value:0}},vertexShader:'uniform float uTime;varying float vWave;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;float a=sin(p.x*.7+uTime*.65)*.11+cos(p.y*.9-uTime*.5)*.07;p.z+=a;vWave=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float uMode;uniform float uTime;varying float vWave;varying vec2 vUv;void main(){vec3 base=mix(vec3(.055,.2,.25),vec3(.07,.12,.18),uMode);float ripple=sin(vUv.x*190.+sin(vUv.y*80.)*1.4+uTime*.8);float line=smoothstep(.96,1.,ripple)*.08;vec3 c=base+line*vec3(.4,.6,.6)+vWave*.15;gl_FragColor=vec4(c,1.);}'});
  const water=new T.Mesh(waterGeo,waterMat);water.rotation.x=-Math.PI/2;water.position.y=-1.6;stage.add(water);
  const ship=new T.Group();ship.scale.setScalar(.85);ship.position.set(1.9,-.9,1);stage.add(ship);
  const hullShape=new T.Shape();hullShape.moveTo(-1.5,.28);hullShape.lineTo(-1.1,-.24);hullShape.quadraticCurveTo(.2,-.5,1.65,.13);hullShape.lineTo(-1.5,.28);
  const hull=new T.Mesh(new T.ExtrudeGeometry(hullShape,{depth:.55,bevelEnabled:true,bevelThickness:.08,bevelSize:.06,bevelSegments:2,steps:1}),ink);hull.position.z=-.28;ship.add(hull);
  cube(.65,.3,.5,bone,ship,-.2,.4,0);cube(.035,3.9,.035,ink,ship,.05,2,0);
  const sailShape=new T.Shape();sailShape.moveTo(.1,.65);sailShape.lineTo(.1,3.8);sailShape.quadraticCurveTo(1.25,2.2,1.45,.65);sailShape.lineTo(.1,.65);
  const sail=new T.Mesh(new T.ShapeGeometry(sailShape,24),new T.MeshStandardMaterial({color:'#dc623c',side:T.DoubleSide,roughness:.8}));ship.add(sail);
  const tech=new T.Group();stage.add(tech);tech.visible=false;tech.position.set(2,0,0);
  for(let i=0;i<7;i++){const o=new T.Mesh(new T.OctahedronGeometry(.3+i*.045,0),i%2?blue:bone);o.position.set(Math.sin(i*2)*1.45,Math.cos(i*2)*1.3,-i*.4);o.rotation.set(i*.2,i*.3,0);tech.add(o);}
  const coast=new T.Group();stage.add(coast);coast.position.set(-4,-1.6,-6);
  const landMat=mat('#214b43'),rockMat=mat('#284a50'),roofMat=mat('#b75a3d'),wallMat=mat('#adbcae');
  for(let i=0;i<7;i++){const hill=new T.Mesh(new T.ConeGeometry(1.2+i%3*.3,1.3+(i%4)*.35,5,1),i%2?landMat:rockMat);hill.position.set((i-3)*1.2,.25-(i%2)*.3,Math.sin(i)*1.1);hill.rotation.y=i*.7;coast.add(hill);}
  const village=new T.Group();coast.add(village);village.position.set(1,.65,1.2);
  for(let i=0;i<6;i++){const house=new T.Group();house.position.set((i%3-1)*.9,0,Math.floor(i/3)*.8);village.add(house);cube(.55,.65,.5,wallMat,house,0,.2,0);const roof=new T.Mesh(new T.ConeGeometry(.46,.35,4,1),roofMat);roof.rotation.y=Math.PI/4;roof.position.y=.7;house.add(roof);cube(.12,.18,.025,ink,house,0,.25,.265);}
  const quay=new T.Group();coast.add(quay);quay.position.set(2,.05,2);
  for(let i=0;i<7;i++){cube(.75,.05,.16,copper,quay,0,0,i*.2);if(i%2===0){cube(.05,.65,.05,ink,quay,-.32,-.25,i*.2);cube(.05,.65,.05,ink,quay,.32,-.25,i*.2);}}
  stage.userData={waterMat,ship,tech,sail,coast};stage.rotation.y=-.16;
 }
 const points=new Float32Array(particleCount*3),seeds=new Float32Array(particleCount*3);let seed=731;
 const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<particleCount;i++){const col=i%3,row=Math.floor(i/3)%3;points[i*3]=(col-1)*3.25+(random()-.5)*2.9;points[i*3+1]=(1-row)*2.2+(random()-.5)*1.9;points[i*3+2]=.1;for(let n=0;n<3;n++)seeds[i*3+n]=(random()-.5)*2;}
 const particleGeo=new T.BufferGeometry();particleGeo.setAttribute('position',new T.BufferAttribute(points,3));particleGeo.setAttribute('aSeed',new T.BufferAttribute(seeds,3));
 const particleMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uBurst:{value:0},uTime:{value:0}},vertexShader:'attribute vec3 aSeed;uniform float uBurst;uniform float uTime;varying float vAlpha;void main(){vec3 p=position+aSeed*uBurst*8.;p.y-=uBurst*uBurst*3.;vAlpha=1.-uBurst;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(2.+abs(aSeed.z)*2.)*(7./-mv.z);}',fragmentShader:'varying float vAlpha;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(.84,.96,.46,vAlpha);}'});
 const dust=new T.Points(particleGeo,particleMat);dust.visible=false;stage.add(dust);
 const cursorRing=new T.Mesh(new T.TorusGeometry(.18,.012,5,36),lime);cursorRing.visible=ux;scene.add(cursorRing);
 let velocity=0,lastPointerX=0,kick=0,intro=motion.matches?0:1;
 if(!motion.matches){G.to({v:1},{v:0,duration:1.15,ease:'power3.out',onUpdate:function(){intro=this.targets()[0].v;dirty=true;ensure();}});if(ux)G.fromTo(host.querySelector('.cinematic-copy h1'),{clipPath:'inset(0 0 100% 0)',y:24},{clipPath:'inset(0 0 0% 0)',y:0,duration:.8,ease:'power3.out'});}
 function pointer(e){const b=host.getBoundingClientRect();tx=(e.clientX-b.left)/b.width*2-1;ty=(e.clientY-b.top)/b.height*2-1;velocity=clamp((e.clientX-lastPointerX)*.006,-.25,.25);lastPointerX=e.clientX;dirty=true;ensure();}
 function press(e){if(paused||motion.matches)return;if(e.target.closest('a,button,input,select'))return;kick=1;G.to({v:1},{v:0,duration:1.15,ease:'power3.out',onUpdate:function(){kick=this.targets()[0].v;dirty=true;ensure();}});}
 host.addEventListener('pointermove',pointer,{passive:true});host.addEventListener('pointerleave',()=>{tx=ty=0;dirty=true;ensure();});host.addEventListener('pointerdown',press);
 let trigger=ST.create({trigger:section,start:'top top',end:'bottom bottom',onUpdate:s=>{target=s.progress;dirty=true;ensure();}});
 function resize(){renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();dirty=true;ensure();}const ro=new ResizeObserver(resize);ro.observe(host);
 function draw(dt){
  const mobile=host.clientWidth<760,a=1-Math.exp(-dt*6);progress=motion.matches?0:paused?progress:mix(progress,target,a);px=paused?0:mix(px,tx,a);py=paused?0:mix(py,ty,a);
  if(ux){
   const assemble=smooth(.05,.34,progress),orbit=smooth(.32,.65,progress),burst=smooth(.72,.98,progress),scatter=1-assemble+intro*.4;
   stage.position.set(mix(mobile?0:6.5,0,orbit),mix(mobile?-4.5:-.3,0,orbit),mix(-2,-.8,orbit));
   stage.rotation.set(-.14+py*.06, mix(-.48,.16,orbit)+px*.07+velocity*.15,-.07*(1-orbit));
   for(let i=0;i<panels.length;i++){const o=panels[i],b=bases[i],n=(i-4);o.position.set(b.x+Math.sin(i*2.1)*scatter*1.1,b.y+Math.cos(i*1.9)*scatter*2,b.z+n*scatter*.8+Math.sin(time*.7+i)*.035);o.rotation.set(scatter*.22*n,scatter*.12*n,scatter*.08*n);o.scale.setScalar(mix(1,0,smooth(.71,.81,progress)));o.position.z+=kick*Math.cos(i)*.8;}
   camera.position.set(mix(0,-1.9,orbit)+px*.12,mix(.8,.25,orbit),mix(mobile?20:13,8.2,orbit)-burst*2.5+intro*2);camera.lookAt(mobile?0:1.25,0,-1);
   dust.visible=burst>0;particleMat.uniforms.uBurst.value=burst;particleMat.uniforms.uTime.value=time;
   cursorRing.position.set(px*(mobile?3:5),-py*3,2.5);cursorRing.scale.setScalar(1+kick*2);
   const copy=host.querySelector('.cinematic-copy');if(copy){copy.style.transform='translate3d(0,calc(-50% - '+(orbit*110)+'px),0)';}
   const bar=host.querySelector('.cinematic-progress i');if(bar)bar.style.transform='scaleX('+progress+')';
   host.dataset.scrollPhase=String(progress<.3?0:progress<.7?1:2);
  }else{
   const d=stage.userData,intelligence=document.documentElement.dataset.mode==='intelligence';d.ship.visible=!intelligence;d.tech.visible=intelligence;d.coast.visible=!intelligence;d.waterMat.uniforms.uMode.value=intelligence?1:0;d.waterMat.uniforms.uTime.value=time;
   d.ship.position.x=1.7-progress*2;d.ship.position.y=-.95+Math.sin(time*.7)*.05;d.ship.rotation.set(Math.sin(time*.5)*.025,progress*.9+px*.1,Math.sin(time*.55)*.035+kick*.06);d.sail.rotation.y=px*.06;
   d.tech.rotation.set(py*.16,time*.07+progress*2+px*.15,0);camera.position.set(mix(-.2,3,progress)+px*.2,mix(1.4,3.1,progress),mix(mobile?13:10,6.2,progress));camera.lookAt(1,.2,-.5);
  }
  velocity*=.9;renderer.render(scene,camera);host.dataset.sceneProgress=progress.toFixed(3);
 }
 function ensure(){if(!frame&&visible&&!document.hidden&&!disposed)frame=requestAnimationFrame(tick);}
 function tick(now){frame=0;if(disposed||!visible||document.hidden)return;const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;if(!paused)time+=dt;draw(dt);dirty=false;if(!paused)ensure();}
 function setPaused(v){paused=v;dirty=true;if(ux){const b=host.querySelector('.cinematic-pause');if(b){b.setAttribute('aria-pressed',String(v));b.textContent=v?'Resume motion':'Pause motion';b.setAttribute('aria-label',v?'Resume 3D scene':'Pause 3D scene');}}ensure();}
 const button=ux?host.querySelector('.cinematic-pause'):document.querySelector('#motion-control');button?.addEventListener('click',()=>setPaused(motion.matches||!paused));motion.addEventListener('change',()=>setPaused(motion.matches));
 const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting;last=0;if(visible)ensure();else{cancelAnimationFrame(frame);frame=0;}});io.observe(host);
 document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){cancelAnimationFrame(frame);frame=0;}else ensure();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);frame=0;host.classList.remove('depth-ready');});
 canvas.addEventListener('webglcontextrestored',()=>{host.classList.add('depth-ready');ensure();});
 host.classList.add('depth-ready');host.dataset.engine='three-webgl';canvas.setAttribute('aria-hidden','true');resize();draw(.016);ensure();
 addEventListener('pagehide',()=>{disposed=true;cancelAnimationFrame(frame);ro.disconnect();io.disconnect();trigger.kill();scene.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose();});renderer.dispose();},{once:true});
}
sceneFor('workspace');sceneFor('portfolio');
})();