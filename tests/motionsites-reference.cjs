const {chromium}=require('playwright');
const fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
(async()=>{
const out='test-results/motionsites-reference';await fs.mkdir(out,{recursive:true});
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'uxcraft-reference-'));
const browser=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL||undefined});
const page=await browser.newPage();await page.goto('https://motionsites.ai/',{waitUntil:'networkidle',timeout:90000});
const close=page.getByRole('button',{name:'Close the Black Friday banner',exact:true});if(await close.count())await close.click();
for(const width of [1440,768,390]){
 await page.setViewportSize({width,height:width===390?844:1000});await page.waitForTimeout(1200);
 await page.screenshot({path:path.join(out,'reference-'+width+'.png'),fullPage:true});
 console.log('MS_REF_'+width+':'+(await page.screenshot({type:'jpeg',quality:55,fullPage:true})).toString('base64'));
}
await page.setViewportSize({width:1440,height:1000});
const css=await page.evaluate(()=>[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.cssText)}catch{return[]}}).join('\n'));
await fs.writeFile(path.join(out,'reference.css'),css);
const animations=await page.evaluate(()=>document.getAnimations().map(a=>({target:a.effect.target.className,timing:a.effect.getTiming(),keyframes:a.effect.getKeyframes()})));
console.log('MS_MOTION:'+JSON.stringify(animations));
for(const e of await page.locator('a,button').all()){if(await e.isVisible())await e.hover({timeout:2000}).catch(()=>{});}
await page.mouse.wheel(0,550);await page.waitForTimeout(1000);await page.screenshot({path:path.join(out,'reference-hover-scroll.png')});
const video='https://curated-video.b-cdn.net/objects/8d443dfdd002ee106063295b199d0fbc88e17b0d6296edf47d7f3d05ce918577/7bebc3735cd88752276b0ccb1b91c17a60cdbc4b414a34e1ea08433591101442/retina-v1/detail-video-1728.mp4?token=NOMetIEYZyf25kfeZFsiesaTMVff99TKdGQf50fRquU&expires=2111803807';
const response=await fetch(video);if(!response.ok)throw Error('Video download '+response.status);await fs.writeFile(path.join(tmp,'reference.mp4'),Buffer.from(await response.arrayBuffer()));
const frames=path.join(tmp,'frames');await fs.mkdir(frames);
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-i',path.join(tmp,'reference.mp4'),'-vf','fps=30,scale=864:-1',path.join(frames,'%04d.png')],{timeout:180000});
console.log('MS_VIDEO_FRAMES:'+ (await fs.readdir(frames)).length);
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-i',path.join(tmp,'reference.mp4'),'-vf','fps=1/5,scale=432:-1,tile=3x5','-frames:v','1',path.join(out,'video-sequence.jpg')],{timeout:60000});
console.log('MS_VIDEO_SEQUENCE:'+(await fs.readFile(path.join(out,'video-sequence.jpg'))).toString('base64'));
// Opening preview movement at 30fps, before the recording scrolls.
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-i',path.join(tmp,'reference.mp4'),'-vf',"select='between(n,0,45)*not(mod(n,5))',scale=432:-1,tile=5x2",'-frames:v','1',path.join(out,'video-opening-frames.jpg')],{timeout:60000});
console.log('MS_OPENING_SEQUENCE:'+(await fs.readFile(path.join(out,'video-opening-frames.jpg'))).toString('base64'));
await browser.close();await fs.rm(tmp,{recursive:true,force:true});
})().catch(e=>{console.error(e);process.exit(1)});
