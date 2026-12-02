// Smooth text and palette changes. The WebGL world blends continuously; no masking overlay.
export async function transitionMode(next,apply,{reduced=false}={}){
 const root=document.documentElement;
 if(reduced){apply();return;}
 root.classList.add('mode-swapping');
 try{
  await new Promise(resolve=>setTimeout(resolve,170));
  apply();
  root.classList.remove('mode-swapping');
  root.classList.add('season-changing');
  await new Promise(resolve=>setTimeout(resolve,1350));
 }finally{root.classList.remove('mode-swapping','season-changing');}
}
