const fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const output='test-results/contact-ascii';await fs.mkdir(output,{recursive:true});
 const server=http.createServer(async(req,res)=>{try{let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p==='/')p='/index.html';const full=path.resolve('.'+p);if(!full.startsWith(process.cwd()+path.sep))throw Error('path');res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf','.woff2':'font/woff2'})[path.extname(p)]||'application/octet-stream');res.end(await fs.readFile(full));}catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(8791,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('BROWSER_ERROR',e.message);});
  for(const mode of ['design','intelligence']){
   await page.goto('http://127.0.0.1:8791/?mode='+mode);await page.waitForFunction(()=>!document.querySelector('.portfolio-intro'));
   await page.locator('#contact').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector('[data-contact-art]').dataset.playing==='true');
   assert.equal(await page.locator('[data-contact-art]').getAttribute('data-art'),mode==='design'?'folded-ribbon':'typography-vortex');
   if(mode==='intelligence'){
    await page.waitForFunction(()=>document.querySelector('[data-contact-art]').dataset.ringsReady==='true');
    const rings=page.locator('[data-contact-rings]');
    assert.equal(await rings.locator('canvas').count(),1,'Original ThreeUI canvas is mounted');
    const artBox=await page.locator('[data-contact-rings]').boundingBox();
    await rings.locator('canvas').hover({position:{x:artBox.width*.65,y:artBox.height*.45}});
    await page.waitForFunction(()=>document.querySelector('[data-contact-art]').dataset.ringsDissolve==='active');
    const suction=page.waitForFunction(()=>document.querySelector('[data-contact-art]').dataset.ringsSuction==='active');
    await rings.locator('canvas').click({position:{x:artBox.width*.65,y:artBox.height*.45}});
    await suction;
    await page.locator('#contact').screenshot({path:`${output}/threeui-click-suction.png`});
   }
   const frames=await page.locator('[data-contact-art]').getAttribute('data-frame');await page.waitForTimeout(300);assert.notEqual(await page.locator('[data-contact-art]').getAttribute('data-frame'),frames,'Artwork animates');
   await page.locator('[data-contact-pause]').click();assert.equal(await page.locator('[data-contact-pause]').getAttribute('aria-pressed'),'true');
   await page.waitForTimeout(1900);
   if(mode==='intelligence'){
    await page.waitForFunction(()=>document.querySelector('[data-contact-art]').dataset.ringsPaused==='true');
    const n=await page.locator('[data-contact-art]').getAttribute('data-rings-frames');await page.waitForTimeout(250);
    assert.equal(await page.locator('[data-contact-art]').getAttribute('data-rings-frames'),n,'Pause freezes the ThreeUI ring engine');
   }
   const idleAlpha=await page.locator('.contact-ascii-reveal').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let total=0;for(let i=3;i<d.length;i+=4)total+=d[i];return total;});
   assert.equal(idleAlpha,0,'No permanent ink spot at rest');
   const before=await page.locator('.contact-ascii-reveal').evaluate(c=>c.toDataURL());
   const box=await page.locator('.contact-village-stage').boundingBox();
   for(let i=0;i<7;i++){await page.mouse.move(box.x+box.width*(.15+i*.08),box.y+box.height*.40);await page.waitForTimeout(30);}
   const after=await page.locator('.contact-ascii-reveal').evaluate(c=>c.toDataURL());assert.notEqual(after,before,'Pointer exposes a different area of colored artwork');
   const revealedLetters=await page.locator('.contact-ascii-reveal').evaluate((canvas,mode)=>{
    const c=canvas.getContext('2d'),w=Math.floor(canvas.width*.4),pixels=c.getImageData(0,0,w,canvas.height).data;let color=0;
    for(let i=0;i<pixels.length;i+=4){const [r,g,b,a]=pixels.slice(i,i+4);if(a>200&&(mode==='design'?g>r*1.1&&g>100:b>r*1.3&&b>100))color++;}return color;
   },mode);
   assert.ok(revealedLetters>100,'Hover keeps colored lettering visible on the left of the contact headline');
   await page.locator('#contact').screenshot({path:`${output}/${mode}-hover.png`});
   if(mode==='intelligence')await page.locator('#contact').screenshot({path:`${output}/threeui-rings-desktop.png`});
   const email=mode==='design'?'brolydas853@gmail.com':'tharunr8533@gmail.com';assert.equal(await page.locator('#contact [data-email]').getAttribute('href'),'mailto:'+email);
   await page.locator('[data-contact-pause]').click();
   for(const width of [320,390,768]){
    await page.setViewportSize({width,height:900});await page.locator('#contact').scrollIntoViewIfNeeded();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'No overflow at '+width);
    assert.ok(await page.locator('#contact [data-email]').isVisible());
    assert.ok((await page.locator('#contact [data-email]').boundingBox()).height<80,'Email stays one line rather than covering the sculpture');
    if(width===390)await page.locator('#contact').screenshot({path:`${output}/${mode}-mobile.png`});
   }
   await page.setViewportSize({width:1440,height:1000});
  }
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);
  assert.equal(await page.locator('[data-contact-art]').getAttribute('data-playing'),'false');
  await page.waitForFunction(()=>document.querySelector('[data-contact-art]').dataset.ringsPaused==='true');
  await page.waitForFunction(()=>{const c=document.querySelector('[data-contact-rings] canvas');if(!c)return false;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=16)if(d[i]<150&&d[i+3]>0)n++;return n>250;});
  const ringPixels=await page.locator('[data-contact-rings] canvas').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let count=0;for(let i=0;i<d.length;i+=4)if(d[i]<150&&d[i+3]>0)count++;return count;});
  assert.ok(ringPixels>1000,'Reduced motion retains the rendered typography rings');
  const still=await page.locator('[data-contact-art]').getAttribute('data-frame');await page.waitForTimeout(300);assert.equal(await page.locator('[data-contact-art]').getAttribute('data-frame'),still,'Reduced motion is still');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('#hero').scrollIntoViewIfNeeded();await page.waitForTimeout(150);assert.equal(await page.locator('[data-contact-art]').getAttribute('data-playing'),'false','Offscreen art stops');
  assert.deepEqual(errors,[]);await fs.writeFile(`${output}/report.json`,JSON.stringify({passed:true,modes:2,hover:true,pause:true,reducedMotion:true,offscreen:true,widths:[320,390,768,1440]},null,2));console.log('PASS contact ASCII art, hover, responsive layout, pause and reduced motion');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
