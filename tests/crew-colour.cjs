const fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const root=path.resolve('_site'),out=path.resolve('test-results/crew-colour');await fs.mkdir(out,{recursive:true});
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain'};
 const server=http.createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p==='/'||p==='/crew-colour'||p==='/crew-colour/')p+=(p.endsWith('/')?'':'/')+'index.html';const full=path.resolve(root,'.'+p);if(!full.startsWith(root+path.sep))throw Error('path');res.setHeader('Content-Type',types[path.extname(full)]||'application/octet-stream');res.end(await fs.readFile(full));}catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(8799,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
  const desktop=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:out,size:{width:960,height:600}}});
  const page=await desktop.newPage(),errors=[],failed=[];const video=page.video();
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failed.push(r.status()+' '+r.url());});page.on('requestfailed',r=>{if(/\.(webp|png|woff2)(\?|$)/.test(r.url()))failed.push(r.failure()?.errorText+' '+r.url());});
  const url='http://127.0.0.1:8799/crew-colour';
  await page.goto(url);await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>document.querySelector('.bp-made'));
  assert.equal(await page.locator('.agents>.agent').count(),20,'twenty cursors');
  await page.waitForTimeout(1700);
  console.log('CREW_BUILD:'+(await page.screenshot({type:'jpeg',quality:70})).toString('base64'));
  await page.locator('.hero.is-done').waitFor({timeout:25000});
  await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
  assert.equal((await page.locator('.bigname').textContent()).trim(),'Mira');
  assert.equal(await page.locator('.bp-made').count(),0,'scaffolding removed');
  assert.equal(await page.locator('.note').count(),3);
  assert.equal(await page.locator('.stats b').allTextContents().then(x=>x.join('/')),'40+/6/3','prompt demo counters complete');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'desktop fit');
  await page.waitForTimeout(300);
  console.log('CREW_DESKTOP:'+(await page.screenshot({type:'jpeg',quality:75})).toString('base64'));
  await page.screenshot({path:path.join(out,'desktop.png')});
  await page.locator('.nav .menu a').nth(1).hover();assert.equal(await page.locator('.nav .menu-hl').evaluate(e=>e.classList.contains('on')),true);
  await page.locator('.ctas .btn').first().hover();await page.locator('.you.on').waitFor();assert.match(await page.locator('.you').getAttribute('data-label'),/Buttons/);
  await page.locator('.replay').click();await page.waitForFunction(()=>!document.querySelector('.hero').classList.contains('is-done')&&document.querySelector('.bp-made'));await page.locator('.hero.is-done').waitFor({timeout:25000});
  await desktop.close();
  if(video){const file=await video.path(),bytes=await fs.readFile(file);if(bytes.length<800000)console.log('CREW_VIDEO:'+bytes.toString('base64'));else console.log('Crew video saved in artifact: '+bytes.length+' bytes');}
  const phoneContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),phone=await phoneContext.newPage();
  phone.on('pageerror',e=>errors.push(e.message));await phone.goto(url);await phone.locator('.hero.is-done').waitFor({timeout:25000});await phone.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));
  assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'phone fit');
  console.log('CREW_PHONE:'+(await phone.screenshot({type:'jpeg',quality:75})).toString('base64'));await phone.screenshot({path:path.join(out,'phone.png')});
  const stillContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),still=await stillContext.newPage();still.on('pageerror',e=>errors.push(e.message));
  await still.goto(url);await still.locator('.hero.is-done').waitFor({timeout:10000});assert.equal(await still.locator('.bp-made').count(),0,'reduced motion skips build');
  assert.equal(await still.locator('.hero.pre').count(),0);await stillContext.close();await phoneContext.close();
  // Compare the supplied reference opening in the same browser, without copying its artwork.
  const ref=await browser.newPage({viewport:{width:1440,height:900}});
  try{await ref.goto('https://smartduke.studio/demo/crew-colour',{waitUntil:'domcontentloaded',timeout:30000});await ref.locator('.hero.is-done').waitFor({timeout:25000});await ref.evaluate(()=>document.fonts.ready);console.log('CREW_REFERENCE:'+(await ref.screenshot({type:'jpeg',quality:70})).toString('base64'));}catch(e){console.log('Reference capture unavailable: '+e.message);}await ref.close();
  assert.deepEqual(errors,[],'no uncaught browser errors');assert.deepEqual(failed,[],'no failed page assets');
  const report={passed:true,source:'User-supplied Crew Colour opening section',checks:['twenty cursors','skeleton and scan build','prompt counters','replay','sliding menu highlight','selection frame','desktop and 390px phone','portrait loads from original host','reduced motion','no browser errors'],scope:'Isolated template hero preview; supplied fictional demo copy and portrait retained.'};
  await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log('PASS Crew Colour exact-source hero, replay, menu, selection, mobile and reduced motion');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
