import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {mkdir,cp} from 'node:fs/promises';
import {createRequire} from 'node:module';
const app=new URL('../demos/crew-colour/',import.meta.url),npm=process.platform==='win32'?'npm.cmd':'npm';
const env={...process.env,NEXT_TELEMETRY_DISABLED:'1'};
function run(args){const r=spawnSync(npm,args,{cwd:app,stdio:'inherit',env,shell:process.platform==='win32'});if(r.error)throw r.error;if(r.status!==0)process.exit(r.status||1);}
run([existsSync(new URL('package-lock.json',app))?'ci':'install','--no-audit','--no-fund']);
const require=createRequire(new URL('package.json',app)),sharp=require('sharp');
await mkdir(new URL('public/',app),{recursive:true});
await cp(new URL('../assets/archive/',import.meta.url),new URL('public/assets/archive/',app),{recursive:true});
await cp(new URL('../project_assets/',import.meta.url),new URL('public/project_assets/',app),{recursive:true});
for(const [mode,file] of [['intelligence','Cyberpunk Guardian and Molten Core.png'],['design','Arcane-Style Crystal Levitation.png']]){
 const image=fileURLToPath(new URL('../assets/hero/'+file,import.meta.url));
 const {data,info}=await sharp(image).ensureAlpha().raw().toBuffer({resolveWithObject:true});let clear=0;
 for(let i=3;i<data.length;i+=4)if(data[i]<16)clear++;
 console.log('CHARACTER_ASSET:'+JSON.stringify({mode,width:info.width,height:info.height,clearFraction:clear/(info.width*info.height),cornerAlpha:data[3]}));
 await sharp(image).webp({quality:90,alphaQuality:100}).toFile(fileURLToPath(new URL('public/hero-'+mode+'.webp',app)));
 await sharp(fileURLToPath(new URL('../assets/hero/'+mode+'-repair.png',import.meta.url))).resize({width:info.width,height:info.height,fit:'fill'}).webp({quality:88,alphaQuality:100}).toFile(fileURLToPath(new URL('public/hero-'+mode+'-repair.webp',app)));
}
run(['run','build']);
console.log('Personal portraits and independent crystal layers exported.');
