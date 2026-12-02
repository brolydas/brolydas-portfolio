const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=process.cwd(),out=path.join(root,'test-results/atelier');
(async()=>{
 await fs.mkdir(out,{recursive:true});
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf','.woff2':'font/woff2','.json':'application/json'};
 const server=http.createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p==='/')p='/index.html';if(!path.extname(p))p+='.html';const full=path.resolve(root,'.'+p);if(!full.startsWith(root+path.sep))throw Error('path');res.setHeader('Content-Type',types[path.extname(full)]||'application/octet-stream');res.end(await fs.readFile(full));}catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(8791,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const context=await browser.newContext({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const base='http://127.0.0.1:8791/';
  await page.goto(base);await page.locator('#intro').waitFor({state:'hidden',timeout:4000});
  assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('.project-sheet').count(),3);
  assert.match(await page.locator('h1').innerText(),/FORM/);assert.equal(await page.locator('.glass-header nav a').count(),3);
  await page.waitForFunction(()=>document.querySelector('#hero').dataset.worldReady==='true');
  const worldEngine=await page.locator('#hero').getAttribute('data-engine');
  console.log('WORLD_ENGINE:'+worldEngine);
  assert.equal(worldEngine,'svg','Coastal scenery: '+await page.locator('#hero').getAttribute('data-world-error'));
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(1100);assert.ok(await page.locator('.hero-line>span').first().evaluate(e=>Math.abs(new DOMMatrix(getComputedStyle(e).transform).m42)<2),'headline settled after intro');
  console.log('WORLD_OPEN:'+(await page.screenshot({type:'jpeg',quality:65})).toString('base64'));
  const openingCoast=Number(await page.locator('#hero').getAttribute('data-coast-x'));assert.equal(await page.locator('#hero').getAttribute('data-season'),'spring');assert.equal(await page.locator('#hero').getAttribute('data-vessel'),'sailboat');assert.equal(await page.locator('#membrane').count(),0);
  // The hero must respond to native scroll, reveal the project, then reverse cleanly.
  async function heroPosition(p){await page.evaluate(p=>{const s=document.querySelector('#hero-journey');scrollTo({top:s.getBoundingClientRect().top+scrollY+(s.offsetHeight-innerHeight)*p,behavior:'instant'});},p);await page.waitForFunction(p=>Math.abs(+document.querySelector('#hero').dataset.heroProgress-p)<.02,p);}
  await heroPosition(.3);assert.ok(await page.locator('.hero-line').first().evaluate(e=>new DOMMatrix(getComputedStyle(e).transform).m41 < -100),'headline moves with scroll');
  await heroPosition(.5);
  assert.ok(Number(await page.locator('#hero').getAttribute('data-coast-x'))<openingCoast-500,'coast travels out with native scroll');assert.equal(await page.locator('#hero').getAttribute('data-world-phase'),'open-water');
  console.log('WORLD_MIDDLE:'+(await page.screenshot({type:'jpeg',quality:65})).toString('base64'));
  await heroPosition(.97);await page.waitForFunction(()=>!document.querySelector('.hero-feature').inert);assert.equal(await page.locator('#hero-feature-link').getAttribute('href'),'/pepper-club.html');await page.screenshot({path:path.join(out,'hero-project-handoff.png')});
  await heroPosition(0);
  assert.ok(Math.abs(Number(await page.locator('#hero').getAttribute('data-coast-x'))-openingCoast)<.15,'coastal route reverses');
  assert.equal(await page.locator('.hero-feature').evaluate(e=>e.inert),true);assert.ok(await page.locator('.hero-line').first().evaluate(e=>Math.abs(new DOMMatrix(getComputedStyle(e).transform).m41)<2),'hero reverses');
  for(const width of [320,390,768,1024,1440]){
   await page.setViewportSize({width,height:900});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow at '+width);
   const clipping=await page.locator('.hero-line>span').evaluateAll(es=>es.some(e=>e.scrollWidth>e.clientWidth+2));
   assert.equal(clipping,false,'hero title clipped at '+width);
   await page.screenshot({path:path.join(out,'design-'+width+'.png')});
  }
  await page.setViewportSize({width:1440,height:900});
  await page.locator('[data-mode-button=intelligence]').click();
  await page.waitForFunction(()=>document.documentElement.dataset.mode==='intelligence');
  await page.waitForTimeout(300);
  assert.ok(await page.locator('#hero').evaluate(e=>+e.dataset.modeBlend>0&&+e.dataset.modeBlend<1),'vessels blend continuously');
  assert.equal(await page.locator('#membrane').count(),0,'no ink mask');
  await page.waitForFunction(()=>document.documentElement.dataset.mode==='intelligence'&&!document.querySelector('[data-mode-button=intelligence]').disabled);
  assert.equal(await page.locator('#hero').getAttribute('data-season'),'summer');assert.equal(await page.locator('#hero').getAttribute('data-vessel'),'hydrofoil');assert.equal(await page.locator('#intelligence-vessel').evaluate(e=>+getComputedStyle(e).opacity),1);console.log('WORLD_LIGHT:'+(await page.screenshot({type:'jpeg',quality:65})).toString('base64'));
  assert.equal(await page.locator('.project-sheet').count(),7);assert.match(await page.locator('[data-email]').getAttribute('href'),/tharunr8533/);
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:900});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'intelligence overflow '+width);
   assert.equal(await page.locator('.hero-line>span').evaluateAll(es=>es.some(e=>e.scrollWidth>e.clientWidth+2)),false,'intelligence headline clips '+width);
  }
  await page.setViewportSize({width:1440,height:900});
  await page.locator('[data-mode-button=design]').click();await page.waitForFunction(()=>document.documentElement.dataset.mode==='design'&&!document.querySelector('[data-mode-button=design]').disabled);
  assert.equal(await page.locator('#hero').getAttribute('data-season'),'autumn');
  console.log('WORLD_AUTUMN:'+(await page.screenshot({type:'jpeg',quality:65})).toString('base64'));
  await page.locator('[data-mode-button=intelligence]').click();await page.waitForFunction(()=>document.documentElement.dataset.mode==='intelligence'&&!document.querySelector('[data-mode-button=intelligence]').disabled);
  assert.equal(await page.locator('#hero').getAttribute('data-season'),'winter');
  assert.equal(await page.locator('#hero-art').evaluate(e=>+e.style.getPropertyValue('--snow-opacity')),1);
  console.log('WORLD_WINTER:'+(await page.screenshot({type:'jpeg',quality:65})).toString('base64'));
  await page.locator('[data-mode-button=design]').click();await page.waitForFunction(()=>document.documentElement.dataset.mode==='design'&&!document.querySelector('[data-mode-button=design]').disabled);
  assert.equal(await page.locator('#hero').getAttribute('data-season'),'spring');
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(100);
  console.log('WORLD_PHONE:'+(await page.screenshot({type:'jpeg',quality:70})).toString('base64'));
  await page.setViewportSize({width:1440,height:900});

  await page.locator('#work-story').scrollIntoViewIfNeeded();
  // Native scroll must reveal a different project and reverse without hiding its controls.
  async function projectPosition(p){await page.evaluate(p=>{const s=document.querySelector('#work-story');scrollTo({top:s.getBoundingClientRect().top+scrollY+(s.offsetHeight-innerHeight)*p,behavior:'instant'});},p);}
  await projectPosition(.5);await page.waitForFunction(()=>!document.querySelector('[data-project=scroll]').inert);
  await page.locator('[data-project=scroll] [data-detail]').click();await page.locator('#project-dialog[open]').waitFor();
  assert.match(await page.locator('#dialog-title').innerText(),/UXCraft/);assert.match(await page.locator('#dialog-content').innerText(),/The approach/);
  await page.keyboard.press('Escape');assert.equal(await page.locator('#project-dialog').evaluate(e=>e.open),false);
  await projectPosition(0);await page.waitForFunction(()=>!document.querySelector('[data-project=pepper]').inert);
  await page.getByRole('button',{name:'Pause motion',exact:true}).click();
  assert.equal(await page.locator('#hero').evaluate(e=>getComputedStyle(e).position),'relative');assert.equal(await page.locator('.work-stage').evaluate(e=>getComputedStyle(e).position),'relative');assert.equal(await page.locator('.project-sheet[inert]').count(),0);
  await page.locator('[data-mode-button=intelligence]').click();await page.waitForFunction(()=>document.documentElement.dataset.mode==='intelligence');
  assert.equal(await page.locator('#membrane').count(),0);assert.equal(await page.locator('html').evaluate(e=>e.classList.contains('organic-switch')),false);
  await page.setViewportSize({width:390,height:844});
  await page.locator('#menu-control').click();assert.equal(await page.locator('#main').evaluate(e=>e.inert),true);
  await page.getByRole('link',{name:'Get in touch',exact:true}).click();assert.equal(await page.locator('#main').evaluate(e=>e.inert),false);assert.equal(await page.locator('#mobile-menu').isVisible(),false);
  await page.getByRole('button',{name:'Copy email',exact:true}).click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'tharunr8533@gmail.com');
  const stillContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),still=await stillContext.newPage();
  await still.goto(base);assert.equal(await still.locator('#intro').isVisible(),false);assert.equal(await still.locator('.work-stage').evaluate(e=>getComputedStyle(e).position),'relative');
  assert.equal(await still.locator('.project-sheet[inert]').count(),0);await still.locator('[data-mode-button=intelligence]').click();await still.waitForFunction(()=>document.documentElement.dataset.mode==='intelligence');assert.equal(await still.locator('html').evaluate(e=>e.classList.contains('organic-switch')),false);await stillContext.close();
  // The separate archive retains filtering and deep-linked details on all existing routes.
  for(const route of ['work.html','projects.html','work/index.html']){
   await page.goto(base+route+'?mode=design&project=pepper');await page.locator('#project-detail[open]').waitFor();assert.equal(await page.locator('#detail-title').innerText(),'Pepper Club');await page.keyboard.press('Escape');assert.equal(await page.locator('.project-tile').count(),4);await page.locator('[data-mode-button=intelligence]').click();await page.waitForFunction(()=>document.documentElement.dataset.mode==='intelligence');assert.equal(await page.locator('.liquid-transition,svg .liquid-edge').count(),0,'archive has no ink effect');
  }
  assert.deepEqual(errors,[]);await fs.writeFile(path.join(out,'report.json'),JSON.stringify({passed:true,widths:[320,390,768,1024,1440],checks:['bounded intro','layered coastal voyage, native scroll, reverse and project handoff','four-season cycle with distinct vessels and snow','both modes','headline fit','reversible project handoff','project dialog and Escape','pause/static mode','phone menu','copy email','reduced motion','archive routes and deep links','no page errors']},null,2));
  console.log('PASS portfolio modes, responsive layouts, interactions, reduced motion and archive compatibility');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
