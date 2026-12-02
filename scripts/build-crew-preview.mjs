import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
const app=new URL('../demos/crew-colour/',import.meta.url);
const npm=process.platform==='win32'?'npm.cmd':'npm';
const env={...process.env,NEXT_TELEMETRY_DISABLED:'1'};
function run(args){const r=spawnSync(npm,args,{cwd:app,stdio:'inherit',env,shell:process.platform==='win32'});if(r.error)throw r.error;if(r.status!==0)process.exit(r.status||1);}
run([existsSync(new URL('package-lock.json',app))?'ci':'install','--no-audit','--no-fund']);
run(['run','build']);
if(process.env.GITHUB_ACTIONS==='true')console.log('CREW_LOCK:'+readFileSync(new URL('package-lock.json',app)).toString('base64'));
console.log('Crew Colour hero exported for /crew-colour.');
