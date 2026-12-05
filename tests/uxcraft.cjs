const fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const root=path.resolve('_site'),out=path.resolve('test-results/uxcraft');await fs.mkdir(out,{recursive:true});
 const server=http.createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p==='/')p='/index.html';if(p==='/uxcraft')p='/ui-ux-lab.html';if(p==='/scroll-lab')p='/scroll-lab-play.html';if(!path.extname(p))p+='.html';const file=path.resolve(root,'.'+p);if(!file.startsWith(root+path.sep))throw Error('path');const data=await fs.readFile(file);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'})[path.extname(p)]||'application/octet-stream');res.end(data);}catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(4387,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('UC_PAGE_ERROR:'+e.stack);});
 await page.goto('http://127.0.0.1:4387/uxcraft');await page.locator('.ref-card').first().waitFor();
 await page.waitForFunction(()=>document.querySelector('.uc-hero-art').dataset.webgl==='ready');
 assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('.uc-example').count(),12);
 for(const width of [1440,768,390,360,320]){
  await page.setViewportSize({width,height:width<600?844:1000});await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(700);
  const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,heroFont:getComputedStyle(document.querySelector('h1')).fontSize,columns:getComputedStyle(document.querySelector('.uc-gallery')).columnCount}));
  assert.ok(result.overflow<=1,'No overflow '+width+': '+JSON.stringify(result));assert.equal(+result.columns,width>1100?4:width>800?3:2);
  await page.screenshot({path:path.join(out,'uxcraft-'+width+'.png'),fullPage:true});
  if(width===1440)console.log('UC_DESKTOP_VIEW:'+(await page.screenshot({type:'jpeg',quality:76})).toString('base64'));
  if([1440,768,390].includes(width))console.log('UC_IMPL_'+width+':'+(await page.screenshot({type:'jpeg',quality:60,fullPage:true})).toString('base64'));
  await page.locator('.uc-hero').screenshot({path:path.join(out,'hero-'+width+'.png')});
  if(width<600){await page.locator('.uc-menu-toggle').click();assert.equal(await page.locator('.uc-menu-toggle').getAttribute('aria-expanded'),'true');await page.locator('[data-menu-trigger="resources"]').click();assert.equal(await page.locator('#lab-resources-menu .mega-link').count(),17);assert.ok(await page.locator('#lab-resources-menu').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Open mobile navigation fits viewport');await page.keyboard.press('Escape');assert.equal(await page.locator('.uc-menu-toggle').getAttribute('aria-expanded'),'false');}
 }
 await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(300);
 await page.mouse.move(200,150);const before=await page.locator('#uc-hero-canvas').screenshot();await page.mouse.move(1100,300);await page.waitForTimeout(600);const after=await page.locator('#uc-hero-canvas').screenshot();assert.notDeepEqual(before,after,'3D tile field moves');
 await page.evaluate(()=>scrollTo(0,240));await page.waitForFunction(()=>+document.querySelector('.uc-hero').dataset.scrollPhase>.3);
 await page.locator('.uc-pause').click();assert.equal(await page.locator('.uc-pause').getAttribute('aria-pressed'),'true');
 const frozenA=await page.locator('#uc-hero-canvas').screenshot();await page.waitForTimeout(350);const frozenB=await page.locator('#uc-hero-canvas').screenshot();assert.deepEqual(frozenA,frozenB,'Pause freezes the canvas');
 const playing=await page.locator('[data-uc-scene] [style]').first().evaluate(e=>getComputedStyle(e).animationPlayState);assert.equal(playing,'paused');
 await page.locator('.uc-pause').click();await page.evaluate(()=>scrollTo(0,500));await page.waitForTimeout(400);
 await page.locator('[data-uc-filter="Motion"]').click();assert.equal(await page.locator('.uc-example:visible').count(),2);
 await page.locator('[data-uc-filter="All"]').click();assert.equal(await page.locator('.uc-example:visible').count(),12);
 for(const href of await page.locator('.uc-example-link').evaluateAll(es=>es.map(e=>e.getAttribute('href')))){const response=await page.request.get('http://127.0.0.1:4387'+href);assert.equal(response.status(),200,href+' resolves');}
 await page.locator('[data-uc-key="fold"] a').hover();await page.waitForTimeout(350);
 await page.screenshot({path:path.join(out,'gallery-hover.png')});
 await page.locator('#library').scrollIntoViewIfNeeded();await page.waitForTimeout(250);await page.screenshot({path:path.join(out,'library.png')});
 await page.waitForFunction(()=>document.querySelector('#uc-hero-canvas').dataset.animationActive==='false');
 const offscreen=await page.evaluate(()=>[...document.querySelectorAll('[data-uc-scene]')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom<0||r.top>innerHeight}).filter(e=>e.dataset.running==='true').length);
 assert.equal(offscreen,0,'Offscreen scenes pause');console.log('UC_PERFORMANCE:'+JSON.stringify({offscreenRunningCount:offscreen,heroRafActive:false}));
 await page.evaluate(()=>scrollTo(0,0));await page.waitForFunction(()=>document.querySelector('#uc-hero-canvas').dataset.animationActive==='true');
 await page.locator('.lab-theme-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.labTheme==='light');await page.waitForTimeout(150);await page.screenshot({path:path.join(out,'light-mode.png')});console.log('UC_LIGHT_VIEW:'+(await page.screenshot({type:'jpeg',quality:68})).toString('base64'));await page.locator('.lab-theme-toggle').click();await page.waitForFunction(()=>document.documentElement.dataset.labTheme==='dark');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('.uc-pause').textContent==='Reduced motion').catch(async e=>{console.log('UC_MEDIA_DIAGNOSTIC:'+JSON.stringify(await page.evaluate(()=>({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,text:document.querySelector('.uc-pause').textContent,paused:document.body.dataset.ucPaused,active:document.querySelector('#uc-hero-canvas').dataset.animationActive,hidden:document.hidden}))),errors);throw e;});assert.equal(await page.locator('.uc-pause').textContent(),'Reduced motion');assert.equal(await page.locator('#uc-hero-canvas').isVisible(),false);
 await page.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'),null,{timeout:1500}).catch(async e=>{console.log('UC_ANIMATION_DIAGNOSTIC:'+JSON.stringify(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').map(a=>({target:a.effect.target?.outerHTML.slice(0,250),timing:a.effect.getTiming()})))));throw e;});
 const animated=await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length);assert.equal(animated,0,'Reduced motion stops all automatic animation');
 await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>document.querySelector('.uc-pause').textContent==='Pause motion');await page.waitForFunction(()=>document.querySelector('#uc-hero-canvas').dataset.animationActive==='true');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('.uc-pause').textContent==='Reduced motion');
 await page.keyboard.press('Tab');const focus=await page.evaluate(()=>({style:getComputedStyle(document.activeElement).outlineStyle,width:getComputedStyle(document.activeElement).outlineWidth}));assert.notEqual(focus.style,'none','Keyboard focus is visible');
 assert.deepEqual(errors,[],'No uncaught page errors');await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(out,'reduced-motion.png')});
 await context.close();
 const recording=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:path.join(out,'video'),size:{width:960,height:600}}});
 const demo=await recording.newPage();await demo.goto('http://127.0.0.1:4387/uxcraft');await demo.waitForFunction(()=>document.querySelector('.uc-hero-art').dataset.webgl==='ready');
 await demo.mouse.move(240,220);await demo.waitForTimeout(1100);await demo.mouse.move(1100,300);await demo.waitForTimeout(900);
 await demo.mouse.wheel(0,420);await demo.waitForTimeout(1000);await demo.locator('[data-uc-key="fold"] a').hover();await demo.waitForTimeout(1000);
 await demo.locator('[data-uc-filter="Motion"]').click();await demo.waitForTimeout(900);await demo.locator('[data-uc-filter="All"]').click();await demo.waitForTimeout(600);
 const video=demo.video();await recording.close();console.log('UC_VIDEO:'+(await fs.readFile(await video.path())).toString('base64'));
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const staticPage=await nojs.newPage();await staticPage.goto('http://127.0.0.1:4387/uxcraft');assert.ok(await staticPage.locator('h1').isVisible());assert.equal(await staticPage.locator('.uc-example-link').count(),12);await nojs.close();
 await fs.writeFile(path.join(out,'report.json'),JSON.stringify({passed:true,widths:[1440,768,390,360,320],webgl:true,scroll:true,hover:true,pause:true,reducedMotion:true,noJsNavigation:true,noPageErrors:true},null,2));console.log('PASS UXCraft reference-led responsive, motion, navigation and accessibility checks');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
