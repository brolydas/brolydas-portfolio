// Original contact sculptures, rasterized into ASCII with the MIT Grid helper.
import {Grid,palette,gradient} from './lib/kit.js';
const KEYS='0123456789abcdef';
const RAMP=' .,:;+=*#%@';
const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const clamp=x=>Math.max(0,Math.min(1,x));
const COLORS=palette(gradient(['#102018','#526947','#a6c68d','#efffd7'],16));
const META={cols:154,rows:104,palette:COLORS};
function surface(sample,nu,nv){const pts=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
 const u=i/nu,v=j/nv,p=sample(u,v),n=unit(cross(sub(sample(u+.0001,v),p),sub(sample(u,v+.0001),p)));pts.push({p,n,u,v});
}return pts;}
function renderer(points,kind){const g=new Grid(META.cols,META.rows);return t=>{
 g.clear();const turn=kind==='ribbon'?-.32+Math.sin(t*.22)*.16:.22+Math.sin(t*.18)*.10;
 const tilt=kind==='ribbon'?-.23:.02,cy=Math.cos(turn),sy=Math.sin(turn),cz=Math.cos(tilt),sz=Math.sin(tilt);
 const rot=([x,y,z])=>{const a=x*cy+z*sy,b=-x*sy+z*cy;return[a*cz-y*sz,a*sz+y*cz,b];};
 const light=unit([-.6,.65,-.7]);
 for(const item of points){const p=rot(item.p),n=rot(item.n);let dot=n.reduce((s,x,i)=>s+x*light[i],0)*(kind==='face'?-1:1);if(kind==='ribbon')dot=Math.abs(dot);
  const facing=Math.abs(n[2]),rim=(1-facing)**2;
  let value=clamp(.16+.64*Math.max(0,dot)+.22*rim);
  if(kind==='face'){
   // Eye sockets and the mouth are modelled into the surface, with a restrained dark pupil.
   const [x,y]=item.p;
   if(Math.abs(Math.abs(x)-.30)<.125&&Math.abs(y-.29)<.034)value*=.22;
   if(Math.abs(x)<.27&&Math.abs(y+.40)<.018)value*=.35;
   // Fine vertical circuits follow the curvature of the forehead and temples.
   const circuit=Math.abs(Math.sin(item.u*64))<.09&&item.p[1]>.48;
   if(circuit)value=Math.min(1,value+.18);
  }
  const k=4.5/(4.5+p[2]),scale=kind==='ribbon'?53:57;
  const x=META.cols/2+p[0]*scale*k,y=META.rows/2-p[1]*scale*k*.54;
  const glyph=RAMP[Math.max(1,Math.min(RAMP.length-1,Math.floor(value*(RAMP.length-1))))];
  g.setZ(x,y,-p[2],glyph,KEYS[Math.min(15,Math.floor(value*15))]);
 }
 return g.frame();};}
export function createRibbon(){
 const sample=(a,b)=>{const u=(a-.5)*Math.PI*2,v=(b-.5)*2,twist=u*1.35+.5,w=.46*(.82+.18*Math.cos(u*2));
  return [.78*Math.sin(u*1.08)+v*w*Math.cos(twist),u/Math.PI*1.24+v*w*Math.sin(twist)*.22,.50*Math.cos(u*.88)+v*w*Math.sin(twist)+.08*v*v];
 };
 return {meta:META,draw:renderer(surface(sample,230,64),'ribbon')};
}
export function createFace(){
 const sample=(a,b)=>{const y=(b-.5)*2.58,oval=Math.sqrt(Math.max(.001,1-(y/1.34)**2));
  const jaw=y<-.45?1-(Math.abs(y)-.45)*.16:1;
  const x=(a-.5)*2*.80*oval*jaw;
  let z=-.68*oval*Math.sqrt(Math.max(0,1-((a-.5)*2)**2));
  const exp=(cx,wx,cy,wy)=>Math.exp(-(((x-cx)/wx)**2+((y-cy)/wy)**2));
  z-=.28*exp(0,.105,.02,.28)+.12*exp(0,.10,.36,.31);
  z+=.12*(exp(.30,.18,.29,.12)+exp(-.30,.18,.29,.12));
  z-=.055*(exp(.31,.22,.45,.07)+exp(-.31,.22,.45,.07));
  z-=.075*exp(0,.29,-.34,.05)+.065*exp(0,.25,-.46,.055);
  z+=.055*exp(0,.29,-.40,.022);
  return [x,y,z];
 };
 return {meta:META,draw:renderer(surface(sample,145,175),'face')};
}
