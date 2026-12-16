const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[360,640],[390,640],[620,540],[1024,576],[1093,614],[1366,768]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   await page.addInitScript(()=>{window.indieHeatDesktop={
    quit:()=>{},getFullscreen:()=>Promise.resolve(true),toggleFullscreen:()=>Promise.resolve(),onFullscreenChanged:()=>{}
   };});
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await page.locator('#startBtn').click();
   await page.evaluate(()=>{
    s=freshState();s.name='Alexander Montgomery';s.ringName='The Longest Name on the Card';s.babyfaceNamed=true;
    $('nm').textContent=s.name;$('chapLbl').textContent='Chapter Eight · The longest chapter title';
    buildTimeline();updateBars();
    $('nameIn').blur();
    const ctx={loc:'A full crew waiting at the training yard',place:'Crimson Star’s backyard',bg:'yard'};
    s.q=[L('wife','The electricity bill came today. '.repeat(80),'a',{ctx,nm:'A deliberately long name for the speaker'}),
       L('wife','The next thing on the list.','a',{ctx})];
    s.qi=0;show();finishTyping();
   });
   const cta=page.locator('#choices button[data-primary=cont]');
   const hud=page.locator('#play [data-hud-fullscreen]');
   assert.equal(await hud.textContent(),'Exit fullscreen');
   await page.evaluate(()=>document.fonts.ready);
   const fit=await cta.evaluate(el=>{
    const r=el.getBoundingClientRect(),pane=el.closest('#choices').getBoundingClientRect();
    return r.height>=32 && r.top>=pane.top && r.bottom<=Math.min(innerHeight,pane.bottom)+1
      && r.left>=0 && r.right<=innerWidth+1
      && [r.top+2,r.bottom-2].every(y=>el.contains(document.elementFromPoint((r.left+r.right)/2,y)));
   });
   assert.ok(fit,width+'×'+height+': Continue must be fully visible and clickable before scrolling');
   assert.ok(await page.locator('#dbox').evaluate(el=>{el.scrollTop=1000;return el.scrollTop>0;}),'long letter scrolls in its own panel');
   await cta.click();
   assert.equal(await page.evaluate(()=>s.qi),1);
   console.log(width+'×'+height+': long story copy and desktop controls leave Continue in view');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
