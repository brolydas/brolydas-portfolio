const fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
const output='test-results/ink';await fs.mkdir(output,{recursive:true});
const server=http.createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p==='/')p='/index.html';if(!path.extname(p))p+='.html';const full=path.resolve('.'+p);if(!full.startsWith(process.cwd()+path.sep))throw Error('path');res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf'})[path.extname(p)]||'application/octet-stream');res.end(await fs.readFile(full));}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(8789,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
 const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 for(const fallback of [false,true]){
  console.log('INK start',fallback?'fallback':'native');
  await page.goto('http://127.0.0.1:8789/');
  await page.waitForFunction(()=>document.querySelector('.feature'));
  await page.waitForFunction(()=>!document.querySelector('.portfolio-intro'));
  if(fallback)await page.evaluate(()=>document.startViewTransition=undefined);
  for(const next of ['intelligence','design']){
   console.log('INK toggle',fallback,next);
   await page.locator(`[data-mode-button=${next}]`).click();
   await page.waitForFunction(()=>document.documentElement.classList.contains('mode-flow')||document.documentElement.classList.contains('liquid-running'));
   await page.waitForTimeout(220);
   let colors;
   // Sample the visible reveal window, allowing native snapshot setup to vary.
   for(let sample=0;sample<4;sample++){
    const mid=await page.screenshot({path:`${output}/${fallback?'fallback':'native'}-${next}.png`});
   // Both page palettes must be visible in the actual rendered transition.
    colors=await page.evaluate(async data=>{const image=new Image();image.src='data:image/png;base64,'+data;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const c=canvas.getContext('2d');c.drawImage(image,0,0);const pixels=c.getImageData(0,0,canvas.width,canvas.height).data;let dark=0,light=0;for(let i=0;i<pixels.length;i+=16){if(Math.max(pixels[i],pixels[i+1],pixels[i+2])<40)dark++;if(Math.min(pixels[i],pixels[i+1],pixels[i+2])>225)light++;}return {dark,light,total:pixels.length/16};},mid.toString('base64'));
    if(colors.dark/colors.total>.02&&colors.light/colors.total>.02)break;
    await page.waitForTimeout(120);
   }
   assert.ok(colors.dark/colors.total>.02&&colors.light/colors.total>.02,JSON.stringify({fallback,next,colors}));
   if(!fallback&&next==='intelligence')console.log('INK_MIDPOINT_JPEG:'+(await page.screenshot({type:'jpeg',quality:55})).toString('base64'));
   await page.waitForFunction(()=>!document.documentElement.matches('.mode-flow,.liquid-running'));
   assert.equal(await page.locator('.liquid-transition').count(),0);
   assert.equal(await page.locator(`[data-mode-button=${next}]`).getAttribute('aria-pressed'),'true');
   assert.equal(new URL(page.url()).searchParams.get('mode'),next);
  }
 }
 await page.goto('http://127.0.0.1:8789/');await page.waitForFunction(()=>!document.querySelector('.portfolio-intro'));
 // Keyboard activation starts at the dock, independent of zero pointer coordinates.
 await page.locator('[data-mode-button=intelligence]').focus();await page.keyboard.press('Enter');
 await page.waitForFunction(()=>document.documentElement.dataset.mode==='intelligence');
 await page.setViewportSize({width:390,height:844});
 await page.waitForFunction(()=>!document.documentElement.matches('.mode-flow,.liquid-running'));
 assert.equal(await page.locator('.liquid-transition').count(),0);
 await page.locator('[data-mode-button=design]').click();await page.waitForTimeout(220);
 await page.screenshot({path:`${output}/mobile-midpoint.png`});
 await page.waitForFunction(()=>!document.documentElement.matches('.mode-flow,.liquid-running'));
 // Repeated requests and cancellation must settle on the last requested mode.
 await page.evaluate(async()=>{const {setMode}=await import('/js/site.js?v=7');setMode('intelligence');setMode('design');setMode('intelligence');});
 await page.waitForFunction(()=>document.documentElement.dataset.mode==='intelligence');
 await page.waitForFunction(()=>!document.documentElement.matches('.mode-flow,.liquid-running'));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.locator('[data-mode-button=design]').click();
 assert.equal(await page.locator('html').getAttribute('data-mode'),'design');
 assert.equal(await page.locator('.liquid-transition').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.matches('.mode-flow,.liquid-running')),false);
 assert.ok(await page.locator('[data-contact-art] canvas').count(),'ASCII contact artwork remains mounted');
 assert.deepEqual(errors,[]);
 await fs.writeFile(`${output}/report.json`,JSON.stringify({passed:true,native:true,fallback:true,bothDirections:true,keyboard:true,resize:true,mobile:true,interruption:true,reducedMotion:true},null,2));
 console.log('PASS ink transition browser checks');
}finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

