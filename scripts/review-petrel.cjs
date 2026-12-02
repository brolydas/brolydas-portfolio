// One-off visual reference review; removed after the new hero is checked.
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}});
 await p.goto('https://smartduke.studio/demo/petrel',{waitUntil:'networkidle',timeout:45000});await p.waitForTimeout(3000);
 console.log('PETREL_INFO:'+JSON.stringify(await p.evaluate(()=>({height:document.documentElement.scrollHeight,scripts:[...document.scripts].map(s=>({src:s.src,text:s.src?'':s.textContent.slice(0,30000)})),styles:[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href),canvas:!!document.querySelector('canvas')}))));
 for(const [label,y] of [['OPEN',0],['SEA',1000],['CROSSING',2200]]){
 await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(1500);console.log('PETREL_'+label+':'+(await p.screenshot({type:'jpeg',quality:70})).toString('base64'));
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
