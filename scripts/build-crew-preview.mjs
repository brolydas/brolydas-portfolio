import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
const app=new URL('../demos/crew-colour/',import.meta.url),npm=process.platform==='win32'?'npm.cmd':'npm';
const env={...process.env,NEXT_TELEMETRY_DISABLED:'1'};
function run(args){const r=spawnSync(npm,args,{cwd:app,stdio:'inherit',env,shell:process.platform==='win32'});if(r.error)throw r.error;if(r.status!==0)process.exit(r.status||1);}
run([existsSync(new URL('package-lock.json',app))?'ci':'install','--no-audit','--no-fund']);
const require=createRequire(new URL('package.json',app)),sharp=require('sharp');
const image=fileURLToPath(new URL('../assets/hero/cyberpunk-character.png',import.meta.url));
await mkdir(new URL('public/',app),{recursive:true});
const {data,info}=await sharp(image).ensureAlpha().raw().toBuffer({resolveWithObject:true});let clear=0;
for(let i=3;i<data.length;i+=4)if(data[i]<16)clear++;
console.log('CHARACTER_ASSET:'+JSON.stringify({width:info.width,height:info.height,clearFraction:clear/(info.width*info.height),cornerAlpha:data[3]}));
await sharp(image).resize({height:1440,withoutEnlargement:true}).webp({quality:86,alphaQuality:100}).toFile(fileURLToPath(new URL('public/hero-character.webp',app)));
run(['run','build']);
console.log('Personal portfolio exported with Gloock, Onest and Spline Sans Mono.');
