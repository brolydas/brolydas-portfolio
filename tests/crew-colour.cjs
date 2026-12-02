const fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const root=path.resolve('_site'),out=path.resolve('test-results/crew-colour');await fs.mkdir(out,{recursive:true});
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain'};
 const server=http.createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p==='/')p='/index.html';if(p==='/crew-colour'||p==='/crew-colour/')p='/crew-colour.html';const full=path.resolve(root,'.'+p);if(!full.startsWith(root+path.sep))throw Error('path');res.setHeader('Content-Type',types[path.extname(full)]||'application/octet-stream');res.end(await fs.readFile(full));}catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(8799,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
  const desktop=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:out,size:{width:960,height:600}}}),page=await desktop.newPage(),errors=[],failed=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failed.push(r.status()+' '+r.url());});
  await page.goto('http://127.0.0.1:8799/');await page.evaluate(()=>document.fonts.ready);await page.locator('.bp-made').waitFor();
  assert.equal(await page.locator('.agents>.agent').count(),20);await page.waitForTimeout(1700);
  console.log('PERSONAL_BUILD:'+(await page.screenshot({type:'jpeg',quality:70})).toString('base64'));
  await page.locator('.hero.is-done').waitFor({timeout:20000});await page.waitForFunction(()=>document.querySelector('.portrait img').complete&&document.querySelector('.portrait img').naturalWidth>0);
  assert.equal(await page.locator('.bigname').textContent(),'Broly');assert.match(await page.locator('.bigname').evaluate(e=>getComputedStyle(e).fontFamily),/Gloock/);assert.match(await page.locator('body').evaluate(e=>getComputedStyle(e).fontFamily),/Onest/);
  assert.equal(await page.locator('.stats [data-n]').count(),0,'no demo statistics');assert.equal(await page.locator('.bp-made').count(),0);assert.ok(!/Mira|Kofi|Mei|projects shipped|years freelancing|awards/.test(await page.locator('body').innerText()),'personal copy only');
  console.log('PERSONAL_DESIGN:'+(await page.screenshot({type:'jpeg',quality:75})).toString('base64'));
  const alpha=await page.locator('.portrait img').evaluate(img=>{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let clear=0;for(let i=3;i<d.length;i+=4)if(d[i]<16)clear++;return{corner:d[3],clearFraction:clear/(c.width*c.height)};});console.log('PERSONAL_ALPHA:'+JSON.stringify(alpha));assert.ok(alpha.clearFraction>.05,'character is cut out');
  const designColor=await page.locator('.bigname').evaluate(e=>getComputedStyle(e).color);
  await page.locator('[data-mode-button=intelligence]').click();await page.waitForFunction(()=>document.documentElement.dataset.mode==='intelligence');await page.locator('.hero.is-done').waitFor({timeout:20000});await page.waitForTimeout(500);
  assert.equal(await page.locator('.bigname').textContent(),'Tharun');assert.equal(await page.locator('.project-sheet').count(),7);assert.notEqual(await page.locator('.bigname').evaluate(e=>getComputedStyle(e).color),designColor);assert.match(await page.locator('[data-email]').getAttribute('href'),/tharunr8533/);
  console.log('PERSONAL_INTELLIGENCE:'+(await page.screenshot({type:'jpeg',quality:75})).toString('base64'));
  await desktop.close();
  const phoneContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),phone=await phoneContext.newPage();phone.on('pageerror',e=>errors.push(e.message));
  await phone.goto('http://127.0.0.1:8799/?mode=intelligence');await phone.locator('.hero.is-done').waitFor({timeout:20000});await phone.evaluate(()=>document.fonts.ready);assert.equal(await phone.locator('.bigname').textContent(),'Tharun');
  assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'phone fit');assert.ok(await phone.locator('.bigname').evaluate(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return b.left>=-3&&b.right<=innerWidth+3;}),'name fits');
  console.log('PERSONAL_PHONE:'+(await phone.screenshot({type:'jpeg',quality:75})).toString('base64'));
  await phone.locator('[data-mode-button=design]').click();await phone.locator('.hero.is-done').waitFor({timeout:20000});console.log('PERSONAL_PHONE_DESIGN:'+(await phone.screenshot({type:'jpeg',quality:75})).toString('base64'));
  await phoneContext.close();assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  console.log('PASS personalised hero, exact font families, original cutout, both palettes, cursor assembly and phone layouts');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
